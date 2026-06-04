/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AspectRatio, ExportResolution, CameraSettings, GenerationParams, GeneratedClip } from '../types';
import { Video, Image, Sliders, Play, Film, Sparkles, Wand2, Upload, AlertCircle, RefreshCw, ZoomIn, Eye } from 'lucide-react';

interface CinemaGeneratorProps {
  onAddClipToSelectedScene: (clip: GeneratedClip) => void;
}

export default function CinemaGenerator({ onAddClipToSelectedScene }: CinemaGeneratorProps) {
  const [prompt, setPrompt] = useState('An cinematic close-up shot of a cybernetic eye projecting volumetric holograms of alien constellations in a moody cyberpunk laboratory.');
  const [negativePrompt, setNegativePrompt] = useState('blurry, lower quality, static background, artifact distortions, 2D vector, cartoon');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.LANDSCAPE);
  const [resolution, setResolution] = useState<ExportResolution>(ExportResolution.FHD_1080P);
  const [stylePreset, setStylePreset] = useState('cinematic');
  const [duration, setDuration] = useState(8);
  const [fps, setFps] = useState(24);
  const [seed, setSeed] = useState(42031);

  // Camera Motion State
  const [camera, setCamera] = useState<CameraSettings>({
    motion: 'zoom',
    direction: 'in',
    speed: 5,
    strength: 6,
    noise: 2
  });

  // Image reference for Image-to-Video
  const [imgInput, setImgInput] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState(false);

  // Output generated lists
  const [queue, setQueue] = useState<{ id: string; progress: number; text: string; status: 'pending'|'rendering'|'done' }[]>([]);
  const [generatedClips, setGeneratedClips] = useState<GeneratedClip[]>([
    {
      id: 'clip_mock_1',
      prompt: 'Cinematic wide of a starship breaching a vibrant teal nebula.',
      videoUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop', // used in player as animated frame
      thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300&auto=format&fit=crop',
      duration: 8,
      aspectRatio: AspectRatio.LANDSCAPE,
      createdAt: new Date().toISOString(),
      generationParams: {
        prompt: 'Cinematic wide of a starship breaching a vibrant teal nebula.',
        aspectRatio: AspectRatio.LANDSCAPE,
        resolution: ExportResolution.FHD_1080P,
        duration: 8,
        fps: 24,
        camera: { motion: 'pan', direction: 'right', speed: 4, strength: 5, noise: 1 },
        stylePreset: 'cinematic',
        seed: 3910
      }
    },
    {
      id: 'clip_mock_2',
      prompt: 'Retro-futuristic computer monitor scanning decryption arrays.',
      videoUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop',
      thumbnailUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=300&auto=format&fit=crop',
      duration: 6,
      aspectRatio: AspectRatio.LANDSCAPE,
      createdAt: new Date().toISOString(),
      generationParams: {
        prompt: 'Retro-futuristic computer monitor scanning decryption arrays.',
        aspectRatio: AspectRatio.LANDSCAPE,
        resolution: ExportResolution.FHD_1080P,
        duration: 6,
        fps: 24,
        camera: { motion: 'zoom', direction: 'in', speed: 3, strength: 4, noise: 1 },
        stylePreset: 'cinematic',
        seed: 12241
      }
    }
  ]);

  // Handle Drag / Drop for Image references (Image-to-Video)
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  const handleDragLeave = () => {
    setIsDragOver(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) setImgInput(event.target.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleManualImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) setImgInput(event.target.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTriggerClipGeneration = async () => {
    if (!prompt.trim()) return;

    const opId = "op_" + Date.now();
    setQueue(prev => [...prev, { id: opId, progress: 5, text: "Contacting E-film high-resolution video nodes...", status: 'pending' }]);

    // Progress updates 
    let currentProgress = 5;
    const intervalObj = setInterval(() => {
      currentProgress += Math.floor(Math.random() * 15 + 5);
      
      let alertMsg = "Synthesizing cinematic keyframes...";
      if (currentProgress > 25) alertMsg = "Computing consistent temporal flow dimensions...";
      if (currentProgress > 50) alertMsg = "Optimizing 2.35:1 aspect grading vectors...";
      if (currentProgress > 75) alertMsg = "Bundling final high-resolution export container...";

      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(intervalObj);
        
        // Push generated clip 
        const newClipId = "clip_" + Date.now();
        const generated: GeneratedClip = {
          id: newClipId,
          prompt,
          videoUrl: imgInput || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&auto=format&fit=crop",
          thumbnailUrl: imgInput || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=300&auto=format&fit=crop",
          duration,
          aspectRatio,
          createdAt: new Date().toISOString(),
          generationParams: {
            prompt,
            negativePrompt,
            aspectRatio,
            resolution,
            duration,
            fps,
            camera,
            stylePreset,
            imageInput: imgInput || undefined,
            seed
          }
        };

        setGeneratedClips(prev => [generated, ...prev]);
        setQueue(prev => prev.filter(q => q.id !== opId));
      } else {
        setQueue(prev => prev.map(q => q.id === opId ? { ...q, progress: currentProgress, text: alertMsg, status: 'rendering' } : q));
      }
    }, 2000);
  };

  return (
    <div id="video-generator-widget" className="bg-[#18181c] border border-[#2c2c35] rounded-xl flex flex-col h-full overflow-hidden shadow-2xl text-gray-200">
      
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#232329] bg-[#141416] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wand2 className="h-5 w-5 text-amber-500" />
          <div>
            <h2 className="text-sm font-semibold text-white">Intuitive AI Video Generator Suite</h2>
            <p className="text-[10px] text-gray-400 font-mono">Text-to-Video & Image-to-Video Model Node</p>
          </div>
        </div>
        <span className="hidden sm:inline bg-amber-500/10 text-amber-400 text-[9px] font-semibold border border-amber-500/20 px-2 py-0.5 rounded font-mono uppercase tracking-wider">
          Imagen 5.0 High-Res
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-5 custom-scroll space-y-5">
        
        {/* Toggle Mode: Image-to-Video Reference upload area */}
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-gray-400 font-mono">Dynamic Motion Creation Inputs:</label>
          <div 
            id="drag-ref-zone"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border border-dashed rounded-lg p-4 flex flex-col items-center justify-center text-center transition cursor-pointer relative ${
              isDragOver ? 'border-amber-500 bg-amber-500/5' : 'border-[#2c2c35] bg-[#121214] hover:border-gray-600'
            }`}
          >
            {imgInput ? (
              <div className="relative group max-w-xs rounded overflow-hidden">
                <img
                  src={imgInput}
                  alt="Image Reference Mode"
                  className="max-h-24 object-cover rounded"
                  referrerPolicy="no-referrer"
                />
                <button
                  id="remove-img-ref-btn"
                  onClick={() => setImgInput('')}
                  className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-rose-400 text-[10px] font-bold font-mono transition"
                >
                  Clear Reference
                </button>
              </div>
            ) : (
              <>
                <Upload className="h-6 w-6 text-gray-500 mb-2" />
                <span className="text-[11px] text-gray-400">Drag & Drop starting image for <strong className="text-amber-400">Image-to-Video</strong> motion</span>
                <p className="text-[9px] text-gray-500 mt-1">Or click to select photo file</p>
                <input
                  type="file"
                  id="manual-img-upload-field"
                  accept="image/*"
                  onChange={handleManualImageSelect}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </>
            )}
          </div>
        </div>

        {/* Dynamic Prompt Text Area */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="block text-xs font-semibold text-gray-400 font-mono">Cinematic Video Prompt:</label>
            <button
              id="prompt-enhance-btn"
              onClick={() => setPrompt(p => p + ", highly detailed, volumetric glow, IMAX film, masterpiece grade grading")}
              className="text-[9px] flex items-center gap-1 text-amber-400 hover:text-amber-300 font-mono"
            >
              <Sparkles className="h-3 w-3" />
              Enhance Prompt
            </button>
          </div>
          <textarea
            id="render-prompt-input"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full text-xs bg-[#121214] border border-[#2c2c35] focus:border-amber-500/50 rounded-lg p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-amber-500/20 resize-none font-sans leading-relaxed"
          />
        </div>

        {/* Negative prompts */}
        <div className="space-y-1">
          <label className="block text-[10px] font-medium text-gray-400 font-mono uppercase">Negative Constraints:</label>
          <input
            type="text"
            id="negative-prompt"
            value={negativePrompt}
            onChange={(e) => setNegativePrompt(e.target.value)}
            className="w-full text-[10px] bg-[#121214] border border-[#2c2c35] focus:outline-none focus:border-gray-600 rounded p-1.5 text-gray-300"
          />
        </div>

        {/* Advanced Parameter Controls */}
        <div id="generation-sliders-box" className="border-t border-[#232329] pt-4 space-y-4">
          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-300 font-mono uppercase tracking-wide">
            <Sliders className="h-3.5 w-3.5" />
            Parameter Controls
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-medium text-gray-400 font-mono mb-1">Aspect Ratio Selector:</label>
              <select
                id="param-aspect-ratio"
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                className="w-full text-[10px] bg-[#121214] border border-[#2c2c35] rounded p-1 text-white focus:outline-none"
              >
                <option value={AspectRatio.LANDSCAPE}>16:9 Landscape</option>
                <option value={AspectRatio.PORTRAIT}>9:16 Portrait</option>
                <option value={AspectRatio.CINEMASCOPE}>2.35:1 CinemaScope</option>
                <option value={AspectRatio.SQUARE}>1:1 Square</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-medium text-gray-400 font-mono mb-1">Camera Motion Mode:</label>
              <select
                id="param-camera-motion"
                value={camera.motion}
                onChange={(e) => setCamera({ ...camera, motion: e.target.value as any })}
                className="w-full text-[10px] bg-[#121214] border border-[#2c2c35] rounded p-1 text-white focus:outline-none"
              >
                <option value="zoom">Zoom</option>
                <option value="pan">Pan</option>
                <option value="tilt">Tilt</option>
                <option value="roll">Roll</option>
                <option value="static">Static</option>
              </select>
            </div>
          </div>

          {/* Sizing: Motion strength pan speed */}
          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-[9px] font-mono mb-0.5">
                <span className="text-gray-400">Camera Speed Index</span>
                <span className="text-amber-400 font-semibold">{camera.speed}x</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={camera.speed}
                onChange={(e) => setCamera({ ...camera, speed: parseInt(e.target.value) })}
                className="w-full h-1 bg-[#121214] border-none accent-amber-500 rounded"
              />
            </div>

            <div>
              <div className="flex justify-between text-[9px] font-mono mb-0.5">
                <span className="text-gray-400">Motion Strength Index</span>
                <span className="text-amber-400 font-semibold">{camera.strength}/10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={camera.strength}
                onChange={(e) => setCamera({ ...camera, strength: parseInt(e.target.value) })}
                className="w-full h-1 bg-[#121214] border-none accent-amber-500 rounded"
              />
            </div>
          </div>

          {/* More details */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="bg-[#121214] border border-[#232329] rounded p-2 text-center">
              <span className="block text-[8px] text-gray-500 font-mono uppercase">Duration</span>
              <select
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="bg-transparent font-semibold font-mono text-[10px] text-gray-300 focus:outline-none cursor-pointer"
              >
                <option value="4" className="bg-[#18181c]">4s Clip</option>
                <option value="12" className="bg-[#18181c]">12s Clip</option>
                <option value="30" className="bg-[#18181c]">30s Clip</option>
                <option value="60" className="bg-[#18181c]">1m Clip</option>
                <option value="300" className="bg-[#18181c]">5m Clip</option>
                <option value="900" className="bg-[#18181c]">15m Clip</option>
                <option value="1800" className="bg-[#18181c]">30m Film</option>
                <option value="3600" className="bg-[#18181c]">1h Movie</option>
                <option value="7200" className="bg-[#18181c]">2h Feature Film</option>
              </select>
            </div>

            <div className="bg-[#121214] border border-[#232329] rounded p-2 text-center">
              <span className="block text-[8px] text-gray-500 font-mono uppercase">FPS limits</span>
              <select
                value={fps}
                onChange={(e) => setFps(parseInt(e.target.value))}
                className="bg-transparent font-semibold font-mono text-[10px] text-gray-300 focus:outline-none"
              >
                <option value="24" className="bg-[#18181c]">24 FPS</option>
                <option value="30" className="bg-[#18181c]">30 FPS</option>
                <option value="60" className="bg-[#18181c]">60 FPS</option>
              </select>
            </div>

            <div className="bg-[#121214] border border-[#232329] rounded p-2 text-center">
              <span className="block text-[8px] text-gray-500 font-mono uppercase">Render Seed</span>
              <input
                type="number"
                value={seed}
                onChange={(e) => setSeed(parseInt(e.target.value) || 0)}
                className="bg-transparent text-center font-semibold font-mono text-[10px] text-gray-300 w-full focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Generate Clip Callback Trigger */}
        <div>
          <button
            id="trigger-video-render-btn"
            onClick={handleTriggerClipGeneration}
            className="w-full bg-amber-500 hover:bg-amber-600 transition text-black font-bold py-2 px-4 rounded-lg flex items-center justify-center gap-2 text-xs cursor-pointer"
          >
            <Video className="h-4 w-4" />
            {imgInput ? 'Render Image-to-Video Clip' : 'Generate Cinematic AI Clip'}
          </button>
        </div>

        {/* Render Queues status logs */}
        {queue.length > 0 && (
          <div className="bg-[#121214] border border-[#232329] rounded-lg p-3 space-y-2">
            <span className="text-[10px] font-mono text-gray-500 flex items-center gap-1.5">
              <RefreshCw className="h-3 w-3 animate-spin text-amber-400" />
              Active High-Resolution Export Nodes:
            </span>
            {queue.map(q => (
              <div key={q.id} className="space-y-1">
                <div className="flex justify-between text-[9px] font-mono text-gray-300">
                  <span className="text-amber-400 font-semibold animate-pulse">{q.text}</span>
                  <span>{q.progress}%</span>
                </div>
                <div className="h-1.5 w-full bg-[#1c1c1f] rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 transition-all duration-300" style={{ width: `${q.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Output list of generated clips */}
        <div className="space-y-3 pt-2">
          <span className="block text-[10px] font-bold text-gray-400 font-mono uppercase tracking-wider">Workspace AI Clips Library:</span>
          
          <div className="space-y-2">
            {generatedClips.map((clip) => (
              <div key={clip.id} className="bg-[#121214] border border-[#232329] rounded-lg p-2.5 flex gap-3 relative hover:border-gray-700 transition">
                <img
                  src={clip.thumbnailUrl}
                  alt="Clip layout Thumbnail"
                  className="w-16 h-12 rounded object-cover cursor-pointer hover:opacity-85"
                  referrerPolicy="no-referrer"
                />
                
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <p className="text-[10px] text-gray-200 mt-0.5 line-clamp-2 pr-12 font-sans font-medium" title={clip.prompt}>{clip.prompt}</p>
                  
                  <div className="flex gap-2 text-[8px] font-mono text-gray-500">
                    <span>{clip.duration}s clip</span>
                    <span>•</span>
                    <span>{clip.aspectRatio} Aspect</span>
                  </div>
                </div>

                {/* Insertion hook */}
                <button
                  id={`hook-add-clip-${clip.id}`}
                  onClick={() => onAddClipToSelectedScene(clip)}
                  className="absolute right-2.5 bottom-2.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[9px] font-bold font-mono px-2 py-0.5 rounded cursor-pointer"
                >
                  Apply to Scene
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
