"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Clone, useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import {
  FEAST_MENU,
  MUHURTHAM_MEDALLIONS,
  STORY_MOMENTS,
  type FeastDish,
  type MedallionInfo,
} from "@/data/wedding";
import { journeyStore } from "@/lib/journeyStore";
import { templeAudio } from "@/lib/audio";
import { PaintedGopuram } from "./GopuramAssembly";
import {
  createBananaLeafTexture,
  createCarvedPillarTexture,
  createCarvedTempleStoneTexture,
  createDishTexture,
  createShrineStoneTexture,
  createStoneTileTexture,
  createStripedWallTexture,
  createTimberTableTexture,
  ensureCylindricalUVs,
} from "@/lib/proceduralTextures";
import { MangoLeafToranam, PillarFlowerGarland, PurnaKumbhamPot } from "./TeluguDecor";

useGLTF.preload("/models/kutthu-vilakku.glb");
useGLTF.preload("/models/temple-pillar.glb");

function createMedallionTexture(info: MedallionInfo, isBack = false): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, 512, 640);

  const drawArch = (inset: number) => {
    const l = inset;
    const r = 512 - inset;
    const b = 640 - inset;
    ctx.beginPath();
    ctx.moveTo(l, b);
    ctx.lineTo(l, 220);
    ctx.quadraticCurveTo(l, 125, 256, inset + 12);
    ctx.quadraticCurveTo(r, 125, r, 220);
    ctx.lineTo(r, b);
    ctx.closePath();
  };

  drawArch(12);
  const grad = ctx.createLinearGradient(0, 0, 0, 640);
  grad.addColorStop(0, isBack ? "#411019" : "#6b1b29");
  grad.addColorStop(1, isBack ? "#2f0b12" : "#4a121c");
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = 10;
  ctx.strokeStyle = "#e6c37b";
  ctx.stroke();

  drawArch(28);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(230, 195, 123, 0.55)";
  ctx.stroke();

  ctx.fillStyle = "#ecd193";
  ctx.beginPath();
  ctx.ellipse(256, 122, 11, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(242, 126, 8, 14, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(270, 126, 8, 14, 0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = "center";
  if (!isBack) {
    ctx.fillStyle = "#e3c07c";
    ctx.font = "600 26px system-ui, sans-serif";
    ctx.fillText(info.label, 256, 222);

    ctx.fillStyle = "#faecc8";
    ctx.font = "500 108px Georgia, serif";
    ctx.fillText(info.primary, 256, 354);

    ctx.fillStyle = "#e8cb92";
    ctx.font = "italic 400 38px Georgia, serif";
    ctx.fillText(info.secondary, 256, 434);

    ctx.strokeStyle = "rgba(230, 195, 123, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(156, 488);
    ctx.lineTo(356, 488);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#e3c07c";
    ctx.font = "600 28px system-ui, sans-serif";
    ctx.fillText(info.backTitle.toUpperCase(), 256, 240);

    ctx.fillStyle = "#faecc8";
    ctx.font = "italic 400 34px Georgia, serif";
    const words = info.backDetail.split(" ");
    let line = "";
    let y = 330;
    for (const w of words) {
      if ((line + " " + w).length > 22) {
        ctx.fillText(line, 256, y);
        line = w;
        y += 46;
      } else {
        line = line ? line + " " + w : w;
      }
    }
    if (line) ctx.fillText(line, 256, y);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Our Story: 5 fixed brass-framed posters mounted along a courtyard stone garland wall
 * at x = -7.0, -3.5, 0, +3.5, +7.0 while the camera tracks laterally beside them!
 * Never zooms inside or through a poster frame.
 */
function OurStoryGarland() {
  const storyTextures = useTexture(STORY_MOMENTS.map((m) => m.image));
  const garlandGroupRef = useRef<THREE.Group>(null);
  const frameRefs = useRef<(THREE.Group | null)[]>([]);
  const swayOffsets = useRef<number[]>(STORY_MOMENTS.map(() => 0));
  const dragIdxRef = useRef<number | null>(null);
  const dragStartX = useRef(0);
  const didDragRef = useRef(false);

  storyTextures.forEach((t) => {
    t.colorSpace = THREE.SRGBColorSpace;
  });

  const flowers = useMemo(() => {
    const list: { x: number; y: number; color: string }[] = [];
    for (let i = -46; i <= 46; i++) {
      const x = i * 0.42;
      const sag = Math.cos((x / 20) * (Math.PI / 2)) * -0.22;
      list.push({
        x,
        y: 3.15 + sag,
        color: i % 8 === 0 ? "#e89226" : "#f4f2ea",
      });
    }
    return list;
  }, []);

  const posterXs = useMemo(() => [-7.0, -3.5, 0.0, 3.5, 7.0], []);

  useFrame((_, delta) => {
    const p = journeyStore.progress;
    const visible = p >= 5.65 && p <= 7.02;
    if (garlandGroupRef.current) {
      garlandGroupRef.current.visible = visible;
    }
    if (!visible) return;

    // Determine active story moment from camera lateral progress (6.05 .. 6.88)
    const rawT = THREE.MathUtils.clamp((p - 6.05) / 0.83, 0, 1);
    const activeMoment = Math.min(
      STORY_MOMENTS.length - 1,
      Math.max(0, Math.round(rawT * (STORY_MOMENTS.length - 1)))
    );
    if (journeyStore.storyMomentIndex !== activeMoment) {
      journeyStore.storyMomentIndex = activeMoment;
      journeyStore.emit();
    }

    STORY_MOMENTS.forEach((_, idx) => {
      const ref = frameRefs.current[idx];
      if (!ref) return;
      swayOffsets.current[idx] = THREE.MathUtils.lerp(
        swayOffsets.current[idx],
        0,
        Math.min(1, delta * 5)
      );
      ref.rotation.z = swayOffsets.current[idx];
    });
  });

  return (
    <group ref={garlandGroupRef} position={[0, 0, -31.5]}>
      {/* Jasmine & marigold horizontal garland spanning wall-to-wall */}
      {flowers.map((f, i) => (
        <mesh key={i} position={[f.x, f.y, 0]}>
          <sphereGeometry args={[f.color === "#e89226" ? 0.085 : 0.06, 8, 8]} />
          <meshStandardMaterial color={f.color} roughness={0.65} />
        </mesh>
      ))}

      {/* Brass-framed wedding posters fixed along the garland wall */}
      {STORY_MOMENTS.map((moment, idx) => {
        const isLandscape = idx === 0 || idx === 3;
        const w = isLandscape ? 2.15 : 1.68;
        const h = isLandscape ? 1.52 : 2.02;
        return (
          <group
            key={moment.id}
            ref={(el) => {
              frameRefs.current[idx] = el;
            }}
            position={[posterXs[idx], 2.0, 0]}
            onPointerDown={(e) => {
              e.stopPropagation();
              dragIdxRef.current = idx;
              dragStartX.current = e.clientX;
              didDragRef.current = false;
            }}
            onPointerMove={(e) => {
              if (dragIdxRef.current === idx) {
                const dx = e.clientX - dragStartX.current;
                if (Math.abs(dx) > 4) didDragRef.current = true;
                swayOffsets.current[idx] = THREE.MathUtils.clamp(dx * 0.004, -0.35, 0.35);
              }
            }}
            onPointerUp={() => {
              dragIdxRef.current = null;
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (!didDragRef.current) {
                journeyStore.openGallery(idx);
              }
            }}
          >
            <mesh position={[0, h * 0.5 + 0.55, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 1.1, 6]} />
              <meshStandardMaterial color="#d9b265" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh castShadow>
              <boxGeometry args={[w + 0.14, h + 0.14, 0.06]} />
              <meshStandardMaterial
                color="#e5b865"
                emissive="#ffae42"
                emissiveIntensity={0.35}
                metalness={0.82}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0, 0, 0.036]}>
              <planeGeometry args={[w, h]} />
              <meshStandardMaterial map={storyTextures[idx]} roughness={0.4} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function MuhurthamSanctum({ brassLamp }: { brassLamp: THREE.Object3D }) {
  const groupRef = useRef<THREE.Group>(null);
  const [litWicks, setLitWicks] = useState<boolean[]>(journeyStore.litWicks);
  const medallionRefs = useRef<(THREE.Group | null)[]>([]);
  const flameRefs = useRef<(THREE.Mesh | null)[]>([]);

  const medallionFronts = useMemo(
    () => MUHURTHAM_MEDALLIONS.map((m) => createMedallionTexture(m, false)),
    []
  );
  const medallionBacks = useMemo(
    () => MUHURTHAM_MEDALLIONS.map((m) => createMedallionTexture(m, true)),
    []
  );

  useEffect(() => {
    return journeyStore.subscribe(() => {
      setLitWicks([...journeyStore.litWicks]);
    });
  }, []);

  useFrame((state, delta) => {
    const p = journeyStore.progress;
    const visible = p >= 6.85 && p <= 8.15;
    if (groupRef.current) {
      groupRef.current.visible = visible;
    }
    if (!visible) return;

    // Reveal all 5 wicks & medallions cleanly while Muhurtham camera holds steady (p: 7.20 .. 7.65), before camera glides onward at p >= 7.84
    if (p >= 7.2 && p <= 8.1) {
      const localT = THREE.MathUtils.clamp((p - 7.2) / 0.45, 0, 1);
      const targetLit = Math.min(5, Math.floor(localT * 5.2));
      for (let i = 0; i < targetLit; i++) {
        if (!journeyStore.litWicks[i]) {
          journeyStore.lightWick(i);
        }
      }
    }

    const t = state.clock.elapsedTime;
    flameRefs.current.forEach((f, i) => {
      if (!f) return;
      const s = 1 + Math.sin(t * 9 + i * 1.4) * 0.14;
      f.scale.set(1, s, 1);
    });

    medallionRefs.current.forEach((g, idx) => {
      if (!g) return;
      const targetScale = journeyStore.litWicks[idx] ? 1 : 0.001;
      g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, targetScale, Math.min(1, delta * 9)));
      const targetRotY = journeyStore.flippedMedallions[idx] ? Math.PI : 0;
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, Math.min(1, delta * 8));
    });
  });

  const wickAngles = [0, 1.256, 2.513, 3.77, 5.026];
  const medallionPositions: [number, number, number][] = [
    [-1.42, 4.05, -0.35],
    [0, 4.15, -0.35],
    [1.42, 4.05, -0.35],
    [-0.74, 2.75, -0.35],
    [0.74, 2.75, -0.35],
  ];

  const activateWick = (idx: number) => {
    const litNow = journeyStore.lightWick(idx);
    if (litNow) {
      templeAudio.playSparkle(520 + idx * 90);
    }
  };

  return (
    <group ref={groupRef} position={[0, 0, -42.5]}>
      {/* Floral rangoli base under lamp */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.92, 1.38, 32]} />
        <meshStandardMaterial color="#b3392b" roughness={0.7} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.022, 0]}>
        <ringGeometry args={[0.4, 0.88, 32]} />
        <meshStandardMaterial color="#f0d9b2" roughness={0.8} />
      </mesh>

      {/* Flanking Purna Kumbham Kalasham welcome pots */}
      <PurnaKumbhamPot position={[-1.6, 0.02, 0.25]} scale={0.95} />
      <PurnaKumbhamPot position={[1.6, 0.02, 0.25]} scale={0.95} />

      {/* Elevated gleaming golden brass Kutthu Vilakku above bottom countdown */}
      <group
        position={[0, 0.45, 0]}
        scale={1.12}
        onClick={(e) => {
          e.stopPropagation();
          const idx = journeyStore.lightNextUnlitWick();
          if (idx !== -1) templeAudio.playSparkle(560 + idx * 80);
        }}
      >
        <Clone object={brassLamp} />
      </group>

      <pointLight
        position={[0, 1.98, 0.25]}
        color="#ffaa42"
        intensity={litWicks.filter(Boolean).length * 2.8 + 2.0}
        distance={14}
        decay={1.6}
      />

      {/* 5 Interactive Wicks */}
      {wickAngles.map((ang, i) => {
        const wx = Math.sin(ang) * 0.28;
        const wz = Math.cos(ang) * 0.28;
        const isLit = litWicks[i];
        return (
          <group
            key={i}
            position={[wx, 1.76, wz]}
            onPointerOver={(e) => {
              e.stopPropagation();
              activateWick(i);
            }}
            onClick={(e) => {
              e.stopPropagation();
              activateWick(i);
            }}
          >
            <mesh visible={false}>
              <sphereGeometry args={[0.2, 8, 8]} />
              <meshBasicMaterial />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.015, 0.02, 0.06, 6]} />
              <meshStandardMaterial color="#d8c39b" />
            </mesh>
            <mesh
              ref={(el) => {
                flameRefs.current[i] = el;
              }}
              position={[0, 0.09, 0]}
              visible={isLit}
            >
              <coneGeometry args={[0.042, 0.16, 10]} />
              <meshStandardMaterial
                color="#fff3b5"
                emissive="#ff9f2e"
                emissiveIntensity={5.5}
              />
            </mesh>
          </group>
        );
      })}

      {/* 5 Hanging Maroon & Gold Arched Medallions */}
      {MUHURTHAM_MEDALLIONS.map((m, idx) => (
        <group
          key={m.id}
          ref={(el) => {
            medallionRefs.current[idx] = el;
          }}
          position={medallionPositions[idx]}
          scale={0.001}
          onClick={(e) => {
            e.stopPropagation();
            if (litWicks[idx]) {
              journeyStore.toggleMedallion(idx);
              templeAudio.playSparkle(780);
            }
          }}
        >
          <mesh position={[0, 1.25, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 1.5, 6]} />
            <meshStandardMaterial color="#e0b868" metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh>
            <planeGeometry args={[1.16, 1.44]} />
            <meshStandardMaterial
              map={medallionFronts[idx]}
              transparent
              alphaTest={0.1}
              emissive="#45101a"
              emissiveIntensity={0.42}
              roughness={0.45}
            />
          </mesh>
          <mesh rotation={[0, Math.PI, 0]} position={[0, 0, -0.01]}>
            <planeGeometry args={[1.16, 1.44]} />
            <meshStandardMaterial
              map={medallionBacks[idx]}
              transparent
              alphaTest={0.1}
              emissive="#3b0c15"
              emissiveIntensity={0.4}
              roughness={0.45}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function VenueMiniatureDiorama() {
  const groupRef = useRef<THREE.Group>(null);
  const turntableRef = useRef<THREE.Group>(null);
  const pinRef = useRef<THREE.Group>(null);
  const dragRef = useRef<{ startX: number; startAngle: number } | null>(null);
  const stripedTex = useMemo(() => createStripedWallTexture(), []);

  useFrame((state, delta) => {
    const p = journeyStore.progress;
    const visible = p >= 8.75 && p <= 10.12;
    if (groupRef.current) groupRef.current.visible = visible;
    if (!visible) return;

    if (turntableRef.current) {
      turntableRef.current.rotation.y = THREE.MathUtils.lerp(
        turntableRef.current.rotation.y,
        journeyStore.venueTargetRotation,
        Math.min(1, delta * 7)
      );
    }
    if (pinRef.current) {
      pinRef.current.position.y = 1.22 + Math.sin(state.clock.elapsedTime * 3.2) * 0.06;
    }
  });

  return (
    <group ref={groupRef} position={[-0.75, 0, -53.8]}>
      {/* Polished dark wood & flat golden brass turntable pedestal */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.55, 1.65, 0.28, 36]} />
        <meshStandardMaterial color="#25130f" roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.54, 0.032, 12, 48]} />
        <meshStandardMaterial color="#dfb66b" metalness={0.85} roughness={0.25} />
      </mesh>

      <group
        ref={turntableRef}
        position={[0, 0.34, 0]}
        onPointerDown={(e) => {
          e.stopPropagation();
          dragRef.current = {
            startX: e.clientX,
            startAngle: journeyStore.venueTargetRotation,
          };
        }}
        onPointerMove={(e) => {
          if (dragRef.current) {
            const dx = e.clientX - dragRef.current.startX;
            journeyStore.venueTargetRotation = dragRef.current.startAngle + dx * 0.012;
          }
        }}
        onPointerUp={() => {
          dragRef.current = null;
        }}
        onPointerLeave={() => {
          dragRef.current = null;
        }}
      >
        <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.16, 2.3]} />
          <meshStandardMaterial color="#8d5d33" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.17, 0]} receiveShadow>
          <boxGeometry args={[2.32, 0.03, 2.12]} />
          <meshStandardMaterial color="#a8947b" roughness={0.8} />
        </mesh>

        <PaintedGopuram position={[-0.45, 0.18, -0.35]} scale={0.115} withPortalGap />

        {/* Miniature Striped Compound Wall */}
        <mesh position={[0, 0.34, 0.96]}>
          <boxGeometry args={[2.3, 0.3, 0.08]} />
          <meshStandardMaterial map={stripedTex} roughness={0.85} />
        </mesh>
        <mesh position={[-1.12, 0.34, 0]}>
          <boxGeometry args={[0.08, 0.3, 1.98]} />
          <meshStandardMaterial map={stripedTex} roughness={0.85} />
        </mesh>
        <mesh position={[1.12, 0.34, 0]}>
          <boxGeometry args={[0.08, 0.3, 1.98]} />
          <meshStandardMaterial map={stripedTex} roughness={0.85} />
        </mesh>

        {/* Miniature Kalyana Mandapam Pavilion */}
        <group position={[0.62, 0.18, -0.2]}>
          <mesh position={[0, 0.56, 0]}>
            <boxGeometry args={[0.92, 0.12, 0.86]} />
            <meshStandardMaterial color="#7d6b56" roughness={0.8} />
          </mesh>
          {[-0.36, 0.36].map((px) =>
            [-0.34, 0.34].map((pz) => (
              <mesh key={`${px}-${pz}`} position={[px, 0.28, pz]}>
                <cylinderGeometry args={[0.045, 0.055, 0.52, 8]} />
                <meshStandardMaterial color="#9c866d" roughness={0.8} />
              </mesh>
            ))
          )}
        </group>

        {/* Miniature Turquoise Tank */}
        <mesh position={[0.62, 0.19, 0.52]}>
          <boxGeometry args={[0.72, 0.02, 0.5]} />
          <meshStandardMaterial color="#278fa2" roughness={0.25} metalness={0.2} />
        </mesh>

        {/* Mini courtyard palms */}
        {[
          [-0.9, 0.18, 0.6],
          [0.95, 0.18, -0.78],
        ].map(([px, py, pz], i) => (
          <group key={i} position={[px, py, pz]}>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.02, 0.03, 0.44, 6]} />
              <meshStandardMaterial color="#6e5a4a" />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <dodecahedronGeometry args={[0.14, 0]} />
              <meshStandardMaterial color="#4c7c48" />
            </mesh>
          </group>
        ))}

        {/* Red 3D Map Pin */}
        <group ref={pinRef} position={[0.62, 1.22, -0.2]}>
          <mesh position={[0, 0.08, 0]}>
            <sphereGeometry args={[0.1, 14, 14]} />
            <meshStandardMaterial color="#df3838" emissive="#8f1414" emissiveIntensity={0.45} />
          </mesh>
          <mesh position={[0, -0.05, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.075, 0.16, 12]} />
            <meshStandardMaterial color="#df3838" />
          </mesh>
          <mesh position={[0, 0.09, 0.08]}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      </group>
    </group>
  );
}

