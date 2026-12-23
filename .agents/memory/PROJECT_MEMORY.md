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
  - `src/css/` — Stylesheet berurutan sesuai cascade asli (`01_base_legacy.css` s/d `05_platform_android_landscape.css`, mempertahankan `inzoi_glass_uikit.css` & `inzoi_light_os_uikit.css`).
  - `src/engine/` — Bridge Three.js lokal (`three-globals.js`), dan nanti `AssetManager`, lighting/renderer, disposal.
  - `src/platform/` — Layer lintas platform Web + Android Landscape + PWA + Capacitor (`landscape-platform.js`).
  - `src/js/script_01.js` s/d `script_12.js` — Modul legacy hasil ekstraksi 1:1 dari v20.3.1 (akan dipecah bertahap di Tahap 2–3).
  - `assets/` — Aset terekstrak (`models_3d/` 10 GLB 26,4 MB, `backgrounds/`, `characters/`, `items_and_ui/`, `npcs/`, `vehicles/`, `enemies/`).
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
| TECH-02 | Saldo awal masih mode testing `99999000000` | Hardcoded untuk testing prototipe | Terjadwal di Tahap 3/4 (`DEV_MODE` config) |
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
- **Langkah Berikutnya (Tahap 3 — Pecah Modul per Domain)**:
  1. Ekstrak `src/config/game-config.js` (konstanta ekonomi, stat, `DEV_MODE` untuk memisahkan saldo testing `99999000000`).
  2. Ekstrak `src/core/` (`save-manager.js`, `audio-manager.js`, `event-bus.js`) & pecah `script_02.js` bertahap per sistem (Survival, 3D Kos, Jalan Melati 2D, POV Shops, Street Brawl).
