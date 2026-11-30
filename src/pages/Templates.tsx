import React, { useState } from 'react';
import {
  Flame,
  Play,
  Music,
  Zap,
  Search,
  Sparkles,
} from 'lucide-react';
import { Header } from '../components/Header';
import { useApp } from '../context/AppContext';
import type { AIToolId, AspectRatio } from '../types';

interface TemplatesProps {
  onNavigateToEditor: (toolId?: AIToolId) => void;
}

export interface TemplateItem {
  id: string;
  title: string;
  category: 'Trending' | 'Reels' | 'Velocity' | 'Aesthetic' | 'Lyrics' | 'Cinematic';
  videoUrl: string;
  thumbnailUrl: string;
  musicTrack: string;
  author: string;
  usesCount: string;
  aspectRatio: AspectRatio;
  appliedTool: AIToolId;
  duration: string;
  description: string;
}

export const CAPCUT_TEMPLATES: TemplateItem[] = [
  // 1. VELOCITY CATEGORY
  {
    id: 'tmpl_velocity_tokyo',
    title: 'Neon Velocity Flash ⚡',
    category: 'Velocity',
    videoUrl: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1514565131-fce0801e5785?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Midnight Tokyo Phonk (130 BPM)',
    author: '@CapCutCreator',
    usesCount: '2.4M',
    aspectRatio: '9:16',
    appliedTool: 'beat_sync',
    duration: '00:15',
    description: 'Smooth slow-mo curve into rapid velocity cuts on the kick beat.',
  },
  {
    id: 'tmpl_velocity_drill',
    title: 'UK Drill Rapid Strobe Cuts 🌪️',
    category: 'Velocity',
    videoUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Sliding 808 Drill Anthem',
    author: '@VelocityKing',
    usesCount: '1.9M',
    aspectRatio: '9:16',
    appliedTool: 'beat_sync',
    duration: '00:12',
    description: 'Ultra fast rhythmic cutting with flash white strobes and bounce.',
  },
  {
    id: 'tmpl_velocity_phonk',
    title: 'Drift Phonk Bass Snap 🏎️',
    category: 'Velocity',
    videoUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Kordhell Murder in My Mind',
    author: '@CarEditsPro',
    usesCount: '3.8M',
    aspectRatio: '9:16',
    appliedTool: 'beat_sync',
    duration: '00:14',
    description: 'Speed ramp acceleration synchronized to cowbell phonk beats.',
  },
  {
    id: 'tmpl_velocity_kpop',
    title: 'K-Pop Dance Sync Freeze 💃',
    category: 'Velocity',
    videoUrl: 'https://images.unsplash.com/photo-1547153760-18fc86324498?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1547153760-18fc86324498?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Pink Venom Dance Break Remix',
    author: '@DanceSyncs',
    usesCount: '2.1M',
    aspectRatio: '9:16',
    appliedTool: 'beat_sync',
    duration: '00:11',
    description: 'Micro freeze-frames on snare hits with optical glow flash.',
  },

  // 2. CINEMATIC CATEGORY
  {
    id: 'tmpl_cinematic_travel',
    title: 'Cinematic Travel Montage 🌄',
    category: 'Cinematic',
    videoUrl: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Inspiring Ambient Horizon',
    author: '@VlogMaster',
    usesCount: '1.8M',
    aspectRatio: '9:16',
    appliedTool: 'styles',
    duration: '00:22',
    description: 'Teal & Orange film grade with letterbox cinematic crop.',
  },
  {
    id: 'tmpl_cinematic_moody',
    title: 'Dark Moody Film Tone 🎬',
    category: 'Cinematic',
    videoUrl: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Hans Zimmer Inspired Strings',
    author: '@CinemaStudio',
    usesCount: '1.2M',
    aspectRatio: '9:16',
    appliedTool: 'styles',
    duration: '00:20',
    description: 'Deep shadows, desaturated greens, and rich blockbuster film grain.',
  },
  {
    id: 'tmpl_cinematic_drone',
    title: '4K Drone Aerial Horizon 🚁',
    category: 'Cinematic',
    videoUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Epic Cinematic Build-up',
    author: '@AerialShooter',
    usesCount: '890K',
    aspectRatio: '9:16',
    appliedTool: 'enhance',
    duration: '00:25',
    description: 'Ultra high-def landscape reveal with smooth slow-mo glide.',
  },
  {
    id: 'tmpl_cinematic_anamorphic',
    title: 'Golden Hour Anamorphic Flare 🌅',
    category: 'Cinematic',
    videoUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Sunset Symphony Acoustic',
    author: '@GoldenHourFilm',
    usesCount: '1.5M',
    aspectRatio: '9:16',
    appliedTool: 'styles',
    duration: '00:16',
    description: 'Soft horizontal lens streaks with golden sunlight bleed.',
  },

  // 3. AESTHETIC CATEGORY
  {
    id: 'tmpl_aesthetic_vibe',
    title: '35mm Film Grain & VHS 📼',
    category: 'Aesthetic',
    videoUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Lo-Fi Chill Sunset',
    author: '@RetroVibes',
    usesCount: '3.1M',
    aspectRatio: '9:16',
    appliedTool: 'styles',
    duration: '00:18',
    description: 'Warm nostalgic retro film tones with dust, grain, and date stamp.',
  },
  {
    id: 'tmpl_aesthetic_vintage',
    title: '90s Polaroid Flash Memory 📸',
    category: 'Aesthetic',
    videoUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Nostalgic Cassette Tape',
    author: '@VintageArchives',
    usesCount: '2.6M',
    aspectRatio: '9:16',
    appliedTool: 'styles',
    duration: '00:15',
    description: 'Square Polaroid frame transition with vintage flash exposure.',
  },
  {
    id: 'tmpl_aesthetic_pastel',
    title: 'Dreamy Pastel Sunset Glow 🌸',
    category: 'Aesthetic',
    videoUrl: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Soft Piano Cloud Dreams',
    author: '@DreamyEdits',
    usesCount: '1.4M',
    aspectRatio: '9:16',
    appliedTool: 'styles',
    duration: '00:17',
    description: 'Cotton candy pink and lavender tones with gentle light glow.',
  },
  {
    id: 'tmpl_aesthetic_cozy',
    title: 'Warm Cozy Coffeehouse Lofi ☕',
    category: 'Aesthetic',
    videoUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Rainy Day Cafe Beats',
    author: '@CozyAesthetics',
    usesCount: '1.1M',
    aspectRatio: '9:16',
    appliedTool: 'styles',
    duration: '00:20',
    description: 'Sepia warm tones with ambient rain sound and soft zoom.',
  },

  // 4. LYRICS CATEGORY
  {
    id: 'tmpl_lyrics_pop',
    title: 'Dynamic Lyrics & Pop Captions 💬',
    category: 'Lyrics',
    videoUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Upbeat Pop Acoustic',
    author: '@SubtitleKing',
    usesCount: '950K',
    aspectRatio: '9:16',
    appliedTool: 'auto_captions',
    duration: '00:12',
    description: 'Bouncing kinetic captions with yellow keyword pop highlighting.',
  },
  {
    id: 'tmpl_lyrics_neon',
    title: 'Neon Karaoke Glow Lyrics 🎤',
    category: 'Lyrics',
    videoUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Synthwave Night Driver',
    author: '@KaraokeVibes',
    usesCount: '1.7M',
    aspectRatio: '9:16',
    appliedTool: 'auto_captions',
    duration: '00:16',
    description: 'Word-by-word electric cyan & magenta karaoke subtitle trail.',
  },
  {
    id: 'tmpl_lyrics_minimal',
    title: 'Minimal Kinetic Typography ✍️',
    category: 'Lyrics',
    videoUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Spoken Word Acoustic Chords',
    author: '@TextMotionPro',
    usesCount: '820K',
    aspectRatio: '9:16',
    appliedTool: 'auto_captions',
    duration: '00:14',
    description: 'Clean Helvetica Neue black-and-white smooth sliding typography.',
  },
  {
    id: 'tmpl_lyrics_emotional',
    title: 'Emotional Slow Reverb Subtitles 🖤',
    category: 'Lyrics',
    videoUrl: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Slowed + Reverb Sad Melodies',
    author: '@DeepQuotes',
    usesCount: '2.8M',
    aspectRatio: '9:16',
    appliedTool: 'auto_captions',
    duration: '00:21',
    description: 'Fade-in typewriter captions with subtle lens blur background.',
  },

  // 5. TRENDING CATEGORY
  {
    id: 'tmpl_beat_drop_cut',
    title: 'Hard Beat Drop Multi-Clip 💥',
    category: 'Trending',
    videoUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Bass Boosted Club Rush',
    author: '@EditGod',
    usesCount: '4.5M',
    aspectRatio: '9:16',
    appliedTool: 'beat_sync',
    duration: '00:14',
    description: 'Fast synchronized transitions right on the bass drop.',
  },
  {
    id: 'tmpl_trending_glitch',
    title: 'Cyberpunk Glitch & RGB Shift ⚡',
    category: 'Trending',
    videoUrl: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Cyber Rave 2077 Heavy Beat',
    author: '@CyberCuts',
    usesCount: '3.3M',
    aspectRatio: '9:16',
    appliedTool: 'styles',
    duration: '00:13',
    description: 'Futuristic digital artifact glitching with chromatic aberration.',
  },
  {
    id: 'tmpl_trending_shake',
    title: 'Viral 3D Zoom & Camera Shake 🪩',
    category: 'Trending',
    videoUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'TikTok Viral EDM Remix',
    author: '@TrendMaster',
    usesCount: '5.2M',
    aspectRatio: '9:16',
    appliedTool: 'beat_sync',
    duration: '00:15',
    description: 'Inward parabolic 3D zoom with dynamic directional camera shake.',
  },
  {
    id: 'tmpl_trending_glow',
    title: 'AI Anime Glow Transition ✨',
    category: 'Trending',
    videoUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Anime Speed Up Pop Beat',
    author: '@OtakuEdits',
    usesCount: '2.9M',
    aspectRatio: '9:16',
    appliedTool: 'styles',
    duration: '00:12',
    description: 'Morph your subject into glowing anime lines on the beat drop.',
  },

  // 6. REELS CATEGORY
  {
    id: 'tmpl_clean_cutout',
    title: 'Studio Cutout & Glow Backdrop ✨',
    category: 'Reels',
    videoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Smooth R&B Chillout',
    author: '@StudioCreator',
    usesCount: '870K',
    aspectRatio: '9:16',
    appliedTool: 'bg_remover',
    duration: '00:10',
    description: 'Clean silhouette cutout with neon gradient studio backdrop.',
  },
  {
    id: 'tmpl_reels_fashion',
    title: 'High Fashion Runway Strobeline 👠',
    category: 'Reels',
    videoUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'House Chic Runway Bass',
    author: '@VogueVibes',
    usesCount: '1.6M',
    aspectRatio: '9:16',
    appliedTool: 'beat_sync',
    duration: '00:15',
    description: 'Paced cuts showcasing full-body outfit checks with magazine typography.',
  },
  {
    id: 'tmpl_reels_fitness',
    title: 'Gym Motivational Hard Drop 💪',
    category: 'Reels',
    videoUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Aggressive Workout Motivation Trap',
    author: '@BeastModeEdits',
    usesCount: '2.3M',
    aspectRatio: '9:16',
    appliedTool: 'beat_sync',
    duration: '00:14',
    description: 'High contrast black & white to vivid color burst on the lift rep.',
  },
  {
    id: 'tmpl_reels_vlog',
    title: 'Daily Mini Vlog Day In My Life ☕',
    category: 'Reels',
    videoUrl: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=900&auto=format&fit=crop&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=900&auto=format&fit=crop&q=80',
    musicTrack: 'Sunny Morning Indie Pop',
    author: '@DailyRoutine',
    usesCount: '1.8M',
    aspectRatio: '9:16',
    appliedTool: 'styles',
    duration: '00:24',
    description: 'Quick cut clips documenting morning routine with warm film aesthetic.',
  },
];

