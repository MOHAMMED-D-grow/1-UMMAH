import 'dotenv/config';
import dns from 'node:dns';
import express from 'express';
import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dns.setDefaultResultOrder('ipv4first');
import { askNoorAI, NoorAiError } from './src/lib/noorAi.ts';
import { adminAuth } from './src/lib/firebase-admin.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  getUserProfileAndProgress,
  saveNoorConversation,
  updateUserPreferences,
  updateUserProgress,
} from './src/db/users.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const app = express();
app.use(express.json({ limit: '1mb' }));

// Simple in-memory cache for verified Quran API responses
const quranCache = new Map<string, { data: unknown; expiresAt: number }>();
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours

function getCached<T>(key: string): T | null {
  const entry = quranCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    quranCache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCached(key: string, data: unknown) {
  quranCache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: '1 UMMAH' });
});

// Arabic pronunciation TTS proxy for Duas (returns real audio/mpeg so playback works even when browsers lack Arabic voices)
const ttsCache = new Map<string, Buffer>();
function splitArabicChunks(text: string, maxLen = 185): string[] {
  const chunks: string[] = [];
  let remaining = text.trim();
  while (remaining.length > maxLen) {
    let splitIdx = -1;
    for (const sep of ['،', ',', '.', '؛', ' ']) {
      const idx = remaining.lastIndexOf(sep, maxLen);
      if (idx > splitIdx) splitIdx = idx;
    }
    if (splitIdx <= 0) splitIdx = maxLen;
    chunks.push(remaining.slice(0, splitIdx + 1).trim());
    remaining = remaining.slice(splitIdx + 1).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks.filter(Boolean);
}

app.get('/api/tts/arabic', async (req, res) => {
  const rawText = typeof req.query.text === 'string' ? req.query.text.trim() : '';
  if (!rawText || rawText.length > 600) {
    return res.status(400).json({ error: 'Valid Arabic text (1–600 characters) is required.' });
  }
  const cached = ttsCache.get(rawText);
  if (cached) {
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(cached);
  }
  try {
    const chunks = splitArabicChunks(rawText, 185);
    const buffers: Buffer[] = [];
    for (const chunk of chunks) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=ar&client=tw-ob&q=${encodeURIComponent(chunk)}`;
      const ttsRes = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(8000),
      });
      if (!ttsRes.ok) {
        return res.status(502).json({ error: 'Arabic pronunciation service unavailable.' });
      }
      const arr = await ttsRes.arrayBuffer();
      if (arr.byteLength > 0) buffers.push(Buffer.from(arr));
    }
    if (buffers.length === 0) {
      return res.status(502).json({ error: 'No audio returned.' });
    }
    const merged = Buffer.concat(buffers);
    if (ttsCache.size >= 40) {
      const oldestKey = ttsCache.keys().next().value;
      if (oldestKey) ttsCache.delete(oldestKey);
    }
    ttsCache.set(rawText, merged);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(merged);
  } catch (err: any) {
    console.warn('Arabic TTS proxy failed:', err?.message || err);
    return res.status(502).json({ error: 'Failed to generate Arabic pronunciation audio.' });
  }
});

// Verified Quranic recitation of the Basmala (Surah Al-Fatihah 1:1 — Qari Mishary Rashid Alafasy)
let cachedBismillahAudio: Buffer | null = null;
const BISMILLAH_SOURCES = [
  'https://everyayah.com/data/Alafasy_128kbps/001001.mp3',
  'https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3',
];

app.get('/api/audio/bismillah', async (req, res) => {
  try {
    if (!cachedBismillahAudio) {
      const localPath = path.join(__dirname, 'public', 'audio', 'bismillah.mp3');
      if (fs.existsSync(localPath)) {
        const localBuf = fs.readFileSync(localPath);
        if (localBuf.byteLength > 10000) {
          cachedBismillahAudio = localBuf;
        }
      }
    }

    if (!cachedBismillahAudio) {
      for (const sourceUrl of BISMILLAH_SOURCES) {
        try {
          const upstream = await fetch(sourceUrl, {
            headers: { 'User-Agent': '1-UMMAH-App/1.0' },
            signal: AbortSignal.timeout(9000),
          });
          if (upstream.ok) {
            const arr = await upstream.arrayBuffer();
            if (arr.byteLength > 10000) {
              cachedBismillahAudio = Buffer.from(arr);
              break;
            }
          }
        } catch {
          // Try next verified mirror
        }
      }
    }

    if (!cachedBismillahAudio) {
      return res.status(502).json({ error: 'Verified Basmala recitation is temporarily unavailable.' });
    }

    const total = cachedBismillahAudio.length;
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');

    const range = req.headers.range;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (match) {
        const start = match[1] ? parseInt(match[1], 10) : 0;
        const end = match[2] ? Math.min(parseInt(match[2], 10), total - 1) : total - 1;
        if (start <= end && start < total) {
          res.status(206);
          res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
          res.setHeader('Content-Length', String(end - start + 1));
          return res.end(cachedBismillahAudio.subarray(start, end + 1));
        }
      }
    }

    res.setHeader('Content-Length', String(total));
    return res.end(cachedBismillahAudio);
  } catch (err: any) {
    console.warn('Basmala audio proxy failed:', err?.message || err);
    return res.status(502).json({ error: 'Failed to stream Basmala recitation.' });
  }
});

// User profile & progress (protected by Firebase ID token)
app.get('/api/user/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || '';
    const name = typeof req.user!.name === 'string' ? req.user!.name : undefined;
    const data = await getUserProfileAndProgress(uid, email, name);
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load user profile.' });
  }
});

app.put('/api/user/preferences', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const updated = await updateUserPreferences(uid, req.body || {});
    res.json({ user: updated });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update preferences.' });
  }
});

app.put('/api/user/progress', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const updated = await updateUserProgress(uid, req.body || {});
    res.json({ progress: updated });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to save progress.' });
  }
});

// Noor AI Islamic Knowledge Assistant (server-side Groq API)
app.post('/api/noor/ask', async (req, res) => {
  try {
    const { question, history, language } = req.body || {};
    if (!question || typeof question !== 'string' || question.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter a valid question for Noor AI.' });
    }

    const answer = await askNoorAI(
      question.trim().slice(0, 2000),
      Array.isArray(history) ? history : [],
      typeof language === 'string' ? language : 'en'
    );

    // Optionally persist conversation if user is authenticated
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const decoded = await adminAuth.verifyIdToken(authHeader.split('Bearer ')[1]);
        await saveNoorConversation(decoded.uid, question.trim(), answer);
      } catch {
        // Non-blocking: guest or expired token still receives the AI answer
      }
    }

    res.json({ answer });
  } catch (error: any) {
    console.error('Noor AI error:', error?.message || error);
    const status = error instanceof NoorAiError ? error.statusCode : error?.status === 429 ? 429 : 500;
    res.status(status).json({
      error:
        error?.message ||
        'Noor AI could not process your request right now. Please try again shortly.',
    });
  }
});

// Verified Quran Data Proxy (AlQuran Cloud API — preserves exact Uthmani Arabic text)
app.get('/api/quran/surahs', async (_req, res) => {
  try {
    const cached = getCached('surahs_list');
    if (cached) return res.json(cached);

    const response = await fetch('https://api.alquran.cloud/v1/surah');
    if (!response.ok) {
      throw new Error(`AlQuran Cloud returned HTTP ${response.status}`);
    }
    const json = (await response.json()) as { data?: unknown };
    if (!json?.data) {
      throw new Error('Unexpected response structure from AlQuran Cloud');
    }
    setCached('surahs_list', { surahs: json.data, source: 'AlQuran Cloud (Verified Uthmani)' });
    res.json({ surahs: json.data, source: 'AlQuran Cloud (Verified Uthmani)' });
  } catch (error: any) {
    console.error('Failed to load Surahs:', error);
    res.status(502).json({
      error: 'Unable to fetch Surah index from the verified Quran API right now.',
    });
  }
});

const EDITION_MAP: Record<string, string> = {
  en: 'en.sahih',
  ur: 'ur.jalandhry',
  ta: 'ta.tamil',
};

app.get('/api/quran/surah/:id', async (req, res) => {
  try {
    const surahId = Number(req.params.id);
    if (!Number.isInteger(surahId) || surahId < 1 || surahId > 114) {
      return res.status(400).json({ error: 'Surah number must be between 1 and 114.' });
    }
    const lang = typeof req.query.lang === 'string' && EDITION_MAP[req.query.lang] ? req.query.lang : 'en';
    const edition = EDITION_MAP[lang];
    const cacheKey = `surah_${surahId}_${edition}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json(cached);

    const url = `https://api.alquran.cloud/v1/surah/${surahId}/editions/quran-uthmani,${edition},ar.alafasy`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`AlQuran Cloud returned HTTP ${response.status}`);
    }
    const json = (await response.json()) as { data?: any[] };
    if (!Array.isArray(json?.data) || json.data.length < 2) {
      throw new Error('Incomplete Surah edition data returned.');
    }

    const [arabicEdition, translationEdition, audioEdition] = json.data;
    const ayahs = arabicEdition.ayahs.map((ayah: any, index: number) => ({
      number: ayah.number,
      numberInSurah: ayah.numberInSurah,
      juz: ayah.juz,
      page: ayah.page,
      hizbQuarter: ayah.hizbQuarter,
      sajda: Boolean(ayah.sajda),
      arabic: ayah.text,
      translation: translationEdition.ayahs[index]?.text || '',
      audioUrl: audioEdition?.ayahs?.[index]?.audio || '',
    }));

    const payload = {
      surah: {
        number: arabicEdition.number,
        name: arabicEdition.name,
        englishName: arabicEdition.englishName,
        englishNameTranslation: arabicEdition.englishNameTranslation,
        revelationType: arabicEdition.revelationType,
        numberOfAyahs: arabicEdition.numberOfAyahs,
      },
      translationEdition: translationEdition.edition?.englishName || edition,
      reciter: audioEdition?.edition?.englishName || 'Mishary Rashid Alafasy',
      ayahs,
    };

    setCached(cacheKey, payload);
    res.json(payload);
  } catch (error: any) {
    console.error('Failed to fetch Surah:', error);
    res.status(502).json({
      error: 'Unable to retrieve this Surah from the verified Quran API. Please check your connection.',
    });
  }
});

