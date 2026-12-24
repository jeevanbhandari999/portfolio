/* ─────────────────────────────────────────
   Menu bar: drawing it
   The menus every app shares, then opening and closing them.
   ───────────────────────────────────────── */

// ── Menus every app shares ───────────────
const openWindows = () => [...open.values()];
const paneFor = { terminal: 'accessibility', readme: 'general', site: 'general', projects: 'dock' };

const JB_MENU = {
  items: () => [
    { label: 'About This Site', run: () => openApp('site') },
    null,
    { label: 'Settings…', run: () => openApp('settings') },
    { label: 'Applications', hint: 'F4', run: () => openLaunchpad() },
    null,
    { label: 'Lock Screen', run: () => showLock() },
    { label: 'Restart…', run: () => { sessionStorage.removeItem('jb-booted'); location.reload(); } },
  ],
};

function nameMenu(id) {
  const name = APPS[id]?.title || 'Jeevan OS';
  return {
    items: (win) => {
      if (!win) {
        return [
          { label: 'About Jeevan OS', run: () => openInfo('desktop') },
          null,
          { label: 'Settings…', run: () => openApp('settings') },
          { label: 'Show All Windows', disabled: !open.size, run: showAll },
        ];
      }
      const others = openWindows().filter((w) => w !== win && !w.classList.contains('minimized'));
      const hidden = openWindows().some((w) => w.classList.contains('minimized'));
      return [
        { label: `About ${name}`, run: () => openInfo(id) },
        null,
        ...(id === 'settings' ? [] : [{ label: 'Settings…', run: () => (paneFor[id] ? openSettings(paneFor[id]) : openApp('settings')) }, null]),
        { label: `Hide ${name}`, run: () => minimizeApp(win) },
        { label: 'Hide Others', disabled: !others.length, run: () => { others.forEach(minimizeApp); focusWin(win); } },
        { label: 'Show All', disabled: !hidden, run: showAll },
        null,
        { label: `Quit ${name}`, hint: 'esc', run: () => closeApp(win) },
      ];
    },
  };
}
function showAll() {
  const front = topWindow();
  openWindows().forEach((w) => {
    if (!w.classList.contains('minimized')) return;
    w.classList.remove('minimized');
    w.api?.resume?.();
  });
  focusWin(front || topWindow());
}

// put a window on the left half, right half or centre of the desktop
function placeWindow(win, where) {
  win.classList.remove('maximized');
  win.classList.add('animating');
  const area = desktop.getBoundingClientRect();
  const w = where === 'centre' ? win.offsetWidth : Math.max(320, area.width / 2);
  const h = where === 'centre' ? win.offsetHeight : area.height;
  win.style.width = `${w}px`;
  win.style.height = `${h}px`;
  win.style.left = `${where === 'left' ? 0 : where === 'right' ? area.width - w : (area.width - w) / 2}px`;
  win.style.top = `${where === 'centre' ? Math.max(0, (area.height - h) / 2) : 0}px`;
  setTimeout(() => win.classList.remove('animating'), 450);
}

const WINDOW_MENU = {
  title: 'Window',
  items: (win) => [
    { label: 'Minimise', disabled: !win, run: () => minimizeApp(win) },
    { label: win?.classList.contains('maximized') ? 'Restore Size' : 'Zoom', disabled: !win, run: () => toggleMax(win) },
    null,
    { label: 'Move to Left Half', disabled: !win, run: () => placeWindow(win, 'left') },
    { label: 'Move to Right Half', disabled: !win, run: () => placeWindow(win, 'right') },
    { label: 'Centre', disabled: !win || win.classList.contains('maximized'), run: () => placeWindow(win, 'centre') },
    null,
    { label: 'Bring All to Front', disabled: !open.size, run: showAll },
    ...(open.size ? [null] : []),
    ...openWindows().map((w) => ({
      label: APPS[w.dataset.app].title,
      checked: w === win,
      hint: w.classList.contains('minimized') ? 'minimised' : '',
      run: () => openApp(w.dataset.app),
    })),
  ],
};
const helpMenu = (id) => ({
  title: 'Help',
  items: () => [
    { label: 'Search…', hint: SEARCH_KEY, run: () => openSpotlight() },
    { label: `${APPS[id]?.title || 'Jeevan OS'} Help`, run: () => openInfo(id, true) },
    null,
    ...(id === 'contact' ? [] : [{ label: 'Contact Jeevan', run: () => openApp('contact') }]),
    { label: 'About This Site', run: () => openApp('site') },
  ],
});

// ── Drawing the bar ──────────────────────
const mbBar = $('.menubar');
const mbLogo = $('#mbLogo');
const mbMenus = $('#mbMenus');
const mbDrop = document.createElement('div');
mbDrop.className = 'ctx mb-menu';
mbDrop.id = 'mbDrop';
mbDrop.setAttribute('role', 'menu');
mbDrop.tabIndex = -1;
document.body.appendChild(mbDrop);

