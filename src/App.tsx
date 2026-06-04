/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Project, Workspace, GeneratedClip, AspectRatio, ExportResolution, TimelineTrack, TimelineBlock } from './types';
import WorkspaceSelector from './components/WorkspaceSelector';
import ScreenplayPlanner from './components/ScreenplayPlanner';
import AIPacingDiagnostics from './components/AIPacingDiagnostics';
import CinemaGenerator from './components/CinemaGenerator';
import VoiceGenerator from './components/VoiceGenerator';
import TimelineEditor from './components/TimelineEditor';
import CinematicPlayer from './components/CinematicPlayer';
import WizardCreator from './components/WizardCreator';
import { Film, BookOpen, Wand2, Mic, Settings, Play, Info, Layers, CheckCircle2, Undo2, Redo2, Sliders, Monitor, Check } from 'lucide-react';

export default function App() {
  const [currentWorkspace, setCurrentWorkspace] = useState<Workspace>({
    id: 'ws_prod',
    name: 'E-Film Core Workspace',
    description: 'Main collaborative workspace for corporate film development and AI cinematic edits.',
    members: [
      { id: 'm1', name: 'Alex Rivera', avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop', role: 'Director', status: 'active' },
      { id: 'm2', name: 'Sofia Chen', avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop', role: 'Sound Engineer', status: 'active' },
      { id: 'm3', name: 'Marcus Vance', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop', role: 'Editor', status: 'idle' },
      { id: 'm4', name: 'E-Film Bot', avatarUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop', role: 'AI Assistant', status: 'active' }
    ]
  });

  const [activeTab, setActiveTab] = useState<'screenplay' | 'generator' | 'voiceover'>('screenplay');
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [playheadPosition, setPlayheadPosition] = useState<number>(0);
  const [workspaceLayout, setWorkspaceLayout] = useState<'premier' | 'storyboarding' | 'vfx' | 'audiomixer'>('premier');

  useEffect(() => {
    if (workspaceLayout === 'storyboarding') {
      setActiveTab('screenplay');
    } else if (workspaceLayout === 'vfx') {
      setActiveTab('generator');
    } else if (workspaceLayout === 'audiomixer') {
      setActiveTab('voiceover');
    }
  }, [workspaceLayout]);

  // Generate initial mock project with 12 acts/chapters representing exactly 1-hour of screenplay timeline
  const initialProject: Project = {
    id: 'project_preset_1',
    workspaceId: 'ws_prod',
    name: 'Prometheus Signal - Act I',
    description: 'A deep-space cosmic horror narrative exploring anomalous transmissions from sector 14.',
    aspectRatio: AspectRatio.LANDSCAPE,
    exportResolution: ExportResolution.FHD_1080P,
    scenes: [
      {
        id: 'sc_p1',
        sceneNumber: 1,
        title: 'Opening Image: Celestial Drift',
        setting: 'EXT. DEEP SPACE - CHRONOS SECTOR',
        timeOffsetStart: '00:00:00',
        timeStartSeconds: 0,
        durationSeconds: 220,
        visualPrompt: 'IMAX film style close cinematic wide of isolated orbital radio satellite floating in infinite midnight space, framed by a massive amber glowing ring of Saturn, cold teal color spaces, heavy film grain, master lighting.',
        cameraMovement: 'Slow push-in on 35mm spherical prime lens',
        narrationScript: 'In the cold expanse of the lower star sectors, silence is the only constant. Until the frequency starts fluctuating.',
        voiceName: 'Fenrir',
        pacingLevel: 'slow',
        emotionIndex: 'wonder'
      },
      {
        id: 'sc_p2',
        sceneNumber: 2,
        title: 'Theme Stated: The Signal Anomalies',
        setting: 'INT. COMMUNICATIONS BRIDGE - NIGHT',
        timeOffsetStart: '00:03:40',
        timeStartSeconds: 220,
        durationSeconds: 260,
        visualPrompt: 'Analog film, interior control decks lined with glowing neon oscilloscope vectors, cathode ray tubes flickering decryption arrays in warm amber shadows.',
        cameraMovement: 'Slow drone tilt down with subtle kinetic drift',
        narrationScript: 'The signal Prometheus wasn’t a transmission. It was a sequence of structural vectors recurring in prime intervals.',
        voiceName: 'Kore',
        pacingLevel: 'slow',
        emotionIndex: 'melancholic'
      },
      {
        id: 'sc_p3',
        sceneNumber: 3,
        title: 'Catalyst: Demanding Answers',
        setting: 'INT. COMMAND COMMONS - DAY',
        timeOffsetStart: '00:08:00',
        timeStartSeconds: 480,
        durationSeconds: 280,
        visualPrompt: 'Dramatic lighting highlighting characters debating around a volumetric 3D blue wireframe galaxy map projection floating in the room center.',
        cameraMovement: 'Kinetic panning transition and micro-gimbal correction_r',
        narrationScript: '“We are looking at coordinates that do not exist on our charts,” Dr. Vance declared, tracing the pulsing lights of the volumetric wireframe.',
        voiceName: 'Fenrir',
        pacingLevel: 'balanced',
        emotionIndex: 'suspense'
      },
      {
        id: 'sc_p4',
        sceneNumber: 4,
        title: 'Debate: First Breach Vectors',
        setting: 'EXT. LAB CORES - SECURED SECTOR',
        timeOffsetStart: '00:12:40',
        timeStartSeconds: 760,
        durationSeconds: 310,
        visualPrompt: 'Deep submarine aesthetics, a massive hydraulic gate venting white steam in high contrast amber and gunmetal lighting.',
        cameraMovement: 'High altitude scenic crane ascent with subtle lens flare',
        narrationScript: 'Opening the core meant exposing the station grid to a foreign feedback. But curiosity was already a terminal epidemic.',
        voiceName: 'Charon',
        pacingLevel: 'balanced',
        emotionIndex: 'fear'
      },
      {
        id: 'sc_p5',
        sceneNumber: 5,
        title: 'Transition: Launching the Probe',
        setting: 'EXT. ORBITAL PATHS - VACUUM',
        timeOffsetStart: '00:17:50',
        timeStartSeconds: 1070,
        durationSeconds: 320,
        visualPrompt: 'IMAX Sci-Fi, a miniature steel drone ejecting kinetic exhaust flares, diving at high speed towards a colorful gas rift.',
        cameraMovement: 'Kinetic tracking shot on gimbal stabilizers',
        narrationScript: 'The probe went quiet on contact. But the telemetry was streaming high resolution spatial distortions in waves.',
        voiceName: 'Zephyr',
        pacingLevel: 'fast',
        emotionIndex: 'action'
      },
      {
        id: 'sc_p6',
        sceneNumber: 6,
        title: 'B-Story: Exploring Anomalies',
        setting: 'INT. CORE QUANTUM CRYPT - NIGHT',
        timeOffsetStart: '00:23:10',
        timeStartSeconds: 1390,
        durationSeconds: 330,
        visualPrompt: 'Gold rim glow highlighting floating dust particles inside room with a mysterious pulsing black sphere in the center.',
        cameraMovement: 'Slow slide tracking left along laboratory console banks',
        narrationScript: 'In the dark commons, some reported hearing choral voice rhythms inside the exhaust conduits. A warm trace of hope or a final warning.',
        voiceName: 'Kore',
        pacingLevel: 'slow',
        emotionIndex: 'wonder'
      },
      {
        id: 'sc_p7',
        sceneNumber: 7,
        title: 'Midpoint: Dual Grid Fluctuations',
        setting: 'INT. CHRONOS CONTROL BRIDGE',
        timeOffsetStart: '00:28:40',
        timeStartSeconds: 1720,
        durationSeconds: 350,
        visualPrompt: 'Dramatic wide, massive red warning flash patterns lighting characters running past glass panel servers.',
        cameraMovement: 'Agitated kinetic panning with extreme depth of field',
        narrationScript: 'Thirty minutes in, control was of the past. The power blocks surged sequentially, drawing a complex pattern.',
        voiceName: 'Fenrir',
        pacingLevel: 'fast',
        emotionIndex: 'suspense'
      },
      {
        id: 'sc_p8',
        sceneNumber: 8,
        title: 'Pressure Climbs: Thermal Breaches',
        setting: 'INT. VENTILATION DECKS - NIGHT',
        timeOffsetStart: '00:34:30',
        timeStartSeconds: 2070,
        durationSeconds: 310,
        visualPrompt: 'A corridor filled with dense green toxic vapors, flashing alarms, character casting a long dramatic shadow on wall.',
        cameraMovement: 'Handheld shaky camera style tracking forwards',
        narrationScript: '“System pressure failing!” alarms shrieked. But pressure was a variable we could no longer balance.',
        voiceName: 'Zephyr',
        pacingLevel: 'balanced',
        emotionIndex: 'fear'
      },
      {
        id: 'sc_p9',
        sceneNumber: 9,
        title: 'All is Lost: Grid Collapsing',
        setting: 'INT. SECTOR MODULE 12 - APEX',
        timeOffsetStart: '00:39:40',
        timeStartSeconds: 2380,
        durationSeconds: 280,
        visualPrompt: 'Quiet dark chamber, cold blue ambient light highlighting glass panels cracking, loose wires sparking of gravity failure.',
        cameraMovement: 'Slow rotational spin with subtle horizontal drift',
        narrationScript: 'The grid dropped completely, plunging the Chronos Module into dark, freezing silence. The expedition was lost.',
        voiceName: 'Charon',
        pacingLevel: 'slow',
        emotionIndex: 'melancholic'
      },
      {
        id: 'sc_p10',
        sceneNumber: 10,
        title: 'Breakout: Emergency Ignition',
        setting: 'INT. ENGINE ROOM CORE',
        timeOffsetStart: '00:44:20',
        timeStartSeconds: 2660,
        durationSeconds: 290,
        visualPrompt: 'High contrast electric discharge blue sparks lighting up massive turbines starting to spin.',
        cameraMovement: 'Kinetic push-in tracking shot on rapid turbine motion',
        narrationScript: 'A manual fire-off. A wild blind kinetic spark to ignite the combustion blocks. Surviving is a choice we make with fire.',
        voiceName: 'Fenrir',
        pacingLevel: 'balanced',
        emotionIndex: 'hope'
      },
      {
        id: 'sc_p11',
        sceneNumber: 11,
        title: 'Climax: Interstellar Burst',
        setting: 'EXT. CORE DECK RADIATIVE CAP',
        timeOffsetStart: '00:49:10',
        timeStartSeconds: 2950,
        durationSeconds: 350,
        visualPrompt: 'A blinding white stellar burst firing from the engine cap, dispersing dark gravity ripples across the teal nebula sky.',
        cameraMovement: 'Sweeping scenic aerial pan with lens flare filters',
        narrationScript: 'The thruster array discharged in raw intensity, pushing the signal wave away from our coordinates! Extreme feedback, but our path is cleared.',
        voiceName: 'Zephyr',
        pacingLevel: 'fast',
        emotionIndex: 'action'
      },
      {
        id: 'sc_p12',
        sceneNumber: 12,
        title: 'Final Resolution: New Horizon',
        setting: 'EXT. NEW LIGHT SECTOR - DRIFT',
        timeOffsetStart: '00:55:00',
        timeStartSeconds: 3300,
        durationSeconds: 300, // Sum of all 12 scenes is exactly 3600 seconds!
        visualPrompt: 'Beautiful deep space scene, a golden star fading in distance, tiny station sailing smoothly on clean blue vacuum background.',
        cameraMovement: 'Slow push-out with spherical anamorphic bloom',
        narrationScript: 'The signal faded back into the ambient noise. We survived Act I. Drifting into a calm, unmapped frontier.',
        voiceName: 'Kore',
        pacingLevel: 'slow',
        emotionIndex: 'hope'
      }
    ],
    tracks: [
      {
        id: 'track_vid',
        name: 'Master Video Sequence',
        type: 'video',
        blocks: [
          { id: 'blk_vid_p1', type: 'video', title: 'Act I: Celestial Drift', timeStart: 0, duration: 220, trimL: 0, trimR: 0, colorHex: '#b45309', keyframes: [{ id: 'kf_1', timeOffset: 0, opacity: 1, scale: 1, translateX: 0, translateY: 0, volume: 1 }] },
          { id: 'blk_vid_p2', type: 'video', title: 'Act II: Bridges Signal', timeStart: 220, duration: 260, trimL: 0, trimR: 0, colorHex: '#1c1c1f', keyframes: [] },
          { id: 'blk_vid_p3', type: 'video', title: 'Act III: Core Debate', timeStart: 480, duration: 280, trimL: 0, trimR: 0, colorHex: '#b45309', keyframes: [] },
          { id: 'blk_vid_p4', type: 'video', title: 'Act IV: Gate Pressure', timeStart: 760, duration: 310, trimL: 0, trimR: 0, colorHex: '#1c1c1f', keyframes: [] },
          { id: 'blk_vid_p5', type: 'video', title: 'Act V: Probing Void', timeStart: 1070, duration: 320, trimL: 0, trimR: 0, colorHex: '#b45309', keyframes: [] },
          { id: 'blk_vid_p6', type: 'video', title: 'Act VI: Quiet Shadows', timeStart: 1390, duration: 330, trimL: 0, trimR: 0, colorHex: '#1c1c1f', keyframes: [] }
          // Timeline displays zoomable acts cleanly
        ]
      },
      {
        id: 'track_vce',
        name: 'Voiceover Dialog (TTS)',
        type: 'voice',
        blocks: [
          { id: 'blk_vce_p1', type: 'voice', title: 'Scene 1: Ambient Silence', text: 'In the cold expanse of the lower star sectors, silence is the only constant. Until the frequency starts fluctuating.', voiceName: 'Fenrir', timeStart: 5, duration: 160, trimL: 0, trimR: 0, colorHex: '#0891b2', keyframes: [] },
          { id: 'blk_vce_p2', type: 'voice', title: 'Scene 2: Recurrences', text: 'The signal Prometheus wasn’t a transmission. It was a sequence of structural vectors recurring in prime intervals.', voiceName: 'Kore', timeStart: 225, duration: 180, trimL: 0, trimR: 0, colorHex: '#0891b2', keyframes: [] }
        ]
      },
      {
        id: 'track_vfx',
        name: 'Ambient Sound FX',
        type: 'audio',
        blocks: [
          { id: 'amb_base', type: 'sfx', title: 'Cosmic Theme (Cinematic Ambient Synth Loop)', timeStart: 0, duration: 3600, trimL: 0, trimR: 0, colorHex: '#4d7c0f', keyframes: [] }
        ]
      }
    ],
    durationSeconds: 3600,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const [projects, setProjects] = useState<Project[]>([initialProject]);
  const [currentProject, rawSetCurrentProject] = useState<Project | null>(initialProject);

  const handleProjectCreated = (newProj: Project) => {
    setProjects(prev => {
      const filtered = prev.filter(p => p.id !== newProj.id);
      return [...filtered, newProj];
    });
    rawSetCurrentProject(newProj);
    setPlayheadPosition(0);
    setWorkspaceLayout('premier');
    setActiveTab('screenplay');
  };

  const [undoStack, setUndoStack] = useState<Project[]>([]);
  const [redoStack, setRedoStack] = useState<Project[]>([]);

  // Push project state to Undo stack
  const pushStateToUndo = (projToSave: Project | null) => {
    if (!projToSave) return;
    const projectCopy = JSON.parse(JSON.stringify(projToSave));
    setUndoStack(prev => {
      const nextStack = [...prev, projectCopy];
      if (nextStack.length > 50) nextStack.shift();
      return nextStack;
    });
    setRedoStack([]); // Clear redo stack on manual edits.
  };

  // Custom proxy setter to intercept structural edits
  const setCurrentProject = (
    update: Project | null | ((prev: Project | null) => Project | null)
  ) => {
    let nextProj: Project | null = null;
    if (typeof update === 'function') {
      nextProj = update(currentProject);
    } else {
      nextProj = update;
    }

    if (!nextProj) {
      rawSetCurrentProject(null);
      return;
    }

    if (currentProject) {
      const hasChanged = 
        JSON.stringify(currentProject.scenes) !== JSON.stringify(nextProj.scenes) ||
        JSON.stringify(currentProject.tracks) !== JSON.stringify(nextProj.tracks) ||
        currentProject.name !== nextProj.name ||
        currentProject.description !== nextProj.description ||
        currentProject.aspectRatio !== nextProj.aspectRatio ||
        currentProject.exportResolution !== nextProj.exportResolution;

      if (hasChanged) {
        pushStateToUndo(currentProject);
      }
    }

    rawSetCurrentProject(nextProj);
    setProjects(prev => prev.map(p => p.id === nextProj!.id ? nextProj! : p));
  };

  const handleUndo = () => {
    if (undoStack.length === 0 || !currentProject) return;
    const previous = undoStack[undoStack.length - 1];
    const newUndo = undoStack.slice(0, undoStack.length - 1);

    const currentCopy = JSON.parse(JSON.stringify(currentProject));
    setRedoStack(prev => [currentCopy, ...prev]);
    setUndoStack(newUndo);

    rawSetCurrentProject(previous);
    setProjects(prev => prev.map(p => p.id === previous.id ? previous : p));
  };

  const handleRedo = () => {
    if (redoStack.length === 0 || !currentProject) return;
    const next = redoStack[0];
    const newRedo = redoStack.slice(1);

    const currentCopy = JSON.parse(JSON.stringify(currentProject));
    setUndoStack(prev => [...prev, currentCopy]);
    setRedoStack(newRedo);

    rawSetCurrentProject(next);
    setProjects(prev => prev.map(p => p.id === next.id ? next : p));
  };

  // Global Keyboard listener for ctrl+z / ctrl+y
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
        if (e.key === 'z' || e.key === 'Z') {
          e.preventDefault();
          handleUndo();
        } else if (e.key === 'y' || e.key === 'Y') {
          e.preventDefault();
          handleRedo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undoStack, redoStack, currentProject]);

  // Hook Callback: Clip Generated -> apply to active screenplay scene
  const handleAddClipToSelectedScene = (clip: GeneratedClip) => {
    if (!currentProject) return;

    // Find first scene or scene currently matched with playhead to apply clip id
    const currentSceneIndex = currentProject.scenes.findIndex(s => {
      const start = s.timeStartSeconds;
      const end = start + s.durationSeconds;
      return playheadPosition >= start && playheadPosition < end;
    });

    const targetIdx = currentSceneIndex !== -1 ? currentSceneIndex : 0;
    const targetScene = currentProject.scenes[targetIdx];

    const updatedScenes = currentProject.scenes.map((s, idx) => {
      if (idx === targetIdx) {
        return {
          ...s,
          clipId: clip.id,
          // enhance scene visual details with clip prompt parameters
          visualPrompt: clip.prompt
        };
      }
      return s;
    });

    // Update timeline display blocks
    const updatedTracks = currentProject.tracks.map(tc => {
      if (tc.type === 'video') {
        const blocks = tc.blocks.map((blk, idx) => {
          if (idx === targetIdx) {
            return {
              ...blk,
              title: clip.prompt,
              contentUrl: clip.thumbnailUrl
            };
          }
          return blk;
        });
        return { ...tc, blocks };
      }
      return tc;
    });

    setCurrentProject({
      ...currentProject,
      scenes: updatedScenes,
      tracks: updatedTracks,
      updatedAt: new Date().toISOString()
    });
  };

  // Hook Callback: Vocal Narration Audio created -> Add to current Scene Dialogue script
  const handleAddNarrationToTimeline = (text: string, voiceName: string) => {
    if (!currentProject) return;

    // Find active scene corresponding to current playhead position
    const currentSceneIndex = currentProject.scenes.findIndex(s => {
      const start = s.timeStartSeconds;
      const end = start + s.durationSeconds;
      return playheadPosition >= start && playheadPosition < end;
    });

    const targetIdx = currentSceneIndex !== -1 ? currentSceneIndex : 0;
    const targetScene = currentProject.scenes[targetIdx];

    const updatedScenes = currentProject.scenes.map((s, idx) => {
      if (idx === targetIdx) {
        return {
          ...s,
          narrationScript: text,
          voiceName
        };
      }
      return s;
    });

    // Sync narration blocks on timeline tracks
    const updatedTracks = currentProject.tracks.map(track => {
      if (track.type === 'voice') {
        // Find block corresponding to targetScene
        const blockIndex = track.blocks.findIndex(b => b.id === `blk_vce_${targetScene.id}`);
        
        let blocks = [...track.blocks];
        const updatedBlock: TimelineBlock = {
          id: `blk_vce_${targetScene.id}`,
          type: 'voice',
          title: `Dialogue: Act ${targetScene.sceneNumber}`,
          text,
          voiceName,
          timeStart: targetScene.timeStartSeconds + 2,
          duration: Math.min(targetScene.durationSeconds - 5, Math.max(15, text.length * 0.08)),
          trimL: 0,
          trimR: 0,
          colorHex: '#0891b2',
          keyframes: []
        };

        if (blockIndex !== -1) {
          blocks[blockIndex] = updatedBlock;
        } else {
          // If block doesn't exist, insert it
          blocks.push(updatedBlock);
        }

        return { ...track, blocks };
      }
      return track;
    });

    setCurrentProject({
      ...currentProject,
      scenes: updatedScenes,
      tracks: updatedTracks,
      updatedAt: new Date().toISOString()
    });
  };

  return (
    <div id="app-viewport" className="min-h-screen bg-[#0d0d0f] text-gray-100 font-sans flex flex-col selection:bg-amber-500 selection:text-black">
      
      {/* Universal Desktop Header */}
      <header id="studio-app-header" className="bg-[#121214] border-b border-[#232329] px-6 py-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-amber-500 rounded-lg flex items-center justify-center text-black font-black shadow-lg shadow-amber-500/10">
            <Film className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white hover:text-amber-400 cursor-pointer tracking-wider leading-none">E-FILM PRODUCTION AI</h1>
            <p className="text-[10px] text-gray-500 font-mono mt-1 font-semibold uppercase leading-none font-bold">
              Professional-Grade {Math.floor((currentProject?.durationSeconds || 7200) / 60)}-Min AI Cinematic Studio
            </p>
          </div>
        </div>

        {/* Global Controls & Configuration Profile */}
        <div className="flex items-center gap-4">
          {/* Cinematic Export Resolution Profiles Dropdown */}
          <div className="flex items-center gap-2 bg-[#18181c] border border-[#232329] px-2.5 py-1.5 rounded-lg text-xs">
            <Monitor className="h-4 w-4 text-amber-500" />
            <span className="text-[10px] font-mono text-gray-400 font-bold uppercase select-none">Export Profile:</span>
            <select
              id="export-profile-select"
              value={
                currentProject?.exportResolution === ExportResolution.UHD_4K
                  ? '4k-cinema'
                  : currentProject?.exportResolution === ExportResolution.HD_720P
                  ? '720p-preview'
                  : currentProject?.aspectRatio === AspectRatio.PORTRAIT
                  ? 'vertical-social'
                  : '2k-web'
              }
              onChange={(e) => {
                const val = e.target.value;
                let nextAspect = AspectRatio.LANDSCAPE;
                let nextRes = ExportResolution.FHD_1080P;

                if (val === '4k-cinema') {
                  nextAspect = AspectRatio.CINEMASCOPE;
                  nextRes = ExportResolution.UHD_4K;
                } else if (val === '2k-web') {
                  nextAspect = AspectRatio.LANDSCAPE;
                  nextRes = ExportResolution.FHD_1080P;
                } else if (val === '720p-preview') {
                  nextAspect = AspectRatio.LANDSCAPE;
                  nextRes = ExportResolution.HD_720P;
                } else if (val === 'vertical-social') {
                  nextAspect = AspectRatio.PORTRAIT;
                  nextRes = ExportResolution.FHD_1080P;
                }

                if (currentProject) {
                  setCurrentProject({
                    ...currentProject,
                    aspectRatio: nextAspect,
                    exportResolution: nextRes,
                    updatedAt: new Date().toISOString()
                  });
                }
              }}
              className="bg-transparent text-[11px] font-bold text-amber-400 focus:outline-none cursor-pointer pr-1"
            >
              <option value="4k-cinema" className="bg-[#18181c] text-white">4K (Cinema Scope @ 2.35:1)</option>
              <option value="2k-web" className="bg-[#18181c] text-white">2K (Web standard @ 16:9)</option>
              <option value="720p-preview" className="bg-[#18181c] text-white">720p (Draft Review @ 16:9)</option>
              <option value="vertical-social" className="bg-[#18181c] text-white">Vertical (TikTok/Shorts @ 9:16)</option>
            </select>
          </div>

          {/* Informative Help Alert */}
          <div className="hidden lg:flex items-center gap-2 bg-[#18181c] border border-dashed border-gray-850 px-3 py-1.5 rounded-lg text-[10px] text-gray-400 font-mono leading-none">
            <Info className="h-3.5 w-3.5 text-amber-500 shrink-0" />
            <span>Consistent 60m Pacing & Speech Synth Voiceovers</span>
          </div>
        </div>
      </header>

      {/* Dynamic Workflow Commands Ribbon */}
      <div id="editor-commands-ribbon" className="bg-[#0f0f11] border-b border-[#1b1b1f] px-6 py-2 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* Adobe Classic Workspace Switcher Bar */}
          <div className="flex bg-[#121214] p-0.5 border border-[#232329] rounded-lg shadow-inner">
            <button
              onClick={() => setWorkspaceLayout('premier')}
              className={`text-[9px] font-mono font-bold px-2.5 py-1 rounded transition uppercase cursor-pointer ${workspaceLayout === 'premier' ? 'bg-amber-500 text-black' : 'text-gray-400 hover:text-white hover:bg-neutral-805'}`}
            >
              🎬 Full Edit Suite
            </button>
            <button
              onClick={() => setWorkspaceLayout('storyboarding')}
              className={`text-[9px] font-mono font-bold px-2.5 py-1 rounded transition uppercase cursor-pointer ${workspaceLayout === 'storyboarding' ? 'bg-amber-500 text-black' : 'text-gray-400 hover:text-white hover:bg-neutral-805'}`}
            >
              📝 Storyboard
            </button>
            <button
              onClick={() => setWorkspaceLayout('vfx')}
              className={`text-[9px] font-mono font-bold px-2.5 py-1 rounded transition uppercase cursor-pointer ${workspaceLayout === 'vfx' ? 'bg-amber-500 text-black' : 'text-gray-400 hover:text-white hover:bg-neutral-805'}`}
            >
              ✨ VFX & Clip Gen
            </button>
            <button
              onClick={() => setWorkspaceLayout('audiomixer')}
              className={`text-[9px] font-mono font-bold px-2.5 py-1 rounded transition uppercase cursor-pointer ${workspaceLayout === 'audiomixer' ? 'bg-amber-500 text-black' : 'text-gray-400 hover:text-white hover:bg-neutral-805'}`}
            >
              🔊 Audio Mix
            </button>
          </div>

          <div className="flex items-center bg-[#18181c] border border-[#232329] rounded-lg p-0.5 shadow-inner">
            <button
              id="global-undo-action"
              disabled={undoStack.length === 0}
              onClick={handleUndo}
              className="px-3 py-1 flex items-center gap-1.5 rounded text-[10px] uppercase font-mono font-bold text-gray-400 hover:text-white disabled:opacity-25 disabled:pointer-events-none hover:bg-neutral-800 transition cursor-pointer"
              title="Revert last editorial change (Ctrl+Z)"
            >
              <Undo2 className="h-3 w-3 text-amber-500" />
              Undo ({undoStack.length})
            </button>
            <div className="w-[1.2px] h-3 bg-[#2c2c31]" />
            <button
              id="global-redo-action"
              disabled={redoStack.length === 0}
              onClick={handleRedo}
              className="px-3 py-1 flex items-center gap-1.5 rounded text-[10px] uppercase font-mono font-bold text-gray-400 hover:text-white disabled:opacity-25 disabled:pointer-events-none hover:bg-neutral-800 transition cursor-pointer"
              title="Redo previously reverted change (Ctrl+Y)"
            >
              <Redo2 className="h-3 w-3 text-amber-500" />
              Redo ({redoStack.length})
            </button>
          </div>
          
          <span className="hidden lg:flex text-[9px] font-mono text-gray-500 items-center gap-1.5 uppercase select-none" id="stack-stats-label">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            Checkpoint Stack: {undoStack.length} States Locked
          </span>
        </div>

        {/* Current profile specs indicator */}
        <div className="flex items-center gap-4 text-[9px] font-mono text-gray-500 uppercase select-none">
          <span className="bg-[#18181c] border border-gray-800 px-2 py-0.5 rounded">
            Aspect: <strong className="text-amber-500">{currentProject?.aspectRatio || "16:9"}</strong>
          </span>
          <span className="bg-[#18181c] border border-gray-850 px-2 py-0.5 rounded">
            Res: <strong className="text-amber-500">{currentProject?.exportResolution || "1080p"}</strong>
          </span>
        </div>
      </div>

      {/* Team workspace selector banner */}
      <WorkspaceSelector
        currentWorkspace={currentWorkspace}
        setCurrentWorkspace={setCurrentWorkspace}
        currentProject={currentProject}
        setCurrentProject={setCurrentProject}
        projects={projects}
        setProjects={setProjects}
        playheadPosition={playheadPosition}
        onNewProject={() => {
          const id = "proj_" + Date.now();
          const newP: Project = {
            id,
            workspaceId: 'ws_prod',
            name: `A New Cinematic Draft ${projects.length + 1}`,
            description: 'Custom screenplay board.',
            aspectRatio: AspectRatio.LANDSCAPE,
            exportResolution: ExportResolution.FHD_1080P,
            scenes: [],
            tracks: [
              { id: 'track_vid', name: 'Master Video Sequence', type: 'video', blocks: [] },
              { id: 'track_vce', name: 'Voiceover Dialog (TTS)', type: 'voice', blocks: [] }
            ],
            durationSeconds: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          setProjects([...projects, newP]);
          setCurrentProject(newP);
        }}
      />

      {/* Auto-Pilot Express AI Movie Maker Wizard (E-Made) */}
      <div className="px-6 pt-6">
        <WizardCreator onProjectCreated={handleProjectCreated} />
      </div>

      {/* Main Multi-Layout Studio Grid */}
      <main id="studio-main-grid" className="flex-1 p-6 grid grid-cols-1 xl:grid-cols-12 gap-6 overflow-hidden">
        
        {/* Left Interactive Tool Suite Panel (Creative Core) */}
        <section id="creative-toolsuite" className={`${workspaceLayout === 'storyboarding' ? 'xl:col-span-6' : 'xl:col-span-4'} flex flex-col overflow-hidden min-h-[500px]`}>
          
          {/* Tabs switch panel (Screenplay, AI Video Generator, Voice Room) */}
          <div className="flex bg-[#121214] p-1 border border-[#232329] rounded-lg mb-4">
            <button
              id="tab-selector-script"
              onClick={() => setActiveTab('screenplay')}
              className={`flex-1 text-[11px] font-bold font-mono py-2 rounded-md transition duration-250 flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'screenplay' ? 'bg-amber-500 text-black shadow-md' : 'text-gray-400 hover:text-white'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              1. Storyboard
            </button>
            <button
              id="tab-selector-video"
              onClick={() => setActiveTab('generator')}
              className={`flex-1 text-[11px] font-bold font-mono py-2 rounded-md transition duration-250 flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'generator' ? 'bg-amber-500 text-black shadow-md' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Wand2 className="h-4 w-4" />
              2. Generator
            </button>
            <button
              id="tab-selector-audio"
              onClick={() => setActiveTab('voiceover')}
              className={`flex-1 text-[11px] font-bold font-mono py-2 rounded-md transition duration-250 flex items-center justify-center gap-1.5 cursor-pointer ${
                activeTab === 'voiceover' ? 'bg-amber-500 text-black shadow-md' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Mic className="h-4 w-4" />
              3. Voice Room
            </button>
          </div>

          <div className="flex-1 overflow-hidden h-full">
            {activeTab === 'screenplay' && (
              <ScreenplayPlanner
                currentProject={currentProject}
                setCurrentProject={setCurrentProject}
                projects={projects}
                setProjects={setProjects}
              />
            )}
            {activeTab === 'generator' && (
              <CinemaGenerator
                onAddClipToSelectedScene={handleAddClipToSelectedScene}
              />
            )}
            {activeTab === 'voiceover' && (
              <VoiceGenerator
                onAddNarrationToTimeline={handleAddNarrationToTimeline}
              />
            )}
          </div>
        </section>

        {/* Right Active Preview & Pacing Diagnostics Station */}
        <section id="projection-diagnostics-commons" className={`${workspaceLayout === 'storyboarding' ? 'xl:col-span-6' : 'xl:col-span-8'} flex flex-col gap-6 overflow-hidden`}>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch flex-1">
            {/* Projection Canvas Player */}
            <div className="lg:col-span-7 flex flex-col overflow-hidden">
              <div className="text-[10px] uppercase font-mono font-bold text-gray-500 my-1 flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-amber-500" />
                Live Cinematic Monitor Out
              </div>
              <CinematicPlayer
                currentProject={currentProject}
                playheadPosition={playheadPosition}
                setPlayheadPosition={setPlayheadPosition}
              />
            </div>

            {/* Consistent Pacing Diagnostics Optimizer */}
            <div className="lg:col-span-5 flex flex-col overflow-hidden">
              <div className="text-[10px] uppercase font-mono font-bold text-gray-500 my-1 flex items-center gap-1.5">
                <Settings className="h-3.5 w-3.5 text-amber-500" />
                Pacing Consistency Optimizer
              </div>
              <AIPacingDiagnostics
                currentProject={currentProject}
                setCurrentProject={setCurrentProject}
                projects={projects}
                setProjects={setProjects}
              />
            </div>
          </div>

          {/* Broad Track edit section (Timeline suite & Advanced keyframes) */}
          <div className="h-auto">
            <div className="text-[10px] uppercase font-mono font-bold text-gray-500 my-1 flex items-center gap-1.5">
              <Play className="h-3.5 w-3.5 text-amber-500" />
              Multi-Track Timeline & Keyframe Sequence Master
            </div>
            <TimelineEditor
              currentProject={currentProject}
              setCurrentProject={setCurrentProject}
              selectedBlockId={selectedBlockId}
              setSelectedBlockId={setSelectedBlockId}
              playheadPosition={playheadPosition}
              setPlayheadPosition={setPlayheadPosition}
            />
          </div>

        </section>

      </main>

      {/* Human design-larp indicator footer */}
      <footer className="bg-[#09090b] border-t border-[#121214] px-6 py-2.5 text-center text-[10px] text-gray-600 font-mono flex flex-wrap justify-between items-center gap-2">
        <span>© 2026 E-film Production, Inc. All cinematic privileges reserved.</span>
        <div className="flex gap-4">
          <span>Active Workspace: Chrome Sandbox Container</span>
          <span>GPU Nodes: Cloud Ingress API Mode</span>
        </div>
      </footer>
    </div>
  );
}
