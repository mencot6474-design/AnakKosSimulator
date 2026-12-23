# MAP.md — Peta Kode & Indeks Grep `Anak Kos Survival Simulator`

> **Tujuan file ini**: Satu peta terpusat supaya pencarian (`grep` / `rg` / `Select-String` / Ctrl+F) fitur, fungsi, state global `G.*`, API `window.*`, ID HTML, CSS, dan aset game **langsung ketemu dalam 1 langkah**.
>
> **Statistik Codebase**: 47 file JS modular (`src/`), 7 file CSS (`src/css/`), 1 shell HTML (`index.html`, 3.112 baris), 10 model 3D `.glb`, 520 gambar `.webp/.jpg` terdeduplikasi di `public/game-assets/`.

---

## 1. Quick Lookup — Mau Edit Fitur Apa? Langsung Buka File Ini

| Fitur / Kata Kunci (Grep Tags) | File Utama | File Terkait (UI / CSS / HTML) |
| :--- | :--- | :--- |
| **Saldo awal, `DEV_MODE`, `?prod=1`, Difficulty, Path GLB** | `src/config/game-config.js` | `src/systems/survival-core.js` |
| **Save / Load (`anak_kos_save_v17`), Reset, Export JSON** | `src/core/save-manager.js` | `src/systems/survival-core.js` (`saveStage4Progress`) |
| **Event Bus (`KosBus`)** | `src/core/event-bus.js` | `src/game/game-state.js` (`G` / `window.KosState`) |
| **Loader GLB & Gambar (`KosAssets`)** | `src/engine/asset-manager.js` | `public/game-assets/manifest.json` |
| **Urutan Boot & Main Loop (`animate`)** | `src/main.js`, `src/game/bootstrap.js` | `src/systems/catalog-and-upgrades.js` (`animate:L1416`), `src/systems/sim-tick-and-wardrobe.js` (`startGameApp:L1219`) |
| **Kamar Kos 3D — Dinding, Lantai, Kulkas, Dapur** | `src/scenes/room/room-architecture.js` | `src/scenes/room/kitchen-cafe-dining.js` |
| **Kamar Kos 3D — Kasur, Meja PC, Monitor, Langit Jendela** | `src/scenes/room/bedroom-furniture.js` | `src/scenes/room/room-decor-and-camera.js` |
| **Kamar Kos 3D — Lighting 24 Jam, Kamera Preset, Lampu, Toast** | `src/scenes/room/room-decor-and-camera.js` | `src/engine/env-map.js`, `src/engine/pbr-textures.js` |
| **Karakter 3D (Bang Udin, Sawit Man, Legenda Owi), Rig, Joystick, Pilih Karakter** | `src/scenes/room/character-controller.js` | `index.html#modal-char-select` (`L2845`) |
| **Cutscene Dapur, Tidur, Bangun Pagi, Spring-Arm Kamera** | `src/scenes/room/room-cutscenes.js` | `src/systems/meals-and-interactions.js` |
| **Jalan Melati 2D — Render Canvas, NPC Jalan, Gerobak, Mobil, Kontrol A/D/E/J/K** | `src/scenes/street/street-2d-renderer.js` | `src/css/03_v19_outdoor_and_povs.css`, `index.html#street-map-2d` (`L66`) |
| **Jalan Melati 2D — Aset Sprite, Ganti Zona (0/1/2), Mode Jalan/Motor, HUD Luar** | `src/scenes/street/street-2d-assets-and-hud.js` | `src/ui/outdoor-hud-sync.js` |
| **Gulet Jalanan Langsung di Luar Kos 2D (Pukul `J`, Tendang `K`, AI Lawan, Zoom, HP Bar)** | `src/scenes/combat/street-combat-2d.js` | `src/scenes/combat/street-brawl.js`, `index.html#sm2d-combat-hud` (`L216`), `#sm2d-touch-right` (`L282`) |
| **Nyopet, Heat 1–3, Patroli Polisi, Bubble Warga, Sprite Attack & Musuh** | `src/scenes/combat/street-brawl.js` | `index.html#nyopet-overlay` (`L1205`), `#sm2d-npc-pill` (`L112`) |
| **Motor BeAT Drag, Audio Mesin, Asap Knalpot, BBM, KosJek Order** | `src/scenes/street/street-3d-and-missions.js` | `src/scenes/street/beat-drag-and-zones.js`, `src/systems/weather-and-social.js` (`KosJekProSystem`) |
| **Ganti Zona Dunia (`switchWorldZone`: interior/street/pov) & Kuota MBG** | `src/scenes/street/beat-drag-and-zones.js` | `src/scenes/street/street-2d-renderer.js` |
| **6 POV Shop (Warung Madura, Kopdes, MBG, Bakso, Gorengan, Bengkel)** | `src/scenes/shops/pov-shop-engine.js` | `index.html#pov-shop-overlay` (`L342`), `src/ui/shop-banners.js` |
| **Showroom Jaya (NMAX, Brio, Kredit Kendaraan)** | `src/systems/showroom-jaya.js` | `index.html#showroom-modal` (`L1811`) |
| **RS Melati (IGD/Berobat), Polsek Melati (SKCK/Patroli), Wardrobe/Skin 3D** | `src/systems/sim-tick-and-wardrobe.js` | `index.html#rs-melati-modal` (`L1238`), `#polsek-melati-modal` (`L1450`), `#wardrobe-modal` (`L2095`) |
| **Survival Core — Listrik PLN/kWh, Kasbon/Pinjol, Event Harian, Audio SFX** | `src/systems/survival-core.js` | `src/systems/sim-tick-and-wardrobe.js` (`tickSimulation:L17`) |
| **Makan di Meja, Sampah, Interaksi E/Prompt, Tidur, Pingsan, Modal PC** | `src/systems/meals-and-interactions.js` | `index.html#modal-pc` (`L2344`) |
| **KosWork (Puzzle Data/Banner/Code), KosMart Search, Kulkas 3D Inspect** | `src/systems/koswork-and-fridge.js` | `index.html#fridge-hud` (`L2152`), `src/ui/koswork-sidebar.js` |
| **Unboxing Paket 3D, Kurir Delivery, Equipment PC, This PC App** | `src/systems/unboxing-3d.js` | `src/systems/catalog-and-upgrades.js` |
| **Katalog Upgrade Kamar 3D, Comfort Score, Thumbnail Produk** | `src/systems/catalog-and-upgrades.js` | `src/ui/nota-icons.js` |
| **Smartphone OS (KosPay, WhatUp, KosJek App, Notifikasi HP)** | `src/systems/smartphone-os.js` | `index.html#gta-phone-wrap` (`L2248`), `src/ui/phone-os-icons.js` |
| **Cuaca Hujan, Relasi Sosial Warga, KosJek Pro Road Visuals** | `src/systems/weather-and-social.js` | `index.html#social-modal` (`L1697`) |
| **Playable Events, Traffic Variety, Sidewalk Life** | `src/systems/playable-events.js` | `index.html#playable-event-modal` (`L1742`) |
| **Buku Target / Milestone Achievement** | `src/ui/nota-icons.js` | `index.html#buku-target-modal` (`L1672`) |
| **Android Landscape Lock, Safe Area, Back Button, Fullscreen** | `src/platform/landscape-platform.js` | `src/platform/android-webview.js`, `src/css/05_platform_android_landscape.css` |

