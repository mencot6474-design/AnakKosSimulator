// ============================================================================
// Module: src/systems/showroom-jaya.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

export function initShowroomJaya(G) {
    window.NOTA_SHOWROOM_POV_BG = "./game-assets/images/img_efdf5c2359781f.webp";
      window.SHOWROOM_NMAX_BODY_URI = "./game-assets/images/img_d5c305f7a2b54f.webp";
      window.SHOWROOM_NMAX_WHEEL_URI = "./game-assets/images/img_39e4294033ee12.webp";
      window.SHOWROOM_BRIO_BODY_URI = "./game-assets/images/img_a2a3bd2f33366e.webp";
      window.SHOWROOM_BRIO_WHEEL_URI = "./game-assets/images/img_11edcf265a0306.webp";
      window.SHOWROOM_MODULAR_SPECS = {"nmax":{"w":460,"h":298,"rear":{"cx":79.0,"cy":238.0,"r":58.0},"front":{"cx":401.5,"cy":239.5,"r":57.5},"rider":{"rx":128,"ry":-90,"rw":174,"rh":306},"riderTuck":{"rx":132,"ry":-82,"rw":170,"rh":298},"wheelKey":"wheelDragGold","isCar":false},"brio":{"w":460,"h":184,"rear":{"cx":69.5,"cy":146.5,"r":37.5},"front":{"cx":371.5,"cy":146.5,"r":37.5},"wheelKey":"wheelSport","isCar":true}};
      window.V17_VEHICLE_ASSETS = {"sprites": {"wheelDragCyan": "./game-assets/images/img_bc3348ca2d75f1.webp", "wheelDragGold": "./game-assets/images/img_c6b66cf5e18943.webp", "wheelSport": "./game-assets/images/img_50266a5dc27cfa.webp", "vario_dragThumb": "./game-assets/images/img_128a890af385c2.webp", "vario_dragBody": "./game-assets/images/img_bdf1cfe7b09959.webp", "aerox_dragThumb": "./game-assets/images/img_043c47f74883c3.webp", "aerox_dragBody": "./game-assets/images/img_ef60a531242a61.webp", "bmw_m4Thumb": "./game-assets/images/img_9dec246c61ffc1.webp", "bmw_m4Body": "./game-assets/images/img_43dd49e22dde6f.webp", "porsche_911Thumb": "./game-assets/images/img_72bf1b4429474a.webp", "porsche_911Body": "./game-assets/images/img_da210da359ed70.webp", "lambo_huracanThumb": "./game-assets/images/img_000bbde9ebc6ff.webp", "lambo_huracanBody": "./game-assets/images/img_2fd25fca48e8cd.webp"}, "specs": {"vario_drag": {"w": 460, "h": 273, "rear": {"cx": 65.8, "cy": 206.5, "r": 64.5}, "front": {"cx": 394.0, "cy": 206.5, "r": 64.5}, "wheelKey": "wheelDragCyan", "isCar": false, "rider": {"rx": 124, "ry": -96, "rw": 170, "rh": 296}, "riderTuck": {"rx": 128, "ry": -88, "rw": 166, "rh": 288}}, "aerox_drag": {"w": 460, "h": 268, "rear": {"cx": 65.4, "cy": 202.0, "r": 64.0}, "front": {"cx": 395.8, "cy": 202.5, "r": 63.5}, "wheelKey": "wheelDragGold", "isCar": false, "rider": {"rx": 126, "ry": -96, "rw": 170, "rh": 296}, "riderTuck": {"rx": 130, "ry": -88, "rw": 166, "rh": 288}}, "bmw_m4": {"w": 460, "h": 147, "rear": {"cx": 97.8, "cy": 106.5, "r": 38.5}, "front": {"cx": 381.9, "cy": 106.5, "r": 38.5}, "wheelKey": "wheelSport", "isCar": true}, "porsche_911": {"w": 460, "h": 140, "rear": {"cx": 100.6, "cy": 95.0, "r": 43.0}, "front": {"cx": 361.9, "cy": 95.0, "r": 43.0}, "wheelKey": "wheelSport", "isCar": true}, "lambo_huracan": {"w": 460, "h": 133, "rear": {"cx": 85.5, "cy": 91.5, "r": 39.5}, "front": {"cx": 355.9, "cy": 91.5, "r": 39.5}, "wheelKey": "wheelSport", "isCar": true}}};
      if (window.V17_VEHICLE_ASSETS && window.V17_VEHICLE_ASSETS.specs) { Object.assign(window.SHOWROOM_MODULAR_SPECS, window.V17_VEHICLE_ASSETS.specs); }

      (function initFase4ShowroomJaya() {
        const SR_KEY = 'anak_kos_showroom_v1';
        const SHOWROOM_CATALOG = [
          {
            id: 'beat', tier: 1, name: 'BeAT Drag Kos', category: 'Starter · Motor',
            price: 0, dp: 0, weekly: 0, weeks: 0,
            speedMult: 1.0, fareBonusPct: 0, moodBonus: 0, isCar: false,
            hudLabel: 'Motor',
            desc: 'Motor andalan harian sejak hari pertama. Tetap jadi cadangan aman.'
          },
          {
            id: 'nmax', tier: 2, name: 'N-Max 155 Touring', category: 'Tier 2 · Skutik Maxi',
            price: 420000, dp: 126000, weekly: 80000, weeks: 4,
            speedMult: 1.25, fareBonusPct: 0.25, moodBonus: 2, isCar: false,
            hudLabel: 'N-Max 155',
            desc: 'Skutik maxi nyaman buat narik (+25% speed), bonus tarif KosJek +25%.'
          },
          {
            id: 'vario_drag', tier: 2, name: 'Vario 125 Full Drag', category: 'Tier 2 · Motor Drag',
            price: 580000, dp: 174000, weekly: 110000, weeks: 4,
            speedMult: 1.34, fareBonusPct: 0.32, moodBonus: 3, isCar: false,
            hudLabel: 'Vario Drag',
            desc: 'Bodi trondol knalpot brong spek 201m! Akselerasi +34% & tarif KosJek +32%.'
          },
          {
            id: 'aerox_drag', tier: 3, name: 'Aerox 155 Drag', category: 'Tier 3 · Motor Drag Pro',
            price: 850000, dp: 255000, weekly: 160000, weeks: 4,
            speedMult: 1.42, fareBonusPct: 0.42, moodBonus: 4, isCar: false,
            hudLabel: 'Aerox Drag',
            desc: 'Aerox ceper knalpot titanium! Ngebut +42%, tarif KosJek +42% & Mood +4.'
          },
          {
            id: 'angkot', tier: 3, name: 'Angkot Mikrolet 04', category: 'Tier 3 · Angkot Trayek',
            price: 950000, dp: 285000, weekly: 185000, weeks: 4,
            speedMult: 1.28, fareBonusPct: 0.45, moodBonus: 3, isCar: true, isAngkot: true,
            hudLabel: 'Angkot 04',
            desc: 'Angkot biru trayek Melati–Pasar! Buka Mode KosCar (+45%), bagasi 12 slot, & syarat narik Pangkalan Angkot.'
          },
          {
            id: 'brio', tier: 3, name: 'Brio RS Hatchback', category: 'Tier 3 · Mode KosCar',
            price: 1250000, dp: 375000, weekly: 240000, weeks: 4,
            speedMult: 1.40, fareBonusPct: 0.60, moodBonus: 4, isCar: true,
            hudLabel: 'KosCar · Brio',
            desc: 'City car lincah buat buka Mode KosCar! Tarif orderan +60% & Mood +4 tiap antar.'
          },
          {
            id: 'avanza', tier: 4, name: 'Avanza Veloz MPV', category: 'Tier 4 · KosCar VIP',
            price: 2400000, dp: 720000, weekly: 460000, weeks: 4,
            speedMult: 1.50, fareBonusPct: 0.95, moodBonus: 8, isCar: true,
            hudLabel: 'KosCar · MPV',
            desc: 'MPV keluarga lega kelas bos! Mode KosCar VIP +95% tarif & Mood +8 tiap antar.'
          },
          {
            id: 'bmw_m4', tier: 5, name: 'BMW M4 Coupe', category: 'Tier 5 · Sport Coupe',
            price: 4800000, dp: 1440000, weekly: 900000, weeks: 4,
            speedMult: 1.64, fareBonusPct: 1.20, moodBonus: 10, isCar: true,
            hudLabel: 'BMW M4',
            desc: 'Coupe sport biru ganteng maksimal! Speed +64%, tarif KosCar +120% & Mood +10.'
          },
          {
            id: 'porsche_911', tier: 6, name: 'Porsche 911 GT3', category: 'Tier 6 · Sport GT',
            price: 8500000, dp: 2550000, weekly: 1600000, weeks: 4,
            speedMult: 1.76, fareBonusPct: 1.50, moodBonus: 12, isCar: true,
            hudLabel: 'Porsche 911',
            desc: 'Sayap belakang GT3 siap gegerin Jalan Melati! Speed +76%, tarif +150% & Mood +12.'
          },
          {
            id: 'lambo_huracan', tier: 7, name: 'Lamborghini Huracán', category: 'Tier 7 · Supercar Sultan',
            price: 15000000, dp: 4500000, weekly: 2800000, weeks: 4,
            speedMult: 1.90, fareBonusPct: 1.85, moodBonus: 15, isCar: true,
            hudLabel: 'Lambo Huracán',
            desc: 'Supercar hijau neon kelas sultan kos! Speed +90%, tarif KosCar +185% & Mood +15.'
          }
        ];

        // Real photorealistic Angkot assets already bundled in public/game-assets/images/ (reused from TrafficVarietySystem)
        const ANGKOT_SPEC = {
          w: 500, h: 243,
          rear: { cx: 123.0, cy: 207.0, r: 35.5 },
          front: { cx: 390.0, cy: 207.0, r: 35.5 },
          wheelSize: 76,
          bodyUri: './game-assets/images/img_f2a8edf9ca470b.webp',
          wheelUri: './game-assets/images/img_2ba094741f3e10.webp'
        };
        const compositeThumbs = {
          angkot: ANGKOT_SPEC.bodyUri,
          nmax: window.SHOWROOM_NMAX_BODY_URI,
          brio: window.SHOWROOM_BRIO_BODY_URI
        };

        const srSprites = {
          nmaxBody: null, nmaxWheel: null, nmaxOrigWheel: null,
          brioBody: null, brioWheel: null, brioOrigWheel: null,
          angkotBody: null, angkotWheel: null,
          wheelDragCyan: null, wheelDragGold: null, wheelSport: null,
          vario_dragBody: null, aerox_dragBody: null,
          bmw_m4Body: null, porsche_911Body: null, lambo_huracanBody: null
        };
        function refreshShowroomIfOpen() {
          const modalOpen = document.getElementById('showroom-modal');
          if (modalOpen && modalOpen.classList.contains('open')) {
            if (typeof window._v19SyncShowroomUi === 'function') window._v19SyncShowroomUi();
            if (typeof renderShowroomModal === 'function') {
              const listEl = document.getElementById('showroom-vehicle-list');
              if (listEl && listEl.children.length) {
                const imgTarget = listEl.querySelectorAll('.sr-thumb-box img');
                if (imgTarget.length) renderShowroomModal();
              }
            }
          }
        }
        function tryBuildCompositeThumb(id, bodyImg, wheelImg, spec, fixedWheelSize) {
          if (!bodyImg || !wheelImg || !spec) return;
          try {
            const c = document.createElement('canvas');
            c.width = spec.w;
            c.height = spec.h;
            const cx = c.getContext('2d');
            [spec.rear, spec.front].forEach((ax) => {
              const ws = fixedWheelSize || (ax.r * 2);
              cx.drawImage(wheelImg, ax.cx - ws * 0.5, ax.cy - ws * 0.5, ws, ws);
            });
            cx.drawImage(bodyImg, 0, 0, spec.w, spec.h);
            compositeThumbs[id] = c.toDataURL('image/webp', 0.92);
            refreshShowroomIfOpen();
          } catch (_) {}
        }
        function tryBuildAngkotThumb() {
          tryBuildCompositeThumb('angkot', srSprites.angkotBody, srSprites.angkotWheel, ANGKOT_SPEC, ANGKOT_SPEC.wheelSize);
        }
        function tryBuildNmaxThumb() {
          const spec = window.SHOWROOM_MODULAR_SPECS && window.SHOWROOM_MODULAR_SPECS.nmax;
          tryBuildCompositeThumb('nmax', srSprites.nmaxBody, srSprites.nmaxOrigWheel || srSprites.nmaxWheel, spec, 0);
        }
        function tryBuildBrioThumb() {
          const spec = window.SHOWROOM_MODULAR_SPECS && window.SHOWROOM_MODULAR_SPECS.brio;
          tryBuildCompositeThumb('brio', srSprites.brioBody, srSprites.brioOrigWheel || srSprites.brioWheel, spec, 0);
        }
        function loadSrSprite(uri, key, onDone) {
          if (!uri) return;
          const im = new Image();
          im.onload = () => { srSprites[key] = im; if (typeof onDone === 'function') onDone(); };
          im.src = uri;
        }
        loadSrSprite(ANGKOT_SPEC.bodyUri, 'angkotBody', tryBuildAngkotThumb);
        loadSrSprite(ANGKOT_SPEC.wheelUri, 'angkotWheel', tryBuildAngkotThumb);
        loadSrSprite(window.SHOWROOM_NMAX_BODY_URI, 'nmaxBody', tryBuildNmaxThumb);
        loadSrSprite(window.SHOWROOM_NMAX_WHEEL_URI, 'nmaxOrigWheel', tryBuildNmaxThumb);
        loadSrSprite(window.SHOWROOM_BRIO_BODY_URI, 'brioBody', tryBuildBrioThumb);
        loadSrSprite(window.SHOWROOM_BRIO_WHEEL_URI, 'brioOrigWheel', tryBuildBrioThumb);
        if (window.V17_VEHICLE_ASSETS && window.V17_VEHICLE_ASSETS.sprites) {
          const _vs = window.V17_VEHICLE_ASSETS.sprites;
          // Zero-glow centered wheels for ALL modular bikes & cars (including N-Max, Brio & BeAT)
          loadSrSprite(_vs.wheelDragCyan, 'wheelDragCyan');
          loadSrSprite(_vs.wheelDragGold, 'wheelDragGold');
          loadSrSprite(_vs.wheelSport, 'wheelSport');
          loadSrSprite(_vs.wheelDragGold, 'nmaxWheel');
          loadSrSprite(_vs.wheelSport, 'brioWheel');
          const _bw = new Image();
          _bw.src = _vs.wheelDragGold;
          window._v17ZeroGlowBeatWheel = _bw;
          // New vehicle chassis bodies
          loadSrSprite(_vs.vario_dragBody, 'vario_dragBody');
          loadSrSprite(_vs.aerox_dragBody, 'aerox_dragBody');
          loadSrSprite(_vs.bmw_m4Body, 'bmw_m4Body');
          loadSrSprite(_vs.porsche_911Body, 'porsche_911Body');
          loadSrSprite(_vs.lambo_huracanBody, 'lambo_huracanBody');
        } else {
          loadSrSprite(window.SHOWROOM_NMAX_WHEEL_URI, 'nmaxWheel');
          loadSrSprite(window.SHOWROOM_BRIO_WHEEL_URI, 'brioWheel');
        }

        const srState = {
          owned: { beat: true },
          activeId: 'beat',
          activeLoan: null // { vehicleId, weekly, remainingWeeks, daysUntilDue, overdueDays, repoHeld }
        };

        try {
          const raw = localStorage.getItem(SR_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
              srState.owned = Object.assign({ beat: true }, parsed.owned || {});
              srState.activeId = parsed.activeId && srState.owned[parsed.activeId] ? parsed.activeId : 'beat';
              srState.activeLoan = parsed.activeLoan || null;
            }
          }
        } catch (_e) {}

        function saveSr() {
          try { localStorage.setItem(SR_KEY, JSON.stringify(srState)); } catch (_e) {}
        }

        function fmtRp(n) {
          return 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
        }

        function getCatalogItem(id) {
          return SHOWROOM_CATALOG.find((v) => v.id === id) || SHOWROOM_CATALOG[0];
        }

        function getActiveVehicle() {
          if (srState.activeLoan && srState.activeLoan.repoHeld && srState.activeId === srState.activeLoan.vehicleId) {
            return SHOWROOM_CATALOG[0];
          }
          return getCatalogItem(srState.activeId);
        }

        function syncHudBikeLabel() {
          if (G.vehicleMods && typeof G.vehicleMods.syncLegacyMirror === 'function') {
            G.vehicleMods.syncLegacyMirror();
          }
          const btn = document.getElementById('sm2d-mode-bike');
          if (!btn) return;
          const sp = btn.querySelector('span');
          const v = getActiveVehicle();
          if (sp && v) sp.textContent = v.hudLabel || 'Motor';
        }

        function setSalesLine(txt) {
          const el = document.getElementById('showroom-sales-line');
          if (el) el.textContent = txt;
          const v19El = document.getElementById('v19-sr-speech');
          if (v19El) v19El.textContent = txt;
        }

        function renderShowroomModal() {
          const mEl = document.getElementById('showroom-stat-money');
          const aEl = document.getElementById('showroom-stat-active');
          const sEl = document.getElementById('showroom-stat-skck');
          const loanBanner = document.getElementById('showroom-loan-banner');
          const loanText = document.getElementById('showroom-loan-text');
          const listEl = document.getElementById('showroom-vehicle-list');

          const activeVeh = getActiveVehicle();
          const hasSkck = !!(window.polsekState && window.polsekState.skckOwned);

          if (mEl) mEl.textContent = 'Kas: ' + fmtRp(G.sim.money);
          if (aEl) aEl.textContent = 'Aktif: ' + activeVeh.name;
          if (sEl) {
            sEl.classList.toggle('ok', hasSkck);
            sEl.textContent = hasSkck ? 'SKCK: Siap Kredit' : 'SKCK: Belum (Polsek)';
          }

          if (loanBanner && loanText) {
            if (srState.activeLoan) {
              const lv = getCatalogItem(srState.activeLoan.vehicleId);
              const dueTxt = srState.activeLoan.repoHeld
                ? 'DITITIP LEASING (Bayar 1× cicilan untuk ambil lagi)'
                : (srState.activeLoan.daysUntilDue <= 0
                  ? 'JATUH TEMPO HARI INI!'
                  : `Jatuh tempo dalam ${srState.activeLoan.daysUntilDue} hari`);
              loanBanner.style.display = 'flex';
              loanBanner.classList.toggle('is-overdue', srState.activeLoan.daysUntilDue <= 0 || srState.activeLoan.repoHeld);
              loanText.innerHTML = `<strong>CICILAN ${lv.name.toUpperCase()}</strong> · Sisa ${srState.activeLoan.remainingWeeks}× (${fmtRp(srState.activeLoan.weekly)}/mgg) · ${dueTxt}`;
            } else {
              loanBanner.style.display = 'none';
            }
          }

          if (typeof window._v19SyncShowroomUi === 'function') window._v19SyncShowroomUi();
          if (!listEl) return;
          listEl.innerHTML = '';

          SHOWROOM_CATALOG.forEach((v) => {
            const isOwned = !!srState.owned[v.id];
            const isActive = activeVeh.id === v.id;
            const isRepoHeld = !!(srState.activeLoan && srState.activeLoan.repoHeld && srState.activeLoan.vehicleId === v.id);

            const card = document.createElement('div');
            card.className = 'rs-card';
            card.id = 'sr-card-' + v.id;
            if (isActive) card.style.borderColor = '#1B7A4A';

            const _thumbUri = compositeThumbs[v.id]
              || (window.V17_VEHICLE_ASSETS && window.V17_VEHICLE_ASSETS.sprites && window.V17_VEHICLE_ASSETS.sprites[v.id + 'Thumb']);
            if (_thumbUri) {
              const thumbWrap = document.createElement('div');
              thumbWrap.className = 'sr-thumb-box';
              thumbWrap.innerHTML = `<img src="${_thumbUri}" alt="${v.name}" />`;
              card.appendChild(thumbWrap);
            }
            const info = document.createElement('div');
            info.className = 'rs-card-info';
            info.innerHTML = `<h4>${v.name} <span style="font-size:10px;color:#1D4E89;font-weight:700;">· ${v.category}</span></h4><p>${v.desc}</p>`;

            const act = document.createElement('div');
            act.className = 'rs-card-act';
            act.style.minWidth = '132px';

            if (isOwned) {
              const st = document.createElement('span');
              st.className = 'rs-price';
              st.style.color = isRepoHeld ? '#B42318' : '#1B7A4A';
              st.textContent = isRepoHeld ? 'DITITIP LEASING' : (isActive ? 'DIPAKAI ✓' : 'MILIKMU');
              act.appendChild(st);

              const useBtn = document.createElement('button');
              useBtn.type = 'button';
              useBtn.className = 'rs-buy-btn';
              useBtn.textContent = isRepoHeld ? 'Bayar Dulu' : (isActive ? 'Aktif' : 'Pakai');
              useBtn.disabled = isActive || isRepoHeld;
              if (!isActive && !isRepoHeld) {
                useBtn.style.background = '#1B7A4A';
                useBtn.addEventListener('click', () => {
                  srState.activeId = v.id;
                  saveSr();
                  syncHudBikeLabel();
                  renderShowroomModal();
                  setSalesLine(`Kunci ${v.name} diserahkan! Langsung bisa dipakai keliling Jalan Melati${v.isCar ? ' & aktifkan Mode KosCar!' : '!'}`);
                  G.showToast(`Kendaraan aktif diganti ke ${v.name}!`);
                  G.playTone(587.33, 0.08, 'triangle', 0.05);
                });
              }
              act.appendChild(useBtn);
            } else {
              const priceSpan = document.createElement('span');
              priceSpan.className = 'rs-price';
              priceSpan.textContent = fmtRp(v.price);
              act.appendChild(priceSpan);

              const btnRow = document.createElement('div');
              btnRow.style.display = 'flex';
              btnRow.style.gap = '5px';

              const cashBtn = document.createElement('button');
              cashBtn.type = 'button';
              cashBtn.className = 'rs-buy-btn';
              cashBtn.textContent = 'Tunai';
              cashBtn.style.background = '#163A66';
              cashBtn.addEventListener('click', () => buyCash(v));

              const creditBtn = document.createElement('button');
              creditBtn.type = 'button';
              creditBtn.className = 'rs-buy-btn';
              creditBtn.textContent = 'DP ' + Math.round(v.dp / 1000) + 'rb';
              creditBtn.style.background = '#B45309';
              creditBtn.title = `Kredit DP 30% (${fmtRp(v.dp)}) + ${v.weeks}× ${fmtRp(v.weekly)}/minggu (Syarat SKCK Polsek)`;
              creditBtn.addEventListener('click', () => buyCredit(v));

              btnRow.appendChild(cashBtn);
              btnRow.appendChild(creditBtn);
              act.appendChild(btnRow);
            }

            card.appendChild(info);
            card.appendChild(act);
            listEl.appendChild(card);
          });
        }

        function _srPayWithConfirm(amount, itemName, label, onSuccess) {
          const execute = (method) => {
            const payOpts = method === 'split'
              ? { allowed: ['qris', 'cash'], preferred: 'qris', allowSplit: true, label, source: 'showroom' }
              : (method
                ? { allowed: [method], preferred: method, allowSplit: false, label, source: 'showroom' }
                : { allowed: ['qris', 'cash'], preferred: 'qris', allowSplit: true, label, source: 'showroom' });
            const payRes = (typeof G.pay === 'function')
              ? G.pay(amount, payOpts)
              : (G.sim.money >= amount ? ((G.sim.money -= amount), { ok: true }) : { ok: false });
            if (!payRes.ok) {
              G.showToast(`Saldo kurang (${fmtRp(amount)})`);
              return false;
            }
            if (typeof G.logPhoneTx === 'function') {
              G.logPhoneTx(label, amount, 'out', { sender: 'Showroom Jaya' });
            }
            onSuccess(payRes.method || method);
            return true;
          };
          if (typeof G.openPaymentPicker === 'function') {
            G.openPaymentPicker({
              shopKey: 'showroom',
              shopName: 'Showroom Jaya',
              itemName,
              amount,
              allowed: ['cash', 'qris'],
              allowSplit: true,
              onPaid: (method) => execute(method)
            });
          } else {
            execute(null);
          }
        }

        function buyCash(v) {
          if (G.sim.money < v.price) {
            setSalesLine(`Harga tunai ${v.name} ${fmtRp(v.price)}. Bisa pilih opsi Kredit DP 30% (${fmtRp(v.dp)}) kalau sudah punya SKCK Polsek!`);
            G.showToast(`Saldo kurang (${fmtRp(v.price)})`);
            return;
          }
          _srPayWithConfirm(v.price, `Beli Tunai · ${v.name}`, `Showroom · ${v.name}`, () => {
            srState.owned[v.id] = true;
            srState.activeId = v.id;
            G.sim.mood = Math.min(100, (G.sim.mood || 0) + 18);
            saveSr();
            syncHudBikeLabel();
            G.updateSimHUD();
            if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
            if (window.BukuTargetSystem && typeof window.BukuTargetSystem.refresh === 'function') window.BukuTargetSystem.refresh();
            renderShowroomModal();
            setSalesLine(`Sah! ${v.name} udah jadi milikmu. ${v.isCar ? 'Orderan KosCar udah kebuka!' : 'Langsung gas ke jalanan!'}`);
            G.showToast(`Sah! ${v.name} dibeli tunai & langsung dipakai!`);
            if (G.sfx && typeof G.sfx.play === 'function') {
              G.sfx.play('alert.achievement', { vol: 0.92 });
            } else {
              G.playTone(523.25, 0.08, 'triangle', 0.06);
              setTimeout(() => G.playTone(659.25, 0.09, 'triangle', 0.06), 90);
              setTimeout(() => G.playTone(783.99, 0.14, 'triangle', 0.07), 180);
            }
          });
        }

        function buyCredit(v) {
          const hasSkck = !!(window.polsekState && window.polsekState.skckOwned);
          if (!hasSkck) {
            setSalesLine('Untuk pengajuan kredit DP 30%, syarat wajibnya punya SKCK dari Polsek Melati (persis di sebelah Showroom, Rp 35rb).');
            G.showToast('Butuh SKCK Polsek Melati untuk ambil kredit Showroom!');
            G.playTone(260, 0.10, 'sawtooth', 0.04);
            return;
          }
          if (srState.activeLoan) {
            const lv = getCatalogItem(srState.activeLoan.vehicleId);
            setSalesLine(`Masih ada cicilan aktif untuk ${lv.name} (sisa ${srState.activeLoan.remainingWeeks}×). Lunasi dulu sebelum ambil unit kredit baru ya, Bang!`);
            G.showToast('Lunasi cicilan aktif dulu sebelum kredit kendaraan baru.');
            return;
          }
          if (G.sim.money < v.dp) {
            setSalesLine(`DP 30% untuk ${v.name} sebesar ${fmtRp(v.dp)}. Tabung sebentar lagi ya!`);
            G.showToast(`Saldo kurang untuk DP (${fmtRp(v.dp)})`);
            return;
          }
          _srPayWithConfirm(v.dp, `DP 30% Kredit · ${v.name}`, `DP Kredit · ${v.name}`, () => {
            srState.owned[v.id] = true;
            srState.activeId = v.id;
            srState.activeLoan = {
              vehicleId: v.id,
              weekly: v.weekly,
              remainingWeeks: v.weeks,
              daysUntilDue: 7,
              overdueDays: 0,
              repoHeld: false
            };
            G.sim.mood = Math.min(100, (G.sim.mood || 0) + 14);
            saveSr();
            syncHudBikeLabel();
            G.updateSimHUD();
            if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
            if (window.BukuTargetSystem && typeof window.BukuTargetSystem.refresh === 'function') window.BukuTargetSystem.refresh();
            renderShowroomModal();
            setSalesLine(`ACC Leasing! DP ${fmtRp(v.dp)} diterima. ${v.name} langsung bisa dibawa pulang! Cicilan ${fmtRp(v.weekly)} tiap 7 hari (${v.weeks}×) — nanti Mas Dani ingatkan lewat WhatUp.`);
            G.showToast(`Kredit ${v.name} ACC! Cicilan ${fmtRp(v.weekly)}/minggu`);
            if (G.sfx && typeof G.sfx.play === 'function') {
              G.sfx.play('alert.achievement', { vol: 0.88 });
            } else {
              G.playTone(523.25, 0.08, 'triangle', 0.06);
              setTimeout(() => G.playTone(659.25, 0.12, 'triangle', 0.06), 100);
            }
          });
        }

        function payInstallment() {
          const loan = srState.activeLoan;
          if (!loan) return;
          const lv = getCatalogItem(loan.vehicleId);
          if (G.sim.money < loan.weekly) {
            setSalesLine(`Setoran cicilan minggu ini ${fmtRp(loan.weekly)}. Saldo belum cukup — cari tambahan dulu ya!`);
            G.showToast(`Saldo kurang untuk cicilan (${fmtRp(loan.weekly)})`);
            return;
          }
          const _heroName = typeof G.getSelectedHeroName === 'function' ? G.getSelectedHeroName() : (window.KosHeroName || 'Bang Udin');
          _srPayWithConfirm(loan.weekly, `Cicilan Mingguan · ${lv.name}`, `Cicilan · ${lv.name}`, () => {
            if (!srState.activeLoan) return;
            srState.activeLoan.remainingWeeks -= 1;
            srState.activeLoan.daysUntilDue = 7;
            srState.activeLoan.overdueDays = 0;
            const wasHeld = srState.activeLoan.repoHeld;
            srState.activeLoan.repoHeld = false;

            if (srState.activeLoan.remainingWeeks <= 0) {
              srState.activeLoan = null;
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 15);
              setSalesLine(`LUNAS TOTAL! BPKB ${lv.name} resmi atas nama ${_heroName} tanpa tanggungan lagi!`);
              G.showToast(`Cicilan ${lv.name} LUNAS TOTAL! BPKB resmi milikmu!`);
            } else {
              if (wasHeld) srState.activeId = lv.id;
              setSalesLine(`Cicilan ${fmtRp(lv.weekly)} masuk! Sisa ${srState.activeLoan.remainingWeeks}× cicilan lagi (jatuh tempo 7 hari ke depan).${wasHeld ? ' Unit sudah bisa dipakai lagi!' : ''}`);
              G.showToast(`Cicilan ${lv.name} terbayar! Sisa ${srState.activeLoan.remainingWeeks}×`);
            }
            saveSr();
            syncHudBikeLabel();
            G.updateSimHUD();
            if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
            renderShowroomModal();
            G.playTone(659.25, 0.09, 'triangle', 0.06);
          });
        }

        function onNextDay() {
          const loan = srState.activeLoan;
          if (!loan) return;
          const lv = getCatalogItem(loan.vehicleId);
          const _heroName = typeof G.getSelectedHeroName === 'function' ? G.getSelectedHeroName() : (window.KosHeroName || 'Bang Udin');
          loan.daysUntilDue -= 1;

          if (loan.daysUntilDue === 1) {
            if (typeof G.pushPhoneNotification === 'function') {
              G.pushPhoneNotification({
                app: 'whatup',
                title: 'Mas Dani · Leasing Jaya',
                desc: `Halo ${_heroName}, besok jatuh tempo cicilan ${lv.name}. Mampir Showroom Jaya ya!`,
                amountText: fmtRp(loan.weekly),
                footerHint: 'Bayar di Showroom Jaya (Zona 3)'
              });
            }
          } else if (loan.daysUntilDue <= 0) {
            loan.overdueDays = (loan.overdueDays || 0) + 1;
            if (loan.overdueDays >= 3 && !loan.repoHeld) {
              loan.repoHeld = true;
              if (srState.activeId === loan.vehicleId) srState.activeId = 'beat';
              syncHudBikeLabel();
              if (typeof G.pushPhoneNotification === 'function') {
                G.pushPhoneNotification({
                  app: 'whatup',
                  title: 'Mas Dani · Kolektor Leasing',
                  desc: `${_heroName}, ${lv.name} sementara dititip di Showroom karena telat 3 hari. Bayar 1× cicilan untuk langsung dipakai lagi (BeAT Drag tetap aman).`,
                  amountText: fmtRp(loan.weekly),
                  footerHint: 'Showroom Jaya Motor & Mobil'
                });
              }
              G.showToast(`Leasing: ${lv.name} dititip sementara di Showroom sampai cicilan dibayar.`);
            } else {
              if (typeof G.pushPhoneNotification === 'function') {
                G.pushPhoneNotification({
                  app: 'whatup',
                  title: 'Mas Dani · Leasing Jaya',
                  desc: `Cicilan mingguan ${lv.name} jatuh tempo hari ini! Yuk setor di Showroom Jaya biar kendaraan tetap aman.`,
                  amountText: fmtRp(loan.weekly),
                  footerHint: 'Showroom Jaya (Zona 3)'
                });
              }
            }
          }
          saveSr();
        }

        function drawSoftVehicleShadow(ctx, cx, groundY, drawW, scaleFactor, facing, wheelXs, isCar, tod) {
          const s = scaleFactor;
          const nightDim = (tod === 'malam') ? 0.72 : (tod === 'sore' ? 0.88 : 1.0);

          // Helper for smooth feathered elliptical radial gradient (zero hard edges!)
          function featheredEllipse(ex, ey, rx, ry, a0, aMid, aEdge) {
            if (rx <= 1 || ry <= 0.5) return;
            ctx.save();
            ctx.translate(ex, ey);
            ctx.scale(rx, ry);
            const g = ctx.createRadialGradient(0, 0, 0.08, 0, 0, 1.0);
            g.addColorStop(0.0, `rgba(7, 9, 13, ${(a0 * nightDim).toFixed(3)})`);
            g.addColorStop(0.48, `rgba(9, 11, 16, ${(aMid * nightDim).toFixed(3)})`);
            g.addColorStop(0.78, `rgba(10, 12, 18, ${(aEdge * nightDim).toFixed(3)})`);
            g.addColorStop(1.0, 'rgba(10, 12, 18, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, 1.0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Layer 1: Wide soft ambient penumbra fading seamlessly into asphalt
          featheredEllipse(cx, groundY + (isCar ? 2.5 : 1.5) * s, drawW * (isCar ? 0.49 : 0.43), (isCar ? 11.5 : 7.5) * s, isCar ? 0.42 : 0.34, isCar ? 0.22 : 0.16, isCar ? 0.06 : 0.04);

          // Layer 2: Tight dark undercarriage chassis AO core directly beneath the body
          featheredEllipse(cx, groundY - (isCar ? 1.5 : 0.5) * s, drawW * (isCar ? 0.41 : 0.34), (isCar ? 5.2 : 3.4) * s, isCar ? 0.62 : 0.46, isCar ? 0.34 : 0.22, 0.04);

          // Layer 3: Crisp feathered tire-to-asphalt contact patches under each tire!
          if (Array.isArray(wheelXs)) {
            for (let i = 0; i < wheelXs.length; i++) {
              const wx = cx + facing * wheelXs[i];
              featheredEllipse(wx, groundY + 0.8 * s, (isCar ? 22 : 16) * s, (isCar ? 3.8 : 2.8) * s, 0.72, 0.36, 0.05);
            }
          }
        }

        function drawActiveVehicle2D(ctx, pSX, bikeRoadY, scaleFactor, facing, wheelAngle, vibY, speedRatio, tod, sm2dImgs, withRider = true) {
          const v = getActiveVehicle();
          if (!v || v.id === 'beat') return false;

          const _ls = (window.StreetLighting && window.StreetLighting.current) || null;
          const headA = _ls ? _ls.head : (tod === 'malam' ? 1.0 : (tod === 'sore' ? 0.40 : 0));
          const isNight = headA > 0.025;

          if (v.id === 'nmax' || v.id === 'vario_drag' || v.id === 'aerox_drag') {
            const body = srSprites[v.id + 'Body'];
            const spec = window.SHOWROOM_MODULAR_SPECS && window.SHOWROOM_MODULAR_SPECS[v.id];
            const wh = (spec && spec.wheelKey && srSprites[spec.wheelKey]) || srSprites.nmaxWheel;
            if (!body || !spec) return false;
            const drawW = (v.id === 'nmax' ? 114 : 118) * scaleFactor;
            const s = drawW / spec.w;
            const drawH = spec.h * s;
            const topY = -drawH;
            const leftX = -drawW * 0.5;
            const ang = Number.isFinite(wheelAngle) ? wheelAngle : 0;

            ctx.save();
            // Soft 3-layer feathered tire & undercarriage AO shadow
            drawSoftVehicleShadow(ctx, pSX, bikeRoadY + 1.5, drawW, scaleFactor, facing, [leftX + spec.rear.cx * s, leftX + spec.front.cx * s], false, tod);

            ctx.translate(pSX, bikeRoadY + 2);
            ctx.scale(facing, 1);

            // 1. Spinning front & rear wheels behind fenders & exhaust muffler!
            if (wh) {
              [spec.rear, spec.front].forEach((ax) => {
                const axX = leftX + ax.cx * s;
                const axY = topY + ax.cy * s;
                const wr = ax.r * s;
                ctx.save();
                ctx.shadowBlur = 0;
                ctx.shadowColor = 'transparent';
                ctx.translate(axX, axY);
                ctx.rotate(ang);
                ctx.drawImage(wh, -wr, -wr, wr * 2, wr * 2);
                ctx.restore();
              });
            }

            // 2. Modular N-Max body + actual Bang Udin seated rider (cruise + tuck!)
            ctx.save();
            ctx.translate(0, vibY || 0);
            ctx.drawImage(body, leftX, topY, drawW, drawH);

            const riderBase = (withRider !== false) && sm2dImgs && sm2dImgs.udinSeated;
            if (riderBase) {
              const useTuck = (speedRatio || 0) >= 0.45 && sm2dImgs.udinSeatedTuck && spec.riderTuck;
              const activeRider = useTuck ? sm2dImgs.udinSeatedTuck : riderBase;
              const rSpec = useTuck ? spec.riderTuck : spec.rider;
              const _nrx = leftX + rSpec.rx * s, _nry = topY + rSpec.ry * s, _nrw = rSpec.rw * s, _nrh = rSpec.rh * s;
              if (window.V189_SELECTED_CHAR === 'sawit_man' || window.V189_SELECTED_CHAR === 'legenda_owi') {
                const srw = _nrw * 1.12, srh = _nrh * 1.03;
                const srx = _nrx + _nrw * 0.04, sry = _nry - _nrh * 0.065;
                ctx.save();
                ctx.translate(srx + srw * 0.42, sry + srh * 0.64);
                ctx.rotate(0.06);
                ctx.drawImage(activeRider, -srw * 0.42, -srh * 0.64, srw, srh);
                ctx.restore();
              } else {
                ctx.drawImage(activeRider, _nrx, _nry, _nrw, _nrh);
              }
            }
            if (withRider !== false && window.KosJekProSystem && typeof window.KosJekProSystem.drawBikeCargo === 'function') {
              window.KosJekProSystem.drawBikeCargo(ctx, 'nmax', leftX, topY, drawW, drawH, s, speedRatio, performance.now() * 0.001);
            }

            if (isNight && withRider !== false && window.StreetLighting && typeof window.StreetLighting.drawVehicleLights === 'function') {
              window.StreetLighting.drawVehicleLights(ctx, {
                kind: v.id,
                leftX,
                topY,
                drawW,
                drawH,
                groundY: -(vibY || 0),
                intensity: headA
              });
            }
            ctx.restore();
            ctx.restore();
            return true;
          }

          if (v.id === 'brio' || v.id === 'bmw_m4' || v.id === 'porsche_911' || v.id === 'lambo_huracan') {
            const body = srSprites[v.id + 'Body'];
            const spec = window.SHOWROOM_MODULAR_SPECS && window.SHOWROOM_MODULAR_SPECS[v.id];
            const wh = (spec && spec.wheelKey && srSprites[spec.wheelKey]) || srSprites.brioWheel;
            if (!body || !spec) return false;
            const drawW = (v.id === 'brio' ? 198 : 212) * scaleFactor;
            const s = drawW / spec.w;
            const drawH = spec.h * s;
            const topY = -drawH;
            const leftX = -drawW * 0.5;
            const ang = Number.isFinite(wheelAngle) ? wheelAngle : 0;

            ctx.save();
            // Soft 3-layer feathered undercarriage + tire contact shadow (zero hard oval edge!)
            drawSoftVehicleShadow(ctx, pSX, bikeRoadY + 1.5, drawW, scaleFactor, facing, [leftX + spec.rear.cx * s, leftX + spec.front.cx * s], true, tod);

            ctx.translate(pSX, bikeRoadY + 2);
            ctx.scale(facing, 1);

            // 1. Dark wheel-well backing + spinning alloy wheels inside wheel arches!
            if (wh) {
              [spec.rear, spec.front].forEach((ax) => {
                const axX = leftX + ax.cx * s;
                const axY = topY + ax.cy * s;
                const wr = ax.r * s;
                ctx.save();
                ctx.fillStyle = '#121418';
                ctx.beginPath();
                ctx.arc(axX, axY, wr * 1.02, Math.PI, Math.PI * 2);
                ctx.lineTo(axX + wr * 1.02, axY + wr * 0.08);
                ctx.lineTo(axX - wr * 1.02, axY + wr * 0.08);
                ctx.closePath();
                ctx.fill();
                ctx.shadowBlur = 0;
                ctx.shadowColor = 'transparent';
                ctx.translate(axX, axY);
                ctx.rotate(ang);
                ctx.drawImage(wh, -wr, -wr, wr * 2, wr * 2);
                ctx.restore();
              });
            }

            // 2. Brio RS body with subtle road suspension bounce
            ctx.save();
            ctx.translate(0, (vibY || 0) * 0.5);
            ctx.drawImage(body, leftX, topY, drawW, drawH);
            if (withRider !== false && window.KosJekProSystem && typeof window.KosJekProSystem.drawCarPassenger === 'function') {
              window.KosJekProSystem.drawCarPassenger(ctx, v.id, leftX, topY, drawW, drawH, isNight);
            }

            if (isNight && withRider !== false && window.StreetLighting && typeof window.StreetLighting.drawVehicleLights === 'function') {
              window.StreetLighting.drawVehicleLights(ctx, {
                kind: v.id,
                leftX,
                topY,
                drawW,
                drawH,
                groundY: -((vibY || 0) * 0.5),
                intensity: headA
              });
            }
            ctx.restore();
            ctx.restore();
            return true;
          }

          if (v.id === 'angkot') {
            const body = srSprites.angkotBody;
            const wh = srSprites.angkotWheel;
            if (!body) return false;
            const drawW = 216 * scaleFactor;
            const s = drawW / ANGKOT_SPEC.w;
            const drawH = ANGKOT_SPEC.h * s;
            const topY = -drawH;
            const leftX = -drawW * 0.5;
            const ang = Number.isFinite(wheelAngle) ? wheelAngle : 0;

            ctx.save();
            drawSoftVehicleShadow(
              ctx, pSX, bikeRoadY + 2, drawW, scaleFactor, facing,
              [leftX + ANGKOT_SPEC.rear.cx * s, leftX + ANGKOT_SPEC.front.cx * s],
              true, tod
            );
            ctx.translate(pSX, bikeRoadY + 2 + vibY * 0.55);
            ctx.scale(facing, 1);

            if (wh) {
              [ANGKOT_SPEC.rear, ANGKOT_SPEC.front].forEach((ax) => {
                const wx = leftX + ax.cx * s;
                const wy = topY + ax.cy * s;
                const wSz = ANGKOT_SPEC.wheelSize * s;
                ctx.save();
                ctx.shadowBlur = 0;
                ctx.shadowColor = 'transparent';
                ctx.translate(wx, wy);
                ctx.rotate(ang);
                ctx.drawImage(wh, -wSz * 0.5, -wSz * 0.5, wSz, wSz);
                ctx.restore();
                // Fixed sky-locked wheel shading so lighting never rotates with the tire
                ctx.save();
                ctx.translate(wx, wy);
                const wg = ctx.createLinearGradient(0, -wSz * 0.45, 0, wSz * 0.45);
                wg.addColorStop(0, 'rgba(255,255,255,0.08)');
                wg.addColorStop(0.5, 'rgba(0,0,0,0)');
                wg.addColorStop(1, 'rgba(0,0,0,0.22)');
                ctx.fillStyle = wg;
                ctx.beginPath();
                ctx.arc(0, 0, ax.r * s * 0.96, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
              });
            }

            ctx.drawImage(body, leftX, topY, drawW, drawH);

            if (isNight && withRider !== false && window.StreetLighting && typeof window.StreetLighting.drawVehicleLights === 'function') {
              window.StreetLighting.drawVehicleLights(ctx, {
                kind: 'angkot',
                leftX,
                topY,
                drawW,
                drawH,
                groundY: 0,
                intensity: headA
              });
            }
            ctx.restore();
            return true;
          }

          if (v.id === 'avanza') {
            const body = sm2dImgs && (sm2dImgs.mpvBodyNoWheels || sm2dImgs.mpvCar);
            const wh = (srSprites && srSprites.wheelSport) || (sm2dImgs && sm2dImgs.mpvWheel);
            if (!body) return false;
            const drawW = 228 * scaleFactor;
            const drawH = drawW * (body.naturalHeight / body.naturalWidth);
            ctx.save();
            // Soft 3-layer feathered undercarriage + tire contact shadow (zero hard oval edge!)
            drawSoftVehicleShadow(ctx, pSX, bikeRoadY + 2, drawW, scaleFactor, facing, [-drawW * 0.32, drawW * 0.31], true, tod);
            ctx.translate(pSX, bikeRoadY + 3 + vibY * 0.45);
            // mpvBodyNoWheels faces RIGHT (+1) in assets, match facing directly
            ctx.scale(facing, 1);
            if (wh && sm2dImgs.mpvBodyNoWheels && typeof G.SM2D_MODULAR_VEHICLES !== 'undefined' && G.SM2D_MODULAR_VEHICLES.mpv) {
              const spec = G.SM2D_MODULAR_VEHICLES.mpv;
              const s = drawW / spec.w;
              const topY = -spec.h * s;
              const leftX = -drawW * 0.5;
              const ang = Number.isFinite(wheelAngle) ? wheelAngle : 0;
              [spec.rear, spec.front].forEach((ax) => {
                const axX = leftX + ax.cx * s;
                const axY = topY + ax.cy * s;
                const wr = ax.r * s;
                ctx.save();
                ctx.shadowBlur = 0;
                ctx.shadowColor = 'transparent';
                ctx.translate(axX, axY);
                ctx.rotate(ang);
                ctx.drawImage(wh, -wr, -wr, wr * 2, wr * 2);
                ctx.restore();
              });
              ctx.drawImage(body, leftX, topY, drawW, spec.h * s);
            } else {
              ctx.drawImage(body, -drawW * 0.5, -drawH, drawW, drawH);
            }
            if (isNight && withRider !== false && window.StreetLighting && typeof window.StreetLighting.drawVehicleLights === 'function') {
              window.StreetLighting.drawVehicleLights(ctx, {
                kind: 'avanza',
                leftX: -drawW * 0.5,
                topY: -drawH,
                drawW,
                drawH,
                groundY: 0,
                intensity: headA
              });
            }
            ctx.restore();
            return true;
          }
          return false;
        }

        function openShowroomModal() {
          const modal = document.getElementById('showroom-modal');
          const img = document.getElementById('showroom-pov-img');
          if (!modal) return;
          if (img && !img.getAttribute('src')) img.src = window.NOTA_SHOWROOM_POV_BG;
          G.streetWorld.shopOpen = true;
          document.body.classList.add('pov-shop-active');
          renderShowroomModal();
          modal.classList.add('open');
          G.playTone(523.25, 0.07, 'sine', 0.04);
        }

        function closeShowroomModal() {
          const modal = document.getElementById('showroom-modal');
          if (!modal || !modal.classList.contains('open')) return;
          modal.classList.remove('open');
          G.streetWorld.shopOpen = false;
          document.body.classList.remove('pov-shop-active');
        }

        const modalEl = document.getElementById('showroom-modal');
        const closeBtn = document.getElementById('showroom-close-btn');
        const payLoanBtn = document.getElementById('showroom-pay-loan-btn');
        if (closeBtn) closeBtn.addEventListener('click', closeShowroomModal);
        if (payLoanBtn) payLoanBtn.addEventListener('click', payInstallment);
        // v19.9: Full-screen Showroom Jaya Frosted Glass controller
        (function initV19ShowroomUi() {
          const bgEl = document.getElementById('v19-sr-bg');
          if (bgEl) bgEl.src = "./game-assets/images/img_f8094b2157beea.webp";
          let activeTab = 'motor';

          const v19Close = document.getElementById('v19-sr-close');
          if (v19Close) v19Close.addEventListener('click', (e) => {
            e.stopPropagation();
            closeShowroomModal();
          });
          const v19PayLoan = document.getElementById('v19-sr-pay-loan');
          if (v19PayLoan) v19PayLoan.addEventListener('click', (e) => {
            e.stopPropagation();
            payInstallment();
          });

          const cardsWrap = document.getElementById('v19-sr-cards');
          const prevBtn = document.getElementById('v19-sr-prev');
          const nextBtn = document.getElementById('v19-sr-next');
          if (prevBtn && cardsWrap) prevBtn.addEventListener('click', () => cardsWrap.scrollBy({ left: -320, behavior: 'smooth' }));
          if (nextBtn && cardsWrap) nextBtn.addEventListener('click', () => cardsWrap.scrollBy({ left: 320, behavior: 'smooth' }));

          const tabsWrap = document.getElementById('v19-sr-tabs');
          if (tabsWrap) {
            tabsWrap.querySelectorAll('[data-sr-tab]').forEach((tb) => {
              tb.addEventListener('click', (e) => {
                e.stopPropagation();
                activeTab = tb.getAttribute('data-sr-tab') || 'motor';
                tabsWrap.querySelectorAll('[data-sr-tab]').forEach((b) => {
                  const on = b === tb;
                  b.classList.toggle('is-active', on);
                  b.setAttribute('aria-selected', on ? 'true' : 'false');
                });
                if (typeof window._v19SyncShowroomUi === 'function') window._v19SyncShowroomUi();
                G.playTone(520, 0.04, 'sine', 0.03);
              });
            });
          }

          function getThumbUri(v) {
            const s = window.V17_VEHICLE_ASSETS && window.V17_VEHICLE_ASSETS.sprites;
            if (s && s[v.id + 'Thumb']) return s[v.id + 'Thumb'];
            if (compositeThumbs[v.id]) return compositeThumbs[v.id];
            if (v.id === 'nmax' && window.SHOWROOM_NMAX_BODY_URI) return window.SHOWROOM_NMAX_BODY_URI;
            if (v.id === 'brio' && window.SHOWROOM_BRIO_BODY_URI) return window.SHOWROOM_BRIO_BODY_URI;
            if (typeof G.SM2D_RASTER_ASSETS !== 'undefined') {
              if (v.id === 'beat') {
                return (G.SM2D_RASTER_ASSETS.beatParked && G.SM2D_RASTER_ASSETS.beatParked.uri)
                  || (G.SM2D_RASTER_ASSETS.beatBodyNoWheels && G.SM2D_RASTER_ASSETS.beatBodyNoWheels.uri) || '';
              }
              if (v.id === 'avanza') {
                return (G.SM2D_RASTER_ASSETS.mpvCar && G.SM2D_RASTER_ASSETS.mpvCar.uri)
                  || (G.SM2D_RASTER_ASSETS.mpvBodyNoWheels && G.SM2D_RASTER_ASSETS.mpvBodyNoWheels.uri) || '';
              }
            }
            return '';
          }

          function fmtDpShort(n) {
            if (n >= 1000000) {
              return 'DP ' + (n / 1000000).toFixed(2).replace(/\.?0+$/, '').replace('.', ',') + 'jt';
            }
            return 'DP ' + Math.round(n / 1000) + 'rb';
          }

          function fmtStatLine(v) {
            if (v.id === 'beat') return 'Starter • Motor';
            const spd = Math.round(((v.speedMult || 1) - 1) * 100);
            const fare = Math.round((v.fareBonusPct || 0) * 100);
            const mode = v.isCar ? 'KosCar' : 'KosJek';
            return `+${spd}% Speed • +${fare}% ${mode}`;
          }

          window._v19SyncShowroomUi = function() {
            const activeVeh = getActiveVehicle();
            const hasSkck = !!(window.polsekState && window.polsekState.skckOwned);
            const ownedCount = SHOWROOM_CATALOG.filter((v) => !!srState.owned[v.id]).length;

            // Top-right telemetry
            const mn = document.getElementById('v19-sr-money');
            if (mn) {
              if (typeof G.syncModalWalletPill === 'function') {
                G.syncModalWalletPill(mn);
              } else {
                const val = Number(G.sim.money) || 0;
                mn.textContent = val >= 1000000000
                  ? ('Rp ' + (val / 1000000000).toFixed(1).replace(/\.0$/, '') + 'M')
                  : ('Rp ' + Math.round(val).toLocaleString('id-ID'));
              }
            }
            const at = document.getElementById('v19-sr-active-top');
            if (at) at.textContent = 'Aktif: ' + (activeVeh.hudLabel || activeVeh.name);
            const st = document.getElementById('v19-sr-skck-top');
            if (st) st.textContent = hasSkck ? 'SKCK Siap Kredit' : 'Belum SKCK';

            // Loan pill
            const lp = document.getElementById('v19-sr-loan-pill');
            const lt = document.getElementById('v19-sr-loan-txt');
            if (lp && lt) {
              if (srState.activeLoan) {
                const lv = getCatalogItem(srState.activeLoan.vehicleId);
                lp.style.display = 'flex';
                lp.classList.toggle('is-overdue', srState.activeLoan.daysUntilDue <= 0 || srState.activeLoan.repoHeld);
                lt.textContent = `Cicilan ${lv.name} • Sisa ${srState.activeLoan.remainingWeeks}× (${fmtRp(srState.activeLoan.weekly)})`;
              } else {
                lp.style.display = 'none';
              }
            }

            // Bottom dock
            const doEl = document.getElementById('v19-sr-dock-owned');
            const dlEl = document.getElementById('v19-sr-dock-loan');
            const dsEl = document.getElementById('v19-sr-dock-skck');
            if (doEl) doEl.textContent = `Koleksi: ${ownedCount}/${SHOWROOM_CATALOG.length} Unit`;
            if (dlEl) dlEl.textContent = srState.activeLoan
              ? `Cicilan: ${srState.activeLoan.remainingWeeks}× Sisa`
              : 'Cicilan: 0 Aktif';
            if (dsEl) dsEl.textContent = hasSkck ? 'SKCK: Siap Kredit' : 'SKCK: Urus di Polsek';

            // Cards
            if (!cardsWrap) return;
            const filtered = SHOWROOM_CATALOG.filter((v) => {
              if (activeTab === 'motor') return !v.isCar;
              if (activeTab === 'mobil') return !!v.isCar;
              return true;
            });
            const navEl = document.getElementById('v19-sr-scroll-nav');
            if (navEl) navEl.style.display = filtered.length > 4 ? 'inline-flex' : 'none';
            cardsWrap.classList.toggle('is-scroll', filtered.length > 4);
            cardsWrap.innerHTML = '';

            filtered.forEach((v) => {
              const isOwned = !!srState.owned[v.id];
              const isActive = activeVeh.id === v.id;
              const isRepoHeld = !!(srState.activeLoan && srState.activeLoan.repoHeld && srState.activeLoan.vehicleId === v.id);
              const thumb = getThumbUri(v);

              const card = document.createElement('div');
              card.className = 'v19-sr-card' + (isActive ? ' is-active' : '');

              const imgHtml = thumb
                ? `<div class="v19-sr-thumb"><img src="${thumb}" alt="${v.name}" /></div>`
                : `<div class="v19-sr-thumb v19-sr-thumb-empty"></div>`;

              card.innerHTML = `
                ${imgHtml}
                <div class="v19-sr-cbody">
                  <div class="v19-sr-cname">${v.name}</div>
                  <div class="v19-sr-cstat">${fmtStatLine(v)}</div>
                  <div class="v19-sr-cfoot"></div>
                </div>
              `;

              const foot = card.querySelector('.v19-sr-cfoot');
              if (isOwned) {
                if (isRepoHeld) {
                  foot.innerHTML = `<span class="v19-sr-owned-tag is-repo">DITITIP LEASING</span>`;
                  const btn = document.createElement('button');
                  btn.type = 'button';
                  btn.className = 'v19-sr-btn is-amber';
                  btn.textContent = 'Bayar Cicilan';
                  btn.addEventListener('click', (e) => { e.stopPropagation(); payInstallment(); });
                  foot.appendChild(btn);
                } else if (isActive) {
                  foot.innerHTML = `<span class="v19-sr-active-pill">DIPAKAI ✓</span>`;
                } else {
                  foot.innerHTML = `<span class="v19-sr-owned-tag">MILIKMU</span>`;
                  const btn = document.createElement('button');
                  btn.type = 'button';
                  btn.className = 'v19-sr-btn is-green';
                  btn.textContent = 'Pakai';
                  btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    srState.activeId = v.id;
                    saveSr();
                    syncHudBikeLabel();
                    renderShowroomModal();
                    setSalesLine(`Kunci ${v.name} diserahkan! Langsung bisa dipakai keliling Jalan Melati${v.isCar ? ' & aktifkan Mode KosCar!' : '!'}`);
                    G.showToast(`Kendaraan aktif diganti ke ${v.name}!`);
                    G.playTone(587.33, 0.08, 'triangle', 0.05);
                  });
                  foot.appendChild(btn);
                }
              } else {
                const priceEl = document.createElement('div');
                priceEl.className = 'v19-sr-price';
                priceEl.textContent = fmtRp(v.price);
                foot.appendChild(priceEl);

                const row = document.createElement('div');
                row.className = 'v19-sr-btn-row';

                const bCash = document.createElement('button');
                bCash.type = 'button';
                bCash.className = 'v19-sr-btn is-blue';
                bCash.textContent = 'Tunai';
                bCash.addEventListener('click', (e) => { e.stopPropagation(); buyCash(v); });

                const bDp = document.createElement('button');
                bDp.type = 'button';
                bDp.className = 'v19-sr-btn is-amber';
                bDp.textContent = fmtDpShort(v.dp);
                bDp.title = `Kredit DP 30% (${fmtRp(v.dp)}) + ${v.weeks}× ${fmtRp(v.weekly)}/mgg (Syarat SKCK)`;
                bDp.addEventListener('click', (e) => { e.stopPropagation(); buyCredit(v); });

                row.appendChild(bCash);
                row.appendChild(bDp);
                foot.appendChild(row);
              }

              cardsWrap.appendChild(card);
            });
          };
        })();
        if (modalEl) {
          modalEl.addEventListener('click', (e) => {
            if (e.target === modalEl) closeShowroomModal();
          });
          modalEl.querySelectorAll('[data-sr-focus]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const vid = btn.getAttribute('data-sr-focus');
              const v = getCatalogItem(vid);
              setSalesLine(`${v.name} (${v.category}): Tunai ${fmtRp(v.price)} atau Kredit DP 30% (${fmtRp(v.dp)}) + ${v.weeks}× ${fmtRp(v.weekly)}/mgg. ${v.desc}`);
              const card = document.getElementById('sr-card-' + vid);
              if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              G.playTone(460, 0.05, 'sine', 0.03);
            });
          });
        }
        window.addEventListener('keydown', (e) => {
          const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
          if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
          if ((e.key === 'Escape' || e.code === 'KeyE') && modalEl && modalEl.classList.contains('open')) {
            const qris = document.getElementById('qris-pay-backdrop');
            if (qris && qris.classList.contains('open')) return;
            const bag = document.getElementById('kos-bag-backdrop');
            if (bag && bag.classList.contains('open')) return;
            if (G.phoneState && G.phoneState.open) return;
            e.preventDefault();
            e.stopImmediatePropagation();
            closeShowroomModal();
          }
        });

        function resetShowroomState() {
          srState.owned = { beat: true };
          srState.activeId = 'beat';
          srState.activeLoan = null;
          saveSr();
          syncHudBikeLabel();
        }

        window.openShowroomModal = openShowroomModal;
        window.closeShowroomModal = closeShowroomModal;
        window.ShowroomSystem = {
          state: srState,
          resetAll: resetShowroomState,
          getActiveVehicleId: () => getActiveVehicle().id,
          getActiveVehicle,
          getSpeedMultiplier: () => {
            const v = getActiveVehicle();
            const base = v.speedMult || 1.0;
            const modMult = (G.vehicleMods && typeof G.vehicleMods.getVehiclePerf === 'function')
              ? G.vehicleMods.getVehiclePerf(v.id).streetSpeedMult : 1.0;
            return Number((base * modMult).toFixed(3));
          },
          getKosJekBonus: (fare) => {
            const v = getActiveVehicle();
            return {
              bonus: Math.round((fare || 0) * (v.fareBonusPct || 0)),
              mood: v.moodBonus || 0,
              modeLabel: v.isCar ? 'KosCar' : 'KosJek'
            };
          },
          hasOwnedTier: (minTier) => SHOWROOM_CATALOG.some((v) => v.tier >= minTier && srState.owned[v.id]),
          hasAngkot: () => !!srState.owned.angkot && !(srState.activeLoan && srState.activeLoan.repoHeld && srState.activeLoan.vehicleId === 'angkot'),
          ownsAnyCar: () => SHOWROOM_CATALOG.some((v) => v.isCar && srState.owned[v.id]),
          isActiveAngkot: () => getActiveVehicle().id === 'angkot',
          drawActiveVehicle2D,
          onNextDay,
          syncHudBikeLabel
        };
        setTimeout(syncHudBikeLabel, 400);
      })();
}
