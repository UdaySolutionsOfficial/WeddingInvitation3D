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

export function createStripedWallTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const stripes = 8;
  const sw = canvas.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#a9241e" : "#efe5d5";
    ctx.fillRect(i * sw, 0, sw + 1, canvas.height);
  }

  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const a = Math.random() * 0.06;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,250,235,${a})` : `rgba(40,18,12,${a})`;
    ctx.fillRect(x, y, 2 + Math.random() * 4, 2 + Math.random() * 3);
  }
  ctx.fillStyle = "rgba(70, 50, 42, 0.25)";
  ctx.fillRect(0, 0, canvas.width, 18);
  ctx.fillRect(0, canvas.height - 28, canvas.width, 28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(6, 1);
  return tex;
}

export function createStoneTileTexture(
  repeatX = 18,
  repeatY = 18,
  baseHex = "#6e6257"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const c = new THREE.Color(baseHex);
  const br = Math.round(c.r * 255);
  const bg = Math.round(c.g * 255);
  const bb = Math.round(c.b * 255);

  const tiles = 4;
  const ts = 512 / tiles;
  for (let r = 0; r < tiles; r++) {
    for (let col = 0; col < tiles; col++) {
      const delta = ((r * 7 + col * 13) % 16) - 8;
      ctx.fillStyle = `rgb(${Math.min(255, br + delta)}, ${Math.min(255, bg + delta)}, ${Math.max(
        0,
        bb + delta - 4
      )})`;
      ctx.fillRect(col * ts + 2, r * ts + 2, ts - 4, ts - 4);
    }
  }

  for (let i = 0; i < 5500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle =
      Math.random() > 0.5 ? "rgba(255,244,225,0.06)" : "rgba(28,20,16,0.09)";
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = "rgba(32, 24, 20, 0.55)";
  ctx.lineWidth = 4;
  for (let i = 0; i <= tiles; i++) {
    ctx.beginPath();
    ctx.moveTo(i * ts, 0);
    ctx.lineTo(i * ts, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * ts);
    ctx.lineTo(512, i * ts);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createGopuramTierTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#c9b59d";
  ctx.fillRect(0, 0, 1024, 512);

  const colors = ["#3ea6a0", "#d86b67", "#7c94b8", "#e2ba6e", "#b35870", "#558c73"];
  const cols = 12;
  const cw = 1024 / cols;

  ctx.fillStyle = "#5f4c41";
  ctx.fillRect(0, 0, 1024, 38);
  ctx.fillStyle = "#d99d4e";
  ctx.fillRect(0, 38, 1024, 14);
  ctx.fillStyle = "#563b33";
  ctx.fillRect(0, 462, 1024, 50);

  for (let i = 0; i < cols; i++) {
    const x = i * cw;
    const tone = colors[i % colors.length];
    ctx.fillStyle = "#4d3c36";
    ctx.fillRect(x + 8, 66, cw - 16, 384);

    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.roundRect(x + 14, 92, cw - 28, 340, [28, 28, 4, 4]);
    ctx.fill();

    ctx.fillStyle = "#f2dec4";
    ctx.beginPath();
    ctx.arc(x + cw / 2, 108, cw * 0.26, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = i % 2 === 0 ? "#e8c49d" : "#5da89c";
    ctx.beginPath();
    ctx.ellipse(x + cw / 2, 260, cw * 0.19, 85, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#d7a552";
    ctx.beginPath();
    ctx.arc(x + cw / 2, 175, cw * 0.13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#988473";
    ctx.fillRect(x + 3, 54, 10, 405);
    ctx.fillRect(x + cw - 13, 54, 10, 405);
  }

  for (let i = 0; i < 4000; i++) {
    ctx.fillStyle = `rgba(35, 22, 18, ${Math.random() * 0.12})`;
    ctx.fillRect(Math.random() * 1024, Math.random() * 512, 3, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMandapamCeilingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#ece0c7";
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = "#6c1f24";
  ctx.lineWidth = 22;
  ctx.strokeRect(18, 18, 476, 476);
  ctx.strokeStyle = "#2b5e4e";
  ctx.lineWidth = 6;
  ctx.strokeRect(36, 36, 440, 440);

  ctx.fillStyle = "#6c1f24";
  ctx.fillRect(244, 36, 24, 440);
  ctx.fillRect(36, 244, 440, 24);
  ctx.fillStyle = "#c89643";
  ctx.fillRect(253, 36, 6, 440);
  ctx.fillRect(36, 253, 440, 6);

  const centers = [
    [140, 140],
    [372, 140],
    [140, 372],
    [372, 372],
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
      ctx.ellipse(0, -44, 11, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#d9a94e";
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
