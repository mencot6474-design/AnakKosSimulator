import THREE from './three-globals.js';

// =========================================================================
// UNIFIED BLOCKY NPC FACTORY — v12.23 (Stylized Pixel-Art Procedural Textures!)
// Referensi: Minecraft / Hytale / Crossy Road / MagicaVoxel
// - 32x32 & 64x64 procedural CanvasTexture (NearestFilter, sRGBEncoding)
// - Subtle per-texel luminance noise (±4-8%) & hue-shifted baked AO
// - 6-sided MeshStandardMaterial[] array [+X, -X, +Y, -Y, +Z, -Z]
// - Full cache map + sharedBlockyTex/sharedBlockyMat safe-dispose flags
// - Rasio eksak Bang-Udin.glb (tinggi = 1.72m, hadap +Z, min.y = 0.000)
// =========================================================================
const _blockyGeoCache = {};
const _blockyTexCache = {};
const _blockyMatCache = {};

function _getBlockyGeo(w, h, d) {
  const k = `${w}_${h}_${d}`;
  if (!_blockyGeoCache[k]) {
    const g = new THREE.BoxGeometry(w, h, d);
    if (!g.userData) g.userData = {};
    g.userData.sharedBlocky = true;
    _blockyGeoCache[k] = g;
  }
  return _blockyGeoCache[k];
}

function _makeBlockyMat(color, roughness = 0.86, metalness = 0) {
  const k = `solid_${color}_${roughness}_${metalness}`;
  if (!_blockyMatCache[k]) {
    const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
    if (!m.userData) m.userData = {};
    m.userData.sharedBlockyMat = true;
    _blockyMatCache[k] = m;
  }
  return _blockyMatCache[k];
}

function _makeBlockyTexMat(tex, roughness = 0.86, metalness = 0, extraKey = '') {
  const k = `tex_${(tex && tex.userData && tex.userData.cacheKey) || (tex && tex.uuid) || ''}_${roughness}_${metalness}_${extraKey}`;
  if (!_blockyMatCache[k]) {
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness, metalness });
    if (!m.userData) m.userData = {};
    m.userData.sharedBlockyMat = true;
    m.userData.usesBlockyTex = true;
    _blockyMatCache[k] = m;
  }
  return _blockyMatCache[k];
}

// --- Deterministic PRNG & Hue-Shifted Pixel Color Helpers ---
function _blkHash(x, y, seed) {
  let n = Math.imul(x + 37, 374761393) + Math.imul(y + 17, 668265263) + Math.imul(seed + 11, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function _blkStrHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h | 0);
}

function _blkHexToRgb(hex) {
  const v = (typeof hex === 'number') ? hex : parseInt(String(hex).replace('#', ''), 16);
  return { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255 };
}

function _blkRgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return { h, s, l };
}

