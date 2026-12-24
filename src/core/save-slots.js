// ============================================================================
// Save Slots (3 Independent Slots) & Real Runtime Settings Persistence
// - Persists FULL game state: anak_kos_save_v17.modules + core G.sim snapshot
//   + selected character + last zone position.
// - Never fakes stats: every slot card reflects real saved progress.
// - Settings apply live to Web Audio buses, Three.js renderer, and touch HUD.
// ============================================================================

import { LEGACY_SAVE_KEYS, MASTER_SAVE_KEY } from './save-manager.js';

export const SAVE_SLOTS_KEY = 'anakkos_save_slots_v1';
export const ACTIVE_SLOT_KEY = 'anakkos_active_slot_v1';
export const AUTOPLAY_SLOT_KEY = 'anakkos_autoplay_slot_v1';
export const SETTINGS_KEY = 'anakkos_settings_v1';
export const SLOT_IDS = Object.freeze(['slot_1', 'slot_2', 'slot_3']);

const CHAR_LABELS = {
  bang_udin: 'Bang Udin',
  sawit_man: 'Sawit Man',
  legenda_owi: 'LegendaOwi'
};

const CHAR_PORTRAITS = {
  bang_udin: './game-assets/images/avatar_bang_udin.webp',
  sawit_man: './game-assets/images/avatar_sawit_man.webp',
  legenda_owi: './game-assets/images/avatar_legenda_owi.webp'
};

const DIFF_LABELS = {
  easy: 'Easy',
  normal: 'Normal',
  hardcore: 'Hardcore'
};

const rawGet = (k) => Storage.prototype.getItem.call(window.localStorage, k);
const rawSet = (k, v) => Storage.prototype.setItem.call(window.localStorage, k, v);
const rawRem = (k) => Storage.prototype.removeItem.call(window.localStorage, k);

function safeJsonParse(str, fallback) {
  try {
    const v = JSON.parse(str);
    return v && typeof v === 'object' ? v : fallback;
  } catch (_) {
    return fallback;
  }
}

function readAllSlotsStore() {
  const parsed = safeJsonParse(rawGet(SAVE_SLOTS_KEY) || '{}', {});
  const slots = parsed.slots && typeof parsed.slots === 'object' ? parsed.slots : {};
  return { _version: '1.0', slots };
}

function writeAllSlotsStore(store) {
  try {
    rawSet(SAVE_SLOTS_KEY, JSON.stringify(store));
  } catch (err) {
    console.warn('[SaveSlots] Gagal menulis slot save:', err);
  }
}

function readMasterModules() {
  const parsed = safeJsonParse(rawGet(MASTER_SAVE_KEY) || '{}', {});
  const mods = parsed.modules && typeof parsed.modules === 'object' ? parsed.modules : {};
  return { ...mods };
}

function writeMasterModules(modules) {
  try {
    rawSet(MASTER_SAVE_KEY, JSON.stringify({ _version: '17.0', modules: modules && typeof modules === 'object' ? modules : {} }));
  } catch (err) {
    console.warn('[SaveSlots] Gagal menulis master save:', err);
  }
}

function clonePlain(val) {
  try {
    return JSON.parse(JSON.stringify(val));
  } catch (_) {
    return null;
  }
}

