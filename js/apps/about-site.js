/* ─────────────────────────────────────────
   About This Site
   ───────────────────────────────────────── */

// About This Site: speak the visitor's platform in the tip
APP_INIT.site = (win) => {
  const tip = $('.site-tip', win);
  if (isPhone()) tip.textContent = 'Tap the magnifier in the status bar to search.';
  else if (!/Mac|iPhone|iPad/.test(navigator.platform)) $('kbd', tip).textContent = 'Ctrl K';
};
