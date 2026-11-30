import React, { useState } from 'react';
import {
  Crown,
  Sparkles,
  Video,
  Shield,
  FileText,
  Sliders,
  Gift,
  ChevronRight,
  LogOut,
  UserPlus,
  User,
  RotateCcw,
  Share2,
  Star,
  Globe,
  Check,
  X,
  Edit2,
  KeyRound,
  AlertTriangle,
} from 'lucide-react';
import { Share } from '@capacitor/share';
import { useApp } from '../context/AppContext';
import { Header } from '../components/Header';
import { BannerAd } from '../components/BannerAd';
import type { AppLanguage, ResolutionOption } from '../types';

type LegalSheetType = 'privacy' | 'terms' | null;

const QUALITY_OPTIONS: { value: ResolutionOption; label: string; sublabel: string }[] = [
  { value: '720p', label: '720p', sublabel: 'Fast' },
  { value: '1080p', label: '1080p HD', sublabel: 'Standard' },
  { value: '4k', label: '4K Ultra HD', sublabel: 'VIP Crisp' },
];

const LANGUAGE_OPTIONS: { value: AppLanguage; label: string; nativeLabel: string }[] = [
  { value: 'en', label: 'English', nativeLabel: 'English' },
  { value: 'ur', label: 'Urdu', nativeLabel: 'اردو' },
];