function snapshotSim(G) {
  const s = (G && G.sim) || {};
  return clonePlain({
    day: Number(s.day) || 1,
    minutes: Number.isFinite(s.minutes) ? s.minutes : 480,
    money: Number.isFinite(s.money) ? s.money : 150000,
    energy: Number.isFinite(s.energy) ? s.energy : 85,
    hunger: Number.isFinite(s.hunger) ? s.hunger : 76,
    mood: Number.isFinite(s.mood) ? s.mood : 80,
    kwh: Number.isFinite(s.kwh) ? s.kwh : 6.5,
    acOn: !!s.acOn,
    difficulty: s.difficulty || 'normal',
    rentCost: Number(s.rentCost) || 500000,
    rentCycle: Number(s.rentCycle) || 7,
    nextRentDay: Number(s.nextRentDay) || (Number(s.rentCycle) || 7),
    mie: Number(s.mie) || 0,
    kopi: Number(s.kopi) || 0,
    susu: Number(s.susu) || 0,
    telur: Number(s.telur) || 0,
    snack: Number(s.snack) || 0,
    baksoBungkus: Number(s.baksoBungkus) || 0,
    fridgeFreshness: Number.isFinite(s.fridgeFreshness) ? s.fridgeFreshness : 100,
    earnedToday: Number(s.earnedToday) || 0,
    spentToday: Number(s.spentToday) || 0,
    jobsToday: Number(s.jobsToday) || 0,
    freelanceDone: Number(s.freelanceDone) || 0,
    nightJobDoneDay: Number(s.nightJobDoneDay) || 0,
    nightJobId: s.nightJobId || null,
    nightJobRollDay: Number(s.nightJobRollDay) || 0,
    wentOutsideToday: !!s.wentOutsideToday,
    indoorStreakDays: Number(s.indoorStreakDays) || 0,
    burnout: !!s.burnout,
    wifiOverdue: !!s.wifiOverdue,
    day1HookShown: !!s.day1HookShown,
    gastritis: !!s.gastritis,
    vitaminDays: Number(s.vitaminDays) || 0,
    rsVisits: Number(s.rsVisits) || 0,
    mieToday: Number(s.mieToday) || 0,
    mieStreakDays: Number(s.mieStreakDays) || 0,
    mieWarnedToday: !!s.mieWarnedToday,
    lastEventDay: Number(s.lastEventDay) || 0,
    pendingBorrowRequest: !!s.pendingBorrowRequest,
    kasbon: s.kasbon ? { ...s.kasbon } : null,
    upgrades: s.upgrades ? { ...s.upgrades } : { pc: 1, bed: 1, coffee: 1 },
    decor: s.decor || {},
    equipment: s.equipment || {},
    tokenReceipts: Array.isArray(s.tokenReceipts) ? s.tokenReceipts.slice(-20) : []
  });
}

function getZoneLabel(G) {
  if (G && G.streetMap2DState && G.streetMap2DState.open) {
    const zId = Number(G.streetMap2DState.currentZone) || 0;
    const def = typeof G.getZoneDef === 'function' ? G.getZoneDef(zId) : null;
    return def ? def.shortName || def.name : `Zona ${zId + 1}`;
  }
  return 'Kamar Kos 04';
}

export function getDefaultSettings(G) {
  const isMobile = !!(G && G.IS_MOBILE_PERF);
  return {
    masterVol: 0.92,
    sfxVol: 1.0,
    ambienceVol: 0.9,
    graphicsQuality: isMobile ? 'balanced' : 'high',
    touchControls: 'auto'
  };
}

export function loadSettings(G) {
  const def = getDefaultSettings(G);
  const saved = safeJsonParse(rawGet(SETTINGS_KEY) || '{}', {});
  const clamp01 = (v, fb) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : fb;
  };
  return {
    masterVol: clamp01(saved.masterVol, def.masterVol),
    sfxVol: clamp01(saved.sfxVol, def.sfxVol),
    ambienceVol: clamp01(saved.ambienceVol, def.ambienceVol),
    graphicsQuality: ['low', 'balanced', 'high'].includes(saved.graphicsQuality) ? saved.graphicsQuality : def.graphicsQuality,
    touchControls: ['auto', 'show', 'hide'].includes(saved.touchControls) ? saved.touchControls : def.touchControls
  };
}

export function saveSettings(settings) {
  try {
    rawSet(SETTINGS_KEY, JSON.stringify(settings));
  } catch (_) {}
}

