(function initV17TopControlsAndDrawer() {
  // Neutralize Wardrobe/Skin modal safely
  window.openWardrobeModal = function() {};
  window.closeWardrobeModal = function() {};

  // Prevent phone touches from leaking to 3D camera/joystick
  const phoneWrap = document.getElementById('gta-phone-wrap');
  if (phoneWrap) {
    phoneWrap.addEventListener('pointerdown', (e) => {
      if (phoneWrap.classList.contains('open')) e.stopPropagation();
    }, { passive: true });
  }

  // Create ALWAYS-ON-TOP Top-Right Action Cluster: [⛶ Fullscreen] + [☰ Laci]
  const topControls = document.createElement('div');
  topControls.id = 'v17-top-controls';

  const fsFab = document.createElement('button');
  fsFab.type = 'button';
  fsFab.id = 'v17-fs-btn';
  fsFab.className = 'v17-ctrl-fab';
  fsFab.title = 'Layar Penuh';
  fsFab.setAttribute('aria-label', 'Layar Penuh');
  fsFab.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';

  const drawerFab = document.createElement('button');
  drawerFab.type = 'button';
  drawerFab.id = 'v17-drawer-fab';
  drawerFab.className = 'v17-ctrl-fab';
  drawerFab.title = 'Laci Menu';
  drawerFab.setAttribute('aria-label', 'Laci Menu');
  drawerFab.innerHTML = '<svg viewBox="0 0 24 24"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg><span class="v17-fab-dot" id="v17-drawer-fab-dot"></span>';

  topControls.appendChild(fsFab);
  topControls.appendChild(drawerFab);
  document.body.appendChild(topControls);

  // Create Slide-Out Drawer directly on document.body (z-index 2650)
  const drawer = document.createElement('aside');
  drawer.id = 'v17-icon-drawer';
  drawer.setAttribute('aria-label', 'Laci Menu Game');
  document.body.appendChild(drawer);

  function isFullscreenNow() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement);
  }

  function syncFsIcon() {
    const on = isFullscreenNow();
    fsFab.classList.toggle('is-on', on);
    fsFab.title = on ? 'Keluar Layar Penuh' : 'Layar Penuh';
    fsFab.innerHTML = on
      ? '<svg viewBox="0 0 24 24"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>';
  }

  // Dedicated 1-tap Fullscreen click (direct trusted user gesture for Chrome Android!)
  fsFab.addEventListener('click', (e) => {
    e.stopPropagation();
    if (typeof window.toggleV17Fullscreen === 'function') {
      window.toggleV17Fullscreen();
    } else {
      const el = document.documentElement;
      if (isFullscreenNow()) {
        (document.exitFullscreen || document.webkitExitFullscreen || function(){}).call(document);
      } else if (el.requestFullscreen) {
        el.requestFullscreen({ navigationUI: 'hide' }).catch(() => el.requestFullscreen().catch(() => {}));
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
    }
    setTimeout(syncFsIcon, 150);
  });
  document.addEventListener('fullscreenchange', syncFsIcon);
  document.addEventListener('webkitfullscreenchange', syncFsIcon);
  syncFsIcon();

  function renderDrawer() {
    const is2D = document.body.classList.contains('sm2d-active');
    const acTxt = (document.getElementById('hud-ac-status') && document.getElementById('hud-ac-status').textContent) || 'AC: OFF';
    const rentTxt = (document.getElementById('hud-rent') && document.getElementById('hud-rent').textContent) || 'Sewa: 7H';
    const zoneTxt = (document.getElementById('sm2d-zone-pill') && document.getElementById('sm2d-zone-pill').textContent) || 'Jalan Melati';
    const wxTxt = (document.getElementById('sm2d-wx-text') && document.getElementById('sm2d-wx-text').textContent) || 'Cerah';
    const camTxt = (document.getElementById('btn-cam-cycle') && document.getElementById('btn-cam-cycle').textContent.replace('Cam: ', '')) || 'Ikuti';
    const sfxOn = !!(document.getElementById('btn-sound-toggle') && document.getElementById('btn-sound-toggle').classList.contains('active'));
    const acOn = acTxt.indexOf('ON') !== -1;

    if (is2D) {
      drawer.innerHTML = `
        <div class="v17-dr-info">
          <span class="v17-dr-chip">${zoneTxt}</span>
          <span class="v17-dr-chip">${wxTxt}</span>
          <span class="v17-dr-chip">${rentTxt}</span>
        </div>
        <div class="v17-dr-grid">
          <button type="button" class="v17-dr-tile" data-act="social"><svg viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg><span>Relasi</span></button>
          <button type="button" class="v17-dr-tile ${sfxOn ? 'is-on' : ''}" data-act="sfx"><svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg><span>SFX</span></button>
          <button type="button" class="v17-dr-tile" data-act="target"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg><span>Target</span></button>
          <button type="button" class="v17-dr-tile" data-act="mode"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg><span>Mode</span></button>
          <button type="button" class="v17-dr-tile is-primary" data-act="room"><svg viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg><span>Ke Kos</span></button>
          <button type="button" class="v17-dr-tile" data-act="save"><svg viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/></svg><span>Simpan</span></button>
          <button type="button" class="v17-dr-tile" data-act="menu"><svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg><span>Menu</span></button>
        </div>`;
    } else {
      drawer.innerHTML = `
        <div class="v17-dr-info">
          <span class="v17-dr-chip">${rentTxt}</span>
          <span class="v17-dr-chip">${acTxt}</span>
        </div>
        <div class="v17-dr-grid">
          <button type="button" class="v17-dr-tile is-on" data-act="cam"><svg viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><span>${camTxt}</span></button>
          <button type="button" class="v17-dr-tile ${acOn ? 'is-on' : ''}" data-act="ac"><svg viewBox="0 0 24 24"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg><span>AC</span></button>
          <button type="button" class="v17-dr-tile ${sfxOn ? 'is-on' : ''}" data-act="sfx"><svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg><span>SFX</span></button>
          <button type="button" class="v17-dr-tile" data-act="target"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg><span>Target</span></button>
          <button type="button" class="v17-dr-tile" data-act="mode"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg><span>Mode</span></button>
          <button type="button" class="v17-dr-tile" data-act="save"><svg viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/></svg><span>Simpan</span></button>
          <button type="button" class="v17-dr-tile" data-act="menu"><svg viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg><span>Menu</span></button>
        </div>`;
    }
  }

  function toggleDrawer(forceClose) {
    const willOpen = forceClose === true ? false : !drawer.classList.contains('open');
    if (willOpen) renderDrawer();
    drawer.classList.toggle('open', willOpen);
    drawerFab.classList.toggle('is-on', willOpen);
  }

  drawerFab.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleDrawer();
  });

  function clickEl(id) {
    const el = document.getElementById(id);
    if (el) el.click();
  }

  drawer.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    e.stopPropagation();
    const act = btn.getAttribute('data-act');
    if (act === 'cam') { clickEl('btn-cam-cycle'); setTimeout(renderDrawer, 60); }
    else if (act === 'ac') { clickEl('btn-ac-toggle'); setTimeout(renderDrawer, 60); }
    else if (act === 'sfx') { clickEl('btn-sound-toggle'); setTimeout(renderDrawer, 60); }
    else if (act === 'mode') { toggleDrawer(true); clickEl('btn-diff-select'); }
    else if (act === 'social') { toggleDrawer(true); clickEl('sm2d-social-btn'); }
    else if (act === 'target') { toggleDrawer(true); clickEl('buku-target-pill'); }
    else if (act === 'room') { toggleDrawer(true); clickEl('sm2d-btn-room'); }
    else if (act === 'save') {
      toggleDrawer(true);
      if (window.KosSaveSlots) {
        const sid = window.KosSaveSlots.getActiveSlotId() || window.KosSaveSlots.pickNextSlotForNewGame();
        window.KosSaveSlots.saveToSlot(sid);
      }
    }
    else if (act === 'menu') {
      toggleDrawer(true);
      if (window.KosG && typeof window.KosG.openMainMenu === 'function') {
        window.KosG.openMainMenu({ fromGameplay: true });
      }
    }
  });


  // ============================================================================
  // PROPORTIONAL VIEWPORT AUTO-FIT SCALER FOR ALL MODALS (ZERO CLIPPING, ZERO SCROLL!)
  // Automatically scales down any opened modal shell to fit 100% inside mobile landscape.
  // ============================================================================
  const AUTOFIT_TARGETS = [
    ['#modal-pln.open', '.pln-shell'],
    ['#modal-pc.open', '#win11-shell'],
    ['#modal-difficulty.open', '.modal-card'],
    ['#modal-day.open', '.modal-card'],
    ['#modal-street-shop.open', '.ss-card'],
    ['#buku-target-modal.open', '.bt-book'],
    ['#social-modal.open', '.soc-card'],
    ['#rs-melati-modal.open', '.rs-stage'],
    ['#polsek-melati-modal.open', '.rs-stage'],
    ['#showroom-modal.open', '.rs-stage'],
    ['#playable-event-modal.open', '.pe-card'],
  ];

  function fitOpenModals() {
    return; // v17.9.4: All modals are true 100vw x 100dvh fullscreen (no transform scaling)
    const vw = Math.max(320, (window.visualViewport ? window.visualViewport.width : window.innerWidth) - 14);
    const vh = Math.max(240, (window.visualViewport ? window.visualViewport.height : window.innerHeight) - 14);
    for (let i = 0; i < AUTOFIT_TARGETS.length; i++) {
      const [modalSel, childSel] = AUTOFIT_TARGETS[i];
      const modal = document.querySelector(modalSel);
      if (!modal) continue;
      const box = modal.querySelector(childSel);
      if (!box) continue;
      box.classList.add('v17-autofit-target');
      // Measure natural unscaled dimensions cleanly
      box.style.transform = 'scale(1)';
      const natW = Math.max(box.offsetWidth || 1, box.scrollWidth || 1);
      const natH = Math.max(box.offsetHeight || 1, box.scrollHeight || 1);
      const scale = Math.min(1, vw / natW, vh / natH);
      box.style.transform = scale < 0.995 ? `scale(${scale.toFixed(4)})` : 'none';
    }
  }

  // Re-fit on resize, orientationchange, fullscreenchange, and whenever any modal opens!
  window.addEventListener('resize', () => requestAnimationFrame(fitOpenModals));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', () => requestAnimationFrame(fitOpenModals));
  document.addEventListener('fullscreenchange', () => setTimeout(fitOpenModals, 120));

  const modalObserver = new MutationObserver(() => requestAnimationFrame(fitOpenModals));
  document.querySelectorAll('.modal-backdrop, #buku-target-modal, #social-modal, #rs-melati-modal, #polsek-melati-modal, #showroom-modal, #playable-event-modal').forEach((el) => {
    modalObserver.observe(el, { attributes: true, attributeFilter: ['class', 'style'] });
  });

  // Close drawer cleanly when clicking/tapping outside it
  document.addEventListener('click', (e) => {
    if (!drawer.classList.contains('open')) return;
    if (e.target.closest('#v17-icon-drawer, #v17-top-controls')) return;
    toggleDrawer(true);
  });

  let _lastAnyModal = false;
  setInterval(() => {
    if (document.hidden || document.body.classList.contains('kos-menu-open')) return;
    const btPill = document.getElementById('buku-target-pill');
    const btSub = btPill && btPill.querySelector('.bt-pill-sub');
    if (btPill && btSub) {
      const m = btSub.textContent.match(/\d+\/\d+/);
      const prog = m ? m[0] : '0/3';
      if (btPill.getAttribute('data-prog') !== prog) btPill.setAttribute('data-prog', prog);
    }
    const socDot = document.getElementById('sm2d-soc-dot');
    const fabDot = document.getElementById('v17-drawer-fab-dot');
    if (socDot && fabDot) {
      fabDot.classList.toggle('show', document.body.classList.contains('sm2d-active') && socDot.style.display !== 'none');
    }
    const anyModalOpen = !!document.querySelector('.modal-backdrop.open, #buku-target-modal.open, #social-modal.open, #rs-melati-modal.open, #polsek-melati-modal.open, #showroom-modal.open, #pov-shop-overlay.open');
    if (anyModalOpen !== _lastAnyModal) {
      _lastAnyModal = anyModalOpen;
      document.body.classList.toggle('v17-pc-open', anyModalOpen);
      if (anyModalOpen && drawer.classList.contains('open')) toggleDrawer(true);
    }
  }, 500);
})();
