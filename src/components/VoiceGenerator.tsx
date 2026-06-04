/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Sparkles, MessageSquare, Volume2, Mic, Play, ArrowUpRight, HelpCircle } from 'lucide-react';

interface VoiceGeneratorProps {
  onAddNarrationToTimeline: (text: string, voiceName: string) => void;
}

export default function VoiceGenerator({ onAddNarrationToTimeline }: VoiceGeneratorProps) {
  const [text, setText] = useState('In the cold expanse of the lower star sectors, silence is the only constant. Until the frequency starts fluctuating.');
  const [voiceName, setVoiceName] = useState('Fenrir');
  const [pitch, setPitch] = useState(0.85); // 0.5 to 2.0
  const [speed, setSpeed] = useState(1.0); // 0.5 to 2.0
  const [synthesizing, setSynthesizing] = useState(false);
  const [waveBlocks, setWaveBlocks] = useState<number[]>([]);

  const voices = [
    { value: 'Fenrir', label: 'Fenrir (Deep Cinematic Narrator)', gender: 'Male', style: 'Intense and Low' },
    { value: 'Zephyr', label: 'Zephyr (Suspenseful Whisper Accent)', gender: 'Female', style: 'Soft and Breathy' },
    { value: 'Kore', label: 'Kore (Warm Dramatic Exposition)', gender: 'Female', style: 'Elegant and Clear' },
    { value: 'Charon', label: 'Charon (Historic Radio Announcer)', gender: 'Male', style: 'Vintage and Textual' }
  ];

  const handleTestPlaybackVoice = () => {
    if (!text.trim()) return;

    // Utilize standard SpeechSynthesis client-side to play actual audio narration!
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = pitch;
      utterance.rate = speed;

      // Find an elegant voice fits the gender characteristics
      const allVoices = window.speechSynthesis.getVoices();
      if (allVoices.length > 0) {
        let matchingVoice = null;
        if (voiceName === 'Fenrir' || voiceName === 'Charon') {
          matchingVoice = allVoices.find(v => v.name.toLowerCase().includes('google') && v.name.toLowerCase().includes('male')) 
            || allVoices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('male'));
        } else {
          matchingVoice = allVoices.find(v => v.name.toLowerCase().includes('google') && v.name.toLowerCase().includes('female')) 
            || allVoices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('female'));
        }
        if (matchingVoice) utterance.voice = matchingVoice;
      }

      window.speechSynthesis.speak(utterance);
    } else {
      console.warn("SpeechSynthesis not supported.");
    }

    // Trigger visual waveforms simulation 
    setSynthesizing(true);
    let count = 0;
    const interval = setInterval(() => {
      setWaveBlocks(Array.from({ length: 28 }, () => Math.floor(Math.random() * 40 + 5)));
      count++;
      if (count > 20) {
        clearInterval(interval);
        setSynthesizing(false);
        setWaveBlocks([]);
      }
    }, 150);
  };

  const handleApplyNarrationWave = () => {
    if (!text.trim()) return;
    onAddNarrationToTimeline(text, voiceName);
  };

  return (
    <div id="voiceovers-control" className="bg-[#18181c] border border-[#2c2c35] rounded-xl flex flex-col h-full overflow-hidden shadow-2xl text-gray-200">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#232329] bg-[#141416] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Mic className="h-5 w-5 text-amber-500" />
          <div>
            <h2 className="text-sm font-semibold text-white">AI Voice-Over Narration Studio</h2>
            <p className="text-[10px] text-gray-400 font-mono">Continuous Multi-Speaker TTS Generator</p>
          </div>
        </div>
        <Volume2 className="h-4 w-4 text-gray-500 animate-pulse" />
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scroll">
        
        {/* Choose voice */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-400 font-mono">Narrator Voice Profile:</label>
          <select
            value={voiceName}
            onChange={(e) => setVoiceName(e.target.value)}
            className="w-full text-xs bg-[#121214] border border-[#2c2c35] rounded-lg p-2 text-white focus:outline-none focus:border-amber-500/50"
          >
            {voices.map(v => (
              <option key={v.value} value={v.value}>{v.label} ({v.style})</option>
            ))}
          </select>
        </div>

        {/* Script script editor */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-gray-400 font-mono">Narration Monologue Text:</label>
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type cinematic voice narration script to add to the active timeline scene..."
            className="w-full text-xs bg-[#121214] border border-[#2c2c35] rounded-lg p-2.5 text-white focus:ring-1 focus:ring-amber-500/20 focus:border-amber-500/50 outline-none resize-none leading-relaxed font-serif italic"
          />
        </div>

        {/* Sliders for Pitch and Speed */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="flex justify-between text-[10px] font-mono mb-1">
              <span className="text-gray-400">Voice Pitch Tuning</span>
              <span className="text-amber-400 font-semibold">{pitch}x</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={1.6}
              step={0.05}
              value={pitch}
              onChange={(e) => setPitch(parseFloat(e.target.value))}
              className="w-full h-1 bg-[#121214] border-none accent-amber-500 rounded"
            />
          </div>
          <div>
            <div className="flex justify-between text-[10px] font-mono mb-1">
              <span className="text-gray-400">Narration Speed</span>
              <span className="text-amber-400 font-semibold">{speed}x</span>
            </div>
            <input
              type="range"
              min={0.6}
              max={1.6}
              step={0.05}
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full h-1 bg-[#121214] border-none accent-amber-500 rounded"
            />
          </div>
        </div>

        {/* Waveform renderer mockup */}
        <div className="h-14 bg-[#121214] rounded-lg border border-[#232329] flex items-center justify-center relative overflow-hidden px-4">
          {synthesizing ? (
            <div className="flex gap-1 items-end h-9">
              {waveBlocks.map((ht, i) => (
                <div
                  key={i}
                  className="w-1 bg-[#0891b2] rounded-full transition-all duration-150 animate-pulse"
                  style={{ height: `${ht}%` }}
                />
              ))}
            </div>
          ) : (
            <span className="text-[10px] text-gray-500 font-mono animate-pulse uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-amber-500" />
              Real-Time Vocal Waveform Decoder Idle
            </span>
          )}
        </div>

        {/* CTA triggers */}
        <div className="flex gap-2.5 pt-1">
          <button
            id="test-playback-voice-btn"
            onClick={handleTestPlaybackVoice}
            className="flex-1 bg-[#232329] border border-[#2c2c35] hover:border-gray-500 hover:text-white transition text-gray-300 font-bold py-2 rounded-lg flex items-center justify-center gap-1.5 text-xs cursor-pointer"
          >
            <Play className="h-3.5 w-3.5" />
            Listen Voice Over
          </button>
          
          <button
            id="inject-voice-block-btn"
            onClick={handleApplyNarrationWave}
            className="flex-1 bg-amber-500 hover:bg-amber-600 transition text-black font-bold py-2 rounded-lg flex items-center justify-center gap-1.5 text-xs cursor-pointer"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
            Apply dialog
          </button>
        </div>

      </div>
    </div>
  );
}
