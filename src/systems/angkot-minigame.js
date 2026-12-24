// ============================================================================
// Module: src/systems/angkot-minigame.js
// Fullscreen Canvas 2D Side-Scrolling Mini-Game: "Narik Angkot 04"
// - Uses real modular sprites (Angkot body + spinning wheels, passing traffic,
//   waiting passenger sprites) & real zone0..3 parallax backgrounds.
// - Authentic Indonesian mechanics: Gas/Rem physics weighted by passengers,
//   Klakson "TIN-TIN!" (beckon riders faster + clear blocking motors),
//   "Kiri, Bang!" drop-off calls, tactical "Ngetem" loop, Clean Stop box,
//   3 passenger archetypes (Pelajar, Karyawan, Ibu Pasar), speed bumps/potholes,
//   natural rain/night effects from WeatherSystem & G.sim.minutes.
// - Clean lifecycle: single RAF cancelled on close/Esc/finish, zero leaked timers,
//   DPR capped <= 1.5 for Android RAM, inZOI glassmorphism (--ig-*) HUD.
// ============================================================================

const ANGKOT_SPEC = {
  w: 500, h: 243,
  rear: { cx: 123.0, cy: 207.0, r: 35.5 },
  front: { cx: 390.0, cy: 207.0, r: 35.5 },
  wheelSize: 76,
  bodyUri: './game-assets/images/img_f2a8edf9ca470b.webp',
  wheelUri: './game-assets/images/img_2ba094741f3e10.webp'
};

const TRAFFIC_SPECS = {
  motor:         { w: 360, h: 313, rear: { cx: 65,    cy: 264,   r: 47   }, front: { cx: 311,   cy: 264,   r: 48   }, wheelSize: 100, isMotor: true, bodyUri: './game-assets/images/img_d0b7b406b385d4.webp', wheelUri: './game-assets/images/img_30d365b73d71f1.webp' },
  drag_beat:     { w: 460, h: 375, rear: { cx: 111,   cy: 351,   r: 67   }, front: { cx: 407,   cy: 351,   r: 67   }, wheelSize: 134, isMotor: true, isDragMoto: true, bodyUri: './game-assets/images/drag_body_beat_drag.webp',  wheelUri: './game-assets/images/drag_wheel_beat_drag.webp?v=7' },
  drag_vario:    { w: 460, h: 325, rear: { cx: 108,   cy: 297,   r: 70   }, front: { cx: 398,   cy: 297,   r: 70   }, wheelSize: 140, isMotor: true, isDragMoto: true, bodyUri: './game-assets/images/drag_body_vario_lady.webp', wheelUri: './game-assets/images/drag_wheel_vario_lady.webp?v=7' },
  drag_satria:   { w: 460, h: 310, rear: { cx: 85,    cy: 272,   r: 67   }, front: { cx: 423,   cy: 273,   r: 67   }, wheelSize: 134, isMotor: true, isDragMoto: true, bodyUri: './game-assets/images/drag_body_satria_fu.webp',  wheelUri: './game-assets/images/drag_wheel_satria_fu.webp?v=7' },
  drag_rxking:   { w: 460, h: 331, rear: { cx: 94,    cy: 293,   r: 73   }, front: { cx: 413,   cy: 296,   r: 73   }, wheelSize: 146, isMotor: true, isDragMoto: true, bodyUri: './game-assets/images/drag_body_rx_king.webp',    wheelUri: './game-assets/images/drag_wheel_rx_king.webp?v=7' },
  drag_mxking:   { w: 460, h: 327, rear: { cx: 90,    cy: 288,   r: 70   }, front: { cx: 415,   cy: 288,   r: 70   }, wheelSize: 140, isMotor: true, isDragMoto: true, bodyUri: './game-assets/images/drag_body_mx_king.webp',    wheelUri: './game-assets/images/drag_wheel_mx_king.webp?v=7' },
  drag_ninjarr:  { w: 460, h: 306, rear: { cx: 71,    cy: 269,   r: 69   }, front: { cx: 415,   cy: 272,   r: 69   }, wheelSize: 138, isMotor: true, isDragMoto: true, bodyUri: './game-assets/images/drag_body_ninja_rr.webp',   wheelUri: './game-assets/images/drag_wheel_ninja_rr.webp?v=7' },
  angkot:        { w: 500, h: 243, rear: { cx: 123.0, cy: 207.0, r: 35.5 }, front: { cx: 390.0, cy: 207.0, r: 35.5 }, wheelSize: 76,  bodyUri: './game-assets/images/img_f2a8edf9ca470b.webp',      wheelUri: './game-assets/images/img_2ba094741f3e10.webp' },
  pikap:         { w: 500, h: 244, rear: { cx: 117.0, cy: 206.0, r: 36.5 }, front: { cx: 389.0, cy: 206.0, r: 36.5 }, wheelSize: 76,  bodyUri: './game-assets/images/img_51ff42144916bb.webp',      wheelUri: './game-assets/images/img_5caae163a74b40.webp' },
  sedan:         { w: 500, h: 160, rear: { cx: 104.0, cy: 124.0, r: 35.0 }, front: { cx: 406.0, cy: 124.0, r: 35.0 }, wheelSize: 74,  bodyUri: './game-assets/images/img_f19d9030443d53.webp',      wheelUri: './game-assets/images/img_9223ff1e448555.webp' },
  avanza:        { w: 520, h: 216, rear: { cx: 102.0, cy: 173.0, r: 42.5 }, front: { cx: 444.0, cy: 172.5, r: 42.5 }, wheelSize: 85,  bodyUri: './game-assets/images/img_f713ce5f5488c7.webp',      wheelUri: './game-assets/images/img_9f7416ebb0258f.webp' },
  brio:          { w: 460, h: 184, rear: { cx: 69.5,  cy: 146.5, r: 37.5 }, front: { cx: 371.5, cy: 146.5, r: 37.5 }, wheelSize: 75,  isShowroomCar: true, bodyUri: './game-assets/images/img_a2a3bd2f33366e.webp', wheelUri: './game-assets/images/img_50266a5dc27cfa.webp' },
  bmw_m4:        { w: 460, h: 147, rear: { cx: 97.8,  cy: 106.5, r: 38.5 }, front: { cx: 381.9, cy: 106.5, r: 38.5 }, wheelSize: 77,  isShowroomCar: true, isSportCar: true, bodyUri: './game-assets/images/img_43dd49e22dde6f.webp', wheelUri: './game-assets/images/img_50266a5dc27cfa.webp' },
  porsche_911:   { w: 460, h: 140, rear: { cx: 100.6, cy: 95.0,  r: 43.0 }, front: { cx: 361.9, cy: 95.0,  r: 43.0 }, wheelSize: 86,  isShowroomCar: true, isSportCar: true, bodyUri: './game-assets/images/img_da210da359ed70.webp', wheelUri: './game-assets/images/img_50266a5dc27cfa.webp' },
  lambo_huracan: { w: 460, h: 133, rear: { cx: 85.5,  cy: 91.5,  r: 39.5 }, front: { cx: 355.9, cy: 91.5,  r: 39.5 }, wheelSize: 79,  isShowroomCar: true, isSportCar: true, bodyUri: './game-assets/images/img_2fd25fca48e8cd.webp', wheelUri: './game-assets/images/img_50266a5dc27cfa.webp' }
};

const OPP_TRAFFIC_POOL = [
  'motor', 'drag_beat', 'drag_vario', 'drag_satria', 'drag_rxking', 'drag_mxking', 'drag_ninjarr',
  'angkot', 'pikap', 'sedan', 'avanza', 'brio', 'brio', 'bmw_m4', 'porsche_911', 'lambo_huracan'
];

const BLOCKING_MOTO_KINDS = [
  'motor', 'drag_beat', 'drag_vario', 'drag_satria', 'drag_rxking', 'drag_mxking', 'drag_ninjarr'
];

// Single ultra-wide seamlessly-looping Indonesian street panorama (2740x720, curb @ 0.769..0.794)
const ANGKOT_STRIP_URIS = [
  './game-assets/images/angkot_seamless_pano.webp'
];

const PASSENGER_SPRITE_URIS = {
  pelajar: './game-assets/images/angkot_pax_pelajar.webp',
  karyawan: './game-assets/images/angkot_pax_karyawan.webp',
  ibu: './game-assets/images/angkot_pax_ibu.webp'
};

const PASSENGER_TYPES = {
  pelajar: {
    key: 'pelajar',
    label: 'Pelajar',
    fare: 4500,
    tipMax: 1500,
    weight: 1,
    patienceRate: 0.72,
    bumpHate: 0.65,
    color: '#38bdf8',
    bgTint: 'rgba(56,189,248,0.22)',
    spriteKey: 'npcWargaIdle'
  },
  karyawan: {
    key: 'karyawan',
    label: 'Karyawan',
    fare: 7500,
    tipMax: 4000,
    weight: 1.2,
    patienceRate: 1.38,
    bumpHate: 1.0,
    color: '#a78bfa',
    bgTint: 'rgba(167,139,250,0.22)',
    spriteKey: 'npcKaryawanIdle'
  },
  ibu: {
    key: 'ibu',
    label: 'Ibu Pasar',
    fare: 9500,
    tipMax: 3500,
    weight: 2.0,
    patienceRate: 0.92,
    bumpHate: 1.65,
    color: '#fbbf24',
    bgTint: 'rgba(251,191,36,0.22)',
    spriteKey: 'npcWargaIdle'
  }
};

const MAX_SEATS = 6;
const FULL_LOAD_BONUS = 15000;
const CLEAN_STOP_BONUS = 3500;
const STOP_BOX_HALF = 115; // world px half-width for Clean Stop
const STOP_STOP_SPEED = 42; // max speed considered stopped
const HORN_COOLDOWN = 1.15; // seconds
const MAX_SPEED_BASE = 470; // world px/s

function fmtRp(n) {
  return 'Rp ' + Math.max(0, Math.round(Number(n) || 0)).toLocaleString('id-ID');
}

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

function pickType(bias) {
  const r = Math.random();
  if (bias === 'pasar') {
    if (r < 0.45) return 'ibu';
    if (r < 0.78) return 'pelajar';
    return 'karyawan';
  }
  if (bias === 'kota') {
    if (r < 0.48) return 'karyawan';
    if (r < 0.78) return 'pelajar';
    return 'ibu';
  }
  if (r < 0.42) return 'pelajar';
  if (r < 0.74) return 'karyawan';
  return 'ibu';
}

const STOP_NAMES_BY_ROUTE = {
  short: ['Pangkalan Pasar', 'Simpang Warung', 'Pertigaan Bakso', 'Gang Kos Melati'],
  mid: ['Pangkalan Pasar', 'Minimarket 24J', 'Klinik Melati', 'Bengkel Jaya', 'Jalan Raya Melati'],
  long: ['Pangkalan Pasar', 'Bank Melati', 'Kopdes Melati', 'Polsek Melati', 'Showroom Jaya', 'Terminal Kota']
};

