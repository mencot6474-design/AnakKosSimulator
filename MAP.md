# MAP.md — Peta Kode & Indeks Grep `Anak Kos Survival Simulator`

> **Tujuan file ini**: Satu peta terpusat supaya pencarian (`grep` / `rg` / `Select-String` / Ctrl+F) fitur, fungsi, state global `G.*`, API `window.*`, ID HTML, CSS, dan aset game **langsung ketemu dalam 1 langkah**.
>
> **Statistik Codebase**: **61 file JS modular (`src/`)**, 9 file CSS (`src/css/`), 1 shell HTML (`index.html`), 10 model 3D `.glb` (**4 aktif** di preloader: `bang_udin`, `sawit_man`, `legenda_owi`, `beat_drag`), **581 gambar `.webp/.jpg`** (termasuk **3 avatar cutout `avatar_*.webp`**, **27 sprite unik tas/kulkas `bag_*.webp`**, `zone3_full_bg.webp`, `zone4_full_bg.webp`, `angkot_seamless_pano.webp`, `drag_arena_pano.webp`, 3 `angkot_pax_*.webp`, 18 `drag_{body,wheel,thumb}_*.webp`, serta 3 `pov_*.webp`), dan **137 file audio CC0 1.0 (`8,37 MB`)** di `public/game-assets/audio/`.

---

## 1. Quick Lookup — Mau Edit Fitur Apa? Langsung Buka File Ini

