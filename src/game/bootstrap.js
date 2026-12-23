// ============================================================================
// Anak Kos Survival Simulator — Modular Game Bootstrapper
// Initializes all 12 domain modules in deterministic order over shared state G.
// ============================================================================

import { G } from './game-state.js';

// 3D Kamar Kos & Character
import { initRoomShell } from '../scenes/room/room-shell.js';
import { initBedroomDesk } from '../scenes/room/bedroom-desk.js';
import { initCharacterAndCutscenes } from '../scenes/room/character-cutscenes.js';

// Core Gameplay Systems
import { initCatalogAndUpgrades } from '../systems/catalog-and-upgrades.js';
import { initSurvivalAndDelivery } from '../systems/survival-and-delivery.js';
import { initKosWorkAndPhone } from '../systems/koswork-and-phone.js';

// Outdoor Street (3D + 2D), Showroom, Weather & Social
import { initStreet3DAndKosJek } from '../scenes/street/street-3d-and-kosjek.js';
import { initStreet2DEngine } from '../scenes/street/street-2d-engine.js';
import { initShowroomWeatherSocial } from '../systems/showroom-weather-social.js';

// POV Shops, Street Brawl 2.5D & Simulation Tick / Wardrobe / Zone 3
import { initPovShopEngine } from '../scenes/shops/pov-shop-engine.js';
import { initStreetBrawl } from '../scenes/combat/street-brawl.js';
import { initSimTickAndWardrobe } from '../systems/sim-tick-and-wardrobe.js';

export function bootGame() {
  initRoomShell(G);
  initBedroomDesk(G);
  initCharacterAndCutscenes(G);
  initCatalogAndUpgrades(G);
  initSurvivalAndDelivery(G);
  initKosWorkAndPhone(G);
  initStreet3DAndKosJek(G);
  initStreet2DEngine(G);
  initShowroomWeatherSocial(G);
  initPovShopEngine(G);
  initStreetBrawl(G);
  initSimTickAndWardrobe(G);
  return G;
}

bootGame();
