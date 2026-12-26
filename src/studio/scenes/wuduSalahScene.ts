import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { StudioHotspot3D, StudioSceneHandle } from '../types';
import {
  addThreePointLighting,
  applyStudioEnvironment,
  createContactShadowPlane,
  createMarbleTileTexture,
  createPrayerRugTexture,
  disposeObject3D,
} from '../engine/webgl';

export type WuduSalahMode = 'salah' | 'wudu';

interface PosturePose {
  hipsY: number;
  torsoRotX: number;
  headRotX: number;
  headRotY: number;
  lUpperArmX: number;
  lForearmX: number;
  rUpperArmX: number;
  rForearmX: number;
  armInwardZ: number;
  thighRotX: number;
  kneeRotX: number;
  ankleRotX: number;
  indexRaise: number;
  fingerCurl: number;
  handTargetWorldX: number;
  handWorldBlend: number;
}

// Coordinate convention: -Z = Forward (toward Mihrab / Qibla), +X = Figure's Right, +Y = Up
// Right-hand rule around +X: positive X rotation swings local -Y forward toward -Z.
const SALAH_POSES: Record<string, PosturePose> = {
  'salah-qiyam': {
    hipsY: 0.91,
    torsoRotX: 0,
    headRotX: -0.06,
    headRotY: 0,
    lUpperArmX: 0.16,
    lForearmX: 1.32,
    rUpperArmX: 0.22,
    rForearmX: 1.36,
    armInwardZ: 0.24,
    thighRotX: 0,
    kneeRotX: 0,
    ankleRotX: 0,
    indexRaise: 0,
    fingerCurl: 0.12,
    handTargetWorldX: 0,
    handWorldBlend: 0,
  },
  // Salah 2: Ruku (Bowing) — straight forward bow with both palms placed snugly onto the front-top of the knees
  'salah-ruku': {
    hipsY: 0.906,
    torsoRotX: -1.57,
    headRotX: 0.05,
    headRotY: 0,
    lUpperArmX: 0.72,
    lForearmX: 0.25,
    rUpperArmX: 0.72,
    rForearmX: 0.25,
    armInwardZ: 0.19,
    thighRotX: 0.14,
    kneeRotX: -0.14,
    ankleRotX: 0,
    indexRaise: 0,
    fingerCurl: 0.12,
    handTargetWorldX: -1.12,
    handWorldBlend: 1.0,
  },
  // Salah 3: I'tidal (Standing after Ruku) — relaxed, casual resting arms and hands at the sides
  'salah-itidal': {
    hipsY: 0.91,
    torsoRotX: 0,
    headRotX: -0.04,
    headRotY: 0,
    lUpperArmX: -0.03,
    lForearmX: 0.18,
    rUpperArmX: -0.03,
    rForearmX: 0.18,
    armInwardZ: -0.09,
    thighRotX: 0,
    kneeRotX: 0,
    ankleRotX: 0,
    indexRaise: 0,
    fingerCurl: 0.18,
    handTargetWorldX: -1.38,
    handWorldBlend: 1.0,
  },
  // Salah 4: Forward human prostration (Sujud) — knees planted, back bent forward toward Mihrab (-Z), elbows off ground, palms & forehead resting flat on mat
  'salah-sujud': {
    hipsY: 0.53,
    torsoRotX: -2.14,
    headRotX: 0.35,
    headRotY: 0,
    lUpperArmX: 0.89,
    lForearmX: 2.33,
    rUpperArmX: 0.89,
    rForearmX: 2.33,
    armInwardZ: 0.0,
    thighRotX: 0.28,
    kneeRotX: -1.85,
    ankleRotX: 0.0,
    indexRaise: 0,
    fingerCurl: 0.0,
    handTargetWorldX: 0.0,
    handWorldBlend: 1.0,
  },
  // Salah 5: Proper grounded human sitting posture (Iftirash) — thighs forward onto knees on mat, shins folded flat under hips, hands resting flush on thighs with no gap
  'salah-jalsah': {
    hipsY: 0.225,
    torsoRotX: -0.02,
    headRotX: -0.14,
    headRotY: 0,
    lUpperArmX: 0.26,
    lForearmX: 0.44,
    rUpperArmX: 0.26,
    rForearmX: 0.44,
    armInwardZ: 0.22,
    thighRotX: 1.31,
    kneeRotX: -2.86,
    ankleRotX: 0.0,
    indexRaise: 0,
    fingerCurl: 0.1,
    handTargetWorldX: 0,
    handWorldBlend: 0,
  },
  // Salah 6: Tashahhud & Salawat — grounded sitting with hands on thighs and right index finger pointing UPWARD
  'salah-tashahhud': {
    hipsY: 0.225,
    torsoRotX: -0.02,
    headRotX: -0.18,
    headRotY: 0,
    lUpperArmX: 0.26,
    lForearmX: 0.44,
    rUpperArmX: 0.26,
    rForearmX: 0.44,
    armInwardZ: 0.22,
    thighRotX: 1.31,
    kneeRotX: -2.86,
    ankleRotX: 0.0,
    indexRaise: 1.0,
    fingerCurl: 1.0,
    handTargetWorldX: 0,
    handWorldBlend: 0,
  },
  // Salah 7: Taslim — grounded sitting with smooth right & left head turn animation in update()
  'salah-taslim': {
    hipsY: 0.225,
    torsoRotX: -0.02,
    headRotX: -0.05,
    headRotY: 0,
    lUpperArmX: 0.26,
    lForearmX: 0.44,
    rUpperArmX: 0.26,
    rForearmX: 0.44,
    armInwardZ: 0.22,
    thighRotX: 1.31,
    kneeRotX: -2.86,
    ankleRotX: 0.0,
    indexRaise: 0,
    fingerCurl: 0.1,
    handTargetWorldX: 0,
    handWorldBlend: 0,
  },
};

const SALAH_CAMERA_TARGETS: Record<
  string,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  'salah-qiyam': { pos: [0.85, 1.75, 2.55], target: [-1.55, 0.95, 0.15] },
  'salah-ruku': { pos: [1.35, 1.35, 0.8], target: [-1.55, 0.85, -0.05] },
  'salah-itidal': { pos: [0.85, 1.75, 2.55], target: [-1.55, 0.95, 0.15] },
  'salah-sujud': { pos: [1.1, 1.05, 0.75], target: [-1.55, 0.45, -0.2] },
  'salah-jalsah': { pos: [0.65, 0.98, 0.75], target: [-1.55, 0.45, 0.05] },
  // Close-up right-hand angle showing the upward-pointing index finger unmistakably
  'salah-tashahhud': { pos: [-0.82, 0.44, -0.44], target: [-1.43, 0.27, -0.04] },
  // Front 3/4 view framing head & shoulders clearly for Right and Left Taslim turn
  'salah-taslim': { pos: [-0.95, 1.24, -1.52], target: [-1.55, 0.86, 0.25] },
};

