// ============================================================================
// Module: src/systems/zone5-hub.js
// Zona 5 (id: 4, Layar: Zona 5/5) — SPBU Melati & Arena Balap Drag Resmi 402M
// - Fullscreen inZOI dark frosted glass (--ig-*) UI, zero web navy colors
// - SPBU Melati (24 Jam, Tunai/QRIS): Pertalite & Pertamax (+8% Drag buff)
//   with G.openPaymentPicker() confirmation & smooth dispenser fill animation.
// - Arena Balap Drag Resmi (10:00-22:00, Legal 0 Heat):
//   Real-time Canvas 2D drag race (Christmas Tree, False Start, 5-gear RPM
//   Shift sweet-spot, real spinning-wheel vehicle sprites, rival AI, synergy
//   with Bengkel tune-ups & SPBU Pertamax buff, prize straight to Bank).
// ============================================================================

const DRAG_SAVE_KEY = 'anak_kos_drag_v1';
const MAX_DRAG_PER_DAY = 3;

const FUEL_GRADES = Object.freeze({
  pertalite: {
    id: 'pertalite',
    name: 'Pertalite',
    ron: 'RON 90',
    perPct: 360, // ~Rp 36.000 full 0->100% (cheaper than eceran Rp 400-500/%)
    accent: '#4ade80',
    badge: 'Ekonomis',
    buffTxt: 'Standar harian · 5% BBM / map',
    presets: [
      { label: '+25%', pct: 25, price: 10000 },
      { label: '+50%', pct: 50, price: 18000 },
      { label: 'PENUH', pct: 100, price: null }
    ]
  },
  pertamax: {
    id: 'pertamax',
    name: 'Pertamax',
    ron: 'RON 92',
    perPct: 520,
    accent: '#38bdf8',
    badge: 'Irit 2× · +6% Drag',
    buffTxt: 'Hemat 2,5% BBM / map & tarikan +6% Drag',
    presets: [
      { label: '+25%', pct: 25, price: 14000 },
      { label: '+50%', pct: 50, price: 26000 },
      { label: 'PENUH', pct: 100, price: null }
    ]
  }
});

// 6 Drag Mobs / Opponents (LV 1 -> LV 6): balanced against per-bike Bore Up Stage 0..4 + 3x/day quota!
// Body-only 3x zoom-verified @ width=460 directly on naked fork axle bolts, swingarm slots, shock eyes & fender arches.
const DRAG_BIKES = Object.freeze({
  beat_drag:  { id: 'beat_drag',  lv: 1, name: 'BeAT Drag',    jockey: 'Raka',   distM: 201, entryFee: 15000,  prize: 35000,  fuelCost: 10, energyCost: 10, mins: 30, rivalPower: 0.95, reqHint: 'Standar + Shift Rapi',   w: 460, h: 375, rear: { cx: 111, cy: 351 }, front: { cx: 407, cy: 351 }, wheelSize: 134, bodyUri: './game-assets/images/drag_body_beat_drag.webp',  wheelUri: './game-assets/images/drag_wheel_beat_drag.webp?v=7',  thumbUri: './game-assets/images/drag_thumb_beat_drag.webp?v=7' },
  vario_lady: { id: 'vario_lady', lv: 2, name: 'Vario Lady',   jockey: 'Nadia',  distM: 201, entryFee: 25000,  prize: 60000,  fuelCost: 12, energyCost: 12, mins: 35, rivalPower: 1.12, reqHint: 'Bore Up St.1',           w: 460, h: 325, rear: { cx: 108, cy: 297 }, front: { cx: 398, cy: 297 }, wheelSize: 140, bodyUri: './game-assets/images/drag_body_vario_lady.webp', wheelUri: './game-assets/images/drag_wheel_vario_lady.webp?v=7', thumbUri: './game-assets/images/drag_thumb_vario_lady.webp?v=7' },
  satria_fu:  { id: 'satria_fu',  lv: 3, name: 'Satria FU',    jockey: 'Dimas',  distM: 402, entryFee: 40000,  prize: 100000, fuelCost: 14, energyCost: 14, mins: 45, rivalPower: 1.28, reqHint: 'Bore Up St.2',           w: 460, h: 310, rear: { cx: 85,  cy: 272 }, front: { cx: 423, cy: 273 }, wheelSize: 134, bodyUri: './game-assets/images/drag_body_satria_fu.webp',  wheelUri: './game-assets/images/drag_wheel_satria_fu.webp?v=7',  thumbUri: './game-assets/images/drag_thumb_satria_fu.webp?v=7' },
  rx_king:    { id: 'rx_king',    lv: 4, name: 'RX-King 2T',   jockey: 'Hendra', distM: 402, entryFee: 65000,  prize: 165000, fuelCost: 16, energyCost: 16, mins: 50, rivalPower: 1.43, reqHint: 'Bore Up St.3 + Part',    w: 460, h: 331, rear: { cx: 94,  cy: 293 }, front: { cx: 413, cy: 296 }, wheelSize: 146, bodyUri: './game-assets/images/drag_body_rx_king.webp',    wheelUri: './game-assets/images/drag_wheel_rx_king.webp?v=7',    thumbUri: './game-assets/images/drag_thumb_rx_king.webp?v=7' },
  mx_king:    { id: 'mx_king',    lv: 5, name: 'MX King Pro',  jockey: 'Bagas',  distM: 402, entryFee: 95000,  prize: 245000, fuelCost: 18, energyCost: 18, mins: 60, rivalPower: 1.58, reqHint: 'Bore Up St.4 + Pertamax', w: 460, h: 327, rear: { cx: 90,  cy: 288 }, front: { cx: 415, cy: 288 }, wheelSize: 140, bodyUri: './game-assets/images/drag_body_mx_king.webp',    wheelUri: './game-assets/images/drag_wheel_mx_king.webp?v=7',    thumbUri: './game-assets/images/drag_thumb_mx_king.webp?v=7' },
  ninja_rr:   { id: 'ninja_rr',   lv: 6, name: 'Ninja RR 2T',  jockey: 'Reno',   distM: 402, entryFee: 135000, prize: 360000, fuelCost: 22, energyCost: 22, mins: 70, rivalPower: 1.73, reqHint: 'Motor Pro St.4 + Max',   w: 460, h: 306, rear: { cx: 71,  cy: 269 }, front: { cx: 415, cy: 272 }, wheelSize: 138, bodyUri: './game-assets/images/drag_body_ninja_rr.webp',   wheelUri: './game-assets/images/drag_wheel_ninja_rr.webp?v=7',   thumbUri: './game-assets/images/drag_thumb_ninja_rr.webp?v=7' }
});
const DRAG_BIKE_LIST = Object.values(DRAG_BIKES);
const DRAG_CLASSES = DRAG_BIKE_LIST;

const DRAG_STRIP_URIS = [
  './game-assets/images/drag_arena_pano.webp'
];

const ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>';
const ICON_FUEL = '<svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16"><path d="M19.77 7.23l.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33a2.5 2.5 0 0 0 2.5 2.5c.36 0 .69-.08 1-.21v7.21a1 1 0 0 1-2 0V14a2 2 0 0 0-2-2h-1V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v16h10v-7.5h1.5v5a2.5 2.5 0 0 0 5 0V9c0-.69-.28-1.32-.73-1.77zM12 10H6V5h6v5z"/></svg>';

function fmtRp(n) {
  return 'Rp ' + Math.max(0, Math.round(Number(n) || 0)).toLocaleString('id-ID');
}

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

function loadDragStats() {
  try {
    const raw = window.localStorage.getItem(DRAG_SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        wins: Number(parsed.wins) || 0,
        races: Number(parsed.races) || 0,
        best201Ms: parsed.best201Ms ? Number(parsed.best201Ms) : null,
        best402Ms: parsed.best402Ms ? Number(parsed.best402Ms) : null,
        beaten: Array.isArray(parsed.beaten) ? parsed.beaten : [],
        dailyDay: Number(parsed.dailyDay) || 1,
        dailyUsed: Number(parsed.dailyUsed) || 0
      };
    }
  } catch (_) {}
  return { wins: 0, races: 0, best201Ms: null, best402Ms: null, beaten: [], dailyDay: 1, dailyUsed: 0 };
}

function saveDragStats(stats) {
  try { window.localStorage.setItem(DRAG_SAVE_KEY, JSON.stringify(stats)); } catch (_) {}
}

