import React, { useState } from 'react';
import {
  Plus,
  Scissors,
  Camera as CameraIcon,
  Type,
  Layers,
  Music,
  Wand2,
  Gauge,
  Palette,
  Film,
  FolderOpen,
  Trash2,
  Play,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { MediaPickerModal } from '../components/MediaPickerModal';
import { CAPCUT_TEMPLATES } from './Templates';
import type { AIToolId, MediaType, AspectRatio, SavedProject } from '../types';
import { format } from 'date-fns';

interface HomeProps {
  onNavigateToEditor: (toolId?: AIToolId) => void;
  onNavigateToTemplates?: () => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigateToEditor, onNavigateToTemplates }) => {
  const { setActiveMedia, savedProjects, removeProject, showToast } = useApp();
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [mediaPickerType, setMediaPickerType] = useState<'photo' | 'video' | 'all'>('all');
  const [selectedInitialTool, setSelectedInitialTool] = useState<AIToolId>('beat_sync');

  // Quick launch for "New Project" (CapCut's iconic entry point)
  const handleNewProject = () => {
    setSelectedInitialTool('beat_sync');
    setMediaPickerType('all');
    setIsMediaPickerOpen(true);
  };

  // Launch specific quick tool
  const handleOpenQuickTool = (toolId: AIToolId, type: 'photo' | 'video' | 'all' = 'video') => {
    setSelectedInitialTool(toolId);
    setMediaPickerType(type);
    setIsMediaPickerOpen(true);
  };

  // Direct Camera capture (CapCut camera button)
  const handleDirectCamera = async () => {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
      });

      if (image && image.webPath) {
        setActiveMedia({
          url: image.webPath,
          originalUrl: image.webPath,
          type: 'photo',
          aspectRatio: '9:16',
          filename: `Camera_Capture_${Date.now()}.jpg`,
          appliedTool: 'enhance',
        });
        onNavigateToEditor('enhance');
      }
    } catch {
      // If camera is dismissed or unsupported, open standard media picker
      handleOpenQuickTool('enhance', 'photo');
    }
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
      appliedTool: selectedInitialTool,
    });
    onNavigateToEditor(selectedInitialTool);
  };

  const handleOpenDraft = (p: SavedProject) => {
    setActiveMedia({
      url: p.processedMediaUrl,
      originalUrl: p.originalMediaUrl,
      type: p.type,
      aspectRatio: p.aspectRatio,
      filename: p.title,
      appliedTool: p.appliedTool === 'custom' ? 'enhance' : p.appliedTool,
    });
    onNavigateToEditor(p.appliedTool === 'custom' ? 'enhance' : p.appliedTool);
  };

  const handleDeleteDraft = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await removeProject(id);
    showToast('Project deleted');
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0e0f13] text-slate-100 pb-28 font-sans select-none">
      {/* Top Header */}
      <Header />

      <main className="flex-1 px-4 pt-4 max-w-lg mx-auto w-full space-y-6">
        {/* ========================================================= */}
        {/* 1. CAPCUT ICONIC "NEW PROJECT" HERO BUTTON               */}
        {/* ========================================================= */}
        <section>
          <div
            onClick={handleNewProject}
            className="group relative w-full rounded-3xl p-6 bg-gradient-to-br from-[#1a1c24] via-[#14151b] to-[#101116] border border-cyan-500/30 hover:border-cyan-400/80 shadow-2xl hover:shadow-cyan-500/10 cursor-pointer transition-all duration-300 active:scale-[0.99] overflow-hidden"
          >
            {/* Ambient subtle glow */}
            <div className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-cyan-500/15 blur-3xl group-hover:bg-cyan-500/25 transition-all pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-44 h-44 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

            <div className="relative flex flex-col items-center text-center space-y-3.5">
              {/* Plus Circle Button */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-500 group-hover:scale-105 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-cyan-500/30 transition-transform duration-300">
                <Plus className="w-8 h-8 stroke-[3] text-slate-950" />
              </div>

              <div>
                <h1 className="text-xl font-black text-white tracking-tight flex items-center justify-center gap-1.5">
                  <span>New Project</span>
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  Import videos &amp; photos to trim, add music, effects, and captions
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 2. CAPCUT QUICK ACTION TOOL RIBBON                        */}
        {/* ========================================================= */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Quick Editing Tools
            </h2>
            <span className="text-[11px] text-cyan-400 font-semibold">1-Tap Suite</span>
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {/* AutoCut / Fast Edit */}
            <button
              type="button"
              onClick={() => handleOpenQuickTool('beat_sync', 'video')}
              className="p-3 rounded-2xl bg-[#181920] hover:bg-[#20222b] border border-slate-800/80 hover:border-cyan-500/40 flex flex-col items-center gap-2 transition-all cursor-pointer group active:scale-95"
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 group-hover:bg-cyan-500 text-cyan-400 group-hover:text-slate-950 flex items-center justify-center transition-colors">
                <Scissors className="w-5 h-5 -rotate-45" />
              </div>
              <span className="text-xs font-bold text-slate-200 group-hover:text-white">AutoCut</span>
            </button>

            {/* Camera Capture */}
            <button
              type="button"
              onClick={handleDirectCamera}
              className="p-3 rounded-2xl bg-[#181920] hover:bg-[#20222b] border border-slate-800/80 hover:border-indigo-500/40 flex flex-col items-center gap-2 transition-all cursor-pointer group active:scale-95"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 group-hover:bg-indigo-500 text-indigo-400 group-hover:text-white flex items-center justify-center transition-colors">
                <CameraIcon className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-200 group-hover:text-white">Camera</span>
            </button>

            {/* Captions */}
            <button
              type="button"
              onClick={() => handleOpenQuickTool('auto_captions', 'video')}
              className="p-3 rounded-2xl bg-[#181920] hover:bg-[#20222b] border border-slate-800/80 hover:border-amber-500/40 flex flex-col items-center gap-2 transition-all cursor-pointer group active:scale-95"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 group-hover:bg-amber-500 text-amber-400 group-hover:text-slate-950 flex items-center justify-center transition-colors">
                <Type className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-200 group-hover:text-white">Captions</span>
            </button>

            {/* Cutout / Remove BG */}
            <button
              type="button"
              onClick={() => handleOpenQuickTool('bg_remover', 'photo')}
              className="p-3 rounded-2xl bg-[#181920] hover:bg-[#20222b] border border-slate-800/80 hover:border-emerald-500/40 flex flex-col items-center gap-2 transition-all cursor-pointer group active:scale-95"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 group-hover:bg-emerald-500 text-emerald-400 group-hover:text-slate-950 flex items-center justify-center transition-colors">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-200 group-hover:text-white">Cutout</span>
            </button>

            {/* Add Audio / Song */}
            <button
              type="button"
              onClick={() => handleOpenQuickTool('beat_sync', 'video')}
              className="p-3 rounded-2xl bg-[#181920] hover:bg-[#20222b] border border-slate-800/80 hover:border-purple-500/40 flex flex-col items-center gap-2 transition-all cursor-pointer group active:scale-95"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 group-hover:bg-purple-500 text-purple-400 group-hover:text-white flex items-center justify-center transition-colors">
                <Music className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-200 group-hover:text-white">Audio</span>
            </button>

            {/* Retouch 4K */}
            <button
              type="button"
              onClick={() => handleOpenQuickTool('enhance', 'photo')}
              className="p-3 rounded-2xl bg-[#181920] hover:bg-[#20222b] border border-slate-800/80 hover:border-cyan-500/40 flex flex-col items-center gap-2 transition-all cursor-pointer group active:scale-95"
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 group-hover:bg-cyan-500 text-cyan-400 group-hover:text-slate-950 flex items-center justify-center transition-colors">
                <Wand2 className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-200 group-hover:text-white">Retouch</span>
            </button>

            {/* Velocity / Speed */}
            <button
              type="button"
              onClick={() => handleOpenQuickTool('stabilize', 'video')}
              className="p-3 rounded-2xl bg-[#181920] hover:bg-[#20222b] border border-slate-800/80 hover:border-pink-500/40 flex flex-col items-center gap-2 transition-all cursor-pointer group active:scale-95"
            >
              <div className="w-10 h-10 rounded-xl bg-pink-500/10 group-hover:bg-pink-500 text-pink-400 group-hover:text-white flex items-center justify-center transition-colors">
                <Gauge className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-200 group-hover:text-white">Velocity</span>
            </button>

            {/* Filters */}
            <button
              type="button"
              onClick={() => handleOpenQuickTool('styles', 'photo')}
              className="p-3 rounded-2xl bg-[#181920] hover:bg-[#20222b] border border-slate-800/80 hover:border-amber-500/40 flex flex-col items-center gap-2 transition-all cursor-pointer group active:scale-95"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 group-hover:bg-amber-500 text-amber-400 group-hover:text-slate-950 flex items-center justify-center transition-colors">
                <Palette className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-200 group-hover:text-white">Filters</span>
            </button>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 3. CAPCUT PROJECTS / DRAFTS SECTION                       */}
        {/* ========================================================= */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-cyan-400" />
              <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Drafts &amp; Projects
              </h2>
            </div>
            <span className="text-xs text-slate-400 font-medium">
              {savedProjects.length} {savedProjects.length === 1 ? 'draft' : 'drafts'}
            </span>
          </div>

          {savedProjects.length === 0 ? (
            <div
              onClick={handleNewProject}
              className="p-8 rounded-3xl bg-[#181920] border border-dashed border-slate-700/80 hover:border-cyan-500/50 flex flex-col items-center text-center gap-3 cursor-pointer transition-colors"
            >
              <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-slate-500">
                <Film className="w-6 h-6 text-slate-400" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-200">No Drafts Yet</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tap &ldquo;+ New Project&rdquo; above to start your first video edit.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {savedProjects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleOpenDraft(p)}
                  className="group relative rounded-2xl overflow-hidden bg-[#181920] border border-slate-800 hover:border-cyan-500/60 cursor-pointer transition-all shadow-md flex flex-col"
                >
                  {/* Thumbnail */}
                  <div className="relative aspect-[4/3] w-full bg-slate-950 overflow-hidden flex items-center justify-center">
                    <img
                      src={p.thumbnailUrl || p.processedMediaUrl}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Duration / Format badge */}
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/75 backdrop-blur-md text-[10px] font-mono font-bold text-white border border-white/10">
                      {p.resolution || '1080P'}
                    </span>

                    {/* Delete Quick Icon */}
                    <button
                      type="button"
                      onClick={(e) => handleDeleteDraft(e, p.id)}
                      className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 hover:bg-red-500/80 text-slate-300 hover:text-white transition-colors"
                      title="Delete Draft"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Info */}
                  <div className="p-3">
                    <p className="text-xs font-bold text-white truncate group-hover:text-cyan-300 transition-colors">
                      {p.title}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                      <span>{format(new Date(p.createdAt), 'MMM d, h:mm a')}</span>
                      <span className="capitalize text-cyan-400 font-semibold">
                        {p.appliedTool.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ========================================================= */}
        {/* 4. CAPCUT VIRAL TEMPLATES PREVIEW                        */}
        {/* ========================================================= */}
        <section className="space-y-3 pt-1">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5 text-cyan-400">
              <Sparkles className="w-4 h-4 fill-cyan-400" />
              <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Trending Templates
              </h2>
            </div>
            {onNavigateToTemplates && (
              <button
                type="button"
                onClick={onNavigateToTemplates}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>See All</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {CAPCUT_TEMPLATES.slice(0, 2).map((tmpl) => (
              <div
                key={tmpl.id}
                onClick={() => {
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
                }}
                className="group relative rounded-2xl overflow-hidden bg-[#181920] border border-slate-800 hover:border-cyan-500/50 cursor-pointer transition-all shadow-md flex flex-col"
              >
                <div className="relative aspect-[9/16] w-full bg-slate-950 overflow-hidden">
                  <img
                    src={tmpl.thumbnailUrl}
                    alt={tmpl.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-2.5">
                    <p className="text-xs font-bold text-white line-clamp-1">{tmpl.title}</p>
                    <span className="text-[10px] text-cyan-300 font-semibold">{tmpl.usesCount} uses</span>
                  </div>
                </div>
                <div className="p-2">
                  <button
                    type="button"
                    className="w-full py-1.5 rounded-lg bg-cyan-500 group-hover:bg-cyan-400 text-slate-950 font-extrabold text-[11px] flex items-center justify-center gap-1 transition-colors"
                  >
                    <Play className="w-3 h-3 fill-slate-950" />
                    <span>Use Template</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={isMediaPickerOpen}
        onClose={() => setIsMediaPickerOpen(false)}
        onMediaSelected={handleMediaSelected}
        targetType={mediaPickerType}
      />
    </div>
  );
};
