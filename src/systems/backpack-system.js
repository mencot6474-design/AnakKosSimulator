// ============================================================================
// Module: src/systems/backpack-system.js
// Zero-Text Icon-Grid Backpack (Tas 4 slot) + Vehicle Trunk (Bagasi: +6 Motor
// / +12 Mobil). Uses real hand-painted WebP sprites from NOTA_CUSTOM_ICONS.
// ============================================================================

export const BACKPACK_STORAGE_KEY = 'anak_kos_backpack_v1';
export const BAG_MAX_SLOTS = 4;
export const TRUNK_BIKE_SLOTS = 6;
export const TRUNK_CAR_SLOTS = 12;
export const MAX_STACK_PER_SLOT = 9;

export const FRIDGE_ITEMS_STORAGE_KEY = 'anak_kos_fridge_items_v1';
const SIM_DIRECT_FRIDGE_KEYS = new Set(['susu', 'telur', 'snack', 'mie', 'kopi']);

export const CARRY_ITEMS = Object.freeze({
  bakso: {
    id: 'bakso',
    name: 'Bakso Komplit Urat',
    cat: 'makanan',
    spriteFallback: './game-assets/images/bag_bakso.webp',
    fridgeKey: 'bakso',
    effect: { hunger: 52, mood: 14, energy: 0 }
  },
  mie_ayam: {
    id: 'mie_ayam',
    name: 'Mie Ayam Bakso',
    cat: 'makanan',
    spriteFallback: './game-assets/images/bag_mie_ayam.webp',
    fridgeKey: 'mie_ayam',
    effect: { hunger: 58, mood: 16, energy: 0 }
  },
  bakso_kuah: {
    id: 'bakso_kuah',
    name: 'Bakso Kuah Panas',
    cat: 'makanan',
    spriteFallback: './game-assets/images/bag_bakso_kuah.webp',
    fridgeKey: 'bakso_kuah',
    effect: { hunger: 45, mood: 12, energy: 4 }
  },
  es_teh: {
    id: 'es_teh',
    name: 'Es Teh Manis',
    cat: 'minuman',
    spriteFallback: './game-assets/images/bag_es_teh.webp',
    fridgeKey: 'es_teh',
    effect: { hunger: 4, mood: 6, energy: 15 }
  },
  pisang_goreng: {
    id: 'pisang_goreng',
    name: 'Pisang Goreng',
    cat: 'camilan',
    spriteFallback: './game-assets/images/bag_pisang_goreng.webp',
    fridgeKey: 'pisang_goreng',
    effect: { hunger: 24, mood: 10, energy: 0 }
  },
  bakwan: {
    id: 'bakwan',
    name: 'Bakwan Sayur',
    cat: 'camilan',
    spriteFallback: './game-assets/images/bag_bakwan.webp',
    fridgeKey: 'bakwan',
    effect: { hunger: 26, mood: 8, energy: 0 }
  },
  tahu_isi: {
    id: 'tahu_isi',
    name: 'Tahu Isi',
    cat: 'camilan',
    spriteFallback: './game-assets/images/bag_tahu_isi.webp',
    fridgeKey: 'tahu_isi',
    effect: { hunger: 28, mood: 9, energy: 0 }
  },
  gorengan: {
    id: 'gorengan',
    name: 'Tempe Mendoan',
    cat: 'camilan',
    spriteFallback: './game-assets/images/bag_gorengan.webp',
    fridgeKey: 'gorengan',
    effect: { hunger: 38, mood: 12, energy: 0 }
  },
  mb_nasi: {
    id: 'mb_nasi',
    name: 'Nasi Putih Hangat',
    cat: 'makanan',
    spriteFallback: './game-assets/images/img_eaa9df2d57cdf8.webp',
    fridgeKey: 'mb_nasi',
    effect: { hunger: 35, mood: 8, energy: 6 }
  },
  mb_ayam: {
    id: 'mb_ayam',
    name: 'Ayam Goreng MBG',
    cat: 'makanan',
    spriteFallback: './game-assets/images/bag_mb_ayam.webp',
    fridgeKey: 'mb_ayam',
    effect: { hunger: 45, mood: 12, energy: 8 }
  },
  mb_sayur: {
    id: 'mb_sayur',
    name: 'Tumis Sayur Segar',
    cat: 'makanan',
    spriteFallback: './game-assets/images/bag_mb_sayur.webp',
    fridgeKey: 'mb_sayur',
    effect: { hunger: 30, mood: 12, energy: 8 }
  },
  mb_buah: {
    id: 'mb_buah',
    name: 'Pepaya & Pisang',
    cat: 'camilan',
    spriteFallback: './game-assets/images/bag_mb_buah.webp',
    fridgeKey: 'mb_buah',
    effect: { hunger: 18, mood: 12, energy: 20 }
  },
  mbg_box: {
    id: 'mbg_box',
    name: 'Ompreng MBG',
    cat: 'makanan',
    spriteFallback: './game-assets/images/bag_mbg_box.webp',
    fridgeKey: 'mbg_box',
    effect: { hunger: 60, mood: 15, energy: 10 }
  },
  mie: {
    id: 'mie',
    name: 'Mi Cup',
    cat: 'makanan',
    spriteFallback: './game-assets/images/bag_mie.webp',
    fridgeKey: 'mie',
    effect: { hunger: 38, mood: -5, energy: 0 }
  },
  kopi: {
    id: 'kopi',
    name: 'Kopi Sachet',
    cat: 'minuman',
    spriteFallback: './game-assets/images/bag_kopi.webp',
    fridgeKey: 'kopi',
    effect: { hunger: 0, mood: 8, energy: 28 }
  },
  minyak: {
    id: 'minyak',
    name: 'Minyak Goreng 2L',
    cat: 'sembako',
    raw: true,
    spriteFallback: './game-assets/images/bag_minyak.webp',
    fridgeKey: 'minyak',
    effect: { hunger: 0, mood: 4, energy: 10 }
  },
  beras: {
    id: 'beras',
    name: 'Beras 5kg',
    cat: 'sembako',
    raw: true,
    spriteFallback: './game-assets/images/bag_beras.webp',
    fridgeKey: 'beras',
    effect: { hunger: 48, mood: 8, energy: 12 }
  },
  telur: {
    id: 'telur',
    name: 'Telur Segar',
    cat: 'sembako',
    raw: true,
    spriteFallback: './game-assets/images/bag_telur.webp',
    fridgeKey: 'telur',
    effect: { hunger: 24, mood: 2, energy: 8 }
  },
  susu: {
    id: 'susu',
    name: 'Susu UHT',
    cat: 'minuman',
    spriteFallback: './game-assets/images/bag_susu.webp',
    fridgeKey: 'susu',
    effect: { hunger: 15, mood: 6, energy: 22 }
  },
  snack: {
    id: 'snack',
    name: 'Sando & Puding',
    cat: 'camilan',
    spriteFallback: './game-assets/images/img_e8a2abb7f6cf4e.webp',
    fridgeKey: 'snack',
    effect: { hunger: 20, mood: 10, energy: 4 }
  },
  // --- Zona 4 (id: 3): Pasar Melati (5) & Minimarket 24 Jam (4) ---
  pasar_sayur: {
    id: 'pasar_sayur',
    name: 'Sayur Kangkung',
    cat: 'sembako',
    raw: true,
    spriteFallback: './game-assets/images/bag_pasar_sayur.webp',
    fridgeKey: 'pasar_sayur',
    effect: { hunger: 18, mood: 4, energy: 4 }
  },
  pasar_bumbu: {
    id: 'pasar_bumbu',
    name: 'Bumbu Dapur',
    cat: 'sembako',
    raw: true,
    spriteFallback: './game-assets/images/bag_pasar_bumbu.webp',
    fridgeKey: 'pasar_bumbu',
    effect: { hunger: 10, mood: 2, energy: 0 }
  },
  pasar_ayam: {
    id: 'pasar_ayam',
    name: 'Ayam Potong Segar',
    cat: 'makanan',
    raw: true,
    spriteFallback: './game-assets/images/bag_pasar_ayam.webp',
    fridgeKey: 'pasar_ayam',
    effect: { hunger: 46, mood: 8, energy: 10 }
  },
  pasar_buah: {
    id: 'pasar_buah',
    name: 'Pisang & Jeruk',
    cat: 'camilan',
    spriteFallback: './game-assets/images/bag_pasar_buah.webp',
    fridgeKey: 'pasar_buah',
    effect: { hunger: 16, mood: 10, energy: 12 }
  },
  pasar_tahu_tempe: {
    id: 'pasar_tahu_tempe',
    name: 'Tahu & Tempe',
    cat: 'makanan',
    raw: true,
    spriteFallback: './game-assets/images/bag_pasar_tahu_tempe.webp',
    fridgeKey: 'pasar_tahu_tempe',
    effect: { hunger: 28, mood: 5, energy: 6 }
  },
  mm_sandwich: {
    id: 'mm_sandwich',
    name: 'Sandwich & Onigiri',
    cat: 'makanan',
    spriteFallback: './game-assets/images/bag_mm_sandwich.webp',
    fridgeKey: 'mm_sandwich',
    effect: { hunger: 34, mood: 6, energy: 10 }
  },
  mm_teh_botol: {
    id: 'mm_teh_botol',
    name: 'Teh Botol Dingin',
    cat: 'minuman',
    spriteFallback: './game-assets/images/bag_mm_teh_botol.webp',
    fridgeKey: 'mm_teh_botol',
    effect: { hunger: 4, mood: 8, energy: 14 }
  },
  mm_susu_cokelat: {
    id: 'mm_susu_cokelat',
    name: 'Susu Cokelat UHT',
    cat: 'minuman',
    spriteFallback: './game-assets/images/bag_mm_susu_cokelat.webp',
    fridgeKey: 'mm_susu_cokelat',
    effect: { hunger: 14, mood: 10, energy: 18 }
  },
  mm_kopi_kaleng: {
    id: 'mm_kopi_kaleng',
    name: 'Kopi Kaleng Dingin',
    cat: 'minuman',
    spriteFallback: './game-assets/images/bag_mm_kopi_kaleng.webp',
    fridgeKey: 'mm_kopi_kaleng',
    effect: { hunger: 2, mood: 6, energy: 28 }
  },
  // --- Cooked Meals (Bekal hasil masak di Kompor Induksi Kamar Kos 3D) ---
  bekal_kangkung: {
    id: 'bekal_kangkung',
    name: 'Bekal Tumis Kangkung',
    cat: 'makanan',
    cooked: true,
    spriteFallback: './game-assets/images/bag_mb_sayur.webp',
    fridgeKey: 'bekal_kangkung',
    effect: { hunger: 36, mood: 10, energy: 10 }
  },
  bekal_tahu_tempe: {
    id: 'bekal_tahu_tempe',
    name: 'Bekal Tahu Tempe',
    cat: 'makanan',
    cooked: true,
    spriteFallback: './game-assets/images/bag_gorengan.webp',
    fridgeKey: 'bekal_tahu_tempe',
    effect: { hunger: 46, mood: 12, energy: 12 }
  },
  bekal_ayam_bumbu: {
    id: 'bekal_ayam_bumbu',
    name: 'Bekal Ayam Bumbu',
    cat: 'makanan',
    cooked: true,
    spriteFallback: './game-assets/images/bag_mb_ayam.webp',
    fridgeKey: 'bekal_ayam_bumbu',
    effect: { hunger: 68, mood: 18, energy: 18 }
  },
  bekal_nasi_telur: {
    id: 'bekal_nasi_telur',
    name: 'Bekal Nasi Telur',
    cat: 'makanan',
    cooked: true,
    spriteFallback: './game-assets/images/img_eaa9df2d57cdf8.webp',
    fridgeKey: 'bekal_nasi_telur',
    effect: { hunger: 54, mood: 14, energy: 16 }
  },
  bekal_ayam_kangkung: {
    id: 'bekal_ayam_kangkung',
    name: 'Bekal Komplit Kos',
    cat: 'makanan',
    cooked: true,
    spriteFallback: './game-assets/images/bag_mbg_box.webp',
    fridgeKey: 'bekal_ayam_kangkung',
    effect: { hunger: 85, mood: 24, energy: 24 }
  },
  bekal_mi_telur: {
    id: 'bekal_mi_telur',
    name: 'Bekal Mi Telur',
    cat: 'makanan',
    cooked: true,
    spriteFallback: './game-assets/images/bag_mie.webp',
    fridgeKey: 'bekal_mi_telur',
    effect: { hunger: 56, mood: 10, energy: 10 }
  },
  air: {
    id: 'air',
    name: 'Air Mineral',
    cat: 'minuman',
    iconKey: 'fridge_water',
    spriteFallback: './game-assets/images/img_ccae8c51c0f44b.webp',
    fridgeKey: null,
    effect: { hunger: 0, mood: 6, energy: 22 }
  }
});