export const Settings: React.FC = () => {
  const {
    userCredits,
    setIsProModalOpen,
    triggerRewardedAd,
    cancelPro,
    showToast,
    user,
    isAuthenticated,
    signOut,
    requestAuth,
    preferences,
    updatePreferences,
    updateProfileName,
    resetPassword,
  } = useApp();

  const [isRestoring, setIsRestoring] = useState(false);
  const [legalSheet, setLegalSheet] = useState<LegalSheetType>(null);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [selectedStars, setSelectedStars] = useState(5);

  // Profile Edit modal state
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Cancel VIP Pro confirmation modal
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);

  const handleSelectExportQuality = async (quality: ResolutionOption) => {
    if (quality === preferences.defaultExportQuality) return;
    await updatePreferences({ defaultExportQuality: quality });
    const label = QUALITY_OPTIONS.find((q) => q.value === quality)?.label ?? quality;
    showToast(`Default export quality set to ${label}`);
  };

  const handleSelectLanguage = async (lang: AppLanguage) => {
    if (lang === preferences.appLanguage) return;
    await updatePreferences({ appLanguage: lang });
    showToast(lang === 'ur' ? 'App language set to Urdu (اردو)' : 'App language set to English');
  };

  const handleRestorePurchases = () => {
    if (isRestoring) return;
    setIsRestoring(true);
    showToast('Checking your purchases...');
    setTimeout(() => {
      setIsRestoring(false);
      if (userCredits.isPro) {
        showToast('Your VIP Pro membership is active!');
      } else {
        showToast('No previous purchases found for this account.');
      }
    }, 900);
  };

  const handleShareApp = async () => {
    const shareText =
      'Transform your photos and reels in seconds with SnapStudio AI! Try AI Enhance, Background Cutout & Story Video.';
    const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';

    try {
      const canShare = await Share.canShare();
      if (canShare.value) {
        await Share.share({
          title: 'SnapStudio AI',
          text: shareText,
          url: shareUrl,
          dialogTitle: 'Share SnapStudio AI',
        });
        return;
      }
    } catch {
      // Fallback to web share / clipboard below
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: 'SnapStudio AI',
          text: shareText,
          url: shareUrl,
        });
        return;
      }
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareText} ${shareUrl}`.trim());
        showToast('App invite link copied to clipboard!');
        return;
      }
    } catch {
      // User dismissed native share sheet or clipboard unavailable
      return;
    }

    showToast('Share link ready!');
  };

  const handleSubmitRating = () => {
    setIsRateModalOpen(false);
    showToast(`Thank you for rating SnapStudio AI ${selectedStars}★!`);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSavingProfile(true);
    try {
      if (editName.trim() && editName.trim() !== user.name) {
        const res = await updateProfileName(editName.trim());
        if (!res.ok) {
          showToast(res.error || 'Failed to update name.');
          return;
        }
      }
      if (newPassword) {
        if (newPassword.length < 6) {
          showToast('Password must be at least 6 characters.');
          return;
        }
        const res = await resetPassword(user.email, newPassword);
        if (!res.ok) {
          showToast(res.error || 'Failed to update password.');
          return;
        }
      }
      setIsEditProfileOpen(false);
      showToast('Account details updated successfully! ✨');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleConfirmCancelPro = async () => {
    setIsCancelConfirmOpen(false);
    await cancelPro();
  };

  return (
    <div className="flex flex-col min-h-screen bg-studio-dark text-studio-light pb-28">
      <Header />

      <main className="flex-1 px-4 pt-5 max-w-lg mx-auto w-full space-y-6">
        <div className="px-1">
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Settings</h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your account, membership, and studio preferences
          </p>
        </div>

        {/* 1. ACCOUNT PROFILE */}
        <section className="space-y-2.5">
          <h2 className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Account Profile
          </h2>

          <div className="bg-studio-card rounded-3xl border border-slate-800 p-4 shadow-lg">
            {isAuthenticated && user ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500/25 to-purple-500/25 border border-indigo-400/40 flex items-center justify-center text-indigo-300 font-extrabold text-base shrink-0">
                      {user.name.trim().charAt(0).toUpperCase() || <User className="w-5 h-5" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white truncate">{user.name}</h3>
                        {user.provider === 'google' && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                            Google
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 break-all mt-0.5" title={user.email}>
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={signOut}
                    className="px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-semibold text-xs flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-slate-400" />
                    <span>Sign Out</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setEditName(user.name);
                      setNewPassword('');
                      setIsEditProfileOpen(true);
                    }}
                    className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5 py-1 transition-colors cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit Profile &amp; Password</span>
                  </button>

                  <span className="text-[11px] text-slate-500">
                    Status: <span className="text-emerald-400 font-medium">Logged In</span>
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-400 shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">Guest Account</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Sign in to keep your credits and saved creations.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={requestAuth}
                  className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-indigo-500/25 shrink-0 transition-colors"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Create Account / Sign In</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 2. CREDITS & VIP PRO */}
        <section className="space-y-2.5">
          <h2 className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Credits &amp; VIP Pro
          </h2>

          <div className="space-y-3">
            {/* Credit Balance Card */}
            <div className="bg-studio-card rounded-3xl border border-slate-800 p-4 space-y-4 shadow-lg">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Gift className="w-4 h-4 text-emerald-400" />
                    <span>Credit Balance</span>
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {userCredits.isPro
                      ? 'Unlimited creations unlocked with VIP Pro'
                      : 'Each AI edit uses 1–2 credits'}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-slate-900 border border-slate-700/80 shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="font-extrabold text-sm text-white tabular-nums">
                    {userCredits.isPro ? '∞' : userCredits.balance}
                  </span>
                  <span className="text-[11px] text-slate-400">Credits</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => triggerRewardedAd('credits')}
                className="w-full py-3 px-4 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
              >
                <Video className="w-4 h-4 text-emerald-400" />
                <span>Watch Ad (+2 Credits)</span>
              </button>

              <div className="text-[11px] text-slate-400 flex items-center justify-between border-t border-slate-800 pt-3">
                <span>Ads watched: {userCredits.rewardedAdsWatched}</span>
                <span>Creations made: {userCredits.lifetimeGenerations}</span>
              </div>
            </div>

            {/* VIP Pro Membership Card */}
            {userCredits.isPro ? (
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500/20 via-slate-900 to-indigo-950/50 border border-amber-500/40 p-5 shadow-xl">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
                      <Crown className="w-6 h-6 fill-amber-400" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-white">
                        VIP Pro Active
                      </h3>
                      <p className="text-[11px] text-amber-300 font-medium">
                        {userCredits.proPlan ? `${userCredits.proPlan.toUpperCase()} Plan` : 'VIP Plan'} • Unlimited Access
                      </p>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-500 text-slate-950">
                    Active
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  Enjoy unlimited AI photo and video creations, no watermarks, ad-free editing, and 4K Ultra HD exports.
                </p>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsProModalOpen(true)}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors"
                  >
                    Change Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCancelConfirmOpen(true)}
                    className="py-2.5 px-4 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs border border-slate-700 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900/90 via-slate-900 to-purple-950/80 border border-indigo-500/35 p-5 shadow-2xl">
                <div className="flex items-center gap-3.5 mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-indigo-500 p-0.5 shadow-glow-primary shrink-0">
                    <div className="w-full h-full rounded-[14px] bg-slate-950 flex items-center justify-center">
                      <Crown className="w-6 h-6 text-amber-400" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white">Upgrade to VIP Pro</h3>
                    <p className="text-xs text-indigo-300 mt-0.5">
                      Unlimited AI creations, 4K exports &amp; zero ads
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  Unlock every pro filter, priority studio rendering, and watermark-free downloads across all tools.
                </p>

                <button
                  type="button"
                  onClick={() => setIsProModalOpen(true)}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-indigo-600 hover:brightness-110 active:scale-[0.98] text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
                >
                  <Sparkles className="w-4 h-4 text-slate-950" />
                  <span>Unlock VIP Pro (From $4.99/wk)</span>
                </button>
              </div>
            )}

            {/* Restore Purchases Row */}
            <button
              type="button"
              onClick={handleRestorePurchases}
              disabled={isRestoring}
              className="w-full bg-studio-card hover:bg-studio-cardHover rounded-2xl border border-slate-800 px-4 py-3.5 flex items-center justify-between text-xs font-semibold text-slate-200 transition-colors disabled:opacity-60"
            >
              <span className="flex items-center gap-2.5">
                <RotateCcw className={`w-4 h-4 text-indigo-400 ${isRestoring ? 'animate-spin' : ''}`} />
                <span>{isRestoring ? 'Restoring Purchases...' : 'Restore Purchases'}</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>
          </div>
        </section>

        {/* 3. PREFERENCES */}
        <section className="space-y-2.5">
          <h2 className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Preferences
          </h2>

          <div className="bg-studio-card rounded-3xl border border-slate-800 p-4 space-y-5 shadow-lg">
            {/* Default Export Quality */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-indigo-400" />
                  <span>Default Export Quality</span>
                </span>
                <span className="text-[11px] text-slate-400">
                  {QUALITY_OPTIONS.find((q) => q.value === preferences.defaultExportQuality)?.label}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {QUALITY_OPTIONS.map((option) => {
                  const isActive = preferences.defaultExportQuality === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelectExportQuality(option.value)}
                      className={`py-2.5 px-2 rounded-2xl border text-center transition-all ${
                        isActive
                          ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm'
                          : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold">{option.label}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{option.sublabel}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-800" />

            {/* App Language */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-indigo-400" />
                  <span>App Language</span>
                </span>
                <span className="text-[11px] text-slate-400">
                  {preferences.appLanguage === 'ur' ? 'Urdu (اردو)' : 'English'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {LANGUAGE_OPTIONS.map((option) => {
                  const isActive = preferences.appLanguage === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => handleSelectLanguage(option.value)}
                      className={`py-2.5 px-3 rounded-2xl border flex items-center justify-between transition-all ${
                        isActive
                          ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm'
                          : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-left">
                        <div className="text-xs font-bold">{option.label}</div>
                        {option.nativeLabel !== option.label && (
                          <div className="text-[10px] text-slate-400">{option.nativeLabel}</div>
                        )}
                      </div>
                      {isActive && (
                        <span className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center text-white">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 4. LEGAL & SUPPORT */}
        <section className="space-y-2.5">
          <h2 className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Legal &amp; Support
          </h2>

          <div className="bg-studio-card rounded-3xl border border-slate-800 divide-y divide-slate-800 overflow-hidden shadow-lg">
            <button
              type="button"
              onClick={handleShareApp}
              className="w-full p-4 flex items-center justify-between text-xs font-medium text-slate-200 hover:bg-slate-800/60 transition-colors text-left"
            >
              <span className="flex items-center gap-3">
                <Share2 className="w-4 h-4 text-indigo-400" />
                <span>Share App</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>

            <button
              type="button"
              onClick={() => setIsRateModalOpen(true)}
              className="w-full p-4 flex items-center justify-between text-xs font-medium text-slate-200 hover:bg-slate-800/60 transition-colors text-left"
            >
              <span className="flex items-center gap-3">
                <Star className="w-4 h-4 text-amber-400" />
                <span>Rate Us</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>

            <button
              type="button"
              onClick={() => setLegalSheet('privacy')}
              className="w-full p-4 flex items-center justify-between text-xs font-medium text-slate-200 hover:bg-slate-800/60 transition-colors text-left"
            >
              <span className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-slate-400" />
                <span>Privacy Policy</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>

            <button
              type="button"
              onClick={() => setLegalSheet('terms')}
              className="w-full p-4 flex items-center justify-between text-xs font-medium text-slate-200 hover:bg-slate-800/60 transition-colors text-left"
            >
              <span className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-slate-400" />
                <span>Terms of Service</span>
              </span>
              <ChevronRight className="w-4 h-4 text-slate-500" />
            </button>

            <div className="p-4 flex items-center justify-between text-xs text-slate-400">
              <span>App Version</span>
              <span className="font-medium text-slate-300">Version 1.0.0</span>
            </div>
          </div>
        </section>

        {/* Bottom Banner */}
        <BannerAd />
      </main>

      {/* Rate Us Modal */}
      {isRateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-2xl text-center space-y-4">
            <button
              type="button"
              onClick={() => setIsRateModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
              aria-label="Close rating dialog"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
              <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-white">Enjoying SnapStudio AI?</h3>
              <p className="text-xs text-slate-400 mt-1">
                Tap a star to let us know how your creative studio feels.
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setSelectedStars(star)}
                  className="p-1.5 rounded-xl hover:scale-110 transition-transform"
                  aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                >
                  <Star
                    className={`w-7 h-7 ${
                      star <= selectedStars
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSubmitRating}
              className="w-full py-3 rounded-2xl bg-primary hover:bg-primary-hover text-white font-bold text-xs shadow-lg shadow-indigo-500/25 transition-colors"
            >
              Submit Rating
            </button>
          </div>
        </div>
      )}

      {/* Privacy Policy / Terms of Service Sheet */}
      {legalSheet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-2xl space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                {legalSheet === 'privacy' ? (
                  <>
                    <Shield className="w-4 h-4 text-indigo-400" />
                    <span>Privacy Policy</span>
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 text-indigo-400" />
                    <span>Terms of Service</span>
                  </>
                )}
              </h3>
              <button
                type="button"
                onClick={() => setLegalSheet(null)}
                className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
                aria-label="Close legal information"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto text-xs text-slate-300 leading-relaxed space-y-3 pr-1">
              {legalSheet === 'privacy' ? (
                <>
                  <p>
                    SnapStudio AI respects your privacy. Photos, videos, and saved projects stay under your control on your device unless you explicitly choose to process an edit or share a creation.
                  </p>
                  <p>
                    Account details such as your name and email are used solely to personalize your profile and keep your membership and credits organized.
                  </p>
                  <p>
                    You can sign out at any time from the Account section or remove saved projects directly inside the Projects tab.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    By using SnapStudio AI, you agree to create and export content responsibly and only upload media that you own or have permission to edit.
                  </p>
                  <p>
                    Credits and VIP Pro memberships unlock enhanced AI tools, higher export resolutions, and ad-free studio access. Subscriptions can be managed or canceled anytime.
                  </p>
                  <p>
                    All generated creations exported by you remain yours for personal or creative use in accordance with your active plan.
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setLegalSheet(null)}
              className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Edit Profile & Password Modal */}
      {isEditProfileOpen && user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#1E293B] border border-slate-700 rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-indigo-400" />
                <span>Account Profile &amp; Security</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Email Address (Permanent ID)
                </label>
                <input
                  type="text"
                  disabled
                  value={user.email}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-indigo-500"
                  placeholder="Your Name"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  Update Password (Leave blank to keep current)
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
                    placeholder="New password (min 6 chars)"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditProfileOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="flex-1 py-2.5 rounded-xl bg-[#6366F1] hover:bg-[#4F46E5] text-white text-xs font-bold shadow-md shadow-indigo-500/25"
                >
                  {isSavingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel VIP Pro Confirmation Dialog */}
      {isCancelConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#1E293B] border border-amber-500/40 rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Cancel VIP Pro Plan?</h3>
                <p className="text-[11px] text-slate-400">You will lose unlimited 4K exports and ad-free access.</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
              Are you sure you want to cancel your active VIP Pro subscription? You will be reverted to standard credits balance.
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setIsCancelConfirmOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer"
              >
                Keep VIP Pro
              </button>
              <button
                type="button"
                onClick={handleConfirmCancelPro}
                className="py-2.5 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-semibold transition-colors cursor-pointer"
              >
                Yes, Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
