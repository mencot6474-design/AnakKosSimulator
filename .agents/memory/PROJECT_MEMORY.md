# Project Memory — Anak Kos Survival Simulator (KosMewahSimulator)

Terakhir diperbarui: 2026-12-23 (Checkpoint #13)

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
  - `src/scenes/combat/` — `street-brawl.js` (Nyopet, Heat, crime overlay) & `street-combat-2d.js` (Gulet Jalanan seamless langsung di Jalan Melati 2D tanpa arena terpisah).
  - `src/systems/` — `catalog-and-upgrades.js` (1.693L), `survival-core.js` (1.377L), `unboxing-3d.js` (1.905L), `meals-and-interactions.js` (1.280L), `koswork-and-fridge.js` (1.398L), `smartphone-os.js` (1.361L), `showroom-jaya.js` (965L), `weather-and-social.js` (1.206L), `playable-events.js` (1.571L), `sim-tick-and-wardrobe.js` (1.902L).
  - `src/ui/` — `shop-banners.js`, `hud-icons.js`, `nota-icons.js`, `mobile-hud.js`, `top-drawer.js`, `inzoi-hud-dock.js`, `koswork-sidebar.js`, `phone-os-icons.js`, `outdoor-hud-sync.js`.
  - `src/css/` — 7 stylesheet berurutan sesuai cascade asli + layer Android Landscape.
  - `public/game-assets/` — 10 `.glb` + 520 gambar terdeduplikasi + `manifest.json`.
- **Entry Point & Build Command**: `npm.cmd run dev`, `npm.cmd run build`, `npm.cmd run preview`.
- **Blueprint Flow Jangka Panjang**: [`GAME_FLOW_BLUEPRINT.md`](../../GAME_FLOW_BLUEPRINT.md) — North Star (Penyewa → Juragan Kos & Bos Jalan Melati), 4 Babak progresi, ekonomi 2 kantong (`Tunai` vs `Bank/QRIS`), peta `Zone 0–5` (Pasar, Minimarket, Bank, Pangkalan Angkot, SPBU, Balap Drag Resmi, Kos Mewah), dan arsitektur `WORLD_ZONES` + `INTERIOR_REGISTRY` (Jalan 2D + semua interior menuju 3D swap-and-dispose).
- **Keputusan Scope Resmi (Out-of-Scope)**: **Dekorasi kamar manual & Upgrade hardware PC modular / Unboxing 3D resmi DICORET** (terlalu berat & tidak sejalan dengan fokus hustle/properti Jalan Melati di Three.js). Untuk progres visual kamar nanti, cukup **swap preset 1 ruangan utuh** (`Standar` → `Mewah`).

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
| TECH-02 | Saldo awal masih mode testing `99999000000` | Hardcoded untuk testing prototipe | **Selesai (Tahap 1 Demo)** — Default `DEFAULT_USE_TESTING_BALANCE = false` di `src/config/game-config.js` (saldo prod 650k/350k/150k; gunakan `?dev=1` untuk testing Rp 99M) |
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
### Checkpoint #4 — 2026-12-23 (Boot/FOUC Fix + Gulet Jalanan Langsung di Luar Kos 2D)
- **Selesai**:
  - Memperbaiki bug layar putih FOUC & stuck loading screen (`e16b5a8`): `<link rel="stylesheet">` dipindah ke `<head>` `index.html` + critical pre-paint style + `startGameApp()` jalan begitu DOM siap tanpa menunggu `window.load`.
  - **Menghapus arena battle terpisah** (`#street-brawl-overlay` & `brawl-3d-stage.js`) dan menggabungkan pertarungan langsung ke **Jalan Melati 2D** lewat modul baru `src/scenes/combat/street-combat-2d.js` + `src/scenes/combat/street-brawl.js` (diringkas 2.062 -> 455 baris) + `src/scenes/street/street-2d-renderer.js`:
    - Tombol **Pukul (`J`)** & **Tendang (`K`)** bergaya Frosted Glass terpasang langsung di kanan-bawah luar kos 2D (`#sm2d-btn-punch`, `#sm2d-btn-kick`, otomatis tersembunyi saat naik motor).
    - Pemain bisa bebas memukul & menendang kapan saja di trotoar memakai animasi asli karakter (`Bang Udin`, `Sawit Man`, `Legenda Owi`).
    - Begitu NPC (`Warga Lokal`, `Karyawan`, `Pemulung`) terkena pukulan/tendangan (atau lewat tombol **Ajak Ribut** / gagal **Nyopet**), NPC langsung masuk ke **Gulet Jalanan** di tempat tanpa pindah layar — mengejar, ancang-ancang *telegraph*, memukul/menendang balik, recoil, KO, drop loot, dan anti-softlock IGD RS Melati jika pemain tumbang.
    - Dilengkapi top-center live HUD (`#sm2d-combat-hud` + tombol `Kabur`), mini HP bar di atas kepala NPC, hitstop, screen shake, percikan impact, dan angka damage melayang.
- **Terverifikasi**:
  - `npm.cmd run build` lulus dalam **4,16 detik** (83 modul tertransformasi, bundle JS utama turun menjadi **992 KB** / gzip **291,6 KB**).
  - Verifikasi visual langsung lewat screenshot Chrome headless (`verify_street_combat_2d.png`): **0 error console/HTTP**, `#street-brawl-overlay` terhapus total, tombol Pukul/Tendang tampil rapi, pukulan Bang Udin langsung mengenai Warga Lokal (`CRIT 20!`), speech bubble `"Woi! Cari ribut lu?!"`, mini HP bar, dan top bar `GULET JALANAN` aktif mulus di atas jalanan 2D hidup.
- **Langkah Berikutnya (Tahap 4 & 5 — Polish Produksi, Kompresi GLB, Fitur Baru & Packaging Capacitor Android)**:
  1. Kompresi `.glb` (terutama `bang_udin.glb` 8,7 MB -> target < 2 MB via Meshopt/Draco + tekstur WebP) agar ukuran APK Android sangat ringan.
  2. Pembuatan preset grafis `LOW / MED / HIGH` untuk Android + pembersihan saldo testing saat rilis + pemasangan fitur baru (mis. **Zone 4 Pom Bensin**).
  3. Inisialisasi proyek Android Capacitor (`npm.cmd run cap:add:android`), konfigurasi `AndroidManifest.xml` (`sensorLandscape`), dan build APK.

### Checkpoint #5 — 2026-12-23 (Tahap 1 Demo Flow Polish)
- **Selesai**:
  - `src/config/game-config.js`: `DEFAULT_USE_TESTING_BALANCE = false` (default saldo produksi Easy 650k / Normal 350k / Hardcore 150k; `?dev=1` tetap aktifkan saldo Rp 99.999.000.000).
  - `src/scenes/room/character-controller.js`: menambah `G.getSelectedHeroName()` & `window.KosHeroName`.
  - `src/systems/sim-tick-and-wardrobe.js`: membersihkan perhitungan mati `cleanliness` drain/mood yang tidak terpakai + mengganti nama hardcoded `"Bang Udin"` di dialog **RS Melati** & **Polsek Melati** agar mengikuti karakter terpilih.
  - `src/systems/survival-core.js` + `src/systems/meals-and-interactions.js`: menambah **hook pembuka Hari ke-1** (toast + notif WhatUp Ibu Kos soal target sewa Hari ke-7) saat keluar modal difficulty & reset flag `day1HookShown` di `restartSim`, plus guard eksplisit `if (sim.day <= 1) return;` di `triggerDailyRandomEvent()`.
  - `src/systems/weather-and-social.js`: jeda tenang pagi Hari ke-1 (`< 12:00`) sebelum event jalanan acak muncul.
  - `src/ui/nota-icons.js`: judul `Buku Target` dinamis sesuai karakter terpilih + kartu teaser **`SEGERA` (Road to Juragan Kos: Zone 3 Pasar/Minimarket QRIS/Bank/Angkot, Beli & Sewain Kos Melati 04, Zone 4 SPBU & Balap Drag, Zone 5 Kos Mewah)**.
- **Terverifikasi**: `npm.cmd run build` lulus (6,85s, `dist/assets/index-Do-NXtj4.js` 997,84 kB / gzip 293,14 kB, PWA 27 precache entries). Unit check `game-config.js`: default `false` (`650000 / 350000 / 150000`), `?dev=1` `true` (`99999000000`).
- **Belum diuji runtime interaktif di browser**: tes main manual dari pilih karakter → difficulty → notif Hari ke-1 → Buku Target `[T]` → RS/Polsek.
- **Langkah Berikutnya**: **Tahap 2** (`WORLD_ZONES`, `INTERIOR_REGISTRY`, & ekonomi 2 kantong `Tunai` vs `Bank/QRIS`).

### Checkpoint #6 — 2026-12-23 (Tahap 2 Pondasi Skalabel)
- **Selesai**:
  - `src/config/world-zones.js`: registry data-driven `WORLD_ZONES` (`Zone 0–2` aktif, `Zone 3–5` siap diaktifkan: Pasar/Minimarket/Bank/Pangkalan Angkot, SPBU/Balap Drag, Kawasan Elite/Kos Mewah) + helper `getZoneDef`, `getActiveZones`, `getActiveZoneCount`, `getZoneNeighbors`, `getZonePreloadWindow`.
  - `src/config/interior-registry.js`: registry `INTERIOR_REGISTRY` (aturan bayar `cash`/`qris`/`qrisUnlockable`, `mode: '3d_room' | '2d_pov' | '2d_modal'`, `status`) + manajer lifecycle 1-renderer `register3DInterior`, `enterBuilding`, `disposeActive3DInterior` (aman RAM Android).
  - `src/systems/economy-wallet.js`: ekonomi 2 kantong `G.wallet` (`cash` Tunai vs `bank` Bank/KosPay/QRIS, `deposit`, `qrisUnlocked`) dengan adapter sinkronisasi penuh ke `G.sim.money` (`reconcileWithSim`, `pay`, `earn`, `withdrawCash`, `depositCash`, `loseCashOnly`, `getPaymentRules`, `unlockQrisFor`).
  - Integrasi minimal di `src/core/save-manager.js` (`anak_kos_wallet_v1`), `src/game/bootstrap.js`, `src/scenes/street/beat-drag-and-zones.js` (`switchWorldZone` memakai `getPovZoneAliases` & `disposeActive3DInterior`), dan `src/systems/meals-and-interactions.js` (`resetWalletForDifficulty` di `restartSim`).
- **Terverifikasi**: Unit test 16/16 lulus (`WORLD_ZONES`, `INTERIOR_REGISTRY`, split awal, blokir cash-only, QRIS, tarik tunai + admin fee, setor, risiko `loseCashOnly` menjaga Bank aman, rekonsiliasi legacy `G.sim.money`). `npm.cmd run build` lulus (`86 modules transformed`).
- **Belum diintegrasikan ke UI/toko**: HUD tampilan terpisah Tunai vs Bank, enforcement `G.pay()` per toko, dan Zone 3 (Pasar, Minimarket QRIS+ATM, Bank, Pangkalan Angkot) masuk **Tahap 3**.

### Checkpoint #7 — 2026-12-23 (QRIS Scan, Vehicle Rules, Copy Polish & Legacy Events Disabled)
- **Selesai**:
  - `src/systems/qris-payment-ui.js`: sheet konfirmasi bayar untuk semua 6 toko POV (`Tunai` di Bakso/Warung/Gorengan; `Tunai` vs **`Scan QRIS · KosPay`** manual dengan animasi laser + chime di Kopdes/MBG/Bengkel). Fixed `doneTimer` cleanup saat `Esc`/batal.
  - `src/systems/economy-wallet.js`: ikon minimalis `G.formatWalletPillsHTML()` & `G.syncModalWalletPill()` terpasang seragam di HUD kamar 3D, jalan 2D, 6 POV shop, RS Melati, Polsek Melati, dan Showroom Jaya. Tombol `3` membuka HP di mana saja (termasuk dalam toko POV) kecuali saat mengetik input / QRIS modal / combat.
  - `src/scenes/street/street-2d-renderer.js` & `street-2d-assets-and-hud.js`: wajib turun dari kendaraan sebelum masuk toko/kos & wajib dekat (`<= 140px`, zona sama) sebelum naik. Seluruh copy toast/UI dipangkas pendek ala game.
  - **Legacy Events dimatikan sementara** (`survival-core.js`, `weather-and-social.js`, `playable-events.js`): `triggerDailyRandomEvent()`, `DAILY_EVENTS`, `PlayableEventsSystem`, dan `PlayableEventsBatch2` dinonaktifkan dengan aman (no-op API) sambil mempertahankan `SocialSystem` (relasi 6 NPC & diskon), `WeatherSystem`, `SidewalkLifeSystem`, dan `TrafficVarietySystem`. Nanti dirancang ulang dari nol dengan misi logis + klaim hadiah interaktif.

### Checkpoint #8 — 2026-12-23 (Heat Dots Fix, Natural Weather, `AGENTS.md`, & Zero-Text Icon-Grid Backpack + Bagasi)
- **Selesai**:
  - `AGENTS.md`: aturan always-on proyek (tanya dulu kalau ambigu, uji 3 cek realisme dunia nyata, bahasa UI pendek ala game, cek handler aktif & CSS cascade, out-of-scope dekor/upgrade PC/cheat cuaca).
  - `src/scenes/combat/street-brawl.js` & `src/css/03_v19_outdoor_and_povs.css`: fix titik Heat `.on-1`/`.on-2`/`.on-3` agar menyala kuning/oranye/merah glow.
  - `index.html` & `src/systems/weather-and-social.js`: hapus tombol cheat ganti cuaca (`#soc-wx-cycle-btn`) agar cuaca alami.
  - `src/systems/backpack-system.js` (+ `save-manager.js`, `bootstrap.js`, `index.html`, `pov-shop-engine.js`): **Tas (4 slot) + Bagasi Kendaraan (+6 Motor / +12 Mobil)** ber-sprite asli tanpa teks di slot (`NOTA_CUSTOM_ICONS`, badge jumlah `×N`), tombol HUD (`#sm2d-btn-bag` & `#slot-bag`), shortcut `[B]`/`[I]`, pre-check `canCarryBundle` sebelum bayar, `Pakai`, `→ Kulkas` (saat di kamar), `→ Bagasi` / `→ Tas` (saat dekat/naik kendaraan), & simpan ke `anak_kos_backpack_v1`.
- **Terverifikasi**: Unit test Backpack **8/8 lulus** (4 slot limit, blokir saat jauh dari motor, bundle check, akses bagasi saat dekat, consume stats, pindah kulkas, 12 slot mobil, max stack 9) + build hijau.

### Checkpoint #9 — 2026-12-23 (Cleanup Dead Code Unboxing & Tab PC/HP Mati)
- **Selesai**:
  - Hapus `src/systems/unboxing-3d.js` (1.904 baris) beserta import/call di `src/game/bootstrap.js` dan CSS/DOM `#unbox-vignette` + `#unbox-reveal-banner` (`index.html`, `src/css/01_base_legacy.css`). Helper `easeInOutCubic` yang masih dipakai animasi sampah di-inline ke `src/systems/meals-and-interactions.js`.
  - Hapus tab PC mati `#tab-shop`, `#tab-fun`, `#tab-sys` dari `index.html` (2.883 baris, -236 baris) serta handler mati KosMart/KosPlay/`[data-buy]`/`[data-fun]` di `src/systems/koswork-and-fridge.js`, `src/systems/meals-and-interactions.js`, dan blok PC di `hydrateKosArtUI()` (`src/systems/survival-core.js`).
  - Hapus app HP `kamar` dan cabang kategori mati (`hardware`/`furniture`/`decor`/`upgrade`) + tracker kurir di `src/systems/smartphone-os.js` (-140 baris).
  - Pangkas `initKosMartCarousel()` serta hydration `#tab-shop`/`#tab-fun` di `src/systems/catalog-and-upgrades.js` (**`animate()` & wallpaper KosOS tetap utuh**), dan hapus cek transit mati `isEquipmentInTransit()`.
- **Terverifikasi**: 0 referensi yatim di `src/*.js` & `index.html`, `51` file JS, `npm.cmd run build` exit 0 (`4.71s`, 87 modules, `index-*.js` 978,75 kB / gzip 286,17 kB, `index.html` 180,07 kB / gzip 34,06 kB, PWA 27 entries / 2.787,65 KiB).

### Checkpoint #10 — 2026-12-23 (Migrasi Penuh Ekonomi 2-Kantong `G.pay()` / `G.earn()`)
- **Selesai**:
  - Memperbarui `src/systems/economy-wallet.js`: tambah opsi `skipDailyStat` (agar pencairan pinjaman Kasbon tidak tercatat sebagai penghasilan harian) dan `allowSplit` (khusus tagihan besar **Sewa Kos** & **Showroom** agar tidak softlock saat saldo total cukup tapi terbagi 2 kantong).
  - Migrasi seluruh titik aktif ke API terpusat: `KosWork` (→ `bank`), `KosMart HP` (`qris`-only), `Wi-Fi Kos` (`qris`/`cash`), `Refuel BBM` (`cash`/`qris`), `Buku Target` (→ `bank`), `Wardrobe` (`qris`/`cash`), `RS Melati` (`cash`/`qris`), `Polsek Melati` (`lostfound` → `cash`, `SKCK` & denda `cash`/`qris`), `Showroom Jaya` (`qris`/`cash` + `allowSplit`), `KosJek` 2D & 3D (ongkos dasar → `bank`, tip/bonus → `cash`), `Nyopet` (→ `cash`), `Sewa Kos` (`qris`/`cash` + `allowSplit`), `Kasbon` (cair → `bank` + `skipDailyStat`, lunas `qris`), fallback `#modal-street-shop`, serta **risiko jalanan** (`loseCashOnly`: kalah gulet & pingsan/UGD hanya memotong `Tunai`, saldo **`Bank` aman**).
  - Bugfix pasca-cleanup: kembalikan `const safeMood` di `syncWin98Tray()` (`src/systems/meals-and-interactions.js`) yang sempat memicu `ReferenceError` saat boot.
- **Sisa sengaja dibiarkan**: event legacy nonaktif (`playable-events.js`, `weather-and-social.js`, `survival-core.js` `triggerDailyRandomEvent`), panel dekor/upgrade mati (`catalog-and-upgrades.js`), serta `pov-shop-engine.js:485` (sudah di dalam `_povCheckout` yang dikontrol `qris-payment-ui.js`).

### Checkpoint #11 — 2026-12-23 (Fix Backpack Flicker, Interactive Stat Popup, & 9 Unique 3×3 Sprites)
- **Selesai**:
  - `src/systems/backpack-system.js`: shell `.kb-card` dibuat 1× (zero rebuild/re-animate `kbSlideIn` saat klik slot/`Pakai`/`→ Kulkas`/`→ Bagasi`/`Buang`), signature cache DOM.
  - Tambah pratinjau chip stat di dock aksi + floating popup interaktif `.kb-fx-pop` (nilai aktual naik/turun/penuh, sprite, `→ Kulkas`, `→ Bagasi`, `-1 Buang`) + badge `.kb-qty.pop` + toast rincian stat.
  - Generate sprite sheet 3×3 cat air/pensil warna khas Indonesia, dipotong dengan Python PIL (border flood-fill transparan) menjadi 9 WebP unik `192×192` di `public/game-assets/images/bag_*.webp`: `bakso`, `gorengan`, `mbg_box`, `mie`, `kopi`, `minyak`, `beras`, `telur`, `susu` (`snack` legacy → `bag_gorengan.webp`, `air` tetap botol air).
  - `src/scenes/shops/pov-shop-engine.js`: `Gorengan` → `gorengan`, `MBG` takeaway → `mbg_box`, `Kopdes Minyak` → `minyak`, `Kopdes Beras` → `beras` + `telur` + `susu`, `Warung Telur` → `telur` + `gorengan`.
  - **Sheet #2 (3×3)**: tambah 9 WebP unik lagi (`bag_es_teh`, `bag_mie_ayam`, `bag_bakso_kuah`, `bag_pisang_goreng`, `bag_bakwan`, `bag_tahu_isi`, `bag_mb_ayam`, `bag_mb_sayur`, `bag_mb_buah`) + `mb_nasi` (`img_eaa9df2d57cdf8.webp`) sehingga **seluruh 19 item menu bungkus** di `Bakso`, `Gorengan`, `MBG`, `Warung`, dan `Kopdes` punya ikon **dan efek stat** 1:1 realistis (mis. **Es Teh Manis** = `+4% Lapar, +6% Mood, +15% Energi`, tidak lagi berubah jadi Bakso!).

### Checkpoint #12 — 2026-12-23 (Daftar Lengkap 21 Item Kulkas & Storage Eksak `anak_kos_fridge_items_v1`)
- **Selesai**:
  - `src/systems/backpack-system.js`: pisahkan sprite alias legacy `snack` (`Sando & Puding` → `img_e8a2abb7f6cf4e.webp`) sehingga **21/21** `CARRY_ITEMS` memiliki sprite unik (**0 duplikat**). Tambah penyimpanan eksak `G.sim.fridgeItems` (`anak_kos_fridge_items_v1`) beserta API `getFridgeItemQty`, `consumeFromFridge`, `takeFridgeToBag` — item baru yang dipindah lewat `→ Kulkas` tidak lagi tercampur ke `baksoBungkus`/`snack`/`susu`.
  - `src/systems/koswork-and-fridge.js`: tambah panel kaca samping kanan `#fridge-catalog-panel` di dalam `#fridge-hud` berisi daftar lengkap semua 21 item game (urut stok ada di atas, filter `Semua` / `Ada Stok`, sprite unik, qty, chip stat, tombol **`Pakai`** + **`→ Tas`**) sambil menjaga inspeksi 3D rak kulkas tetap utuh.

### Checkpoint #13 — 2026-12-23 (Zona 4 Aktif, Angkot 04 & Fix Ban, 9 Ikon Baru Bersih, Masak + Cutscene 3D, & inZOI Glass Audit)
- **Selesai**:
  - **Fondasi Zona Dinamis**: `src/config/world-zones.js` (194L) mengaktifkan **`id: 3` (`Zona 4/4 · Pasar & Bank`)** + helper terpusat `getZoneBgImage()`, `getZoneNightGlowXs()`, `buildSm2dZonesFromWorld()`, `STREET_BLOCKING_MODAL_SELECTOR`, `isStreetBlockingModalOpen()`. Seluruh referensi statis `zone2FullBg`, `1280 * 3`, dan off-by-one KosJek (`Zona ${zone + 1}`) dibersihkan di `street-2d-assets-and-hud.js`, `street-2d-renderer.js`, `street-3d-and-missions.js`, `beat-drag-and-zones.js`, `weather-and-social.js`, `street-brawl.js`, `street-combat-2d.js`, `android-webview.js`, `sim-tick-and-wardrobe.js`.
  - **Showroom Jaya — Angkot 04 & Fix Roda Bolong** (`src/systems/showroom-jaya.js`, 1.113L): tambah `Angkot Mikrolet 04` (`Rp 950.000` / `DP Rp 285.000` + SKCK) memakai **sprite WebP asli** dari `TrafficVarietySystem` (`img_f2a8edf9ca470b.webp` + roda `img_2ba094741f3e10.webp`). Tambah `tryBuildCompositeThumb()` (roda di belakang body) untuk `angkot`, `nmax`, dan `brio` sehingga kartu Showroom tidak lagi bolong tanpa ban.
  - **Aset Zona 4 & 9 Ikon Baru Bersih (`551` gambar total, `27` `bag_*.webp`)**: `zone3_full_bg.webp` (typo papan `"ATN"`→`"ATM"` diperbaiki pixel-clean), `pov_pasar_melati.webp`, `pov_minimarket.webp`, `pov_bank_melati.webp` (minor blur label kecil `Potate Chipe` & passbook belum di-regen karena HTTP 503). 9 ikon WebP transparan `192×192` dipotong via flood-fill 4-pass + peel bayangan bawah + bersihkan kantong terkurung (`bag_pasar_sayur`), terverifikasi bersih di latar gelap.
  - **Zona 4 Fullscreen Interactive POV** (`src/systems/zone4-hub.js`, 1.023L): ditulis ulang dari modal kotak tengah menjadi **fullscreen `100vw×100dvh`** bergaya `#v19-mbg-ui` (**0 hover wireframe box**, `--ig-*` frosted glass, stem/dot cards): **Pasar Melati** (5 bahan segar, Tunai), **Minimarket 24 Jam** (7 item + ATM `Rp 3.500`), **Bank Melati** (Mutasi, Deposito `+0,5%/hari`, ATM `Rp 0`), **Pangkalan Angkot 04** (syarat punya Angkot, 3 rute timing bar → Tunai). Hapus `[data-atm-act]` dari HP KosPay (`smartphone-os.js`) dan arahkan hint `qris-payment-ui.js` ke ATM/Bank Zona 4.
  - **Fix Tombol `Beli` & Taruh Tas Zona 4**: ubah pemanggilan `G.canCarryBundle(...)` (yang aslinya tuple → boolean) ke `G.canCarryItem(item.id, 1)` + samakan argumen `G.openPaymentPicker({ shopKey, shopName, itemName, amount, allowed, onPaid })` + ekspor `G.saveWallet` & `G.pushWalletTx`.
  - **Sistem Masak Kompor Induksi & Cutscene Makan 3D** (`src/systems/cooking-system.js`, 449L): 7 bahan mentah bertanda `raw: true` (dilarang dimakan mentah di Tas/Kulkas, arahkan ke `Masak`). Tambah 6 resep & 6 item `cooked: true` `bekal_*` (`CARRY_ITEMS`: **36 total = 30 unik + 6 `bekal_*`**). Konsumsi lintas Tas→Bagasi→Kulkas + `kWh` + energi; opsi **`Makan`** memicu cutscene masak → duduk makan 3D (`room-cutscenes.js` `customRecipe`) tanpa memotong stok `G.sim.mie`/`telur` lama.
  - **Audit inZOI Glassmorphism**: bersihkan warna biru tua web statis (`#0f172a`, `#1e293b`, `#1e3a8a`, `#0284c7`, `rgba(15,23,42)`) ke token `--ig-*` resmi di `zone4-hub.js`, `cooking-system.js`, `index.html`, `02_hybrid_modern_hud.css`, `03_v19_outdoor_and_povs.css`, `04_v20_social_minigames_duel.css`, `inzoi_glass_uikit.css`. Tersisa 1 badge kecil sengaja dibiarkan: `#social-modal .v20-npc-ic-badge.is-sky { background: #0284c7; }` (`04_v20_social_minigames_duel.css:276`).
- **Terverifikasi Otomatis**: `npm.cmd run build` exit 0 (89 modules, `index-JZzOriU-.js` 1.070,34 kB / gzip 309,19 kB, `index-B3LZRinG.css` 760,05 kB / gzip 109,76 kB, PWA 27 entries / 2.879,82 KiB); unit test Zona 4, Beli→Tas, Deposito/ATM, & Cooking System lulus (`ZONE4_ALL_TESTS_PASS`, `BUY_TO_BAG_TEST_PASS`, `COOKING_ALL_TESTS_PASS`); verifikasi `CARRY_ITEMS=36` (`30` non-cooked unik + `6` cooked, `7` raw), `JS=53`, `IMGS=551`, `BAGS=27`.
- **Belum Diverifikasi Visual di Browser/HP**: hard-refresh (`Ctrl+Shift+R`) dan cek langsung fullscreen POV Zona 4 (`Pasar`, `Minimarket`, `Bank`, `Angkot`), 0 hover box, tombol `Beli` → masuk Tas, modal Kompor Induksi + cutscene makan di meja 3D, thumbnail roda Showroom (`Angkot`, `N-Max`, `Brio`), serta sisa cek visual Checkpoint #12 (`#fridge-catalog-panel`, `#sm2d-objective-chip`, `#sm2d-btn-phone`, titik Heat).

### Checkpoint #14 — 2026-12-24 (Minigame Angkot 2D, Zona 5 SPBU & Drag 402M, Bore Up Per-Kendaraan, Lalu Lintas Lengkap & Pencahayaan 24 Jam Kontinu)
- **Selesai**:
  - **Minigame Narik Angkot 04** (`src/systems/angkot-minigame.js`, 1.837L): Canvas 2D *side-scrolling* layar penuh dengan panorama *seamless* `angkot_seamless_pano.webp` (`2740×720`), Gas/Rem/Mundur + Klakson `TIN!`, 3 penumpang realistis (`angkot_pax_*.webp`), tiang halte di tepi kiri, chip bertingkat, bayangan 3 lapis, HUD inZOI Arc RPM, **15 jenis kendaraan lalu lintas acak** (6 motor drag + semua mobil Showroom) & **7 motor penghalang acak**, serta pencahayaan 24 jam kontinu.
  - **Zona 5 Aktif (`id: 4` · `Zona 5/5 · SPBU & Drag`)** (`src/systems/zone5-hub.js`, 1.144L + `world-zones.js`, `interior-registry.js`, `street-2d-assets-and-hud.js`, `index.html`, `sim-tick-and-wardrobe.js`, `bootstrap.js`):
    - **SPBU Melati** (Pertalite & Pertamax `+6%` Drag, konfirmasi `Tunai`/`QRIS`, animasi dispenser).
    - **Arena Drag 402M** khusus motor (pemain mengendarai motor & karakter aslinya; 6 mob lawan LV 1–6 memakai `drag_body_*.webp` + `drag_wheel_*.webp?v=7` zero-glow hasil BFS crop & koordinat `v7` terverifikasi zoom 3× di body polos + `drag_thumb_*.webp?v=7`).
    - **Rebalance Anti-Bocor**: AI lawan 5-gigi sepadan pemain, *launch reaction* (`LAUNCH PERFECT!`), *False Start* `0.85s`, zona shift ketat `78–89% RPM`, **kuota resmi `3×/hari`**, dan hadiah Bank seimbang (`+Rp 20rb → +Rp 225rb` net).
  - **KosJek Sinkron 5 Zona** (`street-3d-and-missions.js`): 16 landmark Z1–Z5 + `pickFarDropoff()` (0 order 1-zona, jarak minimum `372m`, rata-rata `741m`) + tombol kontekstual `#z4-kosjek-btn` & `#z5-kosjek-btn`.
  - **Sistem Bore Up / Remap Per Kendaraan** (`src/systems/vehicle-mods.js`, 313L + `pov-shop-engine.js`, `index.html`, `03_v19_outdoor_and_povs.css`, `showroom-jaya.js`, `street-2d-renderer.js`, `nota-icons.js`): **Bore Up / Remap Stage 0–4** + **4 part Tune-Up** tersimpan terpisah per kendaraan (`anak_kos_vehicle_mods_v1`), switcher `‹ Nama Kendaraan ›` di Bengkel Jaya, harga otomatis menyesuaikan kelas kendaraan, migrasi 1× save lama khusus ke `beat`.
  - **Fix Posisi Duduk Karakter & Lalu Lintas Lengkap**: posisi duduk `legenda_owi` & `sawit_man` dinaikkan sinkron di `street-2d-renderer.js` & `showroom-jaya.js`; lalu lintas jalanan (`playable-events.js`, `street-2d-assets-and-hud.js`, `street-2d-renderer.js`) dinaikkan ke 11 slot lintas 5 zona dengan **semua 6 motor drag & semua 6 mobil Showroom**.
  - **Pencahayaan 24 Jam Kontinu** (`src/scenes/street/street-lighting-engine.js`, 503L): 12 keyframe siklik 00:00–24:00 (*smoothstep* + *visual clock glide*), multi-pass `multiply` + `screen`, bintang, bulan, *god rays*, semburat fajar/maghrib, kerucut lampu jalan + refleksi aspal basah hujan, serta sorot lampu & sudut bayangan kontinu untuk semua kendaraan & karakter.
  - **Dokumentasi & Rules Sinkron**: `MAP.md` (`57` file JS, `2.932` baris `index.html`, `578` gambar) & `AGENTS.md` (aturan anti-bug poin `#25–#33`).
- **Terverifikasi Otomatis**: `npm.cmd run build` exit 0 (`93 modules`, `index-DjPtS2JE.js` `1.189,70 kB` / gzip `345,72 kB`, PWA `27 entries` / `3000.84 KiB`); lulus unit test `PER_VEHICLE_BOREUP_AND_DRAG_TESTS_PASS`, simulasi fisika 60 FPS Drag 6 LV × 9 build, `STREET_LIGHTING_TESTS_PASS`, `KOSJEK_SYNC_PASS`, `ANGKOT_ALL_VEHICLE_ASSETS_OK`, & `ALL_SHOWROOM_CAR_ASSETS_OK`.

### Checkpoint #15 — 2026-12-24 (Audit QA Menyeluruh & Perbaikan 9 Bug Ekonomi/Save/Escape)
- **Selesai**:
  - **Fix SPBU & Arena Drag 402M (`src/systems/zone5-hub.js`)**: panggil `G.pay()` di dalam `onPaid(method)` (sebelumnya gratis), commit sisa bensin bila modal ditutup di tengah animasi (`clearFillTimer(true)`), cegah overcharge preset BBM saat ruang tangki `< presetPct`, cek jam buka `G.v17IsLandmarkOpen('drag_paddock')` di tombol switch SPBU→Drag, fix warna pill dompet via `G.syncModalWalletPill`, & tambah `resetDragStats()`.
  - **Fix Deposito Bank Melati & Setoran Angkot (`src/systems/economy-wallet.js`, `src/systems/zone4-hub.js`)**: tambah `moveToDeposit()` & `withdrawFromDeposit()` dengan `syncSimMoney()` langsung (menutup glitch uang ganda saat setor & hilang saat cair), perbaiki `G.earn(..., { to: 'cash' })` pada Angkot 04 (+ guard defensif `opts.to || opts.pocket`).
  - **Fix `restartSim()`, `triggerFaint()`, & `save-manager.js`**: daftarkan `anak_kos_fridge_items_v1`, `anak_kos_vehicle_mods_v1`, dan `anak_kos_drag_v1` ke `LEGACY_SAVE_KEYS` (`16` key); tambah `G.resetBackpack()`, `G.vehicleMods.resetAll()`, & `G.zone5Hub.resetDragStats()` di `restartSim()`; tutup QRIS/Tas/Kompor/Zona 4/Zona 5 di `triggerFaint()`.
  - **Fix Urutan `Escape` & UI Minor**: prioritaskan `QRIS → Tas → HP → Panel Z4 → Modal Z4/Z5/POV`, daftarkan `#angkot-mg-root.open` di `STREET_BLOCKING_MODAL_SELECTOR`, & bersihkan kartu `SEGERA` usang di `src/ui/nota-icons.js`.
  - **Sinkron Dokumentasi & Rules**: perbarui `MAP.md` (jumlah baris, API baru, `#angkot-mg-root`, urutan `Escape`) & `AGENTS.md` (checklist anti-bug `#34–#38`).
- **Terverifikasi Otomatis**: `npm.cmd run build` exit 0 (`93 modules`, `5.03s`, `index-DMkSh48a.js` `1.193,61 kB`); uji live Chrome headless (`dist/`) **9/9 PASS** dengan `0` exception, `0` console error, `0` HTTP error.

### Checkpoint #16 — 2026-12-24 (Perbaikan 8 Bug Lanjutan: SmartKos, Stack `Escape`, Shortcut Minigame, SPBU Mobil, `restartSim`, & `triggerFaint`)
- **Selesai**:
  - **SmartKos Kompor (`src/systems/smartphone-os.js`)**: ubah `G.toggleStove()` → `G.toggleStove(true)` pada tombol `Hemat` & tile `Kompor Induksi` agar benar-benar toggle ON/OFF tanpa memunculkan modal Masak (termasuk saat di luar kos).
  - **Stack `Escape` & Guard Shortcut (`smartphone-os.js`, `cooking-system.js`, `backpack-system.js`, `showroom-jaya.js`, `sim-tick-and-wardrobe.js`, `weather-and-social.js`, `nota-icons.js`)**: tambah `e.stopImmediatePropagation()` + cek lapisan atas (`#qris-pay-backdrop.open`, `#kos-bag-backdrop.open`, `G.phoneState.open`) pada `Escape` di HP, Kompor, Showroom, RS Melati, Polsek, Social, dan Buku Target; blokir shortcut `3`, `B`/`I`, `T`, `R` saat `#angkot-mg-root.open`, `#z5-drag-layer.open`, atau `G.streetCombat` aktif; masukkan modal Tas/Kompor/Zona 4–5 ke `_anyOverlayOpen`.
  - **SPBU & Arena Drag 402M (`src/systems/zone5-hub.js`)**: tampilkan nama kendaraan aktif sebenarnya di meteran SPBU (tidak fallback `"BeAT Drag Kos"` saat naik mobil), ganti inline grid 6 kolom ke `.z5-rival-grid` responsif (`3×2` di `<= 760px`), cek jam buka `drag_paddock` di `startDragRace()`, dan reset `gasHeld = false` di awal balapan + `window.blur`.
  - **Full Reset `restartSim()` & Cleanup/Rollover `triggerFaint()` (`meals-and-interactions.js`, `showroom-jaya.js`, `sim-tick-and-wardrobe.js`, `weather-and-social.js`, `nota-icons.js`)**: tambah `ShowroomSystem.resetAll()`, `resetPolsekState()`, reset `G.vehicleState` (`fuel=100`, `pertalite`, `parkedZone=0`), Heat `0`, dan KosJek pada `restartSim()`; tutup langsung POV Shop/Showroom/RS/Polsek/Social/Wardrobe/Buku Target saat `triggerFaint()` + jalankan rollover harian penuh saat bangun pagi di RS Melati.
- **Terverifikasi Otomatis**: `npm.cmd run build` exit 0 (`93 modules`, `7.94s`, `index-ApHvduWJ.js` `1.199,95 kB`); uji live Chrome headless (`dist/`) **8/8 PASS** dengan `0` exception, `0` console error, `0` HTTP 404.

### Checkpoint #17 — 2026-12-24 (Perbaikan 13 Bug Menyeluruh: Anti-Pingsan Minigame, Rollover Tengah Malam & Anti-Skip Sewa, Leasing Angkot, Overflow Bagasi, Stack Escape/z-index, & Konfirmasi Bayar)
- **Selesai**:
  - **Anti-Pingsan Tengah Minigame & Masak (`sim-tick-and-wardrobe.js`, `zone5-hub.js`, `zone4-hub.js`, `cooking-system.js`)**: jeda `tickSimulation()` saat `#z5-drag-layer.open`, `#angkot-mg-root.open`, `#qris-pay-backdrop.open`, atau `G.kitchenCutscene.active`; perketat syarat energi Drag/Angkot/Bekal ke `> cost` dan clamp `Math.max(1, ...)` saat eksekusi.
  - **Rollover Harian Tengah Malam & Anti-Skip Sewa (`meals-and-interactions.js`, `sim-tick-and-wardrobe.js`, `koswork-and-fridge.js`)**: buat `G.onPassiveDayAdvance(daysPassed)` agar pergantian hari di jam `24:00` maupun proyek KosWork tetap menjalankan bunga deposito, cicilan Showroom, cuaca, sosial, tagihan Wi-Fi, Heat -1, dan pengingat Sewa; ubah cek sewa dari `day % rentCycle === 0` ke `day >= nextRentDay` agar begadang lewat Hari ke-7 tidak bisa melompati sewa.
  - **Angkot Sitaan & Bagasi Mobil→Motor (`showroom-jaya.js`, `zone4-hub.js`, `backpack-system.js`)**: `ShowroomSystem.hasAngkot()` mengecek `!repoHeld` (+ pesan khusus `"Angkot Dititip Leasing"` di Pangkalan); tab Bagasi tetap merender slot overflow (`Math.max(maxS, arr.length)`) saat ganti dari mobil 12 slot ke motor 6 slot agar barang tidak tersembunyi.
  - **Stack `Escape` / `z-index`, SPBU Switch, Konfirmasi Bayar, `window.blur`, & Kulkas Basi (`qris-payment-ui.js`, `showroom-jaya.js`, `smartphone-os.js`, `backpack-system.js`, `zone5-hub.js`, `angkot-minigame.js`, `street-2d-renderer.js`, `street-2d-assets-and-hud.js`, `01_base_legacy.css`)**:
    - Tambah opsi `allowSplit` (`Gabungan Bank + Tunai`) di `G.openPaymentPicker()` dan wajibkan konfirmasi bayar pada Showroom Jaya & KosMart HP.
    - Urutan `Escape` selaras visual `QRIS (99990) → HP (2200) → Modal Z3 (1200–1650) → Tas (950)`; blokir `B`/`I` saat modal ber-`z-index` lebih tinggi terbuka.
    - Panggil `clearFillTimer(true)` saat klik switch SPBU→Arena Drag; tambah `window.blur` reset di Angkot & Jalan 2D; basi kulkas saat `0 kWh` ikut membasikan bahan segar di `G.sim.fridgeItems` (bahan kering aman); hapus nama hardcoded `"Bang Udin"` di Showroom; perbarui toast bensin kosong ke SPBU Melati Zona 5; turunkan `z-index` `#health-status-pill` ke `435`; dan rapikan `restartSim(openDiff)` (tutup Jalan 2D/modal + reset `nextRentDay`).
- **Terverifikasi Otomatis**: `npm.cmd run build` exit 0 (`93 modules`, `5.60s`, `index-BfKHFE5O.js` `1.207,51 kB`, `index-Miqx0Ght.css` `761,26 kB`, PWA `27 entries` / `3018.24 KiB`); uji live Chrome headless (`dist/`) **11/11 PASS** (+ 2/2 verifikasi string statis = **13/13 tuntas**) dengan `0` HTTP error, `0` console error, `0` exception.

### Checkpoint #18 — 2026-12-24 (Upgrade Pencahayaan Optik Lampu Semua Motor, Mobil & Lampu Jalan 2D)
- **Selesai**:
  - **Engine Pencahayaan Kendaraan 2D Terpusat (`src/scenes/street/street-lighting-engine.js`)**:
    - Kalibrasi koordinat presisi kaca lampu depan & belakang (`VEHICLE_LAMP_SPECS`) untuk seluruh **19 jenis motor & mobil** (BeAT, N-Max, Vario Drag, Aerox Drag, Angkot 04, Brio, Avanza/MPV, BMW M4, Porsche 911, Lamborghini Huracán, Pikap, Sedan, Motor, & 6 Motor Drag traffic) dengan 3 suhu warna realistis (`halogen` 3600K hangat, `led` 5800K putih modern, `xenon` 6500K crisp).
    - **Tekstur Sorot Volumetrik Offscreen (`getOpticalBeamTexture`)**: pra-render 1× per suhu warna dengan profil *low-beam projector cut-off* (atas agak datar, bawah menukik halus ke aspal), *asymmetric Gaussian feathering* & *inverse-square falloff* ke `0` (0 tepi oval/segitiga tajam, ringan 60 FPS Android).
    - **Deferred Post-Multiply Lighting Pass**: seluruh sorot lampu, pantulan kolam aspal (+ kilau aspal basah hujan), inti kaca lampu + kilat anamorfik mikro, serta lampu rem/belakang merah rubi dirender **sesudah** pass penggelapan `multiply` (`fgMul`) sehingga cahaya tetap jernih di senja/malam (tidak lagi kusam kecokelatan).
    - **Penghalusan Kerucut Lampu Jalan (`getStreetLampConeTexture`)**: kerucut lampu jalan turut diganti tekstur Gaussian lembut tanpa sisi segitiga tajam.
  - **Integrasi Penuh Lintas Modul**: mengganti seluruh kode lampu elips/trapesium lama di `src/systems/showroom-jaya.js` (sekaligus mematikan lampu saat kendaraan diparkir `withRider === false`), `src/scenes/street/street-2d-renderer.js`, `src/systems/playable-events.js` (`TrafficVarietySystem`), dan `src/systems/angkot-minigame.js` (termasuk lampu rem menyala lebih terang saat mengerem).
  - **Sistem Konsumsi BBM Kontinu Realistis (`street-2d-renderer.js`, `street-2d-assets-and-hud.js`, `street-3d-and-missions.js`, `zone5-hub.js`)**: BBM kini berkurang halus tiap frame berdasarkan jarak tempuh (Pertalite RON 90 = `5,0%/map`, Pertamax RON 92 = `2,5%/map` irit 2×, dikalikan efisiensi Injeksi/Bore Up), simpan-muat `fuelOctane` ke `anak_kos_beat_drag_v1`, dan indikator bar biru Pertamax di HUD jalan 2D.
- **Terverifikasi Otomatis**: `npm.cmd run build` exit 0 (`93 modules`, `6.57s`, `index-Cdzre4qY.js` `1.212,87 kB`); verifikasi visual screenshot langsung Chrome headless pada **Vario 125 Drag (Senja)**, **BeAT Drag (Malam)**, **N-Max 155 (Malam)**, **Angkot 04 (Malam)**, **BMW M4 & Lamborghini Huracán (Hujan Malam)** + lalu lintas — **0 exception**, 0 tepi oval keras, posisi lampu presisi di kaca lampu depan & belakang.
