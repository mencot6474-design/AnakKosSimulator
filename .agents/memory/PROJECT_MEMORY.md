# Project Memory — Anak Kos Survival Simulator (KosMewahSimulator)

Terakhir diperbarui: 2026-12-23

## 1. Identitas & Visi Game
- **Judul**: Anak Kos Survival Simulator (baseline v20.3.1)
- **Genre & Core Loop**: 3D/2D Hybrid Life & Survival Simulator Indonesia — kelola energi, lapar, mood, kebersihan, saldo Rp, listrik kWh, dan uang sewa di Kamar Kos 3D (Three.js), eksplorasi Jalan Melati 2D (Zone 0–3, rencana Zone 4 Pom Bensin), bekerja/berdagang (KosWork PC, KosJek, MBG, Showroom, Bengkel, POV Shops), relasi warga & event, serta Street Brawl 2.5D Duel Arena.
- **Platform Target**: Web + Android Landscape (PWA offline-first & Capacitor APK/AAB).
- **Target Visual & Referensi**: inZOI Frosted Glass / Light OS UI + 3D Kamar Kos & 2D/2.5D stylized street & arena.
- **Target Performa**: 60 FPS desktop, >= 30–60 FPS stabil pada Android mid-range (DPR cap <= 1.5 di mobile, startup bundle ramping, RAM aman untuk perangkat 3–4 GB).

## 2. Arsitektur & Stack Teknis
- **Engine / Renderer**: Three.js `0.128.0` (bundled lokal + `GLTFLoader` + `Reflector`), HTML5 Canvas 2D / DOM HUD.
- **Build & Packaging**: Vite (ES Modules, `base: './'`), `vite-plugin-pwa` (Workbox offline shell + runtime cache aset), Capacitor (`webDir: 'dist'`, Android `sensorLandscape`).
- **Struktur Folder Target**:
  - `legacy/index.v20.3.1.standalone.html` — Golden backup build standalone v20.3.1 (utuh, jangan dihapus sampai migrasi selesai penuh).
  - `index.html` — Shell HTML produksi + DOM markup game (tanpa inline script/CSS raksasa).
  - `src/main.js` — Entry point urutan inisialisasi (font lokal, CSS berurutan, save layer, Three.js lokal, platform layer, modul game).
  - `src/config/game-config.js` — Single source of truth untuk `GAME_CONFIG`, `DEV_MODE` (`?prod=1` / `?dev=1`), `DIFFICULTY_PRESETS`, dan `MODEL_PATHS`.
  - `src/core/` — `save-manager.js` (`anak_kos_save_v17` + `KosSave` export/import/reset) & `event-bus.js` (`KosBus`).
  - `src/engine/` — `three-globals.js`, `asset-manager.js` (`KosAssets`), `pbr-textures.js`, `geometry-helpers.js`, `env-map.js`, `street-textures.js`, `npc-pixel-factory.js`.
  - `src/platform/` — `landscape-platform.js` (Capacitor/PWA landscape lock & safe-area) + `android-webview.js` (back button & audio suspend).
  - `src/game/` — `game-state.js` (`G` / `window.KosState`) & `bootstrap.js` (orkestrator boot 22 modul domain seimbang <= 2.000 baris).
  - `src/scenes/room/` — `room-architecture.js` (1.662L), `kitchen-cafe-dining.js` (1.448L), `bedroom-furniture.js` (1.588L), `room-decor-and-camera.js` (1.083L), `character-controller.js` (1.542L), `room-cutscenes.js` (1.469L).
  - `src/scenes/street/` — `street-3d-and-missions.js` (1.256L), `beat-drag-and-zones.js` (1.264L), `street-2d-assets-and-hud.js` (1.046L), `street-2d-renderer.js` (1.537L).
  - `src/scenes/shops/` — `pov-shop-engine.js` (1.694L).
  - `src/scenes/combat/` — `street-brawl.js` (logika tempur, Nyopet, VFX GLSL, HUD) & `brawl-3d-stage.js` (Arena Duel 3D Gang Melati Real-Time Three.js + GLB Hero + 3D Enemy).
  - `src/systems/` — `catalog-and-upgrades.js` (1.693L), `survival-core.js` (1.377L), `unboxing-3d.js` (1.905L), `meals-and-interactions.js` (1.280L), `koswork-and-fridge.js` (1.398L), `smartphone-os.js` (1.361L), `showroom-jaya.js` (965L), `weather-and-social.js` (1.206L), `playable-events.js` (1.571L), `sim-tick-and-wardrobe.js` (1.902L).
  - `src/ui/` — `shop-banners.js`, `hud-icons.js`, `nota-icons.js`, `mobile-hud.js`, `top-drawer.js`, `inzoi-hud-dock.js`, `koswork-sidebar.js`, `phone-os-icons.js`, `outdoor-hud-sync.js`.
  - `src/css/` — 7 stylesheet berurutan sesuai cascade asli + layer Android Landscape.
  - `public/game-assets/` — 10 `.glb` + 520 gambar terdeduplikasi + `manifest.json`.
