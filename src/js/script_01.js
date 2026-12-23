// v17.0 Unified Single-Key Save Layer (consolidates 11 legacy v16 keys into 'anak_kos_save_v17')
(function initV17UnifiedStorage() {
  const MASTER_KEY = 'anak_kos_save_v17';
  const LEGACY_KEYS = new Set([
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
    'anak_kos_buku_target_v1'
  ]);
  const proto = Storage.prototype;
  const _get = proto.getItem;
  const _set = proto.setItem;
  const _rem = proto.removeItem;

  function loadMaster(store) {
    try {
      const raw = _get.call(store, MASTER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {}
    return { _version: '17.0', modules: {} };
  }

  function saveMaster(store, data) {
    try { _set.call(store, MASTER_KEY, JSON.stringify(data)); } catch (e) {}
  }

  // One-time migration from legacy v16 keys if present
  try {
    const master = loadMaster(window.localStorage);
    let migrated = false;
    LEGACY_KEYS.forEach((k) => {
      if (master.modules[k] === undefined) {
        const oldVal = _get.call(window.localStorage, k);
        if (oldVal !== null) {
          master.modules[k] = oldVal;
          migrated = true;
        }
      }
    });
    if (migrated) saveMaster(window.localStorage, master);
  } catch (e) {}

  proto.getItem = function(key) {
    if (this === window.localStorage && LEGACY_KEYS.has(key)) {
      const master = loadMaster(this);
      return Object.prototype.hasOwnProperty.call(master.modules, key) ? master.modules[key] : null;
    }
    return _get.call(this, key);
  };
  proto.setItem = function(key, value) {
    if (this === window.localStorage && LEGACY_KEYS.has(key)) {
      const master = loadMaster(this);
      master.modules[key] = String(value);
      saveMaster(this, master);
      return;
    }
    return _set.call(this, key, value);
  };
  proto.removeItem = function(key) {
    if (this === window.localStorage && LEGACY_KEYS.has(key)) {
      const master = loadMaster(this);
      delete master.modules[key];
      saveMaster(this, master);
      return;
    }
    return _rem.call(this, key);
  };
})();
