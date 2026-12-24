// ============================================================================
// Main Menu / Title Screen UI — Live 3D Kos Melati 04
// Asymmetric left-rail navigation + frosted right-side drawer panels:
//   Lanjutkan | Main Baru | Slot Save | Pengaturan | Kredit
// ============================================================================

const IC = {
  play: '<svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  save: '<svg viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',
  settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1z"/></svg>',
  info: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
  close: '<svg viewBox="0 0 24 24"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>',
  trash: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
  volOn: '<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
  volOff: '<svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
  fs: '<svg viewBox="0 0 24 24"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>',
  emptySlot: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="3"/><line x1="12" y1="9" x2="12" y2="15"/><line x1="9" y1="12" x2="15" y2="12"/></svg>'
};

function fmtClock(minutes) {
  const m = ((Math.floor(minutes || 0) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

function fmtShortRp(val) {
  const n = Math.max(0, Math.round(Number(val) || 0));
  if (n >= 1000000000) return `Rp ${(n / 1000000000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1000000) return `Rp ${(n / 1000000).toFixed(1).replace(/\.0$/, '')}jt`;
  if (n >= 1000) return `Rp ${Math.round(n / 1000)}rb`;
  return `Rp ${n}`;
}

function fmtSavedTime(ts) {
  if (!ts) return '';
  try {
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch (_) {
    return '';
  }
}

export function initMainMenu(G) {
  const slotsMgr = G.saveSlotManager;
  if (!slotsMgr) return null;

  let settings = slotsMgr.loadSettings();
  slotsMgr.applySettings(settings);

  let root = null;
  let panel = null;
  let panelKicker = null;
  let panelTitle = null;
  let panelBody = null;
  let activePanel = null; // null | 'slots' | 'settings' | 'credits'
  let confirmDeleteSlot = null;
  let importTargetSlot = null;
  let fileInput = null;
  let hasStartedSession = false;
  let autoSaveTimer = null;

  function playUiClick() {
    if (G.sfx && typeof G.sfx.play === 'function') {
      G.sfx.play('ui.click_soft', { fallback: () => { if (G.playTone) G.playTone(540, 0.04, 'sine', 0.03); } });
    } else if (typeof G.playTone === 'function') {
      G.playTone(540, 0.04, 'sine', 0.03);
    }
  }

  function ensureDom() {
    if (root) return root;
    root = document.createElement('section');
    root.id = 'kos-main-menu';
    root.setAttribute('aria-label', 'Menu Utama Anak Kos Survival Simulator');
    root.innerHTML = `
      <div class="kmm-scrim" aria-hidden="true"></div>

      <div class="kmm-top-utils">
        <button type="button" class="kmm-icon-btn" id="kmm-btn-mute" title="Suara" aria-label="Suara">${IC.volOn}</button>
        <button type="button" class="kmm-icon-btn" id="kmm-btn-fs" title="Layar Penuh" aria-label="Layar Penuh">${IC.fs}</button>
      </div>

      <div class="kmm-left">
        <div>
          <div class="kmm-eyebrow">
            <span class="kmm-eyebrow-dot" aria-hidden="true"></span>
            <span>Kos Melati 04 · Jakarta</span>
          </div>
          <div class="kmm-hero">
            <h1 class="kmm-title">Anak Kos<span class="kmm-title-accent">Survival Simulator</span></h1>
            <p class="kmm-tagline">Bertahan sampai akhir bulan.</p>
          </div>
          <nav class="kmm-nav" aria-label="Menu Utama">
            <button type="button" class="kmm-btn is-primary" id="kmm-btn-continue" style="display:none;">
              ${IC.play}
              <span class="kmm-btn-txt">
                <span>Lanjutkan</span>
                <span class="kmm-btn-sub" id="kmm-continue-sub">Slot 1</span>
              </span>
            </button>
            <button type="button" class="kmm-btn is-primary" id="kmm-btn-play">
              ${IC.plus}
              <span class="kmm-btn-txt">
                <span id="kmm-play-label">Mulai Main</span>
                <span class="kmm-btn-sub" id="kmm-play-sub">Pilih karakter &amp; mode</span>
              </span>
            </button>
            <button type="button" class="kmm-btn" id="kmm-btn-slots" data-panel="slots">
              ${IC.save}
              <span class="kmm-btn-txt">
                <span>Slot Save</span>
                <span class="kmm-btn-sub" id="kmm-slots-sub">3 slot tersedia</span>
              </span>
            </button>
            <button type="button" class="kmm-btn" id="kmm-btn-settings" data-panel="settings">
              ${IC.settings}
              <span class="kmm-btn-txt">
                <span>Pengaturan</span>
                <span class="kmm-btn-sub">Audio, grafis &amp; kontrol</span>
              </span>
            </button>
            <button type="button" class="kmm-btn" id="kmm-btn-credits" data-panel="credits">
              ${IC.info}
              <span class="kmm-btn-txt">
                <span>Kredit</span>
                <span class="kmm-btn-sub">Info game &amp; teknologi</span>
              </span>
            </button>
          </nav>
        </div>

        <div class="kmm-footer">
          <span>v${(window.KosConfig && window.KosConfig.GAME_CONFIG && window.KosConfig.GAME_CONFIG.version) || '20.4.0'}</span>
          <span class="kmm-footer-sep">·</span>
          <span>Local Save</span>
        </div>
      </div>

      <div class="kmm-panel-wrap">
        <div class="kmm-panel" id="kmm-panel" role="dialog" aria-modal="false">
          <div class="kmm-panel-head">
            <div>
              <div class="kmm-panel-kicker" id="kmm-panel-kicker">Slot</div>
              <h2 class="kmm-panel-title" id="kmm-panel-title">Slot Save</h2>
            </div>
            <button type="button" class="kmm-close-btn" id="kmm-panel-close" aria-label="Tutup panel">${IC.close}</button>
          </div>
          <div class="kmm-panel-body" id="kmm-panel-body"></div>
        </div>
      </div>

      <input type="file" id="kmm-import-input" accept="application/json,.json" hidden />
    `;
    document.body.appendChild(root);

    panel = root.querySelector('#kmm-panel');
    panelKicker = root.querySelector('#kmm-panel-kicker');
    panelTitle = root.querySelector('#kmm-panel-title');
    panelBody = root.querySelector('#kmm-panel-body');
    fileInput = root.querySelector('#kmm-import-input');

    // Top-right quick buttons
    root.querySelector('#kmm-btn-mute').addEventListener('click', (e) => {
      e.currentTarget.blur();
      const willMute = settings.masterVol > 0.005;
      settings.masterVol = willMute ? 0 : (settings._prevMaster || 0.92);
      if (willMute) settings._prevMaster = 0.92;
      slotsMgr.saveSettings({
        masterVol: settings.masterVol,
        sfxVol: settings.sfxVol,
        ambienceVol: settings.ambienceVol,
        graphicsQuality: settings.graphicsQuality,
        touchControls: settings.touchControls
      });
      slotsMgr.applySettings(settings);
      syncMuteButton();
      if (activePanel === 'settings') renderPanel();
    });

    root.querySelector('#kmm-btn-fs').addEventListener('click', (e) => {
      e.currentTarget.blur();
      playUiClick();
      if (typeof window.toggleV17Fullscreen === 'function') {
        window.toggleV17Fullscreen();
      } else if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      } else {
        document.documentElement.requestFullscreen?.().catch(() => {});
      }
    });

    // Primary nav actions
    root.querySelector('#kmm-btn-continue').addEventListener('click', () => {
      playUiClick();
      // If currently paused from an active session, resume immediately without reloading
      if (hasStartedSession) {
        closeMainMenu({ resume: true });
        return;
      }
      const recent = slotsMgr.getMostRecentSlot();
      if (recent) {
        startSavedSlot(recent.slotId);
      }
    });

    root.querySelector('#kmm-btn-play').addEventListener('click', () => {
      playUiClick();
      const targetSlot = slotsMgr.pickNextSlotForNewGame();
      startNewGameInSlot(targetSlot);
    });

    root.querySelectorAll('[data-panel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playUiClick();
        const next = btn.getAttribute('data-panel');
        if (activePanel === next) closePanel();
        else openPanel(next);
      });
    });

    root.querySelector('#kmm-panel-close').addEventListener('click', () => {
      playUiClick();
      closePanel();
    });

    // Delegated panel actions
    panelBody.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;

      if (btn.dataset.slotPlay) {
        playUiClick();
        const sid = btn.dataset.slotPlay;
        if (hasStartedSession && sid === slotsMgr.getActiveSlotId()) {
          closeMainMenu({ resume: true });
          return;
        }
        startSavedSlot(sid);
        return;
      }
      if (btn.dataset.slotNew) {
        playUiClick();
        startNewGameInSlot(btn.dataset.slotNew);
        return;
      }
      if (btn.dataset.slotSaveNow) {
        playUiClick();
        slotsMgr.saveToSlot(btn.dataset.slotSaveNow);
        refreshNavSummary();
        renderPanel();
        return;
      }
      if (btn.dataset.slotDelAsk) {
        playUiClick();
        confirmDeleteSlot = btn.dataset.slotDelAsk;
        renderPanel();
        return;
      }
      if (btn.dataset.slotDelCancel) {
        playUiClick();
        confirmDeleteSlot = null;
        renderPanel();
        return;
      }
      if (btn.dataset.slotDelConfirm) {
        playUiClick();
        slotsMgr.deleteSlot(btn.dataset.slotDelConfirm);
        confirmDeleteSlot = null;
        refreshNavSummary();
        renderPanel();
        if (G.showToast) G.showToast('Slot dihapus');
        return;
      }
      if (btn.dataset.slotExport) {
        playUiClick();
        const sid = btn.dataset.slotExport;
        const json = slotsMgr.exportSlotJSON(sid);
        if (!json) {
          if (G.showToast) G.showToast('Slot kosong');
          return;
        }
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `anakkos-${sid}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 500);
        if (G.showToast) G.showToast('Backup diunduh');
        return;
      }
      if (btn.dataset.slotImport) {
        playUiClick();
        importTargetSlot = btn.dataset.slotImport;
        fileInput.value = '';
        fileInput.click();
        return;
      }
      if (btn.dataset.gfx) {
        playUiClick();
        settings.graphicsQuality = btn.dataset.gfx;
        persistAndApplySettings();
        renderPanel();
        return;
      }
      if (btn.dataset.touch) {
        playUiClick();
        settings.touchControls = btn.dataset.touch;
        persistAndApplySettings();
        renderPanel();
        return;
      }
      if (btn.id === 'kmm-set-fs') {
        playUiClick();
        if (typeof window.toggleV17Fullscreen === 'function') window.toggleV17Fullscreen();
        else if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
        else document.documentElement.requestFullscreen?.().catch(() => {});
        setTimeout(() => { if (activePanel === 'settings') renderPanel(); }, 180);
      }
    });

    panelBody.addEventListener('input', (e) => {
      const inp = e.target;
      if (!inp || !inp.dataset || !inp.dataset.vol) return;
      const val = Math.max(0, Math.min(1, Number(inp.value) / 100));
      settings[inp.dataset.vol] = val;
      persistAndApplySettings();
      const valEl = panelBody.querySelector(`[data-vol-val="${inp.dataset.vol}"]`);
      if (valEl) valEl.textContent = `${Math.round(val * 100)}%`;
      syncMuteButton();
    });

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file || !importTargetSlot) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          slotsMgr.importSlotJSON(importTargetSlot, String(reader.result || ''));
          refreshNavSummary();
          renderPanel();
          if (G.showToast) G.showToast(`Backup masuk ke Slot ${importTargetSlot.slice(-1)}`);
        } catch (err) {
          if (G.showToast) G.showToast('File save tidak valid');
        }
      };
      reader.readAsText(file);
    });

    return root;
  }

  function persistAndApplySettings() {
    slotsMgr.saveSettings({
      masterVol: settings.masterVol,
      sfxVol: settings.sfxVol,
      ambienceVol: settings.ambienceVol,
      graphicsQuality: settings.graphicsQuality,
      touchControls: settings.touchControls
    });
    slotsMgr.applySettings(settings);
  }

  function syncMuteButton() {
    if (!root) return;
    const btn = root.querySelector('#kmm-btn-mute');
    if (!btn) return;
    const muted = settings.masterVol <= 0.005;
    btn.classList.toggle('is-muted', muted);
    btn.innerHTML = muted ? IC.volOff : IC.volOn;
    btn.title = muted ? 'Nyalakan suara' : 'Bisukan suara';
  }

  function refreshNavSummary() {
    if (!root) return;
    const slots = slotsMgr.listSlots();
    const filledCount = slots.filter((s) => !s.empty).length;
    const recent = slotsMgr.getMostRecentSlot();

    const contBtn = root.querySelector('#kmm-btn-continue');
    const contSub = root.querySelector('#kmm-continue-sub');
    const playBtn = root.querySelector('#kmm-btn-play');
    const playLabel = root.querySelector('#kmm-play-label');
    const playSub = root.querySelector('#kmm-play-sub');
    const slotsSub = root.querySelector('#kmm-slots-sub');

    if (hasStartedSession) {
      contBtn.style.display = 'flex';
      contBtn.classList.add('is-primary');
      const curSlot = slotsMgr.getActiveSlotId();
      const sLabel = curSlot ? `Slot ${curSlot.slice(-1)}` : 'Sesi ini';
      contSub.textContent = `${sLabel} · Hari ${G.sim.day} · ${fmtClock(G.sim.minutes)}`;
      playBtn.classList.remove('is-primary');
      playLabel.textContent = 'Main Baru';
      playSub.textContent = 'Mulai dari Hari ke-1';
    } else if (recent) {
      contBtn.style.display = 'flex';
      contBtn.classList.add('is-primary');
      contSub.textContent = `Slot ${recent.index} · Hari ${recent.meta.day} · ${fmtShortRp(recent.meta.money)}`;
      playBtn.classList.remove('is-primary');
      playLabel.textContent = 'Main Baru';
      playSub.textContent = 'Buat save di slot baru';
    } else {
      contBtn.style.display = 'none';
      playBtn.classList.add('is-primary');
      playLabel.textContent = 'Mulai Main';
      playSub.textContent = 'Pilih karakter & mode';
    }

    if (slotsSub) {
      slotsSub.textContent = filledCount ? `${filledCount}/3 terisi` : '3 slot kosong';
    }
    syncMuteButton();
  }

  function renderSlotsPanel() {
    const slots = slotsMgr.listSlots();
    const activeId = slotsMgr.getActiveSlotId();
    const recent = slotsMgr.getMostRecentSlot();
    const exportId = activeId || (recent && recent.slotId) || '';

    const cardsHtml = slots.map((s) => {
      if (s.empty) {
        return `
          <div class="kmm-slot is-empty">
            <div class="kmm-slot-av">${IC.emptySlot}</div>
            <div class="kmm-slot-info">
              <div class="kmm-slot-name">Slot ${s.index} · Kosong</div>
              <div class="kmm-slot-meta">Siap dipakai untuk game baru</div>
            </div>
            <div class="kmm-slot-acts">
              ${hasStartedSession ? `<button type="button" class="kmm-chip-btn" data-slot-save-now="${s.slotId}">Simpan</button>` : ''}
              <button type="button" class="kmm-chip-btn is-amber" data-slot-new="${s.slotId}">Mulai</button>
            </div>
          </div>`;
      }
      const m = s.meta;
      const isDelConfirm = confirmDeleteSlot === s.slotId;
      return `
        <div class="kmm-slot ${s.active ? 'is-active' : ''}">
          <div class="kmm-slot-av"><img src="${m.portrait}" alt="${m.charName}" /></div>
          <div class="kmm-slot-info">
            <div class="kmm-slot-top">
              <span class="kmm-slot-name">Slot ${s.index} · ${m.charName}</span>
              <span class="kmm-slot-badge ${m.diffId === 'hardcore' ? 'is-gold' : ''}">${m.diffLabel}</span>
            </div>
            <div class="kmm-slot-meta">Hari ${m.day} · ${fmtClock(m.minutes)} · ${fmtShortRp(m.money)}</div>
            <div class="kmm-slot-time">${m.zoneLabel} · ${fmtSavedTime(m.savedAt)}</div>
          </div>
          <div class="kmm-slot-acts">
            ${isDelConfirm
              ? `<button type="button" class="kmm-chip-btn is-danger" data-slot-del-confirm="${s.slotId}">Hapus</button>
                 <button type="button" class="kmm-chip-btn" data-slot-del-cancel="1">Batal</button>`
              : `${hasStartedSession && s.active ? `<button type="button" class="kmm-chip-btn" data-slot-save-now="${s.slotId}">Simpan</button>` : ''}
                 <button type="button" class="kmm-chip-btn is-amber" data-slot-play="${s.slotId}">Main</button>
                 <button type="button" class="kmm-chip-btn is-danger" data-slot-del-ask="${s.slotId}" title="Hapus slot" aria-label="Hapus slot">${IC.trash}</button>`}
          </div>
        </div>`;
    }).join('');

    panelBody.innerHTML = `
      ${cardsHtml}
      <div class="kmm-slot-io">
        <span>Backup lokal (.json)</span>
        <div class="kmm-io-btns">
          ${exportId ? `<button type="button" class="kmm-chip-btn" data-slot-export="${exportId}">Ekspor Slot ${exportId.slice(-1)}</button>` : ''}
          <button type="button" class="kmm-chip-btn" data-slot-import="${activeId || 'slot_1'}">Impor</button>
        </div>
      </div>
    `;
  }

  function renderSettingsPanel() {
    const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
    const pct = (v) => `${Math.round(v * 100)}%`;
    panelBody.innerHTML = `
      <div class="kmm-set-group">
        <div class="kmm-set-label">Audio</div>
        <div class="kmm-set-row">
          <span class="kmm-set-txt">Volume Utama</span>
          <div class="kmm-range-wrap">
            <input type="range" class="kmm-range" min="0" max="100" value="${Math.round(settings.masterVol * 100)}" data-vol="masterVol" />
            <span class="kmm-set-val" data-vol-val="masterVol">${pct(settings.masterVol)}</span>
          </div>
        </div>
        <div class="kmm-set-row">
          <span class="kmm-set-txt">Efek Suara (SFX)</span>
          <div class="kmm-range-wrap">
            <input type="range" class="kmm-range" min="0" max="100" value="${Math.round(settings.sfxVol * 100)}" data-vol="sfxVol" />
            <span class="kmm-set-val" data-vol-val="sfxVol">${pct(settings.sfxVol)}</span>
          </div>
        </div>
        <div class="kmm-set-row">
          <span class="kmm-set-txt">Musik &amp; Ambien</span>
          <div class="kmm-range-wrap">
            <input type="range" class="kmm-range" min="0" max="100" value="${Math.round(settings.ambienceVol * 100)}" data-vol="ambienceVol" />
            <span class="kmm-set-val" data-vol-val="ambienceVol">${pct(settings.ambienceVol)}</span>
          </div>
        </div>

        <div class="kmm-set-label">Tampilan</div>
        <div class="kmm-set-row">
          <span class="kmm-set-txt">Kualitas 3D</span>
          <div class="kmm-seg">
            <button type="button" class="kmm-seg-btn ${settings.graphicsQuality === 'low' ? 'active' : ''}" data-gfx="low">Hemat</button>
            <button type="button" class="kmm-seg-btn ${settings.graphicsQuality === 'balanced' ? 'active' : ''}" data-gfx="balanced">Sedang</button>
            <button type="button" class="kmm-seg-btn ${settings.graphicsQuality === 'high' ? 'active' : ''}" data-gfx="high">Tinggi</button>
          </div>
        </div>
        <div class="kmm-set-row">
          <span class="kmm-set-txt">Layar Penuh</span>
          <button type="button" class="kmm-chip-btn ${isFs ? 'is-amber' : ''}" id="kmm-set-fs">${isFs ? 'Aktif' : 'Aktifkan'}</button>
        </div>

        <div class="kmm-set-label">Kontrol</div>
        <div class="kmm-set-row">
          <span class="kmm-set-txt">Tombol Sentuh</span>
          <div class="kmm-seg">
            <button type="button" class="kmm-seg-btn ${settings.touchControls === 'auto' ? 'active' : ''}" data-touch="auto">Auto</button>
            <button type="button" class="kmm-seg-btn ${settings.touchControls === 'show' ? 'active' : ''}" data-touch="show">Tampil</button>
            <button type="button" class="kmm-seg-btn ${settings.touchControls === 'hide' ? 'active' : ''}" data-touch="hide">Sembunyi</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderCreditsPanel() {
    const ver = (window.KosConfig && window.KosConfig.GAME_CONFIG && window.KosConfig.GAME_CONFIG.version) || '20.4.0';
    panelBody.innerHTML = `
      <div class="kmm-cred-hero">
        <strong>Anak Kos Survival Simulator</strong>
        <span>By Didot duroo · Versi ${ver}</span>
      </div>
      <div class="kmm-cred-row"><span>Kreator</span><strong>By Didot duroo</strong></div>
      <div class="kmm-cred-row"><span>Engine 3D</span><strong>Three.js r128</strong></div>
      <div class="kmm-cred-row"><span>World 2D &amp; UI</span><strong>HTML5 Canvas · CSS Glass</strong></div>
      <div class="kmm-cred-row"><span>Bundler &amp; PWA</span><strong>Vite · Workbox</strong></div>
      <div class="kmm-cred-row"><span>Mobile Bridge</span><strong>Capacitor Android</strong></div>
      <div class="kmm-cred-row"><span>Audio &amp; SFX</span><strong>Web Audio API (CC0 Bank)</strong></div>
      <div class="kmm-cred-row"><span>Tipografi</span><strong>Plus Jakarta Sans · JetBrains Mono</strong></div>
      <div class="kmm-cred-row"><span>Penyimpanan</span><strong>3 Slot Lokal (Offline)</strong></div>
    `;
  }

  function renderPanel() {
    if (!panelBody || !activePanel) return;
    if (activePanel === 'slots') {
      panelKicker.textContent = 'Progres Lokal';
      panelTitle.textContent = 'Slot Save';
      renderSlotsPanel();
    } else if (activePanel === 'settings') {
      panelKicker.textContent = 'Preferensi';
      panelTitle.textContent = 'Pengaturan';
      renderSettingsPanel();
    } else if (activePanel === 'credits') {
      panelKicker.textContent = 'Tentang Game';
      panelTitle.textContent = 'Kredit';
      renderCreditsPanel();
    }
  }

  function openPanel(name) {
    ensureDom();
    confirmDeleteSlot = null;
    activePanel = name;
    root.querySelectorAll('[data-panel]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-panel') === name);
    });
    refreshNavSummary();
    renderPanel();
    panel.classList.add('open');
  }

  function closePanel() {
    activePanel = null;
    confirmDeleteSlot = null;
    if (root) {
      root.querySelectorAll('[data-panel]').forEach((b) => b.classList.remove('is-active'));
    }
    if (panel) panel.classList.remove('open');
  }

  function startNewGameInSlot(slotId) {
    // Prepare the chosen slot cleanly before entering Character Select -> Mode
    G._pendingNewGameSlot = slotId;
    if (hasStartedSession && slotsMgr.getActiveSlotId() && slotsMgr.getActiveSlotId() !== slotId) {
      // Preserve current active slot progress before switching away
      slotsMgr.saveActiveSlot({ quiet: true });
    }
    closePanel();
    closeMainMenu({ resume: false });
    if (typeof G.openCharSelectModal === 'function') G.openCharSelectModal();
  }

  function openMainMenu({ fromGameplay = false } = {}) {
    ensureDom();
    if (fromGameplay) {
      hasStartedSession = true;
      slotsMgr.saveActiveSlot({ quiet: true });
      // Close any open overlays cleanly so the 3D bedroom shows clearly
      if (typeof G.closePaymentPicker === 'function') G.closePaymentPicker(true);
      if (typeof G.closeBackpack === 'function') G.closeBackpack();
      if (typeof G.closeCookingModal === 'function') G.closeCookingModal();
      if (typeof G.closeGtaPhone === 'function' && G.phoneState && G.phoneState.open) G.closeGtaPhone();
      if (typeof G.closePovShop === 'function') G.closePovShop();
      if (G.streetMap2DState && G.streetMap2DState.open && typeof G.closeStreetMap2D === 'function') {
        G.closeStreetMap2D();
        if (typeof G.switchWorldZone === 'function') G.switchWorldZone('interior');
      }
    }
    G.mainMenuOpen = true;
    G.sim.paused = true;
    document.body.classList.add('kos-menu-open');
    // Snap live 3D camera cleanly to hero menu framing immediately (zero jump-in lag)
    if (G.camera) {
      G.camera.position.set(-1.62, 1.50, 2.02);
      G.camera.lookAt(0.48, 1.05, -0.58);
    }
    closePanel();
    refreshNavSummary();
    root.classList.add('open');
    startAutoSaveLoop();
  }

  function startSavedSlot(slotId) {
    const res = slotsMgr.loadSlot(slotId, { inPlaceAllowed: !hasStartedSession });
    if (res && res.ok && res.resumedInPlace) {
      closeMainMenu({ resume: true, snapCamera: true });
      if (typeof G.showToast === 'function') G.showToast(`Lanjut · Hari ${G.sim.day}`);
    }
  }

  function closeMainMenu({ resume = true, snapCamera = false } = {}) {
    G.mainMenuOpen = false;
    closePanel();
    if (root) root.classList.remove('open');
    document.body.classList.remove('kos-menu-open');
    if (resume) {
      hasStartedSession = true;
      if (typeof G.setCameraPreset === 'function') G.setCameraPreset('follow', snapCamera);
      if (!G.sim.isFainting) G.sim.paused = false;
      if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    }
  }

  function startAutoSaveLoop() {
    if (autoSaveTimer) return;
    autoSaveTimer = setInterval(() => {
      if (G.mainMenuOpen || G.sim.paused || G.sim.isFainting) return;
      if (!slotsMgr.getActiveSlotId()) return;
      slotsMgr.saveActiveSlot({ quiet: true });
    }, 30000);
  }

  // Save on page hide / unload when a slot is active
  if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', () => {
      if (hasStartedSession && slotsMgr.getActiveSlotId()) {
        slotsMgr.saveActiveSlot({ quiet: true });
      }
    });
    window.addEventListener('keydown', (e) => {
      if (!G.mainMenuOpen) return;
      if (e.key === 'Escape') {
        if (activePanel) {
          e.preventDefault();
          e.stopImmediatePropagation();
          closePanel();
        } else if (hasStartedSession) {
          e.preventDefault();
          e.stopImmediatePropagation();
          closeMainMenu({ resume: true });
        }
      }
    });
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && hasStartedSession && slotsMgr.getActiveSlotId()) {
        slotsMgr.saveActiveSlot({ quiet: true });
      }
    });
  }

  G.openMainMenu = openMainMenu;
  G.closeMainMenu = closeMainMenu;
  G.markSessionStarted = (started = true) => {
    hasStartedSession = !!started;
    startAutoSaveLoop();
  };
  return { openMainMenu, closeMainMenu };
}
