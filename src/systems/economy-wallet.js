// ============================================================================
// Module: src/systems/economy-wallet.js
// Centralized Two-Pocket Economy: Cash (Dompet Tunai) vs Bank / KosPay (QRIS)
// Maintains 100% backward compatibility with legacy G.sim.money reads/writes.
// ============================================================================

import { KosBus } from '../core/event-bus.js';
import { getInteriorDef } from '../config/interior-registry.js';

export const WALLET_STORAGE_KEY = 'anak_kos_wallet_v1';

const DEFAULT_CASH_SPLIT = Object.freeze({
  easy: 250000,
  normal: 150000,
  hardcore: 70000
});

function splitInitialMoney(total, diffId = 'normal') {
  const safeTotal = Math.max(0, Math.round(Number(total) || 0));
  if (safeTotal >= 1000000000) {
    const half = Math.floor(safeTotal / 2);
    return { cash: safeTotal - half, bank: half };
  }
  const desiredCash = DEFAULT_CASH_SPLIT[diffId] ?? Math.round(safeTotal * 0.43);
  const cash = Math.min(safeTotal, Math.max(0, desiredCash));
  return { cash, bank: safeTotal - cash };
}

export function initEconomyWallet(G) {
  const wallet = {
    cash: 0,
    bank: 0,
    deposit: 0,
    qrisUnlocked: { bakso: false, warung: false, gorengan: false },
    transactions: [],
    _lastKnownTotal: null
  };

  function persist() {
    try {
      window.localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify({
        cash: wallet.cash,
        bank: wallet.bank,
        deposit: wallet.deposit,
        qrisUnlocked: wallet.qrisUnlocked,
        transactions: wallet.transactions.slice(0, 30)
      }));
    } catch (_) {}
  }

  function pushTx(label, amount, pocket, dir, source = '') {
    wallet.transactions.unshift({
      ts: Date.now(),
      day: (G.sim && G.sim.day) || 1,
      label: String(label || 'Transaksi'),
      amount: Math.round(Math.abs(Number(amount) || 0)),
      pocket,
      dir,
      source
    });
    if (wallet.transactions.length > 30) wallet.transactions.length = 30;
  }

  function emitChange(reason) {
    KosBus.emit('wallet:changed', {
      cash: wallet.cash,
      bank: wallet.bank,
      deposit: wallet.deposit,
      total: wallet.cash + wallet.bank,
      reason
    });
  }

  function syncSimMoney() {
    const total = Math.max(0, Math.round(wallet.cash + wallet.bank));
    if (G.sim) G.sim.money = total;
    wallet._lastKnownTotal = total;
    return total;
  }

  // Absorbs any direct legacy mutation of G.sim.money into the appropriate pocket
  function reconcileWithSim() {
    if (!G.sim) return;
    const simTotal = Math.max(0, Math.round(Number(G.sim.money) || 0));
    const pocketTotal = Math.max(0, Math.round(wallet.cash + wallet.bank));
    const delta = simTotal - pocketTotal;
    if (delta === 0) {
      wallet._lastKnownTotal = simTotal;
      return;
    }
    if (delta > 0) {
      // Legacy income defaults to bank/KosPay
      wallet.bank += delta;
    } else {
      // Legacy spend pulls from bank first, then cash
      let remaining = Math.abs(delta);
      const fromBank = Math.min(wallet.bank, remaining);
      wallet.bank -= fromBank;
      remaining -= fromBank;
      if (remaining > 0) {
        wallet.cash = Math.max(0, wallet.cash - remaining);
      }
    }
    wallet._lastKnownTotal = wallet.cash + wallet.bank;
    if (G.sim) G.sim.money = wallet._lastKnownTotal;
    persist();
  }

  function loadInitial() {
    const diffId = (G.sim && G.sim.difficulty) || 'normal';
    const currentSimMoney = Math.max(0, Math.round(Number(G.sim && G.sim.money) || 0));
    let loaded = false;
    try {
      const raw = window.localStorage.getItem(WALLET_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && Number.isFinite(Number(parsed.cash)) && Number.isFinite(Number(parsed.bank))) {
          wallet.cash = Math.max(0, Math.round(Number(parsed.cash)));
          wallet.bank = Math.max(0, Math.round(Number(parsed.bank)));
          wallet.deposit = Math.max(0, Math.round(Number(parsed.deposit) || 0));
          wallet.qrisUnlocked = Object.assign(
            { bakso: false, warung: false, gorengan: false },
            parsed.qrisUnlocked || {}
          );
          wallet.transactions = Array.isArray(parsed.transactions) ? parsed.transactions.slice(0, 30) : [];
          loaded = true;
        }
      }
    } catch (_) {}

    if (!loaded) {
      const split = splitInitialMoney(currentSimMoney, diffId);
      wallet.cash = split.cash;
      wallet.bank = split.bank;
      persist();
    }
    syncSimMoney();
  }

  function resetWalletForDifficulty(diffId = 'normal', startMoney = 350000) {
    const split = splitInitialMoney(startMoney, diffId);
    wallet.cash = split.cash;
    wallet.bank = split.bank;
    wallet.deposit = 0;
    wallet.qrisUnlocked = { bakso: false, warung: false, gorengan: false };
    wallet.transactions = [];
    syncSimMoney();
    persist();
    emitChange('reset');
  }

  function getPaymentRules(placeId) {
    const def = getInteriorDef(placeId);
    const base = def && def.paymentRules
      ? def.paymentRules
      : { allowed: ['cash', 'qris'], earnTo: 'bank', qrisUnlockable: false };
    const allowed = Array.isArray(base.allowed) ? [...base.allowed] : ['cash', 'qris'];
    if (base.qrisUnlockable && wallet.qrisUnlocked[placeId] && !allowed.includes('qris')) {
      allowed.push('qris');
    }
    return {
      allowed,
      earnTo: base.earnTo || 'bank',
      qrisUnlockable: !!base.qrisUnlockable,
      qrisActive: allowed.includes('qris')
    };
  }

  function unlockQrisFor(placeId) {
    if (!placeId) return false;
    wallet.qrisUnlocked[placeId] = true;
    persist();
    emitChange('qris_unlock');
    return true;
  }

  function canPay(amount, allowed = ['cash', 'qris']) {
    reconcileWithSim();
    const amt = Math.max(0, Math.round(Number(amount) || 0));
    const list = Array.isArray(allowed) ? allowed : [allowed];
    if (list.includes('cash') && wallet.cash >= amt) return { ok: true, method: 'cash' };
    if (list.includes('qris') && wallet.bank >= amt) return { ok: true, method: 'qris' };
    return { ok: false, method: null };
  }

  function pay(amount, opts = {}) {
    reconcileWithSim();
    const amt = Math.max(0, Math.round(Number(amount) || 0));
    const allowed = Array.isArray(opts.allowed) ? opts.allowed : ['cash', 'qris'];
    const preferred = opts.preferred || allowed[0] || 'cash';
    const order = [preferred, ...allowed.filter((m) => m !== preferred)];

    let chosen = null;
    for (let i = 0; i < order.length; i++) {
      const m = order[i];
      if (m === 'cash' && wallet.cash >= amt) { chosen = 'cash'; break; }
      if (m === 'qris' && wallet.bank >= amt) { chosen = 'qris'; break; }
    }

    if (!chosen) {
      if (opts.allowSplit && allowed.includes('qris') && allowed.includes('cash') && (wallet.cash + wallet.bank) >= amt) {
        const first = preferred === 'cash' ? 'cash' : 'bank';
        const second = first === 'cash' ? 'bank' : 'cash';
        const takeFirst = Math.min(wallet[first], amt);
        const takeSecond = amt - takeFirst;
        wallet[first] -= takeFirst;
        wallet[second] -= takeSecond;
        if (G.sim && !opts.skipDailyStat) G.sim.spentToday = (G.sim.spentToday || 0) + amt;
        pushTx(opts.label || 'Pembayaran (Tunai+Bank)', amt, 'split', 'out', opts.source || '');
        syncSimMoney();
        persist();
        emitChange('pay');
        if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
        return { ok: true, method: 'split', fromBank: first === 'bank' ? takeFirst : takeSecond, fromCash: first === 'cash' ? takeFirst : takeSecond };
      }
      return {
        ok: false,
        method: null,
        reason: allowed.includes('qris') ? 'Saldo Tunai & Bank belum cukup' : 'Uang tunai di dompet kurang — tarik tunai dulu!'
      };
    }

    if (chosen === 'cash') wallet.cash -= amt;
    else wallet.bank -= amt;

    if (G.sim && !opts.skipDailyStat) G.sim.spentToday = (G.sim.spentToday || 0) + amt;
    pushTx(opts.label || 'Pembayaran', amt, chosen === 'cash' ? 'cash' : 'bank', 'out', opts.source || '');
    syncSimMoney();
    persist();
    emitChange('pay');
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    return { ok: true, method: chosen };
  }

  function earn(amount, opts = {}) {
    reconcileWithSim();
    const amt = Math.max(0, Math.round(Number(amount) || 0));
    const rawTo = opts.to || opts.pocket;
    const to = rawTo === 'cash' ? 'cash' : 'bank';
    if (to === 'cash') wallet.cash += amt;
    else wallet.bank += amt;

    if (G.sim && !opts.skipDailyStat) G.sim.earnedToday = (G.sim.earnedToday || 0) + amt;
    pushTx(opts.label || 'Pemasukan', amt, to, 'in', opts.source || '');
    syncSimMoney();
    persist();
    emitChange('earn');
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    return { ok: true, to, amount: amt };
  }

  function withdrawCash(amount, opts = {}) {
    reconcileWithSim();
    const amt = Math.max(0, Math.round(Number(amount) || 0));
    const fee = Math.max(0, Math.round(Number(opts.adminFee) || 0));
    const totalDebit = amt + fee;
    if (amt <= 0) return { ok: false, reason: 'Nominal harus lebih dari 0' };
    if (wallet.bank < totalDebit) return { ok: false, reason: 'Saldo Bank belum cukup' };
    wallet.bank -= totalDebit;
    wallet.cash += amt;
    pushTx(`Tarik Tunai${fee > 0 ? ' (Admin ' + fee + ')' : ''}`, amt, 'cash', 'in', opts.source || 'atm');
    syncSimMoney();
    persist();
    emitChange('withdraw');
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    return { ok: true, amount: amt, adminFee: fee };
  }

  function depositCash(amount, opts = {}) {
    reconcileWithSim();
    const amt = Math.max(0, Math.round(Number(amount) || 0));
    if (amt <= 0) return { ok: false, reason: 'Nominal harus lebih dari 0' };
    if (wallet.cash < amt) return { ok: false, reason: 'Uang tunai di dompet kurang' };
    wallet.cash -= amt;
    wallet.bank += amt;
    pushTx('Setor Tunai ke Bank', amt, 'bank', 'in', opts.source || 'bank');
    syncSimMoney();
    persist();
    emitChange('deposit');
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    return { ok: true, amount: amt };
  }

  function moveToDeposit(amount, opts = {}) {
    reconcileWithSim();
    const amt = Math.max(0, Math.round(Number(amount) || 0));
    if (amt <= 0) return { ok: false, reason: 'Nominal harus lebih dari 0' };
    if (wallet.bank < amt) return { ok: false, reason: 'Saldo Bank kurang untuk deposito' };
    wallet.bank -= amt;
    wallet.deposit = (wallet.deposit || 0) + amt;
    pushTx(opts.label || 'Setor Deposito', amt, 'bank', 'out', opts.source || 'bank_melati');
    syncSimMoney();
    persist();
    emitChange('savings_in');
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    return { ok: true, amount: amt, deposit: wallet.deposit };
  }

  function withdrawFromDeposit(amount, opts = {}) {
    reconcileWithSim();
    const req = Math.max(0, Math.round(Number(amount) || 0));
    const amt = Math.min(wallet.deposit || 0, req);
    if (amt <= 0) return { ok: false, reason: 'Belum ada deposito' };
    wallet.deposit -= amt;
    wallet.bank += amt;
    pushTx(opts.label || 'Cairkan Deposito', amt, 'bank', 'in', opts.source || 'bank_melati');
    syncSimMoney();
    persist();
    emitChange('savings_out');
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    return { ok: true, amount: amt, deposit: wallet.deposit };
  }

  // Risk helper: fainting / brawl loss / pickpocket only loses pocket cash — bank is safe!
  function loseCashOnly(amount, opts = {}) {
    reconcileWithSim();
    const amt = Math.max(0, Math.round(Number(amount) || 0));
    const lost = Math.min(wallet.cash, amt);
    if (lost <= 0) return { lost: 0 };
    wallet.cash -= lost;
    pushTx(opts.label || 'Kehilangan Tunai', lost, 'cash', 'out', opts.source || 'risk');
    syncSimMoney();
    persist();
    emitChange('lose_cash');
    if (typeof G.updateSimHUD === 'function') G.updateSimHUD();
    return { lost };
  }

  function formatShortRp(n) {
    const v = Math.max(0, Math.round(Number(n) || 0));
    if (v >= 1000000000) return (v / 1000000000).toFixed(1).replace(/\.0$/, '') + 'M';
    if (v >= 1000000) return (v / 1000000).toFixed(1).replace(/\.0$/, '') + 'jt';
    if (v >= 1000) return Math.round(v / 1000) + 'rb';
    return String(v);
  }

  function formatWalletPillsHTML(opts = {}) {
    reconcileWithSim();
    const cashOnly = !!opts.cashOnly;
    const cashColor = opts.cashColor || '#16a34a';
    const bankColor = opts.bankColor || '#0284c7';
    const iconSize = opts.iconSize || 13;
    const cashSvg = `<svg width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="${cashColor}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;vertical-align:middle;" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/></svg>`;
    const bankSvg = `<svg width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="${bankColor}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;vertical-align:middle;" aria-hidden="true"><path d="M3 10l9-6 9 6"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20h18"/></svg>`;
    const cashTitle = `Tunai (Dompet): Rp ${wallet.cash.toLocaleString('id-ID')}`;
    const bankTitle = `Saldo Bank / QRIS: Rp ${wallet.bank.toLocaleString('id-ID')}`;
    const cashPart = `<span style="display:inline-flex;align-items:center;gap:3px;white-space:nowrap;" title="${cashTitle}" aria-label="${cashTitle}">${cashSvg}<span>${formatShortRp(wallet.cash)}</span></span>`;
    if (cashOnly) return cashPart;
    const bankPart = `<span style="display:inline-flex;align-items:center;gap:3px;white-space:nowrap;" title="${bankTitle}" aria-label="${bankTitle}">${bankSvg}<span>${formatShortRp(wallet.bank)}</span></span>`;
    return `<span style="display:inline-flex;align-items:center;gap:7px;white-space:nowrap;">${cashPart}<span style="width:1px;height:11px;background:currentColor;opacity:.22;display:inline-block;" aria-hidden="true"></span>${bankPart}</span>`;
  }

  function syncModalWalletPill(el, opts = {}) {
    if (!el) return;
    const prev = el.previousElementSibling;
    if (prev && prev.tagName && prev.tagName.toLowerCase() === 'svg') {
      prev.style.display = 'none';
    }
    reconcileWithSim();
    const cashOnly = !!opts.cashOnly;
    const sig = `${wallet.cash}|${wallet.bank}|${cashOnly ? 1 : 0}`;
    if (el.dataset.walletSig !== sig) {
      el.dataset.walletSig = sig;
      el.innerHTML = formatWalletPillsHTML({
        cashOnly,
        iconSize: opts.iconSize || 13,
        cashColor: opts.cashColor || '#4ade80',
        bankColor: opts.bankColor || '#38bdf8'
      });
      el.title = cashOnly
        ? `Tunai: Rp ${wallet.cash.toLocaleString('id-ID')}`
        : `Tunai: Rp ${wallet.cash.toLocaleString('id-ID')} · Bank/QRIS: Rp ${wallet.bank.toLocaleString('id-ID')}`;
    }
    if (!el.dataset.kospayClickBound) {
      el.dataset.kospayClickBound = '1';
      el.style.cursor = 'pointer';
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof G.openGtaPhone === 'function') G.openGtaPhone('kospay', null, true);
      });
    }
  }

  loadInitial();

  const api = {
    state: wallet,
    reconcileWithSim,
    syncSimMoney,
    resetWalletForDifficulty,
    getPaymentRules,
    unlockQrisFor,
    canPay,
    pay,
    earn,
    withdrawCash,
    depositCash,
    moveToDeposit,
    withdrawFromDeposit,
    loseCashOnly,
    formatShortRp,
    formatWalletPillsHTML,
    syncModalWalletPill
  };

  G.wallet = wallet;
  G.walletAPI = api;
  G.formatWalletPillsHTML = formatWalletPillsHTML;
  G.syncModalWalletPill = syncModalWalletPill;
  G.pay = pay;
  G.earn = earn;
  G.canPay = canPay;
  G.withdrawCash = withdrawCash;
  G.depositCash = depositCash;
  G.getPaymentRules = getPaymentRules;
  G.unlockQrisFor = unlockQrisFor;
  G.resetWalletForDifficulty = resetWalletForDifficulty;
  G.reconcileWalletWithSim = reconcileWithSim;
  G.syncWalletSimMoney = syncSimMoney;
  G.saveWallet = persist;
  G.pushWalletTx = pushTx;
  if (typeof window !== 'undefined') window.KosWallet = api;
  return api;
}