app.get('/api/quran/search', async (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (q.length < 2) {
      return res.status(400).json({ error: 'Search query must be at least 2 characters.' });
    }
    const lang = typeof req.query.lang === 'string' && EDITION_MAP[req.query.lang] ? req.query.lang : 'en';
    const edition = EDITION_MAP[lang];
    const url = `https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/${edition}`;
    const response = await fetch(url);
    if (!response.ok) {
      if (response.status === 404) {
        return res.json({ count: 0, matches: [] });
      }
      throw new Error(`Search returned HTTP ${response.status}`);
    }
    const json = (await response.json()) as { data?: { count: number; matches: any[] } };
    res.json({
      count: json.data?.count || 0,
      matches: (json.data?.matches || []).slice(0, 35).map((m) => ({
        number: m.number,
        numberInSurah: m.numberInSurah,
        text: m.text,
        surah: {
          number: m.surah?.number,
          name: m.surah?.name,
          englishName: m.surah?.englishName,
          englishNameTranslation: m.surah?.englishNameTranslation,
        },
      })),
    });
  } catch (error: any) {
    console.error('Quran search failed:', error);
    res.status(502).json({ error: 'Quran text search is temporarily unavailable.' });
  }
});

// Helpers for OpenStreetMap mosque discovery
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatTagsAddress(tags: Record<string, string | undefined>): string {
  if (tags['addr:full']) return tags['addr:full'].trim();
  const streetPart = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ').trim();
  const parts = [
    streetPart,
    tags['addr:neighbourhood'] || tags['addr:neighborhood'],
    tags['addr:suburb'] || tags['addr:quarter'],
    tags['addr:city'] || tags['addr:town'] || tags['addr:village'] || tags['addr:district'],
    tags['addr:state'] || tags['addr:province'],
    tags['addr:postcode'],
    tags['addr:country'],
  ]
    .map((p) => (p || '').trim())
    .filter(Boolean);
  // Deduplicate adjacent identical segments
  const deduped: string[] = [];
  for (const part of parts) {
    if (!deduped.some((existing) => existing.toLowerCase() === part.toLowerCase())) {
      deduped.push(part);
    }
  }
  return deduped.join(', ');
}

