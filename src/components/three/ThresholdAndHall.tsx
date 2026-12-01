"use client";

import React, { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Clone, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { buildThresholdKolam } from "@/lib/kolam";
import { journeyStore } from "@/lib/journeyStore";
import { templeAudio } from "@/lib/audio";
import { FAMILY_SCROLLS } from "@/data/wedding";
import {
  createFamilyScrollTexture,
  createMandapamCeilingTexture,
  createOlaiLeafTexture,
  createStoneTileTexture,
} from "@/lib/proceduralTextures";

useGLTF.preload("/models/temple-pillar.glb");
useGLTF.preload("/models/wall-relief.glb");

function GuardianLion({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.25, 0.7, 1.25]} />
        <meshStandardMaterial color="#8f7e69" roughness={0.88} />
      </mesh>
      <group position={[0, 0.7, 0]}>
        <mesh position={[0, 0.32, -0.08]} castShadow>
          <boxGeometry args={[0.52, 0.62, 0.75]} />
          <meshStandardMaterial color="#7d7264" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.76, 0.14]} castShadow>
          <sphereGeometry args={[0.3, 12, 12]} />
          <meshStandardMaterial color="#7d7264" roughness={0.9} />
        </mesh>
        {[-0.18, 0.18].map((lx, i) => (
          <mesh key={i} position={[lx, 0.35, 0.32]} castShadow>
            <cylinderGeometry args={[0.09, 0.11, 0.7, 8]} />
            <meshStandardMaterial color="#756b5d" roughness={0.9} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function HangingBell({
  position,
  bellIndex,
}: {
  position: [number, number, number];
  bellIndex: 0 | 1;
}) {
  const pivotRef = useRef<THREE.Group>(null);
  const angleRef = useRef(0);
  const velRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(0.05, delta);
    if (journeyStore.bellImpulses[bellIndex] > 0) {
      velRef.current += journeyStore.bellImpulses[bellIndex] * 3.8;
      journeyStore.bellImpulses[bellIndex] = 0;
    }
    const restore = -18 * angleRef.current - 2.6 * velRef.current;
    velRef.current += restore * dt;
    angleRef.current += velRef.current * dt;
    if (pivotRef.current) {
      pivotRef.current.rotation.z = angleRef.current;
    }
  });

  const triggerBell = () => {
    journeyStore.ringBell(bellIndex);
    templeAudio.playBell(bellIndex === 0 ? 0 : 4);
  };

  return (
    <group position={position}>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.8, 6]} />
        <meshStandardMaterial color="#c89a42" metalness={0.85} roughness={0.3} />
      </mesh>
      <group
        ref={pivotRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          triggerBell();
        }}
        onClick={(e) => {
          e.stopPropagation();
          triggerBell();
        }}
      >
        <mesh position={[0, -0.18, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.22, 0.34, 16]} />
          <meshStandardMaterial color="#d8a84e" metalness={0.88} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.36, 0]}>
          <sphereGeometry args={[0.05, 10, 10]} />
          <meshStandardMaterial color="#b3802c" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

function ThresholdKolamMesh() {
  const kolam = useMemo(() => buildThresholdKolam(), []);
  const strokeGeos = useMemo(() => {
    return kolam.strokes.map((pts) => {
      const curve = new THREE.CatmullRomCurve3(
        pts.map(([x, z]) => new THREE.Vector3(x, 0.032, z)),
        true
      );
      return new THREE.TubeGeometry(curve, pts.length, 0.02, 8, true);
    });
  }, [kolam]);

  useFrame(() => {
    // Threshold is progress 2.0 .. 3.0
    const p = journeyStore.progress;
    const thresholdP = THREE.MathUtils.clamp((p - 1.92) / 0.55, 0, 1);
    const reveal = Math.max(thresholdP * 1.15, journeyStore.kolamTraceProgress);

    const total = strokeGeos.length;
    strokeGeos.forEach((geo, idx) => {
      const indexCount = geo.index ? geo.index.count : geo.attributes.position.count;
      const start = idx / total;
      const end = (idx + 1) / total;
      const localReveal = THREE.MathUtils.clamp((reveal - start) / (end - start), 0, 1);
      geo.setDrawRange(0, Math.floor(indexCount * localReveal));
    });
  });

  return (
    <group position={[0, 0.005, 26.8]}>
      {/* Interactive invisible floor hit-plane for pointer tracing or taps */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.015, 0]}
        onPointerMove={(e) => {
          if (journeyStore.progress >= 1.7 && journeyStore.progress <= 3.1) {
            e.stopPropagation();
            journeyStore.advanceKolam(0.02);
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          journeyStore.advanceKolam(0.26);
          templeAudio.playSparkle(740);
        }}
      >
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {kolam.dots.map(([dx, dz], i) => (
        <mesh key={i} position={[dx, 0.028, dz]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.036, 12]} />
          <meshStandardMaterial
            color="#fffdf8"
            emissive="#ffe7ba"
            emissiveIntensity={0.48}
            roughness={0.9}
          />
        </mesh>
      ))}

      {strokeGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial
            color="#fbf6ec"
            emissive="#ffefd1"
            emissiveIntensity={0.4}
            roughness={0.85}
          />
        </mesh>
      ))}
    </group>
  );
}

