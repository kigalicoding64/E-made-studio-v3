/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Collaborator {
  id: string;
  name: string;
  avatarUrl: string;
  role: string;
  status: 'active' | 'idle' | 'offline';
  cursorX?: number;
  cursorY?: number;
  editingComponent?: string;
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
  members: Collaborator[];
}

export enum AspectRatio {
  LANDSCAPE = "16:9",
  PORTRAIT = "9:16",
  CINEMASCOPE = "2.35:1",
  SQUARE = "1:1"
}

export enum ExportResolution {
  HD_720P = "720p",
  FHD_1080P = "1080p",
  UHD_4K = "4k"
}

export interface CameraSettings {
  motion: 'pan' | 'tilt' | 'zoom' | 'roll' | 'static';
  direction: 'left' | 'right' | 'up' | 'down' | 'in' | 'out' | 'clockwise' | 'counter-clockwise' | 'none';
  speed: number; // 1 to 10
  strength: number; // 1 to 10
  noise: number; // camera shake, 0 to 10
}

export interface GenerationParams {
  prompt: string;
  negativePrompt?: string;
  aspectRatio: AspectRatio;
  resolution: ExportResolution;
  duration: number; // standard clips are 4s to 12s
  fps: number; // 24, 30, 60
  camera: CameraSettings;
  imageInput?: string; // base64 or mockup URL for image-to-video
  stylePreset: string; // "cinematic", "cyberpunk", "anime", "watercolor", "3d-render"
  seed: number;
}

export interface GeneratedClip {
  id: string;
  prompt: string;
  videoUrl: string; // Simulated or generated URL
  thumbnailUrl: string;
  duration: number;
  aspectRatio: AspectRatio;
  createdAt: string;
  generationParams: GenerationParams;
}

export interface Keyframe {
  id: string;
  timeOffset: number; // seconds from block start
  opacity: number; // 0 to 1
  scale: number; // 0.5 to 2.0
  translateX: number; // px offset
  translateY: number; // px offset
  volume: number; // 0 to 1
}

export interface TimelineBlock {
  id: string;
  type: 'video' | 'image' | 'voice' | 'sfx' | 'subtitle';
  title: string;
  contentUrl?: string;
  text?: string; // For voice narration or subtitles
  voiceName?: string; // For voice elements
  timeStart: number; // absolute timeline start in seconds
  duration: number; // block duration in seconds
  trimL: number; // crop start seconds
  trimR: number; // crop end seconds
  colorHex: string;
  keyframes: Keyframe[];
}

export interface TimelineTrack {
  id: string;
  name: string;
  type: 'video' | 'overlay' | 'audio' | 'voice' | 'subtitle';
  blocks: TimelineBlock[];
}

export interface ScreenplayScene {
  id: string;
  sceneNumber: number;
  title: string;
  setting: string; // e.g. INT. CORRIDOR - NIGHT
  timeOffsetStart: string; // hh:mm:ss
  timeStartSeconds: number;
  durationSeconds: number;
  visualPrompt: string;
  cameraMovement: string;
  narrationScript: string;
  voiceName: string;
  pacingLevel: 'slow' | 'balanced' | 'fast'; // Narrative action intensity
  emotionIndex: 'suspense' | 'hope' | 'fear' | 'wonder' | 'melancholic' | 'action';
  clipId?: string; // linked generated clip
}

export interface Project {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  aspectRatio: AspectRatio;
  exportResolution: ExportResolution;
  scenes: ScreenplayScene[]; // 60-minute screenplay breakdown
  tracks: TimelineTrack[]; // multi-track editing timeline
  durationSeconds: number; // overall calculated duration (~3600s / 60 minutes)
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  authorName: string;
  avatarUrl: string;
  text: string;
  timestamp: string;
  sceneIndex?: number;
}
