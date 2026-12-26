import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export interface FavouriteVerseRecord {
  surah: number;
  ayah: number;
  surahName: string;
  arabic: string;
  translation: string;
}

export interface MemorizedSurahRecord {
  status: 'not_started' | 'in_progress' | 'memorized';
  ayahsMemorized: number;
  totalAyahs: number;
}

export interface DailyWorshipDay {
  prayers: {
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
  };
  morningAdhkar: boolean;
  eveningAdhkar: boolean;
  quranPages: number;
  fasting: boolean;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  preferredLanguage: text('preferred_language').default('en').notNull(),
  preferredCity: text('preferred_city').default('Makkah').notNull(),
  latitude: doublePrecision('latitude'),
  longitude: doublePrecision('longitude'),
  calculationMethod: text('calculation_method').default('MuslimWorldLeague').notNull(),
  asrMethod: text('asr_method').default('Shafi').notNull(),
  shareAnalytics: boolean('share_analytics').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const userProgress = pgTable('user_progress', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull()
    .unique(),
  lastSurah: integer('last_surah').default(1).notNull(),
  lastAyah: integer('last_ayah').default(1).notNull(),
  arabicFontSize: integer('arabic_font_size').default(30).notNull(),
  bookmarkedSurahs: jsonb('bookmarked_surahs').$type<number[]>().default([]).notNull(),
  favouriteVerses: jsonb('favourite_verses').$type<FavouriteVerseRecord[]>().default([]).notNull(),
  memorizedSurahs: jsonb('memorized_surahs').$type<Record<string, MemorizedSurahRecord>>().default({}).notNull(),
  bookmarkedDuas: jsonb('bookmarked_duas').$type<string[]>().default([]).notNull(),
  savedWisdomIds: jsonb('saved_wisdom_ids').$type<string[]>().default([]).notNull(),
  completedLessons: jsonb('completed_lessons').$type<string[]>().default([]).notNull(),
  quizScores: jsonb('quiz_scores').$type<Record<string, number>>().default({}).notNull(),
  dailyWorship: jsonb('daily_worship').$type<Record<string, DailyWorshipDay>>().default({}).notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const noorConversations = pgTable('noor_conversations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id)
    .notNull(),
  question: text('question').notNull(),
  answer: text('answer').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ one, many }) => ({
  progress: one(userProgress, {
    fields: [users.id],
    references: [userProgress.userId],
  }),
  conversations: many(noorConversations),
}));

export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
}));

export const noorConversationsRelations = relations(noorConversations, ({ one }) => ({
  user: one(users, {
    fields: [noorConversations.userId],
    references: [users.id],
  }),
}));