function _blkHslToRgb(h, s, l) {
  h = ((h % 1) + 1) % 1;
  s = Math.max(0, Math.min(1, s));
  l = Math.max(0, Math.min(1, l));
  if (s === 0) {
    const v = Math.round(l * 255);
    return { r: v, g: v, b: v };
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return {
    r: Math.round(hue2rgb(h + 1 / 3) * 255),
    g: Math.round(hue2rgb(h) * 255),
    b: Math.round(hue2rgb(h - 1 / 3) * 255)
  };
}

// Hue-shifted luminance adjustment (shadows shift slightly cooler/richer, highlights slightly warmer)
function _blkShift(hex, dl = 0, dh = 0, ds = 0) {
  const rgb = _blkHexToRgb(hex);
  const hsl = _blkRgbToHsl(rgb.r, rgb.g, rgb.b);
  const autoHue = dh !== 0 ? dh : (dl < 0 ? -0.014 * Math.min(1, Math.abs(dl) * 4) : (dl > 0 ? 0.012 * Math.min(1, dl * 4) : 0));
  const autoSat = ds !== 0 ? ds : (dl < 0 ? 0.045 * Math.min(1, Math.abs(dl) * 3) : -0.015 * Math.min(1, dl * 3));
  const out = _blkHslToRgb(hsl.h + autoHue, hsl.s + autoSat, hsl.l + dl);
  return `rgb(${out.r},${out.g},${out.b})`;
}

function _blkRgba(hex, a, dl = 0) {
  const rgb = _blkHexToRgb(hex);
  const hsl = _blkRgbToHsl(rgb.r, rgb.g, rgb.b);
  const out = _blkHslToRgb(hsl.h, hsl.s, hsl.l + dl);
  return `rgba(${out.r},${out.g},${out.b},${a})`;
}

function _blkHexStr(hex) {
  const v = (typeof hex === 'number') ? hex : parseInt(String(hex).replace('#', ''), 16);
  return (v & 0xffffff).toString(16).padStart(6, '0');
}

function _blkFillNoisy(ctx, size, hex, noiseAmp = 0.055, seed = 1, baseDl = 0) {
  const rgb = _blkHexToRgb(hex);
  const hsl = _blkRgbToHsl(rgb.r, rgb.g, rgb.b);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = (_blkHash(x, y, seed) - 0.5) * 2 * noiseAmp;
      const out = _blkHslToRgb(hsl.h + (n < 0 ? -0.006 : 0.006) * Math.abs(n * 8), hsl.s + (n < 0 ? 0.015 : -0.01), hsl.l + baseDl + n);
      ctx.fillStyle = `rgb(${out.r},${out.g},${out.b})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
}

function _blkFillAOGradient(ctx, size, edge, alpha, hexColor, bandPx = 5) {
  for (let i = 0; i < bandPx; i++) {
    const t = 1 - i / bandPx;
    ctx.fillStyle = _blkRgba(hexColor, alpha * t * t);
    if (edge === 'top') ctx.fillRect(0, i, size, 1);
    else if (edge === 'bottom') ctx.fillRect(0, size - 1 - i, size, 1);
    else if (edge === 'left') ctx.fillRect(i, 0, 1, size);
    else if (edge === 'right') ctx.fillRect(size - 1 - i, 0, 1, size);
  }
}

function _blkGetTex(cacheKey, size, drawFn) {
  if (_blockyTexCache[cacheKey]) return _blockyTexCache[cacheKey];
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx, size, _blkStrHash(cacheKey));
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.encoding = THREE.sRGBEncoding;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  if (!tex.userData) tex.userData = {};
  tex.userData.sharedBlockyTex = true;
  tex.userData.cacheKey = cacheKey;
  tex.needsUpdate = true;
  _blockyTexCache[cacheKey] = tex;
  return tex;
}

function _blkMatArray(texArr, roughness = 0.86, metalness = 0) {
  return texArr.map((t, idx) => _makeBlockyTexMat(t, roughness, metalness, String(idx)));
}

// -------------------------------------------------------------------------
// 1. FACE & SKIN TEXTURES (32x32, 6-sided)
// -------------------------------------------------------------------------
function getBlockyFaceTexture(skinHex, opts = {}) {
  const hairHex = opts.hair !== undefined ? opts.hair : 0x1c1816;
  const hairStyle = opts.hairStyle || 'cepak';
  const blush = Boolean(opts.blush);
  const mustache = Boolean(opts.mustache);
  const hasHat = Boolean(opts.hat);
  const isHijab = hairStyle === 'hijab';
  const sKey = _blkHexStr(skinHex);
  const hKey = _blkHexStr(hairHex);
  const variant = `${hairStyle}_${blush ? 'b' : '0'}_${mustache ? 'm' : '0'}_${hasHat ? 'h' : '0'}`;

  const mkSide = (side) => _blkGetTex(`face_${sKey}_${hKey}_${variant}_${side}`, 32, (ctx, S, seed) => {
    const isBottom = side === 'ny';
    const isBack = side === 'nz';
    const isTop = side === 'py';
    const isFront = side === 'pz';
    const isSide = side === 'px' || side === 'nx';

    _blkFillNoisy(ctx, S, skinHex, 0.042, seed, isBottom ? -0.11 : (isTop ? 0.025 : (isBack ? -0.055 : 0)));

    // Hue-shifted baked AO around edges
    if (isFront) {
      // Soft shadow under forehead hair / bangs / hat / hijab
      _blkFillAOGradient(ctx, S, 'top', (hasHat || isHijab) ? 0.30 : 0.20, _blkShiftHexToInt(skinHex, -0.32), (hasHat || isHijab) ? 6 : 5);
      // Chin & jaw bottom AO
      _blkFillAOGradient(ctx, S, 'bottom', 0.26, _blkShiftHexToInt(skinHex, -0.34), 5);
      // Subtle cheek perimeter shading
      _blkFillAOGradient(ctx, S, 'left', isHijab ? 0.22 : 0.12, _blkShiftHexToInt(skinHex, -0.26), 4);
      _blkFillAOGradient(ctx, S, 'right', isHijab ? 0.22 : 0.12, _blkShiftHexToInt(skinHex, -0.26), 4);

      // Forehead / cheek highlights
      ctx.fillStyle = _blkRgba(skinHex, 0.18, 0.14);
      ctx.fillRect(10, 7, 12, 3);
      ctx.fillRect(5, 18, 4, 3);
      ctx.fillRect(23, 18, 4, 3);

      // Soft blush for female characters (Rina / Sari)
      if (blush) {
        ctx.fillStyle = 'rgba(232, 122, 132, 0.42)';
        ctx.fillRect(3, 19, 6, 3);
        ctx.fillRect(23, 19, 6, 3);
        ctx.fillStyle = 'rgba(240, 146, 152, 0.52)';
        ctx.fillRect(4, 20, 4, 1);
        ctx.fillRect(24, 20, 4, 1);
      }

      // Expressive pixel eyebrows tinted to hair color
      const browMain = _blkShift(hairHex, -0.02);
      const browLite = _blkShift(hairHex, 0.06);
      ctx.fillStyle = browMain;
      ctx.fillRect(5, 9, 7, 2);
      ctx.fillRect(20, 9, 7, 2);
      ctx.fillStyle = browLite;
      ctx.fillRect(6, 9, 4, 1);
      ctx.fillRect(21, 9, 4, 1);

      // Expressive pixel eyes: upper lashline, sclera, warm iris, pupil, white catchlight!
      const irisColor = blush ? '#4f3526' : '#3d2c22';
      const eyeCoords = [6, 20]; // x-start for left & right eye (6px wide each, symmetric on 32px)
      eyeCoords.forEach((ex, idx) => {
        // Subtle eye-socket AO above sclera
        ctx.fillStyle = _blkRgba(skinHex, 0.24, -0.28);
        ctx.fillRect(ex - 1, 11, 8, 1);
        // Dark lashline top
        ctx.fillStyle = '#181412';
        ctx.fillRect(ex, 12, 6, 1);
        // Crisp off-white sclera
        ctx.fillStyle = '#f5f4ef';
        ctx.fillRect(ex, 13, 6, 5);
        // Warm iris
        const ix = ex + (idx === 0 ? 2 : 1);
        ctx.fillStyle = irisColor;
        ctx.fillRect(ix, 13, 3, 5);
        // Deep pupil
        ctx.fillStyle = '#141110';
        ctx.fillRect(ix + 1, 14, 2, 3);
        // Lower sclera reflection rim
        ctx.fillStyle = '#dfd9ce';
        ctx.fillRect(ex, 17, 6, 1);
        // Re-stamp lower iris edge so eyes feel grounded
        ctx.fillStyle = irisColor;
        ctx.fillRect(ix, 17, 3, 1);
        // Crisp white catchlight dot!
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ix, 13, 1, 2);
        ctx.fillRect(ix + 2, 16, 1, 1);
        // Eyelash wing for blush/female characters
        if (blush) {
          ctx.fillStyle = '#181412';
          ctx.fillRect(idx === 0 ? ex - 1 : ex + 6, 12, 1, 2);
        }
      });

      // Small pixel nose with highlight & soft underside shadow
      ctx.fillStyle = _blkShift(skinHex, -0.10);
      ctx.fillRect(14, 19, 4, 2);
      ctx.fillStyle = _blkShift(skinHex, 0.08);
      ctx.fillRect(15, 17, 2, 2);
      ctx.fillStyle = _blkShift(skinHex, -0.19);
      ctx.fillRect(14, 21, 4, 1);

      // Friendly smile mouth
      ctx.fillStyle = blush ? '#b85c62' : '#734237';
      ctx.fillRect(12, 25, 8, 2);
      ctx.fillStyle = blush ? '#d47c82' : '#8c5446';
      ctx.fillRect(13, 25, 6, 1);
      // Slight smile corners
      ctx.fillStyle = _blkShift(skinHex, -0.16);
      ctx.fillRect(11, 24, 1, 1);
      ctx.fillRect(20, 24, 1, 1);

      // Thick textured mustache (Pak Hasan / Penjual Gorengan / Mekanik)
      if (mustache) {
        const mDark = _blkShift(hairHex, -0.05);
        const mMid = _blkShift(hairHex, 0.02);
        const mHi = _blkShift(hairHex, 0.09);
        ctx.fillStyle = mDark;
        ctx.fillRect(9, 22, 14, 3);
        ctx.fillRect(8, 23, 16, 2);
        ctx.fillStyle = mMid;
        for (let mx = 9; mx < 23; mx += 2) {
          ctx.fillRect(mx, 22, 1, 2);
        }
        ctx.fillStyle = mHi;
        ctx.fillRect(11, 22, 3, 1);
        ctx.fillRect(18, 22, 3, 1);
      }
    } else if (isSide) {
      _blkFillAOGradient(ctx, S, 'top', 0.24, _blkShiftHexToInt(skinHex, -0.32), 6);
      _blkFillAOGradient(ctx, S, 'bottom', 0.22, _blkShiftHexToInt(skinHex, -0.30), 5);
      // Temple shadow & subtle jaw definition
      ctx.fillStyle = _blkRgba(skinHex, 0.16, -0.22);
      ctx.fillRect(side === 'px' ? 0 : 26, 0, 6, S);
    } else if (isBack) {
      _blkFillAOGradient(ctx, S, 'top', 0.26, _blkShiftHexToInt(skinHex, -0.35), 8);
      _blkFillAOGradient(ctx, S, 'bottom', 0.28, _blkShiftHexToInt(skinHex, -0.35), 6);
    } else if (isBottom) {
      // Under-chin strong AO
      ctx.fillStyle = _blkRgba(skinHex, 0.25, -0.36);
      ctx.fillRect(0, 0, S, S);
      _blkFillAOGradient(ctx, S, 'bottom', 0.20, 0x1a0e09, 6);
    }
  });

  return _blkMatArray([
    mkSide('px'), mkSide('nx'), mkSide('py'), mkSide('ny'), mkSide('pz'), mkSide('nz')
  ], 0.86, 0);
}

function _blkShiftHexToInt(hex, dl = 0) {
  const rgb = _blkHexToRgb(hex);
  const hsl = _blkRgbToHsl(rgb.r, rgb.g, rgb.b);
  const out = _blkHslToRgb(hsl.h + (dl < 0 ? -0.012 : 0.01), hsl.s + (dl < 0 ? 0.04 : -0.01), hsl.l + dl);
  return (out.r << 16) | (out.g << 8) | out.b;
}

// -------------------------------------------------------------------------
// 2. HAIR & HIJAB TEXTURES (32x32, 6-sided)
// -------------------------------------------------------------------------
function getBlockyHairTexture(hairHex, mode = 'hair') {
  const hKey = _blkHexStr(hairHex);
  const mkSide = (side) => _blkGetTex(`hair_${mode}_${hKey}_${side}`, 32, (ctx, S, seed) => {
    if (mode === 'hijab') {
      // Soft woven hijab fabric with subtle diagonal cloth folds
      _blkFillNoisy(ctx, S, hairHex, 0.045, seed, side === 'ny' ? -0.10 : (side === 'py' ? 0.04 : 0));
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          if ((x + y) % 4 === 0) {
            ctx.fillStyle = _blkRgba(hairHex, 0.14, 0.07);
            ctx.fillRect(x, y, 1, 1);
          } else if ((x - y + 64) % 8 === 0) {
            ctx.fillStyle = _blkRgba(hairHex, 0.14, -0.08);
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
      // Soft vertical drape folds on sides & back
      if (side === 'px' || side === 'nx' || side === 'nz') {
        [5, 13, 21, 27].forEach(fx => {
          ctx.fillStyle = _blkRgba(hairHex, 0.20, -0.16);
          ctx.fillRect(fx, 4, 2, S - 4);
          ctx.fillStyle = _blkRgba(hairHex, 0.14, 0.12);
          ctx.fillRect(fx + 2, 4, 1, S - 4);
        });
      }
      if (side === 'py') {
        ctx.fillStyle = _blkRgba(hairHex, 0.18, 0.12);
        ctx.fillRect(6, 6, 20, 12);
      }
      _blkFillAOGradient(ctx, S, 'bottom', 0.22, _blkShiftHexToInt(hairHex, -0.35), 5);
    } else {
      // Hair strands with vertical streaks, crown highlight & nape AO
      const baseDl = side === 'py' ? 0.04 : (side === 'ny' ? -0.12 : (side === 'nz' ? -0.04 : 0));
      _blkFillNoisy(ctx, S, hairHex, 0.055, seed, baseDl);
      for (let x = 0; x < S; x++) {
        const strandNoise = _blkHash(x, 3, seed + 19);
        if (strandNoise > 0.62) {
          ctx.fillStyle = _blkRgba(hairHex, 0.28, 0.10);
          ctx.fillRect(x, 0, 1, S);
        } else if (strandNoise < 0.34) {
          ctx.fillStyle = _blkRgba(hairHex, 0.30, -0.10);
          ctx.fillRect(x, 0, 1, S);
        }
      }
      if (side === 'py') {
        // Subtle crown highlight band
        ctx.fillStyle = _blkRgba(hairHex, 0.28, 0.16);
        ctx.fillRect(5, 8, 22, 6);
        ctx.fillStyle = _blkRgba(hairHex, 0.16, 0.20);
        ctx.fillRect(8, 10, 16, 3);
      } else if (side === 'pz') {
        // Layered bangs shading
        for (let x = 0; x < S; x += 4) {
          const tip = 20 + Math.floor(_blkHash(x, 7, seed) * 7);
          ctx.fillStyle = _blkRgba(hairHex, 0.32, -0.14);
          ctx.fillRect(x, tip, 2, S - tip);
        }
      } else if (side === 'nz') {
        _blkFillAOGradient(ctx, S, 'bottom', 0.32, _blkShiftHexToInt(hairHex, -0.4), 7);
      }
      _blkFillAOGradient(ctx, S, 'bottom', 0.18, 0x0e0a08, 4);
    }
  });
  return _blkMatArray([
    mkSide('px'), mkSide('nx'), mkSide('py'), mkSide('ny'), mkSide('pz'), mkSide('nz')
  ], mode === 'hijab' ? 0.87 : 0.88, 0);
}

// -------------------------------------------------------------------------
// 3. PECI, CAP, BANDANA & OJOL HELMET TEXTURES (32x32, 6-sided)
// -------------------------------------------------------------------------
function getBlockyCapTexture(hatHex, style = 'cap', accentHex = 0xe8c45e) {
  const cKey = _blkHexStr(hatHex);
  const aKey = _blkHexStr(accentHex);
  const mkSide = (side) => _blkGetTex(`hat_${style}_${cKey}_${aKey}_${side}`, 32, (ctx, S, seed) => {
    if (style === 'peci') {
      // Matte dark velvet + subtle gold/woven trim along rim
      _blkFillNoisy(ctx, S, hatHex, 0.048, seed, side === 'py' ? 0.03 : 0);
      if (side === 'px' || side === 'nx' || side === 'pz' || side === 'nz') {
        // Velvet nap shimmer band
        ctx.fillStyle = _blkRgba(hatHex, 0.18, 0.09);
        ctx.fillRect(0, 6, S, 4);
        // Gold / woven rim trim along bottom
        ctx.fillStyle = _blkShift(accentHex, -0.05);
        ctx.fillRect(0, S - 4, S, 1);
        for (let x = 0; x < S; x += 2) {
          ctx.fillStyle = (x % 4 === 0) ? _blkShift(accentHex, 0.05) : _blkShift(hatHex, 0.08);
          ctx.fillRect(x, S - 3, 2, 1);
        }
        ctx.fillStyle = _blkShift(accentHex, -0.08);
        ctx.fillRect(0, S - 2, S, 1);
        _blkFillAOGradient(ctx, S, 'bottom', 0.25, 0x090807, 2);
      } else if (side === 'py') {
        ctx.fillStyle = _blkRgba(hatHex, 0.22, -0.10);
        ctx.strokeStyle = _blkRgba(accentHex, 0.35);
        ctx.strokeRect(2.5, 2.5, S - 5, S - 5);
      }
    } else if (style === 'cap') {
      // Baseball cap: panel seams, small front emblem, visor underside AO
      _blkFillNoisy(ctx, S, hatHex, 0.055, seed, side === 'ny' ? -0.18 : (side === 'py' ? 0.04 : 0));
      if (side === 'py') {
        // 6-panel stitched seams + button top
        ctx.fillStyle = _blkRgba(hatHex, 0.35, -0.18);
        ctx.fillRect(15, 0, 2, S);
        ctx.fillRect(0, 15, S, 2);
        ctx.fillStyle = _blkShift(accentHex, -0.05);
        ctx.fillRect(14, 14, 4, 4);
      } else if (side === 'pz') {
        // Small stitched front emblem badge
        ctx.fillStyle = _blkShift(accentHex, 0.04);
        ctx.fillRect(12, 11, 8, 8);
        ctx.fillStyle = _blkShift(hatHex, -0.10);
        ctx.fillRect(14, 13, 4, 4);
        ctx.fillStyle = _blkRgba(0xffffff, 0.65);
        ctx.fillRect(15, 14, 2, 2);
      } else if (side === 'px' || side === 'nx') {
        // Side seam & eyelet vents
        ctx.fillStyle = _blkRgba(hatHex, 0.30, -0.16);
        ctx.fillRect(15, 0, 2, S);
        ctx.fillStyle = '#181818';
        ctx.fillRect(9, 10, 2, 2);
        ctx.fillRect(21, 10, 2, 2);
      } else if (side === 'nz') {
        // Back adjuster strap
        ctx.fillStyle = _blkRgba(0x161616, 0.45);
        ctx.fillRect(9, S - 7, 14, 4);
        ctx.fillStyle = _blkShift(accentHex, -0.12);
        ctx.fillRect(14, S - 6, 4, 2);
      }
      if (side === 'ny') {
        _blkFillAOGradient(ctx, S, 'bottom', 0.38, 0x0a0a0a, 8);
      } else {
        _blkFillAOGradient(ctx, S, 'bottom', 0.20, 0x0a0a0a, 3);
      }
    } else {
      // Bandana woven cloth + stripe accent
      _blkFillNoisy(ctx, S, hatHex, 0.055, seed, 0);
      ctx.fillStyle = _blkRgba(accentHex, 0.72);
      ctx.fillRect(0, Math.floor(S * 0.42), S, 3);
      ctx.fillRect(0, Math.floor(S * 0.72), S, 2);
    }
  });
  return _blkMatArray([
    mkSide('px'), mkSide('nx'), mkSide('py'), mkSide('ny'), mkSide('pz'), mkSide('nz')
  ], style === 'peci' ? 0.90 : 0.85, 0);
}

function getBlockyHelmetTexture(helmetHex = 0x00880f) {
  const cKey = _blkHexStr(helmetHex);
  const mkSide = (side) => _blkGetTex(`helmet_${cKey}_${side}`, 32, (ctx, S, seed) => {
    _blkFillNoisy(ctx, S, helmetHex, 0.038, seed, side === 'py' ? 0.05 : (side === 'ny' ? -0.15 : 0));
    // Glossy shell specular highlight band
    if (side === 'py' || side === 'pz') {
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(5, 4, 22, 3);
    }
    // Iconic white reflective ojol center stripe
    if (side === 'py' || side === 'nz' || side === 'pz') {
      ctx.fillStyle = '#f2f7f0';
      ctx.fillRect(13, 0, 6, S);
      ctx.fillStyle = '#b9d9b4';
      ctx.fillRect(12, 0, 1, S);
      ctx.fillRect(19, 0, 1, S);
    }
    // Side vent detail & reflective strip
    if (side === 'px' || side === 'nx') {
      ctx.fillStyle = '#f2f7f0';
      ctx.fillRect(0, S - 7, S, 3);
      ctx.fillStyle = '#202b22';
      ctx.fillRect(11, 10, 10, 3);
      ctx.fillRect(13, 15, 6, 2);
    }
    // Lower rubber rim trim
    if (side !== 'py' && side !== 'ny') {
      ctx.fillStyle = '#1b201c';
      ctx.fillRect(0, S - 3, S, 3);
    }
  });
  return _blkMatArray([
    mkSide('px'), mkSide('nx'), mkSide('py'), mkSide('ny'), mkSide('pz'), mkSide('nz')
  ], 0.44, 0.10);
}

// -------------------------------------------------------------------------
// 4. TORSO / CLOTHING TEXTURES (64x64, 6-sided, unique per role!)
// -------------------------------------------------------------------------
function getBlockyTorsoTexture(shirtHex, variant = 'tee', opts = {}) {
  const cKey = _blkHexStr(shirtHex);
  const innerHex = opts.innerShirt !== undefined && opts.innerShirt !== null ? opts.innerShirt : 0xf2ede4;
  const skinHex = opts.skin !== undefined ? opts.skin : 0xd09a72;
  const iKey = _blkHexStr(innerHex);
  const skKey = _blkHexStr(skinHex);

  const mkSide = (side) => _blkGetTex(`torso_${variant}_${cKey}_${iKey}_${skKey}_${side}`, 64, (ctx, S, seed) => {
    const isFront = side === 'pz';
    const isBack = side === 'nz';
    const isSide = side === 'px' || side === 'nx';
    const isTop = side === 'py';
    const isBottom = side === 'ny';

    // Base fabric noise per variant
    const noiseAmp = (variant === 'cardigan' || variant === 'hoodie') ? 0.062 : (variant === 'workshirt' || variant === 'mechanic_apron' ? 0.065 : 0.050);
    const dlBase = isBottom ? -0.14 : (isTop ? 0.03 : (isSide ? -0.05 : 0));
    _blkFillNoisy(ctx, S, shirtHex, noiseAmp, seed, dlBase);

    // Fabric weave overlays
    if (variant === 'cardigan') {
      // Soft vertical knit rib texture
      for (let x = 0; x < S; x += 4) {
        ctx.fillStyle = _blkRgba(shirtHex, 0.22, -0.10);
        ctx.fillRect(x, 0, 1, S);
        ctx.fillStyle = _blkRgba(shirtHex, 0.14, 0.09);
        ctx.fillRect(x + 2, 0, 1, S);
      }
    } else if (variant === 'workshirt' || variant === 'mechanic_apron' || variant === 'vendor_apron') {
      // Heavy twill / coarse canvas diagonal weave
      for (let y = 0; y < S; y += 2) {
        for (let x = 0; x < S; x += 2) {
          if (((x + y) >> 1) % 2 === 0) {
            ctx.fillStyle = _blkRgba(shirtHex, 0.14, -0.08);
            ctx.fillRect(x, y, 2, 1);
          }
        }
      }
    } else if (variant === 'hoodie') {
      // Subtle soft fleece horizontal texture
      for (let y = 0; y < S; y += 4) {
        ctx.fillStyle = _blkRgba(shirtHex, 0.10, -0.05);
        ctx.fillRect(0, y, S, 1);
      }
    }

    // Baked AO for shoulders, side seams, underarms & bottom hem
    if (isSide) {
      _blkFillAOGradient(ctx, S, 'top', 0.30, _blkShiftHexToInt(shirtHex, -0.35), 14);
      _blkFillAOGradient(ctx, S, 'bottom', 0.25, _blkShiftHexToInt(shirtHex, -0.32), 8);
      // Side vertical stitch seam
      ctx.fillStyle = _blkRgba(shirtHex, 0.38, -0.22);
      ctx.fillRect(31, 0, 2, S);
      if (variant === 'vendor_apron' || variant === 'mechanic_apron') {
        // Apron waist tie strap wrapping around sides
        ctx.fillStyle = _blkShift(shirtHex, -0.14);
        ctx.fillRect(0, 28, S, 4);
      }
    } else if (isFront || isBack) {
      _blkFillAOGradient(ctx, S, 'bottom', 0.24, _blkShiftHexToInt(shirtHex, -0.30), 7);
      _blkFillAOGradient(ctx, S, 'left', 0.14, _blkShiftHexToInt(shirtHex, -0.25), 5);
      _blkFillAOGradient(ctx, S, 'right', 0.14, _blkShiftHexToInt(shirtHex, -0.25), 5);
    } else if (isTop) {
      // Neck opening skin hint on top of torso
      ctx.fillStyle = _blkShift(skinHex, -0.06);
      ctx.fillRect(20, 20, 24, 24);
      ctx.fillStyle = _blkShift(shirtHex, -0.15);
      ctx.strokeStyle = _blkShift(shirtHex, -0.15);
      ctx.lineWidth = 3;
      ctx.strokeRect(19, 19, 26, 26);
    }

    // --- ROLE-SPECIFIC FRONT & BACK DETAILS ---
    if (variant === 'tee') {
      if (isFront) {
        // Ribbed crew neckline
        ctx.fillStyle = _blkShift(shirtHex, -0.16);
        ctx.fillRect(19, 0, 26, 7);
        ctx.fillStyle = _blkShift(skinHex, -0.04);
        ctx.fillRect(22, 0, 20, 5);
        // Chest fold subtle highlight & hem ribbing
        ctx.fillStyle = _blkRgba(shirtHex, 0.15, 0.10);
        ctx.fillRect(10, 14, 44, 6);
        ctx.fillStyle = _blkShift(shirtHex, -0.12);
        ctx.fillRect(0, S - 6, S, 6);
        ctx.fillStyle = _blkRgba(shirtHex, 0.35, -0.22);
        ctx.fillRect(0, S - 7, S, 1);
      } else if (isBack) {
        ctx.fillStyle = _blkShift(shirtHex, -0.14);
        ctx.fillRect(20, 0, 24, 4);
        ctx.fillRect(0, S - 6, S, 6);
      }
    } else if (variant === 'hoodie') {
      if (isFront) {
        // Hood collar fold & drawstrings
        ctx.fillStyle = _blkShift(shirtHex, -0.18);
        ctx.fillRect(16, 0, 32, 9);
        ctx.fillStyle = _blkShift(skinHex, -0.06);
        ctx.fillRect(24, 0, 16, 6);
        // Crisp pixel drawstrings
        ctx.fillStyle = '#ece6d8';
        ctx.fillRect(24, 7, 2, 18);
        ctx.fillRect(38, 7, 2, 16);
        ctx.fillStyle = '#8b8476';
        ctx.fillRect(24, 24, 2, 2);
        ctx.fillRect(38, 22, 2, 2);
        // Kangaroo front pocket
        ctx.fillStyle = _blkShift(shirtHex, -0.08);
        ctx.fillRect(12, 36, 40, 19);
        ctx.fillStyle = _blkShift(shirtHex, -0.22);
        ctx.fillRect(12, 36, 40, 2);
        ctx.fillRect(10, 40, 3, 15);
        ctx.fillRect(51, 40, 3, 15);
        // Thick ribbed waistband
        ctx.fillStyle = _blkShift(shirtHex, -0.16);
        ctx.fillRect(0, S - 8, S, 8);
        for (let rx = 0; rx < S; rx += 4) {
          ctx.fillStyle = _blkRgba(shirtHex, 0.25, -0.24);
          ctx.fillRect(rx, S - 8, 1, 8);
        }
      } else if (isBack) {
        // Draped hood lying flat on upper back
        ctx.fillStyle = _blkShift(shirtHex, -0.12);
        ctx.fillRect(14, 0, 36, 18);
        ctx.fillStyle = _blkShift(shirtHex, -0.24);
        ctx.fillRect(14, 17, 36, 2);
        ctx.fillStyle = _blkShift(shirtHex, -0.16);
        ctx.fillRect(0, S - 8, S, 8);
      }
    } else if (variant === 'shirt' || variant === 'workshirt') {
      const isWork = variant === 'workshirt';
      const stitchCol = isWork ? '#d4a64a' : _blkShift(shirtHex, -0.24);
      if (isFront) {
        // Folded shirt collar
        ctx.fillStyle = _blkShift(shirtHex, -0.12);
        ctx.fillRect(16, 0, 32, 8);
        ctx.fillStyle = _blkShift(skinHex, -0.04);
        ctx.fillRect(25, 0, 14, 7);
        ctx.fillStyle = _blkShift(shirtHex, 0.06);
        ctx.fillRect(15, 2, 10, 8);
        ctx.fillRect(39, 2, 10, 8);
        // Vertical button placket
        ctx.fillStyle = _blkShift(shirtHex, -0.06);
        ctx.fillRect(29, 8, 6, S - 8);
        ctx.fillStyle = _blkShift(shirtHex, -0.20);
        ctx.fillRect(29, 8, 1, S - 8);
        ctx.fillRect(34, 8, 1, S - 8);
        // Pixel buttons
        [14, 26, 38, 50].forEach(by => {
          ctx.fillStyle = isWork ? '#22262b' : '#f2ede4';
          ctx.fillRect(31, by, 2, 2);
        });
        // Chest pocket + tiny pixel pen!
        ctx.fillStyle = _blkShift(shirtHex, -0.09);
        ctx.fillRect(40, 20, 14, 14);
        ctx.fillStyle = stitchCol;
        ctx.fillRect(40, 20, 14, 2);
        ctx.fillRect(40, 33, 14, 1);
        // Tiny clipped pen inside pocket
        ctx.fillStyle = isWork ? '#d94d3b' : '#245aa8';
        ctx.fillRect(43, 14, 2, 7);
        ctx.fillStyle = '#d9dce0';
        ctx.fillRect(43, 13, 2, 1);
        if (isWork) {
          // Extra contrast stitching on workshirt shoulder & bottom hem
          ctx.fillStyle = stitchCol;
          ctx.fillRect(0, 12, S, 1);
          ctx.fillRect(0, S - 4, S, 1);
        }
      } else if (isBack) {
        // Back yoke seam
        ctx.fillStyle = stitchCol;
        ctx.fillRect(0, 13, S, 2);
        // Center pleat shadow
        ctx.fillStyle = _blkRgba(shirtHex, 0.25, -0.18);
        ctx.fillRect(31, 15, 2, 38);
      }
    } else if (variant === 'kopdes_vest') {
      if (isFront) {
        // Open white collar V-neck shadow & crisp zipper placket
        ctx.fillStyle = _blkShift(shirtHex, -0.22);
        ctx.fillRect(29, 0, 6, S);
        ctx.fillStyle = '#e5e7eb';
        ctx.fillRect(31, 4, 2, S - 4);
        // Red-White badge / lencana Merah Putih on chest!
        ctx.fillStyle = '#f8f8f5';
        ctx.fillRect(40, 14, 15, 11);
        ctx.fillStyle = '#d4a63a';
        ctx.strokeStyle = '#d4a63a';
        ctx.lineWidth = 1;
        ctx.strokeRect(40.5, 14.5, 14, 10);
        ctx.fillStyle = '#c81e24';
        ctx.fillRect(42, 16, 11, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(42, 19, 11, 3);
        // Left small pocket + white trim piping
        ctx.fillStyle = _blkShift(shirtHex, -0.14);
        ctx.fillRect(8, 38, 16, 15);
        ctx.fillRect(40, 38, 16, 15);
        ctx.fillStyle = '#f5f0e8';
        ctx.fillRect(8, 38, 16, 2);
        ctx.fillRect(40, 38, 16, 2);
        ctx.fillRect(0, S - 3, S, 3);
      } else if (isBack) {
        // Institutional back horizontal reflective white stripe
        ctx.fillStyle = '#f5f0e8';
        ctx.fillRect(0, 18, S, 3);
        ctx.fillStyle = _blkShift(shirtHex, -0.18);
        ctx.fillRect(0, S - 3, S, 3);
      }
    } else if (variant === 'cardigan') {
      if (isFront) {
        // Neat collar/lace trim around neckline
        ctx.fillStyle = _blkShift(shirtHex, -0.18);
        ctx.fillRect(20, 0, 24, 6);
        ctx.fillStyle = _blkShift(innerHex, -0.02);
        ctx.fillRect(22, 0, 20, 4);
        // Soft button trim / cardigan front edging
        ctx.fillStyle = _blkShift(shirtHex, -0.16);
        ctx.fillRect(28, 6, 8, S - 6);
        ctx.fillStyle = _blkShift(shirtHex, 0.14);
        [14, 24, 34, 44, 54].forEach(by => ctx.fillRect(31, by, 2, 2));
        // Ribbed bottom edge
        ctx.fillStyle = _blkShift(shirtHex, -0.14);
        ctx.fillRect(0, S - 6, S, 6);
      } else if (isBack) {
        ctx.fillStyle = _blkShift(shirtHex, -0.14);
        ctx.fillRect(0, S - 6, S, 6);
      }
    } else if (variant === 'mechanic_apron') {
      if (isFront) {
        // Contrast stitching border
        ctx.fillStyle = '#b98d44';
        ctx.fillRect(3, 2, S - 6, 2);
        ctx.fillRect(3, 2, 2, S - 4);
        ctx.fillRect(S - 5, 2, 2, S - 4);
        // Front utility pocket holding pixel screwdriver & wrench tips!
        ctx.fillStyle = _blkShift(shirtHex, -0.14);
        ctx.fillRect(10, 14, 44, 18);
        ctx.fillStyle = '#b98d44';
        ctx.fillRect(10, 14, 44, 2);
        ctx.fillRect(31, 14, 2, 18);
        // Pixel red screwdriver handle
        ctx.fillStyle = '#d14334';
        ctx.fillRect(17, 7, 5, 8);
        ctx.fillStyle = '#c4cbd1';
        ctx.fillRect(19, 4, 1, 3);
        // Pixel silver wrench end
        ctx.fillStyle = '#b8c0c8';
        ctx.fillRect(42, 6, 4, 9);
        ctx.fillStyle = '#8e969e';
        ctx.fillRect(41, 4, 6, 3);
        // Natural workshop oil / grease smudges & dust on lower front
        const stains = [
          [14, 40, 9, 6, 0.36], [38, 44, 12, 8, 0.42],
          [24, 52, 14, 6, 0.32], [8, 49, 7, 5, 0.28],
          [44, 34, 8, 5, 0.24]
        ];
        stains.forEach(([ox, oy, ow, oh, oa]) => {
          ctx.fillStyle = `rgba(22, 18, 15, ${oa})`;
          ctx.fillRect(ox, oy, ow, oh);
          ctx.fillStyle = `rgba(38, 30, 22, ${oa * 0.6})`;
          ctx.fillRect(ox - 1, oy + 1, ow + 2, Math.max(1, oh - 2));
        });
      } else if (isBack) {
        ctx.fillStyle = _blkShift(shirtHex, -0.16);
        ctx.fillRect(0, 26, S, 4);
      }
    } else if (variant === 'vendor_apron') {
      if (isFront) {
        // Seam trim & waist band
        ctx.fillStyle = _blkShift(shirtHex, -0.14);
        ctx.fillRect(0, 0, S, 4);
        ctx.fillRect(4, 4, 2, S - 4);
        ctx.fillRect(S - 6, 4, 2, S - 4);
        // Large front money pocket + tucked kitchen cloth rag
        ctx.fillStyle = _blkShift(shirtHex, -0.10);
        ctx.fillRect(10, 20, 44, 22);
        ctx.fillStyle = _blkShift(shirtHex, -0.22);
        ctx.fillRect(10, 20, 44, 2);
        ctx.fillRect(10, 42, 44, 2);
        // Small red-white checkered kitchen rag tucked in pocket
        ctx.fillStyle = '#d9534f';
        ctx.fillRect(40, 14, 9, 12);
        ctx.fillStyle = '#f8f8f5';
        ctx.fillRect(42, 14, 2, 12);
        ctx.fillRect(40, 18, 9, 2);
        // Faint warm cooking oil / flour dusting
        ctx.fillStyle = 'rgba(130, 96, 52, 0.16)';
        ctx.fillRect(14, 46, 10, 6);
        ctx.fillRect(28, 50, 12, 7);
      } else if (isBack) {
        ctx.fillStyle = _blkShift(shirtHex, -0.15);
        ctx.fillRect(0, 26, S, 4);
      }
    }
  });

  return _blkMatArray([
    mkSide('px'), mkSide('nx'), mkSide('py'), mkSide('ny'), mkSide('pz'), mkSide('nz')
  ], 0.86, 0);
}

// -------------------------------------------------------------------------
// 5. LIMB TEXTURES (32x32, 6-sided: sleeve w/ cuff, forearm w/ wrist AO, hand)
// -------------------------------------------------------------------------
function getBlockyLimbTexture(type, colorHex, skinHex = 0xd09a72) {
  const cKey = _blkHexStr(colorHex);
  const sKey = _blkHexStr(skinHex);
  const mkSide = (side) => _blkGetTex(`limb_${type}_${cKey}_${sKey}_${side}`, 32, (ctx, S, seed) => {
    const isTop = side === 'py';
    const isBottom = side === 'ny';
    _blkFillNoisy(ctx, S, colorHex, 0.048, seed, isBottom ? -0.10 : (isTop ? 0.03 : 0));

    if (type === 'sleeve') {
      if (!isTop && !isBottom) {
        // Subtle underarm / shoulder depth
        _blkFillAOGradient(ctx, S, 'top', 0.22, _blkShiftHexToInt(colorHex, -0.30), 6);
        // Ribbed sleeve cuff / hem fold at bottom!
        ctx.fillStyle = _blkShift(colorHex, -0.16);
        ctx.fillRect(0, S - 6, S, 5);
        ctx.fillStyle = _blkShift(colorHex, -0.24);
        ctx.fillRect(0, S - 7, S, 1);
        // Peek of skin AO right below cuff
        ctx.fillStyle = _blkShift(skinHex, -0.14);
        ctx.fillRect(0, S - 1, S, 1);
      } else if (isBottom) {
        ctx.fillStyle = _blkShift(skinHex, -0.16);
        ctx.fillRect(0, 0, S, S);
      }
    } else if (type === 'forearm') {
      if (!isTop && !isBottom) {
        // Soft AO near elbow & wrist
        _blkFillAOGradient(ctx, S, 'top', 0.22, _blkShiftHexToInt(colorHex, -0.32), 6);
        _blkFillAOGradient(ctx, S, 'bottom', 0.22, _blkShiftHexToInt(colorHex, -0.28), 5);
      }
    } else if (type === 'hand') {
      if (!isTop && !isBottom) {
        _blkFillAOGradient(ctx, S, 'top', 0.20, _blkShiftHexToInt(colorHex, -0.28), 4);
        // Subtle finger separation pixels near bottom
        ctx.fillStyle = _blkRgba(colorHex, 0.26, -0.24);
        ctx.fillRect(7, S - 6, 1, 6);
        ctx.fillRect(15, S - 6, 1, 6);
        ctx.fillRect(23, S - 6, 1, 6);
      }
    }
  });
  return _blkMatArray([
    mkSide('px'), mkSide('nx'), mkSide('py'), mkSide('ny'), mkSide('pz'), mkSide('nz')
  ], 0.86, 0);
}

// -------------------------------------------------------------------------
// 6. PANTS & SARUNG TENUN TEXTURES (32x32 / 64x64, 6-sided)
// -------------------------------------------------------------------------
function getBlockyPantsTexture(pantsHex, variant = 'twill', part = 'leg') {
  const cKey = _blkHexStr(pantsHex);
  const size = variant === 'sarung' ? 64 : 32;
  const mkSide = (side) => _blkGetTex(`pants_${variant}_${part}_${cKey}_${side}`, size, (ctx, S, seed) => {
    const isTop = side === 'py';
    const isBottom = side === 'ny';
    const isSide = side === 'px' || side === 'nx';

    _blkFillNoisy(ctx, S, pantsHex, variant === 'denim' ? 0.064 : 0.050, seed, isBottom ? -0.10 : 0);

    if (variant === 'sarung') {
      // Authentic warm woven Indonesian checkered sarung (kotak-kotak tenun!)
      const accentDark = _blkShift(pantsHex, -0.20);
      const accentGold = '#c89b54';
      const accentCream = '#e3d3b0';
      const step = 16;
      for (let x = 0; x < S; x += step) {
        ctx.fillStyle = _blkRgba(pantsHex, 0.42, -0.18);
        ctx.fillRect(x, 0, 4, S);
        ctx.fillStyle = accentGold;
        ctx.fillRect(x + 6, 0, 1, S);
        ctx.fillStyle = accentCream;
        ctx.fillRect(x + 11, 0, 1, S);
      }
      for (let y = 0; y < S; y += step) {
        ctx.fillStyle = _blkRgba(pantsHex, 0.36, -0.16);
        ctx.fillRect(0, y, S, 4);
        ctx.fillStyle = accentGold;
        ctx.fillRect(0, y + 7, S, 1);
        ctx.fillStyle = accentCream;
        ctx.fillRect(0, y + 12, S, 1);
      }
      // Subtle warp/weft woven noise
      for (let y = 0; y < S; y += 2) {
        for (let x = 0; x < S; x += 2) {
          if (((x + y) >> 1) % 2 === 0) {
            ctx.fillStyle = 'rgba(255,245,220,0.06)';
            ctx.fillRect(x, y, 2, 1);
          }
        }
      }
      if (!isTop && !isBottom) {
        _blkFillAOGradient(ctx, S, 'top', 0.22, _blkShiftHexToInt(pantsHex, -0.35), 6);
        _blkFillAOGradient(ctx, S, 'bottom', 0.24, 0x0e0c0a, 6);
      }
      // Decorative sarung bottom border tumpal band on shins
      if (part === 'shin' && !isTop && !isBottom) {
        ctx.fillStyle = accentDark;
        ctx.fillRect(0, S - 10, S, 10);
        ctx.fillStyle = accentGold;
        ctx.fillRect(0, S - 9, S, 2);
        ctx.fillRect(0, S - 3, S, 2);
      }
    } else {
      // Twill / denim fabric
      if (variant === 'denim') {
        for (let y = 0; y < S; y++) {
          for (let x = 0; x < S; x++) {
            if ((x + y) % 3 === 0) {
              ctx.fillStyle = _blkRgba(pantsHex, 0.16, 0.08);
              ctx.fillRect(x, y, 1, 1);
            }
          }
        }
      }
      if (!isTop && !isBottom) {
        if (part === 'hips') {
          // Waistband & front pocket curve
          ctx.fillStyle = _blkShift(pantsHex, -0.14);
          ctx.fillRect(0, 0, S, 6);
          if (side === 'pz') {
            ctx.fillStyle = _blkShift(pantsHex, -0.22);
            ctx.fillRect(15, 6, 2, S - 6);
            ctx.fillRect(4, 10, 6, 2);
            ctx.fillRect(22, 10, 6, 2);
          } else if (side === 'nz') {
            ctx.fillStyle = _blkShift(pantsHex, -0.20);
            ctx.fillRect(4, 10, 9, 9);
            ctx.fillRect(19, 10, 9, 9);
          }
        } else {
          // Side seam stitching
          if (isSide) {
            ctx.fillStyle = _blkRgba(pantsHex, 0.40, -0.20);
            ctx.fillRect(15, 0, 2, S);
          }
          _blkFillAOGradient(ctx, S, 'top', 0.22, _blkShiftHexToInt(pantsHex, -0.32), 5);
          if (part === 'shin') {
            // Bottom folded cuff hem
            ctx.fillStyle = _blkShift(pantsHex, -0.14);
            ctx.fillRect(0, S - 5, S, 5);
            ctx.fillStyle = _blkShift(pantsHex, -0.24);
            ctx.fillRect(0, S - 6, S, 1);
          }
        }
      }
    }
  });
  return _blkMatArray([
    mkSide('px'), mkSide('nx'), mkSide('py'), mkSide('ny'), mkSide('pz'), mkSide('nz')
  ], 0.87, 0);
}

// -------------------------------------------------------------------------
// 7. SHOE / SANDAL TEXTURES (32x32, 6-sided: white midsole, toe cap, laces!)
// -------------------------------------------------------------------------
function getBlockyShoeTexture(shoeHex, style = 'sneaker') {
  const cKey = _blkHexStr(shoeHex);
  const mkSide = (side) => _blkGetTex(`shoe_${style}_${cKey}_${side}`, 32, (ctx, S, seed) => {
    if (side === 'ny') {
      // Dark grippy rubber outsole tread
      _blkFillNoisy(ctx, S, 0x262422, 0.05, seed, 0);
      for (let y = 2; y < S - 2; y += 6) {
        ctx.fillStyle = '#181614';
        ctx.fillRect(2, y, S - 4, 3);
      }
      return;
    }
    _blkFillNoisy(ctx, S, shoeHex, 0.055, seed, side === 'py' ? 0.03 : 0);

    if (style === 'sandal') {
      // Casual sandal: strap + cream sole
      ctx.fillStyle = '#d4cbb8';
      ctx.fillRect(0, S - 9, S, 9);
      ctx.fillStyle = '#8b7e6a';
      ctx.fillRect(0, S - 10, S, 1);
      if (side === 'py') {
        ctx.fillStyle = _blkShift(shoeHex, -0.05);
        ctx.fillRect(0, 12, S, 10);
      }
    } else {
      // Crisp sneaker / work shoe: white/cream midsole, toe cap & laces!
      const soleCol = '#eeeae0';
      const soleRim = '#c9c2b2';
      if (side === 'px' || side === 'nx' || side === 'pz' || side === 'nz') {
        // White/cream midsole band
        ctx.fillStyle = soleCol;
        ctx.fillRect(0, S - 9, S, 7);
        ctx.fillStyle = soleRim;
        ctx.fillRect(0, S - 10, S, 1);
        ctx.fillRect(0, S - 2, S, 2);
        // Side sporty accent stripe
        if (side === 'px' || side === 'nx') {
          ctx.fillStyle = _blkShift(shoeHex, 0.22);
          ctx.fillRect(6, 12, 18, 3);
          ctx.fillStyle = '#f2f0e8';
          ctx.fillRect(8, 15, 14, 2);
        }
        // Pixel toe cap on front (+Z)
        if (side === 'pz') {
          ctx.fillStyle = '#eae5da';
          ctx.fillRect(2, S - 15, S - 4, 6);
          ctx.fillStyle = _blkShift(shoeHex, -0.14);
          ctx.fillRect(4, 5, S - 8, 12);
          // Front lace hints
          ctx.fillStyle = '#f6f4ee';
          ctx.fillRect(9, 8, 14, 2);
          ctx.fillRect(10, 12, 12, 2);
        }
        _blkFillAOGradient(ctx, S, 'top', 0.22, 0x0b0a09, 4);
      } else if (side === 'py') {
        // Top tongue + crisp white pixel shoelaces
        ctx.fillStyle = _blkShift(shoeHex, -0.12);
        ctx.fillRect(6, 8, 20, 18);
        ctx.fillStyle = '#f6f4ee';
        [11, 15, 19, 23].forEach(ly => {
          ctx.fillRect(8, ly, 16, 2);
        });
        // Front toe cap top border
        ctx.fillStyle = '#e8e2d5';
        ctx.fillRect(2, 26, S - 4, 6);
      }
    }
  });
  return _blkMatArray([
    mkSide('px'), mkSide('nx'), mkSide('py'), mkSide('ny'), mkSide('pz'), mkSide('nz')
  ], 0.85, 0);
}

function _makeBlockyTexBagMat(bagHex) {
  const cKey = _blkHexStr(bagHex);
  const tex = _blkGetTex(`bag_${cKey}`, 32, (ctx, S, seed) => {
    _blkFillNoisy(ctx, S, bagHex, 0.06, seed, 0);
    ctx.fillStyle = _blkShift(bagHex, -0.16);
    ctx.fillRect(0, 0, S, 4);
    ctx.fillRect(0, S - 4, S, 4);
    ctx.fillRect(6, 12, 20, 14);
    ctx.fillStyle = '#c8c0b0';
    ctx.fillRect(14, 10, 4, 4);
  });
  return _makeBlockyTexMat(tex, 0.86, 0, 'bag');
}

function buildBlockyNPC(preset = {}) {
  const p = Object.assign({
    name: 'NPC',
    skin: 0xd9a782,
    shirt: 0x3b6fa0,
    innerShirt: null,
    pants: 0x2f3542,
    shoes: 0x252220,
    hair: 0x1c1816,
    hairStyle: 'cepak',      // 'cepak' | 'neat' | 'textured' | 'ponytail' | 'hijab' | 'none'
    hijabColor: 0xdfd3c3,
    hat: null,               // 'peci' | 'cap' | 'bandana' | null
    hatColor: 0x1c1b19,
    hatAccent: 0xe8c45e,
    mustache: false,
    glasses: false,
    blush: false,
    apron: null,
    apronVariant: 'vendor_apron',
    vest: null,
    vestVariant: 'kopdes_vest',
    torsoVariant: 'tee',     // 'tee' | 'hoodie' | 'shirt' | 'workshirt' | 'cardigan'
    pantsVariant: 'twill',   // 'twill' | 'denim' | 'sarung'
    shoeStyle: 'sneaker',    // 'sneaker' | 'sandal'
    belt: false,
    lanyard: false,
    bagStyle: null,          // 'backpack' | 'sling' | null
    bagColor: 0x8b6a48,
    wrench: false,
    helmetColor: 0x00880f,
    scale: 1.0,
    shortPants: false
  }, preset);

  const root = new THREE.Group();
  root.name = 'BlockyNPC_' + p.name;

  // Multi-sided procedural CanvasTexture materials (cached & shared!)
  const matFace    = getBlockyFaceTexture(p.skin, { hair: p.hair, hairStyle: p.hairStyle, blush: p.blush, mustache: p.mustache, hat: p.hat });
  const matSkinRaw = getBlockyLimbTexture('forearm', p.skin, p.skin);
  const matHand    = getBlockyLimbTexture('hand', p.skin, p.skin);
  const matTorso   = getBlockyTorsoTexture(p.shirt, p.torsoVariant, { innerShirt: p.innerShirt, skin: p.skin });
  const matSleeve  = getBlockyLimbTexture('sleeve', p.shirt, p.skin);
  const matHips    = getBlockyPantsTexture(p.pants, p.pantsVariant, 'hips');
  const matThigh   = getBlockyPantsTexture(p.pants, p.pantsVariant, 'thigh');
  const matShin    = p.shortPants ? matSkinRaw : getBlockyPantsTexture(p.pants, p.pantsVariant, 'shin');
  const matShoe    = getBlockyShoeTexture(p.shoes, p.shoeStyle);
  const matHair    = getBlockyHairTexture(p.hair, 'hair');
  const matSkinSolid = _makeBlockyMat(p.skin, 0.86, 0);

  const addBox = (parent, w, h, d, mat, x, y, z) => {
    const m = new THREE.Mesh(_getBlockyGeo(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = false;
    m.receiveShadow = false;
    parent.add(m);
    return m;
  };

  // HIPS (pivot exactly at Bang-Udin height y = 0.603 so feet rest on y = 0.000)
  const hips = new THREE.Group();
  hips.name = 'Hips';
  hips.position.set(0, 0.603, 0);
  root.add(hips);
  addBox(hips, 0.384, 0.123, 0.246, matHips, 0, 0.011, 0);

  // Belt & tool pouch for mechanic / formal NPCs
  if (p.belt) {
    const matBelt = _makeBlockyMat(0x2a2420, 0.86, 0);
    addBox(hips, 0.405, 0.045, 0.264, matBelt, 0, 0.068, 0);
    addBox(hips, 0.08, 0.055, 0.03, _makeBlockyMat(0xbec4ca, 0.34, 0.68), 0, 0.068, 0.135);
    addBox(hips, 0.065, 0.10, 0.085, _makeBlockyTexBagMat(0x4a3d33), 0.215, 0.03, 0.02);
    addBox(hips, 0.065, 0.10, 0.085, _makeBlockyTexBagMat(0x4a3d33), -0.215, 0.03, 0.02);
  }

  // SPINE / TORSO
  const spine = new THREE.Group();
  spine.name = 'Spine';
  spine.position.set(0, 0.04, 0);
  hips.add(spine);
  addBox(spine, 0.401, 0.486, 0.262, matTorso, 0, 0.243, 0);
  // Slight neck collar block
  addBox(spine, 0.18, 0.06, 0.18, matSkinSolid, 0, 0.495, 0);

  // Inner shirt / open cardigan accent (e.g. Sari)
  if (p.innerShirt !== null) {
    const matIn = getBlockyTorsoTexture(p.innerShirt, 'tee', { skin: p.skin });
    addBox(spine, 0.16, 0.45, 0.024, matIn, 0, 0.243, 0.128);
  }

  // Vest accent (e.g. Petugas Kopdes Merah Putih)
  if (p.vest !== null) {
    const matVest = getBlockyTorsoTexture(p.vest, p.vestVariant, { skin: p.skin });
    addBox(spine, 0.422, 0.36, 0.282, matVest, 0, 0.22, 0);
    // White collar opening
    addBox(spine, 0.14, 0.16, 0.028, matTorso, 0, 0.39, 0.135);
  }

  // Apron (e.g. Warung Madura / Bengkel / Gorengan)
  if (p.apron !== null) {
    const matAp = getBlockyTorsoTexture(p.apron, p.apronVariant, { skin: p.skin });
    addBox(spine, 0.34, 0.36, 0.026, matAp, 0, 0.16, 0.138);
    addBox(hips, 0.34, 0.24, 0.026, matAp, 0, -0.08, 0.132);
    // Neck strap
    addBox(spine, 0.22, 0.04, 0.024, _makeBlockyMat(p.apron, 0.88, 0), 0, 0.43, 0.138);
  }

  // Lanyard ID card (e.g. Petugas Kopdes)
  if (p.lanyard) {
    const matLan = _makeBlockyMat(0xba252b, 0.82, 0);
    addBox(spine, 0.032, 0.26, 0.018, matLan, -0.065, 0.35, 0.142);
    addBox(spine, 0.032, 0.26, 0.018, matLan, 0.065, 0.35, 0.142);
    addBox(spine, 0.11, 0.13, 0.022, _makeBlockyMat(0xf8f8f5, 0.80, 0), 0, 0.19, 0.146);
    addBox(spine, 0.085, 0.032, 0.024, _makeBlockyMat(0xc81e24, 0.82, 0), 0, 0.23, 0.148);
  }

  // Bags (textured backpack or crossbody sling)
  if (p.bagStyle === 'backpack') {
    const matBag = _makeBlockyTexBagMat(p.bagColor);
    addBox(spine, 0.30, 0.36, 0.15, matBag, 0, 0.25, -0.205);
    addBox(spine, 0.24, 0.13, 0.04, _makeBlockyMat(0x2c2824, 0.88, 0), 0, 0.15, -0.285);
  } else if (p.bagStyle === 'sling') {
    const matBag = _makeBlockyTexBagMat(p.bagColor);
    const strap = addBox(spine, 0.045, 0.56, 0.29, matBag, 0.0, 0.27, 0.0);
    strap.rotation.z = 0.62;
    addBox(hips, 0.10, 0.18, 0.20, matBag, -0.245, -0.01, -0.02);
  }

  // HEAD (matching Bang-Udin.glb iconic wide square voxel head, with crisp 6-sided pixel face!)
  const head = new THREE.Group();
  head.name = 'Head';
  head.position.set(0, 0.474, 0);
  spine.add(head);

  const hW = 0.56, hH = 0.54, hD = 0.48;
  const headCenterY = hH * 0.5;
  addBox(head, hW, hH, hD, matFace, 0, headCenterY, 0.01);

  // Subtle 3D voxel nose nub (tinted slightly lighter for cute MagicaVoxel/Hytale relief)
  const eyeZ = 0.01 + hD * 0.5;
  addBox(head, 0.068, 0.056, 0.032, matSkinSolid, 0, 0.205, eyeZ + 0.012);

  // Optional slight 3D mustache bar matching textured mustache
  if (p.mustache) {
    addBox(head, 0.20, 0.042, 0.022, matHair, 0, 0.155, eyeZ + 0.008);
  }

  // Optional voxel glasses (Budi)
  if (p.glasses) {
    const matFr = _makeBlockyMat(0x232528, 0.50, 0.28);
    addBox(head, 0.15, 0.018, 0.024, matFr, -0.125, 0.328, eyeZ + 0.018);
    addBox(head, 0.15, 0.018, 0.024, matFr, -0.125, 0.228, eyeZ + 0.018);
    addBox(head, 0.018, 0.115, 0.024, matFr, -0.195, 0.278, eyeZ + 0.018);
    addBox(head, 0.018, 0.115, 0.024, matFr, -0.055, 0.278, eyeZ + 0.018);
    addBox(head, 0.15, 0.018, 0.024, matFr, 0.125, 0.328, eyeZ + 0.018);
    addBox(head, 0.15, 0.018, 0.024, matFr, 0.125, 0.228, eyeZ + 0.018);
    addBox(head, 0.018, 0.115, 0.024, matFr, 0.055, 0.278, eyeZ + 0.018);
    addBox(head, 0.018, 0.115, 0.024, matFr, 0.195, 0.278, eyeZ + 0.018);
    addBox(head, 0.11, 0.018, 0.024, matFr, 0, 0.295, eyeZ + 0.018);
  }

  // Ears
  addBox(head, 0.055, 0.12, 0.08, matSkinRaw, -hW * 0.5 - 0.02, 0.24, 0.0);
  addBox(head, 0.055, 0.12, 0.08, matSkinRaw,  hW * 0.5 + 0.02, 0.24, 0.0);

  // HAIR & HEAD ACCESSORIES GROUP (hidden automatically when Ojol helmet is worn)
  const hairGroup = new THREE.Group();
  hairGroup.name = 'HairGroup';
  head.add(hairGroup);

  if (p.hairStyle === 'hijab') {
    const matHj = getBlockyHairTexture(p.hijabColor, 'hijab');
    addBox(hairGroup, hW + 0.06, 0.14, hD + 0.06, matHj, 0, hH + 0.01, 0.00);
    addBox(hairGroup, hW + 0.06, hH + 0.04, 0.16, matHj, 0, headCenterY - 0.01, -0.18);
    addBox(hairGroup, 0.07, hH + 0.02, hD + 0.02, matHj, -hW * 0.5 - 0.015, headCenterY - 0.02, -0.01);
    addBox(hairGroup, 0.07, hH + 0.02, hD + 0.02, matHj,  hW * 0.5 + 0.015, headCenterY - 0.02, -0.01);
    // Drape onto shoulders
    addBox(hairGroup, 0.52, 0.10, 0.34, matHj, 0, -0.02, 0.0);
  } else if (p.hairStyle === 'ponytail') {
    addBox(hairGroup, hW + 0.035, 0.13, hD + 0.035, matHair, 0, hH - 0.02, 0.0);
    addBox(hairGroup, hW + 0.03, 0.36, 0.14, matHair, 0, 0.30, -0.19);
    addBox(hairGroup, 0.08, 0.18, hD - 0.06, matHair, -hW * 0.5 - 0.005, 0.36, -0.04);
    addBox(hairGroup, 0.08, 0.18, hD - 0.06, matHair,  hW * 0.5 + 0.005, 0.36, -0.04);
    // Tied ponytail block behind head
    addBox(hairGroup, 0.11, 0.11, 0.08, _makeBlockyMat(0xd96b7e, 0.84, 0), 0, 0.30, -0.28);
    addBox(hairGroup, 0.15, 0.30, 0.13, matHair, 0, 0.14, -0.34);
  } else if (p.hairStyle === 'textured') {
    addBox(hairGroup, hW + 0.04, 0.14, hD + 0.04, matHair, 0, hH - 0.01, 0.0);
    addBox(hairGroup, 0.18, 0.09, 0.16, matHair, -0.14, hH + 0.06, 0.06);
    addBox(hairGroup, 0.20, 0.10, 0.16, matHair, 0.10, hH + 0.07, 0.04);
    addBox(hairGroup, 0.22, 0.08, 0.14, matHair, 0.0, hH + 0.05, -0.12);
    addBox(hairGroup, hW + 0.03, 0.28, 0.12, matHair, 0, 0.32, -0.20);
  } else if (p.hairStyle === 'neat') {
    addBox(hairGroup, hW + 0.03, 0.12, hD + 0.03, matHair, 0, hH - 0.02, 0.0);
    addBox(hairGroup, hW + 0.02, 0.22, 0.12, matHair, 0, 0.34, -0.20);
    addBox(hairGroup, 0.22, 0.07, 0.08, matHair, -0.13, hH - 0.06, 0.23);
  } else if (p.hairStyle === 'cepak') {
    addBox(hairGroup, hW + 0.025, 0.10, hD + 0.025, matHair, 0, hH - 0.01, 0.0);
    addBox(hairGroup, hW + 0.02, 0.18, 0.11, matHair, 0, 0.36, -0.20);
  }

  // Hats (peci / baseball cap / bandana — all multi-sided textured!)
  if (p.hat === 'peci') {
    const matHat = getBlockyCapTexture(p.hatColor, 'peci', p.hatAccent);
    addBox(hairGroup, hW - 0.01, 0.16, hD - 0.01, matHat, 0, hH + 0.04, 0.0);
  } else if (p.hat === 'cap') {
    const matHat = getBlockyCapTexture(p.hatColor, 'cap', p.hatAccent);
    const matBill = _makeBlockyMat(p.hatColor, 0.86, 0);
    addBox(hairGroup, hW + 0.045, 0.15, hD + 0.045, matHat, 0, hH + 0.02, 0.0);
    addBox(hairGroup, hW - 0.04, 0.042, 0.24, matBill, 0, hH - 0.04, hD * 0.5 + 0.10);
  } else if (p.hat === 'bandana') {
    const matHat = getBlockyCapTexture(p.hatColor, 'bandana', p.hatAccent);
    addBox(hairGroup, hW + 0.04, 0.10, hD + 0.04, matHat, 0, 0.44, 0.01);
    addBox(hairGroup, 0.12, 0.10, 0.12, matHat, 0, 0.42, -0.28);
  }

  // BLOCKY OJOL HELMET (hidden by default, shown automatically when riding BeAT Drag!)
  const helmetGroup = new THREE.Group();
  helmetGroup.name = 'OjolHelmetBlocky';
  helmetGroup.visible = false;
  const matHelmet = getBlockyHelmetTexture(p.helmetColor);
  const matVisor  = _makeBlockyMat(0x161d18, 0.25, 0.32);
  const matStripe = _makeBlockyMat(0xf4f7f2, 0.82, 0);
  addBox(helmetGroup, hW + 0.09, 0.34, hD + 0.09, matHelmet, 0, hH - 0.08, 0.005);
  addBox(helmetGroup, hW + 0.04, 0.09, hD + 0.04, matHelmet, 0, hH + 0.10, 0.005);
  addBox(helmetGroup, 0.085, 0.11, hD + 0.06, matStripe, 0, hH + 0.095, 0.005);
  addBox(helmetGroup, hW + 0.05, 0.15, 0.06, matVisor, 0, 0.29, hD * 0.5 + 0.042);
  head.add(helmetGroup);

  // ARMS (matching Bang-Udin.glb exact shoulder offset ±0.273)
  const makeArm = (side) => {
    const isLeft = side > 0;
    const arm = new THREE.Group();
    arm.name = isLeft ? 'ArmL' : 'ArmR';
    arm.position.set(side * 0.273, 0.431, 0);
    addBox(arm, 0.147, 0.272, 0.175, matSleeve, 0, -0.096, 0);

    const forearm = new THREE.Group();
    forearm.name = isLeft ? 'ForearmL' : 'ForearmR';
    forearm.position.set(0, -0.227, 0);
    addBox(forearm, 0.130, 0.207, 0.148, matSkinRaw, 0, -0.080, 0);

    const hand = new THREE.Group();
    hand.name = isLeft ? 'HandL' : 'HandR';
    hand.position.set(0, -0.186, 0);
    addBox(hand, 0.142, 0.128, 0.160, matHand, 0, -0.036, 0.01);

    // Optional wrench held by Bengkel mechanic (shiny metallic steel!)
    if (!isLeft && p.wrench) {
      const matMetal = _makeBlockyMat(0xbec6ce, 0.30, 0.78);
      addBox(hand, 0.035, 0.035, 0.32, matMetal, 0, -0.04, 0.16);
      addBox(hand, 0.095, 0.04, 0.065, matMetal, 0, -0.04, 0.32);
    }

    forearm.add(hand);
    arm.add(forearm);
    spine.add(arm);
    return { arm, forearm, hand };
  };
  const armR = makeArm(-1); // Bang-Udin: ArmR is -X
  const armL = makeArm(1);  // Bang-Udin: ArmL is +X

  // LEGS (matching Bang-Udin.glb exact hip offset ±0.105, foot min.y = 0.000)
  const makeLeg = (side) => {
    const isLeft = side > 0;
    const thigh = new THREE.Group();
    thigh.name = isLeft ? 'ThighL' : 'ThighR';
    thigh.position.set(side * 0.105, 0.0, 0);
    addBox(thigh, 0.186, 0.305, 0.220, matThigh, 0, -0.135, 0);

    const shin = new THREE.Group();
    shin.name = isLeft ? 'ShinL' : 'ShinR';
    shin.position.set(0, -0.270, 0);
    addBox(shin, 0.138, 0.268, 0.156, matShin, 0, -0.122, 0);

    const foot = new THREE.Group();
    foot.name = isLeft ? 'FootL' : 'FootR';
    foot.position.set(0, -0.263, 0);
    // Shoe bottom rests at exactly -0.070 local -> 0.603 - 0.270 - 0.263 - 0.070 = 0.000!
    addBox(foot, 0.180, 0.098, 0.285, matShoe, 0, -0.021, 0.038);

    shin.add(foot);
    thigh.add(shin);
    hips.add(thigh);
    return { thigh, shin, foot };
  };
  const legR = makeLeg(-1); // Bang-Udin: ThighR is -X
  const legL = makeLeg(1);  // Bang-Udin: ThighL is +X

  if (p.scale !== 1.0) root.scale.setScalar(p.scale);

  root.userData = {
    hips, spine, head,
    armL: armL.arm, forearmL: armL.forearm, handL: armL.hand,
    armR: armR.arm, forearmR: armR.forearm, handR: armR.hand,
    thighL: legL.thigh, shinL: legL.shin, footL: legL.foot,
    thighR: legR.thigh, shinR: legR.shin, footR: legR.foot,
    // Aliases untuk kompatibilitas loop vendor
    legL: legL.thigh, legR: legR.thigh,
    hairGroup, helmetGroup,
    baseHipsY: 0.603,
    usesBlockyTextures: true
  };
  return root;
}

function _makeSimpleNpcFigure(shirtHex, pantsHex, hatHex = null) {
  return buildBlockyNPC({
    name: 'SimpleBlocky',
    shirt: shirtHex,
    pants: pantsHex,
    hat: hatHex !== null ? 'cap' : null,
    hatColor: hatHex !== null ? hatHex : 0x22201e
  });
}

// Build the High-Craft 100-meter Indonesian Neighborhood Street
// v17.0: 3D Street World builder removed (outdoor gameplay uses 2D Street World).


export {
  buildBlockyNPC,
  _makeSimpleNpcFigure,
  getBlockyFaceTexture,
  getBlockyHairTexture,
  getBlockyCapTexture,
  getBlockyHelmetTexture,
  getBlockyTorsoTexture,
  getBlockyLimbTexture,
  getBlockyPantsTexture,
  getBlockyShoeTexture
};
