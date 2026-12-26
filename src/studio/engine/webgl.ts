import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { StudioQuality } from '../types';

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function createStudioRenderer(
  width: number,
  height: number,
  quality: StudioQuality,
  isSoftwareGl: boolean
): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl && quality === 'high',
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const maxDpr = quality === 'eco' ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(isSoftwareGl ? 1 : maxDpr);
  renderer.shadowMap.enabled = !isSoftwareGl && quality === 'high';
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(Math.max(1, width), Math.max(1, height));
  return renderer;
}

export function applyStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene
): () => void {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const rt = pmrem.fromScene(room, 0.04);
  scene.environment = rt.texture;
  room.dispose();
  pmrem.dispose();
  return () => {
    rt.dispose();
    scene.environment = null;
  };
}

export function addThreePointLighting(
  scene: THREE.Scene,
  options?: {
    keyColor?: number;
    keyIntensity?: number;
    keyPos?: [number, number, number];
    fillSky?: number;
    fillGround?: number;
    fillIntensity?: number;
    rimColor?: number;
    rimIntensity?: number;
    rimPos?: [number, number, number];
    shadowBounds?: number;
    isSoftwareGl?: boolean;
    castShadows?: boolean;
  }
): THREE.DirectionalLight {
  const d = options?.shadowBounds ?? 18;
  const key = new THREE.DirectionalLight(
    options?.keyColor ?? 0xffe4b5,
    options?.keyIntensity ?? 2.4
  );
  const kp = options?.keyPos ?? [14, 20, 12];
  key.position.set(kp[0], kp[1], kp[2]);
  if (!options?.isSoftwareGl && options?.castShadows !== false) {
    key.castShadow = true;
    key.shadow.mapSize.width = 1024;
    key.shadow.mapSize.height = 1024;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 70;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
  }
  scene.add(key);

  const hemi = new THREE.HemisphereLight(
    options?.fillSky ?? 0x8fb8b0,
    options?.fillGround ?? 0x1a2621,
    options?.fillIntensity ?? 0.9
  );
  scene.add(hemi);

  const rim = new THREE.DirectionalLight(
    options?.rimColor ?? 0xc6a45c,
    options?.rimIntensity ?? 0.85
  );
  const rp = options?.rimPos ?? [-14, 10, -14];
  rim.position.set(rp[0], rp[1], rp[2]);
  scene.add(rim);

  return key;
}

export function createContactShadowPlane(
  radius: number,
  opacity = 0.45
): THREE.Mesh {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.05,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, `rgba(1, 16, 13, ${opacity})`);
  grad.addColorStop(0.55, `rgba(1, 16, 13, ${opacity * 0.42})`);
  grad.addColorStop(1, 'rgba(1, 16, 13, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.01;
  return mesh;
}

export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material) {
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of list) {
        materials.add(m);
        for (const key of Object.keys(m)) {
          const val = (m as unknown as Record<string, unknown>)[key];
          if (val instanceof THREE.Texture) textures.add(val);
        }
      }
    }
  });

  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
  geometries.forEach((g) => g.dispose());
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = repeatX > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeatY > 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.needsUpdate = true;
  return tex;
}

