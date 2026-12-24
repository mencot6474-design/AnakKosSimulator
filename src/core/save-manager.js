// ============================================================================
// Unified Single-Key Save Layer (v17+ compatible)
// Consolidates 11 legacy v16 keys into 'anak_kos_save_v17' and exposes
// window.KosSave for backup/export/import and future Capacitor storage sync.
// MUST execute first before any gameplay module reads localStorage.
// ============================================================================

export const MASTER_SAVE_KEY = 'anak_kos_save_v17';

export const LEGACY_SAVE_KEYS = Object.freeze([
  'anak_kos_stage4_prog_v1',
  'anak_kos_beat_drag_v1',
  'kosjek_driver_v1',
  'anakKosMbgQuota_v1',
  'anak_kos_showroom_v1',
  'anak_kos_weather_v1',
  'anak_kos_social_v1',
  'anak_kos_bang_udin_skins_v1',
  'anak_kos_health_v1',
  'anak_kos_polsek_v1',
  'anak_kos_buku_target_v1',
  'anak_kos_wallet_v1',
  'anak_kos_backpack_v1',
  'anak_kos_fridge_items_v1',
  'anak_kos_vehicle_mods_v1',
  'anak_kos_drag_v1'
]);

const LEGACY_KEY_SET = new Set(LEGACY_SAVE_KEYS);
const proto = Storage.prototype;
const _get = proto.getItem;
const _set = proto.setItem;
const _rem = proto.removeItem;

function loadMaster(store) {
  try {
    const raw = _get.call(store, MASTER_SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (!parsed.modules || typeof parsed.modules !== 'object') parsed.modules = {};
        return parsed;
      }
    }
  } catch (_) {}
  return { _version: '17.0', modules: {} };
}

function saveMaster(store, data) {
  try {
    _set.call(store, MASTER_SAVE_KEY, JSON.stringify(data));
  } catch (_) {}
}

// One-time migration from legacy v16 keys if present
try {
  const master = loadMaster(window.localStorage);
  let migrated = false;
  LEGACY_KEY_SET.forEach((k) => {
    if (master.modules[k] === undefined) {
      const oldVal = _get.call(window.localStorage, k);
      if (oldVal !== null) {
        master.modules[k] = oldVal;
        migrated = true;
      }
    }
  });
  if (migrated) saveMaster(window.localStorage, master);
} catch (_) {}

// Transparent Storage.prototype bridge preserving 100% legacy module compatibility
if (!window.__KOS_V17_STORAGE_PATCHED__) {
  window.__KOS_V17_STORAGE_PATCHED__ = true;

  proto.getItem = function (key) {
    if (this === window.localStorage && LEGACY_KEY_SET.has(key)) {
      const master = loadMaster(this);
      return Object.prototype.hasOwnProperty.call(master.modules, key) ? master.modules[key] : null;
    }
    return _get.call(this, key);
  };

  proto.setItem = function (key, value) {
    if (this === window.localStorage && LEGACY_KEY_SET.has(key)) {
      const master = loadMaster(this);
      master.modules[key] = String(value);
      saveMaster(this, master);
      return;
    }
    return _set.call(this, key, value);
  };

  proto.removeItem = function (key) {
    if (this === window.localStorage && LEGACY_KEY_SET.has(key)) {
      const master = loadMaster(this);
      delete master.modules[key];
      saveMaster(this, master);
      return;
    }
    return _rem.call(this, key);
  };
}

export const KosSave = {
  masterKey: MASTER_SAVE_KEY,
  legacyKeys: LEGACY_SAVE_KEYS,
  exportJSON() {
    const master = loadMaster(window.localStorage);
    const extras = {
      selectedChar: _get.call(window.localStorage, 'anakkos_selected_char')
    };
    return JSON.stringify({ ...master, _extras: extras }, null, 2);
  },
  importJSON(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object' || !parsed.modules) {
      throw new Error('Format file save tidak valid');
    }
    saveMaster(window.localStorage, { _version: parsed._version || '17.0', modules: parsed.modules });
    if (parsed._extras && parsed._extras.selectedChar) {
      _set.call(window.localStorage, 'anakkos_selected_char', String(parsed._extras.selectedChar));
    }
    return true;
  },
  resetAll() {
    _rem.call(window.localStorage, MASTER_SAVE_KEY);
    LEGACY_KEY_SET.forEach((k) => _rem.call(window.localStorage, k));
  }
};

window.KosSave = KosSave;
export default KosSave;
