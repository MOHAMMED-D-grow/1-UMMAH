import React, { useEffect, useState } from 'react';
import {
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { adhaanPlayer, type AdhaanPlayerState } from '../lib/adhaanPlayerEngine';
import { formatAudioTime } from '../lib/adhaanStorage';
import { EightPointStar } from './GeometricMotifs';

const WAVE_BARS = [
  { height: 22, duration: '2.1s', delay: '0.00s' },
  { height: 34, duration: '2.4s', delay: '0.18s' },
  { height: 48, duration: '1.9s', delay: '0.32s' },
  { height: 38, duration: '2.6s', delay: '0.12s' },
  { height: 62, duration: '2.0s', delay: '0.44s' },
  { height: 50, duration: '2.3s', delay: '0.26s' },
  { height: 74, duration: '1.85s', delay: '0.08s' },
  { height: 58, duration: '2.5s', delay: '0.38s' },
  { height: 86, duration: '2.15s', delay: '0.20s' },
  { height: 68, duration: '2.35s', delay: '0.48s' },
  { height: 96, duration: '1.95s', delay: '0.04s' },
  { height: 68, duration: '2.35s', delay: '0.48s' },
  { height: 86, duration: '2.15s', delay: '0.20s' },
  { height: 58, duration: '2.5s', delay: '0.38s' },
  { height: 74, duration: '1.85s', delay: '0.08s' },
  { height: 50, duration: '2.3s', delay: '0.26s' },
  { height: 62, duration: '2.0s', delay: '0.44s' },
  { height: 38, duration: '2.6s', delay: '0.12s' },
  { height: 48, duration: '1.9s', delay: '0.32s' },
  { height: 34, duration: '2.4s', delay: '0.18s' },
  { height: 22, duration: '2.1s', delay: '0.00s' },
];

export function AdhaanAudioPlayer() {
  const [state, setState] = useState<AdhaanPlayerState>(() => adhaanPlayer.getSnapshot());
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [scrubTime, setScrubTime] = useState(0);

  useEffect(() => {
    const unsubscribe = adhaanPlayer.subscribe((next) => {
      setState(next);
    });
    void adhaanPlayer.hydrate();
    return unsubscribe;
  }, []);

  const displayTime = isScrubbing ? scrubTime : state.currentTime;
  const progressPercent =
    state.duration > 0 ? Math.min(100, Math.max(0, (displayTime / state.duration) * 100)) : 0;
  const effectiveVolume = state.muted ? 0 : state.volume;
  const volumePercent = Math.round(effectiveVolume * 100);

  const handlePrimaryPlayClick = () => {
    void adhaanPlayer.togglePlay();
  };

  const handleReplay = () => {
    void adhaanPlayer.replay();
  };

  const handleSeekStart = () => {
    if (state.duration <= 0) return;
    setIsScrubbing(true);
    setScrubTime(state.currentTime);
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (!isScrubbing) {
      adhaanPlayer.seek(val);
    } else {
      setScrubTime(val);
    }
  };

  const handleSeekCommit = (value: number) => {
    adhaanPlayer.seek(value);
    setIsScrubbing(false);
  };

  const VolumeIcon = state.muted || state.volume === 0 ? VolumeX : state.volume < 0.5 ? Volume1 : Volume2;

  return (
    <section
      aria-label="Adhaan Audio Player"
      className="rounded-3xl overflow-hidden border border-[#C6A45C]/25 shadow-sm"
    >
      {/* Main Sanctuary Listening Chamber */}
      <div className="relative bg-[#022C22] text-[#F8F5EC] islamic-geometric-bg px-6 py-8 sm:px-10 sm:py-12">
        {/* Soft Ambient Golden Illumination */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full transition-opacity duration-700 ${
            state.isPlaying ? 'opacity-55' : 'opacity-20'
          }`}
          style={{
            background:
              'radial-gradient(circle, rgba(198,164,92,0.38) 0%, rgba(6,78,59,0.12) 48%, transparent 72%)',
          }}
        />

        <div className="relative z-10 max-w-2xl mx-auto">
          {/* Quiet Editorial Top Metadata Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#D8E2DD] mb-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[#C6A45C] font-medium">Authentic Adhaan</span>
              {state.duration > 0 ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{formatAudioTime(state.duration)}</span>
                </>
              ) : null}
            </div>
            <span className="text-[11px] text-[#C5D1CC]">Al-Masjid al-Haram</span>
          </div>

          {/* Arabic Heading & Subtitle */}
          <div className="text-center space-y-2">
            <h2
              dir="rtl"
              lang="ar"
              className={`font-arabic text-5xl sm:text-6xl font-normal tracking-normal text-[#F8F5EC] transition-all duration-500 ${
                state.isPlaying ? 'drop-shadow-[0_0_24px_rgba(198,164,92,0.45)]' : ''
              }`}
              style={{ lineHeight: 1.55 }}
            >
              الأَذَان
            </h2>
            <p className="font-display text-xl sm:text-2xl font-medium tracking-wide text-[#C6A45C]">
              The Call to Prayer
            </p>

            {/* Delicate Hairline Divider */}
            <div className="flex items-center justify-center gap-3 pt-2" aria-hidden="true">
              <span className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-[#C6A45C]/50" />
              <EightPointStar className="w-3.5 h-3.5 text-[#C6A45C]/85" />
              <span className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-[#C6A45C]/50" />
            </div>
          </div>

          {/* Recording Info */}
          <div className="text-center mt-5 space-y-1">
            <p className="text-sm sm:text-base font-medium text-[#F8F5EC] truncate">
              {state.source.title}
            </p>
            <p className="text-xs text-[#C5D1CC]">
              {state.source.subtitle}
            </p>
          </div>

          {/* Subtle Acoustic Waveform Ornament */}
          <div
            aria-hidden="true"
            className="mt-7 h-10 flex items-center justify-center gap-[5px] sm:gap-[6px]"
          >
            {WAVE_BARS.map((bar, idx) => (
              <span
                key={idx}
                className={`block w-[2px] sm:w-[2.5px] rounded-full bg-gradient-to-t from-[#C6A45C]/65 via-[#E9CF89] to-[#C6A45C]/65 ${
                  state.isPlaying ? 'adhaan-bar-active' : 'adhaan-bar-idle'
                }`}
                style={
                  {
                    height: `${Math.round(bar.height * 0.38)}px`,
                    '--bar-duration': bar.duration,
                    '--bar-delay': bar.delay,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          {/* Central Sculptural Play / Pause Medallion */}
          <div className="mt-7 flex items-center justify-center gap-5 sm:gap-7">
            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay Adhaan from beginning"
              title="Replay from beginning"
              className="w-11 h-11 rounded-full border border-[#C6A45C]/30 bg-[#011F1A]/60 text-[#F8F5EC] flex items-center justify-center hover:border-[#C6A45C] hover:bg-[#064E3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A45C] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <div className="relative flex items-center justify-center w-24 h-24">
              {state.isPlaying && (
                <>
                  <span
                    aria-hidden="true"
                    className="adhaan-halo-outer pointer-events-none absolute inset-0 rounded-full border border-[#C6A45C]/45"
                  />
                  <span
                    aria-hidden="true"
                    className="adhaan-halo-inner pointer-events-none absolute inset-2 rounded-full border border-[#E9CF89]/55"
                  />
                </>
              )}

              <button
                type="button"
                onClick={handlePrimaryPlayClick}
                aria-label={
                  state.isPlaying
                    ? 'Pause Adhaan'
                    : state.isEnded
                    ? 'Replay Adhaan'
                    : 'Play Adhaan'
                }
                className="relative z-10 w-[72px] h-[72px] rounded-full bg-gradient-to-b from-[#DFBF74] to-[#C6A45C] text-[#011F1A] shadow-[0_10px_28px_rgba(0,0,0,0.35)] border border-[#F6EEDB]/60 flex items-center justify-center hover:brightness-105 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6EEDB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#022C22] transition-all"
              >
                {state.isLoading ? (
                  <Loader2 className="w-7 h-7 animate-spin" />
                ) : state.isPlaying ? (
                  <Pause className="w-7 h-7 fill-current" />
                ) : state.isEnded ? (
                  <RotateCcw className="w-6 h-6" />
                ) : (
                  <Play className="w-7 h-7 fill-current translate-x-[2px]" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => adhaanPlayer.toggleMute()}
              aria-label={state.muted ? 'Unmute audio' : 'Mute audio'}
              title={state.muted ? 'Unmute' : 'Mute'}
              className="w-11 h-11 rounded-full border border-[#C6A45C]/30 bg-[#011F1A]/60 text-[#F8F5EC] flex items-center justify-center hover:border-[#C6A45C] hover:bg-[#064E3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A45C] transition-colors"
            >
              <VolumeIcon className="w-4 h-4 text-[#C6A45C]" />
            </button>
          </div>

          {/* Interactive Progress Bar */}
          <div className="mt-8 space-y-2">
            <div className="relative h-6 flex items-center">
              <div className="w-full h-[4px] rounded-full bg-[#F8F5EC]/18 overflow-hidden pointer-events-none">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C6A45C] to-[#E9CF89]"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={state.duration > 0 ? state.duration : 0}
                step={0.1}
                value={state.duration > 0 ? displayTime : 0}
                disabled={state.duration <= 0}
                aria-label="Adhaan playback progress"
                onPointerDown={handleSeekStart}
                onMouseDown={handleSeekStart}
                onTouchStart={handleSeekStart}
                onChange={handleSeekChange}
                onPointerUp={(e) => handleSeekCommit(Number((e.target as HTMLInputElement).value))}
                onMouseUp={(e) => handleSeekCommit(Number((e.target as HTMLInputElement).value))}
                onTouchEnd={(e) => handleSeekCommit(Number((e.target as HTMLInputElement).value))}
                className="adhaan-range absolute inset-0 w-full h-full m-0"
              />
            </div>

            <div className="flex items-center justify-between text-xs font-mono-tabular text-[#D8E2DD]">
              <span>{formatAudioTime(displayTime)}</span>
              <span className="text-[11px] font-sans text-[#C5D1CC]">
                {state.isPlaying
                  ? 'Playing'
                  : state.isEnded
                  ? 'Finished'
                  : state.currentTime > 0
                  ? 'Paused'
                  : 'Ready'}
              </span>
              <span>{formatAudioTime(state.duration)}</span>
            </div>
          </div>

          {/* Volume Control Row */}
          <div className="mt-6 pt-5 border-t border-[#C6A45C]/18 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto sm:min-w-[240px]">
              <button
                type="button"
                onClick={() => adhaanPlayer.toggleMute()}
                aria-label={state.muted ? 'Unmute volume' : 'Mute volume'}
                className="text-[#C6A45C] hover:text-[#E9CF89] p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A45C]"
              >
                <VolumeIcon className="w-4 h-4" />
              </button>
              <div className="relative flex-1 h-5 flex items-center">
                <div className="w-full h-[3px] rounded-full bg-[#F8F5EC]/18 overflow-hidden pointer-events-none">
                  <div
                    className="h-full rounded-full bg-[#C6A45C]"
                    style={{ width: `${volumePercent}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={effectiveVolume}
                  aria-label="Volume"
                  onChange={(e) => adhaanPlayer.setVolume(Number(e.target.value))}
                  className="adhaan-range absolute inset-0 w-full h-full m-0"
                />
              </div>
              <span className="text-xs font-mono-tabular text-[#D8E2DD] w-10 text-right">
                {volumePercent}%
              </span>
            </div>

            <span className="text-[11px] text-[#C5D1CC]">
              Click play to listen
            </span>
          </div>

          {/* Error Feedback */}
          {state.error && (
            <p
              role="alert"
              className="mt-4 text-center text-xs text-[#FCD34D] bg-[#011F1A]/65 border border-[#C6A45C]/35 rounded-xl px-4 py-2.5"
            >
              {state.error}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
