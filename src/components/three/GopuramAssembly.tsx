"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Clone, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import {
  createRemeshyGopuramFacadeTexture,
  createStoneTileTexture,
  createStripedWallTexture,
} from "@/lib/proceduralTextures";
import { MangoLeafToranam, PurnaKumbhamPot } from "./TeluguDecor";

useGLTF.preload("/models/temple-gopuram.glb");

interface GopuramTowerProps {
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  withPortalGap?: boolean;
}

export function PaintedGopuram({
  position,
  rotationY = 0,
  scale = 1,
  withPortalGap = false,
}: GopuramTowerProps) {
  const { scene: gopuramScene } = useGLTF("/models/temple-gopuram.glb");
  const facadeTex = useMemo(() => createRemeshyGopuramFacadeTexture(), []);

  const paintedGopuram = useMemo(() => {
    const clone = gopuramScene.clone(true);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.material = new THREE.MeshStandardMaterial({
          map: facadeTex,
          roughness: 0.74,
          metalness: 0.08,
        });
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return clone;
  }, [facadeTex, gopuramScene]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Sculpted polychrome vertex-painted temple gopuram from remeshy STL, portal-aligned */}
      <group scale={[0.128, 0.105, 0.068]}>
        <Clone object={paintedGopuram} />
      </group>

      {withPortalGap ? (
        <>
          {/* Traditional Mamidi Thoranam (mango leaf + marigold festoon) tied across gateway arch */}
          <MangoLeafToranam position={[0, 3.22, 3.3]} width={2.95} sag={0.3} count={13} />
          <MangoLeafToranam position={[0, 3.22, -3.3]} width={2.95} sag={0.3} count={13} />
        </>
      ) : (
        <mesh position={[0, 1.85, 0]}>
          <boxGeometry args={[2.9, 3.3, 1.4]} />
          <meshStandardMaterial color="#1a110d" roughness={0.9} />
        </mesh>
      )}
    </group>
  );
}

interface PalmTreeProps {
  position: [number, number, number];
  height?: number;
  lean?: number;
  rotationY?: number;
}

