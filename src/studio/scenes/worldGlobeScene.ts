import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { StudioHotspot3D, StudioSceneHandle } from '../types';
import {
  addThreePointLighting,
  applyStudioEnvironment,
  createEarthTextures,
  createStarfield,
  disposeObject3D,
  latLonToSphere,
} from '../engine/webgl';

interface CityCoord {
  id: string;
  label: string;
  lat: number;
  lon: number;
  era: 'early' | 'golden' | 'andalus-ottoman' | 'global';
}

const ISLAMIC_WORLD_CITIES: CityCoord[] = [
  { id: 'makkah', label: 'Makkah', lat: 21.4225, lon: 39.8262, era: 'early' },
  { id: 'madinah', label: 'Madinah', lat: 24.4672, lon: 39.6112, era: 'early' },
  { id: 'jerusalem', label: 'Al-Quds', lat: 31.7767, lon: 35.2345, era: 'early' },
  { id: 'damascus', label: 'Damascus', lat: 33.5138, lon: 36.2765, era: 'early' },
  { id: 'baghdad', label: 'Baghdad', lat: 33.3152, lon: 44.3661, era: 'golden' },
  { id: 'cairo', label: 'Cairo', lat: 30.0444, lon: 31.2357, era: 'golden' },
  { id: 'cordoba', label: 'Cordoba', lat: 37.8882, lon: -4.7794, era: 'andalus-ottoman' },
  { id: 'istanbul', label: 'Istanbul', lat: 41.0082, lon: 28.9784, era: 'andalus-ottoman' },
  { id: 'samarkand', label: 'Samarkand', lat: 39.6542, lon: 66.9597, era: 'golden' },
  { id: 'timbuktu', label: 'Timbuktu', lat: 16.7666, lon: -3.0026, era: 'global' },
  { id: 'granada', label: 'Granada', lat: 37.1773, lon: -3.5986, era: 'andalus-ottoman' },
  { id: 'delhi', label: 'Delhi', lat: 28.6139, lon: 77.209, era: 'global' },
];

