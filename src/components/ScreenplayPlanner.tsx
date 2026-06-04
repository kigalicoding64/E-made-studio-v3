/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Project, ScreenplayScene, AspectRatio, ExportResolution, TimelineTrack, TimelineBlock } from '../types';
import { FileDown, Sparkles, BookOpen, Clock, Film, Edit3, Trash2, ArrowRightCircle, CheckCircle } from 'lucide-react';

interface ScreenplayPlannerProps {
  currentProject: Project | null;
  setCurrentProject: (proj: Project | null) => void;
  projects: Project[];
  setProjects: (projs: Project[]) => void;
}

export default function ScreenplayPlanner({
  currentProject,
  setCurrentProject,
  projects,
  setProjects
}: ScreenplayPlannerProps) {
  const [outline, setOutline] = useState('An atmospheric thriller where a research crew on an isolated orbital station discovers an ancient, complex radio signal emitting from a rogue stellar bodies.');
  const [genre, setGenre] = useState('Deep Cosmic Thriller');
  const [stylePreset, setStylePreset] = useState('IMAX 70mm Sci-Fi Glow');
  const [generating, setGenerating] = useState(false);
  const [editingSceneId, setEditingSceneId] = useState<string | null>(null);
  const [targetDuration, setTargetDuration] = useState<number>(3600);

  // Genre Options
  const genres = [
    { name: 'Deep Cosmic Thriller', label: 'Cosmic Thriller' },
    { name: 'Neo-Noir Cyberpunk Mystery', label: 'Cyberpunk' },
    { name: 'Cinematic Historical Odyssey', label: 'Historical Odyssey' },
    { name: 'Submarine Deep-Sea Suspense', label: 'Abyssal Tragedy' },
    { name: 'Post-Apocalyptic Survival Drama', label: 'Post-Apocalypse' }
  ];

  // Visual Styling Presets
  const stylePresets = [
    { value: 'IMAX 70mm Sci-Fi Glow', label: 'IMAX Sci-Fi Glow' },
    { value: 'Analog Film (35mm Coarse Grain)', label: '35mm Film' },
    { value: 'Monochrome Gothic Noir', label: 'Gothic Monochrome Noir' },
    { value: 'Vibrant Cyberpunk Anamorphic Lens Flare', label: 'Cyberpunk Anamorphic' }
  ];

  const handleGenerateScreenplay = async () => {
    setGenerating(true);
    try {
      const response = await fetch('/api/generate-screenplay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: outline, genre, stylePreset })
      });
      const data = await response.json();
      
      const rawScenes: any[] = data.scenes || [];
      const scaleFactor = targetDuration / 3600;
      
      const basicScenes: ScreenplayScene[] = rawScenes.map((item, idx) => ({
        id: `scene_${Date.now()}_${idx}`,
        sceneNumber: item.sceneNumber || (idx + 1),
        title: item.title || `ACT II: Incident ${idx + 1}`,
        setting: item.setting || 'INT. BRIDGE - NIGHT',
        timeOffsetStart: '',
        timeStartSeconds: 0,
        durationSeconds: Math.round((item.durationSeconds || 300) * scaleFactor),
        visualPrompt: item.visualPrompt || 'Descriptive cinematic visual cue.',
        cameraMovement: item.cameraMovement || 'Slow cinematic push-in',
        narrationScript: item.narrationScript || 'A narrator starts describing the scene.',
        voiceName: item.voiceName || 'Fenrir',
        pacingLevel: item.pacingLevel || 'balanced',
        emotionIndex: item.emotionIndex || 'wonder'
      }));

      // Align offsets perfectly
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

      // Enforce target screenplay sum boundaries
      const actualSum = mappedScenes.reduce((sum, s) => sum + s.durationSeconds, 0);
      if (actualSum !== targetDuration && mappedScenes.length > 0) {
        mappedScenes[mappedScenes.length - 1].durationSeconds += (targetDuration - actualSum);
      }

      const totalDuration = targetDuration;

      const videoBlocks: TimelineBlock[] = mappedScenes.map((s, idx) => ({
        id: `blk_vid_${s.id}`,
        type: 'video',
        title: s.title,
        timeStart: s.timeStartSeconds,
        duration: s.durationSeconds,
        trimL: 0,
        trimR: 0,
        colorHex: idx % 2 === 0 ? '#b45309' : '#1c1c1f', // Warm golden hues or matching style
        keyframes: [
          { id: `kf_init_${s.id}`, timeOffset: 0, opacity: 1, scale: 1, translateX: 0, translateY: 0, volume: 1 }
        ]
      }));

      const narrationBlocks: TimelineBlock[] = mappedScenes.map(s => ({
        id: `blk_vce_${s.id}`,
        type: 'voice',
        title: `Dialogue: Scene ${s.sceneNumber}`,
        text: s.narrationScript,
        voiceName: s.voiceName,
        timeStart: s.timeStartSeconds + 2, // starts shortly after visual transitions
        duration: Math.min(s.durationSeconds - 5, Math.max(15, s.narrationScript.length * 0.08)), // rough length based on text
        trimL: 0,
        trimR: 0,
        colorHex: '#0891b2', // slate blue
        keyframes: [
          { id: `kf_vol_${s.id}`, timeOffset: 0, opacity: 1, scale: 1, translateX: 0, translateY: 0, volume: 1 }
        ]
      }));

      const tracks: TimelineTrack[] = [
        { id: 'track_vid', name: 'Master Video Sequence', type: 'video', blocks: videoBlocks },
        { id: 'track_vce', name: 'Voiceover Dialog (TTS)', type: 'voice', blocks: narrationBlocks },
        { id: 'track_vfx', name: 'Ambient Sound FX', type: 'audio', blocks: [
          { id: 'amb_base', type: 'sfx', title: 'Cosmic Theme (Cinematic Ambient Synth Loop)', timeStart: 0, duration: totalDuration, trimL: 0, trimR: 0, colorHex: '#4d7c0f', keyframes: [] }
        ]}
      ];

      const newProject: Project = {
        id: `project_${Date.now()}`,
        workspaceId: 'ws_prod',
        name: `Untitled Film (${genre})`,
        description: outline,
        aspectRatio: AspectRatio.LANDSCAPE,
        exportResolution: ExportResolution.FHD_1080P,
        scenes: mappedScenes,
        tracks,
        durationSeconds: totalDuration,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setCurrentProject(newProject);
      setProjects([...projects.filter(p => p.workspaceId === 'ws_prod'), newProject]);

    } catch (e) {
      console.error("Screenplay error:", e);
    } finally {
      setGenerating(false);
    }
  };

  // Offset calculator helper
  const calculateOffsetSeconds = (scenes: any[], index: number): number => {
    let sum = 0;
    for (let i = 0; i < index; i++) {
      sum += scenes[i].durationSeconds || 300;
    }
    return sum;
  };

  const calculateOffsetString = (scenes: any[], index: number): string => {
    const secs = calculateOffsetSeconds(scenes, index);
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const rem = secs % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
  };

  const handleUpdateDuration = (sceneId: string, value: number) => {
    if (!currentProject) return;
    const cleanVal = isNaN(value) ? 120 : Math.max(30, value);
    const updatedScenes = currentProject.scenes.map(s => {
      if (s.id === sceneId) {
        return { ...s, durationSeconds: cleanVal };
      }
      return s;
    });

    // Recompute offsets 
    let runningSeconds = 0;
    const finalScenes = updatedScenes.map(s => {
      const starting = runningSeconds;
      runningSeconds += s.durationSeconds;
      
      const hrs = Math.floor(starting / 3600);
      const mins = Math.floor((starting % 3600) / 60);
      const rem = starting % 60;
      
      return {
        ...s,
        timeStartSeconds: starting,
        timeOffsetStart: `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`
      };
    });

    const overallSecs = finalScenes.reduce((acc, s) => acc + s.durationSeconds, 0);

    // Sync corresponding timeline blocks
    const syncedTracks = currentProject.tracks.map(track => {
      if (track.type === 'video') {
        const blocks = track.blocks.map((blk, idx) => {
          const correspondingScene = finalScenes[idx];
          return {
            ...blk,
            timeStart: correspondingScene.timeStartSeconds,
            duration: correspondingScene.durationSeconds
          };
        });
        return { ...track, blocks };
      }
      if (track.type === 'voice') {
        const blocks = track.blocks.map((blk, idx) => {
          const correspondingScene = finalScenes[idx];
          return {
            ...blk,
            timeStart: correspondingScene.timeStartSeconds + 2,
            duration: Math.min(correspondingScene.durationSeconds - 4, blk.duration)
          };
        });
        return { ...track, blocks };
      }
      if (track.type === 'audio') {
        const blocks = track.blocks.map(blk => {
          if (blk.type === 'sfx') return { ...blk, duration: overallSecs };
          return blk;
        });
        return { ...track, blocks };
      }
      return track;
    });

    setCurrentProject({
      ...currentProject,
      scenes: finalScenes,
      tracks: syncedTracks,
      durationSeconds: overallSecs,
      updatedAt: new Date().toISOString()
    });
  };

  const handleUpdateTextValue = (sceneId: string, field: keyof ScreenplayScene, val: any) => {
    if (!currentProject) return;
    const updatedScenes = currentProject.scenes.map(s => {
      if (s.id === sceneId) {
        return { ...s, [field]: val };
      }
      return s;
    });

    // Sync voiceover timelines if dialogue is updated
    let syncedTracks = currentProject.tracks;
    if (field === 'narrationScript' || field === 'voiceName') {
      syncedTracks = currentProject.tracks.map(track => {
        if (track.type === 'voice') {
          const blocks = track.blocks.map((blk, idx) => {
            const cs = updatedScenes[idx];
            if (cs.id === sceneId) {
              return {
                ...blk,
                text: cs.narrationScript,
                voiceName: cs.voiceName
              };
            }
            return blk;
          });
          return { ...track, blocks };
        }
        return track;
      });
    }

    setCurrentProject({
      ...currentProject,
      scenes: updatedScenes,
      tracks: syncedTracks,
      updatedAt: new Date().toISOString()
    });
  };

  return (
    <div id="screenplay-pane" className="bg-[#18181c] border border-[#2c2c35] rounded-xl flex flex-col h-full overflow-hidden shadow-2xl">
      {/* Pane Master Header */}
      <div className="px-5 py-4 border-b border-[#232329] bg-[#141416] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-amber-500" />
          <div>
            <h2 className="text-sm font-semibold text-white">Full-Film Screenplay & Storyboard Builder</h2>
            <p className="text-[10px] text-gray-400 font-mono">{targetDuration === 7200 ? '2-Hour' : '1-Hour'} Narrative Acts ({targetDuration} Seconds)</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-[8px] font-mono text-gray-500 uppercase tracking-widest leading-none mb-1">Target Length</span>
            <select
              value={targetDuration}
              onChange={(e) => setTargetDuration(parseInt(e.target.value))}
              className="bg-[#121214] border border-neutral-800 text-[10px] font-mono font-bold text-amber-400 rounded px-2 py-1 focus:outline-none cursor-pointer"
            >
              <option value="3600">1 Hour (3600s)</option>
              <option value="7200">2 Hours (7200s)</option>
            </select>
          </div>
          {currentProject && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-2.5 py-1 rounded-md flex items-center gap-1.5 font-mono">
              <CheckCircle className="h-3.5 w-3.5" />
              Active Breakdown Loaded
            </div>
          )}
        </div>
      </div>

      {/* Inputs for AI Screenplay Generation */}
      <div className="p-5 border-b border-[#232329] bg-[#1d1d22]/50 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-400 mb-1.5 font-mono">
            {targetDuration === 7200 ? '2-Hour' : '1-Hour'} Master Plot Premise & Director Constraints:
          </label>
          <textarea
            id="plot-premise-text"
            rows={2}
            value={outline}
            onChange={(e) => setOutline(e.target.value)}
            placeholder="Introduce the plot vectors, narrative atmosphere, or character anchors..."
            className="w-full text-xs bg-[#121214] border border-[#2c2c35] focus:border-amber-500/50 rounded-lg p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-amber-500/20 resize-none font-sans leading-relaxed"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5 font-mono">Narrative Genre:</label>
            <select
              id="genre-select"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full text-xs bg-[#121214] border border-[#2c2c35] focus:border-amber-500/50 rounded-lg p-2 text-white focus:outline-none"
            >
              {genres.map((g) => (
                <option key={g.name} value={g.name}>{g.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1.5 font-mono">Aesthetic Style Theme:</label>
            <select
              id="style-preset-select"
              value={stylePreset}
              onChange={(e) => setStylePreset(e.target.value)}
              className="w-full text-xs bg-[#121214] border border-[#2c2c35] focus:border-amber-500/50 rounded-lg p-2 text-white focus:outline-none"
            >
              {stylePresets.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            id="draft-screenplay-btn"
            disabled={generating}
            onClick={handleGenerateScreenplay}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 disabled:bg-neutral-800 disabled:text-neutral-500 disabled:border-[#232329] transition duration-200 text-black text-xs font-bold px-5 py-2.5 rounded-lg border-b-2 border-amber-600 shadow-md transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Sparkles className={`h-4 w-4 ${generating ? 'animate-spin' : ''}`} />
            {generating ? 'Composing 60-Min AI Narrative...' : 'Generate 60-Minute Script (Gemini)'}
          </button>
        </div>
      </div>

      {/* Screenplay Content Body */}
      <div className="flex-1 overflow-y-auto p-5 custom-scroll space-y-4">
        {!currentProject ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-[#16161a] border border-dashed border-[#2c2c35] rounded-xl my-4">
            <Film className="h-12 w-12 text-gray-600 mb-4 animate-pulse" />
            <span className="text-white font-semibold text-sm">No Story Sequence Loaded</span>
            <p className="text-xs text-gray-400 max-w-sm mt-1 mb-4 leading-relaxed">
              To write a consistent 60-minute cinematic screen script, draft an AI sequence above or create a new blank Film layout.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-[#232329]">
              <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wider font-mono">Narrative Script Breakdown</h3>
              <p className="text-[10px] text-gray-500 font-mono">
                Total Duration: <span className="text-amber-400 font-semibold">{Math.round(currentProject.durationSeconds / 60)} minutes</span>
              </p>
            </div>

            {currentProject.scenes.map((scene, i) => {
              const isEditing = editingSceneId === scene.id;
              
              return (
                <div 
                  key={scene.id}
                  className={`bg-[#121214] border rounded-lg transition-all duration-300 ${
                    isEditing ? 'border-amber-500' : 'border-[#232329] hover:border-gray-700'
                  }`}
                >
                  {/* Scene Row Header */}
                  <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#232329] bg-[#141416]/70">
                    <div className="flex items-center gap-3">
                      <span className="h-5 w-5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-xs font-bold font-mono flex items-center justify-center">
                        {scene.sceneNumber}
                      </span>
                      <div>
                        <span className="text-[10px] font-bold text-gray-500 uppercase font-mono tracking-widest">{scene.setting}</span>
                        <h4 className="text-xs font-bold text-white leading-tight">{scene.title}</h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Pacing Badge */}
                      <span className={`text-[9px] uppercase font-mono px-2 py-0.5 rounded-full border ${
                        scene.pacingLevel === 'fast' 
                          ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' 
                          : scene.pacingLevel === 'slow' 
                            ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' 
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}>
                        Pacing: {scene.pacingLevel}
                      </span>

                      {/* Emotion Badge */}
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-neutral-800 border border-neutral-750 text-gray-400">
                        {scene.emotionIndex}
                      </span>

                      {/* Scene Offset / Start Time */}
                      <div className="text-right">
                        <p className="text-[10px] font-mono text-gray-500">Starts At</p>
                        <p className="text-[10px] font-mono font-semibold text-amber-400">{scene.timeOffsetStart}</p>
                      </div>

                      {/* Edit Button Toggle */}
                      <button
                        id={`edit-scene-toggle-${scene.id}`}
                        onClick={() => setEditingSceneId(isEditing ? null : scene.id)}
                        className="p-1 px-2 border border-[#2c2c35] rounded bg-[#18181c] text-[10px] font-mono font-semibold text-gray-400 hover:text-white hover:border-gray-600 transition"
                      >
                        {isEditing ? 'Collapse' : 'Edit Script'}
                      </button>
                    </div>
                  </div>

                  {/* Scene Body (Minimized View) */}
                  {!isEditing && (
                    <div className="p-3.5 space-y-2 text-xs">
                      <p className="text-gray-400 italic">
                        <span className="font-mono text-[10px] text-gray-500 font-semibold not-italic">[Vocal Narrator ({scene.voiceName})]: </span>
                        "{scene.narrationScript}"
                      </p>
                      <div className="h-[1px] bg-[#1d1d22]" />
                      <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                        <span><strong className="text-gray-400">Visual Setup:</strong> {scene.visualPrompt.substring(0, 90)}...</span>
                        <span className="whitespace-nowrap ml-4">Duration: <strong className="text-amber-500">{scene.durationSeconds}s</strong></span>
                      </div>
                    </div>
                  )}

                  {/* Scene Body (Expanded Interactive Editing) */}
                  {isEditing && (
                    <div className="p-4 space-y-4 bg-[#141416]/30 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Title and Setting */}
                        <div>
                          <label className="block text-[10px] font-semibold text-gray-400 uppercase font-mono mb-1">Scene Title:</label>
                          <input
                            type="text"
                            value={scene.title}
                            onChange={(e) => handleUpdateTextValue(scene.id, 'title', e.target.value)}
                            className="w-full bg-[#121214] border border-[#2c2c35] rounded-md p-1.5 text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-gray-400 uppercase font-mono mb-1">Setting Header (INT/EXT):</label>
                          <input
                            type="text"
                            value={scene.setting}
                            onChange={(e) => handleUpdateTextValue(scene.id, 'setting', e.target.value)}
                            className="w-full bg-[#121214] border border-[#2c2c35] rounded-md p-1.5 text-white font-mono"
                          />
                        </div>
                      </div>

                      {/* Scene Duration and Narration Voice */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[10px] font-semibold text-gray-400 uppercase font-mono mb-1">Duration (Seconds):</label>
                          <input
                            type="number"
                            min={30}
                            max={900}
                            value={scene.durationSeconds}
                            onChange={(e) => handleUpdateDuration(scene.id, parseInt(e.target.value))}
                            className="w-full bg-[#121214] border border-[#2c2c35] rounded-md p-1.5 text-amber-400 font-mono font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-gray-400 uppercase font-mono mb-1">Narrator Character:</label>
                          <select
                            value={scene.voiceName}
                            onChange={(e) => handleUpdateTextValue(scene.id, 'voiceName', e.target.value)}
                            className="w-full bg-[#121214] border border-[#2c2c35] rounded-md p-1.5 text-gray-300"
                          >
                            <option value="Fenrir">Fenrir (Deep Cinematic Host)</option>
                            <option value="Zephyr">Zephyr (Intense Thriller Whisper)</option>
                            <option value="Kore">Kore (Warm Dramatic Narrative)</option>
                            <option value="Charon">Charon (Historic Radio Accent)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-gray-400 uppercase font-mono mb-1">Narrative Pacing Level:</label>
                          <select
                            value={scene.pacingLevel}
                            onChange={(e) => handleUpdateTextValue(scene.id, 'pacingLevel', e.target.value)}
                            className="w-full bg-[#121214] border border-[#2c2c35] rounded-md p-1.5 text-gray-300"
                          >
                            <option value="slow">Slow (Poetic/Exposition)</option>
                            <option value="balanced">Balanced (Dialogue/Development)</option>
                            <option value="fast">Fast (Action/Suspense climax)</option>
                          </select>
                        </div>
                      </div>

                      {/* Visual Prompt */}
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-400 uppercase font-mono mb-1">Text-to-Video AI Visual Prompt:</label>
                        <textarea
                          rows={2}
                          value={scene.visualPrompt}
                          onChange={(e) => handleUpdateTextValue(scene.id, 'visualPrompt', e.target.value)}
                          className="w-full bg-[#121214] border border-[#2c2c35] rounded-md p-2 text-white resize-none"
                        />
                      </div>

                      {/* Camera Directions */}
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-400 uppercase font-mono mb-1">Aesthetic Camera Instruction:</label>
                        <input
                          type="text"
                          value={scene.cameraMovement}
                          onChange={(e) => handleUpdateTextValue(scene.id, 'cameraMovement', e.target.value)}
                          className="w-full bg-[#121214] border border-[#2c2c35] rounded-md p-1.5 text-gray-300"
                        />
                      </div>

                      {/* Narration Script */}
                      <div>
                        <label className="block text-[10px] font-semibold text-gray-400 uppercase font-mono mb-1">Narration Voice-over Text:</label>
                        <textarea
                          rows={2}
                          value={scene.narrationScript}
                          onChange={(e) => handleUpdateTextValue(scene.id, 'narrationScript', e.target.value)}
                          className="w-full bg-[#121214] border border-[#2c2c35] rounded-md p-2 text-white font-serif italic"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
