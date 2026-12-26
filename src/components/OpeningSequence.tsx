import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { EightPointStar, TawheedFingerMark } from './GeometricMotifs';

const SESSION_KEY = 'one_ummah_opening_seen_v2';
const BISMILLAH_AUDIO_URL = '/api/audio/bismillah';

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
 *   (Qari Mishary Rashid Alafasy via /api/audio/bismillah).
 * - Respects autoplay restrictions with a serene tap-to-enter prompt.
 * - Provides Mute/Unmute and Skip Intro controls at all times.
 */
export function OpeningSequence() {
  const [visible, setVisible] = useState<boolean>(() => shouldShowOpening());
  const [phase, setPhase] = useState<OpeningPhase>('bismillah');
  const [muted, setMuted] = useState(false);
  const [needsInteraction, setNeedsInteraction] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  const [recitationFinished, setRecitationFinished] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const phaseTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);
  const completedRef = useRef(false);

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

    const audio = new Audio(BISMILLAH_AUDIO_URL);
    audio.preload = 'auto';
    audio.volume = 0.92;
    audio.muted = false;
    audioRef.current = audio;

    const handleEnded = () => {
      advanceToBrand();
    };

    const handleError = () => {
      // Never block entry if network recitation cannot be fetched
      if (!completedRef.current && phase === 'bismillah') {
        fallbackTimerRef.current = window.setTimeout(() => {
          advanceToBrand();
        }, 4200);
      }
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    // Slight tranquil delay so the calligraphy begins illuminating just as the voice opens
    const startTimer = window.setTimeout(() => {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setAudioStarted(true);
            setNeedsInteraction(false);
            // Safety guard in case 'ended' never fires
            fallbackTimerRef.current = window.setTimeout(() => {
              advanceToBrand();
            }, 14000);
          })
          .catch(() => {
            // Browser blocked autoplay — present serene tap-to-begin-with-recitation button
            setNeedsInteraction(true);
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
      audio.currentTime = 0;
      const p = audio.play();
      if (p !== undefined) {
        p.then(() => {
          setAudioStarted(true);
          fallbackTimerRef.current = window.setTimeout(() => advanceToBrand(), 14000);
        }).catch(() => {
          fallbackTimerRef.current = window.setTimeout(() => advanceToBrand(), 3800);
        });
      }
    } catch {
      fallbackTimerRef.current = window.setTimeout(() => advanceToBrand(), 3800);
    }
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

      {/* Delicate slowly rotating geometric mandala ring */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="ummah-opening-mandala pointer-events-none absolute w-[min(86vw,540px)] h-[min(86vw,540px)] opacity-[0.14]"
      >
        <g fill="none" stroke="#C6A45C" strokeWidth="0.65">
          <circle cx="200" cy="200" r="184" strokeDasharray="3 7" />
          <circle cx="200" cy="200" r="154" />
          <rect x="91" y="91" width="218" height="218" />
          <rect x="91" y="91" width="218" height="218" transform="rotate(45 200 200)" />
          <rect x="115" y="115" width="170" height="170" transform="rotate(22.5 200 200)" />
          <rect x="115" y="115" width="170" height="170" transform="rotate(67.5 200 200)" />
          <circle cx="200" cy="200" r="118" strokeOpacity="0.55" />
        </g>
      </svg>

      {/* Atmospheric rising gold/emerald light particles */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
      />

      {/* Top minimal controls: Mute/Unmute and Skip Intro */}
      <div className="absolute top-5 left-5 right-5 sm:top-7 sm:left-8 sm:right-8 z-20 flex items-center justify-between gap-3">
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
            {/* Ornamental subtle divider emblem */}
            <div className="flex items-center gap-4 opacity-80">
              <span className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-[#C6A45C]/70" />
              <EightPointStar className="w-5 h-5 text-[#C6A45C]" />
              <span className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-[#C6A45C]/70" />
            </div>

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