| Fitur / Kata Kunci (Grep Tags) | File Utama | File Terkait (UI / CSS / HTML) |
| :--- | :--- | :--- |
| **Boot Preloader & GPU Warmup (`virtual:kos-preload-manifest`, `663` file aktif / `33,39 MB`, `Memuat...`, `ensureTexturedStandardMaterials`)** | `src/core/boot-preloader.js` | `vite.config.js` (SW `(?:\?.*)?$/i`, `maxEntries: 1500`), `src/engine/asset-manager.js`, `src/systems/sim-tick-and-wardrobe.js`, `index.html#loading-overlay` |
| **Menu Utama Live 3D (`Lanjutkan` via `startSavedSlot`, `Mulai Main`, `Slot Save`, `Pengaturan`, `Kredit By Didot duroo`)** | `src/ui/main-menu.js` | `src/css/06_main_menu.css`, `src/core/save-slots.js`, `src/ui/top-drawer.js` (`Simpan`/`Menu`) |
| **Save 3 Slot Lokal & Pengaturan Live (Resume *in-place* anti exit-fullscreen `modulesEqual`, Audio Bus, Kualitas 3D, Touch Controls, Ekspor/Impor JSON)** | `src/core/save-slots.js` | `src/core/save-manager.js`, `src/systems/audio-manager.js`, `src/systems/survival-core.js` |
| **Notifikasi Native Glass (`WhatUp`, `KosPay`, `KosJek`, Toast `data-tone` anti-wrap-clip, adaptif `2,2–3,6 dtk`, Event Harian, Widget HP)** | `src/css/07_notifications.css` | `src/systems/smartphone-os.js`, `src/scenes/room/room-decor-and-camera.js` (`showToast`), `src/ui/phone-os-icons.js` |
| **Saldo awal (`DEFAULT_USE_TESTING_BALANCE = false`), `?dev=1`, Difficulty, Path GLB** | `src/config/game-config.js` | `src/systems/survival-core.js`, `src/systems/economy-wallet.js` |
| **Zona Dunia (`WORLD_ZONES` `id: 0–4` aktif = `Zona 1/5–5/5`, `id: 5` rencana Elite) & Modal Blocker** | `src/config/world-zones.js` | `src/scenes/street/street-2d-assets-and-hud.js`, `src/scenes/street/street-2d-renderer.js`, `src/platform/android-webview.js` |
| **Registry Interior 3D/POV/Modal (`1 WebGLRenderer`, wajib `dispose()`)** | `src/config/interior-registry.js` | `src/scenes/street/beat-drag-and-zones.js`, `src/systems/zone4-hub.js`, `src/systems/zone5-hub.js` |
| **Dompet 2-Kantong (`Tunai` vs `Bank/QRIS`, `G.pay/earn/withdrawCash/depositCash/moveToDeposit/withdrawFromDeposit`, `allowSplit`, `skipDailyStat`)** | `src/systems/economy-wallet.js` | `src/core/save-manager.js` (`anak_kos_wallet_v1`) |
| **Modal Konfirmasi Beli & Scanner `QRIS · KosPay` Manual (`G.openPaymentPicker` + `allowSplit`, `G.closePaymentPicker` — wajib panggil `G.pay` di `onPaid`)** | `src/systems/qris-payment-ui.js` | `src/scenes/shops/pov-shop-engine.js`, `src/systems/zone4-hub.js`, `src/systems/zone5-hub.js`, `src/systems/showroom-jaya.js`, `src/systems/smartphone-os.js` |
| **Tas (4 slot) + Bagasi (+6/+12 + overflow `.overflow`) + Storage Kulkas Eksak (`36` item: `30` unik + `6` `bekal_*`, `7` `raw: true`)** | `src/systems/backpack-system.js` | `index.html#sm2d-btn-bag` (`L206`), `#slot-bag` (`L2020`), `anak_kos_backpack_v1`, `anak_kos_fridge_items_v1` |
| **Zona 4 Fullscreen POV Hub (`Pasar`, `Minimarket + ATM`, `Bank + Deposito`, `Pangkalan Angkot 04` + blokir sitaan `repoHeld`)** | `src/systems/zone4-hub.js` | `src/systems/angkot-minigame.js`, `src/config/world-zones.js`, `index.html#sm2d-pin-pasar` |
| **Minigame Narik Angkot 04 (Canvas 2D Seamless Pano, Klakson `TIN!`, 15 Traffic Acak, Lampu Rem Optik, `window.blur` reset)** | `src/systems/angkot-minigame.js` | `src/systems/zone4-hub.js`, `src/scenes/street/street-lighting-engine.js` |
| **Zona 5 Fullscreen Hub (`SPBU Melati` Pertalite `5%/map` / Pertamax `2,5%/map` & `Arena Drag 402M` Khusus Motor, LV 1–6, Kuota `3×/hari`)** | `src/systems/zone5-hub.js` | `src/systems/vehicle-mods.js`, `index.html#sm2d-pin-spbu`, `#sm2d-pin-drag_paddock` |
| **Modifikasi Bengkel Per Kendaraan (`Bore Up / Remap Stage 0–4` + 4 Part Tune-Up terpisah per kendaraan)** | `src/systems/vehicle-mods.js` | `src/scenes/shops/pov-shop-engine.js`, `index.html#v19-bengkel-ui`, `src/systems/showroom-jaya.js`, `anak_kos_vehicle_mods_v1` |
| **Pencahayaan 24 Jam Kontinu + Engine Lampu Optik 19 Kendaraan (`drawVehicleLights`, *deferred post-multiply*, Gaussian streetlamp cones)** | `src/scenes/street/street-lighting-engine.js` | `src/scenes/street/street-2d-renderer.js`, `src/systems/playable-events.js`, `src/systems/showroom-jaya.js`, `src/systems/angkot-minigame.js` |
| **Sistem Masak Kompor Induksi (`6` resep, konsumsi lintas Tas/Bagasi/Kulkas, `Makan` cutscene 3D / `Bekal`)** | `src/systems/cooking-system.js` | `src/scenes/room/room-decor-and-camera.js` (`toggleStove`), `src/scenes/room/room-cutscenes.js` (`customRecipe`) |
| **Audio Manager, SFX CC0 (86 key), Mesin Kendaraan Kontinu, AC Fan, BGM LoFi & Ambience 24 Jam / Malam Horor** | `src/systems/audio-manager.js` | `public/game-assets/audio/` (`manifest.json`, `LICENSE-CC0.md`), `src/game/bootstrap.js`, `src/scenes/street/street-2d-renderer.js`, `src/systems/zone5-hub.js`, `src/systems/angkot-minigame.js` |
| **Save / Load (`anak_kos_save_v17`, wallet, backpack), Reset, Export JSON** | `src/core/save-manager.js` | `src/systems/survival-core.js` (`saveStage4Progress`) |
| **Event Bus (`KosBus`)** | `src/core/event-bus.js` | `src/game/game-state.js` (`G` / `window.KosState`) |
| **Loader GLB & Gambar (`KosAssets`)** | `src/engine/asset-manager.js` | `public/game-assets/manifest.json` |
| **Urutan Boot & Main Loop (`animate`)** | `src/main.js`, `src/game/bootstrap.js` | `src/systems/catalog-and-upgrades.js` (`animate:L1345`), `src/systems/sim-tick-and-wardrobe.js` (`startGameApp:L1219`) |
| **Kamar Kos 3D — Dinding, Lantai, Kulkas, Dapur** | `src/scenes/room/room-architecture.js` | `src/scenes/room/kitchen-cafe-dining.js` |
| **Kamar Kos 3D — Kasur, Meja PC, Monitor, Langit Jendela** | `src/scenes/room/bedroom-furniture.js` | `src/scenes/room/room-decor-and-camera.js` |
| **Kamar Kos 3D — Lighting 24 Jam, Kamera Preset, Lampu, Toast** | `src/scenes/room/room-decor-and-camera.js` | `src/engine/env-map.js`, `src/engine/pbr-textures.js` |
| **Karakter 3D (Bang Udin, Sawit Man, Legenda Owi), Rig, Joystick, Pilih Karakter** | `src/scenes/room/character-controller.js` | `index.html#modal-char-select` (`L2845`) |
| **Cutscene Dapur, Tidur, Bangun Pagi, Spring-Arm Kamera** | `src/scenes/room/room-cutscenes.js` | `src/systems/meals-and-interactions.js` |
| **Jalan Melati 2D — Render Canvas, NPC Jalan, Gerobak, Mobil, Kontrol A/D/E/J/K & Analog Horizontal (`#sm2d-analog-pad`)** | `src/scenes/street/street-2d-renderer.js` | `src/css/03_v19_outdoor_and_povs.css`, `index.html#street-map-2d` (`L66`), `#sm2d-analog-pad` (`L332`) |
| **Jalan Melati 2D — Aset Sprite, Ganti Zona (0/1/2), Mode Jalan/Motor, HUD Luar, Guard Jemput/Antar KosJek & Kartu `#kj2d-offer-card`** | `src/scenes/street/street-2d-assets-and-hud.js` | `src/ui/outdoor-hud-sync.js`, `src/css/03_v19_outdoor_and_povs.css` |
| **Gulet Jalanan Langsung di Luar Kos 2D (Pukul `J`, Tendang `K`, AI Lawan, Zoom, HP Bar)** | `src/scenes/combat/street-combat-2d.js` | `src/scenes/combat/street-brawl.js`, `index.html#sm2d-combat-hud` (`L216`), `#sm2d-touch-right` (`L282`) |
| **Nyopet, Heat 1–3, Patroli Polisi, Bubble Warga, Sprite Attack & Musuh** | `src/scenes/combat/street-brawl.js` | `index.html#nyopet-overlay` (`L1205`), `#sm2d-npc-pill` (`L112`) |
| **Motor BeAT Drag, Audio Mesin, Asap Knalpot, BBM, KosJek Order (`G.isKosJekRidingVehicle` wajib naik kendaraan)** | `src/scenes/street/street-3d-and-missions.js` | `src/scenes/street/beat-drag-and-zones.js`, `src/systems/weather-and-social.js` (`KosJekProSystem` — pillion dewasa `BeAT 1.15` / `N-Max 1.02`) |
| **Ganti Zona Dunia (`switchWorldZone`: interior/street/pov) & Kuota MBG** | `src/scenes/street/beat-drag-and-zones.js` | `src/scenes/street/street-2d-renderer.js` |
| **6 POV Shop (Warung, Kopdes, MBG, Bakso, Gorengan, Bengkel — handler aktif `#v19-*-ui`)** | `src/scenes/shops/pov-shop-engine.js` | `index.html#pov-shop-overlay` (`L345`), `src/systems/qris-payment-ui.js`, `src/ui/shop-banners.js` |
| **Showroom Jaya (NMAX, Brio, Angkot 04, Kredit Kendaraan, Composite Wheel Thumbs)** | `src/systems/showroom-jaya.js` | `index.html#showroom-modal` (`L1829`) |
| **RS Melati (IGD/Berobat), Polsek Melati (SKCK/Patroli), Wardrobe/Skin 3D** | `src/systems/sim-tick-and-wardrobe.js` | `index.html#rs-melati-modal` (`L1257`), `#polsek-melati-modal` (`L1469`), `#wardrobe-modal` (`L2113`) |
| **Survival Core — Listrik PLN/kWh, Kasbon/Pinjol, Event Harian, Audio SFX** | `src/systems/survival-core.js` | `src/systems/sim-tick-and-wardrobe.js` (`tickSimulation:L17`) |
| **Makan di Meja, Sampah, Interaksi E/Prompt, Tidur (`G.canSleepNow` `22:00–05:59`), Rekap Hari (`#modal-day.is-recap/.is-rent/.is-danger`), Pingsan, Modal PC, Bunga Deposito Harian** | `src/systems/meals-and-interactions.js` | `index.html#modal-pc` (`L2362`), `#modal-day` (`L2807`), `src/scenes/room/room-cutscenes.js` (`startSleepCutscene`) |
| **KosWork (Puzzle Data/Banner/Code) & Kulkas 3D + Panel Daftar Item (`raw` → `Masak`, sembunyikan `cooked` qty 0)** | `src/systems/koswork-and-fridge.js` | `index.html#fridge-hud` (`L2170`), `#fridge-catalog-panel`, `src/ui/koswork-sidebar.js` |
| **Katalog Upgrade Kamar 3D (legacy data + `animate()` aktif)** | `src/systems/catalog-and-upgrades.js` | `src/ui/nota-icons.js` |
| **Smartphone OS (KosPay tanpa tarik/setor ATM, WhatUp, KosJek App, Notifikasi HP)** | `src/systems/smartphone-os.js` | `index.html#gta-phone-wrap` (`L2266`), `src/ui/phone-os-icons.js` |
| **Cuaca Alami (tanpa tombol cheat), Relasi Sosial Warga, KosJek Pro Visuals** | `src/systems/weather-and-social.js` | `index.html#social-modal` (`L1700`) |
| **Traffic Variety & Sidewalk Life (Event legacy dimatikan untuk redesign)** | `src/systems/playable-events.js` | `index.html#playable-event-modal` (`L1744`) |
| **Buku Target / Milestone Achievement (+ teaser Update Juragan Kos)** | `src/ui/nota-icons.js` | `index.html#buku-target-modal` (`L1675`) |
| **Android Landscape Lock, Safe Area, Back Button, Fullscreen** | `src/platform/landscape-platform.js` | `src/platform/android-webview.js`, `src/css/05_platform_android_landscape.css` |

---

## 2. Alur Boot & Eksekusi (`Entry → Loop`)

```text
index.html (CSS cascade di <head> + markup DOM + <script type="module" src="/src/main.js">)
  └─ src/main.js
       1. Import font lokal (@fontsource/* — 0 CDN)
       2. src/core/save-manager.js        → Patch localStorage & muat anak_kos_save_v17
       3. src/core/event-bus.js           → window.KosBus
       4. src/config/game-config.js       → GAME_CONFIG, DIFFICULTY_PRESETS, MODEL_PATHS
       5. src/engine/three-globals.js     → window.THREE (r128 + GLTFLoader + Reflector)
       6. src/engine/asset-manager.js     → window.KosAssets
       7. src/platform/landscape-platform.js → Orientation lock + Capacitor + safe-area
       8. src/game/bootstrap.js → bootGame()
            └─ Inisialisasi 22 modul domain secara berurutan ke shared state G (window.KosState)
       9. src/ui/* + src/platform/android-webview.js → Binding HUD & tombol Back Android
      10. startGameApp() (sim-tick-and-wardrobe.js) → Pause sim → runBootPreloader(G) (download & decode 663 aset aktif, mount karakter, warm PMREM, compile shader, touch 2D GPU) → finishBoot(): mulai RAF G.animate() → resume autoplay slot ATAU buka G.openMainMenu()
```