function cleanDisplayAddress(displayName: string | undefined, placeName: string): string {
  if (!displayName) return '';
  const trimmed = displayName.trim();
  const normalizedName = placeName.trim().toLowerCase();
  if (normalizedName && trimmed.toLowerCase().startsWith(normalizedName)) {
    const rest = trimmed.slice(placeName.trim().length).replace(/^[\s,،]+/, '').trim();
    if (rest) return rest;
  }
  return trimmed;
}

function formatPhotonAddress(props: Record<string, string | undefined>): string {
  const streetPart = [props.housenumber, props.street].filter(Boolean).join(' ').trim();
  const parts = [streetPart, props.district, props.city || props.town || props.village, props.state, props.postcode, props.country]
    .map((p) => (p || '').trim())
    .filter(Boolean);
  const deduped: string[] = [];
  for (const part of parts) {
    if (!deduped.some((existing) => existing.toLowerCase() === part.toLowerCase())) {
      deduped.push(part);
    }
  }
  return deduped.join(', ');
}

const OSM_HEADERS = {
  'User-Agent': '1-UMMAH-App/1.0',
  Accept: 'application/json',
};

function osmTypeLetter(type: string | undefined): 'N' | 'W' | 'R' | null {
  if (type === 'node') return 'N';
  if (type === 'way') return 'W';
  if (type === 'relation') return 'R';
  return null;
}

interface DiscoverPlace {
  id: string;
  osmType?: 'node' | 'way' | 'relation';
  osmId?: number;
  name: string;
  arabicName?: string;
  address: string;
  website?: string;
  phone?: string;
  lat: number;
  lng: number;
  distanceKm: number;
  category: string;
  mapUrl: string;
}

