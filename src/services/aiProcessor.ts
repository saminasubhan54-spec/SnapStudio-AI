import type { AIToolId, StyleFilter, BgOption, ResolutionOption, LLMProvider, AspectRatio, MotionEffectId, StoryScene } from '../types';
import { voiceNarrator, type VoiceNarratorId } from './voiceNarratorService';

export function isPlayableVideoUrl(url?: string, mediaType?: string): boolean {
  if (!url) return false;
  if (url.startsWith('data:image')) return false;
  if (url.includes('images.unsplash.com/photo-')) return false;
  if (/\.(jpg|jpeg|png|webp|gif|svg)(\?|$)/i.test(url)) return false;
  if (url.startsWith('data:video') || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url)) return true;
  if (url.startsWith('blob:') && mediaType === 'video') return true;
  return false;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export class AIProcessingError extends Error {
  statusCode?: number;
  model?: string;
  shouldRefund: boolean;

  constructor(message: string, statusCode?: number, model?: string, shouldRefund = true) {
    super(message);
    this.name = 'AIProcessingError';
    this.statusCode = statusCode;
    this.model = model;
    this.shouldRefund = shouldRefund;
  }
}

export interface ProcessingProgressCallback {
  (stage: string, progress: number): void;
}

export interface AIProcessOptions {
  toolId: AIToolId;
  imageUrl: string;
  filterId?: string;
  bgOption?: BgOption;
  maskDataUrl?: string; // Binary mask for Object Eraser
  captionText?: string;
  captionStyleId?: string;
  resolution?: ResolutionOption;
  userPrompt?: string;
  storyScript?: string;
  videoStyle?: 'cinematic' | 'anime' | 'cyberpunk' | '3d' | 'fantasy' | 'vintage';
  audioMood?: 'epic' | 'suspense' | 'ambient' | 'synthwave' | 'beat';
  voiceNarratorId?: VoiceNarratorId;
  enableVoiceover?: boolean;
  storyLanguage?: 'ur' | 'en' | 'roman_ur';
  aspectRatio?: AspectRatio;
  storyDuration?: number;
  motionEffect?: MotionEffectId;
  storyScenes?: StoryScene[];
  preferredLLM?: LLMProvider;
  onProgress?: ProcessingProgressCallback;
}

export interface MotionEffectPreset {
  id: MotionEffectId;
  name: string;
  description: string;
  badge?: string;
  promptHint: string;
}

export const MOTION_EFFECTS: MotionEffectPreset[] = [
  {
    id: 'zoom_in',
    name: '3D Zoom In',
    description: 'Smooth dramatic push-in',
    badge: 'Popular',
    promptHint: 'smooth dramatic 3D push-in camera zoom with natural depth parallax',
  },
  {
    id: 'parallax_3d',
    name: '3D Depth Orbit',
    description: 'Floating cinematic 3D motion',
    badge: 'Trending',
    promptHint: 'subtle 3D orbital camera sway with foreground depth separation',
  },
  {
    id: 'cinematic_pan',
    name: 'Cinema Pan',
    description: 'Sweeping film camera glide',
    promptHint: 'silky smooth horizontal cinematic dolly pan across the scene',
  },
  {
    id: 'neon_rain',
    name: 'Neon Rain',
    description: 'Cyberpunk rain & light glow',
    badge: 'Viral',
    promptHint: 'atmospheric falling neon rain streaks with glowing cyan and magenta highlights',
  },
  {
    id: 'golden_glow',
    name: 'Golden Sparkles',
    description: 'Warm sunset rays & embers',
    promptHint: 'warm golden hour sunlight rays with gentle floating bokeh sparkles',
  },
  {
    id: 'retro_pulse',
    name: 'Retro Pulse',
    description: 'Warm film feel & subtle beat',
    promptHint: 'nostalgic warm film light leaks with gentle rhythmic pulse',
  },
];

export interface CaptionSegment {
  text: string;
  start: number;
  end: number;
}

export interface AIProcessResult {
  outputUrl: string;
  captionText?: string;
  segments?: CaptionSegment[];
  isRealApi: boolean;
  modelUsed?: string;
}

// Preset artistic style filters
export const PRESET_FILTERS: StyleFilter[] = [
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Neon',
    category: 'artistic',
    previewUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=300&auto=format&fit=crop&q=80',
    promptDescription: 'Futuristic cyberpunk neon city style, bright cyan and magenta glows, cinematic lighting, synthwave hyper-detailed 8k',
    cssFilter: 'contrast(135%) saturate(170%) hue-rotate(295deg) brightness(105%)',
  },
  {
    id: 'studio_portrait',
    name: 'Studio Portrait',
    category: 'portrait',
    previewUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
    promptDescription: 'Professional 85mm studio portrait photography, soft Rembrandt beauty lighting, natural skin textures, bokeh',
    cssFilter: 'contrast(108%) brightness(105%) saturate(115%)',
  },
  {
    id: 'anime',
    name: 'Anime Shonen',
    category: 'artistic',
    previewUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=300&auto=format&fit=crop&q=80',
    promptDescription: 'High-end anime character art, Makoto Shinkai aesthetic, luminous skies, vibrant cel-shaded coloring, 4k',
    cssFilter: 'saturate(180%) contrast(120%) brightness(110%)',
    isPro: true,
  },
  {
    id: 'vintage_film',
    name: 'Kodak 1980',
    category: 'cinematic',
    previewUrl: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=300&auto=format&fit=crop&q=80',
    promptDescription: '1980s 35mm Kodak Portra film photograph, authentic grain, warm chromatic tones, nostalgic aesthetic',
    cssFilter: 'sepia(25%) contrast(115%) saturate(125%) brightness(98%)',
  },
  {
    id: '4k_upscale',
    name: 'Super Clarity',
    category: 'portrait',
    previewUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
    promptDescription: 'Ultra-sharp 4K super-resolution photography, micro-contrast enhancement, crisp details',
    cssFilter: 'contrast(120%) brightness(102%) saturate(108%)',
  },
  {
    id: 'vaporwave',
    name: 'Pastel Dream',
    category: 'artistic',
    previewUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&auto=format&fit=crop&q=80',
    promptDescription: 'Dreamy pastel color palette, soft glow, aesthetic twilight reflections',
    cssFilter: 'saturate(140%) hue-rotate(330deg) brightness(112%)',
    isPro: true,
  }
];

// Preset background options for One-Tap BG Remover
export const PRESET_BACKGROUNDS: BgOption[] = [
  {
    id: 'transparent',
    name: 'Transparent',
    type: 'transparent',
    value: 'transparent',
  },
  {
    id: 'studio_dark',
    name: 'Studio Slate',
    type: 'color',
    value: '#0F172A',
  },
  {
    id: 'pure_white',
    name: 'Clean White',
    type: 'color',
    value: '#FFFFFF',
  },
  {
    id: 'neon_gradient',
    name: 'Cyber Neon',
    type: 'color',
    value: 'linear-gradient(135deg, #6366F1 0%, #EC4899 100%)',
  },
  {
    id: 'emerald_gradient',
    name: 'Mint Glow',
    type: 'color',
    value: 'linear-gradient(135deg, #10B981 0%, #06B6D4 100%)',
  },
  {
    id: 'luxury_loft',
    name: 'Penthouse Loft',
    type: 'image',
    value: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop&q=80',
    isPro: true,
  },
  {
    id: 'neon_alley',
    name: 'Tokyo Night',
    type: 'image',
    value: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1200&auto=format&fit=crop&q=80',
    isPro: true,
  },
  {
    id: 'golden_nature',
    name: 'Golden Sunset',
    type: 'image',
    value: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1200&auto=format&fit=crop&q=80',
  }
];

