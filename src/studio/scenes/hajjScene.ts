import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { StudioHotspot3D, StudioSceneHandle } from '../types';
import {
  addThreePointLighting,
  applyStudioEnvironment,
  createContactShadowPlane,
  createKiswahTexture,
  createMarbleTileTexture,
  disposeObject3D,
} from '../engine/webgl';

export function buildHajjScene(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): StudioSceneHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x031410);
  scene.fog = new THREE.FogExp2(0x031410, 0.011);

  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.2, 220);
  camera.position.set(19, 17, 23);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 6.5;
  controls.maxDistance = 46;
  controls.maxPolarAngle = Math.PI / 2 - 0.06;
  controls.target.set(0, 1.5, 0);

  const disposeEnv = applyStudioEnvironment(renderer, scene);
  addThreePointLighting(scene, {
    keyColor: 0xffe8c2,
    keyIntensity: 2.25,
    keyPos: [18, 28, 16],
    fillSky: 0x98b9b4,
    fillGround: 0x2a251d,
    fillIntensity: 1.0,
    rimColor: 0xd9b86c,
    rimIntensity: 0.9,
    rimPos: [-16, 12, -16],
    shadowBounds: 26,
    isSoftwareGl,
  });

  // Distant surrounding terrain horizon
  const horizon = new THREE.Mesh(
    new THREE.CircleGeometry(140, 64),
    new THREE.MeshStandardMaterial({ color: 0x0c1915, roughness: 0.95 })
  );
  horizon.rotation.x = -Math.PI / 2;
  horizon.position.y = -0.35;
  scene.add(horizon);

  const root = new THREE.Group();
  scene.add(root);

  const matafMarbleTex = createMarbleTileTexture(renderer, 10, 'ivory');
  const kiswahSideTex = createKiswahTexture(renderer, false);
  const kiswahDoorTex = createKiswahTexture(renderer, true);

  const whiteMarbleMat = new THREE.MeshStandardMaterial({
    map: matafMarbleTex,
    roughness: 0.26,
    metalness: 0.08,
  });
  const solidMarbleMat = new THREE.MeshStandardMaterial({
    color: 0xebe6dc,
    roughness: 0.34,
    metalness: 0.06,
  });
  const goldMat = new THREE.MeshPhysicalMaterial({
    color: 0xd6b462,
    roughness: 0.22,
    metalness: 0.94,
  });
  const colonnadeMat = new THREE.MeshStandardMaterial({
    color: 0xe3dccf,
    roughness: 0.72,
    metalness: 0.05,
  });
  const greenLightMat = new THREE.MeshStandardMaterial({
    color: 0x1fbf75,
    emissive: 0x14995b,
    emissiveIntensity: 1.5,
    roughness: 0.25,
  });

  // 1. Gleaming circular Mataf marble plaza
  const mataf = new THREE.Mesh(new THREE.CylinderGeometry(11.6, 11.8, 0.35, 64), whiteMarbleMat);
  mataf.position.y = -0.175;
  mataf.receiveShadow = true;
  root.add(mataf);

  // Subtle concentric marble inlay rings around the Kaaba
  for (const r of [5.2, 7.0, 8.8, 10.6]) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(r - 0.06, r + 0.06, 64),
      new THREE.MeshStandardMaterial({
        color: 0xc2b290,
        roughness: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.015;
    root.add(ring);
  }

  // Soft contact shadow directly under Kaaba
  const kaabaShadow = createContactShadowPlane(4.4, 0.52);
  kaabaShadow.position.y = 0.02;
  root.add(kaabaShadow);

  // 2. Respectful architectural representation of the Noble Kaaba (realistic proportions ~11x12.8x13.1m scaled 0.3)
  const kaabaGroup = new THREE.Group();
  root.add(kaabaGroup);

  // White marble Shadharwan sloped base plinth
  const shadharwan = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.28, 4.15), solidMarbleMat);
  shadharwan.position.y = 0.14;
  shadharwan.castShadow = true;
  shadharwan.receiveShadow = true;
  kaabaGroup.add(shadharwan);

  // Six-material Kiswah cube (door sits on +X face toward Maqam Ibrahim)
  const sideMat = new THREE.MeshStandardMaterial({
    map: kiswahSideTex,
    roughness: 0.86,
    metalness: 0.08,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    map: kiswahDoorTex,
    roughness: 0.84,
    metalness: 0.12,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0xd9d4c9,
    roughness: 0.72,
    metalness: 0.06,
  });

  const kaabaCube = new THREE.Mesh(new THREE.BoxGeometry(3.35, 3.95, 3.75), [
    doorMat, // +X (Multazam / Door face)
    sideMat, // -X
    roofMat, // +Y (roof)
    roofMat, // -Y
    sideMat, // +Z
    sideMat, // -Z (Hijr Isma'il side)
  ]);
  kaabaCube.position.y = 0.28 + 3.95 / 2;
  kaabaCube.castShadow = true;
  kaabaCube.receiveShadow = true;
  kaabaGroup.add(kaabaCube);

  // Roof golden parapet rim & Mizab al-Rahmah (golden rainwater spout facing Hateem)
  const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.12, 3.82), goldMat);
  roofTrim.position.y = 4.26;
  kaabaGroup.add(roofTrim);

  const mizab = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.9), goldMat);
  mizab.position.set(0, 4.18, -2.18);
  kaabaGroup.add(mizab);

  // Black Stone (Hajar al-Aswad) corner silver-framed marker at (+X, +Z) corner
  const blackStone = new THREE.Group();
  blackStone.position.set(1.72, 0.95, 1.92);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 10, 18), new THREE.MeshStandardMaterial({ color: 0xe6e8eb, roughness: 0.2, metalness: 0.95 }));
  frame.rotation.y = Math.PI / 4;
  blackStone.add(frame);
  const stoneCore = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), new THREE.MeshStandardMaterial({ color: 0x181512, roughness: 0.35 }));
  blackStone.add(stoneCore);
  kaabaGroup.add(blackStone);

  // Green alignment line on Mataf floor starting from Black Stone corner
  const startLine = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.03, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x117a53, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
  );
  startLine.position.set(4.1, 0.02, 4.1);
  startLine.rotation.y = -Math.PI / 4;
  root.add(startLine);

  // 3. Hijr Isma'il (Al-Hateem) semi-circular white marble wall on -Z face
  const hateemShape = new THREE.Shape();
  const outerR = 2.65;
  const innerR = 2.25;
  hateemShape.absarc(0, 0, outerR, Math.PI, Math.PI * 2, false);
  hateemShape.absarc(0, 0, innerR, Math.PI * 2, Math.PI, true);
  hateemShape.closePath();
  const hateemGeo = new THREE.ExtrudeGeometry(hateemShape, { depth: 0.65, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
  const hateem = new THREE.Mesh(hateemGeo, solidMarbleMat);
  hateem.rotation.x = Math.PI / 2;
  hateem.position.set(0, 0.65, -2.55);
  hateem.castShadow = true;
  hateem.receiveShadow = true;
  root.add(hateem);

  // 4. Maqam Ibrahim gilded pavilion enclosure (opposite door face +X)
  const maqam = new THREE.Group();
  maqam.position.set(4.4, 0, 0.45);
  const mBase = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.42, 8), solidMarbleMat);
  mBase.position.y = 0.21;
  maqam.add(mBase);
  const mCage = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.85, 16), goldMat);
  mCage.position.y = 0.84;
  maqam.add(mCage);
  const mGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.62, 16),
    new THREE.MeshPhysicalMaterial({ color: 0xe6f2ee, roughness: 0.1, metalness: 0.05, transparent: true, opacity: 0.45 })
  );
  mGlass.position.y = 0.85;
  maqam.add(mGlass);
  const mDome = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), goldMat);
  mDome.position.y = 1.26;
  maqam.add(mDome);
  const mPin = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.4, 8), goldMat);
  mPin.position.y = 1.92;
  maqam.add(mPin);
  root.add(maqam);

  // 5. Subtle counter-clockwise Tawaf direction guide ring (respectful, non-figurative)
  const tawafGuide = new THREE.Group();
  root.add(tawafGuide);
  const guideMat = new THREE.MeshBasicMaterial({
    color: 0xd6b462,
    transparent: true,
    opacity: 0.55,
  });
  const guideRing = new THREE.Mesh(new THREE.TorusGeometry(6.1, 0.045, 8, 72), guideMat);
  guideRing.rotation.x = Math.PI / 2;
  guideRing.position.y = 0.12;
  tawafGuide.add(guideRing);

  const arrowCount = 8;
  const arrowGeo = new THREE.ConeGeometry(0.18, 0.55, 8);
  for (let i = 0; i < arrowCount; i++) {
    const a = (i / arrowCount) * Math.PI * 2;
    const cone = new THREE.Mesh(arrowGeo, guideMat);
    cone.position.set(Math.cos(a) * 6.1, 0.16, Math.sin(a) * 6.1);
    cone.rotation.x = -Math.PI / 2;
    cone.rotation.z = a; // Counter-clockwise tangent direction
    tawafGuide.add(cone);
  }

  // 6. Surrounding curved two-tier Masjid al-Haram colonnade arcade (InstancedMesh)
  const colCount = 24;
  const colGeo = new THREE.BoxGeometry(2.6, 4.6, 2.2);
  const colInst = new THREE.InstancedMesh(colGeo, colonnadeMat, colCount);
  const domeTopGeo = new THREE.SphereGeometry(1.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const domeTopInst = new THREE.InstancedMesh(domeTopGeo, solidMarbleMat, colCount);
  const dummy = new THREE.Object3D();
  let kept = 0;
  for (let i = 0; i < colCount; i++) {
    const a = (i / colCount) * Math.PI * 2;
    // Leave subtle sightline gap on east side leading into Mas'a corridor
    const rx = Math.cos(a) * 12.6;
    const rz = Math.sin(a) * 12.6;
    dummy.position.set(rx, 2.3, rz);
    dummy.rotation.set(0, -a + Math.PI / 2, 0);
    dummy.updateMatrix();
    colInst.setMatrixAt(kept, dummy.matrix);
    dummy.position.set(rx, 4.6, rz);
    dummy.updateMatrix();
    domeTopInst.setMatrixAt(kept, dummy.matrix);
    kept++;
  }
  colInst.computeBoundingSphere();
  domeTopInst.computeBoundingSphere();
  root.add(colInst, domeTopInst);

  // Two slender flanking minarets echoing Haram skyline
  for (const [mx, mz] of [[-12.6, -12.6], [12.6, -12.6]]) {
    const min = new THREE.Group();
    min.position.set(mx, 0, mz);
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.2, 1.5), colonnadeMat);
    b.position.y = 2.1;
    min.add(b);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 9.6, 14), colonnadeMat);
    s.position.y = 9.0;
    min.add(s);
    const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.5, 0.4, 14), goldMat);
    bal.position.y = 11.4;
    min.add(bal);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.8, 12), goldMat);
    cap.position.y = 14.7;
    min.add(cap);
    root.add(min);
  }

  // 7. Safa & Marwa Mas'a Corridor extending alongside the eastern edge
  const masa = new THREE.Group();
  masa.position.set(16.2, 0, 0);
  root.add(masa);

  const masaFloor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.35, 19.5), whiteMarbleMat);
  masaFloor.position.y = -0.175;
  masa.add(masaFloor);

  // Safa (South, +Z) and Marwa (North, -Z) stepped hill markers
  const safaHill = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 0.65, 16), colonnadeMat);
  safaHill.position.set(0, 0.32, 8.2);
  masa.add(safaHill);
  const marwaHill = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 0.65, 16), colonnadeMat);
  marwaHill.position.set(0, 0.32, -8.2);
  masa.add(marwaHill);

  // Green-lit ramal markers at centre of Mas'a
  for (const gz of [-1.8, 1.8]) {
    const marker = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.18, 0.25), greenLightMat);
    marker.position.set(0, 3.1, gz);
    masa.add(marker);
    for (const gx of [-1.95, 1.95]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.1, 8), colonnadeMat);
      post.position.set(gx, 1.55, gz);
      masa.add(post);
    }
  }

  // Subtle warm gold light shining upward onto the Kaaba
  const kaabaLight = new THREE.PointLight(0xffd78a, 24, 18, 1.6);
  kaabaLight.position.set(4.5, 6.2, 4.5);
  scene.add(kaabaLight);

  const hotspots: StudioHotspot3D[] = [
    { id: 'ihram', label: 'Ihram & Miqat', position: new THREE.Vector3(-8.5, 1.8, 8.5), cameraPosition: [-15, 9, 16], cameraTarget: [-2, 1.8, 2] },
    { id: 'kaaba', label: 'The Noble Kaaba', position: new THREE.Vector3(0, 4.8, 0), cameraPosition: [8.5, 6.2, 10.5], cameraTarget: [0, 2.2, 0] },
    { id: 'black-stone', label: 'Hajar al-Aswad & Tawaf', position: new THREE.Vector3(2.2, 1.6, 2.4), cameraPosition: [6.4, 3.6, 6.8], cameraTarget: [1.4, 1.2, 1.4] },
    { id: 'hateem', label: 'Hijr Isma\'il (Hateem)', position: new THREE.Vector3(0, 1.3, -4.7), cameraPosition: [-4.2, 4.8, -8.5], cameraTarget: [0, 1.1, -2.8] },
    { id: 'maqam-ibrahim', label: 'Maqam Ibrahim', position: new THREE.Vector3(4.4, 2.4, 0.45), cameraPosition: [8.2, 3.8, 3.8], cameraTarget: [4.2, 1.2, 0.4] },
    { id: 'safa-marwa', label: 'Safa & Marwa (Sa\'i)', position: new THREE.Vector3(16.2, 2.2, 6.2), cameraPosition: [23, 8.5, 12], cameraTarget: [16.2, 1.2, 0] },
    { id: 'hajj-days', label: 'Mina, Arafat & Days of Hajj', position: new THREE.Vector3(-12.6, 12.2, -12.6), cameraPosition: [-22, 18, 20], cameraTarget: [0, 2, 0] },
  ];

  return {
    scene,
    camera,
    controls,
    hotspots,
    isContinuous: false,
    update(elapsed: number) {
      tawafGuide.rotation.y = elapsed * 0.25; // Counter-clockwise rotation (+Y)
    },
    setSceneState(state: Record<string, unknown>) {
      if (typeof state.showTawafGuide === 'boolean') {
        tawafGuide.visible = state.showTawafGuide;
      }
    },
    dispose() {
      disposeEnv();
      matafMarbleTex.dispose();
      kiswahSideTex.dispose();
      kiswahDoorTex.dispose();
      disposeObject3D(scene);
      controls.dispose();
    },
  };
}