const CATEGORIES = ['All', 'Trending', 'Reels', 'Velocity', 'Aesthetic', 'Lyrics', 'Cinematic'] as const;

export const Templates: React.FC<TemplatesProps> = ({ onNavigateToEditor }) => {
  const { setActiveMedia, showToast } = useApp();
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredTemplates = CAPCUT_TEMPLATES.filter((t) => {
    const matchesCategory = activeCategory === 'All' || t.category === activeCategory;
    const matchesSearch =
      !searchQuery.trim() ||
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.musicTrack.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleUseTemplate = (tmpl: TemplateItem) => {
    setActiveMedia({
      url: tmpl.videoUrl,
      originalUrl: tmpl.thumbnailUrl,
      type: 'video',
      aspectRatio: tmpl.aspectRatio,
      filename: tmpl.title,
      appliedTool: tmpl.appliedTool,
    });
    showToast(`Template "${tmpl.title}" loaded!`);
    onNavigateToEditor(tmpl.appliedTool);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0e0f13] text-slate-100 pb-28 font-sans">
      <Header />

      <main className="flex-1 px-4 pt-4 max-w-lg mx-auto w-full space-y-4">
        {/* Banner */}
        <div className="relative rounded-2xl p-4 bg-gradient-to-r from-cyan-600/20 via-indigo-600/20 to-purple-600/20 border border-cyan-500/30 overflow-hidden shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
                <Flame className="w-4 h-4 fill-cyan-400" />
                <span>Viral CapCut &amp; Reels Templates</span>
              </div>
              <h1 className="text-lg font-black text-white">
                24+ Hot 1-Tap Video Templates
              </h1>
              <p className="text-xs text-slate-300 mt-0.5">
                Pick a template, auto-sync with your clips, and export in 4K
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 shrink-0 shadow-inner">
              <Zap className="w-6 h-6 fill-cyan-400 text-cyan-400" />
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates, phonk music, velocity, reels..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#181920] border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            const count =
              cat === 'All'
                ? CAPCUT_TEMPLATES.length
                : CAPCUT_TEMPLATES.filter((t) => t.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-cyan-500 text-slate-950 shadow-sm shadow-cyan-500/30'
                    : 'bg-[#181920] text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                    isSelected ? 'bg-slate-950/30 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Template Count Info */}
        <div className="flex items-center justify-between text-xs text-slate-400 px-1">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Showing {filteredTemplates.length} templates</span>
          </span>
          {activeCategory !== 'All' && (
            <span className="text-[11px] text-cyan-400 font-semibold">{activeCategory} Category</span>
          )}
        </div>

        {/* Templates Feed */}
        {filteredTemplates.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-300">No templates found</p>
            <p className="text-xs text-slate-500">Try a different search keyword or category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pt-1">
            {filteredTemplates.map((tmpl) => (
              <div
                key={tmpl.id}
                className="group rounded-2xl overflow-hidden bg-[#181920] border border-slate-800 hover:border-cyan-500/50 flex flex-col justify-between transition-all shadow-md"
              >
                {/* Media Preview Box */}
                <div className="relative aspect-[9/16] w-full bg-slate-950 overflow-hidden">
                  <img
                    src={tmpl.thumbnailUrl}
                    alt={tmpl.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Duration Badge */}
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-mono font-bold text-white border border-white/10">
                    {tmpl.duration}
                  </span>

                  {/* Uses Count */}
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-bold text-cyan-300 border border-cyan-500/30">
                    {tmpl.usesCount}
                  </span>

                  {/* Bottom Overlay Info */}
                  <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/95 via-black/60 to-transparent flex flex-col justify-end">
                    <p className="text-xs font-bold text-white line-clamp-1">
                      {tmpl.title}
                    </p>
                    <div className="flex items-center gap-1 text-[10px] text-slate-300 mt-0.5 truncate">
                      <Music className="w-3 h-3 text-cyan-400 shrink-0" />
                      <span className="truncate">{tmpl.musicTrack}</span>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="p-2.5">
                  <button
                    type="button"
                    onClick={() => handleUseTemplate(tmpl)}
                    className="w-full py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 active:scale-[0.98] text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950" />
                    <span>Use Template</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
