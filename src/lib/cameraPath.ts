import * as THREE from "three";

export interface CameraKeyframe {
  p: number; // continuous progress (-1 .. 14) matching CHAPTERS 0..14
  pos: [number, number, number];
  lookAt: [number, number, number];
  fov?: number;
}

export const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // Ch 0: Lantern Opening (-1 .. 0) -> pure cobalt sky, clouds & floating lanterns
  { p: -1.0, pos: [0, 46.0, 94.0], lookAt: [0, 50.5, 60.0], fov: 48 },
  { p: -0.45, pos: [0, 30.0, 78.0], lookAt: [0, 22.0, 28.0], fov: 47 },
  // Ch 1: Gopuram Arrival (0 .. 1)
  { p: 0.25, pos: [0, 2.35, 57.5], lookAt: [0, 8.8, 22.0], fov: 46 },
  { p: 0.9, pos: [0, 2.4, 53.5], lookAt: [0, 9.2, 22.0], fov: 45 },
  // Ch 2: Gopuram Ascent (1 .. 2)
  { p: 1.45, pos: [0, 14.8, 40.5], lookAt: [0, 16.0, 22.0], fov: 44 },
  { p: 1.95, pos: [0, 3.2, 31.2], lookAt: [0, 1.8, 25.0], fov: 44 },
  // Ch 3: The Threshold (2 .. 3) -> symmetric white Kolam -> brass-studded doors opening
  { p: 2.25, pos: [0, 3.25, 29.8], lookAt: [0, 0.2, 26.8], fov: 44 },
  { p: 2.62, pos: [0, 2.05, 26.9], lookAt: [0, 1.9, 22.5], fov: 45 },
  { p: 2.96, pos: [0, 1.92, 22.4], lookAt: [0, 1.85, 6.0], fov: 45 },
  // Ch 4: The Pillar Hall (3 .. 4)
  { p: 3.45, pos: [0, 1.92, 12.0], lookAt: [0, 1.85, -16.8], fov: 46 },
  { p: 3.98, pos: [0, 1.85, -4.5], lookAt: [0, 1.65, -16.8], fov: 45 },
  // Ch 5: The Olai (4 .. 5)
  { p: 4.45, pos: [0, 1.72, -11.4], lookAt: [0, 1.38, -16.5], fov: 42 },
  // Ch 6: The Two Families (5 .. 6)
  { p: 5.45, pos: [0, 2.02, -9.2], lookAt: [0, 1.95, -16.2], fov: 45 },
  // Ch 7: Our Story (6 .. 7) -> camera glides HORIZONTALLY beside the hanging wall posters (never inside a poster!)
  { p: 6.05, pos: [-7.0, 2.05, -24.2], lookAt: [-7.0, 2.05, -31.5], fov: 46 },
  { p: 6.45, pos: [0.0, 2.05, -24.2], lookAt: [0.0, 2.05, -31.5], fov: 46 },
  { p: 6.88, pos: [7.0, 2.05, -24.2], lookAt: [7.0, 2.05, -31.5], fov: 46 },
  // Clean re-centering transition before Muhurtham (looks down sunlit aisle at Kutthu Vilakku)
  { p: 7.05, pos: [0.0, 2.25, -34.2], lookAt: [0.0, 2.35, -42.5], fov: 46 },
  // Ch 8: Muhurtham (7 .. 8) -> hold steady at hero distance (7.22 .. 7.84) while all 5 cards reveal cleanly, then glide forward
  { p: 7.22, pos: [0, 2.38, -36.2], lookAt: [0, 2.32, -42.5], fov: 46 },
  { p: 7.84, pos: [0, 2.38, -36.2], lookAt: [0, 2.32, -42.5], fov: 46 },
  // Ch 9: The Celebrations (8 .. 9) -> glide cleanly past Muhurtham into night courtyard
  { p: 8.18, pos: [0, 2.36, -44.2], lookAt: [0, 2.55, -78.0], fov: 48 },
  { p: 8.45, pos: [0, 2.35, -45.6], lookAt: [0, 2.6, -78.0], fov: 48 },
  // Ch 10: The Venue (9 .. 10)
  { p: 9.45, pos: [0.85, 2.55, -49.0], lookAt: [0.45, 0.85, -53.8], fov: 43 },
  // Ch 11: The Feast (10 .. 11)
  { p: 10.45, pos: [0, 2.65, -54.85], lookAt: [0, 0.82, -56.6], fov: 42 },
  // Ch 12: Your Reply (11 .. 12)
  { p: 11.45, pos: [0, 1.92, -57.1], lookAt: [0, 1.78, -61.8], fov: 45 },
  // Ch 13: Shower Your Blessings (12 .. 13) -> unobstructed wide view across turquoise tank onto 4-pillar shrine
  { p: 12.45, pos: [0, 2.42, -62.4], lookAt: [0, 1.88, -69.5], fov: 47 },
  // Ch 14: A Thousand Lamps (13 .. 14) -> rise smoothly into steep top-down view over all 1,000 golden lamps
  { p: 13.15, pos: [0, 3.6, -57.2], lookAt: [0, 0.9, -67.2], fov: 49 },
  { p: 13.55, pos: [0, 12.5, -53.2], lookAt: [0, 0.3, -63.0], fov: 53 },
  { p: 14.0, pos: [0, 23.0, -54.5], lookAt: [0, 0.0, -61.5], fov: 56 },
];

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

