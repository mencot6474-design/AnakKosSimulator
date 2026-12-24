// ============================================================================
// Module: src/systems/qris-payment-ui.js
// Reusable Payment Method Picker (Tunai vs QRIS) + Interactive KosPay QRIS
// Manual Scan Modal for all current & future shops (Kopdes, MBG, Bengkel,
// Minimarket, SPBU, Showroom, etc.).
// ============================================================================

function injectStylesOnce() {
  if (document.getElementById('qris-pay-ui-styles')) return;
  const st = document.createElement('style');
  st.id = 'qris-pay-ui-styles';
  st.textContent = `
    #qris-pay-backdrop {
      position: fixed;
      inset: 0;
      z-index: 99990;
      display: none;
      align-items: center;
      justify-content: center;
      background: rgba(12, 16, 22, 0.56);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      padding:
        max(10px, env(safe-area-inset-top, 10px))
        max(14px, env(safe-area-inset-right, 14px))
        max(10px, env(safe-area-inset-bottom, 10px))
        max(14px, env(safe-area-inset-left, 14px));
      font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif;
    }
    #qris-pay-backdrop.open { display: flex; }
    .qris-card {
      width: 100%;
      max-width: 340px;
      max-height: calc(100dvh - max(20px, env(safe-area-inset-top, 10px) + env(safe-area-inset-bottom, 10px)));
      display: flex;
      flex-direction: column;
      background: rgba(255, 255, 255, 0.96);
      color: #18181b;
      border-radius: 20px;
      border: 1px solid rgba(24, 24, 27, 0.08);
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.32);
      overflow: hidden;
      animation: qrisPop .18s ease-out;
    }
    @keyframes qrisPop {
      from { transform: scale(.94) translateY(8px); opacity: 0; }
      to { transform: scale(1) translateY(0); opacity: 1; }
    }
    .qris-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
      padding: 13px 16px;
      border-bottom: 1px solid #f1f5f9;
      background: #fafafa;
    }
    .qris-brand {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-weight: 800;
      font-size: 13px;
      letter-spacing: .04em;
      color: #0f172a;
    }
    .qris-pill-tag {
      background: #dc2626;
      color: #fff;
      font-size: 9.5px;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 5px;
      letter-spacing: .06em;
    }
    .qris-close {
      width: 28px;
      height: 28px;
      border: none;
      border-radius: 999px;
      background: #e2e8f0;
      color: #334155;
      font-size: 16px;
      line-height: 1;
      cursor: pointer;
    }
    .qris-body { padding: 15px 16px 16px; overflow-y: auto; -webkit-overflow-scrolling: touch; }
    .qris-scan-layout { display: block; }
    .qris-scan-info { display: block; }
    .qris-scan-box svg { display: block; width: 100%; height: 100%; }
    .qris-merchant {
      text-align: center;
      margin-bottom: 10px;
    }
    .qris-merchant h4 {
      margin: 0;
      font-size: 14px;
      font-weight: 800;
      color: #0f172a;
      text-transform: uppercase;
      letter-spacing: .02em;
    }
    .qris-merchant p {
      margin: 3px 0 0;
      font-size: 11.5px;
      color: #64748b;
    }
    .qris-amt {
      text-align: center;
      font-family: 'JetBrains Mono', 'Space Mono', monospace;
      font-size: 22px;
      font-weight: 800;
      color: #0f172a;
      margin: 6px 0 12px;
    }
    .qris-method-list {
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .qris-method-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      width: 100%;
      padding: 12px 13px;
      border-radius: 14px;
      border: 1.5px solid #e2e8f0;
      background: #fff;
      cursor: pointer;
      text-align: left;
      transition: transform .12s, border-color .12s, background .12s;
    }
    .qris-method-btn:hover:not(:disabled) {
      transform: translateY(-1px);
      border-color: #0ea5e9;
      background: #f0f9ff;
    }
    .qris-method-btn.is-cash:hover:not(:disabled) {
      border-color: #16a34a;
      background: #f0fdf4;
    }
    .qris-method-btn:disabled {
      opacity: .5;
      cursor: not-allowed;
      background: #f8fafc;
    }
    .qris-m-left { display: flex; align-items: center; gap: 10px; }
    .qris-m-ico {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .qris-m-ico.cash { background: #dcfce7; color: #15803d; }
    .qris-m-ico.qris { background: #e0f2fe; color: #0369a1; }
    .qris-m-title { font-size: 13px; font-weight: 800; color: #0f172a; }
    .qris-m-sub { font-size: 10.5px; color: #64748b; margin-top: 1px; }
    .qris-m-bal {
      font-family: 'JetBrains Mono', monospace;
      font-size: 11px;
      font-weight: 700;
      color: #334155;
      white-space: nowrap;
    }
    .qris-scan-box {
      position: relative;
      width: 196px;
      height: 196px;
      margin: 0 auto 12px;
      padding: 12px;
      background: #fff;
      border-radius: 16px;
      border: 2px solid #0f172a;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .qris-corner {
      position: absolute;
      width: 22px;
      height: 22px;
      border-color: #0284c7;
      border-style: solid;
      pointer-events: none;
    }
    .qris-corner.tl { top: 6px; left: 6px; border-width: 3px 0 0 3px; border-radius: 6px 0 0 0; }
    .qris-corner.tr { top: 6px; right: 6px; border-width: 3px 3px 0 0; border-radius: 0 6px 0 0; }
    .qris-corner.bl { bottom: 6px; left: 6px; border-width: 0 0 3px 3px; border-radius: 0 0 0 6px; }
    .qris-corner.br { bottom: 6px; right: 6px; border-width: 0 3px 3px 0; border-radius: 0 0 6px 0; }
    .qris-laser {
      position: absolute;
      left: 10px;
      right: 10px;
      height: 3px;
      top: 14px;
      border-radius: 99px;
      background: linear-gradient(90deg, transparent, #0ea5e9, #38bdf8, #0ea5e9, transparent);
      box-shadow: 0 0 12px rgba(14, 165, 233, 0.85);
      opacity: .72;
      animation: qrisScanIdle 1.8s ease-in-out infinite;
    }
    .qris-scan-box.scanning .qris-laser {
      background: linear-gradient(90deg, transparent, #10b981, #4ade80, #10b981, transparent);
      box-shadow: 0 0 14px rgba(16, 185, 129, 0.95);
      animation: qrisScanFast .42s ease-in-out infinite;
      opacity: 1;
    }
    .qris-scan-box.done { border-color: #16a34a; background: #f0fdf4; }
    .qris-scan-box.done .qris-laser { opacity: 0; }
    @keyframes qrisScanIdle {
      0%, 100% { top: 18px; }
      50% { top: calc(100% - 21px); }
    }
    @keyframes qrisScanFast {
      0%, 100% { top: 14px; }
      50% { top: calc(100% - 17px); }
    }
    .qris-done-badge {
      position: absolute;
      inset: 0;
      display: none;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: rgba(240, 253, 244, 0.93);
      color: #15803d;
      font-weight: 800;
      font-size: 13px;
      gap: 4px;
    }
    .qris-scan-box.done .qris-done-badge { display: flex; }
    .qris-prog-track {
      height: 5px;
      border-radius: 99px;
      background: #e2e8f0;
      overflow: hidden;
      margin-bottom: 10px;
    }
    .qris-prog-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #0284c7, #10b981);
      transition: width .08s linear;
    }
    .qris-primary-btn {
      width: 100%;
      padding: 12px 14px;
      border: none;
      border-radius: 12px;
      background: #0284c7;
      color: #fff;
      font-size: 13px;
      font-weight: 800;
      cursor: pointer;
      transition: background .15s, transform .1s;
    }
    .qris-primary-btn:hover:not(:disabled) { background: #0369a1; }
    .qris-primary-btn:active:not(:disabled) { transform: scale(.98); }
    .qris-primary-btn:disabled { opacity: .6; cursor: default; }
    .qris-hint {
      text-align: center;
      font-size: 10.5px;
      color: #64748b;
      margin-top: 8px;
    }
    .qris-back-link {
      background: none;
      border: none;
      color: #475569;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      display: block;
      margin: 8px auto 0;
    }
    /* Compact horizontal 2-column layout on mobile landscape (844x390, 740x360, 667x320) */
    @media (max-height: 500px) {
      .qris-card {
        border-radius: 16px;
      }
      .qris-card.is-scan {
        max-width: min(490px, calc(100vw - 24px));
      }
      .qris-head {
        padding: 8px 13px;
      }
      .qris-brand {
        font-size: 12px;
      }
      .qris-close {
        width: 24px;
        height: 24px;
        font-size: 15px;
      }
      .qris-body {
        padding: 10px 14px 12px;
      }
      .qris-scan-layout {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: center;
        gap: 16px;
      }
      .qris-scan-box {
        width: 160px;
        height: 160px;
        margin: 0;
        padding: 10px;
        border-radius: 14px;
      }
      .qris-corner {
        width: 18px;
        height: 18px;
      }
      .qris-scan-layout .qris-merchant {
        text-align: left;
        margin-bottom: 4px;
      }
      .qris-scan-layout .qris-amt {
        text-align: left;
        font-size: 20px;
        margin: 2px 0 10px;
      }
      .qris-merchant { margin-bottom: 6px; }
      .qris-merchant h4 { font-size: 13px; }
      .qris-merchant p { font-size: 10.5px; margin-top: 2px; }
      .qris-amt { font-size: 19px; margin: 3px 0 8px; }
      .qris-method-list { gap: 6px; }
      .qris-method-btn { padding: 8px 11px; border-radius: 12px; }
      .qris-m-ico { width: 30px; height: 30px; border-radius: 8px; }
      .qris-m-title { font-size: 12px; }
      .qris-m-sub { font-size: 9.8px; }
      .qris-prog-track { margin-bottom: 8px; }
      .qris-primary-btn { padding: 9px 12px; font-size: 12.5px; border-radius: 10px; }
      .qris-hint { margin-top: 6px; font-size: 10px; }
      .qris-scan-layout .qris-hint { text-align: left; }
      .qris-scan-meta-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 7px;
      }
      .qris-scan-meta-foot .qris-hint { margin-top: 0; }
      .qris-scan-meta-foot .qris-back-link { margin: 0; }
      .qris-back-link { margin-top: 6px; font-size: 10.5px; }
    }
    @media (max-height: 345px) {
      .qris-scan-box {
        width: 138px;
        height: 138px;
        padding: 9px;
      }
      .qris-body { padding: 9px 12px 10px; }
      .qris-scan-layout { gap: 12px; }
    }
  `;
  document.head.appendChild(st);
}

