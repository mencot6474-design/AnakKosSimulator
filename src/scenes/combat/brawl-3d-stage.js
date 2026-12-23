// ============================================================================
// Module: src/scenes/combat/brawl-3d-stage.js
// Real-Time 3D 2.5D Street Fighting Stage (Three.js WebGL + GLB Heroes + 3D Enemies)
// Eliminates blurry low-res 2D sprites & static backdrop with crisp HiDPI 3D rendering.
// ============================================================================

import THREE from '../../engine/three-globals.js';
import { MODEL_PATHS } from '../../config/game-config.js';
import {
  _makeAsphaltPBR,
  _makeConblockPBR,
  _makePlasterPBR,
  _makeAcOutdoorUnit,
  _makePottedPlantStreet
} from '../../engine/street-textures.js';
import { buildBlockyNPC } from '../../engine/npc-pixel-factory.js';

const HERO_TARGET_HEIGHT = 1.76;
const WORLD_X_SCALE = 7.6 / 1088; // Maps 2D brawl x [96..1184] -> 3D [-3.8m .. +3.8m]

const HERO_MODEL_MAP = {
  bang_udin: MODEL_PATHS.bangUdin,
  sawit_man: MODEL_PATHS.sawitMan,
  legenda_owi: MODEL_PATHS.legendaOwi
};

const ENEMY_PRESETS = {
  warga: {
    name: 'WargaLokalBrawl',
    shirt: 0x3b6e8c,
    shirtVariant: 'tee',
    pants: 0x3a3d45,
    pantsVariant: 'twill',
    skin: 0xc9916b,
    hair: 0x1e1a18,
    hat: 'peci',
    hatColor: 0x1d1c1a,
    shoe: 0x423830,
    scale: 0.92
  },
  karyawan: {
    name: 'KaryawanBrawl',
    shirt: 0xdce4ee,
    shirtVariant: 'kemeja',
    pants: 0x262c36,
    pantsVariant: 'twill',
    skin: 0xd29c76,
    hair: 0x1c1816,
    hat: null,
    tie: 0x992b2b,
    shoe: 0x1d1b1a,
    scale: 0.94
  },
  pemulung: {
    name: 'PemulungBrawl',
    shirt: 0x7b6a56,
    shirtVariant: 'tee',
    pants: 0x49443d,
    pantsVariant: 'twill',
    skin: 0xb9825c,
    hair: 0x24201e,
    hat: 'cap',
    hatColor: 0x5c4632,
    shoe: 0x3b332d,
    scale: 0.90
  }
};

