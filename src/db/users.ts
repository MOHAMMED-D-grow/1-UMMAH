import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  users,
  userProgress,
  noorConversations,
  type FavouriteVerseRecord,
  type MemorizedSurahRecord,
  type DailyWorshipDay,
} from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName || null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName || undefined,
          updatedAt: new Date(),
        },
      })
      .returning();

    const user = result[0];

    await db
      .insert(userProgress)
      .values({
        userId: user.id,
      })
      .onConflictDoNothing({
        target: userProgress.userId,
      });

    return user;
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Failed to load or initialize user account.', { cause: error });
  }
}

export async function getUserProfileAndProgress(uid: string, email: string, displayName?: string) {
  try {
    const user = await getOrCreateUser(uid, email, displayName);
    const rows = await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, user.id));

    return {
      user,
      progress: rows[0] ?? null,
    };
  } catch (error) {
    console.error('Database query failed in getUserProfileAndProgress:', error);
    throw new Error('Failed to fetch user profile and progress.', { cause: error });
  }
}

export interface PreferencesPayload {
  displayName?: string;
  preferredLanguage?: string;
  preferredCity?: string;
  latitude?: number | null;
  longitude?: number | null;
  calculationMethod?: string;
  asrMethod?: string;
  shareAnalytics?: boolean;
}

export async function updateUserPreferences(uid: string, payload: PreferencesPayload) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid));
    if (!existing[0]) {
      throw new Error('User record not found.');
    }

    const updated = await db
      .update(users)
      .set({
        ...(payload.displayName !== undefined ? { displayName: payload.displayName } : {}),
        ...(payload.preferredLanguage !== undefined ? { preferredLanguage: payload.preferredLanguage } : {}),
        ...(payload.preferredCity !== undefined ? { preferredCity: payload.preferredCity } : {}),
        ...(payload.latitude !== undefined ? { latitude: payload.latitude } : {}),
        ...(payload.longitude !== undefined ? { longitude: payload.longitude } : {}),
        ...(payload.calculationMethod !== undefined ? { calculationMethod: payload.calculationMethod } : {}),
        ...(payload.asrMethod !== undefined ? { asrMethod: payload.asrMethod } : {}),
        ...(payload.shareAnalytics !== undefined ? { shareAnalytics: payload.shareAnalytics } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.uid, uid))
      .returning();

    return updated[0];
  } catch (error) {
    console.error('Database query failed in updateUserPreferences:', error);
    throw new Error('Failed to update user preferences.', { cause: error });
  }
}

export interface ProgressPayload {
  lastSurah?: number;
  lastAyah?: number;
  arabicFontSize?: number;
  bookmarkedSurahs?: number[];
  favouriteVerses?: FavouriteVerseRecord[];
  memorizedSurahs?: Record<string, MemorizedSurahRecord>;
  bookmarkedDuas?: string[];
  savedWisdomIds?: string[];
  completedLessons?: string[];
  quizScores?: Record<string, number>;
  dailyWorship?: Record<string, DailyWorshipDay>;
}

export async function updateUserProgress(uid: string, payload: ProgressPayload) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid));
    if (!existing[0]) {
      throw new Error('User record not found.');
    }

    const updated = await db
      .update(userProgress)
      .set({
        ...(payload.lastSurah !== undefined ? { lastSurah: payload.lastSurah } : {}),
        ...(payload.lastAyah !== undefined ? { lastAyah: payload.lastAyah } : {}),
        ...(payload.arabicFontSize !== undefined ? { arabicFontSize: payload.arabicFontSize } : {}),
        ...(payload.bookmarkedSurahs !== undefined ? { bookmarkedSurahs: payload.bookmarkedSurahs } : {}),
        ...(payload.favouriteVerses !== undefined ? { favouriteVerses: payload.favouriteVerses } : {}),
        ...(payload.memorizedSurahs !== undefined ? { memorizedSurahs: payload.memorizedSurahs } : {}),
        ...(payload.bookmarkedDuas !== undefined ? { bookmarkedDuas: payload.bookmarkedDuas } : {}),
        ...(payload.savedWisdomIds !== undefined ? { savedWisdomIds: payload.savedWisdomIds } : {}),
        ...(payload.completedLessons !== undefined ? { completedLessons: payload.completedLessons } : {}),
        ...(payload.quizScores !== undefined ? { quizScores: payload.quizScores } : {}),
        ...(payload.dailyWorship !== undefined ? { dailyWorship: payload.dailyWorship } : {}),
        updatedAt: new Date(),
      })
      .where(eq(userProgress.userId, existing[0].id))
      .returning();

    return updated[0];
  } catch (error) {
    console.error('Database query failed in updateUserProgress:', error);
    throw new Error('Failed to update user progress.', { cause: error });
  }
}

export async function saveNoorConversation(uid: string, question: string, answer: string) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid));
    if (!existing[0]) return null;
    const inserted = await db
      .insert(noorConversations)
      .values({
        userId: existing[0].id,
        question,
        answer,
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database query failed in saveNoorConversation:', error);
    return null;
  }
}
