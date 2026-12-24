// ============================================================================
// Module: src/systems/vehicle-mods.js
// Per-vehicle Tune-Up (4 parts) & Bore Up / Remap Stage 0..4 (single source of truth).
// - Every vehicle (beat, nmax, vario_drag, aerox_drag, angkot, brio, avanza,
//   bmw_m4, porsche_911, lambo_huracan) owns its OWN independent tuneUps & boreUp!
// - Migrates legacy G.vehicleState.tuneUps once into 'beat' so old saves stay intact.
// - Mirrors active vehicle's tuneUps onto G.vehicleState.tuneUps for legacy readers.
// ============================================================================

const STORAGE_KEY = 'anak_kos_vehicle_mods_v1';

export const BORE_UP_STAGES = Object.freeze([
  {
    stage: 0,
    motoTitle: 'Standar Pabrik',
    carTitle: 'Standar Pabrik',
    motoDesc: 'Mesin bawaan pabrik',
    carDesc: 'ECU bawaan pabrik',
    basePrice: 0,
    dragPowerAdd: 0,
    streetSpeedAdd: 0,
    fuelMult: 1.00
  },
  {
    stage: 1,
    motoTitle: 'Bore Up St.1 · Harian',
    carTitle: 'Remap St.1 · ECU',
    motoDesc: 'Piston + porting halus (+9% Power)',
    carDesc: 'Remap ECU harian (+9% Power)',
    basePrice: 120000,
    dragPowerAdd: 0.09,
    streetSpeedAdd: 0.06,
    fuelMult: 1.04
  },
  {
    stage: 2,
    motoTitle: 'Bore Up St.2 · Semi-Race',
    carTitle: 'Remap St.2 · Intake',
    motoDesc: 'Noken as + klep + CDI (+19% Power)',
    carDesc: 'Intake + exhaust header (+19% Power)',
    basePrice: 260000,
    dragPowerAdd: 0.19,
    streetSpeedAdd: 0.12,
    fuelMult: 1.08
  },
  {
    stage: 3,
    motoTitle: 'Bore Up St.3 · Stroke Up',
    carTitle: 'Turbo St.3 · Boost',
    motoDesc: 'Stroke up + rasio close (+30% Power)',
    carDesc: 'Turbo kit + intercooler (+30% Power)',
    basePrice: 480000,
    dragPowerAdd: 0.30,
    streetSpeedAdd: 0.18,
    fuelMult: 1.13
  },
  {
    stage: 4,
    motoTitle: 'Bore Up St.4 · FFA 402M',
    carTitle: 'Twin-Turbo St.4 · Pro',
    motoDesc: 'Forged piston + head CNC (+43% Power)',
    carDesc: 'Twin-turbo + forged internals (+43% Power)',
    basePrice: 850000,
    dragPowerAdd: 0.43,
    streetSpeedAdd: 0.25,
    fuelMult: 1.18
  }
]);

export const TUNE_PART_BASE = Object.freeze({
  injeksi: { id: 'injeksi', name: 'Oli / Injeksi Irit',  carName: 'Servis Injektor Irit', basePrice: 95000,  dragPowerAdd: 0.00, streetSpeedAdd: 0.00, desc: 'Hemat BBM -32%' },
  ban:     { id: 'ban',     name: 'Busi & Ban Grip Drag', carName: 'Ban Semi-Slick Grip',  basePrice: 80000,  dragPowerAdd: 0.04, streetSpeedAdd: 0.03, desc: '+4% Launch & Grip' },
  knalpot: { id: 'knalpot', name: 'Knalpot Racing Adem',  carName: 'Exhaust Full System',  basePrice: 145000, dragPowerAdd: 0.05, streetSpeedAdd: 0.05, desc: '+5% Top Speed' },
  cvt:     { id: 'cvt',     name: 'Paket CVT & Kirian',   carName: 'Kopling & Rasio Sport', basePrice: 120000, dragPowerAdd: 0.06, streetSpeedAdd: 0.06, desc: '+6% Akselerasi' }
});