- **Entry Point & Build Command**: `npm.cmd run dev`, `npm.cmd run build`, `npm.cmd run preview`.

## 3. Fitur Aktif (Jangan Regresi)
| Fitur | Status | Lokasi File Utama | Catatan Invarian |
| :--- | :--- | :--- | :--- |
| Unified Save Layer (`anak_kos_save_v17`) | Aktif | `src/js/script_01.js` | Harus jalan PALING PERTAMA sebelum modul game lain membaca `localStorage`; menjaga migrasi 11 legacy v16 keys. |
| 3D Kamar Kos & Interaksi | Aktif | `src/js/script_02.js` | Memakai `window.THREE`, `THREE.GLTFLoader`, `THREE.Reflector` (r128). |
| Jalan Melati 2D (Zone 0–3) & 9 POV Shops | Aktif | `src/js/script_02.js`, `src/css/03_v19_outdoor_and_povs.css` | Urutan cascade CSS v16 -> v17 -> v18 -> inZOI UIKit -> v19 -> v20 tidak boleh tertukar. |
| Street Brawl 2.5D Duel Arena | Aktif | `src/js/script_02.js`, `src/css/04_v20_social_minigames_duel.css` | Sprite musuh saat ini masih tertanam di `STREET_BRAWL_ASSETS` inline (`assets/enemies/` baru 1 file kosong) — WAJIB verifikasi ekstraksi sebelum hapus base64 di Tahap 2. |
| HUD & HP/OS UI (inZOI Frosted/Light OS) | Aktif | `src/js/script_03.js`..`script_12.js`, `src/css/` | Bergantung pada urutan eksekusi `script_03` -> `script_12` setelah `script_02`. |
| Android WebView & Mobile UX Guard | Aktif | `src/js/script_06.js`, `src/js/script_07.js`, `src/platform/landscape-platform.js` | Back button handler, contextmenu guard, fullscreen toggle, landscape orientation lock & safe-area. |

## 4. Keputusan Desain & Teknis (ADR Ringkas)
| Tanggal | Keputusan | Alasan | Dampak / Trade-off |
| :--- | :--- | :--- | :--- |
| 2026-12-23 | Migrasi bertahap (*Strangler Pattern*) pakai Vite + JS ES Modules murni dulu | Menghindari risiko rewrite total pada ~35k baris kode aktif & tidak terhambat migrasi TypeScript prematur | Build awal masih membawa `script_02.js` 23 MB sampai Tahap 2 (diet base64) selesai. |
| 2026-12-23 | Target Web + Android Landscape + PWA + Capacitor (`base: './'`, zero CDN) | Satu output `dist/` langsung siap jalan offline di Web, PWA, dan APK/AAB Capacitor | Three.js r128 dan Google Fonts dipindah ke paket lokal npm (`@fontsource/*`). |
| 2026-12-23 | Simpan `index.html` v20.3.1 ke `legacy/index.v20.3.1.standalone.html` | Menjaga *golden reference* untuk uji regresi sekaligus memberi ruang `index.html` standar Vite di root | File backup ~25,6 MB ada di `legacy/` (bisa dihapus setelah seluruh migrasi lulus QA). |

## 5. Daftar Bug & Masalah Terbuka
| ID | Gejala | Root Cause | Status |
| :--- | :--- | :--- | :--- |
| TECH-01 | Bundle JS sangat besar (~23,6 MB di `script_02.js`) & berisiko OOM di Android RAM 3–4 GB | ~530+ gambar & 10 `.glb` base64 masih ditanam inline di JS | **Selesai (Tahap 2)** — JS utama turun ke 948 KB (gzip 282 KB) |
| TECH-02 | Saldo awal masih mode testing `99999000000` | Hardcoded untuk testing prototipe | **Tersentralisasi (Tahap 3)** — Pindah ke `src/config/game-config.js` (`?prod=1` aktifkan saldo normal 650k/350k/150k; tinggal flip 1 flag `DEFAULT_USE_TESTING_BALANCE = false` saat rilis) |
| TECH-03 | `assets/enemies/` baru berisi 1 file 0 MB | Sprite lawan duel tertanam di `STREET_BRAWL_ASSETS` | **Selesai (Tahap 2)** — Seluruh 532 gambar (termasuk sprite duel musuh) terekstrak & terverifikasi di `public/game-assets/images/` |
| FEAT-01 | Slot Isi Bensin sudah dilepas dari Bengkel, belum dipasang di Zone 4 Pom Bensin | Konten lanjutan pasca-modularisasi | Backlog pasca Tahap 2/3 |

