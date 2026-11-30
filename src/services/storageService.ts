import Dexie, { type EntityTable } from 'dexie';
import { Preferences } from '@capacitor/preferences';
import type { SavedProject, UserCredits, AuthState, UserProfile, AppPreferences } from '../types';

// Dexie Database definition for projects
export class SnapStudioDatabase extends Dexie {
  projects!: EntityTable<SavedProject, 'id'>;

  constructor() {
    super('SnapStudioDB');
    this.version(1).stores({
      projects: 'id, title, type, appliedTool, createdAt, resolution'
    });
  }
}

export const db = new SnapStudioDatabase();

// Preferences Keys
const CREDITS_KEY = 'snapstudio_user_credits';
const AUTH_STATE_KEY = 'snapstudio_auth_state';
const ACCOUNTS_KEY = 'snapstudio_local_accounts';
const APP_PREFERENCES_KEY = 'snapstudio_app_preferences';

const DEFAULT_APP_PREFERENCES: AppPreferences = {
  defaultExportQuality: '1080p',
  appLanguage: 'en',
};

export interface StoredAccountRecord {
  name: string;
  email: string;
  passwordHash: string;
  provider: 'email' | 'google';
  createdAt: number;
}

const DEFAULT_AUTH_STATE: AuthState = {
  user: null,
  isAuthenticated: false,
  hasSkippedAuth: false,
};

const DEFAULT_CREDITS: UserCredits = {
  balance: 5, // Starts with 5 free AI credits as required
  isPro: false,
  proPlan: null,
  proExpiresAt: null,
  rewardedAdsWatched: 0,
  lifetimeGenerations: 0,
};

function computeFallbackHash(value: string): string {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return `fb_${Math.abs(hash).toString(16)}`;
}

async function hashCredential(value: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const data = new TextEncoder().encode(value);
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback below when subtle crypto is unavailable in non-secure contexts
  }
  return computeFallbackHash(value);
}

