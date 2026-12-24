// ============================================================================
// Module: src/systems/playable-events.js
// Part of Anak Kos Survival Simulator — Balanced Modular Architecture
// ============================================================================

import { LEGACY_SAVE_KEYS } from '../core/save-manager.js';
import { getZoneDef } from '../config/world-zones.js';

export function initPlayableEvents(G) {
    (function initPlayableEventsBatch1() {
        const EVENT_META = {
          evt_hendra: {
            id: 'evt_hendra',
            kind: 'traffic',
            landmarkId: 'rs_melati',
            zone: 2,
            locationText: 'Zona 3 · Depan RS Melati',
            modeTag: 'Mini-Game Traffic Control (18d)',
            actionLabel: 'Datangi RS Melati & Mainkan',
            nearPrompt: '[E] Mulai Bantu Aiptu Hendra (Penyeberangan)'
          },
          evt_warung: {
            id: 'evt_warung',
            kind: 'sortir',
            landmarkId: 'warung',
            zone: 0,
            locationText: 'Zona 1 · Warung Madura 24J',
            modeTag: 'Mini-Game Sortir Rak Cepat (15d)',
            actionLabel: 'Datangi Warung Madura & Mainkan',
            nearPrompt: '[E] Mulai Rapikan Rak Warung Madura'
          },
          evt_bakso: {
            id: 'evt_bakso',
            kind: 'bakso_run',
            landmarkId: 'bakso',
            zone: 0,
            dropoffLandmarkId: 'polsek',
            dropoffZone: 2,
            locationText: 'Zona 1 (Gerobak Bakso) → Zona 3 (Polsek Melati)',
            modeTag: 'Live Street Run (45d · Jaga Kuah)',
            actionLabel: 'Ambil Bakso di Gerobak & Antar',
            nearPrompt: '[E] Ambil 2 Mangkuk Bakso Mas Joko'
          },
          evt_hujan_halte: {
            id: 'evt_hujan_halte',
            kind: 'rain_rescue',
            landmarkId: 'rs_melati',
            zone: 2,
            dropoffLandmarkId: 'kos',
            dropoffZone: 0,
            locationText: 'Zona 3 (Halte RS Melati) → Zona 1 (Kos Melati)',
            modeTag: 'Live Rescue Pickup (45d)',
            actionLabel: 'Jemput Warga di RS Melati',
            nearPrompt: '[E] Jemput Warga Kehujanan di Halte'
          }
        };

        const SPEED_BUMPS = [420, 920];
        let activeMini = null; // 'traffic' | 'sortir' | null
        let rafId = 0;
        let liveRun = null; // { eventId, phase:'dropoff', timer, maxTimer, integrity, dropoffId, dropoffZone, bumpCd }
        let pendingAutoStartId = null;

        // Preload stranded passenger sprite from existing KosJek photorealistic asset
        let rainPassengerImg = null;
        if (window.KOSJEK_PRO_ASSETS && (window.KOSJEK_PRO_ASSETS.custSari || window.KOSJEK_PRO_ASSETS.custFemale)) {
          const im = new Image();
          im.onload = () => { rainPassengerImg = im; };
          im.src = window.KOSJEK_PRO_ASSETS.custSari || window.KOSJEK_PRO_ASSETS.custFemale;
        }

        function getActiveEventId() {
          return (window.SocialSystem && window.SocialSystem.state) ? window.SocialSystem.state.activeEventId : null;
        }

        function clearActiveEvent() {
          if (window.SocialSystem && typeof window.SocialSystem.clearActiveEvent === 'function') {
            window.SocialSystem.clearActiveEvent();
          }
        }

        function rewardFinish(opts) {
          if (opts.energyCost) G.sim.energy = Math.max(5, (G.sim.energy || 0) - opts.energyCost);
          if (opts.money) {
            G.sim.money += opts.money;
            G.sim.earnedToday = (G.sim.earnedToday || 0) + opts.money;
          }
          if (opts.mood) G.sim.mood = Math.min(100, (G.sim.mood || 0) + opts.mood);
          if (opts.mie) G.sim.mie = (G.sim.mie || 0) + opts.mie;
          if (opts.heatDelta && G.streetCrimeState && typeof G._setStreetHeat === 'function') {
            G._setStreetHeat(Math.max(0, (G.streetCrimeState.heat || 0) + opts.heatDelta));
          }
          if (opts.npcId && opts.affinity && window.SocialSystem && typeof window.SocialSystem.addAffinity === 'function') {
            window.SocialSystem.addAffinity(opts.npcId, opts.affinity);
          }
          clearActiveEvent();
          G.updateSimHUD();
          if (typeof G.syncStreetMap2DHud === 'function') G.syncStreetMap2DHud();
          if (typeof G.showToast === 'function' && opts.toast) G.showToast(opts.toast);
          if (typeof G.playTone === 'function') {
            G.playTone(587.33, 0.08, 'triangle', 0.06);
            setTimeout(() => G.playTone(783.99, 0.12, 'triangle', 0.06), 90);
          }
        }

        function closeMiniModal() {
          if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
          activeMini = null;
          const modal = document.getElementById('playable-event-modal');
          if (modal) modal.classList.remove('open');
          if (typeof G.streetWorld !== 'undefined') G.streetWorld.shopOpen = false;
        }

        // -----------------------------------------------------------------------
        // MINI-GAME 1: TRAFFIC CONTROL PENYEBERANGAN RS MELATI (evt_hendra)
        // -----------------------------------------------------------------------
        const trafficState = {
          timer: 18.0,
          crossed: 0,
          target: 4,
          stopActive: false,
          honks: 0,
          jamMeter: 0, // 0..100
          cars: [],
          peds: [],
          spawnCd: 0.4,
          pedCd: 0.6,
          lastMs: 0
        };

        function startTrafficMiniGame() {
          const modal = document.getElementById('playable-event-modal');
          const tView = document.getElementById('pe-traffic-view');
          const sView = document.getElementById('pe-sortir-view');
          if (!modal || !tView || !sView) return;
          activeMini = 'traffic';
          const _v20Ic = document.getElementById('v20-pe-head-ic');
          if (_v20Ic) {
            _v20Ic.className = 'v20-pe-head-ic is-blue';
            _v20Ic.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm0 5.2 1.2 2.4 2.6.4-1.9 1.9.45 2.6L12 13.3l-2.35 1.2.45-2.6-1.9-1.9 2.6-.4L12 7.2z"/></svg>';
          }
          if (typeof G.streetWorld !== 'undefined') G.streetWorld.shopOpen = true;
          tView.style.display = 'flex';
          sView.style.display = 'none';
          document.getElementById('pe-kicker').textContent = 'RELAWAN PENYEBERANGAN · RS MELATI';
          document.getElementById('pe-title').textContent = 'Atur Lalu Lintas Bersama Aiptu Hendra';

          trafficState.timer = 18.0;
          trafficState.crossed = 0;
          trafficState.target = 4;
          trafficState.stopActive = false;
          trafficState.honks = 0;
          trafficState.jamMeter = 0;
          trafficState.cars = [
            { x: 60, lane: 0, dir: 1, spd: 165, w: 62, col: '#E11D48', stopped: false },
            { x: 470, lane: 1, dir: -1, spd: 175, w: 66, col: '#0284C7', stopped: false }
          ];
          trafficState.peds = [
            { x: 268, y: 34, crossing: false, done: false, col: '#10B981' },
            { x: 292, y: 34, crossing: false, done: false, col: '#F59E0B' }
          ];
          trafficState.spawnCd = 1.2;
          trafficState.pedCd = 1.8;
          trafficState.lastMs = performance.now();

          syncWhistleBtn();
          modal.classList.add('open');
          if (typeof G.playTone === 'function') G.playTone(520, 0.07, 'sine', 0.05);
          rafId = requestAnimationFrame(loopTrafficMiniGame);
        }

        function syncWhistleBtn() {
          const btn = document.getElementById('pe-whistle-btn');
          if (!btn) return;
          btn.classList.toggle('is-stop', trafficState.stopActive);
          btn.textContent = trafficState.stopActive
            ? '🚦 LALU LINTAS BERHENTI · KLIK / [Spasi] UNTUK JALAN'
            : '📣 TIUP PELUIT: STOP MOBIL [Spasi]';
        }

        function toggleWhistle() {
          if (activeMini !== 'traffic') return;
          trafficState.stopActive = !trafficState.stopActive;
          syncWhistleBtn();
          if (typeof G.playTone === 'function') {
            G.playTone(trafficState.stopActive ? 1180 : 620, 0.09, 'triangle', 0.06);
          }
        }

        function loopTrafficMiniGame(nowMs) {
          if (activeMini !== 'traffic') return;
          const dt = Math.min(0.05, Math.max(0.001, (nowMs - trafficState.lastMs) / 1000));
          trafficState.lastMs = nowMs;

          trafficState.timer = Math.max(0, trafficState.timer - dt);

          // Spawn cars
          trafficState.spawnCd -= dt;
          if (trafficState.spawnCd <= 0 && trafficState.cars.length < 5) {
            const lane = Math.random() < 0.5 ? 0 : 1;
            const dir = lane === 0 ? 1 : -1;
            const sx = dir > 0 ? -75 : 635;
            const tooClose = trafficState.cars.some((c) => c.lane === lane && Math.abs(c.x - sx) < 120);
            if (!tooClose) {
              const cols = ['#E11D48', '#0284C7', '#D97706', '#4F46E5', '#475569'];
              trafficState.cars.push({
                x: sx, lane, dir,
                spd: 145 + Math.random() * 55,
                w: 58 + Math.random() * 14,
                col: cols[Math.floor(Math.random() * cols.length)],
                stopped: false
              });
              trafficState.spawnCd = 1.15 + Math.random() * 0.9;
            }
          }

          // Spawn waiting pedestrians up to remaining target
          const activePeds = trafficState.peds.filter((p) => !p.done).length;
          if (trafficState.crossed + activePeds < trafficState.target) {
            trafficState.pedCd -= dt;
            if (trafficState.pedCd <= 0) {
              const pCols = ['#10B981', '#F59E0B', '#EC4899', '#38BDF8'];
              trafficState.peds.push({
                x: 262 + (Math.random() * 36),
                y: 34,
                crossing: false,
                done: false,
                col: pCols[(trafficState.crossed + activePeds) % pCols.length]
              });
              trafficState.pedCd = 1.3;
            }
          }

          // Move cars (respect stop line at zebra cross x: 240..320)
          let stoppedCount = 0;
          for (let i = trafficState.cars.length - 1; i >= 0; i--) {
            const c = trafficState.cars[i];
            let mustStop = false;
            if (trafficState.stopActive) {
              if (c.dir > 0 && c.x + c.w >= 218 && c.x + c.w <= 246) mustStop = true;
              if (c.dir < 0 && c.x <= 342 && c.x >= 314) mustStop = true;
            }
            // Queue behind car ahead in same lane
            for (let j = 0; j < trafficState.cars.length; j++) {
              if (i === j) continue;
              const o = trafficState.cars[j];
              if (o.lane !== c.lane) continue;
              const gap = c.dir > 0 ? (o.x - (c.x + c.w)) : (c.x - (o.x + o.w));
              if (gap > -4 && gap < 18) { mustStop = true; break; }
            }
            c.stopped = mustStop;
            if (mustStop) {
              stoppedCount++;
            } else {
              c.x += c.dir * c.spd * dt;
            }
            if ((c.dir > 0 && c.x > 640) || (c.dir < 0 && c.x + c.w < -80)) {
              trafficState.cars.splice(i, 1);
            }
          }

          // Traffic jam / honk frustration meter when holding STOP too long
          if (trafficState.stopActive && stoppedCount > 0) {
            trafficState.jamMeter = Math.min(100, trafficState.jamMeter + dt * (11 + stoppedCount * 6));
            if (trafficState.jamMeter >= 100) {
              trafficState.jamMeter = 58;
              trafficState.honks++;
              trafficState.stopActive = false;
              syncWhistleBtn();
              if (typeof G.playTone === 'function') G.playTone(220, 0.14, 'sawtooth', 0.06);
            }
          } else {
            trafficState.jamMeter = Math.max(0, trafficState.jamMeter - dt * 22);
          }

          // Check if zebra cross lanes are clear of moving cars
          const carsInZebra = trafficState.cars.some((c) => c.x + c.w > 242 && c.x < 318);
          for (let i = 0; i < trafficState.peds.length; i++) {
            const p = trafficState.peds[i];
            if (p.done) continue;
            if (!p.crossing) {
              if (trafficState.stopActive && !carsInZebra) {
                p.crossing = true;
              }
            } else {
              p.y += 78 * dt;
              // Near-miss check if player released traffic while ped is still on asphalt (y: 66..184)
              if (p.y > 68 && p.y < 184) {
                const hitCar = trafficState.cars.some((c) => {
                  const cy = c.lane === 0 ? 100 : 158;
                  return Math.abs(p.y - cy) < 24 && p.x > c.x - 10 && p.x < c.x + c.w + 10;
                });
                if (hitCar) {
                  trafficState.honks++;
                  p.crossing = false;
                  p.y = 34; // safely steps back to sidewalk
                  if (typeof G.playTone === 'function') G.playTone(190, 0.16, 'sawtooth', 0.07);
                }
              }
              if (p.y >= 216) {
                p.done = true;
                trafficState.crossed++;
                if (typeof G.playTone === 'function') G.playTone(740, 0.08, 'triangle', 0.05);
              }
            }
          }

          // Update header chips
          const tEl = document.getElementById('pe-stat-timer');
          const pEl = document.getElementById('pe-stat-progress');
          const eEl = document.getElementById('pe-stat-extra');
          if (tEl) {
            tEl.textContent = `Waktu: ${trafficState.timer.toFixed(1)}d`;
            tEl.className = 'pe-stat-chip' + (trafficState.timer < 5 ? ' warn' : '');
          }
          if (pEl) pEl.textContent = `Warga Selamat: ${trafficState.crossed}/${trafficState.target}`;
          if (eEl) {
            eEl.textContent = `Macet: ${Math.round(trafficState.jamMeter)}% · Klakson: ${trafficState.honks}`;
            eEl.className = 'pe-stat-chip' + (trafficState.jamMeter > 70 || trafficState.honks > 0 ? ' warn' : ' good');
          }

          drawTrafficCanvas();

          if (trafficState.crossed >= trafficState.target || trafficState.timer <= 0) {
            finishTrafficMiniGame();
            return;
          }
          rafId = requestAnimationFrame(loopTrafficMiniGame);
        }

        function drawTrafficCanvas() {
          const cv = document.getElementById('pe-traffic-canvas');
          if (!cv) return;
          const ctx = cv.getContext('2d');
          const W = cv.width, H = cv.height;

          // Photorealistic top-down RS Melati asphalt road & zebra crossing background
          const bg = PE_IMGS.bgTrafficRoad;
          if (bg && bg.complete && bg.naturalWidth) {
            ctx.drawImage(bg, 0, 0, W, H);
          } else {
            ctx.fillStyle = '#334155';
            ctx.fillRect(0, 0, W, H);
          }

          // Subtle painted stop-line barrier indicator when whistle STOP is active
          ctx.save();
          if (trafficState.stopActive) {
            ctx.fillStyle = 'rgba(239, 68, 68, 0.88)';
            ctx.shadowColor = 'rgba(239, 68, 68, 0.75)';
            ctx.shadowBlur = 10;
            ctx.fillRect(222, 42, 6, 82);
            ctx.fillRect(334, 126, 6, 82);
          } else {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
            ctx.fillRect(222, 42, 4, 82);
            ctx.fillRect(334, 126, 4, 82);
          }
          ctx.restore();

          // Vehicles (photorealistic top-down car & scooter sprites with soft ground shadows)
          const nowSec = performance.now() * 0.001;
          for (let i = 0; i < trafficState.cars.length; i++) {
            const c = trafficState.cars[i];
            const isMotor = (i % 2 === 1);
            const img = isMotor ? PE_IMGS.vehMotor : PE_IMGS.vehMobil;
            const cy = c.lane === 0 ? 84 : 164;
            const drawW = isMotor ? 56 : Math.max(84, c.w * 1.28);
            const drawH = (img && img.naturalWidth) ? drawW * (img.naturalHeight / img.naturalWidth) : (isMotor ? 24 : 42);
            const cx = c.x + c.w * 0.5;

            ctx.save();
            ctx.translate(cx, cy);
            // Soft directional drop shadow
            ctx.fillStyle = 'rgba(10, 12, 16, 0.34)';
            ctx.beginPath();
            ctx.ellipse(3, 6, drawW * 0.46, drawH * 0.48, 0, 0, Math.PI * 2);
            ctx.fill();

            if (c.dir < 0) ctx.rotate(Math.PI);
            if (img && img.complete && img.naturalWidth) {
              ctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
            } else {
              ctx.fillStyle = c.col;
              ctx.fillRect(-drawW * 0.5, -drawH * 0.5, drawW, drawH);
            }
            // Subtle warm red brake-light glow when stopped
            if (c.stopped) {
              ctx.fillStyle = 'rgba(255, 48, 48, 0.92)';
              ctx.shadowColor = 'rgba(255, 40, 40, 0.9)';
              ctx.shadowBlur = 10;
              ctx.fillRect(-drawW * 0.48, -drawH * 0.34, 4, 6);
              ctx.fillRect(-drawW * 0.48, drawH * 0.22, 4, 6);
            }
            ctx.restore();
          }

          // Pedestrians crossing zebra (photorealistic top-down civilian sprite)
          const pedImg = PE_IMGS.pedWarga;
          for (let i = 0; i < trafficState.peds.length; i++) {
            const p = trafficState.peds[i];
            if (p.done) continue;
            const sway = p.crossing ? Math.sin(nowSec * 9.5 + i * 2) * 0.08 : 0;
            const pw = 24;
            const ph = (pedImg && pedImg.naturalWidth) ? pw * (pedImg.naturalHeight / pedImg.naturalWidth) : 34;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.fillStyle = 'rgba(10, 12, 16, 0.30)';
            ctx.beginPath();
            ctx.ellipse(2, 5, 11, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.rotate(Math.PI + sway); // facing downward across the street
            if (pedImg && pedImg.complete && pedImg.naturalWidth) {
              ctx.drawImage(pedImg, -pw * 0.5, -ph * 0.5, pw, ph);
            } else {
              ctx.fillStyle = p.col;
              ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
          }

          // Clean frosted traffic jam gauge bottom-right
          ctx.save();
          ctx.fillStyle = 'rgba(24, 17, 12, 0.80)';
          ctx.beginPath();
          ctx.roundRect(W - 154, H - 38, 142, 28, 8);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.16)';
          ctx.fillRect(W - 146, H - 20, 126, 6);
          ctx.fillStyle = trafficState.jamMeter > 70 ? '#EF4444' : '#F5C451';
          ctx.fillRect(W - 146, H - 20, (126 * Math.min(100, trafficState.jamMeter)) / 100, 6);
          ctx.fillStyle = '#FFF8E7';
          ctx.font = '800 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText('KEMACETAN ' + Math.round(trafficState.jamMeter) + '%', W - 146, H - 25);
          ctx.restore();
        }

        function finishTrafficMiniGame() {
          const crossed = trafficState.crossed;
          const perfect = crossed >= trafficState.target && trafficState.honks === 0;
          closeMiniModal();
          if (crossed >= trafficState.target) {
            const pay = perfect ? 28000 : 22000;
            rewardFinish({
              energyCost: 10,
              money: pay,
              mood: 10,
              heatDelta: -1,
              npcId: 'hendra',
              affinity: 2,
              toast: perfect
                ? `Sempurna tanpa klakson! Aiptu Hendra beri +Rp 28.000, Heat -1 & Akrab +2!`
                : `4 warga menyeberang selamat! Aiptu Hendra beri +Rp 22.000, Heat -1 & Akrab +2!`
            });
          } else {
            const partial = crossed * 5000;
            rewardFinish({
              energyCost: 8,
              money: partial,
              mood: 4,
              npcId: 'hendra',
              affinity: 1,
              toast: `Waktu habis (${crossed}/4 warga menyeberang). Dapat uang terima kasih +Rp ${partial.toLocaleString('id-ID')}.`
            });
          }
        }

        // -----------------------------------------------------------------------
        // MINI-GAME 2: SORTIR RAK WARUNG MADURA (evt_warung)
        // -----------------------------------------------------------------------
        const PE_ASSETS = {
          bgWarungRak: './game-assets/images/img_0a212da3086364.webp',
          bgTrafficRoad: './game-assets/images/img_94c91ffdbe4fff.webp',
          itemMi: './game-assets/images/img_7c92c0797421d8.webp',
          itemKopi: './game-assets/images/img_171c1cde35c530.webp',
          itemBumbu: './game-assets/images/img_f2c920f6e7da76.webp',
          vehMotor: './game-assets/images/img_e47cecf27c26d4.webp',
          vehMobil: './game-assets/images/img_09e820ccbb9703.webp',
          pedWarga: './game-assets/images/img_e609fc44eb7457.webp'
        };
        const PE_IMGS = {};
        Object.keys(PE_ASSETS).forEach((k) => {
          const im = new Image();
          im.src = PE_ASSETS[k];
          PE_IMGS[k] = im;
        });
        const SORT_ITEMS = [
          { name: 'Mi Goreng Spesial', shelf: 'mie', imgKey: 'itemMi' },
          { name: 'Mi Instan Kuah', shelf: 'mie', imgKey: 'itemMi' },
          { name: 'Mi Pedas Jumbo', shelf: 'mie', imgKey: 'itemMi' },
          { name: 'Kecap Manis Botol', shelf: 'kopi', imgKey: 'itemBumbu' },
          { name: 'Saus Sambal Warung', shelf: 'kopi', imgKey: 'itemBumbu' },
          { name: 'Bumbu Kecap Spesial', shelf: 'kopi', imgKey: 'itemBumbu' },
          { name: 'Es Teh Botol Dingin', shelf: 'minum', imgKey: 'itemKopi' },
          { name: 'Teh Melati Dingin', shelf: 'minum', imgKey: 'itemKopi' },
          { name: 'Minuman Botol Segar', shelf: 'minum', imgKey: 'itemKopi' }
        ];
        const sortirState = {
          timer: 15.0,
          score: 0,
          target: 10,
          combo: 0,
          queue: [],
          lastMs: 0
        };

        function randomSortItem() {
          return SORT_ITEMS[Math.floor(Math.random() * SORT_ITEMS.length)];
        }

        function startSortirMiniGame() {
          const modal = document.getElementById('playable-event-modal');
          const tView = document.getElementById('pe-traffic-view');
          const sView = document.getElementById('pe-sortir-view');
          if (!modal || !tView || !sView) return;
          activeMini = 'sortir';
          const _v20Ic = document.getElementById('v20-pe-head-ic');
          if (_v20Ic) {
            _v20Ic.className = 'v20-pe-head-ic is-amber';
            _v20Ic.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 8.5 12 3 3 8.5v7L12 21l9-5.5v-7zm-9-3.2 6.4 3.9L12 13.1 5.6 9.2 12 5.3zM5 11.1l6 3.7v4.1l-6-3.7v-4.1zm14 4.1-6 3.7v-4.1l6-3.7v4.1z"/></svg>';
          }
          if (typeof G.streetWorld !== 'undefined') G.streetWorld.shopOpen = true;
          tView.style.display = 'none';
          sView.style.display = 'flex';
          document.getElementById('pe-kicker').textContent = 'BANTU PAK WARUNG · WARUNG MADURA 24J';
          document.getElementById('pe-title').textContent = 'Sortir Cepat Kardus Stok Rak';

          sortirState.timer = 15.0;
          sortirState.score = 0;
          sortirState.target = 10;
          sortirState.combo = 0;
          sortirState.queue = [randomSortItem(), randomSortItem(), randomSortItem()];
          sortirState.lastMs = performance.now();

          renderSortirStage();
          modal.classList.add('open');
          if (typeof G.playTone === 'function') G.playTone(520, 0.07, 'sine', 0.05);
          rafId = requestAnimationFrame(loopSortirMiniGame);
        }

        function renderSortirStage() {
          const stage = document.getElementById('pe-sort-stage');
          if (stage && !stage.dataset.bgReady) {
            stage.style.backgroundImage = `url("${PE_ASSETS.bgWarungRak}")`;
            stage.dataset.bgReady = '1';
          }
          const cur = sortirState.queue[0];
          const nxt = sortirState.queue[1];
          const ic = document.getElementById('pe-sort-icon');
          const nm = document.getElementById('pe-sort-name');
          const nx = document.getElementById('pe-sort-next');
          if (ic && cur) {
            ic.innerHTML = `<img src="${PE_ASSETS[cur.imgKey]}" alt="">`;
            ic.style.transform = 'scale(0.86)';
            requestAnimationFrame(() => { ic.style.transform = 'scale(1)'; });
          }
          if (nm && cur) nm.textContent = cur.name;
          if (nx && nxt) nx.innerHTML = `<img src="${PE_ASSETS[nxt.imgKey]}" alt=""><span>Berikutnya: ${nxt.name}</span>`;

          const pEl = document.getElementById('pe-stat-progress');
          const eEl = document.getElementById('pe-stat-extra');
          if (pEl) pEl.textContent = `Benar: ${sortirState.score} (Target ${sortirState.target})`;
          if (eEl) {
            eEl.textContent = sortirState.score >= 15 ? `Combo ${sortirState.combo}× · BONUS +1 MI!` : `Combo: ${sortirState.combo}×`;
            eEl.className = 'pe-stat-chip' + (sortirState.score >= 10 ? ' good' : '');
          }
        }

        function handleSortChoice(shelf) {
          if (activeMini !== 'sortir') return;
          const cur = sortirState.queue[0];
          const stage = document.getElementById('pe-sort-stage');
          if (!cur) return;
          if (cur.shelf === shelf) {
            sortirState.score++;
            sortirState.combo++;
            sortirState.queue.shift();
            sortirState.queue.push(randomSortItem());
            if (stage) {
              stage.classList.remove('shake', 'flash-ok');
              void stage.offsetWidth;
              stage.classList.add('flash-ok');
            }
            if (typeof G.playTone === 'function') G.playTone(560 + Math.min(280, sortirState.combo * 24), 0.06, 'triangle', 0.05);
          } else {
            sortirState.combo = 0;
            sortirState.timer = Math.max(0.2, sortirState.timer - 1.5);
            if (stage) {
              stage.classList.remove('shake', 'flash-ok');
              void stage.offsetWidth;
              stage.classList.add('shake');
            }
            if (typeof G.playTone === 'function') G.playTone(185, 0.12, 'sawtooth', 0.06);
          }
          renderSortirStage();
        }

        function loopSortirMiniGame(nowMs) {
          if (activeMini !== 'sortir') return;
          const dt = Math.min(0.05, Math.max(0.001, (nowMs - sortirState.lastMs) / 1000));
          sortirState.lastMs = nowMs;
          sortirState.timer = Math.max(0, sortirState.timer - dt);

          const tEl = document.getElementById('pe-stat-timer');
          if (tEl) {
            tEl.textContent = `Waktu: ${sortirState.timer.toFixed(1)}d`;
            tEl.className = 'pe-stat-chip' + (sortirState.timer < 4 ? ' warn' : '');
          }
          if (sortirState.timer <= 0) {
            finishSortirMiniGame();
            return;
          }
          rafId = requestAnimationFrame(loopSortirMiniGame);
        }

        function finishSortirMiniGame() {
          const sc = sortirState.score;
          closeMiniModal();
          if (sc >= 15) {
            rewardFinish({
              energyCost: 12,
              money: 25000,
              mood: 8,
              mie: 1,
              npcId: 'warung',
              affinity: 2,
              toast: `Cepat banget (${sc} item)! Pak Warung kasih +Rp 25.000, +1 Mi Instan & Akrab +2!`
            });
          } else if (sc >= 10) {
            rewardFinish({
              energyCost: 12,
              money: 20000,
              mood: 5,
              npcId: 'warung',
              affinity: 2,
              toast: `Rak Warung rapi (${sc} item)! Dapat +Rp 20.000 & Akrab Pak Warung +2!`
            });
          } else {
            const partial = sc * 1500;
            rewardFinish({
              energyCost: 8,
              money: partial,
              npcId: 'warung',
              affinity: 1,
              toast: `Baru tersortir ${sc}/10 item. Pak Warung tetap kasih +Rp ${partial.toLocaleString('id-ID')}.`
            });
          }
        }

        // -----------------------------------------------------------------------
        // LIVE STREET RUNS: ANTAR BAKSO (evt_bakso) & RESCUE HUJAN (evt_hujan_halte)
        // -----------------------------------------------------------------------
        function startLiveStreetRun(eventId) {
          const meta = EVENT_META[eventId];
          if (!meta) return;
          liveRun = {
            eventId,
            kind: meta.kind,
            timer: 45.0,
            maxTimer: 45.0,
            integrity: 100,
            dropoffId: meta.dropoffLandmarkId,
            dropoffZone: meta.dropoffZone,
            bumpCd: 0
          };
          syncLiveHud();
          if (typeof G.showToast === 'function') {
            G.showToast(meta.kind === 'bakso_run'
              ? '2 mangkuk bakso panas di tangan! Antar ke Polsek Melati (Zona 3) — pelan di polisi tidur!'
              : 'Warga naik! Segera antar ke Kos Melati (Zona 1) sebelum kehujanan!');
          }
          if (typeof G.playTone === 'function') G.playTone(587.33, 0.08, 'triangle', 0.06);
        }

        function completeLiveStreetRun() {
          if (!liveRun) return;
          const run = liveRun;
          liveRun = null;
          syncLiveHud();
          if (run.kind === 'bakso_run') {
            const hotBonus = run.integrity >= 85 ? 6000 : 0;
            const total = 24000 + hotBonus;
            rewardFinish({
              energyCost: 8,
              money: total,
              mood: 10,
              npcId: 'joko',
              affinity: 2,
              toast: hotBonus > 0
                ? `Bakso sampai masih panas (${Math.round(run.integrity)}%)! +Rp 30.000 & Akrab Mas Joko +2!`
                : `Pesanan bakso sampai di Polsek! +Rp 24.000 & Akrab Mas Joko +2!`
            });
          } else if (run.kind === 'rain_rescue') {
            const v = (window.ShowroomSystem && window.ShowroomSystem.getActiveVehicle) ? window.ShowroomSystem.getActiveVehicle() : null;
            const inCar = !!(v && v.isCar && typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.mode === 'bike');
            const pay = inCar ? 48000 : 32000;
            rewardFinish({
              energyCost: 10,
              money: pay,
              mood: 15,
              npcId: 'sari',
              affinity: 2,
              toast: inCar
                ? `Penumpang aman & kering di KosCar! +Rp 48.000, Mood +15 & Akrab dr. Sari +2!`
                : `Penumpang selamat sampai Kos Melati! +Rp 32.000, Mood +15 & Akrab dr. Sari +2!`
            });
          }
        }

        function cancelLive(silent) {
          if (!liveRun) return;
          liveRun = null;
          syncLiveHud();
          if (!silent && typeof G.showToast === 'function') G.showToast('Misi event jalanan dibatalkan.');
        }

        function syncLiveHud() {
          const hud = document.getElementById('evt-live-hud');
          if (!hud) return;
          const in2d = (typeof G.streetMap2DState !== 'undefined' && G.streetMap2DState.open && !(typeof G.streetWorld !== 'undefined' && G.streetWorld.shopOpen));
          if (!liveRun || !in2d) {
            hud.classList.remove('show');
            return;
          }
          hud.classList.add('show');
          const tag = document.getElementById('evt-live-tag');
          const txt = document.getElementById('evt-live-txt');
          const tmr = document.getElementById('evt-live-timer');
          const mw = document.getElementById('evt-live-meter-wrap');
          const bf = document.getElementById('evt-live-bar-fill');
          const pct = document.getElementById('evt-live-pct');
          if (tag) tag.textContent = liveRun.kind === 'bakso_run' ? 'ANTAR BAKSO' : 'RESCUE HUJAN';
          if (txt) txt.textContent = liveRun.kind === 'bakso_run' ? 'Ke Polsek Melati (Zona 3)' : 'Ke Kos Melati (Zona 1)';
          if (tmr) tmr.textContent = `${Math.ceil(liveRun.timer)}d`;
          if (mw) mw.classList.toggle('show', liveRun.kind === 'bakso_run');
          if (bf && liveRun.kind === 'bakso_run') {
            const p = Math.round(liveRun.integrity);
            bf.style.width = `${p}%`;
            bf.style.background = p < 60 ? '#EF4444' : (p < 85 ? '#F59E0B' : '#22C55E');
            if (pct) pct.textContent = `${p}%`;
          }
        }

        // -----------------------------------------------------------------------
        // NAVIGATION, PROXIMITY ACTION PILL, KEY-E, & PHYSICAL STREET SPRITES
        // -----------------------------------------------------------------------
        function isNearLandmark(smState, landmarks, lmId) {
          const lm = landmarks && landmarks[lmId];
          if (!lm || !smState) return false;
          return lm.zone === smState.currentZone && Math.abs(smState.worldX - lm.worldX) <= 165;
        }

        function launchEventAction(evId) {
          const meta = EVENT_META[evId];
          if (!meta) return false;
          if (meta.kind === 'traffic') { startTrafficMiniGame(); return true; }
          if (meta.kind === 'sortir') { startSortirMiniGame(); return true; }
          if (meta.kind === 'bakso_run' || meta.kind === 'rain_rescue') { startLiveStreetRun(evId); return true; }
          return false;
        }

        function startOrNavigate(evId) {
          const meta = EVENT_META[evId];
          if (!meta) return;
          if (typeof G.streetMap2DState === 'undefined' || !G.streetMap2DState.open) {
            if (typeof G.showToast === 'function') G.showToast(`Ke Jalan Melati → ${meta.locationText}`);
            return;
          }
          if (isNearLandmark(G.streetMap2DState, G.STREET_MAP_2D_LANDMARKS, meta.landmarkId)) {
            launchEventAction(evId);
            return;
          }
          pendingAutoStartId = evId;
          if (typeof G.navigateStreetMap2D === 'function') {
            G.navigateStreetMap2D(meta.landmarkId);
          }
          if (typeof G.showToast === 'function') {
            G.showToast(`Menuju ${meta.locationText} [E]`);
          }
        }

        function tryKeyE(smState, landmarks) {
          if (liveRun) {
            if (isNearLandmark(smState, landmarks, liveRun.dropoffId)) {
              completeLiveStreetRun();
              return true;
            }
            return false;
          }
          const evId = getActiveEventId();
          const meta = evId && EVENT_META[evId];
          if (meta && isNearLandmark(smState, landmarks, meta.landmarkId)) {
            pendingAutoStartId = null;
            return launchEventAction(evId);
          }
          return false;
        }

        function tick(dt, smState, landmarks) {
          const safeDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
          // Auto-start if user clicked "Datangi Lokasi" and just arrived
          if (pendingAutoStartId && smState && smState.open && !smState.moving && !smState.zoneTransitioning) {
            const meta = EVENT_META[pendingAutoStartId];
            if (meta && isNearLandmark(smState, landmarks, meta.landmarkId) && getActiveEventId() === pendingAutoStartId) {
              const idToRun = pendingAutoStartId;
              pendingAutoStartId = null;
              launchEventAction(idToRun);
              return;
            }
          }

          if (liveRun && smState && smState.open && !(typeof G.streetWorld !== 'undefined' && G.streetWorld.shopOpen)) {
            liveRun.timer -= safeDt;
            if (liveRun.bumpCd > 0) liveRun.bumpCd = Math.max(0, liveRun.bumpCd - safeDt);
            if (liveRun.kind === 'bakso_run') {
              liveRun.integrity = Math.max(40, liveRun.integrity - safeDt * 0.45);
              if (smState.mode === 'bike' && liveRun.bumpCd <= 0 && Math.abs(smState.velX || 0) > 235) {
                for (let i = 0; i < SPEED_BUMPS.length; i++) {
                  if (Math.abs(smState.worldX - SPEED_BUMPS[i]) < 24) {
                    liveRun.bumpCd = 1.25;
                    liveRun.integrity = Math.max(35, liveRun.integrity - 14);
                    if (typeof G.showToast === 'function') G.showToast('Pelan! Kuah bakso hampir tumpah');
                    if (typeof G.playTone === 'function') G.playTone(150, 0.09, 'sawtooth', 0.05);
                    break;
                  }
                }
              }
            }
            if (liveRun.timer <= 0) {
              liveRun = null;
              clearActiveEvent();
              if (typeof G.showToast === 'function') G.showToast('Waktu event habis');
            }
          }
          syncLiveHud();

          // Contextual bottom-center action pill (NOT floating world-space badge)
          const pill = document.getElementById('evt-action-pill');
          if (pill) {
            const in2d = smState && smState.open && !(typeof G.streetWorld !== 'undefined' && G.streetWorld.shopOpen) && !activeMini;
            let showTxt = '';
            if (in2d && liveRun && isNearLandmark(smState, landmarks, liveRun.dropoffId)) {
              showTxt = liveRun.kind === 'bakso_run'
                ? '[E] Serahkan 2 Mangkuk Bakso ke Polsek'
                : '[E] Turunkan Penumpang di Kos Melati';
            } else if (in2d && !liveRun) {
              const evId = getActiveEventId();
              const meta = evId && EVENT_META[evId];
              if (meta && isNearLandmark(smState, landmarks, meta.landmarkId)) {
                showTxt = meta.nearPrompt;
              }
            }
            if (showTxt) {
              pill.textContent = showTxt;
              pill.classList.add('show');
            } else {
              pill.classList.remove('show');
            }
          }
        }

        function drawStreetLayer(ctx, W, H, z, bikeRoadY, sidewalkBaseY, curbTopY, scaleFactor, timeSec, landmarks, smState) {
          // 1. Speed bumps during live Bakso delivery run
          if (liveRun && liveRun.kind === 'bakso_run') {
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

          // 2. Physical stranded passenger standing at RS Melati sidewalk during evt_hujan_halte (before pickup)
          const evId = getActiveEventId();
          if (evId === 'evt_hujan_halte' && !liveRun && z === 2 && rainPassengerImg) {
            const lm = landmarks && landmarks.rs_melati;
            if (lm) {
              const s = scaleFactor;
              const wx = ((lm.worldX + 92) / 1280) * W;
              const wy = Math.min(curbTopY - 2, sidewalkBaseY + 1);
              const ch = 92 * s;
              const cw = rainPassengerImg.width * (ch / rainPassengerImg.height);
              ctx.save();
              if (typeof G._drawSm2dRealisticCharShadow === 'function') {
                G._drawSm2dRealisticCharShadow(ctx, rainPassengerImg, wx, wy, cw, ch, 1, 13.5 * s, s, 'siang', false);
              }
              ctx.translate(wx, wy);
              ctx.scale(1, 1 + Math.sin(timeSec * 2.4) * 0.008);
              ctx.drawImage(rainPassengerImg, -cw * 0.5, -ch, cw, ch);
              ctx.restore();
            }
          }
        }

        // Bind DOM controls & keyboard shortcuts inside mini-game modal
        const closeBtn = document.getElementById('pe-close-btn');
        if (closeBtn) closeBtn.addEventListener('click', closeMiniModal);
        const whistleBtn = document.getElementById('pe-whistle-btn');
        if (whistleBtn) whistleBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); toggleWhistle(); }, { passive: false });
        const tCanvas = document.getElementById('pe-traffic-canvas');
        if (tCanvas) tCanvas.addEventListener('pointerdown', (e) => { e.preventDefault(); toggleWhistle(); }, { passive: false });
        document.querySelectorAll('.pe-shelf-btn').forEach((btn) => {
          btn.addEventListener('pointerdown', (e) => { e.preventDefault(); handleSortChoice(btn.getAttribute('data-shelf')); }, { passive: false });
        });
        const liveCancelBtn = document.getElementById('evt-live-cancel');
        if (liveCancelBtn) liveCancelBtn.addEventListener('click', () => cancelLive(false));
        const actPill = document.getElementById('evt-action-pill');
        if (actPill) actPill.addEventListener('click', (e) => {
          e.stopPropagation();
          if (typeof G.streetMap2DState !== 'undefined') tryKeyE(G.streetMap2DState, G.STREET_MAP_2D_LANDMARKS);
        });

        window.addEventListener('keydown', (e) => {
          if (!activeMini) return;
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopImmediatePropagation();
            closeMiniModal();
            return;
          }
          if (activeMini === 'traffic' && (e.code === 'Space' || e.key === ' ')) {
            e.preventDefault();
            e.stopImmediatePropagation();
            toggleWhistle();
          } else if (activeMini === 'sortir') {
            if (e.key === '1') { e.preventDefault(); e.stopImmediatePropagation(); handleSortChoice('mie'); }
            else if (e.key === '2') { e.preventDefault(); e.stopImmediatePropagation(); handleSortChoice('kopi'); }
            else if (e.key === '3') { e.preventDefault(); e.stopImmediatePropagation(); handleSortChoice('minum'); }
          }
        });

        window.PlayableEventsSystem = {
          // Disabled temporarily for clean redesign (keep no-op API so street renderer never errors)
          getMeta: () => null,
          startOrNavigate: () => false,
          tryKeyE: () => false,
          tick: () => {},
          drawStreetLayer: () => {},
          cancelLive: () => {}
        };
        const _liveHudOff = document.getElementById('evt-live-hud');
        if (_liveHudOff) _liveHudOff.classList.remove('show');
        const _actPillOff = document.getElementById('evt-action-pill');
        if (_actPillOff) _actPillOff.classList.remove('show');
      })();
      // === END v16.70 PLAYABLE EVENTS BATCH 1 ===

      // === v16.89 -> v20.6 SIDEWALK LIFE PACK (ZONA 2, 3, 4 & 5) ===
      window.SidewalkLifeSystem = (() => {
        const URIS = {
          ojolZ2: './game-assets/images/img_64488dbb1c1583.webp',
          ojolZ3: './game-assets/images/img_158faebe65a949.webp',
          kucingZ2: './game-assets/images/img_00167935592259.webp',
          starlingZ3: './game-assets/images/img_d6864123915fe0.webp',
          polsekGuardZ3: './game-assets/images/img_b095533a2aad77.webp',
          // Zona 4/5 (id: 3 · Pasar & Bank)
          pedagangPasarZ4: './game-assets/images/z4_pedagang_pasar.webp',
          pembeliMmZ4: './game-assets/images/z4_pembeli_mm.webp',
          satpamBankZ4: './game-assets/images/z4_satpam_bank.webp',
          kucingZ4: './game-assets/images/img_00167935592259.webp',
          paxIbuZ4: './game-assets/images/angkot_pax_ibu.webp',
          paxPelajarZ4: './game-assets/images/angkot_pax_pelajar.webp',
          paxKaryawanZ4: './game-assets/images/angkot_pax_karyawan.webp',
          // Zona 5/5 (id: 4 · SPBU & Drag)
          operatorSpbuZ5: './game-assets/images/z5_operator_spbu.webp',
          ojolZ5: './game-assets/images/img_64488dbb1c1583.webp',
          jokiDragZ5: './game-assets/images/z5_joki_drag.webp',
          mekanikDragZ5: './game-assets/images/z5_mekanik_drag.webp'
        };
        const IMGS = {};
        let preloaded = false;
        let lastCatPetDay = -1;
        let lastChatAt = {};
        let quoteIdx = {};

        const SPOTS = [
          // Zona 2/5 (id: 1: Niaga & Bengkel)
          {
            id: 'kucingZ2', zone: 1, xNorm: 438 / 1280, targetH: 20, yShift: -12,
            shadowScale: 0.88, breathe: 0.025, breatheSpeed: 1.4, interactDist: 62,
            type: 'cat'
          },
          {
            id: 'ojolZ2', zone: 1, xNorm: 842 / 1280, targetH: 81, yShift: -14,
            shadowScale: 0.82, breathe: 0.007, breatheSpeed: 1.9, interactDist: 72,
            type: 'chat', isBike: true, hideAtNight: true,
            quotes: [
              'Ojol: "Sepi-sepi gini enak ngopi dulu, Bang."',
              'Ojol: "Tadi dapet orderan jauh sampai RS Melati nih."',
              'Ojol: "Lagi nunggu bunyi orderan, mampir bentar depan Bengkel."',
              'Ojol: "Semangat nariknya ya, Mas!"'
            ]
          },
          // Zona 3/5 (id: 2: Jalan Raya Melati)
          {
            id: 'starlingZ3', zone: 2, xNorm: 445 / 1280, targetH: 72, yShift: -13,
            shadowScale: 0.80, breathe: 0.0, breatheSpeed: 0, interactDist: 70,
            type: 'starling', isBike: true, hideAtNight: true
          },
          {
            id: 'polsekGuardZ3', zone: 2, xNorm: 552 / 1280, targetH: 91, yShift: -6,
            shadowScale: 0.65, breathe: 0.008, breatheSpeed: 1.6, interactDist: 60,
            type: 'guard', alwaysOpen: true,
            quotes: [
              'Petugas Polsek: "Situasi Jalan Raya Melati aman terkendali, Mas."',
              'Petugas Polsek: "Hati-hati di jalan, jangan lupa pakai helm ya."',
              'Petugas Polsek: "Butuh SKCK atau lapor kehilangan? Langsung masuk aja."'
            ]
          },
          {
            id: 'ojolZ3', zone: 2, xNorm: 862 / 1280, targetH: 81, yShift: -14,
            shadowScale: 0.82, breathe: 0.007, breatheSpeed: 1.75, interactDist: 72,
            type: 'chat', isBike: true,
            quotes: [
              'Ojol: "Nunggu orderan pulang kerja nih, sambil ngopi es."',
              'Ojol: "Pas hujan tadi rame banget di depan RS Melati."',
              'Ojol: "Motor putih enaknya irit buat muter-muter zona."',
              'Ojol: "Kalau jalanan licin, pelan-pelan aja ya, Bang."'
            ]
          },
          // Zona 4/5 (id: 3: Pasar & Bank)
          {
            id: 'pedagangPasarZ4', zone: 3, xNorm: 0.165, targetH: 79, yShift: -18,
            shadowScale: 0.64, breathe: 0.008, breatheSpeed: 1.7, interactDist: 76,
            type: 'chat', landmark: 'pasar',
            quotes: [
              'Ibu Pasar: "Sayur segar, ayam, tahu tempe — siap dimasak di kos!"',
              'Ibu Pasar: "Pasar cuma terima Tunai ya, Bang. Tarik dulu di Bank sebelah."',
              'Ibu Pasar: "Buka dari subuh jam 05:00 sampai jam 14:00 aja."'
            ]
          },
          {
            id: 'pembeliMmZ4', zone: 3, xNorm: 0.340, targetH: 85, yShift: -11,
            shadowScale: 0.62, breathe: 0.007, breatheSpeed: 1.85, interactDist: 68,
            type: 'chat', hideAtNight: true,
            quotes: [
              'Pembeli: "Enak di Minimarket bisa QRIS, nggak repot cari kembalian."',
              'Pembeli: "Tarik di ATM Minimarket kena admin Rp 3.500, di Bank gratis."',
              'Pembeli: "Lagi butuh bekal cepet? Ambil sandwich atau kopi kaleng."'
            ]
          },
          {
            id: 'kucingZ4', zone: 3, xNorm: 0.520, targetH: 20, yShift: -9,
            shadowScale: 0.88, breathe: 0.025, breatheSpeed: 1.35, interactDist: 60,
            type: 'cat'
          },
          {
            id: 'satpamBankZ4', zone: 3, xNorm: 0.590, targetH: 88, yShift: -11,
            shadowScale: 0.64, breathe: 0.007, breatheSpeed: 1.55, interactDist: 68,
            type: 'guard', landmark: 'bank',
            quotes: [
              'Satpam Bank: "Selamat datang di Bank Melati, buka 08:00–15:00."',
              'Satpam Bank: "Tarik dan setor tunai di sini gratis admin Rp 0."',
              'Satpam Bank: "Saldo di Bank & Deposito aman dari risiko jalanan."'
            ]
          },
          {
            id: 'paxIbuZ4', zone: 3, xNorm: 0.812, targetH: 80, yShift: -18,
            shadowScale: 0.62, breathe: 0.008, breatheSpeed: 1.65, interactDist: 64,
            type: 'chat', landmark: 'pangkalan_angkot',
            quotes: [
              'Ibu: "Nunggu Angkot 04 nih, belanjaan pasar lumayan berat."',
              'Ibu: "Kalau Bang udah punya Angkot 04, ayo narik penumpang di sini!"'
            ]
          },
          {
            id: 'paxPelajarZ4', zone: 3, xNorm: 0.865, targetH: 81, yShift: -18,
            shadowScale: 0.62, breathe: 0.008, breatheSpeed: 1.9, interactDist: 64,
            type: 'chat', landmark: 'pangkalan_angkot',
            quotes: [
              'Pelajar: "Rute ke Kos Melati cepet banget naik Angkot 04."',
              'Pelajar: "Ongkos angkot dibayar Tunai langsung ke supirnya, Bang."'
            ]
          },
          {
            id: 'paxKaryawanZ4', zone: 3, xNorm: 0.916, targetH: 82, yShift: -18,
            shadowScale: 0.62, breathe: 0.007, breatheSpeed: 1.75, interactDist: 64,
            type: 'chat', landmark: 'pangkalan_angkot',
            quotes: [
              'Karyawan: "Pagi-sore rute Terminal Kota paling rame penumpangnya."',
              'Karyawan: "Hati-hati macet di depan pasar jam berangkat kerja."'
            ]
          },
          // Zona 5/5 (id: 4: SPBU & Drag)
          {
            id: 'ojolZ5', zone: 4, xNorm: 0.145, targetH: 76, yShift: -20,
            shadowScale: 0.82, breathe: 0.007, breatheSpeed: 1.85, interactDist: 72,
            type: 'chat', isBike: true, hideAtNight: true,
            quotes: [
              'Ojol: "Mampir isi bensin dulu sebelum narik jauh ke Zona 1."',
              'Ojol: "Pertamax lebih irit 2× dan bikin tarikan drag makin enteng."',
              'Ojol: "SPBU Melati buka 24 jam, bisa Tunai atau QRIS."'
            ]
          },
          {
            id: 'operatorSpbuZ5', zone: 4, xNorm: 0.246, targetH: 77, yShift: -28,
            shadowScale: 0.64, breathe: 0.007, breatheSpeed: 1.6, interactDist: 76,
            type: 'guard', alwaysOpen: true,
            quotes: [
              'Operator SPBU: "Mulai dari nol ya, Bang. Pertalite atau Pertamax?"',
              'Operator SPBU: "Pertalite 5%/map, Pertamax hemat 2,5%/map +6% Drag."',
              'Operator SPBU: "Siap melayani 24 jam, Tunai atau Scan QRIS."'
            ]
          },
          {
            id: 'jokiDragZ5', zone: 4, xNorm: 0.625, targetH: 84, yShift: -17,
            shadowScale: 0.64, breathe: 0.008, breatheSpeed: 1.7, interactDist: 72,
            type: 'chat', landmark: 'drag_paddock',
            quotes: [
              'Joki Drag: "Arena Drag resmi bebas polisi (0 Heat), buka 10:00–22:00."',
              'Joki Drag: "Kuota resmi 3×/hari. Shift pas di 78–89% RPM biar ngacir!"',
              'Joki Drag: "Awas False Start kena penalti 0,85 detik."'
            ]
          },
          {
            id: 'mekanikDragZ5', zone: 4, xNorm: 0.820, targetH: 82, yShift: -21,
            shadowScale: 0.64, breathe: 0.008, breatheSpeed: 1.8, interactDist: 72,
            type: 'chat', landmark: 'drag_paddock',
            quotes: [
              'Mekanik Paddock: "Upgrade Bore Up & part di Bengkel Jaya tersimpan per motor."',
              'Mekanik Paddock: "Lawan LV 4–6 wajib minimal Bore Up Stage 3–4 + Pertamax."',
              'Mekanik Paddock: "Hadiah balap resmi langsung masuk saldo Bank."'
            ]
          }
        ];

        // Grounded parked vehicle props (strictly lights OFF per AGENTS.md #44)
        const PARKED_PROPS = [
          // Zona 4/5: Angkot 04 ngetem on road shoulder right in front of Pangkalan Angkot 04
          { id: 'angkotParkZ4', kind: 'angkot', zone: 3, xNorm: 0.872, widthPx: 142, dir: -1, yAnchor: 'curb', yOffset: 6, landmark: 'pangkalan_angkot' }
        ];

        function isSpotVisible(sp, isNight) {
          if (sp.landmark && typeof G.v17IsLandmarkOpen === 'function' && !G.v17IsLandmarkOpen(sp.landmark)) return false;
          if (isNight && !sp.alwaysOpen) {
            if (sp.hideAtNight || (!sp.landmark && sp.type !== 'cat')) return false;
            if (sp.id === 'ojolZ2' || sp.id === 'starlingZ3') return false;
          }
          return true;
        }

        function ensureLoaded() {
          if (preloaded) return;
          preloaded = true;
          Object.keys(URIS).forEach((k) => {
            const im = new Image();
            im.src = URIS[k];
            IMGS[k] = im;
          });
        }

        function drawSoftShadow(ctx, cx, groundY, w, sc, scaleFactor, isBike) {
          ctx.save();
          if (isBike) {
            // Subtle directional sidewalk wash matching Bang Jaya's lighting angle
            const wx = w * 0.42 * sc;
            ctx.fillStyle = 'rgba(20, 14, 10, 0.12)';
            ctx.beginPath();
            ctx.ellipse(cx + 6 * scaleFactor, groundY - 0.5, wx, 3.2 * scaleFactor, 0, 0, Math.PI * 2);
            ctx.fill();
            // Two tight tire contact shadows (front & rear wheel grounded naturally)
            const tireOff = w * 0.295;
            const tr = Math.max(7, w * 0.115);
            ctx.fillStyle = 'rgba(12, 9, 6, 0.30)';
            ctx.beginPath();
            ctx.ellipse(cx - tireOff, groundY, tr, 2.2 * scaleFactor, 0, 0, Math.PI * 2);
            ctx.ellipse(cx + tireOff, groundY, tr, 2.2 * scaleFactor, 0, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const rx = Math.max(8, w * 0.40 * sc);
            const ry = Math.max(2.2, 3.0 * scaleFactor);
            ctx.fillStyle = 'rgba(16, 12, 8, 0.16)';
            ctx.beginPath();
            ctx.ellipse(cx + 4 * scaleFactor, groundY, rx, ry * 1.15, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(10, 8, 6, 0.26)';
            ctx.beginPath();
            ctx.ellipse(cx, groundY + 0.3, rx * 0.72, ry * 0.55, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        function draw(ctx, W, H, zone, sidewalkBaseY, curbTopY, scaleFactor, timeSec, curbBottomY) {
          ensureLoaded();
          if (zone < 1 || zone > 4) return;
          const baseGroundY = Math.min(curbTopY - 2, sidewalkBaseY);

          const _isNightSL = (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew());
          // 1. Parked paddock drag bikes (behind sidewalk NPCs)
          const _tv = window.TrafficVarietySystem;
          if (_tv && typeof _tv.draw === 'function') {
            for (let p = 0; p < PARKED_PROPS.length; p++) {
              const pr = PARKED_PROPS[p];
              if (pr.zone !== zone || pr.yAnchor !== 'sidewalk') continue;
              if (pr.landmark && typeof G.v17IsLandmarkOpen === 'function' && !G.v17IsLandmarkOpen(pr.landmark)) continue;
              const px = pr.xNorm * W;
              const py = baseGroundY + pr.yOffset * scaleFactor;
              _tv.draw(ctx, pr.kind, px, py, pr.widthPx * scaleFactor, pr.dir, 0, 'siang', true);
            }
          }
          // 2. Stationary sidewalk NPCs & cats
          for (let i = 0; i < SPOTS.length; i++) {
            const sp = SPOTS[i];
            if (sp.zone !== zone) continue;
            if (!isSpotVisible(sp, _isNightSL)) continue;
            const im = IMGS[sp.id];
            if (!im || !im.complete || !im.naturalWidth) continue;

            const dh = sp.targetH * scaleFactor;
            const dw = im.naturalWidth * (dh / im.naturalHeight);
            const cx = sp.xNorm * W;
            const gy = baseGroundY + sp.yShift * scaleFactor;

            // Grounded 3-layer soft shadow (zero floating badges or dots!)
            drawSoftShadow(ctx, cx, gy - 1, dw, sp.shadowScale, scaleFactor, !!sp.isBike);

            // Subtle breathing micro-scale anchored to bottom baseline so tires/paws never float
            const breath = sp.breathe > 0
              ? 1 + Math.sin(timeSec * sp.breatheSpeed + i * 1.7) * sp.breathe
              : 1;
            ctx.save();
            ctx.translate(cx, gy);
            ctx.scale(1, breath);
            ctx.drawImage(im, -dw * 0.5, -dh, dw, dh);
            ctx.restore();
          }
        }

        // Foreground curbside parked props (drawn AFTER sidewalk pedestrians & walking player!)
        function drawCurbProps(ctx, W, H, zone, curbTopY, scaleFactor, curbBottomY) {
          ensureLoaded();
          if (zone < 1 || zone > 4) return;
          const _tv = window.TrafficVarietySystem;
          if (!_tv || typeof _tv.draw !== 'function') return;
          const curbBase = Number.isFinite(curbBottomY) ? curbBottomY : (curbTopY + 18 * scaleFactor);
          for (let p = 0; p < PARKED_PROPS.length; p++) {
            const pr = PARKED_PROPS[p];
            if (pr.zone !== zone || pr.yAnchor !== 'curb') continue;
            if (pr.landmark && typeof G.v17IsLandmarkOpen === 'function' && !G.v17IsLandmarkOpen(pr.landmark)) continue;
            const px = pr.xNorm * W;
            const py = curbBase + pr.yOffset * scaleFactor;
            _tv.draw(ctx, pr.kind, px, py, pr.widthPx * scaleFactor, pr.dir, 0, 'siang', true);
          }
        }

        function tryKeyE(smState) {
          if (!smState || smState.mode !== 'walk') return false;
          const z = smState.currentZone;
          if (z < 1 || z > 4) return false;
          const px = smState.worldX;

          let hit = null;
          let bestD = 9999;
          const _isNightSLKey = (typeof G.v17IsNightCurfew === 'function' && G.v17IsNightCurfew());
          for (let i = 0; i < SPOTS.length; i++) {
            const sp = SPOTS[i];
            if (sp.zone !== z) continue;
            if (!isSpotVisible(sp, _isNightSLKey)) continue;
            const sx = sp.xNorm * 1280;
            const d = Math.abs(px - sx);
            if (d < sp.interactDist && d < bestD) {
              bestD = d;
              hit = sp;
            }
          }
          if (!hit) return false;

          if (hit.type === 'cat') {
            const curDay = (typeof G.sim !== 'undefined' && typeof G.sim.day === 'number') ? G.sim.day : 1;
            if (lastCatPetDay !== curDay) {
              lastCatPetDay = curDay;
              if (typeof G.sim !== 'undefined') G.sim.mood = Math.min(100, (G.sim.mood || 0) + 3);
              if (typeof G.showToast === 'function') G.showToast('Meong~ Kucing kampungnya senang dielus (Mood +3)');
            } else {
              if (typeof G.showToast === 'function') G.showToast('Meong~ Kucingnya masih pulas rebahan di trotoar.');
            }
            return true;
          }

          if (hit.type === 'starling') {
            const PRICE = 4000;
            if (typeof G.sim !== 'undefined' && (G.sim.money || 0) < PRICE) {
              if (typeof G.showToast === 'function') G.showToast('Uang belum cukup untuk Kopi Starling (Rp 4.000).');
              return true;
            }
            if (typeof G.sim !== 'undefined') {
              G.sim.money -= PRICE;
              G.sim.energy = Math.min(100, (G.sim.energy || 0) + 22);
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 6);
            }
            if (typeof G.showToast === 'function') G.showToast('Kopi Starling dingin segar! (-Rp 4.000 · Energi +22 · Mood +6)');
            return true;
          }

          if (hit.type === 'chat' || hit.type === 'guard') {
            const q = hit.quotes;
            const idx = (quoteIdx[hit.id] || 0) % q.length;
            quoteIdx[hit.id] = idx + 1;
            const now = performance.now();
            const bonus = (hit.type === 'chat' && (!lastChatAt[hit.id] || now - lastChatAt[hit.id] > 15000));
            if (bonus) {
              lastChatAt[hit.id] = now;
              if (typeof G.sim !== 'undefined') G.sim.mood = Math.min(100, (G.sim.mood || 0) + 1);
            }
            if (typeof G.showToast === 'function') {
              G.showToast(q[idx] + (bonus ? ' (Mood +1)' : ''));
            }
            return true;
          }
          return false;
        }

        ensureLoaded();
        return { draw, drawCurbProps, tryKeyE, SPOTS };
      })();
      // === END v16.89 SIDEWALK LIFE PACK ===

      // === v16.89 -> v20.5 MODULAR TRAFFIC VARIETY (SEPARATE SPINNING WHEELS + 6 DRAG BIKES + ALL SHOWROOM CARS) ===
      window.TrafficVarietySystem = (() => {
        const SPECS = {
          angkot:        { w: 500, h: 243, rear: { cx: 123.0, cy: 207.0, r: 35.5 }, front: { cx: 390.0, cy: 207.0, r: 35.5 }, wheelSize: 76,  bodyUri: './game-assets/images/img_f2a8edf9ca470b.webp',      wheelUri: './game-assets/images/img_2ba094741f3e10.webp' },
          pikap:         { w: 500, h: 244, rear: { cx: 117.0, cy: 206.0, r: 36.5 }, front: { cx: 389.0, cy: 206.0, r: 36.5 }, wheelSize: 76,  bodyUri: './game-assets/images/img_51ff42144916bb.webp',      wheelUri: './game-assets/images/img_5caae163a74b40.webp' },
          sedan:         { w: 500, h: 160, rear: { cx: 104.0, cy: 124.0, r: 35.0 }, front: { cx: 406.0, cy: 124.0, r: 35.0 }, wheelSize: 74,  bodyUri: './game-assets/images/img_f19d9030443d53.webp',      wheelUri: './game-assets/images/img_9223ff1e448555.webp' },
          brio:          { w: 460, h: 184, rear: { cx: 69.5,  cy: 146.5, r: 37.5 }, front: { cx: 371.5, cy: 146.5, r: 37.5 }, wheelSize: 75,  isShowroomCar: true, bodyUri: './game-assets/images/img_a2a3bd2f33366e.webp', wheelUri: './game-assets/images/img_50266a5dc27cfa.webp' },
          bmw_m4:        { w: 460, h: 147, rear: { cx: 97.8,  cy: 106.5, r: 38.5 }, front: { cx: 381.9, cy: 106.5, r: 38.5 }, wheelSize: 77,  isShowroomCar: true, isSportCar: true, bodyUri: './game-assets/images/img_43dd49e22dde6f.webp', wheelUri: './game-assets/images/img_50266a5dc27cfa.webp' },
          porsche_911:   { w: 460, h: 140, rear: { cx: 100.6, cy: 95.0,  r: 43.0 }, front: { cx: 361.9, cy: 95.0,  r: 43.0 }, wheelSize: 86,  isShowroomCar: true, isSportCar: true, bodyUri: './game-assets/images/img_da210da359ed70.webp', wheelUri: './game-assets/images/img_50266a5dc27cfa.webp' },
          lambo_huracan: { w: 460, h: 133, rear: { cx: 85.5,  cy: 91.5,  r: 39.5 }, front: { cx: 355.9, cy: 91.5,  r: 39.5 }, wheelSize: 79,  isShowroomCar: true, isSportCar: true, bodyUri: './game-assets/images/img_2fd25fca48e8cd.webp', wheelUri: './game-assets/images/img_50266a5dc27cfa.webp' },
          motor:         { w: 360, h: 313, rear: { cx: 65.0,  cy: 264.0, r: 47.0 }, front: { cx: 311.0, cy: 264.0, r: 48.0 }, wheelSize: 100, isMotor: true, bodyUri: './game-assets/images/img_d0b7b406b385d4.webp', wheelUri: './game-assets/images/img_30d365b73d71f1.webp' },
          drag_beat:     { w: 460, h: 375, rear: { cx: 111,   cy: 351,   r: 67   }, front: { cx: 407,   cy: 351,   r: 67   }, wheelSize: 134, isMotor: true, isDragMoto: true, bodyUri: './game-assets/images/drag_body_beat_drag.webp',  wheelUri: './game-assets/images/drag_wheel_beat_drag.webp?v=7' },
          drag_vario:    { w: 460, h: 325, rear: { cx: 108,   cy: 297,   r: 70   }, front: { cx: 398,   cy: 297,   r: 70   }, wheelSize: 140, isMotor: true, isDragMoto: true, bodyUri: './game-assets/images/drag_body_vario_lady.webp', wheelUri: './game-assets/images/drag_wheel_vario_lady.webp?v=7' },
          drag_satria:   { w: 460, h: 310, rear: { cx: 85,    cy: 272,   r: 67   }, front: { cx: 423,   cy: 273,   r: 67   }, wheelSize: 134, isMotor: true, isDragMoto: true, bodyUri: './game-assets/images/drag_body_satria_fu.webp',  wheelUri: './game-assets/images/drag_wheel_satria_fu.webp?v=7' },
          drag_rxking:   { w: 460, h: 331, rear: { cx: 94,    cy: 293,   r: 73   }, front: { cx: 413,   cy: 296,   r: 73   }, wheelSize: 146, isMotor: true, isDragMoto: true, bodyUri: './game-assets/images/drag_body_rx_king.webp',    wheelUri: './game-assets/images/drag_wheel_rx_king.webp?v=7' },
          drag_mxking:   { w: 460, h: 327, rear: { cx: 90,    cy: 288,   r: 70   }, front: { cx: 415,   cy: 288,   r: 70   }, wheelSize: 140, isMotor: true, isDragMoto: true, bodyUri: './game-assets/images/drag_body_mx_king.webp',    wheelUri: './game-assets/images/drag_wheel_mx_king.webp?v=7' },
          drag_ninjarr:  { w: 460, h: 306, rear: { cx: 71,    cy: 269,   r: 69   }, front: { cx: 415,   cy: 272,   r: 69   }, wheelSize: 138, isMotor: true, isDragMoto: true, bodyUri: './game-assets/images/drag_body_ninja_rr.webp',   wheelUri: './game-assets/images/drag_wheel_ninja_rr.webp?v=7' }
        };
        const IMGS = {};
        let preloaded = false;

        // Weighted realistic Indonesian street traffic mix:
        // Motorcycles (standard + all 6 drag bikes) + all Showroom cars (Angkot, Brio, Avanza/MPV, BMW M4, Porsche 911, Lambo) + Pikap & Sedan!
        const POOL = [
          'motor', 'drag_beat', 'drag_vario', 'drag_satria', 'drag_rxking', 'drag_mxking', 'drag_ninjarr',
          'angkot', 'angkot',
          'brio', 'brio',
          'mpv', 'mpv',
          'pikap',
          'sedan',
          'bmw_m4',
          'porsche_911',
          'lambo_huracan'
        ];
        const DRAG_ZONE_POOL = [
          'drag_beat', 'drag_vario', 'drag_satria', 'drag_rxking', 'drag_mxking', 'drag_ninjarr',
          'brio', 'bmw_m4', 'porsche_911', 'lambo_huracan',
          'angkot', 'mpv'
        ];
        const MARKET_BUSY_POOL = [
          'angkot', 'angkot', 'angkot',
          'motor', 'motor',
          'pikap', 'pikap',
          'brio', 'brio',
          'mpv', 'drag_beat', 'drag_vario', 'sedan'
        ];
        const HIGHWAY_POOL = [
          'drag_beat', 'drag_vario', 'drag_satria', 'drag_rxking', 'drag_mxking', 'drag_ninjarr',
          'bmw_m4', 'porsche_911', 'lambo_huracan',
          'brio', 'mpv', 'sedan'
        ];
        const LAST_X = new WeakMap();

        function ensureLoaded() {
          if (preloaded) return;
          preloaded = true;
          Object.keys(SPECS).forEach((k) => {
            const sp = SPECS[k];
            const b = new Image(); b.src = sp.bodyUri;
            const w = new Image(); w.src = sp.wheelUri;
            IMGS[k] = { body: b, wheel: w };
          });
        }

        function isMotorKind(kind) {
          return !!(SPECS[kind] && SPECS[kind].isMotor);
        }

        function isFastKind(kind) {
          return !!(SPECS[kind] && (SPECS[kind].isMotor || SPECS[kind].isSportCar));
        }

        function pickKind(prev, zoneId) {
          const zDef = (typeof getZoneDef === 'function') ? getZoneDef(zoneId) : null;
          const profile = zDef ? zDef.trafficProfile : null;
          const src = profile === 'market_busy'
            ? MARKET_BUSY_POOL
            : (profile === 'highway'
              ? HIGHWAY_POOL
              : ((profile === 'arterial' || zoneId === 2) ? DRAG_ZONE_POOL : POOL));
          let k = src[Math.floor(Math.random() * src.length)];
          if (k === prev) k = src[Math.floor(Math.random() * src.length)];
          return k;
        }

        function resolveKind(car) {
          const prevX = LAST_X.get(car);
          LAST_X.set(car, car.x);
          // Initial assignment OR wrap-around respawn detected via large jump
          if (!car.kind || (typeof prevX === 'number' && Math.abs(car.x - prevX) > 380)) {
            car.kind = pickKind(car.kind, car.zone);
          }
          return car.kind;
        }

        function getWidth(kind, isFar, scaleFactor) {
          const sp = SPECS[kind];
          if (sp && sp.isDragMoto)  return (isFar ? 104 : 122) * scaleFactor;
          if (kind === 'motor')     return (isFar ? 84  : 98)  * scaleFactor;
          if (kind === 'brio')      return (isFar ? 168 : 198) * scaleFactor;
          if (sp && sp.isSportCar)  return (isFar ? 182 : 212) * scaleFactor;
          if (kind === 'angkot')    return (isFar ? 168 : 196) * scaleFactor;
          if (kind === 'pikap')     return (isFar ? 174 : 204) * scaleFactor;
          if (kind === 'sedan')     return (isFar ? 176 : 206) * scaleFactor;
          return (isFar ? 174 : 204) * scaleFactor;
        }

        function draw(ctx, kind, x, footY, drawW, dir, wheelAngle, todKey, isParked = false) {
          ensureLoaded();
          const sp = SPECS[kind];
          const pair = IMGS[kind];
          if (!sp || !pair || !pair.body.complete || !pair.body.naturalWidth) return false;

          const s = drawW / sp.w;
          const drawH = sp.h * s;
          // Align bottom edge of spinning tires dead-flat onto street asphalt `footY`!
          const tireBottom = sp.isDragMoto
            ? (Math.max(sp.rear.cy, sp.front.cy) + sp.wheelSize * 0.5)
            : sp.h;
          const topY = -tireBottom * s;
          const leftX = -drawW * 0.5;
          const ang = Number.isFinite(wheelAngle) ? wheelAngle : 0;
          const tod = todKey || 'siang';
          const isMotor = !!sp.isMotor;

          ctx.save();
          ctx.translate(x, footY);

          // 1. Soft wide ambient road shadow (continuous smooth sun angle)
          const _ls = (window.StreetLighting && window.StreetLighting.current) || null;
          const sunShift = _ls ? (_ls.sunShiftFactor * 12 * s) : (tod === 'pagi' ? -8 * s : (tod === 'sore' ? 12 * s : 2 * s));
          ctx.fillStyle = 'rgba(10, 12, 16, 0.24)';
          ctx.beginPath();
          ctx.ellipse(sunShift, -1 * s, drawW * (isMotor ? 0.42 : 0.45), (isMotor ? 6 : 9) * s, 0, 0, Math.PI * 2);
          ctx.fill();

          // Flip horizontally if driving left
          if (dir < 0) ctx.scale(-1, 1);

          // 2. Tight tire contact AO under both axles
          ctx.fillStyle = 'rgba(6, 7, 10, 0.36)';
          [sp.rear, sp.front].forEach((ax) => {
            const wx = leftX + ax.cx * s;
            ctx.beginPath();
            ctx.ellipse(wx, -0.5 * s, ax.r * s * 0.85, (isMotor ? 3.5 : 4.8) * s, 0, 0, Math.PI * 2);
            ctx.fill();
          });

          // 3. Dedicated SPINNING wheel sprites stamped BEHIND body wheel wells
          if (pair.wheel.complete && pair.wheel.naturalWidth) {
            [sp.rear, sp.front].forEach((ax) => {
              const wx = leftX + ax.cx * s;
              const wy = topY + ax.cy * s;
              const wSz = sp.wheelSize * s;
              if (sp.isShowroomCar) {
                const wr = ax.r * s;
                ctx.save();
                ctx.fillStyle = '#121418';
                ctx.beginPath();
                ctx.arc(wx, wy, wr * 1.02, Math.PI, Math.PI * 2);
                ctx.lineTo(wx + wr * 1.02, wy + wr * 0.08);
                ctx.lineTo(wx - wr * 1.02, wy + wr * 0.08);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
              }
              ctx.save();
              ctx.translate(wx, wy);
              ctx.rotate(ang);
              ctx.drawImage(pair.wheel, -wSz * 0.5, -wSz * 0.5, wSz, wSz);
              ctx.restore();
              // Fixed sky-locked subtle shading so lighting NEVER rotates with the wheel!
              ctx.save();
              ctx.translate(wx, wy);
              const wg = ctx.createLinearGradient(0, -wSz * 0.45, 0, wSz * 0.45);
              wg.addColorStop(0, 'rgba(255,255,255,0.08)');
              wg.addColorStop(0.5, 'rgba(0,0,0,0)');
              wg.addColorStop(1, 'rgba(0,0,0,0.22)');
              ctx.fillStyle = wg;
              ctx.beginPath();
              ctx.arc(0, 0, ax.r * s * 0.96, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            });
          }

          // 4. Photorealistic body sprite (with hollow wheel wells, zero static tire ghost!)
          ctx.drawImage(pair.body, leftX, topY, drawW, drawH);

          // 5. Optical volumetric headlight & ruby taillight (deferred after foreground multiply grade; strictly OFF when parked!)
          const headA = isParked ? 0 : (_ls ? _ls.head : (tod === 'malam' ? 1.0 : (tod === 'sore' ? 0.35 : 0)));
          if (headA > 0.025 && window.StreetLighting && typeof window.StreetLighting.drawVehicleLights === 'function') {
            window.StreetLighting.drawVehicleLights(ctx, {
              kind,
              leftX,
              topY,
              drawW,
              drawH,
              groundY: 0,
              intensity: headA
            });
          }

          ctx.restore();
          return true;
        }

        ensureLoaded();
        return { resolveKind, getWidth, draw, isMotorKind, isFastKind, SPECS };
      })();
      // === END v16.89 MODULAR TRAFFIC VARIETY ===

      // === v16.89 PLAYABLE EVENTS BATCH 2 + SAVE/BACKUP & AUDIO CHIME ===
      window.AnakKosSaveUtil = (() => {
        const KEYS = [...LEGACY_SAVE_KEYS];
        function exportBackup() {
          const data = { version: 'v20.4', exportedAt: new Date().toISOString(), keys: {} };
          KEYS.forEach((k) => {
            try { const v = localStorage.getItem(k); if (v !== null) data.keys[k] = v; } catch (_e) {}
          });
          const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'anak_kos_backup_save.json';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          if (typeof G.showToast === 'function') G.showToast('Backup save berhasil diunduh!');
          return data;
        }
        function importBackup(jsonText) {
          try {
            const parsed = JSON.parse(jsonText);
            if (!parsed || !parsed.keys || typeof parsed.keys !== 'object') return false;
            let count = 0;
            KEYS.forEach((k) => {
              if (typeof parsed.keys[k] === 'string') {
                localStorage.setItem(k, parsed.keys[k]);
                count++;
              }
            });
            if (typeof G.showToast === 'function') G.showToast(`Restore ${count} data save selesai — muat ulang halaman.`);
            return count > 0;
          } catch (_e) {
            return false;
          }
        }
        function chime(kind) {
          try {
            if (G.sfx && typeof G.sfx.play === 'function') {
              if (kind === 'ok') G.sfx.play('ui.confirm_bright', { vol: 0.85 });
              else if (kind === 'miss') G.sfx.play('ui.error', { vol: 0.85 });
              else if (kind === 'win') G.sfx.play('alert.victory', { vol: 0.9 });
              return;
            }
            if (typeof G.playTone !== 'function') return;
            if (kind === 'ok') { G.playTone(580, 0.06, 'triangle', 0.05); setTimeout(() => G.playTone(760, 0.08, 'triangle', 0.05), 65); }
            else if (kind === 'miss') { G.playTone(190, 0.12, 'sawtooth', 0.05); }
            else if (kind === 'win') { G.playTone(523, 0.07, 'sine', 0.05); setTimeout(() => G.playTone(659, 0.07, 'sine', 0.05), 80); setTimeout(() => G.playTone(784, 0.12, 'sine', 0.06), 160); }
          } catch (_e) {}
        }
        return { KEYS, exportBackup, importBackup, chime };
      })();

      window.PlayableEventsBatch2 = (() => {
        let ov = null;
        let raf = 0;
        let mode = null; // 'mogok' | 'gorengan'
        let st = {};

        function ensureModal() {
          if (ov) return ov;
          ov = document.createElement('div');
          ov.id = 'peb2-modal';
          ov.style.cssText = 'position:fixed;inset:0;z-index:1330;display:none;align-items:center;justify-content:center;background:rgba(15,12,9,0.78);backdrop-filter:blur(4px);padding:16px;font-family:"Plus Jakarta Sans",system-ui,sans-serif;';
          ov.innerHTML = `
            <div style="width:min(520px,95vw);background:linear-gradient(180deg,#F8F1E1 0%,#EFE4CC 100%);border:3px solid #2A1D13;border-radius:18px;box-shadow:0 26px 64px rgba(0,0,0,0.6);overflow:hidden;">
              <div style="background:linear-gradient(180deg,#2D2118 0%,#1F1610 100%);color:#FFF8E7;padding:13px 18px;display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #4A3728;">
                <div>
                  <div id="peb2-kicker" style="font-size:10px;font-weight:800;letter-spacing:0.1em;color:#F5C451;text-transform:uppercase;">EVENT JALANAN</div>
                  <div id="peb2-title" style="font-size:15.5px;font-weight:800;margin-top:2px;">Mini-Game</div>
                </div>
                <button id="peb2-close" type="button" style="background:#3F3025;color:#FFF8E7;border:1.5px solid #6E5542;border-radius:8px;padding:6px 10px;font-weight:800;font-size:11.5px;cursor:pointer;">Batal [Esc]</button>
              </div>
              <div id="peb2-body" style="padding:16px;display:flex;flex-direction:column;gap:12px;"></div>
            </div>`;
          document.body.appendChild(ov);
          ov.querySelector('#peb2-close').addEventListener('click', close);
          window.addEventListener('keydown', (e) => {
            if (!mode) return;
            if (e.code === 'Escape') { e.preventDefault(); close(); return; }
            if (mode === 'mogok' && (e.code === 'Space' || e.code === 'Enter')) {
              e.preventDefault(); pushMogok();
            } else if (mode === 'gorengan') {
              if (e.code === 'Digit1') grabPan(0);
              else if (e.code === 'Digit2') grabPan(1);
              else if (e.code === 'Digit3') grabPan(2);
            }
          });
          return ov;
        }

        function close() {
          mode = null;
          if (raf) { cancelAnimationFrame(raf); raf = 0; }
          if (ov) ov.style.display = 'none';
          if (typeof G.streetWorld !== 'undefined') G.streetWorld.shopOpen = false;
        }

        // --- Mini-Game A: Motor Mogok Rhythm Push ---
        function startMogok() {
          ensureModal();
          mode = 'mogok';
          if (typeof G.streetWorld !== 'undefined') G.streetWorld.shopOpen = true;
          st = { pushes: 0, target: 4, pos: 0.1, dir: 1, spd: 1.15, sweetMin: 0.36, sweetMax: 0.64, last: performance.now(), misses: 0 };
          ov.querySelector('#peb2-kicker').textContent = 'BANTU MAS DANI · DORONG KE BENGKEL JAYA';
          ov.querySelector('#peb2-title').textContent = 'Dorong Motor Mogok (Ritme)';
          ov.querySelector('#peb2-body').innerHTML = `
            <div id="peb2-mogok-stat" style="font-weight:800;font-size:13px;color:#2A1D13;display:flex;justify-content:space-between;">
              <span>Dorongan: 0 / 4</span><span>Fokus: Stabil</span>
            </div>
            <div style="position:relative;height:36px;background:#2A1D13;border-radius:10px;border:2px solid #1C130C;overflow:hidden;">
              <div id="peb2-sweet" style="position:absolute;top:0;bottom:0;left:36%;width:28%;background:rgba(16,185,129,0.52);border-left:2px solid #34D399;border-right:2px solid #34D399;"></div>
              <div id="peb2-cursor" style="position:absolute;top:2px;bottom:2px;width:10px;margin-left:-5px;left:10%;background:#F5C451;border-radius:4px;box-shadow:0 0 8px rgba(245,196,81,0.85);"></div>
            </div>
            <button id="peb2-push-btn" type="button" style="width:100%;padding:12px;border-radius:11px;border:2px solid #2A1D13;background:#15803D;color:#FFF;font-weight:900;font-size:14px;cursor:pointer;box-shadow:0 4px 0 #14532D;">DORONG SEKARANG [Spasi]</button>
            <div style="font-size:11.5px;color:#5B4636;">Tekan <b>Spasi</b> atau tombol saat penanda emas berada tepat di zona hijau untuk mendorong motor menuju Bengkel Jaya.</div>`;
          ov.querySelector('#peb2-push-btn').addEventListener('pointerdown', (e) => { e.preventDefault(); pushMogok(); }, { passive: false });
          ov.style.display = 'flex';
          raf = requestAnimationFrame(loopMogok);
        }

        function pushMogok() {
          if (mode !== 'mogok') return;
          const ok = st.pos >= st.sweetMin && st.pos <= st.sweetMax;
          if (ok) {
            st.pushes++;
            st.spd = Math.min(2.05, st.spd + 0.18);
            const w = Math.max(0.18, 0.28 - st.pushes * 0.02);
            st.sweetMin = 0.22 + Math.random() * (0.56 - w);
            st.sweetMax = st.sweetMin + w;
            const sw = ov.querySelector('#peb2-sweet');
            if (sw) { sw.style.left = (st.sweetMin * 100) + '%'; sw.style.width = (w * 100) + '%'; }
            window.AnakKosSaveUtil.chime('ok');
          } else {
            st.misses++;
            window.AnakKosSaveUtil.chime('miss');
          }
          const stat = ov.querySelector('#peb2-mogok-stat');
          if (stat) stat.innerHTML = `<span>Dorongan: ${st.pushes} / ${st.target}</span><span>${ok ? 'Pas! Laju!' : 'Meleset, ulangi!'}</span>`;
          if (st.pushes >= st.target) {
            const perfect = st.misses === 0;
            close();
            if (typeof G.sim !== 'undefined') {
              G.sim.energy = Math.max(5, (G.sim.energy || 0) - 9);
              G.sim.money += perfect ? 26000 : 20000;
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 12);
            }
            if (window.SocialSystem && typeof window.SocialSystem.addAffinity === 'function') window.SocialSystem.addAffinity('dani', 2);
            window.AnakKosSaveUtil.chime('win');
            if (typeof G.showToast === 'function') G.showToast(perfect
              ? 'Dorongan sempurna! Sampai Bengkel Jaya: +Rp 26.000, Mood +12 & Akrab Mas Dani +2!'
              : 'Motor sampai Bengkel Jaya! Dapat +Rp 20.000, Mood +12 & Akrab Mas Dani +2!');
          }
        }

        function loopMogok(now) {
          if (mode !== 'mogok') return;
          const dt = Math.min(0.05, Math.max(0.001, (now - st.last) / 1000));
          st.last = now;
          st.pos += st.dir * st.spd * dt;
          if (st.pos >= 0.96) { st.pos = 0.96; st.dir = -1; }
          if (st.pos <= 0.04) { st.pos = 0.04; st.dir = 1; }
          const cur = ov.querySelector('#peb2-cursor');
          if (cur) cur.style.left = (st.pos * 100) + '%';
          raf = requestAnimationFrame(loopMogok);
        }

        // --- Mini-Game B: Flash Sale Gorengan Sore (3-Wajan Grab) ---
        function startGorengan() {
          ensureModal();
          mode = 'gorengan';
          if (typeof G.streetWorld !== 'undefined') G.streetWorld.shopOpen = true;
          st = { timer: 16.0, grabbed: 0, target: 8, burnt: 0, last: performance.now(), pans: [0, 0, 0], rates: [0.36, 0.28, 0.42] };
          ov.querySelector('#peb2-kicker').textContent = 'PROMO SORE · GEROBAK IBU GORENGAN';
          ov.querySelector('#peb2-title').textContent = 'Angkat Gorengan Matang Sebelum Gosong';
          ov.querySelector('#peb2-body').innerHTML = `
            <div id="peb2-gor-stat" style="font-weight:800;font-size:13px;color:#2A1D13;display:flex;justify-content:space-between;">
              <span>Waktu: 16.0d</span><span>Matang: 0 / 8</span>
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
              ${[0,1,2].map((i) => `
                <button type="button" data-pan="${i}" style="padding:12px 8px;border-radius:12px;border:2px solid #2A1D13;background:#FFFBF1;cursor:pointer;display:flex;flex-direction:column;gap:8px;align-items:center;box-shadow:0 3px 0 #3E2C1E;">
                  <div style="font-weight:900;font-size:12px;color:#2A1D13;">Wajan [${i+1}]</div>
                  <div style="width:100%;height:18px;background:#2A1D13;border-radius:999px;overflow:hidden;position:relative;">
                    <div id="peb2-pan-bar-${i}" style="height:100%;width:0%;background:#F59E0B;transition:width 0.04s linear;"></div>
                  </div>
                  <div id="peb2-pan-lbl-${i}" style="font-size:11px;font-weight:800;color:#6B4F35;">Menggoreng...</div>
                </button>`).join('')}
            </div>
            <div style="font-size:11.5px;color:#5B4636;">Angkat saat bar berwarna <b>hijau/emas (62%–92%)</b> dengan tombol <b>1 / 2 / 3</b> atau klik wajannya sebelum gosong!</div>`;
          ov.querySelectorAll('[data-pan]').forEach((b) => {
            b.addEventListener('pointerdown', (e) => { e.preventDefault(); grabPan(parseInt(b.dataset.pan, 10)); }, { passive: false });
          });
          ov.style.display = 'flex';
          raf = requestAnimationFrame(loopGorengan);
        }

        function grabPan(i) {
          if (mode !== 'gorengan') return;
          const v = st.pans[i];
          if (v >= 0.62 && v <= 0.94) {
            st.grabbed++;
            st.pans[i] = 0;
            st.rates[i] = 0.28 + Math.random() * 0.26;
            window.AnakKosSaveUtil.chime('ok');
          } else {
            st.burnt++;
            st.pans[i] = 0;
            st.rates[i] = 0.30 + Math.random() * 0.22;
            window.AnakKosSaveUtil.chime('miss');
          }
          if (st.grabbed >= st.target) finishGorengan();
        }

        function finishGorengan() {
          const got = st.grabbed;
          close();
          if (typeof G.sim !== 'undefined') {
            if (got >= 8) {
              G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + 45);
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 14);
              G.sim.money += 18000;
            } else {
              G.sim.hunger = Math.min(100, (G.sim.hunger || 0) + got * 5);
              G.sim.mood = Math.min(100, (G.sim.mood || 0) + 6);
            }
          }
          if (window.SocialSystem && typeof window.SocialSystem.addAffinity === 'function') window.SocialSystem.addAffinity('gorengan', 2);
          window.AnakKosSaveUtil.chime('win');
          if (typeof G.showToast === 'function') G.showToast(got >= 8
            ? 'Jago banget! Dapat bonus gorengan gratis (+45 Lapar, +14 Mood, +Rp 18.000 & Akrab +2)!'
            : `Selesai (${got}/8 matang). Dapat paket hangat (+${got*5} Lapar & Akrab +2).`);
        }

        function loopGorengan(now) {
          if (mode !== 'gorengan') return;
          const dt = Math.min(0.05, Math.max(0.001, (now - st.last) / 1000));
          st.last = now;
          st.timer = Math.max(0, st.timer - dt);
          for (let i = 0; i < 3; i++) {
            st.pans[i] += st.rates[i] * dt;
            if (st.pans[i] >= 1.0) {
              st.burnt++;
              st.pans[i] = 0;
              st.rates[i] = 0.28 + Math.random() * 0.24;
            }
            const bar = ov.querySelector('#peb2-pan-bar-' + i);
            const lbl = ov.querySelector('#peb2-pan-lbl-' + i);
            const v = st.pans[i];
            if (bar) {
              bar.style.width = Math.min(100, Math.round(v * 100)) + '%';
              bar.style.background = v >= 0.62 && v <= 0.94 ? '#16A34A' : (v > 0.94 ? '#DC2626' : '#F59E0B');
            }
            if (lbl) lbl.textContent = v >= 0.62 && v <= 0.94 ? 'ANGKAT!' : (v > 0.94 ? 'GOSONG!' : 'Menggoreng...');
          }
          const stat = ov.querySelector('#peb2-gor-stat');
          if (stat) stat.innerHTML = `<span>Waktu: ${st.timer.toFixed(1)}d</span><span>Matang: ${st.grabbed} / ${st.target}</span>`;
          if (st.timer <= 0) { finishGorengan(); return; }
          raf = requestAnimationFrame(loopGorengan);
        }

        return { startMogok: () => {}, startGorengan: () => {}, close };
      })();
}
