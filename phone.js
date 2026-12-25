/* ─────────────────────────────────────────
   Phone: home screen, gestures and back navigation.
   The look is in phone.css (iOS or Android, from html[data-phone]).
   ───────────────────────────────────────── */
const inPreview = 'preview' in document.documentElement.dataset; // Phone Preview on a computer

// ── Home screen ──────────────────────────
// A card that says who this is, then the apps that aren't already in the dock.
iconsEl.insertAdjacentHTML('beforebegin', `
  <button class="ph-card" data-open="about">
    <img src="assets/jeevan.jpg" alt="" width="64" height="64">
    <span><b>Jeevan Bhandari</b><span class="ph-role">iOS Engineer · Flutter Developer</span>
    <small><i class="dot"></i><span class="ph-now"></span></small></span>
  </button>`);
[['github', 'GitHub', GITHUB_URL], ['linkedin', 'LinkedIn', LINKEDIN_URL]].forEach(([id, label, href]) => {
  iconsEl.insertAdjacentHTML('beforeend', `<a class="d-icon ph-link" href="${href}" target="_blank" rel="noopener"><i class="app-ico">${appIcon(id)}</i><span>${label}</span></a>`);
});
desktop.insertAdjacentHTML('beforeend', `
  <button class="ph-search" aria-label="Search">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.7-1.8L20 20"/></svg><span>Search</span>
  </button>`);
$('.ph-search').addEventListener('click', () => openSpotlight());

const phNow = () => {
  $('.ph-now').textContent = `${new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Kathmandu', hour: 'numeric', minute: '2-digit' })} in Kathmandu`;
};
phNow();
setInterval(phNow, 5000);

// ── Opening apps ─────────────────────────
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

// ── Gestures ─────────────────────────────
document.body.insertAdjacentHTML('beforeend', '<button class="ph-home" aria-label="Home screen"></button>');
const homeBar = $('.ph-home');
homeBar.addEventListener('click', goHome);

// calls fn(dy) after a mostly vertical swipe
function onSwipe(el, fn) {
  let from = null;
  el.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY }; });
  window.addEventListener('pointercancel', () => { from = null; });
  window.addEventListener('pointerup', (e) => { // a mouse can let go outside the element
    if (!from) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    from = null;
    if (isPhone() && Math.abs(dy) > 45 && Math.abs(dy) > Math.abs(dx) * 1.5) fn(dy);
  });
}
homeBar.addEventListener('pointerdown', (e) => homeBar.setPointerCapture(e.pointerId));
onSwipe(homeBar, (dy) => { if (dy < 0) goHome(); });
onSwipe(lockEl, (dy) => { if (dy < 0) unlock(); });

// ── App drawer ───────────────────────────
// Android only: swipe up on the home screen (or dock) for every app; swipe down to close it.
// Search has its own button, so no swipe opens it.
lpSearch.placeholder = isPhone() ? 'Search apps' : lpSearch.placeholder;
let swiped = false;
const drawerSwipe = (dy) => {
  if (dy > 0 || open.size) return;
  swiped = true; // the finger may have started on an icon: that isn't a tap
  setTimeout(() => { swiped = false; }, 60);
  openLaunchpad();
  if (drawerOpen()) holdBack();
};
onSwipe(desktop, drawerSwipe);
onSwipe(dock, drawerSwipe);
document.addEventListener('click', (e) => { if (swiped) { e.preventDefault(); e.stopPropagation(); } }, true);
[desktop, dock, lp].forEach((el) => el.addEventListener('dragstart', (e) => { if (isPhone()) e.preventDefault(); }));

// ── Home screen pages ────────────────────
// iOS only: swipe sideways for the apps that aren't on the first page.
desktop.insertAdjacentHTML('beforeend', `
  <div class="ph-pages">
    <div class="ph-page"></div>
    <div class="ph-page ph-more"><div class="icons">${['readme', 'calendar', 'calculator', 'paint', 'tiles', 'snake', 'memory', 'puzzle'].map((id) => `
      <button class="d-icon" data-open="${id}"><i class="app-ico">${appIcon(id)}</i><span>${APPS[id].label}</span></button>`).join('')}
    </div></div>
  </div>
  <div class="ph-dots">
    <button aria-label="Home screen page 1" aria-current="true"></button><button aria-label="Home screen page 2"></button>
  </div>`);
const pages = $('.ph-pages');
const dots = [...document.querySelectorAll('.ph-dots button')];
$('.ph-page', pages).append($('.ph-card'), iconsEl);
const pageNow = () => Math.round(pages.scrollLeft / (pages.clientWidth || 1));
const showPage = (i) => pages.scrollTo({ left: i * pages.clientWidth, behavior: reducedMotion() ? 'auto' : 'smooth' });
pages.addEventListener('scroll', () => {
  dots.forEach((d, i) => (i === pageNow() ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
}, { passive: true });
dots.forEach((d, i) => d.addEventListener('click', () => showPage(i)));

// Fingers scroll the pages themselves. A mouse (Phone Preview) or a swipe along the dock needs a hand.
let sideFrom = null;
[desktop, dock].forEach((el) => el.addEventListener('pointerdown', (e) => {
  sideFrom = e.pointerType === 'mouse' || el === dock ? { x: e.clientX, y: e.clientY, page: pageNow() } : null;
}));
addEventListener('pointercancel', () => { sideFrom = null; });
addEventListener('pointerup', (e) => {
  if (!sideFrom) return;
  const { x, y, page } = sideFrom;
  sideFrom = null;
  const dx = e.clientX - x;
  if (!isPhone() || open.size || document.documentElement.dataset.phone !== 'ios') return;
  if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(e.clientY - y) * 1.5) return;
  swiped = true;
  setTimeout(() => { swiped = false; }, 60);
  showPage(Math.min(1, Math.max(0, page + (dx < 0 ? 1 : -1))));
});

// switching to the iOS style puts an open drawer away
new MutationObserver(() => {
  if (isPhone() && document.documentElement.dataset.phone !== 'android') closeLaunchpad();
}).observe(document.documentElement, { attributes: true, attributeFilter: ['data-phone'] });

let pull = null;
const pullStart = (y) => { pull = $('.lp-scroll', lp).scrollTop <= 0 ? y : null; };
const pullEnd = (y) => { if (isPhone() && pull !== null && y - pull > 60) closeLaunchpad(); pull = null; };
lp.addEventListener('touchstart', (e) => pullStart(e.touches[0].clientY), { passive: true });
lp.addEventListener('touchend', (e) => pullEnd(e.changedTouches[0].clientY));
lp.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') pullStart(e.clientY); });
lp.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') pullEnd(e.clientY); });