let barApp = null; // whose menus are showing
let barMenus = []; // in the same order as barButtons()
let openAt = -1; // which one is down
let dropItems = [];
const barButtons = () => [mbLogo, mbApp, ...mbMenus.children];

// called by focusWin whenever another app comes to the front
function renderMenuBar() {
  const id = topWindow()?.dataset.app || 'desktop';
  if (id === barApp) return;
  closeMbMenu();
  barApp = id;
  const extra = [...(APP_MENUS[id] || []), WINDOW_MENU, helpMenu(id)];
  barMenus = [JB_MENU, nameMenu(id), ...extra];
  mbMenus.innerHTML = extra.map((m) => `<button class="mb-item" aria-haspopup="menu" aria-expanded="false">${esc(m.title)}</button>`).join('');
}

const dropButtons = () => [...mbDrop.querySelectorAll('button:not(:disabled)')];
function openMbMenu(i, byKeyboard) {
  const win = topWindow();
  if (win?.dataset.app === 'snake') win.api?.pause?.(); // don't crash while reading a menu
  const btn = barButtons()[i];
  barButtons().forEach((b, n) => b.setAttribute('aria-expanded', n === i));
  openAt = i;
  dropItems = barMenus[i].items(win);
  const ticks = dropItems.some((it) => it && 'checked' in it);
  mbDrop.classList.toggle('has-ticks', ticks);
  mbDrop.innerHTML = dropItems.map((it, n) => {
    if (!it) return '<hr>';
    const tick = 'checked' in it;
    return `<button role="${tick ? 'menuitemcheckbox' : 'menuitem'}"${tick ? ` aria-checked="${!!it.checked}"` : ''} data-i="${n}"${it.disabled ? ' disabled' : ''}><span>${esc(it.label)}</span>${it.hint ? `<small>${esc(it.hint)}</small>` : ''}</button>`;
  }).join('');
  mbDrop.setAttribute('aria-label', btn.getAttribute('aria-label') || btn.textContent);
  mbDrop.classList.add('open');
  const r = btn.getBoundingClientRect();
  mbDrop.style.left = `${Math.max(4, Math.min(r.left, innerWidth - mbDrop.offsetWidth - 6))}px`;
  mbDrop.style.top = `${mbBar.offsetHeight + 3}px`;
  mbDrop.scrollTop = 0;
  (byKeyboard ? dropButtons()[0] || mbDrop : mbDrop).focus({ preventScroll: true });
}
function closeMbMenu() {
  if (openAt < 0) return;
  openAt = -1;
  mbDrop.classList.remove('open');
  barButtons().forEach((b) => b.setAttribute('aria-expanded', 'false'));
}

mbBar.addEventListener('mousedown', (e) => {
  if (e.target.closest('.mb-left')) e.preventDefault(); // keep any selected text, so Copy works
});
mbBar.addEventListener('click', (e) => {
  const i = barButtons().indexOf(e.target.closest('button'));
  if (i < 0) return;
  if (i === openAt) closeMbMenu(); else openMbMenu(i, e.detail === 0);
});
// with one menu down, sliding along the bar opens the others
mbBar.addEventListener('pointerover', (e) => {
  const i = barButtons().indexOf(e.target.closest('button'));
  if (openAt >= 0 && i >= 0 && i !== openAt) openMbMenu(i);
});
mbDrop.addEventListener('mousedown', (e) => e.preventDefault());
mbDrop.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const item = dropItems[b.dataset.i];
  const win = topWindow();
  closeMbMenu();
  if (win) win.focus({ preventScroll: true });
  item.run();
});
mbDrop.addEventListener('mousemove', (e) => {
  const b = e.target.closest('button:not(:disabled)');
  if (document.activeElement !== (b || mbDrop)) (b || mbDrop).focus({ preventScroll: true });
});
mbDrop.addEventListener('keydown', (e) => {
  const items = dropButtons();
  const i = items.indexOf(document.activeElement);
  const n = barMenus.length;
  const go = (b) => b?.focus();
  if (e.key === 'ArrowDown') go(items[(i + 1) % items.length]);
  else if (e.key === 'ArrowUp') go(items[i <= 0 ? items.length - 1 : i - 1]);
  else if (e.key === 'Home') go(items[0]);
  else if (e.key === 'End') go(items[items.length - 1]);
  else if (e.key === 'ArrowRight') openMbMenu((openAt + 1) % n, true);
  else if (e.key === 'ArrowLeft') openMbMenu((openAt - 1 + n) % n, true);
  else if (e.key === 'Escape' || e.key === 'Tab') { const b = barButtons()[openAt]; closeMbMenu(); b.focus(); }
  else if (e.key === 'F4' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { closeMbMenu(); return; }
  else return;
  e.preventDefault();
  e.stopPropagation();
});
document.addEventListener('pointerdown', (e) => {
  if (openAt >= 0 && !mbDrop.contains(e.target) && !e.target.closest('.mb-left')) closeMbMenu();
}, true);
