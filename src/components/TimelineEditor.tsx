/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Project, TimelineBlock, TimelineTrack, Keyframe } from '../types';
import { Scissors, Trash2, Key, Sliders, ChevronRight, Play, Maximize2, Plus, VolumeX, MoveLeft, MoveRight } from 'lucide-react';

interface TimelineEditorProps {
  currentProject: Project | null;
  setCurrentProject: (proj: Project | null) => void;
  selectedBlockId: string | null;
  setSelectedBlockId: (id: string | null) => void;
  playheadPosition: number; // in seconds
  setPlayheadPosition: (seconds: number) => void;
}

export default function TimelineEditor({
  currentProject,
  setCurrentProject,
  selectedBlockId,
  setSelectedBlockId,
  playheadPosition,
  setPlayheadPosition
}: TimelineEditorProps) {
  const [zoomLevel, setZoomLevel] = useState<number>(3); // 1 = full scale, 5 = micro scale
  const [activeKeyframeId, setActiveKeyframeId] = useState<string | null>(null);

  if (!currentProject) {
    return (
      <div id="timeline-empty" className="bg-[#18181c] border border-[#2c2c35] rounded-xl p-6 h-full flex flex-col items-center justify-center text-center">
        <Sliders className="h-10 w-10 text-gray-650 mb-2 animate-pulse" />
        <h3 className="text-sm font-semibold text-white">Timeline Suite Dormant</h3>
        <p className="text-xs text-gray-400 max-w-xs mt-1">
          Compose an AI screenplay or screenplay breakdown to activate the multi-track video timeline tracks.
        </p>
      </div>
    );
  }

  // Find currently selected block
  let selectedBlock: TimelineBlock | null = null;
  let selectedTrackId: string | null = null;
  for (const track of currentProject.tracks) {
    const blk = track.blocks.find(b => b.id === selectedBlockId);
    if (blk) {
      selectedBlock = blk;
      selectedTrackId = track.id;
      break;
    }
  }

  // Editing Actions

  // 1. SPLIT CLIP AT PLAYHEAD
  const handleSplitClipAtPlayhead = () => {
    if (!selectedBlock || !selectedTrackId) return;
    
    // Playhead relative to block start
    const relativePlayhead = playheadPosition - selectedBlock.timeStart;
    if (relativePlayhead <= 10 || relativePlayhead >= selectedBlock.duration - 10) {
      alert("Cannot split too close to the clip boundaries (must have outer 10s margin).");
      return;
    }

    const firstDuration = relativePlayhead;
    const secondDuration = selectedBlock.duration - relativePlayhead;

    const blockA: TimelineBlock = {
      ...selectedBlock,
      id: `${selectedBlock.id}_splitA_${Date.now()}`,
      title: `${selectedBlock.title} (Part 1)`,
      duration: firstDuration,
      keyframes: selectedBlock.keyframes.filter(kf => kf.timeOffset < firstDuration)
    };

    const blockB: TimelineBlock = {
      ...selectedBlock,
      id: `${selectedBlock.id}_splitB_${Date.now()}`,
      title: `${selectedBlock.title} (Part 2)`,
      timeStart: selectedBlock.timeStart + firstDuration,
      duration: secondDuration,
      keyframes: selectedBlock.keyframes
        .filter(kf => kf.timeOffset >= firstDuration)
        .map(kf => ({ ...kf, id: `${kf.id}_shift_${Date.now()}`, timeOffset: kf.timeOffset - firstDuration }))
    };

    const updatedTracks = currentProject.tracks.map(tc => {
      if (tc.id === selectedTrackId) {
        const index = tc.blocks.findIndex(b => b.id === selectedBlockId);
        const newBlocks = [...tc.blocks];
        newBlocks.splice(index, 1, blockA, blockB);
        return { ...tc, blocks: newBlocks };
      }
      return tc;
    });

    setCurrentProject({
      ...currentProject,
      tracks: updatedTracks,
      updatedAt: new Date().toISOString()
    });
    setSelectedBlockId(blockB.id);
  };

  // 2. DELETE CLIP
  const handleDeleteClip = () => {
    if (!selectedBlock || !selectedTrackId) return;

    const updatedTracks = currentProject.tracks.map(tc => {
      if (tc.id === selectedTrackId) {
        return {
          ...tc,
          blocks: tc.blocks.filter(b => b.id !== selectedBlockId)
        };
      }
      return tc;
    });

    setCurrentProject({
      ...currentProject,
      tracks: updatedTracks,
      updatedAt: new Date().toISOString()
    });
    setSelectedBlockId(null);
  };

  // 3. MOVE BLOCK SEQUENTIALLY
  const handleMoveBlock = (direction: 'left' | 'right') => {
    if (!selectedBlock || !selectedTrackId) return;

    const track = currentProject.tracks.find(t => t.id === selectedTrackId);
    if (!track) return;

    const index = track.blocks.findIndex(b => b.id === selectedBlockId);
    if (index === -1) return;

    const newBlocks = [...track.blocks];
    if (direction === 'left' && index > 0) {
      // Swap positions and realign times
      const temp = newBlocks[index];
      newBlocks[index] = newBlocks[index - 1];
      newBlocks[index - 1] = temp;
    } else if (direction === 'right' && index < newBlocks.length - 1) {
      const temp = newBlocks[index];
      newBlocks[index] = newBlocks[index + 1];
      newBlocks[index + 1] = temp;
    }

    // Re-anchor start offsets back-to-back 
    let cursor = 0;
    const finalBlocks = newBlocks.map(b => {
      const updated = { ...b, timeStart: cursor };
      cursor += b.duration;
      return updated;
    });

    const updatedTracks = currentProject.tracks.map(tc => {
      if (tc.id === selectedTrackId) return { ...tc, blocks: finalBlocks };
      return tc;
    });

    setCurrentProject({
      ...currentProject,
      tracks: updatedTracks,
      updatedAt: new Date().toISOString()
    });
  };

  // 4. ADD KEYFRAME NODE
  const handleAddKeyframe = () => {
    if (!selectedBlock) return;
    const offset = Math.min(selectedBlock.duration - 1, Math.max(0, playheadPosition - selectedBlock.timeStart));
    
    const newK: Keyframe = {
      id: `kf_${Date.now()}`,
      timeOffset: offset,
      opacity: 1,
      scale: 1,
      translateX: 0,
      translateY: 0,
      volume: 1
    };

    const updatedTracks = currentProject.tracks.map(tc => {
      if (tc.blocks.some(b => b.id === selectedBlockId)) {
        return {
          ...tc,
          blocks: tc.blocks.map(b => {
            if (b.id === selectedBlockId) {
              return { ...b, keyframes: [...b.keyframes, newK].sort((a,b) => a.timeOffset - b.timeOffset) };
            }
            return b;
          })
        };
      }
      return tc;
    });

    setCurrentProject({
      ...currentProject,
      tracks: updatedTracks,
      updatedAt: new Date().toISOString()
    });
    setActiveKeyframeId(newK.id);
  };

  const handleUpdateKeyframeValue = (kfId: string, field: keyof Keyframe, val: number) => {
    if (!selectedBlock) return;

    const updatedTracks = currentProject.tracks.map(tc => {
      if (tc.blocks.some(b => b.id === selectedBlockId)) {
        return {
          ...tc,
          blocks: tc.blocks.map(b => {
            if (b.id === selectedBlockId) {
              return {
                ...b,
                keyframes: b.keyframes.map(k => k.id === kfId ? { ...k, [field]: val } : k)
              };
            }
            return b;
          })
        };
      }
      return tc;
    });

    setCurrentProject({
      ...currentProject,
      tracks: updatedTracks,
      updatedAt: new Date().toISOString()
    });
  };

  // Timeline width / zoom factor
  // Total movie layout standard is ~3600 seconds.
  // Translate 0-3600 seconds visually
  const maxSecs = currentProject.durationSeconds || 3600;

  return (
    <div id="timeline-workspace" className="bg-[#141416] border border-[#2c2c35] rounded-xl flex flex-col overflow-hidden shadow-2xl text-gray-200">
      
      {/* Controls Header */}
      <div className="px-5 py-3 border-b border-[#232329] bg-[#1a1a1e] flex flex-wrap items-center justify-between gap-4">
        
        {/* Playhead Time */}
        <div id="playhead-timer" className="flex items-center gap-3">
          <div className="bg-[#121214] border border-[#2c2c35] px-3 py-1 rounded-md font-mono text-xs font-bold text-amber-400">
            {Math.floor(playheadPosition / 3600).toString().padStart(2, '0')}:
            {Math.floor((playheadPosition % 3600) / 60).toString().padStart(2, '0')}:
            {Math.floor(playheadPosition % 60).toString().padStart(2, '0')}
            <span className="text-[10px] text-gray-500 font-medium ml-1.5">
              / {Math.floor(maxSecs / 3600).toString().padStart(2, '0')}:
              {Math.floor((maxSecs % 3600) / 60).toString().padStart(2, '0')}:
              {Math.floor(maxSecs % 60).toString().padStart(2, '0')}
            </span>
          </div>

          <div className="h-5 w-[1px] bg-[#2d2d35]" />

          {/* Timeline zoom controller */}
          <div className="flex items-center gap-1.5 bg-[#121214] border border-[#232329] px-2 py-0.5 rounded-lg text-[10px] font-mono text-gray-400">
            <span>Timeline Scale:</span>
            <button onClick={() => setZoomLevel(Math.max(1, zoomLevel - 1))} className="hover:text-white px-1 font-bold">-</button>
            <span className="text-white font-semibold">{zoomLevel}x</span>
            <button onClick={() => setZoomLevel(Math.min(5, zoomLevel + 1))} className="hover:text-white px-1 font-bold">+</button>
          </div>
        </div>

        {/* Action Elements Edit Tools */}
        <div className="flex items-center gap-2">
          <button
            id="cut-split-btn"
            disabled={!selectedBlock}
            onClick={handleSplitClipAtPlayhead}
            title="Split selected block into two parts"
            className="flex items-center gap-1.5 bg-[#202024] hover:bg-neutral-80 & border border-[#2c2c35] disabled:opacity-40 disabled:pointer-events-none transition px-3 py-1.5 rounded-md text-xs font-semibold text-gray-300 hover:text-white cursor-pointer"
          >
            <Scissors className="h-3.5 w-3.5 text-amber-400" />
            Split Clip
          </button>

          <button
            id="reorder-left"
            disabled={!selectedBlock}
            onClick={() => handleMoveBlock('left')}
            className="p-1 px-1.5 border border-[#2c2c35] bg-[#202024] rounded text-gray-300 disabled:opacity-40"
          >
            <MoveLeft className="h-3.5 w-3.5" />
          </button>

          <button
            id="reorder-right"
            disabled={!selectedBlock}
            onClick={() => handleMoveBlock('right')}
            className="p-1 px-1.5 border border-[#2c2c35] bg-[#202024] rounded text-gray-300 disabled:opacity-40"
          >
            <MoveRight className="h-3.5 w-3.5" />
          </button>

          <button
            id="delete-block-btn"
            disabled={!selectedBlock}
            onClick={handleDeleteClip}
            className="flex items-center gap-1 text-rose-500 hover:text-rose-400 disabled:opacity-30 border border-rose-500/15 bg-rose-500/5 px-2.5 py-1.5 rounded-md text-xs font-semibold cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Block
          </button>
        </div>
      </div>

      {/* Timeline Editor Stages Tracks */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden p-6 custom-scroll select-none relative min-h-64">
        
        {/* Playhead scrub-vertical-rule indicator line */}
        <div 
          className="absolute top-0 bottom-0 w-[2px] bg-amber-500 z-40 pointer-events-none"
          style={{ left: `${(playheadPosition / maxSecs) * 100 * zoomLevel + 4}%` }}
        >
          <div className="h-3.5 w-3 bg-amber-500 border border-black absolute -top-1 px-[2px] rounded-b -left-[5px] cursor-ew-resize pointer-events-auto" />
        </div>

        {/* Scale timescale headers */}
        <div className="flex h-6 items-center border-b border-[#232329] mb-4 text-[9px] font-mono text-gray-500 relative" style={{ width: `${100 * zoomLevel}%`, marginLeft: '4%' }}>
          {Array.from({ length: 13 }).map((_, idx) => {
            const totalMinutes = maxSecs / 60;
            const currentMin = Math.round((idx / 12) * totalMinutes);
            let title = `${currentMin}m`;
            if (currentMin >= 60) {
              const h = Math.floor(currentMin / 60);
              const m = currentMin % 60;
              title = `${h}h ${m}m`;
            }
            if (currentMin === 0) title = "0m";
            const percent = (idx / 12) * 100;
            return (
              <span key={idx} className="absolute -translate-x-1/2" style={{ left: `${percent}%` }}>
                {title}
              </span>
            );
          })}
        </div>

        {/* Tracks List */}
        <div id="timeline-tracks-pane" className="space-y-3" style={{ width: `${100 * zoomLevel}%` }}>
          {currentProject.tracks.map((track) => (
            <div key={track.id} className="flex items-center gap-4">
              
              {/* Track Title labels */}
              <div className="w-28 text-left shrink-0">
                <span className="block text-[10px] font-bold text-gray-400 font-mono uppercase tracking-widest">{track.name}</span>
                <span className="text-[8px] text-gray-500 uppercase font-mono">{track.type} Track</span>
              </div>

              {/* Track Channels content block placement */}
              <div className="flex-1 h-14 bg-[#121214] border border-[#232329] rounded-lg relative overflow-hidden flex items-center pr-2">
                {track.blocks.map((block) => {
                  const pStart = (block.timeStart / maxSecs) * 100;
                  const pWidth = (block.duration / maxSecs) * 100;
                  const isBlkSelected = selectedBlockId === block.id;

                  return (
                    <div
                      key={block.id}
                      id={`timeline-block-item-${block.id}`}
                      onClick={() => {
                        setSelectedBlockId(block.id);
                        // Shift playhead center to start of this clicked clip
                        setPlayheadPosition(block.timeStart);
                      }}
                      className={`absolute h-10 rounded-md border flex flex-col justify-center px-3 cursor-pointer select-none overflow-hidden transition-all duration-150 ${
                        isBlkSelected 
                          ? 'border-amber-400 bg-amber-500/10 shadow-lg ring-1 ring-amber-500/25' 
                          : 'border-neutral-800 bg-[#1e1e24]/70 hover:bg-neutral-800/80 hover:border-gray-700'
                      }`}
                      style={{ 
                        left: `${pStart}%`, 
                        width: `${pWidth}%`,
                        backgroundColor: block.colorHex ? `${block.colorHex}25` : undefined,
                        borderColor: block.colorHex || undefined
                      }}
                    >
                      <span className="block text-[10px] font-semibold text-white truncate leading-tight">{block.title}</span>
                      <div className="flex items-center justify-between text-[8px] font-mono text-gray-400 mt-1">
                        <span>{block.duration}s</span>
                        {block.keyframes.length > 0 && (
                          <span className="text-amber-400 flex items-center gap-0.5 font-bold">
                            <Key className="h-2.5 w-2.5" />
                            {block.keyframes.length} Keyframes
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          ))}
        </div>
      </div>

      {/* Advanced Keyframes Control Panel */}
      {selectedBlock && (
        <div id="keyframes-inspector" className="border-t border-[#232329] bg-[#1a1a1e] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2c2c35] pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Key className="h-4 w-4 text-amber-500" />
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Advanced Keyframe Editor Controls</h3>
                <p className="text-[10px] text-gray-400 font-mono">Precision Interpolations for "{selectedBlock.title}"</p>
              </div>
            </div>

            <button
              id="add-keyframe-node-btn"
              onClick={handleAddKeyframe}
              className="flex items-center gap-1 bg-amber-500 hover:bg-amber-600 font-bold text-[10px] text-black px-2.5 py-1 rounded cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              Insert Keyframe At Playhead
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            {/* Choose Keyframe Node */}
            <div className="bg-[#121214] border border-[#232329] rounded-lg p-3 space-y-2">
              <span className="block text-[9px] font-mono font-bold text-gray-500 uppercase">Keyframe Nodes:</span>
              <div className="space-y-1.5 max-h-24 overflow-y-auto custom-scroll">
                {selectedBlock.keyframes.length === 0 ? (
                  <p className="text-[10px] text-gray-500 font-mono italic">No animation nodes added.</p>
                ) : null}
                {selectedBlock.keyframes.map((kf, i) => (
                  <button
                    key={kf.id}
                    id={`kf-btn-${kf.id}`}
                    onClick={() => setActiveKeyframeId(kf.id)}
                    className={`w-full text-left px-2 py-1 flex items-center justify-between border rounded text-[10px] font-mono leading-none ${
                      activeKeyframeId === kf.id 
                        ? 'border-amber-400 bg-amber-500/10 text-amber-400 font-semibold' 
                        : 'border-neutral-800 text-gray-400 hover:text-white hover:bg-neutral-800'
                    }`}
                  >
                    <span>Node #{i + 1}</span>
                    <span>T +{Math.round(kf.timeOffset)}s</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Editing active keyframe parameters */}
            {activeKeyframeId ? (
              <>
                {/* Opacity and Scale */}
                <div className="space-y-3.5 bg-[#121214] border border-[#232329] rounded-lg p-3">
                  <div>
                    <div className="flex justify-between text-[9px] font-mono mb-1">
                      <span className="text-gray-400">Opacity Alpha</span>
                      <span className="text-amber-400 font-semibold">
                        {(selectedBlock.keyframes.find(k => k.id === activeKeyframeId)?.opacity ?? 1) * 100}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={selectedBlock.keyframes.find(k => k.id === activeKeyframeId)?.opacity ?? 1}
                      onChange={(e) => handleUpdateKeyframeValue(activeKeyframeId, 'opacity', parseFloat(e.target.value))}
                      className="w-full h-1 bg-neutral-800 border-none accent-amber-500 rounded"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[9px] font-mono mb-1">
                      <span className="text-gray-400">Zoom Scale</span>
                      <span className="text-amber-400 font-semibold">
                        {(selectedBlock.keyframes.find(k => k.id === activeKeyframeId)?.scale ?? 1).toFixed(2)}x
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={2.5}
                      step={0.05}
                      value={selectedBlock.keyframes.find(k => k.id === activeKeyframeId)?.scale ?? 1}
                      onChange={(e) => handleUpdateKeyframeValue(activeKeyframeId, 'scale', parseFloat(e.target.value))}
                      className="w-full h-1 bg-neutral-800 border-none accent-amber-500 rounded"
                    />
                  </div>
                </div>

                {/* Translate X Tilt adjustments */}
                <div className="space-y-3.5 bg-[#121214] border border-[#232329] rounded-lg p-3">
                  <div>
                    <div className="flex justify-between text-[9px] font-mono mb-1">
                      <span className="text-gray-400">Pan Motion X-Shift</span>
                      <span className="text-amber-400 font-semibold">
                        {(selectedBlock.keyframes.find(k => k.id === activeKeyframeId)?.translateX ?? 0)}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-100}
                      max={100}
                      value={selectedBlock.keyframes.find(k => k.id === activeKeyframeId)?.translateX ?? 0}
                      onChange={(e) => handleUpdateKeyframeValue(activeKeyframeId, 'translateX', parseInt(e.target.value))}
                      className="w-full h-1 bg-neutral-800 border-none accent-amber-500 rounded"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[9px] font-mono mb-1">
                      <span className="text-gray-400">Tilt Motion Y-Shift</span>
                      <span className="text-amber-400 font-semibold">
                        {(selectedBlock.keyframes.find(k => k.id === activeKeyframeId)?.translateY ?? 0)}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-100}
                      max={100}
                      value={selectedBlock.keyframes.find(k => k.id === activeKeyframeId)?.translateY ?? 0}
                      onChange={(e) => handleUpdateKeyframeValue(activeKeyframeId, 'translateY', parseInt(e.target.value))}
                      className="w-full h-1 bg-neutral-800 border-none accent-amber-500 rounded"
                    />
                  </div>
                </div>

                {/* Volume slider */}
                <div className="space-y-3.5 bg-[#121214] border border-[#232329] rounded-lg p-3 flex flex-col justify-center">
                  <div>
                    <div className="flex justify-between text-[9px] font-mono mb-1">
                      <span className="text-gray-400">Audio Overlay Volume</span>
                      <span className="text-amber-400 font-semibold">
                        {Math.round((selectedBlock.keyframes.find(k => k.id === activeKeyframeId)?.volume ?? 1) * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={selectedBlock.keyframes.find(k => k.id === activeKeyframeId)?.volume ?? 1}
                      onChange={(e) => handleUpdateKeyframeValue(activeKeyframeId, 'volume', parseFloat(e.target.value))}
                      className="w-full h-1 bg-neutral-800 border-none accent-amber-500 rounded"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="col-span-3 bg-[#121214]/40 border border-[#232329] rounded-lg flex items-center justify-center text-center p-3">
                <p className="text-[10px] text-gray-500 font-mono italic">Select a keyframe node in the lists to customize pan, zoom, scale shifts.</p>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
