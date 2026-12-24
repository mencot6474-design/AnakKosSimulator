(function buildRealInzoiKosHud() {
  // Physically relocate .stat-bars into the bottom-center horizontal dock
  // (keeps all IDs intact: bar-energy, bar-hunger, bar-mood, txt-energy, etc.)
  const statBars = document.querySelector('.stat-cluster .stat-bars');
  if (statBars && !document.getElementById('v181-status-dock')) {
    const dock = document.createElement('div');
    dock.id = 'v181-status-dock';
    dock.appendChild(statBars);
    document.body.appendChild(dock);
  }

  // Smooth inZOI-style glass ripple on touch
  const RIPPLE_SEL = '#v17-top-controls .v17-ctrl-fab, #v17-icon-drawer button, #hotbar .hot-slot, #action-buttons .circle-act, #buku-target-pill';
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest && e.target.closest(RIPPLE_SEL);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const sz = Math.max(rect.width, rect.height, 36);
    const r = document.createElement('span');
    r.className = 'fg-ripple';
    r.style.width = r.style.height = sz + 'px';
    r.style.left = (e.clientX - rect.left) + 'px';
    r.style.top = (e.clientY - rect.top) + 'px';
    el.appendChild(r);
    setTimeout(() => r.remove(), 450);
  }, { passive: true });

  // Low-stat pulse (< 20%) — skip cleanly when hidden or on title screen
  setInterval(() => {
    if (document.hidden || document.body.classList.contains('kos-menu-open')) return;
    ['bar-energy', 'bar-hunger', 'bar-mood'].forEach(id => {
      const bar = document.getElementById(id);
      if (!bar) return;
      const pct = parseFloat(bar.style.width || '100');
      bar.classList.toggle('fg-is-low', !isNaN(pct) && pct < 20);
    });
  }, 750);
})();
