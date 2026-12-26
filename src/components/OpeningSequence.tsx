import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, ArrowRight, RotateCcw } from 'lucide-react';
import { TawheedFingerMark } from './GeometricMotifs';
import { claimAudioPlayback, releaseAudioPlayback } from '../lib/audioCoordinator';

const SESSION_KEY = 'one_ummah_opening_seen_v2';
const BISMILLAH_AUDIO_SOURCES = [
  '/audio/bismillah.mp3',
  'https://everyayah.com/data/Alafasy_128kbps/001001.mp3',
  'https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3',
];

type OpeningPhase = 'bismillah' | 'brand' | 'exit';

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  gold: boolean;
}

function shouldShowOpening(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(SESSION_KEY) !== '1';
  } catch {
    return true;
  }
}

function markOpeningSeen(): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

/**
 * Full-screen cinematic Islamic opening sequence for 1 UMMAH.
 * - Plays once per browser session.
 * - Streams authentic Quranic recitation of Surah Al-Fatihah 1:1
 *   (Qari Mishary Rashid Alafasy bundled at /audio/bismillah.mp3 with HTTPS CDN fallbacks).
 * - Respects autoplay restrictions with a serene tap-to-enter prompt.
 * - Provides Mute/Unmute, Replay, and Skip Intro controls.
 */
