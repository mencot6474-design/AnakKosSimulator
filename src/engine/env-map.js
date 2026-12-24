import THREE from './three-globals.js';

// =========================================================================
// 3. PROCEDURAL HDRI-LIKE ENVIRONMENT MAP (PMREM) FOR REALISTIC REFLECTIONS
// =========================================================================
function buildRoomEnvMap(renderer, mode) {
  if (!renderer) return null;
  const gl = typeof renderer.getContext === 'function' ? renderer.getContext() : null;
  if (gl && typeof gl.isContextLost === 'function' && gl.isContextLost()) {
    return null;
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const prevTarget = typeof renderer.getRenderTarget === 'function' ? renderer.getRenderTarget() : null;
  const prevShadowAuto = renderer.shadowMap ? renderer.shadowMap.autoUpdate : true;

  const envScene = new THREE.Scene();
  const palette = {
    day:    { top: 0x4a4642, mid: 0x625a52, bot: 0x1f1914, win: 0x9e9588, lamp: 0xc98a4a },
    golden: { top: 0x2c2322, mid: 0x5c4230, bot: 0x1a120d, win: 0xa86832, lamp: 0xc97b32 },
    night:  { top: 0x100e0d, mid: 0x181512, bot: 0x120d09, win: 0x26282e, lamp: 0xb86824 }
  };
  const skyColors = palette[mode] || palette.day;

  const disposables = [];
  const track = (mesh) => {
    if (mesh.geometry) disposables.push(mesh.geometry);
    if (mesh.material) disposables.push(mesh.material);
    envScene.add(mesh);
    return mesh;
  };

  try {
    if (renderer.shadowMap) renderer.shadowMap.autoUpdate = false;

    // Dome gradient via simple spheres/panels inside virtual light room
    track(new THREE.Mesh(
      new THREE.BoxGeometry(14, 9, 14),
      new THREE.MeshBasicMaterial({ color: skyColors.mid, side: THREE.BackSide })
    ));

    const ceilPanel = track(new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshBasicMaterial({ color: skyColors.top, side: THREE.DoubleSide })
    ));
    ceilPanel.rotation.x = Math.PI / 2;
    ceilPanel.position.y = 4.4;

    const floorPanel = track(new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshBasicMaterial({ color: skyColors.bot, side: THREE.DoubleSide })
    ));
    floorPanel.rotation.x = -Math.PI / 2;
    floorPanel.position.y = -4.4;

    // Bright window light card on left wall (-X)
    const winCard = track(new THREE.Mesh(
      new THREE.PlaneGeometry(5.5, 4.2),
      new THREE.MeshBasicMaterial({ color: skyColors.win, side: THREE.DoubleSide })
    ));
    winCard.rotation.y = Math.PI / 2;
    winCard.position.set(-6.9, 0.5, 0);

    // Warm lamp glow cards
    const lampCard = track(new THREE.Mesh(
      new THREE.SphereGeometry(0.9, 12, 12),
      new THREE.MeshBasicMaterial({ color: skyColors.lamp })
    ));
    lampCard.position.set(1.5, -0.5, -4.5);

    const envRT = pmrem.fromScene(envScene, 0.04);
    return envRT;
  } finally {
    for (let i = 0; i < disposables.length; i++) {
      try { disposables[i].dispose(); } catch (_) {}
    }
    try { pmrem.dispose(); } catch (_) {}
    if (renderer.shadowMap) renderer.shadowMap.autoUpdate = prevShadowAuto;
    try { renderer.setRenderTarget(prevTarget); } catch (_) {}
  }
}


export { buildRoomEnvMap };
