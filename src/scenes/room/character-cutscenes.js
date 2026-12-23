// ============================================================================
// Module: src/scenes/room/character-cutscenes.js
// Part of Anak Kos Survival Simulator — Modular Domain Architecture
// ============================================================================

import THREE from '../../engine/three-globals.js';
import { MODEL_PATHS } from '../../config/game-config.js';
import { makeCanvas } from '../../engine/pbr-textures.js';

export function initCharacterAndCutscenes(G) {
  // Register hoisted shared functions on G
  G._decodeGzippedGLB = _decodeGzippedGLB;
  G.resolveRoomCollision = resolveRoomCollision;
  G.loadEmbeddedCharacter = loadEmbeddedCharacter;
  G.openCharSelectModal = openCharSelectModal;
  G.resetJoystick = resetJoystick;
  G.isMixamoRealRig = isMixamoRealRig;
  G.applyCleanUprightSitRig = applyCleanUprightSitRig;
  G.applyRightArmActionPose = applyRightArmActionPose;
  G.triggerRightArmAction = triggerRightArmAction;
  G.resetCharacterToStandingIdle = resetCharacterToStandingIdle;
  G.applyProceduralSitPose = applyProceduralSitPose;
  G.startPcCutscene = startPcCutscene;
  G.endPcCutsceneAndStandUp = endPcCutsceneAndStandUp;
  G.isCharacterInKitchen = isCharacterInKitchen;
  G.applyDiningSitPose = applyDiningSitPose;
  G.startKitchenCutscene = startKitchenCutscene;
  G.setEyelidClose = setEyelidClose;
  G.applyBedEdgeSitPose = applyBedEdgeSitPose;
  G.startSleepCutscene = startSleepCutscene;
  G.startMorningWakeBlink = startMorningWakeBlink;
  G.triggerArmReach = triggerArmReach;
  G.updateCharacter = updateCharacter;
  G.computeSpringArmDistance = computeSpringArmDistance;

    async function _decodeGzippedGLB(b64OrUrl) {
      if (window.KosAssets && typeof window.KosAssets.loadGLBBuffer === 'function') {
        return await window.KosAssets.loadGLBBuffer(b64OrUrl);
      }
      const binStr = atob(b64OrUrl);
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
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

    function installLoadedGLB(gltf, label) {
      if (charCtrl.root) {
        G.scene.remove(charCtrl.root);
        charCtrl.root = null;
      }
      if (charCtrl.mixer) {
        charCtrl.mixer.stopAllAction();
        charCtrl.mixer = null;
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
      const box = new THREE.Box3();
      model.traverse((node) => {
        if (node.isMesh && node.geometry) {
          if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
          box.union(node.geometry.boundingBox);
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
              const _tmp = new THREE.Vector3();
              for (let i = 0; i < posAttr.count; i += step) {
                _v.fromBufferAttribute(posAttr, i);
                if (siAttr && swAttr && bones && invs) {
                  _si.fromBufferAttribute(siAttr, i);
                  _sw.fromBufferAttribute(swAttr, i);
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
      bang_udin: "./game-assets/images/img_69b0c7959d3673.webp",
      sawit_man: "./game-assets/images/img_b96f24d3a7dc76.webp",
      legenda_owi: "./game-assets/images/img_0ff75904052d81.webp"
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

    function _syncCharHudVisuals(charId) {
      const isSawit = charId === 'sawit_man';
      const isOwi = charId === 'legenda_owi';
      const label = isOwi ? 'LegendaOwi' : (isSawit ? 'Sawit Man' : 'Bang Udin');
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
        return;
      }
      if (window.V189_LOADED_CHAR === cid && charCtrl.root) {
        if (!silent) G.showToast(_cLabel + (cid === 'bang_udin' ? ' siap bermain!' : ' siap beraksi!'));
        return;
      }
      if (!silent) G.showToast('Memuat ' + _cLabel + '...');
      const b64Src = (cid === 'legenda_owi') ? EMBEDDED_LEGENDA_OWI_GLB_B64 : ((cid === 'sawit_man') ? EMBEDDED_SAWIT_MAN_GLB_B64 : EMBEDDED_CHAR_GLB_B64);
      const readyMsg = silent ? '' : (_cLabel + (cid === 'bang_udin' ? ' siap bermain!' : ' siap beraksi!'));
      const parseBuf = (buffer) => {
        const loader = new THREE.GLTFLoader();
        loader.parse(buffer, '', (gltf) => {
          charCtrl.isJumping = false;
          installLoadedGLB(gltf, readyMsg);
          window.V189_LOADED_CHAR = cid;
          G.setCameraPreset('follow', true);
        }, (err) => {
          console.error('GLB parse error:', err);
          G.showToast('Gagal memuat karakter GLB');
        });
      };
      _decodeGzippedGLB(b64Src)
        .then(parseBuf)
        .catch((e) => {
          console.error('Gagal decode gzip karakter GLB:', e);
          G.showToast('Gagal mendekode karakter GLB');
        });
    }

    function loadEmbeddedCharacter() {
      loadCharacterById(window.V189_SELECTED_CHAR || 'bang_udin', true);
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

    const _camForward = new THREE.Vector3();
    const _camRight = new THREE.Vector3();
    const _moveDir = new THREE.Vector3();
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

    const _sitTmpA = new THREE.Vector3();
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
      try {
        const ctx = G.getAudioCtx();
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
    const SIT_DROP_BED = -0.1395;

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
      const breathe = Math.sin((typeof clock !== 'undefined' ? clock.elapsedTime : 0) * 2.1) * 0.018;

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
        applyProceduralSitPose(cs.sitWeight, clock.elapsedTime);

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
        applyProceduralSitPose(1.0, clock.elapsedTime);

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
        applyProceduralSitPose(1.0, clock.elapsedTime);
        return;
      } else if (cs.phase === 'zoom_out') {
        const p = ease(cs.t / 0.55);
        cs.camPos.lerpVectors(_cutCamZoom, _cutCamA, p);
        cs.camLook.lerp(_cutLookA, Math.min(1, dt * 8));
        if (charCtrl.mixer) charCtrl.mixer.update(dt);
        applyProceduralSitPose(1.0, clock.elapsedTime);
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
        applyProceduralSitPose(cs.sitWeight, clock.elapsedTime);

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

    function startKitchenCutscene(mode = 'coffee', consumeStock = false, mealObj = null) {
      if (!charCtrl.root) return;
      if (pcCutscene.active || sleepCutscene.active || kitchenCutscene.active) return;
      if (mode !== 'padang' && !isCharacterInKitchen()) {
        G.showToast(mode === 'coffee'
          ? 'Masuk ke dapur dulu untuk seduh & minum Kopi!'
          : 'Masuk ke dapur dulu untuk masak & makan Mi!');
        G.playTone(230, 0.09, 'triangle', 0.05);
        return;
      }
      if (mode === 'mie' && !G.state.stoveOn) {
        G.showToast('Nyalain kompor dulu sebelum masak mi (E).');
        G.playTone(230, 0.09, 'triangle', 0.05);
        return;
      }

      resetJoystick();
      charCtrl.keys = {};
      charCtrl.reach.active = false;

      const kc = kitchenCutscene;
      kc.active = true;
      kc.mode = mode;
      kc.consumeStock = consumeStock;
      kc.phase = mode === 'padang' ? 'consume' : 'approach_station';
      kc.t = 0;
      kc.sitWeight = mode === 'padang' ? 1.0 : 0;
      kc.rewarded = false;
      kc.sipSfx1 = false;
      kc.sipSfx2 = false;
      kc.sipSfx3 = false;
      kc.chairSfx = false;
      kc.activeMeal = mealObj || null;
      kc.startPos.copy(charCtrl.pos);
      kc.startYaw = charCtrl.yaw;

      kc.savedOrbit.target.copy(G.orbit.desiredTarget);
      kc.savedOrbit.radius = G.orbit.desiredSpherical.radius;
      kc.savedOrbit.theta = G.orbit.desiredSpherical.theta;
      kc.savedOrbit.phi = G.orbit.desiredSpherical.phi;
      kc.camPos.copy(G.camera.position);
      kc.camLook.copy(G.orbit.target);

      G.heldCoffeeProp.visible = false;
      G.heldMieProp.visible = false;
      G.heldChopsticksProp.visible = false;
      G.chopstickNoodles.visible = false;
      G.heldSpoonProp.visible = false;
      G.spoonBite.visible = false;

      if (mode === 'padang') {
        // Instant seated eating at right dining chair directly facing the Nasi Padang plate!
        const sitPosRight = new THREE.Vector3(0.56, 0, 4.58);
        charCtrl.pos.copy(sitPosRight);
        charCtrl.root.position.set(sitPosRight.x, 0, sitPosRight.z);
        charCtrl.yaw = -Math.PI / 2;
        charCtrl.root.rotation.y = charCtrl.yaw;
        G.diningChairRight.position.x = 0.66;
        if (charCtrl.actions.Idle) switchCharacterAnim('Idle');

        // Align the served 3D Nasi Padang plate cleanly on the right placemat in front of player
        if (mealObj && mealObj.mesh) {
          if (typeof G.removeInteractiveHitbox === 'function' && mealObj.hit) {
            G.removeInteractiveHitbox(mealObj.hit);
          }
          mealObj.mesh.position.set(0.26, G.MEAL_SURFACE_Y, -0.34);
          mealObj.mesh.rotation.y = 0.04;
        }
        G.heldSpoonProp.visible = true;
        G.spoonBite.visible = false;
        playChairSwivelSfx();
      }

      document.body.classList.add('in-cutscene');
      G.showToast(
        mode === 'padang'
          ? 'Duduk menyantap Nasi Padang Rendang hangat...'
          : (mode === 'coffee' ? 'Menuju Coffee Bar untuk menyeduh kopi...' : 'Menuju kompor untuk memasak Mi...')
      );
    }

    function updateKitchenCutscene(dt) {
      if (!kitchenCutscene.active || !charCtrl.root) return;
      const kc = kitchenCutscene;
      kc.t += dt;
      const ease = (u) => {
        const c = THREE.MathUtils.clamp(u, 0, 1);
        return c * c * (3 - 2 * c);
      };
      const isCoffee = kc.mode === 'coffee';
      const isPadang = kc.mode === 'padang';
      const chairObj = isCoffee ? G.diningChairLeft : G.diningChairRight;
      const chairRestX = isCoffee ? -0.56 : 0.56;
      const chairPullX = isCoffee ? -0.92 : 0.92;
      const chairSitX  = isCoffee ? -0.66 : 0.66;

      // Key world positions
      const stationPos = isCoffee ? new THREE.Vector3(-1.76, 0, 4.18) : new THREE.Vector3(1.72, 0, 4.10);
      const stationYaw = isCoffee ? -Math.PI / 2 : Math.PI / 2;
      const dripTrayCupPos = new THREE.Vector3(-2.20, 0.958, 4.05);
      const espButtonPos = new THREE.Vector3(-2.18, 1.24, 4.12);
      const stovePotPos = new THREE.Vector3(2.38, 1.04, 3.92);
      const stoveBtnPos = new THREE.Vector3(2.17, 0.92, 4.10);

      const standChairPos = isCoffee ? new THREE.Vector3(-1.14, 0, 4.58) : new THREE.Vector3(0.98, 0, 4.58);
      const sitPos = isCoffee ? new THREE.Vector3(-0.72, 0, 4.58) : new THREE.Vector3(0.56, 0, 4.58);
      const tableYaw = isCoffee ? Math.PI / 2 : -Math.PI / 2;
      // Clean placement directly on the empty active placemat (seat 0 or seat 2)
      const tablePropPos = isCoffee ? new THREE.Vector3(-0.34, 0.766, 4.58) : new THREE.Vector3(0.18, 0.766, 4.58);

      const dampCam = 1 - Math.exp(-5.2 * dt);
      const b = charCtrl.reachBones;

      // Rest-Pose-Anchored Procedural 5-Finger Grasp Solver (GLB animations have 0 finger tracks, so we ALWAYS
      // reset from bone.userData.restQuat before applying a single deterministic curl -> ZERO accumulation/twisting!)
      // Pure palm-plane hinge axes verified directly from GLB rest matrices:
      //   Right Finger1..4: normalize(+0.707, 0, -0.707) | Left Finger1..4: normalize(+0.707, 0, +0.707) | Thumbs: +X
      const _fAxisCurlR = new THREE.Vector3(0.70710678, 0, -0.70710678);
      const _fAxisCurlL = new THREE.Vector3(0.70710678, 0,  0.70710678);
      const _fAxisThumb = new THREE.Vector3(1, 0, 0);
      const _fDeltaQ = new THREE.Quaternion();
      const HAND_GRIP_PRESETS = {
        mug: {
          // Clean cylindrical wrap arc matching 0.039m mug radius (parallel Z planes, zero crossing)
          index:  [0.40, 0.56, 0.44],
          middle: [0.44, 0.60, 0.46],
          ring:   [0.46, 0.58, 0.44],
          pinky:  [0.42, 0.52, 0.40],
          thumb:  [0.34, 0.28, 0.18]
        },
        bowl: {
          // Gentle cupped-palm cradle hugging outer ceramic curve of 0.082m bowl
          index:  [0.24, 0.34, 0.24],
          middle: [0.28, 0.38, 0.26],
          ring:   [0.30, 0.38, 0.26],
          pinky:  [0.28, 0.34, 0.22],
          thumb:  [0.18, 0.16, 0.10]
        },
        chopsticks: {
          // Precision tripod pinch (thumb + index + middle) with ring & pinky neatly tucked
          index:  [0.34, 0.44, 0.28],
          middle: [0.42, 0.50, 0.32],
          ring:   [0.62, 0.72, 0.48],
          pinky:  [0.66, 0.72, 0.48],
          thumb:  [0.40, 0.30, 0.18]
        }
      };

      const resetHandGrips = (sideFilter) => {
        if (!charCtrl.fingerBones) return;
        const sides = sideFilter ? [sideFilter] : ['right', 'left'];
        sides.forEach((side) => {
          const fb = charCtrl.fingerBones[side];
          if (!fb) return;
          ['thumb', 'index', 'middle', 'ring', 'pinky'].forEach((fname) => {
            const chain = fb[fname];
            for (let i = 0; i < 3; i++) {
              if (chain[i] && chain[i].userData.restQuat) {
                chain[i].quaternion.copy(chain[i].userData.restQuat);
              }
            }
          });
        });
      };

      const poseHandGrip = (side, presetName, weight = 1.0) => {
        if (!charCtrl.fingerBones || !charCtrl.fingerBones[side]) return;
        const preset = HAND_GRIP_PRESETS[presetName];
        if (!preset) return;
        const fb = charCtrl.fingerBones[side];
        const curlAxis = side === 'right' ? _fAxisCurlR : _fAxisCurlL;
        ['index', 'middle', 'ring', 'pinky'].forEach((fname) => {
          const chain = fb[fname];
          const angs = preset[fname];
          for (let i = 0; i < 3; i++) {
            if (chain[i] && chain[i].userData.restQuat) {
              chain[i].quaternion.copy(chain[i].userData.restQuat);
              if (weight > 0.001) {
                _fDeltaQ.setFromAxisAngle(curlAxis, angs[i] * weight);
                chain[i].quaternion.multiply(_fDeltaQ);
              }
            }
          }
        });
        const tChain = fb.thumb;
        for (let i = 0; i < 3; i++) {
          if (tChain[i] && tChain[i].userData.restQuat) {
            tChain[i].quaternion.copy(tChain[i].userData.restQuat);
            if (weight > 0.001) {
              _fDeltaQ.setFromAxisAngle(_fAxisThumb, preset.thumb[i] * weight);
              tChain[i].quaternion.multiply(_fDeltaQ);
            }
          }
        }
      };

      // Always reset all 30 fingers to clean GLB rest pose at start of each cutscene tick (prevents stuck/twisted fingers!)
      resetHandGrips();

      // Rigid Palm-Socket Coffee Mug Attachment (curled 5-finger cylindrical wrap + live hand-coupled basis -> ZERO clipping/drift!)
      const _gripHandQuat = new THREE.Quaternion();
      const _gripPalmPos = new THREE.Vector3();
      const _gripHandUp = new THREE.Vector3();
      const _gripPalmNormal = new THREE.Vector3();
      const _gripMugY = new THREE.Vector3();
      const _gripMugX = new THREE.Vector3();
      const _gripMugZ = new THREE.Vector3();
      const _gripMat4 = new THREE.Matrix4();
      const _gripTiltQ = new THREE.Quaternion();

      const attachCoffeeToRightHand = (sipAmt = 0) => {
        if (!b.hand) return;
        poseHandGrip('right', 'mug', 1.0);
        charCtrl.root.updateMatrixWorld(true);

        // Compute mathematically inscribed palm-cavity center in RightHand local space (0.044, 0.048, -0.002)
        _gripPalmPos.set(0.044, 0.048, -0.002).applyMatrix4(b.hand.matrixWorld);
        b.hand.getWorldQuaternion(_gripHandQuat);

        // Coupled upright axis: 78% gravity-up + 22% hand thumb-up (-Z) so mug stays level yet rigidly coupled to wrist!
        _gripHandUp.set(0, 0, -1).applyQuaternion(_gripHandQuat).normalize();
        _gripMugY.set(0, 1, 0).multiplyScalar(0.78).addScaledVector(_gripHandUp, 0.22).normalize();

        // Smooth sip tilt toward character's face around character-right axis
        if (sipAmt > 0.001) {
          const charRightAxis = new THREE.Vector3(-Math.cos(charCtrl.yaw), 0, Math.sin(charCtrl.yaw)).normalize();
          _gripTiltQ.setFromAxisAngle(charRightAxis, -0.46 * sipAmt);
          _gripMugY.applyQuaternion(_gripTiltQ).normalize();
        }

        // Align mug local +X with hand palm-inward normal so the brass handle (-X) always sits neatly along the curled knuckles/thumb
        _gripPalmNormal.set(1, 0, 0).applyQuaternion(_gripHandQuat).normalize();
        _gripMugX.copy(_gripPalmNormal).addScaledVector(_gripMugY, -_gripPalmNormal.dot(_gripMugY));
        if (_gripMugX.lengthSq() < 0.001) _gripMugX.set(1, 0, 0);
        _gripMugX.normalize();
        _gripMugZ.crossVectors(_gripMugX, _gripMugY).normalize();
        _gripMugX.crossVectors(_gripMugY, _gripMugZ).normalize();

        _gripMat4.makeBasis(_gripMugX, _gripMugY, _gripMugZ);
        G.heldCoffeeProp.quaternion.setFromRotationMatrix(_gripMat4);

        // Lock mug body center (0, 0.056, 0) rigidly onto the curled palm cavity!
        const mugCenterWorldOff = new THREE.Vector3(0, 0.056, 0).applyQuaternion(G.heldCoffeeProp.quaternion);
        G.heldCoffeeProp.position.copy(_gripPalmPos).sub(mugCenterWorldOff);
      };

      // Rigid Two-Handed Cupped-Palm Cradle for Steaming Mie Bowl (both hands curl around outer ceramic wall!)
      const attachMieBowlBetweenHands = () => {
        if (!b.hand || !b.lHand) return;
        poseHandGrip('left', 'bowl', 1.0);
        poseHandGrip('right', 'bowl', 1.0);
        charCtrl.root.updateMatrixWorld(true);

        const lPalm = new THREE.Vector3(-0.036, 0.064, 0.0).applyMatrix4(b.lHand.matrixWorld);
        const rPalm = new THREE.Vector3( 0.036, 0.064, 0.0).applyMatrix4(b.hand.matrixWorld);
        G.heldMieProp.position.lerpVectors(lPalm, rPalm, 0.5);
        G.heldMieProp.position.y -= 0.032;
        G.heldMieProp.rotation.set(0, charCtrl.yaw, 0);
      };

      // Precision Tripod-Pinch Attachment for Chopsticks (thumb + index + middle curled around sticks)
      const attachChopsticksToRightHand = (aimTargetWorld) => {
        if (!b.hand) return;
        poseHandGrip('right', 'chopsticks', 1.0);
        charCtrl.root.updateMatrixWorld(true);
        const pinchPt = new THREE.Vector3();
        if (b.rThumb1 && b.rIndex1) {
          const pTh = new THREE.Vector3(), pIdx = new THREE.Vector3();
          b.rThumb1.getWorldPosition(pTh);
          b.rIndex1.getWorldPosition(pIdx);
          pinchPt.lerpVectors(pTh, pIdx, 0.50);
        } else {
          pinchPt.set(0.032, 0.072, -0.012).applyMatrix4(b.hand.matrixWorld);
        }
        G.heldChopsticksProp.position.copy(pinchPt);
        if (aimTargetWorld) {
          G.heldChopsticksProp.lookAt(aimTargetWorld);
        }
      };

      const attachSpoonToRightHand = (aimTargetWorld) => {
        if (!b.hand) return;
        poseHandGrip('right', 'chopsticks', 1.0);
        charCtrl.root.updateMatrixWorld(true);
        const pinchPt = new THREE.Vector3();
        if (b.rThumb1 && b.rIndex1) {
          const pTh = new THREE.Vector3(), pIdx = new THREE.Vector3();
          b.rThumb1.getWorldPosition(pTh);
          b.rIndex1.getWorldPosition(pIdx);
          pinchPt.lerpVectors(pTh, pIdx, 0.50);
        } else {
          pinchPt.set(0.032, 0.072, -0.012).applyMatrix4(b.hand.matrixWorld);
        }
        G.heldSpoonProp.position.copy(pinchPt);
        if (aimTargetWorld) {
          G.heldSpoonProp.lookAt(aimTargetWorld);
        }
      };

      if (kc.phase === 'approach_station') {
        const dur = 0.65;
        const p = ease(kc.t / dur);
        charCtrl.pos.x = THREE.MathUtils.lerp(kc.startPos.x, stationPos.x, p);
        charCtrl.pos.z = THREE.MathUtils.lerp(kc.startPos.z, stationPos.z, p);
        charCtrl.root.position.set(charCtrl.pos.x, 0, charCtrl.pos.z);

        const moveYaw = Math.hypot(stationPos.x - kc.startPos.x, stationPos.z - kc.startPos.z) > 0.12 && p < 0.78
          ? Math.atan2(stationPos.x - kc.startPos.x, stationPos.z - kc.startPos.z)
          : stationYaw;
        const dYaw = Math.atan2(Math.sin(moveYaw - charCtrl.yaw), Math.cos(moveYaw - charCtrl.yaw));
        charCtrl.yaw += dYaw * Math.min(1, dt * 10);
        charCtrl.root.rotation.y = charCtrl.yaw;

        if (charCtrl.actions.Walk && p < 0.85) switchCharacterAnim('Walk');
        else if (charCtrl.actions.Idle) switchCharacterAnim('Idle');

        const camGoal = isCoffee ? new THREE.Vector3(0.12, 1.56, 5.65) : new THREE.Vector3(-0.12, 1.56, 5.65);
        const lookGoal = isCoffee ? new THREE.Vector3(-1.95, 1.28, 4.16) : new THREE.Vector3(1.95, 1.28, 4.08);
        kc.camPos.lerp(camGoal, dampCam);
        kc.camLook.lerp(lookGoal, dampCam);

        if (charCtrl.mixer) charCtrl.mixer.update(dt);
        if (kc.t >= dur) {
          kc.phase = 'prep';
          kc.t = 0;
          kc.sipSfx1 = false;
          if (isCoffee) {
            if (G.espCupLeft) G.espCupLeft.visible = false;
            G.heldCoffeeProp.visible = true;
            G.heldCoffeeProp.position.copy(dripTrayCupPos);
            G.heldCoffeeProp.rotation.set(0, 0, 0);
            G.showToast('Menekan tombol brew mesin espresso...');
          } else {
            G.showToast('Mengaduk Mi hangat di atas kompor induksi...');
          }
        }
        return;
      } else if (kc.phase === 'prep') {
        const dur = 2.65;
        if (charCtrl.actions.Idle) switchCharacterAnim('Idle');
        const dYaw = Math.atan2(Math.sin(stationYaw - charCtrl.yaw), Math.cos(stationYaw - charCtrl.yaw));
        charCtrl.yaw += dYaw * Math.min(1, dt * 10);
        charCtrl.root.rotation.y = charCtrl.yaw;
        if (charCtrl.mixer) charCtrl.mixer.update(dt);

        if (isCoffee) {
          // 3-step barista brew: (1) press brew button, (2) espresso pours into mug on drip tray, (3) grip & lift mug
          if (kc.t < 0.60) {
            const rw = Math.sin((kc.t / 0.60) * Math.PI);
            if (isMixamoRealRig()) {
              applyRightArmActionPose(rw, 'coffee');
            } else if (b.arm && b.forearm && b.hand) {
              aimBoneWorld(b.arm, b.forearm, espButtonPos, rw * 0.72);
              aimBoneWorld(b.forearm, b.hand, espButtonPos, rw * 0.92);
            }
            if (!kc.sipSfx1 && kc.t > 0.30) {
              kc.sipSfx1 = true;
              G.state.coffeeSteamTimer = 3.6;
              G.playTone(840, 0.05, 'square', 0.04);
              G.showToast('Ekstraksi espresso & latte foam...');
            }
            G.heldCoffeeProp.position.copy(dripTrayCupPos);
          } else if (kc.t < 2.05) {
            // Character watches coffee pour cleanly into mug on drip tray
            G.heldCoffeeProp.position.copy(dripTrayCupPos);
            G.heldCoffeeProp.rotation.set(0, 0, 0);
          } else {
            // Reach down to drip tray & smoothly lift the freshly brewed mug
            const pickP = ease((kc.t - 2.05) / 0.60);
            if (isMixamoRealRig()) {
              applyRightArmActionPose(Math.sin(pickP * Math.PI * 0.85), 'pickup');
            } else if (b.arm && b.forearm && b.hand) {
              const liftTarget = new THREE.Vector3().lerpVectors(dripTrayCupPos, new THREE.Vector3(-1.95, 1.06, 4.18), pickP);
              aimBoneWorld(b.arm, b.forearm, liftTarget, 0.72);
              aimBoneWorld(b.forearm, b.hand, liftTarget, 0.92);
            }
            if (pickP > 0.35) attachCoffeeToRightHand(0);
            else G.heldCoffeeProp.position.copy(dripTrayCupPos);
          }
          const camGoal = new THREE.Vector3(-0.28, 1.52, 5.42);
          const lookGoal = new THREE.Vector3(-2.05, 1.28, 4.12);
          kc.camPos.lerp(camGoal, dampCam);
          kc.camLook.lerp(lookGoal, dampCam);
        } else {
          // Stove is already ON: (1) stir noodles in steaming pot with chopsticks, (2) turn off stove & hold bowl
          if (kc.t < 2.05) {
            G.heldChopsticksProp.visible = true;
            G.chopstickNoodles.visible = false;
            const stirAng = kc.t * 6.5;
            if (isMixamoRealRig()) {
              applyRightArmActionPose(0.85 + Math.sin(stirAng) * 0.14, 'stove');
            }
            const stirPt = new THREE.Vector3(
              stovePotPos.x + Math.cos(stirAng) * 0.045,
              stovePotPos.y + 0.08,
              stovePotPos.z + Math.sin(stirAng) * 0.045
            );
            if (b.arm && b.forearm && b.hand) {
              aimBoneWorld(b.arm, b.forearm, stirPt, 0.74);
              aimBoneWorld(b.forearm, b.hand, stirPt, 0.92);
            }
            attachChopsticksToRightHand(new THREE.Vector3(stovePotPos.x + Math.cos(stirAng) * 0.04, stovePotPos.y - 0.02, stovePotPos.z + Math.sin(stirAng) * 0.04));
          } else {
            G.state.stoveOn = false;
            G.heldChopsticksProp.visible = false;
            G.heldMieProp.visible = true;
            const liftP = ease((kc.t - 2.10) / 0.55);
            const carryCenter = new THREE.Vector3().lerpVectors(new THREE.Vector3(2.25, 0.98, 4.10), new THREE.Vector3(1.94, 1.04, 4.10), liftP);
            if (b.lArm && b.lForearm && b.lHand) {
              const lPt = carryCenter.clone().add(new THREE.Vector3(0, 0, -0.09));
              aimBoneWorld(b.lArm, b.lForearm, lPt, 0.65);
              aimBoneWorld(b.lForearm, b.lHand, lPt, 0.86);
            }
            if (b.arm && b.forearm && b.hand) {
              const rPt = carryCenter.clone().add(new THREE.Vector3(0, 0, 0.09));
              aimBoneWorld(b.arm, b.forearm, rPt, 0.65);
              aimBoneWorld(b.forearm, b.hand, rPt, 0.86);
            }
            attachMieBowlBetweenHands();
          }
          const camGoal = new THREE.Vector3(0.28, 1.52, 5.42);
          const lookGoal = new THREE.Vector3(2.05, 1.26, 4.06);
          kc.camPos.lerp(camGoal, dampCam);
          kc.camLook.lerp(lookGoal, dampCam);
        }

        if (kc.t >= dur) {
          kc.t = 0;
          kc.sipSfx1 = false;
          kc.sipSfx2 = false;
          G.playTone(580, 0.09, 'sine', 0.05);
          if (isCoffee) {
            // Stand & drink coffee directly on the spot at the coffee bar!
            kc.phase = 'consume';
            kc.sitWeight = 0;
            G.heldCoffeeProp.visible = true;
            G.showToast('Kopi jadi! Sruput dulu...');
          } else {
            // Instant transition straight into seated dining position once noodles finish cooking!
            kc.phase = 'consume';
            kc.sitWeight = 1.0;
            charCtrl.pos.copy(sitPos);
            charCtrl.root.position.set(sitPos.x, 0, sitPos.z);
            charCtrl.yaw = tableYaw;
            charCtrl.root.rotation.y = tableYaw;
            chairObj.position.x = chairSitX;
            G.heldMieProp.visible = true;
            G.heldMieProp.position.copy(tablePropPos);
            G.heldMieProp.rotation.set(0, 0, 0);
            G.heldChopsticksProp.visible = true;
            G.chopstickNoodles.visible = false;
            kc.camPos.set(-0.88, 1.48, 6.04);
            kc.camLook.set(sitPos.x, 1.18, 4.58);
            if (charCtrl.actions.Idle) switchCharacterAnim('Idle');
            playChairSwivelSfx();
            G.showToast('Mi matang! Langsung sikat...');
          }
        }
        return;
      } else if (kc.phase === 'walk_to_table') {
        const dur = 0.95;
        const p = ease(kc.t / dur);
        charCtrl.pos.x = THREE.MathUtils.lerp(kc.startPos.x, standChairPos.x, p);
        charCtrl.pos.z = THREE.MathUtils.lerp(kc.startPos.z, standChairPos.z, p);
        charCtrl.root.position.set(charCtrl.pos.x, 0, charCtrl.pos.z);

        const moveYaw = Math.atan2(standChairPos.x - kc.startPos.x, standChairPos.z - kc.startPos.z);
        const targetYaw = p < 0.78 ? moveYaw : tableYaw;
        const dYaw = Math.atan2(Math.sin(targetYaw - charCtrl.yaw), Math.cos(targetYaw - charCtrl.yaw));
        charCtrl.yaw += dYaw * Math.min(1, dt * 10);
        charCtrl.root.rotation.y = charCtrl.yaw;

        if (charCtrl.actions.Walk && p < 0.86) switchCharacterAnim('Walk');
        else if (charCtrl.actions.Idle) switchCharacterAnim('Idle');
        if (charCtrl.mixer) charCtrl.mixer.update(dt);

        const fwd = new THREE.Vector3(Math.sin(charCtrl.yaw), 0, Math.cos(charCtrl.yaw));
        const right = new THREE.Vector3(-Math.cos(charCtrl.yaw), 0, Math.sin(charCtrl.yaw));
        if (isCoffee) {
          // Natural upright right-hand coffee mug carry pose
          if (b.arm && b.forearm && b.hand) {
            charCtrl.root.updateMatrixWorld(true);
            b.arm.getWorldPosition(_sitTmpA);
            const elbowPt = _sitTmpA.clone().addScaledVector(fwd, 0.08).addScaledVector(right, 0.06);
            elbowPt.y -= 0.24;
            const holdPt = _sitTmpA.clone().addScaledVector(fwd, 0.34).addScaledVector(right, 0.05);
            holdPt.y -= 0.16;
            aimBoneWorld(b.arm, b.forearm, elbowPt, 0.72);
            aimBoneWorld(b.forearm, b.hand, holdPt, 0.92);
          }
          attachCoffeeToRightHand(0);
        } else {
          // Two-handed steaming Mie bowl carry pose!
          if (b.lArm && b.lForearm && b.lHand && b.arm && b.forearm && b.hand) {
            charCtrl.root.updateMatrixWorld(true);
            const center = new THREE.Vector3(charCtrl.pos.x, 1.04, charCtrl.pos.z).addScaledVector(fwd, 0.32);
            const lPt = center.clone().addScaledVector(right, -0.105);
            const rPt = center.clone().addScaledVector(right, 0.105);
            aimBoneWorld(b.lArm, b.lForearm, lPt, 0.65);
            aimBoneWorld(b.lForearm, b.lHand, lPt, 0.90);
            aimBoneWorld(b.arm, b.forearm, rPt, 0.65);
            aimBoneWorld(b.forearm, b.hand, rPt, 0.90);
          }
          attachMieBowlBetweenHands();
        }

        const camGoal = isCoffee ? new THREE.Vector3(-1.65, 1.62, 6.32) : new THREE.Vector3(1.65, 1.62, 6.32);
        const lookGoal = new THREE.Vector3(-0.08, 1.24, 4.70);
        kc.camPos.lerp(camGoal, dampCam);
        kc.camLook.lerp(lookGoal, dampCam);

        if (kc.t >= dur) {
          kc.phase = 'pull_chair';
          kc.t = 0;
          kc.chairSfx = false;
          // Place cup/bowl cleanly onto the empty placemat!
          const activeProp = isCoffee ? G.heldCoffeeProp : G.heldMieProp;
          activeProp.position.copy(tablePropPos);
          activeProp.rotation.set(0, 0, 0);
          G.showToast('Menarik kursi meja makan...');
        }
        return;
      } else if (kc.phase === 'pull_chair') {
        const dur = 0.75;
        const p = ease(kc.t / dur);
        if (charCtrl.actions.Idle) switchCharacterAnim('Idle');
        const dYaw = Math.atan2(Math.sin(tableYaw - charCtrl.yaw), Math.cos(tableYaw - charCtrl.yaw));
        charCtrl.yaw += dYaw * Math.min(1, dt * 10);
        charCtrl.root.rotation.y = charCtrl.yaw;

        if (!kc.chairSfx && kc.t > 0.12) {
          kc.chairSfx = true;
          playChairSwivelSfx();
        }
        chairObj.position.x = THREE.MathUtils.lerp(chairRestX, chairPullX, p);

        if (charCtrl.mixer) charCtrl.mixer.update(dt);

        const gripWorld = new THREE.Vector3(G.diningGroup.position.x + chairObj.position.x + (isCoffee ? -0.17 : 0.17), 0.78, 4.58);
        const reachW = Math.sin(p * Math.PI * 0.85);
        if (b.lArm && b.lForearm && b.lHand) {
          aimBoneWorld(b.lArm, b.lForearm, gripWorld, reachW * 0.65);
          aimBoneWorld(b.lForearm, b.lHand, gripWorld, reachW * 0.85);
        }
        if (b.arm && b.forearm && b.hand) {
          aimBoneWorld(b.arm, b.forearm, gripWorld, reachW * 0.65);
          aimBoneWorld(b.forearm, b.hand, gripWorld, reachW * 0.85);
        }

        const camGoal = isCoffee ? new THREE.Vector3(-1.58, 1.58, 6.26) : new THREE.Vector3(1.58, 1.58, 6.26);
        const lookGoal = new THREE.Vector3(sitPos.x * 0.5, 1.22, 4.62);
        kc.camPos.lerp(camGoal, dampCam);
        kc.camLook.lerp(lookGoal, dampCam);

        if (kc.t >= dur) {
          kc.phase = 'sit_down';
          kc.t = 0;
          kc.startPos.copy(charCtrl.pos);
        }
        return;
      } else if (kc.phase === 'sit_down') {
        const dur = 0.85;
        const moveP = ease(Math.min(1, kc.t / 0.55));
        if (charCtrl.actions.Idle) switchCharacterAnim('Idle');

        charCtrl.pos.x = THREE.MathUtils.lerp(kc.startPos.x, sitPos.x, moveP);
        charCtrl.pos.z = THREE.MathUtils.lerp(kc.startPos.z, sitPos.z, moveP);
        charCtrl.root.position.set(charCtrl.pos.x, 0, charCtrl.pos.z);

        const dYaw = Math.atan2(Math.sin(tableYaw - charCtrl.yaw), Math.cos(tableYaw - charCtrl.yaw));
        charCtrl.yaw += dYaw * Math.min(1, dt * 10);
        charCtrl.root.rotation.y = charCtrl.yaw;

        kc.sitWeight = ease((kc.t - 0.14) / 0.68);
        if (kc.t > 0.45) {
          const tuckP = ease((kc.t - 0.45) / 0.40);
          chairObj.position.x = THREE.MathUtils.lerp(chairPullX, chairSitX, tuckP);
        }

        if (charCtrl.mixer) charCtrl.mixer.update(dt);
        applyDiningSitPose(kc.sitWeight, 0, kc.mode, tablePropPos);

        const camGoal = isCoffee ? new THREE.Vector3(0.88, 1.52, 6.18) : new THREE.Vector3(-0.98, 1.52, 6.18);
        const lookGoal = new THREE.Vector3(sitPos.x, 1.18, 4.58);
        kc.camPos.lerp(camGoal, dampCam);
        kc.camLook.lerp(lookGoal, dampCam);

        if (kc.t >= dur) {
          kc.phase = 'consume';
          kc.t = 0;
          kc.sipSfx1 = false;
          kc.sipSfx2 = false;
          if (!isCoffee) {
            G.heldChopsticksProp.visible = true;
            G.chopstickNoodles.visible = false;
          }
          G.showToast(isCoffee ? 'Menyeruput kopi hangat di meja makan...' : 'Menyantap Mi hangat dengan sumpit...');
        }
        return;
      } else if (kc.phase === 'consume') {
        const dur = isCoffee ? 3.3 : 3.6;
        if (charCtrl.actions.Idle) switchCharacterAnim('Idle');
        if (charCtrl.mixer) charCtrl.mixer.update(dt);

        if (isCoffee) {
          // Standing coffee sip right on the spot (2 smooth sip cycles while upright)
          if (charCtrl.modelRef) charCtrl.modelRef.position.y = charCtrl.baseGroundY;
          let sipAmt = 0;
          if (kc.t >= 0.25 && kc.t <= 1.50) {
            sipAmt = Math.sin(((kc.t - 0.25) / 1.25) * Math.PI);
            if (!kc.sipSfx1 && kc.t > 0.85) {
              kc.sipSfx1 = true;
              G.playTone(540, 0.12, 'sine', 0.05);
            }
          } else if (kc.t >= 1.85 && kc.t <= 3.10) {
            sipAmt = Math.sin(((kc.t - 1.85) / 1.25) * Math.PI);
            if (!kc.sipSfx2 && kc.t > 2.45) {
              kc.sipSfx2 = true;
              G.playTone(620, 0.14, 'sine', 0.05);
            }
          }
          const fwd = new THREE.Vector3(Math.sin(charCtrl.yaw), 0, Math.cos(charCtrl.yaw));
          const right = new THREE.Vector3(-Math.cos(charCtrl.yaw), 0, Math.sin(charCtrl.yaw));
          if (b.arm && b.forearm && b.hand) {
            charCtrl.root.updateMatrixWorld(true);
            b.arm.getWorldPosition(_sitTmpA);
            const holdPt = _sitTmpA.clone().addScaledVector(fwd, 0.30).addScaledVector(right, 0.04);
            holdPt.y -= 0.18;
            const mouthPt = new THREE.Vector3();
            if (b.head) {
              b.head.getWorldPosition(mouthPt);
              mouthPt.addScaledVector(fwd, 0.165);
              mouthPt.addScaledVector(right, 0.036);
              mouthPt.y -= 0.068;
            } else {
              mouthPt.copy(_sitTmpA).addScaledVector(fwd, 0.20).addScaledVector(right, 0.03);
              mouthPt.y += 0.11;
            }
            const handTarget = new THREE.Vector3().lerpVectors(holdPt, mouthPt, sipAmt);
            const elbowPt = _sitTmpA.clone().addScaledVector(fwd, 0.10 + sipAmt * 0.06).addScaledVector(right, 0.07);
            elbowPt.y -= (0.24 - sipAmt * 0.10);
            aimBoneWorld(b.arm, b.forearm, elbowPt, 0.72);
            aimBoneWorld(b.forearm, b.hand, handTarget, 0.94);
          }
          if (b.head) b.head.rotation.set(-0.14 * sipAmt, 0, 0);
          attachCoffeeToRightHand(sipAmt);
        } else if (isPadang) {
          // NASI PADANG EATING: Served 3D stoneware plate stays on the right placemat!
          // Right hand scoops rice & rendang with stainless spoon up to mouth (3 hearty bites).
          const biteDur = 1.12;
          const biteIdx = Math.floor(kc.t / biteDur);
          const localT = (kc.t % biteDur) / biteDur;
          let liftAmt = 0;
          if (biteIdx < 3) {
            if (localT < 0.26) {
              liftAmt = 0;
              G.spoonBite.visible = localT > 0.14;
            } else if (localT < 0.82) {
              const u = (localT - 0.26) / 0.56;
              liftAmt = Math.sin(u * Math.PI);
              G.spoonBite.visible = u < 0.56;
              if (u > 0.44 && u < 0.53) {
                if (biteIdx === 0 && !kc.sipSfx1) { kc.sipSfx1 = true; G.playTone(440, 0.10, 'triangle', 0.055); }
                else if (biteIdx === 1 && !kc.sipSfx2) { kc.sipSfx2 = true; G.playTone(520, 0.10, 'triangle', 0.055); }
                else if (biteIdx === 2 && !kc.sipSfx3) { kc.sipSfx3 = true; G.playTone(600, 0.12, 'sine', 0.06); }
              }
            } else {
              liftAmt = 0;
              G.spoonBite.visible = false;
            }
          }
          applyDiningSitPose(1.0, liftAmt, 'mie', tablePropPos);
          poseHandGrip('left', 'bowl', 0.85);
          const plateTarget = new THREE.Vector3(tablePropPos.x, tablePropPos.y + 0.048, tablePropPos.z);
          const mouthTarget = new THREE.Vector3();
          if (b.head) {
            b.head.getWorldPosition(mouthTarget);
            mouthTarget.x += Math.sin(charCtrl.yaw) * 0.095;
            mouthTarget.z += Math.cos(charCtrl.yaw) * 0.095;
            mouthTarget.y -= 0.045;
          } else {
            mouthTarget.set(sitPos.x, 1.15, sitPos.z);
          }
          const spoonAim = new THREE.Vector3().lerpVectors(plateTarget, mouthTarget, liftAmt);
          attachSpoonToRightHand(spoonAim);
        } else {
          // MIE EATING: Bowl STAYS firmly on the placemat! Right hand dips chopsticks into bowl & lifts golden noodles to mouth (3 bites)!
          G.heldMieProp.position.copy(tablePropPos);
          G.heldMieProp.rotation.set(0, 0, 0);

          const biteDur = 1.12;
          const biteIdx = Math.floor(kc.t / biteDur);
          const localT = (kc.t % biteDur) / biteDur; // 0..1
          let liftAmt = 0;
          if (biteIdx < 3) {
            if (localT < 0.28) {
              // Dip & scoop noodles inside the bowl
              liftAmt = 0;
              G.chopstickNoodles.visible = localT > 0.18;
            } else if (localT < 0.82) {
              // Lift golden noodles smoothly to mouth & eat!
              const u = (localT - 0.28) / 0.54;
              liftAmt = Math.sin(u * Math.PI);
              G.chopstickNoodles.visible = u < 0.58;
              if (u > 0.45 && u < 0.52 && ((biteIdx === 0 && !kc.sipSfx1) || (biteIdx === 1 && !kc.sipSfx2))) {
                if (biteIdx === 0) kc.sipSfx1 = true;
                if (biteIdx === 1) kc.sipSfx2 = true;
                G.playTone(420 + biteIdx * 60, 0.11, 'sine', 0.05);
              }
            } else {
              liftAmt = 0;
              G.chopstickNoodles.visible = false;
            }
          }
          applyDiningSitPose(1.0, liftAmt, 'mie', tablePropPos);
          poseHandGrip('left', 'bowl', 1.0);
          const chopBowlTarget = new THREE.Vector3(tablePropPos.x, tablePropPos.y + 0.045, tablePropPos.z);
          const chopMouthTarget = new THREE.Vector3();
          if (b.head) {
            b.head.getWorldPosition(chopMouthTarget);
            chopMouthTarget.x += Math.sin(charCtrl.yaw) * 0.095;
            chopMouthTarget.z += Math.cos(charCtrl.yaw) * 0.095;
            chopMouthTarget.y -= 0.045;
          } else {
            chopMouthTarget.set(sitPos.x, 1.15, sitPos.z);
          }
          const chopAim = new THREE.Vector3().lerpVectors(chopBowlTarget, chopMouthTarget, liftAmt);
          attachChopsticksToRightHand(chopAim);
        }

        // Apply survival stat reward midway
        if (!kc.rewarded && kc.t >= 1.65) {
          kc.rewarded = true;
          if (isCoffee) {
            const useMilk = G.sim.susu > 0 && G.sim.fridgeFreshness > 0;
            const proBarista = (G.sim.upgrades && G.sim.upgrades.coffee >= 2);
            if (proBarista) {
              G.sim.energy = Math.min(100, G.sim.energy + 15);
              G.sim.mood = Math.min(100, G.sim.mood + 10);
            }
            if (kc.consumeStock && G.sim.kopi > 0) {
              G.sim.kopi -= 1;
              if (useMilk) {
                G.sim.susu -= 1;
                G.sim.energy = Math.min(100, G.sim.energy + 35);
                G.sim.mood = Math.min(100, G.sim.mood + 12);
                G.showToast('Kopi Susu Gula Aren Spesial (+Susu Kulkas)! Energi +35%, Mood +12%');
              } else {
                G.sim.energy = Math.min(100, G.sim.energy + 28);
                G.sim.mood = Math.min(100, G.sim.mood + 8);
                G.showToast('Seruput Kopi Kafe! Energi +28%, Mood +8%');
              }
            } else {
              if (useMilk) {
                G.sim.susu -= 1;
                G.sim.energy = Math.min(100, G.sim.energy + 25);
                G.sim.mood = Math.min(100, G.sim.mood + 12);
                G.showToast('Latte Susu Dingin ala Kafe! Energi +25%, Mood +12%');
              } else {
                G.sim.energy = Math.min(100, G.sim.energy + 15);
                G.sim.mood = Math.min(100, G.sim.mood + 8);
                G.showToast('Kopi espresso ala kafe nikmat! Energi +15%, Mood +8%');
              }
            }
          } else if (isPadang) {
            G.sim.hunger = Math.min(100, G.sim.hunger + 55);
            G.sim.mood = Math.min(100, G.sim.mood + 12);
            G.playTone(587.33, 0.10, 'triangle', 0.06);
            setTimeout(() => G.playTone(783.99, 0.14, 'sine', 0.065), 95);
            if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
            G.showToast('Nasi Padang ludes! Lapar +55%, Mood +12%.');
          } else {
            if (kc.consumeStock && G.sim.mie > 0) G.sim.mie -= 1;
            if (G.sim.telur > 0 && G.sim.fridgeFreshness > 0) {
              G.sim.telur -= 1;
              G.sim.hunger = Math.min(100, G.sim.hunger + 52);
              G.sim.mood = Math.min(100, G.sim.mood + 8);
              G.showToast('Mi Spesial Telur (+Telur Kulkas)! Lapar +52%, Mood +8%');
            } else {
              G.sim.hunger = Math.min(100, G.sim.hunger + 38);
              G.sim.mood = Math.min(100, G.sim.mood + 4);
              G.showToast('Makan Mi hangat pakai sumpit! Lapar +38%, Mood +4%');
            }
          }
          G.updateSimHUD();
        }

        const camGoal = isCoffee ? new THREE.Vector3(-0.35, 1.50, 5.25) : new THREE.Vector3(-0.88, 1.48, 6.04);
        const lookGoal = isCoffee
          ? new THREE.Vector3(charCtrl.pos.x, 1.34, charCtrl.pos.z)
          : (isPadang ? new THREE.Vector3(0.38, 1.08, 4.58) : new THREE.Vector3(sitPos.x, 1.18, 4.58));
        kc.camPos.lerp(camGoal, dampCam * (isPadang ? 1.15 : 0.7));
        kc.camLook.lerp(lookGoal, dampCam * (isPadang ? 1.15 : 0.7));

        if (kc.t >= dur) {
          if (isCoffee) {
            // Finish standing coffee drink cleanly right on the spot (no chair/stand_up!)
            kc.active = false;
            kc.phase = 'idle';
            kc.sitWeight = 0;
            kc.activeMeal = null;
            resetHandGrips();
            G.heldCoffeeProp.visible = false;
            if (G.espCupLeft) G.espCupLeft.visible = true;
            resetCharacterToStandingIdle();
            G.orbit.desiredTarget.set(charCtrl.pos.x, 1.12, charCtrl.pos.z);
            G.orbit.desiredSpherical.radius = kc.savedOrbit.radius;
            G.orbit.desiredSpherical.theta = kc.savedOrbit.theta;
            G.orbit.desiredSpherical.phi = kc.savedOrbit.phi;
            document.body.classList.remove('in-cutscene');
            return;
          }
          kc.phase = 'stand_up';
          kc.t = 0;
          G.heldChopsticksProp.visible = false;
          G.chopstickNoodles.visible = false;
          G.heldSpoonProp.visible = false;
          G.spoonBite.visible = false;
          playChairSwivelSfx();
          if (isPadang) {
            if (kc.activeMeal && kc.activeMeal.mesh) {
              G.diningGroup.remove(kc.activeMeal.mesh);
            }
            kc.activeMeal = null;
            if (typeof G.spawnTableTrash === 'function') G.spawnTableTrash('warteg', 'kitchen');
          } else {
            G.heldMieProp.position.copy(tablePropPos);
            G.heldMieProp.rotation.set(0, 0, 0);
          }
        }
        return;
      } else if (kc.phase === 'stand_up') {
        const dur = 0.88;
        const p = ease(kc.t / dur);
        kc.sitWeight = 1.0 - ease(kc.t / 0.48);
        const stepP = ease((kc.t - 0.20) / 0.65);

        charCtrl.pos.x = THREE.MathUtils.lerp(sitPos.x, standChairPos.x, stepP);
        charCtrl.pos.z = THREE.MathUtils.lerp(sitPos.z, standChairPos.z, stepP);
        charCtrl.root.position.set(charCtrl.pos.x, 0, charCtrl.pos.z);

        chairObj.position.x = THREE.MathUtils.lerp(chairSitX, chairRestX, p);

        if (charCtrl.mixer) charCtrl.mixer.update(dt);
        applyDiningSitPose(kc.sitWeight, 0, isPadang ? 'mie' : kc.mode, tablePropPos);

        if (kc.t >= dur) {
          kc.active = false;
          kc.phase = 'idle';
          kc.sitWeight = 0;
          kc.activeMeal = null;
          resetHandGrips();
          G.heldCoffeeProp.visible = false;
          G.heldMieProp.visible = false;
          G.heldChopsticksProp.visible = false;
          G.chopstickNoodles.visible = false;
          G.heldSpoonProp.visible = false;
          G.spoonBite.visible = false;
          if (G.espCupLeft) G.espCupLeft.visible = true;
          resetCharacterToStandingIdle();
          G.orbit.desiredTarget.set(charCtrl.pos.x, 1.12, charCtrl.pos.z);
          G.orbit.desiredSpherical.radius = kc.savedOrbit.radius;
          G.orbit.desiredSpherical.theta = kc.savedOrbit.theta;
          G.orbit.desiredSpherical.phi = kc.savedOrbit.phi;
          document.body.classList.remove('in-cutscene');
        }
        return;
      }
    }

    function setEyelidClose(amount) {
      const wrap = document.getElementById('sleep-eyelids');
      const topEl = document.getElementById('eyelid-top');
      const botEl = document.getElementById('eyelid-bottom');
      const blurEl = document.getElementById('eyelid-blur');
      if (!wrap || !topEl || !botEl || !blurEl) return;
      const a = THREE.MathUtils.clamp(amount, 0, 1);
      if (a <= 0.002) {
        wrap.classList.remove('active');
        return;
      }
      wrap.classList.add('active');
      // Slide curved top & bottom lids to meet tightly at center (0% -> 108%)
      const shift = a * 108;
      topEl.style.transform = `translateY(${shift}%)`;
      botEl.style.transform = `translateY(${-shift}%)`;
      const blurPx = (a * 7.5).toFixed(1);
      const darkA = Math.min(1, Math.pow(a, 1.6) * 0.92).toFixed(3);
      blurEl.style.backdropFilter = `blur(${blurPx}px)`;
      blurEl.style.webkitBackdropFilter = `blur(${blurPx}px)`;
      blurEl.style.background = `rgba(2, 3, 7, ${darkA})`;
    }

    function playFabricSwishSfx() {
      if (!G.sim.soundOn) return;
      try {
        const ctx = G.getAudioCtx();
        const dur = 0.42;
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          const env = Math.sin((i / data.length) * Math.PI);
          data[i] = (Math.random() * 2 - 1) * env * 0.25;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const filt = ctx.createBiquadFilter();
        filt.type = 'bandpass';
        filt.frequency.setValueAtTime(650, ctx.currentTime);
        filt.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + dur * 0.5);
        filt.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + dur);
        filt.Q.value = 1.4;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.16, ctx.currentTime);
        noise.connect(filt);
        filt.connect(gain);
        gain.connect(ctx.destination);
        noise.start();
      } catch (e) {}
    }

    function playBedCreakSfx() {
      if (!G.sim.soundOn) return;
      try {
        const ctx = G.getAudioCtx();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(92, now + 0.26);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.05, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.30);
      } catch (e) {}
    }

    function playNightSighSfx() {
      if (!G.sim.soundOn) return;
      try {
        const ctx = G.getAudioCtx();
        const dur = 0.85;
        const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          const u = i / data.length;
          const env = Math.sin(u * Math.PI) * (1 - u * 0.4);
          data[i] = (Math.random() * 2 - 1) * env * 0.14;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const filt = ctx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(520, ctx.currentTime);
        filt.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + dur);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        noise.connect(filt);
        filt.connect(gain);
        gain.connect(ctx.destination);
        noise.start();
      } catch (e) {}
    }

    function applyBedEdgeSitPose(w) {
      if (w <= 0.001 || !charCtrl.root) return;
      applyCleanUprightSitRig(w, {
        dropY: SIT_DROP_BED,
        seatTopY: SIT_SEAT_TOP_BED,
        spineLean: 0.02,
        headPitch: 0.0,
        lArmX: -0.32,
        lForeX: -0.46,
        rArmX: -0.32,
        rForeX: -0.46
      });
    }

    function startSleepCutscene() {
      if (!charCtrl.root) {
        G.triggerSleep();
        return;
      }
      if (sleepCutscene.active || pcCutscene.active) return;
      resetJoystick();
      charCtrl.keys = {};
      charCtrl.reach.active = false;
      const sc = sleepCutscene;
      sc.active = true;
      sc.phase = 'approach';
      sc.t = 0;
      sc.sitWeight = 0;
      sc.openAmt = 0;
      sc.tuckAmt = 0;
      sc.startPos.copy(charCtrl.pos);
      sc.prevLampsOn = G.state.lampsOn;
      sc.sfxFlags = { creak: false, swish1: false, swish2: false, click: false, sigh: false };

      sc.savedOrbit.target.copy(G.orbit.desiredTarget);
      sc.savedOrbit.radius = G.orbit.desiredSpherical.radius;
      sc.savedOrbit.theta = G.orbit.desiredSpherical.theta;
      sc.savedOrbit.phi = G.orbit.desiredSpherical.phi;
      sc.camPos.copy(G.camera.position);
      sc.camLook.copy(G.orbit.target);

      charCtrl.root.rotation.order = 'YXZ';
      document.body.classList.add('in-cutscene');
      G.showToast('Duduk & langsung rebahan...');
    }

    function startMorningWakeBlink() {
      const sc = sleepCutscene;
      if (charCtrl.root) {
        charCtrl.root.visible = true;
        charCtrl.root.rotation.set(0, Math.PI / 2, 0);
        charCtrl.yaw = Math.PI / 2;
        charCtrl.pos.set(0.62, 0, -1.08);
        charCtrl.root.position.set(charCtrl.pos.x, 0, charCtrl.pos.z);
        resetCharacterToStandingIdle();
      }
      G.updateDuvetDeform(0, 0, 0);
      // Restore sleeping & decorative accent pillows back to neat upright display
      G.pBackR.position.set(0.40, 0.715, -0.84);
      G.pBackR.rotation.set(0.42, -0.03, 0);
      G.pMidR.position.set(0.38, 0.690, -0.66);
      G.pMidR.rotation.set(0.50, -0.05, 0);
      G.state.lampsOn = true;
      G.updateLampIntensities();
      G.orbit.desiredTarget.set(charCtrl.pos.x, 1.12, charCtrl.pos.z);
      G.orbit.desiredSpherical.radius = sc.savedOrbit.radius || 4.2;
      G.orbit.desiredSpherical.theta = sc.savedOrbit.theta;
      G.orbit.desiredSpherical.phi = sc.savedOrbit.phi;

      sc.active = true;
      sc.phase = 'wake_blink';
      sc.t = 0;
      setEyelidClose(1.0);
      G.playTone(523.25, 0.25, 'sine', 0.04);
      setTimeout(() => G.playTone(659.25, 0.32, 'sine', 0.04), 140);
    }

    const _bedCamSide = new THREE.Vector3(1.85, 1.58, 0.52);
    const _bedLookSide = new THREE.Vector3(-0.12, 1.14, -1.25);
    const _bedCamFace = new THREE.Vector3(0.14, 1.34, -1.46);
    const _bedLookFace = new THREE.Vector3(-0.15, 0.84, -1.84);
    const _bedCamPov = new THREE.Vector3(-0.15, 0.92, -1.84);
    const _bedLookPov = new THREE.Vector3(-0.15, 2.85, -1.02);
    const _hipUpVec = new THREE.Vector3();
    const _hipQuat = new THREE.Quaternion();
    const _hipEuler = new THREE.Euler(0, 0, 0, 'YXZ');

    function updateSleepCutscene(dt) {
      if (!sleepCutscene.active || !charCtrl.root) return;
      const sc = sleepCutscene;
      sc.t += dt;
      // Quintic smootherstep for silky-smooth zero-jerk acceleration & deceleration
      const ease = (u) => {
        const c = THREE.MathUtils.clamp(u, 0, 1);
        return c * c * c * (c * (c * 6 - 15) + 10);
      };
      const dampCam = 1 - Math.exp(-3.6 * dt);
      const standX = 0.62, standZ = -1.08;
      const edgeX = 0.26, edgeZ = -1.08;
      // Rest 100% ON TOP of the duvet (surface ~0.66m) with back at 0.71m & head flush on flattened pillow!
      const lieX = -0.15, lieY = 0.81, lieZ = -0.26;
      const hipOffset = 0.86;

      if (sc.phase === 'approach') {
        const p = ease(sc.t / 0.56);
        charCtrl.pos.x = THREE.MathUtils.lerp(sc.startPos.x, standX, p);
        charCtrl.pos.z = THREE.MathUtils.lerp(sc.startPos.z, standZ, p);
        charCtrl.root.position.set(charCtrl.pos.x, 0, charCtrl.pos.z);

        const targetYaw = Math.atan2(edgeX - sc.startPos.x, edgeZ - sc.startPos.z);
        const dYaw = Math.atan2(Math.sin(targetYaw - charCtrl.yaw), Math.cos(targetYaw - charCtrl.yaw));
        charCtrl.yaw += dYaw * Math.min(1, dt * 8);
        charCtrl.root.rotation.set(0, charCtrl.yaw, 0);

        if (charCtrl.actions.Walk && p < 0.82) switchCharacterAnim('Walk');
        else if (charCtrl.actions.Idle) switchCharacterAnim('Idle');

        sc.camPos.lerp(_bedCamSide, dampCam);
        sc.camLook.lerp(_bedLookSide, dampCam);

        if (charCtrl.mixer) charCtrl.mixer.update(dt);
        if (sc.t >= 0.56) {
          sc.phase = 'sit_edge';
          sc.t = 0;
          sc.startPos.copy(charCtrl.pos);
        }
        return;
      } else if (sc.phase === 'sit_edge') {
        if (charCtrl.actions.Idle) switchCharacterAnim('Idle');
        if (!sc.sfxFlags.creak) {
          sc.sfxFlags.creak = true;
          playBedCreakSfx();
        }
        const sitP = ease(Math.min(1, sc.t / 0.68));
        charCtrl.pos.x = THREE.MathUtils.lerp(sc.startPos.x, edgeX, sitP);
        charCtrl.pos.z = THREE.MathUtils.lerp(sc.startPos.z, edgeZ, sitP);
        charCtrl.root.position.set(charCtrl.pos.x, 0, charCtrl.pos.z);

        const sitYaw = Math.PI / 2;
        const dYaw = Math.atan2(Math.sin(sitYaw - charCtrl.yaw), Math.cos(sitYaw - charCtrl.yaw));
        charCtrl.yaw += dYaw * Math.min(1, dt * 7);
        charCtrl.root.rotation.set(0, charCtrl.yaw, 0);

        sc.sitWeight = sitP;
        sc.camPos.lerp(_bedCamSide, dampCam);
        sc.camLook.lerp(_bedLookSide, dampCam);

        if (charCtrl.mixer) charCtrl.mixer.update(dt);
        applyBedEdgeSitPose(sc.sitWeight);

        // Quick lamp-off click & smooth brief blackout blink right into 1st-Person lying POV!
        if (!sc.sfxFlags.click && sc.t > 0.82) {
          sc.sfxFlags.click = true;
          G.playTone(880, 0.03, 'square', 0.035);
          G.state.lampsOn = false;
          G.updateLampIntensities();
        }
        if (sc.t > 0.78) {
          setEyelidClose(ease((sc.t - 0.78) / 0.24));
        }

        if (sc.t >= 1.04) {
          sc.phase = 'pov_blink';
          sc.t = 0;
          if (!sc.sfxFlags.sigh) {
            sc.sfxFlags.sigh = true;
            playNightSighSfx();
          }
          // Instant cut to 1st-Person POV already lying down looking up at ceiling & AC!
          charCtrl.root.visible = false;
          sc.camPos.copy(_bedCamPov);
          sc.camLook.copy(_bedLookPov);
        }
        return;
      } else if (sc.phase === 'pov_blink') {
        // Gentle drowsy eye drift looking at ceiling & AC
        const drift = Math.sin(sc.t * 1.4) * 0.04;
        sc.camPos.copy(_bedCamPov);
        sc.camLook.set(_bedLookPov.x + drift, _bedLookPov.y, _bedLookPov.z + drift);

        // Open softly from cut onto ceiling POV -> 1 heavy drowsy blink -> full shut to black
        let closeAmt = 0;
        if (sc.t < 0.32) {
          closeAmt = 1.0 - ease(sc.t / 0.32) * 0.78;
        } else if (sc.t < 0.72) {
          closeAmt = 0.22 + ease((sc.t - 0.32) / 0.40) * 0.60;
        } else if (sc.t < 1.02) {
          closeAmt = 0.82 - ease((sc.t - 0.72) / 0.30) * 0.34;
        } else {
          closeAmt = 0.48 + ease((sc.t - 1.02) / 0.58) * 0.52;
        }
        setEyelidClose(closeAmt);

        if (sc.t >= 1.62) {
          sc.phase = 'asleep';
          sc.t = 0;
          setEyelidClose(1.0);
          document.body.classList.remove('in-cutscene');
          G.triggerSleep();
        }
        return;
      } else if (sc.phase === 'asleep') {
        sc.camPos.copy(_bedCamPov);
        sc.camLook.copy(_bedLookPov);
        return;
      } else if (sc.phase === 'wake_blink') {
        const p = ease(sc.t / 0.85);
        setEyelidClose(1.0 - p);
        if (charCtrl.mixer) charCtrl.mixer.update(dt);
        if (sc.t >= 0.85) {
          setEyelidClose(0);
          sc.active = false;
          sc.phase = 'idle';
          resetCharacterToStandingIdle();
        }
        return;
      }
    }

    function triggerArmReach(targetWorldPos, onGrab) {
      // Disabled legacy 2-bone IK reach (which leaned Spine forward).
      // All [E] interactions now use the upright procedural 1-hand right raise.
      if (!charCtrl.root) {
        if (typeof onGrab === 'function') onGrab();
        return;
      }
      if (targetWorldPos && !charCtrl.isMoving) {
        const dxT = targetWorldPos.x - charCtrl.pos.x;
        const dzT = targetWorldPos.z - charCtrl.pos.z;
        if (dxT * dxT + dzT * dzT > 0.01) {
          charCtrl.yaw = Math.atan2(dxT, dzT);
          charCtrl.root.rotation.y = charCtrl.yaw;
        }
      }
      if (charCtrl.reach) {
        charCtrl.reach.active = false;
        charCtrl.reach.callback = null;
      }
      G.triggerHandRaise(onGrab);
    }

    function updateCharacter(dt) {
      if (!charCtrl.root) return;
      if (pcCutscene.active) {
        updatePcCutscene(dt);
        return;
      }
      if (sleepCutscene.active) {
        updateSleepCutscene(dt);
        return;
      }
      if (kitchenCutscene.active) {
        updateKitchenCutscene(dt);
        return;
      }
      if (typeof G.vehicleState !== 'undefined' && G.vehicleState.riding) {
        if (typeof G.updateBeatDragVehicle === 'function') G.updateBeatDragVehicle(dt);
        return;
      }

      let ix = Number.isFinite(charCtrl.joyX) ? charCtrl.joyX : 0;
      let iz = Number.isFinite(charCtrl.joyY) ? charCtrl.joyY : 0;
      if (charCtrl.keys['a'] || charCtrl.keys['arrowleft']) ix -= 1;
      if (charCtrl.keys['d'] || charCtrl.keys['arrowright']) ix += 1;
      if (charCtrl.keys['w'] || charCtrl.keys['arrowup']) iz -= 1;
      if (charCtrl.keys['s'] || charCtrl.keys['arrowdown']) iz += 1;

      const mag = Math.hypot(ix, iz);
      const moving = mag > 0.12;

      if (moving) {
        const nx = ix / Math.max(1, mag);
        const nz = iz / Math.max(1, mag);

        // Move relative to current camera horizontal forward direction
        G.camera.getWorldDirection(_camForward);
        _camForward.y = 0;
        if (_camForward.lengthSq() < 0.0001) _camForward.set(0, 0, -1);
        _camForward.normalize();
        _camRight.set(-_camForward.z, 0, _camForward.x);

        _moveDir.set(0, 0, 0)
          .addScaledVector(_camForward, -nz)
          .addScaledVector(_camRight, nx);

        if (_moveDir.lengthSq() > 0.0001) {
          const _lowE = G.sim.energy <= 15;
          const _lowH = G.sim.hunger <= 10;
          const fatigueMult = (_lowE && _lowH) ? 0.55 : ((_lowE || _lowH) ? 0.62 : 1.0);
          const stepSpeed = charCtrl.speed * fatigueMult * Math.min(1, mag);
          const nextPos = resolveRoomCollision(
            charCtrl.pos.x + _moveDir.x * stepSpeed * dt,
            charCtrl.pos.z + _moveDir.z * stepSpeed * dt
          );
          if (Number.isFinite(nextPos.x) && Number.isFinite(nextPos.z)) {
            charCtrl.pos.x = nextPos.x;
            charCtrl.pos.z = nextPos.z;
            const _gY = (typeof G.streetWorld !== 'undefined' && G.streetWorld.zone === 'street') ? ((charCtrl.pos.z <= -3.08 || charCtrl.pos.z >= 4.38) ? 0.12 : 0.01) : 0;
            charCtrl.pos.y = THREE.MathUtils.lerp(charCtrl.pos.y || 0, _gY, Math.min(1, dt * 22));
            charCtrl.root.position.set(charCtrl.pos.x, charCtrl.pos.y, charCtrl.pos.z);
          }

          // Smooth yaw wrapping via atan2(sin, cos) — guaranteed zero infinite loop!
          const targetYaw = Math.atan2(_moveDir.x, _moveDir.z);
          const diff = Math.atan2(Math.sin(targetYaw - charCtrl.yaw), Math.cos(targetYaw - charCtrl.yaw));
          charCtrl.yaw += diff * Math.min(1, dt * 11);
          charCtrl.root.rotation.y = charCtrl.yaw;
        }

        if (!charCtrl.isJumping) {
          const wantSprint = !!(charCtrl.keys['shift']) && (typeof G.streetWorld !== 'undefined' && G.streetWorld.zone !== 'interior');
          if (wantSprint && charCtrl.actions.Run) {
            switchCharacterAnim('Run');
          } else if (charCtrl.actions.Walk) {
            switchCharacterAnim('Walk');
          } else if (charCtrl.actions.Run) {
            switchCharacterAnim('Run');
          } else {
            charCtrl.fallbackBob += dt * 12;
            charCtrl.root.position.y = (charCtrl.pos.y || 0) + Math.abs(Math.sin(charCtrl.fallbackBob)) * 0.04;
          }
        }
      } else {
        if (!charCtrl.isJumping) {
          if (charCtrl.actions.Idle) {
            switchCharacterAnim('Idle');
          } else {
            charCtrl.root.position.y = THREE.MathUtils.lerp(charCtrl.root.position.y, charCtrl.pos.y || 0, dt * 10);
          }
        }
      }

      // Subtle dynamic shadow scaling while airborne during Jump
      if (charCtrl.shadowDisc) {
        const targetS = charCtrl.isJumping ? 0.68 : 1.0;
        const curS = charCtrl.shadowDisc.scale.x;
        const nextS = THREE.MathUtils.lerp(curS, targetS, Math.min(1, dt * 8));
        charCtrl.shadowDisc.scale.set(nextS, nextS, 1);
      }

      charCtrl.isMoving = moving;

      if (charCtrl.mixer) {
        charCtrl.mixer.update(dt);
      }

      // Procedural lightweight 1-hand right raise (applied AFTER mixer.update; Hips/Spine/Head stay 100% upright)
      if (charCtrl.handRaise && charCtrl.handRaise.active) {
        const hr = charCtrl.handRaise;
        hr.time += dt;
        const dur = hr.dur || 1.40;
        const p = Math.min(1, hr.time / dur);
        let w = 0;
        if (p < 0.24) {
          const u = p / 0.24;
          w = u * u * (3 - 2 * u); // crisp smooth ease-in
        } else if (p < 0.72) {
          w = 1.0; // unmistakably visible peak hold (~0.67s)
        } else {
          const u = (p - 0.72) / 0.28;
          w = 1.0 - (u * u * (3 - 2 * u)); // smooth ease-out back to idle
        }
        if (!hr.fired && p >= 0.32) {
          hr.fired = true;
          if (typeof hr.callback === 'function') {
            const cb = hr.callback;
            hr.callback = null;
            cb();
          }
        }
        applyRightArmActionPose(w, hr.mode || 'pickup');
        if (p >= 1) {
          hr.active = false;
          hr.time = 0;
          hr.callback = null;
        }
      }

      // Real-time Foot-Bone Grounding: plant lowest foot/toe bone flush on floor (y = 0)
      if (charCtrl.modelRef && charCtrl.footBones.length > 0) {
        if (!charCtrl.isJumping) {
          charCtrl.root.updateMatrixWorld(true);
          let minFootY = Infinity;
          for (let i = 0; i < charCtrl.footBones.length; i++) {
            charCtrl.footBones[i].getWorldPosition(_camForward);
            if (_camForward.y < minFootY) minFootY = _camForward.y;
          }
          if (Number.isFinite(minFootY)) {
            const groundSurfaceY = (typeof G.streetWorld !== 'undefined' && G.streetWorld.zone === 'street')
              ? ((charCtrl.pos.z <= -3.08 || charCtrl.pos.z >= 4.38) ? 0.12 : 0.01)
              : 0.0;
            const footError = minFootY - (groundSurfaceY + charCtrl.soleOffset);
            // Smoothly plant feet flush onto active floor/sidewalk/road surface (zero sinking!)
            const targetY = charCtrl.modelRef.position.y - footError;
            charCtrl.modelRef.position.y = THREE.MathUtils.lerp(charCtrl.modelRef.position.y, targetY, Math.min(1, dt * 18));
            charCtrl.baseGroundY = charCtrl.modelRef.position.y;
          }
        } else {
          // During Jump, hold calibrated grounded baseline so baked Root Y launches & lands on y = 0
          charCtrl.modelRef.position.y = THREE.MathUtils.lerp(charCtrl.modelRef.position.y, charCtrl.baseGroundY, Math.min(1, dt * 10));
        }
      }

      // Smoothly track character in Follow camera mode
      if (G.state.followChar) {
        G.orbit.desiredTarget.set(charCtrl.pos.x, 1.12, charCtrl.pos.z);
      }
    }

    // =========================================================================
    // AAA SPRING-ARM CAMERA WALL COLLISION (5-Ray Frustum Sweep + DoubleSide Proxies)
    // =========================================================================
    const camColliderGroup = new THREE.Group();
    camColliderGroup.visible = false; // invisible proxy meshes — raycaster still tests them when we set visible or use opacity:0
    const matCamProxy = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide });
    const camWallColliders = [];

    function addCamWallProxy(w, h, d, x, y, z) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), matCamProxy);
      m.position.set(x, y, z);
      m.updateMatrixWorld(true);
      G.scene.add(m);
      camWallColliders.push(m);
      return m;
    }

    const totalLenZ = G.KITCHEN_Z_END + G.ROOM_D / 2;
    const midAllZ = (G.KITCHEN_Z_END - G.ROOM_D / 2) / 2;
    // Outer perimeter walls (Back -Z, Far Kitchen +Z, Left -X including window, Right +X, Floor, Ceiling)
    addCamWallProxy(G.ROOM_W + 0.2, G.ROOM_H + 0.2, 0.14, 0, G.ROOM_H / 2, -G.ROOM_D / 2 - 0.04);
    addCamWallProxy(G.ROOM_W + 0.2, G.ROOM_H + 0.2, 0.14, 0, G.ROOM_H / 2, G.KITCHEN_Z_END + 0.04);
    addCamWallProxy(0.14, G.ROOM_H + 0.2, totalLenZ + 0.2, -G.ROOM_W / 2 - 0.04, G.ROOM_H / 2, midAllZ);
    addCamWallProxy(0.14, G.ROOM_H + 0.2, totalLenZ + 0.2,  G.ROOM_W / 2 + 0.04, G.ROOM_H / 2, midAllZ);
    addCamWallProxy(G.ROOM_W + 0.2, 0.12, totalLenZ + 0.2, 0, -0.05, midAllZ);
    addCamWallProxy(G.ROOM_W + 0.2, 0.12, totalLenZ + 0.2, 0, G.ROOM_H + 0.05, midAllZ);

    // Partition wall between Bedroom & Kitchen (blocks camera clipping across rooms, leaves doorway open!)
    camWallColliders.push(G.partLeft, G.partRight, G.partTop, G.kDoorLeaf);

    const _saRaycaster = new THREE.Raycaster();
    const _saDir = new THREE.Vector3();
    const _saRight = new THREE.Vector3();
    const _saUp = new THREE.Vector3();
    const _saOrigin = new THREE.Vector3();
    const _saWorldUp = new THREE.Vector3(0, 1, 0);
    const _saOffsets = [
      [0, 0],
      [0.16, 0.11],
      [-0.16, 0.11],
      [0.16, -0.11],
      [-0.16, -0.11]
    ];

    function computeSpringArmDistance(target, sph) {
      const desiredDist = sph.radius;
      _saDir.setFromSphericalCoords(1, sph.phi, sph.theta).normalize();
      _saRight.crossVectors(_saWorldUp, _saDir);
      if (_saRight.lengthSq() < 0.0001) _saRight.set(1, 0, 0);
      else _saRight.normalize();
      _saUp.crossVectors(_saDir, _saRight).normalize();

      let minDist = desiredDist;
      const wallBuffer = 0.22; // keeps camera near-plane cleanly away from wall geometry

      for (let i = 0; i < _saOffsets.length; i++) {
        const ox = _saOffsets[i][0];
        const oy = _saOffsets[i][1];
        _saOrigin.copy(target).addScaledVector(_saRight, ox).addScaledVector(_saUp, oy);
        _saRaycaster.set(_saOrigin, _saDir);
        _saRaycaster.near = 0.02;
        _saRaycaster.far = desiredDist + wallBuffer;
        const hits = _saRaycaster.intersectObjects(camWallColliders, false);
        if (hits.length > 0) {
          const safe = Math.max(0.42, hits[0].distance - wallBuffer);
          if (safe < minDist) minDist = safe;
        }
      }
      return minDist;
    }

    const clock = new THREE.Clock(); G.clock = clock;
}
