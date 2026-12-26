import type * as THREE from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export type StudioExperienceId =
  | 'al-aqsa'
  | 'hajj'
  | 'world'
  | 'history'
  | 'wudu-salah'
  | 'astronomy'
  | 'madinah';

export type StudioQuality = 'high' | 'eco';

export interface StudioReference {
  source: string;
  citation: string;
  note?: string;
}

export interface StudioTimelineEntry {
  era: string;
  title: string;
  detail: string;
}

export interface StudioInfoItem {
  id: string;
  title: string;
  arabic?: string;
  transliteration?: string;
  subtitle?: string;
  category: string;
  summary: string;
  details?: string[];
  scholarlyNote?: string;
  uncertaintyNote?: string;
  commonMistake?: string;
  correction?: string;
  references: StudioReference[];
  timeline?: StudioTimelineEntry[];
  relatedLinks?: Array<{ label: string; section: 'quran' | 'deen' | 'duas' | 'history' | 'learn' | 'noor' }>;
}

export interface StudioCameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface StudioHotspot3D {
  id: string;
  label: string;
  position: THREE.Vector3;
  cameraPosition?: [number, number, number];
  cameraTarget?: [number, number, number];
  visible?: boolean;
}

export interface StudioExperienceMeta {
  id: StudioExperienceId;
  order: string;
  title: string;
  arabicTitle: string;
  tagline: string;
  description: string;
  imagePath: string;
  highlights: string[];
  disclaimer?: string;
  cameraPresets: StudioCameraPreset[];
  items: StudioInfoItem[];
}

export interface StudioSceneHandle {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  hotspots: StudioHotspot3D[];
  isContinuous?: boolean;
  update?: (elapsed: number, delta: number) => void;
  onSelectHotspot?: (id: string | null) => void;
  setSceneState?: (state: Record<string, unknown>) => void;
  dispose: () => void;
}