export function applySettings(G, settings) {
  if (!settings) return;

  // 1. Audio bus volumes (real Web Audio gain nodes)
  if (G && G.sfx && typeof G.sfx.setVolumes === 'function') {
    G.sfx.setVolumes({
      master: settings.masterVol,
      sfx: settings.sfxVol,
      ambience: settings.ambienceVol
    });
  }
  if (G && G.sim) {
    G.sim.soundOn = settings.masterVol > 0.005;
  }
  if (G && G.sfx && typeof G.sfx.syncMute === 'function') {
    G.sfx.syncMute();
  }

  // 2. Three.js renderer quality (real DPR + shadow map toggle)
  if (G && G.renderer) {
    const dpr = window.devicePixelRatio || 1;
    let targetRatio = Math.min(dpr, 1.5);
    let shadows = true;
    if (settings.graphicsQuality === 'low') {
      targetRatio = Math.min(dpr, 0.85);
      shadows = false;
    } else if (settings.graphicsQuality === 'balanced') {
      targetRatio = Math.min(dpr, 1.0);
      shadows = true;
    } else {
      targetRatio = Math.min(dpr, 1.75);
      shadows = true;
    }
    try {
      G.renderer.setPixelRatio(targetRatio);
      G.renderer.setSize(window.innerWidth, window.innerHeight);
      if (G.renderer.shadowMap) {
        G.renderer.shadowMap.enabled = shadows;
        G.renderer.shadowMap.needsUpdate = true;
      }
    } catch (_) {}
  }

  // 3. Touch controls visibility attribute
  if (typeof document !== 'undefined' && document.body) {
    document.body.dataset.touchControls = settings.touchControls || 'auto';
  }
}

