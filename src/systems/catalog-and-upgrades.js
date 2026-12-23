// ============================================================================
// Module: src/systems/catalog-and-upgrades.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import THREE from '../engine/three-globals.js';
import { createRoundedBox } from '../engine/geometry-helpers.js';

export function initCatalogAndUpgrades(G) {
  // Register hoisted shared functions on G
  G.getProductThumbUrl = getProductThumbUrl;
  G.applyV121VisualEnhancements = applyV121VisualEnhancements;
  G.getEquipmentSpec = getEquipmentSpec;
  G.ensureEquipmentState = ensureEquipmentState;
  G.getEquipmentStatus = getEquipmentStatus;
  G.getRoomComfortBreakdown = getRoomComfortBreakdown;
  G.getHardwareStats = getHardwareStats;
  G.getRoomComfortScore = getRoomComfortScore;
  G.playUpgradeInstallSfx = playUpgradeInstallSfx;
  G.syncRoomUpgradeMeshes = syncRoomUpgradeMeshes;
  G.buyGearUpgrade = buyGearUpgrade;
  G.toggleOrBuyDecor = toggleOrBuyDecor;
  G.renderPcUpgradePanel = renderPcUpgradePanel;
  G.animate = animate;

    const UPGRADE_CATALOG = {
      pc: {
        id: 'pc', icon: 'upg_pc', name: 'PC Battlestation', maxLv: 3,
        tiers: [
          null,
          { title: 'Standar Kos', price: 0, buff: 'Bayaran normal', desc: 'Setup awal meja kerja.' },
          { title: 'Creator Studio Lv.2', price: 180000, buff: '+20% Bayaran Freelance', desc: 'Tambah Mic Arm Broadcast & Monitor Lightbar hangat di meja.' },
          { title: 'Architect Rig Lv.3', price: 340000, buff: '+45% Bayaran · -15% Energi', desc: 'Tambah OLED Stream Deck, Studio Headphones & bias-light bawah meja.' }
        ]
      },
      bed: {
        id: 'bed', icon: 'upg_bed', name: 'Kasur & Bedding', maxLv: 3,
        tiers: [
          null,
          { title: 'Kasur Standar', price: 0, buff: 'Tidur normal', desc: 'Kasur standar kamar kos.' },
          { title: 'Hotel Plush Lv.2', price: 140000, buff: 'Tidur +18% Mood · -25% Lapar', desc: 'Selimut rajut terakota & 2 bantal lumbar beludru.' },
          { title: 'Executive Halo Lv.3', price: 260000, buff: 'Tidur +32% Mood · +10% Bersih', desc: 'Rak headboard kuningan + lampu halo hangat & diffuser.' }
        ]
      },
      coffee: {
        id: 'coffee', icon: 'upg_coffee', name: 'Coffee Bar Pro', maxLv: 2,
        tiers: [
          null,
          { title: 'Espresso Standar', price: 0, buff: 'Buff kopi normal', desc: 'Mesin espresso standar dapur.' },
          { title: 'Pro Barista Lv.2', price: 160000, buff: 'Kopi +15% Energi · +10% Mood', desc: 'Single-dose burr grinder & teko pour-over tembaga.' }
        ]
      }
    }; G.UPGRADE_CATALOG = UPGRADE_CATALOG;

    const DECOR_CATALOG = [
      { id: 'lamp',    icon: 'decor_lamp',    name: 'Lampu Lengkung Japandi', price: 95000,  comfort: 22, desc: 'Standing lamp kuningan & kap rotan hangat di sudut kamar.' },
      { id: 'posters', icon: 'decor_posters', name: 'Galeri Poster 3-Frame',  price: 75000,  comfort: 18, desc: 'Triptych lukisan minimalis bingkai oak di dinding kasur.' },
      { id: 'vinyl',   icon: 'decor_vinyl',   name: 'Turntable Vinyl Vintage',price: 135000, comfort: 25, desc: 'Pemutar piringan hitam kayu walnut (piringan berputar live!).' },
      { id: 'plant',   icon: 'decor_plant',   name: 'Monstera Pot Terakota',  price: 65000,  comfort: 15, desc: 'Tanaman Monstera rimbun dengan stand silang kayu walnut.' },
      { id: 'neon',    icon: 'decor_neon',    name: 'Rak Oak & Lampu Amber',  price: 110000, comfort: 20, desc: 'Lampu dinding amber hangat + rak melayang vas & buku.' }
    ]; G.DECOR_CATALOG = DECOR_CATALOG;


    // =========================================================================
    // v12.1 CACHED STUDIO RASTER RENDERER (PNG DATA-URI, ZERO EMOJI/SVG THUMBS)
    // Generates unique studio-lit product thumbnails, 4 editorial KosMart
    // banners, KosPlay covers, and KosOS 11 Pro wallpaper ONCE on demand.
    // =========================================================================
    const _STUDIO_THUMB_CACHE = {};
    const _STUDIO_BANNER_CACHE = {};
    let _KOSOS_WALLPAPER_CACHE = null;

    function _drawRoundedRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    function _seedFromId(id) {
      let h = 2166136261;
      for (let i = 0; i < id.length; i++) {
        h ^= id.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return Math.abs(h);
    }

    window.NOTA_PRODUCT_SPRITES = {"ram_16gb": "./game-assets/images/img_fa9398c3e142ea.webp", "ssd_512gb": "./game-assets/images/img_f14f6ed4d11d22.webp", "cpu_midrange": "./game-assets/images/img_2dcc08471e16b1.webp", "gpu_entry": "./game-assets/images/img_a71d89c73ebeeb.webp", "kb_mech": "./game-assets/images/img_52cf27982e0671.webp", "mouse_ergo": "./game-assets/images/img_0365b47e3f433c.webp", "led_rgb": "./game-assets/images/img_49051b959c5ed0.webp"};
    Object.assign(window.NOTA_PRODUCT_SPRITES, {"ergo_chair": "./game-assets/images/img_6551d3068283dc.webp", "tanaman_hias": "./game-assets/images/img_8c7078b9807342.webp", "poster_dinding": "./game-assets/images/img_36d1e704c56806.webp", "lampu_dekoratif": "./game-assets/images/img_0b8184aacfcbcd.webp", "karpet_premium": "./game-assets/images/img_b88bec97f9ed89.webp", "sprei_premium": "./game-assets/images/img_67c5cbf6b1dddf.webp", "rak_buku_dinding": "./game-assets/images/img_5d7aab482f214c.webp", "diffuser_meja": "./game-assets/images/img_c02c0c3d0e5917.webp"});
    Object.assign(window.NOTA_PRODUCT_SPRITES, {"warteg": "./game-assets/images/img_bd253d0a539628.webp", "mie": "./game-assets/images/img_21ad4dbd480ecf.webp", "kopi": "./game-assets/images/img_b56881c9dc5199.webp", "susu": "./game-assets/images/img_0a156cc22d1f3b.webp", "telur": "./game-assets/images/img_a5814b2a65dade.webp", "snack": "./game-assets/images/img_0492bbe4bbf10a.webp", "token": "./game-assets/images/img_fd1b02183f1e4e.webp"});
    function getProductThumbUrl(itemId) {
      const key = String(itemId || 'default');
      if (typeof window !== 'undefined' && window.NOTA_PRODUCT_SPRITES && window.NOTA_PRODUCT_SPRITES[key]) {
        return window.NOTA_PRODUCT_SPRITES[key];
      }
      if (_STUDIO_THUMB_CACHE[key]) return _STUDIO_THUMB_CACHE[key];
      if (typeof document === 'undefined') return '';
      const c = document.createElement('canvas');
      c.width = 320; c.height = 240;
      const ctx = c.getContext('2d');
      if (!ctx) return '';

      const seed = _seedFromId(key);
      // Soft studio cyclorama backdrop tailored per product family
      const isTech = ['ram_16gb','ssd_512gb','cpu_midrange','gpu_entry','kb_mech','mouse_ergo','led_rgb'].includes(key);
      const isJapandi = ['ergo_chair','tanaman_hias','poster_dinding','lampu_dekoratif','karpet_premium','sprei_premium','rak_buku_dinding','diffuser_meja'].includes(key);
      const isFood = ['warteg','mie','kopi','susu','telur','snack'].includes(key);

      const bg = ctx.createLinearGradient(0, 0, 0, 240);
      if (isTech) {
        bg.addColorStop(0, '#ecebe7');
        bg.addColorStop(1, '#dcdad4');
      } else if (isJapandi) {
        bg.addColorStop(0, '#f2eee6');
        bg.addColorStop(1, '#dfd6c7');
      } else if (isFood) {
        bg.addColorStop(0, '#f4efe6');
        bg.addColorStop(1, '#e5dac7');
      } else {
        bg.addColorStop(0, '#eeede9');
        bg.addColorStop(1, '#dcdad3');
      }
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 320, 240);

      // Subtle studio horizon floor + contact shadow
      ctx.fillStyle = 'rgba(24,24,27,0.04)';
      ctx.fillRect(0, 178, 320, 62);
      const sh = ctx.createRadialGradient(160, 184, 8, 160, 184, 86);
      sh.addColorStop(0, 'rgba(20,18,16,0.28)');
      sh.addColorStop(1, 'rgba(20,18,16,0)');
      ctx.fillStyle = sh;
      ctx.beginPath(); ctx.ellipse(160, 184, 92, 18, 0, 0, Math.PI * 2); ctx.fill();

      // Unique studio 3D-shaded object composition per product
      ctx.save();
      if (key === 'ram_16gb') {
        for (let i = 0; i < 2; i++) {
          ctx.save();
          ctx.translate(148 + i * 24, 124 - i * 10);
          ctx.rotate(-0.22);
          ctx.fillStyle = i === 0 ? '#27272a' : '#3f3f46';
          _drawRoundedRect(ctx, -96, -24, 192, 48, 5); ctx.fill();
          ctx.fillStyle = '#d97706';
          for (let p = -84; p < 84; p += 10) ctx.fillRect(p, 20, 6, 8);
          ctx.fillStyle = i === 0 ? '#52525b' : '#71717a';
          ctx.fillRect(-82, -14, 164, 14);
          ctx.fillStyle = '#e5e7eb'; ctx.fillRect(-66, -10, 40, 5);
          ctx.restore();
        }
      } else if (key === 'ssd_512gb') {
        ctx.translate(160, 122); ctx.rotate(-0.18);
        ctx.fillStyle = '#1f2933'; _drawRoundedRect(ctx, -98, -28, 196, 56, 4); ctx.fill();
        ctx.fillStyle = '#d4d4d8'; ctx.fillRect(-70, -18, 118, 36);
        ctx.fillStyle = '#ea580c'; ctx.fillRect(-70, -18, 18, 36);
        ctx.fillStyle = '#ca8a04'; ctx.fillRect(-98, -20, 12, 40);
      } else if (key === 'cpu_midrange') {
        ctx.translate(160, 120);
        ctx.fillStyle = '#15803d'; _drawRoundedRect(ctx, -64, -64, 128, 128, 8); ctx.fill();
        const ihs = ctx.createLinearGradient(-46, -46, 46, 46);
        ihs.addColorStop(0, '#e5e7eb'); ihs.addColorStop(0.5, '#a3a3a3'); ihs.addColorStop(1, '#d4d4d8');
        ctx.fillStyle = ihs; _drawRoundedRect(ctx, -46, -46, 92, 92, 10); ctx.fill();
        ctx.fillStyle = 'rgba(24,24,27,0.22)'; ctx.fillRect(-26, -6, 52, 4); ctx.fillRect(-18, 6, 36, 3);
      } else if (key === 'gpu_entry') {
        ctx.translate(160, 124); ctx.rotate(-0.08);
        ctx.fillStyle = '#27272a'; _drawRoundedRect(ctx, -108, -42, 216, 84, 8); ctx.fill();
        ctx.fillStyle = '#3f3f46'; ctx.fillRect(-100, -34, 200, 16);
        for (let f = -52; f <= 52; f += 104) {
          ctx.fillStyle = '#18181b'; ctx.beginPath(); ctx.arc(f, 8, 30, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#52525b'; ctx.lineWidth = 3;
          for (let b = 0; b < 7; b++) {
            const a = (b / 7) * Math.PI * 2;
            ctx.beginPath(); ctx.moveTo(f, 8); ctx.lineTo(f + Math.cos(a) * 26, 8 + Math.sin(a) * 26); ctx.stroke();
          }
          ctx.fillStyle = '#a1a1aa'; ctx.beginPath(); ctx.arc(f, 8, 8, 0, Math.PI * 2); ctx.fill();
        }
      } else if (key === 'kb_mech') {
        ctx.translate(160, 128); ctx.rotate(-0.12);
        ctx.fillStyle = '#3f3f46'; _drawRoundedRect(ctx, -112, -40, 224, 80, 9); ctx.fill();
        for (let r = 0; r < 4; r++) {
          for (let col = 0; col < 11; col++) {
            const x = -100 + col * 18.2;
            const y = -30 + r * 16;
            ctx.fillStyle = (col === 0 || col === 10) ? '#ea580c' : ((r + col) % 3 === 0 ? '#d6d3d1' : '#fafaf9');
            _drawRoundedRect(ctx, x, y, 15, 13, 2); ctx.fill();
          }
        }
      } else if (key === 'mouse_ergo') {
        ctx.translate(160, 124);
        const mg = ctx.createLinearGradient(-42, -52, 42, 52);
        mg.addColorStop(0, '#52525b'); mg.addColorStop(1, '#18181b');
        ctx.fillStyle = mg;
        ctx.beginPath(); ctx.ellipse(0, 0, 44, 62, 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ea580c'; _drawRoundedRect(ctx, -6, -42, 8, 22, 4); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, -14); ctx.stroke();
      } else if (key === 'ergo_chair') {
        ctx.translate(160, 120);
        ctx.fillStyle = '#3f3f46'; ctx.fillRect(-5, 22, 10, 42);
        ctx.fillRect(-44, 58, 88, 7);
        ctx.fillStyle = '#27272a'; _drawRoundedRect(ctx, -40, 12, 80, 18, 6); ctx.fill();
        _drawRoundedRect(ctx, -34, -46, 68, 56, 10); ctx.fill();
        ctx.fillStyle = '#5b6b4f'; _drawRoundedRect(ctx, -20, -66, 40, 16, 6); ctx.fill();
        ctx.fillStyle = '#8c6239'; ctx.fillRect(-48, -6, 16, 6); ctx.fillRect(32, -6, 16, 6);
      } else if (key === 'tanaman_hias') {
        ctx.translate(160, 134);
        ctx.fillStyle = '#8c6239'; ctx.fillRect(-26, 26, 52, 24);
        ctx.fillStyle = '#ede8de'; _drawRoundedRect(ctx, -32, -16, 64, 46, 8); ctx.fill();
        for (let i = 0; i < 6; i++) {
          const a = -2.2 + i * 0.44;
          ctx.fillStyle = i % 2 === 0 ? '#4d6b47' : '#6f8a64';
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * 34, -36 + Math.sin(a) * 26, 26, 12, a * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (key === 'poster_dinding') {
        ctx.translate(160, 118);
        ctx.fillStyle = '#8c6239'; _drawRoundedRect(ctx, -64, -76, 128, 152, 4); ctx.fill();
        ctx.fillStyle = '#faf7f2'; ctx.fillRect(-54, -66, 108, 132);
        ctx.fillStyle = '#5b6b4f'; ctx.beginPath(); ctx.arc(0, -14, 30, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c8a97e'; ctx.fillRect(-34, 24, 68, 28);
      } else if (key === 'lampu_dekoratif') {
        ctx.translate(160, 122);
        ctx.fillStyle = '#5c422f'; ctx.beginPath(); ctx.ellipse(0, 62, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-4, -34, 8, 96);
        const lg = ctx.createRadialGradient(0, -34, 8, 0, -34, 64);
        lg.addColorStop(0, '#fff7dc'); lg.addColorStop(0.55, '#fde68a'); lg.addColorStop(1, 'rgba(253,230,138,0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(0, -34, 64, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef3c7'; _drawRoundedRect(ctx, -30, -64, 60, 56, 8); ctx.fill();
      } else if (key === 'karpet_premium') {
        ctx.translate(160, 128);
        ctx.fillStyle = '#3d3935'; ctx.beginPath(); ctx.moveTo(-110, -28); ctx.lineTo(110, -28); ctx.lineTo(128, 44); ctx.lineTo(-128, 44); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#d9cfc0'; ctx.beginPath(); ctx.moveTo(-98, -20); ctx.lineTo(98, -20); ctx.lineTo(112, 36); ctx.lineTo(-112, 36); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#8c6239'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-64, 8); ctx.lineTo(64, 8); ctx.stroke();
      } else if (key === 'sprei_premium') {
        ctx.translate(160, 126);
        ctx.fillStyle = '#efeae0'; _drawRoundedRect(ctx, -88, -32, 176, 82, 12); ctx.fill();
        ctx.fillStyle = '#6f8769'; _drawRoundedRect(ctx, -88, 4, 176, 46, 10); ctx.fill();
        ctx.fillStyle = '#faf7f2'; _drawRoundedRect(ctx, -74, -44, 64, 28, 8); ctx.fill();
        _drawRoundedRect(ctx, 10, -44, 64, 28, 8); ctx.fill();
      } else if (key === 'rak_buku_dinding') {
        ctx.translate(160, 128);
        // Subtle wall shadow under shelf
        ctx.fillStyle = 'rgba(72, 56, 38, 0.14)';
        _drawRoundedRect(ctx, -96, 16, 192, 12, 4); ctx.fill();
        // Brackets
        ctx.fillStyle = '#4a433b';
        ctx.fillRect(-72, 10, 10, 26); ctx.fillRect(62, 10, 10, 26);
        // Floating oak plank
        const wg = ctx.createLinearGradient(-102, 0, 102, 16);
        wg.addColorStop(0, '#c2925e'); wg.addColorStop(0.5, '#a87846'); wg.addColorStop(1, '#8c6135');
        ctx.fillStyle = wg; _drawRoundedRect(ctx, -102, -4, 204, 18, 4); ctx.fill();
        // Books
        ctx.fillStyle = '#4c7566'; _drawRoundedRect(ctx, -78, -62, 22, 58, 2); ctx.fill();
        ctx.fillStyle = '#b95a3a'; _drawRoundedRect(ctx, -53, -52, 19, 48, 2); ctx.fill();
        ctx.fillStyle = '#d4b483'; _drawRoundedRect(ctx, -31, -68, 24, 64, 2); ctx.fill();
        ctx.fillStyle = '#5c5347'; _drawRoundedRect(ctx, -4, -48, 17, 44, 2); ctx.fill();
        // Ceramic vase + leaf stem
        ctx.fillStyle = '#efe7da'; ctx.beginPath();
        ctx.moveTo(42, -4); ctx.quadraticCurveTo(32, -32, 48, -46); ctx.lineTo(66, -46); ctx.quadraticCurveTo(82, -32, 72, -4);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#c8bca9'; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = '#4b6e49'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(57, -46); ctx.quadraticCurveTo(54, -68, 66, -80); ctx.stroke();
        ctx.fillStyle = '#5e8859';
        ctx.beginPath(); ctx.ellipse(48, -66, 11, 5, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(68, -72, 10, 5, 0.45, 0, Math.PI * 2); ctx.fill();
      } else if (key === 'diffuser_meja') {
        ctx.translate(160, 140);
        // Mist wisps above nozzle
        ctx.strokeStyle = 'rgba(130, 158, 148, 0.48)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-4, -56); ctx.bezierCurveTo(-18, -78, 12, -92, -6, -112); ctx.stroke();
        ctx.strokeStyle = 'rgba(130, 158, 148, 0.32)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(8, -58); ctx.bezierCurveTo(22, -76, 4, -90, 14, -104); ctx.stroke();
        // Wood base coaster
        ctx.fillStyle = '#9f7348'; _drawRoundedRect(ctx, -46, 22, 92, 14, 5); ctx.fill();
        // Ceramic body
        const dg = ctx.createLinearGradient(-38, -42, 38, 22);
        dg.addColorStop(0, '#f3ede1'); dg.addColorStop(0.6, '#e5dcd0'); dg.addColorStop(1, '#cfc3b0');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.moveTo(-36, 24); ctx.quadraticCurveTo(-42, -16, -24, -40); ctx.lineTo(24, -40); ctx.quadraticCurveTo(42, -16, 36, 24);
        ctx.closePath(); ctx.fill();
        // Warm amber LED ring
        ctx.fillStyle = '#d99a4a'; _drawRoundedRect(ctx, -28, 12, 56, 5, 2.5); ctx.fill();
        // Sage ceramic cap
        ctx.fillStyle = '#4e786d'; _drawRoundedRect(ctx, -18, -50, 36, 12, 5); ctx.fill();
        ctx.fillStyle = '#2d4d45'; ctx.beginPath(); ctx.ellipse(0, -50, 6, 2.5, 0, 0, Math.PI * 2); ctx.fill();
      } else if (key === 'led_rgb') {
        ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, 320, 240);
        const r1 = ctx.createLinearGradient(30, 120, 290, 120);
        r1.addColorStop(0, '#ec4899'); r1.addColorStop(0.5, '#f59e0b'); r1.addColorStop(1, '#22c55e');
        ctx.strokeStyle = r1; ctx.lineWidth = 14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(46, 152); ctx.lineTo(274, 88); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(46, 152); ctx.lineTo(274, 88); ctx.stroke();
      } else if (key === 'warteg') {
        ctx.translate(160, 126);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 10, 92, 46, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.ellipse(-28, 4, 38, 28, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.ellipse(26, 2, 34, 22, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.ellipse(22, 24, 28, 12, 0, 0, Math.PI * 2); ctx.fill();
      } else if (key === 'mie') {
        ctx.translate(160, 124);
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(-48, -44); ctx.lineTo(48, -44); ctx.lineTo(36, 52); ctx.lineTo(-36, 52); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ea580c'; ctx.fillRect(-45, -18, 90, 34);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-50, -48, 100, 10);
      } else if (key === 'kopi') {
        ctx.translate(160, 122);
        ctx.fillStyle = '#3e2723'; _drawRoundedRect(ctx, -42, -52, 84, 104, 10); ctx.fill();
        ctx.fillStyle = '#d6bfa9'; ctx.fillRect(-30, -14, 60, 36);
        ctx.fillStyle = '#6d4c41'; ctx.beginPath(); ctx.arc(0, 4, 10, 0, Math.PI * 2); ctx.fill();
      } else if (key === 'susu') {
        ctx.translate(160, 124);
        ctx.fillStyle = '#ffffff'; _drawRoundedRect(ctx, -38, -54, 76, 108, 6); ctx.fill();
        ctx.fillStyle = '#0284c7'; ctx.fillRect(-38, -6, 76, 38);
        ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.moveTo(-38, -54); ctx.lineTo(0, -72); ctx.lineTo(38, -54); ctx.closePath(); ctx.fill();
      } else if (key === 'telur') {
        ctx.translate(160, 130);
        ctx.fillStyle = '#d6c5a9'; _drawRoundedRect(ctx, -78, 0, 156, 40, 8); ctx.fill();
        [[-38, -4], [0, -10], [38, -4]].forEach(([ex, ey]) => {
          const eg = ctx.createRadialGradient(ex - 6, ey - 10, 3, ex, ey, 28);
          eg.addColorStop(0, '#fde6c4'); eg.addColorStop(1, '#c88c52');
          ctx.fillStyle = eg; ctx.beginPath(); ctx.ellipse(ex, ey, 22, 28, 0, 0, Math.PI * 2); ctx.fill();
        });
      } else if (key === 'snack') {
        ctx.translate(160, 124);
        ctx.fillStyle = '#be123c'; _drawRoundedRect(ctx, -56, -50, 112, 100, 12); ctx.fill();
        ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.arc(0, 4, 30, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.arc(0, 10, 22, 0, Math.PI, false); ctx.fill();
      } else if (key === 'token') {
        ctx.translate(160, 124);
        ctx.fillStyle = '#fbbf24'; _drawRoundedRect(ctx, -68, -46, 136, 92, 10); ctx.fill();
        ctx.fillStyle = '#18181b'; ctx.fillRect(-54, -22, 108, 30);
        ctx.fillStyle = '#86efac'; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center';
        ctx.fillText('10.0 kWh', 0, -1);
        ctx.fillStyle = '#78350f'; ctx.font = 'bold 13px sans-serif';
        ctx.fillText('PRABAYAR PLN', 0, 30);
      } else {
        // Unique deterministic studio object for any legacy/extra item
        const hue = seed % 360;
        ctx.translate(160, 124);
        ctx.fillStyle = `hsl(${hue}, 38%, 42%)`;
        _drawRoundedRect(ctx, -58, -48, 116, 96, 12); ctx.fill();
        ctx.fillStyle = `hsl(${hue}, 42%, 68%)`;
        _drawRoundedRect(ctx, -40, -30, 80, 60, 8); ctx.fill();
      }
      ctx.restore();

      const url = c.toDataURL('image/png');
      _STUDIO_THUMB_CACHE[key] = url;
      return url;
    }

    const KOSMART_CAROUSEL_BANNERS = [
      {
        id: 'setup', kicker: 'Promo Setup Impian', title: 'Upgrade PC & Aksesoris Kerja',
        sub: 'RAM 16GB, SSD NVMe, CPU Midrange & GPU — bonus bayaran hingga +45%',
        cta: 'Lihat Hardware', cat: 'hardware', palette: ['#27272a', '#52525b', '#ea580c']
      },
      {
        id: 'cozy', kicker: 'Kamar Makin Cozy', title: 'Koleksi Interior Japandi',
        sub: 'Karpet premium, sprei sage-cream, tanaman & kursi ergonomis',
        cta: 'Lihat Dekorasi', cat: 'decor', palette: ['#6b5a45', '#a39074', '#5b6b4f']
      },
      {
        id: 'hemat', kicker: 'Hemat Tanggal Tua', title: 'Paket Kenyang Anak Kos',
        sub: 'Nasi Padang Rendang, Mi Cup & stok cepat antar ke pintu kamar',
        cta: 'Belanja Dapur', cat: 'pantry', palette: ['#7c2d12', '#c2410c', '#f59e0b']
      },
      {
        id: 'dapur', kicker: 'Promo Peralatan & Kulkas', title: 'Stok Dingin & Kopi Pagi',
        sub: 'Susu UHT, telur segar & camilan tahan lama selama listrik menyala',
        cta: 'Isi Kulkas', cat: 'fridge', palette: ['#3f3f46', '#15803d', '#86efac']
      }
    ];

    window.NOTA_PC_BANNERS = {"setup": "./game-assets/images/img_28cba62854650d.webp", "cozy": "./game-assets/images/img_09e0c9f1d11a45.webp", "hemat": "./game-assets/images/img_57b303fb29532e.webp", "dapur": "./game-assets/images/img_e74d1c192e4bc5.webp"};
    function getEditorialBannerUrl(banner) {
      if (banner && typeof window !== 'undefined' && window.NOTA_PC_BANNERS && window.NOTA_PC_BANNERS[banner.id]) {
        return window.NOTA_PC_BANNERS[banner.id];
      }
      if (_STUDIO_BANNER_CACHE[banner.id]) return _STUDIO_BANNER_CACHE[banner.id];
      const c = document.createElement('canvas');
      c.width = 960; c.height = 310;
      const ctx = c.getContext('2d');
      const [c1, c2, acc] = banner.palette;
      const g = ctx.createLinearGradient(0, 0, 960, 310);
      g.addColorStop(0, c1); g.addColorStop(0.62, c2); g.addColorStop(1, acc);
      ctx.fillStyle = g; ctx.fillRect(0, 0, 960, 310);

      // Clean continuous tonal backdrop — zero placeholder circles or dot artifacts

      // Composite real studio product thumbnails into banner right side!
      const ids = banner.id === 'setup' ? ['gpu_entry','kb_mech','cpu_midrange']
        : banner.id === 'cozy' ? ['ergo_chair','tanaman_hias','lampu_dekoratif']
        : banner.id === 'hemat' ? ['warteg','mie','kopi']
        : ['susu','telur','snack'];
      ids.forEach((pid, idx) => {
        const img = new Image();
        img.src = getProductThumbUrl(pid);
        ctx.save();
        ctx.translate(605 + idx * 112, 162 + (idx === 1 ? -18 : 12));
        ctx.rotate((idx - 1) * 0.08);
        ctx.fillStyle = '#faf9f6';
        ctx.shadowColor = 'rgba(0,0,0,0.22)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
        _drawRoundedRect(ctx, -64, -50, 128, 100, 8); ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.clip();
        if (img.complete) ctx.drawImage(img, -64, -50, 128, 100);
        ctx.restore();
      });

      const url = c.toDataURL('image/jpeg', 0.86);
      _STUDIO_BANNER_CACHE[banner.id] = url;
      return url;
    }

    function getKosOsWallpaperUrl() {
      if (_KOSOS_WALLPAPER_CACHE) return _KOSOS_WALLPAPER_CACHE;
      const c = document.createElement('canvas');
      c.width = 1280; c.height = 720;
      const ctx = c.getContext('2d');

      // 1. Soft morning/dusk natural sky (muted sage-blue zenith -> warm apricot horizon)
      const sky = ctx.createLinearGradient(0, 0, 0, 490);
      sky.addColorStop(0, '#5E727D');
      sky.addColorStop(0.38, '#8E999B');
      sky.addColorStop(0.72, '#D7BFA8');
      sky.addColorStop(1, '#F1D8BE');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 1280, 490);

      // 2. Soft low sun & atmospheric glow
      const sun = ctx.createRadialGradient(860, 340, 18, 860, 340, 290);
      sun.addColorStop(0, 'rgba(255, 246, 224, 0.92)');
      sun.addColorStop(0.28, 'rgba(248, 220, 186, 0.42)');
      sun.addColorStop(1, 'rgba(248, 220, 186, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(480, 40, 760, 450);

      // 3. Soft drifting cloud wisps
      ctx.fillStyle = 'rgba(255, 248, 238, 0.22)';
      [[260, 170, 170, 22], [590, 130, 210, 18], [1020, 195, 160, 16]].forEach(([cx, cy, rx, ry]) => {
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
      });

      // 4. Layered misty mountain ranges
      const drawRidge = (pts, color) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.lineTo(1280, 500); ctx.lineTo(0, 500); ctx.closePath(); ctx.fill();
      };
      drawRidge([[0,385],[180,315],[340,360],[540,295],[720,348],[930,305],[1120,355],[1280,320]], '#988F88');
      drawRidge([[0,420],[140,372],[310,405],[480,352],[670,398],[880,360],[1080,402],[1280,368]], '#79746D');

      // Warm mist band between mid and near ridges
      const mist = ctx.createLinearGradient(0, 385, 0, 470);
      mist.addColorStop(0, 'rgba(241, 224, 204, 0)');
      mist.addColorStop(0.55, 'rgba(241, 224, 204, 0.42)');
      mist.addColorStop(1, 'rgba(241, 224, 204, 0.1)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, 385, 1280, 85);

      drawRidge([[0,455],[210,418],[420,446],[650,428],[840,452],[1060,414],[1280,442]], '#585A52');

      // 5. Calm reflective lake mirroring sky & low sun
      const lake = ctx.createLinearGradient(0, 480, 0, 720);
      lake.addColorStop(0, '#D4BDA7');
      lake.addColorStop(0.28, '#8E8E87');
      lake.addColorStop(0.7, '#585E5A');
      lake.addColorStop(1, '#393E3B');
      ctx.fillStyle = lake;
      ctx.fillRect(0, 480, 1280, 240);

      // Subtle sun reflection shimmer lines on water
      ctx.fillStyle = 'rgba(255, 244, 220, 0.24)';
      for (let i = 0; i < 16; i++) {
        const y = 492 + i * 11;
        const w = 130 - i * 5 + Math.sin(i * 1.9) * 18;
        ctx.fillRect(860 - w / 2, y, Math.max(16, w), 2.5);
      }

      // 6. Foreground pine/cypress tree silhouettes framing left & right edges
      const drawPine = (x, baseY, h, w) => {
        ctx.fillStyle = '#2A2F2A';
        ctx.fillRect(x - 2.5, baseY - h * 0.22, 5, h * 0.22);
        for (let t = 0; t < 4; t++) {
          const ty = baseY - h * (0.2 + t * 0.2);
          const tw = w * (1 - t * 0.22);
          ctx.beginPath();
          ctx.moveTo(x, ty - h * 0.28);
          ctx.lineTo(x - tw, ty);
          ctx.lineTo(x + tw, ty);
          ctx.closePath();
          ctx.fill();
        }
      };
      ctx.fillStyle = '#2A2F2A';
      ctx.beginPath(); ctx.moveTo(0, 625); ctx.quadraticCurveTo(130, 595, 260, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(1280, 615); ctx.quadraticCurveTo(1140, 590, 990, 720); ctx.lineTo(1280, 720); ctx.closePath(); ctx.fill();
      drawPine(42, 620, 92, 24);
      drawPine(86, 615, 118, 28);
      drawPine(132, 625, 76, 20);
      drawPine(1168, 620, 88, 22);
      drawPine(1214, 612, 124, 30);
      drawPine(1254, 622, 95, 24);

      _KOSOS_WALLPAPER_CACHE = c.toDataURL('image/jpeg', 0.88);
      return _KOSOS_WALLPAPER_CACHE;
    }

    let _kmCarouselIdx = 0;

    // v12.2 SMARTPHONE SCROLL CONTAINMENT & ACTIVE CHIP AUTO-SCROLL
    (function initPhoneScrollGuard() {
      const wrap = document.getElementById('gta-phone-wrap');
      if (!wrap) return;
      ['wheel', 'touchmove', 'pointerdown'].forEach(evtName => {
        wrap.addEventListener(evtName, (e) => { e.stopPropagation(); }, { passive: true });
      });
      wrap.addEventListener('click', (e) => {
        const chip = e.target && e.target.closest ? e.target.closest('.km-chip, [data-km-cat]') : null;
        if (chip && typeof chip.scrollIntoView === 'function') {
          try { chip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); } catch (_) {}
        }
      });
    })();

    if (typeof window !== 'undefined') setTimeout(() => { try { applyV121VisualEnhancements(); } catch (_) {} }, 120);
    function initKosMartCarousel() {
      const track = document.getElementById('km-pc-car-track');
      const dots = document.getElementById('km-pc-car-dots');
      if (!track || !dots) return;
      track.innerHTML = KOSMART_CAROUSEL_BANNERS.map((b, i) => `
        <div class="km-car-slide" style="background-image:url('${getEditorialBannerUrl(b)}')">
          <div class="km-car-scrim"></div>
          <div class="km-car-content">
            <span class="km-car-kicker">${b.kicker}</span>
            <h3 class="km-car-title">${b.title}</h3>
            <span class="km-car-sub">${b.sub}</span>
            <button type="button" class="km-car-cta" data-car-go="${b.cat}">${b.cta}</button>
          </div>
        </div>`).join('');
      dots.innerHTML = KOSMART_CAROUSEL_BANNERS.map((_, i) => `<button type="button" class="km-car-dot${i === 0 ? ' active' : ''}" data-car-dot="${i}" aria-label="Slide ${i+1}"></button>`).join('');
      const goSlide = (idx) => {
        _kmCarouselIdx = (idx + KOSMART_CAROUSEL_BANNERS.length) % KOSMART_CAROUSEL_BANNERS.length;
        track.style.transform = `translateX(-${_kmCarouselIdx * 100}%)`;
        dots.querySelectorAll('.km-car-dot').forEach((d, i) => d.classList.toggle('active', i === _kmCarouselIdx));
      };
      const prev = document.getElementById('km-pc-car-prev');
      const next = document.getElementById('km-pc-car-next');
      if (prev) prev.onclick = () => goSlide(_kmCarouselIdx - 1);
      if (next) next.onclick = () => goSlide(_kmCarouselIdx + 1);
      dots.querySelectorAll('[data-car-dot]').forEach(d => d.addEventListener('click', () => goSlide(Number(d.dataset.carDot))));
      track.querySelectorAll('[data-car-go]').forEach(btn => btn.addEventListener('click', () => {
        const chip = document.querySelector(`#tab-shop [data-km-cat="${btn.dataset.carGo}"]`);
        if (chip) chip.click();
      }));
    }

    function applyV121VisualEnhancements() {
      // 1. Wallpaper KosOS 11 Pro
      const desk = document.querySelector('#modal-pc.win98-mode .win98-desktop-shell');
      if (desk) desk.style.backgroundImage = `url('${getKosOsWallpaperUrl()}')`;
      // 2. KosMart PC Carousel
      initKosMartCarousel();
      // 3. Upgrade static KosMart PC product cards with cached studio raster thumbnails
      document.querySelectorAll('#tab-shop .km-prod-card').forEach(card => {
        if (card.dataset.thumbDone) return;
        const buyBtn = card.querySelector('[data-buy]');
        const pid = buyBtn ? buyBtn.dataset.buy : 'default';
        const thumbUrl = getProductThumbUrl(pid);
        const top = card.querySelector('.km-prod-top');
        const bot = card.querySelector('.km-prod-bot');
        const name = card.querySelector('.km-prod-name')?.textContent || pid;
        const sub = card.querySelector('.km-prod-sub')?.textContent || '';
        const wrap = document.createElement('div');
        wrap.className = 'km-thumb-wrap';
        wrap.innerHTML = `<img src="${thumbUrl}" alt="${name}" loading="lazy"><span class="km-disc-pill">HEMAT</span>`;
        const pad = document.createElement('div');
        pad.className = 'km-card-pad';
        pad.innerHTML = `<div class="km-prod-name" style="font-size:13px;font-weight:800;color:#18181b;">${name}</div><div class="km-rating-row"><span class="star">&#9733;</span> 4.9 · Terjual 1rb+</div><div class="km-prod-sub" style="font-size:11px;color:#52525b;">${sub}</div>`;
        if (bot) { bot.style.marginTop = 'auto'; pad.appendChild(bot); }
        card.innerHTML = '';
        card.appendChild(wrap);
        card.appendChild(pad);
        card.dataset.thumbDone = '1';
      });
      // 4. KosPlay landscape cover artwork
      const kpHero = document.querySelector('#tab-fun .kp-hero');
      if (kpHero) kpHero.style.backgroundImage = `linear-gradient(90deg, rgba(17,17,17,0.88), rgba(17,17,17,0.45)), url('${getEditorialBannerUrl(KOSMART_CAROUSEL_BANNERS[0])}')`;
      document.querySelectorAll('#tab-fun .kp-cover').forEach((cov, idx) => {
        const b = KOSMART_CAROUSEL_BANNERS[(idx + 1) % KOSMART_CAROUSEL_BANNERS.length];
        cov.style.backgroundImage = `linear-gradient(180deg, rgba(17,17,17,0.18), rgba(17,17,17,0.85)), url('${getEditorialBannerUrl(b)}')`;
      });
    }

    // =========================================================================
    // v12 LIFESTYLE & EQUIPMENT — CENTRALIZED CATALOG, CAPS, COMFORT & SLOTS
    // =========================================================================
    const EQUIPMENT_CATALOG = [
      // HARDWARE PC (6 wajib)
      {
        id: 'ram_16gb', cat: 'hardware', slot: 'ram', name: 'RAM 16GB',
        price: 350000, comfort: 0, payBonus: 0.10, timeReduce: 0.06, energyReduce: 0, extraKwh: 0.002,
        benefit: '+10% Bayaran · -6% Durasi · +0.002 kWh/s',
        desc: 'Dual-channel DDR4 16GB agar multitasking proyek freelance lancar.'
      },
      {
        id: 'ssd_512gb', cat: 'hardware', slot: 'storage', name: 'SSD 512GB',
        price: 450000, comfort: 0, payBonus: 0.08, timeReduce: 0.10, energyReduce: 0, extraKwh: 0.001,
        benefit: '+8% Bayaran · -10% Durasi · +0.001 kWh/s',
        desc: 'NVMe PCIe Gen3 untuk loading file desain & render jauh lebih cepat.'
      },
      {
        id: 'cpu_midrange', cat: 'hardware', slot: 'cpu', name: 'CPU Midrange',
        price: 1250000, comfort: 0, payBonus: 0.18, timeReduce: 0.12, energyReduce: 0, extraKwh: 0.006,
        benefit: '+18% Bayaran · -12% Durasi · +0.006 kWh/s',
        desc: 'Prosesor 6-core modern untuk compile & editing berat (daya PC naik).'
      },
      {
        id: 'gpu_entry', cat: 'hardware', slot: 'gpu', name: 'GPU Entry',
        price: 1500000, comfort: 0, payBonus: 0.22, timeReduce: 0.14, energyReduce: 0, extraKwh: 0.009,
        benefit: '+22% Bayaran · -14% Durasi · +0.009 kWh/s',
        desc: 'Kartu grafis dedicated untuk proyek visual & 3D (daya PC naik proporsional).'
      },
      {
        id: 'kb_mech', cat: 'hardware', slot: 'keyboard', name: 'Keyboard Mechanical',
        price: 250000, comfort: 0, payBonus: 0.05, timeReduce: 0, energyReduce: 0.08, extraKwh: 0,
        benefit: '+5% Bayaran · -8% Energi Kerja',
        desc: 'Switch tactile nyaman, mengurangi pegal jari saat lembur ngetik.'
      },
      {
        id: 'mouse_ergo', cat: 'hardware', slot: 'mouse', name: 'Mouse Ergonomis',
        price: 175000, comfort: 0, payBonus: 0.04, timeReduce: 0, energyReduce: 0.10, extraKwh: 0,
        benefit: '+4% Bayaran · -10% Energi Kerja',
        desc: 'Desain vertikal anti-pegal pergelangan tangan saat desain presisi.'
      },
      // FURNITUR (1 wajib)
      {
        id: 'ergo_chair', cat: 'furniture', slot: 'ergo_chair', name: 'Kursi Ergonomis',
        price: 850000, comfort: 22, payBonus: 0, timeReduce: 0, energyReduce: 0.08, extraKwh: 0,
        benefit: '+22 Comfort · -8% Energi Kerja',
        desc: 'Kursi mesh lumbar support & headrest bergaya studio Japandi.'
      },
      // DEKORASI KAMAR (6 wajib)
      {
        id: 'tanaman_hias', cat: 'decor', slot: 'tanaman_hias', name: 'Tanaman Hias',
        price: 35000, comfort: 7, payBonus: 0, timeReduce: 0, energyReduce: 0, extraKwh: 0,
        benefit: '+7 Comfort Kamar',
        desc: 'Pot keramik matte krem dengan tanaman indoor hijau di sudut meja.'
      },
      {
        id: 'poster_dinding', cat: 'decor', slot: 'poster_dinding', name: 'Poster Dinding',
        price: 45000, comfort: 8, payBonus: 0, timeReduce: 0, energyReduce: 0, extraKwh: 0,
        benefit: '+8 Comfort Kamar',
        desc: 'Cetakan seni botanikal minimalis berbingkai kayu oak di dinding kanan.'
      },
      {
        id: 'lampu_dekoratif', cat: 'decor', slot: 'lampu_dekoratif', name: 'Lampu Dekoratif',
        price: 85000, comfort: 10, payBonus: 0, timeReduce: 0, energyReduce: 0, extraKwh: 0,
        benefit: '+10 Comfort Kamar',
        desc: 'Lampu lantai linen hangat (emissive ringan, hemat performa GPU).'
      },
      {
        id: 'karpet_premium', cat: 'decor', slot: 'karpet_premium', name: 'Karpet Premium',
        price: 150000, comfort: 12, payBonus: 0, timeReduce: 0, energyReduce: 0, extraKwh: 0,
        benefit: '+12 Comfort Kamar',
        desc: 'Karpet tenun oatmeal Japandi lembut di sisi kasur.'
      },
      {
        id: 'sprei_premium', cat: 'decor', slot: 'sprei_premium', name: 'Sprei Premium',
        price: 175000, comfort: 13, payBonus: 0, timeReduce: 0, energyReduce: 0, extraKwh: 0,
        benefit: '+13 Comfort Kamar',
        desc: 'Set selimut sage-cream & bantal aksen bertekstur rapi di kasur.'
      },
      {
        id: 'led_rgb', cat: 'decor', slot: 'led_rgb', name: 'LED Ambient Hangat',
        price: 200000, comfort: 14, payBonus: 0, timeReduce: 0, energyReduce: 0, extraKwh: 0,
        benefit: '+14 Comfort Kamar',
        desc: 'Strip LED amber-sand hangat di belakang meja kerja (selaras Japandi, hemat GPU).'
      },
      {
        id: 'rak_buku_dinding', cat: 'decor', slot: 'rak_buku_dinding', name: 'Rak Buku Dinding',
        price: 115000, comfort: 10, payBonus: 0, timeReduce: 0, energyReduce: 0, extraKwh: 0,
        benefit: '+10 Comfort Kamar',
        desc: 'Rak dinding kayu oak melayang dengan buku & vas keramik kecil.'
      },
      {
        id: 'diffuser_meja', cat: 'decor', slot: 'diffuser_meja', name: 'Diffuser Aroma Terapi',
        price: 65000, comfort: 8, payBonus: 0, timeReduce: 0, energyReduce: 0, extraKwh: 0,
        benefit: '+8 Comfort Kamar',
        desc: 'Diffuser keramik matte dengan cincin cahaya amber lembut di meja kerja.'
      }
    ]; G.EQUIPMENT_CATALOG = EQUIPMENT_CATALOG;

    const EQ_CAPS = {
      payBonus: 0.45,     // maks +45% bayaran dari hardware terpasang
      timeReduce: 0.30,   // maks -30% durasi proyek
      energyReduce: 0.25  // maks -25% energi kerja (gabungan hardware + comfort)
    };

    const EQUIPMENT_STATUS_LABEL = {
      available: 'Belum Dibeli',
      pending:   'Dalam Pengiriman',
      owned:     'Dimiliki',
      installed: 'Terpasang'
    }; G.EQUIPMENT_STATUS_LABEL = EQUIPMENT_STATUS_LABEL;

    function getEquipmentSpec(id) {
      return EQUIPMENT_CATALOG.find(item => item.id === id) || null;
    }

    function ensureEquipmentState() {
      if (!G.sim.equipment) G.sim.equipment = {};
      EQUIPMENT_CATALOG.forEach(spec => {
        if (!G.sim.equipment[spec.id]) {
          G.sim.equipment[spec.id] = { owned: false, installed: false };
        }
      });
    }

    function isEquipmentInTransit(id) {
      const targetKey = 'eq:' + id;
      if (typeof G.deliverySystem !== 'undefined') {
        if (G.deliverySystem.pending && G.deliverySystem.pending.some(o => o.item === targetKey)) return true;
        if (G.deliverySystem.parcels && G.deliverySystem.parcels.some(p => p.item === targetKey)) return true;
      }
      return false;
    }

    function getEquipmentStatus(id) {
      ensureEquipmentState();
      const st = G.sim.equipment[id];
      if (st && st.owned) return st.installed ? 'installed' : 'owned';
      if (isEquipmentInTransit(id)) return 'pending';
      return 'available';
    }

    function getRoomComfortBreakdown() {
      ensureEquipmentState();
      let legacyDecorPts = 0;
      DECOR_CATALOG.forEach(d => {
        if (G.sim.decor && G.sim.decor[d.id] && G.sim.decor[d.id].placed) legacyDecorPts += d.comfort;
      });
      let furnPts = 0;
      let decorPts = legacyDecorPts;
      EQUIPMENT_CATALOG.forEach(spec => {
        const st = G.sim.equipment[spec.id];
        if (!st || !st.installed) return;
        if (spec.cat === 'furniture') furnPts += spec.comfort;
        else if (spec.cat === 'decor') decorPts += spec.comfort;
      });
      const cleanRaw = typeof G.sim.cleanliness === 'number' ? G.sim.cleanliness : 100;
      const cleanPts = Math.round(Math.max(0, Math.min(100, cleanRaw)) * 0.20);
      const total = Math.max(0, Math.min(100, furnPts + decorPts + cleanPts));
      const moodRegenPerMin = Number(((total / 100) * 0.28).toFixed(2));
      const energyEfficiency = Number(((total / 100) * 0.10).toFixed(3));
      return { furnPts, decorPts, cleanPts, total, moodRegenPerMin, energyEfficiency };
    }

    function getHardwareStats() {
      ensureEquipmentState();
      let rawPay = 0;
      let rawTime = 0;
      let rawEnergy = 0;
      let extraKwhPerSec = 0;
      const activeSlots = {};
      EQUIPMENT_CATALOG.forEach(spec => {
        const st = G.sim.equipment[spec.id];
        if (!st || !st.installed) return;
        rawPay += spec.payBonus || 0;
        rawTime += spec.timeReduce || 0;
        rawEnergy += spec.energyReduce || 0;
        extraKwhPerSec += spec.extraKwh || 0;
        activeSlots[spec.slot] = spec;
      });
      const comfortBonusEnergy = getRoomComfortBreakdown().energyEfficiency;
      return {
        payBonus: Math.min(EQ_CAPS.payBonus, rawPay),
        rawPayBonus: rawPay,
        timeReduce: Math.min(EQ_CAPS.timeReduce, rawTime),
        rawTimeReduce: rawTime,
        energyReduce: Math.min(EQ_CAPS.energyReduce, rawEnergy + comfortBonusEnergy),
        rawEnergyReduce: rawEnergy + comfortBonusEnergy,
        extraKwhPerSec: Number(extraKwhPerSec.toFixed(4)),
        activeSlots
      };
    }

    const eqSlotMeshes = {}; G.eqSlotMeshes = eqSlotMeshes;
    function getRoomComfortScore() {
      return getRoomComfortBreakdown().total;
    }

    const roomUpgradeMeshes = {
      pcLv2: null, pcLv3: null,
      bedLv2: null, bedLv3: null,
      coffeeLv2: null,
      decor: {},
      vinylDisc: null
    };
    const springPopAnims = [];
    const upgradeSparkles = [];

    function triggerSpringPop(obj3d) {
      if (!obj3d) return;
      obj3d.visible = true;
      obj3d.scale.setScalar(0.02);
      const existing = springPopAnims.find(a => a.obj === obj3d);
      if (existing) {
        existing.x = 0.02; existing.v = 0;
      } else {
        springPopAnims.push({ obj: obj3d, x: 0.02, v: 0, stiffness: 220, damping: 14 });
      }
      const wPos = new THREE.Vector3();
      obj3d.getWorldPosition(wPos);
      spawnUpgradeSparkles(wPos);
    }

    function spawnUpgradeSparkles(worldPos) {
      const geo = new THREE.SphereGeometry(0.016, 6, 6);
      for (let i = 0; i < 14; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xfbbf24 : 0x34d399,
          transparent: true,
          opacity: 0.95
        });
        const m = new THREE.Mesh(geo, mat);
        const ang = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
        const rad = 0.08 + Math.random() * 0.24;
        m.position.set(
          worldPos.x + Math.cos(ang) * rad,
          worldPos.y + 0.12 + Math.random() * 0.25,
          worldPos.z + Math.sin(ang) * rad
        );
        G.scene.add(m);
        upgradeSparkles.push({
          mesh: m,
          vx: Math.cos(ang) * (0.28 + Math.random() * 0.28),
          vy: 0.55 + Math.random() * 0.55,
          vz: Math.sin(ang) * (0.28 + Math.random() * 0.28),
          life: 0,
          maxLife: 0.72 + Math.random() * 0.28
        });
      }
    }

    function playUpgradeInstallSfx() {
      if (!G.sim.soundOn) return;
      G.playTone(523.25, 0.08, 'triangle', 0.065);
      setTimeout(() => G.playTone(659.25, 0.09, 'triangle', 0.065), 75);
      setTimeout(() => G.playTone(783.99, 0.11, 'sine', 0.07), 150);
      setTimeout(() => G.playTone(1046.5, 0.18, 'sine', 0.075), 230);
    }

    function makeArtPosterTexture(styleIdx) {
      const c = document.createElement('canvas');
      c.width = 256; c.height = 340;
      const g = c.getContext('2d');
      g.fillStyle = '#f6f2ea';
      g.fillRect(0, 0, 256, 340);
      if (styleIdx === 0) {
        // Japandi Rising Sun & Warm Dunes
        g.fillStyle = '#e08e52';
        g.beginPath(); g.arc(128, 128, 46, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#b4532a';
        g.beginPath(); g.moveTo(0, 260); g.quadraticCurveTo(90, 175, 195, 240); g.lineTo(256, 210); g.lineTo(256, 340); g.lineTo(0, 340); g.closePath(); g.fill();
        g.fillStyle = '#7c341d';
        g.beginPath(); g.moveTo(0, 290); g.quadraticCurveTo(150, 225, 256, 285); g.lineTo(256, 340); g.lineTo(0, 340); g.closePath(); g.fill();
      } else if (styleIdx === 1) {
        // Minimalist Sage Botanical Stem
        g.strokeStyle = '#3f5f47'; g.lineWidth = 5; g.lineCap = 'round';
        g.beginPath(); g.moveTo(128, 295); g.quadraticCurveTo(122, 175, 134, 62); g.stroke();
        g.fillStyle = '#5a7d60';
        for (let k = 0; k < 6; k++) {
          const ly = 245 - k * 32;
          const side = k % 2 === 0 ? -1 : 1;
          g.save(); g.translate(128, ly); g.rotate(side * 0.65);
          g.beginPath(); g.ellipse(side * 28, 0, 30, 13, 0, 0, Math.PI * 2); g.fill();
          g.restore();
        }
      } else {
        // Bauhaus Warm Arch & Sun
        g.fillStyle = '#d97736';
        g.beginPath(); g.arc(128, 230, 74, Math.PI, 0); g.lineTo(202, 295); g.lineTo(54, 295); g.closePath(); g.fill();
        g.fillStyle = '#f6f2ea';
        g.beginPath(); g.arc(128, 238, 42, Math.PI, 0); g.lineTo(170, 295); g.lineTo(86, 295); g.closePath(); g.fill();
        g.fillStyle = '#27272a';
        g.beginPath(); g.arc(128, 102, 24, 0, Math.PI * 2); g.fill();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function buildRoomUpgradeMeshes() {
      // --- 1. PC LV.2: Broadcast Condenser Mic Arm + Warm Monitor Lightbar ---
      const pcLv2 = new THREE.Group();
      const matBlackAnod = new THREE.MeshStandardMaterial({ color: 0x1c1d21, roughness: 0.35, metalness: 0.72 });
      const matAmberEmit = new THREE.MeshStandardMaterial({ color: 0xffd28a, emissive: 0xffa94d, emissiveIntensity: 1.5, roughness: 0.2 });
      // Boom arm clamp on left rear edge of deskGroup
      const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.045, 0.065), matBlackAnod);
      clamp.position.set(-0.62, G.DESK_SURFACE_Y + 0.022, -0.26);
      const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.42, 8), matBlackAnod);
      arm1.position.set(-0.56, G.DESK_SURFACE_Y + 0.22, -0.22);
      arm1.rotation.z = -0.26;
      const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 8), matBlackAnod);
      arm2.position.set(-0.38, G.DESK_SURFACE_Y + 0.39, -0.10);
      arm2.rotation.z = 1.22;
      arm2.rotation.y = 0.48;
      const micBody = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.115, 14), matBlackAnod);
      micBody.position.set(-0.26, G.DESK_SURFACE_Y + 0.33, 0.01);
      micBody.rotation.z = 0.25;
      const micGrill = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), new THREE.MeshStandardMaterial({ color: 0x52525b, roughness: 0.4, metalness: 0.85 }));
      micGrill.position.set(-0.275, G.DESK_SURFACE_Y + 0.388, 0.01);
      // Monitor Lightbar centered above main monitor
      const lightBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.56, 12), matBlackAnod);
      lightBar.rotation.z = Math.PI / 2;
      lightBar.position.set(-0.08, G.DESK_SURFACE_Y + 0.585, -0.205);
      const lightDiff = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.006, 0.014), matAmberEmit);
      lightDiff.position.set(-0.08, G.DESK_SURFACE_Y + 0.574, -0.198);
      const deskBarLight = new THREE.PointLight(0xffb86b, 0.85, 2.1, 1.8);
      deskBarLight.position.set(-0.08, G.DESK_SURFACE_Y + 0.52, -0.05);
      pcLv2.add(clamp, arm1, arm2, micBody, micGrill, lightBar, lightDiff, deskBarLight);
      pcLv2.visible = false;
      G.deskGroup.add(pcLv2);
      roomUpgradeMeshes.pcLv2 = pcLv2;

      // --- 2. PC LV.3: OLED Stream Deck + Headphone Stand + Under-Desk Bias Light ---
      const pcLv3 = new THREE.Group();
      const deckBase = new THREE.Mesh(createRoundedBox(0.115, 0.045, 0.082, 0.008, 2), matBlackAnod);
      deckBase.position.set(-0.46, G.DESK_SURFACE_Y + 0.024, 0.14);
      deckBase.rotation.x = 0.38;
      deckBase.rotation.y = 0.22;
      const keyColors = [0x34d399, 0xf59e0b, 0x38bdf8, 0xf472b6, 0xa78bfa, 0xfbbf24];
      for (let ki = 0; ki < 6; ki++) {
        const kr = Math.floor(ki / 3), kc = ki % 3;
        const kMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.024, 0.006, 0.022),
          new THREE.MeshBasicMaterial({ color: keyColors[ki] })
        );
        kMesh.position.set((kc - 1) * 0.032, 0.024, (kr - 0.5) * 0.028);
        deckBase.add(kMesh);
      }
      // Walnut & Brass Headphone Stand + Over-Ear Headphones on right rear of desk
      const hpStand = new THREE.Group();
      hpStand.position.set(0.58, G.DESK_SURFACE_Y, -0.18);
      const hpBase = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.016, 18), G.matWalnut);
      hpBase.position.y = 0.008;
      const hpStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.24, 10), G.matBrass);
      hpStem.position.y = 0.125;
      const hpBand = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.011, 10, 20, Math.PI), matBlackAnod);
      hpBand.position.y = 0.18;
      const matCushion = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.78 });
      [-0.072, 0.072].forEach(hx => {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 14), matCushion);
        cup.rotation.z = Math.PI / 2;
        cup.position.set(hx, 0.155, 0);
        hpStand.add(cup);
      });
      hpStand.add(hpBase, hpStem, hpBand);
      // Architectural Warm Amber Bias Light along rear underside of desk
      const biasBar = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.012, 0.012), matAmberEmit);
      biasBar.position.set(0, G.DESK_SURFACE_Y - 0.042, -0.34);
      const biasGlow = new THREE.PointLight(0xff9f43, 0.95, 2.6, 1.8);
      biasGlow.position.set(0, G.DESK_SURFACE_Y - 0.12, -0.28);
      pcLv3.add(deckBase, hpStand, biasBar, biasGlow);
      pcLv3.visible = false;
      G.deskGroup.add(pcLv3);
      roomUpgradeMeshes.pcLv3 = pcLv3;

      // --- 3. BED LV.2: Tailored Boutique Accent Runner + 2 Side Bolster Cushions (Zero Clipping!) ---
      const bedLv2 = new THREE.Group();
      const matThrow = new THREE.MeshStandardMaterial({ color: 0x9e5438, roughness: 0.90 });
      const matSagePillow = new THREE.MeshStandardMaterial({ color: 0x6b7f6e, roughness: 0.88 });
      const throwTop = new THREE.Mesh(createRoundedBox(1.84, 0.022, 0.26, 0.010, 3), matThrow);
      throwTop.position.set(0, 0.652, 0.72);
      const throwDropL = new THREE.Mesh(createRoundedBox(0.022, 0.22, 0.25, 0.008, 2), matThrow);
      throwDropL.position.set(-0.985, 0.52, 0.72);
      const throwDropR = new THREE.Mesh(createRoundedBox(0.022, 0.22, 0.25, 0.008, 2), matThrow);
      throwDropR.position.set(0.985, 0.52, 0.72);
      [-0.68, 0.68].forEach(px => {
        const cush = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.34, 16), matSagePillow);
        cush.rotation.x = Math.PI / 2;
        cush.position.set(px, 0.685, -0.46);
        bedLv2.add(cush);
      });
      bedLv2.add(throwTop, throwDropL, throwDropR);
      bedLv2.visible = false;
      G.bedGroup.add(bedLv2);
      roomUpgradeMeshes.bedLv2 = bedLv2;

      // --- 4. BED LV.3: Brushed-Brass Headboard Halo Shelf + Warm Cove LED + Diffuser ---
      const bedLv3 = new THREE.Group();
      const haloShelf = new THREE.Mesh(createRoundedBox(1.88, 0.028, 0.14, 0.008, 2), G.matWalnut);
      haloShelf.position.set(0, 1.26, -1.03);
      const haloTrim = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.008, 0.014), G.matBrass);
      haloTrim.position.set(0, 1.26, -0.958);
      const haloLed = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.010, 0.012), matAmberEmit);
      haloLed.position.set(0, 1.242, -1.04);
      const haloLight = new THREE.PointLight(0xffb45e, 1.1, 3.4, 1.8);
      haloLight.position.set(0, 1.18, -0.82);
      // Ceramic Aroma Diffuser on top of headboard shelf
      const diffBody = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 0.11, 16), new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.42 }));
      diffBody.position.set(0.68, 1.33, -1.02);
      const diffRing = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.004, 8, 16), matAmberEmit);
      diffRing.rotation.x = Math.PI / 2;
      diffRing.position.set(0.68, 1.30, -1.02);
      bedLv3.add(haloShelf, haloTrim, haloLed, haloLight, diffBody, diffRing);
      bedLv3.visible = false;
      G.bedGroup.add(bedLv3);
      roomUpgradeMeshes.bedLv3 = bedLv3;

      // --- 5. COFFEE LV.2: Single-Dose Burr Grinder + Copper Gooseneck Kettle ---
      const coffeeLv2 = new THREE.Group();
      coffeeLv2.position.set(-2.40, 0.923, 3.56);
      const grBase = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.074, 0.020, 18), matBlackAnod);
      grBase.position.set(0, 0.010, 0);
      const grBody = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 0.21, 18), matBlackAnod);
      grBody.position.set(-0.01, 0.115, 0);
      grBody.rotation.z = -0.10;
      const grDial = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.018, 18), new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.25, metalness: 0.85 }));
      grDial.position.set(-0.02, 0.215, 0);
      const grLid = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.042, 0.032, 16), G.matWalnut);
      grLid.position.set(-0.022, 0.242, 0);
      const dosingCup = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.024, 0.065, 14), G.matWalnut);
      dosingCup.position.set(0.045, 0.048, 0);
      // Copper Gooseneck Kettle beside grinder
      const matCopper = new THREE.MeshStandardMaterial({ color: 0xc87448, roughness: 0.24, metalness: 0.82 });
      const ketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.066, 0.135, 18), matCopper);
      ketBody.position.set(0.02, 0.068, 0.20);
      const ketLid = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.018, 12), G.matWalnut);
      ketLid.position.set(0.02, 0.144, 0.20);
      const ketSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.008, 0.11, 8), matCopper);
      ketSpout.position.set(0.02, 0.088, 0.125);
      ketSpout.rotation.x = -0.58;
      coffeeLv2.add(grBase, grBody, grDial, grLid, dosingCup, ketBody, ketLid, ketSpout);
      coffeeLv2.visible = false;
      G.kitchenGroup.add(coffeeLv2);
      roomUpgradeMeshes.coffeeLv2 = coffeeLv2;

      // --- 6. DECOR: JAPANDI ARCHED FLOOR LAMP (-2.45, 0, -2.02) ---
      const dLamp = new THREE.Group();
      dLamp.position.set(-2.45, 0, -2.02);
      dLamp.rotation.y = 0.72;
      const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.04, 20), G.matWalnut);
      lBase.position.y = 0.02;
      const lStone = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.26, 16), new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.85 }));
      lStone.position.y = 0.17;
      const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 1.32, 12), G.matBrass);
      lPole.position.y = 0.94;
      const lArch = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.011, 10, 24, Math.PI), G.matBrass);
      lArch.position.set(0.32, 1.58, 0);
      const lShadeMat = new THREE.MeshStandardMaterial({ color: 0xf7e6c4, emissive: 0xffb357, emissiveIntensity: 0.75, roughness: 0.88 });
      const lShade = new THREE.Mesh(new THREE.SphereGeometry(0.185, 18, 14), lShadeMat);
      lShade.scale.set(1.0, 0.68, 1.0);
      lShade.position.set(0.64, 1.44, 0);
      const lGlow = new THREE.PointLight(0xffb45e, 1.35, 4.2, 1.8);
      lGlow.position.set(0.64, 1.32, 0);
      dLamp.add(lBase, lStone, lPole, lArch, lShade, lGlow);
      dLamp.visible = false;
      G.roomGroup.add(dLamp);
      roomUpgradeMeshes.decor.lamp = dLamp;

      // --- 7. DECOR: TRIPTYCH 3-FRAME OAK POSTERS ON BACK SLAT WALL ---
      const dPosters = new THREE.Group();
      dPosters.position.set(-0.55, 1.78, -G.ROOM_D / 2 + 0.068);
      [-0.58, 0, 0.58].forEach((px, idx) => {
        const frame = new THREE.Mesh(createRoundedBox(0.46, 0.60, 0.024, 0.005, 2), G.matOakSlat);
        frame.position.set(px, 0, 0);
        const art = new THREE.Mesh(
          new THREE.PlaneGeometry(0.40, 0.54),
          new THREE.MeshStandardMaterial({ map: makeArtPosterTexture(idx), roughness: 0.75 })
        );
        art.position.set(px, 0, 0.014);
        dPosters.add(frame, art);
      });
      dPosters.visible = false;
      G.roomGroup.add(dPosters);
      roomUpgradeMeshes.decor.posters = dPosters;

      // --- 8. DECOR: MID-CENTURY VINYL TURNTABLE CONSOLE (below window on left wall!) ---
      const dVinyl = new THREE.Group();
      dVinyl.position.set(-2.46, 0, 0.42);
      dVinyl.rotation.y = Math.PI / 2;
      const vCab = new THREE.Mesh(createRoundedBox(0.68, 0.28, 0.34, 0.012, 2), G.matWalnut);
      vCab.position.y = 0.28;
      [[-0.27, -0.12], [0.27, -0.12], [-0.27, 0.12], [0.27, 0.12]].forEach(([lx, lz]) => {
        const vLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.010, 0.15, 10), G.matWalnut);
        vLeg.position.set(lx, 0.075, lz);
        dVinyl.add(vLeg);
      });
      const vPlinth = new THREE.Mesh(createRoundedBox(0.42, 0.055, 0.30, 0.008, 2), G.matWalnut);
      vPlinth.position.set(-0.08, 0.448, 0);
      const vPlatter = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.118, 0.010, 24), new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.25, metalness: 0.8 }));
      vPlatter.position.set(-0.11, 0.480, 0);
      const vDisc = new THREE.Group();
      vDisc.position.set(-0.11, 0.488, 0);
      const lpMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.110, 0.110, 0.004, 24), new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.22, metalness: 0.35 }));
      const lpLabel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.005, 18), new THREE.MeshStandardMaterial({ color: 0xd97736, roughness: 0.6 }));
      const lpDot = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.006, 0.005), new THREE.MeshBasicMaterial({ color: 0xfef3c7 }));
      lpDot.position.x = 0.016;
      vDisc.add(lpMesh, lpLabel, lpDot);
      roomUpgradeMeshes.vinylDisc = vDisc;
      const vArm = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.16, 8), G.matBrass);
      vArm.rotation.x = Math.PI / 2;
      vArm.rotation.z = 0.22;
      vArm.position.set(0.055, 0.496, 0.01);
      // Leaning LP sleeves on right side of console
      const sleeveCols = [0xc26543, 0x3f6212, 0xeab308];
      sleeveCols.forEach((sc, si) => {
        const sl = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.24, 0.24), new THREE.MeshStandardMaterial({ color: sc, roughness: 0.72 }));
        sl.position.set(0.20 + si * 0.032, 0.54, 0);
        sl.rotation.z = -0.12;
        dVinyl.add(sl);
      });
      dVinyl.add(vCab, vPlinth, vPlatter, vDisc, vArm);
      dVinyl.visible = false;
      G.roomGroup.add(dVinyl);
      roomUpgradeMeshes.decor.vinyl = dVinyl;

      // --- 9. DECOR: TERRACOTTA MONSTERA PLANTER (1.12, 0, 2.02) ---
      const dPlant = new THREE.Group();
      dPlant.position.set(1.12, 0, 2.02);
      const matTerra = new THREE.MeshStandardMaterial({ color: 0xb86242, roughness: 0.84 });
      const matLeaf = new THREE.MeshStandardMaterial({ color: 0x2f5e39, roughness: 0.58, side: THREE.DoubleSide });
      [0, Math.PI / 2].forEach(ry => {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.022), G.matWalnut);
        bar.position.y = 0.12; bar.rotation.y = ry;
        dPlant.add(bar);
      });
      [[0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12]].forEach(([px, pz]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.010, 0.30, 8), G.matWalnut);
        leg.position.set(px, 0.15, pz);
        dPlant.add(leg);
      });
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.105, 0.24, 20), matTerra);
      pot.position.y = 0.24;
      const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.95 }));
      soil.position.y = 0.35;
      for (let li = 0; li < 9; li++) {
        const ang = (li / 9) * Math.PI * 2 + 0.3;
        const hStem = 0.24 + (li % 3) * 0.11;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, hStem, 6), matLeaf);
        stem.position.set(Math.cos(ang) * 0.04, 0.35 + hStem * 0.45, Math.sin(ang) * 0.04);
        stem.rotation.z = -Math.cos(ang) * 0.35;
        stem.rotation.x = Math.sin(ang) * 0.35;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), matLeaf);
        leaf.scale.set(1.0, 0.14, 1.32);
        leaf.position.set(Math.cos(ang) * (0.11 + (li % 2) * 0.05), 0.35 + hStem * 0.92, Math.sin(ang) * (0.11 + (li % 2) * 0.05));
        leaf.rotation.y = -ang + Math.PI / 2;
        leaf.rotation.x = 0.35;
        dPlant.add(stem, leaf);
      }
      dPlant.add(pot, soil);
      dPlant.visible = false;
      G.roomGroup.add(dPlant);
      roomUpgradeMeshes.decor.plant = dPlant;

      // --- 10. DECOR: WARM AMBER LIGHT BAR + FLOATING OAK SHELF (Partition Wall Right) ---
      const dNeon = new THREE.Group();
      dNeon.position.set(1.18, 1.56, G.PART_Z - G.WALL_THICK / 2 - 0.018);
      dNeon.rotation.y = Math.PI;
      const nBack = new THREE.Mesh(createRoundedBox(0.76, 0.044, 0.022, 0.006, 2), G.matBrass);
      nBack.position.set(0, 0.22, 0.012);
      const nTube = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.70, 14), matAmberEmit);
      nTube.rotation.z = Math.PI / 2;
      nTube.position.set(0, 0.22, 0.028);
      const nLight = new THREE.PointLight(0xffb45e, 1.0, 3.0, 1.8);
      nLight.position.set(0, 0.14, 0.18);
      const fShelf = new THREE.Mesh(createRoundedBox(0.84, 0.036, 0.18, 0.006, 2), G.matOakSlat);
      fShelf.position.set(0, -0.06, 0.09);
      const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.044, 0.14, 14), new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.75 }));
      vase.position.set(-0.22, 0.028, 0.09);
      const bkCols = [0xc26543, 0x5a7d60, 0x27272a];
      bkCols.forEach((bc, bi) => {
        const bk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.028, 0.12), new THREE.MeshStandardMaterial({ color: bc, roughness: 0.8 }));
        bk.position.set(0.18, -0.028 + bi * 0.030, 0.09);
        bk.rotation.y = (bi - 1) * 0.08;
        dNeon.add(bk);
      });
      dNeon.add(nBack, nTube, nLight, fShelf, vase);
      dNeon.visible = false;
      G.roomGroup.add(dNeon);
      roomUpgradeMeshes.decor.neon = dNeon;
    }

    function syncRoomUpgradeMeshes(popTarget = null) {
      if (roomUpgradeMeshes.pcLv2) roomUpgradeMeshes.pcLv2.visible = G.sim.upgrades.pc >= 2;
      if (roomUpgradeMeshes.pcLv3) roomUpgradeMeshes.pcLv3.visible = G.sim.upgrades.pc >= 3;
      if (roomUpgradeMeshes.bedLv2) roomUpgradeMeshes.bedLv2.visible = G.sim.upgrades.bed >= 2;
      if (roomUpgradeMeshes.bedLv3) roomUpgradeMeshes.bedLv3.visible = G.sim.upgrades.bed >= 3;
      if (roomUpgradeMeshes.coffeeLv2) roomUpgradeMeshes.coffeeLv2.visible = G.sim.upgrades.coffee >= 2;
      DECOR_CATALOG.forEach(d => {
        const m = roomUpgradeMeshes.decor[d.id];
        if (m) m.visible = !!(G.sim.decor[d.id] && G.sim.decor[d.id].placed);
      });
      EQUIPMENT_CATALOG.forEach(spec => {
        const m = eqSlotMeshes[spec.id];
        if (m) m.visible = !!(G.sim.equipment && G.sim.equipment[spec.id] && G.sim.equipment[spec.id].installed);
      });
      if (popTarget) triggerSpringPop(popTarget);
    }

    function updateRoomUpgrades(dt) {
      // 1. Physics-based Hooke's Law damped spring pop-in
      for (let i = springPopAnims.length - 1; i >= 0; i--) {
        const a = springPopAnims[i];
        const fSpring = -a.stiffness * (a.x - 1.0);
        const fDamp = -a.damping * a.v;
        a.v += (fSpring + fDamp) * dt;
        a.x += a.v * dt;
        const s = Math.max(0.01, a.x);
        a.obj.scale.setScalar(s);
        if (Math.abs(a.x - 1.0) < 0.003 && Math.abs(a.v) < 0.008) {
          a.obj.scale.setScalar(1.0);
          springPopAnims.splice(i, 1);
        }
      }
      // 2. Golden sparkle motes on install
      for (let i = upgradeSparkles.length - 1; i >= 0; i--) {
        const sp = upgradeSparkles[i];
        sp.life += dt;
        sp.mesh.position.x += sp.vx * dt;
        sp.mesh.position.y += sp.vy * dt;
        sp.mesh.position.z += sp.vz * dt;
        sp.vy -= 0.75 * dt;
        const p = sp.life / sp.maxLife;
        sp.mesh.material.opacity = Math.max(0, 1 - p);
        sp.mesh.scale.setScalar(Math.max(0.01, 1 - p * 0.7));
        if (sp.life >= sp.maxLife) {
          G.scene.remove(sp.mesh);
          sp.mesh.material.dispose();
          upgradeSparkles.splice(i, 1);
        }
      }
      // 3. Spin vinyl LP disc gently when installed
      if (roomUpgradeMeshes.vinylDisc && roomUpgradeMeshes.decor.vinyl && roomUpgradeMeshes.decor.vinyl.visible) {
        roomUpgradeMeshes.vinylDisc.rotation.y -= dt * 1.25;
      }
      // 4. Passive Room Comfort Mood regeneration
      if (typeof G.sim !== 'undefined' && !G.sim.paused) {
        const comfort = getRoomComfortScore();
        if (comfort > 0 && G.sim.mood < 100) {
          G.sim.mood = Math.min(100, G.sim.mood + (comfort / 100) * 0.22 * dt);
        }
      }
    }

    function buyGearUpgrade(gearId) {
      const spec = UPGRADE_CATALOG[gearId];
      if (!spec) return;
      const curLv = G.sim.upgrades[gearId] || 1;
      if (curLv >= spec.maxLv) {
        G.showToast(`${spec.name} sudah di level maksimal!`);
        return;
      }
      const nextLv = curLv + 1;
      const tier = spec.tiers[nextLv];
      if (G.sim.money < tier.price) {
        G.playTone(220, 0.09, 'triangle', 0.05);
        G.showToast(`Saldo tidak cukup! Butuh ${G.formatRp(tier.price)} untuk ${tier.title}.`);
        return;
      }
      G.sim.money -= tier.price;
      G.sim.spentToday += tier.price;
      G.sim.upgrades[gearId] = nextLv;
      if (typeof G.saveStage4Progress === 'function') G.saveStage4Progress();
      if (typeof G.logPhoneTx === 'function') G.logPhoneTx(`Upgrade ${tier.title}`, tier.price, 'out');
      const popMesh = gearId === 'pc' ? (nextLv === 2 ? roomUpgradeMeshes.pcLv2 : roomUpgradeMeshes.pcLv3)
        : gearId === 'bed' ? (nextLv === 2 ? roomUpgradeMeshes.bedLv2 : roomUpgradeMeshes.bedLv3)
        : roomUpgradeMeshes.coffeeLv2;
      syncRoomUpgradeMeshes(popMesh);
      playUpgradeInstallSfx();
      G.updateSimHUD();
      G.syncPhoneHUD();
      renderPcUpgradePanel();
      if (G.phoneState.open && G.phoneState.activeApp === 'kosmart') G.renderPhoneApp('kosmart');
      G.showToast(`${spec.name} naik ke ${tier.title}! (${tier.buff})`);
    }

    function toggleOrBuyDecor(decorId) {
      const spec = DECOR_CATALOG.find(d => d.id === decorId);
      if (!spec) return;
      const st = G.sim.decor[decorId];
      if (!st.owned) {
        if (G.sim.money < spec.price) {
          G.playTone(220, 0.09, 'triangle', 0.05);
          G.showToast(`Saldo tidak cukup! Butuh ${G.formatRp(spec.price)} untuk ${spec.name}.`);
          return;
        }
        G.sim.money -= spec.price;
        G.sim.spentToday += spec.price;
        st.owned = true;
        st.placed = true;
        if (typeof G.saveStage4Progress === 'function') G.saveStage4Progress();
        if (typeof G.logPhoneTx === 'function') G.logPhoneTx(`Dekor: ${spec.name}`, spec.price, 'out');
        syncRoomUpgradeMeshes(roomUpgradeMeshes.decor[decorId]);
        playUpgradeInstallSfx();
        G.showToast(`${spec.name} terpasang di kamar! (+${spec.comfort} Comfort Score)`);
      } else {
        st.placed = !st.placed;
        if (typeof G.saveStage4Progress === 'function') G.saveStage4Progress();
        if (st.placed) {
          syncRoomUpgradeMeshes(roomUpgradeMeshes.decor[decorId]);
          playUpgradeInstallSfx();
          G.showToast(`${spec.name} dipasang kembali ke slot kamar.`);
        } else {
          syncRoomUpgradeMeshes(null);
          G.playTone(320, 0.07, 'triangle', 0.045);
          G.showToast(`${spec.name} disimpan sementara dari kamar.`);
        }
      }
      G.updateSimHUD();
      G.syncPhoneHUD();
      renderPcUpgradePanel();
      if (G.phoneState.open && G.phoneState.activeApp === 'kosmart') G.renderPhoneApp('kosmart');
    }

    function renderPcUpgradePanel() {
      const panel = document.getElementById('km-upgrade-panel');
      if (!panel) return;
      const comfort = getRoomComfortScore();
      const gearCards = Object.values(UPGRADE_CATALOG).map(g => {
        const curLv = G.sim.upgrades[g.id] || 1;
        const isMax = curLv >= g.maxLv;
        const nextTier = isMax ? g.tiers[curLv] : g.tiers[curLv + 1];
        const artSrc = G.KOS_ART.icons[g.icon] || '';
        return `
          <div class="km-upg-card${isMax ? ' is-equipped' : ''}">
            <div class="km-upg-top">
              <div class="km-upg-thumb">${artSrc ? `<img src="${artSrc}" alt="${g.name}">` : ''}</div>
              <div class="km-upg-info">
                <div class="km-upg-title-row">
                  <span class="km-upg-name">${g.name}</span>
                  <span class="km-upg-lv${isMax ? ' max' : ''}">Lv.${curLv}/${g.maxLv}</span>
                </div>
                <div class="km-upg-desc">${nextTier.desc}</div>
                <span class="km-upg-buff">${nextTier.buff}</span>
              </div>
            </div>
            <div class="km-upg-foot">
              <span class="km-upg-price">${isMax ? 'Upgrade Maksimal' : G.formatRp(nextTier.price)}</span>
              <button class="km-upg-btn${isMax ? ' maxed' : ''}" data-upg-gear="${g.id}">${isMax ? 'MAX' : 'Upgrade Lv.' + (curLv + 1)}</button>
            </div>
          </div>`;
      }).join('');

      const decorCards = DECOR_CATALOG.map(d => {
        const st = G.sim.decor[d.id];
        const artSrc = G.KOS_ART.icons[d.icon] || '';
        const btnCls = !st.owned ? '' : (st.placed ? ' placed' : '');
        const btnTxt = !st.owned ? 'Beli & Pasang' : (st.placed ? 'Terpasang · Simpan' : 'Pasang ke Kamar');
        return `
          <div class="km-upg-card${st.placed ? ' is-equipped' : ''}">
            <div class="km-upg-top">
              <div class="km-upg-thumb">${artSrc ? `<img src="${artSrc}" alt="${d.name}">` : ''}</div>
              <div class="km-upg-info">
                <div class="km-upg-title-row">
                  <span class="km-upg-name">${d.name}</span>
                  <span class="km-upg-lv${st.placed ? ' max' : ''}">+${d.comfort} Comfort</span>
                </div>
                <div class="km-upg-desc">${d.desc}</div>
              </div>
            </div>
            <div class="km-upg-foot">
              <span class="km-upg-price">${st.owned ? 'Dimiliki' : G.formatRp(d.price)}</span>
              <button class="km-upg-btn${btnCls}" data-upg-decor="${d.id}">${btnTxt}</button>
            </div>
          </div>`;
      }).join('');

      panel.innerHTML = `
        <div class="km-comfort-bar">
          <div class="km-comfort-left">
            <span class="km-comfort-kicker">Room Comfort · Slot Build Mode</span>
            <span class="km-comfort-title">Kenyamanan Kamar Kos</span>
            <span class="km-comfort-sub">${comfort > 0 ? 'Mood pasif perlahan pulih setiap menit' : 'Pasang dekorasi 3D untuk memulihkan Mood pasif'}</span>
          </div>
          <div class="km-comfort-meter">
            <span class="km-comfort-score">${comfort} / 100</span>
            <div class="km-comfort-track"><div class="km-comfort-fill" style="width:${comfort}%"></div></div>
          </div>
        </div>
        <div class="km-upg-sec-head"><span>Upgrade Gear Fungsional (3D)</span><span>PC · Kasur · Kopi</span></div>
        <div class="km-upg-grid">${gearCards}</div>
        <div class="km-upg-sec-head"><span>Katalog Dekorasi Kamar (Pasang / Simpan)</span><span>5 Slot Estetik</span></div>
        <div class="km-upg-grid">${decorCards}</div>`;

      panel.querySelectorAll('[data-upg-gear]').forEach(b => b.addEventListener('click', () => buyGearUpgrade(b.dataset.upgGear)));
      panel.querySelectorAll('[data-upg-decor]').forEach(b => b.addEventListener('click', () => toggleOrBuyDecor(b.dataset.upgDecor)));
    }

    // v17.0: Room decor/upgrade meshes disabled (clean 3D safe house).

    const _animFinalLook = new THREE.Vector3();
    const _animHeadW = new THREE.Vector3();
    const _animDesiredPos = new THREE.Vector3();
    const _animDesiredLook = new THREE.Vector3();
    const _animBoomSph = new THREE.Spherical();
    const _animCamPos = new THREE.Vector3();

    let _animErrCount = 0;
    let _lastAnimErrTs = 0;
    function animate() {
      requestAnimationFrame(animate);
      const _rawDt = G.clock.getDelta();
      const dt = Math.min(0.05, Math.max(0, Number.isFinite(_rawDt) ? _rawDt : 0.016));
      const elapsed = Number.isFinite(G.clock.elapsedTime) ? G.clock.elapsedTime : 0;
      try {
      if (!G.sim.paused || G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active || (G.charCtrl.handRaise && G.charCtrl.handRaise.active)) G.updateCharacter(dt);
      G.tickSimulation(dt);
      updateRoomUpgrades(dt);

      const applyHeadroomLookAt = (cPos, cLook, enableGuard) => {
        G.camera.position.copy(cPos);
        const finalLook = _animFinalLook.copy(cLook);
        if (enableGuard && G.charCtrl.root && G.charCtrl.bones && G.charCtrl.bones.head) {
          const headW = _animHeadW;
          G.charCtrl.bones.head.getWorldPosition(headW);
          const headTopY = headW.y + 0.17; // crown of head + breathing headroom
          const dist = Math.max(0.6, cPos.distanceTo(headW));
          const halfH = dist * Math.tan(THREE.MathUtils.degToRad(G.camera.fov * 0.5));
          // Keep top of head <= 74% of upper half-frame (Rule of Thirds ~13-18% headroom)
          const maxHeadOffset = halfH * 0.72;
          const minLookY = headTopY - maxHeadOffset;
          if (finalLook.y < minLookY) {
            finalLook.y = THREE.MathUtils.lerp(finalLook.y, minLookY, 0.85);
          }
        }
        G.camera.lookAt(finalLook);
      };

      if (G.pcCutscene.active) {
        const isThirdPersonPC = G.pcCutscene.phase !== 'at_pc' && G.pcCutscene.phase !== 'zoom_in';
        applyHeadroomLookAt(G.pcCutscene.camPos, G.pcCutscene.camLook, isThirdPersonPC);
      } else if (G.sleepCutscene.active && G.sleepCutscene.phase !== 'wake_blink') {
        const isThirdPersonSleep = G.sleepCutscene.phase === 'approach' || G.sleepCutscene.phase === 'sit';
        applyHeadroomLookAt(G.sleepCutscene.camPos, G.sleepCutscene.camLook, isThirdPersonSleep);
      } else if (G.kitchenCutscene.active) {
        applyHeadroomLookAt(G.kitchenCutscene.camPos, G.kitchenCutscene.camLook, true);
      } else if (typeof G.fridgeInspect !== 'undefined' && G.fridgeInspect.active) {
        const fdamp = 1 - Math.exp(-7.0 * dt);
        _animDesiredPos.set(
          G.fridgeInspect.targetPos.x,
          G.fridgeInspect.targetPos.y + G.fridgeInspect.parallaxY * 0.045,
          G.fridgeInspect.targetPos.z + G.fridgeInspect.parallaxX * 0.065
        );
        _animDesiredLook.set(
          G.fridgeInspect.targetLook.x,
          G.fridgeInspect.targetLook.y + G.fridgeInspect.parallaxY * 0.02,
          G.fridgeInspect.targetLook.z + G.fridgeInspect.parallaxX * 0.03
        );
        G.fridgeInspect.camPos.lerp(_animDesiredPos, fdamp);
        G.fridgeInspect.camLook.lerp(_animDesiredLook, fdamp);
        G.camera.position.copy(G.fridgeInspect.camPos);
        G.camera.lookAt(G.fridgeInspect.camLook);
        G.updateFridgeInspectionVisuals(dt);
      } else {
        if (G.state.autoOrbit) {
          G.orbit.desiredSpherical.theta += dt * 0.22;
        }

        // Smooth damped camera transition + AAA 5-Ray Spring-Arm Wall Collision (Snap-In Fast, Recover Smoothly)
        const damp = 1 - Math.exp(-7.5 * dt);
        G.orbit.target.lerp(G.orbit.desiredTarget, damp);
        G.orbit.spherical.radius = THREE.MathUtils.lerp(G.orbit.spherical.radius, G.orbit.desiredSpherical.radius, damp);
        G.orbit.spherical.theta = THREE.MathUtils.lerp(G.orbit.spherical.theta, G.orbit.desiredSpherical.theta, damp);
        G.orbit.spherical.phi = THREE.MathUtils.lerp(G.orbit.spherical.phi, G.orbit.desiredSpherical.phi, damp);

        if (typeof G.orbit.actualBoom !== 'number') G.orbit.actualBoom = G.orbit.spherical.radius;
        const isOutdoors = (typeof G.streetWorld !== 'undefined' && G.streetWorld.zone === 'street');
        const safeBoom = isOutdoors
          ? Math.min(G.orbit.spherical.radius, 8.5)
          : G.computeSpringArmDistance(G.orbit.target, G.orbit.spherical);
        const boomLambda = safeBoom < G.orbit.actualBoom ? 28.0 : 4.5; // asymmetric: pull in fast, recover gently
        G.orbit.actualBoom = THREE.MathUtils.lerp(G.orbit.actualBoom, safeBoom, 1 - Math.exp(-boomLambda * dt));

        _animBoomSph.copy(G.orbit.spherical);
        _animBoomSph.radius = G.orbit.actualBoom;
        const camPos = _animCamPos.setFromSpherical(_animBoomSph).add(G.orbit.target);

        if (isOutdoors) {
          camPos.x = THREE.MathUtils.clamp(camPos.x, -49.5, 49.5);
          camPos.y = THREE.MathUtils.clamp(camPos.y, 0.55, 14.0);
          camPos.z = THREE.MathUtils.clamp(camPos.z, -10.5, 13.5);
        } else {
          // Hard inner-room safety envelope (never clips outside outer walls, floor, ceiling, or kitchen far wall)
          camPos.x = THREE.MathUtils.clamp(camPos.x, -G.ROOM_W / 2 + 0.22, G.ROOM_W / 2 - 0.22);
          camPos.y = THREE.MathUtils.clamp(camPos.y, 0.24, G.ROOM_H - 0.22);
          camPos.z = THREE.MathUtils.clamp(camPos.z, -G.ROOM_D / 2 + 0.22, G.KITCHEN_Z_END - 0.24);
        }
        // Normal gameplay camera (unboxing cutscene camera takeover disabled)
        G.camera.position.copy(camPos);
        G.camera.lookAt(G.orbit.target);
      }

      const _isOutdoorsNow = (typeof G.streetWorld !== 'undefined' && G.streetWorld.zone === 'street');
      const _isPovShopNow = (typeof G.streetWorld !== 'undefined' && ['kopdes','mbg','kopdes_pov','mbg_pov','warung_pov','bakso_pov','gorengan_pov','bengkel_pov'].indexOf(G.streetWorld.zone) !== -1);
      // v13.0 Hybrid: Pause heavy 3D rendering when Street Map 2D overlay is active
      if (_isOutdoorsNow && typeof G.isStreetMap2DActive === 'function' && G.isStreetMap2DActive()) {
        if (typeof G.sunLight !== 'undefined' && G.sunLight.castShadow) G.sunLight.castShadow = false;
        if (G.renderer.shadowMap.autoUpdate) G.renderer.shadowMap.autoUpdate = false;
        if (typeof G.brawlState !== 'undefined' && G.brawlState.open) {
          if (typeof G.tickStreetBrawl === 'function') G.tickStreetBrawl(dt);
        } else {
          if (typeof G.tickStreetMap2D === 'function') G.tickStreetMap2D(dt);
          if (typeof G.tickNyopet === 'function') G.tickNyopet(dt);
        }
        return;
      }
      // v15.4: Pause 3D WebGL rendering completely (0% GPU load) while inside photorealistic POV shops
      if (_isPovShopNow) {
        if (typeof G.sunLight !== 'undefined' && G.sunLight.castShadow) G.sunLight.castShadow = false;
        if (G.renderer.shadowMap.autoUpdate) G.renderer.shadowMap.autoUpdate = false;
        return;
      }
      // Safety guard: never allow indoor shadow pass to stay active outdoors
      if (_isOutdoorsNow) {
        if (typeof G.sunLight !== 'undefined' && G.sunLight.castShadow) G.sunLight.castShadow = false;
        if (G.renderer.shadowMap.autoUpdate) G.renderer.shadowMap.autoUpdate = false;
      } else {
      // Animate wardrobe hinged doors + interior sensor LED
      const targetW = G.state.wardrobeOpen ? 1 : 0;
      G.state.wardrobeProgress += (targetW - G.state.wardrobeProgress) * Math.min(1, dt * 6);
      G.doorLeftPivot.rotation.y = -G.state.wardrobeProgress * 1.55;
      G.doorRightPivot.rotation.y = G.state.wardrobeProgress * 1.55;
      G.wardrobeLed.intensity = G.state.wardrobeProgress * 2.4;

      // Animate kitchen door swing (swings cleanly into kitchen +Z)
      const targetKD = G.state.kitchenDoorOpen ? 1 : 0;
      G.state.kitchenDoorProgress += (targetKD - G.state.kitchenDoorProgress) * Math.min(1, dt * 6);
      G.kitchenDoorPivot.rotation.y = -G.state.kitchenDoorProgress * 1.48;

      // Animate interactive Fridge door (POSITIVE rotation = swings cleanly OUTWARD into kitchen!) + interior LED
      const targetFD = G.state.fridgeOpen ? 1 : 0;
      G.state.fridgeProgress += (targetFD - G.state.fridgeProgress) * Math.min(1, dt * 6.5);
      G.fridgeDoorPivot.rotation.y = G.state.fridgeProgress * 1.66;

      // Live Moving-Door Push-Out: smoothly glide standing character out of any swinging door arc (Zero Body Clipping!)
      if (G.charCtrl.root && !G.pcCutscene.active && !G.sleepCutscene.active && !G.kitchenCutscene.active && !(typeof G.fridgeInspect !== 'undefined' && G.fridgeInspect.active)) {
        const doorMoving =
          Math.abs(targetW - G.state.wardrobeProgress) > 0.002 ||
          Math.abs(targetKD - G.state.kitchenDoorProgress) > 0.002 ||
          Math.abs(targetFD - G.state.fridgeProgress) > 0.002;
        if (doorMoving) {
          const pushed = G.resolveRoomCollision(G.charCtrl.pos.x, G.charCtrl.pos.z);
          if (Math.hypot(pushed.x - G.charCtrl.pos.x, pushed.z - G.charCtrl.pos.z) > 0.0005) {
            G.charCtrl.pos.x = pushed.x;
            G.charCtrl.pos.z = pushed.z;
            G.charCtrl.root.position.set(G.charCtrl.pos.x, 0, G.charCtrl.pos.z);
          }
        }
      }
      const fridgePowered = typeof G.sim !== 'undefined' && G.sim.kwh > 0;
      G.fridgeLed.intensity = fridgePowered ? G.state.fridgeProgress * 1.05 : 0;
      G.fridgeLedStripMat.color.setHex(fridgePowered && G.state.fridgeProgress > 0.05 ? 0xbcd9eb : 0x475569);
      G.fridgeDispMat.color.setHex(fridgePowered ? 0x38bdf8 : 0xef4444);

      // Animate induction stove glowing rings + rising steam
      const stoveGlowTarget = G.state.stoveOn ? (1.85 + Math.sin(elapsed * 4.5) * 0.22) : 0.0;
      for (let rIdx = 0; rIdx < G.stoveRingMats.length; rIdx++) {
        G.stoveRingMats[rIdx].emissiveIntensity += (stoveGlowTarget - G.stoveRingMats[rIdx].emissiveIntensity) * Math.min(1, dt * 5);
      }
      for (let p = 0; p < G.stoveSteamPuffs.length; p++) {
        const pf = G.stoveSteamPuffs[p];
        if (G.state.stoveOn) {
          const cyc = (elapsed * 0.85 + pf.userData.phase) % 1.0;
          pf.position.y = 0.13 + cyc * 0.38;
          pf.position.x = 0.02 + Math.sin(elapsed * 2.5 + p) * 0.025;
          pf.scale.setScalar(0.6 + cyc * 1.1);
          pf.material.opacity = Math.sin(cyc * Math.PI) * 0.28;
        } else {
          pf.material.opacity *= 0.85;
        }
      }
      }

      // Animate cafe espresso steam when brewing
      if (G.state.coffeeSteamTimer > 0) G.state.coffeeSteamTimer = Math.max(0, G.state.coffeeSteamTimer - dt);
      if (typeof G.hmSteamPuffs !== 'undefined' && G.heldMieProp.visible) {
        for (let sp = 0; sp < G.hmSteamPuffs.length; sp++) {
          const pf = G.hmSteamPuffs[sp];
          const cyc = (elapsed * 0.85 + pf.userData.phase) % 1.0;
          pf.position.y = 0.088 + cyc * 0.15;
          pf.position.x = Math.sin(elapsed * 2.8 + sp) * 0.012;
          pf.scale.setScalar(0.6 + cyc * 0.9);
          pf.material.opacity = Math.sin(cyc * Math.PI) * 0.30;
        }
      }
      if (typeof G.hcSteamPuffs !== 'undefined' && G.heldCoffeeProp.visible) {
        for (let sp = 0; sp < G.hcSteamPuffs.length; sp++) {
          const pf = G.hcSteamPuffs[sp];
          const cyc = (elapsed * 0.95 + pf.userData.phase) % 1.0;
          pf.position.y = 0.118 + cyc * 0.13;
          pf.position.x = Math.sin(elapsed * 3.2 + sp) * 0.008;
          pf.scale.setScalar(0.55 + cyc * 0.85);
          pf.material.opacity = Math.sin(cyc * Math.PI) * 0.32;
        }
      }
      if (typeof G.espressoStreamMat !== 'undefined') {
        G.espressoStreamMat.opacity = G.state.coffeeSteamTimer > 2.2 ? 0.85 : Math.max(0, G.espressoStreamMat.opacity - dt * 2.5);
      }
      for (let p = 0; p < G.coffeeSteamPuffs.length; p++) {
        const cp = G.coffeeSteamPuffs[p];
        if (G.state.coffeeSteamTimer > 0) {
          const cyc = (elapsed * 1.1 + cp.userData.phase) % 1.0;
          cp.position.y = 0.10 + cyc * 0.30;
          cp.position.z = -0.13 + Math.cos(elapsed * 3.0 + p) * 0.02;
          cp.scale.setScalar(0.5 + cyc * 1.0);
          cp.material.opacity = Math.sin(cyc * Math.PI) * 0.34;
        } else {
          cp.material.opacity *= 0.85;
        }
      }

      // Animate pleated curtains + live daylight attenuation
      const targetC = G.state.curtainClosed ? 1 : 0;
      const prevC = G.state.curtainProgress;
      G.state.curtainProgress += (targetC - G.state.curtainProgress) * Math.min(1, dt * 5);
      const scaleZ = 0.36 + G.state.curtainProgress * 0.68;
      G.drapeLeftPivot.scale.z = scaleZ;
      G.drapeRightPivot.scale.z = scaleZ;
      if (Math.abs(G.state.curtainProgress - prevC) > 0.001) {
        G.applyLightingAtHour(G.lightingState.currentHour);
      }
      G.updateContinuousLighting(dt);

      G.renderer.render(G.scene, G.camera);
      } catch (_animErr) {
        _animErrCount++;
        const _now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        if (_now - _lastAnimErrTs > 2000) {
          _lastAnimErrTs = _now;
          console.error('[v15.3 animate recovered]', _animErrCount, _animErr);
        }
      }
    }

    // v15.3 AFK Freeze Fix: visibilitychange tab-resume safety handler
    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          if (typeof G.audioCtx !== 'undefined' && G.audioCtx && G.audioCtx.state === 'running') {
            try { G.audioCtx.suspend(); } catch (_) {}
          }
          return;
        }
        if (!document.hidden) {
          if (typeof G.audioCtx !== 'undefined' && G.audioCtx && G.audioCtx.state === 'suspended' && (typeof G.sim === 'undefined' || G.sim.soundOn !== false)) {
            try { G.audioCtx.resume(); } catch (_) {}
          }
          // Consume accumulated background delta so next frame never spikes
          if (typeof G.clock !== 'undefined' && G.clock.getDelta) {
            try { G.clock.getDelta(); } catch (_) {}
          }
          // Release any fade/transition lock left behind by throttled setTimeout
          if (typeof G.streetWorld !== 'undefined') G.streetWorld.transitioning = false;
          if (typeof G.streetMap2DState !== 'undefined') {
            G.streetMap2DState.zoneTransitioning = false;
            G.streetMap2DState.hudAccum = 0;
            if (G.streetMap2DState.keys) {
              G.streetMap2DState.keys.left = false;
              G.streetMap2DState.keys.right = false;
              G.streetMap2DState.keys.shift = false;
            }
          }
          if (typeof G.charCtrl !== 'undefined' && G.charCtrl) G.charCtrl.keys = {};
          if (typeof G.brawlState !== 'undefined' && G.brawlState && G.brawlState.keys) {
            G.brawlState.keys.left = false;
            G.brawlState.keys.right = false;
            G.brawlState.keys.guard = false;
          }
          const zFade = document.getElementById('zone-fade-overlay');
          if (zFade) zFade.classList.remove('active');
          const sFade = document.getElementById('sm2d-zone-fade');
          if (sFade) sFade.classList.remove('active');
        }
      });
    }
}
