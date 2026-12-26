import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { StudioHotspot3D, StudioSceneHandle } from '../types';
import {
  applyStudioEnvironment,
  createIslamicGeometricTexture,
  createMarbleTileTexture,
  disposeObject3D,
} from '../engine/webgl';

export type MadinahLightingMode = 'daylight' | 'sunset';

// Seeded deterministic pseudo-random generator for reproducible oasis layouts
function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Compute terrain elevation at (x, z) so landmarks sit flush with desert topography
function getTerrainHeight(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  // Keep central Madinah oasis plain flat and calm around the mosques & Jannat al-Baqi
  const basinMask = THREE.MathUtils.smoothstep(dist, 46, 86);
  const gentleDunes =
    (Math.sin(x * 0.042) * Math.cos(z * 0.036) * 2.2 +
      Math.sin((x + z) * 0.028) * 1.4 +
      Math.cos((x - z) * 0.055) * 0.9) *
    basinMask;

  // Distant perimeter Hijaz volcanic ridges (soft ring framing the horizon)
  const ringFactor = THREE.MathUtils.smoothstep(dist, 92, 148);
  const ringAngle = Math.atan2(z, x);
  const ridgeProfile =
    (0.55 +
      0.45 * Math.sin(ringAngle * 5 + 0.7) * Math.cos(ringAngle * 3 - 0.4) +
      0.28 * Math.sin(ringAngle * 11 + 1.5)) *
    ringFactor *
    19.0;

  return gentleDunes + Math.max(0, ridgeProfile);
}

// Build a procedural sky dome ShaderMaterial transitioning smoothly between Daylight and Sunset
function createSkyDome(): {
  mesh: THREE.Mesh;
  uniforms: {
    uTopColor: { value: THREE.Color };
    uMidColor: { value: THREE.Color };
    uHorizonColor: { value: THREE.Color };
    uSunDir: { value: THREE.Vector3 };
    uSunColor: { value: THREE.Color };
  };
} {
  const uniforms = {
    uTopColor: { value: new THREE.Color(0x2e6f9e) },
    uMidColor: { value: new THREE.Color(0x7eb2cf) },
    uHorizonColor: { value: new THREE.Color(0xe7dec8) },
    uSunDir: { value: new THREE.Vector3(0.52, 0.56, 0.64).normalize() },
    uSunColor: { value: new THREE.Color(0xfff4d4) },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      varying vec3 vWorldPos;

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.28, h));
        col = mix(col, uTopColor, smoothstep(0.24, 0.85, h));
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunAmt, 14.0) * 0.28;
        col += uSunColor * pow(sunAmt, 180.0) * 0.85;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(235, 32, 18), mat);
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

// Create a crescent-and-spheres finial (alam) atop a dome or minaret
function createCrescentFinial(material: THREE.Material, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const spire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035 * scale, 0.075 * scale, 1.05 * scale, 8),
    material
  );
  spire.position.y = 0.52 * scale;
  g.add(spire);

  const orbRadii = [0.16, 0.125, 0.095];
  const orbHeights = [0.22, 0.5, 0.74];
  orbRadii.forEach((r, i) => {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(r * scale, 10, 8), material);
    orb.position.y = orbHeights[i] * scale;
    g.add(orb);
  });

  const crescent = new THREE.Mesh(
    new THREE.TorusGeometry(0.22 * scale, 0.036 * scale, 8, 18, Math.PI * 1.48),
    material
  );
  crescent.position.y = 1.15 * scale;
  crescent.rotation.z = Math.PI * 0.76;
  g.add(crescent);
  return g;
}

// Build a dignified Hijazi/Ottoman-Saudi tiered minaret
function createMinaret(
  stoneMat: THREE.Material,
  ivoryMat: THREE.Material,
  goldMat: THREE.Material,
  emeraldAccentMat: THREE.Material,
  heightScale = 1,
  isSoftwareGl = false
): THREE.Group {
  const m = new THREE.Group();

  // Square lower base
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.5, 1.18), stoneMat);
  plinth.position.y = 1.25;
  plinth.castShadow = !isSoftwareGl;
  plinth.receiveShadow = true;
  m.add(plinth);

  const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.24, 1.32), ivoryMat);
  baseTrim.position.y = 2.55;
  m.add(baseTrim);

  // Lower octagonal shaft
  const shaft1 = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 4.4, 8), stoneMat);
  shaft1.position.y = 4.82;
  shaft1.castShadow = !isSoftwareGl;
  m.add(shaft1);

  // First balcony (shurfa)
  const balc1 = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.52, 0.45, 8), ivoryMat);
  balc1.position.y = 7.12;
  m.add(balc1);
  const rail1 = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.22, 8), emeraldAccentMat);
  rail1.position.y = 7.42;
  m.add(rail1);

  // Upper slender shaft
  const shaft2 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 3.2, 8), ivoryMat);
  shaft2.position.y = 9.08;
  shaft2.castShadow = !isSoftwareGl;
  m.add(shaft2);

  // Second balcony
  const balc2 = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.39, 0.36, 8), stoneMat);
  balc2.position.y = 10.75;
  m.add(balc2);
  const band2 = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.14, 8), goldMat);
  band2.position.y = 10.98;
  m.add(band2);

  // Lantern & conical cap
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 1.15, 8), ivoryMat);
  lantern.position.y = 11.6;
  m.add(lantern);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.6, 12), emeraldAccentMat);
  cap.position.y = 12.95;
  m.add(cap);

  const finial = createCrescentFinial(goldMat, 0.62);
  finial.position.y = 13.7;
  m.add(finial);

  m.scale.setScalar(heightScale);
  return m;
}

// Create smooth profile geometry for the iconic Green Dome
function createGreenDomeGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 0.5;
    // Slightly pointed ogee silhouette reminiscent of Al-Qubbah al-Khadra
    const r = Math.cos(angle) * 2.95 * (1 - 0.1 * Math.pow(t, 2.2));
    const y = Math.sin(angle) * 3.45 + 0.18 * Math.pow(t, 3.0);
    pts.push(new THREE.Vector2(Math.max(0.01, r), y));
  }
  return new THREE.LatheGeometry(pts, 32);
}