---

## 2. Alur Boot & Eksekusi (`Entry → Loop`)

```text
index.html (CSS cascade di <head> + markup DOM + <script type="module" src="/src/main.js">)
  └─ src/main.js
       1. Import font lokal (@fontsource/* — 0 CDN)
       2. src/core/save-manager.js        → Patch localStorage & muat anak_kos_save_v17
       3. src/config/game-config.js       → GAME_CONFIG, DIFFICULTY_PRESETS, MODEL_PATHS
       4. src/core/event-bus.js           → window.KosBus
       5. src/engine/three-globals.js     → window.THREE (r128 + GLTFLoader + Reflector)
       6. src/engine/asset-manager.js     → window.KosAssets
       7. src/platform/landscape-platform.js → Orientation lock + Capacitor + safe-area
       8. src/game/bootstrap.js → bootGame()
            └─ Inisialisasi 22 modul domain secara berurutan ke shared state G (window.KosState)
       9. src/ui/* + src/platform/android-webview.js → Binding HUD & tombol Back Android
      10. startGameApp() (sim-tick-and-wardrobe.js:L1219) → Mulai RAF loop animate() (catalog-and-upgrades.js:L1416)
```

**Loop Utama (`animate()` di `src/systems/catalog-and-upgrades.js:L1416`)**:
- Saat **di dalam Kamar Kos 3D**: render Three.js `G.renderer.render(G.scene, G.camera)` + `tickSimulation(dt)` + `updateCharacter(dt)`.
- Saat **di luar kos 2D (`zone === 'street'`)**: pause shadow/render Three.js 3D → jalankan `G.tickStreetMap2D(dt)` (yang juga menjalankan `G.streetCombat.tick(dt)` + `G.renderStreetMap2DCanvas()`) dan `G.tickNyopet(dt)`.
- Saat **di dalam POV Shop (`*_pov`)**: pause 3D WebGL sepenuhnya (0% beban GPU 3D).

