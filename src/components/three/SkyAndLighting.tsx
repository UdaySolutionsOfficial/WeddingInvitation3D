"use client";

import React, { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Clone, useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { sampleAtmosphere } from "@/lib/cameraPath";
import { journeyStore } from "@/lib/journeyStore";

useGLTF.preload("/models/sky-lantern.glb");

interface LanternSeed {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  phase: number;
  driftX: number;
  rotSpeed: number;
}

const CLOUD_PUFFS: { pos: [number, number, number]; scale: [number, number, number] }[] = [
  { pos: [-26, 36, 62], scale: [9.5, 3.2, 6.5] },
  { pos: [-19, 37, 60], scale: [7.2, 2.8, 5.4] },
  { pos: [-8, 34.5, 58], scale: [10.5, 3.0, 6.2] },
  { pos: [2, 35.5, 56], scale: [11.0, 3.4, 7.0] },
  { pos: [14, 34, 60], scale: [9.2, 3.1, 6.0] },
  { pos: [24, 36.5, 62], scale: [8.8, 2.9, 5.8] },
  { pos: [-14, 33, 46], scale: [12.0, 3.4, 7.0] },
  { pos: [16, 33, 46], scale: [12.5, 3.5, 7.5] },
  { pos: [0, 32.5, 42], scale: [14.0, 3.2, 8.0] },
];

export function SkyAndLighting() {
  const { scene } = useThree();
  const skyTexture = useTexture("/textures/puresky_4k.jpg");
  const { scene: lanternScene } = useGLTF("/models/sky-lantern.glb");

  const skyMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const moodRef = useRef<THREE.PointLight>(null);
  const starsRef = useRef<THREE.Points>(null);
  const lanternsGroupRef = useRef<THREE.Group>(null);
  const lanternRefs = useRef<(THREE.Group | null)[]>([]);
  const cloudsGroupRef = useRef<THREE.Group>(null);
  const hazePlaneRef = useRef<THREE.Mesh>(null);

  const preparedLantern = useMemo(() => {
    const clone = lanternScene.clone(true);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat) {
          const nextMat = mat.clone();
          if (nextMat.name === "FLAME") {
            nextMat.emissive = new THREE.Color("#ffd470");
            nextMat.emissiveIntensity = 4.5;
          } else if (nextMat.name === "CLOTH") {
            nextMat.emissive = new THREE.Color("#ff9933");
            nextMat.emissiveIntensity = 1.75;
            nextMat.roughness = 0.72;
          }
          mesh.material = nextMat;
        }
      }
    });
    return clone;
  }, [lanternScene]);

  const lanternSeeds = useMemo<LanternSeed[]>(() => {
    const seeds: LanternSeed[] = [];
    for (let i = 0; i < 30; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const s2 = Math.sin(i * 78.233) * 19341.123;
      const r2 = s2 - Math.floor(s2);
      const s3 = Math.sin(i * 45.164) * 9812.441;
      const r3 = s3 - Math.floor(s3);

      seeds.push({
        x: (r1 - 0.5) * 44,
        y: 34 + r2 * 30,
        z: 50 + r3 * 36,
        scale: 0.78 + (i % 5) * 0.16,
        speed: 0.4 + (i % 4) * 0.14,
        phase: i * 1.17,
        driftX: (r2 - 0.5) * 0.85,
        rotSpeed: (r3 - 0.5) * 0.24,
      });
    }
    return seeds;
  }, []);

  const starPositions = useMemo(() => {
    const count = 950;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = ((i * 137.5) % 360) * (Math.PI / 180);
      const b = Math.acos(1 - 2 * ((i + 0.5) / count)) * 0.52;
      const r = 175;
      arr[i * 3] = Math.sin(b) * Math.cos(a) * r;
      arr[i * 3 + 1] = Math.cos(b) * r + 8;
      arr[i * 3 + 2] = Math.sin(b) * Math.sin(a) * r - 25;
    }
    return arr;
  }, []);

  const _fogColor = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    const p = journeyStore.progress;
    const atmos = sampleAtmosphere(
      p,
      journeyStore.celebrationTint,
      journeyStore.celebrationTintStrength
    );

    if (skyMatRef.current) {
      skyMatRef.current.color.copy(atmos.domeTint);
    }

    if (!scene.fog || !(scene.fog instanceof THREE.FogExp2)) {
      scene.fog = new THREE.FogExp2(atmos.fogColor.getHex(), atmos.fogDensity);
    } else {
      _fogColor.copy(atmos.fogColor);
      scene.fog.color.lerp(_fogColor, Math.min(1, delta * 5));
      scene.fog.density = THREE.MathUtils.lerp(
        scene.fog.density,
        atmos.fogDensity,
        Math.min(1, delta * 5)
      );
    }

    if (ambientRef.current) {
      ambientRef.current.intensity = atmos.ambientIntensity;
    }
    if (sunRef.current) {
      sunRef.current.color.copy(atmos.sunColor);
      sunRef.current.intensity = atmos.sunIntensity;
      sunRef.current.position.set(...atmos.sunPosition);
    }
    if (moodRef.current) {
      moodRef.current.color.set(journeyStore.celebrationTint);
      moodRef.current.intensity =
        p >= 8.0 && p <= 9.2 ? 12 * journeyStore.celebrationTintStrength : 0;
    }
    if (starsRef.current) {
      const mat = starsRef.current.material as THREE.PointsMaterial;
      mat.opacity = atmos.starOpacity * 0.9;
      starsRef.current.visible = atmos.starOpacity > 0.02;
    }

    // Gently lift sky lanterns during opening & gopuram arrival
    if (lanternsGroupRef.current) {
      const showLanterns = p < 1.15;
      lanternsGroupRef.current.visible = showLanterns;
      if (showLanterns) {
        const t = state.clock.elapsedTime;
        const speedMult = journeyStore.reducedMotion ? 0.3 : 1;
        lanternSeeds.forEach((seed, i) => {
          const ref = lanternRefs.current[i];
          if (!ref) return;
          const cycleY = ((seed.y + t * seed.speed * speedMult) - 34) % 34;
          ref.position.set(
            seed.x + Math.sin(t * 0.45 + seed.phase) * seed.driftX,
            34 + cycleY,
            seed.z + Math.cos(t * 0.35 + seed.phase) * 0.6
          );
          ref.rotation.y = t * seed.rotSpeed * speedMult + seed.phase;
          ref.rotation.z = Math.sin(t * 0.8 + seed.phase) * 0.04;
        });
      }
    }

    // Cloud bank & sky veil hiding temple floor during opening, thinning smoothly on descent
    const veilStrength =
      journeyStore.phase === "LOADING"
        ? 0.96
        : p < -0.25
        ? 0.92
        : Math.max(0, 0.92 * (1 - (p + 0.25) / 0.55));

    if (cloudsGroupRef.current) {
      cloudsGroupRef.current.visible = p < 0.75;
    }
    if (hazePlaneRef.current) {
      const mat = hazePlaneRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, veilStrength, Math.min(1, delta * 3.5));
      hazePlaneRef.current.visible = mat.opacity > 0.01 && p < 0.75;
    }
  });

  skyTexture.colorSpace = THREE.SRGBColorSpace;

  return (
    <>
      <ambientLight ref={ambientRef} intensity={1.05} color="#fff6e6" />
      <directionalLight
        ref={sunRef}
        position={[25, 38, 45]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-camera-near={1}
        shadow-camera-far={130}
        shadow-normalBias={0.03}
      />
      <pointLight
        ref={moodRef}
        position={[0, 5.5, -46]}
        intensity={0}
        distance={32}
        decay={1.4}
      />

      {/* Equirectangular Poly Haven Pure Sky dome */}
      <mesh position={[0, 12, -20]} rotation={[0, Math.PI * 0.55, 0]}>
        <sphereGeometry args={[210, 48, 32]} />
        <meshBasicMaterial
          ref={skyMatRef}
          map={skyTexture}
          side={THREE.BackSide}
          toneMapped={false}
        />
      </mesh>

      {/* Starry dome particles for dusk and night */}
      <points ref={starsRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#fff4d6"
          size={0.75}
          transparent
          opacity={0}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {/* Sky haze veil beneath lanterns */}
      <mesh ref={hazePlaneRef} position={[0, 31, 52]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[280, 280]} />
        <meshBasicMaterial color="#6ea8de" transparent opacity={0.95} depthWrite={false} />
      </mesh>

      {/* Fluffy 3D cloud deck framing Lantern Opening (matches 00:01..00:04) */}
      <group ref={cloudsGroupRef}>
        {CLOUD_PUFFS.map((puff, i) => (
          <mesh key={i} position={puff.pos} scale={puff.scale}>
            <sphereGeometry args={[1, 14, 10]} />
            <meshStandardMaterial
              color="#f3f7fc"
              emissive="#c4dbf2"
              emissiveIntensity={0.45}
              roughness={1}
              transparent
              opacity={0.78}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Floating Sky Lanterns */}
      <group ref={lanternsGroupRef}>
        {lanternSeeds.map((seed, idx) => (
          <group
            key={idx}
            ref={(el) => {
              lanternRefs.current[idx] = el;
            }}
            position={[seed.x, seed.y, seed.z]}
            scale={seed.scale}
          >
            <Clone object={preparedLantern} />
          </group>
        ))}
      </group>
    </>
  );
}