function getItemSprite(itemId) {
  const def = CARRY_ITEMS[itemId];
  if (!def) return '';
  // Prefer dedicated 3x3 backpack sprite first; only fall back to NOTA_CUSTOM_ICONS when iconKey is set
  if (def.iconKey && typeof window !== 'undefined' && window.NOTA_CUSTOM_ICONS && window.NOTA_CUSTOM_ICONS[def.iconKey]) {
    return window.NOTA_CUSTOM_ICONS[def.iconKey];
  }
  return def.spriteFallback;
}

function injectBackpackStylesOnce() {
  if (document.getElementById('kos-backpack-styles')) return;
  const st = document.createElement('style');
  st.id = 'kos-backpack-styles';
  st.textContent = `
    /* Transparent top-bar button parity with .v19-icon-btn */
    html body #street-map-2d #sm2d-btn-bag {
      position: relative !important;
      background: transparent !important;
      border: none !important;
      box-shadow: none !important;
      border-radius: 999px !important;
      width: 28px !important;
      height: 28px !important;
      padding: 0 !important;
      margin: 0 !important;
      color: #ffffff !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
      cursor: pointer !important;
      transition: background .16s ease, transform .14s ease !important;
    }
    html body #street-map-2d #sm2d-btn-bag:hover {
      background: rgba(255, 255, 255, 0.16) !important;
    }
    html body #street-map-2d #sm2d-btn-bag svg {
      width: 15px !important;
      height: 15px !important;
      stroke: #ffffff !important;
    }
    #sm2d-btn-bag .kb-hud-dot {
      top: 0px !important;
      right: -1px !important;
      min-width: 13px !important;
      height: 13px !important;
      padding: 0 3px !important;
      font-size: 8.5px !important;
      background: #6ee7b7 !important;
      color: #064e3b !important;
      border: 1.5px solid rgba(20, 26, 34, 0.92) !important;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.35) !important;
    }

    /* inZOI-style Right-Docked Floating Glass Tray (world stays alive & visible) */
    #kos-bag-backdrop {
      position: fixed;
      inset: 0;
      z-index: 950;
      display: none;
      align-items: center;
      justify-content: flex-end;
      padding: max(18px, env(safe-area-inset-top, 18px)) max(18px, env(safe-area-inset-right, 18px)) max(18px, env(safe-area-inset-bottom, 18px)) 18px;
      background: rgba(12, 16, 22, 0.14);
      font-family: var(--ig-font, 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif);
    }
    #kos-bag-backdrop.open { display: flex; }
    #kos-bag-backdrop.open.kb-anim .kb-card {
      animation: kbSlideIn .22s var(--ig-spring, cubic-bezier(0.22, 1, 0.36, 1));
    }

    .kb-card {
      width: min(312px, 86vw);
      max-height: min(82dvh, 490px);
      display: flex;
      flex-direction: column;
      background: linear-gradient(165deg, rgba(32, 38, 48, 0.72) 0%, rgba(18, 22, 30, 0.78) 100%);
      backdrop-filter: blur(24px) saturate(150%);
      -webkit-backdrop-filter: blur(24px) saturate(150%);
      border: 1px solid rgba(255, 255, 255, 0.28);
      border-radius: 26px;
      box-shadow: 0 28px 70px rgba(0, 0, 0, 0.40), inset 0 1px 0 rgba(255, 255, 255, 0.38);
      color: #fff;
      overflow: hidden;
    }
    @keyframes kbSlideIn {
      from { transform: translateX(22px) scale(.97); opacity: 0; }
      to { transform: translateX(0) scale(1); opacity: 1; }
    }

    .kb-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 13px 14px 10px;
      gap: 8px;
    }
    /* Segmented pill switcher (iOS / inZOI style) */
    .kb-tabs {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 3px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.14);
    }
    .kb-tab {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 28px;
      padding: 0 11px;
      border-radius: 999px;
      border: none;
      background: transparent;
      color: rgba(255, 255, 255, 0.66);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: .01em;
      cursor: pointer;
      transition: background .18s, color .18s, box-shadow .18s;
    }
    .kb-tab.active {
      background: rgba(255, 255, 255, 0.92);
      color: #111827;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
    }
    .kb-tab:disabled { opacity: .32; cursor: not-allowed; }
    .kb-close {
      width: 28px;
      height: 28px;
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.10);
      color: rgba(255, 255, 255, 0.9);
      font-size: 16px;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background .16s;
    }
    .kb-close:hover { background: rgba(255, 255, 255, 0.22); }

    /* Seamless Ceramic-Glass Squircle Slot Grid (no dashed wireframes!) */
    .kb-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 8px;
      padding: 4px 14px 14px;
      overflow-y: auto;
    }
    .kb-slot {
      position: relative;
      aspect-ratio: 1 / 1;
      border-radius: 17px;
      border: 1px solid rgba(255, 255, 255, 0.08);
      background: rgba(255, 255, 255, 0.045);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: default;
      padding: 0;
      transition: transform .16s cubic-bezier(0.22, 1, 0.36, 1), border-color .16s, background .16s, box-shadow .16s;
    }
    .kb-slot.filled {
      border-color: rgba(255, 255, 255, 0.20);
      background: linear-gradient(160deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.06) 100%);
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.28);
      cursor: pointer;
    }
    .kb-slot.filled:hover {
      transform: translateY(-2px) scale(1.03);
      border-color: rgba(255, 255, 255, 0.44);
    }
    .kb-slot.selected {
      transform: translateY(-2px) scale(1.04);
      border-color: rgba(167, 243, 208, 0.92);
      background: linear-gradient(160deg, rgba(167, 243, 208, 0.26) 0%, rgba(110, 231, 183, 0.10) 100%);
      box-shadow: 0 0 0 2px rgba(167, 243, 208, 0.32), 0 10px 24px rgba(110, 231, 183, 0.22);
    }
    .kb-slot img {
      width: 74%;
      height: 74%;
      object-fit: contain;
      filter: drop-shadow(0 5px 10px rgba(0, 0, 0, 0.38));
      pointer-events: none;
    }
    .kb-qty {
      position: absolute;
      right: 4px;
      bottom: 4px;
      min-width: 17px;
      height: 17px;
      padding: 0 4px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.90);
      color: #0f172a;
      font-size: 9.5px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-variant-numeric: tabular-nums;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.28);
      pointer-events: none;
    }

    /* Sleek inZOI Floating Action Dock (icon pills, zero bulky brick buttons) */
    .kb-actions {
      display: none;
      flex-direction: column;
      gap: 8px;
      margin: 0 12px 12px;
      padding: 10px 11px;
      border-radius: 18px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);
    }
    .kb-actions.show { display: flex; }
    .kb-act-info {
      display: flex;
      align-items: center;
      gap: 9px;
      min-width: 0;
    }
    .kb-act-meta {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
      flex: 1;
    }
    .kb-act-name {
      font-size: 11.5px;
      font-weight: 800;
      color: #f8fafc;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      line-height: 1.1;
    }
    .kb-stat-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }
    .kb-chip {
      display: inline-flex;
      align-items: center;
      padding: 2px 6px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 800;
      line-height: 1.1;
      letter-spacing: .01em;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
      background: rgba(255, 255, 255, 0.12);
      color: #f1f5f9;
      border: 1px solid rgba(255, 255, 255, 0.14);
    }
    .kb-chip.hunger { background: rgba(251, 191, 36, 0.22); border-color: rgba(251, 191, 36, 0.44); color: #fde68a; }
    .kb-chip.energy { background: rgba(56, 189, 248, 0.22); border-color: rgba(56, 189, 248, 0.44); color: #bae6fd; }
    .kb-chip.mood   { background: rgba(52, 211, 153, 0.22); border-color: rgba(52, 211, 153, 0.44); color: #a7f3d0; }
    .kb-chip.neg    { background: rgba(248, 113, 113, 0.22); border-color: rgba(248, 113, 113, 0.46); color: #fecaca; }
    .kb-chip.info   { background: rgba(148, 163, 184, 0.20); border-color: rgba(148, 163, 184, 0.36); color: #e2e8f0; }

    /* Floating interactive feedback popup on item use/move */
    #kos-bag-fx-layer {
      position: fixed;
      right: max(22px, env(safe-area-inset-right, 22px));
      top: max(18px, env(safe-area-inset-top, 18px));
      z-index: 955;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
      pointer-events: none;
    }
    .kb-fx-pop {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      padding: 7px 11px;
      border-radius: 999px;
      background: linear-gradient(155deg, rgba(18, 24, 34, 0.90) 0%, rgba(12, 16, 24, 0.92) 100%);
      border: 1px solid rgba(255, 255, 255, 0.26);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22);
      color: #fff;
      font-family: var(--ig-font, 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif);
      font-size: 11px;
      font-weight: 800;
      animation: kbFxFloat 1.75s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .kb-fx-pop img {
      width: 20px;
      height: 20px;
      object-fit: contain;
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.4));
    }
    @keyframes kbFxFloat {
      0%   { transform: translateY(10px) scale(0.92); opacity: 0; }
      14%  { transform: translateY(0) scale(1.03); opacity: 1; }
      28%  { transform: translateY(-2px) scale(1); opacity: 1; }
      78%  { transform: translateY(-8px) scale(1); opacity: 1; }
      100% { transform: translateY(-22px) scale(0.96); opacity: 0; }
    }
    @keyframes kbQtyPop {
      0%   { transform: scale(1); }
      40%  { transform: scale(1.32); }
      100% { transform: scale(1); }
    }
    .kb-qty.pop { animation: kbQtyPop .26s cubic-bezier(0.22, 1, 0.36, 1); }
    .kb-act-thumb {
      width: 34px;
      height: 34px;
      border-radius: 11px;
      background: rgba(255, 255, 255, 0.12);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .kb-act-thumb img { width: 26px; height: 26px; object-fit: contain; }
    .kb-act-row { display: flex; align-items: center; gap: 6px; flex: 1; justify-content: flex-end; }
    .kb-act-btn {
      height: 34px;
      padding: 0 11px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.20);
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      white-space: nowrap;
      transition: transform .12s, background .14s;
    }
    .kb-act-btn:hover { background: rgba(255, 255, 255, 0.22); transform: translateY(-1px); }
    .kb-act-btn.use {
      background: rgba(167, 243, 208, 0.92);
      border-color: transparent;
      color: #064e3b;
    }
    .kb-act-btn.use:hover { background: #a7f3d0; }
    .kb-act-btn.fridge {
      background: rgba(125, 211, 252, 0.22);
      border-color: rgba(125, 211, 252, 0.50);
      color: #e0f2fe;
    }
    .kb-act-btn.drop {
      width: 34px;
      padding: 0;
      background: rgba(252, 165, 165, 0.18);
      border-color: rgba(252, 165, 165, 0.42);
      color: #fecaca;
    }

    body:not(.sm2d-active) #hotbar #slot-bag { position: relative !important; overflow: visible !important; }
    body:not(.sm2d-active) #hotbar #slot-bag svg {
      width: 22px !important;
      height: 22px !important;
      stroke: #f8fafc !important;
      fill: none !important;
      color: #f8fafc !important;
    }
    body:not(.sm2d-active) #hotbar #slot-bag #slot-bag-badge.kb-hud-dot,
    .kb-hud-dot {
      position: absolute !important;
      top: -4px !important;
      right: -4px !important;
      z-index: 6 !important;
      min-width: 15px !important;
      width: 15px !important;
      height: 15px !important;
      padding: 0 3px !important;
      border-radius: 999px !important;
      background: #10b981 !important;
      color: #ffffff !important;
      border: 1.5px solid #ffffff !important;
      font-size: 8.5px !important;
      font-weight: 800 !important;
      display: none !important;
      align-items: center !important;
      justify-content: center !important;
      line-height: 1 !important;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.35) !important;
      pointer-events: none !important;
    }
    body:not(.sm2d-active) #hotbar #slot-bag #slot-bag-badge.kb-hud-dot.show,
    .kb-hud-dot.show { display: inline-flex !important; }
  `;
  document.head.appendChild(st);
}

