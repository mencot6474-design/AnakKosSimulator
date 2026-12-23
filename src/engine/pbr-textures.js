import THREE from './three-globals.js';

// =========================================================================
// 1. PROCEDURAL HIGH-RES PBR TEXTURE GENERATOR (Albedo + Bump + Roughness)
// =========================================================================
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createWoodTextures(options) {
  const {
    baseR = 148, baseG = 104, baseB = 66,
    grainContrast = 28,
    planks = 0,
    repeatX = 1, repeatY = 1,
    seed = 42,
    size = 512
  } = options;

  const rand = seededRandom(seed);
  const albedoCanvas = makeCanvas(size, size);
  const bumpCanvas = makeCanvas(size, size);
  const roughCanvas = makeCanvas(size, size);
  const aCtx = albedoCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  aCtx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#909090';
  rCtx.fillRect(0, 0, size, size);

  // Draw planks if floor
  const plankCount = planks > 0 ? planks : 1;
  const plankW = size / plankCount;

  for (let p = 0; p < plankCount; p++) {
    const px = p * plankW;
    const toneShift = (rand() - 0.5) * 26;
    const r = Math.min(255, Math.max(0, baseR + toneShift));
    const g = Math.min(255, Math.max(0, baseG + toneShift * 0.85));
    const b = Math.min(255, Math.max(0, baseB + toneShift * 0.65));

    aCtx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
    aCtx.fillRect(px, 0, plankW, size);

    const rVal = (125 + (rand() - 0.5) * 35) | 0;
    rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    rCtx.fillRect(px, 0, plankW, size);

    // Fine wood grain fibers
    const fibers = planks > 0 ? 95 : 280;
    for (let i = 0; i < fibers; i++) {
      const fx = px + rand() * plankW;
      const dark = rand() > 0.45 ? -1 : 1;
      const alpha = 0.04 + rand() * 0.11;
      const w = 0.6 + rand() * 2.2;
      const waveAmp = 1.5 + rand() * 4.5;
      const waveFreq = 0.008 + rand() * 0.015;
      const phase = rand() * Math.PI * 2;

      aCtx.strokeStyle = dark < 0
        ? `rgba(${Math.max(0, r - grainContrast) | 0},${Math.max(0, g - grainContrast) | 0},${Math.max(0, b - grainContrast) | 0},${alpha})`
        : `rgba(${Math.min(255, r + grainContrast * 0.6) | 0},${Math.min(255, g + grainContrast * 0.5) | 0},${Math.min(255, b + grainContrast * 0.4) | 0},${alpha * 0.8})`;
      aCtx.lineWidth = w;
      aCtx.beginPath();
      for (let y = 0; y <= size; y += 16) {
        const xOff = Math.sin(y * waveFreq + phase) * waveAmp;
        const cx = Math.min(px + plankW - 1, Math.max(px + 1, fx + xOff));
        if (y === 0) aCtx.moveTo(cx, y);
        else aCtx.lineTo(cx, y);
      }
      aCtx.stroke();

      bCtx.strokeStyle = dark < 0 ? `rgba(60,60,60,${alpha * 1.4})` : `rgba(190,190,190,${alpha})`;
      bCtx.lineWidth = w;
      bCtx.beginPath();
      for (let y = 0; y <= size; y += 32) {
        const xOff = Math.sin(y * waveFreq + phase) * waveAmp;
        const cx = Math.min(px + plankW - 1, Math.max(px + 1, fx + xOff));
        if (y === 0) bCtx.moveTo(cx, y);
        else bCtx.lineTo(cx, y);
      }
      bCtx.stroke();
    }

    // Occasional subtle wood knots
    if (rand() > 0.45) {
      const kx = px + plankW * (0.25 + rand() * 0.5);
      const ky = rand() * size;
      const kr = 4 + rand() * 8;
      const grad = aCtx.createRadialGradient(kx, ky, 1, kx, ky, kr);
      grad.addColorStop(0, `rgba(${Math.max(0, r - 48) | 0},${Math.max(0, g - 42) | 0},${Math.max(0, b - 34) | 0},0.42)`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      aCtx.fillStyle = grad;
      aCtx.beginPath();
      aCtx.ellipse(kx, ky, kr * 0.65, kr * 1.7, 0, 0, Math.PI * 2);
      aCtx.fill();
    }

    // Plank seams & horizontal joints
    if (planks > 0) {
      aCtx.fillStyle = 'rgba(28, 18, 10, 0.58)';
      aCtx.fillRect(px, 0, 2, size);
      bCtx.fillStyle = '#181818';
      bCtx.fillRect(px, 0, 2.5, size);
      rCtx.fillStyle = '#e5e5e5';
      rCtx.fillRect(px, 0, 2.5, size);

      const jointY = ((p * 173 + 90) % size);
      aCtx.fillRect(px, jointY, plankW, 2);
      bCtx.fillRect(px, jointY, plankW, 2.5);
    }
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  [map, bumpMap, roughnessMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.anisotropy = 8;
  });
  map.encoding = THREE.sRGBEncoding;
  return { map, bumpMap, roughnessMap };
}

function createFabricTextures(options) {
  const {
    color = '#e8e2d8',
    weaveColor = '#d2c9bc',
    scale = 4,
    repeatX = 4, repeatY = 4,
    knit = false,
    quilted = false,
    size = 512
  } = options;

  const aCan = makeCanvas(size, size);
  const bCan = makeCanvas(size, size);
  const aCtx = aCan.getContext('2d');
  const bCtx = bCan.getContext('2d');

  aCtx.fillStyle = color;
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  if (knit) {
    // Chunky waffle/knit blanket pattern
    const step = 16;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        aCtx.fillStyle = 'rgba(0,0,0,0.08)';
        aCtx.fillRect(x + 2, y + 2, step - 4, step - 4);
        aCtx.strokeStyle = 'rgba(255,255,255,0.12)';
        aCtx.lineWidth = 2;
        aCtx.strokeRect(x + 1, y + 1, step - 2, step - 2);

        bCtx.fillStyle = '#404040';
        bCtx.fillRect(x + 3, y + 3, step - 6, step - 6);
        bCtx.strokeStyle = '#d8d8d8';
        bCtx.lineWidth = 2.5;
        bCtx.strokeRect(x + 1, y + 1, step - 2, step - 2);
      }
    }
  } else {
    // Fine linen cross-weave
    aCtx.strokeStyle = weaveColor;
    aCtx.globalAlpha = 0.28;
    aCtx.lineWidth = 1;
    bCtx.strokeStyle = '#9a9a9a';
    bCtx.lineWidth = 1;

    for (let i = 0; i < size; i += scale) {
      aCtx.beginPath(); aCtx.moveTo(i, 0); aCtx.lineTo(i, size); aCtx.stroke();
      aCtx.beginPath(); aCtx.moveTo(0, i); aCtx.lineTo(size, i); aCtx.stroke();
      bCtx.beginPath(); bCtx.moveTo(i, 0); bCtx.lineTo(i, size); bCtx.stroke();
      bCtx.beginPath(); bCtx.moveTo(0, i); bCtx.lineTo(size, i); bCtx.stroke();
    }
    aCtx.globalAlpha = 1;
  }

  if (quilted) {
    // Diamond mattress quilting
    const step = 64;
    aCtx.strokeStyle = 'rgba(130, 122, 112, 0.25)';
    aCtx.lineWidth = 2;
    bCtx.strokeStyle = '#383838';
    bCtx.lineWidth = 3;
    for (let i = -size; i < size * 2; i += step) {
      aCtx.beginPath(); aCtx.moveTo(i, 0); aCtx.lineTo(i + size, size); aCtx.stroke();
      aCtx.beginPath(); aCtx.moveTo(i, size); aCtx.lineTo(i + size, 0); aCtx.stroke();
      bCtx.beginPath(); bCtx.moveTo(i, 0); bCtx.lineTo(i + size, size); bCtx.stroke();
      bCtx.beginPath(); bCtx.moveTo(i, size); bCtx.lineTo(i + size, 0); bCtx.stroke();
    }
  }

  // Soft organic mottling so fabric never looks flat
  const rand = seededRandom(19);
  for (let i = 0; i < 65; i++) {
    const x = rand() * size, y = rand() * size, r = 24 + rand() * 55;
    const g = aCtx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.035)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    aCtx.fillStyle = g;
    aCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const map = new THREE.CanvasTexture(aCan);
  const bumpMap = new THREE.CanvasTexture(bCan);
  [map, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.anisotropy = 8;
  });
  map.encoding = THREE.sRGBEncoding;
  return { map, bumpMap };
}

