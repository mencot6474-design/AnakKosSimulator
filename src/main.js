// ============================================================================
// Anak Kos Survival Simulator — Modular Domain Entry Point (Stage 3)
// Strict deterministic boot order:
//   Fonts -> Ordered CSS -> Core (Save & Bus) -> Config -> Engine -> Platform -> Game -> UI
// ============================================================================

// 1. Local Offline Fonts (Latin subset only — Zero CDN)
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-800.css';
import '@fontsource/space-mono/latin-400.css';
import '@fontsource/space-mono/latin-700.css';
import '@fontsource/jetbrains-mono/latin-600.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import '@fontsource/jetbrains-mono/latin-800.css';
import '@fontsource/patrick-hand/latin-400.css';

// 2. Ordered Stylesheets are loaded via <link rel="stylesheet"> in index.html <head>
//    to guarantee zero FOUC (Flash of Unstyled Content) on both dev & production builds.

// 3. Core Services (Unified Save Layer anak_kos_save_v17 MUST run first!)
import './core/save-manager.js';
import './core/event-bus.js';

// 4. Centralized Game Config (Difficulty, Economy, DEV_MODE & Model Paths)
import './config/game-config.js';

// 5. Engine Foundation (Local Three.js r128 + On-Demand AssetManager)
import './engine/three-globals.js';
import './engine/asset-manager.js';

// 6. Cross-Platform Bridge (Web + Android Landscape + PWA + Capacitor)
import './platform/landscape-platform.js';

// 7. Main Game Simulation & Modular World Bootstrap (22 Domain Modules)
import './game/bootstrap.js';

// 8. UI, HUD & Android WebView Enhancement Modules (exact post-boot order)
import './ui/hud-icons.js';
import './ui/nota-icons.js';
import './platform/android-webview.js';
import './ui/mobile-hud.js';
import './ui/top-drawer.js';
import './ui/inzoi-hud-dock.js';
import './ui/koswork-sidebar.js';
import './ui/phone-os-icons.js';
import './ui/outdoor-hud-sync.js';

// 9. Auto-reload once when a newer Service Worker replaces an existing one
//    (prevents returning players on Vercel/PWA from getting stuck on stale builds).
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  const _hadSwController = Boolean(navigator.serviceWorker.controller);
  let _swReloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!_hadSwController || _swReloaded) return;
    _swReloaded = true;
    window.location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.getRegistration?.().then((reg) => {
      if (reg) reg.update().catch(() => {});
    });
  });
}
