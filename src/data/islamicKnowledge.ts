export type LearningLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface KnowledgeLesson {
  id: string;
  title: string;
  level: LearningLevel;
  summary: string;
  keyPoints: string[];
  reference: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface KnowledgeTopic {
  id: string;
  title: string;
  arabicTerm: string;
  level: LearningLevel;
  overview: string;
  lessons: KnowledgeLesson[];
  quiz: QuizQuestion[];
}

export const KNOWLEDGE_TOPICS: KnowledgeTopic[] = [
  {
    id: 'five-pillars',
    title: 'Five Pillars of Islam',
    arabicTerm: 'أَرْكَان الإِسْلَام',
    level: 'Beginner',
    overview: 'The five foundational acts of worship upon which the practical life of a Muslim is built, narrated in the famous Hadith of Jibril and Ibn Umar.',
    lessons: [
      {
        id: 'fp-1',
        title: 'Shahadah & Salah: Testimony and Daily Prayer',
        level: 'Beginner',
        summary: 'Declaring the Oneness of Allah and the Messengership of Muhammad ﷺ, anchored by five daily prayers.',
        keyPoints: [
          'Shahadah affirms Tawhid (worship belongs solely to Allah) and following the Messenger ﷺ.',
          'Salah connects the believer to Allah five times daily: Fajr, Dhuhr, Asr, Maghrib, and Isha.',
        ],
        reference: 'Sahih al-Bukhari 8 · Sahih Muslim 16',
      },
      {
        id: 'fp-2',
        title: 'Zakat, Sawm & Hajj: Social Care and Pilgrimage',
        level: 'Beginner',
        summary: 'Purifying wealth for the vulnerable, fasting Ramadan, and performing Hajj once in a lifetime if able.',
        keyPoints: [
          'Zakat institutionalizes compassion for the poor and needy when wealth meets Nisab for a lunar year.',
          'Sawm in Ramadan cultivates Taqwa (God-consciousness) and empathy.',
          'Hajj unites the global Ummah in Makkah for those physically and financially able.',
        ],
        reference: 'Quran 2:183, 3:97, 9:60',
      },
    ],
    quiz: [
      {
        id: 'fp-q1',
        question: 'Which Hadith explicitly enumerates the Five Pillars of Islam?',
        options: [
          'Hadith of Ibn Umar: "Islam is built upon five..."',
          'Hadith on inheritance shares',
          'Hadith on market pricing',
        ],
        correctIndex: 0,
        explanation: 'Narrated by Abdullah ibn Umar in Sahih al-Bukhari (8) and Sahih Muslim (16).',
      },
      {
        id: 'fp-q2',
        question: 'On whom is the Hajj pilgrimage obligatory?',
        options: [
          'Every adult Muslim regardless of health or means',
          'Those who possess the physical and financial ability (Istita\'ah)',
          'Only residents of Makkah',
        ],
        correctIndex: 1,
        explanation: 'Quran 3:97 specifies "whoever is able to find thereto a way."',
      },
    ],
  },
  {
    id: 'six-pillars-iman',
    title: 'Six Pillars of Iman',
    arabicTerm: 'أَرْكَان الإِيمَان',
    level: 'Beginner',
    overview: 'The six foundational articles of Islamic faith taught by Angel Jibril in the presence of the Companions.',
    lessons: [
      {
        id: 'si-1',
        title: 'Belief in Allah, Angels & Revealed Books',
        level: 'Beginner',
        summary: 'Knowing Allah by His Beautiful Names, trusting the unseen world of Angels, and honouring divine Scriptures.',
        keyPoints: [
          'Belief in Allah encompasses His Lordship, exclusive right to worship, and Names and Attributes.',
          'Angels are honoured servants of Allah who never disobey His command.',
          'Muslims believe in the original revelations: Suhuf of Ibrahim, Tawrat, Zabur, Injil, and the preserved Quran.',
        ],
        reference: 'Sahih Muslim 8 (Hadith of Jibril) · Quran 2:285',
      },
      {
        id: 'si-2',
        title: 'Messengers, Last Day & Divine Decree (Qadar)',
        level: 'Beginner',
        summary: 'Honouring all Prophets equally, preparing for accountability on the Day of Judgement, and trusting Allah\'s decree.',
        keyPoints: [
          'All Prophets brought the same core message of worshipping Allah alone.',
          'Belief in Qadar affirms Allah\'s complete knowledge and wisdom alongside genuine human moral responsibility.',
        ],
        reference: 'Quran 2:285 · Sahih Muslim 8',
      },
    ],
    quiz: [
      {
        id: 'si-q1',
        question: 'How does the Quran describe believers\' attitude toward Allah\'s Messengers?',
        options: [
          'They distinguish only between early and late Messengers',
          'They say, "We make no distinction between any of His messengers"',
          'They only affirm messengers mentioned by name in Hadith',
        ],
        correctIndex: 1,
        explanation: 'Quran 2:285 states: "We make no distinction between any of His messengers."',
      },
    ],
  },
  {
    id: 'aqeedah',
    title: 'Aqeedah (Islamic Creed)',
    arabicTerm: 'العَقِيدَة',
    level: 'Intermediate',
    overview: 'The intellectual and spiritual foundations of Islamic theology: Tawhid, Prophethood, and the Hereafter.',
    lessons: [
      {
        id: 'aq-1',
        title: 'Dimensions of Tawhid (Oneness of Allah)',
        level: 'Intermediate',
        summary: 'Understanding Rububiyyah (Lordship), Uluhiyyah (Worship), and Asma was-Sifat (Names and Attributes).',
        keyPoints: [
          'Surah Al-Ikhlas (Quran 112) summarizes pure monotheism in four concise verses.',
          'Worship, prayer, and ultimate reliance belong strictly to Allah without intermediaries.',
        ],
        reference: 'Quran 112:1–4 · Quran 42:11',
      },
    ],
    quiz: [
      {
        id: 'aq-q1',
        question: 'Which Surah is described in Sahih al-Bukhari as equalling one-third of the Quran in meaning?',
        options: ['Surah Al-Kawthar', 'Surah Al-Ikhlas', 'Surah Al-Falaq'],
        correctIndex: 1,
        explanation: 'Surah Al-Ikhlas (112) focuses exclusively on the absolute Oneness and attributes of Allah.',
      },
    ],
  },
  {
    id: 'fiqh',
    title: 'Fiqh & Schools of Jurisprudence',
    arabicTerm: 'الفِقْه',
    level: 'Intermediate',
    overview: 'Practical legal methodology deriving everyday rulings from the Quran, Sunnah, scholarly consensus (Ijma\'), and analogical reasoning (Qiyas).',
    lessons: [
      {
        id: 'fq-1',
        title: 'Understanding the Four Sunni Madhahib',
        level: 'Intermediate',
        summary: 'How the Hanafi, Maliki, Shafi\'i, and Hanbali schools grew out of principled methodology and mutual respect.',
        keyPoints: [
          'Imams Abu Hanifah, Malik, Al-Shafi\'i, and Ahmad ibn Hanbal shared the same foundational creed while differing responsibly in interpretive methodology.',
          'Scholarly disagreement in secondary fiqh is a mercy and reflects depth of evidence analysis.',
        ],
        reference: 'Usul al-Fiqh · Al-Risalah of Imam al-Shafi\'i',
      },
    ],
    quiz: [
      {
        id: 'fq-q1',
        question: 'What are the four primary agreed-upon sources in classical Sunni Usul al-Fiqh?',
        options: [
          'Quran, Sunnah, Ijma\' (consensus), and Qiyas (analogy)',
          'Poetry, custom, astrology, and royal decree',
          'Dream interpretation and local proverbs',
        ],
        correctIndex: 0,
        explanation: 'Classical Sunni jurisprudence rests primarily upon Quran, Sunnah, Ijma\', and Qiyas.',
      },
    ],
  },
  {
    id: 'hadith',
    title: 'Hadith Sciences',
    arabicTerm: 'عُلُوم الحَدِيث',
    level: 'Advanced',
    overview: 'How Muslim scholars rigorously preserved the Prophetic tradition through chains of narration (Isnad) and textual verification (Matn).',
    lessons: [
      {
        id: 'hd-1',
        title: 'Isnad, Matn & Classifications of Authenticity',
        level: 'Advanced',
        summary: 'Distinguishing Sahih (authentic), Hasan (good), Da\'if (weak), and Mawdu\' (fabricated) narrations.',
        keyPoints: [
          'A Sahih hadith requires an unbroken chain of upright, precise narrators free of hidden defects or anomalies.',
          'Al-Kutub al-Sittah include Sahih al-Bukhari, Sahih Muslim, Abu Dawud, Tirmidhi, Nasa\'i, and Ibn Majah.',
        ],
        reference: 'Muqaddimah Ibn al-Salah',
      },
    ],
    quiz: [
      {
        id: 'hd-q1',
        question: 'What does "Isnad" refer to in Hadith methodology?',
        options: [
          'The chain of narrators transmitting the report',
          'The chapter heading added by a translator',
          'The poetic meter of an Arabic phrase',
        ],
        correctIndex: 0,
        explanation: 'Isnad is the verified chain of transmitters back to the Prophet ﷺ.',
      },
    ],
  },
  {
    id: 'sunnah',
    title: 'The Living Sunnah',
    arabicTerm: 'السُّنَّة النَّبَوِيَّة',
    level: 'Beginner',
    overview: 'Following the character, worship habits, mercy, and balanced daily rhythms of Prophet Muhammad ﷺ.',
    lessons: [
      {
        id: 'sn-1',
        title: 'Daily Sunnah Practices & Moderation',
        level: 'Beginner',
        summary: 'Starting with Bismillah, greeting with Salam, kindness to neighbours, and avoiding excess.',
        keyPoints: [
          'Prophet Muhammad ﷺ taught balanced worship: caring for one\'s body, family, and spiritual life together.',
          'Consistent small acts of goodness are most beloved to Allah.',
        ],
        reference: 'Sahih al-Bukhari 1975 · Sahih al-Bukhari 6464',
      },
    ],
    quiz: [
      {
        id: 'sn-q1',
        question: 'How did Prophet Muhammad ﷺ counsel companions who wanted to abandon sleep or marriage for non-stop worship?',
        options: [
          'He praised extreme deprivation',
          'He reminded them that the body, family, and guests all have rights',
          'He told them to isolate permanently in caves',
        ],
        correctIndex: 1,
        explanation: 'Reported in Sahih al-Bukhari (1975), emphasizing balance and fulfilling every right.',
      },
    ],
  },
  {
    id: 'manners',
    title: 'Islamic Manners (Adab & Akhlaq)',
    arabicTerm: 'الأَدَب وَالأَخْلَاق',
    level: 'Beginner',
    overview: 'Refining speech, truthfulness, humility, hospitality, and gentleness in daily interactions.',
    lessons: [
      {
        id: 'mn-1',
        title: 'Speech Ethics & Compassion',
        level: 'Beginner',
        summary: 'Speaking good or remaining silent, avoiding backbiting (Ghibah), and answering harshness with dignity.',
        keyPoints: [
          '"Whoever believes in Allah and the Last Day, let them speak good or remain silent."',
          'Quran 49:11–12 prohibits mockery, suspicion, and backbiting.',
        ],
        reference: 'Sahih al-Bukhari 6018 · Quran 49:11–12',
      },
    ],
    quiz: [
      {
        id: 'mn-q1',
        question: 'In Quran 49:12, what is backbiting (Ghibah) compared to?',
        options: [
          'Spilling clean water',
          'Eating the flesh of one\'s deceased sibling',
          'Losing a coin in sand',
        ],
        correctIndex: 1,
        explanation: 'Quran 49:12 vividly cautions against backbiting to instill aversion to harming others behind their backs.',
      },
    ],
  },
  {
    id: 'family',
    title: 'Family & Marriage',
    arabicTerm: 'الأُسْرَة وَالنِّكَاح',
    level: 'Intermediate',
    overview: 'Quranic principles of Sakina (tranquillity), Mawaddah (affection), Rahmah (mercy), and mutual rights within family life.',
    lessons: [
      {
        id: 'fm-1',
        title: 'Foundations of Mercy & Respecting Parents',
        level: 'Intermediate',
        summary: 'Marriage as a sacred covenant (Mithaqan Ghaliza) and lifelong gentleness toward parents and children.',
        keyPoints: [
          'Quran 30:21 frames marriage around tranquillity, love, and mercy.',
          'Quran 17:23 commands kindness to parents and forbids even an utterance of impatience ("Uff").',
        ],
        reference: 'Quran 30:21 · Quran 17:23 · Sahih al-Bukhari 5971',
      },
    ],
    quiz: [
      {
        id: 'fm-q1',
        question: 'Which three qualities does Quran 30:21 highlight as the purpose of marriage?',
        options: [
          'Status, lineage, and commerce',
          'Tranquillity (Sakinah), affection (Mawaddah), and mercy (Rahmah)',
          'Silence, solitude, and competition',
        ],
        correctIndex: 1,
        explanation: 'Quran 30:21 explicitly mentions Sakinah, Mawaddah, and Rahmah.',
      },
    ],
  },
  {
    id: 'halal-haram',
    title: 'Halal & Haram Principles',
    arabicTerm: 'الحَلَال وَالحَرَام',
    level: 'Intermediate',
    overview: 'Understanding the Islamic maxim that everything beneficial is lawful unless explicitly prohibited, alongside ethical nourishment.',
    lessons: [
      {
        id: 'hh-1',
        title: 'Presumption of Permissibility & Tayyib',
        level: 'Intermediate',
        summary: 'In worldly transactions and food, permissibility is the baseline while harm and impurity are restricted.',
        keyPoints: [
          'Quran 2:168 pairs Halal (lawful) with Tayyib (pure, wholesome, ethical).',
          'Seeking clear earnings and avoiding doubtful matters protects heart and livelihood.',
        ],
        reference: 'Quran 2:168 · Sahih al-Bukhari 52',
      },
    ],
    quiz: [
      {
        id: 'hh-q1',
        question: 'In Islamic legal maxims, what is the default ruling for everyday foods and worldly contracts unless evidence prohibits them?',
        options: ['Prohibited', 'Permissible (Al-Asl fil-Ashya al-Ibahah)', 'Disliked'],
        correctIndex: 1,
        explanation: 'In worldly matters (Mu\'amalat), the baseline principle is permissibility unless a clear prohibition exists.',
      },
    ],
  },
  {
    id: 'finance',
    title: 'Islamic Finance & Ethics',
    arabicTerm: 'المُعَامَلَات المَالِيَّة',
    level: 'Advanced',
    overview: 'Asset-backed ethical commerce: prohibition of Riba (interest/usury), Gharar (excessive uncertainty), and promotion of fair trade and charity.',
    lessons: [
      {
        id: 'fn-1',
        title: 'Trade vs Riba & Asset-Backed Contracts',
        level: 'Advanced',
        summary: 'Understanding why Islam encourages real productive trade (Murabahah, Musharakah, Mudarabah) while prohibiting interest.',
        keyPoints: [
          'Quran 2:275 contrasts productive trade (Bay\') with exploitative interest (Riba).',
          'Contracts must be transparent, mutually consented, and tied to real economic value.',
        ],
        reference: 'Quran 2:275–282 · AAOIFI Sharia Standards',
      },
    ],
    quiz: [
      {
        id: 'fn-q1',
        question: 'What does "Gharar" refer to in Islamic commercial ethics?',
        options: [
          'Charitable endowment (Waqf)',
          'Excessive ambiguity or deceptive uncertainty in a contract',
          'Zakat on agricultural harvest',
        ],
        correctIndex: 1,
        explanation: 'Gharar refers to excessive uncertainty in contract terms, price, or deliverability.',
      },
    ],
  },
  {
    id: 'arabic',
    title: 'Quranic Arabic Foundations',
    arabicTerm: 'اللُّغَة العَرَبِيَّة',
    level: 'Beginner',
    overview: 'Introduction to three-letter trilateral roots (Jidr), essential Quranic vocabulary, and vowel markings (Harakat).',
    lessons: [
      {
        id: 'ar-1',
        title: 'Trilateral Root System & High-Frequency Words',
        level: 'Beginner',
        summary: 'Learning how roots like س-ل-م (S-L-M: peace/safety) and ر-ح-م (R-H-M: mercy) unlock hundreds of Quranic words.',
        keyPoints: [
          'Root ك-ت-ب (K-T-B) connects Kitab (Book), Katib (Writer), and Maktub (Written).',
          'Fatha (a), Kasra (i), and Damma (u) guide accurate pronunciation and grammatical meaning.',
        ],
        reference: 'Classical Arabic Morphology (Sarf)',
      },
    ],
    quiz: [
      {
        id: 'ar-q1',
        question: 'Which English meaning belongs to the Arabic root ر-ح-م (R-H-M)?',
        options: ['Speed and travel', 'Mercy and compassion', 'Height and mountain'],
        correctIndex: 1,
        explanation: 'From ر-ح-م derive Ar-Rahman, Ar-Rahim, and Rahmah (mercy).',
      },
    ],
  },
  {
    id: 'tajweed',
    title: 'Tajweed & Recitation Rules',
    arabicTerm: 'عِلْم التَّجْوِيد',
    level: 'Intermediate',
    overview: 'Giving every Arabic letter its rightful articulation point (Makhraj) and characteristics (Sifat) when reciting the Quran.',
    lessons: [
      {
        id: 'tj-1',
        title: 'Rules of Noon Sakinah & Tanween',
        level: 'Intermediate',
        summary: 'Mastering Izhar (clear pronunciation), Idgham (merging), Iqlab (conversion), and Ikhfa (concealment).',
        keyPoints: [
          'Izhar occurs before the six throat letters (ء ه ع ح غ خ).',
          'Idgham merges into ي ر م ل و ن (Yarmaloon), with or without nasalization (Ghunnah).',
          'Iqlab converts Noon Sakinah into a light Meem sound before ب (Ba).',
        ],
        reference: 'Al-Muqaddimah al-Jazariyyah',
      },
      {
        id: 'tj-2',
        title: 'Madd (Elongation) & Qalqalah (Echoing Bounce)',
        level: 'Intermediate',
        summary: 'Holding natural vowels (2 counts) and longer Madd rules, plus the five Qalqalah letters: ق ط ب ج د.',
        keyPoints: [
          'Natural Madd (Madd Tabi\'i) is held for 2 vowel counts.',
          'Qalqalah (ق ط ب ج د — "Qutb Jad") applies when any of these five letters carries a Sukoon.',
        ],
        reference: 'Tuhfat al-Atfal · Al-Jazariyyah',
      },
    ],
    quiz: [
      {
        id: 'tj-q1',
        question: 'Which five letters make up the Qalqalah group?',
        options: ['ق ط ب ج د', 'ي ر م ل و ن', 'ء ه ع ح غ خ'],
        correctIndex: 0,
        explanation: 'Remembered by the mnemonic قُطْبُ جَدٍّ (Qaf, Ta, Ba, Jim, Dal).',
      },
    ],
  },
];