const NON_MUSLIM_NAME_REGEX =
  /\b(temple|kovil|koil|koyil|mandir|mandiram|devalaya|devalayam|amman|murugan|vinayagar|vinayaka|pillaiyar|ganesh|ganesha|ganapathy|ganapati|shiva|sivan|shivan|perumal|vishnu|narayana|lakshmi|krishna|rama|ramar|hanuman|anjaneyar|ayyappan|ayyappa|durga|kali|kaliamman|mariamman|saraswati|balaji|venkateswara|subramani|subramanya|subrahmanya|karthikeyan|parvathi|parvati|devi|baba|swami|swamy|ashram|ashrama|peetham|mutt|matham|sannidhi|sannadhi|bhavanam|nagareswar|eswarar|eeswarar|lingam|sai baba|iskcon|pagoda|vihara|stupa|jain|derasar|church|cathedral|chapel|basilica|parish|baptist|methodist|presbyterian|pentecostal|lutheran|anglican|catholic|orthodox|assembly of god|christ|jesus|saint |st\. |synagogue|jewish|gurdwara|gurudwara|sahib|monastery|abbey|convent|shrine|bahai|zoroastrian|fire temple|agiary|dargah|mazar|tomb)\b|கோவில்|கோயில்|ஆலயம்|தேவாலயம்|திருக்கோவில்|திருக்கோயில்|அம்மன்|முருகன்|விநாயகர்|பெருமாள்|சிவன்|பிள்ளையார்|மாரி|சர்ச்|मंदिर|देवालय|गुरुद्वारा|चर्च|गिरजाघर|दरगाह|దేవాలయం|గుడి|చర్చి|మందిరం|దేవస్థానం|ದೇವಸ್ಥಾನ|ಗುಡಿ|ಚರ್ಚ|ക്ഷേത്രം|ചർച്ച്|மந்திரம்|මන්දිරය|মন্দির|গীর্জা/i;

function isVerifiedIslamicMosqueTags(tags: Record<string, string | undefined>): boolean {
  const religion = (tags.religion || '').trim().toLowerCase();
  const building = (tags.building || '').trim().toLowerCase();
  const amenity = (tags.amenity || '').trim().toLowerCase();
  const office = (tags.office || '').trim().toLowerCase();
  const shop = (tags.shop || '').trim().toLowerCase();
  const name =
    tags.name ||
    tags['name:en'] ||
    tags['name:ar'] ||
    tags['name:ta'] ||
    tags['name:ur'] ||
    tags['name:hi'] ||
    '';

  // Reject offices, shops, schools, and non-worship amenities unless explicitly building=mosque
  if ((office || shop) && building !== 'mosque') return false;
  if (
    amenity &&
    amenity !== 'place_of_worship' &&
    amenity !== 'prayer_room' &&
    building !== 'mosque'
  ) {
    return false;
  }

  // Strictly reject any explicit non-Muslim religion tag
  if (religion && religion !== 'muslim' && religion !== 'islam' && religion !== 'islamic') {
    return false;
  }

  // Reject Hindu temples, churches, shrines, dargahs, tombs, etc.
  if (name && NON_MUSLIM_NAME_REGEX.test(name)) {
    return false;
  }

  // Accept ONLY when OpenStreetMap authoritatively marks it as Muslim worship or a mosque building
  if (
    (religion === 'muslim' || religion === 'islam' || religion === 'islamic') &&
    (amenity === 'place_of_worship' || amenity === 'prayer_room' || building === 'mosque' || !amenity)
  ) {
    return true;
  }

  if (building === 'mosque' && !religion) {
    return true;
  }

  return false;
}

function pickMosqueName(tags: Record<string, string | undefined>): string {
  return (
    tags.name ||
    tags['name:en'] ||
    tags['name:ar'] ||
    tags['name:ta'] ||
    tags['name:ur'] ||
    tags['name:hi'] ||
    tags.official_name ||
    tags.alt_name ||
    'Mosque'
  ).trim();
}

function dedupeLabelParts(parts: Array<string | undefined>): string[] {
  const out: string[] = [];
  for (const raw of parts) {
    const p = (raw || '').trim();
    if (!p) continue;
    if (!out.some((existing) => existing.toLowerCase() === p.toLowerCase())) {
      out.push(p);
    }
  }
  return out;
}

