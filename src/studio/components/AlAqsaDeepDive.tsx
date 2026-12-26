import React, { useState } from 'react';
import { BookOpen, Compass, Info, Landmark, Layers, MapPin, ShieldCheck } from 'lucide-react';
import type { StudioInfoItem } from '../types';

interface AlAqsaDeepDiveProps {
  items: StudioInfoItem[];
  selectedItemId: string;
  onSelectLandmark: (id: string) => void;
}

interface TimelineMilestone {
  era: string;
  period: 'early' | 'medieval' | 'modern';
  title: string;
  summary: string;
  verification: 'Documented History' | 'Scholarly Note';
}

const AL_AQSA_TIMELINE: TimelineMilestone[] = [
  {
    era: 'Ancient Era',
    period: 'early',
    title: 'Second House of Worship in Prophetic Tradition',
    summary:
      'According to authenticated Hadith (Sahih al-Bukhari 3366), Al-Masjid al-Aqsa was established forty years after Al-Masjid al-Haram in Makkah. This platform presents the documented architectural history without depicting Prophets.',
    verification: 'Scholarly Note',
  },
  {
    era: '610–624 CE',
    period: 'early',
    title: 'First Qibla of Islam',
    summary:
      'Early Muslims in Makkah and for 16–17 months in Madinah faced Bayt al-Maqdis (Al-Aqsa) in daily prayer before Quran 2:144 redirected the Qibla toward the Kaaba in Makkah.',
    verification: 'Documented History',
  },
  {
    era: '637 CE',
    period: 'early',
    title: 'Caliph \'Umar ibn al-Khattab\'s Prayer Hall',
    summary:
      'Following the peaceful opening of Jerusalem, Caliph \'Umar cleared the southern part of the sacred esplanade and erected a modest wooden-roofed congregational mosque.',
    verification: 'Documented History',
  },
  {
    era: '691–715 CE',
    period: 'early',
    title: 'Umayyad Architectural Golden Age',
    summary:
      'Caliph \'Abd al-Malik commissioned the octagonal Dome of the Rock (completed 691/692 CE) and Dome of the Chain; his son al-Walid I expanded the grand southern Al-Qibli Mosque.',
    verification: 'Documented History',
  },
  {
    era: '1033 CE',
    period: 'medieval',
    title: 'Fatimid Reconstruction of Al-Qibli',
    summary:
      'After devastating earthquakes, Fatimid Caliph az-Zahir rebuilt Al-Qibli Mosque into its enduring seven-aisle plan and commissioned gold glass mosaics inside the triumphal arch.',
    verification: 'Documented History',
  },
  {
    era: '1187 CE',
    period: 'medieval',
    title: 'Ayyubid Restoration under Salah al-Din',
    summary:
      'Salah al-Din restored Muslim worship across the sanctuary, renewed the southern mihrab wall, and installed the historic carved wooden minbar crafted in Aleppo under Nur al-Din.',
    verification: 'Documented History',
  },
  {
    era: '1278–1450 CE',
    period: 'medieval',
    title: 'Mamluk Gates, Minarets & Mawazin',
    summary:
      'Mamluk patrons transformed the western and northern edges with soaring ablaq stone gates (notably Bab al-Qattanin), three square minarets, Al-Kas fountain (1327), and the upper terrace staircase arcades.',
    verification: 'Documented History',
  },
  {
    era: '1545–1561 CE',
    period: 'medieval',
    title: 'Ottoman Iznik Ceramic Tiles',
    summary:
      'Sultan Suleiman the Magnificent replaced the weathered exterior glass mosaics of the Dome of the Rock with iconic cobalt blue, turquoise, and yellow glazed Ottoman ceramic tiles.',
    verification: 'Documented History',
  },
  {
    era: '1927–1999 CE',
    period: 'modern',
    title: 'Conservation & Al-Marwani Reopening',
    summary:
      '20th-century restorations rebuilt the Bab al-Asbat minaret cap (post-1927 earthquake), restored the silver-grey lead dome of Al-Qibli, gilded the Dome of the Rock (1993–94), and reopened the vaulted Al-Marwani prayer hall.',
    verification: 'Documented History',
  },
];

