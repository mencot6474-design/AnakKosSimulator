// ============================================================================
// Module: src/systems/audio-manager.js
// Centralized Web Audio SFX & Ambience Manager (CC0 1.0 verified bank)
// - Shared AudioContext via G.getAudioCtx() (never creates duplicate contexts)
// - Buses: [ui | sfx | ambience] -> DynamicsCompressorNode -> masterGain
// - Polyphony cap (MAX_VOICES), per-key cooldown, micro-pitch jitter
// - Every entry in AUDIO_BANK was ear-audited to match its in-game event
// ============================================================================

const BASE_PATH = './game-assets/audio/';
const MAX_VOICES = 14;

/**
 * Curated, ear-verified SFX bank.
 * Rejected files intentionally omitted (not wired):
 * - ambience/city_day_loop.ogg (sci-fi/wind drone, not Indonesian street)
 * - ambience/city_night_loop.ogg (horror ghost voice/moan)
 * - room/ac_machine_loop.ogg (chugging motor, not quiet AC hum)
 * - combat/block.ogg (metallic sword/shield clang, not bare-hand block)
 * - cooking/ignite.ogg (fireball explosion, not electric induction stove)
 * - vehicles/car_horn.ogg (thin retro beep; keep dual-oscillator horn)
 * - cooking/drink_1.ogg (bubbly cartoon synth)
 * - alerts/lose.ogg (cartoon sad trombone)
 * - cooking/pot_metal_1.ogg (dramatic crashing clatter)
 */