**Loop Utama (`animate()` di `src/systems/catalog-and-upgrades.js`)**:
- Skip saat `document.hidden === true` (hemat baterai/CPU HP).
- Saat **di dalam Kamar Kos 3D**: render Three.js `G.renderer.render(G.scene, G.camera)` + `tickSimulation(dt)` + `updateCharacter(dt)`.
- Saat **di luar kos 2D (`zone === 'street'`)**: pause shadow/render Three.js 3D → **wajib tetap jalankan** `G.tickStreetMap2D(dt)` (termasuk `G.streetCombat.tick(dt)` + `G.renderStreetMap2DCanvas()`) dan `G.tickNyopet(dt)`! (Jangan early `return` sebelum blok ini.)
- Saat **di dalam POV Shop (`*_pov` / `pov-shop-active`)** atau **minigame layar penuh (`#angkot-mg-root.open`, `#z5-drag-layer.open`)**: pause 3D WebGL sepenuhnya (0% beban GPU 3D).

---

## 3. Peta Lengkap Modul JavaScript (`src/` — 58 File)

### A. Core, Config, Game Orchestrator & Platform (10 File)

| File | Baris | Exports / Global API | Fungsi & Tanggung Jawab Utama |
| :--- | :---: | :--- | :--- |
| `src/main.js` | 69 | — | Entry point Vite; mengatur urutan load deterministik seluruh layer + listener auto-reload SW `controllerchange` (`reg.update()` saat `load`, cegah stuck cache Vercel/PWA). |
| `src/config/game-config.js` | 103 | `GAME_CONFIG`, `getStartMoney`, `DIFFICULTY_PRESETS`, `MODEL_PATHS`, `window.KosConfig` | Konfigurasi saldo normal default (`?dev=1` untuk saldo testing), preset kesulitan, dan path 10 model `.glb`. |
| `src/config/world-zones.js` | 197 | `WORLD_ZONES`, `getZoneDef`, `getActiveZones`, `getActiveZoneCount`, `getZoneNeighbors`, `getZonePreloadWindow`, `getZoneBgImage`, `getZoneNightGlowXs`, `buildSm2dZonesFromWorld`, `STREET_BLOCKING_MODAL_SELECTOR`, `isStreetBlockingModalOpen` | Single source of truth peta dunia 2D (**Zona 0–4 aktif = `Zona 1/5–5/5`**, Zona 5 rencana Elite/Kos Mewah), helper background/lampu malam, & selector modal pemblokir input jalan (`#zone4-hub-backdrop.open`, `#zone5-hub-backdrop.open`, `#angkot-mg-root.open`). |
| `src/config/interior-registry.js` | 283 | `INTERIOR_REGISTRY`, `register3DInterior`, `enterBuilding`, `disposeActive3DInterior`, `getPovZoneAliases`, `getInteriorDef`, `setActiveBuildingId`, `getActiveBuildingId` | Registry bangunan `3d_room` / `2d_pov` / `2d_modal` (termasuk Zona 4 & Zona 5 `spbu`, `drag_paddock` aktif via `modalOpeners`), aturan bayar, dan lifecycle 1 `WebGLRenderer`. |
| `src/core/save-manager.js` | 133 | `MASTER_SAVE_KEY`, `LEGACY_SAVE_KEYS` (**16 key**), `KosSave`, `window.KosSave` | Penyimpanan terpadu `anak_kos_save_v17` (mencakup wallet, backpack, `anak_kos_fridge_items_v1`, `anak_kos_vehicle_mods_v1`, `anak_kos_drag_v1`), migrasi key lama, export/import/reset JSON. |
| `src/core/save-slots.js` | ~503 | `createSaveSlotManager`, `loadSettings`, `applySettings`, `window.KosSaveSlots` | **3 Slot Save independen** (`anakkos_save_slots_v1`, `anakkos_active_slot_v1`, `anakkos_autoplay_slot_v1`), **resume *in-place* (`inPlaceAllowed` + `modulesEqual`)** agar tidak memutus fullscreen landscape di HP, + **Pengaturan live** (`anakkos_settings_v1`: Master/SFX/Ambien, Kualitas 3D DPR+Shadow, Touch Controls), ekspor/impor `.json`. |
| `src/core/boot-preloader.js` | ~401 | `runBootPreloader`, `window.__kosBootReport` | **Boot downloader & GPU warmup** via `virtual:kos-preload-manifest` (label akurat `"Memuat..."`), adaptif `desktop-full` vs `mobile-lean`, panggil `G.ensureTexturedStandardMaterials(G.scene)` sebelum `renderer.compile()`, decode SFX inti, mount karakter 3D, warm PMREM, & touch tekstur 2D. |
| `src/core/event-bus.js` | 53 | `KosBus`, `window.KosBus` | Pub/sub ringan antar modul (`on`, `off`, `emit`). |
| `src/game/game-state.js` | 11 | `G`, `window.KosState` | Kontainer state bersama antar modul domain. |
| `src/game/bootstrap.js` | 86 | `bootGame` | Orkestrator urutan `init*` untuk seluruh modul domain (termasuk wallet, QRIS UI, backpack, cooking system, & Zone 4 hub). |
| `src/platform/landscape-platform.js` | 181 | `window.toggleV17Fullscreen`, `window.__KOS_PLATFORM__` | Lock landscape PWA/Capacitor, `--app-dvh`, overlay putar layar portrait, lifecycle pause & suspend `G.audioCtx`. |
| `src/platform/android-webview.js` | 73 | `window.handleAndroidBackButton` | Handler tombol Back Android memakai `STREET_BLOCKING_MODAL_SELECTOR` + suspend `KosState.audioCtx` saat app background. |

### B. Engine & Procedural Art (`src/engine/` — 7 File)

