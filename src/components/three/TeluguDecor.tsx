"use client";

import React, { useMemo } from "react";
import * as THREE from "three";

// Shared cached geometries & materials so dozens of temple toranams & flower garlands render cleanly at 60fps
let sharedLeafGeo: THREE.BufferGeometry | null = null;
let sharedMatLeafDark: THREE.MeshStandardMaterial | null = null;
let sharedMatLeafBright: THREE.MeshStandardMaterial | null = null;
let sharedMatMarigold: THREE.MeshStandardMaterial | null = null;
let sharedMatSaffron: THREE.MeshStandardMaterial | null = null;
let sharedMatJasmine: THREE.MeshStandardMaterial | null = null;
let sharedMatRose: THREE.MeshStandardMaterial | null = null;
let sharedMatBrass: THREE.MeshStandardMaterial | null = null;
let sharedMatKumkum: THREE.MeshStandardMaterial | null = null;
let sharedMatTurmeric: THREE.MeshStandardMaterial | null = null;

function getSharedAssets() {
  if (!sharedLeafGeo) {
    // Tapered traditional mango leaf silhouette hanging downward along -Y
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.055, -0.11, 0.038, -0.24);
    shape.quadraticCurveTo(0.015, -0.34, 0, -0.38);
    shape.quadraticCurveTo(-0.015, -0.34, -0.038, -0.24);
    shape.quadraticCurveTo(-0.055, -0.11, 0, 0);
    sharedLeafGeo = new THREE.ShapeGeometry(shape, 8);
  }
  if (!sharedMatLeafDark) {
    sharedMatLeafDark = new THREE.MeshStandardMaterial({
      color: "#2c7c26",
      roughness: 0.48,
      side: THREE.DoubleSide,
    });
  }
  if (!sharedMatLeafBright) {
    sharedMatLeafBright = new THREE.MeshStandardMaterial({
      color: "#3f9634",
      roughness: 0.44,
      side: THREE.DoubleSide,
    });
  }
  if (!sharedMatMarigold) {
    sharedMatMarigold = new THREE.MeshStandardMaterial({
      color: "#f7a21b",
      emissive: "#d96f0a",
      emissiveIntensity: 0.25,
      roughness: 0.55,
    });
  }
  if (!sharedMatSaffron) {
    sharedMatSaffron = new THREE.MeshStandardMaterial({
      color: "#ff6b14",
      emissive: "#c93f06",
      emissiveIntensity: 0.22,
      roughness: 0.55,
    });
  }
  if (!sharedMatJasmine) {
    sharedMatJasmine = new THREE.MeshStandardMaterial({
      color: "#fcf8ee",
      emissive: "#f5e8c8",
      emissiveIntensity: 0.2,
      roughness: 0.45,
    });
  }
  if (!sharedMatRose) {
    sharedMatRose = new THREE.MeshStandardMaterial({
      color: "#c9242b",
      emissive: "#781016",
      emissiveIntensity: 0.25,
      roughness: 0.5,
    });
  }
  if (!sharedMatBrass) {
    sharedMatBrass = new THREE.MeshStandardMaterial({
      color: "#dfb158",
      metalness: 0.85,
      roughness: 0.24,
    });
  }
  if (!sharedMatKumkum) {
    sharedMatKumkum = new THREE.MeshStandardMaterial({
      color: "#a81f1b",
      roughness: 0.65,
    });
  }
  if (!sharedMatTurmeric) {
    sharedMatTurmeric = new THREE.MeshStandardMaterial({
      color: "#e6b229",
      roughness: 0.62,
    });
  }

  return {
    leafGeo: sharedLeafGeo,
    matLeafDark: sharedMatLeafDark,
    matLeafBright: sharedMatLeafBright,
    matMarigold: sharedMatMarigold,
    matSaffron: sharedMatSaffron,
    matJasmine: sharedMatJasmine,
    matRose: sharedMatRose,
    matBrass: sharedMatBrass,
    matKumkum: sharedMatKumkum,
    matTurmeric: sharedMatTurmeric,
  };
}

