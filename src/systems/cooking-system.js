// ============================================================================
// Module: src/systems/cooking-system.js
// Sistem Masak Kompor Induksi Kamar Kos 3D (inZOI Dark Frosted Glass)
// Mengolah bahan mentah dari Pasar Melati / Kopdes / Warung (Tas + Kulkas)
// menjadi makanan matang: Makan langsung atau bungkus jadi Bekal.
// ============================================================================

export const COOKING_RECIPES = Object.freeze([
  {
    id: 'tumis_kangkung',
    name: 'Tumis Kangkung',
    resultId: 'bekal_kangkung',
    img: './game-assets/images/bag_mb_sayur.webp',
    ingredients: [['pasar_sayur', 1], ['pasar_bumbu', 1]],
    kwh: 0.2, mins: 15, energyCost: 4,
    effect: { hunger: 36, mood: 10, energy: 10 }
  },
  {
    id: 'tahu_tempe_goreng',
    name: 'Tahu Tempe Goreng',
    resultId: 'bekal_tahu_tempe',
    img: './game-assets/images/bag_gorengan.webp',
    ingredients: [['pasar_tahu_tempe', 1], ['minyak', 1]],
    kwh: 0.25, mins: 18, energyCost: 5,
    effect: { hunger: 46, mood: 12, energy: 12 }
  },
  {
    id: 'ayam_bumbu',
    name: 'Ayam Goreng Bumbu',
    resultId: 'bekal_ayam_bumbu',
    img: './game-assets/images/bag_mb_ayam.webp',
    ingredients: [['pasar_ayam', 1], ['pasar_bumbu', 1], ['minyak', 1]],
    kwh: 0.35, mins: 25, energyCost: 6,
    effect: { hunger: 68, mood: 18, energy: 18 }
  },
  {
    id: 'nasi_telur',
    name: 'Nasi Telur Orak-Arik',
    resultId: 'bekal_nasi_telur',
    img: './game-assets/images/img_eaa9df2d57cdf8.webp',
    ingredients: [['beras', 1], ['telur', 1], ['minyak', 1]],
    kwh: 0.25, mins: 20, energyCost: 5,
    effect: { hunger: 54, mood: 14, energy: 16 }
  },
  {
    id: 'ayam_kangkung_komplit',
    name: 'Paket Ayam Kangkung',
    resultId: 'bekal_ayam_kangkung',
    img: './game-assets/images/bag_mbg_box.webp',
    ingredients: [['pasar_ayam', 1], ['pasar_sayur', 1], ['beras', 1], ['pasar_bumbu', 1]],
    kwh: 0.4, mins: 30, energyCost: 8,
    effect: { hunger: 85, mood: 24, energy: 24 }
  },
  {
    id: 'mi_spesial_telur',
    name: 'Mi Spesial Telur',
    resultId: 'bekal_mi_telur',
    img: './game-assets/images/bag_mie.webp',
    ingredients: [['mie', 1], ['telur', 1]],
    kwh: 0.15, mins: 12, energyCost: 3,
    effect: { hunger: 56, mood: 10, energy: 10 }
  }
]);

