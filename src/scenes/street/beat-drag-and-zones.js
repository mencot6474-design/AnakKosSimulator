// ============================================================================
// Module: src/scenes/street/beat-drag-and-zones.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import THREE from '../../engine/three-globals.js';
import { getPovZoneAliases, getInteriorDef, setActiveBuildingId, disposeActive3DInterior } from '../../config/interior-registry.js';

export function initBeatDragAndZones(G) {
  // Register hoisted shared functions on G
  G.renderKosJekAppView = renderKosJekAppView;
  G.tickCourierMission = tickCourierMission;
  G.getStreetSurfaceY = getStreetSurfaceY;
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

    function renderKosJekAppView(bodyEl) {
      const st = G.kosjekState;
      const offer = st.pendingOffer;
      const ord = st.activeOrder;
      const canAccept = (typeof G.isKosJekRidingVehicle === 'function') ? G.isKosJekRidingVehicle() : false;

      const statusCard = `
        <div class="kj-status-card ${st.online ? 'is-online' : ''}">
          <div class="kj-status-left">
            <span class="kj-dot ${st.online ? 'online' : ''}"></span>
            <div>
              <div class="kj-status-title">${st.online ? 'ONLINE · Siap Narik' : 'OFFLINE · Istirahat'}</div>
              <div class="kj-status-sub">${ord ? 'Sedang menjalankan order aktif' : (st.online ? (canAccept ? 'Siap menerima order di Peta Jalanan 2D' : 'Naik kendaraan untuk terima order') : 'Aktifkan untuk mulai terima order')}</div>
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
                  <div class="kj-stop"><span class="kj-stop-dot pick"></span><div><small>Jemput (Zona ${(ord.pickup.zone || 0) + 1})</small>${ord.pickup.name}</div></div>
                  <div class="kj-stop"><span class="kj-stop-dot drop"></span><div><small>Antar (Zona ${(ord.dropoff.zone || 0) + 1})</small>${ord.dropoff.name}</div></div>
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
                  <div class="kj-stop"><span class="kj-stop-dot pick"></span><div><small>Jemput (Zona ${(offer.pickup.zone || 0) + 1})</small>${offer.pickup.name}</div></div>
                  <div class="kj-stop"><span class="kj-stop-dot drop"></span><div><small>Antar (Zona ${(offer.dropoff.zone || 0) + 1})</small>${offer.dropoff.name}</div></div>
                </div>
                <div class="kj-actions">
                  <button type="button" class="kj-btn kj-btn-skip" id="kj-btn-skip">Tolak</button>
                  <button type="button" class="kj-btn kj-btn-accept ${canAccept ? '' : 'is-locked'}" id="kj-btn-accept" ${canAccept ? '' : 'aria-disabled="true" title="Naik kendaraan dulu"'}>${canAccept ? 'Terima Order' : 'Naik dulu'}</button>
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
        G.kosjekState.online = !G.kosjekState.online;
        if (G.kosjekState.online) {
          G.kosjekState.waitTimer = 1.6 + Math.random() * 1.4; // Fast 1.6–3.0s initial dispatch!
          G.playTone(660, 0.08, 'triangle', 0.05);
          G.showToast('KosJek ONLINE! Mencari order terdekat...');
        } else {
          G.kosjekState.pendingOffer = null;
          G.playTone(320, 0.08, 'sine', 0.04);
          G.showToast('KosJek OFFLINE. Selamat istirahat.');
        }
        G.updateCourierMissionHud();
        if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
        if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
        G.renderPhoneApp('kosjek');
      });

      const bSearch = bodyEl.querySelector('#kj-btn-manual-search');
      if (bSearch) bSearch.addEventListener('click', () => {
        G._generateKosJekOffer(true);
      });

      const bGo = bodyEl.querySelector('#kj-btn-goto-target');
      if (bGo) bGo.addEventListener('click', () => {
        const curOrd = G.kosjekState.activeOrder;
        if (!curOrd) return;
        const target = curOrd.phase === 'pickup' ? curOrd.pickup : curOrd.dropoff;
        if (typeof G.closeGtaPhone === 'function') G.closeGtaPhone();
        if (G.streetWorld.zone !== 'street' && typeof switchWorldZone === 'function') {
          switchWorldZone('street');
          setTimeout(() => { if (typeof G.goToKosJekTarget2D === 'function') G.goToKosJekTarget2D(); }, 380);
        } else if (typeof G.goToKosJekTarget2D === 'function') {
          G.goToKosJekTarget2D();
        }
      });

      bodyEl.querySelectorAll('[data-kj-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          G.kosjekState.tab = btn.dataset.kjTab;
          G.renderPhoneApp('kosjek');
        });
      });

      bodyEl.querySelectorAll('[data-kj-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
          G.kosjekState.filter = btn.dataset.kjFilter;
          G.saveKosJekSave();
          G.renderPhoneApp('kosjek');
        });
      });

      const bAcc = bodyEl.querySelector('#kj-btn-accept');
      if (bAcc) bAcc.addEventListener('click', G.acceptKosJekOffer);
      const bSkip = bodyEl.querySelector('#kj-btn-skip');
      if (bSkip) bSkip.addEventListener('click', G.skipKosJekOffer);
      const bCan = bodyEl.querySelector('#kj-btn-cancel');
      if (bCan) bCan.addEventListener('click', () => G.cancelCourierMission(false));
    }

    function tickCourierMission(dt, nowSec) {
      // Animate "thanks" waving NPC after dropoff
      if (G.kosjekState.npcState === 'thanks' && G.kosjekState.npcMesh) {
        G.kosjekState.npcThanksTimer -= dt;
        G.setPassengerPose(G.kosjekState.npcMesh, 'thanks', nowSec);
        if (G.kosjekState.npcThanksTimer <= 0) {
          G.disposeKosJekObject(G.kosjekState.npcMesh);
          G.kosjekState.npcMesh = null;
          G.kosjekState.npcState = 'hidden';
        }
      }

      // Tick pending offer countdown & active bonus timer (runs seamlessly in 2D map!)
      if (G.kosjekState.activeOrder && G.kosjekState.activeOrder.bonusTimer > 0 && !G.streetWorld.shopOpen) {
        G.kosjekState.activeOrder.bonusTimer = Math.max(0, G.kosjekState.activeOrder.bonusTimer - dt);
      }
      if (G.kosjekState.pendingOffer) {
        if (!G.streetWorld.shopOpen) {
          G.kosjekState.pendingOffer.offerTimer -= dt;
          G._renderKosJekTimerLive();
          if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
          if (G.kosjekState.pendingOffer.offerTimer <= 0) {
            G.kosjekState.pendingOffer = null;
            G.kosjekState.waitTimer = 3.0 + Math.random() * 2.0;
            if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
            if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
            if (G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
          }
        }
      } else if (G.kosjekState.online && !G.kosjekState.activeOrder && !G.streetWorld.shopOpen && G.streetWorld.zone === 'street') {
        // Reliable fast dispatch on Hybrid 2D map (works on foot AND faster bonus on BeAT Drag!)
        const _bike2d = (typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.mode === 'bike');
        const speedMult = (G.vehicleState.riding || _bike2d) ? 1.25 : 1.0;
        G.kosjekState.waitTimer -= dt * speedMult;
        if (G.kosjekState.waitTimer <= 0) {
          G._generateKosJekOffer(false);
          G.kosjekState.waitTimer = (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew())
            ? (13.0 + Math.random() * 9.0)
            : (4.2 + Math.random() * 2.0);
        }
      }

      const ord = G.kosjekState.activeOrder;
      if (!ord || G.streetWorld.zone !== 'street' || (typeof G.isStreetMap2DActive === 'function' && G.isStreetMap2DActive())) {
        if (G.courierBeacon.visible) G.courierBeacon.visible = false;
        G.updateCourierMissionHud();
        return;
      }

      // Update beacon animation
      const targetLoc = ord.phase === 'pickup' ? ord.pickup : ord.dropoff;
      const tp = G._getCourierTargetWorldPos(targetLoc);
      G._setBeaconColor(ord.phase === 'pickup');
      G.courierBeacon.position.set(tp.x, 0.08, tp.z);
      G.courierBeacon.visible = true;
      G.beaconCol.rotation.y = nowSec * 1.1;
      G.beaconRing.scale.setScalar(0.92 + Math.sin(nowSec * 3.8) * 0.08);
      G.beaconColMat.opacity = 0.16 + Math.sin(nowSec * 3.2) * 0.06;

      // Waiting NPC wave animation at pickup
      if (ord.type === 'ride' && G.kosjekState.npcState === 'waiting' && G.kosjekState.npcMesh) {
        G.kosjekState.npcMesh.position.set(tp.x, getStreetSurfaceY(tp.z), tp.z);
        G.setPassengerPose(G.kosjekState.npcMesh, 'wave', nowSec);
      }
      // Waiting parcel gentle bob at pickup
      if (ord.type === 'send' && G.kosjekState.parcelState === 'waiting' && G.kosjekState.parcelMesh) {
        G.kosjekState.parcelMesh.position.set(tp.x, getStreetSurfaceY(tp.z) + 0.04 + Math.sin(nowSec * 3.0) * 0.03, tp.z);
        G.kosjekState.parcelMesh.rotation.y = nowSec * 0.8;
      }

      if (ord.bonusTimer > 0 && !G.sim.paused) {
        ord.bonusTimer = Math.max(0, ord.bonusTimer - dt);
      }

      const px = G.vehicleState.riding ? G.vehicleState.x : (G.charCtrl && G.charCtrl.pos ? G.charCtrl.pos.x : 0);
      const pz = G.vehicleState.riding ? G.vehicleState.z : (G.charCtrl && G.charCtrl.pos ? G.charCtrl.pos.z : 0);
      const dist = Math.hypot(tp.x - px, tp.z - pz);

      if (ord.phase === 'pickup') {
        const canPickupRide = G.vehicleState.riding && (ord.type !== 'ride' || Math.abs(G.vehicleState.speed) <= 4.6);
        if (dist <= 3.5 && canPickupRide) {
          ord.phase = 'dropoff';
          if (ord.type === 'ride' && G.kosjekState.npcMesh && G.vehicleState.group) {
            // Attach passenger directly to BeAT Drag rear pillion seat (ikut miring & nol lag!)
            G.vehicleState.group.add(G.kosjekState.npcMesh);
            G.kosjekState.npcMesh.position.set(G.BEAT_DRAG_PILLION_X, G.BEAT_DRAG_PILLION_Y, 0);
            G.kosjekState.npcMesh.rotation.set(0, 0, 0);
            G.setPassengerPose(G.kosjekState.npcMesh, 'riding', nowSec);
            G.kosjekState.npcState = 'riding';
          } else if (ord.type === 'send' && G.kosjekState.parcelMesh && G.vehicleState.group) {
            G.vehicleState.group.add(G.kosjekState.parcelMesh);
            G.kosjekState.parcelMesh.position.set(G.BEAT_DRAG_CARGO_X, G.BEAT_DRAG_CARGO_Y, 0);
            G.kosjekState.parcelMesh.rotation.set(0, 0, 0);
            if (G.kosjekState.parcelMesh.userData && G.kosjekState.parcelMesh.userData.straps) {
              G.kosjekState.parcelMesh.userData.straps.visible = true;
            }
            G.kosjekState.parcelState = 'strapped';
          }
          G.playTone(587.33, 0.08, 'triangle', 0.06);
          setTimeout(() => G.playTone(783.99, 0.11, 'triangle', 0.06), 80);
          G.showToast(ord.type === 'ride'
            ? `${ord.preset.name} naik bonceng! Antar ke ${ord.dropoff.name}.`
            : `Paket ${ord.preset.item} terikat di jok! Antar ke ${ord.dropoff.name}.`
          );
          G.updateCourierMissionHud();
          if (G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
        }
      } else if (ord.phase === 'dropoff' && G.vehicleState.riding && dist <= 3.5 && !ord.completingLock) {
        ord.completingLock = true;
        // Mark inactive BEFORE awarding (anti-duplicate reward invariant)
        G.kosjekState.activeOrder = null;
        G.courierBeacon.visible = false;

        if (ord.type === 'ride' && G.kosjekState.npcMesh) {
          // Drop passenger safely on sidewalk beside motor, waving thank you
          const rightX = Math.sin(G.vehicleState.heading);
          const rightZ = Math.cos(G.vehicleState.heading);
          const dx = tp.x + rightX * 0.95;
          const dz = THREE.MathUtils.clamp(tp.z + rightZ * 0.75, -5.65, 6.2);
          G.streetWorld.group.add(G.kosjekState.npcMesh);
          G.kosjekState.npcMesh.position.set(dx, getStreetSurfaceY(dz), dz);
          G.kosjekState.npcMesh.rotation.set(0, Math.atan2(-(px - dx), pz - dz) + Math.PI * 0.5, 0);
          G.setPassengerPose(G.kosjekState.npcMesh, 'thanks', nowSec);
          G.kosjekState.npcState = 'thanks';
          G.kosjekState.npcThanksTimer = 3.6;
        }
        if (ord.type === 'send' && G.kosjekState.parcelMesh) {
          G.disposeKosJekObject(G.kosjekState.parcelMesh);
          G.kosjekState.parcelMesh = null;
          G.kosjekState.parcelState = 'hidden';
        }

        const gotBonus = ord.bonusTimer > 0;
        const skckTip = (window.polsekState && window.polsekState.skckOwned) ? Math.round((ord.fare || 0) * 0.15) : 0;
        const srBonus = (window.ShowroomSystem && typeof window.ShowroomSystem.getKosJekBonus === 'function') ? window.ShowroomSystem.getKosJekBonus(ord.fare || 0) : { bonus: 0, mood: 0, modeLabel: 'KosJek' };
        const wxSurge = (window.WeatherSystem && typeof window.WeatherSystem.getKosJekSurge === 'function') ? window.WeatherSystem.getKosJekSurge(ord.fare || 0) : 0;
        const socBonus = (window.SocialSystem && typeof window.SocialSystem.getKosJekTipBonus === 'function') ? window.SocialSystem.getKosJekTipBonus(ord.fare || 0) : 0;
        if (srBonus.mood > 0) G.sim.mood = Math.min(100, (G.sim.mood || 0) + srBonus.mood);
        const dropLm = (ord.dropoff && ord.dropoff.id && G.STREET_MAP_2D_LANDMARKS)
          ? (G.STREET_MAP_2D_LANDMARKS[ord.dropoff.id] || ord.dropoff)
          : ord.dropoff;
        const proBonusObj = (window.KosJekProSystem && typeof window.KosJekProSystem.onDropoff === 'function')
          ? window.KosJekProSystem.onDropoff(ord, dropLm)
          : { bonus: 0, label: '' };
        const totalPay = ord.fare + (gotBonus ? ord.bonusPay : 0) + skckTip + (srBonus.bonus || 0) + wxSurge + socBonus + (proBonusObj.bonus || 0);
        const ratingDelta = gotBonus ? (ord.bumps === 0 ? 0.03 : 0.01) : (ord.bumps > 1 ? -0.02 : 0.0);
        G.kosjekState.rating = THREE.MathUtils.clamp(G.kosjekState.rating + ratingDelta, 4.5, 5.0);
        G.kosjekState.completedCount += 1;
        G.kosjekState.todayEarnings += totalPay;
        G.kosjekState.history.unshift({
          type: ord.type,
          title: ord.type === 'ride' ? ord.preset.name : ord.preset.item,
          route: `${ord.pickup.name} → ${ord.dropoff.name}`,
          amount: totalPay,
          status: 'done'
        });
        if (G.kosjekState.history.length > 5) G.kosjekState.history.pop();
        G.kosjekState.waitTimer = 6.0 + Math.random() * 3.5;
        G.saveKosJekSave();

        const tipPart = (gotBonus ? (ord.bonusPay || 0) : 0) + skckTip + socBonus;
        const bankPart = Math.max(0, totalPay - tipPart);
        if (typeof G.earn === 'function') {
          if (bankPart > 0) G.earn(bankPart, { to: 'bank', label: `KosJek · ${ord.preset.name || ord.preset.item}`, source: 'kosjek' });
          if (tipPart > 0) G.earn(tipPart, { to: 'cash', label: 'Tip KosJek', source: 'kosjek_tip' });
        } else {
          G.sim.money += totalPay;
          G.sim.earnedToday = (G.sim.earnedToday || 0) + totalPay;
        }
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
        G.updateCourierMissionHud();
        if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();

        if (typeof G.playKosPayChimeSfx === 'function') G.playKosPayChimeSfx();
        if (typeof G.pushPhoneNotification === 'function') {
          G.pushPhoneNotification({
            app: 'kospay',
            title: 'Saldo KosJek Masuk',
            desc: `${ord.type === 'ride' ? 'Antar ' + ord.preset.name : ord.preset.item} selesai (${G.kosjekState.rating.toFixed(2)}★)`,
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

      G.updateCourierMissionHud();
    }

    // Wire mission & refuel buttons
    const _szMissionBtn = document.getElementById('sz-mission-btn');
    if (_szMissionBtn) _szMissionBtn.addEventListener('click', (e) => { e.stopPropagation(); if (typeof G.openGtaPhone === 'function') G.openGtaPhone('kosjek', null, true); });
    const _bdMissionBtn = document.getElementById('bd-mission-btn');
    if (_bdMissionBtn) _bdMissionBtn.addEventListener('click', (e) => { e.stopPropagation(); if (typeof G.openGtaPhone === 'function') G.openGtaPhone('kosjek', null, true); });
    const _bdRefuelBtn = document.getElementById('bd-refuel-btn');
    if (_bdRefuelBtn) _bdRefuelBtn.addEventListener('click', (e) => { e.stopPropagation(); G.tryQuickRefuelBeatDrag(); });
    const _cmCancelBtn = document.getElementById('cm-cancel-btn');
    if (_cmCancelBtn) _cmCancelBtn.addEventListener('click', (e) => { e.stopPropagation(); G.cancelCourierMission(false); });

    function getStreetSurfaceY(z) {
      return (z <= -3.08 || z >= 4.38) ? 0.12 : 0.01;
    }

    function resolveVehicleCollision(nx, nz) {
      const r = G.vehicleState.radius;
      nx = THREE.MathUtils.clamp(nx, -47.5, 47.5);
      nz = THREE.MathUtils.clamp(nz, -5.85, 6.55);
      for (let i = 0; i < G.streetWorld.colliders.length; i++) {
        const [minX, maxX, minZ, maxZ] = G.streetWorld.colliders[i];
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
      const tf = THREE.MathUtils.clamp(G.vehicleState.tuckFactor || 0, 0, 1);
      const tfSmooth = tf * tf * (3 - 2 * tf);
      const bf = THREE.MathUtils.clamp(G.vehicleState.brakeFactor || 0, 0, 1);

      // Saat pengereman, badan sedikit bergeser maju ~1.5 cm karena inersia & tetap menggenggam stang
      const seatLocalX = G.BEAT_DRAG_SEAT_LOCAL_X + bf * 0.015;
      const cosH = Math.cos(G.vehicleState.heading);
      const sinH = Math.sin(G.vehicleState.heading);
      const seatX = G.vehicleState.x + cosH * seatLocalX;
      const seatZ = G.vehicleState.z - sinH * seatLocalX;

      G.charCtrl.pos.x = seatX;
      G.charCtrl.pos.y = G.vehicleState.y;
      G.charCtrl.pos.z = seatZ;
      G.charCtrl.yaw = G.vehicleState.heading + Math.PI * 0.5;

      // Sinkronkan lean miring badan dengan motor (+X motor -> +Z karakter, sehingga Z = -leanRoll)
      G.charCtrl.root.position.set(seatX, G.vehicleState.y, seatZ);
      G.charCtrl.root.rotation.order = 'YXZ';
      G.charCtrl.root.rotation.set(0, G.charCtrl.yaw, -G.vehicleState.leanRoll);

      // Rotasi ABSOLUT (=), TANPA += kumulatif!
      if (G.charCtrl.modelRef) {
        G.charCtrl.modelRef.position.y = G.charCtrl.baseGroundY - G.BEAT_DRAG_SEAT_DROP_Y;
      }

      // Torso drag tuck (36° idle siap start -> 42° normal -> 48° Shift boost)
      const spinePitch = THREE.MathUtils.lerp(0.6283, 0.8378, tfSmooth) - bf * 0.035;
      // Head counter-tilt: mata tetap menatap lurus ke jalan (-4° s/d -6° dari horizontal)
      const headExtra = THREE.MathUtils.lerp(-0.0698, -0.1047, tfSmooth);
      const headPitch = -spinePitch + headExtra;
      const headYaw = G.vehicleState.steerAngle * 0.18;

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
      const t = G._bdTmp;
      // Posisi Hips di ruang lokal motor (menggunakan offset eksak Bang-Udin.glb)
      t.hipsBike.set(0, G.BD_IK_MODEL_OFF_Y - G.BEAT_DRAG_SEAT_DROP_Y + G.BD_IK_HIPS_Y, G.BD_IK_MODEL_OFF_Z)
        .applyQuaternion(G.BD_IK_R_CHAR_TO_BIKE);
      t.hipsBike.x += seatLocalX;

      t.rxSpine.setFromAxisAngle(new THREE.Vector3(1, 0, 0), spinePitch);
      t.spineQuatBike.copy(G.BD_IK_R_CHAR_TO_BIKE).multiply(t.rxSpine);
      t.spineQuatBikeInv.copy(t.spineQuatBike).invert();

      // Target handgrip kiri (-Z bike) -> ruang lokal Spine
      t.targetBike.set(G.BEAT_DRAG_GRIP_L.x, G.BEAT_DRAG_GRIP_L.y, G.BEAT_DRAG_GRIP_L.z);
      t.targetSp.subVectors(t.targetBike, t.hipsBike).applyQuaternion(t.spineQuatBikeInv);
      t.poleBike.set(0, -0.45, -1.0);
      t.poleSp.copy(t.poleBike).applyQuaternion(t.spineQuatBikeInv);
      G.solveArmTwoBoneIK(b.lArm, b.lForearm, b.lHand, G.BD_IK_SH_L, t.targetSp, t.poleSp);

      // Target handgrip kanan (+Z bike) -> ruang lokal Spine
      t.targetBike.set(G.BEAT_DRAG_GRIP_R.x, G.BEAT_DRAG_GRIP_R.y, G.BEAT_DRAG_GRIP_R.z);
      t.targetSp.subVectors(t.targetBike, t.hipsBike).applyQuaternion(t.spineQuatBikeInv);
      t.poleBike.set(0, -0.45, 1.0);
      t.poleSp.copy(t.poleBike).applyQuaternion(t.spineQuatBikeInv);
      G.solveArmTwoBoneIK(b.arm, b.forearm, b.hand, G.BD_IK_SH_R, t.targetSp, t.poleSp);
    }

    function updateBeatDragHud() {
      const hud = document.getElementById('beat-drag-hud');
      const spdEl = document.getElementById('bd-speed-val');
      const fuelBar = document.getElementById('bd-fuel-bar');
      const fuelVal = document.getElementById('bd-fuel-val');
      const refuelBtn = document.getElementById('bd-refuel-btn');
      if (!hud) return;
      const show = G.vehicleState.riding && G.streetWorld.zone === 'street' && !G.sim.paused;
      hud.classList.toggle('show', show);
      if (show) {
        if (spdEl) {
          const kmh = Math.round(Math.abs(G.vehicleState.speed) * 3.6);
          spdEl.textContent = G.vehicleState.fuel <= 0 && kmh > 0 ? `${kmh} km/j · Dorong` : `${kmh} km/j`;
        }
        const fPct = Math.round(THREE.MathUtils.clamp(G.vehicleState.fuel, 0, 100));
        if (fuelVal) fuelVal.textContent = `${fPct}%`;
        if (fuelBar) {
          fuelBar.style.width = `${fPct}%`;
          fuelBar.style.backgroundColor = fPct > 30 ? '#82B366' : (fPct > 12 ? '#E08E45' : '#D96B52');
        }
        if (refuelBtn) {
          const st = G.getNearbyFuelStation();
          const showFuelBtn = !!st && G.vehicleState.fuel < 99.5;
          refuelBtn.classList.toggle('hidden', !showFuelBtn);
          if (showFuelBtn) {
            const costTxt = G.sim.money >= 10000 ? '10rb' : '5rb';
            refuelBtn.textContent = `[F] Isi ${costTxt}`;
          }
        }
      }
    }

    function mountBeatDrag() {
      if (!G.vehicleState.loaded || G.streetWorld.zone !== 'street') {
        G.showToast('Motor BeAT Drag masih disiapkan...');
        return;
      }
      if (G.vehicleState.riding) return;
      G.vehicleState.riding = true;
      G.vehicleState.speed = 0;
      G.vehicleState.steerAngle = 0;
      G.vehicleState.tuckFactor = 0;
      G.vehicleState.brakeFactor = 0;
      G.vehicleState.isBoosting = false;
      G.vehicleState.handbrake = false;
      G.vehicleState.prevOrbitRadius = (G.orbit && G.orbit.desiredSpherical) ? G.orbit.desiredSpherical.radius : 4.8;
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
      if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
      if (G.phoneState && G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
      G._ensureEngineAudioNodes();
      G.showToast(G.vehicleState.fuel > 0 ? 'Naik BeAT · WASD gas · [E] turun' : 'Bensin habis · Mode dorong [F] isi');
    }

    function dismountBeatDrag(silent = false) {
      if (!G.vehicleState.riding) return;
      G.vehicleState.riding = false;
      G.vehicleState.speed = 0;
      G.vehicleState.steerAngle = 0;
      G.vehicleState.leanRoll = 0;
      G.vehicleState.tuckFactor = 0;
      G.vehicleState.brakeFactor = 0;
      G.vehicleState.isBoosting = false;
      G.vehicleState.handbrake = false;

      // Parkir motor rapi tegak di posisi terakhir
      G.vehicleState.group.position.set(G.vehicleState.x, G.vehicleState.y, G.vehicleState.z);
      G.vehicleState.group.rotation.order = 'YXZ';
      G.vehicleState.group.rotation.set(0, G.vehicleState.heading, 0);
      if (G.vehicleState.interactObj) {
        G.vehicleState.interactObj.pos.set(G.vehicleState.x, 1.05, G.vehicleState.z);
      }

      // Turunkan Bang Udin aman di sisi kiri motor (-Z lokal = (-sinH, 0, -cosH))
      if (G.charCtrl && G.charCtrl.root) {
        const leftX = -Math.sin(G.vehicleState.heading);
        const leftZ = -Math.cos(G.vehicleState.heading);
        const safe = G.resolveStreetCollision(G.vehicleState.x + leftX * 0.92, G.vehicleState.z + leftZ * 0.92);
        const gY = getStreetSurfaceY(safe.z);
        G.charCtrl.pos.set(safe.x, gY, safe.z);
        G.charCtrl.yaw = G.vehicleState.heading + Math.PI * 0.5;
        G.resetCharacterToStandingIdle();
      }
      if (G.orbit && G.orbit.desiredSpherical && !silent) {
        G.orbit.desiredSpherical.radius = Math.min(G.vehicleState.prevOrbitRadius || 4.8, 5.2);
      }
      G.stopBeatDragEngineAudio();
      G.clearExhaustSmoke();
      G.saveBeatDragState();
      updateBeatDragHud();
      if (typeof G.syncKosJek2DOverlay === 'function') G.syncKosJek2DOverlay();
      if (G.phoneState && G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
      if (!silent) {
        if (typeof G.playTone === 'function') G.playTone(260, 0.08, 'sine', 0.04);
        G.showToast('Turun dari BeAT Drag. Motor diparkir di sini.');
      }
    }

    function updateBeatDragVehicle(dt) {
      if (!G.vehicleState.riding || G.streetWorld.zone !== 'street') {
        G.stopBeatDragEngineAudio();
        if (G.streetWorld.zone === 'street') G.updateExhaustSmoke(dt, false, false);
        else G.clearExhaustSmoke();
        updateBeatDragHud();
        return;
      }
      const k = G.charCtrl ? (G.charCtrl.keys || {}) : {};
      const throttleFwd = !!(k['w'] || k['arrowup']);
      const throttleBack = !!(k['s'] || k['arrowdown']);
      const steerLeft = !!(k['a'] || k['arrowleft']);
      const steerRight = !!(k['d'] || k['arrowright']);
      const boost = !!k['shift'];

      const _perf = (typeof G.getBeatDragPerfStats === 'function') ? G.getBeatDragPerfStats() : {
        normalMaxMs: 8.0, boostMaxMs: 12.5, accelNormal: 6.2, accelBoost: 9.5, fuelDrainMult: 1.0, steerMult: 1.0, brakeMult: 1.0
      };
      const hasFuel = G.vehicleState.fuel > 0;
      const maxFwd = hasFuel ? (boost ? _perf.boostMaxMs : _perf.normalMaxMs) : 1.67; // 6 km/j anti-softlock mode dorong saat bensin habis
      const maxRev = hasFuel ? -2.8 : -1.0;
      const accel = hasFuel ? (boost ? _perf.accelBoost : _perf.accelNormal) : 2.8;
      const decelNatural = 4.6;
      const brakeDecel = 15.5 * _perf.brakeMult;

      // Konsumsi bensin pelan hanya saat digas melaju
      const isThrottling = (throttleFwd && !throttleBack) || (throttleBack && !throttleFwd && G.vehicleState.speed <= 0.2);
      if (hasFuel && isThrottling) {
        const drainRate = (boost ? 1.75 : 0.85) * _perf.fuelDrainMult;
        G.vehicleState.fuel = Math.max(0, G.vehicleState.fuel - drainRate * dt);
        if (G.vehicleState.fuel <= 0 && !G.vehicleState.emptyWarned) {
          G.vehicleState.emptyWarned = true;
          G.stopBeatDragEngineAudio();
          G.showToast('Bensin habis · Isi BBM dulu [F]');
        }
      }
      G.vehicleState._saveTimer = (G.vehicleState._saveTimer || 0) + dt;
      if (G.vehicleState._saveTimer >= 4.0) {
        G.vehicleState._saveTimer = 0;
        G.saveBeatDragState();
      }

      if (G.vehicleState.handbrake) {
        if (Math.abs(G.vehicleState.speed) <= brakeDecel * dt) G.vehicleState.speed = 0;
        else G.vehicleState.speed -= Math.sign(G.vehicleState.speed) * brakeDecel * dt;
      } else if (throttleFwd && !throttleBack) {
        G.vehicleState.speed = Math.min(maxFwd, G.vehicleState.speed + accel * dt);
      } else if (throttleBack && !throttleFwd) {
        if (G.vehicleState.speed > 0.2) {
          G.vehicleState.speed = Math.max(0, G.vehicleState.speed - brakeDecel * 0.85 * dt);
        } else {
          G.vehicleState.speed = Math.max(maxRev, G.vehicleState.speed - accel * 0.65 * dt);
        }
      } else {
        if (Math.abs(G.vehicleState.speed) <= decelNatural * dt) G.vehicleState.speed = 0;
        else G.vehicleState.speed -= Math.sign(G.vehicleState.speed) * decelNatural * dt;
      }

      // Belok halus proporsional kecepatan
      const rawSteer = (steerLeft ? 1 : 0) - (steerRight ? 1 : 0);
      G.vehicleState.steerAngle = THREE.MathUtils.lerp(G.vehicleState.steerAngle, rawSteer, Math.min(1, dt * 8.5));
      const speedFactor = THREE.MathUtils.clamp(Math.abs(G.vehicleState.speed) / 4.0, 0, 1);
      const dirSign = G.vehicleState.speed >= -0.05 ? 1 : -1;
      if (Math.abs(G.vehicleState.speed) > 0.08) {
        G.vehicleState.heading += G.vehicleState.steerAngle * dirSign * (2.15 * _perf.steerMult) * speedFactor * dt;
      }

      // Translasi sepanjang arah hadap motor (+X lokal -> (cosH, 0, -sinH))
      const cosH = Math.cos(G.vehicleState.heading);
      const sinH = Math.sin(G.vehicleState.heading);
      const nextX = G.vehicleState.x + cosH * G.vehicleState.speed * dt;
      const nextZ = G.vehicleState.z - sinH * G.vehicleState.speed * dt;
      const safe = resolveVehicleCollision(nextX, nextZ);
      if (Math.hypot(safe.x - nextX, safe.z - nextZ) > 0.04) {
        if (Math.abs(G.vehicleState.speed) > 4.2 && typeof G.kosjekState !== 'undefined' && G.kosjekState.activeOrder && G.kosjekState.activeOrder.phase === 'dropoff') {
          G.kosjekState.activeOrder.bumps = (G.kosjekState.activeOrder.bumps || 0) + 1;
        }
        G.vehicleState.speed *= 0.45;
      }
      G.vehicleState.x = safe.x;
      G.vehicleState.z = safe.z;
      G.vehicleState.y = THREE.MathUtils.lerp(G.vehicleState.y, getStreetSurfaceY(G.vehicleState.z), Math.min(1, dt * 20));

      // Interpolasi pose drag tuck (idle -> gas normal -> Shift boost) & reaksi pengereman
      G.vehicleState.isBoosting = boost && G.vehicleState.speed > 0.5;
      const spdNorm = THREE.MathUtils.clamp(G.vehicleState.speed / 8.0, 0, 1);
      const targetTuck = G.vehicleState.isBoosting
        ? THREE.MathUtils.clamp(0.72 + (G.vehicleState.speed - 8.0) / 4.5 * 0.28, 0.72, 1.0)
        : (G.vehicleState.speed > 0.2 ? spdNorm * 0.70 : 0.0);
      G.vehicleState.tuckFactor = THREE.MathUtils.lerp(G.vehicleState.tuckFactor, targetTuck, Math.min(1, dt * 6.5));
      const isBraking = (G.vehicleState.handbrake && Math.abs(G.vehicleState.speed) > 0.3) || (throttleBack && !throttleFwd && G.vehicleState.speed > 0.25);
      G.vehicleState.brakeFactor = THREE.MathUtils.lerp(G.vehicleState.brakeFactor, isBraking ? 1 : 0, Math.min(1, dt * 9.0));

      // Efek miring kiri/kanan saat menikung (rotation.x pada motor hadap +X!)
      const targetLean = -G.vehicleState.steerAngle * speedFactor * 0.11 * dirSign;
      G.vehicleState.leanRoll = THREE.MathUtils.lerp(G.vehicleState.leanRoll, targetLean, Math.min(1, dt * 8.0));

      G.vehicleState.group.position.set(G.vehicleState.x, G.vehicleState.y, G.vehicleState.z);
      G.vehicleState.group.rotation.order = 'YXZ';
      G.vehicleState.group.rotation.set(G.vehicleState.leanRoll, G.vehicleState.heading, 0);

      // Putar roda depan & belakang sesuai kecepatan nyata (sumbu Z lokal, tanda negatif untuk maju +X)
      const dWheel = (G.vehicleState.speed * dt) / G.BEAT_DRAG_WHEEL_RADIUS;
      G.vehicleState.wheelAngle -= dWheel;
      if (G.vehicleState.frontWheel) G.vehicleState.frontWheel.rotation.z = G.vehicleState.wheelAngle;
      if (G.vehicleState.rearWheel)  G.vehicleState.rearWheel.rotation.z  = G.vehicleState.wheelAngle;

      if (G.vehicleState.interactObj) {
        G.vehicleState.interactObj.pos.set(G.vehicleState.x, 1.05, G.vehicleState.z);
      }

      // Sinkronkan pose duduk & posisi Bang Udin di atas jok
      applyBeatDragRiderPose();

      // Kamera third-person sedikit menjauh + ikuti halus di belakang motor
      if (G.orbit && G.orbit.desiredTarget) {
        G.orbit.desiredTarget.set(G.vehicleState.x + cosH * 0.6, 1.08, G.vehicleState.z - sinH * 0.6);
        if (Math.abs(G.vehicleState.speed) > 0.35 && !(typeof G.orbit.dragging !== 'undefined' && G.orbit.dragging)) {
          // theta kamera di belakang ekor motor (-cosH, +sinH) => atan2(-cosH, sinH)
          const behindTheta = Math.atan2(-cosH, sinH);
          const tDiff = Math.atan2(
            Math.sin(behindTheta - G.orbit.desiredSpherical.theta),
            Math.cos(behindTheta - G.orbit.desiredSpherical.theta)
          );
          G.orbit.desiredSpherical.theta += tDiff * Math.min(1, dt * 2.6);
        }
      }
      const throttleActive = hasFuel && ((throttleFwd && !throttleBack) || (throttleBack && !throttleFwd && G.vehicleState.speed <= 0.2));
      G.updateBeatDragEngineAudio(dt, throttleActive, hasFuel && boost && throttleFwd, isBraking);
      G.updateExhaustSmoke(dt, throttleActive, hasFuel && boost && throttleFwd);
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
          model.scale.setScalar(G.BEAT_DRAG_SCALE);
          // Grounding min.y tepat di local Y=0 (menapak trotoar/aspal)
          model.position.set(0, -rawBox.min.y * G.BEAT_DRAG_SCALE, 0);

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
          G.vehicleState.model = model;
          G.vehicleState.frontWheel = fw;
          G.vehicleState.rearWheel = rw;
          G.vehicleState.group.add(model);
          G.vehicleState.loaded = true;
        }, (err) => {
          console.warn('Gagal parse GLB BeAT-Drag:', err);
        });
      };
      G._decodeGzippedGLB(G.EMBEDDED_BEAT_DRAG_GLB_B64)
        .then(mountBeatDragModel)
        .catch((e) => console.warn('Gagal decode gzip GLB BeAT-Drag:', e));
    })();

    function syncStreetLighting(sample) {
      if (!G.streetWorld.streetSun || !G.streetWorld.streetHemi) return;
      const nf = sample ? sample.nightF : 0;
      const isStreet = G.streetWorld.zone === 'street';
      if (isStreet && G.scene.fog) {
        G.scene.fog.density = 0.0085 + nf * 0.0045;
      } else if (!isStreet && G.scene.fog) {
        G.scene.fog.density = 0.022;
      }
      // Adjust outdoor sun & hemisphere smoothly across 24h cycle
      G.streetWorld.streetSun.intensity = Math.max(0.18, (1 - nf * 0.85) * 1.45);
      G.streetWorld.streetHemi.intensity = Math.max(0.28, (1 - nf * 0.65) * 0.85);
      const lampOn = nf > 0.35 ? THREE.MathUtils.clamp((nf - 0.35) / 0.35, 0, 1) : 0;
      for (let i = 0; i < G.streetWorld.lampBulbs.length; i++) {
        G.streetWorld.lampBulbs[i].emissiveIntensity = 0.15 + lampOn * 2.2;
      }
      for (let i = 0; i < G.streetWorld.lampLights.length; i++) {
        const ll = G.streetWorld.lampLights[i];
        const nextInt = (ll.userData && ll.userData.alwaysOn24h) ? (1.45 + lampOn * 1.15) : (lampOn * 2.1);
        ll.intensity = nextInt;
        ll.visible = (G.streetWorld.zone === 'street') && (nextInt > 0.01);
      }
      for (let i = 0; i < G.streetWorld.signMats.length; i++) {
        G.streetWorld.signMats[i].emissiveIntensity = 0.14 + lampOn * 0.65;
      }
      if (typeof G.syncBeatDragHeadlight === 'function') G.syncBeatDragHeadlight(lampOn);
    }

    function switchWorldZone(targetZone) {
      if (targetZone === 'room') targetZone = 'interior';
      if (G.streetWorld.transitioning || G.streetWorld.zone === targetZone) return;
      if (G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active) return;
      G.streetWorld.transitioning = true;
      G.resetJoystick();
      G.charCtrl.keys = {};

      const prevZone = G.streetWorld.zone;
      const _POV_ZONE_KEYS = getPovZoneAliases();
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
      if (G.sfx && typeof G.sfx.play === 'function' && !_isStreetModalSwap) {
        G.sfx.play(targetZone === 'street' ? 'room.door_open' : 'room.door_close', { vol: 0.85, fallback: () => G.playTone(targetZone === 'street' ? 520 : 410, 0.10, 'sine', 0.05) });
      } else if (!_isStreetModalSwap) {
        G.playTone(targetZone === 'street' ? 520 : 410, 0.10, 'sine', 0.05);
      }
      if (G.sfx && typeof G.sfx.syncEnvironment === 'function') setTimeout(() => G.sfx.syncEnvironment(), 320);

      setTimeout(() => {
        G.streetWorld.zone = targetZone;
        if (_isPovTarget) {
          const _tDef = getInteriorDef(targetZone);
          setActiveBuildingId(_tDef ? _tDef.id : String(targetZone).replace(/_pov$/, ''));
          G.roomGroup.visible = false;
          G.streetWorld.group.visible = false;
          G.sunLight.castShadow = false;
          G.renderer.shadowMap.autoUpdate = false;
          // v16.46: Keep #street-map-2d visible behind the blurred POV modal backdrop (like RS & Polsek!)
          if (typeof G.openStreetMap2D === 'function' && (!G.streetMap2DState || !G.streetMap2DState.open)) {
            try { G.openStreetMap2D(null); } catch (_smErr) {}
          }
          G.streetWorld.shopOpen = true;
          if (typeof G.openPovShop === 'function') G.openPovShop(String(targetZone).replace(/_pov$/, ''));
          if (pillEl) pillEl.classList.remove('show');
        } else if (targetZone === 'street') {
          disposeActive3DInterior();
          setActiveBuildingId(null);
          if (typeof G.closePovShop === 'function') G.closePovShop();
          G.streetWorld.shopOpen = false;
          G.roomGroup.visible = false;
          G.streetWorld.group.visible = false; // v13.0 Hybrid: render 2D multi-layer map instead of heavy 3D street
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
          setActiveBuildingId('kos_owner_room');
          if (typeof G.closePovShop === 'function') G.closePovShop();
          if (typeof G.vehicleState !== 'undefined' && G.vehicleState.riding) {
            dismountBeatDrag(true);
          }
          G.streetWorld.group.visible = false;
          if (typeof G.closeStreetMap2D === 'function') G.closeStreetMap2D();
          G.roomGroup.visible = true;
          if (typeof G.ensureTexturedStandardMaterials === 'function') {
            G.ensureTexturedStandardMaterials(G.roomGroup);
          }
          // Refresh WebGL binding state & rebuild PMREM on mobile when returning from heavy 2D street/shops
          // (prevents corrupted RGBE pink/green PBR surfaces after idle GPU memory reclaim on Adreno/Mali)
          if (G.renderer && G.renderer.state && typeof G.renderer.state.reset === 'function') {
            try { G.renderer.state.reset(); } catch (_) {}
          }
          if (G.renderer && typeof G.renderer.setRenderTarget === 'function') {
            try { G.renderer.setRenderTarget(null); } catch (_) {}
          }
          if (G.IS_MOBILE_PERF && typeof G.invalidateEnvMaps === 'function') {
            G.invalidateEnvMaps();
          }
          if (typeof G.applyLightingAtHour === 'function') {
            const curH = (G.lightingState && Number.isFinite(G.lightingState.currentHour)) ? G.lightingState.currentHour : 12.5;
            G.applyLightingAtHour(curH);
          }
          G.sunLight.castShadow = true;
          G.renderer.shadowMap.autoUpdate = false;
          G.renderer.shadowMap.needsUpdate = true;
          if (G._smartShadowState) G._smartShadowState.initialized = false;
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
          if (typeof G.stopBeatDragEngineAudio === 'function') G.stopBeatDragEngineAudio();
          if (typeof G.clearExhaustSmoke === 'function') G.clearExhaustSmoke();
          if (typeof G.updateCourierMissionHud === 'function') G.updateCourierMissionHud();
          G.showToast('Masuk kembali ke Kamar Kos 04');
        }
        syncStreetLighting(G.sampleLighting24h(G.lightingState.currentHour || 12));
        setTimeout(() => {
          if (fadeEl) fadeEl.classList.remove('active');
          G.streetWorld.transitioning = false;
        }, 120);
      }, 260);
    }

    function tickStreetWorld(dt) {
      if (G.streetWorld.zone !== 'street') return;
      if (typeof G.isStreetMap2DActive === 'function' && G.isStreetMap2DActive()) return;
      if (G.charCtrl && G.charCtrl.root && !(typeof G.vehicleState !== 'undefined' && G.vehicleState.riding)) {
        const targetGroundY = (G.charCtrl.pos.z <= -3.08 || G.charCtrl.pos.z >= 4.38) ? 0.12 : 0.01;
        G.charCtrl.pos.y = THREE.MathUtils.lerp(G.charCtrl.pos.y || 0, targetGroundY, Math.min(1, dt * 22));
        G.charCtrl.root.position.y = G.charCtrl.pos.y;
      }
      const nowSec = performance.now() * 0.001;
      if (G.streetWorld.shaderUniforms) {
        for (let i = 0; i < G.streetWorld.shaderUniforms.length; i++) {
          G.streetWorld.shaderUniforms[i].uTime.value = nowSec;
        }
      }
      G.streetWorld._tickFrame = (G.streetWorld._tickFrame || 0) + 1;
      const _px = (G.charCtrl && G.charCtrl.pos) ? G.charCtrl.pos.x : 0;
      const _pz = (G.charCtrl && G.charCtrl.pos) ? G.charCtrl.pos.z : 0;
      if (G.streetWorld.swaySachets && Math.abs(_px - 5.5) < 24.0) {
        for (let i = 0; i < G.streetWorld.swaySachets.length; i++) {
          const s = G.streetWorld.swaySachets[i];
          s.mesh.rotation.x = Math.sin(nowSec * 1.85 + s.phase) * 0.045;
        }
      }
      if (G.streetWorld.maduraKeeper && G.streetWorld.maduraKeeper.model) {
        const mk = G.streetWorld.maduraKeeper;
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
      if (G.streetWorld.bengkelKeeper && G.streetWorld.bengkelKeeper.model) {
        const bk = G.streetWorld.bengkelKeeper;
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
      if (G.streetWorld.kopdesKeeper && G.streetWorld.kopdesKeeper.model) {
        const kk = G.streetWorld.kopdesKeeper;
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
      for (let i = 0; i < G.streetWorld.vendors.length; i++) {
        const v = G.streetWorld.vendors[i];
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
        if (distPlayer < 3.0 || G.streetWorld.shopOpen) {
          if (v.glbMixer) {
            switchGlbAnim('idle');
            if (!G.streetWorld.group || G.streetWorld.group.visible) v.glbMixer.update(dt);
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
            if (!G.streetWorld.group || G.streetWorld.group.visible) v.glbMixer.update(dt);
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
          if (!G.streetWorld.group || G.streetWorld.group.visible) {
            if (distPlayer < 28.0) {
              v.glbMixer.update(dt);
            } else if (distPlayer < 46.0 && (G.streetWorld._tickFrame % 3 === 0)) {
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
        if (G.streetWorld._lastLm !== zoneName) {
          G.streetWorld._lastLm = zoneName;
          lmEl.textContent = zoneName;
        }
        if (G.streetWorld._lastCoord !== _coordTxt) {
          G.streetWorld._lastCoord = _coordTxt;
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
        saveMbgQuotaState({ day: G.sim.day, freeUsed: false });
      if (typeof window._v19SyncMbgUi === 'function' && G.streetWorld && G.streetWorld.shopOpen) window._v19SyncMbgUi();
        return true;
      }
      return !st.freeUsed;
    }
    function consumeMbgFreeQuota() {
      saveMbgQuotaState({ day: G.sim.day, freeUsed: true });
      if (typeof window._v19SyncMbgUi === 'function' && G.streetWorld && G.streetWorld.shopOpen) window._v19SyncMbgUi();
    }
    function resetMbgFreeQuota() {
      saveMbgQuotaState({ day: G.sim.day, freeUsed: false });
      if (typeof window._v19SyncMbgUi === 'function' && G.streetWorld && G.streetWorld.shopOpen) window._v19SyncMbgUi();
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
          { name: 'Bensin Eceran (+50%)', desc: 'Isi tangki BeAT Drag setengah penuh', price: 5000, onBuy: () => { if (typeof G.vehicleState !== 'undefined') { G.vehicleState.fuel = Math.min(100, G.vehicleState.fuel + 50); G.vehicleState.emptyWarned = false; if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState(); if (typeof updateBeatDragHud === 'function') updateBeatDragHud(); } G.showToast('Bensin eceran masuk! BBM +50%'); } },
          { name: 'Bensin Eceran Full (100%)', desc: 'Isi penuh tangki BeAT Drag', price: 10000, onBuy: () => { if (typeof G.vehicleState !== 'undefined') { G.vehicleState.fuel = 100; G.vehicleState.emptyWarned = false; if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState(); if (typeof updateBeatDragHud === 'function') updateBeatDragHud(); } G.showToast('Tangki BeAT Drag penuh 100%!'); } }
        ]
      },
      bengkel: {
        kicker: 'BENGKEL & BBM',
        title: 'Bengkel Jaya Motor',
        sub: 'Isi bensin & perawatan ringan BeAT Drag',
        items: [
          { name: 'Isi Bensin Setengah (+50%)', desc: 'Pertalite eceran bersih', price: 5000, onBuy: () => { if (typeof G.vehicleState !== 'undefined') { G.vehicleState.fuel = Math.min(100, G.vehicleState.fuel + 50); G.vehicleState.emptyWarned = false; if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState(); if (typeof updateBeatDragHud === 'function') updateBeatDragHud(); } G.showToast('Isi bensin di Bengkel Jaya! BBM +50%'); } },
          { name: 'Isi Bensin Full (100%)', desc: 'Tangki langsung penuh siap narik', price: 10000, onBuy: () => { if (typeof G.vehicleState !== 'undefined') { G.vehicleState.fuel = 100; G.vehicleState.emptyWarned = false; if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState(); if (typeof updateBeatDragHud === 'function') updateBeatDragHud(); } G.showToast('Tangki BeAT Drag penuh 100%!'); } },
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
