export interface VerifiedResource {
  id: string;
  category: 'Educational Institution' | 'Charitable Organisation' | 'Halal & Community' | 'Volunteering' | 'Events';
  name: string;
  region: string;
  description: string;
  url: string;
}

export const VERIFIED_DISCOVER_RESOURCES: VerifiedResource[] = [
  {
    id: 'r-islamic-relief',
    category: 'Charitable Organisation',
    name: 'Islamic Relief Worldwide',
    region: 'Global (40+ Countries)',
    description: 'Independent humanitarian and Zakat-eligible relief agency providing emergency aid, clean water, and orphan support worldwide.',
    url: 'https://www.islamic-relief.org',
  },
  {
    id: 'r-zakat-foundation',
    category: 'Charitable Organisation',
    name: 'Zakat Foundation of America',
    region: 'North America & Global',
    description: 'Verified 100% Zakat distribution policy supporting food security, education, and emergency relief.',
    url: 'https://www.zakat.org',
  },
  {
    id: 'r-seekers',
    category: 'Educational Institution',
    name: 'SeekersGuidance Global Islamic Seminary',
    region: 'Online / Global',
    description: 'Free structured courses in Aqeedah, Fiqh across Sunni schools, Arabic, and Quranic sciences taught by qualified scholars.',
    url: 'https://seekersguidance.org',
  },
  {
    id: 'r-zaytuna',
    category: 'Educational Institution',
    name: 'Zaytuna College',
    region: 'Berkeley, California',
    description: 'Accredited Muslim liberal arts college integrating classical Islamic sciences with humanities.',
    url: 'https://zaytuna.edu',
  },
  {
    id: 'r-yaqeen',
    category: 'Educational Institution',
    name: 'Yaqeen Institute for Islamic Research',
    region: 'Global Research',
    description: 'Peer-reviewed articles, infographics, and academic research on Islamic theology, history, and contemporary questions.',
    url: 'https://yaqeeninstitute.org',
  },
  {
    id: 'r-zabihah',
    category: 'Halal & Community',
    name: 'Zabihah Global Halal Directory',
    region: 'International',
    description: 'Community-reviewed directory of Halal restaurants, grocery markets, and prayer spaces across major cities.',
    url: 'https://www.zabihah.com',
  },
  {
    id: 'r-volunteer-muslim',
    category: 'Volunteering',
    name: 'Migrant & Community Food Pantry Initiatives',
    region: 'Local Mosques & Islamic Centres',
    description: 'Most local Masajid coordinate weekend soup kitchens, refugee welcome kits, and youth tutoring—use the live nearby mosque finder above to contact a local Masjid directly.',
    url: 'https://www.islamic-relief.org/get-involved/',
  },
  {
    id: 'r-events-calendar',
    category: 'Events',
    name: 'Annual Islamic Conventions & Sirah Conferences',
    region: 'Global & Online',
    description: 'Community conferences (ISNA, RIS Toronto, Global Peace & Unity, regional Masjid Seerah series) aligned with the Hijri calendar.',
    url: 'https://isna.net',
  },
];

export const ZAKAT_ASNAF_RECIPIENTS = [
  { arabic: 'الفُقَرَاء', name: 'Al-Fuqara', description: 'Those living in poverty without sufficient means for basic necessities.' },
  { arabic: 'المَسَاكِين', name: 'Al-Masakin', description: 'The needy whose income falls short of essential living costs.' },
  { arabic: 'العَامِلِين عَلَيْهَا', name: 'Al-Amilina Alayha', description: 'Authorized administrators collecting and distributing Zakat.' },
  { arabic: 'المُؤَلَّفَة قُلُوبُهُم', name: 'Al-Mu\'allafatu Qulubuhum', description: 'Those whose hearts are to be reconciled toward faith and community.' },
  { arabic: 'فِي الرِّقَاب', name: 'Fir-Riqab', description: 'Freeing individuals from bondage or coercive captivity.' },
  { arabic: 'الغَارِمِين', name: 'Al-Gharimin', description: 'Those burdened by overwhelming lawful debts they cannot repay.' },
  { arabic: 'فِي سَبِيلِ اللَّه', name: 'Fi Sabilillah', description: 'Striving in beneficial public causes serving the community and faith.' },
  { arabic: 'ابْن السَّبِيل', name: 'Ibn al-Sabil', description: 'Stranded travellers lacking resources to reach home safely.' },
];