export function initCookingSystem(G) {
  const ui = {
    open: false,
    focusItemId: null,
    cooking: null, // { recipe, mode: 'eat' | 'pack', pct: 0 }
    timer: null
  };

  function injectStyles() {
    if (document.getElementById('kos-cook-styles')) return;
    const style = document.createElement('style');
    style.id = 'kos-cook-styles';
    style.textContent = `
      #kos-cook-backdrop {
        position: fixed; inset: 0; z-index: 945;
        display: none; align-items: center; justify-content: center;
        background: var(--ig-backdrop, rgba(12, 16, 22, 0.36));
        backdrop-filter: blur(5px);
        -webkit-backdrop-filter: blur(5px);
        font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
        color: #f8fafc;
        user-select: none;
      }
      #kos-cook-backdrop.open { display: flex; }
      .kc-card {
        width: min(760px, 94vw);
        max-height: min(560px, 90dvh);
        display: flex; flex-direction: column;
        border-radius: var(--ig-r-panel, 22px); overflow: hidden;
        background: var(--ig-surface-panel, rgba(20, 24, 32, 0.72));
        backdrop-filter: var(--ig-blur-panel, blur(18px) saturate(135%));
        -webkit-backdrop-filter: var(--ig-blur-panel, blur(18px) saturate(135%));
        border: 1px solid var(--ig-bd-panel, rgba(255,255,255,0.32));
        box-shadow: var(--ig-shadow-panel, 0 24px 60px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.32));
      }
      .kc-head {
        display: flex; align-items: center; justify-content: space-between;
        gap: 10px; padding: 12px 16px;
        border-bottom: 1px solid rgba(255,255,255,0.12);
      }
      .kc-title-wrap { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
      .kc-title { font-size: 14.5px; font-weight: 800; letter-spacing: 0.35px; }
      .kc-pill {
        font-size: 10.5px; font-weight: 800; padding: 3px 9px; border-radius: 999px;
        background: rgba(52,211,153,0.2); border: 1px solid rgba(52,211,153,0.48); color: #a7f3d0;
      }
      .kc-pill.off { background: rgba(148,163,184,0.18); border-color: rgba(148,163,184,0.38); color: #cbd5e1; }
      .kc-pill.kwh { background: rgba(251,191,36,0.18); border-color: rgba(251,191,36,0.48); color: #fde68a; }
      .kc-head-acts { display: flex; align-items: center; gap: 8px; }
      .kc-power-btn {
        padding: 5px 11px; border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.22);
        background: rgba(255,255,255,0.10); color: #fff;
        font-size: 11px; font-weight: 700; cursor: pointer; outline: none !important;
      }
      .kc-power-btn:hover { background: rgba(239,68,68,0.45); }
      .kc-close {
        width: 30px; height: 30px; border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.26);
        background: rgba(255,255,255,0.1); color: #fff;
        font-size: 14px; font-weight: 800; cursor: pointer; outline: none !important;
      }
      .kc-close:hover { background: rgba(239,68,68,0.68); }
      .kc-body {
        padding: 14px 16px 16px; overflow-y: auto;
        display: flex; flex-direction: column; gap: 10px;
      }
      .kc-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 10px;
      }
      .kc-rec {
        display: flex; flex-direction: column; gap: 7px;
        padding: 11px; border-radius: 14px;
        background: rgba(255,255,255,0.06);
        border: 1px solid rgba(255,255,255,0.14);
        transition: border-color 0.14s ease;
      }
      .kc-rec.focus { border-color: rgba(251,191,36,0.78); background: rgba(251,191,36,0.08); }
      .kc-rec.ready { border-color: rgba(52,211,153,0.42); }
      .kc-rec-top { display: flex; gap: 10px; align-items: center; }
      .kc-img {
        width: 48px; height: 48px; border-radius: 11px; object-fit: contain;
        background: rgba(255,255,255,0.07); padding: 4px; flex-shrink: 0;
      }
      .kc-name { font-size: 12.5px; font-weight: 800; line-height: 1.2; }
      .kc-sub { font-size: 10px; color: rgba(255,255,255,0.68); margin-top: 2px; }
      .kc-chips { display: flex; flex-wrap: wrap; gap: 4px; }
      .kc-chip {
        font-size: 9.5px; font-weight: 700; padding: 2px 6px; border-radius: 6px;
        background: rgba(255,255,255,0.08); color: #e2e8f0;
      }
      .kc-chip.ok { background: rgba(52,211,153,0.2); color: #a7f3d0; }
      .kc-chip.miss { background: rgba(248,113,113,0.18); color: #fca5a5; }
      .kc-chip.stat { background: rgba(56,189,248,0.18); color: #bae6fd; }
      .kc-acts { display: flex; gap: 6px; margin-top: 2px; }
      .kc-btn {
        flex: 1; padding: 6px 10px; border-radius: 999px;
        border: 1px solid rgba(167,243,208,0.55);
        background: rgba(167,243,208,0.24);
        color: #ecfdf5; font-size: 11px; font-weight: 800; cursor: pointer; outline: none !important;
        box-shadow: inset 0 1px 0 rgba(255,255,255,0.24);
      }
      .kc-btn.pack {
        background: rgba(196,181,253,0.24);
        border-color: rgba(196,181,253,0.55);
        color: #f5f3ff;
      }
      .kc-btn:disabled { opacity: 0.36; cursor: not-allowed; filter: grayscale(0.4); }
      .kc-prog-box {
        padding: 28px 18px; text-align: center;
        display: flex; flex-direction: column; align-items: center; gap: 10px;
      }
      .kc-prog-bar {
        width: min(360px, 80vw); height: 10px; border-radius: 999px;
        background: rgba(255,255,255,0.14); overflow: hidden;
      }
      .kc-prog-fill {
        height: 100%; border-radius: 999px;
        background: linear-gradient(90deg, #fbbf24, #34d399);
        transition: width 0.08s linear;
      }
      .kc-note { font-size: 11px; color: rgba(255,255,255,0.68); }
    `;
    document.head.appendChild(style);
  }

  function clearTimer() {
    if (ui.timer) { clearInterval(ui.timer); ui.timer = null; }
  }

  function qtyOf(id) {
    return typeof G.getOwnedIngredientQty === 'function' ? G.getOwnedIngredientQty(id) : 0;
  }

  function itemLabel(id) {
    return (G.CARRY_ITEMS && G.CARRY_ITEMS[id] && G.CARRY_ITEMS[id].name) || id;
  }

  function hasAllIngredients(recipe) {
    return recipe.ingredients.every(([id, q]) => qtyOf(id) >= q);
  }

  function ensureModal() {
    let el = document.getElementById('kos-cook-backdrop');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'kos-cook-backdrop';
    el.innerHTML = `
      <div class="kc-card" role="dialog" aria-modal="true">
        <div class="kc-head">
          <div class="kc-title-wrap">
            <span class="kc-title">KOMPOR INDUKSI</span>
            <span class="kc-pill" id="kc-stove-pill">NYALA</span>
            <span class="kc-pill kwh" id="kc-kwh-pill">0 kWh</span>
          </div>
          <div class="kc-head-acts">
            <button type="button" class="kc-power-btn" id="kc-power-btn">Matikan Kompor</button>
            <button type="button" class="kc-close" id="kc-close-btn" title="Tutup [Esc]">✕</button>
          </div>
        </div>
        <div class="kc-body" id="kc-body"></div>
      </div>
    `;
    el.addEventListener('click', (e) => { if (e.target === el) closeCookingModal(); });
    el.querySelector('#kc-close-btn').addEventListener('click', closeCookingModal);
    el.querySelector('#kc-power-btn').addEventListener('click', () => {
      if (ui.cooking) return;
      if (G.state && G.state.stoveOn && typeof G.toggleStove === 'function') {
        G.toggleStove(true);
      }
      closeCookingModal();
    });
    el.querySelector('#kc-body').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-kc-cook]');
      if (!btn || ui.cooking) return;
      const [id, mode] = btn.dataset.kcCook.split(':');
      const rec = COOKING_RECIPES.find((r) => r.id === id);
      if (rec) startCook(rec, mode);
    });
    document.body.appendChild(el);
    return el;
  }

  function finishCook(recipe, mode) {
    // Re-check stock & power safely
    if ((G.sim.kwh || 0) < recipe.kwh) {
      G.showToast('Listrik kWh habis');
      return false;
    }
    if (!hasAllIngredients(recipe)) {
      G.showToast('Bahan kurang');
      return false;
    }
    recipe.ingredients.forEach(([id, q]) => {
      if (typeof G.consumeIngredientAny === 'function') G.consumeIngredientAny(id, q);
    });
    G.sim.kwh = Math.max(0, (G.sim.kwh || 0) - recipe.kwh);
    G.sim.energy = Math.max(1, (G.sim.energy || 0) - recipe.energyCost);
    G.sim.minutes = (G.sim.minutes || 480) + recipe.mins;

    if (mode === 'eat') {
      const bH = Number(G.sim.hunger) || 0;
      const bE = Number(G.sim.energy) || 0;
      const bM = Number(G.sim.mood) || 0;
      G.sim.hunger = Math.min(100, bH + (recipe.effect.hunger || 0));
      G.sim.energy = Math.min(100, bE + (recipe.effect.energy || 0));
      G.sim.mood = Math.min(100, bM + (recipe.effect.mood || 0));
      G.showToast(`${recipe.name} · Lapar +${recipe.effect.hunger}%`);
    } else {
      let stored = 'Kulkas';
      if (typeof G.canCarryItem === 'function' && G.canCarryItem(recipe.resultId, 1)) {
        const res = G.addCarryItem(recipe.resultId, 1);
        stored = res.storedIn === 'trunk' ? 'Bagasi' : 'Tas';
      } else if (typeof G.addFridgeItemQty === 'function') {
        G.addFridgeItemQty(recipe.resultId, 1);
        stored = 'Kulkas';
      }
      G.showToast(`${recipe.name} → ${stored}`);
    }
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    if (G.sfx && typeof G.sfx.play === 'function') {
      G.sfx.stopLoop('cook_boil', 200);
      G.sfx.play('cooking.plate', { vol: 0.9 });
      G.sfx.play('ui.confirm_bright', { vol: 0.75 });
    } else if (typeof G.playTone === 'function') {
      G.playTone(660, 0.08, 'triangle', 0.06);
      setTimeout(() => G.playTone(880, 0.12, 'triangle', 0.06), 90);
    }
    return true;
  }

  function startCook(recipe, mode) {
    if ((G.sim.kwh || 0) < recipe.kwh) {
      if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.error');
      else G.playTone(230, 0.08, 'sine', 0.05);
      G.showToast('Listrik kWh habis');
      return;
    }
    if (!hasAllIngredients(recipe)) {
      if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.error');
      else G.playTone(230, 0.08, 'sine', 0.05);
      G.showToast('Bahan kurang');
      return;
    }
    if (mode === 'pack' && (G.sim.energy || 0) <= recipe.energyCost) {
      if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.error');
      else G.playTone(230, 0.08, 'sine', 0.05);
      G.showToast(`Energi kurang (butuh > ${recipe.energyCost}%)`);
      return;
    }
    if (G.state && !G.state.stoveOn) {
      G.state.stoveOn = true;
    }

    // Play full 3D kitchen cooking -> seated dining cutscene when choosing "Makan"
    const canCutscene = mode === 'eat'
      && typeof G.startKitchenCutscene === 'function'
      && G.charCtrl && G.charCtrl.root
      && !(G.pcCutscene && G.pcCutscene.active)
      && !(G.sleepCutscene && G.sleepCutscene.active)
      && !(G.kitchenCutscene && G.kitchenCutscene.active);
    if (canCutscene) {
      recipe.ingredients.forEach(([id, q]) => {
        if (typeof G.consumeIngredientAny === 'function') G.consumeIngredientAny(id, q);
      });
      G.sim.kwh = Math.max(0, (G.sim.kwh || 0) - recipe.kwh);
      G.sim.energy = Math.max(1, (G.sim.energy || 0) - recipe.energyCost);
      G.sim.minutes = (G.sim.minutes || 480) + recipe.mins;
      if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
      closeCookingModal();
      G.startKitchenCutscene('mie', false, { customRecipe: recipe });
      return;
    }

    ui.cooking = { recipe, mode, pct: 0 };
    if (G.sfx && typeof G.sfx.play === 'function') {
      G.sfx.play('cooking.chop', { vol: 0.9 });
      G.sfx.startLoop('cook_boil', 'cooking.water_boiling', { vol: 0.95, fadeMs: 180, isStillWanted: () => !!(ui.cooking && ui.open) });
    } else if (typeof G.playTone === 'function') G.playTone(520, 0.07, 'triangle', 0.05);
    clearTimer();
    ui.timer = setInterval(() => {
      if (!ui.cooking || !ui.open) {
        if (G.sfx && typeof G.sfx.stopLoop === 'function') G.sfx.stopLoop('cook_boil', 150);
        clearTimer();
        return;
      }
      ui.cooking.pct = Math.min(100, ui.cooking.pct + 8);
      const fill = document.getElementById('kc-prog-fill');
      if (fill) fill.style.width = `${ui.cooking.pct}%`;
      if (ui.cooking.pct >= 100) {
        clearTimer();
        const done = ui.cooking;
        ui.cooking = null;
        finishCook(done.recipe, done.mode);
        render();
      }
    }, 80);
    render();
  }

  function render() {
    if (!ui.open) return;
    const bodyEl = document.getElementById('kc-body');
    const stPill = document.getElementById('kc-stove-pill');
    const kwhPill = document.getElementById('kc-kwh-pill');
    const pwrBtn = document.getElementById('kc-power-btn');
    if (!bodyEl) return;

    const stoveOn = !!(G.state && G.state.stoveOn);
    if (stPill) { stPill.textContent = stoveOn ? 'NYALA' : 'MATI'; stPill.className = 'kc-pill' + (stoveOn ? '' : ' off'); }
    if (kwhPill) kwhPill.textContent = `${(Number(G.sim.kwh) || 0).toFixed(1)} kWh`;
    if (pwrBtn) pwrBtn.style.display = stoveOn ? '' : 'none';

    if (ui.cooking) {
      bodyEl.innerHTML = `
        <div class="kc-prog-box">
          <img class="kc-img" src="${ui.cooking.recipe.img}" alt="" style="width:68px;height:68px;" />
          <div style="font-size:14.5px;font-weight:800;">Memasak ${ui.cooking.recipe.name}...</div>
          <div class="kc-prog-bar"><div class="kc-prog-fill" id="kc-prog-fill" style="width:${ui.cooking.pct}%"></div></div>
          <div class="kc-note">${ui.cooking.mode === 'eat' ? 'Langsung disajikan di meja' : 'Dibungkus jadi bekal'}</div>
        </div>`;
      return;
    }

    const sorted = [...COOKING_RECIPES].sort((a, b) => {
      const af = ui.focusItemId && a.ingredients.some(([id]) => id === ui.focusItemId) ? 1 : 0;
      const bf = ui.focusItemId && b.ingredients.some(([id]) => id === ui.focusItemId) ? 1 : 0;
      if (af !== bf) return bf - af;
      return (hasAllIngredients(b) ? 1 : 0) - (hasAllIngredients(a) ? 1 : 0);
    });

    bodyEl.innerHTML = `
      <div class="kc-note">Bahan diambil otomatis dari <strong>Tas + Kulkas</strong>. Hemat jauh dibanding jajan luar!</div>
      <div class="kc-grid">
        ${sorted.map((rec) => {
          const ready = hasAllIngredients(rec) && (G.sim.kwh || 0) >= rec.kwh;
          const isFocus = !!(ui.focusItemId && rec.ingredients.some(([id]) => id === ui.focusItemId));
          const ingChips = rec.ingredients.map(([id, q]) => {
            const have = qtyOf(id);
            return `<span class="kc-chip ${have >= q ? 'ok' : 'miss'}">${itemLabel(id)} ${have}/${q}</span>`;
          }).join('');
          const statChip = `<span class="kc-chip stat">+${rec.effect.hunger}% Lapar · +${rec.effect.energy}% Energi · +${rec.effect.mood}% Mood</span>`;
          return `
            <div class="kc-rec${ready ? ' ready' : ''}${isFocus ? ' focus' : ''}">
              <div class="kc-rec-top">
                <img class="kc-img" src="${rec.img}" alt="${rec.name}" />
                <div>
                  <div class="kc-name">${rec.name}</div>
                  <div class="kc-sub">${rec.kwh} kWh · ${rec.mins} mnt · -${rec.energyCost}% Energi</div>
                </div>
              </div>
              <div class="kc-chips">${ingChips}</div>
              <div class="kc-chips">${statChip}</div>
              <div class="kc-acts">
                <button type="button" class="kc-btn" data-kc-cook="${rec.id}:eat"${ready ? '' : ' disabled'}>Makan</button>
                <button type="button" class="kc-btn pack" data-kc-cook="${rec.id}:pack"${ready ? '' : ' disabled'}>Bekal</button>
              </div>
            </div>`;
        }).join('')}
      </div>`;
  }

  function openCookingModal(focusItemId = null) {
    if (G.sim && G.sim.kwh <= 0) {
      if (typeof G.showToast === 'function') G.showToast('Listrik mati! Isi token PLN dulu.');
      return false;
    }
    injectStyles();
    const el = ensureModal();
    clearTimer();
    ui.cooking = null;
    ui.focusItemId = focusItemId || null;
    ui.open = true;
    if (G.state && !G.state.stoveOn) G.state.stoveOn = true;
    el.classList.add('open');
    render();
    if (G.sfx && typeof G.sfx.play === 'function') {
      G.sfx.play('room.switch_heavy', { vol: 0.7, fallback: () => { if (typeof G.playTone === 'function') G.playTone(620, 0.06, 'sine', 0.04); } });
    } else if (typeof G.playTone === 'function') G.playTone(620, 0.06, 'sine', 0.04);
    return true;
  }

  function closeCookingModal() {
    clearTimer();
    if (G.sfx && typeof G.sfx.stopLoop === 'function') G.sfx.stopLoop('cook_boil', 150);
    ui.cooking = null;
    ui.open = false;
    const el = document.getElementById('kos-cook-backdrop');
    if (el) el.classList.remove('open');
  }

  window.addEventListener('keydown', (e) => {
    if (!ui.open) return;
    if (e.key === 'Escape') {
      const qris = document.getElementById('qris-pay-backdrop');
      if (qris && qris.classList.contains('open')) return;
      const bag = document.getElementById('kos-bag-backdrop');
      if (bag && bag.classList.contains('open')) return;
      if (G.phoneState && G.phoneState.open) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      closeCookingModal();
    }
  });

  injectStyles();

  G.cookingRecipes = COOKING_RECIPES;
  G.openCookingModal = openCookingModal;
  G.closeCookingModal = closeCookingModal;
  G.cookingAPI = { COOKING_RECIPES, openCookingModal, closeCookingModal, hasAllIngredients };
}
