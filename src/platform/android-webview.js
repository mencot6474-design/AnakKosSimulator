(function initV17ApkReadiness() {
  // 1. Block Android WebView long-press context menu outside text inputs
  document.addEventListener('contextmenu', function(e) {
    const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
      e.preventDefault();
    }
  }, { passive: false });

  // 2. Suspend WebAudio on pagehide (APK background/exit safety)
  window.addEventListener('pagehide', function() {
    const ctx = (window.KosState && window.KosState.audioCtx) || (typeof audioCtx !== 'undefined' ? audioCtx : null);
    if (ctx && ctx.state === 'running') {
      try { ctx.suspend(); } catch (_) {}
    }
  });

  // 3. Android Hardware / Gesture Back Button Bridge (closes open modals/phone/fridge before exit)
  function hasAnyOpenOverlay() {
    if (document.querySelector('.modal-backdrop.open, #fridge-hud.open, #gta-phone-wrap.open, #wardrobe-modal.open, #buku-target-modal.open, #social-modal.open, #rs-melati-modal.open, #polsek-melati-modal.open, #showroom-modal.open, #playable-event-modal.open, #nyopet-overlay.open, #street-brawl-overlay.open')) {
      return true;
    }
    const G = window.KosState || {};
    if (G.povShopState && G.povShopState.active) return true;
    if (G.phoneState && G.phoneState.open) return true;
    if (G.fridgeInspect && G.fridgeInspect.active) return true;
    if (typeof povShopState !== 'undefined' && povShopState && povShopState.active) return true;
    if (typeof phoneState !== 'undefined' && phoneState && phoneState.open) return true;
    if (typeof fridgeInspect !== 'undefined' && fridgeInspect && fridgeInspect.active) return true;
    return false;
  }

  let lastBackTs = 0;
  function handleAndroidBack() {
    if (hasAnyOpenOverlay()) {
      // Trigger existing Escape handlers cleanly across all systems
      const escEvt = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true });
      window.dispatchEvent(escEvt);
      return true;
    }
    const now = Date.now();
    if (now - lastBackTs < 2000) {
      return false; // Allow exit on double-back within 2s
    }
    lastBackTs = now;
    if (typeof showToast === 'function') {
      showToast('Tekan Back sekali lagi untuk keluar');
    }
    return true;
  }
  window.handleAndroidBackButton = handleAndroidBack;

  // Hook Capacitor App plugin automatically when wrapped as APK
  if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App && window.Capacitor.Plugins.App.addListener) {
    window.Capacitor.Plugins.App.addListener('backButton', function() {
      const consumed = handleAndroidBack();
      if (!consumed && window.Capacitor.Plugins.App.exitApp) {
        window.Capacitor.Plugins.App.exitApp();
      }
    });
  }

  // Fallback for standard WebView / mobile browser swipe-back via History API
  try {
    window.history.pushState({ v17BackGuard: true }, '');
    window.addEventListener('popstate', function() {
      if (handleAndroidBack()) {
        try { window.history.pushState({ v17BackGuard: true }, ''); } catch (_) {}
      }
    });
  } catch (_) {}
})();
