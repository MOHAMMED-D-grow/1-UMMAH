import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Sun, Sunset, Volume2, VolumeX } from 'lucide-react';
import type { StudioExperienceId } from '../studio/types';
import { STUDIO_MAP } from '../studio/data/studioData';
import { StudioLanding } from '../studio/StudioLanding';
import { StudioViewerShell } from '../studio/components/StudioViewerShell';
import { AlAqsaDeepDive } from '../studio/components/AlAqsaDeepDive';
import { buildAlAqsaScene, type AlAqsaLightingMode } from '../studio/scenes/alAqsaScene';
import { buildHajjScene } from '../studio/scenes/hajjScene';
import { buildWorldGlobeScene } from '../studio/scenes/worldGlobeScene';
import { buildHistoryScene } from '../studio/scenes/historyScene';
import { buildWuduSalahScene, type WuduSalahMode } from '../studio/scenes/wuduSalahScene';
import { buildAstronomyScene } from '../studio/scenes/astronomyScene';
import { buildMadinahScene, type MadinahLightingMode } from '../studio/scenes/madinahScene';
import { MadinahAmbientAudio } from '../studio/engine/madinahAudio';

const MadinahDeepDive = lazy(() =>
  import('../studio/components/MadinahDeepDive').then((m) => ({ default: m.MadinahDeepDive }))
);

