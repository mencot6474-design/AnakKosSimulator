// ============================================================================
// Module: src/systems/survival-and-delivery.js
// Part of Anak Kos Survival Simulator — Modular Domain Architecture
// ============================================================================

import THREE from '../engine/three-globals.js';
import { DIFFICULTY_PRESETS, getStartMoney } from '../config/game-config.js';
import { createRoundedBox } from '../engine/geometry-helpers.js';

export function initSurvivalAndDelivery(G) {
  // Register hoisted shared functions on G
  G.getActiveDifficulty = getActiveDifficulty;
  G.applyDifficulty = applyDifficulty;
  G.openDifficultyModal = openDifficultyModal;
  G.closeDifficultyModal = closeDifficultyModal;
  G.playPlnCriticalBeep = playPlnCriticalBeep;
  G.takeKasbonLoan = takeKasbonLoan;
  G.repayKasbonLoan = repayKasbonLoan;
  G.triggerKasbonSpam = triggerKasbonSpam;
  G.handleBorrowFriendChoice = handleBorrowFriendChoice;
  G.getAudioCtx = getAudioCtx;
  G.playTone = playTone;
  G.formatRp = formatRp;
  G.updateSimHUD = updateSimHUD;
  G.syncLightingWithClock = syncLightingWithClock;
  G.saveStage4Progress = saveStage4Progress;
  G.updatePlnMeter3D = updatePlnMeter3D;
  G.issuePlnTokenReceipt = issuePlnTokenReceipt;
  G.renderPlnModalUI = renderPlnModalUI;
  G.stopPlnAutoType = stopPlnAutoType;
  G.openPlnModal = openPlnModal;
  G.closePlnModal = closePlnModal;
  G.pressPlnKey = pressPlnKey;
  G.syncDeliveryTrackers = syncDeliveryTrackers;
  G.queueDeliveryOrder = queueDeliveryOrder;
  G.buyEquipment = buyEquipment;
  G.toggleInstallEquipment = toggleInstallEquipment;
  G.renderPcEquipmentPanel = renderPcEquipmentPanel;
  G.serveWartegOnTable = serveWartegOnTable;
  G.spawnTableTrash = spawnTableTrash;
  G.removeInteractiveHitbox = removeInteractiveHitbox;
  G.eatNextServedMeal = eatNextServedMeal;
  G.disposeAllTrashToBin = disposeAllTrashToBin;
  G.updateDiegeticPrompt = updateDiegeticPrompt;
  G.syncWin98Tray = syncWin98Tray;
  G.closePcAppWindow = closePcAppWindow;
  G.openPcModal = openPcModal;
  G.closePcModal = closePcModal;
  G.triggerSleep = triggerSleep;
  G.finishNextDay = finishNextDay;
  G.triggerFaint = triggerFaint;
  G.triggerNearestInteraction = triggerNearestInteraction;

    const sim = {
      day: 1,
      minutes: 8 * 60, // 08:00
      money: getStartMoney('normal'),
      energy: 85,
      hunger: 76,
      mood: 80,
      kwh: 14.5,
      acOn: false,
      mie: 2,
      kopi: 2,
      susu: 2,
      telur: 3,
      snack: 2,
      fridgeFreshness: 100,
      rentCycle: 7,
      rentCost: 500000,
      upgrades: { pc: 1, bed: 1, coffee: 1 },
      decor: {
        lamp:    { owned: false, placed: false },
        posters: { owned: false, placed: false },
        vinyl:   { owned: false, placed: false },
        plant:   { owned: false, placed: false },
        neon:    { owned: false, placed: false }
      },
      equipment: {
        ram_16gb:        { owned: false, installed: false },
        ssd_512gb:       { owned: false, installed: false },
        cpu_midrange:    { owned: false, installed: false },
        gpu_entry:       { owned: false, installed: false },
        kb_mech:         { owned: false, installed: false },
        mouse_ergo:      { owned: false, installed: false },
        ergo_chair:      { owned: false, installed: false },
        tanaman_hias:    { owned: false, installed: false },
        poster_dinding:  { owned: false, installed: false },
        lampu_dekoratif: { owned: false, installed: false },
        karpet_premium:  { owned: false, installed: false },
        sprei_premium:   { owned: false, installed: false },
        led_rgb:         { owned: false, installed: false }
      },
      earnedToday: 0,
      spentToday: 0,
      paused: false,
      soundOn: true,
      nearestObj: null,
      activeJob: null,
      workPct: 0,
      beepTimer: 0,
      tokenReceipts: [],
      alarmMuteTimer: 0,
      cleanliness: 100,
      isFainting: false,
      faintCooldown: 0,
      lowStatusWarned: { energy: false, hunger: false },
      difficulty: 'normal',
      kwhLowWarned: false,
      mieToday: 0,
      mieStreakDays: 0,
      mieWarnedToday: false,
      gastritis: false,
      vitaminDays: 0,
      rsVisits: 0,
      lastEventDay: 0,
      pendingBorrowRequest: false,
      kasbon: {
        active: false,
        principal: 0,
        interest: 0,
        totalDue: 0,
        startDay: 0,
        dueDay: 0,
        overdueDays: 0,
        spamTimer: 0
      }
    }; G.sim = sim;

    // [Stage 3 Modularized] DIFFICULTY_PRESETS & DEV_MODE balance moved to src/config/game-config.js

    function getActiveDifficulty() {
      return DIFFICULTY_PRESETS[sim.difficulty] || DIFFICULTY_PRESETS.normal;
    }

    function applyDifficulty(diffId, resetRun = false) {
      const preset = DIFFICULTY_PRESETS[diffId] || DIFFICULTY_PRESETS.normal;
      sim.difficulty = preset.id;
      sim.rentCost = preset.rentCost;
      if (resetRun) {
        restartSim(false);
        sim.money = preset.startMoney;
        sim.kwh = preset.startKwh;
      }
      document.querySelectorAll('#diff-card-grid .diff-card').forEach(card => {
        card.classList.toggle('active', card.dataset.diff === preset.id);
      });
      const badge = document.getElementById('hud-diff-badge');
      if (badge) badge.textContent = preset.label;
      updateSimHUD();
      G.showToast(`Mode aktif: ${preset.label}`);
    }

    function openDifficultyModal() {
      const md = document.getElementById('modal-difficulty');
      if (!md) return;
      document.querySelectorAll('#diff-card-grid .diff-card').forEach(card => {
        card.classList.toggle('active', card.dataset.diff === sim.difficulty);
      });
      md.classList.add('open');
      sim.paused = true;
    }

    function closeDifficultyModal() {
      const md = document.getElementById('modal-difficulty');
      if (md) md.classList.remove('open');
      if (!sim.isFainting) sim.paused = false;
    }

    // Authentic Indonesian PLN "tit-tit-tit" critical alarm (3 quick soft beeps)
    function playPlnCriticalBeep() {
      if (!sim.soundOn || sim.alarmMuteTimer > 0) return;
      try {
        const ctx = getAudioCtx();
        const now = ctx.currentTime;
        const beepCount = sim.kwh <= 0.8 ? 3 : 2;
        for (let i = 0; i < beepCount; i++) {
          const t0 = now + i * 0.135;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(2480, t0);
          gain.gain.setValueAtTime(0.028, t0);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.08);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(t0);
          osc.stop(t0 + 0.085);
        }
      } catch (_) {}
    }

    function takeKasbonLoan(principal, interestRate) {
      if (sim.kasbon.active) {
        G.showToast('Lunasi kasbon aktif dulu sebelum pinjam lagi!');
        return false;
      }
      const interest = Math.round(principal * interestRate);
      const totalDue = principal + interest;
      sim.kasbon = {
        active: true,
        principal,
        interest,
        totalDue,
        startDay: sim.day,
        dueDay: sim.day + 3,
        overdueDays: 0,
        spamTimer: 0
      };
      sim.money += principal;
      G.logPhoneTx('Pencairan Kasbon Darurat', principal, 'in', { sender: 'PinjamKos Kilat', ref: 'KB-' + Math.floor(1000 + Math.random() * 9000), isNew: true });
      G.playKosPayChimeSfx();
      updateSimHUD();
      G.syncPhoneHUD();
      if (G.phoneState.open && G.phoneState.activeApp === 'kospay') G.renderPhoneApp('kospay');
      G.pushPhoneNotification({
        app: 'kospay',
        title: 'Kasbon Cair ke KosPay',
        amountText: '+' + formatRp(principal),
        desc: `Total tagihan ${formatRp(totalDue)} (bunga ${Math.round(interestRate * 100)}%). Jatuh tempo Hari ke-${sim.kasbon.dueDay}!`,
        footerHint: 'Buka KosPay untuk cek jatuh tempo'
      });
      return true;
    }

    function repayKasbonLoan() {
      if (!sim.kasbon.active) return false;
      const due = sim.kasbon.totalDue;
      if (sim.money < due) {
        playTone(220, 0.1, 'triangle', 0.05);
        G.showToast(`Saldo belum cukup untuk melunasi (${formatRp(due)})!`);
        return false;
      }
      sim.money -= due;
      sim.spentToday += due;
      G.logPhoneTx('Pelunasan Kasbon Darurat', due, 'out', { sender: 'PinjamKos Kilat' });
      sim.kasbon = { active: false, principal: 0, interest: 0, totalDue: 0, startDay: 0, dueDay: 0, overdueDays: 0, spamTimer: 0 };
      sim.mood = Math.min(100, sim.mood + 10);
      playTone(760, 0.12, 'sine', 0.06);
      updateSimHUD();
      G.syncPhoneHUD();
      if (G.phoneState.open && G.phoneState.activeApp === 'kospay') G.renderPhoneApp('kospay');
      G.showToast('Kasbon lunas! HP tenang dari spam penagih (+10% Mood).');
      return true;
    }

    function triggerKasbonSpam() {
      const spamMsgs = [
        `WOI BRO! Tagihan Kasbon ${formatRp(sim.kasbon.totalDue)} udah lewat jatuh tempo. Jangan pura-pura lupa ya!`,
        `[PinjamKos] Peringatan keras! Segera lunasi ${formatRp(sim.kasbon.totalDue)} hari ini atau kami WA Ibu Kos!`,
        `Halo, tim penagihan nih. Kalau belum transfer ${formatRp(sim.kasbon.totalDue)}, skor kos lo bakal jelek banget!`,
        `Jatuh tempo H+${sim.kasbon.overdueDays}! Gaji freelance lo ke mana aja sih? Lunasi sekarang di KosPay!`
      ];
      const msgText = spamMsgs[Math.floor(Math.random() * spamMsgs.length)];
      let dcChat = G.phoneState.chats.find(c => c.id === 'penagih');
      if (!dcChat) {
        dcChat = {
          id: 'penagih',
          name: 'PinjamKos Penagihan',
          role: 'Debt Collector',
          unread: true,
          messages: [],
          replies: ['Sabar bang, lagi nunggu transfer klien!', 'Oke, nanti langsung gue lunasi di KosPay']
        };
        G.phoneState.chats.unshift(dcChat);
      }
      dcChat.messages.push({ from: 'them', text: msgText });
      if (dcChat.messages.length > 10) dcChat.messages.shift();
      dcChat.unread = true;
      sim.mood = Math.max(0, sim.mood - 8);
      G.playWhatUpPopSfx();
      updateSimHUD();
      G.syncPhoneHUD();
      if (G.phoneState.open && G.phoneState.activeApp === 'whatup') G.renderPhoneApp('whatup');
      G.pushPhoneNotification({
        app: 'whatup',
        title: 'PinjamKos Penagihan (SPAM)',
        desc: msgText,
        footerHint: 'Mood -8%! Segera lunasi di KosPay',
        chatId: 'penagih'
      });
    }

    function handleBorrowFriendChoice(accept) {
      const bimaChat = G.phoneState.chats.find(c => c.id === 'bima');
      if (!sim.pendingBorrowRequest) return;
      sim.pendingBorrowRequest = false;
      if (accept) {
        if (sim.money < 100000) {
          G.showToast('Duit sendiri aja ngepas, nggak cukup buat minjemin Bima!');
          if (bimaChat) {
            bimaChat.messages.push({ from: 'me', text: 'Sorry bro, dompet gue sendiri lagi sekarat tanggal tua 😭' });
            bimaChat.messages.push({ from: 'them', text: 'Wkwk yaudah gapapa bro, nasib anak kos emang sama aja.' });
          }
          sim.mood = Math.max(0, sim.mood - 2);
        } else {
          sim.money -= 100000;
          sim.spentToday += 100000;
          sim.mood = Math.min(100, sim.mood + 12);
          G.logPhoneTx('Pinjemin Bima (Seratus)', 100000, 'out', { sender: 'Bima Kos' });
          if (bimaChat) {
            bimaChat.messages.push({ from: 'me', text: 'Nih gue transfer 100rb dulu ya, jangan lupa balikin!' });
            bimaChat.messages.push({ from: 'them', text: 'Mantap jiwa bro!! Berkah selalu, akhir bulan gue ganti ya 🙏' });
          }
          G.showToast('Pinjemin Bima Rp 100.000 (+12% Mood, semoga beneran dibalikin!).');
        }
      } else {
        sim.mood = Math.max(0, sim.mood - 2);
        if (bimaChat) {
          bimaChat.messages.push({ from: 'me', text: 'Waduh belum bisa bro, lagi ngumpulin buat bayar kos & token listrik 🙏' });
          bimaChat.messages.push({ from: 'them', text: 'Yah yaudah deh bro, nanti gue coba tanya Dimas aja.' });
        }
        G.showToast('Kamu menolak halus "pinjam dulu seratus" (-2% Mood).');
      }
      if (bimaChat) bimaChat.unread = false;
      updateSimHUD();
      G.syncPhoneHUD();
      if (G.phoneState.open && G.phoneState.activeApp === 'whatup') G.renderPhoneApp('whatup');
    }

    function triggerDailyRandomEvent() {
      if (sim.lastEventDay === sim.day) return;
      sim.lastEventDay = sim.day;
      const roll = sim.day % 5;
      if (roll === 4) {
        // Kuota HP habis mendadak (Rp 35.000)
        const fee = Math.min(sim.money, 35000);
        sim.money = Math.max(0, sim.money - fee);
        sim.spentToday += fee;
        if (fee > 0) G.logPhoneTx('Paket Kuota Darurat', fee, 'out', { sender: 'KosSel' });
        const txt = fee > 0
          ? 'Kuota internet HP habis pas lagi butuh! Otomatis beli paket darurat Rp 35.000.'
          : 'Kuota HP habis tapi saldo kosong—terpaksa numpang sinyal seadanya.';
        G.playWhatUpPopSfx();
        G.pushPhoneNotification({ app: 'kospay', title: 'Kuota HP Habis', desc: txt, footerHint: 'Cek mutasi di KosPay' });
        return;
      } else if (roll === 3) {
        // Patungan kondangan temen kos (Rp 30.000)
        const fee = Math.min(sim.money, 30000);
        sim.money = Math.max(0, sim.money - fee);
        sim.spentToday += fee;
        if (fee > 0) G.logPhoneTx('Patungan Kado Kondangan', fee, 'out', { sender: 'Grup Kos' });
        const txt = fee > 0
          ? 'Anak kamar 02 nikahan! Udah ikut patungan kado Rp 30.000 biar nggak sungkan.'
          : 'Anak kamar 02 nikahan, untung lagi tanggal tua jadi cuma kirim doa dulu.';
        G.playWhatUpPopSfx();
        G.pushPhoneNotification({ app: 'whatup', title: 'Grup Kos Melati', desc: txt, footerHint: 'Ketuk buat buka WhatUp', chatId: 'bima' });
        return;
      }
      if (roll === 2) {
        // Teman "pinjam dulu seratus"
        sim.pendingBorrowRequest = true;
        const bimaChat = G.phoneState.chats.find(c => c.id === 'bima');
        const txt = 'Bro, boleh pinjam dulu seratus gak? Akhir bulan pas gajian gue ganti, suer dah!';
        if (bimaChat) {
          bimaChat.messages.push({ from: 'them', text: txt });
          if (bimaChat.messages.length > 10) bimaChat.messages.shift();
          bimaChat.unread = true;
        }
        G.playWhatUpPopSfx();
        G.pushPhoneNotification({
          app: 'whatup',
          title: 'Bima (Teman Kos)',
          desc: txt,
          footerHint: 'Ketuk untuk tolak atau kasih di WhatUp',
          chatId: 'bima'
        });
      } else if (roll === 0) {
        // Iuran sampah / keamanan mendadak dari RT/Ibu Kos
        const fee = Math.min(sim.money, 25000);
        sim.money = Math.max(0, sim.money - fee);
        sim.spentToday += fee;
        if (fee > 0) G.logPhoneTx('Iuran Sampah & Keamanan RT', fee, 'out', { sender: 'Ibu Kos' });
        const ibuChat = G.phoneState.chats.find(c => c.id === 'ibukos');
        const txt = fee > 0
          ? `Mas, bulan ini ada iuran sampah & keamanan RT Rp 25.000 ya. Udah Ibu potong otomatis dari KosPay.`
          : `Mas, iuran sampah & keamanan RT Rp 15.000 belum bisa ketarik nih, saldonya kosong! Segera isi ya.`;
        if (ibuChat) {
          ibuChat.messages.push({ from: 'them', text: txt });
          if (ibuChat.messages.length > 10) ibuChat.messages.shift();
          ibuChat.unread = true;
        }
        G.playWhatUpPopSfx();
        G.pushPhoneNotification({
          app: 'whatup',
          title: 'Ibu Kos (Iuran RT)',
          desc: txt,
          footerHint: 'Ketuk untuk buka pesan Ibu Kos',
          chatId: 'ibukos'
        });
      } else {
        // Reminder tanggal tua & teguran santai Ibu Kos
        const ibuChat = G.phoneState.chats.find(c => c.id === 'ibukos');
        const txt = sim.money < 100000
          ? 'Mas, udah mulai tanggal tua nih, saldo tinggal tipis. Jangan lupa cari proyek di PC biar aman pas bayar kos!'
          : 'Pagi Mas, kamar jangan sampai numpuk sampah ya. Kalau token listrik bunyi tit-tit langsung diisi biar kulkas nggak basi.';
        if (ibuChat) {
          ibuChat.messages.push({ from: 'them', text: txt });
          if (ibuChat.messages.length > 10) ibuChat.messages.shift();
          ibuChat.unread = true;
        }
      }
      G.syncPhoneHUD();
    }
    // === GENERATED 3D ITEM ICONS & PROMO BANNERS (KOS_ART) ===
    const KOS_ART = {"icons":{"warteg":"./game-assets/images/img_1f477adfd43c6a.webp","mie":"./game-assets/images/img_6f7c5adab99d17.webp","kopi":"./game-assets/images/img_ad483ad148b258.webp","snack":"./game-assets/images/img_5d1df0623b9edc.webp","susu":"./game-assets/images/img_f26b97d92d5855.webp","telur":"./game-assets/images/img_0355a8eed8ebee.webp","token":"./game-assets/images/img_6b9db9d63461c4.webp","parcel":"./game-assets/images/img_7810bf40bf56ad.webp","upg_pc":"./game-assets/images/img_de7de9f1bca723.webp","upg_bed":"./game-assets/images/img_7f0b7603b2c2d1.webp","upg_coffee":"./game-assets/images/img_f6b52d430e58df.webp","decor_lamp":"./game-assets/images/img_25babeac3d8aa1.webp","decor_posters":"./game-assets/images/img_710059c3925198.webp","decor_vinyl":"./game-assets/images/img_683c5858ccb938.webp","decor_plant":"./game-assets/images/img_73319e107cb6fb.webp","decor_neon":"./game-assets/images/img_d7410cd331f269.webp"},"banners":{"warteg":"./game-assets/images/img_b04331c0dbe3cd.webp","token":"./game-assets/images/img_a38123e709ddb6.webp"}}; G.KOS_ART = KOS_ART;
    function hydrateKosArtUI() {
      // 1. PC KosMart Hero Banners
      const plnHero = document.querySelector('#tab-shop .km-hero-card.pln');
      if (plnHero && KOS_ART.banners.token) {
        plnHero.classList.add('has-banner');
        plnHero.style.backgroundImage = `linear-gradient(95deg, rgba(8, 22, 36, 0.92) 0%, rgba(10, 32, 52, 0.74) 48%, rgba(10, 32, 52, 0.14) 100%), url("${KOS_ART.banners.token}")`;
      }
      const padangHero = document.querySelector('#tab-shop .km-hero-card.warteg');
      if (padangHero && KOS_ART.banners.warteg) {
        padangHero.classList.add('has-banner');
        padangHero.style.backgroundImage = `linear-gradient(95deg, rgba(42, 16, 8, 0.92) 0%, rgba(56, 22, 10, 0.74) 48%, rgba(56, 22, 10, 0.14) 100%), url("${KOS_ART.banners.warteg}")`;
      }
      // 2. PC KosMart Product Card 3D Icons
      document.querySelectorAll('#tab-shop .km-prod-card').forEach((card) => {
        const buyBtn = card.querySelector('[data-buy]');
        const icoEl = card.querySelector('.km-prod-ico');
        if (!buyBtn || !icoEl) return;
        const id = buyBtn.dataset.buy;
        if (KOS_ART.icons[id]) {
          icoEl.classList.add('has-art');
          icoEl.innerHTML = `<img src="${KOS_ART.icons[id]}" alt="${id}">`;
        }
      });
      // 3. Hotbar Slots [1] Mi Cup & [2] Kopi 3D Icons
      [['slot-mie', 'mie'], ['slot-kopi', 'kopi']].forEach(([slotId, artKey]) => {
        const slot = document.getElementById(slotId);
        if (!slot || !KOS_ART.icons[artKey]) return;
        const svg = slot.querySelector('svg');
        if (svg) {
          const img = document.createElement('img');
          img.className = 'hot-slot-art';
          img.src = KOS_ART.icons[artKey];
          img.alt = artKey;
          svg.replaceWith(img);
        }
      });
    }
    hydrateKosArtUI();
    if (typeof G.renderPcUpgradePanel === 'function') G.renderPcUpgradePanel();


    // Synthesized Web Audio SFX (zero external files)
    G.audioCtx = null;
    function getAudioCtx() {
      if (!G.audioCtx) G.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (G.audioCtx.state === 'suspended') G.audioCtx.resume();
      return G.audioCtx;
    }
    function playTone(freq, dur, type = 'sine', vol = 0.08) {
      if (!sim.soundOn) return;
      try {
        if (!G.audioCtx) G.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (G.audioCtx.state === 'suspended') G.audioCtx.resume();
        const osc = G.audioCtx.createOscillator();
        const gain = G.audioCtx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol, G.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, G.audioCtx.currentTime + dur);
        osc.connect(gain);
        gain.connect(G.audioCtx.destination);
        osc.start();
        osc.stop(G.audioCtx.currentTime + dur);
      } catch (_) {}
    }

    function formatRp(n) {
      return 'Rp ' + Math.max(0, Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }

    function updateSimHUD() {
      const e = Math.round(THREE.MathUtils.clamp(sim.energy, 0, 100));
      const h = Math.round(THREE.MathUtils.clamp(sim.hunger, 0, 100));
      const m = Math.round(THREE.MathUtils.clamp(sim.mood, 0, 100));
      document.getElementById('bar-energy').style.width = e + '%';
      document.getElementById('txt-energy').textContent = e + '%';
      document.getElementById('bar-hunger').style.width = h + '%';
      document.getElementById('txt-hunger').textContent = h + '%';
      const _bEnEl = document.getElementById('bar-energy');
      const _bHuEl = document.getElementById('bar-hunger');
      if (_bEnEl) _bEnEl.style.filter = e <= 15 ? 'brightness(1.25) saturate(1.4)' : '';
      if (_bHuEl) _bHuEl.style.filter = h <= 10 ? 'brightness(1.25) saturate(1.4)' : '';
      document.getElementById('bar-mood').style.width = m + '%';
      document.getElementById('txt-mood').textContent = m + '%';
      const cl = Math.round(THREE.MathUtils.clamp(sim.cleanliness, 0, 100));
      const bCl = document.getElementById('bar-clean');
      const tCl = document.getElementById('txt-clean');
      if (bCl) bCl.style.width = cl + '%';
      if (tCl) tCl.textContent = cl + '%';

      const hh = String(Math.floor(sim.minutes / 60) % 24).padStart(2, '0');
      const mm = String(Math.floor(sim.minutes % 60)).padStart(2, '0');
      document.getElementById('hud-day').textContent = 'HARI ' + String(sim.day).padStart(2, '0');
      document.getElementById('hud-clock').textContent = hh + ':' + mm;
      document.getElementById('hud-money').textContent = formatRp(sim.money);
      const _kwhEl = document.getElementById('hud-kwh');
      const _kwhFill = document.getElementById('hud-kwh-fill');
      const _kwhDead = sim.kwh <= 0;
      const _kwhLow = sim.kwh > 0 && sim.kwh <= 2.0;
      document.getElementById('hud-kwh-val').textContent = sim.kwh.toFixed(1) + ' kWh' + (_kwhLow ? ' · KRITIS' : (_kwhDead ? ' · MATI' : ''));
      _kwhEl.classList.toggle('low', _kwhLow);
      _kwhEl.classList.toggle('dead', _kwhDead);
      if (_kwhFill) {
        const _kwhMax = Math.max(12, getActiveDifficulty().startKwh || 14.5);
        _kwhFill.style.width = Math.max(0, Math.min(100, Math.round((sim.kwh / _kwhMax) * 100))) + '%';
        _kwhFill.classList.toggle('low', _kwhLow);
        _kwhFill.classList.toggle('dead', _kwhDead);
      }
      const _diffBadge = document.getElementById('hud-diff-badge');
      if (_diffBadge) {
        const _dp = getActiveDifficulty();
        _diffBadge.textContent = _dp.label;
        _diffBadge.setAttribute('data-diff', _dp.id);
      }
      G.plnLedMat.color.setHex(sim.kwh <= 0 ? 0x111111 : 0x22c55e);
      if (typeof updatePlnMeter3D === 'function') updatePlnMeter3D();

      const daysLeft = sim.rentCycle - ((sim.day - 1) % sim.rentCycle);
      document.getElementById('hud-rent').textContent = 'Sewa: ' + daysLeft + 'H';
      document.getElementById('hud-ac-status').textContent = sim.acOn ? 'AC: ON (2x kWh)' : 'AC: OFF';
      document.getElementById('btn-ac-toggle').classList.toggle('active', sim.acOn);
      document.getElementById('qty-mie').textContent = sim.mie;
      document.getElementById('qty-kopi').textContent = sim.kopi;
      if (typeof G.syncFridgeUI === 'function') G.syncFridgeUI();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
      if (typeof syncWin98Tray === 'function') syncWin98Tray();
    }

    function syncLightingWithClock() {
      const hr = ((sim.minutes / 60) % 24 + 24) % 24;
      if (G.lightingState.targetHour === null) {
        G.applyLightingAtHour(hr);
      }
      if (sim.kwh <= 0 && G.state.lampsOn) {
        G.state.lampsOn = false;
        sim.acOn = false;
        G.updateLampIntensities();
        G.showToast('Token listrik habis! Beli token di HP [3]');
      }
    }

    // =========================================================================
    // TAHAP 1: KOSEXPRESS COURIER SYSTEM, LIVE TRACKING & 3D PHYSICAL PARCELS
    // =========================================================================
    const deliveryZoneGroup = new THREE.Group();
    deliveryZoneGroup.position.set(0.74, 0, 2.08);
    G.roomGroup.add(deliveryZoneGroup);

    // =========================================================================
    // =========================================================================
    // STAGE 4 PERSISTENCE: Single Source of Truth for Equipment, Upgrades & Decor
    // =========================================================================
    const STAGE4_STORAGE_KEY = 'anak_kos_stage4_prog_v1';

    function ensureObjUserData(obj) {
      if (obj && !obj.userData) obj.userData = {};
      return obj;
    }

    function saveStage4Progress() {
      try {
        if (typeof sim === 'undefined') return;
        const payload = {
          v: 1,
          freelanceDone: Number(sim.freelanceDone) || 0,
          equipment: {},
          upgrades: sim.upgrades ? {
            pc: Number(sim.upgrades.pc) || 1,
            bed: Number(sim.upgrades.bed) || 1,
            coffee: Number(sim.upgrades.coffee) || 1
          } : { pc: 1, bed: 1, coffee: 1 },
          decor: {}
        };
        if (sim.equipment) {
          Object.keys(sim.equipment).forEach(k => {
            const st = sim.equipment[k];
            if (st) payload.equipment[k] = { owned: !!st.owned, installed: !!st.installed };
          });
        }
        if (sim.decor) {
          Object.keys(sim.decor).forEach(k => {
            const st = sim.decor[k];
            if (st) payload.decor[k] = { owned: !!st.owned, placed: !!st.placed };
          });
        }
        localStorage.setItem(STAGE4_STORAGE_KEY, JSON.stringify(payload));
      } catch (err) {
        console.warn('[Stage4] Gagal simpan localStorage:', err);
      }
    }

    function loadStage4Progress() {
      try {
        if (typeof sim === 'undefined') return;
        G.ensureEquipmentState();
        const raw = localStorage.getItem(STAGE4_STORAGE_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);
        if (!data || typeof data !== 'object') return;
        if (typeof data.freelanceDone === 'number') sim.freelanceDone = Math.max(0, Math.floor(data.freelanceDone));
        if (data.upgrades && typeof data.upgrades === 'object') {
          if (!sim.upgrades) sim.upgrades = { pc: 1, bed: 1, coffee: 1 };
          ['pc', 'bed', 'coffee'].forEach(k => {
            const v = Number(data.upgrades[k]);
            if (Number.isFinite(v) && v >= 1) sim.upgrades[k] = Math.min(3, Math.floor(v));
          });
        }
        if (data.decor && typeof data.decor === 'object' && sim.decor) {
          Object.keys(sim.decor).forEach(k => {
            const d = data.decor[k];
            if (d && typeof d === 'object') {
              sim.decor[k].owned = !!d.owned;
              sim.decor[k].placed = !!d.owned && !!d.placed;
            }
          });
        }
        if (data.equipment && typeof data.equipment === 'object') {
          G.EQUIPMENT_CATALOG.forEach(spec => {
            const e = data.equipment[spec.id];
            if (e && typeof e === 'object') {
              sim.equipment[spec.id] = {
                owned: !!e.owned,
                installed: !!e.owned && !!e.installed
              };
            }
          });
        }
      } catch (err) {
        console.warn('[Stage4] Gagal baca localStorage:', err);
      }
    }

    // v12 JAPANDI 3D FURNITURE & DECOR SLOTS (Fixed Safe Slots, Zero Extra Lights)
    // =========================================================================
    (function buildV12EquipmentMeshes() {
      if (typeof THREE === 'undefined' || typeof G.roomGroup === 'undefined') return;
      const matOak = new THREE.MeshStandardMaterial({ color: 0xb99870, roughness: 0.72, metalness: 0.04 });
      const matWalnut = new THREE.MeshStandardMaterial({ color: 0x5c422f, roughness: 0.68, metalness: 0.05 });
      const matCeramic = new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.85, metalness: 0.02 });
      const matSage = new THREE.MeshStandardMaterial({ color: 0x7c9a82, roughness: 0.90, metalness: 0.02 });
      const matLeaf = new THREE.MeshStandardMaterial({ color: 0x4b7752, roughness: 0.78, metalness: 0.02 });
      const matOat = new THREE.MeshStandardMaterial({ color: 0xd9cfc0, roughness: 0.94, metalness: 0.0 });
      const matCharcoal = new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.72, metalness: 0.12 });
      const matWarmGlow = new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: 0xffc873, emissiveIntensity: 0.95, roughness: 0.5 });
      const matRgbCyan = ensureObjUserData(new THREE.MeshBasicMaterial({ color: 0xffd28a }));
      const matRgbViolet = ensureObjUserData(new THREE.MeshBasicMaterial({ color: 0xe6b57e }));

      // 1. Tanaman Hias (ceramic planter beside desk)
      const gPlant = new THREE.Group();
      gPlant.position.set(2.38, 0, -2.02);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.10, 0.24, 14), matCeramic);
      pot.position.y = 0.22;
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.12, 8), matWalnut);
      stand.position.y = 0.06;
      const leafGeo = new THREE.SphereGeometry(0.085, 8, 8);
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const lf = new THREE.Mesh(leafGeo, i % 2 === 0 ? matLeaf : matSage);
        lf.scale.set(1.2, 0.65, 0.75);
        lf.position.set(Math.cos(ang) * 0.10, 0.42 + (i % 2) * 0.07, Math.sin(ang) * 0.10);
        lf.rotation.y = -ang;
        gPlant.add(lf);
      }
      gPlant.add(stand, pot);
      gPlant.visible = false;
      G.roomGroup.add(gPlant);
      G.eqSlotMeshes.tanaman_hias = gPlant;

      // 2. Poster Dinding (framed oak botanical print on right wall above desk)
      const gPoster = new THREE.Group();
      gPoster.position.set(G.ROOM_W / 2 - 0.045, 1.82, -0.75);
      const pFrame = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.64, 0.48), matOak);
      const pCanvas = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.56, 0.40), matCeramic);
      const pArt = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.26, 0.20), matSage);
      pArt.position.y = 0.04;
      gPoster.add(pFrame, pCanvas, pArt);
      gPoster.visible = false;
      G.roomGroup.add(gPoster);
      G.eqSlotMeshes.poster_dinding = gPoster;

      // 3. Lampu Dekoratif (linen standing lantern, emissive only — zero extra PointLight)
      const gLamp = new THREE.Group();
      gLamp.position.set(-2.35, 0, -0.35);
      const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.04, 14), matWalnut);
      lBase.position.y = 0.02;
      const lPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.18, 8), matWalnut);
      lPole.position.y = 0.60;
      const lShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.36, 14), matWarmGlow);
      lShade.position.y = 1.24;
      gLamp.add(lBase, lPole, lShade);
      gLamp.visible = false;
      G.roomGroup.add(gLamp);
      G.eqSlotMeshes.lampu_dekoratif = gLamp;

      // 4. Karpet Premium (flat woven oatmeal rug beside bed)
      const gRug = new THREE.Group();
      gRug.position.set(-0.55, 0.008, 0.55);
      const rugOuter = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.008, 1.25), matCharcoal);
      const rugInner = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.010, 1.10), matOat);
      gRug.add(rugOuter, rugInner);
      gRug.visible = false;
      G.roomGroup.add(gRug);
      G.eqSlotMeshes.karpet_premium = gRug;

      // 5. Sprei Premium (tailored sage-linen mid-bed runner & oat bolster seated cleanly above duvet!)
      const gSprei = new THREE.Group();
      gSprei.position.set(-0.55, 0.625, -1.25);
      const throwBlanket = new THREE.Mesh(createRoundedBox(1.80, 0.018, 0.34, 0.008, 3), matSage);
      throwBlanket.position.set(0, 0.004, 0.24);
      const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.74, 16), matOat);
      bolster.rotation.z = Math.PI / 2;
      bolster.position.set(0, 0.072, -0.34);
      gSprei.add(throwBlanket, bolster);
      gSprei.visible = false;
      G.roomGroup.add(gSprei);
      G.eqSlotMeshes.sprei_premium = gSprei;

      // 6. LED RGB (subtle emissive strips behind desk — zero extra PointLight)
      const gLed = new THREE.Group();
      gLed.position.set(2.35, 0.76, -0.75);
      const strip1 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.018, 1.18), matRgbCyan);
      strip1.position.set(0.32, 0.02, 0);
      const strip2 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.018, 0.58), matRgbViolet);
      strip2.position.set(0.32, 0.24, 0);
      gLed.add(strip1, strip2);
      gLed.visible = false;
      G.roomGroup.add(gLed);
      G.eqSlotMeshes.led_rgb = gLed;

      // 7. Kursi Ergonomis (matte-charcoal mesh chair beside desk, safe non-colliding slot)
      const gChair = new THREE.Group();
      gChair.position.set(1.62, 0, -0.75);
      const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 10), matCharcoal);
      cBase.position.y = 0.06;
      const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.38, 8), matCharcoal);
      cStem.position.y = 0.25;
      const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), matCharcoal);
      cSeat.position.y = 0.45;
      const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 0.42), matCharcoal);
      cBack.position.set(-0.20, 0.74, 0);
      const cHead = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.24), matSage);
      cHead.position.set(-0.20, 1.09, 0);
      const cArmL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.05), matOak);
      cArmL.position.set(-0.04, 0.62, -0.22);
      const cArmR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.05), matOak);
      cArmR.position.set(-0.04, 0.62, 0.22);
      gChair.add(cBase, cStem, cSeat, cBack, cHead, cArmL, cArmR);
      gChair.visible = false;
      G.roomGroup.add(gChair);
      G.eqSlotMeshes.ergo_chair = gChair;

      // 8. Rak Buku Dinding (floating oak wall shelf on back wall — safe clearance from bed/PC/door)
      const gShelf = ensureObjUserData(new THREE.Group());
      gShelf.position.set(-1.72, 1.62, -G.ROOM_D / 2 + 0.11);
      const sBoard = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.76, 0.032, 0.18)), matOak));
      const sBrackL = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.025, 0.09, 0.14)), matWalnut));
      sBrackL.position.set(-0.28, -0.055, -0.01);
      const sBrackR = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.025, 0.09, 0.14)), matWalnut));
      sBrackR.position.set(0.28, -0.055, -0.01);
      const sBookColors = [0x8c5a44, 0x5c735f, 0xd4c3a3, 0x3b4252];
      sBookColors.forEach((col, bi) => {
        const bMat = ensureObjUserData(new THREE.MeshStandardMaterial({ color: col, roughness: 0.84 }));
        const bGeo = ensureObjUserData(new THREE.BoxGeometry(0.036, 0.19 + (bi % 2) * 0.03, 0.13));
        const bk = ensureObjUserData(new THREE.Mesh(bGeo, bMat));
        bk.position.set(-0.22 + bi * 0.044, 0.11 + (bi % 2) * 0.015, 0);
        gShelf.add(bk);
      });
      const sVase = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.CylinderGeometry(0.026, 0.040, 0.14, 12)), matCeramic));
      sVase.position.set(0.20, 0.086, 0.01);
      const sStem = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 6)), matLeaf));
      sStem.position.set(0.20, 0.21, 0.01);
      sStem.rotation.z = -0.18;
      gShelf.add(sBoard, sBrackL, sBrackR, sVase, sStem);
      gShelf.userData.stage4Decor = 'rak_buku_dinding';
      gShelf.visible = false;
      G.roomGroup.add(gShelf);
      G.eqSlotMeshes.rak_buku_dinding = gShelf;

      // 9. Diffuser Aroma Terapi (matte ceramic diffuser on deskGroup right edge)
      const gDiff = ensureObjUserData(new THREE.Group());
      const dY = (typeof G.DESK_SURFACE_Y === 'number') ? G.DESK_SURFACE_Y : 0.786;
      gDiff.position.set(0.60, dY, 0.20);
      const dfBody = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.CylinderGeometry(0.034, 0.046, 0.11, 14)), matCeramic));
      dfBody.position.y = 0.055;
      const dfTop = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.CylinderGeometry(0.016, 0.026, 0.03, 12)), matOak));
      dfTop.position.y = 0.12;
      const dfRing = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.TorusGeometry(0.038, 0.004, 8, 16)), matWarmGlow));
      dfRing.rotation.x = Math.PI / 2;
      dfRing.position.y = 0.022;
      gDiff.add(dfBody, dfTop, dfRing);
      gDiff.userData.stage4Decor = 'diffuser_meja';
      gDiff.visible = false;
      if (typeof G.deskGroup !== 'undefined') G.deskGroup.add(gDiff);
      else G.roomGroup.add(gDiff);
      G.eqSlotMeshes.diffuser_meja = gDiff;

      // =========================================================================
      // STAGE 4: 6 PHYSICAL 3D PC HARDWARE UPGRADE MESHES ON DESK
      // (Japandi cohesive, zero harsh neon, safe r128 userData)
      // =========================================================================
      if (typeof G.deskGroup !== 'undefined') {
        const matAnod = ensureObjUserData(new THREE.MeshStandardMaterial({ color: 0x2a2d34, roughness: 0.42, metalness: 0.65 }));
        const matAlum = ensureObjUserData(new THREE.MeshStandardMaterial({ color: 0xd4d0c8, roughness: 0.34, metalness: 0.78 }));
        const matBrassHw = ensureObjUserData(new THREE.MeshStandardMaterial({ color: 0xc9a66b, roughness: 0.32, metalness: 0.80 }));
        const matWarmLed = ensureObjUserData(new THREE.MeshBasicMaterial({ color: 0xffd79a }));
        const matTerraKey = ensureObjUserData(new THREE.MeshStandardMaterial({ color: 0xb86b4b, roughness: 0.76 }));

        // HW 1: RAM 16GB (warm amber glow bar accents on PC tower edge)
        const gRam = ensureObjUserData(new THREE.Group());
        gRam.position.set(0.56, dY, -0.06);
        [-0.018, 0.018].forEach(rz => {
          const stick = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.012, 0.14, 0.012)), matWarmLed));
          stick.position.set(0, 0.19, rz);
          gRam.add(stick);
        });
        const ramFrame = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.018, 0.16, 0.068)), matAnod));
        ramFrame.position.set(-0.008, 0.19, 0);
        gRam.add(ramFrame);
        gRam.userData.stage4Hw = 'ram_16gb';
        gRam.visible = false;
        G.deskGroup.add(gRam);
        G.eqSlotMeshes.ram_16gb = gRam;

        // HW 2: SSD 512GB (sleek aluminum NVMe external dock beside monitor)
        const gSsd = ensureObjUserData(new THREE.Group());
        gSsd.position.set(0.28, dY, -0.18);
        const ssdBody = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.11, 0.022, 0.068)), matAlum));
        ssdBody.position.y = 0.011;
        const ssdLed = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.026, 0.005, 0.006)), matWarmLed));
        ssdLed.position.set(0.025, 0.023, 0.026);
        const ssdGroove = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.088, 0.004, 0.036)), matAnod));
        ssdGroove.position.set(-0.006, 0.023, -0.006);
        gSsd.add(ssdBody, ssdLed, ssdGroove);
        gSsd.userData.stage4Hw = 'ssd_512gb';
        gSsd.visible = false;
        G.deskGroup.add(gSsd);
        G.eqSlotMeshes.ssd_512gb = gSsd;

        // HW 3: CPU Midrange (walnut & brass studio cooling riser block / vented chassis accent)
        const gCpu = ensureObjUserData(new THREE.Group());
        gCpu.position.set(0.56, dY, -0.06);
        const cpuPlate = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.21, 0.024, 0.34)), matWalnut));
        cpuPlate.position.set(0, 0.41, 0);
        const cpuRing = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.TorusGeometry(0.056, 0.007, 8, 20)), matBrassHw));
        cpuRing.rotation.x = Math.PI / 2;
        cpuRing.position.set(0, 0.425, -0.04);
        const cpuCore = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.CylinderGeometry(0.042, 0.042, 0.012, 16)), matAnod));
        cpuCore.position.set(0, 0.424, -0.04);
        gCpu.add(cpuPlate, cpuRing, cpuCore);
        gCpu.userData.stage4Hw = 'cpu_midrange';
        gCpu.visible = false;
        G.deskGroup.add(gCpu);
        G.eqSlotMeshes.cpu_midrange = gCpu;

        // HW 4: GPU Entry (Secondary portrait monitor on left side of desk with warm studio UI CanvasTexture)
        const gGpu = ensureObjUserData(new THREE.Group());
        gGpu.position.set(-0.52, dY, -0.15);
        gGpu.rotation.y = 0.42;
        const mStandBase = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.14, 0.012, 0.12)), matAnod));
        mStandBase.position.y = 0.006;
        const mStandArm = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.024, 0.30, 0.024)), matAnod));
        mStandArm.position.set(0, 0.155, -0.03);
        const mBezel = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.27, 0.44, 0.020)), matAnod));
        mBezel.position.set(0, 0.31, 0);
        let sideTex = null;
        try {
          if (typeof document !== 'undefined' && document.createElement) {
            const sc = document.createElement('canvas');
            sc.width = 128; sc.height = 208;
            const sctx = sc.getContext('2d');
            if (sctx) {
              sctx.fillStyle = '#1f2329';
              sctx.fillRect(0, 0, 128, 208);
              sctx.fillStyle = '#2d333d';
              sctx.fillRect(8, 10, 112, 18);
              sctx.fillStyle = '#e6b57e';
              sctx.fillRect(14, 16, 42, 6);
              const barCols = ['#7c9a82', '#d9a86c', '#b86b4b', '#8fa3b0'];
              for (let r = 0; r < 10; r++) {
                sctx.fillStyle = barCols[r % barCols.length];
                sctx.fillRect(12, 42 + r * 14, 24 + ((r * 23) % 72), 6);
              }
              sideTex = ensureObjUserData(new THREE.CanvasTexture(sc));
              if (typeof THREE.sRGBEncoding !== 'undefined') sideTex.encoding = THREE.sRGBEncoding;
            }
          }
        } catch (_) {}
        const mScreenMat = ensureObjUserData(new THREE.MeshStandardMaterial({
          color: sideTex ? 0xffffff : 0x2f3540,
          map: sideTex || null,
          emissive: 0xffd79a,
          emissiveIntensity: 0.22,
          roughness: 0.25
        }));
        const mScreen = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.PlaneGeometry(0.24, 0.40)), mScreenMat));
        mScreen.position.set(0, 0.31, 0.0115);
        gGpu.add(mStandBase, mStandArm, mBezel, mScreen);
        gGpu.userData.stage4Hw = 'gpu_entry';
        gGpu.visible = false;
        G.deskGroup.add(gGpu);
        G.eqSlotMeshes.gpu_entry = gGpu;

        // HW 5: Keyboard Mechanical (warm cream/terracotta/sage custom keycap deck)
        const gKb = ensureObjUserData(new THREE.Group());
        gKb.position.set(-0.08, dY + 0.008, 0.14);
        const kbTray = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.36, 0.020, 0.135)), matOak));
        kbTray.position.y = 0.010;
        const kbBaseKeys = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.33, 0.012, 0.105)), matCeramic));
        kbBaseKeys.position.set(0, 0.022, 0);
        const kbEsc = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.028, 0.014, 0.024)), matTerraKey));
        kbEsc.position.set(-0.145, 0.024, -0.036);
        const kbEnter = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.044, 0.014, 0.024)), matSage));
        kbEnter.position.set(0.135, 0.024, 0.002);
        const kbSpace = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.125, 0.014, 0.022)), matTerraKey));
        kbSpace.position.set(-0.01, 0.024, 0.038);
        gKb.add(kbTray, kbBaseKeys, kbEsc, kbEnter, kbSpace);
        gKb.userData.stage4Hw = 'kb_mech';
        gKb.visible = false;
        G.deskGroup.add(gKb);
        G.eqSlotMeshes.kb_mech = gKb;

        // HW 6: Mouse Ergonomis (sculpted vertical mouse + walnut wrist pad)
        const gMouse = ensureObjUserData(new THREE.Group());
        gMouse.position.set(0.24, dY + 0.008, 0.15);
        const mPad = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.12, 0.010, 0.065)), matWalnut));
        mPad.position.set(0, 0.005, 0.055);
        const mShell = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.CylinderGeometry(0.022, 0.034, 0.056, 12)), matCharcoal));
        mShell.position.set(0, 0.032, -0.005);
        mShell.rotation.z = -0.32;
        const mTrim = ensureObjUserData(new THREE.Mesh(ensureObjUserData(new THREE.BoxGeometry(0.010, 0.022, 0.012)), matBrassHw));
        mTrim.position.set(-0.01, 0.048, -0.022);
        gMouse.add(mPad, mShell, mTrim);
        gMouse.userData.stage4Hw = 'mouse_ergo';
        gMouse.visible = false;
        G.deskGroup.add(gMouse);
        G.eqSlotMeshes.mouse_ergo = gMouse;
      }

      // Restore saved Stage 4 upgrades, equipment, and decor from localStorage!
      if (typeof loadStage4Progress === 'function') loadStage4Progress();
      if (typeof G.syncRoomUpgradeMeshes === 'function') G.syncRoomUpgradeMeshes(null);
    })();


    // Textured dark-charcoal woven entryway drop mat right beside the doorway
    function createDeliveryMatTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#1b1f27'; g.fillRect(0, 0, 256, 128);
      g.fillStyle = 'rgba(255,255,255,0.035)';
      for (let y = 6; y < 122; y += 6) g.fillRect(8, y, 240, 2);
      g.strokeStyle = 'rgba(148,163,184,0.28)'; g.lineWidth = 3;
      g.strokeRect(7, 7, 242, 114);
      g.fillStyle = 'rgba(203,213,225,0.34)';
      g.font = 'bold 13px monospace';
      g.textAlign = 'center';
      g.fillText('DROP ZONE PAKET · KAMAR 04', 128, 70);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    const delivMatMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 0.008, 0.46),
      new THREE.MeshStandardMaterial({ map: createDeliveryMatTex(), roughness: 0.92, metalness: 0.04 })
    );
    delivMatMesh.position.y = 0.004;
    deliveryZoneGroup.add(delivMatMesh);

    // Subtle glowing status perimeter trim (lights up only when parcels are waiting!)
    const deliveryBeaconMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0 });
    const beaconRimGeo = new THREE.PlaneGeometry(0.88, 0.50);
    beaconRimGeo.rotateX(-Math.PI / 2);
    const deliveryBeaconMesh = new THREE.Mesh(beaconRimGeo, deliveryBeaconMat);
    deliveryBeaconMesh.position.y = 0.002;
    deliveryZoneGroup.add(deliveryBeaconMesh);

    // Cached corrugated kraft cardboard texture
    function createKraftTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#b98d5c'; g.fillRect(0, 0, 256, 256);
      g.fillStyle = 'rgba(92, 60, 28, 0.08)';
      for (let y = 0; y < 256; y += 4) g.fillRect(0, y, 256, 1.5);
      for (let i = 0; i < 400; i++) {
        g.fillStyle = i % 2 ? 'rgba(255,245,230,0.06)' : 'rgba(60,35,12,0.06)';
        g.fillRect((i * 53) % 256, (i * 97) % 256, 3, 1);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    const matParcelKraft = new THREE.MeshStandardMaterial({ map: createKraftTex(), roughness: 0.88, metalness: 0.02 });
    const matColdBox  = new THREE.MeshStandardMaterial({ color: 0xe6f0fa, roughness: 0.55, metalness: 0.05 });
    const matFoodBox  = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.82, metalness: 0.02 });
    const matKraftTape = new THREE.MeshStandardMaterial({ color: 0xd9b382, roughness: 0.42, metalness: 0.06 });
    const matColdTape  = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.08 });
    const matFoodTape  = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45, metalness: 0.05 });

    function createShippingLabelTex(title, tag, accentHex) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#f8fafc'; g.fillRect(0, 0, 256, 128);
      g.fillStyle = accentHex; g.fillRect(0, 0, 256, 28);
      g.fillStyle = '#ffffff'; g.font = 'bold 14px monospace'; g.fillText('KOSEXPRESS · ' + tag, 10, 19);
      g.fillStyle = '#1c1c1e'; g.font = 'bold 16px sans-serif'; g.fillText(title.slice(0, 22), 10, 54);
      g.fillStyle = '#475569'; g.font = '12px monospace'; g.fillText('TUJUAN: KAMAR 04', 10, 74);
      // Barcode stripes
      g.fillStyle = '#1c1c1e';
      for (let x = 10; x < 240; x += 6) {
        const bw = ((x * 7) % 3) + 1.5;
        g.fillRect(x, 86, bw, 28);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    const PARCEL_SLOTS = [
      { x: -0.25, z: -0.09 }, { x: 0.00, z: -0.09 }, { x: 0.25, z: -0.09 },
      { x: -0.25, z:  0.10 }, { x: 0.00, z:  0.10 }, { x: 0.25, z:  0.10 }
    ];


    // === TAHAP 2: SISTEM METERAN LISTRIK PLN 3D, STRUK TOKEN 20 DIGIT & KEYPAD ===
    const plnState = {
      open: false,
      input: '',
      statusMsg: '',
      statusType: '',
      statusTimer: 0,
      autoTyping: null,
      lastCanvasKey: '',
      pulseFlash: 0
    }; G.plnState = plnState;

    function formatToken20(raw) {
      const clean = String(raw || '').replace(/\D/g, '').slice(0, 20);
      return clean.replace(/(.{4})/g, '$1-').replace(/-$/, '');
    }

    function generateToken20() {
      let s = '';
      for (let i = 0; i < 20; i++) s += Math.floor(Math.random() * 10);
      return s;
    }

    function updatePlnMeter3D(force = false) {
      if (typeof G.plnLcdCtx === 'undefined') return;
      const kwhStr = sim.kwh.toFixed(2);
      const loadVa = sim.kwh <= 0 ? '0 VA' : (sim.acOn ? '900 VA' : (G.state.lampsOn ? '450 VA' : '150 VA'));
      let stateTag = sim.kwh <= 0 ? 'PADAM' : (sim.kwh < 3.0 ? 'KREDIT RENDAH' : 'AKTIF');
      if (plnState.statusTimer > 0 && plnState.statusMsg) stateTag = plnState.statusMsg;
      const unredeemed = sim.tokenReceipts.filter(r => !r.used).length;
      const key = `${kwhStr}|${loadVa}|${stateTag}|${plnState.statusType}|${unredeemed}`;
      if (!force && key === plnState.lastCanvasKey) return;
      plnState.lastCanvasKey = key;

      const ctx = G.plnLcdCtx;
      if (sim.kwh <= 0 && plnState.statusType !== 'ok') {
        ctx.fillStyle = '#17202e';
        ctx.fillRect(0, 0, 256, 128);
        ctx.fillStyle = '#64748b';
        ctx.textAlign = 'left';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('PADAM · 0 VA', 14, 28);
        ctx.font = 'bold 42px monospace';
        ctx.fillText('0.00 kWh', 14, 84);
        ctx.font = 'bold 14px monospace';
        ctx.fillText('ISI TOKEN [E]', 14, 112);
      } else {
        const isOk = plnState.statusType === 'ok' && plnState.statusTimer > 0;
        const isLow = sim.kwh < 3.0;
        ctx.fillStyle = isOk ? '#86efac' : (isLow ? '#fca5a5' : '#a8c29e');
        ctx.fillRect(0, 0, 256, 128);
        ctx.fillStyle = isOk ? '#052e16' : (isLow ? '#450a0a' : '#0f1d14');
        ctx.textAlign = 'left';
        ctx.font = 'bold 15px monospace';
        ctx.fillText(stateTag.slice(0, 15), 12, 26);
        ctx.textAlign = 'right';
        ctx.fillText(loadVa, 244, 26);
        ctx.font = 'bold 40px monospace';
        ctx.fillText(kwhStr + ' kWh', 244, 82);
        ctx.textAlign = 'left';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(unredeemed > 0 ? `STRUK SIAP: ${unredeemed} [E]` : 'PLN PRABAYAR · 54120884910', 12, 114);
      }
      G.plnLcdTex.needsUpdate = true;
    }

    function pushPlnWhatUpReceipt(receipt) {
      if (typeof G.phoneState === 'undefined' || !G.phoneState.chats) return;
      let plnChat = G.phoneState.chats.find(c => c.id === 'pln');
      const hh = String(Math.floor(sim.minutes / 60) % 24).padStart(2, '0');
      const mm = String(Math.floor(sim.minutes % 60)).padStart(2, '0');
      const timeStr = hh + ':' + mm;
      const text = `STRUK TOKEN PLN (+${receipt.kwh} kWh)\nID Meter: 54120884910\nKode: ${receipt.formatted}\nInput di Meteran PLN dinding [E].`;
      if (!plnChat) {
        plnChat = {
          id: 'pln',
          name: 'PLN Prabayar',
          role: 'Struk Token Resmi',
          avatar: 'PL',
          color: '#eab308',
          unread: true,
          messages: [],
          replies: [
            { text: 'Oke siap, langsung diinput ke meteran!', mood: 1, reply: 'Terima kasih telah menggunakan Layanan PLN Prabayar.' }
          ]
        };
        G.phoneState.chats.unshift(plnChat);
      }
      plnChat.unread = true;
      plnChat.messages.push({ from: 'them', text, time: timeStr });
      if (plnChat.messages.length > 8) plnChat.messages.shift();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
    }

    function issuePlnTokenReceipt(kwhAmount = 10) {
      const code = generateToken20();
      const formatted = formatToken20(code);
      const hh = String(Math.floor(sim.minutes / 60) % 24).padStart(2, '0');
      const mm = String(Math.floor(sim.minutes % 60)).padStart(2, '0');
      const receipt = {
        id: Date.now() + Math.floor(Math.random() * 1000),
        code,
        formatted,
        kwh: kwhAmount,
        timeStr: `${hh}:${mm}`,
        used: false
      };
      sim.tokenReceipts.unshift(receipt);
      pushPlnWhatUpReceipt(receipt);
      updatePlnMeter3D(true);
      G.showToast('Token 20 digit masuk! Masukin di Meteran PLN [E].');
      return receipt;
    }

    function renderPlnModalUI() {
      const lcd = document.getElementById('pln-lcd');
      const stEl = document.getElementById('pln-lcd-status');
      const ldEl = document.getElementById('pln-lcd-load');
      const mainEl = document.getElementById('pln-lcd-main');
      const digEl = document.getElementById('pln-lcd-digits');
      if (!lcd) return;

      const loadVa = sim.kwh <= 0 ? '0 VA' : (sim.acOn ? '900 VA' : (G.state.lampsOn ? '450 VA' : '150 VA'));
      ldEl.textContent = loadVa;

      lcd.classList.remove('low', 'off', 'ok', 'err');
      if (plnState.statusTimer > 0 && plnState.statusType) {
        lcd.classList.add(plnState.statusType);
        stEl.textContent = plnState.statusType === 'ok' ? 'SUKSES' : 'DITOLAK';
        mainEl.textContent = plnState.statusMsg;
        digEl.textContent = plnState.statusType === 'ok'
          ? `TOTAL: ${sim.kwh.toFixed(2)} kWh`
          : 'CEK 20 DIGIT STRUK';
      } else {
        if (sim.kwh <= 0) {
          lcd.classList.add('off');
          stEl.textContent = 'PADAM';
        } else if (sim.kwh < 3.0) {
          lcd.classList.add('low');
          stEl.textContent = sim.alarmMuteTimer > 0 ? 'RENDAH (SENYAP)' : 'KREDIT RENDAH';
        } else {
          stEl.textContent = 'AKTIF';
        }
        mainEl.textContent = `${sim.kwh.toFixed(2)} kWh`;
        digEl.textContent = plnState.input.length > 0
          ? formatToken20(plnState.input)
          : 'SIAP INPUT 20 DIGIT';
      }

      const pwrLed = document.getElementById('pln-led-pwr');
      const plsLed = document.getElementById('pln-led-pulse');
      if (pwrLed) pwrLed.classList.toggle('on', sim.kwh > 0);
      if (plsLed) plsLed.classList.toggle('on', sim.kwh < 3.0 || plnState.statusType === 'err');

      const vaEl = document.getElementById('pln-kpi-va');
      const devEl = document.getElementById('pln-kpi-dev');
      const stKpi = document.getElementById('pln-kpi-state');
      const almEl = document.getElementById('pln-kpi-alarm');
      if (vaEl) vaEl.textContent = loadVa;
      if (devEl) {
        const lStr = G.state.lampsOn ? 'Lampu Nyala' : 'Lampu Mati';
        const aStr = sim.acOn ? 'AC Nyala' : 'AC Mati';
        devEl.textContent = sim.kwh <= 0 ? 'Semua perangkat padam' : `${lStr} · ${aStr}`;
      }
      if (stKpi) {
        stKpi.classList.remove('good', 'warn');
        if (sim.kwh <= 0) { stKpi.textContent = 'PADAM'; stKpi.classList.add('warn'); }
        else if (sim.kwh < 3.0) { stKpi.textContent = 'KRITIS'; stKpi.classList.add('warn'); }
        else { stKpi.textContent = 'AMAN'; stKpi.classList.add('good'); }
      }
      if (almEl) {
        almEl.textContent = sim.alarmMuteTimer > 0
          ? `Alarm senyap (${Math.ceil(sim.alarmMuteTimer)} dtk)`
          : (sim.kwh < 3.0 ? 'Buzzer aktif — segera isi!' : 'Alarm batas < 3,0 kWh');
      }

      const list = document.getElementById('pln-receipt-list');
      const cntEl = document.getElementById('pln-receipt-count');
      const activeList = sim.tokenReceipts.filter(r => !r.used);
      if (cntEl) cntEl.textContent = `${activeList.length} struk token belum terpakai`;
      if (list) {
        if (!sim.tokenReceipts.length) {
          list.innerHTML = `<div class="pln-empty-box">Belum ada struk token.<br>Beli <strong>Token Listrik PLN</strong> di KosMart (HP) untuk mendapatkan 20 digit kode token.</div>`;
        } else {
          list.innerHTML = sim.tokenReceipts.slice(0, 6).map(r => `
            <div class="pln-receipt-card ${r.used ? 'used' : ''}">
              <div class="pln-receipt-top">
                <span>STRUK PLN · ${r.timeStr}</span>
                <span class="pln-receipt-badge">${r.used ? 'TERPAKAI' : '+' + r.kwh + ' kWh'}</span>
              </div>
              <div class="pln-receipt-code">${r.formatted}</div>
              ${r.used ? '' : `<button class="pln-auto-btn" data-pln-auto="${r.code}">Isi Otomatis ke Keypad</button>`}
            </div>
          `).join('');
        }
      }
    }

    function stopPlnAutoType() {
      if (plnState.autoTyping) {
        clearInterval(plnState.autoTyping);
        plnState.autoTyping = null;
      }
    }

    function openPlnModal() {
      if (G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active) return;
      stopPlnAutoType();
      plnState.open = true;
      plnState.input = '';
      plnState.statusMsg = '';
      plnState.statusType = '';
      plnState.statusTimer = 0;
      sim.paused = true;
      renderPlnModalUI();
      document.getElementById('modal-pln').classList.add('open');
      playTone(620, 0.06, 'sine', 0.05);
    }

    function closePlnModal() {
      if (!plnState.open) return;
      stopPlnAutoType();
      plnState.open = false;
      sim.paused = false;
      document.getElementById('modal-pln').classList.remove('open');
      playTone(340, 0.06, 'sine', 0.04);
    }

    function flashPlnKey(k) {
      const btn = document.querySelector(`#pln-keypad [data-pln-key="${k}"]`);
      if (!btn) return;
      btn.classList.add('pressed');
      setTimeout(() => btn.classList.remove('pressed'), 95);
    }

    function pressPlnKey(k) {
      if (!plnState.open) return;
      flashPlnKey(k);
      if (k === 'BACK') {
        plnState.input = plnState.input.slice(0, -1);
        playTone(1320, 0.045, 'square', 0.025);
        renderPlnModalUI();
        return;
      }
      if (k === 'ENTER') {
        submitPlnInput();
        return;
      }
      if (/^[0-9]$/.test(k)) {
        if (plnState.statusTimer > 0) {
          plnState.statusTimer = 0;
          plnState.statusType = '';
          plnState.statusMsg = '';
        }
        if (plnState.input.length < 20) {
          plnState.input += k;
          playTone(1860, 0.04, 'square', 0.028);
          renderPlnModalUI();
        } else {
          playTone(420, 0.06, 'sawtooth', 0.03);
        }
      }
    }

    function submitPlnInput() {
      const code = plnState.input;
      if (!code) {
        playTone(300, 0.08, 'sawtooth', 0.03);
        return;
      }
      if (code === '812') {
        sim.alarmMuteTimer = 90;
        plnState.input = '';
        plnState.statusMsg = 'ALARM SENYAP';
        plnState.statusType = 'ok';
        plnState.statusTimer = 2.0;
        playTone(1100, 0.08, 'sine', 0.06);
        setTimeout(() => playTone(1480, 0.12, 'sine', 0.06), 90);
        G.showToast('812 masuk—bunyi meteran diam 90 detik.');
        renderPlnModalUI();
        updatePlnMeter3D(true);
        return;
      }
      if (code === '00') {
        plnState.input = '';
        plnState.statusMsg = `${sim.kwh.toFixed(2)} kWh`;
        plnState.statusType = 'ok';
        plnState.statusTimer = 1.6;
        playTone(1240, 0.08, 'sine', 0.05);
        renderPlnModalUI();
        return;
      }

      const match = sim.tokenReceipts.find(r => !r.used && r.code === code);
      if (match) {
        match.used = true;
        const wasBlackout = sim.kwh <= 0;
        sim.kwh += match.kwh;
        sim.alarmMuteTimer = 0;
        if (wasBlackout) {
          G.state.lampsOn = true;
          G.updateLampIntensities();
        }
        plnState.input = '';
        plnState.statusMsg = `BENAR +${match.kwh} kWh`;
        plnState.statusType = 'ok';
        plnState.statusTimer = 2.6;
        playTone(987.77, 0.09, 'triangle', 0.07);
        setTimeout(() => playTone(1318.51, 0.11, 'triangle', 0.07), 95);
        setTimeout(() => playTone(1975.53, 0.22, 'sine', 0.075), 195);
        updateSimHUD();
        if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
        updatePlnMeter3D(true);
        renderPlnModalUI();
        G.showToast(`Token masuk! +${match.kwh} kWh.`);
      } else {
        plnState.input = '';
        plnState.statusMsg = 'GAGAL';
        plnState.statusType = 'err';
        plnState.statusTimer = 1.8;
        playTone(190, 0.18, 'sawtooth', 0.06);
        setTimeout(() => playTone(150, 0.22, 'sawtooth', 0.06), 190);
        renderPlnModalUI();
        updatePlnMeter3D(true);
      }
    }

    function autoTypePlnToken(code) {
      stopPlnAutoType();
      plnState.input = '';
      plnState.statusTimer = 0;
      plnState.statusType = '';
      renderPlnModalUI();
      let idx = 0;
      plnState.autoTyping = setInterval(() => {
        if (!plnState.open) { stopPlnAutoType(); return; }
        if (idx < code.length) {
          pressPlnKey(code[idx]);
          idx++;
        } else {
          stopPlnAutoType();
          setTimeout(() => { if (plnState.open) pressPlnKey('ENTER'); }, 140);
        }
      }, 42);
    }

    document.getElementById('btn-close-pln').addEventListener('click', closePlnModal);
    document.getElementById('pln-keypad').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pln-key]');
      if (!btn) return;
      stopPlnAutoType();
      pressPlnKey(btn.dataset.plnKey);
    });
    document.getElementById('pln-receipt-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pln-auto]');
      if (!btn) return;
      autoTypePlnToken(btn.dataset.plnAuto);
    });
    document.querySelectorAll('#modal-pln [data-pln-shortcut]').forEach((btn) => {
      btn.addEventListener('click', () => {
        autoTypePlnToken(btn.dataset.plnShortcut);
      });
    });

    // =========================================================================
    // GENESIS ENGINE — BESPOKE 3D UNBOXING PARCELS & 19 STUDIO HERO MODELS
    // Tiered Packaging: Tech Collector / Japandi Studio / Cold-Chain / Culinary
    // =========================================================================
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

      const boxMat   = isTech ? matTechBox   : (isDecor ? matDecorBox   : (isCold ? matColdBox   : (order.item === 'warteg' ? matFoodBox : matParcelKraft)));
      const innerMat = isTech ? matTechInner : (isDecor ? matDecorInner : (isCold ? matColdInner : matParcelInner));
      const tapeMat  = isTech ? matTechTape  : (isDecor ? matDecorTape  : (isCold ? matColdTape  : matFoodTape));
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
        map: createShippingLabelTex(order.label, tag, accent),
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
          playTone(135, 0.065, 'triangle', 0.12);
          playTone(95, 0.055, 'sine', 0.10);
        }, delay);
      });
    }

    function playUnboxLiftSound() {
      // Soft rising levitation hum
      playTone(196, 0.18, 'sine', 0.045);
      setTimeout(() => playTone(261.63, 0.20, 'triangle', 0.045), 140);
      setTimeout(() => playTone(329.63, 0.22, 'sine', 0.04), 300);
    }

    function playUnboxTensionSound() {
      // Subtle anticipation rattle ticks leading into the burst
      [0, 120, 230, 320, 395].forEach((delay, idx) => {
        setTimeout(() => {
          playTone(240 + idx * 55, 0.055, 'triangle', 0.035 + idx * 0.006);
        }, delay);
      });
    }

    function playUnboxPopSound(cat) {
      // Layered tactile tape-rip + woody cardboard pop + category-tailored reveal chord
      playTone(145, 0.07, 'sawtooth', 0.055);
      setTimeout(() => playTone(92, 0.09, 'triangle', 0.075), 25);
      if (cat === 'tech') {
        // Rich studio synth fifth + warm shimmer
        setTimeout(() => playTone(293.66, 0.24, 'triangle', 0.065), 55);
        setTimeout(() => playTone(440.00, 0.24, 'triangle', 0.065), 125);
        setTimeout(() => playTone(587.33, 0.28, 'sine', 0.070), 205);
        setTimeout(() => playTone(880.00, 0.36, 'sine', 0.065), 290);
      } else if (cat === 'decor') {
        // Warm organic marimba chord
        setTimeout(() => playTone(392.00, 0.20, 'sine', 0.065), 55);
        setTimeout(() => playTone(493.88, 0.22, 'sine', 0.065), 130);
        setTimeout(() => playTone(587.33, 0.26, 'triangle', 0.060), 210);
        setTimeout(() => playTone(783.99, 0.34, 'sine', 0.060), 295);
      } else {
        // Crisp culinary / cold-chain major-9th reveal arpeggio
        setTimeout(() => playTone(523.25, 0.16, 'triangle', 0.065), 60);
        setTimeout(() => playTone(659.25, 0.16, 'triangle', 0.065), 135);
        setTimeout(() => playTone(783.99, 0.20, 'sine', 0.070), 215);
        setTimeout(() => playTone(1046.50, 0.30, 'sine', 0.060), 300);
      }
    }

    function playUnboxAbsorbSound() {
      // Clean pickup chime right when item enters inventory
      playTone(880, 0.09, 'sine', 0.07);
      setTimeout(() => playTone(1174.66, 0.14, 'triangle', 0.075), 75);
      setTimeout(() => playTone(1567.98, 0.18, 'sine', 0.055), 150);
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
      const hh = String(Math.floor(sim.minutes / 60) % 24).padStart(2, '0');
      const mm = String(Math.floor(sim.minutes % 60)).padStart(2, '0');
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
      const slotCounts = new Array(PARCEL_SLOTS.length).fill(0);
      deliverySystem.parcels.forEach(p => { slotCounts[p.slotIdx]++; });
      let bestSlot = 0;
      for (let i = 1; i < slotCounts.length; i++) {
        if (slotCounts[i] < slotCounts[bestSlot]) bestSlot = i;
      }
      const layer = slotCounts[bestSlot];
      const slot = PARCEL_SLOTS[bestSlot];

      const mesh = createParcelBoxMesh(order);
      const baseY = 0.008 + layer * 0.168;
      mesh.position.set(slot.x, baseY + 0.35, slot.z);
      mesh.rotation.y = ((order.id * 37) % 15 - 7) * 0.02;
      mesh.scale.set(0.85, 0.85, 0.85);
      deliveryZoneGroup.add(mesh);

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
        sim.mie += 2;
        G.showToast('Unboxing selesai! +2 Mi Cup masuk slot [1]');
      } else if (item === 'kopi') {
        sim.kopi += 2;
        G.showToast('Unboxing selesai! +2 Kopi Sachet masuk slot [2]');
      } else if (item === 'susu') {
        sim.susu += 2;
        if (sim.kwh > 0) sim.fridgeFreshness = 100;
        G.showToast('Unboxing selesai! +2 Susu UHT tersimpan di Kulkas');
      } else if (item === 'telur') {
        sim.telur += 3;
        if (sim.kwh > 0) sim.fridgeFreshness = 100;
        G.showToast('Unboxing selesai! +3 Telur Segar tertata di Kulkas');
      } else if (item === 'snack') {
        sim.snack += 2;
        if (sim.kwh > 0) sim.fridgeFreshness = 100;
        G.showToast('Unboxing selesai! +2 Camilan masuk Kulkas');
      } else if (item === 'warteg') {
        serveWartegOnTable();
      } else if (typeof item === 'string' && item.startsWith('eq:')) {
        const eqId = item.slice(3);
        G.ensureEquipmentState();
        const spec = G.getEquipmentSpec(eqId);
        if (spec) {
          sim.equipment[eqId].owned = true;
          if (typeof saveStage4Progress === 'function') saveStage4Progress();
          G.showToast(`Unboxing selesai! ${spec.name} masuk kepemilikan (${spec.cat === 'hardware' ? 'pasang di This PC' : 'pasang di Kamar Saya'}).`);
        }
        if (typeof renderPcEquipmentPanel === 'function') renderPcEquipmentPanel();
        if (typeof renderThisPcApp === 'function') renderThisPcApp();
        if (typeof G.phoneState !== 'undefined' && G.phoneState.open && (G.phoneState.activeApp === 'kosmart' || G.phoneState.activeApp === 'kamar')) {
          G.renderPhoneApp(G.phoneState.activeApp);
        }
      }
      updateSimHUD();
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
      if (sim.money < spec.price) {
        playTone(220, 0.09, 'triangle', 0.05);
        G.showToast(`Saldo KosPay kurang! Butuh ${formatRp(spec.price)} untuk ${spec.name}.`);
        return false;
      }
      sim.money -= spec.price;
      sim.spentToday += spec.price;
      if (typeof G.logPhoneTx === 'function') G.logPhoneTx(`KosMart: ${spec.name}`, spec.price, 'out');
      queueDeliveryOrder('eq:' + spec.id, spec.name);
      updateSimHUD();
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
      const st = sim.equipment[id];
      if (!st || !st.owned) {
        G.showToast(`Beli & unbox ${spec ? spec.name : id} dulu di KosMart.`);
        return false;
      }
      if (!st.installed) {
        // Move any previously installed item in the same slot back to storage (keep owned=true!)
        G.EQUIPMENT_CATALOG.forEach(other => {
          if (other.id !== spec.id && other.slot === spec.slot && sim.equipment[other.id]) {
            sim.equipment[other.id].installed = false;
          }
        });
        st.installed = true;
        G.playUpgradeInstallSfx();
        const mesh = G.eqSlotMeshes[spec.id] || null;
        if (typeof G.syncRoomUpgradeMeshes === 'function') G.syncRoomUpgradeMeshes(mesh);
        G.showToast(`${spec.name} terpasang!`);
      if (typeof saveStage4Progress === 'function') saveStage4Progress();
      } else {
        st.installed = false;
        playTone(320, 0.07, 'triangle', 0.045);
        if (typeof G.syncRoomUpgradeMeshes === 'function') G.syncRoomUpgradeMeshes(null);
        G.showToast(`${spec.name} dilepas & masuk penyimpanan.`);
      if (typeof saveStage4Progress === 'function') saveStage4Progress();
      }
      updateSimHUD();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
      if (typeof renderPcEquipmentPanel === 'function') renderPcEquipmentPanel();
      if (typeof renderThisPcApp === 'function') renderThisPcApp();
      if (typeof syncWin98Tray === 'function') syncWin98Tray();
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
                <span class="km-eq-price">${status === 'available' ? formatRp(spec.price) : badgeTxt}</span>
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
      const _diff = typeof getActiveDifficulty === 'function' ? getActiveDifficulty() : { kwhMult: 1.0 };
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
        <div class="sys-sec-title">Hardware &amp; Periferal (${hwItems.filter(i => sim.equipment[i.id].installed).length}/${hwItems.length} terpasang) · Perkiraan ${(pcKwhHr).toFixed(2)} kWh/mnt kerja</div>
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
        deliveryZoneGroup.remove(p.mesh);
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
      deliverySystem.parcels.forEach(p => deliveryZoneGroup.remove(p.mesh));
      deliverySystem.parcels = [];
      deliverySystem.unboxing.forEach(u => {
        if (u.boxMesh) G.scene.remove(u.boxMesh);
        if (u.itemMesh) G.scene.remove(u.itemMesh);
        if (u.revealLight) u.revealLight.intensity = 0;
        if (u.sparkles) u.sparkles.forEach(s => G.scene.remove(s.mesh));
      });
      deliverySystem.unboxing = [];
      deliveryBeaconMat.opacity = 0;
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
        deliveryBeaconMat.opacity = 0.22 + Math.sin(performance.now() * 0.005) * 0.14;
      } else {
        deliveryBeaconMat.opacity = 0;
      }

      // 5. Refresh countdown text in-place (every 0.35s, zero flicker)
      deliverySystem.uiAccum += dt;
      if (changed || (deliverySystem.pending.length > 0 && deliverySystem.uiAccum >= 0.35)) {
        deliverySystem.uiAccum = 0;
        syncDeliveryTrackers();
      }
    }


    // === TAHAP 3: MAKANAN FISIK 3D DI MEJA, TEMPAT SAMPAH PEDAL JAPANDI (KAMAR & DAPUR) & KEBERSIHAN ===
    const matBinSteel  = new THREE.MeshStandardMaterial({ color: 0x1c1c20, roughness: 0.40, metalness: 0.38 });
    const matBinInner  = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.90, side: THREE.DoubleSide });
    const matBinWalnut = new THREE.MeshStandardMaterial({ color: 0x6b4a33, roughness: 0.50, metalness: 0.04 });
    const matBinBrass  = new THREE.MeshStandardMaterial({ color: 0xc5a065, roughness: 0.28, metalness: 0.78 });
    const matBinChrome = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.22, metalness: 0.85 });

    function buildJapandiPedalBin(worldX, worldZ, rotY) {
      const grp = new THREE.Group();
      grp.position.set(worldX, 0, worldZ);
      grp.rotation.y = rotY;

      const binBase = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.150, 0.020, 28), matBinInner);
      binBase.position.y = 0.010;
      const binOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.154, 0.142, 0.44, 28, 1, true), matBinSteel);
      binOuter.position.y = 0.235;
      const binInnerWall = new THREE.Mesh(new THREE.CylinderGeometry(0.144, 0.134, 0.43, 24, 1, true), matBinInner);
      binInnerWall.position.y = 0.235;
      const binRim = new THREE.Mesh(new THREE.TorusGeometry(0.150, 0.0085, 10, 28), matBinBrass);
      binRim.rotation.x = Math.PI / 2;
      binRim.position.y = 0.455;
      grp.add(binBase, binOuter, binInnerWall, binRim);

      // Hinged Solid Walnut Lid
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0.462, -0.150);
      const binLidMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.154, 0.156, 0.024, 28), matBinWalnut);
      binLidMesh.position.set(0, 0.012, 0.150);
      const binLidTrim = new THREE.Mesh(new THREE.TorusGeometry(0.154, 0.0045, 8, 28), matBinBrass);
      binLidTrim.rotation.x = Math.PI / 2;
      binLidTrim.position.set(0, 0.002, 0.150);
      lidPivot.add(binLidMesh, binLidTrim);
      grp.add(lidPivot);

      // Brushed Steel Foot Pedal
      const pedalPivot = new THREE.Group();
      pedalPivot.position.set(0, 0.034, 0.136);
      const binPedal = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.014, 0.060), matBinChrome);
      binPedal.position.set(0, 0, 0.030);
      pedalPivot.add(binPedal);
      grp.add(pedalPivot);

      // Subtle cyan floor ring when trash awaits cleanup
      const beaconMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false
      });
      const beacon = new THREE.Mesh(new THREE.RingGeometry(0.175, 0.210, 28), beaconMat);
      beacon.rotation.x = -Math.PI / 2;
      beacon.position.y = 0.006;
      grp.add(beacon);

      const hit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.62, 12),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.y = 0.31;
      hit.userData.action = 'useTrashBin';
      grp.add(hit);
      G.interactiveObjects.push(hit);
      G.setShadow(grp, true, true);

      return {
        grp, lidPivot, pedalPivot, beaconMat,
        mouthPos: new THREE.Vector3(worldX, 0.51, worldZ),
        lidTarget: 0, lidAngle: 0, lidHoldTimer: 0
      };
    }

    // 2 Aesthetic Japandi Pedal Bins: Bedroom (immediately visible beside delivery mat!) & Kitchen
    const bedroomBin = buildJapandiPedalBin(1.56, 2.16, Math.PI * 0.92);
    G.roomGroup.add(bedroomBin.grp);
    const kitchenBin = buildJapandiPedalBin(1.62, 2.86, -Math.PI * 0.72);
    G.kitchenGroup.add(kitchenBin.grp);
    const allTrashBins = [bedroomBin, kitchenBin];

    // Dining Table Meal & Trash Slots (local inside diningGroup, seated cleanly on open placemats)
    const MEAL_SURFACE_Y = G.TABLE_TOP_Y + 0.016; G.MEAL_SURFACE_Y = MEAL_SURFACE_Y;
    const TABLE_MEAL_SLOTS = [
      { x:  0.275, z: -0.35 },
      { x: -0.275, z: -0.35 },
      { x:  0.255, z: -0.10 },
      { x: -0.255, z: -0.10 }
    ];

    const mealTrashSystem = {
      meals: [],       // { id, type, label, mesh, steam, hit, slotIdx }
      trash: [],       // { id, type, parentGrp, mesh, flies, hit, slotIdx, zone }
      flyingTrash: [], // { mesh, startPos, targetPos, t }
      nextId: 1
    }; G.mealTrashSystem = mealTrashSystem;

    function createBananaLeafTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      const grad = g.createLinearGradient(0, 0, 256, 256);
      grad.addColorStop(0, '#14532d');
      grad.addColorStop(0.5, '#166534');
      grad.addColorStop(1, '#15803d');
      g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
      // Realistic parallel banana leaf veins
      g.strokeStyle = 'rgba(134, 239, 172, 0.22)';
      g.lineWidth = 1.6;
      for (let i = -256; i < 512; i += 9) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 180, 256); g.stroke();
      }
      // Subtle center midrib
      g.strokeStyle = 'rgba(187, 247, 208, 0.28)';
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function createRiceGrainTex() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#f8f6ef'; g.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 650; i++) {
        const x = (i * 53) % 256;
        const y = (i * 97) % 256;
        const ang = (i % 12) * 0.52;
        g.save();
        g.translate(x, y);
        g.rotate(ang);
        g.fillStyle = (i % 3 === 0) ? '#ffffff' : ((i % 3 === 1) ? '#edeae0' : '#e5e0d3');
        g.beginPath();
        g.ellipse(0, 0, 5.2, 2.2, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    const _texBananaLeaf = createBananaLeafTex();
    const _texRiceGrain  = createRiceGrainTex();

    function createSteamingWartegMesh() {
      const grp = new THREE.Group();

      // 1. Sculpted Artisan Stoneware Ceramic Plate (LatheGeometry — zero boxy primitives!)
      const platePts = [
        new THREE.Vector2(0.001, 0.002),
        new THREE.Vector2(0.088, 0.002),
        new THREE.Vector2(0.118, 0.011),
        new THREE.Vector2(0.136, 0.023),
        new THREE.Vector2(0.139, 0.026),
        new THREE.Vector2(0.132, 0.028),
        new THREE.Vector2(0.112, 0.016),
        new THREE.Vector2(0.082, 0.009),
        new THREE.Vector2(0.001, 0.008)
      ];
      const plateMat = new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.28, metalness: 0.04 });
      const plateRimMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.42 });
      const plate = new THREE.Mesh(new THREE.LatheGeometry(platePts, 32), plateMat);
      const plateRim = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.0028, 8, 32), plateRimMat);
      plateRim.rotation.x = Math.PI / 2;
      plateRim.position.y = 0.026;
      grp.add(plate, plateRim);

      // 2. Curved Fresh Banana Leaf Liner with Veins
      const leafMat = new THREE.MeshStandardMaterial({
        map: _texBananaLeaf, roughness: 0.48, metalness: 0.05, side: THREE.DoubleSide
      });
      const leafMesh = new THREE.Mesh(new THREE.CircleGeometry(0.108, 28), leafMat);
      leafMesh.rotation.x = -Math.PI / 2;
      leafMesh.position.y = 0.0115;
      grp.add(leafMesh);

      // 3. Fluffy Textured White Rice Mound + Crispy Fried Shallots (Bawang Goreng)
      const riceMat = new THREE.MeshStandardMaterial({ map: _texRiceGrain, roughness: 0.85 });
      const riceMain = new THREE.Mesh(new THREE.SphereGeometry(0.052, 20, 14), riceMat);
      riceMain.scale.set(1.08, 0.64, 1.02);
      riceMain.position.set(-0.034, 0.024, 0.012);
      const riceLobe = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12), riceMat);
      riceLobe.scale.set(1.1, 0.56, 0.95);
      riceLobe.position.set(-0.012, 0.021, 0.038);
      grp.add(riceMain, riceLobe);

      // Tiny golden bawang goreng sprinkles on top of rice
      const shallotMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55 });
      [[-0.042, 0.056, 0.018], [-0.028, 0.057, 0.004], [-0.022, 0.054, 0.024], [-0.048, 0.052, 0.002]].forEach(([sx, sy, sz], i) => {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.003, 0.004), shallotMat);
        sh.position.set(sx, sy, sz);
        sh.rotation.y = i * 1.1;
        grp.add(sh);
      });

      // 4. Sculpted Beef Rendang (2 Caramelized Braised Chunks + Glossy Dark Spice Sauce Pool)
      const rendangMat = new THREE.MeshStandardMaterial({ color: 0x431407, roughness: 0.30, metalness: 0.08 });
      const sauceMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.18, metalness: 0.10 });
      const saucePool = new THREE.Mesh(new THREE.CircleGeometry(0.044, 18), sauceMat);
      saucePool.rotation.x = -Math.PI / 2;
      saucePool.position.set(0.044, 0.013, -0.024);
      const rendang1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.027, 1), rendangMat);
      rendang1.scale.set(1.22, 0.68, 0.92);
      rendang1.position.set(0.042, 0.027, -0.028);
      rendang1.rotation.set(0.2, 0.5, 0.1);
      const rendang2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.021, 1), rendangMat);
      rendang2.scale.set(1.15, 0.65, 0.88);
      rendang2.position.set(0.068, 0.024, -0.006);
      rendang2.rotation.set(-0.15, 1.2, 0.2);
      grp.add(saucePool, rendang1, rendang2);

      // 5. Telur Balado (Boiled Egg Half + Golden Yolk + Glossy Red Chili Glaze)
      const eggWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.32 });
      const eggYolkMat  = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.42 });
      const baladoMat   = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.22, metalness: 0.06 });
      const eggWhite = new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), eggWhiteMat);
      eggWhite.scale.set(1.25, 0.46, 0.92);
      eggWhite.position.set(0.006, 0.020, -0.056);
      eggWhite.rotation.y = 0.4;
      const eggYolk = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 10), eggYolkMat);
      eggYolk.scale.set(1.0, 0.55, 1.0);
      eggYolk.position.set(0.008, 0.028, -0.056);
      const baladoGlaze = new THREE.Mesh(new THREE.DodecahedronGeometry(0.014, 1), baladoMat);
      baladoGlaze.scale.set(1.3, 0.32, 0.9);
      baladoGlaze.position.set(0.002, 0.030, -0.050);
      grp.add(eggWhite, eggYolk, baladoGlaze);

      // 6. Daun Singkong Rebus + Kuah Gulai Kuning + Vibrant Sambal Ijo
      const singkongMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.62 });
      const gulaiMat    = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.26 });
      const sambalIjoMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.24 });
      const gulaiPool = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), gulaiMat);
      gulaiPool.rotation.x = -Math.PI / 2;
      gulaiPool.position.set(0.044, 0.013, 0.038);
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.015, 0), singkongMat);
        puff.scale.set(1.3, 0.55, 1.0);
        puff.position.set(0.034 + (i % 2) * 0.020, 0.022 + (i % 2) * 0.004, 0.030 + Math.floor(i / 2) * 0.016);
        puff.rotation.y = i * 0.9;
        grp.add(puff);
      }
      const sambalIjo = new THREE.Mesh(new THREE.DodecahedronGeometry(0.015, 1), sambalIjoMat);
      sambalIjo.scale.set(1.25, 0.45, 1.1);
      sambalIjo.position.set(0.002, 0.020, 0.068);
      grp.add(gulaiPool, sambalIjo);

      // 7. Crispy Golden Kerupuk Udang leaning on plate rim
      const kerupukMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.68 });
      const kerupuk = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.028, 0.005, 14), kerupukMat);
      kerupuk.scale.set(1.25, 1.0, 0.85);
      kerupuk.position.set(-0.072, 0.036, -0.052);
      kerupuk.rotation.set(0.45, 0.4, -0.35);
      grp.add(kerupuk);

      // 8. Sculpted Stainless Steel Spoon & Fork beside the plate
      const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.20, metalness: 0.88 });
      const spoonHandle = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.0025, 0.115), steelMat);
      spoonHandle.position.set(0.162, 0.004, 0.020);
      const spoonBowl = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), steelMat);
      spoonBowl.scale.set(0.75, 0.22, 1.35);
      spoonBowl.position.set(0.162, 0.005, -0.048);
      grp.add(spoonHandle, spoonBowl);

      // Subtle warm appetizing overhead glow
      const warmLight = new THREE.PointLight(0xfbbf24, 0.48, 1.0);
      warmLight.position.set(0, 0.22, 0);
      grp.add(warmLight);

      // 4 Soft rising steam wisps
      const steam = [];
      const steamGeo = new THREE.SphereGeometry(0.022, 10, 8);
      for (let i = 0; i < 4; i++) {
        const sMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.34, depthWrite: false });
        const sm = new THREE.Mesh(steamGeo, sMat);
        sm.position.set((i - 1.5) * 0.032, 0.08 + i * 0.04, (i % 2 === 0 ? -0.015 : 0.016));
        grp.add(sm);
        steam.push({ mesh: sm, mat: sMat, phase: i * 1.65, baseX: sm.position.x, baseZ: sm.position.z });
      }

      const hit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.16, 14),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.y = 0.08;
      hit.userData.action = 'eatServedMeal';
      grp.add(hit);
      G.interactiveObjects.push(hit);

      return { grp, steam, hit };
    }

    function createTrashPropMesh(type) {
      const grp = new THREE.Group();
      if (type === 'warteg') {
        const kMat = new THREE.MeshStandardMaterial({ color: 0xb88b5a, roughness: 0.90 });
        const stainMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.75 });
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.030, 0.15), kMat);
        base.position.y = 0.015;
        const stain = new THREE.Mesh(new THREE.CircleGeometry(0.038, 12), stainMat);
        stain.rotation.x = -Math.PI / 2;
        stain.position.set(0.018, 0.031, 0.006);
        const lid = new THREE.Mesh(new THREE.BoxGeometry(0.196, 0.008, 0.146), kMat);
        lid.position.set(0, 0.056, -0.068);
        lid.rotation.x = -0.95;
        grp.add(base, stain, lid);
      } else if (type === 'mie') {
        const cupMat = new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.55 });
        const bandMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.50 });
        const foilMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35, metalness: 0.4 });
        const stickMat = new THREE.MeshStandardMaterial({ color: 0xd6b48a, roughness: 0.8 });
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.038, 0.108, 16), cupMat);
        cup.position.y = 0.054;
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.043, 0.046, 16), bandMat);
        band.position.y = 0.064;
        const peeledLid = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.004, 14), foilMat);
        peeledLid.position.set(0.026, 0.114, -0.014);
        peeledLid.rotation.z = -0.78;
        const st1 = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.0022, 0.165, 6), stickMat);
        st1.position.set(-0.012, 0.112, 0);
        st1.rotation.z = 1.48;
        grp.add(cup, band, peeledLid, st1);
      } else {
        // Used takeaway coffee cup with sleeve & lid
        const cupMat = new THREE.MeshStandardMaterial({ color: 0xe7e5e4, roughness: 0.60 });
        const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x78553a, roughness: 0.86 });
        const darkMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.5 });
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.034, 0.112, 16), cupMat);
        cup.position.y = 0.056;
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.0445, 0.039, 0.050, 16), sleeveMat);
        sleeve.position.y = 0.058;
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.005, 16), darkMat);
        rim.position.y = 0.112;
        grp.add(cup, sleeve, rim);
      }

      // 2 Animated fruit flies (visible when cleanliness < 75)
      const flies = [];
      const flyGeo = new THREE.SphereGeometry(0.0055, 6, 6);
      const flyMat = new THREE.MeshBasicMaterial({ color: 0x18181b });
      for (let i = 0; i < 2; i++) {
        const fm = new THREE.Mesh(flyGeo, flyMat);
        fm.visible = false;
        grp.add(fm);
        flies.push({ mesh: fm, phase: i * 3.1 + Math.random() * 2, rad: 0.075 + i * 0.032 });
      }

      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.18, 0.22),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.y = 0.08;
      hit.userData.action = 'cleanTableTrash';
      grp.add(hit);
      G.interactiveObjects.push(hit);

      return { grp, flies, hit };
    }

    function pickFreeTableSlot() {
      const used = new Set([
        ...mealTrashSystem.meals.map(m => m.slotIdx),
        ...mealTrashSystem.trash.filter(t => t.zone === 'kitchen').map(t => t.slotIdx)
      ]);
      for (let i = 0; i < TABLE_MEAL_SLOTS.length; i++) {
        if (!used.has(i)) return i;
      }
      return Math.floor(Math.random() * TABLE_MEAL_SLOTS.length);
    }

    function serveWartegOnTable(silent = false) {
      const slotIdx = pickFreeTableSlot();
      const slot = TABLE_MEAL_SLOTS[slotIdx];
      const built = createSteamingWartegMesh();
      built.grp.position.set(slot.x, MEAL_SURFACE_Y, slot.z);
      built.grp.rotation.y = (slotIdx % 2 === 0 ? -0.06 : 0.06);
      G.diningGroup.add(built.grp);
      mealTrashSystem.meals.push({
        id: mealTrashSystem.nextId++,
        type: 'warteg',
        label: 'Nasi Padang Rendang',
        mesh: built.grp,
        steam: built.steam,
        hit: built.hit,
        slotIdx
      });
      if (!silent) G.showToast('Nasi Padang Rendang tersaji hangat di Meja Makan Dapur! Dekati & tekan [E] untuk santap.');
    }

    function spawnTableTrash() { sim.cleanliness = 100; }
    function spawnTableTrash_disabled_v17(type, zone = 'kitchen', silent = false) {
      const built = createTrashPropMesh(type);
      let parentGrp = G.diningGroup;
      let slotIdx = -1;
      if (zone === 'bedroom' && typeof G.deskGroup !== 'undefined') {
        parentGrp = G.deskGroup;
        const bCount = mealTrashSystem.trash.filter(t => t.zone === 'bedroom').length;
        built.grp.position.set(0.62 - bCount * 0.11, G.DESK_SURFACE_Y, 0.20);
        built.grp.rotation.y = 0.35;
      } else {
        slotIdx = pickFreeTableSlot();
        const slot = TABLE_MEAL_SLOTS[slotIdx];
        built.grp.position.set(slot.x + (Math.random() - 0.5) * 0.04, MEAL_SURFACE_Y, slot.z + (Math.random() - 0.5) * 0.04);
        built.grp.rotation.y = (Math.random() - 0.5) * 0.6;
      }
      parentGrp.add(built.grp);
      mealTrashSystem.trash.push({
        id: mealTrashSystem.nextId++,
        type,
        parentGrp,
        mesh: built.grp,
        flies: built.flies,
        hit: built.hit,
        slotIdx,
        zone
      });
      if (!silent) {
        sim.cleanliness = Math.max(0, sim.cleanliness - 16);
        updateSimHUD();
      }
    }

    function removeInteractiveHitbox(hitMesh) {
      const idx = G.interactiveObjects.indexOf(hitMesh);
      if (idx !== -1) G.interactiveObjects.splice(idx, 1);
    }

    function eatNextServedMeal() {
      if (!mealTrashSystem.meals.length) return;
      if (G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active) return;
      const m = mealTrashSystem.meals.pop();
      G.startKitchenCutscene('padang', false, m);
    }

    function disposeAllTrashToBin() {
      if (!mealTrashSystem.trash.length) {
        const nearestBin = G.charCtrl.pos.z > 2.48 ? kitchenBin : bedroomBin;
        nearestBin.lidTarget = 1.15;
        nearestBin.lidHoldTimer = 0.7;
        playTone(260, 0.07, 'triangle', 0.05);
        G.showToast('Tempat sampah bersih! Kamar sudah rapi (Kebersihan ' + Math.round(sim.cleanliness) + '%).');
        return;
      }

      const count = mealTrashSystem.trash.length;
      let delayIdx = 0;

      while (mealTrashSystem.trash.length > 0) {
        const item = mealTrashSystem.trash.pop();
        removeInteractiveHitbox(item.hit);
        if (item.flies) item.flies.forEach(f => { f.mesh.visible = false; });

        const startWorld = new THREE.Vector3();
        item.mesh.getWorldPosition(startWorld);
        item.parentGrp.remove(item.mesh);
        item.mesh.position.copy(startWorld);
        G.scene.add(item.mesh);

        // Route bedroom trash -> bedroom pedal bin, kitchen trash -> kitchen pedal bin!
        const targetBin = (item.zone === 'bedroom') ? bedroomBin : kitchenBin;
        targetBin.lidTarget = 1.28;
        targetBin.lidHoldTimer = 1.05 + delayIdx * 0.15;

        mealTrashSystem.flyingTrash.push({
          mesh: item.mesh,
          startPos: startWorld,
          targetPos: targetBin.mouthPos.clone(),
          t: -delayIdx * 0.14
        });
        delayIdx++;
      }

      playTone(320, 0.07, 'triangle', 0.055);
      setTimeout(() => playTone(660, 0.09, 'sine', 0.06), 120);

      sim.cleanliness = 100;
      sim.mood = Math.min(100, sim.mood + Math.min(10, 3 + count * 2));
      updateSimHUD();
      if (typeof G.syncPhoneHUD === 'function') G.syncPhoneHUD();
      G.showToast(`${count} sampah dibuang ke tong pedal! Kebersihan 100%, Mood meningkat.`);
    }

    function initStarterMealsAndTrash() {
      // Immediate Day-1 visual presence: 1 used coffee cup on bedroom desk + 1 steaming Nasi Warteg & 1 used noodle cup in kitchen!
      spawnTableTrash('kopi', 'bedroom', true);
      serveWartegOnTable(true);
      spawnTableTrash('mie', 'kitchen', true);
      sim.cleanliness = 74;
    }

    function clearMealsAndTrash() {
      mealTrashSystem.meals.forEach(m => { removeInteractiveHitbox(m.hit); G.diningGroup.remove(m.mesh); });
      mealTrashSystem.meals = [];
      mealTrashSystem.trash.forEach(t => { removeInteractiveHitbox(t.hit); t.parentGrp.remove(t.mesh); });
      mealTrashSystem.trash = [];
      mealTrashSystem.flyingTrash.forEach(f => G.scene.remove(f.mesh));
      mealTrashSystem.flyingTrash = [];
      allTrashBins.forEach(b => { b.lidTarget = 0; b.lidHoldTimer = 0; });
    }

    function tickMealAndTrashSystem(dt) {
      const now = performance.now() * 0.001;

      // 1. Rising warm steam wisps on served meals
      for (let i = 0; i < mealTrashSystem.meals.length; i++) {
        const m = mealTrashSystem.meals[i];
        for (let j = 0; j < m.steam.length; j++) {
          const s = m.steam[j];
          const cyc = ((now * 0.58 + s.phase) % 1);
          s.mesh.position.set(
            s.baseX + Math.sin(now * 2.2 + s.phase) * 0.018,
            0.07 + cyc * 0.24,
            s.baseZ + Math.cos(now * 2.0 + s.phase) * 0.014
          );
          const sc = 0.72 + cyc * 1.25;
          s.mesh.scale.set(sc, sc, sc);
          s.mat.opacity = Math.sin(cyc * Math.PI) * 0.36;
        }
      }

      // 2. Animated fruit flies when room cleanliness < 75
      const showFlies = sim.cleanliness < 75 && mealTrashSystem.trash.length > 0;
      for (let i = 0; i < mealTrashSystem.trash.length; i++) {
        const tr = mealTrashSystem.trash[i];
        if (!tr.flies) continue;
        for (let j = 0; j < tr.flies.length; j++) {
          const f = tr.flies[j];
          f.mesh.visible = showFlies;
          if (showFlies) {
            const ang = now * 5.2 + f.phase;
            f.mesh.position.set(
              Math.cos(ang) * f.rad,
              0.14 + Math.sin(ang * 1.7) * 0.04,
              Math.sin(ang * 1.1) * f.rad
            );
          }
        }
      }

      // 3. Parabolic arc flying trash straight into the open Pedal Bin
      for (let i = mealTrashSystem.flyingTrash.length - 1; i >= 0; i--) {
        const ft = mealTrashSystem.flyingTrash[i];
        ft.t += dt;
        if (ft.t < 0) continue;
        const k = Math.min(1, ft.t / 0.62);
        const e = easeInOutCubic(k);
        ft.mesh.position.set(
          THREE.MathUtils.lerp(ft.startPos.x, ft.targetPos.x, e),
          THREE.MathUtils.lerp(ft.startPos.y, ft.targetPos.y, e) + Math.sin(k * Math.PI) * 0.65,
          THREE.MathUtils.lerp(ft.startPos.z, ft.targetPos.z, e)
        );
        ft.mesh.rotation.x += dt * 7.5;
        ft.mesh.rotation.y += dt * 6.0;
        const sc = THREE.MathUtils.lerp(1.0, 0.30, e);
        ft.mesh.scale.set(sc, sc, sc);
        if (k >= 1) {
          G.scene.remove(ft.mesh);
          mealTrashSystem.flyingTrash.splice(i, 1);
          playTone(210, 0.06, 'sine', 0.065);
        }
      }

      // 4. Smooth damped walnut lid, steel foot pedal & floor beacon for both bins
      const hasTrash = mealTrashSystem.trash.length > 0;
      for (let i = 0; i < allTrashBins.length; i++) {
        const b = allTrashBins[i];
        if (b.lidHoldTimer > 0) {
          b.lidHoldTimer = Math.max(0, b.lidHoldTimer - dt);
          if (b.lidHoldTimer === 0) {
            b.lidTarget = 0;
            playTone(155, 0.05, 'triangle', 0.04);
          }
        }
        b.lidAngle = THREE.MathUtils.lerp(b.lidAngle, b.lidTarget, Math.min(1, dt * 11));
        b.lidPivot.rotation.x = -b.lidAngle;
        b.pedalPivot.rotation.x = b.lidAngle * 0.22;
        b.beaconMat.opacity = hasTrash ? (0.24 + Math.sin(now * 4.5) * 0.16) : 0;
      }
    }

    // v17.0: Starter trash disabled (clean 3D safe house).

    // World Interactables for Diegetic [E] Prompt
    const worldInteractables = [
      { id: 'pc',       label: 'Duduk & Pakai PC', pos: new THREE.Vector3(1.85, 1.18, -0.82), radius: 1.55 },
      { id: 'bed',      label: 'Tidur',       pos: new THREE.Vector3(-0.55, 0.92, -0.25), radius: 1.55 },
      { id: 'curtain',     label: 'Gorden',           pos: new THREE.Vector3(-2.3, 1.35, -0.2),   radius: 1.5 },
      { id: 'kitchenDoor', label: 'Pintu Dapur',      pos: new THREE.Vector3(-0.55, 1.18, 2.48),  radius: 1.45 },
      { id: 'lightSwitch', label: 'Saklar Lampu',     pos: new THREE.Vector3(0.16, 1.24, 2.48),   radius: 1.28 },
      { id: 'stove',       label: 'Kompor Induksi',   pos: new THREE.Vector3(2.04, 1.05, 4.10),   radius: 1.45 },
      { id: 'fridge',      label: 'Buka Kulkas',      pos: new THREE.Vector3(2.02, 1.25, 6.18),   radius: 1.55 },
      { id: 'coffeeBar',   label: 'Seduh Kopi Kafe',  pos: new THREE.Vector3(-1.98, 1.12, 4.18),  radius: 1.50 },
      { id: 'plnMeter',    label: 'Meteran PLN',      pos: new THREE.Vector3(-1.48, 1.52, 2.32),  radius: 1.75 },
      { id: 'servedMeal',  label: 'Santap Makanan',   pos: new THREE.Vector3(0.18, 0.92, 4.58),   radius: 1.65 },
      { id: 'exitKosDoor', label: 'Keluar ke Jalan 100m', pos: new THREE.Vector3(0.74, 1.12, 2.28), radius: 1.65 }
    ];

    const worldPromptEl = document.getElementById('world-prompt');
    const worldPromptText = document.getElementById('world-prompt-text');
    const btnInteractEl = document.getElementById('btn-interact');
    const _projVec = new THREE.Vector3();

    function updateDiegeticPrompt() {
      if (!G.charCtrl.root || sim.paused || G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active || (typeof G.vehicleState !== 'undefined' && G.vehicleState.riding)) {
        worldPromptEl.style.display = 'none';
        btnInteractEl.classList.remove('highlight');
        return;
      }
      let best = null;
      let bestDist = Infinity;
      const inStreet = (typeof G.streetWorld !== 'undefined' && G.streetWorld.zone === 'street');
      const activeList = inStreet ? G.streetWorld.interactables : worldInteractables;
      for (let i = 0; i < activeList.length; i++) {
        const obj = activeList[i];
        if (!inStreet) {
          if (obj.id === 'deliveryMat' && deliverySystem.parcels.length === 0) continue;
          if (obj.id === 'servedMeal' && mealTrashSystem.meals.length === 0) continue;
          if (obj.id === 'tableTrash' && (mealTrashSystem.trash.length === 0 || mealTrashSystem.meals.length > 0)) continue;
        }
        const d = Math.hypot(G.charCtrl.pos.x - obj.pos.x, G.charCtrl.pos.z - obj.pos.z);
        if (d < obj.radius && d < bestDist) {
          bestDist = d;
          best = obj;
        }
      }
      sim.nearestObj = best;
      if (best) {
        _projVec.copy(best.pos).project(G.camera);
        if (_projVec.z < 1) {
          const sx = (_projVec.x * 0.5 + 0.5) * window.innerWidth;
          const sy = (-_projVec.y * 0.5 + 0.5) * window.innerHeight;
          worldPromptEl.style.left = THREE.MathUtils.clamp(sx, 80, window.innerWidth - 80) + 'px';
          worldPromptEl.style.top = THREE.MathUtils.clamp(sy, 90, window.innerHeight - 100) + 'px';
          if (best.id === 'kitchenDoor') {
            worldPromptText.textContent = G.state.kitchenDoorOpen ? 'Tutup Pintu Dapur' : 'Buka Pintu Dapur';
          } else if (best.id === 'lightSwitch') {
            worldPromptText.textContent = G.state.lampsOn ? 'Matikan Lampu' : 'Nyalakan Lampu';
          } else if (best.id === 'stove') {
            worldPromptText.textContent = G.state.stoveOn ? 'Matikan Kompor' : 'Nyalakan Kompor';
          } else if (best.id === 'servedMeal') {
            const topM = mealTrashSystem.meals[mealTrashSystem.meals.length - 1];
            worldPromptText.textContent = `Santap ${topM.label}`;
          } else if (best.id === 'tableTrash') {
            worldPromptText.textContent = `Bersihkan Sampah (${mealTrashSystem.trash.length} item)`;
          } else if (best.id === 'trashBin' || best.id === 'bedroomBin') {
            worldPromptText.textContent = mealTrashSystem.trash.length > 0
              ? `Buang ${mealTrashSystem.trash.length} Sampah ke Tong`
              : `Tempat Sampah (Bersih)`;
          } else if (best.id === 'plnMeter') {
            const unred = sim.tokenReceipts.filter(r => !r.used).length;
            worldPromptText.textContent = unred > 0
              ? `Input Token PLN (${unred} struk)`
              : `Meteran PLN (${sim.kwh.toFixed(1)} kWh)`;
          } else if (best.id === 'deliveryMat' && deliverySystem.parcels.length > 0) {
            const topP = deliverySystem.parcels[deliverySystem.parcels.length - 1];
            const cnt = deliverySystem.parcels.length;
            worldPromptText.textContent = `Buka Paket: ${topP.label}` + (cnt > 1 ? ` (${cnt} paket)` : '');
          } else {
            worldPromptText.textContent = best.label;
          }
          worldPromptEl.style.display = 'inline-flex';
          btnInteractEl.classList.add('highlight');
          return;
        }
      }
      worldPromptEl.style.display = 'none';
      btnInteractEl.classList.remove('highlight');
    }

    const WIN_APP_TITLES = {
      work: 'KosWork Studio — Freelance Workspace',
      shop: 'KosMart Web — Belanja & Token PLN',
      fun:  'KosPlay Launcher — Hiburan & Game',
      sys:  'This PC — KosRig Hardware & Performa'
    };

    function syncWin98Tray() {
      const mEl = document.getElementById('win98-tray-money');
      const cEl = document.getElementById('win98-tray-clock');
      const kEl = document.getElementById('win11-tray-kwh');
      const hcEl = document.getElementById('win11-hero-clock');
      const hsEl = document.getElementById('win11-hero-sub');
      const epEl = document.getElementById('kw-energy-pill');
      const ebEl = document.getElementById('kw-energy-bar');
      const smEl = document.getElementById('kw-side-money');
      const kmW = document.getElementById('km-wallet-pill');
      const kmK = document.getElementById('km-kwh-stat');
      const kpV = document.getElementById('kp-mood-val');
      const kpB = document.getElementById('kp-mood-bar');
      const safeMin = Number.isFinite(sim.minutes) ? ((Math.floor(sim.minutes) % 1440) + 1440) % 1440 : 480;
      const safeMoney = Number.isFinite(sim.money) ? Math.max(0, sim.money) : 0;
      const safeEarned = Number.isFinite(sim.earnedToday) ? Math.max(0, sim.earnedToday) : 0;
      const safeKwh = Number.isFinite(sim.kwh) ? Math.max(0, sim.kwh) : 0;
      const safeEnergy = Number.isFinite(sim.energy) ? Math.max(0, Math.min(100, Math.round(sim.energy))) : 0;
      const safeMood = Number.isFinite(sim.mood) ? Math.max(0, Math.min(100, Math.round(sim.mood))) : 0;
      const safeDay = Number.isFinite(sim.day) ? Math.max(1, Math.floor(sim.day)) : 1;
      const hh = String(Math.floor(safeMin / 60)).padStart(2, '0');
      const mm = String(safeMin % 60).padStart(2, '0');
      const clockStr = hh + ':' + mm;
      if (mEl) mEl.textContent = formatRp(safeMoney);
      if (kEl) kEl.textContent = safeKwh.toFixed(1) + ' kWh';
      if (cEl) cEl.textContent = clockStr;
      if (hcEl) hcEl.textContent = clockStr;
      if (hsEl) hsEl.textContent = `KosOS 11 Pro • Hari ke-${safeDay} • Energi ${safeEnergy}%`;
      if (epEl) epEl.textContent = `${safeEnergy}%`;
      if (ebEl) ebEl.style.width = `${safeEnergy}%`;
      if (smEl) smEl.textContent = formatRp(safeMoney);
      if (kmW) kmW.textContent = formatRp(safeMoney);
      if (kmK) kmK.textContent = `Sisa ${safeKwh.toFixed(1)} kWh`;
      if (kpV) kpV.textContent = `${safeMood}%`;
      if (kpB) kpB.style.width = `${safeMood}%`;
      const kpPrev = document.getElementById('kp-mood-preview');
      if (kpPrev) kpPrev.style.width = `${safeMood}%`;
      const stks = { mie: sim.mie || 0, kopi: sim.kopi || 0, susu: sim.susu || 0, telur: sim.telur || 0, snack: sim.snack || 0 };
      Object.keys(stks).forEach((k) => {
        const el = document.getElementById('km-stk-' + k);
        if (el) el.textContent = 'Stok ' + stks[k];
      });
      // Live KosOS 11 Pro status tiles, PLN meter bar, and statusbars
      if (kEl) {
        kEl.classList.toggle('kwh-ok', safeKwh >= 6);
        kEl.classList.toggle('kwh-warn', safeKwh > 0 && safeKwh < 6);
        kEl.classList.toggle('kwh-crit', safeKwh <= 0);
      }
      const kwEarned = document.getElementById('kw-earned-today');
      if (kwEarned) kwEarned.textContent = formatRp(safeEarned);
      const kmBar = document.getElementById('km-kwh-bar');
      const kmBadge = document.getElementById('km-kwh-badge');
      if (kmBar) {
        const pct = Math.max(0, Math.min(100, (safeKwh / 20) * 100));
        kmBar.style.width = pct.toFixed(0) + '%';
        kmBar.style.background = safeKwh <= 0 ? '#ef4444' : (safeKwh < 5 ? '#f59e0b' : '#22c55e');
      }
      if (kmBadge) {
        kmBadge.textContent = safeKwh <= 0 ? 'HABIS' : (safeKwh < 5 ? 'MENIPIS' : 'AMAN');
        kmBadge.className = 'km-pln-badge ' + (safeKwh <= 0 ? 'crit' : (safeKwh < 5 ? 'warn' : 'ok'));
      }
      const kmFr = document.getElementById('km-sb-fridge');
      if (kmFr) kmFr.textContent = `Kulkas: ${stks.susu + stks.telur + stks.snack} item`;
      const osSub = document.getElementById('os-start-sub');
      if (osSub) osSub.textContent = `Hari ke-${safeDay} • ${clockStr}`;
      const osM = document.getElementById('os-st-money');
      if (osM) osM.textContent = formatRp(safeMoney);
      const osK = document.getElementById('os-st-kwh');
      if (osK) osK.textContent = safeKwh.toFixed(1) + ' kWh';
      const osE = document.getElementById('os-st-energy');
      if (osE) osE.textContent = safeEnergy + '%';
      const osMd = document.getElementById('os-st-mood');
      if (osMd) osMd.textContent = safeMood + '%';
    }

    function openPcAppWindow(tabName = 'work') {
      const shell = document.getElementById('win11-shell');
      if (shell) shell.classList.add('win-app-open');
      selectPcTab(tabName);
      const _pcTitleEl = document.getElementById('modal-pc-title');
      if (_pcTitleEl) _pcTitleEl.textContent = WIN_APP_TITLES[tabName] || 'KosOS 11 Pro';
      document.querySelectorAll('[data-tb-app]').forEach((b) => {
        b.classList.toggle('active', b.dataset.tbApp === tabName);
      });
      syncWin98Tray();
    }

    function closePcAppWindow() {
      sim.activeJob = null;
      const wl = document.getElementById('work-list');
      const wm = document.getElementById('work-minigame');
      if (wl) wl.style.display = 'flex';
      if (wm) wm.style.display = 'none';
      const shell = document.getElementById('win11-shell');
      if (shell) shell.classList.remove('win-app-open');
      document.querySelectorAll('[data-tb-app]').forEach((b) => b.classList.remove('active'));
      playTone(360, 0.05, 'triangle', 0.03);
    }

    function openPcModal(tabName = 'work', title = 'KosOS 11 Pro', isRetroPC = false) {
      if (typeof G.applyV121VisualEnhancements === 'function') G.applyV121VisualEnhancements();
      sim.paused = true;
      G.resetJoystick();
      G.charCtrl.keys = {};
      const modalEl = document.getElementById('modal-pc');
      modalEl.classList.toggle('win98-mode', !!isRetroPC);
      const startMenu = document.getElementById('win98-start-menu');
      if (startMenu) startMenu.classList.remove('open');
      const startBtn = document.getElementById('btn-win98-start');
      if (startBtn) startBtn.classList.remove('open');

      // v17.0: Open KosWork Freelance directly when sitting at PC!
      openPcAppWindow('work');
      syncWin98Tray();
      modalEl.classList.add('open');
      if (!isRetroPC) playTone(580, 0.08, 'triangle', 0.06);
    }

    function closePcModal() {
      sim.paused = false;
      sim.activeJob = null;
      const wl = document.getElementById('work-list');
      const wm = document.getElementById('work-minigame');
      if (wl) wl.style.display = 'flex';
      if (wm) wm.style.display = 'none';
      const shell = document.getElementById('win11-shell');
      if (shell) shell.classList.remove('win-app-open');
      document.querySelectorAll('[data-tb-app]').forEach((b) => b.classList.remove('active'));
      const modalEl = document.getElementById('modal-pc');
      const wasRetro = modalEl.classList.contains('win98-mode');
      modalEl.classList.remove('open', 'win98-mode');
      const startMenu = document.getElementById('win98-start-menu');
      if (startMenu) startMenu.classList.remove('open');
      if (wasRetro && G.pcCutscene.active) {
        G.endPcCutsceneAndStandUp();
      }
    }

    function selectPcTab(tabName) {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
      const card = document.querySelector('#modal-pc .modal-card');
      if (card) card.setAttribute('data-active-app', tabName);
      ['work', 'shop', 'fun', 'sys'].forEach((t) => {
        const el = document.getElementById('tab-' + t);
        if (!el) return;
        el.style.display = (t === tabName) ? 'flex' : 'none';
      });
      const _pcTitleEl = document.getElementById('modal-pc-title');
      if (_pcTitleEl) _pcTitleEl.textContent = WIN_APP_TITLES[tabName] || 'KosOS 11 Pro';
      const tbBadge = document.getElementById('os-titlebar-badge');
      if (tbBadge) tbBadge.className = 'os-tb-badge ' + tabName;
      const tbMeta = document.getElementById('os-titlebar-meta');
      if (tbMeta) tbMeta.textContent = tabName === 'work' ? 'Studio' : (tabName === 'shop' ? 'Browser' : (tabName === 'sys' ? 'System' : 'Launcher'));
      if (tabName === 'sys' && typeof renderThisPcApp === 'function') renderThisPcApp();
      document.querySelectorAll('[data-tb-app]').forEach((b) => {
        b.classList.toggle('active', b.dataset.tbApp === tabName);
      });
    }

    function triggerSleep() {
      sim.paused = true;
      G.resetJoystick();
      G.charCtrl.keys = {};
      playTone(360, 0.22, 'sine', 0.07);

      const isRentDay = (sim.day % sim.rentCycle === 0);
      const titleEl = document.getElementById('day-modal-title');
      const bodyEl = document.getElementById('day-modal-body');
      const actEl = document.getElementById('day-modal-actions');

      if (isRentDay) {
        titleEl.textContent = `Hari ke-${sim.day} — Ibu Kos Nagih (${getActiveDifficulty().shortTag})!`;
        const canPay = sim.money >= sim.rentCost;
        bodyEl.innerHTML =
          `<div>Pemasukan hari ini: <strong style="color:#15803D">${formatRp(sim.earnedToday)}</strong></div>` +
          `<div>Pengeluaran hari ini: <strong style="color:#f87171">${formatRp(sim.spentToday)}</strong></div>` +
          `<div style="margin-top:8px; padding:10px; border-radius:10px; background:rgba(245,158,11,0.12); border:1px solid rgba(251,191,36,0.3);">Tagihan Sewa Mingguan: <strong>${formatRp(sim.rentCost)}</strong><br/>Saldo kamu: <strong>${formatRp(sim.money)}</strong></div>`;
        if (canPay) {
          actEl.innerHTML = '<button id="btn-pay-rent" class="act-pill">Bayar Sewa & Tidur</button>';
          document.getElementById('btn-pay-rent').addEventListener('click', () => {
            sim.money -= sim.rentCost;
            const _p = getActiveDifficulty();
            const _step = _p.rentStep || 50000;
            const _cap = _p.rentCost + 250000;
            let _rentMsg = 'Sewa kos lunas! Lanjut minggu baru.';
            if (sim.rentCost < _cap) {
              sim.rentCost = Math.min(_cap, sim.rentCost + _step);
              _rentMsg = `Sewa lunas! Minggu depan Ibu Kos naikin tarif jadi ${formatRp(sim.rentCost)}.`;
            }
            finishNextDay(_rentMsg);
          });
        } else {
          actEl.innerHTML = '<button id="btn-restart-sim" class="act-pill">Uang Kurang — Mulai Ulang</button>';
          document.getElementById('btn-restart-sim').addEventListener('click', restartSim);
        }
      } else {
        titleEl.textContent = 'Rekap Hari ke-' + sim.day;
        bodyEl.innerHTML =
          `<div>Pemasukan hari ini: <strong style="color:#15803D">${formatRp(sim.earnedToday)}</strong></div>` +
          `<div>Pengeluaran hari ini: <strong style="color:#f87171">${formatRp(sim.spentToday)}</strong></div>` +
          `<div>Sisa Token Listrik: <strong style="color:#fde68a">${sim.kwh.toFixed(1)} kWh</strong></div>` +
          `<div style="margin-top:6px; color:#a1a1aa;">Tidur nyenyak mengisi Energi ke 100%${sim.acOn ? ' (AC menyala: +10% Mood)' : ''}.</div>`;
        actEl.innerHTML = '<button id="btn-day-continue" class="act-pill">Bangun Pagi (Hari ' + (sim.day + 1) + ')</button>';
        document.getElementById('btn-day-continue').addEventListener('click', () => {
          finishNextDay('Selamat pagi! Hari ke-' + (sim.day + 1));
        });
      }
      document.getElementById('modal-day').classList.add('open');
    }

    function finishNextDay(msg) {
      sim.day += 1;
      if (typeof G.resetMbgFreeQuota === 'function') G.resetMbgFreeQuota();
      sim.minutes = 7 * 60 + 30;
      sim.energy = 100;
      const bedLv = (sim.upgrades && sim.upgrades.bed) || 1;
      const hungerLoss = bedLv >= 2 ? 13 : 18;
      const bedMoodBonus = bedLv >= 3 ? 32 : (bedLv === 2 ? 18 : 0);
      sim.hunger = Math.max(15, sim.hunger - hungerLoss);
      const _comfortBd = typeof G.getRoomComfortBreakdown === 'function' ? G.getRoomComfortBreakdown() : { total: 0 };
      const _decorMoodBonus = Math.min(20, Math.round((_comfortBd.total || 0) * 0.22));
      sim.mood = THREE.MathUtils.clamp(sim.mood + (sim.acOn ? 12 : 4) + bedMoodBonus + _decorMoodBonus, 0, 100);
      if (_decorMoodBonus >= 2 && typeof msg === 'string' && !msg.includes('Mood')) {
        msg += ` · Kamar nyaman (+${_decorMoodBonus} Mood pagi)`;
      }
      if (bedLv >= 3) sim.cleanliness = Math.min(100, sim.cleanliness + 10);
      sim.kwh = Math.max(0, sim.kwh - (sim.acOn ? 2.2 : 0.8));
      sim.jobsToday = 0;
      // Burnout / Sumpek check: staying indoors all day triggers Sumpek next morning
      if (sim.wentOutsideToday) {
        sim.indoorStreakDays = 0;
        sim.burnout = false;
      } else {
        sim.indoorStreakDays = (sim.indoorStreakDays || 0) + 1;
        if (sim.indoorStreakDays >= 1) {
          sim.burnout = true;
          msg += ' · Seharian di kamar bikin kepala sumpek! Keluar kos dulu biar mood nggak anjlok.';
        }
      }
      sim.wentOutsideToday = false;
      // Weekly Wi-Fi bill due on Day 4, 11, 18...
      if (sim.day >= 4 && ((sim.day - 4) % 7 === 0) && !sim.wifiOverdue) {
        sim.wifiOverdue = true;
        msg += ' · Patungan Wi-Fi kos Rp 60rb jatuh tempo!';
        if (typeof G.pushPhoneNotification === 'function') {
          G.pushPhoneNotification({
            app: 'whatup',
            title: 'Ibu Kos (Wi-Fi Kos)',
            desc: 'Mas, patungan Wi-Fi kos Rp 60.000 jatuh tempo nih. Password Ibu ganti dulu sampai lunas ya.',
            footerHint: 'Bayar langsung di menu KosWork PC',
            chatId: 'ibukos'
          });
        }
      }
      if (typeof G.syncKosWorkRigBar === 'function') G.syncKosWorkRigBar();
      if (sim.mieToday > 0) sim.mieStreakDays = (sim.mieStreakDays || 0) + 1;
      else sim.mieStreakDays = 0;
      if (window.ShowroomSystem && typeof window.ShowroomSystem.onNextDay === 'function') window.ShowroomSystem.onNextDay();
      if (window.WeatherSystem && typeof window.WeatherSystem.onNextDay === 'function') window.WeatherSystem.onNextDay();
      if (window.SocialSystem && typeof window.SocialSystem.onNextDay === 'function') window.SocialSystem.onNextDay();
      sim.mieToday = 0;
      sim.mieWarnedToday = false;
      if ((sim.vitaminDays || 0) > 0) {
        sim.vitaminDays = Math.max(0, sim.vitaminDays - 1);
      }
      if (sim.mieStreakDays >= 2 && !sim.gastritis) {
        if ((sim.vitaminDays || 0) > 0) {
          msg += ' · Imun Kuat cegah Asam Lambung!';
        } else {
          sim.gastritis = true;
          msg += ' · Perut perih! Kena Asam Lambung (berobat ke RS Melati Zona 3)';
        }
      }
      if (typeof G.streetCrimeState !== 'undefined' && G.streetCrimeState.heat > 0 && typeof G._setStreetHeat === 'function') { G._setStreetHeat(G.streetCrimeState.heat - 1); }
      if (typeof saveHealthState === 'function') saveHealthState();
      if (typeof syncHealthStatusPill === 'function') syncHealthStatusPill();
      sim.earnedToday = 0;
      sim.spentToday = 0;
      sim.paused = false;
      document.getElementById('modal-day').classList.remove('open');
      if (typeof triggerDailyRandomEvent === 'function') triggerDailyRandomEvent();
      syncLightingWithClock();
      updateSimHUD();
      if (G.sleepCutscene.active) G.startMorningWakeBlink();
      G.showToast(msg);
    }

    function restartSim(openDiff = true) {
      const preset = getActiveDifficulty();
      sim.day = 1; sim.minutes = 8 * 60; sim.money = preset.startMoney;
      if (typeof G.resetMbgFreeQuota === 'function') G.resetMbgFreeQuota();
      sim.rentCost = preset.rentCost;
      sim.energy = 85; sim.hunger = 76; sim.mood = 80; sim.kwh = preset.startKwh;
      sim.tokenReceipts = []; sim.alarmMuteTimer = 0; sim.cleanliness = 100;
      sim.isFainting = false; sim.faintCooldown = 0; sim.lowStatusWarned = { energy: false, hunger: false };
      sim.kwhLowWarned = false; sim.mieToday = 0; sim.mieStreakDays = 0; sim.mieWarnedToday = false; sim.gastritis = false; sim.vitaminDays = 0; sim.rsVisits = 0; if (typeof saveHealthState === 'function') saveHealthState();
      sim.lastEventDay = 0; sim.pendingBorrowRequest = false;
      sim.kasbon = { active: false, principal: 0, interest: 0, totalDue: 0, startDay: 0, dueDay: 0, overdueDays: 0, spamTimer: 0 };
      if (typeof clearMealsAndTrash === 'function') clearMealsAndTrash();
      sim.upgrades = { pc: 1, bed: 1, coffee: 1 };
      Object.keys(sim.decor).forEach(k => { sim.decor[k].owned = false; sim.decor[k].placed = false; });
      if (sim.equipment) Object.keys(sim.equipment).forEach(k => { sim.equipment[k].owned = false; sim.equipment[k].installed = false; });
      if (typeof saveStage4Progress === 'function') saveStage4Progress();
      if (typeof G.syncRoomUpgradeMeshes === 'function') G.syncRoomUpgradeMeshes(null);
      if (typeof G.renderPcUpgradePanel === 'function') G.renderPcUpgradePanel();
      sim.mie = 2; sim.kopi = 2; sim.susu = 2; sim.telur = 3; sim.snack = 2; sim.fridgeFreshness = 100; sim.acOn = false;
      sim.earnedToday = 0; sim.spentToday = 0; sim.jobsToday = 0; sim.wentOutsideToday = false; sim.indoorStreakDays = 0; sim.burnout = false; sim.wifiOverdue = false; sim.paused = false; if (typeof G.syncKosWorkRigBar === 'function') G.syncKosWorkRigBar();
      G.state.lampsOn = true; G.updateLampIntensities();
      document.getElementById('modal-day').classList.remove('open');
      G.setEyelidClose(0);
      if (G.sleepCutscene.active) G.startMorningWakeBlink();
      syncLightingWithClock();
      updateSimHUD();
      if (typeof clearAllDeliveries === 'function') clearAllDeliveries();
      G.showToast('Mulai baru di Hari ke-1!');
    }

    function triggerFaint(reason) {
      if (sim.isFainting || sim.faintCooldown > 0) return;
      sim.isFainting = true;
      sim.paused = true;
      G.resetJoystick();
      G.charCtrl.keys = {};

      // Close any active overlays/cutscenes safely so nothing gets stuck
      if (typeof G.pcCutscene !== 'undefined') G.pcCutscene.active = false;
      if (typeof G.sleepCutscene !== 'undefined') G.sleepCutscene.active = false;
      if (typeof G.kitchenCutscene !== 'undefined') G.kitchenCutscene.active = false;
      if (typeof closePcModal === 'function') {
        const pcM = document.getElementById('modal-pc');
        if (pcM && pcM.classList.contains('open')) closePcModal();
      }
      if (typeof G.closeGtaPhone === 'function' && typeof G.phoneState !== 'undefined' && G.phoneState.open) G.closeGtaPhone();
      if (typeof G.closeFridgeModal === 'function' && typeof G.fridgeInspect !== 'undefined' && G.fridgeInspect.active) G.closeFridgeModal();
      if (typeof closePlnModal === 'function' && typeof plnState !== 'undefined' && plnState.open) closePlnModal();
      if (typeof closeNyopetOverlay === 'function' && typeof G.nyopetState !== 'undefined' && G.nyopetState.open) closeNyopetOverlay();
      if (typeof closeStreetBrawl === 'function' && typeof G.brawlState !== 'undefined' && G.brawlState.open) closeStreetBrawl();
      sim.activeJob = null;
      if (typeof G.puzzleState !== 'undefined') G.puzzleState.job = null;

      // Apply realistic UGD RS Melati emergency recovery penalty
      const _ugdTariff = (typeof getActiveDifficulty === 'function' && getActiveDifficulty().ugdCost) ? getActiveDifficulty().ugdCost : 75000;
      const emergencyCost = Math.min(sim.money, _ugdTariff);
      sim.money = Math.max(0, sim.money - emergencyCost);
      sim.spentToday = (sim.spentToday || 0) + emergencyCost;
      if (emergencyCost > 0 && typeof G.logPhoneTx === 'function') G.logPhoneTx('Biaya UGD RS Melati', emergencyCost, 'out', { sender: 'RS Melati' });
      const causeText = reason === 'both'
        ? 'kecapekan parah sambil nahan lapar'
        : (reason === 'hunger' ? 'kelaparan sampai drop' : 'kecapekan berat');

      if (typeof G.setEyelidClose === 'function') G.setEyelidClose(0.92);
      playTone(170, 0.28, 'sawtooth', 0.06);
      setTimeout(() => playTone(125, 0.34, 'triangle', 0.05), 180);

      const titleEl = document.getElementById('day-modal-title');
      const bodyEl = document.getElementById('day-modal-body');
      const actEl = document.getElementById('day-modal-actions');
      const nextDay = sim.day + 1;

      if (titleEl && bodyEl && actEl) {
        titleEl.textContent = 'Tumbang & Masuk UGD!';
        bodyEl.innerHTML =
          `<div class="v17-ugd-head"><img src="${G.V17_SPRITES.ugd}" alt="UGD" class="v17-ugd-ico" /><div>Kamu sempat pingsan gara-gara <strong>${causeText}</strong> dan langsung dibawa tetangga ke UGD RS Melati.</div></div>` +
          `<div class="v17-ugd-box">` +
          `Tagihan UGD RS Melati: <strong style="color:#B42318">${formatRp(emergencyCost)}</strong><br/>` +
          `Mood: <strong style="color:#B45309">-20%</strong> · Sisa hari hangus, bangun pagi <strong>Hari ke-${nextDay} (07:30)</strong><br/>` +
          `Kondisi bangun: <strong>Energi 40%</strong> · <strong>Lapar 35%</strong>` +
          `</div>`;
        actEl.innerHTML = `<button id="btn-faint-recover" class="act-pill">Bangun di Kasur (Hari ${nextDay})</button>`;
        const recoverBtn = document.getElementById('btn-faint-recover');
        if (recoverBtn) {
          recoverBtn.addEventListener('click', () => {
            sim.day += 1;
            sim.minutes = 7 * 60 + 30;
            sim.energy = Math.max(40, sim.energy);
            sim.hunger = Math.max(35, sim.hunger);
            sim.mood = Math.max(0, sim.mood - 15);
            sim.kwh = Math.max(0, sim.kwh - 0.6);
            sim.earnedToday = 0;
            sim.spentToday = 0;
            sim.lowStatusWarned = { energy: false, hunger: false };
            // Place character safely back inside bedroom near the bed
            if (typeof G.streetWorld !== 'undefined' && G.streetWorld.zone !== 'interior') {
              G.streetWorld.zone = 'interior';
              G.streetWorld.transitioning = false;
              if (G.streetWorld.group) G.streetWorld.group.visible = false;
              if (typeof G.closeStreetMap2D === 'function') G.closeStreetMap2D();
              if (typeof closeDioramaInterior === 'function') closeDioramaInterior();
              G.roomGroup.visible = true;
              if (typeof G.sunLight !== 'undefined') G.sunLight.castShadow = true;
              if (typeof G.renderer !== 'undefined' && G.renderer.shadowMap) {
                G.renderer.shadowMap.autoUpdate = true;
                G.renderer.shadowMap.needsUpdate = true;
              }
              if (typeof G.vehicleState !== 'undefined' && G.vehicleState.riding) {
                G.dismountBeatDrag(true);
              }
              const pillEl = document.getElementById('street-zone-pill');
              if (pillEl) pillEl.classList.remove('show');
            }
            if (G.charCtrl && G.charCtrl.pos && G.charCtrl.root) {
              G.charCtrl.pos.set(0.15, 0, 0.85);
              G.charCtrl.root.position.set(0.15, 0, 0.85);
            }
            const md = document.getElementById('modal-day');
            if (md) md.classList.remove('open');
            if (typeof G.setEyelidClose === 'function') G.setEyelidClose(0);
            sim.isFainting = false;
            sim.faintCooldown = 2.5;
            sim.paused = false;
            syncLightingWithClock();
            updateSimHUD();
            G.showToast(`Bangun di kasur Hari ke-${sim.day}. Jaga energi & makan rutin ya!`);
          });
        }
        const md = document.getElementById('modal-day');
        if (md) md.classList.add('open');
      } else {
        // Headless/minimal fallback if modal DOM unavailable
        sim.day += 1;
        sim.minutes = 7 * 60 + 30;
        sim.energy = Math.max(40, sim.energy);
        sim.hunger = Math.max(35, sim.hunger);
        sim.mood = Math.max(0, sim.mood - 15);
        sim.earnedToday = 0;
        sim.spentToday = 0;
        sim.isFainting = false;
        sim.faintCooldown = 2.5;
        sim.paused = false;
        if (typeof G.setEyelidClose === 'function') G.setEyelidClose(0);
      }
    }

    function triggerNearestInteraction() {
      if (typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.open) return;
      if (sim.paused || G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active) return;
      if (typeof G.vehicleState !== 'undefined' && G.vehicleState.riding) {
        G.dismountBeatDrag();
        return;
      }
      if (!sim.nearestObj) {
        G.showToast('Dekati objek dulu buat interaksi.');
        return;
      }
      const id = sim.nearestObj.id;
      if (id === 'pc') {
        if (sim.kwh <= 0) {
          G.showToast('Listrik mati! Beli token dulu lewat HP [3]');
          return;
        }
        G.startPcCutscene();
      } else if (id === 'bed') {
        G.startSleepCutscene();
      } else if (id === 'wardrobe') {
        if (typeof G.wardrobeState !== 'undefined' && G.wardrobeState.open) {
          G.closeWardrobeModal();
          return;
        }
        if (typeof G.triggerRightArmAction === 'function') G.triggerRightArmAction('wardrobe', null, 1.40);
        else if (typeof G.triggerHandRaise === 'function') G.triggerHandRaise(null, 'wardrobe');
        if (!G.state.wardrobeOpen) G.toggleWardrobe();
        if (typeof playTone === 'function') playTone(340, 0.08, 'sine', 0.05);
        if (typeof G.wardrobeState !== 'undefined') {
          if (G.wardrobeState.openTimer) clearTimeout(G.wardrobeState.openTimer);
          G.wardrobeState.openTimer = setTimeout(() => {
            G.wardrobeState.openTimer = null;
            if (typeof G.openWardrobeModal === 'function') G.openWardrobeModal();
          }, 580);
        } else if (typeof G.openWardrobeModal === 'function') {
          G.openWardrobeModal();
        }
      } else if (id === 'curtain') {
        G.triggerRightArmAction('wardrobe', () => {
          G.toggleCurtain();
          playTone(420, 0.08, 'sine', 0.05);
        });
      } else if (id === 'kitchenDoor') {
        G.triggerArmReach(new THREE.Vector3(-0.18, 1.04, 2.48), () => {
          G.toggleKitchenDoor();
        });
      } else if (id === 'lightSwitch') {
        G.triggerArmReach(new THREE.Vector3(0.16, 1.24, 2.48), () => {
          G.toggleLamps();
        });
      } else if (id === 'stove') {
        G.triggerRightArmAction('stove', () => {
          G.toggleStove();
        });
      } else if (id === 'fridge') {
        if (typeof G.triggerRightArmAction === 'function') {
          G.triggerRightArmAction('fridge', () => { G.openFridgeModal(); }, 1.25);
        } else {
          G.openFridgeModal();
        }
      } else if (id === 'coffeeBar') {
        G.brewCafeCoffee();
      } else if (id === 'deliveryMat') {
        unboxNextParcel();
      } else if (id === 'plnMeter') {
        G.triggerRightArmAction('fridge', () => {
          openPlnModal();
        });
      } else if (id === 'servedMeal') {
        eatNextServedMeal();
      } else if (id === 'tableTrash' || id === 'trashBin' || id === 'bedroomBin') {
        G.triggerArmReach(new THREE.Vector3(1.62, 0.50, 2.86), () => {
          disposeAllTrashToBin();
        });
      } else if (id === 'beatDragMoto') {
        G.mountBeatDrag();
      } else if (id === 'exitKosDoor') {
        G.switchWorldZone('street');
      } else if (id === 'enterKosDoor') {
        G.switchWorldZone('interior');
      } else if (id === 'warungStreet') {
        G.openStreetShopModal('warung');
      } else if (id === 'vendorBakso') {
        G.openStreetShopModal('bakso');
      } else if (id === 'vendorGorengan') {
        G.openStreetShopModal('gorengan');
      } else if (id === 'bengkelLandmark') {
        G.openStreetShopModal('bengkel');
      } else if (id === 'kopdesLandmark') {
        G.openStreetShopModal('kopdes');
      } else if (id === 'mbgLandmark') {
        G.openStreetShopModal('mbg');
      } else if (id === 'rsLandmark') {
        G.showToast('RS Harapan 24 Jam — Klinik & titik perawatan warga (aktif penuh di Tahap 2)!');
        playTone(600, 0.08, 'sine', 0.05);
      }
    }

    // Wire UI Events for Sim
    worldPromptEl.addEventListener('click', triggerNearestInteraction);
    btnInteractEl.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      triggerNearestInteraction();
    });

    // Window X / Minimize close ONLY the app window back to clean Desktop
    document.getElementById('btn-close-pc').addEventListener('click', () => {
      closePcModal();
    });
    const minPcBtn = document.getElementById('btn-min-pc-app');
    if (minPcBtn) minPcBtn.addEventListener('click', closePcAppWindow);

    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        selectPcTab(b.dataset.tab);
        syncWin98Tray();
      });
    });

    // Wire KosOS 11 Desktop Icons, Taskbar Apps & Start Menu
    const winStartBtn = document.getElementById('btn-win98-start');
    const winStartMenu = document.getElementById('win98-start-menu');
    if (winStartBtn && winStartMenu) {
      winStartBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = winStartMenu.classList.toggle('open');
        winStartBtn.classList.toggle('open', isOpen);
        playTone(480, 0.05, 'triangle', 0.03);
      });
      document.getElementById('modal-pc').addEventListener('click', (e) => {
        if (!winStartMenu.contains(e.target) && !winStartBtn.contains(e.target)) {
          winStartMenu.classList.remove('open');
          winStartBtn.classList.remove('open');
        }
      });
    }
    document.querySelectorAll('[data-win-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        openPcAppWindow(el.dataset.winTab);
        if (winStartMenu) winStartMenu.classList.remove('open');
        if (winStartBtn) winStartBtn.classList.remove('open');
        playTone(560, 0.05, 'triangle', 0.035);
      });
    });
    const winStandBtn = document.getElementById('btn-win98-standup');
    if (winStandBtn) winStandBtn.addEventListener('click', closePcModal);
    const winShutBtn = document.getElementById('btn-win98-shutdown');
    if (winShutBtn) winShutBtn.addEventListener('click', closePcModal);
    const winTbStandBtn = document.getElementById('btn-win11-standup-tb');
    if (winTbStandBtn) winTbStandBtn.addEventListener('click', closePcModal);
}
