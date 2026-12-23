// ============================================================================
// Module: src/systems/showroom-weather-social.js
// Part of Anak Kos Survival Simulator — Modular Domain Architecture
// ============================================================================

export function initShowroomWeatherSocial(G) {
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
            desc: 'Motor andalan harian Bang Udin sejak hari pertama. Tetap jadi cadangan aman.'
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

        const srSprites = {
          nmaxBody: null, nmaxWheel: null, brioBody: null, brioWheel: null,
          wheelDragCyan: null, wheelDragGold: null, wheelSport: null,
          vario_dragBody: null, aerox_dragBody: null,
          bmw_m4Body: null, porsche_911Body: null, lambo_huracanBody: null
        };
        function loadSrSprite(uri, key) {
          if (!uri) return;
          const im = new Image();
          im.onload = () => { srSprites[key] = im; };
          im.src = uri;
        }
        loadSrSprite(window.SHOWROOM_NMAX_BODY_URI, 'nmaxBody');
        loadSrSprite(window.SHOWROOM_BRIO_BODY_URI, 'brioBody');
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

            const _thumbUri = window.V17_VEHICLE_ASSETS && window.V17_VEHICLE_ASSETS.sprites && window.V17_VEHICLE_ASSETS.sprites[v.id + 'Thumb'];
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

        function buyCash(v) {
          if (G.sim.money < v.price) {
            setSalesLine(`Harga tunai ${v.name} ${fmtRp(v.price)}. Bisa pilih opsi Kredit DP 30% (${fmtRp(v.dp)}) kalau sudah punya SKCK Polsek!`);
            G.showToast(`Uang belum cukup untuk tunai ${v.name} (${fmtRp(v.price)})`);
            return;
          }
          G.sim.money -= v.price;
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
          G.playTone(523.25, 0.08, 'triangle', 0.06);
          setTimeout(() => G.playTone(659.25, 0.09, 'triangle', 0.06), 90);
          setTimeout(() => G.playTone(783.99, 0.14, 'triangle', 0.07), 180);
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
            setSalesLine(`DP 30% untuk ${v.name} sebesar ${fmtRp(v.dp)}. Tabung sebentar lagi ya, Bang Udin!`);
            G.showToast(`Uang belum cukup untuk DP 30% (${fmtRp(v.dp)})`);
            return;
          }
          G.sim.money -= v.dp;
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
          G.playTone(523.25, 0.08, 'triangle', 0.06);
          setTimeout(() => G.playTone(659.25, 0.12, 'triangle', 0.06), 100);
        }

        function payInstallment() {
          const loan = srState.activeLoan;
          if (!loan) return;
          if (G.sim.money < loan.weekly) {
            setSalesLine(`Setoran cicilan minggu ini ${fmtRp(loan.weekly)}. Uang Bang Udin belum cukup — cari tambahan dari KosJek dulu ya!`);
            G.showToast(`Uang belum cukup untuk cicilan (${fmtRp(loan.weekly)})`);
            return;
          }
          const lv = getCatalogItem(loan.vehicleId);
          G.sim.money -= loan.weekly;
          loan.remainingWeeks -= 1;
          loan.daysUntilDue = 7;
          loan.overdueDays = 0;
          const wasHeld = loan.repoHeld;
          loan.repoHeld = false;

          if (loan.remainingWeeks <= 0) {
            srState.activeLoan = null;
            G.sim.mood = Math.min(100, (G.sim.mood || 0) + 15);
            setSalesLine(`LUNAS TOTAL! BPKB ${lv.name} resmi atas nama Bang Udin tanpa tanggungan lagi!`);
            G.showToast(`Cicilan ${lv.name} LUNAS TOTAL! BPKB resmi milikmu!`);
          } else {
            if (wasHeld) srState.activeId = loan.vehicleId;
            setSalesLine(`Cicilan ${fmtRp(loan.weekly)} masuk! Sisa ${loan.remainingWeeks}× cicilan lagi (jatuh tempo 7 hari ke depan).${wasHeld ? ' Unit sudah bisa dipakai lagi!' : ''}`);
            G.showToast(`Cicilan ${lv.name} terbayar! Sisa ${loan.remainingWeeks}×`);
          }
          saveSr();
          syncHudBikeLabel();
          G.updateSimHUD();
          if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
          renderShowroomModal();
          G.playTone(659.25, 0.09, 'triangle', 0.06);
        }

        function onNextDay() {
          const loan = srState.activeLoan;
          if (!loan) return;
          const lv = getCatalogItem(loan.vehicleId);
          loan.daysUntilDue -= 1;

          if (loan.daysUntilDue === 1) {
            if (typeof G.pushPhoneNotification === 'function') {
              G.pushPhoneNotification({
                app: 'whatup',
                title: 'Mas Dani · Leasing Jaya',
                desc: `Halo Bang Udin, besok jatuh tempo cicilan ${lv.name}. Mampir Showroom Jaya ya!`,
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
                  desc: `Bang Udin, ${lv.name} sementara dititip di Showroom karena telat 3 hari. Bayar 1× cicilan untuk langsung dipakai lagi (BeAT Drag tetap aman).`,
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

          const isNight = (tod === 'malam' || tod === 'sore');
          const nightAlpha = tod === 'malam' ? 0.55 : (tod === 'sore' ? 0.22 : 0);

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
                const srx = _nrx + _nrw * 0.10, sry = _nry + _nrh * 0.085;
                ctx.save();
                ctx.translate(srx + srw * 0.42, sry + srh * 0.64);
                ctx.rotate(0.13);
                ctx.drawImage(activeRider, -srw * 0.42, -srh * 0.64, srw, srh);
                ctx.restore();
              } else {
                ctx.drawImage(activeRider, _nrx, _nry, _nrw, _nrh);
              }
            }
            if (withRider !== false && window.KosJekProSystem && typeof window.KosJekProSystem.drawBikeCargo === 'function') {
              window.KosJekProSystem.drawBikeCargo(ctx, 'nmax', leftX, topY, drawW, drawH, s, speedRatio, performance.now() * 0.001);
            }

            if (isNight) {
              const hg = ctx.createRadialGradient(drawW * 0.36, -drawH * 0.56, 2, drawW * 0.78, -drawH * 0.38, drawW * 0.56);
              hg.addColorStop(0, `rgba(255, 244, 195, ${nightAlpha})`);
              hg.addColorStop(1, 'rgba(255, 244, 195, 0)');
              ctx.fillStyle = hg;
              ctx.beginPath();
              ctx.ellipse(drawW * 0.65, -drawH * 0.42, drawW * 0.44, drawH * 0.24, 0.12, 0, Math.PI * 2);
              ctx.fill();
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

            if (isNight && withRider !== false) {
              const hg = ctx.createRadialGradient(drawW * 0.45, -drawH * 0.36, 3, drawW * 0.85, -drawH * 0.22, drawW * 0.48);
              hg.addColorStop(0, `rgba(255, 246, 204, ${nightAlpha})`);
              hg.addColorStop(1, 'rgba(255, 246, 204, 0)');
              ctx.fillStyle = hg;
              ctx.beginPath();
              ctx.ellipse(drawW * 0.72, -drawH * 0.26, drawW * 0.36, drawH * 0.24, 0.08, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = `rgba(255, 42, 42, ${nightAlpha * 0.9})`;
              ctx.beginPath();
              ctx.arc(-drawW * 0.44, -drawH * 0.48, 4.5 * scaleFactor, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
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
            if (isNight) {
              const hg = ctx.createRadialGradient(drawW * 0.46, -drawH * 0.36, 3, drawW * 0.85, -drawH * 0.22, drawW * 0.46);
              hg.addColorStop(0, `rgba(255, 246, 204, ${nightAlpha})`);
              hg.addColorStop(1, 'rgba(255, 246, 204, 0)');
              ctx.fillStyle = hg;
              ctx.beginPath();
              ctx.ellipse(drawW * 0.72, -drawH * 0.26, drawW * 0.36, drawH * 0.24, 0.08, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = `rgba(255, 42, 42, ${nightAlpha * 0.9})`;
              ctx.beginPath();
              ctx.arc(-drawW * 0.45, -drawH * 0.46, 4.5 * scaleFactor, 0, Math.PI * 2);
              ctx.fill();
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
              const val = Number(G.sim.money) || 0;
              mn.textContent = val >= 1000000000
                ? ('Rp ' + (val / 1000000000).toFixed(1).replace(/\.0$/, '') + 'M')
                : ('Rp ' + Math.round(val).toLocaleString('id-ID'));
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
          if ((e.key === 'Escape' || e.code === 'KeyE') && modalEl && modalEl.classList.contains('open')) {
            e.preventDefault();
            e.stopImmediatePropagation();
            closeShowroomModal();
          }
        });

        window.openShowroomModal = openShowroomModal;
        window.closeShowroomModal = closeShowroomModal;
        window.ShowroomSystem = {
          state: srState,
          getActiveVehicleId: () => getActiveVehicle().id,
          getActiveVehicle,
          getSpeedMultiplier: () => getActiveVehicle().speedMult || 1.0,
          getKosJekBonus: (fare) => {
            const v = getActiveVehicle();
            return {
              bonus: Math.round((fare || 0) * (v.fareBonusPct || 0)),
              mood: v.moodBonus || 0,
              modeLabel: v.isCar ? 'KosCar' : 'KosJek'
            };
          },
          hasOwnedTier: (minTier) => SHOWROOM_CATALOG.some((v) => v.tier >= minTier && srState.owned[v.id]),
          drawActiveVehicle2D,
          onNextDay,
          syncHudBikeLabel
        };
        setTimeout(syncHudBikeLabel, 400);
      })();
      // === END FASE 4 SHOWROOM JAYA ===

      // =========================================================================
      // v16.52: FASE 5 — CUACA DINAMIS (HUJAN TROPIS & SURGE) + RELASI NPC & EVENT
      // =========================================================================
      (function initFase5WeatherAndSocial() {
        const WX_KEY = 'anak_kos_weather_v1';
        const SOC_KEY = 'anak_kos_social_v1';

        // ---------- PART A: CUACA DINAMIS ----------
        const wxState = {
          kind: 'cerah', // 'cerah' | 'gerimis' | 'hujan'
          changeTimer: 110, // seconds until next weather roll
          wetExposure: 0,
          coldWarned: false,
          lightningAlpha: 0,
          lightningTimer: 9
        };
        try {
          const rw = localStorage.getItem(WX_KEY);
          if (rw) {
            const p = JSON.parse(rw);
            if (p && ['cerah', 'gerimis', 'hujan'].includes(p.kind)) wxState.kind = p.kind;
          }
        } catch (_e) {}

        function saveWx() {
          try { localStorage.setItem(WX_KEY, JSON.stringify({ kind: wxState.kind })); } catch (_e) {}
        }

        const rainDrops = [];
        for (let i = 0; i < 110; i++) {
          rainDrops.push({
            x: Math.random(),
            y: Math.random(),
            len: 12 + Math.random() * 14,
            spd: 0.72 + Math.random() * 0.45
          });
        }

        function hasRainShelter() {
          const v = (window.ShowroomSystem && typeof window.ShowroomSystem.getActiveVehicle === 'function')
            ? window.ShowroomSystem.getActiveVehicle() : null;
          const inCar = !!(v && v.isCar && typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.mode === 'bike');
          const hasVit = !!(window.HealthSystem && window.HealthSystem.state && window.HealthSystem.state.vitaminDays > 0);
          return inCar || hasVit;
        }

        function syncWxHud() {
          const pill = document.getElementById('sm2d-weather-pill');
          const ic = document.getElementById('sm2d-wx-icon');
          const tx = document.getElementById('sm2d-wx-text');
          const sum = document.getElementById('soc-wx-summary');
          const info = wxState.kind === 'hujan'
            ? { icon: '⛈', short: 'Hujan +40%', desc: 'Hujan Deras · Surge KosJek/KosCar +40%! Mobil KosCar & Vitamin kebal masuk angin.' }
            : (wxState.kind === 'gerimis'
              ? { icon: '🌦', short: 'Gerimis +20%', desc: 'Gerimis Ringan · Surge KosJek/KosCar +20%. Hati-hati jalan licin!' }
              : { icon: '☀', short: 'Cerah', desc: 'Cuaca Cerah · Kondisi jalan normal & nyaman untuk aktivitas.' });
          if (ic) ic.textContent = info.icon;
          if (tx) tx.textContent = info.short;
          if (pill) {
            pill.classList.toggle('is-rain', wxState.kind === 'hujan');
            pill.classList.toggle('is-drizzle', wxState.kind === 'gerimis');
          }
          if (sum) sum.textContent = info.desc;
        }

        function rollWeather(silent) {
          const r = Math.random();
          const prev = wxState.kind;
          const tod = (typeof getStreetTimeOfDay === 'function') ? getStreetTimeOfDay() : 'siang';
          // Afternoon/evening has higher tropical rain chance
          const rainChance = (tod === 'sore' || tod === 'malam') ? 0.36 : 0.20;
          const drizzleChance = (tod === 'sore' || tod === 'malam') ? 0.62 : 0.44;
          if (r < rainChance) wxState.kind = 'hujan';
          else if (r < drizzleChance) wxState.kind = 'gerimis';
          else wxState.kind = 'cerah';

          wxState.changeTimer = 95 + Math.random() * 65;
          wxState.wetExposure = 0;
          wxState.coldWarned = false;
          saveWx();
          syncWxHud();
          if (!silent && prev !== wxState.kind) {
            if (wxState.kind === 'hujan') G.showToast('Hujan deras turun di Jalan Melati! Tarif KosJek/KosCar naik +40%!');
            else if (wxState.kind === 'gerimis') G.showToast('Gerimis mulai turun · Bonus tarif KosJek/KosCar +20%!');
            else G.showToast('Hujan reda, langit Jalan Melati kembali cerah.');
          }
        }

        function tickWeather(dt) {
          wxState.changeTimer -= dt;
          if (wxState.changeTimer <= 0) rollWeather(false);

          if (wxState.lightningAlpha > 0) {
            wxState.lightningAlpha = Math.max(0, wxState.lightningAlpha - dt * 2.8);
          }
          if (wxState.kind === 'hujan') {
            wxState.lightningTimer -= dt;
            if (wxState.lightningTimer <= 0) {
              wxState.lightningAlpha = 0.28 + Math.random() * 0.16;
              wxState.lightningTimer = 7 + Math.random() * 11;
            }
          }

          // Outdoor exposure when raining without car/vitamin
          if (wxState.kind === 'hujan' && typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.open && !G.streetWorld.shopOpen) {
            if (!hasRainShelter()) {
              wxState.wetExposure += dt;
              G.sim.energy = Math.max(5, (G.sim.energy || 0) - dt * 0.35);
              if (wxState.wetExposure >= 42 && !wxState.coldWarned) {
                wxState.coldWarned = true;
                G.sim.mood = Math.max(0, (G.sim.mood || 0) - 8);
                G.sim.energy = Math.max(5, (G.sim.energy || 0) - 10);
                G.showToast('Kehujanan & agak masuk angin! Berteduh di kos, pakai Mobil KosCar, atau beli Vitamin RS Melati.');
              }
            } else {
              wxState.wetExposure = Math.max(0, wxState.wetExposure - dt * 2);
            }
          }
        }

        function drawRainOverlay(ctx, W, H, t, isHeavy, showSplashes) {
          const count = isHeavy ? 105 : 48;
          ctx.save();
          // Subtle cool overcast tint
          ctx.fillStyle = isHeavy ? 'rgba(24, 38, 58, 0.16)' : 'rgba(32, 46, 64, 0.07)';
          ctx.fillRect(0, 0, W, H);

          if (isHeavy && wxState.lightningAlpha > 0.01) {
            ctx.fillStyle = `rgba(225, 240, 255, ${wxState.lightningAlpha.toFixed(3)})`;
            ctx.fillRect(0, 0, W, H);
          }

          ctx.strokeStyle = isHeavy ? 'rgba(215, 234, 255, 0.44)' : 'rgba(215, 232, 248, 0.28)';
          ctx.lineWidth = isHeavy ? 1.4 : 1.05;
          ctx.beginPath();
          const windX = isHeavy ? -11 : -5;
          for (let i = 0; i < count; i++) {
            const d = rainDrops[i];
            const py = ((d.y + t * d.spd * (isHeavy ? 1.35 : 0.92)) % 1.0) * H;
            const px = ((d.x + t * (isHeavy ? -0.18 : -0.07)) % 1.0 + 1.0) % 1.0 * W;
            ctx.moveTo(px, py);
            ctx.lineTo(px + windX, py + d.len * (isHeavy ? 1.25 : 0.85));
          }
          ctx.stroke();

          // Wet asphalt splash ripples
          if (showSplashes && isHeavy) {
            ctx.strokeStyle = 'rgba(220, 236, 255, 0.28)';
            ctx.lineWidth = 1;
            const roadTop = H * 0.78;
            for (let s = 0; s < 14; s++) {
              const phase = (t * 2.4 + s * 0.37) % 1.0;
              const sx = ((s * 173 + Math.floor(t * 2.4 + s * 0.37) * 97) % Math.max(1, Math.floor(W)));
              const sy = roadTop + ((s * 43) % Math.max(10, Math.floor(H * 0.20)));
              ctx.globalAlpha = (1 - phase) * 0.55;
              ctx.beginPath();
              ctx.ellipse(sx, sy, 3 + phase * 10, 1.2 + phase * 3.2, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
          ctx.restore();
        }

        // ---------- PART B: SISTEM KEDEKATAN NPC & EVENT HARIAN ----------
        const NPC_ROSTER = [
          {
            id: 'joko', name: 'Mas Joko', role: 'Gerobak Bakso', shopMatch: ['bakso'],
            perks: ['Kenalan', 'Diskon Bakso 10%', 'Diskon 15% + Mood +4', 'Diskon 20% + Porsi Ekstra']
          },
          {
            id: 'gorengan', name: 'Ibu Gorengan', role: 'Gerobak Gorengan', shopMatch: ['gorengan'],
            perks: ['Kenalan', 'Diskon Gorengan 10%', 'Diskon 15% + Mood +4', 'Diskon 20% + Hangat Ekstra']
          },
          {
            id: 'warung', name: 'Pak Warung', role: 'Warung Madura 24 Jam', shopMatch: ['warung', 'madura'],
            perks: ['Kenalan', 'Diskon Warung 10%', 'Diskon 15%', 'Diskon 20% + Cashback Rp1rb']
          },
          {
            id: 'sari', name: 'dr. Sari', role: 'Klinik & RS Melati', shopMatch: ['rs', 'klinik'],
            perks: ['Kenalan', 'Perhatian Khusus', 'Bonus Mood +6', 'Langganan VIP RS Melati']
          },
          {
            id: 'hendra', name: 'Aiptu Hendra', role: 'SPKT Polsek Melati', shopMatch: ['polsek'],
            perks: ['Kenalan', 'Warga Teladan', 'Relawan Jalanan', 'Sahabat Polsek Melati']
          },
          {
            id: 'dani', name: 'Mas Dani', role: 'Showroom Jaya', shopMatch: ['showroom'],
            perks: ['Kenalan', 'Relasi Showroom', 'Prioritas Servis', 'Tip Ekstra KosJek/KosCar +10%']
          }
        ];

        const DAILY_EVENTS = [
          {
            id: 'evt_mogok', title: 'Motor Warga Mogok di Depan Gang',
            desc: 'Seorang warga kesulitan mendorong motornya yang mogok ke Bengkel Jaya. Mau bantu dorong sebentar?',
            npcId: 'dani', rainOnly: false,
            yesLabel: 'Main Dorong Motor (Ritme)',
            onYes: () => {
              if (window.PlayableEventsBatch2) { window.PlayableEventsBatch2.startMogok(); return true; }
            }
          },
          {
            id: 'evt_gorengan', title: 'Promo Gorengan Sore Ibu Gorengan',
            desc: 'Ibu Gorengan lagi mau tutup lebih cepat dan nawarin paket gorengan campur super murah cuma Rp 8.000!',
            npcId: 'gorengan', rainOnly: false,
            yesLabel: 'Main Angkat Gorengan (16d)',
            onYes: () => {
              if (window.PlayableEventsBatch2) { window.PlayableEventsBatch2.startGorengan(); return true; }
            }
          },
          {
            id: 'evt_bakso', title: 'Antar Pesanan Dadakan Mas Joko',
            desc: 'Mas Joko kewalahan melayani pesanan 2 mangkuk bakso untuk pos satpam dekat sini. Bisa bantu antar cepat?',
            npcId: 'joko', rainOnly: false,
            yesLabel: 'Bantu Antar (-8 Energi → +Rp24rb)',
            onYes: () => {
              G.sim.energy = Math.max(5, (G.sim.energy || 0) - 8);
              G.sim.money += 24000;
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 10);
              addAffinity('joko', 2);
              G.showToast('Pesanan beres! Mas Joko kasih +Rp 24.000 & Akrab +2!');
            }
          },
          {
            id: 'evt_warung', title: 'Bantu Rapikan Rak Warung Madura',
            desc: 'Pak Warung lagi sendirian terima kiriman dus mi instan. Mau bantu susun rak 15 menit?',
            npcId: 'warung', rainOnly: false,
            yesLabel: 'Bantu Susun (-12 Energi → +Rp20rb & +1 Mi)',
            onYes: () => {
              G.sim.energy = Math.max(5, (G.sim.energy || 0) - 12);
              G.sim.money += 20000;
              G.sim.mie = (G.sim.mie || 0) + 1;
              addAffinity('warung', 2);
              G.showToast('Pak Warung senang! Dapat +Rp 20.000, +1 Mi Instan & Akrab +2!');
            }
          },
          {
            id: 'evt_hujan_halte', title: 'Penumpang Terjebak Hujan di Halte',
            desc: 'Ada karyawan kehujanan di halte depan Jalan Raya Melati butuh tumpangan cepat pulang!',
            npcId: 'sari', rainOnly: true,
            yesLabel: 'Jemput Sekarang (-10 Energi → +Rp32rb / +48rb Mobil)',
            onYes: () => {
              const v = (window.ShowroomSystem && window.ShowroomSystem.getActiveVehicle) ? window.ShowroomSystem.getActiveVehicle() : null;
              const pay = (v && v.isCar) ? 48000 : 32000;
              G.sim.energy = Math.max(5, (G.sim.energy || 0) - 10);
              G.sim.money += pay;
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 15);
              addAffinity('sari', 2);
              G.showToast(`Penumpang selamat sampai rumah! Dapat +Rp ${pay.toLocaleString('id-ID')} & Mood +15!`);
            }
          },
          {
            id: 'evt_hendra', title: 'Relawan Penyeberangan Sore RS Melati',
            desc: 'Aiptu Hendra butuh bantuan sebentar mengatur penyeberangan warga di depan Klinik & RS Melati.',
            npcId: 'hendra', rainOnly: false,
            yesLabel: 'Ikut Bantu (-10 Energi → +Rp22rb, Heat -1)',
            onYes: () => {
              G.sim.energy = Math.max(5, (G.sim.energy || 0) - 10);
              G.sim.money += 22000;
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 10);
              if (typeof streetBrawlHeat !== 'undefined') streetBrawlHeat = Math.max(0, (streetBrawlHeat || 0) - 1);
              addAffinity('hendra', 2);
              G.showToast('Aiptu Hendra apresiasi bantuanmu! +Rp 22.000, Heat -1 & Akrab +2!');
            }
          }
        ];

        const socState = {
          pts: { joko: 0, gorengan: 0, warung: 0, sari: 0, hendra: 0, dani: 0 },
          eventsToday: 0,
          activeEventId: null,
          nextEventTimer: 32
        };

        try {
          const rs = localStorage.getItem(SOC_KEY);
          if (rs) {
            const p = JSON.parse(rs);
            if (p && p.pts) socState.pts = Object.assign(socState.pts, p.pts);
          }
        } catch (_e) {}

        function saveSoc() {
          try { localStorage.setItem(SOC_KEY, JSON.stringify({ pts: socState.pts })); } catch (_e) {}
        }

        function getLevel(pts) {
          if (pts >= 10) return 3;
          if (pts >= 6) return 2;
          if (pts >= 3) return 1;
          return 0;
        }

        function addAffinity(npcId, delta) {
          if (!npcId || typeof socState.pts[npcId] !== 'number') return;
          const prevLv = getLevel(socState.pts[npcId]);
          socState.pts[npcId] = Math.min(12, socState.pts[npcId] + delta);
          const nextLv = getLevel(socState.pts[npcId]);
          saveSoc();
          if (nextLv > prevLv) {
            const npc = NPC_ROSTER.find((n) => n.id === npcId);
            if (npc) G.showToast(`Kedekatan ${npc.name} naik ke Lv ${nextLv}: ${npc.perks[nextLv]}!`);
          }
        }

        function resolveNpcByShop(shopLabel) {
          const low = String(shopLabel || '').toLowerCase();
          return NPC_ROSTER.find((n) => n.shopMatch.some((k) => low.includes(k))) || null;
        }

        function getShopDiscountPct(shopLabel) {
          const npc = resolveNpcByShop(shopLabel);
          if (!npc) return 0;
          const lv = getLevel(socState.pts[npc.id] || 0);
          return lv >= 3 ? 0.20 : (lv === 2 ? 0.15 : (lv === 1 ? 0.10 : 0));
        }

        function onShopPurchase(shopLabel, appliedDisc) {
          const npc = resolveNpcByShop(shopLabel);
          if (!npc) return;
          addAffinity(npc.id, 1);
          const lv = getLevel(socState.pts[npc.id] || 0);
          if (lv >= 2 && (npc.id === 'joko' || npc.id === 'gorengan')) {
            G.sim.mood = Math.min(100, (G.sim.mood || 0) + 4);
          }
          if (lv >= 3 && npc.id === 'warung') {
            G.sim.money += 1000;
          }
        }

        function spawnDailyEvent() {
          if (socState.activeEventId || socState.eventsToday >= 2) return;
          if (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew()) return;
          const pool = DAILY_EVENTS.filter((e) => {
            if (e.rainOnly && wxState.kind === 'cerah') return false;
            if (typeof G.v17IsLandmarkOpen === 'function') {
              if (e.id === 'evt_gorengan' && !G.v17IsLandmarkOpen('gorengan')) return false;
              if (e.id === 'evt_bakso' && !G.v17IsLandmarkOpen('bakso')) return false;
              if (e.id === 'evt_mogok' && !G.v17IsLandmarkOpen('bengkel')) return false;
            }
            return true;
          });
          const picked = pool[Math.floor(Math.random() * pool.length)];
          if (!picked) return;
          socState.activeEventId = picked.id;
          socState.eventsToday += 1;
          syncEventBanner();
        }

        function syncEventBanner() {
          const banner = document.getElementById('daily-event-banner');
          const titleEl = document.getElementById('deb-title');
          const dot = document.getElementById('sm2d-soc-dot');
          const ev = DAILY_EVENTS.find((e) => e.id === socState.activeEventId) || null;
          if (dot) dot.style.display = ev ? 'inline-flex' : 'none';
          if (banner && titleEl) {
            if (ev && typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.open && !G.streetWorld.shopOpen) {
              titleEl.textContent = ev.title;
              banner.classList.add('show');
            } else {
              banner.classList.remove('show');
            }
          }
        }

        function renderSocialModal() {
          syncWxHud();
          const evBox = document.getElementById('soc-active-event-box');
          const grid = document.getElementById('soc-npc-grid');
          const ev = DAILY_EVENTS.find((e) => e.id === socState.activeEventId) || null;

          if (evBox) {
            const peSys = window.PlayableEventsSystem;
            if (ev) {
              const peMeta = (peSys && typeof peSys.getMeta === 'function') ? peSys.getMeta(ev.id) : null;
              const btnLabel = peMeta ? peMeta.actionLabel : ev.yesLabel;
              const locNote = peMeta ? `<div style="font-size:11px;font-weight:800;color:#92400E;margin-bottom:6px;">Lokasi: ${peMeta.locationText} · ${peMeta.modeTag}</div>` : '';
              evBox.style.display = 'block';
              evBox.innerHTML = `
                <div class="soc-ev-kicker">${peMeta ? 'EVENT INTERAKTIF AKTIF' : 'EVENT HARIAN AKTIF'}</div>
                <h4>${ev.title}</h4>
                ${locNote}
                <p>${ev.desc}</p>
                <div class="soc-ev-btns">
                  <button type="button" class="rs-buy-btn" id="soc-ev-yes" style="background:#1B7A4A;">${btnLabel}</button>
                  <button type="button" class="rs-close-btn" id="soc-ev-no">Lewati</button>
                </div>`;
              const yBtn = document.getElementById('soc-ev-yes');
              const nBtn = document.getElementById('soc-ev-no');
              if (yBtn) yBtn.addEventListener('click', () => {
                if (peMeta && peSys && typeof peSys.startOrNavigate === 'function') {
                  closeSocialModal();
                  peSys.startOrNavigate(ev.id);
                  return;
                }
                const res = ev.onYes();
                if (res === false) return;
                socState.activeEventId = null;
                G.updateSimHUD();
                if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
                syncEventBanner();
                renderSocialModal();
                G.playTone(659.25, 0.09, 'triangle', 0.06);
              });
              if (nBtn) nBtn.addEventListener('click', () => {
                if (peSys && typeof peSys.cancelLive === 'function') peSys.cancelLive(true);
                socState.activeEventId = null;
                syncEventBanner();
                renderSocialModal();
              });
            } else {
              evBox.style.display = 'block';
              evBox.innerHTML = `
                <div class="v20-bento-body">
                  <div class="v20-bento-kicker is-ev">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"/></svg>
                    <span>EVENT JALAN MELATI</span>
                  </div>
                  <p>Belum ada event aktif. Cari event interaktif sekarang.</p>
                </div>
                <div class="soc-ev-btns">
                  <button type="button" class="v20-bento-btn is-amber" id="soc-ev-find">Cari Event Interaktif</button>
                </div>`;
              const fBtn = document.getElementById('soc-ev-find');
              if (fBtn) fBtn.addEventListener('click', () => {
                const pePool = ['evt_hendra', 'evt_warung', 'evt_bakso', 'evt_hujan_halte'];
                const avail = pePool.filter((id) => id !== 'evt_hujan_halte' || wxState.kind !== 'cerah');
                const last = socState._lastManualPick || '';
                const filtered = avail.length > 1 ? avail.filter((id) => id !== last) : avail;
                const pick = filtered[Math.floor(Math.random() * filtered.length)] || 'evt_hendra';
                socState._lastManualPick = pick;
                socState.activeEventId = pick;
                syncEventBanner();
                renderSocialModal();
                G.playTone(540, 0.07, 'triangle', 0.05);
              });
            }
          }

          if (!grid) return;
          const V20_NPC_AVATARS = {"joko": "./game-assets/images/img_0c2236b0f4069d.webp", "gorengan": "./game-assets/images/img_a80c80bce745ed.webp", "warung": "./game-assets/images/img_252a28cc53c2f6.webp", "sari": "./game-assets/images/img_61562a9caa0f4d.webp", "hendra": "./game-assets/images/img_7e9afbecaf58e3.webp", "dani": "./game-assets/images/img_549c9f0a9a19e5.webp"};
          const V20_NPC_META = {
            joko:     { badge: 'is-amber', lvCls: 'is-green', ic: '<path d="M22 10H2v2c0 3.87 3.13 7 7 7h6c3.87 0 7-3.13 7-7v-2zM7 4h2v4H7V4zm4 0h2v4h-2V4zm4 0h2v4h-2V4z"/>' },
            gorengan: { badge: 'is-orange', lvCls: 'is-green', ic: '<path d="M13.5 2.5C13.5 2.5 17 6 17 10.5c0 2.76-2.24 5-5 5s-5-2.24-5-5c0-1.95 1.12-3.64 2.75-4.46-.18 1.24.44 2.46 1.5 2.96-.1-1.9.75-4.2 2.25-6.5zM12 22c-3.87 0-7-3.13-7-7 0-2.6 1.4-4.88 3.5-6.1-.3 1.5.4 3.1 1.7 3.9 1.6.9 3.6.3 4.5-1.3.5-.9.6-2 .3-3C17.4 9.7 19 12.2 19 15c0 3.87-3.13 7-7 7z"/>' },
            warung:   { badge: 'is-amber', lvCls: 'is-green', ic: '<path d="M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z"/>' },
            sari:     { badge: 'is-teal',  lvCls: 'is-teal',  ic: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6V4z"/>' },
            hendra:   { badge: 'is-blue',  lvCls: 'is-blue',  ic: '<path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm0 5.2 1.2 2.4 2.6.4-1.9 1.9.45 2.6L12 13.3l-2.35 1.2.45-2.6-1.9-1.9 2.6-.4L12 7.2z"/>' },
            dani:     { badge: 'is-sky',   lvCls: 'is-blue',  ic: '<path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v7c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-7l-2.08-5.99zM5 11l1.5-4.5h11L19 11H5z"/>' }
          };
          grid.innerHTML = '';
          NPC_ROSTER.forEach((n) => {
            const pts = socState.pts[n.id] || 0;
            const lv = getLevel(pts);
            const pct = Math.min(100, Math.round((pts / 10) * 100));
            const meta = V20_NPC_META[n.id] || { badge: 'is-blue', lvCls: 'is-green', ic: '' };
            const av = V20_NPC_AVATARS[n.id] || '';
            const card = document.createElement('div');
            card.className = 'soc-npc-card';
            card.innerHTML = `
              <div class="v20-npc-av-wrap">
                <img class="v20-npc-av" src="${av}" alt="${n.name}" />
                <span class="v20-npc-ic-badge ${meta.badge}" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="currentColor">${meta.ic}</svg>
                </span>
              </div>
              <div class="v20-npc-info">
                <div class="soc-npc-top">
                  <div class="v20-npc-titles">
                    <strong>${n.name}</strong>
                    <span class="soc-npc-role">${n.role}</span>
                  </div>
                  <span class="soc-lv-pill ${meta.lvCls}">Lv ${lv}</span>
                </div>
                <div class="soc-bar"><span style="width:${pct}%"></span></div>
                <div class="soc-perk">${n.perks[lv]}</div>
              </div>`;
            grid.appendChild(card);
          });
        }

        function openSocialModal() {
          const modal = document.getElementById('social-modal');
          if (!modal) return;
          G.streetWorld.shopOpen = true;
          renderSocialModal();
          modal.classList.add('open');
          const b = document.getElementById('daily-event-banner');
          if (b) b.classList.remove('show');
          G.playTone(520, 0.06, 'sine', 0.04);
        }

        function closeSocialModal() {
          const modal = document.getElementById('social-modal');
          if (!modal || !modal.classList.contains('open')) return;
          modal.classList.remove('open');
          G.streetWorld.shopOpen = false;
          syncEventBanner();
        }

        function tickSocial(dt) {
          if (typeof G.streetMap2DState === 'undefined' || !G.streetMap2DState.open || G.streetWorld.shopOpen) return;
          if (!socState.activeEventId && socState.eventsToday < 2) {
            socState.nextEventTimer -= dt;
            if (socState.nextEventTimer <= 0) {
              spawnDailyEvent();
              socState.nextEventTimer = 65 + Math.random() * 45;
            }
          }
        }

        // Bind UI buttons
        const wxPill = document.getElementById('sm2d-weather-pill');
        if (wxPill) wxPill.addEventListener('click', () => {
          const bonus = wxState.kind === 'hujan' ? '+40%' : (wxState.kind === 'gerimis' ? '+20%' : 'normal');
          G.showToast(`Cuaca Jalan Melati: ${wxState.kind.toUpperCase()} · Tarif KosJek/KosCar ${bonus}.`);
        });
        const socBtn = document.getElementById('sm2d-social-btn');
        if (socBtn) socBtn.addEventListener('click', openSocialModal);
        const socClose = document.getElementById('social-close-btn');
        if (socClose) socClose.addEventListener('click', closeSocialModal);
        const socModal = document.getElementById('social-modal');
        if (socModal) socModal.addEventListener('click', (e) => { if (e.target === socModal) closeSocialModal(); });
        const wxCycle = document.getElementById('soc-wx-cycle-btn');
        if (wxCycle) wxCycle.addEventListener('click', () => {
          const order = ['cerah', 'gerimis', 'hujan'];
          wxState.kind = order[(order.indexOf(wxState.kind) + 1) % order.length];
          saveWx();
          syncWxHud();
          G.showToast(`Prakiraan berganti ke ${wxState.kind.toUpperCase()}!`);
        });
        const debOpen = document.getElementById('deb-open-btn');
        if (debOpen) debOpen.addEventListener('click', openSocialModal);
        const debDis = document.getElementById('deb-dismiss-btn');
        if (debDis) debDis.addEventListener('click', () => {
          const b = document.getElementById('daily-event-banner');
          if (b) b.classList.remove('show');
        });
        window.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && socModal && socModal.classList.contains('open')) {
            e.preventDefault();
            closeSocialModal();
          } else if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey && !e.altKey) {
            if (socModal && socModal.classList.contains('open')) { closeSocialModal(); return; }
            if (!G.streetWorld.shopOpen && !(typeof G.phoneState !== 'undefined' && G.phoneState.open) && !(typeof G.brawlState !== 'undefined' && G.brawlState.open)) {
              openSocialModal();
            }
          }
        });

        window.WeatherSystem = {
          state: wxState,
          tick: tickWeather,
          onNextDay: () => rollWeather(true),
          getKosJekSurge: (fare) => Math.round((fare || 0) * (wxState.kind === 'hujan' ? 0.40 : (wxState.kind === 'gerimis' ? 0.20 : 0))),
          drawStreetRain2D: (ctx, W, H, t) => {
            if (wxState.kind === 'cerah') return;
            drawRainOverlay(ctx, W, H, t, wxState.kind === 'hujan', true);
          },
          drawBrawlRain: (ctx, t) => {
            if (wxState.kind === 'cerah') return;
            drawRainOverlay(ctx, 1280, 720, t, wxState.kind === 'hujan', false);
          }
        };

        window.SocialSystem = {
          state: socState,
          tick: tickSocial,
          addAffinity,
          getShopDiscountPct,
          onShopPurchase,
          getKosJekTipBonus: (fare) => getLevel(socState.pts.dani || 0) >= 3 ? Math.round((fare || 0) * 0.10) : 0,
          onNextDay: () => {
            socState.eventsToday = 0;
            socState.activeEventId = null;
            socState.nextEventTimer = 26 + Math.random() * 22;
            syncEventBanner();
          },
          openSocialModal,
          clearActiveEvent: () => {
            socState.activeEventId = null;
            syncEventBanner();
          },
          syncEventBanner
        };

        syncWxHud();
      })();
      // === END FASE 5 WEATHER & SOCIAL ===

      // =========================================================================
      // v16.58: KOSJEK & KOSCAR PRO — PHOTOREALISTIC CUSTOMER/CARGO SPRITES + OPSI B DIEGETIC STOP
      // =========================================================================
      window.KOSJEK_PRO_ASSETS = {
        pillion: "./game-assets/images/img_1ec4becf2810b3.webp",
        custFemale: "./game-assets/images/img_ebabf18f9810a3.webp",
        foodBag: "./game-assets/images/img_f132357fa445b0.webp",
        parcelBox: "./game-assets/images/img_5b170ef0787d0f.webp"
      ,
        custDodi: "./game-assets/images/img_2d9d1e23e70ec2.webp",
        custBudi: "./game-assets/images/img_62f4f98f5e612c.webp",
        custSari: "./game-assets/images/img_513b86e7ceaf14.webp",
        custFajar: "./game-assets/images/img_a7eae02d9edca6.webp"};

      (function initKosJekProOverhaul() {
        const SPEED_BUMPS = [420, 920];
        // Clear sidewalk horizontal offsets (in 1280px logical units) so waiting customers & pole signs NEVER block carts, vendors, or shop doors!
        const PICKUP_SPOT_OFFSETS = {
          kos:       104,   // open sidewalk right of Kos gate
          bakso:     -96,   // open sidewalk left of Gerobak Bakso
          warung:     96,   // open sidewalk right of Warung Madura
          gorengan: -102,   // open sidewalk left of Gerobak Gorengan (clear of cart & Ibu!)
          kopdes:    108,   // open sidewalk right of Kopdes entrance
          mbg:      -108,   // open sidewalk left of Dapur MBG
          bengkel:    96,   // open sidewalk right of Bengkel Jaya (clear of Bang Jaya!)
          rs_melati: 108,   // open sidewalk right of RS Melati
          polsek:    108,   // open sidewalk right of Polsek Melati
          showroom: -108    // open sidewalk left of Showroom Jaya
        };
        function getClearSpotWorldX(lm) {
          if (!lm) return 640;
          const off = (PICKUP_SPOT_OFFSETS[lm.id] != null) ? PICKUP_SPOT_OFFSETS[lm.id] : 96;
          return Math.max(76, Math.min(1204, (lm.worldX || Math.round((lm.xNorm || 0.5) * 1280)) + off));
        }
        let bumpCooldown = 0;
        let bumpWarningTimer = 0;
        let bumpWarningText = '';
        let lastFrameMs = performance.now();
        let celebration = null;

        // Preload photorealistic customer, pillion & cargo sprites
        const kjSprites = { pillion: null, custFemale: null, custDodi: null, custBudi: null, custSari: null, custFajar: null, foodBag: null, parcelBox: null };
        Object.keys(window.KOSJEK_PRO_ASSETS).forEach((k) => {
          const im = new Image();
          im.onload = () => { kjSprites[k] = im; };
          im.src = window.KOSJEK_PRO_ASSETS[k];
        });

        function getCustomerKey(preset) {
          const n = String((preset && (preset.name || preset.customer)) || '').toLowerCase();
          if (n.includes('rina') || n.includes('nita')) return 'custFemale';
          if (n.includes('dodi') || n.includes('dani')) return 'custDodi';
          if (n.includes('budi')) return 'custBudi';
          if (n.includes('sari')) return 'custSari';
          if (n.includes('fajar')) return 'custFajar';
          return 'custFemale';
        }
        function getCustomerSprite(preset) {
          const key = getCustomerKey(preset);
          return kjSprites[key] || kjSprites.custFemale || kjSprites.custDodi || kjSprites.custBudi || null;
        }

        function onPickup(ord) {
          if (!ord) return;
          ord.cargoIntegrity = 100;
          ord.proReqDone = false;
          ord.proReqBonus = 0;
          ord.proReqProgress = 0;
          ord.proBubbleText = '';
          ord.proBubbleTimer = 0;
          const veh = (window.ShowroomSystem && window.ShowroomSystem.getActiveVehicle) ? window.ShowroomSystem.getActiveVehicle() : null;
          if (ord.type === 'ride') {
            if (veh && veh.isCar) {
              ord.proReqType = 'car_vip';
              ord.proReqText = 'Wah adem banget KosCar-nya! ⭐5';
              ord.proReqDone = true;
              ord.proReqBonus = 5000;
              ord.proBubbleText = ord.proReqText;
              ord.proBubbleTimer = 4.2;
            } else {
              const isRain = (window.WeatherSystem && window.WeatherSystem.isRaining && window.WeatherSystem.isRaining());
              if (isRain || Math.random() < 0.45) {
                ord.proReqType = 'gentle';
                ord.proReqText = isRain ? 'Pelan-pelan bang, jalan licin!' : 'Santai aja ya bang, nggak buru-buru';
              } else {
                ord.proReqType = 'fast';
                ord.proReqText = 'Agak ngebut bang, udah mepet nih!';
              }
              ord.proBubbleText = ord.proReqText;
              ord.proBubbleTimer = 5.5;
            }
          } else if (ord.type === 'food') {
            ord.proBubbleText = 'Jaga kuah tetap panas! Pelan di polisi tidur.';
            ord.proBubbleTimer = 3.8;
          } else {
            ord.proBubbleText = 'Paket Fragile! Pelan saat lewat polisi tidur.';
            ord.proBubbleTimer = 3.8;
          }
        }

        function onDropoff(ord, lm) {
          let bonus = 0;
          let label = '';
          if (ord.type === 'ride') {
            if (ord.proReqDone) {
              bonus = ord.proReqBonus || 5000;
              label = 'Tip Penumpang Puas';
            }
          } else {
            const integ = Math.round(ord.cargoIntegrity != null ? ord.cargoIntegrity : 100);
            if (integ >= 85) {
              bonus = 4500;
              label = ord.type === 'food' ? 'Bonus Hangat & Utuh' : 'Bonus Paket Mulus';
            }
          }
          if (lm) {
            const p = ord.preset || {};
            celebration = {
              zone: lm.zone,
              worldX: getClearSpotWorldX(lm),
              custKey: getCustomerKey(p),
              text: bonus > 0 ? '⭐5 Makasih Bang!' : 'Makasih ya Bang!',
              subText: bonus > 0 ? `+${G.formatRp(bonus)} (${label})` : `⭐ ${(G.kosjekState.rating || 4.9).toFixed(2)}`,
              timer: 2.8,
              maxTimer: 2.8
            };
          }
          return { bonus, label };
        }

        function tickSimulation(dt, ord, smState) {
          if (bumpCooldown > 0) bumpCooldown = Math.max(0, bumpCooldown - dt);
          if (bumpWarningTimer > 0) bumpWarningTimer = Math.max(0, bumpWarningTimer - dt);
          if (celebration) {
            celebration.timer -= dt;
            if (celebration.timer <= 0) celebration = null;
          }
          if (!ord || ord.phase !== 'dropoff' || !smState || !smState.open) return;
          if (ord.proBubbleTimer > 0) ord.proBubbleTimer = Math.max(0, ord.proBubbleTimer - dt);

          const isBike = smState.mode === 'bike';
          const absVel = Math.abs(smState.velX || 0);

          if (isBike && (ord.type === 'food' || ord.type === 'send') && bumpCooldown <= 0) {
            for (let i = 0; i < SPEED_BUMPS.length; i++) {
              if (Math.abs(smState.worldX - SPEED_BUMPS[i]) < 24 && absVel > 235) {
                bumpCooldown = 1.25;
                ord.cargoIntegrity = Math.max(35, (ord.cargoIntegrity != null ? ord.cargoIntegrity : 100) - 12);
                ord.bumps = (ord.bumps || 0) + 1;
                bumpWarningText = ord.type === 'food' ? 'Kuah goyang! Pelanin di polisi tidur!' : 'Paket keguncang! Pelanin!';
                bumpWarningTimer = 2.0;
                if (typeof G.showToast === 'function') G.showToast(bumpWarningText);
                if (typeof G.playTone === 'function') G.playTone(145, 0.09, 'sawtooth', 0.05);
                break;
              }
            }
          }

          if (ord.type === 'food' && ord.cargoIntegrity != null) {
            ord.cargoIntegrity = Math.max(40, ord.cargoIntegrity - dt * 0.45);
          }

          if (ord.type === 'ride' && !ord.proReqDone && isBike) {
            if (ord.proReqType === 'fast' && absVel >= 245) {
              ord.proReqProgress = (ord.proReqProgress || 0) + dt;
              if (ord.proReqProgress >= 1.5) {
                ord.proReqDone = true;
                ord.proReqBonus = 5000;
                ord.proBubbleText = 'Wih mantap ngebutnya! ⭐5 +Tip!';
                ord.proBubbleTimer = 3.2;
                if (typeof G.playTone === 'function') G.playTone(880, 0.08, 'triangle', 0.05);
              }
            } else if (ord.proReqType === 'gentle' && absVel > 35 && absVel <= 205) {
              ord.proReqProgress = (ord.proReqProgress || 0) + dt;
              if (ord.proReqProgress >= 2.0) {
                ord.proReqDone = true;
                ord.proReqBonus = 5000;
                ord.proBubbleText = 'Enak banget bawanya! ⭐5 +Tip!';
                ord.proBubbleTimer = 3.2;
                if (typeof G.playTone === 'function') G.playTone(880, 0.08, 'triangle', 0.05);
              }
            }
          }
        }

        function drawSpeedBumps(ctx, W, bikeRoadY, scaleFactor) {
          for (let i = 0; i < SPEED_BUMPS.length; i++) {
            const bx = (SPEED_BUMPS[i] / 1280) * W;
            const bw = 28 * scaleFactor;
            const bh = 7 * scaleFactor;
            ctx.save();
            ctx.fillStyle = 'rgba(20, 22, 26, 0.72)';
            ctx.beginPath();
            ctx.ellipse(bx, bikeRoadY + 4 * scaleFactor, bw * 0.56, bh * 0.72, 0, 0, Math.PI * 2);
            ctx.fill();
            for (let s = -2; s <= 2; s++) {
              ctx.fillStyle = (s % 2 === 0) ? 'rgba(250, 204, 21, 0.88)' : 'rgba(24, 24, 27, 0.88)';
              ctx.fillRect(bx + s * (bw * 0.16) - 2.2 * scaleFactor, bikeRoadY + 1 * scaleFactor, 4.2 * scaleFactor, bh * 0.82);
            }
            ctx.restore();
          }
        }

        // OPSI B: Diegetic Indonesian roadside "TITIK JEMPUT / ANTAR" pole sign + weathered asphalt parking bay paint!
        function drawDiegeticStopMarker(ctx, zx, bikeRoadY, sidewalkY, scaleFactor, timeSec, isPickup, inside) {
          const s = scaleFactor;
          const bayW = 114 * s;
          const bayH = 18 * s;
          const bayTop = bikeRoadY - 6 * s;
          const bayBot = bayTop + bayH;
          // 1. Static weathered real asphalt paint bay lines (no pulsing!)
          ctx.save();
          const paintAlpha = inside ? 0.72 : 0.44;
          ctx.strokeStyle = isPickup
            ? `rgba(232, 245, 233, ${paintAlpha.toFixed(2)})`
            : `rgba(254, 243, 199, ${paintAlpha.toFixed(2)})`;
          ctx.lineWidth = (inside ? 2.6 : 2.1) * s;
          ctx.lineCap = 'butt';
          // Subtle perspective trapezoid parking bay outline along curb
          const topHalf = bayW * 0.46;
          const botHalf = bayW * 0.52;
          ctx.beginPath();
          // Left bracket
          ctx.moveTo(zx - topHalf + 14 * s, bayTop);
          ctx.lineTo(zx - topHalf, bayTop);
          ctx.lineTo(zx - botHalf, bayBot);
          ctx.lineTo(zx - botHalf + 18 * s, bayBot);
          // Right bracket
          ctx.moveTo(zx + topHalf - 14 * s, bayTop);
          ctx.lineTo(zx + topHalf, bayTop);
          ctx.lineTo(zx + botHalf, bayBot);
          ctx.lineTo(zx + botHalf - 18 * s, bayBot);
          ctx.stroke();

          // Subtle center dashed curb paint line
          ctx.setLineDash([7 * s, 6 * s]);
          ctx.strokeStyle = isPickup
            ? `rgba(52, 211, 153, ${(inside ? 0.65 : 0.34).toFixed(2)})`
            : `rgba(251, 191, 36, ${(inside ? 0.65 : 0.34).toFixed(2)})`;
          ctx.lineWidth = 2.0 * s;
          ctx.beginPath();
          ctx.moveTo(zx - botHalf + 22 * s, bayBot);
          ctx.lineTo(zx + botHalf - 22 * s, bayBot);
          ctx.stroke();
          ctx.setLineDash([]);

          // 2. Diegetic Indonesian roadside metal pole sign planted cleanly on open sidewalk beside customer!
          const poleX = zx - 30 * s;
          const poleBaseY = sidewalkY + 1 * s;
          const poleH = 50 * s;

          // Ground shadow of pole & plinth
          ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
          ctx.beginPath();
          ctx.ellipse(poleX + 3 * s, poleBaseY, 10 * s, 3.2 * s, 0, 0, Math.PI * 2);
          ctx.fill();

          // Small concrete base block
          ctx.fillStyle = '#9ca3af';
          ctx.fillRect(poleX - 5 * s, poleBaseY - 4 * s, 10 * s, 4.5 * s);
          ctx.fillStyle = '#6b7280';
          ctx.fillRect(poleX - 5 * s, poleBaseY - 1.5 * s, 10 * s, 2 * s);

          // Metallic galvanized steel pole
          const poleGrad = ctx.createLinearGradient(poleX - 2 * s, 0, poleX + 2 * s, 0);
          poleGrad.addColorStop(0, '#475569');
          poleGrad.addColorStop(0.45, '#cbd5e1');
          poleGrad.addColorStop(1, '#334155');
          ctx.fillStyle = poleGrad;
          ctx.fillRect(poleX - 1.8 * s, poleBaseY - poleH, 3.6 * s, poleH - 3.5 * s);

          // Sleek compact signboard plate at top of pole
          const pw = 46 * s;
          const ph = 20 * s;
          const sx = poleX - pw * 0.5;
          const sy = poleBaseY - poleH - ph + 4 * s;

          // Subtle drop shadow behind plate
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.beginPath();
          ctx.roundRect(sx + 1.5 * s, sy + 2 * s, pw, ph, 4 * s);
          ctx.fill();

          // Plate body (Ojol emerald green for pickup, warm amber for dropoff)
          ctx.fillStyle = isPickup ? '#146c35' : '#b45309';
          ctx.strokeStyle = '#f8fafc';
          ctx.lineWidth = 1.6 * s;
          ctx.beginPath();
          ctx.roundRect(sx, sy, pw, ph, 4 * s);
          ctx.fill();
          ctx.stroke();

          // Tiny crisp sign text
          ctx.fillStyle = isPickup ? '#bbf7d0' : '#fef3c7';
          ctx.font = `800 ${Math.round(5.6 * s)}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('KOSJEK', poleX, sy + 6.2 * s);

          ctx.fillStyle = '#ffffff';
          ctx.font = `900 ${Math.round(6.4 * s)}px "JetBrains Mono", monospace`;
          ctx.fillText(isPickup ? 'TITIK JEMPUT' : 'TITIK ANTAR', poleX, sy + 14.0 * s);

          // v16.68: Clean diegetic pole sign without pulsing LED dot
          ctx.restore();
        }

        function drawRoadLayer(ctx, W, H, z, bikeRoadY, sidewalkBaseY, curbTopY, scaleFactor, timeSec, ord, landmarks, smState) {
          const nowMs = performance.now();
          const dt = Math.min(0.08, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
          lastFrameMs = nowMs;
          tickSimulation(dt, ord, smState);

          if (ord && ord.phase === 'dropoff' && (ord.type === 'food' || ord.type === 'send')) {
            drawSpeedBumps(ctx, W, bikeRoadY, scaleFactor);
          }

          if (!ord) return;
          const isPickup = ord.phase === 'pickup';
          const targetObj = isPickup ? ord.pickup : ord.dropoff;
          const lm = targetObj && landmarks[targetObj.id];
          if (!lm) return;

          const colGlow = isPickup ? 'rgba(16, 185, 129, ' : 'rgba(245, 158, 11, ';
          const pSX = (smState.worldX / 1280) * W;
          const spotWorldX = getClearSpotWorldX(lm);
          let targetSX = lm.zone === z ? ((spotWorldX / 1280) * W) : (lm.zone > z ? W - 22 : 22);
          const dir = targetSX >= pSX ? 1 : -1;
          const distPx = Math.abs(targetSX - pSX);

          // 1. Subtle flat perspective asphalt chevrons ("» » »") ahead of player
          if (distPx > 72 * scaleFactor) {
            ctx.save();
            const startX = pSX + dir * (66 * scaleFactor);
            const spacing = 26 * scaleFactor;
            for (let i = 0; i < 3; i++) {
              const cx = startX + dir * (i * spacing + ((timeSec * 38) % spacing) * 0.65);
              if (cx < 24 || cx > W - 24) continue;
              const pulse = 0.28 + 0.48 * (0.5 + 0.5 * Math.sin(timeSec * 5.2 - i * 1.1));
              ctx.strokeStyle = colGlow + pulse.toFixed(2) + ')';
              ctx.lineWidth = 3.8 * scaleFactor;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              const cw = 8.5 * scaleFactor;
              const ch = 6.2 * scaleFactor;
              const cy = bikeRoadY + 3 * scaleFactor;
              ctx.moveTo(cx - dir * cw, cy - ch);
              ctx.lineTo(cx + dir * (cw * 0.45), cy);
              ctx.lineTo(cx - dir * cw, cy + ch);
              ctx.stroke();
            }
            ctx.restore();
          }

          // 2. Opsi B Diegetic Roadside Pole Sign + Faded Asphalt Parking Bay Lines (placed on clear sidewalk beside shop!)
          if (lm.zone === z) {
            const zx = (spotWorldX / 1280) * W;
            const wy = Math.min(curbTopY - 2, sidewalkBaseY + 1);
            const inside = Math.abs(smState.worldX - spotWorldX) <= 135 || Math.abs(smState.worldX - lm.worldX) <= 135;
            drawDiegeticStopMarker(ctx, zx, bikeRoadY, wy, scaleFactor, timeSec, isPickup, inside);

            // 3. Real Photorealistic Waiting Customer / Thermal Food Bag / Cardboard Parcel on clear Sidewalk!
            if (isPickup) {
              const wx = zx + 12 * scaleFactor;
              const s = scaleFactor;
              ctx.save();
              if (ord.type === 'ride') {
                const p = ord.preset || {};
                const spr = getCustomerSprite(p);
                if (spr) {
                  const ch = 92 * s;
                  const cw = spr.width * (ch / spr.height);
                  if (typeof G._drawSm2dRealisticCharShadow === 'function') {
                    G._drawSm2dRealisticCharShadow(ctx, spr, wx, wy, cw, ch, 1, 13.5 * s, s, 'siang', false);
                  } else {
                    ctx.fillStyle = 'rgba(0,0,0,0.3)';
                    ctx.beginPath();
                    ctx.ellipse(wx, wy, 13 * s, 3.8 * s, 0, 0, Math.PI * 2);
                    ctx.fill();
                  }
                  ctx.save();
                  ctx.translate(wx, wy);
                  const breath = 1 + Math.sin(timeSec * 2.2) * 0.008;
                  ctx.scale(1, breath);
                  ctx.drawImage(spr, -cw * 0.5, -ch, cw, ch);
                  ctx.restore();

                  // v16.68: No floating name badge above waiting customer
                }
              } else if (ord.type === 'food') {
                const bag = kjSprites.foodBag;
                ctx.fillStyle = 'rgba(0,0,0,0.28)';
                ctx.beginPath();
                ctx.ellipse(wx, wy, 14 * s, 4 * s, 0, 0, Math.PI * 2);
                ctx.fill();
                if (bag) {
                  const bh = 28 * s;
                  const bw = bag.width * (bh / bag.height);
                  ctx.drawImage(bag, wx - bw * 0.5, wy - bh, bw, bh);
                }
                // Delicate warm steam wisps
                for (let k = 0; k < 2; k++) {
                  const st = (timeSec * 1.4 + k * 0.5) % 1;
                  ctx.strokeStyle = `rgba(255,255,255,${(1 - st) * 0.65})`;
                  ctx.lineWidth = 1.6 * s;
                  ctx.beginPath();
                  ctx.moveTo(wx + (k === 0 ? -4 : 4) * s, wy - 30 * s - st * 12 * s);
                  ctx.quadraticCurveTo(wx + (k === 0 ? 0 : 8) * s, wy - 35 * s - st * 12 * s, wx + (k === 0 ? -4 : 4) * s, wy - 40 * s - st * 12 * s);
                  ctx.stroke();
                }
              } else {
                const box = kjSprites.parcelBox;
                ctx.fillStyle = 'rgba(0,0,0,0.28)';
                ctx.beginPath();
                ctx.ellipse(wx, wy, 15 * s, 4 * s, 0, 0, Math.PI * 2);
                ctx.fill();
                if (box) {
                  const bh = 25 * s;
                  const bw = box.width * (bh / box.height);
                  ctx.drawImage(box, wx - bw * 0.5, wy - bh, bw, bh);
                }
              }
              ctx.restore();
            }
          }
        }

        // Photorealistic seated pillion passenger / green thermal box / fragile parcel on BeAT & N-Max!
        function drawBikeCargo(ctx, bikeType, leftX, topY, drawW, drawH, s, speedRatio, timeSec) {
          const ord = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.activeOrder : null;
          if (!ord || ord.phase !== 'dropoff') return;

          ctx.save();
          if (ord.type === 'ride') {
            const spr = kjSprites.pillion;
            if (spr) {
              // Calibrated Option B ratios from preview_pillion_v3.png (clean knee/thigh gap + hand on behel!)
              const ph = (bikeType === 'nmax' ? 0.89 : 0.85) * drawH;
              const pw = spr.width * (ph / spr.height);
              const px = leftX + (bikeType === 'nmax' ? 0.030 : 0.020) * drawW;
              const py = topY + (bikeType === 'nmax' ? -0.250 : -0.235) * drawH;
              const lean = (speedRatio || 0) >= 0.45 ? 0.055 : 0;
              if (lean > 0) {
                ctx.translate(px + pw * 0.5, py + ph * 0.72);
                ctx.rotate(lean);
                ctx.drawImage(spr, -pw * 0.5, -ph * 0.72, pw, ph);
              } else {
                ctx.drawImage(spr, px, py, pw, ph);
              }
            }
          } else if (ord.type === 'food') {
            const bag = kjSprites.foodBag;
            if (bag) {
              const bh = (bikeType === 'nmax' ? 0.29 : 0.28) * drawH;
              const bw = bag.width * (bh / bag.height);
              const bx = leftX + (bikeType === 'nmax' ? 0.068 : 0.052) * drawW;
              const by = topY + (bikeType === 'nmax' ? 0.055 : 0.065) * drawH;
              ctx.drawImage(bag, bx, by, bw, bh);
            }
          } else {
            const box = kjSprites.parcelBox;
            if (box) {
              const bh = (bikeType === 'nmax' ? 0.275 : 0.265) * drawH;
              const bw = box.width * (bh / box.height);
              const bx = leftX + (bikeType === 'nmax' ? 0.055 : 0.042) * drawW;
              const by = topY + (bikeType === 'nmax' ? 0.068 : 0.075) * drawH;
              ctx.drawImage(box, bx, by, bw, bh);
            }
          }
          ctx.restore();
        }

        function drawCarPassenger(ctx, carType, leftX, topY, drawW, drawH, isNight) {
          const ord = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.activeOrder : null;
          if (!ord || ord.phase !== 'dropoff') return;
          ctx.save();
          const wx = leftX + drawW * 0.30;
          const wy = topY + drawH * 0.36;
          if (ord.type === 'ride') {
            if (isNight) {
              const g = ctx.createRadialGradient(wx, wy, 2, wx, wy, drawW * 0.14);
              g.addColorStop(0, 'rgba(255, 241, 198, 0.36)');
              g.addColorStop(1, 'rgba(255, 241, 198, 0)');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(wx, wy, drawW * 0.14, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
            ctx.beginPath();
            ctx.arc(wx, wy - drawH * 0.05, drawH * 0.085, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.roundRect(wx - drawH * 0.11, wy + drawH * 0.02, drawH * 0.22, drawH * 0.14, 5);
            ctx.fill();
          }
          ctx.restore();
        }

        function drawWorldOverlay(ctx, W, H, z, pSX, bikeRoadY, sidewalkBaseY, scaleFactor, timeSec, ord, smState) {
          const s = scaleFactor;
          // v16.68: Keep drop-off customer sprite standing cleanly on sidewalk with zero floating badges
          if (celebration && celebration.zone === z) {
            const cx = (celebration.worldX / 1280) * W;
            const cy = sidewalkBaseY;
            const alpha = celebration.timer < 0.5 ? celebration.timer / 0.5 : 1;
            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
            const spr = kjSprites[celebration.custKey] || kjSprites.custFemale;
            if (spr) {
              const ch = 91 * s;
              const cw = spr.width * (ch / spr.height);
              ctx.drawImage(spr, cx - cw * 0.5, cy - ch, cw, ch);
            }
            ctx.restore();
          }
        }

        function syncRadarUI(in2d, ord, landmarks, smState) {
          const el = document.getElementById('kj2d-radar-strip');
          if (!el) return;
          if (!in2d || !ord) {
            el.classList.remove('show');
            return;
          }
          el.classList.add('show');
          const isPickup = ord.phase === 'pickup';
          const target = isPickup ? ord.pickup : ord.dropoff;
          const lm = target && landmarks[target.id];
          const distM = G._getPlayerKosJekDistMeters(target);

          const badge = document.getElementById('kj-rad-badge');
          const dest = document.getElementById('kj-rad-dest');
          const dist = document.getElementById('kj-rad-dist');
          const goBtn = document.getElementById('kj-rad-go');
          if (badge) {
            badge.textContent = isPickup ? 'JEMPUT' : 'ANTAR';
            badge.className = 'kj-rad-badge' + (isPickup ? '' : ' dropoff');
          }
          if (dest) {
            const zTag = lm ? `Z${lm.zone + 1}` : '';
            dest.textContent = `${target.name} (${zTag})`;
          }
          if (dist) {
            dist.textContent = `${distM}m`;
            dist.className = 'kj-rad-dist' + (isPickup ? '' : ' dropoff');
          }
          if (goBtn) {
            goBtn.textContent = (lm && lm.zone !== smState.currentZone)
              ? (lm.zone > smState.currentZone ? `Ke Z${lm.zone + 1} →` : `← Ke Z${lm.zone + 1}`)
              : 'Gas →';
          }

          for (let zi = 0; zi < 3; zi++) {
            const seg = document.getElementById('kj-rad-z' + zi);
            if (seg) seg.classList.toggle('active-z', smState.currentZone === zi);
          }
          const totalSpan = 1280 * 3;
          const meGlobal = (smState.currentZone || 0) * 1280 + (smState.worldX || 0);
          const pinGlobal = lm ? ((lm.zone || 0) * 1280 + (lm.worldX || 640)) : meGlobal;
          const mePct = Math.max(2, Math.min(98, (meGlobal / totalSpan) * 100));
          const pinPct = Math.max(2, Math.min(98, (pinGlobal / totalSpan) * 100));
          const meEl = document.getElementById('kj-rad-me');
          const pinEl = document.getElementById('kj-rad-pin');
          if (meEl) meEl.style.left = mePct.toFixed(1) + '%';
          if (pinEl) {
            pinEl.style.left = pinPct.toFixed(1) + '%';
            pinEl.className = 'kj-rad-pin' + (isPickup ? '' : ' dropoff');
          }

          const subLbl = document.getElementById('kj-rad-sub-lbl');
          const meter = document.getElementById('kj-rad-meter');
          const fill = document.getElementById('kj-rad-meter-fill');
          if (isPickup) {
            if (subLbl) subLbl.textContent = ord.type === 'ride' ? `👋 ${ord.preset.name} menunggu di ${target.name}` : `📦 Ambil ${ord.preset.item} di ${target.name}`;
            if (meter) meter.style.display = 'none';
          } else if (ord.type === 'ride') {
            if (meter) meter.style.display = 'none';
            if (subLbl) {
              subLbl.textContent = ord.proReqDone
                ? `⭐5 Request terpenuhi! Bonus +${G.formatRp(ord.proReqBonus || 5000)}`
                : `💬 "${ord.proReqText || 'Antar sampai tujuan ya bang!'}"`;
            }
          } else {
            const integ = Math.round(ord.cargoIntegrity != null ? ord.cargoIntegrity : 100);
            if (subLbl) subLbl.textContent = (ord.type === 'food' ? `🔥 Panas: ${integ}%` : `📦 Kondisi: ${integ}%`);
            if (meter) meter.style.display = 'block';
            if (fill) {
              fill.style.width = integ + '%';
              fill.className = 'kj-rad-meter-fill' + (integ < 60 ? ' low' : (integ < 85 ? ' warn' : ''));
            }
          }
        }

        setTimeout(() => {
          const bGo = document.getElementById('kj-rad-go');
          const bCan = document.getElementById('kj-rad-cancel');
          if (bGo) bGo.addEventListener('click', (e) => { e.stopPropagation(); if (typeof G.goToKosJekTarget2D === 'function') G.goToKosJekTarget2D(); });
          if (bCan) bCan.addEventListener('click', (e) => { e.stopPropagation(); if (typeof G.cancelCourierMission === 'function') G.cancelCourierMission(false); });
        }, 300);

        window.KosJekProSystem = {
          onPickup,
          onDropoff,
          drawRoadLayer,
          drawBikeCargo,
          drawCarPassenger,
          drawWorldOverlay,
          syncRadarUI
        };
      })();
      // === END v16.58 KOSJEK PRO OVERHAUL ===

      // =========================================================================
      // v16.70: PLAYABLE EVENTS BATCH 1 (TRAFFIC CONTROL, WARUNG SORTIR, LIVE STREET RUNS)
      // =========================================================================
      (function initPlayableEventsBatch1() {
        const EVENT_META = {
          evt_hendra: {
            id: 'evt_hendra',
            kind: 'traffic',
            landmarkId: 'rs_melati',
            zone: 2,
            locationText: 'Zona 3 · Depan RS Melati',
            modeTag: 'Mini-Game Traffic Control (18d)',
            actionLabel: 'Datangi RS Melati & Mainkan',
            nearPrompt: '[E] Mulai Bantu Aiptu Hendra (Penyeberangan)'
          },
          evt_warung: {
            id: 'evt_warung',
            kind: 'sortir',
            landmarkId: 'warung',
            zone: 0,
            locationText: 'Zona 1 · Warung Madura 24J',
            modeTag: 'Mini-Game Sortir Rak Cepat (15d)',
            actionLabel: 'Datangi Warung Madura & Mainkan',
            nearPrompt: '[E] Mulai Rapikan Rak Warung Madura'
          },
          evt_bakso: {
            id: 'evt_bakso',
            kind: 'bakso_run',
            landmarkId: 'bakso',
            zone: 0,
            dropoffLandmarkId: 'polsek',
            dropoffZone: 2,
            locationText: 'Zona 1 (Gerobak Bakso) → Zona 3 (Polsek Melati)',
            modeTag: 'Live Street Run (45d · Jaga Kuah)',
            actionLabel: 'Ambil Bakso di Gerobak & Antar',
            nearPrompt: '[E] Ambil 2 Mangkuk Bakso Mas Joko'
          },
          evt_hujan_halte: {
            id: 'evt_hujan_halte',
            kind: 'rain_rescue',
            landmarkId: 'rs_melati',
            zone: 2,
            dropoffLandmarkId: 'kos',
            dropoffZone: 0,
            locationText: 'Zona 3 (Halte RS Melati) → Zona 1 (Kos Melati)',
            modeTag: 'Live Rescue Pickup (45d)',
            actionLabel: 'Jemput Warga di RS Melati',
            nearPrompt: '[E] Jemput Warga Kehujanan di Halte'
          }
        };

        const SPEED_BUMPS = [420, 920];
        let activeMini = null; // 'traffic' | 'sortir' | null
        let rafId = 0;
        let liveRun = null; // { eventId, phase:'dropoff', timer, maxTimer, integrity, dropoffId, dropoffZone, bumpCd }
        let pendingAutoStartId = null;

        // Preload stranded passenger sprite from existing KosJek photorealistic asset
        let rainPassengerImg = null;
        if (window.KOSJEK_PRO_ASSETS && (window.KOSJEK_PRO_ASSETS.custSari || window.KOSJEK_PRO_ASSETS.custFemale)) {
          const im = new Image();
          im.onload = () => { rainPassengerImg = im; };
          im.src = window.KOSJEK_PRO_ASSETS.custSari || window.KOSJEK_PRO_ASSETS.custFemale;
        }

        function getActiveEventId() {
          return (window.SocialSystem && window.SocialSystem.state) ? window.SocialSystem.state.activeEventId : null;
        }

        function clearActiveEvent() {
          if (window.SocialSystem && typeof window.SocialSystem.clearActiveEvent === 'function') {
            window.SocialSystem.clearActiveEvent();
          }
        }

        function rewardFinish(opts) {
          if (opts.energyCost) G.sim.energy = Math.max(5, (G.sim.energy || 0) - opts.energyCost);
          if (opts.money) {
            G.sim.money += opts.money;
            G.sim.earnedToday = (G.sim.earnedToday || 0) + opts.money;
          }
          if (opts.mood) G.sim.mood = Math.min(100, (G.sim.mood || 0) + opts.mood);
          if (opts.mie) G.sim.mie = (G.sim.mie || 0) + opts.mie;
          if (opts.heatDelta && typeof streetBrawlHeat !== 'undefined') {
            streetBrawlHeat = Math.max(0, (streetBrawlHeat || 0) + opts.heatDelta);
          }
          if (opts.npcId && opts.affinity && window.SocialSystem && typeof window.SocialSystem.addAffinity === 'function') {
            window.SocialSystem.addAffinity(opts.npcId, opts.affinity);
          }
          clearActiveEvent();
          G.updateSimHUD();
          if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
          if (typeof G.showToast === 'function' && opts.toast) G.showToast(opts.toast);
          if (typeof G.playTone === 'function') {
            G.playTone(587.33, 0.08, 'triangle', 0.06);
            setTimeout(() => G.playTone(783.99, 0.12, 'triangle', 0.06), 90);
          }
        }

        function closeMiniModal() {
          if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
          activeMini = null;
          const modal = document.getElementById('playable-event-modal');
          if (modal) modal.classList.remove('open');
          if (typeof G.streetWorld !== 'undefined') G.streetWorld.shopOpen = false;
        }

        // -----------------------------------------------------------------------
        // MINI-GAME 1: TRAFFIC CONTROL PENYEBERANGAN RS MELATI (evt_hendra)
        // -----------------------------------------------------------------------
        const trafficState = {
          timer: 18.0,
          crossed: 0,
          target: 4,
          stopActive: false,
          honks: 0,
          jamMeter: 0, // 0..100
          cars: [],
          peds: [],
          spawnCd: 0.4,
          pedCd: 0.6,
          lastMs: 0
        };

        function startTrafficMiniGame() {
          const modal = document.getElementById('playable-event-modal');
          const tView = document.getElementById('pe-traffic-view');
          const sView = document.getElementById('pe-sortir-view');
          if (!modal || !tView || !sView) return;
          activeMini = 'traffic';
          const _v20Ic = document.getElementById('v20-pe-head-ic');
          if (_v20Ic) {
            _v20Ic.className = 'v20-pe-head-ic is-blue';
            _v20Ic.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm0 5.2 1.2 2.4 2.6.4-1.9 1.9.45 2.6L12 13.3l-2.35 1.2.45-2.6-1.9-1.9 2.6-.4L12 7.2z"/></svg>';
          }
          if (typeof G.streetWorld !== 'undefined') G.streetWorld.shopOpen = true;
          tView.style.display = 'flex';
          sView.style.display = 'none';
          document.getElementById('pe-kicker').textContent = 'RELAWAN PENYEBERANGAN · RS MELATI';
          document.getElementById('pe-title').textContent = 'Atur Lalu Lintas Bersama Aiptu Hendra';

          trafficState.timer = 18.0;
          trafficState.crossed = 0;
          trafficState.target = 4;
          trafficState.stopActive = false;
          trafficState.honks = 0;
          trafficState.jamMeter = 0;
          trafficState.cars = [
            { x: 60, lane: 0, dir: 1, spd: 165, w: 62, col: '#E11D48', stopped: false },
            { x: 470, lane: 1, dir: -1, spd: 175, w: 66, col: '#0284C7', stopped: false }
          ];
          trafficState.peds = [
            { x: 268, y: 34, crossing: false, done: false, col: '#10B981' },
            { x: 292, y: 34, crossing: false, done: false, col: '#F59E0B' }
          ];
          trafficState.spawnCd = 1.2;
          trafficState.pedCd = 1.8;
          trafficState.lastMs = performance.now();

          syncWhistleBtn();
          modal.classList.add('open');
          if (typeof G.playTone === 'function') G.playTone(520, 0.07, 'sine', 0.05);
          rafId = requestAnimationFrame(loopTrafficMiniGame);
        }

        function syncWhistleBtn() {
          const btn = document.getElementById('pe-whistle-btn');
          if (!btn) return;
          btn.classList.toggle('is-stop', trafficState.stopActive);
          btn.textContent = trafficState.stopActive
            ? '🚦 LALU LINTAS BERHENTI · KLIK / [Spasi] UNTUK JALAN'
            : '📣 TIUP PELUIT: STOP MOBIL [Spasi]';
        }

        function toggleWhistle() {
          if (activeMini !== 'traffic') return;
          trafficState.stopActive = !trafficState.stopActive;
          syncWhistleBtn();
          if (typeof G.playTone === 'function') {
            G.playTone(trafficState.stopActive ? 1180 : 620, 0.09, 'triangle', 0.06);
          }
        }

        function loopTrafficMiniGame(nowMs) {
          if (activeMini !== 'traffic') return;
          const dt = Math.min(0.05, Math.max(0.001, (nowMs - trafficState.lastMs) / 1000));
          trafficState.lastMs = nowMs;

          trafficState.timer = Math.max(0, trafficState.timer - dt);

          // Spawn cars
          trafficState.spawnCd -= dt;
          if (trafficState.spawnCd <= 0 && trafficState.cars.length < 5) {
            const lane = Math.random() < 0.5 ? 0 : 1;
            const dir = lane === 0 ? 1 : -1;
            const sx = dir > 0 ? -75 : 635;
            const tooClose = trafficState.cars.some((c) => c.lane === lane && Math.abs(c.x - sx) < 120);
            if (!tooClose) {
              const cols = ['#E11D48', '#0284C7', '#D97706', '#4F46E5', '#475569'];
              trafficState.cars.push({
                x: sx, lane, dir,
                spd: 145 + Math.random() * 55,
                w: 58 + Math.random() * 14,
                col: cols[Math.floor(Math.random() * cols.length)],
                stopped: false
              });
              trafficState.spawnCd = 1.15 + Math.random() * 0.9;
            }
          }

          // Spawn waiting pedestrians up to remaining target
          const activePeds = trafficState.peds.filter((p) => !p.done).length;
          if (trafficState.crossed + activePeds < trafficState.target) {
            trafficState.pedCd -= dt;
            if (trafficState.pedCd <= 0) {
              const pCols = ['#10B981', '#F59E0B', '#EC4899', '#38BDF8'];
              trafficState.peds.push({
                x: 262 + (Math.random() * 36),
                y: 34,
                crossing: false,
                done: false,
                col: pCols[(trafficState.crossed + activePeds) % pCols.length]
              });
              trafficState.pedCd = 1.3;
            }
          }

          // Move cars (respect stop line at zebra cross x: 240..320)
          let stoppedCount = 0;
          for (let i = trafficState.cars.length - 1; i >= 0; i--) {
            const c = trafficState.cars[i];
            let mustStop = false;
            if (trafficState.stopActive) {
              if (c.dir > 0 && c.x + c.w >= 218 && c.x + c.w <= 246) mustStop = true;
              if (c.dir < 0 && c.x <= 342 && c.x >= 314) mustStop = true;
            }
            // Queue behind car ahead in same lane
            for (let j = 0; j < trafficState.cars.length; j++) {
              if (i === j) continue;
              const o = trafficState.cars[j];
              if (o.lane !== c.lane) continue;
              const gap = c.dir > 0 ? (o.x - (c.x + c.w)) : (c.x - (o.x + o.w));
              if (gap > -4 && gap < 18) { mustStop = true; break; }
            }
            c.stopped = mustStop;
            if (mustStop) {
              stoppedCount++;
            } else {
              c.x += c.dir * c.spd * dt;
            }
            if ((c.dir > 0 && c.x > 640) || (c.dir < 0 && c.x + c.w < -80)) {
              trafficState.cars.splice(i, 1);
            }
          }

          // Traffic jam / honk frustration meter when holding STOP too long
          if (trafficState.stopActive && stoppedCount > 0) {
            trafficState.jamMeter = Math.min(100, trafficState.jamMeter + dt * (11 + stoppedCount * 6));
            if (trafficState.jamMeter >= 100) {
              trafficState.jamMeter = 58;
              trafficState.honks++;
              trafficState.stopActive = false;
              syncWhistleBtn();
              if (typeof G.playTone === 'function') G.playTone(220, 0.14, 'sawtooth', 0.06);
            }
          } else {
            trafficState.jamMeter = Math.max(0, trafficState.jamMeter - dt * 22);
          }

          // Check if zebra cross lanes are clear of moving cars
          const carsInZebra = trafficState.cars.some((c) => c.x + c.w > 242 && c.x < 318);
          for (let i = 0; i < trafficState.peds.length; i++) {
            const p = trafficState.peds[i];
            if (p.done) continue;
            if (!p.crossing) {
              if (trafficState.stopActive && !carsInZebra) {
                p.crossing = true;
              }
            } else {
              p.y += 78 * dt;
              // Near-miss check if player released traffic while ped is still on asphalt (y: 66..184)
              if (p.y > 68 && p.y < 184) {
                const hitCar = trafficState.cars.some((c) => {
                  const cy = c.lane === 0 ? 100 : 158;
                  return Math.abs(p.y - cy) < 24 && p.x > c.x - 10 && p.x < c.x + c.w + 10;
                });
                if (hitCar) {
                  trafficState.honks++;
                  p.crossing = false;
                  p.y = 34; // safely steps back to sidewalk
                  if (typeof G.playTone === 'function') G.playTone(190, 0.16, 'sawtooth', 0.07);
                }
              }
              if (p.y >= 216) {
                p.done = true;
                trafficState.crossed++;
                if (typeof G.playTone === 'function') G.playTone(740, 0.08, 'triangle', 0.05);
              }
            }
          }

          // Update header chips
          const tEl = document.getElementById('pe-stat-timer');
          const pEl = document.getElementById('pe-stat-progress');
          const eEl = document.getElementById('pe-stat-extra');
          if (tEl) {
            tEl.textContent = `Waktu: ${trafficState.timer.toFixed(1)}d`;
            tEl.className = 'pe-stat-chip' + (trafficState.timer < 5 ? ' warn' : '');
          }
          if (pEl) pEl.textContent = `Warga Selamat: ${trafficState.crossed}/${trafficState.target}`;
          if (eEl) {
            eEl.textContent = `Macet: ${Math.round(trafficState.jamMeter)}% · Klakson: ${trafficState.honks}`;
            eEl.className = 'pe-stat-chip' + (trafficState.jamMeter > 70 || trafficState.honks > 0 ? ' warn' : ' good');
          }

          drawTrafficCanvas();

          if (trafficState.crossed >= trafficState.target || trafficState.timer <= 0) {
            finishTrafficMiniGame();
            return;
          }
          rafId = requestAnimationFrame(loopTrafficMiniGame);
        }

        function drawTrafficCanvas() {
          const cv = document.getElementById('pe-traffic-canvas');
          if (!cv) return;
          const ctx = cv.getContext('2d');
          const W = cv.width, H = cv.height;

          // Photorealistic top-down RS Melati asphalt road & zebra crossing background
          const bg = PE_IMGS.bgTrafficRoad;
          if (bg && bg.complete && bg.naturalWidth) {
            ctx.drawImage(bg, 0, 0, W, H);
          } else {
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, 0, W, H);
          }

          // Subtle painted stop-line barrier indicator when whistle STOP is active
          ctx.save();
          if (trafficState.stopActive) {
            ctx.fillStyle = 'rgba(239, 68, 68, 0.88)';
            ctx.shadowColor = 'rgba(239, 68, 68, 0.75)';
            ctx.shadowBlur = 10;
            ctx.fillRect(222, 42, 6, 82);
            ctx.fillRect(334, 126, 6, 82);
          } else {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
            ctx.fillRect(222, 42, 4, 82);
            ctx.fillRect(334, 126, 4, 82);
          }
          ctx.restore();

          // Vehicles (photorealistic top-down car & scooter sprites with soft ground shadows)
          const nowSec = performance.now() * 0.001;
          for (let i = 0; i < trafficState.cars.length; i++) {
            const c = trafficState.cars[i];
            const isMotor = (i % 2 === 1);
            const img = isMotor ? PE_IMGS.vehMotor : PE_IMGS.vehMobil;
            const cy = c.lane === 0 ? 84 : 164;
            const drawW = isMotor ? 56 : Math.max(84, c.w * 1.28);
            const drawH = (img && img.naturalWidth) ? drawW * (img.naturalHeight / img.naturalWidth) : (isMotor ? 24 : 42);
            const cx = c.x + c.w * 0.5;

            ctx.save();
            ctx.translate(cx, cy);
            // Soft directional drop shadow
            ctx.fillStyle = 'rgba(10, 12, 16, 0.34)';
            ctx.beginPath();
            ctx.ellipse(3, 6, drawW * 0.46, drawH * 0.48, 0, 0, Math.PI * 2);
            ctx.fill();

            if (c.dir < 0) ctx.rotate(Math.PI);
            if (img && img.complete && img.naturalWidth) {
              ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
            } else {
              ctx.fillStyle = c.col;
              ctx.fillRect(-drawW * 0.5, -drawH * 0.5, drawW, drawH);
            }
            // Subtle warm red brake-light glow when stopped
            if (c.stopped) {
              ctx.fillStyle = 'rgba(255, 48, 48, 0.92)';
              ctx.shadowColor = 'rgba(255, 40, 40, 0.9)';
              ctx.shadowBlur = 10;
              ctx.fillRect(-drawW * 0.48, -drawH * 0.34, 4, 6);
              ctx.fillRect(-drawW * 0.48, drawH * 0.22, 4, 6);
            }
            ctx.restore();
          }

          // Pedestrians crossing zebra (photorealistic top-down civilian sprite)
          const pedImg = PE_IMGS.pedWarga;
          for (let i = 0; i < trafficState.peds.length; i++) {
            const p = trafficState.peds[i];
            if (p.done) continue;
            const sway = p.crossing ? Math.sin(nowSec * 9.5 + i * 2) * 0.08 : 0;
            const pw = 24;
            const ph = (pedImg && pedImg.naturalWidth) ? pw * (pedImg.naturalHeight / pedImg.naturalWidth) : 34;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.fillStyle = 'rgba(10, 12, 16, 0.30)';
            ctx.beginPath();
            ctx.ellipse(2, 5, 11, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.rotate(Math.PI + sway); // facing downward across the street
            if (pedImg && pedImg.complete && pedImg.naturalWidth) {
              ctx.drawImage(pedImg, -pw * 0.5, -ph * 0.5, pw, ph);
            } else {
              ctx.fillStyle = p.col;
              ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
          }

          // Clean frosted traffic jam gauge bottom-right
          ctx.save();
          ctx.fillStyle = 'rgba(24, 17, 12, 0.80)';
          ctx.beginPath();
          ctx.roundRect(W - 154, H - 38, 142, 28, 8);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.16)';
          ctx.fillRect(W - 146, H - 20, 126, 6);
          ctx.fillStyle = trafficState.jamMeter > 70 ? '#EF4444' : '#F5C451';
          ctx.fillRect(W - 146, H - 20, (126 * Math.min(100, trafficState.jamMeter)) / 100, 6);
          ctx.fillStyle = '#FFF8E7';
          ctx.font = '800 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText('KEMACETAN ' + Math.round(trafficState.jamMeter) + '%', W - 146, H - 25);
          ctx.restore();
        }

        function finishTrafficMiniGame() {
          const crossed = trafficState.crossed;
          const perfect = crossed >= trafficState.target && trafficState.honks === 0;
          closeMiniModal();
          if (crossed >= trafficState.target) {
            const pay = perfect ? 28000 : 22000;
            rewardFinish({
              energyCost: 10,
              money: pay,
              mood: 10,
              heatDelta: -1,
              npcId: 'hendra',
              affinity: 2,
              toast: perfect
                ? `Sempurna tanpa klakson! Aiptu Hendra beri +Rp 28.000, Heat -1 & Akrab +2!`
                : `4 warga menyeberang selamat! Aiptu Hendra beri +Rp 22.000, Heat -1 & Akrab +2!`
            });
          } else {
            const partial = crossed * 5000;
            rewardFinish({
              energyCost: 8,
              money: partial,
              mood: 4,
              npcId: 'hendra',
              affinity: 1,
              toast: `Waktu habis (${crossed}/4 warga menyeberang). Dapat uang terima kasih +Rp ${partial.toLocaleString('id-ID')}.`
            });
          }
        }

        // -----------------------------------------------------------------------
        // MINI-GAME 2: SORTIR RAK WARUNG MADURA (evt_warung)
        // -----------------------------------------------------------------------
        const PE_ASSETS = {
          bgWarungRak: './game-assets/images/img_0a212da3086364.webp',
          bgTrafficRoad: './game-assets/images/img_94c91ffdbe4fff.webp',
          itemMi: './game-assets/images/img_7c92c0797421d8.webp',
          itemKopi: './game-assets/images/img_171c1cde35c530.webp',
          itemBumbu: './game-assets/images/img_f2c920f6e7da76.webp',
          vehMotor: './game-assets/images/img_e47cecf27c26d4.webp',
          vehMobil: './game-assets/images/img_09e820ccbb9703.webp',
          pedWarga: './game-assets/images/img_e609fc44eb7457.webp'
        };
        const PE_IMGS = {};
        Object.keys(PE_ASSETS).forEach((k) => {
          const im = new Image();
          im.src = PE_ASSETS[k];
          PE_IMGS[k] = im;
        });
        const SORT_ITEMS = [
          { name: 'Mi Goreng Spesial', shelf: 'mie', imgKey: 'itemMi' },
          { name: 'Mi Instan Kuah', shelf: 'mie', imgKey: 'itemMi' },
          { name: 'Mi Pedas Jumbo', shelf: 'mie', imgKey: 'itemMi' },
          { name: 'Kecap Manis Botol', shelf: 'kopi', imgKey: 'itemBumbu' },
          { name: 'Saus Sambal Warung', shelf: 'kopi', imgKey: 'itemBumbu' },
          { name: 'Bumbu Kecap Spesial', shelf: 'kopi', imgKey: 'itemBumbu' },
          { name: 'Es Teh Botol Dingin', shelf: 'minum', imgKey: 'itemKopi' },
          { name: 'Teh Melati Dingin', shelf: 'minum', imgKey: 'itemKopi' },
          { name: 'Minuman Botol Segar', shelf: 'minum', imgKey: 'itemKopi' }
        ];
        const sortirState = {
          timer: 15.0,
          score: 0,
          target: 10,
          combo: 0,
          queue: [],
          lastMs: 0
        };

        function randomSortItem() {
          return SORT_ITEMS[Math.floor(Math.random() * SORT_ITEMS.length)];
        }

        function startSortirMiniGame() {
          const modal = document.getElementById('playable-event-modal');
          const tView = document.getElementById('pe-traffic-view');
          const sView = document.getElementById('pe-sortir-view');
          if (!modal || !tView || !sView) return;
          activeMini = 'sortir';
          const _v20Ic = document.getElementById('v20-pe-head-ic');
          if (_v20Ic) {
            _v20Ic.className = 'v20-pe-head-ic is-amber';
            _v20Ic.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 8.5 12 3 3 8.5v7L12 21l9-5.5v-7zm-9-3.2 6.4 3.9L12 13.1 5.6 9.2 12 5.3zM5 11.1l6 3.7v4.1l-6-3.7v-4.1zm14 4.1-6 3.7v-4.1l6-3.7v4.1z"/></svg>';
          }
          if (typeof G.streetWorld !== 'undefined') G.streetWorld.shopOpen = true;
          tView.style.display = 'none';
          sView.style.display = 'flex';
          document.getElementById('pe-kicker').textContent = 'BANTU PAK WARUNG · WARUNG MADURA 24J';
          document.getElementById('pe-title').textContent = 'Sortir Cepat Kardus Stok Rak';

          sortirState.timer = 15.0;
          sortirState.score = 0;
          sortirState.target = 10;
          sortirState.combo = 0;
          sortirState.queue = [randomSortItem(), randomSortItem(), randomSortItem()];
          sortirState.lastMs = performance.now();

          renderSortirStage();
          modal.classList.add('open');
          if (typeof G.playTone === 'function') G.playTone(520, 0.07, 'sine', 0.05);
          rafId = requestAnimationFrame(loopSortirMiniGame);
        }

        function renderSortirStage() {
          const stage = document.getElementById('pe-sort-stage');
          if (stage && !stage.dataset.bgReady) {
            stage.style.backgroundImage = `url("${PE_ASSETS.bgWarungRak}")`;
            stage.dataset.bgReady = '1';
          }
          const cur = sortirState.queue[0];
          const nxt = sortirState.queue[1];
          const ic = document.getElementById('pe-sort-icon');
          const nm = document.getElementById('pe-sort-name');
          const nx = document.getElementById('pe-sort-next');
          if (ic && cur) {
            ic.innerHTML = `<img src="${PE_ASSETS[cur.imgKey]}" alt="">`;
            ic.style.transform = 'scale(0.86)';
            requestAnimationFrame(() => { ic.style.transform = 'scale(1)'; });
          }
          if (nm && cur) nm.textContent = cur.name;
          if (nx && nxt) nx.innerHTML = `<img src="${PE_ASSETS[nxt.imgKey]}" alt=""><span>Berikutnya: ${nxt.name}</span>`;

          const pEl = document.getElementById('pe-stat-progress');
          const eEl = document.getElementById('pe-stat-extra');
          if (pEl) pEl.textContent = `Benar: ${sortirState.score} (Target ${sortirState.target})`;
          if (eEl) {
            eEl.textContent = sortirState.score >= 15 ? `Combo ${sortirState.combo}× · BONUS +1 MI!` : `Combo: ${sortirState.combo}×`;
            eEl.className = 'pe-stat-chip' + (sortirState.score >= 10 ? ' good' : '');
          }
        }

        function handleSortChoice(shelf) {
          if (activeMini !== 'sortir') return;
          const cur = sortirState.queue[0];
          const stage = document.getElementById('pe-sort-stage');
          if (!cur) return;
          if (cur.shelf === shelf) {
            sortirState.score++;
            sortirState.combo++;
            sortirState.queue.shift();
            sortirState.queue.push(randomSortItem());
            if (stage) {
              stage.classList.remove('shake', 'flash-ok');
              void stage.offsetWidth;
              stage.classList.add('flash-ok');
            }
            if (typeof G.playTone === 'function') G.playTone(560 + Math.min(280, sortirState.combo * 24), 0.06, 'triangle', 0.05);
          } else {
            sortirState.combo = 0;
            sortirState.timer = Math.max(0.2, sortirState.timer - 1.5);
            if (stage) {
              stage.classList.remove('shake', 'flash-ok');
              void stage.offsetWidth;
              stage.classList.add('shake');
            }
            if (typeof G.playTone === 'function') G.playTone(185, 0.12, 'sawtooth', 0.06);
          }
          renderSortirStage();
        }

        function loopSortirMiniGame(nowMs) {
          if (activeMini !== 'sortir') return;
          const dt = Math.min(0.05, Math.max(0.001, (nowMs - sortirState.lastMs) / 1000));
          sortirState.lastMs = nowMs;
          sortirState.timer = Math.max(0, sortirState.timer - dt);

          const tEl = document.getElementById('pe-stat-timer');
          if (tEl) {
            tEl.textContent = `Waktu: ${sortirState.timer.toFixed(1)}d`;
            tEl.className = 'pe-stat-chip' + (sortirState.timer < 4 ? ' warn' : '');
          }
          if (sortirState.timer <= 0) {
            finishSortirMiniGame();
            return;
          }
          rafId = requestAnimationFrame(loopSortirMiniGame);
        }

        function finishSortirMiniGame() {
          const sc = sortirState.score;
          closeMiniModal();
          if (sc >= 15) {
            rewardFinish({
              energyCost: 12,
              money: 25000,
              mood: 8,
              mie: 1,
              npcId: 'warung',
              affinity: 2,
              toast: `Cepat banget (${sc} item)! Pak Warung kasih +Rp 25.000, +1 Mi Instan & Akrab +2!`
            });
          } else if (sc >= 10) {
            rewardFinish({
              energyCost: 12,
              money: 20000,
              mood: 5,
              npcId: 'warung',
              affinity: 2,
              toast: `Rak Warung rapi (${sc} item)! Dapat +Rp 20.000 & Akrab Pak Warung +2!`
            });
          } else {
            const partial = sc * 1500;
            rewardFinish({
              energyCost: 8,
              money: partial,
              npcId: 'warung',
              affinity: 1,
              toast: `Baru tersortir ${sc}/10 item. Pak Warung tetap kasih +Rp ${partial.toLocaleString('id-ID')}.`
            });
          }
        }

        // -----------------------------------------------------------------------
        // LIVE STREET RUNS: ANTAR BAKSO (evt_bakso) & RESCUE HUJAN (evt_hujan_halte)
        // -----------------------------------------------------------------------
        function startLiveStreetRun(eventId) {
          const meta = EVENT_META[eventId];
          if (!meta) return;
          liveRun = {
            eventId,
            kind: meta.kind,
            timer: 45.0,
            maxTimer: 45.0,
            integrity: 100,
            dropoffId: meta.dropoffLandmarkId,
            dropoffZone: meta.dropoffZone,
            bumpCd: 0
          };
          syncLiveHud();
          if (typeof G.showToast === 'function') {
            G.showToast(meta.kind === 'bakso_run'
              ? '2 mangkuk bakso panas di tangan! Antar ke Polsek Melati (Zona 3) — pelan di polisi tidur!'
              : 'Warga naik! Segera antar ke Kos Melati (Zona 1) sebelum kehujanan!');
          }
          if (typeof G.playTone === 'function') G.playTone(587.33, 0.08, 'triangle', 0.06);
        }

        function completeLiveStreetRun() {
          if (!liveRun) return;
          const run = liveRun;
          liveRun = null;
          syncLiveHud();
          if (run.kind === 'bakso_run') {
            const hotBonus = run.integrity >= 85 ? 6000 : 0;
            const total = 24000 + hotBonus;
            rewardFinish({
              energyCost: 8,
              money: total,
              mood: 10,
              npcId: 'joko',
              affinity: 2,
              toast: hotBonus > 0
                ? `Bakso sampai masih panas (${Math.round(run.integrity)}%)! +Rp 30.000 & Akrab Mas Joko +2!`
                : `Pesanan bakso sampai di Polsek! +Rp 24.000 & Akrab Mas Joko +2!`
            });
          } else if (run.kind === 'rain_rescue') {
            const v = (window.ShowroomSystem && window.ShowroomSystem.getActiveVehicle) ? window.ShowroomSystem.getActiveVehicle() : null;
            const inCar = !!(v && v.isCar && typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.mode === 'bike');
            const pay = inCar ? 48000 : 32000;
            rewardFinish({
              energyCost: 10,
              money: pay,
              mood: 15,
              npcId: 'sari',
              affinity: 2,
              toast: inCar
                ? `Penumpang aman & kering di KosCar! +Rp 48.000, Mood +15 & Akrab dr. Sari +2!`
                : `Penumpang selamat sampai Kos Melati! +Rp 32.000, Mood +15 & Akrab dr. Sari +2!`
            });
          }
        }

        function cancelLive(silent) {
          if (!liveRun) return;
          liveRun = null;
          syncLiveHud();
          if (!silent && typeof G.showToast === 'function') G.showToast('Misi event jalanan dibatalkan.');
        }

        function syncLiveHud() {
          const hud = document.getElementById('evt-live-hud');
          if (!hud) return;
          const in2d = (typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.open && !(typeof G.streetWorld !== 'undefined' && G.streetWorld.shopOpen));
          if (!liveRun || !in2d) {
            hud.classList.remove('show');
            return;
          }
          hud.classList.add('show');
          const tag = document.getElementById('evt-live-tag');
          const txt = document.getElementById('evt-live-txt');
          const tmr = document.getElementById('evt-live-timer');
          const mw = document.getElementById('evt-live-meter-wrap');
          const bf = document.getElementById('evt-live-bar-fill');
          const pct = document.getElementById('evt-live-pct');
          if (tag) tag.textContent = liveRun.kind === 'bakso_run' ? 'ANTAR BAKSO' : 'RESCUE HUJAN';
          if (txt) txt.textContent = liveRun.kind === 'bakso_run' ? 'Ke Polsek Melati (Zona 3)' : 'Ke Kos Melati (Zona 1)';
          if (tmr) tmr.textContent = `${Math.ceil(liveRun.timer)}d`;
          if (mw) mw.classList.toggle('show', liveRun.kind === 'bakso_run');
          if (bf && liveRun.kind === 'bakso_run') {
            const p = Math.round(liveRun.integrity);
            bf.style.width = `${p}%`;
            bf.style.background = p < 60 ? '#EF4444' : (p < 85 ? '#F59E0B' : '#22C55E');
            if (pct) pct.textContent = `${p}%`;
          }
        }

        // -----------------------------------------------------------------------
        // NAVIGATION, PROXIMITY ACTION PILL, KEY-E, & PHYSICAL STREET SPRITES
        // -----------------------------------------------------------------------
        function isNearLandmark(smState, landmarks, lmId) {
          const lm = landmarks && landmarks[lmId];
          if (!lm || !smState) return false;
          return lm.zone === smState.currentZone && Math.abs(smState.worldX - lm.worldX) <= 165;
        }

        function launchEventAction(evId) {
          const meta = EVENT_META[evId];
          if (!meta) return false;
          if (meta.kind === 'traffic') { startTrafficMiniGame(); return true; }
          if (meta.kind === 'sortir') { startSortirMiniGame(); return true; }
          if (meta.kind === 'bakso_run' || meta.kind === 'rain_rescue') { startLiveStreetRun(evId); return true; }
          return false;
        }

        function startOrNavigate(evId) {
          const meta = EVENT_META[evId];
          if (!meta) return;
          if (typeof G.streetMap2DState === 'undefined' || !G.streetMap2DState.open) {
            if (typeof G.showToast === 'function') G.showToast(`Keluar ke Jalan Melati lalu datangi ${meta.locationText}!`);
            return;
          }
          if (isNearLandmark(G.streetMap2DState, G.STREET_MAP_2D_LANDMARKS, meta.landmarkId)) {
            launchEventAction(evId);
            return;
          }
          pendingAutoStartId = evId;
          if (typeof G.navigateStreetMap2D === 'function') {
            G.navigateStreetMap2D(meta.landmarkId);
          }
          if (typeof G.showToast === 'function') {
            G.showToast(`Menuju ${meta.locationText} — tekan [E] setibanya di lokasi!`);
          }
        }

        function tryKeyE(smState, landmarks) {
          if (liveRun) {
            if (isNearLandmark(smState, landmarks, liveRun.dropoffId)) {
              completeLiveStreetRun();
              return true;
            }
            return false;
          }
          const evId = getActiveEventId();
          const meta = evId && EVENT_META[evId];
          if (meta && isNearLandmark(smState, landmarks, meta.landmarkId)) {
            pendingAutoStartId = null;
            return launchEventAction(evId);
          }
          return false;
        }

        function tick(dt, smState, landmarks) {
          const safeDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
          // Auto-start if user clicked "Datangi Lokasi" and just arrived
          if (pendingAutoStartId && smState && smState.open && !smState.moving && !smState.zoneTransitioning) {
            const meta = EVENT_META[pendingAutoStartId];
            if (meta && isNearLandmark(smState, landmarks, meta.landmarkId) && getActiveEventId() === pendingAutoStartId) {
              const idToRun = pendingAutoStartId;
              pendingAutoStartId = null;
              launchEventAction(idToRun);
              return;
            }
          }

          if (liveRun && smState && smState.open && !(typeof G.streetWorld !== 'undefined' && G.streetWorld.shopOpen)) {
            liveRun.timer -= safeDt;
            if (liveRun.bumpCd > 0) liveRun.bumpCd = Math.max(0, liveRun.bumpCd - safeDt);
            if (liveRun.kind === 'bakso_run') {
              liveRun.integrity = Math.max(40, liveRun.integrity - safeDt * 0.45);
              if (smState.mode === 'bike' && liveRun.bumpCd <= 0 && Math.abs(smState.velX || 0) > 235) {
                for (let i = 0; i < SPEED_BUMPS.length; i++) {
                  if (Math.abs(smState.worldX - SPEED_BUMPS[i]) < 24) {
                    liveRun.bumpCd = 1.25;
                    liveRun.integrity = Math.max(35, liveRun.integrity - 14);
                    if (typeof G.showToast === 'function') G.showToast('Kuah bakso goyang! Pelanin saat lewat polisi tidur!');
                    if (typeof G.playTone === 'function') G.playTone(150, 0.09, 'sawtooth', 0.05);
                    break;
                  }
                }
              }
            }
            if (liveRun.timer <= 0) {
              liveRun = null;
              clearActiveEvent();
              if (typeof G.showToast === 'function') G.showToast('Waktu event jalanan habis! Coba lagi di event berikutnya.');
            }
          }
          syncLiveHud();

          // Contextual bottom-center action pill (NOT floating world-space badge)
          const pill = document.getElementById('evt-action-pill');
          if (pill) {
            const in2d = smState && smState.open && !(typeof G.streetWorld !== 'undefined' && G.streetWorld.shopOpen) && !activeMini;
            let showTxt = '';
            if (in2d && liveRun && isNearLandmark(smState, landmarks, liveRun.dropoffId)) {
              showTxt = liveRun.kind === 'bakso_run'
                ? '[E] Serahkan 2 Mangkuk Bakso ke Polsek'
                : '[E] Turunkan Penumpang di Kos Melati';
            } else if (in2d && !liveRun) {
              const evId = getActiveEventId();
              const meta = evId && EVENT_META[evId];
              if (meta && isNearLandmark(smState, landmarks, meta.landmarkId)) {
                showTxt = meta.nearPrompt;
              }
            }
            if (showTxt) {
              pill.textContent = showTxt;
              pill.classList.add('show');
            } else {
              pill.classList.remove('show');
            }
          }
        }

        function drawStreetLayer(ctx, W, H, z, bikeRoadY, sidewalkBaseY, curbTopY, scaleFactor, timeSec, landmarks, smState) {
          // 1. Speed bumps during live Bakso delivery run
          if (liveRun && liveRun.kind === 'bakso_run') {
            for (let i = 0; i < SPEED_BUMPS.length; i++) {
              const bx = (SPEED_BUMPS[i] / 1280) * W;
              const bw = 28 * scaleFactor;
              const bh = 7 * scaleFactor;
              ctx.save();
              ctx.fillStyle = 'rgba(20, 22, 26, 0.72)';
              ctx.beginPath();
              ctx.ellipse(bx, bikeRoadY + 4 * scaleFactor, bw * 0.56, bh * 0.72, 0, 0, Math.PI * 2);
              ctx.fill();
              for (let s = -2; s <= 2; s++) {
                ctx.fillStyle = (s % 2 === 0) ? 'rgba(250, 204, 21, 0.88)' : 'rgba(24, 24, 27, 0.88)';
                ctx.fillRect(bx + s * (bw * 0.16) - 2.2 * scaleFactor, bikeRoadY + 1 * scaleFactor, 4.2 * scaleFactor, bh * 0.82);
              }
              ctx.restore();
            }
          }

          // 2. Physical stranded passenger standing at RS Melati sidewalk during evt_hujan_halte (before pickup)
          const evId = getActiveEventId();
          if (evId === 'evt_hujan_halte' && !liveRun && z === 2 && rainPassengerImg) {
            const lm = landmarks && landmarks.rs_melati;
            if (lm) {
              const s = scaleFactor;
              const wx = ((lm.worldX + 92) / 1280) * W;
              const wy = Math.min(curbTopY - 2, sidewalkBaseY + 1);
              const ch = 92 * s;
              const cw = rainPassengerImg.width * (ch / rainPassengerImg.height);
              ctx.save();
              if (typeof G._drawSm2dRealisticCharShadow === 'function') {
                G._drawSm2dRealisticCharShadow(ctx, rainPassengerImg, wx, wy, cw, ch, 1, 13.5 * s, s, 'siang', false);
              }
              ctx.translate(wx, wy);
              ctx.scale(1, 1 + Math.sin(timeSec * 2.4) * 0.008);
              ctx.drawImage(rainPassengerImg, -cw * 0.5, -ch, cw, ch);
              ctx.restore();
            }
          }
        }

        // Bind DOM controls & keyboard shortcuts inside mini-game modal
        const closeBtn = document.getElementById('pe-close-btn');
        if (closeBtn) closeBtn.addEventListener('click', closeMiniModal);
        const whistleBtn = document.getElementById('pe-whistle-btn');
        if (whistleBtn) whistleBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); toggleWhistle(); }, { passive: false });
        const tCanvas = document.getElementById('pe-traffic-canvas');
        if (tCanvas) tCanvas.addEventListener('pointerdown', (e) => { e.preventDefault(); toggleWhistle(); }, { passive: false });
        document.querySelectorAll('.pe-shelf-btn').forEach((btn) => {
          btn.addEventListener('pointerdown', (e) => { e.preventDefault(); handleSortChoice(btn.getAttribute('data-shelf')); }, { passive: false });
        });
        const liveCancelBtn = document.getElementById('evt-live-cancel');
        if (liveCancelBtn) liveCancelBtn.addEventListener('click', () => cancelLive(false));
        const actPill = document.getElementById('evt-action-pill');
        if (actPill) actPill.addEventListener('click', (e) => {
          e.stopPropagation();
          if (typeof G.streetMap2DState !== 'undefined') tryKeyE(G.streetMap2DState, G.STREET_MAP_2D_LANDMARKS);
        });

        window.addEventListener('keydown', (e) => {
          if (!activeMini) return;
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopImmediatePropagation();
            closeMiniModal();
            return;
          }
          if (activeMini === 'traffic' && (e.code === 'Space' || e.key === ' ')) {
            e.preventDefault();
            e.stopImmediatePropagation();
            toggleWhistle();
          } else if (activeMini === 'sortir') {
            if (e.key === '1') { e.preventDefault(); e.stopImmediatePropagation(); handleSortChoice('mie'); }
            else if (e.key === '2') { e.preventDefault(); e.stopImmediatePropagation(); handleSortChoice('kopi'); }
            else if (e.key === '3') { e.preventDefault(); e.stopImmediatePropagation(); handleSortChoice('minum'); }
          }
        });

        window.PlayableEventsSystem = {
          getMeta: (id) => EVENT_META[id] || null,
          startOrNavigate,
          tryKeyE,
          tick,
          drawStreetLayer,
          cancelLive
        };
      })();
      // === END v16.70 PLAYABLE EVENTS BATCH 1 ===

      // === v16.89 SIDEWALK LIFE PACK (ZONA 2 & ZONA 3) ===
      window.SidewalkLifeSystem = (() => {
        const URIS = {"ojolZ2":"./game-assets/images/img_64488dbb1c1583.webp","ojolZ3":"./game-assets/images/img_158faebe65a949.webp","kucingZ2":"./game-assets/images/img_00167935592259.webp","starlingZ3":"./game-assets/images/img_d6864123915fe0.webp","polsekGuardZ3":"./game-assets/images/img_b095533a2aad77.webp"};
        const IMGS = {};
        let preloaded = false;
        let lastCatPetDay = -1;
        let lastChatAt = {};
        let quoteIdx = {};

        const SPOTS = [
          // Zona 2 (index 1: Niaga & Bengkel) — tucked into rear sidewalk lane behind walking path
          {
            id: 'kucingZ2', zone: 1, xNorm: 438 / 1280, targetH: 20, yShift: -12,
            shadowScale: 0.88, breathe: 0.025, breatheSpeed: 1.4, interactDist: 62,
            type: 'cat'
          },
          {
            id: 'ojolZ2', zone: 1, xNorm: 842 / 1280, targetH: 81, yShift: -14,
            shadowScale: 0.82, breathe: 0.007, breatheSpeed: 1.9, interactDist: 72,
            type: 'chat', isBike: true,
            quotes: [
              'Ojol: "Sepi-sepi gini enak ngopi dulu, Bang."',
              'Ojol: "Tadi dapet orderan jauh sampai RS Melati nih."',
              'Ojol: "Lagi nunggu bunyi orderan, mampir bentar depan Bengkel."',
              'Ojol: "Semangat nariknya ya, Mas!"'
            ]
          },
          // Zona 3 (index 2: Jalan Raya Melati)
          {
            id: 'starlingZ3', zone: 2, xNorm: 445 / 1280, targetH: 72, yShift: -13,
            shadowScale: 0.80, breathe: 0.0, breatheSpeed: 0, interactDist: 70,
            type: 'starling', isBike: true
          },
          {
            id: 'polsekGuardZ3', zone: 2, xNorm: 552 / 1280, targetH: 91, yShift: -6,
            shadowScale: 0.65, breathe: 0.008, breatheSpeed: 1.6, interactDist: 60,
            type: 'guard',
            quotes: [
              'Petugas Polsek: "Situasi Jalan Raya Melati aman terkendali, Mas."',
              'Petugas Polsek: "Hati-hati di jalan, jangan lupa pakai helm ya."',
              'Petugas Polsek: "Butuh SKCK atau lapor kehilangan? Langsung masuk aja."'
            ]
          },
          {
            id: 'ojolZ3', zone: 2, xNorm: 862 / 1280, targetH: 81, yShift: -14,
            shadowScale: 0.82, breathe: 0.007, breatheSpeed: 1.75, interactDist: 72,
            type: 'chat', isBike: true,
            quotes: [
              'Ojol: "Nunggu orderan pulang kerja nih, sambil ngopi es."',
              'Ojol: "Pas hujan tadi rame banget di depan RS Melati."',
              'Ojol: "Motor putih enaknya irit buat muter-muter zona."',
              'Ojol: "Kalau jalanan licin, pelan-pelan aja ya, Bang."'
            ]
          }
        ];

        function ensureLoaded() {
          if (preloaded) return;
          preloaded = true;
          Object.keys(URIS).forEach((k) => {
            const im = new Image();
            im.src = URIS[k];
            IMGS[k] = im;
          });
        }

        function drawSoftShadow(ctx, cx, groundY, w, sc, scaleFactor, isBike) {
          ctx.save();
          if (isBike) {
            // Subtle directional sidewalk wash matching Bang Jaya's lighting angle
            const wx = w * 0.42 * sc;
            ctx.fillStyle = 'rgba(20, 14, 10, 0.12)';
            ctx.beginPath();
            ctx.ellipse(cx + 6 * scaleFactor, groundY - 0.5, wx, 3.2 * scaleFactor, 0, 0, Math.PI * 2);
            ctx.fill();
            // Two tight tire contact shadows (front & rear wheel grounded naturally)
            const tireOff = w * 0.295;
            const tr = Math.max(7, w * 0.115);
            ctx.fillStyle = 'rgba(12, 9, 6, 0.30)';
            ctx.beginPath();
            ctx.ellipse(cx - tireOff, groundY, tr, 2.2 * scaleFactor, 0, 0, Math.PI * 2);
            ctx.ellipse(cx + tireOff, groundY, tr, 2.2 * scaleFactor, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const rx = Math.max(8, w * 0.40 * sc);
            const ry = Math.max(2.2, 3.0 * scaleFactor);
            ctx.fillStyle = 'rgba(16, 12, 8, 0.16)';
            ctx.beginPath();
            ctx.ellipse(cx + 4 * scaleFactor, groundY, rx, ry * 1.15, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(10, 8, 6, 0.26)';
            ctx.beginPath();
            ctx.ellipse(cx, groundY + 0.3, rx * 0.72, ry * 0.55, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        function draw(ctx, W, H, zone, sidewalkBaseY, curbTopY, scaleFactor, timeSec) {
          ensureLoaded();
          if (zone !== 1 && zone !== 2) return;
          const baseGroundY = Math.min(curbTopY - 2, sidewalkBaseY);

          const _isNightSL = (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew());
          for (let i = 0; i < SPOTS.length; i++) {
            const sp = SPOTS[i];
            if (sp.zone !== zone) continue;
            if (_isNightSL && (sp.id === 'ojolZ2' || sp.id === 'starlingZ3')) continue;
            const im = IMGS[sp.id];
            if (!im || !im.complete || !im.naturalWidth) continue;

            const dh = sp.targetH * scaleFactor;
            const dw = im.naturalWidth * (dh / im.naturalHeight);
            const cx = sp.xNorm * W;
            const gy = baseGroundY + sp.yShift * scaleFactor;

            // Grounded 3-layer soft shadow (zero floating badges or dots!)
            drawSoftShadow(ctx, cx, gy - 1, dw, sp.shadowScale, scaleFactor, !!sp.isBike);

            // Subtle breathing micro-scale anchored to bottom baseline so tires/paws never float
            const breath = sp.breathe > 0
              ? 1 + Math.sin(timeSec * sp.breatheSpeed + i * 1.7) * sp.breathe
              : 1;
            ctx.save();
            ctx.translate(cx, gy);
            ctx.scale(1, breath);
            ctx.drawImage(im, -dw * 0.5, -dh, dw, dh);
            ctx.restore();
          }
        }

        function tryKeyE(smState) {
          if (!smState || smState.mode !== 'walk') return false;
          const z = smState.currentZone;
          if (z !== 1 && z !== 2) return false;
          const px = smState.worldX;

          let hit = null;
          let bestD = 9999;
          const _isNightSLKey = (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew());
          for (let i = 0; i < SPOTS.length; i++) {
            const sp = SPOTS[i];
            if (sp.zone !== z) continue;
            if (_isNightSLKey && (sp.id === 'ojolZ2' || sp.id === 'starlingZ3')) continue;
            const sx = sp.xNorm * 1280;
            const d = Math.abs(px - sx);
            if (d < sp.interactDist && d < bestD) {
              bestD = d;
              hit = sp;
            }
          }
          if (!hit) return false;

          if (hit.type === 'cat') {
            const curDay = (typeof G.sim !== 'undefined' && typeof G.sim.day === 'number') ? G.sim.day : 1;
            if (lastCatPetDay !== curDay) {
              lastCatPetDay = curDay;
              if (typeof G.sim !== 'undefined') G.sim.mood = Math.min(100, (G.sim.mood || 0) + 3);
              if (typeof G.showToast === 'function') G.showToast('Meong~ Kucing kampungnya senang dielus (Mood +3)');
            } else {
              if (typeof G.showToast === 'function') G.showToast('Meong~ Kucingnya masih pulas rebahan di trotoar.');
            }
            return true;
          }

          if (hit.type === 'starling') {
            const PRICE = 4000;
            if (typeof G.sim !== 'undefined' && (G.sim.money || 0) < PRICE) {
              if (typeof G.showToast === 'function') G.showToast('Uang belum cukup untuk Kopi Starling (Rp 4.000).');
              return true;
            }
            if (typeof G.sim !== 'undefined') {
              G.sim.money -= PRICE;
              G.sim.energy = Math.min(100, (G.sim.energy || 0) + 22);
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 6);
            }
            if (typeof G.showToast === 'function') G.showToast('Kopi Starling dingin segar! (-Rp 4.000 · Energi +22 · Mood +6)');
            return true;
          }

          if (hit.type === 'chat' || hit.type === 'guard') {
            const q = hit.quotes;
            const idx = (quoteIdx[hit.id] || 0) % q.length;
            quoteIdx[hit.id] = idx + 1;
            const now = performance.now();
            const bonus = (hit.type === 'chat' && (!lastChatAt[hit.id] || now - lastChatAt[hit.id] > 15000));
            if (bonus) {
              lastChatAt[hit.id] = now;
              if (typeof G.sim !== 'undefined') G.sim.mood = Math.min(100, (G.sim.mood || 0) + 1);
            }
            if (typeof G.showToast === 'function') {
              G.showToast(q[idx] + (bonus ? ' (Mood +1)' : ''));
            }
            return true;
          }
          return false;
        }

        ensureLoaded();
        return { draw, tryKeyE, SPOTS };
      })();
      // === END v16.89 SIDEWALK LIFE PACK ===

      // === v16.89 MODULAR TRAFFIC VARIETY (SEPARATE SPINNING WHEELS) ===
      window.TrafficVarietySystem = (() => {
        const SPECS = {"angkot":{"w":500,"h":243,"rear":{"cx":123.0,"cy":207.0,"r":35.5},"front":{"cx":390.0,"cy":207.0,"r":35.5},"wheelSize":76,"bodyUri":"./game-assets/images/img_f2a8edf9ca470b.webp","wheelUri":"./game-assets/images/img_2ba094741f3e10.webp"},"pikap":{"w":500,"h":244,"rear":{"cx":117.0,"cy":206.0,"r":36.5},"front":{"cx":389.0,"cy":206.0,"r":36.5},"wheelSize":76,"bodyUri":"./game-assets/images/img_51ff42144916bb.webp","wheelUri":"./game-assets/images/img_5caae163a74b40.webp"},"sedan":{"w":500,"h":160,"rear":{"cx":104.0,"cy":124.0,"r":35.0},"front":{"cx":406.0,"cy":124.0,"r":35.0},"wheelSize":74,"bodyUri":"./game-assets/images/img_f19d9030443d53.webp","wheelUri":"./game-assets/images/img_9223ff1e448555.webp"},"motor":{"w":360,"h":313,"rear":{"cx":65.0,"cy":264.0,"r":47.0},"front":{"cx":311.0,"cy":264.0,"r":48.0},"wheelSize":100,"bodyUri":"./game-assets/images/img_d0b7b406b385d4.webp","wheelUri":"./game-assets/images/img_30d365b73d71f1.webp"}};
        const IMGS = {};
        let preloaded = false;

        // Weighted realistic Indonesian street traffic mix:
        // Motorcycles pass most frequently, alongside angkot, pickup, sedan & existing MPV.
        const POOL = [
          'motor', 'motor', 'motor', 'motor',
          'angkot', 'angkot',
          'pikap',
          'sedan',
          'mpv', 'mpv'
        ];
        const LAST_X = new WeakMap();

        function ensureLoaded() {
          if (preloaded) return;
          preloaded = true;
          Object.keys(SPECS).forEach((k) => {
            const sp = SPECS[k];
            const b = new Image(); b.src = sp.bodyUri;
            const w = new Image(); w.src = sp.wheelUri;
            IMGS[k] = { body: b, wheel: w };
          });
        }

        function pickKind(prev) {
          let k = POOL[Math.floor(Math.random() * POOL.length)];
          if (k === prev) k = POOL[Math.floor(Math.random() * POOL.length)];
          return k;
        }

        function resolveKind(car) {
          const prevX = LAST_X.get(car);
          LAST_X.set(car, car.x);
          // Initial assignment OR wrap-around respawn detected via large jump
          if (!car.kind || (typeof prevX === 'number' && Math.abs(car.x - prevX) > 380)) {
            car.kind = pickKind(car.kind);
          }
          return car.kind;
        }

        function getWidth(kind, isFar, scaleFactor) {
          if (kind === 'motor')  return (isFar ? 82 : 96) * scaleFactor;
          if (kind === 'angkot') return (isFar ? 168 : 196) * scaleFactor;
          if (kind === 'pikap')  return (isFar ? 174 : 204) * scaleFactor;
          if (kind === 'sedan')  return (isFar ? 176 : 206) * scaleFactor;
          return (isFar ? 174 : 204) * scaleFactor;
        }

        function draw(ctx, kind, x, footY, drawW, dir, wheelAngle, todKey) {
          ensureLoaded();
          const sp = SPECS[kind];
          const pair = IMGS[kind];
          if (!sp || !pair || !pair.body.complete || !pair.body.naturalWidth) return false;

          const s = drawW / sp.w;
          const drawH = sp.h * s;
          const topY = -drawH;
          const leftX = -drawW * 0.5;
          const ang = Number.isFinite(wheelAngle) ? wheelAngle : 0;
          const tod = todKey || 'siang';
          const isMotor = (kind === 'motor');

          ctx.save();
          ctx.translate(x, footY);

          // 1. Soft wide ambient road shadow (shifted subtly by sun angle)
          const sunShift = tod === 'pagi' ? -8 * s : (tod === 'sore' ? 12 * s : 2 * s);
          ctx.fillStyle = 'rgba(10, 12, 16, 0.24)';
          ctx.beginPath();
          ctx.ellipse(sunShift, -1 * s, drawW * (isMotor ? 0.42 : 0.45), (isMotor ? 6 : 9) * s, 0, 0, Math.PI * 2);
          ctx.fill();

          // Flip horizontally if driving left
          if (dir < 0) ctx.scale(-1, 1);

          // 2. Tight tire contact AO under both axles
          ctx.fillStyle = 'rgba(6, 7, 10, 0.34)';
          [sp.rear, sp.front].forEach((ax) => {
            const wx = leftX + ax.cx * s;
            ctx.beginPath();
            ctx.ellipse(wx, -0.5 * s, ax.r * s * 0.85, (isMotor ? 3.5 : 4.8) * s, 0, 0, Math.PI * 2);
            ctx.fill();
          });

          // 3. Dedicated SPINNING wheel sprites stamped BEHIND body wheel wells
          if (pair.wheel.complete && pair.wheel.naturalWidth) {
            [sp.rear, sp.front].forEach((ax) => {
              const wx = leftX + ax.cx * s;
              const wy = topY + ax.cy * s;
              const wSz = sp.wheelSize * s;
              ctx.save();
              ctx.translate(wx, wy);
              ctx.rotate(ang);
              ctx.drawImage(pair.wheel, -wSz * 0.5, -wSz * 0.5, wSz, wSz);
              ctx.restore();
              // Fixed sky-locked subtle shading so lighting NEVER rotates with the wheel!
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

          // 4. Photorealistic body sprite (with hollow wheel wells, zero static tire ghost!)
          ctx.drawImage(pair.body, leftX, topY, drawW, drawH);

          // 5. Subtle headlight beam & taillight glow at sore/malam
          if (tod === 'malam' || tod === 'sore') {
            const beamAlpha = tod === 'malam' ? 0.22 : 0.08;
            const hlX = leftX + drawW * (isMotor ? 0.82 : 0.96);
            const hlY = topY + drawH * (isMotor ? 0.52 : 0.58);
            const g = ctx.createRadialGradient(hlX, hlY, 2, hlX + 75 * s, hlY + 12 * s, 90 * s);
            g.addColorStop(0, `rgba(255, 244, 195, ${beamAlpha})`);
            g.addColorStop(1, 'rgba(255, 244, 195, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.moveTo(hlX, hlY - 8 * s);
            ctx.lineTo(hlX + 120 * s, hlY - 26 * s);
            ctx.lineTo(hlX + 120 * s, hlY + 34 * s);
            ctx.lineTo(hlX, hlY + 8 * s);
            ctx.closePath();
            ctx.fill();

            // Warm taillight dot
            ctx.fillStyle = tod === 'malam' ? 'rgba(255, 58, 48, 0.82)' : 'rgba(255, 58, 48, 0.40)';
            ctx.beginPath();
            ctx.ellipse(leftX + drawW * (isMotor ? 0.08 : 0.03), hlY - 4 * s, 4 * s, 3 * s, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          return true;
        }

        ensureLoaded();
        return { resolveKind, getWidth, draw };
      })();
      // === END v16.89 MODULAR TRAFFIC VARIETY ===

      // === v16.89 PLAYABLE EVENTS BATCH 2 + SAVE/BACKUP & AUDIO CHIME ===
      window.AnakKosSaveUtil = (() => {
        const KEYS = [
          'anak_kos_buku_target_v1',
          'anak_kos_health_v1',
          'anak_kos_polsek_v1',
          'anak_kos_showroom_v1',
          'anak_kos_weather_v1',
          'anak_kos_social_v1',
          'kosjek_driver_v1'
        ];
        function exportBackup() {
          const data = { version: 'v16.89', exportedAt: new Date().toISOString(), keys: {} };
          KEYS.forEach((k) => {
            try { const v = localStorage.getItem(k); if (v !== null) data.keys[k] = v; } catch (_e) {}
          });
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'anak_kos_backup_save.json';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          if (typeof G.showToast === 'function') G.showToast('Backup save berhasil diunduh!');
          return data;
        }
        function importBackup(jsonText) {
          try {
            const parsed = JSON.parse(jsonText);
            if (!parsed || !parsed.keys || typeof parsed.keys !== 'object') return false;
            let count = 0;
            KEYS.forEach((k) => {
              if (typeof parsed.keys[k] === 'string') {
                localStorage.setItem(k, parsed.keys[k]);
                count++;
              }
            });
            if (typeof G.showToast === 'function') G.showToast(`Restore ${count} data save selesai — muat ulang halaman.`);
            return count > 0;
          } catch (_e) {
            return false;
          }
        }
        function chime(kind) {
          try {
            if (typeof G.playTone !== 'function') return;
            if (kind === 'ok') { G.playTone(580, 0.06, 'triangle', 0.05); setTimeout(() => G.playTone(760, 0.08, 'triangle', 0.05), 65); }
            else if (kind === 'miss') { G.playTone(190, 0.12, 'sawtooth', 0.05); }
            else if (kind === 'win') { G.playTone(523, 0.07, 'sine', 0.05); setTimeout(() => G.playTone(659, 0.07, 'sine', 0.05), 80); setTimeout(() => G.playTone(784, 0.12, 'sine', 0.06), 160); }
          } catch (_e) {}
        }
        return { KEYS, exportBackup, importBackup, chime };
      })();

      window.PlayableEventsBatch2 = (() => {
        let ov = null;
        let raf = 0;
        let mode = null; // 'mogok' | 'gorengan'
        let st = {};

        function ensureModal() {
          if (ov) return ov;
          ov = document.createElement('div');
          ov.id = 'peb2-modal';
          ov.style.cssText = 'position:fixed;inset:0;z-index:1330;display:none;align-items:center;justify-content:center;background:rgba(15,12,9,0.78);backdrop-filter:blur(4px);padding:16px;font-family:"Plus Jakarta Sans",system-ui,sans-serif;';
          ov.innerHTML = `
            <div style="width:min(520px,95vw);background:linear-gradient(180deg,#F8F1E1 0%,#EFE4CC 100%);border:3px solid #2A1D13;border-radius:18px;box-shadow:0 26px 64px rgba(0,0,0,0.6);overflow:hidden;">
              <div style="background:linear-gradient(180deg,#2D2118 0%,#1F1610 100%);color:#FFF8E7;padding:13px 18px;display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #4A3728;">
                <div>
                  <div id="peb2-kicker" style="font-size:10px;font-weight:800;letter-spacing:0.1em;color:#F5C451;text-transform:uppercase;">EVENT JALANAN</div>
                  <div id="peb2-title" style="font-size:15.5px;font-weight:800;margin-top:2px;">Mini-Game</div>
                </div>
                <button id="peb2-close" type="button" style="background:#3F3025;color:#FFF8E7;border:1.5px solid #6E5542;border-radius:8px;padding:6px 10px;font-weight:800;font-size:11.5px;cursor:pointer;">Batal [Esc]</button>
              </div>
              <div id="peb2-body" style="padding:16px;display:flex;flex-direction:column;gap:12px;"></div>
            </div>`;
          document.body.appendChild(ov);
          ov.querySelector('#peb2-close').addEventListener('click', close);
          window.addEventListener('keydown', (e) => {
            if (!mode) return;
            if (e.code === 'Escape') { e.preventDefault(); close(); return; }
            if (mode === 'mogok' && (e.code === 'Space' || e.code === 'Enter')) {
              e.preventDefault(); pushMogok();
            } else if (mode === 'gorengan') {
              if (e.code === 'Digit1') grabPan(0);
              else if (e.code === 'Digit2') grabPan(1);
              else if (e.code === 'Digit3') grabPan(2);
            }
          });
          return ov;
        }

        function close() {
          mode = null;
          if (raf) { cancelAnimationFrame(raf); raf = 0; }
          if (ov) ov.style.display = 'none';
          if (typeof G.streetWorld !== 'undefined') G.streetWorld.shopOpen = false;
        }

        // --- Mini-Game A: Motor Mogok Rhythm Push ---
        function startMogok() {
          ensureModal();
          mode = 'mogok';
          if (typeof G.streetWorld !== 'undefined') G.streetWorld.shopOpen = true;
          st = { pushes: 0, target: 4, pos: 0.1, dir: 1, spd: 1.15, sweetMin: 0.36, sweetMax: 0.64, last: performance.now(), misses: 0 };
          ov.querySelector('#peb2-kicker').textContent = 'BANTU MAS DANI · DORONG KE BENGKEL JAYA';
          ov.querySelector('#peb2-title').textContent = 'Dorong Motor Mogok (Ritme)';
          ov.querySelector('#peb2-body').innerHTML = `
            <div id="peb2-mogok-stat" style="font-weight:800;font-size:13px;color:#2A1D13;display:flex;justify-content:space-between;">
              <span>Dorongan: 0 / 4</span><span>Fokus: Stabil</span>
            </div>
            <div style="position:relative;height:36px;background:#2A1D13;border-radius:10px;border:2px solid #1C130C;overflow:hidden;">
              <div id="peb2-sweet" style="position:absolute;top:0;bottom:0;left:36%;width:28%;background:rgba(16,185,129,0.52);border-left:2px solid #34D399;border-right:2px solid #34D399;"></div>
              <div id="peb2-cursor" style="position:absolute;top:2px;bottom:2px;width:10px;margin-left:-5px;left:10%;background:#F5C451;border-radius:4px;box-shadow:0 0 8px rgba(245,196,81,0.85);"></div>
            </div>
            <button id="peb2-push-btn" type="button" style="width:100%;padding:12px;border-radius:11px;border:2px solid #2A1D13;background:#15803D;color:#FFF;font-weight:900;font-size:14px;cursor:pointer;box-shadow:0 4px 0 #14532D;">DORONG SEKARANG [Spasi]</button>
            <div style="font-size:11.5px;color:#5B4636;">Tekan <b>Spasi</b> atau tombol saat penanda emas berada tepat di zona hijau untuk mendorong motor menuju Bengkel Jaya.</div>`;
          ov.querySelector('#peb2-push-btn').addEventListener('pointerdown', (e) => { e.preventDefault(); pushMogok(); }, { passive: false });
          ov.style.display = 'flex';
          raf = requestAnimationFrame(loopMogok);
        }

        function pushMogok() {
          if (mode !== 'mogok') return;
          const ok = st.pos >= st.sweetMin && st.pos <= st.sweetMax;
          if (ok) {
            st.pushes++;
            st.spd = Math.min(2.05, st.spd + 0.18);
            const w = Math.max(0.18, 0.28 - st.pushes * 0.02);
            st.sweetMin = 0.22 + Math.random() * (0.56 - w);
            st.sweetMax = st.sweetMin + w;
            const sw = ov.querySelector('#peb2-sweet');
            if (sw) { sw.style.left = (st.sweetMin * 100) + '%'; sw.style.width = (w * 100) + '%'; }
            window.AnakKosSaveUtil.chime('ok');
          } else {
            st.misses++;
            window.AnakKosSaveUtil.chime('miss');
          }
          const stat = ov.querySelector('#peb2-mogok-stat');
          if (stat) stat.innerHTML = `<span>Dorongan: ${st.pushes} / ${st.target}</span><span>${ok ? 'Pas! Laju!' : 'Meleset, ulangi!'}</span>`;
          if (st.pushes >= st.target) {
            const perfect = st.misses === 0;
            close();
            if (typeof G.sim !== 'undefined') {
              G.sim.energy = Math.max(5, (G.sim.energy || 0) - 9);
              G.sim.money += perfect ? 26000 : 20000;
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 12);
            }
            if (typeof addAffinity === 'function') addAffinity('dani', 2);
            window.AnakKosSaveUtil.chime('win');
            if (typeof G.showToast === 'function') G.showToast(perfect
              ? 'Dorongan sempurna! Sampai Bengkel Jaya: +Rp 26.000, Mood +12 & Akrab Mas Dani +2!'
              : 'Motor sampai Bengkel Jaya! Dapat +Rp 20.000, Mood +12 & Akrab Mas Dani +2!');
          }
        }

        function loopMogok(now) {
          if (mode !== 'mogok') return;
          const dt = Math.min(0.05, Math.max(0.001, (now - st.last) / 1000));
          st.last = now;
          st.pos += st.dir * st.spd * dt;
          if (st.pos >= 0.96) { st.pos = 0.96; st.dir = -1; }
          if (st.pos <= 0.04) { st.pos = 0.04; st.dir = 1; }
          const cur = ov.querySelector('#peb2-cursor');
          if (cur) cur.style.left = (st.pos * 100) + '%';
          raf = requestAnimationFrame(loopMogok);
        }

        // --- Mini-Game B: Flash Sale Gorengan Sore (3-Wajan Grab) ---
        function startGorengan() {
          ensureModal();
          mode = 'gorengan';
          if (typeof G.streetWorld !== 'undefined') G.streetWorld.shopOpen = true;
          st = { timer: 16.0, grabbed: 0, target: 8, burnt: 0, last: performance.now(), pans: [0, 0, 0], rates: [0.36, 0.28, 0.42] };
          ov.querySelector('#peb2-kicker').textContent = 'PROMO SORE · GEROBAK IBU GORENGAN';
          ov.querySelector('#peb2-title').textContent = 'Angkat Gorengan Matang Sebelum Gosong';
          ov.querySelector('#peb2-body').innerHTML = `
            <div id="peb2-gor-stat" style="font-weight:800;font-size:13px;color:#2A1D13;display:flex;justify-content:space-between;">
              <span>Waktu: 16.0d</span><span>Matang: 0 / 8</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
              ${[0,1,2].map((i) => `
                <button type="button" data-pan="${i}" style="padding:12px 8px;border-radius:12px;border:2px solid #2A1D13;background:#FFFBF1;cursor:pointer;display:flex;flex-direction:column;gap:8px;align-items:center;box-shadow:0 3px 0 #3E2C1E;">
                  <div style="font-weight:900;font-size:12px;color:#2A1D13;">Wajan [${i+1}]</div>
                  <div style="width:100%;height:18px;background:#2A1D13;border-radius:999px;overflow:hidden;position:relative;">
                    <div id="peb2-pan-bar-${i}" style="height:100%;width:0%;background:#F59E0B;transition:width 0.04s linear;"></div>
                  </div>
                  <div id="peb2-pan-lbl-${i}" style="font-size:11px;font-weight:800;color:#6B4F35;">Menggoreng...</div>
                </button>`).join('')}
            </div>
            <div style="font-size:11.5px;color:#5B4636;">Angkat saat bar berwarna <b>hijau/emas (62%–92%)</b> dengan tombol <b>1 / 2 / 3</b> atau klik wajannya sebelum gosong!</div>`;
          ov.querySelectorAll('[data-pan]').forEach((b) => {
            b.addEventListener('pointerdown', (e) => { e.preventDefault(); grabPan(parseInt(b.dataset.pan, 10)); }, { passive: false });
          });
          ov.style.display = 'flex';
          raf = requestAnimationFrame(loopGorengan);
        }

        function grabPan(i) {
          if (mode !== 'gorengan') return;
          const v = st.pans[i];
          if (v >= 0.62 && v <= 0.94) {
            st.grabbed++;
            st.pans[i] = 0;
            st.rates[i] = 0.28 + Math.random() * 0.26;
            window.AnakKosSaveUtil.chime('ok');
          } else {
            st.burnt++;
            st.pans[i] = 0;
            st.rates[i] = 0.30 + Math.random() * 0.22;
            window.AnakKosSaveUtil.chime('miss');
          }
          if (st.grabbed >= st.target) finishGorengan();
        }

        function finishGorengan() {
          const got = st.grabbed;
          close();
          if (typeof G.sim !== 'undefined') {
            if (got >= 8) {
              G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + 45);
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 14);
              G.sim.money += 18000;
            } else {
              G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + got * 5);
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 6);
            }
          }
          if (typeof addAffinity === 'function') addAffinity('gorengan', 2);
          window.AnakKosSaveUtil.chime('win');
          if (typeof G.showToast === 'function') G.showToast(got >= 8
            ? 'Jago banget! Dapat bonus gorengan gratis (+45 Lapar, +14 Mood, +Rp 18.000 & Akrab +2)!'
            : `Selesai (${got}/8 matang). Dapat paket hangat (+${got*5} Lapar & Akrab +2).`);
        }

        function loopGorengan(now) {
          if (mode !== 'gorengan') return;
          const dt = Math.min(0.05, Math.max(0.001, (now - st.last) / 1000));
          st.last = now;
          st.timer = Math.max(0, st.timer - dt);
          for (let i = 0; i < 3; i++) {
            st.pans[i] += st.rates[i] * dt;
            if (st.pans[i] >= 1.0) {
              st.burnt++;
              st.pans[i] = 0;
              st.rates[i] = 0.28 + Math.random() * 0.24;
            }
            const bar = ov.querySelector('#peb2-pan-bar-' + i);
            const lbl = ov.querySelector('#peb2-pan-lbl-' + i);
            const v = st.pans[i];
            if (bar) {
              bar.style.width = Math.min(100, Math.round(v * 100)) + '%';
              bar.style.background = v >= 0.62 && v <= 0.94 ? '#16A34A' : (v > 0.94 ? '#DC2626' : '#F59E0B');
            }
            if (lbl) lbl.textContent = v >= 0.62 && v <= 0.94 ? 'ANGKAT!' : (v > 0.94 ? 'GOSONG!' : 'Menggoreng...');
          }
          const stat = ov.querySelector('#peb2-gor-stat');
          if (stat) stat.innerHTML = `<span>Waktu: ${st.timer.toFixed(1)}d</span><span>Matang: ${st.grabbed} / ${st.target}</span>`;
          if (st.timer <= 0) { finishGorengan(); return; }
          raf = requestAnimationFrame(loopGorengan);
        }

        return { startMogok, startGorengan, close };
      })();
}