// Build instanced palm frond crown geometry merged manually for low draw calls
function createPalmCanopyGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];
  const frondCount = 7;
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const euler = new THREE.Euler();

  for (let f = 0; f < frondCount; f++) {
    const yaw = (f / frondCount) * Math.PI * 2 + (f % 2) * 0.14;
    const pitch = 0.25 + (f % 2) * 0.24;
    euler.set(0, yaw, 0);
    q.setFromEuler(euler);

    const segs = 4;
    const baseIdx = positions.length / 3;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const dist = t * 1.95;
      const droop = Math.sin(t * Math.PI * 0.65) * 0.58 - t * t * 0.95 + (pitch - 0.2) * t;
      const halfW = (1 - t * 0.85) * 0.34 * Math.sin(Math.max(0.18, t) * Math.PI);

      // Left edge
      v.set(dist, droop, -halfW).applyQuaternion(q);
      positions.push(v.x, v.y, v.z);
      n.set(-0.15, 0.95, -0.25).normalize().applyQuaternion(q);
      normals.push(n.x, n.y, n.z);

      // Right edge
      v.set(dist, droop, halfW).applyQuaternion(q);
      positions.push(v.x, v.y, v.z);
      n.set(-0.15, 0.95, 0.25).normalize().applyQuaternion(q);
      normals.push(n.x, n.y, n.z);
    }

    for (let s = 0; s < segs; s++) {
      const a = baseIdx + s * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  return geo;
}

// Create the dramatic multi-ridge volcanic mountain mass for Mount Uhud
function createMountUhud(isSoftwareGl: boolean): THREE.Group {
  const group = new THREE.Group();

  const w = 78;
  const d = 32;
  const segX = isSoftwareGl ? 36 : 64;
  const segZ = isSoftwareGl ? 18 : 28;
  const geo = new THREE.PlaneGeometry(w, d, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const cBase = new THREE.Color(0x9b7054); // sandy ochre foothills
  const cMid = new THREE.Color(0x7c4834);  // reddish-brown Uhud stone
  const cPeak = new THREE.Color(0x4b3329); // dark volcanic basalt crests
  const tempCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);

    const nx = x / (w * 0.5);
    const nz = z / (d * 0.5);
    const falloff = Math.max(0, 1 - nx * nx * 0.92) * Math.max(0, 1 - nz * nz * 1.15);

    const ridge =
      Math.pow(falloff, 0.72) *
      (13.5 +
        3.8 * Math.sin(x * 0.14 + 0.6) +
        2.5 * Math.cos(x * 0.29 - z * 0.18) +
        1.4 * Math.sin(x * 0.55 + z * 0.42));

    // Twin iconic saddles along the central-east and western peaks
    const eastPeak = Math.exp(-Math.pow((x - 10) / 14, 2) - Math.pow(z / 8, 2)) * 5.2;
    const westPeak = Math.exp(-Math.pow((x + 12) / 11, 2) - Math.pow((z + 1) / 7, 2)) * 4.4;
    const h = Math.max(0, ridge + eastPeak + westPeak - 0.8);
    pos.setY(i, h);

    const t = THREE.MathUtils.clamp(h / 18, 0, 1);
    if (t < 0.5) {
      tempCol.copy(cBase).lerp(cMid, t * 2);
    } else {
      tempCol.copy(cMid).lerp(cPeak, (t - 0.5) * 2);
    }
    colors[i * 3] = tempCol.r;
    colors[i * 3 + 1] = tempCol.g;
    colors[i * 3 + 2] = tempCol.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.95,
    metalness: 0.02,
  });

  const mountainMesh = new THREE.Mesh(geo, mat);
  mountainMesh.castShadow = !isSoftwareGl;
  mountainMesh.receiveShadow = true;
  group.add(mountainMesh);

  // Jabal ar-Rumah (Archers' Hill) — small distinct sandy-rocky mound south of Uhud
  const hillGeo = new THREE.ConeGeometry(5.6, 2.9, 14, 3);
  const hPos = hillGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < hPos.count; i++) {
    const px = hPos.getX(i);
    const py = hPos.getY(i);
    const pz = hPos.getZ(i);
    if (py < 1.2) {
      hPos.setX(i, px * (1.28 + 0.14 * Math.sin(pz * 0.8)));
      hPos.setZ(i, pz * (0.95 + 0.12 * Math.cos(px * 0.7)));
    }
  }
  hillGeo.computeVertexNormals();
  const hillMat = new THREE.MeshStandardMaterial({
    color: 0x8e6447,
    roughness: 0.94,
    metalness: 0.02,
  });
  const archersHill = new THREE.Mesh(hillGeo, hillMat);
  archersHill.position.set(-10.5, 1.15, 15.8);
  archersHill.receiveShadow = true;
  archersHill.castShadow = !isSoftwareGl;
  group.add(archersHill);

  // Respectful low stone enclosure indicating the historic Uhud valley memorial zone
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xcab89d,
    roughness: 0.88,
    metalness: 0.02,
  });
  const memorialWall = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.55, 0.4), wallMat);
  memorialWall.position.set(-1.5, 0.28, 15.5);
  group.add(memorialWall);
  const memorialSideL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.55, 5.4), wallMat);
  memorialSideL.position.set(-5.5, 0.28, 18.0);
  group.add(memorialSideL);
  const memorialSideR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.55, 5.4), wallMat);
  memorialSideR.position.set(2.5, 0.28, 18.0);
  group.add(memorialSideR);

  return group;
}

