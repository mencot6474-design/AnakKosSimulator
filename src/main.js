// ============================================================================
// Anak Kos Survival Simulator — Modular Entry Point (Vite + PWA + Capacitor)
// Strict load order preserves 100% of v20.3.1 CSS cascade & JS runtime invariants
// ============================================================================

// 1. Local Offline Fonts — Latin subset only (replaces remote Google Fonts CDN)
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

// 2. Ordered Stylesheets (1:1 original cascade order + Android Landscape layer)
import './css/01_base_legacy.css';
import './css/02_hybrid_modern_hud.css';
import './css/inzoi_glass_uikit.css';
import './css/inzoi_light_os_uikit.css';
import './css/03_v19_outdoor_and_povs.css';
import './css/04_v20_social_minigames_duel.css';
import './css/05_platform_android_landscape.css';

// 3. Unified Save Layer MUST execute first before any gameplay system reads localStorage
import './js/script_01.js';

// 4. Local Three.js r128 + GLTFLoader + Reflector (Zero CDN) & On-Demand AssetManager
import './engine/three-globals.js';
import './engine/asset-manager.js';

// 5. Cross-Platform Bridge (Web + Android Landscape + PWA + Capacitor)
import './platform/landscape-platform.js';

// 6. Legacy Core & UI Enhancement Modules (exact v20.3.1 execution order)
//    Stage 2 will strip embedded base64 assets into AssetManager; Stage 3 splits by domain.
import './js/script_02.js';
import './js/script_03.js';
import './js/script_04.js';
import './js/script_05.js';
import './js/script_06.js';
import './js/script_07.js';
import './js/script_08.js';
import './js/script_09.js';
import './js/script_10.js';
import './js/script_11.js';
import './js/script_12.js';
