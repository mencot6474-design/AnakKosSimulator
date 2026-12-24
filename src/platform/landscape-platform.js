import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar } from '@capacitor/status-bar';
import { ScreenOrientation } from '@capacitor/screen-orientation';

/**
 * Cross-platform runtime bridge for Web + Android Landscape + PWA + Capacitor.
 * Additive & non-destructive: preserves existing v17 APK/Mobile UX scripts while
 * upgrading native Capacitor orientation/immersive status bar & PWA portrait guard.
 */
(function initLandscapePlatform() {
  const docEl = document.documentElement;
  const isNative = Capacitor.isNativePlatform();
  const capPlatform = Capacitor.getPlatform(); // 'android' | 'ios' | 'web'
  const isStandalonePwa =
    (window.matchMedia &&
      window.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) ||
    window.navigator.standalone === true;

  const isCoarsePointer = () =>
    (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0;

  let portraitDismissed = false;

  docEl.dataset.platform = isNative
    ? `capacitor-${capPlatform}`
    : isStandalonePwa
      ? 'pwa-standalone'
      : isCoarsePointer()
        ? 'mobile-web'
        : 'desktop-web';

  function syncViewportVars() {
    const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const w = window.visualViewport ? window.visualViewport.width : window.innerWidth;
    docEl.style.setProperty('--app-dvh', `${Math.round(h)}px`);
    docEl.style.setProperty('--app-dvw', `${Math.round(w)}px`);
    const isPortrait = h > w * 1.04;
    docEl.dataset.orientation = isPortrait ? 'portrait' : 'landscape';

    const guard = document.getElementById('platform-rotate-guard');
    if (guard) {
      const shouldShow =
        !portraitDismissed &&
        isPortrait &&
        (isCoarsePointer() || isNative) &&
        Math.min(w, h) <= 920;
      guard.classList.toggle('visible', shouldShow);
      guard.setAttribute('aria-hidden', shouldShow ? 'false' : 'true');
    }
  }

  async function tryLockLandscape() {
    if (isNative) {
      try {
        await ScreenOrientation.lock({ orientation: 'landscape' });
      } catch (_) {}
      return;
    }
    if (window.screen && window.screen.orientation && window.screen.orientation.lock) {
      try {
        await window.screen.orientation.lock('landscape');
      } catch (_) {
        // Browser may require fullscreen first; ignore silently
      }
    }
  }

  async function initCapacitorAndroid() {
    if (!isNative) return;
    try {
      await StatusBar.setOverlaysWebView({ overlay: true });
      await StatusBar.hide();
    } catch (_) {}

    await tryLockLandscape();

    try {
      CapApp.addListener('appStateChange', ({ isActive }) => {
        if (!isActive) {
          window.dispatchEvent(new Event('blur'));
          const audioCtx = (window.KosState && window.KosState.audioCtx) || window.audioCtx;
          if (audioCtx && audioCtx.state === 'running') {
            try {
              audioCtx.suspend();
            } catch (_) {}
          }
        } else {
          tryLockLandscape();
          setTimeout(() => {
            syncViewportVars();
            window.dispatchEvent(new Event('resize'));
          }, 150);
        }
      });
    } catch (_) {}
  }

  function wireRotateGuard() {
    const guard = document.getElementById('platform-rotate-guard');
    if (!guard) return;

    const btnLock = guard.querySelector('#btn-platform-landscape-now');
    const btnDismiss = guard.querySelector('#btn-platform-dismiss-portrait');

    if (btnLock) {
      btnLock.addEventListener('click', async () => {
        if (typeof window.toggleV17Fullscreen === 'function' && !document.fullscreenElement) {
          try {
            window.toggleV17Fullscreen();
          } catch (_) {}
        }
        await tryLockLandscape();
        setTimeout(() => {
          syncViewportVars();
          window.dispatchEvent(new Event('resize'));
        }, 180);
      });
    }

    if (btnDismiss) {
      btnDismiss.addEventListener('click', () => {
        portraitDismissed = true;
        guard.classList.remove('visible');
        guard.setAttribute('aria-hidden', 'true');
      });
    }
  }

  // Re-attempt landscape lock when fullscreen activates on mobile browsers
  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement && isCoarsePointer()) {
      tryLockLandscape();
    }
    setTimeout(() => {
      syncViewportVars();
      window.dispatchEvent(new Event('resize'));
    }, 120);
  });

  let orientTimer = null;
  function onResizeOrRotate() {
    syncViewportVars();
    clearTimeout(orientTimer);
    orientTimer = setTimeout(() => {
      syncViewportVars();
      window.dispatchEvent(new Event('resize'));
    }, 160);
  }

  window.addEventListener('orientationchange', onResizeOrRotate);
  window.addEventListener('resize', syncViewportVars, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncViewportVars, { passive: true });
  }

  // Expose lightweight platform API for future modular systems
  window.__KOS_PLATFORM__ = {
    isNative,
    capPlatform,
    isStandalonePwa,
    isCoarsePointer,
    tryLockLandscape,
    syncViewportVars
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      wireRotateGuard();
      syncViewportVars();
    });
  } else {
    wireRotateGuard();
    syncViewportVars();
  }

  initCapacitorAndroid();
})();
