// ============================================================================
// Module: src/scenes/shops/pov-shop-engine.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

export function initPovShopEngine(G) {
  // Register hoisted shared functions on G
  G.openPovShop = openPovShop;
  G.closePovShop = closePovShop;

    const POV_SHOP_IMAGES = {"kopdes":{"uri":"./game-assets/images/img_90454726187767.webp","w":1344,"h":756},"mbg":{"uri":"./game-assets/images/img_99499fe19759fb.webp","w":1344,"h":756},"warung":{"uri":"./game-assets/images/img_ddc9c456432b6c.webp","w":1280,"h":720},"bakso":{"uri":"./game-assets/images/img_e38e2b6735fffa.webp","w":1280,"h":720},"gorengan":{"uri":"./game-assets/images/img_ee55ad2bdfa3bc.webp","w":1280,"h":720},"bengkel":{"uri":"./game-assets/images/img_95eee8e45f3d72.webp","w":1280,"h":720}};

    const POV_HOTSPOT_DATA = {
      kopdes: {
        title: 'Kopdes Merah Putih',
        exitZone: 1,
        exitWorldX: 205,
        hotspots: [
          {
            id: 'kopdes_mie', label: 'Mi Instan 1 Pak (5×)', price: 15000,
            left: 10, top: 66, width: 18.5, height: 19, tagKind: 'price',
            onAct: () => _povBuyKopdesItem('Mi Instan 1 Pak (5×)', 15000, () => { G.sim.mie = (G.sim.mie || 0) + 5; }, '+5 Mi Instan masuk dapur!')
          },
          {
            id: 'kopdes_minyak', label: 'Minyak Goreng / Sembako', price: 24000,
            left: 28.5, top: 52, width: 12, height: 32, tagKind: 'price',
            onAct: () => _povBuyKopdesItem('Minyak Goreng / Sembako', 24000, () => { G.sim.susu = (G.sim.susu || 0) + 3; }, '+3 Susu/Sembako masuk kulkas!')
          },
          {
            id: 'kopdes_beras', label: 'Beras 5kg / Sembako Pokok', price: 42000,
            left: 41.5, top: 45, width: 17, height: 39, tagKind: 'price',
            onAct: () => _povBuyKopdesItem('Paket Sembako Pokok', 42000, () => { G.sim.mie = (G.sim.mie || 0) + 3; G.sim.telur = (G.sim.telur || 0) + 3; G.sim.susu = (G.sim.susu || 0) + 2; }, 'Sembako Pokok (+3 Mi, +3 Telur, +2 Susu)!')
          },
          {
            id: 'kopdes_galon', label: 'Air Galon Segar', price: 18000,
            left: 60.5, top: 39, width: 14.5, height: 46, tagKind: 'price',
            onAct: () => _povBuyKopdesItem('Air Galon Segar', 18000, () => { G.sim.energy = Math.min(100, (G.sim.energy || 0) + 25); G.sim.mood = Math.min(100, (G.sim.mood || 0) + 8); }, 'Air Galon! Energi +25%, Mood +8%')
          },
          {
            id: 'kopdes_gas', label: 'Gas LPG 3kg / Token PLN', price: 22000,
            left: 76, top: 47, width: 16.5, height: 38, tagKind: 'price',
            onAct: () => _povBuyKopdesItem('Gas LPG 3kg', 22000, () => { G.sim.kwh = +((G.sim.kwh || 0) + 12).toFixed(2); G.sim.kwhLowWarned = false; if (typeof G.updateLampIntensities === 'function') G.updateLampIntensities(); }, 'Gas LPG 3kg terisi! Daya/Dapur +12 kWh')
          },
          {
            id: 'kopdes_kasir', label: 'Kasir Kopdes', price: 0,
            left: 38, top: 5, width: 24, height: 40, tagKind: 'npc',
            onAct: () => _povShowBubble('Halo Mas! Pilih langsung mi, minyak, beras, galon, atau gas di rak ya — langsung masuk kresek!', false)
          }
        ]
      },
      mbg: {
        title: 'Dapur Sentra MBG',
        exitZone: 1,
        exitWorldX: 645,
        hotspots: [
          {
            id: 'mbg_nasi', label: 'Nasi Putih Hangat', price: 12000, isMeal: true,
            left: 3, top: 59, width: 21, height: 23,
            onAct: () => _povClaimMbgMeal('Nasi Ayam & Sayur MBG', 55, 15, 10)
          },
          {
            id: 'mbg_ayam', label: 'Ayam Goreng MBG', price: 12000, isMeal: true,
            left: 22.5, top: 60, width: 18.5, height: 22,
            onAct: () => _povClaimMbgMeal('Nasi Ayam & Sayur MBG', 55, 15, 10)
          },
          {
            id: 'mbg_sayur', label: 'Tumis Sayur Segar', price: 10000, isMeal: true,
            left: 41, top: 61, width: 17.5, height: 21,
            onAct: () => _povClaimMbgMeal('Paket Sayur & Lauk MBG', 50, 12, 8)
          },
          {
            id: 'mbg_buah', label: 'Buah Pepaya & Pisang', price: 8000, isMeal: false,
            left: 58.5, top: 61, width: 18, height: 21,
            onAct: () => _povBuyMbgSnack('Paket Buah & Susu Segar', 8000, 20, 18, 12)
          },
          {
            id: 'mbg_ompreng', label: 'Ompreng MBG', price: 12000, isMeal: true,
            left: 76.5, top: 61, width: 21.5, height: 20,
            onAct: () => _povClaimMbgMeal('1 Ompreng Lengkap MBG', 55, 15, 10)
          },
          {
            id: 'mbg_ibu', label: 'Ibu Dapur MBG', price: 0, tagKind: 'npc',
            left: 39, top: 10, width: 22, height: 49,
            onAct: () => {
              const free = (typeof G.getMbgFreeQuotaAvailable === 'function') ? G.getMbgFreeQuotaAvailable() : false;
              _povShowBubble(
                free
                  ? 'Selamat pagi Nak! Jatah Makan Bergizi GRATIS 1/1 kamu hari ini masih ada. Langsung klik nampan atau ompreng ya!'
                  : 'Jatah gratis hari ini sudah diambil (0/1). Kalau masih lapar boleh beli seporsi murah atau tunggu besok pagi!',
                false
              );
            }
          }
        ]
      },
      warung: {
        title: 'Warung Madura 24 Jam',
        exitZone: 0,
        exitWorldX: 755,
        greeting: 'Monggo Mas! Klik kopi, mi, minuman dingin, atau telur langsung di meja — tinggal angkat masuk kresek!',
        hotspots: [
          {
            id: 'warung_kopi', label: 'Kopi Sachet (2×)', price: 16000,
            left: 4.5, top: 35, width: 21.5, height: 43, tagKind: 'price',
            onAct: () => _povBuyGenericItem('Warung Madura', 'Kopi Sachet (2×)', 16000, () => { G.sim.kopi = (G.sim.kopi || 0) + 2; }, 'Beli +2 Kopi Sachet di Warung Madura!')
          },
          {
            id: 'warung_mie', label: 'Mi Instan / Pop Mie (2×)', price: 7500,
            left: 29.5, top: 60, width: 18, height: 19, tagKind: 'price',
            onAct: () => _povBuyGenericItem('Warung Madura', 'Mi Instan (2×)', 7500, () => { G.sim.mie = (G.sim.mie || 0) + 2; }, 'Beli +2 Mi Instan di Warung Madura!')
          },
          {
            id: 'warung_minum', label: 'Minuman Dingin / Teh Botol', price: 5000,
            left: 53, top: 51, width: 18.5, height: 27, tagKind: 'price',
            onAct: () => _povBuyGenericItem('Warung Madura', 'Es Teh Manis Jumbo', 5000, () => { G.sim.energy = Math.min(100, (G.sim.energy || 0) + 14); G.sim.mood = Math.min(100, (G.sim.mood || 0) + 6); }, 'Minuman dingin segar! Energi +14%, Mood +6%')
          },
          {
            id: 'warung_telur', label: 'Telur (2×) & Snack', price: 11000,
            left: 74, top: 62, width: 22.5, height: 17, tagKind: 'price',
            onAct: () => _povBuyGenericItem('Warung Madura', 'Telur Ayam (2×)', 11000, () => { G.sim.telur = (G.sim.telur || 0) + 2; }, 'Beli +2 Telur di Warung Madura!')
          },
          {
            id: 'warung_npc', label: 'Pak Warung', price: 0,
            left: 36, top: 6, width: 28, height: 50, tagKind: 'npc',
            onAct: () => _povShowBubble('Monggo Mas, Warung Madura buka 24 jam! Kopi, mi, es teh, sama telur tinggal klik langsung di rak ya.', false)
          }
        ]
      },
      bakso: {
        title: 'Gerobak Bakso Mas Joko',
        exitZone: 0,
        exitWorldX: 590,
        greeting: 'Panas-panas Mas! Klik bakso, mie ayam, kuah dandang, atau es teh manis langsung.',
        hotspots: [
          {
            id: 'bakso_urat', label: 'Bakso Komplit Urat', price: 15000,
            left: 15, top: 61, width: 19, height: 24, tagKind: 'price',
            onAct: () => _povBuyGenericItem('Bakso Mas Joko', 'Bakso Komplit Urat', 15000, () => { G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + 52); G.sim.mood = Math.min(100, (G.sim.mood || 0) + 14); }, 'Bakso Mas Joko hangat nikmat! Lapar +52%, Mood +14%')
          },
          {
            id: 'bakso_mie', label: 'Mie Ayam Bakso', price: 17000,
            left: 34.5, top: 60, width: 18, height: 25, tagKind: 'price',
            onAct: () => _povBuyGenericItem('Bakso Mas Joko', 'Mie Ayam Bakso', 17000, () => { G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + 58); G.sim.mood = Math.min(100, (G.sim.mood || 0) + 16); }, 'Mie Ayam Bakso porsi mantap! Lapar +58%, Mood +16%')
          },
          {
            id: 'bakso_kuah', label: 'Bakso Kuah Panas', price: 15000,
            left: 53, top: 61, width: 18, height: 24, tagKind: 'price',
            onAct: () => _povBuyGenericItem('Bakso Mas Joko', 'Bakso Kuah Panas', 15000, () => { G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + 52); G.sim.mood = Math.min(100, (G.sim.mood || 0) + 14); }, 'Kuah kaldu panas bikin adem! Lapar +52%, Mood +14%')
          },
          {
            id: 'bakso_esteh', label: 'Es Teh Manis', price: 5000,
            left: 72, top: 53, width: 13, height: 31, tagKind: 'price',
            onAct: () => _povBuyGenericItem('Bakso Mas Joko', 'Es Teh Manis', 5000, () => { G.sim.energy = Math.min(100, (G.sim.energy || 0) + 12); G.sim.mood = Math.min(100, (G.sim.mood || 0) + 6); }, 'Es Teh segar! Energi +12%, Mood +6%')
          },
          {
            id: 'bakso_npc', label: 'Mas Joko', price: 0,
            left: 39, top: 6, width: 22, height: 54, tagKind: 'npc',
            onAct: () => _povShowBubble('Monggo Mas, kuah kaldu baru mendidih! Klik langsung mangkok bakso, mie ayam, atau es tehnya ya.', false)
          }
        ]
      },
      gorengan: {
        title: 'Gerobak Gorengan Ibu',
        exitZone: 0,
        exitWorldX: 1030,
        greeting: 'Masih hangat baru angkat dari wajan Nak! Pilih Pisang, Bakwan, Tahu Isi, atau Tempe Mendoan.',
        hotspots: [
          {
            id: 'gor_pisang', label: 'Pisang Goreng (5×)', price: 6000,
            left: 9.5, top: 53, width: 22, height: 22, tagKind: 'price',
            onAct: () => _povBuyGenericItem('Gorengan Ibu', 'Pisang Goreng (5 pcs)', 6000, () => { G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + 22); G.sim.mood = Math.min(100, (G.sim.mood || 0) + 10); }, 'Pisang Goreng manis legit! Lapar +22%, Mood +10%')
          },
          {
            id: 'gor_bakwan', label: 'Bakwan Sayur (5×)', price: 6000,
            left: 30, top: 51, width: 20, height: 24, tagKind: 'price',
            onAct: () => _povBuyGenericItem('Gorengan Ibu', 'Bakwan Sayur (5 pcs)', 6000, () => { G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + 24); G.sim.mood = Math.min(100, (G.sim.mood || 0) + 8); }, 'Bakwan sayur kriuk hangat! Lapar +24%, Mood +8%')
          },
          {
            id: 'gor_tahu', label: 'Tahu Isi (5×)', price: 6000,
            left: 50, top: 52, width: 18, height: 23, tagKind: 'price',
            onAct: () => _povBuyGenericItem('Gorengan Ibu', 'Tahu Isi (5 pcs)', 6000, () => { G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + 26); G.sim.mood = Math.min(100, (G.sim.mood || 0) + 8); }, 'Tahu isi gurih hangat! Lapar +26%, Mood +8%')
          },
          {
            id: 'gor_mendoan', label: 'Tempe Mendoan + Rawit', price: 10000,
            left: 68, top: 52, width: 25, height: 23, tagKind: 'price',
            onAct: () => _povBuyGenericItem('Gorengan Ibu', 'Tempe Mendoan (+2 Snack)', 10000, () => { G.sim.snack = (G.sim.snack || 0) + 2; G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + 18); G.sim.mood = Math.min(100, (G.sim.mood || 0) + 8); }, 'Tempe mendoan + cabe rawit! +2 Snack masuk kulkas')
          },
          {
            id: 'gor_npc', label: 'Ibu Gorengan', price: 0,
            left: 37, top: 3, width: 22, height: 47, tagKind: 'npc',
            onAct: () => _povShowBubble('Ayo Nak mumpung panas baru angkat dari wajan! Klik pisang, bakwan, tahu isi, atau mendoannya langsung ya.', false)
          }
        ]
      },
      bengkel: {
        title: 'Bengkel Jaya Motor',
        exitZone: 1,
        exitWorldX: 1085,
        greeting: 'Siap servis BeAT Drag Mas! Klik oli, busi, knalpot, CVT, atau jerigen bensin langsung.',
        hotspots: [
          {
            id: 'bk_injeksi', label: 'Oli / Injeksi Irit', price: 95000, tuneId: 'injeksi',
            left: 6, top: 50, width: 11, height: 29, tagKind: 'price',
            onAct: () => _povBuyTuneUp('injeksi')
          },
          {
            id: 'bk_ban', label: 'Busi / Ban Grip Drag', price: 80000, tuneId: 'ban',
            left: 17.5, top: 40, width: 17, height: 39, tagKind: 'price',
            onAct: () => _povBuyTuneUp('ban')
          },
          {
            id: 'bk_knalpot', label: 'Knalpot Racing Adem', price: 145000, tuneId: 'knalpot',
            left: 38, top: 61, width: 22, height: 17, tagKind: 'price',
            onAct: () => _povBuyTuneUp('knalpot')
          },
          {
            id: 'bk_cvt', label: 'Paket CVT & Kirian', price: 120000, tuneId: 'cvt',
            left: 63, top: 68, width: 20, height: 14, tagKind: 'price',
            onAct: () => _povBuyTuneUp('cvt')
          },
          {
            id: 'bk_bensin', label: 'Isi Bensin (+50%)', price: 5000,
            left: 79.5, top: 47, width: 15, height: 32, tagKind: 'price',
            onAct: () => _povBuyGenericItem('Bengkel Jaya', 'Isi Bensin Eceran (+50%)', 5000, () => {
              if (typeof G.vehicleState !== 'undefined') {
                G.vehicleState.fuel = Math.min(100, (G.vehicleState.fuel || 0) + 50);
                G.vehicleState.emptyWarned = false;
                if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState();
                if (typeof G.updateBeatDragHud === 'function') G.updateBeatDragHud();
              }
            }, 'Bensin masuk di Bengkel Jaya! BBM +50%')
          },
          {
            id: 'bk_npc', label: 'Bang Jaya', price: 0,
            left: 37, top: 17, width: 26, height: 44, tagKind: 'npc',
            onAct: () => _povShowBubble('Halo Mas! BeAT Drag siap di-upgrade biar makin ngebut narik KosJek. Klik part atau jerigen bensin langsung ya!', false)
          }
        ]
      }
    }; G.POV_HOTSPOT_DATA = POV_HOTSPOT_DATA;

    const povShopState = {
      active: null, // 'kopdes' | 'mbg' | 'warung' | 'bakso' | 'gorengan' | 'bengkel' | null
      bubbleTimer: null,
      lastClickedBtn: null,
      cart: [],
      receiptOpen: true
    }; G.povShopState = povShopState;

    function _povFmtRp(val) {
      return 'Rp ' + Math.max(0, Math.round(val || 0)).toLocaleString('id-ID');
    }

    function _povComputeCutoutBg(hs, imgUri) {
      const w = Math.max(1, Number(hs.width) || 10);
      const h = Math.max(1, Number(hs.height) || 10);
      const l = Number(hs.left) || 0;
      const t = Number(hs.top) || 0;
      const sizeX = (10000 / w).toFixed(4) + '%';
      const sizeY = (10000 / h).toFixed(4) + '%';
      const posX = (w >= 99.9 ? 0 : (l / (100 - w)) * 100).toFixed(4) + '%';
      const posY = (h >= 99.9 ? 0 : (t / (100 - h)) * 100).toFixed(4) + '%';
      return {
        image: imgUri ? `url("${imgUri}")` : 'none',
        size: `${sizeX} ${sizeY}`,
        position: `${posX} ${posY}`
      };
    }

    function _povPlayKresekSfx() {
      if (G.sfx && typeof G.sfx.play === 'function') {
        G.sfx.play('money.plastic_bag', {
          fallback: () => {
            if (typeof G.playTone !== 'function') return;
            G.playTone(320, 0.045, 'triangle', 0.04);
            setTimeout(() => G.playTone(510, 0.055, 'sine', 0.035), 40);
          }
        });
        return;
      }
      if (typeof G.playTone !== 'function') return;
      G.playTone(320, 0.045, 'triangle', 0.04);
      setTimeout(() => G.playTone(510, 0.055, 'sine', 0.035), 40);
    }

    function _povRenderReceipt() {
      const slip = document.getElementById('pov-receipt-slip');
      const linesEl = document.getElementById('pov-receipt-lines');
      const totalEl = document.getElementById('pov-receipt-total');
      const countEl = document.getElementById('pov-kresek-count');
      if (!slip || !linesEl || !totalEl || !countEl) return;

      const totalQty = povShopState.cart.reduce((acc, it) => acc + it.qty, 0);
      const totalCost = povShopState.cart.reduce((acc, it) => acc + it.cost, 0);

      countEl.textContent = String(totalQty);
      countEl.classList.toggle('has-items', totalQty > 0);

      if (totalQty === 0) {
        linesEl.innerHTML = '';
        totalEl.textContent = 'Rp 0';
        slip.classList.remove('show');
        return;
      }

      linesEl.innerHTML = '';
      const visible = povShopState.cart.slice(-5);
      for (let i = 0; i < visible.length; i++) {
        const it = visible[i];
        const row = document.createElement('div');
        row.className = 'pov-receipt-row';
        const nm = document.createElement('span');
        nm.className = 'pov-receipt-name';
        nm.textContent = `${it.qty}× ${it.name}`;
        const pr = document.createElement('span');
        pr.className = 'pov-receipt-price' + (it.isFree ? ' free' : '');
        pr.textContent = it.isFree ? 'GRATIS' : _povFmtRp(it.cost).replace('Rp ', '');
        row.appendChild(nm);
        row.appendChild(pr);
        linesEl.appendChild(row);
      }
      linesEl.scrollTop = linesEl.scrollHeight;
      totalEl.textContent = totalCost === 0 ? 'GRATIS' : _povFmtRp(totalCost);
      slip.classList.toggle('show', !!povShopState.receiptOpen);
    }

    function _povResetKasirDock(shopTitle) {
      povShopState.cart = [];
      povShopState.receiptOpen = true;
      povShopState.lastClickedBtn = null;
      const titleEl = document.getElementById('pov-receipt-title');
      if (titleEl) {
        const shortName = String(shopTitle || 'NOTA WARUNG').toUpperCase().slice(0, 18);
        titleEl.textContent = shortName;
      }
      _povRenderReceipt();
    }

    function _povAddCartItem(itemName, cost, isFree) {
      const existing = povShopState.cart.find((x) => x.name === itemName && x.isFree === !!isFree);
      if (existing) {
        existing.qty += 1;
        existing.cost += Math.max(0, cost || 0);
      } else {
        povShopState.cart.push({
          name: itemName,
          qty: 1,
          cost: Math.max(0, cost || 0),
          isFree: !!isFree
        });
      }
      povShopState.receiptOpen = true;
      _povRenderReceipt();
    }

    function _povFlyItemToKresek(btnEl, itemName, cost, isFree) {
      const bagEl = document.getElementById('pov-kresek-bag');
      const commitToBag = () => {
        if (bagEl) {
          bagEl.classList.remove('pov-kresek-catch');
          void bagEl.offsetWidth;
          bagEl.classList.add('pov-kresek-catch');
        }
        _povPlayKresekSfx();
        _povAddCartItem(itemName, cost, isFree);
      };

      if (!btnEl || !bagEl) {
        commitToBag();
        return;
      }

      const startRect = btnEl.getBoundingClientRect();
      const endRect = bagEl.getBoundingClientRect();
      if (startRect.width < 4 || startRect.height < 4 || endRect.width < 4) {
        commitToBag();
        return;
      }

      // Shelf grab dip feedback
      btnEl.classList.remove('pov-picked-dip');
      void btnEl.offsetWidth;
      btnEl.classList.add('pov-picked-dip');
      setTimeout(() => btnEl.classList.remove('pov-picked-dip'), 360);

      // Build flying cutout clone matching the exact photo region
      const cutoutSrc = btnEl.querySelector('.pov-cutout-img');
      const clone = document.createElement('div');
      clone.className = 'pov-flying-cutout';
      clone.style.left = startRect.left + 'px';
      clone.style.top = startRect.top + 'px';
      clone.style.width = startRect.width + 'px';
      clone.style.height = startRect.height + 'px';
      if (cutoutSrc) {
        clone.style.backgroundImage = cutoutSrc.style.backgroundImage;
        clone.style.backgroundSize = cutoutSrc.style.backgroundSize;
        clone.style.backgroundPosition = cutoutSrc.style.backgroundPosition;
      }
      document.body.appendChild(clone);

      const sx = startRect.left + startRect.width * 0.5;
      const sy = startRect.top + startRect.height * 0.5;
      const ex = endRect.left + endRect.width * 0.5;
      const ey = endRect.top + endRect.height * 0.34;
      const cx = (sx + ex) * 0.5;
      const cy = Math.min(sy, ey) - Math.max(115, Math.abs(ex - sx) * 0.26);

      const duration = 520;
      const t0 = performance.now();
      const spinDir = ex >= sx ? 1 : -1;

      function step(now) {
        const raw = Math.min(1, (now - t0) / duration);
        // Smooth ease-in-out cubic
        const u = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
        const inv = 1 - u;

        const x = inv * inv * sx + 2 * inv * u * cx + u * u * ex;
        const y = inv * inv * sy + 2 * inv * u * cy + u * u * ey;

        const dx = x - sx;
        const dy = y - sy;
        // Slight lift swell near apex, then shrink neatly into kresek mouth
        const arcLift = Math.sin(u * Math.PI);
        const scale = Math.max(0.20, (1.06 + arcLift * 0.14) * (1 - u * 0.78));
        const rot = spinDir * (-14 * arcLift + 26 * u);
        const opacity = raw > 0.80 ? Math.max(0, 1 - (raw - 0.80) / 0.20) : 1;

        clone.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
        clone.style.opacity = opacity.toFixed(3);

        if (raw < 1) {
          requestAnimationFrame(step);
        } else {
          clone.remove();
          commitToBag();
        }
      }
      requestAnimationFrame(step);
    }

    function _povSpawnPop(el, text) {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const fx = document.createElement('div');
      fx.className = 'pov-pop-fx';
      fx.textContent = text;
      fx.style.left = (r.left + r.width * 0.5) + 'px';
      fx.style.top = (r.top + r.height * 0.35) + 'px';
      document.body.appendChild(fx);
      el.classList.remove('pov-bounce');
      void el.offsetWidth;
      el.classList.add('pov-bounce');
      setTimeout(() => fx.remove(), 950);
    }

    function _povShowBubble(text, showCatalogBtn) {
      const bub = document.getElementById('pov-npc-bubble');
      const txt = document.getElementById('pov-npc-bubble-text');
      const btn = document.getElementById('pov-npc-bubble-action');
      if (!bub || !txt) return;
      txt.textContent = text;
      if (btn) btn.style.display = 'none';
      bub.classList.add('show');
      if (povShopState.bubbleTimer) clearTimeout(povShopState.bubbleTimer);
      povShopState.bubbleTimer = setTimeout(() => { bub.classList.remove('show'); }, 5200);
    }

    function _povSpend(shopKey, amount, label) {
      const rules = (typeof G.getPaymentRules === 'function')
        ? G.getPaymentRules(shopKey)
        : { allowed: ['cash', 'qris'], qrisActive: true };
      if (typeof G.pay === 'function') {
        const res = G.pay(amount, {
          allowed: rules.allowed,
          preferred: rules.allowed.includes('qris') ? 'qris' : 'cash',
          label,
          source: shopKey || 'pov_shop'
        });
        if (!res.ok) {
          G.playTone(220, 0.12, 'sawtooth', 0.05);
          const hint = rules.allowed.includes('qris')
            ? `Uang kurang (${_povFmtRp(amount)})`
            : 'Tunai kurang · Tarik di ATM/Bank Zona 4';
          G.showToast(hint);
          return { ok: false, method: null };
        }
        return { ok: true, method: res.method };
      }
      if (G.sim.money < amount) {
        G.playTone(220, 0.12, 'sawtooth', 0.05);
        G.showToast(`Uang kurang (${_povFmtRp(amount)})`);
        return { ok: false, method: null };
      }
      G.sim.money -= amount;
      G.sim.spentToday = (G.sim.spentToday || 0) + amount;
      return { ok: true, method: 'cash' };
    }

    function _syncV19WalletEl(el, shopKey) {
      if (!el) return;
      const rules = (typeof G.getPaymentRules === 'function')
        ? G.getPaymentRules(shopKey)
        : { allowed: ['cash', 'qris'], qrisActive: true };
      const cashOnly = !rules.qrisActive;
      // Hide redundant generic wallet SVG beside the pill when showing our two icons
      const prev = el.previousElementSibling;
      if (prev && prev.tagName && prev.tagName.toLowerCase() === 'svg') {
        prev.style.display = 'none';
      }
      if (typeof G.formatWalletPillsHTML === 'function') {
        if (typeof G.reconcileWalletWithSim === 'function') G.reconcileWalletWithSim();
        const sig = `${G.wallet.cash}|${G.wallet.bank}|${cashOnly ? 1 : 0}`;
        if (el.dataset.walletSig !== sig) {
          el.dataset.walletSig = sig;
          el.innerHTML = G.formatWalletPillsHTML({ cashOnly, iconSize: 13, cashColor: '#4ade80', bankColor: '#38bdf8' });
          el.title = cashOnly
            ? `Tunai Saja: ${_povFmtRp(G.wallet.cash)} (Klik buka KosPay)`
            : `Tunai: ${_povFmtRp(G.wallet.cash)} · Bank/QRIS: ${_povFmtRp(G.wallet.bank)} (Klik buka KosPay)`;
        }
      } else {
        const v = Number(G.sim.money) || 0;
        el.textContent = v >= 1000000000
          ? ('Rp ' + (v / 1000000000).toFixed(1).replace(/\.0$/, '') + 'M')
          : ('Rp ' + Math.round(v).toLocaleString('id-ID'));
      }
      if (!el.dataset.kospayClickBound) {
        el.dataset.kospayClickBound = '1';
        el.style.cursor = 'pointer';
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          if (typeof G.openGtaPhone === 'function') G.openGtaPhone('kospay', null, true);
        });
      }
    }

    function _povCheckout(shopKey, shopLabel, amount, itemName, onPaid) {
      const rules = (typeof G.getPaymentRules === 'function')
        ? G.getPaymentRules(shopKey)
        : { allowed: ['cash', 'qris'], qrisActive: true };
      // ALWAYS show interactive confirmation sheet (Cash-only shops show Confirm Cash, QRIS shops show Cash vs Scan QRIS)
      if (typeof G.openPaymentPicker === 'function') {
        G.openPaymentPicker({
          shopKey,
          shopName: shopLabel,
          itemName,
          amount,
          allowed: rules.allowed,
          onPaid: (method) => {
            if (typeof G.pay === 'function') {
              const payRes = G.pay(amount, {
                allowed: [method],
                preferred: method,
                label: itemName,
                source: shopKey || 'pov_shop'
              });
              if (!payRes.ok) {
                G.showToast(payRes.reason || 'Pembayaran gagal.');
                return;
              }
              if (typeof onPaid === 'function') onPaid(payRes.method);
            } else if (typeof onPaid === 'function') {
              onPaid(method);
            }
          }
        });
        return true;
      }
      const res = _povSpend(shopKey, amount, itemName);
      if (res.ok && typeof onPaid === 'function') onPaid(res.method);
      return res.ok;
    }

    function _povBuyKopdesItem(name, price, applyFn, msg, btnEl) {
      const _tBtn = btnEl || povShopState.lastClickedBtn;
      return _povCheckout('kopdes', 'Kopdes Merah Putih', price, name, (method) => {
        applyFn();
        if (typeof G.logPhoneTx === 'function') G.logPhoneTx(`Kopdes · ${name}${method === 'qris' ? ' (QRIS)' : ' (Tunai)'}`, price, 'out', { sender: 'Kopdes Merah Putih' });
        if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
        G.playTone(660, 0.07, 'triangle', 0.06);
        setTimeout(() => G.playTone(880, 0.10, 'triangle', 0.06), 70);
        G.showToast(`${msg} · ${method === 'qris' ? 'QRIS ✓' : 'Tunai'}`);
        if (_tBtn) _povSpawnPop(_tBtn, `-${_povFmtRp(price)}`);
        _povFlyItemToKresek(_tBtn, name, price, false);
        syncPovShopHud();
      });
    }

    function _povBuyGenericItem(shopLabel, name, price, applyFn, msg, btnEl) {
      const _socDisc = (window.SocialSystem && typeof window.SocialSystem.getShopDiscountPct === 'function')
        ? window.SocialSystem.getShopDiscountPct(shopLabel) : 0;
      const _finalPrice = _socDisc > 0 ? Math.max(1000, Math.round((price * (1 - _socDisc)) / 500) * 500) : price;
      const _shopKey = povShopState.active || 'warung';
      const _tBtn = btnEl || povShopState.lastClickedBtn;
      return _povCheckout(_shopKey, shopLabel, _finalPrice, name, (method) => {
        applyFn();
        if (window.SocialSystem && typeof window.SocialSystem.onShopPurchase === 'function') {
          window.SocialSystem.onShopPurchase(shopLabel, _socDisc);
        }
        if (typeof G.logPhoneTx === 'function') G.logPhoneTx(`${shopLabel} · ${name}${method === 'qris' ? ' (QRIS)' : ' (Tunai)'}`, _finalPrice, 'out', { sender: shopLabel });
        if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
        G.playTone(660, 0.07, 'triangle', 0.06);
        setTimeout(() => G.playTone(880, 0.10, 'triangle', 0.06), 70);
        G.showToast(`${msg} · ${method === 'qris' ? 'QRIS ✓' : 'Tunai'}`);
        if (_tBtn) _povSpawnPop(_tBtn, `-${_povFmtRp(_finalPrice)}`);
        _povFlyItemToKresek(_tBtn, name, _finalPrice, false);
        syncPovShopHud();
      });
    }

    function _povBuyTuneUp(tuneId, btnEl, onDone, targetVehId) {
      const vm = G.vehicleMods;
      const vehId = targetVehId || (vm ? vm.getActiveVehicleId() : 'beat');
      const prof = vm ? vm.getVehicleProfile(vehId) : { id: 'beat', name: 'BeAT Drag Kos', isCar: false };
      const partDef = vm && vm.TUNE_PART_BASE ? vm.TUNE_PART_BASE[tuneId] : null;
      const cat = (typeof G.BEAT_DRAG_TUNE_CATALOG !== 'undefined') ? G.BEAT_DRAG_TUNE_CATALOG : [];
      const tu = cat.find((x) => x.id === tuneId);
      if (!tu && !partDef) return false;
      const partName = partDef ? (prof.isCar ? partDef.carName : partDef.name) : tu.name;
      const partPrice = vm ? vm.getTunePartPrice(vehId, tuneId) : tu.price;
      const mods = vm ? vm.getVehicleMods(vehId) : null;
      const alreadyOwned = mods ? !!(mods.tuneUps && mods.tuneUps[tuneId]) : !!(G.vehicleState && G.vehicleState.tuneUps && G.vehicleState.tuneUps[tuneId]);
      if (alreadyOwned) {
        G.playTone(440, 0.06, 'sine', 0.04);
        G.showToast(`${partName} sudah terpasang di ${prof.name}!`);
        return false;
      }
      const _tBtn = btnEl || povShopState.lastClickedBtn;
      return _povCheckout('bengkel', 'Bengkel Jaya', partPrice, `${partName} (${prof.name})`, (method) => {
        if (vm) {
          vm.setTunePart(vehId, tuneId, true);
        } else if (typeof G.vehicleState !== 'undefined') {
          if (!G.vehicleState.tuneUps) G.vehicleState.tuneUps = { cvt: false, injeksi: false, ban: false, knalpot: false };
          G.vehicleState.tuneUps[tuneId] = true;
          if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState();
        }
        if (typeof G.updateBeatDragHud === 'function') G.updateBeatDragHud();
        if (typeof G.logPhoneTx === 'function') G.logPhoneTx(`Bengkel · ${partName} (${prof.name})${method === 'qris' ? ' · QRIS' : ' · Tunai'}`, partPrice, 'out', { sender: 'Bengkel Jaya' });
        if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
        if (G.sfx && typeof G.sfx.play === 'function') {
          G.sfx.play('vehicle.ratchet');
        } else {
          G.playTone(523.25, 0.08, 'triangle', 0.07);
          setTimeout(() => G.playTone(783.99, 0.12, 'triangle', 0.07), 80);
        }
        G.showToast(`${partName} terpasang di ${prof.name}!`);
        if (_tBtn) _povSpawnPop(_tBtn, 'TERPASANG ✓');
        _povFlyItemToKresek(_tBtn, partName, partPrice, false);
        const _shopCfg = POV_HOTSPOT_DATA[povShopState.active];
        const _titleEl = document.getElementById('pov-receipt-title');
        if (_titleEl) {
          _titleEl.textContent = String((_shopCfg && _shopCfg.title) || 'Bengkel Jaya').toUpperCase().slice(0, 18);
        }
        _renderPovHotspots();
        syncPovShopHud();
        if (typeof onDone === 'function') onDone(method, partName, prof);
      });
    }

    function _povBuyBoreUp(targetVehId, onDone) {
      const vm = G.vehicleMods;
      if (!vm) return false;
      const vehId = targetVehId || vm.getActiveVehicleId();
      const perf = vm.getVehiclePerf(vehId);
      const prof = perf.profile;
      if (!perf.nextBoreUpInfo) {
        G.playTone(440, 0.06, 'sine', 0.04);
        G.showToast(`${prof.name} sudah MAX Stage 4!`);
        return false;
      }
      const nextSt = perf.nextBoreUpInfo;
      const stageTitle = prof.isCar ? nextSt.carTitle : nextSt.motoTitle;
      const price = perf.nextBoreUpPrice;
      return _povCheckout('bengkel', 'Bengkel Jaya', price, `${stageTitle} (${prof.name})`, (method) => {
        const res = vm.upgradeBoreUp(vehId);
        if (!res.ok) return;
        if (typeof G.updateBeatDragHud === 'function') G.updateBeatDragHud();
        if (typeof G.logPhoneTx === 'function') G.logPhoneTx(`Bengkel · ${stageTitle} (${prof.name})${method === 'qris' ? ' · QRIS' : ' · Tunai'}`, price, 'out', { sender: 'Bengkel Jaya' });
        if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
        if (G.sfx && typeof G.sfx.play === 'function') {
          G.sfx.play('vehicle.ratchet');
          setTimeout(() => G.sfx.play('vehicle.rev', { vol: 0.85 }), 160);
        } else {
          G.playTone(330, 0.07, 'sawtooth', 0.06);
          setTimeout(() => G.playTone(523.25, 0.09, 'triangle', 0.07), 70);
          setTimeout(() => G.playTone(880, 0.14, 'triangle', 0.08), 150);
        }
        G.showToast(`${prof.name} naik ${stageTitle}!`);
        _renderPovHotspots();
        syncPovShopHud();
        if (typeof onDone === 'function') onDone(method, stageTitle, prof, res.stage);
      });
    }

    function _povClaimMbgMeal(name, hungerAdd, moodAdd, energyAdd, btnEl) {
      const isFree = (typeof G.getMbgFreeQuotaAvailable === 'function') ? G.getMbgFreeQuotaAvailable() : false;
      const cost = isFree ? 0 : 12000;
      const _tBtn = btnEl || povShopState.lastClickedBtn;
      const finishMeal = (method) => {
        if (isFree && typeof G.consumeMbgFreeQuota === 'function') G.consumeMbgFreeQuota();
        G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + hungerAdd);
        G.sim.mood = Math.min(100, (G.sim.mood || 0) + moodAdd);
        G.sim.energy = Math.min(100, (G.sim.energy || 0) + energyAdd);
        if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
        G.playTone(587.33, 0.08, 'triangle', 0.06);
        setTimeout(() => G.playTone(880, 0.12, 'triangle', 0.07), 85);
        G.showToast(isFree
          ? `Makan GRATIS MBG diambil: ${name}! Lapar +${hungerAdd}%, Mood +${moodAdd}%`
          : `${name} dibeli (${_povFmtRp(cost)}) · ${method === 'qris' ? 'QRIS ✓' : 'Tunai'}`
        );
        if (_tBtn) _povSpawnPop(_tBtn, isFree ? 'GRATIS +Makan!' : `-${_povFmtRp(cost)}`);
        _povFlyItemToKresek(_tBtn, name, cost, isFree);
        _renderPovHotspots();
        syncPovShopHud();
      };
      if (isFree) { finishMeal('free'); return true; }
      return _povCheckout('mbg', 'Dapur Sentra MBG', cost, name, finishMeal);
    }

    function _povBuyMbgSnack(name, price, hungerAdd, moodAdd, energyAdd, btnEl) {
      const _tBtn = btnEl || povShopState.lastClickedBtn;
      return _povCheckout('mbg', 'Dapur Sentra MBG', price, name, (method) => {
        G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + hungerAdd);
        G.sim.mood = Math.min(100, (G.sim.mood || 0) + moodAdd);
        G.sim.energy = Math.min(100, (G.sim.energy || 0) + energyAdd);
        if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
        G.playTone(620, 0.07, 'triangle', 0.06);
        G.showToast(`${name}! Lapar +${hungerAdd}%, Mood +${moodAdd}% · ${method === 'qris' ? 'QRIS ✓' : 'Tunai'}`);
        if (_tBtn) _povSpawnPop(_tBtn, `-${_povFmtRp(price)}`);
        _povFlyItemToKresek(_tBtn, name, price, false);
        syncPovShopHud();
      });
    }

    function _renderPovHotspots() {
      const box = document.getElementById('pov-hotspots');
      if (!box || !povShopState.active) return;
      const cfg = POV_HOTSPOT_DATA[povShopState.active];
      if (!cfg) return;
      const isMbgFree = (typeof G.getMbgFreeQuotaAvailable === 'function') ? G.getMbgFreeQuotaAvailable() : false;
      box.innerHTML = '';

      for (let i = 0; i < cfg.hotspots.length; i++) {
        const hs = cfg.hotspots[i];
        const btn = document.createElement('button');
        btn.type = 'button';
        const isNpc = hs.tagKind === 'npc';
        btn.className = 'pov-hotspot ' + (isNpc ? 'pov-npc-hs' : 'pov-item-hs');
        btn.id = 'pov-hs-' + hs.id;
        btn.style.left = hs.left + '%';
        btn.style.top = hs.top + '%';
        btn.style.width = hs.width + '%';
        btn.style.height = hs.height + '%';

        if (!isNpc) {
          const shopImgObj = (typeof POV_SHOP_IMAGES !== 'undefined') ? POV_SHOP_IMAGES[povShopState.active] : null;
          const bgSpec = _povComputeCutoutBg(hs, shopImgObj ? shopImgObj.uri : '');
          const sh = document.createElement('span');
          sh.className = 'pov-cutout-shadow';
          const cut = document.createElement('span');
          cut.className = 'pov-cutout-img';
          cut.style.backgroundImage = bgSpec.image;
          cut.style.backgroundSize = bgSpec.size;
          cut.style.backgroundPosition = bgSpec.position;
          btn.appendChild(sh);
          btn.appendChild(cut);
        }

        let tagClass = 'pov-tag';
        let tagText = hs.label;
        if (povShopState.active === 'mbg' && hs.isMeal) {
          if (isMbgFree) {
            btn.classList.add('is-mbg-free');
            tagClass += ' free';
            tagText = `${hs.label} · GRATIS 1/1`;
          } else {
            tagClass += ' used';
            tagText = `${hs.label} · ${_povFmtRp(hs.price)}`;
          }
        } else if (hs.tuneId && typeof G.vehicleState !== 'undefined' && G.vehicleState.tuneUps && G.vehicleState.tuneUps[hs.tuneId]) {
          tagClass += ' used';
          tagText = `${hs.label} · TERPASANG ✓`;
        } else if (hs.tagKind === 'npc') {
          tagClass += ' npc';
          tagText = hs.label;
        } else {
          tagClass += ' price';
          tagText = `${hs.label} · ${_povFmtRp(hs.price)}`;
        }
        btn.setAttribute('aria-label', tagText);

        const tag = document.createElement('span');
        tag.className = tagClass;
        tag.textContent = tagText;
        btn.appendChild(tag);

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          povShopState.lastClickedBtn = btn;
          if (hs.id === 'kopdes_mie') _povBuyKopdesItem('Mi Instan 1 Pak (5×)', 15000, () => { G.sim.mie = (G.sim.mie || 0) + 5; }, '+5 Mi Instan masuk dapur!', btn);
          else if (hs.id === 'kopdes_minyak') _povBuyKopdesItem('Minyak Goreng / Sembako', 24000, () => { G.sim.susu = (G.sim.susu || 0) + 3; }, '+3 Susu/Sembako masuk kulkas!', btn);
          else if (hs.id === 'kopdes_beras') _povBuyKopdesItem('Paket Sembako Pokok', 42000, () => { G.sim.mie = (G.sim.mie || 0) + 3; G.sim.telur = (G.sim.telur || 0) + 3; G.sim.susu = (G.sim.susu || 0) + 2; }, 'Sembako Pokok (+3 Mi, +3 Telur, +2 Susu)!', btn);
          else if (hs.id === 'kopdes_galon') _povBuyKopdesItem('Air Galon Segar', 18000, () => { G.sim.energy = Math.min(100, (G.sim.energy || 0) + 25); G.sim.mood = Math.min(100, (G.sim.mood || 0) + 8); }, 'Air Galon! Energi +25%, Mood +8%', btn);
          else if (hs.id === 'kopdes_gas') _povBuyKopdesItem('Gas LPG 3kg', 22000, () => { G.sim.kwh = +((G.sim.kwh || 0) + 12).toFixed(2); G.sim.kwhLowWarned = false; if (typeof G.updateLampIntensities === 'function') G.updateLampIntensities(); }, 'Gas LPG 3kg terisi! Dapur +12 kWh', btn);
          else if (hs.id === 'mbg_nasi' || hs.id === 'mbg_ayam' || hs.id === 'mbg_ompreng') _povClaimMbgMeal(hs.label, 55, 15, 10, btn);
          else if (hs.id === 'mbg_sayur') _povClaimMbgMeal(hs.label, 50, 12, 8, btn);
          else if (hs.id === 'mbg_buah') _povBuyMbgSnack('Paket Buah & Susu Segar', 8000, 20, 18, 12, btn);
          else if (hs.tuneId) _povBuyTuneUp(hs.tuneId, btn);
          else if (typeof hs.onAct === 'function') hs.onAct(btn);
        });

        box.appendChild(btn);
      }
    }

    function syncPovShopHud() {
      if (!povShopState.active) return;
      const cfg = POV_HOTSPOT_DATA[povShopState.active];
      const titleEl = document.getElementById('pov-shop-title');
      const moneyEl = document.getElementById('pov-money');
      const quotaEl = document.getElementById('pov-mbg-quota');
      const kjBtn = document.getElementById('pov-kosjek-btn');

      if (titleEl && cfg) titleEl.textContent = cfg.title;
      const _rules = (typeof G.getPaymentRules === 'function') ? G.getPaymentRules(povShopState.active) : { allowed: ['cash', 'qris'], qrisActive: true };
      const _isCashOnly = !_rules.qrisActive;
      if (moneyEl) {
        if (typeof G.formatWalletPillsHTML === 'function') {
          if (typeof G.reconcileWalletWithSim === 'function') G.reconcileWalletWithSim();
          const _sig = `${G.wallet.cash}|${G.wallet.bank}|${_isCashOnly ? 1 : 0}`;
          if (moneyEl.dataset.walletSig !== _sig) {
            moneyEl.dataset.walletSig = _sig;
            moneyEl.innerHTML = G.formatWalletPillsHTML({ cashOnly: _isCashOnly, iconSize: 13, cashColor: '#15803d', bankColor: '#0369a1' });
            moneyEl.title = _isCashOnly
              ? `Hanya Tunai: ${_povFmtRp(G.wallet.cash)}`
              : `Tunai: ${_povFmtRp(G.wallet.cash)} · Bank/QRIS: ${_povFmtRp(G.wallet.bank)}`;
          }
        } else {
          moneyEl.textContent = _povFmtRp(G.sim.money);
        }
      }
      const notaHeadEl = document.getElementById('pov-nota-heading');
      const notaSubEl = document.getElementById('pov-nota-sub');
      const stat2El = document.getElementById('pov-stat-second');
      const stat3El = document.getElementById('pov-stat-third');
      if (notaHeadEl && cfg) notaHeadEl.textContent = cfg.title.toUpperCase();
      if (notaSubEl) {
        const subMap = {
          warung: 'Jl. Melati · Buka 24 Jam · Tanpa Ongkir',
          bakso: 'Gerobak Melati · Panas & Segar Langsung Santap',
          gorengan: 'Gerobak Melati · Hangat Baru Angkat',
          kopdes: 'Koperasi Desa Merah Putih · Sembako Hemat',
          mbg: 'Dapur Sentra MBG · Subsidi Makan Bergizi',
          bengkel: 'Bengkel Jaya Motor · BBM & Tune-Up BeAT Drag'
        };
        const _payBadge = _isCashOnly ? 'TUNAI SAJA' : 'TUNAI / QRIS';
        notaSubEl.textContent = `${subMap[povShopState.active] || 'Klik item di meja atau pilih langsung di nota'} · ${_payBadge}`;
      }
      if (stat2El) {
        if (povShopState.active === 'bengkel' && typeof G.vehicleState !== 'undefined') {
          stat2El.textContent = 'BBM: ' + Math.round(G.vehicleState.fuel || 0) + '%';
        } else {
          stat2El.textContent = 'Lapar: ' + Math.round(G.sim.hunger || 0) + '%';
        }
      }
      if (stat3El) {
        stat3El.textContent = 'Energi: ' + Math.round(G.sim.energy || 0) + '%';
      }
      if (typeof _renderPovNotaList === 'function') _renderPovNotaList();

      if (quotaEl) {
        if (povShopState.active === 'mbg') {
          const free = (typeof G.getMbgFreeQuotaAvailable === 'function') ? G.getMbgFreeQuotaAvailable() : false;
          quotaEl.style.display = 'inline-flex';
          quotaEl.className = 'pov-quota-pill' + (free ? '' : ' used');
          quotaEl.textContent = free ? 'GRATIS 1/1' : 'Sudah Diambil 0/1';
        } else {
          quotaEl.style.display = 'none';
        }
      }

      if (kjBtn) {
        const ord = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.activeOrder : null;
        const target = ord ? (ord.phase === 'pickup' ? ord.pickup : ord.dropoff) : null;
        if (ord && target && target.id === povShopState.active) {
          kjBtn.className = 'show' + (ord.phase === 'dropoff' ? ' dropoff' : '');
          kjBtn.textContent = ord.phase === 'pickup'
            ? `Jemput KosJek: ${ord.type === 'ride' ? ord.preset.name : ord.preset.item}`
            : `Selesaikan Antar KosJek di ${cfg.title}`;
        } else {
          kjBtn.className = '';
        }
      }
    }

    function _renderPovNotaList() {
      const listEl = document.getElementById('pov-nota-list');
      if (!listEl || !povShopState.active) return;
      const cfg = POV_HOTSPOT_DATA[povShopState.active];
      if (!cfg) return;
      const isMbgFree = (typeof G.getMbgFreeQuotaAvailable === 'function') ? G.getMbgFreeQuotaAvailable() : false;
      listEl.innerHTML = '';

      for (let i = 0; i < cfg.hotspots.length; i++) {
        const hs = cfg.hotspots[i];
        if (hs.tagKind === 'npc') continue;
        const card = document.createElement('div');
        card.className = 'rs-card';

        const isInstalled = !!(hs.tuneId && typeof G.vehicleState !== 'undefined' && G.vehicleState.tuneUps && G.vehicleState.tuneUps[hs.tuneId]);
        const isFreeNow = (povShopState.active === 'mbg' && hs.isMeal && isMbgFree);

        const info = document.createElement('div');
        info.className = 'rs-card-info';
        const h4 = document.createElement('h4');
        h4.textContent = hs.label;
        const p = document.createElement('p');
        if (isInstalled) {
          p.textContent = 'Upgrade sudah terpasang di BeAT Drag.';
        } else if (isFreeNow) {
          p.textContent = 'Jatah makan bergizi gratis hari ini (1/1).';
        } else if (povShopState.active === 'bengkel') {
          p.textContent = hs.tuneId ? 'Upgrade performa permanen motor.' : 'Isi ulang BBM motor langsung.';
        } else {
          p.textContent = 'Klik tombol atau langsung klik item di meja.';
        }
        info.appendChild(h4);
        info.appendChild(p);

        const act = document.createElement('div');
        act.className = 'rs-card-act';
        const priceEl = document.createElement('span');
        priceEl.className = 'rs-price';
        if (isInstalled) {
          priceEl.textContent = 'TERPASANG ✓';
          priceEl.style.color = '#1B7A4A';
        } else if (isFreeNow) {
          priceEl.textContent = 'GRATIS';
          priceEl.style.color = '#1B7A4A';
        } else {
          priceEl.textContent = _povFmtRp(hs.price);
        }

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rs-buy-btn';
        btn.textContent = isInstalled ? 'Aktif' : (isFreeNow ? 'Ambil' : (povShopState.active === 'bengkel' && hs.tuneId ? 'Pasang' : 'Beli'));
        if (isInstalled) btn.disabled = true;
        btn.addEventListener('click', () => {
          const hsBtn = document.getElementById('pov-hs-' + hs.id);
          if (hsBtn) {
            hsBtn.classList.add('pov-bounce');
            setTimeout(() => hsBtn.classList.remove('pov-bounce'), 180);
          }
          if (typeof hs.onAct === 'function') hs.onAct();
          _renderPovHotspots();
          syncPovShopHud();
        });

        act.appendChild(priceEl);
        act.appendChild(btn);
        card.appendChild(info);
        card.appendChild(act);
        listEl.appendChild(card);
      }
    }

    function openPovShop(shopKey) {
      const rawKey = String(shopKey || 'kopdes').replace(/_pov$/, '');
      const key = (POV_HOTSPOT_DATA[rawKey] && POV_SHOP_IMAGES[rawKey]) ? rawKey : 'kopdes';
      const ov = document.getElementById('pov-shop-overlay');
      const img = document.getElementById('pov-bg-img');
      if (!ov || !img) return;
      povShopState.active = key;
      ov.classList.toggle('v19-bakso-full', key === 'bakso');
      ov.classList.toggle('v19-warung-full', key === 'warung');
      ov.classList.toggle('v19-gorengan-full', key === 'gorengan');
      ov.classList.toggle('v19-kopdes-full', key === 'kopdes');
      ov.classList.toggle('v19-mbg-full', key === 'mbg');
      ov.classList.toggle('v19-bengkel-full', key === 'bengkel');
      if (key === 'bengkel') {
        if (typeof window._v19ResetBengkelSelection === 'function') window._v19ResetBengkelSelection();
        if (typeof window._v19SyncBengkelUi === 'function') window._v19SyncBengkelUi();
      }
      if (key === 'mbg' && typeof window._v19SyncMbgUi === 'function') window._v19SyncMbgUi();
      if (key === 'kopdes' && typeof window._v19SyncKopdesUi === 'function') window._v19SyncKopdesUi();
      if (key === 'gorengan' && typeof window._v19SyncGorenganUi === 'function') window._v19SyncGorenganUi();
      if (key === 'warung' && typeof window._v19SyncWarungUi === 'function') window._v19SyncWarungUi();
      if (key === 'bakso' && typeof window._v19SyncBaksoUi === 'function') window._v19SyncBaksoUi();
      img.src = POV_SHOP_IMAGES[key].uri;
      img.alt = POV_HOTSPOT_DATA[key].title;
      document.body.classList.add('pov-shop-active');
      ov.classList.add('open');
      ov.setAttribute('aria-hidden', 'false');
      if (G.sfx && typeof G.sfx.play === 'function' && (key === 'kopdes' || key === 'warung' || key === 'bengkel' || key === 'mbg')) {
        G.sfx.play('money.shop_bell', { vol: 0.78 });
      }
      _renderPovHotspots();
      syncPovShopHud();
      if (key === 'mbg') {
        const free = (typeof G.getMbgFreeQuotaAvailable === 'function') ? G.getMbgFreeQuotaAvailable() : false;
        _povShowBubble(free ? 'Jatah Makan Bergizi GRATIS 1/1 tersedia hari ini! Klik nampan atau ompreng.' : 'Jatah gratis hari ini sudah diambil (0/1). Porsi tambahan tetap tersedia murah!', false);
      } else {
        const greet = POV_HOTSPOT_DATA[key].greeting || `Klik barangnya langsung buat beli.`;
        _povShowBubble(greet, false);
      }
    }

    function closePovShop() {
      const ov = document.getElementById('pov-shop-overlay');
      const bub = document.getElementById('pov-npc-bubble');
      povShopState.active = null;
      if (povShopState.bubbleTimer) { clearTimeout(povShopState.bubbleTimer); povShopState.bubbleTimer = null; }
      if (bub) bub.classList.remove('show');
      document.body.classList.remove('pov-shop-active');
      if (ov) {
        ov.classList.remove('open');
        ov.classList.remove('v19-bakso-full');
        ov.classList.remove('v19-warung-full');
        ov.classList.remove('v19-gorengan-full');
        ov.classList.remove('v19-kopdes-full');
        ov.classList.remove('v19-mbg-full');
        ov.classList.remove('v19-bengkel-full');
        ov.setAttribute('aria-hidden', 'true');
      }
    }

    (function initPovShopEvents() {
      // v19.1.1: Full-screen Gerobak Bakso Mas Joko interactive controller (in-scope with sim & switchWorldZone)
      (function initV19BaksoUi() {
        const fbBtn = document.getElementById('fridge-pick-bakso');
        if (fbBtn) {
          fbBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const cnt = G.sim.baksoBungkus || 0;
            if (cnt <= 0) {
              G.playTone(220, 0.08, 'triangle', 0.05);
              G.showToast('Stok Bakso Bungkus kosong — beli mode Bungkus di Gerobak Bakso Mas Joko!');
              return;
            }
            G.sim.baksoBungkus = cnt - 1;
            const qb = document.getElementById('qty-bakso');
            if (qb) qb.textContent = String(G.sim.baksoBungkus);
            G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + 52);
            G.sim.mood   = Math.min(100, (G.sim.mood || 0) + 14);
            G.sim.energy = Math.min(100, (G.sim.energy || 0) + 4);
            G.playTone(540, 0.09, 'sine', 0.06);
            G.showToast('Bakso Mas Joko bungkus disantap! Lapar +52%, Mood +14%.');
            if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
          });
        }
        setInterval(() => {
          if (document.hidden || !document.body.classList.contains('pov-shop-active')) return;
          const qb = document.getElementById('qty-bakso');
          if (qb && typeof G.sim !== 'undefined') {
            const v = String(G.sim.baksoBungkus || 0);
            if (qb.textContent !== v) qb.textContent = v;
          }
        }, 500);
        const bgEl = document.getElementById('v19-bk-bg');
        if (bgEl) bgEl.src = "./game-assets/images/img_f4b85282ae27c7.webp";
        const racikState = { sambal: true, kecap: true, bawang: false, serve: 'dine' };
        const BAKSO_MENU = {
          bakso_urat:  { name: 'Bakso Komplit Urat', carryId: 'bakso',      price: 15000, hunger: 52, mood: 14, energy: 0,  isHot: true  },
          bakso_mie:   { name: 'Mie Ayam Bakso',     carryId: 'mie_ayam',   price: 17000, hunger: 58, mood: 16, energy: 0,  isHot: true  },
          bakso_kuah:  { name: 'Bakso Kuah Panas',   carryId: 'bakso_kuah', price: 15000, hunger: 45, mood: 12, energy: 4,  isHot: true  },
          bakso_esteh: { name: 'Es Teh Manis',       carryId: 'es_teh',     price: 5000,  hunger: 4,  mood: 6,  energy: 15, isHot: false }
        };
        function setSpeech(msg) {
          const el = document.getElementById('v19-bk-speech');
          if (el) el.textContent = msg;
        }
        window._v19SyncBaksoUi = function() {
          _syncV19WalletEl(document.getElementById('v19-bk-money'), 'bakso');
          const h = Math.round(Math.max(0, Math.min(100, G.sim.hunger || 0)));
          const e = Math.round(Math.max(0, Math.min(100, G.sim.energy || 0)));
          const hv = document.getElementById('v19-bk-hunger-val');
          const hb = document.getElementById('v19-bk-hunger-bar');
          const ev = document.getElementById('v19-bk-energy-val');
          const eb = document.getElementById('v19-bk-energy-bar');
          if (hv) hv.textContent = h + '%';
          if (hb) hb.style.width = h + '%';
          if (ev) ev.textContent = e + '%';
          if (eb) eb.style.width = e + '%';
          const origKj = document.getElementById('pov-kosjek-btn');
          const bkKj = document.getElementById('v19-bk-kosjek-btn');
          if (origKj && bkKj) {
            const vis = origKj.style.display !== 'none' && (origKj.textContent || '').trim().length > 0;
            bkKj.style.display = vis ? 'inline-flex' : 'none';
            if (vis) bkKj.textContent = origKj.textContent;
          }
        };
        function orderBaksoItem(itemId) {
          const item = BAKSO_MENU[itemId];
          if (!item) return;
          const snapServe = racikState.serve;
          const snapSambal = racikState.sambal;
          const snapKecap = racikState.kecap;
          const snapBawang = racikState.bawang;
          const carryId = item.carryId || 'bakso';
          if (snapServe === 'wrap' && typeof G.canCarryItem === 'function' && !G.canCarryItem(carryId, 1)) {
            G.playTone(220, 0.09, 'sine', 0.05);
            G.showToast('Tas penuh');
            return;
          }
          setSpeech('Tunai aja ya Mas.');
          _povCheckout('bakso', 'Bakso Mas Joko', item.price, item.name, () => {
            if (typeof G.logPhoneTx === 'function') G.logPhoneTx(item.name + ' (Mas Joko · Tunai)', item.price, 'out');
            G.playTone(520, 0.08, 'sine', 0.06);
            if (snapServe === 'wrap') {
              const res = typeof G.addCarryItem === 'function' ? G.addCarryItem(carryId, 1) : { ok: false };
              if (!res.ok && item.isHot) {
                G.sim.baksoBungkus = (G.sim.baksoBungkus || 0) + 1;
              }
              const lbl = res.storedIn === 'trunk' ? 'Masuk Bagasi' : 'Masuk Tas';
              setSpeech(item.isHot ? 'Nih Mas, bungkusannya.' : 'Nih Mas, es tehnya.');
              G.showToast(`${item.name} · ${lbl}`);
            } else {
              let addH = item.hunger, addM = item.mood, addE = item.energy;
              const extras = [];
              if (item.isHot) {
                if (snapSambal) { addM += 5; extras.push('Sambal'); }
                if (snapKecap)  { addE += 3; extras.push('Kecap'); }
                if (snapBawang) { addH += 4; extras.push('Bawang'); }
              }
              G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + addH);
              G.sim.mood   = Math.min(100, (G.sim.mood || 0) + addM);
              G.sim.energy = Math.min(100, (G.sim.energy || 0) + addE);
              const racikTxt = extras.length ? (' + ' + extras.join(', ')) : '';
              setSpeech('Mantap! ' + item.name + racikTxt + ' hangat langsung disantap. Nambah lagi Mas?');
              const statParts = [];
              if (addH > 0) statParts.push('Lapar +' + addH + '%');
              if (addE > 0) statParts.push('Energi +' + addE + '%');
              if (addM > 0) statParts.push('Mood +' + addM + '%');
              G.showToast(item.name + racikTxt + '! ' + statParts.join(', ') + ' · Tunai');
            }
            if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
            if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
            window._v19SyncBaksoUi();
          });
        }
        const ui = document.getElementById('v19-bakso-ui');
        if (ui) {
          ui.querySelectorAll('[data-bk-order]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              orderBaksoItem(btn.getAttribute('data-bk-order'));
            });
          });
          ui.querySelectorAll('[data-racik]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              const k = btn.getAttribute('data-racik');
              racikState[k] = !racikState[k];
              btn.classList.toggle('active', racikState[k]);
              G.playTone(440, 0.04, 'sine', 0.04);
              const on = [];
              if (racikState.sambal) on.push('Sambal Pedas');
              if (racikState.kecap) on.push('Kecap Manis');
              if (racikState.bawang) on.push('Bawang Goreng');
              setSpeech(on.length ? ('Racikan siap: ' + on.join(' + ') + ' gratis! Tinggal pilih mangkoknya.') : 'Polosan tanpa racikan? Oke siap Mas, langsung pilih mangkoknya!');
            });
          });
          ui.querySelectorAll('[data-serve]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              racikState.serve = btn.getAttribute('data-serve');
              ui.querySelectorAll('[data-serve]').forEach((b) => b.classList.toggle('active', b === btn));
              G.playTone(400, 0.04, 'sine', 0.04);
              setSpeech(racikState.serve === 'wrap' ? 'Mode Bungkus aktif — pesanan langsung masuk stok kamar ya Mas!' : 'Mode Makan Sini aktif — langsung santap panas-panas di gerobak!');
            });
          });
          const closeBtn = document.getElementById('v19-bk-close');
          if (closeBtn) closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            G.switchWorldZone('street');
          });
          const bkKj = document.getElementById('v19-bk-kosjek-btn');
          if (bkKj) bkKj.addEventListener('click', (e) => {
            e.stopPropagation();
            const origKj = document.getElementById('pov-kosjek-btn');
            if (origKj) origKj.click();
            setTimeout(window._v19SyncBaksoUi, 120);
          });
        }
      })();
      // v19.2: Full-screen Warung Madura 24 Jam interactive controller (in-scope with sim & switchWorldZone)
      (function initV19WarungUi() {
        const bgEl = document.getElementById('v19-wm-bg');
        if (bgEl) bgEl.src = "./game-assets/images/img_0e470cc77eee87.webp";
        let wmMult = 1;
        const WM_ITEMS = {
          wm_kopi:  { name: 'Kopi Sachet (2x)',   price: 10000, tag: '+2 Kopi',       carry: (m) => [['kopi', 2 * m]], apply: (m) => { G.sim.kopi  = (G.sim.kopi  || 0) + 2 * m; } },
          wm_mie:   { name: 'Mi Instan / Pop Mie', price: 7500,  tag: '+2 Mi',         carry: (m) => [['mie', 2 * m]], apply: (m) => { G.sim.mie   = (G.sim.mie   || 0) + 2 * m; } },
          wm_teh:   { name: 'Teh Botol Dingin',    price: 5000,  tag: '+18% Energi',   carry: null, apply: (m) => { G.sim.energy = Math.min(100, (G.sim.energy || 0) + 18 * m); G.sim.mood = Math.min(100, (G.sim.mood || 0) + 6 * m); } },
          wm_telur: { name: 'Telur & Gorengan',    price: 11000, tag: '+2 Telur',      carry: (m) => [['telur', 2 * m], ['gorengan', 1 * m]], apply: (m) => { G.sim.telur = (G.sim.telur || 0) + 2 * m; G.sim.snack = (G.sim.snack || 0) + 1 * m; } }
        };
        function setWmSpeech(msg) {
          const el = document.getElementById('v19-wm-speech');
          if (el) el.textContent = msg;
        }
        function updateWmPrices() {
          Object.keys(WM_ITEMS).forEach((k) => {
            const it = WM_ITEMS[k];
            const el = document.querySelector('[data-wm-meta="' + k + '"]');
            if (el) {
              const tot = it.price * wmMult;
              const qtyTag = wmMult > 1 ? (wmMult + '× ' + it.tag) : it.tag;
              el.textContent = qtyTag + ' • Rp ' + tot.toLocaleString('id-ID');
            }
          });
        }
        window._v19SyncWarungUi = function() {
          _syncV19WalletEl(document.getElementById('v19-wm-money'), 'warung');
          const h = Math.round(Math.max(0, Math.min(100, G.sim.hunger || 0)));
          const e = Math.round(Math.max(0, Math.min(100, G.sim.energy || 0)));
          const hv = document.getElementById('v19-wm-hunger-val');
          const hb = document.getElementById('v19-wm-hunger-bar');
          const ev = document.getElementById('v19-wm-energy-val');
          const eb = document.getElementById('v19-wm-energy-bar');
          if (hv) hv.textContent = h + '%';
          if (hb) hb.style.width = h + '%';
          if (ev) ev.textContent = e + '%';
          if (eb) eb.style.width = e + '%';
          const sk = document.getElementById('v19-wm-st-kopi');
          const sm = document.getElementById('v19-wm-st-mie');
          const st = document.getElementById('v19-wm-st-telur');
          const ss = document.getElementById('v19-wm-st-snack');
          if (sk) sk.textContent = String(G.sim.kopi || 0);
          if (sm) sm.textContent = String(G.sim.mie || 0);
          if (st) st.textContent = String(G.sim.telur || 0);
          if (ss) ss.textContent = String(G.sim.snack || 0);
          updateWmPrices();
          const origKj = document.getElementById('pov-kosjek-btn');
          const wmKj = document.getElementById('v19-wm-kosjek-btn');
          if (origKj && wmKj) {
            const vis = origKj.style.display !== 'none' && (origKj.textContent || '').trim().length > 0;
            wmKj.style.display = vis ? 'inline-flex' : 'none';
            if (vis) wmKj.textContent = origKj.textContent;
          }
        };
        function buyWmItem(id) {
          const it = WM_ITEMS[id];
          if (!it) return;
          const snapMult = wmMult;
          const cost = it.price * snapMult;
          const label = it.name + (snapMult > 1 ? ' ×' + snapMult : '');
          const carryList = (it.carry && typeof G.canCarryItem === 'function') ? it.carry(snapMult) : null;
          if (carryList && typeof G.canCarryBundle === 'function' ? !G.canCarryBundle(carryList) : (carryList && !carryList.every(([cid, q]) => G.canCarryItem(cid, q)))) {
            G.playTone(220, 0.09, 'sine', 0.05);
            G.showToast('Tas penuh');
            return;
          }
          setWmSpeech('Tunai aja ya Mas.');
          _povCheckout('warung', 'Warung Madura', cost, label, () => {
            if (typeof G.logPhoneTx === 'function') G.logPhoneTx(label + ' (Warung Madura · Tunai)', cost, 'out');
            G.playTone(520, 0.08, 'sine', 0.06);
            if (carryList && typeof G.addCarryItem === 'function') {
              let dest = 'Tas';
              carryList.forEach(([cid, q]) => {
                const r = G.addCarryItem(cid, q);
                if (r.storedIn === 'trunk') dest = 'Bagasi';
              });
              setWmSpeech('Siap, udah dibungkus.');
              G.showToast(`Masuk ${dest} · Tunai`);
            } else {
              it.apply(snapMult);
              setWmSpeech('Segerrr!');
              G.showToast('Energi +' + (18 * snapMult) + '% · Tunai');
            }
            if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
            if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
            window._v19SyncWarungUi();
          });
        }
        const ui = document.getElementById('v19-warung-ui');
        if (ui) {
          ui.querySelectorAll('[data-wm-buy]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              buyWmItem(btn.getAttribute('data-wm-buy'));
            });
          });
          ui.querySelectorAll('[data-wm-mult]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              wmMult = Number(btn.getAttribute('data-wm-mult')) || 1;
              ui.querySelectorAll('[data-wm-mult]').forEach((b) => b.classList.toggle('active', b === btn));
              G.playTone(430, 0.04, 'sine', 0.04);
              updateWmPrices();
              setWmSpeech(wmMult === 3 ? 'Mode 3x Borong aktif! Sekali klik langsung stok banyak buat kos.' : 'Mode belanja satuan 1x aktif — tinggal pilih barangnya Mas.');
            });
          });
          const closeBtn = document.getElementById('v19-wm-close');
          if (closeBtn) closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            G.switchWorldZone('street');
          });
          const wmKj = document.getElementById('v19-wm-kosjek-btn');
          if (wmKj) wmKj.addEventListener('click', (e) => {
            e.stopPropagation();
            const origKj = document.getElementById('pov-kosjek-btn');
            if (origKj) origKj.click();
            setTimeout(window._v19SyncWarungUi, 120);
          });
        }
      })();
      // v19.3: Full-screen Gerobak Gorengan Ibu interactive controller (in-scope with sim & switchWorldZone)
      (function initV19GorenganUi() {
        const bgEl = document.getElementById('v19-gr-bg');
        if (bgEl) bgEl.src = "./game-assets/images/img_4a53893306483b.webp";
        let grMode = 'dine';
        const grExtras = { rawit: true, kacang: false, kecap: false };
        const GR_ITEMS = {
          gr_pisang:  { name: 'Pisang Goreng (5x)',    carryId: 'pisang_goreng', price: 6000,  hunger: 24, mood: 10, snackAdd: 1 },
          gr_bakwan:  { name: 'Bakwan Sayur (5x)',     carryId: 'bakwan',        price: 6000,  hunger: 26, mood: 8,  snackAdd: 1 },
          gr_tahu:    { name: 'Tahu Isi (5x)',         carryId: 'tahu_isi',      price: 6000,  hunger: 28, mood: 9,  snackAdd: 1 },
          gr_mendoan: { name: 'Tempe Mendoan + Rawit', carryId: 'gorengan',      price: 10000, hunger: 38, mood: 12, snackAdd: 1 }
        };
        function setGrSpeech(msg) {
          const el = document.getElementById('v19-gr-speech');
          if (el) el.textContent = '“' + msg + '”';
        }
        function updateGrBonusLabels() {
          const extraH = grExtras.kacang ? 4 : 0;
          Object.keys(GR_ITEMS).forEach((k) => {
            const it = GR_ITEMS[k];
            const el = document.querySelector('[data-gr-bonus="' + k + '"]');
            if (el) {
              el.textContent = grMode === 'takeaway'
                ? ('+' + it.snackAdd + ' Camilan Kulkas')
                : ('+' + (it.hunger + extraH) + '% Lapar');
            }
          });
        }
        window._v19SyncGorenganUi = function() {
          _syncV19WalletEl(document.getElementById('v19-gr-money'), 'gorengan');
          const h = Math.round(Math.max(0, Math.min(100, G.sim.hunger || 0)));
          const e = Math.round(Math.max(0, Math.min(100, G.sim.energy || 0)));
          const hv = document.getElementById('v19-gr-hunger-val');
          const hb = document.getElementById('v19-gr-hunger-bar');
          const ev = document.getElementById('v19-gr-energy-val');
          const eb = document.getElementById('v19-gr-energy-bar');
          if (hv) hv.textContent = h + '%';
          if (hb) hb.style.width = h + '%';
          if (ev) ev.textContent = e + '%';
          if (eb) eb.style.width = e + '%';
          updateGrBonusLabels();
          const origKj = document.getElementById('pov-kosjek-btn');
          const grKj = document.getElementById('v19-gr-kosjek-btn');
          if (origKj && grKj) {
            const vis = origKj.style.display !== 'none' && (origKj.textContent || '').trim().length > 0;
            grKj.style.display = vis ? 'inline-flex' : 'none';
            if (vis) grKj.textContent = origKj.textContent;
          }
        };
        function buyGrItem(id) {
          const it = GR_ITEMS[id];
          if (!it) return;
          const snapMode = grMode;
          const snapExtras = { ...grExtras };
          const grCarryId = it.carryId || 'gorengan';
          if (snapMode === 'takeaway' && typeof G.canCarryItem === 'function' && !G.canCarryItem(grCarryId, it.snackAdd)) {
            G.playTone(220, 0.09, 'sine', 0.05);
            G.showToast('Tas penuh');
            return;
          }
          setGrSpeech('Tunai aja ya Nak.');
          _povCheckout('gorengan', 'Ibu Gorengan', it.price, it.name, () => {
            if (typeof G.logPhoneTx === 'function') G.logPhoneTx(it.name + (snapMode === 'takeaway' ? ' (Bungkus)' : '') + ' — Gorengan Ibu (Tunai)', it.price, 'out');
            G.playTone(540, 0.08, 'sine', 0.06);
            const extrasList = [];
            if (snapExtras.rawit) extrasList.push('Cabe Rawit');
            if (snapExtras.kacang) extrasList.push('Saus Kacang');
            if (snapExtras.kecap) extrasList.push('Kecap Pedas');
            const extraTxt = extrasList.length ? (' + ' + extrasList.join(', ')) : '';
            if (snapMode === 'takeaway') {
              const r = typeof G.addCarryItem === 'function' ? G.addCarryItem(grCarryId, it.snackAdd) : { ok: false };
              if (!r.ok) G.sim.snack = (G.sim.snack || 0) + it.snackAdd;
              const lbl = r.storedIn === 'trunk' ? 'Masuk Bagasi' : 'Masuk Tas';
              setGrSpeech('Nih Nak, udah dibungkus.');
              G.showToast(`${it.name} · ${lbl}`);
            } else {
              const addH = it.hunger + (snapExtras.kacang ? 4 : 0);
              const addM = it.mood + (snapExtras.rawit ? 3 : 0);
              const addE = snapExtras.kecap ? 3 : 0;
              G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + addH);
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + addM);
              if (addE > 0) G.sim.energy = Math.min(100, (G.sim.energy || 0) + addE);
              setGrSpeech('Enak kan Nak? ' + it.name + extraTxt + ' masih kriuk panas dari wajan!');
              G.showToast(it.name + extraTxt + '! Lapar +' + addH + '%, Mood +' + addM + '% · Tunai');
            }
            if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
            if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
            window._v19SyncGorenganUi();
          });
        }
        const ui = document.getElementById('v19-gorengan-ui');
        if (ui) {
          ui.querySelectorAll('[data-gr-buy]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              buyGrItem(btn.getAttribute('data-gr-buy'));
            });
          });
          ui.querySelectorAll('[data-gr-extra]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              const key = btn.getAttribute('data-gr-extra');
              grExtras[key] = !grExtras[key];
              btn.classList.toggle('active', grExtras[key]);
              btn.setAttribute('aria-pressed', grExtras[key] ? 'true' : 'false');
              G.playTone(460, 0.04, 'sine', 0.04);
              updateGrBonusLabels();
              const label = key === 'rawit' ? 'Cabe Rawit' : (key === 'kacang' ? 'Saus Kacang' : 'Kecap Pedas');
              setGrSpeech(grExtras[key] ? ('Siap Nak, Ibu tambahin ' + label + ' gratis ya!') : (label + ' dilepas dulu ya Nak.'));
            });
          });
          ui.querySelectorAll('[data-gr-mode]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              grMode = btn.getAttribute('data-gr-mode') || 'dine';
              ui.querySelectorAll('[data-gr-mode]').forEach((b) => b.classList.toggle('active', b === btn));
              G.playTone(430, 0.04, 'sine', 0.04);
              updateGrBonusLabels();
              setGrSpeech(grMode === 'takeaway' ? 'Siap dibungkus pakai kertas minyak, nanti masuk stok camilan kulkas kos ya Nak!' : 'Makan di sini aja Nak, mumpung masih kriuk hangat!');
            });
          });
          const closeBtn = document.getElementById('v19-gr-close');
          if (closeBtn) closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            G.switchWorldZone('street');
          });
          const grKj = document.getElementById('v19-gr-kosjek-btn');
          if (grKj) grKj.addEventListener('click', (e) => {
            e.stopPropagation();
            const origKj = document.getElementById('pov-kosjek-btn');
            if (origKj) origKj.click();
            setTimeout(window._v19SyncGorenganUi, 120);
          });
        }
      })();
      // v19.4: Full-screen Kopdes Merah Putih interactive controller (in-scope with sim & switchWorldZone)
      (function initV19KopdesUi() {
        const bgEl = document.getElementById('v19-kp-bg');
        if (bgEl) bgEl.src = "./game-assets/images/img_ec47fc66755b8f.webp";
        let kpMult = 1;
        const KP_ITEMS = {
          kp_mie:    { name: 'Mi Instan 1 Pak (5x)', price: 15000, sub: (m) => '+' + (5 * m) + ' Mi',
                       carry: (m) => [['mie', 5 * m]],
                       apply: (m) => { G.sim.mie = (G.sim.mie || 0) + 5 * m; },
                       toast: (m) => '+' + (5 * m) + ' Mi Instan' },
          kp_minyak: { name: 'Minyak Goreng 2L',     price: 24000, sub: (m) => '+' + (1 * m) + ' Minyak',
                       carry: (m) => [['minyak', 1 * m]],
                       apply: (m) => { G.sim.susu = (G.sim.susu || 0) + 3 * m; },
                       toast: (m) => '+' + (1 * m) + ' Minyak Goreng' },
          kp_beras:  { name: 'Beras 5kg Pokok',      price: 42000, sub: (m) => '+' + (1*m) + ' Beras, ' + (3*m) + ' Telur, ' + (2*m) + ' Susu',
                       carry: (m) => [['beras', 1 * m], ['telur', 3 * m], ['susu', 2 * m]],
                       apply: (m) => { G.sim.mie = (G.sim.mie || 0) + 3 * m; G.sim.telur = (G.sim.telur || 0) + 3 * m; G.sim.susu = (G.sim.susu || 0) + 2 * m; },
                       toast: (m) => 'Paket Sembako' },
          kp_galon:  { name: 'Air Galon Segar',      price: 18000, sub: (m) => '+' + Math.min(100, 35 * m) + '% Energi',
                       carry: null,
                       apply: (m) => { G.sim.energy = Math.min(100, (G.sim.energy || 0) + 35 * m); G.sim.mood = Math.min(100, (G.sim.mood || 0) + 8 * m); },
                       toast: (m) => 'Air Galon Segar! Energi +' + (35 * m) + '%' },
          kp_gas:    { name: 'Gas LPG 3kg / PLN',    price: 22000, sub: (m) => '+' + (15 * m) + ' kWh',
                       carry: null,
                       apply: (m) => { G.sim.kwh = +((G.sim.kwh || 0) + 15 * m).toFixed(2); G.sim.kwhLowWarned = false; if (typeof G.updateLampIntensities === 'function') G.updateLampIntensities(); },
                       toast: (m) => 'Gas & PLN +' + (15 * m) + ' kWh' }
        };
        function setKpSpeech(msg) {
          const el = document.getElementById('v19-kp-speech');
          if (el) el.textContent = msg;
        }
        function updateKpLabels() {
          Object.keys(KP_ITEMS).forEach((k) => {
            const it = KP_ITEMS[k];
            const subEl = document.querySelector('[data-kp-sub="' + k + '"]');
            const prEl = document.querySelector('[data-kp-price="' + k + '"]');
            if (subEl) subEl.textContent = it.sub(kpMult);
            if (prEl) prEl.textContent = 'Rp ' + (it.price * kpMult).toLocaleString('id-ID');
          });
        }
        window._v19SyncKopdesUi = function() {
          _syncV19WalletEl(document.getElementById('v19-kp-money'), 'kopdes');
          const h = Math.round(Math.max(0, Math.min(100, G.sim.hunger || 0)));
          const e = Math.round(Math.max(0, Math.min(100, G.sim.energy || 0)));
          const hv = document.getElementById('v19-kp-hunger-val');
          const hb = document.getElementById('v19-kp-hunger-bar');
          const ev = document.getElementById('v19-kp-energy-val');
          const eb = document.getElementById('v19-kp-energy-bar');
          if (hv) hv.textContent = h + '%';
          if (hb) hb.style.width = h + '%';
          if (ev) ev.textContent = e + '%';
          if (eb) eb.style.width = e + '%';
          const sm = document.getElementById('v19-kp-st-mie');
          const st = document.getElementById('v19-kp-st-telur');
          const ss = document.getElementById('v19-kp-st-susu');
          const sk = document.getElementById('v19-kp-st-kwh');
          if (sm) sm.textContent = String(G.sim.mie || 0);
          if (st) st.textContent = String(G.sim.telur || 0);
          if (ss) ss.textContent = String(G.sim.susu || 0);
          if (sk) sk.textContent = Math.round(G.sim.kwh || 0) + ' kWh';
          updateKpLabels();
          const origKj = document.getElementById('pov-kosjek-btn');
          const kpKj = document.getElementById('v19-kp-kosjek-btn');
          if (origKj && kpKj) {
            const vis = origKj.style.display !== 'none' && (origKj.textContent || '').trim().length > 0;
            kpKj.style.display = vis ? 'inline-flex' : 'none';
            if (vis) kpKj.textContent = origKj.textContent;
          }
        };
        function buyKpItem(id) {
          const it = KP_ITEMS[id];
          if (!it) return;
          const snapMult = kpMult;
          const cost = it.price * snapMult;
          const label = it.name + (snapMult > 1 ? ' ×' + snapMult : '');
          const carryList = (it.carry && typeof G.canCarryItem === 'function') ? it.carry(snapMult) : null;
          if (carryList && typeof G.canCarryBundle === 'function' ? !G.canCarryBundle(carryList) : (carryList && !carryList.every(([cid, q]) => G.canCarryItem(cid, q)))) {
            G.playTone(220, 0.09, 'sine', 0.05);
            G.showToast('Tas penuh');
            return;
          }
          setKpSpeech('Tunai atau QRIS?');
          _povCheckout('kopdes', 'Kopdes Merah Putih', cost, label, (method) => {
            if (typeof G.logPhoneTx === 'function') G.logPhoneTx(label + ' (Kopdes · ' + (method === 'qris' ? 'QRIS' : 'Tunai') + ')', cost, 'out');
            G.playTone(540, 0.08, 'sine', 0.06);
            if (carryList && typeof G.addCarryItem === 'function') {
              let dest = 'Tas';
              carryList.forEach(([cid, q]) => {
                const r = G.addCarryItem(cid, q);
                if (r.storedIn === 'trunk') dest = 'Bagasi';
              });
              setKpSpeech('Sip, udah masuk.');
              G.showToast(`Masuk ${dest} · ${method === 'qris' ? 'QRIS ✓' : 'Tunai'}`);
            } else {
              it.apply(snapMult);
              setKpSpeech('Mantap Mas!');
              G.showToast(it.toast(snapMult) + ' · ' + (method === 'qris' ? 'QRIS ✓' : 'Tunai'));
            }
            if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
            if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
            window._v19SyncKopdesUi();
          });
        }
        const ui = document.getElementById('v19-kopdes-ui');
        if (ui) {
          ui.querySelectorAll('[data-kp-buy]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              buyKpItem(btn.getAttribute('data-kp-buy'));
            });
          });
          ui.querySelectorAll('[data-kp-mult]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              kpMult = Number(btn.getAttribute('data-kp-mult')) || 1;
              ui.querySelectorAll('[data-kp-mult]').forEach((b) => b.classList.toggle('active', b === btn));
              G.playTone(440, 0.04, 'sine', 0.04);
              updateKpLabels();
              setKpSpeech(kpMult === 2 ? 'Mode 2x Grosir aktif! Sekali klik langsung borong dua paket buat stok kos.' : 'Mode satuan 1x aktif — tinggal pilih sembako atau token PLN di meja.');
            });
          });
          const closeBtn = document.getElementById('v19-kp-close');
          if (closeBtn) closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            G.switchWorldZone('street');
          });
          const kpKj = document.getElementById('v19-kp-kosjek-btn');
          if (kpKj) kpKj.addEventListener('click', (e) => {
            e.stopPropagation();
            const origKj = document.getElementById('pov-kosjek-btn');
            if (origKj) origKj.click();
            setTimeout(window._v19SyncKopdesUi, 120);
          });
        }
      })();
      // v19.5: Full-screen Dapur Sentra MBG interactive controller (in-scope with sim, quota & switchWorldZone)
      (function initV19MbgUi() {
        const bgEl = document.getElementById('v19-mb-bg');
        if (bgEl) bgEl.src = "./game-assets/images/img_b3bc678e7925d2.webp";
        let mbMode = 'dine';
        const MB_ITEMS = {
          mb_nasi:    { name: 'Nasi Putih Hangat',     carryId: 'mb_nasi',  price: 12000, isMeal: true,  hunger: 35, mood: 8,  energy: 6,  snackAdd: 1 },
          mb_ayam:    { name: 'Ayam Goreng MBG',       carryId: 'mb_ayam',  price: 12000, isMeal: true,  hunger: 45, mood: 12, energy: 8,  snackAdd: 1 },
          mb_sayur:   { name: 'Tumis Sayur Segar',     carryId: 'mb_sayur', price: 10000, isMeal: true,  hunger: 30, mood: 12, energy: 8,  snackAdd: 1 },
          mb_buah:    { name: 'Buah Pepaya & Pisang',  carryId: 'mb_buah',  price: 8000,  isMeal: false, hunger: 18, mood: 12, energy: 20, snackAdd: 1 },
          mb_ompreng: { name: 'Ompreng MBG',           carryId: 'mbg_box',  price: 12000, isMeal: true,  hunger: 60, mood: 15, energy: 10, snackAdd: 1 }
        };
        function hasFreeQuota() {
          return (typeof G.getMbgFreeQuotaAvailable === 'function') ? !!G.getMbgFreeQuotaAvailable() : false;
        }
        function setMbSpeech(msg) {
          const el = document.getElementById('v19-mb-speech');
          if (el) el.textContent = msg;
        }
        window._v19SyncMbgUi = function() {
          const free = hasFreeQuota();
          _syncV19WalletEl(document.getElementById('v19-mb-money'), 'mbg');
          const h = Math.round(Math.max(0, Math.min(100, G.sim.hunger || 0)));
          const e = Math.round(Math.max(0, Math.min(100, G.sim.energy || 0)));
          const hv = document.getElementById('v19-mb-hunger-val');
          const hb = document.getElementById('v19-mb-hunger-bar');
          const ev = document.getElementById('v19-mb-energy-val');
          const eb = document.getElementById('v19-mb-energy-bar');
          if (hv) hv.textContent = h + '%';
          if (hb) hb.style.width = h + '%';
          if (ev) ev.textContent = e + '%';
          if (eb) eb.style.width = e + '%';
          const badge = document.getElementById('v19-mb-badge');
          const qdot = document.getElementById('v19-mb-qdot');
          const qtxt = document.getElementById('v19-mb-qtxt');
          if (badge) {
            badge.textContent = free ? 'GRATIS 1/1' : '0/1 TERPAKAI';
            badge.classList.toggle('used', !free);
          }
          if (qdot) qdot.classList.toggle('used', !free);
          if (qtxt) qtxt.textContent = free ? 'Jatah Gratis: 1/1 Tersisa' : 'Jatah Gratis: 0/1 Terpakai';
          Object.keys(MB_ITEMS).forEach((k) => {
            const it = MB_ITEMS[k];
            const isFreeNow = it.isMeal && free;
            const prEl = document.querySelector('[data-mb-price="' + k + '"]');
            const btnEl = document.querySelector('[data-mb-btn="' + k + '"]');
            const bonEl = document.querySelector('[data-mb-bonus="' + k + '"]');
            if (prEl) prEl.textContent = isFreeNow ? 'GRATIS' : ('Rp ' + it.price.toLocaleString('id-ID'));
            if (btnEl) btnEl.textContent = isFreeNow ? 'Ambil' : 'Beli';
            if (bonEl) {
              if (mbMode === 'takeaway') {
                bonEl.textContent = '+' + it.snackAdd + ' Stok Kulkas';
              } else {
                bonEl.textContent = k === 'mb_buah' ? ('+' + it.energy + '% Energi') : ('+' + it.hunger + '% Lapar');
              }
            }
          });
          const origKj = document.getElementById('pov-kosjek-btn');
          const mbKj = document.getElementById('v19-mb-kosjek-btn');
          if (origKj && mbKj) {
            const vis = origKj.style.display !== 'none' && (origKj.textContent || '').trim().length > 0;
            mbKj.style.display = vis ? 'inline-flex' : 'none';
            if (vis) mbKj.textContent = origKj.textContent;
          }
        };
        function takeMbItem(id) {
          const it = MB_ITEMS[id];
          if (!it) return;
          const snapMode = mbMode;
          const mbCarryId = it.carryId || 'mbg_box';
          if (snapMode === 'takeaway' && typeof G.canCarryItem === 'function' && !G.canCarryItem(mbCarryId, it.snackAdd)) {
            G.playTone(220, 0.09, 'sine', 0.05);
            G.showToast('Tas penuh');
            return;
          }
          const free = it.isMeal && hasFreeQuota();
          const cost = free ? 0 : it.price;
          const finishMb = (method) => {
            if (free && typeof G.saveMbgQuotaState === 'function') G.saveMbgQuotaState({ day: G.sim.day, freeUsed: true });
            if (!free && typeof G.logPhoneTx === 'function') G.logPhoneTx(it.name + ' (Dapur MBG · ' + (method === 'qris' ? 'QRIS' : 'Tunai') + ')', cost, 'out');
            G.playTone(560, 0.08, 'sine', 0.06);
            const tag = free ? '' : (' · ' + (method === 'qris' ? 'QRIS ✓' : 'Tunai'));
            if (snapMode === 'takeaway') {
              const r = typeof G.addCarryItem === 'function' ? G.addCarryItem(mbCarryId, it.snackAdd) : { ok: false };
              if (!r.ok) G.sim.snack = (G.sim.snack || 0) + it.snackAdd;
              const lbl = r.storedIn === 'trunk' ? 'Masuk Bagasi' : 'Masuk Tas';
              setMbSpeech(free ? 'Gratis 1/1 · udah dibungkus.' : 'Udah dibungkus.');
              G.showToast(`${it.name} · ${lbl}${tag}`);
            } else {
              G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + it.hunger);
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + it.mood);
              G.sim.energy = Math.min(100, (G.sim.energy || 0) + it.energy);
              setMbSpeech((free ? 'Alhamdulillah, jatah GRATIS 1/1 sudah dinikmati ya Nak! ' : 'Porsi tambahan bergizi siap disantap! ') + 'Semoga makin sehat & semangat.');
              G.showToast((free ? 'Makan Gratis MBG: ' : '') + it.name + '! Lapar +' + it.hunger + '%, Energi +' + it.energy + '%' + tag);
            }
            if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
            if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
            window._v19SyncMbgUi();
          };
          if (free) { finishMb('free'); return; }
          setMbSpeech('Tunai atau QRIS?');
          _povCheckout('mbg', 'Dapur Sentra MBG', cost, it.name, finishMb);
        }
        const ui = document.getElementById('v19-mbg-ui');
        if (ui) {
          ui.querySelectorAll('[data-mb-buy]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              takeMbItem(btn.getAttribute('data-mb-buy'));
            });
          });
          ui.querySelectorAll('[data-mb-mode]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              mbMode = btn.getAttribute('data-mb-mode') || 'dine';
              ui.querySelectorAll('[data-mb-mode]').forEach((b) => b.classList.toggle('active', b === btn));
              G.playTone(430, 0.04, 'sine', 0.04);
              window._v19SyncMbgUi();
              setMbSpeech(mbMode === 'takeaway' ? 'Siap dibungkusin ke kotak makan ya Nak, nanti masuk stok kulkas kos!' : 'Makan di sini aja Nak, masih hangat & bergizi!');
            });
          });
          const closeBtn = document.getElementById('v19-mb-close');
          if (closeBtn) closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            G.switchWorldZone('street');
          });
          const mbKj = document.getElementById('v19-mb-kosjek-btn');
          if (mbKj) mbKj.addEventListener('click', (e) => {
            e.stopPropagation();
            const origKj = document.getElementById('pov-kosjek-btn');
            if (origKj) origKj.click();
            setTimeout(window._v19SyncMbgUi, 120);
          });
        }
      })();
      // v19.6 -> v20.5: Full-screen Bengkel Jaya Motor interactive controller (Per-Vehicle Tune-Up + Bore Up Stage 1-4)
      (function initV19BengkelUi() {
        const bgEl = document.getElementById('v19-bg-bg');
        if (bgEl) bgEl.src = "./game-assets/images/img_1381bc42d38dd8.webp";
        let selectedVehId = null;

        function getBgVehId() {
          const vm = G.vehicleMods;
          const owned = vm ? vm.getOwnedVehicleIds() : ['beat'];
          if (!selectedVehId || !owned.includes(selectedVehId)) {
            selectedVehId = vm ? vm.getActiveVehicleId() : 'beat';
          }
          return selectedVehId;
        }
        function setBgSpeech(msg) {
          const el = document.getElementById('v19-bg-speech');
          if (el) el.textContent = msg;
        }
        window._v19ResetBengkelSelection = function() {
          selectedVehId = G.vehicleMods ? G.vehicleMods.getActiveVehicleId() : 'beat';
        };
        window._v19SyncBengkelUi = function() {
          _syncV19WalletEl(document.getElementById('v19-bg-money'), 'bengkel');
          const fuel = (typeof G.vehicleState !== 'undefined' && typeof G.vehicleState.fuel === 'number')
            ? Math.round(Math.max(0, Math.min(100, G.vehicleState.fuel))) : 100;
          const e = Math.round(Math.max(0, Math.min(100, G.sim.energy || 0)));
          const fv = document.getElementById('v19-bg-fuel-val');
          const fb = document.getElementById('v19-bg-fuel-bar');
          const ev = document.getElementById('v19-bg-energy-val');
          const eb = document.getElementById('v19-bg-energy-bar');
          if (fv) fv.textContent = fuel + '%';
          if (fb) fb.style.width = fuel + '%';
          if (ev) ev.textContent = e + '%';
          if (eb) eb.style.width = e + '%';

          const vm = G.vehicleMods;
          const vehId = getBgVehId();
          const ownedIds = vm ? vm.getOwnedVehicleIds() : ['beat'];
          const perf = vm ? vm.getVehiclePerf(vehId) : null;
          const prof = perf ? perf.profile : { id: 'beat', name: 'BeAT Drag Kos', isCar: false };
          const ups = perf ? perf.mods.tuneUps : ((G.vehicleState && G.vehicleState.tuneUps) || {});
          const partIds = ['injeksi', 'ban', 'knalpot', 'cvt'];
          let installedCount = 0;

          partIds.forEach((id) => {
            const owned = !!ups[id];
            if (owned) installedCount++;
            const pDef = vm && vm.TUNE_PART_BASE ? vm.TUNE_PART_BASE[id] : null;
            const titleEl = document.querySelector('[data-bg-title="' + id + '"]');
            if (titleEl && pDef) titleEl.textContent = prof.isCar ? pDef.carName : pDef.name;
            const price = vm ? vm.getTunePartPrice(vehId, id) : 95000;
            const prEl = document.querySelector('[data-bg-price="' + id + '"]');
            const btnEl = document.querySelector('[data-bg-btn="' + id + '"]');
            if (prEl) {
              prEl.textContent = owned ? 'TERPASANG ✓' : ('Rp ' + price.toLocaleString('id-ID'));
              prEl.classList.toggle('owned', owned);
            }
            if (btnEl) {
              btnEl.textContent = owned ? 'Aktif' : 'Pasang';
              btnEl.classList.toggle('owned', owned);
            }
          });

          // Sync Bore Up / Remap Stage 0..4 card for selected vehicle
          const buStage = perf ? perf.boreUpStage : 0;
          const nextBu = perf ? perf.nextBoreUpInfo : null;
          const buTitleEl = document.getElementById('v19-bg-bu-title');
          const buSubEl = document.getElementById('v19-bg-bu-sub');
          const buStageEl = document.getElementById('v19-bg-bu-stage');
          const buPriceEl = document.getElementById('v19-bg-bu-price');
          const buBtnEl = document.getElementById('v19-bg-bu-btn');
          const buDockEl = document.getElementById('v19-bg-bu-dock');
          if (buTitleEl) {
            buTitleEl.textContent = nextBu
              ? (prof.isCar ? nextBu.carTitle : nextBu.motoTitle)
              : (prof.isCar ? 'Twin-Turbo MAX' : 'Bore Up FFA MAX');
          }
          if (buSubEl) {
            buSubEl.textContent = nextBu
              ? (prof.isCar ? nextBu.carDesc : nextBu.motoDesc)
              : 'Mesin mentok Stage 4 (+43% Power)';
          }
          if (buStageEl) buStageEl.textContent = `Stage ${buStage}/4`;
          if (buDockEl) buDockEl.textContent = `St.${buStage}/4`;
          if (buPriceEl) {
            buPriceEl.textContent = nextBu ? ('Rp ' + perf.nextBoreUpPrice.toLocaleString('id-ID')) : 'MAX STAGE ✓';
            buPriceEl.classList.toggle('owned', !nextBu);
          }
          if (buBtnEl) {
            buBtnEl.textContent = nextBu ? (prof.isCar ? 'Remap' : 'Bore Up') : 'MAX';
            buBtnEl.classList.toggle('owned', !nextBu);
          }
          document.querySelectorAll('#v19-bg-bu-pips .v19-bg-bu-pip').forEach((pip, i) => {
            pip.classList.toggle('on', i < buStage);
          });

          const bikeNm = document.getElementById('v19-bg-bike-name');
          if (bikeNm) bikeNm.textContent = prof.name;
          const showNav = ownedIds.length > 1;
          const prevBtn = document.getElementById('v19-bg-veh-prev');
          const nextBtn = document.getElementById('v19-bg-veh-next');
          if (prevBtn) prevBtn.style.display = showNav ? 'inline-flex' : 'none';
          if (nextBtn) nextBtn.style.display = showNav ? 'inline-flex' : 'none';

          const pwrVal = document.getElementById('v19-bg-power-val');
          if (pwrVal && perf) pwrVal.textContent = Math.round(perf.dragPowerBase * 100) + '%';
          const spBar = document.getElementById('v19-bg-speed-bar');
          if (spBar) spBar.style.width = (perf ? perf.totalScorePct : (36 + installedCount * 16)) + '%';
          const upgCnt = document.getElementById('v19-bg-upg-count');
          if (upgCnt) upgCnt.textContent = installedCount + '/4';
          const dots = document.querySelectorAll('#v19-bg-upg-dots .v19-bg-udot');
          dots.forEach((d, i) => d.classList.toggle('on', i < installedCount));

          const origKj = document.getElementById('pov-kosjek-btn');
          const bgKj = document.getElementById('v19-bg-kosjek-btn');
          if (origKj && bgKj) {
            const vis = origKj.style.display !== 'none' && (origKj.textContent || '').trim().length > 0;
            bgKj.style.display = vis ? 'inline-flex' : 'none';
            if (vis) bgKj.textContent = origKj.textContent;
          }
        };
        const ui = document.getElementById('v19-bengkel-ui');
        if (ui) {
          ui.querySelectorAll('[data-bg-buy]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              const id = btn.getAttribute('data-bg-buy');
              const vehId = getBgVehId();
              const vm = G.vehicleMods;
              const mods = vm ? vm.getVehicleMods(vehId) : null;
              const ups = mods ? mods.tuneUps : ((G.vehicleState && G.vehicleState.tuneUps) || {});
              const prof = vm ? vm.getVehicleProfile(vehId) : { name: 'BeAT Drag Kos', isCar: false };
              if (ups[id]) {
                G.playTone(440, 0.05, 'sine', 0.04);
                setBgSpeech(`Part ini udah aktif di ${prof.name} Mas!`);
                return;
              }
              if (typeof _povBuyTuneUp === 'function') {
                setBgSpeech('Tunai atau QRIS?');
                _povBuyTuneUp(id, null, (method, partName) => {
                  setBgSpeech(`Mantap! ${partName} terpasang di ${prof.name} (${method === 'qris' ? 'QRIS ✓' : 'Tunai'}).`);
                  if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
                  if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
                  window._v19SyncBengkelUi();
                }, vehId);
              }
            });
          });
          ui.querySelectorAll('[data-bg-boreup]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
              e.stopPropagation();
              const vehId = getBgVehId();
              const vm = G.vehicleMods;
              if (!vm) return;
              const perf = vm.getVehiclePerf(vehId);
              if (!perf.nextBoreUpInfo) {
                G.playTone(440, 0.05, 'sine', 0.04);
                setBgSpeech(`${perf.profile.name} udah mentok Stage 4 Mas! Siap turun Drag 402M.`);
                return;
              }
              setBgSpeech('Tunai atau QRIS?');
              _povBuyBoreUp(vehId, (method, stageTitle, prof, stage) => {
                setBgSpeech(`Gahar! ${prof.name} naik ${stageTitle} (${method === 'qris' ? 'QRIS ✓' : 'Tunai'}) — Power makin buas!`);
                if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
                if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
                window._v19SyncBengkelUi();
              });
            });
          });
          const cycleVeh = (dir) => {
            const vm = G.vehicleMods;
            if (!vm) return;
            const owned = vm.getOwnedVehicleIds();
            if (owned.length <= 1) return;
            const cur = getBgVehId();
            const idx = Math.max(0, owned.indexOf(cur));
            selectedVehId = owned[(idx + dir + owned.length) % owned.length];
            const perf = vm.getVehiclePerf(selectedVehId);
            G.playTone(540, 0.04, 'sine', 0.03);
            setBgSpeech(`Cek ${perf.profile.name}: Bore Up St.${perf.boreUpStage}/4 · Part ${perf.partCount}/4.`);
            window._v19SyncBengkelUi();
          };
          const prevBtn = document.getElementById('v19-bg-veh-prev');
          const nextBtn = document.getElementById('v19-bg-veh-next');
          if (prevBtn) prevBtn.addEventListener('click', (e) => { e.stopPropagation(); cycleVeh(-1); });
          if (nextBtn) nextBtn.addEventListener('click', (e) => { e.stopPropagation(); cycleVeh(1); });

          const closeBtn = document.getElementById('v19-bg-close');
          if (closeBtn) closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            G.switchWorldZone('street');
          });
          const bgKj = document.getElementById('v19-bg-kosjek-btn');
          if (bgKj) bgKj.addEventListener('click', (e) => {
            e.stopPropagation();
            const origKj = document.getElementById('pov-kosjek-btn');
            if (origKj) origKj.click();
            setTimeout(window._v19SyncBengkelUi, 120);
          });
        }
      })();
      const exitBtn = document.getElementById('pov-btn-exit');
      if (exitBtn) exitBtn.addEventListener('click', () => G.switchWorldZone('street'));

      const kresekBtn = document.getElementById('pov-kresek-bag');
      if (kresekBtn) kresekBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (povShopState.cart.length === 0) {
          _povShowBubble('Kantong kresek masih kosong — klik barang langsung di rak/meja buat belanja!', false);
          return;
        }
        povShopState.receiptOpen = !povShopState.receiptOpen;
        _povRenderReceipt();
      });

      const kjBtn = document.getElementById('pov-kosjek-btn');
      if (kjBtn) kjBtn.addEventListener('click', () => {
        if (povShopState.active && typeof G.completeStreetMap2DKosJekStep === 'function') {
          G.completeStreetMap2DKosJekStep(povShopState.active);
          syncPovShopHud();
        }
      });

      const povOv = document.getElementById('pov-shop-overlay');
      if (povOv) {
        povOv.addEventListener('click', (e) => {
          if (e.target === povOv && povShopState.active) {
            G.switchWorldZone('street');
          }
        });
      }

      window.addEventListener('keydown', (e) => {
        if (!povShopState.active) return;
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
        if (e.code === 'KeyE' || e.key === 'Escape') {
          const qris = document.getElementById('qris-pay-backdrop');
          if (qris && qris.classList.contains('open')) return;
          const bag = document.getElementById('kos-bag-backdrop');
          if (bag && bag.classList.contains('open')) return;
          if (G.phoneState && G.phoneState.open) return;
          e.preventDefault();
          e.stopImmediatePropagation();
          G.switchWorldZone('street');
        }
      });
    })();
}