// Per-vehicle price scaling & base drag power (motorcycles only race at Arena Drag 402M)
export const VEHICLE_MOD_PROFILES = Object.freeze({
  beat:          { id: 'beat',          name: 'BeAT Drag Kos',       isCar: false, priceMult: 1.00, baseDragPower: 0.94 },
  nmax:          { id: 'nmax',          name: 'N-Max 155 Touring',   isCar: false, priceMult: 1.25, baseDragPower: 1.04 },
  vario_drag:    { id: 'vario_drag',    name: 'Vario 125 Full Drag', isCar: false, priceMult: 1.35, baseDragPower: 1.10 },
  aerox_drag:    { id: 'aerox_drag',    name: 'Aerox 155 Drag',      isCar: false, priceMult: 1.50, baseDragPower: 1.16 },
  angkot:        { id: 'angkot',        name: 'Angkot Mikrolet 04',  isCar: true,  priceMult: 1.60, baseDragPower: 0.88 },
  brio:          { id: 'brio',          name: 'Brio RS Hatchback',   isCar: true,  priceMult: 1.75, baseDragPower: 1.00 },
  avanza:        { id: 'avanza',        name: 'Avanza Veloz MPV',    isCar: true,  priceMult: 2.10, baseDragPower: 1.05 },
  bmw_m4:        { id: 'bmw_m4',        name: 'BMW M4 Coupe',        isCar: true,  priceMult: 2.60, baseDragPower: 1.25 },
  porsche_911:   { id: 'porsche_911',   name: 'Porsche 911 GT3',     isCar: true,  priceMult: 3.20, baseDragPower: 1.35 },
  lambo_huracan: { id: 'lambo_huracan', name: 'Lamborghini Huracán', isCar: true,  priceMult: 4.00, baseDragPower: 1.45 }
});

function round5k(n) {
  return Math.max(5000, Math.round(n / 5000) * 5000);
}

function emptyModEntry() {
  return {
    tuneUps: { injeksi: false, ban: false, knalpot: false, cvt: false },
    boreUp: 0
  };
}

function normalizeEntry(raw) {
  const e = emptyModEntry();
  if (raw && typeof raw === 'object') {
    const t = raw.tuneUps && typeof raw.tuneUps === 'object' ? raw.tuneUps : {};
    e.tuneUps.injeksi = !!t.injeksi;
    e.tuneUps.ban = !!t.ban;
    e.tuneUps.knalpot = !!t.knalpot;
    e.tuneUps.cvt = !!t.cvt;
    const bu = Math.round(Number(raw.boreUp) || 0);
    e.boreUp = Math.max(0, Math.min(4, bu));
  }
  return e;
}

export function getVehicleProfile(vehId) {
  const id = String(vehId || 'beat');
  if (VEHICLE_MOD_PROFILES[id]) return VEHICLE_MOD_PROFILES[id];
  if (typeof window !== 'undefined' && window.ShowroomSystem && typeof window.ShowroomSystem.getActiveVehicle === 'function') {
    const v = window.ShowroomSystem.getActiveVehicle();
    if (v && v.id === id) {
      return { id, name: v.name || id, isCar: !!v.isCar, priceMult: v.isCar ? 1.8 : 1.2, baseDragPower: 1.0 };
    }
  }
  return VEHICLE_MOD_PROFILES.beat;
}

export function getBoreUpPrice(vehId, targetStage) {
  const st = BORE_UP_STAGES[targetStage];
  if (!st || st.basePrice <= 0) return 0;
  const prof = getVehicleProfile(vehId);
  return round5k(st.basePrice * prof.priceMult);
}

export function getTunePartPrice(vehId, partId) {
  const p = TUNE_PART_BASE[partId];
  if (!p) return 0;
  const prof = getVehicleProfile(vehId);
  return round5k(p.basePrice * prof.priceMult);
}

