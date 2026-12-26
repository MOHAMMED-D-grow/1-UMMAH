import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { StudioHotspot3D, StudioSceneHandle } from '../types';
import {
  addThreePointLighting,
  applyStudioEnvironment,
  createContactShadowPlane,
  disposeObject3D,
} from '../engine/webgl';

export type AlAqsaLightingMode = 'golden-hour' | 'twilight';

// Coordinate system (1 unit ≈ 10 meters)
// +Z = South (Qibla toward Makkah) | -Z = North
// +X = East (Kidron Valley / Mount of Olives) | -X = West (Old City)
const ESPLANADE_CORNERS: Array<[number, number]> = [
  [-14.6, -22.5], // NW corner
  [13.8, -22.5],  // NE corner
  [14.2, 22.2],   // SE corner
  [-12.6, 22.2],  // SW corner
];

const PLATFORM_Y = 0.68;

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function finalizeTex(
  canvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer,
  rx = 1,
  ry = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = rx > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = ry > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;
  return tex;
}

// 1. Warm Jerusalem dressed limestone ashlar (with optional Mamluk ablaq courses)
function createJerusalemStoneTexture(
  renderer: THREE.WebGLRenderer,
  rx = 4,
  ry = 2,
  ablaq = false
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  const rand = seededRand(ablaq ? 911 : 404);

  const rows = 8;
  const rowH = h / rows;
  ctx.fillStyle = '#d7cab1';
  ctx.fillRect(0, 0, w, h);

  for (let r = 0; r < rows; r++) {
    const isDarkBand = ablaq && r % 2 === 1;
    const cols = 6;
    const offset = r % 2 === 0 ? 0 : w / (cols * 2);
    for (let col = -1; col <= cols; col++) {
      const x = col * (w / cols) + offset;
      const bw = w / cols;
      const jitter = Math.floor((rand() - 0.5) * 18);
      if (isDarkBand) {
        ctx.fillStyle = `rgb(${182 + jitter}, ${146 + jitter}, ${112 + jitter})`;
      } else {
        ctx.fillStyle = `rgb(${230 + jitter}, ${217 + jitter}, ${192 + jitter})`;
      }
      ctx.fillRect(x + 1, r * rowH + 1, bw - 2, rowH - 2);
      // Subtle limestone mineral fleck
      ctx.fillStyle = 'rgba(130, 112, 85, 0.08)';
      ctx.fillRect(x + rand() * (bw - 12), r * rowH + rand() * (rowH - 4), 10, 3);
    }
    ctx.fillStyle = 'rgba(125, 110, 86, 0.25)';
    ctx.fillRect(0, r * rowH, w, 1.5);
  }
  return finalizeTex(c, renderer, rx, ry);
}

// 2. Flagstone courtyard paving for Al-Sahn & lower esplanade
function createFlagstoneTexture(
  renderer: THREE.WebGLRenderer,
  rx = 8,
  ry = 12,
  warm = true
): THREE.CanvasTexture {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d')!;
  const rand = seededRand(warm ? 202 : 303);

  ctx.fillStyle = warm ? '#d8ccb4' : '#e4dccb';
  ctx.fillRect(0, 0, s, s);
  const rows = 8;
  const step = s / rows;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (step * 0.5);
    for (let col = -1; col <= rows; col++) {
      const v = Math.floor((rand() - 0.5) * 16);
      ctx.fillStyle = warm
        ? `rgb(${224 + v}, ${212 + v}, ${188 + v})`
        : `rgb(${232 + v}, ${225 + v}, ${210 + v})`;
      ctx.fillRect(col * step + off + 1.5, r * step + 1.5, step - 3, step - 3);
    }
  }
  return finalizeTex(c, renderer, rx, ry);
}

// 3. Dome of the Rock octagonal wall texture: book-matched cream marble + blue/turquoise/gold Iznik tilework
function createDomeOfRockWallTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Lower half: veined white/cream marble cladding
  ctx.fillStyle = '#e8e2d5';
  ctx.fillRect(0, h * 0.52, w, h * 0.48);
  const panelCount = 5;
  const pw = w / panelCount;
  for (let i = 0; i < panelCount; i++) {
    const px = i * pw;
    ctx.strokeStyle = 'rgba(135, 128, 114, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(px + 6, h * 0.55, pw - 12, h * 0.42);
    // Subtle chevron veining
    ctx.strokeStyle = 'rgba(155, 148, 134, 0.25)';
    ctx.lineWidth = 2;
    for (let v = 0; v < 4; v++) {
      ctx.beginPath();
      ctx.moveTo(px + 12, h * (0.62 + v * 0.08));
      ctx.quadraticCurveTo(px + pw / 2, h * (0.58 + v * 0.08), px + pw - 12, h * (0.63 + v * 0.08));
      ctx.stroke();
    }
  }

  // Upper half: Ottoman cobalt blue, turquoise & gold ceramic tilework
  const tileGrad = ctx.createLinearGradient(0, 0, 0, h * 0.52);
  tileGrad.addColorStop(0, '#10345e');
  tileGrad.addColorStop(0.55, '#134e74');
  tileGrad.addColorStop(1, '#125a70');
  ctx.fillStyle = tileGrad;
  ctx.fillRect(0, 0, w, h * 0.52);

  // Top gold & deep blue ornamental frieze (respectful abstract rhythmic motif representing inscribed band)
  ctx.fillStyle = '#0c264a';
  ctx.fillRect(0, 14, w, 46);
  ctx.fillStyle = '#d4af52';
  ctx.fillRect(0, 14, w, 4);
  ctx.fillRect(0, 56, w, 4);
  ctx.strokeStyle = '#e6c86e';
  ctx.lineWidth = 2.4;
  for (let x = 10; x < w - 10; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 45);
    ctx.lineTo(x + 6, 26);
    ctx.lineTo(x + 12, 42);
    ctx.lineTo(x + 18, 28);
    ctx.stroke();
  }

  // Five tall blind pointed tile arches with turquoise spandrels & warm gold/emerald windows
  for (let i = 0; i < panelCount; i++) {
    const px = i * pw;
    const cx = px + pw / 2;
    ctx.strokeStyle = '#38b2ac';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px + 10, h * 0.5);
    ctx.lineTo(px + 10, h * 0.25);
    ctx.quadraticCurveTo(px + 10, h * 0.14, cx, h * 0.13);
    ctx.quadraticCurveTo(px + pw - 10, h * 0.14, px + pw - 10, h * 0.25);
    ctx.lineTo(px + pw - 10, h * 0.5);
    ctx.stroke();

    // Inner cobalt niche & subtle diamond geometric rosette
    ctx.fillStyle = '#0c2c52';
    ctx.beginPath();
    ctx.moveTo(px + 18, h * 0.49);
    ctx.lineTo(px + 18, h * 0.26);
    ctx.quadraticCurveTo(px + 18, h * 0.18, cx, h * 0.17);
    ctx.quadraticCurveTo(px + pw - 18, h * 0.18, px + pw - 18, h * 0.26);
    ctx.lineTo(px + pw - 18, h * 0.49);
    ctx.closePath();
    ctx.fill();

    // Gold lattice window grille
    ctx.strokeStyle = 'rgba(218, 184, 96, 0.72)';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 16, h * 0.25, 32, h * 0.16);
    ctx.beginPath();
    ctx.moveTo(cx, h * 0.25);
    ctx.lineTo(cx, h * 0.41);
    ctx.moveTo(cx - 16, h * 0.33);
    ctx.lineTo(cx + 16, h * 0.33);
    ctx.stroke();

    // Subtle rosette medallion above arch
    ctx.fillStyle = '#d4af52';
    ctx.beginPath();
    ctx.arc(cx, h * 0.45, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Horizontal turquoise dividing band
  ctx.fillStyle = '#c8a34b';
  ctx.fillRect(0, h * 0.515, w, 6);

  return finalizeTex(c, renderer, 1, 1);
}

