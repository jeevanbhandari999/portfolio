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
homeBar.addEventListener('pointerdown', (e) => homeBar.setPointerCapture(e.pointerId));
onSwipe(homeBar, (dy) => { if (dy < 0) goHome(); });
onSwipe(lockEl, (dy) => { if (dy < 0) unlock(); });
