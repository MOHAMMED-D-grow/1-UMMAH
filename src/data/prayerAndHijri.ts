import { Coordinates, Qibla } from 'adhan';

export const UDUMALAIPETTAI_LOCATION = {
  name: 'Udumalaipettai',
  state: 'Tamil Nadu',
  country: 'India',
  fullLabel: 'Udumalaipettai, Tamil Nadu, India',
  lat: 10.5839,
  lng: 77.25,
  timezone: 'Asia/Kolkata',
};

export function getQiblaDirection(
  lat: number = UDUMALAIPETTAI_LOCATION.lat,
  lng: number = UDUMALAIPETTAI_LOCATION.lng
): number {
  const coords = new Coordinates(lat, lng);
  return Math.round(Qibla(coords) * 10) / 10;
}

export function getHijriDateInfo(date = new Date()) {
  const safeDate = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();

  let gregorian: string;
  try {
    const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    gregorian = new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      ...(localTimeZone ? { timeZone: localTimeZone } : {}),
    }).format(safeDate);
  } catch {
    gregorian = safeDate.toDateString();
  }

  const hijriLocales = [
    'en-TN-u-ca-islamic-umalqura',
    'en-u-ca-islamic-umalqura',
    'en-u-ca-islamic',
  ];

  for (const locale of hijriLocales) {
    try {
      const localTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const tzOpt = localTimeZone ? { timeZone: localTimeZone } : {};
      const formatted = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        ...tzOpt,
      }).format(safeDate);

      if (!formatted || !/\d/.test(formatted)) {
        continue;
      }

      const parts = new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
        ...tzOpt,
      }).formatToParts(safeDate);

      const monthNumber = Number(parts.find((p) => p.type === 'month')?.value || 1);
      const dayNumber = Number(parts.find((p) => p.type === 'day')?.value || 1);

      return {
        formatted,
        monthNumber: Number.isFinite(monthNumber) ? monthNumber : 1,
        dayNumber: Number.isFinite(dayNumber) ? dayNumber : 1,
        isRamadan: monthNumber === 9,
        gregorian,
      };
    } catch {
      // Try next supported Islamic calendar locale
    }
  }

  return {
    formatted: 'Islamic Calendar (Umm al-Qura)',
    monthNumber: 1,
    dayNumber: 1,
    isRamadan: false,
    gregorian,
  };
}

export const HIJRI_MONTHS = [
  { number: 1, name: 'Muharram', arabic: 'مُحَرَّم', significance: 'Sacred month; 1st Muharram marks the Hijri New Year; 10th is Ashura.' },
  { number: 2, name: 'Safar', arabic: 'صَفَر', significance: 'Second lunar month; early Madinan period community building.' },
  { number: 3, name: 'Rabi al-Awwal', arabic: 'رَبِيع الأَوَّل', significance: 'Month of the Prophet Muhammad ﷺ birth and migration arrival in Madinah.' },
  { number: 4, name: 'Rabi al-Thani', arabic: 'رَبِيع الثَّانِي', significance: 'Fourth month of the Hijri calendar.' },
  { number: 5, name: 'Jumada al-Ula', arabic: 'جُمَادَى الأُولَى', significance: 'Fifth month of the Hijri calendar.' },
  { number: 6, name: 'Jumada al-Akhirah', arabic: 'جُمَادَى الآخِرَة', significance: 'Sixth month of the Hijri calendar.' },
  { number: 7, name: 'Rajab', arabic: 'رَجَب', significance: 'One of the four sacred months (Al-Ashhur al-Hurum).' },
  { number: 8, name: 'Sha\'ban', arabic: 'شَعْبَان', significance: 'Month preceding Ramadan; Prophet ﷺ frequently fasted voluntary days.' },
  { number: 9, name: 'Ramadan', arabic: 'رَمَضَان', significance: 'Month of obligatory fasting and revelation of the Quran; Laylat al-Qadr in the last ten nights.' },
  { number: 10, name: 'Shawwal', arabic: 'شَوَّال', significance: '1st Shawwal is Eid al-Fitr; recommended six voluntary fasts.' },
  { number: 11, name: 'Dhu al-Qi\'dah', arabic: 'ذُو القَعْدَة', significance: 'One of the four sacred months; preparation for Hajj pilgrimage.' },
  { number: 12, name: 'Dhu al-Hijjah', arabic: 'ذُو الحِجَّة', significance: 'Sacred month of Hajj; 9th is Day of Arafah, 10th is Eid al-Adha.' },
];

export const DAILY_ROTATING_AYAHS = [
  {
    surah: 94,
    ayah: 5,
    surahName: 'Ash-Sharh',
    arabic: 'فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا',
    translation: 'For indeed, with hardship [will be] ease. Indeed, with hardship [will be] ease.',
    reference: 'Quran 94:5–6',
  },
  {
    surah: 2,
    ayah: 286,
    surahName: 'Al-Baqarah',
    arabic: 'لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    translation: 'Allah does not charge a soul except [with that within] its capacity.',
    reference: 'Quran 2:286',
  },
  {
    surah: 13,
    ayah: 28,
    surahName: 'Ar-Ra\'d',
    arabic: 'أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ',
    translation: 'Unquestionably, by the remembrance of Allah hearts are assured.',
    reference: 'Quran 13:28',
  },
  {
    surah: 2,
    ayah: 152,
    surahName: 'Al-Baqarah',
    arabic: 'فَٱذْكُرُونِىٓ أَذْكُرْكُمْ وَٱشْكُرُوا۟ لِى وَلَا تَكْفُرُونِ',
    translation: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.',
    reference: 'Quran 2:152',
  },
];

export const DAILY_AUTHENTIC_HADITH = [
  {
    arabic: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
    translation: 'Actions are judged by intentions, and every person shall have only that which they intended.',
    narrator: 'Umar ibn al-Khattab (may Allah be pleased with him)',
    source: 'Sahih al-Bukhari 1 · Sahih Muslim 1907',
  },
  {
    arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    translation: 'The best among you are those who learn the Quran and teach it.',
    narrator: 'Uthman ibn Affan (may Allah be pleased with him)',
    source: 'Sahih al-Bukhari 5027',
  },
  {
    arabic: 'أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ',
    translation: 'The most beloved of deeds to Allah are those that are most consistent, even if they are small.',
    narrator: 'Aisha (may Allah be pleased with her)',
    source: 'Sahih al-Bukhari 6464 · Sahih Muslim 783',
  },
  {
    arabic: 'مَنْ سَلَكَ طَرِيقًا يَلْتَمِسُ فِيهِ عِلْمًا سَهَّلَ اللَّهُ لَهُ بِهِ طَرِيقًا إِلَى الْجَنَّةِ',
    translation: 'Whoever treads a path seeking knowledge, Allah will make easy for them a path to Paradise.',
    narrator: 'Abu Hurayrah (may Allah be pleased with him)',
    source: 'Sahih Muslim 2699',
  },
];