## 6. Checkpoint Pengembangan
### Checkpoint #0 — 2026-12-23 (Baseline Audit)
- **Selesai**: Audit `index.html` (43 `<style>` tags, 12 inline `<script>` 1:1 dengan `src/js/script_01..12.js`), audit 35 blok aset base64 besar di `script_02.js`, inisialisasi Git (`8d861cb`) & dokumen memori proyek.
- **Terverifikasi**: Pencocokan byte-for-byte `script_01..12.js` vs `index.html` & strict-mode syntax parse 12/12 lulus.

### Checkpoint #1 — 2026-12-23 (Tahap 0 & 1 — Pondasi Vite + PWA + Capacitor Android Landscape)
- **Selesai**:
  - Memindahkan standalone v20.3.1 utuh ke `legacy/index.v20.3.1.standalone.html` (25.631.018 bytes).
  - Setup `package.json`, `vite.config.js` (`base: './'`, `vite-plugin-pwa`, chunking `vendor-three` & `vendor-capacitor`), `capacitor.config.json`, dan ikon PWA (`public/icons/icon.svg`, `icon-192.png`, `icon-512.png`).
  - Memindahkan Three.js `0.128.0` (`GLTFLoader` + `Reflector`) dan 5 keluarga font (subset Latin `@fontsource/*`) ke bundle lokal 100% offline.
  - Ekstraksi 43 `<style>` ke `src/css/01_base_legacy.css` s/d `04_v20_social_minigames_duel.css` (menjaga urutan cascade 1:1 bersama `inzoi_glass_uikit.css` & `inzoi_light_os_uikit.css`) + `05_platform_android_landscape.css`.
  - Menambahkan `src/platform/landscape-platform.js` (Capacitor `StatusBar` + `ScreenOrientation` landscape + `App` lifecycle pause + overlay ramah putar ke Landscape di mobile portrait + `--app-dvh` safe-area).
  - Menyusun `index.html` bersih (355 KB) & `src/main.js` dengan urutan muat deterministik (`script_01` save layer dulu -> Three.js lokal -> platform -> `script_02..12`).
- **Terverifikasi**:
  - `npm.cmd run build` lulus dalam 7,98 detik (`dist/` + `dist/sw.js` + `dist/manifest.webmanifest`, 27 precache entries).
  - Skrip QA otomatis (`qa_verify_stage1.cjs`) lulus 100%: 0 CDN eksternal, seluruh referensi `./` teresolusi, manifest `landscape` + `fullscreen` + `lang: id`, backup standalone utuh.
  - Belum diuji otomatis: render runtime interaktif di browser/perangkat Android fisik (perlu tes manual cepat lewat `npm.cmd run dev` / `npm.cmd run preview`).
- **Langkah Berikutnya (Tahap 2 — Diet Aset Base64)**: Selesai di Checkpoint #2.

### Checkpoint #2 — 2026-12-23 (Tahap 2 — Diet Base64 → `AssetManager` & On-Demand Assets)
- **Selesai**:
  - Membuat `src/engine/asset-manager.js` (`window.KosAssets`) dengan caching `ArrayBuffer` + deduplikasi inflight request + fallback kompatibel mundur untuk GLB/gambar.
  - Mengekstrak 10 model `.glb` dari `EMBEDDED_*_GLB_B64` ke `public/game-assets/models/*.glb` dan merutekan `_decodeGzippedGLB()` ke `KosAssets.loadGLBBuffer()`.
  - Mengekstrak & mendeduplikasi seluruh 532 referensi `data:image/*;base64,...` dari `script_02.js` (469), `script_03.js` (8), `script_05.js` (43), dan `index.html` (12) menjadi 520 file unik di `public/game-assets/images/` (12 duplikat digabung) + `public/game-assets/manifest.json`.
  - Memperketat `vite.config.js` (`chunkSizeWarningLimit: 2000`, PWA precache mengabaikan `game-assets/**` dan melayaninya via Workbox `CacheFirst` `game-media-assets-v2`).
