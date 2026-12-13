import type { PageView } from '../types';

export type AnimationScenePresetId =
  | 'homepage'
  | 'explore-services'
  | 'service-detail'
  | 'login'
  | 'register'
  | 'creator-dashboard'
  | 'client-dashboard'
  | 'community'
  | 'about';

export interface ScenePresetConfig {
  id: AnimationScenePresetId;
  label: string;
  /** Target camera Z distance */
  cameraZ: number;
  /** Target camera X/Y framing offset */
  cameraOffset: [number, number];
  /** Official 3D SkillConnect Logo Medallion visibility scale (0 = parked away, 1 = prominent) */
  logoScale: number;
  /** Target logo world position [x, y, z] */
  logoPosition: [number, number, number];
  /** Rotation speed multiplier for the 3D logo medallion */
  logoSpinSpeed: number;
  /** Visibility scale (0..1) of interconnected geometric category polyhedra */
  geometricScale: number;
  /** Visibility scale (0..1) of creator-client connected node network */
  networkScale: number;
  /** Visibility scale (0..1) of orbital metallic halo rings */
  haloScale: number;
  /** Overall ambient speed multiplier */
  motionSpeed: number;
  /** Canvas opacity over the white marketplace backdrop (kept subtle so text stays 100% legible) */
  canvasOpacity: number;
}

export const SCENE_PRESETS: Record<AnimationScenePresetId, ScenePresetConfig> = {
  homepage: {
    id: 'homepage',
    label: 'Homepage Signature 3D Logo & Geometric Lattice',
    cameraZ: 11.5,
    cameraOffset: [0, 0],
    logoScale: 0.92,
    logoPosition: [4.2, 1.5, -1.2],
    logoSpinSpeed: 0.35,
    geometricScale: 0.9,
    networkScale: 0.42,
    haloScale: 0.55,
    motionSpeed: 0.72,
    canvasOpacity: 0.42,
  },
  'explore-services': {
    id: 'explore-services',
    label: 'Explore Services 3D Geometric Shapes',
    cameraZ: 11.0,
    cameraOffset: [0.3, 0.2],
    logoScale: 0.0,
    logoPosition: [6.5, 3.8, -5.0],
    logoSpinSpeed: 0.25,
    geometricScale: 1.0,
    networkScale: 0.55,
    haloScale: 0.25,
    motionSpeed: 0.85,
    canvasOpacity: 0.38,
  },
  'service-detail': {
    id: 'service-detail',
    label: 'Service Detail Subtle Floating 3D Geometry',
    cameraZ: 13.0,
    cameraOffset: [-0.2, 0.1],
    logoScale: 0.0,
    logoPosition: [6.8, 4.0, -5.0],
    logoSpinSpeed: 0.2,
    geometricScale: 0.55,
    networkScale: 0.22,
    haloScale: 0.72,
    motionSpeed: 0.48,
    canvasOpacity: 0.28,
  },
  login: {
    id: 'login',
    label: 'Login Luminous Metallic Logo Halo',
    cameraZ: 10.6,
    cameraOffset: [0, 0.2],
    logoScale: 0.78,
    logoPosition: [-4.3, 0.6, -1.4],
    logoSpinSpeed: 0.28,
    geometricScale: 0.22,
    networkScale: 0.3,
    haloScale: 1.0,
    motionSpeed: 0.55,
    canvasOpacity: 0.48,
  },
  register: {
    id: 'register',
    label: 'Registration Creators & Clients Node Network',
    cameraZ: 10.8,
    cameraOffset: [0, 0],
    logoScale: 0.48,
    logoPosition: [4.6, 2.3, -2.0],
    logoSpinSpeed: 0.3,
    geometricScale: 0.28,
    networkScale: 1.0,
    haloScale: 0.45,
    motionSpeed: 0.82,
    canvasOpacity: 0.46,
  },
  'creator-dashboard': {
    id: 'creator-dashboard',
    label: 'Creator Dashboard Minimal Precision Geometry',
    cameraZ: 14.0,
    cameraOffset: [0.6, -0.2],
    logoScale: 0.0,
    logoPosition: [7.2, 4.2, -5.0],
    logoSpinSpeed: 0.15,
    geometricScale: 0.42,
    networkScale: 0.18,
    haloScale: 0.2,
    motionSpeed: 0.35,
    canvasOpacity: 0.2,
  },
  'client-dashboard': {
    id: 'client-dashboard',
    label: 'Client Dashboard Discovery Connections',
    cameraZ: 12.6,
    cameraOffset: [-0.4, 0.15],
    logoScale: 0.45,
    logoPosition: [4.9, 2.1, -2.4],
    logoSpinSpeed: 0.24,
    geometricScale: 0.45,
    networkScale: 0.78,
    haloScale: 0.52,
    motionSpeed: 0.55,
    canvasOpacity: 0.28,
  },
  community: {
    id: 'community',
    label: 'Community Connected Network & Official Logo',
    cameraZ: 10.4,
    cameraOffset: [0, 0.1],
    logoScale: 1.0,
    logoPosition: [3.8, 0.8, -0.8],
    logoSpinSpeed: 0.38,
    geometricScale: 0.35,
    networkScale: 1.0,
    haloScale: 0.85,
    motionSpeed: 0.78,
    canvasOpacity: 0.48,
  },
  about: {
    id: 'about',
    label: 'About Official Logo Monumental Presentation',
    cameraZ: 10.2,
    cameraOffset: [0, 0.2],
    logoScale: 1.08,
    logoPosition: [4.1, 1.3, -0.6],
    logoSpinSpeed: 0.32,
    geometricScale: 0.48,
    networkScale: 0.36,
    haloScale: 0.95,
    motionSpeed: 0.52,
    canvasOpacity: 0.46,
  },
};

export function resolveScenePreset(
  currentView: PageView,
  hasSelectedService: boolean
): ScenePresetConfig {
  if (currentView === 'services') {
    return hasSelectedService
      ? SCENE_PRESETS['service-detail']
      : SCENE_PRESETS['explore-services'];
  }
  if (currentView === 'home') return SCENE_PRESETS.homepage;
  if (currentView === 'login') return SCENE_PRESETS.login;
  if (currentView === 'register') return SCENE_PRESETS.register;
  if (currentView === 'creator-dashboard') return SCENE_PRESETS['creator-dashboard'];
  if (currentView === 'client-dashboard') return SCENE_PRESETS['client-dashboard'];
  if (currentView === 'community' || currentView === 'feedback') return SCENE_PRESETS.community;
  if (currentView === 'about') return SCENE_PRESETS.about;
  if (currentView === 'features' || currentView === 'showcase') {
    return SCENE_PRESETS['explore-services'];
  }
  if (currentView === 'founder-cms') return SCENE_PRESETS['creator-dashboard'];
  return SCENE_PRESETS['service-detail'];
}
