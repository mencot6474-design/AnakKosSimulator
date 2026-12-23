// =========================================================================
    // v16.2 UNIFIED ROBLOX POP-OUT ICON DECORATOR (reuses window.RBX_HUD_ICONS)
    // =========================================================================
    (function initRbxAllUiIcons() {
      const icons = window.RBX_HUD_ICONS || {};
      const attach = (sel, key) => {
        const uri = icons[key];
        if (!uri) return;
        const el = document.querySelector(sel);
        if (!el || el.querySelector('.rbx-hdr-icon')) return;
        const img = document.createElement('img');
        img.src = uri;
        img.alt = '';
        img.className = 'rbx-hdr-icon';
        img.setAttribute('aria-hidden', 'true');
        el.prepend(img);
      };
      const run = () => {
        attach('#day-modal-title', 'icStar');
        attach('#wd-modal-title', 'icKey');
        attach('#ss-title', 'icWallet');
        attach('#ny-title', 'icFist');
        attach('#sb-res-title', 'icFist');
        attach('#pov-shop-title', 'icWallet');
        attach('#pov-kosjek-btn', 'icHelmet');
        attach('#sm2d-btn-phone', 'icPhone');
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run);
      } else {
        run();
      }
    })();
