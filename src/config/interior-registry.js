// ============================================================================
// Data-Driven Interior Registry & 1-Renderer 3D Lifecycle Manager
// Allows upgrading any building from '2d_pov'/'2d_modal' to '3d_room' one by
// one without rewriting world routing or gameplay logic.
// Enforces load-on-enter & dispose-on-exit to keep Android RAM safe.
// ============================================================================

export const INTERIOR_REGISTRY = Object.freeze({
  kos_owner_room: {
    id: 'kos_owner_room',
    label: 'Kos Melati 04 · Kamar',
    zone: 0,
    zoneAlias: 'interior',
    mode: '3d_room',
    status: 'active',
    paymentRules: { allowed: ['cash', 'qris'], earnTo: 'bank', qrisUnlockable: false }
  },
  bakso: {
    id: 'bakso',
    label: 'Bakso Mas Joko',
    zone: 0,
    zoneAlias: 'bakso_pov',
    mode: '2d_pov',
    status: 'active',
    paymentRules: { allowed: ['cash'], earnTo: 'cash', qrisUnlockable: true }
  },
  warung: {
    id: 'warung',
    label: 'Warung Madura',
    zone: 0,
    zoneAlias: 'warung_pov',
    mode: '2d_pov',
    status: 'active',
    paymentRules: { allowed: ['cash'], earnTo: 'cash', qrisUnlockable: true }
  },
  gorengan: {
    id: 'gorengan',
    label: 'Ibu Gorengan',
    zone: 0,
    zoneAlias: 'gorengan_pov',
    mode: '2d_pov',
    status: 'active',
    paymentRules: { allowed: ['cash'], earnTo: 'cash', qrisUnlockable: true }
  },
  kopdes: {
    id: 'kopdes',
    label: 'Kopdes Merah Putih',
    zone: 1,
    zoneAlias: 'kopdes_pov',
    mode: '2d_pov',
    status: 'active',
    paymentRules: { allowed: ['cash', 'qris'], earnTo: 'bank', qrisUnlockable: false }
  },
  mbg: {
    id: 'mbg',
    label: 'Dapur Sentra MBG',
    zone: 1,
    zoneAlias: 'mbg_pov',
    mode: '2d_pov',
    status: 'active',
    paymentRules: { allowed: ['cash', 'qris'], earnTo: 'bank', qrisUnlockable: false }
  },
  bengkel: {
    id: 'bengkel',
    label: 'Bengkel Jaya',
    zone: 1,
    zoneAlias: 'bengkel_pov',
    mode: '2d_pov',
    status: 'active',
    paymentRules: { allowed: ['cash', 'qris'], earnTo: 'bank', qrisUnlockable: false }
  },
  rs_melati: {
    id: 'rs_melati',
    label: 'Klinik & RS Melati',
    zone: 2,
    zoneAlias: 'rs_melati',
    mode: '2d_modal',
    status: 'active',
    paymentRules: { allowed: ['cash', 'qris'], earnTo: 'bank', qrisUnlockable: false }
  },
  polsek: {
    id: 'polsek',
    label: 'Polsek Melati',
    zone: 2,
    zoneAlias: 'polsek',
    mode: '2d_modal',
    status: 'active',
    paymentRules: { allowed: ['cash', 'qris'], earnTo: 'bank', qrisUnlockable: false }
  },
  showroom: {
    id: 'showroom',
    label: 'Showroom Jaya',
    zone: 2,
    zoneAlias: 'showroom',
    mode: '2d_modal',
    status: 'active',
    paymentRules: { allowed: ['cash', 'qris'], earnTo: 'bank', qrisUnlockable: false }
  },
  // --- Planned Future Buildings (2D first -> 3D Room incrementally) ---
  kos_lorong: {
    id: 'kos_lorong',
    label: 'Lorong Kos Melati 04',
    zone: 0,
    zoneAlias: 'kos_lorong',
    mode: '3d_room',
    status: 'planned',
    paymentRules: { allowed: ['cash', 'qris'], earnTo: 'bank', qrisUnlockable: false }
  },
  pasar: {
    id: 'pasar',
    label: 'Pasar Melati',
    zone: 3,
    zoneAlias: 'pasar_pov',
    mode: '2d_modal',
    status: 'active',
    paymentRules: { allowed: ['cash'], earnTo: 'cash', qrisUnlockable: false }
  },
  minimarket: {
    id: 'minimarket',
    label: 'Minimarket 24 Jam',
    zone: 3,
    zoneAlias: 'minimarket_pov',
    mode: '2d_modal',
    status: 'active',
    paymentRules: { allowed: ['cash', 'qris'], earnTo: 'bank', qrisUnlockable: false },
    hasAtm: true,
    atmAdminFee: 3500
  },
  bank: {
    id: 'bank',
    label: 'Bank Melati',
    zone: 3,
    zoneAlias: 'bank_pov',
    mode: '2d_modal',
    status: 'active',
    paymentRules: { allowed: ['cash', 'qris'], earnTo: 'bank', qrisUnlockable: false },
    hasAtm: true,
    atmAdminFee: 0
  },
  pangkalan_angkot: {
    id: 'pangkalan_angkot',
    label: 'Pangkalan Angkot Pasar',
    zone: 3,
    zoneAlias: 'pangkalan_angkot',
    mode: '2d_modal',
    status: 'active',
    paymentRules: { allowed: ['cash'], earnTo: 'cash', qrisUnlockable: false },
    requires: 'own_car_or_angkot'
  },
  spbu: {
    id: 'spbu',
    label: 'SPBU Melati',
    zone: 4,
    zoneAlias: 'spbu_pov',
    mode: '2d_modal',
    status: 'active',
    paymentRules: { allowed: ['cash', 'qris'], earnTo: 'bank', qrisUnlockable: false }
  },
  drag_paddock: {
    id: 'drag_paddock',
    label: 'Arena Balap Drag Resmi',
    zone: 4,
    zoneAlias: 'drag_paddock',
    mode: '2d_modal',
    status: 'active',
    paymentRules: { allowed: ['cash', 'qris'], earnTo: 'bank', qrisUnlockable: false }
  },
  kos_mewah_z5: {
    id: 'kos_mewah_z5',
    label: 'Kos Mewah Elite',
    zone: 5,
    zoneAlias: 'kos_mewah_z5',
    mode: '3d_room',
    status: 'planned',
    paymentRules: { allowed: ['qris'], earnTo: 'bank', qrisUnlockable: false },
    requires: 'own_kos_melati_04'
  }
});

