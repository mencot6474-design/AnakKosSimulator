(function(){
  function mountKosWorkSidebarStatus(){
    const sidebar = document.querySelector('#modal-pc .kw-sidebar');
    const bar = document.getElementById('kw-rig-bonus-bar');
    if (sidebar && bar && bar.parentElement !== sidebar) {
      sidebar.appendChild(bar);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountKosWorkSidebarStatus);
  else mountKosWorkSidebarStatus();
})();
