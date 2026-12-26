import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User as FirebaseUser } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import type { DailyWorshipDay, FavouriteVerseRecord, MemorizedSurahRecord } from '../db/schema';

export type NavSection =
  | 'home'
  | 'quran'
  | 'deen'
  | 'duas'
  | 'wisdom'
  | 'learn'
  | 'prophets'
  | 'history'
  | 'zakat'
  | 'discover'
  | 'studio'
  | 'noor'
  | 'account';

export interface UserPreferences {
  displayName: string;
  preferredLanguage: 'en' | 'ur' | 'ta';
  preferredCity: string;
  latitude: number;
  longitude: number;
  calculationMethod: string;
  asrMethod: 'Shafi' | 'Hanafi';
  shareAnalytics: boolean;
}

export interface UserProgressState {
  lastSurah: number;
  lastAyah: number;
  arabicFontSize: number;
  bookmarkedSurahs: number[];
  favouriteVerses: FavouriteVerseRecord[];
  memorizedSurahs: Record<string, MemorizedSurahRecord>;
  bookmarkedDuas: string[];
  savedWisdomIds: string[];
  completedLessons: string[];
  quizScores: Record<string, number>;
  dailyWorship: Record<string, DailyWorshipDay>;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  displayName: '',
  preferredLanguage: 'en',
  preferredCity: 'Udumalaipettai, Tamil Nadu, India',
  latitude: 10.5839,
  longitude: 77.25,
  calculationMethod: 'Karachi',
  asrMethod: 'Hanafi',
  shareAnalytics: false,
};

const DEFAULT_PROGRESS: UserProgressState = {
  lastSurah: 1,
  lastAyah: 1,
  arabicFontSize: 30,
  bookmarkedSurahs: [1, 36, 67],
  favouriteVerses: [],
  memorizedSurahs: {
    '1': { status: 'memorized', ayahsMemorized: 7, totalAyahs: 7 },
    '112': { status: 'memorized', ayahsMemorized: 4, totalAyahs: 4 },
  },
  bookmarkedDuas: ['morning-1', 'forgiveness-1'],
  savedWisdomIds: ['w-patience'],
  completedLessons: [],
  quizScores: {},
  dailyWorship: {},
};

const PREFS_STORAGE_KEY = 'one_ummah_prefs_v1';
const PROGRESS_STORAGE_KEY = 'one_ummah_progress_v1';
const THEME_STORAGE_KEY = 'one_ummah_theme_v1';
const HANAFI_MIGRATION_KEY = 'one_ummah_asr_hanafi_v1';

interface UmmahContextValue {
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  firebaseUser: FirebaseUser | null;
  authLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  getToken: () => Promise<string | null>;
  preferences: UserPreferences;
  updatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
  progress: UserProgressState;
  updateProgress: (patch: Partial<UserProgressState>) => void;
  syncStatus: 'local' | 'synced' | 'syncing' | 'error';
  openSurahAt: (surahNumber: number, ayahNumber?: number) => void;
}