| File | Baris | Global / Fungsi Utama | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/engine/three-globals.js` | 16 | `window.THREE` | Bundle lokal Three.js `0.128.0` + `GLTFLoader` + `Reflector`. |
| `src/engine/asset-manager.js` | ~220 | `window.KosAssets` | Fetch + deduplikasi + cache `ArrayBuffer` GLB (`loadGLBBuffer`, `evictInactiveGLBs`), `audioRawCache` (`loadAudioBuffer`, `evictAudioRaw` sesudah decode), & gambar ter-decode (`getCachedImage`, `loadImage` dengan timeout `decode()`). |
| `src/engine/env-map.js` | ~85 | `buildRoomEnvMap` | Generator PMREM kamar 3D; guard `gl.isContextLost()`, matikan `shadowMap.autoUpdate` selama `pmrem.fromScene()`, pulihkan `renderTarget`, & `dispose()` geometri/material sementara `envScene` di `finally`. |
| `src/engine/geometry-helpers.js` | 144 | Rounded box / bevel helpers | Helper geometri 3D prosedural untuk furnitur kamar. |
| `src/engine/pbr-textures.js` | 526 | Wood, terrazzo, fabric, wall PBR | Generator tekstur canvas PBR prosedural interior kamar kos. |
| `src/engine/street-textures.js` | 325 | `_makeAsphaltPBR`, `_makeConblockPBR`, `_makePlasterPBR`, `_makeAcOutdoorUnit`, `_makePottedPlantStreet` | Tekstur & properti jalanan 3D (aspal, conblock, plester, AC, pot). |
| `src/engine/npc-pixel-factory.js` | 1414 | `buildBlockyNPC` & builder NPC | Factory karakter NPC prosedural (penumpang KosJek / figur jalanan 3D). |

### C. Scene Kamar Kos 3D (`src/scenes/room/` — 6 File)

| File | Baris | Export & Key `G.*` / Fungsi | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/scenes/room/room-architecture.js` | ~1755 | `initRoomArchitecture` · `G.setShadow`, `G.createCafeMenuTexture`, `G.buildOpaqueCeramicCup`, `G.createPressureGaugeTex`, `G.ensureTexturedStandardMaterials` | Struktur kamar 3D, lantai terrazzo, dinding limewash, kulkas 3D + item (`registerFridgeItem:L1073`), kompor induksi, **fallback `4×4` putih `USE_MAP`** anti bug warna hijau/pink mobile, & recovery penuh `webglcontextlost`/`webglcontextrestored` (invalidate PMREM, reset state/shadowMap, rebuild lighting). |
| `src/scenes/room/kitchen-cafe-dining.js` | 1448 | `initKitchenCafeDining` · `G.espCupLeft` | Area dapur/kafe, meja makan, kursi, rice cooker OLED, mesin espresso, neon sign. |
| `src/scenes/room/bedroom-furniture.js` | 1588 | `initBedroomFurniture` · `G.paintOutsideSky`, `G.updateDuvetDeform` | Kasur & selimut deform, meja gaming PC, monitor, lukisan, langit jendela dinamis. |
| `src/scenes/room/room-decor-and-camera.js` | ~1132 | `initRoomDecorAndCamera` · `G.getCachedEnvMap`, `G.invalidateEnvMaps`, `G.applyLightingAtHour`, `G.setCameraPreset`, `G.showToast`, `G.toggleLamps`, `G.toggleWardrobe`, `G.toggleKitchenDoor`, `G.toggleStove(forceToggleOnly)`, `G.brewCafeCoffee`, `G.toggleCurtain` | Pencahayaan 24 jam, cache + invalidasi aman PMREM (`G.invalidateEnvMaps()`), preset kamera orbit, interaksi furnitur (`toggleStove` membuka menu masak), & toast global. |
| `src/scenes/room/character-controller.js` | ~1590 | `initCharacterController` · `G._decodeGzippedGLB`, `disposeCharacterSubtree`, `G.resolveRoomCollision`, `G.switchCharacterAnim`, `G.loadEmbeddedCharacter`, `G.openCharSelectModal`, `G.resetJoystick`, `G.startPcCutscene`, `window.V189_SELECTED_CHAR` | Loader karakter GLB (`bang_udin`, `sawit_man`, `legenda_owi` + dispose penuh VRAM saat swap & `mixer.uncacheRoot`), Mixamo rig, kontrol WASD/joystick, avatar `avatar_*.webp`, tombol `← Menu`. |
| `src/scenes/room/room-cutscenes.js` | 1481 | `initRoomCutscenes` · `G.startKitchenCutscene` (`customRecipe`), `G.startSleepCutscene`, `G.startMorningWakeBlink`, `G.updateCharacter`, `G.computeSpringArmDistance` | Cutscene masak/kopi dapur & **makan di meja 3D (`customRecipe` menerapkan stat resep eksak tanpa potong stok `G.sim.mie`/`telur`)**, tidur/bangun pagi, spring-arm kamera. |

### D. Scene Jalan Melati, Pencahayaan & Kendaraan (`src/scenes/street/` — 5 File)

| File | Baris | Export & Key `G.*` / Fungsi | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/scenes/street/street-lighting-engine.js` | 850 | `sampleStreetLighting`, `createStreetLightingController`, `VEHICLE_LAMP_SPECS`, `renderVehicleLightsImmediate` · `G.streetLighting`, `window.StreetLighting` (`drawVehicleLights`, `flushVehicleLights`) | **Pencahayaan 24 jam kontinu + Engine Lampu Optik 19 Kendaraan**: 12 keyframe Subuh→Malam, kerucut lampu jalan Gaussian lembut, tekstur sorot *low-beam projector* pra-render (Halogen 3600K / LED 5800K / Xenon 6500K), kolam cahaya aspal + kilau hujan, inti kaca + lampu belakang/rem rubi dalam *deferred post-multiply pass*. |
| `src/scenes/street/street-2d-renderer.js` | 1669 | `initStreet2DRenderer` · `G.openStreetMap2D`, `G.closeStreetMap2D`, `G.navigateStreetMap2D`, `G.renderStreetMap2DCanvas`, `G.tickStreetMap2D`, `G._drawModularBeatDrag`, `G.v17IsLandmarkOpen`, `G.v17IsNightCurfew` | Engine canvas 2D dinamis (Zona 0–4 aktif), integrasi `StreetLighting.drawVehicleLights`, **konsumsi BBM kontinu per jarak tempuh (`5,0%/map` Pertalite, `2,5%/map` Pertamax × `fuelDrainMult` + `_pendingFuelPx`)**, `window.blur` key reset, 11 slot traffic lintas 5 zona, & posisi duduk karakter. |
| `src/scenes/street/street-2d-assets-and-hud.js` | 1129 | `initStreet2DAssetsAndHud` · `G.isStreetMap2DActive`, `G.setStreetMap2DMode`, `G.transitionStreetMap2DZone`, `G.syncStreetMap2DHud`, `G.completeStreetMap2DKosJekStep`, `window._applySm2dCharacterSprites` | `SM2D_ZONES = buildSm2dZonesFromWorld()`, landmark Zona 4 & Zona 5, bar BBM mulus (`toFixed(2)%`, warna biru `#38bdf8` saat Pertamax RON 92), toast bensin habis ke SPBU Zona 5, aturan naik kendaraan, split payout KosJek, HUD luar 2-ikon. |
| `src/scenes/street/street-3d-and-missions.js` | 1337 | `initStreet3DAndMissions` · `_getKosJekLocations`, `G.getBeatDragPerfStats`, `G.saveBeatDragState`, `G.playBeatDragStarterSfx`, `G.tryQuickRefuelBeatDrag`, `G.isKosJekRidingVehicle`, `G.acceptKosJekOffer`, `G.cancelCourierMission` | Fisika/audio/BBM/tune-up BeAT Drag + **simpan-muat `fuelOctane` (`pertalite`/`pertamax`)** di `anak_kos_beat_drag_v1`, **KosJek sinkron 5 zona (16 landmark, `pickFarDropoff`)**, & guard tunggal naik kendaraan `isKosJekRidingVehicle()`. |
| `src/scenes/street/beat-drag-and-zones.js` | ~1300 | `initBeatDragAndZones` · `G.switchWorldZone:L875`, `G.tickCourierMission`, `G.mountBeatDrag`, `G.dismountBeatDrag`, `G.getMbgFreeQuotaAvailable`, `G.consumeMbgFreeQuota` | Router zona dunia (`interior`, `street`, `*_pov`); saat kembali ke `interior` jalankan `G.ensureTexturedStandardMaterials(G.roomGroup)`, reset `renderer.state`/`renderTarget`, rebuild PMREM segar di mobile, & re-sync `applyLightingAtHour()`. |

### E. Scene Toko POV (`src/scenes/shops/` — 1 File)

| File | Baris | Export & Key `G.*` / `window.*` | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/scenes/shops/pov-shop-engine.js` | 1939 | `initPovShopEngine` · `G.openPovShop`, `G.closePovShop`, `_povCheckout`, `_syncV19WalletEl`, `_povBuyGenericItem`, `_povBuyTuneUp`, `_povBuyBoreUp`, `window._v19Sync{Bengkel,Mbg,Kopdes,Gorengan,Warung,Bakso}Ui` | Mesin 6 toko POV aktif (`#v19-*-ui`) — konfirmasi `Tunai` / `Scan QRIS`, **`carryId` unik 1:1**, **Bengkel Jaya Per-Kendaraan (kartu Bore Up / Remap Stage 1–4 + switcher `‹ Nama ›`)**, & guard `E`/`Esc` terhadap QRIS/Tas/HP. |

### F. Combat & Street Crime (`src/scenes/combat/` — 2 File)

