/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Project, ScreenplayScene, AspectRatio, ExportResolution, TimelineTrack, TimelineBlock } from '../types';
import { Sparkles, Wand2, Play, CheckCircle2, ListTodo, Film, ChevronRight, Loader2, Video, Volume2, Music, Check, Clock } from 'lucide-react';

interface WizardCreatorProps {
  onProjectCreated: (proj: Project) => void;
}

export default function WizardCreator({ onProjectCreated }: WizardCreatorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [videoName, setVideoName] = useState('');
  const [description, setDescription] = useState('');
  const [durationSecs, setDurationSecs] = useState(1200); // default 20 minutes (1200s)
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Generation step tracking states
  const [currentStep, setCurrentStep] = useState(0);
  const [progressVal, setProgressVal] = useState(0);

  const durationOptions = [
    { label: '30 seconds (Draft Clip)', value: 30 },
    { label: '2 minutes (Cinematic Trailer)', value: 120 },
    { label: '5 minutes (Short Story)', value: 300 },
    { label: '20 minutes (Full Episodic)', value: 1200 },
    { label: '1 hour (Narrative Movie)', value: 3600 },
    { label: '2 hours (Feature Film Blockbuster)', value: 7200 }
  ];

  const handleCreateAutoPilotVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoName.trim() || !description.trim()) return;

    setIsGenerating(true);
    setCurrentStep(1);
    setProgressVal(10);

    // Phase 1: Call API to write the screenplay script
    try {
      // Step simulation timeline tick for maximum realism
      const stepTimer1 = setTimeout(() => {
        setCurrentStep(2);
        setProgressVal(40);
      }, 1500);

      const stepTimer2 = setTimeout(() => {
        setCurrentStep(3);
        setProgressVal(75);
      }, 3000);

      const stepTimer3 = setTimeout(() => {
        setCurrentStep(4);
        setProgressVal(95);
      }, 4500);

      const response = await fetch('/api/generate-screenplay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: description, 
          genre: 'E-Made AI Generated', 
          stylePreset: 'IMAX 70mm Glow' 
        })
      });

      const data = await response.json();
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      clearTimeout(stepTimer3);

      const rawScenes: any[] = data.scenes || [];
      const scaleFactor = durationSecs / 3600;

      const basicScenes: ScreenplayScene[] = rawScenes.map((item, idx) => ({
        id: `scene_${Date.now()}_${idx}`,
        sceneNumber: item.sceneNumber || (idx + 1),
        title: item.title || `${videoName} - Scene ${idx + 1}`,
        setting: item.setting || 'INT. SCENIC CORE - DAY',
        timeOffsetStart: '',
        timeStartSeconds: 0,
        durationSeconds: Math.round((item.durationSeconds || 300) * scaleFactor),
        visualPrompt: item.visualPrompt || `Bioluminescent hyperrealistic render representing ${videoName}, ultra premium detail, 8k resolution.`,
        cameraMovement: item.cameraMovement || 'Slow majestic drone pan left',
        narrationScript: item.narrationScript || `Here, the epic narrative for ${videoName} begins with power and suspense.`,
        voiceName: item.voiceName || 'Fenrir',
        pacingLevel: item.pacingLevel || 'balanced',
        emotionIndex: item.emotionIndex || 'wonder'
      }));

      // Perfect time offset alignment
      let currentSecs = 0;
      const mappedScenes = basicScenes.map((s) => {
        const offsetStart = currentSecs;
        currentSecs += s.durationSeconds;

        const hrs = Math.floor(offsetStart / 3600);
        const mins = Math.floor((offsetStart % 3600) / 60);
        const rem = offsetStart % 60;

        return {
          ...s,
          timeStartSeconds: offsetStart,
          timeOffsetStart: `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`
        };
      });

      // Align boundaries
      const actualSum = mappedScenes.reduce((sum, s) => sum + s.durationSeconds, 0);
      if (actualSum !== durationSecs && mappedScenes.length > 0) {
        mappedScenes[mappedScenes.length - 1].durationSeconds += (durationSecs - actualSum);
      }

      // Generate Timeline Tracks
      const videoBlocks: TimelineBlock[] = mappedScenes.map((s, idx) => ({
        id: `blk_vid_${s.id}`,
        type: 'video',
        title: s.title,
        timeStart: s.timeStartSeconds,
        duration: s.durationSeconds,
        trimL: 0,
        trimR: 0,
        colorHex: idx % 2 === 0 ? '#d97706' : '#1e1b4b',
        keyframes: [{ id: `kf_init_${s.id}`, timeOffset: 0, opacity: 1, scale: 1.05, translateX: 0, translateY: 0, volume: 1 }]
      }));

      const narrationBlocks: TimelineBlock[] = mappedScenes.map(s => ({
        id: `blk_vce_${s.id}`,
        type: 'voice',
        title: `Dialogue Track: Scene ${s.sceneNumber}`,
        text: s.narrationScript,
        voiceName: s.voiceName,
        timeStart: s.timeStartSeconds + 1,
        duration: Math.min(s.durationSeconds - 2, Math.max(10, s.narrationScript.length * 0.08)),
        trimL: 0,
        trimR: 0,
        colorHex: '#0d9488',
        keyframes: [{ id: `kf_vol_${s.id}`, timeOffset: 0, opacity: 1, scale: 1, translateX: 0, translateY: 0, volume: 1 }]
      }));

      const tracks: TimelineTrack[] = [
        { id: 'track_vid', name: 'AI Video Master Matrix', type: 'video', blocks: videoBlocks },
        { id: 'track_vce', name: 'AI Voice Narration Synthesis', type: 'voice', blocks: narrationBlocks },
        { id: 'track_vfx', name: 'Background Soundscape SFX', type: 'audio', blocks: [
          { id: 'amb_base', type: 'sfx', title: 'Cosmic Symphonic Ambience (Deep Synth Master Loop)', timeStart: 0, duration: durationSecs, trimL: 0, trimR: 0, colorHex: '#4d7c0f', keyframes: [] }
        ]}
      ];

      const generatedProject: Project = {
        id: `project_${Date.now()}`,
        workspaceId: 'ws_prod',
        name: videoName,
        description: description,
        aspectRatio: AspectRatio.LANDSCAPE,
        exportResolution: ExportResolution.FHD_1080P,
        scenes: mappedScenes,
        tracks,
        durationSeconds: durationSecs,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setCurrentStep(5);
      setProgressVal(100);

      setTimeout(() => {
        onProjectCreated(generatedProject);
        setIsGenerating(false);
        setIsOpen(false);
        // Clear forms
        setVideoName('');
        setDescription('');
      }, 1000);

    } catch (err) {
      console.error("AI Wizard creation error:", err);
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-[#121214] border border-amber-500/30 rounded-xl p-4 mb-4 shadow-lg shadow-amber-500/5">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center text-black">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <span className="text-[8px] font-mono bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
              E-Made Express Autopilot
            </span>
            <h3 className="text-sm font-bold text-white mt-1">Ready-to-Use Adobe-Suite Cinematic Video Creator</h3>
            <p className="text-xs text-gray-400">Specify name, storyboard plot, and duration to auto-generate a full-length masterpiece with keyframed video assets & voice narration!</p>
          </div>
        </div>
        
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="bg-amber-500 hover:bg-amber-600 font-bold text-xs text-black px-4 py-2 rounded-lg flex items-center gap-1.5 shadow transform active:translate-y-px transition cursor-pointer shrink-0"
        >
          <Wand2 className="h-4 w-4" />
          {isOpen ? 'Close Creator' : 'Launch Auto-Pilot Generator'}
        </button>
      </div>

      {isOpen && (
        <div className="mt-5 border-t border-[#232329] pt-5">
          {isGenerating ? (
            <div className="bg-[#0b0b0d] rounded-xl border border-[#222226] p-8 flex flex-col items-center justify-center text-center space-y-5">
              <Loader2 className="h-10 w-10 text-amber-500 animate-spin" />
              <div>
                <h4 className="text-sm font-bold text-white">E-Made AI is composing your Full Cinematic Masterpiece...</h4>
                <p className="text-xs text-gray-400 mt-1 max-w-md">Our models are mapping the plot script screenplay, positioning camera tracking shots, and synthesizing narrators.</p>
              </div>

              {/* Progress Container */}
              <div className="w-full max-w-md bg-neutral-900 h-2.5 rounded-full overflow-hidden border border-neutral-800">
                <div 
                  className="bg-gradient-to-r from-amber-500 to-amber-300 h-full transition-all duration-500 ease-out"
                  style={{ width: `${progressVal}%` }}
                />
              </div>
              <span className="text-[10px] font-mono text-amber-400 font-bold">{progressVal}% Rendered</span>

              {/* Steps indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 w-full max-w-xl text-left text-[11px] font-mono pt-4 border-t border-neutral-800/40">
                <div className={`p-2 rounded border flex items-center gap-2 ${currentStep >= 1 ? 'border-amber-500/20 bg-amber-500/5 text-amber-400' : 'border-neutral-850 text-gray-500'}`}>
                  {currentStep > 1 ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Loader2 className={`h-3.5 w-3.5 ${currentStep === 1 ? 'animate-spin' : ''}`} />}
                  <span>1. Scriptwriting</span>
                </div>
                <div className={`p-2 rounded border flex items-center gap-2 ${currentStep >= 2 ? 'border-amber-500/20 bg-amber-500/5 text-amber-400' : 'border-neutral-850 text-gray-500'}`}>
                  {currentStep > 2 ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Loader2 className={`h-3.5 w-3.5 ${currentStep === 2 ? 'animate-spin' : ''}`} />}
                  <span>2. Visual Keyframes</span>
                </div>
                <div className={`p-2 rounded border flex items-center gap-2 ${currentStep >= 3 ? 'border-amber-500/20 bg-amber-500/5 text-amber-400' : 'border-neutral-850 text-gray-500'}`}>
                  {currentStep > 3 ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Loader2 className={`h-3.5 w-3.5 ${currentStep === 3 ? 'animate-spin' : ''}`} />}
                  <span>3. Voice Over Synthesizer</span>
                </div>
                <div className={`p-2 rounded border flex items-center gap-2 ${currentStep >= 4 ? 'border-amber-500/20 bg-amber-500/5 text-amber-400' : 'border-neutral-850 text-gray-500'}`}>
                  {currentStep > 4 ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Loader2 className={`h-3.5 w-3.5 ${currentStep === 4 ? 'animate-spin' : ''}`} />}
                  <span>4. Playback Preview Loaded</span>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleCreateAutoPilotVideo} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider mb-1.5">
                    1. Video Master Name
                  </label>
                  <input
                    type="text"
                    required
                    value={videoName}
                    onChange={(e) => setVideoName(e.target.value)}
                    placeholder="e.g. Echoes of Midnight Abyss, Deep Space Arrival"
                    className="w-full text-xs font-semibold bg-[#0b0b0d] border border-[#232329] focus:border-amber-500 rounded-lg p-3 text-white focus:outline-none"
                  />
                </div>

                {/* Duration/Size Selector */}
                <div>
                  <label className="block text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider mb-1.5">
                    2. Select Video Size / Duration Target
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {durationOptions.map((opt) => {
                      const isSelected = durationSecs === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setDurationSecs(opt.value)}
                          className={`p-2 text-left rounded-lg border text-[11px] font-mono transition flex flex-col justify-between ${
                            isSelected 
                              ? 'bg-amber-500/15 border-amber-500 text-amber-400' 
                              : 'bg-[#0d0d0f] border-neutral-800 text-gray-400 hover:border-gray-700'
                          }`}
                        >
                          <span className="font-bold block leading-none mb-1">{opt.label.split(' ')[0]} {opt.label.split(' ')[1]}</span>
                          <span className="text-[9px] text-gray-500">{opt.label.includes('(') ? opt.label.slice(opt.label.indexOf('(')) : ''}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Description / Story Premise */}
              <div>
                <label className="block text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider mb-1.5">
                  3. Enter Video Storyboard Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your story arc, visual mood, narrator tone or cinematic sequence criteria..."
                  className="w-full text-xs bg-[#0b0b0d] border border-[#232329] focus:border-amber-500 rounded-lg p-3 text-white focus:outline-none resize-none leading-relaxed"
                />
              </div>

              {/* Trigger */}
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-extrabold text-xs px-6 py-3 rounded-lg flex items-center gap-2 shadow-lg hover:shadow-amber-500/10 cursor-pointer transition transform active:scale-95"
                >
                  <Sparkles className="h-4 w-4" />
                  E-MADE Generate Full Video Script & Preview
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