- **Terverifikasi**:
  - `npm.cmd run build` lulus dalam 5,87 detik: `dist/assets/index-*.js` turun **21,24 MB → 948 KB** (gzip 282 KB), `dist/index.html` turun **364 KB → 197 KB**, PWA precache turun **22,77 MB → 2,72 MB** (27 entries).
  - QA otomatis (`qa_verify_stage2.cjs`) lulus 100%: 0 base64 raster/GLB tersisa, 530/530 referensi `./game-assets/` ada di `public/` & `dist/`, header biner valid untuk seluruh 10 `.glb` (`glTF`) & 520 WebP/JPEG, serta live dev server HTTP 200 di `/`, `/game-assets/models/bang_udin.glb`, dan sampel gambar.
  - Perlu cek manual ringan di browser PC/HP untuk memastikan semua karakter 3D, Jalan Melati 2D, POV Shop, dan Street Brawl merender mulus.
- **Langkah Berikutnya (Tahap 3 — Pecah Modul per Domain)**: Selesai di Checkpoint #3.

### Checkpoint #3 — 2026-12-23 (Tahap 3 — Arsitektur Modul Domain & Sentralisasi Config)
- **Selesai**:
  - Membuat `src/config/game-config.js` (`GAME_CONFIG`, `DEV_MODE` / `?prod=1`, `DIFFICULTY_PRESETS` dengan saldo produksi Easy 650k / Normal 350k / Hardcore 150k, dan `MODEL_PATHS`).
  - Membuat `src/core/save-manager.js` (mempertahankan 100% `anak_kos_save_v17` + 11 key legacy, ditambah API `window.KosSave` export/import/reset JSON) dan `src/core/event-bus.js` (`window.KosBus`).
  - Mengekstrak 6 modul murni (~2.946 baris) dari monolit `script_02.js`: `src/engine/pbr-textures.js` (526 baris), `src/engine/geometry-helpers.js` (144 baris), `src/engine/env-map.js` (64 baris), `src/engine/street-textures.js` (325 baris), `src/engine/npc-pixel-factory.js` (1.414 baris), dan `src/ui/shop-banners.js` (473 baris).
  - Memindahkan & menamai seluruh modul `script_03..12.js` ke folder domain (`src/ui/`, `src/platform/android-webview.js`) dan memindahkan inti simulasi ke `src/game/runtime-core.js`, lalu menghapus folder lama `src/js/`.
- **Terverifikasi**:
  - `npm.cmd run build` lulus dalam 6,76 detik (59 modul tertransformasi, bundle JS utama 951 KB / gzip 283,5 KB, PWA precache 2,72 MB).
  - QA otomatis (`qa_verify_stage3.cjs`) lulus 100%: 22 modul domain lengkap, 0 hardcoded `99999000000` di `runtime-core.js`, unit test toggle `?prod=1` vs dev balance lolos, dev server HTTP 200 di `/`, `/src/main.js`, `/src/config/game-config.js`.
### Checkpoint #3B — 2026-12-23 (Full Modularization — 100% Tanpa Monolit)
- **Selesai**:
  - Menghapus monolit 31.916 baris `src/game/runtime-core.js` dan memecahnya secara presisi berbasis ESTree AST (`rollup/parseAst`) menjadi **12 modul domain** di `src/scenes/` dan `src/systems/`, dikoordinasikan oleh `src/game/game-state.js` (`G` / `window.KosState`) dan `src/game/bootstrap.js`.
  - Total kini **36 file JS modular** + **7 file CSS modular** + **530 aset terpisah** di `public/game-assets/` (0 file monolit tersisa).
  - Meng-upgrade `src/platform/android-webview.js` agar membaca `audioCtx`, `povShopState`, `phoneState`, dan `fridgeInspect` langsung dari `window.KosState`.
- **Terverifikasi**:
  - Verifikator AST (`verify_12_modules_ast.cjs`): 12/12 modul valid sintaks, 306/306 properti `G.*` cocok sempurna (0 orphan), 0 variabel tak terdeklarasi baru, 0 transitive sync forward calls.
  - `npm.cmd run build` lulus dalam **5,13 detik** (71 modul tertransformasi, bundle JS utama **995 KB** / gzip **295 KB**, PWA precache **2,77 MB**).
  - Live dev server HTTP 200 di `/`, `/src/main.js`, `/src/game/bootstrap.js`, dan modul-modul `src/scenes/*`.