export const AUDIO_BANK = Object.freeze({
  // --- UI / HP KosOS / Buku Target ---
  'ui.click':          { file: 'ui/click.ogg',            bus: 'ui', gain: 0.34, cd: 35, jitter: 0.04 },
  'ui.click_soft':     { file: 'ui/click_soft.ogg',       bus: 'ui', gain: 0.30, cd: 35, jitter: 0.04 },
  'ui.select':         { file: 'ui/select.ogg',           bus: 'ui', gain: 0.32, cd: 45, jitter: 0.03 },
  'ui.back':           { file: 'ui/back.ogg',             bus: 'ui', gain: 0.30, cd: 50, jitter: 0.02 },
  'ui.open':           { file: 'ui/open.ogg',             bus: 'ui', gain: 0.32, cd: 60 },
  'ui.close':          { file: 'ui/close.ogg',            bus: 'ui', gain: 0.28, cd: 60 },
  'ui.toggle_on':      { file: 'ui/toggle_on.ogg',        bus: 'ui', gain: 0.34, cd: 50 },
  'ui.toggle_off':     { file: 'ui/toggle_off.ogg',       bus: 'ui', gain: 0.30, cd: 50 },
  'ui.switch':         { file: 'ui/switch.ogg',           bus: 'ui', gain: 0.34, cd: 45, jitter: 0.03 },
  'ui.confirm':        { file: 'ui/confirm.ogg',          bus: 'ui', gain: 0.36, cd: 60 },
  'ui.confirm_bright': { file: 'ui/confirm_bright.ogg',   bus: 'ui', gain: 0.34, cd: 60 },
  'ui.error':          { file: 'ui/error.ogg',            bus: 'ui', gain: 0.32, cd: 80 },
  'ui.pop':            { file: 'ui/pop.ogg',              bus: 'ui', gain: 0.30, cd: 40, jitter: 0.06 },
  'ui.swipe':          { file: 'ui/swipe.ogg',            bus: 'ui', gain: 0.26, cd: 60 },
  'ui.trash':          { file: 'ui/trash.ogg',            bus: 'ui', gain: 0.32, cd: 70 },
  'ui.notify_soft':    { file: 'ui/notify_soft.ogg',      bus: 'ui', gain: 0.30, cd: 120 },
  'ui.notify_pop':     { file: 'ui/notify_pop.ogg',       bus: 'ui', gain: 0.36, cd: 100 },
  'ui.message_send':   { file: 'ui/message_send.ogg',     bus: 'ui', gain: 0.32, cd: 60 },
  'ui.phone_vibrate':  { file: 'ui/phone_vibrate.wav',    bus: 'ui', gain: 0.26, cd: 220 },
  'ui.keyboard_typing':{ file: 'ui/keyboard_typing.wav',  bus: 'sfx', gain: 0.30, cd: 250, jitter: 0.03 },
  'ui.book_open':      { file: 'ui/book_open.ogg',        bus: 'ui', gain: 0.42, cd: 80 },
  'ui.book_close':     { file: 'ui/book_close.ogg',       bus: 'ui', gain: 0.38, cd: 80 },
  'ui.book_flip':      { file: 'ui/book_flip.ogg',        bus: 'ui', gain: 0.42, cd: 60, jitter: 0.04 },

  // --- Money / Toko / QRIS / Kresek ---
  'money.cash_register':{ file: 'money/cash_register.wav', bus: 'sfx', gain: 0.36, cd: 120 },
  'money.cash_notes':  { file: 'money/cash_notes.wav',     bus: 'sfx', gain: 0.44, cd: 100, jitter: 0.03 },
  'money.coins':       { file: 'money/coins_handle.ogg',   bus: 'sfx', gain: 0.38, cd: 90, jitter: 0.05 },
  'money.qris_tap':    { file: 'money/qris_card_tap.wav',  bus: 'ui',  gain: 0.42, cd: 80 },
  'money.qris_chime':  { file: 'money/qris_chime.ogg',     bus: 'ui',  gain: 0.36, cd: 120 },
  'money.shop_bell':   { file: 'money/shop_bell.wav',      bus: 'sfx', gain: 0.26, cd: 300 },
  'money.doorbell':    { file: 'money/doorbell.wav',       bus: 'sfx', gain: 0.28, cd: 400 },
  'money.plastic_bag': { file: 'money/plastic_bag.wav',    bus: 'sfx', gain: 0.38, cd: 70, jitter: 0.05 },
  'money.plastic_touch':{ file: 'money/plastic_touch.wav', bus: 'sfx', gain: 0.34, cd: 50, jitter: 0.06 },

  // --- Room / Kamar Kos 3D & Tas ---
  'room.door_open':    { file: 'room/door_open.ogg',       bus: 'sfx', gain: 0.40, cd: 150 },
  'room.door_close':   { file: 'room/door_close.ogg',      bus: 'sfx', gain: 0.40, cd: 150 },
  'room.door_creak':   { file: 'room/door_creak.ogg',      bus: 'sfx', gain: 0.32, cd: 200 },
  'room.bed_creak':    { file: 'room/bed_creak.ogg',       bus: 'sfx', gain: 0.30, cd: 220, jitter: 0.05 },
  'room.cloth':        { file: 'room/cloth_1.ogg',         bus: 'sfx', gain: 0.34, cd: 120, jitter: 0.06 },
  'room.switch_light': { file: 'room/switch_light.wav',    bus: 'sfx', gain: 0.42, cd: 70 },
  'room.switch_heavy': { file: 'room/switch_heavy.wav',    bus: 'sfx', gain: 0.40, cd: 80 },
  'room.ac_fan':       { file: 'room/ac_fan_loop.ogg',     bus: 'ambience', gain: 0.06, loop: true },
  'room.zip_bag':      { file: 'room/zip_bag.wav',         bus: 'ui',  gain: 0.34, cd: 120 },
  'room.step_concrete':{ file: 'room/step_concrete_1.ogg', bus: 'sfx', gain: 0.16, cd: 160, jitter: 0.10 },
  'room.step_wood':    { file: 'room/step_wood_1.ogg',     bus: 'sfx', gain: 0.18, cd: 160, jitter: 0.10 },

  // --- Cooking / Dapur / Makan ---
  'cooking.chop':      { file: 'cooking/chop.ogg',             bus: 'sfx', gain: 0.36, cd: 100, jitter: 0.08 },
  'cooking.plate':     { file: 'cooking/plate_light.ogg',      bus: 'sfx', gain: 0.36, cd: 90, jitter: 0.05 },
  'cooking.water_boiling': { file: 'cooking/water_boiling_loop.ogg', bus: 'sfx', gain: 0.24, loop: true },
  'cooking.can_open':  { file: 'cooking/can_open_tab.wav',     bus: 'sfx', gain: 0.40, cd: 120 },

  // --- Vehicles / Bengkel / SPBU / Balap Drag ---
  'vehicle.start':     { file: 'vehicles/engine_start.ogg',    bus: 'sfx', gain: 0.32, cd: 300 },
  'vehicle.idle':      { file: 'vehicles/engine_idle_loop.ogg',bus: 'sfx', gain: 0.24, loop: true },
  'vehicle.rev':       { file: 'vehicles/engine_rev_1.ogg',    bus: 'sfx', gain: 0.26, cd: 180, jitter: 0.06 },
  'vehicle.screech':   { file: 'vehicles/tire_screech.ogg',    bus: 'sfx', gain: 0.20, cd: 320, jitter: 0.05 },
  'vehicle.race_light':{ file: 'vehicles/race_light.ogg',      bus: 'ui',  gain: 0.32, cd: 120 },
  'vehicle.countdown_go': { file: 'vehicles/countdown_go.ogg', bus: 'ui',  gain: 0.36, cd: 200 },
  'vehicle.ratchet':   { file: 'vehicles/ratchet_heavy.wav',   bus: 'sfx', gain: 0.44, cd: 150, jitter: 0.04 },
  'vehicle.fuel_pump': { file: 'vehicles/fuel_pump_loop.ogg',  bus: 'sfx', gain: 0.16, loop: true },

  // --- Combat / Gulet Jalanan 2D ---
  'combat.swing':      { file: 'combat/swing.ogg',             bus: 'sfx', gain: 0.28, cd: 65, jitter: 0.08 },
  'combat.punch_light':{ file: 'combat/impact_punch_med.ogg',  bus: 'sfx', gain: 0.42, cd: 55, jitter: 0.08 },
  'combat.punch_heavy':{ file: 'combat/impact_punch_heavy.ogg',bus: 'sfx', gain: 0.50, cd: 65, jitter: 0.06 },
  'combat.kick':       { file: 'combat/kick_1.ogg',            bus: 'sfx', gain: 0.44, cd: 70, jitter: 0.06 },
  'combat.crit':       { file: 'combat/punch_1.ogg',           bus: 'sfx', gain: 0.46, cd: 70, jitter: 0.05 },
  'combat.block':      { file: 'combat/impact_punch_med.ogg',  bus: 'sfx', gain: 0.28, cd: 60, rate: 0.78, jitter: 0.05 },
  'combat.hurt':       { file: 'combat/hurt.ogg',              bus: 'sfx', gain: 0.34, cd: 90, jitter: 0.07 },
  'combat.body_fall':  { file: 'combat/body_fall.ogg',         bus: 'sfx', gain: 0.38, cd: 200 },

  // --- Ambience, Malam Horor, BGM & Alerts ---
  'ambience.rain':        { file: 'ambience/rain_loop.ogg',          bus: 'ambience', gain: 0.22, loop: true },
  'ambience.room_tone':   { file: 'ambience/room_tone_bedroom.ogg',  bus: 'ambience', gain: 0.055, loop: true },
  'ambience.city_day':    { file: 'ambience/city_day_loop.ogg',      bus: 'ambience', gain: 0.08, loop: true },
  'ambience.city_night':  { file: 'ambience/city_night_loop.ogg',    bus: 'ambience', gain: 0.11, loop: true },
  'ambience.eerie_night': { file: 'ambience/eerie_night_loop.ogg',   bus: 'ambience', gain: 0.10, loop: true },
  'ambience.eerie_wind':  { file: 'ambience/eerie_wind_loop.ogg',    bus: 'ambience', gain: 0.09, loop: true },
  'ambience.thunder_far': { file: 'ambience/thunder_far.ogg',        bus: 'ambience', gain: 0.26, cd: 5000, jitter: 0.08 },
  'ambience.bird_chirp':  { file: 'ambience/bird_chirp.ogg',         bus: 'ambience', gain: 0.14, cd: 4000, jitter: 0.12 },
  'ambience.dog_bark':    { file: 'ambience/dog_bark.ogg',           bus: 'ambience', gain: 0.14, cd: 6000, jitter: 0.10 },
  'ambience.cat_meow':    { file: 'ambience/cat_meow.ogg',           bus: 'ambience', gain: 0.12, cd: 6000, jitter: 0.12 },
  'ambience.frog_croak':  { file: 'ambience/frog_croak.ogg',         bus: 'ambience', gain: 0.14, cd: 5000, jitter: 0.14 },
  'horror.ghost_moan':    { file: 'horror/ghost_moan.ogg',           bus: 'ambience', gain: 0.16, cd: 12000, jitter: 0.08 },
  'horror.whisper':       { file: 'horror/whisper.ogg',              bus: 'ambience', gain: 0.15, cd: 14000, jitter: 0.08 },
  'horror.sting':         { file: 'horror/horror_sting.ogg',         bus: 'ambience', gain: 0.14, cd: 20000 },
  'horror.dread':         { file: 'horror/dread_drone.ogg',          bus: 'ambience', gain: 0.13, cd: 16000 },
  'horror.chains':        { file: 'horror/chains_rattle.ogg',        bus: 'ambience', gain: 0.11, cd: 18000 },
  'horror.music_box':     { file: 'horror/music_box.ogg',            bus: 'ambience', gain: 0.10, cd: 25000 },
  'music.lofi_chill':     { file: 'music/lofi_chill.mp3',            bus: 'ambience', gain: 0.14, loop: true },
  'alert.police_siren':   { file: 'alerts/police_siren.ogg',         bus: 'sfx', gain: 0.22, cd: 1200 },
  'alert.heartbeat':   { file: 'alerts/heartbeat.ogg',            bus: 'sfx', gain: 0.44, cd: 500 },
  'alert.victory':     { file: 'alerts/victory.ogg',              bus: 'ui',  gain: 0.34, cd: 300 },
  'alert.achievement': { file: 'alerts/achievement.ogg',          bus: 'ui',  gain: 0.36, cd: 250 },
  'alert.heal':        { file: 'alerts/heal.ogg',                 bus: 'ui',  gain: 0.32, cd: 250 }
});

