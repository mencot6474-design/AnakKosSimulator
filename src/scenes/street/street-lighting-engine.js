// ============================================================================
// Module: src/scenes/street/street-lighting-engine.js
// Physically-inspired continuous 24-hour 2D outdoor lighting & atmospheric
// transition engine for Jalan Melati (Dawn -> Morning -> Midday -> Golden Hour
// -> Sunset/Maghrib -> Blue Hour -> Moonlit Night).
// - Zero abrupt step jumps: cyclic keyframe interpolation + smooth visual clock
//   easing (even when game time jumps after sleep/activities).
// - Multi-pass realistic 2D lighting: multiply atmospheric grade (preserves
//   deep natural contrast), diagonal sunbeams, horizon dawn/sunset glow,
//   twinkling stars, volumetric sodium/warm-LED streetlamp cones, wet-asphalt
//   rain reflections, and continuous shadow/headlight factors.
// ============================================================================

const KEYFRAMES = [
  // h: hour in [0, 24], bgMul/fgMul: [r,g,b] multiply tint (255 = neutral),
  // skyTop/skyBot: vertical multiply bias, horRgb/horA: horizon screen glow,
  // rayRgb/rayA/rayDir: diagonal sun shaft, lamp: 0..1, head: 0..1, star: 0..1,
  // mistA: ground mist, skewX/scaleY/castA/contA: continuous cast shadow
  {
    h: 0.0,
    bgMul: [74, 86, 134], fgMul: [152, 162, 198],
    horRgb: [72, 92, 148], horA: 0.08,
    rayRgb: [255, 220, 160], rayA: 0.0, rayDir: -0.45,
    lamp: 1.0, head: 1.0, star: 0.92, mistA: 0.05, vigA: 0.34,
    skewX: 0.10, scaleY: 0.13, castA: 0.18, contA: 0.42, shRgb: [8, 10, 18]
  },
  {
    h: 4.4,
    bgMul: [82, 92, 138], fgMul: [158, 166, 202],
    horRgb: [110, 96, 152], horA: 0.12,
    rayRgb: [255, 210, 165], rayA: 0.0, rayDir: -0.60,
    lamp: 0.96, head: 0.94, star: 0.78, mistA: 0.10, vigA: 0.30,
    skewX: -0.32, scaleY: 0.16, castA: 0.20, contA: 0.43, shRgb: [12, 12, 22]
  },
  {
    h: 5.45, // Subuh / Fajar
    bgMul: [154, 152, 188], fgMul: [204, 198, 216],
    horRgb: [255, 168, 132], horA: 0.28,
    rayRgb: [255, 198, 150], rayA: 0.08, rayDir: -0.62,
    lamp: 0.52, head: 0.48, star: 0.20, mistA: 0.16, vigA: 0.18,
    skewX: -0.64, scaleY: 0.23, castA: 0.25, contA: 0.45, shRgb: [20, 16, 26]
  },
  {
    h: 6.75, // Pagi Emas
    bgMul: [248, 236, 212], fgMul: [252, 246, 234],
    horRgb: [255, 222, 164], horA: 0.16,
    rayRgb: [255, 234, 184], rayA: 0.15, rayDir: -0.52,
    lamp: 0.04, head: 0.0, star: 0.0, mistA: 0.08, vigA: 0.08,
    skewX: -0.52, scaleY: 0.21, castA: 0.30, contA: 0.49, shRgb: [18, 15, 16]
  },
  {
    h: 9.2, // Pagi Cerah
    bgMul: [255, 251, 242], fgMul: [255, 253, 248],
    horRgb: [255, 244, 216], horA: 0.05,
    rayRgb: [255, 246, 214], rayA: 0.07, rayDir: -0.34,
    lamp: 0.0, head: 0.0, star: 0.0, mistA: 0.02, vigA: 0.05,
    skewX: -0.30, scaleY: 0.18, castA: 0.30, contA: 0.52, shRgb: [15, 14, 14]
  },
  {
    h: 12.5, // Siang Terik Tropis
    bgMul: [255, 255, 252], fgMul: [255, 255, 255],
    horRgb: [245, 248, 255], horA: 0.02,
    rayRgb: [255, 252, 238], rayA: 0.03, rayDir: -0.08,
    lamp: 0.0, head: 0.0, star: 0.0, mistA: 0.0, vigA: 0.04,
    skewX: -0.06, scaleY: 0.15, castA: 0.29, contA: 0.55, shRgb: [14, 13, 12]
  },
  {
    h: 15.2, // Sore Awal
    bgMul: [254, 238, 214], fgMul: [255, 246, 232],
    horRgb: [255, 206, 140], horA: 0.10,
    rayRgb: [255, 220, 154], rayA: 0.11, rayDir: 0.34,
    lamp: 0.0, head: 0.0, star: 0.0, mistA: 0.02, vigA: 0.08,
    skewX: 0.32, scaleY: 0.19, castA: 0.32, contA: 0.52, shRgb: [20, 14, 12]
  },
  {
    h: 16.85, // Golden Hour
    bgMul: [246, 198, 148], fgMul: [248, 218, 184],
    horRgb: [255, 152, 74], horA: 0.28,
    rayRgb: [255, 186, 102], rayA: 0.20, rayDir: 0.56,
    lamp: 0.14, head: 0.16, star: 0.0, mistA: 0.05, vigA: 0.14,
    skewX: 0.60, scaleY: 0.24, castA: 0.35, contA: 0.50, shRgb: [24, 14, 14]
  },
  {
    h: 17.85, // Maghrib / Sunset
    bgMul: [198, 136, 128], fgMul: [216, 178, 174],
    horRgb: [255, 110, 68], horA: 0.34,
    rayRgb: [255, 140, 86], rayA: 0.08, rayDir: 0.68,
    lamp: 0.64, head: 0.62, star: 0.18, mistA: 0.07, vigA: 0.22,
    skewX: 0.72, scaleY: 0.25, castA: 0.27, contA: 0.46, shRgb: [22, 12, 20]
  },
  {
    h: 18.6, // Blue Hour / Senja
    bgMul: [116, 122, 168], fgMul: [176, 180, 210],
    horRgb: [232, 126, 98], horA: 0.16,
    rayRgb: [255, 140, 90], rayA: 0.0, rayDir: 0.50,
    lamp: 0.94, head: 0.92, star: 0.56, mistA: 0.06, vigA: 0.28,
    skewX: 0.38, scaleY: 0.17, castA: 0.21, contA: 0.43, shRgb: [12, 12, 24]
  },
  {
    h: 19.6, // Malam Awal
    bgMul: [78, 90, 136], fgMul: [154, 164, 200],
    horRgb: [78, 98, 156], horA: 0.09,
    rayRgb: [255, 220, 160], rayA: 0.0, rayDir: 0.20,
    lamp: 1.0, head: 1.0, star: 0.90, mistA: 0.05, vigA: 0.33,
    skewX: 0.14, scaleY: 0.14, castA: 0.18, contA: 0.42, shRgb: [8, 10, 18]
  },
  {
    h: 24.0,
    bgMul: [74, 86, 134], fgMul: [152, 162, 198],
    horRgb: [72, 92, 148], horA: 0.08,
    rayRgb: [255, 220, 160], rayA: 0.0, rayDir: -0.45,
    lamp: 1.0, head: 1.0, star: 0.92, mistA: 0.05, vigA: 0.34,
    skewX: 0.10, scaleY: 0.13, castA: 0.18, contA: 0.42, shRgb: [8, 10, 18]
  }
];

