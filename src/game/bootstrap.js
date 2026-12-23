// ============================================================================
// Anak Kos Survival Simulator — Modular Game Bootstrapper (22 Domain Modules)
// Every module is balanced at ~1k–2k lines over shared state G.
// ============================================================================

import { G } from './game-state.js';

import { initRoomArchitecture } from '../scenes/room/room-architecture.js';
import { initKitchenCafeDining } from '../scenes/room/kitchen-cafe-dining.js';
import { initBedroomFurniture } from '../scenes/room/bedroom-furniture.js';
import { initRoomDecorAndCamera } from '../scenes/room/room-decor-and-camera.js';
import { initCharacterController } from '../scenes/room/character-controller.js';
import { initRoomCutscenes } from '../scenes/room/room-cutscenes.js';
import { initCatalogAndUpgrades } from '../systems/catalog-and-upgrades.js';
import { initSurvivalCore } from '../systems/survival-core.js';
import { initUnboxing3D } from '../systems/unboxing-3d.js';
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

export function bootGame() {
  initRoomArchitecture(G);
  initKitchenCafeDining(G);
  initBedroomFurniture(G);
  initRoomDecorAndCamera(G);
  initCharacterController(G);
  initRoomCutscenes(G);
  initCatalogAndUpgrades(G);
  initSurvivalCore(G);
  initUnboxing3D(G);
  initMealsAndInteractions(G);
  initKosWorkAndFridge(G);
  initSmartphoneOS(G);
  initStreet3DAndMissions(G);
  initBeatDragAndZones(G);
  initStreet2DAssetsAndHud(G);
  initStreet2DRenderer(G);
  initShowroomJaya(G);
  initWeatherAndSocial(G);
  initPlayableEvents(G);
  initPovShopEngine(G);
  initStreetBrawl(G);
  initSimTickAndWardrobe(G);
  return G;
}

bootGame();
