// ============================================================================
// Module: src/scenes/street/street-2d-engine.js
// Part of Anak Kos Survival Simulator — Modular Domain Architecture
// ============================================================================

import { _extractStatChip, _resolveStreetItemKey, buildShopHeaderSVG, buildShopItemBannerSVG } from '../../ui/shop-banners.js';

export function initStreet2DEngine(G) {
  // Register hoisted shared functions on G
  G.openStreetShopModal = openStreetShopModal;
  G.isStreetMap2DActive = isStreetMap2DActive;
  G._formatMap2DRp = _formatMap2DRp;
  G.syncStreetMap2DZoneUI = syncStreetMap2DZoneUI;
  G.syncStreetMap2DHud = syncStreetMap2DHud;
  G.completeStreetMap2DKosJekStep = completeStreetMap2DKosJekStep;
  G.goToKosJekTarget2D = goToKosJekTarget2D;
  G.syncKosJek2DOverlay = syncKosJek2DOverlay;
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
            G.sim.money -= charge;
            G.sim.spentToday = (G.sim.spentToday || 0) + charge;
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
              G.sim.money -= tu.price;
              G.sim.spentToday = (G.sim.spentToday || 0) + tu.price;
              G.vehicleState.tuneUps[tu.id] = true;
              if (typeof G.logPhoneTx === 'function') G.logPhoneTx(`Bengkel: ${tu.name}`, tu.price, 'out');
              G.saveBeatDragState();
              if (typeof G.updateBeatDragHud === 'function') G.updateBeatDragHud();
              G.playTone(580, 0.08, 'triangle', 0.055);
              setTimeout(() => G.playTone(780, 0.12, 'sine', 0.06), 90);
              const np = G.getBeatDragPerfStats();
              G.showToast(`${tu.name} terpasang! Top speed kini ${np.normalKmh} km/j (Boost ${np.boostKmh} km/j).`);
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
      if (e.key === 'Escape' && G.streetWorld && G.streetWorld.shopOpen) {
        e.preventDefault();
        e.stopPropagation();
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
      const _loadSawitImg = (uri) => new Promise((resolve) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => resolve(null);
        im.src = uri;
      });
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
        const _sbNmOwi = document.getElementById('sb-hero-name');
        if (_sbNmOwi) _sbNmOwi.textContent = 'LEGENDA OWI';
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
        const _sbNm = document.getElementById('sb-hero-name');
        if (_sbNm) _sbNm.textContent = 'SAWIT MAN';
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
        const _sbNm2 = document.getElementById('sb-hero-name');
        if (_sbNm2) _sbNm2.textContent = 'BANG UDIN';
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

    const SM2D_ZONES = [
      { id: 0, name: 'Kos & Warung',      badge: 'Zona 1/3 · Kos & Warung' },
      { id: 1, name: 'Niaga & Bengkel',   badge: 'Zona 2/3 · Niaga & Bengkel' },
      { id: 2, name: 'Jalan Raya Melati', badge: 'Zona 3/3 · Jalan Raya Melati' }
    ];

    // v15.6 Modular #00FF00 Chroma-Key Photorealistic Buildings (strictly grounded on sidewalkLineY)
    const SM2D_MODULAR_BUILDINGS = [
      // Zone 0 — Kos & Warung
      { key: 'bldgKos',     zone: 0, xNorm: 0.215, widthPx: 382, baseOffsetY: 3, hotspotId: 'kos' },
      { key: 'bldgWarung',  zone: 0, xNorm: 0.625, widthPx: 344, baseOffsetY: 3, hotspotId: 'warung' },
      // Zone 1 — Niaga & Bengkel
      { key: 'bldgKopdes',  zone: 1, xNorm: 0.195, widthPx: 378, baseOffsetY: 3, hotspotId: 'kopdes' },
      { key: 'bldgMbg',     zone: 1, xNorm: 0.505, widthPx: 376, baseOffsetY: 3, hotspotId: 'mbg' },
      { key: 'bldgBengkel', zone: 1, xNorm: 0.815, widthPx: 356, baseOffsetY: 3, hotspotId: 'bengkel' }
    ];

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
      showroom: { id: 'showroom', zone: 2, xNorm: 0.840, worldX: Math.round(0.840 * 1280), label: 'Showroom Jaya',      pinYOffset: 234, action: 'showroom' }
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
        { zone: 0, lane: 'far',  variant: 'silver', x: 180,  dir: 1,  speed: 195, wheelAngle: 0, cooldown: 0 },
        { zone: 1, lane: 'near', variant: 'white',  x: 980,  dir: -1, speed: 225, wheelAngle: 0, cooldown: 0 },
        { zone: 2, lane: 'far',  variant: 'dark',   x: 340,  dir: 1,  speed: 210, wheelAngle: 0, cooldown: 0 }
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
      // v14.8 Additional Photorealistic Strolling Pedestrians (varied zones, directions & paces)
      extraPeds: [
        { key: 'npcKaryawanWalk', idleKey: 'npcKaryawanIdle', zone: 0, x: 960,  dir: -1, speed: 78, fps: 17.5, hBase: 95, shW: 15.0, pauseIdx: 0, frameTimer: 0, frameIdx: 1, pauseTimer: 0 },
        { key: 'npcPemulungWalk', idleKey: 'npcPemulungIdle', zone: 1, x: 380,  dir: 1,  speed: 62, fps: 16.5, hBase: 93, shW: 15.5, pauseIdx: 0, frameTimer: 0, frameIdx: 0, pauseTimer: 0 },
        { key: 'npcKaryawanWalk', idleKey: 'npcKaryawanIdle', zone: 2, x: 520, dir: 1, speed: 74, fps: 16.0, hBase: 95, shW: 15.0, pauseIdx: 0, frameTimer: 0, frameIdx: 0, pauseTimer: 0 }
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
      const isBike = streetMap2DState.mode === 'bike';
      if (walkBtn) walkBtn.classList.toggle('active', !isBike);
      if (bikeBtn) bikeBtn.classList.toggle('active', isBike);
    }

    function setStreetMap2DMode(mode) {
      if (mode !== 'walk' && mode !== 'bike') return;
      if (mode === 'walk' && streetMap2DState.mode === 'bike') {
        // Park active vehicle cleanly in the player's current zone & facing!
        streetMap2DState.vehicleZone = streetMap2DState.currentZone;
        streetMap2DState.vehicleWorldX = Math.max(100, Math.min(SM2D_PANEL_W - 100, streetMap2DState.worldX));
        streetMap2DState.vehicleFacing = streetMap2DState.facing || 1;
      }
      streetMap2DState.mode = mode;
      if (mode === 'bike') {
        const fuel = (typeof G.vehicleState !== 'undefined') ? (G.vehicleState.fuel || 0) : 100;
        if (fuel > 0.1 && typeof G.playBeatDragStarterSfx === 'function') {
          try { G.playBeatDragStarterSfx(); } catch (_) {}
        } else {
          G.playTone(260, 0.09, 'sine', 0.05);
          G.showToast('Bensin kosong! Mode dorong motor aktif — isi BBM di Bengkel Jaya / Warung Madura.');
        }
      } else {
        G.playTone(440, 0.06, 'sine', 0.04);
      }
      updateStreetMap2DAvatar();
      syncStreetMap2DHud();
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
      G.playTone(nextZone > streetMap2DState.currentZone ? 470 : 390, 0.08, 'sine', 0.045);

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
        renderStreetMap2DCanvas();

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
        const _mVal = Number(G.sim.money) || 0;
        moneyEl.textContent = _mVal >= 1000000000
          ? ('Rp ' + (_mVal / 1000000000).toFixed(1).replace(/\.0$/, '') + 'M')
          : _formatMap2DRp(_mVal);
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
      const fBar = document.getElementById('sm2d-fuel-bar');
      const fTxt = document.getElementById('sm2d-fuel-text');
      if (fBar) {
        fBar.style.width = `${fuel.toFixed(0)}%`;
        fBar.style.background = fuel < 20 ? '#c53030' : (fuel < 45 ? '#d97706' : '#2f855a');
      }
      if (fTxt) fTxt.textContent = `${fuel.toFixed(0)}%`;

      const mbgBadge = document.getElementById('sm2d-mbg-badge');
      if (mbgBadge) {
        const freeAvail = (typeof G.getMbgFreeQuotaAvailable === 'function') ? G.getMbgFreeQuotaAvailable() : false;
        mbgBadge.style.display = (freeAvail && v17IsLandmarkOpen('mbg')) ? 'inline-flex' : 'none';
      }

      syncStreetMap2DZoneUI();

      const objEl = document.getElementById('sm2d-objective-chip');
      const ord = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.activeOrder : null;
      if (objEl) {
        if (ord) {
          const isPickup = ord.phase === 'pickup';
          const targetObj = isPickup ? ord.pickup : ord.dropoff;
          const tLm = targetObj && STREET_MAP_2D_LANDMARKS[targetObj.id];
          const zoneHint = (tLm && tLm.zone !== streetMap2DState.currentZone)
            ? ` (${SM2D_ZONES[tLm.zone].name})`
            : '';
          objEl.className = 'sm2d-pill ' + (isPickup ? 'is-kosjek-pickup' : 'is-kosjek-dropoff');
          objEl.textContent = `${isPickup ? 'JEMPUT' : 'ANTAR'}: ${ord.type === 'ride' ? ord.preset.name : ord.preset.item} → ${targetObj.name}${zoneHint}`;
        } else {
          objEl.className = 'sm2d-pill';
          if (typeof G.kosjekState !== 'undefined' && G.kosjekState.pendingOffer) {
            objEl.textContent = 'Order KosJek masuk! Tekan [3] atau [M] untuk terima';
          } else if (typeof G.kosjekState !== 'undefined' && G.kosjekState.online) {
            objEl.textContent = v17IsNightCurfew()
              ? 'KosJek Malam · Sepi (hoki-hokian, +20% tarif malam)'
              : 'KosJek ONLINE · Menunggu order masuk...';
          } else if (v17IsNightCurfew()) {
            objEl.textContent = 'Malam sunyi (21:00–05:00) · Cuma Kos, Warung Madura, RS & Polsek yang buka';
          } else if (typeof G.getMbgFreeQuotaAvailable === 'function' && G.getMbgFreeQuotaAvailable() && v17IsLandmarkOpen('mbg')) {
            objEl.textContent = streetMap2DState.currentZone === 1
              ? 'Dapur MBG ada jatah Gratis 1/1 hari ini!'
              : 'Dapur MBG (Gratis 1/1) ada di Zona 2 · Niaga & Bengkel ▶';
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
        G.playTone(523.25, 0.08, 'triangle', 0.07);
        setTimeout(() => G.playTone(659.25, 0.08, 'triangle', 0.07), 85);
        setTimeout(() => G.playTone(783.99, 0.14, 'triangle', 0.08), 170);
        G.showToast(`Order KosJek selesai! +${_formatMap2DRp(totalPay)} masuk ke saldo & KosPay (Rating ${G.kosjekState.rating.toFixed(2)}★).`);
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
        navigateStreetMap2D(lm.id);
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
          if (srvEl) srvEl.textContent = fmtS(offer.type);
          if (tmrEl) tmrEl.textContent = Math.max(0, Math.ceil(offer.offerTimer)) + 'd';
          if (barEl) barEl.style.width = Math.max(0, Math.min(100, (offer.offerTimer / offer.offerMax) * 100)).toFixed(1) + '%';
          if (fareEl) fareEl.textContent = G.formatRp(offer.fare);
          if (zoneEl) {
            zoneEl.textContent = offer.crossZone ? 'Lintas Zona' : 'Se-Zona';
            zoneEl.className = 'kj2d-zone-tag' + (offer.crossZone ? ' cross' : '');
          }
          if (ttlEl) ttlEl.textContent = offer.type === 'ride' ? `${offer.preset.name} (${offer.preset.role})` : `${offer.preset.item}`;
          if (rtEl) rtEl.innerHTML = `Jemput: <b>${offer.pickup.name}</b><br>Antar: <b>${offer.dropoff.name}</b>`;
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
              actionPill.className = 'show ' + (isPickup ? 'pickup' : 'dropoff');
              actionPill.textContent = isPickup ? `Ambil Orderan di ${target.name}` : `Selesaikan Antar · +${G.formatRp(ord.fare)}`;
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


    // === v17.0 STEP 20: 24-HOUR LIVING SCHEDULE & NIGHT CURFEW ===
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
      polsek:   { open: 0, close: 24, is24h: true,  name: 'Polsek Melati',        label: '24 Jam' }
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
      const lm = STREET_MAP_2D_LANDMARKS[landmarkId];
      if (!lm) return;
      if (completeStreetMap2DKosJekStep(landmarkId)) return;
      if (lm.action !== 'room' && !v17IsLandmarkOpen(landmarkId)) {
        G.playTone(230, 0.08, 'sine', 0.04);
        G.showToast(v17GetClosedReason(landmarkId));
        return;
      }
      if (lm.action === 'room') {
        G.switchWorldZone('interior');
        return;
      }
      if (landmarkId === 'kopdes') { G.switchWorldZone('kopdes_pov'); return; }
      if (landmarkId === 'mbg') { G.switchWorldZone('mbg_pov'); return; }
      if (landmarkId === 'warung') { G.switchWorldZone('warung_pov'); return; }
      if (landmarkId === 'bakso') { G.switchWorldZone('bakso_pov'); return; }
      if (landmarkId === 'gorengan') { G.switchWorldZone('gorengan_pov'); return; }
      if (landmarkId === 'bengkel') { G.switchWorldZone('bengkel_pov'); return; }
      if (lm.action === 'rs_melati') {
        if (typeof window.openRsMelatiModal === 'function') window.openRsMelatiModal();
        return;
      }
      if (lm.action === 'polsek') {
        if (typeof window.openPolsekMelatiModal === 'function') window.openPolsekMelatiModal(false);
        return;
      }
      if (lm.action === 'showroom') {
        if (typeof window.openShowroomModal === 'function') window.openShowroomModal();
        return;
      }
      if (lm.shopKey && typeof openStreetShopModal === 'function') {
        openStreetShopModal(lm.shopKey);
      }
    }

    function navigateStreetMap2D(landmarkId) {
      const lm = STREET_MAP_2D_LANDMARKS[landmarkId];
      if (!lm) return;
      if (G.streetWorld.shopOpen || (typeof G.phoneState !== 'undefined' && G.phoneState.open)) return;

      // Cross-zone jump if landmark lives in the other zone
      if (lm.zone !== streetMap2DState.currentZone) {
        const spawnSide = lm.zone > streetMap2DState.currentZone ? 'left' : 'right';
        transitionStreetMap2DZone(lm.zone, spawnSide, landmarkId);
        return;
      }

      const destX = lm.worldX;
      const dist = Math.abs(destX - streetMap2DState.worldX);
      if (dist < 28) {
        executeStreetMap2DArrival(landmarkId);
        return;
      }

      streetMap2DState.targetX = destX;
      streetMap2DState.pendingLandmarkId = landmarkId;
      streetMap2DState.facing = destX >= streetMap2DState.worldX ? 1 : -1;
      streetMap2DState.moving = true;

      const isBike = streetMap2DState.mode === 'bike';
      const fuel = (typeof G.vehicleState !== 'undefined') ? (G.vehicleState.fuel || 0) : 100;
      const isPush = isBike && fuel <= 0.1;
      if (isBike && !isPush) {
        let eff = 1.0;
        if (typeof G.vehicleState !== 'undefined' && G.vehicleState.tuneUps && G.vehicleState.tuneUps.injeksi) eff = 0.68;
        const fuelCost = Math.max(0.5, (dist / 2560) * 6.5 * eff);
        if (typeof G.vehicleState !== 'undefined') {
          G.vehicleState.fuel = Math.max(0, (G.vehicleState.fuel || 0) - fuelCost);
          if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState();
        }
        if (typeof G.playBeatDragStarterSfx === 'function') {
          try { G.playBeatDragStarterSfx(); } catch (_) {}
        }
      } else if (isPush) {
        G.showToast('Mendorong BeAT Drag pelan (BBM 0%)... isi BBM di Bengkel Jaya / Warung.');
        G.playTone(240, 0.08, 'sine', 0.04);
      } else {
        G.playTone(360, 0.05, 'triangle', 0.04);
      }
      syncStreetMap2DHud();
    }

    function openStreetMap2D(opts) {
      const mapEl = document.getElementById('street-map-2d');
      if (!mapEl) return;
      const startZone = (opts && typeof opts.zone === 'number') ? opts.zone : 0;
      const startX = (opts && typeof opts.worldX === 'number') ? opts.worldX : 285;
      streetMap2DState.open = true;
      streetMap2DState.currentZone = startZone;
      streetMap2DState.zoneTransitioning = false;
      streetMap2DState.moving = false;
      streetMap2DState.pendingLandmarkId = null;
      streetMap2DState.worldX = startX;
      streetMap2DState.targetX = startX;
      streetMap2DState.camX = 0;
      streetMap2DState.lastTod = '';
      document.body.classList.add('sm2d-active');
      mapEl.classList.add('open');
      if (typeof G.sim !== 'undefined') {
        G.sim.wentOutsideToday = true;
        G.sim.indoorStreakDays = 0;
        if (G.sim.burnout) {
          G.sim.burnout = false;
          G.sim.mood = Math.min(100, (G.sim.mood || 0) + 8);
          if (typeof G.syncKosWorkRigBar === 'function') G.syncKosWorkRigBar();
          if (typeof G.showToast === 'function') G.showToast('Angin luar bikin kepala plong lagi! Sumpek ilang (+8% Mood).');
        }
      }
      updateStreetMap2DAvatar();
      syncStreetMap2DHud();
      renderStreetMap2DCanvas();
    }

    function closeStreetMap2D() {
      const mapEl = document.getElementById('street-map-2d');
      streetMap2DState.open = false;
      streetMap2DState.zoneTransitioning = false;
      streetMap2DState.moving = false;
      streetMap2DState.pendingLandmarkId = null;
      streetMap2DState.keys.left = false;
      streetMap2DState.keys.right = false;
      streetMap2DState.keys.shift = false;
      document.body.classList.remove('sm2d-active');
      if (mapEl) mapEl.classList.remove('open');
      if (typeof syncKosJek2DOverlay === 'function') syncKosJek2DOverlay();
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
      const spec = SM2D_MODULAR_VEHICLES.beat;
      const body = sm2dImages.beatBodyNoWheels || sm2dImages.beatParked;
      const wh = (window._v17ZeroGlowBeatWheel && window._v17ZeroGlowBeatWheel.complete) ? window._v17ZeroGlowBeatWheel : sm2dImages.beatWheel;
      const rider = sm2dImages.udinSeated;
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
      if (wh && sm2dImages.beatBodyNoWheels) {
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
        const useTuck = (speedRatio || 0) >= 0.45 && sm2dImages.udinSeatedTuck && spec.riderTuck;
        const activeRider = useTuck ? sm2dImages.udinSeatedTuck : rider;
        const rSpec = useTuck ? spec.riderTuck : spec.rider;
        const rx = leftX + rSpec.rx * s;
        const ry = topY + rSpec.ry * s;
        const rw = rSpec.rw * s;
        const rh = rSpec.rh * s;
        if (window.V189_SELECTED_CHAR === 'sawit_man' || window.V189_SELECTED_CHAR === 'legenda_owi') {
          const srw = rw * 1.12, srh = rh * 1.03;
          const srx = rx + rw * 0.10, sry = ry + rh * 0.085;
          ctx.save();
          ctx.translate(srx + srw * 0.42, sry + srh * 0.64);
          ctx.rotate(0.13);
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
      ctx.restore();

      ctx.restore();
      return true;
    }

    function _drawModularMpvCar(ctx, x, footY, drawW, dir, wheelAngle, variant, todKey) {
      const spec = SM2D_MODULAR_VEHICLES.mpv;
      const body = sm2dImages.mpvBodyNoWheels || sm2dImages.mpvCar;
      const wh = sm2dImages.mpvWheel;
      if (!body) return false;

      const s = drawW / spec.w;
      const drawH = spec.h * s;
      const topY = -drawH;
      const leftX = -drawW * 0.5;
      const ang = Number.isFinite(wheelAngle) ? wheelAngle : 0;
      const tod = todKey || 'siang';

      ctx.save();
      ctx.translate(x, footY);

      // 0A. Soft wide ambient road shadow (shifted subtly by sun angle)
      const sunShift = tod === 'pagi' ? -10 * s : (tod === 'sore' ? 14 * s : 2 * s);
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

      // 0C. Night headlight beam & red taillight glow on asphalt
      if (tod === 'malam') {
        const hlGrad = ctx.createRadialGradient(drawW * 0.48, -drawH * 0.34, 4, drawW * 0.85, -drawH * 0.12, drawW * 0.65);
        hlGrad.addColorStop(0, 'rgba(255, 244, 200, 0.52)');
        hlGrad.addColorStop(0.45, 'rgba(255, 236, 170, 0.18)');
        hlGrad.addColorStop(1, 'rgba(255, 236, 170, 0.0)');
        ctx.fillStyle = hlGrad;
        ctx.beginPath();
        ctx.moveTo(drawW * 0.46, -drawH * 0.38);
        ctx.lineTo(drawW * 1.15, -drawH * 0.50);
        ctx.lineTo(drawW * 1.15, 6 * s);
        ctx.lineTo(drawW * 0.46, -drawH * 0.22);
        ctx.closePath();
        ctx.fill();

        const tlGrad = ctx.createRadialGradient(-drawW * 0.47, -drawH * 0.42, 2, -drawW * 0.52, -drawH * 0.35, drawW * 0.18);
        tlGrad.addColorStop(0, 'rgba(255, 42, 32, 0.62)');
        tlGrad.addColorStop(1, 'rgba(255, 42, 32, 0.0)');
        ctx.fillStyle = tlGrad;
        ctx.beginPath();
        ctx.arc(-drawW * 0.48, -drawH * 0.40, drawW * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Compute cohesive color-grading filter so the MPV blends into the golden-hour/ToD street
      let filterStr = 'sepia(0.14) saturate(0.92) brightness(0.92) contrast(1.03)';
      if (variant === 'silver') {
        filterStr = 'sepia(0.12) saturate(0.72) brightness(0.80) contrast(1.08)';
      } else if (variant === 'dark') {
        filterStr = 'sepia(0.10) saturate(0.65) brightness(0.56) contrast(1.16)';
      }
      if (tod === 'sore') {
        filterStr += ' sepia(0.18) brightness(0.93)';
      } else if (tod === 'malam') {
        filterStr += ' brightness(0.64) contrast(1.08)';
      } else if (tod === 'pagi') {
        filterStr += ' brightness(0.96)';
      }

      // 1. Tight tire contact shadows + rotating alloy wheels behind the wheel-well arches
      if (wh && sm2dImages.mpvBodyNoWheels) {
        [spec.rear, spec.front].forEach((ax) => {
          const axX = leftX + ax.cx * s;
          const axY = topY + ax.cy * s;
          const wr = ax.r * s;
          ctx.fillStyle = 'rgba(6, 5, 4, 0.68)';
          ctx.beginPath();
          ctx.ellipse(axX, -0.5 * s, wr * 1.05, Math.max(2.2, 3.6 * s), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.save();
          ctx.filter = tod === 'malam' ? 'brightness(0.68)' : 'brightness(0.90) sepia(0.10)';
          ctx.translate(axX, axY);
          ctx.rotate(ang);
          ctx.drawImage(wh, -wr, -wr, wr * 2, wr * 2);
          ctx.restore();
        });
      }

      // 2. Wheel-less MPV body with cohesive street color grading
      ctx.save();
      ctx.filter = filterStr;
      ctx.drawImage(body, leftX, topY, drawW, drawH);
      ctx.restore();
      ctx.restore();
      return true;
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
      const canvas = document.getElementById('sm2d-canvas');
      if (!canvas) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = window.innerWidth || 1280;
      const H = window.innerHeight || 720;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const tod = _getMap2DTodInfo(G.sim.minutes);
      const z = streetMap2DState.currentZone;
      const camX = 0; // v14.0 full-framed discrete zone (zero awkward half-crop!)
      const timeSec = streetMap2DState.steamTime;

      // Proportional architectural scale locked to full-framed viewport width
      const scaleFactor = W / SM2D_PANEL_W;

      // LAYER 0..2 (v16.33/v16.34): Unified wide photorealistic full-frame diorama for ALL 3 zones (Zone 0, 1, 2)
      const activeFullBg = (z === 0 ? sm2dImages.zone0FullBg : (z === 1 ? sm2dImages.zone1FullBg : sm2dImages.zone2FullBg));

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
        if (tod.key === 'pagi') {
          ctx.fillStyle = 'rgba(255, 240, 204, 0.10)';
          ctx.fillRect(0, 0, W, H);
        } else if (tod.key === 'sore') {
          ctx.fillStyle = 'rgba(225, 118, 48, 0.22)';
          ctx.fillRect(0, 0, W, H);
        } else if (tod.key === 'malam') {
          ctx.fillStyle = 'rgba(14, 20, 42, 0.54)';
          ctx.fillRect(0, 0, W, H);
        }
      } else {
        // LAYER 0: Photo-Realistic Sky & Hazy Skyline (per-zone static backdrop + ToD tint)
        if (sm2dImages.sky) {
          const sky = sm2dImages.sky;
          const sScale = Math.max(H / sky.height, W / sky.width);
          const sw = sky.width * sScale;
          const sh = sky.height * sScale;
          const skyShift = z === 1 ? -Math.min(48, Math.max(0, sw - W)) : 0;
          ctx.drawImage(sky, skyShift, 0, sw, sh);
        } else {
          _drawSm2dSkyFallback(ctx, W, H, tod.key, z * 220, timeSec);
        }

        if (tod.key === 'pagi') {
          ctx.fillStyle = 'rgba(255, 240, 204, 0.12)';
          ctx.fillRect(0, 0, W, H);
        } else if (tod.key === 'sore') {
          ctx.fillStyle = 'rgba(225, 118, 48, 0.24)';
          ctx.fillRect(0, 0, W, H);
        } else if (tod.key === 'malam') {
          ctx.fillStyle = 'rgba(18, 24, 48, 0.56)';
          ctx.fillRect(0, 0, W, H);
        }

        // LAYER 2: Full-framed weathered sidewalk, black-white curbstone, cracked asphalt & zebra cross
        if (sm2dImages.layer2) {
          ctx.drawImage(sm2dImages.layer2, 0, H - groundH, W, groundH);
        } else {
          ctx.fillStyle = '#585855';
          ctx.fillRect(0, H - groundH, W, groundH);
        }

        // v15.9 FRESH MIDGROUND LAYER: Brand-new photorealistic neighborhood walls, trees, ruko & toren behind modular buildings
        const mgImg = z === 0 ? sm2dImages.midgroundZone0 : sm2dImages.midgroundZone1;
        if (mgImg) {
          const mgW = W;
          const mgH = mgImg.height * (mgW / mgImg.width);
          const mgY = sidewalkLineY - mgH + 8 * scaleFactor;
          ctx.save();
          ctx.globalAlpha = 0.95;
          ctx.filter = 'brightness(0.97) saturate(0.94)';
          ctx.drawImage(mgImg, 0, mgY, mgW, mgH);
          ctx.restore();
        }
      }

      // v15.6 MODULAR BUILDINGS: Only fallback when unified full-frame diorama is not yet loaded
      if (!activeFullBg) for (let bi = 0; bi < SM2D_MODULAR_BUILDINGS.length; bi++) {
        const mb = SM2D_MODULAR_BUILDINGS[bi];
        if (mb.zone !== z) continue;
        const bImg = sm2dImages[mb.key];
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
        const baksoSX = STREET_MAP_2D_LANDMARKS.bakso.xNorm * W;
        if (sm2dImages.gerobakBakso) {
          const gb = sm2dImages.gerobakBakso;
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
          if (sm2dImages.npcBakso && v17IsLandmarkOpen('bakso')) {
            const mj = sm2dImages.npcBakso;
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
        const gorenganSX = STREET_MAP_2D_LANDMARKS.gorengan.xNorm * W;
        if (sm2dImages.gerobakGorengan) {
          const gg = sm2dImages.gerobakGorengan;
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
          if (sm2dImages.npcGorengan && v17IsLandmarkOpen('gorengan')) {
            const ig = sm2dImages.npcGorengan;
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
        if (!sm2dImages.gerobakBakso) {
          _drawGerobakBaksoFallback(ctx, baksoSX, playerFootY - 6, 0.60 * scaleFactor, timeSec);
        }
      }

      // Parked BeAT Drag tight dual tire shadows on dark asphalt road below curbBottomY
      const _drawBeatTireShadows = (sx, fy, bw, facing) => {
        const spec = SM2D_MODULAR_VEHICLES.beat;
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
        window.KosJekProSystem.drawRoadLayer(ctx, W, H, z, bikeRoadY, sidewalkBaseY, curbTopY, scaleFactor, timeSec, ord, STREET_MAP_2D_LANDMARKS, streetMap2DState);
      }
      if (window.PlayableEventsSystem && typeof window.PlayableEventsSystem.drawStreetLayer === 'function') {
        window.PlayableEventsSystem.drawStreetLayer(ctx, W, H, z, bikeRoadY, sidewalkBaseY, curbTopY, scaleFactor, timeSec, STREET_MAP_2D_LANDMARKS, streetMap2DState);
      }
      // v16.89: Ambient Sidewalk Life Pack (Zona 2 & Zona 3)
      if (window.SidewalkLifeSystem && typeof window.SidewalkLifeSystem.draw === 'function') {
        window.SidewalkLifeSystem.draw(ctx, W, H, z, sidewalkBaseY, curbTopY, scaleFactor, timeSec);
      }

      // v14.5: Zone 1 — Bang Jaya (Bengkel Jaya mechanic) — only present 08:00-20:00
      if (z === 1 && sm2dImages.npcBengkel && v17IsLandmarkOpen('bengkel')) {
        const bj = sm2dImages.npcBengkel;
        const bjh = 92 * scaleFactor;
        const bjw = bj.width * (bjh / bj.height);
        const bjX = STREET_MAP_2D_LANDMARKS.bengkel.xNorm * W - 62 * scaleFactor;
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
      if (!v17IsNightCurfew() && streetMap2DState.warga && sm2dImages.npcWargaWalk && sm2dImages.npcWargaWalk.length >= 4) {
        const wg = streetMap2DState.warga;
        const wSX = (wg.x / SM2D_PANEL_W) * W;
        const wFrames = sm2dImages.npcWargaWalk;
        const wLen = wFrames.length;
        const wIdx = wg.frameIdx % wLen;
        const wf = (wg.pauseTimer > 0 && sm2dImages.npcWargaIdle) ? sm2dImages.npcWargaIdle : (wFrames[wIdx] || wFrames[0]);
        if (wf) {
          const wh = 90 * scaleFactor; // ~1.66m matched to Bang Udin (98px)
          const ww = wf.width * (wh / wf.height);
          const wShadowY = Math.min(curbTopY - 2, sidewalkBaseY + 1);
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

      // v14.8: Additional Strolling Pedestrians — thin out at 19:00-20:59, 0 walkers at 21:00-05:00
      if (!v17IsNightCurfew() && !v17IsDuskThinning() && Array.isArray(streetMap2DState.extraPeds)) {
        for (let pi = 0; pi < streetMap2DState.extraPeds.length; pi++) {
          const p = streetMap2DState.extraPeds[pi];
          if (p.zone !== z) continue;
          const pFrames = sm2dImages[p.key];
          if (!pFrames || pFrames.length < 4) continue;
          const pIdx = p.pauseTimer > 0 ? p.pauseIdx : (p.frameIdx % pFrames.length);
          const pf = (p.pauseTimer > 0 && p.idleKey && sm2dImages[p.idleKey]) ? sm2dImages[p.idleKey] : (pFrames[pIdx] || pFrames[0]);
          if (!pf) continue;
          const pSX = (p.x / SM2D_PANEL_W) * W;
          const ph = p.hBase * scaleFactor;
          const pw = pf.width * (ph / pf.height);
          const pShadowY = Math.min(curbTopY - 2, sidewalkBaseY + 1);
          const pShRx = (p.pauseTimer > 0 ? p.shW * 0.85 : p.shW) * scaleFactor;
          const pWide = p.pauseTimer <= 0 && (pFrames.length >= 16 ? (pIdx <= 2 || (pIdx >= 8 && pIdx <= 11)) : (pIdx === 0 || pIdx === 3));
          _drawSm2dRealisticCharShadow(ctx, pf, pSX, pShadowY, pw, ph, p.dir, pShRx, scaleFactor, tod.key, pWide);
          ctx.save();
          ctx.translate(pSX, pShadowY);
          ctx.scale(p.dir, 1);
          if (p.pauseTimer > 0 && p.idleKey && sm2dImages[p.idleKey]) {
            const pBreath = 1 + Math.sin(timeSec * 2.0 + pi * 1.1) * 0.007;
            ctx.scale(1, pBreath);
          }
          ctx.drawImage(pf, -pw * 0.5, -ph, pw, ph);
          ctx.restore();
        }
      }

      // PLAYER: Bang Udin (8fps walk / dedicated idle + breathing / modular riding BeAT Drag)
      const pSX = (streetMap2DState.worldX / SM2D_PANEL_W) * W;
      const isBike = streetMap2DState.mode === 'bike';
      const absVel = Math.abs(streetMap2DState.velX || 0);
      const speedRatio = Math.max(0, Math.min(1, absVel / (isBike ? 460 : 92)));

      if (isBike) {
        const activeVehId = (window.ShowroomSystem && typeof window.ShowroomSystem.getActiveVehicleId === 'function')
          ? window.ShowroomSystem.getActiveVehicleId() : 'beat';
        const bw = 101 * scaleFactor;
        const vibY = absVel > 8 ? Math.sin(timeSec * 18) * 0.6 : Math.sin(timeSec * 12) * 0.25;

        if (activeVehId !== 'beat' && window.ShowroomSystem && typeof window.ShowroomSystem.drawActiveVehicle2D === 'function'
            && window.ShowroomSystem.drawActiveVehicle2D(ctx, pSX, bikeRoadY, scaleFactor, streetMap2DState.facing, streetMap2DState.wheelAngle, vibY, speedRatio, tod, sm2dImages)) {
          // Drawn Tier 2/3/4 Showroom vehicle cleanly!
        } else {
        _drawBeatTireShadows(pSX, bikeRoadY, bw, streetMap2DState.facing);
        if (absVel > 12) {
          for (let i = 0; i < 2; i++) {
            const p = (timeSec * 2.2 + i * 0.5) % 1;
            const ex = pSX - streetMap2DState.facing * (bw * 0.42 + p * 26);
            ctx.fillStyle = `rgba(218, 214, 206, ${(1 - p) * 0.32 * speedRatio})`;
            ctx.beginPath();
            ctx.arc(ex, bikeRoadY - 12 - p * 8, 3.5 + p * 7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if (!_drawModularBeatDrag(ctx, pSX, bikeRoadY + 1, bw, streetMap2DState.facing, streetMap2DState.wheelAngle, true, vibY, speedRatio)) {
          _drawBeatDragFallback(ctx, pSX, bikeRoadY, 0.67 * scaleFactor, streetMap2DState.facing, true, timeSec);
        }
        }
      } else {
        const isRunningNow = absVel >= 135 && sm2dImages.run && sm2dImages.run.length >= 12;
        const frames = isRunningNow ? sm2dImages.run : sm2dImages.walk;
        const isWalkingNow = absVel >= 4;
        const idxSafe = isWalkingNow && frames.length ? (streetMap2DState.walkFrameIdx % frames.length) : 0;
        const isWidePose = (idxSafe === 0 || idxSafe === 1 || idxSafe === 6 || idxSafe === 7);
        const shRx = (isWalkingNow ? (isWidePose ? 18.5 : 14.5) : 15.0) * scaleFactor;
        const groundY2d = Math.min(curbTopY - 2, sidewalkBaseY + 1);

        if (frames.length > 0 && frames[0]) {
          // v16.5 FIX: All grounded frames now have gap_below == 0 px, so draw sole flush on exact sidewalk line!
          // Calibrated height 98px matches adult pedestrians (Karyawan 93, Pemulung 91).
          const targetH = 98 * scaleFactor;
          const activeF = !isWalkingNow
            ? (sm2dImages.udinIdle || frames[4] || frames[0])
            : (frames[idxSafe] || frames[0]);
          const tw = activeF.width * (targetH / activeF.height);

          _drawSm2dRealisticCharShadow(ctx, activeF, pSX, groundY2d, tw, targetH, streetMap2DState.facing, shRx, scaleFactor, tod.key, isWalkingNow && isWidePose);

          ctx.save();
          ctx.translate(pSX, groundY2d);
          ctx.scale(streetMap2DState.facing, 1);
          if (!isWalkingNow) {
            const breathSY = 1 + Math.sin(timeSec * 2.2) * 0.008;
            ctx.scale(1, breathSY);
          }
          if (!(typeof G.brawlState !== 'undefined' && G.brawlState.open)) ctx.drawImage(activeF, -tw * 0.5, -targetH, tw, targetH);
          ctx.restore();
        }
      }

      // v16.56: Parked vehicle on road (foreground of sidewalk) — drawn AFTER sidewalk NPCs & walking player!
      if (streetMap2DState.mode === 'walk' && streetMap2DState.vehicleZone === z) {
        const bikeSX = (streetMap2DState.vehicleWorldX / SM2D_PANEL_W) * W;
        const parkFacing = streetMap2DState.vehicleFacing || 1;
        const parkVehId = (window.ShowroomSystem && typeof window.ShowroomSystem.getActiveVehicleId === 'function')
          ? window.ShowroomSystem.getActiveVehicleId() : 'beat';
        const parkW = 101 * scaleFactor;
        if (parkVehId !== 'beat' && window.ShowroomSystem && typeof window.ShowroomSystem.drawActiveVehicle2D === 'function'
            && window.ShowroomSystem.drawActiveVehicle2D(ctx, bikeSX, bikeRoadY, scaleFactor, parkFacing, 0, 0, 0, tod, sm2dImages, false)) {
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
        window.KosJekProSystem.drawWorldOverlay(ctx, W, H, z, pSX, bikeRoadY, sidewalkBaseY, scaleFactor, timeSec, ord, streetMap2DState);
      }

      // AMBIENT TRAFFIC (v16.34): Depth-sorted 2-lane traffic with perspective scale, contact AO & ToD grading
      const visibleCars = streetMap2DState.cars
        .filter((c, idx) => c && c.zone === z && !(c.cooldown > 0) && (!v17IsNightCurfew() || idx === 0))
        .sort((a, b) => (a.lane === 'far' ? 0 : 1) - (b.lane === 'far' ? 0 : 1));
      for (let i = 0; i < visibleCars.length; i++) {
        const car = visibleCars[i];
        const carSX = (car.x / SM2D_PANEL_W) * W;
        if (carSX < -280 || carSX > W + 280) continue;
        const isFar = car.lane === 'far';
        const cy = isFar ? farLaneY : nearLaneY;
        const _tv = window.TrafficVarietySystem;
        const _kind = _tv ? _tv.resolveKind(car) : 'mpv';
        const carW = _tv ? _tv.getWidth(_kind, isFar, scaleFactor) : (isFar ? 174 : 204) * scaleFactor;
        const _drewVar = (_tv && _kind !== 'mpv')
          ? _tv.draw(ctx, _kind, carSX, cy, carW, car.dir, car.wheelAngle * (_kind === 'motor' ? 1.28 : 1.0), tod.key)
          : false;
        if (!_drewVar) {
          _drawModularMpvCar(ctx, carSX, cy, carW, car.dir, car.wheelAngle, car.variant, tod.key);
        }
      }

      // LAYER 3: Legacy foreground poles only when unified full-frame diorama is not active
      if (!activeFullBg && sm2dImages.layer3) {
        const l3 = sm2dImages.layer3;
        const fgScale = Math.max(H / l3.height, W / l3.width);
        const fgW = l3.width * fgScale;
        const fgH = l3.height * fgScale;
        const fgX = (W - fgW) * 0.5;
        ctx.drawImage(l3, fgX, H - fgH, fgW, fgH);
      }

      // Warm night glow pockets per zone
      if (tod.key === 'malam') {
        const glowList = z === 0 ? [275, 800] : [250, 646, 1043];
        for (let i = 0; i < glowList.length; i++) {
          const gx = (glowList[i] / SM2D_PANEL_W) * W;
          const rg = ctx.createRadialGradient(gx, sidewalkLineY - 56, 8, gx, sidewalkLineY - 56, 155);
          rg.addColorStop(0, 'rgba(255, 214, 128, 0.34)');
          rg.addColorStop(1, 'rgba(255, 190, 90, 0)');
          ctx.fillStyle = rg;
          ctx.beginPath(); ctx.arc(gx, sidewalkLineY - 56, 155, 0, Math.PI * 2); ctx.fill();
        }
      }

      // Update floating HTML hotspot labels strictly for landmarks inside currentZone
      Object.keys(STREET_MAP_2D_LANDMARKS).forEach((id) => {
        const lm = STREET_MAP_2D_LANDMARKS[id];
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
      if (window.PlayableEventsSystem && typeof window.PlayableEventsSystem.tick === 'function') window.PlayableEventsSystem.tick(dt, streetMap2DState, STREET_MAP_2D_LANDMARKS);
      if (!streetMap2DState.open) return;
      const safeDt = Math.max(0.001, Math.min(0.05, Number.isFinite(dt) ? dt : 0.016));
      streetMap2DState.steamTime = (Number.isFinite(streetMap2DState.steamTime) ? streetMap2DState.steamTime : 0) + safeDt;
      // Self-heal player coords if ever corrupted by tab jump / NaN
      if (!Number.isFinite(streetMap2DState.worldX) || streetMap2DState.worldX < -100 || streetMap2DState.worldX > SM2D_PANEL_W + 100) {
        streetMap2DState.worldX = 285;
      }
      if (!Number.isFinite(streetMap2DState.velX)) streetMap2DState.velX = 0;

      // Ambient MPV cars per zone (always finite & bounded)
      if (!G.sim.paused) {
        const _carVariants = ['white', 'silver', 'dark'];
        for (let i = 0; i < streetMap2DState.cars.length; i++) {
          const car = streetMap2DState.cars[i];
          if (!car) continue;
          if (car.cooldown > 0) {
            car.cooldown = Math.max(0, car.cooldown - safeDt);
            continue;
          }
          if (!car.lane) car.lane = car.dir > 0 ? 'far' : 'near';
          if (!Number.isFinite(car.x) || car.x < -500 || car.x > SM2D_PANEL_W + 500) {
            car.x = car.dir > 0 ? -220 : SM2D_PANEL_W + 220;
          }
          if (!Number.isFinite(car.speed) || car.speed <= 0) car.speed = 200;
          if (car.dir !== 1 && car.dir !== -1) car.dir = 1;
          // Anti-stacking: keep minimum horizontal gap from any other car in the same zone & lane
          let blocked = false;
          for (let j = 0; j < streetMap2DState.cars.length; j++) {
            if (i === j) continue;
            const other = streetMap2DState.cars[j];
            if (!other || other.cooldown > 0 || other.zone !== car.zone || other.lane !== car.lane) continue;
            const ahead = (other.x - car.x) * car.dir;
            if (ahead > 0 && ahead < 460) { blocked = true; break; }
          }
          const carVx = blocked ? car.dir * Math.min(car.speed, 110) : car.dir * car.speed;
          car.x += carVx * safeDt;
          const mpvR = Math.max(8, (SM2D_MODULAR_VEHICLES.mpv.rear.r / SM2D_MODULAR_VEHICLES.mpv.w) * 190);
          car.wheelAngle = ((Number.isFinite(car.wheelAngle) ? car.wheelAngle : 0) + (Math.abs(carVx) * safeDt) / mpvR) % (Math.PI * 200);
          if ((car.dir > 0 && car.x > SM2D_PANEL_W + 240) || (car.dir < 0 && car.x < -240)) {
            // Pick a zone & lane that currently has no active car in that lane
            const nextLane = Math.random() < 0.5 ? 'far' : 'near';
            car.lane = nextLane;
            car.dir = nextLane === 'far' ? 1 : -1;
            car.x = car.dir > 0 ? -240 : SM2D_PANEL_W + 240;
            car.zone = (car.zone + 1 + (Math.random() < 0.4 ? 1 : 0)) % SM2D_ZONES.length;
            car.variant = _carVariants[Math.floor(Math.random() * _carVariants.length)];
            car.speed = nextLane === 'far' ? (185 + Math.random() * 35) : (215 + Math.random() * 40);
            car.cooldown = v17IsNightCurfew() ? (14.0 + Math.random() * 18.0) : (v17IsDuskThinning() ? (4.0 + Math.random() * 5.0) : (1.4 + Math.random() * 2.8));
          }
        }
        // v14.5 Living Pedestrian NPC strolling casually across flat concrete sidewalk (8 fps = 125ms/frame)
        if (streetMap2DState.warga) {
          const wg = streetMap2DState.warga;
          if (!Number.isFinite(wg.x) || wg.x < -200 || wg.x > SM2D_PANEL_W + 200) wg.x = 640;
          if (!Number.isFinite(wg.pauseTimer) || wg.pauseTimer > 5) wg.pauseTimer = 0;
          if (!Number.isFinite(wg.frameTimer)) wg.frameTimer = 0;
          if (wg.dir !== 1 && wg.dir !== -1) wg.dir = 1;
          if (wg.pauseTimer > 0) {
            wg.pauseTimer = Math.max(0, wg.pauseTimer - safeDt);
          } else {
            wg.x += wg.dir * wg.speed * safeDt;
            const wLen = (sm2dImages.npcWargaWalk && sm2dImages.npcWargaWalk.length) || 12;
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
        // v14.8: Tick Karyawan & Pemulung smoothly across both diorama zones
        if (Array.isArray(streetMap2DState.extraPeds)) {
          for (let pi = 0; pi < streetMap2DState.extraPeds.length; pi++) {
            const p = streetMap2DState.extraPeds[pi];
            if (!p) continue;
            if (!Number.isFinite(p.x) || p.x < -200 || p.x > SM2D_PANEL_W + 200) p.x = 320 + pi * 180;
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
              p.frameIdx = (p.frameIdx + 1) % ((sm2dImages[p.key] && sm2dImages[p.key].length) || 4);
            }
            // Cross seamlessly between Zone 0 (Kos & Warung) and Zone 1 (Niaga & Bengkel)
            if (p.x >= 1225) {
              if (p.zone === 0) { p.zone = 1; p.x = 65; }
              else { p.x = 1220; p.dir = -1; p.pauseTimer = 0.9; p.frameIdx = p.pauseIdx; }
            } else if (p.x <= 55) {
              if (p.zone === 1) { p.zone = 0; p.x = 1215; }
              else { p.x = 60; p.dir = 1; p.pauseTimer = 0.9; p.frameIdx = p.pauseIdx; }
            }
          }
        }
      }

      const isBike = streetMap2DState.mode === 'bike';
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
      const isFootSprint = !isBike && !!(streetMap2DState.keys && streetMap2DState.keys.shift) && (G.sim.energy || 0) > 6;
      const maxSpeed = isPush ? 130 : (isBike ? (460 * perfMult) : (isFootSprint ? 178 : 92));
      if (isFootSprint && Math.abs(streetMap2DState.velX || 0) >= 135) {
        G.sim.energy = Math.max(0, (G.sim.energy || 0) - dt * 1.1);
      }

      let desiredVel = 0;
      if (!streetMap2DState.zoneTransitioning && !G.streetWorld.shopOpen && !(typeof G.phoneState !== 'undefined' && G.phoneState.open)) {
        const dirKey = (streetMap2DState.keys.right ? 1 : 0) - (streetMap2DState.keys.left ? 1 : 0);
        if (dirKey !== 0) {
          streetMap2DState.pendingLandmarkId = null;
          desiredVel = dirKey * maxSpeed;
          streetMap2DState.facing = dirKey;
        } else if (streetMap2DState.pendingLandmarkId) {
          const diff = streetMap2DState.targetX - streetMap2DState.worldX;
          const absD = Math.abs(diff);
          if (absD <= 10) {
            streetMap2DState.worldX = streetMap2DState.targetX;
            streetMap2DState.velX = 0;
            streetMap2DState.moving = false;
            const destId = streetMap2DState.pendingLandmarkId;
            streetMap2DState.pendingLandmarkId = null;
            if (destId !== '__walkonly__') executeStreetMap2DArrival(destId);
          } else {
            const sign = diff >= 0 ? 1 : -1;
            const brake = Math.min(1, absD / 95);
            desiredVel = sign * Math.max(55, maxSpeed * brake);
            streetMap2DState.facing = sign;
          }
        }
      }

      const accelRate = desiredVel !== 0 ? 11.5 : 13.5;
      streetMap2DState.velX += (desiredVel - streetMap2DState.velX) * (1 - Math.exp(-accelRate * safeDt));
      if (Math.abs(streetMap2DState.velX) < 1.5 && desiredVel === 0) streetMap2DState.velX = 0;

      const prevX = streetMap2DState.worldX;
      streetMap2DState.worldX = Math.max(0, Math.min(SM2D_PANEL_W, streetMap2DState.worldX + streetMap2DState.velX * safeDt));
      const dx = Math.abs(streetMap2DState.worldX - prevX);

      // Edge-triggered discrete zone transitions (generalized across all SM2D_ZONES)
      if (!streetMap2DState.zoneTransitioning && !G.streetWorld.shopOpen) {
        if (streetMap2DState.currentZone < SM2D_ZONES.length - 1 && streetMap2DState.worldX >= SM2D_PANEL_W - 22 && (streetMap2DState.velX > 12 || streetMap2DState.keys.right)) {
          transitionStreetMap2DZone(streetMap2DState.currentZone + 1, 'left');
          return;
        }
        if (streetMap2DState.currentZone > 0 && streetMap2DState.worldX <= 22 && (streetMap2DState.velX < -12 || streetMap2DState.keys.left)) {
          transitionStreetMap2DZone(streetMap2DState.currentZone - 1, 'right');
          return;
        }
      }

      if (isBike && Number.isFinite(streetMap2DState.velX)) {
        const beatR = Math.max(8, (SM2D_MODULAR_VEHICLES.beat.rear.r / SM2D_MODULAR_VEHICLES.beat.w) * 148);
        streetMap2DState.wheelAngle = (Number.isFinite(streetMap2DState.wheelAngle) ? streetMap2DState.wheelAngle : 0) + (Math.abs(streetMap2DState.velX) * safeDt) / beatR;
      }
      streetMap2DState.moving = dx > 0.05;

      // v16.4: Synced 12-frame realistic Walk/Run cycle (zero moonwalk, zero ping-pong)
      const _absV2d = Math.abs(streetMap2DState.velX || 0);
      const _isRun2d = _absV2d >= 135 && sm2dImages.run && sm2dImages.run.length >= 12;
      const _targetFps = _isRun2d ? 16 : Math.max(8, Math.min(13, (_absV2d / 92) * 11.5));
      const WALK_FRAME_DURATION = 1.0 / _targetFps;
      const frameCount = _isRun2d ? sm2dImages.run.length : ((sm2dImages.walk && sm2dImages.walk.length) ? sm2dImages.walk.length : 12);
      if (!isBike && _absV2d >= 4) {
        streetMap2DState.walkFrameTimer += safeDt;
        if (streetMap2DState.walkFrameTimer >= WALK_FRAME_DURATION) {
          streetMap2DState.walkFrameTimer -= WALK_FRAME_DURATION;
          streetMap2DState.walkFrameIdx = (streetMap2DState.walkFrameIdx + 1) % frameCount;
          streetMap2DState.walkPhase = streetMap2DState.walkFrameIdx;
          if (streetMap2DState.walkFrameIdx === 0 || streetMap2DState.walkFrameIdx === 4) {
            G.playTone(170 + Math.random() * 35, 0.028, 'triangle', 0.018);
          }
        }
      } else if (!isBike) {
        streetMap2DState.walkFrameTimer = 0;
        streetMap2DState.walkFrameIdx = 0;
        streetMap2DState.walkPhase = 0;
      }

      streetMap2DState.camX = 0;
      renderStreetMap2DCanvas();

      // v16.0 CRITICAL FIX: Drive KosJek mission & order dispatch directly from 2D Street loop!
      if (typeof G.tickCourierMission === 'function') {
        G.tickCourierMission(safeDt, streetMap2DState.steamTime);
      }

      streetMap2DState.hudAccum += safeDt;
      if (streetMap2DState.hudAccum >= 0.16) {
        streetMap2DState.hudAccum = 0;
        syncStreetMap2DHud();
        if (typeof syncKosJek2DOverlay === 'function') syncKosJek2DOverlay();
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
        if (streetMap2DState.currentZone > 0) {
          transitionStreetMap2DZone(streetMap2DState.currentZone - 1, 'right');
        }
      });
      if (nextBtn) nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (streetMap2DState.currentZone < SM2D_ZONES.length - 1) {
          transitionStreetMap2DZone(streetMap2DState.currentZone + 1, 'left');
        }
      });

      const canvas = document.getElementById('sm2d-canvas');
      if (canvas) {
        canvas.addEventListener('click', (e) => {
          if (!streetMap2DState.open || streetMap2DState.zoneTransitioning || G.streetWorld.shopOpen || (typeof G.nyopetState !== 'undefined' && G.nyopetState.open) || (typeof G.brawlState !== 'undefined' && G.brawlState.open) || (typeof G.phoneState !== 'undefined' && G.phoneState.open)) return;
          const W = window.innerWidth || 1280;
          const clickWorldX = (e.clientX / W) * SM2D_PANEL_W;
          if (typeof G.handleStreetMap2DNpcClick === 'function' && G.handleStreetMap2DNpcClick(clickWorldX, e.clientY)) {
            return;
          }
          streetMap2DState.pendingLandmarkId = null;
          streetMap2DState.targetX = Math.max(40, Math.min(SM2D_PANEL_W - 40, clickWorldX));
          let best = null, bestD = 75;
          Object.keys(STREET_MAP_2D_LANDMARKS).forEach((id) => {
            const lm = STREET_MAP_2D_LANDMARKS[id];
            if (lm.zone !== streetMap2DState.currentZone) return;
            const d = Math.abs(lm.worldX - clickWorldX);
            if (d < bestD) { bestD = d; best = id; }
          });
          if (best) navigateStreetMap2D(best);
          else {
            streetMap2DState.facing = streetMap2DState.targetX >= streetMap2DState.worldX ? 1 : -1;
            streetMap2DState.pendingLandmarkId = '__walkonly__';
            streetMap2DState.moving = true;
          }
        });
      }

      const walkBtn = document.getElementById('sm2d-mode-walk');
      const bikeBtn = document.getElementById('sm2d-mode-bike');
      const phoneBtn = document.getElementById('sm2d-btn-phone');
      const roomBtn = document.getElementById('sm2d-btn-room');

      if (walkBtn) walkBtn.addEventListener('click', () => setStreetMap2DMode('walk'));
      if (bikeBtn) bikeBtn.addEventListener('click', () => setStreetMap2DMode('bike'));
      if (phoneBtn) phoneBtn.addEventListener('click', () => {
        if (typeof G.phoneState !== 'undefined' && G.phoneState.open && typeof G.closeGtaPhone === 'function') {
          G.closeGtaPhone();
        } else if (typeof G.openGtaPhone === 'function') {
          G.openGtaPhone('kosjek', null, true);
        } else if (typeof G.openPhoneApp === 'function') {
          G.openPhoneApp('kosjek');
        }
      });
      if (roomBtn) roomBtn.addEventListener('click', () => G.switchWorldZone('interior'));

      window.addEventListener('keydown', (e) => {
        if (!streetMap2DState.open || G.streetWorld.shopOpen) return;
        const _tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        if (_tag === 'input' || _tag === 'textarea') return;
        const _modalBlocked = (typeof G.povShopState !== 'undefined' && G.povShopState.active)
          || (typeof G.nyopetState !== 'undefined' && G.nyopetState.open)
          || (typeof G.brawlState !== 'undefined' && G.brawlState.open)
          || !!document.querySelector('#rs-melati-modal.open, #polsek-melati-modal.open, #showroom-modal.open, #social-modal.open, #buku-target-modal.open, #playable-event-modal.open');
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
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') streetMap2DState.keys.left = true;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') streetMap2DState.keys.right = true;
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') streetMap2DState.keys.shift = true;
        if (e.code === 'KeyE') {
          e.preventDefault();
          // 0. v16.70: If near active Playable Event start/pickup/dropoff landmark, E starts/completes it!
          if (window.PlayableEventsSystem && typeof window.PlayableEventsSystem.tryKeyE === 'function'
              && window.PlayableEventsSystem.tryKeyE(streetMap2DState, STREET_MAP_2D_LANDMARKS)) {
            return;
          }
          // 1. If near active KosJek/KosCar pickup or dropoff target, E completes it (works on foot OR in vehicle!)
          const ord = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.activeOrder : null;
          if (ord) {
            const tgt = ord.phase === 'pickup' ? ord.pickup : ord.dropoff;
            const tLm = tgt && STREET_MAP_2D_LANDMARKS[tgt.id];
            if (tLm && tLm.zone === streetMap2DState.currentZone && Math.abs(streetMap2DState.worldX - tLm.worldX) <= 165) {
              if (typeof completeStreetMap2DKosJekStep === 'function') completeStreetMap2DKosJekStep(tgt.id);
              return;
            }
          }
          // 2. While riding a motor/car, NEVER accidentally open shops/catalogs or teleport into Kos!
          if (streetMap2DState.mode === 'bike') {
            if (typeof G.showToast === 'function') G.showToast('Turun dari kendaraan dulu untuk masuk toko atau kos.');
            return;
          }
          // 3. On foot: interact with nearest landmark in current zone (within 130px)
          let nearLm = null;
          let nearD = 130;
          Object.values(STREET_MAP_2D_LANDMARKS).forEach((lm) => {
            if (lm.zone !== streetMap2DState.currentZone) return;
            const d = Math.abs(streetMap2DState.worldX - lm.worldX);
            if (d < nearD) { nearD = d; nearLm = lm; }
          });
          if (nearLm) {
            executeStreetMap2DArrival(nearLm.id);
          } else if (streetMap2DState.currentZone === 0) {
            G.showToast('Dekati pintu Kos Melati atau warung dulu lalu tekan AKSI.');
          }
        }
      });
      window.addEventListener('keyup', (e) => {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') streetMap2DState.keys.left = false;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') streetMap2DState.keys.right = false;
        if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') streetMap2DState.keys.shift = false;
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
            streetMap2DState.keys[keyName] = held;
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
        bindHold('sm2d-btn-left', 'left');
        bindHold('sm2d-btn-right', 'right');
        bindHold('sm2d-btn-sprint', 'shift');
        const actBtn = document.getElementById('sm2d-btn-act');
        if (actBtn) {
          actBtn.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            actBtn.classList.add('pressed');
            setTimeout(() => actBtn.classList.remove('pressed'), 130);
            if (!streetMap2DState || !streetMap2DState.open) return;
            if (typeof G.phoneState !== 'undefined' && G.phoneState.open) return;
            if (window.PlayableEventsSystem && typeof window.PlayableEventsSystem.tryKeyE === 'function'
                && window.PlayableEventsSystem.tryKeyE(streetMap2DState, STREET_MAP_2D_LANDMARKS)) {
              return;
            }
            const ord = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.activeOrder : null;
            if (ord) {
              const tgt = ord.phase === 'pickup' ? ord.pickup : ord.dropoff;
              const tLm = tgt && STREET_MAP_2D_LANDMARKS[tgt.id];
              if (tLm && tLm.zone === streetMap2DState.currentZone && Math.abs(streetMap2DState.worldX - tLm.worldX) <= 165) {
                if (typeof completeStreetMap2DKosJekStep === 'function') completeStreetMap2DKosJekStep(tgt.id);
                return;
              }
            }
            if (streetMap2DState.mode === 'bike') {
              if (typeof G.showToast === 'function') G.showToast('Turun dari kendaraan dulu buat masuk toko atau kos.');
              return;
            }
            let nearLm = null;
            let nearD = 130;
            Object.values(STREET_MAP_2D_LANDMARKS).forEach((lm) => {
              if (lm.zone !== streetMap2DState.currentZone) return;
              const d = Math.abs(streetMap2DState.worldX - lm.worldX);
              if (d < nearD) { nearD = d; nearLm = lm; }
            });
            if (nearLm) {
              executeStreetMap2DArrival(nearLm.id);
            } else if (typeof G.showToast === 'function') {
              G.showToast('Dekati bangunan, pintu kos, atau titik event dulu lalu tekan AKSI.');
            }
          }, { passive: false });
        }
      })();
      window.addEventListener('resize', () => {
        if (streetMap2DState.open) renderStreetMap2DCanvas();
      });
    })();
}