---

## 3. Peta Lengkap Modul JavaScript (`src/` — 47 File)

### A. Core, Config, Game Orchestrator & Platform (9 File)

| File | Baris | Exports / Global API | Fungsi & Tanggung Jawab Utama |
| :--- | :---: | :--- | :--- |
| `src/main.js` | 53 | — | Entry point Vite; mengatur urutan load deterministik seluruh layer. |
| `src/config/game-config.js` | 104 | `GAME_CONFIG`, `getStartMoney`, `DIFFICULTY_PRESETS`, `MODEL_PATHS`, `window.KosConfig` | Konfigurasi saldo dev/prod (`?prod=1`), preset kesulitan, dan path 10 model `.glb`. |
| `src/core/save-manager.js` | 128 | `MASTER_SAVE_KEY`, `LEGACY_SAVE_KEYS`, `KosSave`, `window.KosSave` | Penyimpanan terpadu `anak_kos_save_v17`, migrasi 11 key lama, export/import/reset JSON. |
| `src/core/event-bus.js` | 53 | `KosBus`, `window.KosBus` | Pub/sub ringan antar modul (`on`, `off`, `emit`). |
| `src/game/game-state.js` | 11 | `G`, `window.KosState` | Kontainer state bersama antar 22 modul domain. |
| `src/game/bootstrap.js` | 58 | `bootGame` | Orkestrator urutan `init*` untuk seluruh 22 modul domain. |
| `src/platform/landscape-platform.js` | 180 | `window.toggleV17Fullscreen`, `window.__KOS_PLATFORM__` | Lock landscape PWA/Capacitor, `--app-dvh`, overlay putar layar portrait, lifecycle pause. |
| `src/platform/android-webview.js` | 73 | `window.handleAndroidBackButton` | Handler tombol Back Android + suspend audio saat app masuk background. |

### B. Engine & Procedural Art (`src/engine/` — 7 File)

