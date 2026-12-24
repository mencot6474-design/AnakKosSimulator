// ============================================================================
// Module: src/systems/sim-tick-and-wardrobe.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import THREE from '../engine/three-globals.js';
import { runBootPreloader } from '../core/boot-preloader.js';

export function initSimTickAndWardrobe(G) {
  // Register hoisted shared functions on G
  G.tickSimulation = tickSimulation;
  G.initCharacterSkinCache = initCharacterSkinCache;
  G.applyEquippedSkin = applyEquippedSkin;
  G.triggerHandRaise = triggerHandRaise;
  G.openWardrobeModal = openWardrobeModal;
  G.closeWardrobeModal = closeWardrobeModal;

    function tickSimulation(dt) {
      // v20.4: Cleanliness kept at 100 (manual trash/cleanliness loop disabled by scope cut)
      G.sim.cleanliness = 100;
      if (G.plnState.statusTimer > 0) {
        G.plnState.statusTimer = Math.max(0, G.plnState.statusTimer - dt);
        if (G.plnState.statusTimer === 0) {
          G.plnState.statusType = '';
          G.plnState.statusMsg = '';
          G.updatePlnMeter3D(true);
          if (G.plnState.open) G.renderPlnModalUI();
        }
      }
      if (G.plnState.pulseFlash > 0) {
        G.plnState.pulseFlash = Math.max(0, G.plnState.pulseFlash - dt);
        if (G.plnState.pulseFlash === 0) G.plnPulseLedMat.color.setHex(0x450a0a);
      }
      G.updateDiegeticPrompt();
      if (G.sim.paused) return;
      // Pause survival drain & faint triggers during active minigames, QRIS scan, or eating cutscenes
      const _inProtectedActivity = !!(
        (G.kitchenCutscene && G.kitchenCutscene.active)
        || (typeof document !== 'undefined' && document.querySelector('#z5-drag-layer.open, #angkot-mg-root.open, #qris-pay-backdrop.open'))
      );
      if (_inProtectedActivity) return;

      if (G.sim.faintCooldown > 0) G.sim.faintCooldown = Math.max(0, G.sim.faintCooldown - dt);

      // Advance clock: 1 real second = 3 in-game minutes (finite & multi-day safe)
      const _simDt = Math.min(0.05, Math.max(0, Number.isFinite(dt) ? dt : 0.016));
      if (!Number.isFinite(G.sim.minutes)) G.sim.minutes = 8 * 60;
      G.sim.minutes += _simDt * 3.0;
      if (G.sim.minutes >= 24 * 60) {
        const _daysPassed = Math.floor(G.sim.minutes / (24 * 60));
        G.sim.minutes = G.sim.minutes % (24 * 60);
        if (typeof G.onPassiveDayAdvance === 'function') {
          G.onPassiveDayAdvance(_daysPassed);
        } else {
          G.sim.day += _daysPassed;
          G.sim.earnedToday = 0;
          G.sim.spentToday = 0;
          if (typeof G.resetMbgFreeQuota === 'function') G.resetMbgFreeQuota();
        }
      }

      // Drain survival stats gently (scaled by active difficulty)
      const _diff = G.getActiveDifficulty();
      G.sim.hunger = Math.max(0, G.sim.hunger - dt * 0.22 * _diff.decayMult);
      const _healthEnergyMult = G.sim.gastritis ? 1.45 : ((G.sim.vitaminDays || 0) > 0 ? 0.65 : 1.0);
      G.sim.energy = Math.max(0, G.sim.energy - dt * (G.charCtrl.isMoving ? 0.24 : 0.08) * _diff.decayMult * _healthEnergyMult);

      // Kasbon overdue spam penagihan check
      if (G.sim.kasbon && G.sim.kasbon.active && G.sim.day > G.sim.kasbon.dueDay) {
        G.sim.kasbon.overdueDays = G.sim.day - G.sim.kasbon.dueDay;
        G.sim.kasbon.spamTimer += dt;
        if (G.sim.kasbon.spamTimer >= 14.0) {
          G.sim.kasbon.spamTimer = 0;
          G.triggerKasbonSpam();
        }
      }

      // One-time low-status warning toasts (no spam)
      if (!G.sim.lowStatusWarned) G.sim.lowStatusWarned = { energy: false, hunger: false };
      if (G.sim.energy <= 15 && G.sim.energy > 0 && !G.sim.lowStatusWarned.energy) {
        G.sim.lowStatusWarned.energy = true;
        G.showToast('Energi hampir habis! Jalan melambat — segera tidur atau minum kopi.');
      } else if (G.sim.energy > 25 && G.sim.lowStatusWarned.energy) {
        G.sim.lowStatusWarned.energy = false;
      }
      if (G.sim.hunger <= 10 && G.sim.hunger > 0 && !G.sim.lowStatusWarned.hunger) {
        G.sim.lowStatusWarned.hunger = true;
        G.showToast('Perut keroncongan! Jalan melambat — segera makan di dapur.');
      } else if (G.sim.hunger > 20 && G.sim.lowStatusWarned.hunger) {
        G.sim.lowStatusWarned.hunger = false;
      }

      // Collapse / faint consequence at 0% energy or hunger
      if (!G.sim.isFainting && G.sim.faintCooldown <= 0 && (G.sim.energy <= 0 || G.sim.hunger <= 0)) {
        const faintReason = (G.sim.energy <= 0 && G.sim.hunger <= 0) ? 'both' : (G.sim.hunger <= 0 ? 'hunger' : 'energy');
        G.triggerFaint(faintReason);
        return;
      }
      const _burnoutDrain = G.sim.burnout ? 0.14 : 0;
      G.sim.mood = THREE.MathUtils.clamp(
        G.sim.mood + dt * ((G.sim.acOn ? 0.12 : -0.07) - _burnoutDrain) - (G.sim.hunger < 15 ? dt * 0.28 : 0),
        0, 100
      );
      const pcModalEl = document.getElementById('modal-pc');
      const pcRunning = !!(pcModalEl && pcModalEl.classList.contains('open'));
      const _hwExtraKwh = (pcRunning && typeof G.getHardwareStats === 'function') ? G.getHardwareStats().extraKwhPerSec : 0;
      const kwhRate = ((G.state.lampsOn ? 0.015 : 0.004) + (G.sim.acOn ? 0.025 : 0) + (pcRunning ? (0.018 + _hwExtraKwh) : 0)) * _diff.kwhMult;
      G.sim.kwh = Math.max(0, G.sim.kwh - dt * kwhRate);
      if (G.sim.kwh <= 0 && pcRunning && typeof G.closePcModal === 'function') {
        G.closePcModal();
        G.showToast('Token listrik 0 kWh! PC mati mendadak — beli token di HP [3]!');
      }
      if (G.sim.kwh <= 0) {
        const prevFresh = G.sim.fridgeFreshness;
        G.sim.fridgeFreshness = Math.max(0, G.sim.fridgeFreshness - dt * 1.4);
        if (prevFresh > 0 && G.sim.fridgeFreshness <= 0) {
          const SHELF_STABLE = new Set(['beras', 'minyak', 'mie', 'kopi', 'air', 'mm_teh_botol', 'mm_kopi_kaleng', 'pasar_bumbu']);
          let spoiledAny = (G.sim.susu > 0 || G.sim.telur > 0 || G.sim.snack > 0 || G.sim.baksoBungkus > 0);
          G.sim.susu = 0; G.sim.telur = 0; G.sim.snack = 0; G.sim.baksoBungkus = 0;
          if (G.sim.fridgeItems && typeof G.sim.fridgeItems === 'object') {
            Object.keys(G.sim.fridgeItems).forEach((k) => {
              if (!SHELF_STABLE.has(k) && G.sim.fridgeItems[k] > 0) {
                delete G.sim.fridgeItems[k];
                spoiledAny = true;
              }
            });
            try { window.localStorage.setItem('anak_kos_fridge_items_v1', JSON.stringify(G.sim.fridgeItems)); } catch (_) {}
          }
          if (spoiledAny) {
            if (typeof G.syncFridgeUI === 'function') G.syncFridgeUI();
            G.showToast('Listrik mati terlalu lama! Bahan segar & makanan di kulkas basi!');
          }
        }
      } else if (G.sim.fridgeFreshness < 100) {
        G.sim.fridgeFreshness = Math.min(100, G.sim.fridgeFreshness + dt * 4.0);
      }

      // Iconic Indonesian PLN critical "tit-tit-tit" alarm (<= 2.0 kWh) + live red pulse LED
      if (G.sim.alarmMuteTimer > 0) G.sim.alarmMuteTimer = Math.max(0, G.sim.alarmMuteTimer - dt);
      if (G.sim.kwh > 0 && G.sim.kwh <= 2.0) {
        if (!G.sim.kwhLowWarned) {
          G.sim.kwhLowWarned = true;
          G.showToast('Token listrik KRITIS (<= 2.0 kWh)! Meteran bunyi tit-tit-tit — segera beli token di HP [3]!');
        }
        G.sim.beepTimer += dt;
        const interval = G.sim.kwh <= 0.8 ? 1.75 : 2.85;
        if (G.sim.beepTimer >= interval) {
          G.sim.beepTimer = 0;
          G.plnPulseLedMat.color.setHex(0xef4444);
          G.plnState.pulseFlash = 0.24;
          G.playPlnCriticalBeep();
        }
      } else if (G.sim.kwh > 2.5 && G.sim.kwhLowWarned) {
        G.sim.kwhLowWarned = false;
      } else if (G.sim.kwh > 0) {
        G.sim.beepTimer += dt;
        const pulseEvery = G.sim.acOn ? 1.6 : 3.2;
        if (G.sim.beepTimer >= pulseEvery) {
          G.sim.beepTimer = 0;
          G.plnPulseLedMat.color.setHex(0xef4444);
          G.plnState.pulseFlash = 0.12;
        }
      }

      G.simAccum += dt;
      if (G.simAccum >= 0.4) {
        G.simAccum = 0;
        G.syncLightingWithClock();
        G.updateSimHUD();
      }
    }

    function prewarmInteractiveResources() {
      try {
        // Pre-build & cache fridge item showcase clones so first click is instant
        if (typeof G.FRIDGE_ITEM_META !== 'undefined' && typeof G.getCachedFridgeShowcaseClone === 'function') {
          Object.keys(G.FRIDGE_ITEM_META).forEach((k) => {
            G.getCachedFridgeShowcaseClone(k);
          });
        }
        // Pre-warm PMREM day/golden/night cache cleanly on idle after initial frame
        if (typeof G.getCachedEnvMap === 'function') {
          setTimeout(() => { try { G.getCachedEnvMap('golden'); } catch (e) { console.warn('PMREM golden skipped:', e); } }, 450);
          setTimeout(() => { try { G.getCachedEnvMap('night'); } catch (e) { console.warn('PMREM night skipped:', e); } }, 900);
        }
        // Briefly expose hidden showcase/props for a single compile pass to eliminate first-use shader stall
        const prevShow = G.inspectShowcaseRoot.visible;
        G.inspectShowcaseRoot.visible = true;
        if (typeof G.ensureTexturedStandardMaterials === 'function') {
          G.ensureTexturedStandardMaterials(G.scene);
        }
        G.renderer.compile(G.scene, G.camera);
        G.inspectShowcaseRoot.visible = prevShow;
      } catch (err) {
        console.warn('Prewarm skipped:', err);
      }
    }


    // =========================================================================
    // BANG UDIN 10-SKIN 3D OUTFIT & WARDROBE SYSTEM (Bone-Parented Voxel Parts)
    // =========================================================================
    const WARDROBE_STORAGE_KEY = 'anak_kos_bang_udin_skins_v1';

    const BANG_UDIN_SKINS = [
      {
        id: 'default',
        name: 'Klasik Bang Udin',
        desc: 'Kaos polos asli, celana pendek & sandal jepit.',
        price: 0,
        style: 'tee',
        accent: '#a8966e',
        swatches: ['#c8b890', '#485b6d', '#343f42', '#261c18'],
        palette: null
      },
      {
        id: 'kaos_santai',
        name: 'Kaos Santai & Topi',
        desc: 'Kaos sage, topi baseball & tas selempang.',
        price: 25000,
        style: 'casual_cap',
        accent: '#5a6e52',
        swatches: ['#7c9678', '#cfc2a6', '#6b4a35', '#261c18'],
        palette: { shirt: '#7c9678', pants: '#cfc2a6', shoes: '#6b4a35', watch: '#2f2924', hair: '#261c18', roughness: 0.9 }
      },
      {
        id: 'kemeja_kampus',
        name: 'Kemeja Kampus',
        desc: 'Berkerah, lanyard ID, kacamata & ransel.',
        price: 45000,
        style: 'shirt',
        accent: '#eef4fa',
        swatches: ['#8fb3d4', '#2c3d59', '#4a3224', '#231915'],
        palette: { shirt: '#8fb3d4', pants: '#2c3d59', shoes: '#4a3224', watch: '#1e1a17', hair: '#231915', roughness: 0.85 }
      },
      {
        id: 'jaket_ojol',
        name: 'Jaket Ojol Malam',
        desc: 'Bomber reflektif, helm visor & sarung tangan.',
        price: 65000,
        style: 'ojol',
        accent: '#a3e635',
        swatches: ['#1d8f56', '#2a2d30', '#1c1d1f', '#221815'],
        palette: { shirt: '#1d8f56', pants: '#2a2d30', shoes: '#1c1d1f', watch: '#16a34a', hair: '#221815', roughness: 0.78 }
      },
      {
        id: 'hoodie_marun',
        name: 'Hoodie Marun Senja',
        desc: 'Tudung belakang, kantong kanguru & headset.',
        price: 85000,
        style: 'hoodie',
        accent: '#f0e2d6',
        swatches: ['#8c303a', '#3b3c40', '#d6d1c9', '#241a16'],
        palette: { shirt: '#8c303a', pants: '#3b3c40', shoes: '#d6d1c9', watch: '#26201c', hair: '#241a16', roughness: 0.92 }
      },
      {
        id: 'street_terra',
        name: 'Streetwear Terracotta',
        desc: 'Rompi utility kantong, beanie & chunky sneakers.',
        price: 110000,
        style: 'street',
        accent: '#e5d4be',
        swatches: ['#b8603c', '#23201e', '#cfc4b0', '#2b201a'],
        palette: { shirt: '#e6dfd3', pants: '#23201e', shoes: '#cfc4b0', watch: '#b8603c', hair: '#2b201a', roughness: 0.86 }
      },
      {
        id: 'koki_barista',
        name: 'Koki & Barista Kos',
        desc: 'Celemek panjang, saku pulpen & topi barista.',
        price: 130000,
        style: 'barista',
        accent: '#f5efe6',
        swatches: ['#3d3028', '#2c2623', '#3b2416', '#241a14'],
        palette: { shirt: '#f0e8dc', pants: '#2c2623', shoes: '#3b2416', watch: '#6e472b', hair: '#241a14', roughness: 0.86 }
      },
      {
        id: 'batik_emas',
        name: 'Batik Kondangan',
        desc: 'Kerah sanghai, kancing emas, peci & pantofel.',
        price: 150000,
        style: 'batik',
        accent: '#e5c16c',
        swatches: ['#a67838', '#1f1d1a', '#3b2416', '#1e1612'],
        palette: { shirt: '#a67838', pants: '#1f1d1a', shoes: '#3b2416', watch: '#c9a24b', hair: '#1e1612', roughness: 0.72 }
      },
      {
        id: 'varsity_biru',
        name: 'Retro Varsity',
        desc: 'Lengan krem kontras, patch huruf & snapback.',
        price: 195000,
        style: 'varsity',
        accent: '#ebe3d4',
        swatches: ['#2e5b9e', '#c9b898', '#9e322f', '#251a14'],
        palette: { shirt: '#2e5b9e', pants: '#c9b898', shoes: '#9e322f', watch: '#e2d9c8', hair: '#251a14', roughness: 0.8 }
      },
      {
        id: 'sultan_kosan',
        name: 'Sultan Kosan',
        desc: 'Blazer lapel, dasi kupu emas, mahkota & jubah.',
        price: 300000,
        style: 'sultan',
        accent: '#d4a63a',
        swatches: ['#1d2028', '#1a1816', '#b88d3a', '#241b14'],
        palette: { shirt: '#1d2028', pants: '#1a1816', shoes: '#241c14', watch: '#e0b84c', hair: '#241b14', roughness: 0.62 }
      }
    ];

    const wardrobeState = {
      open: false,
      openTimer: null,
      owned: ['default'],
      equipped: 'default',
      meshCache: [],
      boneMap: {},
      activeAttachments: [] // Array<{ group, bone, geometries, materials }>
    }; G.wardrobeState = wardrobeState;

    function buildOutfitBannerSVG(skin) {
      const shirt = skin.swatches[0];
      const pants = skin.swatches[1];
      const shoes = skin.swatches[2];
      const acc = skin.accent || '#d8cbb8';
      const watch = (skin.palette && skin.palette.watch) ? skin.palette.watch : '#2b241d';

      let headAcc = '';
      let backAcc = '';
      let sleeveLeft = shirt;
      let sleeveRight = shirt;
      let torsoExtra = '';
      let pantsExtra = '';
      let shoeExtra = '';

      if (skin.style === 'casual_cap') {
        headAcc = `
          <rect x="78" y="8" width="24" height="9" rx="4.5" fill="#4f664b" stroke="#2b241d" stroke-opacity="0.26" stroke-width="1"/>
          <rect x="94" y="13" width="16" height="4" rx="1.8" fill="#3a4c37" stroke="#2b241d" stroke-opacity="0.24" stroke-width="0.9"/>
        `;
        torsoExtra = `
          <path d="M82,22 Q90,29 98,22" fill="none" stroke="#2b241d" stroke-opacity="0.24" stroke-width="1.5"/>
          <line x1="77" y1="22" x2="103" y2="54" stroke="#3c3128" stroke-width="3.2" stroke-linecap="round"/>
          <rect x="97" y="49" width="11" height="9" rx="2" fill="#4b3c30" stroke="#2b241d" stroke-opacity="0.3" stroke-width="0.9"/>
        `;
      } else if (skin.style === 'shirt') {
        headAcc = `
          <rect x="79" y="10" width="9" height="6" rx="1.5" fill="#d9eefc" fill-opacity="0.45" stroke="#2b241d" stroke-width="1.3"/>
          <rect x="92" y="10" width="9" height="6" rx="1.5" fill="#d9eefc" fill-opacity="0.45" stroke="#2b241d" stroke-width="1.3"/>
          <line x1="88" y1="13" x2="92" y2="13" stroke="#2b241d" stroke-width="1.2"/>
        `;
        backAcc = `
          <rect x="64" y="25" width="12" height="27" rx="3" fill="#364459" stroke="#2b241d" stroke-opacity="0.3" stroke-width="0.9"/>
          <rect x="104" y="25" width="12" height="27" rx="3" fill="#364459" stroke="#2b241d" stroke-opacity="0.3" stroke-width="0.9"/>
        `;
        torsoExtra = `
          <polygon points="80,22 90,32 100,22" fill="${acc}" stroke="#2b241d" stroke-opacity="0.24" stroke-width="1"/>
          <line x1="90" y1="32" x2="90" y2="55" stroke="#2b241d" stroke-opacity="0.25" stroke-width="1.2"/>
          <path d="M84,23 L90,41 L96,23" fill="none" stroke="#1e40af" stroke-width="1.5"/>
          <rect x="86" y="40" width="8" height="10" rx="1.2" fill="#ffffff" stroke="#1e3a8a" stroke-width="0.9"/>
          <rect x="87.5" y="42" width="5" height="3.2" fill="#93c5fd"/>
        `;
      } else if (skin.style === 'ojol') {
        headAcc = `
          <path d="M75,18 Q75,5 90,5 Q105,5 105,18 Z" fill="#1b7f4d" stroke="#16211c" stroke-width="1.1"/>
          <rect x="78" y="12" width="24" height="5.5" rx="2" fill="#1e293b" stroke="#0f172a" stroke-width="0.9"/>
          <rect x="88" y="5.5" width="4" height="6.5" rx="1" fill="#ecfdf5"/>
        `;
        torsoExtra = `
          <rect x="81" y="18.5" width="18" height="5" rx="1.5" fill="#15211c"/>
          <line x1="90" y1="23" x2="90" y2="55" stroke="#111827" stroke-width="2.6"/>
          <rect x="74" y="34" width="32" height="3.5" fill="#a3e635"/>
          <rect x="74" y="45" width="32" height="2.4" fill="#f8fafc" opacity="0.92"/>
        `;
        shoeExtra = `<rect x="57" y="36" width="8" height="7" rx="2" fill="#1f2937"/><rect x="115" y="36" width="8" height="7" rx="2" fill="#1f2937"/>`;
      } else if (skin.style === 'hoodie') {
        headAcc = `
          <path d="M79,15 Q79,5 90,5 Q101,5 101,15" fill="none" stroke="#24272c" stroke-width="2.3" stroke-linecap="round"/>
          <rect x="75" y="11" width="5.5" height="9" rx="2.5" fill="#2b2e33" stroke="#d97757" stroke-width="0.9"/>
          <rect x="99.5" y="11" width="5.5" height="9" rx="2.5" fill="#2b2e33" stroke="#d97757" stroke-width="0.9"/>
        `;
        backAcc = `
          <path d="M76,22 Q90,12 104,22 Z" fill="#6f222b" stroke="#2b241d" stroke-opacity="0.28" stroke-width="1"/>
        `;
        torsoExtra = `
          <path d="M80,22 Q90,30 100,22" fill="none" stroke="${acc}" stroke-width="2.1" stroke-linecap="round"/>
          <line x1="85" y1="25" x2="85" y2="38" stroke="${acc}" stroke-width="1.6" stroke-linecap="round"/>
          <line x1="95" y1="25" x2="95" y2="38" stroke="${acc}" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M77,44 L103,44 L101,54 L79,54 Z" fill="#6c212a" stroke="#2b241d" stroke-opacity="0.22" stroke-width="0.9"/>
        `;
      } else if (skin.style === 'street') {
        sleeveLeft = '#e6dfd3';
        sleeveRight = '#e6dfd3';
        headAcc = `
          <path d="M77,17 Q77,5 90,5 Q103,5 103,17 Z" fill="#a85032" stroke="#2b241d" stroke-opacity="0.26" stroke-width="1"/>
          <rect x="76" y="13" width="28" height="4.5" rx="2" fill="#8f4127"/>
        `;
        torsoExtra = `
          <rect x="74" y="22" width="13" height="33" fill="${shirt}" stroke="#2b241d" stroke-opacity="0.25" stroke-width="0.9"/>
          <rect x="93" y="22" width="13" height="33" fill="${shirt}" stroke="#2b241d" stroke-opacity="0.25" stroke-width="0.9"/>
          <rect x="87" y="22" width="6" height="33" fill="#e6dfd3"/>
          <rect x="76" y="29" width="9" height="6" rx="1" fill="#9a4a2d"/>
          <rect x="95" y="29" width="9" height="6" rx="1" fill="#9a4a2d"/>
          <rect x="76" y="42" width="9" height="8" rx="1" fill="#9a4a2d"/>
          <rect x="95" y="42" width="9" height="8" rx="1" fill="#9a4a2d"/>
          <rect x="86" y="38" width="8" height="3" rx="0.8" fill="#23201e"/>
        `;
        shoeExtra = `
          <rect x="70" y="83" width="17" height="4" rx="1.5" fill="#f7f4ee" stroke="#2b241d" stroke-opacity="0.25" stroke-width="0.7"/>
          <rect x="93" y="83" width="17" height="4" rx="1.5" fill="#f7f4ee" stroke="#2b241d" stroke-opacity="0.25" stroke-width="0.7"/>
        `;
      } else if (skin.style === 'barista') {
        sleeveLeft = '#f0e8dc';
        sleeveRight = '#f0e8dc';
        headAcc = `
          <rect x="77" y="4" width="26" height="10" rx="2" fill="#fbf7ef" stroke="#2b241d" stroke-opacity="0.28" stroke-width="1"/>
          <rect x="76" y="12" width="28" height="5" rx="1.5" fill="#3d3028"/>
        `;
        torsoExtra = `
          <rect x="74" y="22" width="32" height="33" fill="#f0e8dc" stroke="#2b241d" stroke-opacity="0.18" stroke-width="0.9"/>
          <line x1="82" y1="22" x2="82" y2="30" stroke="#6e472b" stroke-width="2.2"/>
          <line x1="98" y1="22" x2="98" y2="30" stroke="#6e472b" stroke-width="2.2"/>
          <rect x="77" y="29" width="26" height="26" rx="1.5" fill="#3d3028" stroke="#2b241d" stroke-opacity="0.3" stroke-width="0.9"/>
          <rect x="92" y="34" width="8" height="7" rx="1" fill="#2c221b"/>
          <rect x="94" y="30" width="2" height="6" fill="#d97706"/>
          <rect x="97" y="31" width="1.8" height="5" fill="#f5efe6"/>
        `;
        pantsExtra = `<rect x="78" y="55" width="24" height="15" rx="1.5" fill="#3d3028" stroke="#2b241d" stroke-opacity="0.25" stroke-width="0.9"/>`;
      } else if (skin.style === 'batik') {
        headAcc = `
          <rect x="77" y="7" width="26" height="10" rx="2" fill="#181615" stroke="#000" stroke-opacity="0.35" stroke-width="1"/>
          <line x1="77" y1="15" x2="103" y2="15" stroke="${acc}" stroke-width="1.3"/>
        `;
        torsoExtra = `
          <rect x="82" y="19.5" width="16" height="4.5" rx="1.2" fill="#825b27"/>
          <line x1="90" y1="24" x2="90" y2="55" stroke="#4a3113" stroke-width="1.4"/>
          <circle cx="90" cy="29" r="1.4" fill="${acc}"/>
          <circle cx="90" cy="36" r="1.4" fill="${acc}"/>
          <circle cx="90" cy="43" r="1.4" fill="${acc}"/>
          <path d="M75,30 L82,26 L88,30 L94,26 L100,30 L105,26" fill="none" stroke="${acc}" stroke-width="1.6"/>
          <path d="M75,49 L82,45 L88,49 L94,45 L100,49 L105,45" fill="none" stroke="${acc}" stroke-width="1.6"/>
        `;
      } else if (skin.style === 'varsity') {
        sleeveLeft = acc;
        sleeveRight = acc;
        headAcc = `
          <rect x="78" y="8" width="24" height="9" rx="3.5" fill="#23487f" stroke="#2b241d" stroke-opacity="0.25" stroke-width="1"/>
          <rect x="93" y="14" width="17" height="3.2" rx="1" fill="#9e322f"/>
          <rect x="86" y="10" width="5" height="4" rx="0.8" fill="${acc}"/>
        `;
        torsoExtra = `
          <rect x="76" y="51" width="28" height="4.5" rx="1" fill="${acc}"/>
          <path d="M81,22 L90,26 L99,22" fill="none" stroke="${acc}" stroke-width="2.4"/>
          <line x1="90" y1="26" x2="90" y2="51" stroke="${acc}" stroke-width="1.6"/>
          <rect x="94" y="29" width="9" height="10" rx="1.2" fill="${acc}"/>
          <text x="98.5" y="37" text-anchor="middle" font-size="8" font-weight="900" fill="#2e5b9e">U</text>
        `;
      } else if (skin.style === 'sultan') {
        headAcc = `
          <polygon points="79,13 80,5 85,9 90,3 95,9 100,5 101,13" fill="#e0b84c" stroke="#8a6518" stroke-width="0.9" stroke-linejoin="round"/>
          <circle cx="90" cy="9.5" r="1.4" fill="#dc2626"/>
          <rect x="79" y="14.5" width="9" height="4" rx="1" fill="#111114"/>
          <rect x="92" y="14.5" width="9" height="4" rx="1" fill="#111114"/>
          <line x1="88" y1="16" x2="92" y2="16" stroke="#d4a63a" stroke-width="1.2"/>
        `;
        backAcc = `
          <path d="M72,22 L61,69 L119,69 L108,22 Z" fill="#7f1d1d" stroke="#d4a63a" stroke-width="1.5"/>
        `;
        torsoExtra = `
          <polygon points="82,22 90,39 98,22" fill="#fbf7ef"/>
          <polygon points="85,25 90,27 85,29" fill="${acc}"/>
          <polygon points="95,25 90,27 95,29" fill="${acc}"/>
          <polygon points="75,22 83,22 89,40 77,36" fill="#16181f" stroke="${acc}" stroke-width="0.7"/>
          <polygon points="105,22 97,22 91,40 103,36" fill="#16181f" stroke="${acc}" stroke-width="0.7"/>
          <rect x="74" y="52" width="32" height="3.8" rx="1" fill="${acc}"/>
          <circle cx="99" cy="36" r="2.2" fill="${acc}"/>
        `;
        pantsExtra = `<rect x="85" y="56.5" width="10" height="4" rx="1" fill="${acc}"/>`;
      } else {
        torsoExtra = `<path d="M82,22 Q90,29 98,22" fill="none" stroke="#2b241d" stroke-opacity="0.22" stroke-width="1.6"/>`;
      }

      return `
        <svg viewBox="0 0 180 96" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${skin.name}">
          <rect width="180" height="96" fill="#ebe3d4"/>
          <circle cx="32" cy="24" r="26" fill="#e1d6c2" opacity="0.7"/>
          <circle cx="152" cy="76" r="28" fill="#e1d6c2" opacity="0.65"/>
          <line x1="46" y1="88" x2="134" y2="88" stroke="#c9bba4" stroke-width="2" stroke-linecap="round"/>
          ${backAcc}
          <!-- Head accessory preview -->
          ${headAcc}
          <!-- Sleeves -->
          <path d="M74,23 L59,34 L65,42 L75,35 Z" fill="${sleeveLeft}" stroke="#2b241d" stroke-opacity="0.22" stroke-width="1" stroke-linejoin="round"/>
          <path d="M106,23 L121,34 L115,42 L105,35 Z" fill="${sleeveRight}" stroke="#2b241d" stroke-opacity="0.22" stroke-width="1" stroke-linejoin="round"/>
          <!-- Torso -->
          <path d="M74,22 L106,22 L107,55 L73,55 Z" fill="${shirt}" stroke="#2b241d" stroke-opacity="0.22" stroke-width="1" stroke-linejoin="round"/>
          ${torsoExtra}
          <!-- Pants / Shorts -->
          <path d="M75,57 L105,57 L106,77 L93,77 L90,67 L87,77 L74,77 Z" fill="${pants}" stroke="#2b241d" stroke-opacity="0.22" stroke-width="1" stroke-linejoin="round"/>
          <rect x="75" y="57" width="30" height="3.2" fill="#2b241d" fill-opacity="0.16"/>
          ${pantsExtra}
          <!-- Shoes -->
          <rect x="72" y="79" width="14" height="6.5" rx="3" fill="${shoes}" stroke="#2b241d" stroke-opacity="0.24" stroke-width="0.9"/>
          <rect x="94" y="79" width="14" height="6.5" rx="3" fill="${shoes}" stroke="#2b241d" stroke-opacity="0.24" stroke-width="0.9"/>
          ${shoeExtra}
          <!-- Watch badge -->
          <circle cx="148" cy="22" r="6.5" fill="#fbf7ef" stroke="#c9bba4" stroke-width="1"/>
          <rect x="145.5" y="19.5" width="5" height="5" rx="1.4" fill="${watch}"/>
        </svg>
      `;
    }

    function formatRpSkin(n) {
      if (!n || n <= 0) return 'GRATIS';
      return 'Rp ' + Math.round(n).toLocaleString('id-ID');
    }

    function loadWardrobeSave() {
      try {
        const raw = localStorage.getItem(WARDROBE_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.owned)) {
          const validIds = new Set(BANG_UDIN_SKINS.map(s => s.id));
          const cleaned = parsed.owned.filter(id => validIds.has(id));
          if (!cleaned.includes('default')) cleaned.unshift('default');
          wardrobeState.owned = Array.from(new Set(cleaned));
        }
        if (parsed && typeof parsed.equipped === 'string' && wardrobeState.owned.includes(parsed.equipped)) {
          wardrobeState.equipped = parsed.equipped;
        }
      } catch (err) {
        console.warn('[Wardrobe] Gagal baca localStorage:', err);
      }
    }

    function saveWardrobeState() {
      try {
        localStorage.setItem(WARDROBE_STORAGE_KEY, JSON.stringify({
          owned: wardrobeState.owned,
          equipped: wardrobeState.equipped
        }));
      } catch (err) {
        console.warn('[Wardrobe] Gagal simpan localStorage:', err);
      }
    }

    function hexToLinearRGB(hex) {
      const c = new THREE.Color(hex);
      return [c.r, c.g, c.b];
    }

    function disposeOutfitAttachments() {
      if (!wardrobeState.activeAttachments || !wardrobeState.activeAttachments.length) return;
      wardrobeState.activeAttachments.forEach((rec) => {
        if (rec.group && rec.bone) {
          rec.bone.remove(rec.group);
        }
        if (rec.geometries) rec.geometries.forEach(g => g.dispose());
        if (rec.materials) rec.materials.forEach(m => m.dispose());
      });
      wardrobeState.activeAttachments = [];
    }

    /**
     * Builds bone-parented 3D voxel outfit attachments tailored strictly to
     * Bang-Udin.glb's measured bone-local bounding boxes (+Z forward, -Z back, +Y up):
     *   Hips:     X[-0.500,+0.500]  Y[-0.131,+0.189]  Z[-0.320,+0.320]
     *   Spine:    X[-0.522,+0.522]  Y[+0.105,+1.476]  Z[-0.342,+0.382]  (neck Y=1.35..1.476)
     *   Head:     X[-0.785,+0.785]  Y[+0.010,+1.573]  Z[-0.640,+0.705]  (eyes Y=0.50..0.94, Z+0.633)
     *   ArmR/L:   X[-0.192,+0.192]  Y[-0.604,+0.105]  Z[-0.243,+0.243]
     *   Forearm:  X[-0.175,+0.175]  Y[-0.470,+0.070]  Z[-0.200,+0.200]
     *   HandR/L:  X[-0.196,+0.196]  Y[-0.256,+0.082]  Z[-0.182,+0.266]
     *   ThighR/L: X[-0.256,+0.256]  Y[-0.718,+0.077]  Z[-0.303,+0.325]
     *   FootR/L:  X[-0.238,+0.238]  Y[-0.180,+0.081]  Z[-0.294,+0.493]
     * Surface-hugging layers carry >= +0.025 local offset to prevent z-fighting.
     */
    function buildOutfitAttachments(skinId, boneMap) {
      disposeOutfitAttachments();
      if (!skinId || skinId === 'default' || !boneMap) return;

      const geoPool = [];
      const matCache = new Map();
      const groupByBone = new Map();

      function getMat(hex, opts = {}) {
        const rough = opts.roughness !== undefined ? opts.roughness : 0.85;
        const metal = opts.metalness !== undefined ? opts.metalness : 0.0;
        const emis = opts.emissive || 0x000000;
        const emisI = opts.emissiveIntensity || 0;
        const key = `${hex}|${rough}|${metal}|${emis}|${emisI}`;
        if (matCache.has(key)) return matCache.get(key);
        const m = new THREE.MeshStandardMaterial({
          color: hex,
          roughness: rough,
          metalness: metal,
          emissive: emis,
          emissiveIntensity: emisI
        });
        matCache.set(key, m);
        return m;
      }

      function getBoneGroup(boneName) {
        const key = boneName.toLowerCase();
        const bone = boneMap[key];
        if (!bone) return null;
        if (!groupByBone.has(key)) {
          const g = new THREE.Group();
          g.name = `wardrobe_outfit_${skinId}_${key}`;
          g.userData.isWardrobeOutfit = true;
          bone.add(g);
          groupByBone.set(key, { group: g, bone });
        }
        return groupByBone.get(key).group;
      }

      function addBox(boneName, w, h, d, x, y, z, hex, opts = {}) {
        const grp = getBoneGroup(boneName);
        if (!grp) return null;
        const geom = new THREE.BoxGeometry(w, h, d);
        geoPool.push(geom);
        const mesh = new THREE.Mesh(geom, getMat(hex, opts));
        mesh.position.set(x, y, z);
        if (opts.rx) mesh.rotation.x = opts.rx;
        if (opts.ry) mesh.rotation.y = opts.ry;
        if (opts.rz) mesh.rotation.z = opts.rz;
        mesh.castShadow = opts.castShadow !== undefined ? opts.castShadow : (Math.max(w, h, d) >= 0.25);
        mesh.receiveShadow = true;
        mesh.userData.isWardrobePart = true;
        grp.add(mesh);
        return mesh;
      }

      const GOLD = '#d4a63a';
      const GOLD_OPT = { roughness: 0.34, metalness: 0.72 };
      const DARK_METAL = { roughness: 0.36, metalness: 0.65 };
      const REFLECT_OPT = { roughness: 0.3, metalness: 0.25, emissive: 0x84cc16, emissiveIntensity: 0.28 };
      const WHITE_REFLECT = { roughness: 0.28, metalness: 0.2, emissive: 0xe2e8f0, emissiveIntensity: 0.16 };

      if (skinId === 'kaos_santai') {
        // Topi baseball menghadap depan (+Z)
        addBox('head', 1.48, 0.28, 1.38, 0, 1.50, 0.03, '#4f664b');
        addBox('head', 1.34, 0.22, 1.24, 0, 1.71, 0.02, '#5a7355');
        addBox('head', 0.18, 0.08, 0.18, 0, 1.84, 0.02, '#3a4c37');
        addBox('head', 1.46, 0.10, 0.16, 0, 1.40, 0.68, '#3a4c37'); // sweatband
        addBox('head', 1.26, 0.09, 0.62, 0, 1.37, 0.94, '#3a4c37', { rx: 0.10 }); // brim menghadap +Z

        // Tas selempang kecil (strap diagonal di dada/punggung + pouch pinggang kanan)
        addBox('spine', 0.14, 1.28, 0.06, -0.02, 0.76, 0.43, '#3c3128', { rz: 0.56 });
        addBox('spine', 0.14, 1.28, 0.06, 0.02, 0.76, -0.40, '#3c3128', { rz: -0.56 });
        addBox('spine', 0.18, 0.08, 0.86, 0.34, 1.24, 0.02, '#3c3128'); // shoulder strap bridge
        addBox('hips', 0.22, 0.34, 0.42, -0.60, 0.02, 0.06, '#4b3c30'); // side sling pouch
        addBox('hips', 0.25, 0.14, 0.44, -0.61, 0.12, 0.06, '#6b533f'); // flap
        addBox('hips', 0.06, 0.09, 0.09, -0.73, 0.06, 0.06, '#c9a24b', GOLD_OPT); // buckle
      } else if (skinId === 'kemeja_kampus') {
        // Kerah kemeja putih & placket tengah
        addBox('spine', 0.66, 0.14, 0.12, 0, 1.32, 0.34, '#eef4fa');
        addBox('spine', 0.26, 0.16, 0.14, -0.24, 1.30, 0.40, '#eef4fa', { ry: 0.28, rz: -0.28 });
        addBox('spine', 0.26, 0.16, 0.14, 0.24, 1.30, 0.40, '#eef4fa', { ry: -0.28, rz: 0.28 });
        addBox('spine', 0.66, 0.14, 0.12, 0, 1.33, -0.28, '#eef4fa');
        addBox('spine', 0.13, 1.05, 0.05, 0, 0.72, 0.41, '#dfeaf5');
        // Kancing & saku dada
        [1.10, 0.86, 0.62, 0.38].forEach(by => {
          addBox('spine', 0.06, 0.06, 0.04, 0, by, 0.445, '#f8fafc', { castShadow: false });
        });
        addBox('spine', 0.26, 0.22, 0.05, 0.28, 0.96, 0.41, '#799ec2');
        // Lanyard & ID Card mahasiswa
        addBox('spine', 0.05, 0.56, 0.05, -0.14, 1.05, 0.435, '#1e40af', { rz: -0.24, castShadow: false });
        addBox('spine', 0.05, 0.56, 0.05, 0.14, 1.05, 0.435, '#1e40af', { rz: 0.24, castShadow: false });
        addBox('spine', 0.22, 0.30, 0.045, 0, 0.68, 0.455, '#ffffff');
        addBox('spine', 0.16, 0.10, 0.05, 0, 0.75, 0.46, '#3b82f6', { castShadow: false });
        // Kacamata tipis
        addBox('head', 0.44, 0.28, 0.06, -0.32, 0.74, 0.70, '#2b241d', DARK_METAL);
        addBox('head', 0.44, 0.28, 0.06, 0.32, 0.74, 0.70, '#2b241d', DARK_METAL);
        addBox('head', 0.36, 0.20, 0.07, -0.32, 0.74, 0.71, '#cde8ff', { roughness: 0.2, metalness: 0.1, castShadow: false });
        addBox('head', 0.36, 0.20, 0.07, 0.32, 0.74, 0.71, '#cde8ff', { roughness: 0.2, metalness: 0.1, castShadow: false });
        addBox('head', 0.22, 0.05, 0.06, 0, 0.76, 0.71, '#2b241d', { castShadow: false });
        addBox('head', 0.05, 0.06, 0.90, -0.76, 0.76, 0.26, '#2b241d', { castShadow: false });
        addBox('head', 0.05, 0.06, 0.90, 0.76, 0.76, 0.26, '#2b241d', { castShadow: false });
        // Ransel kampus di punggung (-Z)
        addBox('spine', 0.88, 1.02, 0.36, 0, 0.72, -0.56, '#364459');
        addBox('spine', 0.68, 0.44, 0.14, 0, 0.48, -0.76, '#273244');
        addBox('spine', 0.56, 0.06, 0.06, 0, 0.62, -0.84, '#d97757', { castShadow: false });
        addBox('spine', 0.14, 1.12, 0.08, -0.34, 0.72, 0.42, '#2d3748');
        addBox('spine', 0.14, 1.12, 0.08, 0.34, 0.72, 0.42, '#2d3748');
        addBox('spine', 0.14, 0.10, 0.84, -0.34, 1.24, 0.0, '#2d3748');
        addBox('spine', 0.14, 0.10, 0.84, 0.34, 1.24, 0.0, '#2d3748');
      } else if (skinId === 'jaket_ojol') {
        // Jaket bomber berkerah tinggi + body overlay + strip reflektif hijau/putih
        addBox('spine', 1.14, 1.18, 0.82, 0, 0.72, 0.02, '#177546');
        addBox('spine', 1.16, 0.14, 0.84, 0, 0.18, 0.02, '#16201c'); // rib hem bawah
        addBox('spine', 0.68, 0.28, 0.60, 0, 1.38, 0.02, '#16201c'); // kerah tinggi
        addBox('spine', 0.10, 1.18, 0.06, 0, 0.74, 0.45, '#111827'); // resleting depan
        // Strip reflektif depan & belakang
        addBox('spine', 1.16, 0.12, 0.05, 0, 0.86, 0.45, '#a3e635', REFLECT_OPT);
        addBox('spine', 1.16, 0.07, 0.05, 0, 0.50, 0.45, '#f8fafc', WHITE_REFLECT);
        addBox('spine', 1.16, 0.14, 0.05, 0, 0.86, -0.41, '#a3e635', REFLECT_OPT);
        addBox('spine', 1.16, 0.08, 0.05, 0, 0.50, -0.41, '#f8fafc', WHITE_REFLECT);
        // Lengan bomber tebal & strip reflektif
        ['armr', 'arml'].forEach(bn => {
          addBox(bn, 0.46, 0.62, 0.56, 0, -0.26, 0, '#177546');
          addBox(bn, 0.48, 0.10, 0.58, 0, -0.05, 0, '#16201c');
        });
        ['forearmr', 'forearml'].forEach(bn => {
          addBox(bn, 0.42, 0.46, 0.46, 0, -0.20, 0, '#16201c');
          addBox(bn, 0.44, 0.07, 0.48, 0, -0.22, 0, '#a3e635', REFLECT_OPT);
        });
        // Sarung tangan rider
        ['handr', 'handl'].forEach(bn => {
          addBox(bn, 0.42, 0.28, 0.44, 0, -0.08, 0.03, '#1f2937');
        });
        // Helm Ojol + visor gelap + strip putih
        addBox('head', 1.62, 0.88, 1.50, 0, 1.24, 0.02, '#1b8a52');
        addBox('head', 1.66, 0.24, 1.54, 0, 1.00, 0.02, '#16201c');
        addBox('head', 0.24, 0.90, 1.54, 0, 1.26, 0.02, '#ecfdf5'); // center stripe
        addBox('head', 1.52, 0.42, 0.14, 0, 0.86, 0.74, '#111827', { roughness: 0.15, metalness: 0.5 }); // visor
      } else if (skinId === 'hoodie_marun') {
        // Hoodie tebal + tudung belakang leher + kantong kanguru + tali serut putih
        addBox('spine', 1.16, 1.20, 0.84, 0, 0.72, 0.02, '#8c303a');
        addBox('spine', 1.18, 0.16, 0.86, 0, 0.17, 0.02, '#6f222b'); // rib bawah
        // Tudung (hood) bertumpuk di belakang leher
        addBox('spine', 0.86, 0.36, 0.46, 0, 1.38, -0.30, '#6f222b');
        addBox('spine', 0.76, 0.24, 0.34, 0, 1.52, -0.36, '#8c303a');
        // Kantong kanguru depan
        addBox('spine', 0.76, 0.38, 0.14, 0, 0.44, 0.48, '#73232c');
        // Tali serut putih
        addBox('spine', 0.06, 0.44, 0.05, -0.16, 1.04, 0.46, '#f3ebe1', { castShadow: false });
        addBox('spine', 0.06, 0.44, 0.05, 0.16, 1.04, 0.46, '#f3ebe1', { castShadow: false });
        addBox('spine', 0.08, 0.08, 0.07, -0.16, 0.81, 0.46, '#f0e2d6', { castShadow: false });
        addBox('spine', 0.08, 0.08, 0.07, 0.16, 0.81, 0.46, '#f0e2d6', { castShadow: false });
        // Lengan hoodie tebal + manset
        ['armr', 'arml'].forEach(bn => {
          addBox(bn, 0.46, 0.62, 0.56, 0, -0.26, 0, '#8c303a');
        });
        ['forearmr', 'forearml'].forEach(bn => {
          addBox(bn, 0.42, 0.44, 0.46, 0, -0.18, 0, '#8c303a');
          addBox(bn, 0.44, 0.12, 0.48, 0, -0.40, 0, '#6f222b');
        });
        // Headset over-ear di kepala
        addBox('head', 1.62, 0.14, 0.24, 0, 1.64, 0.04, '#24272c');
        addBox('head', 0.14, 0.90, 0.22, -0.84, 1.16, 0.04, '#24272c');
        addBox('head', 0.14, 0.90, 0.22, 0.84, 1.16, 0.04, '#24272c');
        addBox('head', 0.22, 0.50, 0.44, -0.86, 0.68, 0.04, '#2e3136');
        addBox('head', 0.22, 0.50, 0.44, 0.86, 0.68, 0.04, '#2e3136');
        addBox('head', 0.06, 0.30, 0.26, -0.98, 0.68, 0.04, '#d97757', { castShadow: false });
        addBox('head', 0.06, 0.30, 0.26, 0.98, 0.68, 0.04, '#d97757', { castShadow: false });
      } else if (skinId === 'street_terra') {
        // Rompi utility multi-kantong terbuka di atas kaos krem
        addBox('spine', 0.42, 1.14, 0.82, -0.36, 0.72, 0.02, '#b8603c'); // panel kanan
        addBox('spine', 0.42, 1.14, 0.82, 0.36, 0.72, 0.02, '#b8603c'); // panel kiri
        addBox('spine', 0.40, 1.14, 0.12, 0, 0.72, -0.36, '#b8603c'); // panel punggung tengah
        // 4 kantong utility depan + 2 belakang + buckle strap
        addBox('spine', 0.28, 0.24, 0.11, -0.34, 0.90, 0.46, '#96492a');
        addBox('spine', 0.28, 0.24, 0.11, 0.34, 0.90, 0.46, '#96492a');
        addBox('spine', 0.32, 0.30, 0.12, -0.34, 0.44, 0.47, '#96492a');
        addBox('spine', 0.32, 0.30, 0.12, 0.34, 0.44, 0.47, '#96492a');
        addBox('spine', 0.32, 0.10, 0.06, 0, 0.66, 0.44, '#23201e');
        addBox('spine', 0.12, 0.12, 0.08, 0, 0.66, 0.46, '#e5d4be', DARK_METAL);
        // Beanie kupluk terracotta
        addBox('head', 1.54, 0.44, 1.44, 0, 1.54, 0.02, '#b8603c');
        addBox('head', 1.60, 0.22, 1.50, 0, 1.32, 0.02, '#96492a'); // folded rib cuff
        addBox('head', 1.24, 0.16, 1.16, 0, 1.78, -0.02, '#b8603c');
        // Sneakers chunky
        ['footr', 'footl'].forEach(bn => {
          addBox(bn, 0.56, 0.14, 0.90, 0, -0.15, 0.11, '#f4efe6'); // sol chunky putih
          addBox(bn, 0.54, 0.22, 0.84, 0, -0.02, 0.10, '#cfc4b0'); // upper
          addBox(bn, 0.26, 0.12, 0.10, 0, 0.12, -0.28, '#b8603c'); // heel tab
        });
      } else if (skinId === 'koki_barista') {
        // Celemek/apron depan panjang (chest bib + waist tie + lower skirt panel di hips)
        addBox('spine', 0.88, 1.08, 0.10, 0, 0.66, 0.44, '#3d3028');
        // Tali leher apron
        addBox('spine', 0.10, 0.36, 0.08, -0.28, 1.26, 0.38, '#6e472b');
        addBox('spine', 0.10, 0.36, 0.08, 0.28, 1.26, 0.38, '#6e472b');
        addBox('spine', 0.64, 0.10, 0.12, 0, 1.38, -0.28, '#6e472b');
        // Saku pulpen depan + 2 pulpen/termometer
        addBox('spine', 0.36, 0.26, 0.08, 0.20, 0.72, 0.50, '#2c221b');
        addBox('spine', 0.05, 0.22, 0.05, 0.14, 0.88, 0.51, '#d97706', { castShadow: false });
        addBox('spine', 0.05, 0.18, 0.05, 0.24, 0.86, 0.51, '#f5efe6', { castShadow: false });
        // Tali pinggang + panel bawah celemek di Hips
        addBox('hips', 1.12, 0.14, 0.76, 0, 0.12, 0.02, '#3d3028');
        addBox('hips', 0.86, 0.64, 0.10, 0, -0.22, 0.39, '#3d3028');
        addBox('hips', 0.30, 0.22, 0.12, -0.18, -0.02, -0.38, '#6e472b'); // simpul tali belakang
        // Lengan gulung (rolled cuff)
        ['armr', 'arml'].forEach(bn => {
          addBox(bn, 0.45, 0.18, 0.55, 0, -0.44, 0, '#e6dfd3');
        });
        // Topi koki/barista datar putih + pita coklat
        addBox('head', 1.56, 0.28, 1.46, 0, 1.38, 0.02, '#3d3028'); // pita bawah
        addBox('head', 1.62, 0.46, 1.52, 0, 1.72, 0.02, '#fbf7ef'); // flat-top chef crown
      } else if (skinId === 'batik_emas') {
        // Kerah sanghai/mandarin + kancing emas tengah + motif bahu/hem batik voxel
        addBox('spine', 1.14, 1.18, 0.80, 0, 0.70, 0.02, '#a67838');
        addBox('spine', 0.64, 0.20, 0.58, 0, 1.34, 0.02, '#7d5622'); // kerah sanghai
        addBox('spine', 0.12, 1.14, 0.06, 0, 0.70, 0.44, '#5e3f16'); // placket tengah
        [1.12, 0.88, 0.64, 0.40].forEach(by => {
          addBox('spine', 0.08, 0.08, 0.06, 0, by, 0.47, GOLD, GOLD_OPT);
        });
        // Motif batik voxel emas di bahu & hem bawah
        [-0.36, -0.18, 0.18, 0.36].forEach(bx => {
          addBox('spine', 0.12, 0.12, 0.05, bx, 1.06, 0.44, '#e5c16c', { castShadow: false });
          addBox('spine', 0.12, 0.12, 0.05, bx, 0.30, 0.44, '#e5c16c', { castShadow: false });
          addBox('spine', 0.12, 0.12, 0.05, bx, 1.06, -0.40, '#e5c16c', { castShadow: false });
          addBox('spine', 0.12, 0.12, 0.05, bx, 0.30, -0.40, '#e5c16c', { castShadow: false });
        });
        // Peci hitam elegan + list emas halus
        addBox('head', 1.54, 0.52, 1.44, 0, 1.52, 0.02, '#181615', { roughness: 0.92 });
        addBox('head', 1.57, 0.06, 1.47, 0, 1.30, 0.02, GOLD, GOLD_OPT);
        // Pantofel coklat tua mengkilap
        ['footr', 'footl'].forEach(bn => {
          addBox(bn, 0.52, 0.24, 0.88, 0, -0.05, 0.11, '#2f1c11', { roughness: 0.28, metalness: 0.18 });
        });
      } else if (skinId === 'varsity_biru') {
        // Jaket varsity badan kobalt + kerah & rib bergaris + patch 'U' krem
        addBox('spine', 1.16, 1.16, 0.82, 0, 0.72, 0.02, '#2e5b9e');
        addBox('spine', 1.18, 0.15, 0.84, 0, 0.18, 0.02, '#ebe3d4'); // rib hem bawah
        addBox('spine', 1.19, 0.05, 0.85, 0, 0.18, 0.02, '#9e322f', { castShadow: false }); // garis merah hem
        addBox('spine', 0.68, 0.18, 0.60, 0, 1.33, 0.02, '#ebe3d4'); // kerah rib
        addBox('spine', 0.10, 1.12, 0.06, 0, 0.72, 0.45, '#ebe3d4'); // kancing strip
        // Patch huruf 'U' krem di dada kiri (+X)
        addBox('spine', 0.07, 0.28, 0.06, 0.22, 0.96, 0.45, '#ebe3d4', { castShadow: false });
        addBox('spine', 0.07, 0.28, 0.06, 0.38, 0.96, 0.45, '#ebe3d4', { castShadow: false });
        addBox('spine', 0.23, 0.07, 0.06, 0.30, 0.85, 0.45, '#ebe3d4', { castShadow: false });
        // Lengan krem kontras + manset bergaris
        ['armr', 'arml'].forEach(bn => {
          addBox(bn, 0.46, 0.62, 0.56, 0, -0.26, 0, '#ebe3d4');
        });
        ['forearmr', 'forearml'].forEach(bn => {
          addBox(bn, 0.42, 0.44, 0.46, 0, -0.18, 0, '#ebe3d4');
          addBox(bn, 0.44, 0.12, 0.48, 0, -0.40, 0, '#2e5b9e');
          addBox(bn, 0.45, 0.05, 0.49, 0, -0.40, 0, '#9e322f', { castShadow: false });
        });
        // Snapback topi datar
        addBox('head', 1.54, 0.44, 1.44, 0, 1.52, 0.02, '#23487f');
        addBox('head', 0.32, 0.20, 0.07, 0, 1.50, 0.75, '#ebe3d4', { castShadow: false }); // patch depan
        addBox('head', 1.46, 0.10, 0.68, 0, 1.34, 0.98, '#9e322f'); // brim datar
      } else if (skinId === 'sultan_kosan') {
        // Jas/blazer panjang dengan kerah lapel + kemeja putih dalam + dasi kupu emas
        addBox('spine', 1.16, 1.20, 0.82, 0, 0.72, 0.02, '#1d2028', { roughness: 0.62 });
        addBox('spine', 0.44, 0.72, 0.06, 0, 0.98, 0.44, '#fbf7ef'); // kemeja dalam V
        // Lapel jas
        addBox('spine', 0.20, 0.66, 0.09, -0.24, 1.00, 0.445, '#111318', { rz: 0.24 });
        addBox('spine', 0.20, 0.66, 0.09, 0.24, 1.00, 0.445, '#111318', { rz: -0.24 });
        // Dasi kupu-kupu emas
        addBox('spine', 0.16, 0.14, 0.08, -0.10, 1.22, 0.49, GOLD, GOLD_OPT);
        addBox('spine', 0.16, 0.14, 0.08, 0.10, 1.22, 0.49, GOLD, GOLD_OPT);
        addBox('spine', 0.08, 0.10, 0.09, 0, 1.22, 0.50, '#f7d774', GOLD_OPT);
        // Saku dada gold pin & kancing jas emas
        addBox('spine', 0.16, 0.06, 0.06, 0.30, 0.96, 0.46, GOLD, GOLD_OPT);
        addBox('spine', 0.09, 0.09, 0.06, 0, 0.50, 0.46, GOLD, GOLD_OPT);
        addBox('spine', 0.09, 0.09, 0.06, 0, 0.32, 0.46, GOLD, GOLD_OPT);
        // Lengan blazer + kancing manset emas
        ['armr', 'arml'].forEach(bn => {
          addBox(bn, 0.46, 0.62, 0.56, 0, -0.26, 0, '#1d2028', { roughness: 0.62 });
        });
        ['forearmr', 'forearml'].forEach(bn => {
          addBox(bn, 0.42, 0.44, 0.46, 0, -0.18, 0, '#1d2028', { roughness: 0.62 });
          addBox(bn, 0.44, 0.08, 0.48, 0, -0.40, 0, '#fbf7ef'); // cuff putih
        });
        // Jam emas sultan di tangan kiri
        addBox('forearml', 0.46, 0.12, 0.50, 0, -0.30, 0, GOLD, GOLD_OPT);
        // Sabuk & gesper emas + blazer tails di Hips
        addBox('hips', 1.12, 0.14, 0.76, 0, 0.12, 0.02, '#181411');
        addBox('hips', 0.24, 0.18, 0.10, 0, 0.12, 0.41, GOLD, GOLD_OPT);
        addBox('hips', 1.14, 0.46, 0.12, 0, -0.16, -0.36, '#1d2028', { roughness: 0.62 });
        // Jubah / cape bahu tipis merah marun dengan list emas di belakang (-Z)
        addBox('spine', 1.24, 0.16, 0.22, 0, 1.32, -0.30, '#7f1d1d');
        addBox('spine', 1.28, 1.65, 0.08, 0, 0.48, -0.47, '#7f1d1d', { rx: 0.08 });
        addBox('spine', 1.32, 0.10, 0.10, 0, -0.32, -0.54, GOLD, GOLD_OPT);
        // Mahkota emas + permata merah & biru
        addBox('head', 1.38, 0.22, 1.32, 0, 1.56, 0.02, GOLD, GOLD_OPT);
        [[-0.50, 0.60], [0, 0.62], [0.50, 0.60], [-0.50, -0.56], [0, -0.58], [0.50, -0.56]].forEach(([px, pz], idx) => {
          addBox('head', 0.24, idx === 1 ? 0.42 : 0.30, 0.14, px, idx === 1 ? 1.84 : 1.78, pz, GOLD, GOLD_OPT);
        });
        addBox('head', 0.18, 0.16, 0.08, 0, 1.62, 0.70, '#dc2626', { roughness: 0.18, metalness: 0.2, castShadow: false });
        // Kacamata hitam sultan
        addBox('head', 1.48, 0.26, 0.08, 0, 0.74, 0.71, '#09090b', { roughness: 0.14, metalness: 0.65 });
        addBox('head', 1.52, 0.05, 0.10, 0, 0.87, 0.72, GOLD, GOLD_OPT);
        addBox('head', 0.06, 0.07, 0.88, -0.76, 0.76, 0.26, GOLD, GOLD_OPT);
        addBox('head', 0.06, 0.07, 0.88, 0.76, 0.76, 0.26, GOLD, GOLD_OPT);
      }

      const mats = Array.from(matCache.values());
      let first = true;
      groupByBone.forEach(({ group, bone }) => {
        wardrobeState.activeAttachments.push({
          group,
          bone,
          geometries: first ? geoPool : [],
          materials: first ? mats : []
        });
        first = false;
      });
    }

    function initCharacterSkinCache(model) {
      disposeOutfitAttachments();
      wardrobeState.meshCache = [];
      wardrobeState.boneMap = {};
      if (!model) return;
      model.traverse((node) => {
        if (node.isBone && node.name) {
          wardrobeState.boneMap[node.name.toLowerCase()] = node;
        }
        if (!node.isMesh || !node.geometry) return;
        const geom = node.geometry;
        const colAttr = geom.attributes.color;
        const jntAttr = geom.attributes.skinIndex;
        const wtAttr = geom.attributes.skinWeight;
        const posAttr = geom.attributes.position;
        if (!colAttr || !jntAttr || !wtAttr || !posAttr || !node.skeleton || !node.skeleton.bones) return;

        node.skeleton.bones.forEach((b) => {
          if (b && b.name) wardrobeState.boneMap[b.name.toLowerCase()] = b;
        });

        const count = colAttr.count;
        const itemSize = colAttr.itemSize;
        const origColors = new Float32Array(colAttr.array);
        const regions = new Uint8Array(count); // 0=keep, 1=shirt, 2=pants, 3=shoes, 4=watch, 5=hair
        const bones = node.skeleton.bones;
        const lumSums = [0, 0, 0, 0, 0, 0];
        const lumCnts = [0, 0, 0, 0, 0, 0];

        for (let i = 0; i < count; i++) {
          let bestSlot = 0;
          let bestW = -1;
          for (let k = 0; k < 4; k++) {
            const w = wtAttr.array[i * 4 + k];
            if (w > bestW) { bestW = w; bestSlot = k; }
          }
          const boneIdx = jntAttr.array[i * 4 + bestSlot];
          const bName = (bones[boneIdx] && bones[boneIdx].name ? bones[boneIdx].name : '').toLowerCase();

          const r = origColors[i * itemSize];
          const g = origColors[i * itemSize + 1];
          const b = origColors[i * itemSize + 2];
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          const rg = r / Math.max(g, 0.001);
          const isSkinTone = (rg > 1.75) && (r > 0.22) && (b < 0.16);
          const py = posAttr.getY(i);
          const pz = posAttr.getZ(i);

          let reg = 0;
          if (bName === 'spine' && !isSkinTone) reg = 1;
          else if ((bName === 'hips' || bName === 'thighr' || bName === 'thighl') && !isSkinTone) reg = 2;
          else if ((bName === 'footr' || bName === 'footl') && !isSkinTone) reg = 3;
          else if (bName === 'forearml' && lum < 0.05) reg = 4;
          else if (bName === 'head' && lum < 0.08 && py > 3.1 && (py > 4.05 || pz < 0.30)) reg = 5;

          regions[i] = reg;
          if (reg > 0) {
            lumSums[reg] += lum;
            lumCnts[reg]++;
          }
        }

        const refLums = [1, 0.35, 0.16, 0.032, 0.015, 0.022];
        for (let reg = 1; reg <= 5; reg++) {
          if (lumCnts[reg] > 0) refLums[reg] = Math.max(0.01, lumSums[reg] / lumCnts[reg]);
        }

        wardrobeState.meshCache.push({
          mesh: node,
          origColors,
          regions,
          refLums,
          origRoughness: (node.material && node.material.roughness !== undefined) ? node.material.roughness : 0.92
        });
      });
    }

    function applySkinById(skinId) {
      const skin = BANG_UDIN_SKINS.find(s => s.id === skinId) || BANG_UDIN_SKINS[0];
      // v16.4: For realistic textured GLB without vertex colors, apply a subtle wardrobe tint without crashing
      if (!wardrobeState.meshCache.length) {
        if (typeof G.charCtrl !== 'undefined' && G.charCtrl.modelRef) {
          const tintHex = (skin && skin.id === 'default') ? 0xffffff : ((skin && skin.shirtColor) || 0xffffff);
          const base = new THREE.Color(0xffffff);
          const target = new THREE.Color(tintHex);
          const blended = base.clone().lerp(target, skin && skin.id === 'default' ? 0 : 0.16);
          G.charCtrl.modelRef.traverse((n) => {
            if (n.isMesh && n.material && n.material.color) {
              n.material.color.copy(blended);
            }
          });
        }
        return;
      }

      wardrobeState.meshCache.forEach((entry) => {
        const colAttr = entry.mesh.geometry.attributes.color;
        if (!colAttr) return;
        const arr = colAttr.array;
        const orig = entry.origColors;
        const regs = entry.regions;
        const itemSize = colAttr.itemSize;

        if (!skin.palette) {
          arr.set(orig);
          colAttr.needsUpdate = true;
          if (entry.mesh.material && entry.mesh.material.roughness !== undefined) {
            entry.mesh.material.roughness = entry.origRoughness;
          }
          return;
        }

        const pal = {
          1: hexToLinearRGB(skin.palette.shirt),
          2: hexToLinearRGB(skin.palette.pants),
          3: hexToLinearRGB(skin.palette.shoes),
          4: hexToLinearRGB(skin.palette.watch),
          5: hexToLinearRGB(skin.palette.hair)
        };

        for (let i = 0; i < regs.length; i++) {
          const reg = regs[i];
          const off = i * itemSize;
          if (reg === 0) {
            arr[off] = orig[off];
            arr[off + 1] = orig[off + 1];
            arr[off + 2] = orig[off + 2];
          } else {
            const or = orig[off], og = orig[off + 1], ob = orig[off + 2];
            const lum = 0.2126 * or + 0.7152 * og + 0.0722 * ob;
            const shade = THREE.MathUtils.clamp(lum / entry.refLums[reg], 0.42, 1.38);
            const target = pal[reg];
            arr[off] = Math.min(1.0, target[0] * shade);
            arr[off + 1] = Math.min(1.0, target[1] * shade);
            arr[off + 2] = Math.min(1.0, target[2] * shade);
          }
        }
        colAttr.needsUpdate = true;
        if (entry.mesh.material && entry.mesh.material.roughness !== undefined) {
          entry.mesh.material.roughness = skin.palette.roughness !== undefined ? skin.palette.roughness : entry.origRoughness;
        }
      });

      // Build distinct 3D bone-parented voxel outfit attachments (and cleanly dispose previous ones)
      buildOutfitAttachments(skin.id, wardrobeState.boneMap);
    }

    function applyEquippedSkin() {
      applySkinById(wardrobeState.equipped);
    }

        // Procedural lightweight 1-hand right raise (0.55s; keeps Hips, Spine & Head upright)
    function triggerHandRaise(onPeak, mode = 'pickup') {
      G.triggerRightArmAction(mode || 'pickup', onPeak, mode === 'stove' || mode === 'coffee' ? 1.65 : 1.40);
    }

    function renderWardrobeModal() {
      const grid = document.getElementById('wardrobe-skin-grid');
      const balEl = document.getElementById('wd-balance-display');
      const cntEl = document.getElementById('wd-owned-count');
      const heroArt = document.getElementById('wd-hero-art');
      const heroName = document.getElementById('wd-hero-name');
      const heroDesc = document.getElementById('wd-hero-desc');
      if (!grid) return;

      const curMoney = (typeof G.sim !== 'undefined' && typeof G.sim.money === 'number') ? G.sim.money : 0;
      if (balEl) balEl.textContent = 'Rp ' + Math.round(curMoney).toLocaleString('id-ID');
      if (cntEl) cntEl.textContent = `${wardrobeState.owned.length} / ${BANG_UDIN_SKINS.length} skin dimiliki`;

      const eqSkin = BANG_UDIN_SKINS.find(s => s.id === wardrobeState.equipped) || BANG_UDIN_SKINS[0];
      if (heroArt) heroArt.innerHTML = buildOutfitBannerSVG(eqSkin);
      if (heroName) heroName.textContent = eqSkin.name;
      if (heroDesc) heroDesc.textContent = eqSkin.desc;

      grid.innerHTML = '';
      BANG_UDIN_SKINS.forEach((skin) => {
        const isOwned = wardrobeState.owned.includes(skin.id);
        const isEquipped = wardrobeState.equipped === skin.id;
        const canAfford = curMoney >= skin.price;

        const card = document.createElement('div');
        card.className = 'wd-item' + (skin.id === 'sultan_kosan' ? ' legendary' : '') + (isEquipped ? ' equipped' : '');

        const statusClass = isEquipped ? 'equipped' : (isOwned ? 'owned' : 'locked');
        const statusLabel = isEquipped ? 'Dipakai' : (isOwned ? 'Dimiliki' : 'Terkunci');

        let btnHtml = '';
        if (isEquipped) {
          btnHtml = `<button type="button" class="wd-btn active" disabled>Dipakai</button>`;
        } else if (isOwned) {
          btnHtml = `<button type="button" class="wd-btn equip" data-action="equip" data-skin="${skin.id}">Pakai</button>`;
        } else {
          btnHtml = `<button type="button" class="wd-btn buy ${canAfford ? '' : 'cant-afford'}" data-action="buy" data-skin="${skin.id}">Beli</button>`;
        }

        card.innerHTML = `
          <div class="wd-banner">
            ${buildOutfitBannerSVG(skin)}
            <span class="wd-status ${statusClass}">${statusLabel}</span>
          </div>
          <div class="wd-name">${skin.name}</div>
          <div class="wd-desc">${skin.desc}</div>
          <div class="wd-price-row">
            <span class="wd-price ${skin.price === 0 ? 'free' : ''}">${formatRpSkin(skin.price)}</span>
            ${btnHtml}
          </div>
        `;
        grid.appendChild(card);
      });

      grid.querySelectorAll('button[data-skin]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const skinId = btn.getAttribute('data-skin');
          const action = btn.getAttribute('data-action');
          if (action === 'equip') equipBangUdinSkin(skinId);
          else if (action === 'buy') buyAndEquipBangUdinSkin(skinId);
        });
      });
    }

    function equipBangUdinSkin(skinId) {
      const skin = BANG_UDIN_SKINS.find(s => s.id === skinId);
      if (!skin || !wardrobeState.owned.includes(skinId)) return;
      wardrobeState.equipped = skinId;
      saveWardrobeState();
      applySkinById(skinId);
      renderWardrobeModal();
      G.showToast(`Outfit diganti: ${skin.name}`);
      if (typeof G.playTone === 'function') G.playTone(620, 0.06, 'sine', 0.05);
    }

    function buyAndEquipBangUdinSkin(skinId) {
      const skin = BANG_UDIN_SKINS.find(s => s.id === skinId);
      if (!skin) return;
      if (wardrobeState.owned.includes(skinId)) {
        equipBangUdinSkin(skinId);
        return;
      }
      const payRes = (typeof G.pay === 'function')
        ? G.pay(skin.price, { allowed: ['qris', 'cash'], preferred: 'qris', label: `Skin · ${skin.name}`, source: 'wardrobe' })
        : (typeof G.sim !== 'undefined' && G.sim.money >= skin.price ? ((G.sim.money -= skin.price), (G.sim.spentToday = (G.sim.spentToday || 0) + skin.price), { ok: true }) : { ok: false });
      if (!payRes.ok) {
        const kurang = Math.max(0, skin.price - (typeof G.sim !== 'undefined' ? G.sim.money : 0));
        G.showToast(`Saldo kurang ${formatRpSkin(kurang)}!`);
        if (typeof G.playTone === 'function') G.playTone(210, 0.12, 'sawtooth', 0.04);
        return;
      }
      wardrobeState.owned.push(skinId);
      wardrobeState.equipped = skinId;
      saveWardrobeState();
      applySkinById(skinId);
      if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
      renderWardrobeModal();
      G.showToast(`Berhasil beli ${skin.name} (-${formatRpSkin(skin.price)})!`);
      if (typeof G.playTone === 'function') {
        G.playTone(660, 0.07, 'sine', 0.05);
        setTimeout(() => G.playTone(880, 0.09, 'sine', 0.05), 80);
      }
    }

    function resetPlayerMovementInput() {
      if (G.charCtrl && G.charCtrl.keys) {
        Object.keys(G.charCtrl.keys).forEach(k => { G.charCtrl.keys[k] = false; });
      }
      if (G.charCtrl) {
        G.charCtrl.joyX = 0;
        G.charCtrl.joyY = 0;
      }
      if (typeof G.orbit !== 'undefined') G.orbit.isDragging = false;
    }

    function openWardrobeModal() {
      const modal = document.getElementById('wardrobe-modal');
      if (!modal || wardrobeState.open) return;
      const titleEl = document.getElementById('wd-modal-title');
      if (titleEl) {
        const hero = typeof G.getSelectedHeroName === 'function' ? G.getSelectedHeroName() : (window.KosHeroName || 'Anak Kos');
        const nextTxt = ` Lemari ${hero}`;
        let updatedNode = false;
        for (let i = 0; i < titleEl.childNodes.length; i++) {
          const n = titleEl.childNodes[i];
          if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim()) {
            n.nodeValue = nextTxt;
            updatedNode = true;
            break;
          }
        }
        if (!updatedNode) titleEl.appendChild(document.createTextNode(nextTxt));
      }
      resetPlayerMovementInput();
      wardrobeState.open = true;
      renderWardrobeModal();
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    }

    function closeWardrobeModal() {
      if (wardrobeState.openTimer) {
        clearTimeout(wardrobeState.openTimer);
        wardrobeState.openTimer = null;
      }
      const modal = document.getElementById('wardrobe-modal');
      wardrobeState.open = false;
      if (modal) {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
      }
      resetPlayerMovementInput();
    }

    function bindWardrobeModalListeners() {
      const btnOpen = document.getElementById('btn-open-wardrobe');
      if (btnOpen && !btnOpen.dataset.wdBound) {
        btnOpen.dataset.wdBound = '1';
        btnOpen.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (wardrobeState.open) closeWardrobeModal();
          else {
            if (!G.state.wardrobeOpen) G.toggleWardrobe();
            openWardrobeModal();
          }
        });
      }
      const btnClose = document.getElementById('btn-wd-close');
      if (btnClose && !btnClose.dataset.wdBound) {
        btnClose.dataset.wdBound = '1';
        btnClose.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          closeWardrobeModal();
        });
      }
      const btnDone = document.getElementById('btn-wd-done');
      if (btnDone && !btnDone.dataset.wdBound) {
        btnDone.dataset.wdBound = '1';
        btnDone.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          closeWardrobeModal();
        });
      }
      const modalEl = document.getElementById('wardrobe-modal');
      if (modalEl && !modalEl.dataset.wdBound) {
        modalEl.dataset.wdBound = '1';
        modalEl.addEventListener('click', (e) => {
          if (e.target === modalEl) closeWardrobeModal();
        });
      }
    }

    loadWardrobeSave();
    bindWardrobeModalListeners();
    document.addEventListener('DOMContentLoaded', bindWardrobeModalListeners);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && wardrobeState.open) {
        e.preventDefault();
        e.stopPropagation();
        closeWardrobeModal();
      }
    }, true);

    // Start app cleanly (handles both pre-load and post-load ES Module execution)
    let _appStarted = false;
    function startGameApp() {
      if (_appStarted) return;
      _appStarted = true;
      G.applyLightingMode('day', true);
      G.updateSimHUD();
      G.sim.paused = true;
      window.__v167PoseAPI = window.__v166PoseAPI = { isMixamoRealRig: G.isMixamoRealRig, applyCleanUprightSitRig: G.applyCleanUprightSitRig, applyRightArmActionPose: G.applyRightArmActionPose, triggerRightArmAction: G.triggerRightArmAction, applyProceduralSitPose: G.applyProceduralSitPose, applyDiningSitPose: G.applyDiningSitPose, applyBedEdgeSitPose: G.applyBedEdgeSitPose, resetCharacterToStandingIdle: G.resetCharacterToStandingIdle, seatTops: { dining: G.SIT_SEAT_TOP_DINING, pc: G.SIT_SEAT_TOP_PC, bed: G.SIT_SEAT_TOP_BED } };
      // Defer G.animate() until after boot preloader completes so downloads & decode run at full speed.

      // =========================================================================
      // FASE 2 (v16.32): ZONA 3 JALAN RAYA MELATI + KLINIK & RS MELATI (IN-SCOPE)
      // =========================================================================
      window.NOTA_ZONE0_BG = "./game-assets/images/img_83a4d5acd68bed.webp";
      window.NOTA_ZONE1_BG = "./game-assets/images/img_7fac94abf83b85.webp";
      window.NOTA_ZONE2_BG = "./game-assets/images/img_c5c6eeafb96271.webp";
      window.NOTA_ZONE3_BG = "./game-assets/images/zone3_full_bg.webp";
      window.NOTA_ZONE4_BG = "./game-assets/images/zone4_full_bg.webp";
      window.NOTA_RS_POV_BG = "./game-assets/images/img_886dcc61fdc711.webp";

      (function initFase2RsMelati() {
        const HEALTH_KEY = 'anak_kos_health_v1';

        // Immediately load active street zone backdrops dynamically from WORLD_ZONES
        const _zoneBgSrcMap = {
          zone0FullBg: window.NOTA_ZONE0_BG,
          zone1FullBg: window.NOTA_ZONE1_BG,
          zone2FullBg: window.NOTA_ZONE2_BG,
          zone3FullBg: window.NOTA_ZONE3_BG,
          zone4FullBg: window.NOTA_ZONE4_BG,
          zone5FullBg: window.NOTA_ZONE5_BG
        };
        const _activeZoneBgEntries = (typeof G.getActiveZones === 'function' ? G.getActiveZones() : [])
          .filter((z) => z && z.bgKey && _zoneBgSrcMap[z.bgKey])
          .map((z) => [z.bgKey, _zoneBgSrcMap[z.bgKey]]);
        (_activeZoneBgEntries.length ? _activeZoneBgEntries : [
          ['zone0FullBg', window.NOTA_ZONE0_BG],
          ['zone1FullBg', window.NOTA_ZONE1_BG],
          ['zone2FullBg', window.NOTA_ZONE2_BG]
        ]).forEach(([key, src]) => {
          if (!src) return;
          const applyZoneBg = (im) => {
            if (!im) return;
            G.sm2dImages[key] = im;
            if (G.streetMap2DState && G.streetMap2DState.open && typeof G.renderStreetMap2DCanvas === 'function') {
              G.renderStreetMap2DCanvas();
            }
          };
          if (window.KosAssets && typeof window.KosAssets.loadImage === 'function') {
            window.KosAssets.loadImage(src, { decode: true, cache: true }).then(applyZoneBg, () => {});
            return;
          }
          const im = new Image();
          im.onload = () => applyZoneBg(im);
          im.src = src;
        });

        function loadHealthState() {
          try {
            const raw = localStorage.getItem(HEALTH_KEY);
            if (!raw) return;
            const d = JSON.parse(raw);
            G.sim.gastritis = !!d.gastritis;
            G.sim.vitaminDays = Math.max(0, Number(d.vitaminDays) || 0);
            G.sim.rsVisits = Math.max(0, Number(d.rsVisits) || 0);
          } catch (_) {}
        }

        function saveHealthState() {
          try {
            localStorage.setItem(HEALTH_KEY, JSON.stringify({
              gastritis: !!G.sim.gastritis,
              vitaminDays: Math.max(0, Number(G.sim.vitaminDays) || 0),
              rsVisits: Math.max(0, Number(G.sim.rsVisits) || 0)
            }));
          } catch (_) {}
        }
        window.saveHealthState = saveHealthState;

        function fmtRp(n) {
          return 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
        }

        function syncHealthStatusPill() {
          const pill = document.getElementById('health-status-pill');
          const txt = document.getElementById('health-pill-text');
          if (!pill || !txt) return;
          pill.classList.remove('show', 'is-sick', 'is-immune');
          if (pill) {
            const hero = typeof G.getSelectedHeroName === 'function' ? G.getSelectedHeroName() : (window.KosHeroName || 'Anak Kos');
            pill.title = `Status Kesehatan ${hero} — Kunjungi Klinik & RS Melati di Zona 3`;
          }
          if (G.sim.gastritis) {
            pill.classList.add('show', 'is-sick');
            txt.textContent = 'Asam Lambung (-45% Stamina)';
          } else if ((G.sim.vitaminDays || 0) > 0) {
            pill.classList.add('show', 'is-immune');
            txt.textContent = 'Imun Kuat · ' + G.sim.vitaminDays + ' Hari';
          }
        }
        window.syncHealthStatusPill = syncHealthStatusPill;

        function syncRsModalStats() {
          const mEl = document.getElementById('rs-stat-money');
          const eEl = document.getElementById('rs-stat-energy');
          const cEl = document.getElementById('rs-stat-cond');
          if (mEl) mEl.textContent = 'Kas: ' + fmtRp(G.sim.money);
          if (eEl) eEl.textContent = 'Energi: ' + Math.round(G.sim.energy || 0) + '%';
          if (cEl) {
            cEl.classList.remove('sick', 'ok');
            if (G.sim.gastritis) {
              cEl.classList.add('sick');
              cEl.textContent = 'Kondisi: Asam Lambung';
            } else if ((G.sim.vitaminDays || 0) > 0) {
              cEl.classList.add('ok');
              cEl.textContent = 'Kondisi: Imun Kuat (' + G.sim.vitaminDays + 'H)';
            } else {
              cEl.classList.add('ok');
              cEl.textContent = 'Kondisi: Sehat';
            }
          }
          const antasidaBtns = document.querySelectorAll('[data-rs-act="antasida"]');
          antasidaBtns.forEach((b) => {
            if (b.classList.contains('rs-buy-btn')) {
              b.textContent = G.sim.gastritis ? 'Sembuhkan' : 'Stok Maag';
            }
          });
        }

        function setDoctorLine(text) {
          const el = document.getElementById('rs-doctor-line');
          if (el) el.textContent = text;
          const v19El = document.getElementById('v19-rs-speech');
          if (v19El) v19El.textContent = text;
        }

        function openRsMelatiModal() {
          const modal = document.getElementById('rs-melati-modal');
          const img = document.getElementById('rs-pov-img');
          if (!modal) return;
          if (img && !img.getAttribute('src')) img.src = window.NOTA_RS_POV_BG;
          G.streetWorld.shopOpen = true;
          document.body.classList.add('pov-shop-active');
          syncRsModalStats();
          if (typeof window._v19SyncRsUi === 'function') window._v19SyncRsUi();
          const _hero = typeof G.getSelectedHeroName === 'function' ? G.getSelectedHeroName() : (window.KosHeroName || 'Bang Udin');
          if (G.sim.gastritis) {
            setDoctorLine(`Wah, lambung ${_hero} lagi naik nih gara-gara keseringan mie instan. Tebus Obat Asam Lambung biar stamina balik normal!`);
          } else if ((G.sim.energy || 0) < 40) {
            setDoctorLine(`Kelihatan capek banget, ${_hero}. Mau perawatan P3K / infus ringan atau cek tensi dulu?`);
          } else {
            setDoctorLine(`Kenapa nih, ${_hero}? Masuk angin, maag kumat, atau mau nebus vitamin?`);
          }
          modal.classList.add('open');
          G.playTone(540, 0.07, 'sine', 0.04);
        }
        window.openRsMelatiModal = openRsMelatiModal;

        function closeRsMelatiModal() {
          const modal = document.getElementById('rs-melati-modal');
          if (!modal || !modal.classList.contains('open')) return;
          modal.classList.remove('open');
          G.streetWorld.shopOpen = false;
          document.body.classList.remove('pov-shop-active');
          syncHealthStatusPill();
        }
        window.closeRsMelatiModal = closeRsMelatiModal;

        function handleRsAction(act) {
          const prices = { igd: 18000, antasida: 15000, vitamin: 28000, checkup: 10000 };
          const cost = prices[act] || 0;
          const rsPay = (typeof G.pay === 'function')
            ? G.pay(cost, { allowed: ['cash', 'qris'], preferred: 'qris', label: `RS Melati · ${act.toUpperCase()}`, source: 'rs_melati' })
            : ((G.sim.money || 0) >= cost ? ((G.sim.money = Math.max(0, (G.sim.money || 0) - cost)), (G.sim.spentToday = (G.sim.spentToday || 0) + cost), { ok: true }) : { ok: false });
          if (!rsPay.ok) {
            setDoctorLine('Saldo kas belum cukup (' + fmtRp(cost) + '). Tenang Bang, cari orderan KosJek atau freelance dulu ya.');
            G.showToast('Saldo kurang (' + fmtRp(cost) + ')');
            G.playTone(210, 0.12, 'sawtooth', 0.04);
            return;
          }
          G.sim.rsVisits = (G.sim.rsVisits || 0) + 1;

          if (act === 'igd') {
            G.sim.energy = Math.min(100, (G.sim.energy || 0) + 55);
            G.sim.mood = Math.min(100, (G.sim.mood || 0) + 12);
            setDoctorLine('Sudah diperban dan diberi infus ringan! Energi naik +55% dan Mood +12. Hati-hati di jalan ya, Bang.');
            G.showToast('Perawatan IGD selesai! Energi +55%, Mood +12');
          } else if (act === 'antasida') {
            const wasSick = !!G.sim.gastritis;
            G.sim.gastritis = false;
            G.sim.mieStreakDays = 0;
            G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + 10);
            G.sim.mood = Math.min(100, (G.sim.mood || 0) + 8);
            setDoctorLine(wasSick
              ? 'Alhamdulillah, asam lambung reda! Kurangi mie instan berturut-turut, sesekali makan warteg atau Dapur MBG ya.'
              : 'Obat maag sudah diminum buat jaga-jaga. Streak mie di-reset, perut aman!');
            G.showToast(wasSick ? 'Asam Lambung sembuh! Stamina kembali normal.' : 'Obat maag diminum — perut aman!');
          } else if (act === 'vitamin') {
            G.sim.vitaminDays = Math.max(G.sim.vitaminDays || 0, 2);
            G.sim.energy = Math.min(100, (G.sim.energy || 0) + 20);
            G.sim.mood = Math.min(100, (G.sim.mood || 0) + 10);
            setDoctorLine('Paket Vitamin & Imun aktif selama 2 hari! Drain energi 35% lebih hemat dan perut kebal Asam Lambung.');
            G.showToast('Buff Imun Kuat aktif 2 hari! (-35% drain energi)');
          } else if (act === 'checkup') {
            G.sim.energy = Math.min(100, (G.sim.energy || 0) + 10);
            G.sim.mood = Math.min(100, (G.sim.mood || 0) + 12);
            const tips = [];
            if (G.sim.gastritis) tips.push('asam lambung sedang kambuh (segera tebus Antasida)');
            else if ((G.sim.mieStreakDays || 0) >= 2) tips.push('sudah ' + G.sim.mieStreakDays + ' hari makan mie, besok jangan mie lagi ya');
            else tips.push('tensi normal 118/78 mmHg');
            if ((G.sim.vitaminDays || 0) > 0) tips.push('imun sedang kuat (' + G.sim.vitaminDays + ' hari tersisa)');
            setDoctorLine('Hasil cek dr. Sari: ' + tips.join(', ') + '. Energi +10% & Mood +12!');
            G.showToast('Cek kesehatan selesai! Tensi normal, Mood +12');
          }

          saveHealthState();
          syncRsModalStats();
          syncHealthStatusPill();
          G.updateSimHUD();
          if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
          if (G.sfx && typeof G.sfx.play === 'function') {
            G.sfx.play('alert.heal', { vol: 0.92 });
          } else {
            G.playTone(587.33, 0.07, 'triangle', 0.05);
            setTimeout(() => G.playTone(880, 0.11, 'triangle', 0.05), 80);
          }
        }

        const closeBtn = document.getElementById('rs-close-btn');
        if (closeBtn) closeBtn.addEventListener('click', closeRsMelatiModal);
        // v19.7: Full-screen Klinik & RS Melati Frosted Glass sync & close controller
        (function initV19RsUi() {
          const bgEl = document.getElementById('v19-rs-bg');
          if (bgEl) bgEl.src = "./game-assets/images/img_36c535b2153fd7.webp";
          const v19Close = document.getElementById('v19-rs-close');
          if (v19Close) v19Close.addEventListener('click', (e) => {
            e.stopPropagation();
            closeRsMelatiModal();
          });
          window._v19SyncRsUi = function() {
            const mn = document.getElementById('v19-rs-money');
            if (mn) {
              if (typeof G.syncModalWalletPill === 'function') {
                G.syncModalWalletPill(mn);
              } else {
                const v = Number(G.sim.money) || 0;
                mn.textContent = v >= 1000000000
                  ? ('Rp ' + (v / 1000000000).toFixed(1).replace(/\.0$/, '') + 'M')
                  : ('Rp ' + Math.round(v).toLocaleString('id-ID'));
              }
            }
            const e = Math.round(Math.max(0, Math.min(100, G.sim.energy || 0)));
            const m = Math.round(Math.max(0, Math.min(100, G.sim.mood || 0)));
            const ev = document.getElementById('v19-rs-energy-val');
            const eb = document.getElementById('v19-rs-energy-bar');
            if (ev) ev.textContent = e + '%';
            if (eb) eb.style.width = e + '%';
            const sick = !!G.sim.gastritis;
            const condTxt = sick ? 'Maag Kumat' : 'Sehat';
            const cs = document.getElementById('v19-rs-cond-short');
            const dc = document.getElementById('v19-rs-dock-cond');
            const hd = document.getElementById('v19-rs-hdot');
            const dd = document.getElementById('v19-rs-dock-dot');
            if (cs) cs.textContent = sick ? 'Maag' : 'Sehat';
            if (dc) dc.textContent = condTxt;
            if (hd) hd.classList.toggle('sick', sick);
            if (dd) dd.classList.toggle('sick', sick);
            const imunEl = document.getElementById('v19-rs-dock-imun');
            if (imunEl) {
              const daysLeft = (typeof G.sim.immuneUntilDay === 'number' && G.sim.immuneUntilDay >= (G.sim.day || 1))
                ? (G.sim.immuneUntilDay - (G.sim.day || 1) + 1)
                : ((typeof G.sim.immuneDays === 'number' && G.sim.immuneDays > 0) ? G.sim.immuneDays : 0);
              imunEl.textContent = daysLeft > 0 ? ('Aktif (' + daysLeft + ' Hari)') : 'Belum Aktif';
            }
            const mdEl = document.getElementById('v19-rs-dock-mood');
            if (mdEl) mdEl.textContent = m + '%';
          };
          const rsModalEl = document.getElementById('rs-melati-modal');
          if (rsModalEl) {
            rsModalEl.addEventListener('click', () => setTimeout(() => {
              if (typeof window._v19SyncRsUi === 'function') window._v19SyncRsUi();
            }, 40));
          }
        })();
        const modal = document.getElementById('rs-melati-modal');
        if (modal) {
          modal.addEventListener('click', (e) => {
            if (e.target === modal) closeRsMelatiModal();
          });
          modal.querySelectorAll('[data-rs-act]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              handleRsAction(btn.getAttribute('data-rs-act'));
            });
          });
        }
        const healthPill = document.getElementById('health-status-pill');
        if (healthPill) {
          healthPill.addEventListener('click', () => {
            if (G.sim.gastritis) {
              G.showToast('Kena Asam Lambung! Pergi ke Klinik & RS Melati di Zona 3 (Jalan Raya Melati).');
            } else {
              G.showToast('Buff Imun Kuat aktif: drain energi hemat 35% & kebal Asam Lambung!');
            }
          });
        }
        window.addEventListener('keydown', (e) => {
          const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
          if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
          const m = document.getElementById('rs-melati-modal');
          if ((e.key === 'Escape' || e.code === 'KeyE') && m && m.classList.contains('open')) {
            const qris = document.getElementById('qris-pay-backdrop');
            if (qris && qris.classList.contains('open')) return;
            const bag = document.getElementById('kos-bag-backdrop');
            if (bag && bag.classList.contains('open')) return;
            if (G.phoneState && G.phoneState.open) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            closeRsMelatiModal();
          }
        });

        loadHealthState();
        syncHealthStatusPill();
      })();

      // =========================================================================
      // FASE 3 (v16.38): POLSEK MELATI — ACTIVE HEAT 1-3 + LOST & FOUND + SKCK
      // =========================================================================
      window.NOTA_POLSEK_POV_BG = "./game-assets/images/img_b138f5869c15a2.webp";

      (function initFase3PolsekMelati() {
        const POLSEK_KEY = 'anak_kos_polsek_v1';
        const polsekState = {
          skckOwned: false,
          lastLostFoundDay: 0,
          lostFoundCount: 0,
          finesPaid: 0,
          patrolStopActive: false
        };
        window.polsekState = polsekState;

        function loadPolsekState() {
          try {
            const raw = localStorage.getItem(POLSEK_KEY);
            if (!raw) return;
            const d = JSON.parse(raw);
            polsekState.skckOwned = !!d.skckOwned;
            polsekState.lastLostFoundDay = Number(d.lastLostFoundDay) || 0;
            polsekState.lostFoundCount = Number(d.lostFoundCount) || 0;
            polsekState.finesPaid = Number(d.finesPaid) || 0;
          } catch (_) {}
        }

        function savePolsekState() {
          try {
            localStorage.setItem(POLSEK_KEY, JSON.stringify({
              skckOwned: polsekState.skckOwned,
              lastLostFoundDay: polsekState.lastLostFoundDay,
              lostFoundCount: polsekState.lostFoundCount,
              finesPaid: polsekState.finesPaid
            }));
          } catch (_) {}
        }

        function fmtRp(n) {
          return 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
        }

        function getFineAmount() {
          const h = (typeof G.streetCrimeState !== 'undefined') ? (G.streetCrimeState.heat || 0) : 0;
          if (h >= 3) return 45000;
          if (h >= 1) return 25000;
          return 0;
        }

        function setOfficerLine(text) {
          const el = document.getElementById('polsek-officer-line');
          if (el) el.textContent = text;
          const v19El = document.getElementById('v19-pk-speech');
          if (v19El) v19El.textContent = text;
        }

        function syncPolsekStats() {
          const h = (typeof G.streetCrimeState !== 'undefined') ? (G.streetCrimeState.heat || 0) : 0;
          const mEl = document.getElementById('polsek-stat-money');
          const hEl = document.getElementById('polsek-stat-heat');
          const sEl = document.getElementById('polsek-stat-skck');
          const fpEl = document.getElementById('polsek-fine-price');
          const lfBtn = document.getElementById('polsek-btn-lf');
          const skBtn = document.getElementById('polsek-btn-skck');
          const fnBtn = document.getElementById('polsek-btn-fine');
          const dtBtn = document.getElementById('polsek-btn-detain');
          const banner = document.getElementById('polsek-patrol-banner');
          const closeBtn = document.getElementById('polsek-close-btn');

          if (mEl) mEl.textContent = 'Kas: ' + fmtRp(G.sim.money);
          if (hEl) {
            hEl.classList.remove('sick', 'ok');
            if (h >= 2) {
              hEl.classList.add('sick');
              hEl.textContent = 'Heat: ' + h + '/3 (' + (h >= 3 ? 'DPO' : 'Dicari') + ')';
            } else if (h === 1) {
              hEl.textContent = 'Heat: 1/3 (Waspada)';
            } else {
              hEl.classList.add('ok');
              hEl.textContent = 'Heat: 0/3 (Aman)';
            }
          }
          if (sEl) {
            sEl.classList.remove('ok');
            if (polsekState.skckOwned) {
              sEl.classList.add('ok');
              sEl.textContent = 'SKCK: Aktif (+15% KosJek)';
            } else {
              sEl.textContent = 'SKCK: Belum';
            }
          }

          const fineAmt = getFineAmount();
          if (fpEl) fpEl.textContent = fineAmt > 0 ? fmtRp(fineAmt) : 'Bersih';
          if (fnBtn) {
            fnBtn.disabled = (h === 0);
            fnBtn.textContent = h === 0 ? 'Aman' : 'Bayar';
          }
          if (dtBtn) {
            dtBtn.disabled = (h === 0 && !polsekState.patrolStopActive);
            dtBtn.textContent = (h === 0 && !polsekState.patrolStopActive) ? 'Aman' : 'Jalani';
          }
          const lfDoneToday = polsekState.lastLostFoundDay === G.sim.day;
          if (lfBtn) {
            lfBtn.disabled = lfDoneToday;
            lfBtn.textContent = lfDoneToday ? 'Sudah Hari Ini' : 'Serahkan';
          }
          if (skBtn) {
            skBtn.disabled = polsekState.skckOwned;
            skBtn.textContent = polsekState.skckOwned ? 'Terdaftar' : 'Urus';
          }
          if (banner) {
            banner.classList.toggle('show', !!polsekState.patrolStopActive);
            if (polsekState.patrolStopActive) {
              const _hName = typeof G.getSelectedHeroName === 'function' ? G.getSelectedHeroName() : (window.KosHeroName || 'Kamu');
              banner.textContent = `PATROLI POLSEK MELATI: ${_hName} dihentikan karena status Heat tinggi. Selesaikan dengan denda ketertiban atau kerja sosial 1 hari agar catatan kembali bersih.`;
            }
          }
          if (closeBtn) closeBtn.style.display = polsekState.patrolStopActive ? 'none' : '';
          if (typeof window._v19SyncPolsekUi === 'function') window._v19SyncPolsekUi();
        }

        function openPolsekMelatiModal(isPatrolStop) {
          const modal = document.getElementById('polsek-melati-modal');
          const img = document.getElementById('polsek-pov-img');
          if (!modal) return;
          if (img && !img.getAttribute('src')) img.src = window.NOTA_POLSEK_POV_BG;
          polsekState.patrolStopActive = !!isPatrolStop;
          G.streetWorld.shopOpen = true;
          document.body.classList.add('pov-shop-active');
          syncPolsekStats();

          const _hero = typeof G.getSelectedHeroName === 'function' ? G.getSelectedHeroName() : (window.KosHeroName || 'Bang Udin');
          const h = (typeof G.streetCrimeState !== 'undefined') ? (G.streetCrimeState.heat || 0) : 0;
          if (isPatrolStop) {
            setOfficerLine('Halo ' + _hero + ', patroli menerima laporan warga terkait Heat ' + h + '/3. Tenang, selesaikan denda ketertiban ' + fmtRp(getFineAmount()) + ' atau jalani kerja sosial 1 hari (gratis) biar catatan kembali bersih.');
          } else if (h > 0) {
            setOfficerLine(_hero + ' ada catatan Heat ' + h + '/3. Bisa dibersihkan lewat denda ketertiban, kerja sosial, atau kurangi dengan lapor barang temuan warga.');
          } else {
            setOfficerLine('Ada perlu apa, ' + _hero + '? Mau balikin barang temuan (+Rp 22rb) atau bikin SKCK biar tip naik +15%?');
          }
          modal.classList.add('open');
          if (isPatrolStop && G.sfx && typeof G.sfx.play === 'function') {
            G.sfx.play('alert.police_siren', { vol: 0.85 });
          } else if (G.sfx && typeof G.sfx.play === 'function') {
            G.sfx.play('ui.open', { vol: 0.85 });
          } else {
            G.playTone(isPatrolStop ? 320 : 520, 0.09, 'sine', 0.05);
          }
        }
        window.openPolsekMelatiModal = openPolsekMelatiModal;

        function forceDismountAtPolsek() {
          const sm = G.streetMap2DState;
          if (!sm) return;
          if (sm.mode === 'bike') {
            sm.mode = 'walk';
            sm.velX = 0;
            sm.moving = false;
            sm.keys = { left: false, right: false };
            sm.vehicleZone = 2;
            sm.vehicleWorldX = 558;
            sm.vehicleFacing = 1;
            if (typeof G.stopBeatDragEngineAudio === 'function') G.stopBeatDragEngineAudio();
          }
          if (typeof G.vehicleState !== 'undefined' && G.vehicleState) {
            G.vehicleState.riding = false;
          }
          if (typeof G.updateStreetMap2DAvatar === 'function') G.updateStreetMap2DAvatar();
          if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
          if (typeof G.renderStreetMap2DCanvas === 'function' && sm.open) G.renderStreetMap2DCanvas();
        }

        function closePolsekMelatiModal(force) {
          const modal = document.getElementById('polsek-melati-modal');
          if (!modal || !modal.classList.contains('open')) return;
          if (polsekState.patrolStopActive && !force) {
            G.showToast('Selesaikan pemeriksaan patroli dulu (Bayar Denda atau Kerja Sosial 1 Hari).');
            return;
          }
          polsekState.patrolStopActive = false;
          modal.classList.remove('open');
          G.streetWorld.shopOpen = false;
          document.body.classList.remove('pov-shop-active');
          forceDismountAtPolsek();
        }
        window.closePolsekMelatiModal = closePolsekMelatiModal;

        function triggerPolsekPatrolStop() {
          // Always dismount & park vehicle outside Polsek Melati before escorting player inside
          forceDismountAtPolsek();
          // Escort player cleanly to Polsek Melati (Zona 3, worldX = 634)
          G.streetMap2DState.currentZone = 2;
          G.streetMap2DState.worldX = 634;
          G.streetMap2DState.targetX = 634;
          G.streetMap2DState.moving = false;
          G.streetMap2DState.pendingLandmarkId = null;
          if (typeof G.syncStreetMap2DZoneUI === 'function') G.syncStreetMap2DZoneUI();
          if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
          if (typeof G.renderStreetMap2DCanvas === 'function' && G.streetMap2DState.open) G.renderStreetMap2DCanvas();
          const _hero = typeof G.getSelectedHeroName === 'function' ? G.getSelectedHeroName() : (window.KosHeroName || 'Bang Udin');
          G.showToast('Patroli Polsek Melati menghentikan ' + _hero + '!');
          G.playTone(440, 0.10, 'sawtooth', 0.04);
          setTimeout(() => G.playTone(349, 0.14, 'sawtooth', 0.04), 120);
          openPolsekMelatiModal(true);
        }
        window.triggerPolsekPatrolStop = triggerPolsekPatrolStop;

        function handlePolsekAction(act) {
          const h = (typeof G.streetCrimeState !== 'undefined') ? (G.streetCrimeState.heat || 0) : 0;

          if (act === 'lostfound') {
            if (polsekState.lastLostFoundDay === G.sim.day) {
              setOfficerLine('Hari ini belum ada laporan barang tercecer lagi, Bang. Cek besok ya!');
              G.showToast('Lapor Barang Temuan sudah dilakukan hari ini.');
              return;
            }
            polsekState.lastLostFoundDay = G.sim.day;
            polsekState.lostFoundCount += 1;
            if (typeof G.earn === 'function') {
              G.earn(22000, { to: 'cash', label: 'Apresiasi Barang Temuan', source: 'polsek' });
            } else {
              G.sim.money = (G.sim.money || 0) + 22000;
              G.sim.earnedToday = (G.sim.earnedToday || 0) + 22000;
            }
            G.sim.mood = Math.min(100, (G.sim.mood || 60) + 14);
            if (h > 0 && typeof G._setStreetHeat === 'function') {
              G._setStreetHeat(h - 1);
            }
            savePolsekState();
            if (polsekState.patrolStopActive && G.streetCrimeState.heat === 0) {
              polsekState.patrolStopActive = false;
            }
            syncPolsekStats();
            G.updateSimHUD();
            if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
            const _hero = typeof G.getSelectedHeroName === 'function' ? G.getSelectedHeroName() : (window.KosHeroName || 'Bang Udin');
            setOfficerLine('Terima kasih banyak, ' + _hero + '! Pemilik dompet titip apresiasi +Rp 22.000 buat kejujuran lu. Mood +14' + (h > 0 ? ', Heat turun -1!' : '!'));
            G.showToast('Barang Temuan diserahkan! +Rp 22.000, Mood +14');
            G.playTone(587.33, 0.07, 'triangle', 0.05);
            setTimeout(() => G.playTone(880, 0.11, 'triangle', 0.05), 80);
            return;
          }

          if (act === 'skck') {
            const _hero = typeof G.getSelectedHeroName === 'function' ? G.getSelectedHeroName() : (window.KosHeroName || 'Bang Udin');
            if (polsekState.skckOwned) {
              setOfficerLine('SKCK & Surat Jalan KosJek ' + _hero + ' sudah aktif permanen (+15% tip tiap orderan)!');
              return;
            }
            const cost = 35000;
            const skckPay = (typeof G.pay === 'function')
              ? G.pay(cost, { allowed: ['cash', 'qris'], preferred: 'cash', label: 'SKCK & Surat Jalan', source: 'polsek' })
              : ((G.sim.money || 0) >= cost ? ((G.sim.money = Math.max(0, (G.sim.money || 0) - cost)), (G.sim.spentToday = (G.sim.spentToday || 0) + cost), { ok: true }) : { ok: false });
            if (!skckPay.ok) {
              setOfficerLine('Biaya administrasi SKCK & Surat Jalan Rp 35.000. Tabung dulu dari KosJek atau freelance ya, Bang.');
              G.showToast('Saldo kurang (Rp 35.000)');
              G.playTone(210, 0.12, 'sawtooth', 0.04);
              return;
            }
            polsekState.skckOwned = true;
            G.sim.mood = Math.min(100, (G.sim.mood || 60) + 12);
            savePolsekState();
            syncPolsekStats();
            G.updateSimHUD();
            if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
            setOfficerLine('Resmi diterbitkan! SKCK & Surat Jalan KosJek aktif permanen: setiap orderan KosJek sekarang dapat bonus tip +15%!');
            G.showToast('SKCK & Surat Jalan aktif! Bonus tip KosJek +15% permanen!');
            G.playTone(523.25, 0.07, 'triangle', 0.05);
            setTimeout(() => G.playTone(783.99, 0.12, 'triangle', 0.05), 85);
            return;
          }

          if (act === 'fine') {
            const _hero = typeof G.getSelectedHeroName === 'function' ? G.getSelectedHeroName() : (window.KosHeroName || 'Bang Udin');
            const fineAmt = getFineAmount();
            if (fineAmt <= 0) {
              setOfficerLine('Catatan ' + _hero + ' sudah bersih (Heat 0/3). Pertahankan ya!');
              return;
            }
            const finePay = (typeof G.pay === 'function')
              ? G.pay(fineAmt, { allowed: ['cash', 'qris'], preferred: 'cash', label: 'Denda Ketertiban Polsek', source: 'polsek' })
              : ((G.sim.money || 0) >= fineAmt ? ((G.sim.money = Math.max(0, (G.sim.money || 0) - fineAmt)), (G.sim.spentToday = (G.sim.spentToday || 0) + fineAmt), { ok: true }) : { ok: false });
            if (!finePay.ok) {
              setOfficerLine('Uang kas belum cukup untuk denda ' + fmtRp(fineAmt) + '. Abang bisa pilih Kerja Sosial / Tahanan 1 Hari (gratis) biar tetap bebas dan catatan bersih.');
              G.showToast('Kas kurang — bisa pilih Kerja Sosial!');
              G.playTone(210, 0.12, 'sawtooth', 0.04);
              return;
            }
            polsekState.finesPaid += 1;
            if (typeof G._setStreetHeat === 'function') G._setStreetHeat(0);
            G.streetCrimeState.patrolTimer = 0;
            G.sim.mood = Math.min(100, (G.sim.mood || 60) + 5);
            polsekState.patrolStopActive = false;
            savePolsekState();
            syncPolsekStats();
            G.updateSimHUD();
            if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
            setOfficerLine('Denda ketertiban ' + fmtRp(fineAmt) + ' lunas! Catatan Heat kembali 0/3 (Aman). Hati-hati dan jaga ketertiban ya, Bang.');
            G.showToast('Denda lunas! Status Heat kembali 0/3 (Aman).');
            G.playTone(587.33, 0.08, 'triangle', 0.05);
            return;
          }

          if (act === 'detain') {
            const _hero = typeof G.getSelectedHeroName === 'function' ? G.getSelectedHeroName() : (window.KosHeroName || 'Bang Udin');
            if (h === 0 && !polsekState.patrolStopActive) {
              setOfficerLine('Catatan ' + _hero + ' bersih, tidak perlu jalani kerja sosial.');
              return;
            }
            if (typeof G._setStreetHeat === 'function') G._setStreetHeat(0);
            G.streetCrimeState.patrolTimer = 0;
            polsekState.patrolStopActive = false;
            closePolsekMelatiModal(true);
            // Advance cleanly to next morning with Heat 0 & Energy 80% (zero money lost, anti-softlock!)
            if (typeof G.finishNextDay === 'function') {
              G.finishNextDay('Selesai kerja sosial 1 hari di Polsek Melati · Heat bersih 0/3!');
              G.sim.energy = Math.max(80, G.sim.energy || 80);
              G.updateSimHUD();
            } else {
              G.sim.day = (G.sim.day || 1) + 1;
              G.sim.minutes = 7 * 60 + 30;
              G.sim.energy = 80;
              G.updateSimHUD();
              G.showToast('Selesai kerja sosial 1 hari di Polsek Melati · Heat bersih 0/3!');
            }
            return;
          }
        }

        const closeBtn = document.getElementById('polsek-close-btn');
        if (closeBtn) closeBtn.addEventListener('click', () => closePolsekMelatiModal(false));
        // v19.8: Full-screen SPKT Polsek Melati Frosted Glass sync & close controller
        (function initV19PolsekUi() {
          const bgEl = document.getElementById('v19-pk-bg');
          if (bgEl) bgEl.src = "./game-assets/images/img_f6e4a76f16055e.webp";
          const v19Close = document.getElementById('v19-pk-close');
          if (v19Close) v19Close.addEventListener('click', (e) => {
            e.stopPropagation();
            closePolsekMelatiModal(false);
          });
          window._v19SyncPolsekUi = function() {
            const h = (typeof G.streetCrimeState !== 'undefined') ? (G.streetCrimeState.heat || 0) : 0;
            const fineAmt = getFineAmount();
            const lfDoneToday = polsekState.lastLostFoundDay === G.sim.day;
            const patrol = !!polsekState.patrolStopActive;

            const mn = document.getElementById('v19-pk-money');
            if (mn) {
              if (typeof G.syncModalWalletPill === 'function') {
                G.syncModalWalletPill(mn);
              } else {
                const v = Number(G.sim.money) || 0;
                mn.textContent = v >= 1000000000
                  ? ('Rp ' + (v / 1000000000).toFixed(1).replace(/\.0$/, '') + 'M')
                  : ('Rp ' + Math.round(v).toLocaleString('id-ID'));
              }
            }

            const ht = document.getElementById('v19-pk-heat-top');
            const sr = document.getElementById('v19-pk-siren-ic');
            const dd = document.getElementById('v19-pk-dock-dot');
            const dh = document.getElementById('v19-pk-dock-heat');
            const heatLabel = h >= 3 ? 'DPO' : (h === 2 ? 'Dicari' : (h === 1 ? 'Waspada' : 'Aman'));
            if (ht) ht.textContent = 'Heat ' + h + '/3';
            if (dh) dh.textContent = 'Heat: ' + h + '/3 (' + heatLabel + ')';
            if (sr) {
              sr.classList.toggle('is-warn', h === 1);
              sr.classList.toggle('is-danger', h >= 2);
            }
            if (dd) {
              dd.classList.toggle('is-warn', h === 1);
              dd.classList.toggle('is-danger', h >= 2);
            }

            const st = document.getElementById('v19-pk-skck-top');
            const ds = document.getElementById('v19-pk-dock-skck');
            if (st) st.textContent = polsekState.skckOwned ? 'SKCK Aktif' : 'SKCK Belum';
            if (ds) ds.textContent = polsekState.skckOwned ? 'SKCK: Aktif (+15% KosJek)' : 'SKCK: Belum';

            const dlf = document.getElementById('v19-pk-dock-lf');
            if (dlf) dlf.textContent = lfDoneToday ? 'Temuan: 0/1 Selesai' : 'Temuan: 1/1 Tersedia';

            // 4 Card buttons & prices
            const bLf = document.getElementById('v19-pk-btn-lf');
            if (bLf) {
              bLf.disabled = lfDoneToday;
              bLf.textContent = lfDoneToday ? 'Selesai' : 'Lapor';
              bLf.className = 'v19-pk-btn ' + (lfDoneToday ? 'is-muted' : 'is-green');
            }
            const bSk = document.getElementById('v19-pk-btn-skck');
            if (bSk) {
              bSk.disabled = polsekState.skckOwned;
              bSk.textContent = polsekState.skckOwned ? 'Terdaftar' : 'Urus';
              bSk.className = 'v19-pk-btn ' + (polsekState.skckOwned ? 'is-blue' : 'is-green');
            }
            const fp = document.getElementById('v19-pk-fine-price');
            const bFn = document.getElementById('v19-pk-btn-fine');
            if (fp) fp.textContent = fineAmt > 0 ? fmtRp(fineAmt) : 'Bersih';
            if (bFn) {
              bFn.disabled = (h === 0);
              bFn.textContent = h === 0 ? 'Aman' : 'Bayar';
              bFn.className = 'v19-pk-btn ' + (h === 0 ? 'is-muted' : 'is-red');
            }
            const bDt = document.getElementById('v19-pk-btn-detain');
            if (bDt) {
              const dtDisabled = (h === 0 && !patrol);
              bDt.disabled = dtDisabled;
              bDt.textContent = dtDisabled ? 'Aman' : 'Jalani';
              bDt.className = 'v19-pk-btn ' + (dtDisabled ? 'is-muted' : 'is-blue');
            }

            // Patrol stop state: hide close button & highlight speech box
            const sw = document.getElementById('v19-pk-speech-wrap');
            const cd = document.getElementById('v19-pk-close-div');
            if (sw) sw.classList.toggle('is-patrol', patrol);
            if (v19Close) v19Close.style.display = patrol ? 'none' : '';
            if (cd) cd.style.display = patrol ? 'none' : '';
          };
        })();
        const modal = document.getElementById('polsek-melati-modal');
        if (modal) {
          modal.addEventListener('click', (e) => {
            if (e.target === modal) closePolsekMelatiModal(false);
          });
          modal.querySelectorAll('[data-polsek-act]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              handlePolsekAction(btn.getAttribute('data-polsek-act'));
            });
          });
        }
        function resetPolsekState() {
          polsekState.skckOwned = false;
          polsekState.lastLostFoundDay = 0;
          polsekState.lostFoundCount = 0;
          polsekState.finesPaid = 0;
          polsekState.patrolStopActive = false;
          savePolsekState();
        }
        window.resetPolsekState = resetPolsekState;

        window.addEventListener('keydown', (e) => {
          const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
          if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
          const m = document.getElementById('polsek-melati-modal');
          if ((e.key === 'Escape' || e.code === 'KeyE') && m && m.classList.contains('open')) {
            const qris = document.getElementById('qris-pay-backdrop');
            if (qris && qris.classList.contains('open')) return;
            const bag = document.getElementById('kos-bag-backdrop');
            if (bag && bag.classList.contains('open')) return;
            if (G.phoneState && G.phoneState.open) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            closePolsekMelatiModal(false);
          }
        });

        loadPolsekState();
      })();


      const overlay = document.getElementById('loading-overlay');
      let _animStarted = false;
      const finishBoot = () => {
        if (!_animStarted) {
          _animStarted = true;
          try { if (typeof G.animate === 'function') G.animate(); } catch (_) {}
        }
        window.KosG = G;
        if (overlay) overlay.classList.add('done');
        const resumed = G.saveSlotManager && typeof G.saveSlotManager.consumeAutoplaySlot === 'function'
          ? G.saveSlotManager.consumeAutoplaySlot()
          : null;
        if (resumed) {
          if (typeof G.markSessionStarted === 'function') G.markSessionStarted(true);
          if (typeof G.setCameraPreset === 'function') G.setCameraPreset('follow', true);
          if (!G.sim.isFainting) G.sim.paused = false;
          if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
          if (typeof G.showToast === 'function') G.showToast(`Lanjut · Hari ${G.sim.day}`);
          return;
        }
        setTimeout(() => {
          if (typeof G.openMainMenu === 'function') G.openMainMenu();
          else if (typeof G.openCharSelectModal === 'function') G.openCharSelectModal();
        }, 120);
      };
      Promise.resolve()
        .then(() => runBootPreloader(G))
        .catch((err) => {
          console.warn('Boot preloader fallback:', err);
          try { prewarmInteractiveResources(); } catch (_) {}
          try { if (typeof G.loadEmbeddedCharacter === 'function') G.loadEmbeddedCharacter(); } catch (_) {}
        })
        .finally(finishBoot);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', startGameApp, { once: true });
    } else {
      requestAnimationFrame(startGameApp);
    }
}
