export interface HistoricalEra {
  id: string;
  category:
    | 'Rashidun Caliphate'
    | 'Umayyad Period'
    | 'Abbasid Period'
    | 'Islamic Scholars'
    | 'Islamic Civilisation'
    | 'Scientific Contributions'
    | 'Islamic Architecture'
    | 'Important Historical Events';
  period: string;
  title: string;
  region: string;
  establishedFacts: string[];
  scholarlyNuance: string;
  keyFigures: string[];
}

export interface MapHub {
  id: string;
  city: string;
  arabic: string;
  era: string;
  x: number;
  y: number;
  role: string;
  landmark: string;
}

export const HISTORICAL_ERAS: HistoricalEra[] = [
  {
    id: 'rashidun',
    category: 'Rashidun Caliphate',
    period: '632–661 CE (11–40 AH)',
    title: 'The Rightly Guided Caliphate',
    region: 'Madinah, Kufa, Damascus, Cairo',
    establishedFacts: [
      'Comprised the leadership of Abu Bakr al-Siddiq, Umar ibn al-Khattab, Uthman ibn Affan, and Ali ibn Abi Talib (may Allah be pleased with them).',
      'Standardized and compiled the written Mushaf of the Quran under Abu Bakr and Uthman to preserve identical recitation across regions.',
      'Established public welfare stipends (Diwan), judicial separation, and the Hijri calendar system during Umar\'s caliphate.',
    ],
    scholarlyNuance: 'Early political disputes during the First Fitnah (656–661 CE) are interpreted differently across classical Sunni and Shi\'a historical traditions; historians carefully separate eyewitness chronicles from later partisan polemics.',
    keyFigures: ['Abu Bakr al-Siddiq', 'Umar ibn al-Khattab', 'Uthman ibn Affan', 'Ali ibn Abi Talib'],
  },
  {
    id: 'umayyad',
    category: 'Umayyad Period',
    period: '661–750 CE & 756–1031 CE (Andalusia)',
    title: 'Umayyad Caliphate & Cordoban Heritage',
    region: 'Damascus to Cordoba & Samarkand',
    establishedFacts: [
      'Shifted the administrative capital to Damascus and introduced standardized Arabic coinage and state chancery records under Abd al-Malik ibn Marwan.',
      'Constructed the Dome of the Rock (691 CE) in Jerusalem and the Great Mosque of Damascus (715 CE).',
      'In Al-Andalus (Spain), Abd al-Rahman I and successors built Cordoba into one of Europe\'s foremost centres of libraries, medicine, and public lighting.',
    ],
    scholarlyNuance: 'Classical chroniclers debate the degree to which Umayyad governance balanced hereditary rule with Shura (consultation), with Umar ibn Abd al-Aziz widely revered across traditions for justice and fiscal reform.',
    keyFigures: ['Abd al-Malik ibn Marwan', 'Umar ibn Abd al-Aziz', 'Abd al-Rahman III (Cordoba)'],
  },
  {
    id: 'abbasid',
    category: 'Abbasid Period',
    period: '750–1258 CE',
    title: 'Baghdad & The House of Wisdom',
    region: 'Baghdad, Rayy, Cairo, Central Asia',
    establishedFacts: [
      'Caliph al-Mansur founded Baghdad (Madinat al-Salam) in 762 CE as a circular planned city.',
      'Under Harun al-Rashid and al-Ma\'mun, Bayt al-Hikmah (House of Wisdom) catalyzed an unprecedented translation and original research movement across mathematics, astronomy, optics, and medicine.',
      'Ended as a unified seat in 1258 CE when Hulagu Khan\'s Mongol forces devastated Baghdad.',
    ],
    scholarlyNuance: 'Modern historians note that Bayt al-Hikmah functioned primarily as an imperial palace library and scholarly circle rather than a single modern university campus, and scholarly patronage flourished simultaneously in Cairo, Bukhara, and Nishapur.',
    keyFigures: ['Al-Mansur', 'Harun al-Rashid', 'Al-Ma\'mun'],
  },
  {
    id: 'scholars',
    category: 'Islamic Scholars',
    period: '8th–15th Century CE',
    title: 'Jurists, Historians & Polymaths',
    region: 'Madinah, Kufa, Baghdad, Tus, Tunis',
    establishedFacts: [
      'Imam al-Bukhari (810–870 CE) and Imam Muslim travelled thousands of miles verifying isnads to compile the two most trusted Hadith collections.',
      'Fatima al-Fihri founded Al-Qarawiyyin in Fez (859 CE), recognized by UNESCO as the oldest continually operating degree-granting institution.',
      'Ibn Khaldun (1332–1406 CE) authored the Muqaddimah, pioneering historiography, sociology, and economic cycles.',
    ],
    scholarlyNuance: 'While Al-Qarawiyyin began as a mosque-madrasa in 859 CE, historians distinguish between medieval mosque-circle ijazah traditions and modern European corporate university charters.',
    keyFigures: ['Imam al-Bukhari', 'Fatima al-Fihri', 'Al-Ghazali', 'Ibn Khaldun'],
  },
  {
    id: 'science',
    category: 'Scientific Contributions',
    period: '8th–14th Century CE',
    title: 'Algebra, Optics, Medicine & Astronomy',
    region: 'Baghdad, Cairo, Damascus, Cordoba',
    establishedFacts: [
      'Muhammad ibn Musa al-Khwarizmi authored Al-Kitab al-Mukhtasar fi Hisab al-Jabr wal-Muqabala (~820 CE), giving algebra its name and systematic methods.',
      'Ibn al-Haytham (Alhazen, d. 1040 CE) pioneered experimental controlled optics in Kitab al-Manazir, proving vision occurs when light enters the eye.',
      'Al-Zahrawi (Abulcasis) compiled Kitab al-Tasrif in Cordoba with illustrated surgical instruments; Ibn Sina\'s Canon of Medicine served as a medical standard for centuries.',
      'Mariam al-Ijliyyah (10th c. Aleppo) crafted precision astrolabes for astronomical timekeeping and Qibla calculations.',
    ],
    scholarlyNuance: 'Historians of science emphasize that Islamic scholars did not merely "preserve" Greek works; they critiqued Ptolemaic astronomy (e.g., Ibn al-Shatir and the Maragha school) and developed original algebraic and experimental methods.',
    keyFigures: ['Al-Khwarizmi', 'Ibn al-Haytham', 'Ibn Sina', 'Al-Zahrawi', 'Mariam al-Ijliyyah'],
  },
  {
    id: 'architecture',
    category: 'Islamic Architecture',
    period: '7th–17th Century CE',
    title: 'Sacred Geometry, Courtyards & Calligraphy',
    region: 'Jerusalem, Cordoba, Samarkand, Istanbul, Agra',
    establishedFacts: [
      'Islamic architecture avoids figurative representation in sacred spaces, elevating geometric tessellation, muqarnas (honeycomb vaulting), horseshoe and pointed arches, and Arabic calligraphy.',
      'Landmarks include the Great Mosque of Cordoba (double-tiered arches), Registan of Samarkand, Alhambra of Granada, Suleymaniye Mosque of Istanbul (Mimar Sinan), and Taj Mahal.',
    ],
    scholarlyNuance: 'Architectural motifs adapted local masonry traditions—Byzantine domes, Persian iwans, Andalusian brick, and Anatolian stone—into a unified spiritual vocabulary centred around light and symmetry.',
    keyFigures: ['Mimar Sinan', 'Ustad Ahmad Lahori'],
  },
  {
    id: 'civilisation',
    category: 'Islamic Civilisation',
    period: '8th–16th Century CE',
    title: 'Hospitals (Bimaristans), Waqf & Trade Networks',
    region: 'Cairo, Damascus, Timbuktu, Indian Ocean',
    establishedFacts: [
      'Public Bimaristans (such as Al-Mansuri in Cairo, 1284 CE) offered free medical care regardless of faith or wealth, funded by permanent charitable endowments (Waqf).',
      'Trans-Saharan and Indian Ocean trade linked Timbuktu\'s Sankore manuscripts with Kilwa, Gujarat, and Malacca, spreading Islam peacefully along maritime routes.',
    ],
    scholarlyNuance: 'Regional adoption of Islam in Southeast Asia and West Africa occurred over centuries through scholars, Sufi orders, and merchant communities rather than a single event.',
    keyFigures: ['Ibn Battuta', 'Mansa Musa', 'Qalawun'],
  },
  {
    id: 'events',
    category: 'Important Historical Events',
    period: '622–1492 CE',
    title: 'Turning Points in Global Islamic History',
    region: 'Madinah, Jerusalem, Baghdad, Granada',
    establishedFacts: [
      '622 CE: Hijrah to Madinah — origin of the Islamic calendar.',
      '751 CE: Battle of Talas — adoption of papermaking technology across the Islamic world, accelerating book production.',
      '1187 CE: Salahuddin al-Ayyubi\'s recovery of Jerusalem, noted by contemporaries for protecting civilians.',
      '1453 CE: Ottoman entry into Constantinople; 1492 CE: Fall of Granada.',
    ],
    scholarlyNuance: 'Casualty figures and chronicler speeches in medieval battle accounts vary widely across Arabic, Latin, and Persian sources and are treated cautiously by modern historians.',
    keyFigures: ['Salahuddin al-Ayyubi', 'Sultan Mehmed II'],
  },
];

