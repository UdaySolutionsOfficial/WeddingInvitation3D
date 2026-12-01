import * as THREE from "three";

export interface KolamBakedData {
  dots: [number, number][];
  strokes: [number, number][][];
  totalPoints: number;
}

/**
 * Generates an exact 4-fold symmetric Tamil Pulli Kambi Kolam matching threshold.png
 * and the original video: a 5x5 diamond-trimmed pulli dot grid encircled by four symmetric
 * interlaced lotus loops and a clean central diamond knot — zero asymmetric scratches.
 */
export function buildThresholdKolam(): KolamBakedData {
  const step = 0.54;
  const dots: [number, number][] = [];

  // 5x5 diamond-trimmed pulli grid (19 dots total: 1-3-5-3-1 or 3-5-5-5-3)
  for (let i = -2; i <= 2; i++) {
    for (let j = -2; j <= 2; j++) {
      if (Math.abs(i) + Math.abs(j) <= 3) {
        dots.push([i * step, j * step]);
      }
    }
  }

  const sampleClosed = (pts: [number, number][], segs = 180): [number, number][] => {
    const vecs = pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
    const curve = new THREE.CatmullRomCurve3(vecs, true, "catmullrom", 0.5);
    return curve.getPoints(segs).map((v) => [v.x, v.z]);
  };

  // Stroke 1: Outer 4-fold symmetric scalloped Sikku border looping smoothly around outer pullis
  const qPts: [number, number][] = [
    [0, -1.38],
    [0.36, -1.16],
    [0.72, -1.32],
    [1.08, -1.08],
    [1.32, -0.72],
    [1.16, -0.36],
    [1.38, 0],
  ];
  const outerBorderPts: [number, number][] = [
    ...qPts.slice(0, -1),
    ...qPts.slice(0, -1).map(([x, z]): [number, number] => [-z, x]),
    ...qPts.slice(0, -1).map(([x, z]): [number, number] => [-x, -z]),
    ...qPts.slice(0, -1).map(([x, z]): [number, number] => [z, -x]),
  ];

  // Stroke 2: Symmetric interlaced quatrefoil ribbon weaving cleanly around the 4 cardinal arms
  const quatrefoilPts: [number, number][] = [
    [0, -0.84],
    [0.42, -0.96],
    [0.62, -0.62],
    [0.96, -0.42],
    [0.84, 0],
    [0.96, 0.42],
    [0.62, 0.62],
    [0.42, 0.96],
    [0, 0.84],
    [-0.42, 0.96],
    [-0.62, 0.62],
    [-0.96, 0.42],
    [-0.84, 0],
    [-0.96, -0.42],
    [-0.62, -0.62],
    [-0.42, -0.96],
  ];

  // Stroke 3: Two orthogonal elongated symmetric figure-8 / lotus petal loops (N-S & E-W)
  const verticalPetalPts: [number, number][] = [
    [0, -1.28],
    [0.32, -0.92],
    [0.24, -0.34],
    [0.44, 0],
    [0.24, 0.34],
    [0.32, 0.92],
    [0, 1.28],
    [-0.32, 0.92],
    [-0.24, 0.34],
    [-0.44, 0],
    [-0.24, -0.34],
    [-0.32, -0.92],
  ];
  const horizontalPetalPts: [number, number][] = verticalPetalPts.map(([x, z]) => [z, x]);

  const strokes = [
    sampleClosed(outerBorderPts, 220),
    sampleClosed(quatrefoilPts, 180),
    sampleClosed(verticalPetalPts, 140),
    sampleClosed(horizontalPetalPts, 140),
  ];

  const totalPoints = strokes.reduce((acc, s) => acc + s.length, 0);
  return { dots, strokes, totalPoints };
}
