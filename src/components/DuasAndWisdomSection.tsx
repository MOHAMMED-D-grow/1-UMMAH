import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  Search,
  Volume2,
} from 'lucide-react';
import { useUmmah } from '../context/UmmahContext';
import {
  AYAH_FOR_EVERY_MOMENT,
  DUA_CATEGORIES,
  DUAS_LIBRARY,
  WISDOM_CATEGORIES,
  type WisdomAyah,
} from '../data/duasAndWisdom';
import { claimAudioPlayback, releaseAudioPlayback } from '../lib/audioCoordinator';

export function DuasSection() {
  const { progress, updateProgress } = useUmmah();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playbackTokenRef = useRef(0);

  const stopPlayback = () => {
    playbackTokenRef.current += 1;
    if (audioRef.current) {
      const current = audioRef.current;
      audioRef.current = null;
      current.onended = null;
      current.onerror = null;
      current.pause();
      current.currentTime = 0;
    }
    if (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      (window.speechSynthesis.speaking || window.speechSynthesis.pending)
    ) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
    releaseAudioPlayback('duas');
  };

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DUAS_LIBRARY.filter((d) => {
      const catOk = selectedCategory === 'All' || d.category === selectedCategory;
      const searchOk =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.translation.toLowerCase().includes(q) ||
        d.transliteration.toLowerCase().includes(q) ||
        d.source.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [selectedCategory, search]);

  const toggleBookmark = (id: string) => {
    const exists = progress.bookmarkedDuas.includes(id);
    const next = exists
      ? progress.bookmarkedDuas.filter((item) => item !== id)
      : [...progress.bookmarkedDuas, id];
    updateProgress({ bookmarkedDuas: next });
  };

  const fallbackSpeech = (id: string, arabic: string, token: number) => {
    if (playbackTokenRef.current !== token) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeakingId(null);
      releaseAudioPlayback('duas');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(arabic);
    utterance.lang = 'ar-SA';
    utterance.rate = 0.85;
    const voices = window.speechSynthesis.getVoices();
    const arVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (arVoice) utterance.voice = arVoice;
    utterance.onend = () => {
      if (playbackTokenRef.current !== token) return;
      setSpeakingId(null);
      releaseAudioPlayback('duas');
    };
    utterance.onerror = () => {
      if (playbackTokenRef.current !== token) return;
      setSpeakingId(null);
      releaseAudioPlayback('duas');
    };
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const playFromSources = (
    id: string,
    arabic: string,
    sources: string[],
    index: number,
    token: number
  ) => {
    if (playbackTokenRef.current !== token) return;
    if (index >= sources.length) {
      fallbackSpeech(id, arabic, token);
      return;
    }

    const audio = new Audio(sources[index]);
    audio.preload = 'auto';
    audioRef.current = audio;
    setSpeakingId(id);

    let failed = false;
    const tryNext = () => {
      if (failed || playbackTokenRef.current !== token || audioRef.current !== audio) return;
      failed = true;
      audio.onended = null;
      audio.onerror = null;
      audioRef.current = null;
      playFromSources(id, arabic, sources, index + 1, token);
    };

    audio.onended = () => {
      if (playbackTokenRef.current !== token || audioRef.current !== audio) return;
      audioRef.current = null;
      setSpeakingId(null);
      releaseAudioPlayback('duas');
    };
    audio.onerror = tryNext;

    audio.play().catch((err: any) => {
      // AbortError happens when switching audio quickly; do not trigger fallback
      if (err?.name === 'AbortError' || playbackTokenRef.current !== token) return;
      tryNext();
    });
  };

  const speakArabic = (id: string, arabic: string) => {
    if (speakingId === id) {
      stopPlayback();
      return;
    }
    stopPlayback();
    claimAudioPlayback('duas', stopPlayback);
    const token = playbackTokenRef.current;

    const sources = [
      `/audio/duas/${encodeURIComponent(id)}.mp3`,
      `/api/tts/arabic?text=${encodeURIComponent(arabic)}`,
    ];
    playFromSources(id, arabic, sources, 0, token);
  };

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-[#022C22] text-[#F8F5EC] p-6 sm:p-8 border border-[#C6A45C]/25 islamic-geometric-bg">
        <p className="text-xs text-[#C6A45C]">Authentic Supplications &amp; Remembrance</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
          Duas &amp; Adhkar Library
        </h1>
        <p className="text-sm text-[#D8E2DD] mt-2 max-w-2xl">
          Every supplication includes original Arabic script, transliteration, English meaning, and verified Quran or Hadith citations.
        </p>

        <div className="mt-5 relative max-w-xl">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C6A45C]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Duas by topic, phrase, or source (e.g., forgiveness, Bukhari)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#011F1A] text-[#F8F5EC] border border-[#C6A45C]/30 text-sm focus:outline-none focus:border-[#C6A45C]"
          />
        </div>
      </header>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        {DUA_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-[#064E3B] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/20 hover:border-[#C6A45C]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Duas Cards */}
      <div className="grid md:grid-cols-2 gap-5">
        {filtered.map((dua) => {
          const bookmarked = progress.bookmarkedDuas.includes(dua.id);
          const isSpeaking = speakingId === dua.id;
          return (
            <article
              key={dua.id}
              className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">
                      {dua.category}
                      {dua.repetition ? ` · ${dua.repetition}` : ''}
                    </p>
                    <h2 className="font-semibold text-base mt-0.5">{dua.title}</h2>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => speakArabic(dua.id, dua.arabic)}
                      className={`p-2 rounded-lg border transition-colors ${
                        isSpeaking
                          ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                          : 'border-[#064E3B]/15 dark:border-[#C6A45C]/20 hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E]'
                      }`}
                      aria-label="Listen to Arabic pronunciation"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => toggleBookmark(dua.id)}
                      className="p-2 rounded-lg border border-[#064E3B]/15 dark:border-[#C6A45C]/20 hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E]"
                      aria-label="Bookmark Dua"
                    >
                      <Bookmark
                        className={`w-4 h-4 ${
                          bookmarked ? 'text-[#C6A45C] fill-[#C6A45C]' : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>

                <p className="font-arabic text-2xl text-right leading-loose" dir="rtl">
                  {dua.arabic}
                </p>

                <p className="text-xs italic text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
                  {dua.transliteration}
                </p>

                <p className="text-sm leading-relaxed">{dua.translation}</p>
              </div>

              <div className="pt-3 border-t border-[#064E3B]/10 dark:border-[#C6A45C]/15 text-xs font-medium text-[#064E3B] dark:text-[#C6A45C]">
                Source: {dua.source}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function WisdomSection() {
  const { progress, updateProgress } = useUmmah();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const items = useMemo(() => {
    if (selectedCategory === 'All') return AYAH_FOR_EVERY_MOMENT;
    return AYAH_FOR_EVERY_MOMENT.filter((w) => w.category === selectedCategory);
  }, [selectedCategory]);

  const toggleSave = (id: string) => {
    const exists = progress.savedWisdomIds.includes(id);
    const next = exists
      ? progress.savedWisdomIds.filter((x) => x !== id)
      : [...progress.savedWisdomIds, id];
    updateProgress({ savedWisdomIds: next });
  };

  const copyVerse = async (item: WisdomAyah) => {
    const text = `${item.arabic}\n"${item.translation}"\n— ${item.reference} (${item.surahName})\nShared via 1 UMMAH`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const downloadCard = (item: WisdomAyah) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 680;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#022C22';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#C6A45C';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    ctx.fillStyle = '#C6A45C';
    ctx.font = '600 22px Georgia, serif';
    ctx.fillText(`1 UMMAH · ${item.category}`, 72, 96);

    ctx.fillStyle = '#F8F5EC';
    ctx.font = '40px serif';
    ctx.textAlign = 'right';
    ctx.fillText(item.arabic, canvas.width - 72, 220, canvas.width - 144);

    ctx.textAlign = 'left';
    ctx.font = 'italic 28px Georgia, serif';
    const words = `"${item.translation}"`.split(' ');
    let line = '';
    let y = 340;
    for (const word of words) {
      const test = line + word + ' ';
      if (ctx.measureText(test).width > canvas.width - 144) {
        ctx.fillText(line, 72, y);
        line = word + ' ';
        y += 40;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, 72, y);

    ctx.fillStyle = '#C6A45C';
    ctx.font = '500 22px sans-serif';
    ctx.fillText(`${item.reference} · Surah ${item.surahName}`, 72, 600);

    const link = document.createElement('a');
    link.download = `1-ummah-${item.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-[#022C22] text-[#F8F5EC] p-6 sm:p-8 border border-[#C6A45C]/25 islamic-geometric-bg">
        <p className="text-xs text-[#C6A45C]">Quranic Wisdom for Life</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
          Ayah for Every Moment
        </h1>
        <p className="text-sm text-[#D8E2DD] mt-2 max-w-2xl">
          Verified Quranic verses paired with grounded contextual reflections for life&apos;s spiritual and emotional seasons—offered as thoughtful guidance without assigning arbitrary guarantees.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {WISDOM_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-[#064E3B] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/20'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {items.map((item) => {
          const saved = progress.savedWisdomIds.includes(item.id);
          return (
            <article
              key={item.id}
              className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 sm:p-7 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-[#2D473F] dark:text-[#C5D1CC]">
                  <span>{item.category}</span>
                  <span className="font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                    {item.reference} · {item.surahName}
                  </span>
                </div>

                <p className="font-arabic text-2xl sm:text-3xl text-right" dir="rtl">
                  {item.arabic}
                </p>

                <blockquote className="text-base font-medium leading-relaxed">
                  &ldquo;{item.translation}&rdquo;
                </blockquote>

                <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
                  {item.context}
                </p>
              </div>

              <div className="pt-4 border-t border-[#064E3B]/10 dark:border-[#C6A45C]/15 flex flex-wrap items-center justify-between gap-2">
                <button
                  onClick={() => toggleSave(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    saved
                      ? 'bg-[#C6A45C] text-[#011F1A]'
                      : 'bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{saved ? 'Saved' : 'Save Card'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyVerse(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#064E3B]/15 dark:border-[#C6A45C]/20 hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E]"
                  >
                    {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    onClick={() => downloadCard(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#064E3B] text-[#FFFFFF] hover:bg-[#022C22]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Card</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
