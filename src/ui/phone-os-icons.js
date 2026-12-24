(function() {
  const APP_SVGS = {
    kosmart: '<svg class="v186-app-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11 14.5c0-3.2 2.4-6.5 4.8-7.4 1.3-.5 2.4.7 1.7 2.1L15 14.5h-4z" fill="rgba(255,255,255,0.88)"/><path d="M22.2 7.5c.8 1.1.5 2.6-.3 3.7l-1.9 3.3h4.5l1.3-3.6c.4-1.2-.2-2.6-1.4-3.1-.8-.3-1.6-.4-2.2-.3z" fill="rgba(255,255,255,0.92)"/><rect x="6.5" y="14.5" width="23" height="3.2" rx="1.6" fill="#FFFFFF"/><path d="M8.5 17.5h19l-2 10.2a2.6 2.6 0 0 1-2.55 2.1H13.05a2.6 2.6 0 0 1-2.55-2.1l-2-10.2z" fill="rgba(255,255,255,0.95)"/><path d="M13.5 21v5.5M18 21v5.5M22.5 21v5.5" stroke="#E85A34" stroke-width="2.1" stroke-linecap="round"/></svg>',
    kosjek: '<svg class="v186-app-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.5 6.2a4.3 4.3 0 0 1 4.3 4.3c0 3-4.3 7-4.3 7s-4.3-4-4.3-7a4.3 4.3 0 0 1 4.3-4.3zm0 2.6a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4z" fill="#FFFFFF"/><path d="M22.5 11.5h3.2l2.1 7.2h1.4a3 3 0 0 1 2.8 3.9H8.2a3.8 3.8 0 0 1 3.7-3.2h6.8l2.5-5.6h-2.5" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="11.5" cy="25.5" r="3.2" stroke="#FFFFFF" stroke-width="2.2" fill="rgba(255,255,255,0.2)"/><circle cx="26.2" cy="25.5" r="3.2" stroke="#FFFFFF" stroke-width="2.2" fill="rgba(255,255,255,0.2)"/></svg>',
    kospay: '<svg class="v186-app-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.5 11.5l13.2-3.4a1.8 1.8 0 0 1 2.2 1.3l.7 2.6H9.5v-.5z" fill="rgba(255,255,255,0.8)"/><rect x="6.5" y="12" width="22.5" height="16.5" rx="4.2" fill="#FFFFFF"/><rect x="21.5" y="17.2" width="8.5" height="6.2" rx="2.4" fill="#18848E" stroke="#FFFFFF" stroke-width="1.6"/><circle cx="24.8" cy="20.3" r="1.4" fill="#FFFFFF"/></svg>',
    whatup: '<svg class="v186-app-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 7.5c6.4 0 11.5 4.4 11.5 9.8 0 5.4-5.1 9.8-11.5 9.8-1.6 0-3.2-.3-4.6-.8l-5.2 2 1.5-4.3c-2-1.7-3.2-4.1-3.2-6.7 0-5.4 5.1-9.8 11.5-9.8z" fill="#FFFFFF"/><circle cx="13.4" cy="17.3" r="1.7" fill="#28B335"/><circle cx="18" cy="17.3" r="1.7" fill="#28B335"/><circle cx="22.6" cy="17.3" r="1.7" fill="#28B335"/></svg>',
    kondisi: '<svg class="v186-app-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18 29.2s-10.8-6.7-10.8-14.2a6.2 6.2 0 0 1 10.8-4.1A6.2 6.2 0 0 1 28.8 15c0 7.5-10.8 14.2-10.8 14.2z" fill="#FFFFFF"/><path d="M8.5 18.2h4.6l2-4.4 2.8 8.4 2.4-5.2 1.6 1.2h5.6" stroke="#E03D58" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    setelan: '<svg class="v186-app-svg" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15.8 6.5h4.4l.8 3a9.1 9.1 0 0 1 2.2.9l2.6-1.5 3.1 3.1-1.5 2.6c.4.7.7 1.4.9 2.2l3 .8v4.4l-3 .8a9.1 9.1 0 0 1-.9 2.2l1.5 2.6-3.1 3.1-2.6-1.5a9.1 9.1 0 0 1-2.2.9l-.8 3h-4.4l-.8-3a9.1 9.1 0 0 1-2.2-.9l-2.6 1.5-3.1-3.1 1.5-2.6a9.1 9.1 0 0 1-.9-2.2l-3-.8v-4.4l3-.8c.2-.8.5-1.5.9-2.2l-1.5-2.6 3.1-3.1 2.6 1.5c.7-.4 1.4-.7 2.2-.9l.8-3z" fill="#FFFFFF"/><circle cx="18" cy="18" r="4.6" fill="#556880"/></svg>'
  };

  const MINI_SVGS = {
    wu: '<svg width="14" height="14" viewBox="0 0 24 24" fill="#FFFFFF"><path d="M12 4C6.9 4 2.8 7.5 2.8 11.8c0 2 .9 3.9 2.4 5.2L4 20.5l4-1.5c1.2.4 2.6.6 4 .6 5.1 0 9.2-3.5 9.2-7.8S17.1 4 12 4z"/></svg>',
    kp: '<svg width="14" height="14" viewBox="0 0 24 24" fill="#FFFFFF"><rect x="3" y="6" width="18" height="13" rx="3"/><circle cx="17" cy="12.5" r="1.5" fill="#18848E"/></svg>',
    kj: '<svg width="14" height="14" viewBox="0 0 24 24" fill="#FFFFFF"><circle cx="12" cy="10" r="3"/><path d="M12 3a7 7 0 0 1 7 7c0 4.5-7 11-7 11S5 14.5 5 10a7 7 0 0 1 7-7z" fill="none" stroke="#FFFFFF" stroke-width="2"/></svg>',
    bell: '<svg width="13" height="13" viewBox="0 0 24 24" fill="#64748B"><path d="M12 22a2.2 2.2 0 0 0 2.2-2.2h-4.4A2.2 2.2 0 0 0 12 22zm6.5-6v-5a6.5 6.5 0 0 0-5-6.3V4a1.5 1.5 0 0 0-3 0v.7a6.5 6.5 0 0 0-5 6.3v5l-1.8 1.8v.9h16.6v-.9L18.5 16z"/></svg>'
  };

  function setupPhoneUI() {
    const screen = document.getElementById('gta-phone-screen');
    if (!screen) return;

    const sysIcons = screen.querySelector('.gta-sys-icons');
    if (sysIcons && !sysIcons.dataset.v186Done) {
      sysIcons.dataset.v186Done = '1';
      sysIcons.innerHTML =
        '<svg width="15" height="11" viewBox="0 0 16 12" fill="#111827"><rect x="0.5" y="7.5" width="2.5" height="4" rx="0.8"/><rect x="4.5" y="5" width="2.5" height="6.5" rx="0.8"/><rect x="8.5" y="2.5" width="2.5" height="9" rx="0.8"/><rect x="12.5" y="0.5" width="2.5" height="11" rx="0.8"/></svg>' +
        '<svg width="15" height="11" viewBox="0 0 18 13" fill="#111827"><path d="M9 9.2a1.65 1.65 0 1 0 0 3.3 1.65 1.65 0 0 0 0-3.3zm-4.1-2.4a5.8 5.8 0 0 1 8.2 0l-1.3 1.3a4 4 0 0 0-5.6 0L4.9 6.8zm-3-3a10 10 0 0 1 14.2 0l-1.3 1.3a8.2 8.2 0 0 0-11.6 0L1.9 3.8z"/></svg>' +
        '<svg width="22" height="11" viewBox="0 0 25 12" fill="#111827"><path fill-rule="evenodd" clip-rule="evenodd" d="M3.2 0.8h15.6A2.6 2.6 0 0 1 21.4 3.4v5.2a2.6 2.6 0 0 1-2.6 2.6H3.2A2.6 2.6 0 0 1 0.6 8.6V3.4A2.6 2.6 0 0 1 3.2 0.8zm0 1.4a1.2 1.2 0 0 0-1.2 1.2v5.2a1.2 1.2 0 0 0 1.2 1.2h15.6a1.2 1.2 0 0 0 1.2-1.2V3.4a1.2 1.2 0 0 0-1.2-1.2H3.2z"/><rect x="3.2" y="3.2" width="13.8" height="5.6" rx="1"/><rect x="22.4" y="3.8" width="2" height="4.4" rx="1"/></svg>';
    }

    screen.querySelectorAll('.gta-app-btn[data-phone-app]').forEach((btn) => {
      const key = btn.getAttribute('data-phone-app');
      const box = btn.querySelector('.gta-app-icon');
      if (box && APP_SVGS[key] && !box.querySelector('svg.v186-app-svg')) {
        box.insertAdjacentHTML('beforeend', APP_SVGS[key]);
      }
    });

    const home = document.getElementById('phone-view-home');
    if (home && !document.getElementById('v186-phone-notif-card')) {
      const card = document.createElement('div');
      card.id = 'v186-phone-notif-card';
      card.innerHTML =
        '<div class="v186-notif-head">' + MINI_SVGS.bell + '<span>Notifikasi</span></div>' +
        '<div id="v186-notif-list" class="v186-notif-list"></div>';
      home.appendChild(card);

      card.addEventListener('click', (e) => {
        const row = e.target.closest('.v186-notif-row[data-jump-app]');
        if (!row) return;
        const app = row.getAttribute('data-jump-app');
        const targetBtn = screen.querySelector('.gta-app-btn[data-phone-app="' + app + '"]');
        if (targetBtn) targetBtn.click();
      });
    }

    syncNotifCard();
  }

  function readBadgeCount(id) {
    const el = document.getElementById(id);
    if (!el || el.classList.contains('empty')) return 0;
    const n = parseInt((el.textContent || '0').trim(), 10);
    return isNaN(n) ? 0 : n;
  }

  function syncNotifCard() {
    if (document.hidden) return;
    const list = document.getElementById('v186-notif-list');
    if (!list) return;
    const wu = readBadgeCount('badge-whatup');
    const kp = readBadgeCount('badge-kospay');
    const kj = readBadgeCount('badge-kosjek');
    const rows = [];
    if (wu > 0) {
      rows.push('<button type="button" class="v186-notif-row" data-jump-app="whatup"><span class="v186-notif-ico wu">' + MINI_SVGS.wu + '</span><span class="v186-notif-txt"><strong>WhatUp</strong><span>Pesan baru masuk</span></span><span class="v186-notif-pill wu">' + wu + '</span></button>');
    }
    if (kp > 0) {
      rows.push('<button type="button" class="v186-notif-row" data-jump-app="kospay"><span class="v186-notif-ico kp">' + MINI_SVGS.kp + '</span><span class="v186-notif-txt"><strong>KosPay</strong><span>Tagihan menunggu</span></span><span class="v186-notif-pill kp">' + kp + '</span></button>');
    }
    if (kj > 0) {
      rows.push('<button type="button" class="v186-notif-row" data-jump-app="kosjek"><span class="v186-notif-ico kj">' + MINI_SVGS.kj + '</span><span class="v186-notif-txt"><strong>KosJek</strong><span>Order siap diambil</span></span><span class="v186-notif-pill kj">' + kj + '</span></button>');
    }
    if (rows.length === 0) {
      rows.push('<div class="v186-notif-row" style="cursor:default;"><span class="v186-notif-ico ok">✓</span><span class="v186-notif-txt"><strong>Semua aman</strong><span>Belum ada notifikasi</span></span></div>');
    }
    const nextHtml = rows.join('');
    if (list.innerHTML !== nextHtml) list.innerHTML = nextHtml;
  }

  function init() {
    setupPhoneUI();
    ['badge-whatup', 'badge-kospay', 'badge-kosjek'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        new MutationObserver(syncNotifCard).observe(el, { attributes: true, childList: true, characterData: true });
      }
    });
    setInterval(syncNotifCard, 1200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