export function buildAngkotCourse(route) {
  const names = STOP_NAMES_BY_ROUTE[route.id] || STOP_NAMES_BY_ROUTE.short;
  const count = names.length;
  const segLen = route.id === 'short' ? 1480 : (route.id === 'mid' ? 1640 : 1760);
  const stops = [];
  const hazards = [];
  const motors = [];

  for (let i = 0; i < count; i++) {
    const x = i === 0 ? 460 : 460 + i * segLen + (i % 2 === 1 ? 90 : -60);
    const isFirst = i === 0;
    const isLast = i === count - 1;
    const waiting = [];
    if (!isLast) {
      const waitCount = isFirst ? 3 : (2 + Math.floor(Math.random() * 3));
      const bias = (i === 0 || names[i].includes('Pasar')) ? 'pasar' : (names[i].includes('Terminal') || names[i].includes('Bank') || names[i].includes('Polsek') ? 'kota' : 'mix');
      for (let w = 0; w < waitCount; w++) {
        const typeKey = pickType(bias);
        const minDest = i + 1;
        const maxDest = count - 1;
        const destIdx = minDest + Math.floor(Math.random() * (Math.max(0, maxDest - minDest) + 1));
        waiting.push({
          typeKey,
          destIdx,
          hesitant: Math.random() < 0.45,
          offsetX: 26 + (w - (waitCount - 1) / 2) * 60,
          wavePhase: Math.random() * Math.PI * 2,
          boarded: false
        });
      }
    }
    stops.push({
      idx: i,
      name: names[i],
      x,
      zoneIdx: (3 - i) >= 0 ? (3 - i) : (i % 4),
      isFirst,
      isLast,
      isNgetem: !isLast && (isFirst || i === Math.floor(count / 2)),
      waiting,
      cleanScored: false,
      visited: false
    });

    // Place hazards (polisi tidur / lubang) & lane-blocking slow motorbikes between stops
    if (!isLast) {
      const nextX = 460 + (i + 1) * segLen;
      const midA = x + segLen * 0.34;
      const midB = x + segLen * 0.68;
      hazards.push({
        x: midA,
        kind: i % 2 === 0 ? 'bump' : 'pothole',
        hit: false,
        smooth: false
      });
      if (route.id !== 'short' || i >= 1) {
        hazards.push({
          x: midB,
          kind: i % 2 === 0 ? 'pothole' : 'bump',
          hit: false,
          smooth: false
        });
      }
      if (Math.random() < (route.id === 'long' ? 0.9 : 0.72)) {
        motors.push({
          kind: BLOCKING_MOTO_KINDS[Math.floor(Math.random() * BLOCKING_MOTO_KINDS.length)],
          x: x + segLen * (0.48 + Math.random() * 0.14),
          speed: 95 + Math.random() * 55,
          laneShift: 0, // 0 = blocking, 1 = moved aside
          clearing: false,
          cleared: false,
          bonked: false,
          wheelAngle: 0
        });
      }
      void nextX;
    }
  }

  return {
    stops,
    hazards,
    motors,
    totalLength: stops[stops.length - 1].x + 280,
    timeLimit: route.id === 'short' ? 58 : (route.id === 'mid' ? 78 : 102)
  };
}

