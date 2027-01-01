/* ─────────────────────────────────────────
   Phone: opening apps and going back
   ───────────────────────────────────────── */

// From the home screen an app grows out of the icon you tapped;
// from inside another app it slides in on top.
let tapX = innerWidth / 2;
let tapY = innerHeight / 2;
document.addEventListener('pointerdown', (e) => {
  const icon = e.target.closest?.('.d-icon, .dock-item, .ph-card, .lp-app, .ph-wg');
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
const drawerOpen = () => lp.classList.contains('open');
// a page inside an app (a Settings pane, a project, an open photo): returns what goes back to its list
function pageBack(win) {
  const app = win?.dataset.app;
  if (app === 'settings' && $('.sys', win).dataset.view === 'pane') return () => $('.sys-back', win).click();
  if (app === 'projects' && win.api?.current?.()) return () => win.api.back();
  if (app === 'photos' && win.api?.current?.()) return () => $('.pic-back', win).click();
  return null;
}
function phoneBack() {
  const win = topWindow();
  const page = pageBack(win);
  if (viewer.open) viewer.close();
  else if (spotlightOpen()) closeSpotlight();
  else if (drawerOpen()) closeLaunchpad();
  else if (page) page();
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
// one back button for everything: inside Settings, a project or a photo it returns to the list first
document.addEventListener('click', (e) => {
  const win = e.target.closest?.('.light.close')?.closest('.win');
  if (!win || !isPhone() || !pageBack(win)) return;
  e.stopPropagation();
  phoneBack();
}, true);
// the phone's own back button or swipe goes back in here instead of leaving the site
addEventListener('popstate', (e) => {
  if (!isPhone() || inPreview) return;
  holding = false;
  if (!open.size && !drawerOpen()) { history.back(); return; } // everything was closed already: really leave
  const win = topWindow();
  // Safari and Chrome may have slid the page away already, so don't animate it twice
  if (e.hasUAVisualTransition) win?.classList.add('ph-still');
  phoneBack();
  if (open.size) holdBack();
  if (win && open.get(win.dataset.app) === win) win.classList.remove('ph-still');
});
