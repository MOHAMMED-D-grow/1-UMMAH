export type AdhaanSourceType = 'placeholder' | 'file' | 'url';

export interface AdhaanSourceMeta {
  type: AdhaanSourceType;
  title: string;
  subtitle: string;
  fileName?: string;
  url?: string;
  sizeBytes?: number;
  mimeType?: string;
  savedAt?: number;
}

export interface AdhaanPreferences {
  volume: number;
  muted: boolean;
  sourceType: AdhaanSourceType;
  url?: string;
  title?: string;
  subtitle?: string;
}

const DB_NAME = 'one_ummah_adhaan_db';
const DB_VERSION = 1;
const STORE_NAME = 'recordings';
const RECORD_KEY = 'primary_adhaan';
const PREFS_KEY = 'one_ummah_adhaan_prefs_v1';

interface StoredAudioRecord {
  blob: Blob;
  fileName: string;
  title: string;
  subtitle: string;
  mimeType: string;
  sizeBytes: number;
  savedAt: number;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('Local audio storage is unavailable in this browser.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open local audio storage.'));
  });
}

export async function saveAdhaanFile(
  file: File,
  title?: string,
  subtitle?: string
): Promise<AdhaanSourceMeta> {
  const db = await openDatabase();
  const cleanTitle = (title || '').trim() || stripAudioExtension(file.name) || 'Adhaan Recording';
  const cleanSubtitle = (subtitle || '').trim() || 'Uploaded local recording';
  const record: StoredAudioRecord = {
    blob: file,
    fileName: file.name,
    title: cleanTitle,
    subtitle: cleanSubtitle,
    mimeType: file.type || 'audio/mpeg',
    sizeBytes: file.size,
    savedAt: Date.now(),
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record, RECORD_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to save audio file locally.'));
  });

  db.close();

  return {
    type: 'file',
    title: record.title,
    subtitle: record.subtitle,
    fileName: record.fileName,
    sizeBytes: record.sizeBytes,
    mimeType: record.mimeType,
    savedAt: record.savedAt,
  };
}

export async function loadAdhaanFile(): Promise<{ blob: Blob; meta: AdhaanSourceMeta } | null> {
  try {
    const db = await openDatabase();
    const record = await new Promise<StoredAudioRecord | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
      req.onsuccess = () => resolve(req.result as StoredAudioRecord | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (!record || !(record.blob instanceof Blob)) return null;
    return {
      blob: record.blob,
      meta: {
        type: 'file',
        title: record.title,
        subtitle: record.subtitle,
        fileName: record.fileName,
        sizeBytes: record.sizeBytes,
        mimeType: record.mimeType,
        savedAt: record.savedAt,
      },
    };
  } catch {
    return null;
  }
}

export async function deleteAdhaanFile(): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore storage cleanup errors
  }
}

export function loadAdhaanPrefs(): AdhaanPreferences {
  const defaults: AdhaanPreferences = {
    volume: 0.85,
    muted: false,
    sourceType: 'placeholder',
  };
  if (typeof localStorage === 'undefined') return defaults;
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AdhaanPreferences>;
    const volume =
      typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)
        ? Math.min(1, Math.max(0, parsed.volume))
        : defaults.volume;
    return {
      volume,
      muted: Boolean(parsed.muted),
      sourceType:
        parsed.sourceType === 'file' || parsed.sourceType === 'url'
          ? parsed.sourceType
          : 'placeholder',
      url: typeof parsed.url === 'string' ? parsed.url : undefined,
      title: typeof parsed.title === 'string' ? parsed.title : undefined,
      subtitle: typeof parsed.subtitle === 'string' ? parsed.subtitle : undefined,
    };
  } catch {
    return defaults;
  }
}

export function saveAdhaanPrefs(prefs: AdhaanPreferences): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function stripAudioExtension(fileName: string): string {
  return fileName.replace(/\.(mp3|m4a|wav|ogg|aac|webm|flac)$/i, '').replace(/[_-]+/g, ' ').trim();
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || !Number.isFinite(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
