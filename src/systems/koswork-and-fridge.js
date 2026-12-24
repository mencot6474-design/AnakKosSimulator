// ============================================================================
// Module: src/systems/koswork-and-fridge.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import THREE from '../engine/three-globals.js';

export function initKosWorkAndFridge(G) {
  // Register hoisted shared functions on G
  G.syncKosWorkRigBar = syncKosWorkRigBar;
  G.advanceWorkTap = advanceWorkTap;
  G.syncFridgeUI = syncFridgeUI;
  G.getCachedFridgeShowcaseClone = getCachedFridgeShowcaseClone;
  G.focusFridgeItem = focusFridgeItem;
  G.putBackFridgeItem = putBackFridgeItem;
  G.updateFridgeInspectionVisuals = updateFridgeInspectionVisuals;
  G.openFridgeModal = openFridgeModal;
  G.closeFridgeModal = closeFridgeModal;

    const jobs = {
      data:   { id: 'data',   name: 'Input Data Spreadsheet', pay: 28000, bonus: 5000,  energy: 16, hunger: 10, mins: 60,  kwh: 1.2 },
      banner: { id: 'banner', name: 'Desain Banner Olshop',   pay: 42000, bonus: 7000,  energy: 22, hunger: 14, mins: 90,  kwh: 1.6 },
      code:   { id: 'code',   name: 'Fix Bug Website Klien',  pay: 60000, bonus: 10000, energy: 30, hunger: 18, mins: 120, kwh: 2.0, minDone: 3 }
    };
    const V17_MAX_JOBS_PER_DAY = 3;
    const V17_WIFI_BILL_COST = 60000;
    const V17_SPRITES = {
      wifi: "./game-assets/images/img_ceed30dde8f426.webp",
      burnout: "./game-assets/images/img_6fe8e2d13aa766.webp",
      ugd: "./game-assets/images/img_02b8f69e6d16a0.webp"
    }; G.V17_SPRITES = V17_SPRITES;

    const puzzleState = {
      job: null,
      step: 0,
      totalSteps: 3,
      mistakes: 0,
      bannerSel: { theme: 0, align: 'left', badge: 'DISKON 50%' },
      codeBugFound: false
    }; G.puzzleState = puzzleState;

    function setPzFeedback(msg, type = '') {
      const fb = document.getElementById('pz-feedback');
      if (!fb) return;
      fb.textContent = msg;
      fb.className = 'pz-feedback' + (type ? ' ' + type : '');
    }

    function syncBurnoutPill() {
      const pill = document.getElementById('burnout-status-pill');
      if (pill) pill.classList.toggle('show', !!(typeof G.sim !== 'undefined' && G.sim.burnout));
    }
    function syncKosWorkRigBar() {
      const qEl = document.getElementById('kw-quota-val');
      const wChip = document.getElementById('kw-wifi-chip');
      const wTxt = document.getElementById('kw-wifi-txt');
      const wPayBtn = document.getElementById('btn-pay-wifi-inline');
      const bChip = document.getElementById('kw-burnout-chip');
      const doneToday = (typeof G.sim !== 'undefined' && G.sim.jobsToday) ? G.sim.jobsToday : 0;
      const totalDone = (typeof G.sim !== 'undefined' && G.sim.freelanceDone) ? G.sim.freelanceDone : 0;
      const wifiDue = !!(typeof G.sim !== 'undefined' && G.sim.wifiOverdue);
      const isBurnout = !!(typeof G.sim !== 'undefined' && G.sim.burnout);

      if (qEl) {
        qEl.textContent = `${doneToday} / ${V17_MAX_JOBS_PER_DAY}`;
        qEl.style.color = doneToday >= V17_MAX_JOBS_PER_DAY ? '#B42318' : '#15803D';
      }
      if (wChip && wTxt && wPayBtn) {
        wChip.classList.toggle('is-danger', wifiDue);
        wTxt.textContent = wifiDue ? 'Wi-Fi Diputus (Nunggak!)' : 'Wi-Fi Kos Aktif';
        wPayBtn.style.display = wifiDue ? 'inline-flex' : 'none';
      }
      if (bChip) bChip.style.display = isBurnout ? 'inline-flex' : 'none';

      const isNightNow = (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew());
      const luckyNightId = isNightNow ? G.v17GetNightFreelanceJob() : null;
      const nChip = document.getElementById('kw-night-chip');
      if (nChip) {
        nChip.style.display = isNightNow ? 'inline-flex' : 'none';
        nChip.textContent = luckyNightId ? 'Lembur Dadakan · 1 order nyangkut!' : 'Jam Malam · Klien offline (07:00)';
        nChip.classList.toggle('is-lucky', !!luckyNightId);
      }

      document.querySelectorAll('[data-job]').forEach((btn) => {
        const jId = btn.dataset.job;
        if (isNightNow) {
          if (luckyNightId === jId) {
            btn.textContent = 'Lembur Dadakan →';
            btn.classList.remove('is-locked');
          } else {
            btn.textContent = 'Klien Offline (07:00)';
            btn.classList.add('is-locked');
          }
        } else if (jId === 'code' && totalDone < 3) {
          btn.textContent = `Terkunci (${totalDone}/3 job)`;
          btn.classList.add('is-locked');
        } else {
          btn.textContent = 'Buka Studio →';
          btn.classList.remove('is-locked');
        }
      });
      syncBurnoutPill();
    }

    function updatePzHeader() {
      const j = puzzleState.job;
      if (!j) return;
      document.getElementById('work-job-name').textContent = j.name;
      document.getElementById('pz-step-txt').textContent = `Tahap ${Math.min(puzzleState.step + 1, puzzleState.totalSteps)} dari ${puzzleState.totalSteps}`;
      document.getElementById('work-progress-fill').style.width = Math.round((puzzleState.step / puzzleState.totalSteps) * 100) + '%';
      const badge = document.getElementById('pz-bonus-badge');
      if (puzzleState.mistakes === 0) {
        badge.textContent = `Bonus Sempurna +${G.formatRp(j.bonus)}`;
        badge.style.opacity = '1';
      } else {
        badge.textContent = `Salah ${puzzleState.mistakes}x (Tanpa Bonus)`;
        badge.style.opacity = '0.6';
      }
    }

    function completeActiveJob() {
      const j = puzzleState.job;
      if (!j) return;
      const jobName = j.name;
      const earnedBonus = (puzzleState.mistakes === 0 && !G.sim.burnout) ? j.bonus : 0;
      const pcLv = (G.sim.upgrades && G.sim.upgrades.pc) || 1;
      const hwStats = typeof G.getHardwareStats === 'function' ? G.getHardwareStats() : { payBonus: 0, timeReduce: 0, energyReduce: 0 };
      const basePayMult = pcLv >= 3 ? 1.45 : (pcLv === 2 ? 1.20 : 1.0);
      const payMult = basePayMult * (1 + hwStats.payBonus);
      const totalPay = Math.round(((j.pay + earnedBonus) * payMult) / 1000) * 1000;
      const baseEnergy = pcLv >= 3 ? j.energy * 0.85 : j.energy;
      const energyCost = Math.max(4, Math.round(baseEnergy * (1 - hwStats.energyReduce)));
      const effectiveMins = Math.max(15, Math.round(j.mins * (1 - hwStats.timeReduce)));

      // Deduct effort & advance clock immediately; payout arrives via HP WhatUp + KosPay transfer!
      G.sim.energy = Math.max(0, G.sim.energy - energyCost);
      G.sim.hunger = Math.max(0, G.sim.hunger - j.hunger);
      G.sim.mood = Math.max(0, G.sim.mood - 5);
      G.sim.kwh = Math.max(0, G.sim.kwh - j.kwh);
      G.sim.freelanceDone = (G.sim.freelanceDone || 0) + 1;
      G.sim.jobsToday = (G.sim.jobsToday || 0) + 1;
      if (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew() && G.sim.nightJobId === j.id) {
        G.sim.nightJobDoneDay = G.sim.day || 1;
        G.sim.nightJobId = null;
      }
      syncKosWorkRigBar();
      if (typeof G.saveStage4Progress === 'function') G.saveStage4Progress();
      const totalJobMins = G.sim.minutes + effectiveMins;
      const jobDaysCrossed = Math.floor(totalJobMins / (24 * 60));
      G.sim.minutes = totalJobMins % (24 * 60);
      if (jobDaysCrossed > 0) {
        if (typeof G.onPassiveDayAdvance === 'function') {
          G.onPassiveDayAdvance(jobDaysCrossed);
        } else {
          G.sim.day += jobDaysCrossed;
          G.sim.earnedToday = 0;
          G.sim.spentToday = 0;
        }
      }
      G.sim.activeJob = null;
      puzzleState.job = null;

      G.playTone(660, 0.09, 'sine', 0.06);
      setTimeout(() => G.playTone(880, 0.11, 'sine', 0.055), 95);
      document.getElementById('work-list').style.display = 'flex';
      document.getElementById('work-minigame').style.display = 'none';
      if (typeof syncKosWorkRigBar === 'function') syncKosWorkRigBar();
      G.syncLightingWithClock();
      G.syncWin98Tray();
      G.updateSimHUD();
      const gearParts = [];
      const payBonusPct = Math.round((payMult - 1) * 100);
      const engSavePct = Math.round((1 - (energyCost / Math.max(1, j.energy))) * 100);
      const timeSavePct = Math.round((1 - (effectiveMins / Math.max(1, j.mins))) * 100);
      if (payBonusPct > 0) gearParts.push(`+${payBonusPct}% bayaran`);
      if (engSavePct > 0) gearParts.push(`-${engSavePct}% energi`);
      if (timeSavePct > 0) gearParts.push(`-${timeSavePct}% durasi`);
      const gearSummary = gearParts.length ? `Bonus Gear: ${gearParts.join(' · ')}` : '';
      G.showToast(`Hasil "${jobName}" terkirim! ${gearSummary ? gearSummary + ' · ' : ''}Menunggu transfer di HP...`);
      if (typeof G.queueFreelancePayout === 'function') {
        G.queueFreelancePayout(jobName, totalPay, earnedBonus, gearSummary);
      }
      if (!G.sim.isFainting && G.sim.faintCooldown <= 0 && (G.sim.energy <= 0 || G.sim.hunger <= 0)) {
        const faintReason = (G.sim.energy <= 0 && G.sim.hunger <= 0) ? 'both' : (G.sim.hunger <= 0 ? 'hunger' : 'energy');
        setTimeout(() => {
          if (!G.sim.isFainting && G.sim.faintCooldown <= 0 && (G.sim.energy <= 0 || G.sim.hunger <= 0)) {
            G.triggerFaint(faintReason);
          }
        }, 650);
      }
    }

    function advancePuzzleStep() {
      puzzleState.step += 1;
      document.getElementById('work-progress-fill').style.width = Math.round((puzzleState.step / puzzleState.totalSteps) * 100) + '%';
      if (puzzleState.step >= puzzleState.totalSteps) {
        setTimeout(completeActiveJob, 380);
      } else {
        setTimeout(renderCurrentPuzzle, 360);
      }
    }

    // --- PUZZLE 1: KOSSHEET (Formula & Audit Spreadsheet) ---
    function renderDataPuzzle() {
      const stage = document.getElementById('pz-stage');
      const step = puzzleState.step;
      if (step === 0) {
        const q1 = 2 + Math.floor(Math.random() * 4);
        const p1 = (12 + Math.floor(Math.random() * 5) * 3) * 1000;
        const ans = q1 * p1;
        const opts = [ans, ans + p1, ans - 10000, ans + 15000].sort(() => Math.random() - 0.5);
        stage.innerHTML = `
          <div class="ks-fx-bar"><span class="ks-fx-tag">fx</span><span>=B2 * C2  (Hitung Subtotal Kopi Arabika)</span></div>
          <table class="ks-table">
            <thead><tr><th>A · Item</th><th>B · Qty</th><th>C · Harga</th><th>D · Subtotal</th></tr></thead>
            <tbody>
              <tr><td>Kopi Arabika 250g</td><td>${q1}</td><td>${G.formatRp(p1)}</td><td class="ks-cell-target" id="ks-tcell">#ISI?</td></tr>
              <tr><td>Gula Aren Cair</td><td>2</td><td>Rp 18.000</td><td>Rp 36.000</td></tr>
              <tr><td>Cup Paper 12oz</td><td>5</td><td>Rp 10.000</td><td>Rp 50.000</td></tr>
            </tbody>
          </table>
          <div class="ks-options">${opts.map(v => `<button class="ks-opt-btn" data-val="${v}">${G.formatRp(v)}</button>`).join('')}</div>`;
        setPzFeedback('Pilih nilai subtotal yang tepat untuk mengisi sel D2.');
        stage.querySelectorAll('.ks-opt-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            if (Number(btn.dataset.val) === ans) {
              const tc = document.getElementById('ks-tcell');
              if (tc) { tc.textContent = G.formatRp(ans); tc.className = 'ks-cell-fixed'; }
              if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.confirm', { vol: 0.72 });
              else G.playTone(720, 0.08, 'triangle', 0.06);
              setPzFeedback('Benar! Rumus D2 terverifikasi.', 'ok');
              advancePuzzleStep();
            } else {
              puzzleState.mistakes++; updatePzHeader();
              if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.error', { vol: 0.8 });
              else G.playTone(220, 0.1, 'sawtooth', 0.04);
              setPzFeedback('Hitungan belum pas, cek lagi Qty x Harga!', 'err');
            }
          });
        });
      } else if (step === 1) {
        const a = 35000, b = 45000, c = 25000 + Math.floor(Math.random() * 3) * 10000;
        const ans = a + b + c;
        const opts = [ans, ans + 10000, ans - 15000, ans + 20000].sort(() => Math.random() - 0.5);
        stage.innerHTML = `
          <div class="ks-fx-bar"><span class="ks-fx-tag">fx</span><span>=SUM(D2:D4)  (Total Rekap Penjualan Harian)</span></div>
          <table class="ks-table">
            <thead><tr><th>A · Kategori</th><th>B · Order</th><th>D · Nominal</th></tr></thead>
            <tbody>
              <tr><td>Minuman Signature</td><td>4</td><td>${G.formatRp(a)}</td></tr>
              <tr><td>Paket Snack Box</td><td>3</td><td>${G.formatRp(b)}</td></tr>
              <tr><td>Addon Topping</td><td>5</td><td>${G.formatRp(c)}</td></tr>
              <tr><td><strong>TOTAL HARIAN</strong></td><td><strong>12</strong></td><td class="ks-cell-target" id="ks-tcell">=SUM?</td></tr>
            </tbody>
          </table>
          <div class="ks-options">${opts.map(v => `<button class="ks-opt-btn" data-val="${v}">${G.formatRp(v)}</button>`).join('')}</div>`;
        setPzFeedback('Hitung total =SUM(D2:D4) untuk menutup laporan.');
        stage.querySelectorAll('.ks-opt-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            if (Number(btn.dataset.val) === ans) {
              const tc = document.getElementById('ks-tcell');
              if (tc) { tc.textContent = G.formatRp(ans); tc.className = 'ks-cell-fixed'; }
              G.playTone(760, 0.08, 'triangle', 0.06);
              setPzFeedback('Mantap! Total SUM cocok 100%.', 'ok');
              advancePuzzleStep();
            } else {
              puzzleState.mistakes++; updatePzHeader();
              G.playTone(220, 0.1, 'sawtooth', 0.04);
              setPzFeedback('Total belum cocok, jumlahkan ketiga baris di kolom D.', 'err');
            }
          });
        });
      } else {
        const errIdx = Math.floor(Math.random() * 3);
        const rows = [
          { item: 'Kabel USB-C Braided', qty: 3, price: 25000, sub: 75000 },
          { item: 'Mousepad XL Desk',    qty: 2, price: 45000, sub: 90000 },
          { item: 'Keycap PBT Set',      qty: 4, price: 30000, sub: 120000 }
        ];
        rows[errIdx].sub += 15000; // deliberate invoice error
        stage.innerHTML = `
          <div class="ks-fx-bar"><span class="ks-fx-tag">AUDIT</span><span>Klik langsung 1 baris yang perkalian Qty × Harga-nya SALAH!</span></div>
          <table class="ks-table">
            <thead><tr><th>A · Produk</th><th>B · Qty</th><th>C · Harga</th><th>D · Tercatat</th></tr></thead>
            <tbody>
              ${rows.map((r, i) => `<tr class="ks-audit-row" data-ridx="${i}"><td>${r.item}</td><td>${r.qty}</td><td>${G.formatRp(r.price)}</td><td>${G.formatRp(r.sub)}</td></tr>`).join('')}
            </tbody>
          </table>`;
        setPzFeedback('Mode Audit: klik baris invoice yang nominalnya tidak sesuai Qty × Harga.');
        stage.querySelectorAll('.ks-audit-row').forEach(tr => {
          tr.addEventListener('click', () => {
            if (Number(tr.dataset.ridx) === errIdx) {
              tr.cells[3].textContent = G.formatRp(rows[errIdx].qty * rows[errIdx].price) + ' ✓';
              tr.cells[3].className = 'ks-cell-fixed';
              G.playTone(820, 0.09, 'triangle', 0.06);
              setPzFeedback('Kesalahan invoice ditemukan & diperbaiki!', 'ok');
              advancePuzzleStep();
            } else {
              puzzleState.mistakes++; updatePzHeader();
              G.playTone(220, 0.1, 'sawtooth', 0.04);
              setPzFeedback('Baris itu sudah benar! Cek baris lain.', 'err');
            }
          });
        });
      }
    }

    // --- PUZZLE 2: KOSFIGMA (Live Banner Design & Brief Match) ---
    const BANNER_THEMES = [
      { name: 'Sunset Kopi',  grad: 'linear-gradient(135deg, #c2410c, #f59e0b)' },
      { name: 'Cyber Neon',   grad: 'linear-gradient(135deg, #0284c7, #6366f1)' },
      { name: 'Matcha Fresh', grad: 'linear-gradient(135deg, #059669, #10b981)' },
      { name: 'Berry Flash',  grad: 'linear-gradient(135deg, #be123c, #db2777)' }
    ];
    const BANNER_BRIEFS = [
      { client: 'Kopi Kenangan Kos', headline: 'KOPI SUSU GULA AREN', sub: 'Seduh dingin segar tiap pagi', theme: 0, align: 'center', badge: 'DISKON 50%' },
      { client: 'Toko Gear Gaming',  headline: 'HEADSET 7.1 PRO',     sub: 'Garansi resmi 2 tahun',        theme: 1, align: 'left',   badge: 'FLASH SALE' }
    ];

    function renderBannerPuzzle() {
      const brief = BANNER_BRIEFS[puzzleState.step % BANNER_BRIEFS.length];
      puzzleState.bannerSel = {
        theme: (brief.theme + 2) % BANNER_THEMES.length,
        align: brief.align === 'right' ? 'left' : 'right',
        badge: brief.badge === 'GRATIS ONGKIR' ? 'DISKON 50%' : 'GRATIS ONGKIR'
      };
      const alignLbl = { left: 'Rata Kiri', center: 'Rata Tengah', right: 'Rata Kanan' };
      const stage = document.getElementById('pz-stage');

      // Build studio DOM ONCE per brief — all clicks update properties in-place (zero flash/refresh!)
      stage.innerHTML = `
        <div class="kf-grid">
          <div class="kf-panel">
            <div class="kf-ctrl-label">Brief Klien: ${brief.client}</div>
            <div class="kf-brief-item" id="kf-b-theme"><span>Tema Warna</span><strong>${BANNER_THEMES[brief.theme].name}</strong></div>
            <div class="kf-brief-item" id="kf-b-align"><span>Tata Letak</span><strong>${alignLbl[brief.align]}</strong></div>
            <div class="kf-brief-item" id="kf-b-badge"><span>Badge Promo</span><strong>${brief.badge}</strong></div>
            <button id="btn-kf-submit" class="kf-submit-btn">Kecocokan Brief: 0%</button>
          </div>
          <div class="kf-panel">
            <div id="kf-live-canvas" class="kf-canvas">
              <span id="kf-live-badge" class="kf-badge-chip"></span>
              <div class="kf-headline">${brief.headline}</div>
              <div class="kf-subcopy">${brief.sub}</div>
            </div>
            <div class="kf-ctrl-label">1. Palet Warna</div>
            <div class="kf-chip-row">
              ${BANNER_THEMES.map((t, ti) => `<button class="kf-swatch" data-theme="${ti}" title="${t.name}" style="background:${t.grad};"></button>`).join('')}
            </div>
            <div class="kf-ctrl-label">2. Tata Letak & 3. Badge</div>
            <div class="kf-chip-row">
              ${['left', 'center', 'right'].map(al => `<button class="kf-chip" data-align="${al}">${alignLbl[al]}</button>`).join('')}
            </div>
            <div class="kf-chip-row">
              ${['DISKON 50%', 'FLASH SALE', 'GRATIS ONGKIR'].map(bg => `<button class="kf-chip" data-badge="${bg}">${bg}</button>`).join('')}
            </div>
          </div>
        </div>`;

      function syncStudioInPlace() {
        const s = puzzleState.bannerSel;
        const okTheme = s.theme === brief.theme;
        const okAlign = s.align === brief.align;
        const okBadge = s.badge === brief.badge;
        const score = (okTheme ? 34 : 0) + (okAlign ? 33 : 0) + (okBadge ? 33 : 0);

        document.getElementById('kf-b-theme').classList.toggle('matched', okTheme);
        document.getElementById('kf-b-align').classList.toggle('matched', okAlign);
        document.getElementById('kf-b-badge').classList.toggle('matched', okBadge);

        const canvas = document.getElementById('kf-live-canvas');
        canvas.className = 'kf-canvas align-' + s.align;
        canvas.style.background = BANNER_THEMES[s.theme].grad;
        document.getElementById('kf-live-badge').textContent = s.badge;

        stage.querySelectorAll('[data-theme]').forEach(b => b.classList.toggle('active', Number(b.dataset.theme) === s.theme));
        stage.querySelectorAll('[data-align]').forEach(b => b.classList.toggle('active', b.dataset.align === s.align));
        stage.querySelectorAll('[data-badge]').forEach(b => b.classList.toggle('active', b.dataset.badge === s.badge));

        const subBtn = document.getElementById('btn-kf-submit');
        subBtn.classList.toggle('ready', score === 100);
        subBtn.textContent = score === 100 ? 'Kirim Desain (100% Cocok)' : `Kecocokan Brief: ${score}%`;
        return score;
      }

      stage.querySelectorAll('[data-theme]').forEach(b => b.addEventListener('click', () => {
        puzzleState.bannerSel.theme = Number(b.dataset.theme); G.playTone(520, 0.04, 'triangle', 0.03); syncStudioInPlace();
      }));
      stage.querySelectorAll('[data-align]').forEach(b => b.addEventListener('click', () => {
        puzzleState.bannerSel.align = b.dataset.align; G.playTone(560, 0.04, 'triangle', 0.03); syncStudioInPlace();
      }));
      stage.querySelectorAll('[data-badge]').forEach(b => b.addEventListener('click', () => {
        puzzleState.bannerSel.badge = b.dataset.badge; G.playTone(600, 0.04, 'triangle', 0.03); syncStudioInPlace();
      }));
      document.getElementById('btn-kf-submit').addEventListener('click', () => {
        const sc = syncStudioInPlace();
        if (sc === 100) {
          G.playTone(820, 0.09, 'triangle', 0.06);
          setPzFeedback('Klien puas! Desain banner langsung di-ACC tanpa revisi.', 'ok');
          advancePuzzleStep();
        } else {
          puzzleState.mistakes++; updatePzHeader();
          G.playTone(220, 0.1, 'sawtooth', 0.04);
          setPzFeedback('Belum sesuai brief! Cocokkan semua 3 spesifikasi klien dulu.', 'err');
        }
      });

      setPzFeedback('Atur warna, tata letak, dan badge di kanan agar cocok 100% dengan brief klien.');
      syncStudioInPlace();
    }

    // --- PUZZLE 3: VS KOS CODE DEBUGGER (Click Buggy Line + Apply Hotfix Patch) ---
    const CODE_TICKETS = [
      {
        file: 'checkout.js',
        errLog: 'Error: Total belanja malah bertambah saat pakai voucher diskon!',
        bugLine: 2,
        lines: [
          'function hitungTotal(harga, diskon) {',
          '  const potongan = harga * (diskon / 100);',
          '  return harga + potongan; // BUG',
          '}'
        ],
        patches: [
          { code: 'return harga - potongan;', ok: true },
          { code: 'return harga * potongan;', ok: false },
          { code: 'return diskon - harga;',   ok: false }
        ]
      },
      {
        file: 'cart.js',
        errLog: 'TypeError: Cannot read properties of undefined (reading "length")',
        bugLine: 1,
        lines: [
          'function cekKeranjang(items) {',
          '  if (items.length === 0) return "Kosong";',
          '  return items.length + " barang";',
          '}'
        ],
        patches: [
          { code: 'if (!items || items.length === 0) return "Kosong";', ok: true },
          { code: 'if (items.length > 0) return "Kosong";',             ok: false },
          { code: 'if (items == 0) return items.push();',               ok: false }
        ]
      },
      {
        file: 'navbar.css',
        errLog: 'UI Bug: Header melayang ketutupan konten saat halaman di-scroll.',
        bugLine: 2,
        lines: [
          '.site-header {',
          '  position: sticky; top: 0;',
          '  z-index: -1;',
          '}'
        ],
        patches: [
          { code: 'z-index: 100;', ok: true },
          { code: 'display: none;', ok: false },
          { code: 'opacity: 0;', ok: false }
        ]
      }
    ];

    function renderCodePuzzle() {
      const t = CODE_TICKETS[puzzleState.step % CODE_TICKETS.length];
      puzzleState.codeBugFound = false;
      let isFixed = false;
      const stage = document.getElementById('pz-stage');

      // Build editor DOM ONCE per ticket — updates happen in-place with zero flash!
      stage.innerHTML = `
        <div class="vc-editor">
          <div class="vc-tabbar"><span>${t.file}</span><span id="vc-status">KLIK BARIS ERROR</span></div>
          ${t.lines.map((ln, idx) => `<div class="vc-line" data-lidx="${idx}"><span class="vc-ln">${idx + 1}</span><span class="vc-code-txt">${ln.replace(' // BUG', '')}</span></div>`).join('')}
          <div id="vc-console" class="vc-console">✗ ${t.errLog}</div>
        </div>
        <div id="vc-patches" class="vc-patches" style="display:none; margin-top:10px;">
          <div class="kf-ctrl-label">Pilih Patch Perbaikan untuk Baris ${t.bugLine + 1}:</div>
          ${t.patches.map((p, pi) => `<button class="vc-patch-btn" data-pidx="${pi}">${p.code}</button>`).join('')}
        </div>`;

      stage.querySelectorAll('.vc-line').forEach(el => {
        el.addEventListener('click', () => {
          if (puzzleState.codeBugFound || isFixed) return;
          if (Number(el.dataset.lidx) === t.bugLine) {
            puzzleState.codeBugFound = true;
            el.classList.add('bug-found');
            document.getElementById('vc-status').textContent = 'PILIH HOTFIX';
            document.getElementById('vc-patches').style.display = 'flex';
            G.playTone(640, 0.07, 'triangle', 0.05);
            setPzFeedback('Bug ketemu! Sekarang pilih patch perbaikan di bawah.', 'ok');
          } else {
            puzzleState.mistakes++; updatePzHeader();
            G.playTone(210, 0.1, 'sawtooth', 0.04);
            setPzFeedback('Baris itu aman. Baca pesan error di console lalu klik baris penyebabnya!', 'err');
          }
        });
      });

      stage.querySelectorAll('.vc-patch-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          if (isFixed) return;
          const p = t.patches[Number(btn.dataset.pidx)];
          if (p.ok) {
            isFixed = true;
            const bugRow = stage.querySelector(`.vc-line[data-lidx="${t.bugLine}"]`);
            if (bugRow) {
              bugRow.classList.remove('bug-found');
              bugRow.classList.add('bug-fixed');
              bugRow.querySelector('.vc-code-txt').textContent = '  ' + p.code;
            }
            document.getElementById('vc-status').textContent = 'BUILD PASS';
            const con = document.getElementById('vc-console');
            con.className = 'vc-console ok';
            con.textContent = '✓ Build succeeded — 0 errors found.';
            document.getElementById('vc-patches').style.display = 'none';
            G.playTone(840, 0.09, 'triangle', 0.06);
            setPzFeedback('Hotfix berhasil! Build hijau tanpa error.', 'ok');
            advancePuzzleStep();
          } else {
            puzzleState.mistakes++; updatePzHeader();
            G.playTone(210, 0.1, 'sawtooth', 0.04);
            setPzFeedback('Patch itu masih gagal compile! Pilih perbaikan yang benar.', 'err');
          }
        });
      });

      setPzFeedback('Langkah 1: klik baris kode yang menyebabkan error di editor.');
    }

    function renderCurrentPuzzle() {
      updatePzHeader();
      if (!puzzleState.job) return;
      if (puzzleState.job.id === 'data') renderDataPuzzle();
      else if (puzzleState.job.id === 'banner') renderBannerPuzzle();
      else if (puzzleState.job.id === 'code') renderCodePuzzle();
    }

    const _wifiPayBtn = document.getElementById('btn-pay-wifi-inline');
    if (_wifiPayBtn) {
      _wifiPayBtn.addEventListener('click', () => {
        if (!G.sim.wifiOverdue) return;
        const payRes = (typeof G.pay === 'function')
          ? G.pay(V17_WIFI_BILL_COST, { allowed: ['qris', 'cash'], preferred: 'qris', label: 'Patungan Wi-Fi Kos', source: 'wifi' })
          : (G.sim.money >= V17_WIFI_BILL_COST ? ((G.sim.money -= V17_WIFI_BILL_COST), (G.sim.spentToday = (G.sim.spentToday || 0) + V17_WIFI_BILL_COST), { ok: true }) : { ok: false });
        if (!payRes.ok) {
          G.showToast(`Saldo kurang! Butuh ${G.formatRp(V17_WIFI_BILL_COST)}`);
          return;
        }
        G.sim.wifiOverdue = false;
        if (typeof G.logPhoneTx === 'function') G.logPhoneTx('Patungan Wi-Fi Kos', V17_WIFI_BILL_COST, 'out', { sender: 'Ibu Kos' });
        G.playTone(660, 0.08, 'triangle', 0.05);
        G.showToast('Wi-Fi kos lunas! Koneksi nyala lagi, gas kerja.');
        syncKosWorkRigBar();
        G.updateSimHUD();
      });
    }
    const _burnoutPill = document.getElementById('burnout-status-pill');
    if (_burnoutPill) {
      _burnoutPill.addEventListener('click', () => {
        G.showToast('Kepala lagi sumpek gara-gara ngurung di kamar. Keluar kos dulu biar plong!');
      });
    }
    document.querySelectorAll('[data-job]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const j = jobs[btn.dataset.job];
        if (!j) return;
        if (G.sim.wifiOverdue) { G.showToast('Wi-Fi kos lagi diputus! Lunasin Rp 60rb dulu di atas.'); return; }
        if (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew()) {
          const luckyId = G.v17GetNightFreelanceJob();
          if (luckyId !== j.id) {
            G.showToast('Klien lagi pada tidur jam segini. Cek lagi besok pagi atau tunggu hoki lembur dadakan.');
            return;
          }
        }
        if ((G.sim.jobsToday || 0) >= V17_MAX_JOBS_PER_DAY) { G.showToast('Antrean klien hari ini penuh (3/3). Cari tambahan di jalanan atau lanjut besok.'); return; }
        if (j.minDone && (G.sim.freelanceDone || 0) < j.minDone) { G.showToast(`Klien belum percaya! Beresin ${j.minDone - (G.sim.freelanceDone || 0)} job kecil dulu buat buka Fix Bug.`); return; }
        if (G.sim.kwh < j.kwh) { G.showToast('Token listrik nggak cukup buat nyalain PC! Isi token PLN dulu.'); return; }
        if (G.sim.energy < j.energy) { G.showToast('Energi kurang! Tidur atau minum kopi dulu.'); return; }
        if (G.sim.hunger < 12) { G.showToast('Perut kosong banget, makan dulu biar bisa mikir.'); return; }
        G.sim.activeJob = j;
        puzzleState.job = j;
        puzzleState.step = 0;
        puzzleState.totalSteps = (j.id === 'banner') ? 2 : 3;
        puzzleState.mistakes = 0;
        document.getElementById('work-list').style.display = 'none';
        document.getElementById('work-minigame').style.display = 'flex';
        G.playTone(540, 0.06, 'triangle', 0.04);
        renderCurrentPuzzle();
      });
    });

    const cancelPzBtn = document.getElementById('btn-pz-cancel');
    if (cancelPzBtn) {
      cancelPzBtn.addEventListener('click', () => {
        G.sim.activeJob = null;
        puzzleState.job = null;
        document.getElementById('work-list').style.display = 'flex';
        document.getElementById('work-minigame').style.display = 'none';
        G.playTone(340, 0.06, 'triangle', 0.03);
      });
    }

    // KosWork Studio Sidebar Category Filter
    document.querySelectorAll('[data-kw-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.kwFilter;
        document.querySelectorAll('[data-kw-filter]').forEach((b) => b.classList.toggle('active', b === btn));
        let kwShown = 0;
        document.querySelectorAll('[data-kw-cat]').forEach((card) => {
          const vis = (f === 'all' || card.dataset.kwCat === f);
          card.style.display = vis ? 'flex' : 'none';
          if (vis) kwShown++;
        });
        const kwCountEl = document.getElementById('kw-sb-count');
        if (kwCountEl) kwCountEl.textContent = `${kwShown} proyek ditampilkan`;
        G.playTone(500, 0.04, 'triangle', 0.03);
      });
    });

    // KosOS 11 Pro Native Window Maximize/Restore Toggle
    const maxPcBtn = document.getElementById('btn-max-pc-app');
    if (maxPcBtn) {
      maxPcBtn.addEventListener('click', () => {
        const shell = document.getElementById('win11-shell');
        if (shell) shell.classList.toggle('win-maximized');
        G.playTone(540, 0.04, 'triangle', 0.03);
      });
    }

    // KosWork Studio Sort Selector
    const kwSortEl = document.getElementById('kw-sort-select');
    if (kwSortEl) {
      const kwOrder = {
        default: { data: 0, banner: 1, code: 2 },
        pay:     { code: 0, banner: 1, data: 2 },
        energy:  { data: 0, banner: 1, code: 2 },
        fast:    { data: 0, banner: 1, code: 2 }
      };
      kwSortEl.addEventListener('change', () => {
        const wl = document.getElementById('work-list');
        if (!wl) return;
        const map = kwOrder[kwSortEl.value] || kwOrder.default;
        const cards = Array.from(wl.querySelectorAll('.kw-job-card'));
        cards.sort((a, b) => (map[a.dataset.kwCat] !== undefined ? map[a.dataset.kwCat] : 9) - (map[b.dataset.kwCat] !== undefined ? map[b.dataset.kwCat] : 9));
        cards.forEach((c) => wl.appendChild(c));
        G.playTone(510, 0.04, 'triangle', 0.025);
      });
    }

    function advanceWorkTap() { /* Legacy keyboard hook retained safely */ }

    // Interactive 3D Fridge Zoom-In Inspection + Luxury 2-Node Camera-Aligned Studio Turntable Showcase
    const inspectShowcaseRoot = new THREE.Group(); G.inspectShowcaseRoot = inspectShowcaseRoot;
    inspectShowcaseRoot.visible = false;
    G.scene.add(inspectShowcaseRoot);

    const inspectScrimMat = new THREE.MeshBasicMaterial({
      color: 0x04070d,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const inspectScrimMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.5), inspectScrimMat);
    inspectScrimMesh.renderOrder = 900;
    inspectShowcaseRoot.add(inspectScrimMesh);

    // 2-Node Turntable Rig: inspectStageRig aligns with camera & pitches cleanly toward viewer (zero sideways roll);
    // inspectItemHolder spins purely around its own local Y vertical axis.
    const inspectStageRig = new THREE.Group();
    inspectShowcaseRoot.add(inspectStageRig);

    const inspectItemHolder = new THREE.Group();
    inspectStageRig.add(inspectItemHolder);

    // Subtle luxury frosted studio pedestal glow & soft contact shadow disc beneath floating item
    function createStudioPedestalTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      const rad = g.createRadialGradient(128, 128, 6, 128, 128, 122);
      rad.addColorStop(0.0, 'rgba(6, 10, 18, 0.42)');
      rad.addColorStop(0.32, 'rgba(125, 211, 252, 0.14)');
      rad.addColorStop(0.60, 'rgba(186, 230, 253, 0.07)');
      rad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
      g.fillStyle = rad;
      g.fillRect(0, 0, 256, 256);
      // Hairline concentric luxury turntable ring
      g.strokeStyle = 'rgba(186, 230, 253, 0.24)';
      g.lineWidth = 1.5;
      g.beginPath(); g.arc(128, 128, 86, 0, Math.PI * 2); g.stroke();
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    const inspectPedestalMat = new THREE.MeshBasicMaterial({
      map: createStudioPedestalTex(),
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const inspectPedestalMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), inspectPedestalMat);
    inspectPedestalMesh.rotation.x = -Math.PI / 2;
    inspectPedestalMesh.position.y = -0.085;
    inspectStageRig.add(inspectPedestalMesh);

    // 3-Point Commercial Studio Lighting Rig (Warm Soft Key + Crisp Cool Rim Backlight + Subtle Under-Bounce Fill)
    const inspectKeyLight = new THREE.PointLight(0xfff4e6, 0.0, 2.4, 1.5);
    const inspectRimLight = new THREE.PointLight(0x7dd3fc, 0.0, 2.2, 1.4);
    const inspectFillLight = new THREE.PointLight(0xcbd5e1, 0.0, 2.2, 1.6);
    inspectShowcaseRoot.add(inspectKeyLight, inspectRimLight, inspectFillLight);

    const fridgeInspect = {
      active: false,
      hoveredItem: null,
      dockHover: false,
      focusedItem: null,
      returning: false,
      consuming: false,
      focusProgress: 0,
      consumeProgress: 0,
      startWorldPos: new THREE.Vector3(),
      rotY: 0,
      rotX: 0.18,
      baseRotX: 0.18,
      targetScale: 0.9,
      isRotating: false,
      prevDragX: 0,
      prevDragY: 0,
      idleTime: 0,
      camPos: new THREE.Vector3(1.16, 1.37, 6.06),
      camLook: new THREE.Vector3(2.38, 1.32, 6.16),
      targetPos: new THREE.Vector3(1.16, 1.37, 6.06),
      targetLook: new THREE.Vector3(2.38, 1.32, 6.16),
      parallaxX: 0,
      parallaxY: 0,
      popTimers: { water: 0, susu: 0, telur: 0, snack: 0 }
    }; G.fridgeInspect = fridgeInspect;

    const FRIDGE_ITEM_META = {
      water: {
        category: 'Minuman Dingin',
        title: 'Air Dingin',
        getStock: () => 'GRATIS · ∞',
        isEmpty: () => false,
        stats: ['+10% Energi', '+5% Mood', 'Gratis'],
        desc: 'Segar langsung dari botol dingin tanpa mengurangi saldo.',
        cta: 'Klik untuk periksa',
        useLabel: 'Minum',
        baseRotX: 0.14,
        startRotY: -0.35,
        scale: 0.96,
        pedestalY: -0.118,
        pedestalSize: 0.22
      },
      susu: {
        category: 'Minuman & Bahan Kafe',
        title: 'Susu UHT Dingin',
        getStock: () => G.sim.susu > 0 ? `×${G.sim.susu}` : 'HABIS',
        isEmpty: () => G.sim.susu <= 0,
        stats: ['+14% Energi', '+10% Lapar', '+6% Mood'],
        desc: 'Bisa diminum langsung, atau simpan di kulkas agar seduhan kopi otomatis jadi Kopi Susu Gula Aren.',
        cta: 'Klik untuk periksa',
        useLabel: 'Minum Susu',
        baseRotX: 0.15,
        startRotY: 1.18,
        scale: 0.98,
        pedestalY: -0.114,
        pedestalSize: 0.24
      },
      telur: {
        category: 'Bahan Masak',
        title: 'Telur Ayam Segar',
        getStock: () => G.sim.telur > 0 ? `×${G.sim.telur}` : 'HABIS',
        isEmpty: () => G.sim.telur <= 0,
        stats: ['+52% Lapar (Mi Spesial)', '+8% Mood'],
        desc: 'Otomatis dipakai saat memasak Mi di kompor induksi untuk menghasilkan Mi Spesial Telur.',
        cta: 'Klik untuk periksa',
        useLabel: 'Masak Mi Spesial',
        baseRotX: 0.34,
        startRotY: 0.62,
        scale: 0.76,
        pedestalY: -0.056,
        pedestalSize: 0.34
      },
      snack: {
        category: 'Midnight Snack',
        title: 'Camilan Dingin',
        getStock: () => G.sim.snack > 0 ? `×${G.sim.snack}` : 'HABIS',
        isEmpty: () => G.sim.snack <= 0,
        stats: ['+22% Lapar', '+8% Mood'],
        desc: 'Bento dessert & puding karamel dingin — praktis langsung disantap tanpa menyalakan kompor.',
        cta: 'Klik untuk periksa',
        useLabel: 'Makan',
        baseRotX: 0.30,
        startRotY: 0.92,
        scale: 0.72,
        pedestalY: -0.064,
        pedestalSize: 0.36
      }
    }; G.FRIDGE_ITEM_META = FRIDGE_ITEM_META;

    function syncFridgeUI() {
      const f = Math.round(THREE.MathUtils.clamp(G.sim.fridgeFreshness, 0, 100));
      const bar = document.getElementById('bar-fridge-fresh');
      const txt = document.getElementById('txt-fridge-fresh');
      const st = document.getElementById('fridge-power-status');
      const dot = document.getElementById('fridge-pulse-dot');
      if (bar) bar.style.width = f + '%';
      if (txt) txt.textContent = f + '%';
      if (dot) dot.classList.toggle('offline', G.sim.kwh <= 0);
      if (st) {
        st.textContent = G.sim.kwh > 0 ? '4°C · PLN Aktif' : 'Listrik Mati';
        st.classList.toggle('offline', G.sim.kwh <= 0);
      }
      const qS = document.getElementById('qty-susu');
      const qT = document.getElementById('qty-telur');
      const qSn = document.getElementById('qty-snack');
      const qBk = document.getElementById('qty-bakso');
      if (qS) qS.textContent = G.sim.susu;
      if (qT) qT.textContent = G.sim.telur;
      if (qSn) qSn.textContent = G.sim.snack;
      if (qBk) qBk.textContent = typeof G.getFridgeItemQty === 'function' ? G.getFridgeItemQty('bakso') : (G.sim.baksoBungkus || 0);
      renderFridgeCatalogPanel();

      document.querySelectorAll('.fridge-item-chip').forEach((chip) => {
        const key = chip.dataset.fridgePick;
        const meta = FRIDGE_ITEM_META[key];
        if (meta) chip.classList.toggle('depleted', meta.isEmpty());
      });

      if (typeof G.fridgeMilkMeshes !== 'undefined') {
        G.fridgeMilkMeshes.forEach((m, i) => { m.visible = G.sim.susu > i; });
      }
      if (typeof G.fridgeMilkGroup !== 'undefined') {
        G.fridgeMilkGroup.visible = G.sim.susu > 0 && fridgeInspect.focusedItem !== 'susu';
      }
      if (typeof G.fridgeWaterGroup !== 'undefined') {
        G.fridgeWaterGroup.visible = fridgeInspect.focusedItem !== 'water';
      }
      if (typeof G.fridgeEggMeshes !== 'undefined') {
        const visibleEggs = Math.min(6, G.sim.telur * 2);
        G.fridgeEggMeshes.forEach((egg, i) => { egg.visible = i < visibleEggs; });
      }
      if (typeof G.fridgeEggGroup !== 'undefined') {
        G.fridgeEggGroup.visible = G.sim.telur > 0 && fridgeInspect.focusedItem !== 'telur';
      }
      if (typeof G.fridgeSnackGroup !== 'undefined') {
        G.fridgeSnackGroup.visible = G.sim.snack > 0 && fridgeInspect.focusedItem !== 'snack';
      }
    }

    const _fridgeShowcaseCache = {};
    const _fridgeBox = new THREE.Box3();
    const _fridgeCenter = new THREE.Vector3();

    function getCachedFridgeShowcaseClone(key) {
      if (_fridgeShowcaseCache[key]) return _fridgeShowcaseCache[key];
      const origGrp = G.fridgeItemGroups[key];
      if (!origGrp) return null;
      const sourceObj = (key === 'susu' && G.fridgeMilkMeshes[0])
        ? G.fridgeMilkMeshes[0]
        : (key === 'water' && G.fridgeWaterMeshes[0])
          ? G.fridgeWaterMeshes[0]
          : origGrp;
      const clone = sourceObj.clone(true);
      clone.position.set(0, 0, 0);
      clone.rotation.set(0, 0, 0);
      clone.scale.set(1, 1, 1);
      const toRemove = [];
      clone.traverse((ch) => {
        if (ch.isMesh && ch.material) {
          if (ch.material.opacity === 0.0 || ch.geometry instanceof THREE.RingGeometry) {
            toRemove.push(ch);
          }
        }
      });
      toRemove.forEach((m) => { if (m.parent) m.parent.remove(m); });
      _fridgeBox.setFromObject(clone);
      _fridgeBox.getCenter(_fridgeCenter);
      clone.position.sub(_fridgeCenter);
      _fridgeShowcaseCache[key] = clone;
      return clone;
    }

    function clearShowcaseMesh() {
      while (inspectItemHolder.children.length > 0) {
        inspectItemHolder.remove(inspectItemHolder.children[0]);
      }
    }

    function focusFridgeItem(key) {
      if (!key || !FRIDGE_ITEM_META[key]) return;
      const meta = FRIDGE_ITEM_META[key];
      if (meta.isEmpty()) {
        G.playTone(230, 0.08, 'triangle', 0.05);
        G.showToast(`Stok ${meta.title} habis! Tekan Restok di pojok kanan atas`);
        return;
      }
      const origGrp = G.fridgeItemGroups[key];
      if (!origGrp) return;

      // Capture exact world origin of shelf item so it flies smoothly out of the fridge
      origGrp.getWorldPosition(fridgeInspect.startWorldPos);

      // Reuse pre-cached centered 3D hero clone (zero clone/Box3 hitch on click!)
      clearShowcaseMesh();
      const clone = getCachedFridgeShowcaseClone(key);
      if (clone) inspectItemHolder.add(clone);

      fridgeInspect.focusedItem = key;
      fridgeInspect.returning = false;
      fridgeInspect.consuming = false;
      fridgeInspect.focusProgress = 0;
      fridgeInspect.consumeProgress = 0;
      fridgeInspect.rotY = meta.startRotY !== undefined ? meta.startRotY : -0.35;
      fridgeInspect.rotX = meta.baseRotX;
      fridgeInspect.baseRotX = meta.baseRotX;
      fridgeInspect.targetScale = meta.scale;
      const pSize = meta.pedestalSize || 0.28;
      inspectPedestalMesh.scale.set(pSize / 0.28, pSize / 0.28, 1);
      inspectPedestalMesh.position.y = meta.pedestalY !== undefined ? meta.pedestalY : -0.085;
      fridgeInspect.idleTime = 0;
      fridgeInspect.hoveredItem = null;
      fridgeInspect.dockHover = false;

      // Hide original item on the shelf while holding/inspecting it in front of camera
      origGrp.visible = false;
      inspectShowcaseRoot.visible = true;

      // Populate minimalist floating inspection card
      document.getElementById('fi-category').textContent = meta.category;
      document.getElementById('fi-stock').textContent = meta.getStock();
      document.getElementById('fi-title').textContent = meta.title;
      document.getElementById('fi-note').textContent = meta.desc;
      document.getElementById('btn-fi-use-label').textContent = meta.useLabel;
      const statsEl = document.getElementById('fi-stats');
      statsEl.innerHTML = meta.stats.map((s) => `<span class="fi-stat-tag">${s}</span>`).join('');

      document.getElementById('fridge-hud').classList.add('item-focused');
      document.getElementById('fridge-inspect-ui').classList.add('open');
      document.getElementById('fridge-tooltip').classList.remove('show');
      G.playTone(520, 0.09, 'sine', 0.05);
    }

    function putBackFridgeItem() {
      if (!fridgeInspect.focusedItem || fridgeInspect.returning || fridgeInspect.consuming) return;
      fridgeInspect.returning = true;
      fridgeInspect.isRotating = false;
      document.getElementById('fridge-inspect-ui').classList.remove('open');
      G.playTone(360, 0.08, 'sine', 0.045);
    }

    function finishItemFocus(restoreShelf) {
      const prevKey = fridgeInspect.focusedItem;
      fridgeInspect.focusedItem = null;
      fridgeInspect.returning = false;
      fridgeInspect.consuming = false;
      fridgeInspect.focusProgress = 0;
      fridgeInspect.consumeProgress = 0;
      fridgeInspect.isRotating = false;
      inspectShowcaseRoot.visible = false;
      inspectScrimMat.opacity = 0;
      inspectPedestalMat.opacity = 0;
      inspectKeyLight.intensity = 0;
      inspectRimLight.intensity = 0;
      inspectFillLight.intensity = 0;
      clearShowcaseMesh();
      document.getElementById('fridge-hud').classList.remove('item-focused');
      document.getElementById('fridge-inspect-ui').classList.remove('open');
      if (restoreShelf && prevKey && G.fridgeItemGroups[prevKey]) {
        G.fridgeItemGroups[prevKey].visible = true;
      }
      syncFridgeUI();
    }

    function confirmUseFocusedItem() {
      const key = fridgeInspect.focusedItem;
      if (!key || fridgeInspect.returning || fridgeInspect.consuming) return;

      if (key === 'water') {
        G.sim.energy = Math.min(100, G.sim.energy + 10);
        G.sim.mood = Math.min(100, G.sim.mood + 5);
        G.playTone(640, 0.11, 'sine', 0.055);
        G.updateSimHUD();
        G.showToast('Segar! Minum Air Dingin dari kulkas (+10% Energi, +5% Mood)');
      } else if (key === 'susu') {
        if (G.sim.fridgeFreshness <= 0) { G.showToast('Susu di kulkas basi karena listrik mati!'); return; }
        G.sim.susu = Math.max(0, G.sim.susu - 1);
        G.sim.energy = Math.min(100, G.sim.energy + 14);
        G.sim.hunger = Math.min(100, G.sim.hunger + 10);
        G.sim.mood = Math.min(100, G.sim.mood + 6);
        G.playTone(580, 0.12, 'sine', 0.055);
        G.updateSimHUD();
        G.showToast('Mantap! Minum Susu UHT Dingin (+14% Energi, +10% Lapar, +6% Mood)');
      } else if (key === 'snack') {
        if (G.sim.fridgeFreshness <= 0) { G.showToast('Camilan di kulkas basi karena listrik mati!'); return; }
        G.sim.snack = Math.max(0, G.sim.snack - 1);
        G.sim.hunger = Math.min(100, G.sim.hunger + 22);
        G.sim.mood = Math.min(100, G.sim.mood + 8);
        G.playTone(540, 0.12, 'triangle', 0.06);
        G.updateSimHUD();
        G.showToast('Ngemil Camilan Dingin! +22% Lapar, +8% Mood');
      } else if (key === 'telur') {
        if (G.sim.fridgeFreshness <= 0) { G.showToast('Telur di kulkas basi karena listrik mati!'); return; }
        if (G.sim.mie > 0 && G.state.stoveOn) {
          finishItemFocus(true);
          closeFridgeModal();
          G.useMie();
          return;
        } else if (!G.state.stoveOn) {
          G.playTone(340, 0.09, 'sine', 0.05);
          G.showToast('Nyalakan kompor induksi dulu lalu tekan [1] untuk masak Mi Spesial Telur');
          putBackFridgeItem();
          return;
        } else {
          G.playTone(260, 0.09, 'triangle', 0.05);
          G.showToast('Stok Mi Cup habis! Beli Mi Cup di HP dulu');
          putBackFridgeItem();
          return;
        }
      }

      fridgeInspect.consuming = true;
      fridgeInspect.consumeProgress = 0;
      document.getElementById('fridge-inspect-ui').classList.remove('open');
    }

    function updateFridgeInspectionVisuals(dt) {
      // 1. Animate Floating 3D Item Pop-Out Showcase (when an item is clicked)
      if (fridgeInspect.focusedItem) {
        const camForward = new THREE.Vector3();
        G.camera.getWorldDirection(camForward);
        const camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(G.camera.quaternion);
        const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(G.camera.quaternion);

        // Place dark vignette scrim at 0.70m in front of camera (cleanly behind floating item & pedestal, in front of shelves)
        inspectScrimMesh.position.copy(G.camera.position).addScaledVector(camForward, 0.70);
        inspectScrimMesh.quaternion.copy(G.camera.quaternion);

        // 3-Point Commercial Studio Lighting Rig relative to camera view space:
        // 1. Warm-neutral key softbox (front-top-left)
        inspectKeyLight.position.copy(G.camera.position)
          .addScaledVector(camForward, 0.24)
          .addScaledVector(camUp, 0.26)
          .addScaledVector(camRight, -0.22);
        // 2. Crisp cool ice rim backlight (behind-top-right) to carve out luxury edge highlight
        inspectRimLight.position.copy(G.camera.position)
          .addScaledVector(camForward, 0.66)
          .addScaledVector(camUp, 0.24)
          .addScaledVector(camRight, 0.24);
        // 3. Soft silver-blue under-bounce fill (front-bottom-right) to lift harsh shadows
        inspectFillLight.position.copy(G.camera.position)
          .addScaledVector(camForward, 0.34)
          .addScaledVector(camUp, -0.22)
          .addScaledVector(camRight, 0.20);

        if (fridgeInspect.consuming) {
          fridgeInspect.consumeProgress = Math.min(1, fridgeInspect.consumeProgress + dt * 3.6);
          const cp = fridgeInspect.consumeProgress;
          const ease = 1 - Math.pow(1 - cp, 3);
          const targetAnchor = G.camera.position.clone()
            .addScaledVector(camForward, 0.50 - ease * 0.12)
            .addScaledVector(camUp, 0.068 + ease * 0.075);
          inspectStageRig.position.copy(targetAnchor);
          inspectStageRig.quaternion.copy(G.camera.quaternion);
          inspectStageRig.rotateX(fridgeInspect.baseRotX);
          const sc = fridgeInspect.targetScale * Math.max(0.01, 1 - ease * 0.85);
          inspectStageRig.scale.set(sc, sc, sc);
          inspectItemHolder.rotation.y += dt * 4.5;
          inspectScrimMat.opacity = 0.62 * (1 - ease);
          inspectPedestalMat.opacity = 0.85 * (1 - ease);
          inspectKeyLight.intensity = 1.15 * (1 - ease);
          inspectRimLight.intensity = 1.55 * (1 - ease);
          inspectFillLight.intensity = 0.42 * (1 - ease);
          if (cp >= 1) finishItemFocus(false);
          return;
        }

        if (fridgeInspect.returning) {
          fridgeInspect.focusProgress = Math.max(0, fridgeInspect.focusProgress - dt * 4.2);
        } else {
          fridgeInspect.focusProgress = Math.min(1, fridgeInspect.focusProgress + dt * 4.5);
        }

        const p = fridgeInspect.focusProgress;
        const ease = 1 - Math.pow(1 - p, 3); // smooth cubic ease-out

        // Floating gallery showcase anchor: 0.50m in front of camera, slightly above center for balanced framing above card
        const floatAnchor = G.camera.position.clone()
          .addScaledVector(camForward, 0.50)
          .addScaledVector(camUp, 0.068);

        fridgeInspect.idleTime += dt;
        const bobOffset = Math.sin(fridgeInspect.idleTime * 1.9) * 0.0045 * ease;
        if (!fridgeInspect.returning) {
          fridgeInspect.rotY += dt * 0.70; // smooth automatic 360° luxury turntable showcase
        }

        inspectStageRig.position.lerpVectors(fridgeInspect.startWorldPos, floatAnchor, ease);
        inspectStageRig.position.addScaledVector(camUp, bobOffset);

        // Align stage rig cleanly to camera plane, then pitch gently toward viewer around camera-right (+X) -> ZERO sideways roll!
        inspectStageRig.quaternion.copy(G.camera.quaternion);
        inspectStageRig.rotateX(fridgeInspect.baseRotX * ease);

        const sc = THREE.MathUtils.lerp(1.0, fridgeInspect.targetScale, ease);
        inspectStageRig.scale.set(sc, sc, sc);

        // Pure vertical-axis turntable spin on child holder (level horizon, rock-steady rotation)
        inspectItemHolder.rotation.set(0, fridgeInspect.rotY, 0);

        inspectScrimMat.opacity = 0.62 * ease;
        inspectPedestalMat.opacity = 0.88 * ease;
        inspectKeyLight.intensity = 1.15 * ease;
        inspectRimLight.intensity = 1.55 * ease;
        inspectFillLight.intensity = 0.42 * ease;

        if (fridgeInspect.returning && p <= 0) {
          finishItemFocus(true);
        }
        return;
      }

      // 2. Normal Open-Fridge Shelf Hover Highlights & Spatial Tooltip
      const keys = ['water', 'susu', 'telur', 'snack'];
      keys.forEach((key) => {
        const grp = G.fridgeItemGroups[key];
        const ringMat = G.fridgeHighlightRings[key];
        if (!grp) return;
        const isHov = fridgeInspect.hoveredItem === key && grp.visible;
        const targetY = G.fridgeItemBaseY[key] + (isHov ? 0.018 : 0);
        const targetScale = isHov ? 1.075 : 1.0;
        const lerpF = Math.min(1, dt * 12);
        grp.position.y += (targetY - grp.position.y) * lerpF;
        const s = grp.scale.x + (targetScale - grp.scale.x) * lerpF;
        grp.scale.set(s, s, s);
        if (ringMat) {
          ringMat.opacity += ((isHov ? 0.85 : 0.0) - ringMat.opacity) * lerpF;
        }
      });

      document.querySelectorAll('.fridge-item-chip').forEach((chip) => {
        chip.classList.toggle('hovered', chip.dataset.fridgePick === fridgeInspect.hoveredItem);
      });

      const tip = document.getElementById('fridge-tooltip');
      const hovKey = fridgeInspect.hoveredItem;
      if (hovKey && FRIDGE_ITEM_META[hovKey]) {
        const meta = FRIDGE_ITEM_META[hovKey];
        const grp = G.fridgeItemGroups[hovKey];
        document.getElementById('ft-title').textContent = meta.title;
        const stEl = document.getElementById('ft-stock');
        stEl.textContent = meta.getStock();
        stEl.classList.toggle('empty', meta.isEmpty());
        document.getElementById('ft-desc').textContent = meta.desc;
        document.getElementById('ft-cta').textContent = meta.isEmpty() ? 'Stok habis — tekan Restok' : meta.cta;

        const worldPos = new THREE.Vector3();
        if (grp) {
          grp.getWorldPosition(worldPos);
          worldPos.y += 0.14;
          worldPos.project(G.camera);
          const sx = THREE.MathUtils.clamp((worldPos.x * 0.5 + 0.5) * window.innerWidth, 130, window.innerWidth - 130);
          const sy = THREE.MathUtils.clamp((-worldPos.y * 0.5 + 0.5) * window.innerHeight, 125, window.innerHeight - 135);
          tip.style.left = sx + 'px';
          tip.style.top = sy + 'px';
        }
        tip.classList.add('show');
      } else {
        tip.classList.remove('show');
      }
    }

    let _fridgeFilterMode = 'all'; // 'all' | 'owned'
    function ensureFridgeCatalogStyles() {
      if (document.getElementById('kos-fridge-catalog-styles')) return;
      const st = document.createElement('style');
      st.id = 'kos-fridge-catalog-styles';
      st.textContent = `
        #fridge-catalog-panel {
          position: fixed;
          right: max(18px, env(safe-area-inset-right, 18px));
          top: 72px;
          bottom: 92px;
          width: min(332px, 42vw);
          display: flex;
          flex-direction: column;
          background: linear-gradient(165deg, rgba(16, 22, 32, 0.78) 0%, rgba(11, 15, 22, 0.84) 100%);
          backdrop-filter: blur(22px) saturate(145%);
          -webkit-backdrop-filter: blur(22px) saturate(145%);
          border: 1px solid rgba(255, 255, 255, 0.22);
          border-radius: 22px;
          box-shadow: 0 22px 54px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.22);
          color: #f8fafc;
          overflow: hidden;
          z-index: 25;
          pointer-events: auto;
          font-family: var(--ig-font, 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif);
        }
        #fridge-hud.item-focused #fridge-catalog-panel { opacity: 0; pointer-events: none; }
        .fc-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 11px 12px 9px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.10);
        }
        .fc-title { font-size: 12px; font-weight: 800; letter-spacing: .01em; color: #fff; }
        .fc-pills { display: inline-flex; gap: 3px; padding: 2px; border-radius: 999px; background: rgba(255,255,255,0.08); }
        .fc-pill {
          border: none; background: transparent; color: rgba(255,255,255,0.68);
          font-size: 10px; font-weight: 700; padding: 4px 9px; border-radius: 999px; cursor: pointer;
        }
        .fc-pill.active { background: rgba(255,255,255,0.92); color: #0f172a; }
        .fc-list {
          flex: 1; overflow-y: auto; padding: 8px 10px 10px;
          display: flex; flex-direction: column; gap: 6px;
        }
        .fc-list::-webkit-scrollbar { width: 5px; }
        .fc-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.22); border-radius: 999px; }
        .fc-row {
          display: flex; align-items: center; gap: 9px;
          padding: 7px 8px; border-radius: 14px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.10);
        }
        .fc-row.empty { opacity: 0.44; }
        .fc-ico {
          width: 40px; height: 40px; border-radius: 11px; flex-shrink: 0;
          background: rgba(255,255,255,0.10); display: inline-flex; align-items: center; justify-content: center;
          position: relative;
        }
        .fc-ico img { width: 34px; height: 34px; object-fit: contain; filter: drop-shadow(0 2px 5px rgba(0,0,0,0.35)); }
        .fc-qty {
          position: absolute; right: -4px; bottom: -4px; min-width: 17px; height: 17px; padding: 0 4px;
          border-radius: 999px; background: #10b981; color: #fff; font-size: 9px; font-weight: 800;
          display: inline-flex; align-items: center; justify-content: center;
          border: 1.5px solid rgba(15,23,42,0.9);
        }
        .fc-row.empty .fc-qty { background: rgba(100,116,139,0.8); }
        .fc-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
        .fc-name { font-size: 11px; font-weight: 800; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .fc-chips { display: flex; flex-wrap: wrap; gap: 3px; }
        .fc-chip {
          font-size: 8.5px; font-weight: 800; padding: 1.5px 5px; border-radius: 999px;
          background: rgba(255,255,255,0.12); color: #e2e8f0;
        }
        .fc-chip.hunger { background: rgba(251,191,36,0.22); color: #fde68a; }
        .fc-chip.energy { background: rgba(56,189,248,0.22); color: #bae6fd; }
        .fc-chip.mood   { background: rgba(52,211,153,0.22); color: #a7f3d0; }
        .fc-chip.neg    { background: rgba(248,113,113,0.22); color: #fecaca; }
        .fc-acts { display: flex; flex-direction: column; gap: 3px; flex-shrink: 0; }
        .fc-btn {
          border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.12);
          color: #fff; font-size: 9.5px; font-weight: 800; padding: 4px 8px; border-radius: 999px;
          cursor: pointer; white-space: nowrap;
        }
        .fc-btn.use { background: rgba(167,243,208,0.92); border-color: transparent; color: #064e3b; }
        .fc-btn:disabled { opacity: 0.35; cursor: not-allowed; }
      `;
      document.head.appendChild(st);
    }

    function ensureFridgeCatalogPanel() {
      const hud = document.getElementById('fridge-hud');
      if (!hud) return null;
      ensureFridgeCatalogStyles();
      let panel = document.getElementById('fridge-catalog-panel');
      if (panel) return panel;
      panel = document.createElement('aside');
      panel.id = 'fridge-catalog-panel';
      panel.innerHTML = `
        <div class="fc-head">
          <span class="fc-title">Daftar Item</span>
          <div class="fc-pills">
            <button type="button" class="fc-pill active" data-fc-filter="all">Semua</button>
            <button type="button" class="fc-pill" data-fc-filter="owned">Ada Stok</button>
          </div>
        </div>
        <div class="fc-list" id="fc-list"></div>
      `;
      panel.addEventListener('click', (e) => {
        const fBtn = e.target.closest('[data-fc-filter]');
        if (fBtn) {
          e.stopPropagation();
          _fridgeFilterMode = fBtn.dataset.fcFilter;
          panel.querySelectorAll('[data-fc-filter]').forEach((b) => b.classList.toggle('active', b === fBtn));
          renderFridgeCatalogPanel();
          return;
        }
        const useBtn = e.target.closest('[data-fc-use]');
        if (useBtn && !useBtn.disabled) {
          e.stopPropagation();
          if (typeof G.consumeFromFridge === 'function') G.consumeFromFridge(useBtn.dataset.fcUse);
          renderFridgeCatalogPanel();
          return;
        }
        const bagBtn = e.target.closest('[data-fc-bag]');
        if (bagBtn && !bagBtn.disabled) {
          e.stopPropagation();
          if (typeof G.takeFridgeToBag === 'function') G.takeFridgeToBag(bagBtn.dataset.fcBag);
          renderFridgeCatalogPanel();
        }
      });
      hud.appendChild(panel);
      return panel;
    }

    function renderFridgeCatalogPanel() {
      const panel = ensureFridgeCatalogPanel();
      if (!panel) return;
      const listEl = panel.querySelector('#fc-list');
      if (!listEl || !G.CARRY_ITEMS || !G.backpackAPI) return;
      const items = Object.values(G.CARRY_ITEMS).map((def) => {
        const isInf = def.id === 'air';
        const qty = isInf ? 999 : (typeof G.getFridgeItemQty === 'function' ? G.getFridgeItemQty(def.id) : 0);
        return { def, qty, isInf };
      }).filter((x) => {
        if (x.def.cooked && x.qty <= 0) return false;
        return _fridgeFilterMode === 'owned' ? (x.isInf || x.qty > 0) : true;
      });

      // Put in-stock items on top, keep catalog order within each group
      items.sort((a, b) => ((b.isInf || b.qty > 0) ? 1 : 0) - ((a.isInf || a.qty > 0) ? 1 : 0));

      const sig = _fridgeFilterMode + '|' + items.map((x) => `${x.def.id}:${x.qty}`).join(',');
      if (listEl.dataset.fcSig === sig) return;
      listEl.dataset.fcSig = sig;

      listEl.innerHTML = items.map(({ def, qty, isInf }) => {
        const hasStock = isInf || qty > 0;
        const chips = def.raw
          ? '<span class="fc-chip mood">Mentah</span>'
          : G.backpackAPI.buildEffectChips(def.effect, null)
            .map((c) => `<span class="fc-chip ${c.cls}">${c.text}</span>`).join('');
        const sprite = G.backpackAPI.getItemSprite(def.id);
        return `
          <div class="fc-row${hasStock ? '' : ' empty'}">
            <div class="fc-ico">
              <img src="${sprite}" alt="${def.name}" loading="lazy" />
              <span class="fc-qty">${isInf ? '∞' : qty}</span>
            </div>
            <div class="fc-meta">
              <div class="fc-name">${def.name}</div>
              <div class="fc-chips">${chips}</div>
            </div>
            <div class="fc-acts">
              <button type="button" class="fc-btn use" data-fc-use="${def.id}"${hasStock ? '' : ' disabled'}>${def.raw ? 'Masak' : 'Pakai'}</button>
              ${!isInf ? `<button type="button" class="fc-btn" data-fc-bag="${def.id}"${hasStock ? '' : ' disabled'}>→ Tas</button>` : ''}
            </div>
          </div>`;
      }).join('') || '<div style="text-align:center;font-size:11px;opacity:.6;padding:18px 8px;">Belum ada stok di kulkas</div>';
    }

    function openFridgeModal() {
      if (G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active) return;
      fridgeInspect.camPos.copy(G.camera.position);
      fridgeInspect.camLook.copy(G.orbit.target);
      fridgeInspect.parallaxX = 0;
      fridgeInspect.parallaxY = 0;
      fridgeInspect.hoveredItem = null;
      fridgeInspect.dockHover = false;
      fridgeInspect.active = true;
      G.state.fridgeOpen = true;
      G.sim.paused = true;
      if (G.charCtrl.root) G.charCtrl.root.visible = false;
      syncFridgeUI();
      document.body.classList.add('fridge-inspecting');
      document.getElementById('fridge-hud').classList.add('open');
      if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('room.door_open', { vol: 0.72, rate: 1.12 });
      else G.playTone(480, 0.08, 'sine', 0.05);
    }

    function closeFridgeModal() {
      if (!fridgeInspect.active && !G.state.fridgeOpen) return;
      if (fridgeInspect.focusedItem) finishItemFocus(true);
      fridgeInspect.active = false;
      fridgeInspect.hoveredItem = null;
      fridgeInspect.dockHover = false;
      G.state.fridgeOpen = false;
      G.sim.paused = false;
      if (G.charCtrl.root) G.charCtrl.root.visible = true;
      G.renderer.domElement.style.cursor = 'default';
      document.body.classList.remove('fridge-inspecting');
      document.getElementById('fridge-hud').classList.remove('open');
      document.getElementById('fridge-tooltip').classList.remove('show');
      if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('room.door_close', { vol: 0.72, rate: 1.15 });
      else G.playTone(320, 0.07, 'sine', 0.04);
    }

    document.getElementById('btn-close-fridge').addEventListener('click', closeFridgeModal);
    document.getElementById('btn-fridge-shop').addEventListener('click', () => {
      closeFridgeModal();
      G.openGtaPhone('kosmart');
    });
    document.getElementById('btn-fi-use').addEventListener('click', confirmUseFocusedItem);
    document.getElementById('btn-fi-putback').addEventListener('click', putBackFridgeItem);

    document.querySelectorAll('.fridge-item-chip').forEach((chip) => {
      chip.addEventListener('mouseenter', () => {
        if (fridgeInspect.focusedItem) return;
        fridgeInspect.dockHover = true;
        fridgeInspect.hoveredItem = chip.dataset.fridgePick;
      });
      chip.addEventListener('mouseleave', () => {
        fridgeInspect.dockHover = false;
        fridgeInspect.hoveredItem = null;
      });
      chip.addEventListener('click', () => {
        focusFridgeItem(chip.dataset.fridgePick);
      });
    });
}