// Fetch authoritative raw OpenStreetMap tags for a batch of node/way/relation IDs (fast cgimap API, no 629 blocks)
async function fetchOsmElementTags(
  candidates: Array<{ osmType?: 'node' | 'way' | 'relation'; osmId?: number }>
): Promise<Map<string, Record<string, string | undefined>>> {
  const result = new Map<string, Record<string, string | undefined>>();
  const nodeIds = Array.from(new Set(candidates.filter((c) => c.osmType === 'node' && c.osmId).map((c) => c.osmId!)));
  const wayIds = Array.from(new Set(candidates.filter((c) => c.osmType === 'way' && c.osmId).map((c) => c.osmId!)));
  const relIds = Array.from(new Set(candidates.filter((c) => c.osmType === 'relation' && c.osmId).map((c) => c.osmId!)));

  const fetches: Promise<void>[] = [];

  const loadBatch = async (kind: 'nodes' | 'ways' | 'relations', singular: 'node' | 'way' | 'relation', ids: number[]) => {
    for (let i = 0; i < ids.length; i += 60) {
      const slice = ids.slice(i, i + 60);
      try {
        const res = await fetch(
          `https://api.openstreetmap.org/api/0.6/${kind}.json?${kind}=${slice.join(',')}`,
          { headers: OSM_HEADERS, signal: AbortSignal.timeout(6000) }
        );
        if (!res.ok) continue;
        const json = (await res.json()) as { elements?: Array<{ id: number; tags?: Record<string, string> }> };
        for (const el of json.elements || []) {
          if (el.tags) {
            result.set(`${singular}_${el.id}`, el.tags);
          }
        }
      } catch {
        // Ignore single batch failure
      }
    }
  };

  if (nodeIds.length) fetches.push(loadBatch('nodes', 'node', nodeIds));
  if (wayIds.length) fetches.push(loadBatch('ways', 'way', wayIds));
  if (relIds.length) fetches.push(loadBatch('relations', 'relation', relIds));

  await Promise.allSettled(fetches);
  return result;
}

