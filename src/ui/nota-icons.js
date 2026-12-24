// =========================================================================
    // v16.22 TAHAP 1: CUSTOM HAND-PAINTED NOTA WARUNG HUD & KRESEK ICONS
    // =========================================================================
    window.NOTA_CUSTOM_ICONS = {"kresek": "./game-assets/images/img_37dfbf243f2136.webp", "mi_cup": "./game-assets/images/img_d4562220f21d9f.webp", "kopi": "./game-assets/images/img_38dfc9c92edbcf.webp", "hp": "./game-assets/images/img_93b84628780bf9.webp", "energi": "./game-assets/images/img_32acf78b94029c.webp", "lapar": "./game-assets/images/img_eaa9df2d57cdf8.webp", "mood": "./game-assets/images/img_23bccc417df188.webp", "bersih": "./game-assets/images/img_8f60a5e5ccaf0d.webp", "kwh": "./game-assets/images/img_fc3cf037a40999.webp", "app_kosmart": "./game-assets/images/img_742c190be83069.webp", "app_kosjek": "./game-assets/images/img_94a36ffeac0612.webp", "app_kospay": "./game-assets/images/img_98ecaaaf3b004b.webp", "app_whatup": "./game-assets/images/img_93dad90d7bd4ef.webp", "app_snapkos": "./game-assets/images/img_acd316bae095fc.webp", "app_galeri": "./game-assets/images/img_e7138c3a4fe9ab.webp", "app_kondisi": "./game-assets/images/img_163ce6de0f6667.webp", "app_smartkos": "./game-assets/images/img_c5bd5ad3b55321.webp", "app_kosfeed": "./game-assets/images/img_84ad95e458c878.webp", "app_kamar": "./game-assets/images/img_7782a2e60775e3.webp", "app_setelan": "./game-assets/images/img_9dc961f57a137a.webp", "fridge_water": "./game-assets/images/img_ccae8c51c0f44b.webp", "fridge_susu": "./game-assets/images/img_f0b201ee179b4d.webp", "fridge_telur": "./game-assets/images/img_7db97c63d1a054.webp", "fridge_snack": "./game-assets/images/img_e8a2abb7f6cf4e.webp", "pc_work": "./game-assets/images/img_b02a2030dac9e9.webp", "pc_shop": "./game-assets/images/img_cea070e64aaea3.webp", "pc_sys": "./game-assets/images/img_2d8e35b75ced65.webp", "pc_fun": "./game-assets/images/img_75b1cb7cb3385f.webp", "pc_exit": "./game-assets/images/img_94df5c7c820646.webp", "job_data": "./game-assets/images/img_850c72f10b9238.webp", "job_banner": "./game-assets/images/img_cf385674320a94.webp", "job_code": "./game-assets/images/img_a3aca9d261e916.webp", "sk_lamps": "./game-assets/images/img_3b8f1fe56d6cc0.webp", "sk_ac": "./game-assets/images/img_8091969d981c75.webp", "sk_curtain": "./game-assets/images/img_c9f9002790da40.webp", "sk_kdoor": "./game-assets/images/img_54dc28c3095c9a.webp", "sk_stove": "./game-assets/images/img_fbf03d2a0e90e2.webp", "diff_easy": "./game-assets/images/img_9955e837b0d350.webp", "diff_normal": "./game-assets/images/img_81b479220d2a90.webp", "diff_hardcore": "./game-assets/images/img_18d6c79674d50c.webp"};
    
    window.NOTA_CUSTOM_BANNERS = {"kulkas": "./game-assets/images/img_85e88ddf868be5.webp", "dapur": "./game-assets/images/img_2ee0954efe9797.webp", "upgrade": "./game-assets/images/img_80cdebc2021dc3.webp"};
    const _kosArt = (window.KosState && window.KosState.KOS_ART) ? window.KosState.KOS_ART : null;
    if (_kosArt && _kosArt.icons && window.NOTA_PRODUCT_SPRITES) {
      ['warteg','mie','kopi','susu','telur','snack','token'].forEach(function(k) {
        if (window.NOTA_PRODUCT_SPRITES[k]) _kosArt.icons[k] = window.NOTA_PRODUCT_SPRITES[k];
      });
    }
    if (_kosArt && _kosArt.banners) {
      _kosArt.banners.kulkas = window.NOTA_CUSTOM_BANNERS.kulkas;
      _kosArt.banners.susu = window.NOTA_CUSTOM_BANNERS.kulkas;
      _kosArt.banners.dapur = window.NOTA_CUSTOM_BANNERS.dapur;
      _kosArt.banners.kopi = window.NOTA_CUSTOM_BANNERS.dapur;
      _kosArt.banners.upgrade = window.NOTA_CUSTOM_BANNERS.upgrade;
      _kosArt.banners.hardware = window.NOTA_CUSTOM_BANNERS.upgrade;
      _kosArt.banners.furniture = window.NOTA_CUSTOM_BANNERS.upgrade;
      _kosArt.banners.decor = window.NOTA_CUSTOM_BANNERS.upgrade;
    }
    (function applyNotaCustomIcons() {
      const hydrate = () => {
        const map = window.NOTA_CUSTOM_ICONS || {};
        const els = document.querySelectorAll('[data-nota-icon]');
        for (let i = 0; i < els.length; i++) {
          const key = els[i].getAttribute('data-nota-icon');
          if (map[key]) els[i].src = map[key];
        }
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', hydrate);
      } else {
        hydrate();
      }
    })();


  // =========================================================================
  // v16.31: FASE 1 — BUKU TARGET HIDUP BANG UDIN (5 JENJANG PROGRESSION)
  // =========================================================================
  (function initBukuTargetSystem() {
    const STORAGE_KEY = 'anak_kos_buku_target_v1';
    const HW_IDS = ['ram_16gb', 'ssd_512gb', 'cpu_midrange', 'gpu_entry', 'kb_mech', 'mouse_ergo'];
    const DECOR_EQ_IDS = ['ergo_chair', 'tanaman_hias', 'poster_dinding', 'lampu_dekoratif', 'karpet_premium', 'sprei_premium', 'led_rgb', 'rak_buku_dinding', 'diffuser_meja'];

    let saved = { claimed: {}, notified: {} };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          saved.claimed = parsed.claimed || {};
          saved.notified = parsed.notified || {};
        }
      }
    } catch (e) {}

    function persist() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch (e) {}
    }

    function getSnapshot() {
      const G = window.KosState || {};
      const s = G.sim || {};
      const kj = G.kosjekState || {};
      const vs = G.vehicleState || {};
      const eq = s.equipment || {};
      const dec = s.decor || {};

      const pantryTotal = (s.mie || 0) + (s.kopi || 0) + (s.susu || 0) + (s.telur || 0) + (s.snack || 0);
      const kosjekDone = kj.completedCount || 0;
      const tuneUps = (G.vehicleMods && typeof G.vehicleMods.getMaxUpgradeCountAcrossGarage === 'function')
        ? G.vehicleMods.getMaxUpgradeCountAcrossGarage()
        : (vs.tuneUps ? Object.values(vs.tuneUps).filter(Boolean).length : 0);
      const ownedHw = HW_IDS.filter(id => eq[id] && eq[id].owned).length;
      const installedHw = HW_IDS.filter(id => eq[id] && eq[id].installed).length;
      const installedDecor = DECOR_EQ_IDS.filter(id => eq[id] && eq[id].installed).length
        + Object.values(dec).filter(d => d && d.placed).length;

      return {
        day: s.day || 1,
        money: Math.floor(s.money || 0),
        pantryTotal,
        kosjekDone,
        tuneUps,
        ownedHw,
        installedHw,
        installedDecor,
        freelanceDone: s.freelanceDone || 0
      };
    }

    function fmtRpShort(n) {
      if (n >= 1000000) return 'Rp ' + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1) + 'jt';
      if (n >= 1000) return 'Rp ' + Math.round(n / 1000) + 'rb';
      return 'Rp ' + n;
    }

    const TIERS = [
      {
        id: 't1', code: 'J1', name: 'Jenjang 1 · Anak Kos Bertahan',
        rankTitle: 'Anak Kos Bertahan', reward: 50000,
        tasks: [
          { id: 't1_day', label: 'Lewati Hari ke-3 dengan selamat', check: (st) => st.day >= 3, prog: (st) => `Hari ${Math.min(st.day, 3)}/3` },
          { id: 't1_pantry', label: 'Isi stok dapur & kulkas minimal 8 item', check: (st) => st.pantryTotal >= 8, prog: (st) => `${Math.min(st.pantryTotal, 8)}/8 item` },
          { id: 't1_money', label: 'Kumpulkan saldo Rp 250.000', check: (st) => st.money >= 250000, prog: (st) => `${fmtRpShort(Math.min(st.money, 250000))} / 250rb` }
        ]
      },
      {
        id: 't2', code: 'J2', name: 'Jenjang 2 · Pejuang Jalanan',
        rankTitle: 'Pejuang Jalanan', reward: 120000,
        tasks: [
          { id: 't2_kj', label: 'Selesaikan 5 order KosJek', check: (st) => st.kosjekDone >= 5, prog: (st) => `${Math.min(st.kosjekDone, 5)}/5 order` },
          { id: 't2_tune', label: 'Pasang minimal 1 Tune-Up BeAT Drag di Bengkel', check: (st) => st.tuneUps >= 1, prog: (st) => `${Math.min(st.tuneUps, 1)}/1 part` },
          { id: 't2_money', label: 'Kumpulkan saldo Rp 500.000', check: (st) => st.money >= 500000, prog: (st) => `${fmtRpShort(Math.min(st.money, 500000))} / 500rb` }
        ]
      },
      {
        id: 't3', code: 'J3', name: 'Jenjang 3 · Pekerja Tangguh',
        rankTitle: 'Pekerja Tangguh', reward: 200000,
        tasks: [
          { id: 't3_fl', label: 'Selesaikan 3 proyek Freelance di PC', check: (st) => st.freelanceDone >= 3, prog: (st) => `${Math.min(st.freelanceDone, 3)}/3 proyek` },
          { id: 't3_kj', label: 'Selesaikan 10 order KosJek', check: (st) => st.kosjekDone >= 10, prog: (st) => `${Math.min(st.kosjekDone, 10)}/10 order` },
          { id: 't3_day', label: 'Bertahan sampai Hari ke-7 (Minggu Pertama)', check: (st) => st.day >= 7, prog: (st) => `Hari ${Math.min(st.day, 7)}/7` }
        ]
      },
      {
        id: 't4', code: 'J4', name: 'Jenjang 4 · Bos Freelance & Jalanan',
        rankTitle: 'Bos Freelance', reward: 350000,
        tasks: [
          { id: 't4_fl', label: 'Selesaikan 8 proyek Freelance di PC', check: (st) => st.freelanceDone >= 8, prog: (st) => `${Math.min(st.freelanceDone, 8)}/8 proyek` },
          { id: 't4_kj', label: 'Selesaikan 15 order KosJek total', check: (st) => st.kosjekDone >= 15, prog: (st) => `${Math.min(st.kosjekDone, 15)}/15 order` },
          { id: 't4_money', label: 'Capai tabungan Rp 1.500.000', check: (st) => st.money >= 1500000, prog: (st) => `${fmtRpShort(Math.min(st.money, 1500000))} / 1.5jt` }
        ]
      },
      {
        id: 't5', code: 'J5', name: 'Jenjang 5 · Juragan Kos Melati',
        rankTitle: 'Juragan Kos Melati', reward: 500000,
        tasks: [
          { id: 't5_fl', label: 'Selesaikan 15 proyek Freelance di PC', check: (st) => st.freelanceDone >= 15, prog: (st) => `${Math.min(st.freelanceDone, 15)}/15 proyek` },
          { id: 't5_tune', label: 'Tune-up penuh 4 part BeAT Drag', check: (st) => st.tuneUps >= 4, prog: (st) => `${Math.min(st.tuneUps, 4)}/4 part` },
          { id: 't5_money', label: 'Capai tabungan Rp 3.000.000', check: (st) => st.money >= 3000000, prog: (st) => `${fmtRpShort(Math.min(st.money, 3000000))} / 3jt` }
        ]
      }
    ];

    function evaluate(emitToasts) {
      const st = getSnapshot();
      let totalTasks = 0, doneTasks = 0;
      let currentRank = 'Anak Kos Baru';
      let activeTier = TIERS[0];
      let hasClaimable = false;

      const evaluated = TIERS.map((tier) => {
        let tierDone = 0;
        const tasks = tier.tasks.map((t) => {
          totalTasks++;
          const ok = !!t.check(st);
          if (ok) {
            doneTasks++;
            tierDone++;
            if (emitToasts && !saved.notified[t.id]) {
              saved.notified[t.id] = true;
              persist();
              const G = window.KosState || {};
              if (typeof G.showToast === 'function') {
                G.showToast(`Target Tercapai: "${t.label}"! Cek Buku Target [T]`);
              }
              if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.confirm_bright', { vol: 0.8 });
              else if (typeof G.playTone === 'function') G.playTone(660, 0.08, 'triangle', 0.05);
            }
          }
          return { id: t.id, label: t.label, ok, prog: t.prog(st) };
        });
        const allDone = tierDone === tier.tasks.length;
        const claimed = !!saved.claimed[tier.id];
        if (claimed) currentRank = tier.rankTitle;
        if (allDone && !claimed) hasClaimable = true;
        return { tier, tasks, tierDone, allDone, claimed };
      });

      const firstUnclaimed = evaluated.find(e => !e.claimed);
      if (firstUnclaimed) activeTier = firstUnclaimed;
      else activeTier = evaluated[evaluated.length - 1];

      return { evaluated, totalTasks, doneTasks, currentRank, activeTier, hasClaimable };
    }

    function claimTier(tierId) {
      const res = evaluate(false);
      const entry = res.evaluated.find(e => e.tier.id === tierId);
      if (!entry || !entry.allDone || entry.claimed) return;
      saved.claimed[tierId] = true;
      persist();
      const G = window.KosState || {};
      if (typeof G.earn === 'function') {
        G.earn(entry.tier.reward, { to: 'bank', label: `Target · ${entry.tier.rankTitle}`, source: 'buku_target' });
      } else if (G.sim) {
        G.sim.money = (G.sim.money || 0) + entry.tier.reward;
        G.sim.earnedToday = (G.sim.earnedToday || 0) + entry.tier.reward;
      }
      if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
      if (G.sfx && typeof G.sfx.play === 'function') {
        G.sfx.play('alert.achievement', { vol: 0.95 });
      } else if (typeof G.playTone === 'function') {
        G.playTone(523, 0.08, 'triangle', 0.07);
        setTimeout(() => G.playTone(659, 0.08, 'triangle', 0.07), 85);
        setTimeout(() => G.playTone(784, 0.14, 'triangle', 0.08), 170);
      }
      if (typeof G.showToast === 'function') {
        G.showToast(`Stempel TUNTAS! Gelar "${entry.tier.rankTitle}" + ${fmtRpShort(entry.tier.reward)} masuk saldo!`);
      }
      render();
    }

    function render() {
      const res = evaluate(false);
      const pill = document.getElementById('buku-target-pill');
      const lvEl = document.getElementById('bt-pill-lv');
      const subEl = document.getElementById('bt-pill-sub');
      const rankEl = document.getElementById('bt-rank-title');
      const fillEl = document.getElementById('bt-overall-fill');
      const txtEl = document.getElementById('bt-overall-txt');
      const listEl = document.getElementById('bt-tier-list');
      const headingEl = document.querySelector('#buku-target-modal .bt-heading');
      const _hero = (window.KosState && typeof window.KosState.getSelectedHeroName === 'function')
        ? window.KosState.getSelectedHeroName()
        : (window.KosHeroName || 'Bang Udin');
      if (headingEl) headingEl.textContent = `Perjalanan ${_hero} (5 Jenjang)`;

      if (pill) pill.classList.toggle('has-claim', res.hasClaimable);
      if (lvEl) lvEl.textContent = res.activeTier.tier.code;
      if (subEl) {
        subEl.textContent = res.hasClaimable
          ? 'Hadiah siap diklaim!'
          : `${res.activeTier.tierDone}/${res.activeTier.tasks.length} · ${res.currentRank}`;
      }
      if (rankEl) rankEl.textContent = res.currentRank;
      if (fillEl) fillEl.style.width = Math.round((res.doneTasks / Math.max(1, res.totalTasks)) * 100) + '%';
      if (txtEl) txtEl.textContent = `${res.doneTasks} / ${res.totalTasks} Target`;

      if (listEl) {
        listEl.innerHTML = res.evaluated.map((e) => {
          const isCur = e.tier.id === res.activeTier.tier.id && !e.claimed;
          const cls = `bt-tier${isCur ? ' is-current' : ''}${e.claimed ? ' is-claimed' : ''}`;
          const rightHead = e.claimed
            ? `<span class="bt-stamp">TUNTAS</span>`
            : `<span class="bt-tier-reward">+${fmtRpShort(e.tier.reward)}</span>`;
          const tasksHtml = e.tasks.map(t => `
            <div class="bt-task${t.ok ? ' done' : ''}">
              <span class="bt-task-left">
                <span class="bt-check">${t.ok ? '✓' : ''}</span>
                <span class="bt-task-label">${t.label}</span>
              </span>
              <span class="bt-task-prog">${t.prog}</span>
            </div>
          `).join('');
          const claimBtn = (e.allDone && !e.claimed)
            ? `<button type="button" class="bt-claim-btn" data-bt-claim="${e.tier.id}">STEMPEL TUNTAS · KLAIM +${fmtRpShort(e.tier.reward)}</button>`
            : '';
          return `
            <div class="${cls}">
              <div class="bt-tier-head">
                <span class="bt-tier-name">${e.tier.name}</span>
                ${rightHead}
              </div>
              <div class="bt-tasks">${tasksHtml}</div>
              ${claimBtn}
            </div>
          `;
        }).join('') + `
          <div class="bt-tier">
            <div class="bt-tier-head">
              <span class="bt-tier-name">Update Mendatang · Road to Juragan Kos</span>
              <span class="bt-tier-reward">SEGERA</span>
            </div>
            <div class="bt-tasks">
              <div class="bt-task">
                <span class="bt-task-left">
                  <span class="bt-check"></span>
                  <span class="bt-task-label">Beli Kos Melati 04 &amp; sewain kamar ke penyewa (Tunai / KPR Bank)</span>
                </span>
                <span class="bt-task-prog">Segera</span>
              </div>
              <div class="bt-task">
                <span class="bt-task-left">
                  <span class="bt-check"></span>
                  <span class="bt-task-label">Zona 6: Kawasan Elite &amp; Kos Mewah Cabang 2</span>
                </span>
                <span class="bt-task-prog">Segera</span>
              </div>
            </div>
          </div>
        `;

        listEl.querySelectorAll('[data-bt-claim]').forEach((btn) => {
          btn.addEventListener('click', () => claimTier(btn.getAttribute('data-bt-claim')));
        });
      }
    }

    function openModal() {
      const m = document.getElementById('buku-target-modal');
      if (!m) return;
      render();
      m.classList.add('open');
      const G = window.KosState || {};
      if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.book_open', { vol: 0.9 });
    }
    function closeModal() {
      const m = document.getElementById('buku-target-modal');
      if (m && m.classList.contains('open')) {
        m.classList.remove('open');
        const G = window.KosState || {};
        if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.book_close', { vol: 0.85 });
      }
    }
    function toggleModal() {
      const m = document.getElementById('buku-target-modal');
      if (!m) return;
      if (m.classList.contains('open')) closeModal();
      else openModal();
    }

    const pill = document.getElementById('buku-target-pill');
    const closeBtn = document.getElementById('bt-close-btn');
    const modal = document.getElementById('buku-target-modal');
    if (pill) pill.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (ev) => {
        if (ev.target === modal) closeModal();
      });
    }

    window.closeBukuTargetModal = closeModal;

    window.addEventListener('keydown', (ev) => {
      if (ev.repeat) return;
      const tag = (ev.target && ev.target.tagName) ? ev.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || (ev.target && ev.target.isContentEditable)) return;
      const G = window.KosState || {};
      if (ev.key === 'Escape' && modal && modal.classList.contains('open')) {
        const qris = document.getElementById('qris-pay-backdrop');
        if (qris && qris.classList.contains('open')) return;
        const bag = document.getElementById('kos-bag-backdrop');
        if (bag && bag.classList.contains('open')) return;
        if (G.phoneState && G.phoneState.open) return;
        ev.preventDefault();
        ev.stopImmediatePropagation();
        closeModal();
        return;
      }
      if ((ev.key === 't' || ev.key === 'T') && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        const brawlOpen = !!(G.streetCombat && G.streetCombat.state && G.streetCombat.state.active);
        const pcOpen = document.getElementById('modal-pc')?.classList.contains('open');
        const liveBlocked = !!document.querySelector('#qris-pay-backdrop.open, #kos-bag-backdrop.open, #angkot-mg-root.open, #z5-drag-layer.open')
          || !!(G.nyopetState && G.nyopetState.open);
        if (!brawlOpen && !pcOpen && !liveBlocked) {
          ev.preventDefault();
          toggleModal();
        }
      }
    });

    // Lightweight 1.5s live sync for pill + toast notifications (paused when tab hidden or on menu)
    setInterval(() => {
      if (document.hidden || document.body.classList.contains('kos-menu-open')) return;
      const res = evaluate(true);
      const pillEl = document.getElementById('buku-target-pill');
      const lvEl = document.getElementById('bt-pill-lv');
      const subEl = document.getElementById('bt-pill-sub');
      if (pillEl) pillEl.classList.toggle('has-claim', res.hasClaimable);
      if (lvEl) lvEl.textContent = res.activeTier.tier.code;
      if (subEl) {
        subEl.textContent = res.hasClaimable
          ? 'Hadiah siap diklaim!'
          : `${res.activeTier.tierDone}/${res.activeTier.tasks.length} · ${res.currentRank}`;
      }
      if (modal && modal.classList.contains('open')) render();
    }, 1200);

    function resetAll() {
      saved = { claimed: {}, notified: {} };
      persist();
      closeModal();
      render();
    }

    setTimeout(render, 600);
    window.BukuTargetSystem = { open: openModal, close: closeModal, toggle: toggleModal, render, refresh: render, resetAll, evaluate, tiers: TIERS };
  })();
