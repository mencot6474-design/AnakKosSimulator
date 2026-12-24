// ============================================================================
// Module: src/scenes/street/street-2d-renderer.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================
import { getZoneBgImage, getZoneDef, getZoneNightGlowXs, isStreetBlockingModalOpen } from '../../config/world-zones.js';
import { createStreetLightingController } from './street-lighting-engine.js';

export function initStreet2DRenderer(G) {
  const streetLighting = createStreetLightingController();
  G.streetLighting = streetLighting;
  window.StreetLighting = streetLighting;

  // Register hoisted shared functions on G
  G.v17IsNightCurfew = v17IsNightCurfew;
  G.v17IsDuskThinning = v17IsDuskThinning;
  G.v17IsLandmarkOpen = v17IsLandmarkOpen;
  G.v17GetNightFreelanceJob = v17GetNightFreelanceJob;
  G.navigateStreetMap2D = navigateStreetMap2D;
  G.openStreetMap2D = openStreetMap2D;
  G.closeStreetMap2D = closeStreetMap2D;
  G._drawSm2dRealisticCharShadow = _drawSm2dRealisticCharShadow;
  G.renderStreetMap2DCanvas = renderStreetMap2DCanvas;
  G.tickStreetMap2D = tickStreetMap2D;

    const V17_LANDMARK_HOURS = {
      kos:      { open: 0, close: 24, is24h: true,  name: 'Kos Melati 04',        label: '24 Jam' },
      bakso:    { open: 7, close: 16, is24h: false, name: 'Bakso Mas Joko',       label: '07:00–16:00' },
      gorengan: { open: 7, close: 16, is24h: false, name: 'Ibu Gorengan',         label: '07:00–16:00' },
      mbg:      { open: 7, close: 15, is24h: false, name: 'Dapur Sentra MBG',     label: '07:00–15:00' },
      kopdes:   { open: 8, close: 20, is24h: false, name: 'Kopdes Merah Putih',   label: '08:00–20:00' },
      bengkel:  { open: 8, close: 20, is24h: false, name: 'Bengkel Jaya',         label: '08:00–20:00' },
      showroom: { open: 8, close: 20, is24h: false, name: 'Showroom Jaya',        label: '08:00–20:00' },
      warung:   { open: 0, close: 24, is24h: true,  name: 'Warung Madura',        label: '24 Jam' },
      rs_melati:{ open: 0, close: 24, is24h: true,  name: 'Klinik & RS Melati',   label: '24 Jam' },
      polsek:   { open: 0, close: 24, is24h: true,  name: 'Polsek Melati',        label: '24 Jam' },
      // Zona 4 (id: 3) — Pasar, Minimarket, Bank & Pangkalan Angkot
      pasar:            { open: 5, close: 14, is24h: false, name: 'Pasar Melati',          label: '05:00–14:00' },
      minimarket:       { open: 0, close: 24, is24h: true,  name: 'Minimarket 24 Jam',     label: '24 Jam' },
      bank:             { open: 8, close: 15, is24h: false, name: 'Bank Melati',           label: '08:00–15:00' },
      pangkalan_angkot: { open: 6, close: 20, is24h: false, name: 'Pangkalan Angkot',      label: '06:00–20:00' },
      // Zona 5 (id: 4) — SPBU & Balap Drag Resmi
      spbu:             { open: 0, close: 24, is24h: true,  name: 'SPBU Melati',           label: '24 Jam' },
      drag_paddock:     { open: 10, close: 22, is24h: false, name: 'Arena Drag Resmi',     label: '10:00–22:00' }
    };

    function v17GetHour() {
      const mins = (typeof G.sim !== 'undefined' && Number.isFinite(G.sim.minutes)) ? G.sim.minutes : 480;
      return Math.floor((((mins % 1440) + 1440) % 1440) / 60);
    }
    function v17IsNightCurfew() {
      const h = v17GetHour();
      return h >= 21 || h < 5;
    }
    function v17IsDuskThinning() {
      const h = v17GetHour();
      return h >= 19 && h < 21;
    }
    function v17IsLandmarkOpen(landmarkId) {
      const cfg = V17_LANDMARK_HOURS[landmarkId];
      if (!cfg || cfg.is24h) return true;
      const h = v17GetHour();
      return h >= cfg.open && h < cfg.close;
    }
    function v17GetClosedReason(landmarkId) {
      const cfg = V17_LANDMARK_HOURS[landmarkId];
      if (!cfg || cfg.is24h) return '';
      const h = v17GetHour();
      if (h >= cfg.close) {
        return `${cfg.name} udah tutup dari jam ${String(cfg.close).padStart(2, '0')}:00. Buka lagi besok jam ${String(cfg.open).padStart(2, '0')}:00.`;
      }
      return `${cfg.name} belum buka. Baru buka jam ${String(cfg.open).padStart(2, '0')}:00 (${cfg.label}).`;
    }
    function v17GetNightFreelanceJob() {
      if (!v17IsNightCurfew() || typeof G.sim === 'undefined') return null;
      const curDay = G.sim.day || 1;
      if (G.sim.nightJobDoneDay === curDay) return null;
      if (G.sim.nightJobRollDay !== curDay) {
        G.sim.nightJobRollDay = curDay;
        if (Math.random() < 0.40) {
          const pool = ['data', 'banner'];
          if ((G.sim.freelanceDone || 0) >= 3) pool.push('code');
          G.sim.nightJobId = pool[Math.floor(Math.random() * pool.length)];
        } else {
          G.sim.nightJobId = null;
        }
      }
      return G.sim.nightJobId || null;
    }

    function executeStreetMap2DArrival(landmarkId) {
      const lm = G.STREET_MAP_2D_LANDMARKS[landmarkId];
      if (!lm) return;
      if (G.completeStreetMap2DKosJekStep(landmarkId)) return;
      if (G.streetMap2DState.mode === 'bike') {
        G.playTone(230, 0.08, 'sine', 0.05);
        G.showToast('Turun dulu');
        return;
      }
      if (lm.action !== 'room' && !v17IsLandmarkOpen(landmarkId)) {
        G.playTone(230, 0.08, 'sine', 0.04);
        G.showToast(v17GetClosedReason(landmarkId));
        return;
      }
      if (lm.action === 'room') {
        G.switchWorldZone('interior');
        return;
      }
      if (typeof G.enterBuilding === 'function' && G.getInteriorDef && G.getInteriorDef(landmarkId)) {
        if (G.enterBuilding(landmarkId)) return;
      }
      if (lm.shopKey && typeof G.openStreetShopModal === 'function') {
        G.openStreetShopModal(lm.shopKey);
      }
    }

    function navigateStreetMap2D(landmarkId) {
      const lm = G.STREET_MAP_2D_LANDMARKS[landmarkId];
      if (!lm) return;
      if (G.streetWorld.shopOpen || (typeof G.phoneState !== 'undefined' && G.phoneState.open)) return;

      // Cross-zone jump if landmark lives in the other zone
      if (lm.zone !== G.streetMap2DState.currentZone) {
        const spawnSide = lm.zone > G.streetMap2DState.currentZone ? 'left' : 'right';
        G.transitionStreetMap2DZone(lm.zone, spawnSide, landmarkId);
        return;
      }

      const destX = lm.worldX;
      const dist = Math.abs(destX - G.streetMap2DState.worldX);
      if (dist < 28) {
        executeStreetMap2DArrival(landmarkId);
        return;
      }

      G.streetMap2DState.targetX = destX;
      G.streetMap2DState.pendingLandmarkId = landmarkId;
      G.streetMap2DState.facing = destX >= G.streetMap2DState.worldX ? 1 : -1;
      G.streetMap2DState.moving = true;

      const isBike = G.streetMap2DState.mode === 'bike';
      const fuel = (typeof G.vehicleState !== 'undefined') ? (G.vehicleState.fuel || 0) : 100;
      const isPush = isBike && fuel <= 0.1;
      if (isBike && !isPush) {
        // Fuel drains smoothly frame-by-frame based on actual distance driven in tickStreetMap2D (5% per full map)
      } else if (isPush) {
        G.showToast('BBM habis — dorong');
        G.playTone(240, 0.08, 'sine', 0.04);
      } else {
        G.playTone(360, 0.05, 'triangle', 0.04);
      }
      G.syncStreetMap2DHud();
    }

    function openStreetMap2D(opts) {
      const mapEl = document.getElementById('street-map-2d');
      if (!mapEl) return;
      const startZone = (opts && typeof opts.zone === 'number') ? opts.zone : 0;
      const startX = (opts && typeof opts.worldX === 'number') ? opts.worldX : 285;
      G.streetMap2DState.open = true;
      G.streetMap2DState.currentZone = startZone;
      G.streetMap2DState.zoneTransitioning = false;
      G.streetMap2DState.moving = false;
      G.streetMap2DState.pendingLandmarkId = null;
      G.streetMap2DState.worldX = startX;
      G.streetMap2DState.targetX = startX;
      G.streetMap2DState.camX = 0;
      G.streetMap2DState.lastTod = '';
      G.streetMap2DState._pendingFuelPx = 0;
      G.streetMap2DState._fuelSaveAccum = 0;
      document.body.classList.add('sm2d-active');
      mapEl.classList.add('open');
      if (typeof G.sim !== 'undefined') {
        G.sim.wentOutsideToday = true;
        G.sim.indoorStreakDays = 0;
        if (G.sim.burnout) {
          G.sim.burnout = false;
          G.sim.mood = Math.min(100, (G.sim.mood || 0) + 8);
          if (typeof G.syncKosWorkRigBar === 'function') G.syncKosWorkRigBar();
          if (typeof G.showToast === 'function') G.showToast('Udara segar · Sumpek hilang (+8% Mood)');
        }
      }
      G.updateStreetMap2DAvatar();
      G.syncStreetMap2DHud();
      if (G.streetCombat && typeof G.streetCombat.preloadHeroAttacks === 'function') {
        G.streetCombat.preloadHeroAttacks();
      }
      renderStreetMap2DCanvas();
    }

    function closeStreetMap2D() {
      const mapEl = document.getElementById('street-map-2d');
      G.streetMap2DState.open = false;
      G.streetMap2DState.zoneTransitioning = false;
      G.streetMap2DState.moving = false;
      G.streetMap2DState.pendingLandmarkId = null;
      G.streetMap2DState.keys.left = false;
      G.streetMap2DState.keys.right = false;
      G.streetMap2DState.keys.shift = false;
      G.streetMap2DState.analogX = 0;
      if (G.streetCombat && typeof G.streetCombat.endFightQuietly === 'function') {
        G.streetCombat.endFightQuietly();
      }
      document.body.classList.remove('sm2d-active');
      if (mapEl) mapEl.classList.remove('open');
      if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
    }

    function _drawSm2dSkyFallback(ctx, W, H, todKey, camX, timeSec) {
      let c0 = '#78a9ce', c1 = '#c5dce5', c2 = '#f6e7c6';
      if (todKey === 'siang') { c0 = '#5e97c9'; c1 = '#a7cce3'; c2 = '#e4e8e3'; }
      else if (todKey === 'sore') { c0 = '#4e5d84'; c1 = '#c98863'; c2 = '#f4c887'; }
      else if (todKey === 'malam') { c0 = '#172033'; c1 = '#28324a'; c2 = '#47414f'; }

      const g = ctx.createLinearGradient(0, 0, 0, H * 0.72);
      g.addColorStop(0, c0);
      g.addColorStop(0.58, c1);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Stars at night / dusk
      if (todKey === 'malam' || todKey === 'sore') {
        const starOp = todKey === 'malam' ? 0.85 : 0.22;
        ctx.fillStyle = `rgba(255, 245, 214, ${starOp})`;
        for (let i = 0; i < 26; i++) {
          const sx = ((i * 173 - camX * 0.04) % W + W) % W;
          const sy = (i * 53) % (H * 0.34);
          const r = 1 + (i % 2) * 0.8 + Math.sin(timeSec * 2 + i) * 0.35;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(0.6, r), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Sun / Moon
      const sunX = W * 0.8 - camX * 0.05;
      const sunY = H * (todKey === 'sore' ? 0.32 : 0.17);
      if (todKey === 'malam') {
        ctx.save();
        ctx.fillStyle = '#f8efd2';
        ctx.shadowColor = 'rgba(248, 232, 180, 0.7)';
        ctx.shadowBlur = 24;
        ctx.beginPath(); ctx.arc(sunX, sunY, 24, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = c0;
        ctx.beginPath(); ctx.arc(sunX + 9, sunY - 6, 20, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        const sg = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 68);
        sg.addColorStop(0, 'rgba(255, 251, 230, 0.95)');
        sg.addColorStop(0.35, 'rgba(255, 214, 130, 0.65)');
        sg.addColorStop(1, 'rgba(255, 214, 130, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(sunX, sunY, 68, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Hazy distant Jakarta-style skyline & clouds (0.12x parallax)
      const skyOff = -camX * 0.12;
      ctx.fillStyle = todKey === 'malam' ? 'rgba(42, 48, 66, 0.72)' : (todKey === 'sore' ? 'rgba(130, 96, 86, 0.36)' : 'rgba(148, 168, 182, 0.38)');
      const blocks = [
        [40, 140, 62], [110, 175, 48], [210, 120, 74], [320, 195, 56],
        [430, 135, 68], [560, 160, 52], [680, 210, 64], [820, 140, 80],
        [960, 180, 58], [1080, 130, 72], [1220, 165, 62], [1360, 190, 54],
        [1490, 145, 70], [1640, 125, 60]
      ];
      const baseH = H * 0.68;
      for (let i = 0; i < blocks.length; i++) {
        const [bx, bh, bw] = blocks[i];
        const drawX = ((bx + skyOff) % 1750 + 1750) % 1750 - 90;
        ctx.fillRect(drawX, baseH - bh, bw, bh + 40);
      }
    }

    function _drawGerobakBaksoFallback(ctx, x, footY, scale, timeSec) {
      ctx.save();
      ctx.translate(x, footY);
      ctx.scale(scale, scale);
      // Ground contact shadow
      ctx.fillStyle = 'rgba(20, 15, 10, 0.34)';
      ctx.beginPath(); ctx.ellipse(0, 2, 44, 7, 0, 0, Math.PI * 2); ctx.fill();
      // Wheels
      ctx.fillStyle = '#25211e';
      ctx.beginPath(); ctx.arc(-20, -10, 10, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(20, -10, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#756e65';
      ctx.beginPath(); ctx.arc(-20, -10, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(20, -10, 4, 0, Math.PI * 2); ctx.fill();
      // Wooden body
      ctx.fillStyle = '#6f4b2f';
      ctx.fillRect(-38, -68, 76, 56);
      ctx.strokeStyle = '#3f2818';
      ctx.lineWidth = 2;
      ctx.strokeRect(-38, -68, 76, 56);
      // Glass display window
      ctx.fillStyle = 'rgba(220, 232, 235, 0.72)';
      ctx.fillRect(-32, -62, 40, 24);
      // Stainless pot
      ctx.fillStyle = '#cbd2d6';
      ctx.fillRect(14, -64, 18, 16);
      // Awning
      ctx.fillStyle = '#265c42';
      ctx.fillRect(-44, -76, 88, 10);
      // Steam wisps
      for (let i = 0; i < 3; i++) {
        const p = (timeSec * 0.65 + i * 0.33) % 1;
        ctx.fillStyle = `rgba(255, 252, 244, ${(1 - p) * 0.55})`;
        ctx.beginPath();
        ctx.arc(23 + Math.sin(timeSec * 2 + i) * 4, -68 - p * 28, 3.5 + p * 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function _drawBeatDragFallback(ctx, x, footY, scale, facing, hasRider, timeSec) {
      ctx.save();
      ctx.translate(x, footY);
      ctx.scale(facing * scale, scale);
      ctx.fillStyle = 'rgba(18, 14, 10, 0.36)';
      ctx.beginPath(); ctx.ellipse(0, 2, 44, 7, 0, 0, Math.PI * 2); ctx.fill();
      // Tires
      ctx.fillStyle = '#232120';
      ctx.beginPath(); ctx.arc(-28, -14, 14, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(28, -14, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b4b0aa';
      ctx.beginPath(); ctx.arc(-28, -14, 6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(28, -14, 6, 0, Math.PI * 2); ctx.fill();
      // Body BeAT Drag
      ctx.fillStyle = '#b3382c';
      ctx.beginPath();
      ctx.moveTo(-34, -22); ctx.lineTo(-10, -40); ctx.lineTo(18, -36); ctx.lineTo(32, -22);
      ctx.lineTo(16, -14); ctx.lineTo(-16, -14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2c2926';
      ctx.fillRect(-14, -44, 24, 6);
      // Handlebar & mirror
      ctx.strokeStyle = '#262422'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(20, -34); ctx.lineTo(26, -54); ctx.lineTo(16, -56); ctx.stroke();
      // Rider silhouette if riding
      if (hasRider) {
        const bob = Math.sin(timeSec * 14) * 1.2;
        ctx.translate(0, bob);
        // Legs
        ctx.fillStyle = '#3f3a34';
        ctx.fillRect(-6, -52, 16, 26);
        // Torso dark tee
        ctx.fillStyle = '#2e2d2b';
        ctx.beginPath();
        ctx.roundRect(-14, -84, 26, 36, 7);
        ctx.fill();
        // Head + green KosJek helmet
        ctx.fillStyle = '#c89b78';
        ctx.beginPath(); ctx.arc(4, -95, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1b7a3d';
        ctx.beginPath(); ctx.arc(2, -98, 12, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
      }
      ctx.restore();
    }


    function _drawModularBeatDrag(ctx, x, footY, drawW, facing, wheelAngle, withRider, vibY, speedRatio = 0) {
      const spec = G.SM2D_MODULAR_VEHICLES.beat;
      const body = G.sm2dImages.beatBodyNoWheels || G.sm2dImages.beatParked;
      const wh = (window._v17ZeroGlowBeatWheel && window._v17ZeroGlowBeatWheel.complete) ? window._v17ZeroGlowBeatWheel : G.sm2dImages.beatWheel;
      const rider = G.sm2dImages.udinSeated;
      if (!body) return false;

      const s = drawW / spec.w;
      const drawH = spec.h * s;
      const topY = -drawH;
      const leftX = -drawW * 0.5;
      const ang = Number.isFinite(wheelAngle) ? wheelAngle : 0;

      ctx.save();
      ctx.translate(x, footY);
      ctx.scale(facing, 1);

      // 1. Modular seated rider drawn cleanly behind/above seat plane (or on top)
      // Draw wheels first so body fenders overlap the top rim realistically!
      if (wh && G.sm2dImages.beatBodyNoWheels) {
        [spec.rear, spec.front].forEach((ax) => {
          const axX = leftX + ax.cx * s;
          const axY = topY + ax.cy * s;
          const wr = ax.r * s;
          ctx.save();
          ctx.translate(axX, axY);
          ctx.rotate(ang);
          ctx.drawImage(wh, -wr, -wr, wr * 2, wr * 2);
          ctx.restore();
        });
      }

      // 2. Wheel-less BeAT Drag body (subtle live vibration when moving)
      ctx.save();
      ctx.translate(0, vibY || 0);
      ctx.drawImage(body, leftX, topY, drawW, drawH);

      // 3. v16.15: 3D-baked Bang Udin seated riding sprite (cruise + fast-acceleration tuck, pixel-verified on saddle, grips & footboard!)
      if (withRider && rider) {
        const useTuck = (speedRatio || 0) >= 0.45 && G.sm2dImages.udinSeatedTuck && spec.riderTuck;
        const activeRider = useTuck ? G.sm2dImages.udinSeatedTuck : rider;
        const rSpec = useTuck ? spec.riderTuck : spec.rider;
        const rx = leftX + rSpec.rx * s;
        const ry = topY + rSpec.ry * s;
        const rw = rSpec.rw * s;
        const rh = rSpec.rh * s;
        if (window.V189_SELECTED_CHAR === 'sawit_man' || window.V189_SELECTED_CHAR === 'legenda_owi') {
          const srw = rw * 1.12, srh = rh * 1.03;
          const srx = rx + rw * 0.04, sry = ry - rh * 0.065;
          ctx.save();
          ctx.translate(srx + srw * 0.42, sry + srh * 0.64);
          ctx.rotate(0.06);
          ctx.drawImage(activeRider, -srw * 0.42, -srh * 0.64, srw, srh);
          ctx.restore();
        } else {
          ctx.drawImage(activeRider, rx, ry, rw, rh);
        }
      }
      // 3b. v16.62: Draw pillion passenger / cargo AFTER Bang Udin with clean spacing so knee & thigh never clip!
      if (withRider && window.KosJekProSystem && typeof window.KosJekProSystem.drawBikeCargo === 'function') {
        window.KosJekProSystem.drawBikeCargo(ctx, 'beat', leftX, topY, drawW, drawH, s, speedRatio, performance.now() * 0.001);
      }

      // 3c. Optical volumetric headlight & ruby taillight on player's BeAT Drag (deferred after multiply grade!)
      const _hlAlpha = (streetLighting && streetLighting.current) ? streetLighting.current.head : 0;
      if (withRider && _hlAlpha > 0.025 && streetLighting && typeof streetLighting.drawVehicleLights === 'function') {
        streetLighting.drawVehicleLights(ctx, {
          kind: 'beat',
          leftX,
          topY,
          drawW,
          drawH,
          groundY: -(vibY || 0),
          intensity: _hlAlpha
        });
      }
      ctx.restore();

      ctx.restore();
      return true;
    }
    G._drawModularBeatDrag = _drawModularBeatDrag;

    function _drawModularMpvCar(ctx, x, footY, drawW, dir, wheelAngle, variant, todKey) {
      const spec = G.SM2D_MODULAR_VEHICLES.mpv;
      const body = G.sm2dImages.mpvBodyNoWheels || G.sm2dImages.mpvCar;
      const wh = G.sm2dImages.mpvWheel;
      if (!body) return false;

      const s = drawW / spec.w;
      const drawH = spec.h * s;
      const topY = -drawH;
      const leftX = -drawW * 0.5;
      const ang = Number.isFinite(wheelAngle) ? wheelAngle : 0;
      const tod = todKey || 'siang';

      ctx.save();
      ctx.translate(x, footY);

      // 0A. Soft wide ambient road shadow (continuous smooth sun angle)
      const _ls = streetLighting && streetLighting.current;
      const sunShift = _ls ? (_ls.sunShiftFactor * 14 * s) : (tod === 'pagi' ? -10 * s : (tod === 'sore' ? 14 * s : 2 * s));
      const castGrad = ctx.createRadialGradient(sunShift, -2 * s, drawW * 0.12, sunShift, -1 * s, drawW * 0.52);
      castGrad.addColorStop(0, 'rgba(14, 11, 8, 0.44)');
      castGrad.addColorStop(0.65, 'rgba(14, 11, 8, 0.22)');
      castGrad.addColorStop(1, 'rgba(14, 11, 8, 0.0)');
      ctx.fillStyle = castGrad;
      ctx.beginPath();
      ctx.ellipse(sunShift, -1 * s, drawW * 0.50, Math.max(5, 11 * s), 0, 0, Math.PI * 2);
      ctx.fill();

      // 0B. Deep undercarriage AO directly beneath chassis
      const aoGrad = ctx.createLinearGradient(-drawW * 0.42, 0, drawW * 0.42, 0);
      aoGrad.addColorStop(0, 'rgba(8, 7, 6, 0.0)');
      aoGrad.addColorStop(0.16, 'rgba(8, 7, 6, 0.56)');
      aoGrad.addColorStop(0.84, 'rgba(8, 7, 6, 0.56)');
      aoGrad.addColorStop(1, 'rgba(8, 7, 6, 0.0)');
      ctx.fillStyle = aoGrad;
      ctx.beginPath();
      ctx.ellipse(0, -3 * s, drawW * 0.43, Math.max(3.2, 6.2 * s), 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(dir, 1);

      // 0C. Optical volumetric headlight & ruby taillight (deferred after foreground multiply grade!)
      const headA = _ls ? _ls.head : (tod === 'malam' ? 1.0 : (tod === 'sore' ? 0.25 : 0));
      if (headA > 0.025 && streetLighting && typeof streetLighting.drawVehicleLights === 'function') {
        streetLighting.drawVehicleLights(ctx, {
          kind: 'mpv',
          leftX,
          topY,
          drawW,
          drawH,
          groundY: 0,
          intensity: headA
        });
      }

      // Compute cohesive base color-grading filter cached once offscreen (zero per-frame ctx.filter stall!)
      let filterKey = 'white';
      let filterStr = 'sepia(0.10) saturate(0.94) brightness(0.95) contrast(1.03)';
      if (variant === 'silver') {
        filterKey = 'silver';
        filterStr = 'sepia(0.08) saturate(0.75) brightness(0.84) contrast(1.07)';
      } else if (variant === 'dark') {
        filterKey = 'dark';
        filterStr = 'sepia(0.06) saturate(0.68) brightness(0.62) contrast(1.14)';
      }

      // 1. Tight tire contact shadows + rotating alloy wheels behind the wheel-well arches
      if (wh && G.sm2dImages.mpvBodyNoWheels) {
        const whKey = tod === 'malam' ? 'wh_malam' : 'wh_day';
        const whFilter = tod === 'malam' ? 'brightness(0.68)' : 'brightness(0.90) sepia(0.10)';
        const gradedWh = _getSm2dFilteredSprite(wh, whKey, whFilter);
        [spec.rear, spec.front].forEach((ax) => {
          const axX = leftX + ax.cx * s;
          const axY = topY + ax.cy * s;
          const wr = ax.r * s;
          ctx.fillStyle = 'rgba(6, 5, 4, 0.68)';
          ctx.beginPath();
          ctx.ellipse(axX, -0.5 * s, wr * 1.05, Math.max(2.2, 3.6 * s), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.save();
          ctx.translate(axX, axY);
          ctx.rotate(ang);
          ctx.drawImage(gradedWh, -wr, -wr, wr * 2, wr * 2);
          ctx.restore();
        });
      }

      // 2. Wheel-less MPV body with cohesive street color grading (pre-baked offscreen)
      const gradedBody = _getSm2dFilteredSprite(body, filterKey, filterStr);
      ctx.drawImage(gradedBody, leftX, topY, drawW, drawH);
      ctx.restore();
      return true;
    }

    // Zero-GPU-stall cached sprite color grader (replaces per-frame ctx.filter on Android Chrome/WebView!)
    const _sm2dFilteredSpriteCache = new WeakMap();
    function _getSm2dFilteredSprite(img, key, filterCss) {
      if (!img || !img.width || !img.height || typeof document === 'undefined') return img;
      let byKey = _sm2dFilteredSpriteCache.get(img);
      if (!byKey) {
        byKey = Object.create(null);
        _sm2dFilteredSpriteCache.set(img, byKey);
      }
      if (byKey[key]) return byKey[key];
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext('2d');
      if (!g) return img;
      g.filter = filterCss;
      g.drawImage(img, 0, 0);
      g.filter = 'none';
      byKey[key] = c;
      return c;
    }

    // v16.12: Realistic 2D Outdoor Character & Mob Shadow System (Cached Silhouette Cast + Dual-Layer Soft Contact AO)
    const _sm2dShadowSilhouetteCache = new WeakMap();
    function _getSm2dShadowSilhouette(img) {
      if (!img || !img.width || !img.height) return null;
      let cached = _sm2dShadowSilhouetteCache.get(img);
      if (cached) return cached;
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const sctx = c.getContext('2d');
      sctx.drawImage(img, 0, 0);
      sctx.globalCompositeOperation = 'source-in';
      const grad = sctx.createLinearGradient(0, c.height, 0, 0);
      grad.addColorStop(0.0, 'rgba(14, 11, 10, 0.92)');
      grad.addColorStop(0.45, 'rgba(14, 11, 10, 0.48)');
      grad.addColorStop(1.0, 'rgba(14, 11, 10, 0.08)');
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, c.width, c.height);
      _sm2dShadowSilhouetteCache.set(img, c);
      return c;
    }

    function _getSm2dShadowSun(todKey) {
      if (streetLighting && streetLighting.current && streetLighting.current.shadowSun) {
        return streetLighting.current.shadowSun;
      }
      if (todKey === 'pagi') return { skewX: -0.52, scaleY: 0.22, castAlpha: 0.30, contactAlpha: 0.48, rgb: '16, 14, 18' };
      if (todKey === 'sore') return { skewX: 0.62, scaleY: 0.24, castAlpha: 0.34, contactAlpha: 0.50, rgb: '22, 13, 10' };
      if (todKey === 'malam') return { skewX: 0.12, scaleY: 0.13, castAlpha: 0.18, contactAlpha: 0.42, rgb: '8, 10, 18' };
      return { skewX: -0.20, scaleY: 0.16, castAlpha: 0.28, contactAlpha: 0.54, rgb: '14, 12, 10' };
    }

    function _drawSm2dRealisticCharShadow(ctx, img, x, groundY, drawW, drawH, facing, contactRx, scaleFactor, todKey, isWidePose) {
      const sun = _getSm2dShadowSun(todKey);
      const contactRy = 3.2 * scaleFactor;

      // Layer 1: Directional Projected Silhouette Cast Shadow (world-space sun skew, grounded on sidewalk behind feet)
      const sil = _getSm2dShadowSilhouette(img);
      if (sil) {
        ctx.save();
        ctx.globalAlpha = sun.castAlpha;
        ctx.transform(facing, 0, -sun.skewX, sun.scaleY, x, groundY);
        ctx.drawImage(sil, -drawW * 0.5, -drawH, drawW, drawH);
        ctx.restore();
      }

      // Layer 2: Soft Ambient Occlusion Penumbra (radial gradient, zero hard oval edge)
      const aoRx = contactRx * 1.48;
      const aoRy = contactRy * 1.65;
      ctx.save();
      ctx.translate(x + sun.skewX * 4.5 * scaleFactor, groundY);
      ctx.scale(1, aoRy / Math.max(1, aoRx));
      const aoGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, aoRx);
      aoGrad.addColorStop(0.0, `rgba(${sun.rgb}, ${(sun.contactAlpha * 0.44).toFixed(3)})`);
      aoGrad.addColorStop(0.52, `rgba(${sun.rgb}, ${(sun.contactAlpha * 0.18).toFixed(3)})`);
      aoGrad.addColorStop(1.0, `rgba(${sun.rgb}, 0)`);
      ctx.fillStyle = aoGrad;
      ctx.beginPath();
      ctx.arc(0, 0, aoRx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Layer 3: Tight Foot Contact Shadow right under soles (dual-foot spread on wide stride)
      const drawCore = (cx, rx, ry, alpha) => {
        ctx.save();
        ctx.translate(cx, groundY + 0.4 * scaleFactor);
        ctx.scale(1, ry / Math.max(1, rx));
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0.0, `rgba(${sun.rgb}, ${alpha.toFixed(3)})`);
        g.addColorStop(0.55, `rgba(${sun.rgb}, ${(alpha * 0.45).toFixed(3)})`);
        g.addColorStop(1.0, `rgba(${sun.rgb}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      if (isWidePose) {
        const spread = contactRx * 0.46;
        drawCore(x - spread, contactRx * 0.56, contactRy * 0.72, sun.contactAlpha * 0.92);
        drawCore(x + spread, contactRx * 0.56, contactRy * 0.72, sun.contactAlpha * 0.92);
      } else {
        drawCore(x, contactRx * 0.88, contactRy * 0.78, sun.contactAlpha);
      }
    }

    function renderStreetMap2DCanvas() {
      if (typeof document !== 'undefined' && document.hidden) return;
      const canvas = document.getElementById('sm2d-canvas');
      if (!canvas) return;
      const dpr = Math.min(G.IS_MOBILE_PERF ? 1.5 : 2, window.devicePixelRatio || 1);
      const W = window.innerWidth || 1280;
      const H = window.innerHeight || 720;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      const ctx = canvas.getContext('2d');
      const _cbShake = (G.streetCombat && typeof G.streetCombat.getShakeOffset === 'function')
        ? G.streetCombat.getShakeOffset()
        : { x: 0, y: 0 };
      const _cbCam = (G.streetCombat && typeof G.streetCombat.getCameraTransform === 'function')
        ? G.streetCombat.getCameraTransform(W, H)
        : { zoom: 1.0, tx: 0, ty: 0 };
      ctx.setTransform(
        dpr * _cbCam.zoom,
        0,
        0,
        dpr * _cbCam.zoom,
        (_cbCam.tx + _cbShake.x) * dpr,
        (_cbCam.ty + _cbShake.y) * dpr
      );

      const tod = G._getMap2DTodInfo(G.sim.minutes);
      const wxKind = (window.WeatherSystem && window.WeatherSystem.state && window.WeatherSystem.state.kind) || 'cerah';
      const lightState = streetLighting.update(G.sim.minutes, wxKind, performance.now());
      const z = G.streetMap2DState.currentZone;
      const camX = 0; // v14.0 full-framed discrete zone (zero awkward half-crop!)
      const timeSec = G.streetMap2DState.steamTime;

      // Proportional architectural scale locked to full-framed viewport width
      const scaleFactor = W / G.SM2D_PANEL_W;

      // LAYER 0..2: Dynamic full-frame diorama lookup from WORLD_ZONES (scales to Zone 0..5+)
      const activeFullBg = getZoneBgImage(G, z);

      // Exact ground-plane bands aligned to unified diorama (or legacy Layer 2 fallback)
      const bottomHudSafe = 78;
      const groundH = Math.max(178, Math.min(242, H * 0.30));
      const layer2TopY = H - groundH;
      let sidewalkLineY = layer2TopY + groundH * (12 / 168);
      let curbTopY = layer2TopY + groundH * (31 / 168);
      let curbBottomY = layer2TopY + groundH * (64 / 168);
      let sidewalkBaseY = layer2TopY + groundH * (26 / 168);
      let bikeRoadY = Math.min(H - bottomHudSafe - 16, layer2TopY + groundH * (98 / 168));
      let farLaneY = H - bottomHudSafe - 12;
      let nearLaneY = H - 22;
      if (activeFullBg) {
        const bgScale = Math.max(W / activeFullBg.width, H / activeFullBg.height);
        const bgH = activeFullBg.height * bgScale;
        const bgTop = H - bgH;
        sidewalkLineY = bgTop + bgH * 0.730;
        sidewalkBaseY = bgTop + bgH * 0.768;
        curbTopY      = bgTop + bgH * 0.778;
        curbBottomY   = bgTop + bgH * 0.806;
        bikeRoadY     = bgTop + bgH * 0.862;
        farLaneY      = bgTop + bgH * 0.888;
        nearLaneY     = bgTop + bgH * 0.968;
      }
      const playerFootY = sidewalkBaseY;
      const roadLaneY = farLaneY;
      if (activeFullBg) {
        const sScale = Math.max(W / activeFullBg.width, H / activeFullBg.height);
        const bw = activeFullBg.width * sScale;
        const bh = activeFullBg.height * sScale;
        const bx = (W - bw) * 0.5;
        const by = H - bh;
        ctx.drawImage(activeFullBg, bx, by, bw, bh);
        streetLighting.drawBackgroundAtmosphere(ctx, W, H, sidewalkLineY, timeSec, lightState);
      } else {
        // LAYER 0: Photo-Realistic Sky & Hazy Skyline (per-zone static backdrop + smooth ToD lighting)
        if (G.sm2dImages.sky) {
          const sky = G.sm2dImages.sky;
          const sScale = Math.max(H / sky.height, W / sky.width);
          const sw = sky.width * sScale;
          const sh = sky.height * sScale;
          const skyShift = z === 1 ? -Math.min(48, Math.max(0, sw - W)) : 0;
          ctx.drawImage(sky, skyShift, 0, sw, sh);
        } else {
          _drawSm2dSkyFallback(ctx, W, H, tod.key, z * 220, timeSec);
        }
        streetLighting.drawBackgroundAtmosphere(ctx, W, H, sidewalkLineY, timeSec, lightState);

        // LAYER 2: Full-framed weathered sidewalk, black-white curbstone, cracked asphalt & zebra cross
        if (G.sm2dImages.layer2) {
          ctx.drawImage(G.sm2dImages.layer2, 0, H - groundH, W, groundH);
        } else {
          ctx.fillStyle = '#585855';
          ctx.fillRect(0, H - groundH, W, groundH);
        }

        // v15.9 FRESH MIDGROUND LAYER: Brand-new photorealistic neighborhood walls, trees, ruko & toren behind modular buildings
        const mgImg = z === 0 ? G.sm2dImages.midgroundZone0 : G.sm2dImages.midgroundZone1;
        if (mgImg) {
          const mgW = W;
          const mgH = mgImg.height * (mgW / mgImg.width);
          const mgY = sidewalkLineY - mgH + 8 * scaleFactor;
          ctx.save();
          ctx.globalAlpha = 0.95;
          ctx.drawImage(mgImg, 0, mgY, mgW, mgH);
          ctx.restore();
        }
      }

      // v15.6 MODULAR BUILDINGS: Only fallback when unified full-frame diorama is not yet loaded
      if (!activeFullBg) for (let bi = 0; bi < G.SM2D_MODULAR_BUILDINGS.length; bi++) {
        const mb = G.SM2D_MODULAR_BUILDINGS[bi];
        if (mb.zone !== z) continue;
        const bImg = G.sm2dImages[mb.key];
        if (!bImg) continue;
        const bw = mb.widthPx * scaleFactor;
        const bh = bImg.height * (bw / bImg.width);
        const bx = mb.xNorm * W - bw * 0.5;
        const by = sidewalkLineY + (mb.baseOffsetY || 0) * scaleFactor - bh;
        // Soft subtle grounded sidewalk contact shadow
        ctx.fillStyle = 'rgba(18, 13, 9, 0.24)';
        ctx.beginPath();
        ctx.ellipse(mb.xNorm * W, sidewalkBaseY + 1, bw * 0.46, 5.2 * scaleFactor, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(bImg, bx, by, bw, bh);
      }

      // Zone 0: Gerobak Bakso parked on flat concrete sidewalk above curbTopY + rising steam
      if (z === 0) {
        const baksoSX = G.STREET_MAP_2D_LANDMARKS.bakso.xNorm * W;
        if (G.sm2dImages.gerobakBakso) {
          const gb = G.sm2dImages.gerobakBakso;
          const gh = 96 * scaleFactor; // v13.11: 1.78m (0.89x kos gate 108px @ 54px/m)
          const gw = gb.width * (gh / gb.height);
          const baksoShadowY = Math.min(curbTopY - 2, sidewalkBaseY + 1);
          ctx.fillStyle = 'rgba(18, 13, 9, 0.34)';
          ctx.beginPath();
          ctx.ellipse(baksoSX, baksoShadowY, gw * 0.34, 2.8 * scaleFactor, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.drawImage(gb, baksoSX - gw * 0.5, sidewalkBaseY - gh + 2, gw, gh);
          for (let i = 0; i < 3; i++) {
            const p = (timeSec * 0.55 + i * 0.33) % 1;
            ctx.fillStyle = `rgba(255, 252, 246, ${(1 - p) * 0.46})`;
            ctx.beginPath();
            ctx.arc(baksoSX - gw * 0.16 + Math.sin(timeSec * 1.9 + i) * 4, sidewalkBaseY - gh * 0.54 - p * 34, 3.5 + p * 5.5, 0, Math.PI * 2);
            ctx.fill();
          }
          // v14.5: Mas Joko (Abang Bakso vendor) — only present during 07:00-16:00 open hours
          if (G.sm2dImages.npcBakso && v17IsLandmarkOpen('bakso')) {
            const mj = G.sm2dImages.npcBakso;
            const mjh = 90 * scaleFactor;
            const mjw = mj.width * (mjh / mj.height);
            const mjX = baksoSX + gw * 0.44;
            const mjBreath = 1 + Math.sin(timeSec * 2.0 + 0.4) * 0.008;
            _drawSm2dRealisticCharShadow(ctx, mj, mjX, baksoShadowY, mjw, mjh, 1, 13.5 * scaleFactor, scaleFactor, tod.key, false);
            ctx.save();
            ctx.translate(mjX, sidewalkBaseY + 2);
            ctx.scale(1, mjBreath);
            ctx.drawImage(mj, -mjw * 0.5, -mjh, mjw, mjh);
            ctx.restore();
          }
        }
        // v14.3: Gerobak Gorengan visibly mounted on Zone 0 hotspot (xNorm ≈ 0.8047)
        const gorenganSX = G.STREET_MAP_2D_LANDMARKS.gorengan.xNorm * W;
        if (G.sm2dImages.gerobakGorengan) {
          const gg = G.sm2dImages.gerobakGorengan;
          const ggh = 96 * scaleFactor; // exact 1.78m architectural match with gerobakBakso
          const ggw = gg.width * (ggh / gg.height);
          const gorShadowY = Math.min(curbTopY - 2, sidewalkBaseY + 1);
          ctx.fillStyle = 'rgba(18, 13, 9, 0.34)';
          ctx.beginPath();
          ctx.ellipse(gorenganSX, gorShadowY, ggw * 0.36, 2.8 * scaleFactor, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.drawImage(gg, gorenganSX - ggw * 0.5, sidewalkBaseY - ggh + 2, ggw, ggh);
          // Subtle warm rising frying wok steam/smoke wisps — only when open
          if (v17IsLandmarkOpen('gorengan')) {
            for (let i = 0; i < 3; i++) {
              const p = (timeSec * 0.62 + i * 0.33 + 0.18) % 1;
              ctx.fillStyle = `rgba(255, 248, 232, ${(1 - p) * 0.40})`;
              ctx.beginPath();
              ctx.arc(gorenganSX - ggw * 0.14 + Math.sin(timeSec * 2.1 + i) * 3.8, sidewalkBaseY - ggh * 0.46 - p * 30, 3.0 + p * 5.0, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          // v14.5: Ibu Gorengan standing right beside Gerobak Gorengan — only present 07:00-16:00
          if (G.sm2dImages.npcGorengan && v17IsLandmarkOpen('gorengan')) {
            const ig = G.sm2dImages.npcGorengan;
            const igh = 85 * scaleFactor;
            const igw = ig.width * (igh / ig.height);
            const igX = gorenganSX + ggw * 0.44;
            const igBreath = 1 + Math.sin(timeSec * 1.9 + 1.5) * 0.008;
            _drawSm2dRealisticCharShadow(ctx, ig, igX, gorShadowY, igw, igh, 1, 13.0 * scaleFactor, scaleFactor, tod.key, false);
            ctx.save();
            ctx.translate(igX, sidewalkBaseY + 2);
            ctx.scale(1, igBreath);
            ctx.drawImage(ig, -igw * 0.5, -igh, igw, igh);
            ctx.restore();
          }
        }
        if (!G.sm2dImages.gerobakBakso) {
          _drawGerobakBaksoFallback(ctx, baksoSX, playerFootY - 6, 0.60 * scaleFactor, timeSec);
        }
      }

      // Parked BeAT Drag tight dual tire shadows on dark asphalt road below curbBottomY
      const _drawBeatTireShadows = (sx, fy, bw, facing) => {
        const spec = G.SM2D_MODULAR_VEHICLES.beat;
        const s = bw / spec.w;
        const leftX = -spec.w * 0.5;
        ctx.fillStyle = 'rgba(16, 12, 9, 0.42)';
        [spec.rear, spec.front].forEach((ax) => {
          const axX = sx + facing * (leftX + ax.cx) * s;
          ctx.beginPath();
          ctx.ellipse(axX, fy, ax.r * s * 0.72, 2.6 * scaleFactor, 0, 0, Math.PI * 2);
          ctx.fill();
        });
      };

      // (v16.56: Parked vehicle moved below sidewalk NPCs & walking player for true 2.5D depth order)

      // v16.57: KosJek Pro Road Visuals — Speed Bumps, Flat Asphalt Chevrons, Crazy-Taxi STOP Zone & Waiting Pickup!
      const ord = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.activeOrder : null;
      if (window.KosJekProSystem && typeof window.KosJekProSystem.drawRoadLayer === 'function') {
        window.KosJekProSystem.drawRoadLayer(ctx, W, H, z, bikeRoadY, sidewalkBaseY, curbTopY, scaleFactor, timeSec, ord, G.STREET_MAP_2D_LANDMARKS, G.streetMap2DState);
      }
      if (window.PlayableEventsSystem && typeof window.PlayableEventsSystem.drawStreetLayer === 'function') {
        window.PlayableEventsSystem.drawStreetLayer(ctx, W, H, z, bikeRoadY, sidewalkBaseY, curbTopY, scaleFactor, timeSec, G.STREET_MAP_2D_LANDMARKS, G.streetMap2DState);
      }
      // v16.89 -> v20.6: Ambient Sidewalk Life Pack (Zona 2, 3, 4 & 5)
      if (window.SidewalkLifeSystem && typeof window.SidewalkLifeSystem.draw === 'function') {
        window.SidewalkLifeSystem.draw(ctx, W, H, z, sidewalkBaseY, curbTopY, scaleFactor, timeSec, curbBottomY);
      }

      // v14.5: Zone 1 — Bang Jaya (Bengkel Jaya mechanic) — only present 08:00-20:00
      if (z === 1 && G.sm2dImages.npcBengkel && v17IsLandmarkOpen('bengkel')) {
        const bj = G.sm2dImages.npcBengkel;
        const bjh = 92 * scaleFactor;
        const bjw = bj.width * (bjh / bj.height);
        const bjX = G.STREET_MAP_2D_LANDMARKS.bengkel.xNorm * W - 62 * scaleFactor;
        const bjShadowY = Math.min(curbTopY - 2, sidewalkBaseY + 1);
        const bjBreath = 1 + Math.sin(timeSec * 1.85 + 2.2) * 0.008;
        _drawSm2dRealisticCharShadow(ctx, bj, bjX, bjShadowY, bjw, bjh, 1, 14.0 * scaleFactor, scaleFactor, tod.key, false);
        ctx.save();
        ctx.translate(bjX, sidewalkBaseY + 2);
        ctx.scale(1, bjBreath);
        ctx.drawImage(bj, -bjw * 0.5, -bjh, bjw, bjh);
        ctx.restore();
      }

      // v16.13: 3D-Baked Warga Lokal NPC — hidden during 21:00-05:00 empty night streets
      if (!v17IsNightCurfew() && G.streetMap2DState.warga && G.sm2dImages.npcWargaWalk && G.sm2dImages.npcWargaWalk.length >= 4) {
        const wShadowY = Math.min(curbTopY - 2, sidewalkBaseY + 1);
        if (G.streetCombat && G.streetCombat.isNpcInCombat('warga')) {
          G.streetCombat.drawEnemy(ctx, W, wShadowY, scaleFactor, tod.key);
        } else {
        const wg = G.streetMap2DState.warga;
        const wSX = (wg.x / G.SM2D_PANEL_W) * W;
        const wFrames = G.sm2dImages.npcWargaWalk;
        const wLen = wFrames.length;
        const wIdx = wg.frameIdx % wLen;
        const wf = (wg.pauseTimer > 0 && G.sm2dImages.npcWargaIdle) ? G.sm2dImages.npcWargaIdle : (wFrames[wIdx] || wFrames[0]);
        if (wf) {
          const wh = 90 * scaleFactor; // ~1.66m matched to Bang Udin (98px)
          const ww = wf.width * (wh / wf.height);
          const wShRx = (wg.pauseTimer > 0 ? 12.5 : 15.0) * scaleFactor;
          const wWide = wg.pauseTimer <= 0 && (wLen >= 16 ? (wIdx <= 2 || (wIdx >= 8 && wIdx <= 11)) : (wIdx === 0 || wIdx === 1 || wIdx === 6 || wIdx === 7));
          _drawSm2dRealisticCharShadow(ctx, wf, wSX, wShadowY, ww, wh, wg.dir, wShRx, scaleFactor, tod.key, wWide);
          ctx.save();
          ctx.translate(wSX, wShadowY);
          ctx.scale(wg.dir, 1);
          if (wg.pauseTimer > 0) {
            const wBreath = 1 + Math.sin(timeSec * 2.1 + 0.7) * 0.007;
            ctx.scale(1, wBreath);
          }
          ctx.drawImage(wf, -ww * 0.5, -wh, ww, wh);
          ctx.restore();
        }
        }
      }

      // v14.8: Additional Strolling Pedestrians — thin out at 19:00-20:59, 0 walkers at 21:00-05:00
      if (!v17IsNightCurfew() && !v17IsDuskThinning() && Array.isArray(G.streetMap2DState.extraPeds)) {
        for (let pi = 0; pi < G.streetMap2DState.extraPeds.length; pi++) {
          const p = G.streetMap2DState.extraPeds[pi];
          if (p.zone !== z) continue;
          const pShadowY = Math.min(curbTopY - 2, sidewalkBaseY + 1);
          const pedNpcId = p.key === 'npcKaryawanWalk' ? 'karyawan' : (p.key === 'npcPemulungWalk' ? 'pemulung' : null);
          if (pedNpcId && G.streetCombat && G.streetCombat.isNpcInCombat(pedNpcId)) {
            G.streetCombat.drawEnemy(ctx, W, pShadowY, scaleFactor, tod.key);
            continue;
          }
          const pFrames = G.sm2dImages[p.key];
          if (!pFrames || pFrames.length < 4) continue;
          const pIdx = p.pauseTimer > 0 ? p.pauseIdx : (p.frameIdx % pFrames.length);
          const pf = (p.pauseTimer > 0 && p.idleKey && G.sm2dImages[p.idleKey]) ? G.sm2dImages[p.idleKey] : (pFrames[pIdx] || pFrames[0]);
          if (!pf) continue;
          const pSX = (p.x / G.SM2D_PANEL_W) * W;
          const ph = p.hBase * scaleFactor;
          const pw = pf.width * (ph / pf.height);
          const pShRx = (p.pauseTimer > 0 ? p.shW * 0.85 : p.shW) * scaleFactor;
          const pWide = p.pauseTimer <= 0 && (pFrames.length >= 16 ? (pIdx <= 2 || (pIdx >= 8 && pIdx <= 11)) : (pIdx === 0 || pIdx === 3));
          _drawSm2dRealisticCharShadow(ctx, pf, pSX, pShadowY, pw, ph, p.dir, pShRx, scaleFactor, tod.key, pWide);
          ctx.save();
          ctx.translate(pSX, pShadowY);
          ctx.scale(p.dir, 1);
          if (p.pauseTimer > 0 && p.idleKey && G.sm2dImages[p.idleKey]) {
            const pBreath = 1 + Math.sin(timeSec * 2.0 + pi * 1.1) * 0.007;
            ctx.scale(1, pBreath);
          }
          ctx.drawImage(pf, -pw * 0.5, -ph, pw, ph);
          ctx.restore();
        }
      }

      // PLAYER: Bang Udin (walk on sidewalk; riding vehicle renders AFTER curbside parked props)
      const pSX = (G.streetMap2DState.worldX / G.SM2D_PANEL_W) * W;
      const isBike = G.streetMap2DState.mode === 'bike';
      const absVel = Math.abs(G.streetMap2DState.velX || 0);
      const speedRatio = Math.max(0, Math.min(1, absVel / (isBike ? 460 : 92)));

      if (!isBike) {
        const groundY2d = Math.min(curbTopY - 2, sidewalkBaseY + 1);
        const drewCombatHero = G.streetCombat && G.streetCombat.isPlayerActing()
          && G.streetCombat.drawPlayer(ctx, pSX, groundY2d, scaleFactor, tod.key);
        if (!drewCombatHero) {
        const isRunningNow = absVel >= 135 && G.sm2dImages.run && G.sm2dImages.run.length >= 12;
        const frames = isRunningNow ? G.sm2dImages.run : G.sm2dImages.walk;
        const isWalkingNow = absVel >= 4;
        const idxSafe = isWalkingNow && frames.length ? (G.streetMap2DState.walkFrameIdx % frames.length) : 0;
        const isWidePose = (idxSafe === 0 || idxSafe === 1 || idxSafe === 6 || idxSafe === 7);
        const shRx = (isWalkingNow ? (isWidePose ? 18.5 : 14.5) : 15.0) * scaleFactor;

        if (frames.length > 0 && frames[0]) {
          // v16.5 FIX: All grounded frames now have gap_below == 0 px, so draw sole flush on exact sidewalk line!
          // Smooth battle size boost when engaged in Gulet Jalanan so fighters look clear & punchy.
          const _bScale = (G.streetCombat && typeof G.streetCombat.getBattleScale === 'function') ? G.streetCombat.getBattleScale() : 1.0;
          const targetH = 98 * scaleFactor * _bScale;
          const activeF = !isWalkingNow
            ? (G.sm2dImages.udinIdle || frames[4] || frames[0])
            : (frames[idxSafe] || frames[0]);
          const tw = activeF.width * (targetH / activeF.height);

          _drawSm2dRealisticCharShadow(ctx, activeF, pSX, groundY2d, tw, targetH, G.streetMap2DState.facing, shRx * _bScale, scaleFactor * _bScale, tod.key, isWalkingNow && isWidePose);

          ctx.save();
          ctx.translate(pSX, groundY2d);
          ctx.scale(G.streetMap2DState.facing, 1);
          if (!isWalkingNow) {
            const breathSY = 1 + Math.sin(timeSec * 2.2) * 0.008;
            ctx.scale(1, breathSY);
          }
          ctx.drawImage(activeF, -tw * 0.5, -targetH, tw, targetH);
          ctx.restore();
        }
        }
      }

      // Seamless live street combat VFX (kinetic slash arcs, impact sparks, floating damage & loot numbers)
      if (G.streetCombat && typeof G.streetCombat.drawVFX === 'function') {
        G.streetCombat.drawVFX(ctx, W, Math.min(curbTopY - 2, sidewalkBaseY + 1), scaleFactor);
      }

      // v16.56 -> v20.6: Curbside parked Angkot 04 (occludes sidewalk pedestrians & walking player behind it)
      if (window.SidewalkLifeSystem && typeof window.SidewalkLifeSystem.drawCurbProps === 'function') {
        window.SidewalkLifeSystem.drawCurbProps(ctx, W, H, z, curbTopY, scaleFactor, curbBottomY);
      }

      // Main-lane player vehicle (riding OR parked) — always renders IN FRONT of curbside parked Angkot
      if (isBike) {
        const activeVehId = (window.ShowroomSystem && typeof window.ShowroomSystem.getActiveVehicleId === 'function')
          ? window.ShowroomSystem.getActiveVehicleId() : 'beat';
        const bw = 101 * scaleFactor;
        const vibY = absVel > 8 ? Math.sin(timeSec * 18) * 0.6 : Math.sin(timeSec * 12) * 0.25;

        if (activeVehId !== 'beat' && window.ShowroomSystem && typeof window.ShowroomSystem.drawActiveVehicle2D === 'function'
            && window.ShowroomSystem.drawActiveVehicle2D(ctx, pSX, bikeRoadY, scaleFactor, G.streetMap2DState.facing, G.streetMap2DState.wheelAngle, vibY, speedRatio, tod, G.sm2dImages)) {
          // Drawn Tier 2/3/4 Showroom vehicle cleanly!
        } else {
        _drawBeatTireShadows(pSX, bikeRoadY, bw, G.streetMap2DState.facing);
        if (absVel > 12) {
          for (let i = 0; i < 2; i++) {
            const p = (timeSec * 2.2 + i * 0.5) % 1;
            const ex = pSX - G.streetMap2DState.facing * (bw * 0.42 + p * 26);
            ctx.fillStyle = `rgba(218, 214, 206, ${(1 - p) * 0.32 * speedRatio})`;
            ctx.beginPath();
            ctx.arc(ex, bikeRoadY - 12 - p * 8, 3.5 + p * 7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (!_drawModularBeatDrag(ctx, pSX, bikeRoadY + 1, bw, G.streetMap2DState.facing, G.streetMap2DState.wheelAngle, true, vibY, speedRatio)) {
          _drawBeatDragFallback(ctx, pSX, bikeRoadY, 0.67 * scaleFactor, G.streetMap2DState.facing, true, timeSec);
        }
        }
      } else if (G.streetMap2DState.vehicleZone === z) {
        const bikeSX = (G.streetMap2DState.vehicleWorldX / G.SM2D_PANEL_W) * W;
        const parkFacing = G.streetMap2DState.vehicleFacing || 1;
        const parkVehId = (window.ShowroomSystem && typeof window.ShowroomSystem.getActiveVehicleId === 'function')
          ? window.ShowroomSystem.getActiveVehicleId() : 'beat';
        const parkW = 101 * scaleFactor;
        if (parkVehId !== 'beat' && window.ShowroomSystem && typeof window.ShowroomSystem.drawActiveVehicle2D === 'function'
            && window.ShowroomSystem.drawActiveVehicle2D(ctx, bikeSX, bikeRoadY, scaleFactor, parkFacing, 0, 0, 0, tod, G.sm2dImages, false)) {
          // Parked Tier 2/3/4 Showroom vehicle occludes sidewalk pedestrians realistically!
        } else {
          _drawBeatTireShadows(bikeSX, bikeRoadY, parkW, parkFacing);
          if (!_drawModularBeatDrag(ctx, bikeSX, bikeRoadY + 1, parkW, parkFacing, 0, false, 0)) {
            _drawBeatDragFallback(ctx, bikeSX, bikeRoadY, 0.67 * scaleFactor, parkFacing, false, timeSec);
          }
        }
      }

      // v16.57: World-space KosJek passenger speech bubble & drop-off celebration!
      if (window.KosJekProSystem && typeof window.KosJekProSystem.drawWorldOverlay === 'function') {
        window.KosJekProSystem.drawWorldOverlay(ctx, W, H, z, pSX, bikeRoadY, sidewalkBaseY, scaleFactor, timeSec, ord, G.streetMap2DState);
      }

      // AMBIENT TRAFFIC (v16.34 -> v20.5): Depth-sorted 2-lane lively traffic (incl. all 6 drag motorcycles!)
      const visibleCars = G.streetMap2DState.cars
        .filter((c, idx) => c && c.zone === z && !(c.cooldown > 0) && (!v17IsNightCurfew() || idx < 2))
        .sort((a, b) => (a.lane === 'far' ? 0 : 1) - (b.lane === 'far' ? 0 : 1));
      for (let i = 0; i < visibleCars.length; i++) {
        const car = visibleCars[i];
        const carSX = (car.x / G.SM2D_PANEL_W) * W;
        if (carSX < -280 || carSX > W + 280) continue;
        const isFar = car.lane === 'far';
        const cy = isFar ? farLaneY : nearLaneY;
        const _tv = window.TrafficVarietySystem;
        const _kind = _tv ? _tv.resolveKind(car) : 'mpv';
        const _isMoto = _tv && typeof _tv.isMotorKind === 'function' ? _tv.isMotorKind(_kind) : (_kind === 'motor');
        const carW = _tv ? _tv.getWidth(_kind, isFar, scaleFactor) : (isFar ? 174 : 204) * scaleFactor;
        const _drewVar = (_tv && _kind !== 'mpv')
          ? _tv.draw(ctx, _kind, carSX, cy, carW, car.dir, car.wheelAngle * (_isMoto ? 1.24 : 1.0), tod.key)
          : false;
        if (!_drewVar) {
          _drawModularMpvCar(ctx, carSX, cy, carW, car.dir, car.wheelAngle, car.variant, tod.key);
        }
      }

      // LAYER 3: Legacy foreground poles only when unified full-frame diorama is not active
      if (!activeFullBg && G.sm2dImages.layer3) {
        const l3 = G.sm2dImages.layer3;
        const fgScale = Math.max(H / l3.height, W / l3.width);
        const fgW = l3.width * fgScale;
        const fgH = l3.height * fgScale;
        const fgX = (W - fgW) * 0.5;
        ctx.drawImage(l3, fgX, H - fgH, fgW, fgH);
      }

      // Pass 2: Cohesive foreground atmospheric integration + smooth volumetric streetlamp cones + wet rain reflections
      streetLighting.drawForegroundLighting(
        ctx, W, H, sidewalkLineY, nearLaneY,
        getZoneNightGlowXs(z), G.SM2D_PANEL_W, timeSec, lightState
      );

      // Update floating HTML hotspot labels strictly for landmarks inside currentZone
      Object.keys(G.STREET_MAP_2D_LANDMARKS).forEach((id) => {
        const lm = G.STREET_MAP_2D_LANDMARKS[id];
        const el = document.getElementById('sm2d-pin-' + id);
        if (!el) return;
        if (lm.zone !== z) {
          el.style.display = 'none';
          return;
        }
        const sx = lm.xNorm * W;
        const sy = sidewalkLineY - lm.pinYOffset * scaleFactor;
        el.style.left = `${sx.toFixed(1)}px`;
        el.style.top = `${Math.max(82, sy).toFixed(1)}px`;
        el.style.display = 'flex';
        const isOpenNow = v17IsLandmarkOpen(id);
        el.classList.toggle('is-closed', !isOpenNow);
        let cTag = el.querySelector('.sm2d-closed-tag');
        if (!isOpenNow) {
          if (!cTag) {
            cTag = document.createElement('span');
            cTag.className = 'sm2d-closed-tag';
            cTag.textContent = 'TUTUP';
            el.appendChild(cTag);
          }
        } else if (cTag) {
          cTag.remove();
        }
      });

      // v16.68: Floating KosJek building beacon disabled (diegetic roadside sign + top radar handle guidance cleanly)
      const beaconEl = document.getElementById('sm2d-kosjek-beacon');
      if (beaconEl) beaconEl.className = '';
      if (window.WeatherSystem && typeof window.WeatherSystem.drawStreetRain2D === 'function') {
        window.WeatherSystem.drawStreetRain2D(ctx, W, H, timeSec, tod);
      }
    }

    function tickStreetMap2D(dt) {
      if (window.WeatherSystem && typeof window.WeatherSystem.tick === 'function') window.WeatherSystem.tick(dt);
      if (window.SocialSystem && typeof window.SocialSystem.tick === 'function') window.SocialSystem.tick(dt);
      if (window.PlayableEventsSystem && typeof window.PlayableEventsSystem.tick === 'function') window.PlayableEventsSystem.tick(dt, G.streetMap2DState, G.STREET_MAP_2D_LANDMARKS);
      if (!G.streetMap2DState.open) {
        if (G.sfx && typeof G.sfx.stopLoop === 'function') G.sfx.stopLoop('street_engine', 140);
        return;
      }
      const safeDt = Math.max(0.001, Math.min(0.05, Number.isFinite(dt) ? dt : 0.016));
      G.streetMap2DState.steamTime = (Number.isFinite(G.streetMap2DState.steamTime) ? G.streetMap2DState.steamTime : 0) + safeDt;
      // Self-heal player coords if ever corrupted by tab jump / NaN
      if (!Number.isFinite(G.streetMap2DState.worldX) || G.streetMap2DState.worldX < -100 || G.streetMap2DState.worldX > G.SM2D_PANEL_W + 100) {
        G.streetMap2DState.worldX = 285;
      }
      if (!Number.isFinite(G.streetMap2DState.velX)) G.streetMap2DState.velX = 0;

      // Ambient MPV cars per zone (always finite & bounded)
      if (!G.sim.paused) {
        const _carVariants = ['white', 'silver', 'dark'];
        for (let i = 0; i < G.streetMap2DState.cars.length; i++) {
          const car = G.streetMap2DState.cars[i];
          if (!car) continue;
          if (car.cooldown > 0) {
            car.cooldown = Math.max(0, car.cooldown - safeDt);
            continue;
          }
          if (!car.lane) car.lane = car.dir > 0 ? 'far' : 'near';
          if (!Number.isFinite(car.x) || car.x < -500 || car.x > G.SM2D_PANEL_W + 500) {
            car.x = car.dir > 0 ? -220 : G.SM2D_PANEL_W + 220;
          }
          if (!Number.isFinite(car.speed) || car.speed <= 0) car.speed = 200;
          if (car.dir !== 1 && car.dir !== -1) car.dir = 1;
          // Anti-stacking: keep minimum horizontal gap from any other vehicle in the same zone & lane
          const _tvSys = window.TrafficVarietySystem;
          const _carIsMoto = _tvSys && typeof _tvSys.isMotorKind === 'function' ? _tvSys.isMotorKind(car.kind) : (car.kind === 'motor');
          const minGap = _carIsMoto ? 320 : 420;
          let blocked = false;
          for (let j = 0; j < G.streetMap2DState.cars.length; j++) {
            if (i === j) continue;
            const other = G.streetMap2DState.cars[j];
            if (!other || other.cooldown > 0 || other.zone !== car.zone || other.lane !== car.lane) continue;
            const ahead = (other.x - car.x) * car.dir;
            if (ahead > 0 && ahead < minGap) { blocked = true; break; }
          }
          const carVx = blocked ? car.dir * Math.min(car.speed, 115) : car.dir * car.speed;
          car.x += carVx * safeDt;
          const mpvR = Math.max(8, (G.SM2D_MODULAR_VEHICLES.mpv.rear.r / G.SM2D_MODULAR_VEHICLES.mpv.w) * 190);
          car.wheelAngle = ((Number.isFinite(car.wheelAngle) ? car.wheelAngle : 0) + (Math.abs(carVx) * safeDt) / mpvR) % (Math.PI * 200);
          if ((car.dir > 0 && car.x > G.SM2D_PANEL_W + 240) || (car.dir < 0 && car.x < -240)) {
            const curZ = G.streetMap2DState.currentZone || 0;
            const curZoneCount = G.streetMap2DState.cars.filter((o) => o && o !== car && o.zone === curZ).length;
            const nextZone = (curZoneCount < 3 && Math.random() < 0.55)
              ? curZ
              : (car.zone + 1 + (Math.random() < 0.4 ? 1 : 0)) % G.SM2D_ZONES.length;
            const nextLane = Math.random() < 0.5 ? 'far' : 'near';
            car.lane = nextLane;
            car.dir = nextLane === 'far' ? 1 : -1;
            car.x = car.dir > 0 ? -240 : G.SM2D_PANEL_W + 240;
            car.zone = nextZone;
            car.kind = null; // force fresh variety pick via TrafficVarietySystem.resolveKind()
            car.variant = _carVariants[Math.floor(Math.random() * _carVariants.length)];
            const nextKind = _tvSys ? _tvSys.resolveKind(car) : 'mpv';
            const nextFast = _tvSys && typeof _tvSys.isFastKind === 'function' ? _tvSys.isFastKind(nextKind) : (nextKind === 'motor');
            const nextZDef = getZoneDef(nextZone);
            const nextProf = nextZDef ? nextZDef.trafficProfile : null;
            const profBoost = nextProf === 'highway' ? 36 : (nextProf === 'market_busy' ? -15 : 0);
            car.speed = nextFast
              ? (nextLane === 'far' ? (235 + profBoost + Math.random() * 50) : (260 + profBoost + Math.random() * 55))
              : (nextLane === 'far' ? (175 + profBoost + Math.random() * 35) : (205 + profBoost + Math.random() * 40));
            car.cooldown = v17IsNightCurfew()
              ? (8.0 + Math.random() * 10.0)
              : (v17IsDuskThinning()
                ? (2.2 + Math.random() * 3.0)
                : ((nextProf === 'market_busy' || nextProf === 'highway') ? (0.3 + Math.random() * 0.9) : (0.6 + Math.random() * 1.6)));
          }
        }
        // v14.5 Living Pedestrian NPC strolling casually across flat concrete sidewalk (skip when fighting!)
        if (G.streetMap2DState.warga && !(G.streetCombat && G.streetCombat.isNpcInCombat('warga'))) {
          const wg = G.streetMap2DState.warga;
          if (!Number.isFinite(wg.x) || wg.x < -200 || wg.x > G.SM2D_PANEL_W + 200) wg.x = 640;
          if (!Number.isFinite(wg.pauseTimer) || wg.pauseTimer > 5) wg.pauseTimer = 0;
          if (!Number.isFinite(wg.frameTimer)) wg.frameTimer = 0;
          if (wg.dir !== 1 && wg.dir !== -1) wg.dir = 1;
          if (wg.pauseTimer > 0) {
            wg.pauseTimer = Math.max(0, wg.pauseTimer - safeDt);
          } else {
            wg.x += wg.dir * wg.speed * safeDt;
            const wLen = (G.sm2dImages.npcWargaWalk && G.sm2dImages.npcWargaWalk.length) || 12;
            const wStep = wLen >= 16 ? 0.060 : (wLen >= 10 ? 0.085 : 0.125);
            wg.frameTimer += safeDt;
            if (wg.frameTimer >= wStep) {
              wg.frameTimer = wg.frameTimer % wStep;
              wg.frameIdx = (wg.frameIdx + 1) % wLen;
            }
            if (wg.x >= 1190) {
              wg.x = 1190;
              wg.dir = -1;
              wg.pauseTimer = 1.1;
              wg.frameIdx = 2;
            } else if (wg.x <= 90) {
              wg.x = 90;
              wg.dir = 1;
              wg.pauseTimer = 1.1;
              wg.frameIdx = 2;
            }
          }
        }
        // v14.8: Tick Karyawan & Pemulung smoothly across both diorama zones (skip whichever NPC is fighting!)
        if (Array.isArray(G.streetMap2DState.extraPeds)) {
          for (let pi = 0; pi < G.streetMap2DState.extraPeds.length; pi++) {
            const p = G.streetMap2DState.extraPeds[pi];
            if (!p) continue;
            const pedId = p.key === 'npcKaryawanWalk' ? 'karyawan' : (p.key === 'npcPemulungWalk' ? 'pemulung' : null);
            if (pedId && G.streetCombat && G.streetCombat.isNpcInCombat(pedId)) continue;
            if (!Number.isFinite(p.x) || p.x < -200 || p.x > G.SM2D_PANEL_W + 200) p.x = 320 + pi * 180;
            if (!Number.isFinite(p.pauseTimer) || p.pauseTimer > 5) p.pauseTimer = 0;
            if (!Number.isFinite(p.frameTimer)) p.frameTimer = 0;
            if (p.dir !== 1 && p.dir !== -1) p.dir = 1;
            if (p.pauseTimer > 0) {
              p.pauseTimer = Math.max(0, p.pauseTimer - safeDt);
              continue;
            }
            p.x += p.dir * p.speed * safeDt;
            p.frameTimer += safeDt;
            const frameDur = 1.0 / (p.fps || 8);
            if (p.frameTimer >= frameDur) {
              p.frameTimer = p.frameTimer % frameDur;
              p.frameIdx = (p.frameIdx + 1) % ((G.sm2dImages[p.key] && G.sm2dImages[p.key].length) || 4);
            }
            // Cross seamlessly across all active SM2D_ZONES
            const _maxZoneIdx = Math.max(0, (G.SM2D_ZONES ? G.SM2D_ZONES.length : 3) - 1);
            if (p.x >= 1225) {
              if (p.zone < _maxZoneIdx) { p.zone += 1; p.x = 65; }
              else { p.x = 1220; p.dir = -1; p.pauseTimer = 0.9; p.frameIdx = p.pauseIdx; }
            } else if (p.x <= 55) {
              if (p.zone > 0) { p.zone -= 1; p.x = 1215; }
              else { p.x = 60; p.dir = 1; p.pauseTimer = 0.9; p.frameIdx = p.pauseIdx; }
            }
          }
        }
      }

      const isBike = G.streetMap2DState.mode === 'bike';
      const fuel = (typeof G.vehicleState !== 'undefined') ? (G.vehicleState.fuel || 0) : 100;
      const isPush = isBike && fuel <= 0.1;
      let perfMult = 1.0;
      if (isBike && !isPush && typeof G.getBeatDragPerfStats === 'function') {
        const ps = G.getBeatDragPerfStats();
        perfMult = 1.0 + Math.min(0.65, ((ps.topSpeed || 62) - 62) / 55);
      }
      if (isBike && !isPush && window.ShowroomSystem && typeof window.ShowroomSystem.getSpeedMultiplier === 'function') {
        perfMult *= window.ShowroomSystem.getSpeedMultiplier();
      }
      const isFootSprint = !isBike && !!(G.streetMap2DState.keys && G.streetMap2DState.keys.shift) && (G.sim.energy || 0) > 6;
      const maxSpeed = isPush ? 130 : (isBike ? (460 * perfMult) : (isFootSprint ? 178 : 92));
      if (isFootSprint && Math.abs(G.streetMap2DState.velX || 0) >= 135) {
        G.sim.energy = Math.max(0, (G.sim.energy || 0) - dt * 1.1);
      }

      let desiredVel = 0;
      if (!G.streetMap2DState.zoneTransitioning && !G.streetWorld.shopOpen && !(typeof G.phoneState !== 'undefined' && G.phoneState.open)) {
        const dirKey = (G.streetMap2DState.keys.right ? 1 : 0) - (G.streetMap2DState.keys.left ? 1 : 0);
        const rawAn = Number(G.streetMap2DState.analogX || 0);
        const analogAxis = Math.abs(rawAn) >= 0.12 ? Math.max(-1, Math.min(1, rawAn)) : 0;
        const moveAxis = dirKey !== 0 ? dirKey : analogAxis;
        if (moveAxis !== 0) {
          G.streetMap2DState.pendingLandmarkId = null;
          desiredVel = moveAxis * maxSpeed;
          G.streetMap2DState.facing = moveAxis > 0 ? 1 : -1;
        } else if (G.streetMap2DState.pendingLandmarkId) {
          const diff = G.streetMap2DState.targetX - G.streetMap2DState.worldX;
          const absD = Math.abs(diff);
          if (absD <= 10) {
            G.streetMap2DState.worldX = G.streetMap2DState.targetX;
            G.streetMap2DState.velX = 0;
            G.streetMap2DState.moving = false;
            const destId = G.streetMap2DState.pendingLandmarkId;
            G.streetMap2DState.pendingLandmarkId = null;
            if (destId !== '__walkonly__') executeStreetMap2DArrival(destId);
          } else {
            const sign = diff >= 0 ? 1 : -1;
            const brake = Math.min(1, absD / 95);
            desiredVel = sign * Math.max(55, maxSpeed * brake);
            G.streetMap2DState.facing = sign;
          }
        }
      }

      const accelRate = desiredVel !== 0 ? 11.5 : 13.5;
      G.streetMap2DState.velX += (desiredVel - G.streetMap2DState.velX) * (1 - Math.exp(-accelRate * safeDt));
      if (Math.abs(G.streetMap2DState.velX) < 1.5 && desiredVel === 0) G.streetMap2DState.velX = 0;

      const prevX = G.streetMap2DState.worldX;
      G.streetMap2DState.worldX = Math.max(0, Math.min(G.SM2D_PANEL_W, G.streetMap2DState.worldX + G.streetMap2DState.velX * safeDt));
      const dx = Math.abs(G.streetMap2DState.worldX - prevX);

      // Continuous gradual fuel consumption: 5% per 1 full map traversed (~1165px) scaled by vehicle efficiency
      if (typeof G.vehicleState !== 'undefined' && isBike && !isPush) {
        let drainPx = dx > 0.01 ? dx : 0;
        if (G.streetMap2DState._pendingFuelPx > 0) {
          const stepPx = Math.min(G.streetMap2DState._pendingFuelPx, 1750 * safeDt);
          G.streetMap2DState._pendingFuelPx = Math.max(0, G.streetMap2DState._pendingFuelPx - stepPx);
          drainPx += stepPx;
        }
        if (drainPx > 0.01) {
          let eff = 1.0;
          if (G.vehicleMods && typeof G.vehicleMods.getVehiclePerf === 'function') {
            eff = G.vehicleMods.getVehiclePerf().fuelDrainMult;
          } else if (G.vehicleState.tuneUps && G.vehicleState.tuneUps.injeksi) {
            eff = 0.68;
          }
          const mapSpanPx = Math.max(400, (G.SM2D_PANEL_W || 1280) * 0.91);
          const isPertamax = G.vehicleState.fuelOctane === 'pertamax';
          const fuelPerMap = isPertamax ? 2.5 : 5.0;
          const fuelDelta = (drainPx / mapSpanPx) * fuelPerMap * eff;
          const prevFuel = Number(G.vehicleState.fuel) || 0;
          const nextFuel = Math.max(0, prevFuel - fuelDelta);
          G.vehicleState.fuel = nextFuel;
          G.streetMap2DState._fuelSaveAccum = (G.streetMap2DState._fuelSaveAccum || 0) + fuelDelta;
          if (nextFuel <= 0.05 && prevFuel > 0.05) {
            G.vehicleState.fuel = 0;
            G.streetMap2DState._pendingFuelPx = 0;
            G.streetMap2DState._fuelSaveAccum = 0;
            if (!G.vehicleState.emptyWarned) {
              G.vehicleState.emptyWarned = true;
              G.playTone(210, 0.14, 'sawtooth', 0.05);
              if (typeof G.showToast === 'function') G.showToast('BBM habis! Dorong ke SPBU Melati (Zona 5)');
            }
            if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState();
            G.syncStreetMap2DHud();
          } else if (G.streetMap2DState._fuelSaveAccum >= 1.0) {
            G.streetMap2DState._fuelSaveAccum = 0;
            if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState();
          }
        }
      }

      // Edge-triggered discrete zone transitions (generalized across all SM2D_ZONES)
      if (!G.streetMap2DState.zoneTransitioning && !G.streetWorld.shopOpen) {
        if (G.streetMap2DState.currentZone < G.SM2D_ZONES.length - 1 && G.streetMap2DState.worldX >= G.SM2D_PANEL_W - 22 && (G.streetMap2DState.velX > 12 || G.streetMap2DState.keys.right)) {
          G.transitionStreetMap2DZone(G.streetMap2DState.currentZone + 1, 'left');
          return;
        }
        if (G.streetMap2DState.currentZone > 0 && G.streetMap2DState.worldX <= 22 && (G.streetMap2DState.velX < -12 || G.streetMap2DState.keys.left)) {
          G.transitionStreetMap2DZone(G.streetMap2DState.currentZone - 1, 'right');
          return;
        }
      }

      if (isBike && Number.isFinite(G.streetMap2DState.velX)) {
        const beatR = Math.max(8, (G.SM2D_MODULAR_VEHICLES.beat.rear.r / G.SM2D_MODULAR_VEHICLES.beat.w) * 148);
        G.streetMap2DState.wheelAngle = (Number.isFinite(G.streetMap2DState.wheelAngle) ? G.streetMap2DState.wheelAngle : 0) + (Math.abs(G.streetMap2DState.velX) * safeDt) / beatR;
      }
      G.streetMap2DState.moving = dx > 0.05;

      // Live continuous engine loop in Jalan Melati 2D (scales pitch & volume with speed/throttle)
      if (G.sfx && typeof G.sfx.startLoop === 'function') {
        const _curFuel = (typeof G.vehicleState !== 'undefined') ? (Number(G.vehicleState.fuel) || 0) : 100;
        const _blocked = G.sim.paused
          || (G.streetWorld && G.streetWorld.shopOpen)
          || (typeof G.isStreetBlockingModalOpen === 'function' && G.isStreetBlockingModalOpen())
          || (G.phoneState && G.phoneState.open);
        if (isBike && _curFuel > 0.1 && !_blocked && G.sim.soundOn) {
          const _spdNorm = Math.min(1, Math.abs(G.streetMap2DState.velX || 0) / 250);
          const _targetRate = 0.78 + _spdNorm * 0.84;
          const _targetVol = 0.42 + _spdNorm * 0.72;
          G.sfx.startLoop('street_engine', 'vehicle.idle', {
            rate: _targetRate,
            vol: _targetVol,
            fadeMs: 140,
            isStillWanted: () => !!(G.streetMap2DState && G.streetMap2DState.open && G.streetMap2DState.mode === 'bike' && G.sim.soundOn)
          });
          G.sfx.setLoopParams('street_engine', { rate: _targetRate, vol: _targetVol });
        } else {
          G.sfx.stopLoop('street_engine', 180);
        }
      }

      // v16.4: Synced 12-frame realistic Walk/Run cycle (zero moonwalk, zero ping-pong)
      const _absV2d = Math.abs(G.streetMap2DState.velX || 0);
      const _isRun2d = _absV2d >= 135 && G.sm2dImages.run && G.sm2dImages.run.length >= 12;
      const _targetFps = _isRun2d ? 16 : Math.max(8, Math.min(13, (_absV2d / 92) * 11.5));
      const WALK_FRAME_DURATION = 1.0 / _targetFps;
      const frameCount = _isRun2d ? G.sm2dImages.run.length : ((G.sm2dImages.walk && G.sm2dImages.walk.length) ? G.sm2dImages.walk.length : 12);
      if (!isBike && _absV2d >= 4) {
        G.streetMap2DState.walkFrameTimer += safeDt;
        if (G.streetMap2DState.walkFrameTimer >= WALK_FRAME_DURATION) {
          G.streetMap2DState.walkFrameTimer -= WALK_FRAME_DURATION;
          G.streetMap2DState.walkFrameIdx = (G.streetMap2DState.walkFrameIdx + 1) % frameCount;
          G.streetMap2DState.walkPhase = G.streetMap2DState.walkFrameIdx;
          if (G.streetMap2DState.walkFrameIdx === 0 || G.streetMap2DState.walkFrameIdx === 4) {
            if (G.sfx && typeof G.sfx.play === 'function') {
              G.sfx.play('room.step_concrete', { vol: 0.78, fallback: () => G.playTone(170 + Math.random() * 35, 0.028, 'triangle', 0.018) });
            } else {
              G.playTone(170 + Math.random() * 35, 0.028, 'triangle', 0.018);
            }
          }
        }
      } else if (!isBike) {
        G.streetMap2DState.walkFrameTimer = 0;
        G.streetMap2DState.walkFrameIdx = 0;
        G.streetMap2DState.walkPhase = 0;
      }

      // Tick live seamless outdoor street combat (player punches/kicks + hostile NPC AI + VFX)
      if (!G.sim.paused && G.streetCombat && typeof G.streetCombat.tick === 'function') {
        G.streetCombat.tick(safeDt);
      }

      G.streetMap2DState.camX = 0;
      renderStreetMap2DCanvas();

      // v16.0 CRITICAL FIX: Drive KosJek mission & order dispatch directly from 2D Street loop!
      if (typeof G.tickCourierMission === 'function') {
        G.tickCourierMission(safeDt, G.streetMap2DState.steamTime);
      }

      G.streetMap2DState.hudAccum += safeDt;
      if (G.streetMap2DState.hudAccum >= 0.16) {
        G.streetMap2DState.hudAccum = 0;
        G.syncStreetMap2DHud();
        if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
      }
    }

    (function initStreetMap2DEvents() {
      const mapEl = document.getElementById('street-map-2d');
      if (!mapEl) return;

      const pins = mapEl.querySelectorAll('[data-landmark]');
      for (let i = 0; i < pins.length; i++) {
        pins[i].addEventListener('click', (e) => {
          e.stopPropagation();
          const id = e.currentTarget.getAttribute('data-landmark');
          if (id) navigateStreetMap2D(id);
        });
      }

      const prevBtn = document.getElementById('sm2d-edge-prev');
      const nextBtn = document.getElementById('sm2d-edge-next');
      if (prevBtn) prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (G.streetMap2DState.currentZone > 0) {
          if (G.streetMap2DState.mode === 'bike' && G.vehicleState && (G.vehicleState.fuel || 0) > 0.1) {
            const skipPx = Math.max(120, Math.min(G.SM2D_PANEL_W, G.streetMap2DState.worldX || 0));
            G.streetMap2DState._pendingFuelPx = (G.streetMap2DState._pendingFuelPx || 0) + skipPx;
          }
          G.transitionStreetMap2DZone(G.streetMap2DState.currentZone - 1, 'right');
        }
      });
      if (nextBtn) nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (G.streetMap2DState.currentZone < G.SM2D_ZONES.length - 1) {
          if (G.streetMap2DState.mode === 'bike' && G.vehicleState && (G.vehicleState.fuel || 0) > 0.1) {
            const skipPx = Math.max(120, Math.min(G.SM2D_PANEL_W, (G.SM2D_PANEL_W || 1280) - (G.streetMap2DState.worldX || 0)));
            G.streetMap2DState._pendingFuelPx = (G.streetMap2DState._pendingFuelPx || 0) + skipPx;
          }
          G.transitionStreetMap2DZone(G.streetMap2DState.currentZone + 1, 'left');
        }
      });

      const canvas = document.getElementById('sm2d-canvas');
      if (canvas) {
        canvas.addEventListener('click', (e) => {
          if (!G.streetMap2DState.open || G.streetMap2DState.zoneTransitioning || G.streetWorld.shopOpen || (typeof G.nyopetState !== 'undefined' && G.nyopetState.open) || (typeof G.brawlState !== 'undefined' && G.brawlState.open) || (typeof G.phoneState !== 'undefined' && G.phoneState.open)) return;
          const W = window.innerWidth || 1280;
          const clickWorldX = (e.clientX / W) * G.SM2D_PANEL_W;
          if (typeof G.handleStreetMap2DNpcClick === 'function' && G.handleStreetMap2DNpcClick(clickWorldX, e.clientY)) {
            return;
          }
          G.streetMap2DState.pendingLandmarkId = null;
          G.streetMap2DState.targetX = Math.max(40, Math.min(G.SM2D_PANEL_W - 40, clickWorldX));
          let best = null, bestD = 75;
          Object.keys(G.STREET_MAP_2D_LANDMARKS).forEach((id) => {
            const lm = G.STREET_MAP_2D_LANDMARKS[id];
            if (lm.zone !== G.streetMap2DState.currentZone) return;
            const d = Math.abs(lm.worldX - clickWorldX);
            if (d < bestD) { bestD = d; best = id; }
          });
          if (best) navigateStreetMap2D(best);
          else {
            G.streetMap2DState.facing = G.streetMap2DState.targetX >= G.streetMap2DState.worldX ? 1 : -1;
            G.streetMap2DState.pendingLandmarkId = '__walkonly__';
            G.streetMap2DState.moving = true;
          }
        });
      }

      const walkBtn = document.getElementById('sm2d-mode-walk');
      const bikeBtn = document.getElementById('sm2d-mode-bike');
      const phoneBtn = document.getElementById('sm2d-btn-phone');
      const roomBtn = document.getElementById('sm2d-btn-room');

      if (walkBtn) walkBtn.addEventListener('click', () => G.setStreetMap2DMode('walk'));
      if (bikeBtn) bikeBtn.addEventListener('click', () => G.setStreetMap2DMode('bike'));
      if (phoneBtn) phoneBtn.addEventListener('click', () => {
        if (typeof phoneBtn.blur === 'function') phoneBtn.blur();
        if (typeof G.phoneState !== 'undefined' && G.phoneState.open && typeof G.closeGtaPhone === 'function') {
          G.closeGtaPhone();
        } else if (typeof G.openGtaPhone === 'function') {
          G.openGtaPhone('kosjek', null, true);
        } else if (typeof G.openPhoneApp === 'function') {
          G.openPhoneApp('kosjek');
        }
      });
      if (roomBtn) roomBtn.addEventListener('click', () => {
        if (G.streetMap2DState.mode === 'bike') {
          G.playTone(230, 0.08, 'sine', 0.05);
          G.showToast('Turun dulu');
          return;
        }
        G.switchWorldZone('interior');
      });

      window.addEventListener('keydown', (e) => {
        if (!G.streetMap2DState.open || G.streetWorld.shopOpen) return;
        const _tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        if (_tag === 'input' || _tag === 'textarea') return;
        const _modalBlocked = (typeof G.povShopState !== 'undefined' && G.povShopState.active)
          || (typeof G.nyopetState !== 'undefined' && G.nyopetState.open)
          || (typeof G.brawlState !== 'undefined' && G.brawlState.open)
          || isStreetBlockingModalOpen();
        if (_modalBlocked) return;
        // v16.89: Key 3 & Key M ALWAYS toggle phone open/close cleanly on 2D street (never blocked by phoneState.open & never refreshes!)
        if ((e.code === 'Digit3' || e.key === '3' || e.code === 'KeyM') && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (e.repeat) return;
          if (typeof G.phoneState !== 'undefined' && G.phoneState.open && typeof G.closeGtaPhone === 'function') {
            G.closeGtaPhone();
          } else if (typeof G.openGtaPhone === 'function') {
            G.openGtaPhone('kosjek', null, true);
          } else if (typeof G.openPhoneApp === 'function') {
            G.openPhoneApp('kosjek');
          }
          return;
        }
        if (typeof G.phoneState !== 'undefined' && G.phoneState.open) return;
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') G.streetMap2DState.keys.left = true;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') G.streetMap2DState.keys.right = true;
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') G.streetMap2DState.keys.shift = true;
        if ((e.code === 'KeyJ' || e.code === 'KeyZ') && !e.repeat) {
          e.preventDefault();
          if (G.streetCombat) G.streetCombat.triggerAttack('punch');
          return;
        }
        if ((e.code === 'KeyK' || e.code === 'KeyX') && !e.repeat) {
          e.preventDefault();
          if (G.streetCombat) G.streetCombat.triggerAttack('kick');
          return;
        }
        if (e.code === 'KeyE') {
          e.preventDefault();
          // 0. v16.70: If near active Playable Event start/pickup/dropoff landmark, E starts/completes it!
          if (window.PlayableEventsSystem && typeof window.PlayableEventsSystem.tryKeyE === 'function'
              && window.PlayableEventsSystem.tryKeyE(G.streetMap2DState, G.STREET_MAP_2D_LANDMARKS)) {
            return;
          }
          // 1. If near active KosJek/KosCar pickup or dropoff target, E triggers it (requires riding a vehicle)
          const ord = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.activeOrder : null;
          if (ord) {
            const tgt = ord.phase === 'pickup' ? ord.pickup : ord.dropoff;
            const tLm = tgt && G.STREET_MAP_2D_LANDMARKS[tgt.id];
            if (tLm && tLm.zone === G.streetMap2DState.currentZone && Math.abs(G.streetMap2DState.worldX - tLm.worldX) <= 165) {
              if (typeof G.completeStreetMap2DKosJekStep === 'function') G.completeStreetMap2DKosJekStep(tgt.id);
              return;
            }
          }
          // 2. While riding a motor/car, NEVER accidentally open shops/catalogs or teleport into Kos!
          if (G.streetMap2DState.mode === 'bike') {
            if (typeof G.showToast === 'function') G.showToast('Turun dulu');
            return;
          }
          // 3. On foot: interact with nearest landmark in current zone (within 130px)
          let nearLm = null;
          let nearD = 130;
          Object.values(G.STREET_MAP_2D_LANDMARKS).forEach((lm) => {
            if (lm.zone !== G.streetMap2DState.currentZone) return;
            const d = Math.abs(G.streetMap2DState.worldX - lm.worldX);
            if (d < nearD) { nearD = d; nearLm = lm; }
          });
          if (nearLm) {
            executeStreetMap2DArrival(nearLm.id);
          } else {
            G.showToast('Dekati pintu dulu');
          }
        }
      });
      window.addEventListener('keyup', (e) => {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') G.streetMap2DState.keys.left = false;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') G.streetMap2DState.keys.right = false;
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') G.streetMap2DState.keys.shift = false;
      });
      window.addEventListener('blur', () => {
        if (!G.streetMap2DState || !G.streetMap2DState.keys) return;
        G.streetMap2DState.keys.left = false;
        G.streetMap2DState.keys.right = false;
        G.streetMap2DState.keys.shift = false;
      });
      // v17.0: Bind mobile < > & LARI buttons directly in streetMap2DState scope
      (function bindSm2dTouchInScope() {
        function bindHold(btnId, keyName) {
          const btn = document.getElementById(btnId);
          if (!btn) return;
          const ptrs = new Set();
          function apply() {
            const held = ptrs.size > 0;
            btn.classList.toggle('pressed', held);
            G.streetMap2DState.keys[keyName] = held;
          }
          btn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            ptrs.add(e.pointerId);
            try { btn.setPointerCapture(e.pointerId); } catch (_) {}
            apply();
          }, { passive: false });
          const rel = (e) => {
            if (ptrs.has(e.pointerId)) {
              ptrs.delete(e.pointerId);
              apply();
            }
          };
          btn.addEventListener('pointerup', rel);
          btn.addEventListener('pointercancel', rel);
          btn.addEventListener('lostpointercapture', rel);
          window.addEventListener('blur', () => {
            if (ptrs.size > 0) { ptrs.clear(); apply(); }
          });
        }
        (function bindAnalogJoystick() {
          const pad = document.getElementById('sm2d-analog-pad');
          const knob = document.getElementById('sm2d-analog-knob');
          if (!pad || !knob) return;
          let activePtr = null;
          let maxTravel = 36;
          const setAxis = (norm) => {
            const clamped = Math.max(-1, Math.min(1, norm));
            const dead = Math.abs(clamped) < 0.12 ? 0 : clamped;
            G.streetMap2DState.analogX = dead;
            G.streetMap2DState.keys.left = dead < -0.12;
            G.streetMap2DState.keys.right = dead > 0.12;
            knob.style.transform = `translate3d(${(clamped * maxTravel).toFixed(1)}px, 0, 0)`;
            pad.classList.toggle('is-active', activePtr !== null);
            pad.classList.toggle('dir-left', dead < -0.12);
            pad.classList.toggle('dir-right', dead > 0.12);
            pad.setAttribute('aria-valuenow', String(Math.round(dead * 100)));
          };
          const updateFromClientX = (clientX) => {
            const rect = pad.getBoundingClientRect();
            const knobW = knob.offsetWidth || 42;
            maxTravel = Math.max(20, (rect.width - knobW - 10) * 0.5);
            const dx = clientX - (rect.left + rect.width * 0.5);
            setAxis(dx / maxTravel);
          };
          const release = (e) => {
            if (e && activePtr !== null && e.pointerId !== activePtr) return;
            activePtr = null;
            setAxis(0);
          };
          pad.addEventListener('pointerdown', (e) => {
            if (activePtr !== null || e.isPrimary === false) return;
            e.preventDefault();
            e.stopPropagation();
            activePtr = e.pointerId;
            try { pad.setPointerCapture(e.pointerId); } catch (_) {}
            updateFromClientX(e.clientX);
          }, { passive: false });
          pad.addEventListener('pointermove', (e) => {
            if (activePtr === null || e.pointerId !== activePtr) return;
            e.preventDefault();
            updateFromClientX(e.clientX);
          }, { passive: false });
          pad.addEventListener('pointerup', release);
          pad.addEventListener('pointercancel', release);
          pad.addEventListener('lostpointercapture', release);
          window.addEventListener('pointerup', (e) => {
            if (activePtr !== null && e.pointerId === activePtr) release(e);
          });
          window.addEventListener('pointercancel', (e) => {
            if (activePtr !== null && e.pointerId === activePtr) release(e);
          });
          window.addEventListener('blur', () => {
            if (activePtr !== null || G.streetMap2DState.analogX) {
              activePtr = null;
              setAxis(0);
            }
          });
        })();
        bindHold('sm2d-btn-sprint', 'shift');
        const punchBtn = document.getElementById('sm2d-btn-punch');
        if (punchBtn) {
          punchBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            punchBtn.classList.add('pressed');
            setTimeout(() => punchBtn.classList.remove('pressed'), 120);
            if (G.streetCombat) G.streetCombat.triggerAttack('punch');
          }, { passive: false });
        }
        const kickBtn = document.getElementById('sm2d-btn-kick');
        if (kickBtn) {
          kickBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            kickBtn.classList.add('pressed');
            setTimeout(() => kickBtn.classList.remove('pressed'), 120);
            if (G.streetCombat) G.streetCombat.triggerAttack('kick');
          }, { passive: false });
        }
        const actBtn = document.getElementById('sm2d-btn-act');
        if (actBtn) {
          actBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            actBtn.classList.add('pressed');
            setTimeout(() => actBtn.classList.remove('pressed'), 130);
            if (!G.streetMap2DState || !G.streetMap2DState.open) return;
            if (typeof G.phoneState !== 'undefined' && G.phoneState.open) return;
            if (window.PlayableEventsSystem && typeof window.PlayableEventsSystem.tryKeyE === 'function'
                && window.PlayableEventsSystem.tryKeyE(G.streetMap2DState, G.STREET_MAP_2D_LANDMARKS)) {
              return;
            }
            const ord = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.activeOrder : null;
            if (ord) {
              const tgt = ord.phase === 'pickup' ? ord.pickup : ord.dropoff;
              const tLm = tgt && G.STREET_MAP_2D_LANDMARKS[tgt.id];
              if (tLm && tLm.zone === G.streetMap2DState.currentZone && Math.abs(G.streetMap2DState.worldX - tLm.worldX) <= 165) {
                if (typeof G.completeStreetMap2DKosJekStep === 'function') G.completeStreetMap2DKosJekStep(tgt.id);
                return;
              }
            }
            if (G.streetMap2DState.mode === 'bike') {
              if (typeof G.showToast === 'function') G.showToast('Turun dulu');
              return;
            }
            let nearLm = null;
            let nearD = 130;
            Object.values(G.STREET_MAP_2D_LANDMARKS).forEach((lm) => {
              if (lm.zone !== G.streetMap2DState.currentZone) return;
              const d = Math.abs(G.streetMap2DState.worldX - lm.worldX);
              if (d < nearD) { nearD = d; nearLm = lm; }
            });
            if (nearLm) {
              executeStreetMap2DArrival(nearLm.id);
            } else if (typeof G.showToast === 'function') {
              G.showToast('Dekati dulu');
            }
          }, { passive: false });
        }
      })();
      window.addEventListener('resize', () => {
        if (G.streetMap2DState.open) renderStreetMap2DCanvas();
      });
    })();
}