// Derived POV zone keys so switchWorldZone never needs manual string lists
export function getPovZoneAliases() {
  const keys = new Set(['kopdes', 'mbg']); // backward-compatible legacy aliases
  Object.values(INTERIOR_REGISTRY).forEach((entry) => {
    if (entry.mode === '2d_pov' && entry.zoneAlias) keys.add(entry.zoneAlias);
  });
  return Array.from(keys);
}

export function getInteriorDef(buildingId) {
  if (!buildingId) return null;
  const clean = String(buildingId).replace(/_pov$/, '');
  if (INTERIOR_REGISTRY[buildingId]) return INTERIOR_REGISTRY[buildingId];
  if (INTERIOR_REGISTRY[clean]) return INTERIOR_REGISTRY[clean];
  return Object.values(INTERIOR_REGISTRY).find((e) => e.zoneAlias === buildingId) || null;
}

// Pluggable 3D Interior Scene Manager (1 shared WebGLRenderer, dispose on exit)
const _3dFactories = new Map();
let _active3dInstance = null;
let _activeBuildingId = 'kos_owner_room';

export function register3DInterior(buildingId, factoryFn) {
  if (typeof factoryFn !== 'function') return false;
  _3dFactories.set(buildingId, factoryFn);
  return true;
}

export function getActiveBuildingId() {
  return _activeBuildingId;
}

export function setActiveBuildingId(id) {
  _activeBuildingId = id || null;
}

export function getActive3DInteriorInstance() {
  return _active3dInstance;
}

export function disposeActive3DInterior() {
  if (_active3dInstance && typeof _active3dInstance.dispose === 'function') {
    try { _active3dInstance.dispose(); } catch (err) { console.warn('[InteriorRegistry] dispose warn:', err); }
  }
  _active3dInstance = null;
}

export function enterBuilding(G, buildingId, opts = {}) {
  const def = getInteriorDef(buildingId);
  if (!def) return false;
  if (def.status !== 'active' && !opts.allowPlanned) {
    if (G && typeof G.showToast === 'function') G.showToast(`${def.label} — segera hadir di update berikutnya!`);
    return false;
  }

  // Always cleanly release any previous dynamic 3D interior (except persistent starter room)
  if (_activeBuildingId !== def.id && _active3dInstance) {
    disposeActive3DInterior();
  }

  if (def.id === 'kos_owner_room') {
    _activeBuildingId = def.id;
    if (G && typeof G.switchWorldZone === 'function') G.switchWorldZone('interior');
    return true;
  }

  if (def.mode === '3d_room' && _3dFactories.has(def.id)) {
    const factory = _3dFactories.get(def.id);
    const instance = factory(G, opts);
    _active3dInstance = instance;
    _activeBuildingId = def.id;
    if (instance && typeof instance.enter === 'function') instance.enter(opts);
    return true;
  }

  if (def.mode === '2d_pov') {
    _activeBuildingId = def.id;
    if (G && typeof G.switchWorldZone === 'function') G.switchWorldZone(def.zoneAlias || `${def.id}_pov`);
    return true;
  }

  if (def.mode === '2d_modal') {
    _activeBuildingId = def.id;
    const modalOpeners = {
      rs_melati: () => window.openRsMelatiModal && window.openRsMelatiModal(),
      polsek: () => window.openPolsekMelatiModal && window.openPolsekMelatiModal(false),
      showroom: () => window.openShowroomModal && window.openShowroomModal(),
      pasar: () => window.openPasarMelatiModal && window.openPasarMelatiModal(),
      minimarket: () => window.openMinimarketModal && window.openMinimarketModal(),
      bank: () => window.openBankMelatiModal && window.openBankMelatiModal(),
      pangkalan_angkot: () => window.openAngkotModal && window.openAngkotModal(),
      spbu: () => window.openSpbuModal && window.openSpbuModal(),
      drag_paddock: () => window.openDragRaceModal && window.openDragRaceModal()
    };
    const opener = modalOpeners[def.id];
    if (opener) { opener(); return true; }
  }

  return false;
}

if (typeof window !== 'undefined') {
  window.INTERIOR_REGISTRY = INTERIOR_REGISTRY;
}