export function StudioSection() {
  const [activeExp, setActiveExp] = useState<StudioExperienceId | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string>('compound');

  // Experience-specific interactive parameters
  const [alAqsaLighting, setAlAqsaLighting] = useState<AlAqsaLightingMode>('golden-hour');
  const [showCompoundBoundary, setShowCompoundBoundary] = useState(true);
  const [showTawafGuide, setShowTawafGuide] = useState(true);
  const [worldEra, setWorldEra] = useState<string>('all');
  const [showQiblaArcs, setShowQiblaArcs] = useState(true);
  const [worshipMode, setWorshipMode] = useState<WuduSalahMode>('salah');
  const [lunarDay, setLunarDay] = useState<number>(2.0);
  const [moonPlaying, setMoonPlaying] = useState<boolean>(false);

  // Madinah Explorer independent ambience & audio state (never autoplays)
  const [madinahLighting, setMadinahLighting] = useState<MadinahLightingMode>('daylight');
  const madinahAudioRef = useRef<MadinahAmbientAudio | null>(null);
  const [madinahAudioPlaying, setMadinahAudioPlaying] = useState(false);
  const [madinahAudioMuted, setMadinahAudioMuted] = useState(false);
  const [madinahAudioVolume, setMadinahAudioVolume] = useState(0.45);

  useEffect(() => {
    madinahAudioRef.current = new MadinahAmbientAudio();
    return () => {
      madinahAudioRef.current?.dispose();
      madinahAudioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (activeExp !== 'madinah' && madinahAudioPlaying) {
      madinahAudioRef.current?.stop();
      setMadinahAudioPlaying(false);
    }
  }, [activeExp, madinahAudioPlaying]);

  const openExperience = (id: StudioExperienceId) => {
    setActiveExp(id);
    setSelectedItemId(STUDIO_MAP[id].items[0].id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sceneState = useMemo<Record<string, unknown>>(() => {
    switch (activeExp) {
      case 'al-aqsa':
        return { lighting: alAqsaLighting, showBoundary: showCompoundBoundary };
      case 'hajj':
        return { showTawafGuide };
      case 'world':
        return { era: worldEra, showArcs: showQiblaArcs };
      case 'wudu-salah':
        return { mode: worshipMode, activeItemId: selectedItemId };
      case 'astronomy':
        return { lunarDay, playing: moonPlaying };
      case 'madinah':
        return { lighting: madinahLighting };
      default:
        return {};
    }
  }, [activeExp, alAqsaLighting, showCompoundBoundary, showTawafGuide, worldEra, showQiblaArcs, worshipMode, selectedItemId, lunarDay, moonPlaying, madinahLighting]);

  if (!activeExp) {
    return <StudioLanding onEnterExperience={openExperience} />;
  }

  const meta = STUDIO_MAP[activeExp];

  const getBuilder = () => {
    switch (activeExp) {
      case 'al-aqsa':
        return buildAlAqsaScene;
      case 'hajj':
        return buildHajjScene;
      case 'world':
        return buildWorldGlobeScene;
      case 'history':
        return buildHistoryScene;
      case 'wudu-salah':
        return buildWuduSalahScene;
      case 'astronomy':
        return buildAstronomyScene;
      case 'madinah':
        return buildMadinahScene;
    }
  };

  let extraDockControls: React.ReactNode = null;

  if (activeExp === 'al-aqsa') {
    extraDockControls = (
      <div className="flex flex-wrap items-center gap-1.5">
        {([
          { id: 'golden-hour', label: 'Golden Hour' },
          { id: 'twilight', label: 'Twilight' },
        ] as Array<{ id: AlAqsaLightingMode; label: string }>).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setAlAqsaLighting(m.id)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
              alAqsaLighting === m.id
                ? 'bg-[#C6A45C] text-[#011F1A]'
                : 'bg-[#052B23] text-[#C5D1CC] hover:bg-[#0A4D40]'
            }`}
          >
            {m.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setShowCompoundBoundary((v) => !v)}
          className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap ${
            showCompoundBoundary
              ? 'bg-[#064E3B] text-[#F2D99A] border-[#C6A45C]/60'
              : 'bg-[#052B23] text-[#C5D1CC] border-[#C6A45C]/20'
          }`}
        >
          {showCompoundBoundary ? 'Boundary: On' : 'Boundary: Off'}
        </button>
      </div>
    );
  } else if (activeExp === 'hajj') {
    extraDockControls = (
      <button
        type="button"
        onClick={() => setShowTawafGuide((v) => !v)}
        className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
          showTawafGuide
            ? 'bg-[#C6A45C] text-[#011F1A] border-[#C6A45C]'
            : 'bg-[#052B23] text-[#C5D1CC] border-[#C6A45C]/25'
        }`}
      >
        {showTawafGuide ? 'Tawaf Flow: On' : 'Tawaf Flow: Off'}
      </button>
    );
  } else if (activeExp === 'world') {
    extraDockControls = (
      <>
        <div className="flex items-center gap-1">
          {[
            { id: 'all', label: 'All Eras' },
            { id: 'early', label: 'Early' },
            { id: 'golden', label: 'Golden Age' },
            { id: 'andalus-ottoman', label: 'Andalus/Ottoman' },
          ].map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => setWorldEra(e.id)}
              className={`px-2 py-1 rounded-md text-[11px] font-medium whitespace-nowrap ${
                worldEra === e.id
                  ? 'bg-[#C6A45C] text-[#011F1A]'
                  : 'bg-[#052B23] text-[#C5D1CC] hover:bg-[#0A4D40]'
              }`}
            >
              {e.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowQiblaArcs((v) => !v)}
          className={`px-2 py-1 rounded-md text-[11px] font-medium border ${
            showQiblaArcs
              ? 'bg-[#064E3B] text-[#F8F5EC] border-[#C6A45C]/50'
              : 'bg-[#052B23] text-[#C5D1CC] border-[#C6A45C]/20'
          }`}
        >
          Qibla Arcs
        </button>
      </>
    );
  } else if (activeExp === 'wudu-salah') {
    const modeItems = meta.items.filter((it) => it.id.startsWith(`${worshipMode}-`));
    extraDockControls = (
      <div className="flex flex-wrap items-center gap-1.5">
        {(['salah', 'wudu'] as WuduSalahMode[]).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => {
              setWorshipMode(mode);
              const first = meta.items.find((it) => it.id.startsWith(`${mode}-`));
              if (first) setSelectedItemId(first.id);
            }}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase ${
              worshipMode === mode
                ? 'bg-[#C6A45C] text-[#011F1A]'
                : 'bg-[#052B23] text-[#C5D1CC] hover:bg-[#0A4D40]'
            }`}
          >
            {mode}
          </button>
        ))}
        <span className="text-[#C6A45C]/40 mx-0.5">|</span>
        <select
          aria-label="Select step"
          value={selectedItemId}
          onChange={(e) => setSelectedItemId(e.target.value)}
          className="px-2 py-1 rounded-md text-[11px] bg-[#052B23] text-[#F8F5EC] border border-[#C6A45C]/30"
        >
          {modeItems.map((it) => (
            <option key={it.id} value={it.id}>
              {it.title}
            </option>
          ))}
        </select>
      </div>
    );
  } else if (activeExp === 'astronomy') {
    const illum = Math.round(((1 - Math.cos((lunarDay / 29.53059) * Math.PI * 2)) / 2) * 100);
    extraDockControls = (
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setMoonPlaying((p) => !p)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#C6A45C] text-[#011F1A]"
        >
          {moonPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          <span>{moonPlaying ? 'Pause' : 'Orbit'}</span>
        </button>
        <input
          type="range"
          min={0}
          max={29.5}
          step={0.1}
          value={lunarDay}
          onChange={(e) => {
            setMoonPlaying(false);
            setLunarDay(Number(e.target.value));
          }}
          aria-label="Lunar cycle day"
          className="w-24 sm:w-32 accent-[#C6A45C]"
        />
        <span className="font-mono-tabular text-[11px] text-[#E3ECE8] whitespace-nowrap">
          Day {lunarDay.toFixed(1)} · {illum}% lit
        </span>
      </div>
    );
  } else if (activeExp === 'madinah') {
    extraDockControls = (
      <div className="flex flex-wrap items-center gap-1.5">
        {([
          { id: 'daylight', label: 'Daylight', Icon: Sun },
          { id: 'sunset', label: 'Sunset', Icon: Sunset },
        ] as Array<{ id: MadinahLightingMode; label: string; Icon: React.ComponentType<{ className?: string }> }>).map(
          ({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setMadinahLighting(id)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                madinahLighting === id
                  ? 'bg-[#C6A45C] text-[#011F1A]'
                  : 'bg-[#052B23] text-[#C5D1CC] hover:bg-[#0A4D40]'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span>{label}</span>
            </button>
          )
        )}
        <span className="text-[#C6A45C]/35 mx-0.5">|</span>
        <button
          type="button"
          onClick={() => {
            const playing = madinahAudioRef.current?.togglePlay() ?? false;
            setMadinahAudioPlaying(playing);
          }}
          title={madinahAudioPlaying ? 'Pause ambient soundscape' : 'Play ambient soundscape'}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 ${
            madinahAudioPlaying
              ? 'bg-[#064E3B] text-[#F2D99A] border-[#C6A45C]/60'
              : 'bg-[#052B23] text-[#C5D1CC] border-[#C6A45C]/20 hover:bg-[#0A4D40]'
          }`}
        >
          {madinahAudioPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          <span>Ambience</span>
        </button>
        <button
          type="button"
          onClick={() => {
            const muted = madinahAudioRef.current?.toggleMute() ?? false;
            setMadinahAudioMuted(muted);
          }}
          aria-label={madinahAudioMuted ? 'Unmute ambient audio' : 'Mute ambient audio'}
          title={madinahAudioMuted ? 'Unmute' : 'Mute'}
          className="p-1.5 rounded-md bg-[#052B23] hover:bg-[#0A4D40] text-[#E3ECE8] border border-[#C6A45C]/20 transition-colors"
        >
          {madinahAudioMuted || madinahAudioVolume === 0 ? (
            <VolumeX className="w-3 h-3" />
          ) : (
            <Volume2 className="w-3 h-3" />
          )}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={madinahAudioMuted ? 0 : madinahAudioVolume}
          onChange={(e) => {
            const vol = Number(e.target.value);
            setMadinahAudioVolume(vol);
            setMadinahAudioMuted(vol === 0);
            madinahAudioRef.current?.setVolume(vol);
          }}
          aria-label="Ambient audio volume"
          className="w-16 sm:w-20 accent-[#C6A45C]"
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <StudioViewerShell
        meta={meta}
        sceneBuilder={getBuilder()}
        selectedItemId={selectedItemId}
        onSelectItem={setSelectedItemId}
        sceneState={sceneState}
        extraDockControls={extraDockControls}
        onBack={() => {
          setMoonPlaying(false);
          madinahAudioRef.current?.stop();
          setMadinahAudioPlaying(false);
          setActiveExp(null);
        }}
      />

      {activeExp === 'al-aqsa' && (
        <AlAqsaDeepDive
          items={meta.items}
          selectedItemId={selectedItemId}
          onSelectLandmark={(id) => {
            setSelectedItemId(id);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {activeExp === 'madinah' && (
        <Suspense
          fallback={
            <div className="rounded-3xl bg-[#02261F] border border-[#C6A45C]/25 p-8 text-center text-xs text-[#C6A45C]">
              Loading Madinah historical timeline &amp; orientation map…
            </div>
          }
        >
          <MadinahDeepDive
            items={meta.items}
            selectedItemId={selectedItemId}
            onSelectLandmark={(id) => {
              setSelectedItemId(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </Suspense>
      )}
    </div>
  );
}

export default StudioSection;