| File | Baris | Global / Fungsi Utama | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/engine/three-globals.js` | 16 | `window.THREE` | Bundle lokal Three.js `0.128.0` + `GLTFLoader` + `Reflector`. |
| `src/engine/asset-manager.js` | 127 | `window.KosAssets` | Fetch + deduplikasi + cache `ArrayBuffer` GLB (`loadGLBBuffer`) & gambar. |
| `src/engine/env-map.js` | 64 | Environment map generator | Generator PMREM / equirectangular environment reflection kamar 3D. |
| `src/engine/geometry-helpers.js` | 144 | Rounded box / bevel helpers | Helper geometri 3D prosedural untuk furnitur kamar. |
| `src/engine/pbr-textures.js` | 526 | Wood, terrazzo, fabric, wall PBR | Generator tekstur canvas PBR prosedural interior kamar kos. |
| `src/engine/street-textures.js` | 325 | `_makeAsphaltPBR`, `_makeConblockPBR`, `_makePlasterPBR`, `_makeAcOutdoorUnit`, `_makePottedPlantStreet` | Tekstur & properti jalanan 3D (aspal, conblock, plester, AC, pot). |
| `src/engine/npc-pixel-factory.js` | 1414 | `buildBlockyNPC` & builder NPC | Factory karakter NPC prosedural (penumpang KosJek / figur jalanan 3D). |

### C. Scene Kamar Kos 3D (`src/scenes/room/` — 6 File)

| File | Baris | Export & Key `G.*` / Fungsi | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/scenes/room/room-architecture.js` | 1662 | `initRoomArchitecture` · `G.setShadow`, `G.createCafeMenuTexture`, `G.buildOpaqueCeramicCup`, `G.createPressureGaugeTex` | Struktur kamar 3D, lantai terrazzo, dinding limewash, kulkas 3D + item (`registerFridgeItem:L1073`), kompor induksi. |
| `src/scenes/room/kitchen-cafe-dining.js` | 1448 | `initKitchenCafeDining` · `G.espCupLeft` | Area dapur/kafe, meja makan, kursi, rice cooker OLED, mesin espresso, neon sign. |
| `src/scenes/room/bedroom-furniture.js` | 1588 | `initBedroomFurniture` · `G.paintOutsideSky`, `G.updateDuvetDeform` | Kasur & selimut deform, meja gaming PC, monitor, lukisan, langit jendela dinamis. |
| `src/scenes/room/room-decor-and-camera.js` | 1083 | `initRoomDecorAndCamera` · `G.applyLightingAtHour`, `G.setCameraPreset`, `G.showToast`, `G.toggleLamps`, `G.toggleWardrobe`, `G.toggleKitchenDoor`, `G.toggleStove`, `G.brewCafeCoffee`, `G.toggleCurtain` | Pencahayaan 24 jam, preset kamera orbit, interaksi furnitur & toast global. |
| `src/scenes/room/character-controller.js` | 1542 | `initCharacterController` · `G._decodeGzippedGLB`, `G.resolveRoomCollision`, `G.switchCharacterAnim`, `G.loadEmbeddedCharacter`, `G.openCharSelectModal`, `G.resetJoystick`, `G.startPcCutscene`, `window.V189_SELECTED_CHAR` | Loader karakter GLB (`bang_udin`, `sawit_man`, `legenda_owi`), Mixamo rig, kontrol WASD/joystick, duduk di kursi PC/makan, modal ganti karakter. |
| `src/scenes/room/room-cutscenes.js` | 1469 | `initRoomCutscenes` · `G.startKitchenCutscene`, `G.startSleepCutscene`, `G.startMorningWakeBlink`, `G.updateCharacter`, `G.computeSpringArmDistance` | Cutscene masak/kopi dapur, cutscene tidur & bangun pagi, spring-arm kamera anti-tembus dinding. |

### D. Scene Jalan Melati & Kendaraan (`src/scenes/street/` — 4 File)

| File | Baris | Export & Key `G.*` / Fungsi | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/scenes/street/street-2d-renderer.js` | 1612 | `initStreet2DRenderer` · `G.openStreetMap2D`, `G.closeStreetMap2D`, `G.navigateStreetMap2D`, `G.renderStreetMap2DCanvas:L622`, `G.tickStreetMap2D:L1129`, `G.v17IsLandmarkOpen`, `G.v17IsNightCurfew` | Engine canvas 2D Jalan Melati (Zona 0/1/2), jam buka toko, mobil lalu-lalang, Warga/Karyawan/Pemulung, kontrol keyboard (`A/D/E/J/K/Shift/3/M`) & tombol sentuh, integrasi render & tick `G.streetCombat`. |
| `src/scenes/street/street-2d-assets-and-hud.js` | 1052 | `initStreet2DAssetsAndHud` · `G.isStreetMap2DActive`, `G.setStreetMap2DMode`, `G.transitionStreetMap2DZone`, `G.syncStreetMap2DHud`, `G.completeStreetMap2DKosJekStep`, `window._applySm2dCharacterSprites` | Preload sprite 2D jalan & karakter (`SM2D_RASTER_ASSETS`), perpindahan zona, toggle jalan/motor (`.sm2d-mode-bike`), HUD luar & overlay KosJek 2D. |
| `src/scenes/street/street-3d-and-missions.js` | 1256 | `initStreet3DAndMissions` · `G.getBeatDragPerfStats`, `G.saveBeatDragState`, `G.playBeatDragStarterSfx`, `G.tryQuickRefuelBeatDrag`, `G.acceptKosJekOffer`, `G.cancelCourierMission` | Fisika/audio/BBM/tune-up BeAT Drag, sistem misi kurir KosJek (offer, accept, cancel, rating). |
| `src/scenes/street/beat-drag-and-zones.js` | 1264 | `initBeatDragAndZones` · `G.switchWorldZone:L872`, `G.tickCourierMission`, `G.mountBeatDrag`, `G.dismountBeatDrag`, `G.getMbgFreeQuotaAvailable`, `G.consumeMbgFreeQuota` | Router zona dunia (`interior`, `street`, `*_pov`), render UI aplikasi KosJek, kuota makan gratis MBG harian. |

### E. Scene Toko POV (`src/scenes/shops/` — 1 File)

| File | Baris | Export & Key `G.*` / `window.*` | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/scenes/shops/pov-shop-engine.js` | 1694 | `initPovShopEngine` · `G.openPovShop:L812`, `G.closePovShop:L847`, `window._v19Sync{Bengkel,Mbg,Kopdes,Gorengan,Warung,Bakso}Ui` | Mesin toko POV interaktif (hotspot rak, keranjang kresek terbang, nota kasir, tune-up Bengkel, klaim MBG). |

