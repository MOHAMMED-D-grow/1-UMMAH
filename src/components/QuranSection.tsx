import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Pause,
  Play,
  Plus,
  Repeat,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useUmmah } from '../context/UmmahContext';
import { ResilientImage } from './GeometricMotifs';
import {
  fetchSurahDetail,
  fetchSurahList,
  searchQuranVerses,
  type AyahData,
  type SearchMatch,
  type SurahDetail,
  type SurahSummary,
  type TranslationLang,
} from '../lib/quranApi';
import { claimAudioPlayback, releaseAudioPlayback } from '../lib/audioCoordinator';
import { formatAudioTime } from '../lib/adhaanStorage';

const TAJWEED_RULES = [
  {
    name: 'Izhar (Clear Pronunciation)',
    arabic: 'الإِظْهَار',
    trigger: 'Noon Sakinah (نْ) or Tanween followed by ء ه ع ح غ خ',
    explanation: 'Pronounce the Noon sound clearly from its articulation point without extra nasal hold.',
    example: 'مِنْ خَوْفٍ (Min khawfin)',
  },
  {
    name: 'Idgham (Merging)',
    arabic: 'الإِدْغَام',
    trigger: 'Noon Sakinah or Tanween followed by ي ر م ل و ن',
    explanation: 'Merge the Noon into the next letter—with nasalization (Ghunnah) for ي ن م و, and without Ghunnah for ل ر.',
    example: 'مَن يَعْمَلْ (May-ya\'mal)',
  },
  {
    name: 'Iqlab (Conversion)',
    arabic: 'الإِقْلَاب',
    trigger: 'Noon Sakinah or Tanween followed by ب (Ba)',
    explanation: 'Convert the Noon sound into a soft closed-lip Meem (م) with 2 counts of nasalization.',
    example: 'مِنۢ بَعْدِ (Mim ba\'di)',
  },
  {
    name: 'Ikhfa (Concealment)',
    arabic: 'الإِخْفَاء',
    trigger: 'Noon Sakinah or Tanween followed by the remaining 15 letters',
    explanation: 'Blend between clear pronunciation and merging while holding a gentle 2-count Ghunnah.',
    example: 'أَنزَلْنَا (Anzalna)',
  },
  {
    name: 'Qalqalah (Echoing Bounce)',
    arabic: 'القَلْقَلَة',
    trigger: 'Letters ق ط ب ج د carrying a Sukoon',
    explanation: 'Release a crisp, slight echoing pulse when stopping on or pronouncing these five letters with Sukoon.',
    example: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
  },
  {
    name: 'Madd Tabi\'i (Natural Elongation)',
    arabic: 'المَدّ الطَّبِيعِي',
    trigger: 'Alif after Fatha, Waw Sakinah after Damma, Ya Sakinah after Kasra',
    explanation: 'Extend the vowel sound steadily for exactly 2 counts without shortening or over-stretching.',
    example: 'قَالُوا · فِيهَا',
  },
];