export const MAP_HUBS: MapHub[] = [
  {
    id: 'makkah',
    city: 'Makkah',
    arabic: 'مَكَّة',
    era: 'Pre-Islamic to Present',
    x: 54,
    y: 59,
    role: 'Birthplace of Islam & Sacred Ka\'bah (Qibla of all Muslims)',
    landmark: 'Al-Masjid al-Haram',
  },
  {
    id: 'madinah',
    city: 'Madinah',
    arabic: 'المَدِينَة',
    era: '622 CE (1 AH)',
    x: 53,
    y: 53,
    role: 'First Islamic civic community & resting place of Prophet Muhammad ﷺ',
    landmark: 'Al-Masjid al-Nabawi',
  },
  {
    id: 'jerusalem',
    city: 'Jerusalem',
    arabic: 'القُدْس',
    era: '637 CE onward',
    x: 49,
    y: 43,
    role: 'First Qibla & site of Al-Isra wal-Mi\'raj',
    landmark: 'Al-Masjid al-Aqsa & Dome of the Rock',
  },
  {
    id: 'damascus',
    city: 'Damascus',
    arabic: 'دِمَشْق',
    era: '661–750 CE',
    x: 51,
    y: 39,
    role: 'Umayyad capital & scholarly centre of the Levant',
    landmark: 'Umayyad Mosque',
  },
  {
    id: 'baghdad',
    city: 'Baghdad',
    arabic: 'بَغْدَاد',
    era: '762–1258 CE',
    x: 58,
    y: 41,
    role: 'Abbasid capital & Bayt al-Hikmah (House of Wisdom)',
    landmark: 'Madinat al-Salam',
  },
  {
    id: 'cairo',
    city: 'Cairo',
    arabic: 'القَاهِرَة',
    era: '969 CE onward',
    x: 45,
    y: 46,
    role: 'Centre of Al-Azhar scholarship & Mamluk Bimaristans',
    landmark: 'Al-Azhar Mosque',
  },
  {
    id: 'cordoba',
    city: 'Cordoba',
    arabic: 'قُرْطُبَة',
    era: '756–1031 CE',
    x: 16,
    y: 33,
    role: 'Heart of Al-Andalus libraries, optics & medicine',
    landmark: 'Great Mosque of Cordoba',
  },
  {
    id: 'samarkand',
    city: 'Samarkand',
    arabic: 'سَمَرْقَنْد',
    era: '9th–15th Century',
    x: 74,
    y: 30,
    role: 'Silk Road observatory of Ulugh Beg & Hadith scholarship',
    landmark: 'Registan & Ulugh Beg Observatory',
  },
  {
    id: 'timbuktu',
    city: 'Timbuktu',
    arabic: 'تِمْبُكْتُو',
    era: '14th–16th Century',
    x: 20,
    y: 66,
    role: 'West African hub of hundreds of thousands of Islamic manuscripts',
    landmark: 'Sankore Mosque & University',
  },
];