export function buildMadinahScene(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): StudioSceneHandle {
  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(0xdcd3bc);
  scene.background = bgColor;
  scene.fog = new THREE.FogExp2(0xdcd3bc, 0.0056);

  const disposeEnv = applyStudioEnvironment(renderer, scene);

  const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.4, 420);
  camera.position.set(-28, 29, 44);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.target.set(0, 2.5, 1);
  controls.minDistance = 8.5;
  controls.maxDistance = 120;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.minPolarAngle = 0.14;
  controls.update();

  // Procedural sky dome
  const sky = createSkyDome();
  scene.add(sky.mesh);

  // Dynamic Lighting Rig (switched cleanly between Daylight & Sunset)
  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.35);
  keyLight.position.set(42, 48, 38);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 5;
    keyLight.shadow.camera.far = 175;
    keyLight.shadow.camera.left = -58;
    keyLight.shadow.camera.right = 58;
    keyLight.shadow.camera.top = 58;
    keyLight.shadow.camera.bottom = -58;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.03;
  }
  scene.add(keyLight);

  const hemiLight = new THREE.HemisphereLight(0xb8d7e8, 0xb5956c, 0.92);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0xd9b977, 0.65);
  rimLight.position.set(-38, 18, -36);
  scene.add(rimLight);

  // Subtle courtyard lantern point light that wakes warmly at sunset
  const piazzaGlow = new THREE.PointLight(0xffb85c, 0.0, 58, 1.4);
  piazzaGlow.position.set(0, 7.5, 0);
  scene.add(piazzaGlow);

  // Shared Procedural Textures & Materials
  const ivoryMarbleTex = createMarbleTileTexture(renderer, 10, 'ivory');
  const emeraldInlayTex = createIslamicGeometricTexture(renderer, 4, '#06382b');
  const sandFloorTex = createMarbleTileTexture(renderer, 6, 'sand');

  const piazzaMat = new THREE.MeshStandardMaterial({
    map: ivoryMarbleTex,
    color: 0xf4f0e7,
    roughness: 0.42,
    metalness: 0.04,
  });

  const creamStoneMat = new THREE.MeshStandardMaterial({
    color: 0xe5dac5,
    roughness: 0.72,
    metalness: 0.03,
  });

  const warmStoneMat = new THREE.MeshStandardMaterial({
    color: 0xd3c1a2,
    roughness: 0.78,
    metalness: 0.02,
  });

  const whiteDomeMat = new THREE.MeshStandardMaterial({
    color: 0xf5f2ea,
    roughness: 0.48,
    metalness: 0.05,
  });

  const greenDomeMat = new THREE.MeshStandardMaterial({
    color: 0x0d5c3b,
    roughness: 0.34,
    metalness: 0.1,
  });

  const rawdahFloorMat = new THREE.MeshStandardMaterial({
    map: emeraldInlayTex,
    color: 0x16805a,
    emissive: 0x08402b,
    emissiveIntensity: 0.25,
    roughness: 0.32,
    metalness: 0.14,
  });

  const emeraldAccentMat = new THREE.MeshStandardMaterial({
    color: 0x0b4b33,
    roughness: 0.55,
    metalness: 0.08,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xc9a34e,
    roughness: 0.28,
    metalness: 0.78,
  });

  const darkArchMat = new THREE.MeshStandardMaterial({
    color: 0x1c2823,
    roughness: 0.85,
    metalness: 0.05,
  });

  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffebc2,
    emissive: 0xffb347,
    emissiveIntensity: 0.18,
    roughness: 0.3,
    metalness: 0.1,
  });

  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0xf6f1e6,
    roughness: 0.62,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const mastMat = new THREE.MeshStandardMaterial({
    color: 0xb7a07d,
    roughness: 0.5,
    metalness: 0.35,
  });

  // =========================================================================
  // 1. EXPANSIVE DESERT TERRAIN & HORIZON BASIN
  // =========================================================================
  const terrainSegs = isSoftwareGl ? 52 : 96;
  const terrainGeo = new THREE.PlaneGeometry(310, 310, terrainSegs, terrainSegs);
  terrainGeo.rotateX(-Math.PI / 2);
  const tPos = terrainGeo.attributes.position as THREE.BufferAttribute;
  const tColors = new Float32Array(tPos.count * 3);
  const colOasis = new THREE.Color(0xcab693);
  const colSand = new THREE.Color(0xc6a57a);
  const colBasalt = new THREE.Color(0x6b5241);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i);
    const z = tPos.getZ(i);
    const y = getTerrainHeight(x, z);
    tPos.setY(i, y);

    const d = Math.hypot(x, z);
    const sandMix = THREE.MathUtils.smoothstep(d, 30, 82);
    const rockMix = THREE.MathUtils.smoothstep(y, 2.2, 13.0);
    tmpCol.copy(colOasis).lerp(colSand, sandMix).lerp(colBasalt, rockMix);
    tColors[i * 3] = tmpCol.r;
    tColors[i * 3 + 1] = tmpCol.g;
    tColors[i * 3 + 2] = tmpCol.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(tColors, 3));
  terrainGeo.computeVertexNormals();
  terrainGeo.computeBoundingSphere();

  const terrainMesh = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.96,
      metalness: 0.01,
    })
  );
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // Subtle connecting walkways radiating to Jannat al-Baqi, Quba, and Qiblatayn
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0xd9cdb6,
    roughness: 0.88,
    metalness: 0.02,
  });
  const qubaPath = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 26), roadMat);
  qubaPath.position.set(-1, 0.03, 29);
  qubaPath.receiveShadow = true;
  scene.add(qubaPath);

  const baqiPath = new THREE.Mesh(new THREE.BoxGeometry(10, 0.06, 6.2), roadMat);
  baqiPath.position.set(22, 0.03, 3);
  baqiPath.receiveShadow = true;
  scene.add(baqiPath);

  const qiblaPath = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 36), roadMat);
  qiblaPath.position.set(-24, 0.03, -15);
  qiblaPath.rotation.y = Math.atan2(38, 26);
  qiblaPath.receiveShadow = true;
  scene.add(qiblaPath);

  // =========================================================================
  // 2. AL-MASJID AN-NABAWI (Central Composite Architectural Sanctuary)
  // =========================================================================
  const nabawi = new THREE.Group();
  nabawi.name = 'al-masjid-an-nabawi';
  scene.add(nabawi);

  // Raised expansive marble piazza
  const piazzaBase = new THREE.Mesh(new THREE.BoxGeometry(40, 0.34, 34), piazzaMat);
  piazzaBase.position.y = 0.17;
  piazzaBase.receiveShadow = true;
  nabawi.add(piazzaBase);

  // Decorative dark-emerald marble inlay borders on piazza
  const borderMat = new THREE.MeshStandardMaterial({ color: 0x0b3a2e, roughness: 0.45 });
  const borderConfigs: Array<[number, number, number, number]> = [
    [0, 15.8, 37.8, 0.4],
    [0, -15.8, 37.8, 0.4],
    [18.8, 0, 0.4, 32.0],
    [-18.8, 0, 0.4, 32.0],
  ];
  borderConfigs.forEach(([bx, bz, bw, bd]) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.03, bd), borderMat);
    strip.position.set(bx, 0.355, bz);
    nabawi.add(strip);
  });

  // Main Sanctuary Outer Platform & Roof Mass
  const hallW = 24.4;
  const hallD = 19.6;
  const hallH = 3.6;

  // Perimeter arched facade enclosure (hollow around the two north courtyards for realism)
  const southBlock = new THREE.Mesh(new THREE.BoxGeometry(hallW, hallH, 10.6), creamStoneMat);
  southBlock.position.set(0, 0.34 + hallH / 2, 4.5);
  southBlock.castShadow = !isSoftwareGl;
  southBlock.receiveShadow = true;
  nabawi.add(southBlock);

  // North wing & flanking colonnade walls creating two crisp open-air courtyards
  const northBar = new THREE.Mesh(new THREE.BoxGeometry(hallW, hallH, 3.0), creamStoneMat);
  northBar.position.set(0, 0.34 + hallH / 2, -8.3);
  northBar.castShadow = !isSoftwareGl;
  northBar.receiveShadow = true;
  nabawi.add(northBar);

  const westBar = new THREE.Mesh(new THREE.BoxGeometry(3.2, hallH, 7.6), creamStoneMat);
  westBar.position.set(-10.6, 0.34 + hallH / 2, -3.5);
  westBar.castShadow = !isSoftwareGl;
  westBar.receiveShadow = true;
  nabawi.add(westBar);

  const eastBar = new THREE.Mesh(new THREE.BoxGeometry(3.2, hallH, 7.6), creamStoneMat);
  eastBar.position.set(10.6, 0.34 + hallH / 2, -3.5);
  eastBar.castShadow = !isSoftwareGl;
  eastBar.receiveShadow = true;
  nabawi.add(eastBar);

  const centerArcade = new THREE.Mesh(new THREE.BoxGeometry(3.0, hallH, 7.6), creamStoneMat);
  centerArcade.position.set(0, 0.34 + hallH / 2, -3.5);
  centerArcade.castShadow = !isSoftwareGl;
  centerArcade.receiveShadow = true;
  nabawi.add(centerArcade);

  // Crisp gold cornice frieze wrapping the main prayer hall roofline
  const roofY = 0.34 + hallH;
  const corniceN = new THREE.Mesh(new THREE.BoxGeometry(hallW + 0.5, 0.28, 0.5), goldMat);
  corniceN.position.set(0, roofY + 0.14, -hallD / 2);
  const corniceS = corniceN.clone();
  corniceS.position.z = hallD / 2;
  const corniceW = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.28, hallD + 0.5), goldMat);
  corniceW.position.set(-hallW / 2, roofY + 0.14, 0);
  const corniceE = corniceW.clone();
  corniceE.position.x = hallW / 2;
  nabawi.add(corniceN, corniceS, corniceW, corniceE);

  // Emerald architectural band just beneath the cornice
  const bandS = new THREE.Mesh(new THREE.BoxGeometry(hallW + 0.18, 0.26, 0.18), emeraldAccentMat);
  bandS.position.set(0, roofY - 0.16, hallD / 2);
  const bandN = bandS.clone();
  bandN.position.z = -hallD / 2;
  nabawi.add(bandS, bandN);

  // Recessed dark colonnade arch portals on South, North, East, West facades (InstancedMesh)
  const archGeo = new THREE.BoxGeometry(0.95, 1.95, 0.22);
  const archPositions: Array<[number, number, number, number]> = [];
  for (let x = -10; x <= 10; x += 2.0) {
    archPositions.push([x, 1.4, hallD / 2 + 0.02, 0]);
    archPositions.push([x, 1.4, -hallD / 2 - 0.02, 0]);
  }
  for (let z = -7.6; z <= 7.6; z += 2.1) {
    archPositions.push([hallW / 2 + 0.02, 1.4, z, Math.PI / 2]);
    archPositions.push([-hallW / 2 - 0.02, 1.4, z, Math.PI / 2]);
  }
  const archInst = new THREE.InstancedMesh(archGeo, darkArchMat, archPositions.length);
  const dummy = new THREE.Object3D();
  archPositions.forEach(([ax, ay, az, ry], idx) => {
    dummy.position.set(ax, ay, az);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    archInst.setMatrixAt(idx, dummy.matrix);
  });
  archInst.instanceMatrix.needsUpdate = true;
  archInst.computeBoundingSphere();
  nabawi.add(archInst);

  // Grand arched central entrance portals (Bab as-Salam / King Fahd style monumental iwan hints)
  const portalConfigs: Array<[number, number, number]> = [
    [0, -hallD / 2 - 0.35, 0],
    [0, hallD / 2 + 0.35, Math.PI],
    [-hallW / 2 - 0.35, 3.8, -Math.PI / 2],
    [hallW / 2 + 0.35, 3.8, Math.PI / 2],
  ];
  portalConfigs.forEach(([px, pz, ry]) => {
    const portal = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.4, 0.9), warmStoneMat);
    frame.position.y = 2.5;
    portal.add(frame);
    const recess = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.0, 0.96), darkArchMat);
    recess.position.y = 1.85;
    portal.add(recess);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.25, 1.05), goldMat);
    crest.position.y = 4.78;
    portal.add(crest);
    portal.position.set(px, 0, pz);
    portal.rotation.y = ry;
    nabawi.add(portal);
  });

  // Roofline cluster of crisp ivory sliding domes (InstancedMesh)
  const smallDomeGeo = new THREE.SphereGeometry(1.05, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const roofDomeCoords: Array<[number, number]> = [];
  for (let x = -9.2; x <= 9.2; x += 3.6) {
    for (let z = 0.8; z <= 7.8; z += 3.3) {
      // Leave clearance for the iconic Green Dome in the southeast quadrant
      if (x > 3.2 && z > 2.6) continue;
      // Leave clearance for the Rawdah skylight cue
      if (x > 0.2 && x < 4.0 && z > 4.0) continue;
      roofDomeCoords.push([x, z]);
    }
  }
  const smallDomeInst = new THREE.InstancedMesh(smallDomeGeo, whiteDomeMat, roofDomeCoords.length);
  roofDomeCoords.forEach(([dx, dz], idx) => {
    dummy.position.set(dx, roofY, dz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(0.88, 0.65, 0.88);
    dummy.updateMatrix();
    smallDomeInst.setMatrixAt(idx, dummy.matrix);
  });
  smallDomeInst.instanceMatrix.needsUpdate = true;
  smallDomeInst.computeBoundingSphere();
  nabawi.add(smallDomeInst);

  // Historic south-central white Mihrab cupola next to the Green Dome
  const mihrabCupola = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    whiteDomeMat
  );
  mihrabCupola.position.set(1.4, roofY, 6.2);
  nabawi.add(mihrabCupola);

  // =========================================================================
  // 2B. THE ICONIC GREEN DOME (Al-Qubbah al-Khadra — Southeast Zone)
  // =========================================================================
  const greenDomeGroup = new THREE.Group();
  greenDomeGroup.name = 'green-dome';
  greenDomeGroup.position.set(6.9, roofY, 5.8);

  const domeBase = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.9, 6.6), whiteDomeMat);
  domeBase.position.y = 0.45;
  domeBase.receiveShadow = true;
  domeBase.castShadow = !isSoftwareGl;
  greenDomeGroup.add(domeBase);

  const domeDrum = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 3.22, 1.8, 12), whiteDomeMat);
  domeDrum.position.y = 1.75;
  domeDrum.castShadow = !isSoftwareGl;
  greenDomeGroup.add(domeDrum);

  // Subtle dark-green arched clerestory window accents around the drum
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.85, 0.16), darkArchMat);
    win.position.set(Math.sin(a) * 3.1, 1.78, Math.cos(a) * 3.1);
    win.rotation.y = a;
    greenDomeGroup.add(win);
  }

  const drumTrim = new THREE.Mesh(new THREE.TorusGeometry(3.02, 0.12, 8, 32), goldMat);
  drumTrim.rotation.x = Math.PI / 2;
  drumTrim.position.y = 2.66;
  greenDomeGroup.add(drumTrim);

  const greenDomeMesh = new THREE.Mesh(createGreenDomeGeometry(), greenDomeMat);
  greenDomeMesh.position.y = 2.64;
  greenDomeMesh.castShadow = !isSoftwareGl;
  greenDomeGroup.add(greenDomeMesh);

  const domeFinial = createCrescentFinial(goldMat, 1.25);
  domeFinial.position.y = 6.2;
  greenDomeGroup.add(domeFinial);

  nabawi.add(greenDomeGroup);

  // =========================================================================
  // 2C. RAWDAH ASH-SHARIFAH (Architectural Highlight Just West of Green Dome)
  // =========================================================================
  const rawdahGroup = new THREE.Group();
  rawdahGroup.name = 'rawdah-ash-sharifah';
  rawdahGroup.position.set(2.4, roofY + 0.08, 6.2);

  // Dignified inlaid emerald-and-gold architectural sanctuary frame (non-figurative)
  const rawdahPad = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.24, 3.2), rawdahFloorMat);
  rawdahPad.position.y = 0.12;
  rawdahGroup.add(rawdahPad);

  const rawdahBorder = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.16, 3.5), goldMat);
  rawdahBorder.position.y = 0.06;
  rawdahGroup.add(rawdahBorder);

  const rawdahGlowMat = new THREE.MeshBasicMaterial({
    color: 0x3ec28c,
    transparent: true,
    opacity: 0.32,
  });
  const rawdahRing = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.48, 32), rawdahGlowMat);
  rawdahRing.rotation.x = -Math.PI / 2;
  rawdahRing.position.y = 0.28;
  rawdahGroup.add(rawdahRing);
  nabawi.add(rawdahGroup);

  // =========================================================================
  // 2D. 10 SLENDER MULTI-TIERED MINARETS
  // =========================================================================
  const minaretPositions: Array<[number, number, number]> = [
    // Classic 4 outer expansion corners
    [-12.2, -9.8, 1.12],
    [12.2, -9.8, 1.12],
    [-12.2, 9.8, 1.08],
    [12.2, 9.8, 1.08],
    // Northern & flank pairs
    [-5.8, -10.2, 1.06],
    [5.8, -10.2, 1.06],
    [-12.8, -1.2, 0.96],
    [12.8, -1.2, 0.96],
    // Iconic Bab as-Salam & historic southern twin pair
    [-2.2, 9.8, 1.0],
    [9.8, 3.6, 0.94],
  ];
  minaretPositions.forEach(([mx, mz, scale]) => {
    const min = createMinaret(warmStoneMat, creamStoneMat, goldMat, emeraldAccentMat, scale, isSoftwareGl);
    min.position.set(mx, 0.34, mz);
    nabawi.add(min);
  });

  // =========================================================================
  // 2E. ICONIC PIAZZA SHADE UMBRELLAS (InstancedMesh)
  // =========================================================================
  const umbrellaPositions: Array<[number, number]> = [];
  // West piazza rows
  for (let z = -12; z <= 12; z += 4.8) {
    umbrellaPositions.push([-16.2, z]);
  }
  // East piazza rows
  for (let z = -12; z <= 12; z += 4.8) {
    umbrellaPositions.push([16.2, z]);
  }
  // South piazza forecourt
  for (let x = -11.4; x <= 11.4; x += 4.6) {
    umbrellaPositions.push([x, 13.5]);
  }
  // North piazza forecourt
  for (let x = -11.4; x <= 11.4; x += 4.6) {
    umbrellaPositions.push([x, -13.5]);
  }

  const mastGeo = new THREE.CylinderGeometry(0.11, 0.16, 3.0, 8);
  const canopyGeo = new THREE.ConeGeometry(2.55, 0.72, 4);
  canopyGeo.rotateY(Math.PI / 4);
  canopyGeo.rotateX(Math.PI); // inverted canopy silhouette like Al-Masjid an-Nabawi umbrellas

  const mastInst = new THREE.InstancedMesh(mastGeo, mastMat, umbrellaPositions.length);
  const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, umbrellaPositions.length);
  canopyInst.castShadow = !isSoftwareGl;
  canopyInst.receiveShadow = true;

  umbrellaPositions.forEach(([ux, uz], i) => {
    dummy.position.set(ux, 0.34 + 1.5, uz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    mastInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(ux, 0.34 + 3.0, uz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    canopyInst.setMatrixAt(i, dummy.matrix);
  });
  mastInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  mastInst.computeBoundingSphere();
  canopyInst.computeBoundingSphere();
  nabawi.add(mastInst, canopyInst);

  // Subtle decorative piazza courtyard lanterns
  const lanternPoleGeo = new THREE.CylinderGeometry(0.06, 0.09, 2.2, 6);
  const lanternBulbGeo = new THREE.SphereGeometry(0.22, 8, 8);
  const lanternSpots: Array<[number, number]> = [
    [-18.8, -15.8], [0, -15.8], [18.8, -15.8],
    [-18.8, 0], [18.8, 0],
    [-18.8, 15.8], [0, 15.8], [18.8, 15.8],
  ];
  lanternSpots.forEach(([lx, lz]) => {
    const pole = new THREE.Mesh(lanternPoleGeo, mastMat);
    pole.position.set(lx, 0.34 + 1.1, lz);
    const bulb = new THREE.Mesh(lanternBulbGeo, lampGlowMat);
    bulb.position.set(lx, 0.34 + 2.32, lz);
    nabawi.add(pole, bulb);
  });

  // =========================================================================
  // 3. JANNAT AL-BAQI (East-Southeast, Respectful Unornamented Enclosure)
  // =========================================================================
  const baqi = new THREE.Group();
  baqi.name = 'jannat-al-baqi';
  baqi.position.set(30.5, 0, 3.2);
  scene.add(baqi);

  const baqiSand = new THREE.Mesh(
    new THREE.BoxGeometry(15.5, 0.16, 13.0),
    new THREE.MeshStandardMaterial({ map: sandFloorTex, color: 0xd8c7ab, roughness: 0.96 })
  );
  baqiSand.position.y = 0.08;
  baqiSand.receiveShadow = true;
  baqi.add(baqiSand);

  // Dignified low perimeter walls
  const baqiWallH = 1.05;
  const bwN = new THREE.Mesh(new THREE.BoxGeometry(16.0, baqiWallH, 0.45), creamStoneMat);
  bwN.position.set(0, baqiWallH / 2, -6.5);
  const bwS = bwN.clone();
  bwS.position.z = 6.5;
  const bwE = new THREE.Mesh(new THREE.BoxGeometry(0.45, baqiWallH, 13.45), creamStoneMat);
  bwE.position.set(8.0, baqiWallH / 2, 0);
  const bwW1 = new THREE.Mesh(new THREE.BoxGeometry(0.45, baqiWallH, 5.2), creamStoneMat);
  bwW1.position.set(-8.0, baqiWallH / 2, -3.9);
  const bwW2 = bwW1.clone();
  bwW2.position.z = 3.9;
  baqi.add(bwN, bwS, bwE, bwW1, bwW2);

  // Quiet stone walkway cross inside Jannat al-Baqi
  const bPathA = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.04, 1.3), piazzaMat);
  bPathA.position.y = 0.18;
  const bPathB = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.04, 12.2), piazzaMat);
  bPathB.position.y = 0.18;
  baqi.add(bPathA, bPathB);

  // Respectful minimalist flat natural stones (no mausoleums or ornate domes)
  const stoneGeo = new THREE.BoxGeometry(0.28, 0.18, 0.18);
  const baqiStoneMat = new THREE.MeshStandardMaterial({ color: 0x9b8c76, roughness: 0.94 });
  const baqiRng = createRng(632);
  const baqiMarkers = new THREE.InstancedMesh(stoneGeo, baqiStoneMat, 88);
  let mIdx = 0;
  for (let row = 0; row < 4; row++) {
    const qx = row < 2 ? -3.8 : 3.8;
    const qz = row % 2 === 0 ? -3.2 : 3.2;
    for (let i = 0; i < 22; i++) {
      const gx = qx + ((i % 6) - 2.5) * 0.92 + (baqiRng() - 0.5) * 0.15;
      const gz = qz + (Math.floor(i / 6) - 1.5) * 0.95 + (baqiRng() - 0.5) * 0.15;
      dummy.position.set(gx, 0.23, gz);
      dummy.rotation.set(0, (baqiRng() - 0.5) * 0.2, 0);
      dummy.scale.set(0.85 + baqiRng() * 0.3, 0.8 + baqiRng() * 0.4, 0.85 + baqiRng() * 0.3);
      dummy.updateMatrix();
      baqiMarkers.setMatrixAt(mIdx++, dummy.matrix);
    }
  }
  baqiMarkers.instanceMatrix.needsUpdate = true;
  baqiMarkers.computeBoundingSphere();
  baqi.add(baqiMarkers);

  // =========================================================================
  // 4. MASJID QUBA (South — First Mosque Built in Islam)
  // =========================================================================
  const quba = new THREE.Group();
  quba.name = 'masjid-quba';
  quba.position.set(-1.0, 0, 44.5);
  scene.add(quba);

  const qTerrace = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.26, 13.6), piazzaMat);
  qTerrace.position.y = 0.13;
  qTerrace.receiveShadow = true;
  quba.add(qTerrace);

  const qHall = new THREE.Mesh(new THREE.BoxGeometry(10.8, 2.8, 8.6), whiteDomeMat);
  qHall.position.y = 0.26 + 1.4;
  qHall.castShadow = !isSoftwareGl;
  qHall.receiveShadow = true;
  quba.add(qHall);

  const qTrim = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.2, 8.9), goldMat);
  qTrim.position.y = 3.12;
  quba.add(qTrim);

  // Classic 6 crisp white domes of Masjid Quba
  const qDomeCoords: Array<[number, number, number]> = [
    [-2.4, -1.6, 1.35],
    [0, -1.6, 1.6],
    [2.4, -1.6, 1.35],
    [-2.4, 1.6, 1.35],
    [0, 1.6, 1.6],
    [2.4, 1.6, 1.35],
  ];
  qDomeCoords.forEach(([dx, dz, rad]) => {
    const dMesh = new THREE.Mesh(
      new THREE.SphereGeometry(rad, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      whiteDomeMat
    );
    dMesh.position.set(dx, 3.04, dz);
    dMesh.castShadow = !isSoftwareGl;
    quba.add(dMesh);
    const fin = createCrescentFinial(goldMat, rad * 0.28);
    fin.position.set(dx, 3.04 + rad * 0.96, dz);
    quba.add(fin);
  });

  // 4 signature white minarets on corners of Masjid Quba
  [
    [-5.8, -4.7],
    [5.8, -4.7],
    [-5.8, 4.7],
    [5.8, 4.7],
  ].forEach(([mx, mz]) => {
    const qMin = createMinaret(whiteDomeMat, whiteDomeMat, goldMat, emeraldAccentMat, 0.62, isSoftwareGl);
    qMin.position.set(mx, 0.26, mz);
    quba.add(qMin);
  });

  // =========================================================================
  // 5. MOUNT UHUD (North — Iconic Reddish-Brown Volcanic Ridge)
  // =========================================================================
  const uhud = createMountUhud(isSoftwareGl);
  uhud.name = 'mount-uhud';
  uhud.position.set(4, 0, -57);
  scene.add(uhud);

  // =========================================================================
  // 6. MASJID AL-QIBLATAYN (Northwest — Iconic Twin-Dome Sanctuary)
  // =========================================================================
  const qiblatayn = new THREE.Group();
  qiblatayn.name = 'masjid-al-qiblatayn';
  qiblatayn.position.set(-37, 0, -25);
  qiblatayn.rotation.y = 0.28;
  scene.add(qiblatayn);

  const qtBase = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.28, 9.6), piazzaMat);
  qtBase.position.y = 0.14;
  qtBase.receiveShadow = true;
  qiblatayn.add(qtBase);

  const qtHall = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2.75, 6.4), whiteDomeMat);
  qtHall.position.y = 0.28 + 1.375;
  qtHall.castShadow = !isSoftwareGl;
  qtHall.receiveShadow = true;
  qiblatayn.add(qtHall);

  const qtBand = new THREE.Mesh(new THREE.BoxGeometry(9.45, 0.2, 6.65), emeraldAccentMat);
  qtBand.position.y = 2.95;
  qiblatayn.add(qtBand);

  // Iconic twin domes symbolizing the historic change of Qiblah
  [-2.05, 2.05].forEach((dx, idx) => {
    const r = idx === 0 ? 1.55 : 1.72;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(r, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      whiteDomeMat
    );
    dome.position.set(dx, 3.03, 0);
    dome.castShadow = !isSoftwareGl;
    qiblatayn.add(dome);
    const fin = createCrescentFinial(goldMat, 0.48);
    fin.position.set(dx, 3.03 + r * 0.96, 0);
    qiblatayn.add(fin);
  });

  // Twin slender minarets
  [-5.0, 5.0].forEach((mx) => {
    const m = createMinaret(whiteDomeMat, creamStoneMat, goldMat, emeraldAccentMat, 0.66, isSoftwareGl);
    m.position.set(mx, 0.28, -3.5);
    qiblatayn.add(m);
  });

  // =========================================================================
  // 7. INSTANCED DATE PALM OASES, LOW SANDSTONE CITY CONTEXT & DESERT ROCKS
  // =========================================================================
  const palmSpots: Array<[number, number, number]> = [];
  const pRng = createRng(1445);

  const tryAddPalm = (x: number, z: number, scaleMin: number, scaleMax: number) => {
    // Keep mosque piazzas, Jannat al-Baqi, Quba, Qiblatayn, and main paths open
    if (Math.abs(x) < 22.5 && Math.abs(z) < 19.5) return;
    if (x > 21.5 && x < 40 && z > -5.5 && z < 11.5) return;
    if (Math.hypot(x + 1, z - 44.5) < 10.5) return;
    if (Math.hypot(x + 37, z + 25) < 9.5) return;
    if (z < -42) return; // keep Mount Uhud dramatic base clear
    if (Math.abs(x + 1) < 2.6 && z > 16 && z < 42) return;
    const scale = scaleMin + pRng() * (scaleMax - scaleMin);
    palmSpots.push([x, z, scale]);
  };

  // Lush historic palm groves framing Masjid Quba & south oasis
  for (let i = 0; i < 120; i++) {
    const a = pRng() * Math.PI * 2;
    const rad = 11 + pRng() * 19;
    tryAddPalm(-1 + Math.cos(a) * rad, 44 + Math.sin(a) * rad * 0.72, 0.85, 1.32);
  }
  // Palm orchards east & southeast of Al-Masjid an-Nabawi / Baqi
  for (let i = 0; i < 75; i++) {
    tryAddPalm(24 + pRng() * 28, -28 + pRng() * 22, 0.8, 1.25);
    tryAddPalm(24 + pRng() * 28, 13 + pRng() * 24, 0.8, 1.22);
  }
  // Western oasis pockets near Qiblatayn
  for (let i = 0; i < 65; i++) {
    tryAddPalm(-25 - pRng() * 28, -14 + pRng() * 34, 0.78, 1.18);
  }

  const trunkGeo = new THREE.CylinderGeometry(0.11, 0.22, 3.0, 6);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7b5c3e, roughness: 0.94 });
  const canopyPalmGeo = createPalmCanopyGeometry();
  const canopyPalmMat = new THREE.MeshStandardMaterial({
    color: 0x3f6b3e,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, palmSpots.length);
  const frondInst = new THREE.InstancedMesh(canopyPalmGeo, canopyPalmMat, palmSpots.length);
  const palmTone = new THREE.Color();

  palmSpots.forEach(([px, pz, sc], i) => {
    const py = getTerrainHeight(px, pz);
    const tiltX = (pRng() - 0.5) * 0.14;
    const tiltZ = (pRng() - 0.5) * 0.14;
    const yaw = pRng() * Math.PI * 2;

    dummy.position.set(px, py + 1.42 * sc, pz);
    dummy.rotation.set(tiltX, yaw, tiltZ);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(px + tiltZ * 1.4 * sc, py + 2.86 * sc, pz - tiltX * 1.4 * sc);
    dummy.rotation.set(tiltX * 0.4, yaw, tiltZ * 0.4);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    frondInst.setMatrixAt(i, dummy.matrix);

    palmTone.setHSL(0.28 + (pRng() - 0.5) * 0.04, 0.34, 0.3 + pRng() * 0.09);
    frondInst.setColorAt(i, palmTone);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  frondInst.instanceMatrix.needsUpdate = true;
  if (frondInst.instanceColor) frondInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  frondInst.computeBoundingSphere();
  scene.add(trunkInst, frondInst);

  // Tasteful low-rise warm cream courtyard buildings suggesting Madinah's urban halo
  const bldgSpots: Array<[number, number, number, number, number]> = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2 + (pRng() - 0.5) * 0.08;
    const dist = 32 + pRng() * 14;
    const bx = Math.cos(a) * dist;
    const bz = Math.sin(a) * dist * 0.88;
    // Keep clear view corridors to Baqi, Quba, Qiblatayn, and Mount Uhud
    if (bx > 18 && Math.abs(bz - 3) < 12) continue;
    if (Math.hypot(bx + 1, bz - 44.5) < 14) continue;
    if (Math.hypot(bx + 37, bz + 25) < 14) continue;
    if (bz < -28 && Math.abs(bx) < 28) continue;
    if (Math.abs(bx) < 6 && bz > 14 && bz < 44) continue;
    bldgSpots.push([bx, bz, 2.2 + pRng() * 2.8, 1.5 + pRng() * 1.9, 2.2 + pRng() * 2.8]);
  }
  const bldgGeo = new THREE.BoxGeometry(1, 1, 1);
  const bldgMat = new THREE.MeshStandardMaterial({ color: 0xdccbb0, roughness: 0.88 });
  const bldgInst = new THREE.InstancedMesh(bldgGeo, bldgMat, bldgSpots.length);
  const bColor = new THREE.Color();
  bldgSpots.forEach(([bx, bz, bw, bh, bd], i) => {
    const by = getTerrainHeight(bx, bz);
    dummy.position.set(bx, by + bh / 2, bz);
    dummy.rotation.set(0, (pRng() - 0.5) * 0.25, 0);
    dummy.scale.set(bw, bh, bd);
    dummy.updateMatrix();
    bldgInst.setMatrixAt(i, dummy.matrix);
    bColor.setHex(i % 3 === 0 ? 0xe4d7bf : i % 3 === 1 ? 0xd3be9e : 0xcfb998);
    bldgInst.setColorAt(i, bColor);
  });
  bldgInst.instanceMatrix.needsUpdate = true;
  if (bldgInst.instanceColor) bldgInst.instanceColor.needsUpdate = true;
  bldgInst.computeBoundingSphere();
  scene.add(bldgInst);

  // Subtle desert basalt boulders near outer plain & foothills
  const rockGeo = new THREE.DodecahedronGeometry(0.95, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x70533f, roughness: 0.96 });
  const rockCount = 46;
  const rockInst = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  for (let i = 0; i < rockCount; i++) {
    const a = pRng() * Math.PI * 2;
    const rad = 52 + pRng() * 34;
    const rx = Math.cos(a) * rad;
    const rz = Math.sin(a) * rad;
    const ry = getTerrainHeight(rx, rz);
    const sx = 0.7 + pRng() * 1.4;
    const sy = 0.45 + pRng() * 0.75;
    const sz = 0.7 + pRng() * 1.4;
    dummy.position.set(rx, ry + sy * 0.3, rz);
    dummy.rotation.set(pRng() * 0.5, pRng() * Math.PI, pRng() * 0.5);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    rockInst.setMatrixAt(i, dummy.matrix);
  }
  rockInst.instanceMatrix.needsUpdate = true;
  rockInst.computeBoundingSphere();
  scene.add(rockInst);

  // =========================================================================
  // 8. INTERACTIVE LANDMARK HOTSPOTS (All 7 Requested Sacred Sites)
  // =========================================================================
  const hotspots: StudioHotspot3D[] = [
    {
      id: 'masjid-nabawi',
      label: 'Al-Masjid an-Nabawi',
      position: new THREE.Vector3(-4, 7.6, -4),
      cameraPosition: [-28, 26, 38],
      cameraTarget: [0, 2.5, 1],
    },
    {
      id: 'green-dome',
      label: 'The Green Dome',
      position: new THREE.Vector3(6.9, 12.2, 5.8),
      cameraPosition: [17, 13.5, 19.5],
      cameraTarget: [6.8, 6.2, 5.8],
    },
    {
      id: 'rawdah',
      label: 'Rawdah ash-Sharifah',
      position: new THREE.Vector3(2.4, 5.4, 6.2),
      cameraPosition: [4.5, 12.5, 18.0],
      cameraTarget: [2.8, 4.2, 6.0],
    },
    {
      id: 'jannat-al-baqi',
      label: 'Jannat al-Baqi',
      position: new THREE.Vector3(30.5, 3.2, 3.2),
      cameraPosition: [44, 15.5, 19.5],
      cameraTarget: [30.5, 1.0, 3.2],
    },
    {
      id: 'masjid-quba',
      label: 'Masjid Quba',
      position: new THREE.Vector3(-1.0, 7.2, 44.5),
      cameraPosition: [15, 14.5, 62],
      cameraTarget: [-1.0, 2.2, 44.5],
    },
    {
      id: 'mount-uhud',
      label: 'Mount Uhud',
      position: new THREE.Vector3(6, 15.5, -55),
      cameraPosition: [-14, 19.5, -18],
      cameraTarget: [2, 6.0, -54],
    },
    {
      id: 'masjid-qiblatayn',
      label: 'Masjid al-Qiblatayn',
      position: new THREE.Vector3(-37, 7.4, -25),
      cameraPosition: [-21, 13.0, -10],
      cameraTarget: [-37, 2.5, -25],
    },
  ];

  // Smooth lighting mode switcher (Daylight / Sunset)
  const applyLighting = (mode: MadinahLightingMode) => {
    if (mode === 'sunset') {
      bgColor.setHex(0x885c4f);
      scene.background = bgColor;
      (scene.fog as THREE.FogExp2).color.setHex(0x9b664f);
      (scene.fog as THREE.FogExp2).density = 0.0062;

      sky.uniforms.uTopColor.value.setHex(0x132c3d);
      sky.uniforms.uMidColor.value.setHex(0x4b4a67);
      sky.uniforms.uHorizonColor.value.setHex(0xe5985c);
      sky.uniforms.uSunDir.value.set(-0.76, 0.14, -0.62).normalize();
      sky.uniforms.uSunColor.value.setHex(0xffc07a);

      keyLight.color.setHex(0xffb067);
      keyLight.intensity = 2.05;
      keyLight.position.set(-54, 16, -42);

      hemiLight.color.setHex(0x9b7ea3);
      hemiLight.groundColor.setHex(0x4d3426);
      hemiLight.intensity = 0.68;

      rimLight.color.setHex(0xf2c57c);
      rimLight.intensity = 0.85;

      piazzaGlow.intensity = 42;
      lampGlowMat.emissiveIntensity = 1.8;
      rawdahFloorMat.emissiveIntensity = 0.55;
      renderer.toneMappingExposure = 1.08;
    } else {
      bgColor.setHex(0xdcd3bc);
      scene.background = bgColor;
      (scene.fog as THREE.FogExp2).color.setHex(0xdcd3bc);
      (scene.fog as THREE.FogExp2).density = 0.0052;

      sky.uniforms.uTopColor.value.setHex(0x2e6f9e);
      sky.uniforms.uMidColor.value.setHex(0x7eb2cf);
      sky.uniforms.uHorizonColor.value.setHex(0xe7dec8);
      sky.uniforms.uSunDir.value.set(0.52, 0.56, 0.64).normalize();
      sky.uniforms.uSunColor.value.setHex(0xfff4d4);

      keyLight.color.setHex(0xfff1d6);
      keyLight.intensity = 2.35;
      keyLight.position.set(42, 48, 38);

      hemiLight.color.setHex(0xb8d7e8);
      hemiLight.groundColor.setHex(0xb5956c);
      hemiLight.intensity = 0.92;

      rimLight.color.setHex(0xd9b977);
      rimLight.intensity = 0.65;

      piazzaGlow.intensity = 0.0;
      lampGlowMat.emissiveIntensity = 0.18;
      rawdahFloorMat.emissiveIntensity = 0.25;
      renderer.toneMappingExposure = 1.12;
    }
  };

  applyLighting('daylight');

  return {
    scene,
    camera,
    controls,
    hotspots,
    isContinuous: false,
    update(elapsed) {
      // Gentle, dignified breathing opacity on the Rawdah architectural floor cue
      rawdahGlowMat.opacity = 0.24 + Math.sin(elapsed * 1.4) * 0.1;
    },
    setSceneState(state) {
      const lighting = state.lighting as MadinahLightingMode | undefined;
      if (lighting === 'daylight' || lighting === 'sunset') {
        applyLighting(lighting);
      }
    },
    dispose() {
      disposeEnv();
      controls.dispose();
      disposeObject3D(scene);
    },
  };
}
