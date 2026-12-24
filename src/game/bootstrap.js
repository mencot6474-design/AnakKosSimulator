// ============================================================================
// Anak Kos Survival Simulator — Modular Game Bootstrapper (22 Domain Modules)
// Every module is balanced at ~1k–2k lines over shared state G.
// ============================================================================

import { G } from './game-state.js';
import { WORLD_ZONES, getZoneDef, getActiveZones, getActiveZoneCount, getZoneNeighbors, getZonePreloadWindow, getZoneBgImage, getZoneNightGlowXs, buildSm2dZonesFromWorld, isStreetBlockingModalOpen, STREET_BLOCKING_MODAL_SELECTOR } from '../config/world-zones.js';
import { INTERIOR_REGISTRY, getInteriorDef, enterBuilding, register3DInterior, disposeActive3DInterior, getActiveBuildingId } from '../config/interior-registry.js';
import { initEconomyWallet } from '../systems/economy-wallet.js';
import { initQrisPaymentUI } from '../systems/qris-payment-ui.js';
import { initBackpackSystem } from '../systems/backpack-system.js';
import { initCookingSystem } from '../systems/cooking-system.js';
import { initZone4Hub } from '../systems/zone4-hub.js';
import { initZone5Hub } from '../systems/zone5-hub.js';
import { initVehicleMods } from '../systems/vehicle-mods.js';

import { initRoomArchitecture } from '../scenes/room/room-architecture.js';
import { initKitchenCafeDining } from '../scenes/room/kitchen-cafe-dining.js';
import { initBedroomFurniture } from '../scenes/room/bedroom-furniture.js';
import { initRoomDecorAndCamera } from '../scenes/room/room-decor-and-camera.js';
import { initCharacterController } from '../scenes/room/character-controller.js';
import { initRoomCutscenes } from '../scenes/room/room-cutscenes.js';
import { initCatalogAndUpgrades } from '../systems/catalog-and-upgrades.js';
import { initSurvivalCore } from '../systems/survival-core.js';
import { initAudioManager } from '../systems/audio-manager.js';
import { initMealsAndInteractions } from '../systems/meals-and-interactions.js';
import { initKosWorkAndFridge } from '../systems/koswork-and-fridge.js';
import { initSmartphoneOS } from '../systems/smartphone-os.js';
import { initStreet3DAndMissions } from '../scenes/street/street-3d-and-missions.js';
import { initBeatDragAndZones } from '../scenes/street/beat-drag-and-zones.js';
import { initStreet2DAssetsAndHud } from '../scenes/street/street-2d-assets-and-hud.js';
import { initStreet2DRenderer } from '../scenes/street/street-2d-renderer.js';
import { initShowroomJaya } from '../systems/showroom-jaya.js';
import { initWeatherAndSocial } from '../systems/weather-and-social.js';
import { initPlayableEvents } from '../systems/playable-events.js';
import { initPovShopEngine } from '../scenes/shops/pov-shop-engine.js';
import { initStreetBrawl } from '../scenes/combat/street-brawl.js';
import { initSimTickAndWardrobe } from '../systems/sim-tick-and-wardrobe.js';
import { createSaveSlotManager } from '../core/save-slots.js';
import { initMainMenu } from '../ui/main-menu.js';

export function bootGame() {
  initRoomArchitecture(G);
  initKitchenCafeDining(G);
  initBedroomFurniture(G);
  initRoomDecorAndCamera(G);
  initCharacterController(G);
  initRoomCutscenes(G);
  initCatalogAndUpgrades(G);
  initSurvivalCore(G);
  initAudioManager(G);
  initEconomyWallet(G);
  initQrisPaymentUI(G);
  initBackpackSystem(G);
  initCookingSystem(G);
  initZone4Hub(G);
  initZone5Hub(G);
  initMealsAndInteractions(G);
  initKosWorkAndFridge(G);
  initSmartphoneOS(G);
  initStreet3DAndMissions(G);
  initBeatDragAndZones(G);
  initStreet2DAssetsAndHud(G);
  initStreet2DRenderer(G);
  initShowroomJaya(G);
  initVehicleMods(G);
  initWeatherAndSocial(G);
  initPlayableEvents(G);
  initPovShopEngine(G);
  initStreetBrawl(G);
  initSimTickAndWardrobe(G);
  createSaveSlotManager(G);
  initMainMenu(G);

  // Expose data-driven registries & pluggable interior helpers on G
  G.WORLD_ZONES = WORLD_ZONES;
  G.getZoneDef = getZoneDef;
  G.getActiveZones = getActiveZones;
  G.getActiveZoneCount = getActiveZoneCount;
  G.getZoneNeighbors = getZoneNeighbors;
  G.getZonePreloadWindow = getZonePreloadWindow;
  G.getZoneBgImage = (zoneId) => getZoneBgImage(G, zoneId);
  G.getZoneNightGlowXs = getZoneNightGlowXs;
  G.buildSm2dZonesFromWorld = buildSm2dZonesFromWorld;
  G.isStreetBlockingModalOpen = isStreetBlockingModalOpen;
  G.STREET_BLOCKING_MODAL_SELECTOR = STREET_BLOCKING_MODAL_SELECTOR;
  G.INTERIOR_REGISTRY = INTERIOR_REGISTRY;
  G.getInteriorDef = getInteriorDef;
  G.enterBuilding = (id, opts) => enterBuilding(G, id, opts);
  G.register3DInterior = register3DInterior;
  G.disposeActive3DInterior = disposeActive3DInterior;
  G.getActiveBuildingId = getActiveBuildingId;
  return G;
}

bootGame();
