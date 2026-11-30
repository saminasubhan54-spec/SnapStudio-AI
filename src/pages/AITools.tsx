import React, { useState } from 'react';
import {
  Wand2,
  Layers,
  Eraser,
  Palette,
  Type,
  Activity,
  Music,
  Crop,
  ArrowRight,
  Video,
  Camera,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { Header } from '../components/Header';
import { MediaPickerModal } from '../components/MediaPickerModal';
import { useApp } from '../context/AppContext';
import type { AIToolId, MediaType, AspectRatio } from '../types';

interface AIToolsProps {
  onNavigateToEditor: (toolId?: AIToolId) => void;
}

interface ToolCategoryItem {
  id: AIToolId;
  name: string;
  tagline: string;
  description: string;
  icon: React.ElementType;
  badge?: string;
  isVideo?: boolean;
}

const VIDEO_TOOLS: ToolCategoryItem[] = [
  {
    id: 'auto_captions',
    name: 'Auto Captions & Subtitles',
    tagline: 'Animated TikTok & Reels Captions',
    description: 'Auto-transcribe speech and generate punchy, animated highlighted subtitles.',
    icon: Type,
    badge: 'Trending',
    isVideo: true,
  },
  {
    id: 'beat_sync',
    name: 'Add Music & Beat Sync',
    tagline: 'Soundtracks, Beats & Sound FX',
    description: 'Add emotional piano, phonk beats, lo-fi, or import any custom song with volume control.',
    icon: Music,
    badge: 'Popular',
    isVideo: true,
  },
  {
    id: 'trim_crop',
    name: 'Trim, Split & Ratio Format',
    tagline: 'TikTok 9:16, IG 4:5, YouTube 16:9',
    description: 'Crop and reframe your video to fit any social media dimension cleanly without black bars.',
    icon: Crop,
    isVideo: true,
  },
  {
    id: 'stabilize',
    name: 'Video Stabilizer',
    tagline: 'Smooth Shaky Camera Footage',
    description: 'Reduce unwanted handheld jitter and stabilize dynamic action or vlog clips.',
    icon: Activity,
    isVideo: true,
  },
  {
    id: 'styles',
    name: 'Cinematic Filters & LUTs',
    tagline: 'Teal & Orange, VHS, Cyberpunk',
    description: 'Apply professional movie color grades, retro film grain, and high-contrast styling.',
    icon: Palette,
    badge: '4K LUTs',
    isVideo: true,
  },
];

const PHOTO_TOOLS: ToolCategoryItem[] = [
  {
    id: 'enhance',
    name: '4K Quality Enhancer',
    tagline: 'Instant Detail & Sharpness Boost',
    description: 'Unblur facial features, sharpen soft edges, and upscale portraits to crystal-clear 4K.',
    icon: Wand2,
    badge: '4K Ultra',
  },
  {
    id: 'bg_remover',
    name: 'Cutout & Remove Background',
    tagline: 'Precise Subject Extraction',
    description: 'Instant subject cutout with transparent background, solid studio colors, or custom scene backdrop.',
    icon: Layers,
    badge: '1-Tap',
  },
  {
    id: 'object_eraser',
    name: 'Magic Object Eraser',
    tagline: 'Brush to Erase Unwanted Clutter',
    description: 'Brush over photobombers, text watermarks, or power lines to blend them away seamlessly.',
    icon: Eraser,
  },
  {
    id: 'magic_prompt',
    name: 'Studio Style Painter',
    tagline: 'Creative Lighting & Scene Overhaul',
    description: 'Transform portraits with golden hour sunlight, neon cyberpunk glow, or luxury aesthetic.',
    icon: Sparkles,
  },
];

export const AITools: React.FC<AIToolsProps> = ({ onNavigateToEditor }) => {
  const { setActiveMedia } = useApp();
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [selectedTool, setSelectedTool] = useState<AIToolId>('enhance');
  const [mediaPickerType, setMediaPickerType] = useState<'photo' | 'video' | 'all'>('video');

  const handleLaunchTool = (toolId: AIToolId, isVideo?: boolean) => {
    setSelectedTool(toolId);
    setMediaPickerType(isVideo ? 'video' : 'photo');
    setIsMediaPickerOpen(true);
  };

  const handleMediaSelected = (media: {
    url: string;
    originalUrl: string;
    type: MediaType;
    aspectRatio: AspectRatio;
    filename: string;
  }) => {
    setActiveMedia({
      url: media.url,
      originalUrl: media.originalUrl,
      type: media.type,
      aspectRatio: media.aspectRatio,
      filename: media.filename,
      appliedTool: selectedTool,
    });
    onNavigateToEditor(selectedTool);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0e0f13] text-slate-100 pb-28 font-sans">
      <Header />

      <main className="flex-1 px-4 pt-4 max-w-lg mx-auto w-full space-y-6">
        <div>
          <div className="flex items-center gap-2">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <h1 className="text-xl font-black text-white tracking-tight">Studio Tools</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Professional video &amp; photo editing tools built for creators
          </p>
        </div>

        {/* VIDEO EDITING TOOLS */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Video className="w-4 h-4 text-cyan-400" />
            <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Video Editing Suite
            </h2>
          </div>

          <div className="space-y-2.5">
            {VIDEO_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <div
                  key={tool.id}
                  onClick={() => handleLaunchTool(tool.id, tool.isVideo)}
                  className="p-3.5 rounded-2xl bg-[#181920] border border-slate-800 hover:border-cyan-500/60 hover:bg-slate-800/60 cursor-pointer transition-all shadow-md flex items-center justify-between group active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3.5 flex-1 pr-3">
                    <div className="w-11 h-11 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 group-hover:bg-cyan-500 group-hover:text-slate-950 flex items-center justify-center shrink-0 transition-colors shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                          {tool.name}
                        </h3>
                        {tool.badge && (
                          <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shrink-0">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                        {tool.description}
                      </p>
                    </div>
                  </div>

                  <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 text-slate-400 group-hover:text-slate-950 group-hover:bg-cyan-400 group-hover:border-cyan-400 flex items-center justify-center shrink-0 transition-all">
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* PHOTO EDITING TOOLS */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Camera className="w-4 h-4 text-emerald-400" />
            <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Photo &amp; Graphic Tools
            </h2>
          </div>

          <div className="space-y-2.5">
            {PHOTO_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <div
                  key={tool.id}
                  onClick={() => handleLaunchTool(tool.id, false)}
                  className="p-3.5 rounded-2xl bg-[#181920] border border-slate-800 hover:border-emerald-500/60 hover:bg-slate-800/60 cursor-pointer transition-all shadow-md flex items-center justify-between group active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3.5 flex-1 pr-3">
                    <div className="w-11 h-11 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-slate-950 flex items-center justify-center shrink-0 transition-colors shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors truncate">
                          {tool.name}
                        </h3>
                        {tool.badge && (
                          <span className="px-2 py-0.5 rounded text-[9px] font-extrabold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                        {tool.description}
                      </p>
                    </div>
                  </div>

                  <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 text-slate-400 group-hover:text-slate-950 group-hover:bg-emerald-400 group-hover:border-emerald-400 flex items-center justify-center shrink-0 transition-all">
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onMediaSelected={handleMediaSelected}
        targetType={mediaPickerType}
      />
    </div>
  );
};
