// ============================================================================
// Data-Driven World Zone Registry (Jalan Melati 2D: Zone 0 -> Zone 5+)
// Single source of truth for adding new horizontal street zones without
// rewriting navigation or router logic.
// ============================================================================

export const WORLD_ZONES = Object.freeze([
  {
    id: 0,
    key: 'gang_kos',
    name: 'Kos & Warung',
    fullName: 'Gang Kos & Jajan',
    shortName: 'Gang Kos',
    radarLabel: 'Z1 KOS',
    status: 'active',
    bgKey: 'zone0FullBg',
    nightGlowX: [275, 800],
    widthRef: 1280,
    neighbors: { left: null, right: 1 },
    landmarks: ['kos', 'bakso', 'warung', 'gorengan'],
    trafficProfile: 'residential',
    unlockedBy: null
  },
  {
    id: 1,
    key: 'niaga_bengkel',
    name: 'Niaga & Bengkel',
    fullName: 'Niaga & Bengkel',
    shortName: 'Niaga',
    radarLabel: 'Z2 NIAGA',
    status: 'active',
    bgKey: 'zone1FullBg',
    nightGlowX: [250, 646, 1043],
    widthRef: 1280,
    neighbors: { left: 0, right: 2 },
    landmarks: ['kopdes', 'mbg', 'bengkel'],
    trafficProfile: 'commercial',
    unlockedBy: null
  },
  {
    id: 2,
    key: 'layanan_otomotif',
    name: 'Jalan Raya Melati',
    fullName: 'Jalan Raya Melati · Layanan & Otomotif',
    shortName: 'Raya Melati',
    radarLabel: 'Z3 RAYA',
    status: 'active',
    bgKey: 'zone2FullBg',
    nightGlowX: [224, 634, 1075],
    widthRef: 1280,
    neighbors: { left: 1, right: 3 },
    landmarks: ['rs_melati', 'polsek', 'showroom'],
    trafficProfile: 'arterial',
    unlockedBy: null
  },
  {
    id: 3,
    key: 'pasar_keuangan',
    name: 'Pasar & Bank',
    fullName: 'Pasar, Minimarket & Bank',
    shortName: 'Pasar & Bank',
    radarLabel: 'Z4 PASAR',
    status: 'active',
    bgKey: 'zone3FullBg',
    nightGlowX: [220, 560, 880, 1120],
    widthRef: 1280,
    neighbors: { left: 2, right: 4 },
    landmarks: ['pasar', 'minimarket', 'bank', 'pangkalan_angkot'],
    trafficProfile: 'market_busy',
    unlockedBy: null
  },
  {
    id: 4,
    key: 'spbu_drag',
    name: 'SPBU & Drag',
    fullName: 'SPBU & Arena Balap Drag Resmi',
    shortName: 'SPBU & Drag',
    radarLabel: 'Z5 SPBU',
    status: 'active',
    bgKey: 'zone4FullBg',
    nightGlowX: [360, 920],
    widthRef: 1280,
    neighbors: { left: 3, right: 5 },
    landmarks: ['spbu', 'drag_paddock'],
    trafficProfile: 'highway',
    unlockedBy: null
  },
  {
    id: 5,
    key: 'kawasan_elite',
    name: 'Kawasan Elite',
    fullName: 'Kawasan Elite · Kos Mewah',
    shortName: 'Elite',
    radarLabel: 'Z6 ELITE',
    status: 'planned',
    bgKey: 'zone5FullBg',
    nightGlowX: [320, 880],
    widthRef: 1280,
    neighbors: { left: 4, right: null },
    landmarks: ['kos_mewah_z5', 'ruko_elite'],
    trafficProfile: 'elite',
    unlockedBy: 'own_kos_melati_04'
  }
]);

export function getZoneDef(zoneId) {
  return WORLD_ZONES.find((z) => z.id === Number(zoneId)) || null;
}

export function getActiveZones() {
  return WORLD_ZONES.filter((z) => z.status === 'active');
}

export function getActiveZoneCount() {
  return getActiveZones().length;
}

export function getZoneNeighbors(zoneId, includePlanned = false) {
  const z = getZoneDef(zoneId);
  if (!z) return { left: null, right: null };
  const valid = (id) => {
    if (id === null || id === undefined) return null;
    const t = getZoneDef(id);
    if (!t) return null;
    if (!includePlanned && t.status !== 'active') return null;
    return t.id;
  };
  return { left: valid(z.neighbors.left), right: valid(z.neighbors.right) };
}

export function getZonePreloadWindow(zoneId, radius = 1) {
  const cur = Number(zoneId) || 0;
  return getActiveZones()
    .filter((z) => Math.abs(z.id - cur) <= radius)
    .map((z) => z.id);
}

export function getZoneBgImage(G, zoneId) {
  const imgs = G && G.sm2dImages;
  if (!imgs) return null;
  const def = getZoneDef(zoneId);
  if (def && def.bgKey && imgs[def.bgKey]) return imgs[def.bgKey];
  // Safe fallback to generic key pattern (zone3FullBg, etc.)
  const dynKey = `zone${Number(zoneId) || 0}FullBg`;
  return imgs[dynKey] || null;
}

export function getZoneNightGlowXs(zoneId) {
  const def = getZoneDef(zoneId);
  if (def && Array.isArray(def.nightGlowX)) return def.nightGlowX;
  return [260, 640, 1020];
}

export function buildSm2dZonesFromWorld() {
  const active = getActiveZones();
  const total = active.length || 1;
  return active.map((z, idx) => ({
    id: z.id,
    name: z.name,
    shortName: z.shortName || z.name,
    radarLabel: z.radarLabel || `Z${z.id + 1}`,
    bgKey: z.bgKey,
    badge: `Zona ${idx + 1}/${total} · ${z.name}`
  }));
}

// Centralized modal blocking selector so Back button, combat J/K, and street
// keyboard shortcuts never drift out of sync when new zone modals are added.
export const STREET_BLOCKING_MODAL_SELECTOR = [
  '#rs-melati-modal.open',
  '#polsek-melati-modal.open',
  '#showroom-modal.open',
  '#social-modal.open',
  '#buku-target-modal.open',
  '#playable-event-modal.open',
  '#kos-bag-backdrop.open',
  '#qris-pay-backdrop.open',
  '#pangkalan-angkot-modal.open',
  '#bank-melati-modal.open',
  '#atm-modal.open',
  '#drag-paddock-modal.open',
  '#zone4-hub-backdrop.open',
  '#zone5-hub-backdrop.open',
  '#angkot-mg-root.open',
  '#kos-cook-backdrop.open'
].join(', ');

export function isStreetBlockingModalOpen() {
  if (typeof document === 'undefined') return false;
  return !!document.querySelector(STREET_BLOCKING_MODAL_SELECTOR);
}

if (typeof window !== 'undefined') {
  window.WORLD_ZONES = WORLD_ZONES;
  window.STREET_BLOCKING_MODAL_SELECTOR = STREET_BLOCKING_MODAL_SELECTOR;
}