export function initBackpackSystem(G) {
  const state = {
    bag: [],   // [{ id, qty }]
    trunk: [], // [{ id, qty }]
    activeTab: 'bag',
    selectedIdx: -1,
    open: false
  };

  function getVehicleInfo() {
    let isCar = false;
    try {
      if (window.ShowroomSystem && typeof window.ShowroomSystem.getActiveVehicle === 'function') {
        const v = window.ShowroomSystem.getActiveVehicle();
        if (v && v.isCar) isCar = true;
      }
    } catch (_) {}
    const sm = G.streetMap2DState;
    const isNear = !!(sm && (sm.mode === 'bike' || (sm.vehicleZone === sm.currentZone && Math.abs((sm.worldX || 0) - (sm.vehicleWorldX || 0)) <= 140)));
    const inRoom = !!(G.streetWorld && G.streetWorld.zone === 'interior');
    return {
      isCar,
      trunkMax: isCar ? TRUNK_CAR_SLOTS : TRUNK_BIKE_SLOTS,
      canAccessTrunk: isNear || inRoom
    };
  }

  function persist() {
    try {
      window.localStorage.setItem(BACKPACK_STORAGE_KEY, JSON.stringify({
        bag: state.bag,
        trunk: state.trunk
      }));
    } catch (_) {}
  }

  function load() {
    try {
      const raw = window.localStorage.getItem(BACKPACK_STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && Array.isArray(d.bag)) state.bag = d.bag.filter((s) => s && CARRY_ITEMS[s.id] && s.qty > 0);
      if (d && Array.isArray(d.trunk)) state.trunk = d.trunk.filter((s) => s && CARRY_ITEMS[s.id] && s.qty > 0);
    } catch (_) {}
  }

  function _tryInsertInto(arr, maxSlots, itemId, qty, mutate) {
    let left = Math.max(1, Math.round(Number(qty) || 1));
    const list = mutate ? arr : arr.map((s) => ({ ...s }));
    // Stack onto existing slots first
    for (let i = 0; i < list.length && left > 0; i++) {
      if (list[i].id === itemId && list[i].qty < MAX_STACK_PER_SLOT) {
        const add = Math.min(MAX_STACK_PER_SLOT - list[i].qty, left);
        list[i].qty += add;
        left -= add;
      }
    }
    // Use empty slots
    while (left > 0 && list.length < maxSlots) {
      const add = Math.min(MAX_STACK_PER_SLOT, left);
      list.push({ id: itemId, qty: add });
      left -= add;
    }
    return left === 0;
  }

  function canCarryBundle(entries = []) {
    if (!Array.isArray(entries) || entries.length === 0) return true;
    const vi = getVehicleInfo();
    const simBag = state.bag.map((s) => ({ ...s }));
    const simTrunk = state.trunk.map((s) => ({ ...s }));
    for (let i = 0; i < entries.length; i++) {
      const [itemId, qty] = entries[i];
      if (!CARRY_ITEMS[itemId]) return false;
      if (_tryInsertInto(simBag, BAG_MAX_SLOTS, itemId, qty, false)) {
        _tryInsertInto(simBag, BAG_MAX_SLOTS, itemId, qty, true);
      } else if (vi.canAccessTrunk && _tryInsertInto(simTrunk, vi.trunkMax, itemId, qty, false)) {
        _tryInsertInto(simTrunk, vi.trunkMax, itemId, qty, true);
      } else {
        return false;
      }
    }
    return true;
  }

  function canCarryItem(itemId, qty = 1) {
    return canCarryBundle([[itemId, qty]]);
  }

  function addCarryItem(itemId, qty = 1, preferTrunk = false) {
    if (!CARRY_ITEMS[itemId]) return { ok: false, storedIn: null };
    const vi = getVehicleInfo();
    const order = preferTrunk && vi.canAccessTrunk ? ['trunk', 'bag'] : ['bag', 'trunk'];
    for (let i = 0; i < order.length; i++) {
      const tgt = order[i];
      if (tgt === 'trunk' && !vi.canAccessTrunk) continue;
      const arr = tgt === 'bag' ? state.bag : state.trunk;
      const maxS = tgt === 'bag' ? BAG_MAX_SLOTS : vi.trunkMax;
      if (_tryInsertInto(arr, maxS, itemId, qty, false)) {
        _tryInsertInto(arr, maxS, itemId, qty, true);
        persist();
        syncHudBadge();
        if (state.open) renderModal();
        return { ok: true, storedIn: tgt };
      }
    }
    return { ok: false, storedIn: null };
  }

  function buildEffectChips(effect, deltas = null) {
    const chips = [];
    const defs = [
      { key: 'hunger', label: 'Lapar', cls: 'hunger' },
      { key: 'energy', label: 'Energi', cls: 'energy' },
      { key: 'mood', label: 'Mood', cls: 'mood' }
    ];
    defs.forEach(({ key, label, cls }) => {
      const planned = Number(effect && effect[key]) || 0;
      if (!planned) return;
      if (deltas) {
        const d = Math.round(deltas[key] || 0);
        if (planned > 0 && d <= 0) {
          chips.push({ text: `${label} Penuh`, cls: 'info' });
        } else {
          chips.push({ text: `${label} ${d > 0 ? '+' : ''}${d}%`, cls: d < 0 ? 'neg' : cls });
        }
      } else {
        chips.push({ text: `${label} ${planned > 0 ? '+' : ''}${planned}%`, cls: planned < 0 ? 'neg' : cls });
      }
    });
    return chips;
  }

  let fxLayer = null;
  function spawnFeedbackPopup(itemId, chips, labelOverride = '') {
    if (typeof document === 'undefined' || !document.body || typeof document.body.appendChild !== 'function') return;
    if (!fxLayer || !document.body.contains(fxLayer)) {
      fxLayer = document.createElement('div');
      fxLayer.id = 'kos-bag-fx-layer';
      document.body.appendChild(fxLayer);
    }
    const pop = document.createElement('div');
    pop.className = 'kb-fx-pop';
    const sprite = itemId ? getItemSprite(itemId) : '';
    const chipHtml = (chips || []).map((c) => `<span class="kb-chip ${c.cls}">${c.text}</span>`).join('');
    pop.innerHTML =
      (sprite ? `<img src="${sprite}" alt="" />` : '') +
      (labelOverride ? `<span>${labelOverride}</span>` : '') +
      chipHtml;
    fxLayer.appendChild(pop);
    // Keep at most 3 simultaneous floating popups
    while (fxLayer.children.length > 3) {
      fxLayer.removeChild(fxLayer.firstChild);
    }
    setTimeout(() => {
      if (pop.parentNode) pop.parentNode.removeChild(pop);
    }, 1820);
  }

  function consumeSlot(containerKey, idx) {
    const arr = containerKey === 'trunk' ? state.trunk : state.bag;
    const slot = arr[idx];
    if (!slot || !CARRY_ITEMS[slot.id]) return false;
    const def = CARRY_ITEMS[slot.id];
    if (def.raw) {
      if (typeof G.playTone === 'function') G.playTone(260, 0.08, 'sine', 0.05);
      const inRoom = !(G.streetWorld && G.streetWorld.zone && G.streetWorld.zone !== 'interior');
      if (inRoom && typeof G.openCookingModal === 'function') {
        closeModal();
        G.openCookingModal(slot.id);
      } else if (typeof G.showToast === 'function') {
        G.showToast('Bahan mentah · Masak di kompor kos');
      }
      return false;
    }
    const itemId = slot.id;
    const beforeH = G.sim ? (Number(G.sim.hunger) || 0) : 0;
    const beforeM = G.sim ? (Number(G.sim.mood) || 0) : 0;
    const beforeE = G.sim ? (Number(G.sim.energy) || 0) : 0;
    if (G.sim) {
      if (def.effect.hunger) G.sim.hunger = Math.min(100, beforeH + def.effect.hunger);
      if (def.effect.mood) G.sim.mood = Math.max(0, Math.min(100, beforeM + def.effect.mood));
      if (def.effect.energy) G.sim.energy = Math.min(100, beforeE + def.effect.energy);
    }
    const deltas = {
      hunger: G.sim ? (G.sim.hunger - beforeH) : (def.effect.hunger || 0),
      mood: G.sim ? (G.sim.mood - beforeM) : (def.effect.mood || 0),
      energy: G.sim ? (G.sim.energy - beforeE) : (def.effect.energy || 0)
    };
    const chips = buildEffectChips(def.effect, deltas);
    const shortStats = chips.map((c) => c.text).join(' · ');

    slot.qty -= 1;
    const emptied = slot.qty <= 0;
    if (emptied) {
      arr.splice(idx, 1);
      state.selectedIdx = -1;
    }
    persist();
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
    if (typeof G.playTone === 'function') G.playTone(580, 0.07, 'triangle', 0.05);
    if (typeof G.showToast === 'function') G.showToast(shortStats ? `${def.name} · ${shortStats}` : `${def.name} ✓`);
    spawnFeedbackPopup(itemId, chips, def.name);
    syncHudBadge();
    if (state.open) {
      renderModal();
      if (!emptied && cardEls && cardEls.grid) {
        const qtyEl = cardEls.grid.querySelector(`[data-kb-slot="${idx}"] .kb-qty`);
        if (qtyEl) { qtyEl.classList.remove('pop'); void qtyEl.offsetWidth; qtyEl.classList.add('pop'); }
      }
    }
    return true;
  }

  function persistFridgeItems() {
    try {
      window.localStorage.setItem(FRIDGE_ITEMS_STORAGE_KEY, JSON.stringify((G.sim && G.sim.fridgeItems) || {}));
    } catch (_) {}
  }

  function loadFridgeItems() {
    if (!G.sim) return;
    if (!G.sim.fridgeItems || typeof G.sim.fridgeItems !== 'object') G.sim.fridgeItems = {};
    try {
      const raw = window.localStorage.getItem(FRIDGE_ITEMS_STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && typeof d === 'object') {
        Object.keys(d).forEach((k) => {
          if (CARRY_ITEMS[k] && Number(d[k]) > 0) {
            G.sim.fridgeItems[k] = Math.max(0, Math.floor(Number(d[k])));
          }
        });
      }
    } catch (_) {}
  }

  function getFridgeItemQty(itemId) {
    if (!G.sim || !CARRY_ITEMS[itemId]) return 0;
    if (SIM_DIRECT_FRIDGE_KEYS.has(itemId)) return Math.max(0, Math.floor(Number(G.sim[itemId]) || 0));
    const exact = (G.sim.fridgeItems && Number(G.sim.fridgeItems[itemId])) || 0;
    if (itemId === 'bakso') return Math.max(0, Math.floor(exact + (Number(G.sim.baksoBungkus) || 0)));
    return Math.max(0, Math.floor(exact));
  }

  function addFridgeItemQty(itemId, delta) {
    if (!G.sim || !CARRY_ITEMS[itemId]) return 0;
    const d = Math.round(Number(delta) || 0);
    if (SIM_DIRECT_FRIDGE_KEYS.has(itemId)) {
      G.sim[itemId] = Math.max(0, (Number(G.sim[itemId]) || 0) + d);
      return G.sim[itemId];
    }
    if (!G.sim.fridgeItems || typeof G.sim.fridgeItems !== 'object') G.sim.fridgeItems = {};
    if (itemId === 'bakso' && d < 0 && (G.sim.baksoBungkus || 0) > 0) {
      const takeLegacy = Math.min(G.sim.baksoBungkus, Math.abs(d));
      G.sim.baksoBungkus -= takeLegacy;
      const rest = d + takeLegacy;
      if (rest < 0) G.sim.fridgeItems[itemId] = Math.max(0, (G.sim.fridgeItems[itemId] || 0) + rest);
    } else {
      G.sim.fridgeItems[itemId] = Math.max(0, (Number(G.sim.fridgeItems[itemId]) || 0) + d);
      if (G.sim.fridgeItems[itemId] <= 0) delete G.sim.fridgeItems[itemId];
    }
    persistFridgeItems();
    return getFridgeItemQty(itemId);
  }

  function consumeFromFridge(itemId) {
    const def = CARRY_ITEMS[itemId];
    if (!def || !G.sim) return false;
    if (def.raw) {
      if (typeof G.playTone === 'function') G.playTone(260, 0.08, 'sine', 0.05);
      if (typeof G.openCookingModal === 'function') {
        if (typeof G.closeFridgeModal === 'function') G.closeFridgeModal();
        G.openCookingModal(itemId);
      } else if (typeof G.showToast === 'function') {
        G.showToast('Bahan mentah · Masak di kompor kos');
      }
      return false;
    }
    if (itemId === 'air') {
      const beforeE = Number(G.sim.energy) || 0;
      const beforeM = Number(G.sim.mood) || 0;
      G.sim.energy = Math.min(100, beforeE + 10);
      G.sim.mood = Math.min(100, beforeM + 5);
      if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
      if (typeof G.playTone === 'function') G.playTone(620, 0.07, 'sine', 0.05);
      if (typeof G.showToast === 'function') G.showToast('Air Dingin · Energi +10% · Mood +5%');
      spawnFeedbackPopup('air', [{ text: 'Energi +10%', cls: 'energy' }, { text: 'Mood +5%', cls: 'mood' }], 'Air Mineral');
      return true;
    }
    if (getFridgeItemQty(itemId) <= 0) return false;
    const beforeH = Number(G.sim.hunger) || 0;
    const beforeM = Number(G.sim.mood) || 0;
    const beforeE = Number(G.sim.energy) || 0;
    if (def.effect.hunger) G.sim.hunger = Math.min(100, beforeH + def.effect.hunger);
    if (def.effect.mood) G.sim.mood = Math.max(0, Math.min(100, beforeM + def.effect.mood));
    if (def.effect.energy) G.sim.energy = Math.min(100, beforeE + def.effect.energy);
    addFridgeItemQty(itemId, -1);
    const deltas = {
      hunger: G.sim.hunger - beforeH,
      mood: G.sim.mood - beforeM,
      energy: G.sim.energy - beforeE
    };
    const chips = buildEffectChips(def.effect, deltas);
    const shortStats = chips.map((c) => c.text).join(' · ');
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    if (typeof G.syncFridgeUI === 'function') G.syncFridgeUI();
    if (typeof G.playTone === 'function') G.playTone(580, 0.07, 'triangle', 0.05);
    if (typeof G.showToast === 'function') G.showToast(shortStats ? `${def.name} · ${shortStats}` : `${def.name} ✓`);
    spawnFeedbackPopup(itemId, chips, def.name);
    return true;
  }

  function takeFridgeToBag(itemId) {
    const def = CARRY_ITEMS[itemId];
    if (!def || itemId === 'air' || getFridgeItemQty(itemId) <= 0) return false;
    if (!canCarryItem(itemId, 1)) {
      if (typeof G.showToast === 'function') G.showToast('Tas penuh');
      return false;
    }
    addFridgeItemQty(itemId, -1);
    addCarryItem(itemId, 1);
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    if (typeof G.syncFridgeUI === 'function') G.syncFridgeUI();
    if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('money.plastic_touch', { vol: 0.85 });
    else if (typeof G.playTone === 'function') G.playTone(520, 0.05, 'sine', 0.04);
    spawnFeedbackPopup(itemId, [{ text: '→ Tas ×1', cls: 'info' }], def.name);
    return true;
  }

  function moveToFridge(containerKey, idx) {
    const arr = containerKey === 'trunk' ? state.trunk : state.bag;
    const slot = arr[idx];
    if (!slot || !CARRY_ITEMS[slot.id]) return false;
    const def = CARRY_ITEMS[slot.id];
    if (!def.fridgeKey || !G.sim) return false;
    const itemId = slot.id;
    const movedQty = slot.qty;
    addFridgeItemQty(itemId, movedQty);
    arr.splice(idx, 1);
    state.selectedIdx = -1;
    persist();
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    if (typeof G.syncFridgeUI === 'function') G.syncFridgeUI();
    if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('money.plastic_touch', { vol: 0.9, rate: 1.08 });
    else if (typeof G.playTone === 'function') G.playTone(660, 0.07, 'sine', 0.05);
    if (typeof G.showToast === 'function') G.showToast(`${def.name} ×${movedQty} → Kulkas`);
    spawnFeedbackPopup(itemId, [{ text: `→ Kulkas ×${movedQty}`, cls: 'energy' }], def.name);
    syncHudBadge();
    if (state.open) renderModal();
    return true;
  }

  function moveBetween(fromKey, idx) {
    const vi = getVehicleInfo();
    const toKey = fromKey === 'bag' ? 'trunk' : 'bag';
    if (toKey === 'trunk' && !vi.canAccessTrunk) {
      if (typeof G.showToast === 'function') G.showToast('Dekati kendaraan');
      return false;
    }
    const fromArr = fromKey === 'bag' ? state.bag : state.trunk;
    const toArr = toKey === 'bag' ? state.bag : state.trunk;
    const maxS = toKey === 'bag' ? BAG_MAX_SLOTS : vi.trunkMax;
    const slot = fromArr[idx];
    if (!slot) return false;
    const itemId = slot.id;
    const movedQty = slot.qty;
    const def = CARRY_ITEMS[itemId];
    if (!_tryInsertInto(toArr, maxS, itemId, movedQty, false)) {
      if (typeof G.showToast === 'function') G.showToast(toKey === 'bag' ? 'Tas penuh' : 'Bagasi penuh');
      return false;
    }
    _tryInsertInto(toArr, maxS, itemId, movedQty, true);
    fromArr.splice(idx, 1);
    state.selectedIdx = -1;
    persist();
    if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('money.plastic_touch', { vol: 0.85 });
    else if (typeof G.playTone === 'function') G.playTone(520, 0.05, 'sine', 0.04);
    spawnFeedbackPopup(itemId, [{ text: `${toKey === 'bag' ? '→ Tas' : '→ Bagasi'} ×${movedQty}`, cls: 'info' }], def ? def.name : '');
    syncHudBadge();
    if (state.open) renderModal();
    return true;
  }

  function dropOne(containerKey, idx) {
    const arr = containerKey === 'trunk' ? state.trunk : state.bag;
    const slot = arr[idx];
    if (!slot) return false;
    const itemId = slot.id;
    const def = CARRY_ITEMS[itemId];
    slot.qty -= 1;
    if (slot.qty <= 0) {
      arr.splice(idx, 1);
      state.selectedIdx = -1;
    }
    persist();
    if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.trash', { vol: 0.9 });
    else if (typeof G.playTone === 'function') G.playTone(260, 0.06, 'triangle', 0.04);
    spawnFeedbackPopup(itemId, [{ text: '-1 Buang', cls: 'neg' }], def ? def.name : '');
    syncHudBadge();
    if (state.open) renderModal();
    return true;
  }

  function syncHudBadge() {
    const count = state.bag.reduce((s, x) => s + x.qty, 0);
    ['sm2d-bag-badge', 'slot-bag-badge'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = count > 99 ? '99' : String(count);
      el.classList.toggle('show', count > 0);
    });
  }

  let backdrop = null;
  let cardEls = null;
  function ensureModal() {
    injectBackpackStylesOnce();
    if (backdrop && document.body.contains(backdrop) && cardEls) return backdrop;
    backdrop = document.createElement('div');
    backdrop.id = 'kos-bag-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.innerHTML = `
      <div class="kb-card">
        <div class="kb-head">
          <div class="kb-tabs">
            <button type="button" class="kb-tab" data-kb-tab="bag"></button>
            <button type="button" class="kb-tab" data-kb-tab="trunk"></button>
          </div>
          <button type="button" class="kb-close" data-kb-close aria-label="Tutup">×</button>
        </div>
        <div class="kb-grid"></div>
        <div class="kb-actions"></div>
      </div>
    `;
    cardEls = {
      bagTab: backdrop.querySelector('[data-kb-tab="bag"]'),
      trunkTab: backdrop.querySelector('[data-kb-tab="trunk"]'),
      closeBtn: backdrop.querySelector('[data-kb-close]'),
      grid: backdrop.querySelector('.kb-grid'),
      actions: backdrop.querySelector('.kb-actions')
    };

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    backdrop.addEventListener('animationend', () => {
      backdrop.classList.remove('kb-anim');
    });
    cardEls.closeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeModal();
    });
    cardEls.bagTab.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (state.activeTab === 'bag') return;
      state.activeTab = 'bag';
      state.selectedIdx = -1;
      renderModal();
    });
    cardEls.trunkTab.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (cardEls.trunkTab.disabled || state.activeTab === 'trunk') return;
      state.activeTab = 'trunk';
      state.selectedIdx = -1;
      renderModal();
    });
    cardEls.grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-kb-slot]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const idx = Number(btn.dataset.kbSlot);
      state.selectedIdx = state.selectedIdx === idx ? -1 : idx;
      renderModal();
    });
    cardEls.actions.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-kb-act]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const act = btn.dataset.kbAct;
      if (act === 'use') consumeSlot(state.activeTab, state.selectedIdx);
      else if (act === 'fridge') moveToFridge(state.activeTab, state.selectedIdx);
      else if (act === 'move') moveBetween(state.activeTab, state.selectedIdx);
      else if (act === 'drop') dropOne(state.activeTab, state.selectedIdx);
    });

    document.body.appendChild(backdrop);
    return backdrop;
  }

  function renderModal() {
    ensureModal();
    const vi = getVehicleInfo();
    if (state.activeTab === 'trunk' && !vi.canAccessTrunk) state.activeTab = 'bag';
    const arr = state.activeTab === 'trunk' ? state.trunk : state.bag;
    const maxS = state.activeTab === 'trunk' ? vi.trunkMax : BAG_MAX_SLOTS;
    const inRoom = !!(G.streetWorld && G.streetWorld.zone === 'interior');

    // 1. Update tabs without recreating buttons
    const bagSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M8 13h8"/></svg>`;
    const vehSvg = vi.isCar
      ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14v-5l-2-5H7l-2 5z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/></svg>`
      : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M9 17h5l3-6h-3l-2-3H9"/></svg>`;
    cardEls.bagTab.classList.toggle('active', state.activeTab === 'bag');
    const bagTabSig = `${state.bag.length}/${BAG_MAX_SLOTS}`;
    if (cardEls.bagTab.dataset.sig !== bagTabSig) {
      cardEls.bagTab.dataset.sig = bagTabSig;
      cardEls.bagTab.innerHTML = `${bagSvg}<span>${bagTabSig}</span>`;
    }
    cardEls.trunkTab.classList.toggle('active', state.activeTab === 'trunk');
    cardEls.trunkTab.disabled = !vi.canAccessTrunk;
    if (!vi.canAccessTrunk) cardEls.trunkTab.title = 'Dekati kendaraan';
    else cardEls.trunkTab.removeAttribute('title');
    const trunkTabSig = `${vi.isCar ? 'c' : 'b'}:${state.trunk.length}/${vi.trunkMax}`;
    if (cardEls.trunkTab.dataset.sig !== trunkTabSig) {
      cardEls.trunkTab.dataset.sig = trunkTabSig;
      cardEls.trunkTab.innerHTML = `${vehSvg}<span>${state.trunk.length}/${vi.trunkMax}</span>`;
    }

    // 2. Patch grid slots in-place (zero image reload / flicker)
    // Preserve overflow slots (e.g., items left from 12-slot car trunk when riding a 6-slot bike) so items are never hidden!
    const renderSlotCount = state.activeTab === 'trunk' ? Math.max(maxS, arr.length) : maxS;
    const itemsSig = `${state.activeTab}|${maxS}|${renderSlotCount}|` + arr.map((s) => `${s.id}:${s.qty}`).join(',');
    if (cardEls.grid.dataset.itemsSig !== itemsSig) {
      cardEls.grid.dataset.itemsSig = itemsSig;
      const slotsHtml = [];
      for (let i = 0; i < renderSlotCount; i++) {
        const s = arr[i];
        const isOverflow = state.activeTab === 'trunk' && i >= maxS;
        if (s && CARRY_ITEMS[s.id]) {
          const def = CARRY_ITEMS[s.id];
          const ovStyle = isOverflow ? ' style="border-color:rgba(251,191,36,0.68);background:rgba(251,191,36,0.12);"' : '';
          const ovTitle = isOverflow ? `${def.name} ×${s.qty} (Kelebihan bagasi mobil — keluarkan dulu)` : `${def.name} ×${s.qty}`;
          slotsHtml.push(
            `<button type="button" class="kb-slot filled${isOverflow ? ' overflow' : ''}"${ovStyle} data-kb-slot="${i}" title="${ovTitle}" aria-label="${def.name}">` +
              `<img src="${getItemSprite(s.id)}" alt="${def.name}" />` +
              `<span class="kb-qty">${s.qty}</span>` +
            `</button>`
          );
        } else {
          slotsHtml.push('<div class="kb-slot" aria-hidden="true"></div>');
        }
      }
      cardEls.grid.innerHTML = slotsHtml.join('');
    }
    // Toggle selected class without rebuilding slot DOM
    cardEls.grid.querySelectorAll('[data-kb-slot]').forEach((btn) => {
      btn.classList.toggle('selected', Number(btn.dataset.kbSlot) === state.selectedIdx);
    });

    // 3. Patch action dock only when selection/context changes
    const selSlot = (state.selectedIdx >= 0 && arr[state.selectedIdx]) ? arr[state.selectedIdx] : null;
    const selDef = selSlot ? CARRY_ITEMS[selSlot.id] : null;
    const showFridge = !!(inRoom && selDef && selDef.fridgeKey);
    const showMove = vi.canAccessTrunk && !!selDef;
    cardEls.actions.classList.toggle('show', !!selDef);
    const actSig = selDef ? `${state.activeTab}|${selSlot.id}|${showFridge ? 1 : 0}|${showMove ? 1 : 0}` : '';
    if (cardEls.actions.dataset.actSig !== actSig) {
      cardEls.actions.dataset.actSig = actSig;
      if (selDef) {
        const previewChips = selDef.raw
          ? '<span class="kb-chip mood">Mentah · Masak di kompor</span>'
          : buildEffectChips(selDef.effect, null).map((c) => `<span class="kb-chip ${c.cls}">${c.text}</span>`).join('');
        cardEls.actions.innerHTML = `
          <div class="kb-act-info">
            <div class="kb-act-thumb" title="${selDef.name}"><img src="${getItemSprite(selSlot.id)}" alt="${selDef.name}" /></div>
            <div class="kb-act-meta">
              <div class="kb-act-name">${selDef.name}</div>
              <div class="kb-stat-chips">${previewChips}</div>
            </div>
          </div>
          <div class="kb-act-row">
            <button type="button" class="kb-act-btn use" data-kb-act="use" title="${selDef.raw ? 'Masak di Kompor' : 'Pakai'}">${selDef.raw ? 'Masak' : 'Pakai'}</button>
            ${showFridge ? '<button type="button" class="kb-act-btn fridge" data-kb-act="fridge" title="Simpan ke Kulkas"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="5" y1="10" x2="19" y2="10"/><line x1="9" y1="6" x2="9" y2="8"/></svg></button>' : ''}
            ${showMove ? `<button type="button" class="kb-act-btn" data-kb-act="move" title="${state.activeTab === 'bag' ? 'Ke Bagasi' : 'Ke Tas'}">${state.activeTab === 'bag' ? '→ Bagasi' : '→ Tas'}</button>` : ''}
            <button type="button" class="kb-act-btn drop" data-kb-act="drop" title="Buang 1"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg></button>
          </div>
        `;
      } else {
        cardEls.actions.innerHTML = '';
      }
    }
  }

  function openModal() {
    ensureModal();
    state.open = true;
    state.selectedIdx = -1;
    renderModal();
    backdrop.classList.add('open', 'kb-anim');
    if (G.sfx && typeof G.sfx.play === 'function') {
      G.sfx.play('room.zip_bag', { fallback: () => { if (typeof G.playTone === 'function') G.playTone(500, 0.05, 'sine', 0.04); } });
    } else if (typeof G.playTone === 'function') G.playTone(500, 0.05, 'sine', 0.04);
  }

  function closeModal() {
    state.open = false;
    state.selectedIdx = -1;
    if (backdrop) backdrop.classList.remove('open', 'kb-anim');
  }

  function toggleModal() {
    if (state.open) closeModal();
    else openModal();
  }

  function bindHudButtons() {
    const smBtn = document.getElementById('sm2d-btn-bag');
    if (smBtn && !smBtn.dataset.bagBound) {
      smBtn.dataset.bagBound = '1';
      smBtn.addEventListener('click', (e) => { e.stopPropagation(); smBtn.blur(); toggleModal(); });
    }
    const inBtn = document.getElementById('slot-bag');
    if (inBtn && !inBtn.dataset.bagBound) {
      inBtn.dataset.bagBound = '1';
      inBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleModal(); });
    }
  }

  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
    if (e.key === 'Escape' && state.open) {
      const qris = document.getElementById('qris-pay-backdrop');
      if (qris && qris.classList.contains('open')) return;
      if (G.phoneState && G.phoneState.open) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      closeModal();
      return;
    }
    const k = e.key.toLowerCase();
    if ((k === 'b' || k === 'i') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) {
      const topBlockingSel = '#qris-pay-backdrop.open, #angkot-mg-root.open, #z5-drag-layer.open, #modal-day.open, #modal-pc.open, #modal-difficulty.open, #gta-phone-wrap.open, #buku-target-modal.open, #social-modal.open, #showroom-modal.open, #polsek-melati-modal.open, #rs-melati-modal.open, #wardrobe-modal.open, #fridge-hud.open, #kos-cook-backdrop.open';
      const blocked = (!state.open && !!document.querySelector(topBlockingSel))
        || !!document.querySelector('#qris-pay-backdrop.open, #angkot-mg-root.open, #z5-drag-layer.open')
        || (typeof G.nyopetState !== 'undefined' && G.nyopetState.open)
        || !!(G.streetCombat && G.streetCombat.state && G.streetCombat.state.active)
        || (typeof G.brawlState !== 'undefined' && G.brawlState.open);
      if (blocked) return;
      e.preventDefault();
      toggleModal();
    }
  }, true);

  load();
  loadFridgeItems();
  injectBackpackStylesOnce();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { bindHudButtons(); syncHudBadge(); });
  } else {
    bindHudButtons();
    syncHudBadge();
  }

  function getOwnedIngredientQty(itemId) {
    let total = 0;
    for (let i = 0; i < state.bag.length; i++) {
      if (state.bag[i].id === itemId) total += state.bag[i].qty || 0;
    }
    const vi = getVehicleInfo();
    if (vi.canAccessTrunk) {
      for (let i = 0; i < state.trunk.length; i++) {
        if (state.trunk[i].id === itemId) total += state.trunk[i].qty || 0;
      }
    }
    total += getFridgeItemQty(itemId);
    return total;
  }

  function consumeIngredientAny(itemId, qty = 1) {
    let need = Math.max(0, Math.round(Number(qty) || 0));
    if (need <= 0) return true;
    if (getOwnedIngredientQty(itemId) < need) return false;
    // 1. From Bag
    for (let i = state.bag.length - 1; i >= 0 && need > 0; i--) {
      if (state.bag[i].id !== itemId) continue;
      const take = Math.min(state.bag[i].qty, need);
      state.bag[i].qty -= take;
      need -= take;
      if (state.bag[i].qty <= 0) state.bag.splice(i, 1);
    }
    // 2. From Trunk (if near vehicle)
    const vi = getVehicleInfo();
    if (need > 0 && vi.canAccessTrunk) {
      for (let i = state.trunk.length - 1; i >= 0 && need > 0; i--) {
        if (state.trunk[i].id !== itemId) continue;
        const take = Math.min(state.trunk[i].qty, need);
        state.trunk[i].qty -= take;
        need -= take;
        if (state.trunk[i].qty <= 0) state.trunk.splice(i, 1);
      }
    }
    // 3. From Fridge
    if (need > 0) {
      addFridgeItemQty(itemId, -need);
      need = 0;
    }
    persist();
    syncHudBadge();
    if (state.open) renderModal();
    return true;
  }

  function resetBackpack() {
    state.bag = [];
    state.trunk = [];
    state.selectedIdx = -1;
    state.activeTab = 'bag';
    if (G.sim) {
      G.sim.fridgeItems = {};
      G.sim.baksoBungkus = 0;
    }
    persist();
    persistFridgeItems();
    syncHudBadge();
    if (typeof G.syncFridgeUI === 'function') G.syncFridgeUI();
    if (state.open) renderModal();
  }

  const api = {
    state,
    items: CARRY_ITEMS,
    canCarryItem,
    canCarryBundle,
    addCarryItem,
    consumeSlot,
    moveToFridge,
    moveBetween,
    getFridgeItemQty,
    addFridgeItemQty,
    consumeFromFridge,
    takeFridgeToBag,
    getOwnedIngredientQty,
    consumeIngredientAny,
    buildEffectChips,
    getItemSprite,
    openModal,
    closeModal,
    toggleModal,
    syncHudBadge,
    resetBackpack
  };

  G.backpack = state;
  G.backpackAPI = api;
  G.CARRY_ITEMS = CARRY_ITEMS;
  G.resetBackpack = resetBackpack;
  G.getFridgeItemQty = getFridgeItemQty;
  G.addFridgeItemQty = addFridgeItemQty;
  G.getOwnedIngredientQty = getOwnedIngredientQty;
  G.consumeIngredientAny = consumeIngredientAny;
  G.consumeFromFridge = consumeFromFridge;
  G.takeFridgeToBag = takeFridgeToBag;
  G.canCarryItem = canCarryItem;
  G.canCarryBundle = canCarryBundle;
  G.addCarryItem = addCarryItem;
  G.openBackpack = openModal;
  G.closeBackpack = closeModal;
  G.toggleBackpack = toggleModal;
  if (typeof window !== 'undefined') window.KosBackpack = api;
  return api;
}
