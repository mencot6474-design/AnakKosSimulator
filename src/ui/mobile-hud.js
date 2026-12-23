(function initV17MobileUx() {
  // 1. Collapsible mobile mini-toolbar menu
  const menuBtn = document.getElementById('btn-mobile-menu-toggle');
  const toolbar = document.getElementById('mini-toolbar-box');
  if (menuBtn && toolbar) {
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = toolbar.classList.toggle('mob-open');
      menuBtn.textContent = open ? 'Menu ▴' : 'Menu ▾';
    });
  }

  // 2. Chrome Android Immersive Fullscreen (works in 3D Kos, 2D Street, POV Shop, and auto-hides pill when active!)
  const isStandalone = (window.matchMedia && window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) || window.navigator.standalone === true;
  let fsFab = document.getElementById('v17-chrome-fs-fab');
  if (!fsFab && !isStandalone) {
    fsFab = document.createElement('button');
    fsFab.id = 'v17-chrome-fs-fab';
    fsFab.type = 'button';
    fsFab.setAttribute('aria-label', 'Aktifkan Layar Penuh');
    fsFab.innerHTML = '⛶ Layar Penuh';
    document.body.appendChild(fsFab);
  }

  function isFullscreenNow() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || isStandalone);
  }

  function enterChromeFullscreen() {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      try {
        const p = el.requestFullscreen({ navigationUI: 'hide' });
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            try { el.requestFullscreen().catch(() => {}); } catch (_) {}
          });
        }
        return true;
      } catch (_) {
        try { el.requestFullscreen(); return true; } catch (__) {}
      }
    }
    const wk = el.webkitRequestFullscreen || el.mozRequestFullScreen;
    if (wk) {
      try { wk.call(el); return true; } catch (_) {}
    }
    if (typeof window.showToast === 'function') {
      window.showToast('Browser ini belum dukung Fullscreen langsung. Pakai menu Tambah ke Layar Utama.');
    }
    return false;
  }

  function exitChromeFullscreen() {
    const ex = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen;
    if (ex) {
      try { Promise.resolve(ex.call(document)).catch(() => {}); } catch (_) {}
    }
  }

  window.toggleV17Fullscreen = function toggleV17Fullscreen() {
    if (isFullscreenNow()) exitChromeFullscreen();
    else enterChromeFullscreen();
  };

  const fsBtn = document.getElementById('btn-fullscreen-toggle');
  function syncFs() {
    const isFs = isFullscreenNow();
    document.body.classList.toggle('v17-is-fullscreen', isFs);
    if (fsBtn) {
      fsBtn.classList.toggle('active', isFs);
      fsBtn.textContent = isFs ? 'Keluar FS' : 'Full';
    }
    if (fsFab) {
      fsFab.style.display = isFs ? 'none' : '';
    }
    setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
  }

  if (fsBtn) fsBtn.addEventListener('click', window.toggleV17Fullscreen);
  if (fsFab) fsFab.addEventListener('click', (e) => { e.stopPropagation(); enterChromeFullscreen(); });
  document.addEventListener('fullscreenchange', syncFs);
  document.addEventListener('webkitfullscreenchange', syncFs);
  syncFs();

  // 3. Re-dispatch window resize when Chrome Android URL bar slides in/out
  if (window.visualViewport) {
    let vpTimer = null;
    window.visualViewport.addEventListener('resize', () => {
      clearTimeout(vpTimer);
      vpTimer = setTimeout(() => window.dispatchEvent(new Event('resize')), 80);
    });
  }
})();
