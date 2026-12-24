// ============================================================================
// Module: src/scenes/room/character-controller.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import THREE from '../../engine/three-globals.js';
import { MODEL_PATHS } from '../../config/game-config.js';
import { makeCanvas } from '../../engine/pbr-textures.js';

export function initCharacterController(G) {
  // Register hoisted shared functions on G
  G._decodeGzippedGLB = _decodeGzippedGLB;
  G.resolveRoomCollision = resolveRoomCollision;
  G.switchCharacterAnim = switchCharacterAnim;
  G.loadEmbeddedCharacter = loadEmbeddedCharacter;
  G.openCharSelectModal = openCharSelectModal;
  G.resetJoystick = resetJoystick;
  G.aimBoneWorld = aimBoneWorld;
  G.playChairSwivelSfx = playChairSwivelSfx;
  G.isMixamoRealRig = isMixamoRealRig;
  G.applyCleanUprightSitRig = applyCleanUprightSitRig;
  G.applyRightArmActionPose = applyRightArmActionPose;
  G.triggerRightArmAction = triggerRightArmAction;
  G.resetCharacterToStandingIdle = resetCharacterToStandingIdle;
  G.applyProceduralSitPose = applyProceduralSitPose;
  G.startPcCutscene = startPcCutscene;
  G.endPcCutsceneAndStandUp = endPcCutsceneAndStandUp;
  G.updatePcCutscene = updatePcCutscene;
  G.isCharacterInKitchen = isCharacterInKitchen;
  G.applyDiningSitPose = applyDiningSitPose;

    async function _decodeGzippedGLB(b64OrUrl) {
      if (window.KosAssets && typeof window.KosAssets.loadGLBBuffer === 'function') {
        return await window.KosAssets.loadGLBBuffer(b64OrUrl);
      }
      const binStr = atob(b64OrUrl);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
      if (typeof DecompressionStream !== 'function') {
        throw new Error('DecompressionStream tidak didukung di browser ini.');
      }
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      return await new Response(stream).arrayBuffer();
    }
    const EMBEDDED_BENGKEL_BUILDING_GLB_B64 = MODEL_PATHS.bengkelBuilding;
    const EMBEDDED_WARUNG_BUILDING_GLB_B64 = MODEL_PATHS.warungBuilding;
    const EMBEDDED_KOPDES_BUILDING_GLB_B64 = MODEL_PATHS.kopdesBuilding;
    const EMBEDDED_KOS_BUILDING_GLB_B64 = MODEL_PATHS.kosBuilding;
    const EMBEDDED_KOS_MINIMALIS_GLB_B64 = MODEL_PATHS.kosMinimalis;
const EMBEDDED_GEROBAK_BAKSO_GLB_B64 = ""; // v17.0: 3D street removed
const EMBEDDED_TUKANG_BAKSO_GLB_B64 = ""; // v17.0: 3D street removed
    const EMBEDDED_DAPUR_MBG_GLB_B64 = MODEL_PATHS.dapurMbg;
    const EMBEDDED_BEAT_DRAG_GLB_B64 = MODEL_PATHS.beatDrag; G.EMBEDDED_BEAT_DRAG_GLB_B64 = EMBEDDED_BEAT_DRAG_GLB_B64;
    const EMBEDDED_CHAR_IS_GZIP = true;
    const EMBEDDED_CHAR_GLB_B64 = MODEL_PATHS.bangUdin;

    const charCtrl = {
      root: null,
      mixer: null,
      actions: {},
      currentAnim: null,
      pos: new THREE.Vector3(0.15, 0, 0.85),
      yaw: 0,
      speed: 2.35,
      radius: 0.28,
      keys: {},
      joyX: 0,
      joyY: 0,
      isMoving: false,
      isJumping: false,
      shadowDisc: null,
      modelRef: null,
      footBones: [],
      soleOffset: 0.048,
      baseGroundY: 0,
      reachBones: {
        hips: null, spine: null, spine1: null, head: null,
        arm: null, forearm: null, hand: null,
        rShoulder: null, lShoulder: null,
        lArm: null, lForearm: null, lHand: null,
        lUpLeg: null, lLeg: null, lFoot: null,
        rUpLeg: null, rLeg: null, rFoot: null
      },
      reach: { active: false, time: 0, dur: 0.72, target: new THREE.Vector3(), callback: null, fired: false },
      fallbackBob: 0
    }; G.charCtrl = charCtrl;

    // Cinematic Chair-Spin + Sit-Down + Monitor-Zoom Cutscene State
    const pcCutscene = {
      active: false,
      phase: 'idle',
      t: 0,
      sitWeight: 0,
      startPos: new THREE.Vector3(),
      startYaw: 0,
      camPos: new THREE.Vector3(),
      camLook: new THREE.Vector3(),
      savedOrbit: { target: new THREE.Vector3(), radius: 4.5, theta: 0, phi: 1.1 },
      chairRestRot: Math.PI,
      chairDeskRot: Math.PI,
      chairRestZ: 0.62,
      chairSitZ: 0.54,
      swivelPlayed: false,
      chimePlayed: false
    }; G.pcCutscene = pcCutscene;

    // Cinematic Sleep Cutscene State (Opsi A: Climb Bed -> Pull Duvet -> Tuck Legs -> Face Close-Up -> 1st-Person POV Blink -> Black)
    const sleepCutscene = {
      active: false,
      phase: 'idle', // 'approach' | 'sit_edge' | 'pull_duvet' | 'lie_tuck' | 'face_closeup' | 'pov_blink' | 'asleep' | 'wake_blink'
      t: 0,
      sitWeight: 0,
      openAmt: 0,
      tuckAmt: 0,
      startPos: new THREE.Vector3(),
      camPos: new THREE.Vector3(),
      camLook: new THREE.Vector3(),
      savedOrbit: { target: new THREE.Vector3(), radius: 4.5, theta: 0, phi: 1.1 },
      prevLampsOn: true,
      sfxFlags: { creak: false, swish1: false, swish2: false, click: false, sigh: false }
    }; G.sleepCutscene = sleepCutscene;

    // Cinematic Kitchen Coffee & Mie Cutscene State
    // Flow: approach_station -> prep (brew/cook) -> walk_to_table -> pull_chair -> sit_down -> consume (sip/eat) -> stand_up
    const kitchenCutscene = {
      active: false,
      mode: 'coffee', // 'coffee' | 'mie'
      consumeStock: false,
      phase: 'idle',
      t: 0,
      sitWeight: 0,
      startPos: new THREE.Vector3(),
      startYaw: 0,
      camPos: new THREE.Vector3(),
      camLook: new THREE.Vector3(),
      savedOrbit: { target: new THREE.Vector3(), radius: 3.5, theta: 0, phi: 1.1 },
      rewarded: false,
      sipSfx1: false,
      sipSfx2: false,
      sipSfx3: false,
      chairSfx: false,
      activeMeal: null
    }; G.kitchenCutscene = kitchenCutscene;

    // Furniture & Room Collision Boxes [minX, maxX, minZ, maxZ]
    const colliders = [
      // Bed + Rug platform area
      [-1.56, 0.44, -2.4, -0.05],
      // Left nightstand
      [-2.14, -1.5, -2.4, -1.78],
      // Right nightstand
      [0.42, 1.04, -2.4, -1.78],
      // Work desk + chair area
      [1.72, 2.8, -1.62, 0.14],
      // Wardrobe
      [2.02, 2.8, 0.45, 2.2],
      // Corner potted plant
      [-2.6, -1.9, 1.38, 2.08],
      // Leaning floor mirror (back-right corner, clear of wardrobe doors & desk)
      [1.50, 2.34, -2.38, -1.64],
      // Partition wall left of kitchen doorway
      [-2.8, G.DOOR_LEFT_X + 0.04, 2.34, 2.58],
      // Partition wall right of kitchen doorway
      [G.DOOR_RIGHT_X - 0.04, 2.8, 2.34, 2.58],
      // Kitchen counter, stove, sink & fridge (+X right wall)
      [1.98, 2.8, 2.88, 6.56],
      // Cafe coffee bar (-X left wall)
      [-2.8, -2.02, 3.10, 5.66],
      // Dining table + 4 chairs (kitchen center)
      [-0.86, 0.70, 4.18, 5.66]
    ];

    // Dynamic 2D Capsule-vs-Rotating-Door-Leaf Segment Colliders (Kitchen Door, Wardrobe L/R, Fridge Door)
    const _doorSegA = new THREE.Vector3();
    const _doorSegB = new THREE.Vector3();
    const dynamicDoorLeaves = [
      { pivot: G.kitchenDoorPivot, tipX: G.kDoorW, tipZ: 0,     halfT: 0.036, alwaysActive: true },
      { pivot: G.doorLeftPivot,    tipX: G.dW,     tipZ: 0,     halfT: 0.030, isActive: () => G.state.wardrobeProgress > 0.015 },
      { pivot: G.doorRightPivot,   tipX: -G.dW,    tipZ: 0,     halfT: 0.030, isActive: () => G.state.wardrobeProgress > 0.015 },
      { pivot: G.fridgeDoorPivot,  tipX: 0,      tipZ: -0.67, halfT: 0.045, isActive: () => G.state.fridgeProgress > 0.02 }
    ];

    function resolveRoomCollision(nx, nz) {
      if (typeof G.streetWorld !== 'undefined' && G.streetWorld.zone === 'street') {
        return G.resolveStreetCollision(nx, nz);
      }
      const r = charCtrl.radius;

      // 2-pass iterative solver so dynamic swinging doors never pinch the player into walls or furniture
      for (let pass = 0; pass < 2; pass++) {
        // A. Dynamic rotating door-leaf thick segment push-out
        for (let d = 0; d < dynamicDoorLeaves.length; d++) {
          const leaf = dynamicDoorLeaves[d];
          if (!leaf.pivot) continue;
          if (!leaf.alwaysActive && (!leaf.isActive || !leaf.isActive())) continue;
          leaf.pivot.updateMatrixWorld();
          _doorSegA.set(0, 0, 0).applyMatrix4(leaf.pivot.matrixWorld);
          _doorSegB.set(leaf.tipX, 0, leaf.tipZ).applyMatrix4(leaf.pivot.matrixWorld);

          const abx = _doorSegB.x - _doorSegA.x;
          const abz = _doorSegB.z - _doorSegA.z;
          const abLenSq = abx * abx + abz * abz;
          if (abLenSq < 1e-6) continue;

          const t = THREE.MathUtils.clamp(((nx - _doorSegA.x) * abx + (nz - _doorSegA.z) * abz) / abLenSq, 0, 1);
          const cx = _doorSegA.x + abx * t;
          const cz = _doorSegA.z + abz * t;
          const dx = nx - cx;
          const dz = nz - cz;
          const minDist = r + leaf.halfT + 0.035; // +3.5cm shoulder clearance so body never grazes door panels
          const distSq = dx * dx + dz * dz;
          if (distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq);
            if (dist > 0.0001) {
              const push = minDist - dist;
              nx += (dx / dist) * push;
              nz += (dz / dist) * push;
            } else {
              // Exact center overlap fallback: push along door normal
              const invLen = 1 / Math.sqrt(abLenSq);
              nx += (-abz * invLen) * minDist;
              nz += (abx * invLen) * minDist;
            }
          }
        }

        // B. Static room wall bounds (Bedroom + Kitchen extension)
        nx = THREE.MathUtils.clamp(nx, -G.ROOM_W / 2 + r + 0.14, G.ROOM_W / 2 - r - 0.14);
        nz = THREE.MathUtils.clamp(nz, -G.ROOM_D / 2 + r + 0.14, G.KITCHEN_Z_END - r - 0.14);

        // C. Static furniture & partition wall AABBs (kitchen doorway sealed only when door nearly closed)
        const sealClosedDoor = !G.state.kitchenDoorOpen && G.state.kitchenDoorProgress < 0.08;
        const activeCount = colliders.length + (sealClosedDoor ? 1 : 0);
        for (let i = 0; i < activeCount; i++) {
          const [minX, maxX, minZ, maxZ] = i < colliders.length
            ? colliders[i]
            : [G.DOOR_LEFT_X, G.DOOR_RIGHT_X, 2.34, 2.58];
          const closestX = THREE.MathUtils.clamp(nx, minX, maxX);
          const closestZ = THREE.MathUtils.clamp(nz, minZ, maxZ);
          const dx = nx - closestX;
          const dz = nz - closestZ;
          const distSq = dx * dx + dz * dz;
          if (distSq < r * r) {
            const dist = Math.sqrt(distSq);
            if (dist > 0.0001) {
              const push = r - dist;
              nx += (dx / dist) * push;
              nz += (dz / dist) * push;
            } else {
              nz = nz < (minZ + maxZ) * 0.5 ? (minZ - r) : (maxZ + r);
            }
          }
        }
      }
      return { x: nx, z: nz };
    }

    function switchCharacterAnim(name) {
      if (!charCtrl.actions[name] || charCtrl.currentAnim === name) return;
      const nextAction = charCtrl.actions[name];
      const prevAction = charCtrl.currentAnim ? charCtrl.actions[charCtrl.currentAnim] : null;
      nextAction.enabled = true;
      nextAction.paused = false;
      nextAction.setLoop(THREE.LoopRepeat, Infinity);
      nextAction.setEffectiveTimeScale(1);
      nextAction.setEffectiveWeight(1);
      if (prevAction && prevAction !== nextAction) {
        prevAction.fadeOut(0.18);
        nextAction.reset().fadeIn(0.18).play();
      } else {
        nextAction.reset().play();
      }
      charCtrl.currentAnim = name;
    }

    function disposeCharacterSubtree(rootObj) {
      if (!rootObj) return;
      const disposedMats = new Set();
      const disposedTex = new Set();
      const TEX_SLOTS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'bumpMap', 'alphaMap'];
      rootObj.traverse((node) => {
        if (node.geometry && typeof node.geometry.dispose === 'function') {
          try { node.geometry.dispose(); } catch (_) {}
        }
        if (node.skeleton && typeof node.skeleton.dispose === 'function') {
          try { node.skeleton.dispose(); } catch (_) {}
        }
        const mats = node.material ? (Array.isArray(node.material) ? node.material : [node.material]) : [];
        for (let i = 0; i < mats.length; i++) {
          const m = mats[i];
          if (!m || disposedMats.has(m)) continue;
          disposedMats.add(m);
          for (let t = 0; t < TEX_SLOTS.length; t++) {
            const tex = m[TEX_SLOTS[t]];
            if (tex && !disposedTex.has(tex) && typeof tex.dispose === 'function') {
              disposedTex.add(tex);
              try { tex.dispose(); } catch (_) {}
            }
          }
          if (typeof m.dispose === 'function') {
            try { m.dispose(); } catch (_) {}
          }
        }
      });
    }

    function installLoadedGLB(gltf, label) {
      if (charCtrl.mixer) {
        try {
          charCtrl.mixer.stopAllAction();
          if (charCtrl.root) charCtrl.mixer.uncacheRoot(charCtrl.root);
        } catch (_) {}
        charCtrl.mixer = null;
      }
      if (charCtrl.root) {
        G.scene.remove(charCtrl.root);
        disposeCharacterSubtree(charCtrl.root);
        charCtrl.root = null;
      }
      charCtrl.actions = {};
      charCtrl.currentAnim = null;

      const wrapper = new THREE.Group();
      const model = gltf.scene;

      // Optimize SkinnedMesh for smooth 60 FPS (avoid doubleSided overdraw & heavy 50k shadow pass)
      model.traverse((node) => {
        if (node.isMesh) {
          node.castShadow = false;
          node.receiveShadow = true;
          node.frustumCulled = false;
          if (node.material) {
            node.material.side = THREE.FrontSide;
            node.material.envMapIntensity = 0.85;
            if (node.material.roughness !== undefined && node.material.roughness < 0.35) {
              node.material.roughness = 0.55;
            }
          }
        }
      });

      // v16.5 FIX: Accurate Y-up / Z-up safe height calculation for Mixamo/real GLBs!
      // Bang-Udin-Real.glb rest geometry is Z-up (size: x=0.48, y=0.20 depth, z=0.997 height),
      // while its Idle/Walk/Run animations pose mixamorigHips in Y-up space.
      // Previously using raw geometry size.y (0.1993) caused scale = 1.72/0.1993 = 8.63x GIANT!
      model.updateMatrixWorld(true);
      // Three.js r128 BufferAttribute.getX/fromBufferAttribute does NOT normalize integer attributes.
      // glTF KHR_mesh_quantization stores POSITION (i16) and WEIGHTS_0 (u8) as normalized integers.
      const _getNormDiv = (attr) => {
        if (!attr || !attr.normalized) return 1;
        const arr = attr.array;
        if (arr instanceof Int16Array) return 32767;
        if (arr instanceof Uint16Array) return 65535;
        if (arr instanceof Int8Array) return 127;
        if (arr instanceof Uint8Array) return 255;
        return 1;
      };
      const _readNormPos = (out, attr, idx, invDiv) => {
        let x = attr.getX(idx) * invDiv;
        let y = attr.getY(idx) * invDiv;
        let z = attr.getZ(idx) * invDiv;
        if (attr.normalized && (attr.array instanceof Int16Array || attr.array instanceof Int8Array)) {
          if (x < -1) x = -1;
          if (y < -1) y = -1;
          if (z < -1) z = -1;
        }
        return out.set(x, y, z);
      };
      const box = new THREE.Box3();
      const _tmpV = new THREE.Vector3();
      const _tmpAcc = new THREE.Vector3();
      const _tmpP = new THREE.Vector3();
      const _skinMats = [];
      const _invModel = new THREE.Matrix4().copy(model.matrixWorld).invert();
      model.traverse((node) => {
        if (!node.isMesh || !node.geometry) return;
        const g = node.geometry;
        // For SkinnedMesh compressed with KHR_mesh_quantization + EXT_meshopt_compression,
        // local POSITION is normalized to [-1..1] with dequantize scale baked into boneInverses.
        // Evaluate actual bind-pose skinned vertex positions so target height stays exact (1.72m).
        if (node.isSkinnedMesh && node.skeleton && node.skeleton.bones?.length && node.skeleton.boneInverses?.length
            && g.attributes.position && g.attributes.skinIndex && g.attributes.skinWeight) {
          node.frustumCulled = false; // prevent stale un-skinned boundingSphere from culling animated player
          const bones = node.skeleton.bones;
          const invs = node.skeleton.boneInverses;
          _skinMats.length = bones.length;
          for (let b = 0; b < bones.length; b++) {
            _skinMats[b] = new THREE.Matrix4()
              .multiplyMatrices(_invModel, bones[b].matrixWorld)
              .multiply(invs[b]);
          }
          const pos = g.attributes.position;
          const jnt = g.attributes.skinIndex;
          const wgt = g.attributes.skinWeight;
          const posInv = 1 / _getNormDiv(pos);
          const wgtInv = 1 / _getNormDiv(wgt);
          const step = Math.max(1, Math.floor(pos.count / 2500));
          for (let i = 0; i < pos.count; i += step) {
            _readNormPos(_tmpV, pos, i, posInv).applyMatrix4(node.bindMatrix);
            _tmpAcc.set(0, 0, 0);
            for (let k = 0; k < 4; k++) {
              const wk = (k === 0 ? wgt.getX(i) : (k === 1 ? wgt.getY(i) : (k === 2 ? wgt.getZ(i) : wgt.getW(i)))) * wgtInv;
              if (wk <= 0.0001) continue;
              const bi = k === 0 ? jnt.getX(i) : (k === 1 ? jnt.getY(i) : (k === 2 ? jnt.getZ(i) : jnt.getW(i)));
              if (!_skinMats[bi]) continue;
              _tmpP.copy(_tmpV).applyMatrix4(_skinMats[bi]);
              _tmpAcc.addScaledVector(_tmpP, wk);
            }
            box.expandByPoint(_tmpAcc);
          }
        } else {
          if (!g.boundingBox) g.computeBoundingBox();
          box.union(g.boundingBox);
        }
      });
      if (box.isEmpty()) box.setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const isZUpRestMesh = size.z > size.y * 1.8 && size.z > size.x * 1.1;
      const height = Math.max(isZUpRestMesh ? size.z : size.y, 0.001);
      const TARGET_CHAR_H = 1.72;
      const scale = TARGET_CHAR_H / height;
      model.scale.setScalar(scale);
      // Initial centered placement; final exact sneaker-to-floor Y grounding happens right after Idle pose binds
      model.position.set(-center.x * scale, isZUpRestMesh ? 0 : -box.min.y * scale, isZUpRestMesh ? 0 : -center.z * scale);
      console.log('[Bang Udin v16.5] rawSize:', { x: +size.x.toFixed(4), y: +size.y.toFixed(4), z: +size.z.toFixed(4) }, 'isZUpRestMesh:', isZUpRestMesh, 'usedH:', +height.toFixed(4), 'scale:', +scale.toFixed(4));
      // v16.4: Ensure realistic matte skin/fabric shading on Bang-Udin-Real.glb (no plastic glare)
      model.traverse((node) => {
        if (node.isMesh && node.material) {
          const mats = Array.isArray(node.material) ? node.material : [node.material];
          mats.forEach((mat) => {
            if (mat.isMeshStandardMaterial) {
              mat.roughness = 0.85;
              mat.metalness = 0.03;
              if (mat.map) mat.map.encoding = THREE.sRGBEncoding;
              mat.needsUpdate = true;
            }
          });
        }
      });

      // Soft contact shadow disc under character feet (instant, zero GPU cost)
      const sCan = makeCanvas(128, 128);
      const sCtx = sCan.getContext('2d');
      const sGrad = sCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
      sGrad.addColorStop(0, 'rgba(0,0,0,0.48)');
      sGrad.addColorStop(0.55, 'rgba(0,0,0,0.18)');
      sGrad.addColorStop(1, 'rgba(0,0,0,0)');
      sCtx.fillStyle = sGrad;
      sCtx.fillRect(0, 0, 128, 128);
      const shadowDisc = new THREE.Mesh(
        new THREE.PlaneGeometry(0.92, 0.92),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sCan), transparent: true, depthWrite: false })
      );
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = 0.015;
      wrapper.add(shadowDisc);
      charCtrl.shadowDisc = shadowDisc;

      wrapper.add(model);
      wrapper.position.copy(charCtrl.pos);
      wrapper.rotation.y = charCtrl.yaw;
      G.scene.add(wrapper);
      charCtrl.root = wrapper;
      charCtrl.modelRef = model;
      charCtrl.footBones = [];

      // Collect Toe/Foot bones for real-time foot-to-floor grounding
      model.updateMatrixWorld(true);
      const toeBones = [];
      const ankleBones = [];
      model.traverse((node) => {
        if (node.isBone || node.type === 'Bone' || node.name) {
          const n = (node.name || '').toLowerCase();
          if (n.includes('toe')) toeBones.push(node);
          else if (n.includes('foot')) ankleBones.push(node);
        }
      });
      charCtrl.footBones = toeBones.length > 0 ? toeBones : ankleBones;

      // Discover full upper + lower body bones for procedural PickUp IK & Chair-Sit Rigging
      charCtrl.reachBones = {
        hips: null, spine: null, spine1: null, head: null,
        arm: null, forearm: null, hand: null,
        lArm: null, lForearm: null, lHand: null,
        lUpLeg: null, lLeg: null, lFoot: null,
        rUpLeg: null, rLeg: null, rFoot: null,
        rThumb: null, rThumb1: null,
        rIndex: null, rIndex1: null,
        rMiddle: null, rMiddle1: null,
        rRing: null, rRing1: null,
        rPinky: null, rPinky1: null
      };
      // v16.7: Two-pass discovery — strictly lock onto real skinned `mixamorig*` bones first
      // so the unused legacy armature inside Bang-Udin-Real.glb NEVER shadows real bones!
      const _bindBoneMap = (preferMixamo) => {
        model.traverse((node) => {
          const raw = (node.name || '').toLowerCase();
          const isMix = raw.startsWith('mixamorig');
          if (preferMixamo && !isMix) return;
          if (!preferMixamo && isMix) return;
          const n = raw.replace(/^mixamorig:?/, '');
          const setIf = (key, storeRest) => {
            if (preferMixamo || !charCtrl.reachBones[key]) {
              charCtrl.reachBones[key] = node;
              if (storeRest) node.userData.restQuat = node.quaternion.clone();
            }
          };
          if (n === 'hips') setIf('hips', true);
          if (n === 'spine2') setIf('spine', true);
          else if (!charCtrl.reachBones.spine && (n === 'spine' || n.includes('spine'))) setIf('spine', true);
          if (n === 'spine1') setIf('spine1', true);
          if (n === 'head') setIf('head', true);
          if (n === 'rightshoulder' || n.includes('right_shoulder')) setIf('rShoulder', true);
          if (n === 'leftshoulder' || n.includes('left_shoulder')) setIf('lShoulder', true);
          if (n === 'rightarm' || n.includes('right_arm') || n === 'armr') setIf('arm', true);
          if (n === 'rightforearm' || n.includes('right_forearm') || n === 'forearmr') setIf('forearm', true);
          if (n === 'righthand' || n.includes('right_hand') || n === 'handr') setIf('hand', true);
          if (n === 'leftarm' || n.includes('left_arm') || n === 'arml') setIf('lArm', true);
          if (n === 'leftforearm' || n.includes('left_forearm') || n === 'forearml') setIf('lForearm', true);
          if (n === 'lefthand' || n.includes('left_hand') || n === 'handl') setIf('lHand', true);
          if (n === 'leftupleg' || n.includes('left_up_leg') || n === 'thighl') setIf('lUpLeg', true);
          if (n === 'leftleg' || n.includes('left_leg') || n === 'shinl') setIf('lLeg', true);
          if (n === 'leftfoot' || n.includes('left_foot') || n === 'footl') setIf('lFoot', true);
          if (n === 'rightupleg' || n.includes('right_up_leg') || n === 'thighr') setIf('rUpLeg', true);
          if (n === 'rightleg' || n.includes('right_leg') || n === 'shinr') setIf('rLeg', true);
          if (n === 'rightfoot' || n.includes('right_foot') || n === 'footr') setIf('rFoot', true);
          if (n.endsWith('r_finger0')) setIf('rThumb', false);
          if (n.endsWith('r_finger01')) setIf('rThumb1', false);
          if (n.endsWith('r_finger1')) setIf('rIndex', false);
          if (n.endsWith('r_finger11')) setIf('rIndex1', false);
          if (n.endsWith('r_finger2')) setIf('rMiddle', false);
          if (n.endsWith('r_finger21')) setIf('rMiddle1', false);
          if (n.endsWith('r_finger3')) setIf('rRing', false);
          if (n.endsWith('r_finger31')) setIf('rRing1', false);
          if (n.endsWith('r_finger4')) setIf('rPinky', false);
          if (n.endsWith('r_finger41')) setIf('rPinky1', false);
        });
      };
      _bindBoneMap(true);
      _bindBoneMap(false);
      // Also filter footBones to mixamorig* when present so unused legacy skeleton never skews grounding
      const _mixFoot = charCtrl.footBones.filter((fb) => (fb.name || '').toLowerCase().startsWith('mixamorig'));
      if (_mixFoot.length > 0) charCtrl.footBones = _mixFoot;

      // Full 30-bone 5-finger articulated rig map (3 phalanges x 5 fingers x 2 hands) for procedural cylindrical/bowl/pinch grasps
      charCtrl.fingerBones = {
        right: { thumb: [null, null, null], index: [null, null, null], middle: [null, null, null], ring: [null, null, null], pinky: [null, null, null] },
        left:  { thumb: [null, null, null], index: [null, null, null], middle: [null, null, null], ring: [null, null, null], pinky: [null, null, null] }
      };
      const _fNames = ['thumb', 'index', 'middle', 'ring', 'pinky'];
      model.traverse((node) => {
        const n = (node.name || '').toLowerCase();
        const m = n.match(/(r|l)_finger([0-4])([12]?)$/);
        if (m) {
          const side = m[1] === 'r' ? 'right' : 'left';
          const fi = parseInt(m[2], 10);
          const pi = m[3] === '' ? 0 : parseInt(m[3], 10);
          node.userData.restQuat = node.quaternion.clone();
          charCtrl.fingerBones[side][_fNames[fi]][pi] = node;
        }
      });

      // Measure exact sneaker sole thickness in rest pose (bone world Y relative to floor y=0)
      if (charCtrl.footBones.length > 0) {
        const tmpV = new THREE.Vector3();
        let minRestY = Infinity;
        charCtrl.footBones.forEach((b) => {
          b.getWorldPosition(tmpV);
          if (tmpV.y < minRestY) minRestY = tmpV.y;
        });
        charCtrl.soleOffset = THREE.MathUtils.clamp(minRestY, 0.02, 0.14);
      } else {
        charCtrl.soleOffset = 0.048;
      }
      charCtrl.baseGroundY = model.position.y;

      // Bind all real GLB animations (Bang Udin: Idle, Walk, Run, Pick, Sit, Jump)
      charCtrl.clipNames = [];
      if (gltf.animations && gltf.animations.length > 0) {
        charCtrl.mixer = new THREE.AnimationMixer(model);
        gltf.animations.forEach((clip, idx) => {
          const rawName = clip.name || ('clip_' + idx);
          charCtrl.clipNames.push(rawName);
          const cname = rawName.toLowerCase();
          if (cname === 'idle' || (cname.includes('idle') && !charCtrl.actions.Idle)) {
            charCtrl.actions.Idle = charCtrl.mixer.clipAction(clip);
          } else if (cname === 'walk' || (cname.includes('walk') && !charCtrl.actions.Walk)) {
            charCtrl.actions.Walk = charCtrl.mixer.clipAction(clip);
          } else if (cname === 'run' || (cname.includes('run') && !charCtrl.actions.Run)) {
            charCtrl.actions.Run = charCtrl.mixer.clipAction(clip);
          } else if (cname === 'sit' || cname.includes('sit')) {
            // Clip 'Sit' bawaan Bang-Udin berbentuk loop berdiri->duduk->berdiri (3.8s) dan bentrok dengan pose duduk prosedural.
            // Sengaja dilewati; semua kursi menggunakan pose duduk prosedural tegak & stabil.
          } else if (cname === 'pick' || cname.includes('pick')) {
            // Clip 'Pick' bawaan Bang-Udin menunduk ke bawah — sengaja dilewati, diganti animasi prosedural 1 tangan terangkat.
          } else if (cname === 'jump' || (cname.includes('jump') && !charCtrl.actions.Jump)) {
            const ja = charCtrl.mixer.clipAction(clip);
            ja.setLoop(THREE.LoopOnce, 1);
            ja.clampWhenFinished = true;
            charCtrl.actions.Jump = ja;
          } else if (cname === 'flyingknee' || cname.includes('flyingknee') || cname.includes('knee')) {
            const fka = charCtrl.mixer.clipAction(clip);
            fka.setLoop(THREE.LoopOnce, 1);
            fka.clampWhenFinished = true;
            charCtrl.actions.FlyingKnee = fka;
          } else if (cname === 'hurricanekick' || cname.includes('hurricanekick') || cname.includes('kick')) {
            const hka = charCtrl.mixer.clipAction(clip);
            hka.setLoop(THREE.LoopOnce, 1);
            hka.clampWhenFinished = true;
            charCtrl.actions.HurricaneKick = hka;
          } else if (idx === 0 && !charCtrl.actions.Idle) {
            charCtrl.actions.Idle = charCtrl.mixer.clipAction(clip);
          } else if (idx === 1 && !charCtrl.actions.Walk) {
            charCtrl.actions.Walk = charCtrl.mixer.clipAction(clip);
          }
        });
        if (!charCtrl.actions.Walk && charCtrl.actions.Run) charCtrl.actions.Walk = charCtrl.actions.Run;
        if (!charCtrl.actions.Run && charCtrl.actions.Walk) charCtrl.actions.Run = charCtrl.actions.Walk;
        if (!charCtrl.actions.Run && charCtrl.actions.Idle) charCtrl.actions.Run = charCtrl.actions.Idle;
        if (!charCtrl.actions.Walk && charCtrl.actions.Idle) charCtrl.actions.Walk = charCtrl.actions.Idle;
        charCtrl.mixer.addEventListener('finished', (ev) => {
          if (ev.action === charCtrl.actions.Jump || ev.action === charCtrl.actions.FlyingKnee || ev.action === charCtrl.actions.HurricaneKick) {
            charCtrl.isJumping = false;
            document.getElementById('btn-jump')?.classList.remove('jumping');
            const resume = charCtrl.isMoving ? (charCtrl.actions.Walk ? 'Walk' : 'Run') : 'Idle';
            switchCharacterAnim(resume);
          }
        });
        if (charCtrl.actions.Idle) {
          switchCharacterAnim('Idle');
        }
        // v16.5 FIX: Evaluate animated Idle pose ONCE and flush sneakers directly to floor y=0
        try {
          if (charCtrl.mixer) charCtrl.mixer.update(0.01);
          model.updateMatrixWorld(true);
          let minWorldY = Infinity;
          let maxWorldY = -Infinity;
          let sumX = 0, sumZ = 0, sampleCount = 0;
          const _v = new THREE.Vector3();
          const _skinM = new THREE.Matrix4();
          const _bm = new THREE.Matrix4();
          const _si = new THREE.Vector4();
          const _sw = new THREE.Vector4();
          model.traverse((node) => {
            if (node.isSkinnedMesh && node.skeleton && node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
              node.skeleton.update();
              const posAttr = node.geometry.attributes.position;
              const siAttr = node.geometry.attributes.skinIndex;
              const swAttr = node.geometry.attributes.skinWeight;
              const bones = node.skeleton.bones;
              const invs = node.skeleton.boneInverses;
              const step = Math.max(1, Math.floor(posAttr.count / 1200));
              const posInv = 1 / _getNormDiv(posAttr);
              const wgtInv = 1 / _getNormDiv(swAttr);
              const _tmp = new THREE.Vector3();
              for (let i = 0; i < posAttr.count; i += step) {
                _readNormPos(_v, posAttr, i, posInv);
                if (siAttr && swAttr && bones && invs) {
                  _si.fromBufferAttribute(siAttr, i);
                  _sw.fromBufferAttribute(swAttr, i).multiplyScalar(wgtInv);
                  _v.applyMatrix4(node.bindMatrix);
                  let sx = 0, sy = 0, sz = 0;
                  for (let k = 0; k < 4; k++) {
                    const wt = _sw.getComponent(k);
                    if (wt <= 0.0001) continue;
                    const bi = _si.getComponent(k);
                    if (!bones[bi] || !invs[bi]) continue;
                    _bm.multiplyMatrices(bones[bi].matrixWorld, invs[bi]);
                    _tmp.copy(_v).applyMatrix4(_bm);
                    sx += _tmp.x * wt; sy += _tmp.y * wt; sz += _tmp.z * wt;
                  }
                  _v.set(sx, sy, sz).applyMatrix4(node.bindMatrixInverse).applyMatrix4(node.matrixWorld);
                } else {
                  _v.applyMatrix4(node.matrixWorld);
                }
                if (Number.isFinite(_v.y)) {
                  if (_v.y < minWorldY) minWorldY = _v.y;
                  if (_v.y > maxWorldY) maxWorldY = _v.y;
                  sumX += _v.x; sumZ += _v.z; sampleCount++;
                }
              }
            }
          });
          if (Number.isFinite(minWorldY) && Number.isFinite(maxWorldY)) {
            const worldOffsetY = minWorldY - wrapper.position.y;
            model.position.y -= worldOffsetY;
            if (sampleCount > 0) {
              const cx = (sumX / sampleCount) - wrapper.position.x;
              const cz = (sumZ / sampleCount) - wrapper.position.z;
              model.position.x -= cx;
              model.position.z -= cz;
            }
            const realH = maxWorldY - minWorldY;
            // Secondary safety clamp if real skinned height still deviates wildly from 1.72m
            if (realH > 0.2 && (realH > 2.05 || realH < 1.35)) {
              const corr = 1.72 / realH;
              model.scale.multiplyScalar(corr);
              model.position.y *= corr;
              console.log('[Bang Udin v16.5] Applied secondary scale correction:', +corr.toFixed(4));
            }
            console.log('[Bang Udin v16.5] Grounded Idle! minY:', +minWorldY.toFixed(4), 'maxY:', +maxWorldY.toFixed(4), 'realH:', +realH.toFixed(4), 'modelPosY:', +model.position.y.toFixed(4));
          }
        } catch (err) {
          console.warn('[Bang Udin v16.5] Idle grounding warn:', err);
        }
        console.log('[Bang Udin] Loaded animations:', charCtrl.clipNames);
      }

      // Initialize vertex-color clothing skin system cache & apply saved skin
      if (typeof G.initCharacterSkinCache === 'function') {
        G.initCharacterSkinCache(model);
        if (typeof G.applyEquippedSkin === 'function') G.applyEquippedSkin();
      }

      if (label) G.showToast(label);
    }

    const EMBEDDED_SAWIT_MAN_GLB_B64 = MODEL_PATHS.sawitMan;
    const EMBEDDED_LEGENDA_OWI_GLB_B64 = MODEL_PATHS.legendaOwi;
    const V189_CHAR_PORTRAITS = {
      bang_udin: "./game-assets/images/avatar_bang_udin.webp",
      sawit_man: "./game-assets/images/avatar_sawit_man.webp",
      legenda_owi: "./game-assets/images/avatar_legenda_owi.webp"
    }; G.V189_CHAR_PORTRAITS = V189_CHAR_PORTRAITS;
    window.V189_SELECTED_CHAR = (function() {
      try {
        const saved = localStorage.getItem('anakkos_selected_char');
        return (saved === 'sawit_man' || saved === 'legenda_owi' || saved === 'bang_udin') ? saved : 'bang_udin';
      } catch (e) {
        return 'bang_udin';
      }
    })();
    window.V189_LOADED_CHAR = null;
    let _v189PendingChar = window.V189_SELECTED_CHAR;

    function getSelectedHeroName(charId) {
      const cid = charId || window.V189_SELECTED_CHAR || 'bang_udin';
      return cid === 'legenda_owi' ? 'LegendaOwi' : (cid === 'sawit_man' ? 'Sawit Man' : 'Bang Udin');
    }
    G.getSelectedHeroName = getSelectedHeroName;
    window.getSelectedHeroName = getSelectedHeroName;

    function _syncCharHudVisuals(charId) {
      const isSawit = charId === 'sawit_man';
      const isOwi = charId === 'legenda_owi';
      const label = getSelectedHeroName(charId);
      window.KosHeroName = label;
      document.body.classList.toggle('char-sawit-man', isSawit);
      document.body.classList.toggle('char-legenda-owi', isOwi);
      const avImg = document.querySelector('.hud-glass.stat-cluster .avatar-ring img');
      if (avImg && V189_CHAR_PORTRAITS[charId]) {
        avImg.src = V189_CHAR_PORTRAITS[charId];
        avImg.alt = label;
      }
      const outImg = document.getElementById('sm2d-avatar-img');
      if (outImg && V189_CHAR_PORTRAITS[charId]) {
        outImg.src = V189_CHAR_PORTRAITS[charId];
        outImg.alt = label;
      }
    }

    function loadCharacterById(charId, silent) {
      const cid = (charId === 'sawit_man' || charId === 'legenda_owi') ? charId : 'bang_udin';
      const _cLabel = cid === 'legenda_owi' ? 'LegendaOwi' : (cid === 'sawit_man' ? 'Sawit Man' : 'Bang Udin');
      window.V189_SELECTED_CHAR = cid;
      _v189PendingChar = cid;
      try { localStorage.setItem('anakkos_selected_char', cid); } catch (e) {}
      _syncCharHudVisuals(cid);
      if (typeof window._applySm2dCharacterSprites === 'function') window._applySm2dCharacterSprites(cid);

      if (typeof THREE.GLTFLoader !== 'function') {
        G.showToast('GLTFLoader tidak tersedia');
        return Promise.resolve(false);
      }
      if (window.V189_LOADED_CHAR === cid && charCtrl.root) {
        if (!silent) G.showToast(_cLabel + (cid === 'bang_udin' ? ' siap bermain!' : ' siap beraksi!'));
        return Promise.resolve(true);
      }
      if (!silent) G.showToast('Memuat ' + _cLabel + '...');
      const b64Src = (cid === 'legenda_owi') ? EMBEDDED_LEGENDA_OWI_GLB_B64 : ((cid === 'sawit_man') ? EMBEDDED_SAWIT_MAN_GLB_B64 : EMBEDDED_CHAR_GLB_B64);
      const readyMsg = silent ? '' : (_cLabel + (cid === 'bang_udin' ? ' siap bermain!' : ' siap beraksi!'));
      return _decodeGzippedGLB(b64Src)
        .then((buffer) => new Promise((resolve) => {
          const loader = new THREE.GLTFLoader();
          loader.parse(buffer, '', (gltf) => {
            charCtrl.isJumping = false;
            installLoadedGLB(gltf, readyMsg);
            window.V189_LOADED_CHAR = cid;
            G.setCameraPreset('follow', true);
            resolve(true);
          }, (err) => {
            console.error('GLB parse error:', err);
            G.showToast('Gagal memuat karakter GLB');
            resolve(false);
          });
        }))
        .catch((e) => {
          console.error('Gagal decode gzip karakter GLB:', e);
          G.showToast('Gagal mendekode karakter GLB');
          return false;
        });
    }

    function loadEmbeddedCharacter() {
      return loadCharacterById(window.V189_SELECTED_CHAR || 'bang_udin', true);
    }

    function playSawitSkill(skillKey) {
      if (window.V189_SELECTED_CHAR !== 'sawit_man' && window.V189_SELECTED_CHAR !== 'legenda_owi') return;
      if (G.sim.paused || charCtrl.isJumping || charCtrl.isSitting) return;
      const act = charCtrl.actions && charCtrl.actions[skillKey];
      if (!act) return;
      const prevAction = charCtrl.currentAnim ? charCtrl.actions[charCtrl.currentAnim] : null;
      charCtrl.isJumping = true;
      act.enabled = true;
      act.paused = false;
      act.setLoop(THREE.LoopOnce, 1);
      act.clampWhenFinished = true;
      act.setEffectiveTimeScale(1);
      act.setEffectiveWeight(1);
      if (prevAction && prevAction !== act) {
        prevAction.fadeOut(0.12);
        act.reset().fadeIn(0.12).play();
      } else {
        act.reset().play();
      }
      charCtrl.currentAnim = skillKey;
    }

    function openCharSelectModal() {
      const mc = document.getElementById('modal-char-select');
      if (!mc) return;
      _v189PendingChar = window.V189_SELECTED_CHAR || 'bang_udin';
      document.querySelectorAll('#cs-card-grid .cs-opt').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.char === _v189PendingChar);
      });
      mc.classList.add('open');
      G.sim.paused = true;
    }

    function closeCharSelectModal() {
      const mc = document.getElementById('modal-char-select');
      if (mc) mc.classList.remove('open');
    }

    (function _initV189CharSelectUI() {
      document.querySelectorAll('#cs-card-grid .cs-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          _v189PendingChar = (btn.dataset.char === 'sawit_man' || btn.dataset.char === 'legenda_owi') ? btn.dataset.char : 'bang_udin';
          document.querySelectorAll('#cs-card-grid .cs-opt').forEach(b => {
            b.classList.toggle('active', b.dataset.char === _v189PendingChar);
          });
        });
      });
      const nextBtn = document.getElementById('btn-char-next');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          loadCharacterById(_v189PendingChar, false);
          closeCharSelectModal();
          if (typeof G.openDifficultyModal === 'function') G.openDifficultyModal();
        });
      }
      const backBtn = document.getElementById('btn-diff-back-char');
      if (backBtn) {
        backBtn.addEventListener('click', () => {
          const md = document.getElementById('modal-difficulty');
          if (md) md.classList.remove('open');
          openCharSelectModal();
        });
      }
      const backMenuBtn = document.getElementById('btn-char-back-menu');
      if (backMenuBtn) {
        backMenuBtn.addEventListener('click', () => {
          closeCharSelectModal();
          if (typeof G.openMainMenu === 'function') G.openMainMenu();
        });
      }
    })();

    // Upload custom GLB button
    const glbInput = document.getElementById('glb-file-input');
    document.getElementById('btn-upload-glb').addEventListener('click', () => glbInput.click());
    glbInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const loader = new THREE.GLTFLoader();
        loader.parse(reader.result, '', (gltf) => {
          installLoadedGLB(gltf, 'Karakter diganti: ' + file.name);
        }, () => G.showToast('File GLB tidak valid'));
      };
      reader.readAsArrayBuffer(file);
      e.target.value = '';
    });

    function triggerJump() {
      if (typeof G.vehicleState !== 'undefined' && G.vehicleState.riding) return;
      if (!charCtrl.root || !charCtrl.actions.Jump || charCtrl.isJumping) return;
      charCtrl.isJumping = true;
      document.getElementById('btn-jump')?.classList.add('jumping');
      const jumpAct = charCtrl.actions.Jump;
      const prevAct = charCtrl.currentAnim ? charCtrl.actions[charCtrl.currentAnim] : null;
      jumpAct.enabled = true;
      jumpAct.paused = false;
      jumpAct.setLoop(THREE.LoopOnce, 1);
      jumpAct.clampWhenFinished = true;
      jumpAct.setEffectiveTimeScale(1.32);
      jumpAct.setEffectiveWeight(1);
      if (prevAct && prevAct !== jumpAct) {
        prevAct.fadeOut(0.12);
        jumpAct.reset().fadeIn(0.12).play();
      } else {
        jumpAct.reset().play();
      }
      charCtrl.currentAnim = 'Jump';
    }

    document.getElementById('btn-jump')?.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      triggerJump();
    });

    // Keyboard WASD + Arrow keys + Spacebar Jump
    window.addEventListener('keydown', (e) => {
      if (typeof G.wardrobeState !== 'undefined' && G.wardrobeState.open) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (typeof G.vehicleState !== 'undefined' && G.vehicleState.riding) {
          G.vehicleState.handbrake = true;
        } else {
          triggerJump();
        }
        return;
      }
      const k = e.key.toLowerCase();
      if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift'].includes(k)) {
        charCtrl.keys[k] = true;
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space' && typeof G.vehicleState !== 'undefined') {
        G.vehicleState.handbrake = false;
      }
      const k = e.key.toLowerCase();
      if (charCtrl.keys[k]) charCtrl.keys[k] = false;
    });

    // v17.0 Pro Floating Dynamic Analog Joystick (touch anywhere on left half of screen!)
    const joyZone = document.getElementById('joystick-zone');
    const joyKnob = document.getElementById('joystick-knob');
    let joyActive = false;
    let joyPointerId = null;
    let joyOriginX = 0;
    let joyOriginY = 0;
    let joyFloating = false;

    function _canStartFloatingJoy(target, clientX, clientY) {
      if (joyActive) return false;
      if (document.body.classList.contains('sm2d-active')) return false;
      if (document.body.classList.contains('pov-shop-active')) return false;
      if (typeof G.fridgeInspect !== 'undefined' && G.fridgeInspect.active) return false;
      if (typeof G.sim !== 'undefined' && G.sim.paused) return false;
      // Only activate on left half of screen and below top HUD bar
      if (clientX > window.innerWidth * 0.48 || clientY < 56) return false;
      // Never steal taps from HUD buttons, modals, phone, or interactive overlays
      if (target && target.closest && target.closest(
        'button, a, input, select, textarea, .hud-glass, #buku-target-pill, #health-status-pill, #burnout-status-pill, ' +
        '.modal-backdrop.open, .modal-card, #phone-overlay.open, #phone-frame, #modal-pc.open, #modal-sleep.open, ' +
        '#v17-fs-fab, #world-prompt, .circle-act, .hot-slot'
      )) return false;
      return true;
    }

    function _positionFloatingBase(cx, cy) {
      const w = joyZone.offsetWidth || 88;
      const half = w * 0.5;
      const clampedX = Math.max(half + 8, Math.min(window.innerWidth * 0.46, cx));
      const clampedY = Math.max(half + 64, Math.min(window.innerHeight - half - 8, cy));
      joyOriginX = clampedX;
      joyOriginY = clampedY;
      joyZone.style.setProperty('--joy-x', (clampedX - half).toFixed(1) + 'px');
      joyZone.style.setProperty('--joy-y', (clampedY - half).toFixed(1) + 'px');
    }

    function updateJoystick(clientX, clientY) {
      const rect = joyZone.getBoundingClientRect();
      const maxR = Math.max(24, rect.width * 0.40);
      if (!joyFloating) {
        joyOriginX = rect.left + rect.width / 2;
        joyOriginY = rect.top + rect.height / 2;
      }
      let dx = clientX - joyOriginX;
      let dy = clientY - joyOriginY;
      let dist = Math.hypot(dx, dy);

      // Dynamic follow: if thumb slides far past outer ring, gently drag ring along for instant direction reversal
      if (joyFloating && dist > maxR * 1.32) {
        const pull = dist - maxR * 1.32;
        const nx = joyOriginX + (dx / dist) * pull;
        const ny = joyOriginY + (dy / dist) * pull;
        _positionFloatingBase(nx, ny);
        dx = clientX - joyOriginX;
        dy = clientY - joyOriginY;
        dist = Math.hypot(dx, dy);
      }

      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      joyKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      // Small 4px deadzone so resting thumb stays steady
      if (dist < 4) {
        charCtrl.joyX = 0;
        charCtrl.joyY = 0;
      } else {
        charCtrl.joyX = dx / maxR;
        charCtrl.joyY = dy / maxR;
      }
    }

    function resetJoystick() {
      joyActive = false;
      joyPointerId = null;
      joyFloating = false;
      joyZone.classList.remove('is-floating');
      joyZone.style.removeProperty('--joy-x');
      joyZone.style.removeProperty('--joy-y');
      joyKnob.style.transform = 'translate(0px, 0px)';
      charCtrl.joyX = 0;
      charCtrl.joyY = 0;
    }

    // Direct drag on resting analog ring (works for both mouse & touch)
    joyZone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      joyActive = true;
      joyPointerId = e.pointerId;
      joyFloating = true;
      joyZone.classList.add('is-floating');
      _positionFloatingBase(e.clientX, e.clientY);
      try { joyZone.setPointerCapture(e.pointerId); } catch (_) {}
      updateJoystick(e.clientX, e.clientY);
    });

    // Free floating touch anywhere on left half of screen!
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      if (!_canStartFloatingJoy(e.target, e.clientX, e.clientY)) return;
      e.preventDefault();
      joyActive = true;
      joyPointerId = e.pointerId;
      joyFloating = true;
      joyZone.classList.add('is-floating');
      _positionFloatingBase(e.clientX, e.clientY);
      updateJoystick(e.clientX, e.clientY);
    }, { passive: false });

    window.addEventListener('pointermove', (e) => {
      if (!joyActive) return;
      if (joyPointerId !== null && e.pointerId !== joyPointerId) return;
      updateJoystick(e.clientX, e.clientY);
    });

    window.addEventListener('pointerup', (e) => {
      if (!joyActive) return;
      if (joyPointerId !== null && e.pointerId !== joyPointerId) return;
      resetJoystick();
    });

    window.addEventListener('pointercancel', () => {
      if (joyActive) resetJoystick();
    });

    window.addEventListener('blur', () => {
      if (joyActive) resetJoystick();
      charCtrl.keys = {};
    });

    const _camForward = new THREE.Vector3(); G._camForward = _camForward;
    const _camRight = new THREE.Vector3(); G._camRight = _camRight;
    const _moveDir = new THREE.Vector3(); G._moveDir = _moveDir;
    const _ikPosA = new THREE.Vector3();
    const _ikPosB = new THREE.Vector3();
    const _ikCurDir = new THREE.Vector3();
    const _ikDesDir = new THREE.Vector3();
    const _ikMidTarget = new THREE.Vector3();
    const _ikDeltaQ = new THREE.Quaternion();
    const _ikWorldQ = new THREE.Quaternion();
    const _ikTargetWorldQ = new THREE.Quaternion();
    const _ikParentQ = new THREE.Quaternion();
    const _ikTargetLocalQ = new THREE.Quaternion();

    const _sitTmpA = new THREE.Vector3(); G._sitTmpA = _sitTmpA;
    const _sitTmpB = new THREE.Vector3();
    const _sitFwd = new THREE.Vector3();
    const _sitRight = new THREE.Vector3();
    const _gripL = new THREE.Vector3();
    const _gripR = new THREE.Vector3();
    const _cutCamA = new THREE.Vector3(0.15, 1.52, 0.72);
    const _cutLookA = new THREE.Vector3(1.78, 1.24, -0.84);
    const _cutCamZoom = new THREE.Vector3(2.02, 1.07, -0.89);
    const _cutLookZoom = new THREE.Vector3(2.51, 1.07, -0.89);

    const _ikAxis = new THREE.Vector3();
    const _ikCharFwd = new THREE.Vector3();
    const _ikCharRight = new THREE.Vector3();
    const _ikRelTarget = new THREE.Vector3();
    const _ikClampedTarget = new THREE.Vector3();
    const _ikHandTarget = new THREE.Vector3();
    const _ikSpineDeltaQ = new THREE.Quaternion();
    const _ikXAxis = new THREE.Vector3(1, 0, 0);
    const _ikZAxis = new THREE.Vector3(0, 0, 1);
    const _ikFingerDeltaQ = new THREE.Quaternion();

    function aimBoneWorld(bone, childBone, targetPos, blendW, maxAngleRad = 1.65) {
      if (!bone || !childBone || !bone.parent) return;
      const w = THREE.MathUtils.clamp(blendW, 0, 1);
      if (w <= 0.001) return;
      if (!Number.isFinite(targetPos.x) || !Number.isFinite(targetPos.y) || !Number.isFinite(targetPos.z)) return;

      charCtrl.root.updateMatrixWorld(true);
      bone.getWorldPosition(_ikPosA);
      childBone.getWorldPosition(_ikPosB);
      _ikCurDir.subVectors(_ikPosB, _ikPosA);
      if (_ikCurDir.lengthSq() < 1e-6) return;
      _ikCurDir.normalize();

      _ikDesDir.subVectors(targetPos, _ikPosA);
      if (_ikDesDir.lengthSq() < 1e-6) return;
      _ikDesDir.normalize();

      // Safe clamped swing rotation (prevents antiparallel flip & candy-wrapper flattening on skinned elbows/arms)
      const dot = THREE.MathUtils.clamp(_ikCurDir.dot(_ikDesDir), -1, 1);
      let angle = Math.acos(dot);
      if (!Number.isFinite(angle) || angle < 0.0005) return;
      if (angle > maxAngleRad) angle = maxAngleRad;

      _ikAxis.crossVectors(_ikCurDir, _ikDesDir);
      if (_ikAxis.lengthSq() < 1e-6) {
        // Fallback orthogonal axis when nearly antiparallel
        _ikAxis.set(0, 0, 1).cross(_ikCurDir);
        if (_ikAxis.lengthSq() < 1e-6) _ikAxis.set(1, 0, 0);
      }
      _ikAxis.normalize();
      _ikDeltaQ.setFromAxisAngle(_ikAxis, angle);

      bone.getWorldQuaternion(_ikWorldQ);
      _ikTargetWorldQ.copy(_ikDeltaQ).multiply(_ikWorldQ).normalize();
      bone.parent.getWorldQuaternion(_ikParentQ).invert();
      _ikTargetLocalQ.copy(_ikParentQ).multiply(_ikTargetWorldQ).normalize();
      bone.quaternion.slerp(_ikTargetLocalQ, w).normalize();
      bone.updateMatrixWorld(true);
    }

    function applyRightHandGraspPose(curlWeight) {
      if (!charCtrl.fingerBones || !charCtrl.fingerBones.right) return;
      const w = THREE.MathUtils.clamp(curlWeight, 0, 1);
      if (w <= 0.001) return;
      const rf = charCtrl.fingerBones.right;
      const specs = [
        { name: 'thumb',  angles: [0.32, 0.28, 0.18], axis: _ikZAxis },
        { name: 'index',  angles: [0.46, 0.58, 0.38], axis: _ikZAxis },
        { name: 'middle', angles: [0.50, 0.62, 0.40], axis: _ikZAxis },
        { name: 'ring',   angles: [0.54, 0.65, 0.42], axis: _ikZAxis },
        { name: 'pinky',  angles: [0.58, 0.68, 0.44], axis: _ikZAxis }
      ];
      for (let i = 0; i < specs.length; i++) {
        const arr = rf[specs[i].name];
        if (!arr) continue;
        for (let p = 0; p < 3; p++) {
          const b = arr[p];
          if (!b || !b.userData || !b.userData.restQuat) continue;
          _ikFingerDeltaQ.setFromAxisAngle(specs[i].axis, specs[i].angles[p] * w);
          b.quaternion.copy(b.userData.restQuat).multiply(_ikFingerDeltaQ).normalize();
        }
      }
    }

    function playChairSwivelSfx() {
      if (!G.sim.soundOn) return;
      if (G.sfx && typeof G.sfx.play === 'function' && G.sfx.play('room.bed_creak', { vol: 0.72, rate: 1.18 })) return;
      try {
        const ctx = G.getAudioCtx();
        if (!ctx) return;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(115, now);
        osc.frequency.exponentialRampToValueAtTime(195, now + 0.38);
        osc.frequency.exponentialRampToValueAtTime(135, now + 0.72);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.045, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.78);
      } catch (e) {}
    }

    function playWin98Chime() {
      if (!G.sim.soundOn) return;
      const notes = [392.0, 493.88, 587.33, 783.99];
      notes.forEach((freq, i) => {
        setTimeout(() => G.playTone(freq, 0.42, 'sine', 0.045), i * 95);
      });
    }

    // =========================================================================
    // v16.6: UNIVERSAL MIXAMO-SAFE CHARACTER-SPACE QUATERNION POSE ENGINE
    // Works accurately on Z-flipped Mixamo UpLeg & skewed Shoulder/Arm/ForeArm!
    // Always applied AFTER charCtrl.mixer.update(dt) so clips never snap back.
    // =========================================================================
    const _poseRootQ = new THREE.Quaternion();
    const _poseParentQ = new THREE.Quaternion();
    const _poseWorldAxis = new THREE.Vector3();
    const _poseDeltaQ = new THREE.Quaternion();
    const _poseBoneWorldQ = new THREE.Quaternion();
    const _poseHipsW = new THREE.Vector3();
    const _poseAxisX = new THREE.Vector3(1, 0, 0);
    const _poseAxisY = new THREE.Vector3(0, 1, 0);
    const _poseAxisZ = new THREE.Vector3(0, 0, 1);

    function isMixamoRealRig() {
      const b = charCtrl.reachBones || {};
      const hName = b.hips && b.hips.name ? b.hips.name.toLowerCase() : '';
      return hName.includes('mixamorig') || (b.lUpLeg && Math.abs(b.lUpLeg.quaternion.z) > 0.72);
    }

    function rotateBoneAroundRootAxis(bone, axisRoot, angleRad) {
      if (!bone || !bone.parent || !charCtrl.root || !Number.isFinite(angleRad) || Math.abs(angleRad) < 0.0005) return;
      bone.parent.updateWorldMatrix(true, false);
      charCtrl.root.getWorldQuaternion(_poseRootQ);
      bone.parent.getWorldQuaternion(_poseParentQ);
      _poseWorldAxis.copy(axisRoot).applyQuaternion(_poseRootQ).normalize();
      _poseDeltaQ.setFromAxisAngle(_poseWorldAxis, angleRad);
      _poseBoneWorldQ.copy(_poseParentQ).multiply(bone.quaternion);
      _poseDeltaQ.multiply(_poseBoneWorldQ);
      bone.quaternion.copy(_poseParentQ.invert().multiply(_poseDeltaQ));
    }

    // Exact measured furniture top surface heights (Three.js world meters):
    //   Dining chair cushion topY = 0.471m  (Hips target = 0.621m on Mixamo)
    //   PC chair center pad  topY = 0.491m  (Hips target = 0.641m on Mixamo)
    //   Bed mattress + duvet topY = 0.617m  (Hips target = 0.767m on Mixamo)
    const SIT_SEAT_TOP_DINING = 0.471; G.SIT_SEAT_TOP_DINING = SIT_SEAT_TOP_DINING;
    const SIT_SEAT_TOP_PC     = 0.491; G.SIT_SEAT_TOP_PC = SIT_SEAT_TOP_PC;
    const SIT_SEAT_TOP_BED    = 0.617; G.SIT_SEAT_TOP_BED = SIT_SEAT_TOP_BED;
    // Measured Mixamo Bang-Udin-Real.glb (scale 1.725): Hips->UpLeg 0.062m + glute/thigh half-thickness 0.088m = 0.150m
    const MIXAMO_SEATED_BUTT_CLEARANCE = 0.150;

    // Legacy dropY constants preserved for backward compatibility
    const SIT_DROP_DINING = 0.0065;
    const SIT_DROP_PC = -0.0135;
    const SIT_DROP_BED = -0.1395; G.SIT_DROP_BED = SIT_DROP_BED;

    function _seatTopYFromOpts(opts) {
      if (opts && typeof opts.seatTopY === 'number') return opts.seatTopY;
      const dy = (opts && opts.dropY !== undefined) ? opts.dropY : SIT_DROP_DINING;
      if (Math.abs(dy - SIT_DROP_BED) < 0.02) return SIT_SEAT_TOP_BED;
      if (Math.abs(dy - SIT_DROP_PC) < 0.01) return SIT_SEAT_TOP_PC;
      return SIT_SEAT_TOP_DINING;
    }

    function applyCleanUprightSitRig(w, opts = {}) {
      if (!charCtrl.root) return;
      const k = THREE.MathUtils.clamp(w, 0, 1);
      const b = charCtrl.reachBones || {};

      // Lock root strictly upright (YXZ order, zero X/Z tilt)
      charCtrl.root.rotation.order = 'YXZ';
      charCtrl.root.rotation.set(0, charCtrl.yaw, 0);

      if (k <= 0.001) {
        if (charCtrl.modelRef) charCtrl.modelRef.position.y = charCtrl.baseGroundY;
        if (!isMixamoRealRig()) {
          [
            b.hips, b.spine, b.spine1, b.head,
            b.lUpLeg, b.lLeg, b.lFoot,
            b.rUpLeg, b.rLeg, b.rFoot,
            b.lArm, b.lForearm, b.lHand,
            b.arm, b.forearm, b.hand
          ].forEach((bone) => { if (bone) bone.rotation.set(0, 0, 0); });
        }
        return;
      }

      const spineLean = (opts.spineLean !== undefined) ? opts.spineLean : 0.04;
      const headPitch = (opts.headPitch !== undefined) ? opts.headPitch : 0.0;
      const lArmX = (opts.lArmX !== undefined) ? opts.lArmX : -0.58;
      const lForeX = (opts.lForeX !== undefined) ? opts.lForeX : -0.82;
      const rArmX = (opts.rArmX !== undefined) ? opts.rArmX : -0.58;
      const rForeX = (opts.rForeX !== undefined) ? opts.rForeX : -0.82;
      const breathe = Math.sin((typeof G.clock !== 'undefined' ? G.clock.elapsedTime : 0) * 2.1) * 0.018;

      if (isMixamoRealRig()) {
        // 1. Apply exact world-space quaternion bends AFTER mixer.update(dt)
        // Thighs forward ~86 deg (-1.50 rad around char +X), knees straight down ~85 deg (+1.48 rad around char +X)
        rotateBoneAroundRootAxis(b.spine, _poseAxisX, (spineLean + breathe) * k);
        rotateBoneAroundRootAxis(b.head, _poseAxisX, (headPitch - breathe * 0.5) * k);

        rotateBoneAroundRootAxis(b.lUpLeg, _poseAxisX, -1.57 * k);
        rotateBoneAroundRootAxis(b.lUpLeg, _poseAxisY,  0.06 * k);
        rotateBoneAroundRootAxis(b.lLeg,   _poseAxisX,  1.55 * k);
        rotateBoneAroundRootAxis(b.lFoot,  _poseAxisX,  0.04 * k);

        rotateBoneAroundRootAxis(b.rUpLeg, _poseAxisX, -1.57 * k);
        rotateBoneAroundRootAxis(b.rUpLeg, _poseAxisY, -0.06 * k);
        rotateBoneAroundRootAxis(b.rLeg,   _poseAxisX,  1.55 * k);
        rotateBoneAroundRootAxis(b.rFoot,  _poseAxisX,  0.04 * k);

        // Relaxed arms toward desk/table/lap
        rotateBoneAroundRootAxis(b.lArm,     _poseAxisX, lArmX * k);
        rotateBoneAroundRootAxis(b.lArm,     _poseAxisZ,  0.10 * k);
        rotateBoneAroundRootAxis(b.lForearm, _poseAxisX, lForeX * k);

        rotateBoneAroundRootAxis(b.arm,     _poseAxisX, rArmX * k);
        rotateBoneAroundRootAxis(b.arm,     _poseAxisZ, -0.10 * k);
        rotateBoneAroundRootAxis(b.forearm, _poseAxisX, rForeX * k);

        // 2. Exact pelvis-to-seat grounding using live Mixamo Hips world position!
        if (charCtrl.modelRef && b.hips) {
          // Reset to standing baseline first so delta never accumulates across frames
          charCtrl.modelRef.position.y = charCtrl.baseGroundY;
          charCtrl.root.updateMatrixWorld(true);
          b.hips.getWorldPosition(_poseHipsW);
          const seatTopY = _seatTopYFromOpts(opts);
          const targetHipsY = seatTopY + MIXAMO_SEATED_BUTT_CLEARANCE;
          const deltaY = targetHipsY - _poseHipsW.y;
          charCtrl.modelRef.position.y = charCtrl.baseGroundY + deltaY * k;
        }
        return;
      }

      // Legacy fallback for old blocky Bang-Udin.glb
      const dropY = (opts.dropY !== undefined) ? opts.dropY : SIT_DROP_DINING;
      if (charCtrl.modelRef) {
        charCtrl.modelRef.position.y = charCtrl.baseGroundY - dropY * k;
      }
      if (b.hips) b.hips.rotation.set(0, 0, 0);
      if (b.spine) b.spine.rotation.set(spineLean * k, 0, 0);
      if (b.spine1) b.spine1.rotation.set(0, 0, 0);
      if (b.head) b.head.rotation.set(headPitch * k, 0, 0);
      if (b.lUpLeg) b.lUpLeg.rotation.set(-1.54 * k, 0, 0.05 * k);
      if (b.lLeg) b.lLeg.rotation.set(1.54 * k, 0, 0);
      if (b.lFoot) b.lFoot.rotation.set(0, 0, 0);
      if (b.rUpLeg) b.rUpLeg.rotation.set(-1.54 * k, 0, -0.05 * k);
      if (b.rLeg) b.rLeg.rotation.set(1.54 * k, 0, 0);
      if (b.rFoot) b.rFoot.rotation.set(0, 0, 0);
      if (b.lArm) b.lArm.rotation.set(lArmX * k, 0, 0.08 * k);
      if (b.lForearm) b.lForearm.rotation.set(lForeX * k, 0, 0);
      if (b.lHand) b.lHand.rotation.set(0, 0, 0);
      if (b.arm) b.arm.rotation.set(rArmX * k, 0, -0.08 * k);
      if (b.forearm) b.forearm.rotation.set(rForeX * k, 0, 0);
      if (b.hand) b.hand.rotation.set(0, 0, 0);
    }

    function applyRightArmActionPose(w, mode = 'pickup') {
      if (w <= 0.001 || !charCtrl.root) return;
      const rb = charCtrl.reachBones || {};
      const presets = {
        pickup:   { shZ: -0.20, armX: -1.42, armZ: -0.14, foreX: -0.58, handX: -0.20, spineX: 0.08 },
        fridge:   { shZ: -0.22, armX: -1.52, armZ: -0.12, foreX: -0.46, handX: -0.18, spineX: 0.09 },
        wardrobe: { shZ: -0.22, armX: -1.48, armZ: -0.14, foreX: -0.52, handX: -0.18, spineX: 0.08 },
        stove:    { shZ: -0.18, armX: -1.28, armZ: -0.18, foreX: -0.76, handX: -0.24, spineX: 0.10 },
        coffee:   { shZ: -0.20, armX: -1.36, armZ: -0.16, foreX: -0.86, handX: -0.22, spineX: 0.07 },
        eat:      { shZ: -0.16, armX: -1.30, armZ: -0.20, foreX: -0.96, handX: -0.26, spineX: 0.06 }
      };
      const pr = presets[mode] || presets.pickup;

      if (isMixamoRealRig()) {
        // Right arm raises forward/up cleanly in character space; Left arm stays relaxed!
        rotateBoneAroundRootAxis(rb.spine,     _poseAxisX, pr.spineX * w);
        rotateBoneAroundRootAxis(rb.rShoulder, _poseAxisZ, pr.shZ * w);
        rotateBoneAroundRootAxis(rb.arm,       _poseAxisX, pr.armX * w);
        rotateBoneAroundRootAxis(rb.arm,       _poseAxisZ, pr.armZ * w);
        rotateBoneAroundRootAxis(rb.forearm,   _poseAxisX, pr.foreX * w);
        rotateBoneAroundRootAxis(rb.hand,      _poseAxisX, pr.handX * w);
      } else {
        if (rb.arm) { rb.arm.rotation.x += pr.armX * w; rb.arm.rotation.z += pr.armZ * w; }
        if (rb.forearm) rb.forearm.rotation.x += pr.foreX * w;
        if (rb.hand) rb.hand.rotation.x += pr.handX * w;
      }
    }

    function triggerRightArmAction(mode = 'pickup', onPeak = null, dur = 1.40) {
      if (!charCtrl.root) {
        if (typeof onPeak === 'function') onPeak();
        return;
      }
      if (charCtrl.handRaise && typeof charCtrl.handRaise.callback === 'function' && !charCtrl.handRaise.fired) {
        const prevCb = charCtrl.handRaise.callback;
        charCtrl.handRaise.callback = null;
        prevCb();
      }
      charCtrl.handRaise = { active: true, mode: mode || 'pickup', time: 0, dur: dur || 1.40, fired: false, callback: onPeak || null };
    }

    function resetCharacterToStandingIdle() {
      if (!charCtrl.root) return;
      const b = charCtrl.reachBones || {};

      if (typeof sleepCutscene !== 'undefined') sleepCutscene.sitWeight = 0;
      if (typeof pcCutscene !== 'undefined') pcCutscene.sitWeight = 0;
      if (typeof kitchenCutscene !== 'undefined') kitchenCutscene.sitWeight = 0;

      charCtrl.root.rotation.order = 'YXZ';
      charCtrl.root.rotation.set(0, charCtrl.yaw, 0);
      charCtrl.root.position.set(charCtrl.pos.x, charCtrl.pos.y || 0, charCtrl.pos.z);
      if (charCtrl.modelRef) charCtrl.modelRef.position.y = charCtrl.baseGroundY;

      if (!isMixamoRealRig()) {
        [
          b.hips, b.spine, b.spine1, b.head,
          b.lUpLeg, b.lLeg, b.lFoot,
          b.rUpLeg, b.rLeg, b.rFoot,
          b.lArm, b.lForearm, b.lHand,
          b.arm, b.forearm, b.hand
        ].forEach((bone) => { if (bone) bone.rotation.set(0, 0, 0); });
      }

      if (charCtrl.mixer) {
        Object.keys(charCtrl.actions || {}).forEach((k) => {
          const act = charCtrl.actions[k];
          if (act && act !== charCtrl.actions.Idle) act.stop();
        });
        if (charCtrl.actions && charCtrl.actions.Idle) {
          charCtrl.actions.Idle.reset().setEffectiveWeight(1).play();
        }
        charCtrl.activeAction = (charCtrl.actions && charCtrl.actions.Idle) ? charCtrl.actions.Idle : null;
        charCtrl.activeName = 'Idle';
        charCtrl.mixer.update(0);
      }
    }

    function applyProceduralSitPose(w, timeNow) {
      if (w <= 0.001 || !charCtrl.root) return;
      const typL = Math.sin(timeNow * 7.5) * 0.05;
      const typR = Math.cos(timeNow * 6.2) * 0.05;
      applyCleanUprightSitRig(w, {
        dropY: SIT_DROP_PC,
        seatTopY: SIT_SEAT_TOP_PC,
        spineLean: 0.04,
        headPitch: 0.02,
        lArmX: -0.62,
        lForeX: -0.84 + typL,
        rArmX: -0.62,
        rForeX: -0.84 + typR
      });
    }

    function startPcCutscene() {
      if (!charCtrl.root) {
        G.openPcModal('work', 'KosOS 11 Pro', true);
        return;
      }
      if (pcCutscene.active) return;
      resetJoystick();
      charCtrl.keys = {};
      charCtrl.reach.active = false;
      pcCutscene.active = true;
      pcCutscene.phase = 'approach';
      pcCutscene.t = 0;
      pcCutscene.sitWeight = 0;
      pcCutscene.swivelPlayed = false;
      pcCutscene.chimePlayed = false;
      pcCutscene.startPos.copy(charCtrl.pos);
      pcCutscene.startYaw = charCtrl.yaw;

      pcCutscene.savedOrbit.target.copy(G.orbit.desiredTarget);
      pcCutscene.savedOrbit.radius = G.orbit.desiredSpherical.radius;
      pcCutscene.savedOrbit.theta = G.orbit.desiredSpherical.theta;
      pcCutscene.savedOrbit.phi = G.orbit.desiredSpherical.phi;
      pcCutscene.camPos.copy(G.camera.position);
      pcCutscene.camLook.copy(G.orbit.target);

      document.body.classList.add('in-cutscene');
      G.showToast('Duduk di depan PC...');
    }

    function endPcCutsceneAndStandUp() {
      if (!pcCutscene.active) return;
      pcCutscene.phase = 'zoom_out';
      pcCutscene.t = 0;
      G.playTone(320, 0.12, 'sine', 0.04);
    }

    function updatePcCutscene(dt) {
      if (!pcCutscene.active || !charCtrl.root) return;
      const cs = pcCutscene;
      cs.t += dt;
      const ease = (u) => {
        const c = THREE.MathUtils.clamp(u, 0, 1);
        return c * c * (3 - 2 * c);
      };

      G.chair.updateMatrixWorld(true);
      _gripL.set(-0.16, 0.84, -0.22);
      _gripR.set(0.16, 0.84, -0.22);
      G.chair.localToWorld(_gripL);
      G.chair.localToWorld(_gripR);

      const standX = 1.44, standZ = -0.44;
      const sitX = 1.79, sitZ = -0.89;
      const faceChairYaw = Math.atan2(1.73 - standX, -0.89 - standZ);
      const faceDeskYaw = Math.PI / 2;
      const dampCam = 1 - Math.exp(-5.5 * dt);

      if (cs.phase === 'approach') {
        const p = ease(cs.t / 0.52);
        charCtrl.pos.x = THREE.MathUtils.lerp(cs.startPos.x, standX, p);
        charCtrl.pos.z = THREE.MathUtils.lerp(cs.startPos.z, standZ, p);
        charCtrl.root.position.set(charCtrl.pos.x, 0, charCtrl.pos.z);

        const dYaw = Math.atan2(Math.sin(faceChairYaw - charCtrl.yaw), Math.cos(faceChairYaw - charCtrl.yaw));
        charCtrl.yaw += dYaw * Math.min(1, dt * 10);
        charCtrl.root.rotation.y = charCtrl.yaw;

        if ((charCtrl.actions.Walk || charCtrl.actions.Run) && p < 0.85) switchCharacterAnim(charCtrl.actions.Walk ? 'Walk' : 'Run');
        else if (charCtrl.actions.Idle) switchCharacterAnim('Idle');

        cs.camPos.lerp(_cutCamA, dampCam);
        cs.camLook.lerp(_cutLookA, dampCam);

        // Gently slide chair back slightly for legroom (no rotation!)
        G.chair.position.z = THREE.MathUtils.lerp(cs.chairRestZ, 0.72, p);
        if (cs.t >= 0.52) {
          cs.phase = 'sit';
          cs.t = 0;
          cs.startPos.copy(charCtrl.pos);
          cs.startYaw = charCtrl.yaw;
          playChairSwivelSfx();
        }
        return;
      } else if (cs.phase === 'sit') {
        if (charCtrl.actions.Sit) switchCharacterAnim('Sit');
        else if (charCtrl.actions.Idle) switchCharacterAnim('Idle');
        const moveP = ease(Math.min(1, cs.t / 0.58));
        charCtrl.pos.x = THREE.MathUtils.lerp(cs.startPos.x, sitX, moveP);
        charCtrl.pos.z = THREE.MathUtils.lerp(cs.startPos.z, sitZ, moveP);
        charCtrl.root.position.set(charCtrl.pos.x, 0, charCtrl.pos.z);

        const dYaw = Math.atan2(Math.sin(faceDeskYaw - charCtrl.yaw), Math.cos(faceDeskYaw - charCtrl.yaw));
        charCtrl.yaw += dYaw * Math.min(1, dt * 9);
        charCtrl.root.rotation.y = charCtrl.yaw;

        cs.sitWeight = ease((cs.t - 0.18) / 0.72);
        if (cs.t > 0.55) {
          const tuckP = ease((cs.t - 0.55) / 0.40);
          G.chair.position.z = THREE.MathUtils.lerp(0.72, cs.chairSitZ, tuckP);
        }

        cs.camPos.lerp(new THREE.Vector3(0.62, 1.46, 0.25), dampCam * 0.8);
        cs.camLook.lerp(new THREE.Vector3(2.15, 1.18, -0.88), dampCam * 0.8);

        if (charCtrl.mixer) charCtrl.mixer.update(dt);
        applyProceduralSitPose(cs.sitWeight, G.clock.elapsedTime);

        if (cs.t >= 0.95) {
          cs.phase = 'zoom_in';
          cs.t = 0;
          cs.startPos.copy(cs.camPos);
        }
        return;
      } else if (cs.phase === 'zoom_in') {
        if (charCtrl.actions.Sit) switchCharacterAnim('Sit');
        else if (charCtrl.actions.Idle) switchCharacterAnim('Idle');
        if (!cs.chimePlayed) {
          cs.chimePlayed = true;
          playWin98Chime();
        }
        const p = ease(cs.t / 0.82);
        cs.camPos.lerpVectors(cs.startPos, _cutCamZoom, p);
        cs.camLook.lerp(_cutLookZoom, Math.min(1, dt * 8));

        if (charCtrl.mixer) charCtrl.mixer.update(dt);
        applyProceduralSitPose(1.0, G.clock.elapsedTime);

        if (cs.t >= 0.82) {
          cs.phase = 'at_pc';
          cs.t = 0;
          G.openPcModal('work', 'KosOS 11 Pro', true);
        }
        return;
      } else if (cs.phase === 'at_pc') {
        cs.camPos.copy(_cutCamZoom);
        cs.camLook.copy(_cutLookZoom);
        if (charCtrl.mixer) charCtrl.mixer.update(dt);
        applyProceduralSitPose(1.0, G.clock.elapsedTime);
        return;
      } else if (cs.phase === 'zoom_out') {
        const p = ease(cs.t / 0.55);
        cs.camPos.lerpVectors(_cutCamZoom, _cutCamA, p);
        cs.camLook.lerp(_cutLookA, Math.min(1, dt * 8));
        if (charCtrl.mixer) charCtrl.mixer.update(dt);
        applyProceduralSitPose(1.0, G.clock.elapsedTime);
        if (cs.t >= 0.55) {
          cs.phase = 'standup';
          cs.t = 0;
          playChairSwivelSfx();
        }
        return;
      } else if (cs.phase === 'standup') {
        const p = ease(cs.t / 0.75);
        cs.sitWeight = 1.0 - ease(cs.t / 0.48);
        const stepP = ease((cs.t - 0.22) / 0.53);
        charCtrl.pos.x = THREE.MathUtils.lerp(sitX, standX, stepP);
        charCtrl.pos.z = THREE.MathUtils.lerp(sitZ, standZ, stepP);
        charCtrl.root.position.set(charCtrl.pos.x, 0, charCtrl.pos.z);

        G.chair.position.z = THREE.MathUtils.lerp(cs.chairSitZ, cs.chairRestZ, p);
        G.chair.rotation.y = THREE.MathUtils.lerp(cs.chairDeskRot, cs.chairRestRot, p);

        if (charCtrl.mixer) charCtrl.mixer.update(dt);
        applyProceduralSitPose(cs.sitWeight, G.clock.elapsedTime);

        if (cs.t >= 0.75) {
          cs.active = false;
          cs.phase = 'idle';
          resetCharacterToStandingIdle();
          G.orbit.desiredTarget.set(charCtrl.pos.x, 1.12, charCtrl.pos.z);
          G.orbit.desiredSpherical.radius = cs.savedOrbit.radius;
          G.orbit.desiredSpherical.theta = cs.savedOrbit.theta;
          G.orbit.desiredSpherical.phi = cs.savedOrbit.phi;
          document.body.classList.remove('in-cutscene');
        }
        return;
      }

      if (charCtrl.mixer) charCtrl.mixer.update(dt);
    }

    function isCharacterInKitchen() {
      return charCtrl.root && charCtrl.pos.z >= (G.KITCHEN_Z_START - 0.16);
    }

    function applyDiningSitPose(w, actionAmt, mode, tableTargetPos) {
      if (w <= 0.001 || !charCtrl.root) return;
      const a = THREE.MathUtils.clamp(actionAmt || 0, 0, 1);
      const liftR = (mode === 'coffee' ? -0.45 : -0.42) * a;
      const bendR = (mode === 'coffee' ? -0.68 : -0.62) * a;
      const headPitch = (mode === 'coffee' ? -0.12 : 0.10) * a;
      applyCleanUprightSitRig(w, {
        dropY: SIT_DROP_DINING,
        seatTopY: SIT_SEAT_TOP_DINING,
        spineLean: 0.05,
        headPitch: headPitch,
        lArmX: -0.52,
        lForeX: -0.78,
        rArmX: -0.58 + liftR,
        rForeX: -0.82 + bendR
      });
    }
}