export function initVehicleMods(G) {
  const store = { byVehicle: {} };

  function loadStore() {
    let loaded = false;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.byVehicle && typeof parsed.byVehicle === 'object') {
          Object.keys(parsed.byVehicle).forEach((vid) => {
            store.byVehicle[vid] = normalizeEntry(parsed.byVehicle[vid]);
          });
          loaded = true;
        }
      }
    } catch (_) {}

    // One-time migration from legacy global G.vehicleState.tuneUps -> starter 'beat' only
    if (!loaded) {
      const beatEntry = emptyModEntry();
      const legacy = G.vehicleState && G.vehicleState.tuneUps;
      if (legacy && typeof legacy === 'object') {
        beatEntry.tuneUps.injeksi = !!legacy.injeksi;
        beatEntry.tuneUps.ban = !!legacy.ban;
        beatEntry.tuneUps.knalpot = !!legacy.knalpot;
        beatEntry.tuneUps.cvt = !!legacy.cvt;
      }
      store.byVehicle.beat = beatEntry;
      saveStore();
    }
  }

  function saveStore() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ byVehicle: store.byVehicle }));
    } catch (_) {}
  }

  function getActiveVehicleId() {
    if (typeof window !== 'undefined' && window.ShowroomSystem && typeof window.ShowroomSystem.getActiveVehicleId === 'function') {
      return window.ShowroomSystem.getActiveVehicleId() || 'beat';
    }
    return 'beat';
  }

  function getOwnedVehicleIds() {
    const owned = ['beat'];
    if (typeof window !== 'undefined' && window.ShowroomSystem && window.ShowroomSystem.state && window.ShowroomSystem.state.owned) {
      const map = window.ShowroomSystem.state.owned;
      Object.keys(VEHICLE_MOD_PROFILES).forEach((vid) => {
        if (vid !== 'beat' && map[vid]) owned.push(vid);
      });
    }
    return owned;
  }

  function getVehicleMods(vehId) {
    const id = String(vehId || getActiveVehicleId() || 'beat');
    if (!store.byVehicle[id]) {
      store.byVehicle[id] = emptyModEntry();
    }
    return store.byVehicle[id];
  }

  function syncLegacyMirror() {
    if (!G.vehicleState) return;
    const activeMods = getVehicleMods(getActiveVehicleId());
    G.vehicleState.tuneUps = {
      injeksi: !!activeMods.tuneUps.injeksi,
      ban: !!activeMods.tuneUps.ban,
      knalpot: !!activeMods.tuneUps.knalpot,
      cvt: !!activeMods.tuneUps.cvt
    };
    G.vehicleState.boreUp = activeMods.boreUp;
  }

  function setTunePart(vehId, partId, installed = true) {
    if (!TUNE_PART_BASE[partId]) return false;
    const entry = getVehicleMods(vehId);
    entry.tuneUps[partId] = !!installed;
    saveStore();
    syncLegacyMirror();
    if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState();
    return true;
  }

  function upgradeBoreUp(vehId) {
    const entry = getVehicleMods(vehId);
    if (entry.boreUp >= 4) return { ok: false, stage: entry.boreUp };
    entry.boreUp += 1;
    saveStore();
    syncLegacyMirror();
    if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState();
    return { ok: true, stage: entry.boreUp };
  }

  function getVehiclePerf(vehId) {
    const id = String(vehId || getActiveVehicleId() || 'beat');
    const prof = getVehicleProfile(id);
    const mods = getVehicleMods(id);
    const bu = BORE_UP_STAGES[mods.boreUp] || BORE_UP_STAGES[0];
    const t = mods.tuneUps;

    let partDragAdd = 0;
    let partSpeedAdd = 0;
    let partCount = 0;
    Object.keys(TUNE_PART_BASE).forEach((pid) => {
      if (t[pid]) {
        partCount += 1;
        partDragAdd += TUNE_PART_BASE[pid].dragPowerAdd;
        partSpeedAdd += TUNE_PART_BASE[pid].streetSpeedAdd;
      }
    });

    const dragPowerBase = Number((prof.baseDragPower + partDragAdd + bu.dragPowerAdd).toFixed(3));
    const streetSpeedMult = Number((1 + partSpeedAdd + bu.streetSpeedAdd).toFixed(3));
    const fuelDrainMult = Number(((t.injeksi ? 0.68 : 1.0) * bu.fuelMult).toFixed(3));
    const totalScorePct = Math.min(100, Math.round(24 + partCount * 9 + mods.boreUp * 10));

    return {
      vehId: id,
      profile: prof,
      mods,
      boreUpStage: mods.boreUp,
      boreUpInfo: bu,
      nextBoreUpInfo: mods.boreUp < 4 ? BORE_UP_STAGES[mods.boreUp + 1] : null,
      nextBoreUpPrice: mods.boreUp < 4 ? getBoreUpPrice(id, mods.boreUp + 1) : 0,
      partCount,
      dragPowerBase,
      streetSpeedMult,
      fuelDrainMult,
      totalScorePct
    };
  }

  // Max tune-ups / total upgrades across all owned vehicles (for Jenjang progression badges)
  function getMaxUpgradeCountAcrossGarage() {
    let best = 0;
    Object.keys(store.byVehicle).forEach((vid) => {
      const m = store.byVehicle[vid];
      if (!m) return;
      const cnt = Object.values(m.tuneUps || {}).filter(Boolean).length + (m.boreUp || 0);
      if (cnt > best) best = cnt;
    });
    return best;
  }

  function resetAll() {
    store.byVehicle = { beat: emptyModEntry() };
    saveStore();
    syncLegacyMirror();
    if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState();
  }

  loadStore();
  syncLegacyMirror();

  const api = {
    BORE_UP_STAGES,
    TUNE_PART_BASE,
    VEHICLE_MOD_PROFILES,
    getVehicleProfile,
    getBoreUpPrice,
    getTunePartPrice,
    getActiveVehicleId,
    getOwnedVehicleIds,
    getVehicleMods,
    setTunePart,
    upgradeBoreUp,
    getVehiclePerf,
    syncLegacyMirror,
    getMaxUpgradeCountAcrossGarage,
    resetAll
  };

  G.vehicleMods = api;
  window.VehicleModsSystem = api;
  return api;
}
