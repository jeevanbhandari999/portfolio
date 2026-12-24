/* ─────────────────────────────────────────
   Phone Preview
   The phone version of this site in a window.
   ───────────────────────────────────────── */

APP_INIT.phone = (win) => {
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
