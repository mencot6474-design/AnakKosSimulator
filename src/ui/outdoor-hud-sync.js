(function() {
  function syncOutdoorAvatar() {
    if (document.hidden) return;
    const outImg = document.getElementById('sm2d-avatar-img');
    const inImg = document.querySelector('.hud-glass.stat-cluster .avatar-ring img');
    if (outImg && inImg && inImg.src && outImg.src !== inImg.src) {
      outImg.src = inImg.src;
    }
  }

  const fsBtn = document.getElementById('sm2d-btn-fs');
  if (fsBtn) {
    fsBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const doc = document;
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        if (doc.exitFullscreen) doc.exitFullscreen().catch(() => {});
        else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
      } else {
        const root = doc.documentElement;
        if (root.requestFullscreen) root.requestFullscreen({ navigationUI: 'hide' }).catch(() => { try { root.requestFullscreen().catch(() => {}); } catch(_) {} });
        else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
      }
    });
  }
  setInterval(syncOutdoorAvatar, 350);
  document.addEventListener('DOMContentLoaded', syncOutdoorAvatar);
})();