export function QuranSection() {
  const { preferences, progress, updateProgress, setActiveSection } = useUmmah();

  const [subTab, setSubTab] = useState<'read' | 'search' | 'tajweed' | 'memorisation'>('read');
  const [surahs, setSurahs] = useState<SurahSummary[]>([]);
  const [surahListLoading, setSurahListLoading] = useState(true);
  const [surahListError, setSurahListError] = useState<string | null>(null);
  const [surahFilter, setSurahFilter] = useState('');

  const [selectedSurahNum, setSelectedSurahNum] = useState<number>(progress.lastSurah || 1);
  const [lang, setLang] = useState<TranslationLang>(preferences.preferredLanguage || 'en');
  const [surahDetail, setSurahDetail] = useState<SurahDetail | null>(null);
  const [surahLoading, setSurahLoading] = useState(false);
  const [surahError, setSurahError] = useState<string | null>(null);
  const [surahListReloadKey, setSurahListReloadKey] = useState(0);
  const [surahReloadKey, setSurahReloadKey] = useState(0);

  // Audio playback
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const usedFallbackRef = useRef<number | null>(null);
  const [playingAyahIndex, setPlayingAyahIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [repeatSingleAyah, setRepeatSingleAyah] = useState(false);

  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchMatch[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Tafsir Drawer / Context for active Ayah
  const [tafsirAyah, setTafsirAyah] = useState<AyahData | null>(null);

  const stopQuranAudio = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
    }
    setIsPlaying(false);
    releaseAudioPlayback('quran');
  };

  useEffect(() => {
    return () => {
      stopQuranAudio();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setSurahListLoading(true);
    setSurahListError(null);
    fetchSurahList()
      .then((list) => {
        if (!cancelled) {
          setSurahs(list);
          setSurahListError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setSurahListError(err?.message || 'Unable to load the 114 Surahs right now.');
        }
      })
      .finally(() => {
        if (!cancelled) setSurahListLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [surahListReloadKey]);

  useEffect(() => {
    let cancelled = false;
    setSurahLoading(true);
    setSurahError(null);
    setPlayingAyahIndex(null);
    setAudioCurrentTime(0);
    setAudioDuration(0);
    setAudioError(null);
    stopQuranAudio();

    fetchSurahDetail(selectedSurahNum, lang)
      .then((data) => {
        if (!cancelled) {
          setSurahDetail(data);
          updateProgress({ lastSurah: selectedSurahNum });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setSurahError(err?.message || 'Unable to load this Surah right now.');
        }
      })
      .finally(() => {
        if (!cancelled) setSurahLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSurahNum, lang, surahReloadKey]);

  // Manage audio playback
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || playingAyahIndex === null || !surahDetail) return;
    const ayah = surahDetail.ayahs[playingAyahIndex];
    if (!ayah?.audioUrl) return;

    usedFallbackRef.current = null;
    setAudioError(null);
    setAudioCurrentTime(0);
    setAudioDuration(0);
    claimAudioPlayback('quran', stopQuranAudio);
    audio.src = ayah.audioUrl;
    audio.load();
    audio
      .play()
      .then(() => {
        setIsPlaying(true);
        updateProgress({ lastSurah: selectedSurahNum, lastAyah: ayah.numberInSurah });
      })
      .catch(() => {
        // Attempt fallback mirror if primary fails
        if (ayah.audioFallbackUrl && usedFallbackRef.current !== playingAyahIndex) {
          usedFallbackRef.current = playingAyahIndex;
          audio.src = ayah.audioFallbackUrl;
          audio.load();
          audio
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => {
              setIsPlaying(false);
              setAudioError('Audio recitation for this verse could not be played right now.');
            });
        } else {
          setIsPlaying(false);
          setAudioError('Audio recitation for this verse could not be played right now.');
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playingAyahIndex, surahDetail]);

  const handleAudioError = () => {
    const audio = audioRef.current;
    if (!audio || playingAyahIndex === null || !surahDetail) return;
    const ayah = surahDetail.ayahs[playingAyahIndex];
    if (ayah?.audioFallbackUrl && usedFallbackRef.current !== playingAyahIndex) {
      usedFallbackRef.current = playingAyahIndex;
      audio.src = ayah.audioFallbackUrl;
      audio.load();
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setAudioError(null);
        })
        .catch(() => {
          setIsPlaying(false);
          setAudioError('Unable to stream verse audio from both verified recitation servers.');
        });
      return;
    }
    setIsPlaying(false);
    setAudioError('Unable to stream verse audio right now. Please try again.');
  };

  const handleAudioEnded = () => {
    if (playingAyahIndex === null || !surahDetail) return;
    if (repeatSingleAyah && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => setIsPlaying(false));
      return;
    }
    if (playingAyahIndex + 1 < surahDetail.ayahs.length) {
      setPlayingAyahIndex(playingAyahIndex + 1);
    } else {
      setIsPlaying(false);
      setPlayingAyahIndex(null);
      setAudioCurrentTime(0);
      releaseAudioPlayback('quran');
    }
  };

  const togglePlayAyah = (index: number) => {
    if (playingAyahIndex === index && audioRef.current) {
      if (isPlaying) {
        stopQuranAudio();
      } else {
        claimAudioPlayback('quran', stopQuranAudio);
        audioRef.current
          .play()
          .then(() => {
            setIsPlaying(true);
            setAudioError(null);
          })
          .catch(() => {
            setIsPlaying(false);
            setAudioError('Audio playback could not start. Please try again.');
          });
      }
    } else {
      setPlayingAyahIndex(index);
    }
  };

  const filteredSurahs = useMemo(() => {
    const q = surahFilter.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        String(s.number) === q
    );
  }, [surahs, surahFilter]);

  const isSurahBookmarked = progress.bookmarkedSurahs.includes(selectedSurahNum);
  const toggleSurahBookmark = () => {
    const next = isSurahBookmarked
      ? progress.bookmarkedSurahs.filter((n) => n !== selectedSurahNum)
      : [...progress.bookmarkedSurahs, selectedSurahNum];
    updateProgress({ bookmarkedSurahs: next });
  };

  const isVerseFavourited = (ayahNum: number) =>
    progress.favouriteVerses.some(
      (v) => v.surah === selectedSurahNum && v.ayah === ayahNum
    );

  const toggleFavouriteVerse = (ayah: AyahData) => {
    if (!surahDetail) return;
    const exists = isVerseFavourited(ayah.numberInSurah);
    const next = exists
      ? progress.favouriteVerses.filter(
          (v) => !(v.surah === selectedSurahNum && v.ayah === ayah.numberInSurah)
        )
      : [
          ...progress.favouriteVerses,
          {
            surah: selectedSurahNum,
            ayah: ayah.numberInSurah,
            surahName: surahDetail.surah.englishName,
            arabic: ayah.arabic,
            translation: ayah.translation,
          },
        ];
    updateProgress({ favouriteVerses: next });
  };

  const runSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim().length < 2) return;
    setSearching(true);
    setSearchError(null);
    try {
      const data = await searchQuranVerses(searchQuery.trim(), lang);
      setSearchResults(data.matches || []);
      if (data.matches.length === 0) {
        setSearchError('No matching verses were found for that term in the selected translation.');
      }
    } catch (err: any) {
      setSearchError(err?.message || 'Quran text search is temporarily unavailable.');
    } finally {
      setSearching(false);
    }
  };

  const updateMemorisation = (surahNum: number, totalAyahs: number, delta: number) => {
    const key = String(surahNum);
    const current = progress.memorizedSurahs[key] || {
      status: 'not_started' as const,
      ayahsMemorized: 0,
      totalAyahs,
    };
    const nextCount = Math.max(0, Math.min(totalAyahs, current.ayahsMemorized + delta));
    const status =
      nextCount === 0
        ? 'not_started'
        : nextCount >= totalAyahs
        ? 'memorized'
        : 'in_progress';
    updateProgress({
      memorizedSurahs: {
        ...progress.memorizedSurahs,
        [key]: { status, ayahsMemorized: nextCount, totalAyahs },
      },
    });
  };

  const memorizedTotalAyahs = Object.values(progress.memorizedSurahs).reduce(
    (sum, item) => sum + item.ayahsMemorized,
    0
  );

  return (
    <div className="space-y-6">
      <audio
        ref={audioRef}
        preload="none"
        onEnded={handleAudioEnded}
        onError={handleAudioError}
        onTimeUpdate={(e) => setAudioCurrentTime(e.currentTarget.currentTime || 0)}
        onLoadedMetadata={(e) => setAudioDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onDurationChange={(e) => setAudioDuration(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        className="hidden"
      />

      {/* Header Banner */}
      <section className="rounded-3xl overflow-hidden bg-[#022C22] text-[#F8F5EC] border border-[#C6A45C]/25">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#C6A45C]">Al-Quran al-Karim · Verified Uthmani Text</p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
                Read, Listen, Memorise &amp; Reflect
              </h1>
              <p className="text-sm text-[#D8E2DD] mt-2 max-w-2xl">
                Browse all 114 Surahs with exact Uthmani Arabic script, English, Urdu, and Tamil translations, verse-by-verse audio recitation, Tajweed rules, and personal memorisation tracking.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {[
                { id: 'read' as const, label: 'Read & Listen' },
                { id: 'search' as const, label: 'Search Verses' },
                { id: 'tajweed' as const, label: 'Tajweed Guide' },
                { id: 'memorisation' as const, label: 'Memorisation Tracker' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSubTab(t.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                    subTab === t.id
                      ? 'bg-[#C6A45C] text-[#011F1A]'
                      : 'bg-[#064E3B] text-[#F8F5EC] hover:bg-[#08634B]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
          <div className="lg:col-span-4 min-h-[160px] relative">
            <ResilientImage
              src="/src/assets/images/quran_manuscript_banner_1796815999889.jpg"
              alt="Classical illuminated Quran manuscript"
              className="w-full h-full object-cover"
              fallbackTitle="Al-Quran"
            />
          </div>
        </div>
      </section>

      {subTab === 'read' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Surah Directory */}
          <aside className="lg:col-span-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-4">
            <div className="relative mb-3">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#2D473F] dark:text-[#C5D1CC]" />
              <input
                type="text"
                value={surahFilter}
                onChange={(e) => setSurahFilter(e.target.value)}
                placeholder="Filter 114 Surahs by name or #"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 focus:outline-none focus:border-[#C6A45C]"
              />
            </div>

            {surahListLoading ? (
              <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] py-8 text-center">Loading 114 Surahs...</p>
            ) : surahListError ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-xs text-red-700 dark:text-red-300">{surahListError}</p>
                <button
                  type="button"
                  onClick={() => setSurahListReloadKey((k) => k + 1)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#064E3B] text-[#FFFFFF] text-xs font-semibold hover:bg-[#022C22]"
                >
                  Retry Loading Surahs
                </button>
              </div>
            ) : (
              <div className="max-h-[540px] overflow-y-auto space-y-1 pr-1">
                {filteredSurahs.map((s) => {
                  const active = s.number === selectedSurahNum;
                  const bookmarked = progress.bookmarkedSurahs.includes(s.number);
                  return (
                    <button
                      key={s.number}
                      onClick={() => setSelectedSurahNum(s.number)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 transition-colors ${
                        active
                          ? 'bg-[#064E3B] text-[#FFFFFF]'
                          : 'hover:bg-[#F8F5EC] dark:hover:bg-[#011F1A]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`font-mono-tabular text-xs w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-[#C6A45C] text-[#011F1A] font-semibold'
                              : 'bg-[#EFEAE0] dark:bg-[#053A2E] text-[#064E3B] dark:text-[#C6A45C]'
                          }`}
                        >
                          {s.number}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{s.englishName}</p>
                          <p className={`text-[11px] truncate ${active ? 'text-[#D8E2DD]' : 'text-[#2D473F] dark:text-[#C5D1CC]'}`}>
                            {s.englishNameTranslation} · {s.numberOfAyahs} Ayahs
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {bookmarked && <Bookmark className="w-3.5 h-3.5 text-[#C6A45C] fill-[#C6A45C]" />}
                        <span className="font-arabic text-base">{s.name.replace('سُورَةُ ', '')}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </aside>

          {/* Active Surah Reader */}
          <div className="lg:col-span-8 space-y-4">
            {/* Reader Controls */}
            <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedSurahNum((n) => Math.max(1, n - 1))}
                  disabled={selectedSurahNum <= 1}
                  className="p-2 rounded-lg border border-[#064E3B]/15 dark:border-[#C6A45C]/20 disabled:opacity-40 hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E]"
                  aria-label="Previous Surah"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="px-2">
                  <p className="text-sm font-semibold">
                    {surahDetail ? `${surahDetail.surah.number}. ${surahDetail.surah.englishName}` : `Surah ${selectedSurahNum}`}
                  </p>
                  <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">
                    {surahDetail
                      ? `${surahDetail.surah.revelationType} · ${surahDetail.surah.numberOfAyahs} Ayahs · ${surahDetail.reciter}`
                      : 'Loading...'}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedSurahNum((n) => Math.min(114, n + 1))}
                  disabled={selectedSurahNum >= 114}
                  className="p-2 rounded-lg border border-[#064E3B]/15 dark:border-[#C6A45C]/20 disabled:opacity-40 hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E]"
                  aria-label="Next Surah"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Translation Language */}
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value as 'en' | 'ur' | 'ta')}
                  aria-label="Translation Language"
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20"
                >
                  <option value="en">English (Sahih Int.)</option>
                  <option value="ur">Urdu (Jalandhry)</option>
                  <option value="ta">Tamil (Jan Trust)</option>
                </select>

                {/* Arabic Font Size */}
                <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20">
                  <button
                    onClick={() => updateProgress({ arabicFontSize: Math.max(22, progress.arabicFontSize - 2) })}
                    className="p-1 hover:text-[#C6A45C]"
                    aria-label="Decrease Arabic font size"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-tabular text-xs px-1">{progress.arabicFontSize}px</span>
                  <button
                    onClick={() => updateProgress({ arabicFontSize: Math.min(44, progress.arabicFontSize + 2) })}
                    className="p-1 hover:text-[#C6A45C]"
                    aria-label="Increase Arabic font size"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Repeat Single Ayah Toggle */}
                <button
                  onClick={() => setRepeatSingleAyah((r) => !r)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    repeatSingleAyah
                      ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                      : 'border-[#064E3B]/15 dark:border-[#C6A45C]/20'
                  }`}
                  title="Repeat active Ayah"
                >
                  <Repeat className="w-3.5 h-3.5" />
                  <span>Repeat</span>
                </button>

                {/* Surah Bookmark */}
                <button
                  onClick={toggleSurahBookmark}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    isSurahBookmarked
                      ? 'bg-[#C6A45C] text-[#011F1A] border-[#C6A45C]'
                      : 'border-[#064E3B]/15 dark:border-[#C6A45C]/20'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{isSurahBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
                </button>
              </div>
            </div>

            {/* Ayahs List */}
            {surahLoading ? (
              <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-12 text-center text-sm text-[#2D473F] dark:text-[#C5D1CC]">
                Loading verified Uthmani script and recitation...
              </div>
            ) : surahError ? (
              <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-red-400/40 p-8 text-center space-y-3">
                <p className="text-sm text-red-700 dark:text-red-300">{surahError}</p>
                <button
                  type="button"
                  onClick={() => setSurahReloadKey((k) => k + 1)}
                  className="px-4 py-2 rounded-xl bg-[#064E3B] text-[#FFFFFF] text-xs font-semibold hover:bg-[#022C22]"
                >
                  Retry Loading Surah
                </button>
              </div>
            ) : surahDetail ? (
              <div className="space-y-3">
                {/* Audio Bar when playing */}
                {playingAyahIndex !== null && (
                  <div className="sticky top-16 z-10 rounded-xl bg-[#064E3B] text-[#FFFFFF] px-4 py-3 space-y-2 shadow-md">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs min-w-0">
                        <Volume2 className="w-4 h-4 text-[#C6A45C] shrink-0" />
                        <span className="truncate">
                          Reciting {surahDetail.surah.englishName} · Ayah{' '}
                          {surahDetail.ayahs[playingAyahIndex]?.numberInSurah}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => setPlayingAyahIndex((i) => (i && i > 0 ? i - 1 : 0))}
                          className="p-1.5 rounded-lg hover:bg-[#022C22]"
                          aria-label="Previous Ayah"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => togglePlayAyah(playingAyahIndex)}
                          className="p-1.5 rounded-lg bg-[#C6A45C] text-[#011F1A]"
                          aria-label={isPlaying ? 'Pause' : 'Play'}
                        >
                          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() =>
                            setPlayingAyahIndex((i) =>
                              i !== null && i + 1 < surahDetail.ayahs.length ? i + 1 : i
                            )
                          }
                          className="p-1.5 rounded-lg hover:bg-[#022C22]"
                          aria-label="Next Ayah"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] font-mono-tabular text-[#D8E2DD]">
                      <span>{formatAudioTime(audioCurrentTime)}</span>
                      <input
                        type="range"
                        min={0}
                        max={audioDuration > 0 ? audioDuration : 0}
                        step={0.1}
                        value={audioDuration > 0 ? Math.min(audioCurrentTime, audioDuration) : 0}
                        disabled={audioDuration <= 0}
                        aria-label="Verse audio progress"
                        onChange={(e) => {
                          const next = Number(e.target.value);
                          if (audioRef.current) {
                            audioRef.current.currentTime = next;
                          }
                          setAudioCurrentTime(next);
                        }}
                        className="adhaan-range flex-1 h-2 bg-[#FFFFFF]/20 rounded-full accent-[#C6A45C]"
                      />
                      <span>{formatAudioTime(audioDuration)}</span>
                    </div>
                    {audioError && (
                      <p role="alert" className="text-[11px] text-[#FCD34D]">
                        {audioError}
                      </p>
                    )}
                  </div>
                )}

                {surahDetail.ayahs.map((ayah, idx) => {
                  const isCurrentAudio = playingAyahIndex === idx;
                  const fav = isVerseFavourited(ayah.numberInSurah);
                  const isLastPos =
                    progress.lastSurah === selectedSurahNum &&
                    progress.lastAyah === ayah.numberInSurah;

                  return (
                    <article
                      key={ayah.number}
                      className={`rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border p-5 sm:p-6 transition-colors ${
                        isCurrentAudio
                          ? 'border-[#C6A45C] ring-1 ring-[#C6A45C]/40'
                          : 'border-[#064E3B]/12 dark:border-[#C6A45C]/18'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#2D473F] dark:text-[#C5D1CC] mb-4">
                        <span className="font-mono-tabular">
                          {selectedSurahNum}:{ayah.numberInSurah} · Juz {ayah.juz} · Page {ayah.page}
                          {isLastPos ? ' · Last Read' : ''}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => togglePlayAyah(idx)}
                            className="p-1.5 rounded-lg hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E]"
                            aria-label="Play Ayah recitation"
                          >
                            {isCurrentAudio && isPlaying ? (
                              <Pause className="w-4 h-4 text-[#064E3B] dark:text-[#C6A45C]" />
                            ) : (
                              <Play className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => toggleFavouriteVerse(ayah)}
                            className="p-1.5 rounded-lg hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E]"
                            aria-label="Favourite verse"
                          >
                            <Heart
                              className={`w-4 h-4 ${fav ? 'text-[#C6A45C] fill-[#C6A45C]' : ''}`}
                            />
                          </button>
                          <button
                            onClick={() =>
                              updateProgress({ lastSurah: selectedSurahNum, lastAyah: ayah.numberInSurah })
                            }
                            className="px-2.5 py-1 rounded-lg text-[11px] font-medium hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E]"
                          >
                            Set Position
                          </button>
                          <button
                            onClick={() => setTafsirAyah(ayah)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-[#064E3B] dark:text-[#C6A45C] hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E]"
                          >
                            Tafsir Notes
                          </button>
                        </div>
                      </div>

                      <p
                        className="font-arabic text-right text-[#011F1A] dark:text-[#F8F5EC] mb-4"
                        dir="rtl"
                        style={{ fontSize: `${progress.arabicFontSize}px` }}
                      >
                        {ayah.arabic}
                      </p>

                      <p className="text-sm sm:text-base text-[#2D473F] dark:text-[#D8E2DD] leading-relaxed">
                        {ayah.translation}
                      </p>
                    </article>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {subTab === 'search' && (
        <section className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-5">
          <form onSubmit={runSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#2D473F] dark:text-[#C5D1CC]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search keywords across Quran translations (e.g., mercy, patience, light)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 text-sm focus:outline-none focus:border-[#C6A45C]"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="px-5 py-2.5 rounded-xl bg-[#064E3B] text-[#FFFFFF] text-sm font-semibold hover:bg-[#022C22] transition-colors whitespace-nowrap"
            >
              {searching ? 'Searching...' : 'Search Quran'}
            </button>
          </form>

          {searchError && <p className="text-xs text-red-700 dark:text-red-300">{searchError}</p>}

          {searchResults.length > 0 ? (
            <div className="space-y-3">
              {searchResults.map((match) => (
                <div
                  key={`${match.number}_${match.numberInSurah}`}
                  className="p-4 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/10 dark:border-[#C6A45C]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                      Surah {match.surah.englishName} ({match.surah.number}:{match.numberInSurah})
                    </p>
                    <p className="text-sm mt-1 leading-relaxed">{match.text}</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedSurahNum(match.surah.number);
                      updateProgress({ lastSurah: match.surah.number, lastAyah: match.numberInSurah });
                      setSubTab('read');
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-[#064E3B] text-[#FFFFFF] text-xs font-semibold shrink-0"
                  >
                    Open Surah
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">
              Enter a keyword in English, Urdu, or Tamil matching your selected translation to locate relevant Ayahs.
            </p>
          )}
        </section>
      )}

      {subTab === 'tajweed' && (
        <section className="grid md:grid-cols-2 gap-4">
          {TAJWEED_RULES.map((rule) => (
            <article
              key={rule.name}
              className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-base">{rule.name}</h3>
                <span className="font-arabic text-xl text-[#C6A45C]">{rule.arabic}</span>
              </div>
              <p className="text-xs font-medium text-[#064E3B] dark:text-[#C6A45C]">{rule.trigger}</p>
              <p className="text-sm text-[#2D473F] dark:text-[#D8E2DD] leading-relaxed">
                {rule.explanation}
              </p>
              <div className="p-3 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] text-sm font-arabic text-right" dir="rtl">
                {rule.example}
              </div>
            </article>
          ))}
        </section>
      )}

      {subTab === 'memorisation' && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold">Hifz &amp; Memorisation Progress</h2>
              <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] mt-1">
                Track Ayahs memorised across Juz Amma and foundational Surahs. Progress syncs to your account when signed in.
              </p>
            </div>
            <div className="text-right">
              <span className="font-mono-tabular text-2xl font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                {memorizedTotalAyahs} / 6,236
              </span>
              <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">Ayahs Memorised</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {surahs.filter((s) => s.number === 1 || s.number === 36 || s.number === 67 || s.number >= 78).map((s) => {
              const rec = progress.memorizedSurahs[String(s.number)] || {
                status: 'not_started',
                ayahsMemorized: 0,
                totalAyahs: s.numberOfAyahs,
              };
              const pct = Math.round((rec.ayahsMemorized / s.numberOfAyahs) * 100);
              return (
                <div
                  key={s.number}
                  className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm">{s.number}. {s.englishName}</p>
                      <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">
                        {rec.ayahsMemorized} / {s.numberOfAyahs} Ayahs ({pct}%)
                      </p>
                    </div>
                    {rec.status === 'memorized' && (
                      <CheckCircle2 className="w-5 h-5 text-[#064E3B] dark:text-[#C6A45C]" />
                    )}
                  </div>
                  <div className="h-1.5 rounded-full bg-[#EFEAE0] dark:bg-[#011F1A] overflow-hidden">
                    <div
                      className="h-full bg-[#064E3B] dark:bg-[#C6A45C] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => updateMemorisation(s.number, s.numberOfAyahs, -1)}
                      className="px-3 py-1 rounded-lg text-xs border border-[#064E3B]/15 dark:border-[#C6A45C]/20"
                    >
                      -1 Ayah
                    </button>
                    <button
                      onClick={() => updateMemorisation(s.number, s.numberOfAyahs, 1)}
                      className="px-3 py-1 rounded-lg text-xs bg-[#064E3B] text-[#FFFFFF]"
                    >
                      +1 Ayah
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Tafsir Context Modal */}
      {tafsirAyah && surahDetail && (
        <div className="fixed inset-0 z-50 bg-[#011F1A]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-xl w-full rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#C6A45C]/30 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-2xl font-semibold">
                  Surah {surahDetail.surah.englishName} · Ayah {tafsirAyah.numberInSurah}
                </h3>
                <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">
                  Revelation Type: {surahDetail.surah.revelationType} · Juz {tafsirAyah.juz} · Page {tafsirAyah.page}
                </p>
              </div>
              <button
                onClick={() => setTafsirAyah(null)}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#EFEAE0] dark:bg-[#053A2E]"
              >
                Close
              </button>
            </div>
            <p className="font-arabic text-2xl text-right" dir="rtl">
              {tafsirAyah.arabic}
            </p>
            <p className="text-sm leading-relaxed text-[#2D473F] dark:text-[#D8E2DD]">
              {tafsirAyah.translation}
            </p>
            <div className="p-4 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] text-xs leading-relaxed text-[#2D473F] dark:text-[#C5D1CC] space-y-2">
              <p className="font-semibold text-[#011F1A] dark:text-[#F8F5EC]">Classical Tafsir Approach</p>
              <p>
                Recognised Sunni mufassirun (such as Ibn Kathir, Al-Qurtubi, and Al-Sa&apos;di) interpret verses through cross-referencing related Quranic passages, authentic Prophetic traditions, and classical Arabic grammar.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setTafsirAyah(null);
                  setActiveSection('noor');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#064E3B] text-[#FFFFFF] text-xs font-semibold"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C6A45C]" />
                <span>Explore Tafsir Overview with Noor AI</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