export function calcVehicleDragPower(G) {
  const rawActiveId = (window.ShowroomSystem && typeof window.ShowroomSystem.getActiveVehicleId === 'function')
    ? window.ShowroomSystem.getActiveVehicleId() : 'beat';
  // Drag arena is motorcycle-only: use player's active motorcycle (beat / nmax / vario_drag / aerox_drag), else fallback to beat!
  const isShowroomMoto = (rawActiveId === 'nmax' || rawActiveId === 'vario_drag' || rawActiveId === 'aerox_drag');
  const activeId = isShowroomMoto ? rawActiveId : 'beat';
  const heroName = (typeof G.getSelectedHeroName === 'function' ? G.getSelectedHeroName() : (window.KosHeroName || 'Kamu'));

  let label = 'BeAT Drag Kos';
  let base = 0.94;
  let boreUpStage = 0;
  let partCount = 0;

  if (G.vehicleMods && typeof G.vehicleMods.getVehiclePerf === 'function') {
    const perf = G.vehicleMods.getVehiclePerf(activeId);
    label = perf.profile.name;
    base = perf.dragPowerBase;
    boreUpStage = perf.boreUpStage;
    partCount = perf.partCount;
  } else {
    const fallbackNames = { beat: 'BeAT Drag Kos', nmax: 'N-Max 155 Touring', vario_drag: 'Vario 125 Full Drag', aerox_drag: 'Aerox 155 Drag' };
    const fallbackBases = { beat: 0.94, nmax: 1.04, vario_drag: 1.10, aerox_drag: 1.16 };
    label = fallbackNames[activeId] || 'BeAT Drag Kos';
    base = fallbackBases[activeId] || 0.94;
    const upg = (G.vehicleState && (G.vehicleState.upgrades || G.vehicleState.tuneUps)) || {};
    if (upg.ban) { base += 0.04; partCount++; }
    if (upg.knalpot) { base += 0.05; partCount++; }
    if (upg.cvt) { base += 0.06; partCount++; }
    if (upg.injeksi) partCount++;
  }

  // SPBU Pertamax octane synergy (+6%)
  const isPertamax = Boolean(G.vehicleState && G.vehicleState.fuelOctane === 'pertamax' && (G.vehicleState.fuel || 0) > 1);
  if (isPertamax) base *= 1.06;

  return {
    activeId, rawActiveId, isNmax: isShowroomMoto, label, jockey: heroName,
    boreUpStage, partCount, power: Number(base.toFixed(3)), isPertamax
  };
}