const WUDU_CAMERA_TARGETS: Record<
  string,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  'wudu-niyyah': { pos: [4.85, 1.72, 1.85], target: [2.65, 0.98, 0.62] },
  'wudu-hands': { pos: [4.35, 1.32, 0.92], target: [2.65, 0.84, 0.52] },
  'wudu-mouth-nose': { pos: [4.35, 1.66, 1.02], target: [2.65, 1.28, 0.65] },
  'wudu-face': { pos: [4.35, 1.68, 1.02], target: [2.65, 1.32, 0.65] },
  'wudu-arms': { pos: [4.38, 1.38, 0.98], target: [2.65, 0.92, 0.58] },
  'wudu-head': { pos: [4.35, 1.82, 1.08], target: [2.65, 1.44, 0.68] },
  'wudu-feet': { pos: [4.55, 1.02, 1.52], target: [2.65, 0.42, 1.05] },
};

interface WuduJointPose {
  hipsY: number;
  torsoRotX: number;
  headRotX: number;
  headRotY: number;
  lUpperArmX: number;
  lUpperArmZ: number;
  lForearmX: number;
  lHandX: number;
  rUpperArmX: number;
  rUpperArmZ: number;
  rForearmX: number;
  rHandX: number;
  lThighX: number;
  lThighZ: number;
  lKneeX: number;
  lAnkleX: number;
  rThighX: number;
  rThighZ: number;
  rKneeX: number;
  rAnkleX: number;
  fingerCurl: number;
}