| File | Baris | Export & Key `G.*` / Fungsi | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/scenes/combat/street-combat-2d.js` | 1024 | `createStreetCombat2D` · `traceRoundRect:L33`, `triggerAttack:L429`, `resolvePlayerHit:L456`, `startFight:L318`, `finishFight:L334`, `tick:L528`, `drawPlayer:L778`, `drawEnemy`, `drawVFX`, `getBattleScale:L748`, `getCameraTransform:L752`, `worldToScreen:L769` | **Gulet Jalanan langsung di 2D luar kos**: pukul/tendang bebas, kalah gulet pakai `loseCashOnly()` (`Bank` aman), pakai `isStreetBlockingModalOpen()`, battle scale `1,20x` + zoom `1,16x`. |
| `src/scenes/combat/street-brawl.js` | 464 | `initStreetBrawl` · `G.streetCombat`, `G.closeNyopetMiniGame:L12`, `window.StreetCombat`, `window.openStreetBrawl`, `window.closeStreetBrawl`, `G._setStreetHeat`, `G.handleStreetMap2DNpcClick`, `G.tickNyopet` | Data sprite tarung (bg via `getZoneBgImage`), mini-game **Nyopet** (`G.earn` → `cash`), sistem **Heat 0–3** & patroli polisi, pill aksi NPC & *speech bubble*. |

### G. Gameplay Systems (`src/systems/` — 18 File)

| File | Baris | Export & Key `G.*` / `window.*` | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/systems/audio-manager.js` | 594 | `initAudioManager`, `AUDIO_BANK` (**86 key** aktif) · `G.sfx` (`play`, `startLoop`, `setLoopParams`, `stopLoop`, `preload`, `syncMute`, `syncEnvironment`, `isLoaded`, `getActiveVoices`) | **Sound & Ambience Engine CC0 terpusat**: 1 `AudioContext` bersama (`G.getAudioCtx()`), 3 bus (`ui`/`sfx`/`ambience`) → `DynamicsCompressorNode`, cap `MAX_VOICES = 14`, cooldown anti-spam, jitter pitch, loop mesin kontinu (Jalan 2D, Drag 402M, Angkot — tanpa starter SFX saat naik), AC fan, BGM LoFi kamar siang (`05:00–21:59`), hujan/petir/burung, serta **malam horor `22:00–04:59`** (`city_night`, `eerie_night`, `dog_bark`, `cat_meow`, `frog_croak`, `ghost_moan`, `whisper`, `horror.sting`, `dread`, `chains`, `music_box`). |
| `src/systems/economy-wallet.js` | 425 | `initEconomyWallet`, `WALLET_STORAGE_KEY` · `G.wallet`, `G.pay` (`allowSplit`), `G.earn` (`to` / `skipDailyStat`), `G.canPay`, `G.withdrawCash`, `G.depositCash`, `G.walletAPI.moveToDeposit`, `G.walletAPI.withdrawFromDeposit`, `G.syncWalletSimMoney`, `G.saveWallet`, `G.pushWalletTx`, `G.walletAPI.loseCashOnly`, `G.getPaymentRules`, `G.unlockQrisFor`, `G.resetWalletForDifficulty`, `G.reconcileWalletWithSim`, `G.formatWalletPillsHTML`, `G.syncModalWalletPill` | Ekonomi 2-kantong `Tunai` (dompet) vs `Bank/QRIS` (KosPay) + Deposito sinkron `syncSimMoney()`, render pill 2 ikon minimalis (`dataset.walletSig`), risiko jalanan hanya memotong `Tunai`. |
| `src/systems/qris-payment-ui.js` | 556 | `initQrisPaymentUI` · `G.openPaymentPicker` (`allowSplit`), `G.openQrisScanner`, `G.closePaymentPicker` | Modal konfirmasi beli universal + tombol **Gabungan (Bank + Tunai)** saat `allowSplit: true` + scanner QRIS manual (wajib panggil `G.pay()` di `onPaid(method)`), `stopImmediatePropagation()` & cleanup `doneTimer` saat `Esc`. |
| `src/systems/backpack-system.js` | 1491 | `initBackpackSystem`, `BACKPACK_STORAGE_KEY`, `FRIDGE_ITEMS_STORAGE_KEY`, `CARRY_ITEMS` (**36 item**: 30 unik + 6 `cooked` `bekal_*`; 7 `raw: true`) · `G.backpack`, `G.CARRY_ITEMS`, `G.canCarryItem`, `G.canCarryBundle`, `G.addCarryItem`, `G.getOwnedIngredientQty`, `G.consumeIngredientAny`, `G.addFridgeItemQty`, `G.getFridgeItemQty`, `G.consumeFromFridge`, `G.takeFridgeToBag`, `G.openBackpack`, `G.closeBackpack`, `G.toggleBackpack`, `G.resetBackpack` | Tas 4 slot + Bagasi (+6 Motor / +12 Mobil + render slot `.overflow` saat turun dari mobil ke motor) + storage kulkas eksak (`anak_kos_fridge_items_v1`), `Esc` mengalah ke QRIS & HP (`z=2200`), blokir shortcut `B`/`I` di belakang modal atas. |
| `src/systems/vehicle-mods.js` | 322 | `initVehicleMods`, `BORE_UP_STAGES`, `TUNE_PART_BASE`, `VEHICLE_MOD_PROFILES` · `G.vehicleMods` (`resetAll`), `window.VehicleModsSystem` | **Upgrade Bengkel terpisah 100% per kendaraan** (`anak_kos_vehicle_mods_v1`): Bore Up / Remap Stage 0–4 + 4 part Tune-Up per motor/mobil, skala harga kelas kendaraan, migrasi 1× save lama ke `beat`, `resetAll()` untuk `restartSim`. |
| `src/systems/zone4-hub.js` | 1050 | `initZone4Hub` · `G.zone4Hub` (`ATM_MINIMARKET_FEE`), `window.openPasarMelatiModal`, `window.openMinimarketModal`, `window.openBankMelatiModal`, `window.openAngkotModal`, `G.applyBankDepositDailyInterest` | **Fullscreen interactive POV Zona 4** (`100vw×100dvh`, `--ig-*` glass, 0 hover box): Pasar Melati, Minimarket 24 Jam + ATM (`Rp 3.500`), Bank Melati (Deposito via `moveToDeposit`/`withdrawFromDeposit`, ATM `Rp 0`), Pangkalan Angkot 04 (cek `repoHeld` sitaan & energi `> route.energy`). |
| `src/systems/angkot-minigame.js` | 1845 | `createAngkotMinigame` | **Minigame Canvas 2D Narik Angkot 04** (`#angkot-mg-root`): panorama seamless `2740×720`, Gas/Rem/Mundur/Klakson `TIN!`, `window.blur` reset, 15 lalu lintas acak + 7 motor penghalang + Angkot 04 memakai `StreetLighting.drawVehicleLights` (termasuk lampu rem menyala terang), & inZOI Arc RPM. |
| `src/systems/zone5-hub.js` | 1249 | `initZone5Hub`, `calcVehicleDragPower` · `G.zone5Hub` (`resetDragStats`), `window.openSpbuModal`, `window.openDragRaceModal` | **Fullscreen Hub Zona 5 (`#zone5-hub-backdrop`, `z: 446`)**: **SPBU Melati** (Pertalite `5%/map`, Pertamax `2,5%/map +6% Drag`, `clearFillTimer(true)` pada tombol switch & close) & **Arena Drag 402M** (cek energi `> energyCost`, `G.pay()` daftar, `v17IsLandmarkOpen`, AI 5-gigi, kuota **`3×/hari`**, hadiah Bank). |
| `src/systems/cooking-system.js` | 460 | `initCookingSystem` · `G.openCookingModal`, `G.closeCookingModal` | **Kompor Induksi kamar 3D** (`#kos-cook-backdrop`): 6 resep, konsumsi lintas Tas→Bagasi→Kulkas + kWh + energi (clamp `>= 1%` anti pingsan sebelum makan), pilih **`Makan`** (cutscene 3D `customRecipe`) atau **`Bekal`** (`bekal_*`). |
| `src/systems/survival-core.js` | 1425 | `initSurvivalCore` · `G.applyDifficulty`, `G.takeKasbonLoan`, `G.triggerDailyRandomEvent` (disabled), `_unlockAudioCtx`, `getAudioCtx`, `G.playTone`, `G.formatRp`, `G.updateSimHUD`, `G.saveStage4Progress`, `G.openPlnModal` | Inti ekonomi survival, token listrik PLN 20 digit, pinjaman Kasbon (`G.earn` `skipDailyStat` / `G.pay` `qris`), hook Hari-1 sewa kos, SFX Web Audio, HUD status utama. |
| `src/systems/sim-tick-and-wardrobe.js` | ~2060 | `initSimTickAndWardrobe` · `G.tickSimulation:L17`, `G.openWardrobeModal`, `G.applyEquippedSkin`, `startGameApp`, `forceDismountAtPolsek`, `window.NOTA_ZONE3_BG`, `window.NOTA_ZONE4_BG`, `window.openRsMelatiModal`, `window.openPolsekMelatiModal`, `window.triggerPolsekPatrolStop`, `window.resetPolsekState` | Simulasi waktu & kebutuhan, orkestrasi `runBootPreloader(G)` → tunda `G.animate()` → `openMainMenu()`, auto-dismount & parkir kendaraan di Polsek saat kena patroli (`vehicleZone=2`, `vehicleWorldX=558`), basi kulkas `0 kWh`, preload bg Zona 0–4. |
| `src/systems/catalog-and-upgrades.js` | 1621 | `initCatalogAndUpgrades` · `G.animate:L1345`, `G.buyGearUpgrade`, `G.toggleOrBuyDecor`, `G.getRoomComfortScore`, `G.syncRoomUpgradeMeshes` | **Main RAF loop `animate()` wajib dipertahankan**; wallpaper KosOS aktif; sisa helper data upgrade/dekor lama dipertahankan agar save kompatibel. |
| `src/systems/meals-and-interactions.js` | 1405 | `initMealsAndInteractions` · `G.serveWartegOnTable`, `G.eatNextServedMeal`, `G.disposeAllTrashToBin`, `G.openPcModal`, `G.triggerSleep`, `G.finishNextDay`, `G.onPassiveDayAdvance`, `G.restartSim`, `G.triggerFaint`, `G.triggerNearestInteraction` | Makan, sampah, interaksi `[E]`, tidur/sewa anti-skip (`day >= nextRentDay`), `G.onPassiveDayAdvance()` terpusat, pingsan (`loseCashOnly` + tutup semua modal + rollover harian), `restartSim(openDiff)` (tutup Jalan 2D/modal, reset penuh semua sistem & `nextRentDay`). |
| `src/systems/koswork-and-fridge.js` | 1413 | `initKosWorkAndFridge` · `G.syncKosWorkRigBar`, `G.advanceWorkTap`, `G.openFridgeModal`, `G.focusFridgeItem` | Mini-game kerja freelance KosWork (lintas malam via `G.onPassiveDayAdvance()`, Wi-Fi via `G.pay`), inspeksi kulkas 3D + panel `#fridge-catalog-panel`. |
| `src/systems/smartphone-os.js` | 1268 | `initSmartphoneOS` · `G.openGtaPhone`, `G.closeGtaPhone` (+ auto `blur()`), `G.openPhoneApp`, `G.logPhoneTx`, `G.pushPhoneNotification`, `G.useMie` | Sistem HP in-game (`[3]`, `z-index: 2200`): `KosWork` payout → `bank`, `KosMart` (konfirmasi QRIS via `openPaymentPicker` + `syncFridgeUI`), SmartKos (`toggleStove(true)`), `Esc` menutup HP sebelum Tas (`z=950`). |
| `src/systems/showroom-jaya.js` | 1171 | `initShowroomJaya` · `window.ShowroomSystem` (`hasAngkot` cek `!repoHeld`, `resetAll`, `ownsAnyCar`, `isActiveAngkot`, `getSpeedMultiplier`), `window.openShowroomModal` | Showroom 10 kendaraan, konfirmasi bayar via `openPaymentPicker` (`allowSplit: true`), nama hero dinamis, lampu optik `StreetLighting.drawVehicleLights` (mati saat parkir), `tryBuildCompositeThumb()`. |
| `src/systems/weather-and-social.js` | 1163 | `initWeatherAndSocial` · `window.WeatherSystem`, `window.SocialSystem`, `window.KosJekProSystem` | Cuaca alami (tanpa tombol cheat), relasi 6 warga, radar KosJek `#kj2d-radar-strip` dinamis per zona aktif (`dataset.zoneSig`). |
| `src/systems/playable-events.js` | 1620 | `initPlayableEvents` · `window.PlayableEventsSystem` (no-op), `window.SidewalkLifeSystem`, `window.TrafficVarietySystem` (`SPECS`, `isMotorKind`, `isFastKind`) | **Lalu lintas jalanan lengkap**: 6 motor drag (`v7`), semua mobil Showroom, motor/pikap/sedan memakai lampu optik terpusat `StreetLighting.drawVehicleLights`; event legacy dimatikan. |