export function initZone5Hub(G) {
  const uiState = {
    open: false,
    mode: 'spbu', // 'spbu' | 'drag_paddock'
    fillTimer: null,
    filling: false,
    selectedBikeId: 'beat_drag',
    dragStats: loadDragStats()
  };

  // Drag race runtime state
  let dragRaf = null;
  let dragLastTs = 0;
  let dragState = null;
  let dragSpritesReady = false;
  const dragSprites = { veh: {}, strips: [] };
  let gasHeld = false;

  function ensureDragSprites() {
    if (dragSpritesReady) return;
    dragSpritesReady = true;
    DRAG_BIKE_LIST.forEach((bk) => {
      const b = new Image(); b.src = bk.bodyUri;
      const w = new Image(); w.src = bk.wheelUri;
      dragSprites.veh[bk.id] = { body: b, wheel: w };
    });
    dragSprites.strips = DRAG_STRIP_URIS.map((u) => { const im = new Image(); im.src = u; return im; });
  }

  function clearFillTimer(commitPending = false) {
    if (uiState.fillTimer) { clearInterval(uiState.fillTimer); uiState.fillTimer = null; }
    if (G.sfx && typeof G.sfx.stopLoop === 'function') G.sfx.stopLoop('spbu_pump', 140);
    if (commitPending && uiState.pendingFuelTarget != null && G.vehicleState) {
      G.vehicleState.fuel = Math.max(Number(G.vehicleState.fuel) || 0, uiState.pendingFuelTarget);
      if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState();
      if (typeof G.updateBeatDragHud === 'function') G.updateBeatDragHud();
      if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
    }
    uiState.pendingFuelTarget = null;
    uiState.filling = false;
  }

  function onDragBlur() {
    gasHeld = false;
  }

  function stopDragRace() {
    if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = null; }
    if (G.sfx && typeof G.sfx.stopLoop === 'function') G.sfx.stopLoop('drag_engine', 160);
    window.removeEventListener('keydown', onDragKeyDown, true);
    window.removeEventListener('keyup', onDragKeyUp, true);
    window.removeEventListener('blur', onDragBlur);
    gasHeld = false;
    dragState = null;
    const layer = document.getElementById('z5-drag-layer');
    if (layer) layer.classList.remove('open');
  }

  function injectStyles() {
    if (document.getElementById('zone5-hub-styles')) return;
    const style = document.createElement('style');
    style.id = 'zone5-hub-styles';
    style.textContent = `
      #zone5-hub-backdrop {
        position: fixed; inset: 0; z-index: 446;
        display: none; overflow: hidden;
        background: var(--ig-backdrop, rgba(16, 18, 22, 0.55));
        font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
        color: #f8fafc;
      }
      #zone5-hub-backdrop.open { display: block; }
      .z5-stage { position: relative; width: 100vw; height: var(--app-dvh, 100dvh); overflow: hidden; }
      .z5-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; filter: brightness(0.84); }
      .z5-vignette { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(12,14,18,0.52) 0%, rgba(12,14,18,0.18) 38%, rgba(12,14,18,0.68) 100%); pointer-events: none; }
      .z5-glass {
        background: var(--ig-surface-panel, rgba(20, 24, 31, 0.72));
        backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
        border: 1px solid rgba(255,255,255,0.22);
        box-shadow: 0 10px 30px rgba(0,0,0,0.32);
        border-radius: 16px;
      }
      .z5-top {
        position: absolute; left: 0; right: 0; top: max(12px, env(safe-area-inset-top, 12px));
        padding: 0 max(16px, env(safe-area-inset-right, 16px)) 0 max(16px, env(safe-area-inset-left, 16px));
        display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; z-index: 6; pointer-events: none;
      }
      .z5-top > * { pointer-events: auto; }
      .z5-title-pill { padding: 8px 14px; display: flex; align-items: center; gap: 9px; font-size: 13px; font-weight: 900; }
      .z5-badge {
        font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 999px;
        background: rgba(248,113,113,0.24); border: 1px solid rgba(248,113,113,0.52); color: #fee2e2;
      }
      .z5-badge.gold { background: rgba(253,186,116,0.24); border-color: rgba(253,186,116,0.52); color: #ffedd5; }
      .z5-tr { display: flex; align-items: center; gap: 8px; }
      .z5-wallet { padding: 8px 12px; font-size: 12px; display: flex; align-items: center; gap: 10px; }
      .z5-close {
        width: 38px; height: 38px; border-radius: 12px; cursor: pointer;
        color: #f8fafc; display: flex; align-items: center; justify-content: center;
        border: 1px solid rgba(255,255,255,0.24); outline: none; padding: 0;
      }
      .z5-close svg { width: 18px; height: 18px; }
      .z5-close:focus { outline: none; }

      .z5-body {
        position: absolute; left: 50%; bottom: max(18px, env(safe-area-inset-bottom, 18px));
        transform: translateX(-50%); width: min(980px, 95vw); z-index: 5;
        display: flex; flex-direction: column; gap: 10px;
      }
      .z5-meter { padding: 12px 16px; display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
      .z5-veh-info { display: flex; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 800; }
      .z5-fuel-bar-wrap { flex: 1; min-width: 180px; }
      .z5-fuel-row { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px; }
      .z5-fuel-track { height: 11px; border-radius: 999px; background: rgba(255,255,255,0.14); overflow: hidden; }
      .z5-fuel-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #f97316, #4ade80); transition: width 0.14s linear; }
      .z5-grade-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
      .z5-card { padding: 14px 16px; display: flex; flex-direction: column; gap: 9px; }
      .z5-card-head { display: flex; justify-content: space-between; align-items: center; }
      .z5-card-title { font-size: 15px; font-weight: 900; }
      .z5-chip { font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: 999px; background: rgba(255,255,255,0.12); }
      .z5-btn-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; }
      .z5-btn {
        border: 1px solid rgba(255,255,255,0.22); border-radius: 11px; padding: 9px 6px;
        background: rgba(255,255,255,0.09); color: #f8fafc; cursor: pointer;
        font-weight: 800; font-size: 11.5px; display: flex; flex-direction: column; align-items: center; gap: 2px;
      }
      .z5-btn small { font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.74); }
      .z5-btn:hover:not(:disabled) { background: rgba(255,255,255,0.16); }
      .z5-btn:active:not(:disabled) { transform: scale(0.96); }
      .z5-btn:disabled { opacity: 0.42; cursor: not-allowed; }
      .z5-btn.accent-green { background: rgba(52,211,153,0.22); border-color: rgba(52,211,153,0.48); }
      .z5-btn.accent-sky { background: rgba(56,189,248,0.22); border-color: rgba(56,189,248,0.48); }
      .z5-btn.accent-gold { background: rgba(251,191,36,0.24); border-color: rgba(251,191,36,0.52); color: #fef3c7; }
      .z5-switch-row { display: flex; justify-content: flex-end; gap: 8px; }
      .z5-switch-btn {
        border: 1px solid rgba(255,255,255,0.24); border-radius: 12px; padding: 8px 14px;
        color: #f8fafc; font-weight: 800; font-size: 11.5px; cursor: pointer;
      }
      .z5-class-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
      .z5-rival-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; }
      .z5-rival-thumb { width: 100%; height: 78px; object-fit: contain; display: block; margin-top: 8px; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.48)); pointer-events: none; }

      /* Fullscreen Canvas Drag Race Overlay — matching inZOI cockpit & arc RPM tachometer */
      #z5-drag-layer {
        position: absolute; inset: 0; z-index: 20; display: none; overflow: hidden;
        background: rgba(12, 14, 18, 0.72); user-select: none; touch-action: none;
      }
      #z5-drag-layer.open { display: block; }
      #z5-drag-canvas { display: block; width: 100%; height: 100%; }
      .z5-drag-hud {
        position: absolute; left: 0; right: 0; top: max(12px, env(safe-area-inset-top, 12px));
        padding: 0 max(16px, env(safe-area-inset-right, 16px)) 0 max(16px, env(safe-area-inset-left, 16px));
        display: flex; justify-content: space-between; align-items: center; gap: 10px; pointer-events: none;
      }
      .z5-drag-hud > * { pointer-events: auto; }
      .z5-drag-prog {
        padding: 8px 16px; width: min(360px, 56vw); border-radius: 999px;
        background: rgba(20, 23, 28, 0.58); backdrop-filter: blur(22px) saturate(1.45); -webkit-backdrop-filter: blur(22px) saturate(1.45);
        border: 1px solid rgba(255,255,255,0.16); box-shadow: 0 10px 26px rgba(0,0,0,0.28);
        display: flex; flex-direction: column; gap: 4px; font-size: 10px; font-weight: 700; font-variant-numeric: tabular-nums;
      }
      .z5-dtrack { position: relative; height: 5px; border-radius: 999px; background: rgba(255,255,255,0.14); }
      .z5-dfill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 999px; background: #4ade80; box-shadow: 0 0 8px rgba(74,222,128,0.55); }
      .z5-dfill.rival { background: #f87171; box-shadow: none; }
      .z5-rpm-dock {
        position: absolute; left: 50%; bottom: max(14px, env(safe-area-inset-bottom, 14px)); transform: translateX(-50%);
        width: 126px; height: 112px; border-radius: 999px; pointer-events: none;
        background: rgba(20, 23, 28, 0.60); backdrop-filter: blur(24px) saturate(1.45); -webkit-backdrop-filter: blur(24px) saturate(1.45);
        border: 1px solid rgba(255,255,255,0.16); box-shadow: 0 12px 32px rgba(0,0,0,0.34);
        display: flex; align-items: center; justify-content: center;
      }
      .z5-rpm-svg { width: 112px; height: 112px; overflow: visible; }
      .z5-rpm-mid {
        position: absolute; inset: 0; display: flex; flex-direction: column;
        align-items: center; justify-content: center; padding-top: 6px; font-variant-numeric: tabular-nums;
      }
      .z5-shift-led {
        position: absolute; top: -18px; padding: 3px 10px; border-radius: 999px; font-size: 9px; font-weight: 800;
        background: rgba(20,23,28,0.64); border: 1px solid rgba(255,255,255,0.16); color: rgba(255,255,255,0.62);
        transition: all 0.1s ease; white-space: nowrap;
      }
      .z5-shift-led.hot { background: rgba(16,185,129,0.88); border-color: #bbf7d0; color: #052e16; box-shadow: 0 0 14px rgba(74,222,128,0.85); }
      .z5-drag-ctrl {
        position: absolute; left: 0; right: 0; bottom: max(16px, env(safe-area-inset-bottom, 16px));
        padding: 0 max(18px, env(safe-area-inset-right, 18px)) 0 max(18px, env(safe-area-inset-left, 18px));
        display: flex; justify-content: space-between; align-items: flex-end; pointer-events: none;
      }
      .z5-dpedal {
        pointer-events: auto; width: 102px; height: 60px; border-radius: 999px;
        background: rgba(20, 23, 28, 0.56); backdrop-filter: blur(22px) saturate(1.45); -webkit-backdrop-filter: blur(22px) saturate(1.45);
        border: 1px solid rgba(255,255,255,0.22); font-weight: 800; font-size: 12px; color: #f8fafc; cursor: pointer;
        display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px;
        box-shadow: 0 10px 26px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.1); outline: none;
      }
      .z5-dpedal small { font-size: 8.5px; opacity: 0.6; font-weight: 600; }
      .z5-dpedal.shift { border-color: rgba(253,230,138,0.38); color: #fde68a; }
      .z5-dpedal.shift.hot { background: rgba(16,185,129,0.52); border-color: #86efac; color: #f0fdf4; box-shadow: 0 0 18px rgba(74,222,128,0.65); }
      .z5-dpedal.gas { border-color: rgba(74,222,128,0.40); }
      .z5-dpedal:active { transform: scale(0.93); }
      .z5-tree {
        position: absolute; left: 50%; top: 17%; transform: translateX(-50%); border-radius: 999px;
        padding: 8px 16px; display: flex; align-items: center; gap: 9px; z-index: 22;
      }
      .z5-lamp { width: 14px; height: 14px; border-radius: 50%; background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.24); }
      .z5-lamp.amber { background: #fbbf24; box-shadow: 0 0 12px #fbbf24; }
      .z5-lamp.green { background: #4ade80; box-shadow: 0 0 16px #4ade80; }
      .z5-lamp.red { background: #f87171; box-shadow: 0 0 16px #f87171; }
      .z5-sum {
        position: absolute; inset: 0; z-index: 25; display: none;
        align-items: center; justify-content: center; background: rgba(12,14,18,0.52);
        backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
      }
      .z5-sum.open { display: flex; }
      .z5-sum-card { width: min(390px, 92vw); padding: 20px; text-align: center; border-radius: 22px; }

      @media (max-width: 760px) {
        .z5-grade-grid, .z5-class-grid { grid-template-columns: 1fr; }
        .z5-rival-grid { grid-template-columns: repeat(3, 1fr); gap: 6px; }
        .z5-rival-thumb { height: 50px; margin-top: 4px; }
        .z5-dpedal { width: 84px; height: 52px; font-size: 11px; }
        .z5-rpm-dock { width: 96px; height: 88px; }
        .z5-rpm-svg { width: 88px; height: 88px; }
      }
    `;
    document.head.appendChild(style);
  }

  function ensureModal() {
    let el = document.getElementById('zone5-hub-backdrop');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'zone5-hub-backdrop';
    el.innerHTML = `
      <div class="z5-stage" role="dialog" aria-modal="true">
        <img class="z5-bg" src="./game-assets/images/zone4_full_bg.webp" alt="" />
        <div class="z5-vignette"></div>
        <div class="z5-top">
          <div class="z5-glass z5-title-pill">
            <span id="z5-title">SPBU MELATI</span>
            <span class="z5-badge" id="z5-badge">24 JAM</span>
          </div>
          <div class="z5-tr" style="flex-direction:column;align-items:flex-end;gap:6px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <div class="z5-glass z5-wallet" id="z5-wallet"></div>
              <button type="button" class="z5-glass z5-close" id="z5-close-btn" aria-label="Tutup">${ICON_CLOSE}</button>
            </div>
            <button type="button" id="z5-kosjek-btn" class="z5-glass z5-switch-btn" style="display:none;background:rgba(52,211,153,0.28);border-color:rgba(52,211,153,0.58);"></button>
          </div>
        </div>
        <div class="z5-body" id="z5-body"></div>

        <div id="z5-drag-layer">
          <canvas id="z5-drag-canvas"></canvas>
          <div class="z5-drag-hud">
            <div class="z5-glass z5-drag-prog">
              <div style="display:flex;justify-content:space-between;"><span id="z5-dl-you">KAMU · 0m</span><span id="z5-dl-time">0.00s</span></div>
              <div class="z5-dtrack"><div class="z5-dfill" id="z5-dfill-you" style="width:0%"></div></div>
              <div class="z5-dtrack"><div class="z5-dfill rival" id="z5-dfill-riv" style="width:0%"></div></div>
            </div>
            <button type="button" class="z5-glass z5-close" id="z5-drag-exit" aria-label="Keluar">${ICON_CLOSE}</button>
          </div>
          <div class="z5-glass z5-tree" id="z5-tree">
            <span class="z5-lamp" id="z5-l1"></span>
            <span class="z5-lamp" id="z5-l2"></span>
            <span class="z5-lamp" id="z5-l3"></span>
            <span class="z5-lamp" id="z5-lg"></span>
            <span style="font-size:11px;font-weight:900;margin-left:4px;" id="z5-tree-txt">SIAP</span>
          </div>
          <div class="z5-rpm-dock">
            <span class="z5-shift-led" id="z5-shift-led">RPM</span>
            <svg class="z5-rpm-svg" viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="8" stroke-linecap="round"
                stroke-dasharray="192.69 289.03" transform="rotate(150 60 60)"/>
              <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(74,222,128,0.52)" stroke-width="8" stroke-linecap="round"
                stroke-dasharray="21.20 289.03" stroke-dashoffset="-150.30" transform="rotate(150 60 60)"/>
              <circle cx="60" cy="60" r="46" fill="none" stroke="rgba(248,113,113,0.55)" stroke-width="8" stroke-linecap="round"
                stroke-dasharray="21.20 289.03" stroke-dashoffset="-171.49" transform="rotate(150 60 60)"/>
              <circle id="z5-rpm-arc" cx="60" cy="60" r="46" fill="none" stroke="#38bdf8" stroke-width="8" stroke-linecap="round"
                stroke-dasharray="20 289.03" transform="rotate(150 60 60)" style="transition:stroke-dasharray 0.06s linear, stroke 0.1s ease;"/>
            </svg>
            <div class="z5-rpm-mid">
              <strong style="font-size:24px;font-weight:800;line-height:0.95;" id="z5-spd-txt">0</strong>
              <span style="font-size:8px;font-weight:700;color:rgba(255,255,255,0.55);letter-spacing:0.6px;margin-top:2px;">KM/J</span>
              <span style="margin-top:4px;font-size:9px;font-weight:800;padding:1px 7px;border-radius:999px;background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.2);" id="z5-gear-txt">G1</span>
            </div>
          </div>
          <div class="z5-drag-ctrl">
            <button type="button" class="z5-dpedal shift" id="z5-btn-shift">GIGI+<small>Spasi / W</small></button>
            <button type="button" class="z5-dpedal gas" id="z5-btn-gas">GAS<small>D / →</small></button>
          </div>
          <div class="z5-sum" id="z5-drag-sum">
            <div class="z5-glass z5-sum-card" id="z5-drag-sum-card"></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(el);
    el.querySelector('#z5-close-btn').addEventListener('click', (e) => { e.currentTarget.blur(); closeModal(); });
    el.querySelector('#z5-kosjek-btn').addEventListener('click', (e) => {
      e.currentTarget.blur();
      if (uiState.mode && typeof G.completeStreetMap2DKosJekStep === 'function') {
        G.completeStreetMap2DKosJekStep(uiState.mode);
      }
      syncKosJekBtn();
      render();
    });
    el.querySelector('#z5-drag-exit').addEventListener('click', (e) => { e.currentTarget.blur(); stopDragRace(); render(); });
    el.querySelector('#z5-body').addEventListener('click', handleBodyClick);
    el.querySelector('#z5-drag-sum').addEventListener('click', (e) => {
      if (e.target.closest('#z5-ds-close')) { stopDragRace(); render(); }
    });
    const gasBtn = el.querySelector('#z5-btn-gas');
    const gasOn = (e) => { if (e.cancelable) e.preventDefault(); gasHeld = true; };
    const gasOff = () => { gasHeld = false; };
    gasBtn.addEventListener('pointerdown', gasOn);
    gasBtn.addEventListener('pointerup', gasOff);
    gasBtn.addEventListener('pointercancel', gasOff);
    gasBtn.addEventListener('pointerleave', gasOff);
    el.querySelector('#z5-btn-shift').addEventListener('pointerdown', (e) => {
      if (e.cancelable) e.preventDefault();
      shiftUp();
    });
    return el;
  }

  function syncWallet() {
    const wEl = document.getElementById('z5-wallet');
    if (!wEl) return;
    if (typeof G.syncModalWalletPill === 'function') {
      G.syncModalWalletPill(wEl, { iconSize: 13, cashColor: '#4ade80', bankColor: '#38bdf8' });
    } else if (typeof G.formatWalletPillsHTML === 'function') {
      wEl.innerHTML = G.formatWalletPillsHTML({ iconSize: 13, cashColor: '#4ade80', bankColor: '#38bdf8' });
    }
  }

  function calcFuelCost(grade, presetPct, fixedPrice, curFuel) {
    const maxAdd = Math.max(0, 100 - curFuel);
    const addPct = Math.min(presetPct, maxAdd);
    const useFixed = fixedPrice !== null && addPct >= presetPct;
    const amount = useFixed
      ? fixedPrice
      : Math.max(2000, Math.round((addPct * grade.perPct) / 500) * 500);
    return { addPct, amount, oversized: fixedPrice !== null && maxAdd < presetPct };
  }

  function buyFuel(gradeId, presetPct, fixedPrice) {
    if (uiState.filling) return;
    if (!G.vehicleState) G.vehicleState = { fuel: 50 };
    const curFuel = Math.round(clamp(Number(G.vehicleState.fuel) || 0, 0, 100));
    if (curFuel >= 99) {
      G.showToast('Tangki sudah penuh');
      return;
    }
    const grade = FUEL_GRADES[gradeId];
    if (!grade) return;
    const { addPct, amount } = calcFuelCost(grade, presetPct, fixedPrice, curFuel);
    if (addPct <= 0) {
      G.showToast('Tangki sudah penuh');
      return;
    }

    const applyRefuel = () => {
      const start = curFuel;
      const target = Math.min(100, curFuel + addPct);
      G.vehicleState.fuelOctane = grade.id;
      G.vehicleState.emptyWarned = false;
      let cur = start;
      clearFillTimer(false);
      uiState.pendingFuelTarget = target;
      uiState.filling = true;
      if (G.sfx && typeof G.sfx.startLoop === 'function') {
        G.sfx.startLoop('spbu_pump', 'vehicle.fuel_pump', { vol: 0.9, fadeMs: 120, isStillWanted: () => !!uiState.filling });
      }
      uiState.fillTimer = setInterval(() => {
        cur = Math.min(target, cur + 3);
        G.vehicleState.fuel = cur;
        const bar = document.getElementById('z5-fuel-bar');
        const txt = document.getElementById('z5-fuel-val');
        if (bar) bar.style.width = `${cur}%`;
        if (txt) txt.textContent = `${Math.round(cur)}%`;
        if (!G.sfx) G.playTone && G.playTone(420 + cur * 3, 0.03, 'sine', 0.025);
        if (cur >= target) {
          clearFillTimer(false);
          if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState();
          if (typeof G.updateBeatDragHud === 'function') G.updateBeatDragHud();
          if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
          if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
          if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.confirm', { vol: 0.85 });
          else G.playTone && G.playTone(760, 0.1, 'triangle', 0.06);
          G.showToast(`${grade.name} penuh ${Math.round(target)}%`);
          render();
        }
      }, 38);
    };

    const chargeAndRefuel = (method) => {
      if (typeof G.pay === 'function') {
        const res = G.pay(amount, {
          allowed: method ? [method] : ['cash', 'qris'],
          preferred: method || 'cash',
          label: `SPBU · ${grade.name} (+${addPct}%)`,
          source: 'fuel'
        });
        if (!res || !res.ok) {
          G.playTone && G.playTone(230, 0.09, 'sawtooth', 0.05);
          G.showToast((res && res.reason) || 'Saldo kurang');
          return;
        }
      }
      if (typeof G.logPhoneTx === 'function') {
        G.logPhoneTx(`${grade.name} (+${addPct}%)`, amount, 'out', { sender: 'SPBU Melati' });
      }
      syncWallet();
      if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
      if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
      applyRefuel();
    };

    if (typeof G.openPaymentPicker === 'function') {
      G.openPaymentPicker({
        shopKey: 'spbu',
        shopName: 'SPBU Melati',
        itemName: `${grade.name} (+${addPct}%)`,
        amount,
        allowed: ['cash', 'qris'],
        onPaid: (method) => chargeAndRefuel(method)
      });
    } else {
      chargeAndRefuel(null);
    }
  }

  function getDragQuotaLeft() {
    const today = Math.max(1, Math.floor(Number(G.sim && G.sim.day) || 1));
    if (uiState.dragStats.dailyDay !== today) {
      uiState.dragStats.dailyDay = today;
      uiState.dragStats.dailyUsed = 0;
      saveDragStats(uiState.dragStats);
    }
    return Math.max(0, MAX_DRAG_PER_DAY - (uiState.dragStats.dailyUsed || 0));
  }

  function startDragRace(cls) {
    if (typeof G.v17IsLandmarkOpen === 'function' && !G.v17IsLandmarkOpen('drag_paddock')) {
      G.playTone && G.playTone(230, 0.08, 'sine', 0.05);
      G.showToast('Arena Drag tutup (buka 10:00–22:00)');
      return;
    }
    if (getDragQuotaLeft() <= 0) {
      G.showToast(`Kuota ${MAX_DRAG_PER_DAY}×/hari habis — lanjut besok`);
      return;
    }
    if (!G.vehicleState) G.vehicleState = { fuel: 50 };
    const fuel = Number(G.vehicleState.fuel) || 0;
    if (fuel < cls.fuelCost) { G.showToast(`BBM kurang (${cls.fuelCost}%)`); return; }
    if ((G.sim.energy || 0) <= cls.energyCost) { G.showToast(`Energi kurang (butuh > ${cls.energyCost}%)`); return; }

    const begin = () => {
      ensureDragSprites();
      gasHeld = false;
      // Consume 1 daily official drag slot immediately on race start (anti-spam / anti-leak)
      const today = Math.max(1, Math.floor(Number(G.sim && G.sim.day) || 1));
      if (uiState.dragStats.dailyDay !== today) {
        uiState.dragStats.dailyDay = today;
        uiState.dragStats.dailyUsed = 0;
      }
      uiState.dragStats.dailyUsed = (uiState.dragStats.dailyUsed || 0) + 1;
      saveDragStats(uiState.dragStats);

      G.vehicleState.fuel = Math.max(0, (Number(G.vehicleState.fuel) || 0) - cls.fuelCost);
      if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState();
      G.sim.energy = Math.max(1, (G.sim.energy || 0) - cls.energyCost);
      G.sim.minutes = (G.sim.minutes || 600) + cls.mins;
      if (typeof G.updateSimHUD === 'function') G.updateSimHUD();

      const info = calcVehicleDragPower(G);
      const rivalReact = [0, 0.26, 0.20, 0.15, 0.12, 0.09, 0.06][cls.lv] || 0.15;
      const rivalLaunchPop = [0, 1.0, 1.5, 2.0, 2.4, 2.8, 3.2][cls.lv] || 1.5;
      dragState = {
        cls,
        info,
        phase: 'countdown', // 'countdown' | 'race' | 'done'
        cdTimer: 0,
        goAt: 2.35,
        raceTime: 0,
        falseStartPenalty: 0,
        playerLaunched: false,
        playerDist: 0,
        playerVel: 0,
        gear: 1,
        rpm: 0.14,
        shiftBoost: 0,
        shiftFeedback: '',
        shiftFbTimer: 0,
        rivalDist: 0,
        rivalVel: 0,
        rivalGear: 1,
        rivalRpm: 0.14,
        rivalBoost: 0,
        rivalShiftPause: 0,
        rivalLaunched: false,
        rivalReact,
        rivalLaunchPop,
        wheelAngle: 0,
        rivalWheelAngle: 0,
        rivalKind: cls.id
      };
      const layer = document.getElementById('z5-drag-layer');
      document.getElementById('z5-drag-sum').classList.remove('open');
      layer.classList.add('open');
      window.addEventListener('keydown', onDragKeyDown, true);
      window.addEventListener('keyup', onDragKeyUp, true);
      window.addEventListener('blur', onDragBlur);
      dragLastTs = performance.now();
      dragRaf = requestAnimationFrame(dragLoop);
    };

    const chargeAndBegin = (method) => {
      if (typeof G.pay === 'function') {
        const res = G.pay(cls.entryFee, {
          allowed: method ? [method] : ['cash', 'qris'],
          preferred: method || 'qris',
          label: `Daftar Drag LV${cls.lv} · ${cls.name}`,
          source: 'drag_race'
        });
        if (!res || !res.ok) {
          G.playTone && G.playTone(230, 0.09, 'sawtooth', 0.05);
          G.showToast((res && res.reason) || 'Saldo kurang');
          return;
        }
      }
      if (typeof G.logPhoneTx === 'function') {
        G.logPhoneTx(`Daftar Drag LV${cls.lv} ${cls.name}`, cls.entryFee, 'out', { sender: 'Arena Drag 402M' });
      }
      syncWallet();
      if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
      if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
      begin();
    };

    if (typeof G.openPaymentPicker === 'function') {
      G.openPaymentPicker({
        shopKey: 'drag_paddock',
        shopName: 'Arena Drag Resmi',
        itemName: `Daftar LV${cls.lv} ${cls.name}`,
        amount: cls.entryFee,
        allowed: ['cash', 'qris'],
        onPaid: (method) => chargeAndBegin(method)
      });
    } else {
      chargeAndBegin(null);
    }
  }

  function shiftUp() {
    if (!dragState || dragState.phase !== 'race') return;
    if (dragState.gear >= 5) return;
    const inSweet = dragState.rpm >= 0.78 && dragState.rpm <= 0.89;
    dragState.gear += 1;
    if (inSweet) {
      dragState.shiftBoost = 0.42;
      dragState.playerVel += 2.6;
      dragState.shiftFeedback = 'PERFECT SHIFT!';
      dragState.shiftFbTimer = 0.72;
      if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('vehicle.rev', { rate: 1.15, vol: 0.9 });
      else G.playTone && G.playTone(760, 0.08, 'triangle', 0.06);
    } else if (dragState.rpm < 0.66) {
      dragState.playerVel = Math.max(0, dragState.playerVel - 3.8);
      dragState.shiftFeedback = 'NGEMPOS!';
      dragState.shiftFbTimer = 0.65;
      G.playTone && G.playTone(200, 0.09, 'sawtooth', 0.05);
    } else if (dragState.rpm <= 0.93) {
      dragState.playerVel += 0.5;
      dragState.shiftFeedback = 'Bagus';
      dragState.shiftFbTimer = 0.5;
      G.playTone && G.playTone(540, 0.06, 'sine', 0.05);
    } else {
      dragState.shiftFeedback = 'TELAT OPER!';
      dragState.shiftFbTimer = 0.6;
      G.playTone && G.playTone(250, 0.08, 'sawtooth', 0.045);
    }
    dragState.rpm = 0.36;
  }

  function onDragKeyDown(e) {
    if (!dragState) return;
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') { gasHeld = true; e.preventDefault(); }
    else if (e.key === ' ' || e.key === 'w' || e.key === 'W') {
      e.preventDefault();
      if (!e.repeat) shiftUp();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      stopDragRace();
      render();
    }
  }

  function onDragKeyUp(e) {
    if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') gasHeld = false;
  }

  function finishDrag(won) {
    if (!dragState || dragState.phase === 'done') return;
    dragState.phase = 'done';
    if (G.sfx && typeof G.sfx.stopLoop === 'function') G.sfx.stopLoop('drag_engine', 200);
    if (dragRaf) { cancelAnimationFrame(dragRaf); dragRaf = null; }
    const ms = Math.round(dragState.raceTime * 1000);
    const { cls } = dragState;
    uiState.dragStats.races += 1;
    if (won) {
      uiState.dragStats.wins += 1;
      if (!Array.isArray(uiState.dragStats.beaten)) uiState.dragStats.beaten = [];
      if (!uiState.dragStats.beaten.includes(cls.id)) uiState.dragStats.beaten.push(cls.id);
      if (cls.distM === 201 && (!uiState.dragStats.best201Ms || ms < uiState.dragStats.best201Ms)) uiState.dragStats.best201Ms = ms;
      if (cls.distM === 402 && (!uiState.dragStats.best402Ms || ms < uiState.dragStats.best402Ms)) uiState.dragStats.best402Ms = ms;
      if (typeof G.earn === 'function') {
        G.earn(cls.prize, { to: 'bank', label: `Juara Drag LV${cls.lv} · ${cls.name}`, source: 'drag_race' });
      }
      if (typeof G.logPhoneTx === 'function') {
        G.logPhoneTx(`Hadiah Drag LV${cls.lv} ${cls.name}`, cls.prize, 'in', { sender: 'Arena Drag 402M' });
      }
      if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('alert.victory', { vol: 0.95 });
      else G.playTone && G.playTone(880, 0.14, 'triangle', 0.08);
      G.showToast(`Kalahkan ${cls.jockey}! Bank +${fmtRp(cls.prize)}`);
    } else {
      if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.error', { vol: 0.95 });
      else G.playTone && G.playTone(210, 0.18, 'sawtooth', 0.06);
      G.showToast('Kalah! Bore Up di Bengkel & isi Pertamax');
    }
    saveDragStats(uiState.dragStats);
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
    syncWallet();

    const remQuota = getDragQuotaLeft();
    const card = document.getElementById('z5-drag-sum-card');
    card.innerHTML = `
      <div style="font-size:20px;font-weight:900;color:${won ? '#4ade80' : '#fca5a5'};">${won ? 'JUARA 1!' : 'KALAH'}</div>
      <div style="font-size:11.5px;color:rgba(255,255,255,0.72);margin:4px 0 12px;">LV${cls.lv} ${cls.name} · ${cls.distM}m · Sisa kuota ${remQuota}/${MAX_DRAG_PER_DAY}</div>
      <div style="padding:10px 12px;border-radius:12px;background:rgba(255,255,255,0.08);margin-bottom:12px;font-size:13px;">
        Waktu: <strong>${(ms / 1000).toFixed(2)}s</strong><br/>
        ${won ? `Hadiah masuk Bank: <strong style="color:#4ade80;">+${fmtRp(cls.prize)}</strong>` : 'Biaya daftar hangus — Bore Up di Bengkel & shift hijau.'}
      </div>
      <button type="button" class="z5-btn accent-gold" style="width:100%;padding:11px;" id="z5-ds-close">Kembali ke Paddock</button>
    `;
    document.getElementById('z5-drag-sum').classList.add('open');
  }

  function dragLoop(ts) {
    if (!dragState || dragState.phase === 'done') return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - dragLastTs) / 1000));
    dragLastTs = ts;
    const d = dragState;

    // Countdown Christmas Tree
    if (d.phase === 'countdown') {
      d.cdTimer += dt;
      if (gasHeld && d.cdTimer < d.goAt - 0.08) {
        d.falseStartPenalty = 0.85;
        d.shiftFeedback = 'FALSE START!';
        d.shiftFbTimer = 0.95;
      }
      const l1 = document.getElementById('z5-l1');
      const l2 = document.getElementById('z5-l2');
      const l3 = document.getElementById('z5-l3');
      const lg = document.getElementById('z5-lg');
      const ttxt = document.getElementById('z5-tree-txt');
      l1.className = 'z5-lamp' + (d.cdTimer > 0.55 ? ' amber' : '');
      l2.className = 'z5-lamp' + (d.cdTimer > 1.15 ? ' amber' : '');
      l3.className = 'z5-lamp' + (d.cdTimer > 1.75 ? ' amber' : '');
      const _lampStage = d.cdTimer > 1.75 ? 3 : (d.cdTimer > 1.15 ? 2 : (d.cdTimer > 0.55 ? 1 : 0));
      if (_lampStage > (d.lastLampStage || 0)) {
        d.lastLampStage = _lampStage;
        if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('vehicle.race_light', { rate: 0.95 + _lampStage * 0.06 });
      }
      if (d.cdTimer >= d.goAt) {
        lg.className = 'z5-lamp green';
        ttxt.textContent = 'GAS!';
        d.phase = 'race';
        if (G.sfx && typeof G.sfx.play === 'function') {
          G.sfx.play('vehicle.countdown_go', { vol: 0.95 });
          G.sfx.play('vehicle.rev', { vol: 0.9 });
        } else {
          G.playTone && G.playTone(880, 0.15, 'triangle', 0.08);
        }
      } else {
        lg.className = 'z5-lamp' + (d.falseStartPenalty > 0 ? ' red' : '');
        ttxt.textContent = d.falseStartPenalty > 0 ? 'TERLALU CEPAT!' : 'SIAP';
      }
    } else if (d.phase === 'race') {
      d.raceTime += dt;
      if (d.shiftBoost > 0) d.shiftBoost = Math.max(0, d.shiftBoost - dt);
      if (d.shiftFbTimer > 0) d.shiftFbTimer = Math.max(0, d.shiftFbTimer - dt);

      const GEAR_MULT = [0, 1.32, 1.12, 0.96, 0.82, 0.70];
      const TOP_BY_GEAR = [0, 14, 23, 33, 44, 55];

      const gearMult = GEAR_MULT[d.gear] || 0.70;
      const topByGear = TOP_BY_GEAR[d.gear] * d.info.power;
      if (d.falseStartPenalty > 0) {
        d.falseStartPenalty = Math.max(0, d.falseStartPenalty - dt);
      } else if (gasHeld) {
        if (!d.playerLaunched) {
          d.playerLaunched = true;
          if (d.raceTime <= 0.22) {
            d.playerVel += 3.0;
            d.shiftFeedback = 'LAUNCH PERFECT!';
            d.shiftFbTimer = 0.7;
            G.playTone && G.playTone(820, 0.09, 'triangle', 0.06);
          }
        }
        const boost = d.shiftBoost > 0 ? 1.18 : 1.0;
        const redlinePenalty = d.rpm > 0.94 ? 0.22 : 1.0;
        d.playerVel = Math.min(topByGear, d.playerVel + (12.8 * d.info.power * gearMult * boost * redlinePenalty) * dt);
        d.rpm = Math.min(1, d.rpm + (0.62 * gearMult) * dt);
      } else {
        d.playerVel = Math.max(0, d.playerVel - 12 * dt);
        d.rpm = Math.max(0.14, d.rpm - 0.85 * dt);
      }
      d.playerDist += d.playerVel * dt;
      d.wheelAngle += d.playerVel * 0.45 * dt;

      // Competitive 5-gear Rival AI (same physics scale as player)
      if (d.raceTime >= d.rivalReact) {
        if (!d.rivalLaunched) {
          d.rivalLaunched = true;
          d.rivalVel += d.rivalLaunchPop;
        }
        if (d.rivalShiftPause > 0) {
          d.rivalShiftPause = Math.max(0, d.rivalShiftPause - dt);
        } else {
          if (d.rivalBoost > 0) d.rivalBoost = Math.max(0, d.rivalBoost - dt);
          const rGm = GEAR_MULT[d.rivalGear] || 0.70;
          const rTop = TOP_BY_GEAR[d.rivalGear] * d.cls.rivalPower;
          const rB = d.rivalBoost > 0 ? 1.14 : 1.0;
          d.rivalVel = Math.min(rTop, d.rivalVel + (13.0 * d.cls.rivalPower * rGm * rB) * dt);
          d.rivalRpm = Math.min(1, d.rivalRpm + (0.62 * rGm) * dt);
          if (d.rivalGear < 5 && d.rivalRpm >= 0.85) {
            d.rivalGear += 1;
            d.rivalBoost = 0.34;
            d.rivalVel += 2.1;
            d.rivalShiftPause = Math.max(0.02, 0.08 - d.cls.lv * 0.01);
            d.rivalRpm = 0.36;
          }
        }
      }
      d.rivalDist += d.rivalVel * dt;
      d.rivalWheelAngle += d.rivalVel * 0.45 * dt;

      if (d.playerDist >= d.cls.distM) { finishDrag(true); return; }
      if (d.rivalDist >= d.cls.distM) { finishDrag(false); return; }
    }

    // Continuous RPM-responsive Drag engine audio (countdown idle + 5-gear acceleration curve)
    if (G.sfx && typeof G.sfx.startLoop === 'function') {
      const _engRate = d.phase === 'countdown'
        ? (gasHeld ? 1.15 : 0.80)
        : (0.82 + clamp(d.rpm, 0, 1) * 1.22 + (d.shiftBoost > 0 ? 0.14 : 0));
      const _engVol = d.phase === 'countdown'
        ? (gasHeld ? 0.95 : 0.56)
        : (0.72 + clamp(d.rpm, 0, 1) * 0.72);
      G.sfx.startLoop('drag_engine', 'vehicle.idle', {
        rate: _engRate,
        vol: _engVol,
        fadeMs: 110,
        isStillWanted: () => !!(dragState && dragState.phase !== 'done')
      });
      G.sfx.setLoopParams('drag_engine', { rate: _engRate, vol: _engVol });
    }

    // Sync HUD + inZOI Arc RPM Tachometer
    document.getElementById('z5-dl-you').textContent = `KAMU · ${Math.round(d.playerDist)}/${d.cls.distM}m`;
    document.getElementById('z5-dl-time').textContent = `${d.raceTime.toFixed(2)}s`;
    document.getElementById('z5-dfill-you').style.width = `${clamp((d.playerDist / d.cls.distM) * 100, 0, 100)}%`;
    document.getElementById('z5-dfill-riv').style.width = `${clamp((d.rivalDist / d.cls.distM) * 100, 0, 100)}%`;
    document.getElementById('z5-gear-txt').textContent = `G${d.gear}`;
    document.getElementById('z5-spd-txt').textContent = `${Math.round(d.playerVel * 3.6)}`;
    const rpmArc = document.getElementById('z5-rpm-arc');
    const inSweet = d.rpm >= 0.78 && d.rpm <= 0.89 && d.gear < 5;
    if (rpmArc) {
      const col = d.rpm > 0.89 ? '#f87171' : (inSweet ? '#4ade80' : '#38bdf8');
      rpmArc.setAttribute('stroke-dasharray', `${(192.69 * clamp(d.rpm, 0, 1)).toFixed(1)} 289.03`);
      rpmArc.setAttribute('stroke', col);
      rpmArc.style.filter = `drop-shadow(0 0 6px ${col}aa)`;
    }
    const led = document.getElementById('z5-shift-led');
    if (led) {
      led.textContent = inSweet ? 'SHIFT!' : (d.rpm > 0.89 ? 'LIMIT' : 'RPM');
      led.className = 'z5-shift-led' + (inSweet ? ' hot' : '');
    }
    const shiftBtn = document.getElementById('z5-btn-shift');
    if (shiftBtn) shiftBtn.classList.toggle('hot', inSweet);

    renderDragCanvas();
    dragRaf = requestAnimationFrame(dragLoop);
  }

  function renderDragCanvas() {
    const canvas = document.getElementById('z5-drag-canvas');
    if (!canvas || !dragState) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const W = Math.max(320, window.innerWidth);
    const H = Math.max(200, window.innerHeight);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sample = dragSprites.strips[0];
    const nw = (sample && sample.naturalWidth) ? sample.naturalWidth : 2760;
    const nh = (sample && sample.naturalHeight) ? sample.naturalHeight : 720;
    const bh = Math.round(H);
    const tw = Math.round(nw * (bh / nh));
    const bt = 0;
    // Start aligned right under the ARENA DRAG 402M truss arch!
    const scrollPx = Math.round(tw * 0.02) + dragState.playerDist * 28;
    const first = Math.floor(scrollPx / tw) - 1;
    for (let t = first; t <= first + Math.ceil(W / tw) + 2; t++) {
      if (sample && sample.complete && sample.naturalWidth) {
        ctx.drawImage(sample, Math.floor(t * tw - scrollPx), bt, tw + 1, bh);
      }
    }

    const scaleF = W / 1280;
    // Exact ground planes matching drag_arena_pano.webp (curb_y 0.754..0.772)
    const rivalY = bt + bh * 0.842;
    const playerY = bt + bh * 0.918;
    const pScreenX = W * 0.25;
    const rScreenX = pScreenX + (dragState.rivalDist - dragState.playerDist) * 28;

    const drawBike = (bikeId, sx, sy, wPx, ang, tiltRad = 0) => {
      const sp = DRAG_BIKES[bikeId] || DRAG_BIKES.beat_drag;
      const pair = dragSprites.veh[sp.id];
      if (!sp || !pair || !pair.body.complete || !pair.body.naturalWidth) return;
      const k = wPx / sp.w;
      const hPx = sp.h * k;
      // Align bottom edge of BOTH spinning tires dead-flat onto asphalt `sy`!
      const tireBottomY = (Math.max(sp.rear.cy, sp.front.cy) + sp.wheelSize * 0.5) * k;
      const yOff = -tireBottomY;
      ctx.save();
      ctx.translate(sx, sy);

      // 3-layer photorealistic grounded shadow (sun from upper right)
      ctx.save();
      ctx.translate(-wPx * 0.025, 2);
      ctx.scale(1, 0.14);
      const aoG = ctx.createRadialGradient(0, 0, wPx * 0.08, 0, 0, wPx * 0.46);
      aoG.addColorStop(0, 'rgba(10,12,16,0.46)');
      aoG.addColorStop(0.55, 'rgba(10,12,16,0.22)');
      aoG.addColorStop(1, 'rgba(10,12,16,0)');
      ctx.fillStyle = aoG;
      ctx.beginPath(); ctx.arc(0, 0, wPx * 0.46, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      [sp.rear, sp.front].forEach((wh) => {
        const wx = (wh.cx - sp.w / 2) * k;
        const pR = Math.max(10, sp.wheelSize * k * 0.58);
        ctx.save();
        ctx.translate(wx, 1);
        ctx.scale(1, 0.24);
        const tG = ctx.createRadialGradient(0, 0, 1, 0, 0, pR);
        tG.addColorStop(0, 'rgba(0,0,0,0.66)');
        tG.addColorStop(0.55, 'rgba(0,0,0,0.30)');
        tG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = tG;
        ctx.beginPath(); ctx.arc(0, 0, pR, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      // Wheelie / launch pitch pivoting right on rear tire contact point!
      if (tiltRad) {
        const rPivotX = (sp.rear.cx - sp.w / 2) * k;
        ctx.translate(rPivotX, 0);
        ctx.rotate(tiltRad);
        ctx.translate(-rPivotX, 0);
      }

      if (pair.wheel.complete && pair.wheel.naturalWidth) {
        const ws = sp.wheelSize * k;
        [sp.rear, sp.front].forEach((wh) => {
          ctx.save();
          ctx.translate((wh.cx - sp.w / 2) * k, wh.cy * k + yOff);
          ctx.rotate(ang);
          ctx.drawImage(pair.wheel, -ws / 2, -ws / 2, ws, ws);
          ctx.restore();
        });
      }
      ctx.drawImage(pair.body, -wPx / 2, yOff, wPx, hPx);
      ctx.restore();
    };

    // Draw finish line banner when close
    const finX = pScreenX + (dragState.cls.distM - dragState.playerDist) * 28;
    if (finX > -40 && finX < W + 40) {
      ctx.save();
      for (let r = 0; r < 10; r++) {
        ctx.fillStyle = r % 2 === 0 ? 'rgba(255,255,255,0.92)' : 'rgba(17,24,39,0.9)';
        ctx.fillRect(finX, bt + bh * 0.77 + r * 14, 14, 14);
      }
      ctx.restore();
    }

    const vibeY = (gasHeld && dragState.phase === 'countdown') ? Math.sin(performance.now() * 0.08) * 1.2 : 0;
    const wheelie = dragState.shiftBoost > 0 ? -0.075 * (dragState.shiftBoost / 0.75) : 0;
    const speedRatio = clamp(dragState.playerVel / 50, 0, 1);

    // 1. Opponent: selected Drag Mob (LV 1..6) with zoom-verified spinning wheels
    drawBike(dragState.rivalKind, rScreenX, rivalY, 176 * scaleF, dragState.rivalWheelAngle, 0);

    // 2. Player: OWN actual motorcycle + OWN selected hero character (Bang Udin / Sawit Man / Legenda Owi)!
    ctx.save();
    ctx.translate(pScreenX, playerY + vibeY);
    // 3-layer photorealistic grounded shadow under player's own motorcycle
    ctx.save();
    ctx.translate(-4, 2);
    ctx.scale(1, 0.14);
    const pAo = ctx.createRadialGradient(0, 0, 14, 0, 0, 92 * scaleF);
    pAo.addColorStop(0, 'rgba(10,12,16,0.48)');
    pAo.addColorStop(0.55, 'rgba(10,12,16,0.22)');
    pAo.addColorStop(1, 'rgba(10,12,16,0)');
    ctx.fillStyle = pAo;
    ctx.beginPath(); ctx.arc(0, 0, 92 * scaleF, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (wheelie) {
      ctx.translate(-34 * scaleF, 0);
      ctx.rotate(wheelie);
      ctx.translate(34 * scaleF, 0);
    }
    let drawnPlayer = false;
    if (dragState.info.isNmax && window.ShowroomSystem && typeof window.ShowroomSystem.drawActiveVehicle2D === 'function') {
      drawnPlayer = window.ShowroomSystem.drawActiveVehicle2D(ctx, 0, 0, scaleF * 1.54, 1, dragState.wheelAngle, 0, speedRatio, 'siang', G.sm2dImages, true);
    }
    if (!drawnPlayer && typeof G._drawModularBeatDrag === 'function') {
      drawnPlayer = G._drawModularBeatDrag(ctx, 0, 0, 172 * scaleF, 1, dragState.wheelAngle, true, 0, speedRatio);
    }
    ctx.restore();
    if (!drawnPlayer) {
      // Safe headless/preload fallback
      drawBike('beat_drag', pScreenX, playerY + vibeY, 192 * scaleF, dragState.wheelAngle, wheelie);
    }

    if (dragState.shiftFbTimer > 0 && dragState.shiftFeedback) {
      ctx.save();
      ctx.font = '900 18px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.lineWidth = 4;
      ctx.strokeText(dragState.shiftFeedback, pScreenX + 20, playerY - 120 * scaleF);
      ctx.fillStyle = dragState.shiftFeedback.includes('PERFECT') ? '#4ade80' : (dragState.shiftFeedback.includes('FALSE') ? '#f87171' : '#fde68a');
      ctx.fillText(dragState.shiftFeedback, pScreenX + 20, playerY - 120 * scaleF);
      ctx.restore();
    }
  }

  function handleBodyClick(e) {
    const fuelBtn = e.target.closest('[data-z5-fuel]');
    if (fuelBtn) {
      const [gradeId, pctStr, priceStr] = fuelBtn.dataset.z5Fuel.split(':');
      buyFuel(gradeId, Number(pctStr), priceStr === 'auto' ? null : Number(priceStr));
      return;
    }
    const bikeBtn = e.target.closest('[data-z5-bike]');
    if (bikeBtn && DRAG_BIKES[bikeBtn.dataset.z5Bike]) {
      const rival = DRAG_BIKES[bikeBtn.dataset.z5Bike];
      uiState.selectedBikeId = rival.id;
      G.playTone && G.playTone(580, 0.04, 'sine', 0.03);
      render();
      return;
    }
    const dragBtn = e.target.closest('[data-z5-drag]');
    if (dragBtn) {
      const rival = DRAG_BIKES[dragBtn.dataset.z5Drag] || DRAG_BIKES[uiState.selectedBikeId] || DRAG_BIKES.beat_drag;
      if (rival) startDragRace(rival);
      return;
    }
    const sw = e.target.closest('[data-z5-switch]');
    if (sw) {
      const nextMode = sw.dataset.z5Switch;
      if (nextMode === 'drag_paddock' && typeof G.v17IsLandmarkOpen === 'function' && !G.v17IsLandmarkOpen('drag_paddock')) {
        G.playTone && G.playTone(230, 0.08, 'sine', 0.05);
        G.showToast('Arena Drag tutup (buka 10:00–22:00)');
        return;
      }
      clearFillTimer(true);
      uiState.mode = nextMode;
      render();
    }
  }

  function syncKosJekBtn() {
    const btn = document.getElementById('z5-kosjek-btn');
    if (!btn) return;
    const ord = G.kosjekState && G.kosjekState.activeOrder;
    const target = ord ? (ord.phase === 'pickup' ? ord.pickup : ord.dropoff) : null;
    if (ord && target && target.id === uiState.mode) {
      btn.style.display = 'inline-flex';
      btn.textContent = ord.phase === 'pickup' ? 'Ambil Order KosJek' : 'Antar Order KosJek';
    } else {
      btn.style.display = 'none';
    }
  }

  function render() {
    if (!uiState.open) return;
    ensureModal();
    syncWallet();
    syncKosJekBtn();
    const titleEl = document.getElementById('z5-title');
    const badgeEl = document.getElementById('z5-badge');
    const bodyEl = document.getElementById('z5-body');
    const fuel = Math.round(clamp(Number(G.vehicleState && G.vehicleState.fuel) || 0, 0, 100));
    const info = calcVehicleDragPower(G);

    if (uiState.mode === 'spbu') {
      titleEl.textContent = 'SPBU MELATI';
      badgeEl.className = 'z5-badge';
      badgeEl.textContent = '24 JAM · TUNAI / QRIS';
      const activeVehObj = (window.ShowroomSystem && typeof window.ShowroomSystem.getActiveVehicle === 'function')
        ? window.ShowroomSystem.getActiveVehicle() : null;
      const spbuVehLabel = (activeVehObj && activeVehObj.name)
        || (G.vehicleMods && typeof G.vehicleMods.getVehicleProfile === 'function' ? G.vehicleMods.getVehicleProfile(info.rawActiveId).name : info.label);
      bodyEl.innerHTML = `
        <div class="z5-glass z5-meter">
          <div class="z5-veh-info">${ICON_FUEL}<span>${spbuVehLabel}</span>${info.isPertamax ? '<span class="z5-chip" style="color:#7dd3fc;">Pertamax +6%</span>' : ''}</div>
          <div class="z5-fuel-bar-wrap">
            <div class="z5-fuel-row"><span>Sisa BBM</span><strong id="z5-fuel-val">${fuel}%</strong></div>
            <div class="z5-fuel-track"><div class="z5-fuel-fill" id="z5-fuel-bar" style="width:${fuel}%"></div></div>
          </div>
        </div>
        <div class="z5-grade-grid">
          ${Object.values(FUEL_GRADES).map((g) => `
            <div class="z5-glass z5-card">
              <div class="z5-card-head">
                <span class="z5-card-title" style="color:${g.accent};">${g.name}</span>
                <span class="z5-chip">${g.ron} · ${g.badge}</span>
              </div>
              <div style="font-size:11px;color:rgba(255,255,255,0.74);">${g.buffTxt}</div>
              <div class="z5-btn-grid">
                ${g.presets.map((p) => {
                  const { amount: cost, oversized } = calcFuelCost(g, p.pct, p.price, fuel);
                  const disabled = fuel >= 99 || uiState.filling || oversized;
                  return `<button type="button" class="z5-btn ${g.id === 'pertamax' ? 'accent-sky' : 'accent-green'}" data-z5-fuel="${g.id}:${p.pct}:${p.price === null ? 'auto' : p.price}" ${disabled ? 'disabled' : ''}><span>${p.label}</span><small>${oversized ? 'Pakai PENUH' : fmtRp(cost)}</small></button>`;
                }).join('')}
              </div>
            </div>`).join('')}
        </div>
        <div class="z5-switch-row">
          <button type="button" class="z5-glass z5-switch-btn" data-z5-switch="drag_paddock">Ke Arena Drag 402M →</button>
        </div>`;
      return;
    }

    titleEl.textContent = 'ARENA DRAG 402M';
    badgeEl.className = 'z5-badge gold';
    const quotaLeft = getDragQuotaLeft();
    badgeEl.textContent = `KUOTA ${quotaLeft}/${MAX_DRAG_PER_DAY} HARI INI · 0 HEAT`;
    const selRival = DRAG_BIKES[uiState.selectedBikeId] || DRAG_BIKES.beat_drag;
    const beatenArr = Array.isArray(uiState.dragStats.beaten) ? uiState.dragStats.beaten : [];
    const bestTxt = uiState.dragStats.best402Ms ? `${(uiState.dragStats.best402Ms / 1000).toFixed(2)}s` : (uiState.dragStats.best201Ms ? `${(uiState.dragStats.best201Ms / 1000).toFixed(2)}s (201m)` : '—');
    const usingFallbackNote = (info.rawActiveId !== 'beat' && !info.isNmax) ? ' <span style="color:#fde68a;">(pakai BeAT)</span>' : '';
    const underpowered = info.power < (selRival.rivalPower - 0.05);
    bodyEl.innerHTML = `
      <div class="z5-glass z5-meter">
        <div class="z5-veh-info">
          <span>Joki: <strong>${info.jockey}</strong> · <strong>${info.label}</strong>${usingFallbackNote}</span>
          <span class="z5-chip" style="color:#fde68a;">Bore Up St.${info.boreUpStage}/4</span>
          <span class="z5-chip">Power ${Math.round(info.power * 100)}%</span>
          ${info.isPertamax ? '<span class="z5-chip" style="color:#7dd3fc;">Pertamax +6%</span>' : ''}
        </div>
        <div style="font-size:11.5px;color:rgba(255,255,255,0.82);">Kuota: <strong style="color:${quotaLeft > 0 ? '#4ade80' : '#fca5a5'};">${quotaLeft}/${MAX_DRAG_PER_DAY}</strong> · Menang: <strong>${uiState.dragStats.wins}</strong> · Best: <strong>${bestTxt}</strong> · BBM: <strong>${fuel}%</strong></div>
      </div>
      <div class="z5-rival-grid">
        ${DRAG_BIKE_LIST.map((bk) => {
          const active = bk.id === selRival.id;
          const wonBefore = beatenArr.includes(bk.id);
          return `<button type="button" class="z5-glass z5-btn ${active ? 'accent-gold' : ''}" data-z5-bike="${bk.id}" style="padding:8px 6px 8px;gap:3px;position:relative;overflow:visible;${active ? 'border-color:rgba(251,191,36,0.88);' : ''}">
            <span style="position:absolute;top:5px;left:6px;font-size:8.5px;font-weight:900;padding:1px 5px;border-radius:999px;background:rgba(0,0,0,0.52);color:${bk.lv >= 5 ? '#fca5a5' : (bk.lv >= 3 ? '#fde68a' : '#86efac')};">LV${bk.lv}</span>
            ${wonBefore ? '<span style="position:absolute;top:5px;right:6px;font-size:8.5px;font-weight:900;color:#4ade80;">✓</span>' : ''}
            <img src="${bk.thumbUri}" alt="${bk.name}" class="z5-rival-thumb"/>
            <span style="font-size:10px;line-height:1.15;">${bk.name}</span>
            <small style="font-size:8.5px;color:#4ade80;">+${fmtRp(bk.prize - bk.entryFee).replace('Rp ','')} net</small>
          </button>`;
        }).join('')}
      </div>
      <div class="z5-glass z5-card" style="flex-direction:row;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:12px 16px;">
        <div>
          <div style="font-size:13.5px;font-weight:900;">Lawan LV ${selRival.lv}: <span style="color:#fde68a;">${selRival.jockey} · ${selRival.name}</span> <span class="z5-chip">${selRival.distM}m</span> <span class="z5-chip" style="color:${underpowered ? '#fca5a5' : '#86efac'};">${selRival.reqHint}</span></div>
          <div style="font-size:11px;color:rgba(255,255,255,0.74);margin-top:2px;">Power Lawan <strong style="color:${underpowered ? '#fca5a5' : '#f8fafc'};">${Math.round(selRival.rivalPower * 100)}%</strong> · Daftar <strong>${fmtRp(selRival.entryFee)}</strong> · BBM -${selRival.fuelCost}% · Energi -${selRival.energyCost}%${underpowered ? ' · <span style="color:#fca5a5;">Bore Up dulu di Bengkel!</span>' : ''}</div>
        </div>
        <div style="display:flex;align-items:center;gap:12px;">
          <div style="text-align:right;line-height:1.1;"><small style="font-size:9px;color:rgba(255,255,255,0.62);">HADIAH BANK</small><div style="font-size:16px;font-weight:900;color:#4ade80;">+${fmtRp(selRival.prize)}</div></div>
          <button type="button" class="z5-btn accent-gold" data-z5-drag="${selRival.id}" style="padding:10px 22px;font-size:12.5px;" ${quotaLeft <= 0 ? 'disabled' : ''}>${quotaLeft > 0 ? 'Tantang!' : 'Kuota Habis'}</button>
        </div>
      </div>
      <div class="z5-switch-row">
        <button type="button" class="z5-glass z5-switch-btn" data-z5-switch="spbu">← Isi BBM di SPBU Melati</button>
      </div>`;
  }

  function openModal(mode = 'spbu') {
    injectStyles();
    const el = ensureModal();
    clearFillTimer();
    stopDragRace();
    uiState.mode = mode === 'drag_paddock' ? 'drag_paddock' : 'spbu';
    uiState.open = true;
    if (G.streetWorld) G.streetWorld.shopOpen = true;
    el.classList.add('open');
    render();
    G.playTone && G.playTone(540, 0.06, 'sine', 0.04);
  }

  function closeModal() {
    clearFillTimer(true);
    stopDragRace();
    uiState.open = false;
    const el = document.getElementById('zone5-hub-backdrop');
    if (el) el.classList.remove('open');
    if (G.streetWorld) G.streetWorld.shopOpen = false;
  }

  function resetDragStats() {
    uiState.dragStats = { wins: 0, races: 0, best201Ms: null, best402Ms: null, beaten: [], dailyDay: 1, dailyUsed: 0 };
    saveDragStats(uiState.dragStats);
  }

  window.addEventListener('keydown', (e) => {
    if (!uiState.open || dragState) return;
    if (e.key === 'Escape') {
      const qris = document.getElementById('qris-pay-backdrop');
      if (qris && qris.classList.contains('open')) return;
      const bag = document.getElementById('kos-bag-backdrop');
      if (bag && bag.classList.contains('open')) return;
      if (G.phoneState && G.phoneState.open) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      closeModal();
    }
  });

  injectStyles();
  window.openSpbuModal = () => openModal('spbu');
  window.openDragRaceModal = () => openModal('drag_paddock');

  G.zone5Hub = { openModal, closeModal, resetDragStats, FUEL_GRADES, DRAG_CLASSES, calcVehicleDragPower };
}