function getWuduPose(stepId: string, t: number): WuduJointPose {
  // Standing upright directly in front of the Wudu basin tap facing -Z
  const base: WuduJointPose = {
    hipsY: 0.91,
    torsoRotX: 0,
    headRotX: -0.08,
    headRotY: 0,
    lUpperArmX: -0.02,
    lUpperArmZ: -0.09,
    lForearmX: 0.16,
    lHandX: -1.38,
    rUpperArmX: -0.02,
    rUpperArmZ: 0.09,
    rForearmX: 0.16,
    rHandX: -1.38,
    lThighX: 0,
    lThighZ: 0,
    lKneeX: 0,
    lAnkleX: 0,
    rThighX: 0,
    rThighZ: 0,
    rKneeX: 0,
    rAnkleX: 0,
    fingerCurl: 0.1,
  };

  // Helper: smooth 0->1->0 ease for scooping water directly from basin in front of figure
  const smoothstep = (x: number) => {
    const c = THREE.MathUtils.clamp(x, 0, 1);
    return c * c * (3 - 2 * c);
  };

  switch (stepId) {
    // Wudu 1: Intention (Niyyah) & Bismillah — stand calmly in front of the water with both hands hanging casually downwards
    case 'wudu-niyyah': {
      const breath = Math.sin(t * 1.6);
      return {
        ...base,
        torsoRotX: -0.02 + breath * 0.012,
        headRotX: -0.1 + breath * 0.015,
        lUpperArmX: -0.02,
        lUpperArmZ: -0.09,
        lForearmX: 0.16,
        lHandX: -1.38,
        rUpperArmX: -0.02,
        rUpperArmZ: 0.09,
        rForearmX: 0.16,
        rHandX: -1.38,
        fingerCurl: 0.14,
      };
    }

    // Wudu 2: Wash Hands to Wrists (×3) — bend forearms down so BOTH palms & fingers dip directly into basin water (y=0.775)
    case 'wudu-hands': {
      const cycle = t % 4.8; // 3 washes of 1.3s + 0.9s calm pause
      const active = cycle < 3.9 ? 1 : 0;
      const rubPhase = cycle < 3.9 ? (cycle / 1.3) * Math.PI * 2 : 0;
      const rub = Math.sin(rubPhase) * active;
      const twist = Math.cos(rubPhase) * active;
      const torsoRotX = -0.82;
      const lArmX = 1.54 + rub * 0.05;
      const lForeX = -0.42 - rub * 0.06;
      const rArmX = 1.54 - rub * 0.05;
      const rForeX = -0.42 + rub * 0.06;
      return {
        ...base,
        torsoRotX,
        headRotX: -0.14,
        lUpperArmX: lArmX,
        lUpperArmZ: 0.38 + twist * 0.03,
        lForearmX: lForeX,
        lHandX: -0.18 - (torsoRotX + lArmX + lForeX) + twist * 0.16,
        rUpperArmX: rArmX,
        rUpperArmZ: -0.38 + twist * 0.03,
        rForearmX: rForeX,
        rHandX: -0.18 - (torsoRotX + rArmX + rForeX) - twist * 0.16,
        fingerCurl: 0.16,
      };
    }

    // Wudu 3: Rinse Mouth (×3) — bend hands DOWN into basin water to scoop, then lift BOTH cupped hands to mouth 3 times
    case 'wudu-mouth-nose': {
      const fullCycle = t % 9.8; // 3 reps × 3.0s + 0.8s brief pause
      const phase = fullCycle < 9.0 ? (fullCycle % 3.0) / 3.0 : 0.0;
      let lift = 0;
      if (phase < 0.28) {
        lift = 0; // bend both hands down into basin water to scoop
      } else if (phase < 0.44) {
        lift = smoothstep((phase - 0.28) / 0.16);
      } else if (phase < 0.78) {
        lift = 1; // bring water in both cupped hands right to mouth & rinse
      } else {
        lift = 1 - smoothstep((phase - 0.78) / 0.22);
      }
      const sip = phase >= 0.44 && phase <= 0.78 ? Math.sin(((phase - 0.44) / 0.34) * Math.PI) : 0;
      const torsoRotX = THREE.MathUtils.lerp(-0.82, -0.14, lift);
      const armX = THREE.MathUtils.lerp(1.54, 1.42, lift);
      const foreX = THREE.MathUtils.lerp(-0.42, 1.82 + sip * 0.08, lift);
      const inwardZ = THREE.MathUtils.lerp(0.38, 0.34, lift);
      const worldHandX = THREE.MathUtils.lerp(-0.12, 0.32 + sip * 0.16, lift);
      const handX = worldHandX - (torsoRotX + armX + foreX);
      return {
        ...base,
        torsoRotX,
        headRotX: THREE.MathUtils.lerp(-0.14, -0.22 - sip * 0.06, lift),
        lUpperArmX: armX,
        lUpperArmZ: inwardZ,
        lForearmX: foreX,
        lHandX: handX,
        rUpperArmX: armX,
        rUpperArmZ: -inwardZ,
        rForearmX: foreX,
        rHandX: handX,
        fingerCurl: THREE.MathUtils.lerp(0.28, 0.28, lift),
      };
    }

    // Wudu 4: Wash Entire Face (×3) — bend hands DOWN into basin water to scoop, then sweep from hairline down over cheeks & chin 3 times
    case 'wudu-face': {
      const fullCycle = t % 10.4; // 3 reps × 3.2s + 0.8s pause
      const phase = fullCycle < 9.6 ? (fullCycle % 3.2) / 3.2 : 0.0;
      let lift = 0;
      if (phase < 0.26) {
        lift = 0; // bend both hands down into basin water to scoop
      } else if (phase < 0.42) {
        lift = smoothstep((phase - 0.26) / 0.16);
      } else if (phase < 0.82) {
        lift = 1; // wash entire face from hairline to chin
      } else {
        lift = 1 - smoothstep((phase - 0.82) / 0.18);
      }
      const sweep = phase >= 0.42 && phase <= 0.82 ? (phase - 0.42) / 0.4 : 0;
      const torsoRotX = THREE.MathUtils.lerp(-0.82, -0.14, lift);
      const armX = THREE.MathUtils.lerp(1.54, 1.66 - sweep * 0.42, lift);
      const foreX = THREE.MathUtils.lerp(-0.42, 1.56 + sweep * 0.28, lift);
      const inwardZ = THREE.MathUtils.lerp(
        0.38,
        0.22 - Math.sin(sweep * Math.PI) * 0.09,
        lift
      );
      const worldHandX = THREE.MathUtils.lerp(-0.12, 1.25 - sweep * 0.18, lift);
      const handX = worldHandX - (torsoRotX + armX + foreX);
      return {
        ...base,
        torsoRotX,
        headRotX: THREE.MathUtils.lerp(-0.14, -0.18 + sweep * 0.05, lift),
        lUpperArmX: armX,
        lUpperArmZ: inwardZ,
        lForearmX: foreX,
        lHandX: handX,
        rUpperArmX: armX,
        rUpperArmZ: -inwardZ,
        rForearmX: foreX,
        rHandX: handX,
        fingerCurl: THREE.MathUtils.lerp(0.28, 0.1, lift),
      };
    }

    // Wudu 5: Wash Arms Including Elbows (×3 each) — first LEFT hand alone takes water & washes RIGHT arm to elbow 3 times, then RIGHT hand alone takes water & washes LEFT arm to elbow 3 times
    case 'wudu-arms': {
      const repDuration = 2.6;
      const armDuration = repDuration * 3; // 3 distinct washes per arm
      const total = t % (armDuration * 2);
      const isRightArm = total < armDuration;
      const p = (total % repDuration) / repDuration;
      const torsoRotX = -0.78;

      // Held arm raised clearly over the basin (wrist ~0.97, elbow ~1.00)
      const targetArmX = 1.18;
      const targetForeX = 1.08;
      const targetInwardZ = 0.28;
      const targetHandX = -0.05 - (torsoRotX + targetArmX + targetForeX);

      // Washing hand alone: dip down into basin water (Pose A) -> lift to wrist (Pose B) -> sweep to elbow (Pose C) -> return to water
      let wArmX: number;
      let wForeX: number;
      let wInwardZ: number;
      let wWorldHandX: number;
      let curl: number;

      if (p < 0.28) {
        // Pose A: single hand dips DOWN into the basin water (y ~0.775)
        wArmX = 1.48;
        wForeX = -0.44;
        wInwardZ = 0.39;
        wWorldHandX = -0.2;
        curl = 0.28;
      } else if (p < 0.44) {
        // Lift from basin water up onto the held wrist/hand
        const k = smoothstep((p - 0.28) / 0.16);
        wArmX = THREE.MathUtils.lerp(1.48, 1.72, k);
        wForeX = THREE.MathUtils.lerp(-0.44, 0.05, k);
        wInwardZ = THREE.MathUtils.lerp(0.39, 0.58, k);
        wWorldHandX = THREE.MathUtils.lerp(-0.2, 0.05, k);
        curl = THREE.MathUtils.lerp(0.28, 0.16, k);
      } else if (p < 0.8) {
        // Sweep cleanly along the forearm all the way up to and over the elbow
        const k = smoothstep((p - 0.44) / 0.36);
        wArmX = THREE.MathUtils.lerp(1.72, 1.94, k);
        wForeX = THREE.MathUtils.lerp(0.05, -1.55, k);
        wInwardZ = THREE.MathUtils.lerp(0.58, 0.76, k);
        wWorldHandX = THREE.MathUtils.lerp(0.05, 0.12, k);
        curl = 0.14;
      } else {
        // Lower hand back down toward the basin water for the next repetition
        const k = smoothstep((p - 0.8) / 0.2);
        wArmX = THREE.MathUtils.lerp(1.94, 1.48, k);
        wForeX = THREE.MathUtils.lerp(-1.55, -0.44, k);
        wInwardZ = THREE.MathUtils.lerp(0.76, 0.39, k);
        wWorldHandX = THREE.MathUtils.lerp(0.12, -0.2, k);
        curl = THREE.MathUtils.lerp(0.14, 0.28, k);
      }
      const wHandX = wWorldHandX - (torsoRotX + wArmX + wForeX);

      if (isRightArm) {
        return {
          ...base,
          torsoRotX,
          headRotX: -0.16,
          headRotY: -0.14,
          // Right arm held steady above the basin
          rUpperArmX: targetArmX,
          rUpperArmZ: -targetInwardZ,
          rForearmX: targetForeX,
          rHandX: targetHandX,
          // Left hand alone takes water and washes right arm up to elbow (3 times)
          lUpperArmX: wArmX,
          lUpperArmZ: wInwardZ,
          lForearmX: wForeX,
          lHandX: wHandX,
          fingerCurl: curl,
        };
      }
      return {
        ...base,
        torsoRotX,
        headRotX: -0.16,
        headRotY: 0.14,
        // Left arm held steady above the basin
        lUpperArmX: targetArmX,
        lUpperArmZ: targetInwardZ,
        lForearmX: targetForeX,
        lHandX: targetHandX,
        // Right hand alone takes water and washes left arm up to elbow (3 times)
        rUpperArmX: wArmX,
        rUpperArmZ: -wInwardZ,
        rForearmX: wForeX,
        rHandX: wHandX,
        fingerCurl: curl,
      };
    }

    // Wudu 6: Bend Both Hands Down into Water to Wet Them, Then Wipe Head (Masah) & Ears Properly
    case 'wudu-head': {
      const phase = (t % 6.2) / 6.2;
      if (phase < 0.24) {
        // Bend both cupped hands down into the basin water surface to wet them
        const torsoRotX = -0.82;
        const armX = 1.54;
        const foreX = -0.42;
        return {
          ...base,
          torsoRotX,
          headRotX: -0.14,
          lUpperArmX: armX,
          lUpperArmZ: 0.38,
          lForearmX: foreX,
          lHandX: -0.12 - (torsoRotX + armX + foreX),
          rUpperArmX: armX,
          rUpperArmZ: -0.38,
          rForearmX: foreX,
          rHandX: -0.12 - (torsoRotX + armX + foreX),
          fingerCurl: 0.26,
        };
      }
      if (phase < 0.68) {
        // Smooth transition from basin water -> front hairline -> crown -> back of head -> return
        const p = (phase - 0.24) / 0.44;
        const blendIn = smoothstep(p / 0.2);
        const sweep = p < 0.2 ? 0 : p < 0.65 ? (p - 0.2) / 0.45 : 1 - (p - 0.65) / 0.35;
        const torsoRotX = THREE.MathUtils.lerp(-0.82, -0.14, blendIn);
        const armX = THREE.MathUtils.lerp(1.54, 1.98 + sweep * 0.44, blendIn);
        const foreX = THREE.MathUtils.lerp(-0.42, 1.48 - sweep * 0.38, blendIn);
        const inwardZ = THREE.MathUtils.lerp(0.38, 0.18, blendIn);
        const worldHandX = THREE.MathUtils.lerp(-0.12, 0.85 - sweep * 1.4, blendIn);
        const handX = worldHandX - (torsoRotX + armX + foreX);
        return {
          ...base,
          torsoRotX,
          headRotX: -0.12 - Math.sin(sweep * Math.PI) * 0.08,
          lUpperArmX: armX,
          lUpperArmZ: inwardZ,
          lForearmX: foreX,
          lHandX: handX,
          rUpperArmX: armX,
          rUpperArmZ: -inwardZ,
          rForearmX: foreX,
          rHandX: handX,
          fingerCurl: 0.06,
        };
      }
      // Gently wipe inner folds and backs of both ears
      const ep = (phase - 0.68) / 0.32;
      const rub = Math.sin(ep * Math.PI * 4) * 0.05;
      const torsoRotX = -0.14;
      const lArmX = 1.56 + rub;
      const lForeX = 1.64 - rub;
      const rArmX = 1.56 - rub;
      const rForeX = 1.64 + rub;
      return {
        ...base,
        torsoRotX,
        headRotX: -0.12,
        lUpperArmX: lArmX,
        lUpperArmZ: 0.05,
        lForearmX: lForeX,
        lHandX: 1.35 - (torsoRotX + lArmX + lForeX),
        rUpperArmX: rArmX,
        rUpperArmZ: -0.05,
        rForearmX: rForeX,
        rHandX: 1.35 - (torsoRotX + rArmX + rForeX),
        fingerCurl: 0.22,
      };
    }

    // Wudu 7: Wash Feet Including Ankles (×3 each) — standing foot flush on floor; BOTH hands wrap around and wash RIGHT foot 3 times, THEN LEFT foot 3 times
    case 'wudu-feet': {
      const footDuration = 4.35; // 3 distinct 1.45s washes per foot
      const total = t % (footDuration * 2);
      const isRightFoot = total < footDuration;
      const scrubPhase = ((total % footDuration) / 1.45) * Math.PI * 2;
      const scrub = Math.sin(scrubPhase);
      const torsoRotX = -1.16;
      const outerArmX = 1.24 - scrub * 0.06;
      const outerForeX = 0.12 + scrub * 0.12;
      const innerArmX = 1.24 + scrub * 0.1;
      const innerForeX = 0.12 + scrub * 0.16;
      const outerHandX = -0.35 - (torsoRotX + outerArmX + outerForeX);
      const innerHandX = -0.35 - (torsoRotX + innerArmX + innerForeX);
      if (isRightFoot) {
        return {
          ...base,
          hipsY: 0.62,
          torsoRotX,
          headRotX: -0.14,
          headRotY: -0.08,
          // Standing left leg planted flush on marble floor
          lThighX: 0.836,
          lThighZ: 0,
          lKneeX: -1.672,
          lAnkleX: 0.836,
          // Right foot lifted cleanly in front of chest so both hands reach and wash it
          rThighX: 1.82,
          rThighZ: -0.14,
          rKneeX: -1.62 + scrub * 0.04,
          rAnkleX: -0.15 + scrub * 0.12,
          // Both hands touching opposite sides/top of right foot & washing toes to ankle (3 times)
          lUpperArmX: innerArmX,
          lUpperArmZ: 0.35,
          lForearmX: innerForeX,
          lHandX: innerHandX,
          rUpperArmX: outerArmX,
          rUpperArmZ: -0.31,
          rForearmX: outerForeX,
          rHandX: outerHandX,
          fingerCurl: 0.18,
        };
      }
      return {
        ...base,
        hipsY: 0.62,
        torsoRotX,
        headRotX: -0.14,
        headRotY: 0.08,
        // Standing right leg planted flush on marble floor
        rThighX: 0.836,
        rThighZ: 0,
        rKneeX: -1.672,
        rAnkleX: 0.836,
        // Left foot lifted cleanly in front of chest so both hands reach and wash it
        lThighX: 1.82,
        lThighZ: 0.14,
        lKneeX: -1.62 + scrub * 0.04,
        lAnkleX: -0.15 + scrub * 0.12,
        // Both hands touching opposite sides/top of left foot & washing toes to ankle (3 times)
        rUpperArmX: innerArmX,
        rUpperArmZ: -0.35,
        rForearmX: innerForeX,
        rHandX: innerHandX,
        lUpperArmX: outerArmX,
        lUpperArmZ: 0.31,
        lForearmX: outerForeX,
        lHandX: outerHandX,
        fingerCurl: 0.18,
      };
    }

    default:
      return base;
  }
}

