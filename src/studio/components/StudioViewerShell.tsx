import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Info,
  Maximize2,
  Minimize2,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type * as THREE from 'three';
import type {
  StudioExperienceMeta,
  StudioInfoItem,
  StudioQuality,
  StudioSceneHandle,
} from '../types';
import { StudioAmbientAudio } from '../engine/audio';
import { ThreeViewport, type ThreeViewportHandle } from './ThreeViewport';
import { useUmmah } from '../../context/UmmahContext';

interface StudioViewerShellProps {
  meta: StudioExperienceMeta;
  sceneBuilder: (renderer: THREE.WebGLRenderer, isSoftwareGl: boolean) => StudioSceneHandle;
  selectedItemId: string;
  onSelectItem: (id: string) => void;
  sceneState?: Record<string, unknown>;
  extraDockControls?: React.ReactNode;
  onBack: () => void;
}

export function StudioViewerShell({
  meta,
  sceneBuilder,
  selectedItemId,
  onSelectItem,
  sceneState,
  extraDockControls,
  onBack,
}: StudioViewerShellProps) {
  const { setActiveSection } = useUmmah();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<ThreeViewportHandle | null>(null);
  const audioRef = useRef<StudioAmbientAudio | null>(null);

  const [quality, setQuality] = useState<StudioQuality>('high');
  const [showHotspots, setShowHotspots] = useState(true);
  const [infoOpen, setInfoOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [audioOn, setAudioOn] = useState(false);

  const selectedItem: StudioInfoItem =
    meta.items.find((i) => i.id === selectedItemId) || meta.items[0];

  useEffect(() => {
    audioRef.current = new StudioAmbientAudio();
    return () => {
      audioRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && rootRef.current) {
        await rootRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be restricted in iframe sandboxes
    }
  };

  const toggleAudio = () => {
    const next = audioRef.current?.toggle() ?? false;
    setAudioOn(next);
  };

  const handleSelectHotspot = (id: string) => {
    onSelectItem(id);
    setInfoOpen(true);
    audioRef.current?.playChime();
  };

  const defaultPreset = meta.cameraPresets[0];

  return (
    <div
      ref={rootRef}
      data-studio-viewer="true"
      className="relative w-full h-[calc(100vh-8.5rem)] min-h-[540px] rounded-3xl overflow-hidden border border-[#C6A45C]/30 bg-[#02120F] text-[#F8F5EC] shadow-lg flex flex-col"
    >
      {/* Top Minimal HUD Toolbar (solid/translucent dark surface, no backdrop-filter over WebGL) */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#021814]/95 border-b border-[#C6A45C]/20">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#06382E] hover:bg-[#0A4D40] text-[#F8F5EC] border border-[#C6A45C]/25 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#C6A45C]" />
            <span>Studio</span>
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-semibold leading-tight truncate text-[#F8F5EC]">
              {meta.title}
            </h1>
            <p className="text-[11px] text-[#C6A45C] truncate">
              {meta.arabicTitle} · {meta.tagline}
            </p>
          </div>
        </div>

        {/* Viewer Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => viewportRef.current?.zoomBy(0.8)}
            title="Zoom In"
            aria-label="Zoom In"
            className="p-2 rounded-lg bg-[#052B23] hover:bg-[#0A4D40] text-[#F8F5EC] border border-[#C6A45C]/20 transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => viewportRef.current?.zoomBy(1.25)}
            title="Zoom Out"
            aria-label="Zoom Out"
            className="p-2 rounded-lg bg-[#052B23] hover:bg-[#0A4D40] text-[#F8F5EC] border border-[#C6A45C]/20 transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              defaultPreset && viewportRef.current?.resetView(defaultPreset.position, defaultPreset.target)
            }
            title="Reset Camera View"
            aria-label="Reset Camera View"
            className="p-2 rounded-lg bg-[#052B23] hover:bg-[#0A4D40] text-[#F8F5EC] border border-[#C6A45C]/20 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowHotspots((v) => !v)}
            title={showHotspots ? 'Hide Hotspots' : 'Show Hotspots'}
            aria-label={showHotspots ? 'Hide Hotspots' : 'Show Hotspots'}
            className={`p-2 rounded-lg border transition-colors ${
              showHotspots
                ? 'bg-[#C6A45C] text-[#011F1A] border-[#C6A45C]'
                : 'bg-[#052B23] text-[#F8F5EC] border-[#C6A45C]/20 hover:bg-[#0A4D40]'
            }`}
          >
            {showHotspots ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={toggleAudio}
            title={audioOn ? 'Mute Ambient Audio' : 'Enable Ambient Audio'}
            aria-label={audioOn ? 'Mute Ambient Audio' : 'Enable Ambient Audio'}
            className={`p-2 rounded-lg border transition-colors ${
              audioOn
                ? 'bg-[#C6A45C] text-[#011F1A] border-[#C6A45C]'
                : 'bg-[#052B23] text-[#F8F5EC] border-[#C6A45C]/20 hover:bg-[#0A4D40]'
            }`}
          >
            {audioOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setQuality((q) => (q === 'high' ? 'eco' : 'high'))}
            title="Toggle Rendering Quality"
            className="hidden sm:inline-flex items-center px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-[#052B23] hover:bg-[#0A4D40] border border-[#C6A45C]/20 text-[#D8E2DD] whitespace-nowrap"
          >
            {quality === 'high' ? 'High' : 'Eco'}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            className="hidden sm:inline-flex p-2 rounded-lg bg-[#052B23] hover:bg-[#0A4D40] text-[#F8F5EC] border border-[#C6A45C]/20 transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setInfoOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
              infoOpen
                ? 'bg-[#C6A45C] text-[#011F1A] border-[#C6A45C]'
                : 'bg-[#064E3B] text-[#F8F5EC] border-[#C6A45C]/40 hover:bg-[#08634B]'
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Guide</span>
          </button>
        </div>
      </div>

      {/* Main 3D Canvas Stage */}
      <div className="relative flex-1 min-h-0">
        <ThreeViewport
          ref={viewportRef}
          sceneBuilder={sceneBuilder}
          quality={quality}
          showHotspots={showHotspots}
          selectedHotspotId={selectedItemId}
          sceneState={sceneState}
          onSelectHotspot={handleSelectHotspot}
        />

        {/* Slide-Over Educational Information Drawer (Zero Occlusion When Closed) */}
        {infoOpen && (
          <aside className="absolute inset-y-0 right-0 z-30 w-full sm:w-[370px] bg-[#021914]/97 border-l border-[#C6A45C]/30 flex flex-col shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#C6A45C]/20">
              <div className="min-w-0">
                <p className="text-[11px] text-[#C6A45C] truncate">{selectedItem.category}</p>
                <h2 className="font-display text-xl font-semibold text-[#F8F5EC] truncate">
                  {selectedItem.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                aria-label="Close Information Panel"
                className="p-1.5 rounded-lg hover:bg-[#0A4D40] text-[#D8E2DD]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 text-sm">
              {/* Item selector list for quick navigation */}
              <div className="flex flex-wrap gap-1.5 pb-3 border-b border-[#C6A45C]/15">
                {meta.items.map((item) => {
                  const active = item.id === selectedItem.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectItem(item.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#C6A45C] text-[#011F1A]'
                          : 'bg-[#052B23] text-[#C5D1CC] hover:bg-[#0A4D40]'
                      }`}
                    >
                      {item.title.length > 22 ? `${item.title.slice(0, 22)}…` : item.title}
                    </button>
                  );
                })}
              </div>

              {selectedItem.arabic && (
                <div className="p-3.5 rounded-xl bg-[#04241D] border border-[#C6A45C]/20 text-right">
                  <p className="font-arabic text-2xl text-[#F2D99A]" dir="rtl">
                    {selectedItem.arabic}
                  </p>
                  {selectedItem.transliteration && (
                    <p className="text-xs italic text-[#C5D1CC] mt-1 text-left">
                      {selectedItem.transliteration}
                    </p>
                  )}
                </div>
              )}

              <p className="text-[13px] leading-relaxed text-[#E3ECE8]">
                {selectedItem.summary}
              </p>

              {selectedItem.details && selectedItem.details.length > 0 && (
                <ul className="space-y-2 text-xs text-[#C5D1CC] list-disc pl-4 leading-relaxed">
                  {selectedItem.details.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              )}

              {selectedItem.scholarlyNote && (
                <div className="p-3 rounded-xl bg-[#06382E]/80 border border-[#C6A45C]/25 text-xs text-[#E8DEC3] leading-relaxed">
                  <p className="font-semibold text-[#C6A45C] mb-1">Scholarly Perspective</p>
                  <p>{selectedItem.scholarlyNote}</p>
                </div>
              )}

              {(selectedItem.commonMistake || selectedItem.correction) && (
                <div className="p-3 rounded-xl bg-[#1A241E] border border-[#C6A45C]/25 text-xs space-y-1.5 leading-relaxed">
                  {selectedItem.commonMistake && (
                    <p className="text-[#F5C7B8]">
                      <strong>Common Mistake:</strong> {selectedItem.commonMistake}
                    </p>
                  )}
                  {selectedItem.correction && (
                    <p className="text-[#C8EBDC]">
                      <strong>Correction:</strong> {selectedItem.correction}
                    </p>
                  )}
                </div>
              )}

              {selectedItem.uncertaintyNote && (
                <p className="text-[11px] italic text-[#C5D1CC] leading-relaxed">
                  Note: {selectedItem.uncertaintyNote}
                </p>
              )}

              {selectedItem.timeline && selectedItem.timeline.length > 0 && (
                <div className="pt-2 border-t border-[#C6A45C]/15 space-y-2">
                  <p className="text-xs font-semibold text-[#C6A45C]">Key Timeline</p>
                  {selectedItem.timeline.map((t, i) => (
                    <div key={i} className="text-xs">
                      <span className="font-mono-tabular text-[#C6A45C]">{t.era}</span>
                      <span className="mx-1.5 text-[#C5D1CC]">·</span>
                      <strong className="text-[#F8F5EC]">{t.title}</strong>
                      <p className="text-[#C5D1CC] mt-0.5">{t.detail}</p>
                    </div>
                  ))}
                </div>
              )}

              {selectedItem.references.length > 0 && (
                <div className="pt-3 border-t border-[#C6A45C]/15 space-y-2">
                  <p className="text-xs font-semibold text-[#C6A45C] flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>References &amp; Sources</span>
                  </p>
                  {selectedItem.references.map((ref, i) => (
                    <div key={i} className="text-[11px] text-[#C5D1CC] leading-relaxed">
                      <span className="font-semibold text-[#F8F5EC]">{ref.source}</span>
                      <span className="mx-1.5">·</span>
                      <span>{ref.citation}</span>
                      {ref.note && <p className="opacity-85 mt-0.5">{ref.note}</p>}
                    </div>
                  ))}
                </div>
              )}

              {selectedItem.relatedLinks && selectedItem.relatedLinks.length > 0 && (
                <div className="pt-2 flex flex-wrap gap-2">
                  {selectedItem.relatedLinks.map((lnk) => (
                    <button
                      key={lnk.label}
                      type="button"
                      onClick={() => setActiveSection(lnk.section)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#064E3B] hover:bg-[#0A6650] text-[#F8F5EC] border border-[#C6A45C]/30"
                    >
                      {lnk.label}
                    </button>
                  ))}
                </div>
              )}

              {meta.disclaimer && (
                <p className="pt-3 border-t border-[#C6A45C]/15 text-[11px] text-[#A9BAB3] leading-relaxed">
                  {meta.disclaimer}
                </p>
              )}
            </div>
          </aside>
        )}

        {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
        <div
          className={`absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[min(94%,880px)] transition-transform duration-200 ${
            dockCollapsed ? 'translate-y-[calc(100%-30px)]' : 'translate-y-0'
          }`}
        >
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setDockCollapsed((c) => !c)}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-t-lg text-[11px] font-medium bg-[#021914]/95 text-[#C6A45C] border border-b-0 border-[#C6A45C]/30 hover:bg-[#052B23]"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Show Controls</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>Hide Controls</span>
                </>
              )}
            </button>
          </div>
          <div className="rounded-2xl bg-[#021914]/95 border border-[#C6A45C]/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shadow-xl">
            {/* Camera Viewpoint Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              {meta.cameraPresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => viewportRef.current?.flyTo(preset.position, preset.target)}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-[#052B23] hover:bg-[#0A4D40] text-[#E3ECE8] border border-[#C6A45C]/20 transition-colors whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {extraDockControls && (
              <div className="flex flex-wrap items-center gap-2 border-t sm:border-t-0 sm:border-l border-[#C6A45C]/20 pt-2 sm:pt-0 sm:pl-3">
                {extraDockControls}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
