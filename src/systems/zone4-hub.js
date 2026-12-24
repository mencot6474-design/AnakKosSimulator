import { createAngkotMinigame } from './angkot-minigame.js';

// ============================================================================
// Module: src/systems/zone4-hub.js
// Zona 4 (id: 3) — Fullscreen Interactive POV matching #v19-mbg-ui (inZOI Dark Frosted Glass):
// - Zero hover wireframe boxes on photo hitzones
// - Unified Top-Left (Title + Badge + Speech Bubble) & Top-Right (Wallet + Lapar + Energi + Close)
// - Floating dark-glass item cards with pointer stem & glowing dot
// ============================================================================

const ATM_MINIMARKET_FEE = 3500;
const DEPOSIT_DAILY_RATE = 0.005; // +0.5%/day credited to Bank on sleep

const ICON_FORK = '<svg class="z4-mini-ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8.1 2v6.5c0 1.4-1.1 2.5-2.5 2.5H5v11H3V11h-.6C1.1 11 0 9.9 0 8.5V2h2v5h1V2h2v5h1V2h2.1zM16 2c-2.2 0-4 1.8-4 4.5 0 2.1 1.2 3.9 3 4.3V22h2V10.8c1.8-.4 3-2.2 3-4.3C20 3.8 18.2 2 16 2z" transform="translate(2 0)"/></svg>';
const ICON_BOLT = '<svg class="z4-mini-ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>';

// Coordinates (% of 1280x720 16:9 POV frame) aligned 1:1 to pov_pasar_melati.webp
const PASAR_ITEMS = [
  { id: 'pasar_sayur', name: 'Sayur Kangkung', price: 5000, stat: '+18% Lapar', icon: 'fork', x: 12.0, cardTop: 83.2, hit: { l: 3.5, t: 46, w: 17, h: 36 } },
  { id: 'pasar_bumbu', name: 'Bumbu Dapur', price: 6000, stat: '+10% Lapar', icon: 'fork', x: 29.8, cardTop: 83.2, hit: { l: 21, t: 62, w: 17, h: 20 } },
  { id: 'pasar_ayam', name: 'Ayam Segar', price: 28000, stat: '+46% Lapar', icon: 'fork', x: 49.8, cardTop: 83.2, hit: { l: 38.5, t: 62, w: 22.5, h: 20 } },
  { id: 'pasar_buah', name: 'Pisang & Jeruk', price: 12000, stat: '+16% Lapar', icon: 'fork', x: 69.5, cardTop: 83.2, hit: { l: 61.5, t: 54, w: 16, h: 28 } },
  { id: 'pasar_tahu_tempe', name: 'Tahu & Tempe', price: 8000, stat: '+28% Lapar', icon: 'fork', x: 86.8, cardTop: 83.2, hit: { l: 77.5, t: 60, w: 19, h: 22 } }
];

// Coordinates (% of 1280x720 16:9 POV frame) aligned 1:1 to pov_minimarket.webp
const MINIMARKET_ITEMS = [
  { id: 'mm_sandwich', name: 'Sandwich & Onigiri', shortName: 'Sandwich', price: 18000, stat: '+34% Lapar', icon: 'fork', x: 22.2, cardTop: 84.0, hit: { l: 17, t: 65, w: 15.5, h: 18 } },
  { id: 'air', name: 'Air Mineral', price: 5000, stat: '+12% Energi', icon: 'bolt', x: 34.4, cardTop: 84.0, hit: { l: 33, t: 56, w: 6.5, h: 26 } },
  { id: 'mm_teh_botol', name: 'Teh Botol', price: 6000, stat: '+14% Energi', icon: 'bolt', x: 43.2, cardTop: 84.0, hit: { l: 40.5, t: 57, w: 7, h: 25 } },
  { id: 'mm_susu_cokelat', name: 'Susu Cokelat', price: 9000, stat: '+18% Energi', icon: 'bolt', x: 52.0, cardTop: 84.0, hit: { l: 48.5, t: 61, w: 5.5, h: 21 } },
  { id: 'susu', name: 'Susu Putih', price: 8500, stat: '+22% Energi', icon: 'bolt', x: 60.8, cardTop: 84.0, hit: { l: 54.0, t: 61, w: 5.5, h: 21 } },
  { id: 'snack', name: 'Keripik', price: 12000, stat: '+20% Lapar', icon: 'fork', x: 69.6, cardTop: 84.0, hit: { l: 60.5, t: 58, w: 12.5, h: 24 } },
  { id: 'mm_kopi_kaleng', name: 'Kopi Kaleng', price: 10000, stat: '+28% Energi', icon: 'bolt', x: 78.6, cardTop: 84.0, hit: { l: 73.5, t: 64, w: 6, h: 18 } }
];

const ANGKOT_ROUTES = [
  { id: 'short', name: 'Pasar – Kos Melati', stops: 4, fuel: 8, energy: 10, mins: 45, pay: 28000 },
  { id: 'mid', name: 'Pasar – Raya Melati', stops: 5, fuel: 13, energy: 16, mins: 70, pay: 45000 },
  { id: 'long', name: 'Pasar – Terminal Kota', stops: 6, fuel: 19, energy: 24, mins: 105, pay: 68000 }
];

const ATM_PRESETS = [50000, 100000, 200000, 500000];
const DEPOSIT_PRESETS = [100000, 250000, 500000, 1000000];

const BG_MAP = {
  pasar: './game-assets/images/pov_pasar_melati.webp',
  minimarket: './game-assets/images/pov_minimarket.webp',
  bank: './game-assets/images/pov_bank_melati.webp',
  pangkalan_angkot: './game-assets/images/zone3_full_bg.webp'
};

function fmtRp(n) {
  return 'Rp ' + Math.max(0, Math.round(Number(n) || 0)).toLocaleString('id-ID');
}

function fmtShort(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1).replace('.', ',') + 'jt';
  if (n >= 1000) return Math.round(n / 1000) + 'rb';
  return String(n);
}