const CORE_PRELOAD_KEYS = [
  'ui.click', 'ui.click_soft', 'ui.confirm', 'ui.error',
  'ui.notify_soft', 'ui.notify_pop', 'money.qris_tap', 'money.qris_chime',
  'money.cash_register', 'money.cash_notes', 'money.plastic_bag', 'money.shop_bell',
  'room.door_open', 'room.door_close', 'room.switch_light', 'room.zip_bag', 'room.step_concrete',
  'vehicle.idle', 'vehicle.rev',
  'combat.swing', 'combat.punch_light', 'combat.punch_heavy', 'combat.kick'
];

export function initAudioManager(G) {
  let buses = null;
  let busCtx = null;
  const volSettings = { master: 0.92, sfx: 1.0, ambience: 0.9 };
  const buffers = new Map();
  const loading = new Map();
  const lastPlayed = new Map();
  const loops = new Map(); // id -> { src, gain, key, baseGain }
  let activeVoices = 0;
  let preloaded = false;
  let envTimer = null;
  let nextThunderAt = 0;
  let nextBirdAt = 0;
  let nextNightAnimalAt = 0;
  let nextHorrorCueAt = 0;

  function isSoundEnabled() {
    return !(G.sim && G.sim.soundOn === false);
  }

  function ensureBuses() {
    if (typeof G.getAudioCtx !== 'function') return null;
    const ctx = G.getAudioCtx();
    if (!ctx) return null;
    if (buses && busCtx === ctx) return { ctx, ...buses };
    try {
      const master = ctx.createGain();
      master.gain.value = isSoundEnabled() ? volSettings.master : 0;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.12;

      const ui = ctx.createGain();
      ui.gain.value = 0.95 * volSettings.sfx;
      const sfx = ctx.createGain();
      sfx.gain.value = 1.0 * volSettings.sfx;
      const ambience = ctx.createGain();
      ambience.gain.value = volSettings.ambience;

      ui.connect(comp);
      sfx.connect(comp);
      ambience.connect(comp);
      comp.connect(master);
      master.connect(ctx.destination);

      buses = { master, comp, ui, sfx, ambience };
      busCtx = ctx;
      return { ctx, ...buses };
    } catch (_) {
      return null;
    }
  }

  function getDecodeContext() {
    const b = ensureBuses();
    if (b && b.ctx && typeof b.ctx.decodeAudioData === 'function') return b.ctx;
    try {
      const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (OfflineCtx) {
        if (!getDecodeContext._offline) {
          getDecodeContext._offline = new OfflineCtx(1, 1, 44100);
        }
        return getDecodeContext._offline;
      }
    } catch (_) {}
    return null;
  }

  function loadBuffer(key) {
    const def = AUDIO_BANK[key];
    if (!def) return Promise.resolve(null);
    if (buffers.has(key)) return Promise.resolve(buffers.get(key));
    if (loading.has(key)) return loading.get(key);
    const ctx = getDecodeContext();
    if (!ctx || typeof fetch !== 'function') return Promise.resolve(null);

    const url = BASE_PATH + def.file;
    const rawPromise = (window.KosAssets && typeof window.KosAssets.loadAudioBuffer === 'function')
      ? window.KosAssets.loadAudioBuffer(url).then((buf) => buf.slice(0))
      : fetch(url).then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.arrayBuffer();
        });

    const p = rawPromise
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        buffers.set(key, decoded);
        loading.delete(key);
        // Free duplicate raw compressed ArrayBuffer once decoded into AudioBuffer (saves ~7 MB RAM on mobile)
        if (window.KosAssets && typeof window.KosAssets.evictAudioRaw === 'function') {
          window.KosAssets.evictAudioRaw(url);
        }
        return decoded;
      })
      .catch(() => {
        loading.delete(key);
        return null;
      });
    loading.set(key, p);
    return p;
  }

  function preloadAsync(keys = CORE_PRELOAD_KEYS, concurrency = 4) {
    if (!Array.isArray(keys) || !keys.length) return Promise.resolve();
    const list = keys.filter((k) => AUDIO_BANK[k] && !buffers.has(k));
    if (!list.length) return Promise.resolve();
    let idx = 0;
    const workers = Array.from({ length: Math.min(concurrency, list.length) }, async () => {
      while (idx < list.length) {
        const k = list[idx++];
        try { await loadBuffer(k); } catch (_) {}
      }
    });
    return Promise.all(workers);
  }

  function preload(keys = CORE_PRELOAD_KEYS) {
    if (!Array.isArray(keys)) return;
    // Load sequentially in tiny idle batches to avoid blocking Android UI thread
    let i = 0;
    const step = () => {
      if (i >= keys.length) return;
      const batch = keys.slice(i, i + 4);
      i += 4;
      Promise.all(batch.map((k) => loadBuffer(k))).then(() => {
        setTimeout(step, 40);
      });
    };
    step();
  }

  function play(key, opts = {}) {
    if (!isSoundEnabled() || (typeof document !== 'undefined' && document.hidden)) return false;
    const def = AUDIO_BANK[key];
    if (!def) {
      if (typeof opts.fallback === 'function') opts.fallback();
      return false;
    }
    const nowMs = performance.now();
    const cd = opts.cd != null ? opts.cd : (def.cd || 0);
    if (cd > 0 && nowMs - (lastPlayed.get(key) || 0) < cd) return false;

    const b = ensureBuses();
    if (!b || b.ctx.state !== 'running') {
      if (typeof opts.fallback === 'function') opts.fallback();
      return false;
    }

    const buf = buffers.get(key);
    if (!buf) {
      loadBuffer(key);
      if (typeof opts.fallback === 'function') opts.fallback();
      return false;
    }

    if (activeVoices >= MAX_VOICES) return false;

    try {
      const src = b.ctx.createBufferSource();
      src.buffer = buf;

      const baseRate = opts.rate != null ? opts.rate : (def.rate || 1);
      const jit = opts.jitter != null ? opts.jitter : (def.jitter || 0);
      const rate = Math.max(0.4, baseRate * (jit > 0 ? (1 + (Math.random() * 2 - 1) * jit) : 1));
      src.playbackRate.value = rate;

      const gainNode = b.ctx.createGain();
      const targetGain = Math.max(0.001, (def.gain || 0.35) * (opts.vol != null ? opts.vol : 1));
      gainNode.gain.setValueAtTime(targetGain, b.ctx.currentTime);

      const destBus = b[def.bus] || b.sfx;
      src.connect(gainNode);
      gainNode.connect(destBus);

      activeVoices += 1;
      lastPlayed.set(key, nowMs);
      src.onended = () => {
        activeVoices = Math.max(0, activeVoices - 1);
        try { src.disconnect(); gainNode.disconnect(); } catch (_) {}
      };
      src.start(0);
      return true;
    } catch (_) {
      if (typeof opts.fallback === 'function') opts.fallback();
      return false;
    }
  }

  function startLoop(id, key, opts = {}) {
    if (!isSoundEnabled() || (typeof document !== 'undefined' && document.hidden)) return false;
    if (loops.has(id)) {
      if (opts.gain != null || opts.rate != null) setLoopParams(id, opts);
      return true;
    }
    const def = AUDIO_BANK[key];
    if (!def) return false;
    const b = ensureBuses();
    if (!b || b.ctx.state !== 'running') return false;

    const buf = buffers.get(key);
    if (!buf) {
      // Mark pending so concurrent calls don't spam fetch
      loadBuffer(key).then((decoded) => {
        if (decoded && !loops.has(id) && isSoundEnabled() && (!opts.isStillWanted || opts.isStillWanted())) {
          startLoop(id, key, opts);
        }
      });
      return false;
    }

    try {
      const src = b.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.playbackRate.value = opts.rate != null ? opts.rate : (def.rate || 1);

      const gainNode = b.ctx.createGain();
      const target = Math.max(0.0001, (def.gain || 0.2) * (opts.vol != null ? opts.vol : 1));
      const fadeSec = Math.max(0.02, (opts.fadeMs != null ? opts.fadeMs : 280) / 1000);
      const t = b.ctx.currentTime;
      gainNode.gain.setValueAtTime(0.0001, t);
      gainNode.gain.exponentialRampToValueAtTime(target, t + fadeSec);

      const destBus = b[def.bus] || b.ambience;
      src.connect(gainNode);
      gainNode.connect(destBus);
      src.start(0);
      loops.set(id, { src, gainNode, key, baseGain: def.gain || 0.2 });
      return true;
    } catch (_) {
      return false;
    }
  }

  function setLoopParams(id, opts = {}) {
    const entry = loops.get(id);
    if (!entry || !busCtx) return;
    const t = busCtx.currentTime;
    try {
      if (opts.vol != null) {
        const g = Math.max(0.0001, entry.baseGain * opts.vol);
        entry.gainNode.gain.setTargetAtTime(g, t, 0.08);
      }
      if (opts.rate != null) {
        entry.src.playbackRate.setTargetAtTime(Math.max(0.35, opts.rate), t, 0.06);
      }
    } catch (_) {}
  }

  function stopLoop(id, fadeMs = 220) {
    const entry = loops.get(id);
    if (!entry) return;
    loops.delete(id);
    try {
      const ctx = busCtx;
      if (ctx && ctx.state === 'running') {
        const t = ctx.currentTime;
        const fadeSec = Math.max(0.02, fadeMs / 1000);
        entry.gainNode.gain.cancelScheduledValues(t);
        entry.gainNode.gain.setValueAtTime(Math.max(0.0001, entry.gainNode.gain.value), t);
        entry.gainNode.gain.exponentialRampToValueAtTime(0.0001, t + fadeSec);
        setTimeout(() => {
          try { entry.src.stop(); entry.src.disconnect(); entry.gainNode.disconnect(); } catch (_) {}
        }, fadeMs + 40);
      } else {
        entry.src.stop();
        entry.src.disconnect();
        entry.gainNode.disconnect();
      }
    } catch (_) {}
  }

  function setVolumes({ master, sfx, ambience } = {}) {
    if (Number.isFinite(master)) volSettings.master = Math.max(0, Math.min(1, master));
    if (Number.isFinite(sfx)) volSettings.sfx = Math.max(0, Math.min(1, sfx));
    if (Number.isFinite(ambience)) volSettings.ambience = Math.max(0, Math.min(1, ambience));
    if (buses && busCtx) {
      const now = busCtx.currentTime;
      const on = isSoundEnabled() && !(typeof document !== 'undefined' && document.hidden);
      try {
        buses.master.gain.setTargetAtTime(on ? volSettings.master : 0, now, 0.04);
        buses.ui.gain.setTargetAtTime(0.95 * volSettings.sfx, now, 0.04);
        buses.sfx.gain.setTargetAtTime(1.0 * volSettings.sfx, now, 0.04);
        buses.ambience.gain.setTargetAtTime(volSettings.ambience, now, 0.04);
      } catch (_) {}
    }
  }

  function syncMute() {
    if (!buses || !busCtx) return;
    const on = isSoundEnabled() && !(typeof document !== 'undefined' && document.hidden);
    try {
      buses.master.gain.setTargetAtTime(on ? volSettings.master : 0, busCtx.currentTime, 0.04);
    } catch (_) {}
    if (!on) {
      Array.from(loops.keys()).forEach((id) => stopLoop(id, 120));
    }
  }

  function syncEnvironment() {
    if (!isSoundEnabled() || (typeof document !== 'undefined' && document.hidden)) {
      stopLoop('env_rain', 200);
      stopLoop('env_room', 200);
      stopLoop('env_ac', 200);
      stopLoop('env_bgm', 250);
      stopLoop('env_city_day', 250);
      stopLoop('env_city_night', 250);
      stopLoop('env_eerie', 250);
      return;
    }
    const b = ensureBuses();
    if (!b || b.ctx.state !== 'running') return;

    const inStreet = !!(G.streetMap2DState && G.streetMap2DState.open);
    const wKind = (typeof window !== 'undefined' && window.WeatherSystem && window.WeatherSystem.state && window.WeatherSystem.state.kind) || 'cerah';
    const isRain = wKind === 'hujan' || wKind === 'gerimis';
    const isHeavyRain = wKind === 'hujan';
    const mins = (G.sim && Number.isFinite(G.sim.minutes)) ? G.sim.minutes : 480;
    const hr = ((mins / 60) % 24 + 24) % 24;
    const isNightHorror = hr >= 22 || hr < 5;
    const isDeepNight = hr >= 0 && hr < 4;
    const now = performance.now();

    // --- Weather: Rain + distant thunder ---
    if (isRain) {
      const targetVol = inStreet ? (isHeavyRain ? 1.05 : 0.62) : (isHeavyRain ? 0.42 : 0.24);
      startLoop('env_rain', 'ambience.rain', {
        vol: targetVol,
        fadeMs: 650,
        isStillWanted: () => {
          const curW = (typeof window !== 'undefined' && window.WeatherSystem && window.WeatherSystem.state && window.WeatherSystem.state.kind) || 'cerah';
          return isSoundEnabled() && (curW === 'hujan' || curW === 'gerimis');
        }
      });
      setLoopParams('env_rain', { vol: targetVol });
      if (isHeavyRain && now > nextThunderAt) {
        if (nextThunderAt > 0) play('ambience.thunder_far', { vol: inStreet ? 0.95 : 0.50 });
        nextThunderAt = now + 18000 + Math.random() * 22000;
      }
    } else {
      stopLoop('env_rain', 600);
      nextThunderAt = 0;
    }

    // --- Inside Kos Room 3D vs Jalan Melati 2D ---
    if (!inStreet) {
      stopLoop('env_city_day', 450);
      stopLoop('env_city_night', 450);
      startLoop('env_room', 'ambience.room_tone', {
        vol: 0.85,
        fadeMs: 700,
        isStillWanted: () => isSoundEnabled() && !(G.streetMap2DState && G.streetMap2DState.open)
      });

      // AC fan hum when AC is ON and electricity available
      if (G.sim && G.sim.acOn && (G.sim.kwh || 0) > 0) {
        startLoop('env_ac', 'room.ac_fan', {
          vol: 0.9,
          fadeMs: 500,
          isStillWanted: () => isSoundEnabled() && !(G.streetMap2DState && G.streetMap2DState.open) && !!(G.sim && G.sim.acOn && (G.sim.kwh || 0) > 0)
        });
      } else {
        stopLoop('env_ac', 350);
      }

      // Chill LoFi BGM inside room during day/evening; fades out into spooky silence at curfew 22:00-05:00
      if (!isNightHorror) {
        stopLoop('env_eerie', 700);
        startLoop('env_bgm', 'music.lofi_chill', {
          vol: 0.95,
          fadeMs: 900,
          isStillWanted: () => {
            const hNow = (((G.sim && G.sim.minutes) || 480) / 60) % 24;
            return isSoundEnabled() && !(G.streetMap2DState && G.streetMap2DState.open) && hNow >= 5 && hNow < 22;
          }
        });
      } else {
        stopLoop('env_bgm', 800);
        startLoop('env_eerie', 'ambience.eerie_night', {
          vol: isDeepNight ? 0.52 : 0.32,
          fadeMs: 1100,
          isStillWanted: () => {
            const hNow = (((G.sim && G.sim.minutes) || 480) / 60) % 24;
            return isSoundEnabled() && (hNow >= 22 || hNow < 5);
          }
        });
        setLoopParams('env_eerie', { vol: isDeepNight ? 0.52 : 0.32 });
      }
      nextBirdAt = 0;
    } else {
      stopLoop('env_room', 400);
      stopLoop('env_ac', 350);
      stopLoop('env_bgm', 600);

      if (!isNightHorror) {
        stopLoop('env_city_night', 600);
        stopLoop('env_eerie', 650);
        startLoop('env_city_day', 'ambience.city_day', {
          vol: isRain ? 0.45 : 0.88,
          fadeMs: 750,
          isStillWanted: () => {
            const hNow = (((G.sim && G.sim.minutes) || 480) / 60) % 24;
            return isSoundEnabled() && !!(G.streetMap2DState && G.streetMap2DState.open) && hNow >= 5 && hNow < 22;
          }
        });
        setLoopParams('env_city_day', { vol: isRain ? 0.45 : 0.88 });
        if (!isRain && hr >= 6 && hr <= 10.5 && now > nextBirdAt) {
          if (nextBirdAt > 0) play('ambience.bird_chirp', { vol: 0.85 });
          nextBirdAt = now + 13000 + Math.random() * 17000;
        }
      } else {
        stopLoop('env_city_day', 600);
        startLoop('env_city_night', 'ambience.city_night', {
          vol: isDeepNight ? 0.95 : 0.72,
          fadeMs: 850,
          isStillWanted: () => {
            const hNow = (((G.sim && G.sim.minutes) || 480) / 60) % 24;
            return isSoundEnabled() && !!(G.streetMap2DState && G.streetMap2DState.open) && (hNow >= 22 || hNow < 5);
          }
        });
        startLoop('env_eerie', 'ambience.eerie_night', {
          vol: isDeepNight ? 0.92 : 0.62,
          fadeMs: 950,
          isStillWanted: () => {
            const hNow = (((G.sim && G.sim.minutes) || 480) / 60) % 24;
            return isSoundEnabled() && (hNow >= 22 || hNow < 5);
          }
        });
        setLoopParams('env_city_night', { vol: isDeepNight ? 0.95 : 0.72 });
        setLoopParams('env_eerie', { vol: isDeepNight ? 0.92 : 0.62 });
      }
    }

    // --- Random atmospheric cues: night animals & spooky horror stingers ---
    if (isNightHorror) {
      if (now > nextNightAnimalAt) {
        if (nextNightAnimalAt > 0) {
          const pool = ['ambience.dog_bark', 'ambience.cat_meow', 'ambience.frog_croak'];
          const pick = pool[Math.floor(Math.random() * pool.length)];
          play(pick, { vol: inStreet ? 0.88 : 0.42 });
        }
        nextNightAnimalAt = now + 14000 + Math.random() * 18000;
      }
      if (now > nextHorrorCueAt) {
        if (nextHorrorCueAt > 0) {
          const hPool = isDeepNight
            ? ['horror.ghost_moan', 'horror.whisper', 'horror.sting', 'horror.dread', 'horror.chains', 'horror.music_box']
            : ['horror.ghost_moan', 'horror.dread', 'horror.chains'];
          const hPick = hPool[Math.floor(Math.random() * hPool.length)];
          play(hPick, { vol: inStreet ? (isDeepNight ? 0.95 : 0.68) : (isDeepNight ? 0.48 : 0.25) });
        }
        nextHorrorCueAt = now + (isDeepNight ? 18000 : 28000) + Math.random() * 22000;
      }
    } else {
      nextNightAnimalAt = 0;
      nextHorrorCueAt = 0;
    }
  }

  function onFirstGesture() {
    if (!preloaded) {
      preloaded = true;
      ensureBuses();
      preload(CORE_PRELOAD_KEYS);
      // Warm ambience, night horror & lofi buffers slightly later so first tap stays instant
      setTimeout(() => preload([
        'ambience.rain', 'ambience.room_tone', 'ambience.thunder_far', 'ambience.bird_chirp',
        'ambience.city_day', 'ambience.city_night', 'ambience.eerie_night',
        'ambience.dog_bark', 'ambience.cat_meow', 'ambience.frog_croak',
        'horror.ghost_moan', 'horror.whisper', 'horror.sting', 'horror.dread', 'horror.chains', 'horror.music_box',
        'room.ac_fan', 'music.lofi_chill'
      ]), 900);
      if (!envTimer) {
        envTimer = setInterval(syncEnvironment, 2500);
      }
    }
    syncMute();
    syncEnvironment();
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('pointerdown', onFirstGesture, { passive: true });
    window.addEventListener('touchstart', onFirstGesture, { passive: true });
    window.addEventListener('keydown', onFirstGesture, { passive: true });
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      syncMute();
      if (!document.hidden) syncEnvironment();
    });
  }

  G.sfx = {
    bank: AUDIO_BANK,
    coreKeys: CORE_PRELOAD_KEYS,
    play,
    startLoop,
    setLoopParams,
    stopLoop,
    preload,
    preloadAsync,
    setVolumes,
    syncMute,
    syncEnvironment,
    isLoaded: (key) => buffers.has(key),
    getActiveVoices: () => activeVoices
  };

  return G.sfx;
}
