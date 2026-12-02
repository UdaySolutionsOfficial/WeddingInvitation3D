"use client";

import React, { useMemo } from "react";
import * as THREE from "three";

function createBronzeProfile(points: [number, number][], segments = 24): THREE.LatheGeometry {
  const pts = points.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, segments);
  geo.computeVertexNormals();
  return geo;
}

function createArmTube(pts: [number, number, number][], radius = 0.036): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  return new THREE.TubeGeometry(curve, 14, radius, 8, false);
}

/**
 * Rich Panchaloha bronze & temple-gold 3D Shiva & Parvati (Kalyana Sundareswarar) idols
 * seated upon a double-lotus Padma-peetham inside a flaming Makara-Prabhavali arch.
 */
export function ShivaParvatiIdols() {
  const geos = useMemo(() => {
    // Double-lotus sacred pedestal
    const lotusPedestal = createBronzeProfile(
      [
        [0.01, 0.0],
        [0.98, 0.0],
        [0.95, 0.05],
        [0.82, 0.11],
        [0.88, 0.16],
        [0.78, 0.21],
        [0.01, 0.21],
      ],
      28
    );

    // Sculpted Shiva torso (broad shoulders, tapered waist, flared dhoti lap)
    const shivaTorso = createBronzeProfile(
      [
        [0.01, 0.0],
        [0.26, 0.0],
        [0.24, 0.08],
        [0.145, 0.22],
        [0.16, 0.36],
        [0.225, 0.52],
        [0.19, 0.59],
        [0.08, 0.62],
        [0.01, 0.63],
      ],
      22
    );

    // Shiva tiered Jatamakuta crown
    const shivaCrown = createBronzeProfile(
      [
        [0.105, 0.0],
        [0.11, 0.05],
        [0.09, 0.12],
        [0.078, 0.18],
        [0.056, 0.25],
        [0.042, 0.31],
        [0.018, 0.36],
        [0.002, 0.4],
      ],
      18
    );

    // Sculpted Parvati slender torso & pleated silk saree waist
    const parvatiTorso = createBronzeProfile(
      [
        [0.01, 0.0],
        [0.22, 0.0],
        [0.2, 0.07],
        [0.11, 0.2],
        [0.135, 0.33],
        [0.175, 0.44],
        [0.14, 0.5],
        [0.065, 0.53],
        [0.01, 0.54],
      ],
      22
    );

    // Parvati tiered golden Karanda-makuta crown
    const parvatiCrown = createBronzeProfile(
      [
        [0.09, 0.0],
        [0.095, 0.04],
        [0.075, 0.1],
        [0.062, 0.16],
        [0.045, 0.22],
        [0.025, 0.28],
        [0.004, 0.33],
      ],
      18
    );

    // Curved arms for Shiva (4 arms: upper-right Trishul, upper-left Agni, lower-right Abhaya, lower-left Varada)
    const shivaArmUR = createArmTube([
      [0.2, 0.5, 0],
      [0.32, 0.54, 0.03],
      [0.37, 0.72, 0.06],
    ]);
    const shivaArmUL = createArmTube([
      [-0.2, 0.5, 0],
      [-0.32, 0.53, 0.03],
      [-0.36, 0.71, 0.07],
    ]);
    const shivaArmLR = createArmTube([
      [-0.19, 0.47, 0.02],
      [-0.27, 0.32, 0.08],
      [-0.22, 0.42, 0.21],
    ]);
    const shivaArmLL = createArmTube([
      [0.19, 0.47, 0.02],
      [0.25, 0.28, 0.09],
      [0.18, 0.17, 0.18],
    ]);

    // Parvati graceful arms (right holding sacred lotus, left Varada blessing)
    const parvatiArmR = createArmTube(
      [
        [-0.15, 0.42, 0.01],
        [-0.22, 0.34, 0.08],
        [-0.19, 0.47, 0.16],
      ],
      0.03
    );
    const parvatiArmL = createArmTube(
      [
        [0.15, 0.42, 0.01],
        [0.22, 0.26, 0.07],
        [0.17, 0.14, 0.16],
      ],
      0.03
    );

    return {
      lotusPedestal,
      shivaTorso,
      shivaCrown,
      parvatiTorso,
      parvatiCrown,
      shivaArmUR,
      shivaArmUL,
      shivaArmLR,
      shivaArmLL,
      parvatiArmR,
      parvatiArmL,
    };
  }, []);

  const mats = useMemo(() => {
    const panchaloha = new THREE.MeshStandardMaterial({
      color: "#dfb25b",
      metalness: 0.84,
      roughness: 0.26,
    });
    const burnishedGold = new THREE.MeshStandardMaterial({
      color: "#f2c96b",
      metalness: 0.9,
      roughness: 0.2,
    });
    const crimsonSilk = new THREE.MeshStandardMaterial({
      color: "#8f1b24",
      roughness: 0.55,
      metalness: 0.12,
    });
    const saffronSilk = new THREE.MeshStandardMaterial({
      color: "#d47922",
      roughness: 0.52,
      metalness: 0.14,
    });
    const lotusPink = new THREE.MeshStandardMaterial({
      color: "#df586e",
      emissive: "#6b1224",
      emissiveIntensity: 0.25,
      roughness: 0.45,
    });
    const ruby = new THREE.MeshStandardMaterial({
      color: "#b81d24",
      emissive: "#6e0a0f",
      emissiveIntensity: 0.35,
      roughness: 0.25,
    });
    const stonePlinth = new THREE.MeshStandardMaterial({
      color: "#6b5440",
      roughness: 0.85,
    });
    return { panchaloha, burnishedGold, crimsonSilk, saffronSilk, lotusPink, ruby, stonePlinth };
  }, []);

  // Radial Jwala flames around the Makara-Torana Prabhavali arch
  const archFlames = useMemo(() => {
    const list: { x: number; y: number; rot: number }[] = [];
    const n = 19;
    const r = 1.07;
    for (let i = 0; i < n; i++) {
      const ang = (i / (n - 1)) * Math.PI;
      list.push({
        x: Math.cos(ang) * r,
        y: 2.38 + Math.sin(ang) * r,
        rot: ang - Math.PI / 2,
      });
    }
    return list;
  }, []);

  return (
    <group position={[0, 0, -16.5]}>
      {/* Deep dark sanctum backdrop so golden Panchaloha idols shine cleanly */}
      <mesh position={[0, 2.25, -0.78]}>
        <planeGeometry args={[3.6, 4.0]} />
        <meshBasicMaterial color="#090504" />
      </mesh>
      <pointLight position={[0, 3.05, 1.05]} color="#ffcf7d" intensity={18} distance={8} />

      {/* Carved Granite Sanctum Altar Base */}
      <mesh position={[0, 0.68, 0]} castShadow material={mats.stonePlinth}>
        <boxGeometry args={[2.7, 1.36, 1.35]} />
      </mesh>
      <mesh position={[0, 1.39, 0]} material={mats.burnishedGold}>
        <boxGeometry args={[2.2, 0.08, 1.08]} />
      </mesh>

      {/* Ornate Double-Lotus Padma-Peetham */}
      <mesh position={[0, 1.43, 0.02]} geometry={geos.lotusPedestal} material={mats.panchaloha} />
      <mesh position={[0, 1.54, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={mats.crimsonSilk}>
        <torusGeometry args={[0.85, 0.024, 8, 32]} />
      </mesh>

      {/* Grand Makara-Torana Prabhavali Halo Arch */}
      <group position={[0, 0, -0.26]}>
        <mesh position={[0, 2.38, 0]} material={mats.panchaloha}>
          <torusGeometry args={[0.98, 0.058, 12, 36, Math.PI]} />
        </mesh>
        <mesh position={[0, 2.38, 0]} material={mats.burnishedGold}>
          <torusGeometry args={[0.88, 0.024, 10, 32, Math.PI]} />
        </mesh>
        {archFlames.map((f, idx) => (
          <mesh
            key={idx}
            position={[f.x, f.y, 0]}
            rotation={[0, 0, f.rot]}
            material={mats.burnishedGold}
          >
            <coneGeometry args={[0.045, 0.14, 6]} />
          </mesh>
        ))}
        {/* Kirtimukha apex crest */}
        <mesh position={[0, 3.44, 0.03]} material={mats.ruby}>
          <octahedronGeometry args={[0.085, 0]} />
        </mesh>
        {[-0.98, 0.98].map((px, i) => (
          <mesh key={i} position={[px, 1.94, 0]} material={mats.panchaloha}>
            <cylinderGeometry args={[0.058, 0.082, 0.9, 12]} />
          </mesh>
        ))}
      </group>

      {/* LORD SHIVA (Kalyana Sundareswarar) — Left Deity */}
      <group position={[-0.36, 1.64, 0.02]} rotation={[0, 0.12, 0]}>
        {/* Sculpted seated legs & golden saffron Dhoti */}
        <mesh position={[0, 0.08, 0.07]} scale={[1.38, 0.45, 1.05]} material={mats.saffronSilk}>
          <sphereGeometry args={[0.26, 16, 12]} />
        </mesh>
        <mesh position={[0, 0.16, 0.12]} rotation={[Math.PI / 2, 0, 0]} material={mats.burnishedGold}>
          <torusGeometry args={[0.2, 0.02, 8, 20]} />
        </mesh>

        {/* Contoured Panchaloha bronze torso */}
        <mesh geometry={geos.shivaTorso} material={mats.panchaloha} />

        {/* Sacred Yajnopavita thread & golden necklaces */}
        <mesh position={[0, 0.36, 0.01]} rotation={[0.25, 0.1, 0.58]} material={mats.burnishedGold}>
          <torusGeometry args={[0.175, 0.014, 6, 22]} />
        </mesh>
        <mesh position={[0, 0.53, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={mats.burnishedGold}>
          <torusGeometry args={[0.13, 0.018, 8, 18]} />
        </mesh>

        {/* Four sculpted arms */}
        <mesh geometry={geos.shivaArmUR} material={mats.panchaloha} />
        <mesh geometry={geos.shivaArmUL} material={mats.panchaloha} />
        <mesh geometry={geos.shivaArmLR} material={mats.panchaloha} />
        <mesh geometry={geos.shivaArmLL} material={mats.panchaloha} />

        {/* Sacred Trishula (Trident) & Damaru in right hand */}
        <group position={[0.38, 0.85, 0.06]}>
          <mesh material={mats.burnishedGold}>
            <cylinderGeometry args={[0.012, 0.012, 0.58, 8]} />
          </mesh>
          <mesh position={[0, 0.32, 0]} material={mats.burnishedGold}>
            <coneGeometry args={[0.024, 0.12, 6]} />
          </mesh>
          <mesh position={[0, 0.24, 0]} rotation={[0, 0, Math.PI]} material={mats.burnishedGold}>
            <torusGeometry args={[0.065, 0.01, 6, 14, Math.PI]} />
          </mesh>
          {[-0.065, 0.065].map((tx, ti) => (
            <mesh key={ti} position={[tx, 0.29, 0]} material={mats.burnishedGold}>
              <coneGeometry args={[0.014, 0.085, 6]} />
            </mesh>
          ))}
        </group>

        {/* Sacred Flame (Agni) in upper-left hand */}
        <mesh position={[-0.36, 0.77, 0.07]}>
          <coneGeometry args={[0.036, 0.1, 8]} />
          <meshStandardMaterial color="#fff3b5" emissive="#ff9f2e" emissiveIntensity={4.2} />
        </mesh>

        {/* Head, Tilak & Tiered Jatamakuta Crown + Crescent Moon */}
        <mesh position={[0, 0.71, 0.02]} scale={[0.92, 1.08, 0.94]} material={mats.panchaloha}>
          <sphereGeometry args={[0.125, 16, 14]} />
        </mesh>
        {/* Sacred ruby Tilak */}
        <mesh position={[0, 0.74, 0.135]} material={mats.ruby}>
          <sphereGeometry args={[0.016, 8, 8]} />
        </mesh>
        <mesh position={[0, 0.81, 0.01]} geometry={geos.shivaCrown} material={mats.burnishedGold} />
        {/* Golden Crescent Moon (Chandrakala) */}
        <mesh
          position={[-0.085, 0.96, 0.05]}
          rotation={[0, 0, 0.6]}
          material={mats.burnishedGold}
        >
          <torusGeometry args={[0.055, 0.012, 6, 14, Math.PI * 1.25]} />
        </mesh>
      </group>

      {/* GODDESS PARVATI (Right Deity) — slightly inclined toward Shiva */}
      <group position={[0.38, 1.64, 0.04]} rotation={[0, -0.18, 0]}>
        {/* Sculpted lotus seat & Crimson-Gold Kanjeevaram silk saree */}
        <mesh position={[0, 0.07, 0.06]} scale={[1.28, 0.44, 1.0]} material={mats.crimsonSilk}>
          <sphereGeometry args={[0.22, 16, 12]} />
        </mesh>
        <mesh position={[0, 0.13, 0.1]} rotation={[Math.PI / 2, 0, 0]} material={mats.burnishedGold}>
          <torusGeometry args={[0.175, 0.018, 8, 20]} />
        </mesh>

        {/* Contoured bronze torso & silk pallu drape */}
        <mesh geometry={geos.parvatiTorso} material={mats.panchaloha} />
        <mesh position={[0, 0.27, 0.01]} rotation={[0.2, 0.1, -0.55]} material={mats.crimsonSilk}>
          <torusGeometry args={[0.14, 0.022, 8, 20]} />
        </mesh>
        {/* Layered Haram gold necklaces & waist Oddiyanam belt */}
        <mesh position={[0, 0.44, 0.015]} rotation={[Math.PI / 2, 0, 0]} material={mats.burnishedGold}>
          <torusGeometry args={[0.115, 0.016, 8, 18]} />
        </mesh>
        <mesh position={[0, 0.19, 0.01]} rotation={[Math.PI / 2, 0, 0]} material={mats.burnishedGold}>
          <torusGeometry args={[0.12, 0.018, 8, 18]} />
        </mesh>

        {/* Graceful curved arms */}
        <mesh geometry={geos.parvatiArmR} material={mats.panchaloha} />
        <mesh geometry={geos.parvatiArmL} material={mats.panchaloha} />

        {/* Sacred blooming Pink & Gold Lotus (Padma) in right hand */}
        <group position={[-0.19, 0.51, 0.17]}>
          <mesh material={mats.lotusPink}>
            <sphereGeometry args={[0.048, 10, 8]} />
          </mesh>
          <mesh position={[0, 0.035, 0]} material={mats.burnishedGold}>
            <coneGeometry args={[0.026, 0.055, 6]} />
          </mesh>
        </group>

        {/* Serene head, Jhumka earrings & tall Karanda-makuta Crown */}
        <mesh position={[0, 0.61, 0.02]} scale={[0.92, 1.08, 0.94]} material={mats.panchaloha}>
          <sphereGeometry args={[0.105, 16, 14]} />
        </mesh>
        <mesh position={[0, 0.64, 0.118]} material={mats.ruby}>
          <sphereGeometry args={[0.014, 8, 8]} />
        </mesh>
        {[-0.108, 0.108].map((ex, ei) => (
          <mesh key={ei} position={[ex, 0.58, 0.02]} material={mats.burnishedGold}>
            <coneGeometry args={[0.022, 0.05, 8]} />
          </mesh>
        ))}
        <mesh position={[0, 0.7, 0.01]} geometry={geos.parvatiCrown} material={mats.burnishedGold} />
      </group>

      {/* Flanking Sanctum Standing Brass Deepam Lamps */}
      {[-1.22, 1.22].map((lx, i) => (
        <group key={i} position={[lx, 1.43, 0.35]}>
          <mesh position={[0, 0.22, 0]} material={mats.burnishedGold}>
            <cylinderGeometry args={[0.028, 0.08, 0.44, 12]} />
          </mesh>
          <mesh position={[0, 0.46, 0]} material={mats.burnishedGold}>
            <cylinderGeometry args={[0.1, 0.04, 0.06, 12]} />
          </mesh>
          <mesh position={[0, 0.54, 0]}>
            <coneGeometry args={[0.035, 0.12, 8]} />
            <meshStandardMaterial color="#fff3b5" emissive="#ff9f2e" emissiveIntensity={4.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
