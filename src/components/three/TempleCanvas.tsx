"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sampleCameraPath } from "@/lib/cameraPath";
import { journeyStore } from "@/lib/journeyStore";
import { SkyAndLighting } from "./SkyAndLighting";
import { TempleExteriorWorld } from "./GopuramAssembly";
import { ThresholdAndHall } from "./ThresholdAndHall";
import { CourtyardAndSanctum } from "./CourtyardAndSanctum";

function CameraRig({ onAdaptiveDpr }: { onAdaptiveDpr: (dpr: number) => void }) {
  const { camera, size } = useThree();
  const currentLook = useRef(new THREE.Vector3(0, 47, 62));
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const frameWindow = useRef<number[]>([]);
  const dprRef = useRef(
    typeof window !== "undefined" ? Math.min(2, Math.max(1.25, window.devicePixelRatio || 1.5)) : 1.5
  );

  useEffect(() => {
    journeyStore.introReady = true;
    // Mark temple ready once main world mounts inside Suspense
    const timer = window.setTimeout(() => {
      journeyStore.templeReady = true;
      journeyStore.emit();
    }, 350);
    return () => window.clearTimeout(timer);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    journeyStore.pointerX = state.pointer.x;
    journeyStore.pointerY = state.pointer.y;

    const aspect = size.width / Math.max(1, size.height);
    const pose = sampleCameraPath(journeyStore.progress, aspect, targetPos, targetLook);

    const dampFactor = journeyStore.reducedMotion ? 1 - Math.exp(-12 * dt) : 1 - Math.exp(-7.5 * dt);
    camera.position.lerp(pose.position, dampFactor);
    currentLook.current.lerp(pose.lookAt, dampFactor);
    camera.lookAt(currentLook.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const nextFov = THREE.MathUtils.lerp(camera.fov, pose.fov, dampFactor);
      if (Math.abs(nextFov - camera.fov) > 0.02) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }

    // Sustained frame-budget DPR adaptation (pseudocode lines 455-460)
    frameWindow.current.push(delta * 1000);
    if (frameWindow.current.length >= 60) {
      const avgMs =
        frameWindow.current.reduce((sum, v) => sum + v, 0) / frameWindow.current.length;
      frameWindow.current.length = 0;

      const ceiling = Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1.5 : 1.5);
      const floor = 1.25;
      if (avgMs > 46 && dprRef.current > floor) {
        dprRef.current = Math.max(floor, Number((dprRef.current - 0.15).toFixed(2)));
        onAdaptiveDpr(dprRef.current);
      } else if (avgMs < 24 && dprRef.current < ceiling) {
        dprRef.current = Math.min(ceiling, Number((dprRef.current + 0.15).toFixed(2)));
        onAdaptiveDpr(dprRef.current);
      }
    }
  });

  return null;
}

export function TempleCanvas() {
  const [dpr, setDpr] = useState(() =>
    typeof window !== "undefined" ? Math.min(2, Math.max(1.25, window.devicePixelRatio || 1.5)) : 1.5
  );
  const [mountedChapterFlags, setMountedChapterFlags] = useState({
    exterior: true,
    hall: false,
    courtyard: false,
  });

  // Staged mounting so the opening sky & Gopuram appear instantaneously
  useEffect(() => {
    const t1 = window.setTimeout(() => {
      setMountedChapterFlags((prev) => ({ ...prev, hall: true }));
    }, 120);
    const t2 = window.setTimeout(() => {
      setMountedChapterFlags((prev) => ({ ...prev, courtyard: true }));
    }, 320);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 h-screen w-screen">
      <Canvas
        shadows="percentage"
        dpr={dpr}
        camera={{ position: [0, 44, 92], fov: 48, near: 0.15, far: 450 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <CameraRig onAdaptiveDpr={setDpr} />
        <Suspense fallback={null}>
          <SkyAndLighting />
        </Suspense>
        {mountedChapterFlags.exterior && (
          <Suspense fallback={null}>
            <TempleExteriorWorld />
          </Suspense>
        )}
        {mountedChapterFlags.hall && (
          <Suspense fallback={null}>
            <ThresholdAndHall />
          </Suspense>
        )}
        {mountedChapterFlags.courtyard && (
          <Suspense fallback={null}>
            <CourtyardAndSanctum />
          </Suspense>
        )}
      </Canvas>
    </div>
  );
}
