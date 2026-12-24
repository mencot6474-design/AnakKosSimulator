// ============================================================================
// Module: src/scenes/room/room-cutscenes.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import THREE from '../../engine/three-globals.js';

export function initRoomCutscenes(G) {
  // Register hoisted shared functions on G
  G.startKitchenCutscene = startKitchenCutscene;
  G.setEyelidClose = setEyelidClose;
  G.applyBedEdgeSitPose = applyBedEdgeSitPose;
  G.startSleepCutscene = startSleepCutscene;
  G.startMorningWakeBlink = startMorningWakeBlink;
  G.triggerArmReach = triggerArmReach;
  G.updateCharacter = updateCharacter;
  G.computeSpringArmDistance = computeSpringArmDistance;

    function startKitchenCutscene(mode = 'coffee', consumeStock = false, mealObj = null) {
      if (!G.charCtrl.root) return;
      if (G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active) return;
      const isCustomCook = !!(mealObj && mealObj.customRecipe);
      if (mode !== 'padang' && !isCustomCook && !G.isCharacterInKitchen()) {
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

      G.resetJoystick();
      G.charCtrl.keys = {};
      G.charCtrl.reach.active = false;

      const kc = G.kitchenCutscene;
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
      kc.startPos.copy(G.charCtrl.pos);
      kc.startYaw = G.charCtrl.yaw;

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
        G.charCtrl.pos.copy(sitPosRight);
        G.charCtrl.root.position.set(sitPosRight.x, 0, sitPosRight.z);
        G.charCtrl.yaw = -Math.PI / 2;
        G.charCtrl.root.rotation.y = G.charCtrl.yaw;
        G.diningChairRight.position.x = 0.66;
        if (G.charCtrl.actions.Idle) G.switchCharacterAnim('Idle');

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
        G.playChairSwivelSfx();
      }

      document.body.classList.add('in-cutscene');
      G.showToast(
        mode === 'padang'
          ? 'Duduk menyantap Nasi Padang Rendang hangat...'
          : (mode === 'coffee' ? 'Menuju Coffee Bar untuk menyeduh kopi...' : 'Menuju kompor untuk memasak Mi...')
      );
    }

    function updateKitchenCutscene(dt) {
      if (!G.kitchenCutscene.active || !G.charCtrl.root) return;
      const kc = G.kitchenCutscene;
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
      const b = G.charCtrl.reachBones;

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
        if (!G.charCtrl.fingerBones) return;
        const sides = sideFilter ? [sideFilter] : ['right', 'left'];
        sides.forEach((side) => {
          const fb = G.charCtrl.fingerBones[side];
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
        if (!G.charCtrl.fingerBones || !G.charCtrl.fingerBones[side]) return;
        const preset = HAND_GRIP_PRESETS[presetName];
        if (!preset) return;
        const fb = G.charCtrl.fingerBones[side];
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
        G.charCtrl.root.updateMatrixWorld(true);

        // Compute mathematically inscribed palm-cavity center in RightHand local space (0.044, 0.048, -0.002)
        _gripPalmPos.set(0.044, 0.048, -0.002).applyMatrix4(b.hand.matrixWorld);
        b.hand.getWorldQuaternion(_gripHandQuat);

        // Coupled upright axis: 78% gravity-up + 22% hand thumb-up (-Z) so mug stays level yet rigidly coupled to wrist!
        _gripHandUp.set(0, 0, -1).applyQuaternion(_gripHandQuat).normalize();
        _gripMugY.set(0, 1, 0).multiplyScalar(0.78).addScaledVector(_gripHandUp, 0.22).normalize();

        // Smooth sip tilt toward character's face around character-right axis
        if (sipAmt > 0.001) {
          const charRightAxis = new THREE.Vector3(-Math.cos(G.charCtrl.yaw), 0, Math.sin(G.charCtrl.yaw)).normalize();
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
        G.charCtrl.root.updateMatrixWorld(true);

        const lPalm = new THREE.Vector3(-0.036, 0.064, 0.0).applyMatrix4(b.lHand.matrixWorld);
        const rPalm = new THREE.Vector3( 0.036, 0.064, 0.0).applyMatrix4(b.hand.matrixWorld);
        G.heldMieProp.position.lerpVectors(lPalm, rPalm, 0.5);
        G.heldMieProp.position.y -= 0.032;
        G.heldMieProp.rotation.set(0, G.charCtrl.yaw, 0);
      };

      // Precision Tripod-Pinch Attachment for Chopsticks (thumb + index + middle curled around sticks)
      const attachChopsticksToRightHand = (aimTargetWorld) => {
        if (!b.hand) return;
        poseHandGrip('right', 'chopsticks', 1.0);
        G.charCtrl.root.updateMatrixWorld(true);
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
        G.charCtrl.root.updateMatrixWorld(true);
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
        G.charCtrl.pos.x = THREE.MathUtils.lerp(kc.startPos.x, stationPos.x, p);
        G.charCtrl.pos.z = THREE.MathUtils.lerp(kc.startPos.z, stationPos.z, p);
        G.charCtrl.root.position.set(G.charCtrl.pos.x, 0, G.charCtrl.pos.z);

        const moveYaw = Math.hypot(stationPos.x - kc.startPos.x, stationPos.z - kc.startPos.z) > 0.12 && p < 0.78
          ? Math.atan2(stationPos.x - kc.startPos.x, stationPos.z - kc.startPos.z)
          : stationYaw;
        const dYaw = Math.atan2(Math.sin(moveYaw - G.charCtrl.yaw), Math.cos(moveYaw - G.charCtrl.yaw));
        G.charCtrl.yaw += dYaw * Math.min(1, dt * 10);
        G.charCtrl.root.rotation.y = G.charCtrl.yaw;

        if (G.charCtrl.actions.Walk && p < 0.85) G.switchCharacterAnim('Walk');
        else if (G.charCtrl.actions.Idle) G.switchCharacterAnim('Idle');

        const camGoal = isCoffee ? new THREE.Vector3(0.12, 1.56, 5.65) : new THREE.Vector3(-0.12, 1.56, 5.65);
        const lookGoal = isCoffee ? new THREE.Vector3(-1.95, 1.28, 4.16) : new THREE.Vector3(1.95, 1.28, 4.08);
        kc.camPos.lerp(camGoal, dampCam);
        kc.camLook.lerp(lookGoal, dampCam);

        if (G.charCtrl.mixer) G.charCtrl.mixer.update(dt);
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
        if (G.charCtrl.actions.Idle) G.switchCharacterAnim('Idle');
        const dYaw = Math.atan2(Math.sin(stationYaw - G.charCtrl.yaw), Math.cos(stationYaw - G.charCtrl.yaw));
        G.charCtrl.yaw += dYaw * Math.min(1, dt * 10);
        G.charCtrl.root.rotation.y = G.charCtrl.yaw;
        if (G.charCtrl.mixer) G.charCtrl.mixer.update(dt);

        if (isCoffee) {
          // 3-step barista brew: (1) press brew button, (2) espresso pours into mug on drip tray, (3) grip & lift mug
          if (kc.t < 0.60) {
            const rw = Math.sin((kc.t / 0.60) * Math.PI);
            if (G.isMixamoRealRig()) {
              G.applyRightArmActionPose(rw, 'coffee');
            } else if (b.arm && b.forearm && b.hand) {
              G.aimBoneWorld(b.arm, b.forearm, espButtonPos, rw * 0.72);
              G.aimBoneWorld(b.forearm, b.hand, espButtonPos, rw * 0.92);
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
            if (G.isMixamoRealRig()) {
              G.applyRightArmActionPose(Math.sin(pickP * Math.PI * 0.85), 'pickup');
            } else if (b.arm && b.forearm && b.hand) {
              const liftTarget = new THREE.Vector3().lerpVectors(dripTrayCupPos, new THREE.Vector3(-1.95, 1.06, 4.18), pickP);
              G.aimBoneWorld(b.arm, b.forearm, liftTarget, 0.72);
              G.aimBoneWorld(b.forearm, b.hand, liftTarget, 0.92);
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
            if (G.isMixamoRealRig()) {
              G.applyRightArmActionPose(0.85 + Math.sin(stirAng) * 0.14, 'stove');
            }
            const stirPt = new THREE.Vector3(
              stovePotPos.x + Math.cos(stirAng) * 0.045,
              stovePotPos.y + 0.08,
              stovePotPos.z + Math.sin(stirAng) * 0.045
            );
            if (b.arm && b.forearm && b.hand) {
              G.aimBoneWorld(b.arm, b.forearm, stirPt, 0.74);
              G.aimBoneWorld(b.forearm, b.hand, stirPt, 0.92);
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
              G.aimBoneWorld(b.lArm, b.lForearm, lPt, 0.65);
              G.aimBoneWorld(b.lForearm, b.lHand, lPt, 0.86);
            }
            if (b.arm && b.forearm && b.hand) {
              const rPt = carryCenter.clone().add(new THREE.Vector3(0, 0, 0.09));
              G.aimBoneWorld(b.arm, b.forearm, rPt, 0.65);
              G.aimBoneWorld(b.forearm, b.hand, rPt, 0.86);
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
            G.charCtrl.pos.copy(sitPos);
            G.charCtrl.root.position.set(sitPos.x, 0, sitPos.z);
            G.charCtrl.yaw = tableYaw;
            G.charCtrl.root.rotation.y = tableYaw;
            chairObj.position.x = chairSitX;
            G.heldMieProp.visible = true;
            G.heldMieProp.position.copy(tablePropPos);
            G.heldMieProp.rotation.set(0, 0, 0);
            G.heldChopsticksProp.visible = true;
            G.chopstickNoodles.visible = false;
            kc.camPos.set(-0.88, 1.48, 6.04);
            kc.camLook.set(sitPos.x, 1.18, 4.58);
            if (G.charCtrl.actions.Idle) G.switchCharacterAnim('Idle');
            G.playChairSwivelSfx();
            G.showToast('Mi matang! Langsung sikat...');
          }
        }
        return;
      } else if (kc.phase === 'walk_to_table') {
        const dur = 0.95;
        const p = ease(kc.t / dur);
        G.charCtrl.pos.x = THREE.MathUtils.lerp(kc.startPos.x, standChairPos.x, p);
        G.charCtrl.pos.z = THREE.MathUtils.lerp(kc.startPos.z, standChairPos.z, p);
        G.charCtrl.root.position.set(G.charCtrl.pos.x, 0, G.charCtrl.pos.z);

        const moveYaw = Math.atan2(standChairPos.x - kc.startPos.x, standChairPos.z - kc.startPos.z);
        const targetYaw = p < 0.78 ? moveYaw : tableYaw;
        const dYaw = Math.atan2(Math.sin(targetYaw - G.charCtrl.yaw), Math.cos(targetYaw - G.charCtrl.yaw));
        G.charCtrl.yaw += dYaw * Math.min(1, dt * 10);
        G.charCtrl.root.rotation.y = G.charCtrl.yaw;

        if (G.charCtrl.actions.Walk && p < 0.86) G.switchCharacterAnim('Walk');
        else if (G.charCtrl.actions.Idle) G.switchCharacterAnim('Idle');
        if (G.charCtrl.mixer) G.charCtrl.mixer.update(dt);

        const fwd = new THREE.Vector3(Math.sin(G.charCtrl.yaw), 0, Math.cos(G.charCtrl.yaw));
        const right = new THREE.Vector3(-Math.cos(G.charCtrl.yaw), 0, Math.sin(G.charCtrl.yaw));
        if (isCoffee) {
          // Natural upright right-hand coffee mug carry pose
          if (b.arm && b.forearm && b.hand) {
            G.charCtrl.root.updateMatrixWorld(true);
            b.arm.getWorldPosition(G._sitTmpA);
            const elbowPt = G._sitTmpA.clone().addScaledVector(fwd, 0.08).addScaledVector(right, 0.06);
            elbowPt.y -= 0.24;
            const holdPt = G._sitTmpA.clone().addScaledVector(fwd, 0.34).addScaledVector(right, 0.05);
            holdPt.y -= 0.16;
            G.aimBoneWorld(b.arm, b.forearm, elbowPt, 0.72);
            G.aimBoneWorld(b.forearm, b.hand, holdPt, 0.92);
          }
          attachCoffeeToRightHand(0);
        } else {
          // Two-handed steaming Mie bowl carry pose!
          if (b.lArm && b.lForearm && b.lHand && b.arm && b.forearm && b.hand) {
            G.charCtrl.root.updateMatrixWorld(true);
            const center = new THREE.Vector3(G.charCtrl.pos.x, 1.04, G.charCtrl.pos.z).addScaledVector(fwd, 0.32);
            const lPt = center.clone().addScaledVector(right, -0.105);
            const rPt = center.clone().addScaledVector(right, 0.105);
            G.aimBoneWorld(b.lArm, b.lForearm, lPt, 0.65);
            G.aimBoneWorld(b.lForearm, b.lHand, lPt, 0.90);
            G.aimBoneWorld(b.arm, b.forearm, rPt, 0.65);
            G.aimBoneWorld(b.forearm, b.hand, rPt, 0.90);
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
        if (G.charCtrl.actions.Idle) G.switchCharacterAnim('Idle');
        const dYaw = Math.atan2(Math.sin(tableYaw - G.charCtrl.yaw), Math.cos(tableYaw - G.charCtrl.yaw));
        G.charCtrl.yaw += dYaw * Math.min(1, dt * 10);
        G.charCtrl.root.rotation.y = G.charCtrl.yaw;

        if (!kc.chairSfx && kc.t > 0.12) {
          kc.chairSfx = true;
          G.playChairSwivelSfx();
        }
        chairObj.position.x = THREE.MathUtils.lerp(chairRestX, chairPullX, p);

        if (G.charCtrl.mixer) G.charCtrl.mixer.update(dt);

        const gripWorld = new THREE.Vector3(G.diningGroup.position.x + chairObj.position.x + (isCoffee ? -0.17 : 0.17), 0.78, 4.58);
        const reachW = Math.sin(p * Math.PI * 0.85);
        if (b.lArm && b.lForearm && b.lHand) {
          G.aimBoneWorld(b.lArm, b.lForearm, gripWorld, reachW * 0.65);
          G.aimBoneWorld(b.lForearm, b.lHand, gripWorld, reachW * 0.85);
        }
        if (b.arm && b.forearm && b.hand) {
          G.aimBoneWorld(b.arm, b.forearm, gripWorld, reachW * 0.65);
          G.aimBoneWorld(b.forearm, b.hand, gripWorld, reachW * 0.85);
        }

        const camGoal = isCoffee ? new THREE.Vector3(-1.58, 1.58, 6.26) : new THREE.Vector3(1.58, 1.58, 6.26);
        const lookGoal = new THREE.Vector3(sitPos.x * 0.5, 1.22, 4.62);
        kc.camPos.lerp(camGoal, dampCam);
        kc.camLook.lerp(lookGoal, dampCam);

        if (kc.t >= dur) {
          kc.phase = 'sit_down';
          kc.t = 0;
          kc.startPos.copy(G.charCtrl.pos);
        }
        return;
      } else if (kc.phase === 'sit_down') {
        const dur = 0.85;
        const moveP = ease(Math.min(1, kc.t / 0.55));
        if (G.charCtrl.actions.Idle) G.switchCharacterAnim('Idle');

        G.charCtrl.pos.x = THREE.MathUtils.lerp(kc.startPos.x, sitPos.x, moveP);
        G.charCtrl.pos.z = THREE.MathUtils.lerp(kc.startPos.z, sitPos.z, moveP);
        G.charCtrl.root.position.set(G.charCtrl.pos.x, 0, G.charCtrl.pos.z);

        const dYaw = Math.atan2(Math.sin(tableYaw - G.charCtrl.yaw), Math.cos(tableYaw - G.charCtrl.yaw));
        G.charCtrl.yaw += dYaw * Math.min(1, dt * 10);
        G.charCtrl.root.rotation.y = G.charCtrl.yaw;

        kc.sitWeight = ease((kc.t - 0.14) / 0.68);
        if (kc.t > 0.45) {
          const tuckP = ease((kc.t - 0.45) / 0.40);
          chairObj.position.x = THREE.MathUtils.lerp(chairPullX, chairSitX, tuckP);
        }

        if (G.charCtrl.mixer) G.charCtrl.mixer.update(dt);
        G.applyDiningSitPose(kc.sitWeight, 0, kc.mode, tablePropPos);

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
        if (G.charCtrl.actions.Idle) G.switchCharacterAnim('Idle');
        if (G.charCtrl.mixer) G.charCtrl.mixer.update(dt);

        if (isCoffee) {
          // Standing coffee sip right on the spot (2 smooth sip cycles while upright)
          if (G.charCtrl.modelRef) G.charCtrl.modelRef.position.y = G.charCtrl.baseGroundY;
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
          const fwd = new THREE.Vector3(Math.sin(G.charCtrl.yaw), 0, Math.cos(G.charCtrl.yaw));
          const right = new THREE.Vector3(-Math.cos(G.charCtrl.yaw), 0, Math.sin(G.charCtrl.yaw));
          if (b.arm && b.forearm && b.hand) {
            G.charCtrl.root.updateMatrixWorld(true);
            b.arm.getWorldPosition(G._sitTmpA);
            const holdPt = G._sitTmpA.clone().addScaledVector(fwd, 0.30).addScaledVector(right, 0.04);
            holdPt.y -= 0.18;
            const mouthPt = new THREE.Vector3();
            if (b.head) {
              b.head.getWorldPosition(mouthPt);
              mouthPt.addScaledVector(fwd, 0.165);
              mouthPt.addScaledVector(right, 0.036);
              mouthPt.y -= 0.068;
            } else {
              mouthPt.copy(G._sitTmpA).addScaledVector(fwd, 0.20).addScaledVector(right, 0.03);
              mouthPt.y += 0.11;
            }
            const handTarget = new THREE.Vector3().lerpVectors(holdPt, mouthPt, sipAmt);
            const elbowPt = G._sitTmpA.clone().addScaledVector(fwd, 0.10 + sipAmt * 0.06).addScaledVector(right, 0.07);
            elbowPt.y -= (0.24 - sipAmt * 0.10);
            G.aimBoneWorld(b.arm, b.forearm, elbowPt, 0.72);
            G.aimBoneWorld(b.forearm, b.hand, handTarget, 0.94);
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
          G.applyDiningSitPose(1.0, liftAmt, 'mie', tablePropPos);
          poseHandGrip('left', 'bowl', 0.85);
          const plateTarget = new THREE.Vector3(tablePropPos.x, tablePropPos.y + 0.048, tablePropPos.z);
          const mouthTarget = new THREE.Vector3();
          if (b.head) {
            b.head.getWorldPosition(mouthTarget);
            mouthTarget.x += Math.sin(G.charCtrl.yaw) * 0.095;
            mouthTarget.z += Math.cos(G.charCtrl.yaw) * 0.095;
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
          G.applyDiningSitPose(1.0, liftAmt, 'mie', tablePropPos);
          poseHandGrip('left', 'bowl', 1.0);
          const chopBowlTarget = new THREE.Vector3(tablePropPos.x, tablePropPos.y + 0.045, tablePropPos.z);
          const chopMouthTarget = new THREE.Vector3();
          if (b.head) {
            b.head.getWorldPosition(chopMouthTarget);
            chopMouthTarget.x += Math.sin(G.charCtrl.yaw) * 0.095;
            chopMouthTarget.z += Math.cos(G.charCtrl.yaw) * 0.095;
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
                G.showToast('Kopi Susu · Energi +35%, Mood +12%');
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
          } else if (kc.activeMeal && kc.activeMeal.customRecipe) {
            const cr = kc.activeMeal.customRecipe;
            const ef = cr.effect || {};
            if (ef.hunger) G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + ef.hunger);
            if (ef.energy) G.sim.energy = Math.min(100, (G.sim.energy || 0) + ef.energy);
            if (ef.mood) G.sim.mood = Math.min(100, (G.sim.mood || 0) + ef.mood);
            if (typeof G.playTone === 'function') {
              G.playTone(587.33, 0.10, 'triangle', 0.06);
              setTimeout(() => G.playTone(783.99, 0.14, 'sine', 0.065), 95);
            }
            if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
            G.showToast(`${cr.name} · Lapar +${ef.hunger || 0}% · Energi +${ef.energy || 0}% · Mood +${ef.mood || 0}%`);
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
          ? new THREE.Vector3(G.charCtrl.pos.x, 1.34, G.charCtrl.pos.z)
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
            G.resetCharacterToStandingIdle();
            G.orbit.desiredTarget.set(G.charCtrl.pos.x, 1.12, G.charCtrl.pos.z);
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
          G.playChairSwivelSfx();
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

        G.charCtrl.pos.x = THREE.MathUtils.lerp(sitPos.x, standChairPos.x, stepP);
        G.charCtrl.pos.z = THREE.MathUtils.lerp(sitPos.z, standChairPos.z, stepP);
        G.charCtrl.root.position.set(G.charCtrl.pos.x, 0, G.charCtrl.pos.z);

        chairObj.position.x = THREE.MathUtils.lerp(chairSitX, chairRestX, p);

        if (G.charCtrl.mixer) G.charCtrl.mixer.update(dt);
        G.applyDiningSitPose(kc.sitWeight, 0, isPadang ? 'mie' : kc.mode, tablePropPos);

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
          G.resetCharacterToStandingIdle();
          G.orbit.desiredTarget.set(G.charCtrl.pos.x, 1.12, G.charCtrl.pos.z);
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
      if (G.sfx && typeof G.sfx.play === 'function' && G.sfx.play('room.cloth', { vol: 0.9 })) return;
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
      if (G.sfx && typeof G.sfx.play === 'function' && G.sfx.play('room.bed_creak', { vol: 0.85 })) return;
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
      if (w <= 0.001 || !G.charCtrl.root) return;
      G.applyCleanUprightSitRig(w, {
        dropY: G.SIT_DROP_BED,
        seatTopY: G.SIT_SEAT_TOP_BED,
        spineLean: 0.02,
        headPitch: 0.0,
        lArmX: -0.32,
        lForeX: -0.46,
        rArmX: -0.32,
        rForeX: -0.46
      });
    }

    function startSleepCutscene() {
      if (typeof G.canSleepNow === 'function' && !G.canSleepNow()) {
        if (typeof G.playTone === 'function') G.playTone(230, 0.08, 'sine', 0.05);
        G.showToast('Tidur mulai jam 22:00');
        return;
      }
      if (!G.charCtrl.root) {
        G.triggerSleep();
        return;
      }
      if (G.sleepCutscene.active || G.pcCutscene.active) return;
      G.resetJoystick();
      G.charCtrl.keys = {};
      G.charCtrl.reach.active = false;
      const sc = G.sleepCutscene;
      sc.active = true;
      sc.phase = 'approach';
      sc.t = 0;
      sc.sitWeight = 0;
      sc.openAmt = 0;
      sc.tuckAmt = 0;
      sc.startPos.copy(G.charCtrl.pos);
      sc.prevLampsOn = G.state.lampsOn;
      sc.sfxFlags = { creak: false, swish1: false, swish2: false, click: false, sigh: false };

      sc.savedOrbit.target.copy(G.orbit.desiredTarget);
      sc.savedOrbit.radius = G.orbit.desiredSpherical.radius;
      sc.savedOrbit.theta = G.orbit.desiredSpherical.theta;
      sc.savedOrbit.phi = G.orbit.desiredSpherical.phi;
      sc.camPos.copy(G.camera.position);
      sc.camLook.copy(G.orbit.target);

      G.charCtrl.root.rotation.order = 'YXZ';
      document.body.classList.add('in-cutscene');
      G.showToast('Duduk & langsung rebahan...');
    }

    function startMorningWakeBlink() {
      const sc = G.sleepCutscene;
      if (G.charCtrl.root) {
        G.charCtrl.root.visible = true;
        G.charCtrl.root.rotation.set(0, Math.PI / 2, 0);
        G.charCtrl.yaw = Math.PI / 2;
        G.charCtrl.pos.set(0.62, 0, -1.08);
        G.charCtrl.root.position.set(G.charCtrl.pos.x, 0, G.charCtrl.pos.z);
        G.resetCharacterToStandingIdle();
      }
      G.updateDuvetDeform(0, 0, 0);
      // Restore sleeping & decorative accent pillows back to neat upright display
      G.pBackR.position.set(0.40, 0.715, -0.84);
      G.pBackR.rotation.set(0.42, -0.03, 0);
      G.pMidR.position.set(0.38, 0.690, -0.66);
      G.pMidR.rotation.set(0.50, -0.05, 0);
      G.state.lampsOn = true;
      G.updateLampIntensities();
      G.orbit.desiredTarget.set(G.charCtrl.pos.x, 1.12, G.charCtrl.pos.z);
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
      if (!G.sleepCutscene.active || !G.charCtrl.root) return;
      const sc = G.sleepCutscene;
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
        G.charCtrl.pos.x = THREE.MathUtils.lerp(sc.startPos.x, standX, p);
        G.charCtrl.pos.z = THREE.MathUtils.lerp(sc.startPos.z, standZ, p);
        G.charCtrl.root.position.set(G.charCtrl.pos.x, 0, G.charCtrl.pos.z);

        const targetYaw = Math.atan2(edgeX - sc.startPos.x, edgeZ - sc.startPos.z);
        const dYaw = Math.atan2(Math.sin(targetYaw - G.charCtrl.yaw), Math.cos(targetYaw - G.charCtrl.yaw));
        G.charCtrl.yaw += dYaw * Math.min(1, dt * 8);
        G.charCtrl.root.rotation.set(0, G.charCtrl.yaw, 0);

        if (G.charCtrl.actions.Walk && p < 0.82) G.switchCharacterAnim('Walk');
        else if (G.charCtrl.actions.Idle) G.switchCharacterAnim('Idle');

        sc.camPos.lerp(_bedCamSide, dampCam);
        sc.camLook.lerp(_bedLookSide, dampCam);

        if (G.charCtrl.mixer) G.charCtrl.mixer.update(dt);
        if (sc.t >= 0.56) {
          sc.phase = 'sit_edge';
          sc.t = 0;
          sc.startPos.copy(G.charCtrl.pos);
        }
        return;
      } else if (sc.phase === 'sit_edge') {
        if (G.charCtrl.actions.Idle) G.switchCharacterAnim('Idle');
        if (!sc.sfxFlags.creak) {
          sc.sfxFlags.creak = true;
          playBedCreakSfx();
        }
        const sitP = ease(Math.min(1, sc.t / 0.68));
        G.charCtrl.pos.x = THREE.MathUtils.lerp(sc.startPos.x, edgeX, sitP);
        G.charCtrl.pos.z = THREE.MathUtils.lerp(sc.startPos.z, edgeZ, sitP);
        G.charCtrl.root.position.set(G.charCtrl.pos.x, 0, G.charCtrl.pos.z);

        const sitYaw = Math.PI / 2;
        const dYaw = Math.atan2(Math.sin(sitYaw - G.charCtrl.yaw), Math.cos(sitYaw - G.charCtrl.yaw));
        G.charCtrl.yaw += dYaw * Math.min(1, dt * 7);
        G.charCtrl.root.rotation.set(0, G.charCtrl.yaw, 0);

        sc.sitWeight = sitP;
        sc.camPos.lerp(_bedCamSide, dampCam);
        sc.camLook.lerp(_bedLookSide, dampCam);

        if (G.charCtrl.mixer) G.charCtrl.mixer.update(dt);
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
          G.charCtrl.root.visible = false;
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
        if (G.charCtrl.mixer) G.charCtrl.mixer.update(dt);
        if (sc.t >= 0.85) {
          setEyelidClose(0);
          sc.active = false;
          sc.phase = 'idle';
          G.resetCharacterToStandingIdle();
        }
        return;
      }
    }

    function triggerArmReach(targetWorldPos, onGrab) {
      // Disabled legacy 2-bone IK reach (which leaned Spine forward).
      // All [E] interactions now use the upright procedural 1-hand right raise.
      if (!G.charCtrl.root) {
        if (typeof onGrab === 'function') onGrab();
        return;
      }
      if (targetWorldPos && !G.charCtrl.isMoving) {
        const dxT = targetWorldPos.x - G.charCtrl.pos.x;
        const dzT = targetWorldPos.z - G.charCtrl.pos.z;
        if (dxT * dxT + dzT * dzT > 0.01) {
          G.charCtrl.yaw = Math.atan2(dxT, dzT);
          G.charCtrl.root.rotation.y = G.charCtrl.yaw;
        }
      }
      if (G.charCtrl.reach) {
        G.charCtrl.reach.active = false;
        G.charCtrl.reach.callback = null;
      }
      G.triggerHandRaise(onGrab);
    }

    function updateCharacter(dt) {
      if (!G.charCtrl.root) return;
      if (G.pcCutscene.active) {
        G.updatePcCutscene(dt);
        return;
      }
      if (G.sleepCutscene.active) {
        updateSleepCutscene(dt);
        return;
      }
      if (G.kitchenCutscene.active) {
        updateKitchenCutscene(dt);
        return;
      }
      if (typeof G.vehicleState !== 'undefined' && G.vehicleState.riding) {
        if (typeof G.updateBeatDragVehicle === 'function') G.updateBeatDragVehicle(dt);
        return;
      }

      let ix = Number.isFinite(G.charCtrl.joyX) ? G.charCtrl.joyX : 0;
      let iz = Number.isFinite(G.charCtrl.joyY) ? G.charCtrl.joyY : 0;
      if (G.charCtrl.keys['a'] || G.charCtrl.keys['arrowleft']) ix -= 1;
      if (G.charCtrl.keys['d'] || G.charCtrl.keys['arrowright']) ix += 1;
      if (G.charCtrl.keys['w'] || G.charCtrl.keys['arrowup']) iz -= 1;
      if (G.charCtrl.keys['s'] || G.charCtrl.keys['arrowdown']) iz += 1;

      const mag = Math.hypot(ix, iz);
      const moving = mag > 0.12;

      if (moving) {
        const nx = ix / Math.max(1, mag);
        const nz = iz / Math.max(1, mag);

        // Move relative to current camera horizontal forward direction
        G.camera.getWorldDirection(G._camForward);
        G._camForward.y = 0;
        if (G._camForward.lengthSq() < 0.0001) G._camForward.set(0, 0, -1);
        G._camForward.normalize();
        G._camRight.set(-G._camForward.z, 0, G._camForward.x);

        G._moveDir.set(0, 0, 0)
          .addScaledVector(G._camForward, -nz)
          .addScaledVector(G._camRight, nx);

        if (G._moveDir.lengthSq() > 0.0001) {
          const _lowE = G.sim.energy <= 15;
          const _lowH = G.sim.hunger <= 10;
          const fatigueMult = (_lowE && _lowH) ? 0.55 : ((_lowE || _lowH) ? 0.62 : 1.0);
          const stepSpeed = G.charCtrl.speed * fatigueMult * Math.min(1, mag);
          const nextPos = G.resolveRoomCollision(
            G.charCtrl.pos.x + G._moveDir.x * stepSpeed * dt,
            G.charCtrl.pos.z + G._moveDir.z * stepSpeed * dt
          );
          if (Number.isFinite(nextPos.x) && Number.isFinite(nextPos.z)) {
            G.charCtrl.pos.x = nextPos.x;
            G.charCtrl.pos.z = nextPos.z;
            const _gY = (typeof G.streetWorld !== 'undefined' && G.streetWorld.zone === 'street') ? ((G.charCtrl.pos.z <= -3.08 || G.charCtrl.pos.z >= 4.38) ? 0.12 : 0.01) : 0;
            G.charCtrl.pos.y = THREE.MathUtils.lerp(G.charCtrl.pos.y || 0, _gY, Math.min(1, dt * 22));
            G.charCtrl.root.position.set(G.charCtrl.pos.x, G.charCtrl.pos.y, G.charCtrl.pos.z);
          }

          // Smooth yaw wrapping via atan2(sin, cos) — guaranteed zero infinite loop!
          const targetYaw = Math.atan2(G._moveDir.x, G._moveDir.z);
          const diff = Math.atan2(Math.sin(targetYaw - G.charCtrl.yaw), Math.cos(targetYaw - G.charCtrl.yaw));
          G.charCtrl.yaw += diff * Math.min(1, dt * 11);
          G.charCtrl.root.rotation.y = G.charCtrl.yaw;
        }

        if (!G.charCtrl.isJumping) {
          const wantSprint = !!(G.charCtrl.keys['shift']) && (typeof G.streetWorld !== 'undefined' && G.streetWorld.zone !== 'interior');
          if (wantSprint && G.charCtrl.actions.Run) {
            G.switchCharacterAnim('Run');
          } else if (G.charCtrl.actions.Walk) {
            G.switchCharacterAnim('Walk');
          } else if (G.charCtrl.actions.Run) {
            G.switchCharacterAnim('Run');
          } else {
            G.charCtrl.fallbackBob += dt * 12;
            G.charCtrl.root.position.y = (G.charCtrl.pos.y || 0) + Math.abs(Math.sin(G.charCtrl.fallbackBob)) * 0.04;
          }
        }
      } else {
        if (!G.charCtrl.isJumping) {
          if (G.charCtrl.actions.Idle) {
            G.switchCharacterAnim('Idle');
          } else {
            G.charCtrl.root.position.y = THREE.MathUtils.lerp(G.charCtrl.root.position.y, G.charCtrl.pos.y || 0, dt * 10);
          }
        }
      }

      // Subtle dynamic shadow scaling while airborne during Jump
      if (G.charCtrl.shadowDisc) {
        const targetS = G.charCtrl.isJumping ? 0.68 : 1.0;
        const curS = G.charCtrl.shadowDisc.scale.x;
        const nextS = THREE.MathUtils.lerp(curS, targetS, Math.min(1, dt * 8));
        G.charCtrl.shadowDisc.scale.set(nextS, nextS, 1);
      }

      G.charCtrl.isMoving = moving;

      if (G.charCtrl.mixer) {
        G.charCtrl.mixer.update(dt);
      }

      // Procedural lightweight 1-hand right raise (applied AFTER mixer.update; Hips/Spine/Head stay 100% upright)
      if (G.charCtrl.handRaise && G.charCtrl.handRaise.active) {
        const hr = G.charCtrl.handRaise;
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
        G.applyRightArmActionPose(w, hr.mode || 'pickup');
        if (p >= 1) {
          hr.active = false;
          hr.time = 0;
          hr.callback = null;
        }
      }

      // Real-time Foot-Bone Grounding: plant lowest foot/toe bone flush on floor (y = 0)
      if (G.charCtrl.modelRef && G.charCtrl.footBones.length > 0) {
        if (!G.charCtrl.isJumping) {
          G.charCtrl.root.updateMatrixWorld(true);
          let minFootY = Infinity;
          for (let i = 0; i < G.charCtrl.footBones.length; i++) {
            G.charCtrl.footBones[i].getWorldPosition(G._camForward);
            if (G._camForward.y < minFootY) minFootY = G._camForward.y;
          }
          if (Number.isFinite(minFootY)) {
            const groundSurfaceY = (typeof G.streetWorld !== 'undefined' && G.streetWorld.zone === 'street')
              ? ((G.charCtrl.pos.z <= -3.08 || G.charCtrl.pos.z >= 4.38) ? 0.12 : 0.01)
              : 0.0;
            const footError = minFootY - (groundSurfaceY + G.charCtrl.soleOffset);
            // Smoothly plant feet flush onto active floor/sidewalk/road surface (zero sinking!)
            const targetY = G.charCtrl.modelRef.position.y - footError;
            G.charCtrl.modelRef.position.y = THREE.MathUtils.lerp(G.charCtrl.modelRef.position.y, targetY, Math.min(1, dt * 18));
            G.charCtrl.baseGroundY = G.charCtrl.modelRef.position.y;
          }
        } else {
          // During Jump, hold calibrated grounded baseline so baked Root Y launches & lands on y = 0
          G.charCtrl.modelRef.position.y = THREE.MathUtils.lerp(G.charCtrl.modelRef.position.y, G.charCtrl.baseGroundY, Math.min(1, dt * 10));
        }
      }

      // Smoothly track character in Follow camera mode
      if (G.state.followChar) {
        G.orbit.desiredTarget.set(G.charCtrl.pos.x, 1.12, G.charCtrl.pos.z);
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
