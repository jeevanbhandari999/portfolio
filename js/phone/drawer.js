/* ─────────────────────────────────────────
   Phone: app drawer
   ───────────────────────────────────────── */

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