export function buildWorldGlobeScene(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): StudioSceneHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020f0d);

  const radius = 4.2;
  const makkahPos = latLonToSphere(21.4225, 39.8262, radius);
  const camStart = makkahPos.clone().normalize().multiplyScalar(11.4);
  camStart.y += 2.2;

  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 220);
  camera.position.copy(camStart);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 6.2;
  controls.maxDistance = 18;
  controls.target.set(0, 0, 0);

  const disposeEnv = applyStudioEnvironment(renderer, scene);
  addThreePointLighting(scene, {
    keyColor: 0xffe9c6,
    keyIntensity: 2.3,
    keyPos: [-10, 12, -16],
    fillSky: 0x5f9a94,
    fillGround: 0x0b1f1a,
    fillIntensity: 1.0,
    rimColor: 0xc6a45c,
    rimIntensity: 1.15,
    rimPos: [14, -6, 12],
    isSoftwareGl,
    castShadows: false,
  });

  // Starfield backdrop
  const stars = createStarfield(650, 55);
  scene.add(stars);

  // Earth sphere with procedural accurate map & specular ocean roughness mask
  const earthTex = createEarthTextures(renderer);
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 64, 48),
    new THREE.MeshStandardMaterial({
      map: earthTex.map,
      roughnessMap: earthTex.roughnessMap,
      roughness: 0.72,
      metalness: 0.18,
    })
  );
  scene.add(earth);

  // Subtle Fresnel atmosphere halo
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.05, 48, 32),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      uniforms: {
        uColor: { value: new THREE.Color(0x3ba895) },
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(uColor, clamp(intensity, 0.0, 0.65));
        }
      `,
    })
  );
  scene.add(atmo);

  // Subtle antique-brass meridian gimbal rings around globe
  const gimbalMat = new THREE.MeshStandardMaterial({
    color: 0xb8954c,
    roughness: 0.3,
    metalness: 0.9,
    transparent: true,
    opacity: 0.45,
  });
  const eqRing = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.55, 0.025, 8, 96), gimbalMat);
  eqRing.rotation.x = Math.PI / 2;
  scene.add(eqRing);

  // City markers + subtle great-circle arcs linking Makkah
  const pinGroup = new THREE.Group();
  scene.add(pinGroup);
  const arcsGroup = new THREE.Group();
  scene.add(arcsGroup);

  const cityMarkers = new Map<
    string,
    { mesh: THREE.Mesh; ring: THREE.Mesh; era: string }
  >();
  const cityArcs = new Map<string, { line: THREE.Line; era: string }>();
  const hotspotMap = new Map<string, StudioHotspot3D>();
  const pinGeo = new THREE.SphereGeometry(0.11, 14, 14);
  const makkahGeo = new THREE.SphereGeometry(0.15, 16, 16);
  const ringGeo = new THREE.RingGeometry(0.18, 0.25, 24);
  const zAxis = new THREE.Vector3(0, 0, 1);

  const ERA_COLORS: Record<CityCoord['era'], number> = {
    early: 0xf4c95d,
    golden: 0x3ed4b8,
    'andalus-ottoman': 0xe89b6a,
    global: 0x8bb8f0,
  };

  const ERA_CAMERA_VIEWS: Record<string, { lat: number; lon: number; dist: number }> = {
    all: { lat: 25, lon: 34, dist: 11.6 },
    early: { lat: 27.8, lon: 37.8, dist: 8.6 },
    golden: { lat: 34.4, lon: 47.5, dist: 9.8 },
    'andalus-ottoman': { lat: 38.7, lon: 7.0, dist: 9.8 },
  };

  const hotspots: StudioHotspot3D[] = ISLAMIC_WORLD_CITIES.map((city) => {
    const pos = latLonToSphere(city.lat, city.lon, radius + 0.06);
    const normal = pos.clone().normalize();
    const eraColor = city.id === 'makkah' ? 0xf6d87d : ERA_COLORS[city.era];

    const mat = new THREE.MeshStandardMaterial({
      color: eraColor,
      emissive: eraColor,
      emissiveIntensity: city.id === 'makkah' ? 1.6 : 1.1,
      roughness: 0.24,
      metalness: 0.78,
    });
    const pin = new THREE.Mesh(city.id === 'makkah' ? makkahGeo : pinGeo, mat);
    pin.position.copy(pos);
    pinGroup.add(pin);

    // Tangent highlight ring around each city pin
    const ringMat = new THREE.MeshBasicMaterial({
      color: eraColor,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(normal.clone().multiplyScalar(radius + 0.045));
    ring.quaternion.setFromUnitVectors(zAxis, normal);
    pinGroup.add(ring);

    cityMarkers.set(city.id, { mesh: pin, ring, era: city.era });

    // Individual great-circle arc to Makkah so arcs filter cleanly per era
    if (city.id !== 'makkah') {
      const pts: THREE.Vector3[] = [];
      const segments = 28;
      const startN = latLonToSphere(city.lat, city.lon, 1);
      const endN = makkahPos.clone().normalize();
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const p = new THREE.Vector3().lerpVectors(startN, endN, t).normalize();
        const lift = Math.sin(t * Math.PI) * 0.58;
        p.multiplyScalar(radius + 0.05 + lift);
        pts.push(p);
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const lineMat = new THREE.LineBasicMaterial({
        color: eraColor,
        transparent: true,
        opacity: 0.55,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      arcsGroup.add(line);
      cityArcs.set(city.id, { line, era: city.era });
    }

    const camPos = normal.clone().multiplyScalar(9.6);
    const hs: StudioHotspot3D = {
      id: city.id,
      label: city.label,
      position: pos,
      cameraPosition: [camPos.x, camPos.y, camPos.z],
      cameraTarget: [0, 0, 0],
      visible: true,
    };
    hotspotMap.set(city.id, hs);
    return hs;
  });

  // Smooth era camera transition (cancels immediately on user drag)
  let currentEra = 'all';
  let eraCamGoal: THREE.Vector3 | null = null;
  const onUserStart = () => {
    eraCamGoal = null;
  };
  controls.addEventListener('start', onUserStart);

  const applyEraFilter = (era: string, moveCamera: boolean) => {
    cityMarkers.forEach(({ mesh, ring, era: cEra }, id) => {
      const matches = era === 'all' || cEra === era;
      const isMakkahAnchor = id === 'makkah' && !matches && arcsGroup.visible;

      mesh.visible = matches || isMakkahAnchor;
      mesh.scale.setScalar(matches ? (era === 'all' ? 1.0 : 1.38) : 0.65);
      (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = matches
        ? era === 'all'
          ? 1.15
          : 1.75
        : 0.45;

      ring.visible = matches;
      ring.scale.setScalar(era === 'all' ? 1.0 : 1.45);
      (ring.material as THREE.MeshBasicMaterial).opacity = era === 'all' ? 0.55 : 0.92;

      const hs = hotspotMap.get(id);
      if (hs) {
        hs.visible = matches;
      }
    });

    cityArcs.forEach(({ line, era: cEra }) => {
      const matches = era === 'all' || cEra === era;
      line.visible = matches;
      (line.material as THREE.LineBasicMaterial).opacity = era === 'all' ? 0.45 : 0.88;
    });

    if (moveCamera && ERA_CAMERA_VIEWS[era]) {
      const v = ERA_CAMERA_VIEWS[era];
      eraCamGoal = latLonToSphere(v.lat, v.lon, v.dist);
    }
  };

  return {
    scene,
    camera,
    controls,
    hotspots,
    isContinuous: false,
    update(elapsed: number, delta: number) {
      // Gentle breathing ring pulse on active highlighted era cities
      if (currentEra !== 'all') {
        const pulse = 1.32 + Math.sin(elapsed * 3.0) * 0.2;
        cityMarkers.forEach(({ ring, era: cEra }) => {
          if (cEra === currentEra && ring.visible) {
            ring.scale.setScalar(pulse);
          }
        });
      }

      // Smoothly rotate globe to frame the newly selected era region
      if (eraCamGoal) {
        const alpha = isSoftwareGl ? 1 : 1 - Math.exp(-delta * 4.5);
        camera.position.lerp(eraCamGoal, alpha);
        if (camera.position.distanceTo(eraCamGoal) < 0.08) {
          camera.position.copy(eraCamGoal);
          eraCamGoal = null;
        }
      }
    },
    setSceneState(state: Record<string, unknown>) {
      if (typeof state.showArcs === 'boolean') {
        arcsGroup.visible = state.showArcs;
      }
      if (typeof state.era === 'string') {
        const changed = state.era !== currentEra;
        currentEra = state.era;
        applyEraFilter(currentEra, changed);
      } else {
        applyEraFilter(currentEra, false);
      }
    },
    dispose() {
      controls.removeEventListener('start', onUserStart);
      disposeEnv();
      earthTex.map.dispose();
      earthTex.roughnessMap.dispose();
      disposeObject3D(scene);
      controls.dispose();
    },
  };
}
