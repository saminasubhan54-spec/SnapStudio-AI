import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { SavedProject, UserCredits, MediaType, AIToolId, AspectRatio, UserProfile, AuthState, AppPreferences, MotionEffectId, StoryScene } from '../types';
import { StorageService } from '../services/storageService';
import { monetizationService } from '../services/monetizationService';

export interface ActiveMediaItem {
  url: string;
  originalUrl: string;
  type: MediaType;
  filename?: string;
  aspectRatio: AspectRatio;
  appliedTool?: AIToolId;
  previewUrl?: string;
  // Eraser mask or overlays
  maskDataUrl?: string;
  // Subtitle / captions settings
  captionStyleId?: string;
  captionText?: string;
  // Background remover choice
  bgType?: 'transparent' | 'color' | 'image';
  bgValue?: string;
  // Style filter
  filterId?: string;
  cssFilter?: string;
  // Beat sync
  beatTemplateId?: string;
  // Text / Story to Video & Motion Animator
  storyScript?: string;
  autoGenerateStory?: boolean;
  motionEffect?: MotionEffectId;
  storyScenes?: StoryScene[];
}

interface AppContextType {
  userCredits: UserCredits;
  addCredits: (amount: number, reason?: string) => Promise<void>;
  deductCredits: (amount: number) => Promise<boolean>;
  refundCredits: (amount: number, reason?: string) => Promise<void>;
  activatePro: (plan: 'weekly' | 'monthly' | 'yearly') => Promise<void>;
  cancelPro: () => Promise<void>;
  
  // Media in editor
  activeMedia: ActiveMediaItem | null;
  setActiveMedia: (media: ActiveMediaItem | null) => void;
  updateActiveMedia: (updates: Partial<ActiveMediaItem>) => void;
  
  // Projects
  savedProjects: SavedProject[];
  loadProjects: () => Promise<void>;
  saveProjectToHistory: (project: SavedProject) => Promise<void>;
  removeProject: (id: string) => Promise<void>;
  
  // Modals & Monetization UI
  isProModalOpen: boolean;
  setIsProModalOpen: (open: boolean) => void;
  
  // Rewarded Ad trigger & callback
  isAdPlaying: boolean;
  adPurpose: 'credits' | 'export_unlock' | null;
  triggerRewardedAd: (purpose: 'credits' | 'export_unlock', onCompleted?: () => void) => void;
  closeAdPlayer: (rewardGranted: boolean) => void;

  // Feedback Notification
  toastMessage: string | null;
  showToast: (msg: string) => void;
  clearToast: () => void;

  // User Authentication & Onboarding
  user: UserProfile | null;
  isAuthenticated: boolean;
  hasSkippedAuth: boolean;
  isAuthLoaded: boolean;
  isAuthRequested: boolean;
  signUp: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  resetPassword: (email: string, newPassword: string) => Promise<{ ok: boolean; error?: string }>;
  updateProfileName: (newName: string) => Promise<{ ok: boolean; error?: string }>;
  continueWithGoogle: (customEmail?: string, customName?: string) => Promise<{ ok: boolean; error?: string }>;
  skipAuth: () => Promise<void>;
  signOut: () => Promise<void>;
  requestAuth: () => void;
  cancelAuth: () => void;

  // App Preferences
  preferences: AppPreferences;
  updatePreferences: (updates: Partial<AppPreferences>) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [userCredits, setUserCredits] = useState<UserCredits>({
    balance: 5,
    isPro: false,
    proPlan: null,
    proExpiresAt: null,
    rewardedAdsWatched: 0,
    lifetimeGenerations: 0,
  });

