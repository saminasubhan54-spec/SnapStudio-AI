import React from 'react';
import { Sparkles, Wand2 } from 'lucide-react';

interface ProcessingModalProps {
  isOpen: boolean;
  stageMessage: string;
  progress: number;
  toolName?: string;
}

export const ProcessingModal: React.FC<ProcessingModalProps> = ({
  isOpen,
  stageMessage,
  progress,
  toolName = 'AI Engine',
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-sm p-6 bg-slate-900/95 border border-slate-700/80 rounded-3xl shadow-2xl flex flex-col items-center text-center">
        {/* Glowing Orb Animation */}
        <div className="relative w-24 h-24 mb-6 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 opacity-30 animate-ping" />
          <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 opacity-60 animate-pulse" />
          <div className="relative w-16 h-16 rounded-full bg-slate-800 border-2 border-indigo-500 shadow-glow-primary flex items-center justify-center text-indigo-400">
            <Wand2 className="w-8 h-8 animate-bounce" />
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
          <span>{toolName}</span>
          <Sparkles className="w-4 h-4 text-amber-400 animate-spin-slow" />
        </h3>

        {/* Current Stage */}
        <div className="min-h-[44px] flex items-center justify-center mb-6 px-2">
          <p className="text-sm text-slate-300 leading-snug">
            {stageMessage || 'Creating your result...'}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 rounded-full h-3 mb-2 p-0.5 overflow-hidden border border-slate-700">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-300 shadow-glow-primary"
            style={{ width: `${Math.min(Math.max(progress, 5), 100)}%` }}
          />
        </div>

        {/* Percentage Label */}
        <div className="flex justify-between w-full text-xs font-semibold text-slate-400 px-1">
          <span>Creating</span>
          <span className="text-indigo-400 tabular-nums">{progress}%</span>
        </div>

        <p className="text-[11px] text-slate-500 mt-4">
          Hang tight — your creation will be ready in a moment
        </p>
      </div>
    </div>
  );
};