export interface SampledPose {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
}

export function sampleCameraPath(
  progress: number,
  aspect: number,
  outPos = new THREE.Vector3(),
  outLook = new THREE.Vector3()
): SampledPose {
  const clamped = Math.max(-1, Math.min(14, progress));
  let a = CAMERA_KEYFRAMES[0];
  let b = CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1];

  for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
    if (clamped >= CAMERA_KEYFRAMES[i].p && clamped <= CAMERA_KEYFRAMES[i + 1].p) {
      a = CAMERA_KEYFRAMES[i];
      b = CAMERA_KEYFRAMES[i + 1];
      break;
    }
  }

  const span = Math.max(0.0001, b.p - a.p);
  const t = smoothstep((clamped - a.p) / span);

  outPos.set(
    THREE.MathUtils.lerp(a.pos[0], b.pos[0], t),
    THREE.MathUtils.lerp(a.pos[1], b.pos[1], t),
    THREE.MathUtils.lerp(a.pos[2], b.pos[2], t)
  );
  outLook.set(
    THREE.MathUtils.lerp(a.lookAt[0], b.lookAt[0], t),
    THREE.MathUtils.lerp(a.lookAt[1], b.lookAt[1], t),
    THREE.MathUtils.lerp(a.lookAt[2], b.lookAt[2], t)
  );

  const isPortrait = aspect < 0.85;
  const portraitBoost = isPortrait ? (0.9 - aspect) * 1.15 : 0;
  let extraFov = portraitBoost * 9;

  if (clamped < 1.5) {
    outPos.z += portraitBoost * 9.5;
  } else if (isPortrait && clamped >= 4.88 && clamped <= 6.08) {
    // Mobile ONLY: pan camera across right scroll first, then left scroll on next scroll before Our Story
    const familyWeight =
      THREE.MathUtils.smoothstep(clamped, 4.88, 5.06) *
      (1 - THREE.MathUtils.smoothstep(clamped, 5.88, 6.08));
    const toRight = THREE.MathUtils.smoothstep(clamped, 4.92, 5.18);
    const toLeft = THREE.MathUtils.smoothstep(clamped, 5.42, 5.7);
    const panX = THREE.MathUtils.lerp(1.78 * toRight, -1.78, toLeft);

    outPos.x = THREE.MathUtils.lerp(outPos.x, panX, familyWeight);
    outLook.x = THREE.MathUtils.lerp(outLook.x, panX, familyWeight);
    outLook.y = THREE.MathUtils.lerp(outLook.y, 1.98, familyWeight);
    outPos.z = THREE.MathUtils.lerp(outPos.z, -8.95, familyWeight);
  } else if (isPortrait && clamped >= 8.85 && clamped <= 10.02) {
    // Mobile ONLY: frame miniature diorama cleanly in lower half below upper Venue card
    const venueWeight =
      THREE.MathUtils.smoothstep(clamped, 8.85, 9.15) *
      (1 - THREE.MathUtils.smoothstep(clamped, 9.82, 10.02));
    outPos.x = THREE.MathUtils.lerp(outPos.x, -0.75, venueWeight);
    outLook.x = THREE.MathUtils.lerp(outLook.x, -0.75, venueWeight);
    outPos.y = THREE.MathUtils.lerp(outPos.y, 2.85, venueWeight);
    outLook.y = THREE.MathUtils.lerp(outLook.y, 1.85, venueWeight);
    outPos.z = THREE.MathUtils.lerp(outPos.z, -48.2 + portraitBoost * 1.4, venueWeight);
  } else if (isPortrait && clamped > 10.02 && clamped <= 11.12) {
    // Mobile ONLY: elevate & widen over the banana leaf so all 11 dishes fit in 390px
    const feastWeight =
      THREE.MathUtils.smoothstep(clamped, 10.02, 10.26) *
      (1 - THREE.MathUtils.smoothstep(clamped, 10.85, 11.12));
    outPos.x = THREE.MathUtils.lerp(outPos.x, -0.08, feastWeight);
    outLook.x = THREE.MathUtils.lerp(outLook.x, -0.08, feastWeight);
    outLook.y = THREE.MathUtils.lerp(outLook.y, 0.78, feastWeight);
    outPos.y += feastWeight * portraitBoost * 6.8;
    outPos.z += feastWeight * portraitBoost * 2.8;
    extraFov += feastWeight * portraitBoost * 24;
  } else if (clamped >= 13.0) {
    outPos.y += portraitBoost * 5.0;
  } else {
    outPos.z += portraitBoost * 3.8;
  }

  const fov = THREE.MathUtils.lerp(a.fov ?? 46, b.fov ?? 46, t) + extraFov;
  return { position: outPos, lookAt: outLook, fov };
}

