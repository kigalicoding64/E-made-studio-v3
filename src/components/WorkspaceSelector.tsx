/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Workspace, Project, Collaborator } from '../types';
import { Users, FolderGit2, Plus, Clock, Share2, Layers, CheckCircle2, History, AlertCircle, Sparkles, RefreshCw, Eye } from 'lucide-react';

interface WorkspaceSelectorProps {
  currentWorkspace: Workspace;
  setCurrentWorkspace: (ws: Workspace) => void;
  currentProject: Project | null;
  setCurrentProject: (proj: Project | null) => void;
  projects: Project[];
  setProjects: (projs: Project[]) => void;
  onNewProject: () => void;
  playheadPosition: number;
}

function ProjectThumbnail({ project, playheadPosition }: { project: Project | null; playheadPosition: number }) {
  const [isBaking, setIsBaking] = useState(false);
  const [bakeSeed, setBakeSeed] = useState(42);

  const handleRebake = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsBaking(true);
    setTimeout(() => {
      setBakeSeed(Math.floor(Math.random() * 100));
      setIsBaking(false);
    }, 1200);
  };

  if (!project || !project.scenes || project.scenes.length === 0) {
    return (
      <div className="w-20 h-11 bg-[#121214] border border-dashed border-[#2c2c35] rounded flex items-center justify-center text-gray-600 text-[9px] font-mono select-none">
        Empty
      </div>
    );
  }

  const duration = project.durationSeconds || 3600;
  const scenes = project.scenes;

  // Emotion mapping to colors
  const getColorForEmotion = (emotion: string) => {
    switch (emotion) {
      case 'suspense': return '#6366f1'; // Indigo
      case 'hope': return '#10b981'; // Emerald
      case 'fear': return '#ea580c'; // Orange-Red
      case 'wonder': return '#06b6d5'; // Teal
      case 'melancholic': return '#8b5cf6'; // Purple
      case 'action': return '#ef4444'; // Crimson
      default: return '#6b7280'; // Gray
    }
  };

  // Compile pacing points for track trend lines
  const totalScenes = scenes.length;
  const points = scenes.map((sc, idx) => {
    const x = ((sc.timeStartSeconds + sc.durationSeconds / 2) / duration) * 100;
    const y = sc.pacingLevel === 'fast' ? 5 : sc.pacingLevel === 'balanced' ? 18 : 31;
    return `${x},${y}`;
  }).join(' ');

  // Live playhead horizontal ratio
  const playheadPercent = Math.min(100, Math.max(0, (playheadPosition / duration) * 100));

  return (
    <div 
      className="relative w-24 h-14 bg-black border border-[#2c2c35] hover:border-amber-500/80 rounded overflow-hidden select-none shadow-md shadow-black/50 group shrink-0" 
      title={`Active project snapshot: "${project.name}" (Live Playhead at ${Math.round(playheadPercent)}%)`}
    >
      {/* Background colored blocks based on scene durations */}
      <div className="absolute inset-0 flex h-4 opacity-45">
        {scenes.map((sc) => {
          const widthPct = (sc.durationSeconds / duration) * 100;
          return (
            <div 
              key={sc.id} 
              className="h-full border-r border-black/35"
              style={{ 
                width: `${widthPct}%`, 
                backgroundColor: getColorForEmotion(sc.emotionIndex) 
              }} 
            />
          );
        })}
      </div>

      {/* SVG graph of Pacing Trends & Abstract Waveforms */}
      <svg className="absolute inset-x-0 bottom-1 h-9 w-full pointer-events-none" viewBox="0 0 100 35">
        {/* Pacing trend polyline */}
        {points && (
          <polyline
            fill="none"
            stroke="#f59e0b"
            strokeWidth="1"
            strokeDasharray={isBaking ? "2 2" : "none"}
            className={isBaking ? "animate-pulse" : ""}
            points={points}
            opacity="0.7"
          />
        )}
        {/* Fill underneath */}
        {scenes.map((sc) => {
          const x = (sc.timeStartSeconds / duration) * 100;
          const w = (sc.durationSeconds / duration) * 100;
          return (
            <rect
              key={`bar-${sc.id}`}
              x={x}
              y={24}
              width={w - 0.5}
              height={Math.max(2, (sc.narrationScript?.length || 10) % 8 + 2)}
              fill={getColorForEmotion(sc.emotionIndex)}
              opacity="0.3"
            />
          );
        })}
      </svg>

      {/* Live Playhead Indicator line */}
      <div 
        className="absolute inset-y-0 w-[1.5px] bg-amber-400 z-10 shadow-[0_0_4px_rgba(245,158,11,1)]"
        style={{ left: `${playheadPercent}%` }}
      />

      {/* Hover Panel Mask to Bake Matrix */}
      <div className="absolute inset-0 bg-neutral-950/80 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition duration-200 flex flex-col justify-center items-center gap-1">
        {isBaking ? (
          <RefreshCw className="h-4 w-4 text-amber-400 animate-spin" />
        ) : (
          <button 
            onClick={handleRebake}
            className="flex items-center gap-0.5 bg-amber-500 hover:bg-amber-600 text-black font-black text-[7px] tracking-wider px-1 py-0.5 rounded uppercase leading-none font-mono"
          >
            <Sparkles className="h-2 w-2" />
            Bake Cache
          </button>
        )}
        <span className="text-[6px] font-mono text-gray-400 tracking-tight leading-none uppercase">
          {isBaking ? "Compiling..." : `matrix s#${bakeSeed}`}
        </span>
      </div>

      {/* Micro Status Indicators */}
      <div className="absolute bottom-0.5 left-1 text-[6px] font-mono text-gray-500 tracking-tighter opacity-70">
        ACTS:{totalScenes}
      </div>
    </div>
  );
}