export function buildWuduSalahScene(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): StudioSceneHandle {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x041815);
  scene.fog = new THREE.FogExp2(0x041815, 0.028);

  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 120);
  camera.position.set(7.2, 4.8, 8.2);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.minDistance = 0.55;
  controls.maxDistance = 16;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.target.set(0, 1.3, 0);

  const disposeEnv = applyStudioEnvironment(renderer, scene);
  addThreePointLighting(scene, {
    keyColor: 0xffe6bd,
    keyIntensity: 2.3,
    keyPos: [8, 12, 8],
    fillSky: 0x7cb1a9,
    fillGround: 0x1c2822,
    fillIntensity: 0.95,
    rimColor: 0xc6a45c,
    rimIntensity: 0.85,
    rimPos: [-8, 6, -8],
    shadowBounds: 12,
    isSoftwareGl,
  });

  const marbleTex = createMarbleTileTexture(renderer, 4, 'ivory');
  const rugTex = createPrayerRugTexture(renderer);

  const floorMat = new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.4, metalness: 0.06 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe3dac8, roughness: 0.78, metalness: 0.04 });
  const brassMat = new THREE.MeshPhysicalMaterial({ color: 0xd1ad5e, roughness: 0.24, metalness: 0.94 });
  const formMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a8f72,
    roughness: 0.3,
    metalness: 0.22,
    clearcoat: 0.6,
    transparent: true,
    opacity: 0.92,
  });
  const handMat = new THREE.MeshPhysicalMaterial({
    color: 0x26a584,
    roughness: 0.28,
    metalness: 0.16,
    clearcoat: 0.55,
  });
  const indexFingerMat = new THREE.MeshPhysicalMaterial({
    color: 0x29b08d,
    emissive: 0x0e4736,
    emissiveIntensity: 0.4,
    roughness: 0.24,
    metalness: 0.18,
    clearcoat: 0.65,
  });
  const glowRingMat = new THREE.MeshBasicMaterial({
    color: 0xe2c478,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });

  // Floor & Sanctuary platform
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(30, 48),
    new THREE.MeshStandardMaterial({ color: 0x071814, roughness: 0.95 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.18;
  scene.add(floor);

  const pad = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.2, 7.6), floorMat);
  pad.position.y = -0.08;
  pad.receiveShadow = true;
  scene.add(pad);

  // --- LEFT SIDE: SALAH SANCTUARY (Prayer Mat, Mihrab, Articulated Non-Figurative Posture Guide) ---
  const salahGroup = new THREE.Group();
  salahGroup.position.set(-1.55, 0.02, 0);
  scene.add(salahGroup);

  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.025, 2.75),
    new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.88, metalness: 0.04 })
  );
  rug.position.y = 0.015;
  rug.receiveShadow = true;
  salahGroup.add(rug);

  // Carved Mihrab Arch behind rug (-Z)
  const mihrab = new THREE.Group();
  mihrab.position.set(0, 0, -2.55);
  const mWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 0.42), stoneMat);
  mWall.position.y = 1.8;
  mihrab.add(mWall);
  const mArch = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.14, 10, 24, Math.PI), brassMat);
  mArch.position.set(0, 1.95, 0.24);
  mihrab.add(mArch);
  const mNiche = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 0.8, 2.0, 16, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x0b3a2e, roughness: 0.72 })
  );
  mNiche.position.set(0, 1.0, 0.2);
  mNiche.rotation.y = Math.PI / 2;
  mihrab.add(mNiche);
  salahGroup.add(mihrab);

  // Minimalist non-figurative kinetic posture figure (no eyes/nose/mouth) with full human joints
  const figure = new THREE.Group();
  figure.position.set(0, 0, 0.25);
  salahGroup.add(figure);

  const hips = new THREE.Group();
  hips.position.y = 0.91;
  figure.add(hips);

  // Pelvis cushion base for clean sitting grounding
  const pelvis = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.12, 6, 12), formMat);
  pelvis.rotation.z = Math.PI / 2;
  pelvis.position.set(0, 0.0, 0);
  hips.add(pelvis);

  const torsoPivot = new THREE.Group();
  hips.add(torsoPivot);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.19, 0.34, 6, 14), formMat);
  torso.position.y = 0.28;
  torso.castShadow = true;
  torsoPivot.add(torso);

  // Head pivot with subtle directional brass cap-rim cue facing -Z so Taslim right/left turns read clearly
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.6;
  torsoPivot.add(headPivot);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 0.1, 10), formMat);
  neck.position.y = 0.04;
  headPivot.add(neck);
  const headOrb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 16), brassMat);
  headOrb.position.y = 0.18;
  headOrb.castShadow = true;
  headPivot.add(headOrb);
  const forwardPointer = new THREE.Mesh(
    new THREE.ConeGeometry(0.026, 0.055, 8),
    new THREE.MeshStandardMaterial({ color: 0x0b3a2e, roughness: 0.4, metalness: 0.3 })
  );
  forwardPointer.position.set(0, 0.18, -0.155);
  forwardPointer.rotation.x = -Math.PI / 2;
  headPivot.add(forwardPointer);

  // Articulated Arms (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand)
  const lUpperArmPivot = new THREE.Group();
  lUpperArmPivot.position.set(-0.23, 0.47, 0);
  torsoPivot.add(lUpperArmPivot);
  const lUpperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.19, 4, 10), formMat);
  lUpperArm.position.y = -0.14;
  lUpperArmPivot.add(lUpperArm);
  const lElbowPivot = new THREE.Group();
  lElbowPivot.position.set(0, -0.28, 0);
  lUpperArmPivot.add(lElbowPivot);
  const lForearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.19, 4, 10), formMat);
  lForearm.position.y = -0.135;
  lElbowPivot.add(lForearm);
  // Sculpted Left Hand with fingers mirroring the right hand (inner edge is +X facing forward -Z)
  const lHand = new THREE.Group();
  lHand.position.set(0, -0.275, -0.02);
  lElbowPivot.add(lHand);

  const lPalm = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.026, 0.086), handMat);
  lPalm.position.set(0, 0, -0.022);
  lHand.add(lPalm);

  const lIndexFinger = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.068, 4, 10), handMat);
  lIndexFinger.rotation.x = Math.PI / 2;
  lIndexFinger.position.set(0.028, 0.004, -0.102);
  lHand.add(lIndexFinger);

  const lOtherFingerSpecs: Array<[number, number]> = [
    [0.007, 1.05],  // Middle
    [-0.015, 0.96], // Ring
    [-0.036, 0.8],  // Pinky
  ];
  for (const [fx, fScale] of lOtherFingerSpecs) {
    const seg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0095, 0.056 * fScale, 4, 8),
      handMat
    );
    seg.rotation.x = Math.PI / 2;
    seg.position.set(fx, 0.002, -0.062 - 0.034 * fScale);
    lHand.add(seg);
  }

  const lThumbMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.044, 4, 8), handMat);
  lThumbMesh.rotation.x = Math.PI / 2;
  lThumbMesh.position.set(0.046, -0.002, -0.039);
  lHand.add(lThumbMesh);

  const rUpperArmPivot = new THREE.Group();
  rUpperArmPivot.position.set(0.23, 0.47, 0);
  torsoPivot.add(rUpperArmPivot);
  const rUpperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.19, 4, 10), formMat);
  rUpperArm.position.y = -0.14;
  rUpperArmPivot.add(rUpperArm);
  const rElbowPivot = new THREE.Group();
  rElbowPivot.position.set(0, -0.28, 0);
  rUpperArmPivot.add(rElbowPivot);
  const rForearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.19, 4, 10), formMat);
  rForearm.position.y = -0.135;
  rElbowPivot.add(rForearm);

  // Sculpted Right Hand with articulated fingers for Salah 6 (Tashahhud)
  // On the right hand facing forward (-Z), thumb & index lie on the INNER (-X) side.
  const rHandGroup = new THREE.Group();
  rHandGroup.position.set(0, -0.275, -0.02);
  rElbowPivot.add(rHandGroup);

  const rPalm = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.026, 0.086), handMat);
  rPalm.position.set(0, 0, -0.022);
  rHandGroup.add(rPalm);

  // Index Finger (Ash-Shahadah finger) — raised clearly during Tashahhud
  const indexFingerPivot = new THREE.Group();
  indexFingerPivot.position.set(-0.028, 0.004, -0.062);
  rHandGroup.add(indexFingerPivot);
  const indexFinger = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.011, 0.068, 4, 10),
    indexFingerMat
  );
  indexFinger.rotation.x = Math.PI / 2;
  indexFinger.position.set(0, 0, -0.04);
  indexFingerPivot.add(indexFinger);

  // Middle, Ring & Pinky fingers curled cleanly inward during Tashahhud
  const curledFingers: Array<{ pivot: THREE.Group; scale: number }> = [];
  const otherFingerSpecs: Array<[number, number]> = [
    [-0.007, 1.05], // Middle
    [0.015, 0.96],  // Ring
    [0.036, 0.8],   // Pinky
  ];
  for (const [fx, fScale] of otherFingerSpecs) {
    const fp = new THREE.Group();
    fp.position.set(fx, 0.002, -0.062);
    rHandGroup.add(fp);
    const seg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.0095, 0.056 * fScale, 4, 8),
      handMat
    );
    seg.rotation.x = Math.PI / 2;
    seg.position.set(0, 0, -0.034 * fScale);
    fp.add(seg);
    curledFingers.push({ pivot: fp, scale: fScale });
  }

  // Thumb on inner (-X) edge of right hand
  const thumbPivot = new THREE.Group();
  thumbPivot.position.set(-0.046, -0.002, -0.014);
  rHandGroup.add(thumbPivot);
  const thumbMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.044, 4, 8), handMat);
  thumbMesh.rotation.x = Math.PI / 2;
  thumbMesh.position.set(0, 0, -0.025);
  thumbPivot.add(thumbMesh);

  // Subtle brass halo accent around raised right finger visible ONLY in Tashahhud
  const fingerGlowRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.072, 0.0055, 8, 24),
    new THREE.MeshBasicMaterial({
      color: 0xe6c873,
      transparent: true,
      opacity: 0.78,
    })
  );
  fingerGlowRing.position.set(-0.028, 0.056, -0.098);
  fingerGlowRing.rotation.y = Math.PI / 3;
  fingerGlowRing.visible = false;
  rHandGroup.add(fingerGlowRing);

  // Articulated Legs (Hip -> Thigh -> Knee -> Shin -> Foot) for proper human sitting!
  const thighPivots: THREE.Group[] = [];
  const kneePivots: THREE.Group[] = [];
  const anklePivots: THREE.Group[] = [];
  for (const lx of [-0.125, 0.125]) {
    const tPivot = new THREE.Group();
    tPivot.position.set(lx, -0.02, 0);
    hips.add(tPivot);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.28, 6, 12), formMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    tPivot.add(thigh);

    const kPivot = new THREE.Group();
    kPivot.position.set(0, -0.42, 0);
    tPivot.add(kPivot);
    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), formMat);
    kPivot.add(kneeJoint);
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.29, 6, 12), formMat);
    shin.position.y = -0.2;
    shin.castShadow = true;
    kPivot.add(shin);

    const aPivot = new THREE.Group();
    aPivot.position.set(0, -0.4, 0);
    kPivot.add(aPivot);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.05, 0.18), formMat);
    foot.position.set(0, -0.025, -0.052);
    aPivot.add(foot);

    thighPivots.push(tPivot);
    kneePivots.push(kPivot);
    anklePivots.push(aPivot);
  }

  // Sujud alignment guide ring on prayer mat
  const sujudRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.39, 28), glowRingMat);
  sujudRing.rotation.x = -Math.PI / 2;
  sujudRing.position.set(0, 0.04, -0.72);
  salahGroup.add(sujudRing);

  // --- RIGHT SIDE: WUDU ABLUTION PAVILION (Basin, Water Stream & Zone Highlights) ---
  const wuduGroup = new THREE.Group();
  wuduGroup.position.set(2.65, 0.02, 0.1);
  scene.add(wuduGroup);

  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.62, 0.78, 12), stoneMat);
  basin.position.set(0, 0.39, 0);
  basin.castShadow = true;
  wuduGroup.add(basin);
  const basinRim = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.05, 8, 24), brassMat);
  basinRim.rotation.x = Math.PI / 2;
  basinRim.position.set(0, 0.78, 0);
  wuduGroup.add(basinRim);

  const waterPool = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 0.05, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0x1e8b89,
      roughness: 0.1,
      metalness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.9,
    })
  );
  waterPool.position.set(0, 0.75, 0);
  wuduGroup.add(waterPool);

  // Brass faucet & delicate falling water stream
  const spoutPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.95, 10), brassMat);
  spoutPost.position.set(0, 1.15, -0.78);
  wuduGroup.add(spoutPost);
  const spoutArm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.56, 8), brassMat);
  spoutArm.rotation.x = Math.PI / 2;
  spoutArm.position.set(0, 1.56, -0.52);
  wuduGroup.add(spoutArm);
  const stream = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.032, 0.82, 10),
    new THREE.MeshBasicMaterial({ color: 0xaef2ec, transparent: true, opacity: 0.65 })
  );
  stream.position.set(0, 1.16, -0.25);
  wuduGroup.add(stream);

  // Water ripple ring
  const wRipple = new THREE.Mesh(
    new THREE.RingGeometry(0.14, 0.2, 24),
    new THREE.MeshBasicMaterial({
      color: 0xc2faf5,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
    })
  );
  wRipple.rotation.x = -Math.PI / 2;
  wRipple.position.set(0, 0.79, -0.25);
  wuduGroup.add(wRipple);

  const wuduHalo = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.035, 8, 32), glowRingMat);
  wuduHalo.rotation.x = Math.PI / 2;
  wuduHalo.position.set(0, 0.08, 0);
  wuduGroup.add(wuduHalo);

  const shadow = createContactShadowPlane(5.2, 0.45);
  shadow.position.y = -0.16;
  scene.add(shadow);

  let currentMode: WuduSalahMode = 'salah';
  let activeItemId = 'salah-qiyam';
  let taslimStartTime = 0;
  let wuduStartTime = 0;
  let lastElapsed = 0;
  let targetPose: PosturePose = SALAH_POSES['salah-qiyam'];
  const currentPose: PosturePose = { ...targetPose };
  const currentWuduPose: WuduJointPose = getWuduPose('wudu-niyyah', 0);
  const salahFigureHome = new THREE.Vector3(0, 0, 0.25);
  // Standing directly in front of the Wudu basin tap (world x=2.65, z=1.08) facing -Z; slightly further back for Wudu 7
  const wuduFigureHome = new THREE.Vector3(4.2, 0, 1.08);
  const wuduFeetHome = new THREE.Vector3(4.2, 0, 1.38);

  // Smooth camera auto-framing when user selects a Salah step (cancelled immediately on user drag)
  let camGoal: THREE.Vector3 | null = null;
  let targetGoal: THREE.Vector3 | null = null;
  const onUserControlStart = () => {
    camGoal = null;
    targetGoal = null;
  };
  controls.addEventListener('start', onUserControlStart);

  const hotspots: StudioHotspot3D[] = [
    {
      id: 'salah-qiyam',
      label: 'Qiyam (Standing)',
      position: new THREE.Vector3(-1.55, 2.05, 0.25),
      cameraPosition: SALAH_CAMERA_TARGETS['salah-qiyam'].pos,
      cameraTarget: SALAH_CAMERA_TARGETS['salah-qiyam'].target,
    },
    {
      id: 'salah-ruku',
      label: 'Ruku (Bowing)',
      position: new THREE.Vector3(-1.55, 1.4, -0.45),
      cameraPosition: SALAH_CAMERA_TARGETS['salah-ruku'].pos,
      cameraTarget: SALAH_CAMERA_TARGETS['salah-ruku'].target,
    },
    {
      id: 'salah-sujud',
      label: 'Sujud (Prostration)',
      position: new THREE.Vector3(-1.55, 0.78, -0.68),
      cameraPosition: SALAH_CAMERA_TARGETS['salah-sujud'].pos,
      cameraTarget: SALAH_CAMERA_TARGETS['salah-sujud'].target,
    },
    {
      id: 'salah-jalsah',
      label: 'Jalsah (Sitting)',
      position: new THREE.Vector3(-1.55, 1.05, 0.28),
      cameraPosition: SALAH_CAMERA_TARGETS['salah-jalsah'].pos,
      cameraTarget: SALAH_CAMERA_TARGETS['salah-jalsah'].target,
    },
    {
      id: 'salah-tashahhud',
      label: 'Tashahhud (Index Finger)',
      position: new THREE.Vector3(-1.38, 0.44, -0.14),
      cameraPosition: SALAH_CAMERA_TARGETS['salah-tashahhud'].pos,
      cameraTarget: SALAH_CAMERA_TARGETS['salah-tashahhud'].target,
    },
    {
      id: 'salah-taslim',
      label: 'Taslim (Right & Left)',
      position: new THREE.Vector3(-1.55, 1.18, 0.25),
      cameraPosition: SALAH_CAMERA_TARGETS['salah-taslim'].pos,
      cameraTarget: SALAH_CAMERA_TARGETS['salah-taslim'].target,
    },
    {
      id: 'wudu-face',
      label: 'Wudu Basin & Steps',
      position: new THREE.Vector3(2.65, 1.85, 0.1),
      cameraPosition: [5.8, 2.8, 3.8],
      cameraTarget: [2.65, 0.95, 0.1],
    },
  ];

  const applyPose = (pose: PosturePose, taslimHeadY: number | null) => {
    hips.position.y = pose.hipsY;
    torsoPivot.rotation.x = pose.torsoRotX;
    headPivot.rotation.x = pose.headRotX;
    headPivot.rotation.y = taslimHeadY !== null ? taslimHeadY : pose.headRotY;

    // Articulated arms (palms blend smoothly to level horizontal when seated/tashahhud/taslim, or target world angle for Ruku/I'tidal/Sujud)
    const sitFlat = THREE.MathUtils.clamp((pose.thighRotX - 0.8) / 0.5, 0, 1);
    const handBlend = Math.max(sitFlat, pose.handWorldBlend);
    lUpperArmPivot.rotation.x = pose.lUpperArmX;
    lUpperArmPivot.rotation.z = pose.armInwardZ;
    lElbowPivot.rotation.x = pose.lForearmX;
    lHand.rotation.x =
      (pose.handTargetWorldX - (pose.torsoRotX + pose.lUpperArmX + pose.lForearmX)) * handBlend;

    rUpperArmPivot.rotation.x = pose.rUpperArmX;
    rUpperArmPivot.rotation.z = -pose.armInwardZ;
    rElbowPivot.rotation.x = pose.rForearmX;
    rHandGroup.rotation.x =
      (pose.handTargetWorldX - (pose.torsoRotX + pose.rUpperArmX + pose.rForearmX)) * handBlend;

    // Articulated legs (proper hip -> knee -> ankle sitting)
    for (let i = 0; i < thighPivots.length; i++) {
      thighPivots[i].rotation.x = pose.thighRotX;
      thighPivots[i].rotation.z = 0;
      kneePivots[i].rotation.x = pose.kneeRotX;
      anklePivots[i].rotation.x = pose.ankleRotX;
    }

    // Right-hand Tashahhud finger articulation:
    // By right-hand rule around +X, +rotX lifts local -Z (fingers) UPWARD toward +Y!
    indexFingerPivot.rotation.x = pose.indexRaise * 1.08;
    indexFingerMat.emissiveIntensity = 0.25 + pose.indexRaise * 1.2;
    fingerGlowRing.visible = pose.indexRaise > 0.35;
    fingerGlowRing.scale.setScalar(0.85 + pose.indexRaise * 0.22);

    // Negative X rotation curls middle/ring/pinky fingers DOWN into the palm
    for (const f of curledFingers) {
      f.pivot.rotation.x = -pose.fingerCurl * 1.55;
    }
    thumbPivot.rotation.y = -pose.fingerCurl * 0.65;
    thumbPivot.rotation.x = -pose.fingerCurl * 0.3;
  };
  applyPose(currentPose, null);

  const applyWuduPose = (wp: WuduJointPose) => {
    hips.position.y = wp.hipsY;
    torsoPivot.rotation.x = wp.torsoRotX;
    headPivot.rotation.x = wp.headRotX;
    headPivot.rotation.y = wp.headRotY;

    lUpperArmPivot.rotation.x = wp.lUpperArmX;
    lUpperArmPivot.rotation.z = wp.lUpperArmZ;
    lElbowPivot.rotation.x = wp.lForearmX;
    lHand.rotation.x = wp.lHandX;

    rUpperArmPivot.rotation.x = wp.rUpperArmX;
    rUpperArmPivot.rotation.z = wp.rUpperArmZ;
    rElbowPivot.rotation.x = wp.rForearmX;
    rHandGroup.rotation.x = wp.rHandX;

    thighPivots[0].rotation.x = wp.lThighX;
    thighPivots[0].rotation.z = wp.lThighZ;
    kneePivots[0].rotation.x = wp.lKneeX;
    anklePivots[0].rotation.x = wp.lAnkleX;
    thighPivots[1].rotation.x = wp.rThighX;
    thighPivots[1].rotation.z = wp.rThighZ;
    kneePivots[1].rotation.x = wp.rKneeX;
    anklePivots[1].rotation.x = wp.rAnkleX;

    indexFingerPivot.rotation.x = 0;
    indexFingerMat.emissiveIntensity = 0.25;
    fingerGlowRing.visible = false;
    for (const f of curledFingers) {
      f.pivot.rotation.x = -wp.fingerCurl * 0.9;
    }
    thumbPivot.rotation.y = -wp.fingerCurl * 0.25;
    thumbPivot.rotation.x = -wp.fingerCurl * 0.15;
  };

  return {
    scene,
    camera,
    controls,
    hotspots,
    isContinuous: false,
    update(elapsed: number, delta: number) {
      lastElapsed = elapsed;
      const dt = Math.min(delta, 0.05);
      const k = 1 - Math.exp(-dt * 6.5);

      const moveAlpha = 1 - Math.exp(-dt * 5.2);
      if (currentMode === 'wudu') {
        const wuduSpot = activeItemId === 'wudu-feet' ? wuduFeetHome : wuduFigureHome;
        figure.position.lerp(wuduSpot, moveAlpha);
        figure.rotation.y = THREE.MathUtils.lerp(figure.rotation.y, 0, moveAlpha);

        const targetWudu = getWuduPose(activeItemId, elapsed - wuduStartTime);
        (Object.keys(currentWuduPose) as Array<keyof WuduJointPose>).forEach((key) => {
          currentWuduPose[key] = THREE.MathUtils.lerp(currentWuduPose[key], targetWudu[key], k);
        });
        applyWuduPose(currentWuduPose);
      } else {
        figure.position.lerp(salahFigureHome, moveAlpha);
        figure.rotation.y = THREE.MathUtils.lerp(figure.rotation.y, 0, moveAlpha);

        (Object.keys(currentPose) as Array<keyof PosturePose>).forEach((key) => {
          currentPose[key] = THREE.MathUtils.lerp(currentPose[key], targetPose[key], k);
        });

        // Salah 7 (Taslim): calmly turn head to the RIGHT (-Y around up axis), pause, then LEFT (+Y), pause
        let taslimHeadY: number | null = null;
        if (activeItemId === 'salah-taslim') {
          const cycle = (elapsed - taslimStartTime) % 5.6;
          let goalY = 0;
          if (cycle < 0.45) {
            goalY = 0;
          } else if (cycle < 2.55) {
            goalY = -0.86; // Turn RIGHT (toward +X)
          } else if (cycle < 3.05) {
            goalY = 0;
          } else {
            goalY = 0.86; // Turn LEFT (toward -X)
          }
          currentPose.headRotY = THREE.MathUtils.lerp(
            currentPose.headRotY,
            goalY,
            1 - Math.exp(-dt * 4.5)
          );
          taslimHeadY = currentPose.headRotY;
        }

        applyPose(currentPose, taslimHeadY);
      }

      if (camGoal && targetGoal) {
        const alpha = isSoftwareGl ? 1 : 1 - Math.exp(-dt * 4.6);
        camera.position.lerp(camGoal, alpha);
        controls.target.lerp(targetGoal, alpha);
        if (
          camera.position.distanceTo(camGoal) < 0.04 &&
          controls.target.distanceTo(targetGoal) < 0.04
        ) {
          camera.position.copy(camGoal);
          controls.target.copy(targetGoal);
          camGoal = null;
          targetGoal = null;
        }
      }

      const s = 0.7 + ((elapsed * 0.55) % 1) * 1.9;
      wRipple.scale.set(s, s, 1);
      (wRipple.material as THREE.MeshBasicMaterial).opacity =
        0.5 * (1 - ((elapsed * 0.55) % 1));
    },
    setSceneState(state: Record<string, unknown>) {
      if (state.mode === 'wudu') {
        currentMode = 'wudu';
        wuduHalo.visible = true;
        sujudRing.visible = false;
      } else if (state.mode === 'salah') {
        currentMode = 'salah';
        wuduHalo.visible = false;
        sujudRing.visible = true;
      }
      if (typeof state.activeItemId === 'string' && state.activeItemId !== activeItemId) {
        activeItemId = state.activeItemId;
        if (activeItemId in SALAH_POSES) {
          targetPose = SALAH_POSES[activeItemId];
          if (activeItemId === 'salah-taslim') {
            taslimStartTime = lastElapsed;
          }
          const camSpec = SALAH_CAMERA_TARGETS[activeItemId];
          if (camSpec) {
            camGoal = new THREE.Vector3(...camSpec.pos);
            targetGoal = new THREE.Vector3(...camSpec.target);
          }
        } else if (activeItemId in WUDU_CAMERA_TARGETS) {
          wuduStartTime = lastElapsed;
          const camSpec = WUDU_CAMERA_TARGETS[activeItemId];
          camGoal = new THREE.Vector3(...camSpec.pos);
          targetGoal = new THREE.Vector3(...camSpec.target);
        }
      }
    },
    dispose() {
      controls.removeEventListener('start', onUserControlStart);
      disposeEnv();
      marbleTex.dispose();
      rugTex.dispose();
      disposeObject3D(scene);
      controls.dispose();
    },
  };
}