export interface AtmosphereState {
  fogColor: THREE.Color;
  fogDensity: number;
  ambientIntensity: number;
  sunColor: THREE.Color;
  sunIntensity: number;
  sunPosition: [number, number, number];
  starOpacity: number;
  domeTint: THREE.Color;
}

const _c1 = new THREE.Color();
const _c2 = new THREE.Color();

interface SkyStop {
  p: number;
  fog: string;
  fogDensity: number;
  ambient: number;
  sun: string;
  sunIntensity: number;
  sunPos: [number, number, number];
  stars: number;
  domeTint: string;
}

const SKY_STOPS: SkyStop[] = [
  {
    p: -1.0,
    fog: "#4a84ca",
    fogDensity: 0.0085,
    ambient: 1.05,
    sun: "#fff1d6",
    sunIntensity: 2.1,
    sunPos: [25, 38, 45],
    stars: 0.2,
    domeTint: "#8fb7ea",
  },
  {
    p: 0.8,
    fog: "#9cc9eb",
    fogDensity: 0.004,
    ambient: 1.2,
    sun: "#fff4df",
    sunIntensity: 2.35,
    sunPos: [28, 42, 42],
    stars: 0.0,
    domeTint: "#ffffff",
  },
  {
    p: 4.1,
    fog: "#160d0a",
    fogDensity: 0.022,
    ambient: 0.42,
    sun: "#ffbe76",
    sunIntensity: 0.55,
    sunPos: [14, 18, 8],
    stars: 0.0,
    domeTint: "#4a3328",
  },
  {
    p: 6.45,
    fog: "#89bfea",
    fogDensity: 0.0036,
    ambient: 1.28,
    sun: "#fff2d8",
    sunIntensity: 2.5,
    sunPos: [25, 45, -10],
    stars: 0.0,
    domeTint: "#ffffff",
  },
  {
    p: 7.45,
    fog: "#a65564",
    fogDensity: 0.0065,
    ambient: 0.65,
    sun: "#ff9a52",
    sunIntensity: 1.65,
    sunPos: [-22, 12, -95],
    stars: 0.35,
    domeTint: "#e9808a",
  },
  {
    p: 8.45,
    fog: "#0c122e",
    fogDensity: 0.007,
    ambient: 0.45,
    sun: "#8ca7ff",
    sunIntensity: 0.72,
    sunPos: [-20, 32, -85],
    stars: 0.95,
    domeTint: "#1c2754",
  },
  {
    p: 14.0,
    fog: "#090e24",
    fogDensity: 0.006,
    ambient: 0.48,
    sun: "#9cb5ff",
    sunIntensity: 0.68,
    sunPos: [-15, 36, -95],
    stars: 1.0,
    domeTint: "#18234a",
  },
];

export function sampleAtmosphere(
  progress: number,
  tintHex?: string,
  tintStrength = 0
): AtmosphereState {
  const clamped = Math.max(-1, Math.min(14, progress));
  let a = SKY_STOPS[0];
  let b = SKY_STOPS[SKY_STOPS.length - 1];
  for (let i = 0; i < SKY_STOPS.length - 1; i++) {
    if (clamped >= SKY_STOPS[i].p && clamped <= SKY_STOPS[i + 1].p) {
      a = SKY_STOPS[i];
      b = SKY_STOPS[i + 1];
      break;
    }
  }

  const t = smoothstep((clamped - a.p) / Math.max(0.0001, b.p - a.p));
  const lerpColor = (h1: string, h2: string) => {
    _c1.set(h1);
    _c2.set(h2);
    return _c1.clone().lerp(_c2, t);
  };

  const fogColor = lerpColor(a.fog, b.fog);
  const domeTint = lerpColor(a.domeTint, b.domeTint);

  if (tintHex && tintStrength > 0.001) {
    _c2.set(tintHex);
    fogColor.lerp(_c2, tintStrength * 0.24);
    domeTint.lerp(_c2, tintStrength * 0.3);
  }

  return {
    fogColor,
    fogDensity: THREE.MathUtils.lerp(a.fogDensity, b.fogDensity, t),
    ambientIntensity: THREE.MathUtils.lerp(a.ambient, b.ambient, t),
    sunColor: lerpColor(a.sun, b.sun),
    sunIntensity: THREE.MathUtils.lerp(a.sunIntensity, b.sunIntensity, t),
    sunPosition: [
      THREE.MathUtils.lerp(a.sunPos[0], b.sunPos[0], t),
      THREE.MathUtils.lerp(a.sunPos[1], b.sunPos[1], t),
      THREE.MathUtils.lerp(a.sunPos[2], b.sunPos[2], t),
    ],
    starOpacity: THREE.MathUtils.lerp(a.stars, b.stars, t),
    domeTint,
  };
}
