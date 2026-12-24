// ============================================================================
// Module: src/scenes/street/street-2d-assets-and-hud.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================
import { buildSm2dZonesFromWorld } from '../../config/world-zones.js';

import { _extractStatChip, _resolveStreetItemKey, buildShopHeaderSVG, buildShopItemBannerSVG } from '../../ui/shop-banners.js';

export function initStreet2DAssetsAndHud(G) {
  // Register hoisted shared functions on G
  G.openStreetShopModal = openStreetShopModal;
  G.isStreetMap2DActive = isStreetMap2DActive;
  G._getMap2DTodInfo = _getMap2DTodInfo;
  G._formatMap2DRp = _formatMap2DRp;
  G.updateStreetMap2DAvatar = updateStreetMap2DAvatar;
  G.setStreetMap2DMode = setStreetMap2DMode;
  G.syncStreetMap2DZoneUI = syncStreetMap2DZoneUI;
  G.transitionStreetMap2DZone = transitionStreetMap2DZone;
  G.syncStreetMap2DHud = syncStreetMap2DHud;
  G.completeStreetMap2DKosJekStep = completeStreetMap2DKosJekStep;
  G.goToKosJekTarget2D = goToKosJekTarget2D;
  G.syncKosJek2DOverlay = syncKosJek2DOverlay;

    const SHOP_CUTOUT_PHOTOS = {"bakso": {"uri": "./game-assets/images/img_a35f16001fb295.webp", "w": 280, "h": 211}, "mbg": {"uri": "./game-assets/images/img_76ba9b77ee819a.webp", "w": 280, "h": 164}, "gorengan": {"uri": "./game-assets/images/img_2fe6cfa413c3f7.webp", "w": 280, "h": 178}, "sembako": {"uri": "./game-assets/images/img_0fced800092b99.webp", "w": 280, "h": 223}, "minuman": {"uri": "./game-assets/images/img_40d068927a584a.webp", "w": 280, "h": 231}, "gas_galon": {"uri": "./game-assets/images/img_368f3dc5e5381b.webp", "w": 280, "h": 249}, "knalpot_cvt": {"uri": "./game-assets/images/img_6cc35b585dee0d.webp", "w": 280, "h": 128}, "oli_busi_jeriken": {"uri": "./game-assets/images/img_3374c7fa49209e.webp", "w": 280, "h": 263}};

    function _resolveShopCutoutPhoto(shopKey, itemName) {
      const s = String(shopKey || '').toLowerCase();
      const n = String(itemName || '').toLowerCase();

      // All 3 newly wired studio cutout slots (Gas/Galon, Oli/Busi/Jeriken prioritized before Knalpot/CVT so 'Oli Mesin' matches oli_busi_jeriken!)
      if (SHOP_CUTOUT_PHOTOS.gas_galon && (n.includes('gas') || n.includes('lpg') || n.includes('galon') || n.includes('air') || n.includes('dapur') || n.includes('token') || n.includes('kebutuhan'))) return SHOP_CUTOUT_PHOTOS.gas_galon;
      if (SHOP_CUTOUT_PHOTOS.oli_busi_jeriken && (n.includes('oli') || n.includes('busi') || n.includes('bensin') || n.includes('bbm') || n.includes('servis') || n.includes('aki') || n.includes('rem') || n.includes('angin') || n.includes('jeriken') || n.includes('injeksi') || n.includes('ban') || n.includes('pelumas'))) return SHOP_CUTOUT_PHOTOS.oli_busi_jeriken;
      if (SHOP_CUTOUT_PHOTOS.knalpot_cvt && (n.includes('knalpot') || n.includes('cvt') || n.includes('roller') || n.includes('kirian') || n.includes('bore') || n.includes('mesin') || n.includes('racing'))) return SHOP_CUTOUT_PHOTOS.knalpot_cvt;

      // Active 5 studio cutout photos
      if (n.includes('es teh') || n.includes('teh') || n.includes('kopi') || n.includes('minum')) return SHOP_CUTOUT_PHOTOS.minuman;
      if (n.includes('bakso') || n.includes('mie ayam')) return SHOP_CUTOUT_PHOTOS.bakso;
      if (n.includes('gorengan') || n.includes('tahu') || n.includes('tempe') || n.includes('pisang') || n.includes('bakwan') || n.includes('snack') || n.includes('bungkus gorengan')) return SHOP_CUTOUT_PHOTOS.gorengan;
      if (s === 'mbg' || n.includes('mbg') || n.includes('nasi') || n.includes('ayam') || n.includes('ikan')) return SHOP_CUTOUT_PHOTOS.mbg;
      if (n.includes('sembako') || n.includes('beras') || n.includes('minyak') || n.includes('telur') || n.includes('gula') || n.includes('susu') || n.includes('mi instan')) return SHOP_CUTOUT_PHOTOS.sembako;
      if (s === 'bakso') return SHOP_CUTOUT_PHOTOS.bakso;
      if (s === 'gorengan') return SHOP_CUTOUT_PHOTOS.gorengan;
      if (s === 'kopdes') return SHOP_CUTOUT_PHOTOS.sembako;
      return null;
    }

    function renderStreetShopModal() {
      const activeKey = G.streetWorld.activeShopKey || 'warung';
      const shop = G.STREET_SHOPS[activeKey] || G.STREET_SHOPS.warung;
      const modal = document.getElementById('modal-street-shop');
      if (modal) modal.setAttribute('data-shop', activeKey);

      const heroEl = document.getElementById('ss-hero-art');
      const kEl = document.getElementById('ss-kicker');
      const tEl = document.getElementById('ss-title');
      const sEl = document.getElementById('ss-subtitle');
      const mEl = document.getElementById('ss-money');
      const cEl = document.getElementById('ss-item-count');
      const hEl = document.getElementById('ss-wallet-hint');
      const listEl = document.getElementById('ss-list');

      if (heroEl) heroEl.innerHTML = buildShopHeaderSVG(activeKey);
      if (kEl) kEl.textContent = shop.kicker;
      if (tEl) tEl.textContent = shop.title;
      if (sEl) sEl.textContent = shop.sub;
      if (mEl) mEl.textContent = G.formatRp(G.sim.money);

      const mbgFreeAvail = (activeKey === 'mbg') ? G.getMbgFreeQuotaAvailable() : false;
      const wRight = cEl ? cEl.parentElement : null;
      if (wRight) {
        let qEl = document.getElementById('ss-mbg-quota');
        if (activeKey === 'mbg') {
          if (!qEl) {
            qEl = document.createElement('span');
            qEl.id = 'ss-mbg-quota';
            wRight.insertBefore(qEl, cEl);
          }
          qEl.className = 'ss-quota-chip' + (mbgFreeAvail ? '' : ' used');
          qEl.textContent = mbgFreeAvail ? 'Kuota Gratis: Tersedia (1/1)' : 'Kuota Gratis: Terpakai (0/1)';
        } else if (qEl) {
          qEl.remove();
        }
      }

      const hasTune = (activeKey === 'bengkel' && typeof G.BEAT_DRAG_TUNE_CATALOG !== 'undefined' && typeof G.getBeatDragPerfStats === 'function');
      const totalItems = shop.items.length + (hasTune ? G.BEAT_DRAG_TUNE_CATALOG.length : 0);
      if (cEl) cEl.textContent = `${totalItems} item`;
      if (hEl) {
        hEl.textContent = activeKey === 'bengkel'
          ? 'Servis cepat & upgrade performa BeAT Drag'
          : activeKey === 'warung'
          ? 'Belanja stok kos & bensin eceran 24 jam'
          : activeKey === 'kopdes'
          ? 'Harga grosir koperasi · Masuk kulkas, dapur & PLN'
          : activeKey === 'mbg'
          ? (mbgFreeAvail ? 'Jatah 1× makan bergizi GRATIS hari ini tersedia' : 'Kuota gratis hari ini sudah terpakai · Harga subsidi')
          : 'Langsung makan di tempat';
      }

      if (!listEl) return;
      listEl.innerHTML = '';

      // Primary grid for shop items
      const grid = document.createElement('div');
      grid.className = 'ss-grid';
      shop.items.forEach((it) => {
        const itemKey = _resolveStreetItemKey(activeKey, it.name);
        const statChip = _extractStatChip(it.desc, activeKey === 'bengkel' ? 'Servis' : (activeKey === 'kopdes' ? 'Grosir' : 'Langsung'));
        const isFreeNow = !!(activeKey === 'mbg' && it.supportsFreeQuota && mbgFreeAvail);
        const effectivePrice = isFreeNow ? 0 : it.price;
        const canAfford = isFreeNow || G.sim.money >= effectivePrice;
        const badgeText = isFreeNow ? 'GRATIS 1/1' : (it.badge || '');
        const badgeCls = isFreeNow ? 'ss-badge free' : 'ss-badge';

        const card = document.createElement('div');
        card.className = 'ss-item';
        const cutoutObj = _resolveShopCutoutPhoto(activeKey, it.name);
        const mediaHtml = (cutoutObj && cutoutObj.uri)
          ? `<img class="ss-cutout-img" src="${cutoutObj.uri}" alt="${it.name.replace(/"/g, '&quot;')}" loading="lazy" />`
          : buildShopItemBannerSVG(itemKey, activeKey);
        card.innerHTML = `
          <div class="ss-banner-wrap">
            ${mediaHtml}
            ${badgeText ? `<span class="${badgeCls}">${badgeText}</span>` : ''}
          </div>
          <div class="ss-item-body">
            <div class="ss-item-name">${it.name}</div>
            <div class="ss-item-desc">${it.desc}</div>
            <span class="ss-stat-chip">${statChip}</span>
            <div class="ss-item-foot">
              <span class="ss-price">${isFreeNow ? 'GRATIS' : G.formatRp(effectivePrice)}</span>
              <button type="button" class="ss-buy-btn" ${canAfford ? '' : 'disabled'}>${isFreeNow ? 'Ambil Gratis' : (canAfford ? 'Beli' : 'Kurang')}</button>
            </div>
          </div>`;
        card.querySelector('.ss-buy-btn').addEventListener('click', () => {
          const freeNow = !!(activeKey === 'mbg' && it.supportsFreeQuota && G.getMbgFreeQuotaAvailable());
          const charge = freeNow ? 0 : it.price;
          if (!freeNow && G.sim.money < charge) { G.showToast('Uang tidak cukup!'); return; }
          if (freeNow) {
            G.consumeMbgFreeQuota();
          } else {
            const rules = (typeof G.getPaymentRules === 'function') ? G.getPaymentRules(activeKey) : { allowed: ['cash', 'qris'] };
            const sPay = (typeof G.pay === 'function')
              ? G.pay(charge, { allowed: rules.allowed, preferred: rules.allowed[0], label: `${activeKey}: ${it.name}`, source: activeKey })
              : (G.sim.money >= charge ? ((G.sim.money -= charge), (G.sim.spentToday = (G.sim.spentToday || 0) + charge), { ok: true }) : { ok: false });
            if (!sPay.ok) { G.showToast(sPay.reason || 'Uang kurang!'); return; }
            if ((activeKey === 'kopdes' || activeKey === 'mbg') && typeof G.logPhoneTx === 'function') {
              G.logPhoneTx(`${activeKey === 'kopdes' ? 'Kopdes' : 'MBG'}: ${it.name}`, charge, 'out');
            }
          }
          it.onBuy(freeNow);
          if (activeKey === 'kopdes' || activeKey === 'mbg') {
            G.playTone(580, 0.08, 'triangle', 0.055);
            setTimeout(() => G.playTone(780, 0.11, 'sine', 0.055), 85);
          } else {
            G.playTone(660, 0.08, 'sine', 0.055);
          }
          G.updateSimHUD();
          renderStreetShopModal();
        });
        grid.appendChild(card);
      });
      listEl.appendChild(grid);

      // Stage 4: Tune-Up BeAT Drag section inside Bengkel Jaya modal
      if (hasTune) {
        const perf = G.getBeatDragPerfStats();
        const header = document.createElement('div');
        header.className = 'ss-section-label';
        header.innerHTML = `
          <span class="ss-section-title">Tune-Up Motor BeAT Drag</span>
          <span class="ss-section-stage">Stage ${perf.level}/4</span>
          <div class="ss-spec-row">
            <span class="ss-spec-pill">Top Speed: ${perf.normalKmh} km/j</span>
            <span class="ss-spec-pill">Boost: ${perf.boostKmh} km/j</span>
            <span class="ss-spec-pill">BBM: ${Math.round(perf.fuelDrainMult * 100)}%</span>
            <span class="ss-spec-pill">Grip: ${Math.round(perf.steerMult * 100)}%</span>
          </div>`;
        listEl.appendChild(header);

        const tuneGrid = document.createElement('div');
        tuneGrid.className = 'ss-grid ss-grid-tune';
        G.BEAT_DRAG_TUNE_CATALOG.forEach((tu) => {
          const owned = !!(G.vehicleState.tuneUps && G.vehicleState.tuneUps[tu.id]);
          const canAfford = G.sim.money >= tu.price;
          const card = document.createElement('div');
          card.className = 'ss-item' + (owned ? ' is-owned' : '');
          const tuCutout = _resolveShopCutoutPhoto('bengkel', (tu.name || '') + ' ' + (tu.id || ''));
          const tuMediaHtml = (tuCutout && tuCutout.uri)
            ? `<img class="ss-cutout-img" src="${tuCutout.uri}" alt="${String(tu.name || '').replace(/"/g, '&quot;')}" loading="lazy" />`
            : buildShopItemBannerSVG(tu.id, 'bengkel');
          card.innerHTML = `
            <div class="ss-banner-wrap">
              ${tuMediaHtml}
              <span class="ss-badge ${owned ? 'owned' : ''}">${owned ? 'Terpasang' : tu.badge}</span>
            </div>
            <div class="ss-item-body">
              <div class="ss-item-name">${tu.name}</div>
              <div class="ss-item-desc">${tu.desc}</div>
              <span class="ss-stat-chip">${owned ? 'Aktif di BeAT Drag' : tu.badge}</span>
              <div class="ss-item-foot">
                <span class="ss-price">${owned ? 'Selesai' : G.formatRp(tu.price)}</span>
                <button type="button" class="ss-buy-btn" ${owned || !canAfford ? 'disabled' : ''}>${owned ? 'Terpasang' : (canAfford ? 'Pasang' : 'Kurang')}</button>
              </div>
            </div>`;
          if (!owned) {
            card.querySelector('.ss-buy-btn').addEventListener('click', () => {
              if (G.sim.money < tu.price) { G.showToast('Saldo kurang untuk tune-up ini!'); return; }
              if (!G.vehicleState.tuneUps) G.vehicleState.tuneUps = {};
              const tPay = (typeof G.pay === 'function')
                ? G.pay(tu.price, { allowed: ['cash', 'qris'], preferred: 'qris', label: `Bengkel · ${tu.name}`, source: 'bengkel' })
                : (G.sim.money >= tu.price ? ((G.sim.money -= tu.price), (G.sim.spentToday = (G.sim.spentToday || 0) + tu.price), { ok: true }) : { ok: false });
              if (!tPay.ok) { G.showToast(tPay.reason || 'Saldo kurang!'); return; }
              G.vehicleState.tuneUps[tu.id] = true;
              if (typeof G.logPhoneTx === 'function') G.logPhoneTx(`Bengkel: ${tu.name}`, tu.price, 'out');
              G.saveBeatDragState();
              if (typeof G.updateBeatDragHud === 'function') G.updateBeatDragHud();
              G.playTone(580, 0.08, 'triangle', 0.055);
              setTimeout(() => G.playTone(780, 0.12, 'sine', 0.06), 90);
              const np = G.getBeatDragPerfStats();
              G.showToast(`${tu.name} terpasang · Top ${np.normalKmh} km/j`);
              G.updateSimHUD();
              renderStreetShopModal();
            });
          }
          tuneGrid.appendChild(card);
        });
        listEl.appendChild(tuneGrid);
      }
    }

    function openStreetShopModal(shopKey) {
      // v17.0: Unified Street Shop UI — route to POV Shop overlay
      if (shopKey && typeof G.switchWorldZone === 'function') {
        G.switchWorldZone(shopKey + '_pov');
        return;
      }
      if (typeof streetMap2DState !== 'undefined' && streetMap2DState.open && streetMap2DState.mode === 'bike') return;
      G.streetWorld.activeShopKey = shopKey || 'warung';
      G.streetWorld.shopOpen = true;
      G.sim.paused = true;
      G.resetJoystick();
      G.charCtrl.keys = {};
      renderStreetShopModal();
      const modal = document.getElementById('modal-street-shop');
      if (modal) modal.classList.add('open');
      G.playTone(540, 0.07, 'triangle', 0.05);
    }

    function closeStreetShopModal() {
      G.streetWorld.shopOpen = false;
      G.sim.paused = false;
      const modal = document.getElementById('modal-street-shop');
      if (modal) modal.classList.remove('open');
    }

    const _btnCloseSS = document.getElementById('btn-close-street-shop');
    if (_btnCloseSS) _btnCloseSS.addEventListener('click', closeStreetShopModal);
    const _modalSS = document.getElementById('modal-street-shop');
    if (_modalSS) _modalSS.addEventListener('click', (e) => { if (e.target === _modalSS) closeStreetShopModal(); });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && _modalSS && _modalSS.classList.contains('open')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeStreetShopModal();
      }
    });


    // =========================================================================
    // v13.1 HYBRID: PHOTO-REALISTIC LAYERED 2D STREET ENGINE (CANVAS 60 FPS)
    // =========================================================================
    const SM2D_RASTER_ASSETS = {"layer2":{"uri":"./game-assets/images/img_7f435db9c7f3d8.webp","w":1280,"h":168},"layer3":{"uri":"./game-assets/images/img_2a25aab11171dc.webp","w":1280,"h":549},"walk":[{"uri":"./game-assets/images/img_3049ed795dd878.webp","w":220,"h":248},{"uri":"./game-assets/images/img_93c1369546483d.webp","w":220,"h":248},{"uri":"./game-assets/images/img_08fd74a8184754.webp","w":220,"h":248},{"uri":"./game-assets/images/img_b518131094f98c.webp","w":220,"h":248},{"uri":"./game-assets/images/img_9f3a09e49f8873.webp","w":220,"h":248},{"uri":"./game-assets/images/img_e0206583dfd83a.webp","w":220,"h":248},{"uri":"./game-assets/images/img_f1c394593b9b95.webp","w":220,"h":248},{"uri":"./game-assets/images/img_9898481ce1aed4.webp","w":220,"h":248},{"uri":"./game-assets/images/img_bc9c1f3d6740cf.webp","w":220,"h":248},{"uri":"./game-assets/images/img_0e918d612f2fd2.webp","w":220,"h":248},{"uri":"./game-assets/images/img_adafae8d908d20.webp","w":220,"h":248},{"uri":"./game-assets/images/img_1ccc7dc0786793.webp","w":220,"h":248}],"sky":{"uri":"./game-assets/images/img_f2b246821de103.webp","w":1440,"h":617},"beatParked":{"uri":"./game-assets/images/img_72d85dccecb85b.webp","w":420,"h":243},"mpvCar":{"uri":"./game-assets/images/img_81eaafd3b250cc.webp","w":520,"h":216},"gerobakBakso":{"uri":"./game-assets/images/img_f29da1443332de.webp","w":420,"h":369},"udinIdle":"./game-assets/images/img_1305f214cb164f.webp","udinRiding":{"uri":"./game-assets/images/img_fbcde0c9a60785.webp","w":420,"h":344},"beatWheel":{"uri":"./game-assets/images/img_a364815a4ac29a.webp","w":256,"h":256},"beatBodyNoWheels":{"uri":"./game-assets/images/img_fe2e0e5abcfe47.webp","w":420,"h":243},"mpvWheel":{"uri":"./game-assets/images/img_9f7416ebb0258f.webp","w":256,"h":256},"mpvBodyNoWheels":{"uri":"./game-assets/images/img_f713ce5f5488c7.webp","w":520,"h":216},"udinSeated":{"uri":"./game-assets/images/img_c6f7da5f06ba68.webp","w":160,"h":282},"gerobakGorengan":{"uri":"./game-assets/images/img_de95ec00d0512f.webp","w":420,"h":384},"npcBakso":{"uri":"./game-assets/images/img_be91921a289b6e.webp","w":72,"h":240},"npcGorengan":{"uri":"./game-assets/images/img_d67ba29a1fc377.webp","w":79,"h":240},"npcBengkel":{"uri":"./game-assets/images/img_0a5edbb7530275.webp","w":76,"h":240},"npcWargaWalk":[{"uri":"./game-assets/images/img_89f8838a53daa7.webp","w":220,"h":248},{"uri":"./game-assets/images/img_42b09e62daed10.webp","w":220,"h":248},{"uri":"./game-assets/images/img_fa50797f344e35.webp","w":220,"h":248},{"uri":"./game-assets/images/img_cf05b8625c6682.webp","w":220,"h":248},{"uri":"./game-assets/images/img_65ebe5edef63aa.webp","w":220,"h":248},{"uri":"./game-assets/images/img_8d01f89e5cc07b.webp","w":220,"h":248},{"uri":"./game-assets/images/img_a3bdad12671be1.webp","w":220,"h":248},{"uri":"./game-assets/images/img_38eb18cefc650c.webp","w":220,"h":248},{"uri":"./game-assets/images/img_e4892d2d5496b3.webp","w":220,"h":248},{"uri":"./game-assets/images/img_b44df9254105ad.webp","w":220,"h":248},{"uri":"./game-assets/images/img_18a7def66a1b22.webp","w":220,"h":248},{"uri":"./game-assets/images/img_7435d6aaef34f4.webp","w":220,"h":248},{"uri":"./game-assets/images/img_4f9fc4b39dfee3.webp","w":220,"h":248},{"uri":"./game-assets/images/img_c451d8be5f4f60.webp","w":220,"h":248},{"uri":"./game-assets/images/img_82f593aba68a01.webp","w":220,"h":248},{"uri":"./game-assets/images/img_1256989332429e.webp","w":220,"h":248},{"uri":"./game-assets/images/img_883576779afc90.webp","w":220,"h":248},{"uri":"./game-assets/images/img_b54988a513c2aa.webp","w":220,"h":248}],"npcKaryawanWalk":[{"uri":"./game-assets/images/img_61af4ba27f9277.webp","w":220,"h":248},{"uri":"./game-assets/images/img_c783b54f0e37c4.webp","w":220,"h":248},{"uri":"./game-assets/images/img_5a09784a0fad9f.webp","w":220,"h":248},{"uri":"./game-assets/images/img_0e22684e788f52.webp","w":220,"h":248},{"uri":"./game-assets/images/img_b07fcdc93503df.webp","w":220,"h":248},{"uri":"./game-assets/images/img_2402079774f178.webp","w":220,"h":248},{"uri":"./game-assets/images/img_ceab5c15c64f7f.webp","w":220,"h":248},{"uri":"./game-assets/images/img_c9179d62a62329.webp","w":220,"h":248},{"uri":"./game-assets/images/img_6311fd9f072684.webp","w":220,"h":248},{"uri":"./game-assets/images/img_2ef020ddc31338.webp","w":220,"h":248},{"uri":"./game-assets/images/img_4610263173ef2e.webp","w":220,"h":248},{"uri":"./game-assets/images/img_fe6145ccb291fe.webp","w":220,"h":248},{"uri":"./game-assets/images/img_1754aef0e32c4f.webp","w":220,"h":248},{"uri":"./game-assets/images/img_b0ca60a3fb73c7.webp","w":220,"h":248},{"uri":"./game-assets/images/img_489d748014560e.webp","w":220,"h":248},{"uri":"./game-assets/images/img_6d161ecfef9168.webp","w":220,"h":248},{"uri":"./game-assets/images/img_32b597a7c055b1.webp","w":220,"h":248},{"uri":"./game-assets/images/img_54e73f5d412f3f.webp","w":220,"h":248}],"npcPemulungWalk":[{"uri":"./game-assets/images/img_0734ce674143ff.webp","w":248,"h":248},{"uri":"./game-assets/images/img_e5e643522ac1b1.webp","w":248,"h":248},{"uri":"./game-assets/images/img_d1b7d317c2f0f8.webp","w":248,"h":248},{"uri":"./game-assets/images/img_dab37c117425d4.webp","w":248,"h":248},{"uri":"./game-assets/images/img_8deee0ce73cd06.webp","w":248,"h":248},{"uri":"./game-assets/images/img_46b33a8345a335.webp","w":248,"h":248},{"uri":"./game-assets/images/img_ada103824f9f5c.webp","w":248,"h":248},{"uri":"./game-assets/images/img_9aedd96c006dd3.webp","w":248,"h":248},{"uri":"./game-assets/images/img_7bcb62b91136b0.webp","w":248,"h":248},{"uri":"./game-assets/images/img_34c0ba75a9c877.webp","w":248,"h":248},{"uri":"./game-assets/images/img_a7bd7e5ef67b28.webp","w":248,"h":248},{"uri":"./game-assets/images/img_9ade57baf7d92c.webp","w":248,"h":248},{"uri":"./game-assets/images/img_9a106935c1b295.webp","w":248,"h":248},{"uri":"./game-assets/images/img_43a5ab08bb8f1b.webp","w":248,"h":248},{"uri":"./game-assets/images/img_b1ec024364457e.webp","w":248,"h":248},{"uri":"./game-assets/images/img_a3a0399c9ad079.webp","w":248,"h":248},{"uri":"./game-assets/images/img_86a3e76a9daf02.webp","w":248,"h":248},{"uri":"./game-assets/images/img_4ae3d68d4aef4a.webp","w":248,"h":248}],"bldgKos":{"uri":"./game-assets/images/img_2b5aade5330d56.webp","w":660,"h":471},"bldgWarung":{"uri":"./game-assets/images/img_b6e0e82772e73d.webp","w":640,"h":421},"bldgKopdes":{"uri":"./game-assets/images/img_7e0db444a90b49.webp","w":660,"h":295},"bldgMbg":{"uri":"./game-assets/images/img_cb1d516e588064.webp","w":660,"h":294},"bldgBengkel":{"uri":"./game-assets/images/img_3dabf75a35a7ba.webp","w":640,"h":369},"midgroundZone0":{"uri":"./game-assets/images/img_89218acb1aec0b.webp","w":1280,"h":309},"midgroundZone1":{"uri":"./game-assets/images/img_784489820837fd.webp","w":1280,"h":365},"run":[{"uri":"./game-assets/images/img_b2ec8252afc0a3.webp","w":220,"h":248},{"uri":"./game-assets/images/img_9dc01e8a64dee8.webp","w":220,"h":248},{"uri":"./game-assets/images/img_5edd48393125d9.webp","w":220,"h":248},{"uri":"./game-assets/images/img_280578f270530c.webp","w":220,"h":248},{"uri":"./game-assets/images/img_1c98fe504f2652.webp","w":220,"h":248},{"uri":"./game-assets/images/img_37c0a88e810dec.webp","w":220,"h":248},{"uri":"./game-assets/images/img_5a2634564c1133.webp","w":220,"h":248},{"uri":"./game-assets/images/img_14d34db1c1feaf.webp","w":220,"h":248},{"uri":"./game-assets/images/img_2237f96be3dcd9.webp","w":220,"h":248},{"uri":"./game-assets/images/img_2542a1f7ae8449.webp","w":220,"h":248},{"uri":"./game-assets/images/img_350e124f5619ff.webp","w":220,"h":248},{"uri":"./game-assets/images/img_ddd631c6959ea6.webp","w":220,"h":248}],"npcWargaIdle":{"uri":"./game-assets/images/img_201962cc98d044.webp","w":220,"h":248},"udinSeatedTuck":{"uri":"./game-assets/images/img_ae69c54cabd022.webp","w":159,"h":282},"npcKaryawanIdle":{"uri":"./game-assets/images/img_40be46a0b9dc12.webp","w":220,"h":248},"npcPemulungIdle":{"uri":"./game-assets/images/img_db5e83c673c3bb.webp","w":248,"h":248}}; G.SM2D_RASTER_ASSETS = SM2D_RASTER_ASSETS;const sm2dImages = {
      sky: null,
      midgroundZone0: null,
      midgroundZone1: null,
      bldgKos: null,
      bldgWarung: null,
      bldgKopdes: null,
      bldgMbg: null,
      bldgBengkel: null,
      layer2: null,
      layer3: null,
      beatParked: null,
      mpvCar: null,
      gerobakBakso: null,
      gerobakGorengan: null,
      udinIdle: null,
      udinRiding: null,
      beatWheel: null,
      beatBodyNoWheels: null,
      mpvWheel: null,
      mpvBodyNoWheels: null,
      udinSeated: null,
      udinSeatedTuck: null,
      npcBakso: null,
      npcGorengan: null,
      npcBengkel: null,
      npcWargaIdle: null,
      npcWargaWalk: [],
      npcKaryawanIdle: null,
      npcKaryawanWalk: [],
      npcPemulungIdle: null,
      npcPemulungWalk: [],
      walk: [],
      ready: false
    }; G.sm2dImages = sm2dImages;

    (function preloadSm2dAssets() {
      const loadOne = (obj) => new Promise((resolve) => {
        const srcUri = (typeof obj === 'string') ? obj : (obj && obj.uri);
        if (!srcUri) { resolve(null); return; }
        const cached = window.KosAssets && window.KosAssets.getCachedImage && window.KosAssets.getCachedImage(srcUri);
        if (cached) { resolve(cached); return; }
        if (window.KosAssets && typeof window.KosAssets.loadImage === 'function') {
          window.KosAssets.loadImage(srcUri, { decode: true, cache: true }).then(resolve, () => resolve(null));
          return;
        }
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = srcUri;
      });
      Promise.all([
        loadOne(SM2D_RASTER_ASSETS.sky),
        loadOne(SM2D_RASTER_ASSETS.midgroundZone0),
        loadOne(SM2D_RASTER_ASSETS.midgroundZone1),
        loadOne(SM2D_RASTER_ASSETS.bldgKos),
        loadOne(SM2D_RASTER_ASSETS.bldgWarung),
        loadOne(SM2D_RASTER_ASSETS.bldgKopdes),
        loadOne(SM2D_RASTER_ASSETS.bldgMbg),
        loadOne(SM2D_RASTER_ASSETS.bldgBengkel),
        loadOne(SM2D_RASTER_ASSETS.layer2),
        loadOne(SM2D_RASTER_ASSETS.layer3),
        loadOne(SM2D_RASTER_ASSETS.beatParked),
        loadOne(SM2D_RASTER_ASSETS.mpvCar),
        loadOne(SM2D_RASTER_ASSETS.gerobakBakso),
        loadOne(SM2D_RASTER_ASSETS.gerobakGorengan),
        loadOne(SM2D_RASTER_ASSETS.udinIdle),
        loadOne(SM2D_RASTER_ASSETS.udinRiding),
        loadOne(SM2D_RASTER_ASSETS.beatWheel),
        loadOne(SM2D_RASTER_ASSETS.beatBodyNoWheels),
        loadOne(SM2D_RASTER_ASSETS.mpvWheel),
        loadOne(SM2D_RASTER_ASSETS.mpvBodyNoWheels),
        loadOne(SM2D_RASTER_ASSETS.udinSeated),
        loadOne(SM2D_RASTER_ASSETS.npcBakso),
        loadOne(SM2D_RASTER_ASSETS.npcGorengan),
        loadOne(SM2D_RASTER_ASSETS.npcBengkel),
        ...SM2D_RASTER_ASSETS.npcWargaWalk.map((f) => loadOne(f)),
        ...SM2D_RASTER_ASSETS.npcKaryawanWalk.map((f) => loadOne(f)),
        ...SM2D_RASTER_ASSETS.npcPemulungWalk.map((f) => loadOne(f)),
        ...SM2D_RASTER_ASSETS.walk.map((f) => loadOne(f)),
        ...(SM2D_RASTER_ASSETS.run || []).map((f) => loadOne(f))
      ]).then((res) => {
        sm2dImages.sky = res[0];
        sm2dImages.midgroundZone0 = res[1];
        sm2dImages.midgroundZone1 = res[2];
        sm2dImages.bldgKos = res[3];
        sm2dImages.bldgWarung = res[4];
        sm2dImages.bldgKopdes = res[5];
        sm2dImages.bldgMbg = res[6];
        sm2dImages.bldgBengkel = res[7];
        sm2dImages.layer2 = res[8];
        sm2dImages.layer3 = res[9];
        sm2dImages.beatParked = res[10];
        sm2dImages.mpvCar = res[11];
        sm2dImages.gerobakBakso = res[12];
        sm2dImages.gerobakGorengan = res[13];
        sm2dImages.udinIdle = res[14];
        sm2dImages.udinRiding = res[15];
        sm2dImages.beatWheel = res[16];
        sm2dImages.beatBodyNoWheels = res[17];
        sm2dImages.mpvWheel = res[18];
        sm2dImages.mpvBodyNoWheels = res[19];
        sm2dImages.udinSeated = res[20];
        if (SM2D_RASTER_ASSETS.udinSeatedTuck) loadOne(SM2D_RASTER_ASSETS.udinSeatedTuck).then((im) => { sm2dImages._udinOrigTuck = im; if (window.V189_SELECTED_CHAR !== 'sawit_man' && window.V189_SELECTED_CHAR !== 'legenda_owi') sm2dImages.udinSeatedTuck = im; });
        sm2dImages.npcBakso = res[21];
        sm2dImages.npcGorengan = res[22];
        sm2dImages.npcBengkel = res[23];
        let _idx = 24;
        const _nWarga = SM2D_RASTER_ASSETS.npcWargaWalk.length;
        const _nKaryawan = SM2D_RASTER_ASSETS.npcKaryawanWalk.length;
        const _nPemulung = SM2D_RASTER_ASSETS.npcPemulungWalk.length;
        sm2dImages.npcWargaWalk = res.slice(_idx, _idx + _nWarga); _idx += _nWarga;
        if (SM2D_RASTER_ASSETS.npcWargaIdle) loadOne(SM2D_RASTER_ASSETS.npcWargaIdle).then((im) => { sm2dImages.npcWargaIdle = im; });
        sm2dImages.npcKaryawanWalk = res.slice(_idx, _idx + _nKaryawan); _idx += _nKaryawan;
        if (SM2D_RASTER_ASSETS.npcKaryawanIdle) loadOne(SM2D_RASTER_ASSETS.npcKaryawanIdle).then((im) => { sm2dImages.npcKaryawanIdle = im; });
        sm2dImages.npcPemulungWalk = res.slice(_idx, _idx + _nPemulung); _idx += _nPemulung;
        if (SM2D_RASTER_ASSETS.npcPemulungIdle) loadOne(SM2D_RASTER_ASSETS.npcPemulungIdle).then((im) => { sm2dImages.npcPemulungIdle = im; });
        const _rLen = (SM2D_RASTER_ASSETS.run || []).length;
        const _wLen = SM2D_RASTER_ASSETS.walk.length;
        sm2dImages.run = _rLen ? res.slice(res.length - _rLen) : [];
        sm2dImages.walk = res.slice(res.length - _rLen - _wLen, res.length - _rLen);
        sm2dImages._udinOrig = {
          udinIdle: sm2dImages.udinIdle,
          walk: sm2dImages.walk,
          run: sm2dImages.run,
          udinSeated: sm2dImages.udinSeated,
          udinSeatedTuck: sm2dImages._udinOrigTuck || sm2dImages.udinSeatedTuck
        };
        sm2dImages.ready = true;
        if (typeof window._applySm2dCharacterSprites === 'function') {
          window._applySm2dCharacterSprites(window.V189_SELECTED_CHAR || 'bang_udin');
        }
      });

      const V189_SAWIT_2D_ASSETS = {"idle": "./game-assets/images/img_d6a9e8f696c63a.webp", "walk": ["./game-assets/images/img_1e09ae6e3695c1.webp", "./game-assets/images/img_afb4cecb6d32d8.webp", "./game-assets/images/img_d56dbb94153c84.webp", "./game-assets/images/img_7150e0bb70d8a8.webp", "./game-assets/images/img_c678ff6da20348.webp", "./game-assets/images/img_d9af9c6f08d902.webp", "./game-assets/images/img_c55a52e77036bd.webp", "./game-assets/images/img_4033ada2e74a7a.webp", "./game-assets/images/img_18853662a7aca6.webp", "./game-assets/images/img_96e29eede485c8.webp", "./game-assets/images/img_b9f19556db03ad.webp", "./game-assets/images/img_c65642812236ce.webp"], "seated": "./game-assets/images/img_9317c301a6b290.webp"};
      const _loadSawitImg = (uri) => {
        const cached = window.KosAssets && window.KosAssets.getCachedImage && window.KosAssets.getCachedImage(uri);
        if (cached) return Promise.resolve(cached);
        if (window.KosAssets && typeof window.KosAssets.loadImage === 'function') {
          return window.KosAssets.loadImage(uri, { decode: true, cache: true }).catch(() => null);
        }
        return new Promise((resolve) => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = () => resolve(null);
          im.src = uri;
        });
      };
      Promise.all([
        _loadSawitImg(V189_SAWIT_2D_ASSETS.idle),
        _loadSawitImg(V189_SAWIT_2D_ASSETS.seated),
        ...V189_SAWIT_2D_ASSETS.walk.map(_loadSawitImg)
      ]).then((res) => {
        sm2dImages._sawitSprites = {
          idle: res[0],
          seated: res[1],
          walk: res.slice(2).filter(Boolean)
        };
        if (typeof window._applySm2dCharacterSprites === 'function') {
          window._applySm2dCharacterSprites(window.V189_SELECTED_CHAR || 'bang_udin');
        }
      });
      const V202_OWI_2D_ASSETS = {"idle": "./game-assets/images/img_14c524022b8bbe.webp", "walk": ["./game-assets/images/img_908c146e56273e.webp", "./game-assets/images/img_5c806277d5e97b.webp", "./game-assets/images/img_244e0f80e2c1a0.webp", "./game-assets/images/img_d9203abe43846f.webp", "./game-assets/images/img_f77b5ee5b88083.webp", "./game-assets/images/img_37892b9531cbc8.webp", "./game-assets/images/img_66198dd4bd458b.webp", "./game-assets/images/img_39eed92f6fadce.webp", "./game-assets/images/img_5a925950025942.webp", "./game-assets/images/img_6199c0c0f45072.webp", "./game-assets/images/img_58886a6861e4e9.webp", "./game-assets/images/img_8cc1c8df093da0.webp"], "seated": "./game-assets/images/img_6732d7d3a0981c.webp"};
      Promise.all([
        _loadSawitImg(V202_OWI_2D_ASSETS.idle),
        _loadSawitImg(V202_OWI_2D_ASSETS.seated),
        ...V202_OWI_2D_ASSETS.walk.map(_loadSawitImg)
      ]).then((res) => {
        sm2dImages._owiSprites = {
          idle: res[0],
          seated: res[1],
          walk: res.slice(2).filter(Boolean)
        };
        if (typeof window._applySm2dCharacterSprites === 'function') {
          window._applySm2dCharacterSprites(window.V189_SELECTED_CHAR || 'bang_udin');
        }
      });
    })();

    window._applySm2dCharacterSprites = function(charId) {
      const isSawit = (charId === 'sawit_man');
      const isOwi = (charId === 'legenda_owi');
      if (isOwi && sm2dImages._owiSprites && sm2dImages._owiSprites.idle) {
        const ow = sm2dImages._owiSprites;
        sm2dImages.udinIdle = ow.idle;
        if (ow.walk && ow.walk.length) {
          sm2dImages.walk = ow.walk;
          sm2dImages.run = ow.walk;
        }
        if (ow.seated) {
          sm2dImages.udinSeated = ow.seated;
          sm2dImages.udinSeatedTuck = ow.seated;
        }
        if (typeof G.brawlState !== 'undefined' && G.brawlState && G.brawlState.imgs) {
          if (!G.brawlState.imgs._udinOrigHeroIdle && G.brawlState.imgs.heroIdle) {
            G.brawlState.imgs._udinOrigHeroIdle = G.brawlState.imgs.heroIdle;
            G.brawlState.imgs._udinOrigHeroWalk = G.brawlState.imgs.heroWalkOutdoor;
          }
          G.brawlState.imgs.heroIdle = ow.idle;
          if (ow.walk && ow.walk.length) G.brawlState.imgs.heroWalkOutdoor = ow.walk;
          if (G.brawlState.imgs._owiRightHook && G.brawlState.imgs._owiRightHook.length) {
            G.brawlState.imgs.rightHook = G.brawlState.imgs._owiRightHook;
            if (typeof G.STREET_BRAWL_ASSETS !== 'undefined' && G.STREET_BRAWL_ASSETS._owiRightHook) {
              G.STREET_BRAWL_ASSETS.rightHook = G.STREET_BRAWL_ASSETS._owiRightHook;
              G.STREET_BRAWL_ASSETS.rightHookMeta = { impactIdx: 7, dur: 0.92, cd: 0.96, scale: 1.025 };
            }
          }
          if (G.brawlState.imgs._owiMmaKick && G.brawlState.imgs._owiMmaKick.length) {
            G.brawlState.imgs.mmaKick = G.brawlState.imgs._owiMmaKick;
            if (typeof G.STREET_BRAWL_ASSETS !== 'undefined' && G.STREET_BRAWL_ASSETS._owiMmaKick) {
              G.STREET_BRAWL_ASSETS.mmaKick = G.STREET_BRAWL_ASSETS._owiMmaKick;
              G.STREET_BRAWL_ASSETS.mmaKickMeta = { impactIdx: 6, dur: 0.96, cd: 1.00, scale: 1.025 };
            }
          }
        }
      } else if (isSawit && sm2dImages._sawitSprites && sm2dImages._sawitSprites.idle) {
        const sw = sm2dImages._sawitSprites;
        sm2dImages.udinIdle = sw.idle;
        if (sw.walk && sw.walk.length) {
          sm2dImages.walk = sw.walk;
          sm2dImages.run = sw.walk;
        }
        if (sw.seated) {
          sm2dImages.udinSeated = sw.seated;
          sm2dImages.udinSeatedTuck = sw.seated;
        }
        if (typeof G.brawlState !== 'undefined' && G.brawlState && G.brawlState.imgs) {
          if (!G.brawlState.imgs._udinOrigHeroIdle && G.brawlState.imgs.heroIdle) {
            G.brawlState.imgs._udinOrigHeroIdle = G.brawlState.imgs.heroIdle;
            G.brawlState.imgs._udinOrigHeroWalk = G.brawlState.imgs.heroWalkOutdoor;
          }
          G.brawlState.imgs.heroIdle = sw.idle;
          if (sw.walk && sw.walk.length) G.brawlState.imgs.heroWalkOutdoor = sw.walk;
          if (G.brawlState.imgs._sawitRightHook && G.brawlState.imgs._sawitRightHook.length) {
            G.brawlState.imgs.rightHook = G.brawlState.imgs._sawitRightHook;
            if (typeof G.STREET_BRAWL_ASSETS !== 'undefined' && G.STREET_BRAWL_ASSETS._sawitRightHook) {
              G.STREET_BRAWL_ASSETS.rightHook = G.STREET_BRAWL_ASSETS._sawitRightHook;
              G.STREET_BRAWL_ASSETS.rightHookMeta = { impactIdx: 7, dur: 0.92, cd: 0.96, scale: 1.025 };
            }
          }
          if (G.brawlState.imgs._sawitMmaKick && G.brawlState.imgs._sawitMmaKick.length) {
            G.brawlState.imgs.mmaKick = G.brawlState.imgs._sawitMmaKick;
            if (typeof G.STREET_BRAWL_ASSETS !== 'undefined' && G.STREET_BRAWL_ASSETS._sawitMmaKick) {
              G.STREET_BRAWL_ASSETS.mmaKick = G.STREET_BRAWL_ASSETS._sawitMmaKick;
              G.STREET_BRAWL_ASSETS.mmaKickMeta = { impactIdx: 6, dur: 0.96, cd: 1.00, scale: 1.025 };
            }
          }
        }
      } else if (!isSawit && !isOwi && sm2dImages._udinOrig) {
        const uo = sm2dImages._udinOrig;
        sm2dImages.udinIdle = uo.udinIdle;
        sm2dImages.walk = uo.walk;
        sm2dImages.run = uo.run;
        sm2dImages.udinSeated = uo.udinSeated;
        sm2dImages.udinSeatedTuck = sm2dImages._udinOrigTuck || uo.udinSeatedTuck;
        if (typeof G.brawlState !== 'undefined' && G.brawlState && G.brawlState.imgs && G.brawlState.imgs._udinOrigHeroIdle) {
          G.brawlState.imgs.heroIdle = G.brawlState.imgs._udinOrigHeroIdle;
          G.brawlState.imgs.heroWalkOutdoor = G.brawlState.imgs._udinOrigHeroWalk;
          if (G.brawlState.imgs._udinOrigRightHook) G.brawlState.imgs.rightHook = G.brawlState.imgs._udinOrigRightHook;
          if (G.brawlState.imgs._udinOrigMmaKick) G.brawlState.imgs.mmaKick = G.brawlState.imgs._udinOrigMmaKick;
          if (typeof G.STREET_BRAWL_ASSETS !== 'undefined') {
            if (G.STREET_BRAWL_ASSETS._udinOrigRightHook) G.STREET_BRAWL_ASSETS.rightHook = G.STREET_BRAWL_ASSETS._udinOrigRightHook;
            if (G.STREET_BRAWL_ASSETS._udinOrigMmaKick) G.STREET_BRAWL_ASSETS.mmaKick = G.STREET_BRAWL_ASSETS._udinOrigMmaKick;
            if (G.STREET_BRAWL_ASSETS._udinOrigRightHookMeta) G.STREET_BRAWL_ASSETS.rightHookMeta = G.STREET_BRAWL_ASSETS._udinOrigRightHookMeta;
            if (G.STREET_BRAWL_ASSETS._udinOrigMmaKickMeta) G.STREET_BRAWL_ASSETS.mmaKickMeta = G.STREET_BRAWL_ASSETS._udinOrigMmaKickMeta;
          }
        }
      }
      if (G.streetCombat && typeof G.streetCombat.preloadHeroAttacks === 'function' && streetMap2DState && streetMap2DState.open) {
        G.streetCombat.preloadHeroAttacks();
        G.streetCombat.syncHud();
      }
    };

    // v13.7/v13.8 Exact measured axle coordinates & modular seated rider offsets (OUTSIDE IIFE scope!)
    const SM2D_MODULAR_VEHICLES = {
      beat: {
        w: 420, h: 243,
        rear:  { cx: 75.5,  cy: 186.0, r: 56.5 },
        front: { cx: 361.5, cy: 186.0, r: 56.5 },
        rider: { rx: 118, ry: -106, rw: 166.8, rh: 294 },
        riderTuck: { rx: 118, ry: -98, rw: 161.3, rh: 286 }
      },
      mpv: {
        w: 520, h: 216,
        rear:  { cx: 102.0, cy: 173.0, r: 42.5 },
        front: { cx: 444.0, cy: 172.5, r: 42.5 }
      }
    }; G.SM2D_MODULAR_VEHICLES = SM2D_MODULAR_VEHICLES;

    // World horizontal coordinate space (px at base strip height ~430px per panel)
    // Layer 1A spans x: 0..1280  (Kos Melati left ~275, Warung Terpal Biru center ~755)
    // Layer 1B spans x: 1280..2560 (Kopdes Merah Putih ~1485, Dapur MBG ~1925, Bengkel Jaya ~2365)
    const SM2D_PANEL_W = 1280; G.SM2D_PANEL_W = SM2D_PANEL_W;
    // v13.11 / v14.0 Architectural Scale Calibration: Kos green gate / doorway in Layer 1A = 108px = 2.0m
    const SM2D_PX_PER_METER = 54.0;
    const SM2D_WORLD_W = 1280; // per-zone logical width (full-framed diorama, camX locked at 0!)

    const SM2D_ZONES = buildSm2dZonesFromWorld();
    G.SM2D_ZONES = SM2D_ZONES;

    // v15.6 Modular #00FF00 Chroma-Key Photorealistic Buildings (strictly grounded on sidewalkLineY)
    const SM2D_MODULAR_BUILDINGS = [
      // Zone 0 — Kos & Warung
      { key: 'bldgKos',     zone: 0, xNorm: 0.215, widthPx: 382, baseOffsetY: 3, hotspotId: 'kos' },
      { key: 'bldgWarung',  zone: 0, xNorm: 0.625, widthPx: 344, baseOffsetY: 3, hotspotId: 'warung' },
      // Zone 1 — Niaga & Bengkel
      { key: 'bldgKopdes',  zone: 1, xNorm: 0.195, widthPx: 378, baseOffsetY: 3, hotspotId: 'kopdes' },
      { key: 'bldgMbg',     zone: 1, xNorm: 0.505, widthPx: 376, baseOffsetY: 3, hotspotId: 'mbg' },
      { key: 'bldgBengkel', zone: 1, xNorm: 0.815, widthPx: 356, baseOffsetY: 3, hotspotId: 'bengkel' }
    ]; G.SM2D_MODULAR_BUILDINGS = SM2D_MODULAR_BUILDINGS;

    // Normalized X (0.0..1.0) aligned precisely to each modular building & street cart
    const STREET_MAP_2D_LANDMARKS = {
      // Zone 0 — Kos Melati 04, Gerobak Bakso, Warung Madura 24 Jam, Gerobak Gorengan (v16.33 unified diorama)
      kos:      { id: 'kos',      zone: 0, xNorm: 0.195, worldX: Math.round(0.195 * 1280), label: 'Kos Melati 04',      pinYOffset: 278, action: 'room' },
      bakso:    { id: 'bakso',    zone: 0, xNorm: 0.420, worldX: Math.round(0.420 * 1280), label: 'Bakso Mas Joko',     pinYOffset: 114, shopKey: 'bakso' },
      warung:   { id: 'warung',   zone: 0, xNorm: 0.660, worldX: Math.round(0.660 * 1280), label: 'Warung Madura',      pinYOffset: 234, shopKey: 'warung' },
      gorengan: { id: 'gorengan', zone: 0, xNorm: 0.895, worldX: Math.round(0.895 * 1280), label: 'Gorengan',           pinYOffset: 132, shopKey: 'gorengan' },
      // Zone 1 — Kopdes Merah Putih, Dapur Sentra MBG, Bengkel Jaya (v16.33 unified diorama)
      kopdes:   { id: 'kopdes',   zone: 1, xNorm: 0.185, worldX: Math.round(0.185 * 1280), label: 'Kopdes Merah Putih', pinYOffset: 256, shopKey: 'kopdes' },
      mbg:      { id: 'mbg',      zone: 1, xNorm: 0.500, worldX: Math.round(0.500 * 1280), label: 'Dapur Sentra MBG',   pinYOffset: 266, shopKey: 'mbg' },
      bengkel:  { id: 'bengkel',  zone: 1, xNorm: 0.835, worldX: Math.round(0.835 * 1280), label: 'Bengkel Jaya',       pinYOffset: 234, shopKey: 'bengkel' },
      // Zone 2 — Jalan Raya Melati: Klinik & RS Melati, Polsek Melati, Showroom Jaya
      rs_melati:{ id: 'rs_melati',zone: 2, xNorm: 0.175, worldX: Math.round(0.175 * 1280), label: 'Klinik & RS Melati', pinYOffset: 242, action: 'rs_melati' },
      polsek:   { id: 'polsek',   zone: 2, xNorm: 0.495, worldX: Math.round(0.495 * 1280), label: 'Polsek Melati',      pinYOffset: 252, action: 'polsek' },
      showroom: { id: 'showroom', zone: 2, xNorm: 0.840, worldX: Math.round(0.840 * 1280), label: 'Showroom Jaya',      pinYOffset: 234, action: 'showroom' },
      // Zone 3 (Layar: Zona 4/4) — Pasar Melati, Minimarket 24 Jam (+ATM), Bank Melati, Pangkalan Angkot
      pasar:            { id: 'pasar',            zone: 3, xNorm: 0.165, worldX: Math.round(0.165 * 1280), label: 'Pasar Melati',      pinYOffset: 246, action: 'pasar' },
      minimarket:       { id: 'minimarket',       zone: 3, xNorm: 0.395, worldX: Math.round(0.395 * 1280), label: 'Minimarket 24 Jam', pinYOffset: 234, action: 'minimarket' },
      bank:             { id: 'bank',             zone: 3, xNorm: 0.635, worldX: Math.round(0.635 * 1280), label: 'Bank Melati',       pinYOffset: 268, action: 'bank' },
      pangkalan_angkot: { id: 'pangkalan_angkot', zone: 3, xNorm: 0.875, worldX: Math.round(0.875 * 1280), label: 'Pangkalan Angkot',  pinYOffset: 196, action: 'pangkalan_angkot' },
      // Zone 4 (Layar: Zona 5/5) — SPBU Melati & Arena Balap Drag Resmi
      spbu:             { id: 'spbu',             zone: 4, xNorm: 0.255, worldX: Math.round(0.255 * 1280), label: 'SPBU Melati',       pinYOffset: 258, action: 'spbu' },
      drag_paddock:     { id: 'drag_paddock',     zone: 4, xNorm: 0.745, worldX: Math.round(0.745 * 1280), label: 'Arena Drag 402M',   pinYOffset: 268, action: 'drag_paddock' }
    }; G.STREET_MAP_2D_LANDMARKS = STREET_MAP_2D_LANDMARKS;

    const streetMap2DState = {
      enabled: true,
      open: false,
      currentZone: 0,       // 0 = Kos & Warung | 1 = Niaga & Bengkel
      zoneTransitioning: false,
      mode: 'walk',         // 'walk' | 'bike'
      worldX: 300,          // logical X in [0 .. 1280] inside currentZone
      targetX: 300,
      camX: 0,              // locked strictly at 0 in v14.0 full-framed diorama mode
      facing: 1,            // 1 = right, -1 = left
      moving: false,
      pendingLandmarkId: null,
      vehicleZone: 0,       // remembers where parked BeAT Drag was dismounted!
      vehicleWorldX: 370,   // right near Kos Melati green iron gate initially
      walkPhase: 0,
      walkFrameTimer: 0,    // 7 FPS accumulator (~0.143s per frame, matched to 92 px/s walk)
      walkFrameIdx: 0,      // discrete index into 8-frame loop
      walkFps: 7,
      velX: 0,
      exhaustTimer: 0,
      stepSfxTimer: 0,
      hudAccum: 0,
      lastTod: '',
      steamTime: 0,
      wheelAngle: 0,
      cars: [
        { zone: 0, lane: 'far',  kind: 'drag_vario',    variant: 'silver', x: 160,  dir: 1,  speed: 245, wheelAngle: 0, cooldown: 0 },
        { zone: 0, lane: 'near', kind: 'brio',          variant: 'white',  x: 1020, dir: -1, speed: 215, wheelAngle: 0, cooldown: 0 },
        { zone: 0, lane: 'far',  kind: 'drag_satria',   variant: 'dark',   x: -210, dir: 1,  speed: 270, wheelAngle: 0, cooldown: 1.2 },
        { zone: 1, lane: 'far',  kind: 'bmw_m4',        variant: 'silver', x: 240,  dir: 1,  speed: 265, wheelAngle: 0, cooldown: 0 },
        { zone: 1, lane: 'near', kind: 'drag_beat',     variant: 'white',  x: 960,  dir: -1, speed: 240, wheelAngle: 0, cooldown: 0 },
        { zone: 2, lane: 'far',  kind: 'porsche_911',   variant: 'dark',   x: 340,  dir: 1,  speed: 275, wheelAngle: 0, cooldown: 0 },
        { zone: 2, lane: 'near', kind: 'drag_mxking',   variant: 'silver', x: 880,  dir: -1, speed: 265, wheelAngle: 0, cooldown: 0 },
        { zone: 3, lane: 'far',  kind: 'angkot',        variant: 'white',  x: 240,  dir: 1,  speed: 190, wheelAngle: 0, cooldown: 0 },
        { zone: 3, lane: 'near', kind: 'pikap',         variant: 'silver', x: 640,  dir: -1, speed: 195, wheelAngle: 0, cooldown: 0 },
        { zone: 3, lane: 'far',  kind: 'mpv',           variant: 'dark',   x: 960,  dir: 1,  speed: 205, wheelAngle: 0, cooldown: 0 },
        { zone: 4, lane: 'far',  kind: 'lambo_huracan', variant: 'silver', x: 180,  dir: 1,  speed: 315, wheelAngle: 0, cooldown: 0 },
        { zone: 4, lane: 'near', kind: 'drag_ninjarr',  variant: 'white',  x: 740,  dir: -1, speed: 295, wheelAngle: 0, cooldown: 0 },
        { zone: 4, lane: 'far',  kind: 'bmw_m4',        variant: 'dark',   x: 1080, dir: 1,  speed: 305, wheelAngle: 0, cooldown: 0 }
      ],
      // v14.5 Living Pedestrian NPC (8-frame Warga Lokal strolling both zones)
      warga: {
        x: 890,
        dir: -1,
        speed: 64,
        frameTimer: 0,
        frameIdx: 0,
        pauseTimer: 0
      },
      // v14.8 -> v20.6 Additional Photorealistic Strolling Pedestrians (all 5 active zones!)
      extraPeds: [
        { key: 'npcKaryawanWalk', idleKey: 'npcKaryawanIdle', zone: 0, x: 960,  dir: -1, speed: 78, fps: 17.5, hBase: 95, shW: 15.0, pauseIdx: 0, frameTimer: 0, frameIdx: 1, pauseTimer: 0 },
        { key: 'npcPemulungWalk', idleKey: 'npcPemulungIdle', zone: 1, x: 380,  dir: 1,  speed: 62, fps: 16.5, hBase: 93, shW: 15.5, pauseIdx: 0, frameTimer: 0, frameIdx: 0, pauseTimer: 0 },
        { key: 'npcKaryawanWalk', idleKey: 'npcKaryawanIdle', zone: 2, x: 520,  dir: 1,  speed: 74, fps: 16.0, hBase: 95, shW: 15.0, pauseIdx: 0, frameTimer: 0, frameIdx: 0, pauseTimer: 0 },
        { key: 'npcPemulungWalk', idleKey: 'npcPemulungIdle', zone: 3, x: 250,  dir: 1,  speed: 60, fps: 16.0, hBase: 93, shW: 15.5, pauseIdx: 0, frameTimer: 0, frameIdx: 0, pauseTimer: 0 },
        { key: 'npcKaryawanWalk', idleKey: 'npcKaryawanIdle', zone: 4, x: 430,  dir: 1,  speed: 76, fps: 16.5, hBase: 95, shW: 15.0, pauseIdx: 0, frameTimer: 0, frameIdx: 0, pauseTimer: 0 }
      ],
      keys: { left: false, right: false }
    }; G.streetMap2DState = streetMap2DState;

    function isStreetMap2DActive() {
      return streetMap2DState.enabled && typeof G.streetWorld !== 'undefined' && G.streetWorld.zone === 'street';
    }

    function _getMap2DTodInfo(minutes) {
      const h = ((minutes || 480) / 60) % 24;
      if (h >= 5 && h < 10.5) return { key: 'pagi', label: 'Pagi' };
      if (h >= 10.5 && h < 15.5) return { key: 'siang', label: 'Siang' };
      if (h >= 15.5 && h < 18.8) return { key: 'sore', label: 'Sore' };
      return { key: 'malam', label: 'Malam' };
    }

    function _formatMap2DClock(minutes) {
      const m = ((Math.floor(minutes || 0) % 1440) + 1440) % 1440;
      return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    }

    function _formatMap2DRp(val) {
      return 'Rp ' + Math.max(0, Math.round(val || 0)).toLocaleString('id-ID');
    }

    function updateStreetMap2DAvatar() {
      const walkBtn = document.getElementById('sm2d-mode-walk');
      const bikeBtn = document.getElementById('sm2d-mode-bike');
      const mapEl = document.getElementById('street-map-2d');
      const isBike = streetMap2DState.mode === 'bike';
      if (walkBtn) walkBtn.classList.toggle('active', !isBike);
      if (bikeBtn) {
        bikeBtn.classList.toggle('active', isBike);
        const sameZone = streetMap2DState.vehicleZone === streetMap2DState.currentZone;
        const nearVeh = sameZone && Math.abs((streetMap2DState.worldX || 0) - (streetMap2DState.vehicleWorldX || 0)) <= 140;
        const canMount = isBike || nearVeh;
        bikeBtn.style.opacity = canMount ? '' : '0.45';
        bikeBtn.title = canMount
          ? 'Naik'
          : (sameZone ? 'Dekati kendaraan' : `Di Zona ${(streetMap2DState.vehicleZone || 0) + 1}`);
      }
      if (mapEl) mapEl.classList.toggle('sm2d-mode-bike', isBike);
    }

    function setStreetMap2DMode(mode) {
      if (mode !== 'walk' && mode !== 'bike') return;
      if (mode === 'bike' && streetMap2DState.mode !== 'bike') {
        const sameZone = streetMap2DState.vehicleZone === streetMap2DState.currentZone;
        const distToVeh = Math.abs((streetMap2DState.worldX || 0) - (streetMap2DState.vehicleWorldX || 0));
        if (!sameZone) {
          G.playTone(230, 0.08, 'sine', 0.05);
          const parkZone = (typeof streetMap2DState.vehicleZone === 'number') ? (streetMap2DState.vehicleZone + 1) : 1;
          G.showToast(`Kendaraan di Zona ${parkZone}`);
          return;
        }
        if (distToVeh > 140) {
          G.playTone(230, 0.08, 'sine', 0.05);
          G.showToast('Dekati kendaraan');
          return;
        }
        // Snap gently beside vehicle spot on mount
        streetMap2DState.worldX = Math.max(100, Math.min(SM2D_PANEL_W - 100, streetMap2DState.vehicleWorldX));
      }
      if (mode === 'walk' && streetMap2DState.mode === 'bike') {
        // Park active vehicle cleanly in the player's current zone & facing!
        streetMap2DState.vehicleZone = streetMap2DState.currentZone;
        streetMap2DState.vehicleWorldX = Math.max(100, Math.min(SM2D_PANEL_W - 100, streetMap2DState.worldX));
        streetMap2DState.vehicleFacing = streetMap2DState.facing || 1;
      }
      streetMap2DState.mode = mode;
      if (mode === 'bike') {
        const fuel = (typeof G.vehicleState !== 'undefined') ? (G.vehicleState.fuel || 0) : 100;
        if (fuel <= 0.1) {
          G.playTone(260, 0.09, 'sine', 0.05);
          G.showToast('Bensin kosong · Isi di SPBU (Zona 5)');
        }
      } else {
        G.playTone(440, 0.06, 'sine', 0.04);
      }
      updateStreetMap2DAvatar();
      syncStreetMap2DHud();
      syncKosJek2DOverlay();
      if (G.phoneState && G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
    }

    function syncStreetMap2DZoneUI() {
      const z = streetMap2DState.currentZone;
      const zInfo = SM2D_ZONES[z] || SM2D_ZONES[0];
      const zPill = document.getElementById('sm2d-zone-pill');
      if (zPill) zPill.textContent = zInfo.badge;

      const prevBtn = document.getElementById('sm2d-edge-prev');
      const nextBtn = document.getElementById('sm2d-edge-next');
      if (prevBtn) {
        prevBtn.classList.toggle('show', z > 0);
        if (z > 0 && SM2D_ZONES[z - 1]) {
          const sp = prevBtn.querySelector('span');
          if (sp) sp.textContent = '◀ Ke ' + SM2D_ZONES[z - 1].name;
          prevBtn.title = 'Kembali ke Zona ' + z + ': ' + SM2D_ZONES[z - 1].name;
        }
      }
      if (nextBtn) {
        nextBtn.classList.toggle('show', z < SM2D_ZONES.length - 1);
        if (z < SM2D_ZONES.length - 1 && SM2D_ZONES[z + 1]) {
          const sp = nextBtn.querySelector('span');
          if (sp) sp.textContent = 'Ke ' + SM2D_ZONES[z + 1].name + ' ▶';
          nextBtn.title = 'Lanjut ke Zona ' + (z + 2) + ': ' + SM2D_ZONES[z + 1].name;
        }
      }

      // v16.69: Floating JEMPUT/ANTAR edge badges removed (top radar strip already shows active target & zone)
      const prevKj = document.getElementById('sm2d-edge-prev-kj');
      const nextKj = document.getElementById('sm2d-edge-next-kj');
      if (prevKj) { prevKj.className = 'sm2d-edge-kj'; prevKj.textContent = ''; }
      if (nextKj) { nextKj.className = 'sm2d-edge-kj'; nextKj.textContent = ''; }
    }

    function transitionStreetMap2DZone(nextZone, spawnSide, pendingDestId = null) {
      if (streetMap2DState.zoneTransitioning) return false;
      if (nextZone < 0 || nextZone >= SM2D_ZONES.length || nextZone === streetMap2DState.currentZone) return false;
      streetMap2DState.zoneTransitioning = true;
      streetMap2DState.velX = 0;
      streetMap2DState.moving = false;
      streetMap2DState.camX = 0;

      const fadeEl = document.getElementById('sm2d-zone-fade');
      if (fadeEl) fadeEl.classList.add('active');
      if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.swipe', { vol: 0.85, rate: nextZone > streetMap2DState.currentZone ? 1.06 : 0.94 });
      else G.playTone(nextZone > streetMap2DState.currentZone ? 470 : 390, 0.08, 'sine', 0.045);

      const finishSwap = () => {
        streetMap2DState.currentZone = nextZone;
        streetMap2DState.camX = 0;
        if (spawnSide === 'left') {
          streetMap2DState.worldX = Math.round(SM2D_PANEL_W * 0.075);
          streetMap2DState.facing = 1;
        } else {
          streetMap2DState.worldX = Math.round(SM2D_PANEL_W * 0.925);
          streetMap2DState.facing = -1;
        }
        streetMap2DState.targetX = streetMap2DState.worldX;

        if (streetMap2DState.mode === 'bike') {
          streetMap2DState.vehicleZone = nextZone;
          streetMap2DState.vehicleWorldX = streetMap2DState.worldX;
        }

        if (pendingDestId && STREET_MAP_2D_LANDMARKS[pendingDestId] && STREET_MAP_2D_LANDMARKS[pendingDestId].zone === nextZone) {
          streetMap2DState.pendingLandmarkId = pendingDestId;
          streetMap2DState.targetX = STREET_MAP_2D_LANDMARKS[pendingDestId].worldX;
          streetMap2DState.facing = streetMap2DState.targetX >= streetMap2DState.worldX ? 1 : -1;
          streetMap2DState.moving = true;
        } else {
          streetMap2DState.pendingLandmarkId = null;
        }

        syncStreetMap2DZoneUI();
        syncStreetMap2DHud();
        G.renderStreetMap2DCanvas();

        setTimeout(() => {
          if (fadeEl) fadeEl.classList.remove('active');
          streetMap2DState.zoneTransitioning = false;
        }, 60);
      };

      setTimeout(finishSwap, 220);
      return true;
    }

    function syncStreetMap2DHud() {
      if (!streetMap2DState.open) return;
      const mapEl = document.getElementById('street-map-2d');
      if (!mapEl) return;

      const tod = _getMap2DTodInfo(G.sim.minutes);
      if (streetMap2DState.lastTod !== tod.key) {
        streetMap2DState.lastTod = tod.key;
        mapEl.setAttribute('data-tod', tod.key);
      }

      const moneyEl = document.getElementById('sm2d-money');
      if (moneyEl) {
        if (typeof G.formatWalletPillsHTML === 'function') {
          if (typeof G.reconcileWalletWithSim === 'function') G.reconcileWalletWithSim();
          const _sig = `${G.wallet.cash}|${G.wallet.bank}`;
          if (moneyEl.dataset.walletSig !== _sig) {
            moneyEl.dataset.walletSig = _sig;
            moneyEl.innerHTML = G.formatWalletPillsHTML({ iconSize: 13, cashColor: '#4ade80', bankColor: '#38bdf8' });
            moneyEl.title = `Tunai: ${_formatMap2DRp(G.wallet.cash)} · Bank/QRIS: ${_formatMap2DRp(G.wallet.bank)}`;
          }
        } else {
          const _mVal = Number(G.sim.money) || 0;
          moneyEl.textContent = _mVal >= 1000000000
            ? ('Rp ' + (_mVal / 1000000000).toFixed(1).replace(/\.0$/, '') + 'M')
            : _formatMap2DRp(_mVal);
        }
      }
      const clockEl = document.getElementById('sm2d-clock');
      if (clockEl) clockEl.textContent = _formatMap2DClock(G.sim.minutes);
      const todEl = document.getElementById('sm2d-tod-chip');
      if (todEl) todEl.textContent = tod.label;

      const bh = document.getElementById('sm2d-bar-hunger');
      const be = document.getElementById('sm2d-bar-energy');
      const bm = document.getElementById('sm2d-bar-mood');
      const _hVal = Math.max(0, Math.min(100, G.sim.hunger || 0));
      const _eVal = Math.max(0, Math.min(100, G.sim.energy || 0));
      const _mVal = Math.max(0, Math.min(100, G.sim.mood || 0));
      if (bh) bh.style.width = `${_hVal}%`;
      if (be) be.style.width = `${_eVal}%`;
      if (bm) bm.style.width = `${_mVal}%`;
      const _vh = document.getElementById('sm2d-val-hunger');
      const _ve = document.getElementById('sm2d-val-energy');
      const _vm = document.getElementById('sm2d-val-mood');
      if (_vh) _vh.textContent = Math.round(_hVal);
      if (_ve) _ve.textContent = Math.round(_eVal);
      if (_vm) _vm.textContent = Math.round(_mVal);

      const fuel = (typeof G.vehicleState !== 'undefined') ? Math.max(0, Math.min(100, G.vehicleState.fuel || 0)) : 100;
      const isPertamax = Boolean(typeof G.vehicleState !== 'undefined' && G.vehicleState.fuelOctane === 'pertamax' && fuel > 0.1);
      const fBar = document.getElementById('sm2d-fuel-bar');
      const fTxt = document.getElementById('sm2d-fuel-text');
      if (fBar) {
        fBar.style.width = `${fuel.toFixed(2)}%`;
        fBar.style.background = fuel < 20 ? '#c53030' : (fuel < 45 ? '#d97706' : (isPertamax ? '#38bdf8' : '#2f855a'));
      }
      if (fTxt) {
        fTxt.textContent = `${Math.ceil(fuel)}%`;
        fTxt.title = isPertamax ? 'Pertamax RON 92 · 2,5%/map' : 'Pertalite RON 90 · 5%/map';
      }

      const _bikeBtnLive = document.getElementById('sm2d-mode-bike');
      if (_bikeBtnLive) {
        const _isBike = streetMap2DState.mode === 'bike';
        const _sameZ = streetMap2DState.vehicleZone === streetMap2DState.currentZone;
        const _nearV = _sameZ && Math.abs((streetMap2DState.worldX || 0) - (streetMap2DState.vehicleWorldX || 0)) <= 140;
        const _canM = _isBike || _nearV;
        _bikeBtnLive.style.opacity = _canM ? '' : '0.45';
        _bikeBtnLive.title = _canM
          ? 'Naik'
          : (_sameZ ? 'Dekati kendaraan' : `Di Zona ${(streetMap2DState.vehicleZone || 0) + 1}`);
      }

      const mbgBadge = document.getElementById('sm2d-mbg-badge');
      if (mbgBadge) {
        const freeAvail = (typeof G.getMbgFreeQuotaAvailable === 'function') ? G.getMbgFreeQuotaAvailable() : false;
        mbgBadge.style.display = (freeAvail && G.v17IsLandmarkOpen('mbg')) ? 'inline-flex' : 'none';
      }

      syncStreetMap2DZoneUI();

      const objEl = document.getElementById('sm2d-objective-chip');
      const ord = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.activeOrder : null;
      if (objEl) {
        if (ord) {
          const isPickup = ord.phase === 'pickup';
          const targetObj = isPickup ? ord.pickup : ord.dropoff;
          const tLm = targetObj && STREET_MAP_2D_LANDMARKS[targetObj.id];
          const zoneHint = (tLm && tLm.zone !== streetMap2DState.currentZone && SM2D_ZONES[tLm.zone])
            ? ` (${SM2D_ZONES[tLm.zone].name})`
            : '';
          objEl.className = 'v19-obj-txt ' + (isPickup ? 'is-kosjek-pickup' : 'is-kosjek-dropoff');
          objEl.textContent = `${isPickup ? 'JEMPUT' : 'ANTAR'}: ${ord.type === 'ride' ? ord.preset.name : ord.preset.item} → ${targetObj.name}${zoneHint}`;
        } else {
          objEl.className = 'v19-obj-txt';
          if (typeof G.kosjekState !== 'undefined' && G.kosjekState.pendingOffer) {
            const canAcc = (typeof G.isKosJekRidingVehicle === 'function') ? G.isKosJekRidingVehicle() : false;
            objEl.textContent = canAcc
              ? 'Order KosJek masuk! Tekan [3] atau [M] untuk terima'
              : 'Order KosJek masuk · Naik kendaraan dulu';
          } else if (typeof G.kosjekState !== 'undefined' && G.kosjekState.online) {
            objEl.textContent = G.v17IsNightCurfew()
              ? 'KosJek Malam · Sepi (hoki-hokian, +20% tarif malam)'
              : 'KosJek ONLINE · Menunggu order masuk...';
          } else if (G.v17IsNightCurfew()) {
            objEl.textContent = 'Malam sunyi (21:00–05:00) · Kos, Warung, RS, Polsek, Minimarket & SPBU buka';
          } else if (typeof G.getMbgFreeQuotaAvailable === 'function' && G.getMbgFreeQuotaAvailable() && G.v17IsLandmarkOpen('mbg')) {
            const mbgLm = STREET_MAP_2D_LANDMARKS.mbg;
            const mbgZone = mbgLm ? mbgLm.zone : 1;
            if (streetMap2DState.currentZone === mbgZone) {
              objEl.textContent = 'Dapur MBG ada jatah Gratis 1/1 hari ini!';
            } else {
              const dirArrow = mbgZone > streetMap2DState.currentZone ? '▶' : '◀';
              objEl.textContent = `Dapur MBG (Gratis 1/1) ada di Zona ${mbgZone + 1} · Niaga & Bengkel ${dirArrow}`;
            }
          } else {
            objEl.textContent = 'Klik bangunan atau A/D untuk jalan · Lewati tepi layar untuk ganti zona';
          }
        }
      }
    }

    function completeStreetMap2DKosJekStep(landmarkId) {
      if (typeof G.kosjekState === 'undefined' || !G.kosjekState.activeOrder) return false;
      const ord = G.kosjekState.activeOrder;
      const targetObj = ord.phase === 'pickup' ? ord.pickup : ord.dropoff;
      if (!targetObj || targetObj.id !== landmarkId) return false;
      if (typeof G.isKosJekRidingVehicle === 'function' && !G.isKosJekRidingVehicle()) {
        G.playTone(230, 0.08, 'sine', 0.05);
        G.showToast('Naik kendaraan dulu');
        return false;
      }

      if (ord.phase === 'pickup') {
        ord.phase = 'dropoff';
        if (window.KosJekProSystem && typeof window.KosJekProSystem.onPickup === 'function') {
          window.KosJekProSystem.onPickup(ord);
        }
        G.playTone(587.33, 0.08, 'triangle', 0.06);
        setTimeout(() => G.playTone(783.99, 0.11, 'triangle', 0.06), 80);
        G.showToast(ord.type === 'ride'
          ? `${ord.preset.name} naik bonceng! Antar ke ${ord.dropoff.name}.`
          : `Paket ${ord.preset.item} terambil! Antar ke ${ord.dropoff.name}.`
        );
        syncStreetMap2DHud();
        if (typeof G.updateCourierMissionHud === 'function') G.updateCourierMissionHud();
        if (G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
        return true;
      }

      if (ord.phase === 'dropoff' && !ord.completingLock) {
        ord.completingLock = true;
        G.kosjekState.activeOrder = null;
        if (typeof G.clearKosJekMeshes === 'function') G.clearKosJekMeshes();
        const gotBonus = ord.bonusTimer > 0;
        const skckTip = (window.polsekState && window.polsekState.skckOwned) ? Math.round((ord.fare || 0) * 0.15) : 0;
        const srBonus = (window.ShowroomSystem && typeof window.ShowroomSystem.getKosJekBonus === 'function') ? window.ShowroomSystem.getKosJekBonus(ord.fare || 0) : { bonus: 0, mood: 0, modeLabel: 'KosJek' };
        const wxSurge = (window.WeatherSystem && typeof window.WeatherSystem.getKosJekSurge === 'function') ? window.WeatherSystem.getKosJekSurge(ord.fare || 0) : 0;
        const socBonus = (window.SocialSystem && typeof window.SocialSystem.getKosJekTipBonus === 'function') ? window.SocialSystem.getKosJekTipBonus(ord.fare || 0) : 0;
        if (srBonus.mood > 0) G.sim.mood = Math.min(100, (G.sim.mood || 0) + srBonus.mood);
        const totalPay = ord.fare + (gotBonus ? ord.bonusPay : 0) + skckTip + (srBonus.bonus || 0) + wxSurge + socBonus;
        const ratingDelta = gotBonus ? (ord.bumps === 0 ? 0.03 : 0.01) : (ord.bumps > 1 ? -0.02 : 0.0);
        G.kosjekState.rating = Math.min(5.0, Math.max(4.5, (G.kosjekState.rating || 4.85) + ratingDelta));
        G.kosjekState.completedCount = (G.kosjekState.completedCount || 0) + 1;
        G.kosjekState.todayEarnings = (G.kosjekState.todayEarnings || 0) + totalPay;
        if (!Array.isArray(G.kosjekState.history)) G.kosjekState.history = [];
        G.kosjekState.history.unshift({
          type: ord.type,
          title: ord.type === 'ride' ? ord.preset.name : ord.preset.item,
          route: `${ord.pickup.name} → ${ord.dropoff.name}`,
          amount: totalPay,
          status: 'done'
        });
        if (G.kosjekState.history.length > 5) G.kosjekState.history.pop();
        G.kosjekState.waitTimer = 6.0 + Math.random() * 3.5;
        if (typeof G.saveKosJekSave === 'function') G.saveKosJekSave();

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
        G.playTone(523.25, 0.08, 'triangle', 0.07);
        setTimeout(() => G.playTone(659.25, 0.08, 'triangle', 0.07), 85);
        setTimeout(() => G.playTone(783.99, 0.14, 'triangle', 0.08), 170);
        G.showToast(`KosJek selesai · +${_formatMap2DRp(totalPay)} (${G.kosjekState.rating.toFixed(2)}★)`);
        syncStreetMap2DHud();
        if (typeof G.updateCourierMissionHud === 'function') G.updateCourierMissionHud();
        if (G.phoneState.open && G.phoneState.activeApp === 'kosjek') G.renderPhoneApp('kosjek');
        return true;
      }
      return false;
    }


    function goToKosJekTarget2D() {
      if (typeof G.kosjekState === 'undefined' || !G.kosjekState.activeOrder) return;
      const ord = G.kosjekState.activeOrder;
      const target = ord.phase === 'pickup' ? ord.pickup : ord.dropoff;
      const lm = target && STREET_MAP_2D_LANDMARKS[target.id];
      if (!lm) return;
      if (lm.zone !== streetMap2DState.currentZone) {
        transitionStreetMap2DZone(lm.zone, lm.zone > streetMap2DState.currentZone ? 'left' : 'right', lm.id);
      } else {
        G.navigateStreetMap2D(lm.id);
      }
    }

    function syncKosJek2DOverlay() {
      const offerCard = document.getElementById('kj2d-offer-card');
      const activeBar = document.getElementById('kj2d-active-bar');
      const actionPill = document.getElementById('kj2d-action-pill');
      const in2d = (typeof streetMap2DState !== 'undefined' && streetMap2DState.open && !G.streetWorld.shopOpen);

      // 1. Floating Incoming Offer Card (visible on 2D map when phone isn't blocking it)
      const offer = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.pendingOffer : null;
      if (offerCard) {
        if (in2d && offer && !(typeof G.phoneState !== 'undefined' && G.phoneState.open && G.phoneState.activeApp === 'kosjek')) {
          offerCard.className = 'show type-' + offer.type;
          const srvEl = document.getElementById('kj2d-offer-service');
          const tmrEl = document.getElementById('kj2d-offer-timer');
          const barEl = document.getElementById('kj2d-offer-bar');
          const fareEl = document.getElementById('kj2d-offer-fare');
          const zoneEl = document.getElementById('kj2d-offer-zone');
          const ttlEl = document.getElementById('kj2d-offer-title');
          const rtEl = document.getElementById('kj2d-offer-route');
          const fmtS = (t) => t === 'food' ? 'ORDER KOSFOOD' : (t === 'ride' ? 'ORDER KOSRIDE' : 'ORDER KOSSEND');
          if (srvEl && srvEl.textContent !== fmtS(offer.type)) srvEl.textContent = fmtS(offer.type);
          const remSec = Math.max(0, Math.ceil(offer.offerTimer));
          if (tmrEl) {
            const tTxt = remSec + 'd';
            if (tmrEl.textContent !== tTxt) tmrEl.textContent = tTxt;
            tmrEl.classList.toggle('is-urgent', remSec <= 5);
          }
          if (barEl) barEl.style.width = Math.max(0, Math.min(100, (offer.offerTimer / offer.offerMax) * 100)).toFixed(1) + '%';
          if (fareEl) {
            const fTxt = G.formatRp(offer.fare);
            if (fareEl.textContent !== fTxt) fareEl.textContent = fTxt;
          }
          if (zoneEl) {
            const zTxt = offer.crossZone ? 'Lintas Zona' : 'Se-Zona';
            if (zoneEl.textContent !== zTxt) zoneEl.textContent = zTxt;
            zoneEl.className = 'kj2d-zone-tag' + (offer.crossZone ? ' cross' : '');
          }
          if (ttlEl) {
            const ttlSig = `${offer.id}|${offer.type}|${offer.preset.name || ''}|${offer.preset.role || ''}|${offer.preset.item || ''}`;
            if (ttlEl.dataset.sig !== ttlSig) {
              ttlEl.dataset.sig = ttlSig;
              const avBg = offer.type === 'food' ? 'linear-gradient(135deg,#fb923c,#ea580c)'
                : (offer.type === 'send' ? 'linear-gradient(135deg,#fbbf24,#d97706)' : (offer.preset.avatarBg || 'linear-gradient(135deg,#4ade80,#16a34a)'));
              const initCh = offer.type === 'ride'
                ? (offer.preset.name || 'P').charAt(0).toUpperCase()
                : (offer.type === 'food' ? 'F' : 'K');
              const mainName = offer.type === 'ride' ? offer.preset.name : offer.preset.item;
              const subName = offer.type === 'ride'
                ? `${offer.preset.role || 'Penumpang'} · ${offer.dist || 0}m`
                : (offer.type === 'food' ? `Untuk ${offer.preset.customer || 'Pemesan'} · ${offer.dist || 0}m` : `Dari ${offer.preset.sender || 'Pengirim'} · ${offer.dist || 0}m`);
              ttlEl.innerHTML = `<span class="kj2d-cust-av" style="background:${avBg}">${initCh}</span><span class="kj2d-cust-meta"><strong>${mainName}</strong><small>${subName}</small></span>`;
            }
          }
          if (rtEl) {
            const rtSig = `${offer.id}|${offer.pickup.name}|${offer.dropoff.name}`;
            if (rtEl.dataset.sig !== rtSig) {
              rtEl.dataset.sig = rtSig;
              rtEl.innerHTML =
                `<div class="kj2d-rt-line"></div>` +
                `<div class="kj2d-rt-row"><span class="kj2d-rt-dot pick"></span><div class="kj2d-rt-txt"><small>JEMPUT</small><b>${offer.pickup.name}</b></div></div>` +
                `<div class="kj2d-rt-row"><span class="kj2d-rt-dot drop"></span><div class="kj2d-rt-txt"><small>ANTAR</small><b>${offer.dropoff.name}</b></div></div>`;
            }
          }
          const bAcc = document.getElementById('kj2d-btn-accept');
          if (bAcc) {
            const canAcc = (typeof G.isKosJekRidingVehicle === 'function') ? G.isKosJekRidingVehicle() : false;
            bAcc.classList.toggle('is-locked', !canAcc);
            bAcc.setAttribute('aria-disabled', canAcc ? 'false' : 'true');
            bAcc.title = canAcc ? 'Terima Order' : 'Naik kendaraan dulu';
            const nextLbl = canAcc ? 'Terima Order' : 'Naik dulu';
            if (bAcc.textContent !== nextLbl) bAcc.textContent = nextLbl;
          }
        } else {
          offerCard.className = '';
        }
      }

      // 2. Active Order Tracker Bar + Contextual Arrival Action Pill
      const ord = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.activeOrder : null;
      if (activeBar) {
        if (in2d && ord) {
          const isPickup = ord.phase === 'pickup';
          const target = isPickup ? ord.pickup : ord.dropoff;
          const lm = target && STREET_MAP_2D_LANDMARKS[target.id];
          const distM = G._getPlayerKosJekDistMeters(target);
          const crossHint = (lm && lm.zone !== streetMap2DState.currentZone)
            ? (lm.zone > streetMap2DState.currentZone ? ` · Zona ${lm.zone + 1} →` : ` · ← Zona ${lm.zone + 1}`)
            : '';

          activeBar.className = 'show ' + (isPickup ? 'pickup' : 'dropoff');
          const pBadge = document.getElementById('kj2d-ab-phase');
          const abTxt = document.getElementById('kj2d-ab-text');
          const abDist = document.getElementById('kj2d-ab-dist');
          const abGo = document.getElementById('kj2d-ab-go');
          if (pBadge) pBadge.textContent = isPickup ? 'JEMPUT' : 'ANTAR';
          if (abTxt) abTxt.textContent = `${target.name}${crossHint}`;
          if (abDist) abDist.textContent = `${distM}m`;
          if (abGo) abGo.textContent = (lm && lm.zone !== streetMap2DState.currentZone) ? (lm.zone > streetMap2DState.currentZone ? `Ke Zona ${lm.zone + 1} →` : `← Ke Zona ${lm.zone + 1}`) : 'Gas →';

          // Contextual prompt pill when close to pickup/dropoff building
          if (actionPill) {
            const near = lm && lm.zone === streetMap2DState.currentZone && Math.abs(streetMap2DState.worldX - lm.worldX) <= 165;
            if (near) {
              const ridingNow = (typeof G.isKosJekRidingVehicle === 'function') ? G.isKosJekRidingVehicle() : (streetMap2DState.mode === 'bike');
              actionPill.className = 'show ' + (isPickup ? 'pickup' : 'dropoff') + (ridingNow ? '' : ' is-locked');
              actionPill.textContent = ridingNow
                ? (isPickup ? `Ambil Orderan di ${target.name}` : `Selesaikan Antar · +${G.formatRp(ord.fare)}`)
                : 'Naik kendaraan dulu';
              actionPill.dataset.targetId = target.id;
            } else {
              actionPill.className = '';
            }
          }
        } else {
          activeBar.className = '';
          if (actionPill) actionPill.className = '';
        }
      }
      if (window.KosJekProSystem && typeof window.KosJekProSystem.syncRadarUI === 'function') {
        window.KosJekProSystem.syncRadarUI(in2d, ord, STREET_MAP_2D_LANDMARKS, streetMap2DState);
      }
    }

    (function bindKosJek2DOverlayEvents() {
      const bAcc = document.getElementById('kj2d-btn-accept');
      const bRej = document.getElementById('kj2d-btn-reject');
      const bGo = document.getElementById('kj2d-ab-go');
      const bCan = document.getElementById('kj2d-ab-cancel');
      const bAct = document.getElementById('kj2d-action-pill');
      if (bAcc) bAcc.addEventListener('click', (e) => { e.stopPropagation(); G.acceptKosJekOffer(); });
      if (bRej) bRej.addEventListener('click', (e) => { e.stopPropagation(); G.skipKosJekOffer(); });
      if (bGo) bGo.addEventListener('click', (e) => { e.stopPropagation(); goToKosJekTarget2D(); });
      if (bCan) bCan.addEventListener('click', (e) => { e.stopPropagation(); G.cancelCourierMission(false); });
      if (bAct) bAct.addEventListener('click', (e) => {
        e.stopPropagation();
        const tid = bAct.dataset.targetId;
        if (tid && typeof completeStreetMap2DKosJekStep === 'function') {
          completeStreetMap2DKosJekStep(tid);
        }
      });
    })();
}
