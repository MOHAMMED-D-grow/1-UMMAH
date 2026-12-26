/**
 * Verified Quran data service designed to work seamlessly on BOTH static deployments
 * (Vercel, Netlify, Cloudflare) and full-stack Express environments.
 *
 * Calls the CORS-enabled AlQuran Cloud HTTPS API directly with strict response &
 * content-type validation, HTTPS audio normalization, and fallback CDN mirrors.
 */

export type TranslationLang = 'en' | 'ur' | 'ta';

export interface SurahSummary {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface AyahData {
  number: number;
  numberInSurah: number;
  juz: number;
  page: number;
  sajda: boolean;
  arabic: string;
  translation: string;
  audioUrl: string;
  audioFallbackUrl: string;
}

export interface SurahDetail {
  surah: SurahSummary;
  translationEdition: string;
  reciter: string;
  ayahs: AyahData[];
}

export interface SearchMatch {
  number: number;
  numberInSurah: number;
  text: string;
  surah: {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
  };
}

const ALQURAN_API_BASE = 'https://api.alquran.cloud/v1';

const EDITION_MAP: Record<TranslationLang, string> = {
  en: 'en.sahih',
  ur: 'ur.jalandhry',
  ta: 'ta.tamil',
};

const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
const memoryCache = new Map<string, { data: unknown; expiresAt: number }>();

function readCache<T>(key: string): T | null {
  const mem = memoryCache.get(key);
  if (mem && Date.now() < mem.expiresAt) {
    return mem.data as T;
  }
  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(`one_ummah_quran_${key}`);
      if (raw) {
        const parsed = JSON.parse(raw) as { data: T; expiresAt: number };
        if (parsed && Date.now() < parsed.expiresAt && parsed.data) {
          memoryCache.set(key, parsed);
          return parsed.data;
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }
  return null;
}

function writeCache<T>(key: string, data: T): void {
  const entry = { data, expiresAt: Date.now() + CACHE_TTL_MS };
  memoryCache.set(key, entry);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(`one_ummah_quran_${key}`, JSON.stringify(entry));
    } catch {
      // Ignore storage quota errors (memory cache still active)
    }
  }
}

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

function toHttpsAudio(url: unknown, globalAyahNumber: number): string {
  if (typeof url === 'string' && url.trim()) {
    const trimmed = url.trim();
    if (trimmed.startsWith('http://')) {
      return `https://${trimmed.slice('http://'.length)}`;
    }
    if (trimmed.startsWith('https://')) {
      return trimmed;
    }
  }
  return `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalAyahNumber}.mp3`;
}

function getEveryAyahUrl(surahNumber: number, ayahInSurah: number): string {
  return `https://everyayah.com/data/Alafasy_128kbps/${pad3(surahNumber)}${pad3(ayahInSurah)}.mp3`;
}

async function fetchJsonSafe(url: string, timeoutMs = 12000): Promise<any> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller?.signal,
    });

    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const text = await res.text();

    if (!contentType.includes('application/json') && !contentType.includes('+json')) {
      // Attempt safe parse only if payload looks like JSON
      const trimmed = text.trim();
      if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) {
        throw new Error(
          res.ok
            ? 'Received an unexpected non-JSON response from the Quran service.'
            : `Quran service returned HTTP ${res.status}.`
        );
      }
    }

    let json: any;
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error(
        res.ok
          ? 'The Quran service returned malformed data.'
          : `Quran service returned HTTP ${res.status}.`
      );
    }

    if (!res.ok) {
      const msg =
        (typeof json?.error === 'string' && json.error) ||
        (typeof json?.data === 'string' && json.data) ||
        `Quran service returned HTTP ${res.status}.`;
      const err = new Error(msg) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }

    return json;
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error('Request timed out while contacting the verified Quran service.');
    }
    throw err;
  } finally {
    if (timeoutId !== null) {
      window.clearTimeout(timeoutId);
    }
  }
}

