/* ─────────────────────────────────────────
   Phone: gestures
   ───────────────────────────────────────── */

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
// the bar at the bottom: drag it up and the app shrinks with your finger, let go and you're home
let lift = null;
homeBar.addEventListener('pointerdown', (e) => {
  homeBar.setPointerCapture(e.pointerId);
  lift = { x: e.clientX, y: e.clientY, win: drawerOpen() ? null : topWindow(), up: 0 };
});
homeBar.addEventListener('pointermove', (e) => {
  if (!lift) return;
  lift.up = Math.max(0, lift.y - e.clientY);
  if (!lift.win || lift.up < 6) return;
  const p = Math.min(1, lift.up / (innerHeight * 0.55));
  const s = lift.win.style;
  document.body.classList.add('ph-peek');
  lift.win.classList.add('ph-held');
  s.transformOrigin = '50% 100%';
  s.transform = `translate(${(e.clientX - lift.x) * 0.5}px, ${-lift.up * 0.55}px) scale(${1 - p * 0.55})`;
  s.borderRadius = `${20 + p * 24}px`;
});
const letGo = (go) => {
  if (!lift) return;
  const { win, up } = lift;
  lift = null;
  document.body.classList.remove('ph-peek');
  if (win) { // it carries on from where the finger left it, home or back to full size
    win.classList.remove('ph-held');
    win.style.transform = '';
    win.style.borderRadius = '';
  }
  if (go && up > 45) goHome();
};
homeBar.addEventListener('pointerup', () => letGo(true));
homeBar.addEventListener('pointercancel', () => letGo(false));
onSwipe(lockEl, (dy) => { if (dy < 0) unlock(); });
