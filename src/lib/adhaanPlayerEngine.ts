import {
  deleteAdhaanFile,
  loadAdhaanPrefs,
  saveAdhaanFile,
  saveAdhaanPrefs,
  type AdhaanSourceMeta,
} from './adhaanStorage';
import { claimAudioPlayback, releaseAudioPlayback } from './audioCoordinator';

export interface AdhaanPlayerState {
  isPlaying: boolean;
  isLoading: boolean;
  isEnded: boolean;
  hasSource: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  error: string | null;
  source: AdhaanSourceMeta;
  hydrated: boolean;
}

const DEFAULT_ADHAAN_AUDIO_URL = '/audio/adhaan-makkah.mp3';
const FALLBACK_ADHAAN_AUDIO_URL = '/assets/aistudio/ADHAAN_b872d701.mpeg';

const DEFAULT_ADHAAN_SOURCE: AdhaanSourceMeta = {
  type: 'url',
  title: 'Makkah Adhaan — Al-Masjid al-Haram',
  subtitle: 'Sheikh Ali Ahmed Mulla · المؤذن علي أحمد ملا',
  url: DEFAULT_ADHAAN_AUDIO_URL,
};

type Listener = (state: AdhaanPlayerState) => void;

class AdhaanPlayerEngine {
  private audio: HTMLAudioElement | null = null;
  private objectUrl: string | null = null;
  private listeners = new Set<Listener>();
  private state: AdhaanPlayerState;
  private hydrationPromise: Promise<void> | null = null;
  private usedFallback = false;

  constructor() {
    const prefs = loadAdhaanPrefs();
    this.state = {
      isPlaying: false,
      isLoading: false,
      isEnded: false,
      hasSource: true,
      currentTime: 0,
      duration: 0,
      volume: prefs.volume,
      muted: prefs.muted,
      error: null,
      source: DEFAULT_ADHAAN_SOURCE,
      hydrated: false,
    };
  }

  private ensureAudio(): HTMLAudioElement {
    if (this.audio) return this.audio;
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.volume = this.state.muted ? 0 : this.state.volume;
    audio.muted = this.state.muted;

    audio.addEventListener('loadstart', () => {
      if (this.state.hasSource) {
        this.update({ isLoading: true, error: null });
      }
    });

    audio.addEventListener('loadedmetadata', () => {
      const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      this.update({ duration, isLoading: false, error: null });
    });

    audio.addEventListener('canplay', () => {
      this.update({ isLoading: false });
    });

    audio.addEventListener('durationchange', () => {
      const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      if (duration !== this.state.duration) {
        this.update({ duration });
      }
    });

    audio.addEventListener('timeupdate', () => {
      this.update({
        currentTime: Number.isFinite(audio.currentTime) ? audio.currentTime : 0,
      });
    });

    audio.addEventListener('play', () => {
      this.update({ isPlaying: true, isEnded: false, error: null });
    });

    audio.addEventListener('pause', () => {
      this.update({ isPlaying: false });
    });

    audio.addEventListener('ended', () => {
      this.update({
        isPlaying: false,
        isEnded: true,
        currentTime: Number.isFinite(audio.duration) ? audio.duration : this.state.duration,
      });
    });

    audio.addEventListener('waiting', () => {
      if (this.state.isPlaying) {
        this.update({ isLoading: true });
      }
    });

    audio.addEventListener('playing', () => {
      this.update({ isLoading: false, isPlaying: true, error: null });
    });

    audio.addEventListener('error', () => {
      if (!this.state.hasSource) return;
      if (!this.usedFallback && this.state.source.url === DEFAULT_ADHAAN_AUDIO_URL) {
        this.usedFallback = true;
        audio.src = FALLBACK_ADHAAN_AUDIO_URL;
        audio.load();
        return;
      }
      releaseAudioPlayback('adhaan');
      this.update({
        isPlaying: false,
        isLoading: false,
        error:
          'Unable to load the Adhaan recording right now. Please check your connection and try again.',
      });
    });

    this.audio = audio;
    return audio;
  }

  private revokeObjectUrl() {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }

