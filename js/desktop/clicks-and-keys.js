/* ─────────────────────────────────────────
   Clicks and keys
   Home-screen icons, dock clicks, hiding the dock and menu bar, dock magnification and Esc.
   ───────────────────────────────────────── */

// Desktop icons: click selects, double-click opens (tap opens on phones)
iconsEl.addEventListener('click', (e) => {
  const icon = e.target.closest('.d-icon');
  if (!icon) return;
  iconsEl.querySelectorAll('.d-icon').forEach((i) => i.classList.toggle('selected', i === icon));
  if (isPhone() || e.detail === 0) openApp(icon.dataset.app); // e.detail 0 = keyboard
});
iconsEl.addEventListener('dblclick', (e) => {
  const icon = e.target.closest('.d-icon');
  if (icon && !isPhone()) openApp(icon.dataset.app);
});
desktop.addEventListener('pointerdown', (e) => {
  if (e.target === desktop || e.target === iconsEl || e.target === winLayer) {
    iconsEl.querySelectorAll('.d-icon').forEach((i) => i.classList.remove('selected'));
  }
});

// Dock
dock.addEventListener('click', (e) => {
  const item = e.target.closest('.dock-item');
  if (!item || item.classList.contains('leaving')) return;
  if (item.dataset.dock === 'launchpad') { toggleLaunchpad(); return; }
  if (item.dataset.dock === 'search') { closeLaunchpad(); openSpotlight(); return; }
  const win = open.get(item.dataset.dock);
  if (win && win.classList.contains('focused') && !win.classList.contains('minimized') && !isPhone()) {
    minimizeApp(win);
  } else {
    openApp(item.dataset.dock);
  }
});

// Dock auto-hide (desktop with a mouse/trackpad only, like macOS):
// the dock slides away and comes back when the pointer reaches the bottom edge.
const canHover = matchMedia('(hover: hover) and (pointer: fine)');
const dockAuto = () => document.documentElement.dataset.dock === 'auto' && canHover.matches && !isPhone();
let dockHideTimer = 0;
let dockPeekTimer = 0;
function showDock() {
  clearTimeout(dockHideTimer);
  document.body.classList.add('dock-shown');
}
function hideDock(delay = 350) {
  clearTimeout(dockHideTimer);
  dockHideTimer = setTimeout(() => {
    if (dock.matches(':hover, :focus-within')) return;
    document.body.classList.remove('dock-shown');
  }, delay);
}
// show it briefly (after unlocking, when an app opens or minimises)
function peekDock(ms = 1400) {
  if (!dockAuto()) return;
  showDock();
  clearTimeout(dockPeekTimer);
  dockPeekTimer = setTimeout(() => hideDock(0), ms);
}
document.addEventListener('pointermove', (e) => {
  if (!dockAuto() || e.pointerType === 'touch') return;
  const shown = document.body.classList.contains('dock-shown');
  if (e.clientY >= innerHeight - 6) {
    clearTimeout(dockPeekTimer);
    if (!shown) showDock();
  } else if (shown && !dock.contains(e.target)) {
    const top = dock.getBoundingClientRect().top;
    if (e.clientY < top - 40) hideDock();
  }
}, { passive: true });
document.documentElement.addEventListener('mouseleave', () => { if (dockAuto()) hideDock(600); });
dock.addEventListener('focusout', () => { if (dockAuto()) hideDock(); });

// Menu bar auto-hide (Settings → Menu Bar): point at the top edge to bring it back
const menubarEl = document.querySelector('.menubar');
const mbAuto = () => document.documentElement.dataset.menubar === 'auto' && canHover.matches && !isPhone();
document.addEventListener('pointermove', (e) => {
  if (!mbAuto() || e.pointerType === 'touch') return;
  const shown = document.body.classList.contains('mb-shown');
  if (e.clientY <= 4) { if (!shown) document.body.classList.add('mb-shown'); }
  else if (shown && e.clientY > 44 && !menubarEl.contains(e.target)) document.body.classList.remove('mb-shown');
}, { passive: true });

// Dock magnification
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const items = () => dock.querySelectorAll('.dock-item');
  dock.addEventListener('mousemove', (e) => {
    if (isPhone() || document.documentElement.dataset.magnify === 'off') return;
    items().forEach((it) => {
      const r = it.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      it.style.setProperty('--s', (1 + 0.55 * Math.max(0, 1 - d / 130)).toFixed(3));
    });
  });
  dock.addEventListener('mouseleave', () => items().forEach((it) => it.style.setProperty('--s', 1)));
}

// Anything with data-open launches an app
document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-open]');
  if (trigger) openApp(trigger.dataset.open);
});

// Esc closes the focused window (overlays like Spotlight handle Esc themselves)
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('.spotlight.open, .ctx.open, .launchpad.open')) return;
  const win = topWindow();
  if (win) closeApp(win);
});
