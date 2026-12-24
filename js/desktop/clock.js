/* ─────────────────────────────────────────
   Menu bar clock
   Kathmandu time. Also pauses games while the browser tab is hidden.
   ───────────────────────────────────────── */

const clock = $('#clock');
// Settings → Menu Bar picks what the clock shows (read straight from storage:
// this runs before the Settings code further down is defined)
function tick() {
  const now = new Date();
  let p = {};
  try { p = JSON.parse(store.get('jb-settings') || '{}'); } catch { /* defaults */ }
  const h24 = !!p.clock24;
  const opts = { timeZone: 'Asia/Kathmandu', hour: h24 ? '2-digit' : 'numeric', minute: '2-digit', hourCycle: h24 ? 'h23' : 'h12' };
  if (p.clockSecs) opts.second = '2-digit';
  if (isPhone()) {
    clock.textContent = now.toLocaleTimeString('en-US', { ...opts, second: undefined }).replace(/\s?[AP]M/, '');
  } else {
    if (p.clockDay !== false) opts.weekday = 'short';
    if (p.clockDate !== false) { opts.day = 'numeric'; opts.month = 'short'; }
    clock.textContent = now.toLocaleString('en-US', opts).replace(/,/g, '');
  }
  clock.dateTime = now.toISOString();
  // the taskbar clock (Windows style) follows the same options, on two lines
  const { weekday, day, month, ...time } = opts;
  $('.tb-time', dock).textContent = now.toLocaleTimeString('en-US', time);
  $('.tb-date', dock).textContent = weekday || day ? now.toLocaleDateString('en-US', { timeZone: opts.timeZone, weekday, day, month }) : '';
}
tick();
setInterval(tick, 1000);

// Pause games while the browser tab is hidden (timers stop counting).
document.addEventListener('visibilitychange', () => {
  open.forEach((w) => {
    if (w.classList.contains('minimized')) return;
    if (document.hidden) w.api?.pause?.(); else w.api?.resume?.();
  });
});