function createPlasterTextures() {
  const size = 512;
  const aCan = makeCanvas(size, size);
  const bCan = makeCanvas(size, size);
  const aCtx = aCan.getContext('2d');
  const bCtx = bCan.getContext('2d');
  aCtx.fillStyle = '#ece6dc';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const rand = seededRandom(77);
  for (let i = 0; i < 1800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 3.5;
    const v = rand() > 0.5 ? 255 : 195;
    aCtx.fillStyle = `rgba(${v},${v - 5},${v - 12},0.055)`;
    aCtx.fillRect(x, y, r, r);

    const bv = 105 + (rand() * 45) | 0;
    bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    bCtx.fillRect(x, y, r, r);
  }

  // Soft venetian plaster clouds
  for (let i = 0; i < 35; i++) {
    const x = rand() * size, y = rand() * size, r = 40 + rand() * 90;
    const g = aCtx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(255,252,246,0.06)' : 'rgba(195,185,170,0.06)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    aCtx.fillStyle = g;
    aCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const map = new THREE.CanvasTexture(aCan);
  const bumpMap = new THREE.CanvasTexture(bCan);
  [map, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 2);
    t.anisotropy = 8;
  });
  map.encoding = THREE.sRGBEncoding;
  return { map, bumpMap };
}

function createRugTexture() {
  const size = 512;
  const aCan = makeCanvas(size, size);
  const bCan = makeCanvas(size, size);
  const aCtx = aCan.getContext('2d');
  const bCtx = bCan.getContext('2d');

  aCtx.fillStyle = '#ddd4c5';
  aCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#707070';
  bCtx.fillRect(0, 0, size, size);

  // Minimalist Moroccan diamond lines
  aCtx.strokeStyle = 'rgba(72, 62, 54, 0.36)';
  aCtx.lineWidth = 4;
  const step = 128;
  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      aCtx.beginPath();
      aCtx.moveTo(x + step / 2, y + 8);
      aCtx.lineTo(x + step - 8, y + step / 2);
      aCtx.lineTo(x + step / 2, y + step - 8);
      aCtx.lineTo(x + 8, y + step / 2);
      aCtx.closePath();
      aCtx.stroke();
    }
  }

  // Soft tufted fibers
  const rand = seededRandom(123);
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size, y = rand() * size;
    const shade = rand() > 0.5 ? 'rgba(255,250,242,0.16)' : 'rgba(95,82,68,0.14)';
    aCtx.fillStyle = shade;
    aCtx.fillRect(x, y, 2, 3);
    const bv = (90 + rand() * 140) | 0;
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(x, y, 2, 2);
  }

  // Border band
  aCtx.strokeStyle = 'rgba(110, 92, 76, 0.45)';
  aCtx.lineWidth = 14;
  aCtx.strokeRect(18, 18, size - 36, size - 36);

  const map = new THREE.CanvasTexture(aCan);
  const bumpMap = new THREE.CanvasTexture(bCan);
  map.encoding = THREE.sRGBEncoding;
  map.anisotropy = 8;
  return { map, bumpMap };
}

