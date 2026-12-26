import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import type { StudioHotspot3D, StudioQuality, StudioSceneHandle } from '../types';
import { createStudioRenderer, detectSoftwareWebGL, isWebGLAvailable } from '../engine/webgl';

export interface ThreeViewportHandle {
  flyTo: (position: [number, number, number], target: [number, number, number]) => void;
  zoomBy: (factor: number) => void;
  resetView: (position: [number, number, number], target: [number, number, number]) => void;
}

interface ThreeViewportProps {
  sceneBuilder: (renderer: THREE.WebGLRenderer, isSoftwareGl: boolean) => StudioSceneHandle;
  quality: StudioQuality;
  showHotspots: boolean;
  selectedHotspotId: string | null;
  sceneState?: Record<string, unknown>;
  onSelectHotspot: (id: string) => void;
  onHotspotsReady?: (hotspots: StudioHotspot3D[]) => void;
  onWebGLUnavailable?: () => void;
}

const _projVec = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

export const ThreeViewport = forwardRef<ThreeViewportHandle, ThreeViewportProps>(
  function ThreeViewport(
    {
      sceneBuilder,
      quality,
      showHotspots,
      selectedHotspotId,
      sceneState,
      onSelectHotspot,
      onHotspotsReady,
      onWebGLUnavailable,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasMountRef = useRef<HTMLDivElement | null>(null);
    const hotspotRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
    const handleRef = useRef<StudioSceneHandle | null>(null);
    const transitionRef = useRef<{
      active: boolean;
      pos: THREE.Vector3;
      target: THREE.Vector3;
    }>({
      active: false,
      pos: new THREE.Vector3(),
      target: new THREE.Vector3(),
    });
    const callbacksRef = useRef({ onSelectHotspot, onHotspotsReady, onWebGLUnavailable });
    callbacksRef.current = { onSelectHotspot, onHotspotsReady, onWebGLUnavailable };

    const [loading, setLoading] = useState(true);
    const [contextLost, setContextLost] = useState(false);
    const [webglSupported, setWebglSupported] = useState(true);
    const [hotspots, setHotspots] = useState<StudioHotspot3D[]>([]);

    useImperativeHandle(ref, () => ({
      flyTo(position, target) {
        transitionRef.current.pos.set(position[0], position[1], position[2]);
        transitionRef.current.target.set(target[0], target[1], target[2]);
        transitionRef.current.active = true;
      },
      resetView(position, target) {
        transitionRef.current.pos.set(position[0], position[1], position[2]);
        transitionRef.current.target.set(target[0], target[1], target[2]);
        transitionRef.current.active = true;
      },
      zoomBy(factor) {
        const h = handleRef.current;
        if (!h) return;
        const offset = h.camera.position.clone().sub(h.controls.target);
        const len = THREE.MathUtils.clamp(
          offset.length() * factor,
          h.controls.minDistance,
          h.controls.maxDistance
        );
        offset.setLength(len);
        transitionRef.current.pos.copy(h.controls.target).add(offset);
        transitionRef.current.target.copy(h.controls.target);
        transitionRef.current.active = true;
      },
    }));

    // Forward reactive scene state without tearing down WebGL context
    useEffect(() => {
      if (sceneState && handleRef.current?.setSceneState) {
        handleRef.current.setSceneState(sceneState);
      }
    }, [sceneState]);

    useEffect(() => {
      const mount = canvasMountRef.current;
      const container = containerRef.current;
      if (!mount || !container) return;

      if (!isWebGLAvailable()) {
        setWebglSupported(false);
        setLoading(false);
        callbacksRef.current.onWebGLUnavailable?.();
        return;
      }

      const isSoftwareGl = detectSoftwareWebGL();
      const width = container.clientWidth || 960;
      const height = container.clientHeight || 540;

      const renderer = createStudioRenderer(width, height, quality, isSoftwareGl);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      mount.innerHTML = '';
      mount.appendChild(renderer.domElement);

      const sceneHandle = sceneBuilder(renderer, isSoftwareGl);
      sceneHandle.camera.aspect = width / Math.max(1, height);
      sceneHandle.camera.updateProjectionMatrix();
      handleRef.current = sceneHandle;

      if (sceneState && sceneHandle.setSceneState) {
        sceneHandle.setSceneState(sceneState);
      }

      setHotspots(sceneHandle.hotspots);
      callbacksRef.current.onHotspotsReady?.(sceneHandle.hotspots);

      if (!isSoftwareGl) {
        try {
          renderer.compile(sceneHandle.scene, sceneHandle.camera);
        } catch {
          // Safe fallback if driver skips precompile
        }
      }

      const onControlStart = () => {
        transitionRef.current.active = false;
      };
      sceneHandle.controls.addEventListener('start', onControlStart);

      const onContextLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const onContextRestored = () => {
        setContextLost(false);
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

      // Update projected 2D hotspot overlay button positions directly on DOM (zero GC / re-renders)
      const updateHotspotPins = () => {
        const w = container.clientWidth;
        const h = container.clientHeight;
        for (const hs of sceneHandle.hotspots) {
          const el = hotspotRefs.current.get(hs.id);
          if (!el) continue;
          if (hs.visible === false) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
            continue;
          }
          _projVec.copy(hs.position).project(sceneHandle.camera);
          const visible = _projVec.z >= -1 && _projVec.z <= 1;
          if (!visible) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
          } else {
            const sx = ((_projVec.x + 1) / 2) * w;
            const sy = ((-_projVec.y + 1) / 2) * h;
            const inside = sx > 16 && sx < w - 16 && sy > 16 && sy < h - 16;
            el.style.opacity = inside ? '1' : '0';
            el.style.pointerEvents = inside ? 'auto' : 'none';
            el.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -50%)`;
          }
        }
      };

      let frameId = 0;
      let disposed = false;
      let lastTime = performance.now();
      const startTime = lastTime;

      const scheduleNextSoftware = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) return;
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 5);
        } else {
          frameId = window.setTimeout(cb, 120);
        }
      };

      const renderFrame = (now: number) => {
        if (disposed) return;
        const delta = Math.min(0.1, (now - lastTime) / 1000);
        const elapsed = (now - startTime) / 1000;
        lastTime = now;

        // Exponential damping for smooth camera preset flight
        if (transitionRef.current.active) {
          const alpha = isSoftwareGl ? 1 : 1 - Math.exp(-delta * 5.2);
          _targetPos.copy(transitionRef.current.pos);
          _targetLook.copy(transitionRef.current.target);
          sceneHandle.camera.position.lerp(_targetPos, alpha);
          sceneHandle.controls.target.lerp(_targetLook, alpha);
          if (
            sceneHandle.camera.position.distanceTo(_targetPos) < 0.08 &&
            sceneHandle.controls.target.distanceTo(_targetLook) < 0.08
          ) {
            sceneHandle.camera.position.copy(_targetPos);
            sceneHandle.controls.target.copy(_targetLook);
            transitionRef.current.active = false;
          }
        }

        sceneHandle.update?.(elapsed, delta);
        sceneHandle.controls.update();
        renderer.render(sceneHandle.scene, sceneHandle.camera);
        updateHotspotPins();

        if (isSoftwareGl) {
          scheduleNextSoftware(() => {
            if (!disposed) renderFrame(performance.now());
          });
        } else {
          frameId = requestAnimationFrame(renderFrame);
        }
      };

      const ro = new ResizeObserver((entries) => {
        if (disposed) return;
        for (const entry of entries) {
          const nw = Math.max(1, entry.contentRect.width);
          const nh = Math.max(1, entry.contentRect.height);
          sceneHandle.camera.aspect = nw / nh;
          sceneHandle.camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        }
      });
      ro.observe(container);

      setLoading(false);
      frameId = requestAnimationFrame(renderFrame);

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        ro.disconnect();
        sceneHandle.controls.removeEventListener('start', onControlStart);
        renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
        renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
        sceneHandle.dispose();
        renderer.dispose();
        handleRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sceneBuilder, quality]);

    if (!webglSupported) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#021410] text-[#F8F5EC] p-8 text-center">
          <p className="font-display text-2xl font-semibold text-[#C6A45C]">
            Interactive 3D Unavailable on This Device
          </p>
          <p className="text-sm text-[#C5D1CC] mt-2 max-w-md">
            WebGL hardware or software rendering is disabled in your browser. All educational notes, Arabic terminology, timelines, and references remain available in the Info Panel.
          </p>
        </div>
      );
    }

    return (
      <div ref={containerRef} className="relative w-full h-full overflow-hidden bg-[#02120F]">
        <div ref={canvasMountRef} className="w-full h-full" />

        {/* Projected 2D Hotspot Markers */}
        {showHotspots && !loading && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {hotspots.map((hs, idx) => {
              const active = selectedHotspotId === hs.id;
              return (
                <button
                  key={hs.id}
                  ref={(el) => {
                    if (el) hotspotRefs.current.set(hs.id, el);
                    else hotspotRefs.current.delete(hs.id);
                  }}
                  type="button"
                  onClick={() => {
                    if (hs.cameraPosition && hs.cameraTarget) {
                      transitionRef.current.pos.set(hs.cameraPosition[0], hs.cameraPosition[1], hs.cameraPosition[2]);
                      transitionRef.current.target.set(hs.cameraTarget[0], hs.cameraTarget[1], hs.cameraTarget[2]);
                      transitionRef.current.active = true;
                    }
                    onSelectHotspot(hs.id);
                  }}
                  style={{ opacity: 0, position: 'absolute', left: 0, top: 0 }}
                  className={`pointer-events-auto group flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors whitespace-nowrap shadow-md ${
                    active
                      ? 'bg-[#C6A45C] text-[#011F1A] border-[#F4DFAA]'
                      : 'bg-[#03231D]/92 text-[#F8F5EC] border-[#C6A45C]/65 hover:bg-[#064E3B]'
                  }`}
                >
                  <span className="font-mono-tabular text-[10px] font-semibold">
                    {idx + 1}
                  </span>
                  <span className="max-w-[140px] truncate">{hs.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 bg-[#02120F] flex flex-col items-center justify-center gap-3 z-20">
            <div className="w-8 h-8 rounded-full border-2 border-[#C6A45C]/30 border-t-[#C6A45C] animate-spin" />
            <p className="text-xs text-[#C6A45C]">Initialising 3D Environment…</p>
          </div>
        )}

        {contextLost && (
          <div className="absolute inset-0 bg-[#02120F]/95 flex flex-col items-center justify-center gap-2 z-30 text-center p-6">
            <p className="font-display text-xl text-[#C6A45C]">3D Context Interrupted</p>
            <p className="text-xs text-[#C5D1CC]">Restoring WebGL rendering surface…</p>
          </div>
        )}
      </div>
    );
  }
);
