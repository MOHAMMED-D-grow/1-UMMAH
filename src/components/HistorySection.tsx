import React, { useState } from 'react';
import { Globe, Landmark, Scale } from 'lucide-react';
import { HISTORICAL_ERAS, MAP_HUBS } from '../data/islamicHistory';
import { ResilientImage } from './GeometricMotifs';

export function HistorySection() {
  const [selectedEraId, setSelectedEraId] = useState(HISTORICAL_ERAS[0].id);
  const [selectedHubId, setSelectedHubId] = useState(MAP_HUBS[0].id);
  const [viewMode, setViewMode] = useState<'chronicles' | 'map'>('chronicles');

  const activeEra =
    HISTORICAL_ERAS.find((e) => e.id === selectedEraId) || HISTORICAL_ERAS[0];
  const activeHub = MAP_HUBS.find((h) => h.id === selectedHubId) || MAP_HUBS[0];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl overflow-hidden bg-[#022C22] text-[#F8F5EC] border border-[#C6A45C]/25">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#C6A45C]">Civilisation, Scholarship &amp; Heritage</p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
                Islamic History &amp; Civilisation
              </h1>
              <p className="text-sm text-[#D8E2DD] mt-2 leading-relaxed">
                Journey from the Rashidun Caliphate through Cordoba, Baghdad, Samarkand, and Timbuktu—with transparent distinction between established historical consensus and historiographical debate.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <button
                onClick={() => setViewMode('chronicles')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  viewMode === 'chronicles'
                    ? 'bg-[#C6A45C] text-[#011F1A]'
                    : 'bg-[#064E3B] text-[#F8F5EC]'
                }`}
              >
                Eras, Scholars &amp; Contributions
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  viewMode === 'map'
                    ? 'bg-[#C6A45C] text-[#011F1A]'
                    : 'bg-[#064E3B] text-[#F8F5EC]'
                }`}
              >
                Geographical Exploration Map
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[180px] relative">
            <ResilientImage
              src="/src/assets/images/islamic_history_observatory_1796815998477.jpg"
              alt="Antique brass Islamic astrolabe and architectural stonework"
              className="w-full h-full object-cover"
              fallbackTitle="Islamic History"
            />
          </div>
        </div>
      </section>

      {viewMode === 'chronicles' ? (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 space-y-2">
            {HISTORICAL_ERAS.map((era) => {
              const active = era.id === activeEra.id;
              return (
                <button
                  key={era.id}
                  onClick={() => setSelectedEraId(era.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                    active
                      ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                      : 'bg-[#FFFFFF] dark:bg-[#022C22] border-[#064E3B]/12 dark:border-[#C6A45C]/18 hover:border-[#C6A45C]'
                  }`}
                >
                  <p className={`text-xs ${active ? 'text-[#C6A45C]' : 'text-[#2D473F] dark:text-[#C5D1CC]'}`}>
                    {era.category} · {era.period}
                  </p>
                  <p className="font-semibold text-sm mt-0.5">{era.title}</p>
                </button>
              );
            })}
          </aside>

          <article className="lg:col-span-8 rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 sm:p-8 space-y-6">
            <div className="border-b border-[#064E3B]/10 dark:border-[#C6A45C]/15 pb-5">
              <p className="text-xs text-[#C6A45C]">
                {activeEra.category} · {activeEra.period} · {activeEra.region}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
                {activeEra.title}
              </h2>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Landmark className="w-4 h-4 text-[#C6A45C]" />
                <span>Established Historical Facts</span>
              </h3>
              <ul className="space-y-2.5 text-sm text-[#2D473F] dark:text-[#D8E2DD] list-disc pl-5 leading-relaxed">
                {activeEra.establishedFacts.map((fact, idx) => (
                  <li key={idx}>{fact}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/12 dark:border-[#C6A45C]/20 space-y-1.5">
              <h3 className="font-semibold text-xs flex items-center gap-2 text-[#064E3B] dark:text-[#C6A45C]">
                <Scale className="w-4 h-4" />
                <span>Historiographical Nuance &amp; Disputed Accounts</span>
              </h3>
              <p className="text-xs leading-relaxed text-[#2D473F] dark:text-[#C5D1CC]">
                {activeEra.scholarlyNuance}
              </p>
            </div>

            <div className="pt-2">
              <p className="text-xs font-medium text-[#2D473F] dark:text-[#C5D1CC]">
                Key Historical Figures: {activeEra.keyFigures.join(' · ')}
              </p>
            </div>
          </article>
        </div>
      ) : (
        <section className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 rounded-2xl bg-[#022C22] text-[#F8F5EC] border border-[#C6A45C]/25 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
                <Globe className="w-5 h-5 text-[#C6A45C]" />
                <span>Centres of Islamic Scholarship &amp; Civilisation</span>
              </h2>
              <span className="text-xs text-[#C6A45C]">Select a city marker</span>
            </div>

            <div className="relative w-full aspect-[16/10] rounded-2xl bg-[#011F1A] border border-[#C6A45C]/20 overflow-hidden islamic-geometric-bg">
              {/* Stylized historical trade & scholarship route lines */}
              <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
                <path
                  d="M16 33 Q 33 44, 45 46 T 53 53 L 54 59 M 45 46 L 49 43 L 51 39 L 58 41 L 74 30 M 16 33 L 20 66 L 45 46"
                  fill="none"
                  stroke="#C6A45C"
                  strokeWidth="0.35"
                  strokeDasharray="1.2 1.2"
                  opacity="0.55"
                />
              </svg>

              {MAP_HUBS.map((hub) => {
                const active = hub.id === activeHub.id;
                return (
                  <button
                    key={hub.id}
                    onClick={() => setSelectedHubId(hub.id)}
                    style={{ left: `${hub.x}%`, top: `${hub.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-transform ${
                      active
                        ? 'bg-[#C6A45C] text-[#011F1A] scale-110 z-10 shadow-md'
                        : 'bg-[#064E3B] text-[#F8F5EC] border border-[#C6A45C]/40 hover:scale-105'
                    }`}
                  >
                    {hub.city}
                  </button>
                );
              })}
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[#C6A45C]">{activeHub.era}</p>
                <h3 className="font-display text-3xl font-semibold">{activeHub.city}</h3>
              </div>
              <span className="font-arabic text-2xl text-[#064E3B] dark:text-[#C6A45C]">
                {activeHub.arabic}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#2D473F] dark:text-[#D8E2DD]">
              {activeHub.role}
            </p>
            <div className="p-4 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] text-xs">
              <span className="font-semibold block text-[#064E3B] dark:text-[#C6A45C]">
                Defining Landmark
              </span>
              <span className="mt-1 block">{activeHub.landmark}</span>
            </div>
          </aside>
        </section>
      )}
    </div>
  );
}