const SIGNIFICANCE_PILLARS = [
  {
    title: 'Blessed Sanctuary in the Quran',
    citation: 'Surah Al-Isra 17:1 · Al-Anbiya 21:71',
    arabic: 'الْمَسْجِدِ الْأَقْصَى الَّذِي بَارَكْنَا حَوْلَهُ',
    text:
      'The Quran honours Al-Masjid al-Aqsa as the sanctuary whose surroundings Allah blessed—signifying spiritual barakah, sacred heritage, and lasting significance across generations.',
  },
  {
    title: 'One of the Three Sacred Mosques',
    citation: 'Sahih al-Bukhari 1189 · Sahih Muslim 1397',
    arabic: 'لَا تُشَدُّ الرِّحَالُ إِلَّا إِلَى ثَلَاثَةِ مَسَاجِدَ',
    text:
      'The Prophet Muhammad ﷺ explicitly named three mosques to which religious journeys are undertaken: Al-Masjid al-Haram (Makkah), Al-Masjid al-Nabawi (Madinah), and Al-Masjid al-Aqsa (Jerusalem).',
  },
  {
    title: 'Islam’s First Qibla',
    citation: 'Sahih al-Bukhari 399 · Surah Al-Baqarah 2:144',
    arabic: 'أُولَى الْقِبْلَتَيْنِ',
    text:
      'Before the direction of prayer turned toward the Kaaba in Makkah, the earliest Muslim community faced Bayt al-Maqdis—binding Jerusalem permanently to the daily memory of Salah.',
  },
];