### H. UI Helper & Icon Modules (`src/ui/` — 10 File)

| File | Baris | Global / Fungsi | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/ui/main-menu.js` | ~630 | `initMainMenu`, `G.openMainMenu`, `G.closeMainMenu`, `G.markSessionStarted` | **Menu Utama live 3D Kos Melati 04**: navigasi kiri asimetris (`Lanjutkan`, `Mulai Main`/`Main Baru`, `Slot Save`, `Pengaturan`, `Kredit By Didot duroo`), auto-save 30 dtk, konfirmasi hapus slot inline, mute & fullscreen cepat. |
| `src/ui/shop-banners.js` | 473 | `buildShopHeaderSVG`, `buildShopItemBannerSVG` | Generator SVG banner & header toko jalanan. |
| `src/ui/nota-icons.js` | 366 | `window.NOTA_CUSTOM_ICONS`, `window.BukuTargetSystem` | Ikon custom nota (dipakai ulang sprite WebP tas), nama hero dinamis di Buku Target, & teaser *Update Mendatang* (hanya properti Kos Melati 04 & Zona 6 Elite). |
| `src/ui/top-drawer.js` | 222 | `renderDrawer`, `toggleDrawer`, `fitOpenModals` | Menu drawer kanan-atas kamar kos & auto-fit modal layar kecil. |
| `src/ui/phone-os-icons.js` | 104 | `setupPhoneUI`, `syncNotifCard` | Ikon aplikasi HP & sinkronisasi badge notifikasi. |
| `src/ui/mobile-hud.js` | 95 | `window.showToast`, `window.toggleV17Fullscreen` | Fullscreen guard & adaptasi HUD mobile. |
| `src/ui/hud-icons.js` | 44 | `window.RBX_HUD_ICONS` | Injeksi ikon HUD inline. |
| `src/ui/inzoi-hud-dock.js` | 38 | — | Sinkronisasi dock vitals inZOI indoor. |
| `src/ui/outdoor-hud-sync.js` | 29 | `syncOutdoorAvatar` | Sinkronisasi avatar karakter & tombol fullscreen luar kos. |
| `src/ui/koswork-sidebar.js` | 12 | `mountKosWorkSidebarStatus` | Mount status bar rig di sidebar KosWork. |

---

## 4. Peta Stylesheet CSS (`src/css/` — Urutan Cascade Wajib!)

Dimuat langsung di `<head>` `index.html` untuk mencegah FOUC. **Jangan menukar urutan muat:**

| Urutan | File | Baris | Cakupan Gaya |
| :---: | :--- | :---: | :--- |
| 1 | `src/css/01_base_legacy.css` | 15.230 | Pondasi layout kamar 3D, modal PC, HP, kulkas, toko, dialog, HUD v16–v18 (`#health-status-pill` `z-index: 435`; CSS mati `#street-brawl-overlay`, `#unbox-vignette`, `#unbox-reveal-banner` telah dihapus). |
| 2 | `src/css/02_hybrid_modern_hud.css` | 3.609 | Penyelarasan HUD hybrid & drawer kontrol (sudah dibersihkan dari biru tua web ke token `--ig-*`). |
| 3 | `src/css/inzoi_glass_uikit.css` | 2.462 | Tema Frosted Glass HUD utama (`--ig-*` tokens resmi indoor & outdoor). |
| 4 | `src/css/inzoi_light_os_uikit.css` | 2.696 | Tema Light OS untuk modal PC, HP, dan panel modern. |
| 5 | `src/css/03_v19_outdoor_and_povs.css` | 4.043 | **HUD Luar Kos 2D** (`#street-map-2d`, `--ig-*` glass, reset transparan & anti-focus-ring `.v19-icon-btn` / `#sm2d-btn-bag` / `#sm2d-btn-phone`, `.v19-util-icons` `gap: 6px`, `#sm2d-objective-chip` anti-nested-blur, `.sm2d-heat-dot.on-1/.on-2/.on-3`, tombol `#sm2d-btn-punch`/`#sm2d-btn-kick`, live bar `#sm2d-combat-hud`, kartu order KosJek) + modal `#modal-day` / Tumbang UGD + 6 POV Shop + RS/Polsek/Showroom. |
| 6 | `src/css/04_v20_social_minigames_duel.css` | 819 | Modal Sosial, Buku Target, Playable Events, dan Nyopet (catatan: tersisa 1 badge kecil `#social-modal .v20-npc-ic-badge.is-sky` `#0284c7` di `L276`). |
| 7 | `src/css/05_platform_android_landscape.css` | 128 | Safe-area notch, `100dvh`, overlay rotate portrait→landscape, z-index `#loading-overlay`. |
| 8 | `src/css/06_main_menu.css` | ~1150 | **Menu Utama live 3D (`#kos-main-menu`), redesign `#modal-char-select` & `#modal-difficulty`** (palet hangat espresso/krem/amber `#fbbf24`, sembunyikan HUD via `body.kos-menu-open` & `body:has(...)`, panel Slot Save/Pengaturan/Kredit, guard `:not(.kos-menu-open)` untuk `data-touch-controls`). |
| 9 | `src/css/07_notifications.css` | ~470 | **Sistem Notifikasi Native Glass** (`#phone-push-stack` WhatUp/KosPay/KosJek dengan ikon squircle & timer bar, `#toast` capsule pill `data-tone`, `#daily-event-banner`, dan `#v186-phone-notif-card` widget HP). |