// 4. Dome of the Rock cylindrical drum ceramic mosaic texture
function createDrumTileTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const w = 1024;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#113c64';
  ctx.fillRect(0, 0, w, h);

  // Upper gold ornamental mosaic band
  ctx.fillStyle = '#0a2542';
  ctx.fillRect(0, 12, w, 48);
  ctx.fillStyle = '#d9b555';
  ctx.fillRect(0, 10, w, 5);
  ctx.fillRect(0, 60, w, 5);
  ctx.strokeStyle = '#e7cb73';
  ctx.lineWidth = 3;
  for (let x = 16; x < w - 16; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 48);
    ctx.lineTo(x + 10, 24);
    ctx.lineTo(x + 20, 48);
    ctx.stroke();
  }

  // 16 circular clerestory arches and turquoise medallions around drum
  const count = 16;
  const step = w / count;
  for (let i = 0; i < count; i++) {
    const cx = i * step + step / 2;
    ctx.fillStyle = '#207a8a';
    ctx.beginPath();
    ctx.arc(cx, 138, step * 0.36, Math.PI, 0);
    ctx.lineTo(cx + step * 0.36, 226);
    ctx.lineTo(cx - step * 0.36, 226);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#091f38';
    ctx.beginPath();
    ctx.arc(cx, 142, step * 0.24, Math.PI, 0);
    ctx.lineTo(cx + step * 0.24, 214);
    ctx.lineTo(cx - step * 0.24, 214);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#d8b454';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, 90, 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#c8a34b';
  ctx.fillRect(0, h - 14, w, 14);
  return finalizeTex(c, renderer, 1, 1);
}

// 5. Ribbed silver-grey lead sheet dome texture (Al-Qibli Mosque signature)
function createSilverLeadDomeTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#9ea7ae');
  grad.addColorStop(0.55, '#7e8890');
  grad.addColorStop(1, '#5d666e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Standing vertical lead ribs
  const ribs = 32;
  for (let i = 0; i < ribs; i++) {
    const x = (i / ribs) * w;
    ctx.fillStyle = 'rgba(225, 232, 238, 0.24)';
    ctx.fillRect(x, 0, 2.2, h);
    ctx.fillStyle = 'rgba(42, 48, 54, 0.35)';
    ctx.fillRect(x + 2.2, 0, 1.5, h);
  }
  // Subtle horizontal sheet seams
  ctx.fillStyle = 'rgba(50, 56, 62, 0.25)';
  for (let y = 32; y < h; y += 44) {
    ctx.fillRect(0, y, w, 1.5);
  }
  return finalizeTex(c, renderer, 1, 1);
}

function createArchWallShape(
  width: number,
  height: number,
  archCount: number,
  archWidth: number,
  archHeight: number,
  centralBoost = 0
): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = width / 2;
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, height);
  shape.lineTo(-hw, height);
  shape.closePath();

  const span = width / archCount;
  for (let i = 0; i < archCount; i++) {
    const cx = -hw + span * (i + 0.5);
    const isCenter = archCount % 2 === 1 && i === Math.floor(archCount / 2);
    const aw = archWidth + (isCenter ? centralBoost * 0.65 : 0);
    const ah = archHeight + (isCenter ? centralBoost : 0);
    const ahw = aw / 2;
    const hole = new THREE.Path();
    hole.moveTo(cx - ahw, 0);
    hole.lineTo(cx + ahw, 0);
    hole.lineTo(cx + ahw, ah * 0.58);
    hole.quadraticCurveTo(cx + ahw, ah * 0.9, cx, ah);
    hole.quadraticCurveTo(cx - ahw, ah * 0.9, cx - ahw, ah * 0.58);
    hole.closePath();
    shape.holes.push(hole);
  }
  return shape;
}

function buildFinial(height: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.055, height, 10), mat);
  rod.position.y = height / 2;
  g.add(rod);
  for (const [f, r] of [[0.25, 0.14], [0.55, 0.105], [0.78, 0.075]]) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(r * (height / 1.1), 12, 10), mat);
    orb.position.y = height * f;
    g.add(orb);
  }
  const crescent = new THREE.Mesh(
    new THREE.TorusGeometry(0.2 * (height / 1.1), 0.03 * (height / 1.1), 8, 20, Math.PI * 1.48),
    mat
  );
  crescent.position.y = height + 0.16 * (height / 1.1);
  crescent.rotation.z = Math.PI * 0.76;
  g.add(crescent);
  return g;
}

function buildMawazinArcade(
  archCount: number,
  width: number,
  stairSteps: number,
  stoneMat: THREE.Material,
  stepMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  // Stone staircase descending from PLATFORM_Y down to 0
  const stairDepth = 1.9;
  for (let i = 0; i < stairSteps; i++) {
    const t = i / stairSteps;
    const h = PLATFORM_Y * (1 - t);
    const step = new THREE.Mesh(new THREE.BoxGeometry(width + 0.35, h, stairDepth / stairSteps + 0.04), stepMat);
    step.position.set(0, h / 2 - PLATFORM_Y, (i + 0.5) * (stairDepth / stairSteps));
    step.receiveShadow = true;
    g.add(step);
  }
  // Freestanding arched Mawazin arcade perched on top edge
  const shape = createArchWallShape(width, 2.35, archCount, (width - 0.9) / archCount - 0.28, 1.72);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  const wall = new THREE.Mesh(geo, stoneMat);
  wall.position.set(0, 0, -0.17);
  wall.castShadow = true;
  wall.receiveShadow = true;
  g.add(wall);

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.24, 0.16, 0.46), stoneMat);
  cornice.position.set(0, 2.43, 0);
  g.add(cornice);
  return g;
}

