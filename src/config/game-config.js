// ============================================================================
// Centralized Game Configuration — Economy, Difficulty, DEV_MODE & Model Paths
// Single source of truth so release balancing is a 1-line toggle.
// ============================================================================

function resolveTestingBalanceMode() {
  // Set DEFAULT_USE_TESTING_BALANCE = false right before public production release
  const DEFAULT_USE_TESTING_BALANCE = true;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('prod') === '1' || params.get('mode') === 'prod') return false;
    if (params.get('dev') === '1' || params.get('mode') === 'dev') return true;
    const saved = window.localStorage.getItem('anakkos_dev_testing_balance');
    if (saved === '0') return false;
    if (saved === '1') return true;
  } catch (_) {}
  return DEFAULT_USE_TESTING_BALANCE;
}

export const TESTING_START_MONEY = 99999000000;

export const PROD_START_MONEY = Object.freeze({
  easy: 650000,
  normal: 350000,
  hardcore: 150000
});

export const GAME_CONFIG = {
  version: '20.4.0',
  useTestingBalance: resolveTestingBalanceMode(),
  testingStartMoney: TESTING_START_MONEY,
  prodStartMoney: PROD_START_MONEY
};

export function getStartMoney(diffId = 'normal') {
  if (GAME_CONFIG.useTestingBalance) return GAME_CONFIG.testingStartMoney;
  return PROD_START_MONEY[diffId] ?? PROD_START_MONEY.normal;
}

export const DIFFICULTY_PRESETS = {
  easy: {
    id: 'easy',
    label: 'Anak Magang Dibayarin Ortu',
    shortTag: 'Easy',
    get startMoney() {
      return getStartMoney('easy');
    },
    rentCost: 350000,
    decayMult: 0.72,
    kwhMult: 0.75,
    startKwh: 10.0,
    rentStep: 25000,
    ugdCost: 45000
  },
  normal: {
    id: 'normal',
    label: 'Pejuang UMR Tanggal Tua',
    shortTag: 'Normal',
    get startMoney() {
      return getStartMoney('normal');
    },
    rentCost: 500000,
    decayMult: 1.0,
    kwhMult: 1.0,
    startKwh: 6.5,
    rentStep: 50000,
    ugdCost: 75000
  },
  hardcore: {
    id: 'hardcore',
    label: 'Fresh Graduate Banyak Cicilan',
    shortTag: 'Hardcore',
    get startMoney() {
      return getStartMoney('hardcore');
    },
    rentCost: 750000,
    decayMult: 1.32,
    kwhMult: 1.35,
    startKwh: 4.5,
    rentStep: 75000,
    ugdCost: 95000
  }
};

export const MODEL_PATHS = Object.freeze({
  bengkelBuilding: './game-assets/models/bengkel_building.glb',
  warungBuilding: './game-assets/models/warung_building.glb',
  kopdesBuilding: './game-assets/models/kopdes_building.glb',
  kosBuilding: './game-assets/models/kos_building.glb',
  kosMinimalis: './game-assets/models/kos_minimalis.glb',
  dapurMbg: './game-assets/models/dapur_mbg.glb',
  beatDrag: './game-assets/models/beat_drag.glb',
  bangUdin: './game-assets/models/bang_udin.glb',
  sawitMan: './game-assets/models/sawit_man.glb',
  legendaOwi: './game-assets/models/legenda_owi.glb'
});

window.KosConfig = {
  GAME_CONFIG,
  DIFFICULTY_PRESETS,
  MODEL_PATHS,
  getStartMoney
};
