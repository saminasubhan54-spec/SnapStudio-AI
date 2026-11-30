import { Capacitor } from '@capacitor/core';

export interface SubscriptionPlan {
  id: 'weekly' | 'monthly' | 'yearly';
  title: string;
  durationLabel: string;
  price: string;
  periodText: string;
  badge?: string;
  savePercent?: number;
  featured?: boolean;
}

export const PRO_PLANS: SubscriptionPlan[] = [
  {
    id: 'weekly',
    title: 'Weekly Access',
    durationLabel: '1 Week',
    price: '$4.99',
    periodText: '/ week',
  },
  {
    id: 'yearly',
    title: 'Annual VIP',
    durationLabel: '1 Year',
    price: '$49.99',
    periodText: '/ year',
    badge: 'BEST VALUE',
    savePercent: 65,
    featured: true,
  },
  {
    id: 'monthly',
    title: 'Monthly Pro',
    durationLabel: '1 Month',
    price: '$14.99',
    periodText: '/ month',
    savePercent: 25,
  },
];

export const PRO_PERKS = [
  'Unlimited AI Photo & Video creations',
  '4K Ultra HD Exports with zero watermark',
  'Zero Ads across all screens & tools',
  'Exclusive Cyberpunk, Anime & Studio styles',
  'Faster priority video & photo processing',
  'Full commercial usage rights'
];

// Official Google AdMob Test Ad Unit IDs (used automatically when .env IDs are not set)
const TEST_ADMOB_IDS = {
  androidBannerId: 'ca-app-pub-3940256099942544/6300978111',
  androidInterstitialId: 'ca-app-pub-3940256099942544/1033173712',
  androidRewardedId: 'ca-app-pub-3940256099942544/5224354917',
  iosBannerId: 'ca-app-pub-3940256099942544/2934735716',
  iosInterstitialId: 'ca-app-pub-3940256099942544/4411468910',
  iosRewardedId: 'ca-app-pub-3940256099942544/1712485313',
};

const envBannerId = import.meta.env.VITE_ADMOB_BANNER_ID?.trim() || '';
const envInterstitialId = import.meta.env.VITE_ADMOB_INTERSTITIAL_ID?.trim() || '';
const envRewardedId = import.meta.env.VITE_ADMOB_REWARDED_ID?.trim() || '';

// AdMob Configuration (reads production IDs from .env, defaults to official test IDs)
export const ADMOB_CONFIG = {
  isTesting: !envBannerId && !envInterstitialId && !envRewardedId,
  androidBannerId: envBannerId || TEST_ADMOB_IDS.androidBannerId,
  androidInterstitialId: envInterstitialId || TEST_ADMOB_IDS.androidInterstitialId,
  androidRewardedId: envRewardedId || TEST_ADMOB_IDS.androidRewardedId,
  iosBannerId: envBannerId || TEST_ADMOB_IDS.iosBannerId,
  iosInterstitialId: envInterstitialId || TEST_ADMOB_IDS.iosInterstitialId,
  iosRewardedId: envRewardedId || TEST_ADMOB_IDS.iosRewardedId,
};

class MonetizationService {
  private isInitialized = false;
  private isNative = Capacitor.isNativePlatform();

  private async getAdMobPlugin(): Promise<any> {
    if (!this.isNative) return null;
    try {
      // Check Capacitor registered plugins first
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const registered = (Capacitor as any).Plugins?.AdMob;
      if (registered) return registered;

      // Dynamic import with vite-ignore to prevent bundler failure when building for web
      const pluginName = '@capacitor-community/admob';
      const mod = await import(/* @vite-ignore */ pluginName);
      return mod.AdMob || mod.default || mod;
    } catch {
      return null;
    }
  }

  async initialize() {
    if (this.isInitialized) return;
    
    if (this.isNative) {
      try {
        const AdMob = await this.getAdMobPlugin();
        if (AdMob?.initialize) {
          await AdMob.initialize({
            initializeForTesting: ADMOB_CONFIG.isTesting,
          });
          console.log(
            `[AdMob] Native AdMob initialized (${ADMOB_CONFIG.isTesting ? 'test mode' : 'production IDs'})`
          );
        }
      } catch (err) {
        console.warn('[AdMob] Native AdMob not loaded:', err);
      }
    } else {
      console.log('[AdMob] Running in Web/PWA mode: using built-in interactive simulator');
    }
    this.isInitialized = true;
  }

  // Show Interstitial (e.g., after export completion)
  async showPostExportInterstitial(): Promise<boolean> {
    if (this.isNative) {
      try {
        const AdMob = await this.getAdMobPlugin();
        if (AdMob?.prepareInterstitial && AdMob?.showInterstitial) {
          const adId = Capacitor.getPlatform() === 'ios'
            ? ADMOB_CONFIG.iosInterstitialId
            : ADMOB_CONFIG.androidInterstitialId;

          await AdMob.prepareInterstitial({
            adId,
            isTesting: ADMOB_CONFIG.isTesting,
          });
          await AdMob.showInterstitial();
          return true;
        }
      } catch (e) {
        console.warn('[AdMob] Failed showing native interstitial', e);
      }
    }
    console.log('[AdMob] Interstitial completed (web simulator or native fallback)');
    return true;
  }

  // Show Rewarded Video Ad on native platforms; returns true if native ad granted reward, false to fall back to web modal
  async showRewardedAd(): Promise<boolean> {
    if (!this.isNative) return false;
    try {
      const AdMob = await this.getAdMobPlugin();
      if (AdMob?.prepareRewardVideoAd && AdMob?.showRewardVideoAd) {
        const adId = Capacitor.getPlatform() === 'ios'
          ? ADMOB_CONFIG.iosRewardedId
          : ADMOB_CONFIG.androidRewardedId;

        await AdMob.prepareRewardVideoAd({
          adId,
          isTesting: ADMOB_CONFIG.isTesting,
        });
        const rewardItem = await AdMob.showRewardVideoAd();
        return Boolean(rewardItem);
      }
    } catch (e) {
      console.warn('[AdMob] Failed showing native rewarded ad, falling back to in-app player', e);
    }
    return false;
  }

  // Show Banner at bottom of browse screens
  async showBannerAd(): Promise<void> {
    if (this.isNative) {
      try {
        const AdMob = await this.getAdMobPlugin();
        if (AdMob?.showBanner) {
          const adId = Capacitor.getPlatform() === 'ios'
            ? ADMOB_CONFIG.iosBannerId
            : ADMOB_CONFIG.androidBannerId;

          await AdMob.showBanner({
            adId,
            adSize: 'BANNER',
            position: 'BOTTOM_CENTER',
            margin: 64, // Above tab bar
            isTesting: ADMOB_CONFIG.isTesting,
          });
        }
      } catch (e) {
        console.warn('[AdMob] Failed to show native banner', e);
      }
    }
  }

  async hideBannerAd(): Promise<void> {
    if (this.isNative) {
      try {
        const AdMob = await this.getAdMobPlugin();
        if (AdMob?.hideBanner) {
          await AdMob.hideBanner();
        }
      } catch (e) {
        console.warn('[AdMob] Failed to hide banner', e);
      }
    }
  }
}

export const monetizationService = new MonetizationService();
