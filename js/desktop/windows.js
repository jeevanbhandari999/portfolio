/* ─────────────────────────────────────────
   Windows
   Open, close, focus, minimise and zoom.
   ───────────────────────────────────────── */

function focusWin(win) {
  open.forEach((w) => w.classList.remove('focused'));
  mbApp.textContent = win ? APPS[win.dataset.app].title : 'Desktop';
  if (win) {
    win.style.zIndex = ++zTop;
    win.classList.add('focused');
  }
  markFront();
  if (typeof renderMenuBar === 'function') renderMenuBar(); // js/menus/menu-bar.js: the bar follows the app in front
}

// Keyboard focus follows the windows: into a window when it opens, and back to
// the next window (or whatever opened it) when it closes or minimises.
function moveFocusIn(win) {
  requestAnimationFrame(() => {
    if (win.isConnected && !win.contains(document.activeElement) && lockEl.hidden) win.focus({ preventScroll: true });
  });
}
function handFocusBack(win) {
  if (!win.contains(document.activeElement)) return;
  const next = topWindow();
  const back = next || (win.opener?.isConnected && win.opener.offsetParent ? win.opener : dock.querySelector(`[data-dock="${win.dataset.app}"]`));
  (back || document.body).focus({ preventScroll: true });
}

function topWindow() {
  let top = null;
  open.forEach((w) => {
    if (w.classList.contains('minimized')) return;
    if (!top || +w.style.zIndex > +top.style.zIndex) top = w;
  });
  return top;
}

function syncDock() {
  document.body.classList.toggle('app-open', open.size > 0);
  // open apps that aren't pinned get a dock icon before the divider, and lose it on close
  const sep = dock.querySelector('.dock-sep');
  open.forEach((_, id) => {
    if (DOCK_APPS.includes(id) || dock.querySelector(`.dock-item[data-dock="${id}"]:not(.leaving)`)) return;
    const b = dockButton(id);
    b.classList.add('transient', 'mobile-hide');
    dock.insertBefore(b, sep);
  });
  dock.querySelectorAll('.dock-item.transient:not(.leaving)').forEach((d) => {
    if (open.has(d.dataset.dock)) return;
    d.classList.add('leaving');
    d.tabIndex = -1;
    setTimeout(() => d.remove(), reducedMotion() ? 0 : 320);
  });
  dock.querySelectorAll('.dock-item').forEach((d) => d.classList.toggle('running', open.has(d.dataset.dock)));
  markFront();
}

function openApp(id) {
  if (!APPS[id]) return;
  noteRecent(id);
  const existing = open.get(id);
  if (existing) {
    const wasMin = existing.classList.contains('minimized');
    existing.classList.remove('minimized');
    focusWin(existing);
    if (wasMin) existing.api?.resume?.();
    moveFocusIn(existing);
    return;
  }

  const app = APPS[id];
  const tpl = document.getElementById(`tpl-${id}`);
  const win = document.createElement('section');
  win.className = 'win';
  win.dataset.app = id;
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', app.title);
  win.setAttribute('tabindex', '-1');
  const from = document.activeElement;
  win.opener = from && from !== document.body && !from.closest('.spotlight, .ctx') ? from : null;
  win.innerHTML = `
    <div class="win-bar">
      <div class="lights">
        <button class="light close" aria-label="Close">×</button>
        <button class="light min" aria-label="Minimise">−</button>
        <button class="light max" aria-label="${isWinStyle() ? 'Maximise' : 'Zoom'}">+</button>
      </div>
      <i class="win-ico app-ico" aria-hidden="true">${appIcon(id)}</i>
      <span class="win-title">${app.title}</span>
    </div>
    <div class="win-body"></div>
    ${['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'].map((d) => `<div class="rz rz-${d}" data-rz="${d}" aria-hidden="true"></div>`).join('')}`;
  $('.win-body', win).appendChild(tpl.content.cloneNode(true));
  paintIcons(win);

  const area = desktop.getBoundingClientRect();
  const w = Math.min(app.w, area.width - 40);
  const h = Math.min(app.h, area.height - 110);
  const off = (cascade++ % 6) * 28;
  win.style.width = `${w}px`;
  win.style.height = `${h}px`;
  win.style.left = `${Math.max(20, (area.width - w) / 2 - 60 + off)}px`;
  win.style.top = `${Math.max(10, (area.height - 90 - h) / 2 + off - 20)}px`;

  winLayer.appendChild(win);
  open.set(id, win);
  focusWin(win);
  syncDock();
  if (APP_INIT[id]) win.api = APP_INIT[id](win) || null;
  moveFocusIn(win);

  const dockItem = dock.querySelector(`[data-dock="${id}"]`);
  if (dockItem && !isPhone()) {
    if (dockAuto() && !document.body.classList.contains('dock-shown')) peekDock();
    dockItem.classList.remove('bounce');
    void dockItem.offsetWidth;
    dockItem.classList.add('bounce');
  }
}

function closeApp(win) {
  win.api?.destroy?.();
  win.classList.add('closing');
  open.delete(win.dataset.app);
  syncDock();
  setTimeout(() => win.remove(), 350);
  focusWin(topWindow());
  handFocusBack(win);
}

function minimizeApp(win) {
  peekDock(1200);
  const target = dock.querySelector(`[data-dock="${win.dataset.app}"]`) || dock;
  const t = target.getBoundingClientRect();
  const r = win.getBoundingClientRect();
  win.style.setProperty('--tx', `${t.left + t.width / 2 - (r.left + r.width / 2)}px`);
  win.style.setProperty('--ty', `${t.top + t.height / 2 - (r.top + r.height / 2)}px`);
  win.classList.add('minimized');
  win.api?.pause?.();
  focusWin(topWindow());
  handFocusBack(win);
}

function toggleMax(win) {
  win.classList.add('animating');
  win.classList.toggle('maximized');
  setTimeout(() => win.classList.remove('animating'), 450);
}

// Window controls + focus
winLayer.addEventListener('pointerdown', (e) => {
  const win = e.target.closest('.win');
  if (win && !win.classList.contains('focused')) focusWin(win);
});
winLayer.addEventListener('click', (e) => {
  const light = e.target.closest('.light');
  if (!light) return;
  const win = light.closest('.win');
  if (light.classList.contains('close')) closeApp(win);
  else if (light.classList.contains('min')) minimizeApp(win);
  else toggleMax(win);
});
winLayer.addEventListener('dblclick', (e) => {
  if (!e.target.closest('.win-bar') || e.target.closest('.light')) return;
  // Settings → Desktop & Dock → "Double-click a window's title bar to"
  const act = loadSettings().titleClick;
  if (act === 'zoom') toggleMax(e.target.closest('.win'));
  else if (act === 'minimise') minimizeApp(e.target.closest('.win'));
});
