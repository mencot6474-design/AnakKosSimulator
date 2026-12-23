import THREE from './three-globals.js';

// =========================================================================
// PROCEDURAL PBR TEXTURE SUITE FOR 100M INDONESIAN STREET (Cohesive w/ Interior)
// =========================================================================
function _makeStreetSignTex(title, sub, bgHex, textHex, accentHex) {
  const c = document.createElement('canvas');
  c.width = 768; c.height = 192;
  const ctx = c.getContext('2d');
  const upper = String(title || '').toUpperCase();

  // Shared helper: CorelDRAW-style double-outlined text + hard drop shadow
  const drawStrokeText = (txt, x, y, font, fill, stroke1, w1, stroke2, w2) => {
    ctx.font = font; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(txt, x + 4, y + 4);
    if (stroke2) { ctx.strokeStyle = stroke2; ctx.lineWidth = w2; ctx.strokeText(txt, x, y); }
    if (stroke1) { ctx.strokeStyle = stroke1; ctx.lineWidth = w1; ctx.strokeText(txt, x, y); }
    ctx.fillStyle = fill; ctx.fillText(txt, x, y);
  };
  const drawStarburst = (cx, cy, rOut, rIn, pts, fill, stroke) => {
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const r = (i % 2 === 0) ? rOut : rIn;
      const a = (i / (pts * 2)) * Math.PI * 2 - Math.PI / 2;
      if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke(); }
  };

  if (upper.includes('KOS MELATI')) {
    // Modern Indonesian Kos Plaque (Dark Walnut/Slate + Warm Brass Bolts & RT/RW)
    ctx.fillStyle = '#1f1b18'; ctx.fillRect(0, 0, 768, 192);
    ctx.strokeStyle = '#d49a4a'; ctx.lineWidth = 5; ctx.strokeRect(10, 10, 748, 172);
    [[26, 26], [742, 26], [26, 166], [742, 166]].forEach(([bx, by]) => {
      ctx.fillStyle = '#d49a4a'; ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = '#d49a4a'; ctx.font = '700 20px Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('RUMAH KOS PUTRA / PUTRI  —  RT 04 / RW 02', 384, 48);
    ctx.fillStyle = '#f8f2e6'; ctx.font = '900 58px Arial Black, Impact, sans-serif';
    ctx.fillText('KOS MELATI NO. 04', 384, 114);
    ctx.fillStyle = '#d8cbb8'; ctx.font = '700 22px Arial, sans-serif';
    ctx.fillText('TERIMA KOS BULANAN • WIFI • MASUK [E]', 384, 156);
  } else if (upper.includes('APOTEK') || upper.includes('RS ') || upper.includes('RUMAH SAKIT')) {
    // Authentic Indonesian Apotek / RS Neon-Box Signage (White/Green/Blue Medical Cross + 24 JAM)
    const isRS = upper.includes('RS ');
    const mainCol = isRS ? '#0b4f8c' : '#007a3d';
    const secCol  = isRS ? '#cc1818' : '#00a651';
    ctx.fillStyle = '#f6f8fa'; ctx.fillRect(0, 0, 768, 192);
    ctx.fillStyle = mainCol; ctx.fillRect(0, 134, 768, 58);
    ctx.strokeStyle = mainCol; ctx.lineWidth = 10; ctx.strokeRect(5, 5, 758, 182);
    // Official Medical Cross Emblem on Left
    ctx.fillStyle = secCol; ctx.beginPath(); ctx.arc(82, 72, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(68, 42, 28, 60); ctx.fillRect(52, 58, 60, 28);
    ctx.textAlign = 'left';
    ctx.fillStyle = mainCol; ctx.font = '900 52px Arial Black, sans-serif';
    ctx.fillText(upper, 148, 76);
    ctx.fillStyle = '#cc1818'; ctx.font = '800 24px Arial, sans-serif';
    ctx.fillText(isRS ? 'INSTALASI GAWAT DARURAT (IGD) 24 JAM • BPJS' : 'MELAYANI RESEP DOKTER • OBAT GENERIK & PATEN', 150, 114);
    ctx.fillStyle = '#ffffff'; ctx.font = '700 22px Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText((sub || 'BUKA 24 JAM').toUpperCase() + '   |   JL. MELATI RAYA NO. 12', 384, 170);
  } else if (upper.includes('MBG') || upper.includes('DAPUR')) {
    // Official Indonesian Program Banner (SPPG / Dapur Makan Bergizi Gratis — Navy + White + Gold)
    ctx.fillStyle = '#0c2f63'; ctx.fillRect(0, 0, 768, 120);
    ctx.fillStyle = '#f7f5ef'; ctx.fillRect(0, 120, 768, 72);
    ctx.fillStyle = '#e6b123'; ctx.fillRect(0, 116, 768, 8);
    ctx.strokeStyle = '#0c2f63'; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 760, 184);
    // Left Emblem Circle
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(76, 60, 42, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e6b123'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#0c2f63'; ctx.font = '900 24px Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('SPPG', 76, 68);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe173'; ctx.font = '800 20px Arial, sans-serif';
    ctx.fillText('SATUAN PELAYANAN PEMENUHAN GIZI', 136, 40);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 46px Arial Black, sans-serif';
    ctx.fillText('DAPUR MBG — MELATI', 134, 92);
    ctx.fillStyle = '#0c2f63'; ctx.font = '800 23px Arial, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PROGRAM MAKAN BERGIZI GRATIS  |  HIGIENIS & HALAL', 384, 164);
  } else {
    // Classic Percetakan CorelDRAW WNI Banner (Laundry & Konter / Gerobak PKL!)
    const isLaundry = upper.includes('LAUNDRY') || upper.includes('KONTER');
    const g = ctx.createLinearGradient(0, 0, 768, 192);
    if (isLaundry) { g.addColorStop(0, '#0056c7'); g.addColorStop(0.55, '#0095e8'); g.addColorStop(1, '#00419e'); }
    else { g.addColorStop(0, '#ffd500'); g.addColorStop(0.55, '#ffe838'); g.addColorStop(1, '#ffae00'); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, 768, 192);
    // Swooping CorelDRAW wave ribbon at bottom
    ctx.fillStyle = isLaundry ? '#ffdd00' : '#cc1414';
    ctx.beginPath(); ctx.moveTo(0, 134); ctx.bezierCurveTo(220, 108, 520, 152, 768, 124); ctx.lineTo(768, 192); ctx.lineTo(0, 192); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, 756, 180);
    // Percetakan Starburst Badge on Right
    drawStarburst(676, 72, 52, 39, 12, isLaundry ? '#e01655' : '#007a33', '#ffffff');
    ctx.save(); ctx.translate(676, 72); ctx.rotate(0.10);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 18px Impact, Arial Black, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(isLaundry ? 'EXPRESS' : 'MURAH', 0, -4);
    ctx.fillStyle = '#ffea00'; ctx.fillText(isLaundry ? '6 JAM!' : 'HALAL!', 0, 18);
    ctx.restore();
    // Bold Double-Stroked Main Title
    ctx.textAlign = 'left';
    drawStrokeText(
      upper, 28, 86, '900 48px Impact, "Arial Black", sans-serif',
      isLaundry ? '#ffffff' : '#d41010',
      '#ffffff', 8, '#111111', 12
    );
    ctx.fillStyle = isLaundry ? '#0d2247' : '#ffffff';
    ctx.font = '900 22px Arial, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText((sub || 'HARGA BERSAHABAT • MELAYANI ANTAR JEMPUT').toUpperCase(), 28, 168);
    // Subtle eyelets
    for (let gx = 36; gx <= 732; gx += 116) {
      [14, 178].forEach(gy => {
        ctx.fillStyle = '#8b929a'; ctx.beginPath(); ctx.arc(gx, gy, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1b1d20'; ctx.beginPath(); ctx.arc(gx, gy, 2.2, 0, Math.PI * 2); ctx.fill();
      });
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function _makePlasterPBR(baseHex, weatherHex = '#6c6257') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex; ctx.fillRect(0, 0, 256, 256);
  // Subtle tropical bottom plinth dampness & stucco grain
  const g = ctx.createLinearGradient(0, 185, 0, 256);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(55,46,38,0.22)');
  ctx.fillStyle = g; ctx.fillRect(0, 185, 256, 71);
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(40,32,24,0.04)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 3, 2);
  }
  // Subtle architectural reveal lines
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  ctx.fillRect(0, 128, 256, 2);
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.encoding = THREE.sRGBEncoding;
  return map;
}

function _makeRoofTilePBR() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7e3b26'; ctx.fillRect(0, 0, 256, 256);
  // Authentic Indonesian terracotta genteng scallops
  const rows = 8, cols = 8;
  const rw = 256 / cols, rh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < cols; k++) {
      const ox = k * rw + (r % 2 ? rw * 0.5 : 0);
      const oy = r * rh;
      const shade = 0.88 + ((r * 7 + k * 13) % 5) * 0.05;
      ctx.fillStyle = `rgb(${Math.round(145 * shade)}, ${Math.round(68 * shade)}, ${Math.round(44 * shade)})`;
      ctx.beginPath();
      ctx.arc(ox, oy + rh * 0.65, rw * 0.56, 0, Math.PI, false);
      ctx.fill();
      ctx.strokeStyle = 'rgba(35,14,8,0.42)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 2);
  map.encoding = THREE.sRGBEncoding;
  return map;
}