export const StorageService = {
  // Load user credits and subscription state
  async getUserCredits(): Promise<UserCredits> {
    try {
      const { value } = await Preferences.get({ key: CREDITS_KEY });
      if (value) {
        return { ...DEFAULT_CREDITS, ...JSON.parse(value) };
      }
    } catch (e) {
      console.warn('Error reading preferences, falling back to default', e);
    }
    return DEFAULT_CREDITS;
  },

  // Save user credits and subscription state
  async saveUserCredits(credits: UserCredits): Promise<void> {
    try {
      await Preferences.set({
        key: CREDITS_KEY,
        value: JSON.stringify(credits)
      });
    } catch (e) {
      console.error('Error saving user credits to preferences', e);
    }
  },

  async getAppPreferences(): Promise<AppPreferences> {
    try {
      const { value } = await Preferences.get({ key: APP_PREFERENCES_KEY });
      if (value) {
        const parsed = JSON.parse(value) as Partial<AppPreferences>;
        const quality = parsed.defaultExportQuality;
        const language = parsed.appLanguage;
        return {
          defaultExportQuality:
            quality === '720p' || quality === '1080p' || quality === '4k'
              ? quality
              : DEFAULT_APP_PREFERENCES.defaultExportQuality,
          appLanguage:
            language === 'en' || language === 'ur'
              ? language
              : DEFAULT_APP_PREFERENCES.appLanguage,
        };
      }
    } catch (e) {
      console.warn('Error reading app preferences', e);
    }
    return DEFAULT_APP_PREFERENCES;
  },

  async saveAppPreferences(prefs: AppPreferences): Promise<void> {
    try {
      await Preferences.set({
        key: APP_PREFERENCES_KEY,
        value: JSON.stringify(prefs),
      });
    } catch (e) {
      console.error('Error saving app preferences', e);
    }
  },

  // Load persisted auth state
  async getAuthState(): Promise<AuthState> {
    try {
      const { value } = await Preferences.get({ key: AUTH_STATE_KEY });
      if (value) {
        const parsed = JSON.parse(value) as Partial<AuthState>;
        return {
          user: parsed.user ?? null,
          isAuthenticated: Boolean(parsed.isAuthenticated && parsed.user),
          hasSkippedAuth: Boolean(parsed.hasSkippedAuth),
        };
      }
    } catch (e) {
      console.warn('Error reading auth state from preferences', e);
    }
    return DEFAULT_AUTH_STATE;
  },

  // Save persisted auth state
  async saveAuthState(authState: AuthState): Promise<void> {
    try {
      await Preferences.set({
        key: AUTH_STATE_KEY,
        value: JSON.stringify(authState),
      });
    } catch (e) {
      console.error('Error saving auth state to preferences', e);
    }
  },

  async getStoredAccounts(): Promise<StoredAccountRecord[]> {
    try {
      const { value } = await Preferences.get({ key: ACCOUNTS_KEY });
      if (value) {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch (e) {
      console.warn('Error reading accounts from preferences', e);
    }
    return [];
  },

  async saveStoredAccounts(accounts: StoredAccountRecord[]): Promise<void> {
    try {
      await Preferences.set({
        key: ACCOUNTS_KEY,
        value: JSON.stringify(accounts),
      });
    } catch (e) {
      console.error('Error saving accounts to preferences', e);
    }
  },

  async registerAccount(
    name: string,
    email: string,
    password: string
  ): Promise<{ ok: boolean; user?: UserProfile; error?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();
    const accounts = await this.getStoredAccounts();

    if (accounts.some((acc) => acc.email.toLowerCase() === normalizedEmail)) {
      return {
        ok: false,
        error: 'An account with this email already exists. Try signing in instead.',
      };
    }

    const createdAt = Date.now();
    const passwordHash = await hashCredential(password);
    const newRecord: StoredAccountRecord = {
      name: trimmedName,
      email: normalizedEmail,
      passwordHash,
      provider: 'email',
      createdAt,
    };

    try {
      await this.saveStoredAccounts([...accounts, newRecord]);
    } catch (e) {
      console.error('Error saving account record', e);
      return { ok: false, error: 'Unable to save your account right now. Please try again.' };
    }

    return {
      ok: true,
      user: {
        name: trimmedName,
        email: normalizedEmail,
        provider: 'email',
        createdAt,
      },
    };
  },

  async verifyAccount(
    email: string,
    password: string
  ): Promise<{ ok: boolean; user?: UserProfile; error?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = await this.getStoredAccounts();
    const existingIndex = accounts.findIndex((acc) => acc.email.toLowerCase() === normalizedEmail);

    if (existingIndex === -1) {
      return {
        ok: false,
        error: 'No account found with this email. Create an account to get started.',
      };
    }

    const existing = accounts[existingIndex];
    const primaryHash = await hashCredential(password);
    const fallbackHash = computeFallbackHash(password);
    const isMatch =
      existing.passwordHash === primaryHash ||
      existing.passwordHash === fallbackHash ||
      existing.passwordHash === password;

    if (!isMatch) {
      return {
        ok: false,
        error: 'Incorrect password. Please double-check and try again.',
      };
    }

    // Auto-upgrade legacy or fallback hash to strong hash if possible
    if (existing.passwordHash !== primaryHash && primaryHash.length === 64) {
      accounts[existingIndex].passwordHash = primaryHash;
      await this.saveStoredAccounts(accounts);
    }

    return {
      ok: true,
      user: {
        name: existing.name,
        email: existing.email,
        provider: existing.provider,
        createdAt: existing.createdAt,
      },
    };
  },

  async resetPassword(
    email: string,
    newPassword: string
  ): Promise<{ ok: boolean; user?: UserProfile; error?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = await this.getStoredAccounts();
    const existingIndex = accounts.findIndex((acc) => acc.email.toLowerCase() === normalizedEmail);

    if (existingIndex === -1) {
      return {
        ok: false,
        error: 'No account found with this email address.',
      };
    }

    if (newPassword.length < 6) {
      return {
        ok: false,
        error: 'Password must be at least 6 characters long.',
      };
    }

    const passwordHash = await hashCredential(newPassword);
    accounts[existingIndex].passwordHash = passwordHash;
    await this.saveStoredAccounts(accounts);

    return {
      ok: true,
      user: {
        name: accounts[existingIndex].name,
        email: accounts[existingIndex].email,
        provider: accounts[existingIndex].provider,
        createdAt: accounts[existingIndex].createdAt,
      },
    };
  },

  async updateProfileName(
    email: string,
    newName: string
  ): Promise<{ ok: boolean; user?: UserProfile; error?: string }> {
    const trimmedName = newName.trim();
    if (!trimmedName || trimmedName.length < 2) {
      return { ok: false, error: 'Name must be at least 2 characters long.' };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const accounts = await this.getStoredAccounts();
    const existingIndex = accounts.findIndex((acc) => acc.email.toLowerCase() === normalizedEmail);

    if (existingIndex !== -1) {
      accounts[existingIndex].name = trimmedName;
      await this.saveStoredAccounts(accounts);
    }

    return {
      ok: true,
      user: {
        name: trimmedName,
        email: normalizedEmail,
        provider: existingIndex !== -1 ? accounts[existingIndex].provider : 'email',
      },
    };
  },

  async registerOrUpdateGoogleAccount(
    name: string,
    email: string
  ): Promise<{ ok: boolean; user: UserProfile; error?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim() || 'Studio Creator';
    const accounts = await this.getStoredAccounts();
    const existingIndex = accounts.findIndex((acc) => acc.email.toLowerCase() === normalizedEmail);

    const createdAt = Date.now();
    if (existingIndex === -1) {
      const newRecord: StoredAccountRecord = {
        name: trimmedName,
        email: normalizedEmail,
        passwordHash: 'google_oauth_verified',
        provider: 'google',
        createdAt,
      };
      await this.saveStoredAccounts([...accounts, newRecord]);
    } else {
      accounts[existingIndex].name = trimmedName;
      accounts[existingIndex].provider = 'google';
      await this.saveStoredAccounts(accounts);
    }

    return {
      ok: true,
      user: {
        name: trimmedName,
        email: normalizedEmail,
        provider: 'google',
        createdAt: existingIndex !== -1 ? accounts[existingIndex].createdAt : createdAt,
      },
    };
  },

  // Dexie project operations
  async getAllProjects(): Promise<SavedProject[]> {
    try {
      return await db.projects.orderBy('createdAt').reverse().toArray();
    } catch (e) {
      console.error('Error getting projects from db', e);
      return [];
    }
  },

  async saveProject(project: SavedProject): Promise<void> {
    try {
      await db.projects.put(project);
    } catch (e) {
      console.error('Error saving project to db', e);
    }
  },

  async deleteProject(id: string): Promise<void> {
    try {
      await db.projects.delete(id);
    } catch (e) {
      console.error('Error deleting project from db', e);
    }
  },

  async clearAllProjects(): Promise<void> {
    try {
      await db.projects.clear();
    } catch (e) {
      console.error('Error clearing projects from db', e);
    }
  }
};