function findBone(root, candidates) {
  let found = null;
  root.traverse((obj) => {
    if (found || !obj.isBone) return;
    const low = obj.name.toLowerCase();
    for (let i = 0; i < candidates.length; i++) {
      if (low.includes(candidates[i])) {
        found = obj;
        return;
      }
    }
  });
  return found;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

class Brawl3DStage {
  constructor() {
    this.initialized = false;
    this.failed = false;
    this.canvas = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;

    // Reusable scratch vectors (zero per-frame allocations)
    this._camTarget = new THREE.Vector3(0, 1.08, 0);
    this._camPos = new THREE.Vector3(0, 1.62, 6.1);
    this._box = new THREE.Box3();
    this._size = new THREE.Vector3();

    // Lighting rig references
    this.lights = {};
    this.lampCones = [];
    this.lampBulbs = [];
    this.skyMat = null;
    this.lastTod = '';

    // Hero GLB cache (by charId) & active hero controller
    this.heroCache = new Map();
    this.heroLoading = new Set();
    this.activeHeroId = null;
    this.activeHero = null; // { group, model, mixer, actions, currentAnim, bones, guardAura, mats }

    // Enemy 3D articulated cache (by enemyId)
    this.enemyCache = new Map();
    this.activeEnemyId = null;
    this.activeEnemy = null; // { group, npc, mats, telegraphRing }

    // Background 3D buildings loaded asynchronously once
    this.bgLoaded = false;
    this.bgGroup = null;

    // Ambient floating dust motes (single Points draw call)
    this.dustPoints = null;
    this.dustBaseY = null;

    // Camera dynamics
    this._curCamX = 0;
    this._curCamZ = 6.0;
    this._curCamY = 1.60;
    this._lastW = 0;
    this._lastH = 0;
  }

  ensureInit() {
    if (this.initialized) return true;
    if (this.failed) return false;

    const stageEl = document.getElementById('sb-stage');
    if (!stageEl) return false;

    try {
      let canvas = document.getElementById('sb-canvas-3d');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'sb-canvas-3d';
        canvas.style.cssText =
          'position:absolute;inset:0;width:100%;height:100%;display:block;z-index:1;pointer-events:none;';
        stageEl.insertBefore(canvas, stageEl.firstChild);
      }
      this.canvas = canvas;

      // Ensure 2D overlay canvas sits transparently above 3D stage for HiDPI damage numbers/rain
      const c2d = document.getElementById('sb-canvas');
      if (c2d) {
        c2d.style.position = 'absolute';
        c2d.style.inset = '0';
        c2d.style.zIndex = '2';
        c2d.style.background = 'transparent';
      }
      const vfx = document.getElementById('sb-vfx-gl');
      if (vfx) {
        vfx.style.zIndex = '3';
      }

      const isMobile =
        (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
        window.innerWidth <= 920;

      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer = renderer;

      // Context loss safety
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x1f2a3c);
      scene.fog = new THREE.FogExp2(0x1f2a3c, 0.032);
      this.scene = scene;

      const camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.2, 65);
      camera.position.set(0, 1.62, 6.0);
      camera.lookAt(0, 1.08, 0);
      this.camera = camera;

      this._buildLighting(scene, isMobile);
      this._buildGangMelatiArena(scene);
      this._buildAmbientDust(scene);
      this._loadBackgroundBuildings();

      this.initialized = true;
      return true;
    } catch (err) {
      console.warn('[Brawl3DStage] WebGL init failed, falling back to 2D:', err);
      this.failed = true;
      return false;
    }
  }

  _buildLighting(scene, isMobile) {
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x3b312a, 0.95);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1d6, 1.55);
    key.position.set(4.8, 7.2, 5.2);
    key.castShadow = true;
    const shadowSize = isMobile ? 1024 : 2048;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    key.shadow.camera.near = 1.0;
    key.shadow.camera.far = 22;
    key.shadow.camera.left = -5.6;
    key.shadow.camera.right = 5.6;
    key.shadow.camera.top = 4.2;
    key.shadow.camera.bottom = -1.2;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    // Dramatic rim backlight separating silhouettes cleanly from the alley background
    const rim = new THREE.DirectionalLight(0x7dd3fc, 0.95);
    rim.position.set(-4.2, 3.8, -5.5);
    scene.add(rim);

    // Subtle warm bounce fill from street lamps / front asphalt
    const fill = new THREE.DirectionalLight(0xfed7aa, 0.42);
    fill.position.set(-3.0, 1.4, 4.5);
    scene.add(fill);

    // Two warm Indonesian streetlamp point lights flanking the fighting ring
    const lampL = new THREE.PointLight(0xffb85c, 1.0, 11, 1.8);
    lampL.position.set(-3.6, 3.7, -1.6);
    scene.add(lampL);

    const lampR = new THREE.PointLight(0xffb85c, 1.0, 11, 1.8);
    lampR.position.set(3.6, 3.7, -1.6);
    scene.add(lampR);

    this.lights = { hemi, key, rim, fill, lampL, lampR };
  }

  _buildGangMelatiArena(scene) {
    const arena = new THREE.Group();
    arena.name = 'GangMelati3DArena';

    // 1. Real PBR Weathered Charcoal Asphalt Road (fighting floor)
    const asphaltTex = _makeAsphaltPBR();
    asphaltTex.repeat.set(8, 3);
    const asphaltMat = new THREE.MeshStandardMaterial({
      map: asphaltTex,
      roughness: 0.94,
      metalness: 0.04
    });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(26, 9.5), asphaltMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, 0.5);
    road.receiveShadow = true;
    arena.add(road);

    // Subtle weathered road lane dashes in center
    const dashMat = new THREE.MeshStandardMaterial({
      color: 0xcbc4b6,
      roughness: 0.92,
      transparent: true,
      opacity: 0.36
    });
    for (let i = -3; i <= 3; i++) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.10), dashMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(i * 2.2, 0.004, 0.15);
      dash.receiveShadow = true;
      arena.add(dash);
    }

    // 2. Raised Conblock Sidewalk + Painted Black/White Indonesian Curb
    const conblockTex = _makeConblockPBR();
    conblockTex.repeat.set(14, 3);
    const conblockMat = new THREE.MeshStandardMaterial({
      map: conblockTex,
      roughness: 0.92,
      metalness: 0.02
    });
    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(26, 0.14, 4.4), conblockMat);
    sidewalk.position.set(0, 0.07, -4.15);
    sidewalk.receiveShadow = true;
    arena.add(sidewalk);

    // Classic Indonesian alternating white-black curb stones (kanstin trotoar)
    const curbWhite = new THREE.MeshStandardMaterial({ color: 0xd9d4c9, roughness: 0.88 });
    const curbDark = new THREE.MeshStandardMaterial({ color: 0x26262a, roughness: 0.88 });
    for (let i = -12; i <= 12; i++) {
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.15, 0.18),
        i % 2 === 0 ? curbWhite : curbDark
      );
      curb.position.set(i * 1.0, 0.075, -1.96);
      curb.receiveShadow = true;
      curb.castShadow = true;
      arena.add(curb);
    }

    // 3. Textured Indonesian Alley Backdrop Wall (behind buildings)
    const wallTex = _makePlasterPBR('#b8ae9d', '#63594d');
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.93,
      metalness: 0.02
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(28, 3.8, 0.25), wallMat);
    backWall.position.set(0, 1.9, -6.5);
    backWall.receiveShadow = true;
    arena.add(backWall);

    // Accent lower dado stripe along alley wall
    const dadoMat = new THREE.MeshStandardMaterial({ color: 0x454d59, roughness: 0.88 });
    const dado = new THREE.Mesh(new THREE.BoxGeometry(28, 0.72, 0.28), dadoMat);
    dado.position.set(0, 0.42, -6.48);
    dado.receiveShadow = true;
    arena.add(dado);

    // 4. Indonesian Concrete Utility Poles (Tiang Listrik) framing the edges cleanly
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x726e68, roughness: 0.9, metalness: 0.08 });
    const armMat = new THREE.MeshStandardMaterial({ color: 0x34363b, roughness: 0.55, metalness: 0.7 });
    const lampPositions = [-5.4, 5.4];
    this.lampCones = [];
    this.lampBulbs = [];

    lampPositions.forEach((lx) => {
      const poleGrp = new THREE.Group();
      poleGrp.position.set(lx, 0, -2.35);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.095, 4.4, 10), poleMat);
      pole.position.y = 2.2;
      pole.castShadow = true;
      poleGrp.add(pole);

      // Angled streetlamp arm extending toward road
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.95, 8), armMat);
      arm.rotation.x = Math.PI * 0.34;
      arm.position.set(0, 4.08, 0.38);
      poleGrp.add(arm);

      // Lamp housing + glowing warm LED bulb
      const hood = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.42), armMat);
      hood.position.set(0, 4.30, 0.75);
      poleGrp.add(hood);

      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xfff0c4,
        emissive: 0xffb347,
        emissiveIntensity: 1.8,
        roughness: 0.25
      });
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.32), bulbMat);
      bulb.position.set(0, 4.25, 0.75);
      poleGrp.add(bulb);
      this.lampBulbs.push(bulbMat);

      // Subtle volumetric glow cone (visible at dusk/night)
      const coneMat = new THREE.MeshBasicMaterial({
        color: 0xffcc70,
        transparent: true,
        opacity: 0.06,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide
      });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.85, 3.9, 16, 1, true), coneMat);
      cone.position.set(0, 2.30, 0.75);
      poleGrp.add(cone);
      this.lampCones.push(coneMat);

      arena.add(poleGrp);
    });

    // Overhead sagging neighborhood power wires
    const wireMat = new THREE.LineBasicMaterial({ color: 0x18181b, transparent: true, opacity: 0.7 });
    [3.85, 4.02, 4.18].forEach((wy, idx) => {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-8.5, wy, -2.15),
        new THREE.Vector3(0, wy - 0.32 - idx * 0.05, -2.15),
        new THREE.Vector3(8.5, wy, -2.15)
      );
      const pts = curve.getPoints(24);
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat);
      arena.add(line);
    });

    // 5. Potted tropical plants & AC units framing the sidewalk
    [-5.1, -1.9, 2.2, 5.2].forEach((px) => {
      const plant = _makePottedPlantStreet();
      plant.position.set(px, 0.14, -2.35);
      arena.add(plant);
    });
    const ac1 = _makeAcOutdoorUnit();
    ac1.position.set(-2.6, 2.2, -5.0);
    arena.add(ac1);
    const ac2 = _makeAcOutdoorUnit();
    ac2.position.set(2.9, 2.3, -5.0);
    arena.add(ac2);

    // 6. Background 3D Buildings container (populated async via GLB loader)
    this.bgGroup = new THREE.Group();
    arena.add(this.bgGroup);

    // 7. Distant warm sky dome gradient backdrop
    const skyGeo = new THREE.PlaneGeometry(42, 18);
    this.skyMat = new THREE.MeshBasicMaterial({ color: 0x3b5978, fog: false });
    const skyPlane = new THREE.Mesh(skyGeo, this.skyMat);
    skyPlane.position.set(0, 6.2, -16);
    arena.add(skyPlane);

    scene.add(arena);
  }

  _buildAmbientDust(scene) {
    const count = 48;
    const pos = new Float32Array(count * 3);
    this.dustBaseY = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 11;
      const y = 0.25 + Math.random() * 2.9;
      pos[i * 3 + 1] = y;
      this.dustBaseY[i] = y;
      pos[i * 3 + 2] = -2.2 + Math.random() * 3.6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xfff3c4,
      size: 0.045,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this.dustPoints = new THREE.Points(geo, mat);
    scene.add(this.dustPoints);
  }

  async _loadBackgroundBuildings() {
    if (this.bgLoaded || !window.KosAssets || typeof THREE.GLTFLoader !== 'function') return;
    this.bgLoaded = true;

    const specs = [
      { url: MODEL_PATHS.kosBuilding, x: -5.3, z: -5.4, targetH: 4.5, rotY: 0.04 },
      { url: MODEL_PATHS.warungBuilding, x: 0.0, z: -5.3, targetH: 3.25, rotY: 0 },
      { url: MODEL_PATHS.bengkelBuilding, x: 5.5, z: -5.4, targetH: 3.4, rotY: -0.04 },
      { url: MODEL_PATHS.beatDrag, x: 3.55, z: -2.85, targetH: 1.05, rotY: -Math.PI * 0.34 }
    ];

    const loader = new THREE.GLTFLoader();
    await Promise.all(specs.map(async (sp) => {
      try {
        const buf = await window.KosAssets.loadGLBBuffer(sp.url);
        await new Promise((resolve) => {
          loader.parse(
            buf,
            '',
            (gltf) => {
              const m = gltf.scene || (gltf.scenes && gltf.scenes[0]);
              if (m && this.bgGroup) {
                m.updateMatrixWorld(true);
                const box = new THREE.Box3().setFromObject(m);
                const sz = new THREE.Vector3();
                box.getSize(sz);
                const scale = sz.y > 0.05 ? sp.targetH / sz.y : 1;
                m.scale.setScalar(scale);
                m.updateMatrixWorld(true);
                const box2 = new THREE.Box3().setFromObject(m);
                m.position.set(sp.x, 0.14 - box2.min.y, sp.z);
                m.rotation.y = sp.rotY;
                m.traverse((ch) => {
                  if (ch.isMesh) {
                    ch.castShadow = false;
                    ch.receiveShadow = true;
                    const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
                    mats.forEach((mt) => {
                      if (mt && mt.map) mt.map.encoding = THREE.sRGBEncoding;
                    });
                  }
                });
                this.bgGroup.add(m);
              }
              resolve();
            },
            () => resolve()
          );
        });
      } catch (_) {}
    }));
  }

  _syncTimeOfDay(tod) {
    if (this.lastTod === tod) return;
    this.lastTod = tod;
    const { hemi, key, rim, fill, lampL, lampR } = this.lights;
    if (!hemi || !this.scene) return;

    if (tod === 'malam') {
      this.scene.background.setHex(0x0c1322);
      this.scene.fog.color.setHex(0x0c1322);
      this.scene.fog.density = 0.042;
      if (this.skyMat) this.skyMat.color.setHex(0x0e1a30);
      hemi.color.setHex(0x3b5998);
      hemi.groundColor.setHex(0x161210);
      hemi.intensity = 0.55;
      key.color.setHex(0x93c5fd);
      key.intensity = 0.72;
      rim.color.setHex(0x38bdf8);
      rim.intensity = 1.45;
      fill.intensity = 0.32;
      lampL.intensity = 2.4;
      lampR.intensity = 2.4;
      this.lampCones.forEach((m) => (m.opacity = 0.14));
      this.lampBulbs.forEach((m) => (m.emissiveIntensity = 3.2));
    } else if (tod === 'sore' || tod === 'pagi') {
      const isSore = tod === 'sore';
      const bg = isSore ? 0x3a2634 : 0x5c7c99;
      this.scene.background.setHex(bg);
      this.scene.fog.color.setHex(bg);
      this.scene.fog.density = 0.032;
      if (this.skyMat) this.skyMat.color.setHex(isSore ? 0x8a4a3c : 0x89aec9);
      hemi.color.setHex(isSore ? 0xffcaa2 : 0xfff3d4);
      hemi.groundColor.setHex(0x3a2c24);
      hemi.intensity = 0.92;
      key.color.setHex(isSore ? 0xffad66 : 0xffe9bd);
      key.intensity = 1.65;
      rim.color.setHex(isSore ? 0xfbbf24 : 0x93c5fd);
      rim.intensity = 1.15;
      fill.intensity = 0.45;
      lampL.intensity = isSore ? 1.35 : 0.35;
      lampR.intensity = isSore ? 1.35 : 0.35;
      this.lampCones.forEach((m) => (m.opacity = isSore ? 0.08 : 0.02));
      this.lampBulbs.forEach((m) => (m.emissiveIntensity = isSore ? 2.0 : 0.5));
    } else {
      // Siang (bright crisp tropical daylight)
      this.scene.background.setHex(0x527ba0);
      this.scene.fog.color.setHex(0x6389ab);
      this.scene.fog.density = 0.024;
      if (this.skyMat) this.skyMat.color.setHex(0x74a6cf);
      hemi.color.setHex(0xeef6ff);
      hemi.groundColor.setHex(0x473c32);
      hemi.intensity = 1.05;
      key.color.setHex(0xfff6e5);
      key.intensity = 1.75;
      rim.color.setHex(0xbae6fd);
      rim.intensity = 0.85;
      fill.intensity = 0.48;
      lampL.intensity = 0.25;
      lampR.intensity = 0.25;
      this.lampCones.forEach((m) => (m.opacity = 0.0));
      this.lampBulbs.forEach((m) => (m.emissiveIntensity = 0.3));
    }
  }

  _ensureHero(charId) {
    const cid = HERO_MODEL_MAP[charId] ? charId : 'bang_udin';
    if (this.activeHeroId === cid && this.activeHero) {
      this.activeHero.group.visible = true;
      return;
    }

    // Hide previous hero
    if (this.activeHero) this.activeHero.group.visible = false;

    const cached = this.heroCache.get(cid);
    if (cached) {
      cached.group.visible = true;
      this.activeHero = cached;
      this.activeHeroId = cid;
      return;
    }

    if (this.heroLoading.has(cid)) return;
    this.heroLoading.add(cid);

    const url = HERO_MODEL_MAP[cid];
    if (!window.KosAssets || typeof THREE.GLTFLoader !== 'function') return;

    window.KosAssets.loadGLBBuffer(url)
      .then((buf) => {
        const loader = new THREE.GLTFLoader();
        loader.parse(
          buf,
          '',
          (gltf) => {
            const model = gltf.scene || (gltf.scenes && gltf.scenes[0]);
            if (!model) return;

            const group = new THREE.Group();
            group.name = `BrawlHero_${cid}`;

            // Bind AnimationMixer FIRST so grounding uses live animated Idle pose (zero floating!)
            const mixer = new THREE.AnimationMixer(model);
            const actions = {};
            const clips = gltf.animations || [];
            clips.forEach((clip) => {
              const n = (clip.name || '').toLowerCase();
              const act = mixer.clipAction(clip);
              if (n.includes('idle')) actions.idle = act;
              else if (n.includes('walk')) actions.walk = act;
              else if (n.includes('run')) actions.run = act;
              else if (n.includes('knee') || n.includes('punch') || n.includes('hook')) actions.jab = act;
              else if (n.includes('kick') || n.includes('hurricane')) actions.kick = act;
            });
            if (!actions.idle && clips[0]) actions.idle = mixer.clipAction(clips[0]);
            if (actions.idle) {
              actions.idle.play();
              mixer.update(0.016);
            }

            // Normalize exact height & ground feet firmly on asphalt (y = 0) using live foot bones
            model.updateMatrixWorld(true);
            this._box.setFromObject(model);
            this._box.getSize(this._size);
            const scale = this._size.y > 0.05 ? HERO_TARGET_HEIGHT / this._size.y : 1;
            model.scale.setScalar(scale);
            model.updateMatrixWorld(true);

            const lFoot = findBone(model, ['leftfoot', 'lefttoebase']);
            const rFoot = findBone(model, ['rightfoot', 'righttoebase']);
            const headB = findBone(model, ['headtop_end', 'head']);
            if (lFoot && rFoot) {
              const pL = new THREE.Vector3();
              const pR = new THREE.Vector3();
              lFoot.getWorldPosition(pL);
              rFoot.getWorldPosition(pR);
              const footMinY = Math.min(pL.y, pR.y);
              if (headB) {
                const pH = new THREE.Vector3();
                headB.getWorldPosition(pH);
                const liveH = Math.max(0.5, pH.y - footMinY + 0.16);
                const adjScale = scale * (HERO_TARGET_HEIGHT / liveH);
                model.scale.setScalar(adjScale);
                model.updateMatrixWorld(true);
                lFoot.getWorldPosition(pL);
                rFoot.getWorldPosition(pR);
                model.position.y = -(Math.min(pL.y, pR.y) - 0.075);
              } else {
                model.position.y = -(footMinY - 0.075);
              }
            } else {
              this._box.setFromObject(model);
              model.position.y = -this._box.min.y;
            }

            // Soft grounded contact shadow disc directly under shoes on asphalt
            const shadowDisc = new THREE.Mesh(
              new THREE.CircleGeometry(0.46, 24),
              new THREE.MeshBasicMaterial({ color: 0x09090b, transparent: true, opacity: 0.42, depthWrite: false })
            );
            shadowDisc.rotation.x = -Math.PI / 2;
            shadowDisc.position.y = 0.008;
            group.add(shadowDisc);

            const mats = [];
            model.traverse((ch) => {
              if (ch.isMesh) {
                ch.castShadow = true;
                ch.receiveShadow = true;
                ch.frustumCulled = false; // prevents SkinnedMesh clipping during lunges/kicks
                const mList = Array.isArray(ch.material) ? ch.material : [ch.material];
                mList.forEach((mt) => {
                  if (!mt) return;
                  if (mt.map) {
                    mt.map.encoding = THREE.sRGBEncoding;
                    mt.map.anisotropy = 4;
                  }
                  if (mt.emissive) {
                    mt.userData._origEmissive = mt.emissive.getHex();
                    mt.userData._origEmissiveInt = mt.emissiveIntensity || 0;
                  }
                  mt.needsUpdate = true;
                  mats.push(mt);
                });
              }
            });
            group.add(model);

            // Translucent glowing cyan Guard Shield Dome (shown only when holding Guard)
            const guardMat = new THREE.MeshBasicMaterial({
              color: 0x38bdf8,
              transparent: true,
              opacity: 0.0,
              side: THREE.DoubleSide,
              depthWrite: false,
              blending: THREE.AdditiveBlending
            });
            const guardAura = new THREE.Mesh(
              new THREE.SphereGeometry(0.95, 20, 14, -Math.PI * 0.4, Math.PI * 0.8, 0.25, Math.PI * 0.65),
              guardMat
            );
            guardAura.position.set(0, 0.96, 0.12);
            group.add(guardAura);

            // Cache Mixamo bones for procedural punch/kick/guard/hit poses (especially Bang Udin)
            const bones = {
              hips: findBone(model, ['hips']),
              spine: findBone(model, ['spine1', 'spine']),
              spine2: findBone(model, ['spine2']),
              rArm: findBone(model, ['rightarm']),
              rForeArm: findBone(model, ['rightforearm']),
              lArm: findBone(model, ['leftarm']),
              lForeArm: findBone(model, ['leftforearm']),
              rUpLeg: findBone(model, ['rightupleg']),
              rLeg: findBone(model, ['rightleg'])
            };

            const entry = {
              id: cid,
              group,
              model,
              mixer,
              actions,
              currentAnim: actions.idle ? 'idle' : null,
              lastState: '',
              bones,
              guardAura,
              guardMat,
              mats
            };

            this.scene.add(group);
            this.heroCache.set(cid, entry);
            this.heroLoading.delete(cid);

            // Activate immediately if still the selected character
            if ((window.V189_SELECTED_CHAR || 'bang_udin') === cid) {
              if (this.activeHero && this.activeHero !== entry) {
                this.activeHero.group.visible = false;
              }
              entry.group.visible = true;
              this.activeHero = entry;
              this.activeHeroId = cid;
            } else {
              group.visible = false;
            }
          },
          (err) => {
            console.warn('[Brawl3DStage] Hero GLB parse error:', err);
            this.heroLoading.delete(cid);
          }
        );
      })
      .catch(() => {
        this.heroLoading.delete(cid);
      });
  }

  _ensureEnemy(enemyId) {
    const eid = ENEMY_PRESETS[enemyId] ? enemyId : 'warga';
    if (this.activeEnemyId === eid && this.activeEnemy) {
      this.activeEnemy.group.visible = true;
      return;
    }
    if (this.activeEnemy) this.activeEnemy.group.visible = false;

    let entry = this.enemyCache.get(eid);
    if (!entry) {
      const group = new THREE.Group();
      group.name = `BrawlEnemy_${eid}`;
      const npc = buildBlockyNPC(ENEMY_PRESETS[eid]);
      const mats = [];
      npc.traverse((ch) => {
        if (ch.isMesh) {
          ch.castShadow = true;
          ch.receiveShadow = true;
          // Clone materials per enemy instance so hit-flash never affects street NPCs
          if (Array.isArray(ch.material)) {
            ch.material = ch.material.map((m) => {
              const cm = m.clone();
              cm.userData._origEmissive = cm.emissive ? cm.emissive.getHex() : 0;
              mats.push(cm);
              return cm;
            });
          } else if (ch.material) {
            const cm = ch.material.clone();
            cm.userData._origEmissive = cm.emissive ? cm.emissive.getHex() : 0;
            ch.material = cm;
            mats.push(cm);
          }
        }
      });
      group.add(npc);

      // Soft grounded contact shadow disc directly under enemy shoes on asphalt
      const enShadow = new THREE.Mesh(
        new THREE.CircleGeometry(0.46, 24),
        new THREE.MeshBasicMaterial({ color: 0x09090b, transparent: true, opacity: 0.42, depthWrite: false })
      );
      enShadow.rotation.x = -Math.PI / 2;
      enShadow.position.y = 0.008;
      group.add(enShadow);

      // Grounded red/amber telegraph warning ring under enemy feet when winding up attack
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const telegraphRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 28), ringMat);
      telegraphRing.rotation.x = -Math.PI / 2;
      telegraphRing.position.y = 0.02;
      group.add(telegraphRing);

      this.scene.add(group);
      entry = { id: eid, group, npc, mats, telegraphRing, ringMat };
      this.enemyCache.set(eid, entry);
    }

    entry.group.visible = true;
    this.activeEnemy = entry;
    this.activeEnemyId = eid;
  }

  _playHeroClip(entry, key, loopOnce = false, durationOverride = 0) {
    const next = entry.actions[key] || entry.actions.idle;
    if (!next) return;
    if (entry.currentAnim === key && !loopOnce) return;

    const prev = entry.currentAnim ? entry.actions[entry.currentAnim] : null;
    next.enabled = true;
    next.paused = false;
    if (loopOnce) {
      next.setLoop(THREE.LoopOnce, 1);
      next.clampWhenFinished = true;
      const clipDur = next.getClip() ? next.getClip().duration : 0.6;
      next.timeScale = durationOverride > 0.05 ? clamp(clipDur / durationOverride, 0.75, 2.4) : 1.0;
    } else {
      next.setLoop(THREE.LoopRepeat, Infinity);
      next.clampWhenFinished = false;
      next.timeScale = key === 'walk' ? 1.25 : 1.0;
    }

    if (prev && prev !== next) {
      next.reset();
      prev.crossFadeTo(next, loopOnce ? 0.05 : 0.12, false);
      next.play();
    } else {
      next.reset().play();
    }
    entry.currentAnim = key;
  }

  _updateHero(brawlState, dt, animDt) {
    const entry = this.activeHero;
    if (!entry) return;
    const h = brawlState.hero;
    const isGuarding = !!(brawlState.keys && brawlState.keys.guard) && h.state === 'stance';

    // Position & facing (angled ~76 deg toward camera for crisp 2.5D depth)
    const wx = ((h.x || 300) - 640) * WORLD_X_SCALE;
    entry.group.position.x = wx;
    entry.group.position.z = 0;

    const targetYaw = h.facing >= 0 ? Math.PI * 0.43 : -Math.PI * 0.43;
    entry.group.rotation.y += (targetYaw - entry.group.rotation.y) * Math.min(1, dt * 16);

    // Choose clip based on combat state
    const isKO = h.hp <= 0;
    if (isKO) {
      this._playHeroClip(entry, 'idle', false);
    } else if (h.state === 'jab') {
      if (entry.actions.jab) {
        if (entry.lastState !== 'jab') this._playHeroClip(entry, 'jab', true, h.atkDur || 0.9);
      } else {
        this._playHeroClip(entry, 'idle', false);
      }
    } else if (h.state === 'kick') {
      if (entry.actions.kick) {
        if (entry.lastState !== 'kick') this._playHeroClip(entry, 'kick', true, h.atkDur || 0.95);
      } else {
        this._playHeroClip(entry, 'idle', false);
      }
    } else if (h.state === 'walk') {
      this._playHeroClip(entry, 'walk', false);
    } else {
      this._playHeroClip(entry, 'idle', false);
    }
    entry.lastState = h.state;

    // Advance AnimationMixer (frozen during hitstop!)
    if (entry.mixer) entry.mixer.update(animDt);

    // Procedural overlay for Bang Udin combat punches/kicks + universal hit/guard/KO body feel
    const b = entry.bones;
    let bodyTiltZ = 0;
    let bodyTiltX = 0;
    let liftY = 0;

    if (isKO) {
      bodyTiltX = -Math.PI * 0.48;
      liftY = 0.12;
    } else if (h.state === 'hit') {
      const recoil = clamp(h.timer / 0.22, 0, 1);
      bodyTiltX = -0.28 * recoil;
      if (b.spine) b.spine.rotation.x -= 0.25 * recoil;
    } else if ((h.state === 'jab' || h.state === 'kick') && !entry.actions[h.state]) {
      // Procedural Mixamo martial arts strike for Bang Udin (snappy anticipation -> impact -> recovery)
      const prog = clamp(1 - h.timer / Math.max(0.05, h.atkDur || 0.42), 0, 1);
      const strikeEnv = prog < 0.22
        ? -(prog / 0.22) * 0.35 // anticipation windup
        : prog < 0.55
          ? Math.sin(((prog - 0.22) / 0.33) * Math.PI * 0.5) // explosive impact
          : Math.max(0, 1 - (prog - 0.55) / 0.45); // follow-through recovery

      if (h.state === 'jab') {
        bodyTiltX = 0.16 * strikeEnv;
        if (b.spine) b.spine.rotation.y += 0.48 * strikeEnv;
        if (b.spine2) b.spine2.rotation.y += 0.32 * strikeEnv;
        if (b.rArm) {
          b.rArm.rotation.x -= 1.35 * strikeEnv;
          b.rArm.rotation.z -= 0.45 * strikeEnv;
        }
        if (b.rForeArm) b.rForeArm.rotation.x -= 0.35 * (1 - Math.max(0, strikeEnv));
        if (b.lArm) b.lArm.rotation.x -= 0.75 * Math.max(0, strikeEnv);
        if (b.lForeArm) b.lForeArm.rotation.x -= 1.1 * Math.max(0, strikeEnv);
      } else {
        // High front / roundhouse kick
        bodyTiltX = -0.24 * strikeEnv;
        liftY = 0.08 * Math.max(0, strikeEnv);
        if (b.spine) b.spine.rotation.y -= 0.35 * strikeEnv;
        if (b.rUpLeg) b.rUpLeg.rotation.x -= 1.55 * strikeEnv;
        if (b.rLeg) b.rLeg.rotation.x += 0.35 * Math.max(0, 1 - strikeEnv);
        if (b.lArm) b.lArm.rotation.z += 0.55 * strikeEnv;
        if (b.rArm) b.rArm.rotation.z -= 0.45 * strikeEnv;
      }
    } else if (isGuarding) {
      // Tight defensive guard crouch
      bodyTiltX = 0.14;
      liftY = -0.05;
      if (b.lArm) b.lArm.rotation.x -= 0.95;
      if (b.lForeArm) b.lForeArm.rotation.x -= 1.25;
      if (b.rArm) b.rArm.rotation.x -= 0.95;
      if (b.rForeArm) b.rForeArm.rotation.x -= 1.25;
    } else if (Math.abs(h.vx || 0) > 120) {
      // Dash forward lean
      bodyTiltX = 0.24;
    }

    entry.model.rotation.x += (bodyTiltX - entry.model.rotation.x) * Math.min(1, dt * 18);
    entry.model.rotation.z += (bodyTiltZ - entry.model.rotation.z) * Math.min(1, dt * 18);
    entry.group.position.y += (liftY - entry.group.position.y) * Math.min(1, dt * 18);

    // Guard aura visibility
    const targetAura = isGuarding ? 0.28 + Math.sin(brawlState.time * 10) * 0.06 : 0;
    entry.guardMat.opacity += (targetAura - entry.guardMat.opacity) * Math.min(1, dt * 14);
    entry.guardAura.visible = entry.guardMat.opacity > 0.01;

    // Hit flash emissive pulse
    const flash = clamp((h.flash || 0) / 0.16, 0, 1);
    for (let i = 0; i < entry.mats.length; i++) {
      const mt = entry.mats[i];
      if (!mt.emissive) continue;
      if (flash > 0.02) {
        mt.emissive.setHex(0xff5533);
        mt.emissiveIntensity = flash * 0.65;
      } else {
        mt.emissive.setHex(mt.userData._origEmissive || 0x000000);
        mt.emissiveIntensity = mt.userData._origEmissiveInt || 0;
      }
    }
  }

  _updateEnemy(brawlState, dt) {
    const entry = this.activeEnemy;
    if (!entry) return;
    const en = brawlState.enemy;
    const u = entry.npc.userData;
    const t = brawlState.time || 0;

    // Position & 2.5D facing
    entry.group.position.x = ((en.x || 860) - 640) * WORLD_X_SCALE;
    entry.group.position.z = 0;
    const targetYaw = en.facing >= 0 ? Math.PI * 0.43 : -Math.PI * 0.43;
    entry.group.rotation.y += (targetYaw - entry.group.rotation.y) * Math.min(1, dt * 16);

    // Reset articulated joints cleanly before posing
    const baseHipsY = u.baseHipsY || 0.603;
    let hipsY = baseHipsY;
    let spineX = 0.08;
    let spineY = 0;
    let headX = 0;
    let armLX = -0.85, armLZ = 0.18, foreLX = -1.15;
    let armRX = -0.95, armRZ = -0.18, foreRX = -1.25;
    let thighLX = 0.06, shinLX = 0.08;
    let thighRX = -0.06, shinRX = 0.08;
    let npcTiltX = 0;

    if (en.state === 'ko') {
      npcTiltX = -Math.PI * 0.48;
      hipsY = 0.24;
      armLX = -0.3; foreLX = -0.2;
      armRX = -0.2; foreRX = -0.2;
    } else if (en.state === 'recoil') {
      const r = clamp((en.timer || 0) / 0.22, 0, 1);
      spineX = -0.32 * r;
      headX = -0.25 * r;
      armLX = -0.4; armLZ = 0.5 * r;
      armRX = -0.4; armRZ = -0.5 * r;
    } else if (en.telegraph > 0) {
      // Clear windup anticipation so player can Guard or Dash!
      const w = clamp(1 - en.telegraph / 0.40, 0, 1);
      spineY = -0.48 * w;
      spineX = -0.10 * w;
      armRX = -0.45 - 0.65 * w;
      armRZ = -0.55 * w;
      foreRX = -1.35;
      hipsY = baseHipsY - 0.04 * w;
    } else if (en.state === 'attack') {
      const dur = en.atkKind === 'kick' ? 0.54 : 0.42;
      const prog = clamp(1 - (en.timer || 0) / dur, 0, 1);
      const strike = prog < 0.35 ? prog / 0.35 : Math.max(0, 1 - (prog - 0.35) / 0.65);
      if (en.atkKind === 'kick') {
        spineX = -0.24 * strike;
        spineY = -0.35 * strike;
        thighRX = -1.45 * strike;
        shinRX = 0.25 * (1 - strike);
        armLX = -0.5; armLZ = 0.45 * strike;
        armRX = -0.5; armRZ = -0.45 * strike;
      } else {
        spineX = 0.22 * strike;
        spineY = 0.62 * strike;
        armRX = -1.55 * strike - 0.35 * (1 - strike);
        foreRX = -0.15 * strike - 1.15 * (1 - strike);
        armLX = -0.95; foreLX = -1.3;
      }
    } else if (en.state === 'walk') {
      const ph = t * 9.5;
      const sw = Math.sin(ph);
      hipsY = baseHipsY + Math.abs(Math.cos(ph)) * 0.032;
      thighLX = sw * 0.48;
      shinLX = Math.max(0, -sw) * 0.45;
      thighRX = -sw * 0.48;
      shinRX = Math.max(0, sw) * 0.45;
      armLX = -0.75 - sw * 0.28;
      armRX = -0.85 + sw * 0.28;
    } else {
      // Boxing idle sway & breathing bob
      const bob = Math.sin(t * 4.4);
      hipsY = baseHipsY + bob * 0.022;
      spineY = Math.sin(t * 2.2) * 0.14;
      armLX = -0.85 + bob * 0.08;
      armRX = -0.95 - bob * 0.08;
    }

    // Apply smooth poses to blocky NPC joints
    const k = Math.min(1, dt * 22);
    entry.npc.rotation.x += (npcTiltX - entry.npc.rotation.x) * Math.min(1, dt * 10);
    if (u.hips) u.hips.position.y += (hipsY - u.hips.position.y) * k;
    if (u.spine) {
      u.spine.rotation.x += (spineX - u.spine.rotation.x) * k;
      u.spine.rotation.y += (spineY - u.spine.rotation.y) * k;
    }
    if (u.head) u.head.rotation.x += (headX - u.head.rotation.x) * k;
    if (u.armL) { u.armL.rotation.x += (armLX - u.armL.rotation.x) * k; u.armL.rotation.z += (armLZ - u.armL.rotation.z) * k; }
    if (u.forearmL) u.forearmL.rotation.x += (foreLX - u.forearmL.rotation.x) * k;
    if (u.armR) { u.armR.rotation.x += (armRX - u.armR.rotation.x) * k; u.armR.rotation.z += (armRZ - u.armR.rotation.z) * k; }
    if (u.forearmR) u.forearmR.rotation.x += (foreRX - u.forearmR.rotation.x) * k;
    if (u.thighL) u.thighL.rotation.x += (thighLX - u.thighL.rotation.x) * k;
    if (u.shinL) u.shinL.rotation.x += (shinLX - u.shinL.rotation.x) * k;
    if (u.thighR) u.thighR.rotation.x += (thighRX - u.thighR.rotation.x) * k;
    if (u.shinR) u.shinR.rotation.x += (shinRX - u.shinR.rotation.x) * k;

    // Telegraph ring feedback
    const teleAlpha = en.telegraph > 0 ? 0.55 + Math.sin(t * 24) * 0.25 : 0;
    entry.ringMat.opacity += (teleAlpha - entry.ringMat.opacity) * Math.min(1, dt * 18);
    entry.telegraphRing.visible = entry.ringMat.opacity > 0.01;
    const ringScale = 1 + (en.telegraph > 0 ? (1 - en.telegraph / 0.4) * 0.35 : 0);
    entry.telegraphRing.scale.setScalar(ringScale);

    // Hit flash emissive pulse
    const flash = clamp((en.flash || 0) / 0.16, 0, 1);
    for (let i = 0; i < entry.mats.length; i++) {
      const mt = entry.mats[i];
      if (!mt.emissive) continue;
      if (flash > 0.02) {
        mt.emissive.setHex(0xffffff);
        mt.emissiveIntensity = flash * 0.55;
      } else if (en.telegraph > 0) {
        mt.emissive.setHex(0xf59e0b);
        mt.emissiveIntensity = 0.22;
      } else {
        mt.emissive.setHex(mt.userData._origEmissive || 0x000000);
        mt.emissiveIntensity = 0;
      }
    }
  }

  _updateCamera(brawlState, dt) {
    const hx = ((brawlState.hero.x || 300) - 640) * WORLD_X_SCALE;
    const ex = ((brawlState.enemy.x || 860) - 640) * WORLD_X_SCALE;
    const midX = clamp((hx + ex) * 0.5, -2.0, 2.0);
    const dist = Math.abs(ex - hx);

    // Dynamic zoom: closer & punchier in melee, wider when spaced apart
    const targetZ = clamp(4.85 + dist * 0.40, 5.05, 6.45) - (brawlState.finished ? 0.55 : 0);
    const targetY = 1.46 + (targetZ - 5.2) * 0.06;

    const damp = 1 - Math.exp(-7.5 * dt);
    this._curCamX += (midX - this._curCamX) * damp;
    this._curCamZ += (targetZ - this._curCamZ) * damp;
    this._curCamY += (targetY - this._curCamY) * damp;

    // Trauma-scaled smooth camera shake
    const shakeAmp = (brawlState.shake || 0) * 0.0085;
    const shX = (Math.sin((brawlState.time || 0) * 67) * 0.6 + (Math.random() - 0.5) * 0.4) * shakeAmp;
    const shY = (Math.cos((brawlState.time || 0) * 83) * 0.6 + (Math.random() - 0.5) * 0.4) * shakeAmp;

    this.camera.position.set(this._curCamX + shX, this._curCamY + shY, this._curCamZ);
    this._camTarget.set(this._curCamX * 0.92, 0.96, 0);
    this.camera.lookAt(this._camTarget);
  }

  _updateDust(time) {
    if (!this.dustPoints || !this.dustBaseY) return;
    const pos = this.dustPoints.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i) + 0.003;
      if (x > 5.5) x = -5.5;
      pos.setX(i, x);
      pos.setY(i, this.dustBaseY[i] + Math.sin(time * 1.4 + i) * 0.08);
    }
    pos.needsUpdate = true;
  }

  onOpen(charId, enemyId) {
    if (!this.ensureInit()) return false;
    this._ensureHero(charId);
    this._ensureEnemy(enemyId);
    this._curCamX = 0;
    this._curCamZ = 6.0;
    return true;
  }

  render(brawlState, rawDt, tod = 'siang') {
    if (!this.ensureInit()) return false;

    const stageEl = document.getElementById('sb-stage');
    const rect = stageEl ? stageEl.getBoundingClientRect() : { width: 1280, height: 720 };
    const W = Math.max(320, Math.round(rect.width));
    const H = Math.max(240, Math.round(rect.height));
    if (W !== this._lastW || H !== this._lastH) {
      this._lastW = W;
      this._lastH = H;
      this.renderer.setSize(W, H, false);
      this.camera.aspect = W / H;
      this.camera.updateProjectionMatrix();
    }

    const dt = Math.min(0.05, Math.max(0.001, rawDt || 0.016));
    const animDt = brawlState.hitstop > 0 ? 0 : dt * (brawlState.slowMo || 1);

    this._syncTimeOfDay(tod);
    this._ensureHero(window.V189_SELECTED_CHAR || 'bang_udin');
    this._ensureEnemy(brawlState.enemyId || 'warga');

    this._updateHero(brawlState, dt, animDt);
    this._updateEnemy(brawlState, animDt > 0 ? animDt : dt * 0.05);
    this._updateCamera(brawlState, dt);
    this._updateDust(brawlState.time || 0);

    this.renderer.render(this.scene, this.camera);
    return true;
  }
}

export const brawl3DStage = new Brawl3DStage();
window.Brawl3DStage = brawl3DStage;
export default brawl3DStage;