function FamilyScrollMesh({
  position,
  scrollIndex,
  texture,
}: {
  position: [number, number, number];
  scrollIndex: 0 | 1;
  texture: THREE.CanvasTexture;
}) {
  const clothRef = useRef<THREE.Mesh>(null);
  const bottomRollerRef = useRef<THREE.Group>(null);
  const dragStartY = useRef<number | null>(null);
  const fullHeight = 2.36;
  const width = 1.62;

  useFrame(() => {
    // Families chapter spans progress 5.0 .. 6.0 — fully unroll early so sequential mobile panning views complete scrolls
    const p = journeyStore.progress;
    const scrollCurve = THREE.MathUtils.clamp((p - 4.84) / 0.28, 0.14, 1);
    const amount = Math.max(scrollCurve, journeyStore.scrollUnfurl[scrollIndex]);
    if (clothRef.current) {
      clothRef.current.scale.y = amount;
      clothRef.current.position.y = -(fullHeight * amount) * 0.5;
    }
    if (bottomRollerRef.current) {
      bottomRollerRef.current.position.y = -fullHeight * amount;
    }
  });

  return (
    <group
      position={position}
      onPointerDown={(e) => {
        e.stopPropagation();
        dragStartY.current = e.clientY;
      }}
      onPointerMove={(e) => {
        if (dragStartY.current !== null) {
          const dy = e.clientY - dragStartY.current;
          if (dy > 0) {
            journeyStore.advanceScrollUnfurl(scrollIndex, dy * 0.004);
            dragStartY.current = e.clientY;
          }
        }
      }}
      onPointerUp={() => {
        dragStartY.current = null;
      }}
      onClick={(e) => {
        e.stopPropagation();
        journeyStore.advanceScrollUnfurl(scrollIndex, 0.25);
        templeAudio.playSparkle(660);
      }}
    >
      {[-0.72, 0.72].map((cx, i) => (
        <mesh key={i} position={[cx, 0.85, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 1.7, 6]} />
          <meshStandardMaterial color="#e0b865" metalness={0.85} roughness={0.3} />
        </mesh>
      ))}

      <group position={[0, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.062, 0.062, width + 0.34, 16]} />
          <meshStandardMaterial color="#cfa04d" metalness={0.82} roughness={0.28} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * (width * 0.5 + 0.22), 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <coneGeometry args={[0.072, 0.15, 12]} />
            <meshStandardMaterial color="#e6be70" metalness={0.85} roughness={0.22} />
          </mesh>
        ))}
      </group>

      <mesh ref={clothRef} position={[0, -fullHeight * 0.5, 0]}>
        <planeGeometry args={[width, fullHeight]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.6}
          metalness={0.08}
          emissive="#3b0c16"
          emissiveIntensity={0.28}
          side={THREE.DoubleSide}
        />
      </mesh>

      <group ref={bottomRollerRef} position={[0, -fullHeight, 0.01]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.066, 0.066, width + 0.36, 16]} />
          <meshStandardMaterial color="#cfa04d" metalness={0.84} roughness={0.28} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * (width * 0.5 + 0.24), 0, 0]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <coneGeometry args={[0.074, 0.15, 12]} />
            <meshStandardMaterial color="#e6be70" metalness={0.85} roughness={0.22} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Detailed carved sandstone Shiva-Parvati (Somaskanda) shrine sculptures matching palm-leaf-invitation.png.
 */
