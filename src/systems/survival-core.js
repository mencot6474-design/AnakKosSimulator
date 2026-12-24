// ============================================================================
// Module: src/systems/survival-core.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import THREE from '../engine/three-globals.js';
import { DIFFICULTY_PRESETS, getStartMoney } from '../config/game-config.js';
import { createRoundedBox } from '../engine/geometry-helpers.js';

export function initSurvivalCore(G) {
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
  G.triggerDailyRandomEvent = triggerDailyRandomEvent;
  G.getAudioCtx = getAudioCtx;
  G.playTone = playTone;
  G.formatRp = formatRp;
  G.updateSimHUD = updateSimHUD;
  G.syncLightingWithClock = syncLightingWithClock;
  G.saveStage4Progress = saveStage4Progress;
  G.createShippingLabelTex = createShippingLabelTex;
  G.updatePlnMeter3D = updatePlnMeter3D;
  G.issuePlnTokenReceipt = issuePlnTokenReceipt;
  G.renderPlnModalUI = renderPlnModalUI;
  G.stopPlnAutoType = stopPlnAutoType;
  G.openPlnModal = openPlnModal;
  G.closePlnModal = closePlnModal;
  G.pressPlnKey = pressPlnKey;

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
        G._diffResetDone = true;
        G.restartSim(false);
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
      if (G._pendingNewGameSlot && G.saveSlotManager) {
        const slotId = G._pendingNewGameSlot;
        G._pendingNewGameSlot = null;
        if (!G._diffResetDone) {
          applyDifficulty(sim.difficulty || 'normal', true);
        }
        G._diffResetDone = false;
        G.saveSlotManager.setActiveSlot(slotId);
        if (typeof G.markSessionStarted === 'function') G.markSessionStarted(true);
        G.saveSlotManager.saveToSlot(slotId, { quiet: true });
      } else if (typeof G.markSessionStarted === 'function') {
        G._diffResetDone = false;
        G.markSessionStarted(true);
      }
      if (!sim.isFainting) sim.paused = false;
      if (sim.day === 1 && !sim.day1HookShown) {
        sim.day1HookShown = true;
        const _rentTxt = formatRp(sim.rentCost || 500000);
        setTimeout(() => {
          if (typeof G.showToast === 'function') {
            G.showToast(`Hari 1 · Sewa ${_rentTxt} (Hari 7) [T]`);
          }
          if (typeof G.pushPhoneNotification === 'function') {
            G.pushPhoneNotification({
              app: 'whatup',
              title: 'Ibu Kos',
              desc: `Sewa minggu ini ${_rentTxt}, jatuh tempo Hari 7.`,
              footerHint: '[T] Target',
              chatId: 'ibukos'
            });
          }
        }, 350);
      }
    }

    // Authentic Indonesian PLN "tit-tit-tit" critical alarm (3 quick soft beeps)
    function playPlnCriticalBeep() {
      if (!sim.soundOn || sim.alarmMuteTimer > 0) return;
      try {
        const ctx = getAudioCtx();
        if (!ctx) return;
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
      if (typeof G.earn === 'function') {
        G.earn(principal, { to: 'bank', label: 'Pencairan Kasbon Darurat', source: 'kasbon', skipDailyStat: true });
      } else {
        sim.money += principal;
      }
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
      const kbPay = (typeof G.pay === 'function')
        ? G.pay(due, { allowed: ['qris'], preferred: 'qris', label: 'Pelunasan Kasbon Darurat', source: 'kasbon' })
        : (sim.money >= due ? ((sim.money -= due), (sim.spentToday += due), { ok: true }) : { ok: false });
      if (!kbPay.ok) {
        playTone(220, 0.1, 'triangle', 0.05);
        G.showToast(`Saldo Bank/KosPay kurang (${formatRp(due)})`);
        return false;
      }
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
          const borrowPay = (typeof G.pay === 'function')
            ? G.pay(100000, { allowed: ['qris', 'cash'], preferred: 'qris', allowSplit: true, label: 'Pinjemin Bima (Seratus)', source: 'event_borrow' })
            : ((sim.money -= 100000), (sim.spentToday += 100000), { ok: true });
          if (!borrowPay.ok) {
            G.showToast(borrowPay.reason || 'Saldo belum cukup buat minjemin Bima!');
            return;
          }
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
      // Disabled temporarily: legacy auto-deduct events will be redesigned with player choices & claimable rewards
      return;
      if (sim.lastEventDay === sim.day) return;
      sim.lastEventDay = sim.day;
      const roll = sim.day % 5;
      if (roll === 4) {
        // Kuota HP habis mendadak (Rp 35.000)
        const fee = Math.min(sim.money, 35000);
        if (fee > 0) {
          if (typeof G.pay === 'function') G.pay(fee, { allowed: ['qris', 'cash'], preferred: 'qris', allowSplit: true, label: 'Paket Kuota Darurat', source: 'event_quota' });
          else { sim.money = Math.max(0, sim.money - fee); sim.spentToday += fee; }
        }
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
        if (fee > 0) {
          if (typeof G.pay === 'function') G.pay(fee, { allowed: ['qris', 'cash'], preferred: 'qris', allowSplit: true, label: 'Patungan Kado Kondangan', source: 'event_kondangan' });
          else { sim.money = Math.max(0, sim.money - fee); sim.spentToday += fee; }
        }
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
        if (fee > 0) {
          if (typeof G.pay === 'function') G.pay(fee, { allowed: ['qris', 'cash'], preferred: 'qris', allowSplit: true, label: 'Iuran Sampah & Keamanan RT', source: 'event_rt' });
          else { sim.money = Math.max(0, sim.money - fee); sim.spentToday += fee; }
        }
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
      // Hotbar Slots [1] Mi Cup & [2] Kopi 3D Icons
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


    // Synthesized Web Audio SFX (zero external files)
    // Only instantiate/resume AudioContext after first user gesture to avoid autoplay warnings.
    G.audioCtx = null;
    let _audioUnlocked = false;
    function _unlockAudioCtx(e) {
      if (e && e.isTrusted === false) return;
      _audioUnlocked = true;
      window.removeEventListener('pointerdown', _unlockAudioCtx);
      window.removeEventListener('touchstart', _unlockAudioCtx);
      window.removeEventListener('keydown', _unlockAudioCtx);
      if (!sim.soundOn) return;
      try {
        if (!G.audioCtx) {
          const AudioCtor = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtor) return;
          G.audioCtx = new AudioCtor();
        }
        if (G.audioCtx.state === 'suspended') {
          const p = G.audioCtx.resume();
          if (p && typeof p.catch === 'function') p.catch(() => {});
        }
      } catch (_) {}
    }
    window.addEventListener('pointerdown', _unlockAudioCtx, { passive: true });
    window.addEventListener('touchstart', _unlockAudioCtx, { passive: true });
    window.addEventListener('keydown', _unlockAudioCtx, { passive: true });

    function getAudioCtx() {
      if (!_audioUnlocked) return null;
      if (!G.audioCtx) {
        const AudioCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtor) return null;
        G.audioCtx = new AudioCtor();
      }
      if (G.audioCtx.state === 'suspended') {
        const p = G.audioCtx.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
      return G.audioCtx;
    }
    function playTone(freq, dur, type = 'sine', vol = 0.08) {
      if (!sim.soundOn || !_audioUnlocked) return;
      try {
        const ctx = getAudioCtx();
        if (!ctx || ctx.state !== 'running') return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur);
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
      const _hudMoneyEl = document.getElementById('hud-money');
      if (_hudMoneyEl) {
        if (typeof G.formatWalletPillsHTML === 'function') {
          if (typeof G.reconcileWalletWithSim === 'function') G.reconcileWalletWithSim();
          const _sig = `${G.wallet.cash}|${G.wallet.bank}`;
          if (_hudMoneyEl.dataset.walletSig !== _sig) {
            _hudMoneyEl.dataset.walletSig = _sig;
            _hudMoneyEl.innerHTML = G.formatWalletPillsHTML({ iconSize: 13, cashColor: '#4ade80', bankColor: '#38bdf8' });
            _hudMoneyEl.title = `Tunai: ${formatRp(G.wallet.cash)} · Bank/QRIS: ${formatRp(G.wallet.bank)}`;
          }
        } else {
          _hudMoneyEl.textContent = formatRp(sim.money);
        }
      }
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
      if (typeof G.syncWin98Tray === 'function') G.syncWin98Tray();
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
    const deliveryZoneGroup = new THREE.Group(); G.deliveryZoneGroup = deliveryZoneGroup;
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
    const deliveryBeaconMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0 }); G.deliveryBeaconMat = deliveryBeaconMat;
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
    const matParcelKraft = new THREE.MeshStandardMaterial({ map: createKraftTex(), roughness: 0.88, metalness: 0.02 }); G.matParcelKraft = matParcelKraft;
    const matColdBox  = new THREE.MeshStandardMaterial({ color: 0xe6f0fa, roughness: 0.55, metalness: 0.05 }); G.matColdBox = matColdBox;
    const matFoodBox  = new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.82, metalness: 0.02 }); G.matFoodBox = matFoodBox;
    const matKraftTape = new THREE.MeshStandardMaterial({ color: 0xd9b382, roughness: 0.42, metalness: 0.06 });
    const matColdTape  = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.08 }); G.matColdTape = matColdTape;
    const matFoodTape  = new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45, metalness: 0.05 }); G.matFoodTape = matFoodTape;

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
    ]; G.PARCEL_SLOTS = PARCEL_SLOTS;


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
      if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.open', { vol: 0.8 });
      else playTone(620, 0.06, 'sine', 0.05);
    }

    function closePlnModal() {
      if (!plnState.open) return;
      stopPlnAutoType();
      plnState.open = false;
      sim.paused = false;
      document.getElementById('modal-pln').classList.remove('open');
      if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.close', { vol: 0.78 });
      else playTone(340, 0.06, 'sine', 0.04);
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
        if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('ui.click_soft', { vol: 0.75 });
        else playTone(1320, 0.045, 'square', 0.025);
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
}
