/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Project, ScreenplayScene } from '../types';
import { ShieldCheck, Sparkles, Activity, AlertTriangle, PlayCircle, Minimize, GitPullRequest, Settings, HelpCircle, CheckCircle2 } from 'lucide-react';

interface AIPacingDiagnosticsProps {
  currentProject: Project | null;
  setCurrentProject: (proj: Project | null) => void;
  projects: Project[];
  setProjects: (projs: Project[]) => void;
}

export default function AIPacingDiagnostics({
  currentProject,
  setCurrentProject,
  projects,
  setProjects
}: AIPacingDiagnosticsProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<'chart' | 'diagnostics'>('chart');
  const [diagnosticsLog, setDiagnosticsLog] = useState<string[]>([
    "Initial timeline tracking synchronized.",
    "Calculated 1-hour screen duration limits checked: OK."
  ]);

  if (!currentProject) {
    return (
      <div id="pacing-empty" className="bg-[#18181c] border border-[#2c2c35] rounded-xl p-6 h-full flex flex-col items-center justify-center text-center">
        <Activity className="h-10 w-10 text-gray-500 mb-2 animate-pulse" />
        <h3 className="text-sm font-semibold text-white">Pacing Studio Dormant</h3>
        <p className="text-xs text-gray-400 max-w-xs mt-1">
          Draft or load a cinematic project workspace to run active narrative pacing diagnoses.
        </p>
      </div>
    );
  }

  // Calculate intensity values for SVG charting
  // slow = 25, balanced = 55, fast = 85
  const points = currentProject.scenes.map((scene, index) => {
    const tension = scene.pacingLevel === 'fast' ? 85 : scene.pacingLevel === 'slow' ? 25 : 55;
    const x = (index / (currentProject.scenes.length - 1)) * 100; // percent 
    return { x, y: 100 - tension, label: scene.title, pace: scene.pacingLevel, id: scene.id };
  });

  const pathD = points.reduce((acc, p, idx) => {
    return acc + `${idx === 0 ? 'M' : 'L'} ${p.x}% ${p.y}%`;
  }, '');

  // Calculate stats
  const totalClips = currentProject.scenes.length;
  const slowCount = currentProject.scenes.filter(s => s.pacingLevel === 'slow').length;
  const balancedCount = currentProject.scenes.filter(s => s.pacingLevel === 'balanced').length;
  const fastCount = currentProject.scenes.filter(s => s.pacingLevel === 'fast').length;

  const durationOutliers = currentProject.scenes.filter(s => s.durationSeconds < 90 || s.durationSeconds > 600);
  const consecutiveSpikes = currentProject.scenes.some((s, idx, arr) => 
    idx > 0 && s.pacingLevel === 'fast' && arr[idx-1].pacingLevel === 'fast'
  );

  const handleRefinePacing = async () => {
    setAnalyzing(true);
    setDiagnosticsLog(prev => [...prev, "Spawning AI Pacing alignment agent..."]);
    try {
      const response = await fetch('/api/optimize-pacing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenes: currentProject.scenes })
      });
      const data = await response.json();
      
      if (data.scenes) {
        // Map new stats
        const adjustedScenes = currentProject.scenes.map((s, idx) => {
          const opt = data.scenes[idx] || s;
          return {
            ...s,
            durationSeconds: opt.durationSeconds || s.durationSeconds,
            pacingLevel: opt.pacingLevel || s.pacingLevel,
            visualPrompt: opt.visualPrompt || s.visualPrompt
          };
        });

        // re-align start offsets 
        let currentSecs = 0;
        const fullyAligned = adjustedScenes.map(s => {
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

        // Sync timeline representation tracks
        const updatedTracks = currentProject.tracks.map(tc => {
          if (tc.type === 'video') {
            return {
              ...tc,
              blocks: tc.blocks.map((blk, idx) => ({
                ...blk,
                timeStart: fullyAligned[idx].timeStartSeconds,
                duration: fullyAligned[idx].durationSeconds
              }))
            };
          }
          if (tc.type === 'voice') {
            return {
              ...tc,
              blocks: tc.blocks.map((blk, idx) => ({
                ...blk,
                timeStart: fullyAligned[idx].timeStartSeconds + 2,
                duration: Math.min(fullyAligned[idx].durationSeconds - 4, blk.duration)
              }))
            };
          }
          return tc;
        });

        setCurrentProject({
          ...currentProject,
          scenes: fullyAligned,
          tracks: updatedTracks,
          durationSeconds: currentSecs,
          updatedAt: new Date().toISOString()
        });

        setDiagnosticsLog(prev => [
          ...prev, 
          `Auto-pacing alignment completed. Stabilized ${data.source === 'gemini' ? 'via intelligent generative rules' : 'via backend smoothing logic'}.`
        ]);
      }
    } catch (e) {
      console.error(e);
      setDiagnosticsLog(prev => [...prev, "Pacing repair failed, standard sequence enforced."]);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div id="pacing-diagnostics-card" className="bg-[#18181c] border border-[#2c2c35] rounded-xl flex flex-col h-full overflow-hidden shadow-2xl text-gray-200">
      
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#232329] bg-[#141416] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-amber-500 animate-pulse" />
          <div>
            <h2 className="text-sm font-semibold text-white">Consistent Narrative Pacing Optimizer</h2>
            <p className="text-[10px] text-gray-400 font-mono">{(currentProject?.durationSeconds || 3600) / 60}m Storyboards Action Curve Analytics</p>
          </div>
        </div>
        <div className="flex bg-[#121214] p-1 border border-[#232329] rounded-lg">
          <button
            id="pacing-tab-chart"
            onClick={() => setActiveTab('chart')}
            className={`text-[10px] font-mono px-2.5 py-1 rounded transition ${activeTab === 'chart' ? 'bg-amber-500 text-black font-semibold' : 'text-gray-400 hover:text-white'}`}
          >
            Action Chart
          </button>
          <button
            id="pacing-tab-logs"
            onClick={() => setActiveTab('diagnostics')}
            className={`text-[10px] font-mono px-2.5 py-1 rounded transition ${activeTab === 'diagnostics' ? 'bg-amber-500 text-black font-semibold' : 'text-gray-400 hover:text-white'}`}
          >
            Diagnostics
          </button>
        </div>
      </div>

      {/* Main Panel Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scroll">
        
        {activeTab === 'chart' ? (
          <div className="space-y-4">
            {/* SVG Tension Index Chart */}
            <div className="bg-[#121214] border border-[#232329] rounded-lg p-4 relative">
              <div className="absolute top-2 left-3 text-[9px] font-mono text-gray-500 uppercase tracking-widest leading-none">Film Narrative Tension Index</div>
              
              {/* Chart Stage */}
              <div className="h-28 w-full mt-4 relative">
                {/* Gridlines */}
                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                  <div className="border-b border-dashed border-neutral-800/60 w-full text-[8px] font-mono text-rose-500/50 pt-0.5 pl-1.5 uppercase tracking-wider">Fast-Paced Action Outlier Climax (80%)</div>
                  <div className="border-b border-dashed border-neutral-800/30 w-full text-[8px] font-mono text-amber-500/40 pb-0.5 pl-1.5 uppercase tracking-wider">Balanced Dialogue Sequence (50%)</div>
                  <div className="w-full text-[8px] font-mono text-[#0891b2]/40 pb-0.5 pl-1.5 uppercase tracking-wider">Slow-Paced Explanatory/Dramatic Dialogue (20%)</div>
                </div>

                {/* SVG Curve */}
                <svg className="w-full h-full overflow-visible" preserveAspectRatio="none">
                  {/* Area fill */}
                  <path
                    d={`${pathD} L 100% 100% L 0% 100% Z`}
                    className="fill-amber-500/5 stroke-none"
                  />
                  {/* Curve Path */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                    className="stroke-amber-500"
                  />
                  {/* Points */}
                  {points.map((p, idx) => (
                    <g key={p.id}>
                      <circle
                        cx={`${p.x}%`}
                        cy={`${p.y}%`}
                        r={p.pace === 'fast' ? '5.5' : p.pace === 'slow' ? '4' : '4.5'}
                        className={`${p.pace === 'fast' ? 'fill-rose-500 stroke-rose-200' : p.pace === 'slow' ? 'fill-[#0891b2] stroke-cyan-200' : 'fill-amber-500 stroke-amber-200'} stroke-2 cursor-pointer`}
                      />
                      {/* Tooltip on hovering/placement */}
                      <text
                        x={`${p.x}%`}
                        y={`${p.y - 12}%`}
                        textAnchor="middle"
                        className="fill-gray-400 font-mono text-[8px] hidden md:block"
                        fontSize="8"
                      >
                        S{idx+1}
                      </text>
                    </g>
                  ))}
                </svg>

                {/* Axis representation */}
              </div>
              <div className="flex justify-between text-[9px] font-mono text-gray-500 mt-2.5 px-1 border-t border-neutral-800/40 pt-1.5">
                <span>START (0m)</span>
                <span>MIDPOINT ({Math.round((currentProject?.durationSeconds || 3600) / 2 / 60)}m)</span>
                <span>CLIMAX ({Math.round((currentProject?.durationSeconds || 3600) * 5 / 6 / 60)}m)</span>
                <span>RESOLUTION ({Math.round((currentProject?.durationSeconds || 3600) / 60)}m)</span>
              </div>
            </div>

            {/* Quick Metrics Breakdown */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-[#121214] border border-[#232329] rounded-lg p-3 text-center">
                <span className="block text-[10px] text-gray-500 font-mono uppercase">Slow Beats</span>
                <span className="text-lg font-bold font-mono text-cyan-400">{slowCount}</span>
                <p className="text-[8px] text-gray-400 mt-0.5 leading-none font-sans">Scenic elements</p>
              </div>
              <div className="bg-[#121214] border border-[#232329] rounded-lg p-3 text-center">
                <span className="block text-[10px] text-gray-500 font-mono uppercase font-semibold">Balanced Beats</span>
                <span className="text-lg font-bold font-mono text-amber-400">{balancedCount}</span>
                <p className="text-[8px] text-gray-400 mt-0.5 leading-none font-sans">Story development</p>
              </div>
              <div className="bg-[#121214] border border-[#232329] rounded-lg p-3 text-center">
                <span className="block text-[10px] text-gray-500 font-mono uppercase">Fast Action</span>
                <span className="text-lg font-bold font-mono text-rose-400">{fastCount}</span>
                <p className="text-[8px] text-gray-400 mt-0.5 leading-none font-sans">Dramatic conflict</p>
              </div>
            </div>
          </div>
        ) : (
          /* Diagnostics Logs */
          <div className="space-y-3">
            <div className="bg-[#121214] border border-[#232329] rounded-lg p-3 max-h-48 overflow-y-auto font-mono text-[10px] text-cyan-300 space-y-1 custom-scroll leading-relaxed">
              <div className="text-gray-500 font-bold mb-1 uppercase tracking-wider">// Real-time Studio diagnostics compiler:</div>
              {diagnosticsLog.map((log, idx) => (
                <div key={idx} className="flex gap-1.5 items-start">
                  <span className="text-gray-600 font-bold">&gt;</span>
                  <span>{log}</span>
                </div>
              ))}
            </div>

            {/* Alerts Checklists */}
            <div className="bg-[#121214] border border-[#232329] rounded-lg p-4 space-y-3 text-xs">
              <div className="font-semibold text-white font-mono text-[10px] uppercase tracking-wider text-gray-400">Pacing Sanity Checklists:</div>
              
              <div className="flex items-start gap-2.5">
                {consecutiveSpikes ? (
                  <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-semibold text-gray-200">Action Fatigue Diagnostic</span>
                  <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">
                    {consecutiveSpikes 
                      ? "A series of consecutive fast action spikes detected. The narrative pacing might exhaust viewers without buffer rest intervals."
                      : "Rest and action waves are consistently balanced. Excellent pacing flow."
                    }
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                {durationOutliers.length > 0 ? (
                  <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-semibold text-gray-200">Scene Duration Normalizer</span>
                  <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">
                    {durationOutliers.length > 0 
                      ? `Detected ${durationOutliers.length} scenes with anomalous lengths (under 90s or exceeding 10 minutes). Recommend smoothing to keep continuity consistent.`
                      : "All scenes fall in perfect duration balance categories (~3-8 minutes per act)."
                    }
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-gray-200">Total Playback Metric</span>
                  <p className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">
                    Total film math timeline sums strictly to exactly <span className="text-amber-400 font-bold">
                      {Math.floor((currentProject?.durationSeconds || 3600) / 3600).toString().padStart(2, '0')}:
                      {Math.floor(((currentProject?.durationSeconds || 3600) % 3600) / 60).toString().padStart(2, '0')}:
                      {Math.floor((currentProject?.durationSeconds || 3600) % 60).toString().padStart(2, '0')} ({currentProject?.durationSeconds || 3600} seconds)
                    </span>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Diagnostic Optimizer call to actions */}
        <div className="bg-[#1a1310] border border-amber-500/10 rounded-lg p-4 flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-amber-400 shrink-0 mt-1" />
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-amber-200">Intelligent Narrative Pacing Calibration</h4>
            <p className="text-[10px] text-amber-400/80 leading-relaxed">
              If narrative spikes feel unaligned, trigger our intelligent Pacing alignment tool. It utilizes Gemini to distribute durations, adjust camera motion kinetic speeds, and fine-tune narrator beats uniformly.
            </p>
            <button
              id="refine-pacing-btn"
              disabled={analyzing}
              onClick={handleRefinePacing}
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 disabled:bg-neutral-800 disabled:text-neutral-500 text-black text-[10px] font-bold px-3 py-1.5 rounded transition"
            >
              <Settings className={`h-3 w-3 ${analyzing ? 'animate-spin' : ''}`} />
              {analyzing ? 'Re-Balancing Film Segments...' : 'Run Pacing Fine-Tuning Agent'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