// 1. Marble courtyard tiles with subtle veining and geometric border
export function createMarbleTileTexture(
  renderer: THREE.WebGLRenderer,
  repeat = 6,
  tone: 'ivory' | 'emerald' | 'sand' = 'ivory'
): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  const palette =
    tone === 'emerald'
      ? { base: '#0a2f26', alt: '#0d3b30', vein: 'rgba(198,164,92,0.16)', grout: '#041813' }
      : tone === 'sand'
      ? { base: '#d9cbb2', alt: '#cebe9f', vein: 'rgba(110,88,58,0.16)', grout: '#9d8a6d' }
      : { base: '#ebe6da', alt: '#e0d9c8', vein: 'rgba(120,115,104,0.14)', grout: '#b8ae99' };

  const tiles = 4;
  const step = size / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? palette.base : palette.alt;
      ctx.fillRect(x * step, y * step, step, step);
      ctx.strokeStyle = palette.vein;
      ctx.lineWidth = 1.6;
      for (let v = 0; v < 3; v++) {
        ctx.beginPath();
        const sy = y * step + ((x * 29 + y * 17 + v * 37) % step);
        ctx.moveTo(x * step, sy);
        ctx.bezierCurveTo(
          x * step + step * 0.3,
          sy + (v % 2 === 0 ? 18 : -16),
          x * step + step * 0.7,
          sy - (v % 2 === 0 ? 14 : -18),
          (x + 1) * step,
          sy + (v - 1) * 8
        );
        ctx.stroke();
      }
      ctx.strokeStyle = palette.grout;
      ctx.lineWidth = 2;
      ctx.strokeRect(x * step, y * step, step, step);
    }
  }
  return finalizeColorTexture(c, renderer, repeat, repeat);
}

// 2. Islamic 8-point star geometric inlay pattern
export function createIslamicGeometricTexture(
  renderer: THREE.WebGLRenderer,
  repeat = 2,
  bg = '#03281f',
  gold = '#c6a45c'
): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;

  const drawStar = (ox: number, oy: number, rOuter: number, rInner: number) => {
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const r = i % 2 === 0 ? rOuter : rInner;
      const a = (i * Math.PI) / 8;
      const x = ox + Math.cos(a) * r;
      const y = oy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  };

  drawStar(cx, cy, 84, 38);
  drawStar(cx, cy, 52, 24);
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  drawStar(0, 0, 56, 26);
  drawStar(size, 0, 56, 26);
  drawStar(0, size, 56, 26);
  drawStar(size, size, 56, 26);
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  return finalizeColorTexture(c, renderer, repeat, repeat);
}

