# Anak Kos Survival Simulator — Full Asset & Source Package (v20.3.1)

Paket lengkap ini siap langsung dibuka & dikembangkan di **Antigravity (agy)** / Vite / Electron / Capacitor menjadi project game modular.

## Struktur Folder

- `index.html` — Build standalone terbaru **v20.3.1** (langsung bisa dibuka & dimainkan di browser).
- `src/css/` — Stylesheet UI Kit modular (`inzoi_glass_uikit.css`, `inzoi_light_os_uikit.css`).
- `src/js/` — Seluruh blok script game yang sudah dipisah (`script_01.js` s/d `script_12.js`) biar gampang di-refactor jadi ES modules.
- `assets/models_3d/` — **10 model 3D `.glb`** siap pakai di Three.js / Blender / Unity / Godot:
  - `characters/`: `bang_udin.glb`, `sawit_man.glb`, `legenda_owi.glb` (4 animasi NLA: `Idle`, `Walk` in-place, `FlyingKnee`, `HurricaneKick`)
  - `vehicles/`: `beat_drag.glb`
  - `buildings/`: `kos_building.glb`, `kos_minimalis.glb`, `warung_building.glb`, `kopdes_building.glb`, `dapur_mbg.glb`, `bengkel_building.glb`
- `assets/backgrounds/`
  - `pov_shops/`: 9 background POV 16:9 Zone 1–3 (`bakso`, `warung`, `gorengan`, `kopdes`, `mbg`, `bengkel`, `rs`, `polsek`, `showroom`)
  - `duel_arena/`: `brawl_stage_v203.webp` (stage 2.5D Gang Melati 1280×720)
  - `street_zones/`: Background 2D Jalan Melati Zone 0–2
- `assets/characters/` — Portrait, 2D outdoor (`idle`, 12-frame `walk`, `seated` motor), dan Street Brawl sprites (`flying_knee_00..15`, `hurricane_kick_00..15` + `frame_meta.json`) untuk **Bang Udin**, **Sawit Man**, dan **LegendaOwi**.
- `assets/enemies/` — Sprite & animasi lawan duel (`Warga Lokal`, `Karyawan`, `Pemulung`).
- `assets/npcs/avatars/` — 6 avatar NPC bulat (`joko`, `gorengan`, `warung`, `sari`, `hendra`, `dani`).
- `assets/vehicles/` — Seluruh sprite 9 motor & mobil (BeAT, N-Max, Vario 125 Drag, Aerox 155 Drag, Brio, Avanza, BMW M4, Porsche 911 GT3, Lamborghini Huracan) + velg zero-glow.
- `assets/items_and_ui/` — Item makanan/kulkas, ikon UI, dan sprite tambahan.

## Menjalankan & Build (Vite + PWA + Capacitor Android Landscape)

- **Dev Server (Web & tes HP di Wi-Fi sama)**: `npm run dev` (di PowerShell yang memblokir `.ps1`, pakai `npm.cmd run dev`)
- **Production Build (`dist/` + Service Worker PWA)**: `npm run build` (`npm.cmd run build`)
- **Preview Build Produksi**: `npm run preview` (`npm.cmd run preview`)
- **Bungkus ke Android APK (Capacitor)**:
  1. `npm run build`
  2. `npm run cap:add:android` *(sekali saja saat pertama kali)*
  3. `npm run cap:sync`
  4. `npm run cap:open` *(buka di Android Studio)*

> Build standalone lama v20.3.1 tersimpan utuh di `legacy/index.v20.3.1.standalone.html` sebagai *golden reference* selama migrasi modular berlangsung.

## Catatan Penting Pengembangan Lanjut
- Saldo testing saat ini diset `99999000000` (Rp 99.999.000.000) — tinggal kembalikan ke saldo normal per difficulty saat rilis produksi.
- Slot **Isi Bensin** sudah dilepas dari Bengkel Jaya Motor dan siap dipasang di **Zone 4 Pom Bensin**.