export function createSaveSlotManager(G) {
  let activeSlotId = rawGet(ACTIVE_SLOT_KEY) || null;
  let lastSavedTs = 0;

  function setActiveSlot(slotId) {
    activeSlotId = SLOT_IDS.includes(slotId) ? slotId : null;
    if (activeSlotId) rawSet(ACTIVE_SLOT_KEY, activeSlotId);
    else rawRem(ACTIVE_SLOT_KEY);
  }

  function getActiveSlotId() {
    return activeSlotId;
  }

  function listSlots() {
    const store = readAllSlotsStore();
    return SLOT_IDS.map((id, idx) => {
      const entry = store.slots[id];
      if (!entry || !entry.meta) {
        return { slotId: id, index: idx + 1, empty: true };
      }
      return {
        slotId: id,
        index: idx + 1,
        empty: false,
        active: id === activeSlotId,
        meta: entry.meta
      };
    });
  }

  function getMostRecentSlot() {
    const filled = listSlots().filter((s) => !s.empty);
    if (!filled.length) return null;
    if (activeSlotId) {
      const match = filled.find((s) => s.slotId === activeSlotId);
      if (match) return match;
    }
    filled.sort((a, b) => (b.meta.savedAt || 0) - (a.meta.savedAt || 0));
    return filled[0];
  }

  function saveToSlot(slotId, { quiet = false } = {}) {
    if (!SLOT_IDS.includes(slotId)) return false;
    // Flush module states that expose save helpers
    try { if (typeof G.saveStage4Progress === 'function') G.saveStage4Progress(); } catch (_) {}
    try { if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState(); } catch (_) {}
    try { if (typeof G.saveWallet === 'function') G.saveWallet(); } catch (_) {}
    try { if (typeof window.saveHealthState === 'function') window.saveHealthState(); } catch (_) {}

    const modules = readMasterModules();
    const simSnap = snapshotSim(G);
    const charId = window.V189_SELECTED_CHAR || rawGet('anakkos_selected_char') || 'bang_udin';
    const walletCash = G && G.wallet ? Math.round(G.wallet.cash || 0) : Math.round(simSnap.money || 0);
    const walletBank = G && G.wallet ? Math.round(G.wallet.bank || 0) : 0;

    const now = Date.now();
    const meta = {
      slotId,
      charId,
      charName: CHAR_LABELS[charId] || 'Bang Udin',
      portrait: CHAR_PORTRAITS[charId] || CHAR_PORTRAITS.bang_udin,
      diffId: simSnap.difficulty || 'normal',
      diffLabel: DIFF_LABELS[simSnap.difficulty] || 'Normal',
      day: simSnap.day,
      minutes: simSnap.minutes,
      money: Math.round(simSnap.money || 0),
      cash: walletCash,
      bank: walletBank,
      zoneLabel: getZoneLabel(G),
      savedAt: now
    };

    const extra = {
      selectedChar: charId,
      inStreet: !!(G && G.streetMap2DState && G.streetMap2DState.open),
      streetZone: (G && G.streetMap2DState && Number(G.streetMap2DState.currentZone)) || 0,
      worldX: (G && G.streetMap2DState && Number(G.streetMap2DState.worldX)) || 300
    };

    const store = readAllSlotsStore();
    store.slots[slotId] = { meta, modules, sim: simSnap, extra };
    writeAllSlotsStore(store);
    setActiveSlot(slotId);
    lastSavedTs = now;
    if (!quiet && typeof G.showToast === 'function') {
      G.showToast(`Tersimpan di Slot ${SLOT_IDS.indexOf(slotId) + 1}`);
    }
    return true;
  }

  function saveActiveSlot(opts) {
    if (!activeSlotId) return false;
    return saveToSlot(activeSlotId, opts);
  }

  function applySimSnapshot(entry) {
    if (!entry || !entry.sim || !G || !G.sim) return false;
    const d = entry.sim;
    const s = G.sim;
    const scalarKeys = [
      'day', 'minutes', 'money', 'energy', 'hunger', 'mood', 'kwh', 'acOn',
      'difficulty', 'rentCost', 'rentCycle', 'nextRentDay', 'mie', 'kopi', 'susu',
      'telur', 'snack', 'baksoBungkus', 'fridgeFreshness', 'earnedToday', 'spentToday', 'jobsToday',
      'freelanceDone', 'nightJobDoneDay', 'nightJobId', 'nightJobRollDay', 'wentOutsideToday', 'indoorStreakDays', 'burnout', 'wifiOverdue',
      'day1HookShown', 'gastritis', 'vitaminDays', 'rsVisits', 'mieToday',
      'mieStreakDays', 'mieWarnedToday', 'lastEventDay', 'pendingBorrowRequest'
    ];
    scalarKeys.forEach((k) => {
      if (d[k] !== undefined) s[k] = d[k];
    });
    if (d.kasbon && typeof d.kasbon === 'object') s.kasbon = { ...s.kasbon, ...d.kasbon };
    if (d.upgrades && typeof d.upgrades === 'object') s.upgrades = { ...s.upgrades, ...d.upgrades };
    if (d.decor && typeof d.decor === 'object' && s.decor) {
      Object.keys(d.decor).forEach((k) => {
        if (s.decor[k] && d.decor[k]) {
          s.decor[k].owned = !!d.decor[k].owned;
          s.decor[k].placed = !!d.decor[k].owned && !!d.decor[k].placed;
        }
      });
    }
    if (d.equipment && typeof d.equipment === 'object' && s.equipment) {
      Object.keys(d.equipment).forEach((k) => {
        if (d.equipment[k]) {
          s.equipment[k] = {
            owned: !!d.equipment[k].owned,
            installed: !!d.equipment[k].owned && !!d.equipment[k].installed
          };
        }
      });
    }
    if (Array.isArray(d.tokenReceipts)) s.tokenReceipts = d.tokenReceipts.slice(-20);

    if (typeof G.syncRoomUpgradeMeshes === 'function') G.syncRoomUpgradeMeshes(null);
    if (typeof G.syncLightingWithClock === 'function') G.syncLightingWithClock();
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    if (typeof G.updateLampIntensities === 'function') G.updateLampIntensities();
    if (typeof window.syncHealthStatusPill === 'function') window.syncHealthStatusPill();
    return true;
  }

  function modulesEqual(a, b) {
    const objA = a && typeof a === 'object' ? a : {};
    const objB = b && typeof b === 'object' ? b : {};
    const keysA = Object.keys(objA);
    const keysB = Object.keys(objB);
    if (keysA.length !== keysB.length) return false;
    for (let i = 0; i < keysA.length; i++) {
      const k = keysA[i];
      if (!Object.prototype.hasOwnProperty.call(objB, k)) return false;
      if (objA[k] !== objB[k]) return false;
    }
    return true;
  }

  function loadSlot(slotId, opts = {}) {
    const store = readAllSlotsStore();
    const entry = store.slots[slotId];
    if (!entry || !entry.meta) return { ok: false, reason: 'Slot kosong' };

    const targetChar = (entry.extra && entry.extra.selectedChar) || entry.meta.charId || 'bang_udin';
    const currentChar = window.V189_SELECTED_CHAR || rawGet('anakkos_selected_char') || 'bang_udin';
    const targetModules = entry.modules || {};

    // Fast in-place resume on fresh boot: avoids window.location.reload(), which exits
    // browser fullscreen and releases screen.orientation.lock('landscape') on mobile!
    if (
      opts &&
      opts.inPlaceAllowed &&
      targetChar === currentChar &&
      modulesEqual(readMasterModules(), targetModules)
    ) {
      rawRem(AUTOPLAY_SLOT_KEY);
      setActiveSlot(slotId);
      applySimSnapshot(entry);
      return { ok: true, reloading: false, resumedInPlace: true };
    }

    // Always sync underlying modules & char key so all systems read the exact slot state
    writeMasterModules(targetModules);
    rawSet('anakkos_selected_char', targetChar);
    setActiveSlot(slotId);
    rawSet(AUTOPLAY_SLOT_KEY, '1');

    // Clean reload guarantees all module closures (wallet, showroom, backpack, vehicleMods,
    // social, weather, drag, polsek) initialize cleanly when switching to a different slot/char.
    window.location.reload();
    return { ok: true, reloading: true };
  }

  function consumeAutoplaySlot() {
    const flag = rawGet(AUTOPLAY_SLOT_KEY);
    if (flag !== '1') return null;
    rawRem(AUTOPLAY_SLOT_KEY);
    const id = rawGet(ACTIVE_SLOT_KEY);
    if (!id) return null;
    const store = readAllSlotsStore();
    const entry = store.slots[id];
    if (!entry || !entry.meta) return null;
    setActiveSlot(id);
    applySimSnapshot(entry);
    return entry;
  }

  function prepareEmptySlotForNewGame(slotId) {
    if (!SLOT_IDS.includes(slotId)) return false;
    // Clear master modules so New Game starts genuinely fresh without bleeding old slot data
    writeMasterModules({});
    LEGACY_SAVE_KEYS.forEach((k) => rawRem(k));
    setActiveSlot(slotId);
    return true;
  }

  function pickNextSlotForNewGame() {
    const slots = listSlots();
    const empty = slots.find((s) => s.empty);
    if (empty) return empty.slotId;
    return activeSlotId && SLOT_IDS.includes(activeSlotId) ? activeSlotId : 'slot_1';
  }

  function deleteSlot(slotId) {
    const store = readAllSlotsStore();
    if (!store.slots[slotId]) return false;
    delete store.slots[slotId];
    writeAllSlotsStore(store);
    if (activeSlotId === slotId) setActiveSlot(null);
    return true;
  }

  function exportSlotJSON(slotId) {
    const store = readAllSlotsStore();
    const entry = store.slots[slotId];
    if (!entry) return null;
    return JSON.stringify({ _kosSlotBackup: '1.0', ...entry }, null, 2);
  }

  function importSlotJSON(slotId, jsonStr) {
    if (!SLOT_IDS.includes(slotId)) throw new Error('Slot tidak valid');
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object' || !parsed.meta || !parsed.modules) {
      throw new Error('File backup tidak valid');
    }
    const store = readAllSlotsStore();
    store.slots[slotId] = {
      meta: { ...parsed.meta, slotId, savedAt: Date.now() },
      modules: parsed.modules,
      sim: parsed.sim || null,
      extra: parsed.extra || { selectedChar: parsed.meta.charId || 'bang_udin' }
    };
    writeAllSlotsStore(store);
    return true;
  }

  function getLastSavedTs() {
    return lastSavedTs;
  }

  const mgr = {
    slotIds: SLOT_IDS,
    getActiveSlotId,
    setActiveSlot,
    listSlots,
    getMostRecentSlot,
    saveToSlot,
    saveActiveSlot,
    loadSlot,
    consumeAutoplaySlot,
    applySimSnapshot,
    prepareEmptySlotForNewGame,
    pickNextSlotForNewGame,
    deleteSlot,
    exportSlotJSON,
    importSlotJSON,
    getLastSavedTs,
    loadSettings: () => loadSettings(G),
    saveSettings,
    applySettings: (s) => applySettings(G, s)
  };

  if (G) G.saveSlotManager = mgr;
  window.KosSaveSlots = mgr;
  return mgr;
}
