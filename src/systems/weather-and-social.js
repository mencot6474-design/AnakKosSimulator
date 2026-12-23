// ============================================================================
// Module: src/systems/weather-and-social.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

export function initWeatherAndSocial(G) {
    (function initFase5WeatherAndSocial() {
        const WX_KEY = 'anak_kos_weather_v1';
        const SOC_KEY = 'anak_kos_social_v1';

        // ---------- PART A: CUACA DINAMIS ----------
        const wxState = {
          kind: 'cerah', // 'cerah' | 'gerimis' | 'hujan'
          changeTimer: 110, // seconds until next weather roll
          wetExposure: 0,
          coldWarned: false,
          lightningAlpha: 0,
          lightningTimer: 9
        };
        try {
          const rw = localStorage.getItem(WX_KEY);
          if (rw) {
            const p = JSON.parse(rw);
            if (p && ['cerah', 'gerimis', 'hujan'].includes(p.kind)) wxState.kind = p.kind;
          }
        } catch (_e) {}

        function saveWx() {
          try { localStorage.setItem(WX_KEY, JSON.stringify({ kind: wxState.kind })); } catch (_e) {}
        }

        const rainDrops = [];
        for (let i = 0; i < 110; i++) {
          rainDrops.push({
            x: Math.random(),
            y: Math.random(),
            len: 12 + Math.random() * 14,
            spd: 0.72 + Math.random() * 0.45
          });
        }

        function hasRainShelter() {
          const v = (window.ShowroomSystem && typeof window.ShowroomSystem.getActiveVehicle === 'function')
            ? window.ShowroomSystem.getActiveVehicle() : null;
          const inCar = !!(v && v.isCar && typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.mode === 'bike');
          const hasVit = !!(window.HealthSystem && window.HealthSystem.state && window.HealthSystem.state.vitaminDays > 0);
          return inCar || hasVit;
        }

        function syncWxHud() {
          const pill = document.getElementById('sm2d-weather-pill');
          const ic = document.getElementById('sm2d-wx-icon');
          const tx = document.getElementById('sm2d-wx-text');
          const sum = document.getElementById('soc-wx-summary');
          const info = wxState.kind === 'hujan'
            ? { icon: '⛈', short: 'Hujan +40%', desc: 'Hujan Deras · Surge KosJek/KosCar +40%! Mobil KosCar & Vitamin kebal masuk angin.' }
            : (wxState.kind === 'gerimis'
              ? { icon: '🌦', short: 'Gerimis +20%', desc: 'Gerimis Ringan · Surge KosJek/KosCar +20%. Hati-hati jalan licin!' }
              : { icon: '☀', short: 'Cerah', desc: 'Cuaca Cerah · Kondisi jalan normal & nyaman untuk aktivitas.' });
          if (ic) ic.textContent = info.icon;
          if (tx) tx.textContent = info.short;
          if (pill) {
            pill.classList.toggle('is-rain', wxState.kind === 'hujan');
            pill.classList.toggle('is-drizzle', wxState.kind === 'gerimis');
          }
          if (sum) sum.textContent = info.desc;
        }

        function rollWeather(silent) {
          const r = Math.random();
          const prev = wxState.kind;
          const tod = (typeof getStreetTimeOfDay === 'function') ? getStreetTimeOfDay() : 'siang';
          // Afternoon/evening has higher tropical rain chance
          const rainChance = (tod === 'sore' || tod === 'malam') ? 0.36 : 0.20;
          const drizzleChance = (tod === 'sore' || tod === 'malam') ? 0.62 : 0.44;
          if (r < rainChance) wxState.kind = 'hujan';
          else if (r < drizzleChance) wxState.kind = 'gerimis';
          else wxState.kind = 'cerah';

          wxState.changeTimer = 95 + Math.random() * 65;
          wxState.wetExposure = 0;
          wxState.coldWarned = false;
          saveWx();
          syncWxHud();
          if (!silent && prev !== wxState.kind) {
            if (wxState.kind === 'hujan') G.showToast('Hujan deras turun di Jalan Melati! Tarif KosJek/KosCar naik +40%!');
            else if (wxState.kind === 'gerimis') G.showToast('Gerimis mulai turun · Bonus tarif KosJek/KosCar +20%!');
            else G.showToast('Hujan reda, langit Jalan Melati kembali cerah.');
          }
        }

        function tickWeather(dt) {
          wxState.changeTimer -= dt;
          if (wxState.changeTimer <= 0) rollWeather(false);

          if (wxState.lightningAlpha > 0) {
            wxState.lightningAlpha = Math.max(0, wxState.lightningAlpha - dt * 2.8);
          }
          if (wxState.kind === 'hujan') {
            wxState.lightningTimer -= dt;
            if (wxState.lightningTimer <= 0) {
              wxState.lightningAlpha = 0.28 + Math.random() * 0.16;
              wxState.lightningTimer = 7 + Math.random() * 11;
            }
          }

          // Outdoor exposure when raining without car/vitamin
          if (wxState.kind === 'hujan' && typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.open && !G.streetWorld.shopOpen) {
            if (!hasRainShelter()) {
              wxState.wetExposure += dt;
              G.sim.energy = Math.max(5, (G.sim.energy || 0) - dt * 0.35);
              if (wxState.wetExposure >= 42 && !wxState.coldWarned) {
                wxState.coldWarned = true;
                G.sim.mood = Math.max(0, (G.sim.mood || 0) - 8);
                G.sim.energy = Math.max(5, (G.sim.energy || 0) - 10);
                G.showToast('Kehujanan & agak masuk angin! Berteduh di kos, pakai Mobil KosCar, atau beli Vitamin RS Melati.');
              }
            } else {
              wxState.wetExposure = Math.max(0, wxState.wetExposure - dt * 2);
            }
          }
        }

        function drawRainOverlay(ctx, W, H, t, isHeavy, showSplashes) {
          const count = isHeavy ? 105 : 48;
          ctx.save();
          // Subtle cool overcast tint
          ctx.fillStyle = isHeavy ? 'rgba(24, 38, 58, 0.16)' : 'rgba(32, 46, 64, 0.07)';
          ctx.fillRect(0, 0, W, H);

          if (isHeavy && wxState.lightningAlpha > 0.01) {
            ctx.fillStyle = `rgba(225, 240, 255, ${wxState.lightningAlpha.toFixed(3)})`;
            ctx.fillRect(0, 0, W, H);
          }

          ctx.strokeStyle = isHeavy ? 'rgba(215, 234, 255, 0.44)' : 'rgba(215, 232, 248, 0.28)';
          ctx.lineWidth = isHeavy ? 1.4 : 1.05;
          ctx.beginPath();
          const windX = isHeavy ? -11 : -5;
          for (let i = 0; i < count; i++) {
            const d = rainDrops[i];
            const py = ((d.y + t * d.spd * (isHeavy ? 1.35 : 0.92)) % 1.0) * H;
            const px = ((d.x + t * (isHeavy ? -0.18 : -0.07)) % 1.0 + 1.0) % 1.0 * W;
            ctx.moveTo(px, py);
            ctx.lineTo(px + windX, py + d.len * (isHeavy ? 1.25 : 0.85));
          }
          ctx.stroke();

          // Wet asphalt splash ripples
          if (showSplashes && isHeavy) {
            ctx.strokeStyle = 'rgba(220, 236, 255, 0.28)';
            ctx.lineWidth = 1;
            const roadTop = H * 0.78;
            for (let s = 0; s < 14; s++) {
              const phase = (t * 2.4 + s * 0.37) % 1.0;
              const sx = ((s * 173 + Math.floor(t * 2.4 + s * 0.37) * 97) % Math.max(1, Math.floor(W)));
              const sy = roadTop + ((s * 43) % Math.max(10, Math.floor(H * 0.20)));
              ctx.globalAlpha = (1 - phase) * 0.55;
              ctx.beginPath();
              ctx.ellipse(sx, sy, 3 + phase * 10, 1.2 + phase * 3.2, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
          ctx.restore();
        }

        // ---------- PART B: SISTEM KEDEKATAN NPC & EVENT HARIAN ----------
        const NPC_ROSTER = [
          {
            id: 'joko', name: 'Mas Joko', role: 'Gerobak Bakso', shopMatch: ['bakso'],
            perks: ['Kenalan', 'Diskon Bakso 10%', 'Diskon 15% + Mood +4', 'Diskon 20% + Porsi Ekstra']
          },
          {
            id: 'gorengan', name: 'Ibu Gorengan', role: 'Gerobak Gorengan', shopMatch: ['gorengan'],
            perks: ['Kenalan', 'Diskon Gorengan 10%', 'Diskon 15% + Mood +4', 'Diskon 20% + Hangat Ekstra']
          },
          {
            id: 'warung', name: 'Pak Warung', role: 'Warung Madura 24 Jam', shopMatch: ['warung', 'madura'],
            perks: ['Kenalan', 'Diskon Warung 10%', 'Diskon 15%', 'Diskon 20% + Cashback Rp1rb']
          },
          {
            id: 'sari', name: 'dr. Sari', role: 'Klinik & RS Melati', shopMatch: ['rs', 'klinik'],
            perks: ['Kenalan', 'Perhatian Khusus', 'Bonus Mood +6', 'Langganan VIP RS Melati']
          },
          {
            id: 'hendra', name: 'Aiptu Hendra', role: 'SPKT Polsek Melati', shopMatch: ['polsek'],
            perks: ['Kenalan', 'Warga Teladan', 'Relawan Jalanan', 'Sahabat Polsek Melati']
          },
          {
            id: 'dani', name: 'Mas Dani', role: 'Showroom Jaya', shopMatch: ['showroom'],
            perks: ['Kenalan', 'Relasi Showroom', 'Prioritas Servis', 'Tip Ekstra KosJek/KosCar +10%']
          }
        ];

        const DAILY_EVENTS = [
          {
            id: 'evt_mogok', title: 'Motor Warga Mogok di Depan Gang',
            desc: 'Seorang warga kesulitan mendorong motornya yang mogok ke Bengkel Jaya. Mau bantu dorong sebentar?',
            npcId: 'dani', rainOnly: false,
            yesLabel: 'Main Dorong Motor (Ritme)',
            onYes: () => {
              if (window.PlayableEventsBatch2) { window.PlayableEventsBatch2.startMogok(); return true; }
            }
          },
          {
            id: 'evt_gorengan', title: 'Promo Gorengan Sore Ibu Gorengan',
            desc: 'Ibu Gorengan lagi mau tutup lebih cepat dan nawarin paket gorengan campur super murah cuma Rp 8.000!',
            npcId: 'gorengan', rainOnly: false,
            yesLabel: 'Main Angkat Gorengan (16d)',
            onYes: () => {
              if (window.PlayableEventsBatch2) { window.PlayableEventsBatch2.startGorengan(); return true; }
            }
          },
          {
            id: 'evt_bakso', title: 'Antar Pesanan Dadakan Mas Joko',
            desc: 'Mas Joko kewalahan melayani pesanan 2 mangkuk bakso untuk pos satpam dekat sini. Bisa bantu antar cepat?',
            npcId: 'joko', rainOnly: false,
            yesLabel: 'Bantu Antar (-8 Energi → +Rp24rb)',
            onYes: () => {
              G.sim.energy = Math.max(5, (G.sim.energy || 0) - 8);
              G.sim.money += 24000;
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 10);
              addAffinity('joko', 2);
              G.showToast('Pesanan beres! Mas Joko kasih +Rp 24.000 & Akrab +2!');
            }
          },
          {
            id: 'evt_warung', title: 'Bantu Rapikan Rak Warung Madura',
            desc: 'Pak Warung lagi sendirian terima kiriman dus mi instan. Mau bantu susun rak 15 menit?',
            npcId: 'warung', rainOnly: false,
            yesLabel: 'Bantu Susun (-12 Energi → +Rp20rb & +1 Mi)',
            onYes: () => {
              G.sim.energy = Math.max(5, (G.sim.energy || 0) - 12);
              G.sim.money += 20000;
              G.sim.mie = (G.sim.mie || 0) + 1;
              addAffinity('warung', 2);
              G.showToast('Pak Warung senang! Dapat +Rp 20.000, +1 Mi Instan & Akrab +2!');
            }
          },
          {
            id: 'evt_hujan_halte', title: 'Penumpang Terjebak Hujan di Halte',
            desc: 'Ada karyawan kehujanan di halte depan Jalan Raya Melati butuh tumpangan cepat pulang!',
            npcId: 'sari', rainOnly: true,
            yesLabel: 'Jemput Sekarang (-10 Energi → +Rp32rb / +48rb Mobil)',
            onYes: () => {
              const v = (window.ShowroomSystem && window.ShowroomSystem.getActiveVehicle) ? window.ShowroomSystem.getActiveVehicle() : null;
              const pay = (v && v.isCar) ? 48000 : 32000;
              G.sim.energy = Math.max(5, (G.sim.energy || 0) - 10);
              G.sim.money += pay;
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 15);
              addAffinity('sari', 2);
              G.showToast(`Penumpang selamat sampai rumah! Dapat +Rp ${pay.toLocaleString('id-ID')} & Mood +15!`);
            }
          },
          {
            id: 'evt_hendra', title: 'Relawan Penyeberangan Sore RS Melati',
            desc: 'Aiptu Hendra butuh bantuan sebentar mengatur penyeberangan warga di depan Klinik & RS Melati.',
            npcId: 'hendra', rainOnly: false,
            yesLabel: 'Ikut Bantu (-10 Energi → +Rp22rb, Heat -1)',
            onYes: () => {
              G.sim.energy = Math.max(5, (G.sim.energy || 0) - 10);
              G.sim.money += 22000;
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 10);
              if (typeof streetBrawlHeat !== 'undefined') streetBrawlHeat = Math.max(0, (streetBrawlHeat || 0) - 1);
              addAffinity('hendra', 2);
              G.showToast('Aiptu Hendra apresiasi bantuanmu! +Rp 22.000, Heat -1 & Akrab +2!');
            }
          }
        ];

        const socState = {
          pts: { joko: 0, gorengan: 0, warung: 0, sari: 0, hendra: 0, dani: 0 },
          eventsToday: 0,
          activeEventId: null,
          nextEventTimer: 32
        };

        try {
          const rs = localStorage.getItem(SOC_KEY);
          if (rs) {
            const p = JSON.parse(rs);
            if (p && p.pts) socState.pts = Object.assign(socState.pts, p.pts);
          }
        } catch (_e) {}

        function saveSoc() {
          try { localStorage.setItem(SOC_KEY, JSON.stringify({ pts: socState.pts })); } catch (_e) {}
        }

        function getLevel(pts) {
          if (pts >= 10) return 3;
          if (pts >= 6) return 2;
          if (pts >= 3) return 1;
          return 0;
        }

        function addAffinity(npcId, delta) {
          if (!npcId || typeof socState.pts[npcId] !== 'number') return;
          const prevLv = getLevel(socState.pts[npcId]);
          socState.pts[npcId] = Math.min(12, socState.pts[npcId] + delta);
          const nextLv = getLevel(socState.pts[npcId]);
          saveSoc();
          if (nextLv > prevLv) {
            const npc = NPC_ROSTER.find((n) => n.id === npcId);
            if (npc) G.showToast(`Kedekatan ${npc.name} naik ke Lv ${nextLv}: ${npc.perks[nextLv]}!`);
          }
        }

        function resolveNpcByShop(shopLabel) {
          const low = String(shopLabel || '').toLowerCase();
          return NPC_ROSTER.find((n) => n.shopMatch.some((k) => low.includes(k))) || null;
        }

        function getShopDiscountPct(shopLabel) {
          const npc = resolveNpcByShop(shopLabel);
          if (!npc) return 0;
          const lv = getLevel(socState.pts[npc.id] || 0);
          return lv >= 3 ? 0.20 : (lv === 2 ? 0.15 : (lv === 1 ? 0.10 : 0));
        }

        function onShopPurchase(shopLabel, appliedDisc) {
          const npc = resolveNpcByShop(shopLabel);
          if (!npc) return;
          addAffinity(npc.id, 1);
          const lv = getLevel(socState.pts[npc.id] || 0);
          if (lv >= 2 && (npc.id === 'joko' || npc.id === 'gorengan')) {
            G.sim.mood = Math.min(100, (G.sim.mood || 0) + 4);
          }
          if (lv >= 3 && npc.id === 'warung') {
            G.sim.money += 1000;
          }
        }

        function spawnDailyEvent() {
          if (socState.activeEventId || socState.eventsToday >= 2) return;
          if (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew()) return;
          const pool = DAILY_EVENTS.filter((e) => {
            if (e.rainOnly && wxState.kind === 'cerah') return false;
            if (typeof G.v17IsLandmarkOpen === 'function') {
              if (e.id === 'evt_gorengan' && !G.v17IsLandmarkOpen('gorengan')) return false;
              if (e.id === 'evt_bakso' && !G.v17IsLandmarkOpen('bakso')) return false;
              if (e.id === 'evt_mogok' && !G.v17IsLandmarkOpen('bengkel')) return false;
            }
            return true;
          });
          const picked = pool[Math.floor(Math.random() * pool.length)];
          if (!picked) return;
          socState.activeEventId = picked.id;
          socState.eventsToday += 1;
          syncEventBanner();
        }

        function syncEventBanner() {
          const banner = document.getElementById('daily-event-banner');
          const titleEl = document.getElementById('deb-title');
          const dot = document.getElementById('sm2d-soc-dot');
          const ev = DAILY_EVENTS.find((e) => e.id === socState.activeEventId) || null;
          if (dot) dot.style.display = ev ? 'inline-flex' : 'none';
          if (banner && titleEl) {
            if (ev && typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.open && !G.streetWorld.shopOpen) {
              titleEl.textContent = ev.title;
              banner.classList.add('show');
            } else {
              banner.classList.remove('show');
            }
          }
        }

        function renderSocialModal() {
          syncWxHud();
          const evBox = document.getElementById('soc-active-event-box');
          const grid = document.getElementById('soc-npc-grid');
          const ev = DAILY_EVENTS.find((e) => e.id === socState.activeEventId) || null;

          if (evBox) {
            const peSys = window.PlayableEventsSystem;
            if (ev) {
              const peMeta = (peSys && typeof peSys.getMeta === 'function') ? peSys.getMeta(ev.id) : null;
              const btnLabel = peMeta ? peMeta.actionLabel : ev.yesLabel;
              const locNote = peMeta ? `<div style="font-size:11px;font-weight:800;color:#92400E;margin-bottom:6px;">Lokasi: ${peMeta.locationText} · ${peMeta.modeTag}</div>` : '';
              evBox.style.display = 'block';
              evBox.innerHTML = `
                <div class="soc-ev-kicker">${peMeta ? 'EVENT INTERAKTIF AKTIF' : 'EVENT HARIAN AKTIF'}</div>
                <h4>${ev.title}</h4>
                ${locNote}
                <p>${ev.desc}</p>
                <div class="soc-ev-btns">
                  <button type="button" class="rs-buy-btn" id="soc-ev-yes" style="background:#1B7A4A;">${btnLabel}</button>
                  <button type="button" class="rs-close-btn" id="soc-ev-no">Lewati</button>
                </div>`;
              const yBtn = document.getElementById('soc-ev-yes');
              const nBtn = document.getElementById('soc-ev-no');
              if (yBtn) yBtn.addEventListener('click', () => {
                if (peMeta && peSys && typeof peSys.startOrNavigate === 'function') {
                  closeSocialModal();
                  peSys.startOrNavigate(ev.id);
                  return;
                }
                const res = ev.onYes();
                if (res === false) return;
                socState.activeEventId = null;
                G.updateSimHUD();
                if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
                syncEventBanner();
                renderSocialModal();
                G.playTone(659.25, 0.09, 'triangle', 0.06);
              });
              if (nBtn) nBtn.addEventListener('click', () => {
                if (peSys && typeof peSys.cancelLive === 'function') peSys.cancelLive(true);
                socState.activeEventId = null;
                syncEventBanner();
                renderSocialModal();
              });
            } else {
              evBox.style.display = 'block';
              evBox.innerHTML = `
                <div class="v20-bento-body">
                  <div class="v20-bento-kicker is-ev">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z"/></svg>
                    <span>EVENT JALAN MELATI</span>
                  </div>
                  <p>Belum ada event aktif. Cari event interaktif sekarang.</p>
                </div>
                <div class="soc-ev-btns">
                  <button type="button" class="v20-bento-btn is-amber" id="soc-ev-find">Cari Event Interaktif</button>
                </div>`;
              const fBtn = document.getElementById('soc-ev-find');
              if (fBtn) fBtn.addEventListener('click', () => {
                const pePool = ['evt_hendra', 'evt_warung', 'evt_bakso', 'evt_hujan_halte'];
                const avail = pePool.filter((id) => id !== 'evt_hujan_halte' || wxState.kind !== 'cerah');
                const last = socState._lastManualPick || '';
                const filtered = avail.length > 1 ? avail.filter((id) => id !== last) : avail;
                const pick = filtered[Math.floor(Math.random() * filtered.length)] || 'evt_hendra';
                socState._lastManualPick = pick;
                socState.activeEventId = pick;
                syncEventBanner();
                renderSocialModal();
                G.playTone(540, 0.07, 'triangle', 0.05);
              });
            }
          }

          if (!grid) return;
          const V20_NPC_AVATARS = {"joko": "./game-assets/images/img_0c2236b0f4069d.webp", "gorengan": "./game-assets/images/img_a80c80bce745ed.webp", "warung": "./game-assets/images/img_252a28cc53c2f6.webp", "sari": "./game-assets/images/img_61562a9caa0f4d.webp", "hendra": "./game-assets/images/img_7e9afbecaf58e3.webp", "dani": "./game-assets/images/img_549c9f0a9a19e5.webp"};
          const V20_NPC_META = {
            joko:     { badge: 'is-amber', lvCls: 'is-green', ic: '<path d="M22 10H2v2c0 3.87 3.13 7 7 7h6c3.87 0 7-3.13 7-7v-2zM7 4h2v4H7V4zm4 0h2v4h-2V4zm4 0h2v4h-2V4z"/>' },
            gorengan: { badge: 'is-orange', lvCls: 'is-green', ic: '<path d="M13.5 2.5C13.5 2.5 17 6 17 10.5c0 2.76-2.24 5-5 5s-5-2.24-5-5c0-1.95 1.12-3.64 2.75-4.46-.18 1.24.44 2.46 1.5 2.96-.1-1.9.75-4.2 2.25-6.5zM12 22c-3.87 0-7-3.13-7-7 0-2.6 1.4-4.88 3.5-6.1-.3 1.5.4 3.1 1.7 3.9 1.6.9 3.6.3 4.5-1.3.5-.9.6-2 .3-3C17.4 9.7 19 12.2 19 15c0 3.87-3.13 7-7 7z"/>' },
            warung:   { badge: 'is-amber', lvCls: 'is-green', ic: '<path d="M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z"/>' },
            sari:     { badge: 'is-teal',  lvCls: 'is-teal',  ic: '<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6V4z"/>' },
            hendra:   { badge: 'is-blue',  lvCls: 'is-blue',  ic: '<path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm0 5.2 1.2 2.4 2.6.4-1.9 1.9.45 2.6L12 13.3l-2.35 1.2.45-2.6-1.9-1.9 2.6-.4L12 7.2z"/>' },
            dani:     { badge: 'is-sky',   lvCls: 'is-blue',  ic: '<path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v7c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-7l-2.08-5.99zM5 11l1.5-4.5h11L19 11H5z"/>' }
          };
          grid.innerHTML = '';
          NPC_ROSTER.forEach((n) => {
            const pts = socState.pts[n.id] || 0;
            const lv = getLevel(pts);
            const pct = Math.min(100, Math.round((pts / 10) * 100));
            const meta = V20_NPC_META[n.id] || { badge: 'is-blue', lvCls: 'is-green', ic: '' };
            const av = V20_NPC_AVATARS[n.id] || '';
            const card = document.createElement('div');
            card.className = 'soc-npc-card';
            card.innerHTML = `
              <div class="v20-npc-av-wrap">
                <img class="v20-npc-av" src="${av}" alt="${n.name}" />
                <span class="v20-npc-ic-badge ${meta.badge}" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="currentColor">${meta.ic}</svg>
                </span>
              </div>
              <div class="v20-npc-info">
                <div class="soc-npc-top">
                  <div class="v20-npc-titles">
                    <strong>${n.name}</strong>
                    <span class="soc-npc-role">${n.role}</span>
                  </div>
                  <span class="soc-lv-pill ${meta.lvCls}">Lv ${lv}</span>
                </div>
                <div class="soc-bar"><span style="width:${pct}%"></span></div>
                <div class="soc-perk">${n.perks[lv]}</div>
              </div>`;
            grid.appendChild(card);
          });
        }

        function openSocialModal() {
          const modal = document.getElementById('social-modal');
          if (!modal) return;
          G.streetWorld.shopOpen = true;
          renderSocialModal();
          modal.classList.add('open');
          const b = document.getElementById('daily-event-banner');
          if (b) b.classList.remove('show');
          G.playTone(520, 0.06, 'sine', 0.04);
        }

        function closeSocialModal() {
          const modal = document.getElementById('social-modal');
          if (!modal || !modal.classList.contains('open')) return;
          modal.classList.remove('open');
          G.streetWorld.shopOpen = false;
          syncEventBanner();
        }

        function tickSocial(dt) {
          if (typeof G.streetMap2DState === 'undefined' || !G.streetMap2DState.open || G.streetWorld.shopOpen) return;
          if (!socState.activeEventId && socState.eventsToday < 2) {
            socState.nextEventTimer -= dt;
            if (socState.nextEventTimer <= 0) {
              spawnDailyEvent();
              socState.nextEventTimer = 65 + Math.random() * 45;
            }
          }
        }

        // Bind UI buttons
        const wxPill = document.getElementById('sm2d-weather-pill');
        if (wxPill) wxPill.addEventListener('click', () => {
          const bonus = wxState.kind === 'hujan' ? '+40%' : (wxState.kind === 'gerimis' ? '+20%' : 'normal');
          G.showToast(`Cuaca Jalan Melati: ${wxState.kind.toUpperCase()} · Tarif KosJek/KosCar ${bonus}.`);
        });
        const socBtn = document.getElementById('sm2d-social-btn');
        if (socBtn) socBtn.addEventListener('click', openSocialModal);
        const socClose = document.getElementById('social-close-btn');
        if (socClose) socClose.addEventListener('click', closeSocialModal);
        const socModal = document.getElementById('social-modal');
        if (socModal) socModal.addEventListener('click', (e) => { if (e.target === socModal) closeSocialModal(); });
        const wxCycle = document.getElementById('soc-wx-cycle-btn');
        if (wxCycle) wxCycle.addEventListener('click', () => {
          const order = ['cerah', 'gerimis', 'hujan'];
          wxState.kind = order[(order.indexOf(wxState.kind) + 1) % order.length];
          saveWx();
          syncWxHud();
          G.showToast(`Prakiraan berganti ke ${wxState.kind.toUpperCase()}!`);
        });
        const debOpen = document.getElementById('deb-open-btn');
        if (debOpen) debOpen.addEventListener('click', openSocialModal);
        const debDis = document.getElementById('deb-dismiss-btn');
        if (debDis) debDis.addEventListener('click', () => {
          const b = document.getElementById('daily-event-banner');
          if (b) b.classList.remove('show');
        });
        window.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && socModal && socModal.classList.contains('open')) {
            e.preventDefault();
            closeSocialModal();
          } else if (e.code === 'KeyR' && !e.ctrlKey && !e.metaKey && !e.altKey) {
            if (socModal && socModal.classList.contains('open')) { closeSocialModal(); return; }
            if (!G.streetWorld.shopOpen && !(typeof G.phoneState !== 'undefined' && G.phoneState.open) && !(typeof G.brawlState !== 'undefined' && G.brawlState.open)) {
              openSocialModal();
            }
          }
        });

        window.WeatherSystem = {
          state: wxState,
          tick: tickWeather,
          onNextDay: () => rollWeather(true),
          getKosJekSurge: (fare) => Math.round((fare || 0) * (wxState.kind === 'hujan' ? 0.40 : (wxState.kind === 'gerimis' ? 0.20 : 0))),
          drawStreetRain2D: (ctx, W, H, t) => {
            if (wxState.kind === 'cerah') return;
            drawRainOverlay(ctx, W, H, t, wxState.kind === 'hujan', true);
          },
          drawBrawlRain: (ctx, t) => {
            if (wxState.kind === 'cerah') return;
            drawRainOverlay(ctx, 1280, 720, t, wxState.kind === 'hujan', false);
          }
        };

        window.SocialSystem = {
          state: socState,
          tick: tickSocial,
          addAffinity,
          getShopDiscountPct,
          onShopPurchase,
          getKosJekTipBonus: (fare) => getLevel(socState.pts.dani || 0) >= 3 ? Math.round((fare || 0) * 0.10) : 0,
          onNextDay: () => {
            socState.eventsToday = 0;
            socState.activeEventId = null;
            socState.nextEventTimer = 26 + Math.random() * 22;
            syncEventBanner();
          },
          openSocialModal,
          clearActiveEvent: () => {
            socState.activeEventId = null;
            syncEventBanner();
          },
          syncEventBanner
        };

        syncWxHud();
      })();
      // === END FASE 5 WEATHER & SOCIAL ===

      // =========================================================================
      // v16.58: KOSJEK & KOSCAR PRO — PHOTOREALISTIC CUSTOMER/CARGO SPRITES + OPSI B DIEGETIC STOP
      // =========================================================================
      window.KOSJEK_PRO_ASSETS = {
        pillion: "./game-assets/images/img_1ec4becf2810b3.webp",
        custFemale: "./game-assets/images/img_ebabf18f9810a3.webp",
        foodBag: "./game-assets/images/img_f132357fa445b0.webp",
        parcelBox: "./game-assets/images/img_5b170ef0787d0f.webp"
      ,
        custDodi: "./game-assets/images/img_2d9d1e23e70ec2.webp",
        custBudi: "./game-assets/images/img_62f4f98f5e612c.webp",
        custSari: "./game-assets/images/img_513b86e7ceaf14.webp",
        custFajar: "./game-assets/images/img_a7eae02d9edca6.webp"};

      (function initKosJekProOverhaul() {
        const SPEED_BUMPS = [420, 920];
        // Clear sidewalk horizontal offsets (in 1280px logical units) so waiting customers & pole signs NEVER block carts, vendors, or shop doors!
        const PICKUP_SPOT_OFFSETS = {
          kos:       104,   // open sidewalk right of Kos gate
          bakso:     -96,   // open sidewalk left of Gerobak Bakso
          warung:     96,   // open sidewalk right of Warung Madura
          gorengan: -102,   // open sidewalk left of Gerobak Gorengan (clear of cart & Ibu!)
          kopdes:    108,   // open sidewalk right of Kopdes entrance
          mbg:      -108,   // open sidewalk left of Dapur MBG
          bengkel:    96,   // open sidewalk right of Bengkel Jaya (clear of Bang Jaya!)
          rs_melati: 108,   // open sidewalk right of RS Melati
          polsek:    108,   // open sidewalk right of Polsek Melati
          showroom: -108    // open sidewalk left of Showroom Jaya
        };
        function getClearSpotWorldX(lm) {
          if (!lm) return 640;
          const off = (PICKUP_SPOT_OFFSETS[lm.id] != null) ? PICKUP_SPOT_OFFSETS[lm.id] : 96;
          return Math.max(76, Math.min(1204, (lm.worldX || Math.round((lm.xNorm || 0.5) * 1280)) + off));
        }
        let bumpCooldown = 0;
        let bumpWarningTimer = 0;
        let bumpWarningText = '';
        let lastFrameMs = performance.now();
        let celebration = null;

        // Preload photorealistic customer, pillion & cargo sprites
        const kjSprites = { pillion: null, custFemale: null, custDodi: null, custBudi: null, custSari: null, custFajar: null, foodBag: null, parcelBox: null };
        Object.keys(window.KOSJEK_PRO_ASSETS).forEach((k) => {
          const im = new Image();
          im.onload = () => { kjSprites[k] = im; };
          im.src = window.KOSJEK_PRO_ASSETS[k];
        });

        function getCustomerKey(preset) {
          const n = String((preset && (preset.name || preset.customer)) || '').toLowerCase();
          if (n.includes('rina') || n.includes('nita')) return 'custFemale';
          if (n.includes('dodi') || n.includes('dani')) return 'custDodi';
          if (n.includes('budi')) return 'custBudi';
          if (n.includes('sari')) return 'custSari';
          if (n.includes('fajar')) return 'custFajar';
          return 'custFemale';
        }
        function getCustomerSprite(preset) {
          const key = getCustomerKey(preset);
          return kjSprites[key] || kjSprites.custFemale || kjSprites.custDodi || kjSprites.custBudi || null;
        }

        function onPickup(ord) {
          if (!ord) return;
          ord.cargoIntegrity = 100;
          ord.proReqDone = false;
          ord.proReqBonus = 0;
          ord.proReqProgress = 0;
          ord.proBubbleText = '';
          ord.proBubbleTimer = 0;
          const veh = (window.ShowroomSystem && window.ShowroomSystem.getActiveVehicle) ? window.ShowroomSystem.getActiveVehicle() : null;
          if (ord.type === 'ride') {
            if (veh && veh.isCar) {
              ord.proReqType = 'car_vip';
              ord.proReqText = 'Wah adem banget KosCar-nya! ⭐5';
              ord.proReqDone = true;
              ord.proReqBonus = 5000;
              ord.proBubbleText = ord.proReqText;
              ord.proBubbleTimer = 4.2;
            } else {
              const isRain = (window.WeatherSystem && window.WeatherSystem.isRaining && window.WeatherSystem.isRaining());
              if (isRain || Math.random() < 0.45) {
                ord.proReqType = 'gentle';
                ord.proReqText = isRain ? 'Pelan-pelan bang, jalan licin!' : 'Santai aja ya bang, nggak buru-buru';
              } else {
                ord.proReqType = 'fast';
                ord.proReqText = 'Agak ngebut bang, udah mepet nih!';
              }
              ord.proBubbleText = ord.proReqText;
              ord.proBubbleTimer = 5.5;
            }
          } else if (ord.type === 'food') {
            ord.proBubbleText = 'Jaga kuah tetap panas! Pelan di polisi tidur.';
            ord.proBubbleTimer = 3.8;
          } else {
            ord.proBubbleText = 'Paket Fragile! Pelan saat lewat polisi tidur.';
            ord.proBubbleTimer = 3.8;
          }
        }

        function onDropoff(ord, lm) {
          let bonus = 0;
          let label = '';
          if (ord.type === 'ride') {
            if (ord.proReqDone) {
              bonus = ord.proReqBonus || 5000;
              label = 'Tip Penumpang Puas';
            }
          } else {
            const integ = Math.round(ord.cargoIntegrity != null ? ord.cargoIntegrity : 100);
            if (integ >= 85) {
              bonus = 4500;
              label = ord.type === 'food' ? 'Bonus Hangat & Utuh' : 'Bonus Paket Mulus';
            }
          }
          if (lm) {
            const p = ord.preset || {};
            celebration = {
              zone: lm.zone,
              worldX: getClearSpotWorldX(lm),
              custKey: getCustomerKey(p),
              text: bonus > 0 ? '⭐5 Makasih Bang!' : 'Makasih ya Bang!',
              subText: bonus > 0 ? `+${G.formatRp(bonus)} (${label})` : `⭐ ${(G.kosjekState.rating || 4.9).toFixed(2)}`,
              timer: 2.8,
              maxTimer: 2.8
            };
          }
          return { bonus, label };
        }

        function tickSimulation(dt, ord, smState) {
          if (bumpCooldown > 0) bumpCooldown = Math.max(0, bumpCooldown - dt);
          if (bumpWarningTimer > 0) bumpWarningTimer = Math.max(0, bumpWarningTimer - dt);
          if (celebration) {
            celebration.timer -= dt;
            if (celebration.timer <= 0) celebration = null;
          }
          if (!ord || ord.phase !== 'dropoff' || !smState || !smState.open) return;
          if (ord.proBubbleTimer > 0) ord.proBubbleTimer = Math.max(0, ord.proBubbleTimer - dt);

          const isBike = smState.mode === 'bike';
          const absVel = Math.abs(smState.velX || 0);

          if (isBike && (ord.type === 'food' || ord.type === 'send') && bumpCooldown <= 0) {
            for (let i = 0; i < SPEED_BUMPS.length; i++) {
              if (Math.abs(smState.worldX - SPEED_BUMPS[i]) < 24 && absVel > 235) {
                bumpCooldown = 1.25;
                ord.cargoIntegrity = Math.max(35, (ord.cargoIntegrity != null ? ord.cargoIntegrity : 100) - 12);
                ord.bumps = (ord.bumps || 0) + 1;
                bumpWarningText = ord.type === 'food' ? 'Kuah goyang! Pelanin di polisi tidur!' : 'Paket keguncang! Pelanin!';
                bumpWarningTimer = 2.0;
                if (typeof G.showToast === 'function') G.showToast(bumpWarningText);
                if (typeof G.playTone === 'function') G.playTone(145, 0.09, 'sawtooth', 0.05);
                break;
              }
            }
          }

          if (ord.type === 'food' && ord.cargoIntegrity != null) {
            ord.cargoIntegrity = Math.max(40, ord.cargoIntegrity - dt * 0.45);
          }

          if (ord.type === 'ride' && !ord.proReqDone && isBike) {
            if (ord.proReqType === 'fast' && absVel >= 245) {
              ord.proReqProgress = (ord.proReqProgress || 0) + dt;
              if (ord.proReqProgress >= 1.5) {
                ord.proReqDone = true;
                ord.proReqBonus = 5000;
                ord.proBubbleText = 'Wih mantap ngebutnya! ⭐5 +Tip!';
                ord.proBubbleTimer = 3.2;
                if (typeof G.playTone === 'function') G.playTone(880, 0.08, 'triangle', 0.05);
              }
            } else if (ord.proReqType === 'gentle' && absVel > 35 && absVel <= 205) {
              ord.proReqProgress = (ord.proReqProgress || 0) + dt;
              if (ord.proReqProgress >= 2.0) {
                ord.proReqDone = true;
                ord.proReqBonus = 5000;
                ord.proBubbleText = 'Enak banget bawanya! ⭐5 +Tip!';
                ord.proBubbleTimer = 3.2;
                if (typeof G.playTone === 'function') G.playTone(880, 0.08, 'triangle', 0.05);
              }
            }
          }
        }

        function drawSpeedBumps(ctx, W, bikeRoadY, scaleFactor) {
          for (let i = 0; i < SPEED_BUMPS.length; i++) {
            const bx = (SPEED_BUMPS[i] / 1280) * W;
            const bw = 28 * scaleFactor;
            const bh = 7 * scaleFactor;
            ctx.save();
            ctx.fillStyle = 'rgba(20, 22, 26, 0.72)';
            ctx.beginPath();
            ctx.ellipse(bx, bikeRoadY + 4 * scaleFactor, bw * 0.56, bh * 0.72, 0, 0, Math.PI * 2);
            ctx.fill();
            for (let s = -2; s <= 2; s++) {
              ctx.fillStyle = (s % 2 === 0) ? 'rgba(250, 204, 21, 0.88)' : 'rgba(24, 24, 27, 0.88)';
              ctx.fillRect(bx + s * (bw * 0.16) - 2.2 * scaleFactor, bikeRoadY + 1 * scaleFactor, 4.2 * scaleFactor, bh * 0.82);
            }
            ctx.restore();
          }
        }

        // OPSI B: Diegetic Indonesian roadside "TITIK JEMPUT / ANTAR" pole sign + weathered asphalt parking bay paint!
        function drawDiegeticStopMarker(ctx, zx, bikeRoadY, sidewalkY, scaleFactor, timeSec, isPickup, inside) {
          const s = scaleFactor;
          const bayW = 114 * s;
          const bayH = 18 * s;
          const bayTop = bikeRoadY - 6 * s;
          const bayBot = bayTop + bayH;
          // 1. Static weathered real asphalt paint bay lines (no pulsing!)
          ctx.save();
          const paintAlpha = inside ? 0.72 : 0.44;
          ctx.strokeStyle = isPickup
            ? `rgba(232, 245, 233, ${paintAlpha.toFixed(2)})`
            : `rgba(254, 243, 199, ${paintAlpha.toFixed(2)})`;
          ctx.lineWidth = (inside ? 2.6 : 2.1) * s;
          ctx.lineCap = 'butt';
          // Subtle perspective trapezoid parking bay outline along curb
          const topHalf = bayW * 0.46;
          const botHalf = bayW * 0.52;
          ctx.beginPath();
          // Left bracket
          ctx.moveTo(zx - topHalf + 14 * s, bayTop);
          ctx.lineTo(zx - topHalf, bayTop);
          ctx.lineTo(zx - botHalf, bayBot);
          ctx.lineTo(zx - botHalf + 18 * s, bayBot);
          // Right bracket
          ctx.moveTo(zx + topHalf - 14 * s, bayTop);
          ctx.lineTo(zx + topHalf, bayTop);
          ctx.lineTo(zx + botHalf, bayBot);
          ctx.lineTo(zx + botHalf - 18 * s, bayBot);
          ctx.stroke();

          // Subtle center dashed curb paint line
          ctx.setLineDash([7 * s, 6 * s]);
          ctx.strokeStyle = isPickup
            ? `rgba(52, 211, 153, ${(inside ? 0.65 : 0.34).toFixed(2)})`
            : `rgba(251, 191, 36, ${(inside ? 0.65 : 0.34).toFixed(2)})`;
          ctx.lineWidth = 2.0 * s;
          ctx.beginPath();
          ctx.moveTo(zx - botHalf + 22 * s, bayBot);
          ctx.lineTo(zx + botHalf - 22 * s, bayBot);
          ctx.stroke();
          ctx.setLineDash([]);

          // 2. Diegetic Indonesian roadside metal pole sign planted cleanly on open sidewalk beside customer!
          const poleX = zx - 30 * s;
          const poleBaseY = sidewalkY + 1 * s;
          const poleH = 50 * s;

          // Ground shadow of pole & plinth
          ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
          ctx.beginPath();
          ctx.ellipse(poleX + 3 * s, poleBaseY, 10 * s, 3.2 * s, 0, 0, Math.PI * 2);
          ctx.fill();

          // Small concrete base block
          ctx.fillStyle = '#9ca3af';
          ctx.fillRect(poleX - 5 * s, poleBaseY - 4 * s, 10 * s, 4.5 * s);
          ctx.fillStyle = '#6b7280';
          ctx.fillRect(poleX - 5 * s, poleBaseY - 1.5 * s, 10 * s, 2 * s);

          // Metallic galvanized steel pole
          const poleGrad = ctx.createLinearGradient(poleX - 2 * s, 0, poleX + 2 * s, 0);
          poleGrad.addColorStop(0, '#475569');
          poleGrad.addColorStop(0.45, '#cbd5e1');
          poleGrad.addColorStop(1, '#334155');
          ctx.fillStyle = poleGrad;
          ctx.fillRect(poleX - 1.8 * s, poleBaseY - poleH, 3.6 * s, poleH - 3.5 * s);

          // Sleek compact signboard plate at top of pole
          const pw = 46 * s;
          const ph = 20 * s;
          const sx = poleX - pw * 0.5;
          const sy = poleBaseY - poleH - ph + 4 * s;

          // Subtle drop shadow behind plate
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.beginPath();
          ctx.roundRect(sx + 1.5 * s, sy + 2 * s, pw, ph, 4 * s);
          ctx.fill();

          // Plate body (Ojol emerald green for pickup, warm amber for dropoff)
          ctx.fillStyle = isPickup ? '#146c35' : '#b45309';
          ctx.strokeStyle = '#f8fafc';
          ctx.lineWidth = 1.6 * s;
          ctx.beginPath();
          ctx.roundRect(sx, sy, pw, ph, 4 * s);
          ctx.fill();
          ctx.stroke();

          // Tiny crisp sign text
          ctx.fillStyle = isPickup ? '#bbf7d0' : '#fef3c7';
          ctx.font = `800 ${Math.round(5.6 * s)}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('KOSJEK', poleX, sy + 6.2 * s);

          ctx.fillStyle = '#ffffff';
          ctx.font = `900 ${Math.round(6.4 * s)}px "JetBrains Mono", monospace`;
          ctx.fillText(isPickup ? 'TITIK JEMPUT' : 'TITIK ANTAR', poleX, sy + 14.0 * s);

          // v16.68: Clean diegetic pole sign without pulsing LED dot
          ctx.restore();
        }

        function drawRoadLayer(ctx, W, H, z, bikeRoadY, sidewalkBaseY, curbTopY, scaleFactor, timeSec, ord, landmarks, smState) {
          const nowMs = performance.now();
          const dt = Math.min(0.08, Math.max(0.001, (nowMs - lastFrameMs) / 1000));
          lastFrameMs = nowMs;
          tickSimulation(dt, ord, smState);

          if (ord && ord.phase === 'dropoff' && (ord.type === 'food' || ord.type === 'send')) {
            drawSpeedBumps(ctx, W, bikeRoadY, scaleFactor);
          }

          if (!ord) return;
          const isPickup = ord.phase === 'pickup';
          const targetObj = isPickup ? ord.pickup : ord.dropoff;
          const lm = targetObj && landmarks[targetObj.id];
          if (!lm) return;

          const colGlow = isPickup ? 'rgba(16, 185, 129, ' : 'rgba(245, 158, 11, ';
          const pSX = (smState.worldX / 1280) * W;
          const spotWorldX = getClearSpotWorldX(lm);
          let targetSX = lm.zone === z ? ((spotWorldX / 1280) * W) : (lm.zone > z ? W - 22 : 22);
          const dir = targetSX >= pSX ? 1 : -1;
          const distPx = Math.abs(targetSX - pSX);

          // 1. Subtle flat perspective asphalt chevrons ("» » »") ahead of player
          if (distPx > 72 * scaleFactor) {
            ctx.save();
            const startX = pSX + dir * (66 * scaleFactor);
            const spacing = 26 * scaleFactor;
            for (let i = 0; i < 3; i++) {
              const cx = startX + dir * (i * spacing + ((timeSec * 38) % spacing) * 0.65);
              if (cx < 24 || cx > W - 24) continue;
              const pulse = 0.28 + 0.48 * (0.5 + 0.5 * Math.sin(timeSec * 5.2 - i * 1.1));
              ctx.strokeStyle = colGlow + pulse.toFixed(2) + ')';
              ctx.lineWidth = 3.8 * scaleFactor;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              const cw = 8.5 * scaleFactor;
              const ch = 6.2 * scaleFactor;
              const cy = bikeRoadY + 3 * scaleFactor;
              ctx.moveTo(cx - dir * cw, cy - ch);
              ctx.lineTo(cx + dir * (cw * 0.45), cy);
              ctx.lineTo(cx - dir * cw, cy + ch);
              ctx.stroke();
            }
            ctx.restore();
          }

          // 2. Opsi B Diegetic Roadside Pole Sign + Faded Asphalt Parking Bay Lines (placed on clear sidewalk beside shop!)
          if (lm.zone === z) {
            const zx = (spotWorldX / 1280) * W;
            const wy = Math.min(curbTopY - 2, sidewalkBaseY + 1);
            const inside = Math.abs(smState.worldX - spotWorldX) <= 135 || Math.abs(smState.worldX - lm.worldX) <= 135;
            drawDiegeticStopMarker(ctx, zx, bikeRoadY, wy, scaleFactor, timeSec, isPickup, inside);

            // 3. Real Photorealistic Waiting Customer / Thermal Food Bag / Cardboard Parcel on clear Sidewalk!
            if (isPickup) {
              const wx = zx + 12 * scaleFactor;
              const s = scaleFactor;
              ctx.save();
              if (ord.type === 'ride') {
                const p = ord.preset || {};
                const spr = getCustomerSprite(p);
                if (spr) {
                  const ch = 92 * s;
                  const cw = spr.width * (ch / spr.height);
                  if (typeof G._drawSm2dRealisticCharShadow === 'function') {
                    G._drawSm2dRealisticCharShadow(ctx, spr, wx, wy, cw, ch, 1, 13.5 * s, s, 'siang', false);
                  } else {
                    ctx.fillStyle = 'rgba(0,0,0,0.3)';
                    ctx.beginPath();
                    ctx.ellipse(wx, wy, 13 * s, 3.8 * s, 0, 0, Math.PI * 2);
                    ctx.fill();
                  }
                  ctx.save();
                  ctx.translate(wx, wy);
                  const breath = 1 + Math.sin(timeSec * 2.2) * 0.008;
                  ctx.scale(1, breath);
                  ctx.drawImage(spr, -cw * 0.5, -ch, cw, ch);
                  ctx.restore();

                  // v16.68: No floating name badge above waiting customer
                }
              } else if (ord.type === 'food') {
                const bag = kjSprites.foodBag;
                ctx.fillStyle = 'rgba(0,0,0,0.28)';
                ctx.beginPath();
                ctx.ellipse(wx, wy, 14 * s, 4 * s, 0, 0, Math.PI * 2);
                ctx.fill();
                if (bag) {
                  const bh = 28 * s;
                  const bw = bag.width * (bh / bag.height);
                  ctx.drawImage(bag, wx - bw * 0.5, wy - bh, bw, bh);
                }
                // Delicate warm steam wisps
                for (let k = 0; k < 2; k++) {
                  const st = (timeSec * 1.4 + k * 0.5) % 1;
                  ctx.strokeStyle = `rgba(255,255,255,${(1 - st) * 0.65})`;
                  ctx.lineWidth = 1.6 * s;
                  ctx.beginPath();
                  ctx.moveTo(wx + (k === 0 ? -4 : 4) * s, wy - 30 * s - st * 12 * s);
                  ctx.quadraticCurveTo(wx + (k === 0 ? 0 : 8) * s, wy - 35 * s - st * 12 * s, wx + (k === 0 ? -4 : 4) * s, wy - 40 * s - st * 12 * s);
                  ctx.stroke();
                }
              } else {
                const box = kjSprites.parcelBox;
                ctx.fillStyle = 'rgba(0,0,0,0.28)';
                ctx.beginPath();
                ctx.ellipse(wx, wy, 15 * s, 4 * s, 0, 0, Math.PI * 2);
                ctx.fill();
                if (box) {
                  const bh = 25 * s;
                  const bw = box.width * (bh / box.height);
                  ctx.drawImage(box, wx - bw * 0.5, wy - bh, bw, bh);
                }
              }
              ctx.restore();
            }
          }
        }

        // Photorealistic seated pillion passenger / green thermal box / fragile parcel on BeAT & N-Max!
        function drawBikeCargo(ctx, bikeType, leftX, topY, drawW, drawH, s, speedRatio, timeSec) {
          const ord = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.activeOrder : null;
          if (!ord || ord.phase !== 'dropoff') return;

          ctx.save();
          if (ord.type === 'ride') {
            const spr = kjSprites.pillion;
            if (spr) {
              // Calibrated Option B ratios from preview_pillion_v3.png (clean knee/thigh gap + hand on behel!)
              const ph = (bikeType === 'nmax' ? 0.89 : 0.85) * drawH;
              const pw = spr.width * (ph / spr.height);
              const px = leftX + (bikeType === 'nmax' ? 0.030 : 0.020) * drawW;
              const py = topY + (bikeType === 'nmax' ? -0.250 : -0.235) * drawH;
              const lean = (speedRatio || 0) >= 0.45 ? 0.055 : 0;
              if (lean > 0) {
                ctx.translate(px + pw * 0.5, py + ph * 0.72);
                ctx.rotate(lean);
                ctx.drawImage(spr, -pw * 0.5, -ph * 0.72, pw, ph);
              } else {
                ctx.drawImage(spr, px, py, pw, ph);
              }
            }
          } else if (ord.type === 'food') {
            const bag = kjSprites.foodBag;
            if (bag) {
              const bh = (bikeType === 'nmax' ? 0.29 : 0.28) * drawH;
              const bw = bag.width * (bh / bag.height);
              const bx = leftX + (bikeType === 'nmax' ? 0.068 : 0.052) * drawW;
              const by = topY + (bikeType === 'nmax' ? 0.055 : 0.065) * drawH;
              ctx.drawImage(bag, bx, by, bw, bh);
            }
          } else {
            const box = kjSprites.parcelBox;
            if (box) {
              const bh = (bikeType === 'nmax' ? 0.275 : 0.265) * drawH;
              const bw = box.width * (bh / box.height);
              const bx = leftX + (bikeType === 'nmax' ? 0.055 : 0.042) * drawW;
              const by = topY + (bikeType === 'nmax' ? 0.068 : 0.075) * drawH;
              ctx.drawImage(box, bx, by, bw, bh);
            }
          }
          ctx.restore();
        }

        function drawCarPassenger(ctx, carType, leftX, topY, drawW, drawH, isNight) {
          const ord = (typeof G.kosjekState !== 'undefined') ? G.kosjekState.activeOrder : null;
          if (!ord || ord.phase !== 'dropoff') return;
          ctx.save();
          const wx = leftX + drawW * 0.30;
          const wy = topY + drawH * 0.36;
          if (ord.type === 'ride') {
            if (isNight) {
              const g = ctx.createRadialGradient(wx, wy, 2, wx, wy, drawW * 0.14);
              g.addColorStop(0, 'rgba(255, 241, 198, 0.36)');
              g.addColorStop(1, 'rgba(255, 241, 198, 0)');
              ctx.fillStyle = g;
              ctx.beginPath();
              ctx.arc(wx, wy, drawW * 0.14, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
            ctx.beginPath();
            ctx.arc(wx, wy - drawH * 0.05, drawH * 0.085, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.roundRect(wx - drawH * 0.11, wy + drawH * 0.02, drawH * 0.22, drawH * 0.14, 5);
            ctx.fill();
          }
          ctx.restore();
        }

        function drawWorldOverlay(ctx, W, H, z, pSX, bikeRoadY, sidewalkBaseY, scaleFactor, timeSec, ord, smState) {
          const s = scaleFactor;
          // v16.68: Keep drop-off customer sprite standing cleanly on sidewalk with zero floating badges
          if (celebration && celebration.zone === z) {
            const cx = (celebration.worldX / 1280) * W;
            const cy = sidewalkBaseY;
            const alpha = celebration.timer < 0.5 ? celebration.timer / 0.5 : 1;
            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
            const spr = kjSprites[celebration.custKey] || kjSprites.custFemale;
            if (spr) {
              const ch = 91 * s;
              const cw = spr.width * (ch / spr.height);
              ctx.drawImage(spr, cx - cw * 0.5, cy - ch, cw, ch);
            }
            ctx.restore();
          }
        }

        function syncRadarUI(in2d, ord, landmarks, smState) {
          const el = document.getElementById('kj2d-radar-strip');
          if (!el) return;
          if (!in2d || !ord) {
            el.classList.remove('show');
            return;
          }
          el.classList.add('show');
          const isPickup = ord.phase === 'pickup';
          const target = isPickup ? ord.pickup : ord.dropoff;
          const lm = target && landmarks[target.id];
          const distM = G._getPlayerKosJekDistMeters(target);

          const badge = document.getElementById('kj-rad-badge');
          const dest = document.getElementById('kj-rad-dest');
          const dist = document.getElementById('kj-rad-dist');
          const goBtn = document.getElementById('kj-rad-go');
          if (badge) {
            badge.textContent = isPickup ? 'JEMPUT' : 'ANTAR';
            badge.className = 'kj-rad-badge' + (isPickup ? '' : ' dropoff');
          }
          if (dest) {
            const zTag = lm ? `Z${lm.zone + 1}` : '';
            dest.textContent = `${target.name} (${zTag})`;
          }
          if (dist) {
            dist.textContent = `${distM}m`;
            dist.className = 'kj-rad-dist' + (isPickup ? '' : ' dropoff');
          }
          if (goBtn) {
            goBtn.textContent = (lm && lm.zone !== smState.currentZone)
              ? (lm.zone > smState.currentZone ? `Ke Z${lm.zone + 1} →` : `← Ke Z${lm.zone + 1}`)
              : 'Gas →';
          }

          for (let zi = 0; zi < 3; zi++) {
            const seg = document.getElementById('kj-rad-z' + zi);
            if (seg) seg.classList.toggle('active-z', smState.currentZone === zi);
          }
          const totalSpan = 1280 * 3;
          const meGlobal = (smState.currentZone || 0) * 1280 + (smState.worldX || 0);
          const pinGlobal = lm ? ((lm.zone || 0) * 1280 + (lm.worldX || 640)) : meGlobal;
          const mePct = Math.max(2, Math.min(98, (meGlobal / totalSpan) * 100));
          const pinPct = Math.max(2, Math.min(98, (pinGlobal / totalSpan) * 100));
          const meEl = document.getElementById('kj-rad-me');
          const pinEl = document.getElementById('kj-rad-pin');
          if (meEl) meEl.style.left = mePct.toFixed(1) + '%';
          if (pinEl) {
            pinEl.style.left = pinPct.toFixed(1) + '%';
            pinEl.className = 'kj-rad-pin' + (isPickup ? '' : ' dropoff');
          }

          const subLbl = document.getElementById('kj-rad-sub-lbl');
          const meter = document.getElementById('kj-rad-meter');
          const fill = document.getElementById('kj-rad-meter-fill');
          if (isPickup) {
            if (subLbl) subLbl.textContent = ord.type === 'ride' ? `👋 ${ord.preset.name} menunggu di ${target.name}` : `📦 Ambil ${ord.preset.item} di ${target.name}`;
            if (meter) meter.style.display = 'none';
          } else if (ord.type === 'ride') {
            if (meter) meter.style.display = 'none';
            if (subLbl) {
              subLbl.textContent = ord.proReqDone
                ? `⭐5 Request terpenuhi! Bonus +${G.formatRp(ord.proReqBonus || 5000)}`
                : `💬 "${ord.proReqText || 'Antar sampai tujuan ya bang!'}"`;
            }
          } else {
            const integ = Math.round(ord.cargoIntegrity != null ? ord.cargoIntegrity : 100);
            if (subLbl) subLbl.textContent = (ord.type === 'food' ? `🔥 Panas: ${integ}%` : `📦 Kondisi: ${integ}%`);
            if (meter) meter.style.display = 'block';
            if (fill) {
              fill.style.width = integ + '%';
              fill.className = 'kj-rad-meter-fill' + (integ < 60 ? ' low' : (integ < 85 ? ' warn' : ''));
            }
          }
        }

        setTimeout(() => {
          const bGo = document.getElementById('kj-rad-go');
          const bCan = document.getElementById('kj-rad-cancel');
          if (bGo) bGo.addEventListener('click', (e) => { e.stopPropagation(); if (typeof G.goToKosJekTarget2D === 'function') G.goToKosJekTarget2D(); });
          if (bCan) bCan.addEventListener('click', (e) => { e.stopPropagation(); if (typeof G.cancelCourierMission === 'function') G.cancelCourierMission(false); });
        }, 300);

        window.KosJekProSystem = {
          onPickup,
          onDropoff,
          drawRoadLayer,
          drawBikeCargo,
          drawCarPassenger,
          drawWorldOverlay,
          syncRadarUI
        };
      })();
}