export const TRENDING_TEMPLATES: Array<{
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
  motionEffect?: MotionEffectId;
}> = [
  {
    id: 'tpl_story_to_video',
    title: 'Text to Visual Story',
    category: 'Story Video',
    tag: '4K Quality 🎬',
    toolId: 'story_to_video' as AIToolId,
    beforeImg: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop&q=80',
    afterImg: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    description: 'Turn any short text or story idea into a vivid video with captions and sound.',
    creditsCost: 2,
  },
  {
    id: 'tpl_photo_motion_3d',
    title: '3D Portrait Motion',
    category: 'Photo to Video',
    tag: 'Viral 🎥',
    toolId: 'image_to_video' as AIToolId,
    motionEffect: 'parallax_3d' as MotionEffectId,
    beforeImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
    afterImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
    description: 'Animate any still photo with smooth 3D camera movement and music.',
    creditsCost: 2,
  },
  {
    id: 'tpl_photo_neon_rain',
    title: 'Neon Rain Motion',
    category: 'Photo to Video',
    tag: 'Trending ⚡',
    toolId: 'image_to_video' as AIToolId,
    motionEffect: 'neon_rain' as MotionEffectId,
    beforeImg: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80',
    afterImg: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80',
    description: 'Add glowing neon rain and smooth motion to any street or portrait photo.',
    creditsCost: 2,
  },
  {
    id: 'tpl_magic_prompt',
    title: 'Custom AI Photo Edit',
    category: 'Magic Edit',
    tag: 'Popular ✨',
    toolId: 'magic_prompt' as AIToolId,
    beforeImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
    afterImg: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80',
    description: 'Describe any look, outfit, or background in plain words and see it transform.',
    creditsCost: 1,
  },
  {
    id: 'tpl_anime',
    title: 'Anime Portrait Look',
    category: 'AI Styles',
    tag: 'Trending 🔥',
    toolId: 'styles' as AIToolId,
    beforeImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
    afterImg: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
    description: 'Turn any portrait into colorful anime-style artwork in one tap.',
    creditsCost: 1,
  },
  {
    id: 'tpl_upscale',
    title: '4K Photo Enhance',
    category: 'Enhancement',
    tag: 'Crisp 4K ⚡',
    toolId: 'enhance' as AIToolId,
    beforeImg: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=40',
    afterImg: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=95',
    description: 'Clear up blur and bring out sharp, natural details in seconds.',
    creditsCost: 1,
  },
  {
    id: 'tpl_bg_remover',
    title: 'One-Tap Background Swap',
    category: 'Cutout',
    tag: 'Instant 🪄',
    toolId: 'bg_remover' as AIToolId,
    beforeImg: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&auto=format&fit=crop&q=80',
    afterImg: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=600&auto=format&fit=crop&q=80',
    description: 'Cut out your subject cleanly and drop in a fresh studio backdrop.',
    creditsCost: 1,
  },
  {
    id: 'tpl_auto_captions',
    title: 'Auto Video Captions',
    category: 'Video Reels',
    tag: 'Creator Pick 🎬',
    toolId: 'auto_captions' as AIToolId,
    beforeImg: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=600&auto=format&fit=crop&q=80',
    afterImg: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=600&auto=format&fit=crop&q=80',
    description: 'Add bold, engaging subtitles to your clips automatically.',
    creditsCost: 2,
  },
  {
    id: 'tpl_object_eraser',
    title: 'Magic Object Eraser',
    category: 'Touch Up',
    tag: 'Clean Up ✨',
    toolId: 'object_eraser' as AIToolId,
    beforeImg: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',
    afterImg: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',
    description: 'Brush over unwanted people or distractions to remove them cleanly.',
    creditsCost: 1,
  },
  {
    id: 'tpl_reel_sync',
    title: 'Music Beat-Sync Reel',
    category: 'Video Reels',
    tag: 'Upbeat 🎵',
    toolId: 'beat_sync' as AIToolId,
    beforeImg: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop&q=80',
    afterImg: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&auto=format&fit=crop&q=80',
    description: 'Match smooth transitions to upbeat music tracks automatically.',
    creditsCost: 2,
    isProOnly: true,
  },
];

export const MAGIC_PROMPT_PRESETS = [
  {
    id: 'cyberpunk',
    label: 'Cyberpunk Neon City',
    prompt: 'Change background to a rainy cyberpunk neon city street with glowing holograms and synthwave lighting',
  },
  {
    id: 'linkedin',
    label: 'Professional LinkedIn Suit',
    prompt: 'Change outfit into a crisp tailored luxury business suit with formal corporate studio backdrop',
  },
  {
    id: 'sunset_beach',
    label: 'Sunset Beach Vibes',
    prompt: 'Change background to a tropical sunset beach with warm golden hour sunlight and ocean waves',
  },
  {
    id: 'pixar',
    label: '3D Pixar Cartoon',
    prompt: 'Turn into a charming 3D Disney Pixar animated character portrait with soft subsurface lighting',
  },
  {
    id: 'vintage_film',
    label: 'Vintage 90s Film',
    prompt: 'Convert into a nostalgic 1990s 35mm film photograph with authentic grain and warm Kodak colors',
  },
  {
    id: 'dubai_skyline',
    label: 'Dubai Luxury Skyline',
    prompt: 'Change background to luxury Dubai skyline with Burj Khalifa towers during golden hour sunset',
  },
];

class AIProcessorService {
  private preferredLLM: LLMProvider = 'auto';

  getApiKey(): string {
    return import.meta.env.VITE_AI_API_KEY || '';
  }

  getBackendProxyUrl(): string {
    return import.meta.env.VITE_BACKEND_PROXY_URL || '';
  }

  getGeminiApiKey(): string {
    return import.meta.env.VITE_GEMINI_API_KEY || '';
  }

  getOpenAiApiKey(): string {
    return import.meta.env.VITE_OPENAI_API_KEY || '';
  }

  getPreferredLLM(): LLMProvider {
    return this.preferredLLM;
  }

  // Check if live Fal.ai API is connected (either backend proxy or direct key)
  hasLiveApi(): boolean {
    const proxy = this.getBackendProxyUrl();
    const key = this.getApiKey();
    return Boolean(proxy && proxy.length > 5) || Boolean(key && key.length > 5);
  }

  // Check if live LLM is connected (proxy or either direct key)
  hasLiveLLM(): boolean {
    const proxy = this.getBackendProxyUrl();
    const geminiKey = this.getGeminiApiKey();
    const openAiKey = this.getOpenAiApiKey();
    return Boolean(proxy && proxy.length > 5) || Boolean(geminiKey && geminiKey.length > 5) || Boolean(openAiKey && openAiKey.length > 5);
  }

  getApiMode(): 'proxy' | 'direct_key' | 'simulation' {
    if (this.getBackendProxyUrl()) return 'proxy';
    if (this.getApiKey()) return 'direct_key';
    return 'simulation';
  }

  // Intelligent Local Prompt Expander Fallback (Roman Urdu + Broken English aware)
  expandPromptLocally(rawPrompt: string): string {
    const lower = rawPrompt.toLowerCase().trim();

    const isDubai = lower.includes('dubai') || lower.includes('skyline') || lower.includes('burj');
    const isSuit =
      lower.includes('suit') ||
      lower.includes('formal') ||
      lower.includes('linkedin') ||
      lower.includes('coat') ||
      lower.includes('pant') ||
      lower.includes('pehna') ||
      lower.includes('kapray');
    const isBeach =
      lower.includes('beach') ||
      lower.includes('sunset') ||
      lower.includes('samundar') ||
      lower.includes('sahil') ||
      lower.includes('ocean');
    const isPixar =
      lower.includes('pixar') ||
      lower.includes('3d') ||
      lower.includes('cartoon') ||
      lower.includes('animation') ||
      lower.includes('animated');
    const isCyberpunk =
      lower.includes('cyberpunk') ||
      lower.includes('neon') ||
      lower.includes('sci-fi') ||
      lower.includes('scifi') ||
      lower.includes('future');
    const isVintage =
      lower.includes('vintage') ||
      lower.includes('90s') ||
      lower.includes('film') ||
      lower.includes('retro') ||
      lower.includes('kodak') ||
      lower.includes('purana');
    const isBg = lower.includes('background') || lower.includes('piche') || lower.includes('peche');

    if (isDubai) {
      return 'Hyper-realistic studio portrait with background seamlessly replaced with a luxury Dubai skyline, Burj Khalifa gleaming in golden hour twilight, retaining exact facial features and skin texture, warm rim lighting, 8k resolution';
    }
    if (isSuit) {
      return 'High-end executive corporate headshot, subject professionally styled in a tailored navy bespoke business suit, crisp white collar, executive studio Rembrandt lighting, sharp focus, preserving natural facial identity';
    }
    if (isBeach) {
      return 'Cinematic golden hour beach portrait, warm sunset rays casting gentle highlights, soft ocean waves rolling in background, realistic hair breeze, photorealistic vibrant travel photography';
    }
    if (isPixar) {
      return 'Charming 3D animated character portrait in signature Pixar Disney animation aesthetic, soft subsurface skin glow, expressive vivid eyes, warm cinematic key lighting, retaining subject resemblance';
    }
    if (isCyberpunk) {
      return 'Futuristic cyberpunk neon metropolis edit, glowing cyan and magenta reflections, atmospheric rain-slicked city background, cinematic synthwave color grading, crisp detailed portrait';
    }
    if (isVintage) {
      return 'Authentic 1990s 35mm Kodak Portra color film photograph, subtle analog grain, nostalgic warm hues, natural diffused daylight, timeless vintage portrait aesthetic';
    }
    if (isBg) {
      return `Clean photorealistic studio transformation: seamless background replacement with ${rawPrompt}, perfectly matched natural directional lighting, sharp edge contours, preserving original facial identity, 8k masterpiece`;
    }

    return `Photorealistic cinematic edit: ${rawPrompt}, preserving original subject identity and facial anatomy, natural skin micro-texture, balanced studio lighting, rich depth of field, masterpiece quality`;
  }

