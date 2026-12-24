/* ─────────────────────────────────────────
   Right-click menu
   The menu on the empty desktop (computers only).
   ───────────────────────────────────────── */

const ctx = document.createElement('div');
ctx.className = 'ctx';
ctx.setAttribute('role', 'menu');
ctx.setAttribute('aria-label', 'Desktop');
document.body.appendChild(ctx);

const CTX_ITEMS = [
  { label: 'Open Terminal', run: () => openApp('terminal') },
  { label: 'About This Site', run: () => openApp('site') },
  { get label() { return Music.playing ? 'Pause Music' : 'Play Music'; }, hint: () => Music.song.title, run: () => Music.toggle() },
  null,
  {
    get label() { return isPhotoWall() ? 'Next Wallpaper' : 'Change Wallpaper Tint'; },
    hint: () => (isPhotoWall() ? WP_TITLES[wp.cur - 1] : WALLS[wallIndex].name),
    run: () => (isPhotoWall() ? nextWallpaper() : cycleWallpaper()),
  },
  { label: 'Wallpaper Settings…', run: () => openSettings('wallpaper') },
  { label: 'Show Applications', hint: () => 'F4', run: () => openLaunchpad() },
];

const ctxItems = () => [...ctx.querySelectorAll('[role="menuitem"]')];

function openCtx(x, y) {
  ctx.innerHTML = CTX_ITEMS.map((it, i) => (it
    ? `<button role="menuitem" data-i="${i}"><span>${it.label}</span>${it.hint ? `<small>${esc(it.hint())}</small>` : ''}</button>`
    : '<hr>')).join('');
  ctx.classList.add('open');
  const { width, height } = ctx.getBoundingClientRect();
  ctx.style.left = `${Math.min(x, innerWidth - width - 6)}px`;
  ctx.style.top = `${Math.min(y, innerHeight - height - 6)}px`;
  ctxItems()[0].focus({ preventScroll: true });
}

function closeCtx() {
  ctx.classList.remove('open');
}

desktop.addEventListener('contextmenu', (e) => {
  if (isPhone() || e.target.closest('.win')) return; // keep the native menu inside windows
  e.preventDefault();
  openCtx(e.clientX, e.clientY);
});
ctx.addEventListener('contextmenu', (e) => e.preventDefault());
ctx.addEventListener('click', (e) => {
  const btn = e.target.closest('[role="menuitem"]');
  if (!btn) return;
  closeCtx();
  CTX_ITEMS[btn.dataset.i].run();
});
ctx.addEventListener('mousemove', (e) => {
  const btn = e.target.closest('[role="menuitem"]');
  if (btn && document.activeElement !== btn) btn.focus({ preventScroll: true });
});
ctx.addEventListener('keydown', (e) => {
  const items = ctxItems();
  const i = items.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
  else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); closeCtx(); }
});
document.addEventListener('pointerdown', (e) => {
  if (ctx.classList.contains('open') && !ctx.contains(e.target)) closeCtx();
}, true);
addEventListener('blur', closeCtx);
addEventListener('resize', closeCtx);
