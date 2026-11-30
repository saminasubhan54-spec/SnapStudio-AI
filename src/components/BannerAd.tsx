import React from 'react';
import { Sparkles, Crown } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const BannerAd: React.FC = () => {
  const { userCredits, setIsProModalOpen } = useApp();

  // If user is Pro, hide banners completely!
  if (userCredits.isPro) return null;

  return (
    <div className="w-full max-w-lg mx-auto px-4 py-2">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-indigo-500/30 p-2.5 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-2.5">
          <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30">
            Ad
          </span>
          <div>
            <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
              <span>SnapStudio AI Pro</span>
              <Sparkles className="w-3 h-3 text-amber-400" />
            </div>
            <div className="text-[10px] text-slate-400">
              Unlimited 4K renders & Zero ads
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsProModalOpen(true)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-all"
        >
          <Crown className="w-3 h-3 text-amber-300" />
          <span>Remove</span>
        </button>
      </div>
    </div>
  );
};
