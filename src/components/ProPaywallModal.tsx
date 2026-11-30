import React, { useState } from 'react';
import { Crown, Check, X, Sparkles, ShieldCheck } from 'lucide-react';
import { PRO_PLANS, PRO_PERKS } from '../services/monetizationService';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';

interface ProPaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProPaywallModal: React.FC<ProPaywallModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { activatePro, showToast, triggerRewardedAd, userCredits } = useApp();
  const [selectedPlanId, setSelectedPlanId] = useState<'weekly' | 'monthly' | 'yearly'>('yearly');
  const [isSubscribing, setIsSubscribing] = useState(false);

  if (!isOpen) return null;

  const handleSubscribe = async () => {
    setIsSubscribing(true);
    try {
      await new Promise(r => setTimeout(r, 600)); // Simulate store checkout
      await activatePro(selectedPlanId);
      try {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.5 }
        });
      } catch {
        // ignore
      }
      onClose();
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleRestore = () => {
    showToast('Checking App Store / Play Store receipts...');
    setTimeout(() => {
      showToast('No prior purchases found for this account.');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-xl animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-md my-auto bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-slate-700/80 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800/80 text-slate-400 hover:text-white transition-colors z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Crown & Header */}
        <div className="flex flex-col items-center text-center mt-2 mb-5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-400 via-amber-500 to-indigo-600 p-0.5 shadow-glow-primary mb-3">
            <div className="w-full h-full rounded-2xl bg-slate-900 flex items-center justify-center">
              <Crown className="w-7 h-7 text-amber-400" />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            SnapStudio <span className="bg-gradient-to-r from-amber-400 to-yellow-200 bg-clip-text text-transparent">PRO</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Unlock the full creative suite of generative AI tools
          </p>
        </div>

        {/* Features list */}
        <div className="space-y-2 mb-5 bg-slate-800/40 p-3.5 rounded-2xl border border-slate-700/50">
          {PRO_PERKS.map((perk, i) => (
            <div key={i} className="flex items-center gap-2.5 text-xs text-slate-200">
              <div className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                <Check className="w-3 h-3 stroke-[3]" />
              </div>
              <span>{perk}</span>
            </div>
          ))}
        </div>

        {/* Subscription Plan Cards */}
        <div className="space-y-2.5 mb-5">
          {PRO_PLANS.map((plan) => {
            const isSelected = selectedPlanId === plan.id;
            return (
              <div
                key={plan.id}
                onClick={() => setSelectedPlanId(plan.id)}
                className={`relative p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                  isSelected
                    ? 'bg-indigo-950/40 border-indigo-500 shadow-glow-primary ring-1 ring-indigo-500'
                    : 'bg-slate-800/50 border-slate-700/70 hover:border-slate-600'
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-2.5 right-4 bg-gradient-to-r from-amber-400 to-amber-600 text-slate-950 font-extrabold text-[10px] px-2.5 py-0.5 rounded-full shadow-md uppercase tracking-wider">
                    {plan.badge}
                  </span>
                )}

                <div className="flex items-center gap-3">
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                      isSelected
                        ? 'border-indigo-400 bg-indigo-500 text-white'
                        : 'border-slate-600 bg-slate-900'
                    }`}
                  >
                    {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>

                  <div>
                    <div className="font-bold text-sm text-white flex items-center gap-2">
                      {plan.title}
                      {plan.savePercent && (
                        <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/30">
                          Save {plan.savePercent}%
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400">{plan.durationLabel}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-extrabold text-base text-white">{plan.price}</div>
                  <div className="text-[10px] text-slate-400">{plan.periodText}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA Button */}
        <button
          onClick={handleSubscribe}
          disabled={isSubscribing}
          className="w-full py-3.5 px-4 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 hover:brightness-110 active:scale-[0.99] shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          {isSubscribing ? 'Activating VIP...' : selectedPlanId === 'yearly' ? 'Start 3-Day Free Trial' : 'Unlock Pro Now'}
        </button>

        {!userCredits.isPro && (
          <button
            type="button"
            onClick={() => {
              onClose();
              triggerRewardedAd('credits');
            }}
            className="w-full mt-2.5 py-2.5 px-4 rounded-2xl font-semibold text-xs text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 transition-colors"
          >
            Or watch a short video for +2 free credits
          </button>
        )}

        {/* Restore & Legal footer */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 mt-4 px-2">
          <button
            onClick={handleRestore}
            className="hover:text-slate-200 transition-colors underline"
          >
            Restore Purchases
          </button>
          <span className="flex items-center gap-1 text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            Cancel anytime in store
          </span>
        </div>
      </div>
    </div>
  );
};