// 3. Respectful Kaaba Kiswah texture (black silk damask + gold Hizam belt)
export function createKiswahTexture(
  renderer: THREE.WebGLRenderer,
  includeDoor = false
): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Rich matte obsidian-silk base
  ctx.fillStyle = '#0c0d0f';
  ctx.fillRect(0, 0, w, h);

  // Subtle woven diagonal damask chevron sheen
  ctx.strokeStyle = 'rgba(38, 40, 44, 0.55)';
  ctx.lineWidth = 1.2;
  for (let y = 0; y < h; y += 24) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 24) {
      const py = y + ((x / 24) % 2 === 0 ? 0 : 12);
      if (x === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.stroke();
  }

  // Upper gold Hizam calligraphic belt band (ornamental abstract geometric frieze)
  const beltY = 122;
  const beltH = 56;
  const grad = ctx.createLinearGradient(0, beltY, w, beltY + beltH);
  grad.addColorStop(0, '#9c7d3c');
  grad.addColorStop(0.5, '#e2c478');
  grad.addColorStop(1, '#9c7d3c');
  ctx.fillStyle = '#18140d';
  ctx.fillRect(0, beltY, w, beltH);
  ctx.fillStyle = grad;
  ctx.fillRect(0, beltY, w, 5);
  ctx.fillRect(0, beltY + beltH - 5, w, 5);

  // Ornamental cartouches representing gold embroidery along the belt
  ctx.strokeStyle = '#d8b96a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const bx = 18 + i * 124;
    ctx.strokeRect(bx, beltY + 11, 102, 34);
    ctx.beginPath();
    for (let s = 0; s < 10; s++) {
      const sx = bx + 10 + s * 8.5;
      const sy = beltY + 28 + Math.sin(s * 1.4 + i) * 7;
      if (s === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }

  // Decorative lower corner medallions
  for (let i = 0; i < 3; i++) {
    const mx = 96 + i * 160;
    const my = 278;
    ctx.beginPath();
    ctx.arc(mx, my, 18, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(205, 173, 98, 0.72)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mx, my, 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Respectful Sitara curtain panel on the door face
  if (includeDoor) {
    const sx = 200;
    const sy = 192;
    const sw = 112;
    const sh = 240;
    ctx.fillStyle = '#14110b';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.strokeStyle = '#e0c072';
    ctx.lineWidth = 5;
    ctx.strokeRect(sx, sy, sw, sh);
    ctx.strokeStyle = '#b99345';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx + 10, sy + 10, sw - 20, sh - 20);
    // Arch outline inside curtain
    ctx.beginPath();
    ctx.moveTo(sx + 22, sy + sh - 18);
    ctx.lineTo(sx + 22, sy + 88);
    ctx.quadraticCurveTo(sx + sw / 2, sy + 28, sx + sw - 22, sy + 88);
    ctx.lineTo(sx + sw - 22, sy + sh - 18);
    ctx.stroke();
    // Stylized geometric brass strips
    for (let y = sy + 110; y < sy + sh - 26; y += 26) {
      ctx.beginPath();
      ctx.moveTo(sx + 34, y);
      ctx.lineTo(sx + sw - 34, y);
      ctx.stroke();
    }
  }

  // Subtle lower marble transition shadow
  const lowGrad = ctx.createLinearGradient(0, h - 55, 0, h);
  lowGrad.addColorStop(0, 'rgba(0,0,0,0)');
  lowGrad.addColorStop(1, 'rgba(20,18,16,0.55)');
  ctx.fillStyle = lowGrad;
  ctx.fillRect(0, h - 55, w, 55);

  return finalizeColorTexture(c, renderer, 1, 1);
}

// 4. Woven emerald & gold prayer rug (Sajjadah) texture
export function createPrayerRugTexture(
  renderer: THREE.WebGLRenderer
): THREE.CanvasTexture {
  const w = 512;
  const h = 768;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#063d2f';
  ctx.fillRect(0, 0, w, h);

  // Subtle textile grain
  for (let y = 0; y < h; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(0, y, w, 1);
  }

  // Outer antique gold borders
  ctx.strokeStyle = '#c6a45c';
  ctx.lineWidth = 10;
  ctx.strokeRect(22, 22, w - 44, h - 44);
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, w - 84, h - 84);

  // Border diamond motif
  ctx.fillStyle = '#c6a45c';
  for (let x = 58; x < w - 58; x += 28) {
    ctx.fillRect(x, 30, 8, 8);
    ctx.fillRect(x, h - 38, 8, 8);
  }
  for (let y = 58; y < h - 58; y += 28) {
    ctx.fillRect(30, y, 8, 8);
    ctx.fillRect(w - 38, y, 8, 8);
  }

  // Pointed Mihrab arch pointing toward top (-Z / Qibla)
  ctx.fillStyle = '#03291f';
  ctx.beginPath();
  ctx.moveTo(86, h - 86);
  ctx.lineTo(86, 290);
  ctx.quadraticCurveTo(86, 155, w / 2, 92);
  ctx.quadraticCurveTo(w - 86, 155, w - 86, 290);
  ctx.lineTo(w - 86, h - 86);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e0c072';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Central hanging lamp medallion inside arch
  ctx.strokeStyle = '#c6a45c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(w / 2, 108);
  ctx.lineTo(w / 2, 210);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w / 2, 240, 26, 0, Math.PI * 2);
  ctx.stroke();

  // Inner subtle geometric star at kneeling/chest area
  ctx.save();
  ctx.translate(w / 2, 470);
  ctx.strokeStyle = 'rgba(198,164,92,0.55)';
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-42, -42, 84, 84);
  }
  ctx.restore();

  return finalizeColorTexture(c, renderer, 1, 1);
}

