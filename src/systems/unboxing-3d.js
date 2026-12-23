// ============================================================================
// Module: src/systems/unboxing-3d.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import THREE from '../engine/three-globals.js';

export function initUnboxing3D(G) {
  // Register hoisted shared functions on G
  G.syncDeliveryTrackers = syncDeliveryTrackers;
  G.queueDeliveryOrder = queueDeliveryOrder;
  G.buyEquipment = buyEquipment;
  G.toggleInstallEquipment = toggleInstallEquipment;
  G.renderPcEquipmentPanel = renderPcEquipmentPanel;
  G.renderThisPcApp = renderThisPcApp;
  G.unboxNextParcel = unboxNextParcel;
  G.clearAllDeliveries = clearAllDeliveries;
  G.easeInOutCubic = easeInOutCubic;

    const matParcelInner = new THREE.MeshStandardMaterial({ color: 0x5c3d22, roughness: 0.95, metalness: 0.0 });
    const matColdInner   = new THREE.MeshStandardMaterial({ color: 0xd6dde2, roughness: 0.35, metalness: 0.55 });
    function _createTechBoxTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#211e1b'; g.fillRect(0, 0, 256, 256);
      // Subtle matte corrugated micro-ribs
      g.fillStyle = 'rgba(255,248,235,0.03)';
      for (let y = 0; y < 256; y += 6) g.fillRect(0, y, 256, 2);
      // Technical corner hairline border
      g.strokeStyle = 'rgba(217,119,6,0.34)'; g.lineWidth = 3;
      g.strokeRect(14, 14, 228, 228);
      // Collector emblem
      g.fillStyle = '#d97706'; g.fillRect(28, 178, 54, 5);
      g.fillStyle = '#e7e0d4'; g.font = 'bold 20px monospace';
      g.fillText('KOSRIG PRO', 28, 206);
      g.fillStyle = '#9a9082'; g.font = 'bold 11px monospace';
      g.fillText('PRECISION HARDWARE · ESD SAFE', 28, 224);
      const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; return tex;
    }
    function _createDecorBoxTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#c8b69d'; g.fillRect(0, 0, 256, 256);
      g.fillStyle = 'rgba(72,56,38,0.05)';
      for (let y = 0; y < 256; y += 5) g.fillRect(0, y, 256, 2);
      g.strokeStyle = 'rgba(91,107,79,0.42)'; g.lineWidth = 3;
      g.strokeRect(16, 16, 224, 224);
      g.fillStyle = '#47553d'; g.font = 'bold 18px serif';
      g.fillText('KOS STUDIO', 28, 202);
      g.fillStyle = '#5c5246'; g.font = '600 11px sans-serif';
      g.fillText('JAPANDI HOME COLLECTION', 28, 220);
      const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; return tex;
    }
    const matTechBox     = new THREE.MeshStandardMaterial({ map: _createTechBoxTex(), roughness: 0.72, metalness: 0.08 });
    const matTechInner   = new THREE.MeshStandardMaterial({ color: 0x151311, roughness: 0.92, metalness: 0.02 });
    const matTechTape    = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.42, metalness: 0.18 });
    const matCornerGuard = new THREE.MeshStandardMaterial({ color: 0x35302a, roughness: 0.55, metalness: 0.22 });
    const matDecorBox    = new THREE.MeshStandardMaterial({ map: _createDecorBoxTex(), roughness: 0.86, metalness: 0.02 });
    const matDecorInner  = new THREE.MeshStandardMaterial({ color: 0x8f7a60, roughness: 0.94, metalness: 0.0 });
    const matDecorTape   = new THREE.MeshStandardMaterial({ color: 0x5b6b4f, roughness: 0.78, metalness: 0.02 });

    // Cached procedural CanvasTextures for crisp hero item graphics (created once)
    const _UNBOX_TEX_CACHE = {};
    function _getUnboxTex(key, w, h, drawFn) {
      if (_UNBOX_TEX_CACHE[key]) return _UNBOX_TEX_CACHE[key];
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const g = c.getContext('2d');
      drawFn(g, w, h);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      _UNBOX_TEX_CACHE[key] = tex;
      return tex;
    }

    function _classifyParcelCategory(item) {
      if (item === 'susu' || item === 'telur' || item === 'snack') return 'cold';
      if (item === 'warteg' || item === 'mie' || item === 'kopi') return 'food';
      if (typeof item === 'string' && item.startsWith('eq:')) {
        const eqId = item.slice(3);
        const hwIds = ['ram_16gb', 'ssd_512gb', 'cpu_midrange', 'gpu_entry', 'kb_mech', 'mouse_ergo'];
        if (hwIds.includes(eqId)) return 'tech';
        return 'decor';
      }
      return 'food';
    }

    function createParcelBoxMesh(order) {
      const grp = new THREE.Group();
      const cat = _classifyParcelCategory(order.item);
      const isCold  = cat === 'cold';
      const isFood  = cat === 'food';
      const isTech  = cat === 'tech';
      const isDecor = cat === 'decor';

      const w = isTech ? 0.25 : (isDecor ? 0.24 : (order.item === 'warteg' ? 0.20 : 0.22));
      const h = isTech ? 0.13 : (isDecor ? 0.17 : (order.item === 'warteg' ? 0.12 : 0.15));
      const d = isTech ? 0.19 : (isDecor ? 0.18 : (order.item === 'warteg' ? 0.16 : 0.17));
      const wallT = 0.008;

      const boxMat   = isTech ? matTechBox   : (isDecor ? matDecorBox   : (isCold ? G.matColdBox   : (order.item === 'warteg' ? G.matFoodBox : G.matParcelKraft)));
      const innerMat = isTech ? matTechInner : (isDecor ? matDecorInner : (isCold ? matColdInner : matParcelInner));
      const tapeMat  = isTech ? matTechTape  : (isDecor ? matDecorTape  : (isCold ? G.matColdTape  : G.matFoodTape));
      const tag      = isTech ? 'TECH FRAGILE' : (isDecor ? 'HOME STUDIO' : (isCold ? 'COLD PACK' : (order.item === 'warteg' ? 'HOT FOOD' : 'PANTRY')));
      const accent   = isTech ? '#d97706'    : (isDecor ? '#5b6b4f'     : (isCold ? '#0e7490'     : '#c2410c'));
      const glowHex  = isTech ? 0xf59e0b     : (isDecor ? 0xeab308      : (isCold ? 0x38bdf8      : 0xfb923c));

      // Hollow box: bottom + 4 walls so interior is genuinely visible when flaps open
      const bottom = new THREE.Mesh(new THREE.BoxGeometry(w, wallT, d), boxMat);
      bottom.position.y = wallT / 2;
      grp.add(bottom);

      const innerFloor = new THREE.Mesh(new THREE.PlaneGeometry(w - wallT * 2.1, d - wallT * 2.1), innerMat);
      innerFloor.rotation.x = -Math.PI / 2;
      innerFloor.position.y = wallT + 0.001;
      grp.add(innerFloor);

      const wallL = new THREE.Mesh(new THREE.BoxGeometry(wallT, h, d), boxMat);
      wallL.position.set(-w / 2 + wallT / 2, h / 2, 0);
      const wallR = new THREE.Mesh(new THREE.BoxGeometry(wallT, h, d), boxMat);
      wallR.position.set(w / 2 - wallT / 2, h / 2, 0);
      const wallF = new THREE.Mesh(new THREE.BoxGeometry(w - wallT * 2, h, wallT), boxMat);
      wallF.position.set(0, h / 2, d / 2 - wallT / 2);
      const wallB = new THREE.Mesh(new THREE.BoxGeometry(w - wallT * 2, h, wallT), boxMat);
      wallB.position.set(0, h / 2, -d / 2 + wallT / 2);
      grp.add(wallL, wallR, wallF, wallB);

      // Tiered exterior craft details:
      // Tech Collector Box -> 4 protective corner bumpers + brushed amber side stripe
      if (isTech) {
        const cgGeo = new THREE.BoxGeometry(0.022, h + 0.004, 0.022);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
          const cg = new THREE.Mesh(cgGeo, matCornerGuard);
          cg.position.set(sx * (w / 2 - 0.006), h / 2, sz * (d / 2 - 0.006));
          grp.add(cg);
        });
        const techStripeF = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, 0.010, 0.003), matTechTape);
        techStripeF.position.set(0, h * 0.26, d / 2 + 0.0012);
        const techStripeB = techStripeF.clone();
        techStripeB.position.z = -d / 2 - 0.0012;
        grp.add(techStripeF, techStripeB);
      } else if (isDecor) {
        // Japandi Studio Crate -> woven olive cloth belly-band around box
        const bandF = new THREE.Mesh(new THREE.BoxGeometry(w + 0.003, 0.016, 0.003), matDecorTape);
        bandF.position.set(0, h * 0.34, d / 2 + 0.001);
        const bandB = bandF.clone();
        bandB.position.z = -d / 2 - 0.001;
        grp.add(bandF, bandB);
      } else if (isFood) {
        // Culinary Box -> crisp terracotta food-seal side accent
        const fStripe = new THREE.Mesh(new THREE.BoxGeometry(w - 0.03, 0.012, 0.003), tapeMat);
        fStripe.position.set(0, h * 0.28, d / 2 + 0.0012);
        grp.add(fStripe);
      }

      // Subtle inner glow disc that flares up when box bursts open
      const innerGlowMat = new THREE.MeshBasicMaterial({
        color: glowHex,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const innerGlow = new THREE.Mesh(new THREE.CircleGeometry(Math.min(w, d) * 0.44, 24), innerGlowMat);
      innerGlow.rotation.x = -Math.PI / 2;
      innerGlow.position.y = h * 0.65;
      grp.add(innerGlow);

      // 4 Hinged Top Flaps (inner front/back + outer left/right)
      const flapT = 0.006;

      const flapFPivot = new THREE.Group();
      flapFPivot.position.set(0, h - flapT * 0.6, d / 2 - wallT * 0.5);
      const flapFMesh = new THREE.Mesh(new THREE.BoxGeometry(w - wallT * 2.2, flapT, d * 0.44), boxMat);
      flapFMesh.position.set(0, 0, -d * 0.22);
      flapFPivot.add(flapFMesh);
      grp.add(flapFPivot);

      const flapBPivot = new THREE.Group();
      flapBPivot.position.set(0, h - flapT * 0.6, -d / 2 + wallT * 0.5);
      const flapBMesh = new THREE.Mesh(new THREE.BoxGeometry(w - wallT * 2.2, flapT, d * 0.44), boxMat);
      flapBMesh.position.set(0, 0, d * 0.22);
      flapBPivot.add(flapBMesh);
      grp.add(flapBPivot);

      const flapLPivot = new THREE.Group();
      flapLPivot.position.set(-w / 2 + wallT * 0.4, h + flapT * 0.35, 0);
      const flapLMesh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.495, flapT, d - 0.002), boxMat);
      flapLMesh.position.set(w * 0.2475, 0, 0);
      flapLPivot.add(flapLMesh);

      // Thermal Shipping Label mounted directly onto left flap so it rotates naturally
      const lblMat = new THREE.MeshStandardMaterial({
        map: G.createShippingLabelTex(order.label, tag, accent),
        roughness: 0.62,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2
      });
      const lbl = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.42, d * 0.46), lblMat);
      lbl.rotation.x = -Math.PI / 2;
      lbl.position.set(w * 0.24, flapT * 0.5 + 0.0012, d * 0.14);
      flapLPivot.add(lbl);
      grp.add(flapLPivot);

      const flapRPivot = new THREE.Group();
      flapRPivot.position.set(w / 2 - wallT * 0.4, h + flapT * 0.35, 0);
      const flapRMesh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.495, flapT, d - 0.002), boxMat);
      flapRMesh.position.set(-w * 0.2475, 0, 0);
      flapRPivot.add(flapRMesh);
      grp.add(flapRPivot);

      // Packing tape across top seam + front fold tab (peels off when opened)
      const tapeGroup = new THREE.Group();
      const tapeTop = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.003, d + 0.004), tapeMat);
      tapeTop.position.set(0, h + flapT + 0.001, 0);
      const tapeFront = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.038, 0.003), tapeMat);
      tapeFront.position.set(0, h - 0.016, d / 2 + 0.0015);
      tapeGroup.add(tapeTop, tapeFront);
      grp.add(tapeGroup);

      grp.userData.boxHeight = h;
      grp.userData.flaps = { L: flapLPivot, R: flapRPivot, F: flapFPivot, B: flapBPivot };
      grp.userData.tapeGroup = tapeGroup;
      grp.userData.innerGlowMat = innerGlowMat;
      grp.userData.accentColor = glowHex;
      return grp;
    }

    // =========================================================================
    // GENESIS ENGINE v12.9 — CAD-PRECISION 3D HERO UNBOXING MODELS (ALL 19)
    // Strict zero-clipping, zero-floating-lid, zero-z-fighting geometry math
    // =========================================================================
    function createUnboxedItemMesh(item) {
      const grp = new THREE.Group();

      // Helper 1: Beveled rounded rectangle (exact outer W x H x D)
      function _makeBevelBox(w, h, d, r, bevel = 0.0018) {
        const b = Math.min(bevel, w * 0.12, h * 0.12, d * 0.28);
        const iw = Math.max(0.001, w - b * 2);
        const ih = Math.max(0.001, h - b * 2);
        const hw = iw / 2, hh = ih / 2;
        const rr = Math.min(r, hw * 0.45, hh * 0.45);
        const s = new THREE.Shape();
        s.moveTo(-hw + rr, -hh);
        s.lineTo(hw - rr, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
        s.lineTo(hw, hh - rr);  s.quadraticCurveTo(hw, hh, hw - rr, hh);
        s.lineTo(-hw + rr, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
        s.lineTo(-hw, -hh + rr);s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
        const geo = new THREE.ExtrudeGeometry(s, {
          depth: Math.max(0.001, d - b * 2),
          bevelEnabled: true,
          bevelThickness: b,
          bevelSize: b,
          bevelSegments: 2,
          curveSegments: 8
        });
        geo.center();
        return geo;
      }

      // Helper 2: True pillowed flexible pouch geometry (tapers smoothly to sealed crimps at top & bottom)
      function _makePillowPouchGeo(w, h, maxDepth) {
        const geo = new THREE.BoxGeometry(w, h, maxDepth, 10, 14, 2);
        const pos = geo.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const y = pos.getY(i);
          const z = pos.getZ(i);
          const ny = y / (h * 0.5); // -1 .. +1
          const nx = x / (w * 0.5); // -1 .. +1
          // Smooth cosine pillow bulge: 0.08 thickness at top/bottom seals, full bulge in center
          const envY = Math.cos(ny * Math.PI * 0.48);
          const envX = 0.35 + 0.65 * Math.cos(nx * Math.PI * 0.44);
          const zScale = Math.max(0.08, envY * envX);
          pos.setZ(i, z * zScale);
        }
        geo.computeVertexNormals();
        return geo;
      }

      // -----------------------------------------------------------------------
      // A. HARDWARE PC & JAPANDI FURNITURE/DECOR (eq:*) — 13 CAD-CLEAN MODELS
      // -----------------------------------------------------------------------
      if (typeof item === 'string' && item.startsWith('eq:')) {
        const eqId = item.slice(3);
        const matDarkAl    = new THREE.MeshStandardMaterial({ color: 0x262320, roughness: 0.34, metalness: 0.72 });
        const matGunmetal  = new THREE.MeshStandardMaterial({ color: 0x3b3630, roughness: 0.38, metalness: 0.64 });
        const matMatteChar = new THREE.MeshStandardMaterial({ color: 0x1c1a17, roughness: 0.68, metalness: 0.14 });
        const matBrushedAl = new THREE.MeshStandardMaterial({ color: 0xd4cdc2, roughness: 0.24, metalness: 0.86 });
        const matGoldPin   = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.22, metalness: 0.92 });
        const matCopper    = new THREE.MeshStandardMaterial({ color: 0xc8723d, roughness: 0.26, metalness: 0.86 });
        const matAmberGlow = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.90, roughness: 0.25 });
        const matPcbDark   = new THREE.MeshStandardMaterial({ color: 0x173226, roughness: 0.50, metalness: 0.22 });
        const matOakWood   = new THREE.MeshStandardMaterial({ color: 0xbc966a, roughness: 0.68, metalness: 0.02 });
        const matWalnut    = new THREE.MeshStandardMaterial({ color: 0x583c28, roughness: 0.66, metalness: 0.04 });
        const matCreamCer  = new THREE.MeshStandardMaterial({ color: 0xf3eee4, roughness: 0.46, metalness: 0.04 });

        if (eqId === 'ram_16gb') {
          // Dual-Channel DDR4 16GB Kit — Exact non-overlapping vertical stack, cleanly separated sticks
          const ramTex = _getUnboxTex('ram_side_v3', 256, 64, (g, w, h) => {
            g.fillStyle = '#24211e'; g.fillRect(0, 0, w, h);
            g.fillStyle = '#332f2a';
            for (let x = 14; x < w - 14; x += 20) g.fillRect(x, 6, 7, h - 12);
            g.fillStyle = '#1b1916'; g.fillRect(68, 10, 120, 44);
            g.strokeStyle = '#d97706'; g.lineWidth = 2; g.strokeRect(68, 10, 120, 44);
            g.fillStyle = '#faf6ee'; g.font = 'bold 17px monospace'; g.textAlign = 'center';
            g.fillText('KOSRAM 16G', w / 2, 33);
            g.fillStyle = '#f59e0b'; g.font = 'bold 10px monospace';
            g.fillText('DDR4 · 3600MHz', w / 2, 47);
          });
          const ramSideMat = new THREE.MeshStandardMaterial({ map: ramTex, roughness: 0.34, metalness: 0.68 });
          [-0.018, 0.018].forEach((oz, idx) => {
            const stick = new THREE.Group();
            // Layer 1 (y=0.004..0.010): Notched gold DDR pins
            const pinL = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.006, 0.0032), matGoldPin);
            pinL.position.set(-0.032, 0.007, 0);
            const pinR = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.006, 0.0032), matGoldPin);
            pinR.position.set(0.038, 0.007, 0);
            // Layer 2 (y=0.010..0.015): Exposed PCB strip
            const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.136, 0.005, 0.0034), matPcbDark);
            pcb.position.y = 0.0125;
            // Layer 3 (y=0.015..0.041): Aluminum heatspreader seated flush on PCB
            const shroud = new THREE.Mesh(_makeBevelBox(0.138, 0.026, 0.0076, 0.003, 0.001), ramSideMat);
            shroud.position.y = 0.028;
            // Layer 4 (y=0.041..0.046): Amber diffuser bar flush on top of shroud
            const diffuser = new THREE.Mesh(new THREE.BoxGeometry(0.130, 0.005, 0.0060), matAmberGlow);
            diffuser.position.y = 0.0435;
            stick.add(pinL, pinR, pcb, shroud, diffuser);
            stick.position.set(0, idx * 0.008, oz);
            stick.rotation.x = -0.14;
            grp.add(stick);
          });
        } else if (eqId === 'ssd_512gb') {
          // True M.2 2280 NVMe SSD — Non-overlapping clean Y-stack
          const ssdTex = _getUnboxTex('ssd_lbl_v3', 256, 72, (g, w, h) => {
            g.fillStyle = '#1b1917'; g.fillRect(0, 0, w, h);
            g.fillStyle = '#c8723d'; g.fillRect(0, 0, 12, h); g.fillRect(w - 10, 0, 10, h);
            g.fillStyle = '#faf6ee'; g.font = 'bold 20px monospace'; g.fillText('KOSNVMe', 22, 32);
            g.fillStyle = '#f59e0b'; g.font = 'bold 14px monospace'; g.fillText('512GB · PCIe GEN4', 22, 54);
          });
          const ssd = new THREE.Group();
          // Layer 1 (y=-0.0017..+0.0017): Matte PCB
          const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.124, 0.0034, 0.036), matPcbDark);
          // Gold M-key edge pins attached cleanly at left edge (x=-0.062..-0.072)
          const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.0034, 0.022), matGoldPin);
          p1.position.set(-0.067, 0, -0.005);
          const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.0034, 0.007), matGoldPin);
          p2.position.set(-0.067, 0, 0.013);
          // Controller chip seated flush on PCB (y=0.0017..0.0057)
          const ctrl = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.004, 0.016), matBrushedAl);
          ctrl.position.set(-0.044, 0.0037, 0);
          // Extruded heatsink seated flush on PCB (y=0.0017..0.0097)
          const hs = new THREE.Mesh(_makeBevelBox(0.088, 0.008, 0.032, 0.0025, 0.001), matDarkAl);
          hs.position.set(0.014, 0.0057, 0);
          // Label plate flush on top of heatsink (y=0.0099)
          const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.022), new THREE.MeshStandardMaterial({ map: ssdTex, roughness: 0.35, metalness: 0.35 }));
          lbl.rotation.x = -Math.PI / 2;
          lbl.position.set(0.014, 0.0099, 0);
          ssd.add(pcb, p1, p2, ctrl, hs, lbl);
          ssd.position.y = 0.052;
          ssd.rotation.set(0.48, 0.22, -0.08);
          grp.add(ssd);
        } else if (eqId === 'cpu_midrange') {
          // Authentic LGA 6-Core Desktop Processor — Zero overlap, crisp back gold pin grid
          const cpuTex = _getUnboxTex('cpu_ihs_v3', 256, 256, (g, w, h) => {
            const gr = g.createLinearGradient(0, 0, w, h);
            gr.addColorStop(0, '#dcd6cc'); gr.addColorStop(0.5, '#c8c1b6'); gr.addColorStop(1, '#dfd9cf');
            g.fillStyle = gr; g.fillRect(0, 0, w, h);
            g.strokeStyle = '#9b9488'; g.lineWidth = 5; g.strokeRect(12, 12, w - 24, h - 24);
            g.fillStyle = '#2d2a26'; g.font = 'bold 34px monospace'; g.textAlign = 'center';
            g.fillText('KOS-6X', w / 2, 96);
            g.font = 'bold 20px monospace'; g.fillStyle = '#524c44';
            g.fillText('PRO · 6-CORE', w / 2, 132);
            g.font = '600 14px monospace'; g.fillStyle = '#6c655b';
            g.fillText('3.90GHz · 65W', w / 2, 160);
            g.fillStyle = '#3b3732';
            for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
              if ((r * 7 + c * 3) % 2 === 0) g.fillRect(104 + c * 9, 178 + r * 9, 7, 7);
            }
          });
          const lgaBackTex = _getUnboxTex('cpu_lga_back_v3', 256, 256, (g, w, h) => {
            g.fillStyle = '#1b5745'; g.fillRect(0, 0, w, h);
            g.fillStyle = '#eab308';
            for (let y = 14; y < h - 14; y += 9) {
              for (let x = 14; x < w - 14; x += 9) {
                if (x > 92 && x < 164 && y > 92 && y < 164) continue;
                g.fillRect(x, y, 5, 5);
              }
            }
            g.fillStyle = '#c8723d';
            for (let y = 104; y < 152; y += 12) for (let x = 104; x < 152; x += 14) g.fillRect(x, y, 8, 5);
          });
          const cpu = new THREE.Group();
          const pcb = new THREE.Mesh(_makeBevelBox(0.088, 0.005, 0.088, 0.004, 0.0008), new THREE.MeshStandardMaterial({ color: 0x1d5b49, roughness: 0.44, metalness: 0.22 }));
          const backPads = new THREE.Mesh(new THREE.PlaneGeometry(0.082, 0.082), new THREE.MeshStandardMaterial({ map: lgaBackTex, roughness: 0.25, metalness: 0.85 }));
          backPads.rotation.x = Math.PI / 2;
          backPads.position.y = -0.0027;
          // Stepped IHS flush on top of PCB (y=0.0025..0.0065 -> y=0.0065..0.0125)
          const ihsBase = new THREE.Mesh(_makeBevelBox(0.072, 0.004, 0.072, 0.005, 0.0008), matBrushedAl);
          ihsBase.position.y = 0.0045;
          const ihsCap = new THREE.Mesh(_makeBevelBox(0.060, 0.006, 0.060, 0.004, 0.001), new THREE.MeshStandardMaterial({ map: cpuTex, roughness: 0.24, metalness: 0.78 }));
          ihsCap.position.y = 0.0095;
          cpu.add(pcb, backPads, ihsBase, ihsCap);
          cpu.position.y = 0.060;
          cpu.rotation.set(0.62, 0.32, 0);
          grp.add(cpu);
        } else if (eqId === 'gpu_entry') {
          // Reference Dual-Fan GPU — HOLLOW FRONT SHROUD FRAME (zero z-fighting with spinning fans!)
          const bpTex = _getUnboxTex('gpu_bp_v3', 256, 128, (g, w, h) => {
            g.fillStyle = '#1d1b18'; g.fillRect(0, 0, w, h);
            g.strokeStyle = '#3d3832'; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h - 16);
            g.fillStyle = '#0e0d0c';
            for (let i = 0; i < 6; i++) g.fillRect(156 + i * 13, 24, 7, 80);
            g.fillStyle = '#d97706'; g.fillRect(24, 30, 62, 4);
            g.fillStyle = '#e5dfd5'; g.font = 'bold 18px monospace'; g.fillText('KOSRTX', 24, 58);
            g.fillStyle = '#9a9082'; g.font = 'bold 10px monospace'; g.fillText('DUAL-AXIAL EDITION', 24, 76);
          });
          const gpu = new THREE.Group();
          // Strict non-overlapping Z layers:
          // Z = -0.017..-0.014: Backplate
          const backplate = new THREE.Mesh(new THREE.BoxGeometry(0.174, 0.068, 0.003), new THREE.MeshStandardMaterial({ map: bpTex, roughness: 0.42, metalness: 0.55 }));
          backplate.position.set(0, 0.050, -0.0155);
          // Z = -0.014..-0.011: PCB + bottom PCIe gold strip
          const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.170, 0.064, 0.003), matPcbDark);
          pcb.position.set(0, 0.050, -0.0125);
          const pcie = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.010, 0.003), matGoldPin);
          pcie.position.set(-0.020, 0.013, -0.0125);
          // Z = -0.011..+0.006: Recessed aluminum heatsink radiator core
          const finCore = new THREE.Mesh(new THREE.BoxGeometry(0.162, 0.060, 0.017), matBrushedAl);
          finCore.position.set(0, 0.050, -0.0025);
          // Z = +0.006..+0.016: HOLLOW Shroud Frame (4 outer rails + center divider — fans sit inside open bays!)
          const rTop = new THREE.Mesh(new THREE.BoxGeometry(0.176, 0.009, 0.012), matDarkAl); rTop.position.set(0, 0.081, 0.010);
          const rBot = new THREE.Mesh(new THREE.BoxGeometry(0.176, 0.009, 0.012), matDarkAl); rBot.position.set(0, 0.019, 0.010);
          const rL   = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.053, 0.012), matDarkAl); rL.position.set(-0.081, 0.050, 0.010);
          const rR   = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.053, 0.012), matDarkAl); rR.position.set( 0.081, 0.050, 0.010);
          const rMid = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.053, 0.012), matDarkAl); rMid.position.set(0, 0.050, 0.010);
          // Side top & bottom outer shell walls enclosing heatsink
          const sTop = new THREE.Mesh(new THREE.BoxGeometry(0.174, 0.004, 0.020), matGunmetal); sTop.position.set(0, 0.084, -0.004);
          const sBot = new THREE.Mesh(new THREE.BoxGeometry(0.174, 0.004, 0.020), matGunmetal); sBot.position.set(0, 0.016, -0.004);
          // Dual-slot I/O bracket attached cleanly on left edge (x=-0.090)
          const ioBracket = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.086, 0.034), matBrushedAl);
          ioBracket.position.set(-0.090, 0.048, -0.001);
          // Top 8-pin power header + amber edge accent
          const pwrPlug = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.007, 0.012), matMatteChar);
          pwrPlug.position.set(0.052, 0.089, -0.004);
          const accentBar = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.004, 0.004), matAmberGlow);
          accentBar.position.set(-0.016, 0.086, 0.012);
          // 2 Spinning 9-Blade Axial Fans cleanly inside open bays at z=+0.011
          grp.userData.spinFans = [];
          [-0.040, 0.040].forEach((ox) => {
            const duct = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.0028, 10, 24), matGunmetal);
            duct.position.set(ox, 0.050, 0.014);
            const backWell = new THREE.Mesh(new THREE.CircleGeometry(0.027, 24), matMatteChar);
            backWell.position.set(ox, 0.050, 0.0068);
            const rotor = new THREE.Group();
            rotor.position.set(ox, 0.050, 0.0115);
            const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.005, 16), matCopper);
            hub.rotation.x = Math.PI / 2;
            rotor.add(hub);
            for (let b = 0; b < 9; b++) {
              const ang = (b / 9) * Math.PI * 2;
              const blade = new THREE.Mesh(new THREE.BoxGeometry(0.017, 0.0055, 0.002), matGunmetal);
              blade.position.set(Math.cos(ang) * 0.014, Math.sin(ang) * 0.014, 0);
              blade.rotation.z = ang + 0.42;
              rotor.add(blade);
            }
            gpu.add(duct, backWell, rotor);
            grp.userData.spinFans.push(rotor);
          });
          gpu.add(backplate, pcb, pcie, finCore, rTop, rBot, rL, rR, rMid, sTop, sBot, ioBracket, pwrPlug, accentBar);
          gpu.rotation.set(-0.10, 0.14, 0);
          grp.add(gpu);
        } else if (eqId === 'kb_mech') {
          // Exploded 75% Mechanical Keyboard — Keys & knob sit FLUSH on top of angled CNC deck (zero clipping!)
          const kb = new THREE.Group();
          const caseMesh = new THREE.Mesh(_makeBevelBox(0.184, 0.015, 0.072, 0.005, 0.002), matDarkAl);
          // Switch plate flush on top of case (y = +0.0085)
          const plate = new THREE.Mesh(new THREE.BoxGeometry(0.174, 0.002, 0.064), matMatteChar);
          plate.position.y = 0.0085;
          const keyCream = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.56 });
          const keyTaupe = new THREE.MeshStandardMaterial({ color: 0x57524a, roughness: 0.58 });
          const keyTerra = new THREE.MeshStandardMaterial({ color: 0xc2410c, roughness: 0.46 });
          const capGeo   = new THREE.CylinderGeometry(0.0044, 0.0060, 0.007, 4);
          capGeo.rotateY(Math.PI / 4);

          const rowZs = [-0.024, -0.012, 0.000, 0.012, 0.024];
          rowZs.forEach((rz, r) => {
            const cols = (r === 0) ? 12 : 13;
            for (let c = 0; c < cols; c++) {
              if (r === 4 && c >= 3 && c <= 8) continue;
              const x = -0.077 + c * 0.0122 + (r === 0 && c > 0 ? 0.0025 : 0);
              const isEsc = (r === 0 && c === 0);
              const isEnt = (r === 3 && c === 11);
              const isMod = (c === 0 || c >= 11 || r === 4);
              const mat = (isEsc || isEnt) ? keyTerra : (isMod ? keyTaupe : keyCream);
              const k = new THREE.Mesh(capGeo, mat);
              k.position.set(x, 0.013, rz); // bottom at 0.0095 -> flush on plate!
              kb.add(k);
            }
          });
          const space = new THREE.Mesh(_makeBevelBox(0.066, 0.007, 0.0095, 0.002, 0.001), keyCream);
          space.position.set(-0.007, 0.013, 0.024);
          const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0076, 0.011, 20), matGoldPin);
          knob.position.set(0.077, 0.015, -0.024);
          kb.add(caseMesh, plate, space, knob);
          kb.position.y = 0.048;
          kb.rotation.set(0.48, 0.16, 0);
          grp.add(kb);
        } else if (eqId === 'mouse_ergo') {
          // Unified Sculpted Ergonomic Mouse — Single smooth contoured teardrop body + flush scroll wheel (zero mismatched boxes!)
          const ms = new THREE.Group();
          const bodyGeo = new THREE.SphereGeometry(0.042, 24, 18);
          const pos = bodyGeo.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
            // Flatten bottom cleanly at y = 0
            if (y < 0) y *= 0.18;
            // Elongate along Z (mouse length), slightly narrower at front (-Z)
            z *= 1.48;
            if (z < 0) { x *= (1.0 + z * 2.2); y *= (1.0 + z * 3.8); }
            // Subtle ergonomic right-hand tilt
            y = Math.max(-0.004, y * 0.92 + x * 0.22);
            pos.setXYZ(i, x * 0.88, y + 0.008, z);
          }
          bodyGeo.computeVertexNormals();
          const body = new THREE.Mesh(bodyGeo, matMatteChar);
          const base = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.006, 24), matDarkAl);
          base.scale.set(0.95, 1.0, 1.48);
          base.position.y = 0.005;
          // Recessed center click seam + copper scroll wheel cleanly seated on top front
          const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 18), matCopper);
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(0, 0.036, -0.026);
          const dpiDot = new THREE.Mesh(new THREE.SphereGeometry(0.0032, 10, 10), matAmberGlow);
          dpiDot.position.set(0, 0.042, -0.008);
          ms.add(base, body, wheel, dpiDot);
          grp.add(ms);
        } else if (eqId === 'ergo_chair') {
          // Studio Ergonomic Mesh Chair — Hollow backrest frame (zero z-fighting!), central caster hub, clean connections
          const meshTex = _getUnboxTex('chair_mesh_v3', 128, 128, (g, w, h) => {
            g.fillStyle = '#787168'; g.fillRect(0, 0, w, h);
            g.fillStyle = '#5c564e';
            for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2);
            for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 2, h);
          });
          const meshMat = new THREE.MeshStandardMaterial({ map: meshTex, roughness: 0.82 });
          const ch = new THREE.Group();
          const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.014, 14), matDarkAl);
          hub.position.y = 0.015;
          const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.034, 12), matBrushedAl);
          piston.position.y = 0.036;
          for (let a = 0; a < 5; a++) {
            const ang = (a / 5) * Math.PI * 2;
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.006, 0.007), matDarkAl);
            leg.position.set(Math.cos(ang) * 0.024, 0.014, Math.sin(ang) * 0.024);
            leg.rotation.y = -ang;
            const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.007, 10), matMatteChar);
            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(Math.cos(ang) * 0.041, 0.006, Math.sin(ang) * 0.041);
            ch.add(leg, wheel);
          }
          const seat = new THREE.Mesh(_makeBevelBox(0.068, 0.012, 0.064, 0.010, 0.0025), meshMat);
          seat.position.y = 0.056;
          // Curved S-spine connecting seat underside cleanly to backrest & headrest
          const spineCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.050, 0),
            new THREE.Vector3(0, 0.054, -0.032),
            new THREE.Vector3(0, 0.094, -0.035),
            new THREE.Vector3(0, 0.138, -0.031)
          ]);
          const spine = new THREE.Mesh(new THREE.TubeGeometry(spineCurve, 14, 0.0042, 8, false), matDarkAl);
          // Backrest assembly tilted in its own group (mesh cleanly inside 4-rail frame, zero z-fighting!)
          const backGrp = new THREE.Group();
          backGrp.position.set(0, 0.096, -0.030);
          backGrp.rotation.x = -0.10;
          const bMesh = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.062, 0.005), meshMat);
          const bTop  = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.006, 0.008), matDarkAl); bTop.position.y = 0.033;
          const bBot  = bTop.clone(); bBot.position.y = -0.033;
          const bL    = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.062, 0.008), matDarkAl); bL.position.x = -0.028;
          const bR    = bL.clone(); bR.position.x = 0.028;
          backGrp.add(bMesh, bTop, bBot, bL, bR);
          const head = new THREE.Mesh(_makeBevelBox(0.040, 0.017, 0.009, 0.005, 0.002), meshMat);
          head.position.set(0, 0.140, -0.029);
          head.rotation.x = 0.14;
          [-0.037, 0.037].forEach((ox) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.024, 8), matDarkAl);
            post.position.set(ox, 0.066, -0.004);
            const pad = new THREE.Mesh(_makeBevelBox(0.010, 0.006, 0.038, 0.003, 0.0015), matMatteChar);
            pad.position.set(ox, 0.080, -0.002);
            ch.add(post, pad);
          });
          ch.add(hub, piston, seat, spine, backGrp, head);
          grp.add(ch);
        } else if (eqId === 'tanaman_hias') {
          // Ceramic Pot on Walnut Stand + Fenestrated Monstera Leaves PIVOTED AT EXACT STEM TIPS (zero floating leaves!)
          const leafTex = _getUnboxTex('monstera_leaf_v3', 128, 128, (g, w, h) => {
            g.clearRect(0, 0, w, h);
            g.fillStyle = '#3f6a37';
            g.beginPath();
            g.moveTo(64, 122);
            g.bezierCurveTo(16, 98, 12, 34, 64, 10);
            g.bezierCurveTo(116, 34, 112, 98, 64, 122);
            g.fill();
            g.globalCompositeOperation = 'destination-out';
            g.lineWidth = 7; g.lineCap = 'round';
            [[26, 48, 50, 56], [24, 74, 48, 78], [102, 48, 78, 56], [104, 74, 80, 78]].forEach(([x1, y1, x2, y2]) => {
              g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
            });
            g.globalCompositeOperation = 'source-over';
            g.strokeStyle = '#629452'; g.lineWidth = 3;
            g.beginPath(); g.moveTo(64, 120); g.lineTo(64, 24); g.stroke();
          });
          const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.4, roughness: 0.45, side: THREE.DoubleSide });
          const leafGeo = new THREE.PlaneGeometry(0.052, 0.052);
          leafGeo.translate(0, 0.024, 0); // Pivot sits at leaf base!

          const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.007, 0.009), matWalnut); s1.position.y = 0.016;
          const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.007, 0.088), matWalnut); s2.position.y = 0.016;
          [[-0.040, 0], [0.040, 0], [0, -0.040], [0, 0.040]].forEach(([lx, lz]) => {
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.0042, 0.0036, 0.044, 8), matWalnut);
            leg.position.set(lx, 0.022, lz);
            grp.add(leg);
          });
          const potPts = [
            new THREE.Vector2(0.001, 0.019), new THREE.Vector2(0.028, 0.019),
            new THREE.Vector2(0.036, 0.038), new THREE.Vector2(0.040, 0.068),
            new THREE.Vector2(0.041, 0.078), new THREE.Vector2(0.036, 0.078)
          ];
          const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 24), matCreamCer);
          const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.005, 16), new THREE.MeshStandardMaterial({ color: 0x35271c, roughness: 0.96 }));
          soil.position.y = 0.074;
          for (let i = 0; i < 6; i++) {
            const ang = (i / 6) * Math.PI * 2 + 0.25;
            const hTop = 0.116 + (i % 3) * 0.016;
            const rOut = 0.030 + (i % 2) * 0.010;
            const tip = new THREE.Vector3(Math.cos(ang) * rOut, hTop, Math.sin(ang) * rOut);
            const stemCurve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(0, 0.072, 0),
              new THREE.Vector3(tip.x * 0.45, hTop * 0.88, tip.z * 0.45),
              tip
            ]);
            const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 8, 0.0020, 6, false), new THREE.MeshStandardMaterial({ color: 0x3d6335, roughness: 0.65 }));
            const lf = new THREE.Mesh(leafGeo, leafMat);
            lf.position.copy(tip); // 100% attached to stem tip!
            lf.rotation.set(0, -ang + Math.PI / 2, 0);
            lf.rotateX(0.95);
            grp.add(stem, lf);
          }
          grp.add(s1, s2, pot, soil);
        } else if (eqId === 'poster_dinding') {
          const artTex = _getUnboxTex('botanical_art_v3', 256, 320, (g, w, h) => {
            g.fillStyle = '#f6f1e7'; g.fillRect(0, 0, w, h);
            g.strokeStyle = '#e5dccb'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
            g.fillStyle = '#c86d42';
            g.beginPath(); g.arc(w * 0.56, h * 0.34, 38, 0, Math.PI * 2); g.fill();
            g.fillStyle = '#d4b895';
            g.beginPath(); g.arc(w * 0.45, h * 0.58, 56, Math.PI, 0);
            g.lineTo(w * 0.45 + 56, h * 0.82); g.lineTo(w * 0.45 - 56, h * 0.82); g.closePath(); g.fill();
            g.strokeStyle = '#2f3d2a'; g.lineWidth = 4;
            g.beginPath(); g.moveTo(w * 0.34, h * 0.82); g.quadraticCurveTo(w * 0.46, h * 0.54, w * 0.64, h * 0.38); g.stroke();
            g.fillStyle = '#475e3f';
            [[0.44, 0.62, -0.6], [0.54, 0.50, 0.5], [0.58, 0.42, -0.4]].forEach(([px, py, rot]) => {
              g.beginPath(); g.ellipse(w * px, h * py, 10, 22, rot, 0, Math.PI * 2); g.fill();
            });
          });
          const fW = 0.124, fH = 0.154, fD = 0.014, rim = 0.010;
          const back = new THREE.Mesh(new THREE.BoxGeometry(fW - 0.004, fH - 0.004, 0.004), matWalnut);
          back.position.set(0, 0.080, -0.004);
          const fTop = new THREE.Mesh(new THREE.BoxGeometry(fW, rim, fD), matOakWood); fTop.position.set(0, 0.080 + fH / 2 - rim / 2, 0);
          const fBot = fTop.clone(); fBot.position.y = 0.080 - fH / 2 + rim / 2;
          const fL = new THREE.Mesh(new THREE.BoxGeometry(rim, fH - rim * 2, fD), matOakWood); fL.position.set(-fW / 2 + rim / 2, 0.080, 0);
          const fR = fL.clone(); fR.position.x = fW / 2 - rim / 2;
          const art = new THREE.Mesh(new THREE.PlaneGeometry(fW - rim * 2, fH - rim * 2), new THREE.MeshStandardMaterial({ map: artTex, roughness: 0.68 }));
          art.position.set(0, 0.080, 0.001);
          grp.add(back, fTop, fBot, fL, fR, art);
        } else if (eqId === 'lampu_dekoratif') {
          // Noguchi Akari 22N Rice-Paper Lantern — Legs terminate cleanly at bottom collar (y=0.036, zero poke-through!)
          const washiTex = _getUnboxTex('akari_washi_v3', 256, 256, (g, w, h) => {
            g.fillStyle = '#fbf3e2'; g.fillRect(0, 0, w, h);
            g.strokeStyle = 'rgba(180,140,92,0.42)'; g.lineWidth = 2;
            for (let y = 16; y < h; y += 22) {
              g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
            }
          });
          for (let i = 0; i < 3; i++) {
            const ang = (i / 3) * Math.PI * 2;
            const legCurve = new THREE.LineCurve3(
              new THREE.Vector3(Math.cos(ang) * 0.016, 0.036, Math.sin(ang) * 0.016),
              new THREE.Vector3(Math.cos(ang) * 0.028, 0.000, Math.sin(ang) * 0.028)
            );
            const leg = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 2, 0.0024, 8, false), matDarkAl);
            grp.add(leg);
          }
          const akPts = [
            new THREE.Vector2(0.018, 0.036), new THREE.Vector2(0.040, 0.050),
            new THREE.Vector2(0.050, 0.074), new THREE.Vector2(0.048, 0.104),
            new THREE.Vector2(0.035, 0.128), new THREE.Vector2(0.016, 0.138)
          ];
          const shade = new THREE.Mesh(
            new THREE.LatheGeometry(akPts, 28),
            new THREE.MeshStandardMaterial({ map: washiTex, emissive: 0xffb156, emissiveIntensity: 0.72, roughness: 0.88 })
          );
          const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.004, 16), matWalnut); capTop.position.y = 0.139;
          const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.004, 16), matWalnut); capBot.position.y = 0.036;
          grp.add(shade, capTop, capBot);
        } else if (eqId === 'karpet_premium') {
          const rugTex = _getUnboxTex('rug_weave_v3', 256, 256, (g, w, h) => {
            g.fillStyle = '#ddd4c4'; g.fillRect(0, 0, w, h);
            g.strokeStyle = '#c4b8a3'; g.lineWidth = 3;
            for (let y = 0; y < h; y += 10) for (let x = 0; x < w; x += 20) {
              g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y + 5); g.lineTo(x + 20, y); g.stroke();
            }
          });
          const spiralTex = _getUnboxTex('rug_spiral_v3', 128, 128, (g, w, h) => {
            g.fillStyle = '#d4cab8'; g.fillRect(0, 0, w, h);
            g.strokeStyle = '#8b7e6a'; g.lineWidth = 3;
            g.beginPath();
            for (let a = 0; a < Math.PI * 10; a += 0.15) {
              const r = 4 + a * 1.8;
              const x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r;
              if (a === 0) g.moveTo(x, y); else g.lineTo(x, y);
            }
            g.stroke();
          });
          const rugMat = new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.94 });
          const endMat = new THREE.MeshStandardMaterial({ map: spiralTex, roughness: 0.92 });
          const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.162, 24), [rugMat, endMat, endMat]);
          roll.rotation.z = Math.PI / 2; roll.position.y = 0.040;
          [-0.044, 0.044].forEach((ox) => {
            const strap = new THREE.Mesh(new THREE.TorusGeometry(0.037, 0.0038, 8, 24), matWalnut);
            strap.rotation.y = Math.PI / 2; strap.position.set(ox, 0.040, 0);
            const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.008, 0.008), matGoldPin);
            buckle.position.set(ox, 0.078, 0);
            grp.add(strap, buckle);
          });
          grp.add(roll);
        } else if (eqId === 'sprei_premium') {
          const sageMat  = new THREE.MeshStandardMaterial({ color: 0x76886c, roughness: 0.88 });
          const creamMat = new THREE.MeshStandardMaterial({ color: 0xf6f1e8, roughness: 0.88 });
          const terraMat = new THREE.MeshStandardMaterial({ color: 0xb86b49, roughness: 0.84 });
          const f1 = new THREE.Mesh(_makeBevelBox(0.142, 0.026, 0.104, 0.010, 0.004), sageMat);  f1.position.y = 0.013;
          const f2 = new THREE.Mesh(_makeBevelBox(0.132, 0.022, 0.096, 0.009, 0.004), creamMat); f2.position.y = 0.037;
          const p1 = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 12), sageMat);
          p1.scale.set(1.22, 0.50, 0.90); p1.position.set(-0.034, 0.062, 0);
          const p2 = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 12), terraMat);
          p2.scale.set(1.18, 0.48, 0.86); p2.position.set( 0.034, 0.060, 0.004);
          const band = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.050, 0.106), matOakWood); band.position.y = 0.025;
          grp.add(f1, f2, p1, p2, band);
        } else if (eqId === 'led_rgb') {
          // LED Spool + Controller PHYSICALLY CONNECTED BY CABLE (zero floating controller!)
          const ledTex = _getUnboxTex('led_strip_v3', 256, 32, (g, w, h) => {
            const gr = g.createLinearGradient(0, 0, w, 0);
            gr.addColorStop(0, '#f59e0b'); gr.addColorStop(0.5, '#c084fc'); gr.addColorStop(1, '#38bdf8');
            g.fillStyle = gr; g.fillRect(0, 0, w, h);
            g.fillStyle = '#ffffff';
            for (let x = 10; x < w; x += 24) g.fillRect(x, 10, 10, 12);
          });
          const fBot = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.005, 24), matDarkAl); fBot.position.y = 0.010;
          const fTop = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.005, 24), matDarkAl); fTop.position.y = 0.036;
          const hub  = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.026, 16), matMatteChar); hub.position.y = 0.023;
          const coil = new THREE.Mesh(
            new THREE.CylinderGeometry(0.046, 0.046, 0.021, 24),
            new THREE.MeshStandardMaterial({ map: ledTex, emissiveMap: ledTex, emissive: 0xffffff, emissiveIntensity: 0.85, roughness: 0.25 })
          );
          coil.position.y = 0.023;
          const cableCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.046, 0.016, 0.004),
            new THREE.Vector3(0.062, 0.012, 0.014),
            new THREE.Vector3(0.064, 0.013, 0.026)
          ]);
          const cable = new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 10, 0.0022, 6, false), matMatteChar);
          const ctrl = new THREE.Mesh(_makeBevelBox(0.022, 0.009, 0.040, 0.004, 0.0015), matMatteChar);
          ctrl.position.set(0.064, 0.013, 0.042);
          grp.add(fBot, fTop, hub, coil, cable, ctrl);
        } else {
          const bMesh = new THREE.Mesh(_makeBevelBox(0.11, 0.08, 0.11, 0.008, 0.003), matDarkAl);
          bMesh.position.y = 0.042;
          const tMesh = new THREE.Mesh(new THREE.BoxGeometry(0.114, 0.010, 0.114), matGoldPin);
          tMesh.position.y = 0.056;
          grp.add(bMesh, tMesh);
        }
        return grp;
      }

      // -----------------------------------------------------------------------
      // B. FOOD, DRINKS & GROCERIES — ZERO FLOATING LIDS, ZERO CLIPPING!
      // -----------------------------------------------------------------------
      if (item === 'mie') {
        // 2 Authentic Rectangular Indonesian Instant Noodle Packs (Indomie-style flat pillow pouches!)
        // Cleanly stacked/angled with zero overlap and zero floating parts!
        const miePackTex = _getUnboxTex('mie_pack_v3', 256, 256, (g, w, h) => {
          g.fillStyle = '#faf6ec'; g.fillRect(0, 0, w, h);
          g.fillStyle = '#dc2626'; g.fillRect(0, 0, w, 62);
          g.fillStyle = '#eab308'; g.fillRect(0, 62, w, 12);
          g.fillStyle = '#15803d'; g.fillRect(0, h - 38, w, 38);
          g.fillStyle = '#ffffff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center';
          g.fillText('MI KOS', w / 2, 44);
          // Steaming noodle bowl illustration
          g.fillStyle = '#f59e0b';
          g.beginPath(); g.ellipse(w / 2, 148, 66, 36, 0, 0, Math.PI * 2); g.fill();
          g.strokeStyle = '#fef08a'; g.lineWidth = 4;
          for (let i = -2; i <= 2; i++) {
            g.beginPath(); g.arc(w / 2 + i * 16, 146, 12, 0, Math.PI); g.stroke();
          }
          g.fillStyle = '#ffffff'; g.font = 'bold 17px sans-serif';
          g.fillText('GORENG SPESIAL', w / 2, h - 13);
        });
        const packMat  = new THREE.MeshStandardMaterial({ map: miePackTex, roughness: 0.30, metalness: 0.22 });
        const crimpMat = new THREE.MeshStandardMaterial({ color: 0xe5e0d6, roughness: 0.25, metalness: 0.65 });
        const packGeo  = _makePillowPouchGeo(0.118, 0.088, 0.032);

        [-0.022, 0.022].forEach((oz, idx) => {
          const p = new THREE.Group();
          const body = new THREE.Mesh(packGeo, packMat);
          // Left & right sealed foil crimps welded cleanly to exact edges (x = ±0.059)
          const cL = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.088, 0.003), crimpMat); cL.position.x = -0.062;
          const cR = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.088, 0.003), crimpMat); cR.position.x =  0.062;
          p.add(body, cL, cR);
          p.position.set(idx === 0 ? -0.012 : 0.012, 0.050 + idx * 0.008, oz);
          p.rotation.set(-0.18, idx === 0 ? -0.08 : 0.08, 0);
          grp.add(p);
        });
      } else if (item === 'kopi') {
        // 2 Specialty Stand-Up Coffee Pouches — Single pillowed mesh per pouch (ZERO z-fighting, ZERO clipping!)
        const kopiTex = _getUnboxTex('kopi_bag_v3', 256, 320, (g, w, h) => {
          g.fillStyle = '#332118'; g.fillRect(0, 0, w, h);
          g.fillStyle = '#f5efe2'; g.fillRect(24, 86, w - 48, 152);
          g.strokeStyle = '#b47438'; g.lineWidth = 4; g.strokeRect(32, 94, w - 64, 136);
          g.fillStyle = '#291a12'; g.font = 'bold 30px serif'; g.textAlign = 'center';
          g.fillText('KOPI KOS', w / 2, 144);
          g.fillStyle = '#9a5422'; g.font = 'bold 14px sans-serif';
          g.fillText('SINGLE ORIGIN · GAYO', w / 2, 174);
          g.fillStyle = '#5c4d42'; g.font = '600 12px monospace';
          g.fillText('MEDIUM ROAST · 250G', w / 2, 202);
          g.fillStyle = '#d97706'; g.fillRect(78, 214, 100, 4);
        });
        const bagMat  = new THREE.MeshStandardMaterial({ map: kopiTex, roughness: 0.44, metalness: 0.14 });
        const goldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.26, metalness: 0.72 });
        const bagGeo  = _makePillowPouchGeo(0.072, 0.108, 0.032);

        [-0.044, 0.044].forEach((ox, idx) => {
          const s = new THREE.Group();
          const body = new THREE.Mesh(bagGeo, bagMat);
          body.position.y = 0.056;
          // Gold crimp welded flush to exact top edge (y = 0.056 + 0.054 = 0.110)
          const crimp = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.009, 0.004), goldMat);
          crimp.position.y = 0.114;
          s.add(body, crimp);
          s.position.set(ox, 0, idx === 0 ? -0.008 : 0.008);
          s.rotation.y = idx === 0 ? -0.14 : 0.14;
          grp.add(s);
        });
      } else if (item === 'susu') {
        // 2 Authentic Gable-Top UHT Milk Cartons — Cleanly spaced (zero corner clipping!), roof & cap flush!
        const milkTex = _getUnboxTex('susu_uht_v3', 256, 256, (g, w, h) => {
          g.fillStyle = '#faf8f4'; g.fillRect(0, 0, w, h);
          g.fillStyle = '#0284c7'; g.fillRect(0, 68, w, 108);
          g.fillStyle = '#faf8f4';
          g.beginPath(); g.moveTo(0, 152); g.quadraticCurveTo(w * 0.35, 126, w * 0.7, 154); g.lineTo(w, 142); g.lineTo(w, 180); g.lineTo(0, 180); g.closePath(); g.fill();
          g.fillStyle = '#ffffff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center';
          g.fillText('SUSU', w / 2, 106);
          g.font = 'bold 16px sans-serif';
          g.fillText('FULL CREAM · UHT', w / 2, 130);
          g.fillStyle = '#0369a1'; g.font = 'bold 14px monospace'; g.fillText('1000 ML', w / 2, 214);
        });
        const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f4, roughness: 0.34 });
        const bodyMat  = new THREE.MeshStandardMaterial({ map: milkTex, roughness: 0.34 });
        const capMat   = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.28 });

        const gShape = new THREE.Shape();
        gShape.moveTo(-0.028, 0); gShape.lineTo(0.028, 0); gShape.lineTo(0, 0.026); gShape.closePath();
        const roofGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.056, bevelEnabled: false });
        roofGeo.translate(0, 0, -0.028); // Exact base at y=0, ridge at y=0.026!

        [-0.044, 0.044].forEach((ox, idx) => {
          const m = new THREE.Group();
          const base = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.104, 0.056), [bodyMat, bodyMat, whiteMat, whiteMat, bodyMat, bodyMat]);
          base.position.y = 0.052;
          const roof = new THREE.Mesh(roofGeo, whiteMat);
          roof.position.y = 0.104; // Flush on top of base!
          const fin = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.009, 0.056), whiteMat);
          fin.position.y = 0.134; // Flush on top of ridge!
          // Cap seated cleanly on right roof slope (slope angle atan2(0.026, 0.028) = 0.748 rad)
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.009, 0.009, 14), capMat);
          cap.position.set(0.015, 0.119, 0.010);
          cap.rotation.z = -0.75;
          m.add(base, roof, fin, cap);
          m.position.set(ox, 0, 0);
          m.rotation.y = idx === 0 ? 0.10 : -0.10;
          grp.add(m);
        });
      } else if (item === 'telur') {
        // Authentic Molded Pulp Egg Carton — TRUE HINGED LID PIVOT AT BACK SEAM (ZERO FLOATING!) + 3 Ovoid Eggs!
        const lidTex = _getUnboxTex('egg_lid_v3', 256, 128, (g, w, h) => {
          g.fillStyle = '#c4b197'; g.fillRect(0, 0, w, h);
          g.strokeStyle = '#6c5842'; g.lineWidth = 5; g.strokeRect(14, 14, w - 28, h - 28);
          g.fillStyle = '#4a3a2a'; g.font = 'bold 26px serif'; g.textAlign = 'center';
          g.fillText('TELUR KAMPUNG', w / 2, 62);
          g.font = 'bold 14px monospace'; g.fillText('FRESH FARM · GRADE A', w / 2, 92);
        });
        const eggTex = _getUnboxTex('egg_shell_v3', 128, 128, (g, w, h) => {
          g.fillStyle = '#d8ae86'; g.fillRect(0, 0, w, h);
          g.fillStyle = 'rgba(120,72,40,0.35)';
          for (let i = 0; i < 45; i++) g.fillRect((i * 37) % w, (i * 53) % h, 2.5, 2.5);
        });
        const pulpMat = new THREE.MeshStandardMaterial({ color: 0xc2af95, roughness: 0.94 });
        const lidMat  = new THREE.MeshStandardMaterial({ map: lidTex, roughness: 0.90 });
        const eggMat  = new THREE.MeshStandardMaterial({ map: eggTex, roughness: 0.22, metalness: 0.04 });

        const trayW = 0.156, trayH = 0.026, trayD = 0.068;
        const tray = new THREE.Mesh(_makeBevelBox(trayW, trayH, trayD, 0.006, 0.002), pulpMat);
        tray.position.y = trayH / 2;
        grp.add(tray);

        // TRUE HINGED LID PIVOT at exact back-top edge (0, trayH, -trayD/2)!
        const lidPivot = new THREE.Group();
        lidPivot.position.set(0, trayH, -trayD / 2);
        const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(trayW, 0.008, trayD), [pulpMat, pulpMat, lidMat, pulpMat, pulpMat, pulpMat]);
        lidMesh.position.set(0, 0.004, trayD / 2); // Offset forward from hinge!
        lidPivot.add(lidMesh);
        lidPivot.rotation.x = -1.12; // Opens cleanly backward while staying 100% attached!
        grp.add(lidPivot);

        // 3 True Ovoid Lathe Eggs seated firmly inside tray (bottom at y=0.016, top at y=0.070)
        const eggPts = [];
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const y = t * 0.052;
          const r = Math.sin(t * Math.PI) * (0.0205 - t * 0.0040);
          eggPts.push(new THREE.Vector2(Math.max(0.0005, r), y));
        }
        const eggGeo = new THREE.LatheGeometry(eggPts, 20);
        [-0.046, 0, 0.046].forEach((ox) => {
          const egg = new THREE.Mesh(eggGeo, eggMat);
          egg.position.set(ox, 0.018, 0);
          grp.add(egg);
        });
      } else if (item === 'snack') {
        // True Pillowed Flexible Foil Chips Bag (NOT a round sphere!) with welded metallic crimps
        const snackTex = _getUnboxTex('snack_bag_v3', 256, 320, (g, w, h) => {
          const gr = g.createLinearGradient(0, 0, 0, h);
          gr.addColorStop(0, '#ea580c'); gr.addColorStop(0.5, '#d97706'); gr.addColorStop(1, '#9a3412');
          g.fillStyle = gr; g.fillRect(0, 0, w, h);
          g.fillStyle = '#7f1d1d'; g.fillRect(0, 104, w, 92);
          g.fillStyle = '#fef3c7'; g.font = 'bold 42px sans-serif'; g.textAlign = 'center';
          g.fillText('KRIPZ!', w / 2, 154);
          g.fillStyle = '#fde68a'; g.font = 'bold 16px sans-serif';
          g.fillText('BALADO PEDAS GURIH', w / 2, 182);
          g.fillStyle = '#facc15';
          [[76, 246, 22], [128, 256, 26], [178, 242, 20]].forEach(([cx, cy, r]) => {
            g.beginPath(); g.ellipse(cx, cy, r, r * 0.65, 0.3, 0, Math.PI * 2); g.fill();
          });
        });
        const bagMat   = new THREE.MeshStandardMaterial({ map: snackTex, roughness: 0.26, metalness: 0.30 });
        const crimpMat = new THREE.MeshStandardMaterial({ color: 0xd8d2c7, roughness: 0.20, metalness: 0.76 });
        const bag = new THREE.Mesh(_makePillowPouchGeo(0.112, 0.136, 0.044), bagMat);
        bag.position.y = 0.076;
        // Welded flush to exact top (0.076 + 0.068 = 0.144) & bottom (0.076 - 0.068 = 0.008)
        const topC = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.010, 0.005), crimpMat); topC.position.y = 0.148;
        const botC = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.010, 0.005), crimpMat); botC.position.y = 0.004;
        grp.add(bag, topC, botC);
      } else {
        // Authentic Nasi Padang Rendang Bento — TRUE HINGED CLAMSHELL LID AT BACK SEAM + All Toppings Seated Snugly Inside!
        const kraftMat  = new THREE.MeshStandardMaterial({ color: 0xd4b48a, roughness: 0.78 });
        const leafMat   = new THREE.MeshStandardMaterial({ color: 0x2a662f, roughness: 0.50 });
        const riceMat   = new THREE.MeshStandardMaterial({ color: 0xfcfaf5, roughness: 0.86 });
        const rendMat   = new THREE.MeshStandardMaterial({ color: 0x6b2a10, roughness: 0.32, metalness: 0.08 });
        const vegMat    = new THREE.MeshStandardMaterial({ color: 0x3b7a38, roughness: 0.65 });
        const sambalMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.24 });
        const eggWMat   = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.35 });
        const yolkMat   = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42 });
        const timunMat  = new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.38 });
        const woodMat   = new THREE.MeshStandardMaterial({ color: 0xdeb887, roughness: 0.72 });

        const boxW = 0.156, boxH = 0.032, boxD = 0.114;
        const tray = new THREE.Mesh(_makeBevelBox(boxW, boxH, boxD, 0.006, 0.002), kraftMat);
        tray.position.y = boxH / 2;
        grp.add(tray);

        // TRUE HINGED CLAMSHELL LID PIVOT at exact back-top edge (0, boxH, -boxD/2)!
        const lidPivot = new THREE.Group();
        lidPivot.position.set(0, boxH, -boxD / 2);
        const lidMesh = new THREE.Mesh(_makeBevelBox(boxW, 0.008, boxD, 0.006, 0.0018), kraftMat);
        lidMesh.position.set(0, 0.004, boxD / 2);
        lidPivot.add(lidMesh);
        lidPivot.rotation.x = -1.05; // Physically attached at the hinge!
        grp.add(lidPivot);

        // Banana leaf liner flush on top of tray (y = 0.032..0.035)
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.140, 0.003, 0.098), leafMat);
        leaf.position.y = 0.0335;
        // Fluffy white rice dome seated firmly at y = 0.035
        const rice = new THREE.Mesh(new THREE.SphereGeometry(0.034, 16, 12), riceMat);
        rice.scale.set(1.10, 0.62, 1.02);
        rice.position.set(-0.032, 0.044, 0.004);
        // 2 Glossy Rendang chunks seated at y = 0.044
        const r1 = new THREE.Mesh(_makeBevelBox(0.034, 0.018, 0.026, 0.005, 0.003), rendMat);
        r1.position.set(0.028, 0.044, -0.018); r1.rotation.y = 0.25;
        const r2 = new THREE.Mesh(_makeBevelBox(0.026, 0.016, 0.022, 0.004, 0.003), rendMat);
        r2.position.set(0.044, 0.043, 0.008); r2.rotation.y = -0.32;
        // Half Telur Balado seated neatly inside tray
        const eggW = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 10), eggWMat);
        eggW.scale.set(1.0, 0.46, 1.22); eggW.position.set(0.004, 0.040, -0.028);
        const yolk = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 10, 8), yolkMat);
        yolk.scale.set(1.0, 0.50, 1.0); yolk.position.set(0.004, 0.045, -0.028);
        // Sayur Daun Singkong + Timun + Sambal + Wooden Spoon neatly INSIDE tray perimeter
        const veg = new THREE.Mesh(new THREE.SphereGeometry(0.020, 10, 8), vegMat);
        veg.scale.set(1.20, 0.48, 0.90); veg.position.set(0.020, 0.040, 0.024);
        const timun = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.0035, 14), timunMat);
        timun.position.set(-0.008, 0.037, 0.028);
        const sambal = new THREE.Mesh(new THREE.SphereGeometry(0.010, 10, 8), sambalMat);
        sambal.scale.set(1.12, 0.42, 1.12); sambal.position.set(0.044, 0.039, 0.028);
        const spoon = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.0025, 0.009), woodMat);
        spoon.position.set(0.004, 0.037, 0.042);
        grp.add(leaf, rice, r1, r2, eggW, yolk, veg, timun, sambal, spoon);
      }

      return grp;
    }

    function playDoorKnock() {
      [0, 170, 340].forEach((delay) => {
        setTimeout(() => {
          G.playTone(135, 0.065, 'triangle', 0.12);
          G.playTone(95, 0.055, 'sine', 0.10);
        }, delay);
      });
    }

    function playUnboxLiftSound() {
      // Soft rising levitation hum
      G.playTone(196, 0.18, 'sine', 0.045);
      setTimeout(() => G.playTone(261.63, 0.20, 'triangle', 0.045), 140);
      setTimeout(() => G.playTone(329.63, 0.22, 'sine', 0.04), 300);
    }

    function playUnboxTensionSound() {
      // Subtle anticipation rattle ticks leading into the burst
      [0, 120, 230, 320, 395].forEach((delay, idx) => {
        setTimeout(() => {
          G.playTone(240 + idx * 55, 0.055, 'triangle', 0.035 + idx * 0.006);
        }, delay);
      });
    }

    function playUnboxPopSound(cat) {
      // Layered tactile tape-rip + woody cardboard pop + category-tailored reveal chord
      G.playTone(145, 0.07, 'sawtooth', 0.055);
      setTimeout(() => G.playTone(92, 0.09, 'triangle', 0.075), 25);
      if (cat === 'tech') {
        // Rich studio synth fifth + warm shimmer
        setTimeout(() => G.playTone(293.66, 0.24, 'triangle', 0.065), 55);
        setTimeout(() => G.playTone(440.00, 0.24, 'triangle', 0.065), 125);
        setTimeout(() => G.playTone(587.33, 0.28, 'sine', 0.070), 205);
        setTimeout(() => G.playTone(880.00, 0.36, 'sine', 0.065), 290);
      } else if (cat === 'decor') {
        // Warm organic marimba chord
        setTimeout(() => G.playTone(392.00, 0.20, 'sine', 0.065), 55);
        setTimeout(() => G.playTone(493.88, 0.22, 'sine', 0.065), 130);
        setTimeout(() => G.playTone(587.33, 0.26, 'triangle', 0.060), 210);
        setTimeout(() => G.playTone(783.99, 0.34, 'sine', 0.060), 295);
      } else {
        // Crisp culinary / cold-chain major-9th reveal arpeggio
        setTimeout(() => G.playTone(523.25, 0.16, 'triangle', 0.065), 60);
        setTimeout(() => G.playTone(659.25, 0.16, 'triangle', 0.065), 135);
        setTimeout(() => G.playTone(783.99, 0.20, 'sine', 0.070), 215);
        setTimeout(() => G.playTone(1046.50, 0.30, 'sine', 0.060), 300);
      }
    }

    function playUnboxAbsorbSound() {
      // Clean pickup chime right when item enters inventory
      G.playTone(880, 0.09, 'sine', 0.07);
      setTimeout(() => G.playTone(1174.66, 0.14, 'triangle', 0.075), 75);
      setTimeout(() => G.playTone(1567.98, 0.18, 'sine', 0.055), 150);
    }

    const deliverySystem = {
      pending: [],   // { id, item, label, eta, totalEta }
      parcels: [],   // { id, item, label, mesh, slotIdx, layer, targetY, animT }
      unboxing: [],  // choreographed 4-stage unboxing animations
      nextId: 1,
      uiAccum: 0
    }; G.deliverySystem = deliverySystem;

    function pushCourierWhatUpMessage(label) {
      if (typeof G.phoneState === 'undefined' || !G.phoneState.chats) return;
      let kurir = G.phoneState.chats.find(c => c.id === 'kurir');
      const hh = String(Math.floor(G.sim.minutes / 60) % 24).padStart(2, '0');
      const mm = String(Math.floor(G.sim.minutes % 60)).padStart(2, '0');
      const timeStr = hh + ':' + mm;
      const text = `Permisi kak, paket ${label} untuk Kamar 04 sudah ditaruh di keset depan pintu ya!`;
      if (!kurir) {
        kurir = {
          id: 'kurir',
          name: 'Kurir KosExpress',
          role: 'Pengiriman Kilat',
          avatar: 'KE',
          color: '#0284c7',
          unread: true,
          messages: [],
          replies: [
            { text: 'Oke makasih mas, langsung diambil!', mood: 3, reply: 'Siap kak, makasih juga sudah order di KosMart!' }
          ]
        };
        G.phoneState.chats.unshift(kurir);
      }
      kurir.unread = true;
      kurir.messages.push({ from: 'them', text, time: timeStr });
      if (kurir.messages.length > 8) kurir.messages.shift();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
    }

    function syncDeliveryTrackers() {
      const pendCount = deliverySystem.pending.length;
      const readyCount = deliverySystem.parcels.length;
      const show = (pendCount > 0 || readyCount > 0);
      let txt = '';
      let pill = '';
      let isReady = false;

      if (pendCount > 0) {
        const next = deliverySystem.pending[0];
        const sec = Math.max(1, Math.ceil(next.eta));
        const phase = (next.eta / next.totalEta) > 0.65 ? 'Dikemas' : 'Kurir OTW';
        txt = `${phase}: ${next.label}` + (pendCount > 1 ? ` (+${pendCount - 1} lainnya)` : '');
        pill = `${sec}d`;
      } else if (readyCount > 0) {
        isReady = true;
        txt = `${readyCount} Paket tiba di depan pintu — Ambil [E]`;
        pill = 'TIBA';
      }

      [['km-pc-tracker', 'km-pc-trk-txt', 'km-pc-trk-pill'], ['km-hp-tracker', 'km-hp-trk-txt', 'km-hp-trk-pill']].forEach(([boxId, txtId, pillId]) => {
        const box = document.getElementById(boxId);
        if (!box) return;
        box.classList.toggle('visible', show);
        box.classList.toggle('ready', isReady);
        const tEl = document.getElementById(txtId);
        const pEl = document.getElementById(pillId);
        if (tEl) tEl.textContent = txt;
        if (pEl) pEl.textContent = pill;
      });
    }

    function queueDeliveryOrder(item, label) {
      const eta = 10; // 10 seconds real-time courier delivery
      deliverySystem.pending.push({
        id: deliverySystem.nextId++,
        item,
        label,
        eta,
        totalEta: eta
      });
      syncDeliveryTrackers();
      G.showToast(`Pesanan ${label} diproses! Kurir tiba dalam ${eta} detik.`);
    }

    function spawnDeliveredParcel(order) {
      // Find lowest occupied slot (clean grid placement + vertical stacking if > 6)
      const slotCounts = new Array(G.PARCEL_SLOTS.length).fill(0);
      deliverySystem.parcels.forEach(p => { slotCounts[p.slotIdx]++; });
      let bestSlot = 0;
      for (let i = 1; i < slotCounts.length; i++) {
        if (slotCounts[i] < slotCounts[bestSlot]) bestSlot = i;
      }
      const layer = slotCounts[bestSlot];
      const slot = G.PARCEL_SLOTS[bestSlot];

      const mesh = createParcelBoxMesh(order);
      const baseY = 0.008 + layer * 0.168;
      mesh.position.set(slot.x, baseY + 0.35, slot.z);
      mesh.rotation.y = ((order.id * 37) % 15 - 7) * 0.02;
      mesh.scale.set(0.85, 0.85, 0.85);
      G.deliveryZoneGroup.add(mesh);

      deliverySystem.parcels.push({
        id: order.id,
        item: order.item,
        label: order.label,
        mesh,
        slotIdx: bestSlot,
        layer,
        targetY: baseY,
        animT: 0
      });

      playDoorKnock();
      pushCourierWhatUpMessage(order.label);
      syncDeliveryTrackers();
      G.showToast(`Paket ${order.label} tiba di keset depan pintu!`);
    }

    function applyUnboxedItem(item, label) {
      if (item === 'mie') {
        G.sim.mie += 2;
        G.showToast('Unboxing selesai! +2 Mi Cup masuk slot [1]');
      } else if (item === 'kopi') {
        G.sim.kopi += 2;
        G.showToast('Unboxing selesai! +2 Kopi Sachet masuk slot [2]');
      } else if (item === 'susu') {
        G.sim.susu += 2;
        if (G.sim.kwh > 0) G.sim.fridgeFreshness = 100;
        G.showToast('Unboxing selesai! +2 Susu UHT tersimpan di Kulkas');
      } else if (item === 'telur') {
        G.sim.telur += 3;
        if (G.sim.kwh > 0) G.sim.fridgeFreshness = 100;
        G.showToast('Unboxing selesai! +3 Telur Segar tertata di Kulkas');
      } else if (item === 'snack') {
        G.sim.snack += 2;
        if (G.sim.kwh > 0) G.sim.fridgeFreshness = 100;
        G.showToast('Unboxing selesai! +2 Camilan masuk Kulkas');
      } else if (item === 'warteg') {
        G.serveWartegOnTable();
      } else if (typeof item === 'string' && item.startsWith('eq:')) {
        const eqId = item.slice(3);
        G.ensureEquipmentState();
        const spec = G.getEquipmentSpec(eqId);
        if (spec) {
          G.sim.equipment[eqId].owned = true;
          if (typeof G.saveStage4Progress === 'function') G.saveStage4Progress();
          G.showToast(`Unboxing selesai! ${spec.name} masuk kepemilikan (${spec.cat === 'hardware' ? 'pasang di This PC' : 'pasang di Kamar Saya'}).`);
        }
        if (typeof renderPcEquipmentPanel === 'function') renderPcEquipmentPanel();
        if (typeof renderThisPcApp === 'function') renderThisPcApp();
        if (typeof G.phoneState !== 'undefined' && G.phoneState.open && (G.phoneState.activeApp === 'kosmart' || G.phoneState.activeApp === 'kamar')) {
          G.renderPhoneApp(G.phoneState.activeApp);
        }
      }
      G.updateSimHUD();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
    }

    function buyEquipment(id) {
      G.ensureEquipmentState();
      const spec = G.getEquipmentSpec(id);
      if (!spec) return false;
      const status = G.getEquipmentStatus(id);
      if (status === 'owned' || status === 'installed') {
        G.showToast(`${spec.name} sudah kamu miliki!`);
        return false;
      }
      if (status === 'pending') {
        G.showToast(`${spec.name} masih dalam pengiriman KosExpress!`);
        return false;
      }
      if (G.sim.money < spec.price) {
        G.playTone(220, 0.09, 'triangle', 0.05);
        G.showToast(`Saldo KosPay kurang! Butuh ${G.formatRp(spec.price)} untuk ${spec.name}.`);
        return false;
      }
      G.sim.money -= spec.price;
      G.sim.spentToday += spec.price;
      if (typeof G.logPhoneTx === 'function') G.logPhoneTx(`KosMart: ${spec.name}`, spec.price, 'out');
      queueDeliveryOrder('eq:' + spec.id, spec.name);
      G.updateSimHUD();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
      if (typeof renderPcEquipmentPanel === 'function') renderPcEquipmentPanel();
      if (typeof renderThisPcApp === 'function') renderThisPcApp();
      if (typeof G.phoneState !== 'undefined' && G.phoneState.open && (G.phoneState.activeApp === 'kosmart' || G.phoneState.activeApp === 'kamar')) {
        G.renderPhoneApp(G.phoneState.activeApp);
      }
      return true;
    }

    function toggleInstallEquipment(id) {
      G.ensureEquipmentState();
      const spec = G.getEquipmentSpec(id);
      if (!spec) return false;
      const st = G.sim.equipment[id];
      if (!st || !st.owned) {
        G.showToast(`Beli & unbox ${spec ? spec.name : id} dulu di KosMart.`);
        return false;
      }
      if (!st.installed) {
        // Move any previously installed item in the same slot back to storage (keep owned=true!)
        G.EQUIPMENT_CATALOG.forEach(other => {
          if (other.id !== spec.id && other.slot === spec.slot && G.sim.equipment[other.id]) {
            G.sim.equipment[other.id].installed = false;
          }
        });
        st.installed = true;
        G.playUpgradeInstallSfx();
        const mesh = G.eqSlotMeshes[spec.id] || null;
        if (typeof G.syncRoomUpgradeMeshes === 'function') G.syncRoomUpgradeMeshes(mesh);
        G.showToast(`${spec.name} terpasang!`);
      if (typeof G.saveStage4Progress === 'function') G.saveStage4Progress();
      } else {
        st.installed = false;
        G.playTone(320, 0.07, 'triangle', 0.045);
        if (typeof G.syncRoomUpgradeMeshes === 'function') G.syncRoomUpgradeMeshes(null);
        G.showToast(`${spec.name} dilepas & masuk penyimpanan.`);
      if (typeof G.saveStage4Progress === 'function') G.saveStage4Progress();
      }
      G.updateSimHUD();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
      if (typeof renderPcEquipmentPanel === 'function') renderPcEquipmentPanel();
      if (typeof renderThisPcApp === 'function') renderThisPcApp();
      if (typeof G.syncWin98Tray === 'function') G.syncWin98Tray();
      if (typeof G.syncKosWorkRigBar === 'function') G.syncKosWorkRigBar();
      if (typeof G.phoneState !== 'undefined' && G.phoneState.open && (G.phoneState.activeApp === 'kosmart' || G.phoneState.activeApp === 'kamar')) {
        G.renderPhoneApp(G.phoneState.activeApp);
      }
      return true;
    }

    function renderPcEquipmentPanel(cat) {
      const panel = document.getElementById('km-eq-panel');
      if (!panel) return;
      G.ensureEquipmentState();
      const activeCat = cat || panel.dataset.activeCat || 'hardware';
      panel.dataset.activeCat = activeCat;
      const list = G.EQUIPMENT_CATALOG.filter(s => s.cat === activeCat);
      panel.innerHTML = `<div class="km-eq-grid">${list.map(spec => {
        const status = G.getEquipmentStatus(spec.id);
        const badgeTxt = G.EQUIPMENT_STATUS_LABEL[status] || 'Belum Dibeli';
        const btnCls = status === 'installed' ? ' installed' : (status === 'owned' ? ' owned' : '');
        const btnTxt = status === 'available' ? 'Beli via KosPay'
          : status === 'pending' ? 'Dalam Pengiriman'
          : status === 'owned' ? 'Pasang'
          : 'Lepas';
        const disabled = status === 'pending' ? ' disabled' : '';
        const thumbUrl = G.getProductThumbUrl(spec.id);
        return `
          <div class="km-eq-card">
            <div class="km-thumb-wrap">
              <img src="${thumbUrl}" alt="${spec.name}" loading="lazy">
              <span class="eq-badge ${status} km-corner-badge">${badgeTxt}</span>
            </div>
            <div class="km-card-pad">
              <div class="km-eq-name">${spec.name}</div>
              <div class="km-rating-row"><span class="star">&#9733;</span> 4.9 · KosMart Official</div>
              <div class="km-eq-desc">${spec.desc}</div>
              <div class="km-eq-benefit">${spec.benefit}</div>
              <div class="km-eq-foot" style="margin-top:auto;">
                <span class="km-eq-price">${status === 'available' ? G.formatRp(spec.price) : badgeTxt}</span>
                <button class="km-eq-btn${btnCls}" data-eq-act="${spec.id}" data-eq-status="${status}"${disabled}>${btnTxt}</button>
              </div>
            </div>
          </div>`;
      }).join('')}</div>`;
      panel.querySelectorAll('[data-eq-act]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.eqAct;
          const st = btn.dataset.eqStatus;
          if (st === 'available') buyEquipment(id);
          else if (st === 'owned' || st === 'installed') toggleInstallEquipment(id);
        });
      });
    }

    function renderThisPcApp() {
      const root = document.getElementById('this-pc-root');
      if (!root) return;
      G.ensureEquipmentState();
      const hw = G.getHardwareStats();
      const _diff = typeof G.getActiveDifficulty === 'function' ? G.getActiveDifficulty() : { kwhMult: 1.0 };
      const pcKwhSec = (0.018 + hw.extraKwhPerSec) * (_diff.kwhMult || 1.0);
      const pcKwhHr = pcKwhSec * 3600 * (1 / 60); // displayed as scaled game-rate kWh/mnt
      const payPct = Math.round(hw.payBonus * 100);
      const timePct = Math.round(hw.timeReduce * 100);
      const engPct = Math.round(hw.energyReduce * 100);
      const slotName = (slot, fallback) => hw.activeSlots[slot] ? hw.activeSlots[slot].name : fallback;

      const hwItems = G.EQUIPMENT_CATALOG.filter(s => s.cat === 'hardware');
      root.innerHTML = `
        <div class="sys-hero">
          <div>
            <div class="sys-hero-kicker">KosOS 11 Pro · System Properties</div>
            <div class="sys-hero-title">This PC — KosRig Station</div>
            <div class="sys-hero-sub">CPU: ${slotName('cpu', 'Dual-Core Kos Base')} · GPU: ${slotName('gpu', 'Integrated Graphics')} · RAM: ${slotName('ram', '8GB Single')} · SSD: ${slotName('storage', 'HDD 500GB')}</div>
          </div>
          <div class="sys-pwr-chip">
            <span>Daya PC Aktif</span>
            <strong>${pcKwhSec.toFixed(3)} kWh/s</strong>
          </div>
        </div>
        <div class="sys-metrics-grid">
          <div class="sys-metric-card">
            <span>Bonus Bayaran</span>
            <strong>+${payPct}%</strong>
            <small>Cap seimbang: +45%</small>
            <div class="sys-meter-track"><div class="sys-meter-fill" style="width:${Math.min(100, (payPct / 45) * 100)}%"></div></div>
          </div>
          <div class="sys-metric-card">
            <span>Efisiensi Durasi</span>
            <strong>-${timePct}%</strong>
            <small>Cap seimbang: -30%</small>
            <div class="sys-meter-track"><div class="sys-meter-fill amber" style="width:${Math.min(100, (timePct / 30) * 100)}%"></div></div>
          </div>
          <div class="sys-metric-card">
            <span>Hemat Energi Kerja</span>
            <strong>-${engPct}%</strong>
            <small>Cap total: -25% (HW+Comfort)</small>
            <div class="sys-meter-track"><div class="sys-meter-fill emerald" style="width:${Math.min(100, (engPct / 25) * 100)}%"></div></div>
          </div>
        </div>
        <div class="sys-sec-title">Hardware &amp; Periferal (${hwItems.filter(i => G.sim.equipment[i.id].installed).length}/${hwItems.length} terpasang) · Perkiraan ${(pcKwhHr).toFixed(2)} kWh/mnt kerja</div>
        <div class="sys-hw-grid">
          ${hwItems.map(spec => {
            const status = G.getEquipmentStatus(spec.id);
            const badgeTxt = G.EQUIPMENT_STATUS_LABEL[status];
            const btn = status === 'installed'
              ? `<button class="sys-eq-btn remove" data-sys-toggle="${spec.id}">Lepas</button>`
              : status === 'owned'
              ? `<button class="sys-eq-btn" data-sys-toggle="${spec.id}">Pasang</button>`
              : `<button class="sys-eq-btn" disabled>${status === 'pending' ? 'Dikirim' : 'Beli di KosMart'}</button>`;
            return `
              <div class="sys-hw-card${status === 'installed' ? ' is-installed' : ''}">
                <img class="sys-hw-thumb" src="${G.getProductThumbUrl(spec.id)}" alt="${spec.name}" loading="lazy">
                <div class="sys-hw-top">
                  <span class="sys-hw-slot">${spec.slot.toUpperCase()}</span>
                  <span class="eq-badge ${status}">${badgeTxt}</span>
                </div>
                <div class="sys-hw-name">${spec.name}</div>
                <div class="sys-hw-spec">${spec.benefit}</div>
                <div class="sys-hw-foot">
                  <span class="sys-hw-pwr">${spec.extraKwh > 0 ? '+' + spec.extraKwh.toFixed(3) + ' kWh/s' : 'Hemat Daya'}</span>
                  ${btn}
                </div>
              </div>`;
          }).join('')}
        </div>`;
      root.querySelectorAll('[data-sys-toggle]').forEach(btn => {
        btn.addEventListener('click', () => toggleInstallEquipment(btn.dataset.sysToggle));
      });
    }


    // Pre-allocated permanent unboxing PointLight & shared sparkle geometry/materials (zero shader recompile on unbox!)
    const unboxRevealLight = new THREE.PointLight(0xfbbf24, 0, 1.8);
    unboxRevealLight.position.set(0.74, 1.25, 2.08);
    G.scene.add(unboxRevealLight);
    const _unboxSparkleGeo = new THREE.OctahedronGeometry(0.012, 0);
    const _unboxConfettiGeo = new THREE.PlaneGeometry(0.022, 0.014);
    const _unboxRingGeo = new THREE.TorusGeometry(0.14, 0.0055, 8, 32);
    const _unboxBeamGeo = new THREE.CylinderGeometry(0.16, 0.09, 0.58, 20, 1, true);
    const _unboxSparkleMatPool = [
      new THREE.MeshBasicMaterial({ color: 0xfaf8f4, transparent: true, opacity: 1 }),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 1 }),
      new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 1 })
    ];
    const _unboxConfettiMat = new THREE.MeshBasicMaterial({ color: 0xe6d7c1, transparent: true, opacity: 0.92, side: THREE.DoubleSide });

    function _getUnboxBannerMeta(item, label) {
      const cat = _classifyParcelCategory(item);
      if (typeof item === 'string' && item.startsWith('eq:')) {
        const spec = (typeof G.getEquipmentSpec === 'function') ? G.getEquipmentSpec(item.slice(3)) : null;
        if (spec) {
          return {
            cat,
            kicker: cat === 'tech' ? 'HARDWARE PC · COLLECTOR' : (spec.cat === 'furniture' ? 'FURNITUR STUDIO' : 'DEKORASI JAPANDI'),
            title: spec.name,
            stat: spec.benefit || 'Tersimpan di Inventaris',
            accent: cat === 'tech' ? '#F59E0B' : '#7C9468'
          };
        }
      }
      const foodMap = {
        mie:    { kicker: 'PANTRY KOS · HANGAT',   title: 'Mi Cup Instan (×2)',      stat: 'Masuk Slot [1] · Masak di Dapur', accent: '#EA580C' },
        kopi:   { kicker: 'COFFEE BAR · ARABICA',  title: 'Kopi Sachet (×2)',        stat: 'Masuk Slot [2] · Seduh di Dapur', accent: '#D97706' },
        susu:   { kicker: 'COLD PACK · SEGAR',     title: 'Susu UHT Full Cream (×2)',stat: 'Masuk Kulkas · Bonus Kopi Susu',  accent: '#38BDF8' },
        telur:  { kicker: 'COLD PACK · PROTEIN',   title: 'Telur Segar (×3)',        stat: 'Masuk Kulkas · Bonus Mi Spesial', accent: '#38BDF8' },
        snack:  { kicker: 'COLD PACK · CAMILAN',   title: 'Camilan Keripik (×2)',    stat: 'Masuk Kulkas · +Mood Cepat',      accent: '#F59E0B' },
        warteg: { kicker: 'KULINER KOS · HOT FOOD',title: 'Nasi Padang Rendang',     stat: '+55% Lapar · +12% Mood',          accent: '#EA580C' }
      };
      const f = foodMap[item] || { kicker: 'PAKET KOS', title: label || 'Barang Baru', stat: 'Unboxing Berhasil', accent: '#F59E0B' };
      return Object.assign({ cat }, f);
    }

    function showUnboxRevealBanner(meta) {
      const el = document.getElementById('unbox-reveal-banner');
      if (!el) return;
      el.style.setProperty('--ub-accent', meta.accent || '#F59E0B');
      const k = document.getElementById('ub-kicker-txt');
      const t = document.getElementById('ub-title-txt');
      const s = document.getElementById('ub-stat-txt');
      if (k) k.textContent = meta.kicker;
      if (t) t.textContent = meta.title;
      if (s) s.textContent = meta.stat;
      el.classList.add('show');
    }

    function hideUnboxRevealBanner() {
      const el = document.getElementById('unbox-reveal-banner');
      if (el) el.classList.remove('show');
      const vig = document.getElementById('unbox-vignette');
      if (vig) vig.classList.remove('show');
    }

    function spawnUnboxSparkles(origin, accentColor) {
      const spks = [];
      _unboxSparkleMatPool[1].color.setHex(accentColor || 0xf59e0b);
      for (let i = 0; i < 24; i++) {
        const isConfetti = i >= 14;
        const mat = isConfetti ? _unboxConfettiMat.clone() : _unboxSparkleMatPool[i % 3].clone();
        const m = new THREE.Mesh(isConfetti ? _unboxConfettiGeo : _unboxSparkleGeo, mat);
        m.position.copy(origin);
        const angle = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const speed = (isConfetti ? 0.36 : 0.26) + Math.random() * 0.44;
        const vy = (isConfetti ? 0.82 : 0.68) + Math.random() * 0.58;
        G.scene.add(m);
        spks.push({
          mesh: m,
          mat,
          isConfetti,
          opacity: 1,
          vx: Math.cos(angle) * speed,
          vy,
          vz: Math.sin(angle) * speed
        });
      }
      return spks;
    }

    function unboxNextParcel() {
      if (!deliverySystem.parcels.length) return;
      const p = deliverySystem.parcels.pop();
      const worldPos = new THREE.Vector3();
      p.mesh.getWorldPosition(worldPos);
      const reachTarget = worldPos.clone();
      reachTarget.y += 0.08;

      const doUnbox = () => {
        // Reparent box from deliveryZoneGroup to world scene for free levitation
        const startPos = new THREE.Vector3();
        p.mesh.getWorldPosition(startPos);
        const startRotY = p.mesh.rotation.y;
        G.deliveryZoneGroup.remove(p.mesh);
        p.mesh.position.copy(startPos);
        p.mesh.scale.set(1, 1, 1);
        G.scene.add(p.mesh);

        // Hover target: chest/eye-level between mat and player so it's framed cleanly
        const hoverPos = new THREE.Vector3(
          THREE.MathUtils.lerp(startPos.x, G.charCtrl.pos.x, 0.38),
          1.16,
          THREE.MathUtils.lerp(startPos.z, G.charCtrl.pos.z, 0.38)
        );

        // Build the 3D item inside the box (no flat ring underneath!)
        const itemMesh = createUnboxedItemMesh(p.item);
        itemMesh.visible = false;
        itemMesh.position.copy(hoverPos);
        itemMesh.scale.set(0.15, 0.15, 0.15);
        G.scene.add(itemMesh);

        // Reuse permanent reveal PointLight (zero WebGL shader recompile hitch!)
        const accentColor = p.mesh.userData.accentColor || 0xfbbf24;
        unboxRevealLight.color.setHex(accentColor);
        unboxRevealLight.intensity = 0;
        unboxRevealLight.position.set(hoverPos.x, hoverPos.y + 0.22, hoverPos.z);
        const revealLight = unboxRevealLight;

        playUnboxLiftSound();
        const meta = _getUnboxBannerMeta(p.item, p.label);
        // Vignette overlay disabled (no unboxing cutscene)

        // Expanding shockwave halo ring + soft vertical reveal light beam
        const ringMat = new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
        const ringMesh = new THREE.Mesh(_unboxRingGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2;
        ringMesh.position.set(hoverPos.x, hoverPos.y + 0.14, hoverPos.z);
        ringMesh.visible = false;
        G.scene.add(ringMesh);

        const beamMat = new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
        const beamMesh = new THREE.Mesh(_unboxBeamGeo, beamMat);
        beamMesh.position.set(hoverPos.x, hoverPos.y + 0.36, hoverPos.z);
        beamMesh.visible = false;
        G.scene.add(beamMesh);

        deliverySystem.unboxing.push({
          item: p.item,
          label: p.label,
          meta,
          boxMesh: p.mesh,
          itemMesh,
          revealLight,
          ringMesh,
          ringMat,
          beamMesh,
          beamMat,
          startPos,
          hoverPos,
          startRotY,
          t: 0,
          tensionPlayed: false,
          popped: false,
          bannerShown: false,
          sparkles: [],
          absorbStartPos: new THREE.Vector3(),
          absorbStarted: false
        });
        syncDeliveryTrackers();
      };

      if (typeof G.triggerArmReach === 'function') {
        G.triggerArmReach(reachTarget, doUnbox);
      } else {
        doUnbox();
      }
    }

    function clearAllDeliveries() {
      deliverySystem.pending = [];
      deliverySystem.parcels.forEach(p => G.deliveryZoneGroup.remove(p.mesh));
      deliverySystem.parcels = [];
      deliverySystem.unboxing.forEach(u => {
        if (u.boxMesh) G.scene.remove(u.boxMesh);
        if (u.itemMesh) G.scene.remove(u.itemMesh);
        if (u.revealLight) u.revealLight.intensity = 0;
        if (u.sparkles) u.sparkles.forEach(s => G.scene.remove(s.mesh));
      });
      deliverySystem.unboxing = [];
      G.deliveryBeaconMat.opacity = 0;
      syncDeliveryTrackers();
    }

    function easeOutBack(x) {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }

    function easeInOutCubic(x) {
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    }

    function tickDeliverySystem(dt) {
      // 1. Advance courier countdown timers (ticks live even while PC/HP is open!)
      let changed = false;
      for (let i = deliverySystem.pending.length - 1; i >= 0; i--) {
        const ord = deliverySystem.pending[i];
        ord.eta -= dt;
        if (ord.eta <= 0) {
          deliverySystem.pending.splice(i, 1);
          spawnDeliveredParcel(ord);
          changed = true;
        }
      }

      // 2. Smooth arrival drop-bounce animation for waiting parcels
      for (let i = 0; i < deliverySystem.parcels.length; i++) {
        const p = deliverySystem.parcels[i];
        if (p.animT < 1) {
          p.animT = Math.min(1, p.animT + dt * 3.8);
          const ease = 1 - Math.pow(1 - p.animT, 3);
          p.mesh.position.y = THREE.MathUtils.lerp(p.targetY + 0.35, p.targetY, ease);
          const sc = THREE.MathUtils.lerp(0.85, 1.0, ease);
          p.mesh.scale.set(sc, sc, sc);
        }
      }

      // 3. Deliberate 5-Stage Disney-Principles Unboxing Sequence (~3.35s total)
      //    Stage 1 (0.00 - 0.68s): Weighty squash anticipation -> graceful parabolic levitation + 180° turn
      //    Stage 2 (0.68 - 1.20s): Anticipation rattle/shake + slight bulge + rising warm seam glow
      //    Stage 3 (1.20 - 1.75s): Overlapping burst (tape snaps, L/R flaps whip open first, F/B follow +0.10s,
      //                            box recoils downward, 14 sparkles rise, real PointLight flares)
      //    Stage 4 (1.42 - 2.75s): Hero 3D item rises smoothly out of box to 1.55x scale & holds for slow admire
      //                            while empty box gently shrinks away beneath (1.92 - 2.42s)
      //    Stage 5 (2.75 - 3.35s): Micro pullback anticipation -> curved arc zip straight into player chest -> award!
      for (let i = deliverySystem.unboxing.length - 1; i >= 0; i--) {
        const u = deliverySystem.unboxing[i];
        u.t += dt;
        const t = u.t;
        const flaps = u.boxMesh.userData.flaps;
        const tape = u.boxMesh.userData.tapeGroup;
        const glowMat = u.boxMesh.userData.innerGlowMat;

        // Stage 1: Squash-before-lift (0 -> 0.12s) + Weighty Levitation (0.12 -> 0.68s)
        if (t <= 0.12) {
          const sq = Math.sin((t / 0.12) * Math.PI);
          u.boxMesh.position.copy(u.startPos);
          u.boxMesh.scale.set(1 + sq * 0.12, 1 - sq * 0.14, 1 + sq * 0.12);
        } else if (t <= 0.68) {
          const k = Math.min(1, (t - 0.12) / 0.56);
          const e = easeInOutCubic(k);
          u.boxMesh.position.lerpVectors(u.startPos, u.hoverPos, e);
          // Slight vertical stretch while rising, settling cleanly at apex
          const stretch = Math.sin(k * Math.PI) * 0.09;
          u.boxMesh.scale.set(1 - stretch * 0.5, 1 + stretch, 1 - stretch * 0.5);
          u.boxMesh.rotation.y = u.startRotY + e * Math.PI;
          u.boxMesh.rotation.z = Math.sin(k * Math.PI) * 0.06;
        } else if (t <= 1.20) {
          // Stage 2: Anticipation Rattle & Bulge before Burst (0.68 -> 1.20s)
          if (!u.tensionPlayed) {
            u.tensionPlayed = true;
            playUnboxTensionSound();
          }
          const k = Math.min(1, (t - 0.68) / 0.52);
          const amp = (0.004 + k * 0.015);
          const freq = 32 + k * 24;
          u.boxMesh.position.set(
            u.hoverPos.x + Math.sin(t * freq) * amp,
            u.hoverPos.y + Math.cos(t * freq * 0.8) * amp * 0.5,
            u.hoverPos.z + Math.cos(t * freq * 1.1) * amp
          );
          u.boxMesh.rotation.z = Math.sin(t * freq * 0.7) * (0.04 + k * 0.09);
          u.boxMesh.rotation.x = Math.cos(t * freq * 0.6) * (0.02 + k * 0.05);
          const bulge = 1 + k * 0.11;
          u.boxMesh.scale.set(bulge, 1 - k * 0.05, bulge);
          if (u.revealLight) u.revealLight.intensity = k * 0.9;
        } else {
          // Stage 3+: Burst Open!
          if (!u.popped) {
            u.popped = true;
            playUnboxPopSound(u.meta ? u.meta.cat : 'food');
            u.boxMesh.rotation.x = 0;
            u.boxMesh.rotation.z = 0;
            const burstOrigin = u.hoverPos.clone();
            burstOrigin.y += (u.boxMesh.userData.boxHeight || 0.15) + 0.02;
            u.sparkles = spawnUnboxSparkles(burstOrigin, u.boxMesh.userData.accentColor || 0xf59e0b);
            u.itemMesh.visible = true;
            if (u.ringMesh) { u.ringMesh.visible = true; u.ringMesh.position.copy(burstOrigin); }
            if (u.beamMesh) { u.beamMesh.visible = true; u.beamMesh.position.set(burstOrigin.x, burstOrigin.y + 0.24, burstOrigin.z); }
          }
          // Physical tape-peel off the top seam (1.20 -> 1.48s)
          if (tape && tape.visible) {
            const tk = Math.min(1, (t - 1.20) / 0.28);
            tape.position.y = tk * 0.16;
            tape.rotation.x = -tk * 1.45;
            tape.scale.setScalar(Math.max(0.01, 1 - tk));
            if (tk >= 1) tape.visible = false;
          }
          // Expanding shockwave ring + soft vertical reveal light beam
          if (u.ringMesh && u.ringMesh.visible) {
            const rk = Math.min(1, (t - 1.20) / 0.62);
            const rsc = 0.45 + easeOutBack(rk) * 2.15;
            u.ringMesh.scale.set(rsc, rsc, 1);
            u.ringMat.opacity = Math.max(0, (1 - rk) * 0.72);
            if (rk >= 1) u.ringMesh.visible = false;
          }
          if (u.beamMesh && u.beamMesh.visible) {
            const bk2 = Math.min(1, (t - 1.20) / 1.15);
            u.beamMat.opacity = Math.max(0, Math.sin(bk2 * Math.PI) * 0.24);
            u.beamMesh.rotation.y += dt * 1.1;
            if (bk2 >= 1) u.beamMesh.visible = false;
          }
          // Show Cinema Reveal Banner during Stage 4 showcase
          if (!u.bannerShown && t >= 1.38 && u.meta) {
            u.bannerShown = true;
            showUnboxRevealBanner(u.meta);
          }
          if (u.bannerShown && t >= 2.75) {
            hideUnboxRevealBanner();
          }
          // Live sub-animations on hero 3D models (spinning GPU fans, etc.)
          if (u.itemMesh && u.itemMesh.userData.spinFans) {
            u.itemMesh.userData.spinFans.forEach(fan => { fan.rotation.z -= dt * 16.0; });
          }

          // Overlapping flap animation: outer L/R whip open first (1.20->1.62s), inner F/B follow (+0.10s)
          const fkOuter = Math.min(1, (t - 1.20) / 0.42);
          const feOuter = easeOutBack(fkOuter);
          const fkInner = Math.max(0, Math.min(1, (t - 1.30) / 0.40));
          const feInner = easeOutBack(fkInner);
          if (flaps) {
            flaps.L.rotation.z = feOuter * 2.22;
            flaps.R.rotation.z = -feOuter * 2.22;
            flaps.F.rotation.x = feInner * 2.02;
            flaps.B.rotation.x = -feInner * 2.02;
          }

          // Inner glow disc + real PointLight flare on burst, then softly illuminate hero item
          if (glowMat) {
            glowMat.opacity = Math.max(0, Math.sin(Math.min(1, (t - 1.20) / 0.90) * Math.PI) * 0.78);
          }
          if (u.revealLight) {
            if (t < 1.55) {
              u.revealLight.intensity = THREE.MathUtils.lerp(2.8, 1.65, (t - 1.20) / 0.35);
            } else if (t < 2.75) {
              u.revealLight.intensity = 1.55 + Math.sin((t - 1.55) * 4.5) * 0.22;
            } else {
              u.revealLight.intensity = Math.max(0, 1.55 * (1 - (t - 2.75) / 0.55));
            }
          }

          // Box follow-through recoil dip then gentle hover, before shrinking away cleanly (1.92 -> 2.42s)
          if (t < 1.92) {
            const recoil = Math.sin(Math.min(1, (t - 1.20) / 0.34) * Math.PI) * -0.048;
            u.boxMesh.position.set(
              u.hoverPos.x,
              u.hoverPos.y + recoil + Math.sin((t - 1.20) * 4.5) * 0.012,
              u.hoverPos.z
            );
            u.boxMesh.scale.set(1, 1, 1);
            u.boxMesh.rotation.y += dt * 0.65;
          } else if (t < 2.42) {
            const bk = Math.min(1, (t - 1.92) / 0.50);
            const bs = Math.max(0.001, 1 - easeInOutCubic(bk));
            u.boxMesh.scale.set(bs, bs, bs);
            u.boxMesh.position.y -= dt * 0.28;
            u.boxMesh.rotation.y += dt * 2.8;
          } else {
            u.boxMesh.visible = false;
          }

          // Stage 4: Hero 3D Item Emerges (1.40 -> 1.98s) & Dramatic Hold Showcase (1.98 -> 2.75s)
          if (t >= 1.40 && t < 2.75) {
            const ik = Math.min(1, (t - 1.40) / 0.58);
            const ie = easeOutBack(ik);
            const riseY = THREE.MathUtils.lerp(u.hoverPos.y + 0.05, u.hoverPos.y + 0.36, Math.min(1.06, ie));
            const bob = (t > 1.98) ? Math.sin((t - 1.98) * 4.2) * 0.022 : 0;
            u.itemMesh.position.set(u.hoverPos.x, riseY + bob, u.hoverPos.z);
            const sc = THREE.MathUtils.lerp(0.18, 1.85, Math.min(1.06, ie));
            u.itemMesh.scale.set(sc, sc, sc);
            // Slow, proud hero showcase rotation + subtle presentation tilt so top details shine clearly
            u.itemMesh.rotation.x = 0.14;
            u.itemMesh.rotation.y += dt * (t < 1.98 ? 2.3 : 1.48);
            if (u.revealLight) {
              u.revealLight.position.set(u.hoverPos.x, riseY + 0.14, u.hoverPos.z);
            }
          }

          // Stage 5: Micro Pullback Anticipation (2.75 -> 2.88s) -> Curved Arc Zip into Player (2.88 -> 3.35s)
          if (t >= 2.75) {
            if (!u.absorbStarted) {
              u.absorbStarted = true;
              u.absorbStartPos.copy(u.itemMesh.position);
            }
            if (t < 2.88) {
              const pk = (t - 2.75) / 0.13;
              u.itemMesh.position.set(
                u.absorbStartPos.x,
                u.absorbStartPos.y + Math.sin(pk * Math.PI * 0.5) * 0.075,
                u.absorbStartPos.z
              );
              const sc = THREE.MathUtils.lerp(1.85, 1.98, pk);
              u.itemMesh.scale.set(sc, sc, sc);
              u.itemMesh.rotation.y += dt * 3.5;
            } else {
              const ak = Math.min(1, (t - 2.88) / 0.47);
              const ae = easeInOutCubic(ak);
              const targetX = G.charCtrl.pos.x;
              const targetY = G.charCtrl.pos.y + 1.08;
              const targetZ = G.charCtrl.pos.z;
              u.itemMesh.position.set(
                THREE.MathUtils.lerp(u.absorbStartPos.x, targetX, ae),
                THREE.MathUtils.lerp(u.absorbStartPos.y + 0.075, targetY, ae) + Math.sin(ak * Math.PI) * 0.18,
                THREE.MathUtils.lerp(u.absorbStartPos.z, targetZ, ae)
              );
              const sc = THREE.MathUtils.lerp(1.98, 0.14, ae);
              u.itemMesh.scale.set(sc, sc, sc);
              u.itemMesh.rotation.y += dt * 8.5;
              if (u.revealLight) {
                u.revealLight.position.copy(u.itemMesh.position);
              }
            }
          }
        }

        // Update rising sparkle motes with gentle air drag
        if (u.sparkles && u.sparkles.length) {
          for (let j = u.sparkles.length - 1; j >= 0; j--) {
            const s = u.sparkles[j];
            s.vx *= (1 - dt * 1.4);
            s.vz *= (1 - dt * 1.4);
            s.vy -= 1.35 * dt;
            s.mesh.position.x += s.vx * dt;
            s.mesh.position.y += s.vy * dt;
            s.mesh.position.z += s.vz * dt;
            s.mesh.rotation.x += dt * 5;
            s.mesh.rotation.y += dt * 4.5;
            s.opacity = Math.max(0, (s.opacity !== undefined ? s.opacity : 1) - dt * 0.95);
            s.mat.opacity = s.opacity;
            if (s.opacity <= 0.01) {
              G.scene.remove(s.mesh);
              u.sparkles.splice(j, 1);
            }
          }
        }

        // Finish sequence -> award item right when it enters player!
        if (t >= 3.35) {
          G.scene.remove(u.boxMesh);
          G.scene.remove(u.itemMesh);
          if (u.ringMesh) G.scene.remove(u.ringMesh);
          if (u.beamMesh) G.scene.remove(u.beamMesh);
          if (u.revealLight) u.revealLight.intensity = 0;
          if (u.sparkles) u.sparkles.forEach(s => G.scene.remove(s.mesh));
          deliverySystem.unboxing.splice(i, 1);
          if (deliverySystem.unboxing.length === 0) hideUnboxRevealBanner();
          playUnboxAbsorbSound();
          applyUnboxedItem(u.item, u.label);
        }
      }

      // 4. Gentle pulsing beacon on drop mat when parcels are waiting
      if (deliverySystem.parcels.length > 0) {
        G.deliveryBeaconMat.opacity = 0.22 + Math.sin(performance.now() * 0.005) * 0.14;
      } else {
        G.deliveryBeaconMat.opacity = 0;
      }

      // 5. Refresh countdown text in-place (every 0.35s, zero flicker)
      deliverySystem.uiAccum += dt;
      if (changed || (deliverySystem.pending.length > 0 && deliverySystem.uiAccum >= 0.35)) {
        deliverySystem.uiAccum = 0;
        syncDeliveryTrackers();
      }
    }
}