function SanctumDeities() {
  return (
    <group position={[0, 0, -16.5]}>
      <mesh position={[0, 2.2, -0.7]}>
        <planeGeometry args={[3.4, 3.8]} />
        <meshBasicMaterial color="#090504" />
      </mesh>
      <mesh position={[0, 0.68, 0]} castShadow>
        <boxGeometry args={[2.6, 1.36, 1.35]} />
        <meshStandardMaterial color="#876c52" roughness={0.86} />
      </mesh>
      {/* Carved lotus plinth */}
      <mesh position={[0, 1.44, 0]}>
        <boxGeometry args={[1.95, 0.18, 0.96]} />
        <meshStandardMaterial color="#c4a27b" roughness={0.78} />
      </mesh>
      {/* Ornate Prabhavali halo arch behind deities */}
      <mesh position={[0, 2.35, -0.28]}>
        <torusGeometry args={[0.92, 0.07, 10, 28, Math.PI]} />
        <meshStandardMaterial color="#cba77c" roughness={0.68} />
      </mesh>
      {[-0.92, 0.92].map((px, i) => (
        <mesh key={i} position={[px, 1.92, -0.28]}>
          <cylinderGeometry args={[0.06, 0.08, 0.88, 10]} />
          <meshStandardMaterial color="#b99369" roughness={0.74} />
        </mesh>
      ))}

      {/* Shiva seated sculpture */}
      <group position={[-0.32, 1.53, 0]}>
        {/* Cross-legged base */}
        <mesh position={[0, 0.1, 0.06]} scale={[1.35, 0.55, 1]}>
          <sphereGeometry args={[0.26, 12, 10]} />
          <meshStandardMaterial color="#d4b38c" roughness={0.72} />
        </mesh>
        {/* Torso & broad shoulders */}
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.21, 0.16, 0.46, 12]} />
          <meshStandardMaterial color="#d6b792" roughness={0.7} />
        </mesh>
        {/* Four carved arms */}
        {[-0.25, 0.25].map((ax, i) => (
          <mesh key={i} position={[ax, 0.48, 0.02]} rotation={[0, 0, ax < 0 ? 0.45 : -0.45]}>
            <cylinderGeometry args={[0.048, 0.042, 0.42, 8]} />
            <meshStandardMaterial color="#cfb088" roughness={0.72} />
          </mesh>
        ))}
        {/* Head & tiered Kiritamukuta crown */}
        <mesh position={[0, 0.77, 0.02]}>
          <sphereGeometry args={[0.135, 12, 12]} />
          <meshStandardMaterial color="#dec09b" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.98, 0.02]}>
          <coneGeometry args={[0.1, 0.34, 12]} />
          <meshStandardMaterial color="#cfa97b" roughness={0.64} />
        </mesh>
      </group>

      {/* Parvati seated sculpture */}
      <group position={[0.42, 1.53, 0.04]}>
        <mesh position={[0, 0.09, 0.05]} scale={[1.25, 0.5, 0.95]}>
          <sphereGeometry args={[0.21, 12, 10]} />
          <meshStandardMaterial color="#d4b38c" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.16, 0.13, 0.38, 12]} />
          <meshStandardMaterial color="#d6b792" roughness={0.7} />
        </mesh>
        {[-0.2, 0.2].map((ax, i) => (
          <mesh key={i} position={[ax, 0.4, 0.02]} rotation={[0, 0, ax < 0 ? 0.38 : -0.38]}>
            <cylinderGeometry args={[0.038, 0.035, 0.34, 8]} />
            <meshStandardMaterial color="#cfb088" roughness={0.72} />
          </mesh>
        ))}
        <mesh position={[0, 0.65, 0.02]}>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshStandardMaterial color="#dec09b" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.84, 0.02]}>
          <coneGeometry args={[0.075, 0.26, 10]} />
          <meshStandardMaterial color="#cfa97b" roughness={0.64} />
        </mesh>
      </group>
    </group>
  );
}