---

## 5. Peta Region DOM & ID Penting (`index.html` — 2.933 Baris)

| Line | Element ID | Fungsi |
| :---: | :--- | :--- |
| `L30` | `#loading-overlay` | Layar loading awal (*Menyiapkan Kamar Kos...*). |
| `L35` | `#canvas-container` | Container WebGL Three.js Kamar Kos 3D. |
| `L66` | `#street-map-2d` | Root scene Jalan Melati 2D (`#sm2d-canvas` di `L67`). |
| `L110` | `#sm2d-pin-pasar` | Hotspot Pasar Melati (Zona 4 / `id: 3`). |
| `L114` | `#sm2d-pin-minimarket` | Hotspot Minimarket 24 Jam + ATM (Zona 4 / `id: 3`). |
| `L118` | `#sm2d-pin-bank` | Hotspot Bank Melati (Zona 4 / `id: 3`). |
| `L122` | `#sm2d-pin-pangkalan_angkot` | Hotspot Pangkalan Angkot 04 (Zona 4 / `id: 3`). |
| `L126` | `#sm2d-pin-spbu` | Hotspot SPBU Melati 24 Jam (Zona 5 / `id: 4`). |
| `L130` | `#sm2d-pin-drag_paddock` | Hotspot Arena Drag 402M (Zona 5 / `id: 4`). |
| `L128` | `#sm2d-npc-pill` | Kartu aksi warga (*Nyopet* / *Ajak Ribut*). |
| `L160` | `#sm2d-hud-top` | Top HUD Frosted Glass luar kos (Zona, Cuaca, Heat, Jam, Uang 2-ikon, Tas, HP, Kos). |
| `L206` | `#sm2d-btn-bag` | Tombol Tas / Bagasi luar kos (`[B]`) + `#sm2d-bag-badge`. |
| `L210` | `#sm2d-btn-phone` | Tombol buka HP / KosJek Driver (`[3]`). |
| `L230` | `#sm2d-objective-chip` | Teks info/misi di dalam `.v19-obj-pill` (wajib class `.v19-obj-txt`, bukan `.sm2d-pill`). |
| `L235` | `#sm2d-combat-hud` | **Bar live Gulet Jalanan** (Hero HP, Combo/Badge, tombol `Kabur`, Enemy HP). |
| `L257` | `#sm2d-hud-bottom` | Switch mode Jalan / Motor + bar BBM. |
| `L330` | `#sm2d-touch-left` | **Analog horizontal** (`#sm2d-analog-pad`, `#sm2d-analog-knob`, glow kiri/kanan & kecepatan proporsional `analogX`). |
| `L301` | `#sm2d-touch-right` | Tombol `Lari`, `Aksi`, **`#sm2d-btn-punch` (`J`, `L313`)**, dan **`#sm2d-btn-kick` (`K`, `L318`)**. |
| `L361` | `#pov-shop-overlay` | Overlay 6 toko POV (Warung, Kopdes, MBG, Bakso, Gorengan, Bengkel). |
| `L1224` | `#nyopet-overlay` | Mini-game timing bar Nyopet. |
| `L1257` | `#rs-melati-modal` | Modal Klinik & RS Melati (IGD/Berobat). |
| `L1469` | `#polsek-melati-modal` | Modal Polsek Melati (SKCK & Patroli). |
| `L1691` | `#buku-target-modal` | Modal Buku Target / Milestone (+ teaser Juragan Kos). |
| `L1716` | `#social-modal` | Modal Relasi Warga & Sosial (tombol cheat cuaca dihapus). |
| `L1760` | `#playable-event-modal` | Modal Playable Events (event legacy dimatikan). |
| `L1829` | `#showroom-modal` | Modal Showroom Jaya (Motor, Mobil & Angkot 04). |
| `L1962` | `#modal-street-shop` | Modal toko fallback / daftar item. |
| `L2001` | `#hotbar` | Hotbar bawah kamar kos 3D (`#slot-bag` Tas di `L2020`). |
| `L2113` | `#wardrobe-modal` | Modal Lemari Pakaian & ganti skin karakter. |
| `L2170` | `#fridge-hud` | HUD Kulkas 3D & inspeksi makanan/minuman. |
| `L2266` | `#gta-phone-wrap` | Smartphone OS in-game (`z-index: 2200`). |
| `L2362` | `#modal-pc` | Desktop PC OS (hanya tab `work` aktif; `#tab-shop`/`#tab-fun`/`#tab-sys` sudah dihapus). |
| `L2633` | `#modal-char-select` | Modal pilih karakter (Bang Udin, Sawit Man, Legenda Owi). |

### Peta Z-Index & Titik Rawan HUD (Anti Bug Kecil)