### F. Combat & Street Crime (`src/scenes/combat/` — 2 File)

| File | Baris | Export & Key `G.*` / Fungsi | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/scenes/combat/street-combat-2d.js` | 1089 | `createStreetCombat2D` · `triggerAttack:L449`, `resolvePlayerHit:L477`, `startFight:L338`, `finishFight:L354`, `tick:L552`, `drawPlayer:L815`, `drawEnemy`, `drawVFX`, `getBattleScale:L785`, `getCameraTransform:L789`, `worldToScreen:L806` | **Sistem Gulet Jalanan langsung di 2D luar kos** (tanpa arena terpisah): pukul/tendang bebas kapan saja, timing asli Sawit Man (`0,92d`/`0,96d`) & Legenda Owi, kalibrasi skala & posisi lompat, AI NPC lawan, *battle scale* `1,20x` + *camera zoom* `1,16x`, sparks/slash/damage floats, KO & loot, IGD RS Melati. |
| `src/scenes/combat/street-brawl.js` | 458 | `initStreetBrawl` · `G.streetCombat`, `window.StreetCombat`, `window.openStreetBrawl`, `window.closeStreetBrawl`, `G._setStreetHeat`, `G.handleStreetMap2DNpcClick`, `G.tickNyopet` | Data sprite tarung (`STREET_BRAWL_ASSETS`, `V189_SAWIT_BRAWL_ASSETS`, `V202_OWI_BRAWL_ASSETS`), mini-game **Nyopet**, sistem **Heat 0–3** & patroli polisi, pill aksi NPC & *speech bubble* (tracking zoom). |

### G. Gameplay Systems (`src/systems/` — 10 File)

| File | Baris | Export & Key `G.*` / `window.*` | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/systems/survival-core.js` | 1377 | `initSurvivalCore` · `G.applyDifficulty`, `G.takeKasbonLoan`, `G.triggerDailyRandomEvent`, `G.playTone`, `G.formatRp`, `G.updateSimHUD`, `G.saveStage4Progress`, `G.openPlnModal` | Inti ekonomi survival, token listrik PLN 20 digit, pinjaman Kasbon, SFX Web Audio, HUD status utama. |
| `src/systems/sim-tick-and-wardrobe.js` | 1911 | `initSimTickAndWardrobe` · `G.tickSimulation:L17`, `G.openWardrobeModal`, `G.applyEquippedSkin`, `startGameApp:L1219`, `window.openRsMelatiModal`, `window.openPolsekMelatiModal`, `window.triggerPolsekPatrolStop` | Simulasi waktu & kebutuhan (lapar/energi/mood/kWh), lemari pakaian & skin 3D, RS Melati, Polsek Melati, dan fungsi boot `startGameApp`. |
| `src/systems/catalog-and-upgrades.js` | 1693 | `initCatalogAndUpgrades` · `G.animate:L1416`, `G.buyGearUpgrade`, `G.toggleOrBuyDecor`, `G.getRoomComfortScore`, `G.syncRoomUpgradeMeshes` | Main RAF loop `animate()`, katalog upgrade hardware/dekor kamar 3D, skor kenyamanan kamar, generator thumbnail produk. |
| `src/systems/unboxing-3d.js` | 1905 | `initUnboxing3D` · `G.queueDeliveryOrder`, `G.buyEquipment`, `G.unboxNextParcel`, `G.renderThisPcApp` | Sistem kirim paket kurir, animasi unboxing paket 3D di depan pintu, pasang komponen PC. |
| `src/systems/meals-and-interactions.js` | 1280 | `initMealsAndInteractions` · `G.serveWartegOnTable`, `G.eatNextServedMeal`, `G.disposeAllTrashToBin`, `G.openPcModal`, `G.triggerSleep`, `G.finishNextDay`, `G.restartSim`, `G.triggerFaint`, `G.triggerNearestInteraction` | Makan di meja, buang sampah, interaksi `[E]` kamar, tidur ganti hari, pingsan, window manager PC OS. |
| `src/systems/koswork-and-fridge.js` | 1398 | `initKosWorkAndFridge` · `G.syncKosWorkRigBar`, `G.advanceWorkTap`, `G.openFridgeModal`, `G.focusFridgeItem` | Mini-game kerja freelance KosWork (Data/Banner/Code), pencarian KosMart, inspeksi item 3D di dalam kulkas. |
| `src/systems/smartphone-os.js` | 1361 | `initSmartphoneOS` · `G.openGtaPhone`, `G.closeGtaPhone`, `G.openPhoneApp`, `G.logPhoneTx`, `G.pushPhoneNotification`, `G.useMie` | Sistem HP in-game (Home, KosPay, WhatUp, KosJek, belanja online, notifikasi push). |
| `src/systems/showroom-jaya.js` | 965 | `initShowroomJaya` · `window.ShowroomSystem`, `window.openShowroomModal` | Showroom kendaraan (BeAT Drag, NMAX, Brio), pembelian tunai/kredit & render kendaraan 2D di jalan. |
| `src/systems/weather-and-social.js` | 1206 | `initWeatherAndSocial` · `window.WeatherSystem`, `window.SocialSystem`, `window.KosJekProSystem` | Cuaca dinamis (cerah/mendung/hujan 2D + surge tarif), sistem relasi warga, visual jalan & penumpang KosJek Pro. |
| `src/systems/playable-events.js` | 1571 | `initPlayableEvents` · `window.PlayableEventsSystem`, `window.SidewalkLifeSystem`, `window.TrafficVarietySystem` | Event jalanan interaktif, variasi kendaraan lalu lintas (motor/angkot/mobil), animasi kehidupan trotoar. |