export function ThresholdAndHall() {
  const { scene: pillarScene } = useGLTF("/models/temple-pillar.glb");
  const { scene: reliefScene } = useGLTF("/models/wall-relief.glb");

  // Tint real Zenodo pillars to warm dark carved granite matching pillar-hall.png
  const granitePillarScene = useMemo(() => {
    const clone = pillarScene.clone(true);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.material = new THREE.MeshStandardMaterial({
          color: "#6b5949",
          roughness: 0.9,
          metalness: 0.06,
        });
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return clone;
  }, [pillarScene]);

  // Tint real Mahabalipuram relief panels to cool blue-grey stone patina
  const tintedReliefScene = useMemo(() => {
    const clone = reliefScene.clone(true);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const m = (mesh.material as THREE.MeshStandardMaterial)?.clone();
        if (m) {
          m.color = new THREE.Color("#90a4ba");
          m.roughness = 0.86;
          mesh.material = m;
        }
      }
    });
    return clone;
  }, [reliefScene]);

  const tileTex = useMemo(() => createStoneTileTexture(10, 26), []);
  const ceilingTex = useMemo(() => createMandapamCeilingTexture(), []);
  const olaiTex1 = useMemo(
    () => createOlaiLeafTexture("With the blessings of the Almighty", "and our elders"),
    []
  );
  const olaiTex2 = useMemo(
    () => createOlaiLeafTexture("We invite you to share", "in Srinu & Madhavi's union"),
    []
  );
  const groomScrollTex = useMemo(() => createFamilyScrollTexture(FAMILY_SCROLLS.groom), []);
  const brideScrollTex = useMemo(() => createFamilyScrollTexture(FAMILY_SCROLLS.bride), []);

  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const cursorLightRef = useRef<THREE.PointLight>(null);
  const olaiLeafTopRef = useRef<THREE.Mesh>(null);
  const aisleLampRefs = useRef<(THREE.Mesh | null)[]>([]);
  const [olaiIndex, setOlaiIndex] = useState(0);

  const pillarZs = useMemo(() => [18, 13.5, 9, 4.5, 0, -4.5, -9, -13.5], []);
  const reliefZs = useMemo(() => [15.5, 6.5, -2.5], []);
  const jaaliZs = useMemo(() => [15.5, 10.5, 5.5, 0.5, -4.5], []);

  useFrame((state) => {
    const p = journeyStore.progress;

    // Doors swing open cleanly across end of Threshold (p = 2.42 -> 2.96)
    const doorT = THREE.MathUtils.clamp((p - 2.42) / 0.52, 0, 1);
    const doorAngle = doorT * 1.48;
    if (leftDoorRef.current) leftDoorRef.current.rotation.y = -doorAngle;
    if (rightDoorRef.current) rightDoorRef.current.rotation.y = doorAngle;

    // Warm pointer grazing lamp inside Pillar Hall (p = 2.6 .. 5.9)
    if (cursorLightRef.current) {
      const inHall = p >= 2.6 && p <= 5.95;
      cursorLightRef.current.visible = inHall;
      if (inHall) {
        const camZ = state.camera.position.z;
        cursorLightRef.current.position.set(
          journeyStore.pointerX * 4.4,
          1.7 + journeyStore.pointerY * 1.6,
          camZ - 4.8
        );
      }
    }

    // Sequential floor oil lamps along Pillar Hall (p = 3.0 .. 4.0)
    aisleLampRefs.current.forEach((flame, idx) => {
      if (!flame) return;
      const lightAt = 2.98 + Math.floor(idx / 2) * 0.12;
      flame.visible = p >= lightAt;
    });

    if (olaiLeafTopRef.current) {
      const openT = THREE.MathUtils.clamp((p - 4.0) / 0.5, 0, 1);
      olaiLeafTopRef.current.rotation.x = -0.35 - openT * 0.25;
    }
  });

  const doorStudRows = [0.55, 1.35, 2.15, 2.95];
  const doorStudCols = [0.35, 0.75, 1.15];

  return (
    <group>
      {/* THRESHOLD FLOOR & HALL FLOOR */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 6]} receiveShadow>
        <planeGeometry args={[12.5, 48]} />
        <meshStandardMaterial map={tileTex} roughness={0.82} />
      </mesh>

      {/* Symmetric White Rice-Flour Kolam */}
      <ThresholdKolamMesh />

      <GuardianLion position={[-2.45, 0, 24.4]} />
      <GuardianLion position={[2.45, 0, 24.4]} />

      {[0, 1, 2].map((s) => (
        <mesh key={s} position={[0, 0.1 + s * 0.14, 24.3 - s * 0.42]} receiveShadow>
          <boxGeometry args={[3.4, 0.16, 0.5]} />
          <meshStandardMaterial color="#6e5c4e" roughness={0.88} />
        </mesh>
      ))}

      <HangingBell position={[-1.08, 2.95, 24.3]} bellIndex={0} />
      <HangingBell position={[1.08, 2.95, 24.3]} bellIndex={1} />

      {/* Lush Banana Leaf Arches framing the heavy wooden doorway */}
      {[-1.72, 1.72].map((bx, side) => (
        <group
          key={side}
          position={[bx, 0, 23.3]}
          rotation={[0, side === 0 ? 0.25 : -0.25, 0]}
        >
          <mesh position={[0, 1.8, 0]} rotation={[0, 0, side === 0 ? -0.15 : 0.15]}>
            <boxGeometry args={[0.45, 3.6, 0.08]} />
            <meshStandardMaterial color="#589b32" roughness={0.55} />
          </mesh>
          <mesh
            position={[side === 0 ? 0.2 : -0.2, 3.45, 0]}
            rotation={[0, 0, side === 0 ? -0.75 : 0.75]}
          >
            <boxGeometry args={[0.42, 1.4, 0.06]} />
            <meshStandardMaterial color="#68af3a" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Heavy Brass-Studded Wooden Double Doors (z = 22.8) */}
      <group position={[0, 0.35, 22.8]}>
        <group ref={leftDoorRef} position={[-1.48, 0, 0]}>
          <mesh position={[0.74, 1.75, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.46, 3.5, 0.16]} />
            <meshStandardMaterial color="#3b2216" roughness={0.78} />
          </mesh>
          {doorStudRows.map((sy) =>
            doorStudCols.map((sx) => (
              <mesh key={`${sy}-${sx}`} position={[sx, sy, 0.1]}>
                <sphereGeometry args={[0.048, 10, 10]} />
                <meshStandardMaterial color="#dfaf52" metalness={0.9} roughness={0.22} />
              </mesh>
            ))
          )}
          <mesh position={[1.25, 1.7, 0.13]}>
            <torusGeometry args={[0.11, 0.022, 8, 20]} />
            <meshStandardMaterial color="#ebb854" metalness={0.92} roughness={0.2} />
          </mesh>
        </group>

        <group ref={rightDoorRef} position={[1.48, 0, 0]}>
          <mesh position={[-0.74, 1.75, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.46, 3.5, 0.16]} />
            <meshStandardMaterial color="#3b2216" roughness={0.78} />
          </mesh>
          {doorStudRows.map((sy) =>
            doorStudCols.map((sx) => (
              <mesh key={`${sy}-${sx}`} position={[-sx, sy, 0.1]}>
                <sphereGeometry args={[0.048, 10, 10]} />
                <meshStandardMaterial color="#dfaf52" metalness={0.9} roughness={0.22} />
              </mesh>
            ))
          )}
          <mesh position={[-1.25, 1.7, 0.13]}>
            <torusGeometry args={[0.11, 0.022, 8, 20]} />
            <meshStandardMaterial color="#ebb854" metalness={0.92} roughness={0.2} />
          </mesh>
        </group>
      </group>

      {/* PILLAR HALL ARCHITECTURE (z = 22 .. -17.5) */}
      <group>
        <pointLight
          ref={cursorLightRef}
          color="#ffbd6b"
          intensity={14}
          distance={16}
          decay={1.6}
          visible={false}
        />

        <pointLight
          position={[0, 2.2, -14.8]}
          color="#ffae58"
          intensity={18}
          distance={18}
          decay={1.5}
        />

        {[-5.55, 5.55].map((wx, wi) => (
          <mesh key={wi} position={[wx, 2.75, 2.2]} receiveShadow>
            <boxGeometry args={[0.5, 5.6, 40]} />
            <meshStandardMaterial color="#342922" roughness={0.94} />
          </mesh>
        ))}

        <mesh position={[0, 2.75, -17.6]} receiveShadow>
          <boxGeometry args={[11.6, 5.6, 0.6]} />
          <meshStandardMaterial color="#271d18" roughness={0.92} />
        </mesh>

        <mesh position={[0, 5.55, 2.2]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[11.2, 40]} />
          <meshStandardMaterial map={ceilingTex} roughness={0.78} />
        </mesh>
        {pillarZs.map((pz, idx) => (
          <mesh key={`beam-${idx}`} position={[0, 5.12, pz]}>
            <boxGeometry args={[11.1, 0.55, 0.72]} />
            <meshStandardMaterial color="#362c25" roughness={0.9} />
          </mesh>
        ))}

        {/* Two rows of Dark Weathered Granite Hindu Temple Pillars */}
        {pillarZs.map((pz, idx) => (
          <React.Fragment key={`pillars-${idx}`}>
            <group position={[-3.05, 0, pz]} scale={1.1}>
              <Clone object={granitePillarScene} />
            </group>
            <group position={[3.05, 0, pz]} scale={1.1} rotation={[0, Math.PI, 0]}>
              <Clone object={granitePillarScene} />
            </group>
            {[-1.55, 1.55].map((lx, side) => {
              const flatIdx = idx * 2 + side;
              return (
                <group key={side} position={[lx, 0.04, pz]}>
                  <mesh>
                    <cylinderGeometry args={[0.1, 0.06, 0.06, 10]} />
                    <meshStandardMaterial color="#872e21" roughness={0.8} />
                  </mesh>
                  <mesh
                    ref={(el) => {
                      aisleLampRefs.current[flatIdx] = el;
                    }}
                    position={[0, 0.08, 0]}
                    visible={false}
                  >
                    <coneGeometry args={[0.03, 0.1, 8]} />
                    <meshStandardMaterial
                      color="#ffe08c"
                      emissive="#ff9c2a"
                      emissiveIntensity={4.5}
                    />
                  </mesh>
                </group>
              );
            })}
          </React.Fragment>
        ))}

        {/* Cool Blue-Grey Mahabalipuram Wall Reliefs */}
        {reliefZs.map((rz, i) => (
          <React.Fragment key={`relief-${i}`}>
            <group position={[-5.18, 0.55, rz]} rotation={[0, Math.PI / 2, 0]}>
              <Clone object={tintedReliefScene} />
            </group>
            <group position={[5.18, 0.55, rz]} rotation={[0, -Math.PI / 2, 0]}>
              <Clone object={tintedReliefScene} />
            </group>
          </React.Fragment>
        ))}

        {/* Glowing Jaali Lattice Windows & Slanted Volumetric God Rays */}
        {jaaliZs.map((jz, i) => (
          <React.Fragment key={`jaali-${i}`}>
            {[-1, 1].map((side) => (
              <group key={side} position={[side * 5.26, 3.65, jz]}>
                <mesh rotation={[0, side === -1 ? Math.PI / 2 : -Math.PI / 2, 0]}>
                  <planeGeometry args={[0.9, 1.35]} />
                  <meshBasicMaterial color="#fff1d0" />
                </mesh>
                <mesh
                  position={[side === -1 ? 1.55 : -1.55, -1.65, 0]}
                  rotation={[0, 0, side === -1 ? 0.62 : -0.62]}
                >
                  <cylinderGeometry args={[0.38, 1.15, 4.6, 12, 1, true]} />
                  <meshBasicMaterial
                    color="#ffe7b5"
                    transparent
                    opacity={0.075}
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
            ))}
          </React.Fragment>
        ))}

        <SanctumDeities />

        {/* OLAI CHUVADI PALM-LEAF LECTERN */}
        <group
          position={[0, 0, -13.9]}
          onClick={(e) => {
            e.stopPropagation();
            setOlaiIndex((v) => (v + 1) % 2);
            templeAudio.playSparkle(580);
          }}
        >
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.42, 0.5, 0.12, 18]} />
            <meshStandardMaterial color="#18120e" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[0.07, 0.11, 0.92, 14]} />
            <meshStandardMaterial color="#18120e" roughness={0.58} />
          </mesh>
          <mesh position={[0, 1.02, 0]} rotation={[-0.35, 0, 0]}>
            <boxGeometry args={[2.15, 0.56, 0.1]} />
            <meshStandardMaterial color="#16110e" roughness={0.65} />
          </mesh>
          <mesh ref={olaiLeafTopRef} position={[0, 1.04, 0.07]} rotation={[-0.35, 0, 0]}>
            <planeGeometry args={[1.82, 0.42]} />
            <meshStandardMaterial
              map={olaiIndex === 0 ? olaiTex1 : olaiTex2}
              roughness={0.58}
            />
          </mesh>
        </group>

        {/* TWO UNROLLING MAROON FAMILY SCROLLS centered clear of right chapter rail */}
        <FamilyScrollMesh position={[-1.78, 3.16, -14.7]} scrollIndex={0} texture={groomScrollTex} />
        <FamilyScrollMesh position={[1.78, 3.16, -14.7]} scrollIndex={1} texture={brideScrollTex} />
      </group>
    </group>
  );
}
