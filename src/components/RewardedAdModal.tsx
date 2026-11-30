import React, { useState, useEffect } from 'react';
import { Play, CheckCircle, Gift, X, Sparkles, Volume2, VolumeX } from 'lucide-react';
import confetti from 'canvas-confetti';

interface RewardedAdModalProps {
  isOpen: boolean;
  purpose: 'credits' | 'export_unlock' | null;
  onClose: (rewardGranted: boolean) => void;
}

export const RewardedAdModal: React.FC<RewardedAdModalProps> = ({
  isOpen,
  purpose,
  onClose,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [isCompleted, setIsCompleted] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsCompleted(true);
          try {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 }
            });
          } catch {
            // ignore
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [isOpen]);

  const handleClose = (reward: boolean) => {
    setSecondsLeft(5);
    setIsCompleted(false);
    onClose(reward);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/95 backdrop-blur-2xl animate-fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl overflow-hidden shadow-2xl flex flex-col">
        {/* Top Header / Ad indicator */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-950/80 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30">
              Sponsored
            </span>
            <span className="text-xs text-slate-400">
              {purpose === 'credits' ? 'Reward: +2 Credits' : 'Reward: Unlock HD'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-1 rounded-full bg-slate-800 text-slate-300 hover:text-white"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            {isCompleted ? (
              <button
                onClick={() => handleClose(true)}
                className="p-1 rounded-full bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <span className="text-xs font-semibold text-slate-300 bg-slate-800/80 px-2.5 py-0.5 rounded-full">
                Reward in {secondsLeft}s
              </span>
            )}
          </div>
        </div>

        {/* Video Canvas Simulator */}
        <div className="relative aspect-[9/16] sm:aspect-video bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 flex flex-col items-center justify-center p-6 text-center overflow-hidden">
          {/* Animated background rings */}
          <div className="absolute w-72 h-72 rounded-full border border-indigo-500/20 animate-ping opacity-25" />
          <div className="absolute w-96 h-96 rounded-full border border-purple-500/20 animate-pulse opacity-30" />

          <div className="relative z-10 flex flex-col items-center max-w-xs">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-emerald-400 p-0.5 mb-4 shadow-xl">
              <div className="w-full h-full rounded-2xl bg-slate-900 flex items-center justify-center">
                {isCompleted ? (
                  <CheckCircle className="w-8 h-8 text-emerald-400 animate-bounce" />
                ) : (
                  <Play className="w-8 h-8 text-indigo-400 fill-indigo-400/40 ml-1" />
                )}
              </div>
            </div>

            <h4 className="text-lg font-bold text-white mb-1">
              Sponsored Preview
            </h4>
            <p className="text-xs text-slate-300 mb-6">
              Watch this quick preview to unlock free credits or HD export.
            </p>

            {/* Countdown or Reward Claimed */}
            {isCompleted ? (
              <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl text-emerald-300 text-xs font-semibold flex items-center gap-2">
                <Gift className="w-4 h-4 text-emerald-400" />
                <span>Reward Earned! You can now claim it below.</span>
              </div>
            ) : (
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-1000 ease-linear"
                  style={{ width: `${((5 - secondsLeft) / 5) * 100}%` }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Footer Action */}
        <div className="p-4 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between">
          <div className="text-[11px] text-slate-400">
            {isCompleted
              ? 'Tap to collect and return to studio'
              : 'Watch full video to unlock your reward'}
          </div>

          <button
            onClick={() => handleClose(isCompleted)}
            disabled={!isCompleted}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all ${
              isCompleted
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-glow-reward hover:brightness-110 active:scale-95'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            {isCompleted ? 'Claim Reward' : `Wait ${secondsLeft}s`}
          </button>
        </div>
      </div>
    </div>
  );
};