  const [activeMedia, setActiveMedia] = useState<ActiveMediaItem | null>(null);
  const [savedProjects, setSavedProjects] = useState<SavedProject[]>([]);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  
  // Rewarded Ad state
  const [isAdPlaying, setIsAdPlaying] = useState(false);
  const [adPurpose, setAdPurpose] = useState<'credits' | 'export_unlock' | null>(null);
  const [adSuccessCallback, setAdSuccessCallback] = useState<(() => void) | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Auth State
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasSkippedAuth, setHasSkippedAuth] = useState(false);
  const [isAuthLoaded, setIsAuthLoaded] = useState(false);
  const [isAuthRequested, setIsAuthRequested] = useState(false);

  // App Preferences
  const [preferences, setPreferences] = useState<AppPreferences>({
    defaultExportQuality: '1080p',
    appLanguage: 'en',
  });

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const clearToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  // Initialize credits, auth state, and load projects from storage
  const loadProjects = useCallback(async () => {
    const list = await StorageService.getAllProjects();
    setSavedProjects(list);
  }, []);

  useEffect(() => {
    async function init() {
      const [storedCredits, storedAuth, storedPrefs] = await Promise.all([
        StorageService.getUserCredits(),
        StorageService.getAuthState(),
        StorageService.getAppPreferences(),
      ]);
      setUserCredits(storedCredits);
      setUser(storedAuth.user);
      setIsAuthenticated(storedAuth.isAuthenticated);
      setHasSkippedAuth(storedAuth.hasSkippedAuth);
      setPreferences(storedPrefs);
      setIsAuthLoaded(true);
      await loadProjects();
    }
    init();
  }, [loadProjects]);

  const persistAuth = useCallback(async (nextAuth: AuthState) => {
    setUser(nextAuth.user);
    setIsAuthenticated(nextAuth.isAuthenticated);
    setHasSkippedAuth(nextAuth.hasSkippedAuth);
    setIsAuthRequested(false);
    await StorageService.saveAuthState(nextAuth);
  }, []);

  const signUp = useCallback(
    async (name: string, email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const result = await StorageService.registerAccount(name, email, password);
      if (!result.ok || !result.user) {
        return { ok: false, error: result.error || 'Could not create your account.' };
      }
      await persistAuth({
        user: result.user,
        isAuthenticated: true,
        hasSkippedAuth: false,
      });
      showToast(`Welcome to SnapStudio AI, ${result.user.name}! ✨`);
      return { ok: true };
    },
    [persistAuth, showToast]
  );

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; error?: string }> => {
      const result = await StorageService.verifyAccount(email, password);
      if (!result.ok || !result.user) {
        return { ok: false, error: result.error || 'Unable to sign in.' };
      }
      await persistAuth({
        user: result.user,
        isAuthenticated: true,
        hasSkippedAuth: false,
      });
      showToast(`Welcome back, ${result.user.name}!`);
      return { ok: true };
    },
    [persistAuth, showToast]
  );

  const continueWithGoogle = useCallback(
    async (customEmail?: string, customName?: string): Promise<{ ok: boolean; error?: string }> => {
      const email = customEmail?.trim() || 'saminasubhan54@gmail.com';
      const name = customName?.trim() || (email.includes('@') ? email.split('@')[0] : 'Studio Creator');
      const result = await StorageService.registerOrUpdateGoogleAccount(name, email);
      await persistAuth({
        user: result.user,
        isAuthenticated: true,
        hasSkippedAuth: false,
      });
      showToast(`Signed in with Google as ${result.user.name}! ✨`);
      return { ok: true };
    },
    [persistAuth, showToast]
  );

  const resetPassword = useCallback(
    async (email: string, newPassword: string): Promise<{ ok: boolean; error?: string }> => {
      const result = await StorageService.resetPassword(email, newPassword);
      if (!result.ok || !result.user) {
        return { ok: false, error: result.error || 'Could not reset password.' };
      }
      await persistAuth({
        user: result.user,
        isAuthenticated: true,
        hasSkippedAuth: false,
      });
      showToast(`Password updated! Welcome back, ${result.user.name}.`);
      return { ok: true };
    },
    [persistAuth, showToast]
  );

  const updateProfileName = useCallback(
    async (newName: string): Promise<{ ok: boolean; error?: string }> => {
      if (!user?.email) {
        return { ok: false, error: 'No active user found.' };
      }
      const result = await StorageService.updateProfileName(user.email, newName);
      if (!result.ok || !result.user) {
        return { ok: false, error: result.error || 'Could not update name.' };
      }
      setUser(result.user);
      await StorageService.saveAuthState({
        user: result.user,
        isAuthenticated: true,
        hasSkippedAuth: false,
      });
      showToast(`Profile name updated to ${result.user.name}!`);
      return { ok: true };
    },
    [user, showToast]
  );

  const skipAuth = useCallback(async () => {
    await persistAuth({
      user: null,
      isAuthenticated: false,
      hasSkippedAuth: true,
    });
  }, [persistAuth]);

  const signOut = useCallback(async () => {
    await persistAuth({
      user: null,
      isAuthenticated: false,
      hasSkippedAuth: true,
    });
    showToast('You have been signed out.');
  }, [persistAuth, showToast]);

  const requestAuth = useCallback(() => {
    setIsAuthRequested(true);
  }, []);

  const cancelAuth = useCallback(() => {
    setIsAuthRequested(false);
  }, []);

  const updatePreferences = useCallback(async (updates: Partial<AppPreferences>) => {
    setPreferences((prev) => {
      const next: AppPreferences = { ...prev, ...updates };
      StorageService.saveAppPreferences(next);
      return next;
    });
  }, []);

  const addCredits = useCallback(async (amount: number, reason?: string) => {
    setUserCredits(prev => {
      const updated: UserCredits = {
        ...prev,
        balance: prev.balance + amount,
        rewardedAdsWatched: reason === 'ad' ? prev.rewardedAdsWatched + 1 : prev.rewardedAdsWatched
      };
      StorageService.saveUserCredits(updated);
      return updated;
    });
    if (reason) {
      showToast(`+${amount} Credits added! 🎉`);
    }
  }, [showToast]);

  const deductCredits = useCallback(async (amount: number): Promise<boolean> => {
    if (userCredits.isPro) {
      // Pro users have unlimited generations
      setUserCredits(prev => {
        const updated = { ...prev, lifetimeGenerations: prev.lifetimeGenerations + 1 };
        StorageService.saveUserCredits(updated);
        return updated;
      });
      return true;
    }

    if (userCredits.balance < amount) {
      showToast('Insufficient credits. Watch an ad or upgrade to Pro!');
      return false;
    }

    setUserCredits(prev => {
      const updated: UserCredits = {
        ...prev,
        balance: Math.max(0, prev.balance - amount),
        lifetimeGenerations: prev.lifetimeGenerations + 1
      };
      StorageService.saveUserCredits(updated);
      return updated;
    });
    return true;
  }, [userCredits.isPro, userCredits.balance, showToast]);

  const refundCredits = useCallback(async (amount: number, reason?: string) => {
    if (userCredits.isPro) return;
    setUserCredits(prev => {
      const updated: UserCredits = {
        ...prev,
        balance: prev.balance + amount,
        lifetimeGenerations: Math.max(0, prev.lifetimeGenerations - 1)
      };
      StorageService.saveUserCredits(updated);
      return updated;
    });
    if (reason) {
      showToast(reason);
    }
  }, [userCredits.isPro, showToast]);

  const activatePro = useCallback(async (plan: 'weekly' | 'monthly' | 'yearly') => {
    const expiresAt = Date.now() + (plan === 'weekly' ? 7 : plan === 'monthly' ? 30 : 365) * 24 * 60 * 60 * 1000;
    const updated: UserCredits = {
      ...userCredits,
      isPro: true,
      proPlan: plan,
      proExpiresAt: expiresAt,
      balance: userCredits.balance + 50 // bonus credits
    };
    setUserCredits(updated);
    await StorageService.saveUserCredits(updated);
    showToast(`Welcome to SnapStudio Pro! 👑 Unlimited AI unlocked.`);
  }, [userCredits, showToast]);

  const cancelPro = useCallback(async () => {
    const updated: UserCredits = {
      ...userCredits,
      isPro: false,
      proPlan: null,
      proExpiresAt: null
    };
    setUserCredits(updated);
    await StorageService.saveUserCredits(updated);
    showToast('Pro subscription reverted');
  }, [userCredits, showToast]);

  const updateActiveMedia = useCallback((updates: Partial<ActiveMediaItem>) => {
    setActiveMedia(prev => {
      if (!prev) return null;
      return { ...prev, ...updates };
    });
  }, []);

  const saveProjectToHistory = useCallback(async (project: SavedProject) => {
    await StorageService.saveProject(project);
    await loadProjects();
    showToast('Project saved to your gallery! 🎨');
  }, [loadProjects, showToast]);

  const removeProject = useCallback(async (id: string) => {
    await StorageService.deleteProject(id);
    await loadProjects();
    showToast('Project removed');
  }, [loadProjects, showToast]);

  const triggerRewardedAd = useCallback((purpose: 'credits' | 'export_unlock', onCompleted?: () => void) => {
    monetizationService.showRewardedAd().then((nativeGranted) => {
      if (nativeGranted) {
        if (purpose === 'credits') {
          addCredits(2, 'ad');
        } else if (purpose === 'export_unlock') {
          showToast('Ad completed! HD / No Watermark export unlocked! 🎁');
        }
        onCompleted?.();
        return;
      }
      setAdPurpose(purpose);
      setAdSuccessCallback(() => onCompleted || null);
      setIsAdPlaying(true);
    });
  }, [addCredits, showToast]);

  const closeAdPlayer = useCallback((rewardGranted: boolean) => {
    setIsAdPlaying(false);
    if (rewardGranted) {
      if (adPurpose === 'credits') {
        addCredits(2, 'ad');
      } else if (adPurpose === 'export_unlock') {
        showToast('Ad completed! HD / No Watermark export unlocked! 🎁');
      }
      if (adSuccessCallback) {
        adSuccessCallback();
      }
    }
    setAdPurpose(null);
    setAdSuccessCallback(null);
  }, [adPurpose, addCredits, adSuccessCallback, showToast]);

  return (
    <AppContext.Provider
      value={{
        userCredits,
        addCredits,
        deductCredits,
        refundCredits,
        activatePro,
        cancelPro,
        activeMedia,
        setActiveMedia,
        updateActiveMedia,
        savedProjects,
        loadProjects,
        saveProjectToHistory,
        removeProject,
        isProModalOpen,
        setIsProModalOpen,
        isAdPlaying,
        adPurpose,
        triggerRewardedAd,
        closeAdPlayer,
        toastMessage,
        showToast,
        clearToast,
        user,
        isAuthenticated,
        hasSkippedAuth,
        isAuthLoaded,
        isAuthRequested,
        signUp,
        signIn,
        resetPassword,
        updateProfileName,
        continueWithGoogle,
        skipAuth,
        signOut,
        requestAuth,
        cancelAuth,
        preferences,
        updatePreferences,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