interface DishTexturesMap {
  rice: THREE.CanvasTexture;
  appalam: THREE.CanvasTexture;
  poriyal: THREE.CanvasTexture;
  kootu: THREE.CanvasTexture;
  sambar: THREE.CanvasTexture;
  rasam: THREE.CanvasTexture;
  vada: THREE.CanvasTexture;
  pickle: THREE.CanvasTexture;
  payasam: THREE.CanvasTexture;
}

function DishVisual({
  dish,
  visible,
  textures,
}: {
  dish: FeastDish;
  visible: boolean;
  textures: DishTexturesMap;
}) {
  if (!visible) return null;
  const [x, y, z] = dish.position;

  switch (dish.kind) {
    case "pinch":
      return (
        <mesh position={[x, y, z]}>
          <coneGeometry args={[0.036, 0.032, 10]} />
          <meshStandardMaterial color="#f7f6f1" roughness={0.55} />
        </mesh>
      );
    case "pickle":
      return (
        <mesh position={[x, y, z]} scale={[1.1, 0.45, 1]}>
          <sphereGeometry args={[0.052, 12, 10]} />
          <meshStandardMaterial map={textures.pickle} roughness={0.32} />
        </mesh>
      );
    case "scoop": {
      const isPoriyal = dish.id === "poriyal";
      return (
        <mesh position={[x, y, z]} scale={[1.14, 0.48, 1.04]}>
          <sphereGeometry args={[0.105, 16, 12]} />
          <meshStandardMaterial
            map={isPoriyal ? textures.poriyal : textures.kootu}
            roughness={0.78}
          />
        </mesh>
      );
    }
    case "cup": {
      const isPayasam = dish.id === "payasam";
      return (
        <group position={[x, y, z]}>
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.095, 0.072, 0.058, 18]} />
            <meshStandardMaterial
              color={isPayasam ? "#211812" : "#a8987a"}
              metalness={0.68}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0.046, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.084, 18]} />
            <meshStandardMaterial
              map={isPayasam ? textures.payasam : undefined}
              color={isPayasam ? "#ffffff" : "#f3ebd6"}
              roughness={0.24}
            />
          </mesh>
        </group>
      );
    }
    case "vada":
      return (
        <mesh position={[x, y + 0.008, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.072, 0.032, 14, 24]} />
          <meshStandardMaterial map={textures.vada} roughness={0.72} />
        </mesh>
      );
    case "appalam":
      // Lies FLAT on the banana leaf! (cylinderGeometry is already Y-axis upright)
      return (
        <mesh position={[x, y - 0.006, z]} receiveShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.01, 28]} />
          <meshStandardMaterial map={textures.appalam} roughness={0.84} />
        </mesh>
      );
    case "rice":
      return (
        <group position={[x, y - 0.01, z]}>
          <mesh scale={[1.12, 0.44, 1.02]}>
            <sphereGeometry args={[0.245, 22, 14]} />
            <meshStandardMaterial map={textures.rice} roughness={0.86} />
          </mesh>
          {/* Warm ghee pool & curry leaf */}
          <mesh position={[0, 0.105, 0]} scale={[1.18, 0.22, 1]}>
            <sphereGeometry args={[0.092, 16, 10]} />
            <meshStandardMaterial color="#ebb038" roughness={0.18} metalness={0.05} />
          </mesh>
        </group>
      );
    case "curry":
      return (
        <group position={[x, y - 0.008, z]}>
          <mesh scale={[1.15, 0.22, 1.02]}>
            <sphereGeometry args={[0.175, 18, 12]} />
            <meshStandardMaterial map={textures.sambar} roughness={0.35} />
          </mesh>
          {/* Drumstick pieces */}
          <mesh position={[0.035, 0.032, 0.01]} rotation={[0.1, 0.5, Math.PI / 2]}>
            <cylinderGeometry args={[0.013, 0.013, 0.12, 8]} />
            <meshStandardMaterial color="#4e7c2f" />
          </mesh>
          <mesh position={[-0.035, 0.032, -0.02]} rotation={[-0.1, -0.4, Math.PI / 2]}>
            <cylinderGeometry args={[0.013, 0.013, 0.1, 8]} />
            <meshStandardMaterial color="#588a35" />
          </mesh>
        </group>
      );
    case "liquid":
      return (
        <mesh position={[x, y - 0.005, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.15, 22]} />
          <meshStandardMaterial
            map={textures.rasam}
            roughness={0.22}
            transparent
            opacity={0.92}
          />
        </mesh>
      );
  }
}