export default function WorkspaceSelector({
  currentWorkspace,
  setCurrentWorkspace,
  currentProject,
  setCurrentProject,
  projects,
  setProjects,
  onNewProject,
  playheadPosition
}: WorkspaceSelectorProps) {
  const [workspaces] = useState<Workspace[]>([
    {
      id: 'ws_prod',
      name: 'E-Film Core Workspace',
      description: 'Main collaborative workspace for corporate film development and AI cinematic edits.',
      members: [
        { id: 'm1', name: 'Alex Rivera', avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop', role: 'Director', status: 'active' },
        { id: 'm2', name: 'Sofia Chen', avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop', role: 'Sound Engineer', status: 'active' },
        { id: 'm3', name: 'Marcus Vance', avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop', role: 'Editor', status: 'idle' },
        { id: 'm4', name: 'E-Film Bot', avatarUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop', role: 'AI Assistant', status: 'active' }
      ]
    },
    {
      id: 'ws_indie',
      name: 'Indie Story Lab',
      description: 'Sandbox for experimental narratives and dynamic motion generation workflows.',
      members: [
        { id: 'm1', name: 'Alex Rivera', avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop', role: 'Director', status: 'active' },
        { id: 'm5', name: 'Dimitri Bell', avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop', role: 'Cinematographer', status: 'offline' }
      ]
    }
  ]);

  const [activeMembers, setActiveMembers] = useState<Collaborator[]>(currentWorkspace.members);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // Simulate active collaborator movements and states 
  useEffect(() => {
    setActiveMembers(currentWorkspace.members);
    
    const interval = setInterval(() => {
      setActiveMembers(prev => 
        prev.map(member => {
          if (member.role === 'AI Assistant') return member;
          
          // Randomly change statuses
          const rand = Math.random();
          let newStatus = member.status;
          if (rand < 0.15) {
            newStatus = member.status === 'active' ? 'idle' : 'active';
          }
          
          // Simulate cursor positions inside workspace
          return {
            ...member,
            status: newStatus,
            cursorX: Math.floor(Math.random() * 400 + 100),
            cursorY: Math.floor(Math.random() * 300 + 100),
            editingComponent: rand < 0.3 ? (Math.random() < 0.5 ? 'Timeline' : 'Pacing Studio') : member.editingComponent
          };
        })
      );
    }, 4000);

    return () => clearInterval(interval);
  }, [currentWorkspace]);

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div id="workspace-container" className="bg-[#121214] border-b border-[#232329] px-6 py-3 flex flex-wrap items-center justify-between gap-4 text-gray-200">
      
      {/* Workspace Selector & Project Loader */}
      <div className="flex items-center gap-6">
        <div id="workspace-dropdown" className="flex items-center gap-3">
          <div className="h-9 w-9 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-center justify-center text-amber-400">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <select
              id="workspace-select"
              value={currentWorkspace.id}
              onChange={(e) => {
                const ws = workspaces.find(w => w.id === e.target.value);
                if (ws) setCurrentWorkspace(ws);
              }}
              className="bg-transparent text-sm font-semibold text-white focus:outline-none cursor-pointer pr-4"
            >
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.id} className="bg-[#18181c] text-white">
                  {ws.name}
                </option>
              ))}
            </select>
            <p className="text-[10px] text-gray-400 font-mono tracking-tight leading-none">Collaborative Studio</p>
          </div>
        </div>

        <div className="h-6 w-[1px] bg-[#232329]" />

        {/* Selected Project Box */}
        <div className="flex items-center gap-3 bg-[#18181c] border border-[#232329] rounded-xl px-3 py-1 bg-gradient-to-r from-[#18181c] to-[#141416] shadow-md">
          <ProjectThumbnail project={currentProject} playheadPosition={playheadPosition} />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <FolderGit2 className="h-3.5 w-3.5 text-amber-500" />
              <select
                id="project-select"
                value={currentProject?.id || ''}
                onChange={(e) => {
                  const proj = projects.find(p => p.id === e.target.value);
                  if (proj) setCurrentProject(proj);
                }}
                className="bg-transparent text-xs font-bold text-gray-200 focus:outline-none cursor-pointer pr-4 focus:text-white"
              >
                {projects.length === 0 ? (
                  <option value="" className="bg-[#18181c] text-gray-450">No Projects Created</option>
                ) : null}
                {projects.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#18181c] text-white">
                    {p.name.length > 25 ? p.name.substring(0, 25) + '...' : p.name}
                  </option>
                ))}
              </select>
            </div>
            <span className="text-[9px] font-mono text-gray-500 mt-0.5" id="mini-project-duration-label">
              Global Stream: {(currentProject?.durationSeconds || 0) / 60}m Screenplay Buffer
            </span>
          </div>

          <button
            id="new-project-btn"
            onClick={onNewProject}
            className="flex items-center gap-1 text-[9px] font-mono font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 transition px-2 py-1 rounded cursor-pointer"
            title="Create a new workspace film project screenplay"
          >
            <Plus className="h-3 w-3" />
            New Film
          </button>
        </div>
      </div>

      {/* Team Collaboration Panel */}
      <div className="flex items-center gap-6">
        {/* Collaborative Indicator Avatars */}
        <div id="collaborators-piles" className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {activeMembers.map((member) => (
              <div
                key={member.id}
                title={`${member.name} (${member.role}) - ${member.status}`}
                className="relative group cursor-pointer"
              >
                <img
                  src={member.avatarUrl}
                  alt={member.name}
                  className={`h-7 w-7 rounded-full object-cover border-2 ${
                    member.status === 'active' ? 'border-emerald-500' : 'border-[#232329]'
                  }`}
                  referrerPolicy="no-referrer"
                />
                <span className={`absolute bottom-0 right-0 h-2 w-2 rounded-full border border-[#121214] ${
                  member.status === 'active' ? 'bg-emerald-500' : member.status === 'idle' ? 'bg-amber-400' : 'bg-gray-500'
                }`} />

                {/* Popover tooltip */}
                <span className="absolute bottom-8 right-1/2 translate-x-1/2 scale-0 group-hover:scale-100 transition bg-neutral-900 border border-neutral-850 px-2 py-1 text-[10px] text-white rounded-md whitespace-nowrap z-50 pointer-events-none font-mono">
                  {member.name} - <span className="opacity-75">{member.role}</span>
                  {member.editingComponent && (
                    <span className="block text-[8px] text-amber-400">Editing: {member.editingComponent}</span>
                  )}
                </span>
              </div>
            ))}
          </div>
          <div id="collab-status-label" className="text-xs text-gray-400 hidden xl:flex items-center gap-1.5 bg-[#18181c] border border-[#232329] px-2 py-0.5 rounded-full">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] uppercase tracking-wide font-mono text-emerald-400">Live Workspace Sync Active</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            id="share-workspace-btn"
            onClick={() => setShowShareModal(true)}
            className="flex items-center gap-1.5 hover:text-white transition text-xs font-medium text-gray-300 bg-[#18181c] border border-[#232329] px-3 py-1.5 rounded-md"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share Studio
          </button>
        </div>
      </div>

      {/* Share Modal Dialog */}
      {showShareModal && (
        <div id="share-modal" className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#18181c] border border-[#2c2c35] max-w-sm w-full rounded-xl p-5 shadow-2xl text-gray-200">
            <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-2">
              <Users className="h-5 w-5 text-amber-400" />
              Invite Screenwriters & Editors
            </h3>
            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              Enable real-time collaboration so your team can generate cinematic clips, balance screenplay pacing, or write narrations in tandem.
            </p>
            
            <div className="bg-[#121214] border border-[#232329] rounded-lg p-2 flex items-center justify-between mb-4">
              <span className="text-xs font-mono text-gray-400 overflow-hidden text-ellipsis whitespace-nowrap max-w-[200px]">
                {window.location.href}
              </span>
              <button
                id="copy-invite-link-btn"
                onClick={handleCopyLink}
                className="text-xs bg-amber-500 hover:bg-amber-600 transition text-black font-semibold px-3 py-1 rounded-md"
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="flex justify-end pt-2">
              <button
                id="close-share-modal-btn"
                onClick={() => setShowShareModal(false)}
                className="text-xs font-medium bg-neutral-800 hover:bg-neutral-755 transition text-gray-300 px-4 py-1.5 rounded-md"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