export function buildAlAqsaScene(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): StudioSceneHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xc9b9a3);
  scene.fog = new THREE.FogExp2(0xc9b9a3, 0.0085);

  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.25, 260);
  camera.position.set(27, 17, 29);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 6.5;
  controls.maxDistance = 68;
  controls.maxPolarAngle = Math.PI / 2 - 0.04;
  controls.target.set(0, 2.2, 4.5);

  const disposeEnv = applyStudioEnvironment(renderer, scene);
  const keyLight = addThreePointLighting(scene, {
    keyColor: 0xffe1b0,
    keyIntensity: 2.55,
    keyPos: [30, 26, 20],
    fillSky: 0x8bb6d4,
    fillGround: 0x5c4f3f,
    fillIntensity: 1.05,
    rimColor: 0xf4c97a,
    rimIntensity: 0.75,
    rimPos: [-28, 16, -24],
    shadowBounds: 30,
    isSoftwareGl,
  });

  // Procedural PBR textures
  const stoneTex = createJerusalemStoneTexture(renderer, 5, 2, false);
  const ablaqTex = createJerusalemStoneTexture(renderer, 3, 2, true);
  const lowerCourtyardTex = createFlagstoneTexture(renderer, 9, 14, true);
  const upperSahnTex = createFlagstoneTexture(renderer, 6, 6, false);
  const dorWallTex = createDomeOfRockWallTexture(renderer);
  const dorDrumTex = createDrumTileTexture(renderer);
  const leadDomeTex = createSilverLeadDomeTexture(renderer);

  // Shared materials
  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    roughness: 0.82,
    metalness: 0.02,
  });
  const ablaqMat = new THREE.MeshStandardMaterial({
    map: ablaqTex,
    roughness: 0.78,
    metalness: 0.03,
  });
  const wallStoneMat = new THREE.MeshStandardMaterial({
    color: 0xded2bc,
    map: stoneTex,
    roughness: 0.85,
    metalness: 0.02,
  });
  const lowerPlazaMat = new THREE.MeshStandardMaterial({
    map: lowerCourtyardTex,
    roughness: 0.62,
    metalness: 0.04,
  });
  const upperSahnMat = new THREE.MeshStandardMaterial({
    map: upperSahnTex,
    roughness: 0.56,
    metalness: 0.06,
  });
  const goldDomeMat = new THREE.MeshPhysicalMaterial({
    color: 0xf2bf43,
    roughness: 0.17,
    metalness: 0.94,
    clearcoat: 0.35,
    clearcoatRoughness: 0.18,
    anisotropy: 0.65,
  });
  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9ad49,
    roughness: 0.22,
    metalness: 0.92,
  });
  const silverLeadDomeMat = new THREE.MeshStandardMaterial({
    map: leadDomeTex,
    color: 0x9aa4ac,
    roughness: 0.42,
    metalness: 0.58,
  });
  const leadRoofMat = new THREE.MeshStandardMaterial({
    color: 0x6f7982,
    roughness: 0.58,
    metalness: 0.42,
  });
  const dorWallMat = new THREE.MeshStandardMaterial({
    map: dorWallTex,
    roughness: 0.46,
    metalness: 0.12,
  });
  const dorDrumMat = new THREE.MeshStandardMaterial({
    map: dorDrumTex,
    roughness: 0.44,
    metalness: 0.15,
  });
  const chainDomeMat = new THREE.MeshStandardMaterial({
    color: 0x45758a,
    roughness: 0.4,
    metalness: 0.28,
  });
  const creamMarbleMat = new THREE.MeshStandardMaterial({
    color: 0xece5d8,
    roughness: 0.38,
    metalness: 0.08,
  });
  const darkRecessMat = new THREE.MeshStandardMaterial({
    color: 0x22201b,
    roughness: 0.85,
    metalness: 0.1,
  });
  const glowWindowMat = new THREE.MeshStandardMaterial({
    color: 0xffd785,
    emissive: 0xffb347,
    emissiveIntensity: 0.35,
    roughness: 0.35,
    metalness: 0.1,
  });
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e6b6b,
    roughness: 0.12,
    metalness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.88,
  });

  // 1. Natural Jerusalem terrain (sloping gently east into Kidron Valley & rising toward Mount of Olives)
  const terrainGeo = new THREE.PlaneGeometry(240, 240, 48, 48);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    let y = -1.6;
    if (x > 16) {
      // Kidron Valley dip then Mount of Olives gentle rise
      const dist = x - 16;
      y = -1.6 - Math.sin(Math.min(dist / 22, 1) * Math.PI) * 2.4 + Math.max(0, (dist - 22) * 0.18);
    } else if (x < -17) {
      // Old City gentle western rise
      y = -1.4 + Math.min(4.2, (-x - 17) * 0.055);
    }
    if (z > 24) {
      y -= Math.min(3.4, (z - 24) * 0.08);
    }
    y += Math.sin(x * 0.06) * Math.cos(z * 0.05) * 0.3;
    posAttr.setY(i, y);
  }
  terrainGeo.computeVertexNormals();
  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0xa4967c,
    roughness: 0.96,
    metalness: 0.0,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  scene.add(terrain);

  // Low contextual limestone hillside terraces outside West/North Old City edges (strictly muted architectural context)
  const contextCityMat = new THREE.MeshStandardMaterial({
    color: 0xd0c2a8,
    roughness: 0.9,
    metalness: 0.0,
  });
  const cityInstGeo = new THREE.BoxGeometry(1, 1, 1);
  const citySpots: Array<[number, number, number, number, number]> = [];
  const cityRand = seededRand(88);
  for (let i = 0; i < 65; i++) {
    const side = i < 42 ? 'west' : 'north';
    const x = side === 'west' ? -20 - cityRand() * 26 : -26 + cityRand() * 44;
    const z = side === 'west' ? -30 + cityRand() * 62 : -27 - cityRand() * 24;
    const w = 2.4 + cityRand() * 3.8;
    const d = 2.2 + cityRand() * 3.5;
    const h = 1.2 + cityRand() * 2.1;
    citySpots.push([x, z, w, h, d]);
  }
  const cityMesh = new THREE.InstancedMesh(cityInstGeo, contextCityMat, citySpots.length);
  const dummy = new THREE.Object3D();
  citySpots.forEach(([x, z, w, h, d], idx) => {
    const groundY = x < -17 ? -1.4 + Math.min(4.2, (-x - 17) * 0.055) : -1.5;
    dummy.position.set(x, groundY + h / 2 - 0.3, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(0, (cityRand() - 0.5) * 0.25, 0);
    dummy.updateMatrix();
    cityMesh.setMatrixAt(idx, dummy.matrix);
  });
  cityMesh.computeBoundingSphere();
  scene.add(cityMesh);

  // Subtle ground contact shadow beneath compound
  const contact = createContactShadowPlane(26, 0.35);
  contact.position.set(0, -1.52, 0);
  scene.add(contact);

  const root = new THREE.Group();
  scene.add(root);

  // 2. Trapezoidal Esplanade Base & Dressed Compound Perimeter Walls (entire 144-dunam sacred compound)
  const espShape = new THREE.Shape();
  espShape.moveTo(ESPLANADE_CORNERS[0][0], -ESPLANADE_CORNERS[0][1]);
  for (let i = 1; i < ESPLANADE_CORNERS.length; i++) {
    espShape.lineTo(ESPLANADE_CORNERS[i][0], -ESPLANADE_CORNERS[i][1]);
  }
  espShape.closePath();

  const espGeo = new THREE.ExtrudeGeometry(espShape, { depth: 1.85, bevelEnabled: false });
  espGeo.rotateX(-Math.PI / 2);
  const espPlinth = new THREE.Mesh(espGeo, wallStoneMat);
  espPlinth.position.y = -1.85;
  espPlinth.receiveShadow = true;
  root.add(espPlinth);

  // Lower flagstone courtyard surface offset slightly above plinth
  const floorGeo = new THREE.ShapeGeometry(espShape);
  floorGeo.rotateX(-Math.PI / 2);
  // Normalize UVs smoothly across compound footprint
  const fuv = floorGeo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < fuv.count; i++) {
    fuv.setXY(i, (fuv.getX(i) + 15) / 30, (fuv.getY(i) + 23) / 46);
  }
  const lowerFloor = new THREE.Mesh(floorGeo, lowerPlazaMat);
  lowerFloor.position.y = 0.02;
  lowerFloor.receiveShadow = true;
  root.add(lowerFloor);

  // Perimeter retaining wall segments around all 4 exact compound edges
  const boundaryPoints: THREE.Vector3[] = [];
  for (let i = 0; i < ESPLANADE_CORNERS.length; i++) {
    const [x1, z1] = ESPLANADE_CORNERS[i];
    const [x2, z2] = ESPLANADE_CORNERS[(i + 1) % ESPLANADE_CORNERS.length];
    boundaryPoints.push(new THREE.Vector3(x1, 1.38, z1));

    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);
    const wallH = i === 1 || i === 2 ? 2.4 : 2.1; // slightly higher outer rampart on East/South
    const wallMesh = new THREE.Mesh(new THREE.BoxGeometry(0.65, wallH, len + 0.5), wallStoneMat);
    wallMesh.position.set((x1 + x2) / 2, wallH / 2 - 1.1, (z1 + z2) / 2);
    wallMesh.rotation.y = angle;
    wallMesh.castShadow = true;
    wallMesh.receiveShadow = true;
    root.add(wallMesh);
  }
  boundaryPoints.push(boundaryPoints[0].clone());

  // Toggleable Gold Compound Boundary Line (highlights full Al-Masjid al-Aqsa definition)
  const boundaryGeo = new THREE.BufferGeometry().setFromPoints(boundaryPoints);
  const boundaryMat = new THREE.LineBasicMaterial({
    color: 0xf4c44e,
    transparent: true,
    opacity: 0.9,
  });
  const boundaryLine = new THREE.Line(boundaryGeo, boundaryMat);
  boundaryLine.position.y = 0.35;
  root.add(boundaryLine);

  // Soft golden ribbon strip flush along perimeter top so boundary reads unmistakably on all GPUs
  const boundaryRibbonGroup = new THREE.Group();
  const ribbonMat = new THREE.MeshBasicMaterial({
    color: 0xf4c44e,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < ESPLANADE_CORNERS.length; i++) {
    const [x1, z1] = ESPLANADE_CORNERS[i];
    const [x2, z2] = ESPLANADE_CORNERS[(i + 1) % ESPLANADE_CORNERS.length];
    const len = Math.hypot(x2 - x1, z2 - z1);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, len + 0.2), ribbonMat);
    seg.position.set((x1 + x2) / 2, i === 1 || i === 2 ? 1.34 : 1.04, (z1 + z2) / 2);
    seg.rotation.y = Math.atan2(dxOf(x1, x2), dzOf(z1, z2));
    boundaryRibbonGroup.add(seg);
  }
  root.add(boundaryRibbonGroup);

  function dxOf(a: number, b: number) {
    return b - a;
  }
  function dzOf(a: number, b: number) {
    return b - a;
  }

  // 3. Central Elevated Platform (Upper Sahn) + Mawazin Staircase Arcades
  const sahnW = 14.8;
  const sahnD = 16.6;
  const sahnCenterX = -0.5;
  const sahnCenterZ = -0.3;
  const platform = new THREE.Mesh(new THREE.BoxGeometry(sahnW, PLATFORM_Y, sahnD), stoneMat);
  platform.position.set(sahnCenterX, PLATFORM_Y / 2, sahnCenterZ);
  platform.castShadow = true;
  platform.receiveShadow = true;
  root.add(platform);

  const platformTop = new THREE.Mesh(new THREE.BoxGeometry(sahnW - 0.16, 0.04, sahnD - 0.16), upperSahnMat);
  platformTop.position.set(sahnCenterX, PLATFORM_Y + 0.02, sahnCenterZ);
  platformTop.receiveShadow = true;
  root.add(platformTop);

  // Subtle low parapet edging around platform
  const parapetOffsets: Array<[number, number, number, number]> = [
    [sahnCenterX - 4.7, sahnCenterZ + sahnD / 2, 5.4, 0.24],
    [sahnCenterX + 4.7, sahnCenterZ + sahnD / 2, 5.4, 0.24],
    [sahnCenterX - 4.7, sahnCenterZ - sahnD / 2, 5.4, 0.24],
    [sahnCenterX + 4.7, sahnCenterZ - sahnD / 2, 5.4, 0.24],
  ];
  for (const [px, pz, pw, pd] of parapetOffsets) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.35, pd), stoneMat);
    p.position.set(px, PLATFORM_Y + 0.17, pz);
    root.add(p);
  }

  // Authentic Mawazin Freestanding Arched Staircase Portals on all four sides
  const mawazinConfigs: Array<[number, number, number, number, number]> = [
    [sahnCenterX, sahnCenterZ + sahnD / 2, 0, 4, 3.8],          // South Grand Mawazin (toward Al-Qibli!)
    [sahnCenterX - 4.8, sahnCenterZ + sahnD / 2, 0, 3, 2.7],    // South-West Mawazin
    [sahnCenterX, sahnCenterZ - sahnD / 2, Math.PI, 4, 3.6],    // North Main Mawazin
    [sahnCenterX + sahnW / 2, sahnCenterZ, Math.PI / 2, 4, 3.5],  // East Mawazin (facing Gate of Mercy)
    [sahnCenterX - sahnW / 2, sahnCenterZ + 1.4, -Math.PI / 2, 4, 3.5], // West Main Mawazin
    [sahnCenterX - sahnW / 2, sahnCenterZ - 4.5, -Math.PI / 2, 3, 2.7], // North-West Mawazin
  ];
  for (const [mx, mz, rotY, arches, mw] of mawazinConfigs) {
    const maw = buildMawazinArcade(arches, mw, 5, ablaqMat, stoneMat);
    maw.position.set(mx, PLATFORM_Y, mz);
    maw.rotation.y = rotY;
    root.add(maw);
  }

  // 4. DOME OF THE ROCK (Qubbat al-Sakhrah) — centered on elevated terrace
  const dor = new THREE.Group();
  dor.position.set(-0.5, PLATFORM_Y + 0.04, -0.4);
  root.add(dor);

  const octRadius = 3.25;
  const sideLen = 2 * octRadius * Math.sin(Math.PI / 8); // exact octagonal edge length
  const apothem = octRadius * Math.cos(Math.PI / 8);
  const wallH = 2.08;

  // Low stepped marble podium under octagon
  const octBase = new THREE.Mesh(
    new THREE.CylinderGeometry(octRadius + 0.25, octRadius + 0.35, 0.18, 8),
    creamMarbleMat
  );
  octBase.position.y = 0.09;
  octBase.rotation.y = Math.PI / 8;
  octBase.receiveShadow = true;
  dor.add(octBase);

  // Build 8 distinct octagonal faces for crisp, undistorted Iznik ceramic tilework & corner pilasters
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const face = new THREE.Mesh(new THREE.BoxGeometry(sideLen, wallH, 0.24), dorWallMat);
    face.position.set(Math.sin(angle) * apothem, 0.18 + wallH / 2, Math.cos(angle) * apothem);
    face.rotation.y = angle;
    face.castShadow = true;
    face.receiveShadow = true;
    dor.add(face);

    // Projecting corner cream marble pilaster
    const pAng = angle + Math.PI / 8;
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.24, wallH + 0.12, 0.24), creamMarbleMat);
    pil.position.set(Math.sin(pAng) * (octRadius + 0.03), 0.18 + wallH / 2, Math.cos(pAng) * (octRadius + 0.03));
    pil.rotation.y = pAng;
    dor.add(pil);

    // Subtle upper parapet rim
    const topRim = new THREE.Mesh(new THREE.BoxGeometry(sideLen + 0.08, 0.16, 0.32), creamMarbleMat);
    topRim.position.set(Math.sin(angle) * apothem, 0.18 + wallH + 0.08, Math.cos(angle) * apothem);
    topRim.rotation.y = angle;
    dor.add(topRim);

    // Four cardinal projecting columned entrance porticos (North, South, East, West = even indices)
    if (i % 2 === 0) {
      const porch = new THREE.Group();
      porch.position.set(Math.sin(angle) * (apothem + 0.48), 0.18, Math.cos(angle) * (apothem + 0.48));
      porch.rotation.y = angle;
      const pRoof = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 0.85), leadRoofMat);
      pRoof.position.y = 1.48;
      porch.add(pRoof);
      const pDoor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.25, 0.14), darkRecessMat);
      pDoor.position.set(0, 0.62, -0.34);
      porch.add(pDoor);
      for (const cx of [-0.42, -0.18, 0.18, 0.42]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.38, 8), creamMarbleMat);
        col.position.set(cx, 0.69, 0.3);
        porch.add(col);
      }
      dor.add(porch);
    }
  }

  // Slightly sloped octagonal lead-grey lower roof
  const octRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(1.98, octRadius + 0.08, 0.56, 8),
    leadRoofMat
  );
  octRoof.position.y = 0.18 + wallH + 0.36;
  octRoof.rotation.y = Math.PI / 8;
  octRoof.castShadow = true;
  dor.add(octRoof);

  // Cylindrical cobalt-and-gold tiled drum
  const drumY = 0.18 + wallH + 0.6;
  const dorDrum = new THREE.Mesh(new THREE.CylinderGeometry(1.88, 1.92, 1.62, 32), dorDrumMat);
  dorDrum.position.y = drumY + 0.81;
  dorDrum.castShadow = true;
  dor.add(dorDrum);

  const drumCornice = new THREE.Mesh(new THREE.CylinderGeometry(1.98, 1.94, 0.16, 32), brassMat);
  drumCornice.position.y = drumY + 1.66;
  dor.add(drumCornice);

  // Iconic slightly pointed Golden Dome (authentic LatheGeometry silhouette)
  const goldPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const a = t * (Math.PI / 2);
    // Slightly horseshoe-swelled base + graceful pointed crown
    const r = Math.max(0.01, Math.cos(a) * 1.93 * (1 + 0.06 * Math.sin(t * Math.PI)));
    const y = Math.pow(Math.sin(a), 0.92) * 2.58;
    goldPts.push(new THREE.Vector2(r, y));
  }
  const goldDomeGeo = new THREE.LatheGeometry(goldPts, 48);
  const goldDome = new THREE.Mesh(goldDomeGeo, goldDomeMat);
  goldDome.position.y = drumY + 1.68;
  goldDome.castShadow = true;
  dor.add(goldDome);

  // Slender golden finial (alam) + upright crescent
  const dorFinial = buildFinial(1.15, brassMat);
  dorFinial.position.y = drumY + 4.24;
  dor.add(dorFinial);

  // 5. DOME OF THE CHAIN (Qubbat al-Silsilah) — directly east of Dome of the Rock
  const chain = new THREE.Group();
  chain.position.set(4.15, PLATFORM_Y + 0.04, -0.4);
  root.add(chain);

  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.28, 0.12, 11), creamMarbleMat);
  cBase.position.y = 0.06;
  chain.add(cBase);

  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 1.25, 8), creamMarbleMat);
    col.position.set(Math.sin(a) * 1.08, 0.72, Math.cos(a) * 1.08);
    chain.add(col);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 1.5, 8), creamMarbleMat);
    col.position.set(Math.sin(a) * 0.56, 0.85, Math.cos(a) * 0.56);
    chain.add(col);
  }
  const cRing = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.28, 11), dorDrumMat);
  cRing.position.y = 1.48;
  chain.add(cRing);
  const cDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.65, 0.52, 12), dorDrumMat);
  cDrum.position.y = 1.88;
  chain.add(cDrum);
  const cDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    chainDomeMat
  );
  cDome.position.y = 2.12;
  cDome.castShadow = true;
  chain.add(cDome);
  const cFinial = buildFinial(0.45, brassMat);
  cFinial.position.y = 2.74;
  chain.add(cFinial);

  // Small authentic terrace domes (Qubbat al-Mi'raj, Qubbat al-Nabi, Qubbat al-Nahawiyya)
  const minorDomes: Array<[number, number, number]> = [
    [-4.6, -2.5, 0.56], // Qubbat al-Mi'raj (NW of Dome of the Rock)
    [-3.7, 1.8, 0.42],  // Qubbat al-Nabi (SW terrace pavilion — architectural landmark only)
    [-6.1, 6.2, 0.62],  // Qubbat al-Nahawiyya (SW corner of upper platform)
    [3.1, 6.5, 0.46],   // Qubbat Yusuf (SE edge of platform)
  ];
  for (const [dx, dz, rad] of minorDomes) {
    const md = new THREE.Group();
    md.position.set(dx, PLATFORM_Y + 0.04, dz);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(rad * 1.15, rad * 1.18, rad * 2.1, 8), stoneMat);
    body.position.y = rad * 1.05;
    body.castShadow = true;
    md.add(body);
    const top = new THREE.Mesh(
      new THREE.SphereGeometry(rad * 0.96, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      silverLeadDomeMat
    );
    top.position.y = rad * 2.1;
    top.castShadow = true;
    md.add(top);
    root.add(md);
  }

  // 6. AL-QIBLI MOSQUE (Al-Jami' al-Aqsa) — Southern Wall, Silver-Grey Ribbed Lead Dome!
  const qibli = new THREE.Group();
  qibli.position.set(0.0, 0.02, 17.1);
  root.add(qibli);

  // Lower 7-aisle flat-roofed prayer hall (spans roughly z=12.6 to z=21.6)
  const hallMain = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.55, 8.9), stoneMat);
  hallMain.position.y = 1.275;
  hallMain.castShadow = true;
  hallMain.receiveShadow = true;
  qibli.add(hallMain);

  // Flat lead-grey roof over side aisles
  const sideRoof = new THREE.Mesh(new THREE.BoxGeometry(11.75, 0.14, 9.0), leadRoofMat);
  sideRoof.position.y = 2.6;
  qibli.add(sideRoof);

  // Raised central clerestory nave
  const nave = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.45, 8.75), stoneMat);
  nave.position.y = 3.3;
  nave.castShadow = true;
  qibli.add(nave);

  // Pitched lead gable roof over central nave
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-1.72, 0);
  gableShape.lineTo(1.72, 0);
  gableShape.lineTo(0, 0.62);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 8.85, bevelEnabled: false });
  gableGeo.translate(0, 0, -4.425);
  const gableRoof = new THREE.Mesh(gableGeo, leadRoofMat);
  gableRoof.position.y = 4.02;
  gableRoof.castShadow = true;
  qibli.add(gableRoof);

  // Clerestory arched windows along both sides of the central nave (InstancedMesh)
  const qWinGeo = new THREE.BoxGeometry(0.12, 0.56, 0.32);
  const qWinInst = new THREE.InstancedMesh(qWinGeo, glowWindowMat, 18);
  let wIdx = 0;
  for (let i = 0; i < 9; i++) {
    const wz = -3.6 + i * 0.88;
    for (const side of [-1, 1]) {
      dummy.position.set(side * 1.62, 3.32, wz);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      qWinInst.setMatrixAt(wIdx++, dummy.matrix);
    }
  }
  qWinInst.computeBoundingSphere();
  qibli.add(qWinInst);

  // Signature 7-Arch Northern Portico Facade (facing the Dome of the Rock & Al-Kas!)
  const porticoShape = createArchWallShape(11.6, 3.45, 7, 1.05, 2.25, 0.42);
  const porticoGeo = new THREE.ExtrudeGeometry(porticoShape, {
    depth: 0.52,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  const portico = new THREE.Mesh(porticoGeo, ablaqMat);
  portico.position.set(0, 0, -4.92);
  portico.castShadow = true;
  portico.receiveShadow = true;
  qibli.add(portico);

  // Dark arched interior shadow behind portico bays
  const porchBack = new THREE.Mesh(new THREE.BoxGeometry(11.2, 2.4, 0.2), darkRecessMat);
  porchBack.position.set(0, 1.2, -4.48);
  qibli.add(porchBack);

  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(11.78, 0.18, 0.85), stoneMat);
  porticoRoof.position.set(0, 3.52, -4.7);
  qibli.add(porticoRoof);

  // Iconic SILVER-GREY RIBBED LEAD DOME over the southern sanctuary end
  const qDrum = new THREE.Mesh(new THREE.CylinderGeometry(1.92, 2.02, 1.45, 24), stoneMat);
  qDrum.position.set(0, 4.35, 2.35);
  qDrum.castShadow = true;
  qibli.add(qDrum);

  // Clerestory windows around Al-Qibli dome drum
  const qdWinInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.52, 0.12), glowWindowMat, 12);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    dummy.position.set(Math.sin(a) * 1.96, 4.35, 2.35 + Math.cos(a) * 1.96);
    dummy.rotation.set(0, a, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    qdWinInst.setMatrixAt(i, dummy.matrix);
  }
  qdWinInst.computeBoundingSphere();
  qibli.add(qdWinInst);

  const silverPts: THREE.Vector2[] = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const a = t * (Math.PI / 2);
    const r = Math.max(0.01, Math.cos(a) * 1.96);
    const y = Math.pow(Math.sin(a), 0.9) * 2.38;
    silverPts.push(new THREE.Vector2(r, y));
  }
  const silverDome = new THREE.Mesh(new THREE.LatheGeometry(silverPts, 40), silverLeadDomeMat);
  silverDome.position.set(0, 5.05, 2.35);
  silverDome.castShadow = true;
  qibli.add(silverDome);

  const qFinial = buildFinial(0.88, brassMat);
  qFinial.position.set(0, 7.42, 2.35);
  qibli.add(qFinial);

  // Adjacent SW wing (Islamic Museum / Women's Mosque historic masonry)
  const swWing = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.15, 3.8), stoneMat);
  swWing.position.set(-8.6, 1.075, 19.7);
  swWing.castShadow = true;
  swWing.receiveShadow = true;
  root.add(swWing);

  // SE Corner: Subterranean Al-Marwani Prayer Hall staircase entrance plaza (surface access indicator)
  const marwaniEntrance = new THREE.Group();
  marwaniEntrance.position.set(8.6, 0.02, 16.5);
  const mFrame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.45, 5.2), stoneMat);
  mFrame.position.y = 0.22;
  marwaniEntrance.add(mFrame);
  const mPit = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.14, 4.3), darkRecessMat);
  mPit.position.y = 0.42;
  marwaniEntrance.add(mPit);
  for (let s = 0; s < 5; s++) {
    const st = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 0.55), creamMarbleMat);
    st.position.set(0, 0.36 - s * 0.06, -1.7 + s * 0.65);
    marwaniEntrance.add(st);
  }
  root.add(marwaniEntrance);

  // 7. AL-KAS ABLUTION FOUNTAIN ("The Cup") centered between Al-Qibli & Southern Mawazin
  const alKas = new THREE.Group();
  alKas.position.set(-0.3, 0.02, 10.35);
  root.add(alKas);

  const kPlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 0.2, 8), creamMarbleMat);
  kPlinth.position.y = 0.1;
  alKas.add(kPlinth);
  const kBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.58, 0.46, 12), creamMarbleMat);
  kBowl.position.y = 0.42;
  kBowl.castShadow = true;
  alKas.add(kBowl);
  const kWater = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.06, 12), waterMat);
  kWater.position.y = 0.64;
  alKas.add(kWater);
  const kSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.48, 8), brassMat);
  kSpout.position.y = 0.85;
  alKas.add(kSpout);
  const rippleMat = new THREE.MeshBasicMaterial({
    color: 0xd0f0ec,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
  });
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.3, 20), rippleMat);
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.y = 0.69;
  alKas.add(ripple);

  // Surrounding circular stone seating stools
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.24, 8), stoneMat);
    stool.position.set(Math.sin(a) * 1.48, 0.12, Math.cos(a) * 1.48);
    alKas.add(stool);
  }

  // 8. FOUR HISTORIC MINARETS (accurate West & North wall placements ONLY)
  function buildMinaret(
    x: number,
    z: number,
    height: number,
    ottomanTop = false
  ): THREE.Group {
    const m = new THREE.Group();
    m.position.set(x, 0.02, z);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.45, 2.2, 1.45), stoneMat);
    base.position.y = 1.1;
    base.castShadow = true;
    m.add(base);
    if (ottomanTop) {
      // Bab al-Asbat Ottoman cylindrical upper shaft & conical lead cap
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, height - 2.2, 16), ablaqMat);
      shaft.position.y = 2.2 + (height - 2.2) / 2;
      shaft.castShadow = true;
      m.add(shaft);
      const balc = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.52, 0.32, 16), stoneMat);
      balc.position.y = height - 1.1;
      m.add(balc);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.9, 16), silverLeadDomeMat);
      cone.position.y = height + 0.95;
      m.add(cone);
    } else {
      // Mamluk square stone shaft & cantilevered balcony
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.12, height - 2.2, 1.12), ablaqMat);
      shaft.position.y = 2.2 + (height - 2.2) / 2;
      shaft.castShadow = true;
      m.add(shaft);
      const balc = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.36, 1.52), stoneMat);
      balc.position.y = height - 0.8;
      m.add(balc);
      const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.2, 0.86), stoneMat);
      lantern.position.y = height + 0.6;
      m.add(lantern);
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.46, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        silverLeadDomeMat
      );
      cap.position.y = height + 1.2;
      m.add(cap);
    }
    return m;
  }

  root.add(buildMinaret(-12.1, 21.1, 7.6, false));  // Al-Fakhriyya (SW)
  root.add(buildMinaret(-13.5, 3.6, 8.8, false));   // Bab al-Silsilah (West)
  root.add(buildMinaret(-14.0, -21.2, 10.6, false)); // Al-Ghawanima (NW — tallest)
  root.add(buildMinaret(8.8, -21.7, 9.2, true));    // Bab al-Asbat (North — Ottoman rebuild)

  // 9. HISTORIC GATES & Western/Northern Riwaq Arcades
  const riwaqArch = createArchWallShape(3.2, 2.55, 2, 1.1, 1.8);
  const riwaqGeo = new THREE.ExtrudeGeometry(riwaqArch, { depth: 0.45, bevelEnabled: false });
  for (let i = -5; i <= 5; i++) {
    // Western riwaq line
    const rw = new THREE.Mesh(riwaqGeo, ablaqMat);
    rw.position.set(-13.2 + (i > 0 ? 0.45 : -0.15), 0.02, i * 3.2);
    rw.rotation.y = Math.PI / 2;
    rw.receiveShadow = true;
    root.add(rw);
  }
  for (let i = -3; i <= 3; i++) {
    // Northern riwaq line
    const rn = new THREE.Mesh(riwaqGeo, stoneMat);
    rn.position.set(i * 3.2, 0.02, -21.5);
    rn.receiveShadow = true;
    root.add(rn);
  }

  // Monumental Bab al-Rahmah / Al-Tawbah (Golden Gate / Gate of Mercy) on the EAST wall
  const goldenGate = new THREE.Group();
  goldenGate.position.set(13.95, 0.02, -5.2);
  const ggBody = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.1, 5.2), stoneMat);
  ggBody.position.y = 1.55;
  ggBody.castShadow = true;
  goldenGate.add(ggBody);
  for (const gz of [-1.25, 1.25]) {
    const ggDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      stoneMat
    );
    ggDome.position.set(0, 3.1, gz);
    goldenGate.add(ggDome);
    const blindArch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.0, 1.45), darkRecessMat);
    blindArch.position.set(1.26, 1.1, gz);
    goldenGate.add(blindArch);
  }
  root.add(goldenGate);

  // Key West & North gate portals (Bab al-Qattanin, Bab al-Silsilah, Bab al-Magharibah, Bab al-Asbat)
  const gateCoords: Array<[number, number, number]> = [
    [-13.85, -3.5, Math.PI / 2], // Bab al-Qattanin
    [-13.5, 5.2, Math.PI / 2],   // Bab al-Silsilah
    [-12.85, 13.6, Math.PI / 2], // Bab al-Magharibah
    [10.8, -22.1, 0],            // Bab al-Asbat
    [2.0, -22.1, 0],             // Bab Hittah
  ];
  for (const [gx, gz, rot] of gateCoords) {
    const gPortal = new THREE.Group();
    gPortal.position.set(gx, 0.02, gz);
    gPortal.rotation.y = rot;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.95, 1.15), ablaqMat);
    frame.position.y = 1.48;
    frame.castShadow = true;
    gPortal.add(frame);
    const opening = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.9, 1.25), darkRecessMat);
    opening.position.y = 0.95;
    gPortal.add(opening);
    root.add(gPortal);
  }

  // 10. Instanced Olive & Cypress Trees framing the lower courtyards (respecting central sightlines!)
  const treeRand = seededRand(515);
  const cypressCoords: Array<[number, number]> = [];
  const oliveCoords: Array<[number, number]> = [];

  // Placed naturally along East lawn, NW lawn, SW lawn, and North garden — keeping central axis open
  const eastSpots: Array<[number, number]> = [
    [10.4, -14.0], [11.2, -9.8], [10.0, -2.2], [11.0, 2.8], [9.6, 6.4], [10.8, 10.4],
    [11.8, -16.8], [8.8, 9.2], [9.2, -11.5], [11.4, 5.5], [10.2, 13.2], [8.4, -18.2],
  ];
  const northSpots: Array<[number, number]> = [
    [-10.2, -13.2], [-8.8, -16.4], [-5.2, -17.8], [-2.0, -15.6], [2.2, -16.5],
    [5.8, -14.2], [-10.8, -9.8], [6.4, -18.2], [-6.8, -12.8],
  ];
  const westSouthSpots: Array<[number, number]> = [
    [-9.8, 1.8], [-10.6, 6.2], [-9.4, 9.8], [-10.4, 13.8], [-7.8, 12.2],
  ];
  const allGarden = [...eastSpots, ...northSpots, ...westSouthSpots];
  allGarden.forEach((pt, idx) => {
    if (idx % 3 === 0) cypressCoords.push(pt);
    else oliveCoords.push(pt);
  });

  // Also sprinkle a few distant olive trees on Mount of Olives slope east of compound
  for (let i = 0; i < 24; i++) {
    oliveCoords.push([22 + treeRand() * 24, -24 + treeRand() * 48]);
  }

  // Trunks + Cypress cones (instanced)
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4734, roughness: 0.94 });
  const cypressMat = new THREE.MeshStandardMaterial({ color: 0x26422c, roughness: 0.88 });
  const oliveMat = new THREE.MeshStandardMaterial({ color: 0x627351, roughness: 0.86 });

  const cTrunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.16, 1.1, 6), trunkMat, cypressCoords.length);
  const cCrownInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.42, 3.3, 8), cypressMat, cypressCoords.length);
  const cTint = new THREE.Color();
  cypressCoords.forEach(([x, z], i) => {
    const s = 0.85 + treeRand() * 0.35;
    dummy.position.set(x, 0.55 * s, z);
    dummy.scale.set(s, s, s);
    dummy.rotation.set(0, treeRand() * Math.PI, 0);
    dummy.updateMatrix();
    cTrunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 2.3 * s, z);
    dummy.scale.set(s, s * (0.9 + treeRand() * 0.25), s);
    dummy.updateMatrix();
    cCrownInst.setMatrixAt(i, dummy.matrix);
    cTint.setHex(0x26422c).offsetHSL(0, 0, (treeRand() - 0.5) * 0.06);
    cCrownInst.setColorAt(i, cTint);
  });
  cTrunkInst.computeBoundingSphere();
  cCrownInst.computeBoundingSphere();
  root.add(cTrunkInst, cCrownInst);

  const oTrunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.18, 0.95, 6), trunkMat, oliveCoords.length);
  const oCrownInst = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.78, 1), oliveMat, oliveCoords.length);
  const oTint = new THREE.Color();
  oliveCoords.forEach(([x, z], i) => {
    const s = 0.82 + treeRand() * 0.38;
    const baseY =
      x > 16
        ? -1.6 - Math.sin(Math.min((x - 16) / 22, 1) * Math.PI) * 2.4 + Math.max(0, (x - 38) * 0.18)
        : 0.02;
    dummy.position.set(x, baseY + 0.45 * s, z);
    dummy.scale.set(s, s, s);
    dummy.rotation.set(0, treeRand() * Math.PI * 2, 0);
    dummy.updateMatrix();
    oTrunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, baseY + 1.25 * s, z);
    dummy.scale.set(s * 1.15, s * 0.72, s * 1.15);
    dummy.updateMatrix();
    oCrownInst.setMatrixAt(i, dummy.matrix);
    oTint.setHex(0x627351).offsetHSL(0, 0, (treeRand() - 0.5) * 0.08);
    oCrownInst.setColorAt(i, oTint);
  });
  oTrunkInst.computeBoundingSphere();
  oCrownInst.computeBoundingSphere();
  root.add(oTrunkInst, oCrownInst);

  // Warm Twilight accent light near Dome of the Rock & Al-Qibli facade
  const twilightLamp = new THREE.PointLight(0xffcf7a, 0, 26, 1.5);
  twilightLamp.position.set(-0.3, 4.5, 9.5);
  scene.add(twilightLamp);

  // 12 Historically & Geographically Accurate Interactive Hotspots
  const hotspots: StudioHotspot3D[] = [
    {
      id: 'compound',
      label: 'Full Compound',
      position: new THREE.Vector3(-6.2, 2.2, 8.2),
      cameraPosition: [28, 22, 30],
      cameraTarget: [0, 1.8, 2],
    },
    {
      id: 'qibli',
      label: 'Al-Qibli Mosque',
      position: new THREE.Vector3(0, 7.6, 19.45),
      cameraPosition: [11, 8.5, 7.5],
      cameraTarget: [0, 3.2, 18.2],
    },
    {
      id: 'dome-of-rock',
      label: 'Dome of the Rock',
      position: new THREE.Vector3(-0.5, 9.2, -0.4),
      cameraPosition: [9.5, 6.2, 9.2],
      cameraTarget: [-0.5, 3.8, -0.4],
    },
    {
      id: 'dome-of-chain',
      label: 'Dome of the Chain',
      position: new THREE.Vector3(4.15, 3.7, -0.4),
      cameraPosition: [9.8, 3.9, 4.4],
      cameraTarget: [3.2, 2.0, -0.4],
    },
    {
      id: 'al-kas',
      label: 'Al-Kas Fountain',
      position: new THREE.Vector3(-0.3, 1.4, 10.35),
      cameraPosition: [4.6, 2.8, 13.8],
      cameraTarget: [-0.3, 0.8, 10.35],
    },
    {
      id: 'mawazin',
      label: 'Mawazin & Terrace',
      position: new THREE.Vector3(-0.5, 3.3, 8.0),
      cameraPosition: [7.2, 3.8, 13.5],
      cameraTarget: [-0.5, 2.0, 7.4],
    },
    {
      id: 'marwani',
      label: 'Al-Marwani Hall',
      position: new THREE.Vector3(8.6, 1.3, 16.5),
      cameraPosition: [14.5, 5.2, 10.8],
      cameraTarget: [8.4, 0.6, 16.8],
    },
    {
      id: 'golden-gate',
      label: 'Bab al-Rahmah',
      position: new THREE.Vector3(14.5, 3.6, -5.2),
      cameraPosition: [23, 6.5, -1.5],
      cameraTarget: [13.5, 2.0, -5.2],
    },
    {
      id: 'west-gates',
      label: 'Historic Gates',
      position: new THREE.Vector3(-13.8, 3.3, -3.5),
      cameraPosition: [-6.5, 5.2, -9.8],
      cameraTarget: [-13.5, 1.6, -3.5],
    },
    {
      id: 'minarets',
      label: 'Four Minarets',
      position: new THREE.Vector3(-14.0, 11.4, -21.2),
      cameraPosition: [-4.5, 10.5, -10.5],
      cameraTarget: [-13.8, 6.2, -20.5],
    },
    {
      id: 'courtyards',
      label: 'Courtyards & Groves',
      position: new THREE.Vector3(10.2, 2.9, -10.2),
      cameraPosition: [18.5, 7.5, -16],
      cameraTarget: [8.2, 1.8, -9.2],
    },
    {
      id: 'qibla-wall',
      label: 'Southern Qibla Wall',
      position: new THREE.Vector3(-5.8, 2.4, 22.0),
      cameraPosition: [-14, 7.5, 29.5],
      cameraTarget: [0, 2.8, 19.5],
    },
  ];

  const applyLighting = (mode: AlAqsaLightingMode) => {
    if (mode === 'twilight') {
      scene.background = new THREE.Color(0x061b20);
      (scene.fog as THREE.FogExp2).color.setHex(0x061b20);
      (scene.fog as THREE.FogExp2).density = 0.011;
      keyLight.color.setHex(0x9bc4e8);
      keyLight.intensity = 1.15;
      glowWindowMat.emissiveIntensity = 1.65;
      twilightLamp.intensity = 28;
    } else {
      scene.background = new THREE.Color(0xc9b9a3);
      (scene.fog as THREE.FogExp2).color.setHex(0xc9b9a3);
      (scene.fog as THREE.FogExp2).density = 0.0085;
      keyLight.color.setHex(0xffe1b0);
      keyLight.intensity = 2.55;
      glowWindowMat.emissiveIntensity = 0.35;
      twilightLamp.intensity = 0;
    }
  };

  return {
    scene,
    camera,
    controls,
    hotspots,
    isContinuous: false,
    update(elapsed: number) {
      const s = 0.8 + ((elapsed * 0.42) % 1) * 1.9;
      ripple.scale.set(s, s, 1);
      rippleMat.opacity = Math.max(0, 0.46 * (1 - ((elapsed * 0.42) % 1)));
    },
    setSceneState(state: Record<string, unknown>) {
      if (state.lighting === 'golden-hour' || state.lighting === 'twilight') {
        applyLighting(state.lighting);
      }
      if (typeof state.showBoundary === 'boolean') {
        boundaryLine.visible = state.showBoundary;
        boundaryRibbonGroup.visible = state.showBoundary;
      }
    },
    dispose() {
      disposeEnv();
      stoneTex.dispose();
      ablaqTex.dispose();
      lowerCourtyardTex.dispose();
      upperSahnTex.dispose();
      dorWallTex.dispose();
      dorDrumTex.dispose();
      leadDomeTex.dispose();
      disposeObject3D(scene);
      controls.dispose();
    },
  };
}
