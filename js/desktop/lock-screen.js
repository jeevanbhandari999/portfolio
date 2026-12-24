/* ─────────────────────────────────────────
   Lock screen
   ───────────────────────────────────────── */

const lockEl = $('#lock');
let lockTimer = null;
let onUnlock = null;
function lockTick() {
  const now = new Date();
  const tz = { timeZone: 'Asia/Kathmandu' };
  $('#lockTime').textContent = now.toLocaleTimeString('en-US', { ...tz, hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/, '');
  $('#lockDate').textContent = now.toLocaleDateString('en-US', { ...tz, weekday: 'long', day: 'numeric', month: 'long' });
}
function lockKey(e) {
  if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab'].includes(e.key)) return;
  e.preventDefault();
  e.stopPropagation();
  unlock();
}
function showLock(then) {
  onUnlock = then || null;
  closeCtx();
  if (typeof closeMbMenu === 'function') closeMbMenu();
  closeLaunchpad();
  if (spotlightOpen()) closeSpotlight();
  lockTick();
  clearInterval(lockTimer);
  lockTimer = setInterval(lockTick, 1000);
  lockEl.hidden = false;
  lockEl.classList.remove('unlocking');
  document.body.classList.add('locked');
  document.addEventListener('keydown', lockKey, true);
  $('#lockEnter').focus({ preventScroll: true });
}
function unlock() {
  if (lockEl.hidden || lockEl.classList.contains('unlocking')) return;
  document.removeEventListener('keydown', lockKey, true);
  lockEl.classList.add('unlocking');
  document.body.classList.remove('locked');
  setTimeout(() => {
    lockEl.hidden = true;
    clearInterval(lockTimer);
    const next = onUnlock;
    onUnlock = null;
    if (next) next(); else focusWin(topWindow());
    peekDock(2600); // show where the dock lives, then tuck it away
  }, reducedMotion() ? 0 : 650);
}
lockEl.addEventListener('click', unlock);

// Settings → Lock Screen: lock after a few minutes without input
let lastInput = Date.now();
['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((t) => document.addEventListener(t, () => { lastInput = Date.now(); }, { passive: true, capture: true }));
setInterval(() => {
  let mins = 0;
  try { mins = +(JSON.parse(store.get('jb-settings') || '{}').lockIdle || 0); } catch { /* never */ }
  if (mins && lockEl.hidden && !document.body.classList.contains('booting') && Date.now() - lastInput > mins * 60e3) showLock();
}, 5000);