export function AlAqsaDeepDive({
  items,
  selectedItemId,
  onSelectLandmark,
}: AlAqsaDeepDiveProps) {
  const [eraFilter, setEraFilter] = useState<'all' | 'early' | 'medieval' | 'modern'>('all');
  const [activeTab, setActiveTab] = useState<'overview' | 'significance' | 'timeline' | 'architecture'>('overview');

  const filteredTimeline =
    eraFilter === 'all'
      ? AL_AQSA_TIMELINE
      : AL_AQSA_TIMELINE.filter((m) => m.period === eraFilter);

  const tabs: Array<{ id: typeof activeTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Compound Plan', icon: Compass },
    { id: 'significance', label: 'Islamic Significance', icon: BookOpen },
    { id: 'timeline', label: 'Historical Timeline', icon: Layers },
    { id: 'architecture', label: 'Architecture Guide', icon: Landmark },
  ];

  const activeItem = items.find((i) => i.id === selectedItemId) ?? items[0];

  return (
    <section className="space-y-6 rounded-3xl bg-[#FFFFFF] dark:bg-[#02261F] border border-[#064E3B]/14 dark:border-[#C6A45C]/25 p-6 sm:p-8">
      {/* Header & Clarity Statement */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#064E3B]/12 dark:border-[#C6A45C]/20 pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-[#064E3B] dark:text-[#C6A45C]">
            Al-Masjid al-Aqsa · Sacred Architectural Study
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#011F1A] dark:text-[#F8F5EC]">
            Al-Aqsa Is the Entire Sacred Compound
          </h2>
          <p className="text-xs sm:text-sm text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
            A common misconception limits &ldquo;Al-Aqsa&rdquo; to only the silver-domed Al-Qibli Mosque or the golden-domed Dome of the Rock. In Islamic tradition and Waqf geography, <strong>Al-Masjid al-Aqsa</strong> encompasses the entire ~144-dunam walled esplanade—every courtyard, gate, minaret, subterranean hall, and domed pavilion within.
          </p>
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#064E3B] text-[#F8F5EC] border border-[#C6A45C]/50'
                    : 'bg-[#F8F5EC] dark:bg-[#052F27] text-[#2D473F] dark:text-[#C5D1CC] border border-[#064E3B]/10 dark:border-[#C6A45C]/15 hover:border-[#C6A45C]/45'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#C6A45C]" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Geographically Accurate Compound Plan Diagram */}
      {activeTab === 'overview' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-[#031F1A] border border-[#C6A45C]/30 p-5 text-[#F8F5EC]">
            <div className="flex items-center justify-between text-[11px] text-[#C6A45C] mb-3">
              <span>Interactive Plan Diagram (Click landmarks to focus 3D view)</span>
              <span>Approx. 144 Dunams</span>
            </div>

            <svg
              viewBox="0 0 420 340"
              className="w-full h-auto max-h-[340px] mx-auto select-none"
              role="img"
              aria-label="Schematic plan of the Al-Masjid al-Aqsa compound showing North, South Qibla, East, West walls, Dome of the Rock, Al-Qibli Mosque, Dome of the Chain, Al-Kas, Bab al-Rahmah, and four minarets"
            >
              {/* Compass labels */}
              <text x="210" y="16" textAnchor="middle" fill="#C6A45C" fontSize="10" fontWeight="600">
                NORTH (Bab al-Asbat · Hittah)
              </text>
              <text x="210" y="330" textAnchor="middle" fill="#C6A45C" fontSize="10" fontWeight="600">
                SOUTH · QIBLA TOWARD MAKKAH ↓
              </text>
              <text x="16" y="170" textAnchor="middle" fill="#A9BAB3" fontSize="9" transform="rotate(-90 16 170)">
                WEST (Old City Gates)
              </text>
              <text x="404" y="170" textAnchor="middle" fill="#A9BAB3" fontSize="9" transform="rotate(90 404 170)">
                EAST (Kidron Valley)
              </text>

              {/* Trapezoidal Sacred Compound Perimeter */}
              <polygon
                points="92,28 326,28 332,306 106,306"
                fill="#0C382E"
                stroke="#F2BF43"
                strokeWidth="2.5"
              />
              {/* Upper Elevated Terrace (Al-Sahn) */}
              <rect
                x="146"
                y="110"
                width="124"
                height="108"
                rx="3"
                fill="#164A3E"
                stroke="#C6A45C"
                strokeWidth="1.2"
                strokeDasharray="3 2"
                className="cursor-pointer"
                onClick={() => onSelectLandmark('mawazin')}
              />

              {/* Olive Groves subtle hints */}
              <circle cx="298" cy="82" r="10" fill="#2A5B40" opacity="0.7" className="cursor-pointer" onClick={() => onSelectLandmark('courtyards')} />
              <circle cx="305" cy="195" r="11" fill="#2A5B40" opacity="0.7" className="cursor-pointer" onClick={() => onSelectLandmark('courtyards')} />
              <circle cx="122" cy="85" r="9" fill="#2A5B40" opacity="0.7" className="cursor-pointer" onClick={() => onSelectLandmark('courtyards')} />

              {/* Dome of the Rock (Octagonal + Gold Dome) */}
              <g className="cursor-pointer" onClick={() => onSelectLandmark('dome-of-rock')}>
                <polygon
                  points="204,142 222,149 229,167 222,185 204,192 186,185 179,167 186,149"
                  fill="#195985"
                  stroke="#F2BF43"
                  strokeWidth="1.5"
                />
                <circle cx="204" cy="167" r="13" fill="#F2BF43" stroke="#FFF1C2" strokeWidth="1" />
                <text x="204" y="136" textAnchor="middle" fill="#F8F5EC" fontSize="8.5" fontWeight="600">
                  Dome of the Rock
                </text>
              </g>

              {/* Dome of the Chain */}
              <g className="cursor-pointer" onClick={() => onSelectLandmark('dome-of-chain')}>
                <circle cx="246" cy="167" r="8" fill="#3B8296" stroke="#C6A45C" strokeWidth="1.2" />
                <text x="246" y="185" textAnchor="middle" fill="#D4E0DB" fontSize="7.2">
                  Chain
                </text>
              </g>

              {/* Al-Kas Fountain */}
              <g className="cursor-pointer" onClick={() => onSelectLandmark('al-kas')}>
                <circle cx="208" cy="233" r="6" fill="#2EA5A5" stroke="#E0F2F1" strokeWidth="1" />
                <text x="234" y="236" fill="#C8EBDC" fontSize="7.5">
                  Al-Kas
                </text>
              </g>

              {/* Al-Qibli Mosque (Silver-Grey Dome) */}
              <g className="cursor-pointer" onClick={() => onSelectLandmark('qibli')}>
                <rect
                  x="166"
                  y="248"
                  width="88"
                  height="55"
                  rx="2"
                  fill="#5A6970"
                  stroke="#E5E9EC"
                  strokeWidth="1.5"
                />
                <circle cx="210" cy="285" r="11" fill="#A5B0B8" stroke="#FFFFFF" strokeWidth="1" />
                <text x="210" y="266" textAnchor="middle" fill="#F8F5EC" fontSize="8.5" fontWeight="600">
                  Al-Qibli Mosque
                </text>
              </g>

              {/* Al-Marwani Subterranean Hall */}
              <g className="cursor-pointer" onClick={() => onSelectLandmark('marwani')}>
                <rect
                  x="270"
                  y="258"
                  width="46"
                  height="38"
                  rx="2"
                  fill="#1E4D42"
                  stroke="#C6A45C"
                  strokeWidth="1"
                  strokeDasharray="3 2"
                />
                <text x="293" y="280" textAnchor="middle" fill="#E8DEC3" fontSize="6.8">
                  Marwani
                </text>
              </g>

              {/* Bab al-Rahmah (Golden Gate) on East Wall */}
              <g className="cursor-pointer" onClick={() => onSelectLandmark('golden-gate')}>
                <rect x="322" y="122" width="16" height="32" rx="2" fill="#C6A45C" />
                <text x="342" y="136" fill="#F2D99A" fontSize="7.5">
                  Bab al-Rahmah
                </text>
                <text x="342" y="146" fill="#C5D1CC" fontSize="6.8">
                  (Golden Gate)
                </text>
              </g>

              {/* Historic West Gates */}
              <g className="cursor-pointer" onClick={() => onSelectLandmark('west-gates')}>
                <rect x="86" y="140" width="12" height="12" fill="#C6A45C" />
                <text x="82" y="149" textAnchor="end" fill="#E8DEC3" fontSize="6.8">
                  Qattanin
                </text>
                <rect x="92" y="198" width="12" height="12" fill="#C6A45C" />
                <text x="88" y="207" textAnchor="end" fill="#E8DEC3" fontSize="6.8">
                  Silsilah
                </text>
                <rect x="98" y="246" width="12" height="12" fill="#C6A45C" />
                <text x="94" y="255" textAnchor="end" fill="#E8DEC3" fontSize="6.8">
                  Magharibah
                </text>
              </g>

              {/* Four Historic Minarets (West & North ONLY) */}
              <g className="cursor-pointer" onClick={() => onSelectLandmark('minarets')}>
                <circle cx="94" cy="34" r="5" fill="#F8F5EC" stroke="#C6A45C" strokeWidth="1.5" />
                <text x="86" y="38" textAnchor="end" fill="#C5D1CC" fontSize="6.8">
                  Al-Ghawanima
                </text>
                <circle cx="286" cy="32" r="5" fill="#F8F5EC" stroke="#C6A45C" strokeWidth="1.5" />
                <text x="286" y="45" textAnchor="middle" fill="#C5D1CC" fontSize="6.8">
                  Bab al-Asbat
                </text>
                <circle cx="99" cy="186" r="5" fill="#F8F5EC" stroke="#C6A45C" strokeWidth="1.5" />
                <circle cx="109" cy="298" r="5" fill="#F8F5EC" stroke="#C6A45C" strokeWidth="1.5" />
                <text x="100" y="294" textAnchor="end" fill="#C5D1CC" fontSize="6.8">
                  Al-Fakhriyya
                </text>
              </g>
            </svg>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl bg-[#F8F5EC] dark:bg-[#04241E] border border-[#064E3B]/12 dark:border-[#C6A45C]/20 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                <MapPin className="w-4 h-4" />
                <span>Currently Selected: {activeItem.category}</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#011F1A] dark:text-[#F8F5EC]">
                {activeItem.title}
              </h3>
              {activeItem.arabic && (
                <p className="font-arabic text-xl text-[#064E3B] dark:text-[#E8C97E]" dir="rtl">
                  {activeItem.arabic}
                </p>
              )}
              <p className="text-xs leading-relaxed text-[#2D473F] dark:text-[#C5D1CC]">
                {activeItem.summary}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {items.slice(0, 6).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectLandmark(item.id)}
                  className={`text-left p-3 rounded-xl border text-xs transition-colors ${
                    item.id === selectedItemId
                      ? 'bg-[#064E3B] text-[#F8F5EC] border-[#C6A45C]/60'
                      : 'bg-[#F8F5EC] dark:bg-[#04241E] text-[#011F1A] dark:text-[#E3ECE8] border-[#064E3B]/10 dark:border-[#C6A45C]/15 hover:border-[#C6A45C]/50'
                  }`}
                >
                  <p className="font-semibold truncate">{item.title.split(' (')[0]}</p>
                  <p className={`text-[11px] truncate mt-0.5 ${item.id === selectedItemId ? 'text-[#E8C97E]' : 'text-[#2D473F] dark:text-[#A9BAB3]'}`}>
                    {item.category}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Dedicated Islamic Significance Section */}
      {activeTab === 'significance' && (
        <div className="space-y-5">
          <div className="grid md:grid-cols-3 gap-4">
            {SIGNIFICANCE_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl bg-[#F8F5EC] dark:bg-[#04241E] border border-[#064E3B]/12 dark:border-[#C6A45C]/22 p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <p className="text-[11px] font-medium text-[#064E3B] dark:text-[#C6A45C]">
                    {pillar.citation}
                  </p>
                  <h3 className="font-display text-lg font-semibold text-[#011F1A] dark:text-[#F8F5EC]">
                    {pillar.title}
                  </h3>
                  <p className="font-arabic text-xl text-[#064E3B] dark:text-[#F2D99A] text-right leading-relaxed" dir="rtl">
                    {pillar.arabic}
                  </p>
                  <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
                    {pillar.text}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#EFEAE0] dark:bg-[#03211B] border border-[#064E3B]/10 dark:border-[#C6A45C]/20 p-4 flex items-start gap-3 text-xs text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#064E3B] dark:text-[#C6A45C] shrink-0 mt-0.5" />
            <p>
              <strong>Respectful Presentation Principle:</strong> Al-Masjid al-Aqsa holds profound significance connected to many Prophets in Islam, including Ibrahim, Dawud, Sulayman, &lsquo;Isa, and Muhammad (peace be upon them all). This educational experience strictly avoids any visual depiction of Prophets or artistic reconstruction of sacred prophetic events.
            </p>
          </div>
        </div>
      )}

      {/* Tab 3: Historical Timeline */}
      {activeTab === 'timeline' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Eras' },
              { id: 'early', label: 'Early & Umayyad' },
              { id: 'medieval', label: 'Fatimid, Ayyubid, Mamluk & Ottoman' },
              { id: 'modern', label: 'Modern Conservation' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setEraFilter(f.id as typeof eraFilter)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  eraFilter === f.id
                    ? 'bg-[#C6A45C] text-[#011F1A]'
                    : 'bg-[#F8F5EC] dark:bg-[#052F27] text-[#2D473F] dark:text-[#C5D1CC] border border-[#064E3B]/12 dark:border-[#C6A45C]/20'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTimeline.map((m) => (
              <div
                key={`${m.era}-${m.title}`}
                className="rounded-2xl bg-[#F8F5EC] dark:bg-[#04241E] border border-[#064E3B]/12 dark:border-[#C6A45C]/20 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono-tabular font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                    {m.era}
                  </span>
                  <span className="text-[#2D473F] dark:text-[#A9BAB3]">
                    {m.verification}
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-[#011F1A] dark:text-[#F8F5EC]">
                  {m.title}
                </h3>
                <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
                  {m.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Architectural Explanations & Accuracy Note */}
      {activeTab === 'architecture' && (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-[#F8F5EC] dark:bg-[#04241E] border border-[#064E3B]/12 dark:border-[#C6A45C]/20 p-5 space-y-2.5">
              <p className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                Silver-Grey Lead Dome · Southern Wall
              </p>
              <h3 className="font-display text-xl font-semibold text-[#011F1A] dark:text-[#F8F5EC]">
                Al-Qibli Mosque (Al-Jami&apos; al-Qibli)
              </h3>
              <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
                Serves as the principal covered congregational hall inside Al-Aqsa. Its tall central nave and flanking flat-roofed aisles direct rows toward the mihrab on the southern wall, capped by a ribbed lead-sheet dome resting on a clerestory drum.
              </p>
            </div>
            <div className="rounded-2xl bg-[#F8F5EC] dark:bg-[#04241E] border border-[#064E3B]/12 dark:border-[#C6A45C]/20 p-5 space-y-2.5">
              <p className="text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                Golden Dome · Central Elevated Terrace
              </p>
              <h3 className="font-display text-xl font-semibold text-[#011F1A] dark:text-[#F8F5EC]">
                Dome of the Rock (Qubbat al-Sakhrah)
              </h3>
              <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
                Completed in 691 CE as an octagonal shrine crowned by a timber double dome clad in gilded sheets. Its upper exterior features Ottoman cobalt-blue and turquoise Iznik tilework above book-matched marble panels.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#EFEAE0] dark:bg-[#03211B] border border-[#064E3B]/10 dark:border-[#C6A45C]/20 p-4 flex items-start gap-3 text-xs text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
            <Info className="w-4 h-4 text-[#064E3B] dark:text-[#C6A45C] shrink-0 mt-0.5" />
            <p>
              <strong>Illustrative 3D Model Disclosure:</strong> This real-time Three.js scene synthesises published site plans, historical descriptions, and architectural photography into a simplified procedural representation. Structures outside the main compound walls are muted hillside/urban context blocks rather than surveyed Old City buildings, and interior vaulted chambers such as Al-Marwani are indicated via their surface entrance plaza.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
