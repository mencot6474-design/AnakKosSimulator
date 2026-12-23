// ============================================================================
// Module: src/scenes/street/street-3d-and-kosjek.js
// Part of Anak Kos Survival Simulator — Modular Domain Architecture
// ============================================================================

import THREE from '../../engine/three-globals.js';
import { buildBlockyNPC } from '../../engine/npc-pixel-factory.js';

export function initStreet3DAndKosJek(G) {
  // Register hoisted shared functions on G
  G.resolveStreetCollision = resolveStreetCollision;
  G.getBeatDragPerfStats = getBeatDragPerfStats;
  G.saveBeatDragState = saveBeatDragState;
  G.playBeatDragStarterSfx = playBeatDragStarterSfx;
  G.stopBeatDragEngineAudio = stopBeatDragEngineAudio;
  G.tryQuickRefuelBeatDrag = tryQuickRefuelBeatDrag;
  G.saveKosJekSave = saveKosJekSave;
  G.clearKosJekMeshes = clearKosJekMeshes;
  G._getPlayerKosJekDistMeters = _getPlayerKosJekDistMeters;
  G.acceptKosJekOffer = acceptKosJekOffer;
  G.skipKosJekOffer = skipKosJekOffer;
  G.cancelCourierMission = cancelCourierMission;
  G.updateCourierMissionHud = updateCourierMissionHud;
  G.renderKosJekAppView = renderKosJekAppView;
  G.tickCourierMission = tickCourierMission;
  G.updateBeatDragHud = updateBeatDragHud;
  G.mountBeatDrag = mountBeatDrag;
  G.dismountBeatDrag = dismountBeatDrag;
  G.updateBeatDragVehicle = updateBeatDragVehicle;
  G.syncStreetLighting = syncStreetLighting;
  G.switchWorldZone = switchWorldZone;
  G.saveMbgQuotaState = saveMbgQuotaState;
  G.getMbgFreeQuotaAvailable = getMbgFreeQuotaAvailable;
  G.consumeMbgFreeQuota = consumeMbgFreeQuota;
  G.resetMbgFreeQuota = resetMbgFreeQuota;

    const streetWorld = {
      zone: 'interior', // 'interior' | 'street'
      transitioning: false,
      group: new THREE.Group(),
      colliders: [],
      interactables: [],
      vendors: [],
      lampBulbs: [],
      lampLights: [],
      shaderUniforms: [],
      swaySachets: [],
      signMats: [],
      streetSun: null,
      streetHemi: null,
      shopOpen: false,
      activeShopKey: 'warung'
    }; G.streetWorld = streetWorld;
    streetWorld.group.visible = false;
    G.scene.add(streetWorld.group);

    // Build Interior Front Exit Door ("Pintu Keluar Kos -> Jalan 100m") right behind delivery mat
    (function buildInteriorExitDoor() {
      const exitGrp = new THREE.Group();
      exitGrp.position.set(0.74, 0, 2.33);
      const matFrame = new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.72 });
      const matLeaf  = new THREE.MeshStandardMaterial({ color: 0x5c4332, roughness: 0.65 });
      const matBrassH = new THREE.MeshStandardMaterial({ color: 0xd4a853, metalness: 0.85, roughness: 0.25 });

      const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.08, 0.08), matFrame);
      frameL.position.set(-0.46, 1.04, 0);
      const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.08, 0.08), matFrame);
      frameR.position.set(0.46, 1.04, 0);
      const frameT = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.07, 0.08), matFrame);
      frameT.position.set(0, 2.08, 0);
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.86, 2.04, 0.045), matLeaf);
      leaf.position.set(0, 1.02, 0.01);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.06), matBrassH);
      handle.position.set(-0.32, 0.98, -0.04);
      const peep = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 12), matBrassH);
      peep.rotation.x = Math.PI / 2;
      peep.position.set(0, 1.52, -0.02);

      // Clean warm signboard plaque above interior exit door
      const c = document.createElement('canvas');
      c.width = 256; c.height = 64;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#231E1A'; ctx.fillRect(0, 0, 256, 64);
      ctx.strokeStyle = '#D9A05B'; ctx.lineWidth = 4; ctx.strokeRect(4, 4, 248, 56);
      ctx.fillStyle = '#F5EFE6'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('KELUAR · JALAN 100M', 128, 39);
      const plaqueTex = new THREE.CanvasTexture(c);
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.14), new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.4 }));
      plaque.position.set(0, 1.82, -0.025);
      plaque.rotation.y = Math.PI;

      exitGrp.add(frameL, frameR, frameT, leaf, handle, peep, plaque);
      G.roomGroup.add(exitGrp);
    })();

    // [Stage 3 Modularized] Procedural Street PBR Textures moved to src/engine/street-textures.js
    // [Stage 3 Modularized] Unified Blocky NPC Pixel-Art Factory moved to src/engine/npc-pixel-factory.js
    function resolveStreetCollision(nx, nz) {
      const r = G.charCtrl.radius;
      nx = THREE.MathUtils.clamp(nx, -48.5, 48.5);
      nz = THREE.MathUtils.clamp(nz, -6.1, 6.8);
      for (let i = 0; i < streetWorld.colliders.length; i++) {
        const [minX, maxX, minZ, maxZ] = streetWorld.colliders[i];
        const cx = THREE.MathUtils.clamp(nx, minX, maxX);
        const cz = THREE.MathUtils.clamp(nz, minZ, maxZ);
        const dx = nx - cx, dz = nz - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < r * r) {
          const d = Math.sqrt(dSq);
          if (d > 0.0001) {
            nx += (dx / d) * (r - d);
            nz += (dz / d) * (r - d);
          } else {
            nz = nz < (minZ + maxZ) * 0.5 ? (minZ - r) : (maxZ + r);
          }
        }
      }
      return { x: nx, z: nz };
    }

    // =========================================================================
    // MOTOR HONDA BEAT DRAG 3D (BeAT-Drag.glb) — PARKIR, NAIK & KENDARAI
    // =========================================================================
    // Verifikasi inspeksi GLB:
    //   - Ukuran raw: 1.981m (P) x 0.935m (T) x 0.649m (L), scale root 0.01
    //   - Arah hadap depan: +X (Ban_Depan di +0.73, Ban_Belakang di -0.73)
    //   - Sumbu putar lokal kedua roda: Z (maju => rotation.z -= speed*dt/R)
    //   - Radius ban: 0.26m (diameter 0.52m)
    //   - Parkir awal: x = -8.2, z = -5.15, trotoar depan Kos-Minimalis (y = 0.12)
    //     aman dari pintu kos (-4.0, -5.75), spawn (-6.0, -4.6), dan jalur bakso (z=-3.75)
    const BEAT_DRAG_SCALE = 1.0;
    const BEAT_DRAG_WHEEL_RADIUS = 0.26 * BEAT_DRAG_SCALE;
    const BEAT_DRAG_PARK_X = -8.2;
    const BEAT_DRAG_PARK_Z = -5.15;
    const BEAT_DRAG_PARK_HEADING = -0.18; // sedikit serong menghadap kanan-depan (+X/+Z)
    // Koordinat eksak hasil pengukuran BeAT-Drag.glb (scale=1.0, grounded min.y=0, hadap +X):
    //   - Handgrip kiri/kanan (node_17 pusat karet grip): X=0.455, Y=0.895, Z=±0.275
    //   - Jok (node_28) area duduk drag tuck: X=-0.155, topY=0.618 (jangkau lengan Bang Udin 0.4129m dgn siku natural)
    //   - Dek / footstep datar: X in [0.03, 0.35], topY=0.276
    const BEAT_DRAG_SEAT_LOCAL_X = -0.155;
    const BEAT_DRAG_SEAT_DROP_Y = -0.1405; // Hips Y = 0.7426, pantat tepat di seatTopY = 0.618 (BUTT_BELOW_HIPS = 0.1246)
    const BEAT_DRAG_GRIP_L = { x: 0.455, y: 0.895, z: -0.275 };
    const BEAT_DRAG_GRIP_R = { x: 0.455, y: 0.895, z:  0.275 };
    const BEAT_DRAG_DECK_TOP_Y = 0.276;

    // Konstanta lokal Bang-Udin.glb (scaled 1.72m, s = 0.383748) untuk 2-Bone Analytical IK
    const BD_IK_SCALE = 0.383748;
    const BD_IK_MODEL_OFF_Y = -0.00038;
    const BD_IK_MODEL_OFF_Z = -0.01238;
    const BD_IK_HIPS_Y = 1.57 * BD_IK_SCALE;
    const BD_IK_SH_L = new THREE.Vector3( 0.711 * BD_IK_SCALE, 1.123 * BD_IK_SCALE, 0);
    const BD_IK_SH_R = new THREE.Vector3(-0.711 * BD_IK_SCALE, 1.123 * BD_IK_SCALE, 0);
    const BD_IK_L1 = 0.59 * BD_IK_SCALE;   // 0.22641m (lengan atas)
    const BD_IK_L2 = 0.486 * BD_IK_SCALE;  // 0.18650m (lengan bawah)
    const BD_IK_REST_DIR = new THREE.Vector3(0, -1, 0);
    const BD_IK_R_CHAR_TO_BIKE = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * 0.5);
    const _bdTmp = {
      hipsBike: new THREE.Vector3(),
      spineQuatBike: new THREE.Quaternion(),
      spineQuatBikeInv: new THREE.Quaternion(),
      rxSpine: new THREE.Quaternion(),
      targetBike: new THREE.Vector3(),
      targetSp: new THREE.Vector3(),
      poleBike: new THREE.Vector3(),
      poleSp: new THREE.Vector3(),
      toT: new THREE.Vector3(),
      u: new THREE.Vector3(),
      p: new THREE.Vector3(),
      dir1: new THREE.Vector3(),
      dir2: new THREE.Vector3(),
      dir2Local: new THREE.Vector3(),
      elbow: new THREE.Vector3(),
      handIdeal: new THREE.Vector3(),
      q1: new THREE.Quaternion(),
      q1Inv: new THREE.Quaternion(),
      q2: new THREE.Quaternion()
    };

    function solveArmTwoBoneIK(armBone, forearmBone, handBone, shoulderPosSp, targetPosSp, poleDirSp) {
      if (!armBone || !forearmBone) return;
      const t = _bdTmp;
      t.toT.subVectors(targetPosSp, shoulderPosSp);
      const rawDist = t.toT.length();
      const maxR = (BD_IK_L1 + BD_IK_L2) * 0.999;
      const minR = Math.abs(BD_IK_L1 - BD_IK_L2) + 0.005;
      const d = THREE.MathUtils.clamp(rawDist, minR, maxR);
      if (rawDist > 1e-6) t.u.copy(t.toT).multiplyScalar(1 / rawDist);
      else t.u.set(0, 0, 1);

      const cosA = THREE.MathUtils.clamp(
        (BD_IK_L1 * BD_IK_L1 + d * d - BD_IK_L2 * BD_IK_L2) / (2.0 * BD_IK_L1 * d),
        -1.0, 1.0
      );
      const sinA = Math.sqrt(Math.max(0.0, 1.0 - cosA * cosA));

      // Proyeksikan pole vector tegak lurus arah bahu->grip
      const proj = poleDirSp.dot(t.u);
      t.p.copy(poleDirSp).addScaledVector(t.u, -proj);
      const pLen = t.p.length();
      if (pLen < 1e-5) {
        t.p.set(0, 0, -1);
        t.p.addScaledVector(t.u, -t.p.dot(t.u)).normalize();
      } else {
        t.p.multiplyScalar(1 / pLen);
      }

      // Arah segmen lengan atas & bawah di ruang lokal Spine
      t.dir1.copy(t.u).multiplyScalar(cosA).addScaledVector(t.p, sinA).normalize();
      t.elbow.copy(shoulderPosSp).addScaledVector(t.dir1, BD_IK_L1);
      t.handIdeal.copy(shoulderPosSp).addScaledVector(t.u, d);
      t.dir2.subVectors(t.handIdeal, t.elbow).normalize();

      // Assignment quaternion absolut (=, TANPA += kumulatif!)
      t.q1.setFromUnitVectors(BD_IK_REST_DIR, t.dir1);
      armBone.quaternion.copy(t.q1);

      t.q1Inv.copy(t.q1).invert();
      t.dir2Local.copy(t.dir2).applyQuaternion(t.q1Inv).normalize();
      t.q2.setFromUnitVectors(BD_IK_REST_DIR, t.dir2Local);
      forearmBone.quaternion.copy(t.q2);

      if (handBone) {
        handBone.rotation.set(0.12, 0, 0);
      }
    }

    const vehicleState = {
      loaded: false,
      riding: false,
      group: new THREE.Group(),
      model: null,
      frontWheel: null,
      rearWheel: null,
      interactObj: null,
      x: BEAT_DRAG_PARK_X,
      y: 0.12,
      z: BEAT_DRAG_PARK_Z,
      heading: BEAT_DRAG_PARK_HEADING, // rad, 0 = menghadap +X, + = belok kiri (-Z)
      speed: 0,        // m/s (+ maju, - mundur)
      steerAngle: 0,   // -1 .. +1
      leanRoll: 0,     // miring kiri/kanan (rotation.x pada motor hadap +X)
      tuckFactor: 0,   // 0 = drag idle siap start -> 1 = drag tuck penuh
      brakeFactor: 0,  // 0..1 reaksi inersia pengereman
      isBoosting: false,
      handbrake: false,
      wheelAngle: 0,
      radius: 0.78,
      prevOrbitRadius: 4.8
    }; G.vehicleState = vehicleState;
    vehicleState.group.name = 'BeAT_Drag_Vehicle';
    vehicleState.group.position.set(vehicleState.x, vehicleState.y, vehicleState.z);
    vehicleState.group.rotation.order = 'YXZ';
    vehicleState.group.rotation.set(0, vehicleState.heading, 0);
    streetWorld.group.add(vehicleState.group);

    vehicleState.interactObj = {
      id: 'beatDragMoto',
      label: 'Naik BeAT Drag',
      pos: new THREE.Vector3(vehicleState.x, 1.05, vehicleState.z),
      radius: 2.35
    };
    streetWorld.interactables.push(vehicleState.interactObj);

    // =========================================================================
    // POLISH PACK v12.20:
    //  1) Fuel & localStorage persistence (+ anti-softlock mode dorong 6 km/j)
    //  2) Procedural Web Audio matic engine synth, starter, brake screech
    //  3) Exhaust smoke object pool (14 puffs, zero per-frame alloc)
    //  4) Auto night headlight cone & emissive lens (no extra shadow maps)
    //  5) Side mission "Antar Paket Kilat" with warm 3D beacon & reward
    // =========================================================================
    const BEAT_DRAG_STORAGE_KEY = 'anak_kos_beat_drag_v1';
    const BEAT_DRAG_TUNE_CATALOG = [
      {
        id: 'cvt',
        name: 'Upgrade CVT & Kirian',
        price: 120000,
        desc: 'Akselerasi responsif · Top speed ~29→36 km/j, Boost ~45→54 km/j',
        badge: 'Top Speed'
      },
      {
        id: 'injeksi',
        name: 'Injeksi & Tangki Irit',
        price: 95000,
        desc: 'Konsumsi BBM berkurang 35% lebih hemat untuk narik KosJek',
        badge: 'Hemat 35%'
      },
      {
        id: 'ban',
        name: 'Ban Grip Drag',
        price: 80000,
        desc: 'Handling/belok lebih lincah (+26%) & rem makin pakem (+28%)',
        badge: 'Handling'
      },
      {
        id: 'knalpot',
        name: 'Knalpot Racing Adem',
        price: 145000,
        desc: 'Top speed +4 km/j tambahan + suara mesin matic lebih dalam',
        badge: '+4 km/j'
      }
    ]; G.BEAT_DRAG_TUNE_CATALOG = BEAT_DRAG_TUNE_CATALOG;
    vehicleState.fuel = 100;
    vehicleState.emptyWarned = false;
    vehicleState._saveTimer = 0;
    vehicleState.tuneUps = { cvt: false, injeksi: false, ban: false, knalpot: false };

    function getBeatDragPerfStats() {
      const t = vehicleState.tuneUps || {};
      const hasCvt = !!t.cvt;
      const hasInjeksi = !!t.injeksi;
      const hasBan = !!t.ban;
      const hasKnalpot = !!t.knalpot;
      const knalpotBonus = hasKnalpot ? (4.0 / 3.6) : 0; // +4 km/j in m/s
      const normalMaxMs = (hasCvt ? 10.0 : 8.0) + knalpotBonus;
      const boostMaxMs = (hasCvt ? 15.0 : 12.5) + knalpotBonus;
      const accelNormal = hasCvt ? 7.9 : 6.2;
      const accelBoost = hasCvt ? 12.2 : 9.5;
      const fuelDrainMult = hasInjeksi ? 0.65 : 1.0;
      const steerMult = hasBan ? 1.26 : 1.0;
      const brakeMult = hasBan ? 1.28 : 1.0;
      const level = (hasCvt ? 1 : 0) + (hasInjeksi ? 1 : 0) + (hasBan ? 1 : 0) + (hasKnalpot ? 1 : 0);
      return {
        hasCvt, hasInjeksi, hasBan, hasKnalpot,
        normalMaxMs, boostMaxMs, accelNormal, accelBoost,
        fuelDrainMult, steerMult, brakeMult, level,
        normalKmh: Math.round(normalMaxMs * 3.6),
        boostKmh: Math.round(boostMaxMs * 3.6)
      };
    }

    function loadBeatDragSave() {
      try {
        const raw = localStorage.getItem(BEAT_DRAG_STORAGE_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);
        if (!data || typeof data !== 'object') return;
        if (typeof data.fuel === 'number' && Number.isFinite(data.fuel)) {
          vehicleState.fuel = THREE.MathUtils.clamp(data.fuel, 0, 100);
        }
        if (data.tuneUps && typeof data.tuneUps === 'object') {
          vehicleState.tuneUps = {
            cvt: !!data.tuneUps.cvt,
            injeksi: !!data.tuneUps.injeksi,
            ban: !!data.tuneUps.ban,
            knalpot: !!data.tuneUps.knalpot
          };
        }
        if (typeof data.x === 'number' && Number.isFinite(data.x) &&
            typeof data.z === 'number' && Number.isFinite(data.z)) {
          const sx = THREE.MathUtils.clamp(data.x, -46.5, 46.5);
          const sz = THREE.MathUtils.clamp(data.z, -5.65, 6.25);
          vehicleState.x = sx;
          vehicleState.z = sz;
          vehicleState.y = (sz <= -3.08 || sz >= 4.38) ? 0.12 : 0.01;
          if (typeof data.heading === 'number' && Number.isFinite(data.heading)) {
            vehicleState.heading = data.heading;
          }
          vehicleState.group.position.set(vehicleState.x, vehicleState.y, vehicleState.z);
          vehicleState.group.rotation.order = 'YXZ';
          vehicleState.group.rotation.set(0, vehicleState.heading, 0);
          if (vehicleState.interactObj) {
            vehicleState.interactObj.pos.set(vehicleState.x, 1.05, vehicleState.z);
          }
        }
      } catch (err) {
        console.warn('[BeAT-Drag] Gagal baca localStorage:', err);
      }
    }

    function saveBeatDragState() {
      try {
        localStorage.setItem(BEAT_DRAG_STORAGE_KEY, JSON.stringify({
          fuel: Math.round(vehicleState.fuel * 10) / 10,
          x: Math.round(vehicleState.x * 100) / 100,
          z: Math.round(vehicleState.z * 100) / 100,
          heading: Math.round(vehicleState.heading * 1000) / 1000,
          tuneUps: vehicleState.tuneUps || { cvt: false, injeksi: false, ban: false, knalpot: false }
        }));
      } catch (_) {}
    }

    loadBeatDragSave();

    // --- 2) Procedural Web Audio Matic Engine Synth ---
    const beatDragAudio = {
      osc1: null,
      osc2: null,
      filter: null,
      gain: null,
      noiseBuf: null,
      active: false,
      brakeCooldown: 0
    };

    function _ensureEngineAudioNodes() {
      if (!G.sim.soundOn) return false;
      try {
        const ctx = G.getAudioCtx();
        if (!ctx) return false;
        if (!beatDragAudio.osc1) {
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          const g2 = ctx.createGain();

          osc1.type = 'triangle';
          osc2.type = 'sawtooth';
          osc1.frequency.value = 58;
          osc2.frequency.value = 116;

          filter.type = 'lowpass';
          filter.frequency.value = 240;
          filter.Q.value = 1.6;

          g2.gain.value = 0.22;
          gain.gain.value = 0.0001;

          osc1.connect(filter);
          osc2.connect(g2);
          g2.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);

          osc1.start();
          osc2.start();

          beatDragAudio.osc1 = osc1;
          beatDragAudio.osc2 = osc2;
          beatDragAudio.filter = filter;
          beatDragAudio.gain = gain;
          beatDragAudio.active = true;
        }
        if (!beatDragAudio.noiseBuf) {
          const len = Math.floor(ctx.sampleRate * 0.22);
          const buf = ctx.createBuffer(1, len, ctx.sampleRate);
          const ch = buf.getChannelData(0);
          for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
          beatDragAudio.noiseBuf = buf;
        }
        return true;
      } catch (_) {
        return false;
      }
    }

    function playBeatDragStarterSfx() {
      if (!G.sim.soundOn) return;
      try {
        const ctx = G.getAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(62, now + 0.24);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.055, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.30);
      } catch (_) {}
    }

    function playBeatDragBrakeScreech() {
      if (!G.sim.soundOn || beatDragAudio.brakeCooldown > 0 || !beatDragAudio.noiseBuf) return;
      try {
        const ctx = G.getAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = beatDragAudio.noiseBuf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1850, now);
        bp.frequency.exponentialRampToValueAtTime(1150, now + 0.16);
        bp.Q.value = 3.8;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.032, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        src.connect(bp);
        bp.connect(g);
        g.connect(ctx.destination);
        src.start(now);
        beatDragAudio.brakeCooldown = 0.42;
      } catch (_) {}
    }

    function stopBeatDragEngineAudio() {
      if (!beatDragAudio.gain || !G.audioCtx) return;
      try {
        beatDragAudio.gain.gain.setTargetAtTime(0.0001, G.audioCtx.currentTime, 0.06);
      } catch (_) {}
    }

    function updateBeatDragEngineAudio(dt, throttleActive, isBoosting, isBraking) {
      if (beatDragAudio.brakeCooldown > 0) beatDragAudio.brakeCooldown = Math.max(0, beatDragAudio.brakeCooldown - dt);
      const shouldRun = vehicleState.riding && streetWorld.zone === 'street' && !G.sim.paused && G.sim.soundOn && vehicleState.fuel > 0;
      if (!shouldRun) {
        stopBeatDragEngineAudio();
        return;
      }
      if (!_ensureEngineAudioNodes() || !G.audioCtx) return;
      const now = G.audioCtx.currentTime;
      const spdAbs = Math.abs(vehicleState.speed);
      const _perf = (typeof getBeatDragPerfStats === 'function') ? getBeatDragPerfStats() : { boostMaxMs: 12.5, hasKnalpot: false };
      const spdNorm = THREE.MathUtils.clamp(spdAbs / Math.max(8, _perf.boostMaxMs), 0, 1);
      const _exhShift = _perf.hasKnalpot ? -9 : 0; // Knalpot Racing Adem: nada lebih dalam & nge-bass
      const targetFreq = (58 + _exhShift) + spdNorm * 112 + (throttleActive ? 14 : 0) + (isBoosting ? 24 : 0);
      const targetCutoff = (_perf.hasKnalpot ? 310 : 230) + spdNorm * 560 + (isBoosting ? 180 : 0);
      const _exhGain = _perf.hasKnalpot ? 1.18 : 1.0;
      const targetGain = (throttleActive ? (0.042 + spdNorm * 0.022 + (isBoosting ? 0.012 : 0)) : (0.018 + spdNorm * 0.012)) * _exhGain;

      beatDragAudio.osc1.frequency.setTargetAtTime(targetFreq, now, 0.07);
      beatDragAudio.osc2.frequency.setTargetAtTime(targetFreq * 2.0, now, 0.07);
      beatDragAudio.filter.frequency.setTargetAtTime(targetCutoff, now, 0.08);
      beatDragAudio.gain.gain.setTargetAtTime(targetGain, now, 0.09);

      if (isBraking && spdAbs > 3.8) {
        playBeatDragBrakeScreech();
      }
    }

    // --- 3) Exhaust Smoke Object Pool (zero per-frame alloc) ---
    const SMOKE_POOL_SIZE = 14;
    const smokeGeo = new THREE.SphereGeometry(0.068, 6, 5);
    const smokePool = [];
    const smokeGroup = new THREE.Group();
    smokeGroup.name = 'BeAT_Exhaust_Smoke_Pool';
    streetWorld.group.add(smokeGroup);
    for (let i = 0; i < SMOKE_POOL_SIZE; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xdfd7c8,
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(smokeGeo, mat);
      mesh.visible = false;
      smokeGroup.add(mesh);
      smokePool.push({
        mesh, mat,
        active: false, age: 0, life: 0.75,
        vx: 0, vy: 0, vz: 0, baseScale: 0.6
      });
    }
    let smokeEmitTimer = 0;
    let smokeCursor = 0;

    function clearExhaustSmoke() {
      for (let i = 0; i < smokePool.length; i++) {
        smokePool[i].active = false;
        smokePool[i].mesh.visible = false;
        smokePool[i].mat.opacity = 0;
      }
    }

    function updateExhaustSmoke(dt, throttleActive, isBoosting) {
      const canEmit = vehicleState.riding && streetWorld.zone === 'street' && !G.sim.paused && vehicleState.fuel > 0;
      if (canEmit) {
        smokeEmitTimer -= dt;
        const interval = isBoosting ? 0.045 : (throttleActive ? 0.075 : 0.24);
        if (smokeEmitTimer <= 0) {
          smokeEmitTimer = interval;
          const p = smokePool[smokeCursor];
          smokeCursor = (smokeCursor + 1) % SMOKE_POOL_SIZE;
          const cosH = Math.cos(vehicleState.heading);
          const sinH = Math.sin(vehicleState.heading);
          // Rear-right exhaust tip in local bike space: (-0.88, 0.30, 0.20)
          const lx = -0.88, lz = 0.20;
          const wx = vehicleState.x + cosH * lx + sinH * lz;
          const wz = vehicleState.z - sinH * lx + cosH * lz;
          p.active = true;
          p.age = 0;
          p.life = isBoosting ? 0.85 : (throttleActive ? 0.72 : 0.58);
          p.baseScale = isBoosting ? 0.85 : (throttleActive ? 0.68 : 0.48);
          const backSpd = isBoosting ? 2.4 : (throttleActive ? 1.6 : 0.7);
          p.vx = -cosH * backSpd + (Math.random() - 0.5) * 0.28;
          p.vy = 0.38 + Math.random() * 0.24;
          p.vz = sinH * backSpd + (Math.random() - 0.5) * 0.28;
          p.mesh.position.set(wx, vehicleState.y + 0.30, wz);
          p.mesh.scale.setScalar(p.baseScale);
          p.mat.opacity = isBoosting ? 0.38 : (throttleActive ? 0.30 : 0.16);
          p.mesh.visible = true;
        }
      }
      for (let i = 0; i < smokePool.length; i++) {
        const p = smokePool[i];
        if (!p.active) continue;
        p.age += dt;
        if (p.age >= p.life) {
          p.active = false;
          p.mesh.visible = false;
          continue;
        }
        const t = p.age / p.life;
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        p.mesh.position.z += p.vz * dt;
        p.mesh.scale.setScalar(p.baseScale * (1 + t * 2.1));
        p.mat.opacity = (1 - t) * (1 - t) * 0.34;
      }
    }

    // --- 4) Auto Night Headlight Cone & Emissive Lens (no extra shadows!) ---
    const headlightGrp = new THREE.Group();
    headlightGrp.name = 'BeAT_Headlight_FX';
    const hlLensMat = new THREE.MeshBasicMaterial({
      color: 0xfff4d6,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    const hlLens = new THREE.Mesh(new THREE.CircleGeometry(0.088, 12), hlLensMat);
    hlLens.position.set(0.84, 0.70, 0);
    hlLens.rotation.y = Math.PI * 0.5;
    headlightGrp.add(hlLens);

    const hlBeamMat = new THREE.MeshBasicMaterial({
      color: 0xffebc2,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const hlConeGeo = new THREE.ConeGeometry(0.88, 4.8, 14, 1, true);
    hlConeGeo.translate(0, -2.4, 0);
    const hlCone = new THREE.Mesh(hlConeGeo, hlBeamMat);
    hlCone.position.set(0.86, 0.70, 0);
    // Point cone along +X and tilt slightly downward toward asphalt
    hlCone.rotation.z = Math.PI * 0.5 - 0.14;
    headlightGrp.add(hlCone);
    headlightGrp.visible = false;
    vehicleState.group.add(headlightGrp);

    function syncBeatDragHeadlight(lampOn) {
      const show = (streetWorld.zone === 'street') && lampOn > 0.05;
      headlightGrp.visible = show;
      if (!show) return;
      const ridingBoost = vehicleState.riding ? 1.0 : 0.45;
      hlLensMat.opacity = Math.min(0.92, lampOn * 0.90 * ridingBoost);
      hlBeamMat.opacity = Math.min(0.20, lampOn * 0.18 * ridingBoost);
    }

    // --- 4b) Refuel Helper (Warung Madura / Bengkel Jaya) ---
    function getNearbyFuelStation() {
      const px = vehicleState.riding ? vehicleState.x : (G.charCtrl && G.charCtrl.pos ? G.charCtrl.pos.x : 999);
      const pz = vehicleState.riding ? vehicleState.z : (G.charCtrl && G.charCtrl.pos ? G.charCtrl.pos.z : 999);
      const dWarung = Math.hypot(px - 5.2, pz - (-5.2));
      const dBengkel = Math.hypot(px - 16.5, pz - (-5.2));
      if (dWarung <= 5.2) return { name: 'Warung Madura', dist: dWarung };
      if (dBengkel <= 5.4) return { name: 'Bengkel Jaya', dist: dBengkel };
      return null;
    }

    function refuelBeatDrag(amount, cost, sourceLabel) {
      if (vehicleState.fuel >= 99.5) {
        G.showToast('Bensin BeAT Drag sudah penuh (100%)!');
        return false;
      }
      if (G.sim.money < cost) {
        G.showToast(`Saldo kurang! Butuh ${G.formatRp(cost)} untuk isi bensin.`);
        return false;
      }
      G.sim.money -= cost;
      G.sim.spentToday = (G.sim.spentToday || 0) + cost;
      vehicleState.fuel = Math.min(100, vehicleState.fuel + amount);
      vehicleState.emptyWarned = false;
      saveBeatDragState();
      G.updateSimHUD();
      updateBeatDragHud();
      G.playTone(580, 0.09, 'sine', 0.055);
      G.showToast(`Isi bensin di ${sourceLabel}! BBM kini ${Math.round(vehicleState.fuel)}%`);
      return true;
    }

    function tryQuickRefuelBeatDrag() {
      if (streetWorld.zone !== 'street' || G.sim.paused) return;
      const st = getNearbyFuelStation();
      if (!st) return;
      if (vehicleState.fuel >= 99.5) {
        G.showToast('Bensin BeAT Drag sudah penuh (100%)!');
        return;
      }
      if (G.sim.money >= 10000) {
        refuelBeatDrag(100, 10000, st.name);
      } else if (G.sim.money >= 5000) {
        refuelBeatDrag(50, 5000, st.name);
      } else {
        G.showToast('Saldo kurang untuk beli bensin (min. Rp 5.000). Mode dorong tetap aktif!');
      }
    }

    // --- 5) KOSJEK DRIVER APP: KosRide (3D Penumpang Bonceng) & KosSend (3D Paket Kurir) ---
    // Pengukuran eksak BeAT-Drag.glb (grounded min.y = 0, hadap +X):
    //   - Jok (nodes[28]): X in [-0.980, -0.080], Z in [-0.156, +0.156]
    //   - Bang Udin (pengemudi) duduk di BEAT_DRAG_SEAT_LOCAL_X = -0.155
    //   - Area belakang jok paling datar & lebar: X in [-0.500, -0.440] topY=0.7400 (halfW=0.1498),
    //     berangsur naik ke [-0.680, -0.620] topY=0.7700; behel/lampu belakang nodes[29] mulai X=-0.800
    //   - Posisi bonceng penumpang dipilih tepat di X=-0.520, Y=0.745 (0.365m di belakang Bang Udin, 0.28m depan behel!)
    const BEAT_DRAG_PILLION_X = -0.520;
    const BEAT_DRAG_PILLION_Y = 0.745;
    const BEAT_DRAG_CARGO_X = -0.540;
    const BEAT_DRAG_CARGO_Y = 0.755;

    const KOSJEK_STORAGE_KEY = 'kosjek_driver_v1';
    // Single source of truth aligned directly to Zone 0 & Zone 1 modular buildings/gerobaks
    const KOSJEK_LOCATIONS = [
      { id: 'kos',      name: 'Kos Melati 04',      zone: 0, xNorm: 0.215, worldX: Math.round(0.215 * 1280), x: -4.0,  z: -4.85 },
      { id: 'bakso',    name: 'Bakso Mas Joko',     zone: 0, xNorm: 0.432, worldX: Math.round(0.432 * 1280), x: -14.0, z: -3.75 },
      { id: 'warung',   name: 'Warung Madura',      zone: 0, xNorm: 0.625, worldX: Math.round(0.625 * 1280), x: 5.2,   z: -4.85 },
      { id: 'gorengan', name: 'Gorengan Ibu',       zone: 0, xNorm: 0.855, worldX: Math.round(0.855 * 1280), x: 10.5,  z: -3.75 },
      { id: 'kopdes',   name: 'Kopdes Merah Putih', zone: 1, xNorm: 0.195, worldX: Math.round(0.195 * 1280), x: 28.3,  z: -4.85 },
      { id: 'mbg',      name: 'Dapur Sentra MBG',   zone: 1, xNorm: 0.505, worldX: Math.round(0.505 * 1280), x: -17.6, z: -4.85 },
      { id: 'bengkel',  name: 'Bengkel Jaya',       zone: 1, xNorm: 0.815, worldX: Math.round(0.815 * 1280), x: 16.5,  z: -4.85 },
      { id: 'rs_melati',name: 'Klinik & RS Melati', zone: 2, xNorm: 0.175, worldX: Math.round(0.175 * 1280), x: 24.0,  z: -4.85 },
      { id: 'polsek',   name: 'Polsek Melati',      zone: 2, xNorm: 0.495, worldX: Math.round(0.495 * 1280), x: 32.0,  z: -4.85 },
      { id: 'showroom', name: 'Showroom Jaya',      zone: 2, xNorm: 0.840, worldX: Math.round(0.840 * 1280), x: 40.0,  z: -4.85 }
    ];

    const KOSJEK_FOOD_PRESETS = [
      { item: 'Bakso Urat + Teh',      shopId: 'bakso',    customer: 'Sari (Kos Melati)',     avatarBg: '#c9562e' },
      { item: 'Gorengan Campur 10rb',  shopId: 'gorengan', customer: 'Fajar (Bengkel Jaya)',  avatarBg: '#d97706' },
      { item: 'Nasi Bungkus & Es Teh', shopId: 'warung',   customer: 'Budi (Kos Melati)',     avatarBg: '#b8532a' },
      { item: 'Paket Sembako Hemat',   shopId: 'kopdes',   customer: 'Rina (Warung Madura)',  avatarBg: '#a93226' },
      { item: 'Paket Makan Bergizi',   shopId: 'mbg',      customer: 'Dodi (Kopdes M. Putih)',avatarBg: '#2c7a4b' },
      { item: 'Bubur & Teh Hangat',    shopId: 'bakso',    customer: 'Suster Nita (RS Melati)',avatarBg: '#0f766e' },
      { item: 'Kopi Hitam & Gorengan', shopId: 'gorengan', customer: 'Bripka Budi (Polsek)',   avatarBg: '#1d4ed8' },
      { item: 'Nasi Kotak & Air Mineral', shopId: 'mbg',   customer: 'Mas Dani (Showroom Jaya)',avatarBg: '#b45309' }
    ];

    const KOSJEK_PASSENGER_PRESETS = [
      { name: 'Rina',  role: 'Mahasiswi',   shirt: 0x9ab39e, torsoVariant: 'cardigan', pants: 0x3b4d63, pantsVariant: 'denim', hair: 0x2b1e16, hairStyle: 'hijab',    hijabColor: 0xeadcd2, skin: 0xdcb08a, helmet: 0x149a28, bagStyle: 'sling',    bag: 0xd9b89c, blush: true,  shoes: 0x4d5d53, shoeStyle: 'sneaker', avatarBg: '#c95367' },
      { name: 'Dodi',  role: 'Staf Kantor', shirt: 0x3b6fa0, torsoVariant: 'tee',      pants: 0x2c3036, pantsVariant: 'twill', hair: 0x1e1a18, hairStyle: 'cepak',    hat: 'cap', hatColor: 0x234466, hatAccent: 0xe8edf2, skin: 0xc9966f, helmet: 0x0e8a20, bagStyle: null,       bag: 0x4b5563, shoes: 0x232220, shoeStyle: 'sneaker', avatarBg: '#2e5d8a' },
      { name: 'Budi',  role: 'Anak Kos',    shirt: 0xdfe6ee, torsoVariant: 'shirt',    pants: 0x363b42, pantsVariant: 'denim', hair: 0x191512, hairStyle: 'neat',     glasses: true, skin: 0xc48e66, helmet: 0x00880f, bagStyle: 'sling',    bag: 0x5c4632, shoes: 0x252220, shoeStyle: 'sneaker', avatarBg: '#4f6e42' },
      { name: 'Sari',  role: 'Barista',     shirt: 0xc96c4c, torsoVariant: 'cardigan', innerShirt: 0xf4eee6, pants: 0x2d3a35, pantsVariant: 'twill', hair: 0x302016, hairStyle: 'ponytail', skin: 0xe0b692, helmet: 0x16902a, bagStyle: null, bag: 0x734930, blush: true, shoes: 0x8f5b44, shoeStyle: 'sneaker', avatarBg: '#b87f20' },
      { name: 'Fajar', role: 'Teknisi',     shirt: 0xd9a838, torsoVariant: 'hoodie',   pants: 0x2f3830, pantsVariant: 'twill', hair: 0x171412, hairStyle: 'textured', skin: 0xc49068, helmet: 0x127820, bagStyle: 'backpack', bag: 0x444b3c, shoes: 0x282624, shoeStyle: 'sneaker', avatarBg: '#7a2f2f' }
    ];

    const KOSJEK_PARCEL_PRESETS = [
      { item: 'Dokumen Kantor',   sender: 'Pak Hendra', color: 0xd4b282, tape: 0x3b6fa0, size: [0.34, 0.14, 0.28] },
      { item: 'Kopi Susu 2 Cup',  sender: 'Kedai Rindu', color: 0xf0eadc, tape: 0x149a28, size: [0.28, 0.24, 0.24] },
      { item: 'Paket Skincare',   sender: 'Rina Olshop', color: 0xe6b8be, tape: 0xc95367, size: [0.26, 0.18, 0.24] },
      { item: 'Sparepart Motor',  sender: 'Bengkel Jaya', color: 0xc89f6d, tape: 0x3c434d, size: [0.34, 0.22, 0.30] },
      { item: 'Bekal Makan',      sender: 'Dapur MBG',   color: 0xd9a76a, tape: 0xc97a00, size: [0.30, 0.22, 0.26] }
    ];

    const kosjekState = {
      online: false,
      filter: 'all',          // 'all' | 'ride' | 'send'
      tab: 'order',           // 'order' | 'stats'
      waitTimer: 4.5,
      pendingOffer: null,     // { id, type, preset, pickup, dropoff, dist, fare, bonusPay, offerTimer, offerMax }
      activeOrder: null,      // { id, type, phase: 'pickup'|'dropoff', preset, pickup, dropoff, dist, fare, bonusPay, bonusTimer, bumps, completingLock }
      rating: 4.85,
      completedCount: 0,
      todayEarnings: 0,
      history: [],
      npcMesh: null,
      npcState: 'hidden',     // 'hidden' | 'waiting' | 'riding' | 'thanks'
      npcThanksTimer: 0,
      parcelMesh: null,
      parcelState: 'hidden'   // 'hidden' | 'waiting' | 'strapped'
    }; G.kosjekState = kosjekState;

    // Compatibility alias so existing code checks keep working seamlessly
    const courierState = {
      get active() { return !!kosjekState.activeOrder; },
      get completedCount() { return kosjekState.completedCount; }
    };

    function loadKosJekSave() {
      try {
        const raw = localStorage.getItem(KOSJEK_STORAGE_KEY);
        if (!raw) return;
        const d = JSON.parse(raw);
        if (!d || typeof d !== 'object') {
          localStorage.removeItem(KOSJEK_STORAGE_KEY);
          return;
        }
        if (typeof d.rating === 'number' && Number.isFinite(d.rating)) kosjekState.rating = Math.min(5.0, Math.max(4.5, d.rating));
        if (typeof d.completedCount === 'number' && Number.isFinite(d.completedCount)) kosjekState.completedCount = Math.max(0, Math.floor(d.completedCount));
        if (typeof d.todayEarnings === 'number' && Number.isFinite(d.todayEarnings)) kosjekState.todayEarnings = Math.max(0, Math.floor(d.todayEarnings));
        if (Array.isArray(d.history)) {
          kosjekState.history = d.history.filter(h => h && typeof h === 'object' && h.title).slice(0, 5);
        }
        if (d.filter === 'all' || d.filter === 'food' || d.filter === 'ride' || d.filter === 'send') kosjekState.filter = d.filter;
        else kosjekState.filter = 'all';
      } catch (e) {
        try { localStorage.removeItem(KOSJEK_STORAGE_KEY); } catch (_) {}
      }
    }
    function saveKosJekSave() {
      try {
        localStorage.setItem(KOSJEK_STORAGE_KEY, JSON.stringify({
          rating: Number(kosjekState.rating.toFixed(2)),
          completedCount: kosjekState.completedCount,
          todayEarnings: kosjekState.todayEarnings,
          history: kosjekState.history.slice(0, 5),
          filter: kosjekState.filter
        }));
      } catch (e) {}
    }
    loadKosJekSave();

    // Soft 3D beacon (green pickup / amber dropoff, zero shadow cost)
    const courierBeacon = new THREE.Group();
    courierBeacon.name = 'KosJek_Beacon_FX';
    const beaconRingMat = new THREE.MeshBasicMaterial({
      color: 0x18a33a, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false
    });
    const beaconRing = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.24, 28), beaconRingMat);
    beaconRing.rotation.x = -Math.PI * 0.5;
    beaconRing.position.y = 0.06;
    courierBeacon.add(beaconRing);

    const beaconColMat = new THREE.MeshBasicMaterial({
      color: 0x26c24a, side: THREE.DoubleSide, transparent: true, opacity: 0.22,
      depthWrite: false, blending: THREE.AdditiveBlending
    });
    const beaconCol = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.78, 4.2, 14, 1, true), beaconColMat);
    beaconCol.position.y = 2.15;
    courierBeacon.add(beaconCol);
    courierBeacon.visible = false;
    streetWorld.group.add(courierBeacon);

    function _setBeaconColor(isPickup) {
      beaconRingMat.color.setHex(isPickup ? 0x18a33a : 0xf2b857);
      beaconColMat.color.setHex(isPickup ? 0x35d058 : 0xf2c874);
    }

    function _getCourierTargetWorldPos(dest) {
      if (dest && dest.dynamicVendor && streetWorld.vendors) {
        const v = streetWorld.vendors.find(it => it.interactObj && it.interactObj.id === dest.dynamicVendor);
        if (v && v.group) return { x: v.group.position.x, z: v.group.position.z };
      }
      return { x: dest.x, z: dest.z };
    }

    // Authentic Indonesian Ojol "Ting-Tong!" Web Audio notification SFX
    function playKosJekDingDongSfx() {
      if (!G.sim.soundOn) return;
      G.playTone(880, 0.12, 'triangle', 0.075);
      setTimeout(() => G.playTone(1174.66, 0.18, 'triangle', 0.07), 110);
      setTimeout(() => G.playTone(1567.98, 0.26, 'sine', 0.065), 240);
    }

    // --- Helper 3D: Blocky Passenger NPC (memakai buildBlockyNPC, 100% serasi Bang-Udin.glb!) ---
    function buildPassengerNPC(preset) {
      const g = new THREE.Group();
      g.name = 'KosJek_Passenger_' + preset.name;

      // Bang-Udin / buildBlockyNPC menghadap +Z -> putar +PI/2 di inner rig agar menghadap +X (selaras BeAT-Drag.glb!)
      const rig = buildBlockyNPC({
        name: 'Passenger_' + preset.name,
        skin: preset.skin,
        shirt: preset.shirt,
        torsoVariant: preset.torsoVariant || 'tee',
        innerShirt: preset.innerShirt !== undefined ? preset.innerShirt : null,
        pants: preset.pants,
        pantsVariant: preset.pantsVariant || 'twill',
        shoes: preset.shoes !== undefined ? preset.shoes : 0x262626,
        shoeStyle: preset.shoeStyle || 'sneaker',
        hair: preset.hair,
        hairStyle: preset.hairStyle || 'cepak',
        hijabColor: preset.hijabColor || 0xeadcd2,
        hat: preset.hat || null,
        hatColor: preset.hatColor || 0x234466,
        hatAccent: preset.hatAccent !== undefined ? preset.hatAccent : 0xe8c45e,
        glasses: Boolean(preset.glasses),
        blush: Boolean(preset.blush),
        bagStyle: preset.bagStyle || null,
        bagColor: preset.bag || 0x6b5340,
        helmetColor: preset.helmet || 0x00880f,
        scale: 0.94
      });
      rig.rotation.y = Math.PI * 0.5;
      g.add(rig);

      g.userData = { rig, bones: rig.userData };
      setPassengerPose(g, 'wave', 0);
      return g;
    }

    function setPassengerPose(npc, mode, t = 0) {
      if (!npc || !npc.userData || !npc.userData.bones) return;
      const b = npc.userData.bones;
      if (mode === 'riding') {
        b.hairGroup.visible = false;
        b.helmetGroup.visible = true;
        // Duduk di jok belakang BeAT Drag (rotasi absolut tanpa +=)
        b.hips.position.set(0, 0.05, 0);
        b.hips.rotation.set(0, 0, 0);
        b.spine.rotation.set(0.20, 0, 0);     // condong halus ke depan (+Z lokal rig -> +X motor)
        b.head.rotation.set(-0.16, 0, 0);     // tatapan lurus depan

        // Kaki membuka melewati jok belakang (halfW = 0.15m) & menekuk ke footstep
        b.thighL.rotation.set(-1.18, 0, 0.24);
        b.shinL.rotation.set(1.26, 0, 0);
        b.thighR.rotation.set(-1.18, 0, -0.24);
        b.shinR.rotation.set(1.26, 0, 0);

        // Kedua tangan meraih maju memegang pinggang Bang Udin
        b.armL.rotation.set(-0.92, 0, -0.14);
        b.forearmL.rotation.set(-0.28, 0, 0);
        b.armR.rotation.set(-0.92, 0, 0.14);
        b.forearmR.rotation.set(-0.28, 0, 0);
      } else {
        // Berdiri di trotoar (menunggu jemputan / melambai terima kasih)
        b.hairGroup.visible = true;
        b.helmetGroup.visible = false;
        b.hips.position.set(0, b.baseHipsY, 0);
        b.hips.rotation.set(0, 0, 0);
        b.spine.rotation.set(0, 0, 0);
        b.head.rotation.set(0, Math.sin(t * 2.0) * 0.14, 0);

        b.thighL.rotation.set(0, 0, 0);
        b.shinL.rotation.set(0, 0, 0);
        b.thighR.rotation.set(0, 0, 0);
        b.shinR.rotation.set(0, 0, 0);

        // Tangan kiri santai, tangan kanan melambai lembut!
        b.armL.rotation.set(0, 0, 0.08);
        b.forearmL.rotation.set(-0.12, 0, 0);
        const wave = Math.sin(t * (mode === 'thanks' ? 7.5 : 4.8)) * 0.34;
        b.armR.rotation.set(-0.25, 0, -2.35 + wave * 0.45);
        b.forearmR.rotation.set(-0.10, 0, -0.35 + wave * 0.38);
      }
    }

    function disposeKosJekObject(obj) {
      if (!obj) return;
      if (obj.parent) obj.parent.remove(obj);
      obj.traverse(ch => {
        if (ch.isMesh) {
          if (ch.geometry && !(ch.geometry.userData && ch.geometry.userData.sharedBlocky)) ch.geometry.dispose();
          if (ch.material) {
            const _dMat = (m) => { if (m && m.dispose && !(m.userData && m.userData.sharedBlockyMat)) m.dispose(); };
            if (Array.isArray(ch.material)) ch.material.forEach(_dMat);
            else _dMat(ch.material);
          }
        }
      });
    }

    // --- Helper 3D: Kardus Paket / Tas Kurir KosSend ---
    function buildCargoParcelMesh(preset) {
      const g = new THREE.Group();
      g.name = 'KosJek_Parcel';
      const [sx, sy, sz] = preset.size || [0.32, 0.20, 0.26];
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(sx, sy, sz),
        new THREE.MeshStandardMaterial({ color: preset.color || 0xd4b282, roughness: 0.85, metalness: 0.02 })
      );
      box.position.y = sy * 0.5;
      box.castShadow = true;
      g.add(box);

      // Lakban / pita warna khas
      const tape = new THREE.Mesh(
        new THREE.BoxGeometry(sx + 0.012, 0.022, 0.055),
        new THREE.MeshStandardMaterial({ color: preset.tape || 0x149a28, roughness: 0.55, metalness: 0.05 })
      );
      tape.position.y = sy + 0.002;
      g.add(tape);

      // Tali pengikat jok hitam (tampil saat sudah diikat di jok belakang motor!)
      const straps = new THREE.Group();
      const strapMat = new THREE.MeshStandardMaterial({ color: 0x1c201c, roughness: 0.72, metalness: 0.1 });
      const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.028, sy + 0.08, sz + 0.03), strapMat);
      s1.position.set(sx * 0.22, sy * 0.5 - 0.02, 0);
      const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.028, sy + 0.08, sz + 0.03), strapMat);
      s2.position.set(-sx * 0.22, sy * 0.5 - 0.02, 0);
      straps.add(s1, s2);
      straps.visible = false;
      g.add(straps);

      g.userData = { straps };
      return g;
    }

    function clearKosJekMeshes() {
      if (kosjekState.npcMesh) {
        disposeKosJekObject(kosjekState.npcMesh);
        kosjekState.npcMesh = null;
      }
      kosjekState.npcState = 'hidden';
      if (kosjekState.parcelMesh) {
        disposeKosJekObject(kosjekState.parcelMesh);
        kosjekState.parcelMesh = null;
      }
      kosjekState.parcelState = 'hidden';
      courierBeacon.visible = false;
    }

    function _getKosJekLocById(id) {
      return KOSJEK_LOCATIONS.find(l => l.id === id) || KOSJEK_LOCATIONS[0];
    }

    function _getKosJekZoneDistMeters(locA, locB) {
      if (!locA || !locB) return 120;
      const ax = (locA.zone || 0) * 1280 + (locA.worldX || 320);
      const bx = (locB.zone || 0) * 1280 + (locB.worldX || 320);
      return Math.max(35, Math.round(Math.abs(bx - ax) * 0.22));
    }

    function _getPlayerKosJekDistMeters(loc) {
      if (!loc) return 999;
      if (typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.open) {
        const px = (G.streetMap2DState.currentZone || 0) * 1280 + (G.streetMap2DState.worldX || 0);
        const lx = (loc.zone || 0) * 1280 + (loc.worldX || 0);
        return Math.round(Math.abs(lx - px) * 0.22);
      }
      return 120;
    }

    function _generateKosJekOffer(isManualPulse = false) {
      if (kosjekState.activeOrder || kosjekState.pendingOffer) return false;
      const isNight = (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew());
      if (isNight && Math.random() > 0.33) {
        if (isManualPulse) {
          G.playTone(250, 0.08, 'sine', 0.035);
          G.showToast('Orderan lagi sepi banget jam segini, belum ada yang nyangkut...');
        }
        return false;
      }

      const openLocs = KOSJEK_LOCATIONS.filter(l => typeof G.v17IsLandmarkOpen !== 'function' || G.v17IsLandmarkOpen(l.id));
      const validLocs = openLocs.length >= 2 ? openLocs : KOSJEK_LOCATIONS;

      let type = kosjekState.filter;
      if (type !== 'food' && type !== 'ride' && type !== 'send') {
        const r = Math.random();
        type = isNight ? (r < 0.25 ? 'food' : (r < 0.72 ? 'ride' : 'send')) : (r < 0.36 ? 'food' : (r < 0.70 ? 'ride' : 'send'));
      }

      let pickup, dropoff, preset;
      const openFoodPresets = KOSJEK_FOOD_PRESETS.filter(p => typeof G.v17IsLandmarkOpen !== 'function' || G.v17IsLandmarkOpen(p.shopId));
      if (type === 'food' && !openFoodPresets.length) {
        type = 'ride';
      }

      if (type === 'food') {
        preset = openFoodPresets[Math.floor(Math.random() * openFoodPresets.length)];
        pickup = _getKosJekLocById(preset.shopId);
        const dropPool = validLocs.filter(l => l.id !== pickup.id);
        dropoff = dropPool[Math.floor(Math.random() * dropPool.length)] || validLocs[0];
      } else if (type === 'send') {
        preset = KOSJEK_PARCEL_PRESETS[Math.floor(Math.random() * KOSJEK_PARCEL_PRESETS.length)];
        let preferShop = preset.sender.includes('Bengkel') ? 'bengkel'
                       : preset.sender.includes('MBG') ? 'mbg'
                       : validLocs[Math.floor(Math.random() * validLocs.length)].id;
        if (typeof G.v17IsLandmarkOpen === 'function' && !G.v17IsLandmarkOpen(preferShop)) {
          preferShop = validLocs[Math.floor(Math.random() * validLocs.length)].id;
        }
        pickup = _getKosJekLocById(preferShop);
        const dropPool = validLocs.filter(l => l.id !== pickup.id);
        dropoff = dropPool[Math.floor(Math.random() * dropPool.length)] || validLocs[0];
      } else {
        preset = KOSJEK_PASSENGER_PRESETS[Math.floor(Math.random() * KOSJEK_PASSENGER_PRESETS.length)];
        pickup = validLocs[Math.floor(Math.random() * validLocs.length)];
        // Prefer exciting cross-zone rides 60% of the time
        const crossPool = validLocs.filter(l => l.id !== pickup.id && l.zone !== pickup.zone);
        const anyPool = validLocs.filter(l => l.id !== pickup.id);
        const pool = (crossPool.length && Math.random() < 0.62) ? crossPool : anyPool;
        dropoff = pool[Math.floor(Math.random() * pool.length)] || validLocs[0];
      }

      const crossZone = pickup.zone !== dropoff.zone;
      const dist = _getKosJekZoneDistMeters(pickup, dropoff);
      const baseFare = type === 'ride' ? 14000 : (type === 'food' ? 11000 : 12000);
      const rawFare = baseFare + dist * 35 + (crossZone ? 4000 : 0);
      const fare = Math.round((isNight ? rawFare * 1.20 : rawFare) / 1000) * 1000;
      const isBike = (typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.mode === 'bike') || (typeof vehicleState !== 'undefined' && vehicleState.riding);
      const bonusPay = isBike ? 4000 : 2500;

      kosjekState.pendingOffer = {
        id: 'KJ-' + Date.now().toString().slice(-5),
        type,
        preset,
        pickup,
        dropoff,
        crossZone,
        dist,
        fare,
        bonusPay,
        offerTimer: 18,
        offerMax: 18
      };

      playKosJekDingDongSfx();
      const sLabel = type === 'food' ? `KosFood · ${preset.item}`
                   : (type === 'ride' ? `KosRide · ${preset.name}` : `KosSend · ${preset.item}`);
      const in2dStreetNow = (typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.open && !streetWorld.shopOpen);
      if (!in2dStreetNow && typeof G.pushPhoneNotification === 'function') {
        G.pushPhoneNotification({
          app: 'kosjek',
          title: sLabel,
          desc: `${pickup.name} → ${dropoff.name} (${crossZone ? 'Lintas Zona' : 'Se-Zona'})`,
          amountText: `+${G.formatRp(fare)}`,
          footerHint: 'Ketuk untuk terima order'
        });
      }
      if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
      if (G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
      if (isManualPulse) G.showToast(`Order masuk! ${sLabel} (+${G.formatRp(fare)})`);
      return true;
    }

    function acceptKosJekOffer() {
      const offer = kosjekState.pendingOffer;
      if (!offer || kosjekState.activeOrder) return false;
      kosjekState.pendingOffer = null;
      kosjekState.activeOrder = {
        id: offer.id,
        type: offer.type,
        phase: 'pickup',
        preset: offer.preset,
        pickup: offer.pickup,
        dropoff: offer.dropoff,
        crossZone: !!offer.crossZone,
        dist: offer.dist,
        fare: offer.fare,
        bonusPay: offer.bonusPay,
        bonusTimer: Math.max(28, Math.round(offer.dist * 0.16 + 26)),
        bumps: 0,
        completingLock: false
      };

      // Only spawn heavy 3D NPC/parcel meshes when actually inside legacy 3D street mode
      const in2d = (typeof G.isStreetMap2DActive === 'function' && G.isStreetMap2DActive());
      if (!in2d && typeof clearKosJekMeshes === 'function') {
        clearKosJekMeshes();
        const pp = _getCourierTargetWorldPos(offer.pickup);
        const groundY = getStreetSurfaceY(pp.z);
        if (offer.type === 'ride') {
          const npc = buildPassengerNPC(offer.preset);
          npc.position.set(pp.x, groundY, pp.z);
          npc.rotation.y = -Math.PI * 0.5;
          streetWorld.group.add(npc);
          kosjekState.npcMesh = npc;
          kosjekState.npcState = 'waiting';
        } else {
          const parcel = buildCargoParcelMesh(offer.preset);
          parcel.position.set(pp.x, groundY, pp.z);
          streetWorld.group.add(parcel);
          kosjekState.parcelMesh = parcel;
          kosjekState.parcelState = 'waiting';
        }
        if (typeof _setBeaconColor === 'function') _setBeaconColor(true);
        courierBeacon.position.set(pp.x, 0.08, pp.z);
        courierBeacon.visible = (streetWorld.zone === 'street');
      }

      G.playTone(587.33, 0.09, 'triangle', 0.06);
      setTimeout(() => G.playTone(880, 0.12, 'triangle', 0.06), 80);
      const tTitle = offer.type === 'ride' ? offer.preset.name : offer.preset.item;
      G.showToast(`Order diterima! Jemput ${tTitle} di ${offer.pickup.name}.`);
      updateCourierMissionHud();
      if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
      if (typeof G.syncStreetMap2DZoneUI === 'function') G.syncStreetMap2DZoneUI();
      if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
      if (G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
      return true;
    }

    function skipKosJekOffer() {
      if (!kosjekState.pendingOffer) return;
      kosjekState.pendingOffer = null;
      kosjekState.waitTimer = 3.2 + Math.random() * 2.0;
      G.playTone(300, 0.07, 'sine', 0.04);
      if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
      if (G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
    }

    function cancelCourierMission(silent = false) {
      const ord = kosjekState.activeOrder;
      if (!ord) return;
      kosjekState.activeOrder = null;
      if (typeof clearKosJekMeshes === 'function') clearKosJekMeshes();
      kosjekState.rating = Math.min(5.0, Math.max(4.5, (kosjekState.rating || 4.85) - 0.03));
      kosjekState.history.unshift({
        type: ord.type,
        title: ord.type === 'ride' ? ord.preset.name : ord.preset.item,
        route: `${ord.pickup.name} → ${ord.dropoff.name}`,
        amount: 0,
        status: 'cancel'
      });
      if (kosjekState.history.length > 5) kosjekState.history.pop();
      kosjekState.waitTimer = 3.5;
      saveKosJekSave();
      if (!silent) {
        G.playTone(260, 0.1, 'sine', 0.05);
        G.showToast('Order KosJek dibatalkan. Rating sedikit turun.');
      }
      updateCourierMissionHud();
      if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
      if (typeof G.syncStreetMap2DZoneUI === 'function') G.syncStreetMap2DZoneUI();
      if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
      if (G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
    }

    function updateCourierMissionHud() {
      const box = document.getElementById('courier-mission-hud');
      const szBtn = document.getElementById('sz-mission-btn');
      const ord = kosjekState.activeOrder;
      const showPill = !!ord && streetWorld.zone === 'street' && !G.sim.paused;

      if (box) box.classList.toggle('show', showPill);
      if (szBtn) {
        szBtn.classList.toggle('is-online', kosjekState.online);
        szBtn.textContent = ord ? (ord.phase === 'pickup' ? 'Jemput' : 'Antar') : (kosjekState.online ? 'Online' : 'KosJek');
      }
      if (!showPill || !ord) return;

      const targetLoc = ord.phase === 'pickup' ? ord.pickup : ord.dropoff;
      const tp = _getCourierTargetWorldPos(targetLoc);
      const px = vehicleState.riding ? vehicleState.x : (G.charCtrl && G.charCtrl.pos ? G.charCtrl.pos.x : 0);
      const pz = vehicleState.riding ? vehicleState.z : (G.charCtrl && G.charCtrl.pos ? G.charCtrl.pos.z : 0);
      const dist = Math.hypot(tp.x - px, tp.z - pz);

      const phaseEl = document.getElementById('cm-phase');
      const arrowEl = document.getElementById('cm-arrow');
      const tgtEl = document.getElementById('cm-target');
      const distEl = document.getElementById('cm-dist');

      if (phaseEl) {
        phaseEl.textContent = ord.phase === 'pickup' ? 'JEMPUT' : 'ANTAR';
        phaseEl.classList.toggle('dropoff', ord.phase === 'dropoff');
      }
      if (arrowEl) arrowEl.textContent = tp.x >= px ? '→' : '←';
      if (tgtEl) tgtEl.textContent = `${targetLoc.name}`;
      if (distEl) distEl.textContent = `${Math.round(dist)}m`;
    }

    function _renderKosJekTimerLive() {
      const offer = kosjekState.pendingOffer;
      if (!offer || !G.phoneState.open || G.phoneState.activeApp !== 'kosjek') return;
      const tEl = document.getElementById('kj-live-timer');
      const bEl = document.getElementById('kj-live-timer-bar');
      if (tEl) tEl.textContent = `${Math.max(0, Math.ceil(offer.offerTimer))}d`;
      if (bEl) bEl.style.width = `${Math.max(0, (offer.offerTimer / offer.offerMax) * 100)}%`;
    }

    function renderKosJekAppView(bodyEl) {
      const st = kosjekState;
      const offer = st.pendingOffer;
      const ord = st.activeOrder;

      const statusCard = `
        <div class="kj-status-card ${st.online ? 'is-online' : ''}">
          <div class="kj-status-left">
            <span class="kj-dot ${st.online ? 'online' : ''}"></span>
            <div>
              <div class="kj-status-title">${st.online ? 'ONLINE · Siap Narik' : 'OFFLINE · Istirahat'}</div>
              <div class="kj-status-sub">${ord ? 'Sedang menjalankan order aktif' : (st.online ? 'Siap menerima order di Peta Jalanan 2D' : 'Aktifkan untuk mulai terima order')}</div>
            </div>
          </div>
          <button type="button" class="kj-toggle-btn ${st.online ? 'online' : ''}" id="kj-toggle-online">${st.online ? 'ONLINE' : 'OFFLINE'}</button>
        </div>
        <div class="kj-tabs">
          <button type="button" class="kj-tab-btn ${st.tab === 'order' ? 'active' : ''}" data-kj-tab="order">Order</button>
          <button type="button" class="kj-tab-btn ${st.tab === 'stats' ? 'active' : ''}" data-kj-tab="stats">Statistik (${st.rating.toFixed(2)}★)</button>
        </div>`;

      let contentHtml = '';
      if (st.tab === 'stats') {
        const histHtml = st.history.length
          ? st.history.map(h => `
              <div class="kj-hist-item">
                <div style="min-width:0;">
                  <div class="kj-hist-title">${h.type === 'food' ? 'KosFood' : (h.type === 'ride' ? 'KosRide' : 'KosSend')} · ${h.title}</div>
                  <div class="kj-hist-sub">${h.route}</div>
                </div>
                <span class="kj-hist-amt ${h.status === 'cancel' ? 'cancel' : ''}">${h.status === 'cancel' ? 'Batal' : '+' + G.formatRp(h.amount)}</span>
              </div>`).join('')
          : `<div class="kj-empty" style="padding:14px 10px;"><div class="kj-empty-sub">Belum ada riwayat order KosJek. Nyalakan ONLINE untuk mulai narik!</div></div>`;

        contentHtml = `
          <div class="kj-stat-grid">
            <div class="kj-stat-box">
              <div class="kj-stat-val" style="color:#C97A00;">${st.rating.toFixed(2)}★</div>
              <div class="kj-stat-lbl">Rating</div>
            </div>
            <div class="kj-stat-box">
              <div class="kj-stat-val">${st.completedCount}</div>
              <div class="kj-stat-lbl">Selesai</div>
            </div>
            <div class="kj-stat-box">
              <div class="kj-stat-val" style="color:#00880F;font-size:11px;">${G.formatRp(st.todayEarnings)}</div>
              <div class="kj-stat-lbl">Hari Ini</div>
            </div>
          </div>
          <div style="font-size:9.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#5D695D;padding:2px 2px 0;">5 Order Terakhir</div>
          <div class="kj-hist-list">${histHtml}</div>`;
      } else {
        const filterHtml = `
          <div class="kj-filters">
            <button type="button" class="kj-filter-btn ${st.filter === 'all' ? 'active' : ''}" data-kj-filter="all">Semua</button>
            <button type="button" class="kj-filter-btn ${st.filter === 'food' ? 'active' : ''}" data-kj-filter="food">Food</button>
            <button type="button" class="kj-filter-btn ${st.filter === 'ride' ? 'active' : ''}" data-kj-filter="ride">Ride</button>
            <button type="button" class="kj-filter-btn ${st.filter === 'send' ? 'active' : ''}" data-kj-filter="send">Send</button>
          </div>`;

        const fmtService = (t) => t === 'food' ? 'KosFood' : (t === 'ride' ? 'KosRide' : 'KosSend');
        const cardCls = (t) => t === 'food' ? 'is-food' : (t === 'send' ? 'is-send' : '');

        if (ord) {
          const isRide = ord.type === 'ride';
          const isFood = ord.type === 'food';
          const isPickup = ord.phase === 'pickup';
          const bg = isFood ? '#c9562e' : (isRide ? ord.preset.avatarBg : '#C97A00');
          const init = isFood ? 'F' : (isRide ? ord.preset.name.charAt(0) : 'K');
          const custTitle = isRide ? ord.preset.name : ord.preset.item;
          const custSub = isFood ? `Untuk: ${ord.preset.customer}` : (isRide ? `${ord.preset.role} · Penumpang` : `Pengirim: ${ord.preset.sender}`);
          const zoneLabel = ord.crossZone ? 'Lintas Zona' : 'Se-Zona';
          contentHtml = `
            <div class="kj-card ${cardCls(ord.type)}">
              <div class="kj-offer-head">
                <span class="kj-service-tag">${fmtService(ord.type)} · ${isPickup ? 'JEMPUT' : 'ANTAR'}</span>
                <span class="kj-timer-pill">${zoneLabel}</span>
              </div>
              <div class="kj-card-body">
                <div class="kj-fare-row">
                  <span class="kj-fare">${G.formatRp(ord.fare)}</span>
                  <span class="kj-dist">+Tip ${G.formatRp(ord.bonusPay)}</span>
                </div>
                <div class="kj-cust-row">
                  <div class="kj-avatar" style="background:${bg};">${init}</div>
                  <div>
                    <div class="kj-cust-name">${custTitle}</div>
                    <div class="kj-cust-sub">${custSub}</div>
                  </div>
                </div>
                <div class="kj-route">
                  <div class="kj-route-line"></div>
                  <div class="kj-stop"><span class="kj-stop-dot pick"></span><div><small>Jemput (Zona ${ord.pickup.zone})</small>${ord.pickup.name}</div></div>
                  <div class="kj-stop"><span class="kj-stop-dot drop"></span><div><small>Antar (Zona ${ord.dropoff.zone})</small>${ord.dropoff.name}</div></div>
                </div>
                <button type="button" class="kj-btn-search" id="kj-btn-goto-target">${isPickup ? 'Menuju Jemput: ' + ord.pickup.name : 'Menuju Antar: ' + ord.dropoff.name}</button>
                <button type="button" class="kj-btn kj-btn-cancel" id="kj-btn-cancel" style="margin-top:6px;">Batalkan Order</button>
              </div>
            </div>`;
        } else if (offer) {
          const isRide = offer.type === 'ride';
          const isFood = offer.type === 'food';
          const bg = isFood ? '#c9562e' : (isRide ? offer.preset.avatarBg : '#C97A00');
          const init = isFood ? 'F' : (isRide ? offer.preset.name.charAt(0) : 'K');
          const pct = Math.max(0, (offer.offerTimer / offer.offerMax) * 100);
          const zoneLabel = offer.crossZone ? 'Lintas Zona' : 'Se-Zona';
          contentHtml = `
            ${filterHtml}
            <div class="kj-card is-offer ${cardCls(offer.type)}">
              <div class="kj-offer-head">
                <span class="kj-service-tag">ORDER ${fmtService(offer.type).toUpperCase()}</span>
                <span class="kj-timer-pill" id="kj-live-timer">${Math.ceil(offer.offerTimer)}d</span>
              </div>
              <div class="kj-timer-track"><div class="kj-timer-fill" id="kj-live-timer-bar" style="width:${pct}%"></div></div>
              <div class="kj-card-body">
                <div class="kj-fare-row">
                  <span class="kj-fare">${G.formatRp(offer.fare)}</span>
                  <span class="kj-dist">${zoneLabel} · ${offer.dist}m</span>
                </div>
                <div class="kj-cust-row">
                  <div class="kj-avatar" style="background:${bg};">${init}</div>
                  <div>
                    <div class="kj-cust-name">${isRide ? offer.preset.name : offer.preset.item}</div>
                    <div class="kj-cust-sub">${isFood ? 'Untuk: ' + offer.preset.customer : (isRide ? offer.preset.role : 'Pengirim: ' + offer.preset.sender)}</div>
                  </div>
                </div>
                <div class="kj-route">
                  <div class="kj-route-line"></div>
                  <div class="kj-stop"><span class="kj-stop-dot pick"></span><div><small>Jemput (Zona ${offer.pickup.zone})</small>${offer.pickup.name}</div></div>
                  <div class="kj-stop"><span class="kj-stop-dot drop"></span><div><small>Antar (Zona ${offer.dropoff.zone})</small>${offer.dropoff.name}</div></div>
                </div>
                <div class="kj-actions">
                  <button type="button" class="kj-btn kj-btn-skip" id="kj-btn-skip">Tolak</button>
                  <button type="button" class="kj-btn kj-btn-accept" id="kj-btn-accept">Terima Order</button>
                </div>
              </div>
            </div>`;
        } else {
          contentHtml = `
            ${filterHtml}
            <div class="kj-empty">
              <div class="kj-empty-icon">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="2.8"/><circle cx="18" cy="17" r="2.8"/><path d="M6 17l3-7h5l3.5 7"/><path d="M13 10l1.5-3.5H17"/></svg>
              </div>
              <div class="kj-empty-title">${st.online ? ((typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew()) ? 'Orderan lagi sepi banget jam segini...' : 'Mencari orderan terdekat...') : 'Driver sedang OFFLINE'}</div>
              <div class="kj-empty-sub">${st.online ? ((typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew()) ? 'Jam malam (21:00–05:00): orderan hoki-hokian cuma dari titik 24 jam, tapi dapat +20% Tarif Malam.' : 'Order KosFood, KosRide & KosSend masuk otomatis saat keliling jalanan.') : 'Nyalakan ONLINE di atas untuk mulai narik di jalanan.'}</div>
              ${st.online ? `<button type="button" class="kj-btn-search" id="kj-btn-manual-search">Cari Order Sekarang</button>` : ''}
            </div>`;
        }
      }

      bodyEl.innerHTML = `<div class="kj-wrap app-anim">${statusCard}${contentHtml}</div>`;

      const tog = bodyEl.querySelector('#kj-toggle-online');
      if (tog) tog.addEventListener('click', () => {
        kosjekState.online = !kosjekState.online;
        if (kosjekState.online) {
          kosjekState.waitTimer = 1.6 + Math.random() * 1.4; // Fast 1.6–3.0s initial dispatch!
          G.playTone(660, 0.08, 'triangle', 0.05);
          G.showToast('KosJek ONLINE! Mencari order terdekat...');
        } else {
          kosjekState.pendingOffer = null;
          G.playTone(320, 0.08, 'sine', 0.04);
          G.showToast('KosJek OFFLINE. Selamat istirahat.');
        }
        updateCourierMissionHud();
        if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
        if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
        G.renderPhoneApp('kosjek');
      });

      const bSearch = bodyEl.querySelector('#kj-btn-manual-search');
      if (bSearch) bSearch.addEventListener('click', () => {
        _generateKosJekOffer(true);
      });

      const bGo = bodyEl.querySelector('#kj-btn-goto-target');
      if (bGo) bGo.addEventListener('click', () => {
        const curOrd = kosjekState.activeOrder;
        if (!curOrd) return;
        const target = curOrd.phase === 'pickup' ? curOrd.pickup : curOrd.dropoff;
        if (typeof closePhone === 'function') closePhone();
        if (streetWorld.zone !== 'street' && typeof switchWorldZone === 'function') {
          switchWorldZone('street');
          setTimeout(() => { if (typeof G.goToKosJekTarget2D === 'function') G.goToKosJekTarget2D(); }, 380);
        } else if (typeof G.goToKosJekTarget2D === 'function') {
          G.goToKosJekTarget2D();
        }
      });

      bodyEl.querySelectorAll('[data-kj-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          kosjekState.tab = btn.dataset.kjTab;
          G.renderPhoneApp('kosjek');
        });
      });

      bodyEl.querySelectorAll('[data-kj-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
          kosjekState.filter = btn.dataset.kjFilter;
          saveKosJekSave();
          G.renderPhoneApp('kosjek');
        });
      });

      const bAcc = bodyEl.querySelector('#kj-btn-accept');
      if (bAcc) bAcc.addEventListener('click', acceptKosJekOffer);
      const bSkip = bodyEl.querySelector('#kj-btn-skip');
      if (bSkip) bSkip.addEventListener('click', skipKosJekOffer);
      const bCan = bodyEl.querySelector('#kj-btn-cancel');
      if (bCan) bCan.addEventListener('click', () => cancelCourierMission(false));
    }

    function tickCourierMission(dt, nowSec) {
      // Animate "thanks" waving NPC after dropoff
      if (kosjekState.npcState === 'thanks' && kosjekState.npcMesh) {
        kosjekState.npcThanksTimer -= dt;
        setPassengerPose(kosjekState.npcMesh, 'thanks', nowSec);
        if (kosjekState.npcThanksTimer <= 0) {
          disposeKosJekObject(kosjekState.npcMesh);
          kosjekState.npcMesh = null;
          kosjekState.npcState = 'hidden';
        }
      }

      // Tick pending offer countdown & active bonus timer (runs seamlessly in 2D map!)
      if (kosjekState.activeOrder && kosjekState.activeOrder.bonusTimer > 0 && !streetWorld.shopOpen) {
        kosjekState.activeOrder.bonusTimer = Math.max(0, kosjekState.activeOrder.bonusTimer - dt);
      }
      if (kosjekState.pendingOffer) {
        if (!streetWorld.shopOpen) {
          kosjekState.pendingOffer.offerTimer -= dt;
          _renderKosJekTimerLive();
          if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
          if (kosjekState.pendingOffer.offerTimer <= 0) {
            kosjekState.pendingOffer = null;
            kosjekState.waitTimer = 3.0 + Math.random() * 2.0;
            if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
            if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
            if (G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
          }
        }
      } else if (kosjekState.online && !kosjekState.activeOrder && !streetWorld.shopOpen && streetWorld.zone === 'street') {
        // Reliable fast dispatch on Hybrid 2D map (works on foot AND faster bonus on BeAT Drag!)
        const _bike2d = (typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.mode === 'bike');
        const speedMult = (vehicleState.riding || _bike2d) ? 1.25 : 1.0;
        kosjekState.waitTimer -= dt * speedMult;
        if (kosjekState.waitTimer <= 0) {
          _generateKosJekOffer(false);
          kosjekState.waitTimer = (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew())
            ? (13.0 + Math.random() * 9.0)
            : (4.2 + Math.random() * 2.0);
        }
      }

      const ord = kosjekState.activeOrder;
      if (!ord || streetWorld.zone !== 'street' || (typeof G.isStreetMap2DActive === 'function' && G.isStreetMap2DActive())) {
        if (courierBeacon.visible) courierBeacon.visible = false;
        updateCourierMissionHud();
        return;
      }

      // Update beacon animation
      const targetLoc = ord.phase === 'pickup' ? ord.pickup : ord.dropoff;
      const tp = _getCourierTargetWorldPos(targetLoc);
      _setBeaconColor(ord.phase === 'pickup');
      courierBeacon.position.set(tp.x, 0.08, tp.z);
      courierBeacon.visible = true;
      beaconCol.rotation.y = nowSec * 1.1;
      beaconRing.scale.setScalar(0.92 + Math.sin(nowSec * 3.8) * 0.08);
      beaconColMat.opacity = 0.16 + Math.sin(nowSec * 3.2) * 0.06;

      // Waiting NPC wave animation at pickup
      if (ord.type === 'ride' && kosjekState.npcState === 'waiting' && kosjekState.npcMesh) {
        kosjekState.npcMesh.position.set(tp.x, getStreetSurfaceY(tp.z), tp.z);
        setPassengerPose(kosjekState.npcMesh, 'wave', nowSec);
      }
      // Waiting parcel gentle bob at pickup
      if (ord.type === 'send' && kosjekState.parcelState === 'waiting' && kosjekState.parcelMesh) {
        kosjekState.parcelMesh.position.set(tp.x, getStreetSurfaceY(tp.z) + 0.04 + Math.sin(nowSec * 3.0) * 0.03, tp.z);
        kosjekState.parcelMesh.rotation.y = nowSec * 0.8;
      }

      if (ord.bonusTimer > 0 && !G.sim.paused) {
        ord.bonusTimer = Math.max(0, ord.bonusTimer - dt);
      }

      const px = vehicleState.riding ? vehicleState.x : (G.charCtrl && G.charCtrl.pos ? G.charCtrl.pos.x : 0);
      const pz = vehicleState.riding ? vehicleState.z : (G.charCtrl && G.charCtrl.pos ? G.charCtrl.pos.z : 0);
      const dist = Math.hypot(tp.x - px, tp.z - pz);

      if (ord.phase === 'pickup') {
        const canPickupRide = ord.type !== 'ride' || (vehicleState.riding && Math.abs(vehicleState.speed) <= 4.6);
        if (dist <= 3.5 && canPickupRide) {
          ord.phase = 'dropoff';
          if (ord.type === 'ride' && kosjekState.npcMesh && vehicleState.group) {
            // Attach passenger directly to BeAT Drag rear pillion seat (ikut miring & nol lag!)
            vehicleState.group.add(kosjekState.npcMesh);
            kosjekState.npcMesh.position.set(BEAT_DRAG_PILLION_X, BEAT_DRAG_PILLION_Y, 0);
            kosjekState.npcMesh.rotation.set(0, 0, 0);
            setPassengerPose(kosjekState.npcMesh, 'riding', nowSec);
            kosjekState.npcState = 'riding';
          } else if (ord.type === 'send' && kosjekState.parcelMesh && vehicleState.group) {
            vehicleState.group.add(kosjekState.parcelMesh);
            kosjekState.parcelMesh.position.set(BEAT_DRAG_CARGO_X, BEAT_DRAG_CARGO_Y, 0);
            kosjekState.parcelMesh.rotation.set(0, 0, 0);
            if (kosjekState.parcelMesh.userData && kosjekState.parcelMesh.userData.straps) {
              kosjekState.parcelMesh.userData.straps.visible = true;
            }
            kosjekState.parcelState = 'strapped';
          }
          G.playTone(587.33, 0.08, 'triangle', 0.06);
          setTimeout(() => G.playTone(783.99, 0.11, 'triangle', 0.06), 80);
          G.showToast(ord.type === 'ride'
            ? `${ord.preset.name} naik bonceng! Antar ke ${ord.dropoff.name}.`
            : `Paket ${ord.preset.item} terikat di jok! Antar ke ${ord.dropoff.name}.`
          );
          updateCourierMissionHud();
          if (G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
        }
      } else if (ord.phase === 'dropoff' && dist <= 3.5 && !ord.completingLock) {
        ord.completingLock = true;
        // Mark inactive BEFORE awarding (anti-duplicate reward invariant)
        kosjekState.activeOrder = null;
        courierBeacon.visible = false;

        if (ord.type === 'ride' && kosjekState.npcMesh) {
          // Drop passenger safely on sidewalk beside motor, waving thank you
          const rightX = Math.sin(vehicleState.heading);
          const rightZ = Math.cos(vehicleState.heading);
          const dx = tp.x + rightX * 0.95;
          const dz = THREE.MathUtils.clamp(tp.z + rightZ * 0.75, -5.65, 6.2);
          streetWorld.group.add(kosjekState.npcMesh);
          kosjekState.npcMesh.position.set(dx, getStreetSurfaceY(dz), dz);
          kosjekState.npcMesh.rotation.set(0, Math.atan2(-(px - dx), pz - dz) + Math.PI * 0.5, 0);
          setPassengerPose(kosjekState.npcMesh, 'thanks', nowSec);
          kosjekState.npcState = 'thanks';
          kosjekState.npcThanksTimer = 3.6;
        }
        if (ord.type === 'send' && kosjekState.parcelMesh) {
          disposeKosJekObject(kosjekState.parcelMesh);
          kosjekState.parcelMesh = null;
          kosjekState.parcelState = 'hidden';
        }

        const gotBonus = ord.bonusTimer > 0;
        const skckTip = (window.polsekState && window.polsekState.skckOwned) ? Math.round((ord.fare || 0) * 0.15) : 0;
        const srBonus = (window.ShowroomSystem && typeof window.ShowroomSystem.getKosJekBonus === 'function') ? window.ShowroomSystem.getKosJekBonus(ord.fare || 0) : { bonus: 0, mood: 0, modeLabel: 'KosJek' };
        const wxSurge = (window.WeatherSystem && typeof window.WeatherSystem.getKosJekSurge === 'function') ? window.WeatherSystem.getKosJekSurge(ord.fare || 0) : 0;
        const socBonus = (window.SocialSystem && typeof window.SocialSystem.getKosJekTipBonus === 'function') ? window.SocialSystem.getKosJekTipBonus(ord.fare || 0) : 0;
        if (srBonus.mood > 0) G.sim.mood = Math.min(100, (G.sim.mood || 0) + srBonus.mood);
        const proBonusObj = (window.KosJekProSystem && typeof window.KosJekProSystem.onDropoff === 'function')
          ? window.KosJekProSystem.onDropoff(ord, G.STREET_MAP_2D_LANDMARKS[landmarkId])
          : { bonus: 0, label: '' };
        const totalPay = ord.fare + (gotBonus ? ord.bonusPay : 0) + skckTip + (srBonus.bonus || 0) + wxSurge + socBonus + (proBonusObj.bonus || 0);
        const ratingDelta = gotBonus ? (ord.bumps === 0 ? 0.03 : 0.01) : (ord.bumps > 1 ? -0.02 : 0.0);
        kosjekState.rating = THREE.MathUtils.clamp(kosjekState.rating + ratingDelta, 4.5, 5.0);
        kosjekState.completedCount += 1;
        kosjekState.todayEarnings += totalPay;
        kosjekState.history.unshift({
          type: ord.type,
          title: ord.type === 'ride' ? ord.preset.name : ord.preset.item,
          route: `${ord.pickup.name} → ${ord.dropoff.name}`,
          amount: totalPay,
          status: 'done'
        });
        if (kosjekState.history.length > 5) kosjekState.history.pop();
        kosjekState.waitTimer = 6.0 + Math.random() * 3.5;
        saveKosJekSave();

        G.sim.money += totalPay;
        G.sim.earnedToday = (G.sim.earnedToday || 0) + totalPay;
        if (typeof G.logPhoneTx === 'function') {
          G.logPhoneTx(
            ord.type === 'food' ? `KosFood · ${ord.preset.item}` : (ord.type === 'ride' ? `KosRide · ${ord.preset.name}` : `KosSend · ${ord.preset.item}`),
            totalPay,
            'in',
            { sender: 'KosJek Driver', ref: ord.id, isNew: true }
          );
          G.phoneState.kospayUnread = (G.phoneState.kospayUnread || 0) + 1;
        }
        G.updateSimHUD();
        updateCourierMissionHud();
        if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();

        if (typeof G.playKosPayChimeSfx === 'function') G.playKosPayChimeSfx();
        if (typeof G.pushPhoneNotification === 'function') {
          G.pushPhoneNotification({
            app: 'kospay',
            title: 'Saldo KosJek Masuk',
            desc: `${ord.type === 'ride' ? 'Antar ' + ord.preset.name : ord.preset.item} selesai (${kosjekState.rating.toFixed(2)}★)`,
            amountText: `+${G.formatRp(totalPay)}`,
            footerHint: 'Ketuk untuk buka KosPay'
          });
        }
        G.showToast(
          gotBonus
            ? `Order selesai cepat! +${G.formatRp(totalPay)} (termasuk Bonus +${G.formatRp(ord.bonusPay)})`
            : `Order selesai! +${G.formatRp(totalPay)} masuk KosPay`
        );
        if (G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
        return;
      }

      updateCourierMissionHud();
    }

    // Wire mission & refuel buttons
    const _szMissionBtn = document.getElementById('sz-mission-btn');
    if (_szMissionBtn) _szMissionBtn.addEventListener('click', (e) => { e.stopPropagation(); if (typeof G.openGtaPhone === 'function') G.openGtaPhone('kosjek', null, true); });
    const _bdMissionBtn = document.getElementById('bd-mission-btn');
    if (_bdMissionBtn) _bdMissionBtn.addEventListener('click', (e) => { e.stopPropagation(); if (typeof G.openGtaPhone === 'function') G.openGtaPhone('kosjek', null, true); });
    const _bdRefuelBtn = document.getElementById('bd-refuel-btn');
    if (_bdRefuelBtn) _bdRefuelBtn.addEventListener('click', (e) => { e.stopPropagation(); tryQuickRefuelBeatDrag(); });
    const _cmCancelBtn = document.getElementById('cm-cancel-btn');
    if (_cmCancelBtn) _cmCancelBtn.addEventListener('click', (e) => { e.stopPropagation(); cancelCourierMission(false); });

    function getStreetSurfaceY(z) {
      return (z <= -3.08 || z >= 4.38) ? 0.12 : 0.01;
    }

    function resolveVehicleCollision(nx, nz) {
      const r = vehicleState.radius;
      nx = THREE.MathUtils.clamp(nx, -47.5, 47.5);
      nz = THREE.MathUtils.clamp(nz, -5.85, 6.55);
      for (let i = 0; i < streetWorld.colliders.length; i++) {
        const [minX, maxX, minZ, maxZ] = streetWorld.colliders[i];
        const cx = THREE.MathUtils.clamp(nx, minX, maxX);
        const cz = THREE.MathUtils.clamp(nz, minZ, maxZ);
        const dx = nx - cx, dz = nz - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < r * r) {
          const d = Math.sqrt(dSq);
          if (d > 0.0001) {
            nx += (dx / d) * (r - d);
            nz += (dz / d) * (r - d);
          } else {
            nz = nz < (minZ + maxZ) * 0.5 ? (minZ - r) : (maxZ + r);
          }
        }
      }
      return { x: nx, z: nz };
    }

    function applyBeatDragRiderPose() {
      if (!G.charCtrl || !G.charCtrl.root) return;
      const b = G.charCtrl.reachBones || {};

      // Hentikan animasi jalan/idle agar tidak menimpa rotasi pose drag
      if (G.charCtrl.currentAnim && G.charCtrl.actions && G.charCtrl.actions[G.charCtrl.currentAnim]) {
        G.charCtrl.actions[G.charCtrl.currentAnim].stop();
        G.charCtrl.currentAnim = null;
      }

      // Smoothstep tuck: 0 = siap start (36°), 0.7 = normal (42°), 1.0 = Shift boost (48°)
      const tf = THREE.MathUtils.clamp(vehicleState.tuckFactor || 0, 0, 1);
      const tfSmooth = tf * tf * (3 - 2 * tf);
      const bf = THREE.MathUtils.clamp(vehicleState.brakeFactor || 0, 0, 1);

      // Saat pengereman, badan sedikit bergeser maju ~1.5 cm karena inersia & tetap menggenggam stang
      const seatLocalX = BEAT_DRAG_SEAT_LOCAL_X + bf * 0.015;
      const cosH = Math.cos(vehicleState.heading);
      const sinH = Math.sin(vehicleState.heading);
      const seatX = vehicleState.x + cosH * seatLocalX;
      const seatZ = vehicleState.z - sinH * seatLocalX;

      G.charCtrl.pos.x = seatX;
      G.charCtrl.pos.y = vehicleState.y;
      G.charCtrl.pos.z = seatZ;
      G.charCtrl.yaw = vehicleState.heading + Math.PI * 0.5;

      // Sinkronkan lean miring badan dengan motor (+X motor -> +Z karakter, sehingga Z = -leanRoll)
      G.charCtrl.root.position.set(seatX, vehicleState.y, seatZ);
      G.charCtrl.root.rotation.order = 'YXZ';
      G.charCtrl.root.rotation.set(0, G.charCtrl.yaw, -vehicleState.leanRoll);

      // Rotasi ABSOLUT (=), TANPA += kumulatif!
      if (G.charCtrl.modelRef) {
        G.charCtrl.modelRef.position.y = G.charCtrl.baseGroundY - BEAT_DRAG_SEAT_DROP_Y;
      }

      // Torso drag tuck (36° idle siap start -> 42° normal -> 48° Shift boost)
      const spinePitch = THREE.MathUtils.lerp(0.6283, 0.8378, tfSmooth) - bf * 0.035;
      // Head counter-tilt: mata tetap menatap lurus ke jalan (-4° s/d -6° dari horizontal)
      const headExtra = THREE.MathUtils.lerp(-0.0698, -0.1047, tfSmooth);
      const headPitch = -spinePitch + headExtra;
      const headYaw = vehicleState.steerAngle * 0.18;

      if (b.hips)   b.hips.rotation.set(0, 0, 0);
      if (b.spine)  b.spine.rotation.set(spinePitch, 0, 0);
      if (b.spine1) b.spine1.rotation.set(0, 0, 0);
      if (b.head)   b.head.rotation.set(headPitch, headYaw, 0);

      // Kaki drag matic: paha merapat ke dek, lutut rapi, telapak menumpu di atas deckTopY=0.276
      const thighX = THREE.MathUtils.lerp(-0.96, -1.04, tfSmooth);
      const shinX  = THREE.MathUtils.lerp(1.34, 1.44, tfSmooth);
      const thighZ = THREE.MathUtils.lerp(0.19, 0.17, tfSmooth);
      const footX  = -(thighX + shinX) + 0.04;
      if (b.lUpLeg) b.lUpLeg.rotation.set(thighX, 0,  thighZ);
      if (b.lLeg)   b.lLeg.rotation.set(shinX, 0, 0);
      if (b.lFoot)  b.lFoot.rotation.set(footX, 0, 0);
      if (b.rUpLeg) b.rUpLeg.rotation.set(thighX, 0, -thighZ);
      if (b.rLeg)   b.rLeg.rotation.set(shinX, 0, 0);
      if (b.rFoot)  b.rFoot.rotation.set(footX, 0, 0);

      // 2-Bone Analytical IK: kedua tangan mengunci tepat di koordinat handgrip BeAT-Drag.glb
      const t = _bdTmp;
      // Posisi Hips di ruang lokal motor (menggunakan offset eksak Bang-Udin.glb)
      t.hipsBike.set(0, BD_IK_MODEL_OFF_Y - BEAT_DRAG_SEAT_DROP_Y + BD_IK_HIPS_Y, BD_IK_MODEL_OFF_Z)
        .applyQuaternion(BD_IK_R_CHAR_TO_BIKE);
      t.hipsBike.x += seatLocalX;

      t.rxSpine.setFromAxisAngle(new THREE.Vector3(1, 0, 0), spinePitch);
      t.spineQuatBike.copy(BD_IK_R_CHAR_TO_BIKE).multiply(t.rxSpine);
      t.spineQuatBikeInv.copy(t.spineQuatBike).invert();

      // Target handgrip kiri (-Z bike) -> ruang lokal Spine
      t.targetBike.set(BEAT_DRAG_GRIP_L.x, BEAT_DRAG_GRIP_L.y, BEAT_DRAG_GRIP_L.z);
      t.targetSp.subVectors(t.targetBike, t.hipsBike).applyQuaternion(t.spineQuatBikeInv);
      t.poleBike.set(0, -0.45, -1.0);
      t.poleSp.copy(t.poleBike).applyQuaternion(t.spineQuatBikeInv);
      solveArmTwoBoneIK(b.lArm, b.lForearm, b.lHand, BD_IK_SH_L, t.targetSp, t.poleSp);

      // Target handgrip kanan (+Z bike) -> ruang lokal Spine
      t.targetBike.set(BEAT_DRAG_GRIP_R.x, BEAT_DRAG_GRIP_R.y, BEAT_DRAG_GRIP_R.z);
      t.targetSp.subVectors(t.targetBike, t.hipsBike).applyQuaternion(t.spineQuatBikeInv);
      t.poleBike.set(0, -0.45, 1.0);
      t.poleSp.copy(t.poleBike).applyQuaternion(t.spineQuatBikeInv);
      solveArmTwoBoneIK(b.arm, b.forearm, b.hand, BD_IK_SH_R, t.targetSp, t.poleSp);
    }

    function updateBeatDragHud() {
      const hud = document.getElementById('beat-drag-hud');
      const spdEl = document.getElementById('bd-speed-val');
      const fuelBar = document.getElementById('bd-fuel-bar');
      const fuelVal = document.getElementById('bd-fuel-val');
      const refuelBtn = document.getElementById('bd-refuel-btn');
      if (!hud) return;
      const show = vehicleState.riding && streetWorld.zone === 'street' && !G.sim.paused;
      hud.classList.toggle('show', show);
      if (show) {
        if (spdEl) {
          const kmh = Math.round(Math.abs(vehicleState.speed) * 3.6);
          spdEl.textContent = vehicleState.fuel <= 0 && kmh > 0 ? `${kmh} km/j · Dorong` : `${kmh} km/j`;
        }
        const fPct = Math.round(THREE.MathUtils.clamp(vehicleState.fuel, 0, 100));
        if (fuelVal) fuelVal.textContent = `${fPct}%`;
        if (fuelBar) {
          fuelBar.style.width = `${fPct}%`;
          fuelBar.style.backgroundColor = fPct > 30 ? '#82B366' : (fPct > 12 ? '#E08E45' : '#D96B52');
        }
        if (refuelBtn) {
          const st = getNearbyFuelStation();
          const showFuelBtn = !!st && vehicleState.fuel < 99.5;
          refuelBtn.classList.toggle('hidden', !showFuelBtn);
          if (showFuelBtn) {
            const costTxt = G.sim.money >= 10000 ? '10rb' : '5rb';
            refuelBtn.textContent = `[F] Isi ${costTxt}`;
          }
        }
      }
    }

    function mountBeatDrag() {
      if (!vehicleState.loaded || streetWorld.zone !== 'street') {
        G.showToast('Motor BeAT Drag masih disiapkan...');
        return;
      }
      if (vehicleState.riding) return;
      vehicleState.riding = true;
      vehicleState.speed = 0;
      vehicleState.steerAngle = 0;
      vehicleState.tuckFactor = 0;
      vehicleState.brakeFactor = 0;
      vehicleState.isBoosting = false;
      vehicleState.handbrake = false;
      vehicleState.prevOrbitRadius = (G.orbit && G.orbit.desiredSpherical) ? G.orbit.desiredSpherical.radius : 4.8;
      if (G.charCtrl) {
        G.charCtrl.isMoving = false;
        G.charCtrl.isJumping = false;
      }
      if (G.orbit && G.orbit.desiredSpherical) {
        G.orbit.desiredSpherical.radius = 6.8;
        G.orbit.desiredSpherical.phi = Math.min(Math.max(G.orbit.desiredSpherical.phi, 1.02), 1.24);
      }
      applyBeatDragRiderPose();
      updateBeatDragHud();
      playBeatDragStarterSfx();
      _ensureEngineAudioNodes();
      G.showToast(vehicleState.fuel > 0 ? 'Naik BeAT Drag! WASD jalan · Shift gas · Space rem · [M] KosJek · [E] turun' : 'Bensin habis! Mode dorong (6 km/j) — isi di Warung Madura/Bengkel Jaya [F]');
    }

    function dismountBeatDrag(silent = false) {
      if (!vehicleState.riding) return;
      vehicleState.riding = false;
      vehicleState.speed = 0;
      vehicleState.steerAngle = 0;
      vehicleState.leanRoll = 0;
      vehicleState.tuckFactor = 0;
      vehicleState.brakeFactor = 0;
      vehicleState.isBoosting = false;
      vehicleState.handbrake = false;

      // Parkir motor rapi tegak di posisi terakhir
      vehicleState.group.position.set(vehicleState.x, vehicleState.y, vehicleState.z);
      vehicleState.group.rotation.order = 'YXZ';
      vehicleState.group.rotation.set(0, vehicleState.heading, 0);
      if (vehicleState.interactObj) {
        vehicleState.interactObj.pos.set(vehicleState.x, 1.05, vehicleState.z);
      }

      // Turunkan Bang Udin aman di sisi kiri motor (-Z lokal = (-sinH, 0, -cosH))
      if (G.charCtrl && G.charCtrl.root) {
        const leftX = -Math.sin(vehicleState.heading);
        const leftZ = -Math.cos(vehicleState.heading);
        const safe = resolveStreetCollision(vehicleState.x + leftX * 0.92, vehicleState.z + leftZ * 0.92);
        const gY = getStreetSurfaceY(safe.z);
        G.charCtrl.pos.set(safe.x, gY, safe.z);
        G.charCtrl.yaw = vehicleState.heading + Math.PI * 0.5;
        G.resetCharacterToStandingIdle();
      }
      if (G.orbit && G.orbit.desiredSpherical && !silent) {
        G.orbit.desiredSpherical.radius = Math.min(vehicleState.prevOrbitRadius || 4.8, 5.2);
      }
      stopBeatDragEngineAudio();
      clearExhaustSmoke();
      saveBeatDragState();
      updateBeatDragHud();
      if (!silent) {
        if (typeof G.playTone === 'function') G.playTone(260, 0.08, 'sine', 0.04);
        G.showToast('Turun dari BeAT Drag. Motor diparkir di sini.');
      }
    }

    function updateBeatDragVehicle(dt) {
      if (!vehicleState.riding || streetWorld.zone !== 'street') {
        stopBeatDragEngineAudio();
        if (streetWorld.zone === 'street') updateExhaustSmoke(dt, false, false);
        else clearExhaustSmoke();
        updateBeatDragHud();
        return;
      }
      const k = G.charCtrl ? (G.charCtrl.keys || {}) : {};
      const throttleFwd = !!(k['w'] || k['arrowup']);
      const throttleBack = !!(k['s'] || k['arrowdown']);
      const steerLeft = !!(k['a'] || k['arrowleft']);
      const steerRight = !!(k['d'] || k['arrowright']);
      const boost = !!k['shift'];

      const _perf = (typeof getBeatDragPerfStats === 'function') ? getBeatDragPerfStats() : {
        normalMaxMs: 8.0, boostMaxMs: 12.5, accelNormal: 6.2, accelBoost: 9.5, fuelDrainMult: 1.0, steerMult: 1.0, brakeMult: 1.0
      };
      const hasFuel = vehicleState.fuel > 0;
      const maxFwd = hasFuel ? (boost ? _perf.boostMaxMs : _perf.normalMaxMs) : 1.67; // 6 km/j anti-softlock mode dorong saat bensin habis
      const maxRev = hasFuel ? -2.8 : -1.0;
      const accel = hasFuel ? (boost ? _perf.accelBoost : _perf.accelNormal) : 2.8;
      const decelNatural = 4.6;
      const brakeDecel = 15.5 * _perf.brakeMult;

      // Konsumsi bensin pelan hanya saat digas melaju
      const isThrottling = (throttleFwd && !throttleBack) || (throttleBack && !throttleFwd && vehicleState.speed <= 0.2);
      if (hasFuel && isThrottling) {
        const drainRate = (boost ? 1.75 : 0.85) * _perf.fuelDrainMult;
        vehicleState.fuel = Math.max(0, vehicleState.fuel - drainRate * dt);
        if (vehicleState.fuel <= 0 && !vehicleState.emptyWarned) {
          vehicleState.emptyWarned = true;
          stopBeatDragEngineAudio();
          G.showToast('Bensin habis! Mode dorong (6 km/j) — isi di Warung Madura atau Bengkel Jaya [F].');
        }
      }
      vehicleState._saveTimer = (vehicleState._saveTimer || 0) + dt;
      if (vehicleState._saveTimer >= 4.0) {
        vehicleState._saveTimer = 0;
        saveBeatDragState();
      }

      if (vehicleState.handbrake) {
        if (Math.abs(vehicleState.speed) <= brakeDecel * dt) vehicleState.speed = 0;
        else vehicleState.speed -= Math.sign(vehicleState.speed) * brakeDecel * dt;
      } else if (throttleFwd && !throttleBack) {
        vehicleState.speed = Math.min(maxFwd, vehicleState.speed + accel * dt);
      } else if (throttleBack && !throttleFwd) {
        if (vehicleState.speed > 0.2) {
          vehicleState.speed = Math.max(0, vehicleState.speed - brakeDecel * 0.85 * dt);
        } else {
          vehicleState.speed = Math.max(maxRev, vehicleState.speed - accel * 0.65 * dt);
        }
      } else {
        if (Math.abs(vehicleState.speed) <= decelNatural * dt) vehicleState.speed = 0;
        else vehicleState.speed -= Math.sign(vehicleState.speed) * decelNatural * dt;
      }

      // Belok halus proporsional kecepatan
      const rawSteer = (steerLeft ? 1 : 0) - (steerRight ? 1 : 0);
      vehicleState.steerAngle = THREE.MathUtils.lerp(vehicleState.steerAngle, rawSteer, Math.min(1, dt * 8.5));
      const speedFactor = THREE.MathUtils.clamp(Math.abs(vehicleState.speed) / 4.0, 0, 1);
      const dirSign = vehicleState.speed >= -0.05 ? 1 : -1;
      if (Math.abs(vehicleState.speed) > 0.08) {
        vehicleState.heading += vehicleState.steerAngle * dirSign * (2.15 * _perf.steerMult) * speedFactor * dt;
      }

      // Translasi sepanjang arah hadap motor (+X lokal -> (cosH, 0, -sinH))
      const cosH = Math.cos(vehicleState.heading);
      const sinH = Math.sin(vehicleState.heading);
      const nextX = vehicleState.x + cosH * vehicleState.speed * dt;
      const nextZ = vehicleState.z - sinH * vehicleState.speed * dt;
      const safe = resolveVehicleCollision(nextX, nextZ);
      if (Math.hypot(safe.x - nextX, safe.z - nextZ) > 0.04) {
        if (Math.abs(vehicleState.speed) > 4.2 && typeof kosjekState !== 'undefined' && kosjekState.activeOrder && kosjekState.activeOrder.phase === 'dropoff') {
          kosjekState.activeOrder.bumps = (kosjekState.activeOrder.bumps || 0) + 1;
        }
        vehicleState.speed *= 0.45;
      }
      vehicleState.x = safe.x;
      vehicleState.z = safe.z;
      vehicleState.y = THREE.MathUtils.lerp(vehicleState.y, getStreetSurfaceY(vehicleState.z), Math.min(1, dt * 20));

      // Interpolasi pose drag tuck (idle -> gas normal -> Shift boost) & reaksi pengereman
      vehicleState.isBoosting = boost && vehicleState.speed > 0.5;
      const spdNorm = THREE.MathUtils.clamp(vehicleState.speed / 8.0, 0, 1);
      const targetTuck = vehicleState.isBoosting
        ? THREE.MathUtils.clamp(0.72 + (vehicleState.speed - 8.0) / 4.5 * 0.28, 0.72, 1.0)
        : (vehicleState.speed > 0.2 ? spdNorm * 0.70 : 0.0);
      vehicleState.tuckFactor = THREE.MathUtils.lerp(vehicleState.tuckFactor, targetTuck, Math.min(1, dt * 6.5));
      const isBraking = (vehicleState.handbrake && Math.abs(vehicleState.speed) > 0.3) || (throttleBack && !throttleFwd && vehicleState.speed > 0.25);
      vehicleState.brakeFactor = THREE.MathUtils.lerp(vehicleState.brakeFactor, isBraking ? 1 : 0, Math.min(1, dt * 9.0));

      // Efek miring kiri/kanan saat menikung (rotation.x pada motor hadap +X!)
      const targetLean = -vehicleState.steerAngle * speedFactor * 0.11 * dirSign;
      vehicleState.leanRoll = THREE.MathUtils.lerp(vehicleState.leanRoll, targetLean, Math.min(1, dt * 8.0));

      vehicleState.group.position.set(vehicleState.x, vehicleState.y, vehicleState.z);
      vehicleState.group.rotation.order = 'YXZ';
      vehicleState.group.rotation.set(vehicleState.leanRoll, vehicleState.heading, 0);

      // Putar roda depan & belakang sesuai kecepatan nyata (sumbu Z lokal, tanda negatif untuk maju +X)
      const dWheel = (vehicleState.speed * dt) / BEAT_DRAG_WHEEL_RADIUS;
      vehicleState.wheelAngle -= dWheel;
      if (vehicleState.frontWheel) vehicleState.frontWheel.rotation.z = vehicleState.wheelAngle;
      if (vehicleState.rearWheel)  vehicleState.rearWheel.rotation.z  = vehicleState.wheelAngle;

      if (vehicleState.interactObj) {
        vehicleState.interactObj.pos.set(vehicleState.x, 1.05, vehicleState.z);
      }

      // Sinkronkan pose duduk & posisi Bang Udin di atas jok
      applyBeatDragRiderPose();

      // Kamera third-person sedikit menjauh + ikuti halus di belakang motor
      if (G.orbit && G.orbit.desiredTarget) {
        G.orbit.desiredTarget.set(vehicleState.x + cosH * 0.6, 1.08, vehicleState.z - sinH * 0.6);
        if (Math.abs(vehicleState.speed) > 0.35 && !(typeof G.orbit.dragging !== 'undefined' && G.orbit.dragging)) {
          // theta kamera di belakang ekor motor (-cosH, +sinH) => atan2(-cosH, sinH)
          const behindTheta = Math.atan2(-cosH, sinH);
          const tDiff = Math.atan2(
            Math.sin(behindTheta - G.orbit.desiredSpherical.theta),
            Math.cos(behindTheta - G.orbit.desiredSpherical.theta)
          );
          G.orbit.desiredSpherical.theta += tDiff * Math.min(1, dt * 2.6);
        }
      }
      const throttleActive = hasFuel && ((throttleFwd && !throttleBack) || (throttleBack && !throttleFwd && vehicleState.speed <= 0.2));
      updateBeatDragEngineAudio(dt, throttleActive, hasFuel && boost && throttleFwd, isBraking);
      updateExhaustSmoke(dt, throttleActive, hasFuel && boost && throttleFwd);
      updateBeatDragHud();
    }

    (function loadBeatDragGLB() {
      if (typeof THREE.GLTFLoader !== 'function' || typeof G.EMBEDDED_BEAT_DRAG_GLB_B64 !== 'string') return;
      const maxAniso = (typeof G.renderer !== 'undefined' && G.renderer && G.renderer.capabilities && G.renderer.capabilities.getMaxAnisotropy)
        ? Math.min(8, G.renderer.capabilities.getMaxAnisotropy())
        : 4;
      const mountBeatDragModel = (buffer) => {
        const loader = new THREE.GLTFLoader();
        loader.parse(buffer, '', (gltf) => {
          const model = gltf.scene || (gltf.scenes && gltf.scenes[0]);
          if (!model) return;
          model.updateMatrixWorld(true);
          const rawBox = new THREE.Box3().setFromObject(model);
          model.scale.setScalar(BEAT_DRAG_SCALE);
          // Grounding min.y tepat di local Y=0 (menapak trotoar/aspal)
          model.position.set(0, -rawBox.min.y * BEAT_DRAG_SCALE, 0);

          let fw = null, rw = null;
          model.traverse((child) => {
            if (child.name === 'Ban_Depan') fw = child;
            else if (child.name === 'Ban_Belakang') rw = child;
            if (child.isMesh) {
              if (child.geometry && !child.geometry.attributes.normal) {
                child.geometry.computeVertexNormals();
              }
              const mats = Array.isArray(child.material) ? child.material : [child.material];
              mats.forEach((m) => {
                if (!m) return;
                if (m.map) { m.map.encoding = THREE.sRGBEncoding; m.map.anisotropy = maxAniso; }
                m.needsUpdate = true;
              });
              // Optimasi luar kos wajib: tanpa cast/receive shadow + frustum culling aktif
              child.castShadow = false;
              child.receiveShadow = false;
              child.frustumCulled = true;
              if (child.geometry && child.geometry.computeBoundingSphere) {
                child.geometry.computeBoundingSphere();
              }
            }
          });
          vehicleState.model = model;
          vehicleState.frontWheel = fw;
          vehicleState.rearWheel = rw;
          vehicleState.group.add(model);
          vehicleState.loaded = true;
        }, (err) => {
          console.warn('Gagal parse GLB BeAT-Drag:', err);
        });
      };
      G._decodeGzippedGLB(G.EMBEDDED_BEAT_DRAG_GLB_B64)
        .then(mountBeatDragModel)
        .catch((e) => console.warn('Gagal decode gzip GLB BeAT-Drag:', e));
    })();

    function syncStreetLighting(sample) {
      if (!streetWorld.streetSun || !streetWorld.streetHemi) return;
      const nf = sample ? sample.nightF : 0;
      const isStreet = streetWorld.zone === 'street';
      if (isStreet && G.scene.fog) {
        G.scene.fog.density = 0.0085 + nf * 0.0045;
      } else if (!isStreet && G.scene.fog) {
        G.scene.fog.density = 0.022;
      }
      // Adjust outdoor sun & hemisphere smoothly across 24h cycle
      streetWorld.streetSun.intensity = Math.max(0.18, (1 - nf * 0.85) * 1.45);
      streetWorld.streetHemi.intensity = Math.max(0.28, (1 - nf * 0.65) * 0.85);
      const lampOn = nf > 0.35 ? THREE.MathUtils.clamp((nf - 0.35) / 0.35, 0, 1) : 0;
      for (let i = 0; i < streetWorld.lampBulbs.length; i++) {
        streetWorld.lampBulbs[i].emissiveIntensity = 0.15 + lampOn * 2.2;
      }
      for (let i = 0; i < streetWorld.lampLights.length; i++) {
        const ll = streetWorld.lampLights[i];
        const nextInt = (ll.userData && ll.userData.alwaysOn24h) ? (1.45 + lampOn * 1.15) : (lampOn * 2.1);
        ll.intensity = nextInt;
        ll.visible = (streetWorld.zone === 'street') && (nextInt > 0.01);
      }
      for (let i = 0; i < streetWorld.signMats.length; i++) {
        streetWorld.signMats[i].emissiveIntensity = 0.14 + lampOn * 0.65;
      }
      if (typeof syncBeatDragHeadlight === 'function') syncBeatDragHeadlight(lampOn);
    }

    function switchWorldZone(targetZone) {
      if (targetZone === 'room') targetZone = 'interior';
      if (streetWorld.transitioning || streetWorld.zone === targetZone) return;
      if (G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active) return;
      streetWorld.transitioning = true;
      G.resetJoystick();
      G.charCtrl.keys = {};

      const prevZone = streetWorld.zone;
      const _POV_ZONE_KEYS = ['kopdes','mbg','kopdes_pov','mbg_pov','warung_pov','bakso_pov','gorengan_pov','bengkel_pov'];
      const _isPovTarget = _POV_ZONE_KEYS.indexOf(targetZone) !== -1;
      const _isPovPrev = _POV_ZONE_KEYS.indexOf(prevZone) !== -1;
      const _isStreetModalSwap = (_isPovTarget && prevZone === 'street') || (targetZone === 'street' && _isPovPrev);
      const fadeEl = _isStreetModalSwap
        ? null
        : ((_isPovTarget || _isPovPrev)
          ? (document.getElementById('sm2d-zone-fade') || document.getElementById('zone-fade-overlay'))
          : document.getElementById('zone-fade-overlay'));
      const pillEl = document.getElementById('street-zone-pill');
      if (fadeEl) fadeEl.classList.add('active');
      G.playTone(targetZone === 'street' ? 520 : 410, 0.10, 'sine', 0.05);

      setTimeout(() => {
        streetWorld.zone = targetZone;
        if (_isPovTarget) {
          G.roomGroup.visible = false;
          streetWorld.group.visible = false;
          G.sunLight.castShadow = false;
          G.renderer.shadowMap.autoUpdate = false;
          // v16.46: Keep #street-map-2d visible behind the blurred POV modal backdrop (like RS & Polsek!)
          if (typeof G.openStreetMap2D === 'function' && (!G.streetMap2DState || !G.streetMap2DState.open)) {
            try { G.openStreetMap2D(null); } catch (_smErr) {}
          }
          streetWorld.shopOpen = true;
          if (typeof G.openPovShop === 'function') G.openPovShop(String(targetZone).replace(/_pov$/, ''));
          if (pillEl) pillEl.classList.remove('show');
        } else if (targetZone === 'street') {
          if (typeof G.closePovShop === 'function') G.closePovShop();
          streetWorld.shopOpen = false;
          G.roomGroup.visible = false;
          streetWorld.group.visible = false; // v13.0 Hybrid: render 2D multi-layer map instead of heavy 3D street
          G.sunLight.castShadow = false;
          G.renderer.shadowMap.autoUpdate = false;
          const _prevClean = String(prevZone || '').replace(/_pov$/, '');
          const _povCfg = (typeof G.POV_HOTSPOT_DATA !== 'undefined' && G.POV_HOTSPOT_DATA[_prevClean]) ? G.POV_HOTSPOT_DATA[_prevClean] : null;
          const returnZone = _povCfg && typeof _povCfg.exitZone === 'number' ? _povCfg.exitZone : (_isPovPrev ? 1 : 0);
          const spawnX = _povCfg && typeof _povCfg.exitWorldX === 'number' ? _povCfg.exitWorldX : ((prevZone === 'kopdes' || prevZone === 'kopdes_pov') ? 205 : ((prevZone === 'mbg' || prevZone === 'mbg_pov') ? 645 : 285));
          if (typeof G.openStreetMap2D === 'function' && (!(_isPovPrev && G.streetMap2DState && G.streetMap2DState.open))) {
            try {
              G.openStreetMap2D(_isPovPrev ? { zone: returnZone, worldX: spawnX } : null);
            } catch (_smErr) { console.error('openStreetMap2D error:', _smErr); }
          } else if (typeof G.syncStreetMap2DHud === 'function') {
            try { G.syncStreetMap2DHud(); } catch (_smErr) {}
          }
          G.charCtrl.pos.set(-6.0, 0.12, -4.6);
          G.charCtrl.yaw = 0;
          if (G.charCtrl.root) {
            G.charCtrl.root.position.set(-6.0, 0.12, -4.6);
            G.charCtrl.root.rotation.y = 0;
          }
          G.orbit.desiredTarget.set(-6.0, 1.15, -4.6);
          G.orbit.target.set(-6.0, 1.15, -4.6);
          G.orbit.desiredSpherical.radius = 4.8;
          G.orbit.spherical.radius = 4.8;
          G.orbit.actualBoom = 4.8;
          G.orbit.desiredSpherical.theta = 0;
          G.orbit.spherical.theta = 0;
          G.orbit.desiredSpherical.phi = 1.18;
          G.orbit.spherical.phi = 1.18;
          if (pillEl) pillEl.classList.add('show');
          G.showToast('Tap tujuan atau naik motor');
        } else {
          if (typeof G.closePovShop === 'function') G.closePovShop();
          if (typeof vehicleState !== 'undefined' && vehicleState.riding) {
            dismountBeatDrag(true);
          }
          streetWorld.group.visible = false;
          if (typeof G.closeStreetMap2D === 'function') G.closeStreetMap2D();
          G.roomGroup.visible = true;
          G.sunLight.castShadow = true;
          G.renderer.shadowMap.autoUpdate = true;
          G.renderer.shadowMap.needsUpdate = true;
          G.charCtrl.pos.set(0.74, 0, 1.72);
          G.charCtrl.yaw = Math.PI;
          if (G.charCtrl.root) {
            G.charCtrl.root.position.set(0.74, 0, 1.72);
            G.charCtrl.root.rotation.y = Math.PI;
          }
          G.orbit.desiredTarget.set(0.74, 1.12, 1.72);
          G.orbit.target.set(0.74, 1.12, 1.72);
          G.orbit.desiredSpherical.radius = 3.2;
          G.orbit.spherical.radius = 3.2;
          G.orbit.actualBoom = 3.2;
          if (pillEl) pillEl.classList.remove('show');
          if (typeof stopBeatDragEngineAudio === 'function') stopBeatDragEngineAudio();
          if (typeof clearExhaustSmoke === 'function') clearExhaustSmoke();
          if (typeof updateCourierMissionHud === 'function') updateCourierMissionHud();
          G.showToast('Masuk kembali ke Kamar Kos 04');
        }
        syncStreetLighting(G.sampleLighting24h(G.lightingState.currentHour || 12));
        setTimeout(() => {
          if (fadeEl) fadeEl.classList.remove('active');
          streetWorld.transitioning = false;
        }, 120);
      }, 260);
    }

    function tickStreetWorld(dt) {
      if (streetWorld.zone !== 'street') return;
      if (typeof G.isStreetMap2DActive === 'function' && G.isStreetMap2DActive()) return;
      if (G.charCtrl && G.charCtrl.root && !(typeof vehicleState !== 'undefined' && vehicleState.riding)) {
        const targetGroundY = (G.charCtrl.pos.z <= -3.08 || G.charCtrl.pos.z >= 4.38) ? 0.12 : 0.01;
        G.charCtrl.pos.y = THREE.MathUtils.lerp(G.charCtrl.pos.y || 0, targetGroundY, Math.min(1, dt * 22));
        G.charCtrl.root.position.y = G.charCtrl.pos.y;
      }
      const nowSec = performance.now() * 0.001;
      if (streetWorld.shaderUniforms) {
        for (let i = 0; i < streetWorld.shaderUniforms.length; i++) {
          streetWorld.shaderUniforms[i].uTime.value = nowSec;
        }
      }
      streetWorld._tickFrame = (streetWorld._tickFrame || 0) + 1;
      const _px = (G.charCtrl && G.charCtrl.pos) ? G.charCtrl.pos.x : 0;
      const _pz = (G.charCtrl && G.charCtrl.pos) ? G.charCtrl.pos.z : 0;
      if (streetWorld.swaySachets && Math.abs(_px - 5.5) < 24.0) {
        for (let i = 0; i < streetWorld.swaySachets.length; i++) {
          const s = streetWorld.swaySachets[i];
          s.mesh.rotation.x = Math.sin(nowSec * 1.85 + s.phase) * 0.045;
        }
      }
      if (streetWorld.maduraKeeper && streetWorld.maduraKeeper.model) {
        const mk = streetWorld.maduraKeeper;
        const _md = Math.hypot(_px - mk.worldX, _pz - mk.worldZ);
        if (mk.anchor) mk.anchor.visible = (_md < 52.0);
        if (_md < 30.0) {
          if (mk.spine) mk.spine.rotation.x = Math.sin(nowSec * 2.1) * 0.025;
          if (mk.armR) mk.armR.rotation.z = -0.06 - Math.sin(nowSec * 1.4) * 0.04;
          if (mk.head) {
            let targetYaw = Math.sin(nowSec * 0.65) * 0.14;
            const dx = _px - mk.worldX;
            const dz = _pz - mk.worldZ;
            if (_md < 8.5 && dz > 0.1) {
              targetYaw = THREE.MathUtils.clamp(Math.atan2(dx, dz), -0.58, 0.58);
            }
            mk.head.rotation.y = THREE.MathUtils.lerp(mk.head.rotation.y || 0, targetYaw, Math.min(1, dt * 4.0));
          }
        }
      }
      if (streetWorld.bengkelKeeper && streetWorld.bengkelKeeper.model) {
        const bk = streetWorld.bengkelKeeper;
        const _bd = Math.hypot(_px - bk.worldX, _pz - bk.worldZ);
        if (bk.anchor) bk.anchor.visible = (_bd < 52.0);
        if (_bd < 30.0) {
          if (bk.spine) {
            bk.spine.rotation.x = bk.baseSpineRX + Math.sin(nowSec * 2.0) * 0.022;
          }
          if (bk.forearmWrench) {
            bk.forearmWrench.rotation.x = bk.baseForearmRX + Math.sin(nowSec * 1.55 + 0.7) * 0.065;
          }
          if (bk.head) {
            let targetYaw = Math.sin(nowSec * 0.55 + 1.2) * 0.16;
            const dx = _px - bk.worldX;
            const dz = _pz - bk.worldZ;
            if (_bd < 9.0 && dz > 0.1) {
              targetYaw = THREE.MathUtils.clamp(Math.atan2(dx, dz) - bk.baseYaw, -0.62, 0.62);
            }
            bk.head.rotation.y = THREE.MathUtils.lerp(bk.head.rotation.y || 0, targetYaw, Math.min(1, dt * 4.0));
          }
        }
      }
      if (streetWorld.kopdesKeeper && streetWorld.kopdesKeeper.model) {
        const kk = streetWorld.kopdesKeeper;
        const _kd = Math.hypot(_px - kk.worldX, _pz - kk.worldZ);
        if (kk.anchor) kk.anchor.visible = (_kd < 52.0);
        if (_kd < 32.0) {
          if (kk.spine) kk.spine.rotation.x = Math.sin(nowSec * 2.0 + 1.4) * 0.022;
          if (kk.armR && _kd < 7.5) {
            kk.armR.rotation.x = -0.35;
            kk.armR.rotation.z = -0.45 + Math.sin(nowSec * 3.8) * 0.14;
          } else if (kk.armR) {
            kk.armR.rotation.x = THREE.MathUtils.lerp(kk.armR.rotation.x, 0, Math.min(1, dt * 4.0));
            kk.armR.rotation.z = THREE.MathUtils.lerp(kk.armR.rotation.z, -0.06, Math.min(1, dt * 4.0));
          }
          if (kk.head) {
            let targetYaw = Math.sin(nowSec * 0.6 + 2.1) * 0.15;
            const dx = _px - kk.worldX;
            const dz = _pz - kk.worldZ;
            if (_kd < 9.5 && dz > 0.1) {
              targetYaw = THREE.MathUtils.clamp(Math.atan2(dx, dz), -0.58, 0.58);
            }
            kk.head.rotation.y = THREE.MathUtils.lerp(kk.head.rotation.y || 0, targetYaw, Math.min(1, dt * 4.0));
          }
        }
      }

      // Update moving Pedagang Keliling along the 100m sidewalk
      for (let i = 0; i < streetWorld.vendors.length; i++) {
        const v = streetWorld.vendors[i];
        const switchGlbAnim = (targetKey) => {
          if (!v.glbMixer || !v.glbActions) return;
          const next = v.glbActions[targetKey] || v.glbActions.idle || v.glbActions.walk;
          if (!next || next === v.glbActive) return;
          if (v.glbActive) v.glbActive.fadeOut(0.22);
          next.reset().fadeIn(0.22).play();
          v.glbActive = next;
        };
        // Pause if player is close so player can easily interact!
        const distPlayer = Math.hypot(G.charCtrl.pos.x - v.group.position.x, G.charCtrl.pos.z - v.group.position.z);
        if (distPlayer < 3.0 || streetWorld.shopOpen) {
          if (v.glbMixer) {
            switchGlbAnim('idle');
            if (!streetWorld.group || streetWorld.group.visible) v.glbMixer.update(dt);
          } else if (v.npc && v.npc.userData && v.npc.userData.legL) {
            v.npc.userData.legL.rotation.x *= 0.8;
            v.npc.userData.legR.rotation.x *= 0.8;
          }
          continue;
        }
        if (v.pauseTimer > 0) {
          v.pauseTimer -= dt;
          if (v.glbMixer) {
            switchGlbAnim('idle');
            if (!streetWorld.group || streetWorld.group.visible) v.glbMixer.update(dt);
          } else if (v.npc && v.npc.userData && v.npc.userData.legL) {
            v.npc.userData.legL.rotation.x *= 0.8;
            v.npc.userData.legR.rotation.x *= 0.8;
          }
          continue;
        }
        v.group.position.x += v.dir * v.speed * dt;
        if (v.group.position.x >= v.maxX) {
          v.group.position.x = v.maxX;
          v.dir = -1;
          v.pauseTimer = 4.0;
        } else if (v.group.position.x <= v.minX) {
          v.group.position.x = v.minX;
          v.dir = 1;
          v.pauseTimer = 4.0;
        }
        v.group.rotation.y = v.dir > 0 ? 0 : Math.PI;
        v.interactObj.pos.x = v.group.position.x;
        if (v.glbMixer) {
          switchGlbAnim('walk');
          if (!streetWorld.group || streetWorld.group.visible) {
            if (distPlayer < 28.0) {
              v.glbMixer.update(dt);
            } else if (distPlayer < 46.0 && (streetWorld._tickFrame % 3 === 0)) {
              v.glbMixer.update(dt * 3.0);
            }
          }
        } else if (v.npc && v.npc.userData && v.npc.userData.legL) {
          v.walkCycle += dt * 7.5;
          v.npc.userData.legL.rotation.x = Math.sin(v.walkCycle) * 0.42;
          v.npc.userData.legR.rotation.x = -Math.sin(v.walkCycle) * 0.42;
        }
      }

      if (typeof tickCourierMission === 'function') tickCourierMission(dt, nowSec);

      // Update top-center Zone Pill landmark label
      const lmEl = document.getElementById('sz-landmark');
      const cdEl = document.getElementById('sz-coord');
      if (lmEl && cdEl) {
        const px = G.charCtrl.pos.x;
        let zoneName = 'JALAN KOS 100M';
        if (px < -36.5) zoneName = 'APOTEK SEHAT 24J';
        else if (px < -23.3) zoneName = 'RS HARAPAN 24 JAM';
        else if (px < -11.9) zoneName = 'DAPUR SENTRA MBG';
        else if (px < 0.0) zoneName = 'DEPAN KOS MELATI';
        else if (px < 10.5) zoneName = 'WARUNG MADURA 24J';
        else if (px < 22.5) zoneName = 'BENGKEL JAYA & PANGKALAN OJOL';
        else if (px < 34.0) zoneName = 'KOPDES MERAH PUTIH';
        else zoneName = 'LAUNDRY & KONTER PULSA';
        const _coordTxt = `${Math.round(px + 50)}m / 100m`;
        if (streetWorld._lastLm !== zoneName) {
          streetWorld._lastLm = zoneName;
          lmEl.textContent = zoneName;
        }
        if (streetWorld._lastCoord !== _coordTxt) {
          streetWorld._lastCoord = _coordTxt;
          cdEl.textContent = _coordTxt;
        }
      }
    }

    // MBG Daily Free Meal Quota (persisted in localStorage, reset on finishNextDay())
    const MBG_QUOTA_STORAGE_KEY = 'anakKosMbgQuota_v1';
    function loadMbgQuotaState() {
      try {
        const raw = localStorage.getItem(MBG_QUOTA_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed.freeUsed === 'boolean') {
            return { day: Number(parsed.day) || G.sim.day, freeUsed: parsed.freeUsed };
          }
        }
      } catch (_) {}
      return { day: G.sim.day, freeUsed: false };
    }
    function saveMbgQuotaState(st) {
      try {
        localStorage.setItem(MBG_QUOTA_STORAGE_KEY, JSON.stringify(st));
      } catch (_) {}
    }
    function getMbgFreeQuotaAvailable() {
      const st = loadMbgQuotaState();
      if (st.day !== G.sim.day) {
        saveMbgQuotaState({ day: G.sim.day, freeUsed: false }); if (typeof refreshMbgDioramaBoard === 'function') refreshMbgDioramaBoard();
        return true;
      }
      return !st.freeUsed;
    }
    function consumeMbgFreeQuota() {
      saveMbgQuotaState({ day: G.sim.day, freeUsed: true }); if (typeof refreshMbgDioramaBoard === 'function') refreshMbgDioramaBoard();
    }
    function resetMbgFreeQuota() {
      saveMbgQuotaState({ day: G.sim.day, freeUsed: false }); if (typeof refreshMbgDioramaBoard === 'function') refreshMbgDioramaBoard();
    }

    // Street Economy Catalog (Warung Madura, Bengkel Jaya, Bakso, Gorengan, Kopdes, MBG)
    const STREET_SHOPS = {
      warung: {
        kicker: 'WARUNG LOKAL · 24 JAM',
        title: 'Warung Madura 24 Jam',
        sub: 'Harga langsung warga · Tanpa ongkir delivery',
        items: [
          { name: 'Mi Instan (Stok +2)', desc: 'Langsung masuk stok dapur', price: 7500, onBuy: () => { G.sim.mie += 2; G.showToast('Beli +2 Mi Instan di Warung Madura!'); } },
          { name: 'Kopi Sachet (Stok +2)', desc: 'Lebih hemat dari delivery', price: 16000, onBuy: () => { G.sim.kopi += 2; G.showToast('Beli +2 Kopi di Warung Madura!'); } },
          { name: 'Telur Ayam (Stok +2)', desc: 'Masuk kulkas untuk tambahan Mi', price: 11000, onBuy: () => { G.sim.telur += 2; G.showToast('Beli +2 Telur di Warung Madura!'); } },
          { name: 'Susu UHT (Stok +2)', desc: 'Masuk kulkas untuk Kopi Susu', price: 12000, onBuy: () => { G.sim.susu += 2; G.showToast('Beli +2 Susu UHT di Warung Madura!'); } },
          { name: 'Nasi Bungkus Warung', desc: 'Langsung makan · Lapar +45%, Mood +8%', price: 14000, onBuy: () => { G.sim.hunger = Math.min(100, G.sim.hunger + 45); G.sim.mood = Math.min(100, G.sim.mood + 8); G.showToast('Nasi Bungkus Warung mantap! Lapar +45%'); } },
          { name: 'Es Teh Manis Jumbo', desc: 'Langsung minum · Energi +14%, Mood +6%', price: 5000, onBuy: () => { G.sim.energy = Math.min(100, G.sim.energy + 14); G.sim.mood = Math.min(100, G.sim.mood + 6); G.showToast('Es Teh Manis segar! Energi +14%'); } },
          { name: 'Bensin Eceran (+50%)', desc: 'Isi tangki BeAT Drag setengah penuh', price: 5000, onBuy: () => { if (typeof vehicleState !== 'undefined') { vehicleState.fuel = Math.min(100, vehicleState.fuel + 50); vehicleState.emptyWarned = false; if (typeof saveBeatDragState === 'function') saveBeatDragState(); if (typeof updateBeatDragHud === 'function') updateBeatDragHud(); } G.showToast('Bensin eceran masuk! BBM +50%'); } },
          { name: 'Bensin Eceran Full (100%)', desc: 'Isi penuh tangki BeAT Drag', price: 10000, onBuy: () => { if (typeof vehicleState !== 'undefined') { vehicleState.fuel = 100; vehicleState.emptyWarned = false; if (typeof saveBeatDragState === 'function') saveBeatDragState(); if (typeof updateBeatDragHud === 'function') updateBeatDragHud(); } G.showToast('Tangki BeAT Drag penuh 100%!'); } }
        ]
      },
      bengkel: {
        kicker: 'BENGKEL & BBM',
        title: 'Bengkel Jaya Motor',
        sub: 'Isi bensin & perawatan ringan BeAT Drag',
        items: [
          { name: 'Isi Bensin Setengah (+50%)', desc: 'Pertalite eceran bersih', price: 5000, onBuy: () => { if (typeof vehicleState !== 'undefined') { vehicleState.fuel = Math.min(100, vehicleState.fuel + 50); vehicleState.emptyWarned = false; if (typeof saveBeatDragState === 'function') saveBeatDragState(); if (typeof updateBeatDragHud === 'function') updateBeatDragHud(); } G.showToast('Isi bensin di Bengkel Jaya! BBM +50%'); } },
          { name: 'Isi Bensin Full (100%)', desc: 'Tangki langsung penuh siap narik', price: 10000, onBuy: () => { if (typeof vehicleState !== 'undefined') { vehicleState.fuel = 100; vehicleState.emptyWarned = false; if (typeof saveBeatDragState === 'function') saveBeatDragState(); if (typeof updateBeatDragHud === 'function') updateBeatDragHud(); } G.showToast('Tangki BeAT Drag penuh 100%!'); } },
          { name: 'Cek Angin Ban & Pelumas', desc: 'Motor makin enteng · Mood +10%', price: 7000, onBuy: () => { G.sim.mood = Math.min(100, G.sim.mood + 10); G.showToast('Ban & rantai mantap! Mood +10%'); } }
        ]
      },
      bakso: {
        kicker: 'PEDAGANG KELILING',
        title: 'Bakso & Mie Ayam Mas Joko',
        sub: 'Kuah kaldu panas langsung santap di pinggir jalan',
        items: [
          { name: 'Bakso Komplit Urat', desc: 'Langsung makan · Lapar +52%, Mood +14%', price: 15000, onBuy: () => { G.sim.hunger = Math.min(100, G.sim.hunger + 52); G.sim.mood = Math.min(100, G.sim.mood + 14); G.showToast('Bakso Mas Joko hangat nikmat! Lapar +52%, Mood +14%'); } },
          { name: 'Mie Ayam Bakso', desc: 'Langsung makan · Lapar +58%, Mood +16%', price: 17000, onBuy: () => { G.sim.hunger = Math.min(100, G.sim.hunger + 58); G.sim.mood = Math.min(100, G.sim.mood + 16); G.showToast('Mie Ayam Bakso porsi mantap! Lapar +58%'); } },
          { name: 'Es Teh Manis', desc: 'Langsung minum · Energi +12%, Mood +6%', price: 5000, onBuy: () => { G.sim.energy = Math.min(100, G.sim.energy + 12); G.sim.mood = Math.min(100, G.sim.mood + 6); G.showToast('Es Teh segar! Energi +12%'); } }
        ]
      },
      gorengan: {
        kicker: 'PEDAGANG KELILING',
        title: 'Gerobak Gorengan & Kopi',
        sub: 'Cemilan hemat penyelamat tanggal tua',
        items: [
          { name: 'Paket Gorengan Hangat (5 pcs)', desc: 'Langsung makan · Lapar +24%, Mood +8%', price: 6000, onBuy: () => { G.sim.hunger = Math.min(100, G.sim.hunger + 24); G.sim.mood = Math.min(100, G.sim.mood + 8); G.showToast('Tahu isi & bakwan hangat! Lapar +24%'); } },
          { name: 'Kopi Panas Pinggir Jalan', desc: 'Langsung minum · Energi +25%, Mood +7%', price: 5000, onBuy: () => { G.sim.energy = Math.min(100, G.sim.energy + 25); G.sim.mood = Math.min(100, G.sim.mood + 7); G.showToast('Seruput kopi panas pinggir jalan! Energi +25%'); } },
          { name: 'Bungkus Gorengan (Snack +2)', desc: 'Masuk stok kulkas/cemilan', price: 10000, onBuy: () => { G.sim.snack += 2; G.showToast('Bungkus +2 Snack Gorengan!'); } }
        ]
      },
      kopdes: {
        kicker: 'KOPERASI WARGA · HARGA GROSIR',
        title: 'Kopdes Merah Putih',
        sub: 'Stok grosir kulkas, dapur & token PLN lebih hemat',
        items: [
          { name: 'Paket Sembako Hemat', desc: 'Isi kulkas & dapur · +3 Mi, +3 Telur, +2 Susu', price: 42000, badge: 'Hemat', onBuy: () => { G.sim.mie += 3; G.sim.telur += 3; G.sim.susu += 2; G.showToast('Paket Sembako Hemat masuk stok (+3 Mi, +3 Telur, +2 Susu)!'); } },
          { name: 'Telur Segar 1/2 Lusin (6x)', desc: 'Masuk stok kulkas · +6 Telur', price: 16000, onBuy: () => { G.sim.telur += 6; G.showToast('Kopdes: +6 Telur segar masuk kulkas!'); } },
          { name: 'Susu UHT Hemat (3x)', desc: 'Masuk stok kulkas · +3 Susu UHT', price: 24000, onBuy: () => { G.sim.susu += 3; G.showToast('Kopdes: +3 Susu UHT masuk kulkas!'); } },
          { name: 'Mi Instan 1 Pak (5x)', desc: 'Masuk stok dapur · +5 Mi Instan', price: 15000, onBuy: () => { G.sim.mie += 5; G.showToast('Kopdes: +5 Mi Instan masuk stok dapur!'); } },
          { name: 'Kopi Bubuk Koperasi (4x)', desc: 'Masuk stok dapur · +4 Kopi', price: 12000, onBuy: () => { G.sim.kopi += 4; G.showToast('Kopdes: +4 Kopi bubuk masuk stok!'); } },
          { name: 'Token Listrik Koperasi (+25 kWh)', desc: 'Langsung isi meteran PLN kamar · +25 kWh', price: 42000, badge: 'PLN Hemat', onBuy: () => { G.sim.kwh = +(G.sim.kwh + 25).toFixed(2); G.sim.kwhLowWarned = false; if (typeof G.updateLampIntensities === 'function') G.updateLampIntensities(); G.showToast('Token Koperasi masuk! Listrik kamar +25 kWh.'); } }
        ]
      },
      mbg: {
        kicker: 'PROGRAM GIZI · ANTI-BANGKRUT',
        title: 'Dapur Sentra MBG',
        sub: '1× makan bergizi GRATIS tiap hari · Reset saat ganti hari',
        items: [
          { name: 'Nasi Ayam & Sayur MBG', desc: 'Makan bergizi · Lapar +55%, Mood +15%, Energi +10%', price: 12000, supportsFreeQuota: true, onBuy: (isFree) => { G.sim.hunger = Math.min(100, G.sim.hunger + 55); G.sim.mood = Math.min(100, G.sim.mood + 15); G.sim.energy = Math.min(100, G.sim.energy + 10); G.showToast(isFree ? 'Makan Gratis MBG: Nasi Ayam & Sayur! Lapar +55%, Mood +15%' : 'Nasi Ayam & Sayur MBG mantap! Lapar +55%, Mood +15%'); } },
          { name: 'Nasi Ikan Kembung & Tahu', desc: 'Makan bergizi · Lapar +50%, Mood +12%, Energi +8%', price: 10000, supportsFreeQuota: true, onBuy: (isFree) => { G.sim.hunger = Math.min(100, G.sim.hunger + 50); G.sim.mood = Math.min(100, G.sim.mood + 12); G.sim.energy = Math.min(100, G.sim.energy + 8); G.showToast(isFree ? 'Makan Gratis MBG: Nasi Ikan & Tahu! Lapar +50%, Mood +12%' : 'Nasi Ikan Kembung & Tahu nikmat! Lapar +50%, Mood +12%'); } },
          { name: 'Paket Buah & Susu Segar', desc: 'Cemilan sehat · Lapar +20%, Mood +18%, Energi +12%', price: 8000, onBuy: () => { G.sim.hunger = Math.min(100, G.sim.hunger + 20); G.sim.mood = Math.min(100, G.sim.mood + 18); G.sim.energy = Math.min(100, G.sim.energy + 12); G.showToast('Buah & Susu segar MBG! Mood +18%, Energi +12%'); } },
          { name: 'Air Mineral Dingin MBG', desc: 'Penghilang dahaga · Energi +15%, Mood +6%', price: 2000, onBuy: () => { G.sim.energy = Math.min(100, G.sim.energy + 15); G.sim.mood = Math.min(100, G.sim.mood + 6); G.showToast('Air Mineral Dingin MBG segar! Energi +15%'); } }
        ]
      }
    }; G.STREET_SHOPS = STREET_SHOPS;
}
