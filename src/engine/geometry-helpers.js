import THREE from './three-globals.js';

// =========================================================================
// 2. ORGANIC / BEVELED GEOMETRY HELPERS (ANTI-LOW-POLY!)
// =========================================================================
function createRoundedBox(w, h, d, r = 0.03, smoothness = 2) {
  smoothness = Math.min(smoothness, 2);
  const shape = new THREE.Shape();
  const hw = w / 2 - r;
  const hh = h / 2 - r;
  shape.absarc(-hw, -hh, r, Math.PI, Math.PI * 1.5, false);
  shape.absarc(hw, -hh, r, Math.PI * 1.5, Math.PI * 2, false);
  shape.absarc(hw, hh, r, 0, Math.PI * 0.5, false);
  shape.absarc(-hw, hh, r, Math.PI * 0.5, Math.PI, false);

  const extrudeDepth = Math.max(0.002, d - r * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelSegments: smoothness,
    steps: 1,
    bevelSize: r,
    bevelThickness: r,
    curveSegments: smoothness * 2
  });
  geo.center();
  return geo;
}

// Sculpted tailored pillow (smooth plump center, crisp pinched seams, zero messy lumps)
function createOrganicPillow(w, h, d, seed = 1) {
  const geo = new THREE.BoxGeometry(w, h, d, 16, 8, 16);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x / (w / 2);
    const ny = v.y / (h / 2);
    const nz = v.z / (d / 2);

    const edgeFadeX = Math.cos(Math.min(1, Math.abs(nx)) * Math.PI * 0.5);
    const edgeFadeZ = Math.cos(Math.min(1, Math.abs(nz)) * Math.PI * 0.5);
    const puff = Math.pow(edgeFadeX * edgeFadeZ, 0.36);

    const cornerFlare = 1 + 0.03 * Math.abs(nx * nz);
    const crease = Math.sin(nx * 4.2 + seed) * Math.cos(nz * 3.5 + seed) * 0.0025;
    const centerDip = -0.005 * Math.exp(-(nx * nx + nz * nz) * 3.2);

    v.x *= cornerFlare;
    v.z *= cornerFlare;
    v.y = v.y * (0.28 + 0.88 * puff) + (ny > 0 ? (crease + centerDip) : crease * 0.3);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  return geo;
}

// CAD-Precision Tailored Draped Duvet (even flat top, outward-clearing skirt, unified corner drop — ZERO mattress/frame clipping!)
function createDrapedDuvet(bedW, bedD, dropSide, dropFoot, loft = 0.032) {
  const totalW = bedW + dropSide * 2;
  const totalD = bedD + dropFoot;
  const segX = 44;
  const segZ = 44;
  const geo = new THREE.PlaneGeometry(totalW, totalD, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const halfBedW = bedW / 2;
  const halfBedD = bedD / 2;
  const shoulderR = 0.055; // clean rounded shoulder radius outside mattress

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let z = pos.getZ(i) + dropFoot * 0.5; // head edge aligns at -halfBedD

    // Exact overhang past top mattress plane
    const overX = Math.max(0, Math.abs(x) - halfBedW);
    const overZ = dropFoot > 0.001 ? Math.max(0, z - halfBedD) : 0;

    // Normalized drop progress (0 on flat top -> 1 at bottom hem); unified max/blend prevents double-drop corners!
    const tx = dropSide > 0.001 ? Math.min(1, overX / dropSide) : 0;
    const tz = dropFoot > 0.001 ? Math.min(1, overZ / dropFoot) : 0;
    const tDrop = Math.min(1, Math.hypot(tx, tz));

    // Even, tailored top surface with ultra-subtle natural quilt softness (±2mm)
    const microSoft = Math.sin(x * 4.5 + z * 2.8) * 0.0018 + Math.cos(x * 8.2 - z * 6.0) * 0.0010;
    let y = loft + microSoft * (1 - tDrop * 0.7);

    if (tDrop > 0) {
      // Smooth quarter-circle shoulder bend then clean vertical drape
      const maxDrop = Math.max(tx > 0 ? dropSide : 0, tz > 0 ? dropFoot : 0);
      const shoulderBlend = Math.min(1, tDrop / 0.28);
      const verticalBlend = Math.max(0, (tDrop - 0.28) / 0.72);
      const dropY = (1 - Math.cos(shoulderBlend * Math.PI * 0.5)) * shoulderR + verticalBlend * (maxDrop - shoulderR);
      y = loft - dropY;
    }

    // Push hanging skirt cleanly OUTWARD past mattress & walnut frame, with refined hem pleats
    if (overX > 0) {
      const sx = Math.min(1, overX / Math.max(0.001, dropSide));
      const flareX = Math.sin(Math.min(1, sx / 0.35) * Math.PI * 0.5) * 0.068 + sx * 0.012;
      const pleatX = Math.sin(z * 14.0) * 0.0045 * Math.pow(sx, 1.3);
      x = Math.sign(x) * (halfBedW + flareX + pleatX);
    }
    if (overZ > 0) {
      const sz = Math.min(1, overZ / Math.max(0.001, dropFoot));
      const flareZ = Math.sin(Math.min(1, sz / 0.35) * Math.PI * 0.5) * 0.062 + sz * 0.010;
      const pleatZ = Math.sin(x * 13.0) * 0.0045 * Math.pow(sz, 1.3);
      z = halfBedD + flareZ + pleatZ;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

// Organic folded curtain panel (wave-pleated cloth)
function createCurtainPanel(width, height, folds = 9) {
  const geo = new THREE.PlaneGeometry(width, height, 32, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const u = (x / width) + 0.5;
    const v = (y / height) + 0.5; // 0 bottom, 1 top

    // Deep pleated waves that loosen slightly near the floor
    const depth = (0.045 + (1 - v) * 0.018) * Math.sin(u * Math.PI * folds);
    const sway = Math.sin(v * Math.PI) * 0.015 * Math.cos(u * 12);
    pos.setZ(i, depth + sway);
  }
  geo.computeVertexNormals();
  return geo;
}


export {
  createRoundedBox,
  createOrganicPillow,
  createDrapedDuvet,
  createCurtainPanel
};