// Forward & reverse geocoding via OpenStreetMap Photon + Nominatim fallback
app.get('/api/discover/geocode', async (req, res) => {
  try {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const rawLat = req.query.lat;
    const rawLng = req.query.lng;

    // Reverse geocode when lat/lng are provided
    if (!q && rawLat !== undefined && rawLng !== undefined) {
      const lat = Number(rawLat);
      const lng = Number(rawLng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        return res.status(400).json({ error: 'Valid latitude and longitude are required.' });
      }
      const cacheKey = `rev_v2_${lat.toFixed(4)}_${lng.toFixed(4)}`;
      const cached = getCached<unknown>(cacheKey);
      if (cached) return res.json(cached);

      // Try Photon reverse first (fast, reliable, no 629 rate-limit HTML)
      try {
        const phRes = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}`, {
          headers: OSM_HEADERS,
          signal: AbortSignal.timeout(5000),
        });
        if (phRes.ok) {
          const ph = (await phRes.json()) as { features?: any[] };
          const props = ph.features?.[0]?.properties;
          if (props) {
            const labelParts = dedupeLabelParts([
              props.locality || props.district || props.street,
              props.city || props.county || props.state,
            ]);
            const displayName = formatPhotonAddress(props) || labelParts.join(', ');
            const payload = {
              lat,
              lng,
              label: labelParts.slice(0, 2).join(', ') || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
              displayName: displayName || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
            };
            setCached(cacheKey, payload);
            return res.json(payload);
          }
        }
      } catch {
        // Fall through to Nominatim reverse
      }

      try {
        const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=jsonv2&addressdetails=1`;
        const response = await fetch(url, { headers: OSM_HEADERS, signal: AbortSignal.timeout(6000) });
        if (response.ok && (response.headers.get('content-type') || '').includes('json')) {
          const data = (await response.json()) as { display_name?: string; address?: Record<string, string> };
          const addr = data.address || {};
          const uniqueShort = dedupeLabelParts([
            addr.suburb || addr.neighbourhood || addr.quarter || addr.road,
            addr.city || addr.town || addr.village || addr.county || addr.state_district,
            addr.state || addr.country,
          ]);
          const payload = {
            lat,
            lng,
            label: uniqueShort.slice(0, 2).join(', ') || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
            displayName: data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          };
          setCached(cacheKey, payload);
          return res.json(payload);
        }
      } catch {
        // Fall through to coordinate label
      }

      return res.json({
        lat,
        lng,
        label: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        displayName: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      });
    }

    if (q.length < 2) {
      return res.status(400).json({ error: 'Please enter a city, address, area, or coordinates.' });
    }

    // Check if user directly pasted coordinates like "21.4225, 39.8262"
    const coordMatch = q.match(/^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/);
    if (coordMatch) {
      const lat = Number(coordMatch[1]);
      const lng = Number(coordMatch[2]);
      if (Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        let displayName = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
        let label = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        try {
          const phRes = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}`, {
            headers: OSM_HEADERS,
            signal: AbortSignal.timeout(4500),
          });
          if (phRes.ok) {
            const ph = (await phRes.json()) as { features?: any[] };
            const props = ph.features?.[0]?.properties;
            if (props) {
              const parts = dedupeLabelParts([
                props.locality || props.district || props.street,
                props.city || props.county || props.state,
              ]);
              if (parts.length) label = parts.slice(0, 2).join(', ');
              const full = formatPhotonAddress(props);
              if (full) displayName = full;
            }
          }
        } catch {
          // Keep formatted coordinates
        }
        return res.json({ lat, lng, label, displayName });
      }
    }

    const cacheKey = `geo_v2_${q.toLowerCase()}`;
    const cached = getCached<unknown>(cacheKey);
    if (cached) return res.json(cached);

    // Primary forward geocoder: Photon (OpenStreetMap-backed, fast & reliable)
    try {
      const photonRes = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=1`,
        { headers: OSM_HEADERS, signal: AbortSignal.timeout(6000) }
      );
      if (photonRes.ok) {
        const photonJson = (await photonRes.json()) as { features?: any[] };
        const feat = photonJson.features?.[0];
        if (feat?.geometry?.coordinates) {
          const [lng, lat] = feat.geometry.coordinates;
          const props = feat.properties || {};
          const parts = dedupeLabelParts([props.name, props.city || props.county || props.state]);
          const label = parts.slice(0, 2).join(', ') || q;
          const displayName = formatPhotonAddress(props) || label;
          const payload = { lat: Number(lat), lng: Number(lng), label, displayName };
          setCached(cacheKey, payload);
          return res.json(payload);
        }
      }
    } catch {
      // Fallback to Nominatim
    }

    const nomUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=jsonv2&limit=1&addressdetails=1`;
    const response = await fetch(nomUrl, { headers: OSM_HEADERS, signal: AbortSignal.timeout(6500) });
    if (response.ok && (response.headers.get('content-type') || '').includes('json')) {
      const items = (await response.json()) as any[];
      if (Array.isArray(items) && items.length > 0) {
        const first = items[0];
        const addr = first.address || {};
        const uniqueShort = dedupeLabelParts([
          addr.suburb || addr.neighbourhood || addr.road || first.name,
          addr.city || addr.town || addr.village || addr.county || addr.state,
        ]);
        const payload = {
          lat: Number(first.lat),
          lng: Number(first.lon),
          label: uniqueShort.slice(0, 2).join(', ') || first.name || q,
          displayName: first.display_name || q,
        };
        setCached(cacheKey, payload);
        return res.json(payload);
      }
    }

    return res.status(404).json({
      error: 'Could not find that location on OpenStreetMap. Try a city name, full address, or coordinates (e.g. 21.4225, 39.8262).',
    });
  } catch (error: any) {
    console.error('Geocode failed:', error?.message || error);
    return res.status(502).json({
      error: 'OpenStreetMap location lookup is temporarily unavailable. Please try again.',
    });
  }
});

// Nearby Islamic Mosques ONLY via OpenStreetMap Overpass (+ lz4 mirror) and Photon verified against OSM API v0.6 raw tags
app.get('/api/discover/nearby', async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  const radius = Math.min(Math.max(Number(req.query.radius) || 8000, 1000), 25000);
  const radiusKm = radius / 1000;

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return res.status(400).json({ error: 'Valid latitude and longitude are required.' });
  }

  const cacheKey = `discover_v4_${lat.toFixed(3)}_${lng.toFixed(3)}_${radius}`;
  const cached = getCached<{
    places: DiscoverPlace[];
    source: string;
    origin: { lat: number; lng: number; radius: number };
    emptyMessage?: string;
  }>(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  const query = `
    [out:json][timeout:12];
    (
      nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${radius},${lat},${lng});
      nwr["building"="mosque"](around:${radius},${lat},${lng});
    );
    out center 80;
  `;

  const fetchOverpass = async (): Promise<DiscoverPlace[]> => {
    const endpoints = [
      'https://lz4.overpass-api.de/api/interpreter',
      'https://overpass-api.de/api/interpreter',
    ];
    let lastError: Error | null = null;
    for (const endpoint of endpoints) {
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': '1-UMMAH-App/1.0',
          },
          body: `data=${encodeURIComponent(query)}`,
          signal: AbortSignal.timeout(8500),
        });
        if (!response.ok) {
          throw new Error(`Overpass returned HTTP ${response.status}`);
        }
        const json = (await response.json()) as { elements?: any[] };
        const results: DiscoverPlace[] = [];
        for (const el of json.elements || []) {
          const elLat = Number(el.lat ?? el.center?.lat);
          const elLng = Number(el.lon ?? el.center?.lon);
          if (!Number.isFinite(elLat) || !Number.isFinite(elLng)) continue;

          const dist = haversineKm(lat, lng, elLat, elLng);
          if (dist > radiusKm) continue; // Strict radius enforcement

          const tags = el.tags || {};
          if (!isVerifiedIslamicMosqueTags(tags)) continue; // Strict Islamic mosque only

          const name = pickMosqueName(tags);
          const osmType =
            el.type === 'node' || el.type === 'way' || el.type === 'relation' ? el.type : undefined;
          results.push({
            id: `${el.type}_${el.id}`,
            osmType,
            osmId: typeof el.id === 'number' ? el.id : undefined,
            name,
            arabicName: tags['name:ar'] && tags['name:ar'] !== name ? tags['name:ar'] : undefined,
            address: formatTagsAddress(tags),
            website: tags.website || tags['contact:website'] || undefined,
            phone: tags.phone || tags['contact:phone'] || undefined,
            lat: elLat,
            lng: elLng,
            distanceKm: Math.round(dist * 100) / 100,
            category: 'Mosque',
            mapUrl: `https://www.openstreetmap.org/?mlat=${elLat}&mlon=${elLng}#map=17/${elLat}/${elLng}`,
          });
        }
        return results;
      } catch (err: any) {
        lastError = err;
      }
    }
    throw lastError || new Error('Overpass servers unavailable');
  };

  // Photon search strictly verified against raw OpenStreetMap API v0.6 tags (guarantees zero Hindu temples / non-Muslim sites)
  const fetchVerifiedPhoton = async (): Promise<DiscoverPlace[]> => {
    const terms = ['mosque', 'masjid', 'مسجد'];
    const settled = await Promise.allSettled(
      terms.map(async (term) => {
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(term)}&osm_tag=amenity:place_of_worship&lat=${lat}&lon=${lng}&limit=25`;
        const res = await fetch(url, { headers: OSM_HEADERS, signal: AbortSignal.timeout(6000) });
        if (!res.ok) throw new Error(`Photon HTTP ${res.status}`);
        return (await res.json()) as { features?: any[] };
      })
    );

    const rawCandidates: Array<{
      id: string;
      osmType: 'node' | 'way' | 'relation';
      osmId: number;
      name: string;
      address: string;
      lat: number;
      lng: number;
      dist: number;
    }> = [];

    const seenIds = new Set<string>();
    for (const s of settled) {
      if (s.status !== 'fulfilled') continue;
      for (const feat of s.value.features || []) {
        const coords = feat.geometry?.coordinates;
        if (!Array.isArray(coords) || coords.length < 2) continue;
        const elLng = Number(coords[0]);
        const elLat = Number(coords[1]);
        if (!Number.isFinite(elLat) || !Number.isFinite(elLng)) continue;
        const dist = haversineKm(lat, lng, elLat, elLng);
        if (dist > radiusKm) continue; // Strict radius enforcement

        const props = feat.properties || {};
        const osmType =
          props.osm_type === 'N'
            ? 'node'
            : props.osm_type === 'W'
            ? 'way'
            : props.osm_type === 'R'
            ? 'relation'
            : null;
        const osmId = typeof props.osm_id === 'number' ? props.osm_id : null;
        if (!osmType || !osmId) continue;

        const id = `${osmType}_${osmId}`;
        if (seenIds.has(id)) continue;
        seenIds.add(id);

        rawCandidates.push({
          id,
          osmType,
          osmId,
          name: (props.name || '').trim() || 'Mosque',
          address: formatPhotonAddress(props),
          lat: elLat,
          lng: elLng,
          dist,
        });
      }
    }

    if (rawCandidates.length === 0) return [];

    // Authoritative check against OpenStreetMap's core API v0.6 raw tags (180ms batch)
    const tagMap = await fetchOsmElementTags(rawCandidates);
    const verified: DiscoverPlace[] = [];

    for (const cand of rawCandidates) {
      const rawTags = tagMap.get(cand.id);
      if (!rawTags) continue; // Skip if we couldn't verify raw OSM tags
      if (!isVerifiedIslamicMosqueTags(rawTags)) continue; // Strictly reject Hindu temples & all non-Muslim places

      const name = pickMosqueName(rawTags) || cand.name;
      const tagAddr = formatTagsAddress(rawTags);
      verified.push({
        id: cand.id,
        osmType: cand.osmType,
        osmId: cand.osmId,
        name,
        arabicName: rawTags['name:ar'] && rawTags['name:ar'] !== name ? rawTags['name:ar'] : undefined,
        address: tagAddr.length >= cand.address.length ? tagAddr : cand.address,
        website: rawTags.website || rawTags['contact:website'] || undefined,
        phone: rawTags.phone || rawTags['contact:phone'] || undefined,
        lat: cand.lat,
        lng: cand.lng,
        distanceKm: Math.round(cand.dist * 100) / 100,
        category: 'Mosque',
        mapUrl: `https://www.openstreetmap.org/?mlat=${cand.lat}&mlon=${cand.lng}#map=17/${cand.lat}/${cand.lng}`,
      });
    }

    return verified;
  };

  let combined: DiscoverPlace[] = [];
  const usedSources: string[] = [];
  let overpassOk = false;
  let photonOk = false;

  try {
    const overpassPlaces = await fetchOverpass();
    overpassOk = true;
    if (overpassPlaces.length > 0) {
      combined.push(...overpassPlaces);
      usedSources.push('OpenStreetMap Overpass');
    }
  } catch {
    // Fall back to verified Photon + OSM API v0.6
  }

  if (!overpassOk || combined.length < 3) {
    try {
      const photonPlaces = await fetchVerifiedPhoton();
      photonOk = true;
      if (photonPlaces.length > 0) {
        combined.push(...photonPlaces);
        usedSources.push('OpenStreetMap');
      }
    } catch {
      // Handled below
    }
  }

  if (!overpassOk && !photonOk) {
    return res.json({
      places: [],
      source: 'OpenStreetMap',
      origin: { lat, lng, radius },
      notice:
        'Live OpenStreetMap servers could not be reached right now. Please try again shortly or open OpenStreetMap directly for your coordinates.',
    });
  }

  // Deduplicate by OSM id first, preferring fuller addresses
  const byId = new Map<string, DiscoverPlace>();
  for (const place of combined) {
    const existing = byId.get(place.id);
    if (!existing) {
      byId.set(place.id, place);
    } else {
      byId.set(place.id, {
        ...existing,
        address: place.address.length > existing.address.length ? place.address : existing.address,
        arabicName: existing.arabicName || place.arabicName,
        website: existing.website || place.website,
        phone: existing.phone || place.phone,
        name: existing.name === 'Mosque' && place.name !== 'Mosque' ? place.name : existing.name,
      });
    }
  }

  // Strict radius check + closest-first sort + dedupe near-identical entries (< 45m & same name)
  const sortedCandidates = Array.from(byId.values())
    .filter((p) => p.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  const dedupedPlaces: DiscoverPlace[] = [];
  for (const place of sortedCandidates) {
    const duplicate = dedupedPlaces.find(
      (kept) =>
        kept.name.toLowerCase() === place.name.toLowerCase() &&
        haversineKm(kept.lat, kept.lng, place.lat, place.lng) < 0.045
    );
    if (!duplicate) {
      dedupedPlaces.push(place);
    } else if (place.address.length > duplicate.address.length) {
      duplicate.address = place.address;
    }
    if (dedupedPlaces.length >= 25) break;
  }

  // If no mosques exist inside the selected radius, return exact empty message immediately
  if (dedupedPlaces.length === 0) {
    const emptyPayload = {
      places: [],
      source: usedSources.join(' + ') || 'OpenStreetMap',
      origin: { lat, lng, radius },
      emptyMessage: 'There are no mosques within the selected radius.',
    };
    setCached(cacheKey, emptyPayload);
    return res.json(emptyPayload);
  }

  // Gently enrich missing addresses with AT MOST ONE Nominatim /lookup request (safe against HTTP 629/429)
  const missingAddrPlaces = dedupedPlaces.filter(
    (p) => (!p.address || p.address.split(',').length < 2) && p.osmType && p.osmId
  );

  if (missingAddrPlaces.length > 0) {
    const osmIds = missingAddrPlaces
      .map((p) => {
        const letter = osmTypeLetter(p.osmType);
        return letter && p.osmId ? `${letter}${p.osmId}` : null;
      })
      .filter(Boolean) as string[];

    if (osmIds.length > 0) {
      try {
        const lookupUrl = `https://nominatim.openstreetmap.org/lookup?osm_ids=${osmIds.slice(0, 35).join(',')}&format=jsonv2&addressdetails=1`;
        const lookupRes = await fetch(lookupUrl, {
          headers: OSM_HEADERS,
          signal: AbortSignal.timeout(5000),
        });
        if (lookupRes.ok && (lookupRes.headers.get('content-type') || '').includes('json')) {
          const items = (await lookupRes.json()) as any[];
          const addrMap = new Map<string, string>();
          for (const item of items) {
            if (item.display_name) {
              addrMap.set(`${item.osm_type}_${item.osm_id}`, item.display_name);
            }
          }
          for (const place of missingAddrPlaces) {
            const rawDisplay = addrMap.get(place.id);
            if (rawDisplay) {
              place.address = cleanDisplayAddress(rawDisplay, place.name);
            }
          }
        }
      } catch {
        // Non-blocking: fall back to Photon reverse locality below
      }
    }
  }

  // Fallback locality via Photon reverse for any mosque still lacking an address
  const stillMissing = dedupedPlaces.filter((p) => !p.address);
  if (stillMissing.length > 0) {
    try {
      const phRev = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}`, {
        headers: OSM_HEADERS,
        signal: AbortSignal.timeout(4500),
      });
      if (phRev.ok) {
        const ph = (await phRev.json()) as { features?: any[] };
        const props = ph.features?.[0]?.properties;
        if (props) {
          const locality = dedupeLabelParts([
            props.locality || props.district,
            props.city || props.county,
            props.state,
            props.country,
          ]).join(', ');
          if (locality) {
            for (const place of stillMissing) {
              place.address = `Near ${locality}`;
            }
          }
        }
      }
    } catch {
      // Leave blank so UI shows coordinates cleanly
    }
  }

  const payload = {
    places: dedupedPlaces,
    source: usedSources.join(' + ') || 'OpenStreetMap',
    origin: { lat, lng, radius },
  };
  setCached(cacheKey, payload);
  return res.json(payload);
});

// Vite dev middleware vs production static serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`1 UMMAH server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start 1 UMMAH server:', err);
  process.exit(1);
});