function createArtTexture(variant) {
  const c = makeCanvas(512, 640);
  const ctx = c.getContext('2d');
  // Off-white mat paper
  ctx.fillStyle = '#f5f0e6';
  ctx.fillRect(0, 0, 512, 640);

  // Inner artwork
  ctx.save();
  ctx.beginPath();
  ctx.rect(52, 56, 408, 528);
  ctx.clip();

  if (variant === 0) {
    // Warm Bauhaus organic arches
    ctx.fillStyle = '#ebe3d5';
    ctx.fillRect(52, 56, 408, 528);

    ctx.fillStyle = '#c97b53';
    ctx.beginPath();
    ctx.arc(256, 350, 145, Math.PI, 0);
    ctx.lineTo(401, 584);
    ctx.lineTo(111, 584);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#2d3339';
    ctx.beginPath();
    ctx.arc(195, 225, 62, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#3c322b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(305, 390, 92, 0.2, Math.PI * 1.45);
    ctx.stroke();
  } else {
    // Minimalist botanical leaf shadow study
    const g = ctx.createLinearGradient(52, 56, 460, 584);
    g.addColorStop(0, '#e5dfd2');
    g.addColorStop(1, '#d4c9b8');
    ctx.fillStyle = g;
    ctx.fillRect(52, 56, 408, 528);

    ctx.strokeStyle = '#3b4a3e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(220, 584);
    ctx.quadraticCurveTo(235, 360, 290, 140);
    ctx.stroke();

    ctx.fillStyle = '#4f6253';
    const leaves = [
      [242, 430, -0.7, 56, 22],
      [258, 355, 0.65, 64, 24],
      [265, 275, -0.6, 58, 22],
      [280, 200, 0.55, 48, 19]
    ];
    leaves.forEach(([lx, ly, ang, rx, ry]) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(rx * 0.6, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }
  ctx.restore();

  // Subtle inner mat shadow
  ctx.strokeStyle = 'rgba(0,0,0,0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 56, 408, 528);

  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function createMonitorTexture() {
  const c = makeCanvas(1024, 430);
  const ctx = c.getContext('2d');
  // Classic Windows 95/98 Teal Desktop
  ctx.fillStyle = '#008080';
  ctx.fillRect(0, 0, 1024, 430);

  // Classic Desktop Icons on Left
  const icons = ['My PC', 'Kerja.exe', 'Toko PLN', 'Hiburan'];
  icons.forEach((lbl, idx) => {
    const y = 26 + idx * 78;
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(28, y, 36, 32);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, y, 36, 32);
    ctx.fillStyle = '#000080';
    ctx.fillRect(34, y + 6, 24, 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lbl, 46, y + 48);
  });

  // Classic Centered Windows 98 Window
  const wx = 190, wy = 34, ww = 660, wh = 330;
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.strokeStyle = '#404040';
  ctx.beginPath();
  ctx.moveTo(wx + ww, wy); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(wx, wy + wh);
  ctx.stroke();

  // Navy Titlebar
  const tbg = ctx.createLinearGradient(wx + 4, wy + 4, wx + ww - 4, wy + 4);
  tbg.addColorStop(0, '#000080');
  tbg.addColorStop(1, '#1084d0');
  ctx.fillStyle = tbg;
  ctx.fillRect(wx + 5, wy + 5, ww - 10, 28);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px Tahoma, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Windows 98 — OS Anak Kos Classic', wx + 14, wy + 24);

  // Inner white recessed panel
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(wx + 16, wy + 52, ww - 32, wh - 68);
  ctx.strokeStyle = '#808080';
  ctx.lineWidth = 2;
  ctx.strokeRect(wx + 16, wy + 52, ww - 32, wh - 68);

  // Fake classic rows inside window
  for (let i = 0; i < 4; i++) {
    const ry = wy + 72 + i * 56;
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(wx + 30, ry, ww - 60, 42);
    ctx.fillStyle = '#000080';
    ctx.fillRect(wx + 42, ry + 11, 180 + (i % 2) * 60, 9);
    ctx.fillStyle = '#666666';
    ctx.fillRect(wx + 42, ry + 26, 260, 6);
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(wx + ww - 130, ry + 9, 86, 24);
  }

  // Classic Bottom Taskbar
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(0, 392, 1024, 38);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 392, 1024, 2);

  // Raised Start Button
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(8, 398, 86, 26);
  ctx.strokeStyle = '#ffffff';
  ctx.strokeRect(8, 398, 86, 26);
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 14px Tahoma, sans-serif';
  ctx.fillText('Start', 34, 416);
  // 4-color mini flag
  ctx.fillStyle = '#ef4444'; ctx.fillRect(15, 405, 6, 6);
  ctx.fillStyle = '#22c55e'; ctx.fillRect(22, 405, 6, 6);
  ctx.fillStyle = '#3b82f6'; ctx.fillRect(15, 412, 6, 6);
  ctx.fillStyle = '#eab308'; ctx.fillRect(22, 412, 6, 6);

  // Right clock tray
  ctx.strokeStyle = '#808080';
  ctx.strokeRect(932, 398, 82, 26);
  ctx.fillStyle = '#000000';
  ctx.font = '13px Tahoma, sans-serif';
  ctx.fillText('08:00', 954, 416);

  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}


export {
  makeCanvas,
  seededRandom,
  createWoodTextures,
  createFabricTextures,
  createPlasterTextures,
  createRugTexture,
  createArtTexture,
  createMonitorTexture
};