// 5. Realistic procedural Earth map (accurate simplified lat/lon continent polygons)
const WORLD_POLYGONS: Array<Array<[number, number]>> = [
  // North America
  [[-168,66],[-162,55],[-140,60],[-130,54],[-124,49],[-122,38],[-117,32],[-112,24],[-105,20],[-97,22],[-97,28],[-90,29],[-82,25],[-81,32],[-75,35],[-70,42],[-65,45],[-60,47],[-65,58],[-78,62],[-82,53],[-95,58],[-110,68],[-135,70],[-158,71]],
  // Greenland
  [[-52,60],[-42,60],[-20,70],[-18,81],[-42,83],[-68,78],[-56,67]],
  // South America
  [[-78,9],[-70,11],[-60,8],[-50,0],[-35,-6],[-38,-14],[-42,-23],[-52,-33],[-63,-41],[-68,-54],[-73,-50],[-72,-32],[-71,-18],[-81,-5],[-78,3]],
  // Europe
  [[-9,37],[-9,43],[-2,43],[-4,48],[2,51],[8,54],[10,58],[5,62],[15,69],[28,71],[32,65],[38,68],[60,68],[60,52],[42,46],[28,41],[24,37],[16,40],[12,44],[5,43],[-5,36]],
  // British Isles
  [[-6,50],[2,51],[1,54],[-3,58],[-7,57],[-6,52]],
  // Africa
  [[-17,15],[-13,27],[-6,36],[10,37],[15,32],[25,32],[32,31],[34,25],[39,20],[43,12],[51,11],[48,4],[41,-4],[40,-15],[35,-24],[28,-33],[18,-34],[14,-22],[12,-10],[9,4],[2,6],[-8,5],[-15,10]],
  // Madagascar
  [[44,-25],[47,-25],[50,-14],[49,-12],[44,-18]],
  // Asia (Arabia, Persia, India, SE Asia, China, Siberia)
  [[28,41],[35,36],[36,30],[32,31],[34,25],[43,12],[53,16],[59,22],[56,26],[50,29],[48,30],[52,26],[62,25],[68,24],[72,19],[77,8],[80,10],[82,16],[88,22],[92,22],[96,16],[100,14],[102,4],[104,2],[101,10],[105,12],[109,12],[108,21],[115,22],[122,30],[121,38],[127,36],[129,40],[135,44],[141,54],[144,59],[162,60],[170,66],[160,70],[120,73],[95,74],[70,71],[60,68],[60,52],[42,46]],
  // Japan
  [[130,31],[136,34],[141,38],[145,44],[140,42],[135,36]],
  // Sri Lanka
  [[80,6],[82,7],[81,10],[79.5,8.5]],
  // Indonesia (Sumatra, Java, Borneo, Sulawesi simplified)
  [[95,5],[101,0],[106,-6],[104,-6],[99,-2]],
  [[106,-6],[114,-8],[114,-7],[106,-5.5]],
  [[109,1],[117,6],[119,0],[116,-4],[110,-3]],
  // Australia
  [[114,-22],[122,-17],[132,-12],[142,-11],[150,-22],[153,-28],[149,-37],[140,-38],[130,-32],[115,-34]],
  // New Zealand
  [[167,-46],[172,-42],[174,-36],[178,-37],[173,-43]],
];

export function createEarthTextures(renderer: THREE.WebGLRenderer): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const rc = document.createElement('canvas');
  rc.width = w;
  rc.height = h;
  const rctx = rc.getContext('2d')!;

  // Deep midnight emerald ocean bathymetry
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0, '#0b2a33');
  oceanGrad.addColorStop(0.5, '#07222b');
  oceanGrad.addColorStop(1, '#0a262f');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, w, h);

  rctx.fillStyle = '#383838'; // glossy water
  rctx.fillRect(0, 0, w, h);

  // Subtle lat/lon graticule on ocean
  ctx.strokeStyle = 'rgba(198,164,92,0.12)';
  ctx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 30) {
    const x = ((lon + 180) / 360) * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = ((90 - lat) / 180) * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Draw continents in antique emerald-jade with subtle gold coastlines
  const drawPoly = (target: CanvasRenderingContext2D, poly: Array<[number, number]>) => {
    target.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const x = ((lon + 180) / 360) * w;
      const y = ((90 - lat) / 180) * h;
      if (idx === 0) target.moveTo(x, y);
      else target.lineTo(x, y);
    });
    target.closePath();
  };

  for (const poly of WORLD_POLYGONS) {
    drawPoly(ctx, poly);
    ctx.fillStyle = '#15473a';
    ctx.fill();
    ctx.strokeStyle = '#c6a45c';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    drawPoly(rctx, poly);
    rctx.fillStyle = '#d4d4d4'; // matte land
    rctx.fill();
  }

  const map = finalizeColorTexture(c, renderer, 1, 1);
  const roughnessMap = new THREE.CanvasTexture(rc);
  roughnessMap.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  roughnessMap.needsUpdate = true;
  return { map, roughnessMap };
}