### H. UI Helper & Icon Modules (`src/ui/` — 9 File)

| File | Baris | Global / Fungsi | Tanggung Jawab |
| :--- | :---: | :--- | :--- |
| `src/ui/shop-banners.js` | 473 | `buildShopHeaderSVG`, `buildShopItemBannerSVG` | Generator SVG banner & header toko jalanan. |
| `src/ui/nota-icons.js` | 330 | `window.NOTA_CUSTOM_ICONS`, `window.BukuTargetSystem` | Ikon custom nota & sistem misi/milestone **Buku Target**. |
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
| 1 | `src/css/01_base_legacy.css` | 15.625 | Pondasi layout kamar 3D, modal PC, HP, kulkas, toko, dialog, HUD v16–v18. |
| 2 | `src/css/inzoi_glass_uikit.css` | 2.463 | Tema Frosted Glass HUD utama (indoor & outdoor). |
| 3 | `src/css/inzoi_light_os_uikit.css` | 2.696 | Tema Light OS untuk modal PC, HP, dan panel modern. |
| 4 | `src/css/02_hybrid_modern_hud.css` | 3.608 | Penyelarasan HUD hybrid & drawer kontrol. |
| 5 | `src/css/03_v19_outdoor_and_povs.css` | 3.925 | **HUD Luar Kos 2D** (`#street-map-2d`, tombol `#sm2d-btn-punch`/`#sm2d-btn-kick`, live bar `#sm2d-combat-hud`) + 6 POV Shop + RS/Polsek/Showroom. |
| 6 | `src/css/04_v20_social_minigames_duel.css` | 1.322 | Modal Sosial, Buku Target, Playable Events, Nyopet, dan styling duel. |
| 7 | `src/css/05_platform_android_landscape.css` | 128 | Safe-area notch, `100dvh`, overlay rotate portrait→landscape, z-index `#loading-overlay`. |

