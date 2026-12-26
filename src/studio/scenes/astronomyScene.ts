import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { StudioHotspot3D, StudioSceneHandle } from '../types';
import {
  applyStudioEnvironment,
  createEarthTextures,
  createMoonTextures,
  createStarfield,
  disposeObject3D,
} from '../engine/webgl';

const SYNODIC_DAYS = 29.53059;

export function buildAstronomyScene(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): StudioSceneHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020b09);

  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 260);
  camera.position.set(10, 9.5, 14);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 4.2;
  controls.maxDistance = 36;
  controls.target.set(0, 0, 0);

  const disposeEnv = applyStudioEnvironment(renderer, scene);

  // Subtle ambient earthshine fill so dark lunar hemisphere stays faintly legible
  const earthshine = new THREE.AmbientLight(0x284548, 0.42);
  scene.add(earthshine);

  // Strong directional solar key light casting crisp real lunar terminator
  const sunLight = new THREE.DirectionalLight(0xfff1d6, 3.2);
  sunLight.position.set(24, 2.5, 0);
  scene.add(sunLight);

  // Dense starfield
  const stars = createStarfield(900, 95);
  scene.add(stars);

  // Earth at centre of Earth-Moon frame
  const earthTex = createEarthTextures(renderer);
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(2.15, 48, 36),
    new THREE.MeshStandardMaterial({
      map: earthTex.map,
      roughnessMap: earthTex.roughnessMap,
      roughness: 0.72,
      metalness: 0.14,
    })
  );
  scene.add(earth);

  // Soft Fresnel atmosphere shell on Earth
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(2.26, 36, 24),
    new THREE.MeshBasicMaterial({
      color: 0x3ba895,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    })
  );
  scene.add(atmo);

  // Orbital ring (Earth-Moon lunar path)
  const orbitRadius = 7.4;
  const orbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(orbitRadius, 0.032, 8, 96),
    new THREE.MeshBasicMaterial({
      color: 0xc6a45c,
      transparent: true,
      opacity: 0.42,
    })
  );
  orbitRing.rotation.x = Math.PI / 2;
  scene.add(orbitRing);

  // Realistic cratered 3D Moon
  const moonTex = createMoonTextures(renderer);
  const moonPivot = new THREE.Group();
  scene.add(moonPivot);

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(1.18, 48, 36),
    new THREE.MeshStandardMaterial({
      map: moonTex.map,
      bumpMap: moonTex.bumpMap,
      bumpScale: 0.06,
      roughness: 0.94,
      metalness: 0.0,
    })
  );
  moonPivot.add(moon);

  // Distant solar indicator direction beacon on +X axis
  const sunGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.4, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xffe4a1 })
  );
  sunGlow.position.set(36, 0, 0);
  scene.add(sunGlow);

  // Subtle Sun-Earth-Moon elongation line
  const rayMat = new THREE.LineBasicMaterial({
    color: 0xd9b86c,
    transparent: true,
    opacity: 0.48,
  });
  const rayGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(orbitRadius, 0, 0),
  ]);
  const moonRay = new THREE.Line(rayGeo, rayMat);
  scene.add(moonRay);

  const sunRayGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(orbitRadius + 1.8, 0, 0),
  ]);
  scene.add(new THREE.Line(sunRayGeo, new THREE.LineBasicMaterial({ color: 0xffd782, transparent: true, opacity: 0.25 })));

  let lunarDay = 2.0; // Default to iconic Hilal waxing crescent
  let playing = false;

  const setLunarDay = (day: number) => {
    lunarDay = ((day % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS;
    // Day 0 = New Moon (Moon directly toward Sun on +X axis)
    const angle = (lunarDay / SYNODIC_DAYS) * Math.PI * 2;
    const mx = Math.cos(angle) * orbitRadius;
    const mz = -Math.sin(angle) * orbitRadius;
    moonPivot.position.set(mx, Math.sin(angle) * 0.42, mz);
    moon.rotation.y = angle; // Tidally locked facing Earth

    const attr = rayGeo.attributes.position as THREE.BufferAttribute;
    attr.setXYZ(1, mx, moonPivot.position.y, mz);
    attr.needsUpdate = true;

    hotspots[0].position.copy(moonPivot.position).add(new THREE.Vector3(0, 1.55, 0));
  };

  const hotspots: StudioHotspot3D[] = [
    { id: 'hilal', label: 'Current Moon Phase', position: new THREE.Vector3(orbitRadius, 1.6, 0) },
    { id: 'full-moon', label: 'Full Moon (Al-Badr)', position: new THREE.Vector3(-orbitRadius, 0.9, 0), cameraPosition: [-12, 5, 10], cameraTarget: [-orbitRadius, 0, 0] },
    { id: 'new-moon', label: 'Conjunction (New Moon)', position: new THREE.Vector3(orbitRadius, 0.9, 0), cameraPosition: [12, 5, 10], cameraTarget: [orbitRadius, 0, 0] },
    { id: 'hijri-months', label: 'Earth & Lunar Orbit', position: new THREE.Vector3(0, 2.75, 0), cameraPosition: [0, 21, 0.5], cameraTarget: [0, 0, 0] },
  ];

  setLunarDay(lunarDay);

  return {
    scene,
    camera,
    controls,
    hotspots,
    isContinuous: false,
    update(_elapsed: number, delta: number) {
      earth.rotation.y += delta * 0.08;
      if (playing) {
        setLunarDay(lunarDay + delta * 1.45);
      }
    },
    setSceneState(state: Record<string, unknown>) {
      if (typeof state.lunarDay === 'number') {
        setLunarDay(state.lunarDay);
      }
      if (typeof state.playing === 'boolean') {
        playing = state.playing;
      }
    },
    dispose() {
      disposeEnv();
      earthTex.map.dispose();
      earthTex.roughnessMap.dispose();
      moonTex.map.dispose();
      moonTex.bumpMap.dispose();
      disposeObject3D(scene);
      controls.dispose();
    },
  };
}
