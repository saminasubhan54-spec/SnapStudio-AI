import React, { useState } from 'react';
import {
  FolderOpen,
  Share2,
  Trash2,
  ExternalLink,
  Plus,
  Video,
  Image as ImageIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { BannerAd } from '../components/BannerAd';
import { Share } from '@capacitor/share';
import type { SavedProject, AIToolId } from '../types';
import { format } from 'date-fns';

interface ProjectsProps {
  onNavigateToEditor: (toolId?: AIToolId) => void;
  onNavigateToHome: () => void;
}

export const Projects: React.FC<ProjectsProps> = ({
  onNavigateToEditor,
  onNavigateToHome,
}) => {
  const { savedProjects, removeProject, setActiveMedia, showToast } = useApp();
  const [filterType, setFilterType] = useState<'all' | 'photo' | 'video'>('all');

  const filteredProjects = savedProjects.filter((p) => {
    if (filterType === 'all') return true;
    return p.type === filterType;
  });

  const handleOpenProject = (project: SavedProject) => {
    setActiveMedia({
      url: project.processedMediaUrl,
      originalUrl: project.originalMediaUrl,
      type: project.type,
      aspectRatio: project.aspectRatio,
      filename: project.title,
      appliedTool: project.appliedTool === 'custom' ? 'enhance' : project.appliedTool,
    });
    onNavigateToEditor(project.appliedTool === 'custom' ? 'enhance' : project.appliedTool);
  };

  const handleShare = async (e: React.MouseEvent, project: SavedProject) => {
    e.stopPropagation();
    try {
      const canShare = await Share.canShare();
      if (canShare.value) {
        await Share.share({
          title: project.title,
          text: `Check out my ${project.toolName} creation on SnapStudio AI! ✨`,
          url: project.processedMediaUrl,
        });
      } else {
        navigator.clipboard?.writeText(project.processedMediaUrl);
        showToast('Media link copied to clipboard!');
      }
    } catch {
      navigator.clipboard?.writeText(project.processedMediaUrl);
      showToast('Media link copied to clipboard!');
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await removeProject(id);
  };

  return (
    <div className="flex flex-col min-h-screen bg-studio-dark text-studio-light pb-28">
      <Header />

      <main className="flex-1 px-4 pt-4 max-w-lg mx-auto w-full space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-white">My Projects</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {savedProjects.length} saved creations
            </p>
          </div>

          <button
            onClick={onNavigateToHome}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-glow-primary transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>New Edit</span>
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2">
          {(['all', 'photo', 'video'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-all ${
                filterType === type
                  ? 'bg-indigo-600 text-white shadow-glow-primary'
                  : 'bg-studio-card text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {type === 'all' ? 'All Projects' : `${type}s`}
            </button>
          ))}
        </div>

        {/* Project List / Grid */}
        {filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center bg-studio-card/50 rounded-3xl border border-slate-800/80 my-8">
            <div className="w-16 h-16 rounded-2xl bg-slate-800/80 flex items-center justify-center text-slate-500 mb-4">
              <FolderOpen className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold text-white mb-1">No Projects Found</h3>
            <p className="text-xs text-slate-400 max-w-xs mb-5">
              {filterType === 'all'
                ? 'Your saved photos and videos will appear here.'
                : `No ${filterType} projects saved yet.`}
            </p>
            <button
              onClick={onNavigateToHome}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold text-xs shadow-glow-primary hover:brightness-110 active:scale-95 transition-all"
            >
              Create First Project
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                onClick={() => handleOpenProject(project)}
                className="bg-studio-card rounded-3xl border border-slate-800 hover:border-slate-700/80 overflow-hidden shadow-lg cursor-pointer transition-all group"
              >
                {/* Clean Uncropped Media Preview Container */}
                <div className="relative w-full aspect-[4/3] bg-slate-950 overflow-hidden flex items-center justify-center">
                  <img
                    src={project.processedMediaUrl}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-black/75 backdrop-blur-md text-white border border-white/10 flex items-center gap-1">
                      {project.type === 'video' ? (
                        <Video className="w-3 h-3 text-purple-400" />
                      ) : (
                        <ImageIcon className="w-3 h-3 text-indigo-400" />
                      )}
                      <span>{project.resolution}</span>
                    </span>

                    {project.hasWatermark ? (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-slate-900/80 backdrop-blur-md text-slate-400 border border-white/5">
                        Watermarked
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        Pro HD
                      </span>
                    )}
                  </div>

                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <button
                      onClick={(e) => handleShare(e, project)}
                      className="p-2 rounded-full bg-black/60 backdrop-blur-md text-slate-300 hover:text-white border border-white/10 transition-colors"
                      title="Share project"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(e, project.id)}
                      className="p-2 rounded-full bg-black/60 backdrop-blur-md text-slate-300 hover:text-red-400 border border-white/10 transition-colors"
                      title="Delete project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Card Info Footer */}
                <div className="p-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">
                      {project.title}
                    </h3>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1">
                      <span className="text-indigo-300 font-semibold">{project.toolName}</span>
                      <span>•</span>
                      <span>
                        {format(new Date(project.createdAt), 'MMM d, yyyy h:mm a')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-bold text-indigo-400">
                    <span>Edit</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bottom Banner Ad for non-pro users */}
        <BannerAd />
      </main>
    </div>
  );
};