function _makeAsphaltPBR() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#262523'; ctx.fillRect(0, 0, 512, 512);
  // Subtle dual tire-track polish bands
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  ctx.fillRect(0, 110, 512, 55);
  ctx.fillRect(0, 345, 512, 55);
  // Aggregate stone speckle
  for (let i = 0; i < 6500; i++) {
    const v = 28 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${v},${v},${v - 1})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  // Subtle road edge line
  ctx.fillStyle = 'rgba(232,226,214,0.42)';
  ctx.fillRect(0, 16, 512, 8);
  ctx.fillRect(0, 488, 512, 8);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 1);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function _makeConblockPBR() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#756e64'; ctx.fillRect(0, 0, 256, 256);
  const bw = 32, bh = 16;
  for (let y = 0; y < 256; y += bh) {
    const off = ((y / bh) % 2) * (bw / 2);
    for (let x = -bw; x < 256 + bw; x += bw) {
      const tone = 152 + (((x * 3 + y * 7) % 19) - 9);
      ctx.fillStyle = `rgb(${tone}, ${tone - 6}, ${tone - 14})`;
      ctx.fillRect(x + off + 1.5, y + 1.5, bw - 3, bh - 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 2);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function _makeRollingShutterTex() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#555b5e'; ctx.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 10) {
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, y, 128, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(0, y + 7, 128, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function _makeLitWindowTex() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#46525c'); g.addColorStop(1, '#2a3036');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  // Warm interior curtains & sill reflection
  ctx.fillStyle = 'rgba(255, 206, 138, 0.42)';
  ctx.fillRect(14, 16, 44, 96);
  ctx.fillRect(70, 16, 44, 96);
  ctx.strokeStyle = '#2d2621'; ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 120, 120);
  ctx.beginPath(); ctx.moveTo(64, 0); ctx.lineTo(64, 128); ctx.moveTo(0, 68); ctx.lineTo(128, 68); ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function _makeStripedAwningTex(colA, colB) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const ctx = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? colA : colB;
    ctx.fillRect(i * 32, 0, 32, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function _makePitchedRoof(w, h, d, matRoof, matFascia) {
  const rg = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-d / 2, 0);
  s.lineTo(d / 2, 0);
  s.lineTo(0, h);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  geo.rotateY(Math.PI / 2);
  geo.translate(-w / 2, 0, 0);
  const roofMesh = new THREE.Mesh(geo, matRoof);
  // Timber fascia trim eaves
  const eavesF = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.14, 0.08), matFascia);
  eavesF.position.set(0, -0.02, d / 2);
  const eavesB = eavesF.clone(); eavesB.position.z = -d / 2;
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.14, 0.18), matFascia);
  ridge.position.set(0, h + 0.02, 0);
  rg.add(roofMesh, eavesF, eavesB, ridge);
  return rg;
}

