// ============================================================================
// Module: src/scenes/room/kitchen-cafe-dining.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import THREE from '../../engine/three-globals.js';
import { createRoundedBox } from '../../engine/geometry-helpers.js';

export function initKitchenCafeDining(G) {
    const espressoGroup = new THREE.Group();
    espressoGroup.position.set(-2.40, 0.923, 4.18);
    // Low anti-slip machine feet (recessed under rear boiler body + drip tray support)
    [[-0.24, -0.22], [0.06, -0.22], [-0.24, 0.22], [0.06, 0.22]].forEach(([fx, fz]) => {
      const mf = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.018, 14), G.matDarkMetal);
      mf.position.set(fx, 0.009, fz);
      espressoGroup.add(mf);
    });
    // Rear boiler housing (x: -0.28 -> +0.08, top y = 0.390)
    const espChassis = new THREE.Mesh(createRoundedBox(0.36, 0.37, 0.56, 0.020, 6), G.matEspressoGreen);
    espChassis.position.set(-0.10, 0.205, 0);
    espChassis.userData.action = 'brewCoffee';
    G.interactiveObjects.push(espChassis);
    // Recessed brushed stainless brewing backsplash (x: +0.07 -> +0.10, leaves 19cm open brew bay in front!)
    const espFrontChrome = new THREE.Mesh(createRoundedBox(0.032, 0.33, 0.50, 0.008, 4), G.matChrome);
    espFrontChrome.position.set(0.085, 0.202, 0);
    espFrontChrome.userData.action = 'brewCoffee';
    G.interactiveObjects.push(espFrontChrome);
    // Iconic cantilevered upper brew-head overhang (x: +0.06 -> +0.245, flush top y = 0.390)
    const espHeaderStrip = new THREE.Mesh(createRoundedBox(0.185, 0.116, 0.54, 0.014, 5), G.matEspressoGreen);
    espHeaderStrip.position.set(0.152, 0.332, 0);
    espHeaderStrip.userData.action = 'brewCoffee';
    G.interactiveObjects.push(espHeaderStrip);
    // Brushed stainless under-soffit plate + warm barista LED work-light bar illuminating the cups
    const espSoffit = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.008, 0.49), G.matChrome);
    espSoffit.position.set(0.158, 0.273, 0);
    const espWorkLed = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.004, 0.42), new THREE.MeshBasicMaterial({ color: 0xfff3d6 }));
    espWorkLed.position.set(0.125, 0.268, 0);
    // Subtle brushed stainless front fascia trim strip on the cantilevered brow
    const espFrontBadge = new THREE.Mesh(createRoundedBox(0.008, 0.074, 0.48, 0.003, 3), G.matChrome);
    espFrontBadge.position.set(0.244, 0.332, 0);
    // Protruding stainless drip tray extending cleanly forward (x: +0.09 -> +0.29)
    const espDripTray = new THREE.Mesh(createRoundedBox(0.20, 0.034, 0.52, 0.008, 5), G.matChrome);
    espDripTray.position.set(0.19, 0.025, 0);
    const espDripWell = new THREE.Mesh(new THREE.BoxGeometry(0.168, 0.004, 0.48), G.matDarkMetal);
    espDripWell.position.set(0.192, 0.043, 0);
    for (let gb = 0; gb < 14; gb++) {
      const gBar = new THREE.Mesh(new THREE.BoxGeometry(0.164, 0.003, 0.008), G.matChrome);
      gBar.position.set(0.192, 0.045, -0.215 + gb * 0.033);
      espressoGroup.add(gBar);
    }
    // Top brushed brass cup-warmer guard rail
    const railBack = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.48, 12), G.matBrass);
    railBack.rotation.x = Math.PI / 2; railBack.position.set(-0.24, 0.425, 0);
    [-0.24, 0.24].forEach((rz) => {
      const rSide = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.34, 12), G.matBrass);
      rSide.rotation.z = Math.PI / 2; rSide.position.set(-0.07, 0.425, rz);
      const rPost1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.038, 10), G.matBrass);
      rPost1.position.set(-0.24, 0.406, rz);
      const rPost2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.038, 10), G.matBrass);
      rPost2.position.set(0.10, 0.406, rz);
      espressoGroup.add(rSide, rPost1, rPost2);
    });
    espressoGroup.add(espChassis, espFrontChrome, espHeaderStrip, espSoffit, espWorkLed, espFrontBadge, espDripTray, espDripWell, railBack);

    // Twin Commercial Group Heads hanging from overhang + Walnut Brew Paddles + Portafilters + Centered Stoneware Cups
    G.espCupLeft = null;
    [-0.13, 0.13].forEach((gz, idx) => {
      // Exposed saturated group head descending cleanly from under-soffit (y: 0.273 -> 0.222)
      const grpHead = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.037, 0.054, 22), G.matChrome);
      grpHead.position.set(0.198, 0.246, gz);
      const pfBasket = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.029, 0.028, 20), G.matChrome);
      pfBasket.position.set(0.198, 0.207, gz);
      // Twin-spout brass diverter directly above cup center
      const pfSpoutHub = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.007, 0.014, 14), G.matBrass);
      pfSpoutHub.position.set(0.198, 0.188, gz);
      const pfSpoutL = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.0032, 0.014, 10), G.matBrass);
      pfSpoutL.rotation.x = 0.35; pfSpoutL.position.set(0.198, 0.180, gz - 0.008);
      const pfSpoutR = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.0032, 0.014, 10), G.matBrass);
      pfSpoutR.rotation.x = -0.35; pfSpoutR.position.set(0.198, 0.180, gz + 0.008);
      const pfCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.011, 0.026, 12), G.matBrass);
      pfCollar.rotation.z = Math.PI / 2; pfCollar.position.set(0.240, 0.208, gz);
      const pfHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, 0.115, 16), G.matWalnut);
      pfHandle.rotation.z = Math.PI / 2; pfHandle.position.set(0.304, 0.206, gz);
      // Walnut mechanical brew paddle mounted on front brow
      const paddleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.018, 12), G.matBrass);
      paddleStem.position.set(0.256, 0.308, gz);
      const paddle = new THREE.Mesh(createRoundedBox(0.038, 0.012, 0.022, 0.004, 4), G.matWalnut);
      paddle.position.set(0.266, 0.316, gz);
      // Sculpted opaque stoneware espresso cup on saucer — 100% unobstructed on drip grate (5.4cm clearance behind!)
      const cup = G.buildOpaqueCeramicCup(idx === 0 ? G.matBarCerCream : G.matBarCerSage, true, true, 0.96);
      cup.position.set(0.198, 0.047, gz);
      cup.rotation.y = Math.PI * 0.35;
      if (idx === 0) G.espCupLeft = cup;
      espressoGroup.add(grpHead, pfBasket, pfSpoutHub, pfSpoutL, pfSpoutR, pfCollar, pfHandle, paddleStem, paddle, cup);
    });

    // Articulated Curved Chrome Steam Wand (TubeGeometry) + Rotary Steam Knob + 9-Bar Pressure Gauge
    const wandCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.185, 0.272, 0.222),
      new THREE.Vector3(0.225, 0.225, 0.236),
      new THREE.Vector3(0.238, 0.145, 0.238),
      new THREE.Vector3(0.215, 0.095, 0.222)
    ]);
    const steamWand = new THREE.Mesh(new THREE.TubeGeometry(wandCurve, 18, 0.0048, 10, false), G.matChrome);
    const wandGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.034, 12), G.matDarkMetal);
    wandGrip.position.set(0.230, 0.205, 0.237);
    const steamKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.022, 16), G.matWalnut);
    steamKnob.rotation.z = Math.PI / 2; steamKnob.position.set(0.258, 0.332, 0.215);
    const gaugeRim = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.014, 24), G.matBrass);
    gaugeRim.rotation.z = Math.PI / 2; gaugeRim.position.set(0.249, 0.332, 0);
    const gaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.023, 24), new THREE.MeshBasicMaterial({ map: G.createPressureGaugeTex() }));
    gaugeFace.rotation.y = Math.PI / 2; gaugeFace.position.set(0.257, 0.332, 0);
    const espLed = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 12, 12), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    espLed.position.set(0.250, 0.342, -0.21);

    // Warmed Opaque Stoneware Cups Stacked Neatly Upside-Down on Top Cup Warmer
    [
      { x: -0.14, z: -0.15, mat: G.matBarCerCream },
      { x: -0.02, z: -0.15, mat: G.matBarCerClay },
      { x: -0.14, z: -0.03, mat: G.matBarCerSage },
      { x: -0.02, z: -0.03, mat: G.matBarCerCream },
      { x: -0.08, z:  0.11, mat: G.matBarCerCharcoal }
    ].forEach((tc, ti) => {
      const topCup = G.buildOpaqueCeramicCup(tc.mat, false, false, 1.05);
      topCup.rotation.x = Math.PI; // upside down on warmer like a real specialty cafe!
      topCup.rotation.y = ti * 0.9;
      topCup.position.set(tc.x, 0.448, tc.z);
      espressoGroup.add(topCup);
    });

    // Coffee Brewing Steam Puffs
    const coffeeSteamPuffs = []; G.coffeeSteamPuffs = coffeeSteamPuffs;
    for (let p = 0; p < 5; p++) {
      const cp = new THREE.Mesh(new THREE.SphereGeometry(0.02 + p * 0.005, 10, 10), G.steamMat.clone());
      cp.position.set(0.198, 0.11 + p * 0.055, -0.13);
      cp.userData.phase = p * 1.1;
      espressoGroup.add(cp);
      coffeeSteamPuffs.push(cp);
    }
    espressoGroup.add(steamWand, wandGrip, steamKnob, gaugeRim, gaugeFace, espLed);
    G.coffeeBarGroup.add(espressoGroup);

    // 2. FELLOW ODE / PICO STYLE SPECIALTY BURR GRINDER (100% Opaque Matte-Black + Walnut Lid, Z = 3.55)
    const grinderGrp = new THREE.Group();
    grinderGrp.position.set(-2.44, 0.923, 3.55);
    const gBase = new THREE.Mesh(createRoundedBox(0.18, 0.022, 0.145, 0.006, 5), G.matDarkMetal);
    gBase.position.y = 0.011;
    const gTower = new THREE.Mesh(createRoundedBox(0.12, 0.24, 0.125, 0.014, 5), G.matBarCerCharcoal);
    gTower.position.set(-0.025, 0.138, 0);
    // Matte-charcoal single-dose bean hopper with solid walnut lid (NO clear glass!)
    const gHopper = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.044, 0.088, 24), G.matDarkMetal);
    gHopper.position.set(-0.025, 0.298, 0);
    const gHopperLid = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.016, 24), G.matWalnut);
    gHopperLid.position.set(-0.025, 0.348, 0);
    // Knurled brass grind-setting dial + stainless chute + magnetic matte-black dosing cup
    const gDial = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.016, 24), G.matBrass);
    gDial.rotation.z = Math.PI / 2; gDial.position.set(0.040, 0.195, 0);
    const gChute = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.036, 16), G.matChrome);
    gChute.rotation.z = -0.35; gChute.position.set(0.045, 0.135, 0);
    const gDosingCup = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.026, 0.068, 22), G.matDarkMetal);
    gDosingCup.position.set(0.052, 0.056, 0);
    const gDosingRim = new THREE.Mesh(new THREE.TorusGeometry(0.030, 0.0025, 8, 22), G.matBrass);
    gDosingRim.rotation.x = Math.PI / 2; gDosingRim.position.set(0.052, 0.090, 0);
    grinderGrp.add(gBase, gTower, gHopper, gHopperLid, gDial, gChute, gDosingCup, gDosingRim);
    G.coffeeBarGroup.add(grinderGrp);

    // 3. JAPANDI WABI-SABI CERAMIC POUR-OVER STATION & FELLOW STAGG GOOSENECK KETTLE (Z = 4.80, ZERO Clear Glass!)
    function createScaleOledTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 64;
      const g = c.getContext('2d');
      g.fillStyle = '#090b0f'; g.fillRect(0, 0, 256, 64);
      g.fillStyle = '#94a3b8'; g.font = '600 28px monospace'; g.textAlign = 'left';
      g.fillText('0:42', 18, 42);
      g.fillStyle = '#f8fafc'; g.font = '700 30px monospace'; g.textAlign = 'right';
      g.fillText('245.0g', 238, 42);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    const v60Grp = new THREE.Group();
    v60Grp.position.set(-2.36, 0.923, 4.80);
    // Minimalist Acaia-style digital coffee scale with live OLED readout
    const v60Scale = new THREE.Mesh(createRoundedBox(0.145, 0.018, 0.145, 0.005, 5), G.matDarkMetal);
    v60Scale.position.y = 0.009;
    const v60ScaleDisplay = new THREE.Mesh(new THREE.PlaneGeometry(0.105, 0.024), new THREE.MeshBasicMaterial({ map: createScaleOledTex() }));
    v60ScaleDisplay.rotation.x = -Math.PI / 2; v60ScaleDisplay.rotation.z = Math.PI / 2;
    v60ScaleDisplay.position.set(0.052, 0.0186, 0);
    // Opaque Matte-Charcoal Ceramic Pour-Over Server (LatheGeometry + curved ceramic handle — ZERO clear glass!)
    const serverPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.048, 0.002),
      new THREE.Vector2(0.058, 0.032),
      new THREE.Vector2(0.048, 0.088),
      new THREE.Vector2(0.039, 0.118),
      new THREE.Vector2(0.042, 0.126),
      new THREE.Vector2(0.036, 0.126),
      new THREE.Vector2(0.034, 0.095)
    ];
    const v60Server = new THREE.Mesh(new THREE.LatheGeometry(serverPts, 28), G.matBarCerCharcoal);
    v60Server.position.y = 0.018;
    const v60ServerHandle = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0055, 10, 20, Math.PI * 1.15), G.matBarCerCharcoal);
    v60ServerHandle.position.set(-0.048, 0.082, 0); v60ServerHandle.rotation.z = Math.PI * 0.56;
    // Sculpted Fluted Ceramic V60 Dripper in Warm Cream Stoneware + Paper Filter Cone
    const dripperPts = [
      new THREE.Vector2(0.016, 0.000),
      new THREE.Vector2(0.046, 0.000),
      new THREE.Vector2(0.046, 0.008),
      new THREE.Vector2(0.020, 0.012),
      new THREE.Vector2(0.058, 0.084),
      new THREE.Vector2(0.054, 0.086),
      new THREE.Vector2(0.016, 0.016)
    ];
    const v60Dripper = new THREE.Mesh(new THREE.LatheGeometry(dripperPts, 28), G.matBarCerCream);
    v60Dripper.position.y = 0.142;
    const v60Filter = new THREE.Mesh(new THREE.ConeGeometry(0.049, 0.072, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xeae2d2, roughness: 0.92, side: THREE.DoubleSide }));
    v60Filter.rotation.x = Math.PI; v60Filter.position.y = 0.194;
    v60Grp.add(v60Scale, v60ScaleDisplay, v60Server, v60ServerHandle, v60Dripper, v60Filter);
    G.coffeeBarGroup.add(v60Grp);

    // Fellow Stagg EKG Matte-Black Gooseneck Electric Kettle (Z = 4.99)
    const kettleGrp = new THREE.Group();
    kettleGrp.position.set(-2.53, 0.923, 4.99);
    const kBase = new THREE.Mesh(createRoundedBox(0.145, 0.016, 0.145, 0.005, 4), G.matDarkMetal);
    kBase.position.y = 0.008;
    const kDial = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.010, 18), G.matBrass);
    kDial.position.set(0.048, 0.019, 0.046);
    const kBodyPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.056, 0.002),
      new THREE.Vector2(0.058, 0.032),
      new THREE.Vector2(0.048, 0.132),
      new THREE.Vector2(0.045, 0.142),
      new THREE.Vector2(0.001, 0.144)
    ];
    const kBody = new THREE.Mesh(new THREE.LatheGeometry(kBodyPts, 28), G.matBarCerCharcoal);
    kBody.position.y = 0.016;
    const kLidKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.010, 0.018, 16), G.matWalnut);
    kLidKnob.position.y = 0.168;
    // Signature S-curve Gooseneck Pouring Spout (TubeGeometry)
    const kSpoutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.050, 0.036, 0),
      new THREE.Vector3(0.088, 0.052, 0),
      new THREE.Vector3(0.092, 0.118, 0),
      new THREE.Vector3(0.116, 0.156, 0)
    ]);
    const kSpout = new THREE.Mesh(new THREE.TubeGeometry(kSpoutCurve, 20, 0.0062, 12, false), G.matDarkMetal);
    // Counterbalanced Walnut Handle
    const kHandleTop = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.012, 0.014), G.matDarkMetal);
    kHandleTop.position.set(-0.062, 0.125, 0);
    const kHandleGrip = new THREE.Mesh(createRoundedBox(0.016, 0.095, 0.018, 0.005, 4), G.matWalnut);
    kHandleGrip.position.set(-0.082, 0.084, 0); kHandleGrip.rotation.z = 0.14;
    kettleGrp.add(kBase, kDial, kBody, kLidKnob, kSpout, kHandleTop, kHandleGrip);
    G.coffeeBarGroup.add(kettleGrp);

    // 4. OPAQUE STONEWARE SYRUP DISPENSERS & ARTISAN CERAMIC PASTRY PEDESTAL (Z = 5.32, ZERO Clear Glass!)
    const syrupMats = [G.matBarCerCharcoal, G.matBarCerClay, G.matBarCerSage];
    const syrupPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.027, 0.002),
      new THREE.Vector2(0.029, 0.115),
      new THREE.Vector2(0.022, 0.142),
      new THREE.Vector2(0.012, 0.158),
      new THREE.Vector2(0.012, 0.172)
    ];
    const syrupBottleGeo = new THREE.LatheGeometry(syrupPts, 24);
    const matSyrupLbl = new THREE.MeshStandardMaterial({ color: 0xebe5d9, roughness: 0.72 });
    [5.18, 5.28, 5.38].forEach((sz, si) => {
      const sg = new THREE.Group();
      sg.position.set(-2.59, 0.923, sz);
      const bottle = new THREE.Mesh(syrupBottleGeo, syrupMats[si]);
      const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.0294, 0.0294, 0.056, 24, 1, true), matSyrupLbl);
      lbl.position.y = 0.068;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.018, 16), G.matBrass);
      collar.position.y = 0.178;
      const pumpStem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.022, 12), G.matBrass);
      pumpStem.position.y = 0.196;
      const pumpSpout = new THREE.Mesh(createRoundedBox(0.036, 0.007, 0.009, 0.003, 3), G.matBrass);
      pumpSpout.position.set(0.014, 0.206, 0);
      sg.add(bottle, lbl, collar, pumpStem, pumpSpout);
      G.coffeeBarGroup.add(sg);
    });

    // Sculpted Walnut & Matte Stoneware Pastry Pedestal Stand (NO clear glass dome!)
    const pastryGrp = new THREE.Group();
    pastryGrp.position.set(-2.30, 0.923, 5.34);
    const pFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.056, 0.042, 24), G.matWalnut);
    pFoot.position.y = 0.021;
    const pPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.125, 0.016, 28), G.matBarCerCream);
    pPlate.position.y = 0.048;
    const pParchment = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.002, 24), new THREE.MeshStandardMaterial({ color: 0xe6dbc8, roughness: 0.9 }));
    pParchment.position.y = 0.057;
    // 2 Golden Artisan Croissants + Chocolate-Dusted Pain au Chocolat
    const matCroissant = new THREE.MeshStandardMaterial({ color: 0xc57d34, roughness: 0.56, envMapIntensity: 0.25 });
    [[-0.032, -0.025, 0.4], [0.040, 0.015, -0.9]].forEach(([cx, cz, ry]) => {
      const cr = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.017, 12, 20, Math.PI * 1.18), matCroissant);
      cr.rotation.x = Math.PI / 2; cr.rotation.z = ry;
      cr.position.set(cx, 0.072, cz);
      pastryGrp.add(cr);
    });
    const painChoc = new THREE.Mesh(createRoundedBox(0.056, 0.028, 0.040, 0.010, 4), matCroissant);
    painChoc.position.set(-0.028, 0.072, 0.050); painChoc.rotation.y = 0.35;
    pastryGrp.add(pFoot, pPlate, pParchment, painChoc);
    G.coffeeBarGroup.add(pastryGrp);

    // 5. Cafe Wall Feature: Chalkboard Menu + Floating Walnut/Oak Shelves + Spun-Brass Bell Pendants
    const menuFrame = new THREE.Mesh(createRoundedBox(0.036, 0.82, 1.06, 0.008, 4), G.matWalnut);
    menuFrame.position.set(-2.77, 1.98, 4.38);
    const menuBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(0.98, 0.74),
      new THREE.MeshStandardMaterial({ map: G.createCafeMenuTexture(), roughness: 0.78 })
    );
    menuBoard.rotation.y = Math.PI / 2;
    menuBoard.position.set(-2.748, 1.98, 4.38);
    G.coffeeBarGroup.add(menuFrame, menuBoard);

    // Floating Cafe Shelves with Sculpted Opaque Ceramic Canisters & Walnut Lids
    const canMats = [G.matBarCerCream, G.matBarCerClay, G.matBarCerSage, G.matBarCerCharcoal];
    [3.48, 5.26].forEach((sz, sIdx) => {
      [1.62, 2.02].forEach((sy, rIdx) => {
        const shelf = new THREE.Mesh(createRoundedBox(0.22, 0.028, 0.58, 0.006, 4), G.matOakSlat);
        shelf.position.set(-2.68, sy, sz);
        G.coffeeBarGroup.add(shelf);
        for (let j = -1; j <= 1; j++) {
          const cg = new THREE.Group();
          cg.position.set(-2.66, sy + 0.014, sz + j * 0.155);
          const cBody = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.102, 20), canMats[(sIdx * 3 + rIdx + j + 2) % canMats.length]);
          cBody.position.y = 0.051;
          const cLid = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.014, 20), G.matWalnut);
          cLid.position.y = 0.106;
          const cKnob = new THREE.Mesh(new THREE.SphereGeometry(0.008, 12, 10), G.matBrass);
          cKnob.position.y = 0.118;
          cg.add(cBody, cLid, cKnob);
          G.coffeeBarGroup.add(cg);
        }
      });
    });

    // Two Sculpted Spun-Brass Bell Pendant Lights with Warm Opal Diffuser Globes (NO clear glass!)
    const cafePendantMat = new THREE.MeshStandardMaterial({ color: 0xefe1c6, emissive: 0xffb866, emissiveIntensity: 0.72, roughness: 0.35 });
    G.lampShadeMats.push(cafePendantMat);
    const bellPts = [
      new THREE.Vector2(0.016, 0.145),
      new THREE.Vector2(0.026, 0.115),
      new THREE.Vector2(0.068, 0.065),
      new THREE.Vector2(0.112, 0.006),
      new THREE.Vector2(0.108, 0.000),
      new THREE.Vector2(0.064, 0.060),
      new THREE.Vector2(0.020, 0.110)
    ];
    const bellShadeGeo = new THREE.LatheGeometry(bellPts, 32);
    [3.88, 4.88].forEach((pz) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.92, 10), G.matDarkMetal);
      cord.position.set(-2.22, 2.66, pz);
      const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.018, 18), G.matBrass);
      canopy.position.set(-2.22, 3.11, pz);
      const shade = new THREE.Mesh(bellShadeGeo, G.matBrass);
      shade.position.set(-2.22, 2.09, pz);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.044, 18, 14), cafePendantMat);
      bulb.position.set(-2.22, 2.11, pz);
      G.coffeeBarGroup.add(cord, canopy, shade, bulb);
    });

    G.setShadow(G.coffeeBarGroup, true, true);

    // -------------------------------------------------------------------------
    // C. ARCHITECTURAL JAPANDI WALNUT DINING TABLE & ARTISAN TABLEWARE (CENTER)
    // -------------------------------------------------------------------------
    const diningGroup = new THREE.Group(); G.diningGroup = diningGroup;
    diningGroup.position.set(-0.08, 0, 4.92);
    G.kitchenGroup.add(diningGroup);

    // Procedural woven linen texture for runner & placemats (subtle warm weave + hem stitching)
    function createDiningLinenTex(baseHex = '#ddd4c6', stripeHex = '#cfc4b3', borderHex = '#b8aa96') {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = baseHex; g.fillRect(0, 0, 256, 256);
      g.fillStyle = stripeHex;
      for (let i = 0; i < 256; i += 4) {
        g.globalAlpha = 0.28; g.fillRect(i, 0, 1, 256);
        g.globalAlpha = 0.22; g.fillRect(0, i, 256, 1);
      }
      g.globalAlpha = 0.55;
      g.strokeStyle = borderHex; g.lineWidth = 4;
      g.strokeRect(10, 10, 236, 236);
      g.globalAlpha = 1.0;
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    // 1. Solid Walnut Tabletop (0.88m X by 1.40m Z, smooth 6-seg chamfer, top surface = 0.761m)
    const TABLE_TOP_Y = 0.761; G.TABLE_TOP_Y = TABLE_TOP_Y;
    const dTableTop = new THREE.Mesh(createRoundedBox(0.88, 0.036, 1.40, 0.014, 6), G.matWalnut);
    dTableTop.position.set(0, TABLE_TOP_Y - 0.018, 0);
    diningGroup.add(dTableTop);

    // Recessed solid walnut under-apron + dark shadow reveal gap for architectural depth
    const dShadowReveal = new THREE.Mesh(
      createRoundedBox(0.75, 0.008, 1.24, 0.003, 3),
      new THREE.MeshStandardMaterial({ color: 0x1d1612, roughness: 0.75 })
    );
    dShadowReveal.position.set(0, TABLE_TOP_Y - 0.039, 0);
    const dApron = new THREE.Mesh(createRoundedBox(0.71, 0.044, 1.19, 0.008, 4), G.matWalnut);
    dApron.position.set(0, TABLE_TOP_Y - 0.064, 0);
    diningGroup.add(dShadowReveal, dApron);

    // 4 Gently Splayed Tapered Walnut Legs with Brushed Brass Ankle Ferrules
    [[-0.33, -0.56], [0.33, -0.56], [-0.33, 0.56], [0.33, 0.56]].forEach(([lx, lz]) => {
      const legGrp = new THREE.Group();
      legGrp.position.set(lx, 0, lz);
      legGrp.rotation.z = lx < 0 ? -0.042 : 0.042;
      legGrp.rotation.x = lz < 0 ? 0.032 : -0.032;
      const legWood = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.016, 0.675, 20), G.matWalnut);
      legWood.position.y = 0.392;
      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.0165, 0.0145, 0.056, 20), G.matBrass);
      ferrule.position.y = 0.032;
      const glide = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.008, 16), G.matDarkMetal);
      glide.position.y = 0.004;
      legGrp.add(legWood, ferrule, glide);
      diningGroup.add(legGrp);
    });

    // 2. Woven Natural Linen Table Runner (centered X=0, width 0.24m -> zero overlap with side placemats)
    const matLinenRunner = new THREE.MeshStandardMaterial({
      map: createDiningLinenTex('#ded5c7', '#c7baa7', '#b3a38d'),
      roughness: 0.90,
      envMapIntensity: 0.22
    });
    const runner = new THREE.Mesh(createRoundedBox(0.24, 0.0032, 1.32, 0.0015, 3), matLinenRunner);
    runner.position.set(0, TABLE_TOP_Y + 0.0016, 0);
    diningGroup.add(runner);

    // 3. Complete Clean Tableware (4 non-overlapping place settings, zero clipping with cutscene seats 0 & 2)
    const matPlacemat = new THREE.MeshStandardMaterial({
      map: createDiningLinenTex('#c3ad90', '#a99173', '#967d60'),
      roughness: 0.92,
      envMapIntensity: 0.2
    });
    const matNapkin = new THREE.MeshStandardMaterial({ color: 0xb87a58, roughness: 0.88, envMapIntensity: 0.22 });
    const matStonewareCream = new THREE.MeshPhysicalMaterial({
      color: 0xdad3c7, roughness: 0.42, clearcoat: 0.28, clearcoatRoughness: 0.38, envMapIntensity: 0.38
    });
    const matStonewareSage = new THREE.MeshPhysicalMaterial({
      color: 0x9aa796, roughness: 0.44, clearcoat: 0.26, clearcoatRoughness: 0.38, envMapIntensity: 0.36
    });
    const matStonewareClay = new THREE.MeshPhysicalMaterial({
      color: 0xc28a6c, roughness: 0.46, clearcoat: 0.22, clearcoatRoughness: 0.42, envMapIntensity: 0.34
    });

    // Reusable LatheGeometry Artisan Plate & Hollow Ceramic Bowl (true inner & outer walls!)
    const platePts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.068, 0.000),
      new THREE.Vector2(0.088, 0.004),
      new THREE.Vector2(0.104, 0.015),
      new THREE.Vector2(0.106, 0.019),
      new THREE.Vector2(0.101, 0.020),
      new THREE.Vector2(0.085, 0.009),
      new THREE.Vector2(0.062, 0.006),
      new THREE.Vector2(0.001, 0.006)
    ];
    const artisanPlateGeo = new THREE.LatheGeometry(platePts, 32);

    const bowlPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.032, 0.000),
      new THREE.Vector2(0.035, 0.006),
      new THREE.Vector2(0.056, 0.024),
      new THREE.Vector2(0.065, 0.048),
      new THREE.Vector2(0.064, 0.052),
      new THREE.Vector2(0.059, 0.052),
      new THREE.Vector2(0.051, 0.028),
      new THREE.Vector2(0.030, 0.010),
      new THREE.Vector2(0.001, 0.009)
    ];
    const artisanBowlGeo = new THREE.LatheGeometry(bowlPts, 32);

    const placeCoords = [
      { x: -0.275, z: -0.35 },
      { x: -0.275, z:  0.35 },
      { x:  0.275, z: -0.35 },
      { x:  0.275, z:  0.35 }
    ];
    const PM_TOP_Y = TABLE_TOP_Y + 0.0034;

    placeCoords.forEach((p, idx) => {
      // Sleek rectangular rounded woven placemat (0.26m x 0.34m -> strictly clear of 0.24m runner!)
      const pm = new THREE.Mesh(createRoundedBox(0.26, 0.0032, 0.34, 0.012, 5), matPlacemat);
      pm.position.set(p.x, TABLE_TOP_Y + 0.0017, p.z);
      diningGroup.add(pm);

      // Seats 0 & 2 stay open & clean in the center for the player's Coffee & Mie cutscenes!
      if (idx === 1 || idx === 3) {
        const plate = new THREE.Mesh(artisanPlateGeo, matStonewareCream);
        plate.position.set(p.x, PM_TOP_Y, p.z);
        const bowl = new THREE.Mesh(artisanBowlGeo, idx === 1 ? matStonewareClay : matStonewareSage);
        bowl.position.set(p.x, PM_TOP_Y + 0.006, p.z);
        diningGroup.add(plate, bowl);
      }

      // Neatly folded linen napkin + ceramic chopstick rest + slim walnut chopsticks on outer edge
      const sideSign = p.x < 0 ? 1 : -1;
      const napkin = new THREE.Mesh(createRoundedBox(0.046, 0.007, 0.145, 0.003, 4), matNapkin);
      napkin.position.set(p.x + sideSign * 0.092, PM_TOP_Y + 0.0036, p.z);
      const hashiRest = new THREE.Mesh(createRoundedBox(0.032, 0.008, 0.012, 0.003, 4), matStonewareCream);
      hashiRest.position.set(p.x + sideSign * 0.092, PM_TOP_Y + 0.011, p.z + 0.042);
      [-0.0045, 0.0045].forEach((ox) => {
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.0020, 0.0032, 0.165, 10), G.matWalnut);
        stick.rotation.x = Math.PI / 2;
        stick.position.set(p.x + sideSign * 0.092 + ox, PM_TOP_Y + 0.0165, p.z - 0.006);
        diningGroup.add(stick);
      });
      diningGroup.add(napkin, hashiRest);
    });

    // 4. Sculpted Centerpiece along Runner: Ceramic Vase + Curved Eucalyptus Branches (ZERO wall clipping!)
    const RUNNER_TOP_Y = TABLE_TOP_Y + 0.0034;
    const diningVasePts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.038, 0.000),
      new THREE.Vector2(0.056, 0.042),
      new THREE.Vector2(0.060, 0.088),
      new THREE.Vector2(0.042, 0.132),
      new THREE.Vector2(0.022, 0.162),
      new THREE.Vector2(0.025, 0.186),
      new THREE.Vector2(0.021, 0.188),
      new THREE.Vector2(0.017, 0.160),
      new THREE.Vector2(0.014, 0.110)
    ];
    const vaseGrp = new THREE.Group();
    vaseGrp.position.set(0, RUNNER_TOP_Y, 0.04);
    const vaseMesh = new THREE.Mesh(new THREE.LatheGeometry(diningVasePts, 32), matStonewareCream);
    vaseGrp.add(vaseMesh);

    const matBranch = new THREE.MeshStandardMaterial({ color: 0x4b5e43, roughness: 0.78 });
    const matEucaLeaf = new THREE.MeshStandardMaterial({ color: 0x6f8769, roughness: 0.68, envMapIntensity: 0.25 });
    const branchSpecs = [
      { dx: -0.055, dz: -0.025, h: 0.36, bendX: -0.028, bendZ: -0.012 },
      { dx:  0.048, dz:  0.032, h: 0.33, bendX:  0.024, bendZ:  0.016 },
      { dx: -0.012, dz:  0.052, h: 0.31, bendX: -0.008, bendZ:  0.026 }
    ];
    const diningLeafGeo = new THREE.SphereGeometry(0.016, 12, 10);
    diningLeafGeo.scale(0.68, 0.18, 1.15);
    branchSpecs.forEach((b) => {
      // Every stem stays strictly inside neck radius (<0.012) up to y=0.195 before curving gracefully outward!
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(b.dx * 0.08, 0.125, b.dz * 0.08),
        new THREE.Vector3(b.dx * 0.14, 0.192, b.dz * 0.14),
        new THREE.Vector3(b.bendX, 0.255, b.bendZ),
        new THREE.Vector3(b.dx, b.h, b.dz)
      ]);
      const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.0026, 8, false), matBranch);
      vaseGrp.add(stemMesh);
      // Soft sage eucalyptus leaves paired along upper third of each branch
      [0.54, 0.70, 0.85, 0.98].forEach((t, li) => {
        const pt = curve.getPoint(t);
        const side = li % 2 === 0 ? 1 : -1;
        const leaf = new THREE.Mesh(diningLeafGeo, matEucaLeaf);
        leaf.position.copy(pt);
        leaf.position.x += side * 0.011;
        leaf.rotation.set(0.35 * side, li * 1.1, 0.45 * side);
        vaseGrp.add(leaf);
      });
    });
    diningGroup.add(vaseGrp);

    // 5. Sculpted Borosilicate Glass Water Carafe with Natural Cork Sphere Stopper
    const carafePts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.042, 0.002),
      new THREE.Vector2(0.050, 0.024),
      new THREE.Vector2(0.048, 0.088),
      new THREE.Vector2(0.034, 0.142),
      new THREE.Vector2(0.029, 0.172),
      new THREE.Vector2(0.036, 0.194),
      new THREE.Vector2(0.033, 0.196),
      new THREE.Vector2(0.026, 0.172)
    ];
    const carafeGrp = new THREE.Group();
    carafeGrp.position.set(0.01, RUNNER_TOP_Y, -0.23);
    const matCarafeGlass = new THREE.MeshPhysicalMaterial({
      color: 0xdceef7, roughness: 0.06, metalness: 0.02, transparent: true, opacity: 0.42, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 0.72
    });
    const carafeBody = new THREE.Mesh(new THREE.LatheGeometry(carafePts, 32), matCarafeGlass);
    const waterPts = [
      new THREE.Vector2(0.001, 0.005),
      new THREE.Vector2(0.039, 0.006),
      new THREE.Vector2(0.045, 0.026),
      new THREE.Vector2(0.043, 0.086),
      new THREE.Vector2(0.038, 0.106),
      new THREE.Vector2(0.001, 0.106)
    ];
    const carafeWater = new THREE.Mesh(
      new THREE.LatheGeometry(waterPts, 28),
      new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, roughness: 0.08, transparent: true, opacity: 0.44, clearcoat: 0.8 })
    );
    const carafeCork = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 20, 16),
      new THREE.MeshStandardMaterial({ color: 0xb08456, roughness: 0.86, envMapIntensity: 0.2 })
    );
    carafeCork.position.y = 0.204;
    carafeGrp.add(carafeBody, carafeWater, carafeCork);
    diningGroup.add(carafeGrp);

    // 6. 2 Sculpted Hollow Ceramic Cafe Mugs with Curved Handles on Walnut Coasters
    const mugPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.028, 0.000),
      new THREE.Vector2(0.033, 0.012),
      new THREE.Vector2(0.035, 0.072),
      new THREE.Vector2(0.034, 0.078),
      new THREE.Vector2(0.030, 0.078),
      new THREE.Vector2(0.028, 0.016),
      new THREE.Vector2(0.001, 0.014)
    ];
    const hollowMugGeo = new THREE.LatheGeometry(mugPts, 28);
    const mugHandleGeo = new THREE.TorusGeometry(0.020, 0.0042, 12, 22, Math.PI * 1.15);
    const matDarkBrew = new THREE.MeshPhysicalMaterial({ color: 0x3b2114, roughness: 0.14, clearcoat: 0.8 });

    function buildTableMug(mx, mz, matCer, rotY) {
      const mg = new THREE.Group();
      mg.position.set(mx, RUNNER_TOP_Y, mz);
      mg.rotation.y = rotY;
      const coaster = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.006, 24), G.matWalnut);
      coaster.position.y = 0.003;
      const body = new THREE.Mesh(hollowMugGeo, matCer);
      body.position.y = 0.006;
      const handle = new THREE.Mesh(mugHandleGeo, matCer);
      handle.position.set(0.032, 0.045, 0);
      handle.rotation.z = -Math.PI * 0.56;
      const brew = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.028, 0.004, 22), matDarkBrew);
      brew.position.y = 0.068;
      mg.add(coaster, body, handle, brew);
      return mg;
    }
    diningGroup.add(
      buildTableMug(-0.048, 0.27, matStonewareCream, 0.55),
      buildTableMug( 0.052, 0.35, matStonewareClay, -2.35)
    );

    // 7. Artisan Condiment Tray (Walnut Caddy + Tapered Glass Kecap & Sambal Bottles with Labels & Caps)
    const condBottlePts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.018, 0.001),
      new THREE.Vector2(0.019, 0.056),
      new THREE.Vector2(0.014, 0.078),
      new THREE.Vector2(0.0085, 0.096),
      new THREE.Vector2(0.0085, 0.114),
      new THREE.Vector2(0.001, 0.114)
    ];
    const condBottleGeo = new THREE.LatheGeometry(condBottlePts, 24);
    const condLblMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd2, roughness: 0.72 });
    const condCapMat = new THREE.MeshStandardMaterial({ color: 0x1e2229, roughness: 0.36 });

    const caddyGrp = new THREE.Group();
    caddyGrp.position.set(0.0, RUNNER_TOP_Y, -0.47);
    const caddyBase = new THREE.Mesh(createRoundedBox(0.115, 0.014, 0.072, 0.005, 5), G.matWalnut);
    caddyBase.position.y = 0.007;
    const caddyRim = new THREE.Mesh(createRoundedBox(0.118, 0.004, 0.075, 0.002, 4), G.matBrass);
    caddyRim.position.y = 0.014;
    caddyGrp.add(caddyBase, caddyRim);

    [
      { x: -0.026, color: 0x1e110a, scaleY: 1.04 }, // Kecap Manis
      { x:  0.026, color: 0xb91c1c, scaleY: 0.96 }  // Saus Sambal
    ].forEach((b) => {
      const bg = new THREE.Group();
      bg.position.set(b.x, 0.014, 0);
      bg.scale.set(1, b.scaleY, 1);
      const glass = new THREE.Mesh(condBottleGeo, new THREE.MeshPhysicalMaterial({
        color: b.color, roughness: 0.16, clearcoat: 0.88, clearcoatRoughness: 0.12, envMapIntensity: 0.55
      }));
      const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.0193, 0.0193, 0.032, 24, 1, true), condLblMat);
      lbl.position.y = 0.034;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.016, 18), condCapMat);
      cap.position.y = 0.118;
      bg.add(glass, lbl, cap);
      caddyGrp.add(bg);
    });
    diningGroup.add(caddyGrp);

    // 8. 2 Sculpted Layered Es Kopi Susu Glasses on Cork Coasters (cleanly placed away from seats)
    const icedGlassPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.024, 0.002),
      new THREE.Vector2(0.031, 0.116),
      new THREE.Vector2(0.029, 0.118),
      new THREE.Vector2(0.022, 0.008),
      new THREE.Vector2(0.001, 0.008)
    ];
    const icedGlassGeo = new THREE.LatheGeometry(icedGlassPts, 28);
    [{ x: -0.175, z: 0.54 }, { x: 0.175, z: 0.54 }].forEach((ic) => {
      const ig = new THREE.Group();
      ig.position.set(ic.x, TABLE_TOP_Y, ic.z);
      const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.005, 22), new THREE.MeshStandardMaterial({ color: 0xb08456, roughness: 0.88 }));
      cork.position.y = 0.0025;
      const glass = new THREE.Mesh(icedGlassGeo, matCarafeGlass);
      glass.position.y = 0.005;
      const milk = new THREE.Mesh(new THREE.CylinderGeometry(0.0245, 0.0215, 0.048, 22), new THREE.MeshStandardMaterial({ color: 0xddd4c6, roughness: 0.38 }));
      milk.position.y = 0.036;
      const coffee = new THREE.Mesh(new THREE.CylinderGeometry(0.0265, 0.0245, 0.038, 22), new THREE.MeshStandardMaterial({ color: 0x5c3018, roughness: 0.22 }));
      coffee.position.y = 0.079;
      const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0024, 0.152, 10), G.matDarkMetal);
      straw.position.set(0.007, 0.084, 0);
      straw.rotation.z = -0.14;
      ig.add(cork, glass, milk, coffee, straw);
      diningGroup.add(ig);
    });

    // 4 Matching Mid-Century Japandi Dining Chairs (smooth bevels, under-seat apron & brass ferrules)
    function buildDiningChair(cx, cz, rotY) {
      const ch = new THREE.Group();
      ch.position.set(cx, 0, cz);
      ch.rotation.y = rotY;
      const seat = new THREE.Mesh(createRoundedBox(0.42, 0.042, 0.40, 0.014, 5), G.matLeather);
      seat.position.set(0, 0.45, 0);
      const seatFrame = new THREE.Mesh(createRoundedBox(0.37, 0.026, 0.35, 0.006, 4), G.matWalnut);
      seatFrame.position.set(0, 0.418, 0);
      ch.add(seat, seatFrame);
      [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]].forEach(([lx, lz]) => {
        const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.011, 0.39, 14), G.matWalnut);
        cLeg.position.set(lx, 0.235, lz);
        const cFerrule = new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.010, 0.040, 14), G.matBrass);
        cFerrule.position.set(lx, 0.020, lz);
        ch.add(cLeg, cFerrule);
      });
      // Backrest posts & smooth curved oak backrest
      [-0.17, 0.17].forEach((bx) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.38, 14), G.matWalnut);
        post.position.set(bx, 0.64, -0.17);
        ch.add(post);
      });
      const back = new THREE.Mesh(createRoundedBox(0.41, 0.165, 0.032, 0.012, 5), G.matOakSlat);
      back.position.set(0, 0.75, -0.17);
      ch.add(back);
      return ch;
    }
    const diningChairLeft = buildDiningChair(-0.56, -0.34,  Math.PI / 2); G.diningChairLeft = diningChairLeft;
    const diningChairRight = buildDiningChair(0.56, -0.34, -Math.PI / 2); G.diningChairRight = diningChairRight;
    diningGroup.add(
      diningChairLeft,
      buildDiningChair(-0.56,  0.34,  Math.PI / 2),
      diningChairRight,
      buildDiningChair( 0.56,  0.34, -Math.PI / 2)
    );

    // 3D Cutscene Props: Artisan Cafe Ceramic Mug (Opaque, Zero Double-Ghosting), Steaming Mie Bowl & Chopsticks
    const heldCoffeeProp = new THREE.Group(); G.heldCoffeeProp = heldCoffeeProp;
    const hcCoaster = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.034, 0.010, 20), G.matWalnut);
    hcCoaster.position.y = 0.005;
    const hcBody = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.035, 0.102, 22), G.matEspressoGreen);
    hcBody.position.y = 0.056;
    const hcBand = new THREE.Mesh(new THREE.CylinderGeometry(0.0415, 0.0385, 0.032, 20), G.matLeather);
    hcBand.position.y = 0.052;
    const hcRim = new THREE.Mesh(new THREE.TorusGeometry(0.043, 0.0042, 10, 24), G.matBrass);
    hcRim.rotation.x = Math.PI / 2;
    hcRim.position.y = 0.107;
    const hcCrema = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.008, 20), new THREE.MeshStandardMaterial({ color: 0x5c2c12, roughness: 0.28 }));
    hcCrema.position.y = 0.101;
    const hcLatteArt = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.004, 16), G.matCeramicCream);
    hcLatteArt.position.set(0, 0.105, 0);
    const hcHandle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0065, 10, 18, Math.PI * 1.12), G.matBrass);
    hcHandle.rotation.z = Math.PI / 2;
    hcHandle.position.set(-0.042, 0.056, 0);
    const hcSteamPuffs = []; G.hcSteamPuffs = hcSteamPuffs;
    for (let sp = 0; sp < 3; sp++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.012 + sp * 0.003, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.24, depthWrite: false })
      );
      puff.position.set(0, 0.125 + sp * 0.036, 0);
      puff.userData.phase = sp * 0.33;
      heldCoffeeProp.add(puff);
      hcSteamPuffs.push(puff);
    }
    heldCoffeeProp.add(hcCoaster, hcBody, hcBand, hcRim, hcCrema, hcLatteArt, hcHandle);
    heldCoffeeProp.visible = false;
    G.scene.add(heldCoffeeProp);

    const heldMieProp = new THREE.Group(); G.heldMieProp = heldMieProp;
    const hmBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.050, 0.068, 22), G.matCeramicTerra);
    hmBowl.position.y = 0.034;
    const hmRim = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.0045, 8, 24), G.matCeramicCream);
    hmRim.rotation.x = Math.PI / 2;
    hmRim.position.y = 0.068;
    const hmNoodle = new THREE.Mesh(new THREE.CylinderGeometry(0.073, 0.068, 0.016, 18), new THREE.MeshStandardMaterial({ color: 0xe6b655, roughness: 0.72 }));
    hmNoodle.position.y = 0.060;
    const hmEgg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.027, 0.008, 14), G.matCeramicCream);
    hmEgg.position.set(0.020, 0.070, 0.014);
    const hmYolk = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2 }));
    hmYolk.scale.set(1, 0.5, 1);
    hmYolk.position.set(0.020, 0.076, 0.014);
    // Chopped green scallions & chili garnish on noodles
    const scallionMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.65 });
    const chiliMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 });
    [[-0.022, -0.018], [-0.010, 0.025], [0.032, -0.022], [-0.030, 0.008]].forEach(([gx, gz], gi) => {
      const bit = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.005, 8), gi % 2 === 0 ? scallionMat : chiliMat);
      bit.position.set(gx, 0.071, gz);
      heldMieProp.add(bit);
    });
    const hmSteamPuffs = []; G.hmSteamPuffs = hmSteamPuffs;
    for (let sp = 0; sp < 3; sp++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.015 + sp * 0.004, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false })
      );
      puff.position.set(0, 0.095 + sp * 0.042, 0);
      puff.userData.phase = sp * 0.33;
      heldMieProp.add(puff);
      hmSteamPuffs.push(puff);
    }
    heldMieProp.add(hmBowl, hmRim, hmNoodle, hmEgg, hmYolk);
    heldMieProp.visible = false;
    G.scene.add(heldMieProp);

    // 3D Wooden Chopsticks + Golden Noodle Bite (local 0,0,0 = exact thumb-index pinch point, +Z = tips!)
    const heldChopsticksProp = new THREE.Group(); G.heldChopsticksProp = heldChopsticksProp;
    const stick1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0020, 0.0042, 0.23, 8), G.matWalnut);
    stick1.rotation.x = Math.PI / 2;
    stick1.rotation.z = 0.04;
    stick1.position.set(0.005, 0.004, 0.045);
    const stick2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0020, 0.0042, 0.23, 8), G.matWalnut);
    stick2.rotation.x = Math.PI / 2;
    stick2.rotation.z = -0.04;
    stick2.position.set(-0.005, -0.004, 0.045);
    const chopstickNoodles = new THREE.Group(); G.chopstickNoodles = chopstickNoodles;
    const noodleMat = new THREE.MeshStandardMaterial({ color: 0xe6b655, roughness: 0.68 });
    for (let ns = 0; ns < 4; ns++) {
      const strand = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0045, 6, 12, Math.PI * 1.4), noodleMat);
      strand.position.set((ns - 1.5) * 0.004, -0.010 - (ns % 2) * 0.010, 0.155);
      strand.rotation.set(ns * 0.4, ns * 0.6, ns * 0.3);
      chopstickNoodles.add(strand);
    }
    chopstickNoodles.visible = false;
    heldChopsticksProp.add(stick1, stick2, chopstickNoodles);
    heldChopsticksProp.visible = false;
    G.scene.add(heldChopsticksProp);

    // 3D Stainless Spoon + Rice & Rendang Bite (local 0,0,0 = thumb-index pinch point, +Z = spoon bowl)
    const heldSpoonProp = new THREE.Group(); G.heldSpoonProp = heldSpoonProp;
    const spMetalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.88 });
    const spHandle = new THREE.Mesh(new THREE.BoxGeometry(0.0085, 0.003, 0.145), spMetalMat);
    spHandle.position.set(0, 0, 0.032);
    const spNeck = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.0028, 0.032), spMetalMat);
    spNeck.position.set(0, -0.002, 0.112);
    spNeck.rotation.x = 0.12;
    const spBowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.020, 12, 10, 0, Math.PI * 2, Math.PI * 0.50, Math.PI * 0.50),
      spMetalMat
    );
    spBowl.scale.set(0.78, 0.42, 1.32);
    spBowl.position.set(0, -0.002, 0.146);
    const spoonBite = new THREE.Group(); G.spoonBite = spoonBite;
    const spRice = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0xf9f7f2, roughness: 0.88 })
    );
    spRice.scale.set(0.95, 0.65, 1.2);
    spRice.position.set(0, 0.003, 0.146);
    const spRendang = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.0095, 1),
      new THREE.MeshStandardMaterial({ color: 0x4b2010, roughness: 0.34, metalness: 0.08 })
    );
    spRendang.scale.set(1.15, 0.72, 1.0);
    spRendang.position.set(0.002, 0.011, 0.148);
    const spSambal = new THREE.Mesh(
      new THREE.SphereGeometry(0.0045, 7, 6),
      new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.40 })
    );
    spSambal.position.set(-0.005, 0.009, 0.143);
    spoonBite.add(spRice, spRendang, spSambal);
    spoonBite.visible = false;
    heldSpoonProp.add(spHandle, spNeck, spBowl, spoonBite);
    heldSpoonProp.visible = false;
    G.scene.add(heldSpoonProp);

    // Linear Warm Brass 3-Globe Dining Pendant Light directly above the table
    const dBar = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.88, 12), G.matBrass);
    dBar.rotation.x = Math.PI / 2;
    dBar.position.set(0, 2.24, 0);
    [-0.28, 0.28].forEach((rz) => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.86, 8), G.matBrass);
      rod.position.set(0, 2.67, rz);
      diningGroup.add(rod);
    });
    [-0.36, 0, 0.36].forEach((gz) => {
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 16), cafePendantMat);
      globe.position.set(0, 2.15, gz);
      diningGroup.add(globe);
    });
    diningGroup.add(dBar);

    G.setShadow(diningGroup, true, true);

    // -------------------------------------------------------------------------
    // D. ARCHITECTURAL FINISHING & HIGH-DETAIL KITCHEN / CAFE PROPS UPGRADE
    // -------------------------------------------------------------------------
    const kDetailsGroup = new THREE.Group();
    G.kitchenGroup.add(kDetailsGroup);

    // 1. Kitchen Baseboards, Crown Moldings & Warm Oak Ceiling Beams
    const addKTrim = (w, h, d, x, y, z, mat = G.matTrim) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      kDetailsGroup.add(m);
    };
    // Left & Right Kitchen Baseboards & Crown Moldings (slimmed architectural proportions)
    addKTrim(0.014, 0.075, G.KITCHEN_D, -G.ROOM_W / 2 + 0.009, 0.0375, G.KITCHEN_Z_MID);
    addKTrim(0.014, 0.075, G.KITCHEN_D,  G.ROOM_W / 2 - 0.009, 0.0375, G.KITCHEN_Z_MID);
    addKTrim(0.024, 0.040, G.KITCHEN_D, -G.ROOM_W / 2 + 0.012, G.ROOM_H - 0.020, G.KITCHEN_Z_MID);
    addKTrim(0.024, 0.040, G.KITCHEN_D,  G.ROOM_W / 2 - 0.012, G.ROOM_H - 0.020, G.KITCHEN_Z_MID);
    // Partition wall baseboards & crown moldings (Kitchen side)
    addKTrim(G.partLeftW,  0.075, 0.014, -G.ROOM_W / 2 + G.partLeftW / 2,  0.0375, G.KITCHEN_Z_START + 0.011);
    addKTrim(G.partRightW, 0.075, 0.014, G.DOOR_RIGHT_X + G.partRightW / 2, 0.0375, G.KITCHEN_Z_START + 0.011);
    addKTrim(G.ROOM_W,     0.040, 0.024, 0, G.ROOM_H - 0.020, G.KITCHEN_Z_START + 0.014);

    // Warm Architectural Oak Ceiling Beams across the Kitchen
    for (let b = 0; b < 5; b++) {
      const beam = new THREE.Mesh(createRoundedBox(G.ROOM_W - 0.12, 0.065, 0.09, 0.008, 2), G.matOakSlat);
      beam.position.set(0, G.ROOM_H - 0.038, 3.15 + b * 0.82);
      kDetailsGroup.add(beam);
    }

    // 2. Woven Flatweave Dining Rug under Dining Table
    function createDiningRugTexture() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#d8cbb8';
      ctx.fillRect(0, 0, 512, 512);
      // Woven fiber striations
      for (let y = 0; y < 512; y += 4) {
        ctx.fillStyle = (y % 8 === 0) ? 'rgba(130,108,82,0.14)' : 'rgba(255,250,242,0.16)';
        ctx.fillRect(0, y, 512, 2);
      }
      for (let x = 0; x < 512; x += 6) {
        ctx.fillStyle = 'rgba(110,92,70,0.08)';
        ctx.fillRect(x, 0, 2, 512);
      }
      // Subtle modern geometric border
      ctx.strokeStyle = '#7f6951';
      ctx.lineWidth = 10;
      ctx.strokeRect(24, 24, 464, 464);
      ctx.strokeStyle = '#b08962';
      ctx.lineWidth = 3;
      ctx.strokeRect(42, 42, 428, 428);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    const diningRug = new THREE.Mesh(
      new THREE.BoxGeometry(1.92, 0.008, 2.15),
      new THREE.MeshStandardMaterial({ map: createDiningRugTexture(), roughness: 0.92 })
    );
    diningRug.position.set(-0.08, 0.006, 4.92);
    diningRug.receiveShadow = true;
    kDetailsGroup.add(diningRug);

    // 3. Built-in Under-Counter Modern Oven (cleanly proud of cabinet door -> zero glass/frame Z-fighting!)
    const ovenFrame = new THREE.Mesh(createRoundedBox(0.030, 0.56, 0.60, 0.008, 4), G.matDarkMetal);
    ovenFrame.position.set(2.084, 0.44, 4.10);
    const ovenGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.36, 0.46),
      new THREE.MeshPhysicalMaterial({ color: 0x101318, roughness: 0.08, metalness: 0.4, clearcoat: 0.9 })
    );
    ovenGlass.position.set(2.065, 0.40, 4.10);
    const ovenHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.42, 14), G.matChrome);
    ovenHandle.rotation.x = Math.PI / 2;
    ovenHandle.position.set(2.038, 0.60, 4.10);
    [-0.14, 0, 0.14].forEach((kz) => {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.022, 16), G.matBrass);
      knob.rotation.z = Math.PI / 2;
      knob.position.set(2.060, 0.67, 4.10 + kz);
      kDetailsGroup.add(knob);
    });
    kDetailsGroup.add(ovenFrame, ovenGlass, ovenHandle);

    // 4. Designer Walnut Magnetic Knife Bar + 4 Tapered Japanese Chef Knives & Brushed Brass Utensil Rail
    const knifeStrip = new THREE.Mesh(createRoundedBox(0.024, 0.046, 0.44, 0.005, 5), G.matWalnut);
    knifeStrip.position.set(2.775, 1.34, 3.44);
    const knifeInlay = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.005, 0.42), G.matBrass);
    knifeInlay.position.set(2.762, 1.34, 3.44);
    kDetailsGroup.add(knifeStrip, knifeInlay);

    // 4 Tapered Japanese Knife Silhouettes (Gyuto, Santoku, Nakiri, Petty)
    [
      { z: 3.28, bh: 0.175, bw: 0.036, tip: 0.004 },
      { z: 3.385, bh: 0.155, bw: 0.034, tip: 0.010 },
      { z: 3.49, bh: 0.145, bw: 0.038, tip: 0.034 },
      { z: 3.59, bh: 0.115, bw: 0.022, tip: 0.004 }
    ].forEach((kn) => {
      const kg = new THREE.Group();
      kg.position.set(2.758, 1.34, kn.z);
      const bShape = new THREE.Shape();
      bShape.moveTo(-kn.bw * 0.5, 0);
      bShape.lineTo(kn.bw * 0.5, 0);
      bShape.lineTo(kn.bw * 0.5 - (kn.bw - kn.tip) * 0.25, kn.bh * 0.72);
      bShape.lineTo(-kn.bw * 0.5 + kn.tip, kn.bh);
      bShape.lineTo(-kn.bw * 0.5, kn.bh * 0.94);
      bShape.closePath();
      const bGeo = new THREE.ExtrudeGeometry(bShape, { depth: 0.0026, bevelEnabled: true, bevelThickness: 0.0008, bevelSize: 0.0008, bevelSegments: 2 });
      bGeo.rotateY(Math.PI / 2);
      const blade = new THREE.Mesh(bGeo, G.matChrome);
      blade.position.set(-0.002, -0.025, 0);
      const bolster = new THREE.Mesh(createRoundedBox(0.012, 0.014, 0.018, 0.002, 3), G.matBrass);
      bolster.position.set(0, -0.032, 0);
      const handle = new THREE.Mesh(createRoundedBox(0.015, 0.088, 0.020, 0.004, 4), G.matDarkMetal);
      handle.position.set(0, -0.082, 0);
      kg.add(blade, bolster, handle);
      kDetailsGroup.add(kg);
    });

    // Architectural Brushed Brass Wall Utensil Rail with Cylindrical Standoffs, S-Hooks & Walnut-Handled Tools (Z = 4.68)
    const uRailGrp = new THREE.Group();
    uRailGrp.position.set(2.755, 1.44, 4.68);
    const uRail = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.48, 16), G.matBrass);
    uRail.rotation.x = Math.PI / 2;
    uRailGrp.add(uRail);
    [-0.21, 0.21].forEach((rz) => {
      const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.032, 14), G.matBrass);
      standoff.rotation.z = Math.PI / 2; standoff.position.set(0.016, 0, rz);
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 16), G.matBrass);
      flange.rotation.z = Math.PI / 2; flange.position.set(0.030, 0, rz);
      uRailGrp.add(standoff, flange);
    });
    [-0.135, 0, 0.135].forEach((uz, idx) => {
      const tg = new THREE.Group();
      tg.position.set(0, 0, uz);
      const sHook = new THREE.Mesh(new THREE.TorusGeometry(0.010, 0.0022, 8, 16, Math.PI * 1.4), G.matBrass);
      sHook.position.y = -0.006;
      const wHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0095, 0.092, 14), G.matWalnut);
      wHandle.position.y = -0.064;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.007, 0.010, 14), G.matBrass);
      collar.position.y = -0.112;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.105, 10), G.matDarkMetal);
      shaft.position.y = -0.168;
      let head;
      if (idx === 0) {
        // True hollow hemispherical soup ladle
        head = new THREE.Mesh(new THREE.SphereGeometry(0.028, 18, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), G.matDarkMetal);
        head.material = G.matDarkMetal.clone(); head.material.side = THREE.DoubleSide;
        head.position.set(-0.012, -0.215, 0);
      } else if (idx === 1) {
        // Slotted spatula turner
        head = new THREE.Mesh(createRoundedBox(0.004, 0.068, 0.048, 0.004, 4), G.matDarkMetal);
        head.position.y = -0.242;
      } else {
        // Sculpted oval basting spoon
        head = new THREE.Mesh(new THREE.SphereGeometry(0.024, 16, 12), G.matDarkMetal);
        head.scale.set(0.28, 1.35, 0.92);
        head.position.y = -0.242;
      }
      tg.add(sHook, wHandle, collar, shaft, head);
      uRailGrp.add(tg);
    });
    kDetailsGroup.add(uRailGrp);

    // 5. Countertop Props: Open 2-Tier Walnut Spice Shelf, End-Grain Cutting Board + Sourdough, & Smart Rice Cooker
    // Open 2-Tier Walnut & Brass Countertop Spice Shelf (Z = 3.56) — zero solid brown block!
    const spiceGrp = new THREE.Group();
    spiceGrp.position.set(2.65, 0.902, 3.56);
    // Open side cheeks + 2 horizontal walnut shelves + slim brass guard rails
    [-0.145, 0.145].forEach((sz) => {
      const side = new THREE.Mesh(createRoundedBox(0.115, 0.195, 0.014, 0.004, 4), G.matWalnut);
      side.position.set(0, 0.098, sz);
      spiceGrp.add(side);
    });
    [0.012, 0.106].forEach((sy) => {
      const plank = new THREE.Mesh(createRoundedBox(0.112, 0.012, 0.284, 0.003, 4), G.matWalnut);
      plank.position.set(0, sy, 0);
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.284, 10), G.matBrass);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(-0.052, sy + 0.026, 0);
      spiceGrp.add(plank, rail);
    });
    const spiceColors = [0xb91c1c, 0xd97706, 0x4d7c0f, 0x78350f, 0xeab308, 0x27272a];
    const matSpiceLbl = new THREE.MeshStandardMaterial({ color: 0xeae4d8, roughness: 0.72 });
    const matSpiceGlass = new THREE.MeshPhysicalMaterial({ color: 0xe6f2f8, roughness: 0.10, transparent: true, opacity: 0.44, clearcoat: 0.9 });
    for (let sp = 0; sp < 6; sp++) {
      const row = Math.floor(sp / 3), col = sp % 3;
      const jg = new THREE.Group();
      jg.position.set(0.0, row === 0 ? 0.018 : 0.112, -0.088 + col * 0.088);
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.064, 18), matSpiceGlass);
      jar.position.y = 0.032;
      const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.044, 16), new THREE.MeshStandardMaterial({ color: spiceColors[sp], roughness: 0.85 }));
      fill.position.y = 0.025;
      const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.0194, 0.0194, 0.022, 18, 1, true), matSpiceLbl);
      lbl.position.y = 0.034;
      const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.014, 16), G.matOakSlat);
      cork.position.y = 0.068;
      jg.add(jar, fill, lbl, cork);
      spiceGrp.add(jg);
    }
    // Tall Amber Glass Olive Oil Cruet with Brass Pour Spout beside Spice Shelf
    const oilGrp = new THREE.Group();
    oilGrp.position.set(-0.01, 0, -0.205);
    const oilBody = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.165, 20), new THREE.MeshPhysicalMaterial({ color: 0x4d5c1e, roughness: 0.14, clearcoat: 0.9 }));
    oilBody.position.y = 0.083;
    const oilNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.024, 0.048, 18), new THREE.MeshPhysicalMaterial({ color: 0x4d5c1e, roughness: 0.14, clearcoat: 0.9 }));
    oilNeck.position.y = 0.188;
    const oilSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.009, 0.034, 14), G.matBrass);
    oilSpout.rotation.z = 0.25; oilSpout.position.set(-0.004, 0.224, 0);
    oilGrp.add(oilBody, oilNeck, oilSpout);
    spiceGrp.add(oilGrp);
    kDetailsGroup.add(spiceGrp);

    // End-Grain Walnut Butcher Block Cutting Board + Scored Artisan Sourdough Loaf & Bread Knife (Z = 4.68)
    function createEndGrainBoardTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      const tones = ['#8b6240', '#7a5435', '#966c48', '#6f4b2f', '#845d3c'];
      for (let r = 0; r < 8; r++) {
        for (let k = 0; k < 8; k++) {
          g.fillStyle = tones[(r * 3 + k * 5) % tones.length];
          g.fillRect(k * 32, r * 32, 32, 32);
          g.strokeStyle = 'rgba(42,26,14,0.18)'; g.lineWidth = 1;
          g.strokeRect(k * 32, r * 32, 32, 32);
        }
      }
      // Subtle recessed juice groove border
      g.strokeStyle = 'rgba(42,26,14,0.45)'; g.lineWidth = 4;
      g.strokeRect(14, 14, 228, 228);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    function createSourdoughTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(128, 128, 24, 128, 128, 130);
      grad.addColorStop(0, '#c88b48'); grad.addColorStop(0.65, '#a6682c'); grad.addColorStop(1, '#7c481c');
      g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
      // Artisan flour dusting & score slashes
      g.fillStyle = 'rgba(248, 242, 230, 0.26)';
      for (let i = 0; i < 400; i++) g.fillRect((i * 79) % 256, (i * 131) % 256, 2, 2);
      g.strokeStyle = '#e8c48c'; g.lineWidth = 6; g.lineCap = 'round';
      for (let s = 0; s < 3; s++) {
        g.beginPath(); g.moveTo(64 + s * 42, 76); g.lineTo(96 + s * 42, 180); g.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    const boardGrp = new THREE.Group();
    boardGrp.position.set(2.36, 0.902, 4.68);
    const cutBoard = new THREE.Mesh(
      createRoundedBox(0.25, 0.022, 0.36, 0.006, 5),
      new THREE.MeshStandardMaterial({ map: createEndGrainBoardTex(), roughness: 0.62, envMapIntensity: 0.26 })
    );
    cutBoard.position.y = 0.011;
    const matSourdough = new THREE.MeshStandardMaterial({ map: createSourdoughTex(), roughness: 0.74, envMapIntensity: 0.22 });
    const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.056, 22, 16), matSourdough);
    loaf.scale.set(0.95, 0.62, 1.38);
    loaf.position.set(0.015, 0.044, -0.045);
    // 2 Freshly cut bread slices leaning beside loaf
    [0.052, 0.072].forEach((sz, si) => {
      const slice = new THREE.Mesh(createRoundedBox(0.088, 0.054, 0.013, 0.005, 4), new THREE.MeshStandardMaterial({ color: 0xe6d3b3, roughness: 0.82 }));
      slice.position.set(0.015, 0.042, sz);
      slice.rotation.x = 0.28 + si * 0.14;
      boardGrp.add(slice);
    });
    // Small stoneware dipping dish with herb olive oil + resting bread knife
    const dipDish = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.016, 20), G.matCeramicCream);
    dipDish.position.set(-0.065, 0.030, 0.105);
    const dipOil = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.004, 18), new THREE.MeshPhysicalMaterial({ color: 0x717d1e, roughness: 0.12, clearcoat: 0.9 }));
    dipOil.position.set(-0.065, 0.037, 0.105);
    const bKnifeBlade = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.0025, 0.14), G.matChrome);
    bKnifeBlade.position.set(-0.075, 0.024, -0.055); bKnifeBlade.rotation.y = 0.12;
    const bKnifeHandle = new THREE.Mesh(createRoundedBox(0.018, 0.014, 0.082, 0.004, 4), G.matWalnut);
    bKnifeHandle.position.set(-0.088, 0.029, -0.160); bKnifeHandle.rotation.y = 0.12;
    boardGrp.add(cutBoard, loaf, dipDish, dipOil, bKnifeBlade, bKnifeHandle);
    kDetailsGroup.add(boardGrp);

    // Minimalist Japanese Smart Rice Cooker (Balmuda / Zojirushi Style) at Z = 3.16
    function createRiceCookerOledTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 96;
      const g = c.getContext('2d');
      g.fillStyle = '#090c10'; g.fillRect(0, 0, 256, 96);
      g.strokeStyle = 'rgba(203,213,225,0.22)'; g.lineWidth = 3; g.strokeRect(4, 4, 248, 88);
      g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(34, 48, 7, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#e2e8f0'; g.font = '600 32px monospace'; g.textAlign = 'center';
      g.fillText('WARM', 142, 46);
      g.fillStyle = '#94a3b8'; g.font = '500 18px sans-serif';
      g.fillText('72°C  ·  KEEP WARM', 142, 74);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    const rcGrp = new THREE.Group();
    rcGrp.position.set(2.44, 0.902, 3.16);
    const rcPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.104, 0.002),
      new THREE.Vector2(0.118, 0.022),
      new THREE.Vector2(0.122, 0.165),
      new THREE.Vector2(0.116, 0.184),
      new THREE.Vector2(0.110, 0.186),
      new THREE.Vector2(0.115, 0.194),
      new THREE.Vector2(0.104, 0.214),
      new THREE.Vector2(0.055, 0.222),
      new THREE.Vector2(0.001, 0.224)
    ];
    const rcBody = new THREE.Mesh(
      new THREE.LatheGeometry(rcPts, 32),
      new THREE.MeshStandardMaterial({ color: 0x282c34, roughness: 0.42, metalness: 0.22, envMapIntensity: 0.35 })
    );
    const rcFootRing = new THREE.Mesh(new THREE.TorusGeometry(0.106, 0.0045, 10, 32), G.matBrass);
    rcFootRing.rotation.x = Math.PI / 2; rcFootRing.position.y = 0.005;
    const rcSeamRing = new THREE.Mesh(new THREE.TorusGeometry(0.114, 0.0032, 10, 32), G.matBrass);
    rcSeamRing.rotation.x = Math.PI / 2; rcSeamRing.position.y = 0.186;
    const rcSteamCap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.008, 22), G.matChrome);
    rcSteamCap.position.set(0.032, 0.224, 0);
    // Angled sleek OLED display bezel facing front (-X)
    const rcOledFrame = new THREE.Mesh(createRoundedBox(0.014, 0.044, 0.106, 0.004, 4), G.matDarkMetal);
    rcOledFrame.position.set(-0.118, 0.115, 0);
    const rcOledFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.096, 0.036),
      new THREE.MeshBasicMaterial({ map: createRiceCookerOledTex() })
    );
    rcOledFace.rotation.y = -Math.PI / 2;
    rcOledFace.position.set(-0.126, 0.115, 0);
    rcGrp.add(rcBody, rcFootRing, rcSeamRing, rcSteamCap, rcOledFrame, rcOledFace);
    kDetailsGroup.add(rcGrp);

    // Upper Cabinet Brass Pulls & Fluted Glass Door Accents
    [3.28, 4.92, 5.44].forEach((uz) => {
      const upDoor = new THREE.Mesh(createRoundedBox(0.018, 0.62, 0.50, 0.005, 2), G.matTintedGlass);
      upDoor.position.set(2.415, 2.02, uz);
      const upPull = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 10), G.matBrass);
      upPull.position.set(2.40, 1.82, uz - 0.18);
      kDetailsGroup.add(upDoor, upPull);
    });

    // 6. Cafe Coffee Bar Architectural Backdrop, Glowing Neon Sign & Barista Tools (-X)
    // Thin Dark Acoustic Felt Backing + Vertical Oak Slat Feature Wall behind Coffee Bar
    const matCoffeeAcoustic = new THREE.MeshStandardMaterial({ color: 0x22201e, roughness: 0.96, metalness: 0.0 });
    const coffeeAcousticPanel = new THREE.Mesh(new THREE.BoxGeometry(0.010, 2.15, 2.42), matCoffeeAcoustic);
    coffeeAcousticPanel.position.set(-G.ROOM_W / 2 + 0.010, 1.98, 4.38);
    kDetailsGroup.add(coffeeAcousticPanel);
    for (let s = 0; s < 28; s++) {
      const cSlat = new THREE.Mesh(new THREE.BoxGeometry(0.018, 2.15, 0.042), G.matOakSlat);
      cSlat.position.set(-G.ROOM_W / 2 + 0.022, 1.98, 3.22 + s * 0.086);
      kDetailsGroup.add(cSlat);
    }

    // Glowing Warm-Amber Neon "COFFEE BAR" Sign above Chalkboard Menu
    function createNeonSignTexture() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#181412';
      ctx.fillRect(0, 0, 512, 128);
      ctx.shadowColor = '#ff9e3d';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#ffe7ba';
      ctx.font = 'bold 54px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('COFFEE BAR', 256, 66);
      ctx.strokeStyle = '#ffb85c';
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 16, 476, 96);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    const neonTex = createNeonSignTexture();
    const neonCoffeeMat = new THREE.MeshStandardMaterial({
      map: neonTex,
      emissive: 0xffb357,
      emissiveMap: neonTex,
      emissiveIntensity: 1.5,
      roughness: 0.25
    });
    G.lampShadeMats.push(neonCoffeeMat);
    const neonBoard = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.24, 0.96), G.matDarkMetal);
    neonBoard.position.set(-2.755, 2.58, 4.38);
    const neonFace = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.22), neonCoffeeMat);
    neonFace.rotation.y = Math.PI / 2;
    neonFace.position.set(-2.739, 2.58, 4.38);
    kDetailsGroup.add(neonBoard, neonFace);

    // Barista Workflow Tools: Tamping Mat, Precision Tamper, Sculpted Stainless Milk Pitcher & Hollow Knock Box
    const tampMat = new THREE.Mesh(createRoundedBox(0.165, 0.008, 0.23, 0.003, 4), G.matDarkMetal);
    tampMat.position.set(-2.22, 0.927, 3.74);
    const tamperGrp = new THREE.Group();
    tamperGrp.position.set(-2.20, 0.931, 3.69);
    const tamperBase = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.014, 22), G.matChrome);
    tamperBase.position.y = 0.007;
    const tamperNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.018, 0.020, 18), G.matBrass);
    tamperNeck.position.y = 0.024;
    const tamperHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.012, 0.056, 18), G.matWalnut);
    tamperHandle.position.y = 0.060;
    tamperGrp.add(tamperBase, tamperNeck, tamperHandle);

    // Sculpted Brushed-Stainless Latte Art Milk Pitcher (Hollow LatheGeometry + Handle)
    const milkJugGrp = new THREE.Group();
    milkJugGrp.position.set(-2.24, 0.931, 3.80);
    const jugPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.042, 0.002),
      new THREE.Vector2(0.044, 0.018),
      new THREE.Vector2(0.036, 0.106),
      new THREE.Vector2(0.039, 0.114),
      new THREE.Vector2(0.034, 0.114),
      new THREE.Vector2(0.032, 0.014),
      new THREE.Vector2(0.001, 0.012)
    ];
    const milkJug = new THREE.Mesh(new THREE.LatheGeometry(jugPts, 26), G.matChrome);
    const jugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0045, 10, 20, Math.PI * 1.1), G.matChrome);
    jugHandle.position.set(-0.038, 0.062, 0); jugHandle.rotation.z = Math.PI * 0.55;
    milkJugGrp.add(milkJug, jugHandle);

    // Hollow Walnut & Matte-Black Espresso Knock Box with Rubberized Center Knock Bar
    const knockGrp = new THREE.Group();
    knockGrp.position.set(-2.56, 0.923, 3.82);
    const kbF = new THREE.Mesh(createRoundedBox(0.012, 0.088, 0.132, 0.003, 3), G.matWalnut); kbF.position.set( 0.060, 0.044, 0);
    const kbB = new THREE.Mesh(createRoundedBox(0.012, 0.088, 0.132, 0.003, 3), G.matWalnut); kbB.position.set(-0.060, 0.044, 0);
    const kbL = new THREE.Mesh(createRoundedBox(0.110, 0.088, 0.012, 0.003, 3), G.matWalnut); kbL.position.set(0, 0.044, -0.060);
    const kbR = new THREE.Mesh(createRoundedBox(0.110, 0.088, 0.012, 0.003, 3), G.matWalnut); kbR.position.set(0, 0.044,  0.060);
    const kbFloor = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.012, 0.112), G.matDarkMetal); kbFloor.position.y = 0.010;
    const kbBar = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.124, 14), G.matDarkMetal);
    kbBar.rotation.x = Math.PI / 2; kbBar.position.set(0, 0.072, 0);
    knockGrp.add(kbF, kbB, kbL, kbR, kbFloor, kbBar);
    kDetailsGroup.add(tampMat, tamperGrp, milkJugGrp, knockGrp);

    // Animated Golden-Brown Espresso Pour Streams (visible while brewing!)
    const espressoStreamMat = new THREE.MeshBasicMaterial({ color: 0x6b3410, transparent: true, opacity: 0.0 }); G.espressoStreamMat = espressoStreamMat;
    const espressoStreams = [-0.13, 0.13].map((gz) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0025, 0.13, 8), espressoStreamMat);
      st.position.set(-2.20, 1.075, 4.18 + gz);
      kDetailsGroup.add(st);
      return st;
    });

    // Specialty Kraft Coffee Bean Bags & Trailing Pothos Vine on Cafe Shelves
    const kraftMat = new THREE.MeshStandardMaterial({ color: 0xb9936c, roughness: 0.86 });
    [3.36, 3.58].forEach((bz) => {
      const bag = new THREE.Mesh(createRoundedBox(0.07, 0.16, 0.10, 0.01, 2), kraftMat);
      bag.position.set(-2.66, 2.11, bz);
      const label = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.065, 0.072), G.matCeramicCream);
      label.position.set(-2.66, 2.11, bz);
      kDetailsGroup.add(bag, label);
    });
    // Trailing Pothos Vine cascading down from upper right coffee shelf
    const vineMat = new THREE.MeshStandardMaterial({ color: 0x3b6e3f, roughness: 0.58 });
    const miniPot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.095, 16), G.matCeramicTerra);
    miniPot.position.set(-2.64, 2.08, 5.46);
    kDetailsGroup.add(miniPot);
    for (let v = 0; v < 9; v++) {
      const vLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), vineMat);
      vLeaf.scale.set(1.3, 0.35, 1.0);
      vLeaf.position.set(-2.57 + Math.sin(v * 0.9) * 0.03, 2.04 - v * 0.065, 5.52 + Math.cos(v * 0.8) * 0.03);
      vLeaf.rotation.z = 0.4 + v * 0.12;
      kDetailsGroup.add(vLeaf);
    }

    // 7. Large Potted Tropical Plant in Back-Left Corner of Kitchen (TRUE hollow LatheGeometry planter -> zero soil Z-fighting!)
    const kPlantGroup = new THREE.Group();
    kPlantGroup.position.set(-2.32, 0, 6.24);
    const kPotPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.148, 0.000),
      new THREE.Vector2(0.195, 0.180),
      new THREE.Vector2(0.204, 0.348),
      new THREE.Vector2(0.198, 0.365),
      new THREE.Vector2(0.178, 0.365),
      new THREE.Vector2(0.175, 0.290),
      new THREE.Vector2(0.001, 0.290)
    ];
    const kPot = new THREE.Mesh(new THREE.LatheGeometry(kPotPts, 28), G.matCeramicTerra);
    const kSoil = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.168, 0.024, 22), new THREE.MeshStandardMaterial({ color: 0x2c2017, roughness: 0.96 }));
    kSoil.position.y = 0.322;
    kPlantGroup.add(kPot, kSoil);
    for (let l = 0; l < 11; l++) {
      const ang = (l / 11) * Math.PI * 2 + 0.3;
      const h = 0.55 + (l % 3) * 0.24;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, h, 8), vineMat);
      stem.position.set(Math.cos(ang) * 0.06, 0.34 + h * 0.45, Math.sin(ang) * 0.06);
      stem.rotation.z = -Math.cos(ang) * 0.28;
      stem.rotation.x = Math.sin(ang) * 0.28;
      const frond = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), vineMat);
      frond.scale.set(1.25, 0.16, 0.85);
      frond.position.set(Math.cos(ang) * (0.14 + (l % 3) * 0.06), 0.36 + h * 0.88, Math.sin(ang) * (0.14 + (l % 3) * 0.06));
      frond.rotation.y = -ang;
      frond.rotation.z = -0.35;
      kPlantGroup.add(stem, frond);
    }
    kDetailsGroup.add(kPlantGroup);

    // (Dining table tableware & props unified cleanly inside Section C above with zero overlap)

    G.setShadow(kDetailsGroup, true, true);

    // Left Wall (-X) with Large Recessed Window Opening
    // Window spans Z: [-1.45, +1.05], Y: [0.55, 2.55]
    const leftWallGroup = new THREE.Group();
    const lwLeft = new THREE.Mesh(new THREE.BoxGeometry(0.18, G.ROOM_H, 0.95), G.matWall);
    lwLeft.position.set(-G.ROOM_W / 2 - 0.09, G.ROOM_H / 2, -G.ROOM_D / 2 + 0.475);
    const lwRight = new THREE.Mesh(new THREE.BoxGeometry(0.18, G.ROOM_H, 1.35), G.matWall);
    lwRight.position.set(-G.ROOM_W / 2 - 0.09, G.ROOM_H / 2, G.ROOM_D / 2 - 0.675);
    const lwBottom = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 2.5), G.matWall);
    lwBottom.position.set(-G.ROOM_W / 2 - 0.09, 0.275, -0.2);
    const lwTop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 2.5), G.matWall);
    lwTop.position.set(-G.ROOM_W / 2 - 0.09, G.ROOM_H - 0.275, -0.2);
    leftWallGroup.add(lwLeft, lwRight, lwBottom, lwTop);
    G.setShadow(leftWallGroup, true, true);
    G.roomGroup.add(leftWallGroup);

    // Baseboards (plinths) & Crown Moldings
    function addTrimRun(w, h, d, x, y, z) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), G.matTrim);
      m.position.set(x, y, z);
      m.receiveShadow = true;
      G.roomGroup.add(m);
    }
    // Baseboards (slimmer modern profile)
    addTrimRun(G.ROOM_W, 0.075, 0.014, 0, 0.0375, -G.ROOM_D / 2 + 0.007);
    addTrimRun(0.014, 0.075, G.ROOM_D, G.ROOM_W / 2 - 0.007, 0.0375, 0);
    addTrimRun(0.014, 0.075, G.ROOM_D, -G.ROOM_W / 2 + 0.007, 0.0375, 0);
    // Crown moldings (slimmer modern profile)
    addTrimRun(G.ROOM_W, 0.040, 0.024, 0, G.ROOM_H - 0.020, -G.ROOM_D / 2 + 0.012);
    addTrimRun(0.024, 0.040, G.ROOM_D, G.ROOM_W / 2 - 0.012, G.ROOM_H - 0.020, 0);
    addTrimRun(0.024, 0.040, G.ROOM_D, -G.ROOM_W / 2 + 0.012, G.ROOM_H - 0.020, 0);

    // Modern Architectural Wood Slat Feature Wall behind Bed
    const slatWallGroup = new THREE.Group();
    const slatBackdrop = new THREE.Mesh(new THREE.BoxGeometry(2.75, 2.75, 0.025), G.matWallAccent);
    slatBackdrop.position.set(-0.55, 1.48, -G.ROOM_D / 2 + 0.014);
    slatWallGroup.add(slatBackdrop);
    for (let i = 0; i < 36; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.042, 2.72, 0.032), G.matOakSlat);
      slat.position.set(-1.89 + i * 0.0765, 1.48, -G.ROOM_D / 2 + 0.036);
      slatWallGroup.add(slat);
    }
    G.setShadow(slatWallGroup, false, true);
    G.roomGroup.add(slatWallGroup);

    // Architectural LED Strip behind Slat Wall
    const ledStripMat = new THREE.MeshBasicMaterial({ color: 0xffb866 }); G.ledStripMat = ledStripMat;
    const ledStripL = new THREE.Mesh(new THREE.BoxGeometry(0.015, 2.68, 0.015), ledStripMat);
    ledStripL.position.set(-1.93, 1.48, -G.ROOM_D / 2 + 0.02);
    const ledStripR = new THREE.Mesh(new THREE.BoxGeometry(0.015, 2.68, 0.015), ledStripMat);
    ledStripR.position.set(0.83, 1.48, -G.ROOM_D / 2 + 0.02);
    G.roomGroup.add(ledStripL, ledStripR);
}