const UmmahContext = createContext<UmmahContextValue | null>(null);

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export function UmmahProvider({ children }: { children: React.ReactNode }) {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'local' | 'synced' | 'syncing' | 'error'>('local');

  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    const loaded = loadLocal(PREFS_STORAGE_KEY, DEFAULT_PREFERENCES);
    try {
      if (!localStorage.getItem(HANAFI_MIGRATION_KEY)) {
        const migrated: UserPreferences = { ...loaded, asrMethod: 'Hanafi' };
        localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(migrated));
        localStorage.setItem(HANAFI_MIGRATION_KEY, '1');
        return migrated;
      }
    } catch {
      return { ...loaded, asrMethod: 'Hanafi' };
    }
    return loaded;
  });
  const [progress, setProgress] = useState<UserProgressState>(() =>
    loadLocal(PROGRESS_STORAGE_KEY, DEFAULT_PROGRESS)
  );

  // Sync theme class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const getToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    try {
      return await auth.currentUser.getIdToken();
    } catch {
      return null;
    }
  }, []);

  // Listen to Firebase Auth state & load persisted PostgreSQL profile/progress
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);
      if (!user) {
        setSyncStatus('local');
        return;
      }
      try {
        setSyncStatus('syncing');
        const token = await user.getIdToken();
        const res = await fetch('/api/user/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Could not sync profile');
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (!contentType.includes('application/json')) {
          setSyncStatus('local');
          return;
        }
        const data = await res.json();
        if (data.user) {
          setPreferences((prev) => ({
            ...prev,
            displayName: data.user.displayName || user.displayName || prev.displayName,
            preferredLanguage: (data.user.preferredLanguage as any) || prev.preferredLanguage,
            preferredCity: data.user.preferredCity || prev.preferredCity,
            latitude: typeof data.user.latitude === 'number' ? data.user.latitude : prev.latitude,
            longitude: typeof data.user.longitude === 'number' ? data.user.longitude : prev.longitude,
            calculationMethod: data.user.calculationMethod || prev.calculationMethod,
            asrMethod:
              prev.asrMethod === 'Hanafi' && data.user.asrMethod === 'Shafi'
                ? 'Hanafi'
                : (data.user.asrMethod as any) || prev.asrMethod,
            shareAnalytics: Boolean(data.user.shareAnalytics),
          }));
        }
        if (data.progress) {
          setProgress((prev) => ({
            ...prev,
            lastSurah: data.progress.lastSurah ?? prev.lastSurah,
            lastAyah: data.progress.lastAyah ?? prev.lastAyah,
            arabicFontSize: data.progress.arabicFontSize ?? prev.arabicFontSize,
            bookmarkedSurahs: data.progress.bookmarkedSurahs ?? prev.bookmarkedSurahs,
            favouriteVerses: data.progress.favouriteVerses ?? prev.favouriteVerses,
            memorizedSurahs: data.progress.memorizedSurahs ?? prev.memorizedSurahs,
            bookmarkedDuas: data.progress.bookmarkedDuas ?? prev.bookmarkedDuas,
            savedWisdomIds: data.progress.savedWisdomIds ?? prev.savedWisdomIds,
            completedLessons: data.progress.completedLessons ?? prev.completedLessons,
            quizScores: data.progress.quizScores ?? prev.quizScores,
            dailyWorship: data.progress.dailyWorship ?? prev.dailyWorship,
          }));
        }
        setSyncStatus('synced');
      } catch (err) {
        console.error('Failed to load cloud user profile:', err);
        setSyncStatus('error');
      }
    });
    return () => unsub();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleAuthProvider);
    } catch (err: any) {
      setAuthError(err?.message || 'Google Sign-In could not be completed.');
    }
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setSyncStatus('local');
  }, []);

  const updatePreferences = useCallback(async (patch: Partial<UserPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });

    if (auth.currentUser) {
      try {
        setSyncStatus('syncing');
        const token = await auth.currentUser.getIdToken();
        const res = await fetch('/api/user/preferences', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(patch),
        });
        if (!res.ok) throw new Error('Sync failed');
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }
  }, []);

  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingPatchRef = useRef<Partial<UserProgressState>>({});

  const updateProgress = useCallback((patch: Partial<UserProgressState>) => {
    setProgress((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });

    pendingPatchRef.current = { ...pendingPatchRef.current, ...patch };
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);

    syncTimerRef.current = setTimeout(async () => {
      if (!auth.currentUser) return;
      const toSend = pendingPatchRef.current;
      pendingPatchRef.current = {};
      try {
        setSyncStatus('syncing');
        const token = await auth.currentUser.getIdToken();
        const res = await fetch('/api/user/progress', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(toSend),
        });
        if (!res.ok) throw new Error('Sync failed');
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }, 900);
  }, []);

  const openSurahAt = useCallback(
    (surahNumber: number, ayahNumber = 1) => {
      updateProgress({ lastSurah: surahNumber, lastAyah: ayahNumber });
      setActiveSection('quran');
    },
    [updateProgress]
  );

  return (
    <UmmahContext.Provider
      value={{
        activeSection,
        setActiveSection,
        theme,
        toggleTheme,
        firebaseUser,
        authLoading,
        authError,
        signInWithGoogle,
        signOutUser,
        getToken,
        preferences,
        updatePreferences,
        progress,
        updateProgress,
        syncStatus,
        openSurahAt,
      }}
    >
      {children}
    </UmmahContext.Provider>
  );
}

export function useUmmah() {
  const ctx = useContext(UmmahContext);
  if (!ctx) throw new Error('useUmmah must be used inside UmmahProvider');
  return ctx;
}
