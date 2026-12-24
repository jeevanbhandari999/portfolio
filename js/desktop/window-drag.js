/* ─────────────────────────────────────────
   Moving windows
   Drag a window by its title bar.
   ───────────────────────────────────────── */

// Dragging
winLayer.addEventListener('pointerdown', (e) => {
  const bar = e.target.closest('.win-bar');
  if (!bar || e.target.closest('.light') || isPhone() || e.button !== 0) return;
  const win = bar.closest('.win');
  if (win.classList.contains('maximized')) return;
  const area = desktop.getBoundingClientRect();
  const startX = e.clientX - win.offsetLeft;
  const startY = e.clientY - win.offsetTop;
  win.classList.add('dragging');
  bar.setPointerCapture(e.pointerId);

  const move = (ev) => {
    const x = Math.min(Math.max(ev.clientX - startX, 80 - win.offsetWidth), area.width - 80);
    const y = Math.min(Math.max(ev.clientY - startY, 0), area.height - 60);
    win.style.left = `${x}px`;
    win.style.top = `${y}px`;
  };
  const up = () => {
    win.classList.remove('dragging');
    bar.removeEventListener('pointermove', move);
    bar.removeEventListener('pointerup', up);
    bar.removeEventListener('pointercancel', up);
  };
  bar.addEventListener('pointermove', move);
  bar.addEventListener('pointerup', up);
  bar.addEventListener('pointercancel', up);
});
