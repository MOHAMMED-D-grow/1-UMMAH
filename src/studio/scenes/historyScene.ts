import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { StudioHotspot3D, StudioSceneHandle } from '../types';
import {
  addThreePointLighting,
  applyStudioEnvironment,
  createContactShadowPlane,
  createIslamicGeometricTexture,
  createMarbleTileTexture,
  disposeObject3D,
} from '../engine/webgl';

export function buildHistoryScene(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): StudioSceneHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x031613);
  scene.fog = new THREE.FogExp2(0x031613, 0.02);

  const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.2, 160);
  camera.position.set(14, 10, 16);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 4.5;
  controls.maxDistance = 28;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.target.set(0, 2.5, 0);

  const disposeEnv = applyStudioEnvironment(renderer, scene);
  addThreePointLighting(scene, {
    keyColor: 0xffdfaa,
    keyIntensity: 2.3,
    keyPos: [10, 18, 12],
    fillSky: 0x67a098,
    fillGround: 0x1e201b,
    fillIntensity: 0.9,
    rimColor: 0xc6a45c,
    rimIntensity: 1.0,
    rimPos: [-12, 9, -10],
    shadowBounds: 16,
    isSoftwareGl,
  });

  const floorTex = createMarbleTileTexture(renderer, 5, 'sand');
  const mosaicTex = createIslamicGeometricTexture(renderer, 2, '#072a22', '#d2ae60');

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xdfd3be, roughness: 0.8, metalness: 0.04 });
  const darkMarbleMat = new THREE.MeshStandardMaterial({ color: 0x102822, roughness: 0.3, metalness: 0.16 });
  const brassMat = new THREE.MeshPhysicalMaterial({ color: 0xd1ad5e, roughness: 0.22, metalness: 0.94 });
  const turquoiseMat = new THREE.MeshStandardMaterial({ color: 0x1b6f6a, roughness: 0.34, metalness: 0.2 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4f3520, roughness: 0.72, metalness: 0.06 });
  const parchmentMat = new THREE.MeshStandardMaterial({ color: 0xefe2c2, roughness: 0.88, metalness: 0.0 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xffd788,
    emissive: 0xffb347,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  // Ground horizon & courtyard pavilion base
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(90, 48),
    new THREE.MeshStandardMaterial({ color: 0x071713, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.35;
  scene.add(ground);

  const root = new THREE.Group();
  scene.add(root);

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 11.2, 0.38, 8), stoneMat);
  plinth.position.y = -0.19;
  plinth.receiveShadow = true;
  root.add(plinth);

  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(9.6, 9.6, 0.06, 8),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.42, metalness: 0.08 })
  );
  floor.position.y = 0.03;
  floor.receiveShadow = true;
  root.add(floor);

  const centerMosaic = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.2, 0.03, 8),
    new THREE.MeshStandardMaterial({
      map: mosaicTex,
      roughness: 0.38,
      metalness: 0.28,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  centerMosaic.position.y = 0.07;
  root.add(centerMosaic);

  // 8 surrounding classical columns supporting turquoise octagonal cornice & open oculus ring
  const colPositions: Array<[number, number]> = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * 7.8;
    const z = Math.sin(a) * 7.8;
    colPositions.push([x, z]);
    const col = new THREE.Group();
    col.position.set(x, 0.06, z);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 0.95), darkMarbleMat);
    base.position.y = 0.22;
    col.add(base);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 5.2, 16), stoneMat);
    shaft.position.y = 3.05;
    shaft.castShadow = true;
    col.add(shaft);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 0.95), brassMat);
    cap.position.y = 5.85;
    col.add(cap);
    root.add(col);
  }

  const corniceRing = new THREE.Mesh(new THREE.TorusGeometry(7.8, 0.42, 12, 8), turquoiseMat);
  corniceRing.rotation.x = Math.PI / 2;
  corniceRing.rotation.z = Math.PI / 8;
  corniceRing.position.y = 6.2;
  root.add(corniceRing);

  const upperRing = new THREE.Mesh(new THREE.TorusGeometry(3.5, 0.22, 10, 24), brassMat);
  upperRing.rotation.x = Math.PI / 2;
  upperRing.position.y = 8.4;
  root.add(upperRing);

  // Curved brass ribs spanning cornice to upper starlight oculus
  for (const [cx, cz] of colPositions) {
    const angle = Math.atan2(cz, cx);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(cx, 6.2, cz),
      new THREE.Vector3(Math.cos(angle) * 6.5, 8.2, Math.sin(angle) * 6.5),
      new THREE.Vector3(Math.cos(angle) * 3.5, 8.4, Math.sin(angle) * 3.5)
    );
    const rib = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.11, 8, false), brassMat);
    root.add(rib);
  }

  // Central Piece: Rotating Brass Armillary Sphere on Dark Marble Plinth (Al-Khwarizmi / Astronomy)
  const armillaryGroup = new THREE.Group();
  root.add(armillaryGroup);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 1.4, 8), darkMarbleMat);
  pedestal.position.y = 0.76;
  pedestal.castShadow = true;
  armillaryGroup.add(pedestal);
  const pCap = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.12, 8), brassMat);
  pCap.position.y = 1.52;
  armillaryGroup.add(pCap);
  const armillaryRings = new THREE.Group();
  armillaryRings.position.y = 2.95;
  for (const [rx, ry, rz, rad] of [
    [0, 0, 0, 1.25],
    [Math.PI / 2, 0.4, 0, 1.12],
    [0.5, 0, Math.PI / 3, 0.98],
    [Math.PI / 2, -0.35, 0.2, 0.85],
  ]) {
    const r = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.045, 10, 48), brassMat);
    r.rotation.set(rx, ry, rz);
    armillaryRings.add(r);
  }
  const earthCore = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), turquoiseMat);
  armillaryRings.add(earthCore);
  armillaryGroup.add(armillaryRings);

  // West Display: Carved Brass Astrolabe on Stand (Mariam al-Ijliya)
  const astro = new THREE.Group();
  astro.position.set(-3.8, 0.06, 1.5);
  astro.rotation.y = 0.55;
  const aStand = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.15, 1.0), darkMarbleMat);
  aStand.position.y = 0.575;
  astro.add(aStand);
  const aDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.08, 32), brassMat);
  aDisk.rotation.x = Math.PI / 2;
  aDisk.position.y = 1.95;
  astro.add(aDisk);
  const aRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.06, 10, 32), brassMat);
  aRing.position.y = 1.95;
  astro.add(aRing);
  const aThr = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 16), brassMat);
  aThr.position.y = 2.86;
  astro.add(aThr);
  root.add(astro);

  // North Iwan: Manuscript Library & Scroll Shelves (Fatima al-Fihri / Al-Qarawiyyin)
  const shelf = new THREE.Group();
  shelf.position.set(0, 0.06, -5.8);
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.4, 0.6), stoneMat);
  backWall.position.y = 2.2;
  backWall.castShadow = true;
  shelf.add(backWall);
  const bookcase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.6, 0.5), woodMat);
  bookcase.position.set(0, 1.9, 0.48);
  shelf.add(bookcase);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 7; col++) {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.62, 0.28),
        (row + col) % 2 === 0 ? turquoiseMat : parchmentMat
      );
      book.position.set(-1.95 + col * 0.65, 1.0 + row * 1.0, 0.66);
      shelf.add(book);
    }
  }
  root.add(shelf);

  // East Display: Optical Chamber Box & Lens Stand (Ibn al-Haytham)
  const optics = new THREE.Group();
  optics.position.set(4.1, 0.06, 1.2);
  optics.rotation.y = -0.5;
  const oBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 1.1), darkMarbleMat);
  oBase.position.y = 0.5;
  optics.add(oBase);
  const oBox = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.72, 0.9), woodMat);
  oBox.position.y = 1.42;
  optics.add(oBox);
  const oLens = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 16), brassMat);
  oLens.rotation.x = Math.PI / 2;
  oLens.position.set(0, 1.42, 0.48);
  optics.add(oLens);
  const oBeam = new THREE.Mesh(
    new THREE.ConeGeometry(0.32, 1.35, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xffdc92, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
  );
  oBeam.rotation.x = Math.PI / 2;
  oBeam.position.set(0, 1.42, 1.15);
  optics.add(oBeam);
  root.add(optics);

  // Suspended central lantern above armillary
  const lamp = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), glowMat);
  lamp.position.y = 6.2;
  root.add(lamp);
  const lampLight = new THREE.PointLight(0xffcb78, 22, 20, 1.6);
  lampLight.position.set(0, 5.8, 0);
  scene.add(lampLight);

  // Contact shadow grounding
  const shadow = createContactShadowPlane(10, 0.48);
  shadow.position.y = -0.32;
  scene.add(shadow);

  const hotspots: StudioHotspot3D[] = [
    { id: 'armillary', label: 'Al-Khwarizmi & Algebra', position: new THREE.Vector3(0, 4.35, 0), cameraPosition: [4.5, 4.3, 4.8], cameraTarget: [0, 2.7, 0] },
    { id: 'astrolabe', label: 'Astrolabe Craft', position: new THREE.Vector3(-3.8, 3.05, 1.5), cameraPosition: [-6.6, 3.4, 5.4], cameraTarget: [-3.8, 1.9, 1.5] },
    { id: 'optics', label: 'Ibn al-Haytham (Optics)', position: new THREE.Vector3(4.1, 2.45, 1.2), cameraPosition: [7.1, 3.4, 5.2], cameraTarget: [4.1, 1.5, 1.2] },
    { id: 'library', label: 'Manuscripts & Waqf', position: new THREE.Vector3(0, 3.4, -5.2), cameraPosition: [2.2, 3.6, 2.2], cameraTarget: [0, 2.3, -5.4] },
    { id: 'medicine', label: 'Ibn Sina (Medicine)', position: new THREE.Vector3(-2.1, 2.3, -5.1), cameraPosition: [-3.5, 3.2, -1.2], cameraTarget: [-1.8, 2.1, -5.2] },
    { id: 'engineering', label: 'Al-Jazari (Engineering)', position: new THREE.Vector3(2.2, 2.3, -5.1), cameraPosition: [4.0, 3.2, -1.2], cameraTarget: [2.0, 2.1, -5.2] },
  ];

  return {
    scene,
    camera,
    controls,
    hotspots,
    isContinuous: false,
    update(elapsed: number) {
      armillaryRings.rotation.y = elapsed * 0.28;
      armillaryRings.rotation.x = Math.sin(elapsed * 0.2) * 0.1;
    },
    dispose() {
      disposeEnv();
      floorTex.dispose();
      mosaicTex.dispose();
      disposeObject3D(scene);
      controls.dispose();
    },
  };
}
