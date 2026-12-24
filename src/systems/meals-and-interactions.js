// ============================================================================
// Module: src/systems/meals-and-interactions.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import THREE from '../engine/three-globals.js';

export function initMealsAndInteractions(G) {
  // Register hoisted shared functions on G
  G.serveWartegOnTable = serveWartegOnTable;
  G.spawnTableTrash = spawnTableTrash;
  G.removeInteractiveHitbox = removeInteractiveHitbox;
  G.eatNextServedMeal = eatNextServedMeal;
  G.disposeAllTrashToBin = disposeAllTrashToBin;
  G.updateDiegeticPrompt = updateDiegeticPrompt;
  G.syncWin98Tray = syncWin98Tray;
  G.closePcAppWindow = closePcAppWindow;
  G.openPcModal = openPcModal;
  G.closePcModal = closePcModal;
  G.triggerSleep = triggerSleep;
  G.finishNextDay = finishNextDay;
  G.restartSim = restartSim;
  G.triggerFaint = triggerFaint;
  G.triggerNearestInteraction = triggerNearestInteraction;

    const matBinSteel  = new THREE.MeshStandardMaterial({ color: 0x1c1c20, roughness: 0.40, metalness: 0.38 });
    const matBinInner  = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.90, side: THREE.DoubleSide });
    const matBinWalnut = new THREE.MeshStandardMaterial({ color: 0x6b4a33, roughness: 0.50, metalness: 0.04 });
    const matBinBrass  = new THREE.MeshStandardMaterial({ color: 0xc5a065, roughness: 0.28, metalness: 0.78 });
    const matBinChrome = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.22, metalness: 0.85 });

    function buildJapandiPedalBin(worldX, worldZ, rotY) {
      const grp = new THREE.Group();
      grp.position.set(worldX, 0, worldZ);
      grp.rotation.y = rotY;

      const binBase = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.150, 0.020, 28), matBinInner);
      binBase.position.y = 0.010;
      const binOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.154, 0.142, 0.44, 28, 1, true), matBinSteel);
      binOuter.position.y = 0.235;
      const binInnerWall = new THREE.Mesh(new THREE.CylinderGeometry(0.144, 0.134, 0.43, 24, 1, true), matBinInner);
      binInnerWall.position.y = 0.235;
      const binRim = new THREE.Mesh(new THREE.TorusGeometry(0.150, 0.0085, 10, 28), matBinBrass);
      binRim.rotation.x = Math.PI / 2;
      binRim.position.y = 0.455;
      grp.add(binBase, binOuter, binInnerWall, binRim);

      // Hinged Solid Walnut Lid
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.462, -0.150);
      const binLidMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.154, 0.156, 0.024, 28), matBinWalnut);
      binLidMesh.position.set(0, 0.012, 0.150);
      const binLidTrim = new THREE.Mesh(new THREE.TorusGeometry(0.154, 0.0045, 8, 28), matBinBrass);
      binLidTrim.rotation.x = Math.PI / 2;
      binLidTrim.position.set(0, 0.002, 0.150);
      lidPivot.add(binLidMesh, binLidTrim);
      grp.add(lidPivot);

      // Brushed Steel Foot Pedal
      const pedalPivot = new THREE.Group();
      pedalPivot.position.set(0, 0.034, 0.136);
      const binPedal = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.014, 0.060), matBinChrome);
      binPedal.position.set(0, 0, 0.030);
      pedalPivot.add(binPedal);
      grp.add(pedalPivot);

      // Subtle cyan floor ring when trash awaits cleanup
      const beaconMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false
      });
      const beacon = new THREE.Mesh(new THREE.RingGeometry(0.175, 0.210, 28), beaconMat);
      beacon.rotation.x = -Math.PI / 2;
      beacon.position.y = 0.006;
      grp.add(beacon);

      const hit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.62, 12),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.y = 0.31;
      hit.userData.action = 'useTrashBin';
      grp.add(hit);
      G.interactiveObjects.push(hit);
      G.setShadow(grp, true, true);

      return {
        grp, lidPivot, pedalPivot, beaconMat,
        mouthPos: new THREE.Vector3(worldX, 0.51, worldZ),
        lidTarget: 0, lidAngle: 0, lidHoldTimer: 0
      };
    }

    // 2 Aesthetic Japandi Pedal Bins: Bedroom (immediately visible beside delivery mat!) & Kitchen
    const bedroomBin = buildJapandiPedalBin(1.56, 2.16, Math.PI * 0.92);
    G.roomGroup.add(bedroomBin.grp);
    const kitchenBin = buildJapandiPedalBin(1.62, 2.86, -Math.PI * 0.72);
    G.kitchenGroup.add(kitchenBin.grp);
    const allTrashBins = [bedroomBin, kitchenBin];

    // Dining Table Meal & Trash Slots (local inside diningGroup, seated cleanly on open placemats)
    const MEAL_SURFACE_Y = G.TABLE_TOP_Y + 0.016; G.MEAL_SURFACE_Y = MEAL_SURFACE_Y;
    const TABLE_MEAL_SLOTS = [
      { x:  0.275, z: -0.35 },
      { x: -0.275, z: -0.35 },
      { x:  0.255, z: -0.10 },
      { x: -0.255, z: -0.10 }
    ];

    const mealTrashSystem = {
      meals: [],       // { id, type, label, mesh, steam, hit, slotIdx }
      trash: [],       // { id, type, parentGrp, mesh, flies, hit, slotIdx, zone }
      flyingTrash: [], // { mesh, startPos, targetPos, t }
      nextId: 1
    }; G.mealTrashSystem = mealTrashSystem;

    function createBananaLeafTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      const grad = g.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#14532d');
      grad.addColorStop(0.5, '#166534');
      grad.addColorStop(1, '#15803d');
      g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
      // Realistic parallel banana leaf veins
      g.strokeStyle = 'rgba(134, 239, 172, 0.22)';
      g.lineWidth = 1.6;
      for (let i = -256; i < 512; i += 9) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 180, 256); g.stroke();
      }
      // Subtle center midrib
      g.strokeStyle = 'rgba(187, 247, 208, 0.28)';
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function createRiceGrainTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#f8f6ef'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 650; i++) {
        const x = (i * 53) % 256;
        const y = (i * 97) % 256;
        const ang = (i % 12) * 0.52;
        g.save();
        g.translate(x, y);
        g.rotate(ang);
        g.fillStyle = (i % 3 === 0) ? '#ffffff' : ((i % 3 === 1) ? '#edeae0' : '#e5e0d3');
        g.beginPath();
        g.ellipse(0, 0, 5.2, 2.2, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    const _texBananaLeaf = createBananaLeafTex();
    const _texRiceGrain  = createRiceGrainTex();

    function createSteamingWartegMesh() {
      const grp = new THREE.Group();

      // 1. Sculpted Artisan Stoneware Ceramic Plate (LatheGeometry — zero boxy primitives!)
      const platePts = [
        new THREE.Vector2(0.001, 0.002),
        new THREE.Vector2(0.088, 0.002),
        new THREE.Vector2(0.118, 0.011),
        new THREE.Vector2(0.136, 0.023),
        new THREE.Vector2(0.139, 0.026),
        new THREE.Vector2(0.132, 0.028),
        new THREE.Vector2(0.112, 0.016),
        new THREE.Vector2(0.082, 0.009),
        new THREE.Vector2(0.001, 0.008)
      ];
      const plateMat = new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.28, metalness: 0.04 });
      const plateRimMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.42 });
      const plate = new THREE.Mesh(new THREE.LatheGeometry(platePts, 32), plateMat);
      const plateRim = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.0028, 8, 32), plateRimMat);
      plateRim.rotation.x = Math.PI / 2;
      plateRim.position.y = 0.026;
      grp.add(plate, plateRim);

      // 2. Curved Fresh Banana Leaf Liner with Veins
      const leafMat = new THREE.MeshStandardMaterial({
        map: _texBananaLeaf, roughness: 0.48, metalness: 0.05, side: THREE.DoubleSide
      });
      const leafMesh = new THREE.Mesh(new THREE.CircleGeometry(0.108, 28), leafMat);
      leafMesh.rotation.x = -Math.PI / 2;
      leafMesh.position.y = 0.0115;
      grp.add(leafMesh);

      // 3. Fluffy Textured White Rice Mound + Crispy Fried Shallots (Bawang Goreng)
      const riceMat = new THREE.MeshStandardMaterial({ map: _texRiceGrain, roughness: 0.85 });
      const riceMain = new THREE.Mesh(new THREE.SphereGeometry(0.052, 20, 14), riceMat);
      riceMain.scale.set(1.08, 0.64, 1.02);
      riceMain.position.set(-0.034, 0.024, 0.012);
      const riceLobe = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), riceMat);
      riceLobe.scale.set(1.1, 0.56, 0.95);
      riceLobe.position.set(-0.012, 0.021, 0.038);
      grp.add(riceMain, riceLobe);

      // Tiny golden bawang goreng sprinkles on top of rice
      const shallotMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55 });
      [[-0.042, 0.056, 0.018], [-0.028, 0.057, 0.004], [-0.022, 0.054, 0.024], [-0.048, 0.052, 0.002]].forEach(([sx, sy, sz], i) => {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.003, 0.004), shallotMat);
        sh.position.set(sx, sy, sz);
        sh.rotation.y = i * 1.1;
        grp.add(sh);
      });

      // 4. Sculpted Beef Rendang (2 Caramelized Braised Chunks + Glossy Dark Spice Sauce Pool)
      const rendangMat = new THREE.MeshStandardMaterial({ color: 0x431407, roughness: 0.30, metalness: 0.08 });
      const sauceMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.18, metalness: 0.10 });
      const saucePool = new THREE.Mesh(new THREE.CircleGeometry(0.044, 18), sauceMat);
      saucePool.rotation.x = -Math.PI / 2;
      saucePool.position.set(0.044, 0.013, -0.024);
      const rendang1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.027, 1), rendangMat);
      rendang1.scale.set(1.22, 0.68, 0.92);
      rendang1.position.set(0.042, 0.027, -0.028);
      rendang1.rotation.set(0.2, 0.5, 0.1);
      const rendang2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.021, 1), rendangMat);
      rendang2.scale.set(1.15, 0.65, 0.88);
      rendang2.position.set(0.068, 0.024, -0.006);
      rendang2.rotation.set(-0.15, 1.2, 0.2);
      grp.add(saucePool, rendang1, rendang2);

      // 5. Telur Balado (Boiled Egg Half + Golden Yolk + Glossy Red Chili Glaze)
      const eggWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.32 });
      const eggYolkMat  = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42 });
      const baladoMat   = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.22, metalness: 0.06 });
      const eggWhite = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), eggWhiteMat);
      eggWhite.scale.set(1.25, 0.46, 0.92);
      eggWhite.position.set(0.006, 0.020, -0.056);
      eggWhite.rotation.y = 0.4;
      const eggYolk = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), eggYolkMat);
      eggYolk.scale.set(1.0, 0.55, 1.0);
      eggYolk.position.set(0.008, 0.028, -0.056);
      const baladoGlaze = new THREE.Mesh(new THREE.DodecahedronGeometry(0.014, 1), baladoMat);
      baladoGlaze.scale.set(1.3, 0.32, 0.9);
      baladoGlaze.position.set(0.002, 0.030, -0.050);
      grp.add(eggWhite, eggYolk, baladoGlaze);

      // 6. Daun Singkong Rebus + Kuah Gulai Kuning + Vibrant Sambal Ijo
      const singkongMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.62 });
      const gulaiMat    = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.26 });
      const sambalIjoMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.24 });
      const gulaiPool = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), gulaiMat);
      gulaiPool.rotation.x = -Math.PI / 2;
      gulaiPool.position.set(0.044, 0.013, 0.038);
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.015, 0), singkongMat);
        puff.scale.set(1.3, 0.55, 1.0);
        puff.position.set(0.034 + (i % 2) * 0.020, 0.022 + (i % 2) * 0.004, 0.030 + Math.floor(i / 2) * 0.016);
        puff.rotation.y = i * 0.9;
        grp.add(puff);
      }
      const sambalIjo = new THREE.Mesh(new THREE.DodecahedronGeometry(0.015, 1), sambalIjoMat);
      sambalIjo.scale.set(1.25, 0.45, 1.1);
      sambalIjo.position.set(0.002, 0.020, 0.068);
      grp.add(gulaiPool, sambalIjo);

      // 7. Crispy Golden Kerupuk Udang leaning on plate rim
      const kerupukMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.68 });
      const kerupuk = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.028, 0.005, 14), kerupukMat);
      kerupuk.scale.set(1.25, 1.0, 0.85);
      kerupuk.position.set(-0.072, 0.036, -0.052);
      kerupuk.rotation.set(0.45, 0.4, -0.35);
      grp.add(kerupuk);

      // 8. Sculpted Stainless Steel Spoon & Fork beside the plate
      const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.20, metalness: 0.88 });
      const spoonHandle = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.0025, 0.115), steelMat);
      spoonHandle.position.set(0.162, 0.004, 0.020);
      const spoonBowl = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), steelMat);
      spoonBowl.scale.set(0.75, 0.22, 1.35);
      spoonBowl.position.set(0.162, 0.005, -0.048);
      grp.add(spoonHandle, spoonBowl);

      // Subtle warm appetizing overhead glow
      const warmLight = new THREE.PointLight(0xfbbf24, 0.48, 1.0);
      warmLight.position.set(0, 0.22, 0);
      grp.add(warmLight);

      // 4 Soft rising steam wisps
      const steam = [];
      const steamGeo = new THREE.SphereGeometry(0.022, 10, 8);
      for (let i = 0; i < 4; i++) {
        const sMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.34, depthWrite: false });
        const sm = new THREE.Mesh(steamGeo, sMat);
        sm.position.set((i - 1.5) * 0.032, 0.08 + i * 0.04, (i % 2 === 0 ? -0.015 : 0.016));
        grp.add(sm);
        steam.push({ mesh: sm, mat: sMat, phase: i * 1.65, baseX: sm.position.x, baseZ: sm.position.z });
      }

      const hit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.16, 14),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.y = 0.08;
      hit.userData.action = 'eatServedMeal';
      grp.add(hit);
      G.interactiveObjects.push(hit);

      return { grp, steam, hit };
    }

    function createTrashPropMesh(type) {
      const grp = new THREE.Group();
      if (type === 'warteg') {
        const kMat = new THREE.MeshStandardMaterial({ color: 0xb88b5a, roughness: 0.90 });
        const stainMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.75 });
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.030, 0.15), kMat);
        base.position.y = 0.015;
        const stain = new THREE.Mesh(new THREE.CircleGeometry(0.038, 12), stainMat);
        stain.rotation.x = -Math.PI / 2;
        stain.position.set(0.018, 0.031, 0.006);
        const lid = new THREE.Mesh(new THREE.BoxGeometry(0.196, 0.008, 0.146), kMat);
        lid.position.set(0, 0.056, -0.068);
        lid.rotation.x = -0.95;
        grp.add(base, stain, lid);
      } else if (type === 'mie') {
        const cupMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.55 });
        const bandMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.50 });
        const foilMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35, metalness: 0.4 });
        const stickMat = new THREE.MeshStandardMaterial({ color: 0xd6b48a, roughness: 0.8 });
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.038, 0.108, 16), cupMat);
        cup.position.y = 0.054;
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.043, 0.046, 16), bandMat);
        band.position.y = 0.064;
        const peeledLid = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.004, 14), foilMat);
        peeledLid.position.set(0.026, 0.114, -0.014);
        peeledLid.rotation.z = -0.78;
        const st1 = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.0022, 0.165, 6), stickMat);
        st1.position.set(-0.012, 0.112, 0);
        st1.rotation.z = 1.48;
        grp.add(cup, band, peeledLid, st1);
      } else {
        // Used takeaway coffee cup with sleeve & lid
        const cupMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.60 });
        const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x78553a, roughness: 0.86 });
        const darkMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.5 });
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.034, 0.112, 16), cupMat);
        cup.position.y = 0.056;
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.0445, 0.039, 0.050, 16), sleeveMat);
        sleeve.position.y = 0.058;
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.005, 16), darkMat);
        rim.position.y = 0.112;
        grp.add(cup, sleeve, rim);
      }

      // 2 Animated fruit flies (visible when cleanliness < 75)
      const flies = [];
      const flyGeo = new THREE.SphereGeometry(0.0055, 6, 6);
      const flyMat = new THREE.MeshBasicMaterial({ color: 0x18181b });
      for (let i = 0; i < 2; i++) {
        const fm = new THREE.Mesh(flyGeo, flyMat);
        fm.visible = false;
        grp.add(fm);
        flies.push({ mesh: fm, phase: i * 3.1 + Math.random() * 2, rad: 0.075 + i * 0.032 });
      }

      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.18, 0.22),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.y = 0.08;
      hit.userData.action = 'cleanTableTrash';
      grp.add(hit);
      G.interactiveObjects.push(hit);

      return { grp, flies, hit };
    }

    function pickFreeTableSlot() {
      const used = new Set([
        ...mealTrashSystem.meals.map(m => m.slotIdx),
        ...mealTrashSystem.trash.filter(t => t.zone === 'kitchen').map(t => t.slotIdx)
      ]);
      for (let i = 0; i < TABLE_MEAL_SLOTS.length; i++) {
        if (!used.has(i)) return i;
      }
      return Math.floor(Math.random() * TABLE_MEAL_SLOTS.length);
    }

    function serveWartegOnTable(silent = false) {
      const slotIdx = pickFreeTableSlot();
      const slot = TABLE_MEAL_SLOTS[slotIdx];
      const built = createSteamingWartegMesh();
      built.grp.position.set(slot.x, MEAL_SURFACE_Y, slot.z);
      built.grp.rotation.y = (slotIdx % 2 === 0 ? -0.06 : 0.06);
      G.diningGroup.add(built.grp);
      mealTrashSystem.meals.push({
        id: mealTrashSystem.nextId++,
        type: 'warteg',
        label: 'Nasi Padang Rendang',
        mesh: built.grp,
        steam: built.steam,
        hit: built.hit,
        slotIdx
      });
      if (!silent) G.showToast('Nasi Padang siap di meja dapur [E]');
    }

    function spawnTableTrash() { G.sim.cleanliness = 100; }
    function spawnTableTrash_disabled_v17(type, zone = 'kitchen', silent = false) {
      const built = createTrashPropMesh(type);
      let parentGrp = G.diningGroup;
      let slotIdx = -1;
      if (zone === 'bedroom' && typeof G.deskGroup !== 'undefined') {
        parentGrp = G.deskGroup;
        const bCount = mealTrashSystem.trash.filter(t => t.zone === 'bedroom').length;
        built.grp.position.set(0.62 - bCount * 0.11, G.DESK_SURFACE_Y, 0.20);
        built.grp.rotation.y = 0.35;
      } else {
        slotIdx = pickFreeTableSlot();
        const slot = TABLE_MEAL_SLOTS[slotIdx];
        built.grp.position.set(slot.x + (Math.random() - 0.5) * 0.04, MEAL_SURFACE_Y, slot.z + (Math.random() - 0.5) * 0.04);
        built.grp.rotation.y = (Math.random() - 0.5) * 0.6;
      }
      parentGrp.add(built.grp);
      mealTrashSystem.trash.push({
        id: mealTrashSystem.nextId++,
        type,
        parentGrp,
        mesh: built.grp,
        flies: built.flies,
        hit: built.hit,
        slotIdx,
        zone
      });
      if (!silent) {
        G.sim.cleanliness = Math.max(0, G.sim.cleanliness - 16);
        G.updateSimHUD();
      }
    }

    function removeInteractiveHitbox(hitMesh) {
      const idx = G.interactiveObjects.indexOf(hitMesh);
      if (idx !== -1) G.interactiveObjects.splice(idx, 1);
    }

    function eatNextServedMeal() {
      if (!mealTrashSystem.meals.length) return;
      if (G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active) return;
      const m = mealTrashSystem.meals.pop();
      G.startKitchenCutscene('padang', false, m);
    }

    function disposeAllTrashToBin() {
      if (!mealTrashSystem.trash.length) {
        const nearestBin = G.charCtrl.pos.z > 2.48 ? kitchenBin : bedroomBin;
        nearestBin.lidTarget = 1.15;
        nearestBin.lidHoldTimer = 0.7;
        G.playTone(260, 0.07, 'triangle', 0.05);
        G.showToast('Tempat sampah bersih! Kamar sudah rapi (Kebersihan ' + Math.round(G.sim.cleanliness) + '%).');
        return;
      }

      const count = mealTrashSystem.trash.length;
      let delayIdx = 0;

      while (mealTrashSystem.trash.length > 0) {
        const item = mealTrashSystem.trash.pop();
        removeInteractiveHitbox(item.hit);
        if (item.flies) item.flies.forEach(f => { f.mesh.visible = false; });

        const startWorld = new THREE.Vector3();
        item.mesh.getWorldPosition(startWorld);
        item.parentGrp.remove(item.mesh);
        item.mesh.position.copy(startWorld);
        G.scene.add(item.mesh);

        // Route bedroom trash -> bedroom pedal bin, kitchen trash -> kitchen pedal bin!
        const targetBin = (item.zone === 'bedroom') ? bedroomBin : kitchenBin;
        targetBin.lidTarget = 1.28;
        targetBin.lidHoldTimer = 1.05 + delayIdx * 0.15;

        mealTrashSystem.flyingTrash.push({
          mesh: item.mesh,
          startPos: startWorld,
          targetPos: targetBin.mouthPos.clone(),
          t: -delayIdx * 0.14
        });
        delayIdx++;
      }

      G.playTone(320, 0.07, 'triangle', 0.055);
      setTimeout(() => G.playTone(660, 0.09, 'sine', 0.06), 120);

      G.sim.cleanliness = 100;
      G.sim.mood = Math.min(100, G.sim.mood + Math.min(10, 3 + count * 2));
      G.updateSimHUD();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
      G.showToast(`${count} sampah dibuang · Bersih 100%`);
    }

    function initStarterMealsAndTrash() {
      // Immediate Day-1 visual presence: 1 used coffee cup on bedroom desk + 1 steaming Nasi Warteg & 1 used noodle cup in kitchen!
      spawnTableTrash('kopi', 'bedroom', true);
      serveWartegOnTable(true);
      spawnTableTrash('mie', 'kitchen', true);
      G.sim.cleanliness = 74;
    }

    function clearMealsAndTrash() {
      mealTrashSystem.meals.forEach(m => { removeInteractiveHitbox(m.hit); G.diningGroup.remove(m.mesh); });
      mealTrashSystem.meals = [];
      mealTrashSystem.trash.forEach(t => { removeInteractiveHitbox(t.hit); t.parentGrp.remove(t.mesh); });
      mealTrashSystem.trash = [];
      mealTrashSystem.flyingTrash.forEach(f => G.scene.remove(f.mesh));
      mealTrashSystem.flyingTrash = [];
      allTrashBins.forEach(b => { b.lidTarget = 0; b.lidHoldTimer = 0; });
    }

    function tickMealAndTrashSystem(dt) {
      const now = performance.now() * 0.001;

      // 1. Rising warm steam wisps on served meals
      for (let i = 0; i < mealTrashSystem.meals.length; i++) {
        const m = mealTrashSystem.meals[i];
        for (let j = 0; j < m.steam.length; j++) {
          const s = m.steam[j];
          const cyc = ((now * 0.58 + s.phase) % 1);
          s.mesh.position.set(
            s.baseX + Math.sin(now * 2.2 + s.phase) * 0.018,
            0.07 + cyc * 0.24,
            s.baseZ + Math.cos(now * 2.0 + s.phase) * 0.014
          );
          const sc = 0.72 + cyc * 1.25;
          s.mesh.scale.set(sc, sc, sc);
          s.mat.opacity = Math.sin(cyc * Math.PI) * 0.36;
        }
      }

      // 2. Animated fruit flies when room cleanliness < 75
      const showFlies = G.sim.cleanliness < 75 && mealTrashSystem.trash.length > 0;
      for (let i = 0; i < mealTrashSystem.trash.length; i++) {
        const tr = mealTrashSystem.trash[i];
        if (!tr.flies) continue;
        for (let j = 0; j < tr.flies.length; j++) {
          const f = tr.flies[j];
          f.mesh.visible = showFlies;
          if (showFlies) {
            const ang = now * 5.2 + f.phase;
            f.mesh.position.set(
              Math.cos(ang) * f.rad,
              0.14 + Math.sin(ang * 1.7) * 0.04,
              Math.sin(ang * 1.1) * f.rad
            );
          }
        }
      }

      // 3. Parabolic arc flying trash straight into the open Pedal Bin
      for (let i = mealTrashSystem.flyingTrash.length - 1; i >= 0; i--) {
        const ft = mealTrashSystem.flyingTrash[i];
        ft.t += dt;
        if (ft.t < 0) continue;
        const k = Math.min(1, ft.t / 0.62);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        ft.mesh.position.set(
          THREE.MathUtils.lerp(ft.startPos.x, ft.targetPos.x, e),
          THREE.MathUtils.lerp(ft.startPos.y, ft.targetPos.y, e) + Math.sin(k * Math.PI) * 0.65,
          THREE.MathUtils.lerp(ft.startPos.z, ft.targetPos.z, e)
        );
        ft.mesh.rotation.x += dt * 7.5;
        ft.mesh.rotation.y += dt * 6.0;
        const sc = THREE.MathUtils.lerp(1.0, 0.30, e);
        ft.mesh.scale.set(sc, sc, sc);
        if (k >= 1) {
          G.scene.remove(ft.mesh);
          mealTrashSystem.flyingTrash.splice(i, 1);
          G.playTone(210, 0.06, 'sine', 0.065);
        }
      }

      // 4. Smooth damped walnut lid, steel foot pedal & floor beacon for both bins
      const hasTrash = mealTrashSystem.trash.length > 0;
      for (let i = 0; i < allTrashBins.length; i++) {
        const b = allTrashBins[i];
        if (b.lidHoldTimer > 0) {
          b.lidHoldTimer = Math.max(0, b.lidHoldTimer - dt);
          if (b.lidHoldTimer === 0) {
            b.lidTarget = 0;
            G.playTone(155, 0.05, 'triangle', 0.04);
          }
        }
        b.lidAngle = THREE.MathUtils.lerp(b.lidAngle, b.lidTarget, Math.min(1, dt * 11));
        b.lidPivot.rotation.x = -b.lidAngle;
        b.pedalPivot.rotation.x = b.lidAngle * 0.22;
        b.beaconMat.opacity = hasTrash ? (0.24 + Math.sin(now * 4.5) * 0.16) : 0;
      }
    }

    // v17.0: Starter trash disabled (clean 3D safe house).

    // World Interactables for Diegetic [E] Prompt
    const worldInteractables = [
      { id: 'pc',       label: 'Duduk & Pakai PC', pos: new THREE.Vector3(1.85, 1.18, -0.82), radius: 1.55 },
      { id: 'bed',      label: 'Tidur',       pos: new THREE.Vector3(-0.55, 0.92, -0.25), radius: 1.55 },
      { id: 'curtain',     label: 'Gorden',           pos: new THREE.Vector3(-2.3, 1.35, -0.2),   radius: 1.5 },
      { id: 'kitchenDoor', label: 'Pintu Dapur',      pos: new THREE.Vector3(-0.55, 1.18, 2.48),  radius: 1.45 },
      { id: 'lightSwitch', label: 'Saklar Lampu',     pos: new THREE.Vector3(0.16, 1.24, 2.48),   radius: 1.28 },
      { id: 'stove',       label: 'Kompor Induksi',   pos: new THREE.Vector3(2.04, 1.05, 4.10),   radius: 1.45 },
      { id: 'fridge',      label: 'Buka Kulkas',      pos: new THREE.Vector3(2.02, 1.25, 6.18),   radius: 1.55 },
      { id: 'coffeeBar',   label: 'Seduh Kopi Kafe',  pos: new THREE.Vector3(-1.98, 1.12, 4.18),  radius: 1.50 },
      { id: 'plnMeter',    label: 'Meteran PLN',      pos: new THREE.Vector3(-1.48, 1.52, 2.32),  radius: 1.75 },
      { id: 'servedMeal',  label: 'Santap Makanan',   pos: new THREE.Vector3(0.18, 0.92, 4.58),   radius: 1.65 },
      { id: 'exitKosDoor', label: 'Keluar ke Jalan 100m', pos: new THREE.Vector3(0.74, 1.12, 2.28), radius: 1.65 }
    ];

    const worldPromptEl = document.getElementById('world-prompt');
    const worldPromptText = document.getElementById('world-prompt-text');
    const btnInteractEl = document.getElementById('btn-interact');
    const _projVec = new THREE.Vector3();

    function updateDiegeticPrompt() {
      if (!G.charCtrl.root || G.sim.paused || G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active || (typeof G.vehicleState !== 'undefined' && G.vehicleState.riding)) {
        worldPromptEl.style.display = 'none';
        btnInteractEl.classList.remove('highlight');
        return;
      }
      let best = null;
      let bestDist = Infinity;
      const inStreet = (typeof G.streetWorld !== 'undefined' && G.streetWorld.zone === 'street');
      const activeList = inStreet ? G.streetWorld.interactables : worldInteractables;
      for (let i = 0; i < activeList.length; i++) {
        const obj = activeList[i];
        if (!inStreet) {
          if (obj.id === 'deliveryMat') continue;
          if (obj.id === 'servedMeal' && mealTrashSystem.meals.length === 0) continue;
          if (obj.id === 'tableTrash' && (mealTrashSystem.trash.length === 0 || mealTrashSystem.meals.length > 0)) continue;
        }
        const d = Math.hypot(G.charCtrl.pos.x - obj.pos.x, G.charCtrl.pos.z - obj.pos.z);
        if (d < obj.radius && d < bestDist) {
          bestDist = d;
          best = obj;
        }
      }
      G.sim.nearestObj = best;
      if (best) {
        _projVec.copy(best.pos).project(G.camera);
        if (_projVec.z < 1) {
          const sx = (_projVec.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-_projVec.y * 0.5 + 0.5) * window.innerHeight;
          worldPromptEl.style.left = THREE.MathUtils.clamp(sx, 80, window.innerWidth - 80) + 'px';
          worldPromptEl.style.top = THREE.MathUtils.clamp(sy, 90, window.innerHeight - 100) + 'px';
          if (best.id === 'kitchenDoor') {
            worldPromptText.textContent = G.state.kitchenDoorOpen ? 'Tutup Pintu Dapur' : 'Buka Pintu Dapur';
          } else if (best.id === 'lightSwitch') {
            worldPromptText.textContent = G.state.lampsOn ? 'Matikan Lampu' : 'Nyalakan Lampu';
          } else if (best.id === 'stove') {
            worldPromptText.textContent = G.state.stoveOn ? 'Matikan Kompor' : 'Nyalakan Kompor';
          } else if (best.id === 'servedMeal') {
            const topM = mealTrashSystem.meals[mealTrashSystem.meals.length - 1];
            worldPromptText.textContent = `Santap ${topM.label}`;
          } else if (best.id === 'tableTrash') {
            worldPromptText.textContent = `Bersihkan Sampah (${mealTrashSystem.trash.length} item)`;
          } else if (best.id === 'trashBin' || best.id === 'bedroomBin') {
            worldPromptText.textContent = mealTrashSystem.trash.length > 0
              ? `Buang ${mealTrashSystem.trash.length} Sampah ke Tong`
              : `Tempat Sampah (Bersih)`;
          } else if (best.id === 'plnMeter') {
            const unred = G.sim.tokenReceipts.filter(r => !r.used).length;
            worldPromptText.textContent = unred > 0
              ? `Input Token PLN (${unred} struk)`
              : `Meteran PLN (${G.sim.kwh.toFixed(1)} kWh)`;
          } else {
            worldPromptText.textContent = best.label;
          }
          worldPromptEl.style.display = 'inline-flex';
          btnInteractEl.classList.add('highlight');
          return;
        }
      }
      worldPromptEl.style.display = 'none';
      btnInteractEl.classList.remove('highlight');
    }

    const WIN_APP_TITLES = {
      work: 'KosWork Studio — Freelance Workspace'
    };

    function syncWin98Tray() {
      const mEl = document.getElementById('win98-tray-money');
      const cEl = document.getElementById('win98-tray-clock');
      const kEl = document.getElementById('win11-tray-kwh');
      const hcEl = document.getElementById('win11-hero-clock');
      const hsEl = document.getElementById('win11-hero-sub');
      const epEl = document.getElementById('kw-energy-pill');
      const ebEl = document.getElementById('kw-energy-bar');
      const smEl = document.getElementById('kw-side-money');
      const safeMin = Number.isFinite(G.sim.minutes) ? ((Math.floor(G.sim.minutes) % 1440) + 1440) % 1440 : 480;
      const safeMoney = Number.isFinite(G.sim.money) ? Math.max(0, G.sim.money) : 0;
      const safeEarned = Number.isFinite(G.sim.earnedToday) ? Math.max(0, G.sim.earnedToday) : 0;
      const safeKwh = Number.isFinite(G.sim.kwh) ? Math.max(0, G.sim.kwh) : 0;
      const safeEnergy = Number.isFinite(G.sim.energy) ? Math.max(0, Math.min(100, Math.round(G.sim.energy))) : 0;
      const safeMood = Number.isFinite(G.sim.mood) ? Math.max(0, Math.min(100, Math.round(G.sim.mood))) : 0;
      const safeDay = Number.isFinite(G.sim.day) ? Math.max(1, Math.floor(G.sim.day)) : 1;
      const hh = String(Math.floor(safeMin / 60)).padStart(2, '0');
      const mm = String(safeMin % 60).padStart(2, '0');
      const clockStr = hh + ':' + mm;
      if (mEl) mEl.textContent = G.formatRp(safeMoney);
      if (kEl) kEl.textContent = safeKwh.toFixed(1) + ' kWh';
      if (cEl) cEl.textContent = clockStr;
      if (hcEl) hcEl.textContent = clockStr;
      if (hsEl) hsEl.textContent = `KosOS 11 Pro • Hari ke-${safeDay} • Energi ${safeEnergy}%`;
      if (epEl) epEl.textContent = `${safeEnergy}%`;
      if (ebEl) ebEl.style.width = `${safeEnergy}%`;
      if (smEl) smEl.textContent = G.formatRp(safeMoney);
      // Live KosOS 11 Pro status tiles & PLN meter indicator
      if (kEl) {
        kEl.classList.toggle('kwh-ok', safeKwh >= 6);
        kEl.classList.toggle('kwh-warn', safeKwh > 0 && safeKwh < 6);
        kEl.classList.toggle('kwh-crit', safeKwh <= 0);
      }
      const kwEarned = document.getElementById('kw-earned-today');
      if (kwEarned) kwEarned.textContent = G.formatRp(safeEarned);
      const osSub = document.getElementById('os-start-sub');
      if (osSub) osSub.textContent = `Hari ke-${safeDay} • ${clockStr}`;
      const osM = document.getElementById('os-st-money');
      if (osM) osM.textContent = G.formatRp(safeMoney);
      const osK = document.getElementById('os-st-kwh');
      if (osK) osK.textContent = safeKwh.toFixed(1) + ' kWh';
      const osE = document.getElementById('os-st-energy');
      if (osE) osE.textContent = safeEnergy + '%';
      const osMd = document.getElementById('os-st-mood');
      if (osMd) osMd.textContent = safeMood + '%';
    }

    function openPcAppWindow(tabName = 'work') {
      const shell = document.getElementById('win11-shell');
      if (shell) shell.classList.add('win-app-open');
      selectPcTab(tabName);
      const _pcTitleEl = document.getElementById('modal-pc-title');
      if (_pcTitleEl) _pcTitleEl.textContent = WIN_APP_TITLES[tabName] || 'KosOS 11 Pro';
      document.querySelectorAll('[data-tb-app]').forEach((b) => {
        b.classList.toggle('active', b.dataset.tbApp === tabName);
      });
      syncWin98Tray();
    }

    function closePcAppWindow() {
      G.sim.activeJob = null;
      const wl = document.getElementById('work-list');
      const wm = document.getElementById('work-minigame');
      if (wl) wl.style.display = 'flex';
      if (wm) wm.style.display = 'none';
      const shell = document.getElementById('win11-shell');
      if (shell) shell.classList.remove('win-app-open');
      document.querySelectorAll('[data-tb-app]').forEach((b) => b.classList.remove('active'));
      G.playTone(360, 0.05, 'triangle', 0.03);
    }

    function openPcModal(tabName = 'work', title = 'KosOS 11 Pro', isRetroPC = false) {
      if (typeof G.applyV121VisualEnhancements === 'function') G.applyV121VisualEnhancements();
      G.sim.paused = true;
      G.resetJoystick();
      G.charCtrl.keys = {};
      const modalEl = document.getElementById('modal-pc');
      modalEl.classList.toggle('win98-mode', !!isRetroPC);
      const startMenu = document.getElementById('win98-start-menu');
      if (startMenu) startMenu.classList.remove('open');
      const startBtn = document.getElementById('btn-win98-start');
      if (startBtn) startBtn.classList.remove('open');

      // v17.0: Open KosWork Freelance directly when sitting at PC!
      openPcAppWindow('work');
      syncWin98Tray();
      modalEl.classList.add('open');
      if (!isRetroPC) G.playTone(580, 0.08, 'triangle', 0.06);
    }

    function closePcModal() {
      G.sim.paused = false;
      G.sim.activeJob = null;
      const wl = document.getElementById('work-list');
      const wm = document.getElementById('work-minigame');
      if (wl) wl.style.display = 'flex';
      if (wm) wm.style.display = 'none';
      const shell = document.getElementById('win11-shell');
      if (shell) shell.classList.remove('win-app-open');
      document.querySelectorAll('[data-tb-app]').forEach((b) => b.classList.remove('active'));
      const modalEl = document.getElementById('modal-pc');
      const wasRetro = modalEl.classList.contains('win98-mode');
      modalEl.classList.remove('open', 'win98-mode');
      const startMenu = document.getElementById('win98-start-menu');
      if (startMenu) startMenu.classList.remove('open');
      if (wasRetro && G.pcCutscene.active) {
        G.endPcCutsceneAndStandUp();
      }
    }

    function selectPcTab(tabName) {
      const activeTab = 'work';
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === activeTab));
      const card = document.querySelector('#modal-pc .modal-card');
      if (card) card.setAttribute('data-active-app', activeTab);
      const workEl = document.getElementById('tab-work');
      if (workEl) workEl.style.display = 'flex';
      const _pcTitleEl = document.getElementById('modal-pc-title');
      if (_pcTitleEl) _pcTitleEl.textContent = WIN_APP_TITLES.work;
      const tbBadge = document.getElementById('os-titlebar-badge');
      if (tbBadge) tbBadge.className = 'os-tb-badge work';
      const tbMeta = document.getElementById('os-titlebar-meta');
      if (tbMeta) tbMeta.textContent = 'Studio';
      document.querySelectorAll('[data-tb-app]').forEach((b) => {
        b.classList.toggle('active', b.dataset.tbApp === activeTab);
      });
    }

    function canSleepNow() {
      const mins = (((Math.floor(G.sim.minutes || 0)) % 1440) + 1440) % 1440;
      return mins >= 22 * 60 || mins < 6 * 60;
    }
    G.canSleepNow = canSleepNow;

    function triggerSleep() {
      if (!G.sleepCutscene.active && !canSleepNow()) {
        G.playTone(230, 0.08, 'sine', 0.05);
        G.showToast('Tidur mulai jam 22:00');
        return;
      }
      G.sim.paused = true;
      G.resetJoystick();
      G.charCtrl.keys = {};
      G.playTone(360, 0.22, 'sine', 0.07);

      const modalEl = document.getElementById('modal-day');
      const nextRentDay = G.sim.nextRentDay || G.sim.rentCycle || 7;
      const isRentDay = G.sim.day >= nextRentDay;
      const titleEl = document.getElementById('day-modal-title');
      const bodyEl = document.getElementById('day-modal-body');
      const actEl = document.getElementById('day-modal-actions');

      const earned = Math.round(G.sim.earnedToday || 0);
      const spent = Math.round(G.sim.spentToday || 0);
      const net = earned - spent;
      const netSign = net > 0 ? '+' : (net < 0 ? '-' : '');
      const netCls = net >= 0 ? 'is-net-pos' : 'is-net-neg';
      const kpiHtml =
        `<div class="day-kpi-grid">` +
          `<div class="day-kpi is-in"><small>PEMASUKAN</small><strong>+${G.formatRp(earned)}</strong></div>` +
          `<div class="day-kpi is-out"><small>PENGELUARAN</small><strong>-${G.formatRp(spent)}</strong></div>` +
          `<div class="day-kpi ${netCls}"><small>SELISIH</small><strong>${netSign}${G.formatRp(Math.abs(net))}</strong></div>` +
        `</div>`;

      const chipsHtml =
        `<div class="day-chip-row">` +
          `<span class="day-chip is-pln">PLN <b>${G.sim.kwh.toFixed(1)} kWh</b></span>` +
          `<span class="day-chip is-eng">Energi <b>→ 100%</b></span>` +
          `<span class="day-chip is-ac">${G.sim.acOn ? 'AC ON · <b>+12% Mood</b>' : 'AC OFF'}</span>` +
        `</div>`;

      if (isRentDay) {
        if (modalEl) { modalEl.classList.remove('is-recap', 'is-danger'); modalEl.classList.add('is-rent'); }
        titleEl.innerHTML = `<span class="day-head-wrap"><span class="day-recap-badge is-rent">JATUH TEMPO</span><span>Hari ke-${G.sim.day} · Tagihan Sewa</span></span>`;
        const canPay = G.sim.money >= G.sim.rentCost;
        bodyEl.innerHTML =
          kpiHtml +
          `<div class="day-rent-box">` +
            `<div class="day-rent-row"><span>Sewa Mingguan (${G.getActiveDifficulty().shortTag})</span><strong>${G.formatRp(G.sim.rentCost)}</strong></div>` +
            `<div class="day-rent-row"><span>Saldo Tersedia</span><strong class="${canPay ? 'is-ok' : 'is-bad'}">${G.formatRp(G.sim.money)}</strong></div>` +
          `</div>` +
          chipsHtml;
        if (canPay) {
          actEl.innerHTML = '<button id="btn-pay-rent" class="act-pill is-rent">Bayar Sewa &amp; Tidur</button>';
          document.getElementById('btn-pay-rent').addEventListener('click', () => {
            const rentRes = (typeof G.pay === 'function')
              ? G.pay(G.sim.rentCost, { allowed: ['qris', 'cash'], preferred: 'qris', allowSplit: true, label: 'Sewa Kos Mingguan', source: 'rent' })
              : (G.sim.money >= G.sim.rentCost ? ((G.sim.money -= G.sim.rentCost), { ok: true }) : { ok: false });
            if (!rentRes.ok) { G.showToast('Saldo kurang untuk bayar sewa!'); return; }
            const _p = G.getActiveDifficulty();
            const _step = _p.rentStep || 50000;
            const _cap = _p.rentCost + 250000;
            let _rentMsg = 'Sewa kos lunas! Lanjut minggu baru.';
            if (G.sim.rentCost < _cap) {
              G.sim.rentCost = Math.min(_cap, G.sim.rentCost + _step);
              _rentMsg = `Sewa lunas! Tarif minggu depan ${G.formatRp(G.sim.rentCost)}.`;
            }
            G.sim.nextRentDay = G.sim.day + (G.sim.rentCycle || 7);
            finishNextDay(_rentMsg);
          });
        } else {
          actEl.innerHTML = '<button id="btn-restart-sim" class="act-pill is-danger">Uang Kurang · Mulai Ulang</button>';
          document.getElementById('btn-restart-sim').addEventListener('click', () => restartSim(true));
        }
      } else {
        if (modalEl) { modalEl.classList.remove('is-rent', 'is-danger'); modalEl.classList.add('is-recap'); }
        titleEl.innerHTML = `<span class="day-head-wrap"><span class="day-recap-badge">REKAP MALAM</span><span>Hari ke-${G.sim.day}</span></span>`;
        bodyEl.innerHTML =
          kpiHtml +
          chipsHtml +
          `<div class="day-recap-note">Besok pagi bangun jam <b>07:30</b> · Sewa berikutnya <b>Hari ke-${nextRentDay}</b></div>`;
        actEl.innerHTML = '<button id="btn-day-continue" class="act-pill">Bangun Pagi · Hari ' + (G.sim.day + 1) + '</button>';
        document.getElementById('btn-day-continue').addEventListener('click', () => {
          finishNextDay('Selamat pagi! Hari ke-' + (G.sim.day + 1));
        });
      }
      if (modalEl) modalEl.classList.add('open');
    }

    function finishNextDay(msg) {
      G.sim.day += 1;
      if (typeof G.resetMbgFreeQuota === 'function') G.resetMbgFreeQuota();
      G.sim.minutes = 7 * 60 + 30;
      G.sim.energy = 100;
      const bedLv = (G.sim.upgrades && G.sim.upgrades.bed) || 1;
      const hungerLoss = bedLv >= 2 ? 13 : 18;
      const bedMoodBonus = bedLv >= 3 ? 32 : (bedLv === 2 ? 18 : 0);
      G.sim.hunger = Math.max(15, G.sim.hunger - hungerLoss);
      const _comfortBd = typeof G.getRoomComfortBreakdown === 'function' ? G.getRoomComfortBreakdown() : { total: 0 };
      const _decorMoodBonus = Math.min(20, Math.round((_comfortBd.total || 0) * 0.22));
      G.sim.mood = THREE.MathUtils.clamp(G.sim.mood + (G.sim.acOn ? 12 : 4) + bedMoodBonus + _decorMoodBonus, 0, 100);
      if (_decorMoodBonus >= 2 && typeof msg === 'string' && !msg.includes('Mood')) {
        msg += ` · Kamar nyaman (+${_decorMoodBonus} Mood pagi)`;
      }
      if (bedLv >= 3) G.sim.cleanliness = Math.min(100, G.sim.cleanliness + 10);
      G.sim.kwh = Math.max(0, G.sim.kwh - (G.sim.acOn ? 2.2 : 0.8));
      G.sim.jobsToday = 0;
      // Burnout / Sumpek check: staying indoors all day triggers Sumpek next morning
      if (G.sim.wentOutsideToday) {
        G.sim.indoorStreakDays = 0;
        G.sim.burnout = false;
      } else {
        G.sim.indoorStreakDays = (G.sim.indoorStreakDays || 0) + 1;
        if (G.sim.indoorStreakDays >= 1) {
          G.sim.burnout = true;
          msg += ' · Seharian di kamar bikin kepala sumpek! Keluar kos dulu biar mood nggak anjlok.';
        }
      }
      G.sim.wentOutsideToday = false;
      // Weekly Wi-Fi bill due on Day 4, 11, 18...
      if (G.sim.day >= 4 && ((G.sim.day - 4) % 7 === 0) && !G.sim.wifiOverdue) {
        G.sim.wifiOverdue = true;
        msg += ' · Patungan Wi-Fi kos Rp 60rb jatuh tempo!';
        if (typeof G.pushPhoneNotification === 'function') {
          G.pushPhoneNotification({
            app: 'whatup',
            title: 'Ibu Kos (Wi-Fi Kos)',
            desc: 'Mas, patungan Wi-Fi kos Rp 60.000 jatuh tempo nih. Password Ibu ganti dulu sampai lunas ya.',
            footerHint: 'Bayar langsung di menu KosWork PC',
            chatId: 'ibukos'
          });
        }
      }
      if (typeof G.syncKosWorkRigBar === 'function') G.syncKosWorkRigBar();
      if (G.sim.mieToday > 0) G.sim.mieStreakDays = (G.sim.mieStreakDays || 0) + 1;
      else G.sim.mieStreakDays = 0;
      if (window.ShowroomSystem && typeof window.ShowroomSystem.onNextDay === 'function') window.ShowroomSystem.onNextDay();
      if (window.WeatherSystem && typeof window.WeatherSystem.onNextDay === 'function') window.WeatherSystem.onNextDay();
      if (window.SocialSystem && typeof window.SocialSystem.onNextDay === 'function') window.SocialSystem.onNextDay();
      if (typeof G.applyBankDepositDailyInterest === 'function') {
        const depGain = G.applyBankDepositDailyInterest();
        if (depGain > 0) msg += ` · Bunga deposito +${G.formatRp(depGain)}`;
      }
      G.sim.mieToday = 0;
      G.sim.mieWarnedToday = false;
      if ((G.sim.vitaminDays || 0) > 0) {
        G.sim.vitaminDays = Math.max(0, G.sim.vitaminDays - 1);
      }
      if (G.sim.mieStreakDays >= 2 && !G.sim.gastritis) {
        if ((G.sim.vitaminDays || 0) > 0) {
          msg += ' · Imun Kuat cegah Asam Lambung!';
        } else {
          G.sim.gastritis = true;
          msg += ' · Perut perih! Kena Asam Lambung (berobat ke RS Melati Zona 3)';
        }
      }
      if (typeof G.streetCrimeState !== 'undefined' && G.streetCrimeState.heat > 0 && typeof G._setStreetHeat === 'function') { G._setStreetHeat(G.streetCrimeState.heat - 1); }
      if (typeof window.saveHealthState === 'function') window.saveHealthState();
      if (typeof window.syncHealthStatusPill === 'function') window.syncHealthStatusPill();
      G.sim.earnedToday = 0;
      G.sim.spentToday = 0;
      G.sim.paused = false;
      document.getElementById('modal-day').classList.remove('open', 'is-recap', 'is-rent', 'is-danger');
      if (typeof G.triggerDailyRandomEvent === 'function') G.triggerDailyRandomEvent();
      G.syncLightingWithClock();
      G.updateSimHUD();
      if (G.sleepCutscene.active) G.startMorningWakeBlink();
      G.showToast(msg);
    }

    function onPassiveDayAdvance(daysPassed = 1, opts = {}) {
      const steps = Math.max(1, Math.min(30, Math.floor(Number(daysPassed) || 1)));
      const skipHealthStreak = !!(opts && opts.skipHealthStreak);
      for (let d = 0; d < steps; d++) {
        G.sim.day += 1;
        if (!skipHealthStreak) {
          if (G.sim.wentOutsideToday) {
            G.sim.indoorStreakDays = 0;
            G.sim.burnout = false;
          } else {
            G.sim.indoorStreakDays = (G.sim.indoorStreakDays || 0) + 1;
            if (G.sim.indoorStreakDays >= 1) G.sim.burnout = true;
          }
          G.sim.wentOutsideToday = false;
          if ((G.sim.mieToday || 0) > 0) G.sim.mieStreakDays = (G.sim.mieStreakDays || 0) + 1;
          else G.sim.mieStreakDays = 0;
        }
        G.sim.earnedToday = 0;
        G.sim.spentToday = 0;
        G.sim.jobsToday = 0;
        G.sim.mieToday = 0;
        G.sim.mieWarnedToday = false;
        if ((G.sim.vitaminDays || 0) > 0) G.sim.vitaminDays = Math.max(0, G.sim.vitaminDays - 1);
        if (!skipHealthStreak && G.sim.mieStreakDays >= 2 && !G.sim.gastritis) {
          if ((G.sim.vitaminDays || 0) <= 0) G.sim.gastritis = true;
        }
        if (typeof G.resetMbgFreeQuota === 'function') G.resetMbgFreeQuota();
        if (window.ShowroomSystem && typeof window.ShowroomSystem.onNextDay === 'function') window.ShowroomSystem.onNextDay();
        if (window.WeatherSystem && typeof window.WeatherSystem.onNextDay === 'function') window.WeatherSystem.onNextDay();
        if (window.SocialSystem && typeof window.SocialSystem.onNextDay === 'function') window.SocialSystem.onNextDay();
        if (typeof G.applyBankDepositDailyInterest === 'function') G.applyBankDepositDailyInterest();
        if (typeof G.streetCrimeState !== 'undefined' && G.streetCrimeState.heat > 0 && typeof G._setStreetHeat === 'function') {
          G._setStreetHeat(G.streetCrimeState.heat - 1);
        }
        if (G.sim.day >= 4 && ((G.sim.day - 4) % 7 === 0) && !G.sim.wifiOverdue) {
          G.sim.wifiOverdue = true;
          if (typeof G.pushPhoneNotification === 'function') {
            G.pushPhoneNotification({
              app: 'whatup',
              title: 'Ibu Kos (Wi-Fi Kos)',
              desc: 'Mas, patungan Wi-Fi kos Rp 60.000 jatuh tempo nih. Password Ibu ganti dulu sampai lunas ya.',
              footerHint: 'Bayar langsung di menu KosWork PC',
              chatId: 'ibukos'
            });
          }
        }
        const nextRent = G.sim.nextRentDay || G.sim.rentCycle || 7;
        if (G.sim.day > nextRent && typeof G.pushPhoneNotification === 'function') {
          G.pushPhoneNotification({
            app: 'whatup',
            title: 'Ibu Kos (Sewa Jatuh Tempo)',
            desc: `Sewa kos ${G.formatRp(G.sim.rentCost)} sudah jatuh tempo! Pulang tidur untuk bayar sewa ya.`,
            footerHint: 'Tidur di kasur untuk pelunasan',
            chatId: 'ibukos'
          });
        }
      }
      if (typeof window.saveHealthState === 'function') window.saveHealthState();
      if (typeof window.syncHealthStatusPill === 'function') window.syncHealthStatusPill();
      if (typeof G.syncKosWorkRigBar === 'function') G.syncKosWorkRigBar();
    }
    G.onPassiveDayAdvance = onPassiveDayAdvance;

    function restartSim(openDiff = true) {
      const preset = G.getActiveDifficulty();
      // Close any active overlays/modals & exit 2D street cleanly before resetting state
      if (typeof G.closePaymentPicker === 'function') G.closePaymentPicker(true);
      if (typeof G.closeBackpack === 'function') G.closeBackpack();
      if (typeof G.closeCookingModal === 'function') G.closeCookingModal();
      if (typeof G.closeGtaPhone === 'function' && G.phoneState && G.phoneState.open) G.closeGtaPhone();
      if (typeof G.closePovShop === 'function') G.closePovShop();
      if (typeof window.closeShowroomModal === 'function') window.closeShowroomModal();
      if (typeof window.closeRsMelatiModal === 'function') window.closeRsMelatiModal();
      if (typeof window.closePolsekMelatiModal === 'function') window.closePolsekMelatiModal(true);
      if (window.SocialSystem && typeof window.SocialSystem.closeSocialModal === 'function') window.SocialSystem.closeSocialModal();
      if (typeof G.closeWardrobeModal === 'function') G.closeWardrobeModal();
      if (typeof window.closeBukuTargetModal === 'function') window.closeBukuTargetModal();
      if (G.zone4Hub && typeof G.zone4Hub.closeModal === 'function') G.zone4Hub.closeModal();
      if (G.zone5Hub && typeof G.zone5Hub.closeModal === 'function') G.zone5Hub.closeModal();
      if (typeof G.closeFridgeModal === 'function' && G.fridgeInspect && G.fridgeInspect.active) G.closeFridgeModal();
      if (G.streetCombat && typeof G.streetCombat.endFightQuietly === 'function') G.streetCombat.endFightQuietly();
      if (G.streetMap2DState && G.streetMap2DState.open) {
        if (typeof G.closeStreetMap2D === 'function') G.closeStreetMap2D();
        if (typeof G.switchWorldZone === 'function') G.switchWorldZone('interior');
      }
      G.sim.day = 1; G.sim.minutes = 8 * 60; G.sim.money = preset.startMoney;
      G.sim.nextRentDay = G.sim.rentCycle || 7;
      if (typeof G.resetWalletForDifficulty === 'function') G.resetWalletForDifficulty(preset.id, preset.startMoney);
      if (typeof G.resetBackpack === 'function') G.resetBackpack();
      if (window.ShowroomSystem && typeof window.ShowroomSystem.resetAll === 'function') window.ShowroomSystem.resetAll();
      if (window.WeatherSystem && typeof window.WeatherSystem.resetAll === 'function') window.WeatherSystem.resetAll();
      if (window.SocialSystem && typeof window.SocialSystem.resetAll === 'function') window.SocialSystem.resetAll();
      if (window.BukuTargetSystem && typeof window.BukuTargetSystem.resetAll === 'function') window.BukuTargetSystem.resetAll();
      if (G.vehicleMods && typeof G.vehicleMods.resetAll === 'function') G.vehicleMods.resetAll();
      if (G.vehicleState) {
        G.vehicleState.fuel = 100;
        G.vehicleState.fuelOctane = 'pertalite';
        G.vehicleState.emptyWarned = false;
        G.vehicleState.riding = false;
        if (typeof G.saveBeatDragState === 'function') G.saveBeatDragState();
        if (typeof G.updateBeatDragHud === 'function') G.updateBeatDragHud();
      }
      if (G.streetMap2DState) {
        G.streetMap2DState.currentZone = 0;
        G.streetMap2DState.worldX = 300;
        G.streetMap2DState.targetX = 300;
        G.streetMap2DState.velX = 0;
        G.streetMap2DState.moving = false;
        G.streetMap2DState.facing = 1;
        G.streetMap2DState.mode = 'walk';
        G.streetMap2DState.pendingLandmarkId = null;
        G.streetMap2DState.vehicleZone = 0;
        G.streetMap2DState.vehicleWorldX = 370;
        G.streetMap2DState.vehicleFacing = 1;
        G.streetMap2DState.keys = { left: false, right: false, shift: false };
      }
      if (typeof G._setStreetHeat === 'function') G._setStreetHeat(0);
      if (typeof window.resetPolsekState === 'function') window.resetPolsekState();
      if (G.kosjekState) {
        G.kosjekState.online = false;
        G.kosjekState.activeOrder = null;
        G.kosjekState.pendingOffer = null;
      }
      G.sim.activeJob = null;
      if (typeof G.puzzleState !== 'undefined') G.puzzleState.job = null;
      if (G.zone5Hub && typeof G.zone5Hub.resetDragStats === 'function') G.zone5Hub.resetDragStats();
      if (typeof G.resetMbgFreeQuota === 'function') G.resetMbgFreeQuota();
      G.sim.rentCost = preset.rentCost;
      G.sim.energy = 85; G.sim.hunger = 76; G.sim.mood = 80; G.sim.kwh = preset.startKwh;
      G.sim.tokenReceipts = []; G.sim.alarmMuteTimer = 0; G.sim.cleanliness = 100;
      G.sim.isFainting = false; G.sim.faintCooldown = 0; G.sim.lowStatusWarned = { energy: false, hunger: false };
      G.sim.kwhLowWarned = false; G.sim.mieToday = 0; G.sim.mieStreakDays = 0; G.sim.mieWarnedToday = false; G.sim.gastritis = false; G.sim.vitaminDays = 0; G.sim.rsVisits = 0; if (typeof window.saveHealthState === 'function') window.saveHealthState();
      G.sim.lastEventDay = 0; G.sim.pendingBorrowRequest = false;
      G.sim.kasbon = { active: false, principal: 0, interest: 0, totalDue: 0, startDay: 0, dueDay: 0, overdueDays: 0, spamTimer: 0 };
      if (typeof clearMealsAndTrash === 'function') clearMealsAndTrash();
      G.sim.upgrades = { pc: 1, bed: 1, coffee: 1 };
      Object.keys(G.sim.decor).forEach(k => { G.sim.decor[k].owned = false; G.sim.decor[k].placed = false; });
      if (G.sim.equipment) Object.keys(G.sim.equipment).forEach(k => { G.sim.equipment[k].owned = false; G.sim.equipment[k].installed = false; });
      if (typeof G.saveStage4Progress === 'function') G.saveStage4Progress();
      if (typeof G.syncRoomUpgradeMeshes === 'function') G.syncRoomUpgradeMeshes(null);
      if (typeof G.renderPcUpgradePanel === 'function') G.renderPcUpgradePanel();
      G.sim.mie = 2; G.sim.kopi = 2; G.sim.susu = 2; G.sim.telur = 3; G.sim.snack = 2; G.sim.fridgeFreshness = 100; G.sim.acOn = false;
      G.sim.earnedToday = 0; G.sim.spentToday = 0; G.sim.jobsToday = 0; G.sim.freelanceDone = 0; G.sim.nightJobDoneDay = 0; G.sim.nightJobId = null; G.sim.nightJobRollDay = 0; G.sim.wentOutsideToday = false; G.sim.indoorStreakDays = 0; G.sim.burnout = false; G.sim.wifiOverdue = false; G.sim.day1HookShown = false; G.sim.paused = false; if (typeof G.syncKosWorkRigBar === 'function') G.syncKosWorkRigBar();
      G.state.lampsOn = true; G.updateLampIntensities();
      document.getElementById('modal-day').classList.remove('open', 'is-recap', 'is-rent', 'is-danger');
      G.setEyelidClose(0);
      if (G.sleepCutscene.active) G.startMorningWakeBlink();
      G.syncLightingWithClock();
      G.updateSimHUD();
      if (openDiff && typeof G.openDifficultyModal === 'function') {
        G.openDifficultyModal();
      }
      G.showToast('Mulai baru di Hari ke-1!');
    }

    function triggerFaint(reason) {
      if (G.sim.isFainting || G.sim.faintCooldown > 0) return;
      G.sim.isFainting = true;
      G.sim.paused = true;
      G.resetJoystick();
      G.charCtrl.keys = {};

      // Close any active overlays/cutscenes safely so nothing gets stuck
      if (typeof G.pcCutscene !== 'undefined') G.pcCutscene.active = false;
      if (typeof G.sleepCutscene !== 'undefined') G.sleepCutscene.active = false;
      if (typeof G.kitchenCutscene !== 'undefined') G.kitchenCutscene.active = false;
      if (typeof closePcModal === 'function') {
        const pcM = document.getElementById('modal-pc');
        if (pcM && pcM.classList.contains('open')) closePcModal();
      }
      if (typeof G.closeGtaPhone === 'function' && typeof G.phoneState !== 'undefined' && G.phoneState.open) G.closeGtaPhone();
      if (typeof G.closePaymentPicker === 'function') G.closePaymentPicker(true);
      if (typeof G.closeBackpack === 'function') G.closeBackpack();
      if (typeof G.closeCookingModal === 'function') G.closeCookingModal();
      if (typeof G.closePovShop === 'function') G.closePovShop();
      if (typeof window.closeShowroomModal === 'function') window.closeShowroomModal();
      if (typeof window.closeRsMelatiModal === 'function') window.closeRsMelatiModal();
      if (typeof window.closePolsekMelatiModal === 'function') window.closePolsekMelatiModal(true);
      if (window.SocialSystem && typeof window.SocialSystem.closeSocialModal === 'function') window.SocialSystem.closeSocialModal();
      if (typeof G.closeWardrobeModal === 'function') G.closeWardrobeModal();
      if (typeof window.closeBukuTargetModal === 'function') window.closeBukuTargetModal();
      if (G.zone4Hub && typeof G.zone4Hub.closeModal === 'function') G.zone4Hub.closeModal();
      if (G.zone5Hub && typeof G.zone5Hub.closeModal === 'function') G.zone5Hub.closeModal();
      if (typeof G.closeFridgeModal === 'function' && typeof G.fridgeInspect !== 'undefined' && G.fridgeInspect.active) G.closeFridgeModal();
      if (typeof G.closePlnModal === 'function' && typeof G.plnState !== 'undefined' && G.plnState.open) G.closePlnModal();
      if (typeof G.closeNyopetMiniGame === 'function' && typeof G.nyopetState !== 'undefined' && G.nyopetState.open) G.closeNyopetMiniGame();
      if (G.streetCombat && typeof G.streetCombat.endFightQuietly === 'function') G.streetCombat.endFightQuietly();
      else if (typeof window.closeStreetBrawl === 'function') window.closeStreetBrawl();
      G.sim.activeJob = null;
      if (typeof G.puzzleState !== 'undefined') G.puzzleState.job = null;

      // Apply realistic UGD RS Melati emergency recovery penalty (only pocket cash at risk — Bank stays safe!)
      const _ugdTariff = (typeof G.getActiveDifficulty === 'function' && G.getActiveDifficulty().ugdCost) ? G.getActiveDifficulty().ugdCost : 75000;
      const emergencyCost = (G.walletAPI && typeof G.walletAPI.loseCashOnly === 'function')
        ? G.walletAPI.loseCashOnly(_ugdTariff, { label: 'Biaya UGD RS Melati', source: 'faint' }).lost
        : Math.min(G.sim.money, _ugdTariff);
      if (!G.walletAPI || typeof G.walletAPI.loseCashOnly !== 'function') {
        G.sim.money = Math.max(0, G.sim.money - emergencyCost);
      }
      G.sim.spentToday = (G.sim.spentToday || 0) + emergencyCost;
      if (emergencyCost > 0 && typeof G.logPhoneTx === 'function') G.logPhoneTx('Biaya UGD RS Melati', emergencyCost, 'out', { sender: 'RS Melati' });
      const causeText = reason === 'both'
        ? 'kecapekan parah sambil nahan lapar'
        : (reason === 'hunger' ? 'kelaparan sampai drop' : 'kecapekan berat');

      if (typeof G.setEyelidClose === 'function') G.setEyelidClose(0.92);
      if (G.sfx && typeof G.sfx.stopLoop === 'function') {
        G.sfx.stopLoop('cook_boil', 120);
        G.sfx.stopLoop('spbu_pump', 120);
        G.sfx.stopLoop('street_engine', 120);
        G.sfx.stopLoop('angkot_engine', 120);
        G.sfx.stopLoop('drag_engine', 120);
      }
      if (G.sfx && typeof G.sfx.play === 'function') {
        G.sfx.play('alert.heartbeat', { vol: 1.0 });
        setTimeout(() => G.sfx.play('alert.heartbeat', { vol: 0.72 }), 580);
      } else {
        G.playTone(170, 0.28, 'sawtooth', 0.06);
        setTimeout(() => G.playTone(125, 0.34, 'triangle', 0.05), 180);
      }

      const titleEl = document.getElementById('day-modal-title');
      const bodyEl = document.getElementById('day-modal-body');
      const actEl = document.getElementById('day-modal-actions');
      const nextDay = G.sim.day + 1;

      if (titleEl && bodyEl && actEl) {
        titleEl.textContent = 'Tumbang & Masuk UGD!';
        bodyEl.innerHTML =
          `<div class="v17-ugd-head"><img src="${G.V17_SPRITES.ugd}" alt="UGD" class="v17-ugd-ico" /><div>Kamu sempat pingsan gara-gara <strong>${causeText}</strong> dan langsung dibawa tetangga ke UGD RS Melati.</div></div>` +
          `<div class="v17-ugd-box">` +
          `Tagihan UGD RS Melati: <strong style="color:#B42318">${G.formatRp(emergencyCost)}</strong><br/>` +
          `Mood: <strong style="color:#B45309">-20%</strong> · Sisa hari hangus, bangun pagi <strong>Hari ke-${nextDay} (07:30)</strong><br/>` +
          `Kondisi bangun: <strong>Energi 40%</strong> · <strong>Lapar 35%</strong>` +
          `</div>`;
        actEl.innerHTML = `<button id="btn-faint-recover" class="act-pill">Keluar dari RS Melati (Hari ${nextDay})</button>`;
        const recoverBtn = document.getElementById('btn-faint-recover');
        if (recoverBtn) {
          recoverBtn.addEventListener('click', () => {
            G.sim.minutes = 7 * 60 + 30;
            G.sim.energy = Math.max(40, G.sim.energy);
            G.sim.hunger = Math.max(35, G.sim.hunger);
            G.sim.mood = Math.max(0, G.sim.mood - 20);
            G.sim.kwh = Math.max(0, G.sim.kwh - 0.6);
            G.sim.rsVisits = (G.sim.rsVisits || 0) + 1;
            G.sim.wentOutsideToday = false;
            if (G.sim.mieToday > 0) G.sim.mieStreakDays = (G.sim.mieStreakDays || 0) + 1;
            else G.sim.mieStreakDays = 0;
            onPassiveDayAdvance(1, { skipHealthStreak: true });
            G.sim.lowStatusWarned = { energy: false, hunger: false };

            // Close any lingering POV shop / street modal cleanly
            if (typeof G.closePovShop === 'function') G.closePovShop();
            if (G.streetCombat && typeof G.streetCombat.endFightQuietly === 'function') G.streetCombat.endFightQuietly();
            if (typeof G.vehicleState !== 'undefined' && G.vehicleState.riding) {
              G.dismountBeatDrag(true);
            }

            // Spawn safely right in front of Klinik & RS Melati (Zona 3)
            const rsWorldX = (typeof G.STREET_MAP_2D_LANDMARKS !== 'undefined' && G.STREET_MAP_2D_LANDMARKS.rs_melati)
              ? G.STREET_MAP_2D_LANDMARKS.rs_melati.worldX
              : 224;
            if (typeof G.streetWorld !== 'undefined') {
              G.streetWorld.zone = 'street';
              G.streetWorld.transitioning = false;
              G.streetWorld.shopOpen = false;
              if (G.streetWorld.group) G.streetWorld.group.visible = false;
            }
            if (G.roomGroup) G.roomGroup.visible = false;
            if (typeof G.sunLight !== 'undefined') G.sunLight.castShadow = false;
            if (typeof G.renderer !== 'undefined' && G.renderer.shadowMap) {
              G.renderer.shadowMap.autoUpdate = false;
            }
            const pillEl = document.getElementById('street-zone-pill');
            if (pillEl) pillEl.classList.remove('show');

            if (G.charCtrl && G.charCtrl.pos && G.charCtrl.root) {
              G.charCtrl.pos.set(0.15, 0, 0.85);
              G.charCtrl.root.position.set(0.15, 0, 0.85);
            }
            const md = document.getElementById('modal-day');
            if (md) md.classList.remove('open');
            if (typeof G.setEyelidClose === 'function') G.setEyelidClose(0);
            G.sim.isFainting = false;
            G.sim.faintCooldown = 2.5;
            G.sim.paused = false;

            if (typeof G.openStreetMap2D === 'function') {
              G.openStreetMap2D({ zone: 2, worldX: rsWorldX });
            }
            if (G.streetMap2DState) {
              G.streetMap2DState.currentZone = 2;
              G.streetMap2DState.worldX = rsWorldX;
              G.streetMap2DState.targetX = rsWorldX;
              G.streetMap2DState.moving = false;
              G.streetMap2DState.facing = 1;
              if (G.streetMap2DState.mode === 'bike') {
                G.streetMap2DState.mode = 'walk';
                if (typeof G.updateStreetMap2DAvatar === 'function') G.updateStreetMap2DAvatar();
              }
            }
            G.syncLightingWithClock();
            if (typeof G.syncStreetMap2DZoneUI === 'function') G.syncStreetMap2DZoneUI();
            if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
            if (typeof G.renderStreetMap2DCanvas === 'function') G.renderStreetMap2DCanvas();
            G.updateSimHUD();
            G.showToast(`Keluar IGD · Hari ke-${G.sim.day}`);
          });
        }
        const md = document.getElementById('modal-day');
        if (md) { md.classList.remove('is-recap', 'is-rent'); md.classList.add('is-danger', 'open'); }
      } else {
        // Headless/minimal fallback if modal DOM unavailable
        G.sim.minutes = 7 * 60 + 30;
        G.sim.energy = Math.max(40, G.sim.energy);
        G.sim.hunger = Math.max(35, G.sim.hunger);
        G.sim.mood = Math.max(0, G.sim.mood - 20);
        G.sim.wentOutsideToday = false;
        if (G.sim.mieToday > 0) G.sim.mieStreakDays = (G.sim.mieStreakDays || 0) + 1;
        else G.sim.mieStreakDays = 0;
        onPassiveDayAdvance(1, { skipHealthStreak: true });
        G.sim.lowStatusWarned = { energy: false, hunger: false };
        G.sim.isFainting = false;
        G.sim.faintCooldown = 2.5;
        G.sim.paused = false;
        if (typeof G.setEyelidClose === 'function') G.setEyelidClose(0);
      }
    }

    function triggerNearestInteraction() {
      if (typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.open) return;
      if (G.sim.paused || G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active) return;
      if (typeof G.vehicleState !== 'undefined' && G.vehicleState.riding) {
        G.dismountBeatDrag();
        return;
      }
      if (!G.sim.nearestObj) {
        G.showToast('Dekati objek dulu buat interaksi.');
        return;
      }
      const id = G.sim.nearestObj.id;
      if (id === 'pc') {
        if (G.sim.kwh <= 0) {
          G.showToast('Listrik mati! Beli token dulu lewat HP [3]');
          return;
        }
        G.startPcCutscene();
      } else if (id === 'bed') {
        G.startSleepCutscene();
      } else if (id === 'wardrobe') {
        if (typeof G.wardrobeState !== 'undefined' && G.wardrobeState.open) {
          G.closeWardrobeModal();
          return;
        }
        if (typeof G.triggerRightArmAction === 'function') G.triggerRightArmAction('wardrobe', null, 1.40);
        else if (typeof G.triggerHandRaise === 'function') G.triggerHandRaise(null, 'wardrobe');
        if (!G.state.wardrobeOpen) G.toggleWardrobe();
        if (typeof G.playTone === 'function') G.playTone(340, 0.08, 'sine', 0.05);
        if (typeof G.wardrobeState !== 'undefined') {
          if (G.wardrobeState.openTimer) clearTimeout(G.wardrobeState.openTimer);
          G.wardrobeState.openTimer = setTimeout(() => {
            G.wardrobeState.openTimer = null;
            if (typeof G.openWardrobeModal === 'function') G.openWardrobeModal();
          }, 580);
        } else if (typeof G.openWardrobeModal === 'function') {
          G.openWardrobeModal();
        }
      } else if (id === 'curtain') {
        G.triggerRightArmAction('wardrobe', () => {
          G.toggleCurtain();
          G.playTone(420, 0.08, 'sine', 0.05);
        });
      } else if (id === 'kitchenDoor') {
        G.triggerArmReach(new THREE.Vector3(-0.18, 1.04, 2.48), () => {
          G.toggleKitchenDoor();
        });
      } else if (id === 'lightSwitch') {
        G.triggerArmReach(new THREE.Vector3(0.16, 1.24, 2.48), () => {
          G.toggleLamps();
        });
      } else if (id === 'stove') {
        G.triggerRightArmAction('stove', () => {
          G.toggleStove();
        });
      } else if (id === 'fridge') {
        if (typeof G.triggerRightArmAction === 'function') {
          G.triggerRightArmAction('fridge', () => { G.openFridgeModal(); }, 1.25);
        } else {
          G.openFridgeModal();
        }
      } else if (id === 'coffeeBar') {
        G.brewCafeCoffee();
      } else if (id === 'plnMeter') {
        G.triggerRightArmAction('fridge', () => {
          G.openPlnModal();
        });
      } else if (id === 'servedMeal') {
        eatNextServedMeal();
      } else if (id === 'tableTrash' || id === 'trashBin' || id === 'bedroomBin') {
        G.triggerArmReach(new THREE.Vector3(1.62, 0.50, 2.86), () => {
          disposeAllTrashToBin();
        });
      } else if (id === 'beatDragMoto') {
        G.mountBeatDrag();
      } else if (id === 'exitKosDoor') {
        G.switchWorldZone('street');
      } else if (id === 'enterKosDoor') {
        G.switchWorldZone('interior');
      } else if (id === 'warungStreet') {
        G.openStreetShopModal('warung');
      } else if (id === 'vendorBakso') {
        G.openStreetShopModal('bakso');
      } else if (id === 'vendorGorengan') {
        G.openStreetShopModal('gorengan');
      } else if (id === 'bengkelLandmark') {
        G.openStreetShopModal('bengkel');
      } else if (id === 'kopdesLandmark') {
        G.openStreetShopModal('kopdes');
      } else if (id === 'mbgLandmark') {
        G.openStreetShopModal('mbg');
      } else if (id === 'rsLandmark') {
        G.showToast('RS Harapan 24 Jam — Klinik & titik perawatan warga (aktif penuh di Tahap 2)!');
        G.playTone(600, 0.08, 'sine', 0.05);
      }
    }

    // Wire UI Events for Sim
    worldPromptEl.addEventListener('click', triggerNearestInteraction);
    btnInteractEl.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      triggerNearestInteraction();
    });

    // Window X / Minimize close ONLY the app window back to clean Desktop
    document.getElementById('btn-close-pc').addEventListener('click', () => {
      closePcModal();
    });
    const minPcBtn = document.getElementById('btn-min-pc-app');
    if (minPcBtn) minPcBtn.addEventListener('click', closePcAppWindow);

    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        selectPcTab(b.dataset.tab);
        syncWin98Tray();
      });
    });

    // Wire KosOS 11 Desktop Icons, Taskbar Apps & Start Menu
    const winStartBtn = document.getElementById('btn-win98-start');
    const winStartMenu = document.getElementById('win98-start-menu');
    if (winStartBtn && winStartMenu) {
      winStartBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = winStartMenu.classList.toggle('open');
        winStartBtn.classList.toggle('open', isOpen);
        G.playTone(480, 0.05, 'triangle', 0.03);
      });
      document.getElementById('modal-pc').addEventListener('click', (e) => {
        if (!winStartMenu.contains(e.target) && !winStartBtn.contains(e.target)) {
          winStartMenu.classList.remove('open');
          winStartBtn.classList.remove('open');
        }
      });
    }
    document.querySelectorAll('[data-win-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        openPcAppWindow(el.dataset.winTab);
        if (winStartMenu) winStartMenu.classList.remove('open');
        if (winStartBtn) winStartBtn.classList.remove('open');
        G.playTone(560, 0.05, 'triangle', 0.035);
      });
    });
    const winStandBtn = document.getElementById('btn-win98-standup');
    if (winStandBtn) winStandBtn.addEventListener('click', closePcModal);
    const winShutBtn = document.getElementById('btn-win98-shutdown');
    if (winShutBtn) winShutBtn.addEventListener('click', closePcModal);
    const winTbStandBtn = document.getElementById('btn-win11-standup-tb');
    if (winTbStandBtn) winTbStandBtn.addEventListener('click', closePcModal);
}
