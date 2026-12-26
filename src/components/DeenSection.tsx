import React, { useState } from 'react';
import {
  Calendar,
  Check,
  MoonStar,
  Sun,
} from 'lucide-react';
import { useUmmah } from '../context/UmmahContext';
import {
  getHijriDateInfo,
  getQiblaDirection,
  HIJRI_MONTHS,
  UDUMALAIPETTAI_LOCATION,
} from '../data/prayerAndHijri';
import { DUAS_LIBRARY } from '../data/duasAndWisdom';
import { AdhaanAudioPlayer } from './AdhaanAudioPlayer';

export function DeenSection() {
  const { progress, updateProgress } = useUmmah();
  const [activeTab, setActiveTab] = useState<'adhaan' | 'qibla' | 'calendar' | 'adhkar' | 'tracker'>('adhaan');

  const today = new Date();
  const hijri = getHijriDateInfo(today);
  const qiblaDirection = getQiblaDirection();

  const todayKey = today.toISOString().slice(0, 10);
  const todayWorship = progress.dailyWorship[todayKey] || {
    prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
    morningAdhkar: false,
    eveningAdhkar: false,
    quranPages: 0,
    fasting: false,
  };

  const updateTodayWorship = (patch: Partial<typeof todayWorship>) => {
    updateProgress({
      dailyWorship: {
        ...progress.dailyWorship,
        [todayKey]: { ...todayWorship, ...patch },
      },
    });
  };

  const completedPrayersCount = Object.values(todayWorship.prayers).filter(Boolean).length;
  const totalFastingDays = Object.values(progress.dailyWorship).filter((d) => d.fasting).length;

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-[#022C22] text-[#F8F5EC] p-6 sm:p-8 border border-[#C6A45C]/25 islamic-geometric-bg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#C6A45C]">Daily Islamic Practice Centre</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
              Deen &amp; Remembrance
            </h1>
            <p className="text-sm text-[#D8E2DD] mt-2">
              {hijri.formatted} · {hijri.gregorian}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: 'adhaan' as const, label: 'Adhaan الأَذَان' },
            { id: 'qibla' as const, label: 'Qibla Compass' },
            { id: 'calendar' as const, label: 'Hijri Calendar' },
            { id: 'adhkar' as const, label: 'Morning & Evening Adhkar' },
            { id: 'tracker' as const, label: 'Worship & Fasting Tracker' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#C6A45C] text-[#011F1A]'
                  : 'bg-[#064E3B] text-[#F8F5EC] hover:bg-[#08634B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {activeTab === 'adhaan' && <AdhaanAudioPlayer />}

      {activeTab === 'qibla' && (
        <section className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 sm:p-10 flex flex-col items-center text-center space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-3xl font-semibold">Qibla Direction Compass</h2>
            <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">
              Great-circle bearing from {UDUMALAIPETTAI_LOCATION.fullLabel} toward Al-Masjid al-Haram, Makkah
            </p>
          </div>

          <div className="relative w-64 h-64 flex items-center justify-center">
            <svg viewBox="0 0 220 220" className="w-full h-full">
              <circle
                cx="110"
                cy="110"
                r="98"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="2"
              />
              <circle
                cx="110"
                cy="110"
                r="82"
                fill="none"
                stroke="#C6A45C"
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text x="110" y="24" textAnchor="middle" className="fill-current text-[11px] font-semibold">
                N
              </text>
              <text x="198" y="114" textAnchor="middle" className="fill-current text-[11px] opacity-60">
                E
              </text>
              <text x="110" y="204" textAnchor="middle" className="fill-current text-[11px] opacity-60">
                S
              </text>
              <text x="22" y="114" textAnchor="middle" className="fill-current text-[11px] opacity-60">
                W
              </text>

              <g transform={`rotate(${qiblaDirection} 110 110)`}>
                <polygon points="110,28 118,110 110,124 102,110" fill="#C6A45C" />
                <polygon points="110,190 116,110 110,124 104,110" fill="#064E3B" opacity="0.5" />
                <circle cx="110" cy="110" r="6" fill="#064E3B" stroke="#C6A45C" strokeWidth="2" />
              </g>
            </svg>
          </div>

          <div>
            <p className="font-mono-tabular text-3xl font-semibold text-[#064E3B] dark:text-[#C6A45C]">
              {qiblaDirection}° from True North
            </p>
            <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] mt-1">
              Coordinates: {UDUMALAIPETTAI_LOCATION.lat.toFixed(4)}° N, {UDUMALAIPETTAI_LOCATION.lng.toFixed(4)}° E
            </p>
          </div>
        </section>
      )}

      {activeTab === 'calendar' && (
        <section className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#C6A45C]" />
                <span>Islamic Hijri Calendar (12 Lunar Months)</span>
              </h2>
              <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] mt-1">
                Today: {hijri.formatted} · {hijri.gregorian}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {HIJRI_MONTHS.map((m) => {
              const isCurrent = m.number === hijri.monthNumber;
              return (
                <div
                  key={m.number}
                  className={`p-4 rounded-xl border ${
                    isCurrent
                      ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                      : 'bg-[#F8F5EC] dark:bg-[#011F1A] border-[#064E3B]/10 dark:border-[#C6A45C]/15'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-sm">
                      {m.number}. {m.name}
                    </span>
                    <span className="font-arabic text-lg text-[#C6A45C]">{m.arabic}</span>
                  </div>
                  <p className={`text-xs leading-relaxed ${isCurrent ? 'text-[#D8E2DD]' : 'text-[#2D473F] dark:text-[#C5D1CC]'}`}>
                    {m.significance}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {activeTab === 'adhkar' && (
        <section className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <button
              onClick={() => updateTodayWorship({ morningAdhkar: !todayWorship.morningAdhkar })}
              className={`p-5 rounded-2xl border text-left flex items-center justify-between transition-colors ${
                todayWorship.morningAdhkar
                  ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                  : 'bg-[#FFFFFF] dark:bg-[#022C22] border-[#064E3B]/12 dark:border-[#C6A45C]/18'
              }`}
            >
              <div className="flex items-center gap-3">
                <Sun className="w-5 h-5 text-[#C6A45C]" />
                <div>
                  <p className="font-semibold text-sm">Morning Adhkar Completed</p>
                  <p className="text-xs opacity-80">After Fajr until Sunrise</p>
                </div>
              </div>
              {todayWorship.morningAdhkar && <Check className="w-5 h-5 text-[#C6A45C]" />}
            </button>

            <button
              onClick={() => updateTodayWorship({ eveningAdhkar: !todayWorship.eveningAdhkar })}
              className={`p-5 rounded-2xl border text-left flex items-center justify-between transition-colors ${
                todayWorship.eveningAdhkar
                  ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                  : 'bg-[#FFFFFF] dark:bg-[#022C22] border-[#064E3B]/12 dark:border-[#C6A45C]/18'
              }`}
            >
              <div className="flex items-center gap-3">
                <MoonStar className="w-5 h-5 text-[#C6A45C]" />
                <div>
                  <p className="font-semibold text-sm">Evening Adhkar Completed</p>
                  <p className="text-xs opacity-80">After Asr through Evening</p>
                </div>
              </div>
              {todayWorship.eveningAdhkar && <Check className="w-5 h-5 text-[#C6A45C]" />}
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {DUAS_LIBRARY.filter(
              (d) => d.category === 'Morning and Evening' || d.category === 'Protection'
            ).map((d) => (
              <article
                key={d.id}
                className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-[#2D473F] dark:text-[#C5D1CC]">
                  <span>{d.title}</span>
                  <span>{d.repetition || d.source}</span>
                </div>
                <p className="font-arabic text-2xl text-right" dir="rtl">
                  {d.arabic}
                </p>
                <p className="text-xs italic text-[#2D473F] dark:text-[#C5D1CC]">{d.transliteration}</p>
                <p className="text-sm leading-relaxed">{d.translation}</p>
                <p className="text-xs text-[#064E3B] dark:text-[#C6A45C]">{d.source}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'tracker' && (
        <section className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold">Daily Worship Log</h2>
            <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">
              {completedPrayersCount} of 5 prayers logged today ({todayKey})
            </p>

            <div className="space-y-2">
              <label className="text-xs font-medium block">Quran Pages Read Today</label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    updateTodayWorship({ quranPages: Math.max(0, todayWorship.quranPages - 1) })
                  }
                  className="px-3 py-1.5 rounded-lg border border-[#064E3B]/15 dark:border-[#C6A45C]/20 text-sm"
                >
                  -
                </button>
                <span className="font-mono-tabular text-lg font-semibold w-12 text-center">
                  {todayWorship.quranPages}
                </span>
                <button
                  onClick={() => updateTodayWorship({ quranPages: todayWorship.quranPages + 1 })}
                  className="px-3 py-1.5 rounded-lg bg-[#064E3B] text-[#FFFFFF] text-sm"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">Ramadan &amp; Sunnah Fasting</h2>
              <span className="font-mono-tabular text-sm font-semibold text-[#C6A45C]">
                {totalFastingDays} days logged
              </span>
            </div>
            <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">
              Record Ramadan fasts, Mondays/Thursdays, or Ayyam al-Bid (13th, 14th, 15th Hijri).
            </p>
            <button
              onClick={() => updateTodayWorship({ fasting: !todayWorship.fasting })}
              className={`w-full py-3 rounded-xl text-sm font-semibold transition-colors ${
                todayWorship.fasting
                  ? 'bg-[#064E3B] text-[#FFFFFF]'
                  : 'bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20'
              }`}
            >
              {todayWorship.fasting ? 'Fasted Today (Recorded)' : 'Mark Today as Fasting'}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
