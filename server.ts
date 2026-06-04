/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = 3000;

// Lazy initialize Gemini client to prevent crashes if key is omitted
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY" && key.trim() !== "") {
      try {
        aiClient = new GoogleGenAI({
          apiKey: key,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
      } catch (e) {
        console.error("Failed to initialize GoogleGenAI client:", e);
      }
    }
  }
  return aiClient;
}

// REST APIs

/**
 * API: /api/generate-screenplay
 * Generates a full cinematic screenplay timeline breakdown (targeted at ~60 minutes total duration)
 * using Gemini. If Gemini is not set up, yields high-fidelity creative templates dynamically.
 */
app.post("/api/generate-screenplay", async (req, res) => {
  const { prompt, genre, stylePreset } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "No screenplay prompt provided." });
  }

  const ai = getGeminiClient();

  if (ai) {
    try {
      const promptText = `
        You are an expert AI Screenwriter and Cinematic Director.
        Generate a complete, sequence-by-sequence cinematic screenplay breakdown for a custom movie of exactly 1 hour (60 minutes / 3600 seconds) duration.
        The movie must match:
        - Master story prompt: "${prompt}"
        - Film genre: "${genre || 'Cinematic Sci-Fi'}"
        - Visual style theme: "${stylePreset || 'Cinematic Film'}"

        To model a 60-minute narrative, generate exactly 12 structured scenes representing the sequential story beats (e.g., Opening Image, Theme Stated, Catalyst, Debate, Plot Point 1, B Story, Midpoint, Bad Guys Close In, All Hope Lost, Breakthrough, Climax, Final Image).
        The total combined duration of all 12 scenes must sum up to exactly 3600 seconds (60 minutes). Allocate durations dynamically representing narrative pace (e.g. standard dialog scenes are 200-350s, action or suspense peaks can be shorter/longer but balanced).
        Ensure pacing level ("slow", "balanced", "fast") and emotions ("suspense", "hope", "fear", "wonder", "melancholic", "action") reflect the current beat.

        Provide the response in raw JSON format strictly adhering to this array of objects schema:
        [
          {
            "sceneNumber": number (1 to 12),
            "title": "String (engaging scene title)",
            "setting": "INT. or EXT. LOCATION - TIME (standard screenwriting header)",
            "durationSeconds": number (duration in seconds, average ~300s, total sum of all 12 must be 3600),
            "visualPrompt": "String (highly descriptive visual prompt optimized for Text-to-Video, detailing lighting, color grading, atmosphere, and focus)",
            "cameraMovement": "String (camera instructions, e.g. 'Slow drone tilt down with subtle kinetic drift')",
            "narrationScript": "String (compelling narrative voice-over script or dialogue for the voice generator)",
            "voiceName": "String (one of: 'Zephyr' for raspy intense, 'Fenrir' for deep narrator, 'Kore' for warm narrative, 'Charon' for historic cinematic)",
            "pacingLevel": "slow" | "balanced" | "fast",
            "emotionIndex": "suspense" | "hope" | "fear" | "wonder" | "melancholic" | "action"
          }
        ]
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          responseMimeType: "application/json",
          temperature: 0.8,
        }
      });

      const responseText = response.text || "[]";
      let parsedScenes = JSON.parse(responseText.trim());

      // Validate total duration is close to 3600, normalize if slightly off
      let sum = parsedScenes.reduce((acc: number, cur: any) => acc + (cur.durationSeconds || 0), 0);
      if (sum !== 3600 && parsedScenes.length > 0) {
        // Adjust the last scene to ensure math is exactly 3600
        const diff = 3600 - sum;
        parsedScenes[parsedScenes.length - 1].durationSeconds = Math.max(60, (parsedScenes[parsedScenes.length - 1].durationSeconds || 300) + diff);
      }

      return res.json({ scenes: parsedScenes, source: "gemini" });
    } catch (error: any) {
      console.warn("Gemini generation failed, falling back to procedural generation:", error.message);
      // Fallback goes below
    }
  }

  // Procedural dynamic screenplay generation based on requested prompt and genre
  const userPrompt = prompt.substring(0, 100);
  const selectedGenre = genre || "Sci-Fi Thriller";
  
  const movieBeats = [
    { beat: "Opening Image", desc: `Establish the atmosphere and mood matching ${userPrompt}.`, pace: "slow", emo: "wonder", dur: 220 },
    { beat: "Theme Stated", desc: `A quiet conversation or hint introducing the central conflict.`, pace: "slow", emo: "melancholic", dur: 260 },
    { beat: "Inciting Incident / Catalyst", desc: `An unexpected revelation triggers the narrative kinetic.`, pace: "balanced", emo: "suspense", dur: 280 },
    { beat: "The Debate", desc: `The characters resist or confront the terrifying reality in full cinematic focus.`, pace: "balanced", emo: "fear", dur: 310 },
    { beat: "Transition into Breakout", desc: `First major action sequence, committing to the mission.`, pace: "fast", emo: "action", dur: 320 },
    { beat: "Exploring the World / B-Story", desc: `A deep, high-resolution aesthetic sequence of character bonding.`, pace: "slow", emo: "wonder", dur: 330 },
    { beat: "The Midpoint", desc: `A massive shift where stakes double. Secrets are unveiled.`, pace: "fast", emo: "suspense", dur: 350 },
    { beat: "The Pressure Climbs", desc: `Minor setup conflicts compound. Camera movements grow agitated.`, pace: "balanced", emo: "fear", dur: 310 },
    { beat: "All is Lost / Lowest Point", desc: `Quiet, agonizing heartbreak. The original plan disintegrates.`, pace: "slow", emo: "melancholic", dur: 280 },
    { beat: "The Renewal / Re-Arming", desc: `Spirits lift, preparing the final cinematic confrontation.`, pace: "balanced", emo: "hope", dur: 290 },
    { beat: "The Climax", desc: `High intensity action, maximum resolution pacing showdown!`, pace: "fast", emo: "action", dur: 450 },
    { beat: "Final Image & Resolution", desc: `The calm outcome. Lingering high-cinematic camera drift.`, pace: "slow", emo: "hope", dur: 600 }
  ];

  const proceduralScenes = movieBeats.map((beat, i) => {
    return {
      sceneNumber: i + 1,
      title: `${beat.beat}: ${selectedGenre} Pivot`,
      setting: i % 2 === 0 ? `INT. SECTOR CORE - NIGHT` : `EXT. DESOLATE VISTA - ALIEN SUNSET`,
      durationSeconds: beat.dur,
      visualPrompt: `IMAX film style, ultra-high resolution cinematic visual of a custom scene matching "${userPrompt}". Focus on soft rim lighting, natural dramatic ambient shadows, highly detailed smoke or dust particles floating, beautiful volumetric god rays, grading palette matching ${beat.emo === 'wonder' ? 'golds and warm teals' : beat.emo === 'action' ? 'high contrast ambers and gunmetals' : 'melancholic cold blues and slate grays'}.`,
      cameraMovement: i % 3 === 0 ? "Slow push-in on 35mm spherical prime lens" : i % 3 === 1 ? "Kinetic panning transition and micro-gimbal correction" : "High altitude scenic crane ascent with subtle lens flare",
      narrationScript: `In the heart of ${selectedGenre}, the stakes had never been clearer. "${userPrompt}" was no longer just an anomaly—it was the defining vector of survival. We watch, breathless.`,
      voiceName: i % 4 === 0 ? "Fenrir" : i % 4 === 1 ? "Kore" : i % 4 === 2 ? "Zephyr" : "Charon",
      pacingLevel: beat.pace,
      emotionIndex: beat.emo
    };
  });

  // Verify total is exactly 3600 seconds
  let calculatedSum = proceduralScenes.reduce((acc, cur) => acc + cur.durationSeconds, 0);
  if (calculatedSum !== 3600) {
    proceduralScenes[proceduralScenes.length - 1].durationSeconds += (3600 - calculatedSum);
  }

  return res.json({ scenes: proceduralScenes, source: "procedural" });
});

/**
 * API: /api/optimize-pacing
 * Uses Gemini to adjust timing and camera motion parameters to satisfy consistent pacing requirements.
 */
app.post("/api/optimize-pacing", async (req, res) => {
  const { scenes } = req.body;
  if (!scenes || !Array.isArray(scenes)) {
    return res.status(400).json({ error: "No scenes array provided." });
  }

  const ai = getGeminiClient();
  if (ai) {
    try {
      const promptText = `
        You are a Cinematic Script Doctor.
        We have a list of scenes for a 60-minute movie. We need to optimize and ensure the narrative pacing is extremely consistent and flowing throughout.
        Review this JSON array of scenes and perform minor corrections. 
        - Ensure scene durations are perfectly distributed (none should feel too abrupt under 60 seconds, nor too long or boring exceeding 700 seconds).
        - Smooth out consecutive pacing spikes (e.g. do not have three 'fast' scenes in a row without a 'slow' or 'balanced' scene to catch focus).
        - Re-inject improved visual descriptors for the prompts or camera settings to make them feel highly cinematic.
        - Ensure total combined duration sums up strictly to exactly 3600 seconds.

        Return exactly the optimized JSON array with correct values matching the input structure:
        ${JSON.stringify(scenes)}
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          responseMimeType: "application/json",
          temperature: 0.7,
        }
      });

      const parsed = JSON.parse((response.text || "[]").trim());
      // verify math sum
      let sum = parsed.reduce((acc: number, cur: any) => acc + (cur.durationSeconds || 0), 0);
      if (sum !== 3600 && parsed.length > 0) {
        parsed[parsed.length - 1].durationSeconds += (3600 - sum);
      }
      return res.json({ scenes: parsed, adjusted: true, source: "gemini" });
    } catch (e: any) {
      console.warn("Gemini pacing optimizer failed, using backend algorithm fallback:", e.message);
    }
  }

  // Backend algorithmic pacing optimizer fallback:
  // Smooths out spikes by making sure alternating scenes have correct pacing.
  const optimized = JSON.parse(JSON.stringify(scenes));
  let runningSum = 0;
  for (let i = 0; i < optimized.length; i++) {
    // restrict durations
    if (optimized[i].durationSeconds < 90) optimized[i].durationSeconds = 120;
    if (optimized[i].durationSeconds > 650) optimized[i].durationSeconds = 550;

    // smooth double fast spikes
    if (i > 1 && optimized[i].pacingLevel === "fast" && optimized[i-1].pacingLevel === "fast") {
      optimized[i].pacingLevel = "balanced";
    }
    runningSum += optimized[i].durationSeconds;
  }

  // Enforce absolute 3600
  if (runningSum !== 3600 && optimized.length > 0) {
    const difference = 3600 - runningSum;
    optimized[optimized.length - 1].durationSeconds = Math.max(60, optimized[optimized.length - 1].durationSeconds + difference);
  }

  return res.json({ scenes: optimized, adjusted: true, source: "alg-detector" });
});