function buildFakeQrSvg(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const N = 21;
  const cells = [];
  const inFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= N - 7) || (r >= N - 7 && c < 7);

  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (inFinder(r, c)) continue;
      h ^= (r * 31 + c * 17);
      h = Math.imul(h, 16777619);
      if ((h >>> 0) % 2 === 0) {
        cells.push(`<rect x="${c}" y="${r}" width="1" height="1"/>`);
      }
    }
  }
  const finder = (x, y) =>
    `<rect x="${x}" y="${y}" width="7" height="7" fill="#0f172a"/>` +
    `<rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/>` +
    `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#0f172a"/>`;
  return `<svg viewBox="0 0 ${N} ${N}" width="164" height="164" fill="#0f172a" shape-rendering="crispEdges" aria-hidden="true">${cells.join('')}${finder(0, 0)}${finder(N - 7, 0)}${finder(0, N - 7)}</svg>`;
}

export function initQrisPaymentUI(G) {
  let backdrop = null;
  let scanTimer = null;
  let doneTimer = null;
  let activeOnCancel = null;

  function ensureBackdrop() {
    injectStylesOnce();
    if (backdrop && document.body.contains(backdrop)) return backdrop;
    backdrop = document.createElement('div');
    backdrop.id = 'qris-pay-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal(true);
    });
    document.body.appendChild(backdrop);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop && backdrop.classList.contains('open')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeModal(true);
      }
    }, true);
    return backdrop;
  }

  function clearScanTimer() {
    if (scanTimer) { clearInterval(scanTimer); scanTimer = null; }
    if (doneTimer) { clearTimeout(doneTimer); doneTimer = null; }
  }

  function closeModal(fireCancel = false) {
    clearScanTimer();
    if (backdrop) backdrop.classList.remove('open');
    const cb = fireCancel ? activeOnCancel : null;
    activeOnCancel = null;
    if (typeof cb === 'function') cb();
  }

  function fmtRp(n) {
    if (typeof G.formatRp === 'function') return G.formatRp(n);
    return 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
  }

  function openQrisScanner({ merchant, itemName, amount, onSuccess, onCancel, onBack }) {
    const el = ensureBackdrop();
    clearScanTimer();
    activeOnCancel = onCancel || null;
    if (typeof G.reconcileWalletWithSim === 'function') G.reconcileWalletWithSim();
    const bankBal = G.wallet ? G.wallet.bank : (G.sim ? G.sim.money : 0);
    const nmid = 'ID' + String(Math.abs([...String(merchant)].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 1021)) % 90000000 + 10000000);
    const canAfford = bankBal >= amount;

    el.innerHTML = `
      <div class="qris-card is-scan">
        <div class="qris-head">
          <div class="qris-brand"><span class="qris-pill-tag">QRIS</span><span>KosPay Scan</span></div>
          <button type="button" class="qris-close" data-qris-close aria-label="Tutup">×</button>
        </div>
        <div class="qris-body">
          <div class="qris-scan-layout">
            <div class="qris-scan-box" id="qris-scan-box">
              <span class="qris-corner tl"></span><span class="qris-corner tr"></span>
              <span class="qris-corner bl"></span><span class="qris-corner br"></span>
              ${buildFakeQrSvg(`${merchant}:${itemName}:${amount}`)}
              <div class="qris-laser"></div>
              <div class="qris-done-badge">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/></svg>
                <span>LUNAS!</span>
              </div>
            </div>
            <div class="qris-scan-info">
              <div class="qris-merchant">
                <h4>${merchant || 'Merchant'}</h4>
                <p>${itemName || 'Pembayaran'} · NMID ${nmid}</p>
              </div>
              <div class="qris-amt">${fmtRp(amount)}</div>
              <div class="qris-prog-track"><div class="qris-prog-fill" id="qris-prog-fill"></div></div>
              <button type="button" class="qris-primary-btn" id="qris-btn-scan" ${!canAfford ? 'disabled' : ''}>
                ${canAfford ? 'Scan QRIS' : 'Saldo kurang'}
              </button>
              <div class="qris-scan-meta-foot">
                <div class="qris-hint">Saldo: <strong>${fmtRp(bankBal)}</strong></div>
                ${typeof onBack === 'function' ? '<button type="button" class="qris-back-link" id="qris-btn-back">← Tunai</button>' : ''}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    el.classList.add('open');

    const closeBtns = el.querySelectorAll('[data-qris-close]');
    closeBtns.forEach((b) => b.addEventListener('click', () => closeModal(true)));

    const backBtn = el.querySelector('#qris-btn-back');
    if (backBtn && typeof onBack === 'function') {
      backBtn.addEventListener('click', () => { clearScanTimer(); onBack(); });
    }

    const scanBtn = el.querySelector('#qris-btn-scan');
    const scanBox = el.querySelector('#qris-scan-box');
    const progFill = el.querySelector('#qris-prog-fill');
    if (scanBtn && canAfford) {
      let started = false;
      scanBtn.addEventListener('click', () => {
        if (started) return;
        started = true;
        scanBtn.disabled = true;
        scanBtn.textContent = 'Scanning...';
        if (scanBox) scanBox.classList.add('scanning');
        if (G.sfx && typeof G.sfx.play === 'function') {
          G.sfx.play('money.qris_tap', { fallback: () => { if (typeof G.playTone === 'function') G.playTone(980, 0.06, 'sine', 0.04); } });
        } else if (typeof G.playTone === 'function') G.playTone(980, 0.06, 'sine', 0.04);

        let pct = 0;
        scanTimer = setInterval(() => {
          pct = Math.min(100, pct + 14);
          if (progFill) progFill.style.width = pct + '%';
          if (pct >= 100) {
            clearScanTimer();
            if (scanBox) {
              scanBox.classList.remove('scanning');
              scanBox.classList.add('done');
            }
            if (typeof G.playKosPayChimeSfx === 'function') G.playKosPayChimeSfx();
            else if (typeof G.playTone === 'function') {
              G.playTone(784, 0.08, 'triangle', 0.07);
              setTimeout(() => G.playTone(1046.5, 0.14, 'triangle', 0.08), 80);
            }
            scanBtn.textContent = 'Lunas ✓';
            doneTimer = setTimeout(() => {
              doneTimer = null;
              closeModal(false);
              if (typeof onSuccess === 'function') onSuccess();
            }, 420);
          }
        }, 70);
      });
    }
  }

  function openPaymentPicker({ shopKey, shopName, itemName, amount, allowed = ['cash', 'qris'], allowSplit = false, onPaid, onCancel }) {
    const el = ensureBackdrop();
    clearScanTimer();
    activeOnCancel = onCancel || null;
    if (typeof G.reconcileWalletWithSim === 'function') G.reconcileWalletWithSim();
    const cashBal = G.wallet ? G.wallet.cash : (G.sim ? G.sim.money : 0);
    const bankBal = G.wallet ? G.wallet.bank : 0;
    const allowCash = allowed.includes('cash');
    const allowQris = allowed.includes('qris');
    const cashOk = allowCash && cashBal >= amount;
    const qrisOk = allowQris && bankBal >= amount;
    const splitOk = !!(allowSplit && allowCash && allowQris && !cashOk && !qrisOk && (cashBal + bankBal) >= amount);

    const cashSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/></svg>`;
    const qrisSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 18v3"/></svg>`;

    el.innerHTML = `
      <div class="qris-card">
        <div class="qris-head">
          <div class="qris-brand"><span>Bayar</span>${!allowQris ? '<span class="qris-pill-tag" style="background:#15803d;">TUNAI</span>' : '<span class="qris-pill-tag">QRIS</span>'}</div>
          <button type="button" class="qris-close" data-qris-close aria-label="Tutup">×</button>
        </div>
        <div class="qris-body">
          <div class="qris-merchant">
            <h4>${shopName || shopKey || 'Toko'}</h4>
            <p>${itemName || 'Pembelian'}</p>
          </div>
          <div class="qris-amt">${fmtRp(amount)}</div>
          <div class="qris-method-list">
            ${allowCash ? `
              <button type="button" class="qris-method-btn is-cash" id="pm-pick-cash" ${!cashOk ? 'disabled' : ''}>
                <div class="qris-m-left">
                  <div class="qris-m-ico cash">${cashSvg}</div>
                  <div>
                    <div class="qris-m-title">Tunai</div>
                    <div class="qris-m-sub">${cashOk ? 'Dompet' : 'Tunai kurang'}</div>
                  </div>
                </div>
                <span class="qris-m-bal">${fmtRp(cashBal)}</span>
              </button>
            ` : ''}
            ${allowQris ? `
              <button type="button" class="qris-method-btn" id="pm-pick-qris" ${!qrisOk ? 'disabled' : ''}>
                <div class="qris-m-left">
                  <div class="qris-m-ico qris">${qrisSvg}</div>
                  <div>
                    <div class="qris-m-title">QRIS</div>
                    <div class="qris-m-sub">${qrisOk ? 'Scan KosPay' : 'Saldo kurang'}</div>
                  </div>
                </div>
                <span class="qris-m-bal">${fmtRp(bankBal)}</span>
              </button>
            ` : ''}
            ${splitOk ? `
              <button type="button" class="qris-method-btn is-cash" id="pm-pick-split">
                <div class="qris-m-left">
                  <div class="qris-m-ico qris">${cashSvg}</div>
                  <div>
                    <div class="qris-m-title">Gabungan</div>
                    <div class="qris-m-sub">Bank + Tunai</div>
                  </div>
                </div>
                <span class="qris-m-bal">${fmtRp(cashBal + bankBal)}</span>
              </button>
            ` : ''}
          </div>
          <div class="qris-hint">
            ${(!cashOk && !qrisOk && !splitOk) ? 'Uang kurang' : (splitOk ? 'Gabung saldo Bank & Tunai' : (!cashOk && allowCash ? 'Tarik tunai di ATM / Bank (Zona 4)' : (!allowQris ? 'Tunai saja' : 'Potong saldo Bank')))}
          </div>
          <button type="button" class="qris-back-link" data-qris-close>Batal</button>
        </div>
      </div>
    `;
    el.classList.add('open');

    const closeBtns = el.querySelectorAll('[data-qris-close]');
    closeBtns.forEach((b) => b.addEventListener('click', () => closeModal(true)));

    const cashBtn = el.querySelector('#pm-pick-cash');
    if (cashBtn && cashOk) {
      cashBtn.addEventListener('click', () => {
        if (G.sfx && typeof G.sfx.play === 'function') G.sfx.play('money.cash_notes', { vol: 0.9 });
        closeModal(false);
        if (typeof onPaid === 'function') onPaid('cash');
      });
    }

    const qrisBtn = el.querySelector('#pm-pick-qris');
    if (qrisBtn && qrisOk) {
      qrisBtn.addEventListener('click', () => {
        openQrisScanner({
          merchant: shopName || shopKey || 'Merchant',
          itemName,
          amount,
          onSuccess: () => { if (typeof onPaid === 'function') onPaid('qris'); },
          onCancel,
          onBack: () => openPaymentPicker({ shopKey, shopName, itemName, amount, allowed, allowSplit, onPaid, onCancel })
        });
      });
    }

    const splitBtn = el.querySelector('#pm-pick-split');
    if (splitBtn && splitOk) {
      splitBtn.addEventListener('click', () => {
        if (G.sfx && typeof G.sfx.play === 'function') {
          G.sfx.play('money.cash_notes', { vol: 0.8 });
          setTimeout(() => G.sfx.play('money.qris_chime', { vol: 0.85 }), 120);
        }
        closeModal(false);
        if (typeof onPaid === 'function') onPaid('split');
      });
    }
  }

  G.openPaymentPicker = openPaymentPicker;
  G.openQrisScanner = openQrisScanner;
  G.closePaymentPicker = closeModal;
  if (typeof window !== 'undefined') {
    window.KosQRIS = { openPaymentPicker, openQrisScanner, closePaymentPicker: closeModal };
  }
}
