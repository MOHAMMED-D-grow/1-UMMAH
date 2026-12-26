import React, { useMemo, useState } from 'react';
import { BookOpen, Clock, Compass, Search, ShieldCheck, Star } from 'lucide-react';
import {
  PROPHETIC_KNOWLEDGE_NOTES,
  PROPHETS_LIBRARY,
  SEERAH_TIMELINE,
} from '../data/prophetsAndSeerah';
import { ResilientImage } from './GeometricMotifs';

export function ProphetsSection() {
  const [mode, setMode] = useState<'ulul-azm' | 'all-25' | 'seerah'>('ulul-azm');
  const [selectedProphetId, setSelectedProphetId] = useState<string>('adam');
  const [selectedUlulAzmId, setSelectedUlulAzmId] = useState<string>('nuh');
  const [searchQuery, setSearchQuery] = useState('');

  const ululAzmProphets = useMemo(
    () => PROPHETS_LIBRARY.filter((p) => p.isUlulAzm),
    []
  );

  const filteredProphets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PROPHETS_LIBRARY;
    return PROPHETS_LIBRARY.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.arabicName.includes(q) ||
        p.mainCause.toLowerCase().includes(q) ||
        p.community.toLowerCase().includes(q) ||
        String(p.order) === q
    );
  }, [searchQuery]);

  const selectedProphet =
    PROPHETS_LIBRARY.find((p) => p.id === selectedProphetId) || PROPHETS_LIBRARY[0];

  const activeUlulAzm =
    ululAzmProphets.find((p) => p.id === selectedUlulAzmId) || ululAzmProphets[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-3xl overflow-hidden bg-[#022C22] text-[#F8F5EC] border border-[#C6A45C]/25">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#C6A45C]">
                25 Prophets in the Quran · 5 Ulul Azm · Seerah of Muhammad ﷺ
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
                Prophets of Allah &amp; The Seerah
              </h1>
              <p className="text-sm text-[#D8E2DD] mt-2 leading-relaxed">
                Explore the 5 Messengers of Great Determination (Ulul Azm), all 25 Prophets named in the Noble Quran with their main cause and history, and the Seerah timeline of Prophet Muhammad ﷺ.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <button
                onClick={() => setMode('ulul-azm')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  mode === 'ulul-azm'
                    ? 'bg-[#C6A45C] text-[#011F1A]'
                    : 'bg-[#064E3B] text-[#F8F5EC]'
                }`}
              >
                5 Ulul Azm (Major Determination)
              </button>
              <button
                onClick={() => setMode('all-25')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  mode === 'all-25'
                    ? 'bg-[#C6A45C] text-[#011F1A]'
                    : 'bg-[#064E3B] text-[#F8F5EC]'
                }`}
              >
                All 25 Prophets in the Quran
              </button>
              <button
                onClick={() => setMode('seerah')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  mode === 'seerah'
                    ? 'bg-[#C6A45C] text-[#011F1A]'
                    : 'bg-[#064E3B] text-[#F8F5EC]'
                }`}
              >
                Seerah of Muhammad ﷺ
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[180px] relative">
            <ResilientImage
              src="/src/assets/images/prophets_desert_oasis_1796815999795.jpg"
              alt="Serene desert oasis valley at golden hour"
              className="w-full h-full object-cover"
              fallbackTitle="Stories of the Prophets"
            />
          </div>
        </div>
      </section>

      {/* Important Islamic Knowledge Summary */}
      <section className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold">Important Islamic Knowledge</h2>
          <span className="text-xs text-[#2D473F] dark:text-[#C5D1CC]">
            Quran &amp; Scholarly Context
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-5 pt-1">
          {[
            PROPHETIC_KNOWLEDGE_NOTES.namedInQuran,
            PROPHETIC_KNOWLEDGE_NOTES.reportedTotal,
            PROPHETIC_KNOWLEDGE_NOTES.ululAzm,
          ].map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/10 dark:border-[#C6A45C]/15 space-y-1.5"
            >
              <p className="font-mono-tabular text-2xl font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                {item.figure}
              </p>
              <h3 className="text-sm font-semibold">{item.title}</h3>
              <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Mode 1: Segregated 5 Ulul Azm Messengers of Great Determination */}
      {mode === 'ulul-azm' && (
        <section className="space-y-6">
          <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                  Ulul Azm · The Five Messengers of Great Determination
                </h2>
                <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] mt-1">
                  Referenced in Surah Al-Ahqaf (46:35) and Surah Al-Ahzab (33:7) for steadfastness across monumental trials.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {ululAzmProphets.map((p, idx) => {
                const active = p.id === activeUlulAzm.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedUlulAzmId(p.id)}
                    className={`text-left p-3.5 rounded-xl border transition-colors ${
                      active
                        ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                        : 'bg-[#F8F5EC] dark:bg-[#011F1A] border-[#064E3B]/12 dark:border-[#C6A45C]/18 hover:border-[#C6A45C]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className={`font-mono-tabular ${active ? 'text-[#C6A45C]' : 'text-[#2D473F] dark:text-[#C5D1CC]'}`}>
                        0{idx + 1}
                      </span>
                      <span className="font-arabic text-base text-[#C6A45C]">{p.arabicName}</span>
                    </div>
                    <p className="font-semibold text-xs sm:text-sm truncate">{p.name}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <article className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#064E3B]/10 dark:border-[#C6A45C]/15 pb-5">
              <div>
                <p className="text-xs text-[#C6A45C]">
                  #{activeUlulAzm.order} in Quran · Ulul Azm · {activeUlulAzm.eraSummary}
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
                  {activeUlulAzm.name}
                </h3>
                <p className="text-sm text-[#2D473F] dark:text-[#C5D1CC] mt-1">
                  {activeUlulAzm.title} · Sent to: {activeUlulAzm.community}
                </p>
              </div>
              <span className="font-arabic text-4xl text-[#064E3B] dark:text-[#C6A45C]">
                {activeUlulAzm.arabicName}
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div className="p-4 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/10 dark:border-[#C6A45C]/15 space-y-1.5">
                <p className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C] flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Main Prophetic Cause</span>
                </p>
                <p className="text-sm leading-relaxed">{activeUlulAzm.mainCause}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/10 dark:border-[#C6A45C]/15 space-y-1.5">
                <p className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Historical Background</span>
                </p>
                <p className="text-sm leading-relaxed">{activeUlulAzm.historyAndContext}</p>
              </div>
            </div>

            {activeUlulAzm.majorUlulAzmHistory && (
              <div className="space-y-3">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#C6A45C]" />
                  <span>Major Historical Events &amp; Turning Points</span>
                </h4>
                <div className="grid md:grid-cols-2 gap-4">
                  {activeUlulAzm.majorUlulAzmHistory.map((ev, i) => (
                    <div
                      key={ev.phase}
                      className="p-4 rounded-xl border border-[#064E3B]/12 dark:border-[#C6A45C]/18 space-y-1.5"
                    >
                      <p className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                        0{i + 1}. {ev.phase}
                      </p>
                      <p className="text-sm text-[#2D473F] dark:text-[#D8E2DD] leading-relaxed">
                        {ev.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <Star className="w-4 h-4 text-[#C6A45C]" />
                  <span>Enduring Lessons</span>
                </h4>
                <ul className="space-y-1.5 text-sm text-[#2D473F] dark:text-[#D8E2DD] list-disc pl-5">
                  {activeUlulAzm.lessons.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-sm flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#C6A45C]" />
                  <span>Quranic References ({activeUlulAzm.quranMentions})</span>
                </h4>
                <div className="space-y-2">
                  {activeUlulAzm.quranReferences.map((ref) => (
                    <div
                      key={ref.reference}
                      className="p-3 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/10 dark:border-[#C6A45C]/15"
                    >
                      <p className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                        {ref.reference}
                      </p>
                      <p className="text-xs mt-0.5 leading-relaxed">{ref.highlight}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </article>
        </section>
      )}

      {/* Mode 2: All 25 Prophets Named in the Quran */}
      {mode === 'all-25' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#2D473F] dark:text-[#C5D1CC]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any of the 25 Prophets by name, cause, or #..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 focus:outline-none focus:border-[#C6A45C]"
              />
            </div>

            <div className="max-h-[600px] overflow-y-auto space-y-1.5 pr-1">
              {filteredProphets.map((p) => {
                const active = p.id === selectedProphet.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProphetId(p.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                      active
                        ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                        : 'bg-[#F8F5EC]/60 dark:bg-[#011F1A]/60 border-[#064E3B]/10 dark:border-[#C6A45C]/15 hover:border-[#C6A45C]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`font-mono-tabular text-xs w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-[#C6A45C] text-[#011F1A] font-semibold'
                              : 'bg-[#EFEAE0] dark:bg-[#053A2E] text-[#064E3B] dark:text-[#C6A45C]'
                          }`}
                        >
                          {p.order}
                        </span>
                        <span className="font-semibold text-sm truncate">{p.name}</span>
                      </div>
                      <span className="font-arabic text-lg text-[#C6A45C] shrink-0">
                        {p.arabicName}
                      </span>
                    </div>
                    <p
                      className={`text-xs mt-1 line-clamp-1 ${
                        active ? 'text-[#D8E2DD]' : 'text-[#2D473F] dark:text-[#C5D1CC]'
                      }`}
                    >
                      {p.isUlulAzm ? 'Ulul Azm · ' : ''}
                      {p.mainCause}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>

          <article className="lg:col-span-7 rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#064E3B]/10 dark:border-[#C6A45C]/15 pb-5">
              <div>
                <p className="text-xs text-[#C6A45C]">
                  #{selectedProphet.order} of 25
                  {selectedProphet.isUlulAzm ? ' · Ulul Azm Messenger' : ''} · {selectedProphet.eraSummary}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
                  {selectedProphet.name}
                </h2>
                <p className="text-sm text-[#2D473F] dark:text-[#C5D1CC] mt-1">
                  {selectedProphet.title} · {selectedProphet.quranMentions}
                </p>
              </div>
              <span className="font-arabic text-4xl text-[#064E3B] dark:text-[#C6A45C]">
                {selectedProphet.arabicName}
              </span>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/10 dark:border-[#C6A45C]/15 space-y-1">
                <p className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                  Main Cause &amp; Mission
                </p>
                <p className="text-sm leading-relaxed">{selectedProphet.mainCause}</p>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                  History &amp; Community ({selectedProphet.community})
                </p>
                <p className="text-sm leading-relaxed text-[#2D473F] dark:text-[#D8E2DD]">
                  {selectedProphet.historyAndContext}
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2.5">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#C6A45C]" />
                  <span>Key Events</span>
                </h3>
                <ul className="space-y-2 text-sm text-[#2D473F] dark:text-[#D8E2DD] list-disc pl-5">
                  {selectedProphet.keyEvents.map((ev, i) => (
                    <li key={i}>{ev}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <Star className="w-4 h-4 text-[#C6A45C]" />
                  <span>Lessons &amp; Teachings</span>
                </h3>
                <ul className="space-y-2 text-sm text-[#2D473F] dark:text-[#D8E2DD] list-disc pl-5">
                  {selectedProphet.lessons.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-[#064E3B]/10 dark:border-[#C6A45C]/15">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#C6A45C]" />
                <span>Quranic References</span>
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {selectedProphet.quranReferences.map((ref) => (
                  <div
                    key={ref.reference}
                    className="p-3.5 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/10 dark:border-[#C6A45C]/15"
                  >
                    <p className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                      {ref.reference}
                    </p>
                    <p className="text-xs mt-1 leading-relaxed">{ref.highlight}</p>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </div>
      )}

      {/* Mode 3: Dedicated Seerah of Prophet Muhammad ﷺ */}
      {mode === 'seerah' && (
        <section className="space-y-5">
          <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 sm:p-8">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold">
              Chronological Seerah of Prophet Muhammad ﷺ
            </h2>
            <p className="text-sm text-[#2D473F] dark:text-[#D8E2DD] mt-2 max-w-3xl leading-relaxed">
              &ldquo;And We have not sent you, [O Muhammad], except as a mercy to the worlds.&rdquo; (Quran 21:107)
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {SEERAH_TIMELINE.map((stage, idx) => (
              <article
                key={stage.id}
                className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-[#2D473F] dark:text-[#C5D1CC]">
                  <span className="font-mono-tabular font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                    0{idx + 1}. {stage.year}
                  </span>
                  <span>{stage.location}</span>
                </div>
                <h3 className="font-display text-2xl font-semibold">{stage.title}</h3>
                <p className="text-sm leading-relaxed text-[#2D473F] dark:text-[#D8E2DD]">
                  {stage.summary}
                </p>
                <div className="pt-2 space-y-1.5">
                  <p className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C]">Key Teachings</p>
                  <ul className="list-disc pl-5 text-xs space-y-1 text-[#2D473F] dark:text-[#C5D1CC]">
                    {stage.teachings.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
                <p className="pt-2 border-t border-[#064E3B]/10 dark:border-[#C6A45C]/15 text-xs text-[#2D473F] dark:text-[#C5D1CC]">
                  Sources: {stage.reference}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