function FeastTableScene() {
  const groupRef = useRef<THREE.Group>(null);
  const tableTex = useMemo(() => createTimberTableTexture(), []);
  const leafTex = useMemo(() => createBananaLeafTexture(), []);
  const dishTextures = useMemo<DishTexturesMap>(
    () => ({
      rice: createDishTexture("rice"),
      appalam: createDishTexture("appalam"),
      poriyal: createDishTexture("poriyal"),
      kootu: createDishTexture("kootu"),
      sambar: createDishTexture("sambar"),
      rasam: createDishTexture("rasam"),
      vada: createDishTexture("vada"),
      pickle: createDishTexture("pickle"),
      payasam: createDishTexture("payasam"),
    }),
    []
  );

  const [served, setServed] = useState(journeyStore.servedCount);
  const lastScrollServedRef = useRef(0);

  useEffect(() => {
    return journeyStore.subscribe(() => {
      setServed(journeyStore.servedCount);
    });
  }, []);

  useFrame(() => {
    const p = journeyStore.progress;
    const visible = p >= 9.85 && p <= 11.12;
    if (groupRef.current) groupRef.current.visible = visible;
    if (!visible) return;

    // Scrolling through Feast (p: 10.05 .. 10.85) automatically serves the dishes 1..11!
    if (p >= 10.05 && p <= 10.88) {
      const t = THREE.MathUtils.clamp((p - 10.05) / 0.78, 0, 1);
      const scrollTarget = Math.min(FEAST_MENU.length, Math.floor(t * (FEAST_MENU.length + 0.5)));
      if (scrollTarget !== lastScrollServedRef.current && scrollTarget > journeyStore.servedCount) {
        lastScrollServedRef.current = scrollTarget;
        journeyStore.servedCount = scrollTarget;
        journeyStore.emit();
      }
    }
  });

  const leafGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(1.36, -0.55);
    shape.lineTo(-0.75, -0.55);
    shape.quadraticCurveTo(-1.15, -0.52, -1.32, -0.05);
    shape.quadraticCurveTo(-1.12, 0.50, -0.35, 0.56);
    shape.lineTo(1.34, 0.56);
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape, 28);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      uvs[i * 2] = (pos.getX(i) + 1.32) / 2.68;
      uvs[i * 2 + 1] = (pos.getZ(i) + 0.56) / 1.12;
    }
    geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    return geo;
  }, []);

  return (
    <group ref={groupRef} position={[0, 0, -56.6]}>
      <pointLight position={[0, 3.0, 0.4]} color="#ffe9c8" intensity={18} distance={8} decay={1.4} />

      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.45, 0.12, 1.95]} />
        <meshStandardMaterial map={tableTex} roughness={0.42} metalness={0.08} />
      </mesh>
      {[-1.4, 1.4].map((tx) =>
        [-0.75, 0.75].map((tz) => (
          <mesh key={`${tx}-${tz}`} position={[tx, 0.35, tz]}>
            <boxGeometry args={[0.12, 0.7, 0.12]} />
            <meshStandardMaterial color="#301208" roughness={0.6} />
          </mesh>
        ))
      )}

      {/* Interactive Banana Leaf */}
      <group
        position={[-0.08, 0.79, 0.04]}
        onClick={(e) => {
          e.stopPropagation();
          const servedNext = journeyStore.serveNextDish(FEAST_MENU.length);
          if (servedNext) templeAudio.playSparkle(520 + journeyStore.servedCount * 35);
        }}
      >
        <mesh geometry={leafGeo} receiveShadow>
          <meshStandardMaterial map={leafTex} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>

        {FEAST_MENU.map((dish, idx) => (
          <DishVisual
            key={dish.id}
            dish={dish}
            visible={idx < served}
            textures={dishTextures}
          />
        ))}
      </group>

      {/* Brass tumbler */}
      <group position={[1.38, 0.89, -0.52]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.09, 0.072, 0.22, 20]} />
          <meshStandardMaterial color="#d29642" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.082, 18]} />
          <meshStandardMaterial color="#e8eef5" roughness={0.15} />
        </mesh>
      </group>
    </group>
  );
}

