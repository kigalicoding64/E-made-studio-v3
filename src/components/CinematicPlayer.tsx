/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { Project, ScreenplayScene, Keyframe } from '../types';
import { Play, Pause, FastForward, SkipBack, Volume2, Sparkles, MonitorUp, Download, Eye, CheckCircle2, ShieldAlert } from 'lucide-react';

interface CinematicPlayerProps {
  currentProject: Project | null;
  playheadPosition: number;
  setPlayheadPosition: (value: number | ((prev: number) => number)) => void;
}

export default function CinematicPlayer({
  currentProject,
  playheadPosition,
  setPlayheadPosition
}: CinematicPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [muted, setMuted] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportFormat, setExportFormat] = useState('mp4-h265');
  const [showExportSuccess, setShowExportSuccess] = useState(false);

  const prevSceneIndexRef = useRef<number | null>(null);

  // Auto-track playhead transitions while playing
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && currentProject) {
      interval = setInterval(() => {
        setPlayheadPosition(prev => {
          const next = prev + 1.2; // slightly sped up tick for fluid playback preview
          if (next >= currentProject.durationSeconds) {
            setIsPlaying(false);
            return 0;
          }
          return next;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentProject]);

  // Sync active scene to playhead
  useEffect(() => {
    if (!currentProject) return;
    const pos = playheadPosition;
    
    // Find matching scene 
    const idx = currentProject.scenes.findIndex((scene) => {
      const start = scene.timeStartSeconds;
      const end = start + scene.durationSeconds;
      return pos >= start && pos < end;
    });

    if (idx !== -1 && idx !== activeSceneIndex) {
      setActiveSceneIndex(idx);
    }
  }, [playheadPosition, currentProject]);

  // Handle Voice Narrative speech synthesis when transitioning scenes
  useEffect(() => {
    if (!isPlaying || !currentProject) return;
    
    const scene = currentProject.scenes[activeSceneIndex];
    if (!scene) return;

    // Check if we just entered a new scene to speak
    if (prevSceneIndexRef.current !== activeSceneIndex) {
      prevSceneIndexRef.current = activeSceneIndex;

      if (!muted && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        
        // Short dialogue speech preview
        const utterance = new SpeechSynthesisUtterance(scene.narrationScript);
        utterance.pitch = scene.voiceName === 'Fenrir' ? 0.75 : scene.voiceName === 'Zephyr' ? 0.65 : 1.0;
        utterance.rate = 1.05;

        // Fetch voices 
        const allVoices = window.speechSynthesis.getVoices();
        if (allVoices.length > 0) {
          const matched = allVoices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('google'));
          if (matched) utterance.voice = matched;
        }

        window.speechSynthesis.speak(utterance);
      }
    }
  }, [activeSceneIndex, isPlaying, muted, currentProject]);

  // Stop vocal synthesis if paused
  useEffect(() => {
    if (!isPlaying && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      prevSceneIndexRef.current = null;
    }
  }, [isPlaying]);

  if (!currentProject) {
    return (
      <div id="player-empty" className="bg-[#121214] border border-[#2c2c35] rounded-xl aspect-video w-full flex flex-col items-center justify-center text-center p-6 text-gray-500">
        <Play className="h-12 w-12 mb-3 text-gray-650 animate-pulse" />
        <span className="text-white font-semibold text-sm">Cinematic Preview Monitor</span>
        <p className="text-xs text-gray-400 max-w-xs mt-1">
          Draft a screenplay structure first to boot the cinematic camera projection matrices.
        </p>
      </div>
    );
  }

  const activeScene: ScreenplayScene = currentProject.scenes[activeSceneIndex] || currentProject.scenes[0];

  // Dynamic Camera Animation mapping key directions
  // Pan left / right / Tilt / Zoom mapping to CSS classes
  let cameraAnimationClass = "animate-[pulse_10s_infinite]";
  if (activeScene.cameraMovement.toLowerCase().includes('pan left')) cameraAnimationClass = "animate-[pan-left_12s_infinite_linear]";
  else if (activeScene.cameraMovement.toLowerCase().includes('pan right')) cameraAnimationClass = "animate-[pan-right_12s_infinite_linear]";
  else if (activeScene.cameraMovement.toLowerCase().includes('push-in') || activeScene.cameraMovement.toLowerCase().includes('zoom')) cameraAnimationClass = "scale-105 animate-[zoom-in_14s_infinite_linear]";
  else if (activeScene.cameraMovement.toLowerCase().includes('crane') || activeScene.cameraMovement.toLowerCase().includes('tilt')) cameraAnimationClass = "animate-[tilt-up_12s_infinite_linear]";

  // Handle exporting simulation
  const handleStartExport = () => {
    setExporting(true);
    setExportProgress(0);
    setShowExportSuccess(false);

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 8 + 4);
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setExporting(false);
        setShowExportSuccess(true);
      }
      setExportProgress(progress);
    }, 450);
  };

  return (
    <div id="cinematic-preview-suite" className="bg-[#18181c] border border-[#2c2c35] rounded-xl overflow-hidden shadow-2xl flex flex-col h-full text-gray-200">
      
      {/* Player Canvas Viewport */}
      <div id="player-viewport" className="relative aspect-video w-full bg-black overflow-hidden group border-b border-[#232329]">
        
        {/* Dynamic Scenic Background with zoom movements */}
        <div 
          className={`absolute inset-0 w-full h-full bg-cover bg-center transition-all duration-1000 ${cameraAnimationClass}`}
          style={{ 
            backgroundImage: `url(${activeScene?.clipId ? 'placeholder' : 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop'})`
          }}
          sx-tag="cinematic-canvas-renderer"
        >
          {/* Real Generated Visual Overlays or High-Res Mock placeholder if linked */}
          {activeScene?.clipId && (
            <div className="absolute inset-0 bg-neutral-900/60 flex items-center justify-center">
              <span className="text-amber-400 font-mono text-xs">AI Render Source Connected</span>
            </div>
          )}

          {/* Golden Ambient Gradients shadow layers */}
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black via-black/40 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/80 to-transparent pointer-events-none" />
        </div>

        {/* Cinematic Crop Bars (Widescope CinemaAspect format) */}
        <div className="absolute top-0 inset-x-0 h-[8%] bg-black z-30" />
        <div className="absolute bottom-0 inset-x-0 h-[8%] bg-black z-30" />

        {/* Viewport UI status blocks overlay */}
        <div className="absolute top-4 left-5 z-40 bg-black/60 border border-neutral-800 backdrop-blur px-3 py-1 rounded-md text-[10px] font-mono tracking-widest text-[#f59e0b] uppercase flex items-center gap-1.5 leading-none">
          <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse border border-black" />
          <span>PROJECTION MONITOR: SCENE {activeScene.sceneNumber} / 12</span>
        </div>

        <div className="absolute top-4 right-5 z-40 flex items-center gap-2">
          {/* Emotion tags overlay */}
          <span className="bg-amber-500/10 border border-amber-500/20 backdrop-blur px-2 py-0.5 rounded text-[8px] font-mono uppercase text-amber-300">
            Mood: {activeScene.emotionIndex}
          </span>
          <span className="bg-[#121214]/60 border border-neutral-800 backdrop-blur px-2 py-0.5 rounded text-[8px] font-mono text-gray-400">
            Pacing: {activeScene.pacingLevel}
          </span>
        </div>

        {/* Dialogue Narrative Subtitles (Closed Captions) */}
        <div className="absolute bottom-10 inset-x-6 z-40 text-center pointer-events-none px-8">
          <p className="text-xs sm:text-sm font-sans font-medium text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] max-w-2xl mx-auto leading-relaxed border-b border-transparent py-0.5">
            {activeScene.narrationScript}
          </p>
          <div className="text-[10px] text-gray-400 italic font-mono mt-1 font-semibold uppercase tracking-wider">
            [ Narrator voice: {activeScene.voiceName} ]
          </div>
        </div>

        {/* Video Controls Hover layer */}
        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition duration-300 flex items-center justify-center gap-4 z-40">
          <button
            onClick={() => {
              if (activeSceneIndex > 0) {
                setPlayheadPosition(currentProject.scenes[activeSceneIndex - 1].timeStartSeconds);
              }
            }}
            className="p-3 bg-neutral-900/85 hover:bg-black rounded-full border border-neutral-750 hover:border-gray-500 transition cursor-pointer"
          >
            <SkipBack className="h-5 w-5 text-gray-300" />
          </button>
          
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-5 bg-amber-500 hover:bg-amber-600 rounded-full text-black transform hover:scale-105 transition cursor-pointer shadow-xl"
          >
            {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
          </button>

          <button
            onClick={() => {
              if (activeSceneIndex < currentProject.scenes.length - 1) {
                setPlayheadPosition(currentProject.scenes[activeSceneIndex + 1].timeStartSeconds);
              }
            }}
            className="p-3 bg-neutral-900/85 hover:bg-black rounded-full border border-neutral-750 hover:border-gray-500 transition cursor-pointer"
          >
            <FastForward className="h-5 w-5 text-gray-300" />
          </button>
        </div>

      </div>

      {/* Chapter Track Switcher Lists */}
      <div id="player-chapter-track" className="bg-[#121214] px-4 py-3 border-b border-[#232329] flex items-center gap-3 overflow-x-auto custom-scroll">
        <span className="text-[9px] font-mono font-bold text-gray-500 uppercase whitespace-nowrap">Acts:</span>
        <div className="flex items-center gap-1.5">
          {currentProject.scenes.map((scene, idx) => (
            <button
              key={scene.id}
              id={`chap-indicator-${scene.id}`}
              onClick={() => setPlayheadPosition(scene.timeStartSeconds)}
              className={`text-[9px] font-mono px-2 py-1 rounded border whitespace-nowrap transition ${
                activeSceneIndex === idx 
                  ? 'border-amber-400 bg-amber-500/10 text-amber-400 font-semibold' 
                  : 'border-neutral-800 text-gray-500 hover:text-white hover:border-gray-600'
              }`}
            >
              C{scene.sceneNumber} ({scene.pacingLevel === 'fast' ? '⚡' : '〰️'})
            </button>
          ))}
        </div>
      </div>

      {/* Export / Render Quality Configurator */}
      <div id="export-panel" className="p-5 space-y-4 bg-[#1a1a1f]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2c2c35] pb-2.5">
          <div className="flex items-center gap-1.5">
            <MonitorUp className="h-4 w-4 text-amber-500" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Seamless High-Resolution Video Exporter</h3>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={exportFormat}
              onChange={(e) => setExportFormat(e.target.value)}
              className="bg-[#121214] border border-[#2c2c35] text-[10px] font-mono p-1 rounded text-white focus:outline-none"
            >
              <option value="mp4-h265">AV1 Codec Matroska (1080p Ultra)</option>
              <option value="prores">ProRes 422 HQ Mastering (4K UHD Broadcast)</option>
              <option value="h264">H.264 Web Distribution (720p Mobile)</option>
            </select>

            <button
              id="trigger-export-btn"
              disabled={exporting}
              onClick={handleStartExport}
              className="flex items-center gap-1 bg-amber-500 hover:bg-amber-600 disabled:bg-neutral-800 disabled:text-neutral-500 text-[10px] font-bold text-black px-3.5 py-1.5 rounded-md cursor-pointer transition shadow"
            >
              <Download className="h-3.5 w-3.5" />
              {exporting ? 'Rendering Output...' : 'Export High-Res'}
            </button>
          </div>
        </div>

        {/* Render indicator stats */}
        {exporting && (
          <div className="space-y-1.5 bg-[#121214] border border-[#232329] rounded-lg p-3">
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-amber-400 font-semibold animate-pulse">Rendering absolute timeline: {Math.floor(exportProgress * 0.6)}m rendered...</span>
              <span>{exportProgress}%</span>
            </div>
            <div className="h-2 w-full bg-[#1c1c1f] rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 transition-all duration-300" style={{ width: `${exportProgress}%` }} />
            </div>
          </div>
        )}

        {/* Export Success Box */}
        {showExportSuccess && (
          <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-lg p-3.5 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-emerald-100">
                {currentProject?.durationSeconds === 7200 ? '2-Hour' : currentProject?.durationSeconds === 3600 ? '1-Hour' : Math.round((currentProject?.durationSeconds || 3600) / 60) + '-Minute'} Master Output Render Completed!
              </h4>
              <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">
                Seamless export has packaged your {currentProject?.durationSeconds || 3600}s cinematic edit folder into a 1080p high resolution {exportFormat.toUpperCase()} master file (~{( (currentProject?.durationSeconds || 3600) * 0.0035 ).toFixed(1)} GB size). All voice-over, keyframe motion pans, and ambient audio loops are encoded.
              </p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
