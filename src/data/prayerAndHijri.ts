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

export const DEFAULT_HIJRI_TIMEZONE = 'Asia/Kolkata';

const GREGORIAN_WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

const GREGORIAN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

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

// Official Umm al-Qura month-length bitmasks for Hijri years 1440–1470 AH (Sep 2018 – Sep 2048 CE)
// Bit (m - 1) = 1 indicates a 30-day month; 0 indicates a 29-day month.
const UMM_AL_QURA_START_YEAR = 1440;
const UMM_AL_QURA_EPOCH_JD = 2458373; // Julian Day of 1 Muharram 1440 AH
const UMM_AL_QURA_MONTH_MASKS = [
  698, 1461, 1450, 3413, 2714, 2350, 622, 1373, 2778, 1748,
  1701, 2855, 2637, 1197, 1389, 2906, 1876, 3913, 3730, 3366,
  2646, 854, 1717, 2986, 2962, 2853, 1675, 2715, 1370, 2778,
  1460,
] as const;

function parseAsciiDigits(value: string | undefined): number {
  if (!value) return Number.NaN;
  const normalized = value
    .replace(/[\u0660-\u0669]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (ch) => String(ch.charCodeAt(0) - 0x06F0))
    .replace(/[^\d]/g, '');
  return normalized ? Number(normalized) : Number.NaN;
}

function gregorianToJulianDay(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

function getGregorianPartsInKolkata(date: Date): { year: number; month: number; day: number } {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: DEFAULT_HIJRI_TIMEZONE,
      calendar: 'gregory',
      numberingSystem: 'latn',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(date);

    const year = parseAsciiDigits(parts.find((p) => p.type === 'year')?.value);
    const month = parseAsciiDigits(parts.find((p) => p.type === 'month')?.value);
    const day = parseAsciiDigits(parts.find((p) => p.type === 'day')?.value);

    if (
      Number.isInteger(year) &&
      Number.isInteger(month) &&
      month >= 1 &&
      month <= 12 &&
      Number.isInteger(day) &&
      day >= 1 &&
      day <= 31
    ) {
      return { year, month, day };
    }
  } catch {
    // Fall back to fixed IST offset (Asia/Kolkata is UTC+05:30 with no DST)
  }

  const istDate = new Date(date.getTime() + 5.5 * 60 * 60 * 1000);
  return {
    year: istDate.getUTCFullYear(),
    month: istDate.getUTCMonth() + 1,
    day: istDate.getUTCDate(),
  };
}

function convertJdToUmmAlQura(jd: number): { year: number; month: number; day: number } {
  if (jd >= UMM_AL_QURA_EPOCH_JD) {
    let cursor = UMM_AL_QURA_EPOCH_JD;
    for (let i = 0; i < UMM_AL_QURA_MONTH_MASKS.length; i++) {
      const year = UMM_AL_QURA_START_YEAR + i;
      const mask = UMM_AL_QURA_MONTH_MASKS[i];
      for (let month = 1; month <= 12; month++) {
        const length = (mask & (1 << (month - 1))) !== 0 ? 30 : 29;
        if (jd < cursor + length) {
          return { year, month, day: jd - cursor + 1 };
        }
        cursor += length;
      }
    }
  }

  // Tabular Islamic fallback strictly for dates outside 1440–1470 AH (never Gregorian)
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { year, month, day };
}

function resolveHijriFromIntl(
  date: Date
): { year: number; month: number; day: number } | null {
  try {
    const formatter = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      calendar: 'islamic-umalqura',
      numberingSystem: 'latn',
      timeZone: DEFAULT_HIJRI_TIMEZONE,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    });

    // Reject silently substituted calendars (e.g. mobile WebKit/ICU falling back to gregory)
    const resolvedCalendar = formatter.resolvedOptions().calendar?.toLowerCase();
    if (resolvedCalendar !== 'islamic-umalqura') {
      return null;
    }

    const parts = formatter.formatToParts(date);
    const year = parseAsciiDigits(parts.find((p) => p.type === 'year')?.value);
    const month = parseAsciiDigits(parts.find((p) => p.type === 'month')?.value);
    const day = parseAsciiDigits(parts.find((p) => p.type === 'day')?.value);

    if (
      Number.isInteger(year) &&
      year >= 1300 &&
      year <= 1600 &&
      Number.isInteger(month) &&
      month >= 1 &&
      month <= 12 &&
      Number.isInteger(day) &&
      day >= 1 &&
      day <= 30
    ) {
      return { year, month, day };
    }
  } catch {
    return null;
  }

  return null;
}

export function getHijriDateInfo(date = new Date()) {
  const safeDate = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
  const greg = getGregorianPartsInKolkata(safeDate);
  const jd = gregorianToJulianDay(greg.year, greg.month, greg.day);

  const weekdayIndex = new Date(Date.UTC(greg.year, greg.month - 1, greg.day)).getUTCDay();
  const gregorian = `${GREGORIAN_WEEKDAYS[weekdayIndex]}, ${GREGORIAN_MONTHS[greg.month - 1]} ${greg.day}, ${greg.year}`;
  const dateKey = `${greg.year}-${String(greg.month).padStart(2, '0')}-${String(greg.day).padStart(2, '0')}`;

  // Use verified Umm al-Qura calendar only (never trust device locale month names like "July" for month 7)
  const hijriParts = resolveHijriFromIntl(safeDate) ?? convertJdToUmmAlQura(jd);
  const monthInfo = HIJRI_MONTHS[hijriParts.month - 1] ?? HIJRI_MONTHS[0];
  const formatted = `${monthInfo.name} ${hijriParts.day}, ${hijriParts.year} AH`;

  return {
    formatted,
    monthName: monthInfo.name,
    monthNumber: hijriParts.month,
    dayNumber: hijriParts.day,
    yearNumber: hijriParts.year,
    isRamadan: hijriParts.month === 9,
    gregorian,
    gregorianYear: greg.year,
    gregorianMonth: greg.month,
    gregorianDay: greg.day,
    dateKey,
    timezone: DEFAULT_HIJRI_TIMEZONE,
  };
}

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
