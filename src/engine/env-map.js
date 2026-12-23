import THREE from './three-globals.js';

// =========================================================================
// 3. PROCEDURAL HDRI-LIKE ENVIRONMENT MAP (PMREM) FOR REALISTIC REFLECTIONS
// =========================================================================
function buildRoomEnvMap(renderer, mode) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  const skyColors = {
    day:    { top: 0x4a4642, mid: 0x625a52, bot: 0x1f1914, win: 0x9e9588, lamp: 0xc98a4a },
    golden: { top: 0x2c2322, mid: 0x5c4230, bot: 0x1a120d, win: 0xa86832, lamp: 0xc97b32 },
    night:  { top: 0x100e0d, mid: 0x181512, bot: 0x120d09, win: 0x26282e, lamp: 0xb86824 }
  }[mode];

  // Dome gradient via simple spheres/panels inside virtual light room
  const roomBox = new THREE.Mesh(
    new THREE.BoxGeometry(14, 9, 14),
    new THREE.MeshBasicMaterial({ color: skyColors.mid, side: THREE.BackSide })
  );
  envScene.add(roomBox);

  const ceilPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: skyColors.top, side: THREE.DoubleSide })
  );
  ceilPanel.rotation.x = Math.PI / 2;
  ceilPanel.position.y = 4.4;
  envScene.add(ceilPanel);

  const floorPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: skyColors.bot, side: THREE.DoubleSide })
  );
  floorPanel.rotation.x = -Math.PI / 2;
  floorPanel.position.y = -4.4;
  envScene.add(floorPanel);

  // Bright window light card on left wall (-X)
  const winCard = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 4.2),
    new THREE.MeshBasicMaterial({ color: skyColors.win, side: THREE.DoubleSide })
  );
  winCard.rotation.y = Math.PI / 2;
  winCard.position.set(-6.9, 0.5, 0);
  envScene.add(winCard);

  // Warm lamp glow cards
  const lampCard = new THREE.Mesh(
    new THREE.SphereGeometry(0.9, 12, 12),
    new THREE.MeshBasicMaterial({ color: skyColors.lamp })
  );
  lampCard.position.set(1.5, -0.5, -4.5);
  envScene.add(lampCard);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT;
}


export { buildRoomEnvMap };
