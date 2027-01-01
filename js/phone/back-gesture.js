/* ─────────────────────────────────────────
   Phone: the back gesture
   iOS: drag from the left edge and the page follows your finger.
   Android: drag in from either edge. An arrow comes out of that side and the app shrinks a little.
   Letting go early cancels it. On Android the phone's own back gesture usually arrives
   first and ends up in the same place (popstate in open-and-back.js).
   ───────────────────────────────────────── */

const EDGE = 28; // how close to the side a drag has to start, in px
document.body.insertAdjacentHTML('beforeend', `
  <div class="ph-arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="m14 6-6 6 6 6"/></svg></div>`);
const arrow = $('.ph-arrow');

let drag = null;
const canGoBack = () => isPhone() && lockEl.hidden && (open.size > 0 || (isAndroid() && (drawerOpen() || spotlightOpen())));

function dragStart(x, y) {
  drag = null;
  if (!canGoBack()) return false;
  const android = isAndroid();
  const side = x <= EDGE ? 1 : android && x >= innerWidth - EDGE ? -1 : 0;
  if (!side || (!android && (viewer.open || spotlightOpen()))) return false;
  drag = { x, y, side, android, on: false, go: false, dx: 0, speed: 0, at: performance.now() };
  return true;
}

// what moves: the page inside the app, or the whole app
function pickUp() {
  drag.on = true;
  const win = viewer.open || spotlightOpen() || drawerOpen() ? null : topWindow();
  if (!win) return;
  drag.page = !!pageBack(win);
  if (drag.page && drag.android) return; // the arrow is enough there
  drag.el = drag.page ? $('.win-body', win).firstElementChild : win;
  drag.el.classList.add('ph-held');
  if (drag.page) return;
  document.body.classList.add('ph-peek');
  drag.under = [...open.values()].filter((w) => w !== win).sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  drag.under?.classList.add('ph-held');
}

function dragMove(x, y) {
  if (!drag) return false;
  const dx = Math.max(0, (x - drag.x) * drag.side);
  if (!drag.on) {
    if (Math.abs(y - drag.y) > 12 && Math.abs(y - drag.y) > dx) { drag = null; return false; } // it's a scroll
    if (dx < 8) return false;
    pickUp();
  }
  const now = performance.now();
  drag.speed = (dx - drag.dx) / Math.max(1, now - drag.at); // px per ms
  drag.at = now;
  drag.dx = dx;
  const { el, side } = drag;
  if (drag.android) {
    const p = Math.min(1, dx / 160);
    const ready = dx > 64;
    if (ready && !drag.go) navigator.vibrate?.(8);
    drag.go = ready;
    arrow.classList.add('held');
    arrow.classList.toggle('ready', ready);
    arrow.dataset.side = side > 0 ? 'left' : 'right';
    arrow.style.top = `${Math.min(innerHeight - 60, Math.max(60, y - 30))}px`;
    arrow.style.width = `${42 + Math.min(26, dx * 0.16)}px`;
    arrow.style.transform = `translateX(${side * (Math.min(1, dx / 64) * 56 - 48)}px)`;
    if (el) {
      el.style.transformOrigin = `${side > 0 ? 100 : 0}% ${y}px`;
      el.style.transform = `translateX(${-side * p * 10}px) scale(${1 - p * 0.1})`;
      el.style.borderRadius = `${p * 32}px`;
    }
  } else {
    if (el) el.style.transform = `translateX(${dx}px)`;
    if (drag.under) drag.under.style.transform = `translateX(${-26 * (1 - dx / innerWidth)}%)`;
  }
  return true;
}

function dragEnd(cancelled) {
  if (!drag) return false;
  const { on, el, page, under, android, dx } = drag;
  const speed = performance.now() - drag.at < 120 ? drag.speed : 0; // the finger stopped before letting go
  const go = on && !cancelled && (android ? drag.go : speed > 0.45 || (dx > innerWidth * 0.36 && speed > -0.3)); // iOS: a flick, or far enough
  drag = null;
  if (!on) return false;
  arrow.classList.remove('held', 'ready');
  arrow.style.transform = '';
  document.body.classList.remove('ph-peek');
  [el, under].forEach((x) => x?.classList.remove('ph-held'));
  if (under) under.style.transform = '';
  if (el) el.style.borderRadius = '';

  if (go && el && !android) { // slide the rest of the way off, then go back for real
    el.classList.add('ph-slide');
    el.style.transform = 'translateX(100%)';
    if (!page) { phoneBack(); return true; }
    const win = el.closest('.win');
    setTimeout(() => {
      el.classList.remove('ph-slide');
      el.style.transform = '';
      if (!win.isConnected || win.classList.contains('closing') || !pageBack(win)) return;
      phoneBack();
      el.classList.add('ph-return');
      setTimeout(() => el.classList.remove('ph-return'), 320);
    }, reducedMotion() ? 0 : 200);
    return true;
  }
  if (el) { // back to where it was, or into the closing animation from here
    el.classList.add('ph-settle');
    el.style.transform = '';
    setTimeout(() => el.classList.remove('ph-settle'), 320);
  }
  if (go) phoneBack();
  return true;
}

// Fingers. Starting at the edge belongs to this gesture, so games and galleries don't see it.
const stop = (e) => { if (drag) e.stopPropagation(); };
addEventListener('touchstart', (e) => {
  if (e.touches.length > 1) { if (drag) dragEnd(true); return; }
  const { clientX: x, clientY: y } = e.touches[0];
  if (!dragStart(x, y)) return;
  e.stopPropagation();
  if (!drag.android && x < 20 && e.cancelable) e.preventDefault(); // or Safari swipes the whole site back
}, { capture: true, passive: false });
addEventListener('touchmove', (e) => {
  if (!drag) return;
  if (dragMove(e.touches[0].clientX, e.touches[0].clientY) && e.cancelable) e.preventDefault();
  stop(e);
}, { capture: true, passive: false });
addEventListener('touchend', (e) => { stop(e); if (dragEnd(false) && e.cancelable) e.preventDefault(); }, { capture: true, passive: false });
addEventListener('touchcancel', () => dragEnd(true), true);

// A mouse does the same in Phone Preview.
addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') {
    if (e.button === 0 && dragStart(e.clientX, e.clientY)) e.stopPropagation();
  } else if (canGoBack() && (e.clientX <= EDGE || (isAndroid() && e.clientX >= innerWidth - EDGE))) e.stopPropagation();
}, true);
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && drag) { dragMove(e.clientX, e.clientY); stop(e); } }, true);
addEventListener('pointerup', (e) => {
  if (e.pointerType !== 'mouse' || !drag) return;
  stop(e);
  if (!dragEnd(false)) return;
  swiped = true; // letting go isn't a click
  setTimeout(() => { swiped = false; }, 60);
}, true);
addEventListener('selectstart', (e) => { if (drag) e.preventDefault(); }, true);
