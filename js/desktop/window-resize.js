/* ─────────────────────────────────────────
   Resizing windows
   Drag any edge or corner (computers only).
   ───────────────────────────────────────── */

// Resizing: drag any edge or corner (desktop only, like macOS)
const MIN_W = 320;
const MIN_H = 220;
winLayer.addEventListener('pointerdown', (e) => {
  const handle = e.target.closest('.rz');
  if (!handle || isPhone() || e.button !== 0) return;
  const win = handle.closest('.win');
  if (win.classList.contains('maximized')) return;
  e.preventDefault();
  e.stopPropagation();
  focusWin(win);

  const dir = handle.dataset.rz;
  const area = desktop.getBoundingClientRect();
  const start = { x: e.clientX, y: e.clientY, l: win.offsetLeft, t: win.offsetTop, w: win.offsetWidth, h: win.offsetHeight };
  const minW = Math.min(MIN_W, area.width);
  const minH = Math.min(MIN_H, area.height);
  win.classList.add('resizing');
  document.body.dataset.resize = dir;
  handle.setPointerCapture(e.pointerId);

  let frame = 0;
  let last = e;
  const apply = () => {
    frame = 0;
    const dx = last.clientX - start.x;
    const dy = last.clientY - start.y;
    let { l, t, w, h } = start;
    if (dir.includes('e')) w = Math.min(Math.max(start.w + dx, minW), area.width - start.l);
    if (dir.includes('s')) h = Math.min(Math.max(start.h + dy, minH), area.height - start.t);
    if (dir.includes('w')) {
      w = Math.min(Math.max(start.w - dx, minW), start.l + start.w);
      l = start.l + start.w - w;
    }
    if (dir.includes('n')) {
      h = Math.min(Math.max(start.h - dy, minH), start.t + start.h); // can't go above the menu bar
      t = start.t + start.h - h;
    }
    win.style.left = `${l}px`;
    win.style.top = `${t}px`;
    win.style.width = `${w}px`;
    win.style.height = `${h}px`;
  };
  const move = (ev) => {
    last = ev;
    if (!frame) frame = requestAnimationFrame(apply);
  };
  const up = () => {
    if (frame) { cancelAnimationFrame(frame); apply(); }
    win.classList.remove('resizing');
    delete document.body.dataset.resize;
    handle.removeEventListener('pointermove', move);
    handle.removeEventListener('pointerup', up);
    handle.removeEventListener('pointercancel', up);
  };
  handle.addEventListener('pointermove', move);
  handle.addEventListener('pointerup', up);
  handle.addEventListener('pointercancel', up);
});
