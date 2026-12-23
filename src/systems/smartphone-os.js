// ============================================================================
// Module: src/systems/smartphone-os.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

export function initSmartphoneOS(G) {
  // Register hoisted shared functions on G
  G.logPhoneTx = logPhoneTx;
  G.playWhatUpPopSfx = playWhatUpPopSfx;
  G.playKosPayChimeSfx = playKosPayChimeSfx;
  G.pushPhoneNotification = pushPhoneNotification;
  G.queueFreelancePayout = queueFreelancePayout;
  G.syncPhoneHUD = syncPhoneHUD;
  G.openGtaPhone = openGtaPhone;
  G.closeGtaPhone = closeGtaPhone;
  G.openPhoneApp = openPhoneApp;
  G.renderPhoneApp = renderPhoneApp;
  G.useMie = useMie;

    const phoneState = {
      open: false,
      activeApp: null,
      activeChatId: null,
      wallpaper: 'vice',
      photos: [],
      transactions: [
        { title: 'Saldo Awal Kos', amount: 150000, type: 'in', time: '08:00' }
      ],
      chats: [
        {
          id: 'ibukos',
          name: 'Ibu Kos',
          role: 'Pemilik Kos',
          unread: true,
          messages: [
            { from: 'them', text: 'Mas, jangan lupa cek token PLN ya! Kalau udah bunyi tit-tit-tit jam 2 pagi bikin jantungan, langsung isi di KosMart.' }
          ],
          replies: ['Siap Bu, aman sentosa!', 'Oke Bu, ini juga lagi hemat listrik']
        },
        {
          id: 'bima',
          name: 'Bima (Teman Kos)',
          role: 'Kamar Sebelah',
          unread: false,
          messages: [
            { from: 'them', text: 'Bro, lagi di kosan? Ntar kalau ada rezeki lebih jangan lupa traktir es teh jumbo ya wkwk.' }
          ],
          replies: ['Tunggu gajian dulu bro haha', 'Kopi saset aja mau gak?']
        },
        {
          id: 'klien',
          name: 'Raka (Klien Desain)',
          role: 'Freelance Lead',
          unread: true,
          messages: [
            { from: 'them', text: 'Bro, ada proyek revisi kilat & coding nih! Gas buka PC, fee langsung transfer KosPay biar nggak tanggal tua mulu.' }
          ],
          replies: ['Gaspol, otw nyalain PC!', 'Siap, abis nyeruput kopi langsung garap']
        },
        {
          id: 'grupkos',
          name: 'Grup Kos Lt. 2',
          role: '5 anggota',
          unread: false,
          messages: [
            { from: 'them', text: 'Dimas: Siapa nih yang baru bikin kopi susu di dapur? Wanginya sampe depan pintu wkwk' },
            { from: 'them', text: 'Bayu: Info warteg masih buka ga ya malem ini?' }
          ],
          replies: ['Kopi bar anak kos dong haha', 'Pesan Warteg Express aja di KosMart!']
        }
      ],
      feed: [
        { id: 1, user: '@baristakos_id', time: '12m', text: 'Dapur baru ala industrial loft + mesin espresso mini = nggak perlu ke kafe lagi bulan ini.', likes: 48, liked: false },
        { id: 2, user: '@anak_kos_survival', time: '1j', text: 'Tips bertahan akhir bulan: stok telur di kulkas biar mi cup auto naik kelas jadi Mi Spesial Telur.', likes: 92, liked: false },
        { id: 3, user: '@pln_alert_club', time: '3j', text: 'Suara paling horor jam 2 pagi bukan hantu, tapi meteran token bunyi tit... tit... pas AC nyala.', likes: 134, liked: false }
      ]
    }; G.phoneState = phoneState;

    function logPhoneTx(title, amount, type, meta = {}) {
      const hh = String(Math.floor(G.sim.minutes / 60) % 24).padStart(2, '0');
      const mm = String(Math.floor(G.sim.minutes % 60)).padStart(2, '0');
      phoneState.transactions.unshift({
        title,
        amount,
        type,
        time: `${hh}:${mm}`,
        sender: meta.sender || '',
        ref: meta.ref || '',
        isNew: !!meta.isNew
      });
      if (phoneState.transactions.length > 14) phoneState.transactions.pop();
    }

    function playWhatUpPopSfx() {
      if (!G.sim.soundOn) return;
      G.playTone(540, 0.06, 'sine', 0.065);
      setTimeout(() => G.playTone(820, 0.08, 'sine', 0.06), 65);
    }

    function playKosPayChimeSfx() {
      if (!G.sim.soundOn) return;
      G.playTone(1046.5, 0.11, 'sine', 0.075);
      setTimeout(() => G.playTone(1318.5, 0.12, 'sine', 0.07), 85);
      setTimeout(() => G.playTone(1568.0, 0.22, 'sine', 0.08), 175);
    }

    function pushPhoneNotification({ app = 'kospay', title = '', desc = '', amountText = '', footerHint = 'Ketuk untuk buka di HP', chatId = null }) {
      const stack = document.getElementById('phone-push-stack');
      if (!stack) return;
      const hh = String(Math.floor(G.sim.minutes / 60) % 24).padStart(2, '0');
      const mm = String(Math.floor(G.sim.minutes % 60)).padStart(2, '0');
      const isWhatUp = app === 'whatup';
      const isKosJek = app === 'kosjek';

      const card = document.createElement('div');
      card.className = 'phone-push-card' + (isWhatUp ? ' is-whatup' : (isKosJek ? ' is-kosjek' : ''));
      const iconSvg = isWhatUp
        ? '<svg viewBox="0 0 24 24"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>'
        : isKosJek
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="17" r="2.8"/><circle cx="18" cy="17" r="2.8"/><path d="M6 17l3-7h5l3.5 7"/><path d="M13 10l1.5-3.5H17"/></svg>'
        : '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M16 14h2"/></svg>';

      const _ppKey = isWhatUp ? 'app_whatup' : (isKosJek ? 'app_kosjek' : 'app_kospay');
      const _ppImg = (window.NOTA_CUSTOM_ICONS && window.NOTA_CUSTOM_ICONS[_ppKey]) ? `<img class="nota-ico-pp" src="${window.NOTA_CUSTOM_ICONS[_ppKey]}" alt="" />` : '';
      card.innerHTML = `
        <div class="pp-icon ${isWhatUp ? 'whatup' : (isKosJek ? 'kosjek' : 'kospay')} ${_ppImg ? 'has-nota-art' : ''}">${_ppImg || iconSvg}</div>
        <div class="pp-body">
          <div class="pp-top">
            <span class="pp-app">${isWhatUp ? 'WhatUp' : (isKosJek ? 'KosJek Driver' : 'KosPay')}</span>
            <span class="pp-time">${hh}:${mm}</span>
          </div>
          <div class="pp-title-row">
            <span class="pp-title">${title}</span>
            ${amountText ? `<span class="pp-amt-pill">${amountText}</span>` : ''}
          </div>
          <div class="pp-desc">${desc}</div>
          <div class="pp-foot">
            <span>${footerHint}</span>
            <svg viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
        <div class="pp-progress"><div class="pp-progress-fill"></div></div>`;

      // Cap stack at 2 visible notifications
      while (stack.children.length >= 2) {
        stack.removeChild(stack.firstElementChild);
      }
      stack.appendChild(card);
      requestAnimationFrame(() => card.classList.add('show'));

      let dismissed = false;
      const dismiss = () => {
        if (dismissed) return;
        dismissed = true;
        card.classList.remove('show');
        card.classList.add('leaving');
        setTimeout(() => { if (card.parentNode) card.parentNode.removeChild(card); }, 260);
      };

      let timer = setTimeout(dismiss, 5800);
      card.addEventListener('mouseenter', () => clearTimeout(timer));
      card.addEventListener('mouseleave', () => { if (!dismissed) timer = setTimeout(dismiss, 2400); });
      card.addEventListener('click', () => {
        clearTimeout(timer);
        dismiss();
        openGtaPhone(app, chatId, true);
      });
    }

    function queueFreelancePayout(jobName, totalPay, earnedBonus = 0, gearSummary = '') {
      const clientName = 'Raka (Klien Desain)';
      const refCode = 'KP-' + String(1000 + Math.floor(Math.random() * 9000));

      // Stage 1 (+1.45s): Client confirms completion & transfer via WhatUp
      setTimeout(() => {
        const klienChat = phoneState.chats.find(c => c.id === 'klien');
        const msgText = earnedBonus > 0
          ? `Mantap bro! Hasil "${jobName}" rapi banget tanpa revisi. Fee + bonus ${G.formatRp(totalPay)} barusan gue transfer ke KosPay ya.`
          : `Oke bro, hasil "${jobName}" sudah masuk. Barusan gue transfer ${G.formatRp(totalPay)} ke rekening KosPay lo ya.`;
        if (klienChat) {
          klienChat.messages.push({ from: 'them', text: msgText });
          if (klienChat.messages.length > 10) klienChat.messages.shift();
          klienChat.unread = true;
          klienChat.replies = ['Siap, sudah masuk! Makasih banyak', 'Aman bro, kabarin lagi kalau ada proyek'];
        }
        playWhatUpPopSfx();
        syncPhoneHUD();
        if (phoneState.open && phoneState.activeApp === 'whatup') renderPhoneApp('whatup');
        pushPhoneNotification({
          app: 'whatup',
          title: clientName,
          desc: msgText,
          footerHint: 'Ketuk untuk baca pesan di WhatUp',
          chatId: 'klien'
        });
      }, 1450);

      // Stage 2 (+2.85s): KosPay incoming transfer settles & credits balance
      setTimeout(() => {
        G.sim.money += totalPay;
        G.sim.earnedToday += totalPay;
        phoneState.kospayUnread = (phoneState.kospayUnread || 0) + 1;
        logPhoneTx(jobName, totalPay, 'in', { sender: clientName, ref: refCode, isNew: true });
        playKosPayChimeSfx();
        G.updateSimHUD();
        G.syncWin98Tray();
        syncPhoneHUD();
        if (phoneState.open && phoneState.activeApp === 'kospay') renderPhoneApp('kospay');
        pushPhoneNotification({
          app: 'kospay',
          title: 'Transfer Masuk Berhasil',
          amountText: '+' + G.formatRp(totalPay),
          desc: `Dari ${clientName} · ${jobName}${gearSummary ? ' · ' + gearSummary : ''} · Ref #${refCode}`,
          footerHint: 'Ketuk untuk cek struk mutasi KosPay'
        });
      }, 2850);
    }

    function buyPhoneItem(item) {
      const catalog = {
        token:  { cost: 25000, label: 'Token PLN +10 kWh' },
        mie:    { cost: 14000, label: 'Mi Cup (x2)' },
        kopi:   { cost: 12000, label: 'Kopi Sachet (x2)' },
        susu:   { cost: 15000, label: 'Susu UHT Kulkas (x2)' },
        telur:  { cost: 16000, label: 'Telur Segar Kulkas (x3)' },
        snack:  { cost: 14000, label: 'Camilan Dingin (x2)' },
        warteg: { cost: 22000, label: 'Nasi Padang Rendang' }
      };
      const entry = catalog[item];
      if (!entry) return;
      if (item === 'warteg' && typeof G.mealTrashSystem !== 'undefined' && Array.isArray(G.mealTrashSystem.meals)) {
        const activePadang = G.mealTrashSystem.meals.filter((m) => m && m.type === 'warteg').length;
        if (activePadang >= 3) {
          G.playTone(220, 0.09, 'triangle', 0.05);
          G.showToast('Meja penuh (maks. 3 Nasi Padang)! Santap dulu sebelum beli lagi.');
          return;
        }
      }
      if (G.sim.money < entry.cost) {
        G.playTone(220, 0.09, 'triangle', 0.05);
        G.showToast('Saldo KosPay tidak cukup! Kerjakan proyek di PC dulu.');
        return;
      }
      G.sim.money -= entry.cost;
      G.sim.spentToday += entry.cost;
      logPhoneTx(entry.label, entry.cost, 'out');
      if (item === 'token') {
        G.issuePlnTokenReceipt(10);
      } else if (item === 'warteg') {
        if (typeof G.serveWartegOnTable === 'function') G.serveWartegOnTable();
        else { G.sim.hunger = Math.min(100, G.sim.hunger + 45); G.sim.mood = Math.min(100, G.sim.mood + 10); }
        G.showToast('Nasi Padang tiba! Siap disantap.');
      } else {
        // v17.0: Direct to fridge/pantry without parcel unboxing clutter
        if (item === 'mie') G.sim.mie = (G.sim.mie || 0) + 2;
        else if (item === 'kopi') G.sim.kopi = (G.sim.kopi || 0) + 2;
        else if (item === 'susu') G.sim.susu = (G.sim.susu || 0) + 2;
        else if (item === 'telur') G.sim.telur = (G.sim.telur || 0) + 3;
        else if (item === 'snack') G.sim.snack = (G.sim.snack || 0) + 2;
        G.showToast(entry.label + ' langsung masuk ke Kulkas!');
      }
      G.playTone(740, 0.1, 'sine', 0.06);
      G.updateSimHUD();
      syncPhoneHUD();
      if (phoneState.activeApp) renderPhoneApp(phoneState.activeApp);
    }

    function syncPhoneHUD() {
      const hh = String(Math.floor(G.sim.minutes / 60) % 24).padStart(2, '0');
      const mm = String(Math.floor(G.sim.minutes % 60)).padStart(2, '0');
      const clk = document.getElementById('phone-clock');
      if (clk) clk.textContent = `${hh}:${mm}`;
      const wDay = document.getElementById('phone-w-day');
      const period = G.sim.minutes < 660 ? 'PAGI' : G.sim.minutes < 960 ? 'SIANG' : G.sim.minutes < 1140 ? 'SORE' : 'MALAM';
      if (wDay) wDay.textContent = `HARI ${G.sim.day} · ${period}`;
      const wMoney = document.getElementById('phone-w-money');
      if (wMoney) wMoney.textContent = G.formatRp(G.sim.money);
      const wKwh = document.getElementById('phone-w-kwh');
      if (wKwh) wKwh.textContent = G.sim.kwh.toFixed(1) + ' kWh';
      const wFresh = document.getElementById('phone-w-fresh');
      if (wFresh) wFresh.textContent = Math.round(G.sim.fridgeFreshness) + '%';
      const unreadCount = phoneState.chats.filter(c => c.unread).length;
      const kpUnread = phoneState.kospayUnread || 0;
      const badge = document.getElementById('badge-whatup');
      if (badge) {
        badge.textContent = unreadCount;
        badge.classList.toggle('empty', unreadCount === 0);
      }
      const kpBadge = document.getElementById('badge-kospay');
      if (kpBadge) {
        kpBadge.textContent = kpUnread;
        kpBadge.classList.toggle('empty', kpUnread === 0);
      }
      const kjNotif = (typeof G.kosjekState !== 'undefined' && (G.kosjekState.pendingOffer || G.kosjekState.activeOrder)) ? 1 : 0;
      const kjBadge = document.getElementById('badge-kosjek');
      if (kjBadge) {
        kjBadge.textContent = kjNotif;
        kjBadge.classList.toggle('empty', kjNotif === 0);
      }
      const totalNotif = unreadCount + kpUnread + (typeof G.kosjekState !== 'undefined' && G.kosjekState.pendingOffer ? 1 : 0);
      const hotBadge = document.getElementById('badge-hot-hp');
      if (hotBadge) {
        hotBadge.textContent = totalNotif > 9 ? '9+' : totalNotif;
        hotBadge.classList.toggle('empty', totalNotif === 0);
      }
    }

    function openGtaPhone(initialApp = null, initialChatId = null, allowDuringPc = false) {
      if ((!allowDuringPc && G.pcCutscene.active) || G.sleepCutscene.active || G.kitchenCutscene.active) return;
      if (typeof G.fridgeInspect !== 'undefined' && G.fridgeInspect.active) G.closeFridgeModal();
      phoneState.open = true;
      syncPhoneHUD();
      document.getElementById('gta-phone-wrap').classList.add('open');
      G.playTone(620, 0.07, 'sine', 0.045);
      if (initialApp) {
        openPhoneApp(initialApp, initialChatId);
      } else {
        showPhoneHome();
      }
    }

    function closeGtaPhone() {
      if (!phoneState.open) return;
      phoneState.open = false;
      phoneState.activeApp = null;
      phoneState.activeChatId = null;
      document.getElementById('gta-phone-wrap').classList.remove('open');
      G.playTone(340, 0.06, 'sine', 0.04);
    }

    function showPhoneHome() {
      phoneState.activeApp = null;
      phoneState.activeChatId = null;
      document.getElementById('phone-view-home').classList.remove('hidden');
      document.getElementById('phone-view-app').classList.add('hidden');
      syncPhoneHUD();
    }

    function openPhoneApp(appId, targetChatId = null) {
      phoneState.activeApp = appId;
      phoneState.activeChatId = targetChatId || null;
      phoneState.activePhotoIdx = null;
      if (appId === 'kospay') {
        phoneState.kospayUnread = 0;
        syncPhoneHUD();
      }
      if (appId === 'whatup' && targetChatId) {
        const c = phoneState.chats.find(x => x.id === targetChatId);
        if (c) c.unread = false;
        syncPhoneHUD();
      }
      if (!phoneState.martCat) phoneState.martCat = 'all';
      if (!phoneState.chatTab) phoneState.chatTab = 'all';
      if (!phoneState.camFilter) phoneState.camFilter = 'natural';
      const appView = document.getElementById('phone-view-app');
      if (appView) appView.setAttribute('data-app', appId);
      document.getElementById('phone-view-home').classList.add('hidden');
      appView.classList.remove('hidden');
      G.playTone(540, 0.05, 'sine', 0.035);
      renderPhoneApp(appId, true);
    }

    function renderPhoneApp(appId, isInitialOpen = false) {
      const titleEl = document.getElementById('phone-app-title');
      const bodyEl = document.getElementById('phone-app-content');
      const appView = document.getElementById('phone-view-app');
      if (!bodyEl) return;
      if (appView) appView.setAttribute('data-app', appId);
      const savedScroll = isInitialOpen ? 0 : bodyEl.scrollTop;
      bodyEl.classList.toggle('no-anim', !isInitialOpen);
      // Restore scroll seamlessly right after synchronous DOM render
      queueMicrotask(() => { if (bodyEl) bodyEl.scrollTop = savedScroll; });

      // v12.22: KOSJEK DRIVER — Authentic Indonesian Ojol Driver App (KosRide & KosSend)
      if (appId === 'kosjek') {
        titleEl.textContent = 'KosJek Driver';
        if (typeof G.renderKosJekAppView === 'function') G.renderKosJekAppView(bodyEl);
        return;
      }

      // v12: KAMAR SAYA — Room Comfort (0-100) Breakdown & Furnitur/Dekorasi Manager
      if (appId === 'kamar') {
        titleEl.textContent = 'Kamar Saya';
        G.ensureEquipmentState();
        const bd = G.getRoomComfortBreakdown();
        const roomItems = G.EQUIPMENT_CATALOG.filter(s => s.cat === 'furniture' || s.cat === 'decor');
        const legacyOwned = G.DECOR_CATALOG.filter(d => G.sim.decor && G.sim.decor[d.id] && G.sim.decor[d.id].owned);
        bodyEl.innerHTML = `
          <div class="dark-ctx app-anim" style="padding:10px;">
            <div class="ks-comfort-card">
              <div class="ks-comfort-head">
                <div>
                  <div class="ks-comfort-kicker">Room Comfort Score</div>
                  <div class="ks-comfort-score">${bd.total}<small> / 100</small></div>
                </div>
                <span class="eq-badge ${bd.total >= 60 ? 'installed' : 'owned'}">${bd.total >= 75 ? 'Sangat Nyaman' : bd.total >= 45 ? 'Nyaman' : 'Standar'}</span>
              </div>
              <div class="sys-meter-track"><div class="sys-meter-fill emerald" style="width:${bd.total}%"></div></div>
              <div class="ks-breakdown">
                <div class="ks-bd-item"><span>Furnitur</span><strong>+${bd.furnPts}</strong></div>
                <div class="ks-bd-item"><span>Dekorasi</span><strong>+${bd.decorPts}</strong></div>
                <div class="ks-bd-item"><span>Kebersihan</span><strong>+${bd.cleanPts}</strong></div>
              </div>
              <div class="ks-bonus-note">Bonus aktif: pemulihan Mood +${bd.moodRegenPerMin}/mnt · hemat energi kerja -${Math.round(bd.energyEfficiency * 100)}%</div>
            </div>
            <div class="sys-sec-title" style="margin:8px 0 6px;">Furnitur &amp; Dekorasi Kamar</div>
            <div class="ks-list">
              ${roomItems.map(spec => {
                const status = G.getEquipmentStatus(spec.id);
                const btn = status === 'installed'
                  ? `<button class="ks-act-btn remove" data-ks-toggle="${spec.id}">Lepas</button>`
                  : status === 'owned'
                  ? `<button class="ks-act-btn" data-ks-toggle="${spec.id}">Pasang</button>`
                  : `<button class="ks-act-btn" data-ks-shop="${spec.cat}"${status === 'pending' ? ' disabled' : ''}>${status === 'pending' ? 'Dikirim' : 'KosMart'}</button>`;
                return `
                  <div class="ks-item${status === 'installed' ? ' is-installed' : ''}">
                    <img class="ks-item-thumb" src="${G.getProductThumbUrl(spec.id)}" alt="${spec.name}" loading="lazy">
                    <div class="ks-item-info">
                      <div class="ks-item-name">${spec.name}</div>
                      <div class="ks-item-meta">+${spec.comfort} Comfort · ${G.EQUIPMENT_STATUS_LABEL[status]}</div>
                    </div>
                    ${btn}
                  </div>`;
              }).join('')}
              ${legacyOwned.map(d => {
                const st = G.sim.decor[d.id];
                return `
                  <div class="ks-item${st.placed ? ' is-installed' : ''}">
                    <div class="ks-item-info">
                      <div class="ks-item-name">${d.name}</div>
                      <div class="ks-item-meta">+${d.comfort} Comfort · ${st.placed ? 'Terpasang' : 'Dimiliki'} (Slot Lama)</div>
                    </div>
                    <button class="ks-act-btn${st.placed ? ' remove' : ''}" data-ks-legacy="${d.id}">${st.placed ? 'Lepas' : 'Pasang'}</button>
                  </div>`;
              }).join('')}
            </div>
          </div>`;
        bodyEl.querySelectorAll('[data-ks-toggle]').forEach(b => b.addEventListener('click', () => G.toggleInstallEquipment(b.dataset.ksToggle)));
        bodyEl.querySelectorAll('[data-ks-legacy]').forEach(b => b.addEventListener('click', () => { G.toggleOrBuyDecor(b.dataset.ksLegacy); renderPhoneApp('kamar'); }));
        bodyEl.querySelectorAll('[data-ks-shop]').forEach(b => b.addEventListener('click', () => { phoneState.martCat = b.dataset.ksShop; openPhoneApp('kosmart'); }));
        return;
      }

      // 1. KOSMART — Crisp Light E-Commerce with Dedicated Hero Banner Per Category Chip!
      if (appId === 'kosmart') {
        titleEl.textContent = 'KosMart';
        const validMartCats = new Set(['all', 'kulkas', 'dapur', 'listrik']);
        const activeCat = validMartCats.has(phoneState.martCat) ? phoneState.martCat : 'all';
        phoneState.martCat = activeCat;
        const cats = [
          { id: 'all',       label: 'Semua',    dot: '#f59e0b' },
          { id: 'kulkas',    label: 'Kulkas',   dot: '#22c55e' },
          { id: 'dapur',     label: 'Dapur',    dot: '#ea580c' },
          { id: 'listrik',   label: 'Listrik',  dot: '#0284c7' }
        ];
        // Dedicated Hero Promo Banner for EVERY category chip!
        const banners = {
          all: {
            bg: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
            kicker: 'Menu Laris',
            title: 'Nasi Padang Rendang',
            desc: 'Rendang & telur balado · +55% Lapar · +12% Mood',
            ctaLabel: 'Rp 22rb',
            buyId: 'warteg'
          },
          kulkas: {
            bg: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
            kicker: `Kulkas ${Math.round(G.sim.fridgeFreshness)}% Segar`,
            title: 'Stok Kulkas',
            desc: 'Susu, telur & camilan biar ga kelaperan',
            ctaLabel: 'Susu 15rb',
            buyId: 'susu'
          },
          dapur: {
            bg: 'linear-gradient(135deg, #b45309 0%, #7c2d12 100%)',
            kicker: 'Stok Dapur',
            title: 'Stok Masak & Kopi',
            desc: 'Mi cup & kopi buat begadang',
            ctaLabel: 'Kopi 12rb',
            buyId: 'kopi'
          },
          listrik: {
            bg: 'linear-gradient(135deg, #0284c7 0%, #1d4ed8 100%)',
            kicker: `Sisa ${G.sim.kwh.toFixed(1)} kWh`,
            title: 'Token PLN Instan',
            desc: '+10 kWh biar PC & kulkas ga mati',
            ctaLabel: '+10 kWh',
            buyId: 'token'
          },
          upgrade: {
            bg: 'linear-gradient(135deg, #27272a 0%, #18181b 100%)',
            kicker: `Room Comfort ${G.getRoomComfortScore()}/100`,
            title: 'Upgrade & Dekor 3D',
            desc: 'Naikkan level gear & pasang dekorasi kamar',
            ctaLabel: 'Slot Mode',
            buyId: ''
          }
        };
        const bnKey = (activeCat === 'hardware' || activeCat === 'furniture' || activeCat === 'decor') ? 'upgrade' : activeCat;
        const bn = banners[bnKey] || banners.all;
        const bnArt = (G.KOS_ART && G.KOS_ART.banners && (G.KOS_ART.banners[bnKey] || G.KOS_ART.banners[bn.buyId])) || '';
        const items = [
          { id: 'warteg', cat: 'dapur', name: 'Nasi Padang', sub: 'Rendang Komplit', price: 'Rp 22rb', stock: 'Siap Antar', bg: 'linear-gradient(135deg,#fee2e2,#fed7aa)', col: '#b91c1c',
            ico: '<circle cx="12" cy="13" r="7"/><path d="M6 13h12"/><path d="M9 5v2M12 4v3M15 5v2"/>' },
          { id: 'token', cat: 'listrik', name: 'Token PLN', sub: '+10 kWh', price: 'Rp 25rb', stock: G.sim.kwh.toFixed(0) + ' kWh', bg: 'linear-gradient(135deg,#e0f2fe,#bae6fd)', col: '#0284c7',
            ico: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
          { id: 'susu',  cat: 'kulkas',  name: 'Susu UHT',  sub: '+2 Kotak', price: 'Rp 15rb', stock: 'Stok ' + G.sim.susu, bg: 'linear-gradient(135deg,#f1f5f9,#e2e8f0)', col: '#334155',
            ico: '<path d="M8 2h8l2 5v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7z"/><path d="M6 7h12"/>' },
          { id: 'telur', cat: 'kulkas',  name: 'Telur Segar', sub: '+3 Butir', price: 'Rp 16rb', stock: 'Stok ' + G.sim.telur, bg: 'linear-gradient(135deg,#fef3c7,#fde68a)', col: '#b45309',
            ico: '<path d="M12 22c4.4 0 7-3.4 7-8.5C19 7.8 15.6 2 12 2S5 7.8 5 13.5C5 18.6 7.6 22 12 22z"/>' },
          { id: 'snack', cat: 'kulkas',  name: 'Sando & Purin', sub: '+2 Set', price: 'Rp 14rb', stock: 'Stok ' + G.sim.snack, bg: 'linear-gradient(135deg,#ffe4e6,#fecdd3)', col: '#e11d48',
            ico: '<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M7 8V6a5 5 0 0 1 10 0v2"/>' },
          { id: 'mie',   cat: 'dapur',   name: 'Mi Cup', sub: '+2 Cup', price: 'Rp 14rb', stock: 'Stok ' + G.sim.mie, bg: 'linear-gradient(135deg,#ffedd5,#fed7aa)', col: '#ea580c',
            ico: '<path d="M4 11h16a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z"/><path d="M7 7v2M12 6v3M17 7v2"/>' },
          { id: 'kopi',  cat: 'dapur',   name: 'Biji Espresso', sub: '+2 Porsi', price: 'Rp 12rb', stock: 'Stok ' + G.sim.kopi, bg: 'linear-gradient(135deg,#ede9fe,#ddd6fe)', col: '#6d28d9',
            ico: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/>' }
        ];
        const filtered = activeCat === 'all' ? items : items.filter(i => i.cat === activeCat);
        bodyEl.innerHTML = `
          <div class="km-top-bar app-anim">
            <span>Kamar 04 · Kos Melati</span>
            <strong>${G.formatRp(G.sim.money)}</strong>
          </div>
          <div id="km-hp-tracker" class="deliv-tracker hp-mini">
            <div class="deliv-trk-left"><span class="deliv-trk-dot"></span><span id="km-hp-trk-txt" class="deliv-trk-txt"></span></div>
            <span id="km-hp-trk-pill" class="deliv-trk-pill"></span>
          </div>
          <div class="km-chip-row app-anim">
            ${cats.map(c => `<button class="km-chip ${activeCat === c.id ? 'active' : ''}" data-km-cat="${c.id}"><span class="km-chip-dot" style="background:${c.dot};"></span>${c.label}</button>`).join('')}
          </div>
          <div class="chip-banner app-anim ${bnArt ? 'has-banner' : ''}" style="background:${bnArt ? `linear-gradient(96deg, rgba(16, 12, 8, 0.78) 0%, rgba(16, 12, 8, 0.44) 52%, rgba(16, 12, 8, 0.08) 100%), url(\"${bnArt}\") right center / cover no-repeat` : bn.bg};">
            <div class="chip-banner-info">
              <span class="chip-banner-kicker">${bn.kicker}</span>
              <h4>${bn.title}</h4>
              <p>${bn.desc}</p>
            </div>
            <button class="chip-banner-cta" data-phone-buy="${bn.buyId}">${bn.ctaLabel}</button>
          </div>
          <div class="km-grid app-anim">
            ${(activeCat === 'hardware' || activeCat === 'furniture' || activeCat === 'decor') ? (
              G.EQUIPMENT_CATALOG.filter(s => s.cat === activeCat).map(spec => {
                const status = G.getEquipmentStatus(spec.id);
                const badgeTxt = G.EQUIPMENT_STATUS_LABEL[status];
                const btnTxt = status === 'available' ? 'Beli' : (status === 'pending' ? 'Kirim' : (status === 'owned' ? 'Pasang' : 'Lepas'));
                return `
                  <div class="km-card">
                    <div class="km-art has-art">
                      <img class="km-art-img" src="${G.getProductThumbUrl(spec.id)}" alt="${spec.name}" loading="lazy">
                      <span class="km-stock-pill eq-st-${status}">${badgeTxt}</span>
                    </div>
                    <div class="km-card-body-hp">
                      <div class="km-title">${spec.name}</div>
                      <div class="km-sub">${spec.benefit}</div>
                      <div class="km-foot">
                        <span class="km-price" style="color:#dc2626;">${status === 'available' ? 'Rp ' + Math.round(spec.price/1000) + 'rb' : badgeTxt}</span>
                        <button class="km-hp-upg-btn${status === 'installed' ? ' placed' : ''}" data-hp-eq="${spec.id}" data-hp-eq-st="${status}"${status === 'pending' ? ' disabled' : ''}>${btnTxt}</button>
                      </div>
                    </div>
                  </div>`;
              }).join('')
            ) : activeCat === 'upgrade' ? (
              Object.values(G.UPGRADE_CATALOG).map(g => {
                const lv = G.sim.upgrades[g.id] || 1;
                const isMax = lv >= g.maxLv;
                const t = isMax ? g.tiers[lv] : g.tiers[lv + 1];
                return `
                  <div class="km-card">
                    <div class="km-art has-art">
                      <img class="km-art-img" src="${G.KOS_ART.icons[g.icon]}" alt="${g.name}">
                      <span class="km-stock-pill">Lv.${lv}/${g.maxLv}</span>
                    </div>
                    <div class="km-title">${g.name}</div>
                    <div class="km-sub">${t.buff}</div>
                    <div class="km-foot">
                      <span class="km-price">${isMax ? 'MAX' : 'Rp ' + Math.round(t.price/1000) + 'rb'}</span>
                      <button class="km-hp-upg-btn${isMax ? ' maxed' : ''}" data-hp-gear="${g.id}">${isMax ? 'MAX' : 'Naik Lv'}</button>
                    </div>
                  </div>`;
              }).join('') +
              G.DECOR_CATALOG.map(d => {
                const st = G.sim.decor[d.id];
                return `
                  <div class="km-card">
                    <div class="km-art has-art">
                      <img class="km-art-img" src="${G.KOS_ART.icons[d.icon]}" alt="${d.name}">
                      <span class="km-stock-pill">+${d.comfort} Cmf</span>
                    </div>
                    <div class="km-title">${d.name}</div>
                    <div class="km-sub">${st.owned ? (st.placed ? 'Terpasang di kamar' : 'Tersimpan') : 'Slot Dekorasi 3D'}</div>
                    <div class="km-foot">
                      <span class="km-price">${st.owned ? 'Milikmu' : 'Rp ' + Math.round(d.price/1000) + 'rb'}</span>
                      <button class="km-hp-upg-btn${st.placed ? ' placed' : ''}" data-hp-decor="${d.id}">${!st.owned ? 'Beli' : (st.placed ? 'Simpan' : 'Pasang')}</button>
                    </div>
                  </div>`;
              }).join('')
            ) : filtered.map(it => `
              <div class="km-card">
                <div class="km-art ${G.KOS_ART.icons[it.id] ? 'has-art' : ''}" style="background:${it.bg};color:${it.col};">
                  ${G.KOS_ART.icons[it.id] ? `<img class="km-art-img" src="${G.KOS_ART.icons[it.id]}" alt="${it.name}">` : `<svg viewBox="0 0 24 24">${it.ico}</svg>`}
                  <span class="km-stock-pill">${it.stock}</span>
                </div>
                <div class="km-title">${it.name}</div>
                <div class="km-sub">${it.sub}</div>
                <div class="km-foot">
                  <span class="km-price">${it.price}</span>
                  <button class="km-add" data-phone-buy="${it.id}" title="Beli ${it.name}">+</button>
                </div>
              </div>`).join('')}
          </div>`;
        bodyEl.querySelectorAll('[data-km-cat]').forEach(b => b.addEventListener('click', () => {
          phoneState.martCat = b.dataset.kmCat;
          G.playTone(540, 0.04, 'sine', 0.025);
          renderPhoneApp('kosmart');
        }));
        bodyEl.querySelectorAll('[data-phone-buy]').forEach(b => {
          if (b.dataset.phoneBuy) b.addEventListener('click', () => buyPhoneItem(b.dataset.phoneBuy));
        });
        bodyEl.querySelectorAll('[data-hp-gear]').forEach(b => b.addEventListener('click', () => G.buyGearUpgrade(b.dataset.hpGear)));
        bodyEl.querySelectorAll('[data-hp-decor]').forEach(b => b.addEventListener('click', () => G.toggleOrBuyDecor(b.dataset.hpDecor)));
        bodyEl.querySelectorAll('[data-hp-eq]').forEach(b => b.addEventListener('click', () => {
          const st = b.dataset.hpEqSt;
          if (st === 'available') G.buyEquipment(b.dataset.hpEq);
          else if (st === 'owned' || st === 'installed') G.toggleInstallEquipment(b.dataset.hpEq);
        }));
        G.syncDeliveryTrackers();
      }

      // 2. KOSPAY — Luxury Dark Fintech with Metallic Card + Quick Actions + Ledger
      else if (appId === 'kospay') {
        titleEl.textContent = 'KosPay';
        const txHtml = phoneState.transactions.map(tx => {
          const isIn = tx.type === 'in';
          const metaLine = [tx.time, tx.sender].filter(Boolean).join(' · ');
          const refLine = tx.ref ? ` <span class="kp-tx-ref">#${tx.ref}</span>` : '';
          return `
            <div class="kp-tx-row${tx.isNew ? ' is-new' : ''}">
              <div class="kp-tx-ico" style="background:${isIn ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)'};color:${isIn ? '#16A34A' : '#E11D48'};">
                <svg viewBox="0 0 24 24">${isIn ? '<path d="M12 19V5M5 12l7-7 7 7"/>' : '<path d="M12 5v14M19 12l-7 7-7-7"/>'}</svg>
              </div>
              <div class="kp-tx-meta"><h4>${tx.title}</h4><p>${metaLine}${refLine}</p></div>
              <div class="kp-tx-amt" style="color:${isIn ? '#0B7A53' : '#BE123C'};">${isIn ? '+' : '-'}${G.formatRp(tx.amount)}</div>
            </div>`;
        }).join('');
        bodyEl.innerHTML = `
          <div class="kp-card app-anim">
            <div class="kp-card-top">
              <div class="kp-chip-emv"></div>
              <span style="font-size:9.5px;font-weight:700;letter-spacing:0.14em;color:#2A1D13;">KOSPAY BLACK</span>
            </div>
            <div class="kp-bal">${G.formatRp(G.sim.money)}</div>
            <div class="kp-card-foot">
              <span>•••• •••• 4829</span>
              <span>HARI ${G.sim.day}</span>
            </div>
          </div>
          <div class="kp-quick-row app-anim">
            <button class="kp-qbtn" id="kp-go-pln">${(window.NOTA_CUSTOM_ICONS && window.NOTA_CUSTOM_ICONS.kwh) ? `<img class="nota-ico-qbtn" src="${window.NOTA_CUSTOM_ICONS.kwh}" alt="" />` : ""}Token PLN</button>
            <button class="kp-qbtn" id="kp-go-mart">${(window.NOTA_CUSTOM_ICONS && window.NOTA_CUSTOM_ICONS.app_kosmart) ? `<img class="nota-ico-qbtn" src="${window.NOTA_CUSTOM_ICONS.app_kosmart}" alt="" />` : ""}Belanja</button>
            <button class="kp-qbtn" id="kp-go-stat">${(window.NOTA_CUSTOM_ICONS && window.NOTA_CUSTOM_ICONS.app_kondisi) ? `<img class="nota-ico-qbtn" src="${window.NOTA_CUSTOM_ICONS.app_kondisi}" alt="" />` : ""}Kondisi</button>
          </div>
          <div class="kp-bento app-anim">
            <div class="kp-stat"><span>Masuk Hari Ini</span><strong style="color:#34d399;">+${G.formatRp(G.sim.earnedToday)}</strong></div>
            <div class="kp-stat"><span>Keluar Hari Ini</span><strong style="color:#fb7185;">-${G.formatRp(G.sim.spentToday)}</strong></div>
          </div>
          ${(() => {
            const kb = G.sim.kasbon || { active: false };
            if (kb.active) {
              const daysLeft = kb.dueDay - G.sim.day;
              const isOver = daysLeft < 0;
              const isWarn = !isOver && daysLeft <= 1;
              const pillCls = isOver ? 'overdue' : (isWarn ? 'warn' : '');
              const pillTxt = isOver ? `TERLAMBAT H+${Math.abs(daysLeft)}` : (daysLeft === 0 ? 'JATUH TEMPO HARI INI' : `SISA ${daysLeft} HARI`);
              const pct = isOver ? 100 : Math.min(100, Math.max(12, Math.round(((3 - daysLeft) / 3) * 100)));
              return `
                <div class="kp-kasbon-card ${pillCls} app-anim">
                  <div class="kp-kasbon-head">
                    <span class="kp-kasbon-title">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
                      KASBON DARURAT
                    </span>
                    <span class="kp-status-pill ${pillCls}">${pillTxt}</span>
                  </div>
                  <div class="kp-due-total">${G.formatRp(kb.totalDue)}</div>
                  <div class="kp-due-meta">
                    <span>Pokok ${G.formatRp(kb.principal)}</span>
                    <span style="color:#B91C1C;">Bunga +${G.formatRp(kb.interest)}</span>
                  </div>
                  <div class="kp-due-track"><div class="kp-due-fill ${pillCls}" style="width:${pct}%"></div></div>
                  <div style="font-size:9.5px; color:#574534; margin-top:3px;">${isOver ? 'Spam penagih aktif — Mood turun -8% tiap 14 detik!' : `Jatuh tempo Hari ke-${kb.dueDay}`}</div>
                  <button class="kp-kasbon-pay" id="kp-kasbon-repay" ${G.sim.money < kb.totalDue ? 'disabled' : ''}>Lunasi Sekarang · ${G.formatRp(kb.totalDue)}</button>
                </div>`;
            }
            return `
              <div class="kp-kasbon-card app-anim">
                <div class="kp-kasbon-head">
                  <span class="kp-kasbon-title">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
                    KASBON DARURAT
                  </span>
                  <span class="kp-status-pill">TEMPO 3H</span>
                </div>
                <div style="font-size:9.5px; color:#94a3b8; line-height:1.4;">Dana talangan cepat. Telat bayar = spam penagih WhatUp &amp; Mood anjlok.</div>
                <div class="kp-kasbon-opts">
                  <button class="kp-kasbon-btn" data-kb-amt="100000" data-kb-rate="0.25">Rp 100rb<span>+25%</span></button>
                  <button class="kp-kasbon-btn" data-kb-amt="200000" data-kb-rate="0.30">Rp 200rb<span>+30%</span></button>
                  <button class="kp-kasbon-btn" data-kb-amt="350000" data-kb-rate="0.35">Rp 350rb<span>+35%</span></button>
                </div>
              </div>`;
          })()}
          <div class="app-sec-label">Mutasi Terkini</div>
          <div class="kp-ledger app-anim">${txHtml || '<div style="padding:16px;text-align:center;font-size:10.5px;color:#64748b;">Belum ada transaksi</div>'}</div>`;
        document.getElementById('kp-go-pln').addEventListener('click', () => { phoneState.martCat = 'listrik'; openPhoneApp('kosmart'); });
        document.getElementById('kp-go-mart').addEventListener('click', () => { phoneState.martCat = 'all'; openPhoneApp('kosmart'); });
        document.getElementById('kp-go-stat').addEventListener('click', () => openPhoneApp('kondisi'));
        const kbRepayBtn = document.getElementById('kp-kasbon-repay');
        if (kbRepayBtn) kbRepayBtn.addEventListener('click', G.repayKasbonLoan);
        bodyEl.querySelectorAll('[data-kb-amt]').forEach(btn => {
          btn.addEventListener('click', () => G.takeKasbonLoan(Number(btn.dataset.kbAmt), Number(btn.dataset.kbRate)));
        });
      }

      // 3. WHATUP — WhatsApp-Style Messaging with Filter Chips + Info Banner
      else if (appId === 'whatup') {
        const avaCols = ['#0f766e', '#4f46e5', '#b45309', '#be123c'];
        if (phoneState.activeChatId) {
          const chat = phoneState.chats.find(c => c.id === phoneState.activeChatId);
          titleEl.textContent = chat.name;
          const msgsHtml = chat.messages.map(m => `
            <div class="wu-bub ${m.from === 'me' ? 'me' : ''}">
              ${m.text}
              <div class="wu-bub-meta">${m.from === 'me' ? 'Terkirim · ✓✓' : 'Baru saja'}</div>
            </div>`).join('');
          const borrowDock = (chat.id === 'bima' && G.sim.pendingBorrowRequest)
            ? `<div class="wu-action-row app-anim"><button class="wu-action-btn" id="wu-bima-yes">Pinjemin Rp 100rb</button><button class="wu-action-btn reject" id="wu-bima-no">Tolak Halus</button></div>`
            : '';
          const repHtml = borrowDock || (chat.replies.length > 0
            ? `<div class="wu-dock app-anim">${chat.replies.map((r, idx) => `<button class="wu-reply-chip" data-reply-idx="${idx}">${r}</button>`).join('')}</div>`
            : `<div style="text-align:center;font-size:10px;color:#64748b;padding:6px 0;">Percakapan selesai untuk saat ini</div>`);
          bodyEl.innerHTML = `<div class="wu-room"><div class="wu-msgs app-anim">${msgsHtml}</div>${repHtml}</div>`;
          const bYes = document.getElementById('wu-bima-yes');
          const bNo = document.getElementById('wu-bima-no');
          if (bYes) bYes.addEventListener('click', () => G.handleBorrowFriendChoice(true));
          if (bNo) bNo.addEventListener('click', () => G.handleBorrowFriendChoice(false));
          bodyEl.querySelectorAll('[data-reply-idx]').forEach(btn => {
            btn.addEventListener('click', () => {
              const txt = chat.replies[Number(btn.dataset.replyIdx)];
              chat.messages.push({ from: 'me', text: txt });
              chat.replies = [];
              G.sim.mood = Math.min(100, G.sim.mood + 3);
              G.playTone(680, 0.06, 'sine', 0.04);
              G.updateSimHUD();
              renderPhoneApp('whatup');
            });
          });
        } else {
          titleEl.textContent = 'WhatUp';
          const cTab = phoneState.chatTab || 'all';
          const unreadCnt = phoneState.chats.filter(c => c.unread).length;
          const shownChats = cTab === 'unread' ? phoneState.chats.filter(c => c.unread) : phoneState.chats;
          const wuBannerBg = cTab === 'unread'
            ? 'linear-gradient(135deg, #059669 0%, #047857 100%)'
            : 'linear-gradient(135deg, #0f766e 0%, #115e59 100%)';
          bodyEl.innerHTML = `
            <div class="wu-chips app-anim">
              <button class="wu-chip ${cTab === 'all' ? 'active' : ''}" data-wu-tab="all">Semua (${phoneState.chats.length})</button>
              <button class="wu-chip ${cTab === 'unread' ? 'active' : ''}" data-wu-tab="unread">Belum Dibaca (${unreadCnt})</button>
            </div>
            <div class="chip-banner app-anim" style="background:${wuBannerBg};padding:10px 12px;">
              <div class="chip-banner-info">
                <span class="chip-banner-kicker">${cTab === 'unread' ? 'Pesan Penting' : 'Info Penghuni'}</span>
                <h4 style="font-size:12px;">${cTab === 'unread' ? (unreadCnt > 0 ? unreadCnt + ' Pesan Menunggu Balasan' : 'Semua Pesan Terbaca') : 'Grup Kosan Kamar 04'}</h4>
                <p>Balas pesan untuk menaikkan +3% Mood harian</p>
              </div>
            </div>
            <div class="wu-list app-anim">` + (shownChats.length ? shownChats.map((c, ci) => {
            const initials = (c.id === 'bima' ? 'BM' : c.id === 'raka' ? 'RK' : c.name.replace(/\(.*?\)/g, '').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase());
            return `
              <div class="wu-row${c.unread ? ' is-unread' : ''}" data-chat-id="${c.id}">
                <div class="wu-ava" style="background:${avaCols[ci % avaCols.length]};">
                  ${initials}
                  ${c.unread ? '<span class="wu-dot"></span>' : ''}
                </div>
                <div class="wu-body">
                  <div class="wu-top"><strong>${c.name}</strong><span>${c.unread ? 'Baru' : 'Dibaca'}</span></div>
                  <div class="wu-prev"><p>${c.messages[c.messages.length - 1].text}</p>${c.unread ? '<span class="wu-unread">1</span>' : ''}</div>
                </div>
              </div>`;
          }).join('') : '<div style="text-align:center;padding:24px;font-size:10.5px;color:#64748b;">Tidak ada pesan belum dibaca</div>') + `</div>`;
          bodyEl.querySelectorAll('[data-wu-tab]').forEach(b => b.addEventListener('click', () => {
            phoneState.chatTab = b.dataset.wuTab;
            renderPhoneApp('whatup');
          }));
          bodyEl.querySelectorAll('[data-chat-id]').forEach(el => {
            el.addEventListener('click', () => {
              const chat = phoneState.chats.find(c => c.id === el.dataset.chatId);
              if (chat) {
                chat.unread = false;
                phoneState.activeChatId = chat.id;
                syncPhoneHUD();
                renderPhoneApp('whatup');
              }
            });
          });
        }
      }

      // 4. SNAPKOS — Pro Leica Viewfinder Camera
      else if (appId === 'snapkos') {
        titleEl.textContent = 'SnapKos';
        const lastPhoto = phoneState.photos[0];
        const fMap = {
          natural: 'none',
          warm: 'sepia(0.22) saturate(1.18) contrast(1.04)',
          mono: 'grayscale(1) contrast(1.18)'
        };
        const curF = phoneState.camFilter || 'natural';
        bodyEl.innerHTML = `
          <div class="sk-wrap app-anim">
            <div class="sk-vf">
              ${lastPhoto
                ? `<img src="${lastPhoto.url}" style="filter:${fMap[curF]};" alt="Snap"/>`
                : `<span style="font-size:10.5px;color:#64748b;text-align:center;padding:20px;line-height:1.5;">Arahkan kamera 3D lalu tekan tombol shutter untuk memotret kamar</span>`}
              <div class="sk-grid"></div>
              <div class="sk-hud-top">
                <span class="sk-pill">24mm · f/1.8</span>
                <span class="sk-pill">${phoneState.photos.length}/8</span>
              </div>
              <div id="gta-cam-flash" class="gta-cam-flash"></div>
            </div>
            <div class="sk-modes">
              <button class="sk-mode-btn ${curF === 'natural' ? 'active' : ''}" data-cam-f="natural">NATURAL</button>
              <button class="sk-mode-btn ${curF === 'warm' ? 'active' : ''}" data-cam-f="warm">WARM</button>
              <button class="sk-mode-btn ${curF === 'mono' ? 'active' : ''}" data-cam-f="mono">MONO</button>
            </div>
            <div class="sk-deck">
              <button id="sk-open-gal" class="sk-thumb" title="Buka Galeri">
                ${lastPhoto ? `<img src="${lastPhoto.url}" alt="Last"/>` : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>'}
              </button>
              <button id="btn-gta-shutter" class="sk-shutter" title="Ambil Foto 3D"><span></span></button>
              <div style="width:38px;text-align:center;font-size:10px;font-weight:700;color:#94a3b8;">1x</div>
            </div>
          </div>`;
        bodyEl.querySelectorAll('[data-cam-f]').forEach(b => b.addEventListener('click', () => {
          phoneState.camFilter = b.dataset.camF;
          G.playTone(640, 0.03, 'sine', 0.02);
          renderPhoneApp('snapkos');
        }));
        document.getElementById('sk-open-gal').addEventListener('click', () => openPhoneApp('galeri'));
        document.getElementById('btn-gta-shutter').addEventListener('click', () => {
          G.renderer.render(G.scene, G.camera);
          const dataUrl = G.renderer.domElement.toDataURL('image/jpeg', 0.82);
          const hh = String(Math.floor(G.sim.minutes / 60) % 24).padStart(2, '0');
          const mm = String(Math.floor(G.sim.minutes % 60)).padStart(2, '0');
          phoneState.photos.unshift({ url: dataUrl, label: `Hari ${G.sim.day} · ${hh}:${mm}`, filter: fMap[curF] });
          if (phoneState.photos.length > 8) phoneState.photos.pop();
          const fl = document.getElementById('gta-cam-flash');
          if (fl) { fl.classList.add('flash'); setTimeout(() => fl.classList.remove('flash'), 60); }
          G.playTone(960, 0.05, 'triangle', 0.05);
          G.showToast('Cekrek! Foto kamar tersimpan di Galeri HP');
          setTimeout(() => renderPhoneApp('snapkos'), 140);
        });
      }

      // 5. GALERI — Featured Memory Hero Banner + 2-Col Square Grid + Lightbox
      else if (appId === 'galeri') {
        titleEl.textContent = phoneState.activePhotoIdx !== null ? 'Detail Foto' : `Galeri (${phoneState.photos.length})`;
        if (phoneState.photos.length === 0) {
          bodyEl.innerHTML = `
            <div class="chip-banner app-anim" style="background:linear-gradient(135deg,#334155,#2c2c2e);margin-top:8px;">
              <div class="chip-banner-info">
                <span class="chip-banner-kicker">Album Kamar 04</span>
                <h4>Belum Ada Momen</h4>
                <p>Potret dekorasi kamarmu pakai SnapKos</p>
              </div>
              <button id="gl-go-cam" class="chip-banner-cta">Potret</button>
            </div>`;
          document.getElementById('gl-go-cam').addEventListener('click', () => openPhoneApp('snapkos'));
        } else if (phoneState.activePhotoIdx !== null && phoneState.photos[phoneState.activePhotoIdx]) {
          const p = phoneState.photos[phoneState.activePhotoIdx];
          bodyEl.innerHTML = `
            <div class="gl-lightbox app-anim">
              <img src="${p.url}" style="filter:${p.filter || 'none'};" alt="Foto"/>
              <div class="gl-lb-bar">
                <span>${p.label}</span>
                <button id="gl-del-active" class="gl-del-btn">Hapus</button>
              </div>
            </div>`;
          document.getElementById('gl-del-active').addEventListener('click', () => {
            phoneState.photos.splice(phoneState.activePhotoIdx, 1);
            phoneState.activePhotoIdx = null;
            renderPhoneApp('galeri');
          });
        } else {
          const feat = phoneState.photos[0];
          bodyEl.innerHTML = `
            <div class="gl-hero app-anim" data-open-photo="0">
              <img src="${feat.url}" style="filter:${feat.filter || 'none'};" alt="Featured"/>
              <div class="gl-hero-cap"><span>Momen Terbaru</span><strong>${feat.label}</strong></div>
            </div>
            <div class="app-sec-label">Semua Foto</div>
            <div class="gl-grid app-anim">` + phoneState.photos.map((p, idx) => `
              <div class="gl-tile" data-open-photo="${idx}">
                <img src="${p.url}" style="filter:${p.filter || 'none'};" alt="Snap"/>
                <div class="gl-tile-cap">${p.label}</div>
              </div>`).join('') + `</div>`;
          bodyEl.querySelectorAll('[data-open-photo]').forEach(tile => {
            tile.addEventListener('click', () => {
              phoneState.activePhotoIdx = Number(tile.dataset.openPhoto);
              renderPhoneApp('galeri');
            });
          });
        }
      }

      // 6. KONDISI — v18.6.4 inZOI Light-OS Wellness (3 Side-by-Side Mini-Gauges)
      else if (appId === 'kondisi') {
        titleEl.textContent = 'Kondisi';
        const h = Math.round(G.sim.hunger), e = Math.round(G.sim.energy), m = Math.round(G.sim.mood), f = Math.round(G.sim.fridgeFreshness);
        const avg = Math.round((h + e + m) / 3);
        const fitLabel = avg >= 70 ? 'FIT' : (avg >= 40 ? 'LELAH' : 'KRITIS');
        const fitCls = avg >= 70 ? '' : (avg >= 40 ? ' warn' : ' bad');
        const tipTxt = avg >= 70
          ? 'Tubuh fit — jaga pola makan &amp; stok kamar'
          : (avg >= 40 ? 'Mulai capek — sempatkan makan atau istirahat' : 'Kondisi drop — segera makan, tidur &amp; cek mood');
        const dr = 22;
        const dc = (2 * Math.PI * dr).toFixed(1);
        const off = (v) => (2 * Math.PI * dr * (1 - Math.max(0, Math.min(100, v)) / 100)).toFixed(1);
        bodyEl.innerHTML = `
          <div class="kd-hero-v2 app-anim">
            <div class="kd-hero-head">
              <div>
                <div class="kd-hero-sub">Skor Kebugaran</div>
                <div class="kd-hero-score">${avg}%</div>
              </div>
              <span class="kd-fit-pill${fitCls}">${fitLabel}</span>
            </div>
            <div class="kd-gauges-row">
              <div class="kd-gauge-item">
                <div class="kd-donut">
                  <svg class="kd-donut-svg" viewBox="0 0 56 56">
                    <circle cx="28" cy="28" r="${dr}" fill="none" stroke="#FFEDD5" stroke-width="5.2"/>
                    <circle cx="28" cy="28" r="${dr}" fill="none" stroke="#FB923C" stroke-width="5.2" stroke-linecap="round" stroke-dasharray="${dc}" stroke-dashoffset="${off(h)}"/>
                  </svg>
                  <span class="kd-donut-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#EA580C" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18"/><path d="M17 3c1.9 0 3 1.8 3 4.2 0 1.9-.9 3.4-2.2 3.8V21h-1.6V11c-1.3-.4-2.2-1.9-2.2-3.8C14 4.8 15.1 3 17 3z" fill="#FB923C" stroke="none"/></svg></span>
                </div>
                <div class="kd-gauge-pct">${h}%</div>
                <div class="kd-gauge-lbl">Lapar</div>
              </div>
              <div class="kd-gauge-item">
                <div class="kd-donut">
                  <svg class="kd-donut-svg" viewBox="0 0 56 56">
                    <circle cx="28" cy="28" r="${dr}" fill="none" stroke="#E0F2FE" stroke-width="5.2"/>
                    <circle cx="28" cy="28" r="${dr}" fill="none" stroke="#38BDF8" stroke-width="5.2" stroke-linecap="round" stroke-dasharray="${dc}" stroke-dashoffset="${off(e)}"/>
                  </svg>
                  <span class="kd-donut-ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="#0284C7"><path d="M13.2 2L4.8 13.1h6.1L9.8 22l9.4-11.4h-6.1L13.2 2z"/></svg></span>
                </div>
                <div class="kd-gauge-pct">${e}%</div>
                <div class="kd-gauge-lbl">Energi</div>
              </div>
              <div class="kd-gauge-item">
                <div class="kd-donut">
                  <svg class="kd-donut-svg" viewBox="0 0 56 56">
                    <circle cx="28" cy="28" r="${dr}" fill="none" stroke="#EDE9FE" stroke-width="5.2"/>
                    <circle cx="28" cy="28" r="${dr}" fill="none" stroke="#A78BFA" stroke-width="5.2" stroke-linecap="round" stroke-dasharray="${dc}" stroke-dashoffset="${off(m)}"/>
                  </svg>
                  <span class="kd-donut-ico"><svg width="19" height="19" viewBox="0 0 24 24" fill="#8B5CF6"><circle cx="12" cy="12" r="9.5"/><circle cx="9" cy="10" r="1.4" fill="#FFFFFF"/><circle cx="15" cy="10" r="1.4" fill="#FFFFFF"/><path d="M8.5 14.3c1 1.6 2.2 2.3 3.5 2.3s2.5-.7 3.5-2.3" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"/></svg></span>
                </div>
                <div class="kd-gauge-pct">${m}%</div>
                <div class="kd-gauge-lbl">Mood</div>
              </div>
            </div>
          </div>
          <div class="kd-bento app-anim">
            <div class="kd-mini">
              <div class="kd-mini-top">
                <span class="kd-util-ico mint"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2.5" x2="12" y2="21.5"/><line x1="3.8" y1="7.2" x2="20.2" y2="16.8"/><line x1="20.2" y1="7.2" x2="3.8" y2="16.8"/><path d="M9.5 4.8L12 7.2l2.5-2.4M9.5 19.2L12 16.8l2.5 2.4"/></svg></span>
                <span class="kd-util-pill mint">Segar</span>
              </div>
              <div class="kd-mini-num">${f}%</div>
              <div class="kd-bar"><i style="width:${f}%;background:#10B981;"></i></div>
              <div class="kd-mini-lbl">Kulkas</div>
            </div>
            <div class="kd-mini">
              <div class="kd-mini-top">
                <span class="kd-util-ico sky"><svg width="15" height="15" viewBox="0 0 24 24" fill="#0284C7"><path d="M13.2 2L4.8 13.1h6.1L9.8 22l9.4-11.4h-6.1L13.2 2z"/></svg></span>
                <span class="kd-util-pill sky">kWh</span>
              </div>
              <div class="kd-mini-num">${G.sim.kwh.toFixed(1)}</div>
              <div class="kd-bar"><i style="width:${Math.min(100, G.sim.kwh * 5)}%;background:#0EA5E9;"></i></div>
              <div class="kd-mini-lbl">Token PLN</div>
            </div>
          </div>
          <div class="app-sec-label">Stok Dapur &amp; Kulkas</div>
          <div class="kd-pantry-v2 app-anim">
            <div class="kd-pcard">
              <span class="kd-pico" style="background:#FFEDD5;"><svg width="16" height="16" viewBox="0 0 24 24" fill="#EA580C"><path d="M3 12h18a9 9 0 0 1-18 0z"/><path d="M7 9c0-2 1.2-3 1.2-4.5M12 8.5c0-2 1.2-3 1.2-4.5M17 9c0-2 1.2-3 1.2-4.5" fill="none" stroke="#EA580C" stroke-width="1.8" stroke-linecap="round"/></svg></span>
              <span class="kd-pname">Mi</span>
              <span class="kd-pcnt">${G.sim.mie}</span>
            </div>
            <div class="kd-pcard">
              <span class="kd-pico" style="background:#FEF3C7;"><svg width="16" height="16" viewBox="0 0 24 24" fill="#D97706"><path d="M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9z"/><path d="M16 10h2a2.5 2.5 0 0 1 0 5h-2" fill="none" stroke="#D97706" stroke-width="2"/><path d="M8 6.2c0-1.1.8-1.6.8-2.6M12 6.2c0-1.1.8-1.6.8-2.6" fill="none" stroke="#D97706" stroke-width="1.7" stroke-linecap="round"/></svg></span>
              <span class="kd-pname">Kopi</span>
              <span class="kd-pcnt">${G.sim.kopi}</span>
            </div>
            <div class="kd-pcard">
              <span class="kd-pico" style="background:#E0F2FE;"><svg width="16" height="16" viewBox="0 0 24 24" fill="#0284C7"><path d="M8 4h8l2 4v12a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V8l2-4z"/><rect x="7.5" y="10" width="9" height="4" fill="#FFFFFF" opacity="0.75"/></svg></span>
              <span class="kd-pname">Susu</span>
              <span class="kd-pcnt">${G.sim.susu}</span>
            </div>
            <div class="kd-pcard">
              <span class="kd-pico" style="background:#FEF9C3;"><svg width="16" height="16" viewBox="0 0 24 24" fill="#EAB308"><ellipse cx="12" cy="13" rx="6.2" ry="7.8"/><ellipse cx="10.2" cy="10.5" rx="1.6" ry="2.4" fill="#FFFFFF" opacity="0.55"/></svg></span>
              <span class="kd-pname">Telur</span>
              <span class="kd-pcnt">${G.sim.telur}</span>
            </div>
            <div class="kd-pcard span2">
              <span class="kd-pico" style="background:#FFE4E6;"><svg width="16" height="16" viewBox="0 0 24 24" fill="#E11D48"><path d="M5 13h14l-1.6 7H6.6L5 13z"/><path d="M4.5 13a4 4 0 0 1 4-3.8c.5-2 2-3.2 3.5-3.2s3 1.2 3.5 3.2A4 4 0 0 1 19.5 13z" fill="#FB7185"/><circle cx="12" cy="5.2" r="1.8" fill="#E11D48"/></svg></span>
              <span class="kd-pname">Snack</span>
              <span class="kd-pcnt">${G.sim.snack}</span>
            </div>
          </div>
          <div class="kd-tip-strip app-anim">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="#EC4899" style="flex-shrink:0;"><path d="M12 2l2.1 6.4L20.5 10.5l-6.4 2.1L12 19l-2.1-6.4L3.5 10.5l6.4-2.1L12 2z"/></svg>
            <span>${tipTxt}</span>
          </div>`;
      }

      // 7. SMARTKOS — Dynamic Ambient Apple HomeKit with Atmosphere Banner + 2x2 Illuminated Tiles
      else if (appId === 'smartkos') {
        titleEl.textContent = 'SmartKos';
        const ctrls = [
          { id: 'lamps',   name: 'Lampu',    desc: G.state.lampsOn ? 'Menyala' : 'Mati', on: G.state.lampsOn, accent: 'amber',
            ico: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>' },
          { id: 'ac',      name: 'AC Kamar', desc: G.sim.acOn ? '22°C · 2x kWh' : 'Mati', on: G.sim.acOn, accent: 'sky',
            ico: '<path d="M2 12h20M12 2v20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/>' },
          { id: 'curtain', name: 'Gorden',   desc: G.state.curtainClosed ? 'Tertutup' : 'Terbuka', on: G.state.curtainClosed, accent: 'emerald',
            ico: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18"/>' },
          { id: 'kdoor',   name: 'Pintu Dapur', desc: G.state.kitchenDoorOpen ? 'Terbuka' : 'Tertutup', on: G.state.kitchenDoorOpen, accent: 'emerald',
            ico: '<path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/><circle cx="15" cy="12" r="1"/>' },
          { id: 'stove',   name: 'Kompor Induksi', desc: G.state.stoveOn ? 'Aktif Memanas' : 'Siaga', on: G.state.stoveOn, accent: 'rose', span2: true,
            ico: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>' }
        ];
        const activeCount = ctrls.filter(c => c.on).length;
        const heroBg = G.state.lampsOn
          ? 'linear-gradient(135deg, #d97706 0%, #92400e 100%)'
          : 'linear-gradient(135deg, #1e3a8a 0%, #1c1c1e 100%)';
        bodyEl.innerHTML = `
          <div class="chip-banner app-anim" style="background:${heroBg};">
            <div class="chip-banner-info">
              <span class="chip-banner-kicker">${G.sim.kwh.toFixed(1)} kWh · ${activeCount} Aktif</span>
              <h4>${G.state.lampsOn ? 'Mode Hangat Aktif' : 'Mode Hemat Malam'}</h4>
              <p>Ketuk tile untuk kontrol instan perangkat kamar</p>
            </div>
            <button class="chip-banner-cta" id="sh-mode-toggle">${G.state.lampsOn ? 'Hemat' : 'Santai'}</button>
          </div>
          <div class="sh-grid app-anim">
            ${ctrls.map(c => `
              <button class="sh-tile ${c.on ? 'on' : ''} ${c.span2 ? 'span2' : ''}" data-iot="${c.id}" data-accent="${c.accent}">
                <div class="sh-tile-ico has-nota-art">${(window.NOTA_CUSTOM_ICONS && window.NOTA_CUSTOM_ICONS["sk_" + c.id]) ? `<img class="nota-ico-smartkos" src="${window.NOTA_CUSTOM_ICONS["sk_" + c.id]}" alt="${c.name}" />` : `<svg viewBox="0 0 24 24">${c.ico}</svg>`}</div>
                <div><h4>${c.name}</h4><p>${c.desc}</p></div>
              </button>`).join('')}
          </div>`;
        document.getElementById('sh-mode-toggle').addEventListener('click', () => {
          if (G.state.lampsOn) {
            G.toggleLamps();
            G.sim.acOn = false;
            if (G.state.stoveOn) G.toggleStove();
          } else {
            G.toggleLamps();
            if (G.sim.kwh > 0) G.sim.acOn = true;
          }
          G.playTone(580, 0.06, 'sine', 0.04);
          G.updateSimHUD();
          renderPhoneApp('smartkos');
        });
        bodyEl.querySelectorAll('[data-iot]').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.iot;
            if (id === 'lamps') G.toggleLamps();
            else if (id === 'ac') {
              if (G.sim.kwh <= 0) { G.showToast('Listrik mati, AC tidak bisa nyala'); return; }
              G.sim.acOn = !G.sim.acOn;
              G.playTone(G.sim.acOn ? 680 : 420, 0.08, 'sine', 0.05);
              G.updateSimHUD();
            } else if (id === 'curtain') {
              G.state.curtainClosed = !G.state.curtainClosed;
              G.playTone(400, 0.06, 'sine', 0.04);
            } else if (id === 'kdoor') G.toggleKitchenDoor();
            else if (id === 'stove') G.toggleStove();
            renderPhoneApp('smartkos');
          });
        });
      }

      // 8. KOSFEED — Pure White Editorial Stream + Penghuni Kos Story Rings
      else if (appId === 'kosfeed') {
        titleEl.textContent = 'KosFeed';
        const fCols = ['#0284c7', '#7c3aed', '#059669', '#d97706'];
        const stories = [
          { tag: 'AK', name: 'Kamu', bg: '#1c1c1e' },
          { tag: 'BK', name: 'Ibu Kos', bg: '#059669' },
          { tag: 'RD', name: 'Raka 02', bg: '#0284c7' },
          { tag: 'NV', name: 'Nadia 05', bg: '#7c3aed' },
          { tag: 'DM', name: 'Dimas 07', bg: '#d97706' }
        ];
        bodyEl.innerHTML = `
          <div class="kf-stories app-anim">
            ${stories.map(s => `
              <div class="kf-story">
                <div class="kf-story-ring"><div class="kf-story-in" style="background:${s.bg};">${s.tag}</div></div>
                <span>${s.name}</span>
              </div>`).join('')}
          </div>
          <div class="kf-stream app-anim">` + phoneState.feed.map((post, pi) => {
          const init = post.user.replace('@', '').slice(0, 2).toUpperCase();
          return `
            <div class="kf-post">
              <div class="kf-ava" style="background:${fCols[pi % fCols.length]};">${init}</div>
              <div class="kf-content">
                <div class="kf-head"><strong>${post.user}</strong><span>${post.time}</span></div>
                <div class="kf-text">${post.text}</div>
                <div class="kf-actions">
                  <button class="kf-act-btn ${post.liked ? 'liked' : ''}" data-like-post="${post.id}">
                    <svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>
                    ${post.likes}
                  </button>
                </div>
              </div>
            </div>`;
        }).join('') + `</div>`;
        bodyEl.querySelectorAll('[data-like-post]').forEach(btn => {
          btn.addEventListener('click', () => {
            const p = phoneState.feed.find(x => x.id === Number(btn.dataset.likePost));
            if (p) {
              p.liked = !p.liked;
              p.likes += p.liked ? 1 : -1;
              G.playTone(p.liked ? 720 : 440, 0.05, 'sine', 0.035);
              renderPhoneApp('kosfeed');
            }
          });
        });
      }

      // 9. SETELAN — Crisp Light iOS Settings with Live Wallpaper Banner
      else if (appId === 'setelan') {
        titleEl.textContent = 'Setelan';
        const wps = [
          { id: 'vice',     name: 'Vice',   bg: 'linear-gradient(135deg,#f43f5e,#38bdf8)' },
          { id: 'titanium', name: 'Slate',  bg: 'linear-gradient(135deg,#1c1c1e,#334155)' },
          { id: 'espresso', name: 'Roast',  bg: 'linear-gradient(135deg,#78350f,#1c1917)' },
          { id: 'matcha',   name: 'Matcha', bg: 'linear-gradient(135deg,#059669,#1c1c1e)' }
        ];
        const curWp = wps.find(w => w.id === phoneState.wallpaper) || wps[0];
        bodyEl.innerHTML = `
          <div class="chip-banner app-anim" style="background:${curWp.bg};">
            <div class="chip-banner-info">
              <span class="chip-banner-kicker">KOS OS 6.2 Pro</span>
              <h4>Bang Udin · Kamar 04</h4>
              <p>Tema Aktif: ${curWp.name} · Hari ${G.sim.day}</p>
            </div>
          </div>
          <div class="app-sec-label">Wallpaper Layar Utama</div>
          <div class="st-group app-anim">
            <div class="st-wp-grid">
              ${wps.map(w => `<button class="st-wp-card ${phoneState.wallpaper === w.id ? 'active' : ''}" data-set-wp="${w.id}" style="background:${w.bg};"><span>${w.name}</span></button>`).join('')}
            </div>
          </div>
          <div class="app-sec-label">Audio & Grafis</div>
          <div class="st-group app-anim">
            <div class="st-row">
              <div class="st-row-l">
                <div class="st-ico" style="background:#0284c7;"><svg viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg></div>
                <div>
                  <div style="font-size:11.5px;font-weight:700;color:#1c1c1e;">Suara SFX</div>
                  <div style="font-size:9.5px;color:#64748b;">${G.sim.soundOn ? 'Aktif' : 'Senyap'}</div>
                </div>
              </div>
              <button id="phone-sfx-toggle" class="gta-toggle-switch ${G.sim.soundOn ? 'on' : ''}"></button>
            </div>
            <div class="st-row">
              <div class="st-row-l">
                <div class="st-ico" style="background:#059669;"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/></svg></div>
                <div style="font-size:11.5px;font-weight:700;color:#1c1c1e;">Pembaruan OS</div>
              </div>
              <span style="font-size:10px;color:#64748b;font-weight:600;">Terbaru</span>
            </div>
          </div>`;
        bodyEl.querySelectorAll('[data-set-wp]').forEach(btn => {
          btn.addEventListener('click', () => {
            phoneState.wallpaper = btn.dataset.setWp;
            document.getElementById('gta-phone-screen').setAttribute('data-wp', phoneState.wallpaper);
            G.playTone(580, 0.05, 'sine', 0.04);
            renderPhoneApp('setelan');
          });
        });
        document.getElementById('phone-sfx-toggle').addEventListener('click', () => {
          G.sim.soundOn = !G.sim.soundOn;
          document.getElementById('btn-sound-toggle').classList.toggle('active', G.sim.soundOn);
          if (!G.sim.soundOn && typeof G.stopBeatDragEngineAudio === 'function') G.stopBeatDragEngineAudio();
          renderPhoneApp('setelan');
        });
      }
    }

    document.querySelectorAll('[data-phone-app]').forEach(btn => {
      btn.addEventListener('click', () => openPhoneApp(btn.dataset.phoneApp));
    });
    document.getElementById('phone-btn-back').addEventListener('click', () => {
      if (phoneState.activeApp === 'whatup' && phoneState.activeChatId) {
        phoneState.activeChatId = null;
        renderPhoneApp('whatup');
      } else if (phoneState.activeApp === 'galeri' && phoneState.activePhotoIdx !== null) {
        phoneState.activePhotoIdx = null;
        renderPhoneApp('galeri');
      } else {
        showPhoneHome();
      }
    });
    document.getElementById('phone-home-bar-btn').addEventListener('click', () => {
      if (phoneState.activeApp) showPhoneHome();
      else closeGtaPhone();
    });

    // Hotbar Slots (1: Mi Cup, 2: Kopi, 3: HP Kos) — Wajib di Dapur dengan Cutscene Meja Makan!
    function useMie() {
      if (G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active) return;
      if (!G.isCharacterInKitchen()) {
        G.showToast('Masuk ke dapur dulu untuk masak & makan Mi!');
        G.playTone(230, 0.09, 'triangle', 0.05);
        return;
      }
      if (G.sim.mie <= 0) { G.showToast('Stok Mi Cup habis! Beli di Toko PC/HP'); return; }
      if (!G.state.stoveOn) {
        G.showToast('Nyalakan kompor induksi dulu sebelum masak Mi! (Tekan E / klik kompor)');
        G.playTone(230, 0.09, 'triangle', 0.05);
        return;
      }
      G.sim.mieToday = (G.sim.mieToday || 0) + 1;
      if ((G.sim.mieToday >= 3 || G.sim.mieStreakDays >= 3) && !G.sim.mieWarnedToday) {
        G.sim.mieWarnedToday = true;
        G.sim.mood = Math.max(0, G.sim.mood - 6);
        G.sim.energy = Math.max(0, G.sim.energy - 5);
        G.showToast('Lambung Anak Kos protes! Kebanyakan makan mi instan nih (Mood -6%, Energi -5%). Besok coba Nasi Padang ya!');
      }
      G.startKitchenCutscene('mie', true);
    }
    function useKopi() {
      if (G.pcCutscene.active || G.sleepCutscene.active || G.kitchenCutscene.active) return;
      if (!G.isCharacterInKitchen()) {
        G.showToast('Masuk ke dapur dulu untuk seduh & minum Kopi!');
        G.playTone(230, 0.09, 'triangle', 0.05);
        return;
      }
      if (G.sim.kopi <= 0) { G.showToast('Stok Kopi habis! Beli di Toko PC/HP'); return; }
      if (G.sim.kwh <= 0) { G.showToast('Listrik mati! Beli token dulu untuk mesin espresso'); return; }
      G.startKitchenCutscene('coffee', true);
    }
    document.getElementById('slot-mie').addEventListener('click', useMie);
    document.getElementById('slot-kopi').addEventListener('click', useKopi);
    document.getElementById('slot-hp').addEventListener('click', () => phoneState.open ? closeGtaPhone() : openGtaPhone());

    // Top-right mini toolbar controls
    document.getElementById('btn-ac-toggle').addEventListener('click', () => {
      if (G.sim.kwh <= 0) { G.showToast('Listrik mati, AC nggak bisa nyala'); return; }
      G.sim.acOn = !G.sim.acOn;
      G.playTone(G.sim.acOn ? 680 : 420, 0.08, 'sine', 0.05);
      G.updateSimHUD();
      G.showToast(G.sim.acOn ? 'AC dinyalakan (kamar adem, kWh 2x)' : 'AC dimatikan (hemat listrik)');
    });

    const camOrder = ['follow', 'overview', 'bed', 'desk', 'kitchen'];
    const camLabels = { follow: 'Cam: Ikuti', overview: 'Cam: Luas', bed: 'Cam: Kasur', desk: 'Cam: PC', wardrobe: 'Cam: Lemari', kitchen: 'Cam: Dapur' };
    let camIdx = 0;
    document.getElementById('btn-cam-cycle').addEventListener('click', () => {
      camIdx = (camIdx + 1) % camOrder.length;
      const c = camOrder[camIdx];
      G.setCameraPreset(c);
      document.getElementById('btn-cam-cycle').textContent = camLabels[c];
    });

    const _diffBtn = document.getElementById('btn-diff-select');
    if (_diffBtn) _diffBtn.addEventListener('click', G.openDifficultyModal);
    document.querySelectorAll('#diff-card-grid .diff-card').forEach(card => {
      card.addEventListener('click', () => G.applyDifficulty(card.dataset.diff, true));
    });
    const _diffCloseBtn = document.getElementById('btn-diff-close');
    if (_diffCloseBtn) _diffCloseBtn.addEventListener('click', G.closeDifficultyModal);

    document.getElementById('btn-sound-toggle').addEventListener('click', () => {
      G.sim.soundOn = !G.sim.soundOn;
      document.getElementById('btn-sound-toggle').classList.toggle('active', G.sim.soundOn);
      if (!G.sim.soundOn && typeof G.stopBeatDragEngineAudio === 'function') G.stopBeatDragEngineAudio();
      G.showToast(G.sim.soundOn ? 'Suara SFX aktif' : 'Suara SFX dimatikan');
    });

    // Keyboard shortcuts: E (Interact), 1/2/3 (Hotbar), Space (Work tap when modal open)
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (typeof G.wardrobeState !== 'undefined' && G.wardrobeState.open) {
        if (k === 'escape' || k === 'e') {
          e.preventDefault();
          e.stopPropagation();
          G.closeWardrobeModal();
        }
        return;
      }
      if (typeof G.plnState !== 'undefined' && G.plnState.open) {
        if (k === 'escape') { e.preventDefault(); G.closePlnModal(); return; }
        if (k === 'backspace') { e.preventDefault(); G.stopPlnAutoType(); G.pressPlnKey('BACK'); return; }
        if (k === 'enter') { e.preventDefault(); G.stopPlnAutoType(); G.pressPlnKey('ENTER'); return; }
        if (/^[0-9]$/.test(k)) { e.preventDefault(); G.stopPlnAutoType(); G.pressPlnKey(k); return; }
        return;
      }
      if (G.sim.paused && G.sim.activeJob && e.code === 'Space') {
        e.preventDefault();
        G.advanceWorkTap();
        return;
      }
      if ((k === 'escape' || k === 'e') && typeof G.fridgeInspect !== 'undefined' && G.fridgeInspect.active) {
        if (G.fridgeInspect.focusedItem) G.putBackFridgeItem();
        else G.closeFridgeModal();
        return;
      }
      if (k === 'escape' && typeof phoneState !== 'undefined' && phoneState.open) {
        if (phoneState.activeApp) showPhoneHome();
        else closeGtaPhone();
        return;
      }
      if (k === 'escape' && document.getElementById('modal-pc').classList.contains('open')) {
        const shell = document.getElementById('win11-shell');
        if (shell && shell.classList.contains('win-app-open')) G.closePcAppWindow();
        else G.closePcModal();
        return;
      }
      if (G.sim.paused) return;
      // v16.65: NEVER allow 3D interior/street keybinds (especially 'E' -> legacy Warung catalog!) while on 2D Street or any modal!
      const _anyOverlayOpen = (typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.open)
        || (typeof G.povShopState !== 'undefined' && G.povShopState.active)
        || (typeof G.streetWorld !== 'undefined' && G.streetWorld.shopOpen)
        || (typeof G.nyopetState !== 'undefined' && G.nyopetState.open)
        || (typeof G.brawlState !== 'undefined' && G.brawlState.open)
        || !!document.querySelector('#rs-melati-modal.open, #polsek-melati-modal.open, #showroom-modal.open, #social-modal.open, #buku-target-modal.open, #playable-event-modal.open');
      if (_anyOverlayOpen) return;
      if (k === 'e') G.triggerNearestInteraction();
      else if (k === 'f' && typeof G.tryQuickRefuelBeatDrag === 'function') G.tryQuickRefuelBeatDrag();
      else if (k === 'm' && !e.repeat) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (typeof phoneState !== 'undefined' && phoneState.open && typeof closeGtaPhone === 'function') closeGtaPhone();
        else if (typeof openGtaPhone === 'function') openGtaPhone('kosjek', null, true);
      }
      else if (k === '1') useMie();
      else if (k === '2') useKopi();
      else if (k === '3' && !e.repeat) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (typeof phoneState !== 'undefined' && phoneState.open && typeof closeGtaPhone === 'function') closeGtaPhone();
        else if (typeof openGtaPhone === 'function') openGtaPhone();
      }
    });
}