export function CoconutPalm({
  position,
  height = 9.5,
  lean = 0.8,
  rotationY = 0,
}: PalmTreeProps) {
  const crownRef = useRef<THREE.Group>(null);
  const fronds = useMemo(() => [0, 0.8, 1.6, 2.4, 3.2, 4.0, 4.8, 5.5], []);

  useFrame((state) => {
    if (crownRef.current) {
      const t = state.clock.elapsedTime + position[0] * 0.3;
      crownRef.current.rotation.z = Math.sin(t * 0.8) * 0.03;
    }
  });

  const segments = 6;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {Array.from({ length: segments }).map((_, i) => {
        const frac = i / segments;
        const nextFrac = (i + 1) / segments;
        const y0 = frac * height;
        const y1 = nextFrac * height;
        const x0 = Math.pow(frac, 1.6) * lean;
        const x1 = Math.pow(nextFrac, 1.6) * lean;
        const rBot = 0.24 * (1 - frac * 0.5);
        const rTop = 0.24 * (1 - nextFrac * 0.5);
        return (
          <mesh
            key={i}
            position={[(x0 + x1) * 0.5, (y0 + y1) * 0.5, 0]}
            rotation={[0, 0, -Math.atan2(x1 - x0, y1 - y0)]}
            castShadow
          >
            <cylinderGeometry args={[rTop, rBot, (y1 - y0) * 1.08, 7]} />
            <meshStandardMaterial color="#6e5a4a" roughness={0.95} />
          </mesh>
        );
      })}
      <group ref={crownRef} position={[lean, height, 0]}>
        {[0, 2.1, 4.2].map((ang, ci) => (
          <mesh key={ci} position={[Math.cos(ang) * 0.26, -0.25, Math.sin(ang) * 0.26]}>
            <sphereGeometry args={[0.17, 8, 8]} />
            <meshStandardMaterial color="#c49438" roughness={0.7} />
          </mesh>
        ))}
        {/* Curved multi-segment arching palm fronds */}
        {fronds.map((ang, fi) => (
          <group key={fi} rotation={[0, ang, -0.14 - (fi % 2) * 0.1]}>
            <mesh position={[1.05, 0.24, 0]} rotation={[0, 0, -0.18]} castShadow>
              <boxGeometry args={[2.1, 0.05, 0.42]} />
              <meshStandardMaterial
                color={fi % 2 === 0 ? "#43743f" : "#568a4d"}
                roughness={0.85}
              />
            </mesh>
            <mesh position={[2.75, -0.35, 0]} rotation={[0, 0, -0.62]} castShadow>
              <boxGeometry args={[1.65, 0.04, 0.28]} />
              <meshStandardMaterial
                color={fi % 2 === 0 ? "#3b6938" : "#4b7b44"}
                roughness={0.88}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function PlumeriaBush({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      {[
        [0, 0.55, 0, 0.85, "#365a2c"],
        [-0.45, 0.45, 0.25, 0.65, "#426a34"],
        [0.52, 0.42, 0.32, 0.68, "#3a622e"],
        [0.12, 0.85, -0.15, 0.62, "#467038"],
      ].map(([x, y, z, r, c], idx) => (
        <mesh key={idx} position={[x as number, y as number, z as number]} castShadow>
          <icosahedronGeometry args={[r as number, 1]} />
          <meshStandardMaterial color={c as string} roughness={0.9} />
        </mesh>
      ))}
      {[
        [-0.3, 1.25, 0.4],
        [0.4, 1.18, 0.2],
        [0.1, 1.05, 0.78],
        [-0.55, 0.82, 0.55],
        [0.62, 0.82, 0.65],
        [-0.1, 1.38, -0.1],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <sphereGeometry args={[0.095, 7, 7]} />
          <meshStandardMaterial color="#f06f94" roughness={0.48} />
        </mesh>
      ))}
    </group>
  );
}

export function TempleExteriorWorld() {
  const stripedWallTex = useMemo(() => createStripedWallTexture(), []);
  const stonePathTex = useMemo(() => createStoneTileTexture(4, 24), []);

  return (
    <group>
      {/* Red-ochre temple earth ground across entrance avenue */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 46]} receiveShadow>
        <planeGeometry args={[170, 82]} />
        <meshStandardMaterial color="#8d5c3e" roughness={0.96} />
      </mesh>

      {/* Paved stone avenue walkway leading from z=72 to threshold z=22 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 47]} receiveShadow>
        <planeGeometry args={[5.4, 52]} />
        <meshStandardMaterial map={stonePathTex} roughness={0.88} />
      </mesh>

      {/* Gold center guide strip along outer approach ONLY (stops at z=29.5 so Threshold Kolam sits cleanly on bare tiles) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 50.5]}>
        <planeGeometry args={[0.05, 42]} />
        <meshStandardMaterial color="#e6c88a" emissive="#d4a95c" emissiveIntensity={0.2} />
      </mesh>

      {/* Main Entrance Gopuram & Traditional Purna Kumbham Welcome Pots */}
      <PaintedGopuram position={[0, 0, 22]} scale={1.08} withPortalGap />
      <PurnaKumbhamPot position={[-2.25, 0.01, 26.2]} scale={1.15} />
      <PurnaKumbhamPot position={[2.25, 0.01, 26.2]} scale={1.15} />

      {/* Distant secondary Gopuram + Vimana dome */}
      <PaintedGopuram position={[-28, 0, 6]} scale={0.75} rotationY={0.18} />
      <group position={[11, 0, 12]}>
        <mesh position={[0, 2.8, 0]}>
          <boxGeometry args={[4.2, 5.6, 4.2]} />
          <meshStandardMaterial color="#877868" roughness={0.85} />
        </mesh>
        <mesh position={[0, 6.2, 0]}>
          <sphereGeometry args={[1.65, 16, 12]} />
          <meshStandardMaterial color="#a88c66" roughness={0.7} />
        </mesh>
        <mesh position={[0, 8.2, 0]}>
          <coneGeometry args={[0.25, 1.2, 10]} />
          <meshStandardMaterial color="#f5cf6e" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* Red-and-White Vertical Striped Temple Walls (Thirumadil) */}
      {[-34, 34].map((wx, wi) => (
        <mesh key={wi} position={[wx, 2.0, 22]} castShadow receiveShadow>
          <boxGeometry args={[56, 4.0, 0.9]} />
          <meshStandardMaterial map={stripedWallTex} roughness={0.88} />
        </mesh>
      ))}

      {/* Coconut Palm Trees */}
      <CoconutPalm position={[-15.5, 0, 46]} height={10.5} lean={1.2} rotationY={0.4} />
      <CoconutPalm position={[-18.5, 0, 38]} height={11.8} lean={-0.9} rotationY={1.1} />
      <CoconutPalm position={[-11.5, 0, 32]} height={9.0} lean={0.7} rotationY={2.0} />
      <CoconutPalm position={[15.5, 0, 44]} height={10.8} lean={-1.1} rotationY={-0.6} />
      <CoconutPalm position={[19.2, 0, 37]} height={11.2} lean={1.4} rotationY={0.9} />
      <CoconutPalm position={[12.0, 0, 29]} height={8.8} lean={-0.6} rotationY={2.4} />

      {/* Multi-clustered Botanical Banyan / Neem Foliage behind walls */}
      {[
        [-17, 4.2, 17, 3.6],
        [-22, 4.8, 19, 4.0],
        [-14, 3.6, 16, 2.8],
        [16, 4.0, 17, 3.5],
        [23, 4.6, 18, 3.9],
        [14, 3.5, 16, 2.7],
      ].map(([x, y, z, r], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh castShadow>
            <icosahedronGeometry args={[r, 2]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#2d5225" : "#38632e"}
              roughness={0.92}
            />
          </mesh>
          <mesh position={[1.4, -0.7, 0.8]} castShadow>
            <icosahedronGeometry args={[r * 0.72, 2]} />
            <meshStandardMaterial color="#3c6b32" roughness={0.92} />
          </mesh>
        </group>
      ))}

      {/* Pink Flowering Plumeria / Frangipani Bushes */}
      {[
        [-3.9, 0, 48, 1.15],
        [-3.8, 0, 42, 1.0],
        [-3.7, 0, 36, 1.1],
        [3.9, 0, 49, 1.1],
        [3.8, 0, 43, 1.05],
        [3.7, 0, 37, 1.15],
      ].map(([x, y, z, s], i) => (
        <PlumeriaBush key={i} position={[x, y, z]} scale={s} />
      ))}
    </group>
  );
}
