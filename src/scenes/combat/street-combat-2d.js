// ============================================================================
// Module: src/scenes/combat/street-combat-2d.js
// Seamless Live 2D Outdoor Street Combat ("Gulet Jalanan Langsung di Luar Kos")
// Player can freely punch (J) and kick (K) right on Jalan Melati 2D.
// Hitting any NPC immediately transitions that NPC into live street combat
// with zero separate arena popup.
// ============================================================================
import { isStreetBlockingModalOpen } from '../../config/world-zones.js';

const ENEMY_ASSET_KEYS = {
  warga: 'wargaEnemy',
  karyawan: 'karyawanEnemy',
  pemulung: 'pemulungEnemy'
};

const ANGRY_BARKS = [
  'Woi! Cari ribut lu?!',
  'Berani mukul gua?!',
  'Heh! Mau ribut lu?!',
  'Kurang ajar! Sini lu!',
  'Gua bales lu!'
];

const HERO_LABELS = {
  bang_udin: 'BANG UDIN',
  sawit_man: 'SAWIT MAN',
  legenda_owi: 'LEGENDA OWI'
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function traceRoundRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function createStreetCombat2D(G, deps) {
  const {
    NPC_INTERACT_CONFIG,
    STREET_BRAWL_ASSETS,
    streetCrimeState,
    setStreetHeat,
    showNpcBubble,
    closeNyopetMiniGame
  } = deps;

  const imgCache = new Map();

  function getImg(url) {
    if (!url) return null;
    let im = imgCache.get(url);
    if (!im && window.KosAssets && typeof window.KosAssets.getCachedImage === 'function') {
      const preloaded = window.KosAssets.getCachedImage(url);
      if (preloaded) {
        imgCache.set(url, preloaded);
        return preloaded;
      }
    }
    if (!im) {
      im = new Image();
      im.decoding = 'async';
      im.src = url;
      imgCache.set(url, im);
    }
    return im.complete && im.naturalWidth > 0 ? im : null;
  }

  function preloadList(arr) {
    if (!Array.isArray(arr)) return;
    for (let i = 0; i < arr.length; i++) {
      const u = arr[i] && arr[i].dataUrl;
      if (u) getImg(u);
    }
  }

  function getActiveHeroPack() {
    const cid = window.V189_SELECTED_CHAR || 'bang_udin';
    if (cid === 'sawit_man' && STREET_BRAWL_ASSETS._sawitRightHook) {
      return {
        cid,
        punch: STREET_BRAWL_ASSETS._sawitRightHook,
        kick: STREET_BRAWL_ASSETS._sawitMmaKick,
        // Authentic slow, dramatic 16-frame Flying Knee & Hurricane Kick timing + exact visH-calibrated refH
        punchMeta: { impactIdx: 7, dur: 0.92, cd: 0.96, refH: 268, minBotPad: 0, reach: 122, aerialSlide: true },
        kickMeta: { impactIdx: 6, dur: 0.96, cd: 1.00, refH: 244, minBotPad: 0, reach: 130, aerialSlide: true }
      };
    }
    if (cid === 'legenda_owi' && STREET_BRAWL_ASSETS._owiRightHook) {
      return {
        cid,
        punch: STREET_BRAWL_ASSETS._owiRightHook,
        kick: STREET_BRAWL_ASSETS._owiMmaKick,
        // Authentic slow 16-frame Flying Knee & Hurricane Kick timing + grounded landing & matched jump lift
        punchMeta: { impactIdx: 7, dur: 0.92, cd: 0.96, refH: 268, minBotPad: 4, reach: 122, aerialSlide: true },
        kickMeta: { impactIdx: 6, dur: 0.96, cd: 1.00, refH: 244, minBotPad: 0, extraLiftPx: 14, reach: 130, aerialSlide: true }
      };
    }
    return {
      cid: 'bang_udin',
      punch: STREET_BRAWL_ASSETS._udinOrigRightHook || STREET_BRAWL_ASSETS.rightHook,
      kick: STREET_BRAWL_ASSETS._udinOrigMmaKick || STREET_BRAWL_ASSETS.mmaKick,
      punchMeta: { impactIdx: 2, dur: 0.38, cd: 0.40, refH: 386, minBotPad: 0, reach: 94, aerialSlide: false },
      kickMeta: { impactIdx: 4, dur: 0.52, cd: 0.55, refH: 382, minBotPad: 0, reach: 112, aerialSlide: false }
    };
  }

  function preloadHeroAttacks() {
    const pack = getActiveHeroPack();
    preloadList(pack.punch);
    preloadList(pack.kick);
  }

  function preloadEnemyPack(npcId) {
    const key = ENEMY_ASSET_KEYS[npcId];
    const ce = key && STREET_BRAWL_ASSETS[key];
    if (!ce) return;
    preloadList(ce.idle);
    preloadList(ce.walk);
    preloadList(ce.punch);
    preloadList(ce.kick);
  }

  function findNpcEntity(npcId) {
    const sm = G.streetMap2DState;
    if (!sm) return null;
    if (npcId === 'warga') {
      return sm.warga ? { id: 'warga', entity: sm.warga, hBase: 90, zone: sm.currentZone, cfg: NPC_INTERACT_CONFIG.warga } : null;
    }
    if (Array.isArray(sm.extraPeds)) {
      const targetKey = npcId === 'karyawan' ? 'npcKaryawanWalk' : (npcId === 'pemulung' ? 'npcPemulungWalk' : null);
      if (!targetKey) return null;
      for (let i = 0; i < sm.extraPeds.length; i++) {
        const p = sm.extraPeds[i];
        if (p && p.key === targetKey && p.zone === sm.currentZone) {
          return { id: npcId, entity: p, hBase: p.hBase || 91, zone: p.zone, cfg: NPC_INTERACT_CONFIG[npcId] };
        }
      }
    }
    return null;
  }

  function listZoneNpcs() {
    const sm = G.streetMap2DState;
    if (!sm || (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew())) return [];
    const list = [];
    const w = findNpcEntity('warga');
    if (w) list.push(w);
    if (!(typeof G.v17IsDuskThinning === 'function' && G.v17IsDuskThinning())) {
      const k = findNpcEntity('karyawan');
      if (k) list.push(k);
      const pm = findNpcEntity('pemulung');
      if (pm) list.push(pm);
    }
    return list;
  }

  const state = {
    active: false, // true when live Gulet Jalanan is engaged with a hostile NPC
    zone: 0,
    time: 0,
    hitstop: 0,
    shake: 0,
    combo: 0,
    comboTimer: 0,

    // Player combat sub-state (also works during free-roam!)
    hero: {
      hp: 100,
      maxHp: 100,
      action: 'none', // 'none' | 'punch' | 'kick' | 'hit' | 'ko'
      timer: 0,
      dur: 0.36,
      cd: 0,
      frameIdx: 0,
      hitDealt: false,
      flash: 0,
      knockVx: 0
    },

    // Active hostile NPC in Gulet Jalanan
    enemy: null, // { id, label, entity, hBase, hp, maxHp, dmg, loot, state, timer, dur, atkKind, atkFrame, cdAtk, telegraph, hitDealt, flash, walkIdx, walkTimer, vx, koTimer }

    // Visual juice right on the 2D street canvas
    floats: [],
    hudDirty: true,

    // Smooth battle scale boost & dynamic 2D street combat camera zoom
    battleScale: 1.0,
    camZoom: 1.0,
    camFocusX: 640
  };

  function spawnFloat(worldX, offsetY, text, color, scale = 1) {
    state.floats.push({
      x: worldX,
      y: offsetY,
      vy: -56,
      text,
      color,
      scale,
      life: 0.85,
      maxLife: 0.85
    });
  }

  function syncHud() {
    const hud = document.getElementById('sm2d-combat-hud');
    const objWrap = document.querySelector('#street-map-2d .v19-obj-wrap');
    const mapEl = document.getElementById('street-map-2d');
    const show = !!(state.active && state.enemy && G.streetMap2DState && G.streetMap2DState.open);

    if (hud) hud.classList.toggle('show', show);
    if (mapEl) mapEl.classList.toggle('sm2d-in-combat', show);
    if (objWrap) objWrap.classList.toggle('sm2d-hidden-by-combat', show);
    if (!show || !state.enemy) return;

    const cid = window.V189_SELECTED_CHAR || 'bang_udin';
    const hName = document.getElementById('sm2d-cb-hero-name');
    const hBar = document.getElementById('sm2d-cb-hero-bar');
    const hHp = document.getElementById('sm2d-cb-hero-hp');
    const hAv = document.getElementById('sm2d-cb-hero-av');

    const eName = document.getElementById('sm2d-cb-enemy-name');
    const eBar = document.getElementById('sm2d-cb-enemy-bar');
    const eHp = document.getElementById('sm2d-cb-enemy-hp');
    const eAv = document.getElementById('sm2d-cb-enemy-av');
    const cBadge = document.getElementById('sm2d-cb-combo');

    if (hName) hName.textContent = HERO_LABELS[cid] || 'BANG UDIN';
    if (hBar) hBar.style.width = `${clamp((state.hero.hp / state.hero.maxHp) * 100, 0, 100).toFixed(1)}%`;
    if (hHp) hHp.textContent = String(Math.max(0, Math.round(state.hero.hp)));
    if (hAv && G.V189_CHAR_PORTRAITS && G.V189_CHAR_PORTRAITS[cid] && hAv.dataset.cid !== cid) {
      hAv.src = G.V189_CHAR_PORTRAITS[cid];
      hAv.dataset.cid = cid;
    }

    const en = state.enemy;
    if (eName) eName.textContent = en.label.toUpperCase();
    if (eBar) eBar.style.width = `${clamp((en.hp / en.maxHp) * 100, 0, 100).toFixed(1)}%`;
    if (eHp) eHp.textContent = String(Math.max(0, Math.round(en.hp)));
    const ek = ENEMY_ASSET_KEYS[en.id];
    const eUrl = ek && STREET_BRAWL_ASSETS[ek] && STREET_BRAWL_ASSETS[ek].idle && STREET_BRAWL_ASSETS[ek].idle[0] && STREET_BRAWL_ASSETS[ek].idle[0].dataUrl;
    if (eAv && eUrl && eAv.dataset.ek !== ek) {
      eAv.src = eUrl;
      eAv.dataset.ek = ek;
    }

    if (cBadge) {
      if (state.combo >= 2) {
        cBadge.textContent = `${state.combo}x COMBO!`;
        cBadge.classList.add('hot');
      } else {
        cBadge.textContent = 'GULET JALANAN';
        cBadge.classList.remove('hot');
      }
    }
  }

  function engageNpc(npcInfo, provokedByHit = false) {
    if (!npcInfo || !npcInfo.entity || !npcInfo.cfg) return false;
    if (typeof closeNyopetMiniGame === 'function') closeNyopetMiniGame();
    if (G.streetMap2DState && G.streetMap2DState.mode === 'bike' && typeof G.setStreetMap2DMode === 'function') {
      G.setStreetMap2DMode('walk');
    }

    preloadHeroAttacks();
    preloadEnemyPack(npcInfo.id);

    const cfg = npcInfo.cfg;
    const isSame = state.active && state.enemy && state.enemy.id === npcInfo.id && state.enemy.state !== 'ko';
    if (!isSame) {
      state.active = true;
      state.zone = G.streetMap2DState.currentZone;
      state.combo = 0;
      state.comboTimer = 0;
      if (state.hero.hp <= 0) state.hero.hp = state.hero.maxHp;
      state.enemy = {
        id: npcInfo.id,
        label: cfg.label || 'Warga Lokal',
        entity: npcInfo.entity,
        hBase: npcInfo.hBase || 90,
        hp: cfg.enemyHp || 95,
        maxHp: cfg.enemyHp || 95,
        dmg: cfg.enemyDmg || 10,
        loot: cfg.brawlLoot || 15000,
        state: 'stance',
        timer: 0,
        dur: 0.42,
        atkKind: 'punch',
        atkFrame: 0,
        cdAtk: provokedByHit ? 0.55 : 0.75,
        telegraph: 0,
        hitDealt: false,
        flash: 0,
        walkIdx: 0,
        walkTimer: 0,
        vx: 0,
        koTimer: 0
      };
      // Face player immediately
      npcInfo.entity.dir = G.streetMap2DState.worldX >= npcInfo.entity.x ? 1 : -1;
      npcInfo.entity.pauseTimer = 0;

      const bark = ANGRY_BARKS[Math.floor(Math.random() * ANGRY_BARKS.length)];
      if (typeof showNpcBubble === 'function') showNpcBubble(npcInfo.id, bark, 'alert', 2.6);
      if (typeof G.showToast === 'function' && !provokedByHit) {
        G.showToast(`Gulet vs ${cfg.label} · [J] Pukul [K] Tendang`);
      }
      G.playTone(215, 0.12, 'sawtooth', 0.055);
      syncHud();
    }
    return true;
  }

  function startFight(npcId) {
    if (!G.streetMap2DState || !G.streetMap2DState.open) return false;
    if (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew()) {
      if (typeof G.showToast === 'function') G.showToast('Jalanan sepi · Belum ada lawan');
      return false;
    }
    const info = findNpcEntity(npcId || 'warga') || listZoneNpcs()[0];
    if (!info) {
      if (typeof G.showToast === 'function') G.showToast('Tidak ada lawan di sekitar');
      return false;
    }
    // Pull player facing toward target
    G.streetMap2DState.facing = info.entity.x >= G.streetMap2DState.worldX ? 1 : -1;
    return engageNpc(info, false);
  }

  function finishFight(outcome) {
    if (!state.active || !state.enemy) return;
    const en = state.enemy;

    if (outcome === 'win') {
      const loot = en.loot || 15000;
      if (typeof G.earn === 'function') {
        G.earn(loot, { to: 'cash', label: `Loot Gulet · ${en.label}`, source: 'brawl' });
      } else {
        G.sim.money = (G.sim.money || 0) + loot;
        G.sim.earnedToday = (G.sim.earnedToday || 0) + loot;
      }
      G.sim.energy = Math.max(5, (G.sim.energy || 50) - 8);
      G.sim.mood = Math.min(100, (G.sim.mood || 60) + 6);
      if (typeof setStreetHeat === 'function') setStreetHeat((streetCrimeState.heat || 0) + 1);
      streetCrimeState.cooldowns[en.id] = 35;
      if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
      if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();

      spawnFloat(en.entity.x, -118, `MENANG! +${G._formatMap2DRp(loot)}`, '#4ade80', 1.15);
      if (G.sfx && typeof G.sfx.play === 'function') {
        G.sfx.play('combat.body_fall', { vol: 0.9 });
        setTimeout(() => G.sfx.play('alert.victory', { vol: 0.85 }), 120);
      } else {
        G.playTone(523.25, 0.08, 'triangle', 0.08);
        setTimeout(() => G.playTone(783.99, 0.16, 'triangle', 0.08), 85);
      }
      if (typeof G.showToast === 'function') {
        G.showToast(`Menang! +${G._formatMap2DRp(loot)} · Mood +6`);
      }
      en.state = 'ko';
      en.koTimer = 1.65;
      en.vx = -(G.streetMap2DState.facing || 1) * 140;
      syncHud();
      return;
    }

    if (outcome === 'loss') {
      const igdFee = (G.walletAPI && typeof G.walletAPI.loseCashOnly === 'function')
        ? G.walletAPI.loseCashOnly(18000, { label: 'Biaya IGD (Kalah Gulet)', source: 'brawl_loss' }).lost
        : Math.min(18000, Math.max(0, G.sim.money || 0));
      if (!G.walletAPI || typeof G.walletAPI.loseCashOnly !== 'function') {
        G.sim.money = Math.max(0, (G.sim.money || 0) - igdFee);
      }
      G.sim.energy = Math.max(45, (G.sim.energy || 30));
      G.sim.rsVisits = (G.sim.rsVisits || 0) + 1;
      if (typeof setStreetHeat === 'function') setStreetHeat(Math.max(0, (streetCrimeState.heat || 0) - 1));

      state.active = false;
      state.enemy = null;
      state.hero.hp = state.hero.maxHp;
      state.hero.action = 'none';
      state.hero.timer = 0;

      G.streetMap2DState.currentZone = 2;
      G.streetMap2DState.worldX = 224;
      G.streetMap2DState.targetX = 224;
      G.streetMap2DState.moving = false;
      G.streetMap2DState.pendingLandmarkId = null;
      if (typeof G.syncStreetMap2DZoneUI === 'function') G.syncStreetMap2DZoneUI();
      if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
      if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();

      if (G.sfx && typeof G.sfx.play === 'function') {
        G.sfx.play('combat.body_fall', { vol: 1.0 });
        setTimeout(() => G.sfx.play('alert.heartbeat', { vol: 0.9 }), 180);
      } else {
        G.playTone(180, 0.25, 'sawtooth', 0.06);
      }
      const feeNote = igdFee > 0 ? `Biaya IGD ${G._formatMap2DRp(igdFee)}` : 'Biaya IGD gratis (subsidi warga)';
      if (typeof G.showToast === 'function') {
        G.showToast(`Pingsan · Masuk IGD Zona 3 (${feeNote})`);
      }
      syncHud();
      return;
    }

    // Flee / disengage cleanly
    if (outcome === 'flee') {
      G.sim.energy = Math.max(5, (G.sim.energy || 50) - 10);
      if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
      if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
      if (typeof G.showToast === 'function') G.showToast('Kabur dari gulet jalanan! (-10 Energi)');
      G.playTone(280, 0.09, 'sine', 0.05);
    }

    state.active = false;
    state.enemy = null;
    state.combo = 0;
    syncHud();
  }

  function endFightQuietly() {
    if (!state.active) return;
    state.active = false;
    state.enemy = null;
    state.combo = 0;
    state.hero.action = 'none';
    state.hero.timer = 0;
    syncHud();
  }

  function canPlayerAttack() {
    const sm = G.streetMap2DState;
    if (!sm || !sm.open || sm.zoneTransitioning || sm.mode === 'bike') return false;
    if (G.streetWorld && G.streetWorld.shopOpen) return false;
    if (G.phoneState && G.phoneState.open) return false;
    if (G.nyopetState && G.nyopetState.open) return false;
    if (G.povShopState && G.povShopState.active) return false;
    if (isStreetBlockingModalOpen()) return false;
    return true;
  }

  function triggerAttack(kind) {
    if (!canPlayerAttack()) return false;
    const h = state.hero;
    if (h.action === 'hit' || h.action === 'ko') return false;
    if (h.cd > 0 || (h.action === 'punch' || h.action === 'kick')) return false;

    const isKick = kind === 'kick';
    const pack = getActiveHeroPack();
    preloadHeroAttacks();

    const meta = isKick ? pack.kickMeta : pack.punchMeta;
    h.action = isKick ? 'kick' : 'punch';
    h.dur = meta.dur;
    h.timer = meta.dur;
    h.cd = meta.cd;
    h.frameIdx = 0;
    h.hitDealt = false;

    // Cancel auto-walk & apply crisp forward combat lunge (smooth aerial glide for Sawit/Owi)
    G.streetMap2DState.pendingLandmarkId = null;
    const f = G.streetMap2DState.facing || 1;
    h.knockVx = meta.aerialSlide ? (f * (isKick ? 92 : 115)) : (f * (isKick ? 145 : 105));

    if (G.sfx && typeof G.sfx.play === 'function') {
      G.sfx.play('combat.swing', { rate: isKick ? 0.82 : 1.08, fallback: () => G.playTone(isKick ? 195 : 290, isKick ? 0.09 : 0.06, 'triangle', 0.055) });
    } else {
      G.playTone(isKick ? 195 : 290, isKick ? 0.09 : 0.06, 'triangle', 0.055);
    }
    return true;
  }

  function resolvePlayerHit() {
    const sm = G.streetMap2DState;
    const h = state.hero;
    const isKick = h.action === 'kick';
    const pack = getActiveHeroPack();
    const meta = isKick ? pack.kickMeta : pack.punchMeta;
    const f = sm.facing || 1;
    const reach = (meta && meta.reach) || (isKick ? 112 : 94);
    const px = sm.worldX;

    // Check active hostile enemy first, otherwise any living NPC in front of the player!
    const candidates = [];
    if (state.active && state.enemy && state.enemy.state !== 'ko') {
      candidates.push({ id: state.enemy.id, entity: state.enemy.entity, hBase: state.enemy.hBase, cfg: NPC_INTERACT_CONFIG[state.enemy.id] });
    }
    const zoneNpcs = listZoneNpcs();
    for (let i = 0; i < zoneNpcs.length; i++) {
      if (!candidates.some((c) => c.id === zoneNpcs[i].id)) {
        candidates.push(zoneNpcs[i]);
      }
    }

    let targetInfo = null;
    let bestDist = Infinity;
    for (let i = 0; i < candidates.length; i++) {
      const c = candidates[i];
      if (!c.entity || (c.cfg && c.cfg.safe)) continue;
      const dx = (c.entity.x - px) * f;
      if (dx >= -28 && dx <= reach && Math.abs(dx) < bestDist) {
        bestDist = Math.abs(dx);
        targetInfo = c;
      }
    }

    if (!targetInfo) return;

    // First punch/kick on a strolling NPC immediately triggers Gulet Jalanan!
    const justAggroed = !(state.active && state.enemy && state.enemy.id === targetInfo.id);
    if (justAggroed) {
      engageNpc(targetInfo, true);
    }

    const en = state.enemy;
    if (!en || en.state === 'ko') return;

    const crit = Math.random() < (isKick ? 0.25 : 0.16);
    const baseDmg = isKick ? (19 + Math.floor(Math.random() * 6)) : (12 + Math.floor(Math.random() * 5));
    const dmg = crit ? Math.round(baseDmg * 1.45) : baseDmg;

    en.hp = Math.max(0, en.hp - dmg);
    en.flash = 0.16;
    en.telegraph = 0; // Interrupts enemy windup!
    en.state = 'recoil';
    en.timer = isKick ? 0.30 : 0.22;
    en.vx = f * (isKick ? 260 : 185);
    en.entity.dir = -f;

    state.combo += 1;
    state.comboTimer = 2.6;
    state.hitstop = crit ? 0.075 : (isKick ? 0.055 : 0.038);
    state.shake = crit ? 9.5 : (isKick ? 7.0 : 4.2);

    spawnFloat(en.entity.x, -96, crit ? `CRIT ${dmg}!` : `-${dmg}`, crit ? '#fde047' : '#fff7ed', crit ? 1.18 : 0.96);

    if (G.sfx && typeof G.sfx.play === 'function') {
      const hitKey = crit ? 'combat.crit' : (isKick ? 'combat.kick' : 'combat.punch_heavy');
      G.sfx.play(hitKey, { fallback: () => G.playTone(crit ? 155 : (isKick ? 115 : 135), 0.09, 'square', 0.07) });
    } else {
      G.playTone(crit ? 155 : (isKick ? 115 : 135), 0.09, 'square', 0.07);
    }
    syncHud();

    if (en.hp <= 0) {
      finishFight('win');
    }
  }

  function tick(rawDt) {
    const dt = clamp(Number.isFinite(rawDt) ? rawDt : 0.016, 0.001, 0.05);
    state.time += dt;
    state.shake = Math.max(0, state.shake - dt * 36);

    // Update floating damage/loot numbers even during hitstop for silky feedback
    for (let i = state.floats.length - 1; i >= 0; i--) {
      const fl = state.floats[i];
      fl.life -= dt;
      fl.y += fl.vy * dt;
      fl.vy *= 0.92;
      if (fl.life <= 0) state.floats.splice(i, 1);
    }

    if (state.hitstop > 0) {
      state.hitstop = Math.max(0, state.hitstop - dt);
      return;
    }

    const sm = G.streetMap2DState;
    if (!sm || !sm.open) return;

    // Quietly disengage if player switched zone, mounted bike, or opened a shop
    if (state.active) {
      if (sm.currentZone !== state.zone || sm.mode === 'bike' || (G.streetWorld && G.streetWorld.shopOpen)) {
        endFightQuietly();
      }
    } else if (state.hero.hp < state.hero.maxHp) {
      // Gentle out-of-combat HP recovery
      state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + dt * 9);
    }

    // Combo decay
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) {
        state.combo = 0;
        if (state.active) syncHud();
      }
    }

    // Smoothly lerp battle fighter scale & dynamic street camera zoom
    const targetBattleScale = state.active ? 1.20 : ((state.hero.action === 'punch' || state.hero.action === 'kick') ? 1.12 : 1.0);
    const targetZoom = state.active ? 1.16 : 1.0;
    const smoothK = 1 - Math.exp(-7.5 * dt);
    state.battleScale += (targetBattleScale - state.battleScale) * smoothK;
    state.camZoom += (targetZoom - state.camZoom) * smoothK;
    const desiredFocusX = (state.active && state.enemy && state.enemy.entity)
      ? (sm.worldX + state.enemy.entity.x) * 0.5
      : sm.worldX;
    state.camFocusX += (desiredFocusX - state.camFocusX) * (1 - Math.exp(-6.5 * dt));

    // Hero combat state update
    const h = state.hero;
    h.cd = Math.max(0, h.cd - dt);
    h.flash = Math.max(0, h.flash - dt);

    if (Math.abs(h.knockVx) > 2) {
      sm.worldX = clamp(sm.worldX + h.knockVx * dt, 36, G.SM2D_PANEL_W - 36);
      h.knockVx *= Math.pow(0.002, dt);
    } else {
      h.knockVx = 0;
    }

    if (h.action === 'punch' || h.action === 'kick') {
      h.timer -= dt;
      const pack = getActiveHeroPack();
      const frames = h.action === 'kick' ? pack.kick : pack.punch;
      const meta = h.action === 'kick' ? pack.kickMeta : pack.punchMeta;
      const prog = clamp(1 - h.timer / Math.max(0.05, h.dur), 0, 1);
      h.frameIdx = Math.min(Math.max(0, frames.length - 1), Math.floor(prog * frames.length));
      // Smooth forward glide during active aerial frames for Sawit Man & Legenda Owi
      if (meta.aerialSlide && h.frameIdx >= 3 && h.frameIdx <= 9) {
        const f = sm.facing || 1;
        sm.worldX = clamp(sm.worldX + f * 62 * dt, 36, G.SM2D_PANEL_W - 36);
      }
      if (!h.hitDealt && h.frameIdx >= meta.impactIdx) {
        h.hitDealt = true;
        resolvePlayerHit();
      }
      if (h.timer <= 0) {
        h.action = 'none';
        h.timer = 0;
        h.frameIdx = 0;
      }
    } else if (h.action === 'hit') {
      h.timer -= dt;
      if (h.timer <= 0) {
        h.action = 'none';
        h.timer = 0;
      }
    }

    // Hostile Enemy AI right on the 2D sidewalk
    if (!state.active || !state.enemy) return;
    const en = state.enemy;
    const ent = en.entity;
    if (!ent) {
      endFightQuietly();
      return;
    }

    en.flash = Math.max(0, en.flash - dt);
    en.cdAtk = Math.max(0, en.cdAtk - dt);

    if (Math.abs(en.vx) > 2) {
      ent.x = clamp(ent.x + en.vx * dt, 52, G.SM2D_PANEL_W - 52);
      en.vx *= Math.pow(0.003, dt);
    } else {
      en.vx = 0;
    }

    if (en.state === 'ko') {
      en.koTimer -= dt;
      if (en.koTimer <= 0) {
        // Respawn recovered NPC at the far side of the zone so street stays alive
        ent.x = sm.worldX > G.SM2D_PANEL_W * 0.5 ? 85 : G.SM2D_PANEL_W - 85;
        ent.pauseTimer = 1.5;
        state.active = false;
        state.enemy = null;
        state.combo = 0;
        syncHud();
      }
      return;
    }

    const dxToHero = sm.worldX - ent.x;
    const dist = Math.abs(dxToHero);
    const faceHero = dxToHero >= 0 ? 1 : -1;

    const ek = ENEMY_ASSET_KEYS[en.id];
    const ceMeta = ek && STREET_BRAWL_ASSETS[ek];

    if (en.state === 'recoil') {
      en.timer -= dt;
      if (en.timer <= 0) {
        en.state = 'stance';
        en.timer = 0;
      }
    } else if (en.telegraph > 0) {
      ent.dir = faceHero;
      en.telegraph -= dt;
      if (en.telegraph <= 0) {
        en.state = 'attack';
        en.atkKind = Math.random() < 0.40 ? 'kick' : 'punch';
        en.dur = en.atkKind === 'kick' ? 0.52 : 0.40;
        en.timer = en.dur;
        en.atkFrame = 0;
        en.hitDealt = false;
      }
    } else if (en.state === 'attack') {
      en.timer -= dt;
      const frames = ceMeta ? (en.atkKind === 'kick' ? ceMeta.kick : ceMeta.punch) : null;
      const len = frames ? frames.length : 8;
      const impactIdx = en.atkKind === 'kick' ? 4 : 3;
      const prog = clamp(1 - en.timer / Math.max(0.05, en.dur), 0, 1);
      en.atkFrame = Math.min(len - 1, Math.floor(prog * len));

      if (!en.hitDealt && en.atkFrame >= impactIdx) {
        const reach = en.atkKind === 'kick' ? 88 : 74;
        if (dist <= reach) {
          en.hitDealt = true;
          const isK = en.atkKind === 'kick';
          const dmg = (en.dmg || 10) + (isK ? 4 : 0);
          h.hp = Math.max(0, h.hp - dmg);
          h.action = 'hit';
          h.timer = isK ? 0.24 : 0.18;
          h.flash = 0.16;
          h.knockVx = ent.dir * (isK ? 210 : 155);
          state.combo = 0;
          state.hitstop = isK ? 0.055 : 0.038;
          state.shake = isK ? 7.5 : 5.0;

          spawnFloat(sm.worldX, -98, `-${dmg}`, '#fca5a5', 1.0);
          if (G.sfx && typeof G.sfx.play === 'function') {
            G.sfx.play('combat.punch_light', { vol: 0.9 });
            G.sfx.play('combat.hurt', { vol: 0.72 });
          } else {
            G.playTone(isK ? 95 : 115, 0.09, 'sawtooth', 0.065);
          }
          syncHud();

          if (h.hp <= 0) {
            finishFight('loss');
            return;
          }
        }
      }
      if (en.timer <= 0) {
        en.state = 'stance';
        en.timer = 0;
        en.atkFrame = 0;
      }
    } else {
      ent.dir = faceHero;
      if (dist > 64) {
        // Chase player briskly along sidewalk
        ent.x = clamp(ent.x + faceHero * 138 * dt, 52, G.SM2D_PANEL_W - 52);
        const wLen = ceMeta && ceMeta.walk ? ceMeta.walk.length : 14;
        en.walkTimer += dt;
        if (en.walkTimer >= 0.058) {
          en.walkTimer = 0;
          en.walkIdx = (en.walkIdx + 1) % Math.max(1, wLen);
        }
        en.state = 'walk';
      } else if (en.cdAtk <= 0) {
        // Start telegraphed windup so player can react/dodge/counter!
        en.telegraph = 0.42;
        en.cdAtk = 1.15 + Math.random() * 0.55;
        en.state = 'stance';
        G.playTone(480, 0.05, 'triangle', 0.04);
      } else {
        en.state = 'stance';
      }
    }
  }

  function isNpcInCombat(npcId) {
    return !!(state.active && state.enemy && state.enemy.id === npcId);
  }

  function isPlayerActing() {
    return state.hero.action !== 'none';
  }

  function getBattleScale() {
    return state.battleScale || 1.0;
  }

  function getCameraTransform(W, H) {
    const zoom = state.camZoom > 1.002 ? state.camZoom : 1.0;
    if (zoom <= 1.002) {
      return { zoom: 1.0, tx: 0, ty: 0 };
    }
    const focusSX = (clamp(state.camFocusX || 640, 0, G.SM2D_PANEL_W) / G.SM2D_PANEL_W) * W;
    const focusSY = H * 0.72;
    let tx = W * 0.5 - focusSX * zoom;
    let ty = H * 0.68 - focusSY * zoom;
    // Clamp cleanly inside diorama bounds so screen edges NEVER show empty space
    const minTx = W - W * zoom;
    const minTy = H - H * zoom;
    tx = clamp(tx, minTx, 0);
    ty = clamp(ty, minTy, 0);
    return { zoom, tx, ty };
  }

  function worldToScreen(sx, sy, W, H) {
    const cam = getCameraTransform(W, H);
    return {
      x: sx * cam.zoom + cam.tx,
      y: sy * cam.zoom + cam.ty,
      zoom: cam.zoom
    };
  }

  function drawPlayer(ctx, pSX, groundY, scaleFactor, todKey) {
    const h = state.hero;
    const facing = G.streetMap2DState.facing || 1;
    const bScale = getBattleScale();
    const targetH = 98 * scaleFactor * bScale;

    if (h.action === 'punch' || h.action === 'kick') {
      const pack = getActiveHeroPack();
      const arr = h.action === 'kick' ? pack.kick : pack.punch;
      const meta = h.action === 'kick' ? pack.kickMeta : pack.punchMeta;
      const fm = arr && arr[clamp(h.frameIdx, 0, arr.length - 1)];
      const refH = (meta && meta.refH) || (arr && arr[0] && arr[0].h) || 375;
      const im = fm ? getImg(fm.dataUrl) : null;

      if (im && fm) {
        const pxScale = targetH / Math.max(120, refH);
        const dw = im.naturalWidth * pxScale;
        const dh = im.naturalHeight * pxScale;
        const ax = (typeof fm.anchorX === 'number' ? fm.anchorX : im.naturalWidth * 0.5) * pxScale;
        // Clamp landing frames so characters (especially Legenda Owi frames 10-13) NEVER sink below sidewalk!
        const rawBotY = typeof fm.botY === 'number' ? fm.botY : im.naturalHeight;
        const minSafeBotY = im.naturalHeight - (meta && meta.minBotPad ? meta.minBotPad : 0);
        const effBotY = Math.max(rawBotY, minSafeBotY) + ((meta && meta.extraLiftPx) || 0);
        const by = effBotY * pxScale;

        if (typeof G._drawSm2dRealisticCharShadow === 'function') {
          G._drawSm2dRealisticCharShadow(ctx, im, pSX, groundY, dw, dh, facing, 17 * scaleFactor * bScale, scaleFactor * bScale, todKey, true);
        }
        ctx.save();
        ctx.translate(pSX, groundY);
        ctx.scale(facing, 1);
        ctx.drawImage(im, -ax, -by, dw, dh);
        ctx.restore();
        return true;
      }

      // Crisp procedural lunge fallback while first attack frame downloads (<50ms)
      const fallback = G.sm2dImages && G.sm2dImages.udinIdle;
      if (fallback) {
        const fw = fallback.width * (targetH / fallback.height);
        const prog = clamp(1 - h.timer / Math.max(0.05, h.dur), 0, 1);
        const lunge = Math.sin(prog * Math.PI);
        if (typeof G._drawSm2dRealisticCharShadow === 'function') {
          G._drawSm2dRealisticCharShadow(ctx, fallback, pSX + facing * lunge * 10 * scaleFactor, groundY, fw, targetH, facing, 16 * scaleFactor * bScale, scaleFactor * bScale, todKey, true);
        }
        ctx.save();
        ctx.translate(pSX + facing * lunge * 10 * scaleFactor, groundY);
        ctx.rotate(facing * (h.action === 'kick' ? -0.18 : 0.16) * lunge);
        ctx.scale(facing, 1);
        ctx.drawImage(fallback, -fw * 0.5, -targetH, fw, targetH);
        ctx.restore();
        return true;
      }
    }

    if (h.action === 'hit') {
      const idleIm = G.sm2dImages && G.sm2dImages.udinIdle;
      if (idleIm) {
        const fw = idleIm.width * (targetH / idleIm.height);
        const rec = clamp(h.timer / 0.22, 0, 1);
        if (typeof G._drawSm2dRealisticCharShadow === 'function') {
          G._drawSm2dRealisticCharShadow(ctx, idleIm, pSX, groundY, fw, targetH, facing, 15 * scaleFactor * bScale, scaleFactor * bScale, todKey, false);
        }
        ctx.save();
        ctx.translate(pSX - facing * 5 * rec * scaleFactor, groundY);
        ctx.rotate(-facing * 0.14 * rec);
        ctx.scale(facing, 1);
        ctx.drawImage(idleIm, -fw * 0.5, -targetH, fw, targetH);
        if (h.flash > 0.04) drawTintedSprite(ctx, idleIm, -fw * 0.5, -targetH, fw, targetH, '#fca5a5', Math.min(0.62, h.flash * 0.65));
        ctx.restore();
        return true;
      }
    }

    return false;
  }

  let _tintCanvas = null;
  let _tintCtx = null;
  function drawTintedSprite(ctx, im, x, y, w, h, color, alpha) {
    if (!im || !alpha || alpha <= 0.01) return;
    const cw = Math.max(2, Math.min(320, Math.round(im.naturalWidth || im.width || w)));
    const ch = Math.max(2, Math.min(320, Math.round(im.naturalHeight || im.height || h)));
    if (!_tintCanvas) {
      _tintCanvas = document.createElement('canvas');
      _tintCtx = _tintCanvas.getContext('2d');
    }
    if (!_tintCtx) return;
    if (_tintCanvas.width !== cw) _tintCanvas.width = cw;
    if (_tintCanvas.height !== ch) _tintCanvas.height = ch;
    _tintCtx.globalCompositeOperation = 'source-over';
    _tintCtx.clearRect(0, 0, cw, ch);
    _tintCtx.drawImage(im, 0, 0, cw, ch);
    _tintCtx.globalCompositeOperation = 'source-in';
    _tintCtx.fillStyle = color;
    _tintCtx.fillRect(0, 0, cw, ch);
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.drawImage(_tintCanvas, x, y, w, h);
    ctx.restore();
  }

  function drawEnemy(ctx, W, groundY, scaleFactor, todKey) {
    if (!state.active || !state.enemy || !state.enemy.entity) return;
    const en = state.enemy;
    const ent = en.entity;
    const eSX = (ent.x / G.SM2D_PANEL_W) * W;
    const bScale = getBattleScale();
    const targetH = Math.max(94, en.hBase || 94) * scaleFactor * bScale;
    const facing = ent.dir || -1;

    const ek = ENEMY_ASSET_KEYS[en.id];
    const ceMeta = ek && STREET_BRAWL_ASSETS[ek];
    let fm = null;
    let im = null;
    let refH = 368;

    if (ceMeta && ceMeta.idle && ceMeta.idle.length) {
      refH = Math.round((ceMeta.idle[0].h || 355) / 0.96);
      let arr = ceMeta.idle;
      let idx = Math.floor(state.time * 3.5) % ceMeta.idle.length;
      if (en.state === 'walk' && ceMeta.walk && ceMeta.walk.length) {
        arr = ceMeta.walk;
        idx = en.walkIdx % ceMeta.walk.length;
      } else if (en.state === 'attack') {
        arr = en.atkKind === 'kick' ? ceMeta.kick : ceMeta.punch;
        idx = clamp(en.atkFrame, 0, arr.length - 1);
      } else if (en.state === 'recoil' || en.state === 'ko') {
        idx = 0;
      }
      fm = arr[idx] || ceMeta.idle[0];
      im = getImg(fm.dataUrl) || getImg(ceMeta.idle[0].dataUrl);
    }

    // Fallback to outdoor idle sprite while first brawl frame streams
    if (!im) {
      const idleKey = en.id === 'warga' ? 'npcWargaIdle' : (en.id === 'karyawan' ? 'npcKaryawanIdle' : 'npcPemulungIdle');
      im = G.sm2dImages && G.sm2dImages[idleKey];
      if (!im) return;
      fm = { anchorX: im.width * 0.5, botY: im.height, h: im.height };
      refH = im.height;
    }

    const pxScale = targetH / Math.max(100, refH);
    const dw = (im.naturalWidth || im.width) * pxScale;
    const dh = (im.naturalHeight || im.height) * pxScale;
    const ax = (typeof fm.anchorX === 'number' ? fm.anchorX : (im.naturalWidth || im.width) * 0.5) * pxScale;
    const by = (typeof fm.botY === 'number' ? fm.botY : (im.naturalHeight || im.height)) * pxScale;

    let rot = 0;
    let liftY = 0;
    if (en.state === 'recoil') {
      rot = -facing * 0.16 * clamp(en.timer / 0.24, 0, 1);
    } else if (en.state === 'ko') {
      rot = -facing * 1.46;
      liftY = -4 * scaleFactor;
    } else if (en.telegraph > 0) {
      rot = -facing * 0.10 * clamp(1 - en.telegraph / 0.42, 0, 1);
    }

    if (en.state !== 'ko' && typeof G._drawSm2dRealisticCharShadow === 'function') {
      G._drawSm2dRealisticCharShadow(ctx, im, eSX, groundY, dw, dh, facing, 15.5 * scaleFactor * bScale, scaleFactor * bScale, todKey, en.state === 'walk' || en.state === 'attack');
    }

    ctx.save();
    ctx.translate(eSX, groundY + liftY);
    if (rot) ctx.rotate(rot);
    ctx.scale(facing, 1);
    ctx.drawImage(im, -ax, -by, dw, dh);
    if (en.flash > 0.04) {
      drawTintedSprite(ctx, im, -ax, -by, dw, dh, '#ffffff', Math.min(0.72, en.flash * 0.78));
    } else if (en.telegraph > 0) {
      drawTintedSprite(ctx, im, -ax, -by, dw, dh, '#fbbf24', 0.24);
    }
    ctx.restore();

    // Telegraph amber glint warning above head before enemy strike
    if (en.telegraph > 0 && en.state !== 'ko') {
      const pulse = 0.75 + Math.sin(state.time * 28) * 0.25;
      const gx = eSX + facing * 6 * scaleFactor;
      const gy = groundY - targetH - 22 * scaleFactor;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#fbbf24';
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 12;
      ctx.font = `900 ${Math.round(18 * scaleFactor)}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('!', gx, gy);
      ctx.restore();
    }

    // Crisp compact floating HP bar directly above hostile NPC
    if (en.state !== 'ko') {
      const barW = 54 * scaleFactor;
      const barH = 5.5 * scaleFactor;
      const bx = eSX - barW * 0.5;
      const byTop = groundY - targetH - 13 * scaleFactor;
      const pct = clamp(en.hp / Math.max(1, en.maxHp), 0, 1);

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.beginPath();
      traceRoundRect(ctx, bx - 1.5, byTop - 1.5, barW + 3, barH + 3, 4);
      ctx.fill();

      ctx.fillStyle = pct > 0.4 ? '#ef4444' : '#f97316';
      ctx.beginPath();
      traceRoundRect(ctx, bx, byTop, barW * pct, barH, 3);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawVFX(ctx, W, groundY, scaleFactor) {
    // Floating damage & loot numbers (kinetic slash arcs & spark dots removed for clean photorealistic look)
    for (let i = 0; i < state.floats.length; i++) {
      const fl = state.floats[i];
      const alpha = clamp(fl.life / fl.maxLife, 0, 1);
      const sx = (fl.x / G.SM2D_PANEL_W) * W;
      const sy = groundY + fl.y * scaleFactor;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${Math.round(18 * fl.scale * scaleFactor)}px "Space Mono", "Plus Jakarta Sans", monospace`;
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, sx, sy);
      ctx.restore();
    }
  }

  function getShakeOffset() {
    if (state.shake <= 0.1) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * state.shake * 1.4,
      y: (Math.random() - 0.5) * state.shake * 1.1
    };
  }

  return {
    state,
    preloadHeroAttacks,
    preloadEnemyPack,
    triggerAttack,
    startFight,
    finishFight,
    endFightQuietly,
    tick,
    isNpcInCombat,
    isPlayerActing,
    drawPlayer,
    drawEnemy,
    drawVFX,
    getShakeOffset,
    getBattleScale,
    getCameraTransform,
    worldToScreen,
    syncHud
  };
}
