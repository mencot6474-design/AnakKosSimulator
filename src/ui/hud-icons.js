// HUD Icon Registry & Pop-Out Icon Decorator (migrated from script_03 + script_04)
window.RBX_HUD_ICONS = {"icPhone": "./game-assets/images/img_e2293f21e74319.webp", "icHelmet": "./game-assets/images/img_6bb387cabf5297.webp", "icKey": "./game-assets/images/img_88ae9742449566.webp", "icWallet": "./game-assets/images/img_315ba809b51f34.webp", "icCoffee": "./game-assets/images/img_0149cec967cf4b.webp", "icBakso": "./game-assets/images/img_905a7b7356f672.webp", "icFist": "./game-assets/images/img_4dd0e289394f93.webp", "icStar": "./game-assets/images/img_b16b50e1ce0b81.webp"};
    (function applyRbxHudIcons() {
      const els = document.querySelectorAll('[data-rbx-icon]');
      for (let i = 0; i < els.length; i++) {
        const key = els[i].getAttribute('data-rbx-icon');
        if (window.RBX_HUD_ICONS[key]) els[i].src = window.RBX_HUD_ICONS[key];
      }
    })();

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