export function createAngkotMinigame(G, hooks = {}) {
  const sprites = {
    ready: false,
    angkotBody: null,
    angkotWheel: null,
    traffic: {},
    strips: [],
    pax: {}
  };

  let hostEl = null;
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastTs = 0;
  let state = null;
  let audioEngine = null;
  let keyHeld = { gas: false, brake: false };
  let touchHeld = { gas: false, brake: false };

  function loadImg(src) {
    const img = new Image();
    img.src = src;
    return img;
  }

  function ensureSprites() {
    if (sprites.ready) return;
    sprites.ready = true;
    sprites.angkotBody = loadImg(ANGKOT_SPEC.bodyUri);
    sprites.angkotWheel = loadImg(ANGKOT_SPEC.wheelUri);
    Object.keys(TRAFFIC_SPECS).forEach((k) => {
      sprites.traffic[k] = {
        body: loadImg(TRAFFIC_SPECS[k].bodyUri),
        wheel: loadImg(TRAFFIC_SPECS[k].wheelUri)
      };
    });
    sprites.strips = ANGKOT_STRIP_URIS.map((u) => loadImg(u));
    Object.keys(PASSENGER_SPRITE_URIS).forEach((k) => {
      sprites.pax[k] = loadImg(PASSENGER_SPRITE_URIS[k]);
    });
  }

  function getStripBg(idx) {
    const im = sprites.strips[idx] || sprites.strips[0];
    if (im && im.complete && im.naturalWidth) return im;
    if (typeof G.getZoneBgImage === 'function') {
      const pre = G.getZoneBgImage(3) || G.getZoneBgImage(0);
      if (pre && pre.complete && pre.naturalWidth) return pre;
    }
    return null;
  }

  function getWeatherKind() {
    const wx = window.WeatherSystem && window.WeatherSystem.state && window.WeatherSystem.state.kind;
    return wx === 'hujan' ? 'hujan' : (wx === 'gerimis' ? 'gerimis' : 'cerah');
  }

  function isNightTime() {
    const m = Number(G.sim && G.sim.minutes) || 480;
    return m >= 1095 || m < 345;
  }

  // ---- Web Audio Synth (Horn TIN-TIN!, Engine, Coin, Thud) ----
  function getCtx() {
    const ac = G.audioCtx || (typeof G.getAudioCtx === 'function' ? G.getAudioCtx() : null);
    if (!ac) return null;
    if (ac.state === 'suspended') { ac.resume().catch(() => {}); }
    return ac;
  }

  function startEngineAudio() {
    stopEngineAudio();
    if (G.sfx && typeof G.sfx.startLoop === 'function') {
      G.sfx.startLoop('angkot_engine', 'vehicle.idle', { rate: 0.78, vol: 0.52, fadeMs: 180, isStillWanted: () => isRunning() });
      audioEngine = { sfxLoop: true };
      return;
    }
    const ac = getCtx();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const filter = ac.createBiquadFilter();
      const gain = ac.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 46;
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      gain.gain.value = 0.0001;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      osc.start();
      audioEngine = { osc, filter, gain, ac };
    } catch (_) {
      audioEngine = null;
    }
  }

  function updateEngineAudio(speedNorm, braking) {
    if (audioEngine && audioEngine.sfxLoop && G.sfx && typeof G.sfx.setLoopParams === 'function') {
      const spd = Math.min(1, Math.abs(speedNorm));
      G.sfx.startLoop('angkot_engine', 'vehicle.idle', { rate: 0.76 + spd * 0.86, vol: braking && spd > 0.15 ? 0.65 : (0.50 + spd * 0.72), fadeMs: 120, isStillWanted: () => isRunning() });
      G.sfx.setLoopParams('angkot_engine', { rate: 0.76 + spd * 0.86, vol: braking && spd > 0.15 ? 0.65 : (0.50 + spd * 0.72) });
      return;
    }
    if (!audioEngine || !audioEngine.ac) return;
    const now = audioEngine.ac.currentTime;
    const targetFreq = 44 + Math.abs(speedNorm) * 68;
    const targetGain = braking && Math.abs(speedNorm) > 0.15 ? 0.022 : (0.011 + Math.abs(speedNorm) * 0.022);
    try {
      audioEngine.osc.frequency.setTargetAtTime(targetFreq, now, 0.06);
      audioEngine.gain.gain.setTargetAtTime(targetGain, now, 0.08);
      audioEngine.filter.frequency.setTargetAtTime(160 + Math.abs(speedNorm) * 320, now, 0.06);
    } catch (_) {}
  }

  function stopEngineAudio() {
    if (G.sfx && typeof G.sfx.stopLoop === 'function') G.sfx.stopLoop('angkot_engine', 160);
    if (!audioEngine) return;
    if (audioEngine.sfxLoop) { audioEngine = null; return; }
    try {
      audioEngine.gain.gain.value = 0.0001;
      audioEngine.osc.stop();
      audioEngine.osc.disconnect();
      audioEngine.filter.disconnect();
      audioEngine.gain.disconnect();
    } catch (_) {}
    audioEngine = null;
  }

  function playHornTinTin() {
    const ac = getCtx();
    if (!ac) { G.playTone && G.playTone(440, 0.14, 'square', 0.06); return; }
    const now = ac.currentTime;
    // Double authentic Indonesian angkot horn: "TIN! TIN!"
    [0, 0.15].forEach((offset, idx) => {
      const dur = idx === 0 ? 0.11 : 0.17;
      [392, 494].forEach((freq) => {
        const osc = ac.createOscillator();
        const bp = ac.createBiquadFilter();
        const g = ac.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + offset);
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(860, now + offset);
        bp.Q.setValueAtTime(1.4, now + offset);
        g.gain.setValueAtTime(0.0001, now + offset);
        g.gain.linearRampToValueAtTime(0.065, now + offset + 0.015);
        g.gain.setValueAtTime(0.055, now + offset + dur - 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
        osc.connect(bp);
        bp.connect(g);
        g.connect(ac.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.01);
      });
    });
  }

  function playThud() {
    if (G.sfx && typeof G.sfx.play === 'function') {
      G.sfx.play('combat.punch_heavy', { vol: 0.85 });
      return;
    }
    G.playTone && G.playTone(95, 0.18, 'triangle', 0.12);
    setTimeout(() => G.playTone && G.playTone(62, 0.14, 'sawtooth', 0.05), 40);
  }

  function playCoin(big = false) {
    if (G.sfx && typeof G.sfx.play === 'function') {
      G.sfx.play('money.coins', { vol: big ? 1.0 : 0.78, rate: big ? 1.12 : 1.0 });
      return;
    }
    G.playTone && G.playTone(big ? 880 : 740, 0.07, 'triangle', 0.06);
    setTimeout(() => G.playTone && G.playTone(big ? 1175 : 988, 0.1, 'triangle', 0.05), 65);
  }

  function playCleanStop() {
    if (G.sfx && typeof G.sfx.play === 'function') {
      G.sfx.play('ui.confirm_bright', { vol: 0.85 });
      return;
    }
    G.playTone && G.playTone(587, 0.07, 'triangle', 0.06);
    setTimeout(() => G.playTone && G.playTone(880, 0.11, 'triangle', 0.06), 70);
  }

  function playFullFanfare() {
    if (G.sfx && typeof G.sfx.play === 'function') {
      G.sfx.play('alert.victory', { vol: 0.9 });
      return;
    }
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => G.playTone && G.playTone(f, 0.11, 'triangle', 0.06), i * 75);
    });
  }

  function playKiriCall() {
    G.playTone && G.playTone(640, 0.06, 'sine', 0.05);
    setTimeout(() => G.playTone && G.playTone(800, 0.09, 'sine', 0.045), 65);
  }

  // ---- CSS & DOM ----
  function injectStyles() {
    if (document.getElementById('angkot-mg-styles')) return;
    const style = document.createElement('style');
    style.id = 'angkot-mg-styles';
    style.textContent = `
      #angkot-mg-root {
        position: absolute; inset: 0; z-index: 45;
        display: none; overflow: hidden;
        background: var(--ig-backdrop, rgba(16, 18, 22, 0.65));
        user-select: none; -webkit-user-select: none; touch-action: none;
        font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
      }
      #angkot-mg-root.open { display: block; }
      #angkot-mg-canvas { display: block; width: 100%; height: 100%; }

      .ak-hud-top {
        position: absolute; left: 0; right: 0; top: max(12px, env(safe-area-inset-top, 12px));
        padding: 0 max(16px, env(safe-area-inset-right, 16px)) 0 max(16px, env(safe-area-inset-left, 16px));
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        pointer-events: none; z-index: 4;
      }
      .ak-glass {
        pointer-events: auto;
        background: rgba(20, 23, 28, 0.58);
        backdrop-filter: blur(22px) saturate(1.45); -webkit-backdrop-filter: blur(22px) saturate(1.45);
        border: 1px solid rgba(255,255,255,0.16);
        box-shadow: 0 10px 28px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.08);
        color: #f8fafc;
        border-radius: 999px;
      }
      .ak-card-glass {
        pointer-events: auto;
        background: rgba(20, 23, 28, 0.62);
        backdrop-filter: blur(24px) saturate(1.45); -webkit-backdrop-filter: blur(24px) saturate(1.45);
        border: 1px solid rgba(255,255,255,0.16);
        box-shadow: 0 14px 36px rgba(0,0,0,0.34), inset 0 1px 0 rgba(255,255,255,0.08);
        color: #f8fafc;
        border-radius: 22px;
      }
      .ak-sep { width: 1px; height: 18px; background: rgba(255,255,255,0.14); flex: none; }
      .ak-left-group { display: flex; align-items: center; gap: 8px; min-width: 0; }
      .ak-route-pill { padding: 8px 15px; display: flex; align-items: center; gap: 11px; }
      .ak-route-title { font-size: 11.5px; font-weight: 700; letter-spacing: 0.15px; white-space: nowrap; color: rgba(255,255,255,0.95); }
      .ak-wx-tag {
        font-size: 9.5px; font-weight: 700; padding: 2px 8px; border-radius: 999px;
        background: rgba(125,211,252,0.16); border: 1px solid rgba(125,211,252,0.34); color: #bae6fd; white-space: nowrap;
      }
      .ak-track-wrap {
        position: relative; width: min(190px, 24vw); height: 5px;
        border-radius: 999px; background: rgba(255,255,255,0.14);
      }
      .ak-track-fill {
        position: absolute; left: 0; top: 0; bottom: 0; border-radius: 999px;
        background: linear-gradient(90deg, #4ade80, #fde68a);
      }
      .ak-stop-dot {
        position: absolute; top: 50%; width: 6px; height: 6px; border-radius: 50%;
        transform: translate(-50%, -50%); background: rgba(255,255,255,0.5);
      }
      .ak-stop-dot.done { background: #4ade80; }
      .ak-stop-dot.target { background: #fbbf24; width: 9px; height: 9px; box-shadow: 0 0 8px rgba(251,191,36,0.9); }

      .ak-seats-inline { display: inline-flex; align-items: center; gap: 6px; }
      .ak-seat-pip {
        width: 8px; height: 8px; border-radius: 50%;
        border: 1px solid rgba(255,255,255,0.28); background: rgba(255,255,255,0.08);
        transition: transform 0.16s ease, background 0.16s ease;
      }
      .ak-seat-pip.filled { transform: scale(1.18); border-color: rgba(255,255,255,0.85); box-shadow: 0 0 6px rgba(255,255,255,0.35); }

      .ak-right-group { display: flex; align-items: center; gap: 8px; }
      .ak-metrics { padding: 7px 14px; display: flex; align-items: center; gap: 12px; font-variant-numeric: tabular-nums; }
      .ak-metric { display: flex; align-items: baseline; gap: 5px; line-height: 1; }
      .ak-metric small { font-size: 9.5px; font-weight: 600; color: rgba(255,255,255,0.62); }
      .ak-metric strong { font-size: 12.5px; font-weight: 800; letter-spacing: -0.2px; }
      .ak-close-btn {
        width: 36px; height: 36px; border-radius: 999px; cursor: pointer;
        color: rgba(255,255,255,0.9); font-size: 14px; font-weight: 700; outline: none;
        display: flex; align-items: center; justify-content: center;
      }
      .ak-close-btn:hover { background: rgba(255,255,255,0.14); }
      .ak-close-btn:focus { outline: none; }
      .ak-close-btn:active { transform: scale(0.93); }

      /* Sleek center status pill */
      .ak-banner {
        position: absolute; left: 50%; top: 15%; transform: translateX(-50%) translateY(-4px) scale(0.96);
        pointer-events: none; z-index: 5; opacity: 0;
        padding: 7px 18px; border-radius: 999px; font-size: 12px; font-weight: 800;
        letter-spacing: 0.3px; color: #f8fafc;
        background: rgba(16, 185, 129, 0.72); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
        border: 1px solid rgba(255,255,255,0.28);
        box-shadow: 0 10px 24px rgba(0,0,0,0.26);
        transition: opacity 0.16s ease, transform 0.16s ease;
      }
      .ak-banner.show { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
      .ak-banner.warn { background: rgba(239, 68, 68, 0.78); }
      .ak-banner.gold { background: rgba(245, 158, 11, 0.88); color: #1c1917; }

      /* Bottom-center inZOI Digital RPM Cockpit */
      .ak-cockpit {
        position: absolute; left: 50%; bottom: max(14px, env(safe-area-inset-bottom, 14px));
        transform: translateX(-50%); z-index: 6; pointer-events: none;
        display: flex; flex-direction: column; align-items: center; gap: 7px;
      }
      .ak-ngetem-chip {
        padding: 5px 13px; border-radius: 999px; font-size: 10.5px; font-weight: 700;
        display: none; align-items: center; gap: 6px; white-space: nowrap;
      }
      .ak-ngetem-chip.show { display: inline-flex; }
      .ak-rpm-pod {
        width: 112px; height: 96px; padding: 6px; position: relative;
        display: flex; align-items: center; justify-content: center;
        border-radius: 999px;
      }
      .ak-rpm-svg { width: 100px; height: 100px; overflow: visible; }
      .ak-rpm-center {
        position: absolute; inset: 0; display: flex; flex-direction: column;
        align-items: center; justify-content: center; padding-top: 6px;
        font-variant-numeric: tabular-nums;
      }
      .ak-spd-big { font-size: 24px; font-weight: 800; line-height: 0.95; letter-spacing: -0.6px; }
      .ak-spd-unit { font-size: 8.5px; font-weight: 700; color: rgba(255,255,255,0.58); letter-spacing: 0.6px; margin-top: 2px; }
      .ak-gear-pill {
        margin-top: 5px; font-size: 9px; font-weight: 800; padding: 1px 7px; border-radius: 999px;
        background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.22); color: #f8fafc;
      }

      /* Minimalist inZOI frosted glass pedals */
      .ak-controls {
        position: absolute; left: 0; right: 0; bottom: max(16px, env(safe-area-inset-bottom, 16px));
        padding: 0 max(18px, env(safe-area-inset-right, 18px)) 0 max(18px, env(safe-area-inset-left, 18px));
        display: flex; align-items: flex-end; justify-content: space-between;
        pointer-events: none; z-index: 6;
      }
      .ak-ctrl-right { display: flex; align-items: center; gap: 10px; }
      .ak-pedal {
        pointer-events: auto; border: 1px solid rgba(255,255,255,0.22);
        background: rgba(20, 23, 28, 0.56);
        backdrop-filter: blur(22px) saturate(1.45); -webkit-backdrop-filter: blur(22px) saturate(1.45);
        box-shadow: 0 10px 26px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.12);
        border-radius: 999px; color: #f8fafc; font-weight: 800; cursor: pointer;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px;
        outline: none; transition: transform 0.08s ease, background 0.12s ease, border-color 0.12s ease;
      }
      .ak-pedal:focus { outline: none; }
      .ak-pedal.pressed, .ak-pedal:active { transform: scale(0.93); }
      .ak-pedal-brake { width: 92px; height: 58px; }
      .ak-pedal-brake.pressed, .ak-pedal-brake:active { background: rgba(239,68,68,0.42); border-color: rgba(248,113,113,0.75); }
      .ak-pedal-horn { width: 58px; height: 58px; color: #fde68a; border-color: rgba(253,230,138,0.32); }
      .ak-pedal-horn.pressed, .ak-pedal-horn:active { background: rgba(245,158,11,0.42); border-color: rgba(251,191,36,0.8); }
      .ak-pedal-horn.cooldown { opacity: 0.45; }
      .ak-pedal-gas { width: 108px; height: 62px; border-color: rgba(74,222,128,0.38); }
      .ak-pedal-gas.pressed, .ak-pedal-gas:active { background: rgba(16,185,129,0.42); border-color: rgba(74,222,128,0.85); }
      .ak-pedal-lbl { font-size: 11.5px; letter-spacing: 0.4px; }
      .ak-pedal-sub { font-size: 8.5px; opacity: 0.58; font-weight: 600; }

      /* Summary Sheet */
      .ak-summary-wrap {
        position: absolute; inset: 0; z-index: 12; display: none;
        align-items: center; justify-content: center; padding: 16px;
        background: rgba(12, 14, 18, 0.52);
        backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
      }
      .ak-summary-wrap.open { display: flex; }
      .ak-summary-card {
        width: min(396px, 94vw); padding: 20px 22px; border-radius: 22px;
      }
      .ak-sum-head { font-size: 17px; font-weight: 800; text-align: center; margin-bottom: 2px; }
      .ak-sum-sub { font-size: 11px; color: rgba(255,255,255,0.7); text-align: center; margin-bottom: 12px; }
      .ak-sum-row {
        display: flex; justify-content: space-between; font-size: 12px;
        padding: 5px 0; border-bottom: 1px solid rgba(255,255,255,0.08);
      }
      .ak-sum-total {
        display: flex; justify-content: space-between; align-items: center;
        padding: 10px 12px; margin-top: 10px; border-radius: 12px;
        background: rgba(52,211,153,0.16); border: 1px solid rgba(52,211,153,0.42);
      }
      .ak-sum-btns { display: flex; gap: 8px; margin-top: 12px; }
      .ak-sum-btn {
        flex: 1; padding: 10px 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.22);
        background: rgba(255,255,255,0.1); color: #fff; font-weight: 800; font-size: 12.5px; cursor: pointer;
      }
      .ak-sum-btn.primary {
        background: linear-gradient(180deg, #34d399, #059669); border-color: rgba(255,255,255,0.35); color: #052e16;
      }
      .ak-sum-btn:active { transform: scale(0.96); }

      @media (max-width: 760px) {
        .ak-route-pill { padding: 6px 11px; gap: 7px; }
        .ak-track-wrap { width: 88px; }
        .ak-pedal-brake { width: 78px; height: 50px; }
        .ak-pedal-horn { width: 50px; height: 50px; }
        .ak-pedal-gas { width: 92px; height: 54px; }
        .ak-rpm-pod { width: 90px; height: 82px; }
        .ak-rpm-svg { width: 82px; height: 82px; }
        .ak-spd-big { font-size: 19px; }
        .ak-metrics { gap: 8px; padding: 6px 10px; }
        .ak-metric strong { font-size: 11px; }
      }
    `;
    document.head.appendChild(style);
  }

  function ensureHost(parentEl) {
    injectStyles();
    if (hostEl && hostEl.parentElement === parentEl) return hostEl;
    if (hostEl) hostEl.remove();
    hostEl = document.createElement('div');
    hostEl.id = 'angkot-mg-root';
    hostEl.innerHTML = `
      <canvas id="angkot-mg-canvas"></canvas>
      <div class="ak-hud-top">
        <div class="ak-left-group">
          <div class="ak-glass ak-route-pill">
            <span class="ak-route-title" id="ak-route-title">ANGKOT 04</span>
            <span class="ak-wx-tag" id="ak-wx-tag" style="display:none"></span>
            <span class="ak-sep"></span>
            <div class="ak-track-wrap" id="ak-track-wrap"><div class="ak-track-fill" id="ak-track-fill" style="width:0%"></div></div>
            <span class="ak-sep"></span>
            <div class="ak-seats-inline">
              <span id="ak-seat-pips" style="display:inline-flex;gap:4px;"></span>
              <span style="font-size:10.5px;font-weight:700;color:rgba(255,255,255,0.78);font-variant-numeric:tabular-nums;" id="ak-seat-txt">0/6</span>
            </div>
          </div>
        </div>
        <div class="ak-right-group">
          <div class="ak-glass ak-metrics">
            <div class="ak-metric"><small>Waktu</small><strong id="ak-time-val">60s</strong></div>
            <span class="ak-sep"></span>
            <div class="ak-metric"><small>Setoran</small><strong id="ak-cash-val" style="color:#4ade80;">Rp 0</strong></div>
          </div>
          <button type="button" class="ak-glass ak-close-btn" id="ak-btn-exit" title="Batal (Esc)" aria-label="Keluar">✕</button>
        </div>
      </div>

      <div class="ak-banner" id="ak-banner"></div>

      <div class="ak-cockpit">
        <div class="ak-glass ak-ngetem-chip" id="ak-ngetem-chip"></div>
        <div class="ak-glass ak-rpm-pod" aria-label="Speedometer & RPM">
          <svg class="ak-rpm-svg" viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="7" stroke-linecap="round"
              stroke-dasharray="192.69 289.03" transform="rotate(150 60 60)"/>
            <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(248,113,113,0.45)" stroke-width="7" stroke-linecap="round"
              stroke-dasharray="28 289.03" stroke-dashoffset="-164.69" transform="rotate(150 60 60)"/>
            <circle id="ak-rpm-arc" cx="60" cy="60" r="46" fill="none" stroke="#4ade80" stroke-width="7" stroke-linecap="round"
              stroke-dasharray="12 289.03" transform="rotate(150 60 60)" style="transition:stroke-dasharray 0.08s linear, stroke 0.15s ease;filter:drop-shadow(0 0 5px rgba(74,222,128,0.55));"/>
          </svg>
          <div class="ak-rpm-center">
            <span class="ak-spd-big" id="ak-speed-val">0</span>
            <span class="ak-spd-unit">KM/J</span>
            <span class="ak-gear-pill" id="ak-gear-val">N</span>
          </div>
        </div>
      </div>

      <div class="ak-controls" id="ak-controls">
        <button type="button" class="ak-pedal ak-pedal-brake" id="ak-btn-brake" aria-label="Rem atau Mundur">
          <span class="ak-pedal-lbl">REM</span>
          <span class="ak-pedal-sub">A / ←</span>
        </button>
        <div class="ak-ctrl-right">
          <button type="button" class="ak-pedal ak-pedal-horn" id="ak-btn-horn" aria-label="Klakson TIN">
            <span class="ak-pedal-lbl" style="font-size:11px;">TIN!</span>
            <span class="ak-pedal-sub">Spasi</span>
          </button>
          <button type="button" class="ak-pedal ak-pedal-gas" id="ak-btn-gas" aria-label="Gas">
            <span class="ak-pedal-lbl">GAS</span>
            <span class="ak-pedal-sub">D / →</span>
          </button>
        </div>
      </div>

      <div class="ak-summary-wrap" id="ak-summary">
        <div class="ak-card-glass ak-summary-card" id="ak-summary-card"></div>
      </div>
    `;
    parentEl.appendChild(hostEl);
    canvas = hostEl.querySelector('#angkot-mg-canvas');
    ctx = canvas.getContext('2d');
    bindControls();
    return hostEl;
  }

  function bindHold(btn, field) {
    if (!btn) return;
    const on = (e) => {
      if (e.cancelable) e.preventDefault();
      touchHeld[field] = true;
      btn.classList.add('pressed');
    };
    const off = () => {
      touchHeld[field] = false;
      btn.classList.remove('pressed');
    };
    btn.addEventListener('pointerdown', on);
    btn.addEventListener('pointerup', off);
    btn.addEventListener('pointercancel', off);
    btn.addEventListener('pointerleave', off);
  }

  function bindControls() {
    bindHold(hostEl.querySelector('#ak-btn-gas'), 'gas');
    bindHold(hostEl.querySelector('#ak-btn-brake'), 'brake');
    const hornBtn = hostEl.querySelector('#ak-btn-horn');
    hornBtn.addEventListener('pointerdown', (e) => {
      if (e.cancelable) e.preventDefault();
      triggerHorn();
      hornBtn.blur();
    });
    const exitBtn = hostEl.querySelector('#ak-btn-exit');
    exitBtn.addEventListener('click', () => {
      exitBtn.blur();
      cancelRun();
    });
    const sumWrap = hostEl.querySelector('#ak-summary');
    sumWrap.addEventListener('click', (e) => {
      if (e.target.closest('#ak-sum-again')) {
        const route = state && state.route;
        stop();
        if (route && typeof hooks.onRestart === 'function') hooks.onRestart(route);
        else if (route) start(route, hostEl.parentElement);
        return;
      }
      if (e.target.closest('#ak-sum-done')) {
        stop();
        if (typeof hooks.onClose === 'function') hooks.onClose();
      }
    });
  }

  function onKeyDown(e) {
    if (!state) return;
    if (state.finished) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        stop();
        if (typeof hooks.onClose === 'function') hooks.onClose();
      }
      return;
    }
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
      keyHeld.gas = true;
      e.preventDefault();
    } else if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
      keyHeld.brake = true;
      e.preventDefault();
    } else if (e.key === ' ' || e.key === 'h' || e.key === 'H') {
      e.preventDefault();
      if (!e.repeat) triggerHorn();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      cancelRun();
    }
  }

  function onKeyUp(e) {
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') keyHeld.gas = false;
    else if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') keyHeld.brake = false;
  }

  function showBanner(text, kind = 'ok', dur = 1.15) {
    if (!state) return;
    state.banner = { text, kind, timer: dur };
    const el = hostEl && hostEl.querySelector('#ak-banner');
    if (el) {
      el.textContent = text;
      el.className = `ak-banner show${kind === 'warn' ? ' warn' : (kind === 'gold' ? ' gold' : '')}`;
    }
  }

  function spawnFloat(x, y, text, color = '#4ade80') {
    if (!state) return;
    state.floats.push({ x, y, text, color, life: 1.15, maxLife: 1.15 });
  }

  function spawnDust(x, y, count = 4, color = 'rgba(226,232,240,0.65)') {
    if (!state) return;
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x, y,
        vx: -40 - Math.random() * 80,
        vy: -12 - Math.random() * 28,
        r: 4 + Math.random() * 6,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7
      });
    }
  }

  function triggerHorn() {
    if (!state || state.finished) return;
    if (state.hornCooldown > 0) return;
    state.hornCooldown = HORN_COOLDOWN;
    state.hornPulse = 0.65;
    playHornTinTin();
    spawnFloat(state.x + 125, -135, 'TIN! TIN!', '#fbbf24');

    // Effect 1: Push any blocking motorbike ahead aside
    let movedMotor = false;
    state.course.motors.forEach((m) => {
      const dist = m.x - state.x;
      if (dist > 60 && dist < 560 && !m.clearing && !m.cleared) {
        m.clearing = true;
        movedMotor = true;
        spawnFloat(m.x, -110, 'Minggir!', '#fde68a');
      }
    });
    if (movedMotor) {
      state.score.hornsHelpful += 1;
    }

    // Effect 2: Speed up boarding / attract hesitant passengers at current stop
    const stop = state.activeStop;
    if (stop && Math.abs(state.speed) <= STOP_STOP_SPEED) {
      let called = false;
      stop.waiting.forEach((w) => {
        if (!w.boarded && w.hesitant) {
          w.hesitant = false;
          called = true;
        }
      });
      if (state.boardTimer > 0.2) state.boardTimer = 0.12;
      if (called) spawnFloat(stop.x, -130, 'Ayo naik!', '#67e8f9');
    }
  }

  function getOnboardWeight() {
    return state.onboard.reduce((s, p) => s + PASSENGER_TYPES[p.typeKey].weight, 0);
  }

  function onWindowBlur() {
    keyHeld.gas = false;
    keyHeld.brake = false;
    touchHeld.gas = false;
    touchHeld.brake = false;
  }

  function resizeCanvas() {
    if (!canvas || !hostEl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(320, hostEl.clientWidth || window.innerWidth);
    const h = Math.max(200, hostEl.clientHeight || window.innerHeight);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.viewW = w;
    state.viewH = h;
  }

  function start(route, parentEl) {
    stop();
    ensureSprites();
    ensureHost(parentEl);
    const course = buildAngkotCourse(route);
    const wx = getWeatherKind();
    keyHeld = { gas: false, brake: false };
    touchHeld = { gas: false, brake: false };

    state = {
      route,
      course,
      wx,
      night: isNightTime(),
      viewW: 1280,
      viewH: 720,
      x: 110,
      camX: 0,
      speed: 0,
      wheelAngle: 0,
      suspY: 0,
      suspV: 0,
      shake: 0,
      timeLeft: course.timeLimit,
      elapsed: 0,
      hornCooldown: 0,
      hornPulse: 0,
      boardTimer: 0.45,
      onboard: [],
      activeStop: null,
      lastKiriStopIdx: -1,
      traffic: [],
      trafficTimer: 0.8,
      particles: [],
      floats: [],
      banner: null,
      fullLoadAwarded: false,
      finished: false,
      score: {
        fares: 0,
        tips: 0,
        cleanStops: 0,
        fullBonus: 0,
        rainBonus: 0,
        penalties: 0,
        dropped: 0,
        leftAngry: 0,
        bumpsHit: 0,
        hornsHelpful: 0
      },
      lastHudSig: ''
    };

    // Build stop dots in progress bar
    const track = hostEl.querySelector('#ak-track-wrap');
    track.innerHTML = '<div class="ak-track-fill" id="ak-track-fill" style="width:0%"></div>' +
      course.stops.map((s, i) => {
        const pct = clamp((s.x / course.totalLength) * 100, 2, 98);
        return `<span class="ak-stop-dot" data-ak-sdot="${i}" style="left:${pct.toFixed(1)}%"></span>`;
      }).join('');
    hostEl.querySelector('#ak-route-title').textContent = route.name;
    const wxTag = hostEl.querySelector('#ak-wx-tag');
    if (wx !== 'cerah') {
      wxTag.style.display = 'inline-block';
      wxTag.textContent = wx === 'hujan' ? 'Hujan +25%' : 'Gerimis +15%';
    } else {
      wxTag.style.display = 'none';
    }
    hostEl.querySelector('#ak-summary').classList.remove('open');
    hostEl.querySelector('#ak-controls').style.display = 'flex';
    hostEl.classList.add('open');

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', onWindowBlur);

    startEngineAudio();
    showBanner('Stop di Halte · Klakson TIN!', 'gold', 1.6);
    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function cancelRun() {
    stop();
    if (typeof hooks.onCancel === 'function') hooks.onCancel();
  }

  function stop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    stopEngineAudio();
    window.removeEventListener('resize', resizeCanvas);
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('keyup', onKeyUp, true);
    window.removeEventListener('blur', onWindowBlur);
    keyHeld = { gas: false, brake: false };
    touchHeld = { gas: false, brake: false };
    if (hostEl) hostEl.classList.remove('open');
    state = null;
  }

  function isRunning() {
    return Boolean(state && !state.finished);
  }

  function finishRun(reason = 'done') {
    if (!state || state.finished) return;
    state.finished = true;
    stopEngineAudio();
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }

    // Remaining passengers at final stop pay out nicely if we reached terminal
    if (reason === 'done' && state.onboard.length > 0) {
      state.onboard.forEach((p) => {
        const pt = PASSENGER_TYPES[p.typeKey];
        state.score.fares += pt.fare;
        if (p.patience >= 55) state.score.tips += Math.round(pt.tipMax * (p.patience / 100));
        state.score.dropped += 1;
      });
      state.onboard = [];
    }

    const subtotal = state.score.fares + state.score.tips + state.score.cleanStops * CLEAN_STOP_BONUS + state.score.fullBonus;
    const rainMult = state.wx === 'hujan' ? 0.25 : (state.wx === 'gerimis' ? 0.15 : 0);
    state.score.rainBonus = Math.round(subtotal * rainMult);
    const totalCash = Math.max(0, subtotal + state.score.rainBonus - state.score.penalties);

    // Apply economy & resources via parent hook
    if (typeof hooks.onComplete === 'function') {
      hooks.onComplete({
        route: state.route,
        reason,
        totalCash,
        score: { ...state.score },
        wx: state.wx
      });
    }

    // Show frosted glass summary card
    playFullFanfare();
    const sumWrap = hostEl.querySelector('#ak-summary');
    const card = hostEl.querySelector('#ak-summary-card');
    hostEl.querySelector('#ak-controls').style.display = 'none';
    const title = reason === 'timeout' ? 'Waktu Habis!' : 'Trayek Selesai!';
    card.innerHTML = `
      <div class="ak-sum-head">${title}</div>
      <div class="ak-sum-sub">${state.route.name} · ${state.score.dropped} penumpang antar${state.wx !== 'cerah' ? ' · Bonus Cuaca' : ''}</div>
      <div class="ak-sum-row"><span>Ongkos (${state.score.dropped} pnp)</span><strong style="color:#4ade80;">+${fmtRp(state.score.fares)}</strong></div>
      <div class="ak-sum-row"><span>Tip Kepuasan</span><strong style="color:#a7f3d0;">+${fmtRp(state.score.tips)}</strong></div>
      <div class="ak-sum-row"><span>Clean Stop (${state.score.cleanStops}×)</span><strong style="color:#67e8f9;">+${fmtRp(state.score.cleanStops * CLEAN_STOP_BONUS)}</strong></div>
      ${state.score.fullBonus > 0 ? `<div class="ak-sum-row"><span>Bonus Muatan Penuh 6/6</span><strong style="color:#fde68a;">+${fmtRp(state.score.fullBonus)}</strong></div>` : ''}
      ${state.score.rainBonus > 0 ? `<div class="ak-sum-row"><span>Bonus Hujan (${Math.round(rainMult * 100)}%)</span><strong style="color:#7dd3fc;">+${fmtRp(state.score.rainBonus)}</strong></div>` : ''}
      ${state.score.penalties > 0 ? `<div class="ak-sum-row"><span>Penalti Kebablasan/Telat</span><strong style="color:#fca5a5;">-${fmtRp(state.score.penalties)}</strong></div>` : ''}
      <div class="ak-sum-row" style="border-bottom:0;color:rgba(255,255,255,0.72);font-size:11px;">
        <span>BBM -${state.route.fuel}% · Energi -${state.route.energy}% · +${state.route.mins}m</span>
        <span>${state.score.bumpsHit}× guncang</span>
      </div>
      <div class="ak-sum-total">
        <span style="font-size:12px;font-weight:800;">Masuk Tunai</span>
        <strong style="font-size:19px;font-weight:900;color:#4ade80;">+${fmtRp(totalCash)}</strong>
      </div>
      <div class="ak-sum-btns">
        <button type="button" class="ak-sum-btn" id="ak-sum-done">Selesai</button>
        <button type="button" class="ak-sum-btn primary" id="ak-sum-again">Tarik Lagi</button>
      </div>
    `;
    sumWrap.classList.add('open');
  }

  function findNearbyStop(x) {
    for (const s of state.course.stops) {
      if (Math.abs(x - s.x) <= STOP_BOX_HALF + 28) return s;
    }
    return null;
  }

  function dropPassengersAtStop(stop) {
    const keep = [];
    let droppedHere = 0;
    state.onboard.forEach((p) => {
      if (p.destIdx <= stop.idx) {
        const pt = PASSENGER_TYPES[p.typeKey];
        const tip = p.patience >= 45 ? Math.round(pt.tipMax * (p.patience / 100)) : 0;
        state.score.fares += pt.fare;
        state.score.tips += tip;
        state.score.dropped += 1;
        droppedHere += 1;
        spawnFloat(state.x + (droppedHere - 1) * 26 - 10, -145, `+${Math.round((pt.fare + tip) / 1000)}rb`, '#4ade80');
      } else {
        keep.push(p);
      }
    });
    if (droppedHere > 0) {
      state.onboard = keep;
      playCoin(droppedHere >= 2);
    }
  }

  function tick(dt) {
    state.elapsed += dt;
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft <= 0) {
      finishRun('timeout');
      return;
    }

    if (state.hornCooldown > 0) state.hornCooldown = Math.max(0, state.hornCooldown - dt);
    if (state.hornPulse > 0) state.hornPulse = Math.max(0, state.hornPulse - dt);
    if (state.banner) {
      state.banner.timer -= dt;
      if (state.banner.timer <= 0) {
        state.banner = null;
        const el = hostEl && hostEl.querySelector('#ak-banner');
        if (el) el.className = 'ak-banner';
      }
    }

    // Driving physics weighted by onboard passengers & rain grip
    const gas = keyHeld.gas || touchHeld.gas;
    const brake = keyHeld.brake || touchHeld.brake;
    const loadWeight = getOnboardWeight();
    const massFactor = 1 + loadWeight * 0.085; // fuller angkot feels heavier
    const rainGrip = state.wx === 'hujan' ? 0.72 : (state.wx === 'gerimis' ? 0.86 : 1.0);
    const maxSpeed = MAX_SPEED_BASE / (1 + loadWeight * 0.03);

    if (gas && !brake) {
      state.speed += (340 / massFactor) * dt;
      if (Math.random() < 0.25 && state.speed > 40) spawnDust(state.x - 105, -6, 1, 'rgba(203,213,225,0.35)');
    } else if (brake && !gas) {
      if (state.speed > 8) {
        state.speed -= (490 * rainGrip / massFactor) * dt;
        if (state.speed > 140 && Math.random() < 0.35) spawnDust(state.x - 60, -2, 1, 'rgba(255,255,255,0.45)');
      } else {
        // Gentle reverse if overshot a stop
        state.speed = Math.max(-110, state.speed - 190 * dt);
      }
    } else {
      // Natural rolling drag
      const drag = 135 * dt;
      if (Math.abs(state.speed) <= drag) state.speed = 0;
      else state.speed -= Math.sign(state.speed) * drag;
    }

    state.speed = clamp(state.speed, -110, maxSpeed);
    state.x = clamp(state.x + state.speed * dt, 60, state.course.totalLength);
    state.wheelAngle += (state.speed / 30) * dt;

    // Suspension spring physics
    state.suspV += (-state.suspY * 140 - state.suspV * 11) * dt;
    state.suspY += state.suspV * dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 22);

    // Camera lookahead
    const targetCamX = state.x - state.viewW * 0.28 + clamp(state.speed * 0.22, 0, 85);
    state.camX += (targetCamX - state.camX) * Math.min(1, dt * 6.5);

    updateEngineAudio(state.speed / MAX_SPEED_BASE, brake);

    // Onboard passenger patience & "Kiri, Bang!" call
    const stopped = Math.abs(state.speed) <= STOP_STOP_SPEED;
    state.onboard.forEach((p) => {
      const pt = PASSENGER_TYPES[p.typeKey];
      // Waiting idle drains patience slightly faster if they're eager to arrive
      const drain = pt.patienceRate * (stopped ? 1.55 : (state.speed > 120 ? 0.55 : 0.95));
      p.patience = Math.max(0, p.patience - drain * dt);
    });

    // Check upcoming "Kiri, Bang!" stop announcement
    state.course.stops.forEach((s) => {
      const dist = s.x - state.x;
      if (dist > 140 && dist < 440 && s.idx !== state.lastKiriStopIdx) {
        const hasDrop = state.onboard.some((p) => p.destIdx === s.idx);
        if (hasDrop) {
          state.lastKiriStopIdx = s.idx;
          playKiriCall();
          spawnFloat(state.x + 25, -165, 'Kiri, Bang!', '#fef08a');
        }
      }
      // Overshoot check: passed a stop where onboard wanted to exit
      if (!s.visited && state.x > s.x + STOP_BOX_HALF + 140) {
        const missed = state.onboard.filter((p) => p.destIdx === s.idx);
        if (missed.length > 0) {
          s.visited = true;
          state.onboard = state.onboard.filter((p) => p.destIdx !== s.idx);
          const pen = missed.length * 3000;
          state.score.penalties += pen;
          state.score.leftAngry += missed.length;
          showBanner(`Kebablasan! -${fmtRp(pen)}`, 'warn', 1.25);
        }
      }
    });

    // Active stop & tactical Ngetem boarding
    const nearStop = findNearbyStop(state.x);
    state.activeStop = nearStop;
    const ngetemChip = hostEl.querySelector('#ak-ngetem-chip');

    if (nearStop && stopped) {
      if (!nearStop.cleanScored && Math.abs(state.x - nearStop.x) <= STOP_BOX_HALF) {
        nearStop.cleanScored = true;
        nearStop.visited = true;
        state.score.cleanStops += 1;
        playCleanStop();
        showBanner(`Clean Stop! +${fmtRp(CLEAN_STOP_BONUS)}`, 'ok', 1.0);
        spawnDust(state.x, -4, 6, 'rgba(52,211,153,0.65)');
      }

      dropPassengersAtStop(nearStop);

      if (nearStop.isLast) {
        finishRun('done');
        return;
      }

      // Tactical Ngetem: waiting passengers board one by one
      const nextRider = nearStop.waiting.find((w) => !w.boarded);
      if (nextRider && state.onboard.length < MAX_SEATS) {
        ngetemChip.className = 'ak-glass ak-ngetem-chip show';
        ngetemChip.innerHTML = nextRider.hesitant
          ? '<span style="color:#fbbf24;">Ngetem…</span> <span>Tekan <strong>TIN!</strong> biar cepat</span>'
          : '<span style="color:#4ade80;">Ngetem</span> <span>Penumpang naik…</span>';
        state.boardTimer -= dt * (nextRider.hesitant ? 0.52 : 1.0);
        if (state.boardTimer <= 0) {
          nextRider.boarded = true;
          state.boardTimer = 0.72;
          state.onboard.push({
            typeKey: nextRider.typeKey,
            destIdx: nextRider.destIdx,
            patience: 100
          });
          const pt = PASSENGER_TYPES[nextRider.typeKey];
          playCoin(false);
          spawnFloat(nearStop.x + nextRider.offsetX, -110, `+${pt.label}`, pt.color);
          if (state.onboard.length >= MAX_SEATS && !state.fullLoadAwarded) {
            state.fullLoadAwarded = true;
            state.score.fullBonus += FULL_LOAD_BONUS;
            playFullFanfare();
            showBanner(`MUATAN PENUH 6/6! +${fmtRp(FULL_LOAD_BONUS)}`, 'gold', 1.8);
          }
        }
      } else {
        ngetemChip.className = 'ak-glass ak-ngetem-chip show';
        ngetemChip.innerHTML = state.onboard.length >= MAX_SEATS
          ? '<span style="color:#fde68a;">Penuh 6/6!</span> <span>Tahan <strong>GAS</strong> lanjut!</span>'
          : '<span style="color:#6ee7b7;">Halte kosong</span> <span>Lanjut <strong>GAS</strong>!</span>';
      }
    } else {
      if (ngetemChip) ngetemChip.className = 'ak-glass ak-ngetem-chip';
      state.boardTimer = 0.35;
      // Check if player drove past final stop
      const last = state.course.stops[state.course.stops.length - 1];
      if (state.x >= last.x + 80) {
        finishRun('done');
        return;
      }
    }

    // Hazards (Polisi tidur & Lubang jalan)
    state.course.hazards.forEach((h) => {
      if (h.hit || h.smooth) return;
      if (Math.abs(state.x - h.x) < 42) {
        if (state.speed > 205) {
          h.hit = true;
          state.suspV = -220;
          state.shake = 10;
          state.speed *= 0.72;
          state.score.bumpsHit += 1;
          playThud();
          spawnDust(state.x, -4, 6, 'rgba(251,191,36,0.65)');
          state.onboard.forEach((p) => {
            p.patience = Math.max(0, p.patience - 14 * PASSENGER_TYPES[p.typeKey].bumpHate);
          });
          if (state.onboard.length > 0) {
            spawnFloat(state.x, -155, 'Aduh, pelan!', '#f87171');
          }
        } else if (state.speed > 15) {
          h.smooth = true;
          if (state.onboard.length > 0) spawnFloat(state.x, -125, 'Halus!', '#6ee7b7');
        }
      }
    });

    // Blocking lane motorbikes (honk TIN! to clear!)
    state.course.motors.forEach((m) => {
      m.x += m.speed * dt;
      m.wheelAngle += (m.speed / 22) * dt;
      if (m.clearing) {
        m.laneShift = Math.min(1, m.laneShift + dt * 2.4);
        m.speed = Math.min(260, m.speed + 120 * dt);
        if (m.laneShift >= 0.99) m.cleared = true;
      }
      if (!m.clearing && !m.cleared && !m.bonked) {
        const dist = m.x - state.x;
        if (dist > 35 && dist < 118 && state.speed > m.speed + 35) {
          m.bonked = true;
          m.clearing = true;
          state.speed *= 0.56;
          state.shake = 9;
          state.suspV = -160;
          playThud();
          spawnFloat(state.x + 80, -130, 'Klakson dulu!', '#fca5a5');
          state.onboard.forEach((p) => { p.patience = Math.max(0, p.patience - 10); });
        }
      }
    });

    // Decorative opposite-lane traffic (all 6 drag bikes + all Showroom cars + street traffic randomized!)
    state.trafficTimer -= dt;
    if (state.trafficTimer <= 0) {
      state.trafficTimer = 1.35 + Math.random() * 1.55;
      const kind = OPP_TRAFFIC_POOL[Math.floor(Math.random() * OPP_TRAFFIC_POOL.length)];
      const sp = TRAFFIC_SPECS[kind];
      const baseSpd = (sp && (sp.isSportCar || sp.isDragMoto)) ? (245 + Math.random() * 135) : (185 + Math.random() * 115);
      state.traffic.push({
        kind,
        x: state.camX + state.viewW + 240,
        speed: baseSpd,
        wheelAngle: 0
      });
    }
    state.traffic.forEach((t) => {
      t.x -= t.speed * dt;
      t.wheelAngle -= (t.speed / 28) * dt;
    });
    state.traffic = state.traffic.filter((t) => t.x > state.camX - 380);

    // Particles & floating texts
    state.particles.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    });
    state.particles = state.particles.filter((p) => p.life > 0);
    state.floats.forEach((f) => {
      f.y -= 38 * dt;
      f.life -= dt;
    });
    state.floats = state.floats.filter((f) => f.life > 0);

    syncHud();
  }

  function syncHud() {
    if (!state || !hostEl) return;
    const pct = clamp((state.x / state.course.totalLength) * 100, 0, 100);
    const liveCash = state.score.fares + state.score.tips + state.score.cleanStops * CLEAN_STOP_BONUS + state.score.fullBonus - state.score.penalties;
    const seatSig = state.onboard.map((p) => p.typeKey).join(',');
    const kmh = Math.round(Math.abs(state.speed) * 0.12);
    const gear = state.speed < -6 ? 'R' : (kmh < 2 ? 'N' : (kmh < 16 ? '1' : (kmh < 30 ? '2' : (kmh < 44 ? '3' : '4'))));
    const rpmPct = state.speed < -6
      ? clamp(Math.abs(state.speed) / 110, 0.18, 0.72)
      : (kmh < 2 ? (keyHeld.gas || touchHeld.gas ? 0.34 : 0.12) : clamp(((kmh % 16) / 16) * 0.62 + 0.28 + (kmh > 44 ? 0.22 : 0), 0.18, 0.96));
    const sig = `${Math.ceil(state.timeLeft)}|${kmh}|${gear}|${Math.round(rpmPct * 40)}|${liveCash}|${seatSig}|${state.hornCooldown > 0 ? 1 : 0}`;
    if (sig === state.lastHudSig) return;
    state.lastHudSig = sig;

    hostEl.querySelector('#ak-track-fill').style.width = `${pct.toFixed(1)}%`;
    hostEl.querySelector('#ak-time-val').textContent = `${Math.ceil(state.timeLeft)}s`;
    hostEl.querySelector('#ak-time-val').style.color = state.timeLeft <= 12 ? '#f87171' : '#f8fafc';
    hostEl.querySelector('#ak-speed-val').textContent = `${kmh}`;
    hostEl.querySelector('#ak-gear-val').textContent = gear;
    hostEl.querySelector('#ak-cash-val').textContent = fmtRp(liveCash);
    hostEl.querySelector('#ak-seat-txt').textContent = `${state.onboard.length}/${MAX_SEATS}`;

    const arc = hostEl.querySelector('#ak-rpm-arc');
    if (arc) {
      const arcLen = 192.69 * rpmPct;
      const col = rpmPct > 0.85 ? '#f87171' : (rpmPct > 0.66 ? '#fbbf24' : '#4ade80');
      arc.setAttribute('stroke-dasharray', `${arcLen.toFixed(1)} 289.03`);
      arc.setAttribute('stroke', col);
      arc.style.filter = `drop-shadow(0 0 6px ${col}88)`;
    }

    const hornBtn = hostEl.querySelector('#ak-btn-horn');
    hornBtn.classList.toggle('cooldown', state.hornCooldown > 0);

    const pipsEl = hostEl.querySelector('#ak-seat-pips');
    let pipsHtml = '';
    for (let i = 0; i < MAX_SEATS; i++) {
      const p = state.onboard[i];
      if (p) {
        const pt = PASSENGER_TYPES[p.typeKey];
        pipsHtml += `<span class="ak-seat-pip filled" style="background:${pt.color};" title="${pt.label}"></span>`;
      } else {
        pipsHtml += `<span class="ak-seat-pip"></span>`;
      }
    }
    pipsEl.innerHTML = pipsHtml;

    const dots = hostEl.querySelectorAll('[data-ak-sdot]');
    dots.forEach((d) => {
      const idx = Number(d.dataset.akSdot);
      const s = state.course.stops[idx];
      d.className = 'ak-stop-dot' + (s.visited ? ' done' : (state.onboard.some((p) => p.destIdx === idx) ? ' target' : ''));
    });
  }

  function drawModularVehicle(spec, pair, worldX, roadY, drawW, wheelAngle, dir = 1, lightKind = null, opts = null) {
    if (!pair || !pair.body || !pair.body.complete || !pair.body.naturalWidth) return false;
    const scale = drawW / spec.w;
    const drawH = spec.h * scale;
    const sx = worldX - state.camX;
    ctx.save();
    ctx.translate(sx, roadY);
    if (dir < 0) ctx.scale(-1, 1);

    // 3-layer photorealistic grounded shadow (sun from upper right -> subtle left shift)
    ctx.save();
    // Layer 1: Wide soft ambient occlusion drop shadow under whole vehicle
    ctx.save();
    ctx.translate(-drawW * 0.025, 2);
    ctx.scale(1, 0.16);
    const aoGrad = ctx.createRadialGradient(0, 0, drawW * 0.08, 0, 0, drawW * 0.50);
    aoGrad.addColorStop(0, 'rgba(10,12,16,0.46)');
    aoGrad.addColorStop(0.55, 'rgba(10,12,16,0.24)');
    aoGrad.addColorStop(1, 'rgba(10,12,16,0)');
    ctx.fillStyle = aoGrad;
    ctx.beginPath();
    ctx.arc(0, 0, drawW * 0.50, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Layer 2: Tight dark core shadow directly under floorpan/chassis
    ctx.save();
    ctx.translate(-drawW * 0.015, 0);
    ctx.scale(1, 0.11);
    const coreGrad = ctx.createRadialGradient(0, 0, drawW * 0.06, 0, 0, drawW * 0.40);
    coreGrad.addColorStop(0, 'rgba(5,7,10,0.42)');
    coreGrad.addColorStop(1, 'rgba(5,7,10,0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(0, 0, drawW * 0.40, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Layer 3: Tire contact AO patches directly beneath rear & front wheels
    [spec.rear, spec.front].forEach((wh) => {
      const wx = (wh.cx - spec.w / 2) * scale;
      const patchR = Math.max(12, spec.wheelSize * scale * 0.62);
      ctx.save();
      ctx.translate(wx, 1);
      ctx.scale(1, 0.24);
      const tGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, patchR);
      tGrad.addColorStop(0, 'rgba(0,0,0,0.62)');
      tGrad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
      tGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = tGrad;
      ctx.beginPath();
      ctx.arc(0, 0, patchR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    // Draw wheels behind body so fender arches frame cleanly (tireBottom grounding for drag bikes + dark wheel-wells for Showroom cars)
    const tireBottom = spec.isDragMoto
      ? (Math.max(spec.rear.cy, spec.front.cy) + spec.wheelSize * 0.5)
      : spec.h;
    const topY = -tireBottom * scale;
    if (pair.wheel && pair.wheel.complete && pair.wheel.naturalWidth) {
      const ws = spec.wheelSize * scale;
      [spec.rear, spec.front].forEach((wh) => {
        const wx = (wh.cx - spec.w / 2) * scale;
        const wy = topY + wh.cy * scale;
        if (spec.isShowroomCar) {
          const wr = (wh.r || spec.wheelSize * 0.5) * scale;
          ctx.save();
          ctx.fillStyle = '#121418';
          ctx.beginPath();
          ctx.arc(wx, wy, wr * 1.02, Math.PI, Math.PI * 2);
          ctx.lineTo(wx + wr * 1.02, wy + wr * 0.08);
          ctx.lineTo(wx - wr * 1.02, wy + wr * 0.08);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate(wheelAngle);
        ctx.drawImage(pair.wheel, -ws / 2, -ws / 2, ws, ws);
        ctx.restore();
      });
    }
    ctx.drawImage(pair.body, -drawW / 2, topY, drawW, drawH);
    const sl = window.StreetLighting;
    if (lightKind && sl && typeof sl.drawVehicleLights === 'function') {
      sl.drawVehicleLights(ctx, {
        kind: lightKind,
        leftX: -drawW / 2,
        topY,
        drawW,
        drawH,
        groundY: 0,
        isFar: !!(opts && opts.isFar),
        braking: !!(opts && opts.braking)
      });
    }
    ctx.restore();
    return true;
  }

  function render() {
    if (!state || !ctx) return;
    const W = state.viewW;
    const H = state.viewH;
    const scaleFactor = W / 1280;
    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 0.7 : 0;

    // 1. REAL seamlessly-looping Indonesian street panorama (2740x720, zero visible seams!)
    const sampleImg = getStripBg(0);
    const natW = (sampleImg && sampleImg.naturalWidth) ? sampleImg.naturalWidth : 2740;
    const natH = (sampleImg && sampleImg.naturalHeight) ? sampleImg.naturalHeight : 720;
    const bgScale = Math.max(W / (natW * 0.5), H / natH);
    const bgTileW = Math.round(natW * (H / natH));
    const bgH = Math.round(H);
    const bgTop = 0;

    // Exact ground-plane bands aligned 1:1 with angkot_seamless_pano.webp
    const sidewalkBaseY = bgTop + bgH * 0.764;
    const curbTopY      = bgTop + bgH * 0.770;
    const curbBottomY   = bgTop + bgH * 0.796;
    const farLaneY      = bgTop + bgH * 0.854;
    const roadY         = bgTop + bgH * 0.916;
    void bgScale;

    const tod = (typeof G._getMap2DTodInfo === 'function')
      ? G._getMap2DTodInfo(G.sim ? G.sim.minutes : 540)
      : { key: state.night ? 'malam' : 'siang' };

    ctx.save();
    ctx.translate(shakeX, shakeY);

    // 1:1 ground-locked seamless circular scrolling (zero cuts, zero seam gradients!)
    const scrollX = state.camX;
    const firstTile = Math.floor(scrollX / bgTileW) - 1;
    const img = getStripBg(0);
    for (let t = firstTile; t <= firstTile + Math.ceil(W / bgTileW) + 2; t++) {
      const dx = Math.floor(t * bgTileW - scrollX);
      if (img) {
        ctx.drawImage(img, dx, bgTop, bgTileW + 1, bgH);
      } else {
        const gr = ctx.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, '#d8cab4');
        gr.addColorStop(1, '#6f6960');
        ctx.fillStyle = gr;
        ctx.fillRect(dx, 0, bgTileW + 1, H);
      }
    }

    // Continuous 24h realistic lighting matching outdoor street-2d-renderer.js 1:1
    const sl = window.StreetLighting;
    const lightState = sl
      ? sl.update(G.sim ? G.sim.minutes : (state.night ? 1200 : 540), state.wx || 'cerah', performance.now())
      : null;
    if (sl && lightState) {
      sl.drawBackgroundAtmosphere(ctx, W, H, sidewalkBaseY, state.elapsed, lightState);
    } else if (tod.key === 'pagi') {
      ctx.fillStyle = 'rgba(255, 240, 204, 0.10)';
      ctx.fillRect(-20, -20, W + 40, H + 40);
    } else if (tod.key === 'sore') {
      ctx.fillStyle = 'rgba(225, 118, 48, 0.22)';
      ctx.fillRect(-20, -20, W + 40, H + 40);
    } else if (tod.key === 'malam' || state.night) {
      ctx.fillStyle = 'rgba(14, 20, 42, 0.48)';
      ctx.fillRect(-20, -20, W + 40, H + 40);
    }

    // Rain wet-asphalt reflection sheen strictly over the real road band
    if (state.wx !== 'cerah') {
      const wetGrad = ctx.createLinearGradient(0, curbBottomY, 0, H);
      wetGrad.addColorStop(0, 'rgba(186, 230, 253, 0.14)');
      wetGrad.addColorStop(1, 'rgba(14, 24, 38, 0.18)');
      ctx.fillStyle = wetGrad;
      ctx.fillRect(-20, curbBottomY, W + 40, H - curbBottomY + 30);
    }

    // 2. Opposite-lane passing traffic on the real far asphalt lane (slightly smaller for depth)
    state.traffic.forEach((tr) => {
      const sp = TRAFFIC_SPECS[tr.kind] || TRAFFIC_SPECS.pikap;
      const pair = sprites.traffic[tr.kind] || sprites.traffic.pikap;
      const baseW = sp.isDragMoto ? 106 : (sp.isMotor ? 84 : (sp.isSportCar ? 182 : (tr.kind === 'avanza' ? 180 : 168)));
      drawModularVehicle(sp, pair, tr.x, farLaneY, baseW * scaleFactor, tr.wheelAngle, -1, tr.kind, { isFar: true });
    });

    // 3. Stop zones ("Halte" & "Titik Ngetem") anchored to real curb & asphalt
    const imgs = G.sm2dImages || {};
    state.course.stops.forEach((s) => {
      const sx = s.x - state.camX;
      if (sx < -320 || sx > W + 320) return;

      const isDropTarget = state.onboard.some((p) => p.destIdx === s.idx);
      const isPlayerIn = Math.abs(state.x - s.x) <= STOP_BOX_HALF;

      // Translucent perspective stopping bay directly on real asphalt
      ctx.save();
      ctx.fillStyle = isDropTarget
        ? (isPlayerIn ? 'rgba(251,191,36,0.34)' : 'rgba(251,191,36,0.16)')
        : (isPlayerIn ? 'rgba(52,211,153,0.32)' : 'rgba(52,211,153,0.14)');
      ctx.strokeStyle = isDropTarget ? 'rgba(251,191,36,0.92)' : 'rgba(52,211,153,0.90)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(sx - STOP_BOX_HALF + 14, roadY - 30);
      ctx.lineTo(sx + STOP_BOX_HALF - 14, roadY - 30);
      ctx.lineTo(sx + STOP_BOX_HALF + 10, roadY + 14);
      ctx.lineTo(sx - STOP_BOX_HALF - 10, roadY + 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Grounded halte signpost positioned cleanly on LEFT side of bay (never cuts through passengers!)
      const postX = sx - STOP_BOX_HALF + 6;
      const poleTopY = curbTopY - 134 * scaleFactor;
      const signY = poleTopY - 14;
      const signW = 104;
      const signH = 26;

      // Soft contact shadow at pole base
      ctx.save();
      ctx.translate(postX - 2, curbTopY + 1);
      ctx.scale(1, 0.3);
      const pSh = ctx.createRadialGradient(0, 0, 1, 0, 0, 12);
      pSh.addColorStop(0, 'rgba(0,0,0,0.45)');
      pSh.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pSh;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Cylindrical metallic pole gradient
      const poleGrad = ctx.createLinearGradient(postX - 3, 0, postX + 3, 0);
      poleGrad.addColorStop(0, '#52525b');
      poleGrad.addColorStop(0.45, '#d4d4d8');
      poleGrad.addColorStop(1, '#3f3f46');
      ctx.fillStyle = poleGrad;
      ctx.fillRect(postX - 2.5, poleTopY, 5, curbTopY - poleTopY);

      // Refined metal-framed halte sign plate
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = s.isLast ? '#d97706' : (isDropTarget ? '#eab308' : '#047857');
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(postX - signW / 2, signY, signW, signH, 7) : ctx.rect(postX - signW / 2, signY, signW, signH);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = 'rgba(255,255,255,0.68)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Subtle top gloss strip
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(postX - signW / 2 + 5, signY + 2, signW - 10, 5);
      ctx.fillStyle = s.isLast || isDropTarget ? '#1c1917' : '#ffffff';
      ctx.font = '800 10px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.isLast ? 'TERMINAL' : (isDropTarget ? 'TURUN SINI' : s.name.slice(0, 14)), postX, signY + 17);
      ctx.restore();

      // Waiting passengers — real photorealistic Indonesian commuters waving, cleanly spaced!
      let visIdx = 0;
      s.waiting.forEach((w) => {
        if (w.boarded) return;
        const pt = PASSENGER_TYPES[w.typeKey];
        const px = sx + w.offsetX;
        const sway = Math.sin(state.elapsed * 3.8 + w.wavePhase) * 0.020;
        const breath = 1 + Math.sin(state.elapsed * 2.2 + w.wavePhase) * 0.008;

        // Soft feathered contact foot shadow (cast slightly left from afternoon sun)
        ctx.save();
        ctx.translate(px - 3, sidewalkBaseY + 1);
        ctx.scale(1, 0.25);
        const fSh = ctx.createRadialGradient(0, 0, 2, 0, 0, 22 * scaleFactor);
        fSh.addColorStop(0, 'rgba(10,12,16,0.44)');
        fSh.addColorStop(0.55, 'rgba(10,12,16,0.20)');
        fSh.addColorStop(1, 'rgba(10,12,16,0)');
        ctx.fillStyle = fSh;
        ctx.beginPath();
        ctx.arc(0, 0, 22 * scaleFactor, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const sp = sprites.pax[w.typeKey];
        const ph = (w.typeKey === 'ibu' ? 88 : (w.typeKey === 'karyawan' ? 94 : 90)) * scaleFactor;
        if (sp && sp.complete && sp.naturalWidth) {
          const pw = ph * (sp.naturalWidth / sp.naturalHeight);
          ctx.save();
          ctx.translate(px, sidewalkBaseY);
          ctx.rotate(sway);
          ctx.scale(1, breath);
          ctx.drawImage(sp, -pw / 2, -ph, pw, ph);
          ctx.restore();
        }
        // Compact non-overlapping frosted glass chip (staggered vertically if adjacent)
        const chipY = sidewalkBaseY - ph - 16 - (visIdx % 2) * 14;
        const chipTxt = w.hesitant ? 'TIN?' : (w.typeKey === 'ibu' ? 'Ibu' : pt.label);
        visIdx += 1;
        ctx.save();
        ctx.font = '700 8.5px Plus Jakarta Sans, sans-serif';
        const tw = Math.max(26, ctx.measureText(chipTxt).width + 10);
        ctx.fillStyle = w.hesitant ? 'rgba(245,158,11,0.92)' : 'rgba(20,24,31,0.68)';
        ctx.strokeStyle = w.hesitant ? 'rgba(255,255,255,0.78)' : pt.color;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(px - tw / 2, chipY - 7.5, tw, 15, 7.5) : ctx.rect(px - tw / 2, chipY - 7.5, tw, 15);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = w.hesitant ? '#1c1917' : '#f8fafc';
        ctx.textAlign = 'center';
        ctx.fillText(chipTxt, px, chipY + 3);
        ctx.restore();
      });
    });

    // 4. Hazards (Polisi tidur & Lubang jalan) — realistic worn asphalt shading
    state.course.hazards.forEach((h) => {
      const hx = h.x - state.camX;
      if (hx < -90 || hx > W + 90) return;
      ctx.save();
      if (h.kind === 'bump') {
        const bg = ctx.createLinearGradient(hx, roadY - 12, hx, roadY + 6);
        bg.addColorStop(0, 'rgba(250,204,21,0.52)');
        bg.addColorStop(0.55, 'rgba(30,30,34,0.78)');
        bg.addColorStop(1, 'rgba(0,0,0,0.42)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.ellipse(hx, roadY + 1, 38, 8.5, 0, Math.PI, 0);
        ctx.fill();
        // Diagonal faded road stripes
        ctx.strokeStyle = 'rgba(250,204,21,0.78)';
        ctx.lineWidth = 4;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.moveTo(hx - 28, roadY - 2);
        ctx.lineTo(hx + 28, roadY - 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        // Natural weathered asphalt pothole blended softly into real road tone
        ctx.save();
        ctx.translate(hx, roadY + 2);
        ctx.scale(1, 0.28);
        const pg = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
        pg.addColorStop(0, 'rgba(34,31,29,0.78)');
        pg.addColorStop(0.55, 'rgba(54,49,45,0.62)');
        pg.addColorStop(0.82, 'rgba(92,84,76,0.34)');
        pg.addColorStop(1, 'rgba(92,84,76,0)');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.fill();
        // Faint cracked rim highlight
        ctx.strokeStyle = 'rgba(195,186,174,0.36)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0.2, Math.PI - 0.25);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    });

    // 5. Blocking slow motorbikes in player's real foreground lane (randomized across all motor & drag bikes!)
    state.course.motors.forEach((m) => {
      const mk = m.kind && TRAFFIC_SPECS[m.kind] ? m.kind : 'motor';
      const mSp = TRAFFIC_SPECS[mk];
      const mPair = sprites.traffic[mk] || sprites.traffic.motor;
      const mW = (mSp.isDragMoto ? 118 : 92) * scaleFactor;
      const my = roadY - m.laneShift * (farLaneY > 0 ? Math.max(28, roadY - farLaneY - 6) : 34);
      const drawn = drawModularVehicle(mSp, mPair, m.x, my, mW, m.wheelAngle, 1, mk);
      if (drawn && !m.clearing && !m.cleared && m.x - state.x > 60 && m.x - state.x < 460) {
        const mx = m.x - state.camX;
        ctx.fillStyle = '#fbbf24';
        ctx.font = '900 11px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(0,0,0,0.75)';
        ctx.lineWidth = 3;
        ctx.strokeText('TIN!', mx, my - 90 * scaleFactor);
        ctx.fillText('TIN!', mx, my - 90 * scaleFactor);
      }
    });

    // 6. Player Angkot 04 on real foreground asphalt with suspension bounce + headlight + horn rings
    const angkotScreenX = state.x - state.camX;
    const angkotY = roadY + state.suspY;
    const angkotW = Math.max(198, Math.round(226 * scaleFactor));
    if (state.hornPulse > 0) {
      const p = 1 - state.hornPulse / 0.65;
      ctx.save();
      ctx.strokeStyle = `rgba(251,191,36,${(1 - p) * 0.85})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(angkotScreenX + angkotW * 0.46, angkotY - 48 * scaleFactor, 16 + p * 74, -0.7, 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(angkotScreenX + angkotW * 0.46, angkotY - 48 * scaleFactor, 7 + p * 44, -0.6, 0.6);
      ctx.stroke();
      ctx.restore();
    }

    const isBraking = (keyHeld.brake || touchHeld.brake) && state.speed > 8;
    drawModularVehicle(
      ANGKOT_SPEC,
      { body: sprites.angkotBody, wheel: sprites.angkotWheel },
      state.x,
      angkotY,
      angkotW,
      state.wheelAngle,
      1,
      'angkot',
      { braking: isBraking }
    );

    // 7. Patience micro-bar floating above angkot when carrying passengers
    if (state.onboard.length > 0) {
      const avgPat = state.onboard.reduce((s, p) => s + p.patience, 0) / state.onboard.length;
      const bw = 86;
      const barY = angkotY - Math.round(angkotW * (ANGKOT_SPEC.h / ANGKOT_SPEC.w)) - 16;
      ctx.fillStyle = 'rgba(0,0,0,0.56)';
      ctx.fillRect(angkotScreenX - bw / 2, barY, bw, 7);
      ctx.fillStyle = avgPat > 55 ? '#4ade80' : (avgPat > 28 ? '#fbbf24' : '#f87171');
      ctx.fillRect(angkotScreenX - bw / 2 + 1, barY + 1, (bw - 2) * (avgPat / 100), 5);
    }

    // 8. Particles & floating popups
    state.particles.forEach((p) => {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x - state.camX, roadY + p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    state.floats.forEach((f) => {
      const alpha = clamp(f.life / f.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 14px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,0.72)';
      ctx.lineWidth = 3.5;
      ctx.strokeText(f.text, f.x - state.camX, roadY + f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x - state.camX, roadY + f.y);
      ctx.restore();
    });

    // 9. Cohesive foreground 24h atmospheric lighting + scrolling streetlamp cones + rain overlay
    if (sl && lightState) {
      const lampSpacing = 540;
      const firstLampIdx = Math.floor((state.camX - 200) / lampSpacing);
      const lampXs = [];
      for (let li = firstLampIdx; li <= firstLampIdx + Math.ceil((W + 400) / lampSpacing); li++) {
        const sx = li * lampSpacing - state.camX;
        if (sx > -200 && sx < W + 200) lampXs.push((sx / W) * 1280);
      }
      sl.drawForegroundLighting(ctx, W, H, sidewalkBaseY, roadY, lampXs, 1280, state.elapsed, lightState);
    }
    if (state.wx !== 'cerah' && window.WeatherSystem && typeof window.WeatherSystem.drawStreetRain2D === 'function') {
      window.WeatherSystem.drawStreetRain2D(ctx, W, H, state.elapsed);
    }

    ctx.restore();
  }

  function loop(ts) {
    if (!state || state.finished) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    tick(dt);
    if (state && !state.finished) {
      render();
      rafId = requestAnimationFrame(loop);
    }
  }

  const api = { start, stop, isRunning, cancelRun, buildAngkotCourse, PASSENGER_TYPES, MAX_SEATS, FULL_LOAD_BONUS, CLEAN_STOP_BONUS };
  G.angkotMinigame = api;
  return api;
}