| Layer / Jebakan | Nilai / Aturan | Catatan |
| :--- | :--- | :--- |
| `#health-status-pill` | `z-index: 435` | Tampil di Kamar & Jalan 2D, otomatis tersembunyi di bawah fullscreen POV (`440`), Zona 4 (`445`), & Zona 5 (`446`). |
| `#pov-shop-overlay` | `z-index: 440` | Di bawah Tas (`950`), HP (`2200`), dan QRIS (`99990`). |
| `#zone4-hub-backdrop` | `z-index: 445` | Fullscreen `100vw×100dvh` POV interaktif Zona 4 (`Pasar`, `Minimarket + ATM`, `Bank`, `Pangkalan Angkot 04`); 0 hover wireframe box. |
| `#zone5-hub-backdrop` | `z-index: 446` | Fullscreen Hub Zona 5 (`SPBU Melati` & `Arena Drag 402M` + overlay canvas `#z5-drag-layer`). |
| `#angkot-mg-root` | `z-index: 45` (di dalam `.z4-stage`) | Overlay minigame Canvas 2D **Narik Angkot 04** (`angkot-minigame.js`); terdaftar di `STREET_BLOCKING_MODAL_SELECTOR`. |
| `#kos-cook-backdrop` | `z-index: 945` | Modal Kompor Induksi kamar kos 3D (6 resep; di bawah Tas `950`). |
| `#kos-bag-backdrop` | `z-index: 950` | Style disuntik di `initBackpackSystem()`; shell dibuat 1× (anti flicker/re-animate), floating popup `#kos-bag-fx-layer` di `z-index: 955`. |
| `#fridge-catalog-panel` | `z-index: 25` (di dalam `#fridge-hud`) | Panel kanan daftar item kulkas (`cooked` qty 0 disembunyikan; `raw` tampil chip `Mentah` & tombol `Masak`). |
| `#gta-phone-wrap` | `z-index: 2200` | Di atas Modal Z3 (`1200–1650`) & Tas (`950`), di bawah QRIS (`99990`); tombol `[3]` wajib cek `#qris-pay-backdrop.open`. |
| `#qris-pay-backdrop` | `z-index: 99990` | Prioritas tertinggi transaksi (`allowSplit` opsional); bersihkan `doneTimer` saat `Esc` / batal. |
| `#loading-overlay` | `z-index: 99990` | Fade-out via `.done`. |
| **Modal Blocker Terpusat** | `STREET_BLOCKING_MODAL_SELECTOR` | Sumber tunggal di `src/config/world-zones.js` untuk mengunci gerak/input jalan & tombol Back Android (mencakup `#angkot-mg-root.open`). |
| **Urutan Tutup `Escape`** | `QRIS → HP → Modal Z3 → Tas → Kompor → Panel Z4 → Z4/Z5/POV` | Selaras 100% dengan `z-index` visual (`99990 → 2200 → 1200–1650 → 950 → 945 → 440–446`); tiap layer atas pakai `stopImmediatePropagation()`, layer bawah cek layer atas dulu. |
| **Handler Toko POV Aktif** | `#v19-*-ui` | Edit `orderBaksoItem`, `buyWmItem`, `buyGrItem`, `buyKpItem`, `takeMbItem`, `_povBuyTuneUp` — bukan hanya `_povBuy*` lama. |
| **Objektif Pill Atas** | `.v19-obj-txt` | Jangan beri class `.sm2d-pill` (memicu double pill `backdrop-filter`). |
| **Tombol Top-Bar 2D** | `.v19-icon-btn` | Wajib reset transparan + `outline: none` di `:focus` + `.blur()` di klik/tutup. |

---

## 6. Peta Aset Produksi (`public/game-assets/`)

- **Manifest**: `public/game-assets/manifest.json`
- **Gambar 2D**: `public/game-assets/images/` — **578 file** `.webp`/`.jpg` (termasuk **27 sprite unik `bag_*.webp` `192×192`**, `zone3_full_bg.webp`, `zone4_full_bg.webp`, `angkot_seamless_pano.webp`, `drag_arena_pano.webp`, 3 `angkot_pax_*.webp`, 18 `drag_{body,wheel,thumb}_*.webp`, serta `pov_pasar_melati.webp`, `pov_minimarket.webp`, `pov_bank_melati.webp`).
- **Audio SFX, Ambience, Horor & BGM**: `public/game-assets/audio/` — **137 file CC0 1.0 (`8,37 MB`)** + `manifest.json` + `LICENSE-CC0.md` (folder: `ui/`, `money/`, `room/`, `cooking/`, `vehicles/`, `combat/`, `ambience/`, `horror/`, `alerts/`, `music/` — tercakup `workbox.runtimeCaching` di `vite.config.js`). Alarm PLN `tit-tit-tit` & klakson angkot `TIN! TIN!` tetap sintesis Web Audio asli.
- **Ikon PWA & OG Preview (`public/icons/`)**: `icon.svg` (vektor Kos Melati 04), `favicon-64.png`, `apple-touch-icon.png` (`180×180` *full-bleed*), `icon-192.png` (`any`), `icon-512.png` (`any`), `icon-maskable-512.png` (`maskable` *full-bleed*), dan `og-banner.jpg` (`1200×630` Kos Melati 04 & Warung Madura 24 Jam).
- **Konfigurasi Cache & Deploy**: `vercel.json` (header cache Vercel: `1 thn immutable` `/assets/*`, `30 hari` `/game-assets/*`, `must-revalidate` `index.html`/`sw.js`/`manifest.webmanifest`, `Content-Type: model/gltf-binary` `*.glb`), `netlify.toml`, `public/_headers`, dan `vite.config.js` (Workbox `CacheFirst` `(?:\?.*)?$/i`, `maxEntries: 1500`).
- **Backup Standalone Asli**: `legacy/index.v20.3.1.standalone.html` (utuh sebagai golden reference).

### Model 3D `.glb` (`public/game-assets/models/` — 10 File)

| File | Ukuran | Dipakai Untuk |
| :--- | :---: | :--- |
| `bang_udin.glb` | 8.768 KB | Hero default 3D (Kamar Kos) — *kandidat utama kompresi Tahap 4* |
| `kos_building.glb` | 4.081 KB | Gedung Kos Melati 04 |
| `legenda_owi.glb` | 3.324 KB | Hero karakter Legenda Owi |
| `sawit_man.glb` | 2.823 KB | Hero karakter Sawit Man |
| `beat_drag.glb` | 2.101 KB | Motor BeAT Drag 3D |
| `kos_minimalis.glb` | 1.887 KB | Variasi gedung kos |
| `warung_building.glb` | 1.611 KB | Warung Madura 24 Jam |
| `dapur_mbg.glb` | 1.262 KB | Dapur Sentra MBG |
| `kopdes_building.glb` | 690 KB | Kopdes Merah Putih |
| `bengkel_building.glb` | 500 KB | Bengkel Jaya |

---

## 7. Cheatsheet Grep Cepat (PowerShell 5.1 & `rg`)

### Windows PowerShell 5.1
```powershell
# Cari kata kunci di seluruh file JS src/
Get-ChildItem src -Recurse -Filter *.js | Select-String -Pattern "NAMA_FUNGSI"

# Cari definisi fungsi atau registrasi G.*
Get-ChildItem src -Recurse -Filter *.js | Select-String -Pattern "function open|G\..*="

# Cari style CSS berdasarkan ID/class
Get-ChildItem src\css -Filter *.css | Select-String -Pattern "sm2d-combat-hud"

# Cari elemen HTML di index.html dengan konteks baris
Select-String -Path index.html -Pattern "sm2d-btn-punch" -Context 2,3
```

### Ripgrep (`rg`) / VS Code Global Search
```bash
rg "triggerAttack" src/
rg "G\.sim\.money" src/
rg -g "*.css" "sm2d-btn-kick" src/css/
```

---

## 8. Perintah Build & Dev

- **Dev server (LAN + localhost)**: `npm.cmd run dev` (`http://localhost:5173/`)
- **Build produksi + PWA (`dist/`)**: `npm.cmd run build`
- **Preview hasil build**: `npm.cmd run preview`
- **Tes saldo testing (Rp 99M)**: buka `http://localhost:5173/?dev=1` (default sudah saldo normal: Easy `650rb` / Normal `350rb` / Hardcore `150rb`).
- **Remote GitHub & Deploy Vercel**: `origin` → `https://github.com/mencot6474-design/AnakKosSimulator.git` (branch **`master`**; proyek Vercel **`anak-kos-simulator`** auto-deploy live ke **https://anak-kos-simulator.vercel.app**, `vercel.json` wajib ter-commit).
- **Capacitor Android**: `npm.cmd run cap:add:android` / `npm.cmd run cap:sync` / `npm.cmd run cap:open`