export async function fetchSurahList(): Promise<SurahSummary[]> {
  const cacheKey = 'surahs_v1';
  const cached = readCache<SurahSummary[]>(cacheKey);
  if (cached && cached.length === 114) {
    return cached;
  }

  // Primary: direct CORS-enabled HTTPS API (works on Vercel static builds & everywhere)
  const sources = [
    `${ALQURAN_API_BASE}/surah`,
    '/api/quran/surahs',
  ];

  let lastError: Error | null = null;
  for (const url of sources) {
    try {
      const json = await fetchJsonSafe(url);
      const list = Array.isArray(json?.data)
        ? json.data
        : Array.isArray(json?.surahs)
        ? json.surahs
        : null;
      if (Array.isArray(list) && list.length === 114) {
        const normalized: SurahSummary[] = list.map((s: any) => ({
          number: Number(s.number),
          name: String(s.name || ''),
          englishName: String(s.englishName || ''),
          englishNameTranslation: String(s.englishNameTranslation || ''),
          numberOfAyahs: Number(s.numberOfAyahs || 0),
          revelationType: String(s.revelationType || ''),
        }));
        writeCache(cacheKey, normalized);
        return normalized;
      }
      throw new Error('Incomplete Surah index received.');
    } catch (err: any) {
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError || new Error('Unable to load the 114 Surahs right now. Please try again.');
}

export async function fetchSurahDetail(
  surahNumber: number,
  lang: TranslationLang
): Promise<SurahDetail> {
  if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
    throw new Error('Surah number must be between 1 and 114.');
  }

  const edition = EDITION_MAP[lang] || EDITION_MAP.en;
  const cacheKey = `surah_${surahNumber}_${edition}_v1`;
  const cached = readCache<SurahDetail>(cacheKey);
  if (cached && Array.isArray(cached.ayahs) && cached.ayahs.length > 0) {
    return cached;
  }

  // Primary: direct CORS-enabled AlQuran Cloud API
  try {
    const json = await fetchJsonSafe(
      `${ALQURAN_API_BASE}/surah/${surahNumber}/editions/quran-uthmani,${edition},ar.alafasy`,
      15000
    );
    if (Array.isArray(json?.data) && json.data.length >= 2) {
      const [arabicEdition, translationEdition, audioEdition] = json.data;
      if (!Array.isArray(arabicEdition?.ayahs) || arabicEdition.ayahs.length === 0) {
        throw new Error('Incomplete Uthmani text received.');
      }

      const payload: SurahDetail = {
        surah: {
          number: Number(arabicEdition.number),
          name: String(arabicEdition.name || ''),
          englishName: String(arabicEdition.englishName || ''),
          englishNameTranslation: String(arabicEdition.englishNameTranslation || ''),
          revelationType: String(arabicEdition.revelationType || ''),
          numberOfAyahs: Number(arabicEdition.numberOfAyahs || arabicEdition.ayahs.length),
        },
        translationEdition: String(translationEdition?.edition?.englishName || edition),
        reciter: String(audioEdition?.edition?.englishName || 'Mishary Rashid Alafasy'),
        ayahs: arabicEdition.ayahs.map((ayah: any, index: number) => {
          const globalNum = Number(ayah.number);
          const inSurah = Number(ayah.numberInSurah);
          return {
            number: globalNum,
            numberInSurah: inSurah,
            juz: Number(ayah.juz || 1),
            page: Number(ayah.page || 1),
            sajda: Boolean(ayah.sajda),
            arabic: String(ayah.text || ''),
            translation: String(translationEdition?.ayahs?.[index]?.text || ''),
            audioUrl: toHttpsAudio(audioEdition?.ayahs?.[index]?.audio, globalNum),
            audioFallbackUrl: getEveryAyahUrl(Number(arabicEdition.number), inSurah),
          };
        }),
      };

      writeCache(cacheKey, payload);
      return payload;
    }
    throw new Error('Unexpected Surah data format.');
  } catch (directErr: any) {
    // Secondary fallback: Express proxy when available (e.g. restricted browser network)
    try {
      const proxy = await fetchJsonSafe(`/api/quran/surah/${surahNumber}?lang=${lang}`, 12000);
      if (proxy?.surah && Array.isArray(proxy?.ayahs) && proxy.ayahs.length > 0) {
        const normalized: SurahDetail = {
          ...proxy,
          ayahs: proxy.ayahs.map((ayah: any) => ({
            number: Number(ayah.number),
            numberInSurah: Number(ayah.numberInSurah),
            juz: Number(ayah.juz || 1),
            page: Number(ayah.page || 1),
            sajda: Boolean(ayah.sajda),
            arabic: String(ayah.arabic || ''),
            translation: String(ayah.translation || ''),
            audioUrl: toHttpsAudio(ayah.audioUrl, Number(ayah.number)),
            audioFallbackUrl: getEveryAyahUrl(Number(proxy.surah.number), Number(ayah.numberInSurah)),
          })),
        };
        writeCache(cacheKey, normalized);
        return normalized;
      }
    } catch {
      // Throw original direct error below
    }
    throw directErr instanceof Error
      ? directErr
      : new Error('Unable to load this Surah right now. Please check your connection and retry.');
  }
}

export async function searchQuranVerses(
  query: string,
  lang: TranslationLang
): Promise<{ count: number; matches: SearchMatch[] }> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    throw new Error('Please enter at least 2 characters to search.');
  }
  const edition = EDITION_MAP[lang] || EDITION_MAP.en;

  try {
    const json = await fetchJsonSafe(
      `${ALQURAN_API_BASE}/search/${encodeURIComponent(trimmed)}/all/${edition}`,
      14000
    );
    const rawMatches = Array.isArray(json?.data?.matches) ? json.data.matches : [];
    return {
      count: Number(json?.data?.count || rawMatches.length),
      matches: rawMatches.slice(0, 35).map((m: any) => ({
        number: Number(m.number),
        numberInSurah: Number(m.numberInSurah),
        text: String(m.text || ''),
        surah: {
          number: Number(m.surah?.number || 1),
          name: String(m.surah?.name || ''),
          englishName: String(m.surah?.englishName || ''),
          englishNameTranslation: String(m.surah?.englishNameTranslation || ''),
        },
      })),
    };
  } catch (err: any) {
    // AlQuran Cloud returns 404 when there are zero matches
    if (err?.status === 404) {
      return { count: 0, matches: [] };
    }
    try {
      const proxy = await fetchJsonSafe(
        `/api/quran/search?q=${encodeURIComponent(trimmed)}&lang=${lang}`,
        12000
      );
      return {
        count: Number(proxy?.count || 0),
        matches: Array.isArray(proxy?.matches) ? proxy.matches : [],
      };
    } catch {
      // Throw original error
    }
    throw err instanceof Error
      ? err
      : new Error('Quran text search is temporarily unavailable. Please try again.');
  }
}