### Checkpoint #3C — 2026-12-23 (Balanced <=2k Modular Architecture — 46 File JS)
- **Selesai**:
  - Memecah seluruh 8 modul > 2.000 baris menjadi 18 modul seimbang sehingga total menjadi **22 modul domain utama** (965–1.986 baris, rata-rata 1.450 baris) dan **46 file JS** keseluruhan di `src/` dengan batas mutlak <= 2.000 baris per file.
  - Memperbarui `src/game/bootstrap.js` untuk menginisialisasi 22 modul domain secara deterministik.
- **Terverifikasi**:
  - AST verifier: 46/46 file JS valid sintaks & <= 2.000 baris (maksimum 1.986 baris di `street-brawl.js`), 395/395 properti `G.*` cocok sempurna (0 orphan), 0 transitive sync forward calls.
  - `npm.cmd run build` lulus dalam **3,92 detik** (81 modul tertransformasi, bundle JS utama 987,7 KB / gzip 297 KB, PWA precache 2,78 MB).
  - Live dev server HTTP 200 di seluruh sampel route modular baru.
### Checkpoint #4 — 2026-12-23 (Boot/FOUC Fix + Real-Time 3D Street Brawl Arena)
- **Selesai**:
  - Memperbaiki bug layar putih FOUC & stuck loading screen (`e16b5a8`): `<link rel="stylesheet">` dipindah ke `<head>` `index.html` + critical pre-paint style + `startGameApp()` jalan begitu DOM siap tanpa menunggu `window.load`.
  - Membangun **Arena Duel 3D Real-Time (Three.js 2.5D Fighting Engine)** di `src/scenes/combat/brawl-3d-stage.js` dan menyambungkannya ke `src/scenes/combat/street-brawl.js` + `src/css/04_v20_social_minigames_duel.css`:
    - Hero memakai model 3D `.glb` asli (`bang_udin`, `sawit_man`, `legenda_owi`) via `KosAssets` + `AnimationMixer` (`Idle`, `Walk`, `FlyingKnee`, `HurricaneKick`) + pose tulang Mixamo prosedural untuk pukulan/tendangan Bang Udin, guard aura, hit flash, dan *live foot-bone grounding* + contact shadow.
    - Lawan (`warga`, `karyawan`, `pemulung`) memakai sprite asli fotorealistik (`STREET_BRAWL_ASSETS`) yang diintegrasikan langsung ke ruang kamera 3D dengan proyeksi bayangan aspal, contact shadow, anchor kaki presisi (`anchorX`), NPOT-safe crisp texture, tint lighting Siang/Sore/Malam, dan telegraph ring (siap auto-upgrade ke GLB 3D jika nanti ditambah `warga.glb` / `karyawan.glb` / `pemulung.glb`).
    - Prioritas loading aset duel: Hero GLB & frame lawan aktif dimuat paling dulu (tanpa antre 180+ sprite 2D tak terpakai), baru gedung 3D latar.
    - Arena Gang Melati 3D nyata (aspal PBR, kanstin trotoar, gedung 3D `kos_building`, `warung_building`, `bengkel_building`, `beat_drag` parkir, lampu jalan dinamis Siang/Sore/Malam, kamera 2.5D dinamis + trauma shake).
    - Upgrade `sb-canvas` ke HiDPI DPR untuk angka damage & hujan tajam.
- **Terverifikasi**:
  - `npm.cmd run build` lulus dalam **5,27 detik** (84 modul tertransformasi, bundle JS utama 1,03 MB / gzip 306 KB).
  - Verifikasi visual langsung lewat screenshot Chrome headless (`verify_brawl_3d.png`): **0 error console/HTTP**, Sawit Man 3D GLB & Warga Lokal asli fotorealistik tampil tajam, saling berhadapan, dan menapak solid di aspal PBR dengan bayangan real-time dan gedung 3D latar aktif.
- **Langkah Berikutnya (Tahap 4 & 5 — Polish Produksi, Kompresi GLB, Fitur Baru & Packaging Capacitor Android)**:
  1. Kompresi `.glb` (terutama `bang_udin.glb` 8,7 MB -> target < 2 MB via Meshopt/Draco + tekstur WebP) agar ukuran APK Android sangat ringan.
  2. Pembuatan preset grafis `LOW / MED / HIGH` untuk Android + pembersihan saldo testing saat rilis + pemasangan fitur baru (mis. **Zone 4 Pom Bensin**).
  3. Inisialisasi proyek Android Capacitor (`npm.cmd run cap:add:android`), konfigurasi `AndroidManifest.xml` (`sensorLandscape`), dan build APK.
