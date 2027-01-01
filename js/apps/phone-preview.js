/* ─────────────────────────────────────────
   Phone Preview
   The phone version of this site in a window.
   ───────────────────────────────────────── */

APP_INIT.phone = (win) => {
  // in a short window the whole phone gets smaller, instead of squashing what's on it
  const box = $('.pv-fit', win);
  const screen = $('.pv-screen', win);
  const fit = new ResizeObserver(() => {
    const h = Math.max(800, box.clientHeight);
    const k = box.clientHeight / h;
    const w = Math.min(k < 1 ? 390 : 430, box.clientWidth / k);
    screen.style.cssText = `width: ${w}px; height: ${h}px; transform: scale(${k}) translateX(-50%)`;
  });
  fit.observe(box);
  const mark = () => win.querySelectorAll('[data-pv]').forEach((b) => b.setAttribute('aria-checked', b.dataset.pv === document.documentElement.dataset.phone));
  win.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pv]');
    if (!b) return;
    saveSettings({ ...loadSettings(), phone: b.dataset.pv });
    open.forEach((w) => w.api?.reload?.());
  });
  mark();
  return { reload: mark };
};