/**
 * Traditional Telugu Mamidi Thoranam (fresh mango leaves + marigold/jasmine garland festoon)
 * tied cleanly across doorways, temple roofs, mandapam beams, and shrine lintels.
 */
export function MangoLeafToranam({
  position = [0, 0, 0],
  rotationY = 0,
  width = 3.2,
  sag = 0.28,
  count = 13,
  scale = 1,
}: {
  position?: [number, number, number];
  rotationY?: number;
  width?: number;
  sag?: number;
  count?: number;
  scale?: number;
}) {
  const assets = useMemo(() => getSharedAssets(), []);

  const items = useMemo(() => {
    const arr: { x: number; y: number; tilt: number; idx: number }[] = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const u = t * 2 - 1; // -1..1
      const x = u * (width * 0.5);
      // Gentle catenary sag with slight double-arch festive wave
      const y = -sag * (1 - u * u) - Math.sin(t * Math.PI * 2) * 0.04;
      const tilt = u * -0.18;
      arr.push({ x, y, tilt, idx: i });
    }
    return arr;
  }, [count, sag, width]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Horizontal festive turmeric-dyed cord */}
      <mesh position={[0, -sag * 0.35, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, width + 0.12, 6]} />
        <primitive object={assets.matTurmeric} attach="material" />
      </mesh>

      {items.map((it) => (
        <group key={it.idx} position={[it.x, it.y, 0]} rotation={[0, 0, it.tilt]}>
          {/* Paired hanging fresh green mango leaves */}
          <mesh
            geometry={assets.leafGeo}
            material={it.idx % 2 === 0 ? assets.matLeafBright : assets.matLeafDark}
            position={[-0.032, 0, 0.015]}
            rotation={[0.08, 0.15, -0.14]}
          />
          <mesh
            geometry={assets.leafGeo}
            material={it.idx % 2 === 0 ? assets.matLeafDark : assets.matLeafBright}
            position={[0.032, 0, -0.01]}
            rotation={[-0.06, -0.15, 0.14]}
          />
          {/* Marigold / Jasmine / Crimson Rose bloom at the knot */}
          <mesh
            position={[0, 0.015, 0.025]}
            material={
              it.idx % 3 === 0
                ? assets.matMarigold
                : it.idx % 3 === 1
                ? assets.matSaffron
                : assets.matJasmine
            }
          >
            <sphereGeometry args={[0.056, 8, 7]} />
          </mesh>
          {it.idx % 4 === 0 && (
            <mesh position={[0, -0.37, 0.01]} material={assets.matRose}>
              <sphereGeometry args={[0.036, 7, 6]} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

/**
 * Traditional Telugu marigold, jasmine & kumkum flower garland tied around temple pillar capitals,
 * paired with decorative turmeric-vermilion painted pillar bands.
 */
export function PillarFlowerGarland({
  position = [0, 0, 0],
  radius = 0.42,
  collarY = 2.85,
  scale = 1,
}: {
  position?: [number, number, number];
  radius?: number;
  collarY?: number;
  scale?: number;
}) {
  const assets = useMemo(() => getSharedAssets(), []);

  const ringBlooms = useMemo(() => {
    const pts: { x: number; y: number; z: number; idx: number }[] = [];
    const n = 14;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2;
      const waveY = Math.sin(ang * 3) * 0.12;
      pts.push({
        x: Math.cos(ang) * radius,
        y: collarY - 0.16 + waveY,
        z: Math.sin(ang) * radius,
        idx: i,
      });
    }
    return pts;
  }, [collarY, radius]);

  // Two vertical floral tassels hanging down opposite faces of the pillar
  const tasselOffsets = useMemo(
    () => [
      [radius + 0.03, 0],
      [-(radius + 0.03), 0],
      [0, radius + 0.03],
    ],
    [radius]
  );

  return (
    <group position={position} scale={scale}>
      {/* Auspicious Kumkum & Turmeric painted bands around upper pillar shaft */}
      <mesh position={[0, collarY + 0.06, 0]}>
        <cylinderGeometry args={[radius * 0.96, radius * 0.96, 0.09, 16, 1, true]} />
        <primitive object={assets.matKumkum} attach="material" />
      </mesh>
      <mesh position={[0, collarY - 0.03, 0]}>
        <cylinderGeometry args={[radius * 0.96, radius * 0.96, 0.08, 16, 1, true]} />
        <primitive object={assets.matTurmeric} attach="material" />
      </mesh>

      {/* Draped floral garland ring */}
      {ringBlooms.map((b) => (
        <mesh
          key={b.idx}
          position={[b.x, b.y, b.z]}
          material={
            b.idx % 3 === 0
              ? assets.matMarigold
              : b.idx % 3 === 1
              ? assets.matJasmine
              : assets.matSaffron
          }
        >
          <sphereGeometry args={[0.068, 8, 7]} />
        </mesh>
      ))}

      {/* Hanging Poola Danda floral tassels + mango leaf tips */}
      {tasselOffsets.map(([tx, tz], ti) => (
        <group key={ti} position={[tx, collarY - 0.28, tz]}>
          {[0, 1, 2, 3, 4].map((di) => (
            <mesh
              key={di}
              position={[0, -di * 0.13, 0]}
              material={
                di === 4
                  ? assets.matRose
                  : di % 2 === 0
                  ? assets.matMarigold
                  : assets.matJasmine
              }
            >
              <sphereGeometry args={[di === 4 ? 0.058 : 0.052, 7, 6]} />
            </mesh>
          ))}
          <mesh
            geometry={assets.leafGeo}
            material={assets.matLeafBright}
            position={[0, -0.58, 0.01]}
            scale={[0.85, 0.85, 0.85]}
          />
        </group>
      ))}
    </group>
  );
}

/**
 * Traditional Telugu Purna Kumbham (brass Kalasham pot crowned with coconut & 5 mango leaves).
 */
export function PurnaKumbhamPot({
  position = [0, 0, 0],
  scale = 1,
}: {
  position?: [number, number, number];
  scale?: number;
}) {
  const assets = useMemo(() => getSharedAssets(), []);
  const leafAngles = [0, 1.256, 2.512, 3.768, 5.024];

  return (
    <group position={position} scale={scale}>
      {/* Brass base ring */}
      <mesh position={[0, 0.04, 0]} material={assets.matBrass}>
        <cylinderGeometry args={[0.14, 0.17, 0.08, 16]} />
      </mesh>
      {/* Kalasham belly */}
      <mesh position={[0, 0.24, 0]} scale={[1, 0.92, 1]} material={assets.matBrass}>
        <sphereGeometry args={[0.21, 16, 12]} />
      </mesh>
      {/* Sacred Kumkum-Turmeric waist ribbon */}
      <mesh position={[0, 0.24, 0]} material={assets.matKumkum}>
        <cylinderGeometry args={[0.215, 0.215, 0.045, 16]} />
      </mesh>
      {/* Vessel neck */}
      <mesh position={[0, 0.42, 0]} material={assets.matBrass}>
        <cylinderGeometry args={[0.125, 0.095, 0.09, 14]} />
      </mesh>
      {/* Radiating cluster of 5 green mango leaves */}
      {leafAngles.map((ang, i) => (
        <mesh
          key={i}
          geometry={assets.leafGeo}
          material={i % 2 === 0 ? assets.matLeafBright : assets.matLeafDark}
          position={[Math.sin(ang) * 0.08, 0.48, Math.cos(ang) * 0.08]}
          rotation={[0.9, ang, 0]}
          scale={[0.8, -0.8, 0.8]}
        />
      ))}
      {/* Sacred Coconut top */}
      <mesh position={[0, 0.51, 0]} scale={[0.92, 1.15, 0.92]}>
        <sphereGeometry args={[0.1, 12, 10]} />
        <meshStandardMaterial color="#6e4222" roughness={0.85} />
      </mesh>
      {/* Saffron flower tip */}
      <mesh position={[0, 0.63, 0]} material={assets.matMarigold}>
        <sphereGeometry args={[0.038, 8, 8]} />
      </mesh>
    </group>
  );
}