---

## 5. Peta Region DOM & ID Penting (`index.html` — 3.112 Baris)

| Line | Element ID | Fungsi |
| :---: | :--- | :--- |
| `L30` | `#loading-overlay` | Layar loading awal (*Menyiapkan Kamar Kos...*). |
| `L35` | `#canvas-container` | Container WebGL Three.js Kamar Kos 3D. |
| `L66` | `#street-map-2d` | Root scene Jalan Melati 2D (`#sm2d-canvas` di `L67`). |
| `L112` | `#sm2d-npc-pill` | Kartu aksi warga (*Nyopet* / *Ajak Ribut*) + `#sm2d-npc-bubble` (`L124`). |
| `L144` | `#sm2d-hud-top` | Top HUD Frosted Glass luar kos (Zona, Cuaca, Heat, Jam, Uang, HP, Kos). |
| `L216` | `#sm2d-combat-hud` | **Bar live Gulet Jalanan** (Hero HP, Combo/Badge, tombol `Kabur`, Enemy HP). |
| `L238` | `#sm2d-hud-bottom` | Switch mode Jalan / Motor + bar BBM. |
| `L272` | `#sm2d-touch-left` | Tombol arah kiri/kanan (`#sm2d-btn-left`, `#sm2d-btn-right`). |
| `L282` | `#sm2d-touch-right` | Tombol `Lari`, `Aksi`, **`#sm2d-btn-punch` (`J`)**, dan **`#sm2d-btn-kick` (`K`)**. |
| `L342` | `#pov-shop-overlay` | Overlay 6 toko POV (Warung, Kopdes, MBG, Bakso, Gorengan, Bengkel). |
| `L1205` | `#nyopet-overlay` | Mini-game timing bar Nyopet. |
| `L1238` | `#rs-melati-modal` | Modal Klinik & RS Melati (IGD/Berobat). |
| `L1450` | `#polsek-melati-modal` | Modal Polsek Melati (SKCK & Patroli di `L1609`). |
| `L1672` | `#buku-target-modal` | Modal Buku Target / Milestone. |
| `L1697` | `#social-modal` | Modal Relasi Warga & Sosial. |
| `L1742` | `#playable-event-modal` | Modal Playable Events + `#evt-live-hud` (`L1796`). |
| `L1811` | `#showroom-modal` | Modal Showroom Jaya (Motor & Mobil). |
| `L1944` | `#modal-street-shop` | Modal toko fallback / daftar item. |
| `L2095` | `#wardrobe-modal` | Modal Lemari Pakaian & ganti skin Bang Udin. |
| `L2152` | `#fridge-hud` | HUD Kulkas 3D & inspeksi makanan/minuman. |
| `L2248` | `#gta-phone-wrap` | Smartphone OS in-game. |
| `L2344` | `#modal-pc` | Desktop PC OS (KosWork, KosMart, Upgrade, This PC). |
| `L2845` | `#modal-char-select` | Modal pilih karakter (Bang Udin, Sawit Man, Legenda Owi). |

---

## 6. Peta Aset Produksi (`public/game-assets/`)

- **Manifest**: `public/game-assets/manifest.json`
- **Gambar 2D**: `public/game-assets/images/` — **520 file** `.webp`/`.jpg` terdeduplikasi (melayani diorama jalan, sprite jalan/attack/kick 3 hero, sprite 3 musuh, POV toko, kendaraan, dan ikon).
- **Ikon PWA**: `public/icons/icon.svg`, `icon-192.png`, `icon-512.png`.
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
- **Tes saldo mode produksi (non-testing)**: buka `http://localhost:5173/?prod=1`
- **Capacitor Android**: `npm.cmd run cap:sync` / `npm.cmd run cap:android`
