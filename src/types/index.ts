export type MediaType = 'photo' | 'video';

export type AIToolId =
  | 'magic_prompt'     // AI Magic Prompt & Custom Edit
  | 'enhance'          // AI Enhance / 4K Upscale
  | 'bg_remover'       // One-tap background remover
  | 'object_eraser'    // Brush tool object eraser
  | 'styles'           // AI Style & Artistic Filters
  | 'story_to_video'   // AI Story-to-Video Generator
  | 'image_to_video'   // Photo-to-Video Motion Animator
  | 'auto_captions'    // Auto Captions & Subtitles
  | 'stabilize'        // AI Video Stabilization & Upscale
  | 'beat_sync'        // Smart Beat-Sync Reel Maker
  | 'trim_crop';       // Basic Trim, Crop & Aspect Ratio

export type MotionEffectId =
  | 'zoom_in'
  | 'cinematic_pan'
  | 'parallax_3d'
  | 'neon_rain'
  | 'golden_glow'
  | 'retro_pulse';

export interface StoryScene {
  id: string;
  caption: string;
  durationSec: number;
  motion: MotionEffectId;
  customImageUrl?: string;
}

export type LLMProvider = 'auto' | 'gemini' | 'openai';

export type AspectRatio = '9:16' | '1:1' | '16:9' | '4:5' | 'original';

export type ResolutionOption = '720p' | '1080p' | '4k';

export type AppLanguage = 'en' | 'ur';

export interface AppPreferences {
  defaultExportQuality: ResolutionOption;
  appLanguage: AppLanguage;
}

export interface StyleFilter {
  id: string;
  name: string;
  category: 'artistic' | 'portrait' | 'cinematic';
  previewUrl: string;
  promptDescription: string;
  cssFilter?: string;
  isPro?: boolean;
}

export interface BgOption {
  id: string;
  name: string;
  type: 'transparent' | 'color' | 'image';
  value: string;
  isPro?: boolean;
}

export interface CaptionStyle {
  id: string;
  name: string;
  textColor: string;
  highlightColor: string;
  bgColor?: string;
  fontFamily: string;
  animation: 'pop' | 'glow' | 'karaoke' | 'bounce';
}

export interface BeatTemplate {
  id: string;
  name: string;
  bpm: number;
  genre: string;
  duration: string;
  previewAudioUrl?: string;
}

export interface SavedProject {
  id: string;
  title: string;
  type: MediaType;
  originalMediaUrl: string;
  processedMediaUrl: string;
  thumbnailUrl: string;
  appliedTool: AIToolId | 'custom';
  toolName: string;
  createdAt: number;
  resolution: ResolutionOption;
  aspectRatio: AspectRatio;
  hasWatermark: boolean;
  filterId?: string;
}

export interface UserCredits {
  balance: number;
  isPro: boolean;
  proPlan: 'weekly' | 'monthly' | 'yearly' | null;
  proExpiresAt: number | null;
  rewardedAdsWatched: number;
  lifetimeGenerations: number;
}

export interface UserProfile {
  name: string;
  email: string;
  provider?: 'email' | 'google';
  createdAt?: number;
}

export interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  hasSkippedAuth: boolean;
}

export interface AIProcessingState {
  isProcessing: boolean;
  stageMessage: string;
  progress: number; // 0 - 100
  toolId?: AIToolId;
}

export interface TemplateItem {
  id: string;
  title: string;
  category: string;
  tag: string;
  toolId: AIToolId;
  beforeImg: string;
  afterImg: string;
  description: string;
  creditsCost: number;
  isProOnly?: boolean;
}