function RsvpShrineGroup({ brassLamp }: { brassLamp: THREE.Object3D }) {
  const groupRef = useRef<THREE.Group>(null);
  const shrineStoneTex = useMemo(() => createShrineStoneTexture(), []);

  useFrame(() => {
    const p = journeyStore.progress;
    // Strictly scoped to RSVP chapter (10.88 .. 12.12) so it NEVER blocks Blessings or Thousand Lamps!
    if (groupRef.current) {
      groupRef.current.visible = p >= 10.88 && p <= 12.12;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -61.8]}>
      <pointLight position={[0, 2.2, 1.4]} color="#ffb866" intensity={18} distance={10} decay={1.5} />
      <mesh position={[0, 2.25, -0.15]} castShadow>
        <boxGeometry args={[4.2, 4.5, 0.36]} />
        <meshStandardMaterial map={shrineStoneTex} roughness={0.82} />
      </mesh>
      <mesh position={[0, 4.55, 0]}>
        <boxGeometry args={[4.75, 0.34, 0.65]} />
        <meshStandardMaterial color="#2a201b" roughness={0.82} />
      </mesh>
      {[-1.95, 1.95].map((px, i) => (
        <mesh key={i} position={[px, 2.25, 0.12]}>
          <boxGeometry args={[0.38, 4.4, 0.38]} />
          <meshStandardMaterial color="#2c221d" roughness={0.82} />
        </mesh>
      ))}

      {/* Flanking gleaming golden brass Kutthu Vilakku lamps */}
      {[-2.42, 2.42].map((lx, i) => (
        <group key={i} position={[lx, 0, 0.65]} scale={1.1}>
          <Clone object={brassLamp} />
          <pointLight position={[0, 1.45, 0.15]} color="#ffaa42" intensity={10} distance={7} />
          {[0, 1.25, 2.51, 3.77, 5.02].map((ang, fi) => (
            <mesh key={fi} position={[Math.sin(ang) * 0.22, 1.38, Math.cos(ang) * 0.22]}>
              <coneGeometry args={[0.04, 0.14, 8]} />
              <meshStandardMaterial
                color="#fff3b5"
                emissive="#ff9f2e"
                emissiveIntensity={5}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function BlessingsTankAndThousandLamps() {
  const couplePhoto = useTexture("/images/wedding-1.jpg");
  couplePhoto.colorSpace = THREE.SRGBColorSpace;
  const shrineWallTex = useMemo(() => createCarvedTempleStoneTexture(2, 1), []);

  const [floatingLamps, setFloatingLamps] = useState(journeyStore.floatingLamps);
  const riceMeshRef = useRef<THREE.InstancedMesh>(null);
  const petalMeshRef = useRef<THREE.InstancedMesh>(null);
  const instancedBowlsRef = useRef<THREE.InstancedMesh>(null);
  const instancedFlamesRef = useRef<THREE.InstancedMesh>(null);
  const lampHoverRefs = useRef<(THREE.Group | null)[]>([]);

  useEffect(() => {
    return journeyStore.subscribe(() => {
      setFloatingLamps([...journeyStore.floatingLamps]);
    });
  }, []);

  const RICE_COUNT = 240;
  const PETAL_COUNT = 120;
  const akshithaluState = useMemo(() => {
    const mkPool = (count: number) =>
      Array.from({ length: count }, (_, i) => ({
        x: 0,
        y: -20,
        z: -67.5,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: (i * 0.7) % Math.PI,
        ry: (i * 1.1) % Math.PI,
        rz: (i * 1.3) % Math.PI,
        active: false,
      }));
    return {
      rice: mkPool(RICE_COUNT),
      petals: mkPool(PETAL_COUNT),
      riceCursor: 0,
      petalCursor: 0,
      lastAmbient: 0,
    };
  }, []);

  const lampGrid = useMemo(() => {
    const items: { x: number; y: number; z: number; dist: number }[] = [];
    const firstLamp = new THREE.Vector3(0, 0.1, -62.2);

    for (let i = 0; i < 1000; i++) {
      let x = 0;
      const y = 0.04;
      let z = -65;

      if (i < 160) {
        const side = i % 4;
        const step = Math.floor(i / 4) / 40;
        const spread = (step - 0.5) * 20;
        if (side === 0) {
          x = spread;
          z = -64.4;
        } else if (side === 1) {
          x = spread;
          z = -74.6;
        } else if (side === 2) {
          x = -10.2;
          z = -69.5 + (step - 0.5) * 10;
        } else {
          x = 10.2;
          z = -69.5 + (step - 0.5) * 10;
        }
      } else {
        const idx = i - 160;
        const cols = 28;
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        x = (col - cols / 2 + 0.5) * 0.96;
        z = -38 - row * 1.48;
        if (Math.abs(x) < 9.6 && z < -64.2 && z > -74.8) {
          x = x < 0 ? -11.4 - (col % 3) * 0.65 : 11.4 + (col % 3) * 0.65;
        }
      }

      const dist = Math.hypot(x - firstLamp.x, z - firstLamp.z);
      items.push({ x, y, z, dist });
    }
    return items;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!instancedBowlsRef.current) return;
    lampGrid.forEach((item, i) => {
      dummy.position.set(item.x, item.y, item.z);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      instancedBowlsRef.current!.setMatrixAt(i, dummy.matrix);
    });
    instancedBowlsRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy, lampGrid]);

  useFrame((state, delta) => {
    const p = journeyStore.progress;
    const now = state.clock.elapsedTime;

    // Trigger Thousand Lamps wave once guest reaches A Thousand Lamps (p >= 13.05)
    if (p >= 13.05 && journeyStore.thousandLampsWaveStart === null) {
      journeyStore.startThousandLampsWave(now);
    }

    const spawnAkshithalu = (cx: number, cy: number, cz: number, riceN: number, petalN: number) => {
      for (let k = 0; k < riceN; k++) {
        const slot = akshithaluState.riceCursor % RICE_COUNT;
        akshithaluState.riceCursor += 1;
        const pItem = akshithaluState.rice[slot];
        pItem.x = cx + (Math.random() - 0.5) * 1.9;
        pItem.y = cy + 0.9 + Math.random() * 1.4;
        pItem.z = cz + (Math.random() - 0.5) * 2.4;
        pItem.vx = (Math.random() - 0.5) * 0.95;
        pItem.vy = -0.35 - Math.random() * 0.9;
        pItem.vz = (Math.random() - 0.5) * 0.7;
        pItem.rx = Math.random() * Math.PI;
        pItem.ry = Math.random() * Math.PI;
        pItem.rz = Math.random() * Math.PI;
        pItem.active = true;
      }
      for (let k = 0; k < petalN; k++) {
        const slot = akshithaluState.petalCursor % PETAL_COUNT;
        akshithaluState.petalCursor += 1;
        const pItem = akshithaluState.petals[slot];
        pItem.x = cx + (Math.random() - 0.5) * 2.2;
        pItem.y = cy + 1.1 + Math.random() * 1.4;
        pItem.z = cz + (Math.random() - 0.5) * 2.5;
        pItem.vx = (Math.random() - 0.5) * 1.1;
        pItem.vy = -0.22 - Math.random() * 0.65;
        pItem.vz = (Math.random() - 0.5) * 0.75;
        pItem.rx = Math.random() * Math.PI;
        pItem.ry = Math.random() * Math.PI;
        pItem.rz = Math.random() * Math.PI;
        pItem.active = true;
      }
    };

    // Gentle continuous Akshithalu welcome shower while inside Blessings chapter
    if (p >= 11.95 && p <= 13.05 && now - akshithaluState.lastAmbient > 0.22) {
      akshithaluState.lastAmbient = now;
      spawnAkshithalu((Math.random() - 0.5) * 3.8, 3.3, -67.2, 6, 3);
    }

    while (journeyStore.showerPulseQueue.length > 0) {
      const pulse = journeyStore.showerPulseQueue.shift()!;
      spawnAkshithalu(pulse.x, pulse.y, pulse.z, 34, 16);
    }

    if (riceMeshRef.current) {
      for (let i = 0; i < RICE_COUNT; i++) {
        const item = akshithaluState.rice[i];
        if (item.active) {
          item.x += item.vx * delta + Math.sin(now * 3.2 + i) * 0.16 * delta;
          item.y += item.vy * delta;
          item.z += item.vz * delta;
          item.vy -= 1.35 * delta;
          item.rx += 3.2 * delta;
          item.ry += 2.6 * delta;
          if (item.y <= 0.06) {
            item.active = false;
            item.y = -20;
          }
        }
        dummy.position.set(item.x, item.y, item.z);
        dummy.rotation.set(item.rx, item.ry, item.rz);
        if (item.active) dummy.scale.set(0.58, 1.45, 0.58);
        else dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
        riceMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      riceMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    if (petalMeshRef.current) {
      for (let i = 0; i < PETAL_COUNT; i++) {
        const item = akshithaluState.petals[i];
        if (item.active) {
          item.x += item.vx * delta + Math.sin(now * 2.4 + i * 1.3) * 0.35 * delta;
          item.y += item.vy * delta;
          item.z += item.vz * delta;
          item.vy -= 0.72 * delta;
          item.rx += 2.4 * delta;
          item.rz += 3.1 * delta;
          if (item.y <= 0.06) {
            item.active = false;
            item.y = -20;
          }
        }
        dummy.position.set(item.x, item.y, item.z);
        dummy.rotation.set(item.rx, item.ry, item.rz);
        if (item.active) dummy.scale.set(1, 1, 1);
        else dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
        petalMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      petalMeshRef.current.instanceMatrix.needsUpdate = true;
    }
    dummy.rotation.set(0, 0, 0);

    lampHoverRefs.current.forEach((g, idx) => {
      if (!g) return;
      g.position.y = 0.08 + Math.sin(now * 1.6 + idx * 1.1) * 0.02;
      g.position.x += Math.sin(now * 0.25 + idx) * 0.0005;
    });

    if (instancedFlamesRef.current) {
      const waveStart = journeyStore.thousandLampsWaveStart;
      const scrollWaveTime = p >= 13.0 ? (p - 13.0) * 18 : 0;
      const waveElapsed =
        waveStart !== null ? Math.max(now - waveStart, scrollWaveTime) : 0;
      const waveSpeed = 7.5;

      let allLit = true;
      for (let i = 0; i < lampGrid.length; i++) {
        const item = lampGrid[i];
        const isRimLamp = i < 160;
        const lit =
          isRimLamp ||
          (waveStart !== null && waveElapsed >= item.dist / waveSpeed);
        if (!lit) allLit = false;

        dummy.position.set(item.x, item.y + 0.075, item.z);
        const flicker = lit ? 0.9 + Math.sin(now * 9 + i) * 0.16 : 0;
        dummy.scale.set(lit ? 1 : 0.0001, flicker, lit ? 1 : 0.0001);
        dummy.updateMatrix();
        instancedFlamesRef.current.setMatrixAt(i, dummy.matrix);
      }
      instancedFlamesRef.current.instanceMatrix.needsUpdate = true;

      if (waveStart !== null && allLit && !journeyStore.thousandLampsFinished) {
        journeyStore.finishThousandLampsWave();
      }
    }
  });

  const handleShowerPointer = (point: THREE.Vector3) => {
    journeyStore.triggerBlessingShower(point.x, point.y, point.z);
    templeAudio.playSparkle(840);
  };

  return (
    <group>
      {/* Turquoise Temple Tank (Kulam) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.05, -69.5]}
        onClick={(e) => {
          e.stopPropagation();
          handleShowerPointer(e.point);
        }}
      >
        <planeGeometry args={[19.2, 10.2]} />
        <meshStandardMaterial
          color="#1a8da1"
          emissive="#0f5c6b"
          emissiveIntensity={0.75}
          roughness={0.18}
          metalness={0.28}
        />
      </mesh>

      {/* Stepped Granite Tank Ghats */}
      {[0, 1, 2].map((step) => (
        <group key={step}>
          <mesh position={[0, 0.06 + step * 0.1, -64.1 + step * 0.25]}>
            <boxGeometry args={[20.4 + step * 1.1, 0.12, 0.5]} />
            <meshStandardMaterial color="#241c1a" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.06 + step * 0.1, -74.9 - step * 0.25]}>
            <boxGeometry args={[20.4 + step * 1.1, 0.12, 0.5]} />
            <meshStandardMaterial color="#241c1a" roughness={0.85} />
          </mesh>
          <mesh position={[-9.9 - step * 0.25, 0.06 + step * 0.1, -69.5]}>
            <boxGeometry args={[0.5, 0.12, 11.2 + step * 1.1]} />
            <meshStandardMaterial color="#241c1a" roughness={0.85} />
          </mesh>
          <mesh position={[9.9 + step * 0.25, 0.06 + step * 0.1, -69.5]}>
            <boxGeometry args={[0.5, 0.12, 11.2 + step * 1.1]} />
            <meshStandardMaterial color="#241c1a" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* 4-Pillared Stone Tank Mandapam Shrine (blessings.png) */}
      <group
        position={[0, 0.05, -69.5]}
        onClick={(e) => {
          e.stopPropagation();
          handleShowerPointer(e.point);
        }}
      >
        <pointLight position={[0, 2.2, 0.8]} color="#ffc87d" intensity={18} distance={10} />
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[4.1, 0.45, 3.6]} />
          <meshStandardMaterial map={shrineWallTex} roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <boxGeometry args={[3.7, 0.12, 3.2]} />
          <meshStandardMaterial color="#3c2a21" roughness={0.75} />
        </mesh>
        {[-1.45, 1.45].map((px) =>
          [-1.25, 1.25].map((pz) => (
            <group key={`${px}-${pz}`} position={[px, 0.5, pz]}>
              <mesh position={[0, 1.45, 0]} castShadow>
                <cylinderGeometry args={[0.2, 0.24, 2.9, 10]} />
                <meshStandardMaterial color="#9c7e60" roughness={0.78} />
              </mesh>
              <PillarFlowerGarland radius={0.25} collarY={2.52} scale={0.82} />
            </group>
          ))
        )}
        {[-1.52, 1.52].map((sx, i) => (
          <mesh key={i} position={[sx, 1.9, 0]}>
            <boxGeometry args={[0.08, 2.3, 2.1]} />
            <meshStandardMaterial map={shrineWallTex} roughness={0.82} />
          </mesh>
        ))}
        <mesh position={[0, 3.55, 0]}>
          <boxGeometry args={[4.4, 0.42, 3.9]} />
          <meshStandardMaterial map={shrineWallTex} roughness={0.78} />
        </mesh>
        {/* Festive mango leaf toranam tied across the Tank Mandapam roof eave */}
        <MangoLeafToranam position={[0, 3.3, 1.98]} width={3.1} sag={0.24} count={13} />
        <mesh position={[0, 3.92, 0]}>
          <sphereGeometry args={[1.05, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#87725c" roughness={0.75} />
        </mesh>
        <mesh position={[0, 4.95, 0]}>
          <coneGeometry args={[0.14, 0.55, 10]} />
          <meshStandardMaterial color="#f5cf6e" metalness={0.85} roughness={0.22} />
        </mesh>

        <group position={[0, 1.85, -0.55]}>
          <mesh>
            <boxGeometry args={[1.92, 2.42, 0.08]} />
            <meshStandardMaterial
              color="#e5b865"
              emissive="#c9933c"
              emissiveIntensity={0.35}
              metalness={0.75}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0, 0.048]}>
            <planeGeometry args={[1.7, 2.2]} />
            <meshStandardMaterial map={couplePhoto} roughness={0.35} />
          </mesh>
        </group>

        {[-1.15, 1.15].map((lx, i) => (
          <group key={i} position={[lx, 0.55, 0.55]}>
            <mesh position={[0, 0.18, 0]}>
              <cylinderGeometry args={[0.1, 0.14, 0.36, 12]} />
              <meshStandardMaterial color="#b88d4e" roughness={0.6} metalness={0.65} />
            </mesh>
            <mesh position={[0, 0.44, 0]}>
              <coneGeometry args={[0.045, 0.16, 8]} />
              <meshStandardMaterial color="#fff3b5" emissive="#ff9f2e" emissiveIntensity={5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Akshithalu Yellow Rice Grains & Rose Petals Shower */}
      <instancedMesh
        ref={riceMeshRef}
        args={[undefined, undefined, RICE_COUNT]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.028, 7, 6]} />
        <meshStandardMaterial
          color="#f7c926"
          emissive="#d99a08"
          emissiveIntensity={0.62}
          roughness={0.35}
        />
      </instancedMesh>
      <instancedMesh
        ref={petalMeshRef}
        args={[undefined, undefined, PETAL_COUNT]}
        frustumCulled={false}
      >
        <planeGeometry args={[0.075, 0.048]} />
        <meshStandardMaterial
          color="#ef5b4f"
          emissive="#a6241b"
          emissiveIntensity={0.45}
          roughness={0.45}
          side={THREE.DoubleSide}
        />
      </instancedMesh>

      {/* Floating Blessing Lamps */}
      {floatingLamps.slice(0, 24).map((lamp, idx) => {
        const angle = idx * 2.39996;
        const radius = 2.8 + (idx % 5) * 1.1;
        const lx = Math.cos(angle) * radius * 1.4;
        const lz = -69.5 + Math.sin(angle) * radius * 0.72;
        return (
          <group
            key={lamp.id}
            ref={(el) => {
              lampHoverRefs.current[idx] = el;
            }}
            position={[lx, 0.08, lz]}
          >
            <mesh>
              <cylinderGeometry args={[0.14, 0.08, 0.07, 12]} />
              <meshStandardMaterial color="#9c3824" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.09, 0]}>
              <coneGeometry args={[0.04, 0.14, 8]} />
              <meshStandardMaterial
                color="#fff3b5"
                emissive="#ff9f2e"
                emissiveIntensity={5.2}
              />
            </mesh>
          </group>
        );
      })}

      {/* Foreground Trigger Agal Lamp */}
      <group
        position={[0, 0.04, -62.2]}
        onClick={(e) => {
          e.stopPropagation();
          journeyStore.startThousandLampsWave(performance.now() / 1000);
          templeAudio.playBell(0);
        }}
      >
        <mesh>
          <cylinderGeometry args={[0.18, 0.1, 0.09, 14]} />
          <meshStandardMaterial color="#963322" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.11, 0]}>
          <coneGeometry args={[0.05, 0.18, 10]} />
          <meshStandardMaterial color="#fff3b5" emissive="#ff9f2e" emissiveIntensity={6} />
        </mesh>
      </group>

      {/* 1,000 Instanced Oil Lamps + Flames (proportioned to read clearly from overhead finale view) */}
      <instancedMesh ref={instancedBowlsRef} args={[undefined, undefined, 1000]}>
        <cylinderGeometry args={[0.115, 0.072, 0.055, 10]} />
        <meshStandardMaterial color="#873020" roughness={0.82} />
      </instancedMesh>
      <instancedMesh ref={instancedFlamesRef} args={[undefined, undefined, 1000]}>
        <coneGeometry args={[0.068, 0.18, 7]} />
        <meshBasicMaterial color="#ffd56b" toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

export function CourtyardAndSanctum() {
  const { scene: pillarScene } = useGLTF("/models/temple-pillar.glb");
  const { scene: lampScene } = useGLTF("/models/kutthu-vilakku.glb");

  const pillarTex = useMemo(() => createCarvedPillarTexture(), []);
  const colonnadeBeamTex = useMemo(() => createCarvedTempleStoneTexture(14, 1), []);

  // Textured & colorful Telugu carved granite material for courtyard pillars
  const granitePillar = useMemo(() => {
    const clone = pillarScene.clone(true);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry = mesh.geometry.clone();
        ensureCylindricalUVs(mesh.geometry);
        mesh.material = new THREE.MeshStandardMaterial({
          map: pillarTex,
          roughness: 0.78,
          metalness: 0.08,
        });
      }
    });
    return clone;
  }, [pillarScene, pillarTex]);

  // Gleaming golden antique brass material for Kutthu Vilakku lamps
  const brassLamp = useMemo(() => {
    const clone = lampScene.clone(true);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.material = new THREE.MeshStandardMaterial({
          color: "#dfb158",
          metalness: 0.86,
          roughness: 0.24,
        });
      }
    });
    return clone;
  }, [lampScene]);

  const courtyardTileTex = useMemo(
    () => createStoneTileTexture(22, 34, "#8a7a68"),
    []
  );
  const stripedWallTex = useMemo(() => createStripedWallTexture(), []);

  const colonnadeZs = useMemo(
    () => [-22, -26.5, -31, -35.5, -40, -44.5, -49, -53.5, -58, -62.5, -67, -71.5, -76, -80.5],
    []
  );

  return (
    <group>
      {/* Sunlit / Moonlit Courtyard Stone Tiles */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -55]} receiveShadow>
        <planeGeometry args={[52, 76]} />
        <meshStandardMaterial map={courtyardTileTex} roughness={0.86} />
      </mesh>

      {/* Left & Right Carved & Garland-Draped Mandapam Colonnades */}
      {colonnadeZs.map((cz, i) => (
        <React.Fragment key={i}>
          <group position={[-13.5, 0, cz]} scale={0.95}>
            <Clone object={granitePillar} />
            {i % 2 === 1 && <PillarFlowerGarland radius={0.44} collarY={2.95} />}
          </group>
          <group position={[13.5, 0, cz]} scale={0.95} rotation={[0, Math.PI, 0]}>
            <Clone object={granitePillar} />
            {i % 2 === 1 && <PillarFlowerGarland radius={0.44} collarY={2.95} />}
          </group>
        </React.Fragment>
      ))}

      {[-14.2, 14.2].map((cx, i) => (
        <group key={i} position={[cx, 0, -52]}>
          <mesh position={[0, 4.55, 0]}>
            <boxGeometry args={[2.2, 0.55, 66]} />
            <meshStandardMaterial map={colonnadeBeamTex} roughness={0.82} />
          </mesh>
          <mesh position={[i === 0 ? -1.4 : 1.4, 2.2, 0]}>
            <boxGeometry args={[0.5, 4.4, 68]} />
            <meshStandardMaterial map={stripedWallTex} roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Distant West Courtyard Gopurams */}
      <PaintedGopuram position={[0, 0, -90]} scale={1.15} withPortalGap />
      <PaintedGopuram position={[-25, 0, -84]} scale={0.72} rotationY={0.14} />
      <PaintedGopuram position={[25, 0, -84]} scale={0.68} rotationY={-0.14} />

      {[
        [-19, 4.5, -55, 3.8],
        [-21, 5.2, -74, 4.2],
        [19, 4.5, -52, 3.8],
        [21, 5.2, -72, 4.2],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <icosahedronGeometry args={[r, 2]} />
          <meshStandardMaterial color="#2f5228" roughness={0.92} />
        </mesh>
      ))}

      {/* Chapter-scoped Courtyard Scenes (no cross-chapter overlap!) */}
      <OurStoryGarland />
      <MuhurthamSanctum brassLamp={brassLamp} />
      <VenueMiniatureDiorama />
      <FeastTableScene />
      <RsvpShrineGroup brassLamp={brassLamp} />
      <BlessingsTankAndThousandLamps />
    </group>
  );
}
