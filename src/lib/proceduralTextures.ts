import * as THREE from "three";

export interface FamilyScrollData {
  heading: string;
  title: string;
  surname: string;
  relation: string;
  parents: string[];
  grandRelation: string;
  grandparents: string[];
}

function sharpenTexture(tex: THREE.CanvasTexture, anisotropy = 8): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates clean wrap-around cylindrical UVs (angle around Y, normalized height 0..1)
 * for geometry exported without TEXCOORD_0 (e.g., carved granite temple pillars).
 */
export function ensureCylindricalUVs(geometry: THREE.BufferGeometry): void {
  if (geometry.getAttribute("uv")) return;
  const pos = geometry.getAttribute("position");
  if (!pos) return;
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  if (!box) return;

  const cx = (box.min.x + box.max.x) * 0.5;
  const cz = (box.min.z + box.max.z) * 0.5;
  const spanY = Math.max(0.001, box.max.y - box.min.y);
  const uvs = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) - cx;
    const y = pos.getY(i);
    const z = pos.getZ(i) - cz;
    const u = Math.atan2(z, x) / (Math.PI * 2) + 0.5;
    const v = (y - box.min.y) / spanY;
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
}

export function createStripedWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  const stripes = 8;
  const sw = canvas.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#a9241e" : "#efe5d5";
    ctx.fillRect(i * sw, 0, sw + 1, canvas.height);
  }

  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const a = Math.random() * 0.065;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,250,235,${a})` : `rgba(40,18,12,${a})`;
    ctx.fillRect(x, y, 2 + Math.random() * 4, 2 + Math.random() * 4);
  }
  ctx.fillStyle = "rgba(65, 42, 34, 0.34)";
  ctx.fillRect(0, 0, canvas.width, 32);
  ctx.fillRect(0, canvas.height - 52, canvas.width, 52);
  ctx.fillStyle = "#d9a248";
  ctx.fillRect(0, 32, canvas.width, 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(6, 1);
  return sharpenTexture(tex);
}

export function createStoneTileTexture(
  repeatX = 18,
  repeatY = 18,
  baseHex = "#6e6257"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 1024, 1024);

  const c = new THREE.Color(baseHex);
  const br = Math.round(c.r * 255);
  const bg = Math.round(c.g * 255);
  const bb = Math.round(c.b * 255);

  const tiles = 4;
  const ts = 1024 / tiles;
  for (let r = 0; r < tiles; r++) {
    for (let col = 0; col < tiles; col++) {
      const delta = ((r * 7 + col * 13) % 16) - 8;
      ctx.fillStyle = `rgb(${Math.min(255, br + delta)}, ${Math.min(255, bg + delta)}, ${Math.max(
        0,
        bb + delta - 4
      )})`;
      ctx.fillRect(col * ts + 3, r * ts + 3, ts - 6, ts - 6);
    }
  }

  for (let i = 0; i < 12000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    ctx.fillStyle =
      Math.random() > 0.5 ? "rgba(255,244,225,0.065)" : "rgba(28,20,16,0.095)";
    ctx.fillRect(x, y, 2 + Math.random() * 2, 2 + Math.random() * 2);
  }

  ctx.strokeStyle = "rgba(32, 24, 20, 0.58)";
  ctx.lineWidth = 6;
  for (let i = 0; i <= tiles; i++) {
    ctx.beginPath();
    ctx.moveTo(i * ts, 0);
    ctx.lineTo(i * ts, 1024);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * ts);
    ctx.lineTo(1024, i * ts);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return sharpenTexture(tex);
}

export function createGopuramTierTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#c9b399";
  ctx.fillRect(0, 0, 2048, 1024);

  const colors = ["#2f9993", "#cf5d56", "#5e7da6", "#dea94b", "#a64362", "#3f8769"];
  const cols = 12;
  const cw = 2048 / cols;

  // Carved top kapota cornice + gold band + base plinth
  ctx.fillStyle = "#523e34";
  ctx.fillRect(0, 0, 2048, 72);
  ctx.fillStyle = "#df9f3e";
  ctx.fillRect(0, 72, 2048, 28);
  ctx.fillStyle = "#9c2824";
  ctx.fillRect(0, 100, 2048, 16);
  ctx.fillStyle = "#4d332b";
  ctx.fillRect(0, 916, 2048, 108);
  ctx.fillStyle = "#d49c45";
  ctx.fillRect(0, 900, 2048, 16);

  for (let i = 0; i < cols; i++) {
    const x = i * cw;
    const tone = colors[i % colors.length];
    // Deep shadow recess
    ctx.fillStyle = "#42312b";
    ctx.fillRect(x + 14, 134, cw - 28, 756);

    // Polychrome niche stucco backing
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.roundRect(x + 26, 176, cw - 52, 680, [48, 48, 8, 8]);
    ctx.fill();

    // Carved kudu arch crown
    ctx.fillStyle = "#f4dfbe";
    ctx.beginPath();
    ctx.arc(x + cw / 2, 212, cw * 0.27, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = "#b87f35";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Inner deity/pillar motif
    ctx.fillStyle = i % 2 === 0 ? "#edd0a8" : "#4da298";
    ctx.beginPath();
    ctx.ellipse(x + cw / 2, 515, cw * 0.19, 168, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gold halo & ornament
    ctx.fillStyle = "#e0aa4b";
    ctx.beginPath();
    ctx.arc(x + cw / 2, 345, cw * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#9c2620";
    ctx.beginPath();
    ctx.arc(x + cw / 2, 345, cw * 0.05, 0, Math.PI * 2);
    ctx.fill();

    // Flanking carved stone pilasters
    ctx.fillStyle = "#b89f85";
    ctx.fillRect(x + 4, 118, 18, 780);
    ctx.fillRect(x + cw - 22, 118, 18, 780);
    ctx.fillStyle = "#6c5749";
    ctx.fillRect(x + 20, 118, 6, 780);
    ctx.fillRect(x + cw - 26, 118, 6, 780);
  }

  for (let i = 0; i < 8000; i++) {
    ctx.fillStyle = `rgba(35, 22, 18, ${Math.random() * 0.11})`;
    ctx.fillRect(Math.random() * 2048, Math.random() * 1024, 3, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return sharpenTexture(tex);
}

/**
 * Richly carved & painted Kakatiya / Telugu temple pillar texture with pasupu-kumkum bands,
 * sculpted lotus plinths, golden medallions, and peacock/vermilion ornamental borders.
 */
export function createCarvedPillarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  const baseGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  baseGrad.addColorStop(0, "#5e4635");
  baseGrad.addColorStop(0.2, "#7d6049");
  baseGrad.addColorStop(0.55, "#876a52");
  baseGrad.addColorStop(0.85, "#6b503c");
  baseGrad.addColorStop(1, "#543d2d");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Carved vertical temple stone flutes around circumference
  const flutes = 16;
  const fw = 1024 / flutes;
  for (let i = 0; i < flutes; i++) {
    const x = i * fw;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255, 226, 184, 0.09)" : "rgba(24, 14, 8, 0.16)";
    ctx.fillRect(x + 6, 150, fw - 12, 720);
    ctx.strokeStyle = "rgba(38, 22, 12, 0.45)";
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 4, 150, fw - 8, 720);
  }

  // Painted festive Telugu temple horizontal rings (remember canvas y=0 is TOP / v=1!)
  const band = (y: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, y, 1024, h);
  };

  // Top capital brackets & festoon collar (v = 0.78 .. 0.98)
  band(32, 32, "#9c221e"); // kumkum red crown border
  band(64, 18, "#e3af42"); // gold filigree
  band(130, 26, "#d49a28"); // turmeric stripe
  band(156, 20, "#8f1f1b"); // crimson stripe
  band(176, 14, "#246e69"); // peacock teal border

  // Mid-shaft colorful carved mandala band (v = 0.42 .. 0.58)
  band(440, 18, "#d49a28");
  band(458, 92, "#6e1c21");
  band(550, 18, "#d49a28");

  // Lotus / Chakra medallions inside mid band
  for (let m = 0; m < 8; m++) {
    const cx = (m + 0.5) * (1024 / 8);
    ctx.fillStyle = "#e6b856";
    ctx.beginPath();
    ctx.arc(cx, 504, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b7570";
    ctx.beginPath();
    ctx.arc(cx, 504, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4dfad";
    ctx.beginPath();
    ctx.arc(cx, 504, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Carved pearl/lotus petals around lower collar
  for (let p = 0; p < 16; p++) {
    const px = (p + 0.5) * fw;
    ctx.fillStyle = p % 2 === 0 ? "#d9a23f" : "#c74438";
    ctx.beginPath();
    ctx.arc(px, 208, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  // Lower Pasupu-Kumkum plinth rings (v = 0.04 .. 0.20)
  band(820, 22, "#e3ad34");
  band(842, 28, "#9c221e");
  band(870, 18, "#266e69");
  band(930, 34, "#8a1e1a");
  band(964, 20, "#d9a33f");

  // Granite mineral grain
  for (let i = 0; i < 11000; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? "rgba(255, 236, 200, 0.07)" : "rgba(20, 10, 6, 0.14)";
    ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 2 + Math.random() * 3, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return sharpenTexture(tex);
}

/**
 * Detailed carved granite & temple stone block texture for gopuram plinths, beams & shrines.
 */
export function createCarvedTempleStoneTexture(
  repeatX = 3,
  repeatY = 1
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#6c594a";
  ctx.fillRect(0, 0, 1024, 1024);

  const rows = 6;
  const rh = 1024 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = r % 2 === 0 ? 4 : 5;
    const cw = 1024 / cols;
    for (let c = 0; c < cols; c++) {
      const shade = ((r * 13 + c * 7) % 18) - 9;
      ctx.fillStyle = `rgb(${110 + shade}, ${90 + shade}, ${76 + shade})`;
      ctx.fillRect(c * cw + 4, r * rh + 4, cw - 8, rh - 8);
      ctx.strokeStyle = "rgba(255, 224, 184, 0.12)";
      ctx.lineWidth = 2;
      ctx.strokeRect(c * cw + 6, r * rh + 6, cw - 12, rh - 12);
    }
  }

  // Decorative carved frieze bands along top & bottom stone course
  ctx.fillStyle = "#9e2420";
  ctx.fillRect(0, 26, 1024, 24);
  ctx.fillStyle = "#dfa946";
  ctx.fillRect(0, 50, 1024, 14);
  ctx.fillRect(0, 954, 1024, 14);
  ctx.fillStyle = "#2b736e";
  ctx.fillRect(0, 968, 1024, 24);

  for (let i = 0; i < 10000; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? "rgba(255,240,210,0.06)" : "rgba(24,14,10,0.12)";
    ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 3, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return sharpenTexture(tex);
}

export function createMandapamCeilingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#ece0c7";
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = "#6c1f24";
  ctx.lineWidth = 42;
  ctx.strokeRect(36, 36, 952, 952);
  ctx.strokeStyle = "#2b5e4e";
  ctx.lineWidth = 12;
  ctx.strokeRect(72, 72, 880, 880);

  ctx.fillStyle = "#6c1f24";
  ctx.fillRect(488, 72, 48, 880);
  ctx.fillRect(72, 488, 880, 48);
  ctx.fillStyle = "#c89643";
  ctx.fillRect(506, 72, 12, 880);
  ctx.fillRect(72, 506, 880, 12);

  const centers = [
    [280, 280],
    [744, 280],
    [280, 744],
    [744, 744],
  ];
  const palette = ["#8f282a", "#3a6e59", "#c98b32", "#476a8c"];
  centers.forEach(([cx, cy]) => {
    for (let k = 0; k < 12; k++) {
      const ang = (k / 12) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = palette[k % palette.length];
      ctx.beginPath();
      ctx.ellipse(0, -88, 22, 56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#d9a94e";
    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return sharpenTexture(tex);
}

export function createOlaiLeafTexture(line1: string, line2: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, "#9f7847");
  grad.addColorStop(0.15, "#d8b47b");
  grad.addColorStop(0.5, "#e6c792");
  grad.addColorStop(0.85, "#d8b47b");
  grad.addColorStop(1, "#9a7343");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 256);

  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle =
      y % 6 === 0 ? "rgba(95, 62, 28, 0.14)" : "rgba(255, 244, 218, 0.12)";
    ctx.fillRect(0, y, 1024, 1.5);
  }

  [120, 904].forEach((cx) => {
    ctx.fillStyle = "#1c120b";
    ctx.beginPath();
    ctx.arc(cx, 128, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#6e4e2a";
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  ctx.fillStyle = "#2d1d11";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic 600 44px Georgia, 'Times New Roman', serif";
  ctx.fillText(line1, 512, 104);
  ctx.fillText(line2, 512, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFamilyScrollTexture(family: FamilyScrollData): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#4c121e");
  grad.addColorStop(0.5, "#5c1726");
  grad.addColorStop(1, "#46101b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 1024);

  for (let y = 0; y < 1024; y += 4) {
    ctx.fillStyle = "rgba(255, 224, 178, 0.02)";
    ctx.fillRect(0, y, 768, 1);
  }

  ctx.strokeStyle = "#e1c07b";
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, 704, 960);
  ctx.strokeStyle = "rgba(225, 192, 123, 0.5)";
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, 672, 928);

  const drawLotus = (cx: number, cy: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "#e7c985";
    for (const [dx, rot, w, h] of [
      [0, 0, 9, 20],
      [-12, -0.42, 8, 16],
      [12, 0.42, 8, 16],
      [-21, -0.78, 6, 12],
      [21, 0.78, 6, 12],
    ]) {
      ctx.save();
      ctx.translate(dx, 0);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, w, h, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = "rgba(231, 201, 133, 0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-70, 26);
    ctx.quadraticCurveTo(0, 18, 70, 26);
    ctx.stroke();
    ctx.restore();
  };

  drawLotus(384, 118);
  drawLotus(384, 905);

  ctx.textAlign = "center";
  ctx.fillStyle = "#e7c985";
  ctx.font = "600 22px system-ui, sans-serif";
  ctx.fillText(family.heading, 384, 212);

  ctx.fillStyle = "#f4dfad";
  ctx.font = "500 66px Georgia, serif";
  ctx.fillText(family.title, 384, 304);

  ctx.font = "italic 400 40px Georgia, serif";
  ctx.fillText(family.surname, 384, 362);

  ctx.strokeStyle = "rgba(231, 201, 133, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(220, 412);
  ctx.lineTo(548, 412);
  ctx.stroke();

  ctx.fillStyle = "#cfa964";
  ctx.font = "600 20px system-ui, sans-serif";
  ctx.fillText(family.relation, 384, 466);

  ctx.fillStyle = "#f4e7ca";
  ctx.font = "500 32px Georgia, serif";
  ctx.fillText(family.parents[0], 384, 522);
  ctx.fillText(family.parents[1], 384, 566);

  ctx.fillStyle = "#cfa964";
  ctx.font = "600 20px system-ui, sans-serif";
  ctx.fillText(family.grandRelation, 384, 652);

  ctx.fillStyle = "#f0dfb9";
  ctx.font = "italic 400 30px Georgia, serif";
  ctx.fillText(family.grandparents[0], 384, 706);
  ctx.fillText(family.grandparents[1], 384, 748);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBananaLeafTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#387228");
  grad.addColorStop(0.47, "#4d8e35");
  grad.addColorStop(0.5, "#69a649");
  grad.addColorStop(0.53, "#4c8b34");
  grad.addColorStop(1, "#326622");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  ctx.strokeStyle = "rgba(182, 224, 130, 0.22)";
  ctx.lineWidth = 2;
  for (let x = -200; x < 1200; x += 14) {
    ctx.beginPath();
    ctx.moveTo(x, 256);
    ctx.lineTo(x + 65, 0);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, 256);
    ctx.lineTo(x + 65, 512);
    ctx.stroke();
  }

  ctx.fillStyle = "#8ebc61";
  ctx.fillRect(0, 248, 1024, 16);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTimberTableTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#481c0d";
  ctx.fillRect(0, 0, 1024, 512);

  for (let i = 0; i < 180; i++) {
    const y = Math.random() * 512;
    ctx.strokeStyle =
      i % 2 === 0 ? "rgba(110, 48, 22, 0.25)" : "rgba(24, 8, 4, 0.28)";
    ctx.lineWidth = 2 + Math.random() * 6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(
      320,
      y + (Math.random() - 0.5) * 28,
      700,
      y + (Math.random() - 0.5) * 28,
      1024,
      y
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates authentic granular/spiced textures for the 11 Virundhu banana-leaf dishes.
 */
export function createDishTexture(
  variant: "rice" | "appalam" | "poriyal" | "kootu" | "sambar" | "rasam" | "vada" | "pickle" | "payasam"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  if (variant === "rice") {
    ctx.fillStyle = "#f2eee6";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const rot = Math.random() * Math.PI;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#e6e0d2" : "#faf7f0";
      ctx.fillRect(-3, -1, 6, 2.2);
      ctx.restore();
    }
  } else if (variant === "appalam") {
    ctx.fillStyle = "#efe0b4";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 380; i++) {
      ctx.fillStyle = i % 3 === 0 ? "rgba(182, 145, 76, 0.36)" : "rgba(255, 250, 232, 0.45)";
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 1.5 + Math.random() * 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = "rgba(75, 52, 24, 0.42)";
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
  } else if (variant === "poriyal") {
    ctx.fillStyle = "#6ea243";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = i % 4 === 0 ? "#f4f5e9" : i % 3 === 0 ? "#497928" : "#89be59";
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 4, 3);
    }
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = "#2b1d14";
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (variant === "kootu") {
    ctx.fillStyle = "#dfc15b";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = i % 3 === 0 ? "#f7ecc4" : i % 3 === 1 ? "#c79934" : "#ebcf73";
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (variant === "sambar") {
    ctx.fillStyle = "#a95023";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 500; i++) {
      ctx.fillStyle = i % 5 === 0 ? "#3f6e27" : i % 2 === 0 ? "#cc682d" : "#7e3111";
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (variant === "rasam") {
    ctx.fillStyle = "#a8441e";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 360; i++) {
      ctx.fillStyle = i % 6 === 0 ? "#5a8a38" : i % 2 === 0 ? "#d1622e" : "#401809";
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 1.5 + Math.random() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (variant === "vada") {
    ctx.fillStyle = "#be732b";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 800; i++) {
      ctx.fillStyle = i % 7 === 0 ? "#24160e" : i % 2 === 0 ? "#d99142" : "#964f16";
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
    }
  } else if (variant === "pickle") {
    ctx.fillStyle = "#ad241d";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = i % 3 === 0 ? "#59100c" : "#df4633";
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 5, 4);
    }
  } else {
    ctx.fillStyle = "#efe2c4";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = i % 5 === 0 ? "#b87a2a" : "#ffffff";
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Speckled bronze-granite texture for the RSVP Shrine backdrop matching rsvp.png.
 */
export function createShrineStoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createRadialGradient(256, 220, 40, 256, 256, 360);
  grad.addColorStop(0, "#4e392d");
  grad.addColorStop(1, "#221814");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 7000; i++) {
    ctx.fillStyle =
      Math.random() > 0.55 ? "rgba(255,232,195,0.06)" : "rgba(12,8,6,0.14)";
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 3, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * High-resolution (2048x2048) disciplined Dravidian / Telugu Raja Gopuram facade texture
 * aligned 1-to-1 with the STL elevation bands (0..204mm -> V=0..1) so carved stone, cornices,
 * Sudhai painted niches, diamond Shala-shikhara lattice, and golden Kalasams read crisp & sharp.
 */
export function createRemeshyGopuramFacadeTexture(): THREE.CanvasTexture {
  const S = 2048;
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(0.5, 0.5);

  const mmToCy = (mm: number) => Math.round((1 - mm / 204.0) * S);
  const cxCenter = S / 2;

  ctx.fillStyle = "#e8d5b8";
  ctx.fillRect(0, 0, S, S);

  // 1. CREST KALASAMS (184..204mm -> top band)
  const yKalasamBot = mmToCy(184);
  const goldGrad = ctx.createLinearGradient(0, 0, 0, yKalasamBot);
  goldGrad.addColorStop(0, "#ffe48f");
  goldGrad.addColorStop(0.5, "#ebba4d");
  goldGrad.addColorStop(1, "#b88224");
  ctx.fillStyle = goldGrad;
  ctx.fillRect(0, 0, S, yKalasamBot + 6);

  // 2. SHALA-SHIKHARA VAULTED ROOF & MAKARA HORNS (148..184mm)
  const yShikTop = yKalasamBot;
  const yShikBot = mmToCy(148);
  const shikH = yShikBot - yShikTop;

  const shikGrad = ctx.createLinearGradient(0, yShikTop, 0, yShikBot);
  shikGrad.addColorStop(0, "#f0dcbe");
  shikGrad.addColorStop(0.55, "#e2c598");
  shikGrad.addColorStop(1, "#c7a474");
  ctx.fillStyle = shikGrad;
  ctx.fillRect(0, yShikTop, S, shikH);

  ctx.save();
  ctx.beginPath();
  ctx.rect(cxCenter - 460, yShikTop + 10, 920, shikH - 60);
  ctx.clip();
  ctx.strokeStyle = "#b57c35";
  ctx.lineWidth = 5;
  for (let d = -1200; d <= 1200; d += 44) {
    ctx.beginPath();
    ctx.moveTo(cxCenter + d, yShikTop);
    ctx.lineTo(cxCenter + d + shikH * 0.85, yShikBot);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cxCenter + d, yShikTop);
    ctx.lineTo(cxCenter + d - shikH * 0.85, yShikBot);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = "#dfb048";
  ctx.fillRect(0, yShikTop, cxCenter - 470, shikH - 20);
  ctx.fillRect(cxCenter + 470, yShikTop, cxCenter - 470, shikH - 20);
  ctx.fillStyle = "#9c261f";
  ctx.fillRect(0, yShikBot - 52, S, 18);
  ctx.fillStyle = "#e3b145";
  ctx.fillRect(0, yShikBot - 34, S, 16);
  ctx.fillStyle = "#efe0c6";
  ctx.fillRect(0, yShikBot - 18, S, 18);

  // Cleanly bounded central Kirtimukha / Simha-lalata crest jewel
  ctx.fillStyle = "#d99e38";
  ctx.beginPath();
  ctx.arc(cxCenter, yShikTop + shikH * 0.48, 86, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#a3241d";
  ctx.beginPath();
  ctx.arc(cxCenter, yShikTop + shikH * 0.48, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f7d57c";
  ctx.beginPath();
  ctx.arc(cxCenter, yShikTop + shikH * 0.48, 22, 0, Math.PI * 2);
  ctx.fill();

  // 3. FOUR DIMINISHING DRAVIDIAN TALA STORIES (128..148, 104..128, 80..104, 48..80mm)
  const stories = [
    { topMm: 148, botMm: 128, halfPx: 685, nichesPerSide: 4 },
    { topMm: 128, botMm: 104, halfPx: 745, nichesPerSide: 5 },
    { topMm: 104, botMm: 80, halfPx: 815, nichesPerSide: 6 },
    { topMm: 80, botMm: 48, halfPx: 915, nichesPerSide: 7 },
  ];
  const heritagePalette = ["#277e78", "#b3342c", "#cf9432", "#3a5a8a", "#367352"];

  stories.forEach((st, sIdx) => {
    const y0 = mmToCy(st.topMm);
    const y1 = mmToCy(st.botMm);
    const h = y1 - y0;

    const corniceH = Math.round(h * 0.24);
    const baseShelfH = Math.round(h * 0.13);
    const wallY0 = y0 + corniceH;
    const wallY1 = y1 - baseShelfH;
    const wallH = wallY1 - wallY0;

    ctx.fillStyle = "#f2e4cc";
    ctx.fillRect(0, y0, S, corniceH - 12);
    ctx.fillStyle = "#947a5e";
    ctx.fillRect(0, y0 + corniceH - 12, S, 12);
    ctx.fillStyle = "#dfa83e";
    ctx.fillRect(0, y0 + Math.round(corniceH * 0.56), S, 10);

    ctx.fillStyle = "#cbb395";
    ctx.fillRect(0, wallY1, S, baseShelfH);
    ctx.fillStyle = "#7a624c";
    ctx.fillRect(0, y1 - 8, S, 8);

    ctx.fillStyle = "#e8d6b9";
    ctx.fillRect(0, wallY0, S, wallH);

    const centerGap = Math.round(135 - sIdx * 10);
    const sideAvail = st.halfPx - centerGap;
    const bayW = sideAvail / st.nichesPerSide;

    for (let n = 0; n < st.nichesPerSide; n++) {
      const hue = heritagePalette[(n + sIdx) % heritagePalette.length];
      [-1, 1].forEach((dir) => {
        const xStart =
          dir === 1
            ? cxCenter + centerGap + n * bayW
            : cxCenter - centerGap - (n + 1) * bayW;

        ctx.fillStyle = "#4d382d";
        ctx.fillRect(xStart + 8, wallY0 + 12, bayW - 16, wallH - 22);

        ctx.fillStyle = hue;
        ctx.fillRect(xStart + 14, wallY0 + 20, bayW - 28, wallH - 34);

        const mx = xStart + bayW * 0.5;
        ctx.fillStyle = "#f4e5cb";
        ctx.beginPath();
        ctx.arc(mx, wallY0 + 36, Math.max(10, bayW * 0.24), Math.PI, 0);
        ctx.fill();

        ctx.fillStyle = "#e8c488";
        ctx.beginPath();
        ctx.ellipse(
          mx,
          wallY0 + wallH * 0.58,
          Math.max(8, bayW * 0.14),
          Math.max(16, wallH * 0.22),
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();

        ctx.fillStyle = "#efe0c8";
        ctx.fillRect(xStart - 4, wallY0, 12, wallH);
      });
    }

    ctx.fillStyle = "#d99f3c";
    ctx.fillRect(cxCenter - centerGap + 6, wallY0 + 6, (centerGap - 6) * 2, wallH - 12);
    ctx.fillStyle = "#9c261f";
    ctx.fillRect(cxCenter - centerGap + 18, wallY0 + 14, (centerGap - 18) * 2, wallH - 22);
    ctx.fillStyle = "#2b1912";
    ctx.fillRect(cxCenter - centerGap + 38, wallY0 + 34, (centerGap - 38) * 2, wallH - 38);
  });

  // 4. GRAND LOWER KAPOTA EAVE (40..48mm)
  const yEaveTop = mmToCy(48);
  const yEaveBot = mmToCy(40);
  ctx.fillStyle = "#dfcbb0";
  ctx.fillRect(0, yEaveTop, S, yEaveBot - yEaveTop);
  ctx.fillStyle = "#9c241e";
  ctx.fillRect(0, yEaveTop + 12, S, 16);
  ctx.fillStyle = "#dfab42";
  ctx.fillRect(0, yEaveTop + 28, S, 14);
  ctx.fillStyle = "#6e5844";
  ctx.fillRect(0, yEaveBot - 14, S, 14);

  // 5. GRANITE ADHISHTHANA GATEWAY & SIDE SHRINE NICHES (0..40mm)
  const yBaseTop = yEaveBot;
  const rows = 7;
  const cols = 18;
  const rH = (S - yBaseTop) / rows;
  const cW = S / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (cW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const shade = ((r * 11 + (c + 5) * 7) % 16) - 8;
      const baseR = r === rows - 1 ? 84 : 122;
      const baseG = r === rows - 1 ? 68 : 102;
      const baseB = r === rows - 1 ? 56 : 84;
      ctx.fillStyle = `rgb(${baseR + shade}, ${baseG + shade}, ${baseB + shade})`;
      ctx.fillRect(c * cW + offset + 3, yBaseTop + r * rH + 3, cW - 6, rH - 6);
      ctx.strokeStyle = "rgba(38, 26, 18, 0.45)";
      ctx.lineWidth = 3;
      ctx.strokeRect(c * cW + offset + 2, yBaseTop + r * rH + 2, cW - 4, rH - 4);
    }
  }

  [-1, 1].forEach((dir) => {
    const nx = cxCenter + dir * 515;
    ctx.fillStyle = "#ab3228";
    ctx.fillRect(nx - 120, yBaseTop + 60, 240, 44);
    ctx.fillStyle = "#d9a242";
    ctx.fillRect(nx - 120, yBaseTop + 104, 240, 14);
    ctx.fillStyle = "#3b281e";
    ctx.fillRect(nx - 66, yBaseTop + 124, 132, 190);
  });

  for (let i = 0; i < 24000; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? "rgba(255,244,224,0.045)" : "rgba(24,14,10,0.075)";
    ctx.fillRect(Math.random() * S, Math.random() * S, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return sharpenTexture(tex, 8);
}