/**
 * API: /api/generate-ai-clip
 * Video generation mockup endpoint with parameters representation
 */
app.post("/api/generate-ai-clip", (req, res) => {
  const { params } = req.body;
  if (!params) {
    return res.status(400).json({ error: "Missing parameters definition" });
  }

  // Simulate video clips generation
  const id = "clip_" + Math.floor(Math.random() * 100000);
  const isImageToVideo = !!params.imageInput;

  // Render a lovely simulated cinematic outcome
  return res.json({
    id,
    prompt: params.prompt,
    videoUrl: "", // Rendered live on client canvas
    thumbnailUrl: isImageToVideo ? params.imageInput : "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop",
    duration: params.duration || 6,
    aspectRatio: params.aspectRatio,
    createdAt: new Date().toISOString(),
    generationParams: params
  });
});

/**
 * API: /api/generate-narrator-audio
 * AI Audio / TTS narrator helper
 */
app.post("/api/generate-narrator-audio", async (req, res) => {
  const { text, voiceName } = req.body;
  if (!text) {
    return res.status(400).json({ error: "Text is required for narration generation." });
  }

  const ai = getGeminiClient();
  if (ai) {
    try {
      // Use the gemini-3.1-flash-tts-preview model to create base64 speech
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-tts-preview",
        contents: [{ parts: [{ text: `Say naturally, in ${voiceName || 'Fenrir'} voice: ${text}` }] }],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName === 'Kore' ? 'Kore' : voiceName === 'Zephyr' ? 'Zephyr' : voiceName === 'Charon' ? 'Charon' : 'Fenrir' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        return res.json({ success: true, base64Audio, source: "gemini-tts" });
      }
    } catch (e: any) {
      console.warn("Gemini TTS API failed or not active, returning high-fidelity synthesis blueprint:", e.message);
    }
  }

  // Fallback to synthetic client-side speech cue
  return res.json({
    success: true,
    speechSynthesisFallback: true,
    text,
    voiceName: voiceName || "Fenrir"
  });
});

// Vite Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`E-film Production Server running on port ${PORT}`);
  });
}

startServer();
