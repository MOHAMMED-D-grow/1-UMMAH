import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  BotMessageSquare,
  Compass,
  HeartHandshake,
  MoonStar,
  Wallet,
} from 'lucide-react';
import { useUmmah } from '../context/UmmahContext';
import {
  DAILY_AUTHENTIC_HADITH,
  DAILY_ROTATING_AYAHS,
} from '../data/prayerAndHijri';
import { useLocalDateInfo } from '../hooks/useLocalDateInfo';
import { AYAH_FOR_EVERY_MOMENT, DUAS_LIBRARY } from '../data/duasAndWisdom';
import { KNOWLEDGE_TOPICS } from '../data/islamicKnowledge';
import { EightPointStar, ResilientImage } from './GeometricMotifs';

export function HomeDashboard() {
  const { preferences, progress, setActiveSection, openSurahAt, firebaseUser } = useUmmah();
  const [showRamadanPreview, setShowRamadanPreview] = useState(false);

  const { hijri } = useLocalDateInfo();

  const daySeed = hijri.gregorianDay + (hijri.gregorianMonth - 1) * 31;
  const todaysAyah = DAILY_ROTATING_AYAHS[daySeed % DAILY_ROTATING_AYAHS.length];
  const todaysHadith = DAILY_AUTHENTIC_HADITH[daySeed % DAILY_AUTHENTIC_HADITH.length];
  const todaysDua = DUAS_LIBRARY[daySeed % DUAS_LIBRARY.length];
  const featuredWisdom = AYAH_FOR_EVERY_MOMENT[daySeed % AYAH_FOR_EVERY_MOMENT.length];

  const greetingName =
    preferences.displayName || firebaseUser?.displayName?.split(' ')[0] || 'Companion';

  return (
    <div className="space-y-8">
      {/* Hero Banner with Architectural Courtyard Photography */}
      <section className="relative overflow-hidden rounded-3xl bg-[#022C22] text-[#F8F5EC] border border-[#C6A45C]/25 shadow-sm">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between islamic-geometric-bg">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#C6A45C]">
                <span>Assalamu Alaikum, {greetingName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold">{hijri.formatted}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#D8E2DD]/85">{hijri.gregorian}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl font-semibold leading-tight text-balance">
                Peace, Knowledge, and Presence in Your Daily Deen.
              </h1>

              <p className="text-sm sm:text-base text-[#D8E2DD] max-w-xl leading-relaxed">
                Explore verified Quranic text and audio, authentic Prophetic supplications, and trusted Islamic history in one tranquil space.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#C6A45C]/20 flex flex-wrap items-center justify-end gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => openSurahAt(progress.lastSurah, progress.lastAyah)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C6A45C] text-[#011F1A] text-sm font-semibold hover:bg-[#D5B777] transition-colors whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Continue Surah {progress.lastSurah}:{progress.lastAyah}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-[340px] bg-[#011F1A] overflow-hidden">
            <ResilientImage
              src="/assets/aistudio/image_ee5d1ad0.png"
              alt="1 UMMAH — One Ummah. Countless Hearts. One Deen."
              className="w-full h-full object-cover object-center block"
              fallbackTitle="1 UMMAH"
            />
          </div>
        </div>
      </section>

      {/* Quick Access Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            id: 'quran' as const,
            title: 'Noble Quran',
            subtitle: '114 Surahs · Audio & Tafsir',
            icon: BookOpen,
          },
          {
            id: 'deen' as const,
            title: 'Deen & Qibla',
            subtitle: 'Compass, Adhkar & Tracker',
            icon: Compass,
          },
          {
            id: 'duas' as const,
            title: 'Duas & Adhkar',
            subtitle: 'Authentic Supplications',
            icon: HeartHandshake,
          },
          {
            id: 'zakat' as const,
            title: 'Zakat Centre',
            subtitle: 'Nisab & 2.5% Calculator',
            icon: Wallet,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              onClick={() => setActiveSection(card.id)}
              className="group text-left p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 hover:border-[#C6A45C] transition-colors flex items-start gap-4"
            >
              <span className="w-10 h-10 rounded-xl bg-[#EFEAE0] dark:bg-[#053A2E] text-[#064E3B] dark:text-[#C6A45C] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-semibold text-sm group-hover:text-[#064E3B] dark:group-hover:text-[#C6A45C] transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] mt-1">{card.subtitle}</p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Ramadan Highlights (Automatically highlighted in Ramadan, with optional preview toggle) */}
      {(hijri.isRamadan || showRamadanPreview) ? (
        <section className="rounded-2xl bg-[#064E3B] text-[#F8F5EC] p-6 sm:p-8 border border-[#C6A45C]/30 islamic-geometric-bg">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <MoonStar className="w-6 h-6 text-[#C6A45C] shrink-0 mt-1" />
              <div>
                <p className="text-xs text-[#C6A45C]">
                  {hijri.isRamadan ? 'Ramadan Mubarak · Active Month' : 'Ramadan Preparation & Fasting Guide'}
                </p>
                <h2 className="font-display text-2xl font-semibold mt-0.5">
                  Ramadan &amp; Fasting Companion
                </h2>
                <p className="text-sm text-[#D8E2DD] mt-1">
                  Prepare spiritually for fasting, daily remembrance, and Quran recitation throughout the blessed month.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveSection('deen')}
                className="px-4 py-2 rounded-xl bg-[#C6A45C] text-[#011F1A] text-xs font-semibold hover:bg-[#D5B777] transition-colors"
              >
                Open Fasting Tracker
              </button>
              {!hijri.isRamadan && (
                <button
                  onClick={() => setShowRamadanPreview(false)}
                  className="text-xs text-[#D8E2DD] hover:underline"
                >
                  Hide
                </button>
              )}
            </div>
          </div>
        </section>
      ) : (
        <div className="flex items-center justify-between px-5 py-3.5 rounded-2xl bg-[#EFEAE0] dark:bg-[#022C22] border border-[#064E3B]/10 dark:border-[#C6A45C]/15 text-xs">
          <span className="flex items-center gap-2 text-[#2D473F] dark:text-[#C5D1CC]">
            <MoonStar className="w-4 h-4 text-[#C6A45C]" />
            <span>Ramadan highlights appear automatically during the blessed month (Hijri Month 9).</span>
          </span>
          <button
            onClick={() => setShowRamadanPreview(true)}
            className="font-medium text-[#064E3B] dark:text-[#C6A45C] hover:underline whitespace-nowrap ml-4"
          >
            Preview Ramadan Guide
          </button>
        </div>
      )}

      {/* Daily Spiritual Trio: Ayah, Hadith, Dua */}
      <section className="grid lg:grid-cols-3 gap-6">
        {/* Today's Ayah */}
        <article className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#2D473F] dark:text-[#C5D1CC] mb-4">
              <span>Today&apos;s Quranic Ayah</span>
              <span>{todaysAyah.reference}</span>
            </div>
            <p className="font-arabic text-2xl text-right text-[#011F1A] dark:text-[#F8F5EC] mb-4" dir="rtl">
              {todaysAyah.arabic}
            </p>
            <p className="text-sm text-[#2D473F] dark:text-[#D8E2DD] leading-relaxed">
              &ldquo;{todaysAyah.translation}&rdquo;
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-[#064E3B]/10 dark:border-[#C6A45C]/15 flex items-center justify-between">
            <span className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">Surah {todaysAyah.surahName}</span>
            <button
              onClick={() => openSurahAt(todaysAyah.surah, todaysAyah.ayah)}
              className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C] hover:underline"
            >
              Read in Quran
            </button>
          </div>
        </article>

        {/* Daily Authentic Hadith */}
        <article className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#2D473F] dark:text-[#C5D1CC] mb-4">
              <span>Daily Authentic Hadith</span>
              <span>Verified Narration</span>
            </div>
            <p className="font-arabic text-xl text-right text-[#011F1A] dark:text-[#F8F5EC] mb-4" dir="rtl">
              {todaysHadith.arabic}
            </p>
            <p className="text-sm text-[#2D473F] dark:text-[#D8E2DD] leading-relaxed">
              &ldquo;{todaysHadith.translation}&rdquo;
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-[#064E3B]/10 dark:border-[#C6A45C]/15 text-xs text-[#2D473F] dark:text-[#C5D1CC]">
            <p className="font-medium text-[#011F1A] dark:text-[#F8F5EC]">{todaysHadith.narrator}</p>
            <p className="mt-0.5">{todaysHadith.source}</p>
          </div>
        </article>

        {/* Daily Dua */}
        <article className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-[#2D473F] dark:text-[#C5D1CC] mb-4">
              <span>Daily Dua</span>
              <span>{todaysDua.category}</span>
            </div>
            <h3 className="font-semibold text-base mb-2">{todaysDua.title}</h3>
            <p className="font-arabic text-xl text-right text-[#011F1A] dark:text-[#F8F5EC] mb-3" dir="rtl">
              {todaysDua.arabic}
            </p>
            <p className="text-xs italic text-[#2D473F] dark:text-[#C5D1CC] mb-2">
              {todaysDua.transliteration}
            </p>
            <p className="text-sm text-[#2D473F] dark:text-[#D8E2DD] leading-relaxed">
              {todaysDua.translation}
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-[#064E3B]/10 dark:border-[#C6A45C]/15 flex items-center justify-between">
            <span className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">{todaysDua.source}</span>
            <button
              onClick={() => setActiveSection('duas')}
              className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C] hover:underline"
            >
              All Duas
            </button>
          </div>
        </article>
      </section>

      {/* Quranic Wisdom for Life & Learning Recommendations */}
      <section className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#C6A45C] mb-2">
              <EightPointStar className="w-4 h-4" />
              <span>Ayah for Every Moment · {featuredWisdom.category}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-4">
              Quranic Wisdom for Life
            </h2>
            <p className="font-arabic text-2xl text-right mb-4" dir="rtl">
              {featuredWisdom.arabic}
            </p>
            <p className="text-base text-[#011F1A] dark:text-[#F8F5EC] leading-relaxed mb-3">
              &ldquo;{featuredWisdom.translation}&rdquo;
            </p>
            <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
              {featuredWisdom.reference} · {featuredWisdom.context}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveSection('wisdom')}
              className="px-4 py-2 rounded-xl bg-[#064E3B] text-[#FFFFFF] text-xs font-semibold hover:bg-[#022C22] transition-colors"
            >
              Explore All 9 Moments
            </button>
            <button
              onClick={() => setActiveSection('noor')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#064E3B]/20 dark:border-[#C6A45C]/30 text-xs font-semibold hover:bg-[#EFEAE0] dark:hover:bg-[#053A2E] transition-colors"
            >
              <BotMessageSquare className="w-3.5 h-3.5 text-[#C6A45C]" />
              <span>Ask Noor AI</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 sm:p-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-semibold">Recommended Paths</h2>
            <button
              onClick={() => setActiveSection('learn')}
              className="text-xs font-medium text-[#064E3B] dark:text-[#C6A45C] hover:underline"
            >
              View All 12
            </button>
          </div>

          <div className="space-y-3">
            {KNOWLEDGE_TOPICS.slice(0, 4).map((topic) => (
              <button
                key={topic.id}
                onClick={() => setActiveSection('learn')}
                className="w-full text-left p-3.5 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/10 dark:border-[#C6A45C]/15 hover:border-[#C6A45C] transition-colors flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold">{topic.title}</p>
                  <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] mt-0.5">
                    {topic.level} · {topic.lessons.length} lessons · {topic.quiz.length} quiz questions
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#C6A45C] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