  private update(patch: Partial<AdhaanPlayerState>) {
    this.state = { ...this.state, ...patch };
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  private persistPrefs() {
    saveAdhaanPrefs({
      volume: this.state.volume,
      muted: this.state.muted,
      sourceType: this.state.source.type,
      url: this.state.source.type === 'url' ? this.state.source.url : undefined,
      title: this.state.source.type !== 'placeholder' ? this.state.source.title : undefined,
      subtitle: this.state.source.type !== 'placeholder' ? this.state.source.subtitle : undefined,
    });
  }

  getSnapshot(): AdhaanPlayerState {
    return this.state;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  hydrate(): Promise<void> {
    if (this.state.hydrated) return Promise.resolve();
    if (this.hydrationPromise) return this.hydrationPromise;

    this.hydrationPromise = (async () => {
      if (typeof window === 'undefined') {
        this.update({ hydrated: true });
        return;
      }

      this.attachUrl(
        DEFAULT_ADHAAN_AUDIO_URL,
        DEFAULT_ADHAAN_SOURCE.title,
        DEFAULT_ADHAAN_SOURCE.subtitle
      );
      this.update({ hydrated: true });
    })();

    return this.hydrationPromise;
  }

  private attachBlob(blob: Blob, meta: AdhaanSourceMeta) {
    const audio = this.ensureAudio();
    audio.pause();
    this.revokeObjectUrl();
    const url = URL.createObjectURL(blob);
    this.objectUrl = url;
    this.update({
      source: meta,
      hasSource: true,
      isPlaying: false,
      isEnded: false,
      isLoading: true,
      currentTime: 0,
      duration: 0,
      error: null,
    });
    audio.src = url;
    audio.load();
  }

  private attachUrl(rawUrl: string, title: string, subtitle: string) {
    const audio = this.ensureAudio();
    audio.pause();
    this.revokeObjectUrl();
    this.update({
      source: {
        type: 'url',
        title,
        subtitle,
        url: rawUrl,
      },
      hasSource: true,
      isPlaying: false,
      isEnded: false,
      isLoading: true,
      currentTime: 0,
      duration: 0,
      error: null,
    });
    audio.src = rawUrl;
    audio.load();
  }

  async loadFile(file: File, customTitle?: string): Promise<void> {
    if (!file) return;
    const isAudio =
      file.type.startsWith('audio/') ||
      /\.(mp3|m4a|wav|ogg|aac|webm|flac)$/i.test(file.name);
    if (!isAudio) {
      this.update({
        error: 'Please choose an audio file (MP3, M4A, WAV, OGG, or AAC).',
      });
      return;
    }

    const maxBytes = 60 * 1024 * 1024;
    if (file.size > maxBytes) {
      this.update({
        error: 'This file is larger than 60 MB. Please choose a smaller MP3 recording.',
      });
      return;
    }

    let meta: AdhaanSourceMeta;
    try {
      meta = await saveAdhaanFile(file, customTitle);
    } catch {
      // Fall back to in-memory session playback if IndexedDB is blocked
      meta = {
        type: 'file',
        title: (customTitle || '').trim() || file.name.replace(/\.[^.]+$/, ''),
        subtitle: 'Loaded for this session',
        fileName: file.name,
        sizeBytes: file.size,
        mimeType: file.type || 'audio/mpeg',
      };
    }

    this.attachBlob(file, meta);
    this.persistPrefs();
  }

  loadUrl(rawUrl: string, customTitle?: string): boolean {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      this.update({ error: 'Please paste a direct MP3 or audio file URL.' });
      return false;
    }

    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      this.update({ error: 'Please enter a valid URL starting with https:// or http://.' });
      return false;
    }

    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      this.update({ error: 'Only http:// and https:// audio URLs are supported.' });
      return false;
    }

    const urlTitle = (customTitle || '').trim() || 'Authentic Adhaan Recording';
    const hostLabel = parsed.hostname.replace(/^www\./, '');
    this.attachUrl(parsed.toString(), urlTitle, `Connected via ${hostLabel}`);
    void deleteAdhaanFile();
    this.persistPrefs();
    return true;
  }

  async clearSource(): Promise<void> {
    if (this.audio) {
      this.audio.pause();
      this.audio.removeAttribute('src');
      this.audio.load();
    }
    this.revokeObjectUrl();
    await deleteAdhaanFile();
    this.update({
      source: DEFAULT_ADHAAN_SOURCE,
      hasSource: true,
      isPlaying: false,
      isEnded: false,
      isLoading: false,
      currentTime: 0,
      duration: 0,
      error: null,
    });
    this.persistPrefs();
  }

  async play(): Promise<void> {
    if (!this.state.hasSource) return;
    const audio = this.ensureAudio();
    if (!audio.src) {
      this.usedFallback = false;
      audio.src = DEFAULT_ADHAAN_AUDIO_URL;
      audio.load();
    }
    if (this.state.isEnded || (this.state.duration > 0 && audio.currentTime >= this.state.duration - 0.1)) {
      audio.currentTime = 0;
      this.update({ currentTime: 0, isEnded: false });
    }
    claimAudioPlayback('adhaan', () => this.pause());
    try {
      await audio.play();
    } catch {
      releaseAudioPlayback('adhaan');
      this.update({
        isPlaying: false,
        isLoading: false,
        error: 'Playback could not start. Verify that the audio file or link is valid and try again.',
      });
    }
  }

  pause(): void {
    if (this.audio) {
      this.audio.pause();
    }
    releaseAudioPlayback('adhaan');
  }

  async togglePlay(): Promise<void> {
    if (!this.state.hasSource) return;
    if (this.state.isPlaying) {
      this.pause();
    } else {
      await this.play();
    }
  }

  async replay(): Promise<void> {
    if (!this.state.hasSource) return;
    const audio = this.ensureAudio();
    audio.currentTime = 0;
    this.update({ currentTime: 0, isEnded: false });
    await this.play();
  }

  seek(timeSeconds: number): void {
    if (!this.state.hasSource || !this.audio) return;
    const duration = Number.isFinite(this.audio.duration) ? this.audio.duration : this.state.duration;
    if (duration <= 0) return;
    const clamped = Math.min(duration, Math.max(0, timeSeconds));
    this.audio.currentTime = clamped;
    this.update({
      currentTime: clamped,
      isEnded: clamped >= duration - 0.1,
    });
  }

  setVolume(nextVolume: number): void {
    const clamped = Math.min(1, Math.max(0, Number.isFinite(nextVolume) ? nextVolume : 0));
    const muted = clamped === 0;
    if (this.audio) {
      this.audio.volume = clamped;
      this.audio.muted = muted;
    }
    this.update({ volume: clamped, muted });
    this.persistPrefs();
  }

  toggleMute(): void {
    const nextMuted = !this.state.muted;
    const nextVolume = !nextMuted && this.state.volume === 0 ? 0.85 : this.state.volume;
    if (this.audio) {
      this.audio.muted = nextMuted;
      this.audio.volume = nextVolume;
    }
    this.update({ muted: nextMuted, volume: nextVolume });
    this.persistPrefs();
  }
}

export const adhaanPlayer = new AdhaanPlayerEngine();
