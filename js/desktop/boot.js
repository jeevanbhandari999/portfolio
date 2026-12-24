/* ─────────────────────────────────────────
   Boot
   Starts everything, so it has to be the last script on the page.
   ───────────────────────────────────────── */

// First visit in a session: boot bar → lock screen → desktop.
// Later reloads in the same session go straight to the desktop.
(() => {
  const boot = $('#boot');
  const bar = $('#bootBar');
  const firstVisit = !sessionStorage.getItem('jb-booted');
  const duration = firstVisit && !reducedMotion() ? 1400 : 250;
  const start = performance.now();
  const enter = () => {
    if (!isPhone()) openApp('readme');
    deskReady = true;
    document.dispatchEvent(new Event('desk-ready')); // js/desktop/welcome.js says hello
  };
  const step = (now) => {
    const t = Math.min((now - start) / duration, 1);
    bar.style.width = `${(1 - Math.pow(1 - t, 2)) * 100}%`;
    if (t < 1) return requestAnimationFrame(step);
    sessionStorage.setItem('jb-booted', '1');
    // Settings → Lock Screen can skip the lock screen on a new visit
    let lockFirst = true;
    try { lockFirst = JSON.parse(store.get('jb-settings') || '{}').lockOnStart !== false; } catch { /* default */ }
    const locking = firstVisit && lockFirst;
    if (locking) showLock(enter);
    boot.classList.add('done');
    document.body.classList.remove('booting');
    setTimeout(() => boot.remove(), 800);
    if (!locking) enter();
  };
  requestAnimationFrame(step);
})();
