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

// 2. Ordered Stylesheets (exact cascade order + Android Landscape layer)
import './css/01_base_legacy.css';
import './css/02_hybrid_modern_hud.css';
import './css/inzoi_glass_uikit.css';
import './css/inzoi_light_os_uikit.css';
import './css/03_v19_outdoor_and_povs.css';
import './css/04_v20_social_minigames_duel.css';
import './css/05_platform_android_landscape.css';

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

// 7. Main Game Simulation & Modular World Bootstrap (12 Domain Modules)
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
