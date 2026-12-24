// ============================================================================
// Module: src/scenes/room/room-architecture.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import THREE from '../../engine/three-globals.js';
import { createFabricTextures, createPlasterTextures, createRugTexture, createWoodTextures } from '../../engine/pbr-textures.js';
import { createRoundedBox } from '../../engine/geometry-helpers.js';

export function initRoomArchitecture(G) {
  // Register hoisted shared functions on G
  G.setShadow = setShadow;
  G.createCafeMenuTexture = createCafeMenuTexture;
  G.buildOpaqueCeramicCup = buildOpaqueCeramicCup;
  G.createPressureGaugeTex = createPressureGaugeTex;
  G.ensureTexturedStandardMaterials = ensureTexturedStandardMaterials;

  // Shared 4x4 opaque white albedo fallback texture.
  // Workaround for mobile WebGL (Adreno/Mali/PowerVR) driver corruption where
  // MeshStandardMaterial/MeshPhysicalMaterial compiled WITHOUT USE_MAP randomly
  // renders non-metals bright green and metals bright pink, while textured
  // (USE_MAP) materials render normally. Visually 100% identical (color * 1.0).
  let _safeWhiteAlbedoTex = null;
  function getSafeWhiteAlbedoTex() {
    if (_safeWhiteAlbedoTex) return _safeWhiteAlbedoTex;
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 4;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 4, 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    tex.userData = { safeWhiteFallback: true };
    _safeWhiteAlbedoTex = tex;
    return tex;
  }

  function ensureTexturedStandardMaterials(root) {
    const target = root || G.roomGroup || G.scene;
    if (!target || typeof target.traverse !== 'function') return 0;
    const candidates = new Set();
    const blockedNoUv = new Set();
    target.traverse((obj) => {
      if (!obj || !obj.isMesh || !obj.material) return;
      const hasUv = !!(obj.geometry && obj.geometry.attributes && obj.geometry.attributes.uv);
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (let i = 0; i < mats.length; i++) {
        const m = mats[i];
        if (!m || !m.isMeshStandardMaterial || m.map || m.wireframe) continue;
        if (!hasUv) blockedNoUv.add(m);
        else candidates.add(m);
      }
    });
    if (!candidates.size) return 0;
    const whiteTex = getSafeWhiteAlbedoTex();
    let patched = 0;
    candidates.forEach((m) => {
      if (blockedNoUv.has(m)) return;
      m.map = whiteTex;
      m.needsUpdate = true;
      patched++;
    });
    return patched;
  }

    const container = document.getElementById('canvas-container'); G.container = container;
    const scene = new THREE.Scene(); G.scene = scene;
    scene.background = new THREE.Color(0x141210);
    scene.fog = new THREE.FogExp2(0x141210, 0.022);

    const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.05, 50); G.camera = camera;

    const IS_MOBILE_PERF = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent); G.IS_MOBILE_PERF = IS_MOBILE_PERF;
    const renderer = new THREE.WebGLRenderer({
      antialias: !IS_MOBILE_PERF,
      powerPreference: 'high-performance'
    }); G.renderer = renderer;
    renderer.setPixelRatio(IS_MOBILE_PERF ? Math.min(window.devicePixelRatio || 1, 1.0) : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = IS_MOBILE_PERF ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.72;
    renderer.physicallyCorrectLights = true;
    container.appendChild(renderer.domElement);

    // Graceful WebGL context recovery for Android WebView / low-RAM backgrounding
    renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      if (G.sim) G.sim.paused = true;
      if (typeof G.invalidateEnvMaps === 'function') G.invalidateEnvMaps();
    }, false);
    renderer.domElement.addEventListener('webglcontextrestored', () => {
      try {
        if (typeof G.invalidateEnvMaps === 'function') G.invalidateEnvMaps();
        if (G.renderer && G.renderer.state && typeof G.renderer.state.reset === 'function') {
          G.renderer.state.reset();
        }
        if (G.renderer && typeof G.renderer.setRenderTarget === 'function') {
          G.renderer.setRenderTarget(null);
        }
        if (G.renderer && G.renderer.shadowMap) {
          G.renderer.shadowMap.needsUpdate = true;
        }
        if (typeof G.applyLightingAtHour === 'function') {
          const curH = (G.lightingState && Number.isFinite(G.lightingState.currentHour)) ? G.lightingState.currentHour : 12.5;
          G.applyLightingAtHour(curH);
        } else if (typeof G.getCachedEnvMap === 'function') {
          const rt = G.getCachedEnvMap('day');
          if (rt && rt.texture && G.scene) G.scene.environment = rt.texture;
        }
        if (G.renderer && G.scene && G.camera) G.renderer.render(G.scene, G.camera);
        if (G.sim && !G.mainMenuOpen && !G.sim.isFainting && !(G.streetWorld && G.streetWorld.zone !== 'interior')) {
          G.sim.paused = false;
        }
      } catch (err) {
        console.warn('WebGL restore warn:', err);
      }
    }, false);

    // Build shared PBR texture sets
    const floorWoodTex = createWoodTextures({ baseR: 162, baseG: 122, baseB: 82, grainContrast: 24, planks: 8, repeatX: 2.6, repeatY: 2.8, seed: 11 });
    const walnutTex = createWoodTextures({ baseR: 92, baseG: 62, baseB: 42, grainContrast: 22, planks: 0, repeatX: 1.5, repeatY: 1.5, seed: 33 });
    const oakLightTex = createWoodTextures({ baseR: 178, baseG: 142, baseB: 102, grainContrast: 18, planks: 0, repeatX: 1, repeatY: 2, seed: 55 });
    const plasterTex = createPlasterTextures();
    const mattressTex = createFabricTextures({ color: '#f3f0ea', weaveColor: '#dcd5c9', quilted: true, repeatX: 3, repeatY: 4 }); G.mattressTex = mattressTex;
    const duvetTex = createFabricTextures({ color: '#ddd5c8', weaveColor: '#bfb5a5', scale: 5, repeatX: 5, repeatY: 5 }); G.duvetTex = duvetTex;
    const sheetTex = createFabricTextures({ color: '#f7f5f0', weaveColor: '#e5e0d6', scale: 4, repeatX: 5, repeatY: 5 }); G.sheetTex = sheetTex;
    const knitTex = createFabricTextures({ color: '#9c6244', weaveColor: '#7a4930', knit: true, repeatX: 6, repeatY: 3 }); G.knitTex = knitTex;
    const velvetTex = createFabricTextures({ color: '#58524a', weaveColor: '#413c35', scale: 3, repeatX: 6, repeatY: 3 }); G.velvetTex = velvetTex;
    const rugTex = createRugTexture(); G.rugTex = rugTex;

    // Shared Materials
    const matFloor = new THREE.MeshStandardMaterial({
      map: floorWoodTex.map,
      bumpMap: floorWoodTex.bumpMap,
      bumpScale: 0.008,
      roughnessMap: floorWoodTex.roughnessMap,
      roughness: 0.48,
      metalness: 0.04
    });

    const matWalnut = new THREE.MeshStandardMaterial({
      map: walnutTex.map,
      bumpMap: walnutTex.bumpMap,
      bumpScale: 0.006,
      roughnessMap: walnutTex.roughnessMap,
      roughness: 0.42,
      metalness: 0.05
    }); G.matWalnut = matWalnut;

    const matOakSlat = new THREE.MeshStandardMaterial({
      map: oakLightTex.map,
      bumpMap: oakLightTex.bumpMap,
      bumpScale: 0.005,
      roughness: 0.52,
      metalness: 0.04
    }); G.matOakSlat = matOakSlat;

    const matWall = new THREE.MeshStandardMaterial({
      color: 0xdcd6cc,
      map: plasterTex.map,
      bumpMap: plasterTex.bumpMap,
      bumpScale: 0.006,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.38
    }); G.matWall = matWall;

    const matWallAccent = new THREE.MeshStandardMaterial({
      color: 0x3b3835,
      bumpMap: plasterTex.bumpMap,
      bumpScale: 0.004,
      roughness: 0.9,
      metalness: 0.0
    }); G.matWallAccent = matWallAccent;

    const matTrim = new THREE.MeshStandardMaterial({ color: 0xd4cfc7, roughness: 0.68, metalness: 0.02, envMapIntensity: 0.4 }); G.matTrim = matTrim;
    const matBrass = new THREE.MeshStandardMaterial({ color: 0xd4a95a, roughness: 0.24, metalness: 0.92 }); G.matBrass = matBrass;
    const matDarkMetal = new THREE.MeshStandardMaterial({ color: 0x222428, roughness: 0.34, metalness: 0.85 }); G.matDarkMetal = matDarkMetal;
    const matChrome = new THREE.MeshStandardMaterial({ color: 0xd8dce0, roughness: 0.14, metalness: 0.96 }); G.matChrome = matChrome;
    const matCeramicCream = new THREE.MeshStandardMaterial({ color: 0xd6cec2, roughness: 0.34, metalness: 0.04, envMapIntensity: 0.48 }); G.matCeramicCream = matCeramicCream;
    const matCeramicTerra = new THREE.MeshStandardMaterial({ color: 0xb66a4b, roughness: 0.58, metalness: 0.03 }); G.matCeramicTerra = matCeramicTerra;
    const matLeather = new THREE.MeshStandardMaterial({ color: 0x473326, roughness: 0.44, metalness: 0.08 }); G.matLeather = matLeather;

    const matGlass = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      roughness: 0.06,
      metalness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.42,
      reflectivity: 1.0
    }); G.matGlass = matGlass;

    const matTintedGlass = new THREE.MeshPhysicalMaterial({
      color: 0x2d2620,
      roughness: 0.08,
      metalness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.68,
      reflectivity: 1.0
    }); G.matTintedGlass = matTintedGlass;

    function setShadow(obj, cast = true, receive = true) {
      obj.traverse((c) => {
        if (c.isMesh) {
          c.castShadow = cast;
          c.receiveShadow = receive;
        }
      });
      return obj;
    }

    // =========================================================================
    // 5. ROOM ARCHITECTURE (5.6m W x 3.1m H x 4.8m D)
    // =========================================================================
    const ROOM_W = 5.6; G.ROOM_W = ROOM_W;
    const ROOM_H = 3.1; G.ROOM_H = ROOM_H;
    const ROOM_D = 4.8; G.ROOM_D = ROOM_D;
    const roomGroup = new THREE.Group(); G.roomGroup = roomGroup;
    scene.add(roomGroup);
    const lampShadeMats = []; G.lampShadeMats = lampShadeMats;
    const interactiveObjects = []; G.interactiveObjects = interactiveObjects;

    // Floor
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), matFloor);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    roomGroup.add(floorMesh);

    // Ceiling + Solid Opaque Roof Slab (blocks all directional sunlight from leaking through roof/seams)
    const matCeiling = new THREE.MeshStandardMaterial({ color: 0xd5d0c8, roughness: 0.95, envMapIntensity: 0.35, shadowSide: THREE.DoubleSide });
    const ceilingMesh = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), matCeiling);
    ceilingMesh.rotation.x = Math.PI / 2;
    ceilingMesh.position.y = ROOM_H;
    ceilingMesh.castShadow = true;
    ceilingMesh.receiveShadow = true;
    roomGroup.add(ceilingMesh);

    // Thick roof slab sitting directly above the ceiling (overhangs walls to eliminate corner light leaks)
    const roofSlab = new THREE.Mesh(
      new THREE.BoxGeometry(ROOM_W + 0.56, 0.28, ROOM_D + 0.56),
      new THREE.MeshStandardMaterial({ color: 0x262422, roughness: 0.95 })
    );
    roofSlab.position.set(0, ROOM_H + 0.142, 0);
    roofSlab.castShadow = true;
    roofSlab.receiveShadow = true;
    roomGroup.add(roofSlab);

    // Ensure walls cast solid shadows from both sides while keeping frontWall camera-transparent from outside
    matWall.shadowSide = THREE.DoubleSide;

    // Back Wall (-Z, behind bed)
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_H), matWall);
    backWall.position.set(0, ROOM_H / 2, -ROOM_D / 2);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    roomGroup.add(backWall);

    // Right Wall (+X, desk & wardrobe side)
    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_D, ROOM_H), matWall);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(ROOM_W / 2, ROOM_H / 2, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    roomGroup.add(rightWall);

    // =========================================================================
    // 5B. PARTITION WALL WITH INTERACTIVE DOORWAY (FRONT OF BED -> KITCHEN)
    // =========================================================================
    const KITCHEN_D = 4.2; G.KITCHEN_D = KITCHEN_D;
    const WALL_THICK = 0.16; G.WALL_THICK = WALL_THICK;
    const PART_Z = ROOM_D / 2 + WALL_THICK / 2; G.PART_Z = PART_Z; // 2.48 center (bedroom face 2.40, kitchen face 2.56)
    const KITCHEN_Z_START = ROOM_D / 2 + WALL_THICK; G.KITCHEN_Z_START = KITCHEN_Z_START; // 2.56
    const KITCHEN_Z_END = KITCHEN_Z_START + KITCHEN_D; G.KITCHEN_Z_END = KITCHEN_Z_END; // 6.76
    const KITCHEN_Z_MID = (KITCHEN_Z_START + KITCHEN_Z_END) / 2; G.KITCHEN_Z_MID = KITCHEN_Z_MID; // 4.66

    // Doorway centered at X = -0.55 (directly in front of bed!)
    const DOOR_X = -0.55;
    const DOOR_W = 1.06;
    const DOOR_H = 2.22;
    const DOOR_LEFT_X = DOOR_X - DOOR_W / 2; G.DOOR_LEFT_X = DOOR_LEFT_X;   // -1.08
    const DOOR_RIGHT_X = DOOR_X + DOOR_W / 2; G.DOOR_RIGHT_X = DOOR_RIGHT_X;  // -0.02

    const partitionGroup = new THREE.Group();
    const partLeftW = DOOR_LEFT_X - (-ROOM_W / 2); G.partLeftW = partLeftW; // 1.72
    const partRightW = (ROOM_W / 2) - DOOR_RIGHT_X; G.partRightW = partRightW; // 2.82

    const partLeft = new THREE.Mesh(new THREE.BoxGeometry(partLeftW, ROOM_H, WALL_THICK), matWall); G.partLeft = partLeft;
    partLeft.position.set(-ROOM_W / 2 + partLeftW / 2, ROOM_H / 2, PART_Z);
    const partRight = new THREE.Mesh(new THREE.BoxGeometry(partRightW, ROOM_H, WALL_THICK), matWall); G.partRight = partRight;
    partRight.position.set(DOOR_RIGHT_X + partRightW / 2, ROOM_H / 2, PART_Z);
    const partTop = new THREE.Mesh(new THREE.BoxGeometry(DOOR_W, ROOM_H - DOOR_H, WALL_THICK), matWall); G.partTop = partTop;
    partTop.position.set(DOOR_X, DOOR_H + (ROOM_H - DOOR_H) / 2, PART_Z);
    partitionGroup.add(partLeft, partRight, partTop);

    // Walnut Door Frame (Kusen) & Brass Floor Transition Strip
    const frameThick = 0.045;
    const frameDepth = WALL_THICK + 0.025;
    const jambL = new THREE.Mesh(new THREE.BoxGeometry(frameThick, DOOR_H, frameDepth), matWalnut);
    jambL.position.set(DOOR_LEFT_X + frameThick / 2, DOOR_H / 2, PART_Z);
    const jambR = new THREE.Mesh(new THREE.BoxGeometry(frameThick, DOOR_H, frameDepth), matWalnut);
    jambR.position.set(DOOR_RIGHT_X - frameThick / 2, DOOR_H / 2, PART_Z);
    const jambTop = new THREE.Mesh(new THREE.BoxGeometry(DOOR_W + 0.08, frameThick, frameDepth), matWalnut);
    jambTop.position.set(DOOR_X, DOOR_H - frameThick / 2, PART_Z);
    const thresholdBar = new THREE.Mesh(new THREE.BoxGeometry(DOOR_W - 0.04, 0.008, WALL_THICK + 0.02), matBrass);
    thresholdBar.position.set(DOOR_X, 0.004, PART_Z);
    partitionGroup.add(jambL, jambR, jambTop, thresholdBar);

    // Interactive Hinged Modern Wooden Kitchen Door (swings cleanly into kitchen +Z)
    const kitchenDoorPivot = new THREE.Group(); G.kitchenDoorPivot = kitchenDoorPivot;
    kitchenDoorPivot.position.set(DOOR_LEFT_X + frameThick, 0, PART_Z + WALL_THICK / 2 - 0.02);
    const kDoorW = DOOR_W - frameThick * 2 - 0.012; G.kDoorW = kDoorW;
    const kDoorH = DOOR_H - frameThick - 0.015;
    const kDoorLeaf = new THREE.Mesh(createRoundedBox(kDoorW, kDoorH, 0.044, 0.006, 2), matWalnut); G.kDoorLeaf = kDoorLeaf;
    kDoorLeaf.position.set(kDoorW / 2, kDoorH / 2 + 0.006, 0);
    kDoorLeaf.userData.action = 'toggleKitchenDoor';
    interactiveObjects.push(kDoorLeaf);
    kitchenDoorPivot.add(kDoorLeaf);

    // Modern oak vertical slat accent & frosted glass vision slit on door
    for (let s = 0; s < 4; s++) {
      const dSlat = new THREE.Mesh(new THREE.BoxGeometry(0.032, kDoorH - 0.16, 0.052), matOakSlat);
      dSlat.position.set(0.14 + s * 0.052, kDoorH / 2 + 0.006, 0);
      kitchenDoorPivot.add(dSlat);
    }
    const doorGlassSlit = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, kDoorH - 0.42, 0.048),
      new THREE.MeshPhysicalMaterial({ color: 0xd6c7b2, roughness: 0.24, metalness: 0.10, clearcoat: 0.85, transparent: true, opacity: 0.84 })
    );
    doorGlassSlit.position.set(kDoorW - 0.24, kDoorH / 2 + 0.04, 0);
    doorGlassSlit.userData.action = 'toggleKitchenDoor';
    interactiveObjects.push(doorGlassSlit);
    kitchenDoorPivot.add(doorGlassSlit);

    // Brushed brass lever handles on both sides of the kitchen door
    [-1, 1].forEach((side) => {
      const escutcheon = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.012, 16), matBrass);
      escutcheon.rotation.x = Math.PI / 2;
      escutcheon.position.set(kDoorW - 0.09, 1.02, side * 0.026);
      const leverNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.04, 10), matBrass);
      leverNeck.rotation.x = Math.PI / 2;
      leverNeck.position.set(kDoorW - 0.09, 1.02, side * 0.045);
      const leverGrip = new THREE.Mesh(createRoundedBox(0.115, 0.018, 0.014, 0.005, 2), matBrass);
      leverGrip.position.set(kDoorW - 0.14, 1.02, side * 0.062);
      kitchenDoorPivot.add(escutcheon, leverNeck, leverGrip);
    });
    partitionGroup.add(kitchenDoorPivot);

    // Interactive Modern 2-Gang Wall Light Switch beside Kitchen Door (both Bedroom & Kitchen sides)
    const wallSwitchRockers = []; G.wallSwitchRockers = wallSwitchRockers;
    const wallSwitchLedMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 1.4,
      roughness: 0.2
    }); G.wallSwitchLedMat = wallSwitchLedMat;
    [-1, 1].forEach((side) => {
      const swGroup = new THREE.Group();
      // Placed neatly right next to the door frame (X = 0.16, Y = 1.24)
      swGroup.position.set(0.16, 1.24, PART_Z + side * (WALL_THICK / 2 + 0.008));
      if (side < 0) swGroup.rotation.y = Math.PI;

      const swBezel = new THREE.Mesh(createRoundedBox(0.112, 0.112, 0.014, 0.005, 2), matBrass);
      swBezel.userData.action = 'toggleLamps';
      interactiveObjects.push(swBezel);
      const swPlate = new THREE.Mesh(createRoundedBox(0.098, 0.098, 0.016, 0.004, 2), matDarkMetal);
      swPlate.position.z = 0.002;
      swPlate.userData.action = 'toggleLamps';
      interactiveObjects.push(swPlate);
      swGroup.add(swBezel, swPlate);

      // 2 Tactile Rocker Paddles
      [-0.022, 0.022].forEach((rx) => {
        const rockerPivot = new THREE.Group();
        rockerPivot.position.set(rx, 0, 0.011);
        const rocker = new THREE.Mesh(createRoundedBox(0.036, 0.064, 0.010, 0.003, 2), matCeramicCream);
        rocker.userData.action = 'toggleLamps';
        interactiveObjects.push(rocker);
        const ledBar = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.004, 0.004), wallSwitchLedMat);
        ledBar.position.set(0, -0.020, 0.005);
        rockerPivot.add(rocker, ledBar);
        rockerPivot.rotation.x = -0.18;
        wallSwitchRockers.push(rockerPivot);
        swGroup.add(rockerPivot);
      });
      partitionGroup.add(swGroup);
    });

    setShadow(partitionGroup, true, true);
    roomGroup.add(partitionGroup);

    // =========================================================================
    // 5C. MODERN KITCHEN & CAFE COFFEE BAR ROOM (+Z EXTENSION)
    // =========================================================================
    const kitchenGroup = new THREE.Group(); G.kitchenGroup = kitchenGroup;
    roomGroup.add(kitchenGroup);

    // Procedural Industrial Loft Dark Smoked-Slate Terrazzo Floor Texture
    function createTerrazzoTexture() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#383635';
      ctx.fillRect(0, 0, 512, 512);
      const chips = ['#d6c8b4', '#8e6d50', '#595552', '#262524', '#b79e82', '#6f6a66'];
      let s = 77;
      const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
      for (let i = 0; i < 720; i++) {
        ctx.fillStyle = chips[Math.floor(rnd() * chips.length)];
        const x = rnd() * 512, y = rnd() * 512, r = 1.4 + rnd() * 4.8;
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * (0.45 + rnd() * 0.65), rnd() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(20,19,18,0.48)';
      ctx.lineWidth = 3;
      for (let g = 0; g <= 512; g += 128) {
        ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 512); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(512, g); ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(3.2, 2.5);
      return tex;
    }

    // Procedural White Carrara Marble Countertop Texture
    function createMarbleTexture() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#f4f2ee';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(155,152,148,0.22)';
      for (let i = 0; i < 18; i++) {
        ctx.lineWidth = 1 + (i % 3) * 1.4;
        ctx.beginPath();
        let x = (i * 37) % 512, y = 0;
        ctx.moveTo(x, y);
        for (let step = 0; step < 8; step++) {
          x += Math.sin(i + step * 0.9) * 32;
          y += 68;
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 1);
      return tex;
    }

    // Procedural Smooth Ceramic Subway Tile Backsplash (512x256 lightweight: map + bumpMap only)
    function createSubwayTileTextures() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 256;
      const ctx = c.getContext('2d');
      const bc = document.createElement('canvas');
      bc.width = 512; bc.height = 256;
      const bctx = bc.getContext('2d');
      // Warm greige thin grout lines
      ctx.fillStyle = '#bdb5a9';
      ctx.fillRect(0, 0, 512, 256);
      bctx.fillStyle = '#707070';
      bctx.fillRect(0, 0, 512, 256);
      const tw = 64, th = 32, gap = 2;
      for (let row = 0; row < 8; row++) {
        const offset = (row % 2) * (tw / 2);
        for (let col = -1; col < 9; col++) {
          const x = col * tw + offset + gap / 2;
          const y = row * th + gap / 2;
          const w = tw - gap;
          const h = th - gap;
          const shade = 238 + ((row * 7 + col * 13) % 7);
          ctx.fillStyle = `rgb(${shade},${shade - 4},${shade - 10})`;
          ctx.fillRect(x, y, w, h);
          // Subtle top glaze highlight
          ctx.fillStyle = 'rgba(255,252,245,0.22)';
          ctx.fillRect(x, y, w, 2);
          bctx.fillStyle = '#e8e8e8';
          bctx.fillRect(x, y, w, h);
        }
      }
      const map = new THREE.CanvasTexture(c);
      map.encoding = THREE.sRGBEncoding;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(3.5, 1.2);
      const bumpMap = new THREE.CanvasTexture(bc);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
      bumpMap.repeat.set(3.5, 1.2);
      return { map, bumpMap };
    }

    // Procedural Cafe Chalkboard Menu Texture
    function createCafeMenuTexture() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 384;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#1e2124';
      ctx.fillRect(0, 0, 512, 384);
      // Subtle chalk dust
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      for (let i = 0; i < 80; i++) {
        ctx.fillRect((i * 73) % 512, (i * 41) % 384, 34, 18);
      }
      ctx.strokeStyle = '#d4a95a';
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 18, 476, 348);
      ctx.fillStyle = '#f5d48e';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('KOPI ANAK KOS', 256, 72);
      ctx.fillStyle = '#b9b4ab';
      ctx.font = '16px sans-serif';
      ctx.fillText('— SPECIALTY COFFEE BAR —', 256, 98);
      const items = [
        ['Espresso Single / Double', '12K'],
        ['Kopi Susu Gula Aren', '15K'],
        ['V60 Manual Brew', '18K'],
        ['Caramel Macchiato', '19K'],
        ['Matcha Oat Latte', '18K'],
        ['Butter Croissant', '14K']
      ];
      ctx.font = '21px sans-serif';
      items.forEach((it, idx) => {
        const y = 148 + idx * 36;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#f2ede4';
        ctx.fillText(it[0], 46, y);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#f5d48e';
        ctx.fillText(it[1], 466, y);
      });
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    const matKitchenFloor = new THREE.MeshStandardMaterial({
      map: createTerrazzoTexture(),
      roughness: 0.42,
      metalness: 0.04
    });
    const matMarble = new THREE.MeshStandardMaterial({
      map: createMarbleTexture(),
      roughness: 0.22,
      metalness: 0.06
    });
    const subwayTileTex = createSubwayTileTextures();
    const matSubwayTile = new THREE.MeshStandardMaterial({
      map: subwayTileTex.map,
      bumpMap: subwayTileTex.bumpMap,
      bumpScale: 0.0022,
      roughness: 0.26,
      metalness: 0.04
    });
    const matCabDark = new THREE.MeshStandardMaterial({ color: 0x2c2b29, roughness: 0.52, metalness: 0.12 });
    const matEspressoGreen = new THREE.MeshStandardMaterial({ color: 0x1e3a34, roughness: 0.28, metalness: 0.45 }); G.matEspressoGreen = matEspressoGreen;
    const matGlassClear = new THREE.MeshPhysicalMaterial({
      color: 0x7eb2d6,
      roughness: 0.08,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.76,
      reflectivity: 1.0,
      side: THREE.DoubleSide
    });

    // Kitchen Floor, Ceiling & Roof Slab
    const kFloor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, KITCHEN_D), matKitchenFloor);
    kFloor.rotation.x = -Math.PI / 2;
    kFloor.position.set(0, 0, KITCHEN_Z_MID);
    kFloor.receiveShadow = true;
    kitchenGroup.add(kFloor);

    const kCeiling = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, KITCHEN_D), matCeiling);
    kCeiling.rotation.x = Math.PI / 2;
    kCeiling.position.set(0, ROOM_H, KITCHEN_Z_MID);
    kCeiling.castShadow = true;
    kCeiling.receiveShadow = true;
    kitchenGroup.add(kCeiling);

    const kRoofSlab = new THREE.Mesh(
      new THREE.BoxGeometry(ROOM_W + 0.56, 0.28, KITCHEN_D + 0.48),
      new THREE.MeshStandardMaterial({ color: 0x262422, roughness: 0.95 })
    );
    kRoofSlab.position.set(0, ROOM_H + 0.142, KITCHEN_Z_MID);
    kitchenGroup.add(kRoofSlab);

    // Smooth Bright Warm Limewash Matte Kitchen Plaster (#c8c0b4, very soft bumpScale 0.0018)
    function createLimewashTextures() {
      const c = document.createElement('canvas');
      c.width = 512; c.height = 512;
      const ctx = c.getContext('2d');
      const bc = document.createElement('canvas');
      bc.width = 512; bc.height = 512;
      const bctx = bc.getContext('2d');
      ctx.fillStyle = '#c8c0b4';
      ctx.fillRect(0, 0, 512, 512);
      bctx.fillStyle = '#808080';
      bctx.fillRect(0, 0, 512, 512);
      let s = 131;
      const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
      for (let i = 0; i < 240; i++) {
        const light = rnd() > 0.45;
        const x = rnd() * 512, y = rnd() * 512;
        const rx = 28 + rnd() * 64, ry = 18 + rnd() * 44, rot = rnd() * Math.PI;
        ctx.fillStyle = light ? 'rgba(232,226,216,0.04)' : 'rgba(138,128,116,0.032)';
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
        ctx.fill();
        bctx.fillStyle = light ? 'rgba(165,165,165,0.05)' : 'rgba(105,105,105,0.05)';
        bctx.beginPath();
        bctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
        bctx.fill();
      }
      const map = new THREE.CanvasTexture(c);
      map.encoding = THREE.sRGBEncoding;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(2.0, 1.4);
      const bumpMap = new THREE.CanvasTexture(bc);
      bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
      bumpMap.repeat.set(2.0, 1.4);
      return { map, bumpMap };
    }
    const limewashTex = createLimewashTextures();
    const matKitchenWall = new THREE.MeshStandardMaterial({
      map: limewashTex.map,
      bumpMap: limewashTex.bumpMap,
      bumpScale: 0.0018,
      roughness: 0.91,
      metalness: 0.01
    });
    const matWainscot = new THREE.MeshStandardMaterial({ color: 0x433e39, roughness: 0.72, metalness: 0.04 });

    // Kitchen Left, Right, Far Cutaway Wall & Kitchen-Side Partition Cladding (Industrial Loft Concrete Taupe)
    const kLeftWall = new THREE.Mesh(new THREE.PlaneGeometry(KITCHEN_D, ROOM_H), matKitchenWall);
    kLeftWall.rotation.y = Math.PI / 2;
    kLeftWall.position.set(-ROOM_W / 2, ROOM_H / 2, KITCHEN_Z_MID);
    kLeftWall.receiveShadow = true;
    const kRightWall = new THREE.Mesh(new THREE.PlaneGeometry(KITCHEN_D, ROOM_H), matKitchenWall);
    kRightWall.rotation.y = -Math.PI / 2;
    kRightWall.position.set(ROOM_W / 2, ROOM_H / 2, KITCHEN_Z_MID);
    kRightWall.receiveShadow = true;
    const kFarWall = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_H), matKitchenWall);
    kFarWall.rotation.y = Math.PI;
    kFarWall.position.set(0, ROOM_H / 2, KITCHEN_Z_END);
    kFarWall.receiveShadow = true;

    const kPartLeft = new THREE.Mesh(new THREE.PlaneGeometry(partLeftW, ROOM_H), matKitchenWall);
    kPartLeft.position.set(-ROOM_W / 2 + partLeftW / 2, ROOM_H / 2, KITCHEN_Z_START + 0.004);
    const kPartRight = new THREE.Mesh(new THREE.PlaneGeometry(partRightW, ROOM_H), matKitchenWall);
    kPartRight.position.set(DOOR_RIGHT_X + partRightW / 2, ROOM_H / 2, KITCHEN_Z_START + 0.004);
    const kPartTop = new THREE.Mesh(new THREE.PlaneGeometry(DOOR_W, ROOM_H - DOOR_H), matKitchenWall);
    kPartTop.position.set(DOOR_X, DOOR_H + (ROOM_H - DOOR_H) / 2, KITCHEN_Z_START + 0.004);

    // Slim 8mm Soft Warm Charcoal Lower Wainscoting (aligned to counter height Y = 0.90) + Thin Walnut Rail
    const wsL = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.90, KITCHEN_D), matWainscot);
    wsL.position.set(-ROOM_W / 2 + 0.004, 0.45, KITCHEN_Z_MID);
    const wsR = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.90, KITCHEN_D), matWainscot);
    wsR.position.set(ROOM_W / 2 - 0.004, 0.45, KITCHEN_Z_MID);
    const wsPL = new THREE.Mesh(new THREE.BoxGeometry(partLeftW, 0.90, 0.008), matWainscot);
    wsPL.position.set(-ROOM_W / 2 + partLeftW / 2, 0.45, KITCHEN_Z_START + 0.008);
    const wsPR = new THREE.Mesh(new THREE.BoxGeometry(partRightW, 0.90, 0.008), matWainscot);
    wsPR.position.set(DOOR_RIGHT_X + partRightW / 2, 0.45, KITCHEN_Z_START + 0.008);
    const wsRailL = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, KITCHEN_D), matWalnut);
    wsRailL.position.set(-ROOM_W / 2 + 0.006, 0.905, KITCHEN_Z_MID);
    const wsRailR = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, KITCHEN_D), matWalnut);
    wsRailR.position.set(ROOM_W / 2 - 0.006, 0.905, KITCHEN_Z_MID);
    const wsRailPL = new THREE.Mesh(new THREE.BoxGeometry(partLeftW, 0.014, 0.012), matWalnut);
    wsRailPL.position.set(-ROOM_W / 2 + partLeftW / 2, 0.905, KITCHEN_Z_START + 0.010);
    const wsRailPR = new THREE.Mesh(new THREE.BoxGeometry(partRightW, 0.014, 0.012), matWalnut);
    wsRailPR.position.set(DOOR_RIGHT_X + partRightW / 2, 0.905, KITCHEN_Z_START + 0.010);
    kitchenGroup.add(kLeftWall, kRightWall, kFarWall, kPartLeft, kPartRight, kPartTop, wsL, wsR, wsPL, wsPR, wsRailL, wsRailR, wsRailPL, wsRailPR);

    // -------------------------------------------------------------------------
    // A. MODERN KITCHEN COUNTER, INDUCTION STOVE, RANGE HOOD, SINK & FRIDGE (+X)
    // -------------------------------------------------------------------------
    const kCounterGroup = new THREE.Group();
    kitchenGroup.add(kCounterGroup);

    // Lower matte-charcoal cabinetry (recessed below Y=0.70 under sink bay so deep 18cm sink basin drops cleanly inside!)
    const cabLeft = new THREE.Mesh(createRoundedBox(0.66, 0.84, 1.98, 0.01, 2), matCabDark);
    cabLeft.position.set(2.44, 0.44, 3.94);
    const cabUnderSink = new THREE.Mesh(createRoundedBox(0.66, 0.62, 0.62, 0.01, 2), matCabDark);
    cabUnderSink.position.set(2.44, 0.35, 5.22);
    const cabRight = new THREE.Mesh(createRoundedBox(0.66, 0.84, 0.28, 0.01, 2), matCabDark);
    cabRight.position.set(2.44, 0.44, 5.64);
    kCounterGroup.add(cabLeft, cabUnderSink, cabRight);

    // Recessed plinth toe-kick & warm under-counter LED strip
    const toeKick = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 2.78), matDarkMetal);
    toeKick.position.set(2.48, 0.04, 4.36);
    const toeLedMat = new THREE.MeshStandardMaterial({ color: 0xe6c79a, emissive: 0xffb357, emissiveIntensity: 0.55, roughness: 0.38 });
    lampShadeMats.push(toeLedMat);
    const toeLed = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, 2.74), toeLedMat);
    toeLed.position.set(2.14, 0.085, 4.36);
    kCounterGroup.add(toeKick, toeLed);

    // Cabinet doors & brushed brass pulls
    for (let d = 0; d < 5; d++) {
      const cz = 3.24 + d * 0.56;
      const doorFace = new THREE.Mesh(createRoundedBox(0.022, 0.74, 0.53, 0.006, 2), matCabDark);
      doorFace.position.set(2.105, 0.46, cz);
      const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.14, 10), matBrass);
      pull.position.set(2.085, 0.72, cz - 0.18);
      kCounterGroup.add(doorFace, pull);
    }

    // White Marble Countertop — 4 seamless non-overlapping slabs framing a TRUE open sink cutout (X: 2.21..2.63, Z: 4.95..5.49)!
    const kCounterTop = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.042, 2.02), matMarble);
    kCounterTop.position.set(2.42, 0.88, 3.94);
    const kCounterRight = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.042, 0.30), matMarble);
    kCounterRight.position.set(2.42, 0.88, 5.64);
    const kCounterFrontBridge = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.042, 0.54), matMarble);
    kCounterFrontBridge.position.set(2.135, 0.88, 5.22);
    const kCounterBackDeck = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.042, 0.54), matMarble);
    kCounterBackDeck.position.set(2.705, 0.88, 5.22);
    kCounterGroup.add(kCounterTop, kCounterRight, kCounterFrontBridge, kCounterBackDeck);

    // Smooth Ceramic Subway Tile Backsplash + Marble Upstand + Thin Brass Trim
    const backsplash = new THREE.Mesh(new THREE.PlaneGeometry(2.86, 0.76), matSubwayTile);
    backsplash.rotation.y = -Math.PI / 2;
    backsplash.position.set(ROOM_W / 2 - 0.010, 1.28, 4.36);
    const marbleUpstand = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.08, 2.86), matMarble);
    marbleUpstand.position.set(ROOM_W / 2 - 0.016, 0.94, 4.36);
    const bsBrassTrim = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, 2.86), matBrass);
    bsBrassTrim.position.set(ROOM_W / 2 - 0.014, 1.662, 4.36);
    kCounterGroup.add(backsplash, marbleUpstand, bsBrassTrim);

    // Upper Wall Cabinets (flanking the Range Hood)
    const upCab1 = new THREE.Mesh(createRoundedBox(0.36, 0.68, 0.76, 0.01, 2), matWalnut);
    upCab1.position.set(2.60, 2.02, 3.28);
    const upCab2 = new THREE.Mesh(createRoundedBox(0.36, 0.68, 1.18, 0.01, 2), matWalnut);
    upCab2.position.set(2.60, 2.02, 5.18);
    const underCabLed = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.012, 2.72), toeLedMat);
    underCabLed.position.set(2.58, 1.67, 4.36);
    kCounterGroup.add(upCab1, upCab2, underCabLed);

    // DESIGNER DUAL-ZONE PORTABLE INDUCTION COOKTOP (Balmuda / Xiaomi Pro Aesthetic) at Z = 4.10
    function createInductionCooktopTex() {
      const c = document.createElement('canvas'); c.width = 512; c.height = 768;
      const g = c.getContext('2d');
      // Deep obsidian ceramic glass surface
      const bg = g.createLinearGradient(0, 0, 512, 768);
      bg.addColorStop(0, '#12151a'); bg.addColorStop(0.5, '#0b0d11'); bg.addColorStop(1, '#14181f');
      g.fillStyle = bg; g.fillRect(0, 0, 512, 768);
      // Hairline silver perimeter border
      g.strokeStyle = 'rgba(203, 213, 225, 0.22)'; g.lineWidth = 3;
      g.strokeRect(18, 18, 476, 732);

      // Draw crisp dual induction burner reticles (Zone 1 top/left-Z, Zone 2 bottom/right-Z)
      const drawZone = (cx, cy, r) => {
        g.save();
        g.strokeStyle = 'rgba(226, 232, 240, 0.42)'; g.lineWidth = 2.5;
        g.setLineDash([12, 8]);
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
        g.setLineDash([]);
        g.strokeStyle = 'rgba(226, 232, 240, 0.24)'; g.lineWidth = 1.6;
        g.beginPath(); g.arc(cx, cy, r * 0.56, 0, Math.PI * 2); g.stroke();
        // Precision center crosshair
        g.beginPath();
        g.moveTo(cx - 14, cy); g.lineTo(cx + 14, cy);
        g.moveTo(cx, cy - 14); g.lineTo(cx, cy + 14);
        g.stroke();
        g.restore();
      };
      drawZone(276, 198, 118);
      drawZone(276, 562, 102);

      // Minimalist front-edge capacitive touch UI strip (left side of canvas = -X front facing user)
      g.fillStyle = 'rgba(255, 255, 255, 0.04)';
      g.fillRect(28, 175, 58, 418);
      g.fillStyle = 'rgba(226, 232, 240, 0.72)';
      g.font = '600 13px sans-serif'; g.textAlign = 'center';
      g.save(); g.translate(58, 384); g.rotate(-Math.PI / 2);
      g.fillText('INDUCTION PRO  ·  2100W', 0, 4);
      g.restore();
      // Subtle power level dots
      for (let d = 0; d < 7; d++) {
        g.fillStyle = d < 4 ? 'rgba(248, 113, 113, 0.78)' : 'rgba(148, 163, 184, 0.35)';
        g.beginPath(); g.arc(57, 218 + d * 18, 3.2, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(57, 452 + d * 18, 3.2, 0, Math.PI * 2); g.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    const stoveGroup = new THREE.Group();
    stoveGroup.position.set(2.38, 0.902, 4.10);

    // 4 Anti-slip silicone feet (lifts portable cooktop slightly off counter for crisp shadow gap)
    [[-0.22, -0.32], [0.22, -0.32], [-0.22, 0.32], [0.22, 0.32]].forEach(([fx, fz]) => {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.008, 14), matDarkMetal);
      foot.position.set(fx, 0.004, fz);
      stoveGroup.add(foot);
    });

    // Chamfered Brushed-Graphite Aluminum Portable Chassis + Hairline Brass Trim Frame
    const stoveChassis = new THREE.Mesh(
      createRoundedBox(0.54, 0.022, 0.76, 0.008, 6),
      new THREE.MeshStandardMaterial({ color: 0x262a32, roughness: 0.38, metalness: 0.65 })
    );
    stoveChassis.position.y = 0.018;
    const stoveBrassTrim = new THREE.Mesh(
      createRoundedBox(0.528, 0.006, 0.748, 0.006, 5),
      matBrass
    );
    stoveBrassTrim.position.y = 0.029;
    stoveGroup.add(stoveChassis, stoveBrassTrim);

    // Glossy Schott-Ceran Black Ceramic Glass Top with Precision Graphics (clickable toggleStove!)
    const cooktopTex = createInductionCooktopTex();
    const stoveGlassMat = new THREE.MeshPhysicalMaterial({
      map: cooktopTex,
      roughness: 0.08,
      metalness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 0.65
    });
    const stoveGlass = new THREE.Mesh(createRoundedBox(0.514, 0.006, 0.734, 0.004, 5), stoveGlassMat);
    stoveGlass.position.y = 0.032;
    stoveGlass.userData.action = 'toggleStove';
    interactiveObjects.push(stoveGlass);
    stoveGroup.add(stoveGlass);

    // Glowing Dual-Zone Induction Coils (illuminate rich ember-red when stove is ON)
    const stoveRingMats = []; G.stoveRingMats = stoveRingMats;
    [-0.18, 0.17].forEach((rz, idx) => {
      const rOuter = idx === 0 ? 0.106 : 0.090;
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x2a1414,
        emissive: 0xff3b1f,
        emissiveIntensity: 0.0,
        roughness: 0.2,
        transparent: true,
        opacity: 0.88
      });
      stoveRingMats.push(ringMat);
      const ring1 = new THREE.Mesh(new THREE.RingGeometry(rOuter - 0.009, rOuter, 40), ringMat);
      ring1.rotation.x = -Math.PI / 2;
      ring1.position.set(0.02, 0.036, rz);
      const ring2 = new THREE.Mesh(new THREE.RingGeometry(rOuter * 0.50, rOuter * 0.57, 32), ringMat);
      ring2.rotation.x = -Math.PI / 2;
      ring2.position.set(0.02, 0.036, rz);
      stoveGroup.add(ring1, ring2);
    });

    // Dual Tactile Knurled Rotary Control Dials on Front Edge (-X) with Illuminated LED Halo Rings
    const stoveTouchMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    [-0.18, 0.17].forEach((kz) => {
      const knobBase = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.012, 24), matDarkMetal);
      knobBase.rotation.z = Math.PI / 2;
      knobBase.position.set(-0.274, 0.018, kz);
      const knobCap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.005, 22), matBrass);
      knobCap.rotation.z = Math.PI / 2;
      knobCap.position.set(-0.281, 0.018, kz);
      const knobLed = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0018, 8, 24), stoveTouchMat);
      knobLed.rotation.y = Math.PI / 2;
      knobLed.position.set(-0.271, 0.018, kz);
      stoveGroup.add(knobBase, knobCap, knobLed);
    });

    // Zone 1: Sculpted Japanese Cream-Enamel & Brass Saucepan with Domed Glass Lid
    const potGrp = new THREE.Group();
    potGrp.position.set(0.02, 0.035, -0.18);
    const saucepanPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.082, 0.002),
      new THREE.Vector2(0.098, 0.028),
      new THREE.Vector2(0.100, 0.082),
      new THREE.Vector2(0.104, 0.095),
      new THREE.Vector2(0.096, 0.096),
      new THREE.Vector2(0.093, 0.012),
      new THREE.Vector2(0.001, 0.010)
    ];
    const matEnamelPot = new THREE.MeshPhysicalMaterial({
      color: 0xdcd5c9, roughness: 0.24, clearcoat: 0.85, clearcoatRoughness: 0.14, envMapIntensity: 0.5
    });
    const potBody = new THREE.Mesh(new THREE.LatheGeometry(saucepanPts, 32), matEnamelPot);
    const potRimRing = new THREE.Mesh(new THREE.TorusGeometry(0.099, 0.0035, 10, 32), matBrass);
    potRimRing.rotation.x = Math.PI / 2; potRimRing.position.y = 0.095;
    const saucepanLidPts = [
      new THREE.Vector2(0.100, 0.095),
      new THREE.Vector2(0.082, 0.112),
      new THREE.Vector2(0.045, 0.122),
      new THREE.Vector2(0.001, 0.125)
    ];
    const potLid = new THREE.Mesh(new THREE.LatheGeometry(saucepanLidPts, 30), new THREE.MeshPhysicalMaterial({
      color: 0xd8ecf5, roughness: 0.08, transparent: true, opacity: 0.52, clearcoat: 1.0, envMapIntensity: 0.65
    }));
    const potKnobStem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.012, 16), matBrass);
    potKnobStem.position.y = 0.128;
    const potKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.014, 18), matWalnut);
    potKnob.position.y = 0.138;
    const potCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.030, 14), matBrass);
    potCollar.rotation.z = Math.PI / 2 - 0.16; potCollar.position.set(-0.110, 0.080, 0);
    const potHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.013, 0.125, 16), matWalnut);
    potHandle.rotation.z = Math.PI / 2 - 0.16; potHandle.position.set(-0.175, 0.090, 0);
    potGrp.add(potBody, potRimRing, potLid, potKnobStem, potKnob, potCollar, potHandle);
    stoveGroup.add(potGrp);

    // Zone 2: Forged Matte-Black Cast-Iron Skillet (True Hollow Sloped Profile + Walnut Handle & Brass Eye)
    const panGrp = new THREE.Group();
    panGrp.position.set(0.02, 0.035, 0.17);
    const panPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.082, 0.001),
      new THREE.Vector2(0.110, 0.038),
      new THREE.Vector2(0.114, 0.042),
      new THREE.Vector2(0.106, 0.042),
      new THREE.Vector2(0.079, 0.007),
      new THREE.Vector2(0.001, 0.006)
    ];
    const matCastIron = new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 0.42, metalness: 0.62, envMapIntensity: 0.4 });
    const panBody = new THREE.Mesh(new THREE.LatheGeometry(panPts, 32), matCastIron);
    const panCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.032, 14), matBrass);
    panCollar.rotation.z = Math.PI / 2 - 0.18; panCollar.position.set(-0.120, 0.043, 0);
    const panHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.0135, 0.135, 16), matWalnut);
    panHandle.rotation.z = Math.PI / 2 - 0.18; panHandle.position.set(-0.188, 0.055, 0);
    const panEye = new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.0022, 8, 16), matBrass);
    panEye.rotation.x = Math.PI / 2; panEye.position.set(-0.258, 0.068, 0);
    panGrp.add(panBody, panCollar, panHandle, panEye);
    stoveGroup.add(panGrp);

    // Animated Steam Puffs above Saucepan (visible when stove is ON)
    const stoveSteamPuffs = []; G.stoveSteamPuffs = stoveSteamPuffs;
    const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.0, depthWrite: false }); G.steamMat = steamMat;
    for (let p = 0; p < 5; p++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.028 + p * 0.006, 10, 10), steamMat.clone());
      puff.position.set(0.02, 0.17 + p * 0.07, -0.18);
      puff.userData.phase = p * 1.25;
      stoveGroup.add(puff);
      stoveSteamPuffs.push(puff);
    }
    kCounterGroup.add(stoveGroup);

    // Sleek Modern Chimney Range Hood above Induction Stove
    const hoodCanopy = new THREE.Mesh(createRoundedBox(0.52, 0.07, 0.82, 0.012, 4), matDarkMetal);
    hoodCanopy.position.set(2.50, 1.72, 4.10);
    const hoodChimney = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.35, 0.30), matDarkMetal);
    hoodChimney.position.set(2.62, 2.42, 4.10);
    const hoodLed = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.008, 0.62), toeLedMat);
    hoodLed.position.set(2.44, 1.682, 4.10);
    kCounterGroup.add(hoodCanopy, hoodChimney, hoodLed);

    // TRUE 18cm-DEEP HOLLOW 5-WALL UNDERMOUNT GRAPHITE SINK dropped cleanly into open marble cutout (Z = 5.22, Zero Z-fighting!)
    const sinkGrp = new THREE.Group();
    sinkGrp.position.set(2.42, 0.901, 5.22);
    const matSinkWall = new THREE.MeshStandardMaterial({ color: 0x252a32, roughness: 0.46, metalness: 0.24, envMapIntensity: 0.35 });
    const matSinkFloor = new THREE.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.42, metalness: 0.26, envMapIntensity: 0.32 });
    const sDepth = 0.18;
    // Deep recessed bottom floor (Y = -0.18 below counter top)
    const sinkFloor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.54), matSinkFloor);
    sinkFloor.position.y = -sDepth;
    // 4 solid vertical inner walls framing the hollow basin (flush inside the 0.42 x 0.54 marble cutout)
    const sWallFront = new THREE.Mesh(new THREE.BoxGeometry(0.012, sDepth, 0.54), matSinkWall);
    sWallFront.position.set(-0.204, -sDepth * 0.5, 0);
    const sWallBack = new THREE.Mesh(new THREE.BoxGeometry(0.012, sDepth, 0.54), matSinkWall);
    sWallBack.position.set( 0.204, -sDepth * 0.5, 0);
    const sWallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.396, sDepth, 0.012), matSinkWall);
    sWallLeft.position.set(0, -sDepth * 0.5, -0.264);
    const sWallRight = new THREE.Mesh(new THREE.BoxGeometry(0.396, sDepth, 0.012), matSinkWall);
    sWallRight.position.set(0, -sDepth * 0.5,  0.264);
    // 4-piece HOLLOW brushed-stainless top perimeter rim bezel (sits cleanly at Y = +0.003 around the open hole!)
    const rimF = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.005, 0.568), matChrome); rimF.position.set(-0.212, 0.0028, 0);
    const rimB = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.005, 0.568), matChrome); rimB.position.set( 0.212, 0.0028, 0);
    const rimL = new THREE.Mesh(new THREE.BoxGeometry(0.406, 0.005, 0.018), matChrome); rimL.position.set(0, 0.0028, -0.275);
    const rimR = new THREE.Mesh(new THREE.BoxGeometry(0.406, 0.005, 0.018), matChrome); rimR.position.set(0, 0.0028,  0.275);
    // Brushed-stainless basket drain strainer & chrome overflow slot on inner front wall
    const sinkDrain = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.006, 24), matChrome);
    sinkDrain.position.set(0.04, -sDepth + 0.009, 0);
    const sinkDrainHole = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.008, 18), matDarkMetal);
    sinkDrainHole.position.set(0.04, -sDepth + 0.010, 0);
    const sinkOverflow = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.014, 0.052), matChrome);
    sinkOverflow.position.set(-0.197, -0.048, 0);
    // Slim roll-up stainless drying grid resting across the open +Z rim edge
    for (let gr = 0; gr < 5; gr++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.43, 10), matChrome);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 0.009, 0.14 + gr * 0.026);
      sinkGrp.add(bar);
    }
    sinkGrp.add(sinkFloor, sWallFront, sWallBack, sWallLeft, sWallRight, rimF, rimB, rimL, rimR, sinkDrain, sinkDrainHole, sinkOverflow);

    // Architectural Gooseneck Pull-Down Faucet (TubeGeometry curve + escutcheon + side lever + spray head)
    const faucetGrp = new THREE.Group();
    faucetGrp.position.set(2.68, 0.902, 5.22);
    const fEscutcheon = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.014, 22), matDarkMetal);
    fEscutcheon.position.y = 0.007;
    const fBaseBody = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.095, 22), matDarkMetal);
    fBaseBody.position.y = 0.056;
    const fBrassRing = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0025, 8, 22), matBrass);
    fBrassRing.rotation.x = Math.PI / 2; fBrassRing.position.y = 0.098;
    // Side mixer lever handle
    const fLeverHub = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.024, 14), matDarkMetal);
    fLeverHub.rotation.x = Math.PI / 2; fLeverHub.position.set(0, 0.064, 0.022);
    const fLeverStick = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.0045, 0.068, 12), matBrass);
    fLeverStick.rotation.x = 0.35; fLeverStick.position.set(0, 0.092, 0.036);
    // Smooth high-arch gooseneck tube
    const fCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.095, 0),
      new THREE.Vector3(0, 0.255, 0),
      new THREE.Vector3(-0.045, 0.335, 0),
      new THREE.Vector3(-0.125, 0.332, 0),
      new THREE.Vector3(-0.158, 0.278, 0),
      new THREE.Vector3(-0.162, 0.232, 0)
    ]);
    const fSpout = new THREE.Mesh(new THREE.TubeGeometry(fCurve, 28, 0.0105, 14, false), matDarkMetal);
    const fNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.015, 0.042, 18), matDarkMetal);
    fNozzle.position.set(-0.162, 0.218, 0);
    const fNozzleTip = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.002, 8, 18), matBrass);
    fNozzleTip.rotation.x = Math.PI / 2; fNozzleTip.position.set(-0.162, 0.200, 0);
    faucetGrp.add(fEscutcheon, fBaseBody, fBrassRing, fLeverHub, fLeverStick, fSpout, fNozzle, fNozzleTip);

    // Curated Sink-Side Terrazzo Tray with Amber Dish-Soap Pump, Hand Wash & Wooden Dish Brush (Z = 5.62)
    const sinkTrayGrp = new THREE.Group();
    sinkTrayGrp.position.set(2.58, 0.902, 5.62);
    const sTray = new THREE.Mesh(createRoundedBox(0.115, 0.012, 0.22, 0.005, 5), new THREE.MeshStandardMaterial({ color: 0xc9c3b8, roughness: 0.72 }));
    sTray.position.y = 0.006;
    sinkTrayGrp.add(sTray);
    const soapPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.025, 0.002),
      new THREE.Vector2(0.027, 0.088),
      new THREE.Vector2(0.022, 0.106),
      new THREE.Vector2(0.011, 0.118),
      new THREE.Vector2(0.011, 0.128)
    ];
    const soapBottleGeo = new THREE.LatheGeometry(soapPts, 24);
    const matSoapLbl = new THREE.MeshStandardMaterial({ color: 0xe7e1d5, roughness: 0.68 });
    [
      { z: -0.052, color: 0x78350f, opacity: 0.88, scale: 1.0 }, // Amber glass dish soap
      { z:  0.012, color: 0x334155, opacity: 0.86, scale: 0.88 } // Frosted charcoal hand wash
    ].forEach((sb) => {
      const bg = new THREE.Group();
      bg.position.set(0, 0.012, sb.z);
      bg.scale.set(sb.scale, sb.scale, sb.scale);
      const body = new THREE.Mesh(soapBottleGeo, new THREE.MeshPhysicalMaterial({
        color: sb.color, roughness: 0.14, transparent: true, opacity: sb.opacity, clearcoat: 0.9, envMapIntensity: 0.55
      }));
      const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.0274, 0.0274, 0.044, 24, 1, true), matSoapLbl);
      lbl.position.y = 0.050;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.016, 16), matBrass);
      neck.position.y = 0.132;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.018, 12), matBrass);
      stem.position.y = 0.148;
      const spout = new THREE.Mesh(createRoundedBox(0.032, 0.007, 0.009, 0.003, 3), matBrass);
      spout.position.set(-0.012, 0.156, 0);
      bg.add(body, lbl, neck, stem, spout);
      sinkTrayGrp.add(bg);
    });
    // Natural round wooden dish brush resting on tray
    const brushHead = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.018, 18), new THREE.MeshStandardMaterial({ color: 0xd9cbb5, roughness: 0.92 }));
    brushHead.position.set(0, 0.021, 0.068);
    const brushCap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.014, 18), matOakSlat);
    brushCap.position.set(0, 0.036, 0.068);
    const brushHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.095, 14), matOakSlat);
    brushHandle.rotation.z = 0.25; brushHandle.position.set(0.012, 0.082, 0.068);
    sinkTrayGrp.add(brushHead, brushCap, brushHandle);

    kCounterGroup.add(sinkGrp, faucetGrp, sinkTrayGrp);

    // INTERACTIVE 3D MODERN FRIDGE (Outward-Swinging Door, Door Balconies, Full Bright Interior, Overhead LED, Clickable 3D Items!)
    const fridgeGroup = new THREE.Group();
    fridgeGroup.position.set(2.42, 0, 6.18);
    kCounterGroup.add(fridgeGroup);

    const matFridgeInt = new THREE.MeshStandardMaterial({ color: 0xcfd6de, roughness: 0.52, metalness: 0.02, envMapIntensity: 0.34 });
    const matFridgeTrim = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.72 });
    const matFridgeGasket = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.75, metalness: 0.05 });
    const matCrisperGlass = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd, roughness: 0.16, metalness: 0.05, transparent: true, opacity: 0.52, clearcoat: 0.8
    });
    const matShelfGlass = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.48, clearcoat: 0.9
    });

    // Lower freezer drawer + handle
    const fLower = new THREE.Mesh(createRoundedBox(0.68, 0.76, 0.68, 0.018, 2), matCabDark);
    fLower.position.set(0, 0.38, 0);
    const fLowerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.02, 0.46), matBrass);
    fLowerHandle.position.set(-0.35, 0.68, 0);

    // Upper outer shell
    const fBack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.12, 0.68), matCabDark);
    fBack.position.set(0.315, 1.32, 0);
    const fSideL = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.12, 0.05), matCabDark);
    fSideL.position.set(0.02, 1.32, -0.315);
    const fSideR = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.12, 0.05), matCabDark);
    fSideR.position.set(0.02, 1.32, 0.315);
    const fTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.68), matCabDark);
    fTop.position.set(0, 1.855, 0);

    // Full glossy cool-white interior cavity (back, left, right, top, bottom)
    const fIntBack = new THREE.Mesh(new THREE.BoxGeometry(0.014, 1.06, 0.58), matFridgeInt);
    fIntBack.position.set(0.283, 1.31, 0);
    const fIntLeft = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.06, 0.014), matFridgeInt);
    fIntLeft.position.set(0.0, 1.31, -0.285);
    const fIntRight = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.06, 0.014), matFridgeInt);
    fIntRight.position.set(0.0, 1.31, 0.285);
    const fIntTop = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.014, 0.58), matFridgeInt);
    fIntTop.position.set(0.0, 1.825, 0);
    const fIntFloor = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.016, 0.58), matFridgeInt);
    fIntFloor.position.set(0.0, 0.77, 0);

    // Rear Multi-Airflow cooling tower & vents
    const fAirTower = new THREE.Mesh(createRoundedBox(0.028, 0.92, 0.14, 0.006, 2), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.22 }));
    fAirTower.position.set(0.268, 1.32, 0);
    for (let v = 0; v < 4; v++) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.014, 0.08), matFridgeTrim);
      vent.position.set(0.252, 1.08 + v * 0.18, 0);
      fridgeGroup.add(vent);
    }

    // Overhead Cool LED Light Bar
    const fridgeLedStripMat = new THREE.MeshBasicMaterial({ color: 0xbcd9eb }); G.fridgeLedStripMat = fridgeLedStripMat;
    const fridgeLedStrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.016, 0.42), fridgeLedStripMat);
    fridgeLedStrip.position.set(-0.12, 1.812, 0);

    // Bottom Crisper / Chiller Drawer
    const crisperBox = new THREE.Mesh(createRoundedBox(0.46, 0.17, 0.52, 0.01, 2), matCrisperGlass);
    crisperBox.position.set(0.03, 0.865, 0);
    const crisperHandle = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.018, 0.26), matFridgeTrim);
    crisperHandle.position.set(-0.205, 0.92, 0);

    fridgeGroup.add(fLower, fLowerHandle, fBack, fSideL, fSideR, fTop, fIntBack, fIntLeft, fIntRight, fIntTop, fIntFloor, fAirTower, fridgeLedStrip, crisperBox, crisperHandle);

    // 3 Tempered Glass Shelves with Brushed Aluminum Front Edge Trim
    [0.985, 1.285, 1.575].forEach((sy) => {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.012, 0.56), matShelfGlass);
      sh.position.set(0.01, sy, 0);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.016, 0.562), matFridgeTrim);
      trim.position.set(-0.246, sy, 0);
      fridgeGroup.add(sh, trim);
    });

    // Interactive 3D Fridge Items Registry (Hover & Click directly inside the fridge!)
    const fridgePickables = []; G.fridgePickables = fridgePickables;
    const fridgeItemGroups = {}; G.fridgeItemGroups = fridgeItemGroups;
    const fridgeItemBaseY = {}; G.fridgeItemBaseY = fridgeItemBaseY;
    const fridgeHighlightRings = {}; G.fridgeHighlightRings = fridgeHighlightRings;

    function registerFridgeItem(key, grp, baseY, hitW, hitH, hitD, hitCenterY, ringRadius) {
      fridgeItemGroups[key] = grp;
      fridgeItemBaseY[key] = baseY;
      grp.traverse((ch) => {
        if (ch.isMesh) {
          ch.userData.fridgeItem = key;
          fridgePickables.push(ch);
        }
      });
      // Generous invisible hit-box so clicking 3D items feels super responsive
      const hitMesh = new THREE.Mesh(
        new THREE.BoxGeometry(hitW, hitH, hitD),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
      );
      hitMesh.position.set(0, hitCenterY, 0);
      hitMesh.userData.fridgeItem = key;
      grp.add(hitMesh);
      fridgePickables.push(hitMesh);


    }

    // Procedural Crisp Product Packaging Textures for 3D Fridge Hero Items
    function createMilkCartonTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#dcd9d0'; ctx.fillRect(0, 0, 256, 256);
      // Deep cobalt dairy wave band
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath(); ctx.moveTo(0, 86); ctx.quadraticCurveTo(64, 70, 128, 86);
      ctx.quadraticCurveTo(192, 102, 256, 86); ctx.lineTo(256, 178);
      ctx.quadraticCurveTo(192, 192, 128, 178); ctx.quadraticCurveTo(64, 164, 0, 178); ctx.closePath(); ctx.fill();
      // Sky blue secondary ribbon + gold foil hairline
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(0, 178, 256, 14);
      ctx.fillStyle = '#d4a95a'; ctx.fillRect(0, 82, 256, 4);
      // Minimalist Milk Drop Icon
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.moveTo(128, 24); ctx.bezierCurveTo(146, 48, 146, 66, 128, 66);
      ctx.bezierCurveTo(110, 66, 110, 48, 128, 24); ctx.fill();
      // Crisp Typography
      ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center';
      ctx.font = 'bold 26px sans-serif'; ctx.fillText('FRESH', 128, 126);
      ctx.font = 'bold 28px sans-serif'; ctx.fillText('MILK', 128, 156);
      ctx.fillStyle = '#2c2c2e'; ctx.font = 'bold 13px sans-serif'; ctx.fillText('UHT 100% · 1L', 128, 218);
      // Subtle barcode at bottom
      ctx.fillStyle = '#334155';
      for (let b = 0; b < 18; b++) ctx.fillRect(76 + b * 6, 228, (b % 3 === 0 ? 3 : 1.5), 14);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
    }

    function createWaterLabelTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 128;
      const ctx = c.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 256, 128);
      g.addColorStop(0, '#0284c7'); g.addColorStop(0.5, '#0ea5e9'); g.addColorStop(1, '#0369a1');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(0, 0, 256, 12); ctx.fillRect(0, 116, 256, 12);
      // Minimalist alpine peaks
      ctx.fillStyle = 'rgba(224,242,254,0.88)';
      ctx.beginPath(); ctx.moveTo(82, 54); ctx.lineTo(112, 22); ctx.lineTo(132, 42); ctx.lineTo(150, 26); ctx.lineTo(176, 54); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f0f9ff'; ctx.textAlign = 'center';
      ctx.font = 'bold 24px sans-serif'; ctx.fillText('AQUA PURE', 128, 84);
      ctx.font = '600 12px sans-serif'; ctx.fillStyle = '#bae6fd'; ctx.fillText('MINERAL · 4°C', 128, 104);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
    }

    function createEggShellTex() {
      const c = document.createElement('canvas'); c.width = 128; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#d9b99b'; ctx.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 160; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(138,94,60,0.22)' : 'rgba(255,245,235,0.18)';
        ctx.beginPath();
        ctx.arc((i * 37) % 128, (i * 53) % 128, 0.8 + (i % 3) * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
    }

    function createBakeryBandTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 96;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#e7dfd3'; ctx.fillRect(0, 0, 256, 96);
      ctx.fillStyle = '#92400e'; ctx.fillRect(0, 0, 256, 8); ctx.fillRect(0, 88, 256, 8);
      ctx.fillStyle = '#451a03'; ctx.textAlign = 'center';
      ctx.font = 'bold 20px sans-serif'; ctx.fillText('KOS BAKERY', 128, 46);
      ctx.font = '600 11px sans-serif'; ctx.fillStyle = '#78350f'; ctx.fillText('CHILLED SANDO · FRESH', 128, 68);
      const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
    }

    // 1. TOP SHELF LEFT: Susu UHT (2 Sculpted Gable-Top Fresh Milk Cartons with Packaging Art)
    const fridgeMilkGroup = new THREE.Group(); G.fridgeMilkGroup = fridgeMilkGroup;
    const fridgeMilkMeshes = []; G.fridgeMilkMeshes = fridgeMilkMeshes;
    const matMilkPaper = new THREE.MeshStandardMaterial({ color: 0xdad7ce, roughness: 0.62, envMapIntensity: 0.32 });
    const matMilkLabel = new THREE.MeshStandardMaterial({ map: createMilkCartonTex(), roughness: 0.52, envMapIntensity: 0.35 });
    const matMilkCap = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, envMapIntensity: 0.45 });
    const milkSideMats = [matMilkLabel, matMilkLabel, matMilkPaper, matMilkPaper, matMilkLabel, matMilkLabel];

    function buildHeroMilkCarton() {
      const mg = new THREE.Group();
      // Main carton body
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.148, 0.078), milkSideMats);
      body.position.y = 0.074;
      // Folded triangular gable roof (extruded prism)
      const gableShape = new THREE.Shape();
      gableShape.moveTo(-0.039, 0); gableShape.lineTo(0.039, 0); gableShape.lineTo(0, 0.036); gableShape.closePath();
      const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.078, bevelEnabled: false });
      gableGeo.translate(0, 0, -0.039);
      const gable = new THREE.Mesh(gableGeo, matMilkPaper);
      gable.position.y = 0.148;
      // Flat crimped top seal ridge
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.016, 0.080), matMilkPaper);
      ridge.position.y = 0.190;
      // Angled screw cap on front gable slope
      const capCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.015, 0.009, 24), matMilkPaper);
      capCollar.position.set(-0.020, 0.168, 0);
      capCollar.rotation.z = 0.72;
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.013, 24), matMilkCap);
      capTop.position.set(-0.024, 0.174, 0);
      capTop.rotation.z = 0.72;
      mg.add(body, gable, ridge, capCollar, capTop);
      return mg;
    }
    [-0.052, 0.052].forEach((mz) => {
      const mg = buildHeroMilkCarton();
      mg.position.set(0, 0, mz);
      fridgeMilkGroup.add(mg);
      fridgeMilkMeshes.push(mg);
    });
    fridgeMilkGroup.position.set(-0.02, 1.582, -0.14);
    fridgeGroup.add(fridgeMilkGroup);
    registerFridgeItem('susu', fridgeMilkGroup, 1.582, 0.18, 0.24, 0.22, 0.11, 0.125);

    // 2. TOP SHELF RIGHT: Air Dingin (2 Sculpted LatheGeometry Contoured Mineral Water Bottles)
    const fridgeWaterGroup = new THREE.Group(); G.fridgeWaterGroup = fridgeWaterGroup;
    const fridgeWaterMeshes = []; G.fridgeWaterMeshes = fridgeWaterMeshes;
    const bottlePts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.029, 0.002),
      new THREE.Vector2(0.032, 0.012),
      new THREE.Vector2(0.032, 0.058),
      new THREE.Vector2(0.0285, 0.078),
      new THREE.Vector2(0.0315, 0.102),
      new THREE.Vector2(0.032, 0.132),
      new THREE.Vector2(0.024, 0.162),
      new THREE.Vector2(0.014, 0.182),
      new THREE.Vector2(0.015, 0.194),
      new THREE.Vector2(0.013, 0.198)
    ];
    const bottleGeo = new THREE.LatheGeometry(bottlePts, 36);
    const matWaterBottle = new THREE.MeshPhysicalMaterial({
      color: 0xcbe8f6, roughness: 0.08, metalness: 0.04, transparent: true, opacity: 0.58, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 0.65
    });
    const matWaterFill = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.14, transparent: true, opacity: 0.44 });
    const matWaterLbl = new THREE.MeshStandardMaterial({ map: createWaterLabelTex(), roughness: 0.32, envMapIntensity: 0.45 });
    const matWaterCap = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28, envMapIntensity: 0.45 });

    function buildHeroWaterBottle() {
      const bg = new THREE.Group();
      const shell = new THREE.Mesh(bottleGeo, matWaterBottle);
      const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.132, 28), matWaterFill);
      fill.position.y = 0.072;
      const lbl = new THREE.Mesh(new THREE.CylinderGeometry(0.0318, 0.0308, 0.052, 36, 1, true), matWaterLbl);
      lbl.position.y = 0.098;
      // Subtle embossed grip rings
      [0.035, 0.050].forEach((ry) => {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.0316, 0.0018, 10, 32), matWaterBottle);
        rib.rotation.x = Math.PI / 2; rib.position.y = ry;
        bg.add(rib);
      });
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.006, 28), matWaterCap);
      collar.position.y = 0.193;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.020, 28), matWaterCap);
      cap.position.y = 0.207;
      bg.add(shell, fill, lbl, collar, cap);
      return bg;
    }
    [-0.046, 0.046].forEach((wz) => {
      const bg = buildHeroWaterBottle();
      bg.position.set(0, 0, wz);
      fridgeWaterGroup.add(bg);
      fridgeWaterMeshes.push(bg);
    });
    fridgeWaterGroup.position.set(-0.02, 1.582, 0.135);
    fridgeGroup.add(fridgeWaterGroup);
    registerFridgeItem('water', fridgeWaterGroup, 1.582, 0.16, 0.24, 0.20, 0.11, 0.115);

    // Procedural organic recycled kraft-pulp texture for artisan egg carton & bento packaging
    function createPulpCartonTex(baseHex = '#c5b095', grainAlpha = 0.09) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = baseHex; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1400; i++) {
        const x = (i * 73) % 256;
        const y = ((i * 137) + Math.floor(i / 4) * 19) % 256;
        const dark = (i % 3 === 0);
        g.fillStyle = dark ? `rgba(82,64,46,${grainAlpha})` : `rgba(246,238,224,${grainAlpha * 0.9})`;
        g.fillRect(x, y, 1 + (i % 3), 1 + ((i + 1) % 2));
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    // 3. MIDDLE SHELF: Telur Ayam (True Molded Pulp Carton with 6 Deep Concave Pockets + Ovoid Eggs)
    const fridgeEggGroup = new THREE.Group(); G.fridgeEggGroup = fridgeEggGroup;
    const fridgeEggMeshes = []; G.fridgeEggMeshes = fridgeEggMeshes;
    const pulpTexOuter = createPulpCartonTex('#cbb69b', 0.11);
    const pulpTexInner = createPulpCartonTex('#9d866b', 0.14);
    const matEggTray = new THREE.MeshStandardMaterial({
      map: pulpTexOuter,
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.24
    });
    // Naturally deeper AO-shaded pulp material for the recessed concave egg pockets
    const matEggWellInner = new THREE.MeshStandardMaterial({
      map: pulpTexInner,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.14,
      side: THREE.DoubleSide
    });

    // Helper: 2D rounded rectangle Path/Shape for true boolean-hole ExtrudeGeometry
    function makeRoundedRectShape(w, h, r, asPath = false) {
      const s = asPath ? new THREE.Path() : new THREE.Shape();
      const hw = w / 2, hh = h / 2;
      s.moveTo(-hw + r, -hh);
      s.lineTo(hw - r, -hh);
      s.quadraticCurveTo(hw, -hh, hw, -hh + r);
      s.lineTo(hw, hh - r);
      s.quadraticCurveTo(hw, hh, hw - r, hh);
      s.lineTo(-hw + r, hh);
      s.quadraticCurveTo(-hw, hh, -hw, hh - r);
      s.lineTo(-hw, -hh + r);
      s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
      return s;
    }

    // A. Perforated Top Pulp Deck with 6 TRUE circular cutout holes (Shape + Path.absarc + Beveled ExtrudeGeometry)
    const eggDeckShape = makeRoundedRectShape(0.200, 0.280, 0.016, false);
    const eggHolePositions = [];
    for (let e = 0; e < 6; e++) {
      const ex = -0.046 + (e % 2) * 0.092;
      const ez = -0.082 + Math.floor(e / 2) * 0.082;
      eggHolePositions.push([ex, ez]);
      const hole = new THREE.Path();
      hole.absarc(ex, -ez, 0.0265, 0, Math.PI * 2, true);
      eggDeckShape.holes.push(hole);
    }
    const eggDeckGeo = new THREE.ExtrudeGeometry(eggDeckShape, {
      depth: 0.0042,
      bevelEnabled: true,
      bevelThickness: 0.0030,
      bevelSize: 0.0028,
      bevelSegments: 4,
      curveSegments: 28
    });
    const eggDeckMesh = new THREE.Mesh(eggDeckGeo, matEggTray);
    eggDeckMesh.rotation.x = -Math.PI / 2;
    eggDeckMesh.position.y = 0.0285;
    fridgeEggGroup.add(eggDeckMesh);

    // B. Hollow Perimeter Pulp Skirt / Lip (open center so the 6 concave egg wells drop cleanly through!)
    const eggSkirtShape = makeRoundedRectShape(0.194, 0.274, 0.014, false);
    const eggSkirtInner = makeRoundedRectShape(0.172, 0.252, 0.010, true);
    eggSkirtShape.holes.push(eggSkirtInner);
    const eggSkirtGeo = new THREE.ExtrudeGeometry(eggSkirtShape, {
      depth: 0.020,
      bevelEnabled: true,
      bevelThickness: 0.0022,
      bevelSize: 0.0022,
      bevelSegments: 3,
      curveSegments: 20
    });
    const eggSkirtMesh = new THREE.Mesh(eggSkirtGeo, matEggTray);
    eggSkirtMesh.rotation.x = -Math.PI / 2;
    eggSkirtMesh.position.y = 0.007;
    fridgeEggGroup.add(eggSkirtMesh);

    // C. 6 Deep Concave Egg Cup Pockets (Outer Molded Shell + Shaded Inner Concave Cradle via LatheGeometry)
    const eggWellOuterPts = [
      new THREE.Vector2(0.0005, 0.0015),
      new THREE.Vector2(0.0125, 0.0015),
      new THREE.Vector2(0.0175, 0.0055),
      new THREE.Vector2(0.0225, 0.0155),
      new THREE.Vector2(0.0258, 0.0260),
      new THREE.Vector2(0.0272, 0.0305)
    ];
    const eggWellOuterGeo = new THREE.LatheGeometry(eggWellOuterPts, 28);
    const eggWellInnerPts = [
      new THREE.Vector2(0.0005, 0.0048),
      new THREE.Vector2(0.0110, 0.0052),
      new THREE.Vector2(0.0160, 0.0090),
      new THREE.Vector2(0.0206, 0.0175),
      new THREE.Vector2(0.0234, 0.0268),
      new THREE.Vector2(0.0244, 0.0312)
    ];
    const eggWellInnerGeo = new THREE.LatheGeometry(eggWellInnerPts, 28);
    eggHolePositions.forEach(([ex, ez]) => {
      const wellOut = new THREE.Mesh(eggWellOuterGeo, matEggTray);
      wellOut.position.set(ex, 0, ez);
      const wellIn = new THREE.Mesh(eggWellInnerGeo, matEggWellInner);
      wellIn.position.set(ex, 0, ez);
      fridgeEggGroup.add(wellOut, wellIn);
    });

    // D. Sculpted Flared Molded-Pulp Center Divider Posts (LatheGeometry with smooth bell skirt)
    const eggPostPts = [
      new THREE.Vector2(0.0185, 0.031),
      new THREE.Vector2(0.0145, 0.035),
      new THREE.Vector2(0.0115, 0.044),
      new THREE.Vector2(0.0085, 0.056),
      new THREE.Vector2(0.0060, 0.064),
      new THREE.Vector2(0.0038, 0.0665),
      new THREE.Vector2(0.0005, 0.0655)
    ];
    const eggPostGeo = new THREE.LatheGeometry(eggPostPts, 22);
    [-0.041, 0.041].forEach((pz) => {
      const peak = new THREE.Mesh(eggPostGeo, matEggTray);
      peak.position.set(0, 0, pz);
      fridgeEggGroup.add(peak);
    });

    // E. High-Resolution Ovoid Eggs Nestled Deep Inside Each Concave Pulp Pocket
    const eggPts = [];
    for (let i = 0; i <= 20; i++) {
      const t = (i / 20) * Math.PI;
      const y = (1 - Math.cos(t)) * 0.029;
      const r = Math.sin(t) * (0.0215 - 0.0032 * Math.cos(t));
      eggPts.push(new THREE.Vector2(Math.max(0.0005, r), y));
    }
    const ovoidEggGeo = new THREE.LatheGeometry(eggPts, 28);
    const matEggShell = new THREE.MeshPhysicalMaterial({
      map: createEggShellTex(),
      roughness: 0.52,
      metalness: 0.0,
      clearcoat: 0.14,
      clearcoatRoughness: 0.55,
      envMapIntensity: 0.34
    });
    eggHolePositions.forEach(([ex, ez]) => {
      const egg = new THREE.Mesh(ovoidEggGeo, matEggShell);
      egg.position.set(ex, 0.0075, ez);
      fridgeEggGroup.add(egg);
      fridgeEggMeshes.push(egg);
    });
    fridgeEggGroup.position.set(-0.01, 1.292, -0.05);
    fridgeGroup.add(fridgeEggGroup);
    registerFridgeItem('telur', fridgeEggGroup, 1.292, 0.24, 0.14, 0.30, 0.06, 0.155);

    // Cozy butter dish prop on middle shelf right (non-interactive set dressing)
    const butterDish = new THREE.Mesh(createRoundedBox(0.11, 0.046, 0.13, 0.008, 4), new THREE.MeshStandardMaterial({ color: 0xdec87a, roughness: 0.5 }));
    butterDish.position.set(0.02, 1.316, 0.18);
    fridgeGroup.add(butterDish);

    // 4. BOTTOM SHELF: Camilan Dingin (Japanese Strawberry Sando Bento Box + Caramel Purin Cup)
    const fridgeSnackGroup = new THREE.Group(); G.fridgeSnackGroup = fridgeSnackGroup;
    const matKraftBox = new THREE.MeshStandardMaterial({
      map: createPulpCartonTex('#bd9666', 0.09),
      roughness: 0.80,
      envMapIntensity: 0.24
    });
    const matBakeryBand = new THREE.MeshStandardMaterial({ map: createBakeryBandTex(), roughness: 0.52, envMapIntensity: 0.32 });
    const matBreadCrust = new THREE.MeshStandardMaterial({ color: 0xc28547, roughness: 0.78 });
    const matWhipCream = new THREE.MeshStandardMaterial({ color: 0xdedbd2, roughness: 0.62, envMapIntensity: 0.3 });
    const matStrawberry = new THREE.MeshPhysicalMaterial({ color: 0xdc2626, roughness: 0.24, clearcoat: 0.75, clearcoatRoughness: 0.18, envMapIntensity: 0.5 });

    // Bento box base + clear showcase lid + bakery belly band (buttery smooth bevels)
    const bentoBase = new THREE.Mesh(createRoundedBox(0.165, 0.048, 0.185, 0.008, 6), matKraftBox);
    bentoBase.position.set(-0.01, 0.024, -0.075);
    const bentoLid = new THREE.Mesh(createRoundedBox(0.170, 0.036, 0.190, 0.008, 6), matShelfGlass);
    bentoLid.position.set(-0.01, 0.064, -0.075);
    const bentoBand = new THREE.Mesh(new THREE.BoxGeometry(0.173, 0.084, 0.062), matBakeryBand);
    bentoBand.position.set(-0.01, 0.043, -0.075);
    fridgeSnackGroup.add(bentoBase, bentoLid, bentoBand);

    // 2 Layered Strawberry Sando inside the clear bento lid
    [-0.044, 0.044].forEach((sz) => {
      const sando = new THREE.Group();
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.056), matBreadCrust);
      b1.position.y = 0.007;
      const cr = new THREE.Mesh(new THREE.BoxGeometry(0.106, 0.022, 0.054), matWhipCream);
      cr.position.y = 0.025;
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.014, 0.056), matBreadCrust);
      b2.position.y = 0.043;
      const berry = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 14), matStrawberry);
      berry.scale.set(1.1, 0.9, 1.0);
      berry.position.set(-0.046, 0.025, 0);
      sando.add(b1, cr, b2, berry);
      sando.position.set(-0.01, 0.028, -0.075 + sz);
      fridgeSnackGroup.add(sando);
    });

    // Japanese Caramel Purin (Pudding) Cup with Whipped Cream Swirl & Berry
    const purinGrp = new THREE.Group();
    const purinCup = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.034, 0.068, 28), matWaterBottle);
    purinCup.position.y = 0.034;
    const purinBody = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.031, 0.056, 28), new THREE.MeshStandardMaterial({ color: 0xe6c873, roughness: 0.30 }));
    purinBody.position.y = 0.032;
    const purinCaramel = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.041, 0.014, 28), new THREE.MeshPhysicalMaterial({ color: 0x7c2d12, roughness: 0.14, clearcoat: 0.9, clearcoatRoughness: 0.12, envMapIntensity: 0.6 }));
    purinCaramel.position.y = 0.064;
    const purinCream = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0075, 14, 24), matWhipCream);
    purinCream.rotation.x = Math.PI / 2;
    purinCream.position.y = 0.075;
    const purinBerry = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 14, 12), matStrawberry);
    purinBerry.position.y = 0.084;
    purinGrp.add(purinCup, purinBody, purinCaramel, purinCream, purinBerry);
    purinGrp.position.set(-0.01, 0, 0.11);
    fridgeSnackGroup.add(purinGrp);

    fridgeSnackGroup.position.set(0, 0.992, 0);
    fridgeGroup.add(fridgeSnackGroup);
    registerFridgeItem('snack', fridgeSnackGroup, 0.992, 0.24, 0.16, 0.36, 0.07, 0.17);

    // Interior Cool LED PointLight
    const fridgeLed = new THREE.PointLight(0xbae6fd, 0.0, 2.8, 1.5); G.fridgeLed = fridgeLed;
    fridgeLed.position.set(-0.08, 1.72, 0);
    fridgeGroup.add(fridgeLed);

    // FIXED OUTWARD-SWINGING FRIDGE DOOR (Hinge on +Z front-right edge, opens OUTWARD toward -X!)
    const fridgeDoorPivot = new THREE.Group(); G.fridgeDoorPivot = fridgeDoorPivot;
    fridgeDoorPivot.position.set(-0.33, 1.32, 0.335);

    const fDoorMesh = new THREE.Mesh(createRoundedBox(0.046, 1.09, 0.67, 0.012, 2), matCabDark);
    fDoorMesh.position.set(0, 0, -0.335);
    fDoorMesh.userData.action = 'openFridge';
    interactiveObjects.push(fDoorMesh);

    // Inner white door liner + rubber magnetic gasket
    const fDoorInner = new THREE.Mesh(new THREE.BoxGeometry(0.012, 1.02, 0.60), matFridgeInt);
    fDoorInner.position.set(0.025, 0, -0.335);
    const fDoorGasket = new THREE.Mesh(new THREE.BoxGeometry(0.010, 1.05, 0.63), matFridgeGasket);
    fDoorGasket.position.set(0.021, 0, -0.335);

    // Built-in Door Balconies (2 Clear Acrylic Racks on inside of door + condiment jars!)
    [-0.22, 0.14].forEach((ry) => {
      const rackBase = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.010, 0.52), matShelfGlass);
      rackBase.position.set(0.068, ry, -0.335);
      const rackGuard = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.055, 0.52), matShelfGlass);
      rackGuard.position.set(0.108, ry + 0.028, -0.335);
      const rackTrim = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.010, 0.522), matFridgeTrim);
      rackTrim.position.set(0.108, ry + 0.056, -0.335);
      fridgeDoorPivot.add(rackBase, rackGuard, rackTrim);
    });
    // Door condiment props (Saus Sambal, Kecap, Soda Can)
    const dSaus = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 }));
    dSaus.position.set(0.068, -0.145, -0.19);
    const dKecap = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.025, 0.15, 12), new THREE.MeshStandardMaterial({ color: 0x29150c, roughness: 0.25 }));
    dKecap.position.set(0.068, -0.14, -0.28);
    const dSoda = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.095, 14), new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.25, metalness: 0.55 }));
    dSoda.position.set(0.068, 0.192, -0.22);
    const dJam = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.075, 12), new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.28 }));
    dJam.position.set(0.068, 0.182, -0.44);

    // Outer brass handle + digital temp display
    const fridgeHandle = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.68, 0.018), matBrass);
    fridgeHandle.position.set(-0.032, -0.06, -0.61);
    const fridgeDispMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 }); G.fridgeDispMat = fridgeDispMat;
    const fridgeDisp = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.13), fridgeDispMat);
    fridgeDisp.rotation.y = -Math.PI / 2;
    fridgeDisp.position.set(-0.026, 0.15, -0.335);

    fridgeDoorPivot.add(fDoorMesh, fDoorInner, fDoorGasket, dSaus, dKecap, dSoda, dJam, fridgeHandle, fridgeDisp);
    fridgeGroup.add(fridgeDoorPivot);

    setShadow(kCounterGroup, true, true);

    // -------------------------------------------------------------------------
    // B. SPECIALTY JAPANDI COFFEE BAR (La Marzocco / Fellow Style, ZERO Clear Glass!) (-X WALL)
    // -------------------------------------------------------------------------
    const coffeeBarGroup = new THREE.Group(); G.coffeeBarGroup = coffeeBarGroup;
    kitchenGroup.add(coffeeBarGroup);

    // Fluted Oak Cafe Counter Base + Shadow Reveal + Mounted Brass Foot-Rail (Z: 3.16 -> 5.60)
    const barCore = new THREE.Mesh(createRoundedBox(0.62, 0.87, 2.42, 0.01, 4), matWalnut);
    barCore.position.set(-2.46, 0.435, 4.38);
    const barReveal = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.012, 2.44), matDarkMetal);
    barReveal.position.set(-2.44, 0.874, 4.38);
    coffeeBarGroup.add(barCore, barReveal);

    for (let i = 0; i < 34; i++) {
      const fSlat = new THREE.Mesh(createRoundedBox(0.018, 0.83, 0.044, 0.003, 3), matOakSlat);
      fSlat.position.set(-2.145, 0.435, 3.22 + i * 0.070);
      coffeeBarGroup.add(fSlat);
    }
    // Brass cafe foot-rail with 3 real cylindrical mounting brackets
    const barFootRail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.38, 18), matBrass);
    barFootRail.rotation.x = Math.PI / 2;
    barFootRail.position.set(-2.055, 0.14, 4.38);
    coffeeBarGroup.add(barFootRail);
    [3.38, 4.38, 5.38].forEach((bz) => {
      const brk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.095, 12), matBrass);
      brk.rotation.z = Math.PI / 2;
      brk.position.set(-2.10, 0.14, bz);
      const flg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.008, 14), matBrass);
      flg.rotation.z = Math.PI / 2;
      flg.position.set(-2.142, 0.14, bz);
      coffeeBarGroup.add(brk, flg);
    });

    // Smooth Chamfered Solid Walnut Countertop (6-seg bevel, top = 0.923m)
    const barTop = new THREE.Mesh(createRoundedBox(0.72, 0.046, 2.50, 0.014, 6), matWalnut);
    barTop.position.set(-2.42, 0.90, 4.38);
    coffeeBarGroup.add(barTop);

    // Shared Opaque Matte Stoneware Ceramic Materials (NO clear transparent glass anywhere on Coffee Bar!)
    const matBarCerCream = new THREE.MeshPhysicalMaterial({ color: 0xdad3c6, roughness: 0.40, clearcoat: 0.25, clearcoatRoughness: 0.40, envMapIntensity: 0.36 }); G.matBarCerCream = matBarCerCream;
    const matBarCerSage = new THREE.MeshPhysicalMaterial({ color: 0x8ea08d, roughness: 0.42, clearcoat: 0.24, clearcoatRoughness: 0.42, envMapIntensity: 0.34 }); G.matBarCerSage = matBarCerSage;
    const matBarCerClay = new THREE.MeshPhysicalMaterial({ color: 0xbc8162, roughness: 0.44, clearcoat: 0.22, clearcoatRoughness: 0.44, envMapIntensity: 0.34 }); G.matBarCerClay = matBarCerClay;
    const matBarCerCharcoal = new THREE.MeshPhysicalMaterial({ color: 0x262930, roughness: 0.38, clearcoat: 0.28, clearcoatRoughness: 0.38, envMapIntensity: 0.38 }); G.matBarCerCharcoal = matBarCerCharcoal;
    const matBarEspressoBrew = new THREE.MeshPhysicalMaterial({ color: 0x3b1f10, roughness: 0.16, clearcoat: 0.85 });

    // Reusable Sculpted Hollow Stoneware Espresso Cup (LatheGeometry + Handle + Saucer)
    const demiCupPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.020, 0.000),
      new THREE.Vector2(0.028, 0.016),
      new THREE.Vector2(0.031, 0.052),
      new THREE.Vector2(0.029, 0.055),
      new THREE.Vector2(0.026, 0.054),
      new THREE.Vector2(0.023, 0.016),
      new THREE.Vector2(0.001, 0.014)
    ];
    const demiCupGeo = new THREE.LatheGeometry(demiCupPts, 24);
    const demiHandleGeo = new THREE.TorusGeometry(0.013, 0.0032, 10, 18, Math.PI * 1.15);
    const saucerPts = [
      new THREE.Vector2(0.001, 0.000),
      new THREE.Vector2(0.032, 0.000),
      new THREE.Vector2(0.048, 0.009),
      new THREE.Vector2(0.046, 0.011),
      new THREE.Vector2(0.028, 0.004),
      new THREE.Vector2(0.001, 0.004)
    ];
    const demiSaucerGeo = new THREE.LatheGeometry(saucerPts, 24);

    function buildOpaqueCeramicCup(matCer, withSaucer = false, withCrema = false, sc = 1.0) {
      const g = new THREE.Group();
      g.scale.set(sc, sc, sc);
      const yOff = withSaucer ? 0.004 : 0;
      if (withSaucer) {
        const s = new THREE.Mesh(demiSaucerGeo, matCer);
        g.add(s);
      }
      const c = new THREE.Mesh(demiCupGeo, matCer);
      c.position.y = yOff;
      const h = new THREE.Mesh(demiHandleGeo, matCer);
      h.position.set(0.028, yOff + 0.031, 0);
      h.rotation.z = -Math.PI * 0.56;
      g.add(c, h);
      if (withCrema) {
        const crema = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.024, 0.004, 18), matBarEspressoBrew);
        crema.position.y = yOff + 0.045;
        g.add(crema);
      }
      return g;
    }

    // Procedural 9-BAR Pressure Gauge Face Texture
    function createPressureGaugeTex() {
      const c = document.createElement('canvas'); c.width = 128; c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#ece6da'; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#1e2229'; g.lineWidth = 5; g.beginPath(); g.arc(64, 64, 58, 0, Math.PI * 2); g.stroke();
      // Green 9-bar extraction zone
      g.strokeStyle = '#15803d'; g.lineWidth = 7;
      g.beginPath(); g.arc(64, 64, 44, -Math.PI * 0.72, -Math.PI * 0.25); g.stroke();
      // Tick marks
      g.strokeStyle = '#334155'; g.lineWidth = 2;
      for (let t = 0; t <= 10; t++) {
        const a = Math.PI * 0.75 + (t / 10) * Math.PI * 1.5;
        g.beginPath();
        g.moveTo(64 + Math.cos(a) * 38, 64 + Math.sin(a) * 38);
        g.lineTo(64 + Math.cos(a) * 50, 64 + Math.sin(a) * 50);
        g.stroke();
      }
      // Red needle pointing to 9 BAR
      g.strokeStyle = '#dc2626'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(-Math.PI * 0.45) * 42, 64 + Math.sin(-Math.PI * 0.45) * 42); g.stroke();
      g.fillStyle = '#1e2229'; g.beginPath(); g.arc(64, 64, 6, 0, Math.PI * 2); g.fill();
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
}
