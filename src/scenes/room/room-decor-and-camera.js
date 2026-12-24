// ============================================================================
// Module: src/scenes/room/room-decor-and-camera.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import THREE from '../../engine/three-globals.js';
import { createRoundedBox } from '../../engine/geometry-helpers.js';
import { buildRoomEnvMap } from '../../engine/env-map.js';

export function initRoomDecorAndCamera(G) {
  // Register hoisted shared functions on G
  G.getCachedEnvMap = getCachedEnvMap;
  G.invalidateEnvMaps = invalidateEnvMaps;
  G.sampleLighting24h = sampleLighting24h;
  G.applyLightingAtHour = applyLightingAtHour;
  G.applyLightingMode = applyLightingMode;
  G.updateContinuousLighting = updateContinuousLighting;
  G.updateLampIntensities = updateLampIntensities;
  G.setCameraPreset = setCameraPreset;
  G.showToast = showToast;
  G.toggleLamps = toggleLamps;
  G.toggleWardrobe = toggleWardrobe;
  G.toggleKitchenDoor = toggleKitchenDoor;
  G.toggleStove = toggleStove;
  G.brewCafeCoffee = brewCafeCoffee;
  G.toggleCurtain = toggleCurtain;

    const wardrobeGroup = new THREE.Group();
    wardrobeGroup.position.set(2.42, 0, 1.32);
    wardrobeGroup.rotation.y = -Math.PI / 2;
    G.roomGroup.add(wardrobeGroup);

    const W_W = 1.62, W_H = 2.48, W_D = 0.64;

    // Carcass (Left, Right, Top, Bottom, Back, Center Divider)
    const wBack = new THREE.Mesh(new THREE.BoxGeometry(W_W, W_H, 0.028), G.matWalnut);
    wBack.position.set(0, W_H / 2, -W_D / 2 + 0.014);
    const wLeft = new THREE.Mesh(new THREE.BoxGeometry(0.034, W_H, W_D), G.matWalnut);
    wLeft.position.set(-W_W / 2 + 0.017, W_H / 2, 0);
    const wRight = new THREE.Mesh(new THREE.BoxGeometry(0.034, W_H, W_D), G.matWalnut);
    wRight.position.set(W_W / 2 - 0.017, W_H / 2, 0);
    const wTop = new THREE.Mesh(new THREE.BoxGeometry(W_W, 0.038, W_D), G.matWalnut);
    wTop.position.set(0, W_H - 0.019, 0);
    const wBot = new THREE.Mesh(new THREE.BoxGeometry(W_W, 0.09, W_D), G.matWalnut);
    wBot.position.set(0, 0.045, 0);
    const wMid = new THREE.Mesh(new THREE.BoxGeometry(0.026, W_H - 0.12, W_D - 0.06), G.matWalnut);
    wMid.position.set(0, W_H / 2, -0.02);
    wardrobeGroup.add(wBack, wLeft, wRight, wTop, wBot, wMid);

    // Interior Shelves (Right compartment) + Folded Clothes Stacks
    [0.52, 0.96, 1.4, 1.88].forEach((sy, idx) => {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(W_W / 2 - 0.05, 0.022, W_D - 0.08), G.matOakSlat);
      sh.position.set(W_W / 4 - 0.01, sy, -0.02);
      wardrobeGroup.add(sh);

      if (idx < 3) {
        // Folded knitwear stacks
        const stackColors = [0xd6cfc4, 0x4b5563, 0x9c6244, 0x6b7a68];
        for (let k = 0; k < 3; k++) {
          const cloth = new THREE.Mesh(
            createRoundedBox(0.32, 0.052, 0.34, 0.018, 3),
            new THREE.MeshStandardMaterial({ color: stackColors[(idx + k) % stackColors.length], roughness: 0.92 })
          );
          cloth.position.set(W_W / 4 - 0.14 + (k % 2) * 0.01, sy + 0.038 + k * 0.054, -0.02);
          wardrobeGroup.add(cloth);
        }
      } else {
        // Woven storage boxes on top shelf
        const box1 = new THREE.Mesh(createRoundedBox(0.32, 0.22, 0.36, 0.015, 2), G.matCeramicCream);
        box1.position.set(W_W / 4 - 0.16, sy + 0.125, -0.02);
        const box2 = new THREE.Mesh(createRoundedBox(0.28, 0.22, 0.36, 0.015, 2), G.matCeramicCream);
        box2.position.set(W_W / 4 + 0.17, sy + 0.125, -0.02);
        wardrobeGroup.add(box1, box2);
      }
    });

    // Hanging Rail (Left compartment) + Realistic Hanging Shirts/Jackets
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, W_W / 2 - 0.06, 14), G.matBrass);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(-W_W / 4 + 0.01, 2.02, -0.02);
    wardrobeGroup.add(rail);

    const hangerColors = [0x262930, 0x5c4a3d, 0xdcd6cb, 0x3b4d3e, 0x8c563c, 0x334155, 0xc7bfb2];
    hangerColors.forEach((col, i) => {
      const gx = -W_W / 2 + 0.13 + i * 0.095;
      const coat = new THREE.Mesh(
        createRoundedBox(0.052, 0.86 + (i % 3) * 0.08, 0.42, 0.022, 3),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.88 })
      );
      coat.position.set(gx, 1.52, -0.02);
      coat.rotation.z = (i % 2 === 0 ? 0.02 : -0.02);
      wardrobeGroup.add(coat);
    });

    // Interior Warm LED Strip inside Wardrobe
    const wardrobeLed = new THREE.PointLight(0xffcf87, 0.0, 2.2, 2); G.wardrobeLed = wardrobeLed;
    wardrobeLed.position.set(0, 2.34, 0.05);
    wardrobeGroup.add(wardrobeLed);

    // Animated Hinged Wardrobe Doors (Left: Shaker Wood, Right: Tinted Glass in Brass/Wood Frame)
    const doorLeftPivot = new THREE.Group(); G.doorLeftPivot = doorLeftPivot;
    doorLeftPivot.position.set(-W_W / 2 + 0.02, W_H / 2, W_D / 2);
    const doorLPanel = new THREE.Mesh(createRoundedBox(W_W / 2 - 0.026, W_H - 0.09, 0.026, 0.008, 2), G.matWalnut);
    doorLPanel.position.set((W_W / 2 - 0.026) / 2, 0.02, 0);
    doorLPanel.userData.action = 'toggleWardrobe';
    G.interactiveObjects.push(doorLPanel);
    // Decorative vertical flutes on left door
    for (let f = 0; f < 10; f++) {
      const flute = new THREE.Mesh(new THREE.BoxGeometry(0.032, W_H - 0.24, 0.012), G.matOakSlat);
      flute.position.set(0.08 + f * 0.068, 0.02, 0.015);
      doorLeftPivot.add(flute);
    }
    const handleL = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 12), G.matBrass);
    handleL.position.set(W_W / 2 - 0.07, -0.1, 0.032);
    doorLeftPivot.add(doorLPanel, handleL);
    wardrobeGroup.add(doorLeftPivot);

    const doorRightPivot = new THREE.Group(); G.doorRightPivot = doorRightPivot;
    doorRightPivot.position.set(W_W / 2 - 0.02, W_H / 2, W_D / 2);
    const dW = W_W / 2 - 0.026; G.dW = dW;
    const dH = W_H - 0.09;
    // Aluminum/Dark wood glass door frame
    const topStile = new THREE.Mesh(new THREE.BoxGeometry(dW, 0.045, 0.026), G.matDarkMetal);
    topStile.position.set(-dW / 2, dH / 2 - 0.022 + 0.02, 0);
    const botStile = new THREE.Mesh(new THREE.BoxGeometry(dW, 0.045, 0.026), G.matDarkMetal);
    botStile.position.set(-dW / 2, -dH / 2 + 0.022 + 0.02, 0);
    const lStile = new THREE.Mesh(new THREE.BoxGeometry(0.042, dH, 0.026), G.matDarkMetal);
    lStile.position.set(-dW + 0.021, 0.02, 0);
    const rStile = new THREE.Mesh(new THREE.BoxGeometry(0.042, dH, 0.026), G.matDarkMetal);
    rStile.position.set(-0.021, 0.02, 0);
    const glassPane = new THREE.Mesh(new THREE.BoxGeometry(dW - 0.08, dH - 0.08, 0.008), G.matTintedGlass);
    glassPane.position.set(-dW / 2, 0.02, 0);
    glassPane.userData.action = 'toggleWardrobe';
    G.interactiveObjects.push(glassPane);
    const handleR = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 12), G.matBrass);
    handleR.position.set(-dW + 0.05, -0.1, 0.032);
    doorRightPivot.add(topStile, botStile, lStile, rStile, glassPane, handleR);
    wardrobeGroup.add(doorRightPivot);

    G.setShadow(wardrobeGroup, true, true);

    // =========================================================================
    // 11. ORGANIC POTTED PLANT, ARCHED FLOOR MIRROR, AC UNIT & PENDANT LIGHT
    // =========================================================================
    // Organic Potted Fiddle-Leaf / Monstera Plant in Corner near Window
    const plantGroup = new THREE.Group();
    plantGroup.position.set(-2.22, 0, 1.72);
    const potPts = [
      new THREE.Vector2(0.001, 0), new THREE.Vector2(0.14, 0),
      new THREE.Vector2(0.21, 0.14), new THREE.Vector2(0.22, 0.32),
      new THREE.Vector2(0.192, 0.42), new THREE.Vector2(0.172, 0.42),
      new THREE.Vector2(0.168, 0.34), new THREE.Vector2(0.001, 0.34)
    ];
    const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 28), G.matCeramicCream);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.162, 0.024, 22), new THREE.MeshStandardMaterial({ color: 0x2c2017, roughness: 0.96 }));
    soil.position.y = 0.375;
    plantGroup.add(pot, soil);

    const stemMat = new THREE.MeshStandardMaterial({ color: 0x3b4d34, roughness: 0.78 });
    const leafMatRich = new THREE.MeshStandardMaterial({ color: 0x2f5434, roughness: 0.42, metalness: 0.04, side: THREE.DoubleSide });

    // Organic curved leaf shape
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.11, 0.06, 0.14, 0.22, 0, 0.32);
    leafShape.bezierCurveTo(-0.14, 0.22, -0.11, 0.06, 0, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape, 12);
    // Curve the leaf slightly in Z for realism
    const lPos = leafGeo.attributes.position;
    for (let i = 0; i < lPos.count; i++) {
      const ly = lPos.getY(i);
      const lx = lPos.getX(i);
      lPos.setZ(i, -Math.pow(ly, 1.6) * 0.45 + Math.abs(lx) * 0.18);
    }
    leafGeo.computeVertexNormals();

    for (let s = 0; s < 11; s++) {
      const angle = (s / 11) * Math.PI * 2 + (s % 2) * 0.25;
      const height = 0.55 + (s % 4) * 0.18;
      const spread = 0.14 + (s % 3) * 0.09;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0.38, 0),
        new THREE.Vector3(Math.cos(angle) * spread * 0.45, 0.38 + height * 0.65, Math.sin(angle) * spread * 0.45),
        new THREE.Vector3(Math.cos(angle) * spread, 0.38 + height, Math.sin(angle) * spread)
      );
      const stemMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.008, 8, false), stemMat);
      plantGroup.add(stemMesh);

      const leaf = new THREE.Mesh(leafGeo, leafMatRich);
      const tip = curve.getPoint(1);
      leaf.position.copy(tip);
      leaf.rotation.y = -angle + Math.PI / 2;
      leaf.rotation.x = 0.52 + (s % 3) * 0.18;
      const sc = 0.8 + (s % 3) * 0.22;
      leaf.scale.set(sc, sc, sc);
      plantGroup.add(leaf);
    }
    G.setShadow(plantGroup, true, true);
    G.roomGroup.add(plantGroup);

    // Designer Full-Length Arched Floor Mirror with Real Planar Reflection, Recessed Brass-Walnut Frame & Backlit LED Halo
    const mirrorGroup = new THREE.Group();
    mirrorGroup.position.set(1.88, 0.005, -1.88);
    mirrorGroup.rotation.y = -0.52;

    function createArchPath(halfW, straightH, baseY = 0) {
      const p = new THREE.Path();
      p.moveTo(-halfW, baseY);
      p.lineTo(halfW, baseY);
      p.lineTo(halfW, straightH);
      p.absarc(0, straightH, halfW, 0, Math.PI, false);
      p.closePath();
      return p;
    }

    function createArchShape(halfW, straightH, baseY = 0) {
      const s = new THREE.Shape();
      s.moveTo(-halfW, baseY);
      s.lineTo(halfW, baseY);
      s.lineTo(halfW, straightH);
      s.absarc(0, straightH, halfW, 0, Math.PI, false);
      s.closePath();
      return s;
    }

    // Hollow outer brushed-brass arched frame (recessed pocket for mirror glass)
    const outerFrameShape = createArchShape(0.36, 1.48, 0);
    outerFrameShape.holes.push(createArchPath(0.325, 1.475, 0.035));
    const mirrorOuterFrame = new THREE.Mesh(
      new THREE.ExtrudeGeometry(outerFrameShape, {
        depth: 0.036,
        bevelEnabled: true,
        bevelThickness: 0.006,
        bevelSize: 0.006,
        bevelSegments: 3,
        curveSegments: 32
      }),
      G.matBrass
    );

    // Recessed inner dark-metal shadow-gap bezel
    const innerTrimShape = createArchShape(0.328, 1.476, 0.032);
    innerTrimShape.holes.push(createArchPath(0.312, 1.472, 0.048));
    const mirrorInnerTrim = new THREE.Mesh(
      new THREE.ExtrudeGeometry(innerTrimShape, {
        depth: 0.022,
        bevelEnabled: false,
        curveSegments: 32
      }),
      G.matDarkMetal
    );
    mirrorInnerTrim.position.z = 0.012;

    // Solid walnut backboard behind the glass
    const backBoardShape = createArchShape(0.352, 1.478, 0.006);
    const mirrorBackboard = new THREE.Mesh(
      new THREE.ExtrudeGeometry(backBoardShape, { depth: 0.014, bevelEnabled: false, curveSegments: 28 }),
      G.matWalnut
    );
    mirrorBackboard.position.z = -0.006;

    // Subtle warm backlit LED halo ring behind the mirror frame (toggles with room lamps!)
    const ledHaloShape = createArchShape(0.372, 1.482, 0.01);
    ledHaloShape.holes.push(createArchPath(0.354, 1.478, 0.022));
    const mirrorLedMat = new THREE.MeshStandardMaterial({
      color: 0xfff0d4,
      emissive: 0xffb85c,
      emissiveIntensity: 1.2,
      roughness: 0.3
    });
    G.lampShadeMats.push(mirrorLedMat);
    const mirrorLedHalo = new THREE.Mesh(
      new THREE.ExtrudeGeometry(ledHaloShape, { depth: 0.008, bevelEnabled: false, curveSegments: 32 }),
      mirrorLedMat
    );
    mirrorLedHalo.position.z = -0.012;

    // Rear hinged A-frame easel stand so the mirror stands solidly on the floor
    const standGroup = new THREE.Group();
    [-0.22, 0.22].forEach((sx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 1.34, 12), G.matDarkMetal);
      leg.position.set(sx, 0.65, -0.22);
      leg.rotation.x = 0.28;
      const hinge = new THREE.Mesh(createRoundedBox(0.032, 0.05, 0.028, 0.006, 2), G.matBrass);
      hinge.position.set(sx, 1.24, -0.018);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.018, 12), G.matBrass);
      foot.position.set(sx, 0.01, -0.40);
      standGroup.add(leg, hinge, foot);
    });
    const mirrorCrossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.44, 12), G.matDarkMetal);
    mirrorCrossBar.rotation.z = Math.PI / 2;
    mirrorCrossBar.position.set(0, 0.42, -0.28);
    standGroup.add(mirrorCrossBar);

    // Subtle brass bottom foot pads under the front frame
    [-0.28, 0.28].forEach((fx) => {
      const frontPad = new THREE.Mesh(createRoundedBox(0.06, 0.014, 0.044, 0.004, 2), G.matDarkMetal);
      frontPad.position.set(fx, -0.002, 0.018);
      mirrorGroup.add(frontPad);
    });

    // Real Planar Reflective Mirror Surface (THREE.Reflector)
    const mirrorGlassGeo = new THREE.ShapeGeometry(createArchShape(0.314, 1.472, 0.046), 36);
    let mirrorSurface;
    if (!G.IS_MOBILE_PERF && typeof THREE.Reflector === 'function') {
      mirrorSurface = new THREE.Reflector(mirrorGlassGeo, {
        clipBias: 0.003,
        textureWidth: Math.min(768, Math.floor(window.innerWidth * 0.65)),
        textureHeight: Math.min(1536, Math.floor(window.innerHeight * 1.2)),
        color: 0x848a90,
        encoding: THREE.sRGBEncoding
      });
    } else {
      mirrorSurface = new THREE.Mesh(
        mirrorGlassGeo,
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.03, metalness: 0.98 })
      );
    }
    mirrorSurface.position.set(0, 0, 0.026);

    // Subtle glass specular sheen overlay on top of the mirror for realistic depth
    const mirrorGlassSheen = new THREE.Mesh(
      mirrorGlassGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.05,
        metalness: 0.0,
        transparent: true,
        opacity: 0.025,
        depthWrite: false
      })
    );
    mirrorGlassSheen.position.set(0, 0, 0.029);

    const mirrorBodyGroup = new THREE.Group();
    mirrorBodyGroup.rotation.x = -0.10; // graceful slight backward lean
    mirrorBodyGroup.add(mirrorOuterFrame, mirrorInnerTrim, mirrorBackboard, mirrorLedHalo, standGroup);
    G.setShadow(mirrorBodyGroup, true, true);
    mirrorBodyGroup.add(mirrorSurface, mirrorGlassSheen);
    mirrorGroup.add(mirrorBodyGroup);
    G.roomGroup.add(mirrorGroup);

    // Modern Minimalist Split AC Unit high on Back-Right Wall
    const acBody = new THREE.Mesh(createRoundedBox(0.92, 0.26, 0.21, 0.025, 3), new THREE.MeshStandardMaterial({ color: 0xf4f3ef, roughness: 0.32 }));
    acBody.position.set(1.85, 2.66, -G.ROOM_D / 2 + 0.11);
    const acVent = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.03, 0.015), G.matDarkMetal);
    acVent.position.set(1.85, 2.57, -G.ROOM_D / 2 + 0.215);
    G.setShadow(acBody, true, true);
    G.roomGroup.add(acBody, acVent);

    // Indonesian Prepaid PLN Electric Meter (Hexing HXE116-KP SPLN) on Bedroom Doorway Partition Wall (100% unobstructed)
    const plnGroup = new THREE.Group();
    plnGroup.position.set(-1.48, 1.52, G.PART_Z - G.WALL_THICK / 2 - 0.042);
    plnGroup.rotation.y = Math.PI;

    const plnBackplate = new THREE.Mesh(
      new THREE.BoxGeometry(0.27, 0.38, 0.012),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 })
    );
    plnBackplate.position.set(0, 0, -0.036);
    const plnConduit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.013, 0.013, 1.38, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 })
    );
    plnConduit.position.set(0, 0.85, -0.024);
    plnGroup.add(plnBackplate, plnConduit);

    const plnMatBody = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.42, metalness: 0.05 });
    const plnMatCover = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.48, metalness: 0.08 });
    const plnBox = new THREE.Mesh(createRoundedBox(0.23, 0.32, 0.072, 0.012, 3), plnMatBody);
    const plnLowerCover = new THREE.Mesh(new THREE.BoxGeometry(0.218, 0.078, 0.018), plnMatCover);
    plnLowerCover.position.set(0, -0.122, 0.034);
    const plnMcbBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.038, 0.052, 0.018),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    plnMcbBase.position.set(-0.072, -0.122, 0.042);
    const plnMcbLever = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.014, 0.016),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 })
    );
    plnMcbLever.position.set(-0.072, -0.114, 0.053);
    plnMcbLever.rotation.x = -0.35;
    plnGroup.add(plnBox, plnLowerCover, plnMcbBase, plnMcbLever);

    const plnHdrCanvas = document.createElement('canvas');
    plnHdrCanvas.width = 256; plnHdrCanvas.height = 48;
    const plnHdrCtx = plnHdrCanvas.getContext('2d');
    plnHdrCtx.fillStyle = '#f8fafc'; plnHdrCtx.fillRect(0, 0, 256, 48);
    plnHdrCtx.fillStyle = '#facc15'; plnHdrCtx.fillRect(8, 8, 52, 30);
    plnHdrCtx.fillStyle = '#1c1c1e'; plnHdrCtx.font = 'bold 20px sans-serif'; plnHdrCtx.fillText('PLN', 14, 30);
    plnHdrCtx.fillStyle = '#1c1c1e'; plnHdrCtx.font = 'bold 14px monospace'; plnHdrCtx.fillText('HXE116-KP', 68, 22);
    plnHdrCtx.fillStyle = '#475569'; plnHdrCtx.font = 'bold 11px monospace'; plnHdrCtx.fillText('ID: 54120884910', 68, 38);
    const plnHdrTex = new THREE.CanvasTexture(plnHdrCanvas);
    plnHdrTex.encoding = THREE.sRGBEncoding;
    const plnHdrPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.195, 0.036),
      new THREE.MeshStandardMaterial({ map: plnHdrTex, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 })
    );
    plnHdrPlate.position.set(0, 0.132, 0.0375);
    plnGroup.add(plnHdrPlate);

    const plnBezel = new THREE.Mesh(
      new THREE.BoxGeometry(0.186, 0.088, 0.012),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 })
    );
    plnBezel.position.set(0, 0.062, 0.040);
    const plnLcdCanvas = document.createElement('canvas');
    plnLcdCanvas.width = 256; plnLcdCanvas.height = 128;
    const plnLcdCtx = plnLcdCanvas.getContext('2d'); G.plnLcdCtx = plnLcdCtx;
    const plnLcdTex = new THREE.CanvasTexture(plnLcdCanvas); G.plnLcdTex = plnLcdTex;
    plnLcdTex.encoding = THREE.sRGBEncoding;
    const plnLcdMat = new THREE.MeshBasicMaterial({
      map: plnLcdTex,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const plnLcd = new THREE.Mesh(new THREE.PlaneGeometry(0.166, 0.072), plnLcdMat);
    plnLcd.position.set(0, 0.062, 0.0472);
    plnGroup.add(plnBezel, plnLcd);

    const plnLedMat = new THREE.MeshBasicMaterial({ color: 0x22c55e }); G.plnLedMat = plnLedMat;
    const plnPulseLedMat = new THREE.MeshBasicMaterial({ color: 0x450a0a }); G.plnPulseLedMat = plnPulseLedMat;
    const plnTamperLedMat = new THREE.MeshBasicMaterial({ color: 0x451a03 });
    const plnLedGeo = new THREE.SphereGeometry(0.0065, 10, 10);
    const plnLed = new THREE.Mesh(plnLedGeo, plnLedMat);
    plnLed.position.set(-0.058, 0.004, 0.0385);
    const plnPulseLed = new THREE.Mesh(plnLedGeo, plnPulseLedMat);
    plnPulseLed.position.set(0.0, 0.004, 0.0385);
    const plnTamperLed = new THREE.Mesh(plnLedGeo, plnTamperLedMat);
    plnTamperLed.position.set(0.058, 0.004, 0.0385);
    plnGroup.add(plnLed, plnPulseLed, plnTamperLed);

    const plnPadBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.132, 0.092, 0.008),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.6 })
    );
    plnPadBack.position.set(0, -0.052, 0.039);
    plnGroup.add(plnPadBack);
    const keyBlueMat  = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 });
    const keyRedMat   = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35 });
    const keyGreenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35 });
    const keyGeo = new THREE.BoxGeometry(0.032, 0.015, 0.008);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        let km = keyBlueMat;
        if (r === 3 && c === 0) km = keyRedMat;
        else if (r === 3 && c === 2) km = keyGreenMat;
        const kMesh = new THREE.Mesh(keyGeo, km);
        kMesh.position.set((c - 1) * 0.039, -0.022 - r * 0.020, 0.045);
        plnGroup.add(kMesh);
      }
    }
    const plnHitbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.44, 0.14),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    plnHitbox.position.set(0, 0, 0.02);
    plnHitbox.userData.action = 'openPln';
    plnGroup.add(plnHitbox);
    G.interactiveObjects.push(plnHitbox);
    G.roomGroup.add(plnGroup);

    // (Removed corner water dispenser to keep bedside nightstand area clean and unobstructed)

    // Modern Brass + Opal Glass Ceiling Chandelier
    const chandelier = new THREE.Group();
    chandelier.position.set(0.15, G.ROOM_H, -0.15);
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.025, 24), G.matBrass);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 14), G.matBrass);
    rod.position.y = -0.21;
    const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.96, 14), G.matBrass);
    crossBar.rotation.z = Math.PI / 2;
    crossBar.position.y = -0.42;
    chandelier.add(canopy, rod, crossBar);

    const opalMat = new THREE.MeshStandardMaterial({
      color: 0xfff8eb,
      emissive: 0xffcf86,
      emissiveIntensity: 0.6,
      roughness: 0.25
    });
    G.lampShadeMats.push(opalMat);
    [-0.44, 0, 0.44].forEach((gx) => {
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 24, 20), opalMat);
      globe.position.set(gx, -0.42, 0);
      chandelier.add(globe);
    });
    G.roomGroup.add(chandelier);

    // =========================================================================
    // 12. MULTI-LAYERED REALISTIC LIGHTING RIG (DAY / GOLDEN HOUR / NIGHT)
    // =========================================================================
    const hemiLight = new THREE.HemisphereLight(0xfef3c7, 0x4b3b2c, 0.85);
    G.scene.add(hemiLight);

    // Main Sunlight casting soft window shadows across bed & floor
    const sunLight = new THREE.DirectionalLight(0xffb86b, 4.2); G.sunLight = sunLight;
    sunLight.position.set(-6.2, 3.6, -0.6);
    sunLight.target.position.set(0.8, 0.2, -0.4);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(G.IS_MOBILE_PERF ? 512 : 1024, G.IS_MOBILE_PERF ? 512 : 1024);
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 16;
    sunLight.shadow.camera.left = -3.8;
    sunLight.shadow.camera.right = 3.8;
    sunLight.shadow.camera.top = 3.8;
    sunLight.shadow.camera.bottom = -3.8;
    sunLight.shadow.bias = -0.0002;
    sunLight.shadow.normalBias = 0.008;
    G.scene.add(sunLight, sunLight.target);

    // Window Sky Fill Bounce Light (soft diffused moody fill)
    const windowFill = new THREE.PointLight(0xf2d2ac, 1.15, 7.5, 1.85);
    windowFill.position.set(-2.35, 1.7, -0.2);
    G.scene.add(windowFill);

    // Bedside Warm Lamps (Left & Right — intimate ~2700K tungsten pools)
    const lampLightL = new THREE.PointLight(0xff9a42, 1.45, 4.2, 2.0);
    lampLightL.position.set(-1.73, 0.96, -2.05);
    lampLightL.castShadow = false;
    G.scene.add(lampLightL);

    const lampLightR = new THREE.PointLight(0xff9a42, 1.45, 4.2, 2.0);
    lampLightR.position.set(0.63, 0.96, -2.05);
    G.scene.add(lampLightR);

    // Desk Lamp Warm Spot/Point Light (focused cozy workspace glow)
    const deskLight = new THREE.PointLight(0xffac52, 1.45, 3.8, 2.0);
    deskLight.position.set(2.26, 1.16, -0.34);
    G.scene.add(deskLight);

    // Ceiling Chandelier Fill Light (subtle overhead ambient, preserves shadow depth)
    const ceilingLight = new THREE.PointLight(0xffcfa0, 0.55, 7.5, 1.9);
    ceilingLight.position.set(0.15, 2.52, -0.15);
    G.scene.add(ceilingLight);

    // Kitchen Warm Dining & Cafe Bar Lights (moody loft pools)
    const kitchenDiningLight = new THREE.PointLight(0xffc478, 1.05, 6.8, 1.9);
    kitchenDiningLight.position.set(-0.08, 2.18, 4.92);
    G.scene.add(kitchenDiningLight);

    const kitchenCafeLight = new THREE.PointLight(0xffae5a, 1.08, 5.2, 2.0);
    kitchenCafeLight.position.set(-1.95, 2.05, 4.35);
    G.scene.add(kitchenCafeLight);

    // State
    // Cached PMREM environment maps (built at most once per bucket -> zero hitch!)
    const envMapCache = {};
    let currentEnvRT = null;
    let currentEnvBucket = null;
    function invalidateEnvMaps() {
      const keys = Object.keys(envMapCache);
      for (let i = 0; i < keys.length; i++) {
        const rt = envMapCache[keys[i]];
        if (rt && typeof rt.dispose === 'function') {
          try { rt.dispose(); } catch (_) {}
        }
        delete envMapCache[keys[i]];
      }
      currentEnvRT = null;
      currentEnvBucket = null;
      if (G.scene) G.scene.environment = null;
    }

    function getCachedEnvMap(bucket) {
      const gl = G.renderer && typeof G.renderer.getContext === 'function' ? G.renderer.getContext() : null;
      if (gl && typeof gl.isContextLost === 'function' && gl.isContextLost()) {
        return null;
      }
      if (!envMapCache[bucket]) {
        try {
          const built = buildRoomEnvMap(G.renderer, bucket);
          if (!built || !built.texture) return null;
          envMapCache[bucket] = built;
        } catch (err) {
          console.warn('PMREM cache skipped for', bucket, err);
          return null;
        }
      }
      return envMapCache[bucket];
    }

    const state = {
      mode: 'golden',
      lampsOn: true,
      wardrobeOpen: false,
      curtainClosed: false,
      kitchenDoorOpen: false,
      stoveOn: false,
      fridgeOpen: false,
      fridgeProgress: 0,
      autoOrbit: false,
      wardrobeProgress: 0,
      curtainProgress: 0,
      kitchenDoorProgress: 0,
      coffeeSteamTimer: 0,
      followChar: true
    }; G.state = state;

    // Continuous 24-Hour Smoothstep Lighting Keyframes
    // Genesis Engine Moody Aesthetic 24-Hour Curve (Low-key warm shadows, sculpted light pools)
    const LIGHTING_24H_KEYS = [
      { h: 0.0,  bg: 0x0d0b0a, hemiC: 0x2a272a, hemiG: 0x16110c, hemiI: 0.17, sunC: 0x4c5875, sunI: 0.24, sunX: -6.0, sunY: 4.2, sunZ: -0.6, winC: 0x303647, winI: 0.18, beamC: 0x7f8ca8, beamO: 0.00, exp: 0.72, nightF: 1.00 },
      { h: 4.8,  bg: 0x100e0d, hemiC: 0x3a3438, hemiG: 0x1c1510, hemiI: 0.20, sunC: 0x6b6778, sunI: 0.34, sunX: -6.6, sunY: 2.0, sunZ: -0.9, winC: 0x4a4859, winI: 0.24, beamC: 0x9ea0b8, beamO: 0.05, exp: 0.72, nightF: 0.90 },
      { h: 6.3,  bg: 0x171310, hemiC: 0xc9a180, hemiG: 0x36261b, hemiI: 0.30, sunC: 0xea985c, sunI: 1.32, sunX: -6.4, sunY: 2.3, sunZ: -0.7, winC: 0xd19f78, winI: 0.56, beamC: 0xffc085, beamO: 0.24, exp: 0.72, nightF: 0.58 },
      { h: 9.0,  bg: 0x181614, hemiC: 0xc7bfb4, hemiG: 0x3f3327, hemiI: 0.36, sunC: 0xf2d9b8, sunI: 1.65, sunX: -6.0, sunY: 4.1, sunZ: -0.4, winC: 0xbdb4a6, winI: 0.72, beamC: 0xffe8c8, beamO: 0.24, exp: 0.71, nightF: 0.34 },
      { h: 13.0, bg: 0x191715, hemiC: 0xcbc4ba, hemiG: 0x423529, hemiI: 0.38, sunC: 0xf5dfbe, sunI: 1.75, sunX: -5.8, sunY: 4.8, sunZ: -0.3, winC: 0xc2b9ab, winI: 0.78, beamC: 0xffebd0, beamO: 0.22, exp: 0.70, nightF: 0.28 },
      { h: 16.5, bg: 0x16110e, hemiC: 0xd1a074, hemiG: 0x302016, hemiI: 0.31, sunC: 0xeb883b, sunI: 1.78, sunX: -6.5, sunY: 2.6, sunZ: -0.8, winC: 0xd6965c, winI: 0.66, beamC: 0xffa852, beamO: 0.34, exp: 0.73, nightF: 0.66 },
      { h: 18.2, bg: 0x120e0d, hemiC: 0x8f6258, hemiG: 0x261811, hemiI: 0.24, sunC: 0xc4603a, sunI: 0.88, sunX: -6.7, sunY: 1.8, sunZ: -1.0, winC: 0x7d5454, winI: 0.40, beamC: 0xff8852, beamO: 0.16, exp: 0.73, nightF: 0.86 },
      { h: 19.6, bg: 0x0e0c0b, hemiC: 0x302c30, hemiG: 0x18120d, hemiI: 0.19, sunC: 0x525c78, sunI: 0.28, sunX: -6.1, sunY: 3.8, sunZ: -0.7, winC: 0x343a4c, winI: 0.20, beamC: 0x7a88a6, beamO: 0.00, exp: 0.73, nightF: 0.98 },
      { h: 24.0, bg: 0x0d0b0a, hemiC: 0x2a272a, hemiG: 0x16110c, hemiI: 0.17, sunC: 0x4c5875, sunI: 0.24, sunX: -6.0, sunY: 4.2, sunZ: -0.6, winC: 0x303647, winI: 0.18, beamC: 0x7f8ca8, beamO: 0.00, exp: 0.72, nightF: 1.00 }
    ];

    const _lColA = new THREE.Color();
    const _lColB = new THREE.Color();
    const _lBgColor = new THREE.Color(0x1b222c);
    const lightingState = {
      currentHour: 8.0,
      targetHour: null,
      manualOverride: false,
      nightFactor: 0.25,
      lampBlend: 1.0
    }; G.lightingState = lightingState;

    function _smoothstep01(u) {
      const c = Math.max(0, Math.min(1, u));
      return c * c * (3 - 2 * c);
    }

    function sampleLighting24h(hour) {
      const h = ((Number(hour) || 0) % 24 + 24) % 24;
      let a = LIGHTING_24H_KEYS[0], b = LIGHTING_24H_KEYS[1];
      for (let i = 0; i < LIGHTING_24H_KEYS.length - 1; i++) {
        if (h >= LIGHTING_24H_KEYS[i].h && h <= LIGHTING_24H_KEYS[i + 1].h) {
          a = LIGHTING_24H_KEYS[i];
          b = LIGHTING_24H_KEYS[i + 1];
          break;
        }
      }
      const span = Math.max(0.0001, b.h - a.h);
      const t = _smoothstep01((h - a.h) / span);
      const lerp = (x, y) => x + (y - x) * t;
      return {
        hour: h,
        t,
        bgA: a.bg, bgB: b.bg,
        hemiCA: a.hemiC, hemiCB: b.hemiC,
        hemiGA: a.hemiG, hemiGB: b.hemiG,
        hemiI: lerp(a.hemiI, b.hemiI),
        sunCA: a.sunC, sunCB: b.sunC,
        sunI: lerp(a.sunI, b.sunI),
        sunX: lerp(a.sunX, b.sunX),
        sunY: lerp(a.sunY, b.sunY),
        sunZ: lerp(a.sunZ, b.sunZ),
        winCA: a.winC, winCB: b.winC,
        winI: lerp(a.winI, b.winI),
        beamCA: a.beamC, beamCB: b.beamC,
        beamO: lerp(a.beamO, b.beamO),
        exp: lerp(a.exp, b.exp),
        nightF: lerp(a.nightF, b.nightF)
      };
    }

    function applyLightingAtHour(hour) {
      const s = sampleLighting24h(hour);
      lightingState.currentHour = s.hour;
      lightingState.nightFactor = s.nightF;
      const modeBucket = (s.hour >= 6.0 && s.hour < 15.5) ? 'day' : ((s.hour >= 15.5 && s.hour < 18.8) ? 'golden' : 'night');
      state.mode = modeBucket;

      if (currentEnvBucket !== modeBucket || !G.scene.environment) {
        const nextRT = getCachedEnvMap(modeBucket);
        if (nextRT && nextRT.texture) {
          currentEnvBucket = modeBucket;
          currentEnvRT = nextRT;
          G.scene.environment = currentEnvRT.texture;
        }
      }

      G.paintOutsideSky(s.hour);

      const curtainFactor = 1 - state.curtainProgress * 0.72;
      _lBgColor.setHex(s.bgA).lerp(_lColB.setHex(s.bgB), s.t);
      G.scene.background = _lBgColor;
      if (G.scene.fog && G.scene.fog.color) G.scene.fog.color.copy(_lBgColor);

      hemiLight.color.copy(_lColA.setHex(s.hemiCA).lerp(_lColB.setHex(s.hemiCB), s.t));
      hemiLight.groundColor.copy(_lColA.setHex(s.hemiGA).lerp(_lColB.setHex(s.hemiGB), s.t));
      hemiLight.intensity = s.hemiI;

      sunLight.color.copy(_lColA.setHex(s.sunCA).lerp(_lColB.setHex(s.sunCB), s.t));
      sunLight.intensity = s.sunI * curtainFactor;
      sunLight.position.set(s.sunX, s.sunY, s.sunZ);

      windowFill.color.copy(_lColA.setHex(s.winCA).lerp(_lColB.setHex(s.winCB), s.t));
      windowFill.intensity = s.winI * curtainFactor;

      G.sunBeamMat.color.copy(_lColA.setHex(s.beamCA).lerp(_lColB.setHex(s.beamCB), s.t));
      G.sunBeamMat.opacity = s.beamO * curtainFactor;

      G.renderer.toneMappingExposure = s.exp;
      updateLampIntensities();
      if (typeof G.syncStreetLighting === 'function') G.syncStreetLighting(s);
    }

    function applyLightingMode(mode, instant = false) {
      const targetH = mode === 'day' ? 12.5 : (mode === 'golden' ? 16.75 : 21.5);
      if (instant) {
        lightingState.targetHour = null;
        lightingState.manualOverride = false;
        applyLightingAtHour(targetH);
      } else {
        lightingState.targetHour = targetH;
        lightingState.manualOverride = true;
      }
    }

    function updateContinuousLighting(dt) {
      if (lightingState.targetHour !== null) {
        let diff = lightingState.targetHour - lightingState.currentHour;
        if (diff > 12) diff -= 24;
        if (diff < -12) diff += 24;
        if (Math.abs(diff) < 0.03) {
          lightingState.currentHour = lightingState.targetHour;
          lightingState.targetHour = null;
          lightingState.manualOverride = false;
          if (typeof G.sim !== 'undefined' && G.sim) G.sim.minutes = Math.round(lightingState.currentHour * 60);
        } else {
          lightingState.currentHour = ((lightingState.currentHour + diff * Math.min(1, dt * 3.8)) % 24 + 24) % 24;
        }
        applyLightingAtHour(lightingState.currentHour);
      }
      // Smooth fade in/out for interior lamps (respects manual switch + PLN kWh <= 0)
      const hasPower = (typeof G.sim === 'undefined' || G.sim.kwh > 0);
      const targetLamp = (state.lampsOn && hasPower) ? 1.0 : 0.0;
      if (Math.abs(targetLamp - lightingState.lampBlend) > 0.002) {
        lightingState.lampBlend += (targetLamp - lightingState.lampBlend) * Math.min(1, dt * 6.5);
        if (Math.abs(targetLamp - lightingState.lampBlend) <= 0.002) lightingState.lampBlend = targetLamp;
        updateLampIntensities();
      }
    }

    function updateLampIntensities() {
      const hasPower = (typeof G.sim === 'undefined' || G.sim.kwh > 0);
      const on = state.lampsOn && hasPower;
      const b = lightingState.lampBlend;
      const nf = lightingState.nightFactor;
      const nightBoost = 0.52 + (1.28 - 0.52) * nf;
      lampLightL.intensity = 1.22 * nightBoost * b;
      lampLightR.intensity = 1.22 * nightBoost * b;
      deskLight.intensity = 1.28 * nightBoost * b;
      ceilingLight.intensity = (0.24 + (0.58 - 0.24) * nf) * b;
      kitchenDiningLight.intensity = (0.60 + (1.05 - 0.60) * nf) * b;
      kitchenCafeLight.intensity = (0.64 + (1.10 - 0.64) * nf) * b;

      const shadeEmit = (0.68 + (1.18 - 0.68) * nf) * b;
      for (let i = 0; i < G.lampShadeMats.length; i++) {
        G.lampShadeMats[i].emissiveIntensity = shadeEmit;
      }
      G.ledStripMat.color.setHex(on ? 0xffb866 : 0x3a322c);
      if (typeof G.wallSwitchRockers !== 'undefined') {
        G.wallSwitchRockers.forEach((r) => { r.rotation.x = on ? -0.18 : 0.18; });
      }
      if (typeof G.wallSwitchLedMat !== 'undefined') {
        G.wallSwitchLedMat.color.setHex(on ? 0x22c55e : 0xf59e0b);
        G.wallSwitchLedMat.emissive.setHex(on ? 0x22c55e : 0xf59e0b);
        G.wallSwitchLedMat.emissiveIntensity = on ? 1.4 : 0.9;
      }
    }

    // =========================================================================
    // 13. SMOOTH CUSTOM ORBIT CAMERA + CINEMATIC PRESETS
    // =========================================================================
    const camPresets = {
      follow:   { pos: new THREE.Vector3(0.15, 1.72, -0.92), target: new THREE.Vector3(0.15, 1.15, 0.85) },
      overview: { pos: new THREE.Vector3(-1.28, 1.98, 2.16), target: new THREE.Vector3(0.30, 0.92, -0.68) },
      bed:      { pos: new THREE.Vector3(1.15, 1.45, 1.35),  target: new THREE.Vector3(-0.55, 0.72, -1.15) },
      desk:     { pos: new THREE.Vector3(0.45, 1.42, 0.52),  target: new THREE.Vector3(2.25, 0.95, -0.75) },
      wardrobe: { pos: new THREE.Vector3(-0.15, 1.48, 0.95), target: new THREE.Vector3(2.25, 1.25, 1.32) },
      kitchen:  { pos: new THREE.Vector3(-0.42, 2.02, 7.10), target: new THREE.Vector3(0.05, 0.95, 4.45) },
      window:   { pos: new THREE.Vector3(0.95, 1.42, 1.65),  target: new THREE.Vector3(-2.3, 1.25, -0.25) }
    };

    const orbit = {
      target: camPresets.follow.target.clone(),
      desiredTarget: camPresets.follow.target.clone(),
      spherical: new THREE.Spherical(),
      desiredSpherical: new THREE.Spherical(),
      isDragging: false,
      isPanning: false,
      prevX: 0,
      prevY: 0,
      pinchDist: 0,
      dragPointerId: null
    }; G.orbit = orbit;

    function setCameraPreset(name, snapNow = false) {
      state.followChar = (name === 'follow');
      if (name === 'follow' && G.charCtrl.root) {
        orbit.desiredTarget.set(G.charCtrl.pos.x, 1.15, G.charCtrl.pos.z);
        orbit.desiredSpherical.radius = 1.88;
        orbit.desiredSpherical.phi = 1.24;
        // Position camera directly behind character's back (classic 3rd-person POV, clear of walls!)
        orbit.desiredSpherical.theta = G.charCtrl.yaw + Math.PI;
        if (snapNow) {
          orbit.target.copy(orbit.desiredTarget);
          orbit.spherical.copy(orbit.desiredSpherical);
        }
        return;
      }
      const p = camPresets[name];
      if (!p) return;
      orbit.desiredTarget.copy(p.target);
      const offset = p.pos.clone().sub(p.target);
      orbit.desiredSpherical.setFromVector3(offset);
    }

    // Initialize camera directly behind spawn character (3rd-person POV)
    G.camera.position.copy(camPresets.follow.pos);
    orbit.spherical.setFromVector3(G.camera.position.clone().sub(orbit.target));
    orbit.desiredSpherical.copy(orbit.spherical);

    // Pointer / Mouse / Touch Controls + Raycaster Click Interaction
    const raycaster = new THREE.Raycaster();
    const pointerDownPos = { x: 0, y: 0 };

    G.container.addEventListener('pointerdown', (e) => {
      if (e.target !== G.renderer.domElement && e.target !== G.container) return;
      pointerDownPos.x = e.clientX;
      pointerDownPos.y = e.clientY;
      if (typeof G.fridgeInspect !== 'undefined' && G.fridgeInspect.active) return;
      // Left-half touch pointers belong to the floating analog joystick when walking in 3D room
      if (e.pointerType !== 'mouse' && e.clientX < window.innerWidth * 0.48 && !document.body.classList.contains('sm2d-active')) return;
      if (orbit.isDragging && orbit.dragPointerId !== null && orbit.dragPointerId !== e.pointerId) return;
      orbit.dragPointerId = e.pointerId;
      orbit.prevX = e.clientX;
      orbit.prevY = e.clientY;
      orbit.isDragging = true;
      orbit.isPanning = (e.button === 2 || e.shiftKey);
      if (state.autoOrbit) {
        state.autoOrbit = false;
        document.getElementById('btn-toggle-orbit').classList.remove('active');
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (typeof G.fridgeInspect !== 'undefined' && G.fridgeInspect.active) {
        if (G.fridgeInspect.focusedItem) {
          G.renderer.domElement.style.cursor = 'default';
          return;
        }
        const rect = G.renderer.domElement.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        G.fridgeInspect.parallaxX = THREE.MathUtils.clamp(nx, -1, 1);
        G.fridgeInspect.parallaxY = THREE.MathUtils.clamp(ny, -1, 1);
        raycaster.setFromCamera(new THREE.Vector2(nx, ny), G.camera);
        const fHits = raycaster.intersectObjects(G.fridgePickables, false).filter(h => h.object.visible && (!h.object.parent || h.object.parent.visible));
        const hitKey = fHits.length > 0 ? fHits[0].object.userData.fridgeItem : null;
        if (!G.fridgeInspect.dockHover) {
          G.fridgeInspect.hoveredItem = hitKey;
          G.renderer.domElement.style.cursor = hitKey ? 'pointer' : 'default';
        }
        return;
      }
      if (!orbit.isDragging) return;
      if (orbit.dragPointerId !== null && e.pointerId !== orbit.dragPointerId) return;
      const dx = e.clientX - orbit.prevX;
      const dy = e.clientY - orbit.prevY;
      orbit.prevX = e.clientX;
      orbit.prevY = e.clientY;

      if (orbit.isPanning) {
        const panSpeed = 0.003 * orbit.desiredSpherical.radius;
        const right = new THREE.Vector3().setFromMatrixColumn(G.camera.matrix, 0);
        const up = new THREE.Vector3().setFromMatrixColumn(G.camera.matrix, 1);
        orbit.desiredTarget.addScaledVector(right, -dx * panSpeed);
        orbit.desiredTarget.addScaledVector(up, dy * panSpeed);
        if (typeof G.streetWorld !== 'undefined' && G.streetWorld.zone === 'street') {
          orbit.desiredTarget.x = THREE.MathUtils.clamp(orbit.desiredTarget.x, -48, 48);
          orbit.desiredTarget.y = THREE.MathUtils.clamp(orbit.desiredTarget.y, 0.5, 6.0);
          orbit.desiredTarget.z = THREE.MathUtils.clamp(orbit.desiredTarget.z, -8, 10);
        } else {
          orbit.desiredTarget.x = THREE.MathUtils.clamp(orbit.desiredTarget.x, -2.0, 2.2);
          orbit.desiredTarget.y = THREE.MathUtils.clamp(orbit.desiredTarget.y, 0.35, 2.3);
          orbit.desiredTarget.z = THREE.MathUtils.clamp(orbit.desiredTarget.z, -2.0, G.KITCHEN_Z_END - 0.45);
        }
      } else {
        const isTouchDrag = (e.pointerType === 'touch');
        orbit.desiredSpherical.theta -= dx * (isTouchDrag ? 0.0115 : 0.0065);
        orbit.desiredSpherical.phi = THREE.MathUtils.clamp(
          orbit.desiredSpherical.phi - dy * (isTouchDrag ? 0.0085 : 0.0055),
          0.32,
          Math.PI * 0.56
        );
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (typeof G.fridgeInspect !== 'undefined' && G.fridgeInspect.active) {

        if (G.fridgeInspect.focusedItem) return;
        const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        if (moveDist < 8 && e.target === G.renderer.domElement) {
          const rect = G.renderer.domElement.getBoundingClientRect();
          const mouse = new THREE.Vector2(
            ((e.clientX - rect.left) / rect.width) * 2 - 1,
            -((e.clientY - rect.top) / rect.height) * 2 + 1
          );
          raycaster.setFromCamera(mouse, G.camera);
          const fHits = raycaster.intersectObjects(G.fridgePickables, false).filter(h => h.object.visible && (!h.object.parent || h.object.parent.visible));
          if (fHits.length > 0) {
            G.focusFridgeItem(fHits[0].object.userData.fridgeItem);
          }
        }
        return;
      }
      if (!orbit.isDragging) return;
      if (orbit.dragPointerId !== null && e.pointerId !== orbit.dragPointerId) return;
      orbit.isDragging = false;
      orbit.isPanning = false;
      orbit.dragPointerId = null;

      // Check for clean click (not drag) to interact with 3D objects
      const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moveDist < 6) {
        const rect = G.renderer.domElement.getBoundingClientRect();
        const mouse = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        raycaster.setFromCamera(mouse, G.camera);
        const hits = raycaster.intersectObjects(G.interactiveObjects, false);
        if (hits.length > 0) {
          const act = hits[0].object.userData.action;
          if (act === 'toggleWardrobe') toggleWardrobe();
          else if (act === 'toggleLamps') toggleLamps();
          else if (act === 'toggleKitchenDoor') toggleKitchenDoor();
          else if (act === 'toggleStove') toggleStove();
          else if (act === 'brewCoffee') brewCafeCoffee();
          else if (act === 'openFridge') G.openFridgeModal();
          else if (act === 'openPln') G.openPlnModal();
          else if (act === 'eatServedMeal') G.eatNextServedMeal();
          else if (act === 'cleanTableTrash' || act === 'useTrashBin') G.disposeAllTrashToBin();
        }
      }
    });

    window.addEventListener('pointercancel', (e) => {
      if (orbit.isDragging && (orbit.dragPointerId === null || e.pointerId === orbit.dragPointerId)) {
        orbit.isDragging = false;
        orbit.isPanning = false;
        orbit.dragPointerId = null;
      }
    });
    G.container.addEventListener('contextmenu', (e) => e.preventDefault());

    G.container.addEventListener('wheel', (e) => {
      if (typeof G.fridgeInspect !== 'undefined' && G.fridgeInspect.active) return;
      e.preventDefault();
      orbit.desiredSpherical.radius = THREE.MathUtils.clamp(
        orbit.desiredSpherical.radius + e.deltaY * 0.0028,
        1.15,
        5.2
      );
    }, { passive: false });

    // Pinch-to-zoom for mobile
    G.container.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        orbit.pinchDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
      }
    }, { passive: true });

    G.container.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && orbit.pinchDist > 0) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const delta = orbit.pinchDist - d;
        orbit.pinchDist = d;
        orbit.desiredSpherical.radius = THREE.MathUtils.clamp(
          orbit.desiredSpherical.radius + delta * 0.012,
          1.15,
          5.2
        );
      }
    }, { passive: true });

    // =========================================================================
    // 14. UI CONTROLS & TOAST FEEDBACK
    // =========================================================================
    let toastTimer = null;
    function showToast(msg) {
      const el = document.getElementById('toast');
      if (!el) return;
      const txt = String(msg || '');
      const low = txt.toLowerCase();
      let tone = 'info';
      if (/kurang|gagal|habis|tidak |tutup|batal|error|mati|kosong|rusak|ditolak|kalah|sita/.test(low)) {
        tone = 'err';
      } else if (/berhasil|lunas|tersimpan|siap |masuk|bonus|menang|aktif|terpasang|selesai|\+rp|\+\d/.test(low)) {
        tone = 'ok';
      } else if (/peringatan|sewa|jatuh tempo|hari \d|menunggu|hemat|alarm|lapar|capek|panas/.test(low)) {
        tone = 'warn';
      }
      el.dataset.tone = tone;
      el.textContent = txt;
      el.classList.add('show');
      clearTimeout(toastTimer);
      const showMs = Math.min(3600, Math.max(2200, 1400 + txt.length * 30));
      toastTimer = setTimeout(() => el.classList.remove('show'), showMs);
    }

    function toggleLamps() {
      state.lampsOn = !state.lampsOn;
      const btn = document.getElementById('btn-toggle-lamps');
      btn.textContent = state.lampsOn ? 'Lampu: ON' : 'Lampu: OFF';
      btn.classList.toggle('active', state.lampsOn);
      updateLampIntensities();
      showToast(state.lampsOn ? 'Lampu kamar & dapur dinyalakan' : 'Lampu kamar & dapur dimatikan');
      if (G.sfx && typeof G.sfx.play === 'function') {
        G.sfx.play('room.switch_light', { rate: state.lampsOn ? 1.05 : 0.90, fallback: () => { if (typeof G.playTone === 'function') G.playTone(state.lampsOn ? 920 : 620, 0.035, 'square', 0.04); } });
      } else if (typeof G.playTone === 'function') G.playTone(state.lampsOn ? 920 : 620, 0.035, 'square', 0.04);
    }

    function toggleWardrobe() {
      state.wardrobeOpen = !state.wardrobeOpen;
      const btn = document.getElementById('btn-toggle-wardrobe');
      btn.textContent = state.wardrobeOpen ? 'Lemari: Buka' : 'Lemari: Tutup';
      btn.classList.toggle('active', state.wardrobeOpen);
      showToast(state.wardrobeOpen ? 'Pintu lemari dibuka' : 'Pintu lemari ditutup');
      if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('room.cloth', { vol: 0.75 });
    }

    function toggleKitchenDoor() {
      state.kitchenDoorOpen = !state.kitchenDoorOpen;
      showToast(state.kitchenDoorOpen ? 'Pintu dapur dibuka — silakan masuk!' : 'Pintu dapur ditutup');
      if (G.sfx && typeof G.sfx.play === 'function') {
        G.sfx.play(state.kitchenDoorOpen ? 'room.door_open' : 'room.door_close', { vol: 0.85, fallback: () => { if (typeof G.playTone === 'function') G.playTone(state.kitchenDoorOpen ? 360 : 260, 0.09, 'triangle', 0.05); } });
      } else if (typeof G.playTone === 'function') G.playTone(state.kitchenDoorOpen ? 360 : 260, 0.09, 'triangle', 0.05);
    }

    function toggleStove(forceToggleOnly = false) {
      if (!state.stoveOn && typeof G.sim !== 'undefined' && G.sim.kwh <= 0) {
        showToast('Listrik mati! Isi token PLN dulu buat nyalain kompor.');
        return;
      }
      if (forceToggleOnly) {
        state.stoveOn = !state.stoveOn;
        showToast(state.stoveOn ? 'Kompor induksi menyala — siap masak!' : 'Kompor induksi dimatikan');
        if (G.sfx && typeof G.sfx.play === 'function') {
          G.sfx.play('room.switch_heavy', { rate: state.stoveOn ? 1.06 : 0.88, fallback: () => { if (typeof G.playTone === 'function') G.playTone(state.stoveOn ? 740 : 420, 0.07, 'sine', 0.05); } });
        } else if (typeof G.playTone === 'function') G.playTone(state.stoveOn ? 740 : 420, 0.07, 'sine', 0.05);
        return;
      }
      state.stoveOn = true;
      if (typeof G.openCookingModal === 'function') {
        G.openCookingModal();
      } else {
        showToast('Kompor induksi menyala — siap masak!');
        if (typeof G.playTone === 'function') G.playTone(740, 0.07, 'sine', 0.05);
      }
    }

    function brewCafeCoffee() {
      if (typeof G.sim !== 'undefined' && G.sim.kwh <= 0) {
        showToast('Listrik mati! Isi token PLN dulu buat seduh kopi.');
        return;
      }
      G.startKitchenCutscene('coffee', typeof G.sim !== 'undefined' && G.sim.kopi > 0);
    }

    function toggleCurtain() {
      state.curtainClosed = !state.curtainClosed;
      const btn = document.getElementById('btn-toggle-curtain');
      btn.textContent = state.curtainClosed ? 'Gorden: Tutup' : 'Gorden: Buka';
      btn.classList.toggle('active', state.curtainClosed);
      showToast(state.curtainClosed ? 'Gorden ditutup' : 'Gorden dibuka');
    }

    function setLightingButton(mode) {
      ['day', 'golden', 'night'].forEach((m) => {
        document.getElementById('btn-mode-' + m).classList.toggle('active', m === mode);
      });
      applyLightingMode(mode);
      const labels = { day: 'Pencahayaan Siang Cerah', golden: 'Pencahayaan Sore Golden Hour', night: 'Pencahayaan Malam Cozy' };
      showToast(labels[mode]);
    }

    document.getElementById('btn-mode-day').addEventListener('click', () => setLightingButton('day'));
    document.getElementById('btn-mode-golden').addEventListener('click', () => setLightingButton('golden'));
    document.getElementById('btn-mode-night').addEventListener('click', () => setLightingButton('night'));

    document.getElementById('btn-toggle-lamps').addEventListener('click', toggleLamps);
    document.getElementById('btn-toggle-wardrobe').addEventListener('click', toggleWardrobe);
    document.getElementById('btn-toggle-curtain').addEventListener('click', toggleCurtain);

    document.getElementById('btn-toggle-orbit').addEventListener('click', () => {
      state.autoOrbit = !state.autoOrbit;
      document.getElementById('btn-toggle-orbit').classList.toggle('active', state.autoOrbit);
      showToast(state.autoOrbit ? 'Auto Putar aktif' : 'Auto Putar berhenti');
    });

    document.getElementById('btn-hide-ui').addEventListener('click', () => {
      document.body.classList.add('hud-hidden');
    });
    document.getElementById('btn-restore-ui').addEventListener('click', () => {
      document.body.classList.remove('hud-hidden');
    });

    document.querySelectorAll('[data-cam]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-cam]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.autoOrbit = false;
        document.getElementById('btn-toggle-orbit').classList.remove('active');
        setCameraPreset(btn.dataset.cam);
      });
    });

    window.addEventListener('resize', () => {
      G.camera.aspect = window.innerWidth / window.innerHeight;
      G.camera.updateProjectionMatrix();
      G.renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
