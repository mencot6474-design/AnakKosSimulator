// ============================================================================
// Module: src/scenes/street/street-3d-and-missions.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import THREE from '../../engine/three-globals.js';
import { buildBlockyNPC } from '../../engine/npc-pixel-factory.js';

export function initStreet3DAndMissions(G) {
  // Register hoisted shared functions on G
  G.resolveStreetCollision = resolveStreetCollision;
  G.solveArmTwoBoneIK = solveArmTwoBoneIK;
  G.getBeatDragPerfStats = getBeatDragPerfStats;
  G.saveBeatDragState = saveBeatDragState;
  G._ensureEngineAudioNodes = _ensureEngineAudioNodes;
  G.playBeatDragStarterSfx = playBeatDragStarterSfx;
  G.stopBeatDragEngineAudio = stopBeatDragEngineAudio;
  G.updateBeatDragEngineAudio = updateBeatDragEngineAudio;
  G.clearExhaustSmoke = clearExhaustSmoke;
  G.updateExhaustSmoke = updateExhaustSmoke;
  G.syncBeatDragHeadlight = syncBeatDragHeadlight;
  G.getNearbyFuelStation = getNearbyFuelStation;
  G.tryQuickRefuelBeatDrag = tryQuickRefuelBeatDrag;
  G.saveKosJekSave = saveKosJekSave;
  G._setBeaconColor = _setBeaconColor;
  G._getCourierTargetWorldPos = _getCourierTargetWorldPos;
  G.setPassengerPose = setPassengerPose;
  G.disposeKosJekObject = disposeKosJekObject;
  G.clearKosJekMeshes = clearKosJekMeshes;
  G._getPlayerKosJekDistMeters = _getPlayerKosJekDistMeters;
  G._generateKosJekOffer = _generateKosJekOffer;
  G.isKosJekRidingVehicle = isKosJekRidingVehicle;
  G.acceptKosJekOffer = acceptKosJekOffer;
  G.skipKosJekOffer = skipKosJekOffer;
  G.cancelCourierMission = cancelCourierMission;
  G.updateCourierMissionHud = updateCourierMissionHud;
  G._renderKosJekTimerLive = _renderKosJekTimerLive;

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
    const BEAT_DRAG_SCALE = 1.0; G.BEAT_DRAG_SCALE = BEAT_DRAG_SCALE;
    const BEAT_DRAG_WHEEL_RADIUS = 0.26 * BEAT_DRAG_SCALE; G.BEAT_DRAG_WHEEL_RADIUS = BEAT_DRAG_WHEEL_RADIUS;
    const BEAT_DRAG_PARK_X = -8.2;
    const BEAT_DRAG_PARK_Z = -5.15;
    const BEAT_DRAG_PARK_HEADING = -0.18; // sedikit serong menghadap kanan-depan (+X/+Z)
    // Koordinat eksak hasil pengukuran BeAT-Drag.glb (scale=1.0, grounded min.y=0, hadap +X):
    //   - Handgrip kiri/kanan (node_17 pusat karet grip): X=0.455, Y=0.895, Z=±0.275
    //   - Jok (node_28) area duduk drag tuck: X=-0.155, topY=0.618 (jangkau lengan Bang Udin 0.4129m dgn siku natural)
    //   - Dek / footstep datar: X in [0.03, 0.35], topY=0.276
    const BEAT_DRAG_SEAT_LOCAL_X = -0.155; G.BEAT_DRAG_SEAT_LOCAL_X = BEAT_DRAG_SEAT_LOCAL_X;
    const BEAT_DRAG_SEAT_DROP_Y = -0.1405; G.BEAT_DRAG_SEAT_DROP_Y = BEAT_DRAG_SEAT_DROP_Y; // Hips Y = 0.7426, pantat tepat di seatTopY = 0.618 (BUTT_BELOW_HIPS = 0.1246)
    const BEAT_DRAG_GRIP_L = { x: 0.455, y: 0.895, z: -0.275 }; G.BEAT_DRAG_GRIP_L = BEAT_DRAG_GRIP_L;
    const BEAT_DRAG_GRIP_R = { x: 0.455, y: 0.895, z:  0.275 }; G.BEAT_DRAG_GRIP_R = BEAT_DRAG_GRIP_R;
    const BEAT_DRAG_DECK_TOP_Y = 0.276;

    // Konstanta lokal Bang-Udin.glb (scaled 1.72m, s = 0.383748) untuk 2-Bone Analytical IK
    const BD_IK_SCALE = 0.383748;
    const BD_IK_MODEL_OFF_Y = -0.00038; G.BD_IK_MODEL_OFF_Y = BD_IK_MODEL_OFF_Y;
    const BD_IK_MODEL_OFF_Z = -0.01238; G.BD_IK_MODEL_OFF_Z = BD_IK_MODEL_OFF_Z;
    const BD_IK_HIPS_Y = 1.57 * BD_IK_SCALE; G.BD_IK_HIPS_Y = BD_IK_HIPS_Y;
    const BD_IK_SH_L = new THREE.Vector3( 0.711 * BD_IK_SCALE, 1.123 * BD_IK_SCALE, 0); G.BD_IK_SH_L = BD_IK_SH_L;
    const BD_IK_SH_R = new THREE.Vector3(-0.711 * BD_IK_SCALE, 1.123 * BD_IK_SCALE, 0); G.BD_IK_SH_R = BD_IK_SH_R;
    const BD_IK_L1 = 0.59 * BD_IK_SCALE;   // 0.22641m (lengan atas)
    const BD_IK_L2 = 0.486 * BD_IK_SCALE;  // 0.18650m (lengan bawah)
    const BD_IK_REST_DIR = new THREE.Vector3(0, -1, 0);
    const BD_IK_R_CHAR_TO_BIKE = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI * 0.5); G.BD_IK_R_CHAR_TO_BIKE = BD_IK_R_CHAR_TO_BIKE;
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
    }; G._bdTmp = _bdTmp;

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
        if (data.fuelOctane === 'pertamax' || data.fuelOctane === 'pertalite') {
          vehicleState.fuelOctane = data.fuelOctane;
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
          fuelOctane: vehicleState.fuelOctane === 'pertamax' ? 'pertamax' : 'pertalite',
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
      if (G.sfx && typeof G.sfx.play === 'function' && G.sfx.play('vehicle.start', { vol: 0.9 })) return;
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
      const payRes = (typeof G.pay === 'function')
        ? G.pay(cost, { allowed: ['cash', 'qris'], preferred: 'cash', label: `Isi BBM · ${sourceLabel}`, source: 'fuel' })
        : (G.sim.money >= cost ? ((G.sim.money -= cost), (G.sim.spentToday = (G.sim.spentToday || 0) + cost), { ok: true }) : { ok: false });
      if (!payRes.ok) {
        G.showToast(`Saldo kurang! Butuh ${G.formatRp(cost)}`);
        return false;
      }
      vehicleState.fuel = Math.min(100, vehicleState.fuel + amount);
      vehicleState.emptyWarned = false;
      saveBeatDragState();
      G.updateSimHUD();
      G.updateBeatDragHud();
      G.playTone(580, 0.09, 'sine', 0.055);
      G.showToast(`Isi bensin selesai · BBM ${Math.round(vehicleState.fuel)}%`);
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
        G.showToast('Saldo kurang (min. Rp 5.000)');
      }
    }

    // --- 5) KOSJEK DRIVER APP: KosRide (3D Penumpang Bonceng) & KosSend (3D Paket Kurir) ---
    // Pengukuran eksak BeAT-Drag.glb (grounded min.y = 0, hadap +X):
    //   - Jok (nodes[28]): X in [-0.980, -0.080], Z in [-0.156, +0.156]
    //   - Bang Udin (pengemudi) duduk di BEAT_DRAG_SEAT_LOCAL_X = -0.155
    //   - Area belakang jok paling datar & lebar: X in [-0.500, -0.440] topY=0.7400 (halfW=0.1498),
    //     berangsur naik ke [-0.680, -0.620] topY=0.7700; behel/lampu belakang nodes[29] mulai X=-0.800
    //   - Posisi bonceng penumpang dipilih tepat di X=-0.520, Y=0.745 (0.365m di belakang Bang Udin, 0.28m depan behel!)
    const BEAT_DRAG_PILLION_X = -0.520; G.BEAT_DRAG_PILLION_X = BEAT_DRAG_PILLION_X;
    const BEAT_DRAG_PILLION_Y = 0.745; G.BEAT_DRAG_PILLION_Y = BEAT_DRAG_PILLION_Y;
    const BEAT_DRAG_CARGO_X = -0.540; G.BEAT_DRAG_CARGO_X = BEAT_DRAG_CARGO_X;
    const BEAT_DRAG_CARGO_Y = 0.755; G.BEAT_DRAG_CARGO_Y = BEAT_DRAG_CARGO_Y;

    const KOSJEK_STORAGE_KEY = 'kosjek_driver_v1';
    // Single source of truth aligned directly to Zone 0..4 landmarks (fallback when STREET_MAP_2D_LANDMARKS not yet mounted)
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
      { id: 'showroom', name: 'Showroom Jaya',      zone: 2, xNorm: 0.840, worldX: Math.round(0.840 * 1280), x: 40.0,  z: -4.85 },
      { id: 'pasar',            name: 'Pasar Melati',      zone: 3, xNorm: 0.165, worldX: Math.round(0.165 * 1280), x: 48.0, z: -4.85 },
      { id: 'minimarket',       name: 'Minimarket 24 Jam', zone: 3, xNorm: 0.395, worldX: Math.round(0.395 * 1280), x: 54.0, z: -4.85 },
      { id: 'bank',             name: 'Bank Melati',       zone: 3, xNorm: 0.635, worldX: Math.round(0.635 * 1280), x: 60.0, z: -4.85 },
      { id: 'pangkalan_angkot', name: 'Pangkalan Angkot',  zone: 3, xNorm: 0.875, worldX: Math.round(0.875 * 1280), x: 66.0, z: -4.85 },
      { id: 'spbu',             name: 'SPBU Melati',       zone: 4, xNorm: 0.255, worldX: Math.round(0.255 * 1280), x: 74.0, z: -4.85 },
      { id: 'drag_paddock',     name: 'Arena Drag 402M',   zone: 4, xNorm: 0.745, worldX: Math.round(0.745 * 1280), x: 84.0, z: -4.85 }
    ];

    const KOSJEK_FOOD_PRESETS = [
      { item: 'Bakso Urat + Teh',         shopId: 'bakso',      customer: 'Bang Jaya (SPBU Melati)',   avatarBg: '#c9562e' },
      { item: 'Gorengan Campur 10rb',     shopId: 'gorengan',   customer: 'Teller (Bank Melati)',      avatarBg: '#d97706' },
      { item: 'Nasi Bungkus & Es Teh',    shopId: 'warung',     customer: 'Mekanik (Arena Drag)',      avatarBg: '#b8532a' },
      { item: 'Paket Sembako Hemat',      shopId: 'kopdes',     customer: 'Ibu Ani (Pasar Melati)',    avatarBg: '#a93226' },
      { item: 'Paket Makan Bergizi',      shopId: 'mbg',        customer: 'Mas Dani (Showroom Jaya)',  avatarBg: '#2c7a4b' },
      { item: 'Bubur & Teh Hangat',       shopId: 'bakso',      customer: 'Suster Nita (RS Melati)',   avatarBg: '#0f766e' },
      { item: 'Kopi Hitam & Gorengan',    shopId: 'gorengan',   customer: 'Bripka Budi (Polsek)',      avatarBg: '#1d4ed8' },
      { item: 'Nasi Kotak & Air Mineral', shopId: 'mbg',        customer: 'Petugas (SPBU Melati)',     avatarBg: '#b45309' },
      { item: 'Sayur & Ayam Segar',       shopId: 'pasar',      customer: 'Sari (Kos Melati 04)',      avatarBg: '#15803d' },
      { item: 'Buah Pisang & Jeruk',      shopId: 'pasar',      customer: 'Fajar (Bengkel Jaya)',      avatarBg: '#ca8a04' },
      { item: 'Sandwich & Kopi Kaleng',   shopId: 'minimarket', customer: 'Budi (Kos Melati 04)',      avatarBg: '#0369a1' },
      { item: 'Teh Botol & Snack 2 Pack', shopId: 'minimarket', customer: 'Kru Paddock (Arena Drag)',  avatarBg: '#0284c7' }
    ];

    const KOSJEK_PASSENGER_PRESETS = [
      { name: 'Rina',  role: 'Mahasiswi',   shirt: 0x9ab39e, torsoVariant: 'cardigan', pants: 0x3b4d63, pantsVariant: 'denim', hair: 0x2b1e16, hairStyle: 'hijab',    hijabColor: 0xeadcd2, skin: 0xdcb08a, helmet: 0x149a28, bagStyle: 'sling',    bag: 0xd9b89c, blush: true,  shoes: 0x4d5d53, shoeStyle: 'sneaker', avatarBg: '#c95367' },
      { name: 'Dodi',  role: 'Staf Kantor', shirt: 0x3b6fa0, torsoVariant: 'tee',      pants: 0x2c3036, pantsVariant: 'twill', hair: 0x1e1a18, hairStyle: 'cepak',    hat: 'cap', hatColor: 0x234466, hatAccent: 0xe8edf2, skin: 0xc9966f, helmet: 0x0e8a20, bagStyle: null,       bag: 0x4b5563, shoes: 0x232220, shoeStyle: 'sneaker', avatarBg: '#2e5d8a' },
      { name: 'Budi',  role: 'Anak Kos',    shirt: 0xdfe6ee, torsoVariant: 'shirt',    pants: 0x363b42, pantsVariant: 'denim', hair: 0x191512, hairStyle: 'neat',     glasses: true, skin: 0xc48e66, helmet: 0x00880f, bagStyle: 'sling',    bag: 0x5c4632, shoes: 0x252220, shoeStyle: 'sneaker', avatarBg: '#4f6e42' },
      { name: 'Sari',  role: 'Barista',     shirt: 0xc96c4c, torsoVariant: 'cardigan', innerShirt: 0xf4eee6, pants: 0x2d3a35, pantsVariant: 'twill', hair: 0x302016, hairStyle: 'ponytail', skin: 0xe0b692, helmet: 0x16902a, bagStyle: null, bag: 0x734930, blush: true, shoes: 0x8f5b44, shoeStyle: 'sneaker', avatarBg: '#b87f20' },
      { name: 'Fajar', role: 'Teknisi',     shirt: 0xd9a838, torsoVariant: 'hoodie',   pants: 0x2f3830, pantsVariant: 'twill', hair: 0x171412, hairStyle: 'textured', skin: 0xc49068, helmet: 0x127820, bagStyle: 'backpack', bag: 0x444b3c, shoes: 0x282624, shoeStyle: 'sneaker', avatarBg: '#7a2f2f' }
    ];

    const KOSJEK_PARCEL_PRESETS = [
      { item: 'Berkas Kredit Bank',     shopId: 'bank',             sender: 'Bank Melati',      color: 0xd4b282, tape: 0x3b6fa0, size: [0.34, 0.14, 0.28] },
      { item: 'Dokumen BPKB Motor',     shopId: 'showroom',         sender: 'Showroom Jaya',    color: 0xf0eadc, tape: 0x149a28, size: [0.28, 0.16, 0.24] },
      { item: 'Paket Belanja Pasar',    shopId: 'pasar',            sender: 'Pasar Melati',     color: 0xa7c4a0, tape: 0x15803d, size: [0.34, 0.24, 0.28] },
      { item: 'Galon & Snack Dus',      shopId: 'minimarket',       sender: 'Minimarket 24J',   color: 0xe6f0fa, tape: 0x0284c7, size: [0.32, 0.24, 0.28] },
      { item: 'Sparepart Motor',        shopId: 'bengkel',          sender: 'Bengkel Jaya',     color: 0xc89f6d, tape: 0x3c434d, size: [0.34, 0.22, 0.30] },
      { item: 'Bekal Katering MBG',     shopId: 'mbg',              sender: 'Dapur MBG',        color: 0xd9a76a, tape: 0xc97a00, size: [0.30, 0.22, 0.26] },
      { item: 'Oli Mesin & Busi',       shopId: 'spbu',             sender: 'SPBU Melati',      color: 0xe2c7b8, tape: 0xdc2626, size: [0.30, 0.22, 0.24] },
      { item: 'Busi Racing & Stiker',   shopId: 'drag_paddock',     sender: 'Arena Drag 402M',  color: 0xf2dfc4, tape: 0xd97706, size: [0.28, 0.18, 0.24] },
      { item: 'Paket Obat & Vitamin',   shopId: 'rs_melati',        sender: 'RS Melati',        color: 0xe2f3ec, tape: 0x0f766e, size: [0.26, 0.18, 0.24] },
      { item: 'Surat Resmi SKCK',       shopId: 'polsek',           sender: 'Polsek Melati',    color: 0xe4e6eb, tape: 0x1d4ed8, size: [0.32, 0.12, 0.26] },
      { item: 'Kiriman Karcis Angkot',  shopId: 'pangkalan_angkot', sender: 'Pangkalan Angkot', color: 0xe6e0f5, tape: 0x6d28d9, size: [0.28, 0.16, 0.22] }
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
    const courierBeacon = new THREE.Group(); G.courierBeacon = courierBeacon;
    courierBeacon.name = 'KosJek_Beacon_FX';
    const beaconRingMat = new THREE.MeshBasicMaterial({
      color: 0x18a33a, side: THREE.DoubleSide, transparent: true, opacity: 0.72, depthWrite: false
    });
    const beaconRing = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.24, 28), beaconRingMat); G.beaconRing = beaconRing;
    beaconRing.rotation.x = -Math.PI * 0.5;
    beaconRing.position.y = 0.06;
    courierBeacon.add(beaconRing);

    const beaconColMat = new THREE.MeshBasicMaterial({
      color: 0x26c24a, side: THREE.DoubleSide, transparent: true, opacity: 0.22,
      depthWrite: false, blending: THREE.AdditiveBlending
    }); G.beaconColMat = beaconColMat;
    const beaconCol = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.78, 4.2, 14, 1, true), beaconColMat); G.beaconCol = beaconCol;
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
      if (G.sfx && typeof G.sfx.play === 'function') {
        G.sfx.play('ui.notify_soft', {
          vol: 1.0,
          fallback: () => {
            G.playTone(880, 0.12, 'triangle', 0.075);
            setTimeout(() => G.playTone(1174.66, 0.18, 'triangle', 0.07), 110);
            setTimeout(() => G.playTone(1567.98, 0.26, 'sine', 0.065), 240);
          }
        });
        return;
      }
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

    function _getKosJekLocations() {
      const lmMap = G && G.STREET_MAP_2D_LANDMARKS;
      if (!lmMap) return KOSJEK_LOCATIONS;
      const byId = new Map(KOSJEK_LOCATIONS.map((l) => [l.id, l]));
      const activeIds = new Set(
        (Array.isArray(G.SM2D_ZONES) ? G.SM2D_ZONES : []).map((z) => z.id)
      );
      const out = [];
      Object.values(lmMap).forEach((lm) => {
        if (!lm) return;
        if (activeIds.size && !activeIds.has(lm.zone)) return;
        const base = byId.get(lm.id) || {};
        out.push({
          ...base,
          id: lm.id,
          name: lm.label || base.name || lm.id,
          zone: lm.zone,
          xNorm: lm.xNorm,
          worldX: lm.worldX,
          x: typeof base.x === 'number' ? base.x : 0,
          z: typeof base.z === 'number' ? base.z : -4.85
        });
      });
      return out.length >= 2 ? out : KOSJEK_LOCATIONS;
    }

    function _getKosJekLocById(id) {
      const list = _getKosJekLocations();
      return list.find((l) => l.id === id) || list[0];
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
          G.showToast('Orderan lagi sepi jam segini');
        }
        return false;
      }

      const allLocs = _getKosJekLocations();
      const openLocs = allLocs.filter(l => typeof G.v17IsLandmarkOpen !== 'function' || G.v17IsLandmarkOpen(l.id));
      const validLocs = openLocs.length >= 2 ? openLocs : allLocs;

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

      // Always pick a cross-zone, non-short dropoff (prefer >= 2 zone gap & >= 360m!)
      function pickFarDropoff(fromLoc, pool) {
        const other = pool.filter((l) => l.id !== fromLoc.id && l.zone !== fromLoc.zone);
        if (!other.length) return pool.find((l) => l.id !== fromLoc.id) || pool[0];
        const far2 = other.filter((l) => Math.abs((l.zone || 0) - (fromLoc.zone || 0)) >= 2);
        const farDist = (far2.length ? far2 : other).filter((l) => _getKosJekZoneDistMeters(fromLoc, l) >= 360);
        const finalPool = farDist.length ? farDist : (far2.length ? far2 : other);
        return finalPool[Math.floor(Math.random() * finalPool.length)] || other[0];
      }

      if (type === 'food') {
        preset = openFoodPresets[Math.floor(Math.random() * openFoodPresets.length)];
        pickup = _getKosJekLocById(preset.shopId);
        dropoff = pickFarDropoff(pickup, validLocs);
      } else if (type === 'send') {
        const openParcelPresets = KOSJEK_PARCEL_PRESETS.filter(p => !p.shopId || typeof G.v17IsLandmarkOpen !== 'function' || G.v17IsLandmarkOpen(p.shopId));
        const pPool = openParcelPresets.length ? openParcelPresets : KOSJEK_PARCEL_PRESETS;
        preset = pPool[Math.floor(Math.random() * pPool.length)];
        let preferShop = preset.shopId || validLocs[Math.floor(Math.random() * validLocs.length)].id;
        if (typeof G.v17IsLandmarkOpen === 'function' && !G.v17IsLandmarkOpen(preferShop)) {
          preferShop = validLocs[Math.floor(Math.random() * validLocs.length)].id;
        }
        pickup = _getKosJekLocById(preferShop);
        dropoff = pickFarDropoff(pickup, validLocs);
      } else {
        preset = KOSJEK_PASSENGER_PRESETS[Math.floor(Math.random() * KOSJEK_PASSENGER_PRESETS.length)];
        pickup = validLocs[Math.floor(Math.random() * validLocs.length)];
        dropoff = pickFarDropoff(pickup, validLocs);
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

    function isKosJekRidingVehicle() {
      if (typeof streetWorld === 'undefined' || streetWorld.zone !== 'street' || streetWorld.shopOpen) return false;
      const in2d = (typeof G.isStreetMap2DActive === 'function' && G.isStreetMap2DActive());
      if (in2d) {
        return Boolean(typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.mode === 'bike');
      }
      return Boolean(typeof vehicleState !== 'undefined' && vehicleState.riding);
    }

    function acceptKosJekOffer() {
      const offer = kosjekState.pendingOffer;
      if (!offer || kosjekState.activeOrder) return false;
      if (!isKosJekRidingVehicle()) {
        G.playTone(230, 0.08, 'sine', 0.05);
        G.showToast('Naik kendaraan dulu');
        if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
        if (G.phoneState && G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
        return false;
      }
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
        const groundY = G.getStreetSurfaceY(pp.z);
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
      G.showToast(`Order diterima · Jemput di ${offer.pickup.name}`);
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
        G.showToast('Order dibatalkan · Rating turun');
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
}