function _makeAcOutdoorUnit() {
  const ag = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.48, 0.26), new THREE.MeshStandardMaterial({ color: 0xe2ddd4, roughness: 0.55 }));
  const grille = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 16), new THREE.MeshStandardMaterial({ color: 0x262422, roughness: 0.7 }));
  grille.rotation.x = Math.PI / 2;
  grille.position.set(-0.12, 0, 0.13);
  ag.add(body, grille);
  return ag;
}

function _makePottedPlantStreet() {
  const pg = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.36, 12), new THREE.MeshStandardMaterial({ color: 0xa45d3f, roughness: 0.85 }));
  pot.position.y = 0.18;
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x3b633d, roughness: 0.82 });
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2;
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), leafMat);
    lf.scale.set(0.85, 1.35, 0.65);
    lf.position.set(Math.cos(ang) * 0.12, 0.52 + (i % 2) * 0.08, Math.sin(ang) * 0.12);
    pg.add(lf);
  }
  pg.add(pot);
  return pg;
}


export {
  _makeStreetSignTex,
  _makePlasterPBR,
  _makeRoofTilePBR,
  _makeAsphaltPBR,
  _makeConblockPBR,
  _makeRollingShutterTex,
  _makeLitWindowTex,
  _makeStripedAwningTex,
  _makePitchedRoof,
  _makeAcOutdoorUnit,
  _makePottedPlantStreet
};
