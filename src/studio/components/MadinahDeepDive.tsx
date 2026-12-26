import React, { useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  Compass,
  Landmark,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import type { StudioInfoItem } from '../types';
import madinahAerialImg from '../../assets/images/madinah_explorer_1798215186856.jpg';

interface MadinahDeepDiveProps {
  items: StudioInfoItem[];
  selectedItemId: string;
  onSelectLandmark: (id: string) => void;
}

interface MadinahTimelineEvent {
  id: string;
  year: string;
  hijri: string;
  phase: 'foundation' | 'community' | 'milestones' | 'closing';
  title: string;
  arabic?: string;
  summary: string;
  context: string;
  sourceLabel: string;
  verification: 'Established History' | 'Scholarly Context';
  relatedLandmarkId?: string;
}

const MADINAH_TIMELINE: MadinahTimelineEvent[] = [
  {
    id: 'hijrah',
    year: '622 CE',
    hijri: '1 AH',
    phase: 'foundation',
    title: 'The Hijrah to Madinah',
    arabic: 'الهِجْرَةُ النَّبَوِيَّة',
    summary:
      'Following years of persecution in Makkah, the Prophet Muhammad ﷺ and the early Muslims migrated northward to Yathrib, which became known as Al-Madinah al-Munawwarah.',
    context:
      'The Hijrah marked the turning point from a persecuted community into a structured civic and spiritual society, later adopted under Caliph \'Umar ibn al-Khattab as the starting epoch of the Islamic lunar calendar. Before entering the city centre, the Prophet ﷺ paused in Quba and established Masjid Quba.',
    sourceLabel: 'Surah At-Tawbah 9:40 · Sahih al-Bukhari 3905–3906',
    verification: 'Established History',
    relatedLandmarkId: 'masjid-quba',
  },
  {
    id: 'founding-nabawi',
    year: '622 CE',
    hijri: '1 AH',
    phase: 'foundation',
    title: 'Establishment of Al-Masjid an-Nabawi',
    arabic: 'بِنَاءُ الْمَسْجِدِ النَّبَوِي',
    summary:
      'Built collaboratively with sun-dried mudbrick walls, palm-trunk columns, and palm-frond roofing, the Prophet’s Mosque immediately anchored worship, learning, and civic life.',
    context:
      'The land belonged to two orphaned boys (Sahl and Suhayl), whose fair price was paid from the Prophet’s ﷺ companions’ funds before construction began. Adjacent modest chambers housed the Prophet’s ﷺ household, and the shaded Suffah veranda sheltered students of Quran and Hadith.',
    sourceLabel: 'Sahih al-Bukhari 428 · Sahih al-Bukhari 446',
    verification: 'Established History',
    relatedLandmarkId: 'masjid-nabawi',
  },
  {
    id: 'brotherhood',
    year: '622–623 CE',
    hijri: '1 AH',
    phase: 'community',
    title: 'Brotherhood Between Muhajirun & Ansar',
    arabic: 'المُؤَاخَاةُ بَيْنَ المُهَاجِرِينَ وَالأَنْصَار',
    summary:
      'The Prophet ﷺ paired the Makkan migrants (Muhajirun) with the local hosts of Madinah (Ansar) in an enduring covenant of mutual care, shelter, and social solidarity.',
    context:
      'This civic bond overcame tribal rivalries between the Aws and Khazraj and eased severe economic hardship faced by families who had left their homes and livelihoods in Makkah. The Quran praises the Ansar for welcoming and preferring their brothers even when in need.',
    sourceLabel: 'Surah Al-Hashr 59:9 · Sahih al-Bukhari 2049',
    verification: 'Established History',
    relatedLandmarkId: 'rawdah',
  },
  {
    id: 'constitution',
    year: '622–623 CE',
    hijri: '1 AH',
    phase: 'community',
    title: 'The Constitution of Madinah',
    arabic: 'صَحِيفَةُ الْمَدِينَة',
    summary:
      'A landmark written charter uniting Muslim clans and diverse non-Muslim tribes of Madinah as a single political community with shared defence obligations and religious autonomy.',
    context:
      'Preserved in early biographical histories (notably Ibn Ishaq / Ibn Hisham), the charter recognised each group’s right to practise its faith, barred internal blood feuds, established rule-of-law arbitration, and designated Madinah as a protected sanctuary (haram). Scholars note it represents an early constitutional framework of pluralism.',
    sourceLabel: 'Sirat Ibn Hisham · Early Historical Record',
    verification: 'Scholarly Context',
    relatedLandmarkId: 'masjid-nabawi',
  },
  {
    id: 'qiblah-change',
    year: '624 CE',
    hijri: '2 AH',
    phase: 'milestones',
    title: 'The Change of the Qiblah',
    arabic: 'تَحْوِيلُ الْقِبْلَة',
    summary:
      'After 16 to 17 months of praying toward Bayt al-Maqdis (Al-Aqsa), revelation redirected Muslims permanently toward the Sacred Mosque (Al-Kaaba) in Makkah.',
    context:
      'The event affirmed the distinct spiritual identity of the Muslim community while continuing to honour Jerusalem as Islam’s first Qiblah. Masjid al-Qiblatayn preserves the historic memory of the congregation turning southward mid-prayer upon hearing the new command.',
    sourceLabel: 'Surah Al-Baqarah 2:144 · Sahih al-Bukhari 399',
    verification: 'Established History',
    relatedLandmarkId: 'masjid-qiblatayn',
  },
  {
    id: 'battle-uhud',
    year: '625 CE',
    hijri: '3 AH',
    phase: 'milestones',
    title: 'Battle of Uhud & Lessons of Steadfastness',
    arabic: 'غَزْوَةُ أُحُد',
    summary:
      'Fought on the valley plain north of Madinah beneath Mount Uhud, testing the community’s discipline, unity, and trust in prophetic counsel.',
    context:
      'Early momentum shifted when archers stationed on Jabal ar-Rumah left their post prematurely. Seventy Companions—including Hamzah ibn \'Abd al-Muttalib—were martyred and buried at Uhud. Quranic verses in Surah Ali \'Imran comforted the believers and emphasised consultation, resilience, and humility.',
    sourceLabel: 'Surah Ali \'Imran 3:139–159 · Sahih al-Bukhari 3039',
    verification: 'Established History',
    relatedLandmarkId: 'mount-uhud',
  },
  {
    id: 'trench-expansion',
    year: '627–629 CE',
    hijri: '5–8 AH',
    phase: 'milestones',
    title: 'Trench, Hudaybiyyah & Consolidation',
    arabic: 'الخَنْدَق وَالحُدَيْبِيَة',
    summary:
      'Through defensive ingenuity at the Battle of the Trench, strategic diplomacy at Hudaybiyyah, and the peaceful Opening of Makkah, Madinah matured into the heart of the early Ummah.',
    context:
      'Following the Treaty of Khaybar (7 AH), Al-Masjid an-Nabawi underwent its first major physical expansion to accommodate the growing congregation arriving from across Arabia.',
    sourceLabel: 'Surah Al-Ahzab 33:9–25 · Surah Al-Fath 48:1',
    verification: 'Established History',
    relatedLandmarkId: 'masjid-nabawi',
  },
  {
    id: 'final-days',
    year: '632 CE',
    hijri: '11 AH',
    phase: 'closing',
    title: 'The Prophet’s ﷺ Final Days in Madinah',
    arabic: 'الأَيَّامُ الأَخِيرَةُ فِي الْمَدِينَة',
    summary:
      'After delivering the Farewell Sermon during Hajj, the Prophet Muhammad ﷺ returned to Madinah, spent his final illness in the chamber of \'Aishah (may Allah be pleased with her), and passed away in Rabi\' al-Awwal 11 AH.',
    context:
      'He was laid to rest in that very room adjacent to the southeastern edge of Al-Masjid an-Nabawi, beneath what centuries later became the Green Dome. Abu Bakr as-Siddiq (may Allah be pleased with him) addressed the grieving community with Quran 3:144, affirming the permanence of worshiping Allah alone.',
    sourceLabel: 'Surah Ali \'Imran 3:144 · Sahih al-Bukhari 4454',
    verification: 'Established History',
    relatedLandmarkId: 'green-dome',
  },
];

const LANDMARK_COORDS_SVG: Array<{
  id: string;
  label: string;
  x: number;
  y: number;
  note: string;
}> = [
  { id: 'mount-uhud', label: 'Mount Uhud', x: 222, y: 52, note: 'North (~5 km)' },
  { id: 'masjid-qiblatayn', label: 'Masjid al-Qiblatayn', x: 86, y: 112, note: 'Northwest (~4 km)' },
  { id: 'masjid-nabawi', label: 'Al-Masjid an-Nabawi', x: 210, y: 174, note: 'Central Sanctuary' },
  { id: 'rawdah', label: 'Rawdah ash-Sharifah', x: 204, y: 196, note: 'Inside South-Center' },
  { id: 'green-dome', label: 'Green Dome', x: 232, y: 196, note: 'Southeast Corner' },
  { id: 'jannat-al-baqi', label: 'Jannat al-Baqi', x: 320, y: 184, note: 'East of Piazza' },
  { id: 'masjid-quba', label: 'Masjid Quba', x: 210, y: 288, note: 'South (~3.5 km)' },
];

export function MadinahDeepDive({
  items,
  selectedItemId,
  onSelectLandmark,
}: MadinahDeepDiveProps) {
  const [activeTab, setActiveTab] = useState<'timeline' | 'map' | 'landmarks'>('timeline');
  const [phaseFilter, setPhaseFilter] = useState<'all' | MadinahTimelineEvent['phase']>('all');
  const [selectedEventId, setSelectedEventId] = useState<string>(MADINAH_TIMELINE[0].id);

  const visibleEvents =
    phaseFilter === 'all'
      ? MADINAH_TIMELINE
      : MADINAH_TIMELINE.filter((e) => e.phase === phaseFilter);

  const activeEvent =
    MADINAH_TIMELINE.find((e) => e.id === selectedEventId) ?? MADINAH_TIMELINE[0];

  const tabs: Array<{
    id: typeof activeTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'timeline', label: 'Historical Timeline', icon: CalendarClock },
    { id: 'map', label: 'Sacred Geography Map', icon: Compass },
    { id: 'landmarks', label: 'All 7 Landmarks', icon: Landmark },
  ];

  return (
    <section className="space-y-6 rounded-3xl bg-[#FFFFFF] dark:bg-[#02261F] border border-[#064E3B]/14 dark:border-[#C6A45C]/25 p-6 sm:p-8">
      {/* Section Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#064E3B]/12 dark:border-[#C6A45C]/20 pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-[#064E3B] dark:text-[#C6A45C]">
            Al-Madinah al-Munawwarah · Interactive Companion Guide
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#011F1A] dark:text-[#F8F5EC]">
            Journey Through the City of Prophet Muhammad ﷺ
          </h2>
          <p className="text-xs sm:text-sm text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
            Explore authentic milestones from the Hijrah through the Prophet’s ﷺ final days, inspect how the seven landmarks sit in compass relation to Al-Masjid an-Nabawi, and click any site to fly the 3D camera directly to it.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#064E3B] text-[#F8F5EC] border border-[#C6A45C]/55'
                    : 'bg-[#F8F5EC] dark:bg-[#052F27] text-[#2D473F] dark:text-[#C5D1CC] border border-[#064E3B]/12 dark:border-[#C6A45C]/15 hover:border-[#C6A45C]/45'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-[#C6A45C]" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Interactive Madinah Historical Timeline */}
      {activeTab === 'timeline' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              { id: 'all', label: 'All Events' },
              { id: 'foundation', label: 'Hijrah & Founding' },
              { id: 'community', label: 'Community & Charter' },
              { id: 'milestones', label: 'Madinan Milestones' },
              { id: 'closing', label: 'Final Days' },
            ] as Array<{ id: typeof phaseFilter; label: string }>).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setPhaseFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  phaseFilter === f.id
                    ? 'bg-[#C6A45C] text-[#011F1A]'
                    : 'bg-[#F4EFE4] dark:bg-[#052F27] text-[#2D473F] dark:text-[#C5D1CC] hover:bg-[#EAE2D3] dark:hover:bg-[#0A4D40]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Scrollable Chronological Rail */}
            <div className="lg:col-span-5 space-y-2.5 max-h-[430px] overflow-y-auto pr-1">
              {visibleEvents.map((evt) => {
                const isSelected = evt.id === activeEvent.id;
                return (
                  <button
                    key={evt.id}
                    type="button"
                    onClick={() => setSelectedEventId(evt.id)}
                    className={`w-full text-left rounded-2xl p-4 border transition-colors ${
                      isSelected
                        ? 'bg-[#042A21] text-[#F8F5EC] border-[#C6A45C]'
                        : 'bg-[#F8F5EC] dark:bg-[#052F27] text-[#011F1A] dark:text-[#E3ECE8] border-[#064E3B]/10 dark:border-[#C6A45C]/15 hover:border-[#C6A45C]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular mb-1">
                      <span className={isSelected ? 'text-[#F2D99A]' : 'text-[#064E3B] dark:text-[#C6A45C]'}>
                        {evt.year} · {evt.hijri}
                      </span>
                      <span className={isSelected ? 'text-[#C5D1CC]' : 'text-[#5A7269] dark:text-[#9DB2A9]'}>
                        {evt.verification}
                      </span>
                    </div>
                    <p className="font-display text-lg font-semibold leading-snug">{evt.title}</p>
                    <p
                      className={`text-xs mt-1 line-clamp-2 ${
                        isSelected ? 'text-[#D4E0DB]' : 'text-[#39544C] dark:text-[#B9C8C2]'
                      }`}
                    >
                      {evt.summary}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Selected Event Detail Panel */}
            <article className="lg:col-span-7 rounded-2xl bg-[#031F1A] text-[#F8F5EC] border border-[#C6A45C]/30 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C6A45C]/20 pb-3">
                <div>
                  <p className="text-[11px] font-mono-tabular text-[#C6A45C]">
                    {activeEvent.year} · {activeEvent.hijri} · {activeEvent.verification}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F8F5EC] mt-0.5">
                    {activeEvent.title}
                  </h3>
                </div>
                {activeEvent.arabic && (
                  <p className="font-arabic text-xl text-[#F2D99A]" dir="rtl">
                    {activeEvent.arabic}
                  </p>
                )}
              </div>

              <p className="text-sm leading-relaxed text-[#E9F0ED]">{activeEvent.summary}</p>
              <p className="text-xs sm:text-sm leading-relaxed text-[#C5D1CC]">
                {activeEvent.context}
              </p>

              <div className="pt-3 border-t border-[#C6A45C]/20 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2 text-xs text-[#E8DEC3]">
                  <BookOpen className="w-4 h-4 text-[#C6A45C] shrink-0 mt-0.5" />
                  <span>{activeEvent.sourceLabel}</span>
                </div>
                {activeEvent.relatedLandmarkId && (
                  <button
                    type="button"
                    onClick={() => onSelectLandmark(activeEvent.relatedLandmarkId!)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#C6A45C] text-[#011F1A] text-xs font-semibold hover:bg-[#D8B972] transition-colors whitespace-nowrap shrink-0"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Focus in 3D</span>
                  </button>
                )}
              </div>
            </article>
          </div>
        </div>
      )}

      {/* TAB 2: Interactive Sacred Orientation Map */}
      {activeTab === 'map' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 rounded-2xl bg-[#031F1A] border border-[#C6A45C]/30 p-5 text-[#F8F5EC]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#C6A45C] mb-3">
              <span>Schematic Compass Orientation (Click any site to focus 3D view)</span>
              <span>Distances artistically compressed</span>
            </div>

            <svg
              viewBox="0 0 420 330"
              className="w-full h-auto max-h-[340px] mx-auto select-none"
              role="img"
              aria-label="Compass orientation diagram of Madinah landmarks relative to Al-Masjid an-Nabawi"
            >
              {/* Compass Axes */}
              <line x1="210" y1="24" x2="210" y2="308" stroke="#C6A45C" strokeOpacity="0.18" strokeDasharray="4 4" />
              <line x1="36" y1="176" x2="384" y2="176" stroke="#C6A45C" strokeOpacity="0.18" strokeDasharray="4 4" />

              <text x="210" y="16" textAnchor="middle" fill="#C6A45C" fontSize="10" fontWeight="600">
                NORTH · Mount Uhud Ridge
              </text>
              <text x="210" y="322" textAnchor="middle" fill="#C6A45C" fontSize="10" fontWeight="600">
                SOUTH · Masjid Quba &amp; Qiblah Direction ↓
              </text>
              <text x="16" y="176" textAnchor="middle" fill="#A9BAB3" fontSize="9" transform="rotate(-90 16 176)">
                WEST
              </text>
              <text x="404" y="176" textAnchor="middle" fill="#A9BAB3" fontSize="9" transform="rotate(90 404 176)">
                EAST (Al-Baqi)
              </text>

              {/* Soft mountain ridge contour for Uhud */}
              <path
                d="M120 68 Q170 28 220 44 T320 66"
                fill="none"
                stroke="#A76B50"
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.7"
              />

              {/* Central Al-Masjid an-Nabawi footprint */}
              <rect
                x="166"
                y="146"
                width="88"
                height="62"
                rx="6"
                fill="#0D4A3A"
                stroke="#C6A45C"
                strokeWidth="2"
                className="cursor-pointer"
                onClick={() => onSelectLandmark('masjid-nabawi')}
              />

              {/* Subtle connecting routes */}
              <line x1="210" y1="208" x2="210" y2="276" stroke="#D9C7A2" strokeWidth="1.8" strokeOpacity="0.45" />
              <line x1="254" y1="180" x2="306" y2="182" stroke="#D9C7A2" strokeWidth="1.8" strokeOpacity="0.45" />
              <line x1="166" y1="154" x2="96" y2="118" stroke="#D9C7A2" strokeWidth="1.6" strokeDasharray="3 3" strokeOpacity="0.45" />

              {LANDMARK_COORDS_SVG.map((pt) => {
                const active = selectedItemId === pt.id;
                const isGreen = pt.id === 'green-dome';
                return (
                  <g
                    key={pt.id}
                    className="cursor-pointer"
                    onClick={() => onSelectLandmark(pt.id)}
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={active ? 10 : 7.5}
                      fill={isGreen ? '#127A4E' : active ? '#C6A45C' : '#0B3A2E'}
                      stroke={active ? '#FFF1C2' : '#C6A45C'}
                      strokeWidth={active ? 2.2 : 1.4}
                    />
                    <text
                      x={pt.x}
                      y={pt.id === 'rawdah' || pt.id === 'green-dome' ? pt.y + 20 : pt.y - 12}
                      textAnchor="middle"
                      fill="#F8F5EC"
                      fontSize="8.8"
                      fontWeight={active ? '700' : '500'}
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="rounded-2xl overflow-hidden border border-[#064E3B]/15 dark:border-[#C6A45C]/25 bg-[#021914]">
              <img
                src={madinahAerialImg}
                alt="Aerial illustration of Al-Masjid an-Nabawi and the Green Dome in Madinah with Mount Uhud in the distance"
                referrerPolicy="no-referrer"
                className="w-full h-44 object-cover object-center"
              />
              <div className="p-4 text-[#E3ECE8] text-xs leading-relaxed">
                <p className="font-semibold text-[#C6A45C] mb-1">
                  Geographic Context &amp; Bearing
                </p>
                <p>
                  Al-Masjid an-Nabawi rests in the heart of the Madinah oasis plain flanked by dark basalt lava tracts (Harrat). Mount Uhud rises roughly 5 km north, Jannat al-Baqi lies immediately east, Masjid Quba stands ~3.5 km south, and Masjid al-Qiblatayn sits to the northwest.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {LANDMARK_COORDS_SVG.map((pt) => {
                const active = selectedItemId === pt.id;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => onSelectLandmark(pt.id)}
                    className={`text-left px-3 py-2 rounded-xl border text-xs transition-colors ${
                      active
                        ? 'bg-[#064E3B] text-[#F8F5EC] border-[#C6A45C]'
                        : 'bg-[#F8F5EC] dark:bg-[#052F27] text-[#011F1A] dark:text-[#E3ECE8] border-[#064E3B]/10 dark:border-[#C6A45C]/15 hover:border-[#C6A45C]/50'
                    }`}
                  >
                    <p className="font-semibold truncate">{pt.label}</p>
                    <p className={active ? 'text-[#F2D99A] text-[10px]' : 'text-[#5A7269] dark:text-[#A9BAB3] text-[10px]'}>
                      {pt.note}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Quick Reference Directory for All 7 Landmarks */}
      {activeTab === 'landmarks' && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, idx) => {
            const active = selectedItemId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectLandmark(item.id)}
                className={`text-left rounded-2xl p-5 border transition-colors flex flex-col justify-between gap-3 ${
                  active
                    ? 'bg-[#042A21] text-[#F8F5EC] border-[#C6A45C]'
                    : 'bg-[#F8F5EC] dark:bg-[#052F27] text-[#011F1A] dark:text-[#E3ECE8] border-[#064E3B]/12 dark:border-[#C6A45C]/18 hover:border-[#C6A45C]/60'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular">
                    <span className={active ? 'text-[#F2D99A]' : 'text-[#064E3B] dark:text-[#C6A45C]'}>
                      0{idx + 1} · {item.category}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold leading-snug">{item.title}</h3>
                  {item.arabic && (
                    <p
                      className={`font-arabic text-lg ${active ? 'text-[#F2D99A]' : 'text-[#064E3B] dark:text-[#C6A45C]'}`}
                      dir="rtl"
                    >
                      {item.arabic}
                    </p>
                  )}
                  <p
                    className={`text-xs leading-relaxed line-clamp-3 ${
                      active ? 'text-[#D4E0DB]' : 'text-[#39544C] dark:text-[#C5D1CC]'
                    }`}
                  >
                    {item.summary}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#C6A45C]/20 flex items-center justify-between text-[11px]">
                  <span className={active ? 'text-[#C5D1CC]' : 'text-[#5A7269] dark:text-[#9DB2A9]'}>
                    {item.references[0]?.source ?? 'Verified Source'}
                  </span>
                  <span className={`font-semibold ${active ? 'text-[#F2D99A]' : 'text-[#064E3B] dark:text-[#C6A45C]'}`}>
                    View in 3D →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Educational Authenticity & Reconstruction Notice */}
      <div className="rounded-2xl bg-[#EFEAE0] dark:bg-[#021E18] border border-[#064E3B]/12 dark:border-[#C6A45C]/20 p-4 flex items-start gap-3 text-xs text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
        <ShieldCheck className="w-4 h-4 text-[#064E3B] dark:text-[#C6A45C] shrink-0 mt-0.5" />
        <p>
          <strong>Historical Authenticity &amp; 3D Notice:</strong> This interactive 3D environment is an artistic architectural representation with compressed urban distances so visitors can inspect Al-Masjid an-Nabawi alongside Jannat al-Baqi, Masjid Quba, Mount Uhud, and Masjid al-Qiblatayn in one panorama. It is not a literal survey replica. Allah and Prophet Muhammad ﷺ are never visually depicted, and no fictional voice or persona is used.
        </p>
      </div>
    </section>
  );
}
