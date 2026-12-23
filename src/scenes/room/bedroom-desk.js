// ============================================================================
// Module: src/scenes/room/bedroom-desk.js
// Part of Anak Kos Survival Simulator — Modular Domain Architecture
// ============================================================================

import THREE from '../../engine/three-globals.js';
import { createCurtainPanel, createDrapedDuvet, createOrganicPillow, createRoundedBox } from '../../engine/geometry-helpers.js';
import { createArtTexture, createFabricTextures, createMonitorTexture, makeCanvas } from '../../engine/pbr-textures.js';
import { buildRoomEnvMap } from '../../engine/env-map.js';

export function initBedroomDesk(G) {
  // Register hoisted shared functions on G
  G.updateDuvetDeform = updateDuvetDeform;
  G.getCachedEnvMap = getCachedEnvMap;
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

    const windowGroup = new THREE.Group();
    // Window sill (wood)
    const winSill = new THREE.Mesh(createRoundedBox(0.24, 0.04, 2.64, 0.01, 2), G.matWalnut);
    winSill.position.set(-G.ROOM_W / 2 - 0.05, 0.55, -0.2);
    windowGroup.add(winSill);

    // Aluminum window frame & mullions
    const frameParts = [
      [0.08, 2.02, 0.06, -G.ROOM_W / 2 - 0.08, 1.55, -1.42],
      [0.08, 2.02, 0.06, -G.ROOM_W / 2 - 0.08, 1.55, 1.02],
      [0.08, 0.06, 2.5, -G.ROOM_W / 2 - 0.08, 2.53, -0.2],
      [0.08, 0.06, 2.5, -G.ROOM_W / 2 - 0.08, 0.58, -0.2],
      [0.06, 1.96, 0.045, -G.ROOM_W / 2 - 0.08, 1.55, -0.2], // center vertical mullion
      [0.05, 0.04, 2.44, -G.ROOM_W / 2 - 0.08, 1.95, -0.2]  // upper transom bar
    ];
    frameParts.forEach(([w, h, d, x, y, z]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), G.matDarkMetal);
      m.position.set(x, y, z);
      windowGroup.add(m);
    });

    // Window glass pane
    const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.44, 1.94), G.matGlass);
    winGlass.rotation.y = Math.PI / 2;
    winGlass.position.set(-G.ROOM_W / 2 - 0.09, 1.55, -0.2);
    windowGroup.add(winGlass);

    // Outside sky & distant foliage backdrop
    const outsideCanvas = makeCanvas(512, 512);
    const outCtx = outsideCanvas.getContext('2d');
    const outsideTex = new THREE.CanvasTexture(outsideCanvas);
    outsideTex.encoding = THREE.sRGBEncoding;

    // Cached continuous 24-hour sky gradient painter (skips redraw when hour delta is tiny)
    let _lastSkyBucket = -999;
    function _lerpRGB(a, b, t) {
      return [
        Math.round(a[0] + (b[0] - a[0]) * t),
        Math.round(a[1] + (b[1] - a[1]) * t),
        Math.round(a[2] + (b[2] - a[2]) * t)
      ];
    }
    function _rgbCss(c, alpha) {
      return alpha === undefined ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${alpha.toFixed(3)})`;
    }
    const SKY_KEYS = [
      { h: 0.0,  top: [7, 11, 24],    mid: [19, 29, 54],    bot: [30, 41, 59],    sil: [10, 15, 29],  city: 0.78, orbY: 128, sunAlpha: 0.0, moonAlpha: 0.95 },
      { h: 4.8,  top: [12, 18, 40],   mid: [38, 44, 74],    bot: [76, 60, 74],    sil: [18, 20, 34],  city: 0.65, orbY: 180, sunAlpha: 0.05, moonAlpha: 0.55 },
      { h: 6.2,  top: [62, 88, 138],  mid: [196, 138, 122], bot: [252, 212, 156], sil: [56, 52, 54],  city: 0.12, orbY: 300, sunAlpha: 0.80, moonAlpha: 0.0 },
      { h: 9.0,  top: [88, 152, 224], mid: [208, 228, 248], bot: [252, 244, 212], sil: [68, 92, 78],  city: 0.0,  orbY: 175, sunAlpha: 0.95, moonAlpha: 0.0 },
      { h: 13.0, top: [96, 165, 250], mid: [219, 234, 254], bot: [254, 249, 195], sil: [74, 97, 82],  city: 0.0,  orbY: 118, sunAlpha: 0.98, moonAlpha: 0.0 },
      { h: 16.5, top: [59, 76, 115],  mid: [217, 119, 87],  bot: [251, 191, 104], sil: [61, 44, 46],  city: 0.08, orbY: 268, sunAlpha: 0.96, moonAlpha: 0.0 },
      { h: 18.2, top: [34, 42, 74],   mid: [148, 78, 76],   bot: [218, 126, 82],  sil: [36, 28, 36],  city: 0.35, orbY: 325, sunAlpha: 0.55, moonAlpha: 0.18 },
      { h: 19.6, top: [12, 18, 38],   mid: [24, 34, 62],    bot: [42, 48, 70],    sil: [12, 17, 30],  city: 0.72, orbY: 150, sunAlpha: 0.0, moonAlpha: 0.85 },
      { h: 24.0, top: [7, 11, 24],    mid: [19, 29, 54],    bot: [30, 41, 59],    sil: [10, 15, 29],  city: 0.78, orbY: 128, sunAlpha: 0.0, moonAlpha: 0.95 }
    ];
    function _sampleSky(hour) {
      const h = ((hour % 24) + 24) % 24;
      let a = SKY_KEYS[0], b = SKY_KEYS[1];
      for (let i = 0; i < SKY_KEYS.length - 1; i++) {
        if (h >= SKY_KEYS[i].h && h <= SKY_KEYS[i + 1].h) {
          a = SKY_KEYS[i]; b = SKY_KEYS[i + 1]; break;
        }
      }
      const span = Math.max(0.0001, b.h - a.h);
      const u = Math.min(1, Math.max(0, (h - a.h) / span));
      const t = u * u * (3 - 2 * u); // smoothstep
      return {
        top: _lerpRGB(a.top, b.top, t),
        mid: _lerpRGB(a.mid, b.mid, t),
        bot: _lerpRGB(a.bot, b.bot, t),
        sil: _lerpRGB(a.sil, b.sil, t),
        city: a.city + (b.city - a.city) * t,
        orbY: a.orbY + (b.orbY - a.orbY) * t,
        sunAlpha: a.sunAlpha + (b.sunAlpha - a.sunAlpha) * t,
        moonAlpha: a.moonAlpha + (b.moonAlpha - a.moonAlpha) * t
      };
    }
    function paintOutsideSky(modeOrHour) {
      const hour = typeof modeOrHour === 'number'
        ? ((modeOrHour % 24) + 24) % 24
        : (modeOrHour === 'day' ? 12.5 : (modeOrHour === 'golden' ? 16.75 : 21.5));
      const bucket = Math.round(hour * 5); // update every 0.20 hr (12 game min)
      if (bucket === _lastSkyBucket) return;
      _lastSkyBucket = bucket;
      const sk = _sampleSky(hour);
      const g = outCtx.createLinearGradient(0, 0, 0, 512);
      g.addColorStop(0, _rgbCss(sk.top));
      g.addColorStop(0.55, _rgbCss(sk.mid));
      g.addColorStop(1, _rgbCss(sk.bot));
      outCtx.fillStyle = g;
      outCtx.fillRect(0, 0, 512, 512);

      // Soft sun orb
      if (sk.sunAlpha > 0.02) {
        const sg = outCtx.createRadialGradient(240, sk.orbY, 8, 240, sk.orbY, 140);
        sg.addColorStop(0, `rgba(255, 252, 235, ${(0.98 * sk.sunAlpha).toFixed(3)})`);
        sg.addColorStop(0.4, `rgba(255, 210, 130, ${(0.36 * sk.sunAlpha).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        outCtx.fillStyle = sg;
        outCtx.fillRect(0, 0, 512, 512);
      }
      // Soft moon orb
      if (sk.moonAlpha > 0.02) {
        const mg = outCtx.createRadialGradient(350, sk.orbY, 8, 350, sk.orbY, 48);
        mg.addColorStop(0, `rgba(226, 232, 240, ${(0.95 * sk.moonAlpha).toFixed(3)})`);
        mg.addColorStop(0.32, `rgba(148, 163, 184, ${(0.25 * sk.moonAlpha).toFixed(3)})`);
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        outCtx.fillStyle = mg;
        outCtx.fillRect(0, 0, 512, 512);
      }

      // Distant soft tree/building silhouettes
      outCtx.fillStyle = _rgbCss(sk.sil);
      outCtx.beginPath();
      outCtx.moveTo(0, 512);
      for (let x = 0; x <= 512; x += 24) {
        const h = 370 + Math.sin(x * 0.03) * 28 + Math.cos(x * 0.09) * 16;
        outCtx.lineTo(x, h);
      }
      outCtx.lineTo(512, 512);
      outCtx.closePath();
      outCtx.fill();

      // Distant city window lights fade smoothly during dusk/night/dawn
      if (sk.city > 0.02) {
        outCtx.fillStyle = `rgba(253, 224, 71, ${sk.city.toFixed(3)})`;
        for (let i = 0; i < 42; i++) {
          const lx = (i * 47 + 19) % 490;
          const ly = 395 + ((i * 29) % 85);
          outCtx.fillRect(lx, ly, 3, 4);
        }
      }
      outsideTex.needsUpdate = true;
    }

    const outsideBackdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 4.0),
      new THREE.MeshBasicMaterial({ map: outsideTex })
    );
    outsideBackdrop.rotation.y = Math.PI / 2;
    outsideBackdrop.position.set(-G.ROOM_W / 2 - 1.35, 1.6, -0.2);
    windowGroup.add(outsideBackdrop);

    // Curtain rod
    const curtainRod = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 3.05, 16), G.matDarkMetal);
    curtainRod.rotation.x = Math.PI / 2;
    curtainRod.position.set(-G.ROOM_W / 2 + 0.09, 2.74, -0.2);
    windowGroup.add(curtainRod);

    // Sheer inner curtain
    const sheerMat = new THREE.MeshStandardMaterial({
      color: 0xfaf7f2,
      roughness: 0.9,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide
    });
    const sheerMesh = new THREE.Mesh(createCurtainPanel(2.55, 2.68, 16), sheerMat);
    sheerMesh.rotation.y = Math.PI / 2;
    sheerMesh.position.set(-G.ROOM_W / 2 + 0.06, 1.39, -0.2);
    windowGroup.add(sheerMesh);

    // Heavy pleated drapes (Left & Right animated)
    const drapeTex = createFabricTextures({ color: '#cfc5b6', weaveColor: '#b5a896', scale: 4, repeatX: 3, repeatY: 6 });
    const drapeMat = new THREE.MeshStandardMaterial({
      map: drapeTex.map,
      bumpMap: drapeTex.bumpMap,
      bumpScale: 0.008,
      roughness: 0.92,
      side: THREE.DoubleSide
    });

    const drapeLeftPivot = new THREE.Group(); G.drapeLeftPivot = drapeLeftPivot;
    drapeLeftPivot.position.set(-G.ROOM_W / 2 + 0.12, 1.39, -1.62);
    const drapeLeftMesh = new THREE.Mesh(createCurtainPanel(1.42, 2.68, 11), drapeMat);
    drapeLeftMesh.rotation.y = Math.PI / 2;
    drapeLeftMesh.position.z = 0.71;
    drapeLeftPivot.add(drapeLeftMesh);

    const drapeRightPivot = new THREE.Group(); G.drapeRightPivot = drapeRightPivot;
    drapeRightPivot.position.set(-G.ROOM_W / 2 + 0.12, 1.39, 1.22);
    const drapeRightMesh = new THREE.Mesh(createCurtainPanel(1.42, 2.68, 11), drapeMat);
    drapeRightMesh.rotation.y = Math.PI / 2;
    drapeRightMesh.position.z = -0.71;
    drapeRightPivot.add(drapeRightMesh);

    G.setShadow(drapeLeftPivot, true, true);
    G.setShadow(drapeRightPivot, true, true);
    windowGroup.add(drapeLeftPivot, drapeRightPivot);

    // Soft Volumetric Sunbeam Shafts (additive gradient)
    const beamCanvas = makeCanvas(256, 256);
    const bCtx2 = beamCanvas.getContext('2d');
    const beamGrad = bCtx2.createLinearGradient(0, 0, 0, 256);
    beamGrad.addColorStop(0, 'rgba(255, 224, 170, 0.22)');
    beamGrad.addColorStop(0.55, 'rgba(255, 215, 150, 0.07)');
    beamGrad.addColorStop(1, 'rgba(255, 215, 150, 0)');
    bCtx2.fillStyle = beamGrad;
    bCtx2.fillRect(0, 0, 256, 256);
    const beamTex = new THREE.CanvasTexture(beamCanvas);
    const sunBeamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    // Volumetric sunbeam strictly anchored inside the window opening (top edge at x=-2.74, y=2.42 — well below ceiling y=3.10)
    const sunBeam = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.75), sunBeamMat);
    sunBeam.position.set(-1.82, 1.38, -0.2);
    sunBeam.rotation.order = 'YXZ';
    sunBeam.rotation.y = Math.PI / 2;
    sunBeam.rotation.x = -0.72;
    windowGroup.add(sunBeam);

    G.roomGroup.add(windowGroup);

    // =========================================================================
    // 7. HERO BED + PLUSH MATTRESS + DRAPED DUVET + THROW + 5 PILLOWS + RUG
    // =========================================================================
    const bedGroup = new THREE.Group(); G.bedGroup = bedGroup;
    bedGroup.position.set(-0.55, 0, -1.25);
    G.roomGroup.add(bedGroup);

    // Plush Woven Area Rug under bed
    const rugGeo = createRoundedBox(3.15, 0.022, 2.75, 0.01, 2);
    const rugMat = new THREE.MeshStandardMaterial({
      map: G.rugTex.map,
      bumpMap: G.rugTex.bumpMap,
      bumpScale: 0.015,
      roughness: 0.96
    });
    const rugMesh = new THREE.Mesh(rugGeo, rugMat);
    rugMesh.position.set(0, 0.011, 0.28);
    rugMesh.receiveShadow = true;
    bedGroup.add(rugMesh);

    // Walnut Platform Bed Frame with Rounded Corners
    const frameBase = new THREE.Mesh(createRoundedBox(1.88, 0.18, 2.24, 0.03, 4), G.matWalnut);
    frameBase.position.set(0, 0.24, 0);
    bedGroup.add(frameBase);

    // Tapered Walnut Legs
    const legOffsets = [[-0.82, -0.98], [0.82, -0.98], [-0.82, 0.98], [0.82, 0.98]];
    legOffsets.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.02, 0.18, 16), G.matWalnut);
      leg.position.set(lx, 0.09, lz);
      bedGroup.add(leg);
      const brassFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.02, 0.035, 16), G.matBrass);
      brassFoot.position.set(lx, 0.018, lz);
      bedGroup.add(brassFoot);
    });

    // Fluted Upholstered Headboard (Velvet Channels + Walnut Surround)
    const hbFrame = new THREE.Mesh(createRoundedBox(1.94, 1.02, 0.09, 0.025, 3), G.matWalnut);
    hbFrame.position.set(0, 0.72, -1.1);
    bedGroup.add(hbFrame);

    const matVelvet = new THREE.MeshStandardMaterial({
      map: G.velvetTex.map,
      bumpMap: G.velvetTex.bumpMap,
      bumpScale: 0.008,
      roughness: 0.88
    });
    const numChannels = 10;
    const chW = 1.82 / numChannels;
    for (let i = 0; i < numChannels; i++) {
      const ch = new THREE.Mesh(createRoundedBox(chW - 0.008, 0.92, 0.06, 0.026, 4), matVelvet);
      ch.position.set(-0.91 + chW * 0.5 + i * chW, 0.72, -1.035);
      bedGroup.add(ch);
    }

    // Thick Pillow-Top Mattress (exact bounds: X[-0.87..0.87], Y[0.325..0.585], Z[-0.99..1.05])
    const matMattress = new THREE.MeshStandardMaterial({
      map: G.mattressTex.map,
      bumpMap: G.mattressTex.bumpMap,
      bumpScale: 0.009,
      roughness: 0.86
    });
    const mattress = new THREE.Mesh(createRoundedBox(1.74, 0.26, 2.04, 0.048, 5), matMattress);
    mattress.position.set(0, 0.455, 0.03);
    bedGroup.add(mattress);

    // Crisp Fitted Sheet over Upper Head Section (Y top = 0.596, Z[-0.99..-0.34], zero overlap with duvet!)
    const matSheet = new THREE.MeshStandardMaterial({
      color: 0xe6e1d8,
      map: G.sheetTex.map,
      bumpMap: G.sheetTex.bumpMap,
      bumpScale: 0.005,
      roughness: 0.88,
      envMapIntensity: 0.35
    });
    const sheetTop = new THREE.Mesh(createRoundedBox(1.76, 0.026, 0.66, 0.012, 4), matSheet);
    sheetTop.position.set(0, 0.583, -0.66);
    bedGroup.add(sheetTop);

    // Tailored Smooth Draped Duvet (flat top at Y=0.617, skirt clears walnut frame cleanly!)
    const matDuvet = new THREE.MeshStandardMaterial({
      color: 0xdcd6cb,
      map: G.duvetTex.map,
      bumpMap: G.duvetTex.bumpMap,
      bumpScale: 0.008,
      roughness: 0.90,
      envMapIntensity: 0.35,
      side: THREE.DoubleSide
    });
    const duvetMesh = new THREE.Mesh(createDrapedDuvet(1.78, 1.44, 0.25, 0.24, 0.032), matDuvet);
    duvetMesh.position.set(0, 0.585, 0.36);
    const duvetBasePos = new Float32Array(duvetMesh.geometry.attributes.position.array);
    bedGroup.add(duvetMesh);

    // Crisp Level Folded Cuff Band at top seam of Duvet (Y top = 0.642, flush & straight)
    const cuffGeo = createRoundedBox(1.80, 0.044, 0.22, 0.020, 4);
    const cuffMesh = new THREE.Mesh(cuffGeo, matSheet);
    cuffMesh.position.set(0, 0.620, -0.34);
    bedGroup.add(cuffMesh);

    // Real-time procedural duvet cloth deformation (peel open right corner + body mound under blanket)
    let _lastDuvetState = '';
    function updateDuvetDeform(openAmt, tuckAmt, breathPhase = 0) {
      const key = openAmt.toFixed(3) + '|' + tuckAmt.toFixed(3) + '|' + (tuckAmt > 0.05 ? breathPhase.toFixed(2) : '0');
      if (key === _lastDuvetState) return;
      _lastDuvetState = key;

      const posAttr = duvetMesh.geometry.attributes.position;
      const arr = posAttr.array;
      const breath = Math.sin(breathPhase) * 0.014 * tuckAmt;

      for (let i = 0; i < posAttr.count; i++) {
        const ix = i * 3;
        const bx = duvetBasePos[ix];
        const by = duvetBasePos[ix + 1];
        const bz = duvetBasePos[ix + 2];

        let x = bx, y = by, z = bz;

        // Peel back right-upper corner when character pulls blanket open
        if (openAmt > 0.001 && bx > -0.18 && bz < 0.42) {
          const rx = THREE.MathUtils.clamp((bx + 0.18) / 1.05, 0, 1);
          const rz = THREE.MathUtils.clamp((0.42 - bz) / 1.25, 0, 1);
          const peel = rx * rz * openAmt;
          x -= peel * 0.52;
          z += peel * 0.36;
          y += Math.sin(Math.min(1, peel * 1.4) * Math.PI) * 0.22 + peel * 0.08;
        }

        // Wide, plush flat-top body envelope over right side of bed so torso, knees & feet stay 100% under blanket
        if (tuckAmt > 0.001) {
          const dx = (bx - 0.40) / 0.42;
          const dz = (bz - 0.06) / 0.80;
          const superG = Math.exp(-(Math.pow(Math.abs(dx), 3.2) + Math.pow(Math.abs(dz), 3.2)));
          if (superG > 0.01) {
            y += superG * (0.315 * tuckAmt + breath);
          }
        }

        arr[ix] = x;
        arr[ix + 1] = y;
        arr[ix + 2] = z;
      }
      posAttr.needsUpdate = true;
      duvetMesh.geometry.computeVertexNormals();

      // Cuff band lifts & settles smoothly right across chest when tucked in
      cuffMesh.position.z = -0.34 + openAmt * 0.24 - tuckAmt * 0.02;
      cuffMesh.position.y = 0.620 + openAmt * 0.04 + tuckAmt * 0.22;
      cuffMesh.rotation.y = openAmt * 0.22;
      cuffMesh.rotation.z = tuckAmt * -0.04;
    }

    // Chunky Knit Terracotta Throw Blanket casually draped at foot of bed
    const matKnit = new THREE.MeshStandardMaterial({
      map: G.knitTex.map,
      bumpMap: G.knitTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.94,
      side: THREE.DoubleSide
    });
    // Tailored Chunky Knit Terracotta Throw Runner (sits cleanly +2.2cm ABOVE duvet with wider side clearance, zero clipping!)
    const throwMesh = new THREE.Mesh(createDrapedDuvet(1.83, 0.44, 0.27, 0.0, 0.022), matKnit);
    throwMesh.position.set(0, 0.618, 0.72);
    throwMesh.rotation.y = 0;
    bedGroup.add(throwMesh);

    // 5 Tailored Layered Pillows (strictly separated Z-planes between headboard -1.005 and duvet cuff -0.45)
    const matPillowSage = new THREE.MeshStandardMaterial({
      map: createFabricTextures({ color: '#8e9688', weaveColor: '#727a6c', repeatX: 3, repeatY: 3 }).map,
      roughness: 0.9
    });
    const matPillowTerracotta = new THREE.MeshStandardMaterial({
      map: createFabricTextures({ color: '#b47455', weaveColor: '#91573c', repeatX: 3, repeatY: 3 }).map,
      roughness: 0.92
    });

    // 2 Large Back Sleeping Pillows (resting flush against velvet headboard, seated on sheetTop)
    const pBackL = new THREE.Mesh(createOrganicPillow(0.72, 0.16, 0.40, 2), matSheet);
    pBackL.position.set(-0.40, 0.715, -0.84);
    pBackL.rotation.set(0.42, 0.03, 0);
    bedGroup.add(pBackL);

    const pBackR = new THREE.Mesh(createOrganicPillow(0.72, 0.16, 0.40, 5), matSheet); G.pBackR = pBackR;
    pBackR.position.set(0.40, 0.715, -0.84);
    pBackR.rotation.set(0.42, -0.03, 0);
    bedGroup.add(pBackR);

    // 2 Front Sage Accent Pillows (cleanly stepped forward, zero intersection with back pillows)
    const pMidL = new THREE.Mesh(createOrganicPillow(0.52, 0.14, 0.32, 8), matPillowSage);
    pMidL.position.set(-0.38, 0.690, -0.66);
    pMidL.rotation.set(0.50, 0.05, 0);
    bedGroup.add(pMidL);

    const pMidR = new THREE.Mesh(createOrganicPillow(0.52, 0.14, 0.32, 12), matPillowSage); G.pMidR = pMidR;
    pMidR.position.set(0.38, 0.690, -0.66);
    pMidR.rotation.set(0.50, -0.05, 0);
    bedGroup.add(pMidR);

    // 1 Center Terracotta Lumbar Cushion (cleanly centered in front of sage pillows, behind duvet cuff)
    const pCenter = new THREE.Mesh(createOrganicPillow(0.50, 0.13, 0.22, 17), matPillowTerracotta);
    pCenter.position.set(0, 0.665, -0.50);
    pCenter.rotation.set(0.55, 0, 0);
    bedGroup.add(pCenter);

    G.setShadow(bedGroup, true, true);

    // =========================================================================
    // 8. NIGHTSTANDS (LEFT & RIGHT) + INTERACTIVE BEDSIDE LAMPS + PROPS
    // =========================================================================
    // (lampShadeMats & interactiveObjects initialized above)

    // Procedural Honed Travertine Stone Texture for Boutique-Hotel Floating Nightstand Top
    function createTravertineTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#e7dfd1'; g.fillRect(0, 0, 256, 256);
      // Soft horizontal linear travertine mineral veins
      for (let i = 0; i < 42; i++) {
        const y = (i * 6.3) % 256;
        g.fillStyle = i % 2 === 0 ? 'rgba(176, 158, 134, 0.14)' : 'rgba(255, 252, 245, 0.18)';
        g.fillRect(0, y, 256, 1.5 + (i % 3));
      }
      for (let p = 0; p < 160; p++) {
        const px = (p * 73) % 256, py = (p * 41) % 256;
        g.fillStyle = 'rgba(130, 114, 94, 0.12)';
        g.fillRect(px, py, 3 + (p % 5), 1.5);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    const matHonedTravertine = new THREE.MeshPhysicalMaterial({
      map: createTravertineTex(),
      roughness: 0.54,
      metalness: 0.0,
      clearcoat: 0.12,
      clearcoatRoughness: 0.58,
      envMapIntensity: 0.32
    });
    const matNsShadowGroove = new THREE.MeshStandardMaterial({ color: 0x1a130f, roughness: 0.85, metalness: 0.0 });
    const matNsOpalMatte = new THREE.MeshPhysicalMaterial({
      color: 0xf7f1e6,
      roughness: 0.24,
      metalness: 0.0,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22,
      envMapIntensity: 0.5
    });

    // Helper: True Curved-Corner Architectural Console Shape (Flat back mounted flush to wall, curved front corners)
    function makeFloatingConsoleShape(w, d, rFront) {
      const s = new THREE.Shape();
      const hw = w / 2, hd = d / 2;
      // In 2D shape (x, y) rotated -PI/2 around X: y = +hd maps to z = -hd (wall), y = -hd maps to z = +hd (front)
      s.moveTo(-hw, hd);
      s.lineTo(hw, hd);
      s.lineTo(hw, -hd + rFront);
      s.quadraticCurveTo(hw, -hd, hw - rFront, -hd);
      s.lineTo(-hw + rFront, -hd);
      s.quadraticCurveTo(-hw, -hd, -hw, -hd + rFront);
      s.lineTo(-hw, hd);
      return s;
    }

    function createNightstand(xPos, hasClock) {
      const ns = new THREE.Group();
      // Wall-mounted floating console flush against back slat wall (z = -2.355 -> -1.955)
      ns.position.set(xPos, 0, -2.155);

      // 1. MONOLITHIC FLOATING CURVED-CORNER WALNUT CONSOLE (Y: 0.375 -> 0.545, ZERO FLOOR LEGS!)
      const bodyShape = makeFloatingConsoleShape(0.56, 0.40, 0.075);
      const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
        depth: 0.155,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.006,
        bevelSegments: 5,
        curveSegments: 24
      });
      const consoleBody = new THREE.Mesh(bodyGeo, G.matWalnut);
      consoleBody.rotation.x = -Math.PI / 2;
      consoleBody.position.y = 0.382;
      ns.add(consoleBody);

      // Recessed Honed Travertine Stone Top Inlay framed inside the curved walnut perimeter lip
      const topInlayShape = makeFloatingConsoleShape(0.528, 0.372, 0.062);
      const topInlayGeo = new THREE.ExtrudeGeometry(topInlayShape, {
        depth: 0.008,
        bevelEnabled: true,
        bevelThickness: 0.002,
        bevelSize: 0.002,
        bevelSegments: 3,
        curveSegments: 22
      });
      const topInlay = new THREE.Mesh(topInlayGeo, matHonedTravertine);
      topInlay.rotation.x = -Math.PI / 2;
      topInlay.position.set(0, 0.540, 0.002);
      ns.add(topInlay);

      // Handleless Push-to-Open Drawer Shadow Groove + Hairline Champagne Brass Accent Strip
      const groove = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.008, 0.006), matNsShadowGroove);
      groove.position.set(0, 0.514, 0.205);
      const brassLine = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.0032, 0.004), G.matBrass);
      brassLine.position.set(0, 0.514, 0.208);
      ns.add(groove, brassLine);

      // Integrated Warm 2700K LED Underglow Strip tucked under the floating console (toggles with room lamps!)
      const underLedMat = new THREE.MeshStandardMaterial({
        color: 0xffe4b8,
        emissive: 0xffa84c,
        emissiveIntensity: 1.25,
        roughness: 0.3
      });
      G.lampShadeMats.push(underLedMat);
      const underLedBar = new THREE.Mesh(createRoundedBox(0.46, 0.006, 0.018, 0.002, 3), underLedMat);
      underLedBar.position.set(0, 0.372, -0.145);
      ns.add(underLedBar);

      // 2. ICONIC SCULPTURAL LOUIS POULSEN PANTHELLA MUSHROOM TABLE LAMP (NO generic cloth cone!)
      const lamp = new THREE.Group();
      lamp.position.set(hasClock ? -0.115 : 0.115, 0.550, -0.025);

      // Continuous sweeping trumpet-flared pedestal stem (40-seg smooth LatheGeometry in champagne brass)
      const trumpetPts = [];
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const y = t * 0.235;
        // Classic Verner Panton trumpet curve: wide circular foot -> slender waist -> gentle upper flare
        const r = 0.015 + 0.064 * Math.pow(1 - t, 2.6) + 0.022 * Math.pow(Math.max(0, t - 0.65) / 0.35, 1.8);
        trumpetPts.push(new THREE.Vector2(r, y));
      }
      const trumpetStem = new THREE.Mesh(new THREE.LatheGeometry(trumpetPts, 40), G.matBrass);
      lamp.add(trumpetStem);

      // Hemispherical Opal-Acrylic Glowing Mushroom Dome (44-seg smooth LatheGeometry)
      const domePts = [];
      for (let i = 0; i <= 22; i++) {
        const a = (i / 22) * (Math.PI * 0.52); // slightly past equator for organic rolled lip
        const r = Math.max(0.001, Math.sin(a) * 0.132);
        const y = 0.218 + Math.cos(a) * 0.114;
        domePts.push(new THREE.Vector2(r, y));
      }
      const shadeMat = new THREE.MeshStandardMaterial({
        color: 0xf9f3e8,
        emissive: 0xffb35c,
        emissiveIntensity: 0.58,
        roughness: 0.26,
        metalness: 0.0,
        envMapIntensity: 0.45,
        side: THREE.DoubleSide
      });
      G.lampShadeMats.push(shadeMat);
      const mushroomDome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 44), shadeMat);
      mushroomDome.userData.action = 'toggleLamps';
      G.interactiveObjects.push(mushroomDome);
      lamp.add(mushroomDome);

      // Inner warm diffuser glow disc under dome + signature brushed-brass top cap nut
      const diffMat = new THREE.MeshStandardMaterial({ color: 0xfff7e6, emissive: 0xffc978, emissiveIntensity: 1.3, roughness: 0.35 });
      G.lampShadeMats.push(diffMat);
      const innerDiff = new THREE.Mesh(new THREE.CircleGeometry(0.115, 32), diffMat);
      innerDiff.rotation.x = Math.PI / 2;
      innerDiff.position.y = 0.224;
      const topCapNut = new THREE.Mesh(new THREE.SphereGeometry(0.011, 18, 18), G.matBrass);
      topCapNut.scale.set(1, 0.58, 1);
      topCapNut.position.y = 0.334;
      lamp.add(innerDiff, topCapNut);

      ns.add(lamp);

      if (hasClock) {
        // RIGHT CONSOLE: Minimalist Circular Loftie/Braun Disc Clock + Flush MagSafe Wireless Pad
        const clkGrp = new THREE.Group();
        clkGrp.position.set(0.115, 0.550, -0.02);
        clkGrp.rotation.y = -0.22;

        // Low walnut architectural cradle base
        const cradle = new THREE.Mesh(createRoundedBox(0.068, 0.014, 0.036, 0.005, 5), G.matWalnut);
        cradle.position.y = 0.007;
        // Circular brushed-brass outer ring + matte-obsidian disc body
        const discRim = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.018, 36), G.matBrass);
        discRim.rotation.x = Math.PI / 2 - 0.12;
        discRim.position.set(0, 0.049, 0);
        const discCore = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.0195, 36), G.matDarkMetal);
        discCore.rotation.x = Math.PI / 2 - 0.12;
        discCore.position.set(0, 0.049, 0);

        // Crisp 512x512 Circular Warm-Ivory Minimalist OLED Face
        const clockCan = makeCanvas(512, 512);
        const cCtx = clockCan.getContext('2d');
        cCtx.fillStyle = '#0d0f14';
        cCtx.beginPath(); cCtx.arc(256, 256, 256, 0, Math.PI * 2); cCtx.fill();
        // Subtle minimalist minute-dot ring
        cCtx.fillStyle = 'rgba(248, 231, 194, 0.22)';
        for (let m = 0; m < 12; m++) {
          const ang = (m / 12) * Math.PI * 2;
          cCtx.beginPath(); cCtx.arc(256 + Math.cos(ang) * 212, 256 + Math.sin(ang) * 212, 5, 0, Math.PI * 2); cCtx.fill();
        }
        cCtx.fillStyle = '#faf0dc';
        cCtx.font = '300 118px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        cCtx.textAlign = 'center';
        cCtx.textBaseline = 'middle';
        cCtx.fillText('21:45', 256, 248);
        cCtx.fillStyle = '#eab308';
        cCtx.font = '600 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        cCtx.fillText('06:30', 256, 336);
        const clkTex = new THREE.CanvasTexture(clockCan);
        clkTex.encoding = THREE.sRGBEncoding;
        const clockFace = new THREE.Mesh(
          new THREE.CircleGeometry(0.040, 36),
          new THREE.MeshBasicMaterial({ map: clkTex })
        );
        clockFace.position.set(0, 0.049, 0.0102);
        clockFace.rotation.x = -0.12;
        clkGrp.add(cradle, discRim, discCore, clockFace);
        ns.add(clkGrp);

        // Flush Inlaid MagSafe Wireless Charging Pad on front-right travertine surface
        const padBase = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.004, 32), G.matDarkMetal);
        padBase.position.set(0.11, 0.552, 0.105);
        const padRing = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0018, 8, 32), G.matBrass);
        padRing.rotation.x = Math.PI / 2;
        padRing.position.set(0.11, 0.5545, 0.105);
        ns.add(padBase, padRing);
      } else {
        // LEFT CONSOLE: Minimalist Art Book + Ceramic Scented Candle + Sculptural Reed Diffuser
        const matPages = new THREE.MeshStandardMaterial({ color: 0xf1ebe0, roughness: 0.92 });
        const artBook = new THREE.Mesh(createRoundedBox(0.165, 0.020, 0.215, 0.003, 5), new THREE.MeshStandardMaterial({ color: 0xd8cfc0, roughness: 0.85 }));
        artBook.position.set(-0.115, 0.560, 0.025);
        artBook.rotation.y = 0.06;
        const artPages = new THREE.Mesh(new THREE.BoxGeometry(0.158, 0.014, 0.206), matPages);
        artPages.position.set(-0.112, 0.560, 0.028);
        artPages.rotation.y = 0.06;
        ns.add(artBook, artPages);

        // Minimalist Matte Ceramic Candle Jar resting on the linen book
        const candleJar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.030, 0.056, 28), matNsOpalMatte);
        candleJar.position.set(-0.115, 0.598, 0.035);
        const candleWax = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.004, 24), new THREE.MeshStandardMaterial({ color: 0xefe3ce, roughness: 0.7 }));
        candleWax.position.set(-0.115, 0.625, 0.035);
        const candleRim = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.002, 8, 28), G.matBrass);
        candleRim.rotation.x = Math.PI / 2; candleRim.position.set(-0.115, 0.626, 0.035);
        ns.add(candleJar, candleWax, candleRim);

        // Sculptural Narrow-Neck Reed Diffuser Bottle + 4 Slender Rattan Reeds
        const diffPts = [
          new THREE.Vector2(0.001, 0.0), new THREE.Vector2(0.026, 0.0),
          new THREE.Vector2(0.030, 0.022), new THREE.Vector2(0.028, 0.058),
          new THREE.Vector2(0.012, 0.078), new THREE.Vector2(0.011, 0.094)
        ];
        const diffBottle = new THREE.Mesh(new THREE.LatheGeometry(diffPts, 28), G.matCeramicTerra);
        diffBottle.position.set(-0.025, 0.550, -0.09);
        ns.add(diffBottle);
        const reedMat = new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.85 });
        [[-0.14, 0.08], [0.16, 0.05], [-0.06, -0.15], [0.11, -0.12]].forEach(([rx, rz]) => {
          const reed = new THREE.Mesh(new THREE.CylinderGeometry(0.0014, 0.0014, 0.145, 6), reedMat);
          reed.position.set(-0.025, 0.648, -0.09);
          reed.rotation.set(rx, 0, rz);
          ns.add(reed);
        });
      }

      G.setShadow(ns, true, true);
      G.roomGroup.add(ns);
    }

    createNightstand(-1.82, false);
    createNightstand(0.72, true);

    // Framed Wall Art above Left/Right sides
    function addFramedArt(x, y, z, rotY, variant) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = rotY;
      const frame = new THREE.Mesh(createRoundedBox(0.58, 0.74, 0.032, 0.008, 2), G.matWalnut);
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(0.52, 0.68),
        new THREE.MeshStandardMaterial({ map: createArtTexture(variant), roughness: 0.35 })
      );
      art.position.z = 0.017;
      g.add(frame, art);
      G.setShadow(g, true, true);
      G.roomGroup.add(g);
    }
    addFramedArt(1.85, 1.85, -G.ROOM_D / 2 + 0.02, 0, 0);

    // =========================================================================
    // 9. REALISTIC WORK DESK + ULTRAWIDE MONITOR + ERGONOMIC CHAIR + SHELVES
    // =========================================================================
    const deskGroup = new THREE.Group(); G.deskGroup = deskGroup;
    deskGroup.position.set(2.35, 0, -0.75);
    deskGroup.rotation.y = -Math.PI / 2;
    G.roomGroup.add(deskGroup);

    // Thick Beveled Walnut Tabletop
    const deskTop = new THREE.Mesh(createRoundedBox(1.56, 0.044, 0.72, 0.014, 3), G.matWalnut);
    deskTop.position.set(0, 0.75, 0);
    deskGroup.add(deskTop);

    // Right Drawer Pedestal
    const deskCab = new THREE.Mesh(createRoundedBox(0.42, 0.66, 0.64, 0.016, 3), G.matWalnut);
    deskCab.position.set(0.52, 0.38, 0);
    deskGroup.add(deskCab);
    [0.57, 0.38, 0.19].forEach((dy) => {
      const df = new THREE.Mesh(createRoundedBox(0.38, 0.165, 0.02, 0.006, 2), G.matWalnut);
      df.position.set(0.52, dy, 0.325);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.01, 0.018), G.matBrass);
      handle.position.set(0.52, dy, 0.342);
      deskGroup.add(df, handle);
    });

    // Left A-Frame Dark Steel Legs
    const legL1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.74, 14), G.matDarkMetal);
    legL1.position.set(-0.68, 0.37, -0.26);
    const legL2 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.74, 14), G.matDarkMetal);
    legL2.position.set(-0.68, 0.37, 0.26);
    const legBar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.54), G.matDarkMetal);
    legBar.position.set(-0.68, 0.16, 0);
    deskGroup.add(legL1, legL2, legBar);

    // =========================================================================
    // PRO-GAMING & CREATOR DUAL-MONITOR BATTLESTATION + 2.1 STUDIO AUDIO SYSTEM
    // =========================================================================
    // Exact deskTop surface height: deskTop.y (0.75) + (h 0.044 + 2*bevel 0.028)/2 = 0.786
    const DESK_SURFACE_Y = 0.786; G.DESK_SURFACE_Y = DESK_SURFACE_Y;

    // 1. UNIFIED XXL EXTENDED GAMING DESK MAT (104 x 42 cm — Covers BOTH Keyboard & Mouse Seamlessly)
    // Built with true XZ-plane rounded ExtrudeGeometry + dedicated top UV-normalized cloth surface + 3D RGB lightguide piping
    function createGamingDeskmatTex() {
      const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
      const g = c.getContext('2d');
      // Deep charcoal micro-weave base
      const bg = g.createLinearGradient(0, 0, 1024, 512);
      bg.addColorStop(0, '#131720');
      bg.addColorStop(0.5, '#171c27');
      bg.addColorStop(1, '#12161f');
      g.fillStyle = bg;
      g.fillRect(0, 0, 1024, 512);

      // Subtle woven fabric micro-grid texture
      g.fillStyle = 'rgba(255, 255, 255, 0.018)';
      for (let y = 0; y < 512; y += 4) {
        g.fillRect(0, y, 1024, 1);
      }

      // Flowing full-width topographic contour waves unifying keyboard + mouse zones
      for (let l = 0; l < 15; l++) {
        g.beginPath();
        g.strokeStyle = l % 3 === 0 ? 'rgba(56, 189, 248, 0.22)' : 'rgba(129, 140, 248, 0.11)';
        g.lineWidth = l % 3 === 0 ? 2.2 : 1.4;
        const yBase = 24 + l * 33;
        for (let x = 0; x <= 1024; x += 16) {
          const y = yBase
            + Math.sin(x * 0.0085 + l * 0.55) * 26
            + Math.cos(x * 0.019 - l * 0.35) * 11;
          if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      }

      // Subtle geometric HUD accent crosshair on mouse glide zone (right side)
      g.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(790, 256, 78, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(790 - 95, 256); g.lineTo(790 - 62, 256);
      g.moveTo(790 + 62, 256); g.lineTo(790 + 95, 256);
      g.moveTo(790, 256 - 95); g.lineTo(790, 256 - 62);
      g.moveTo(790, 256 + 62); g.lineTo(790, 256 + 95);
      g.stroke();

      // Minimalist corner technical spec label
      g.fillStyle = 'rgba(148, 163, 184, 0.34)';
      g.font = 'bold 14px monospace';
      g.fillText('PRO-XL // 1040x420 MICRO-WEAVE', 26, 482);

      // Overlock stitched perimeter border
      g.strokeStyle = 'rgba(148, 163, 184, 0.32)';
      g.lineWidth = 4;
      g.setLineDash([8, 5]);
      g.strokeRect(10, 10, 1004, 492);
      g.setLineDash([]);

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      return tex;
    }

    function createRoundedRectShape2D(w, d, r) {
      const s = new THREE.Shape();
      const hw = w / 2, hd = d / 2;
      s.moveTo(-hw + r, -hd);
      s.lineTo(hw - r, -hd);
      s.quadraticCurveTo(hw, -hd, hw, -hd + r);
      s.lineTo(hw, hd - r);
      s.quadraticCurveTo(hw, hd, hw - r, hd);
      s.lineTo(-hw + r, hd);
      s.quadraticCurveTo(-hw, hd, -hw, hd - r);
      s.lineTo(-hw, -hd + r);
      s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
      return s;
    }

    const matRgbCyan = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const matRgbViolet = new THREE.MeshBasicMaterial({ color: 0x818cf8 });
    const matPadRubber = new THREE.MeshStandardMaterial({ color: 0x0f1218, roughness: 0.92, metalness: 0.05 });
    const matGamingPadTop = new THREE.MeshStandardMaterial({
      map: createGamingDeskmatTex(),
      roughness: 0.86,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });

    const PAD_W = 1.04, PAD_D = 0.42, PAD_R = 0.018, PAD_THICK = 0.0046;
    const PAD_TOP_Y = DESK_SURFACE_Y + PAD_THICK + 0.0014;
    const deskMatGrp = new THREE.Group();
    deskMatGrp.position.set(-0.04, DESK_SURFACE_Y + 0.0005, 0.135);

    // Anti-slip rubber core extruded cleanly upward on XZ plane (no top bevel so top sits strictly at y = PAD_THICK)
    const padShape = createRoundedRectShape2D(PAD_W, PAD_D, PAD_R);
    const padBaseGeo = new THREE.ExtrudeGeometry(padShape, {
      depth: PAD_THICK,
      bevelEnabled: false,
      curveSegments: 16
    });
    padBaseGeo.rotateX(-Math.PI / 2);
    const deskMatBase = new THREE.Mesh(padBaseGeo, matPadRubber);
    deskMatGrp.add(deskMatBase);

    // Clean UV-normalized flat cloth top surface lifted +0.9mm clear of rubber base (100% zero Z-fighting)
    const padTopGeo = new THREE.ShapeGeometry(createRoundedRectShape2D(PAD_W - 0.003, PAD_D - 0.003, PAD_R - 0.0015), 16);
    padTopGeo.rotateX(-Math.PI / 2);
    const ptPos = padTopGeo.attributes.position;
    const ptUv = padTopGeo.attributes.uv;
    for (let i = 0; i < ptPos.count; i++) {
      const u = (ptPos.getX(i) / (PAD_W - 0.003)) + 0.5;
      const v = 1.0 - ((ptPos.getZ(i) / (PAD_D - 0.003)) + 0.5);
      ptUv.setXY(i, u, v);
    }
    ptUv.needsUpdate = true;
    const deskMatTop = new THREE.Mesh(padTopGeo, matGamingPadTop);
    deskMatTop.position.y = PAD_THICK + 0.0009;
    deskMatGrp.add(deskMatTop);

    // True 3D Perimeter Fiber-Optic RGB Lightguide Tube (centripetal curve = zero corner overshoot)
    const edgePts2D = padShape.getSpacedPoints(120);
    edgePts2D.pop();
    const edgePts3D = edgePts2D.map(p => new THREE.Vector3(p.x, PAD_THICK * 0.55, -p.y));
    const rgbCurve = new THREE.CatmullRomCurve3(edgePts3D, true, 'centripetal', 0.1);
    const padRgbTube = new THREE.Mesh(new THREE.TubeGeometry(rgbCurve, 128, 0.0016, 6, true), matRgbCyan);
    deskMatGrp.add(padRgbTube);
    deskGroup.add(deskMatGrp);

    // 2. DUAL-SCREEN GAMING MONITOR SETUP ON ARTICULATED GAS-SPRING MONITOR ARM
    // Heavy-duty C-clamp pole at rear desk edge (frees entire desk surface!)
    const armClamp = new THREE.Mesh(createRoundedBox(0.085, 0.022, 0.075, 0.005, 4), G.matDarkMetal);
    armClamp.position.set(-0.08, DESK_SURFACE_Y + 0.016, -0.31);
    const armPole = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.38, 18), G.matDarkMetal);
    armPole.position.set(-0.08, DESK_SURFACE_Y + 0.19, -0.31);
    const armCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.036, 18), G.matBrass);
    armCollar.position.set(-0.08, DESK_SURFACE_Y + 0.27, -0.31);
    // Twin articulated arms reaching primary & secondary VESA mounts
    const armLeft = new THREE.Mesh(createRoundedBox(0.24, 0.022, 0.024, 0.006, 3), G.matDarkMetal);
    armLeft.position.set(-0.17, DESK_SURFACE_Y + 0.28, -0.25); armLeft.rotation.y = 0.45;
    const armRight = new THREE.Mesh(createRoundedBox(0.32, 0.022, 0.024, 0.006, 3), G.matDarkMetal);
    armRight.position.set(0.08, DESK_SURFACE_Y + 0.28, -0.24); armRight.rotation.y = -0.38;
    deskGroup.add(armClamp, armPole, armCollar, armLeft, armRight);

    // Primary Monitor (27" Frameless Landscape OLED Gaming Display — Center-Left)
    const monPrimaryGrp = new THREE.Group();
    monPrimaryGrp.position.set(-0.22, DESK_SURFACE_Y + 0.29, -0.18);
    monPrimaryGrp.rotation.y = 0.04;
    const monBezel = new THREE.Mesh(createRoundedBox(0.62, 0.355, 0.020, 0.006, 5), G.matDarkMetal);
    const monChin = new THREE.Mesh(new THREE.BoxGeometry(0.612, 0.012, 0.022), new THREE.MeshStandardMaterial({ color: 0x0f1218, roughness: 0.35, metalness: 0.6 }));
    monChin.position.set(0, -0.171, 0.001);
    const monScreenTex = createMonitorTexture();
    const monScreenMat = new THREE.MeshStandardMaterial({
      map: monScreenTex,
      emissiveMap: monScreenTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.78,
      roughness: 0.14
    });
    const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.60, 0.332), monScreenMat);
    monScreen.position.set(0, 0.004, 0.011);
    // Rear ambient RGB bias-lighting strip
    const monBiasLed = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.006), matRgbCyan);
    monBiasLed.position.set(0, 0.02, -0.012);

    // Exact top edge of monBezel: (h 0.355 + 2*bevel 0.012)/2 = 0.1835; Z spans [-0.010, +0.010]
    const MON_TOP_Y = 0.1835;

    // Precision Counterweight Monitor Light Bar (sits cleanly ABOVE & IN FRONT of bezel — zero clipping!)
    const topMountGrp = new THREE.Group();
    const lightBarSaddle = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.005, 0.036), G.matDarkMetal);
    lightBarSaddle.position.set(0, MON_TOP_Y + 0.003, -0.004);
    const lightBarRearWeight = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, 0.044, 16), G.matDarkMetal);
    lightBarRearWeight.rotation.z = Math.PI / 2;
    lightBarRearWeight.position.set(0, MON_TOP_Y - 0.008, -0.024);
    const lightBarFrontArm = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.008, 0.018), G.matDarkMetal);
    lightBarFrontArm.position.set(0, MON_TOP_Y + 0.008, 0.016);
    const lightBarBody = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.42, 18), G.matDarkMetal);
    lightBarBody.rotation.z = Math.PI / 2;
    lightBarBody.position.set(0, MON_TOP_Y + 0.0125, 0.025);
    const lightBarLed = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.003, 0.007), new THREE.MeshBasicMaterial({ color: 0xfff3d6 }));
    lightBarLed.position.set(0, MON_TOP_Y + 0.0045, 0.025);
    topMountGrp.add(lightBarSaddle, lightBarRearWeight, lightBarFrontArm, lightBarBody, lightBarLed);

    // Pro 4K Streaming Webcam (Elgato Facecam / Logitech Brio Style) mounted cleanly atop the saddle
    const webcamGrp = new THREE.Group();
    webcamGrp.position.set(0, MON_TOP_Y + 0.0055, 0.0);
    // Low-profile articulated neck & hinge ball-joint
    const camNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0075, 0.014, 14), G.matDarkMetal);
    camNeck.position.set(0, 0.007, 0.002);
    const camJoint = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 14, 12), G.matBrass);
    camJoint.position.set(0, 0.014, 0.002);
    // Chamfered matte-black camera housing sitting cleanly above monitor bezel
    const camBody = new THREE.Mesh(createRoundedBox(0.068, 0.022, 0.024, 0.0035, 4), G.matDarkMetal);
    camBody.position.set(0, 0.027, 0.004);
    // Multi-element optical lens hood + brushed brass accent ring + coated glass lens
    const camHood = new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.0125, 0.008, 22), new THREE.MeshStandardMaterial({ color: 0x0d1016, roughness: 0.45, metalness: 0.4 }));
    camHood.rotation.x = Math.PI / 2;
    camHood.position.set(0, 0.027, 0.017);
    const camRing = new THREE.Mesh(new THREE.TorusGeometry(0.0102, 0.0014, 10, 24), G.matBrass);
    camRing.position.set(0, 0.027, 0.021);
    const camLensGlass = new THREE.Mesh(
      new THREE.SphereGeometry(0.0082, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshPhysicalMaterial({ color: 0x0b192c, roughness: 0.08, metalness: 0.35, clearcoat: 1.0, clearcoatRoughness: 0.05 })
    );
    camLensGlass.rotation.x = Math.PI / 2;
    camLensGlass.position.set(0, 0.027, 0.0165);
    // Emerald active status LED + privacy shutter tab on top
    const camLed = new THREE.Mesh(new THREE.SphereGeometry(0.0018, 8, 8), new THREE.MeshBasicMaterial({ color: 0x34d399 }));
    camLed.position.set(-0.022, 0.031, 0.0165);
    const camShutterTab = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.003, 0.006), G.matBrass);
    camShutterTab.position.set(0, 0.042, 0.005);
    webcamGrp.add(camNeck, camJoint, camBody, camHood, camRing, camLensGlass, camLed, camShutterTab);
    topMountGrp.add(webcamGrp);

    monPrimaryGrp.add(monBezel, monChin, monScreen, monBiasLed, topMountGrp);
    deskGroup.add(monPrimaryGrp);

    // Secondary Monitor (24" Frameless Vertical Portrait Gaming Telemetry & Chat Screen — Right)
    function createPortraitMonitorTex() {
      const c = document.createElement('canvas'); c.width = 384; c.height = 576;
      const g = c.getContext('2d');
      g.fillStyle = '#090d14'; g.fillRect(0, 0, 384, 576);
      // Top System Telemetry Card (240Hz / RTX / CPU)
      g.fillStyle = '#111827'; g.fillRect(18, 20, 348, 126);
      g.strokeStyle = '#2c2c2e'; g.lineWidth = 2; g.strokeRect(18, 20, 348, 126);
      g.fillStyle = '#38bdf8'; g.font = 'bold 18px monospace'; g.fillText('SYSTEM TELEMETRY', 34, 50);
      g.fillStyle = '#34d399'; g.font = 'bold 34px monospace'; g.fillText('240 FPS', 34, 96);
      g.fillStyle = '#94a3b8'; g.font = '16px monospace'; g.fillText('GPU 56°C · CPU 48°C', 34, 128);
      // Middle Squad Chat / Discord Feed
      g.fillStyle = '#1c1c1e'; g.fillRect(18, 166, 348, 230);
      g.fillStyle = '#818cf8'; g.font = 'bold 16px sans-serif'; g.fillText('# squad-mabar', 34, 196);
      const chats = [
        ['Raka', '#38bdf8', 'Gas ranked malam ini?'],
        ['Nadia', '#f472b6', 'Setup baru auto aim'],
        ['Dimas', '#fbbf24', 'Audio 2.1 nya mantap!'],
        ['Kamu', '#34d399', 'Otw lobby 2 menit']
      ];
      chats.forEach(([u, col, msg], ci) => {
        g.fillStyle = col; g.font = 'bold 15px sans-serif'; g.fillText(u, 34, 234 + ci * 42);
        g.fillStyle = '#e2e8f0'; g.font = '14px sans-serif'; g.fillText(msg, 102, 234 + ci * 42);
      });
      // Bottom Lo-Fi Music Equalizer Widget
      g.fillStyle = '#111827'; g.fillRect(18, 416, 348, 136);
      g.fillStyle = '#f8fafc'; g.font = 'bold 17px sans-serif'; g.fillText('Midnight Kosan Lo-Fi', 34, 450);
      g.fillStyle = '#64748b'; g.font = '14px sans-serif'; g.fillText('Studio 2.1 · 96kHz DAC', 34, 474);
      for (let b = 0; b < 18; b++) {
        const bh = 14 + ((b * 19 + 7) % 36);
        g.fillStyle = b % 2 === 0 ? '#38bdf8' : '#818cf8';
        g.fillRect(34 + b * 17, 534 - bh, 10, bh);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    const monSecGrp = new THREE.Group();
    monSecGrp.position.set(0.24, DESK_SURFACE_Y + 0.30, -0.12);
    monSecGrp.rotation.y = -0.32;
    const mon2Bezel = new THREE.Mesh(createRoundedBox(0.265, 0.43, 0.018, 0.006, 5), G.matDarkMetal);
    const mon2Tex = createPortraitMonitorTex();
    const mon2Screen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.248, 0.408),
      new THREE.MeshStandardMaterial({ map: mon2Tex, emissiveMap: mon2Tex, emissive: 0xffffff, emissiveIntensity: 0.72, roughness: 0.14 })
    );
    mon2Screen.position.set(0, 0.003, 0.010);
    const mon2BiasLed = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.28, 0.006), matRgbViolet);
    mon2BiasLed.position.set(0, 0, -0.011);
    monSecGrp.add(mon2Bezel, mon2Screen, mon2BiasLed);
    deskGroup.add(monSecGrp);

    // 3. CUSTOM 75% GASKET-MOUNT MECHANICAL GAMING KEYBOARD + COILED AVIATOR CABLE + WALNUT WRIST REST
    // Resting flush ON TOP of the unified XXL desk mat (PAD_TOP_Y)
    const kbGroup = new THREE.Group();
    kbGroup.position.set(-0.24, PAD_TOP_Y, 0.12);
    const kbCase = new THREE.Mesh(createRoundedBox(0.34, 0.014, 0.138, 0.004, 4), G.matDarkMetal);
    kbCase.position.set(0, 0.011, 0);
    kbCase.rotation.x = 0.075;
    // Frosted RGB underglow strip along back edge of aluminum case
    const kbRgbBar = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.004, 0.004), matRgbCyan);
    kbRgbBar.position.set(0, 0.014, -0.069);
    kbGroup.add(kbCase, kbRgbBar);

    const matKeyDark = new THREE.MeshStandardMaterial({ color: 0x262b35, roughness: 0.52 });
    const matKeyLight = new THREE.MeshStandardMaterial({ color: 0xd8d3c8, roughness: 0.58 });
    const matKeyAccent = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.44 });
    const matKeyCyan = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.42 });

    // 5-Row Realistic 75% Keycap Layout with Esc Accent, Wide Enter/Shift/Spacebar & Rotary Volume Knob
    const keyRows = [
      { z: -0.048, y: 0.0255, keys: [
        { w: 1, m: matKeyAccent }, { w: 1, m: matKeyDark }, { w: 1, m: matKeyDark }, { w: 1, m: matKeyDark },
        { w: 1, m: matKeyDark }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight },
        { w: 1, m: matKeyLight }, { w: 1, m: matKeyDark }, { w: 1, m: matKeyDark }, { w: 1, m: matKeyDark },
        { w: 1, m: matKeyDark }
      ]},
      { z: -0.024, y: 0.0236, keys: [
        { w: 1, m: matKeyDark }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight },
        { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight },
        { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight },
        { w: 1.8, m: matKeyDark }
      ]},
      { z: 0.000, y: 0.0218, keys: [
        { w: 1.5, m: matKeyDark }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight },
        { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight },
        { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 2.3, m: matKeyCyan }
      ]},
      { z: 0.024, y: 0.0198, keys: [
        { w: 2.0, m: matKeyDark }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight },
        { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight }, { w: 1, m: matKeyLight },
        { w: 1, m: matKeyLight }, { w: 1.8, m: matKeyDark }, { w: 1, m: matKeyAccent }, { w: 1, m: matKeyDark }
      ]},
      { z: 0.048, y: 0.0178, keys: [
        { w: 1.25, m: matKeyDark }, { w: 1.25, m: matKeyDark }, { w: 1.25, m: matKeyDark },
        { w: 5.75, m: matKeyLight },
        { w: 1.1, m: matKeyDark }, { w: 1.0, m: matKeyAccent }, { w: 1.0, m: matKeyAccent }, { w: 1.0, m: matKeyAccent }
      ]}
    ];
    const unitW = 0.0212;
    keyRows.forEach((row) => {
      let curX = -0.154;
      row.keys.forEach((k) => {
        const kw = k.w * unitW - 0.0024;
        const km = new THREE.Mesh(createRoundedBox(kw, 0.0085, 0.0185, 0.0018, 2), k.m);
        km.position.set(curX + kw / 2, row.y, row.z);
        km.rotation.x = 0.075;
        kbGroup.add(km);
        curX += k.w * unitW;
      });
    });
    // Knurled brushed-brass rotary encoder volume knob in top-right corner of 75% board
    const kbKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.011, 0.013, 20), G.matBrass);
    kbKnob.position.set(0.146, 0.027, -0.048);
    kbGroup.add(kbKnob);

    // Coiled Custom Aviator USB-C Cable resting directly on the XXL desk mat
    const coilPts = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const ang = t * Math.PI * 2 * 9;
      coilPts.push(new THREE.Vector3(-0.11 + t * 0.14, 0.009 + Math.sin(ang) * 0.0065, -0.105 + Math.cos(ang) * 0.0065));
    }
    const coilMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 64, 0.0026, 8, false), matKeyDark);
    const aviatorPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.032, 14), G.matChrome);
    aviatorPlug.rotation.z = Math.PI / 2; aviatorPlug.position.set(0.048, 0.009, -0.105);
    const usbLead = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0024, 0.038, 8), matKeyDark);
    usbLead.rotation.x = Math.PI / 2; usbLead.position.set(-0.11, 0.009, -0.085);
    kbGroup.add(coilMesh, aviatorPlug, usbLead);

    deskGroup.add(kbGroup);

    // 4. SCULPTED ERGONOMIC WIRELESS PRO GAMING MOUSE (Sleek One-Piece Silhouette, Zero Rectangular Base Plate)
    const mouseGrp = new THREE.Group();
    mouseGrp.position.set(0.20, PAD_TOP_Y, 0.135);
    mouseGrp.rotation.y = -0.06;
    const matMouseShell = new THREE.MeshPhysicalMaterial({ color: 0x1e232d, roughness: 0.34, metalness: 0.14, clearcoat: 0.28 });
    const matMouseTrim = new THREE.MeshStandardMaterial({ color: 0x11141a, roughness: 0.55, metalness: 0.25 });

    // Organic teardrop lower skirt contoured to the exact ergonomic footprint (no square base!)
    const mLower = new THREE.Mesh(new THREE.CylinderGeometry(0.0285, 0.0265, 0.011, 28), matMouseTrim);
    mLower.scale.set(1.0, 1.0, 1.88);
    mLower.position.set(0, 0.006, 0.002);

    // Smooth continuous ergonomic palm dome blending directly into the contoured skirt
    const mHump = new THREE.Mesh(new THREE.SphereGeometry(0.0295, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.54), matMouseShell);
    mHump.scale.set(0.98, 0.92, 1.85);
    mHump.position.set(0, 0.009, 0.002);

    // Subtle recessed center seam between left & right click zones
    const mSeam = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.006, 0.042), matMouseTrim);
    mSeam.position.set(0, 0.023, -0.030);
    mSeam.rotation.x = 0.28;

    // Glowing cyan scroll wheel + subtle side thumb buttons + DPI indicator dot
    const mWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.0062, 0.0062, 0.0052, 18), matRgbCyan);
    mWheel.rotation.z = Math.PI / 2; mWheel.position.set(0, 0.0265, -0.027);
    const mSide1 = new THREE.Mesh(createRoundedBox(0.003, 0.0035, 0.015, 0.001, 2), G.matBrass);
    mSide1.position.set(-0.0285, 0.015, -0.008);
    const mSide2 = new THREE.Mesh(createRoundedBox(0.003, 0.0035, 0.015, 0.001, 2), G.matBrass);
    mSide2.position.set(-0.0285, 0.015, 0.011);
    const mDpiDot = new THREE.Mesh(new THREE.SphereGeometry(0.002, 8, 8), matRgbCyan);
    mDpiDot.position.set(0, 0.0355, -0.002);

    mouseGrp.add(mLower, mHump, mSeam, mWheel, mSide1, mSide2, mDpiDot);
    deskGroup.add(mouseGrp);

    // Compact Magnetic Mouse Charging Dock on top-right corner of the XXL desk mat
    const dockBody = new THREE.Mesh(createRoundedBox(0.052, 0.020, 0.046, 0.005, 4), G.matDarkMetal);
    dockBody.position.set(0.35, PAD_TOP_Y + 0.015, -0.012);
    dockBody.rotation.y = -0.18;
    const dockRing = new THREE.Mesh(createRoundedBox(0.056, 0.002, 0.050, 0.002, 3), matRgbCyan);
    dockRing.position.set(0.35, PAD_TOP_Y + 0.003, -0.012);
    dockRing.rotation.y = -0.18;
    deskGroup.add(dockBody, dockRing);

    // 5. HI-FI 2.1 STUDIO SOUND SYSTEM (Bi-Amp Nearfield Monitors on Tilted Isolation Stands + DAC + Under-Desk Subwoofer)
    const matWooferCone = new THREE.MeshStandardMaterial({ color: 0xb47b38, roughness: 0.42, metalness: 0.35, side: THREE.DoubleSide });
    const wooferPts = [
      new THREE.Vector2(0.001, 0.006),
      new THREE.Vector2(0.012, 0.006),
      new THREE.Vector2(0.014, 0.001),
      new THREE.Vector2(0.034, 0.010),
      new THREE.Vector2(0.040, 0.013),
      new THREE.Vector2(0.043, 0.009)
    ];
    const wooferConeGeo = new THREE.LatheGeometry(wooferPts, 28);

    [
      { x: -0.64, z: -0.15, rotY: 0.28 },
      { x:  0.50, z: -0.15, rotY: -0.32 }
    ].forEach((sp) => {
      const spkGrp = new THREE.Group();
      spkGrp.position.set(sp.x, DESK_SURFACE_Y, sp.z);
      spkGrp.rotation.y = sp.rotY;

      // 12-degree acoustic foam isolation wedge stand
      const isoPad = new THREE.Mesh(createRoundedBox(0.114, 0.014, 0.136, 0.003, 3), new THREE.MeshStandardMaterial({ color: 0x16181e, roughness: 0.94 }));
      isoPad.position.set(0, 0.010, 0);
      spkGrp.add(isoPad);

      // Tilted Studio Monitor Enclosure (Matte-Black Baffle + Warm Walnut Side Cheeks)
      const cabGrp = new THREE.Group();
      cabGrp.position.set(0, 0.020, 0);
      cabGrp.rotation.x = -0.12;
      const cabCore = new THREE.Mesh(createRoundedBox(0.112, 0.195, 0.132, 0.008, 5), G.matDarkMetal);
      cabCore.position.y = 0.105;
      // Walnut acoustic side panels
      [-0.056, 0.056].forEach((cx) => {
        const cheek = new THREE.Mesh(createRoundedBox(0.008, 0.186, 0.124, 0.003, 3), G.matWalnut);
        cheek.position.set(cx, 0.105, 0);
        cabGrp.add(cheek);
      });
      // Concave Copper-Gold Kevlar Main Woofer + Rubber Surround Ring + Center Dust Cap
      const wCone = new THREE.Mesh(wooferConeGeo, matWooferCone);
      wCone.rotation.x = Math.PI / 2; wCone.position.set(0, 0.075, 0.058);
      const wSurround = new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.0042, 10, 28), G.matDarkMetal);
      wSurround.position.set(0, 0.075, 0.067);
      const wCap = new THREE.Mesh(new THREE.SphereGeometry(0.012, 14, 14), G.matDarkMetal);
      wCap.scale.set(1, 1, 0.45); wCap.position.set(0, 0.075, 0.064);
      // Upper Silk-Dome Tweeter Waveguide
      const twRing = new THREE.Mesh(new THREE.TorusGeometry(0.020, 0.0032, 10, 24), G.matBrass);
      twRing.position.set(0, 0.155, 0.067);
      const twDome = new THREE.Mesh(new THREE.SphereGeometry(0.012, 14, 14), G.matDarkMetal);
      twDome.scale.set(1, 1, 0.5); twDome.position.set(0, 0.155, 0.066);
      // Front Bass-Reflex Port & Tiny Power Indicator LED
      const bassPort = new THREE.Mesh(createRoundedBox(0.064, 0.009, 0.006, 0.003, 2), new THREE.MeshBasicMaterial({ color: 0x050608 }));
      bassPort.position.set(0, 0.022, 0.065);
      const pwrLed = new THREE.Mesh(new THREE.SphereGeometry(0.0024, 8, 8), matRgbCyan);
      pwrLed.position.set(0.038, 0.022, 0.067);

      cabGrp.add(cabCore, wCone, wSurround, wCap, twRing, twDome, bassPort, pwrLed);
      spkGrp.add(cabGrp);
      deskGroup.add(spkGrp);
    });

    // Desktop Brushed-Aluminum DAC / Headphone Amp with Knurled Brass Volume Dial (tucked behind XXL desk mat)
    const dacGrp = new THREE.Group();
    dacGrp.position.set(-0.46, DESK_SURFACE_Y, -0.14);
    const dacBody = new THREE.Mesh(createRoundedBox(0.105, 0.022, 0.085, 0.004, 4), G.matDarkMetal);
    dacBody.position.y = 0.015;
    const dacDial = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.011, 0.014, 20), G.matBrass);
    dacDial.rotation.x = Math.PI / 2; dacDial.position.set(0.028, 0.015, 0.046);
    const dacOled = new THREE.Mesh(new THREE.PlaneGeometry(0.034, 0.013), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    dacOled.position.set(-0.020, 0.015, 0.0432);
    dacGrp.add(dacBody, dacDial, dacOled);
    deskGroup.add(dacGrp);

    // Compact Under-Desk Down-Firing 2.1 Subwoofer (Completes Full Sound System!)
    const subGrp = new THREE.Group();
    subGrp.position.set(-0.44, 0, -0.14);
    const subCab = new THREE.Mesh(createRoundedBox(0.24, 0.27, 0.26, 0.014, 5), G.matDarkMetal);
    subCab.position.y = 0.155;
    const subPort = new THREE.Mesh(createRoundedBox(0.14, 0.022, 0.01, 0.005, 3), new THREE.MeshBasicMaterial({ color: 0x050608 }));
    subPort.position.set(0, 0.055, 0.128);
    const subAccent = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.004, 0.004), G.matBrass);
    subAccent.position.set(0, 0.262, 0.130);
    [[-0.09, -0.10], [0.09, -0.10], [-0.09, 0.10], [0.09, 0.10]].forEach(([fx, fz]) => {
      const sf = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.022, 12), G.matBrass);
      sf.position.set(fx, 0.011, fz);
      subGrp.add(sf);
    });
    subGrp.add(subCab, subPort, subAccent);
    deskGroup.add(subGrp);

    // Sculpted Modern Articulated Architect Desk Lamp (Interactive — shifted slightly right for clean spacing beside 2nd studio speaker)
    const dLamp = new THREE.Group();
    dLamp.position.set(0.66, DESK_SURFACE_Y, -0.20);

    const matLampBlack = new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: 0.32, metalness: 0.72 });
    const matLampInnerGold = new THREE.MeshStandardMaterial({ color: 0xf4cf84, roughness: 0.26, metalness: 0.85, side: THREE.BackSide });
    const dlBulbMat = new THREE.MeshStandardMaterial({ color: 0xeae0c8, emissive: 0xffb85c, emissiveIntensity: 0.85, roughness: 0.3 });
    G.lampShadeMats.push(dlBulbMat);

    // Weighted tiered base + brushed brass collar + touch dimmer indicator
    const dlBaseLower = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.088, 0.016, 28), matLampBlack);
    dlBaseLower.position.y = 0.008;
    const dlBaseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.074, 0.007, 28), G.matBrass);
    dlBaseRing.position.y = 0.019;
    const dlBaseCap = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.068, 0.006, 28), matLampBlack);
    dlBaseCap.position.y = 0.025;
    const dlTouchBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.003, 14), dlBulbMat);
    dlTouchBtn.position.set(-0.036, 0.029, 0.028);
    const dlSocket = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.021, 0.034, 18), matLampBlack);
    dlSocket.position.set(0.012, 0.042, -0.008);
    const dlBasePivot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.032, 16), G.matBrass);
    dlBasePivot.rotation.x = Math.PI / 2;
    dlBasePivot.position.set(0.012, 0.058, -0.008);
    dLamp.add(dlBaseLower, dlBaseRing, dlBaseCap, dlTouchBtn, dlSocket, dlBasePivot);

    // Exact point-to-point strut builder so every arm meets its hinge cleanly
    const _upAxis = new THREE.Vector3(0, 1, 0);
    function addLampStrut(pA, pB, rTop, rBot, mat) {
      const dir = new THREE.Vector3().subVectors(pB, pA);
      const len = dir.length();
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, 14), mat);
      mesh.position.copy(pA).add(pB).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(_upAxis, dir.normalize());
      dLamp.add(mesh);
      return mesh;
    }

    const pBase = new THREE.Vector3(0.012, 0.058, -0.008);
    const pElbow = new THREE.Vector3(0.085, 0.295, -0.045);
    const pWrist = new THREE.Vector3(-0.105, 0.455, 0.062);

    // Twin parallel lower architect rods + brass mid-brace
    [-0.009, 0.009].forEach((off) => {
      const a = pBase.clone().add(new THREE.Vector3(0, 0, off));
      const b = pElbow.clone().add(new THREE.Vector3(0, 0, off));
      addLampStrut(a, b, 0.0055, 0.006, matLampBlack);
    });
    const midLower = pBase.clone().lerp(pElbow, 0.5);
    const dlBrace = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.024, 12), G.matBrass);
    dlBrace.rotation.x = Math.PI / 2;
    dlBrace.position.copy(midLower);
    dLamp.add(dlBrace);

    // Machined elbow hinge + brass tension knob
    const dlElbowDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.032, 18), matLampBlack);
    dlElbowDrum.rotation.x = Math.PI / 2;
    dlElbowDrum.position.copy(pElbow);
    const dlElbowCap = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.038, 16), G.matBrass);
    dlElbowCap.rotation.x = Math.PI / 2;
    dlElbowCap.position.copy(pElbow);
    dLamp.add(dlElbowDrum, dlElbowCap);

    // Tapered upper boom arm + brass wrist knuckle
    addLampStrut(pElbow, pWrist, 0.0065, 0.0085, matLampBlack);
    const dlWristBall = new THREE.Mesh(new THREE.SphereGeometry(0.013, 16, 14), G.matBrass);
    dlWristBall.position.copy(pWrist);
    dLamp.add(dlWristBall);

    // Sculpted Studio Dome Shade Group (oriented cleanly over the desk)
    const dlHeadGroup = new THREE.Group();
    dlHeadGroup.position.copy(pWrist).add(new THREE.Vector3(-0.028, -0.024, 0.018));
    dlHeadGroup.rotation.set(0.24, -0.25, -0.34);

    // Ventilated brass top cap + sleek lathe bell shade
    const dlShadeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.032, 20), G.matBrass);
    dlShadeCap.position.y = 0.052;
    const shadePts = [
      new THREE.Vector2(0.022, 0.044),
      new THREE.Vector2(0.042, 0.034),
      new THREE.Vector2(0.064, 0.012),
      new THREE.Vector2(0.078, -0.022),
      new THREE.Vector2(0.084, -0.056)
    ];
    const dlShadeOuter = new THREE.Mesh(new THREE.LatheGeometry(shadePts, 28), matLampBlack);
    const dlShadeInner = new THREE.Mesh(new THREE.LatheGeometry(shadePts, 24), matLampInnerGold);
    dlShadeInner.scale.set(0.96, 0.99, 0.96);
    const dlRimRing = new THREE.Mesh(new THREE.TorusGeometry(0.083, 0.0032, 10, 28), G.matBrass);
    dlRimRing.rotation.x = Math.PI / 2;
    dlRimRing.position.y = -0.056;

    // Recessed warm LED diffuser lens + glowing bulb core
    const dlDiffuser = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.074, 0.008, 24), dlBulbMat);
    dlDiffuser.position.y = -0.036;
    const dlBulb = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), dlBulbMat);
    dlBulb.scale.set(1.2, 0.65, 1.2);
    dlBulb.position.y = -0.024;

    dlHeadGroup.add(dlShadeCap, dlShadeOuter, dlShadeInner, dlRimRing, dlDiffuser, dlBulb);
    dLamp.add(dlHeadGroup);

    // Make shade, diffuser, and base clickable to toggle lamps
    [dlShadeOuter, dlDiffuser, dlBaseLower].forEach((m) => {
      m.userData.action = 'toggleLamps';
      G.interactiveObjects.push(m);
    });
    deskGroup.add(dLamp);

    // Floating Walnut Shelves above Desk with Books & Ceramic Vases
    [1.62, 2.02].forEach((sy, idx) => {
      const shelf = new THREE.Mesh(createRoundedBox(1.24, 0.034, 0.22, 0.008, 2), G.matWalnut);
      shelf.position.set(-0.05, sy, -0.25);
      deskGroup.add(shelf);

      if (idx === 0) {
        // Row of colorful hardcover books
        const bookColors = [0x3b4d3e, 0xc77d56, 0x2f3b4c, 0xd4c3a3, 0x6b4c3b, 0x475569];
        let bx = -0.56;
        bookColors.forEach((col, bi) => {
          const bw = 0.028 + (bi % 3) * 0.008;
          const bh = 0.19 + (bi % 4) * 0.025;
          const book = new THREE.Mesh(
            createRoundedBox(bw, bh, 0.15, 0.004, 2),
            new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 })
          );
          book.position.set(bx, sy + 0.017 + bh / 2, -0.25);
          deskGroup.add(book);
          bx += bw + 0.005;
        });

        // Sculptural Lathe Ceramic Vase
        const vPts = [
          new THREE.Vector2(0, 0), new THREE.Vector2(0.042, 0),
          new THREE.Vector2(0.068, 0.07), new THREE.Vector2(0.055, 0.15),
          new THREE.Vector2(0.026, 0.21), new THREE.Vector2(0.032, 0.23)
        ];
        const vase = new THREE.Mesh(new THREE.LatheGeometry(vPts, 24), G.matCeramicCream);
        vase.position.set(0.32, sy + 0.017, -0.24);
        deskGroup.add(vase);
      } else {
        // Small framed photo + trailing mini plant pot
        const miniPot = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.11, 20), G.matCeramicTerra);
        miniPot.position.set(-0.38, sy + 0.072, -0.24);
        deskGroup.add(miniPot);
        const leafMat = new THREE.MeshStandardMaterial({ color: 0x3f6242, roughness: 0.55, side: THREE.DoubleSide });
        for (let l = 0; l < 9; l++) {
          const ang = (l / 9) * Math.PI * 2;
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), leafMat);
          leaf.scale.set(1.2, 0.35, 0.8);
          leaf.position.set(-0.38 + Math.cos(ang) * 0.055, sy + 0.135 + (l % 2) * 0.02, -0.24 + Math.sin(ang) * 0.055);
          leaf.rotation.set(0.3, ang, 0.4);
          deskGroup.add(leaf);
        }

        const smallArt = new THREE.Mesh(createRoundedBox(0.24, 0.3, 0.02, 0.005, 2), G.matWalnut);
        smallArt.position.set(0.18, sy + 0.165, -0.28);
        smallArt.rotation.x = -0.1;
        const smallArtImg = new THREE.Mesh(
          new THREE.PlaneGeometry(0.2, 0.26),
          new THREE.MeshStandardMaterial({ map: createArtTexture(1), roughness: 0.4 })
        );
        smallArtImg.position.set(0.18, sy + 0.165, -0.268);
        smallArtImg.rotation.x = -0.1;
        deskGroup.add(smallArt, smallArtImg);
      }
    });

    // Pro Ergonomic Racing Gaming Chair (Carbon Black + Crimson Accent, 4D Armrests, Neck & Lumbar Pillows)
    const chair = new THREE.Group(); G.chair = chair;
    chair.position.set(-0.14, 0, 0.62);
    chair.rotation.y = Math.PI;

    const matGameBlack = new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.48, metalness: 0.08 });
    const matGameCarbon = new THREE.MeshStandardMaterial({ color: 0x262a33, roughness: 0.56, metalness: 0.14 });
    const matGameRed = new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.38, metalness: 0.12 });
    const matGameTrim = new THREE.MeshStandardMaterial({ color: 0x121418, roughness: 0.32, metalness: 0.55 });

    // Heavy-duty 5-star racing wheelbase with dual-wheel casters
    const gasCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.06, 18), matGameTrim);
    gasCenter.position.y = 0.088;
    const gasSleeve1 = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.034, 0.11, 18), matGameTrim);
    gasSleeve1.position.y = 0.165;
    const gasSleeve2 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.10, 16), matGameTrim);
    gasSleeve2.position.y = 0.255;
    const gasPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 16), G.matChrome);
    gasPiston.position.y = 0.335;
    chair.add(gasCenter, gasSleeve1, gasSleeve2, gasPiston);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spokeGroup = new THREE.Group();
      spokeGroup.rotation.y = a;

      // Tapered sloped racing star leg
      const spoke = new THREE.Mesh(createRoundedBox(0.034, 0.024, 0.28, 0.008, 2), matGameTrim);
      spoke.position.set(0, 0.078, 0.145);
      spoke.rotation.x = 0.08;
      // Sporty crimson foot grip pad at tip of each leg
      const footTip = new THREE.Mesh(createRoundedBox(0.030, 0.008, 0.055, 0.003, 2), matGameRed);
      footTip.position.set(0, 0.081, 0.255);
      footTip.rotation.x = 0.08;
      // Dual caster wheel assembly
      const casterStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.026, 10), G.matChrome);
      casterStem.position.set(0, 0.052, 0.275);
      const casterHood = new THREE.Mesh(createRoundedBox(0.038, 0.022, 0.044, 0.006, 2), matGameTrim);
      casterHood.position.set(0, 0.040, 0.275);
      [-0.014, 0.014].forEach((wx) => {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.012, 16), matGameTrim);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(wx, 0.026, 0.275);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.013, 14), matGameRed);
        rim.rotation.z = Math.PI / 2;
        rim.position.set(wx, 0.026, 0.275);
        spokeGroup.add(wheel, rim);
      });
      spokeGroup.add(spoke, footTip, casterStem, casterHood);
      chair.add(spokeGroup);
    }

    // Under-seat tilt mechanism + height adjustment lever
    const tiltBox = new THREE.Mesh(createRoundedBox(0.18, 0.055, 0.20, 0.01, 2), matGameTrim);
    tiltBox.position.set(0, 0.395, -0.01);
    const tiltKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.020, 0.05, 14), matGameTrim);
    tiltKnob.position.set(0, 0.355, 0.07);
    const leverRod = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.14, 10), G.matChrome);
    leverRod.rotation.z = Math.PI / 2;
    leverRod.position.set(0.14, 0.395, 0.02);
    const leverPaddle = new THREE.Mesh(createRoundedBox(0.055, 0.012, 0.026, 0.004, 2), matGameRed);
    leverPaddle.position.set(0.215, 0.395, 0.02);
    chair.add(tiltBox, tiltKnob, leverRod, leverPaddle);

    // Contoured Racing Bucket Seat Cushion (keeps top surface at y ~ 0.487 for exact character sit fit)
    const seatBase = new THREE.Mesh(createRoundedBox(0.38, 0.072, 0.47, 0.026, 3), matGameBlack);
    seatBase.position.set(0, 0.45, 0.01);
    const seatCenterPad = new THREE.Mesh(createRoundedBox(0.28, 0.018, 0.39, 0.008, 2), matGameCarbon);
    seatCenterPad.position.set(0, 0.482, 0.02);
    chair.add(seatBase, seatCenterPad);

    // Raised angled thigh side bolsters + crimson racing piping
    [-1, 1].forEach((side) => {
      const bolster = new THREE.Mesh(createRoundedBox(0.088, 0.082, 0.46, 0.028, 3), matGameBlack);
      bolster.position.set(side * 0.212, 0.472, 0.008);
      bolster.rotation.z = -side * 0.22;
      const seatStripe = new THREE.Mesh(createRoundedBox(0.018, 0.022, 0.40, 0.007, 2), matGameRed);
      seatStripe.position.set(side * 0.175, 0.502, 0.015);
      seatStripe.rotation.z = -side * 0.22;
      // Recline hinge shroud connecting seat to backrest
      const hingeCover = new THREE.Mesh(createRoundedBox(0.032, 0.14, 0.095, 0.012, 2), matGameTrim);
      hingeCover.position.set(side * 0.255, 0.495, -0.185);
      hingeCover.rotation.x = -0.18;
      chair.add(bolster, seatStripe, hingeCover);
    });

    // High-Back Sculpted Racing Backrest Group (reclined ~8 deg backward)
    const backGroup = new THREE.Group();
    backGroup.position.set(0, 0.48, -0.20);
    backGroup.rotation.x = -0.13;
    chair.add(backGroup);

    // Lower + mid spine core (slightly tapered waist to upper torso)
    const backLower = new THREE.Mesh(createRoundedBox(0.34, 0.36, 0.072, 0.024, 3), matGameBlack);
    backLower.position.set(0, 0.21, -0.01);
    const backUpper = new THREE.Mesh(createRoundedBox(0.38, 0.28, 0.072, 0.024, 3), matGameBlack);
    backUpper.position.set(0, 0.48, -0.01);
    const backCenterPanel = new THREE.Mesh(createRoundedBox(0.24, 0.52, 0.018, 0.008, 2), matGameCarbon);
    backCenterPanel.position.set(0, 0.34, 0.026);
    // Sculpted rear carbon spine shell
    const backRearShell = new THREE.Mesh(createRoundedBox(0.30, 0.58, 0.028, 0.012, 2), matGameTrim);
    backRearShell.position.set(0, 0.35, -0.044);
    backGroup.add(backLower, backUpper, backCenterPanel, backRearShell);

    // Side torso & flared shoulder racing wings + crimson accent stripes
    [-1, 1].forEach((side) => {
      const torsoWing = new THREE.Mesh(createRoundedBox(0.088, 0.38, 0.095, 0.026, 3), matGameBlack);
      torsoWing.position.set(side * 0.195, 0.22, 0.016);
      torsoWing.rotation.y = -side * 0.34;
      torsoWing.rotation.z = -side * 0.05;

      const shoulderWing = new THREE.Mesh(createRoundedBox(0.105, 0.25, 0.092, 0.028, 3), matGameBlack);
      shoulderWing.position.set(side * 0.215, 0.47, 0.018);
      shoulderWing.rotation.y = -side * 0.38;
      shoulderWing.rotation.z = side * 0.16;

      const wingStripeLower = new THREE.Mesh(createRoundedBox(0.018, 0.33, 0.022, 0.007, 2), matGameRed);
      wingStripeLower.position.set(side * 0.162, 0.22, 0.054);
      wingStripeLower.rotation.y = -side * 0.34;

      const wingStripeUpper = new THREE.Mesh(createRoundedBox(0.018, 0.21, 0.022, 0.007, 2), matGameRed);
      wingStripeUpper.position.set(side * 0.178, 0.47, 0.056);
      wingStripeUpper.rotation.y = -side * 0.38;
      wingStripeUpper.rotation.z = side * 0.16;

      backGroup.add(torsoWing, shoulderWing, wingStripeLower, wingStripeUpper);
    });

    // Integrated tapered headrest + twin racing harness pass-through grommets
    const headrest = new THREE.Mesh(createRoundedBox(0.24, 0.22, 0.072, 0.026, 3), matGameBlack);
    headrest.position.set(0, 0.67, -0.008);
    const headrestTrim = new THREE.Mesh(createRoundedBox(0.16, 0.022, 0.076, 0.008, 2), matGameRed);
    headrestTrim.position.set(0, 0.77, -0.008);
    backGroup.add(headrest, headrestTrim);

    [-0.068, 0.068].forEach((gx) => {
      const grommet = new THREE.Mesh(createRoundedBox(0.058, 0.044, 0.082, 0.012, 2), matGameTrim);
      grommet.position.set(gx, 0.565, -0.008);
      const grommetRim = new THREE.Mesh(createRoundedBox(0.044, 0.028, 0.086, 0.008, 2), matGameRed);
      grommetRim.position.set(gx, 0.565, -0.008);
      const grommetHole = new THREE.Mesh(createRoundedBox(0.032, 0.016, 0.090, 0.005, 2), matGameTrim);
      grommetHole.position.set(gx, 0.565, -0.008);
      backGroup.add(grommet, grommetRim, grommetHole);
    });

    // Detachable contoured neck pillow + elastic straps
    const neckPillow = new THREE.Mesh(createRoundedBox(0.23, 0.105, 0.065, 0.028, 3), matGameCarbon);
    neckPillow.position.set(0, 0.665, 0.048);
    const neckAccent = new THREE.Mesh(createRoundedBox(0.236, 0.016, 0.028, 0.006, 2), matGameRed);
    neckAccent.position.set(0, 0.665, 0.052);
    backGroup.add(neckPillow, neckAccent);

    // Ergonomic lumbar support cushion
    const lumbarPillow = new THREE.Mesh(createRoundedBox(0.27, 0.135, 0.068, 0.03, 3), matGameCarbon);
    lumbarPillow.position.set(0, 0.155, 0.048);
    const lumbarStripe = new THREE.Mesh(createRoundedBox(0.276, 0.018, 0.026, 0.006, 2), matGameRed);
    lumbarStripe.position.set(0, 0.155, 0.054);
    backGroup.add(lumbarPillow, lumbarStripe);

    // 4D Adjustable Gaming Armrests (clears desk underside y=0.728 cleanly!)
    [-1, 1].forEach((side) => {
      const armMount = new THREE.Mesh(createRoundedBox(0.11, 0.022, 0.042, 0.006, 2), matGameTrim);
      armMount.position.set(side * 0.22, 0.415, 0.01);
      const armPost = new THREE.Mesh(createRoundedBox(0.034, 0.235, 0.044, 0.008, 2), matGameTrim);
      armPost.position.set(side * 0.275, 0.525, 0.01);
      const armBtn = new THREE.Mesh(createRoundedBox(0.010, 0.032, 0.016, 0.003, 2), matGameRed);
      armBtn.position.set(side * 0.294, 0.61, 0.01);
      const armPad = new THREE.Mesh(createRoundedBox(0.082, 0.028, 0.255, 0.011, 2), matGameBlack);
      armPad.position.set(side * 0.278, 0.652, 0.025);
      chair.add(armMount, armPost, armBtn, armPad);
    });

    deskGroup.add(chair);
    G.setShadow(deskGroup, true, true);

    // =========================================================================
    // 10. INTERACTIVE FLOOR-TO-CEILING WARDROBE (WITH CLOTHES & INTERIOR LED!)
    // =========================================================================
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
    function getCachedEnvMap(bucket) {
      if (!envMapCache[bucket]) {
        try {
          envMapCache[bucket] = buildRoomEnvMap(G.renderer, bucket);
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

      if (currentEnvBucket !== modeBucket) {
        currentEnvBucket = modeBucket;
        const nextRT = getCachedEnvMap(modeBucket);
        if (nextRT && nextRT.texture) {
          currentEnvRT = nextRT;
          G.scene.environment = currentEnvRT.texture;
        }
      }

      paintOutsideSky(s.hour);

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

      sunBeamMat.color.copy(_lColA.setHex(s.beamCA).lerp(_lColB.setHex(s.beamCB), s.t));
      sunBeamMat.opacity = s.beamO * curtainFactor;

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
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
    }

    function toggleLamps() {
      state.lampsOn = !state.lampsOn;
      const btn = document.getElementById('btn-toggle-lamps');
      btn.textContent = state.lampsOn ? 'Lampu: ON' : 'Lampu: OFF';
      btn.classList.toggle('active', state.lampsOn);
      updateLampIntensities();
      showToast(state.lampsOn ? 'Lampu kamar & dapur dinyalakan' : 'Lampu kamar & dapur dimatikan');
      if (typeof G.playTone === 'function') G.playTone(state.lampsOn ? 920 : 620, 0.035, 'square', 0.04);
    }

    function toggleWardrobe() {
      state.wardrobeOpen = !state.wardrobeOpen;
      const btn = document.getElementById('btn-toggle-wardrobe');
      btn.textContent = state.wardrobeOpen ? 'Lemari: Buka' : 'Lemari: Tutup';
      btn.classList.toggle('active', state.wardrobeOpen);
      showToast(state.wardrobeOpen ? 'Pintu lemari dibuka' : 'Pintu lemari ditutup');
    }

    function toggleKitchenDoor() {
      state.kitchenDoorOpen = !state.kitchenDoorOpen;
      showToast(state.kitchenDoorOpen ? 'Pintu dapur dibuka — silakan masuk!' : 'Pintu dapur ditutup');
      if (typeof G.playTone === 'function') G.playTone(state.kitchenDoorOpen ? 360 : 260, 0.09, 'triangle', 0.05);
    }

    function toggleStove() {
      if (!state.stoveOn && typeof G.sim !== 'undefined' && G.sim.kwh <= 0) {
        showToast('Listrik mati! Isi token PLN dulu buat nyalain kompor.');
        return;
      }
      state.stoveOn = !state.stoveOn;
      showToast(state.stoveOn ? 'Kompor induksi menyala — siap masak!' : 'Kompor induksi dimatikan');
      if (typeof G.playTone === 'function') G.playTone(state.stoveOn ? 740 : 420, 0.07, 'sine', 0.05);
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