export function initZone4Hub(G) {
  const uiState = {
    open: false,
    mode: null,
    panel: null,
    speech: '',
    run: null,
    runTimer: null
  };

  let angkotGame = null;
  function getAngkotGame() {
    if (angkotGame) return angkotGame;
    angkotGame = createAngkotMinigame(G, {
      onComplete: ({ route, totalCash }) => {
        if (G.vehicleState) {
          G.vehicleState.fuel = Math.max(0, (G.vehicleState.fuel || 0) - route.fuel);
          if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState();
        }
        G.sim.energy = Math.max(1, (G.sim.energy || 0) - route.energy);
        G.sim.minutes = (G.sim.minutes || 480) + route.mins;
        if (totalCash > 0 && typeof G.earn === 'function') {
          G.earn(totalCash, { to: 'cash', label: `Angkot · ${route.name}`, source: 'angkot' });
        }
        if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
        if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
        G.showToast(`Setoran Tunai +${fmtRp(totalCash)}`);
      },
      onCancel: () => {
        uiState.run = null;
        render();
      },
      onRestart: (route) => {
        uiState.run = null;
        startAngkotRoute(route);
      },
      onClose: () => {
        uiState.run = null;
        render();
      }
    });
    return angkotGame;
  }

  function injectStyles() {
    if (document.getElementById('zone4-hub-styles')) return;
    const style = document.createElement('style');
    style.id = 'zone4-hub-styles';
    style.textContent = `
      #zone4-hub-backdrop {
        position: fixed; inset: 0; z-index: 445;
        display: none; overflow: hidden;
        background: rgba(12, 16, 22, 0.36);
        font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
        color: #f8fafc;
        user-select: none;
      }
      #zone4-hub-backdrop.open { display: block; }

      .z4-stage { position: absolute; inset: 0; width: 100%; height: 100%; overflow: hidden; }
      .z4-bg {
        position: absolute; inset: 0; width: 100%; height: 100%;
        object-fit: cover; object-position: center center;
        pointer-events: none;
      }
      .z4-top-grad {
        position: absolute; left: 0; right: 0; top: 0; height: 110px;
        background: linear-gradient(180deg, rgba(12, 16, 22, 0.42) 0%, rgba(12, 16, 22, 0) 100%);
        pointer-events: none; z-index: 2;
      }
      .z4-bot-grad {
        position: absolute; left: 0; right: 0; bottom: 0; height: 24%;
        background: linear-gradient(0deg, rgba(12, 16, 22, 0.36) 0%, rgba(12, 16, 22, 0) 100%);
        pointer-events: none; z-index: 2;
      }

      /* Shared inZOI true frosted glassmorphism surface (--ig-* tokens) */
      .z4-glass {
        background: var(--ig-surface-panel, rgba(20, 24, 32, 0.62));
        backdrop-filter: var(--ig-blur-panel, blur(18px) saturate(140%));
        -webkit-backdrop-filter: var(--ig-blur-panel, blur(18px) saturate(140%));
        border: 1px solid var(--ig-bd-panel, rgba(255, 255, 255, 0.30));
        box-shadow: var(--ig-shadow-pill, 0 8px 24px rgba(0, 0, 0, 0.24), inset 0 1px 0 rgba(255, 255, 255, 0.30));
        border-radius: 999px;
        color: #ffffff;
      }

      /* TOP-LEFT: Title Pill + Badge + Speech Bubble (exact MBG layout) */
      .z4-tl {
        position: absolute;
        top: max(16px, env(safe-area-inset-top, 16px));
        left: max(18px, env(safe-area-inset-left, 18px));
        display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
        z-index: 20; pointer-events: none;
      }
      .z4-title-pill {
        display: inline-flex; align-items: center; gap: 10px;
        padding: 9px 14px 9px 16px;
        font-size: 14.5px; font-weight: 800; letter-spacing: 0.4px;
        pointer-events: auto;
      }
      .z4-badge {
        display: inline-flex; align-items: center;
        padding: 3px 10px; border-radius: 999px;
        background: rgba(167, 243, 208, 0.22);
        border: 1px solid rgba(167, 243, 208, 0.55);
        color: #d1fae5; font-size: 10.5px; font-weight: 800; letter-spacing: 0.35px;
      }
      .z4-badge.blue {
        background: rgba(196, 181, 253, 0.22);
        border-color: rgba(196, 181, 253, 0.55);
        color: #ede9fe;
      }
      .z4-badge.gold {
        background: rgba(253, 186, 116, 0.22);
        border-color: rgba(253, 186, 116, 0.55);
        color: #ffedd5;
      }
      .z4-speech-pill {
        position: relative;
        display: inline-flex; align-items: flex-start;
        max-width: 280px; padding: 9px 13px;
        border-radius: 13px !important;
        font-size: 12px; font-weight: 600; line-height: 1.38;
        color: rgba(255,255,255,0.95);
      }
      .z4-speech-pill:empty { display: none; }
      .z4-speech-pill::before {
        content: ''; position: absolute; left: 22px; top: -6px;
        width: 10px; height: 10px;
        background: var(--ig-surface-panel, rgba(20, 24, 32, 0.68));
        border-left: 1px solid rgba(255,255,255,0.28);
        border-top: 1px solid rgba(255,255,255,0.28);
        transform: rotate(45deg);
      }

      /* TOP-RIGHT: Unified Telemetry Glass Bar (exact MBG layout) */
      .z4-tr {
        position: absolute;
        top: max(16px, env(safe-area-inset-top, 16px));
        right: max(18px, env(safe-area-inset-right, 18px));
        z-index: 20;
      }
      .z4-tr-bar {
        display: inline-flex; align-items: center; gap: 11px;
        padding: 7px 10px 7px 14px;
      }
      .z4-stat-item {
        display: inline-flex; align-items: center; gap: 6px;
        font-size: 12.5px; font-weight: 700; white-space: nowrap;
      }
      .z4-div { width: 1px; height: 18px; background: rgba(255,255,255,0.18); }
      .z4-mini-ic { width: 13px; height: 13px; opacity: 0.85; flex-shrink: 0; }
      .z4-bar-col { display: flex; flex-direction: column; gap: 3px; min-width: 42px; }
      .z4-bar-col strong { font-size: 11.5px; line-height: 1; }
      .z4-track {
        width: 42px; height: 4px; border-radius: 999px;
        background: rgba(255,255,255,0.18); overflow: hidden; display: block;
      }
      .z4-fill {
        display: block; height: 100%; border-radius: 999px;
        background: linear-gradient(90deg, #34d399, #10b981);
        transition: width 0.25s ease;
      }
      .z4-close-btn {
        width: 30px; height: 30px; border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.28);
        background: rgba(255,255,255,0.10); color: #fff;
        display: inline-flex; align-items: center; justify-content: center;
        cursor: pointer; padding: 0; outline: none !important;
        transition: background 0.15s ease, transform 0.12s ease;
      }
      .z4-close-btn svg { width: 15px; height: 15px; }
      .z4-close-btn:hover { background: rgba(239,68,68,0.72); border-color: rgba(255,255,255,0.5); }
      .z4-close-btn:active { transform: scale(0.93); }

      /* Invisible hitzones — ZERO hover box/border/glow per user request */
      .z4-hit {
        position: absolute; z-index: 8;
        background: transparent !important;
        border: 0 !important;
        box-shadow: none !important;
        outline: none !important;
        cursor: pointer;
        padding: 0; margin: 0;
      }
      .z4-hit:hover, .z4-hit:focus, .z4-hit:focus-visible, .z4-hit:active {
        background: transparent !important;
        border: 0 !important;
        box-shadow: none !important;
        outline: none !important;
      }

      /* Responsive bottom-anchored frosted glass card row (never clips off-screen or collides horizontally!) */
      .z4-cards-row {
        position: absolute;
        left: 50%;
        bottom: max(12px, env(safe-area-inset-bottom, 12px));
        transform: translateX(-50%);
        z-index: 15;
        display: grid;
        align-items: stretch;
        gap: 10px;
        width: min(1080px, calc(100vw - 24px));
        pointer-events: none;
      }
      .z4-cards-row.cols-5 { grid-template-columns: repeat(5, minmax(0, 1fr)); }
      .z4-cards-row.cols-7 { grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 8px; width: min(1160px, calc(100vw - 20px)); }

      /* Floating inZOI Frosted Glass Item Cards (--ig-* glassmorphism) */
      .z4-item-card {
        position: relative;
        min-width: 0;
        padding: 9px 11px;
        border-radius: 15px;
        background: var(--ig-surface-panel, rgba(20, 24, 32, 0.62));
        backdrop-filter: blur(18px) saturate(140%);
        -webkit-backdrop-filter: blur(18px) saturate(140%);
        border: 1px solid var(--ig-bd-card, rgba(255, 255, 255, 0.28));
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.26);
        color: #ffffff;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        transition: transform 0.16s ease, border-color 0.16s ease;
        pointer-events: auto;
      }
      .z4-item-card:hover, .z4-item-card.is-hot {
        transform: translateY(-3px);
        border-color: rgba(167, 243, 208, 0.82);
      }
      .z4-item-card.is-blue:hover, .z4-item-card.is-blue.is-hot {
        border-color: rgba(196, 181, 253, 0.85);
      }
      .z4-item-card.mm-compact {
        padding: 7px 8px;
        border-radius: 12px;
      }
      .z4-card-title {
        font-size: 12px; font-weight: 800; line-height: 1.2;
        color: #ffffff; margin-bottom: 3px;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      }
      .z4-item-card.mm-compact .z4-card-title { font-size: 10.2px; margin-bottom: 2px; }
      .z4-card-bonus {
        display: inline-flex; align-items: center; gap: 4px;
        font-size: 10.5px; font-weight: 600; color: rgba(255,255,255,0.78);
        margin-bottom: 7px; white-space: nowrap;
      }
      .z4-item-card.mm-compact .z4-card-bonus { font-size: 9px; margin-bottom: 5px; }
      .z4-card-foot {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
      }
      .z4-card-price { font-size: 12px; font-weight: 800; color: #ffffff; white-space: nowrap; }
      .z4-item-card.mm-compact .z4-card-price { font-size: 10px; }
      .z4-buy-btn {
        padding: 4px 11px; border-radius: 999px;
        border: 1px solid rgba(167, 243, 208, 0.55);
        background: rgba(167, 243, 208, 0.26);
        color: #ffffff; font-size: 10.5px; font-weight: 800;
        cursor: pointer; outline: none !important;
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.28);
        transition: transform 0.12s ease, background 0.14s ease;
      }
      .z4-buy-btn.blue {
        border-color: rgba(196, 181, 253, 0.58);
        background: rgba(196, 181, 253, 0.26);
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.28);
      }
      .z4-item-card.mm-compact .z4-buy-btn { padding: 3px 7px; font-size: 9.2px; }
      .z4-buy-btn:hover { background: rgba(167, 243, 208, 0.42); }
      .z4-buy-btn.blue:hover { background: rgba(196, 181, 253, 0.42); }
      .z4-buy-btn:active { transform: scale(0.94); }

      /* Pointer stem rising cleanly UP from card to the real object on the table */
      .z4-stem-up {
        position: absolute; left: 50%; bottom: 100%;
        width: 1.5px; height: 22px; transform: translateX(-50%);
        background: linear-gradient(0deg, rgba(255,255,255,0.72), rgba(167,243,208,0.92));
        pointer-events: none;
      }
      .z4-stem-up.blue {
        background: linear-gradient(0deg, rgba(255,255,255,0.72), rgba(196,181,253,0.92));
      }
      .z4-dot {
        position: absolute; left: 50%; top: -5px;
        width: 9px; height: 9px; transform: translateX(-50%);
        border-radius: 999px; background: #6ee7b7; border: 2px solid #ffffff;
        box-shadow: 0 0 0 4px rgba(167, 243, 208, 0.30), 0 0 12px rgba(110, 231, 183, 0.65);
      }
      .z4-stem-up.blue .z4-dot {
        background: #c4b5fd;
        box-shadow: 0 0 0 4px rgba(196, 181, 253, 0.30), 0 0 12px rgba(196, 181, 253, 0.65);
      }

      /* Floating inZOI glass pill badges for Bank/ATM objects (zero hover box) */
      .z4-obj-btn {
        position: absolute; z-index: 16; transform: translate(-50%, -50%);
        display: inline-flex; align-items: center; gap: 6px;
        padding: 7px 13px; border-radius: 999px;
        background: var(--ig-surface-panel, rgba(20, 24, 32, 0.62));
        backdrop-filter: blur(18px) saturate(140%);
        -webkit-backdrop-filter: blur(18px) saturate(140%);
        border: 1px solid rgba(255, 255, 255, 0.32);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.28);
        color: #ffffff; font-size: 11px; font-weight: 800; letter-spacing: 0.2px;
        cursor: pointer; outline: none !important; white-space: nowrap;
        transition: transform 0.14s ease, border-color 0.14s ease;
      }
      .z4-obj-btn:hover { transform: translate(-50%, calc(-50% - 2px)); border-color: rgba(167, 243, 208, 0.85); }
      .z4-obj-dot {
        width: 7px; height: 7px; border-radius: 999px; background: #c4b5fd;
        box-shadow: 0 0 8px rgba(196,181,253,0.85);
      }
      .z4-obj-dot.green { background: #6ee7b7; box-shadow: 0 0 8px rgba(110,231,183,0.85); }
      .z4-obj-dot.gold { background: #fdba74; box-shadow: 0 0 8px rgba(253,186,116,0.85); }

      /* Bottom floating inZOI frosted glass dock (Bank Melati) */
      .z4-dock {
        position: absolute; left: 50%; bottom: max(16px, env(safe-area-inset-bottom, 16px));
        transform: translateX(-50%); z-index: 22;
        display: inline-flex; align-items: center; gap: 6px;
        padding: 6px; border-radius: 999px;
      }
      .z4-dock-btn {
        padding: 8px 16px; border-radius: 999px; border: 1px solid transparent;
        background: transparent; color: rgba(255,255,255,0.86);
        font-size: 12px; font-weight: 700; cursor: pointer; outline: none !important;
        white-space: nowrap; transition: background 0.15s ease, color 0.15s ease;
      }
      .z4-dock-btn:hover { background: rgba(255,255,255,0.12); color: #fff; }
      .z4-dock-btn.active {
        background: linear-gradient(180deg, #34d399 0%, #10b981 100%);
        border-color: rgba(167, 243, 208, 0.5);
        color: #fff; box-shadow: 0 4px 14px rgba(16,185,129,0.35);
      }

      /* Floating inZOI frosted glass side sheet (ATM / Deposito / Mutasi) */
      .z4-sheet {
        position: absolute; right: max(18px, env(safe-area-inset-right, 18px));
        bottom: 76px; z-index: 26;
        display: flex; flex-direction: column;
        width: min(356px, 92vw); max-height: calc(100dvh - 156px);
        padding: 14px 16px; border-radius: 20px;
        background: var(--ig-surface-panel, rgba(20, 24, 32, 0.68));
        backdrop-filter: blur(20px) saturate(145%);
        -webkit-backdrop-filter: blur(20px) saturate(145%);
        border: 1px solid var(--ig-bd-panel, rgba(255, 255, 255, 0.30));
        box-shadow: var(--ig-shadow-panel, 0 18px 46px rgba(0,0,0,0.40), inset 0 1px 0 rgba(255,255,255,0.28));
        color: #ffffff;
      }
      .z4-sheet.left { right: auto; left: max(18px, env(safe-area-inset-left, 18px)); bottom: 76px; }
      .z4-sheet.mm-atm { bottom: 132px; max-height: calc(100dvh - 208px); }
      .z4-sheet-head {
        display: flex; align-items: center; justify-content: space-between;
        flex-shrink: 0;
        gap: 8px; margin-bottom: 10px;
      }
      .z4-sheet-body {
        flex: 1 1 auto; min-height: 0;
        overflow-y: auto; -webkit-overflow-scrolling: touch;
        padding-right: 2px;
      }
      .z4-sheet-title { font-size: 13px; font-weight: 800; letter-spacing: 0.2px; }
      .z4-sheet-close {
        width: 26px; height: 26px; border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.24); background: rgba(255,255,255,0.10);
        color: #fff; font-size: 12px; font-weight: 800; cursor: pointer; outline: none !important;
      }
      .z4-stat-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .z4-stat {
        padding: 9px 11px; border-radius: 11px;
        background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
      }
      .z4-stat small { display: block; font-size: 10px; color: rgba(255,255,255,0.65); font-weight: 600; }
      .z4-stat strong { display: block; font-size: 13.5px; margin-top: 2px; font-weight: 800; }
      .z4-sub-lbl { font-size: 10.5px; font-weight: 700; color: rgba(255,255,255,0.72); margin-top: 10px; }
      .z4-amt-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; margin-top: 6px; }
      .z4-pill-btn {
        padding: 7px 12px; border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.2);
        background: rgba(255,255,255,0.12); color: #fff;
        font-size: 11.5px; font-weight: 800; cursor: pointer; outline: none !important;
        transition: filter 0.14s ease, transform 0.12s ease;
      }
      .z4-pill-btn.green {
        background: rgba(167, 243, 208, 0.24);
        border-color: rgba(167, 243, 208, 0.55); color: #ecfdf5;
      }
      .z4-pill-btn.blue {
        background: rgba(196, 181, 253, 0.24);
        border-color: rgba(196, 181, 253, 0.55); color: #f5f3ff;
      }
      .z4-pill-btn.gold {
        background: rgba(253, 186, 116, 0.26);
        border-color: rgba(253, 186, 116, 0.58); color: #ffedd5;
      }
      .z4-pill-btn:hover { filter: brightness(1.08); }
      .z4-pill-btn:active { transform: scale(0.96); }
      .z4-pill-btn:disabled { opacity: 0.42; cursor: not-allowed; }
      .z4-tx {
        display: flex; justify-content: space-between; align-items: center; gap: 10px;
        padding: 7px 6px; border-bottom: 1px solid rgba(255,255,255,0.08);
        font-size: 11.5px;
      }
      .z4-tx > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .z4-tx > strong { flex-shrink: 0; white-space: nowrap; }
      .z4-tx:last-child { border-bottom: 0; }

      /* Pangkalan Angkot bottom frosted glass tray */
      .z4-angkot-tray {
        position: absolute; left: 50%; bottom: max(18px, env(safe-area-inset-bottom, 18px));
        transform: translateX(-50%); z-index: 22;
        width: min(820px, 94vw); padding: 14px 16px; border-radius: 18px;
      }
      .z4-ak-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 9px; }
      .z4-ak-card {
        padding: 10px 12px; border-radius: 13px;
        background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.14);
        display: flex; flex-direction: column; gap: 4px;
      }
      .z4-ak-name { font-size: 12px; font-weight: 800; }
      .z4-ak-meta { font-size: 10px; color: rgba(255,255,255,0.72); }
      .z4-ak-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 5px; }
      .z4-prog { height: 9px; border-radius: 999px; background: rgba(255,255,255,0.15); overflow: hidden; margin: 8px 0; }
      .z4-prog-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg,#34d399,#10b981); transition: width 0.2s ease; }

      @media (max-width: 960px), (max-height: 500px) {
        .z4-tl { top: max(8px, env(safe-area-inset-top, 8px)); left: max(10px, env(safe-area-inset-left, 10px)); gap: 5px; }
        .z4-tr { top: max(8px, env(safe-area-inset-top, 8px)); right: max(10px, env(safe-area-inset-right, 10px)); }
        .z4-title-pill { padding: 6px 10px 6px 12px; font-size: 11.5px; gap: 7px; }
        .z4-badge { font-size: 9px; padding: 2px 7px; }
        .z4-tr-bar { gap: 7px; padding: 5px 7px 5px 10px; }
        .z4-stat-item { font-size: 10.5px; gap: 4px; }
        .z4-bar-col { min-width: 34px; }
        .z4-track { width: 34px; }
        .z4-close-btn { width: 26px; height: 26px; }
        .z4-speech-pill { display: none; }

        .z4-cards-row {
          bottom: max(8px, env(safe-area-inset-bottom, 8px));
          width: calc(100vw - max(16px, env(safe-area-inset-left, 8px)) - max(16px, env(safe-area-inset-right, 8px)));
          gap: 6px;
        }
        .z4-cards-row.cols-7 { gap: 5px; }
        .z4-item-card { padding: 6px 7px; border-radius: 11px; }
        .z4-item-card.mm-compact { padding: 5px 6px; border-radius: 10px; }
        .z4-card-title { font-size: 10px; margin-bottom: 2px; }
        .z4-item-card.mm-compact .z4-card-title { font-size: 9.2px; }
        .z4-card-bonus { font-size: 8.8px; margin-bottom: 4px; }
        .z4-item-card.mm-compact .z4-card-bonus { font-size: 8px; margin-bottom: 4px; gap: 2px; }
        .z4-card-price { font-size: 10px; }
        .z4-item-card.mm-compact .z4-card-price { font-size: 9.2px; }
        .z4-buy-btn { padding: 3px 8px; font-size: 9.2px; white-space: nowrap; }
        .z4-item-card.mm-compact .z4-buy-btn { padding: 2.5px 6px; font-size: 8.5px; }
        .z4-stem-up { height: 12px; }
        .z4-dot { width: 7px; height: 7px; top: -4px; }
        .z4-dock { bottom: max(8px, env(safe-area-inset-bottom, 8px)); padding: 4px; gap: 4px; }
        .z4-dock-btn { padding: 6px 11px; font-size: 10.8px; }
        .z4-sheet,
        .z4-sheet.left {
          top: calc(max(8px, env(safe-area-inset-top, 8px)) + 48px);
          bottom: calc(max(8px, env(safe-area-inset-bottom, 8px)) + 50px);
          max-height: none;
          width: min(350px, calc(100vw - 24px));
          padding: 10px 12px;
          border-radius: 16px;
        }
        .z4-sheet.left { left: max(10px, env(safe-area-inset-left, 10px)); right: auto; }
        .z4-sheet.mm-atm { bottom: calc(max(8px, env(safe-area-inset-bottom, 8px)) + 86px); }
        .z4-sheet-head { margin-bottom: 7px; }
        .z4-sheet-title { font-size: 12px; }
        .z4-sheet-close { width: 24px; height: 24px; font-size: 11px; }
        .z4-stat { padding: 6px 9px; }
        .z4-stat strong { font-size: 12px; }
        .z4-sub-lbl { margin-top: 7px; font-size: 10px; }
        .z4-pill-btn { padding: 6px 10px; font-size: 10.8px; }
        .z4-tx { padding: 5.5px 4px; font-size: 10.8px; }
        .z4-ak-grid { grid-template-columns: 1fr; }
      }
      @media (max-width: 720px) {
        .z4-item-card.mm-compact .z4-card-bonus { display: none; }
        .z4-item-card.mm-compact .z4-card-foot { flex-direction: column; align-items: stretch; gap: 3px; text-align: center; }
        .z4-item-card.mm-compact .z4-buy-btn { width: 100%; padding: 3px 4px; }
      }
    `;
    document.head.appendChild(style);
  }

  function clearRunTimer() {
    if (uiState.runTimer) { clearInterval(uiState.runTimer); uiState.runTimer = null; }
  }

  function ensureModal() {
    let el = document.getElementById('zone4-hub-backdrop');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'zone4-hub-backdrop';
    el.innerHTML = `
      <div class="z4-stage" role="dialog" aria-modal="true">
        <img class="z4-bg" id="z4-bg-img" alt="" />
        <div class="z4-top-grad"></div>
        <div class="z4-bot-grad"></div>

        <div class="z4-tl">
          <div class="z4-glass z4-title-pill">
            <span id="z4-title"></span>
            <span class="z4-badge" id="z4-badge"></span>
          </div>
          <div class="z4-glass z4-speech-pill" id="z4-speech" role="status" aria-live="polite"></div>
        </div>

        <div class="z4-tr">
          <div class="z4-glass z4-tr-bar">
            <div class="z4-stat-item" id="z4-wallet"></div>
            <span class="z4-div"></span>
            <div class="z4-stat-item">
              ${ICON_FORK}
              <div class="z4-bar-col">
                <strong id="z4-hunger-val">0%</strong>
                <span class="z4-track"><span class="z4-fill" id="z4-hunger-bar" style="width:0%"></span></span>
              </div>
            </div>
            <span class="z4-div"></span>
            <div class="z4-stat-item">
              ${ICON_BOLT}
              <div class="z4-bar-col">
                <strong id="z4-energy-val">0%</strong>
                <span class="z4-track"><span class="z4-fill" id="z4-energy-bar" style="width:0%"></span></span>
              </div>
            </div>
            <span class="z4-div"></span>
            <button type="button" class="z4-close-btn" id="z4-close-btn" title="Keluar ke Jalan [Esc]" aria-label="Tutup">${ICON_CLOSE}</button>
          </div>
          <button type="button" id="z4-kosjek-btn" class="z4-glass z4-pill-btn green" style="display:none;margin-top:6px;align-self:flex-end;"></button>
        </div>

        <div id="z4-layer"></div>
      </div>
    `;
    document.body.appendChild(el);
    el.querySelector('#z4-close-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      closeModal();
    });
    el.querySelector('#z4-kosjek-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      if (uiState.mode && typeof G.completeStreetMap2DKosJekStep === 'function') {
        G.completeStreetMap2DKosJekStep(uiState.mode);
      }
      syncKosJekBtn();
      render();
    });
    const layer = el.querySelector('#z4-layer');
    layer.addEventListener('click', handleLayerClick);
    layer.addEventListener('pointerover', (e) => {
      const hit = e.target.closest('.z4-hit[data-z4-buy]');
      if (!hit) return;
      const card = layer.querySelector(`.z4-item-card[data-z4-card="${hit.dataset.z4Buy}"]`);
      if (card) card.classList.add('is-hot');
    });
    layer.addEventListener('pointerout', (e) => {
      const hit = e.target.closest('.z4-hit[data-z4-buy]');
      if (!hit) return;
      const card = layer.querySelector(`.z4-item-card[data-z4-card="${hit.dataset.z4Buy}"]`);
      if (card) card.classList.remove('is-hot');
    });
    return el;
  }

  function setSpeech(txt) {
    uiState.speech = txt || '';
    const el = document.getElementById('z4-speech');
    if (el) el.textContent = uiState.speech ? uiState.speech : '';
  }

  function syncTelemetry() {
    const wEl = document.getElementById('z4-wallet');
    if (wEl) {
      if (typeof G.reconcileWalletWithSim === 'function') G.reconcileWalletWithSim();
      const cash = G.wallet ? G.wallet.cash : (G.sim.money || 0);
      const bank = G.wallet ? G.wallet.bank : 0;
      const sig = `${cash}|${bank}`;
      if (wEl.dataset.walletSig !== sig) {
        wEl.dataset.walletSig = sig;
        if (typeof G.formatWalletPillsHTML === 'function') {
          wEl.innerHTML = G.formatWalletPillsHTML({ iconSize: 13, cashColor: '#4ade80', bankColor: '#38bdf8' });
        } else {
          wEl.textContent = fmtRp(G.sim.money);
        }
      }
    }
    const h = Math.round(Math.max(0, Math.min(100, G.sim.hunger || 0)));
    const e = Math.round(Math.max(0, Math.min(100, G.sim.energy || 0)));
    const hv = document.getElementById('z4-hunger-val');
    const hb = document.getElementById('z4-hunger-bar');
    const ev = document.getElementById('z4-energy-val');
    const eb = document.getElementById('z4-energy-bar');
    if (hv) hv.textContent = h + '%';
    if (hb) hb.style.width = h + '%';
    if (ev) ev.textContent = e + '%';
    if (eb) eb.style.width = e + '%';
  }

  function buyShopItem(item, allowed, shopLabel) {
    if (typeof G.canCarryItem === 'function' && !G.canCarryItem(item.id, 1)) {
      G.playTone(230, 0.08, 'sine', 0.05);
      setSpeech('Tas penuh, simpen ke kulkas dulu ya.');
      G.showToast('Tas penuh');
      return;
    }
    const finalize = (method) => {
      if (typeof G.pay === 'function') {
        const res = G.pay(item.price, { allowed: [method], preferred: method, label: `${shopLabel} · ${item.name}`, source: uiState.mode });
        if (!res.ok) {
          G.playTone(230, 0.09, 'sawtooth', 0.05);
          setSpeech(allowed.length === 1 ? 'Tunai kurang — tarik di ATM atau Bank Melati ya.' : 'Saldo belum cukup.');
          G.showToast(res.reason || 'Uang kurang');
          return false;
        }
      }
      const addRes = (typeof G.addCarryItem === 'function') ? G.addCarryItem(item.id, 1) : { ok: false, storedIn: null };
      const destLabel = addRes.storedIn === 'trunk' ? 'Bagasi' : 'Tas';
      if (typeof G.logPhoneTx === 'function') {
        G.logPhoneTx(`${item.name} (${shopLabel})`, item.price, 'out');
      }
      if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
      if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
      syncTelemetry();
      if (G.sfx && typeof G.sfx.play === 'function') {
        G.sfx.play(method === 'qris' ? 'money.cash_register' : 'money.cash_notes', { vol: 0.88 });
      } else {
        G.playTone(method === 'qris' ? 784 : 520, 0.08, 'triangle', 0.06);
      }
      setSpeech(`${item.name} dibungkus! Masuk ${destLabel}.`);
      G.showToast(`${item.name} +1 → ${destLabel}`);
      return true;
    };

    if (typeof G.openPaymentPicker === 'function') {
      G.openPaymentPicker({
        shopKey: uiState.mode,
        shopName: shopLabel,
        itemName: item.name,
        amount: item.price,
        allowed,
        onPaid: (method) => finalize(method)
      });
    } else {
      finalize(allowed[0]);
    }
  }

  function handleAtmAction(kind, amount, fee, label) {
    if (typeof G.reconcileWalletWithSim === 'function') G.reconcileWalletWithSim();
    const res = kind === 'withdraw'
      ? G.withdrawCash(amount, { adminFee: fee, source: fee > 0 ? 'minimarket_atm' : 'bank_melati' })
      : G.depositCash(amount, { source: fee > 0 ? 'minimarket_atm' : 'bank_melati' });
    if (res && res.ok) {
      if (G.sfx && typeof G.sfx.play === 'function') {
        G.sfx.play('money.cash_notes', { fallback: () => G.playTone(660, 0.08, 'triangle', 0.06) });
      } else {
        G.playTone(660, 0.08, 'triangle', 0.06);
      }
      if (typeof G.logPhoneTx === 'function') {
        G.logPhoneTx(kind === 'withdraw' ? 'Tarik Tunai' : 'Setor Tunai', kind === 'withdraw' ? (res.amount + res.adminFee) : res.amount, kind === 'withdraw' ? 'out' : 'in', { sender: label });
      }
      setSpeech(kind === 'withdraw'
        ? `Tarik ${fmtRp(res.amount)}${fee > 0 ? ` · adm ${fmtRp(fee)}` : ' · gratis!'}`
        : `Setor ${fmtRp(res.amount)} masuk Bank!`);
      G.showToast(kind === 'withdraw'
        ? `Tarik ${fmtRp(res.amount)}${fee > 0 ? ` (adm ${fmtRp(fee)})` : ' · Gratis'}`
        : `Setor ${fmtRp(res.amount)} ✓`);
    } else {
      G.playTone(230, 0.1, 'sawtooth', 0.05);
      setSpeech('Saldo belum cukup.');
      G.showToast((res && res.reason) || 'Saldo kurang');
    }
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
    render();
  }

  function handleDepositMove(kind, amount) {
    if (!G.wallet) return;
    const api = G.walletAPI;
    if (kind === 'in') {
      const res = (api && typeof api.moveToDeposit === 'function')
        ? api.moveToDeposit(amount, { label: 'Setor Deposito', source: 'bank_melati' })
        : { ok: false, reason: 'Sistem dompet belum siap' };
      if (!res || !res.ok) {
        G.playTone(230, 0.09, 'sawtooth', 0.05);
        setSpeech('Saldo Bank kurang untuk deposito segitu.');
        G.showToast((res && res.reason) || 'Saldo Bank kurang');
        return;
      }
      if (typeof G.logPhoneTx === 'function') G.logPhoneTx('Deposito Bank Melati', res.amount, 'out', { sender: 'Bunga +0,5%/hari' });
      setSpeech(`Deposito +${fmtRp(res.amount)} aktif (+0,5%/hari).`);
      G.showToast(`Deposito +${fmtRp(res.amount)}`);
    } else {
      const res = (api && typeof api.withdrawFromDeposit === 'function')
        ? api.withdrawFromDeposit(amount, { label: 'Cairkan Deposito', source: 'bank_melati' })
        : { ok: false, reason: 'Belum ada deposito' };
      if (!res || !res.ok) {
        G.showToast((res && res.reason) || 'Belum ada deposito');
        return;
      }
      if (typeof G.logPhoneTx === 'function') G.logPhoneTx('Cairkan Deposito', res.amount, 'in', { sender: 'Bank Melati' });
      setSpeech(`Deposito ${fmtRp(res.amount)} cair ke saldo Bank.`);
      G.showToast(`Cair ke Bank +${fmtRp(res.amount)}`);
    }
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
    G.playTone(620, 0.08, 'triangle', 0.06);
    render();
  }

  function startAngkotRoute(route) {
    const hasAngkot = window.ShowroomSystem && typeof window.ShowroomSystem.hasAngkot === 'function' && window.ShowroomSystem.hasAngkot();
    if (!hasAngkot) {
      const sr = window.ShowroomSystem && window.ShowroomSystem.state;
      const isRepo = !!(sr && sr.owned && sr.owned.angkot && sr.activeLoan && sr.activeLoan.repoHeld && sr.activeLoan.vehicleId === 'angkot');
      G.showToast(isRepo ? 'Angkot dititip Leasing — bayar cicilan di Showroom' : 'Beli Angkot dulu');
      return;
    }
    const fuel = (G.vehicleState && Number(G.vehicleState.fuel)) || 0;
    if (fuel < route.fuel) { G.playTone(230, 0.09, 'sawtooth', 0.05); G.showToast(`BBM kurang (${route.fuel}%) · Isi di SPBU Zona 5`); return; }
    if ((G.sim.energy || 0) <= route.energy) { G.playTone(230, 0.09, 'sawtooth', 0.05); G.showToast(`Energi kurang (butuh > ${route.energy}%)`); return; }
    clearRunTimer();
    const el = ensureModal();
    const stage = el.querySelector('.z4-stage') || el;
    uiState.run = { route };
    getAngkotGame().start(route, stage);
  }

  function hitAngkotStop() {
    // Legacy hook kept safe; driving minigame handles stops directly.
  }

  function handleLayerClick(e) {
    const buyBtn = e.target.closest('[data-z4-buy]');
    if (buyBtn) {
      e.stopPropagation();
      const id = buyBtn.dataset.z4Buy;
      const list = uiState.mode === 'pasar' ? PASAR_ITEMS : MINIMARKET_ITEMS;
      const item = list.find((it) => it.id === id);
      if (item) {
        buyShopItem(item, uiState.mode === 'pasar' ? ['cash'] : ['cash', 'qris'], uiState.mode === 'pasar' ? 'Pasar Melati' : 'Minimarket 24 Jam');
      }
      return;
    }
    const openPanelBtn = e.target.closest('[data-z4-panel]');
    if (openPanelBtn) {
      e.stopPropagation();
      uiState.panel = uiState.panel === openPanelBtn.dataset.z4Panel ? null : openPanelBtn.dataset.z4Panel;
      G.playTone(500, 0.04, 'sine', 0.03);
      render();
      return;
    }
    if (e.target.closest('[data-z4-sheet-close]')) { e.stopPropagation(); uiState.panel = null; render(); return; }
    const atmBtn = e.target.closest('[data-z4-atm]');
    if (atmBtn) {
      e.stopPropagation();
      const [kind, amtStr] = atmBtn.dataset.z4Atm.split(':');
      const fee = uiState.mode === 'minimarket' ? ATM_MINIMARKET_FEE : 0;
      const label = uiState.mode === 'minimarket' ? 'ATM Minimarket' : 'Bank Melati';
      const amt = amtStr === 'all' ? (kind === 'deposit' ? (G.wallet.cash || 0) : (G.wallet.bank || 0)) : Number(amtStr);
      if (amt <= 0) { G.showToast('Nominal kosong'); return; }
      handleAtmAction(kind, amt, fee, label);
      return;
    }
    const depBtn = e.target.closest('[data-z4-dep]');
    if (depBtn) {
      e.stopPropagation();
      const [kind, amtStr] = depBtn.dataset.z4Dep.split(':');
      const amt = amtStr === 'all' ? (G.wallet.deposit || 0) : Number(amtStr);
      handleDepositMove(kind, amt);
      return;
    }
    const routeBtn = e.target.closest('[data-z4-route]');
    if (routeBtn) {
      e.stopPropagation();
      const route = ANGKOT_ROUTES.find((r) => r.id === routeBtn.dataset.z4Route);
      if (route) startAngkotRoute(route);
      return;
    }
    if (e.target.closest('#z4-ak-hit')) { e.stopPropagation(); hitAngkotStop(); return; }
    if (e.target.closest('#z4-ak-cancel')) { e.stopPropagation(); clearRunTimer(); uiState.run = null; render(); return; }
    if (e.target.closest('#z4-go-showroom')) {
      e.stopPropagation(); closeModal();
      if (typeof window.openShowroomModal === 'function') window.openShowroomModal();
    }
  }

  function renderAtmSheet(fee, label, sideClass = '') {
    const feeTxt = fee > 0 ? `Admin ${fmtRp(fee)}` : 'Gratis Rp 0';
    return `
      <div class="z4-sheet ${sideClass}">
        <div class="z4-sheet-head">
          <span class="z4-sheet-title">${label} · <span style="color:${fee > 0 ? '#fde68a' : '#6ee7b7'}">${feeTxt}</span></span>
          <button type="button" class="z4-sheet-close" data-z4-sheet-close="1">✕</button>
        </div>
        <div class="z4-sheet-body">
          <div class="z4-stat-row">
            <div class="z4-stat"><small>Tunai (Dompet)</small><strong style="color:#4ade80;">${fmtRp(G.wallet.cash)}</strong></div>
            <div class="z4-stat"><small>Saldo Bank</small><strong style="color:#38bdf8;">${fmtRp(G.wallet.bank)}</strong></div>
          </div>
          <div class="z4-sub-lbl">Tarik Tunai (Bank → Dompet)</div>
          <div class="z4-amt-grid">
            ${ATM_PRESETS.map((a) => `<button type="button" class="z4-pill-btn gold" data-z4-atm="withdraw:${a}">${fmtShort(a)}</button>`).join('')}
          </div>
          <div class="z4-sub-lbl">Setor Tunai (Dompet → Bank · Gratis)</div>
          <div class="z4-amt-grid">
            ${ATM_PRESETS.map((a) => `<button type="button" class="z4-pill-btn green" data-z4-atm="deposit:${a}">${fmtShort(a)}</button>`).join('')}
          </div>
          ${fee === 0 ? `<button type="button" class="z4-pill-btn" style="width:100%;margin-top:6px;" data-z4-atm="deposit:all">Setor Semua Tunai</button>` : ''}
        </div>
      </div>`;
  }

  function renderDepositSheet() {
    const dep = G.wallet.deposit || 0;
    const est = Math.round(dep * DEPOSIT_DAILY_RATE);
    return `
      <div class="z4-sheet">
        <div class="z4-sheet-head">
          <span class="z4-sheet-title">Deposito · <span style="color:#fde68a">+0,5%/hari</span></span>
          <button type="button" class="z4-sheet-close" data-z4-sheet-close="1">✕</button>
        </div>
        <div class="z4-sheet-body">
          <div class="z4-stat-row">
            <div class="z4-stat"><small>Pokok Deposito</small><strong style="color:#fde68a;">${fmtRp(dep)}</strong></div>
            <div class="z4-stat"><small>Bunga / Hari</small><strong style="color:#4ade80;">+${fmtRp(est)}</strong></div>
          </div>
          <div class="z4-sub-lbl">Setor Deposito (dari Bank)</div>
          <div class="z4-amt-grid">
            ${DEPOSIT_PRESETS.map((a) => `<button type="button" class="z4-pill-btn gold" data-z4-dep="in:${a}">${fmtShort(a)}</button>`).join('')}
          </div>
          <div class="z4-sub-lbl">Cairkan ke Saldo Bank</div>
          <div class="z4-amt-grid">
            <button type="button" class="z4-pill-btn green" data-z4-dep="out:100000" ${dep < 100000 ? 'disabled' : ''}>100rb</button>
            <button type="button" class="z4-pill-btn green" data-z4-dep="out:500000" ${dep < 500000 ? 'disabled' : ''}>500rb</button>
          </div>
          <button type="button" class="z4-pill-btn" style="width:100%;margin-top:6px;" data-z4-dep="out:all" ${dep <= 0 ? 'disabled' : ''}>Cairkan Semua</button>
        </div>
      </div>`;
  }

  function renderTxSheet() {
    const list = (G.wallet && Array.isArray(G.wallet.transactions)) ? G.wallet.transactions.slice(0, 12) : [];
    return `
      <div class="z4-sheet left">
        <div class="z4-sheet-head">
          <span class="z4-sheet-title">Mutasi Rekening</span>
          <button type="button" class="z4-sheet-close" data-z4-sheet-close="1">✕</button>
        </div>
        <div class="z4-sheet-body">
          ${list.length
            ? list.map((t) => `<div class="z4-tx"><span>${t.label || t.source || 'Transaksi'}</span><strong style="color:${t.dir === 'in' ? '#4ade80' : '#f87171'};">${t.dir === 'in' ? '+' : '-'}${fmtRp(t.amount)}</strong></div>`).join('')
            : '<div style="font-size:11.5px;color:rgba(255,255,255,0.65);text-align:center;padding:10px 0;">Belum ada mutasi.</div>'}
        </div>
      </div>`;
  }

  function renderItemCards(items, isBlue, compact) {
    const hits = items.map((it) => `
      <button type="button" class="z4-hit" data-z4-buy="${it.id}" aria-label="Beli ${it.name}"
        style="left:${it.hit.l}%;top:${it.hit.t}%;width:${it.hit.w}%;height:${it.hit.h}%;"></button>`).join('');
    const colsCls = items.length >= 7 ? 'cols-7' : 'cols-5';
    const cards = items.map((it) => `
      <div class="z4-item-card ${isBlue ? 'is-blue' : ''} ${compact ? 'mm-compact' : ''}" data-z4-card="${it.id}" title="${it.name}">
        <span class="z4-stem-up ${isBlue ? 'blue' : ''}" aria-hidden="true"><span class="z4-dot"></span></span>
        <div class="z4-card-title">${it.shortName || it.name}</div>
        <div class="z4-card-bonus">${it.icon === 'bolt' ? ICON_BOLT : ICON_FORK}<span>${it.stat}</span></div>
        <div class="z4-card-foot">
          <strong class="z4-card-price">${fmtShort(it.price)}</strong>
          <button type="button" class="z4-buy-btn ${isBlue ? 'blue' : ''}" data-z4-buy="${it.id}">Beli</button>
        </div>
      </div>`).join('');
    return `${hits}<div class="z4-cards-row ${colsCls}">${cards}</div>`;
  }

  function syncKosJekBtn() {
    const btn = document.getElementById('z4-kosjek-btn');
    if (!btn) return;
    const ord = G.kosjekState && G.kosjekState.activeOrder;
    const target = ord ? (ord.phase === 'pickup' ? ord.pickup : ord.dropoff) : null;
    if (ord && target && target.id === uiState.mode) {
      btn.style.display = 'inline-flex';
      btn.textContent = 'Keluar & naik dulu';
    } else {
      btn.style.display = 'none';
    }
  }

  function render() {
    if (!uiState.open) return;
    const bgEl = document.getElementById('z4-bg-img');
    const titleEl = document.getElementById('z4-title');
    const badgeEl = document.getElementById('z4-badge');
    const layerEl = document.getElementById('z4-layer');
    if (!layerEl) return;
    if (bgEl) bgEl.src = BG_MAP[uiState.mode] || BG_MAP.bank;
    syncTelemetry();
    syncKosJekBtn();

    if (uiState.mode === 'pasar') {
      titleEl.textContent = 'PASAR MELATI';
      badgeEl.className = 'z4-badge';
      badgeEl.textContent = 'TUNAI SAJA';
      layerEl.innerHTML = renderItemCards(PASAR_ITEMS, false, false);
      return;
    }

    if (uiState.mode === 'minimarket') {
      titleEl.textContent = 'MINIMARKET 24 JAM';
      badgeEl.className = 'z4-badge blue';
      badgeEl.textContent = 'TUNAI / QRIS';
      const atmSpot = `
        <button type="button" class="z4-hit" data-z4-panel="atm" aria-label="Buka Mesin ATM Minimarket"
          style="left:16.5%;top:21%;width:11%;height:40%;"></button>
        <button type="button" class="z4-obj-btn" data-z4-panel="atm" style="left:22%;top:43%;"><span class="z4-obj-dot"></span>ATM · 3,5rb</button>`;
      layerEl.innerHTML = atmSpot + renderItemCards(MINIMARKET_ITEMS, true, true) + (uiState.panel === 'atm' ? renderAtmSheet(ATM_MINIMARKET_FEE, 'ATM Minimarket', 'left mm-atm') : '');
      return;
    }

    if (uiState.mode === 'bank') {
      titleEl.textContent = 'BANK MELATI';
      badgeEl.className = 'z4-badge gold';
      badgeEl.textContent = '0 ADMIN';
      const hotspots = `
        <button type="button" class="z4-hit" data-z4-panel="tx" aria-label="Mutasi Rekening" style="left:9%;top:53%;width:17%;height:28%;"></button>
        <button type="button" class="z4-obj-btn" data-z4-panel="tx" style="left:18%;top:64%;"><span class="z4-obj-dot"></span>Mutasi</button>
        <button type="button" class="z4-hit" data-z4-panel="deposit" aria-label="Deposito" style="left:27.5%;top:59%;width:8%;height:24%;"></button>
        <button type="button" class="z4-obj-btn" data-z4-panel="deposit" style="left:31.5%;top:66%;"><span class="z4-obj-dot gold"></span>Deposito</button>
        <button type="button" class="z4-hit" data-z4-panel="atm" aria-label="ATM Gratis Bank Melati" style="left:82.5%;top:33%;width:17%;height:35%;"></button>
        <button type="button" class="z4-obj-btn" data-z4-panel="atm" style="left:91%;top:49%;"><span class="z4-obj-dot green"></span>ATM Gratis</button>
      `;
      const dock = `
        <div class="z4-glass z4-dock">
          <button type="button" class="z4-dock-btn ${uiState.panel === 'atm' ? 'active' : ''}" data-z4-panel="atm">Tarik / Setor (Rp 0)</button>
          <button type="button" class="z4-dock-btn ${uiState.panel === 'deposit' ? 'active' : ''}" data-z4-panel="deposit">Deposito (+0,5%/hr)</button>
          <button type="button" class="z4-dock-btn ${uiState.panel === 'tx' ? 'active' : ''}" data-z4-panel="tx">Mutasi</button>
        </div>`;
      const sheet = uiState.panel === 'atm'
        ? renderAtmSheet(0, 'Bank Melati')
        : (uiState.panel === 'deposit' ? renderDepositSheet() : (uiState.panel === 'tx' ? renderTxSheet() : ''));
      layerEl.innerHTML = hotspots + dock + sheet;
      return;
    }

    if (uiState.mode === 'pangkalan_angkot') {
      titleEl.textContent = 'PANGKALAN ANGKOT 04';
      badgeEl.className = 'z4-badge';
      badgeEl.textContent = 'SETORAN TUNAI';
      const hasAngkot = window.ShowroomSystem && typeof window.ShowroomSystem.hasAngkot === 'function' && window.ShowroomSystem.hasAngkot();
      if (!hasAngkot) {
        const sr = window.ShowroomSystem && window.ShowroomSystem.state;
        const isRepo = !!(sr && sr.owned && sr.owned.angkot && sr.activeLoan && sr.activeLoan.repoHeld && sr.activeLoan.vehicleId === 'angkot');
        layerEl.innerHTML = `
          <div class="z4-glass z4-angkot-tray" style="max-width:440px;text-align:center;">
            <div style="font-size:15px;font-weight:800;">${isRepo ? 'Angkot Dititip Leasing' : 'Belum Punya Angkot'}</div>
            <div style="font-size:11.5px;color:rgba(255,255,255,0.78);margin:6px 0 12px;">${isRepo ? 'Cicilan <strong>Angkot Mikrolet 04</strong> telat 3 hari. Bayar 1× cicilan di Showroom Jaya untuk narik lagi.' : 'Beli <strong>Angkot Mikrolet 04</strong> di Showroom Jaya (Rp 950rb / DP 285rb) untuk narik trayek tunai.'}</div>
            <button type="button" class="z4-pill-btn gold" id="z4-go-showroom">Ke Showroom Jaya</button>
          </div>`;
        return;
      }
      if (angkotGame && angkotGame.isRunning()) {
        return;
      }
      const fuel = Math.round((G.vehicleState && Number(G.vehicleState.fuel)) || 0);
      layerEl.innerHTML = `
        <div class="z4-glass z4-angkot-tray">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;color:rgba(255,255,255,0.82);">
            <span><strong>Pilih Trayek</strong> · Gas/Rem, Klakson TIN!, Ngetem</span>
            <span>BBM <strong>${fuel}%</strong> · Energi <strong>${Math.round(G.sim.energy || 0)}%</strong></span>
          </div>
          <div class="z4-ak-grid">
            ${ANGKOT_ROUTES.map((r) => `
              <div class="z4-ak-card">
                <div class="z4-ak-name">${r.name}</div>
                <div class="z4-ak-meta">${r.stops} Halte · BBM -${r.fuel}% · Energi -${r.energy}% · +${r.mins}m</div>
                <div class="z4-ak-foot">
                  <strong style="color:#4ade80;font-size:12.5px;">~${fmtRp(r.pay)}+</strong>
                  <button type="button" class="z4-pill-btn gold" data-z4-route="${r.id}">Narik</button>
                </div>
              </div>`).join('')}
          </div>
        </div>`;
    }
  }

  const DEFAULT_SPEECH = {
    pasar: 'Bahan segar baru datang! Klik langsung di meja — Tunai aja ya.',
    minimarket: 'Selamat datang! Klik barang di meja, atau mesin ATM di kiri.',
    bank: 'Selamat datang di Bank Melati. Tarik & setor bebas biaya admin.',
    pangkalan_angkot: ''
  };

  function openModal(mode, panel = null) {
    injectStyles();
    const el = ensureModal();
    clearRunTimer();
    if (angkotGame) angkotGame.stop();
    uiState.run = null;
    uiState.mode = mode;
    uiState.panel = panel || null;
    uiState.open = true;
    G.streetWorld.shopOpen = true;
    setSpeech(DEFAULT_SPEECH[mode] || '');
    el.classList.add('open');
    render();
    G.playTone(520, 0.06, 'sine', 0.04);
  }

  function closeModal() {
    clearRunTimer();
    if (angkotGame) angkotGame.stop();
    uiState.run = null;
    uiState.panel = null;
    uiState.open = false;
    const el = document.getElementById('zone4-hub-backdrop');
    if (el) el.classList.remove('open');
    if (G.streetWorld) G.streetWorld.shopOpen = false;
  }

  function applyBankDepositDailyInterest() {
    if (!G.wallet || !(G.wallet.deposit > 0)) return 0;
    const interest = Math.round(G.wallet.deposit * DEPOSIT_DAILY_RATE);
    if (interest <= 0) return 0;
    if (typeof G.earn === 'function') {
      G.earn(interest, { to: 'bank', label: 'Bunga Deposito Bank Melati', source: 'bank_interest', skipDailyStat: false });
    } else {
      G.wallet.bank = (G.wallet.bank || 0) + interest;
      if (typeof G.syncWalletSimMoney === 'function') G.syncWalletSimMoney();
      if (typeof G.saveWallet === 'function') G.saveWallet();
    }
    if (typeof G.logPhoneTx === 'function') {
      G.logPhoneTx('Bunga Deposito', interest, 'in', { sender: 'Bank Melati' });
    }
    return interest;
  }

  window.addEventListener('keydown', (e) => {
    if (!uiState.open) return;
    if (angkotGame && angkotGame.isRunning()) return;
    if (e.key === 'Escape') {
      const qris = document.getElementById('qris-pay-backdrop');
      if (qris && qris.classList.contains('open')) return;
      const bag = document.getElementById('kos-bag-backdrop');
      if (bag && bag.classList.contains('open')) return;
      if (G.phoneState && G.phoneState.open) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (uiState.panel) { uiState.panel = null; render(); return; }
      closeModal();
    }
  });

  injectStyles();

  window.openPasarMelatiModal = () => openModal('pasar');
  window.openMinimarketModal = (panel = null) => openModal('minimarket', panel === 'atm' ? 'atm' : null);
  window.openBankMelatiModal = (panel = null) => openModal('bank', panel || null);
  window.openAngkotModal = () => openModal('pangkalan_angkot');

  G.zone4Hub = {
    openModal,
    closeModal,
    applyBankDepositDailyInterest,
    PASAR_ITEMS,
    MINIMARKET_ITEMS,
    ANGKOT_ROUTES,
    ATM_MINIMARKET_FEE,
    DEPOSIT_DAILY_RATE
  };
  G.applyBankDepositDailyInterest = applyBankDepositDailyInterest;
}