export function OpeningSequence() {
  const [visible, setVisible] = useState<boolean>(() => shouldShowOpening());
  const [phase, setPhase] = useState<OpeningPhase>('bismillah');
  const [muted, setMuted] = useState(false);
  const [needsInteraction, setNeedsInteraction] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [recitationFinished, setRecitationFinished] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sourceIndexRef = useRef(0);
  const phaseRef = useRef<OpeningPhase>('bismillah');
  const phaseTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clearTimers = useCallback(() => {
    if (phaseTimerRef.current !== null) {
      window.clearTimeout(phaseTimerRef.current);
      phaseTimerRef.current = null;
    }
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // Ignore cleanup errors
    }
    releaseAudioPlayback('opening');
  }, []);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearTimers();
    stopAudio();
    markOpeningSeen();
    setPhase('exit');
    exitTimerRef.current = window.setTimeout(() => {
      setVisible(false);
    }, 850);
  }, [clearTimers, stopAudio]);

  const advanceToBrand = useCallback(() => {
    if (completedRef.current) return;
    clearTimers();
    setRecitationFinished(true);
    setNeedsInteraction(false);
    setPhase('brand');
    // Hold the illuminated 1 UMMAH emblem gracefully before revealing the platform
    phaseTimerRef.current = window.setTimeout(() => {
      finishIntro();
    }, 2200);
  }, [clearTimers, finishIntro]);

  // Ambient drifting particles on GPU-friendly canvas
  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count = width < 640 ? 22 : 38;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 2.1,
      vy: -(0.12 + Math.random() * 0.24),
      vx: (Math.random() - 0.5) * 0.14,
      alpha: 0.18 + Math.random() * 0.42,
      phase: i * 0.7 + Math.random() * Math.PI * 2,
      gold: i % 3 !== 0,
    }));

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = time * 0.001;
      for (const p of particles) {
        if (!prefersReduced) {
          p.y += p.vy;
          p.x += p.vx + Math.sin(t * 0.6 + p.phase) * 0.08;
          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }
        const twinkle = 0.62 + 0.38 * Math.sin(t * 1.4 + p.phase);
        const a = p.alpha * twinkle;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.8);
        if (p.gold) {
          grad.addColorStop(0, `rgba(230, 198, 122, ${a})`);
          grad.addColorStop(0.5, `rgba(198, 164, 92, ${a * 0.32})`);
          grad.addColorStop(1, 'rgba(198, 164, 92, 0)');
        } else {
          grad.addColorStop(0, `rgba(128, 206, 174, ${a * 0.75})`);
          grad.addColorStop(1, 'rgba(16, 94, 72, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw(performance.now());
    window.addEventListener('resize', resize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [visible]);

  // Preload & attempt graceful autoplay of the verified Basmala recitation
  useEffect(() => {
    if (!visible) return;

    sourceIndexRef.current = 0;
    const audio = new Audio(BISMILLAH_AUDIO_SOURCES[0]);
    audio.preload = 'auto';
    audio.volume = 0.92;
    audio.muted = false;
    audioRef.current = audio;

    const tryNextSourceOrFallback = () => {
      const nextIdx = sourceIndexRef.current + 1;
      if (nextIdx < BISMILLAH_AUDIO_SOURCES.length && !completedRef.current && phaseRef.current === 'bismillah') {
        sourceIndexRef.current = nextIdx;
        audio.src = BISMILLAH_AUDIO_SOURCES[nextIdx];
        audio.load();
        const retry = audio.play();
        if (retry !== undefined) {
          retry
            .then(() => {
              claimAudioPlayback('opening', stopAudio);
              setAudioStarted(true);
              setNeedsInteraction(false);
              setAudioError(null);
              if (fallbackTimerRef.current !== null) window.clearTimeout(fallbackTimerRef.current);
              fallbackTimerRef.current = window.setTimeout(() => {
                advanceToBrand();
              }, 14000);
            })
            .catch((err) => {
              if (err?.name === 'NotAllowedError') {
                setNeedsInteraction(true);
              }
            });
        }
        return;
      }

      // All sources unavailable — keep transition graceful and never trap the visitor
      setAudioError('Audio recitation could not be loaded. Continuing silently.');
      if (!completedRef.current && phaseRef.current === 'bismillah') {
        if (fallbackTimerRef.current !== null) window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = window.setTimeout(() => {
          advanceToBrand();
        }, 3800);
      }
    };

    const handleEnded = () => {
      releaseAudioPlayback('opening');
      advanceToBrand();
    };

    const handleError = () => {
      tryNextSourceOrFallback();
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    // Slight tranquil delay so the calligraphy begins illuminating just as the voice opens
    const startTimer = window.setTimeout(() => {
      claimAudioPlayback('opening', stopAudio);
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setAudioStarted(true);
            setNeedsInteraction(false);
            setAudioError(null);
            // Safety guard in case 'ended' never fires
            fallbackTimerRef.current = window.setTimeout(() => {
              advanceToBrand();
            }, 14000);
          })
          .catch((err) => {
            releaseAudioPlayback('opening');
            if (err?.name === 'NotAllowedError' || err?.name === 'AbortError') {
              // Browser blocked autoplay — present serene tap-to-begin-with-recitation button
              setNeedsInteraction(true);
            } else {
              tryNextSourceOrFallback();
            }
          });
      }
    }, 550);

    return () => {
      window.clearTimeout(startTimer);
      clearTimers();
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      try {
        audio.pause();
      } catch {
        // Ignore pause errors
      }
      releaseAudioPlayback('opening');
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Keep audio element mute state in sync
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = muted;
    }
  }, [muted]);

  const handleTapToRecite = () => {
    const audio = audioRef.current;
    setNeedsInteraction(false);
    setAudioError(null);

    if (!audio) {
      fallbackTimerRef.current = window.setTimeout(() => advanceToBrand(), 3600);
      return;
    }

    if (muted) {
      // If user chose mute before tapping, proceed peacefully without forcing sound
      fallbackTimerRef.current = window.setTimeout(() => advanceToBrand(), 3800);
      return;
    }

    try {
      clearTimers();
      claimAudioPlayback('opening', stopAudio);
      if (!audio.src) {
        sourceIndexRef.current = 0;
        audio.src = BISMILLAH_AUDIO_SOURCES[0];
        audio.load();
      }
      audio.currentTime = 0;
      const p = audio.play();
      if (p !== undefined) {
        p.then(() => {
          setAudioStarted(true);
          setAudioError(null);
          fallbackTimerRef.current = window.setTimeout(() => advanceToBrand(), 14000);
        }).catch(() => {
          setAudioError('Unable to play recitation audio. Continuing silently.');
          fallbackTimerRef.current = window.setTimeout(() => advanceToBrand(), 3800);
        });
      }
    } catch {
      fallbackTimerRef.current = window.setTimeout(() => advanceToBrand(), 3800);
    }
  };

  const handleReplayRecitation = () => {
    if (completedRef.current) return;
    setMuted(false);
    if (audioRef.current) {
      audioRef.current.muted = false;
    }
    setPhase('bismillah');
    setRecitationFinished(false);
    setNeedsInteraction(false);
    setAudioError(null);
    handleTapToRecite();
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
    // If user muted while waiting on autoplay prompt, allow quiet automatic progression
    if (nextMuted && needsInteraction && !audioStarted && !recitationFinished) {
      setNeedsInteraction(false);
      fallbackTimerRef.current = window.setTimeout(() => advanceToBrand(), 3600);
    }
  };

  // Escape key lets returning visitors dismiss immediately
  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishIntro();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, finishIntro]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="1 UMMAH Opening Welcome"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none transition-opacity duration-[850ms] ease-out ${
        phase === 'exit' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 85% 75% at 50% 48%, #063026 0%, #021813 52%, #010a08 100%)',
      }}
    >
      {/* Subtle Islamic geometric tile background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 islamic-geometric-bg opacity-45 pointer-events-none"
      />

      {/* Soft ambient radial gold & emerald illumination */}
      <div
        aria-hidden="true"
        className="ummah-opening-halo pointer-events-none absolute top-1/2 left-1/2 w-[min(92vw,680px)] h-[min(92vw,680px)] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(198,164,92,0.22) 0%, rgba(11,75,57,0.16) 42%, rgba(1,10,8,0) 72%)',
        }}
      />

      {/* Atmospheric rising gold/emerald light particles */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
      />

      {/* Top minimal controls: Mute/Unmute, Replay, and Skip Intro */}
      <div className="absolute top-5 left-5 right-5 sm:top-7 sm:left-8 sm:right-8 z-20 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? 'Unmute recitation' : 'Mute recitation'}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium text-[#E8DEC3] bg-[#04241D]/70 hover:bg-[#083B30]/85 border border-[#C6A45C]/30 hover:border-[#C6A45C]/65 transition-colors backdrop-blur-sm whitespace-nowrap shrink-0"
          >
            {muted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#C6A45C]" />
                <span>Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#C6A45C]" />
                <span>Sound On</span>
              </>
            )}
          </button>

          {phase === 'bismillah' && audioStarted && (
            <button
              type="button"
              onClick={handleReplayRecitation}
              aria-label="Replay Basmala recitation"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium text-[#E8DEC3]/90 hover:text-[#FFF8E6] bg-[#04241D]/60 hover:bg-[#083B30]/85 border border-[#C6A45C]/25 hover:border-[#C6A45C]/60 transition-colors backdrop-blur-sm whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C6A45C]" />
              <span>Replay</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={finishIntro}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium text-[#E8DEC3]/90 hover:text-[#FFF8E6] bg-[#04241D]/60 hover:bg-[#083B30]/85 border border-[#C6A45C]/25 hover:border-[#C6A45C]/60 transition-colors backdrop-blur-sm whitespace-nowrap shrink-0"
        >
          <span>Skip Intro</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#C6A45C]" />
        </button>
      </div>

      {/* Central Spiritual Content Stage */}
      <div className="relative z-10 max-w-4xl w-full px-6 text-center flex flex-col items-center justify-center min-h-[280px]">
        {/* Phase 1: Arabic Basmala Calligraphy */}
        {phase === 'bismillah' && (
          <div className="flex flex-col items-center gap-5 sm:gap-6">
            <h1
              lang="ar"
              dir="rtl"
              className="ummah-opening-calligraphy font-arabic font-bold text-4xl sm:text-6xl md:text-7xl leading-[1.8] tracking-normal py-2 px-2"
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </h1>

            <p className="ummah-opening-translit font-display italic text-lg sm:text-2xl text-[#E8D5A3] tracking-wide">
              Bismillāhir-Raḥmānir-Raḥīm
            </p>

            <p className="ummah-opening-meaning text-xs sm:text-sm text-[#C8D8D1]/85 max-w-md tracking-wide leading-relaxed">
              In the name of Allah, the Most Compassionate, the Most Merciful
            </p>

            {audioError && (
              <p className="text-xs text-[#E8D5A3]/85">
                {audioError}
              </p>
            )}

            {/* Graceful autoplay fallback prompt (only shown if browser blocks audio) */}
            {needsInteraction && (
              <div className="ummah-opening-prompt pt-4 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={handleTapToRecite}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#C6A45C]/95 hover:bg-[#D8B972] text-[#011A14] text-xs sm:text-sm font-semibold shadow-[0_0_28px_rgba(198,164,92,0.32)] transition-all whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Tap to Listen &amp; Enter</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Phase 2: 1 UMMAH Logo Illumination Reveal */}
        {(phase === 'brand' || phase === 'exit') && (
          <div className="ummah-opening-logo flex flex-col items-center gap-5">
            <div className="relative flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute w-32 h-32 rounded-full blur-2xl opacity-55"
                style={{
                  background:
                    'radial-gradient(circle, rgba(198,164,92,0.7) 0%, rgba(198,164,92,0) 70%)',
                }}
              />
              <span className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#063A2E] border border-[#C6A45C]/60 text-[#E6C577] flex items-center justify-center shadow-[0_0_40px_rgba(198,164,92,0.28)]">
                <TawheedFingerMark className="w-11 h-11 sm:w-12 sm:h-12" />
              </span>
            </div>

            <div className="space-y-2">
              <p className="font-display text-5xl sm:text-6xl font-bold tracking-[0.14em] text-[#FAF5E8] [font-variant-numeric:lining-nums_tabular-nums] drop-shadow-[0_0_26px_rgba(198,164,92,0.3)]">
                1 UMMAH
              </p>
              <p className="text-xs sm:text-sm text-[#DFC37E] tracking-[0.22em] uppercase">
                Your Companion on the Path
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Subtle footer attribution for authentic recitation */}
      <div className="absolute bottom-5 sm:bottom-7 left-0 right-0 z-10 text-center px-6 pointer-events-none">
        <p className="text-[11px] text-[#A8BFB5]/70 tracking-wide">
          {phase === 'bismillah'
            ? 'Surah Al-Fatihah 1:1 · Recited by Sheikh Mishary Rashid Alafasy'
            : 'Beginning in remembrance of Allah'}
        </p>
      </div>
    </div>
  );
}
