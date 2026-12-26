import React from 'react';
import { Bookmark, BookOpen, LogIn, LogOut, Shield, User } from 'lucide-react';
import { useUmmah } from '../context/UmmahContext';

export function AccountSection() {
  const {
    firebaseUser,
    authLoading,
    authError,
    signInWithGoogle,
    signOutUser,
    preferences,
    updatePreferences,
    progress,
    syncStatus,
    openSurahAt,
  } = useUmmah();

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-[#022C22] text-[#F8F5EC] p-6 sm:p-8 border border-[#C6A45C]/25 islamic-geometric-bg flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#C6A45C]">Personalisation &amp; Cloud Sync</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
            Account &amp; Worship Profile
          </h1>
          <p className="text-sm text-[#D8E2DD] mt-2 max-w-2xl">
            All essential Quran, prayer, and educational resources remain freely accessible without registration. Sign in with Google to sync bookmarks, preferences, and progress across devices.
          </p>
        </div>

        <div>
          {authLoading ? (
            <span className="text-xs text-[#C6A45C]">Checking session...</span>
          ) : firebaseUser ? (
            <button
              onClick={signOutUser}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#064E3B] text-[#FFFFFF] text-xs font-semibold border border-[#C6A45C]/30 hover:bg-[#08634B]"
            >
              <LogOut className="w-4 h-4 text-[#C6A45C]" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C6A45C] text-[#011F1A] text-xs font-semibold hover:bg-[#D5B777]"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In with Google</span>
            </button>
          )}
        </div>
      </header>

      {authError && (
        <div className="p-4 rounded-2xl border border-red-400/50 bg-red-50 dark:bg-red-950/30 text-xs text-red-800 dark:text-red-200">
          {authError}
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Profile & Preferences */}
        <section className="lg:col-span-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
              <User className="w-5 h-5 text-[#C6A45C]" />
              <span>Profile &amp; Preferences</span>
            </h2>
            <span className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">
              {firebaseUser
                ? syncStatus === 'synced'
                  ? 'Cloud Synced'
                  : syncStatus === 'syncing'
                  ? 'Syncing...'
                  : syncStatus === 'local'
                  ? 'Signed In (Saved Locally)'
                  : 'Sync Issue'
                : 'Guest Mode (Local Storage)'}
            </span>
          </div>

          {firebaseUser && (
            <div className="p-3.5 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] text-xs space-y-1">
              <p className="font-semibold">{firebaseUser.displayName || 'Signed-In Member'}</p>
              <p className="text-[#2D473F] dark:text-[#C5D1CC]">{firebaseUser.email}</p>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium block mb-1">Display Name</label>
              <input
                type="text"
                value={preferences.displayName}
                onChange={(e) => updatePreferences({ displayName: e.target.value })}
                placeholder="How should we greet you?"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-medium block mb-1">Preferred Quran &amp; Noor Language</label>
              <select
                value={preferences.preferredLanguage}
                onChange={(e) =>
                  updatePreferences({ preferredLanguage: e.target.value as 'en' | 'ur' | 'ta' })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 text-sm"
              >
                <option value="en">English (Sahih International)</option>
                <option value="ur">Urdu (Fateh Muhammad Jalandhry)</option>
                <option value="ta">Tamil (Jan Trust)</option>
              </select>
            </div>

            <div className="pt-2 border-t border-[#064E3B]/10 dark:border-[#C6A45C]/15 flex items-center justify-between gap-4">
              <div className="flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-[#C6A45C] mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold">Privacy &amp; Minimal Data</p>
                  <p className="text-[11px] text-[#2D473F] dark:text-[#C5D1CC]">
                    Location coordinates are used solely for Qibla direction calculations.
                  </p>
                </div>
              </div>
              <button
                onClick={() => updatePreferences({ shareAnalytics: !preferences.shareAnalytics })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                  preferences.shareAnalytics
                    ? 'bg-[#064E3B] text-[#FFFFFF]'
                    : 'bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20'
                }`}
              >
                {preferences.shareAnalytics ? 'Insights On' : 'Private'}
              </button>
            </div>
          </div>
        </section>

        {/* Saved Progress & Bookmarks */}
        <section className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#C6A45C]" />
              <span>Personal Worship &amp; Learning Summary</span>
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-4 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A]">
                <p className="text-[#2D473F] dark:text-[#C5D1CC]">Last Quran Position</p>
                <p className="font-mono-tabular text-lg font-semibold mt-1">
                  Surah {progress.lastSurah}:{progress.lastAyah}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A]">
                <p className="text-[#2D473F] dark:text-[#C5D1CC]">Bookmarked Duas</p>
                <p className="font-mono-tabular text-lg font-semibold mt-1">
                  {progress.bookmarkedDuas.length} Saved
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A]">
                <p className="text-[#2D473F] dark:text-[#C5D1CC]">Completed Lessons</p>
                <p className="font-mono-tabular text-lg font-semibold mt-1">
                  {progress.completedLessons.length} Lessons
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A]">
                <p className="text-[#2D473F] dark:text-[#C5D1CC]">Saved Wisdom Cards</p>
                <p className="font-mono-tabular text-lg font-semibold mt-1">
                  {progress.savedWisdomIds.length} Cards
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-3">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#C6A45C]" />
              <span>Saved Favourite Verses ({progress.favouriteVerses.length})</span>
            </h3>

            {progress.favouriteVerses.length === 0 ? (
              <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">
                Heart any Ayah while reading the Quran to save it here.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {progress.favouriteVerses.map((v) => (
                  <button
                    key={`${v.surah}_${v.ayah}`}
                    onClick={() => openSurahAt(v.surah, v.ayah)}
                    className="w-full text-left p-3.5 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] hover:border-[#C6A45C] border border-transparent transition-colors"
                  >
                    <p className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                      {v.surahName} ({v.surah}:{v.ayah})
                    </p>
                    <p className="text-xs mt-1 line-clamp-2">{v.translation}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