// 6. Realistic deterministic Moon albedo + bump textures
function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createMoonTextures(renderer: THREE.WebGLRenderer): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 1024;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  const bc = document.createElement('canvas');
  bc.width = w;
  bc.height = h;
  const bctx = bc.getContext('2d')!;

  const rand = seededRandom(1448);

  // Highlands base
  ctx.fillStyle = '#b9b6ae';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  // Soft tonal variation patches
  for (let i = 0; i < 420; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 12 + rand() * 52;
    const lum = Math.floor(150 + rand() * 55);
    ctx.fillStyle = `rgba(${lum},${lum - 2},${lum - 6},0.16)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lunar Maria (darker basaltic plains positioned realistically on near side)
  const maria: Array<[number, number, number, number]> = [
    [430, 175, 76, 58], // Mare Imbrium
    [540, 185, 58, 46], // Mare Serenitatis
    [610, 225, 62, 52], // Mare Tranquillitatis
    [350, 240, 72, 66], // Oceanus Procellarum
    [675, 210, 34, 30], // Mare Crisium
    [640, 290, 50, 38], // Mare Fecunditatis
    [475, 295, 54, 42], // Mare Nubium
    [390, 315, 42, 34], // Mare Humorum
  ];
  for (const [mx, my, rx, ry] of maria) {
    const g = ctx.createRadialGradient(mx, my, rx * 0.12, mx, my, Math.max(rx, ry));
    g.addColorStop(0, 'rgba(64, 65, 68, 0.72)');
    g.addColorStop(0.65, 'rgba(78, 79, 82, 0.45)');
    g.addColorStop(1, 'rgba(92, 92, 95, 0)');
    ctx.save();
    ctx.translate(mx, my);
    ctx.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(rx, ry), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    bctx.fillStyle = 'rgba(90,90,90,0.35)';
    bctx.beginPath();
    bctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2);
    bctx.fill();
  }

  // Impact craters (albedo rim + dark floor + bump ring)
  for (let i = 0; i < 240; i++) {
    const x = rand() * w;
    const y = 30 + rand() * (h - 60);
    const r = 2 + Math.pow(rand(), 2.2) * 26;

    // Crater shadow bowl
    ctx.fillStyle = 'rgba(70, 69, 66, 0.34)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // Bright rim
    ctx.strokeStyle = 'rgba(228, 224, 214, 0.42)';
    ctx.lineWidth = Math.max(1, r * 0.16);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();

    // Bump height
    bctx.fillStyle = 'rgba(35,35,35,0.55)';
    bctx.beginPath();
    bctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    bctx.fill();
    bctx.strokeStyle = 'rgba(235,235,235,0.65)';
    bctx.lineWidth = Math.max(1, r * 0.22);
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.stroke();
  }

  const map = finalizeColorTexture(c, renderer, 1, 1);
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  bumpMap.needsUpdate = true;
  return { map, bumpMap };
}

// 7. Instanced starfield for celestial scenes
export function createStarfield(count = 700, radius = 90): THREE.Points {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const rand = seededRandom(777);
  for (let i = 0; i < count; i++) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const r = radius + rand() * 30;
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi);
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const tint = rand();
    colors[i * 3] = tint > 0.7 ? 1 : 0.88;
    colors[i * 3 + 1] = tint > 0.7 ? 0.91 : 0.93;
    colors[i * 3 + 2] = tint > 0.7 ? 0.74 : 1;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.75,
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
}

// 8. Convert real latitude/longitude to 3D sphere point (aligned with equirectangular map)
export function latLonToSphere(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}
