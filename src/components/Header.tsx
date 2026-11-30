import React from 'react';
import { Scissors, Crown, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Header: React.FC = () => {
  const { userCredits, setIsProModalOpen } = useApp();

  return (
    <header className="sticky top-0 z-30 w-full bg-[#0d0e12]/95 backdrop-blur-md border-b border-slate-800/80 px-4 py-3 flex items-center justify-between">
      {/* App Logo - CapCut Style */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-cyan-500/20">
          <Scissors className="w-4 h-4 text-white -rotate-45" />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="font-black text-lg tracking-tight text-white font-sans">
            SnapStudio
          </span>
          <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
            PRO
          </span>
        </div>
      </div>

      {/* Credits / Pro Pill */}
      <div className="flex items-center gap-2">
        {userCredits.isPro ? (
          <button
            onClick={() => setIsProModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold text-xs shadow-sm hover:brightness-105 active:scale-95 transition-all cursor-pointer"
          >
            <Crown className="w-3.5 h-3.5 fill-slate-950" />
            <span>VIP Pro</span>
          </button>
        ) : (
          <button
            onClick={() => setIsProModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/80 hover:border-slate-600 text-xs font-semibold text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>{userCredits.balance} Credits</span>
          </button>
        )}
      </div>
    </header>
  );
};