  // Direct Google Gemini API (gemini-2.5-flash)
  private async callGemini(userPrompt: string, apiKey: string): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: userPrompt }] }],
          system_instruction: {
            parts: [
              {
                text: "You are an expert AI image-editing prompt engineer. Convert the user's request into a single, vivid, photorealistic image-to-image editing prompt while preserving the subject's identity and facial features. Return ONLY the enhanced prompt string.",
              },
            ],
          },
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 250,
          },
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Gemini API error (${res.status}): ${errText}`);
      }

      const data = await res.json();
      const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (!candidateText) {
        throw new Error('Gemini returned empty response');
      }
      return candidateText;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // Direct OpenAI API (gpt-4o-mini)
  private async callOpenAI(userPrompt: string, apiKey: string): Promise<string> {
    const url = 'https://api.openai.com/v1/chat/completions';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content:
                "You are an expert AI image-editing prompt engineer. Convert the user's request into a single, vivid, photorealistic image-to-image editing prompt while preserving the subject's identity and facial features. Return ONLY the enhanced prompt string.",
            },
            {
              role: 'user',
              content: userPrompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 250,
        }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`OpenAI API error (${res.status}): ${errText}`);
      }

      const data = await res.json();
      const choiceText = data.choices?.[0]?.message?.content?.trim();
      if (!choiceText) {
        throw new Error('OpenAI returned empty response');
      }
      return choiceText;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // Route LLM prompt enhancement via backend proxy if available
  private async callProxyForLLM(userPrompt: string, provider: 'gemini' | 'openai'): Promise<string> {
    const proxyUrl = this.getBackendProxyUrl();
    const res = await fetch(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'llm_prompt_enhancement',
        provider,
        model: provider === 'openai' ? 'gpt-4o-mini' : 'gemini-2.5-flash',
        system:
          "You are an expert AI image-editing prompt engineer. Convert the user's request into a single, vivid, photorealistic image-to-image editing prompt while preserving the subject's identity and facial features. Return ONLY the enhanced prompt string.",
        prompt: userPrompt,
      }),
    });

    if (!res.ok) {
      throw new Error(`Backend proxy error (${res.status})`);
    }

    const data = await res.json();
    const result = data.enhancedPrompt || data.prompt || data.text || '';
    if (!result) throw new Error('Proxy returned empty LLM response');
    return result;
  }

  // Step 1: Prompt Enhancement Pipeline
  async enhancePrompt(
    userPrompt: string,
    preferredLLM: LLMProvider = this.preferredLLM,
    onProgress?: ProcessingProgressCallback
  ): Promise<{ enhancedPrompt: string; providerUsed: string }> {
    const raw = userPrompt.trim();
    if (!raw) {
      return {
        enhancedPrompt: 'Photorealistic studio portrait enhancement, 8k resolution',
        providerUsed: 'Default Studio Engine',
      };
    }

    const proxyUrl = this.getBackendProxyUrl();
    const geminiKey = this.getGeminiApiKey();
    const openAiKey = this.getOpenAiApiKey();

    // 1. Try Gemini if requested or auto
    if (preferredLLM === 'gemini' || preferredLLM === 'auto') {
      if (proxyUrl) {
        try {
          if (onProgress) onProgress('Understanding your idea...', 20);
          const enhanced = await this.callProxyForLLM(raw, 'gemini');
          return { enhancedPrompt: enhanced, providerUsed: 'SnapStudio AI' };
        } catch (e) {
          console.warn('[AIProcessor] Gemini proxy failed, attempting direct or fallback', e);
        }
      }

      if (geminiKey) {
        try {
          if (onProgress) onProgress('Understanding your idea...', 25);
          const enhanced = await this.callGemini(raw, geminiKey);
          return { enhancedPrompt: enhanced, providerUsed: 'SnapStudio AI' };
        } catch (e) {
          console.warn('[AIProcessor] Direct Gemini API failed, falling back', e);
        }
      }
    }

    // 2. Try OpenAI if requested or auto fallback
    if (preferredLLM === 'openai' || preferredLLM === 'auto') {
      if (proxyUrl) {
        try {
          if (onProgress) onProgress('Understanding your idea...', 20);
          const enhanced = await this.callProxyForLLM(raw, 'openai');
          return { enhancedPrompt: enhanced, providerUsed: 'SnapStudio AI' };
        } catch (e) {
          console.warn('[AIProcessor] OpenAI proxy failed, attempting direct or fallback', e);
        }
      }

      if (openAiKey) {
        try {
          if (onProgress) onProgress('Understanding your idea...', 25);
          const enhanced = await this.callOpenAI(raw, openAiKey);
          return { enhancedPrompt: enhanced, providerUsed: 'SnapStudio AI' };
        } catch (e) {
          console.warn('[AIProcessor] Direct OpenAI API failed, falling back', e);
        }
      }
    }

    // 3. Fallback: Intelligent Local Prompt Expander
    if (onProgress) onProgress('Preparing your custom look...', 30);
    const expanded = this.expandPromptLocally(raw);
    return {
      enhancedPrompt: expanded,
      providerUsed: 'SnapStudio AI',
    };
  }

  // Step 2: Direct Fal.ai Flux Image-to-Image Generation
  private async executeMagicPromptImageEdit(
    imageUrl: string,
    enhancedPrompt: string,
    onProgress?: ProcessingProgressCallback
  ): Promise<string> {
    if (onProgress) onProgress('Applying your custom edit...', 45);

    const response = await this.dispatchFalRequest<{ images: Array<{ url: string }> }>(
      'fal-ai/flux/dev/image-to-image',
      {
        image_url: imageUrl,
        prompt: enhancedPrompt,
        strength: 0.70,
        num_inference_steps: 28,
        guidance_scale: 3.5,
      }
    );

    const resultUrl = response.images?.[0]?.url;
    if (onProgress) onProgress('Finalizing your photo...', 85);
    return resultUrl || imageUrl;
  }

  // Two-Step Smart Pipeline for AI Magic Prompt & Custom Edit
  async processMagicPromptEdit(
    imageUrl: string,
    userPrompt: string,
    preferredLLM: LLMProvider = this.preferredLLM,
    onProgress?: ProcessingProgressCallback
  ): Promise<{ outputUrl: string; enhancedPrompt: string; providerUsed: string }> {
    if (!userPrompt || !userPrompt.trim()) {
      throw new AIProcessingError('Please describe what you want to change.', 400, 'magic_prompt', false);
    }

    // Step 1: Prompt Enhancement
    if (onProgress) {
      onProgress('Understanding your request...', 15);
    }

    const { enhancedPrompt, providerUsed } = await this.enhancePrompt(
      userPrompt.trim(),
      preferredLLM,
      onProgress
    );

    if (onProgress) {
      onProgress('Styling your photo...', 50);
    }

    // Give user a brief moment to see progress cleanly
    await new Promise((r) => setTimeout(r, 450));

    // Step 2: Direct Image Generation
    if (onProgress) {
      onProgress('Creating your final look...', 65);
    }

    let outputUrl = '';
    if (this.hasLiveApi()) {
      outputUrl = await this.executeMagicPromptImageEdit(imageUrl, enhancedPrompt, onProgress);
    } else {
      // Local high-fidelity simulation engine
      console.log('[AIProcessor] Running Magic Prompt edit via local canvas engine');
      outputUrl = await this.renderProcessedCanvas({
        toolId: 'magic_prompt',
        imageUrl,
        userPrompt,
        onProgress,
      });
    }

    if (onProgress) {
      onProgress('All done!', 100);
    }

    return {
      outputUrl,
      enhancedPrompt,
      providerUsed,
    };
  }

  // Get realistic processing stages depending on tool
  private getStagesForTool(toolId: AIToolId): string[] {
    switch (toolId) {
      case 'magic_prompt':
        return [
          'Understanding your request...',
          'Matching lighting and details...',
          'Creating your custom edit...',
          'Polishing final photo...',
        ];
      case 'enhance':
        return [
          'Inspecting photo clarity...',
          'Sharpening fine details...',
          'Balancing natural lighting...',
          'Saving 4K quality result...',
        ];
      case 'bg_remover':
        return [
          'Detecting your subject...',
          'Cleaning edges smoothly...',
          'Placing your new background...',
          'Blending natural lighting...',
        ];
      case 'object_eraser':
        return [
          'Reading highlighted area...',
          'Removing unwanted objects...',
          'Filling background naturally...',
          'Smoothing final details...',
        ];
      case 'styles':
        return [
          'Preparing your photo...',
          'Applying artistic style...',
          'Refining color tones...',
          'Finalizing styled photo...',
        ];
      case 'auto_captions':
        return [
          'Listening to clip audio...',
          'Creating synced captions...',
          'Styling subtitle highlights...',
          'Preparing video preview...',
        ];
      case 'story_to_video':
        return [
          'Reading your story idea...',
          'Creating visual scenes...',
          'Adding smooth camera motion...',
          'Mixing soundtrack & voice...',
          'Adding captions & finishing video...',
        ];
      case 'image_to_video':
        return [
          'Preparing your photo...',
          'Adding 3D camera motion...',
          'Rendering atmospheric effects...',
          'Mixing background music...',
          'Finishing your motion video...',
        ];
      default:
        return [
          'Preparing your media...',
          'Applying AI enhancements...',
          'Refining details...',
          'Finalizing result...',
        ];
    }
  }

  /**
   * Secure REST Dispatcher:
   * 1. If VITE_BACKEND_PROXY_URL is set, routes via secure server proxy (hides API keys from client).
   * 2. Else if FAL_KEY / VITE_AI_API_KEY is set, calls Fal.ai directly for local dev / testing.
   */
  private async dispatchFalRequest<T = any>(
    modelEndpoint: string,
    payload: Record<string, any>,
    timeoutMs = 60000
  ): Promise<T> {
    const proxyUrl = this.getBackendProxyUrl();
    const apiKey = this.getApiKey();

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
      if (proxyUrl) {
        // Secure Production Proxy Request
        console.log(`[AIProcessor] Routing through backend proxy (${proxyUrl}) -> ${modelEndpoint}`);
        const response = await fetch(proxyUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: modelEndpoint,
            input: payload,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          const errBody = await response.text();
          console.warn(`[AIProcessor] Proxy error (${response.status}):`, errBody);
          throw new AIProcessingError(
            'Could not finish processing right now. Please try again.',
            response.status,
            modelEndpoint,
            true
          );
        }

        const data = await response.json();
        return data as T;
      } else if (apiKey) {
        // Direct Fal.ai REST API Request (Local / Direct Key mode)
        const falUrl = `https://fal.run/${modelEndpoint}`;
        console.log(`[AIProcessor] Calling Fal.ai endpoint: ${falUrl}`);

        const response = await fetch(falUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Key ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        if (!response.ok) {
          const errBody = await response.text();
          console.warn(`[AIProcessor] Service error (${response.status}):`, errBody);
          throw new AIProcessingError(
            'Could not finish processing right now. Please try again.',
            response.status,
            modelEndpoint,
            true
          );
        }

        const data = await response.json();
        return data as T;
      } else {
        throw new AIProcessingError(
          'Studio processing service is currently unavailable. Please try again.',
          401,
          modelEndpoint,
          true
        );
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        throw new AIProcessingError(
          'This request took a bit too long. Please check your connection and try again.',
          408,
          modelEndpoint,
          true
        );
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  // Main processing pipeline
  async processMedia(options: AIProcessOptions): Promise<string> {
    const { toolId, onProgress } = options;

    if (toolId === 'magic_prompt') {
      const result = await this.processMagicPromptEdit(
        options.imageUrl,
        options.userPrompt || 'Enhance photo into studio quality',
        options.preferredLLM || this.preferredLLM,
        onProgress
      );
      return result.outputUrl;
    }

    const isLive = this.hasLiveApi();
    const stages = this.getStagesForTool(toolId);

    // Initial stage update
    if (onProgress) {
      onProgress(stages[0], 15);
    }

    if (isLive) {
      try {
        let resultUrl = '';

        if (toolId === 'enhance') {
          resultUrl = await this.executeClarityUpscaler(options, onProgress);
        } else if (toolId === 'bg_remover') {
          resultUrl = await this.executeBackgroundRemover(options, onProgress);
        } else if (toolId === 'object_eraser') {
          resultUrl = await this.executeObjectEraser(options, onProgress);
        } else if (toolId === 'styles') {
          resultUrl = await this.executeStyleTransfer(options, onProgress);
        } else if (toolId === 'auto_captions') {
          resultUrl = await this.executeWhisperCaptions(options, onProgress);
        } else if (toolId === 'story_to_video') {
          resultUrl = await this.executeStoryToVideo(options, onProgress);
        } else if (toolId === 'image_to_video') {
          resultUrl = await this.executeImageToVideo(options, onProgress);
        } else {
          // Fallback simulation for other tools
          resultUrl = await this.runFallbackStages(options, stages);
        }

        if (onProgress) {
          onProgress('Finalizing render...', 100);
        }
        return resultUrl;
      } catch (err: any) {
        console.error('[AIProcessor] Live API call failed, throwing for credit refund:', err);
        throw err;
      }
    } else {
      // Local high-fidelity simulation engine
      console.log('[AIProcessor] Running in local simulation engine (No API Key or Proxy configured)');
      return await this.runFallbackStages(options, stages);
    }
  }

  // 1. 4K Upscale / Enhance
  private async executeClarityUpscaler(
    options: AIProcessOptions,
    onProgress?: ProcessingProgressCallback
  ): Promise<string> {
    const { imageUrl } = options;

    if (onProgress) onProgress('Sharpening details to 4K quality...', 35);

    const response = await this.dispatchFalRequest<{ image: { url: string } }>(
      'fal-ai/clarity-upscaler',
      {
        image_url: imageUrl,
        scale: 2,
        prompt: 'masterpiece, 8k resolution, highest quality, sharp focus, crystal clear, unblur, photography',
        creativity: 0.35,
        resemblance: 0.8,
      }
    );

    if (onProgress) onProgress('Preparing 4K enhanced photo...', 85);
    return response.image?.url || imageUrl;
  }

  // 2. Background Remover + Canvas Compositing
  private async executeBackgroundRemover(
    options: AIProcessOptions,
    onProgress?: ProcessingProgressCallback
  ): Promise<string> {
    const { imageUrl, bgOption } = options;

    if (onProgress) onProgress('Cutting out your subject cleanly...', 40);

    const response = await this.dispatchFalRequest<{ image: { url: string } }>(
      'fal-ai/birefnet',
      {
        image_url: imageUrl,
        operating_resolution: '1024x1024',
      }
    );

    const cutoutPngUrl = response.image?.url || imageUrl;

    if (!bgOption || bgOption.type === 'transparent') {
      return cutoutPngUrl;
    }

    if (onProgress) onProgress('Placing your new studio background...', 75);

    // Composite transparent cutout onto user selected background
    return await this.compositeCutoutOntoBackground(cutoutPngUrl, bgOption);
  }

  // 3. Object Eraser
  private async executeObjectEraser(
    options: AIProcessOptions,
    onProgress?: ProcessingProgressCallback
  ): Promise<string> {
    const { imageUrl, maskDataUrl } = options;

    if (!maskDataUrl) {
      throw new AIProcessingError('Please brush over an area to erase first.', 400, 'object_eraser', true);
    }

    if (onProgress) onProgress('Removing highlighted objects...', 40);

    const response = await this.dispatchFalRequest<{ image: { url: string } }>(
      'fal-ai/lama',
      {
        image_url: imageUrl,
        mask_url: maskDataUrl,
      }
    );

    if (onProgress) onProgress('Blending background smoothly...', 85);
    return response.image?.url || imageUrl;
  }

  // 4. AI Styles & Filters
  private async executeStyleTransfer(
    options: AIProcessOptions,
    onProgress?: ProcessingProgressCallback
  ): Promise<string> {
    const { imageUrl, filterId } = options;
    const filter = PRESET_FILTERS.find(f => f.id === filterId);
    const tailoredPrompt = filter?.promptDescription || 'Stunning artistic style transfer, masterpiece, 8k';

    if (onProgress) onProgress(`Applying ${filter?.name || 'artistic'} style...`, 40);

    const response = await this.dispatchFalRequest<{ images: Array<{ url: string }> }>(
      'fal-ai/flux/dev/image-to-image',
      {
        image_url: imageUrl,
        prompt: tailoredPrompt,
        strength: 0.65,
        num_inference_steps: 28,
        guidance_scale: 3.5,
      }
    );

    const resultUrl = response.images?.[0]?.url;
    if (onProgress) onProgress('Finalizing styled photo...', 85);
    return resultUrl || imageUrl;
  }

  // 5. Auto Captions
  private async executeWhisperCaptions(
    options: AIProcessOptions,
    onProgress?: ProcessingProgressCallback
  ): Promise<string> {
    const { imageUrl, captionText } = options;

    if (onProgress) onProgress('Listening and creating captions...', 45);

    try {
      const response = await this.dispatchFalRequest<{ text: string; chunks?: Array<{ text: string }> }>(
        'fal-ai/whisper',
        {
          url: imageUrl,
          task: 'transcribe',
          chunk_level: 'word',
        }
      );

      if (onProgress) onProgress('Syncing animated captions...', 85);
      return response.text || captionText || 'Create Stunning Videos with AI';
    } catch {
      // Return provided text if mock URL
      return captionText || 'Create Stunning Videos with AI';
    }
  }

  // 6. Specialized Story-to-Video Script Expander
  async expandStoryPrompt(
    rawStory: string,
    videoStyle = 'cinematic',
    preferredLLM: LLMProvider = this.preferredLLM
  ): Promise<string> {
    const raw = rawStory.trim();
    if (!raw) return 'Cinematic 8k video sequence with breathtaking lighting and camera motion';

    const systemPrompt = `You are an elite Hollywood director and AI video generator prompter. Convert the user's story/script (which may be in English, Urdu, or Roman Urdu) into an ultra-vivid, cinematic video prompt. Specify camera movement, lighting, visual style (${videoStyle}), and emotional atmosphere. Output ONLY the refined English prompt under 80 words.`;

    if (this.hasLiveLLM()) {
      try {
        const proxyUrl = this.getBackendProxyUrl();
        const geminiKey = this.getGeminiApiKey();
        const openAiKey = this.getOpenAiApiKey();

        if ((preferredLLM === 'gemini' || preferredLLM === 'auto') && geminiKey) {
          return await this.callGemini(`${systemPrompt}\nStory: "${raw}"`, geminiKey);
        } else if ((preferredLLM === 'openai' || preferredLLM === 'auto') && openAiKey) {
          return await this.callOpenAI(`${systemPrompt}\nStory: "${raw}"`, openAiKey);
        } else if (geminiKey) {
          return await this.callGemini(`${systemPrompt}\nStory: "${raw}"`, geminiKey);
        } else if (openAiKey) {
          return await this.callOpenAI(`${systemPrompt}\nStory: "${raw}"`, openAiKey);
        } else if (proxyUrl) {
          return await this.callProxyForLLM(`${systemPrompt}\nStory: "${raw}"`, preferredLLM === 'openai' ? 'openai' : 'gemini');
        }
      } catch (e) {
        console.warn('[AIProcessor] Live LLM story expansion failed, using local expander:', e);
      }
    }

    // Local Roman Urdu, Urdu Script & English story parser
    const lower = raw.toLowerCase();
    let subject = 'a mysterious traveler';
    if (lower.includes('sher') || lower.includes('lion') || raw.includes('شیر')) subject = 'a majestic golden lion with a regal mane';
    else if (lower.includes('larki') || lower.includes('girl') || lower.includes('woman') || raw.includes('لڑکی') || raw.includes('خاتون')) subject = 'a charismatic young woman';
    else if (lower.includes('larka') || lower.includes('boy') || lower.includes('man') || raw.includes('لڑکا') || raw.includes('مرد') || raw.includes('جاسوس')) subject = 'a determined young adventurer';
    else if (lower.includes('badshah') || lower.includes('king') || raw.includes('بادشاہ') || raw.includes('شاہی')) subject = 'an ancient majestic emperor';
    else if (lower.includes('car') || lower.includes('gaari') || raw.includes('گاڑی')) subject = 'a high-performance futuristic sports vehicle';
    else if (lower.includes('astronaut') || lower.includes('khalabaz') || raw.includes('خلاباز')) subject = 'a lone courageous astronaut';

    let setting = 'a panoramic cinematic landscape';
    if (lower.includes('jangal') || lower.includes('forest') || lower.includes('jungle') || raw.includes('جنگل')) setting = 'a deep enchanted jungle veiled in luminous emerald mist';
    else if (lower.includes('tokyo') || lower.includes('city') || lower.includes('cyberpunk') || lower.includes('shahar') || raw.includes('ٹوکیو') || raw.includes('شہر')) setting = 'a glowing neon rain-slicked futuristic metropolis';
    else if (lower.includes('space') || lower.includes('galaxy') || lower.includes('sayara') || raw.includes('کہکشاں') || raw.includes('سیارہ')) setting = 'a cosmic nebula with orbiting ringed planets';
    else if (lower.includes('beach') || lower.includes('samundar') || lower.includes('ocean') || raw.includes('سمندر') || raw.includes('ساحل')) setting = 'a dramatic ocean coastline with crashing waves at twilight';
    else if (lower.includes('palace') || lower.includes('mahel') || raw.includes('محل')) setting = 'an ancient royal palace glowing under starry torchlight';

    let weather = 'soft anamorphic lens flare and volumetric mist';
    if (lower.includes('barish') || lower.includes('rain') || raw.includes('بارش')) weather = 'heavy cinematic rain droplets reflecting vibrant street neon lights';
    else if (lower.includes('sunset') || lower.includes('dhoop') || raw.includes('غروب') || raw.includes('شام')) weather = 'glorious golden hour rim lighting casting long dramatic shadows';

    return `Epic ${videoStyle} video: ${subject} in ${setting}, ${weather}, slow smooth drone camera tracking shot, rich color grading, photorealistic 8k masterpiece. Context: "${raw}"`;
  }

  // 7. Fal.ai Story to Video: `fal-ai/kling-video/v1/standard/text-to-video` or client synthesizer
  private async executeStoryToVideo(
    options: AIProcessOptions,
    onProgress?: ProcessingProgressCallback
  ): Promise<string> {
    const { storyScript, userPrompt, videoStyle = 'cinematic', aspectRatio = '9:16' } = options;
    const rawStory = (storyScript || userPrompt || 'A cinematic tale of wonder and adventure').trim();

    if (onProgress) onProgress('Turning your story into visual scenes...', 25);

    const enhancedPrompt = await this.expandStoryPrompt(rawStory, videoStyle, options.preferredLLM || this.preferredLLM);

    if (onProgress) onProgress('Creating 4K video motion & lighting...', 50);

    try {
      const response = await this.dispatchFalRequest<{ video?: { url: string }; image?: { url: string } }>(
        'fal-ai/kling-video/v1/standard/text-to-video',
        {
          prompt: enhancedPrompt,
          duration: '5',
          aspect_ratio: aspectRatio === '16:9' ? '16:9' : aspectRatio === '1:1' ? '1:1' : '9:16',
        },
        120000
      );

      const videoUrl = response.video?.url || response.image?.url;
      if (videoUrl) {
        if (onProgress) onProgress('Finishing your video...', 95);
        return videoUrl;
      }
    } catch (err) {
      console.warn('[AIProcessor] Remote video API failed, switching to high-fidelity local video synthesizer:', err);
    }

    return await this.generateClientStoryVideo(options, onProgress);
  }

  // 8. Photo-to-Video Motion Animator (remote API or client synthesizer)
  private async executeImageToVideo(
    options: AIProcessOptions,
    onProgress?: ProcessingProgressCallback
  ): Promise<string> {
    const { imageUrl, motionEffect = 'zoom_in', aspectRatio = '9:16', captionText } = options;
    const preset = MOTION_EFFECTS.find((m) => m.id === motionEffect) || MOTION_EFFECTS[0];
    const motionPrompt = `${preset.promptHint}${captionText ? `, subtle text vibe: ${captionText}` : ''}, smooth 4k cinematic motion`;

    if (onProgress) onProgress('Adding smooth camera motion to your photo...', 35);

    try {
      const response = await this.dispatchFalRequest<{ video?: { url: string }; image?: { url: string } }>(
        'fal-ai/kling-video/v1/standard/image-to-video',
        {
          image_url: imageUrl,
          prompt: motionPrompt,
          duration: '5',
          aspect_ratio: aspectRatio === '16:9' ? '16:9' : aspectRatio === '1:1' ? '1:1' : '9:16',
        },
        120000
      );

      const videoUrl = response.video?.url || response.image?.url;
      if (videoUrl) {
        if (onProgress) onProgress('Finishing your motion video...', 95);
        return videoUrl;
      }
    } catch (err) {
      console.warn('[AIProcessor] Remote image-to-video failed, using local motion synthesizer:', err);
    }

    return await this.generateClientImageToVideo(options, onProgress);
  }

  private getCanvasDimensions(aspectRatio: AspectRatio = '9:16'): { width: number; height: number } {
    if (aspectRatio === '16:9') return { width: 1280, height: 720 };
    if (aspectRatio === '1:1') return { width: 1080, height: 1080 };
    if (aspectRatio === '4:5') return { width: 960, height: 1200 };
    return { width: 720, height: 1280 };
  }

  private loadImageSafe(url: string, timeoutMs = 2500): Promise<HTMLImageElement | null> {
    return new Promise((resolve) => {
      if (!url) {
        resolve(null);
        return;
      }
      let done = false;
      const finish = (result: HTMLImageElement | null) => {
        if (!done) {
          done = true;
          resolve(result);
        }
      };
      const timer = setTimeout(() => finish(null), timeoutMs);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        clearTimeout(timer);
        finish(img);
      };
      img.onerror = () => {
        clearTimeout(timer);
        finish(null);
      };
      img.src = url;
    });
  }

  private drawCoverMotionImage(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    width: number,
    height: number,
    motion: MotionEffectId,
    progress: number,
    alpha = 1
  ): void {
    const imgRatio = (img.naturalWidth || width) / (img.naturalHeight || height);
    const canvasRatio = width / height;
    const drawW = imgRatio > canvasRatio ? height * imgRatio : width;
    const drawH = imgRatio > canvasRatio ? height : width / imgRatio;

    let scale = 1.08 + progress * 0.12;
    let panX = 0;
    let panY = 0;
    let rotate = 0;

    if (motion === 'zoom_in') {
      scale = 1.04 + progress * 0.22;
    } else if (motion === 'cinematic_pan') {
      scale = 1.16;
      panX = (progress - 0.5) * -70;
    } else if (motion === 'parallax_3d') {
      scale = 1.14 + Math.sin(progress * Math.PI) * 0.08;
      panX = Math.sin(progress * Math.PI * 2) * 28;
      panY = Math.cos(progress * Math.PI * 2) * 16;
      rotate = Math.sin(progress * Math.PI * 2) * 0.015;
    } else if (motion === 'neon_rain') {
      scale = 1.08 + progress * 0.14;
      panY = Math.sin(progress * Math.PI) * -14;
    } else if (motion === 'golden_glow') {
      scale = 1.06 + progress * 0.16;
      panX = (progress - 0.5) * 35;
    } else if (motion === 'retro_pulse') {
      scale = 1.1 + Math.sin(progress * Math.PI * 6) * 0.025;
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(width / 2 + panX, height / 2 + panY);
    if (rotate !== 0) ctx.rotate(rotate);
    ctx.scale(scale, scale);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  private drawMotionAtmosphere(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    motion: MotionEffectId,
    progress: number,
    frameIdx: number,
    particles: Array<{ x: number; y: number; size: number; speedX: number; speedY: number; alpha: number }>,
    defaultParticleColor: string
  ): void {
    if (motion === 'neon_rain') {
      // Cyberpunk tint + falling neon rain streaks
      const tint = ctx.createLinearGradient(0, 0, width, height);
      tint.addColorStop(0, 'rgba(6, 182, 212, 0.16)');
      tint.addColorStop(1, 'rgba(236, 72, 153, 0.2)');
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.lineWidth = 1.8;
      particles.forEach((p, idx) => {
        p.y += Math.abs(p.speedY) * 6 + 9;
        p.x -= 1.2;
        if (p.y > height) {
          p.y = -20;
          p.x = Math.random() * width;
        }
        if (p.x < 0) p.x = width;
        ctx.strokeStyle = idx % 2 === 0 ? 'rgba(6, 182, 212, 0.65)' : 'rgba(236, 72, 153, 0.55)';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 4, p.y + 18 + p.size * 3);
        ctx.stroke();
      });
      ctx.restore();
      return;
    }

    if (motion === 'golden_glow') {
      const sun = ctx.createRadialGradient(width * 0.78, height * 0.18, 12, width * 0.78, height * 0.18, width * 0.85);
      sun.addColorStop(0, 'rgba(251, 191, 36, 0.34)');
      sun.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, width, height);
    } else if (motion === 'retro_pulse') {
      const leak = ctx.createLinearGradient(0, 0, width, height);
      leak.addColorStop(0, `rgba(251, 146, 60, ${0.15 + 0.08 * Math.sin(progress * Math.PI * 4)})`);
      leak.addColorStop(1, 'rgba(139, 92, 246, 0.12)');
      ctx.fillStyle = leak;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.save();
    particles.forEach((p) => {
      p.x += p.speedX;
      p.y += p.speedY;
      if (p.y < 0) { p.y = height; p.x = Math.random() * width; }
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      ctx.fillStyle = motion === 'golden_glow' ? 'rgba(251, 191, 36, 0.78)' : defaultParticleColor;
      ctx.globalAlpha = p.alpha * (0.5 + 0.5 * Math.sin(frameIdx * 0.12));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  private async createSoundtrackStream(
    audioMood: string,
    durationSec: number,
    storyText?: string,
    voiceNarratorId?: VoiceNarratorId,
    enableVoiceover = false
  ): Promise<{ audioStream: MediaStream | null; audioContext: AudioContext | null }> {
    let audioStream: MediaStream | null = null;
    let audioContext: AudioContext | null = null;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioContext = new AudioCtx();
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
        }
        const destination = audioContext.createMediaStreamDestination();
        audioStream = destination.stream;

        const masterGain = audioContext.createGain();
        masterGain.gain.setValueAtTime(0.01, audioContext.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.28, audioContext.currentTime + 0.7);
        masterGain.gain.setValueAtTime(0.28, audioContext.currentTime + Math.max(1, durationSec - 0.8));
        masterGain.gain.linearRampToValueAtTime(0.001, audioContext.currentTime + durationSec);
        masterGain.connect(destination);

        const sub = audioContext.createOscillator();
        const subGain = audioContext.createGain();
        sub.type = audioMood === 'synthwave' ? 'sawtooth' : 'sine';
        sub.frequency.setValueAtTime(audioMood === 'suspense' ? 48 : 55, audioContext.currentTime);
        subGain.gain.setValueAtTime(0.2, audioContext.currentTime);
        sub.connect(subGain);
        subGain.connect(masterGain);
        sub.start();
        sub.stop(audioContext.currentTime + durationSec);

        const freqs = audioMood === 'synthwave'
          ? [110, 138.59, 164.81, 220]
          : audioMood === 'suspense'
          ? [73.42, 87.31, 110, 130.81]
          : [110, 130.81, 164.81, 196];

        freqs.forEach((freq, idx) => {
          if (!audioContext) return;
          const osc = audioContext.createOscillator();
          const oscGain = audioContext.createGain();
          const filter = audioContext.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(900 + idx * 250, audioContext.currentTime);

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, audioContext.currentTime);
          oscGain.gain.setValueAtTime(0.08, audioContext.currentTime);

          osc.connect(filter);
          filter.connect(oscGain);
          oscGain.connect(masterGain);
          osc.start();
          osc.stop(audioContext.currentTime + durationSec);
        });

        if (enableVoiceover && storyText) {
          voiceNarrator.synthesizeVocalAudio(
            audioContext,
            destination,
            storyText,
            voiceNarratorId || 'urdu_male',
            durationSec
          );
        }
      }
    } catch (e) {
      console.warn('[AIProcessor] Web Audio soundtrack initialization skipped:', e);
    }
    return { audioStream, audioContext };
  }

  private recordCanvasToVideo(params: {
    canvas: HTMLCanvasElement;
    totalFrames: number;
    drawFrame: (frameIdx: number, totalFrames: number) => void;
    audioStream: MediaStream | null;
    audioContext: AudioContext | null;
    fallbackUrl: string;
    onFrameProgress?: (frameIdx: number, totalFrames: number) => void;
  }): Promise<string> {
    const { canvas, totalFrames, drawFrame, audioStream, audioContext, fallbackUrl, onFrameProgress } = params;

    let videoStream: MediaStream | null = null;
    let combinedStream: MediaStream | null = null;
    try {
      videoStream = canvas.captureStream ? canvas.captureStream(30) : null;
      if (videoStream) {
        combinedStream = new MediaStream(videoStream.getVideoTracks());
        if (audioStream) {
          audioStream.getAudioTracks().forEach((t) => combinedStream?.addTrack(t));
        }
      }
    } catch (e) {
      console.warn('[AIProcessor] canvas.captureStream not supported:', e);
    }

    return new Promise<string>((resolve) => {
      const recordedChunks: Blob[] = [];
      let recorder: MediaRecorder | null = null;
      let selectedMime = 'video/webm';
      let currentFrame = 0;

      try {
        drawFrame(0, totalFrames);
      } catch (e) {
        console.warn('[AIProcessor] Initial frame draw warning:', e);
      }

      if (combinedStream && typeof MediaRecorder !== 'undefined') {
        const mimeCandidates = [
          'video/webm;codecs=vp8,opus',
          'video/webm;codecs=vp9,opus',
          'video/webm;codecs=vp8',
          'video/webm',
          'video/mp4',
        ];
        const supportedMime = mimeCandidates.find((m) => {
          try {
            return MediaRecorder.isTypeSupported(m);
          } catch {
            return false;
          }
        }) || '';

        const tryInitRecorder = (streamToRecord: MediaStream, mime: string) =>
          mime
            ? new MediaRecorder(streamToRecord, { mimeType: mime, videoBitsPerSecond: 2500000 })
            : new MediaRecorder(streamToRecord);

        try {
          recorder = tryInitRecorder(combinedStream, supportedMime);
          selectedMime = recorder.mimeType || supportedMime || 'video/webm';
        } catch {
          if (videoStream) {
            try {
              recorder = tryInitRecorder(videoStream, '');
              selectedMime = recorder.mimeType || 'video/webm';
            } catch {
              recorder = null;
            }
          }
        }

        if (recorder) {
          recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) recordedChunks.push(e.data);
          };
          recorder.onstop = () => {
            if (audioContext) {
              audioContext.close().catch(() => {});
            }
            const blobType = recordedChunks[0]?.type || selectedMime || 'video/webm';
            const blob = new Blob(recordedChunks, { type: blobType });
            if (blob.size > 500) {
              resolve(URL.createObjectURL(blob));
            } else {
              try {
                resolve(canvas.toDataURL('image/jpeg', 0.92));
              } catch {
                resolve(fallbackUrl);
              }
            }
          };
          try {
            recorder.start(100);
          } catch {
            recorder = null;
          }
        }
      }

      const intervalId = window.setInterval(() => {
        try {
          drawFrame(currentFrame, totalFrames);
        } catch (frameErr) {
          console.warn('[AIProcessor] Frame render warning:', frameErr);
        }

        currentFrame++;
        if (onFrameProgress && currentFrame % 12 === 0) {
          onFrameProgress(currentFrame, totalFrames);
        }

        if (currentFrame >= totalFrames) {
          window.clearInterval(intervalId);
          if (recorder && recorder.state !== 'inactive') {
            try {
              recorder.stop();
            } catch {
              if (audioContext) audioContext.close().catch(() => {});
              resolve(fallbackUrl);
            }
          } else {
            if (audioContext) audioContext.close().catch(() => {});
            try {
              resolve(canvas.toDataURL('image/jpeg', 0.95));
            } catch {
              resolve(fallbackUrl);
            }
          }
        }
      }, 33);
    });
  }

  // Client-Side Photo-to-Video Motion Animator
  async generateClientImageToVideo(
    options: AIProcessOptions,
    onProgress?: ProcessingProgressCallback
  ): Promise<string> {
    const {
      imageUrl,
      motionEffect = 'zoom_in',
      audioMood = 'epic',
      aspectRatio = '9:16',
      captionText,
    } = options;

    if (onProgress) onProgress('Preparing your photo for animation...', 20);

    const { width, height } = this.getCanvasDimensions(aspectRatio);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return imageUrl;

    const photo = await this.loadImageSafe(imageUrl, 4000);
    if (onProgress) onProgress('Adding motion & background music...', 45);

    const durationSec = 4;
    const totalFrames = 120;
    const { audioStream, audioContext } = await this.createSoundtrackStream(audioMood, durationSec);

    const particles = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 3 + 1.2,
      speedX: (Math.random() - 0.5) * 1.4,
      speedY: -Math.random() * 1.8 - 0.5,
      alpha: Math.random() * 0.7 + 0.3,
    }));

    return await this.recordCanvasToVideo({
      canvas,
      totalFrames,
      audioStream,
      audioContext,
      fallbackUrl: imageUrl,
      onFrameProgress: (frame, total) => {
        if (onProgress) {
          onProgress(
            `Animating your video (${Math.round((frame / total) * 100)}%)...`,
            50 + Math.round((frame / total) * 45)
          );
        }
      },
      drawFrame: (frameIdx, total) => {
        const progress = frameIdx / total;
        ctx.fillStyle = '#070A12';
        ctx.fillRect(0, 0, width, height);

        if (photo) {
          this.drawCoverMotionImage(ctx, photo, width, height, motionEffect, progress, 1);
        }

        // Subtle atmospheric vignette
        const vig = ctx.createRadialGradient(width / 2, height / 2, width * 0.25, width / 2, height / 2, width * 0.9);
        vig.addColorStop(0, 'rgba(0,0,0,0)');
        vig.addColorStop(1, 'rgba(0,0,0,0.48)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, width, height);

        this.drawMotionAtmosphere(
          ctx,
          width,
          height,
          motionEffect,
          progress,
          frameIdx,
          particles,
          'rgba(129, 140, 248, 0.7)'
        );

        const cleanCap = captionText?.trim();
        if (cleanCap) {
          ctx.save();
          const boxW = width * 0.84;
          const boxH = 72;
          const boxX = (width - boxW) / 2;
          const boxY = height - boxH - 64;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
          ctx.strokeStyle = 'rgba(129, 140, 248, 0.8)';
          ctx.lineWidth = 2;
          drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 16);
          ctx.fill();
          ctx.stroke();

          ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          const display = cleanCap.length > 48 ? `${cleanCap.slice(0, 45)}...` : cleanCap;
          ctx.fillText(display, width / 2, boxY + boxH / 2);
          ctx.restore();
        }
      },
    });
  }

  // High-fidelity Client-Side Story-to-Video Synthesizer (Supports Multi-Scene Editable Storyboard)
  async generateClientStoryVideo(
    options: AIProcessOptions,
    onProgress?: ProcessingProgressCallback
  ): Promise<string> {
    const {
      storyScript,
      userPrompt,
      videoStyle = 'cinematic',
      audioMood = 'epic',
      aspectRatio = '9:16',
      storyScenes,
    } = options;
    const rawStory = (storyScript || userPrompt || 'A hero embarks on a journey across uncharted lands').trim();
    const isUrduStory = /[\u0600-\u06FF]/.test(rawStory) || options.storyLanguage === 'ur';

    if (onProgress) onProgress(isUrduStory ? 'آپ کی کہانی کے مناظر تیار ہو رہے ہیں...' : 'Creating visual scenes from your story...', 20);

    // Build scene timeline from editable storyboard or auto-split script
    const resolvedScenes: StoryScene[] =
      storyScenes && storyScenes.length > 0
        ? storyScenes.filter((s) => s.caption.trim().length > 0)
        : (() => {
            const sentences = rawStory
              .split(/[.!?۔\n]+/)
              .map((s) => s.trim())
              .filter((s) => s.length > 2);
            const captions =
              sentences.length >= 3
                ? [sentences[0], sentences[Math.floor(sentences.length / 2)], sentences[sentences.length - 1]]
                : sentences.length === 2
                ? [sentences[0], sentences[1], `${sentences[0]} ✨`]
                : isUrduStory
                ? [rawStory, 'ایک طلسماتی اور سحر انگیز موڑ سامنے آتا ہے...', 'اور یہ یادگار داستان تاریخ کا حصہ بن گئی۔']
                : [rawStory, 'A cinematic revelation unfolds in the twilight...', 'The tale echoes through time.'];
            const defaultMotions: MotionEffectId[] = ['zoom_in', 'cinematic_pan', 'parallax_3d'];
            return captions.map((cap, idx) => ({
              id: `scene_${idx + 1}`,
              caption: cap,
              durationSec: 2,
              motion: defaultMotions[idx % defaultMotions.length],
            }));
          })();

    const activeScenes = resolvedScenes.length > 0
      ? resolvedScenes
      : [{ id: 'scene_1', caption: rawStory, durationSec: 4, motion: 'zoom_in' as MotionEffectId }];

    const { width, height } = this.getCanvasDimensions(aspectRatio);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return options.imageUrl || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=900&auto=format&fit=crop&q=80';
    }

    const rawDurationSec = activeScenes.reduce((acc, s) => acc + Math.max(1, Math.min(5, s.durationSec)), 0);
    // Keep client render snappy (4s to 9s total)
    const durationSec = Math.max(4, Math.min(9, rawDurationSec));
    const totalFrames = Math.round(durationSec * 24);

    if (onProgress) onProgress('Adding background music & voice...', 40);

    const narrationText = activeScenes.map((s) => s.caption).join('. ');
    const { audioStream, audioContext } = await this.createSoundtrackStream(
      audioMood,
      durationSec,
      narrationText,
      options.voiceNarratorId,
      options.enableVoiceover !== false
    );

    if (onProgress) onProgress('Creating video scenes & captions...', 60);

    const styleThemes: Record<string, { bg1: string; bg2: string; accent: string; particle: string }> = {
      cinematic: { bg1: '#070A12', bg2: '#1B1429', accent: '#F59E0B', particle: 'rgba(245,158,11,0.65)' },
      cyberpunk: { bg1: '#050515', bg2: '#230735', accent: '#06B6D4', particle: 'rgba(6,182,212,0.85)' },
      anime: { bg1: '#0B0F2A', bg2: '#2A1B4E', accent: '#EC4899', particle: 'rgba(236,72,153,0.75)' },
      '3d': { bg1: '#0F172A', bg2: '#1E1B4B', accent: '#8B5CF6', particle: 'rgba(139,92,246,0.75)' },
      fantasy: { bg1: '#041315', bg2: '#0D2D2A', accent: '#10B981', particle: 'rgba(16,185,129,0.75)' },
      vintage: { bg1: '#1A0E08', bg2: '#351C12', accent: '#FB923C', particle: 'rgba(251,146,60,0.65)' },
    };
    const theme = styleThemes[videoStyle] || styleThemes.cinematic;

    const sampleUrls = [
      'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900&auto=format&fit=crop&q=80',
    ];

    const sceneImageUrls = activeScenes.map(
      (scene, idx) => scene.customImageUrl || sampleUrls[idx % sampleUrls.length]
    );
    const loadedSceneImgs = await Promise.all(sceneImageUrls.map((u) => this.loadImageSafe(u, 2500)));

    const particles = Array.from({ length: 45 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 3.5 + 1.2,
      speedX: (Math.random() - 0.5) * 1.6,
      speedY: -Math.random() * 2.2 - 0.6,
      alpha: Math.random() * 0.7 + 0.3,
    }));

    // Precompute normalized cumulative weights per scene
    const totalWeight = activeScenes.reduce((acc, s) => acc + Math.max(1, s.durationSec), 0);
    const sceneRanges: Array<{ start: number; end: number }> = [];
    let cursor = 0;
    for (const s of activeScenes) {
      const span = Math.max(1, s.durationSec) / totalWeight;
      sceneRanges.push({ start: cursor, end: cursor + span });
      cursor += span;
    }

    const resolveSceneAt = (progress: number) => {
      for (let i = 0; i < sceneRanges.length; i++) {
        if (progress <= sceneRanges[i].end || i === sceneRanges.length - 1) {
          const span = Math.max(0.001, sceneRanges[i].end - sceneRanges[i].start);
          return { idx: i, localProgress: Math.min(1, Math.max(0, (progress - sceneRanges[i].start) / span)) };
        }
      }
      return { idx: 0, localProgress: 0 };
    };

    return await this.recordCanvasToVideo({
      canvas,
      totalFrames,
      audioStream,
      audioContext,
      fallbackUrl: options.imageUrl || sampleUrls[0],
      onFrameProgress: (frame, total) => {
        if (onProgress) {
          const { idx } = resolveSceneAt(frame / total);
          onProgress(
            isUrduStory
              ? `منظر ${idx + 1}/${activeScenes.length} تیار ہو رہا ہے (${Math.round((frame / total) * 100)}%)...`
              : `Rendering scene ${idx + 1}/${activeScenes.length} (${Math.round((frame / total) * 100)}%)...`,
            60 + Math.round((frame / total) * 35)
          );
        }
      },
      drawFrame: (frameIdx, total) => {
        const progress = frameIdx / total;
        const { idx: currentSceneIdx, localProgress: sceneProgress } = resolveSceneAt(progress);
        const currentScene = activeScenes[currentSceneIdx];
        const currentCaption = currentScene.caption;

        // 1. Animated Sky / Background Gradient
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, theme.bg1);
        grad.addColorStop(1, theme.bg2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // 1b. Procedural Atmospheric Glow & Silhouettes
        ctx.save();
        const orbX = width * (0.3 + 0.4 * progress);
        const orbY = height * (0.32 + 0.08 * Math.sin(progress * Math.PI));
        const orbGrad = ctx.createRadialGradient(orbX, orbY, 10, orbX, orbY, width * 0.55);
        orbGrad.addColorStop(0, theme.particle);
        orbGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = orbGrad;
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += width / 8) {
          const ridgeY = height * 0.68 + Math.sin(x * 0.012 + progress * 4) * 35 + Math.cos(x * 0.025) * 20;
          ctx.lineTo(x, ridgeY);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // 2. Draw scene image with per-scene motion
        const activeImg = loadedSceneImgs[currentSceneIdx] || loadedSceneImgs.find(Boolean) || null;
        if (activeImg) {
          this.drawCoverMotionImage(ctx, activeImg, width, height, currentScene.motion, sceneProgress, 0.78);
        }

        // 3. Vignette
        const radGrad = ctx.createRadialGradient(width / 2, height / 2, width * 0.25, width / 2, height / 2, width * 0.85);
        radGrad.addColorStop(0, 'rgba(0,0,0,0)');
        radGrad.addColorStop(1, 'rgba(0,0,0,0.82)');
        ctx.fillStyle = radGrad;
        ctx.fillRect(0, 0, width, height);

        // 4. Per-scene particles / atmosphere
        this.drawMotionAtmosphere(ctx, width, height, currentScene.motion, sceneProgress, frameIdx, particles, theme.particle);

        // 5. Cinematic Letterbox bars
        const letterboxH = height * 0.08;
        ctx.fillStyle = '#020617';
        ctx.fillRect(0, 0, width, letterboxH);
        ctx.fillRect(0, height - letterboxH, width, letterboxH);

        // Top Header + Scene Counter
        const isUrduCaption = /[\u0600-\u06FF]/.test(currentCaption) || isUrduStory;
        ctx.save();
        ctx.font = isUrduCaption
          ? 'bold 18px "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Urdu Typesetting", serif'
          : 'bold 18px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.textAlign = 'center';
        const headerLabel = isUrduCaption
          ? `SNAPSTUDIO AI ✦ منظر ${currentSceneIdx + 1}/${activeScenes.length}`
          : `SNAPSTUDIO AI ✦ SCENE ${currentSceneIdx + 1}/${activeScenes.length}`;
        ctx.fillText(headerLabel, width / 2, letterboxH * 0.65);
        ctx.restore();

        // 6. Subtitle Box
        ctx.save();
        const boxY = height - letterboxH - 120;
        const boxH = 88;
        const boxW = width * 0.88;
        const boxX = (width - boxW) / 2;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.strokeStyle = theme.accent;
        ctx.lineWidth = 2.5;
        drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 16);
        ctx.fill();
        ctx.stroke();

        ctx.font = isUrduCaption
          ? 'bold 21px "Noto Nastaliq Urdu", "Jameel Noori Nastaleeq", "Urdu Typesetting", "Arial", serif'
          : 'bold 22px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = isUrduCaption ? 'rtl' : 'ltr';

        const displayCap = currentCaption.length > 54 ? currentCaption.substring(0, 51) + '...' : currentCaption;
        ctx.fillText(displayCap, width / 2, boxY + boxH / 2);
        ctx.restore();
      },
    });
  }

  // HTML5 Canvas Background Compositing
  private async compositeCutoutOntoBackground(cutoutUrl: string, bgOption: BgOption): Promise<string> {
    return new Promise((resolve) => {
      const cutoutImg = new Image();
      cutoutImg.crossOrigin = 'anonymous';

      cutoutImg.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(cutoutUrl);
          return;
        }

        canvas.width = cutoutImg.naturalWidth || 1080;
        canvas.height = cutoutImg.naturalHeight || 1350;

        const drawCutout = () => {
          ctx.save();
          ctx.filter = 'drop-shadow(0px 15px 25px rgba(0,0,0,0.45))';
          ctx.drawImage(cutoutImg, 0, 0, canvas.width, canvas.height);
          ctx.restore();
          try {
            resolve(canvas.toDataURL('image/jpeg', 0.95));
          } catch {
            resolve(cutoutUrl);
          }
        };

        if (bgOption.type === 'color') {
          if (bgOption.value.startsWith('linear-gradient')) {
            const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
            grad.addColorStop(0, '#6366F1');
            grad.addColorStop(1, '#EC4899');
            ctx.fillStyle = grad;
          } else {
            ctx.fillStyle = bgOption.value;
          }
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          drawCutout();
        } else if (bgOption.type === 'image') {
          const bgImg = new Image();
          bgImg.crossOrigin = 'anonymous';
          bgImg.onload = () => {
            ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
            drawCutout();
          };
          bgImg.onerror = () => {
            ctx.fillStyle = '#0F172A';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            drawCutout();
          };
          bgImg.src = bgOption.value;
        } else {
          drawCutout();
        }
      };

      cutoutImg.onerror = () => {
        resolve(cutoutUrl);
      };

      cutoutImg.src = cutoutUrl;
    });
  }

  // Fallback Simulation Stages
  private async runFallbackStages(
    options: AIProcessOptions,
    stages: string[]
  ): Promise<string> {
    const { onProgress, toolId } = options;

    if (toolId === 'story_to_video') {
      return await this.generateClientStoryVideo(options, onProgress);
    }

    if (toolId === 'image_to_video') {
      return await this.generateClientImageToVideo(options, onProgress);
    }

    for (let i = 0; i < stages.length; i++) {
      const progressPercent = Math.round(((i + 1) / stages.length) * 100);
      if (onProgress) {
        onProgress(stages[i], progressPercent);
      }
      await new Promise(resolve => setTimeout(resolve, 380));
    }

    if (toolId === 'auto_captions') {
      return options.captionText || 'Create Viral Content with AI 🚀';
    }

    return await this.renderProcessedCanvas(options);
  }

  // Client-side visual rendering fallback
  private async renderProcessedCanvas(options: AIProcessOptions): Promise<string> {
    const { toolId, imageUrl, filterId, bgOption, maskDataUrl } = options;

    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(imageUrl);
          return;
        }

        canvas.width = img.naturalWidth || 1080;
        canvas.height = img.naturalHeight || 1350;

        if (toolId === 'bg_remover' && bgOption) {
          if (bgOption.type === 'color') {
            if (bgOption.value.startsWith('linear-gradient')) {
              const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
              grad.addColorStop(0, '#6366F1');
              grad.addColorStop(1, '#EC4899');
              ctx.fillStyle = grad;
            } else {
              ctx.fillStyle = bgOption.value;
            }
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          } else if (bgOption.type === 'transparent') {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
          }

          // Cutout vignette simulation so the replacement background is clearly visible
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(canvas.width / 2, canvas.height * 0.52, canvas.width * 0.44, canvas.height * 0.46, 0, 0, Math.PI * 2);
          ctx.clip();
          ctx.filter = 'drop-shadow(0px 20px 30px rgba(0,0,0,0.5))';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          ctx.restore();
        } else if (toolId === 'object_eraser' && maskDataUrl) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          ctx.save();
          ctx.filter = 'blur(14px) brightness(1.05)';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          ctx.restore();
        } else if (toolId === 'styles' && filterId) {
          const filter = PRESET_FILTERS.find(f => f.id === filterId);
          ctx.save();
          ctx.filter = filter?.cssFilter || 'contrast(120%) saturate(130%)';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          ctx.restore();
        } else if (toolId === 'enhance') {
          ctx.save();
          ctx.filter = 'contrast(120%) brightness(104%) saturate(115%)';
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          ctx.restore();
        } else if (toolId === 'magic_prompt') {
          const promptLower = (options.userPrompt || '').toLowerCase();
          ctx.save();
          if (promptLower.includes('cyberpunk') || promptLower.includes('neon')) {
            ctx.filter = 'contrast(135%) saturate(175%) hue-rotate(295deg) brightness(105%)';
          } else if (promptLower.includes('suit') || promptLower.includes('linkedin') || promptLower.includes('professional') || promptLower.includes('formal')) {
            ctx.filter = 'contrast(115%) brightness(103%) saturate(108%)';
          } else if (promptLower.includes('pixar') || promptLower.includes('cartoon') || promptLower.includes('3d') || promptLower.includes('animation')) {
            ctx.filter = 'saturate(165%) contrast(120%) brightness(108%)';
          } else if (promptLower.includes('vintage') || promptLower.includes('90s') || promptLower.includes('film') || promptLower.includes('retro')) {
            ctx.filter = 'sepia(30%) contrast(115%) saturate(120%) brightness(98%)';
          } else if (promptLower.includes('sunset') || promptLower.includes('beach') || promptLower.includes('dubai')) {
            ctx.filter = 'contrast(122%) saturate(145%) sepia(18%) brightness(106%)';
          } else {
            ctx.filter = 'contrast(120%) brightness(105%) saturate(125%)';
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          ctx.restore();
        } else {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        }

        try {
          const finalDataUrl = canvas.toDataURL('image/jpeg', 0.95);
          resolve(finalDataUrl);
        } catch {
          resolve(imageUrl);
        }
      };

      img.onerror = () => {
        resolve(imageUrl);
      };

      img.src = imageUrl;
    });
  }
}

export const aiProcessor = new AIProcessorService();
