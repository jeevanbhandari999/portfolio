/* ─────────────────────────────────────────
   Phone: opening apps and going back
   ───────────────────────────────────────── */

// From the home screen an app grows out of the icon you tapped;
// from inside another app it slides in on top.
let tapX = innerWidth / 2;
let tapY = innerHeight / 2;
document.addEventListener('pointerdown', (e) => {
  const icon = e.target.closest?.('.d-icon, .dock-item, .ph-card, .lp-app');
  if (!icon) return;
  const r = icon.getBoundingClientRect();
  tapX = r.left + r.width / 2;
  tapY = r.top + r.height / 2;
}, true);

const themeMeta = document.querySelector('meta[name="theme-color"]');
let homeTint = themeMeta.content;
let holding = !!history.state?.ph; // one history entry stands for "an app is open"

function holdBack() {
  if (holding || inPreview) return;
  history.pushState({ ph: 1 }, '');
  holding = true;
}

new MutationObserver((changes) => {
  if (!isPhone()) return;
  changes.flatMap((c) => [...c.addedNodes]).forEach((win) => {
    win.classList.toggle('ph-push', open.size > 1);
    win.style.transformOrigin = `${tapX}px ${tapY}px`;
    $('.light.close', win).setAttribute('aria-label', 'Back');
  });
  if (open.size) holdBack();
}).observe(winLayer, { childList: true });

// the browser's own bars match whatever is on screen
new MutationObserver(() => {
  if (!isPhone()) return;
  const inApp = document.body.classList.contains('app-open');
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--ph-bg').trim();
  if (themeMeta.content !== bg) homeTint = themeMeta.content;
  themeMeta.content = inApp ? bg : homeTint;
}).observe(document.body, { attributes: true, attributeFilter: ['class'] });

// ── Going back ───────────────────────────
const settingsPane = (win) => win?.dataset.app === 'settings' && $('.sys', win).dataset.view === 'pane';
const drawerOpen = () => lp.classList.contains('open');
const casePage = (win) => win?.dataset.app === 'projects' && !!win.api?.current?.();
function phoneBack() {
  const win = topWindow();
  if (viewer.open) viewer.close();
  else if (spotlightOpen()) closeSpotlight();
  else if (drawerOpen()) closeLaunchpad();
  else if (settingsPane(win)) $('.sys-back', win).click();
  else if (casePage(win)) win.api.back();
  else if (win) closeApp(win);
}
function goHome() {
  closeLaunchpad();
  const top = topWindow();
  [...open.values()].forEach((w) => {
    if (w !== top) w.style.display = 'none';
    else w.classList.remove('ph-push');
    closeApp(w);
  });
}
// one back button for everything: inside Settings or a project it returns to the list first
document.addEventListener('click', (e) => {
  const win = e.target.closest?.('.light.close')?.closest('.win');
  if (!win || !isPhone() || !(settingsPane(win) || casePage(win))) return;
  e.stopPropagation();
  phoneBack();
}, true);
// the phone's own back button or swipe goes back in here instead of leaving the site
addEventListener('popstate', () => {
  if (!isPhone() || inPreview) return;
  holding = false;
  if (!open.size && !drawerOpen()) { history.back(); return; } // everything was closed already: really leave
  phoneBack();
  if (open.size) holdBack();
});