// Deterministic starfield (normalized coords across upper sky band)
const STARS = Array.from({ length: 44 }, (_, i) => {
  const s1 = Math.sin(i * 127.1 + 31.7) * 43758.5453;
  const s2 = Math.sin(i * 269.5 + 183.3) * 43758.5453;
  const s3 = Math.sin(i * 419.2 + 71.9) * 43758.5453;
  return {
    nx: s1 - Math.floor(s1),
    ny: 0.02 + (s2 - Math.floor(s2)) * 0.23,
    r: 0.75 + (s3 - Math.floor(s3)) * 1.15,
    phase: (s3 - Math.floor(s3)) * Math.PI * 2,
    speed: 1.2 + (s1 - Math.floor(s1)) * 2.2
  };
});

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(t) {
  const c = t < 0 ? 0 : (t > 1 ? 1 : t);
  return c * c * (3 - 2 * c);
}

function lerpRgb(a, b, t) {
  return [
    Math.round(lerp(a[0], b[0], t)),
    Math.round(lerp(a[1], b[1], t)),
    Math.round(lerp(a[2], b[2], t))
  ];
}

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

export function sampleStreetLighting(hour24, weatherKind = 'cerah') {
  const h = ((Number(hour24) || 0) % 24 + 24) % 24;
  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[KEYFRAMES.length - 1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (h >= KEYFRAMES[i].h && h <= KEYFRAMES[i + 1].h) {
      k0 = KEYFRAMES[i];
      k1 = KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, k1.h - k0.h);
  const t = smoothstep((h - k0.h) / span);

  const bgMul = lerpRgb(k0.bgMul, k1.bgMul, t);
  const fgMul = lerpRgb(k0.fgMul, k1.fgMul, t);
  const horRgb = lerpRgb(k0.horRgb, k1.horRgb, t);
  const rayRgb = lerpRgb(k0.rayRgb, k1.rayRgb, t);
  const shRgb = lerpRgb(k0.shRgb, k1.shRgb, t);

  let horA = lerp(k0.horA, k1.horA, t);
  let rayA = lerp(k0.rayA, k1.rayA, t);
  const rayDir = lerp(k0.rayDir, k1.rayDir, t);
  let lamp = lerp(k0.lamp, k1.lamp, t);
  let head = lerp(k0.head, k1.head, t);
  let star = lerp(k0.star, k1.star, t);
  let mistA = lerp(k0.mistA, k1.mistA, t);
  let vigA = lerp(k0.vigA, k1.vigA, t);
  let castA = lerp(k0.castA, k1.castA, t);

  // Weather atmospheric coupling (rain/overcast cools light, mutes harsh sun shafts, turns headlights on slightly earlier, adds wet road sheen)
  const isRain = weatherKind === 'hujan';
  const isDrizzle = weatherKind === 'gerimis';
  const isCloudy = weatherKind === 'mendung';
  const wetFactor = isRain ? 1.0 : (isDrizzle ? 0.58 : 0.0);

  if (isRain || isDrizzle || isCloudy) {
    const dim = isRain ? 0.78 : (isDrizzle ? 0.87 : 0.93);
    const coolR = isRain ? 0.90 : 0.95;
    const coolB = isRain ? 1.08 : 1.04;
    bgMul[0] = clamp(Math.round(bgMul[0] * dim * coolR), 48, 255);
    bgMul[1] = clamp(Math.round(bgMul[1] * dim), 54, 255);
    bgMul[2] = clamp(Math.round(bgMul[2] * dim * coolB), 76, 255);
    fgMul[0] = clamp(Math.round(fgMul[0] * (0.5 + dim * 0.5) * coolR), 108, 255);
    fgMul[1] = clamp(Math.round(fgMul[1] * (0.5 + dim * 0.5)), 114, 255);
    fgMul[2] = clamp(Math.round(fgMul[2] * (0.5 + dim * 0.5) * coolB), 134, 255);
    rayA *= isRain ? 0.0 : (isDrizzle ? 0.15 : 0.35);
    horA *= isRain ? 0.30 : (isDrizzle ? 0.55 : 0.72);
    star *= isRain ? 0.0 : (isDrizzle ? 0.15 : 0.35);
    castA *= isRain ? 0.45 : (isDrizzle ? 0.65 : 0.80);
    mistA = Math.min(0.26, mistA + (isRain ? 0.14 : (isDrizzle ? 0.08 : 0.04)));
    if (isRain) {
      head = Math.max(head, 0.52);
      lamp = Math.max(lamp, 0.28);
    } else if (isDrizzle) {
      head = Math.max(head, 0.25);
    }
  }

  const skewX = lerp(k0.skewX, k1.skewX, t);
  const scaleY = lerp(k0.scaleY, k1.scaleY, t);
  const contA = lerp(k0.contA, k1.contA, t);
  const nightFactor = clamp(1 - ((bgMul[0] + bgMul[1] + bgMul[2]) / (3 * 255) - 0.36) / 0.58, 0, 1);

  const phaseLabel =
    (h >= 4.75 && h < 6.2) ? 'Subuh' :
    (h >= 6.2 && h < 10.5) ? 'Pagi' :
    (h >= 10.5 && h < 15.0) ? 'Siang' :
    (h >= 15.0 && h < 17.5) ? 'Sore' :
    (h >= 17.5 && h < 18.85) ? 'Senja' : 'Malam';

  return {
    hour: h,
    phaseLabel,
    bgMul,
    fgMul,
    horRgb,
    horA,
    rayRgb,
    rayA,
    rayDir,
    lamp,
    head,
    star,
    mistA,
    vigA,
    wetFactor,
    nightFactor,
    sunShiftFactor: clamp(skewX / 0.62, -1, 1),
    shadowSun: {
      skewX,
      scaleY,
      castAlpha: castA,
      contactAlpha: contA,
      rgb: `${shRgb[0]}, ${shRgb[1]}, ${shRgb[2]}`
    }
  };
}

// ============================================================================
// Calibrated Per-Vehicle Optical Lamp Specs (pixel-measured on all 19 sprites)
// hl: [u, v] headlamp lens center (0..1 of body sprite, facing right +1)
// tl: [u, v] taillight lens center (0..1 of body sprite, facing right +1)
// temp: 'halogen' (3600K warm) | 'led' (5800K modern white) | 'xenon' (6500K crisp)
// ============================================================================
export const VEHICLE_LAMP_SPECS = Object.freeze({
  // Player & Traffic Motorcycles
  beat:          { hl: [0.84, 0.35], tl: [0.12, 0.31], temp: 'halogen', isCar: false, beamScale: 1.00 },
  nmax:          { hl: [0.88, 0.41], tl: [0.09, 0.38], temp: 'led',     isCar: false, beamScale: 1.12 },
  vario_drag:    { hl: [0.85, 0.36], tl: [0.10, 0.28], temp: 'led',     isCar: false, beamScale: 1.10 },
  aerox_drag:    { hl: [0.87, 0.35], tl: [0.12, 0.23], temp: 'led',     isCar: false, beamScale: 1.12 },
  motor:         { hl: [0.88, 0.56], tl: [0.16, 0.48], temp: 'halogen', isCar: false, beamScale: 0.94 },
  drag_beat:     { hl: [0.80, 0.56], tl: [0.16, 0.52], temp: 'halogen', isCar: false, beamScale: 0.95 },
  drag_vario:    { hl: [0.83, 0.49], tl: [0.11, 0.46], temp: 'led',     isCar: false, beamScale: 1.04 },
  drag_satria:   { hl: [0.82, 0.45], tl: [0.10, 0.42], temp: 'led',     isCar: false, beamScale: 1.04 },
  drag_rxking:   { hl: [0.80, 0.42], tl: [0.09, 0.53], temp: 'halogen', isCar: false, beamScale: 0.96 },
  drag_mxking:   { hl: [0.84, 0.49], tl: [0.09, 0.46], temp: 'led',     isCar: false, beamScale: 1.05 },
  drag_ninjarr:  { hl: [0.92, 0.42], tl: [0.07, 0.42], temp: 'xenon',   isCar: false, beamScale: 1.14 },
  // Player, Showroom & Traffic Cars
  angkot:        { hl: [0.96, 0.62], tl: [0.03, 0.57], temp: 'halogen', isCar: true,  beamScale: 1.00 },
  brio:          { hl: [0.95, 0.55], tl: [0.06, 0.48], temp: 'led',     isCar: true,  beamScale: 1.08 },
  avanza:        { hl: [0.96, 0.54], tl: [0.04, 0.48], temp: 'led',     isCar: true,  beamScale: 1.10 },
  mpv:           { hl: [0.96, 0.54], tl: [0.04, 0.48], temp: 'halogen', isCar: true,  beamScale: 1.04 },
  bmw_m4:        { hl: [0.96, 0.53], tl: [0.04, 0.44], temp: 'xenon',   isCar: true,  beamScale: 1.18 },
  porsche_911:   { hl: [0.94, 0.55], tl: [0.04, 0.46], temp: 'xenon',   isCar: true,  beamScale: 1.18 },
  lambo_huracan: { hl: [0.95, 0.54], tl: [0.03, 0.36], temp: 'xenon',   isCar: true,  beamScale: 1.22 },
  pikap:         { hl: [0.97, 0.61], tl: [0.02, 0.62], temp: 'halogen', isCar: true,  beamScale: 0.98 },
  sedan:         { hl: [0.97, 0.53], tl: [0.03, 0.46], temp: 'led',     isCar: true,  beamScale: 1.08 }
});

const LAMP_PALETTES = Object.freeze({
  halogen: {
    core: [255, 253, 244],
    mid:  [255, 232, 174],
    edge: [255, 196, 114],
    pool: '255, 224, 152'
  },
  led: {
    core: [252, 254, 255],
    mid:  [226, 242, 255],
    edge: [178, 218, 255],
    pool: '220, 240, 255'
  },
  xenon: {
    core: [248, 252, 255],
    mid:  [208, 234, 255],
    edge: [152, 202, 255],
    pool: '202, 230, 255'
  }
});

const BEAM_TEX_W = 320;
const BEAM_TEX_H = 140;
const BEAM_OX = 22;
const BEAM_OY = 34;
const _beamTexCache = {};
let _streetConeTex = null;

function getStreetLampConeTexture() {
  if (_streetConeTex) return _streetConeTex;
  if (typeof document === 'undefined') return null;
  const cw = 256, ch = 256;
  const cv = document.createElement('canvas');
  cv.width = cw;
  cv.height = ch;
  const c = cv.getContext('2d');
  const img = c.createImageData(cw, ch);
  const d = img.data;
  for (let py = 0; py < ch; py++) {
    const v = py / (ch - 1);
    const halfW = 0.055 + v * 0.41;
    // Soft longitudinal fade from bulb down to ground pool (reaches 0 at bottom)
    const vFade = Math.pow(1 - v, 1.18) * smoothstep(v / 0.06);
    for (let px = 0; px < cw; px++) {
      const dx = Math.abs((px / (cw - 1)) - 0.5);
      const u = dx / halfW;
      if (u >= 1.35) continue;
      // Smooth Gaussian horizontal falloff — zero sharp triangle sides!
      const hFade = Math.exp(-2.65 * u * u) * (1 - smoothstep((u - 0.95) / 0.40));
      const a = clamp(hFade * vFade * 0.32, 0, 1);
      if (a < 0.002) continue;
      const idx = (py * cw + px) * 4;
      d[idx]     = 255;
      d[idx + 1] = Math.round(lerp(222, 176, v));
      d[idx + 2] = Math.round(lerp(150, 86, v));
      d[idx + 3] = Math.round(a * 255);
    }
  }
  c.putImageData(img, 0, 0);
  _streetConeTex = cv;
  return cv;
}

function getOpticalBeamTexture(tempKey = 'halogen') {
  const key = LAMP_PALETTES[tempKey] ? tempKey : 'halogen';
  if (_beamTexCache[key]) return _beamTexCache[key];
  if (typeof document === 'undefined') return null;

  const pal = LAMP_PALETTES[key];
  const cv = document.createElement('canvas');
  cv.width = BEAM_TEX_W;
  cv.height = BEAM_TEX_H;
  const bctx = cv.getContext('2d');
  const img = bctx.createImageData(BEAM_TEX_W, BEAM_TEX_H);
  const d = img.data;

  for (let py = 0; py < BEAM_TEX_H; py++) {
    // Soft vertical canvas-edge guard so top/bottom border can never show
    const edgeY = Math.min(py / 12, (BEAM_TEX_H - 1 - py) / 14, 1);
    const guardY = edgeY <= 0 ? 0 : (edgeY >= 1 ? 1 : edgeY * edgeY * (3 - 2 * edgeY));
    if (guardY <= 0.001) continue;

    for (let px = 0; px < BEAM_TEX_W; px++) {
      const dx = px - BEAM_OX;
      if (dx < -10) continue;
      const u = Math.max(0, dx / (BEAM_TEX_W - BEAM_OX));
      if (u >= 0.97) continue;

      // Smooth lead-in right at the headlamp lens (never spills backward over tire/fork)
      const leadT = clamp((dx + 6) / 14, 0, 1);
      const leadIn = leadT * leadT * (3 - 2 * leadT);

      // Authentic automotive low-beam profile: flat-ish top cut-off + downward asphalt reach
      const yTop = BEAM_OY - 4.5 - u * 4.5;
      const yBot = BEAM_OY + 5.5 + u * 86.0;
      const yMid = (yTop + yBot) * 0.5;
      const halfH = Math.max(3.5, (yBot - yTop) * 0.5);
      const v = (py - yMid) / halfH;

      // Asymmetric Gaussian bell: crisper (still soft) upper cut-off, lush downward road scatter
      const coreExp = v < 0 ? -3.7 : -2.6;
      const hazeExp = v < 0 ? -1.65 : -1.08;
      const angCore = Math.exp(coreExp * v * v);
      const angHaze = Math.exp(hazeExp * v * v);

      // Inverse-square longitudinal decay fading strictly to 0 before right edge
      const uNorm = clamp(u / 0.97, 0, 1);
      const longFade = Math.pow(1 - uNorm, 1.85) / (1 + 2.15 * uNorm);

      const coreI = angCore * longFade * leadIn * guardY;
      const hazeI = angHaze * longFade * leadIn * guardY * 0.42;
      const alpha = clamp((coreI * 0.78 + hazeI * 0.52), 0, 1);
      if (alpha < 0.002) continue;

      // Shift color temperature from incandescent white core -> tinted volumetric scatter
      const tintMix = clamp(uNorm * 0.72 + (1 - angCore) * 0.52, 0, 1);
      const r = Math.round(lerp(pal.core[0], lerp(pal.mid[0], pal.edge[0], tintMix), tintMix));
      const g = Math.round(lerp(pal.core[1], lerp(pal.mid[1], pal.edge[1], tintMix), tintMix));
      const b = Math.round(lerp(pal.core[2], lerp(pal.mid[2], pal.edge[2], tintMix), tintMix));

      const idx = (py * BEAM_TEX_W + px) * 4;
      d[idx]     = r;
      d[idx + 1] = g;
      d[idx + 2] = b;
      d[idx + 3] = Math.round(alpha * 255);
    }
  }
  bctx.putImageData(img, 0, 0);
  _beamTexCache[key] = cv;
  return cv;
}

export function renderVehicleLightsImmediate(ctx, opts = {}, st = null) {
  const headA = clamp(
    typeof opts.intensity === 'number' ? opts.intensity : (st ? st.head : 0),
    0, 1.25
  );
  if (headA <= 0.025) return;

  const spec = VEHICLE_LAMP_SPECS[opts.kind] || (opts.isCar ? VEHICLE_LAMP_SPECS.mpv : VEHICLE_LAMP_SPECS.beat);
  const pal = LAMP_PALETTES[opts.temp || spec.temp] || LAMP_PALETTES.halogen;
  const wet = clamp(typeof opts.wetFactor === 'number' ? opts.wetFactor : (st ? st.wetFactor : 0), 0, 1);
  const drawW = Number(opts.drawW) || 120;
  const drawH = Number(opts.drawH) || 80;
  const leftX = typeof opts.leftX === 'number' ? opts.leftX : -drawW * 0.5;
  const topY = typeof opts.topY === 'number' ? opts.topY : -drawH;
  const groundY = typeof opts.groundY === 'number' ? opts.groundY : 0;
  const isCar = typeof opts.isCar === 'boolean' ? opts.isCar : !!spec.isCar;
  const beamScale = (opts.beamScale || spec.beamScale || 1.0) * (opts.isFar ? 0.86 : 1.0);
  const braking = !!opts.braking;

  const hlU = (opts.hl && opts.hl[0]) ?? spec.hl[0];
  const hlV = (opts.hl && opts.hl[1]) ?? spec.hl[1];
  const tlU = (opts.tl && opts.tl[0]) ?? spec.tl[0];
  const tlV = (opts.tl && opts.tl[1]) ?? spec.tl[1];

  const hlX = leftX + drawW * hlU;
  const hlY = topY + drawH * hlV;
  const tlX = leftX + drawW * tlU;
  const tlY = topY + drawH * tlV;

  // Height from headlamp down to asphalt surface
  const lampToRoad = Math.max(18, groundY - hlY);
  const beamLen = drawW * (isCar ? 1.48 : 1.72) * beamScale * (1 + wet * 0.14);
  const beamH = Math.max(drawH * (isCar ? 0.96 : 0.92), lampToRoad * 1.46);
  const dimFactor = opts.isFar ? 0.82 : 1.0;
  const effA = clamp(headA * dimFactor, 0, 1.15);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // 1. Soft Volumetric Low-Beam Cone (pre-baked Gaussian optical texture — ZERO hard edges!)
  const beamTex = getOpticalBeamTexture(opts.temp || spec.temp);
  if (beamTex) {
    const scaleX = beamLen / (BEAM_TEX_W - BEAM_OX);
    const scaleY = beamH / (BEAM_TEX_H - BEAM_OY);
    const destX = hlX - BEAM_OX * scaleX;
    const destY = hlY - BEAM_OY * scaleY;
    const destW = BEAM_TEX_W * scaleX;
    const destH = BEAM_TEX_H * scaleY;

    ctx.save();
    ctx.globalAlpha = clamp(effA * (isCar ? 0.92 : 0.86) * (1 + wet * 0.12), 0, 1);
    ctx.drawImage(beamTex, destX, destY, destW, destH);
    ctx.restore();
  }

  // 2. Ground Asphalt Illumination Pool (unclipped radial gradient resting on road plane)
  const poolCx = hlX + beamLen * 0.44;
  const poolCy = groundY - Math.max(1.5, lampToRoad * 0.04);
  const poolRx = beamLen * 0.56;
  const poolRy = Math.max(7, lampToRoad * (isCar ? 0.24 : 0.27));
  ctx.save();
  ctx.translate(poolCx, poolCy);
  ctx.scale(poolRx, poolRy);
  const pg = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1.0);
  const pA = effA * (isCar ? 0.34 : 0.30) * (1 + wet * 0.36);
  pg.addColorStop(0.0, `rgba(${pal.pool}, ${clamp(pA, 0, 0.62).toFixed(3)})`);
  pg.addColorStop(0.45, `rgba(${pal.pool}, ${clamp(pA * 0.46, 0, 0.32).toFixed(3)})`);
  pg.addColorStop(0.78, `rgba(${pal.pool}, ${clamp(pA * 0.14, 0, 0.12).toFixed(3)})`);
  pg.addColorStop(1.0, `rgba(${pal.pool}, 0)`);
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(0, 0, 1.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 2B. Wet-Asphalt Specular Shimmer when drizzling/raining
  if (wet > 0.05) {
    const shRx = beamLen * 0.36;
    const shRy = Math.max(4, poolRy * 0.48);
    ctx.save();
    ctx.translate(hlX + beamLen * 0.30, groundY + 1);
    ctx.scale(shRx, shRy);
    const sg = ctx.createRadialGradient(0, 0, 0.04, 0, 0, 1.0);
    sg.addColorStop(0, `rgba(${pal.core[0]},${pal.core[1]},${pal.core[2]}, ${(effA * wet * 0.34).toFixed(3)})`);
    sg.addColorStop(0.55, `rgba(${pal.pool}, ${(effA * wet * 0.12).toFixed(3)})`);
    sg.addColorStop(1, `rgba(${pal.pool}, 0)`);
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, 1.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Incandescent Headlamp Lens Core + Optical Bloom + Micro Anamorphic Streak
  const lensR = Math.max(5.5, drawW * (isCar ? 0.068 : 0.095));
  const lg = ctx.createRadialGradient(hlX, hlY, 0.5, hlX, hlY, lensR * 2.3);
  lg.addColorStop(0.0, `rgba(255, 255, 255, ${clamp(effA * 0.96, 0, 0.98).toFixed(3)})`);
  lg.addColorStop(0.24, `rgba(${pal.core[0]},${pal.core[1]},${pal.core[2]}, ${clamp(effA * 0.72, 0, 0.85).toFixed(3)})`);
  lg.addColorStop(0.56, `rgba(${pal.mid[0]},${pal.mid[1]},${pal.mid[2]}, ${clamp(effA * 0.26, 0, 0.38).toFixed(3)})`);
  lg.addColorStop(1.0, `rgba(${pal.edge[0]},${pal.edge[1]},${pal.edge[2]}, 0)`);
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(hlX, hlY, lensR * 2.3, 0, Math.PI * 2);
  ctx.fill();

  // Subtle horizontal anamorphic optical streak across headlamp glass
  ctx.save();
  ctx.translate(hlX, hlY);
  ctx.scale(lensR * 3.1, Math.max(1.4, lensR * 0.24));
  const fg = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1.0);
  fg.addColorStop(0, `rgba(255, 255, 255, ${clamp(effA * 0.65, 0, 0.75).toFixed(3)})`);
  fg.addColorStop(0.45, `rgba(${pal.mid[0]},${pal.mid[1]},${pal.mid[2]}, ${clamp(effA * 0.22, 0, 0.30).toFixed(3)})`);
  fg.addColorStop(1, `rgba(${pal.edge[0]},${pal.edge[1]},${pal.edge[2]}, 0)`);
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(0, 0, 1.0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 4. Realistic Ruby-Red Taillight Glow + Brake Light Flare + Rear Asphalt Spill
  if (opts.withTaillight !== false) {
    const brakeBoost = braking ? 1.48 : 1.0;
    const tlR = Math.max(4.5, drawW * (isCar ? 0.056 : 0.078)) * (braking ? 1.25 : 1.0);
    const tg = ctx.createRadialGradient(tlX, tlY, 0.5, tlX, tlY, tlR * 2.5);
    tg.addColorStop(0.0, `rgba(255, 195, 185, ${clamp(effA * 0.92 * brakeBoost, 0, 1).toFixed(3)})`);
    tg.addColorStop(0.24, `rgba(255, 58, 46, ${clamp(effA * 0.78 * brakeBoost, 0, 0.95).toFixed(3)})`);
    tg.addColorStop(0.58, `rgba(235, 24, 24, ${clamp(effA * 0.26 * brakeBoost, 0, 0.45).toFixed(3)})`);
    tg.addColorStop(1.0, 'rgba(210, 15, 15, 0)');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(tlX, tlY, tlR * 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Subtle red ambient spill on road behind rear tire (stronger when braking or wet road)
    const rtA = effA * (0.14 + wet * 0.16) * brakeBoost;
    if (rtA > 0.03) {
      ctx.save();
      ctx.translate(tlX - drawW * 0.12, groundY - 1);
      ctx.scale(drawW * (isCar ? 0.24 : 0.30), Math.max(4.5, lampToRoad * 0.15));
      const rtg = ctx.createRadialGradient(0, 0, 0.06, 0, 0, 1.0);
      rtg.addColorStop(0, `rgba(255, 42, 36, ${clamp(rtA, 0, 0.42).toFixed(3)})`);
      rtg.addColorStop(0.6, `rgba(220, 22, 20, ${clamp(rtA * 0.35, 0, 0.18).toFixed(3)})`);
      rtg.addColorStop(1, 'rgba(200, 15, 15, 0)');
      ctx.fillStyle = rtg;
      ctx.beginPath();
      ctx.arc(0, 0, 1.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

export function createStreetLightingController() {
  let visualMinutes = null;
  let lastFrameMs = 0;
  let current = sampleStreetLighting(9.0, 'cerah');
  const queuedVehicleLights = [];
  let deferLightsActive = false;

  function drawVehicleLights(ctx, opts = {}) {
    const headA = typeof opts.intensity === 'number' ? opts.intensity : (current ? current.head : 0);
    if (headA <= 0.025) return;
    if (deferLightsActive && opts.defer !== false && typeof ctx.getTransform === 'function') {
      queuedVehicleLights.push({ mat: ctx.getTransform(), opts: { ...opts, intensity: headA } });
      return;
    }
    renderVehicleLightsImmediate(ctx, opts, current);
  }

  function flushVehicleLights(ctx, st = current) {
    if (!queuedVehicleLights.length) return;
    for (let i = 0; i < queuedVehicleLights.length; i++) {
      const item = queuedVehicleLights[i];
      ctx.save();
      ctx.setTransform(item.mat);
      renderVehicleLightsImmediate(ctx, item.opts, st);
      ctx.restore();
    }
    queuedVehicleLights.length = 0;
  }

  function update(targetMinutes, weatherKind = 'cerah', nowMs = performance.now()) {
    const rawTarget = ((Number(targetMinutes) || 0) % 1440 + 1440) % 1440;
    const dt = lastFrameMs ? Math.min(0.1, Math.max(0.001, (nowMs - lastFrameMs) / 1000)) : 0.016;
    lastFrameMs = nowMs;

    if (visualMinutes === null || !Number.isFinite(visualMinutes)) {
      visualMinutes = rawTarget;
    } else {
      // Shortest signed delta around 1440-minute clock so 23:55 -> 00:05 transitions smoothly forward!
      let diff = rawTarget - visualMinutes;
      if (diff > 720) diff -= 1440;
      if (diff < -720) diff += 1440;

      if (Math.abs(diff) < 0.05) {
        visualMinutes = rawTarget;
      } else {
        // Gentle cinematic glide: small ticks follow smoothly, big sleep/race jumps glide over ~1.4s
        const stepRate = Math.abs(diff) > 120 ? 3.2 : 2.6;
        visualMinutes = ((visualMinutes + diff * Math.min(1, dt * stepRate)) % 1440 + 1440) % 1440;
      }
    }

    current = sampleStreetLighting(visualMinutes / 60, weatherKind);
    return current;
  }

  // Pass 1: Background atmospheric grading + sky stars + moon + horizon glow + diagonal sunbeams
  // Drawn right AFTER activeFullBg, BEFORE world characters/vehicles.
  function drawBackgroundAtmosphere(ctx, W, H, sidewalkLineY, timeSec, st = current) {
    queuedVehicleLights.length = 0;
    deferLightsActive = true;
    ctx.save();

    // 1A. Vertical Multiply Atmospheric Grade (deeper sky, true color temperature on buildings & asphalt)
    const [r, g, b] = st.bgMul;
    if (r < 252 || g < 252 || b < 252) {
      ctx.globalCompositeOperation = 'multiply';
      const topR = clamp(Math.round(r * 0.88), 42, 255);
      const topG = clamp(Math.round(g * 0.90), 50, 255);
      const topB = clamp(Math.round(b * 1.04), 72, 255);
      const botR = clamp(Math.round(r * 1.05), 54, 255);
      const botG = clamp(Math.round(g * 1.04), 60, 255);
      const botB = clamp(Math.round(b * 1.02), 80, 255);
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0.0, `rgb(${topR},${topG},${topB})`);
      grad.addColorStop(0.58, `rgb(${r},${g},${b})`);
      grad.addColorStop(1.0, `rgb(${botR},${botG},${botB})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    // 1B. Upper-sky stars & soft moon halo at Blue Hour / Night
    if (st.star > 0.02) {
      ctx.globalCompositeOperation = 'screen';
      const moonX = W * (0.18 + ((st.hour + 6) % 12) / 12 * 0.64);
      const moonY = H * 0.13;
      const mg = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, W * 0.20);
      mg.addColorStop(0, `rgba(210, 228, 255, ${(st.star * 0.20).toFixed(3)})`);
      mg.addColorStop(0.35, `rgba(145, 178, 235, ${(st.star * 0.08).toFixed(3)})`);
      mg.addColorStop(1, 'rgba(110, 145, 210, 0)');
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, W, H * 0.42);

      for (let i = 0; i < STARS.length; i++) {
        const s = STARS[i];
        const tw = 0.55 + 0.45 * Math.sin(timeSec * s.speed + s.phase);
        const a = st.star * tw * 0.72;
        if (a < 0.02) continue;
        ctx.fillStyle = `rgba(232, 242, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.nx * W, s.ny * H, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 1C. Horizon Dawn / Golden Hour / Maghrib Atmospheric Glow
    if (st.horA > 0.015) {
      ctx.globalCompositeOperation = 'screen';
      const [hr, hg, hb] = st.horRgb;
      const sunHorizonX = st.hour < 12 ? W * 0.22 : W * 0.78;
      const hRad = ctx.createRadialGradient(
        sunHorizonX, sidewalkLineY * 0.62, W * 0.02,
        sunHorizonX, sidewalkLineY * 0.62, W * 0.76
      );
      hRad.addColorStop(0, `rgba(${hr},${hg},${hb},${(st.horA * 0.92).toFixed(3)})`);
      hRad.addColorStop(0.45, `rgba(${hr},${hg},${hb},${(st.horA * 0.42).toFixed(3)})`);
      hRad.addColorStop(1, `rgba(${hr},${hg},${hb},0)`);
      ctx.fillStyle = hRad;
      ctx.fillRect(0, 0, W, sidewalkLineY * 1.15);
    }

    // 1D. Soft Diagonal Sunbeams (Morning crisp gold / Afternoon Golden Hour)
    if (st.rayA > 0.015) {
      ctx.globalCompositeOperation = 'screen';
      const [rr, rg, rb] = st.rayRgb;
      const fromRight = st.rayDir >= 0;
      const ox = fromRight ? W * 0.94 : W * 0.06;
      const oy = -H * 0.06;
      const shafts = [
        { spread: 0.16, w: 0.11, m: 1.0 },
        { spread: 0.40, w: 0.15, m: 0.78 },
        { spread: 0.68, w: 0.12, m: 0.56 }
      ];
      for (let i = 0; i < shafts.length; i++) {
        const sh = shafts[i];
        const drift = Math.sin(timeSec * 0.28 + i * 1.7) * 0.015;
        const tx = fromRight ? W * (1 - sh.spread + drift) : W * (sh.spread + drift);
        const bw = W * sh.w;
        const g = ctx.createLinearGradient(ox, oy, tx, sidewalkLineY * 1.05);
        g.addColorStop(0, `rgba(${rr},${rg},${rb},${(st.rayA * sh.m * 0.85).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(${rr},${rg},${rb},${(st.rayA * sh.m * 0.34).toFixed(3)})`);
        g.addColorStop(1, `rgba(${rr},${rg},${rb},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(ox - bw * 0.2, oy);
        ctx.lineTo(ox + bw * 0.2, oy);
        ctx.lineTo(tx + bw, sidewalkLineY * 1.08);
        ctx.lineTo(tx - bw * 0.6, sidewalkLineY * 1.08);
        ctx.closePath();
        ctx.fill();
      }
    }

    // 1E. Subtle Dawn / Rain Ground Mist hugging sidewalk horizon
    if (st.mistA > 0.015) {
      ctx.globalCompositeOperation = 'source-over';
      const mg = ctx.createLinearGradient(0, sidewalkLineY - H * 0.22, 0, sidewalkLineY + H * 0.06);
      const isNightMist = st.nightFactor > 0.55;
      const mCol = isNightMist ? '140, 165, 210' : '242, 236, 226';
      mg.addColorStop(0, `rgba(${mCol}, 0)`);
      mg.addColorStop(0.65, `rgba(${mCol}, ${(st.mistA * 0.72).toFixed(3)})`);
      mg.addColorStop(1, `rgba(${mCol}, 0)`);
      ctx.fillStyle = mg;
      ctx.fillRect(0, sidewalkLineY - H * 0.22, W, H * 0.30);
    }

    ctx.restore();
  }

  // Pass 2: Cohesive foreground atmospheric integration + volumetric streetlamp cones +
  // warm sidewalk/asphalt pools + wet-rain specular reflections + cinematic vignette.
  // Drawn AFTER all NPCs, player & traffic vehicles so entities blend naturally into dusk/night!
  function drawForegroundLighting(ctx, W, H, sidewalkLineY, nearLaneY, glowXs, panelW, timeSec, st = current) {
    ctx.save();

    // 2A. Cohesive Foreground Multiply Grade (blends sprites/vehicles into golden hour / twilight / night)
    const [fr, fg, fb] = st.fgMul;
    if (fr < 252 || fg < 252 || fb < 252) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = `rgb(${fr},${fg},${fb})`;
      ctx.fillRect(0, 0, W, H);
    }

    // 2A-bis. Deferred Vehicle Headlights & Taillights (rendered AFTER multiply darkening so beams stay crisp & luminous!)
    flushVehicleLights(ctx, st);
    deferLightsActive = false;

    // 2B. Volumetric Warm Streetlamp Cones + Ground Light Pools (fade smoothly 0 -> 1!)
    if (st.lamp > 0.015 && Array.isArray(glowXs) && glowXs.length) {
      ctx.globalCompositeOperation = 'screen';
      const scaleF = W / (panelW || 1280);
      const lampTopY = Math.max(H * 0.16, sidewalkLineY - 215 * scaleF);
      const poolY = Math.min(H - 18, sidewalkLineY + (nearLaneY - sidewalkLineY) * 0.42);

      for (let i = 0; i < glowXs.length; i++) {
        const gx = (glowXs[i] / (panelW || 1280)) * W;
        // Subtle organic sodium/LED warmth breath (each lamp slightly out of phase)
        const pulse = 0.96 + 0.04 * Math.sin(timeSec * 1.4 + i * 2.3);
        const intensity = st.lamp * pulse;

        // Bulb core halo high above sidewalk
        const bulbR = 54 * scaleF;
        const bg = ctx.createRadialGradient(gx, lampTopY, 2, gx, lampTopY, bulbR);
        bg.addColorStop(0, `rgba(255, 240, 198, ${(intensity * 0.56).toFixed(3)})`);
        bg.addColorStop(0.35, `rgba(255, 198, 112, ${(intensity * 0.24).toFixed(3)})`);
        bg.addColorStop(1, 'rgba(255, 175, 82, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(gx, lampTopY, bulbR, 0, Math.PI * 2);
        ctx.fill();

        // Downward soft Gaussian volumetric light cone spilling onto buildings & sidewalk (zero hard triangle edges!)
        const coneTex = getStreetLampConeTexture();
        const coneW = 165 * scaleF;
        const coneH = Math.max(40, (poolY + 42 * scaleF) - lampTopY);
        if (coneTex) {
          ctx.save();
          ctx.globalAlpha = clamp(intensity * 0.92, 0, 1);
          ctx.drawImage(coneTex, gx - coneW, lampTopY, coneW * 2, coneH);
          ctx.restore();
        }

        // Warm elliptical light pool resting on concrete sidewalk & asphalt
        const poolRx = 142 * scaleF;
        const poolRy = 34 * scaleF;
        ctx.save();
        ctx.translate(gx, poolY);
        ctx.scale(1, poolRy / Math.max(1, poolRx));
        const pg = ctx.createRadialGradient(0, 0, 4, 0, 0, poolRx);
        pg.addColorStop(0, `rgba(255, 206, 124, ${(intensity * 0.30).toFixed(3)})`);
        pg.addColorStop(0.55, `rgba(255, 182, 92, ${(intensity * 0.12).toFixed(3)})`);
        pg.addColorStop(1, 'rgba(255, 165, 76, 0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(0, 0, poolRx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Wet asphalt specular reflection streak when drizzling/raining at dusk/night!
        if (st.wetFactor > 0.05) {
          const reflY = Math.min(H - 6, nearLaneY + 6 * scaleF);
          const reflRx = 62 * scaleF;
          const reflRy = 18 * scaleF;
          ctx.save();
          ctx.translate(gx, reflY);
          ctx.scale(1, reflRy / Math.max(1, reflRx));
          const rg = ctx.createRadialGradient(0, 0, 2, 0, 0, reflRx);
          rg.addColorStop(0, `rgba(255, 212, 136, ${(intensity * st.wetFactor * 0.32).toFixed(3)})`);
          rg.addColorStop(0.6, `rgba(255, 178, 92, ${(intensity * st.wetFactor * 0.10).toFixed(3)})`);
          rg.addColorStop(1, 'rgba(255, 160, 72, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(0, 0, reflRx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // 2C. Subtle Cinematic Edge Vignette (stronger at night/golden hour, whisper-light at noon)
    if (st.vigA > 0.02) {
      ctx.globalCompositeOperation = 'source-over';
      const vg = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.30, W * 0.5, H * 0.5, W * 0.72);
      vg.addColorStop(0, 'rgba(8, 10, 16, 0)');
      vg.addColorStop(1, `rgba(8, 10, 18, ${(st.vigA * 0.82).toFixed(3)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.restore();
  }

  return {
    get current() { return current; },
    sample: sampleStreetLighting,
    update,
    drawBackgroundAtmosphere,
    drawForegroundLighting,
    drawVehicleLights,
    flushVehicleLights,
    VEHICLE_LAMP_SPECS
  };
}
