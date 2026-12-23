/* ─────────────────────────────────────────
   Jeevan OS — desktop portfolio
   ───────────────────────────────────────── */

// ── App icons (drawn in SVG, no external assets) ──
let gradId = 0;
const GLYPHS = {
  launchpad: '<rect x="14" y="14" width="10" height="10" rx="3" fill="#f87171"/><rect x="27" y="14" width="10" height="10" rx="3" fill="#fbbf24"/><rect x="40" y="14" width="10" height="10" rx="3" fill="#34d399"/><rect x="14" y="27" width="10" height="10" rx="3" fill="#60a5fa"/><rect x="27" y="27" width="10" height="10" rx="3" fill="#fff"/><rect x="40" y="27" width="10" height="10" rx="3" fill="#a78bfa"/><rect x="14" y="40" width="10" height="10" rx="3" fill="#f472b6"/><rect x="27" y="40" width="10" height="10" rx="3" fill="#2dd4bf"/><rect x="40" y="40" width="10" height="10" rx="3" fill="#fb923c"/>',
  readme: '<path fill="#fff" d="M21 13h16l10 10v28a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3V16a3 3 0 0 1 3-3Z"/><path fill="none" stroke="#0369a1" stroke-width="2.6" stroke-linecap="round" d="M24 30h16M24 37h16M24 44h10"/><path fill="#bae6fd" d="M37 13v8a2 2 0 0 0 2 2h8Z"/>',
  about: '<circle cx="32" cy="25" r="9" fill="#fff"/><path fill="#fff" d="M15 50c0-9.4 7.6-15 17-15s17 5.6 17 15v1H15Z"/>',
  experience: '<path fill="none" stroke="#fff" stroke-width="3.2" d="M25 23v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4"/><rect x="13" y="23" width="38" height="26" rx="5" fill="#fff"/><path fill="#b45309" opacity=".35" d="M13 33h38v3H13z"/><rect x="29" y="31" width="6" height="7" rx="1.5" fill="#b45309"/>',
  projects: '<path fill="#e0f2fe" d="M13 21a3 3 0 0 1 3-3h10l4 4h18a3 3 0 0 1 3 3v3H13Z"/><path fill="#fff" d="M13 26h38v19a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3Z"/>',
  skills: '<path fill="#fff" d="m32 13 19 9.5L32 32 13 22.5Z"/><path fill="none" stroke="#fff" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" d="m14 32 18 9 18-9M14 41l18 9 18-9"/>',
  contact: '<rect x="12" y="19" width="40" height="27" rx="5" fill="#fff"/><path fill="none" stroke="#059669" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="m15 23 17 12 17-12"/>',
  resume: '<path fill="#fff" d="M21 11h16l10 10v31a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3V14a3 3 0 0 1 3-3Z"/><path fill="#fecdd3" d="M37 11v8a2 2 0 0 0 2 2h8Z"/><rect x="21" y="35" width="22" height="11" rx="2.5" fill="#e11d48"/><text x="32" y="43.6" fill="#fff" font-family="Arial, sans-serif" font-size="8" font-weight="700" text-anchor="middle">PDF</text>',
  linkedin: '<text x="32" y="43" fill="#fff" font-family="Arial, sans-serif" font-size="27" font-weight="700" text-anchor="middle">in</text>',
  github: '<path fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" d="m24 22-10 10 10 10M40 22l10 10-10 10M35 18l-6 28"/>',
  terminal: '<rect x="10" y="13" width="44" height="38" rx="6" fill="#0b0a14" stroke="#fff" stroke-opacity=".14"/><path fill="none" stroke="#34d399" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" d="m18 25 8 7-8 7"/><path stroke="#fff" stroke-width="3.4" stroke-linecap="round" d="M31 40h13"/>',
  snake: '<path fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M15 44h16a6 6 0 0 0 0-12h-6a6 6 0 0 1 0-12h20"/><circle cx="46" cy="20" r="2" fill="#065f46"/><circle cx="47" cy="44" r="4.5" fill="#f4a77c"/>',
  memory: '<rect x="13" y="17" width="24" height="32" rx="5" fill="#fff" opacity=".55" transform="rotate(-10 25 33)"/><rect x="27" y="15" width="24" height="32" rx="5" fill="#fff" transform="rotate(8 39 31)"/><path fill="#db2777" d="M39 25.5c-1.6-2.3-5.6-1.5-5.6 1.6 0 3 5.6 6.6 5.6 6.6s5.6-3.6 5.6-6.6c0-3.1-4-3.9-5.6-1.6Z" transform="rotate(8 39 31)"/>',
  games: '<path fill="#fff" d="M21 22h22c6.6 0 11 5.8 11 13.5 0 6.2-2.6 10.5-6.6 10.5-3 0-4.6-2.2-6.4-5H23c-1.8 2.8-3.4 5-6.4 5-4 0-6.6-4.3-6.6-10.5C10 27.8 14.4 22 21 22Z"/><path stroke="#4338ca" stroke-width="3" stroke-linecap="round" d="M21 29v8M17 33h8"/><circle cx="41" cy="30.5" r="2.3" fill="#f472b6"/><circle cx="45.5" cy="35" r="2.3" fill="#34d399"/>',
  settings: '<circle cx="32" cy="32" r="15" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="5.2 4.2"/><circle cx="32" cy="32" r="11.5" fill="#fff"/><circle cx="32" cy="32" r="5" fill="#52525b"/>',
  notes: '<rect x="14" y="11" width="36" height="42" rx="6" fill="#fff"/><rect x="14" y="11" width="36" height="10" rx="5" fill="#fde68a"/><path stroke="#a16207" stroke-opacity=".55" stroke-width="2.6" stroke-linecap="round" d="M21 30h22M21 37h22M21 44h13"/>',
  puzzle: '<rect x="13" y="13" width="18" height="18" rx="4" fill="#fff"/><rect x="33" y="13" width="18" height="18" rx="4" fill="#fff" opacity=".75"/><rect x="13" y="33" width="18" height="18" rx="4" fill="#fff" opacity=".75"/><rect x="33" y="33" width="18" height="18" rx="4" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 3" opacity=".7"/>',
  site: '<circle cx="32" cy="32" r="18" fill="none" stroke="#fff" stroke-width="3.4"/><circle cx="32" cy="24" r="2.7" fill="#fff"/><path stroke="#fff" stroke-width="3.8" stroke-linecap="round" d="M32 31v11"/>',
  trash: '<path fill="#f4f4f5" d="M17 22h30l-3 28a4 4 0 0 1-4 3.6H24a4 4 0 0 1-4-3.6Z"/><path fill="none" stroke="#a1a1aa" stroke-width="1.6" d="M24.5 26l1.4 24M32 26v24M39.5 26l-1.4 24M19 32h26M19.6 40h24.8"/><rect x="14" y="17" width="36" height="6" rx="3" fill="#fff"/>',
  trashfull: '<path fill="#fde68a" d="m21 21 9-9 6 6-7 5Z"/><path fill="#bae6fd" d="M30 20l9-7 5 7Z"/><path fill="#fff" d="M25 18h12v5H25z"/><path fill="#f4f4f5" d="M17 22h30l-3 28a4 4 0 0 1-4 3.6H24a4 4 0 0 1-4-3.6Z"/><path fill="none" stroke="#a1a1aa" stroke-width="1.6" d="M24.5 26l1.4 24M32 26v24M39.5 26l-1.4 24M19 32h26M19.6 40h24.8"/><rect x="14" y="19" width="36" height="6" rx="3" fill="#fff"/>',
};
GLYPHS.phone = '<rect x="20" y="10" width="24" height="44" rx="6" fill="#fff"/><rect x="23" y="14" width="18" height="34" rx="2.5" fill="#0f766e"/><rect x="28" y="50" width="8" height="1.8" rx=".9" fill="#94a3b8"/>';
const TINTS = {
  phone: ['#5eead4', '#0f766e'],
  launchpad: ['#4b5563', '#111827'],
  readme: ['#38bdf8', '#0369a1'],
  about: ['#fb923c', '#db2777'],
  experience: ['#fbbf24', '#b45309'],
  projects: ['#60a5fa', '#1d4ed8'],
  skills: ['#a78bfa', '#5b21b6'],
  contact: ['#34d399', '#047857'],
  resume: ['#fb7185', '#9f1239'],
  linkedin: ['#3b82f6', '#0a4fa0'],
  github: ['#52525b', '#18181b'],
  terminal: ['#3f3f46', '#111018'],
  site: ['#f4a77c', '#6d4c9f'],
  snake: ['#34d399', '#0f766e'],
  memory: ['#f472b6', '#7c3aed'],
  games: ['#818cf8', '#312e81'],
  settings: ['#a1a1aa', '#3f3f46'],
  notes: ['#fcd34d', '#d97706'],
  puzzle: ['#fda4af', '#be185d'],
  trash: ['#a1a1aa', '#3f3f46'],
  trashfull: ['#a1a1aa', '#3f3f46'],
};

function appIcon(name) {
  const id = `g${gradId++}`;
  const [a, b] = TINTS[name];
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#${id})"/><rect x=".5" y=".5" width="63" height="63" rx="14.5" fill="none" stroke="#fff" stroke-opacity=".18"/>${GLYPHS[name]}</svg>`;
}

function folderIcon() {
  return '<svg viewBox="0 0 64 54" aria-hidden="true"><path fill="#3b82f6" d="M2 6a4 4 0 0 1 4-4h17l6 6h29a4 4 0 0 1 4 4v4H2Z"/><path fill="#60a5fa" d="M2 14h60v34a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4Z"/><path fill="#93c5fd" opacity=".5" d="M2 14h60v3H2z"/></svg>';
}

function paintIcons(root) {
  root.querySelectorAll('[data-icon]').forEach((el) => {
    el.innerHTML = el.dataset.icon === 'folder' ? folderIcon() : appIcon(el.dataset.icon);
  });
}

// ── Apps ─────────────────────────────────
const APPS = {
  readme: { title: 'Welcome', label: 'Welcome', w: 560, h: 620 },
  about: { title: 'About Me', label: 'About Me', w: 740, h: 540 },
  experience: { title: 'Experience', label: 'Experience', w: 600, h: 600 },
  projects: { title: 'Projects', label: 'Projects', w: 720, h: 480 },
  skills: { title: 'Skills', label: 'Skills', w: 560, h: 560 },
  contact: { title: 'Contact', label: 'Contact', w: 480, h: 470 },
  resume: { title: 'Resume.pdf', label: 'Resume.pdf', w: 640, h: 760 },
  terminal: { title: 'Terminal', label: 'Terminal', w: 680, h: 460 },
  notes: { title: 'Notes', label: 'Notes', w: 660, h: 480, keys: 'notes now uses tools reading list' },
  settings: { title: 'Settings', label: 'Settings', w: 800, h: 600, keys: 'settings preferences system theme wallpaper accent colour color dark night dawn dock menu bar appearance' },
  games: { title: 'Games', label: 'Games', w: 560, h: 300, keys: 'games play fun arcade folder' },
  snake: { title: 'Snake', label: 'Snake', w: 460, h: 560, hidden: true, keys: 'game play snake arcade' },
  puzzle: { title: 'Sliding Puzzle', label: 'Puzzle', w: 480, h: 590, hidden: true, keys: 'game play puzzle slide fifteen 15' },
  memory: { title: 'Memory Match', label: 'Memory', w: 500, h: 600, hidden: true, keys: 'game play memory cards match' },
  site: { title: 'About This Site', label: 'About This Site', w: 380, h: 510, hidden: true },
  trash: { title: 'Trash', label: 'Trash', w: 640, h: 440, hidden: true, keys: 'trash bin deleted recycle empty delete' },
  phone: { title: 'Phone Preview', label: 'Phone Preview', w: 392, h: 820, hidden: true, keys: 'phone mobile ios iphone android preview' },
};
// Pinned to the dock. Any other app joins the dock while it's open (like macOS).
// The last one sits after the divider.
const DOCK_APPS = ['about', 'experience', 'projects', 'contact', 'terminal', 'settings', 'resume', 'trash'];
const APP_INIT = {}; // id -> fn(win), runs when an app's window is created.
// It may return { pause, resume, destroy } so the app can stop work while
// minimised and clean up when closed (games use this).
const MOBILE_DOCK = ['about', 'projects', 'experience', 'contact'];

const $ = (s, r = document) => r.querySelector(s);
const desktop = $('#desktop');
const winLayer = $('#windows');
const iconsEl = $('#icons');
const dock = $('#dock');
const mbApp = $('#mbApp');
// phones, held upright or sideways (keep in step with the @media rules and phone.css)
const phoneMedia = matchMedia('(max-width: 760px), (max-height: 500px) and (hover: none)');
const isPhone = () => phoneMedia.matches;
if (isPhone()) delete APPS.phone; // no phone inside the phone
const isWinStyle = () => document.documentElement.dataset.os === 'windows';
const reducedMotion = () => document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;

const open = new Map(); // id -> window element
let zTop = 10;
let cascade = 0;

// Home-screen icons. Phones only: on computers the desktop stays clean and apps open
// from the dock or the Applications grid. (Hidden apps open from menus, Spotlight or the terminal.)
Object.entries(APPS).forEach(([id, app]) => {
  if (app.hidden) return;
  const b = document.createElement('button');
  b.className = 'd-icon';
  b.dataset.app = id;
  b.innerHTML = `<i class="app-ico">${appIcon(id)}</i><span>${app.label}</span>`;
  iconsEl.appendChild(b);
});

// Dock
function dockButton(id) {
  const b = document.createElement('button');
  b.className = `dock-item${MOBILE_DOCK.includes(id) ? '' : ' mobile-hide'}`;
  b.dataset.dock = id;
  b.setAttribute('aria-label', APPS[id].title);
  b.innerHTML = `<i class="app-ico">${appIcon(id)}</i><span class="tip">${APPS[id].title}</span>`;
  return b;
}
dock.insertAdjacentHTML('beforeend', `<button class="dock-item mobile-hide" data-dock="launchpad" aria-label="Applications" aria-haspopup="dialog"><i class="app-ico">${appIcon('launchpad')}</i><span class="tip">Applications</span></button>`);
DOCK_APPS.forEach((id, i) => {
  if (i === DOCK_APPS.length - 1) dock.insertAdjacentHTML('beforeend', '<span class="dock-sep"></span>');
  dock.appendChild(dockButton(id));
});
// Windows style turns the dock into a taskbar: Start replaces the Applications
// icon and a search button sits next to it (both hidden in the macOS style)
const startBtn = dock.querySelector('[data-dock="launchpad"]');
startBtn.insertAdjacentHTML('beforeend', '<i class="tb-glyph" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="2" y="2" width="9.3" height="9.3" rx="1.6"/><rect x="12.7" y="2" width="9.3" height="9.3" rx="1.6"/><rect x="2" y="12.7" width="9.3" height="9.3" rx="1.6"/><rect x="12.7" y="12.7" width="9.3" height="9.3" rx="1.6"/></svg></i>');
startBtn.insertAdjacentHTML('afterend', '<button class="dock-item tb-only" data-dock="search" aria-label="Search"><i class="tb-glyph tb-find" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.8"/><path d="m15.8 15.8 5 5"/></svg></i><span class="tip">Search</span></button>');
// Right corner of the taskbar: status (opens Displays), clock (opens the clock
// options) and the thin "show desktop" strip
dock.insertAdjacentHTML('beforeend', `<div class="tb-tray">
  <button class="tb-btn tb-status" aria-label="Display settings" title="Display settings"></button>
  <button class="tb-btn tb-clock" title="Clock settings"><span class="tb-time"></span><span class="tb-date"></span></button>
  <button class="tb-desk" aria-label="Show desktop" title="Show desktop"></button>
</div>`);
document.querySelectorAll('.mb-right > svg.mb-ico').forEach((i) => $('.tb-status', dock).appendChild(i.cloneNode(true)));
$('.tb-status', dock).addEventListener('click', () => openSettings('displays'));
$('.tb-clock', dock).addEventListener('click', () => openSettings('menubar'));
// click once to clear the screen, again to bring the same windows back
let sentAway = [];
$('.tb-desk', dock).addEventListener('click', (e) => {
  const byZ = (a, b) => a.style.zIndex - b.style.zIndex;
  const showing = [...open.values()].filter((w) => !w.classList.contains('minimized')).sort(byZ);
  if (showing.length) {
    sentAway = showing;
    [...showing].reverse().forEach(minimizeApp);
  } else {
    sentAway.filter((w) => open.get(w.dataset.app) === w).forEach((w) => {
      w.classList.remove('minimized');
      w.api?.resume?.();
      focusWin(w);
    });
    sentAway = [];
  }
  if (e.detail) e.currentTarget.blur(); // a mouse click shouldn't hold an auto-hiding taskbar open
});
// the app in front gets the highlighted taskbar button
function markFront() {
  const front = topWindow()?.dataset.app;
  dock.querySelectorAll('.dock-item').forEach((d) => d.classList.toggle('front', !!front && d.dataset.dock === front));
}

// ── Window manager ───────────────────────
function focusWin(win) {
  open.forEach((w) => w.classList.remove('focused'));
  mbApp.textContent = win ? APPS[win.dataset.app].title : 'Desktop';
  if (win) {
    win.style.zIndex = ++zTop;
    win.classList.add('focused');
  }
  markFront();
  if (typeof renderMenuBar === 'function') renderMenuBar(); // menus.js: the bar follows the app in front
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

// ── Terminal ─────────────────────────────
// Output is read straight from the app templates, so the terminal never
// drifts from what the windows say.
const BOOTED_AT = Date.now();
const termHistory = [];
const PROMPT = '<span class="tp-user">jeevan@jb-os</span> <span class="tp-dir">~</span> %';
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tpl = (id) => document.getElementById(`tpl-${id}`).content;
const txt = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
const visibleApps = () => Object.keys(APPS).filter((id) => !APPS[id].hidden);
const link = (href, label) => `<a href="${esc(href)}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}</a>`;
const grid = (rows) => `<div class="t-grid">${rows.map(([k, v]) => `<span class="t-key">${k}</span><span>${v}</span>`).join('')}</div>`;

const COMMANDS = {
  help: 'show this list',
  whoami: 'who is behind this machine',
  about: "Who I am and what I'm into right now.",
  experience: "Where I've shipped production apps.",
  skills: 'The stack I reach for.',
  projects: "Things I've built, straight from GitHub.",
  contact: "Let's build something together.",
  open: 'open an app, e.g. open projects',
  play: 'play a game: snake, memory or puzzle',
  neofetch: 'system info, Jeevan edition',
  date: 'current time in Kathmandu',
  clear: 'clear the screen',
  exit: 'close the terminal',
};

function findApp(q) {
  const norm = (s) => s.toLowerCase().replace(/\.pdf$/, '');
  const n = norm(q);
  return Object.keys(APPS).find((id) => id === n || norm(APPS[id].label) === n || norm(APPS[id].title) === n)
    || visibleApps().find((id) => id.startsWith(n));
}

function ktmDate() {
  const p = {};
  new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kathmandu', weekday: 'short', month: 'short', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', year: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date()).forEach(({ type, value }) => { p[type] = value; });
  return `${p.weekday} ${p.month} ${p.day} ${p.hour}:${p.minute}:${p.second} +0545 ${p.year}`;
}

function uptime() {
  const s = Math.floor((Date.now() - BOOTED_AT) / 1000);
  if (s < 60) return `${s} sec${s === 1 ? '' : 's'}`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min${m === 1 ? '' : 's'}`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

const facts = () => {
  const out = {};
  tpl('about').querySelectorAll('.facts div').forEach((d) => { out[txt(d.querySelector('dt'))] = txt(d.querySelector('dd')); });
  return out;
};

const TERM_CMDS = {
  help: () => `${grid(Object.entries(COMMANDS).map(([c, d]) => [c === 'open' ? 'open &lt;app&gt;' : c, `<span class="t-dim">${esc(d)}</span>`]))}<div class="t-dim t-gap">↑/↓ browse history · Tab completes · Ctrl+L clears</div>`,

  whoami: () => `jeevan<div class="t-dim">${esc(txt(tpl('readme').querySelector('.readme-head h2')))} · ${esc(txt(tpl('readme').querySelector('.readme-head .muted')))}</div>`,

  about: () => {
    const paras = [...tpl('about').querySelectorAll('.about-body p')].map((p) => `<p>${esc(txt(p))}</p>`).join('');
    return `${paras}${grid(Object.entries(facts()).map(([k, v]) => [esc(k), esc(v)]))}`;
  },

  experience: () => [...tpl('experience').querySelectorAll('.timeline > li')].map((li) => {
    const now = li.classList.contains('now');
    const bullets = [...li.querySelectorAll('ul li')].map((b) => `<div class="t-dim t-bul">– ${esc(txt(b))}</div>`).join('');
    return `<div class="t-item"><span class="${now ? 't-ok' : 't-dim'}">${now ? '●' : '○'}</span> <b>${esc(txt(li.querySelector('h3')))}</b> <span class="t-dim">· ${esc(txt(li.querySelector('.t-date')))}</span><div class="t-warm t-ind">${esc(txt(li.querySelector('.t-org')))}</div>${bullets}</div>`;
  }).join(''),

  skills: () => grid([...tpl('skills').querySelectorAll('section')].map((s) => [
    esc(txt(s.querySelector('h4')).toLowerCase()),
    [...s.querySelectorAll('.chips span')].map((c) => esc(txt(c))).join(', '),
  ])),

  projects: () => `${grid([...tpl('projects').querySelectorAll('.file')].map((f) => [
    link(f.href, txt(f.querySelector('b'))),
    `<span class="t-dim">${esc(txt(f.querySelector('small')))}</span>`,
  ]))}<div class="t-dim t-gap">Type <span class="t-key">open projects</span> for the Finder view.</div>`,

  contact: () => grid([...tpl('contact').querySelectorAll('.start-list a')].map((a) => [
    esc(txt(a.querySelector('b')).toLowerCase()),
    link(a.getAttribute('href'), txt(a.querySelector('small'))),
  ])),

  date: () => esc(ktmDate()),

  neofetch: () => {
    const f = facts();
    // "JB" drawn on a pixel grid: # = filled
    const logo = [
      '.####  ####.',
      '...#.  #...#',
      '...#.  ####.',
      '#..#.  #...#',
      '.##..  ####.',
    ].map((row) => row.replace(/./g, (c) => (c === '#' ? '██' : '  '))).join('\n');
    const rows = [
      ['OS', 'Jeevan OS (web)'],
      ['Host', f['Based in']],
      ['Role', f.Role],
      ['Focus', f.Focus],
      ['Exploring', f.Exploring],
      ['Studying', f.Studying],
      ['Uptime', uptime()],
      ['Resolution', `${innerWidth}x${innerHeight}`],
      ['Shell', 'jbsh'],
      ['Font', 'JetBrains Mono'],
    ];
    const swatch = ['#14122a', '#3b2f63', '#b8688a', '#f4a77c', '#0ea5e9', '#34d399', '#f4f1fa']
      .map((c) => `<span style="background:${c}"></span>`).join('');
    return `<div class="t-neo"><pre class="t-logo">${logo}</pre><div><div><span class="tp-user">jeevan</span>@<span class="tp-user">jb-os</span></div><div class="t-dim">────────────</div>${grid(rows.map(([k, v]) => [k, esc(v || '')]))}<div class="t-swatch">${swatch}</div></div></div>`;
  },
};

function initTerminal(win) {
  const term = $('.term', win);
  const out = $('.term-out', win);
  const input = $('.term-input', win);
  const typed = $('.term-typed', win);
  const body = $('.win-body', win);
  let hi = termHistory.length;
  let draft = '';

  const scroll = () => { body.scrollTop = body.scrollHeight; };
  const print = (html, cls = '') => {
    const d = document.createElement('div');
    d.className = `t-block ${cls}`;
    d.innerHTML = html;
    out.appendChild(d);
  };
  const echo = (line) => print(`${PROMPT} <span class="t-pre">${esc(line)}</span>`, 't-echo');
  const render = () => {
    const v = input.value;
    const i = input.selectionStart ?? v.length;
    typed.innerHTML = `${esc(v.slice(0, i))}<span class="term-cursor">${esc(v[i] || ' ')}</span>${esc(v.slice(i + 1))}`;
  };
  const set = (v) => {
    input.value = v;
    input.setSelectionRange(v.length, v.length);
    render();
  };

  const run = (line) => {
    echo(line);
    const [cmd, ...args] = line.trim().split(/\s+/);
    if (!cmd) return;
    if (termHistory[termHistory.length - 1] !== line.trim()) termHistory.push(line.trim());
    const name = cmd.toLowerCase();

    if (name === 'clear') { out.innerHTML = ''; return; }
    if (name === 'exit') { closeApp(win); return; }
    if (name === 'open') {
      if (!args.length) {
        print(`usage: open &lt;app&gt;<div class="t-dim">apps: ${visibleApps().join(', ')}</div>`);
        return;
      }
      const id = findApp(args.join(' '));
      if (!id) {
        print(`open: no app called “${esc(args.join(' '))}”<div class="t-dim">apps: ${visibleApps().join(', ')}</div>`);
        return;
      }
      print(`<span class="t-dim">Opening ${esc(APPS[id].title)}…</span>`);
      if (id !== 'terminal') openApp(id);
      return;
    }
    if (name === 'play') {
      const game = { snake: 'snake', memory: 'memory', match: 'memory', puzzle: 'puzzle', slide: 'puzzle' }[(args[0] || '').toLowerCase()];
      if (!game) {
        print(`usage: play &lt;game&gt;<div class="t-dim">games: snake, memory, puzzle</div>`);
        return;
      }
      print(`<span class="t-dim">Launching ${esc(APPS[game].title)}… have fun.</span>`);
      openApp(game);
      return;
    }
    if (TERM_CMDS[name]) { print(TERM_CMDS[name](args)); return; }

    const guess = Object.keys(COMMANDS).find((c) => name.length > 1 && c.startsWith(name.slice(0, 2)));
    print(`jbsh: command not found: ${esc(cmd)}<div class="t-dim">${guess ? `Did you mean <span class="t-key">${guess}</span>? ` : ''}Type <span class="t-key">help</span> to see what I can do.</div>`);
  };

  const complete = () => {
    const v = input.value;
    let m = v.match(/^(\s*)(\S*)$/);
    let pool = Object.keys(COMMANDS);
    if (!m) {
      m = v.match(/^(\s*(open|play)\s+)(\S*)$/i);
      if (m) {
        pool = m[2].toLowerCase() === 'play' ? ['snake', 'memory', 'puzzle'] : visibleApps();
        m = [m[0], m[1], m[3]];
      }
      if (!m) return;
    }
    const [, head, word] = m;
    const hits = pool.filter((c) => c.startsWith(word.toLowerCase()));
    if (!hits.length) return;
    if (hits.length === 1) { set(`${head}${hits[0]} `); return; }
    let common = hits[0];
    hits.forEach((h) => { while (!h.startsWith(common)) common = common.slice(0, -1); });
    if (common.length > word.length) { set(head + common); return; }
    echo(v);
    print(hits.map((h) => `<span class="t-key">${h}</span>`).join('   '));
    scroll();
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const v = input.value;
      set('');
      run(v);
      hi = termHistory.length;
      draft = '';
      scroll();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (hi === termHistory.length) draft = input.value;
      if (hi > 0) set(termHistory[--hi]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hi < termHistory.length) { hi++; set(hi === termHistory.length ? draft : termHistory[hi]); }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      complete();
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      out.innerHTML = '';
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c' && input.selectionStart === input.selectionEnd) {
      e.preventDefault();
      echo(`${input.value}^C`);
      set('');
      scroll();
    }
    requestAnimationFrame(render);
  });
  input.addEventListener('input', render);
  input.addEventListener('focus', render);

  // Click anywhere in the terminal to type (unless the user is selecting text)
  term.addEventListener('click', (e) => {
    if (e.target.closest('a') || String(getSelection())) return;
    input.focus({ preventScroll: true });
  });

  print(`<span class="t-dim">Last login: ${esc(ktmDate().replace(/ \+0545/, ''))} on ttys000</span>`);
  print(`Welcome to Jeevan OS. Type <span class="t-key">help</span> to see what I can do.`);
  render();
  input.focus({ preventScroll: true });
}
APP_INIT.terminal = initTerminal;

// ── Toast ────────────────────────────────
const toastEl = $('#toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2000);
}

// Copy synchronously inside the click/keypress first (works everywhere, no
// permission prompt), then fall back to the async Clipboard API with a timeout
// so a stuck permission request can never leave the user without feedback.
async function copyText(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { ok = false; }
  ta.remove();
  if (ok) return true;
  try {
    await Promise.race([
      navigator.clipboard.writeText(text),
      new Promise((_, reject) => setTimeout(reject, 1200)),
    ]);
    return true;
  } catch {
    return false;
  }
}

// ── Spotlight (⌘K) ───────────────────────
const EMAIL = 'bhandarijeevan320@gmail.com';
const spotlight = $('#spotlight');
const slInput = $('#slInput');
const slList = $('#slList');
let slItems = [];
let slIndex = 0;
let slReturnFocus = null;

const ACTIONS = [
  ...Object.entries(APPS).map(([id, app]) => ({
    title: app.title, sub: 'Application', icon: id, cat: 'app', keys: `open app ${id} ${app.label} ${app.keys || ''}`, run: () => openApp(id),
  })),
  // every Settings pane, so "night shift" or "dock size" jumps straight there
  ...[
    ['appearance', 'Appearance', 'light dark mode auto accent colour color theme window style'],
    ['dock', 'Desktop & Dock', 'dock size magnification hide indicators title bar double-click'],
    ['displays', 'Displays', 'brightness dim night shift warm screen'],
    ['menubar', 'Menu Bar', 'menu bar hide clock 24-hour seconds date'],
    ['wallpaper', 'Wallpaper', 'wallpaper background photo shuffle himalaya'],
    ['accessibility', 'Accessibility', 'reduce motion transparency contrast text size larger'],
    ['spotlight', 'Spotlight', 'spotlight search results shortcut'],
    ['lock', 'Lock Screen', 'lock screen inactive idle password'],
    ['general', 'General', 'about restart reset defaults'],
  ].map(([pane, title, keys]) => ({
    title, sub: 'Settings', icon: 'settings', cat: 'setting', keys: `settings preferences ${keys}`, run: () => openSettings(pane),
  })),
  {
    title: 'Next Wallpaper', sub: 'Shuffle to another picture', icon: 'settings', keys: 'wallpaper background next shuffle change photo picture',
    run: () => {
      if (!isPhotoWall()) {
        const st = loadSettings();
        st.wp = 'photos';
        saveSettings(st);
      }
      nextWallpaper();
    },
  },
  {
    title: 'Copy Email', sub: EMAIL, icon: 'contact', keys: 'copy email mail address contact',
    run: async () => toast(await copyText(EMAIL) ? 'Email copied to clipboard' : `Couldn't copy. Email: ${EMAIL}`),
  },
  {
    title: 'Open GitHub', sub: 'github.com/jeevanbhandari999', icon: 'github', keys: 'github code repos source',
    run: () => window.open('https://github.com/jeevanbhandari999', '_blank', 'noopener'),
  },
  {
    title: 'Open LinkedIn', sub: 'linkedin.com/in/jeevan-bhandari', icon: 'linkedin', keys: 'linkedin in profile connect',
    run: () => window.open('https://www.linkedin.com/in/jeevan-bhandari/', '_blank', 'noopener'),
  },
  {
    title: 'Download Résumé', sub: 'Jeevan_Bhandari_Resume.pdf', icon: 'resume', keys: 'download resume cv pdf',
    run: () => {
      const a = document.createElement('a');
      a.href = 'assets/Jeevan_Bhandari_Resume.pdf';
      a.download = 'Jeevan_Bhandari_Resume.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
    },
  },
];

// Fuzzy match: every word of the query must appear (in any order) as a
// subsequence of the text; consecutive letters and word starts score higher.
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function fuzzyWord(q, t) {
  if (t.startsWith(q)) return 100 + q.length * 4;
  // the first letter has to start a word, so "pro" finds Projects, not "apP...ROw"
  let from = -1;
  for (let i = t.indexOf(q[0]); i >= 0; i = t.indexOf(q[0], i + 1)) {
    if (i === 0 || /[\s./-]/.test(t[i - 1])) { from = i; break; }
  }
  if (from < 0) return 0;
  let score = 0;
  let streak = 0;
  for (const c of q) {
    const at = t.indexOf(c, from);
    if (at < 0) return 0;
    streak = at === from ? streak + 1 : 0;
    score += 1 + streak * 3 + (at === 0 || t[at - 1] === ' ' ? 5 : 0);
    from = at + 1;
  }
  return score;
}
function fuzzy(query, text) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  const t = fold(text);
  let total = 0;
  for (const w of words) {
    const s = fuzzyWord(w, t);
    if (!s) return 0;
    total += s;
  }
  return total;
}

function renderSpotlight() {
  const q = slInput.value.trim();
  // Settings → Spotlight chooses which kinds of result appear
  let p = {};
  try { p = JSON.parse(store.get('jb-settings') || '{}'); } catch { /* defaults */ }
  const allowed = { app: p.spotApps !== false, action: p.spotActions !== false, setting: p.spotSettings !== false };
  const pool = ACTIONS.filter((a) => allowed[a.cat || 'action']);
  slItems = pool
    .map((a) => ({ a, s: Math.max(fuzzy(q, a.title), fuzzy(q, a.keys) * 0.7) }))
    .filter((r) => r.s > 0)
    .sort((x, y) => y.s - x.s)
    .map((r) => r.a);
  if (!q) slItems = pool.filter((a) => a.cat !== 'setting'); // keep the empty list short
  slIndex = Math.min(slIndex, Math.max(0, slItems.length - 1));
  slList.innerHTML = slItems.length
    ? slItems.map((a, i) => `<li role="option" id="sl-${i}" class="sl-item${i === slIndex ? ' active' : ''}" aria-selected="${i === slIndex}" data-i="${i}"><i class="app-ico">${appIcon(a.icon)}</i><span><b>${esc(a.title)}</b><small>${esc(a.sub)}</small></span><kbd>↵</kbd></li>`).join('')
    : '<li class="sl-empty">No results. Try “resume” or “email”.</li>';
  slInput.setAttribute('aria-activedescendant', slItems.length ? `sl-${slIndex}` : '');
}

function moveSpotlight(i) {
  if (!slItems.length) return;
  slIndex = (i + slItems.length) % slItems.length;
  slList.querySelectorAll('.sl-item').forEach((li, n) => {
    li.classList.toggle('active', n === slIndex);
    li.setAttribute('aria-selected', n === slIndex);
  });
  slInput.setAttribute('aria-activedescendant', `sl-${slIndex}`);
  slList.children[slIndex].scrollIntoView({ block: 'nearest' });
}

const spotlightOpen = () => spotlight.classList.contains('open');

function openSpotlight() {
  if (spotlightOpen()) { slInput.select(); return; }
  slReturnFocus = document.activeElement;
  slInput.value = '';
  slIndex = 0;
  renderSpotlight();
  spotlight.classList.add('open');
  slInput.focus();
}

function closeSpotlight() {
  if (!spotlightOpen()) return;
  spotlight.classList.remove('open');
  slInput.blur();
  if (slReturnFocus && document.contains(slReturnFocus)) slReturnFocus.focus({ preventScroll: true });
}

function runSpotlight(i) {
  const action = slItems[i];
  if (!action) return;
  slReturnFocus = null; // the action decides where focus goes next
  closeSpotlight();
  action.run();
}

slInput.addEventListener('input', () => { slIndex = 0; renderSpotlight(); });
slInput.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); moveSpotlight(slIndex + 1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); moveSpotlight(slIndex - 1); }
  else if (e.key === 'Enter') { e.preventDefault(); runSpotlight(slIndex); }
  else if (e.key === 'Escape') { e.preventDefault(); closeSpotlight(); }
  else if (e.key === 'Tab') { e.preventDefault(); moveSpotlight(slIndex + (e.shiftKey ? -1 : 1)); }
});
slList.addEventListener('mousemove', (e) => {
  const li = e.target.closest('.sl-item');
  if (li && +li.dataset.i !== slIndex) moveSpotlight(+li.dataset.i);
});
slList.addEventListener('click', (e) => {
  const li = e.target.closest('.sl-item');
  if (li) runSpotlight(+li.dataset.i);
});
spotlight.addEventListener('pointerdown', (e) => {
  if (e.target === spotlight) closeSpotlight();
});
$('#mbSearch').addEventListener('click', () => (spotlightOpen() ? closeSpotlight() : openSpotlight()));
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (spotlightOpen()) closeSpotlight(); else openSpotlight();
  } else if (e.key === 'Escape' && spotlightOpen()) {
    e.preventDefault();
    closeSpotlight();
  }
});

// ── Wallpaper tint ───────────────────────
const WALLS = [
  { id: 'dusk', name: 'Original' },
  { id: 'twilight', name: 'Cool' },
  { id: 'rose', name: 'Rose' },
];
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};
let wallIndex = Math.max(0, WALLS.findIndex((w) => w.id === store.get('jb-wallpaper')));
function applyWall() {
  const { id } = WALLS[wallIndex];
  if (id === 'dusk') delete document.documentElement.dataset.wall;
  else document.documentElement.dataset.wall = id;
  document.querySelectorAll('.win[data-app="settings"]').forEach((w) => w.api?.sync?.());
}
function cycleWallpaper() {
  wallIndex = (wallIndex + 1) % WALLS.length;
  applyWall();
  store.set('jb-wallpaper', WALLS[wallIndex].id);
  toast(`Wallpaper tint: ${WALLS[wallIndex].name}`);
}
applyWall();

// About This Site: speak the visitor's platform in the tip
APP_INIT.site = (win) => {
  const tip = $('.site-tip', win);
  if (isPhone()) tip.textContent = 'Tap the magnifier in the status bar to search.';
  else if (!/Mac|iPhone|iPad/.test(navigator.platform)) $('kbd', tip).textContent = 'Ctrl K';
};

// ── Desktop context menu (right-click, desktop only) ──
const ctx = document.createElement('div');
ctx.className = 'ctx';
ctx.setAttribute('role', 'menu');
ctx.setAttribute('aria-label', 'Desktop');
document.body.appendChild(ctx);

const CTX_ITEMS = [
  { label: 'Open Terminal', run: () => openApp('terminal') },
  { label: 'About This Site', run: () => openApp('site') },
  null,
  {
    get label() { return isPhotoWall() ? 'Next Wallpaper' : 'Change Wallpaper Tint'; },
    hint: () => (isPhotoWall() ? WP_TITLES[wp.cur - 1] : WALLS[wallIndex].name),
    run: () => (isPhotoWall() ? nextWallpaper() : cycleWallpaper()),
  },
  { label: 'Wallpaper Settings…', run: () => openSettings('wallpaper') },
  { label: 'Show Applications', hint: () => 'F4', run: openLaunchpad },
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

// ── Clock (Kathmandu time) ───────────────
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

// ── Applications ─────────────────────────
// A floating panel of every app (like macOS), opened from the first dock icon or F4.
const LP_APPS = Object.keys(APPS)
  .filter((id) => id !== 'site')
  .sort((x, y) => APPS[x].label.localeCompare(APPS[y].label));
const LP_CATS = {
  Profile: ['readme', 'about', 'skills', 'contact'],
  Work: ['experience', 'projects', 'resume', 'notes'],
  Games: ['games', 'snake', 'memory', 'puzzle'],
  Utilities: ['terminal', 'settings', 'phone'],
};
const LP_SUGGESTED = ['readme', 'about', 'projects', 'experience', 'contact', 'skills', 'games'];
const RECENT_KEY = 'jb-recent';
const LP_RECENT_MAX = 7;
function loadRecent() {
  try { return JSON.parse(store.get(RECENT_KEY) || '[]').filter((id) => LP_APPS.includes(id)); } catch { return []; }
}
function noteRecent(id) {
  if (id === 'site') return;
  store.set(RECENT_KEY, JSON.stringify([id, ...loadRecent().filter((x) => x !== id)].slice(0, LP_RECENT_MAX)));
}
const lpCatOf = (id) => Object.keys(LP_CATS).find((c) => LP_CATS[c].includes(id)) || '';
const lpTile = (id) => `<button class="lp-app" data-open="${id}" data-cat="${lpCatOf(id)}" data-keys="${esc(`${APPS[id].title} ${APPS[id].label} ${APPS[id].keys || ''}`.toLowerCase())}">
  <i class="app-ico">${appIcon(id)}</i><span>${APPS[id].label}</span></button>`;
const lp = document.createElement('div');
lp.className = 'launchpad';
lp.hidden = true;
lp.innerHTML = `
  <div class="lp-panel" role="dialog" aria-modal="true" aria-label="Applications">
    <header class="lp-head">
      <i class="lp-logo app-ico">${appIcon('launchpad')}</i>
      <input class="lp-search" type="search" placeholder="Applications" aria-label="Search applications" autocomplete="off" spellcheck="false">
    </header>
    <div class="lp-cats" role="toolbar" aria-label="Categories">
      ${Object.keys(LP_CATS).map((c) => `<button class="lp-cat" data-cat="${c}" aria-pressed="false">${c}</button>`).join('')}
    </div>
    <div class="lp-scroll">
      <div class="lp-grid lp-recent" aria-label="Recent"></div>
      <hr class="lp-rule">
      <div class="lp-grid lp-all">${LP_APPS.map(lpTile).join('')}</div>
      <p class="lp-empty" hidden>No apps found</p>
    </div>
  </div>`;
document.body.appendChild(lp);
const lpSearch = $('.lp-search', lp);
let lpCloseTimer = 0;

function openLaunchpad() {
  if (lp.classList.contains('open')) return;
  if (isPhone() && document.documentElement.dataset.phone !== 'android') return; // iPhones have no app drawer
  clearTimeout(lpCloseTimer);
  closeCtx();
  closeMbMenu();
  const recent = loadRecent();
  const row = [...recent, ...LP_SUGGESTED.filter((id) => !recent.includes(id))].slice(0, LP_RECENT_MAX);
  $('.lp-recent', lp).innerHTML = row.map(lpTile).join('');
  lp.hidden = false;
  void lp.offsetWidth; // start the zoom-in from the hidden state
  lp.classList.add('open');
  document.body.classList.add('lp-open');
  if (dockAuto()) showDock();
  if (!isPhone()) lpSearch.focus({ preventScroll: true }); // on phones this would pop up the keyboard
}
function closeLaunchpad() {
  if (!lp.classList.contains('open')) return;
  lp.classList.remove('open');
  document.body.classList.remove('lp-open');
  if (dockAuto()) hideDock(0);
  lpCloseTimer = setTimeout(() => {
    lp.hidden = true;
    lpSearch.value = '';
    lpCat = '';
    filterLaunchpad();
    $('.lp-scroll', lp).scrollTop = 0;
  }, reducedMotion() ? 0 : 220);
}
const toggleLaunchpad = () => (lp.classList.contains('open') ? closeLaunchpad() : openLaunchpad());
let lpCat = '';
function filterLaunchpad() {
  const q = lpSearch.value.trim().toLowerCase();
  let shown = 0;
  lp.querySelectorAll('.lp-all .lp-app').forEach((b) => {
    b.hidden = (!!q && !b.dataset.keys.includes(q)) || (!!lpCat && b.dataset.cat !== lpCat);
    if (!b.hidden) shown++;
  });
  lp.querySelectorAll('.lp-cat').forEach((c) => c.setAttribute('aria-pressed', c.dataset.cat === lpCat));
  lp.classList.toggle('searching', !!q || !!lpCat); // recents step aside while filtering
  $('.lp-empty', lp).hidden = shown > 0;
}
lpSearch.addEventListener('input', filterLaunchpad);
lpSearch.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const first = lp.querySelector('.lp-all .lp-app:not([hidden])');
  if (first) first.click();
});
lp.addEventListener('click', (e) => {
  const cat = e.target.closest('.lp-cat');
  if (cat) {
    lpCat = lpCat === cat.dataset.cat ? '' : cat.dataset.cat; // click again to show all
    filterLaunchpad();
    return;
  }
  if (e.target.closest('.lp-app')) closeLaunchpad(); // the app itself opens via data-open
  else if (!e.target.closest('.lp-panel')) closeLaunchpad(); // click outside the panel
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'F4') { e.preventDefault(); toggleLaunchpad(); return; }
  if (e.key === 'Escape' && lp.classList.contains('open')) { e.preventDefault(); closeLaunchpad(); }
});

// ── Lock screen ──────────────────────────
const lockEl = $('#lock');
let lockTimer = null;
let onUnlock = null;
function lockTick() {
  const now = new Date();
  const tz = { timeZone: 'Asia/Kathmandu' };
  $('#lockTime').textContent = now.toLocaleTimeString('en-US', { ...tz, hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/, '');
  $('#lockDate').textContent = now.toLocaleDateString('en-US', { ...tz, weekday: 'long', day: 'numeric', month: 'long' });
}
function lockKey(e) {
  if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab'].includes(e.key)) return;
  e.preventDefault();
  e.stopPropagation();
  unlock();
}
function showLock(then) {
  onUnlock = then || null;
  closeCtx();
  if (typeof closeMbMenu === 'function') closeMbMenu();
  closeLaunchpad();
  if (spotlightOpen()) closeSpotlight();
  lockTick();
  clearInterval(lockTimer);
  lockTimer = setInterval(lockTick, 1000);
  lockEl.hidden = false;
  lockEl.classList.remove('unlocking');
  document.body.classList.add('locked');
  document.addEventListener('keydown', lockKey, true);
  $('#lockEnter').focus({ preventScroll: true });
}
function unlock() {
  if (lockEl.hidden || lockEl.classList.contains('unlocking')) return;
  document.removeEventListener('keydown', lockKey, true);
  lockEl.classList.add('unlocking');
  document.body.classList.remove('locked');
  setTimeout(() => {
    lockEl.hidden = true;
    clearInterval(lockTimer);
    const next = onUnlock;
    onUnlock = null;
    if (next) next(); else focusWin(topWindow());
    peekDock(2600); // show where the dock lives, then tuck it away
  }, reducedMotion() ? 0 : 650);
}
lockEl.addEventListener('click', unlock);

// Settings → Lock Screen: lock after a few minutes without input
let lastInput = Date.now();
['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((t) => document.addEventListener(t, () => { lastInput = Date.now(); }, { passive: true, capture: true }));
setInterval(() => {
  let mins = 0;
  try { mins = +(JSON.parse(store.get('jb-settings') || '{}').lockIdle || 0); } catch { /* never */ }
  if (mins && lockEl.hidden && !document.body.classList.contains('booting') && Date.now() - lastInput > mins * 60e3) showLock();
}, 5000);

// ── Boot ─────────────────────────────────
// First visit in a session: boot bar → lock screen → desktop.
// Later reloads in the same session go straight to the desktop.
(() => {
  const boot = $('#boot');
  const bar = $('#bootBar');
  const firstVisit = !sessionStorage.getItem('jb-booted');
  const duration = firstVisit && !reducedMotion() ? 1400 : 250;
  const start = performance.now();
  const enter = () => { if (!isPhone()) openApp('readme'); };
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

// ── Snake ────────────────────────────────
// Grid snake on a canvas. Keys only steer while the Snake window is focused;
// the loop stops when the window is minimised or closed.
const anyOverlayOpen = () => !!document.querySelector('.spotlight.open, .ctx.open, .launchpad.open') || !lockEl.hidden;

APP_INIT.snake = (win) => {
  const N = 18; // cells per side
  const canvas = $('.snake-canvas', win);
  const ctx2 = canvas.getContext('2d');
  const scoreEl = $('.sn-score', win);
  const bestEl = $('.sn-best', win);
  const msg = $('.sn-msg', win);
  const BEST_KEY = 'jb-snake-best';
  let best = +(store.get(BEST_KEY) || 0);
  let snake; let dir; let queue; let food; let score; let state; let timer = null; let size = 0;

  const css = getComputedStyle(document.documentElement);
  const ACCENT = css.getPropertyValue('--accent').trim() || '#0ea5e9';
  const WARM = css.getPropertyValue('--warm').trim() || '#f4a77c';

  function fit() {
    // clientWidth, not getBoundingClientRect: that one shrinks while the window zooms open
    const box = canvas.parentElement;
    const px = Math.floor(Math.min(box.clientWidth, box.clientHeight));
    if (!px) return;
    const dpr = devicePixelRatio || 1;
    canvas.style.width = canvas.style.height = `${px}px`;
    canvas.width = canvas.height = px * dpr;
    ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    size = px / N;
    draw();
  }

  function placeFood() {
    const free = [];
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) {
      if (!snake.some((p) => p.x === x && p.y === y)) free.push({ x, y });
    }
    food = free[Math.floor(Math.random() * free.length)];
  }

  function reset() {
    snake = [{ x: 6, y: 9 }, { x: 5, y: 9 }, { x: 4, y: 9 }];
    dir = { x: 1, y: 0 };
    queue = [];
    score = 0;
    placeFood();
    setState('ready');
    updateScore();
    draw();
  }

  function updateScore() {
    scoreEl.textContent = score;
    bestEl.textContent = best;
  }

  function setState(s) {
    state = s;
    const text = {
      ready: isPhone() ? 'Swipe or use the arrows to start' : 'Press an arrow key or WASD to start',
      paused: isPhone() ? 'Paused · tap Resume to carry on' : 'Paused · press Space to resume',
      over: `Game over · ${score} point${score === 1 ? '' : 's'}`,
      running: '',
    }[s];
    msg.textContent = text;
    msg.hidden = !text;
    win.querySelector('.sn-pause').textContent = s === 'paused' ? 'Resume' : 'Pause';
  }

  const speed = () => Math.max(65, 150 - score * 4);

  function loop() {
    clearTimeout(timer);
    if (state !== 'running') return;
    step();
    if (state === 'running') timer = setTimeout(loop, speed());
  }

  function step() {
    const next = queue.shift();
    if (next) dir = next;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    const eating = head.x === food.x && head.y === food.y;
    const body = eating ? snake : snake.slice(0, -1);
    if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || body.some((p) => p.x === head.x && p.y === head.y)) {
      gameOver();
      return;
    }
    snake.unshift(head);
    if (eating) {
      score++;
      if (score > best) { best = score; store.set(BEST_KEY, best); }
      updateScore();
      if (snake.length === N * N) { gameOver(); return; }
      placeFood();
    } else {
      snake.pop();
    }
    draw();
  }

  function gameOver() {
    clearTimeout(timer);
    setState('over');
    draw(true);
  }

  function turn(dx, dy) {
    if (state === 'over') reset();
    const last = queue[queue.length - 1] || dir;
    const reverse = dx === -last.x && dy === -last.y;
    const same = dx === last.x && dy === last.y;
    if (!reverse && !same && queue.length < 3) queue.push({ x: dx, y: dy });
    if (state === 'ready' || state === 'paused') { setState('running'); loop(); }
  }

  function togglePause() {
    if (state === 'running') { clearTimeout(timer); setState('paused'); }
    else if (state === 'paused') { setState('running'); loop(); }
  }

  function roundRect(x, y, w, h, r) {
    ctx2.beginPath();
    ctx2.roundRect ? ctx2.roundRect(x, y, w, h, r) : ctx2.rect(x, y, w, h);
    ctx2.fill();
  }

  function draw(dead = false) {
    if (!size) return;
    const W = size * N;
    ctx2.clearRect(0, 0, W, W);
    // dotted grid
    ctx2.fillStyle = 'rgba(255,255,255,0.06)';
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) {
      ctx2.beginPath();
      ctx2.arc(x * size + size / 2, y * size + size / 2, 1.2, 0, Math.PI * 2);
      ctx2.fill();
    }
    // food with a soft glow
    const fx = food.x * size + size / 2;
    const fy = food.y * size + size / 2;
    const g = ctx2.createRadialGradient(fx, fy, 0, fx, fy, size * 1.4);
    g.addColorStop(0, 'rgba(244,167,124,0.45)');
    g.addColorStop(1, 'rgba(244,167,124,0)');
    ctx2.fillStyle = g;
    ctx2.fillRect(fx - size * 1.5, fy - size * 1.5, size * 3, size * 3);
    ctx2.fillStyle = WARM;
    ctx2.beginPath();
    ctx2.arc(fx, fy, size * 0.34, 0, Math.PI * 2);
    ctx2.fill();
    // snake: body fades toward the tail
    const pad = size * 0.08;
    snake.forEach((p, i) => {
      const t = i / Math.max(1, snake.length - 1);
      ctx2.globalAlpha = 1 - t * 0.45;
      ctx2.fillStyle = dead ? '#f87171' : ACCENT;
      roundRect(p.x * size + pad, p.y * size + pad, size - pad * 2, size - pad * 2, size * 0.3);
    });
    ctx2.globalAlpha = 1;
    // eyes
    const h = snake[0];
    const cx = h.x * size + size / 2;
    const cy = h.y * size + size / 2;
    const ox = dir.y !== 0 ? size * 0.18 : 0;
    const oy = dir.x !== 0 ? size * 0.18 : 0;
    ctx2.fillStyle = '#0b1220';
    [[1, 1], [-1, -1]].forEach(([a, b]) => {
      ctx2.beginPath();
      ctx2.arc(cx + ox * a + dir.x * size * 0.15, cy + oy * b + dir.y * size * 0.15, size * 0.07, 0, Math.PI * 2);
      ctx2.fill();
    });
  }

  // keyboard (window must be focused)
  const KEYS = {
    ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
    w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  };
  const onKey = (e) => {
    if (!win.classList.contains('focused') || win.classList.contains('minimized') || anyOverlayOpen()) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (k) { e.preventDefault(); turn(...k); }
    else if (e.key === ' ') { e.preventDefault(); if (state === 'over' || state === 'ready') reset(); else togglePause(); }
  };
  document.addEventListener('keydown', onKey);

  // swipe
  let sx = 0; let sy = 0;
  canvas.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  canvas.addEventListener('pointerup', (e) => {
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0); else turn(0, Math.sign(dy));
  });

  // buttons
  win.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => {
    const [x, y] = b.dataset.dir.split(',').map(Number);
    turn(x, y);
  }));
  $('.sn-pause', win).addEventListener('click', togglePause);
  $('.sn-restart', win).addEventListener('click', () => { clearTimeout(timer); reset(); });

  const ro = new ResizeObserver(fit);
  ro.observe(canvas.parentElement);
  reset();
  requestAnimationFrame(fit);

  return {
    pause: () => { if (state === 'running') togglePause(); },
    resume: () => {},
    resetBest: () => { best = 0; store.set(BEST_KEY, 0); updateScore(); },
    destroy: () => {
      clearTimeout(timer);
      ro.disconnect();
      document.removeEventListener('keydown', onKey);
    },
  };
};

// ── Memory Match ─────────────────────────
// 4×4 flip cards, faces are the tools Jeevan uses (styled monograms, not logos).
const MEMORY_FACES = [
  { id: 'swift', mono: 'Sw', name: 'Swift', c: ['#fb923c', '#ea580c'] },
  { id: 'flutter', mono: 'Fl', name: 'Flutter', c: ['#38bdf8', '#0369a1'] },
  { id: 'dart', mono: 'Da', name: 'Dart', c: ['#2dd4bf', '#0f766e'] },
  { id: 'go', mono: 'Go', name: 'Go', c: ['#67e8f9', '#0e7490'] },
  { id: 'react', mono: 'Re', name: 'React', c: ['#818cf8', '#3730a3'] },
  { id: 'firebase', mono: 'Fb', name: 'Firebase', c: ['#fbbf24', '#d97706'] },
  { id: 'postgres', mono: 'Pg', name: 'PostgreSQL', c: ['#60a5fa', '#1e3a8a'] },
  { id: 'git', mono: 'Gt', name: 'Git', c: ['#f87171', '#b91c1c'] },
];

APP_INIT.memory = (win) => {
  const board = $('.mm-board', win);
  const movesEl = $('.mm-moves', win);
  const timeEl = $('.mm-time', win);
  const bestEl = $('.mm-best', win);
  const done = $('.mm-done', win);
  const BEST_KEY = 'jb-memory-best';
  let best = +(store.get(BEST_KEY) || 0);
  let first = null; let lock = false; let moves = 0; let matched = 0;
  let elapsed = 0; let startedAt = 0; let ticker = null; let flipBack = null;

  const fmt = (ms) => {
    const t = Math.floor(ms / 1000);
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  };
  const now = () => elapsed + (startedAt ? Date.now() - startedAt : 0);
  const showTime = () => { timeEl.textContent = fmt(now()); };
  const startClock = () => {
    if (startedAt) return;
    startedAt = Date.now();
    ticker = setInterval(showTime, 250);
  };
  const stopClock = () => {
    if (!startedAt) return;
    elapsed += Date.now() - startedAt;
    startedAt = 0;
    clearInterval(ticker);
    showTime();
  };

  function deal() {
    clearTimeout(flipBack);
    stopClock();
    elapsed = 0; moves = 0; matched = 0; first = null; lock = false;
    movesEl.textContent = '0';
    showTime();
    bestEl.textContent = best ? fmt(best) : '—';
    done.hidden = true;
    const deck = [...MEMORY_FACES, ...MEMORY_FACES];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    board.innerHTML = deck.map((f, i) => `
      <button class="mm-card" data-id="${f.id}" aria-label="Card ${i + 1}, face down" style="--c1:${f.c[0]};--c2:${f.c[1]};--d:${i * 25}ms">
        <span class="mm-inner">
          <span class="mm-back" aria-hidden="true">JB</span>
          <span class="mm-face" aria-hidden="true"><b>${f.mono}</b><small>${f.name}</small></span>
        </span>
      </button>`).join('');
  }

  function flip(card) {
    card.classList.add('up');
    const f = MEMORY_FACES.find((x) => x.id === card.dataset.id);
    card.setAttribute('aria-label', f.name);
  }
  function unflip(card) {
    card.classList.remove('up');
    card.setAttribute('aria-label', 'Face down');
  }

  board.addEventListener('click', (e) => {
    const card = e.target.closest('.mm-card');
    if (!card || lock || card.classList.contains('up')) return;
    startClock();
    flip(card);
    if (!first) { first = card; return; }
    moves++;
    movesEl.textContent = moves;
    if (first.dataset.id === card.dataset.id) {
      [first, card].forEach((c) => { c.classList.add('matched'); c.disabled = true; });
      first = null;
      matched++;
      if (matched === MEMORY_FACES.length) win_();
    } else {
      lock = true;
      const a = first;
      first = null;
      [a, card].forEach((c) => c.classList.add('miss'));
      flipBack = setTimeout(() => {
        [a, card].forEach((c) => { c.classList.remove('miss'); unflip(c); });
        lock = false;
      }, 750);
    }
  });

  function win_() {
    stopClock();
    const t = now();
    const record = !best || t < best;
    if (record) { best = t; store.set(BEST_KEY, best); }
    bestEl.textContent = fmt(best);
    $('.mm-done-title', win).textContent = record ? 'New best time!' : 'Solved!';
    $('.mm-done-text', win).textContent = `${moves} moves in ${fmt(t)}${record ? '' : ` · best ${fmt(best)}`}`;
    setTimeout(() => { done.hidden = false; $('.mm-again', win).focus({ preventScroll: true }); }, 450);
  }

  $('.mm-again', win).addEventListener('click', deal);
  $('.mm-new', win).addEventListener('click', deal);
  deal();

  return {
    pause: stopClock,
    resume: () => { if (moves || first) startClock(); },
    resetBest: () => { best = 0; store.set(BEST_KEY, 0); bestEl.textContent = '—'; },
    destroy: () => { clearInterval(ticker); clearTimeout(flipBack); },
  };
};

// ── Settings ─────────────────────────────
// Saved as one JSON object; the inline <head> script applies it before paint.
const SETTINGS_KEY = 'jb-settings';
const SETTINGS_DEFAULT = { time: 'dusk', accent: '#0ea5e9', motion: 'auto', magnify: true, autohide: true, chrome: 'auto', phone: 'auto', look: 'dark', dockSize: 54, dots: true, titleClick: 'zoom', menubar: 'never', mbStatus: true, mbSearch: true, clockDay: true, clockDate: true, clock24: false, clockSecs: false, bright: 100, night: false, warmth: 50, solid: false, contrast: false, text: 'default', spotApps: true, spotActions: true, spotSettings: true, lockOnStart: true, lockIdle: '0', wp: 'photos', shuffle: 'fifteen-seconds', random: true };
// on/off settings that map straight onto a switch in Settings
const SWITCHES = ['mbStatus', 'mbSearch', 'clockDay', 'clockDate', 'clock24', 'clockSecs', 'night', 'solid', 'contrast', 'spotApps', 'spotActions', 'spotSettings', 'lockOnStart'];
const prefersLight = matchMedia('(prefers-color-scheme: light)');
const loadSettings = () => {
  try { return { ...SETTINGS_DEFAULT, ...JSON.parse(store.get(SETTINGS_KEY) || '{}') }; } catch { return { ...SETTINGS_DEFAULT }; }
};
function applySettings(st) {
  const d = document.documentElement;
  if (st.time === 'dusk') delete d.dataset.time; else d.dataset.time = st.time;
  if (st.accent === SETTINGS_DEFAULT.accent) d.style.removeProperty('--accent'); else d.style.setProperty('--accent', st.accent);
  if (st.motion === 'reduce') d.dataset.motion = 'reduce'; else delete d.dataset.motion;
  if (st.magnify) delete d.dataset.magnify; else d.dataset.magnify = 'off';
  if (!st.magnify) dock.querySelectorAll('.dock-item').forEach((it) => it.style.setProperty('--s', 1));
  if (st.wp === 'photos') d.dataset.wp = 'photos'; else delete d.dataset.wp;
  // Window style: 'auto' follows the visitor's OS
  const winStyle = st.chrome === 'auto' ? (/^win/i.test(navigator.userAgentData?.platform || navigator.platform || '') ? 'windows' : 'mac') : st.chrome;
  if (winStyle === 'windows') d.dataset.os = 'windows'; else delete d.dataset.os;
  document.querySelectorAll('.win .light.max').forEach((b) => b.setAttribute('aria-label', winStyle === 'windows' ? 'Maximise' : 'Zoom'));
  // Phone style: 'auto' follows the visitor's phone (phone.css does the rest)
  d.dataset.phone = st.phone === 'auto' ? (/android/i.test(navigator.userAgent) ? 'android' : 'ios') : st.phone;
  dock.setAttribute('aria-label', winStyle === 'windows' ? 'Taskbar' : 'Dock');
  const startName = winStyle === 'windows' ? 'Start' : 'Applications';
  startBtn.setAttribute('aria-label', startName);
  $('.tip', startBtn).textContent = startName;
  // Appearance: 'auto' follows the device's light/dark setting (and keeps following it)
  const light = st.look === 'light' || (st.look === 'auto' && prefersLight.matches);
  if (light) d.dataset.theme = 'light'; else delete d.dataset.theme;
  if (st.dockSize === SETTINGS_DEFAULT.dockSize) d.style.removeProperty('--dock-icon'); else d.style.setProperty('--dock-icon', `${st.dockSize}px`);
  if (st.dots) delete d.dataset.dots; else d.dataset.dots = 'off';
  if (st.menubar === 'auto') d.dataset.menubar = 'auto'; else { delete d.dataset.menubar; document.body.classList.remove('mb-shown'); }
  if (st.mbStatus) delete d.dataset.mbstatus; else d.dataset.mbstatus = 'off';
  if (st.mbSearch) delete d.dataset.mbsearch; else d.dataset.mbsearch = 'off';
  tick();
  // Displays: brightness dims the screen, Night Shift warms it
  if (st.bright < 100) d.style.setProperty('--dim', ((100 - st.bright) / 100) * 0.7); else d.style.removeProperty('--dim');
  if (st.night) d.style.setProperty('--warmth', (st.warmth / 100) * 0.55); else d.style.removeProperty('--warmth');
  // Accessibility
  if (st.solid) d.dataset.solid = 'on'; else delete d.dataset.solid;
  if (st.contrast) d.dataset.contrast = 'more'; else delete d.dataset.contrast;
  if (st.text !== 'default') d.dataset.text = st.text; else delete d.dataset.text;
  if (typeof scheduleShuffle === 'function') scheduleShuffle(st);
  if (st.autohide) d.dataset.dock = 'auto'; else { delete d.dataset.dock; document.body.classList.remove('dock-shown'); }
  const night = st.time === 'night';
  document.querySelector('meta[name="theme-color"]').content = night ? '#04050d' : st.time === 'dawn' ? '#5d7fb9' : '#14122a';
}
prefersLight.addEventListener('change', () => { if (loadSettings().look === 'auto') applySettings(loadSettings()); });
function saveSettings(st) {
  const diff = {};
  Object.keys(st).forEach((k) => { if (st[k] !== SETTINGS_DEFAULT[k]) diff[k] = st[k]; });
  store.set(SETTINGS_KEY, JSON.stringify(diff));
  applySettings(st);
}

// Phone Preview is this same site in a phone-sized frame, so a change on either
// side (they share saved settings) shows up on the other straight away
addEventListener('storage', (e) => {
  if (e.key !== SETTINGS_KEY) return;
  applySettings(loadSettings());
  open.forEach((w) => w.api?.reload?.());
});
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

APP_INIT.settings = (win) => {
  let st = loadSettings();
  const check = (sel, attr, val) => win.querySelectorAll(sel).forEach((b) => b.setAttribute('aria-checked', b.dataset[attr] === val));
  // wallpaper thumbnails (lazy, only fetched when Settings is open)
  const grid = $('.wp-grid', win);
  grid.innerHTML = WP_TITLES.map((t, i) => `<button role="radio" data-pick="${i + 1}" aria-label="${esc(t)}" title="${esc(t)}"><img src="${wpUrl(i + 1, '-thumb')}" alt="" loading="lazy" decoding="async"></button>`).join('');
  const sync = () => {
    win.querySelector('.settings').dataset.wp = st.wp;
    check('.seg [data-wp]', 'wp', st.wp);
    check('[data-chrome]', 'chrome', st.chrome);
    check('[data-phone]', 'phone', st.phone);
    check('[data-look]', 'look', st.look);
    check('[data-pick]', 'pick', st.wp === 'photos' ? String(wp.cur) : '');
    $('.wp-preview-img', win).src = wpUrl(wp.cur, '-thumb');
    $('.wp-preview-hima', win).className = `tod wp-preview-hima tod-${st.time}`;
    $('.wp-preview', win).classList.toggle('shuffling', st.wp === 'photos' && st.shuffle !== 'off');
    $('[data-set="shuffle"]', win).value = st.shuffle;
    $('[data-set="random"]', win).checked = st.random;
    $('.wp-now', win).textContent = `Now showing: ${WP_TITLES[wp.cur - 1]}`;
    check('[data-time]', 'time', st.time);
    check('[data-accent]', 'accent', st.accent);
    check('.seg [data-wall]', 'wall', WALLS[wallIndex].id);
    $('[data-set="magnify"]', win).checked = st.magnify;
    $('[data-set="autohide"]', win).checked = st.autohide;
    $('[data-set="dockSize"]', win).value = st.dockSize;
    $('[data-set="dots"]', win).checked = st.dots;
    $('[data-set="titleClick"]', win).value = st.titleClick;
    $('[data-set="menubar"]', win).value = st.menubar;
    SWITCHES.forEach((k) => { $(`[data-set="${k}"]`, win).checked = st[k]; });
    $('[data-set="lockIdle"]', win).value = st.lockIdle;
    $('[data-set="bright"]', win).value = st.bright;
    $('[data-set="warmth"]', win).value = st.warmth;
    check('[data-text]', 'text', st.text);
    $('[data-set="motion"]', win).checked = st.motion === 'reduce';
  };

  // Panes, with back/forward history like System Settings. Phones show the list
  // first and a pane with a back button, like iOS Settings.
  const sys = $('.sys', win);
  const backBtn = $('.sys-back', win);
  const fwdBtn = $('.sys-fwd', win);
  let hist = [];
  let at = -1;
  const arrows = () => {
    backBtn.disabled = !isPhone() && at <= 0;
    fwdBtn.disabled = at >= hist.length - 1;
  };
  const show = (pane, push = true) => {
    let btn = win.querySelector(`.sys-nav [data-pane="${pane}"]`);
    if (!btn) { pane = 'appearance'; btn = win.querySelector('.sys-nav [data-pane="appearance"]'); }
    win.querySelectorAll('.sys-pane').forEach((p) => { p.hidden = p.dataset.pane !== pane; });
    win.querySelectorAll('.sys-nav [data-pane]').forEach((b) => {
      if (b === btn) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    $('.sys-title', win).textContent = pane === 'profile' ? 'Jeevan Bhandari' : btn.textContent.trim();
    if (push && hist[at] !== pane) {
      hist = hist.slice(0, at + 1);
      hist.push(pane);
      at = hist.length - 1;
    }
    store.set('jb-settings-pane', pane);
    $('.sys-body', win).scrollTop = 0;
    arrows();
  };
  const go = (pane) => {
    show(pane);
    sys.dataset.view = 'pane';
  };
  win.addEventListener('click', (e) => {
    const nav = e.target.closest('.sys-nav [data-pane]');
    if (nav) { go(nav.dataset.pane); return; }
    if (e.target.closest('.sys-back')) {
      if (isPhone() && sys.dataset.view === 'pane') sys.dataset.view = 'list';
      else if (at > 0) show(hist[--at], false);
      arrows();
      return;
    }
    if (e.target.closest('.sys-fwd') && at < hist.length - 1) { show(hist[++at], false); return; }
    if (e.target.closest('.sys-restart')) { sessionStorage.removeItem('jb-booted'); location.reload(); }
    if (e.target.closest('.sys-lock-now')) showLock();
    if (e.target.closest('.sys-spot-now')) openSpotlight();
  });
  // show the shortcut the visitor's keyboard actually has
  if (!/mac|iphone|ipad/i.test(navigator.userAgentData?.platform || navigator.platform || '')) $('.sys-shortcut', win).textContent = 'Ctrl K';
  // Search: filters the sidebar by pane name and what's inside it; Enter opens the first match
  const search = $('.sys-search input', win);
  const filter = () => {
    const q = search.value.trim();
    let first = null;
    win.querySelectorAll('.sys-nav [data-pane]').forEach((b) => {
      const hit = !q || fuzzy(q, b.textContent) > 0 || fuzzy(q, b.dataset.keys || '') > 0;
      b.classList.toggle('sys-miss', !hit);
      if (hit && !first) first = b;
    });
    win.querySelectorAll('.sys-group').forEach((g) => g.classList.toggle('sys-empty', !g.querySelector('[data-pane]:not(.sys-miss)')));
    $('.sys-none', win).hidden = !!first;
    return first;
  };
  search.addEventListener('input', filter);
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { const b = filter(); if (b) go(b.dataset.pane); }
    if (e.key === 'Escape' && search.value) { e.preventDefault(); e.stopPropagation(); search.value = ''; filter(); }
  });
  show(store.get('jb-settings-pane') || 'appearance');
  sys.dataset.view = isPhone() ? 'list' : 'pane';

  win.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.pick) {
      // choosing a picture yourself stops the shuffle, like macOS
      st = loadSettings();
      if (st.shuffle !== 'off') toast('Shuffle turned off');
      st.shuffle = 'off';
      saveSettings(st);
      showWallpaper(+b.dataset.pick);
      sync();
      return;
    }
    if (b.classList.contains('wp-preview')) {
      if (st.wp === 'photos') nextWallpaper();
      return;
    }
    if (b.dataset.wp) st.wp = b.dataset.wp;
    else if (b.dataset.chrome) st.chrome = b.dataset.chrome;
    else if (b.dataset.phone) st.phone = b.dataset.phone;
    else if (b.dataset.look) st.look = b.dataset.look;
    else if (b.dataset.text) st.text = b.dataset.text;
    else if (b.dataset.time) st.time = b.dataset.time;
    else if (b.dataset.accent) st.accent = b.dataset.accent;
    else if (b.dataset.wall) {
      wallIndex = WALLS.findIndex((w) => w.id === b.dataset.wall);
      store.set('jb-wallpaper', b.dataset.wall);
      applyWall();
    } else if (b.classList.contains('set-reset')) {
      st = { ...SETTINGS_DEFAULT };
      wallIndex = 0;
      store.set('jb-wallpaper', 'dusk');
      applyWall();
      toast('Settings reset');
    } else return;
    saveSettings(st);
    sync();
    open.get('phone')?.api?.reload?.();
    win.querySelectorAll('.sys-range').forEach((r) => r.style.setProperty('--fill', `${((r.value - r.min) / (r.max - r.min)) * 100}%`));
  });
  win.addEventListener('change', (e) => {
    const k = e.target.dataset.set;
    if (k === 'magnify') st.magnify = e.target.checked;
    if (k === 'shuffle') st.shuffle = e.target.value;
    if (k === 'random') { st.random = e.target.checked; wp.bag = []; }
    if (k === 'autohide') { st.autohide = e.target.checked; if (st.autohide) setTimeout(() => peekDock(900)); }
    if (k === 'motion') st.motion = e.target.checked ? 'reduce' : 'auto';
    if (k === 'dockSize') st.dockSize = +e.target.value;
    if (k === 'dots') st.dots = e.target.checked;
    if (k === 'titleClick') st.titleClick = e.target.value;
    if (k === 'menubar') st.menubar = e.target.value;
    if (SWITCHES.includes(k)) st[k] = e.target.checked;
    if (k === 'lockIdle') st.lockIdle = e.target.value;
    if (k === 'bright' || k === 'warmth') st[k] = +e.target.value;
    // moving the warmth slider switches Night Shift on, like macOS
    if (k === 'warmth' && !st.night) { st.night = true; $('[data-set="night"]', win).checked = true; }
    saveSettings(st);
  });
  // sliders show their filled part in the accent colour
  const paintRange = (r) => r.style.setProperty('--fill', `${((r.value - r.min) / (r.max - r.min)) * 100}%`);
  win.addEventListener('input', (e) => { if (e.target.matches('.sys-range')) paintRange(e.target); });
  const syncRanges = () => win.querySelectorAll('.sys-range').forEach(paintRange);
  // brightness and warmth follow the slider live too
  $('[data-set="bright"]', win).addEventListener('input', (e) => {
    document.documentElement.style.setProperty('--dim', ((100 - e.target.value) / 100) * 0.7);
  });
  $('[data-set="warmth"]', win).addEventListener('input', (e) => {
    document.documentElement.style.setProperty('--warmth', (e.target.value / 100) * 0.55);
  });
  // the dock resizes live while the slider moves (saved on release by 'change')
  $('[data-set="dockSize"]', win).addEventListener('input', (e) => {
    document.documentElement.style.setProperty('--dock-icon', `${e.target.value}px`);
    peekDock(1500);
  });
  sync();
  syncRanges();
  return { sync: () => { sync(); syncRanges(); }, reload: () => { st = loadSettings(); sync(); syncRanges(); }, go };
};
// open Settings at a given pane (from menus and Spotlight)
function openSettings(pane) {
  openApp('settings');
  open.get('settings')?.api?.go?.(pane);
}

// ── Photo wallpaper (shuffle like macOS) ──
// Images live in assets/wallpapers as wp-NN.webp (+ -md for phones, -thumb for Settings).
// To add one: drop the three files in, bump WP_TITLES (and N in the <head> script).
const WP_TITLES = [
  'Eternal Duality', 'Above the Clouds', 'Mountain Retreat', 'Reverse Flow Seal', 'Fang Yuan', 'In White',
  'Immortal Venerable', 'Wandering Samurai', 'Lord Krishna', 'Krishna Awakened', 'Lord of Mysteries', 'Forest Path',
  'Red Samurai', 'Crimson Sunset', 'Yin Yang Nebula', 'Crimson Ronin', 'Sunset Reflection', 'Miyamoto Musashi',
  'Sunset Guardian', 'The Fool', 'Throne of Stars', 'Meditation', 'Itachi', "Krishna's Flute",
  'Krishna Smiling', 'Moonlit Night', 'The Game of Go', 'Crimson Bond',
];
const WP_COUNT = WP_TITLES.length;
const WP_POS = { 9: '50% 30%', 10: '50% 30%', 19: '50% 45%', 27: '50% 35%' }; // square art: keep faces in frame
const WP_EVERY = {
  'five-seconds': 5e3,
  'fifteen-seconds': 15e3,
  'thirty-seconds': 30e3,
  minute: 60e3,
  '5min': 5 * 60e3,
  hour: 60 * 60e3,
};
const wpPad = (n) => String(n).padStart(2, '0');
const wpSize = () => (Math.max(screen.width, screen.height) * (devicePixelRatio || 1) > 1700 ? '' : '-md');
const wpUrl = (n, size = wpSize()) => `assets/wallpapers/wp-${wpPad(n)}${size}.webp`;
const isPhotoWall = () => document.documentElement.dataset.wp === 'photos';

const wp = {
  cur: Math.min(WP_COUNT, +store.get('jb-wp-current') || 14),
  layers: [...document.querySelectorAll('.wp-photo')],
  front: 0,
  timer: 0,
  bag: [],
  img: null,
  busy: false,
};
// the front layer already shows --wp-first (set in <head>); keep a decoded copy for the puzzle
wp.img = new Image();
wp.img.src = wpUrl(wp.cur);
wp.layers[0].style.backgroundImage = `url("${wp.img.src}")`;
wp.layers[0].style.backgroundPosition = WP_POS[wp.cur] || '';

async function showWallpaper(n) {
  if (wp.busy || !isPhotoWall()) return;
  wp.busy = true;
  const img = new Image();
  img.src = wpUrl(n);
  try { await img.decode(); } catch { wp.busy = false; return; }
  const old = wp.layers[wp.front];
  const next = wp.layers[1 - wp.front];
  next.style.backgroundImage = `url("${img.src}")`;
  next.style.backgroundPosition = WP_POS[n] || '';
  old.style.zIndex = 1;
  next.style.zIndex = 2;
  next.classList.add('on'); // new picture fades in on top, then the old one is dropped
  setTimeout(() => { if (wp.layers[wp.front] !== old) old.classList.remove('on'); }, reducedMotion() ? 0 : 1300);
  wp.front = 1 - wp.front;
  wp.cur = n;
  wp.img = img;
  store.set('jb-wp-current', String(n));
  document.querySelectorAll('.win[data-app="settings"]').forEach((w) => w.api?.sync?.());
  wp.busy = false;
}

function nextWallpaper() {
  if (!isPhotoWall()) return;
  let n;
  if (loadSettings().random) {
    if (!wp.bag.length) {
      // shuffle-bag: every picture once before any repeats
      wp.bag = Array.from({ length: WP_COUNT }, (_, i) => i + 1).filter((x) => x !== wp.cur);
      for (let i = wp.bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [wp.bag[i], wp.bag[j]] = [wp.bag[j], wp.bag[i]];
      }
    }
    n = wp.bag.pop();
  } else {
    n = (wp.cur % WP_COUNT) + 1;
  }
  showWallpaper(n);
}

function scheduleShuffle(st = loadSettings()) {
  clearTimeout(wp.timer);
  const ms = WP_EVERY[st.shuffle];
  if (st.wp !== 'photos' || !ms) return;
  wp.timer = setTimeout(() => {
    if (!document.hidden) nextWallpaper();
    scheduleShuffle();
  }, ms);
}
scheduleShuffle();

// ── Notes ────────────────────────────────
// ✏️ Jeevan: edit your notes here. Each note has a title, a date (YYYY-MM-DD)
// and a body. Body lines starting with "- " become bullet points; a line
// starting with "## " becomes a small heading. Everything else is a paragraph.
const NOTES = [
  {
    id: 'now',
    title: 'Now',
    date: '2026-12-17',
    body: `What I'm focused on at the moment.
## Work
- Building native iOS apps with Swift and SwiftUI.
- Still shipping cross-platform apps with Flutter when a project calls for it.
## Learning
- Exploring backend engineering with Go and PostgreSQL.
- Reading up on software architecture, performance and scalable apps.
## Studying
- BCA at Aadim National College, Kathmandu.`,
  },
  {
    id: 'uses',
    title: 'Uses',
    date: '2026-12-17',
    body: `The tools on my desk every day.
## Editors & IDEs
- Xcode for Swift and SwiftUI
- Android Studio and VS Code for Flutter
## Design & APIs
- Figma for UI work
- Postman for testing APIs
## Everyday
- Git and GitHub
- Docker for backend experiments`,
  },
  {
    id: 'reading',
    title: 'Reading list',
    date: '2026-12-17',
    body: `Books and articles that shaped how I build apps.
Coming soon. I'm putting this list together.`,
  },
];

function noteHTML(body) {
  let html = '';
  let list = false;
  body.split('\n').forEach((raw) => {
    const line = raw.trim();
    if (!line) return;
    if (line.startsWith('- ')) {
      if (!list) { html += '<ul>'; list = true; }
      html += `<li>${esc(line.slice(2))}</li>`;
      return;
    }
    if (list) { html += '</ul>'; list = false; }
    html += line.startsWith('## ') ? `<h4>${esc(line.slice(3))}</h4>` : `<p>${esc(line)}</p>`;
  });
  return list ? `${html}</ul>` : html;
}

APP_INIT.notes = (win) => {
  const list = $('.notes-list', win);
  const view = $('.note', win);
  const fmtDate = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  list.innerHTML = NOTES.map((n) => {
    const preview = n.body.split('\n').find((l) => l.trim()) || '';
    return `<li><button role="option" data-note="${n.id}"><b>${esc(n.title)}</b><small><time>${esc(fmtDate(n.date).replace(/, \d{4}$/, ''))}</time> ${esc(preview)}</small></button></li>`;
  }).join('');
  const show = (id) => {
    const n = NOTES.find((x) => x.id === id) || NOTES[0];
    list.querySelectorAll('[data-note]').forEach((b) => b.setAttribute('aria-selected', b.dataset.note === n.id));
    view.innerHTML = `<time class="note-date">${esc(fmtDate(n.date))}</time><h2>${esc(n.title)}</h2>${noteHTML(n.body)}`;
    view.scrollTop = 0;
  };
  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-note]');
    if (b) show(b.dataset.note);
  });
  list.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const btns = [...list.querySelectorAll('[data-note]')];
    const i = btns.findIndex((b) => b.getAttribute('aria-selected') === 'true');
    const next = btns[(i + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length];
    next.focus();
    show(next.dataset.note);
  });
  show('now');
};

// ── Projects: live from GitHub ───────────
// The curated list in the template always shows. When GitHub answers, each
// project gets its language, stars and last update, and any other public repo
// is added after them. Cached for the session; offline falls back silently.
const GH_USER = 'jeevanbhandari999';
const GH_CACHE = 'jb-gh-repos';
const GH_SKIP = new Set([GH_USER.toLowerCase(), 'portfolio']);
const LANG_COLORS = { Dart: '#00b4ab', Swift: '#f05138', JavaScript: '#f1e05a', TypeScript: '#3178c6', Go: '#00add8', CSS: '#563d7c', HTML: '#e34c26', Kotlin: '#a97bff', Java: '#b07219' };
const MOBILE_LANGS = new Set(['Dart', 'Swift', 'Kotlin', 'Java', 'Objective-C']);

function timeAgo(iso) {
  const s = (Date.now() - new Date(iso)) / 1000;
  const units = [[31536000, 'yr'], [2592000, 'mo'], [604800, 'wk'], [86400, 'day'], [3600, 'hr'], [60, 'min']];
  for (const [sec, u] of units) {
    const n = Math.floor(s / sec);
    if (n >= 1) return `${n} ${u}${n > 1 && u !== 'mo' && u !== 'yr' ? 's' : ''} ago`;
  }
  return 'just now';
}

async function fetchRepos() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(GH_CACHE) || 'null');
    if (cached && Date.now() - cached.at < 15 * 60 * 1000) return cached.repos;
  } catch { /* ignore */ }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(`https://api.github.com/users/${GH_USER}/repos?sort=pushed&per_page=12`, {
      headers: { Accept: 'application/vnd.github+json' }, signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const repos = (await res.json()).map((r) => ({
      name: r.name, url: r.html_url, desc: r.description, lang: r.language,
      stars: r.stargazers_count, pushed: r.pushed_at, fork: r.fork,
    }));
    try { sessionStorage.setItem(GH_CACHE, JSON.stringify({ at: Date.now(), repos })); } catch { /* full */ }
    return repos;
  } finally {
    clearTimeout(timer);
  }
}

APP_INIT.projects = (win) => {
  const grid = $('.finder-grid', win);
  const side = $('.finder-side', win);
  const count = $('.fs-count', win);
  const src = $('.fs-src', win);
  let filter = 'all';
  let alive = true;

  const applyFilter = () => {
    const files = [...grid.querySelectorAll('.file')];
    if (filter === 'recent') {
      files.sort((a, b) => (b.dataset.pushed || '').localeCompare(a.dataset.pushed || ''));
      files.forEach((f) => grid.appendChild(f));
    } else {
      files.sort((a, b) => +a.dataset.order - +b.dataset.order).forEach((f) => grid.appendChild(f));
    }
    let shown = 0;
    files.forEach((f) => {
      const gone = !!f.dataset.repo && inTrash(f.dataset.repo);
      const hide = (filter === 'mobile' || filter === 'web') && f.dataset.cat !== filter;
      f.classList.toggle('hide', hide);
      f.classList.toggle('trashed', gone);
      if (!hide && !gone) shown++;
    });
    count.textContent = `${shown} item${shown === 1 ? '' : 's'}`;
  };

  // Finder-style deleting: a trash button on hover, or Delete / ⌘⌫ on a focused folder
  const DEL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>';
  const addDel = (f) => {
    if (!f.dataset.repo || f.querySelector('.file-del')) return;
    f.insertAdjacentHTML('beforeend', `<span class="file-del" role="button" aria-label="Move ${esc(f.querySelector('b').textContent)} to Trash" title="Move to Trash">${DEL_ICON}</span>`);
  };
  const trashFile = (f) => moveToTrash({ repo: f.dataset.repo, name: f.querySelector('b').textContent, sub: f.querySelector('small')?.textContent || '' });
  grid.addEventListener('click', (e) => {
    const del = e.target.closest('.file-del');
    if (!del) return;
    e.preventDefault();
    e.stopPropagation();
    trashFile(del.closest('.file'));
  });
  grid.addEventListener('keydown', (e) => {
    const f = e.target.closest('.file');
    if (f?.dataset.repo && (e.key === 'Delete' || (e.key === 'Backspace' && (e.metaKey || e.ctrlKey)))) {
      e.preventDefault();
      trashFile(f);
    }
  });

  [...grid.querySelectorAll('.file')].forEach((f, i) => { f.dataset.order = i; addDel(f); });
  side.addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    filter = b.dataset.filter;
    side.querySelectorAll('[data-filter]').forEach((x) => x.classList.toggle('active', x === b));
    applyFilter();
  });
  applyFilter();

  src.textContent = 'Checking GitHub…';
  fetchRepos().then((repos) => {
    if (!alive) return;
    const byName = new Map(repos.map((r) => [r.name.toLowerCase(), r]));
    const meta = (r) => `<em class="file-meta">${r.lang ? `<span class="lang-dot" style="--lc:${LANG_COLORS[r.lang] || '#9ca3af'}"></span>${esc(r.lang)} · ` : ''}${r.stars ? `★ ${r.stars} · ` : ''}${esc(timeAgo(r.pushed))}</em>`;
    let order = grid.children.length;

    grid.querySelectorAll('.file[data-repo]').forEach((f) => {
      const r = byName.get(f.dataset.repo.toLowerCase());
      byName.delete(f.dataset.repo.toLowerCase());
      if (!r) return;
      f.dataset.pushed = r.pushed;
      f.insertAdjacentHTML('beforeend', meta(r));
    });
    // repos not in the curated list yet: show them too, newest first
    [...byName.values()]
      .filter((r) => !r.fork && !GH_SKIP.has(r.name.toLowerCase()))
      .forEach((r) => {
        const a = document.createElement('a');
        a.className = 'file';
        a.href = r.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.dataset.order = order++;
        a.dataset.repo = r.name;
        a.dataset.pushed = r.pushed;
        a.dataset.cat = MOBILE_LANGS.has(r.lang) ? 'mobile' : 'web';
        const nice = r.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        const fresh = Date.now() - new Date(r.pushed) < 30 * 864e5;
        a.innerHTML = `${fresh ? '<span class="file-new">NEW</span>' : ''}<span class="file-ico">${folderIcon()}</span><b>${esc(nice)}</b><small>${esc(r.desc || r.lang || 'Repository')}</small>${meta(r)}`;
        addDel(a);
        grid.appendChild(a);
      });
    src.textContent = 'Live from GitHub';
    src.classList.add('live');
    applyFilter();
  }).catch(() => {
    if (alive) src.textContent = 'Offline · showing saved list';
  });

  return { destroy: () => { alive = false; }, sync: applyFilter };
};

// ── Sliding Puzzle (15-puzzle) ───────────
// Tiles are cut from the live wallpaper, in whatever time of day is set.
function wallpaperImage() {
  if (isPhotoWall() && wp.img?.complete && wp.img.naturalWidth) {
    const c = document.createElement('canvas');
    c.width = c.height = 900;
    const { naturalWidth: w, naturalHeight: h } = wp.img;
    const s = Math.min(w, h);
    c.getContext('2d').drawImage(wp.img, (w - s) / 2, (h - s) / 2, s, s, 0, 0, 900, 900);
    return { url: `url("${c.toDataURL('image/jpeg', 0.85)}")` };
  }
  const svg = $('.wallpaper svg').cloneNode(true);
  const live = $('.wallpaper svg');
  // bake the current (CSS-driven) colours into the copy
  const src = live.querySelectorAll('stop, .stars, .sun');
  svg.querySelectorAll('stop, .stars, .sun').forEach((el, i) => {
    const cs = getComputedStyle(src[i]);
    if (el.tagName === 'stop') el.setAttribute('stop-color', cs.stopColor);
    else {
      el.setAttribute('opacity', cs.opacity);
      if (cs.transform && cs.transform !== 'none' && el.classList.contains('sun')) el.setAttribute('transform', 'translate(0 -260) translate(1060 640) scale(0.35) translate(-1060 -640)');
    }
  });
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', '1000');
  svg.setAttribute('height', '1000');
  svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  const tint = { twilight: 'hue-rotate(-38deg) saturate(1.1)', rose: 'hue-rotate(22deg) saturate(1.25)' }[document.documentElement.dataset.wall];
  return { url: `url("data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}")`, tint };
}

APP_INIT.puzzle = (win) => {
  const N = 4;
  const BLANK = N * N - 1;
  const board = $('.pz-board', win);
  const movesEl = $('.pz-moves', win);
  const bestEl = $('.pz-best', win);
  const done = $('.mm-done', win);
  const numsBtn = $('.pz-nums', win);
  const BEST_KEY = 'jb-puzzle-best';
  let best = +(store.get(BEST_KEY) || 0);
  let cells; // cells[position] = tile id
  let moves = 0;
  let solved = false;

  const img = wallpaperImage();
  board.style.setProperty('--img', img.url);
  if (img.tint) board.style.setProperty('--tint', img.tint);

  // one element per tile; position is driven by CSS vars so moves animate
  const tiles = Array.from({ length: N * N }, (_, id) => {
    const b = document.createElement('button');
    b.className = `pz-tile${id === BLANK ? ' blank' : ''}`;
    b.dataset.id = id;
    b.style.setProperty('--bx', `${(id % N) / (N - 1) * 100}%`);
    b.style.setProperty('--by', `${Math.floor(id / N) / (N - 1) * 100}%`);
    b.innerHTML = `<span>${id + 1}</span>`;
    if (id === BLANK) b.tabIndex = -1;
    board.appendChild(b);
    return b;
  });

  const blankPos = () => cells.indexOf(BLANK);
  const place = () => {
    cells.forEach((id, pos) => {
      tiles[id].style.setProperty('--x', pos % N);
      tiles[id].style.setProperty('--y', Math.floor(pos / N));
      tiles[id].setAttribute('aria-label', `Tile ${id + 1}`);
    });
  };
  const neighbours = (pos) => {
    const r = Math.floor(pos / N);
    const c = pos % N;
    return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
      .filter(([y, x]) => y >= 0 && x >= 0 && y < N && x < N).map(([y, x]) => y * N + x);
  };

  function shuffle() {
    cells = Array.from({ length: N * N }, (_, i) => i);
    // random legal moves from the solved state: always solvable
    let prev = -1;
    for (let i = 0; i < 160; i++) {
      const b = blankPos();
      const opts = neighbours(b).filter((p) => p !== prev);
      const pick = opts[Math.floor(Math.random() * opts.length)];
      [cells[b], cells[pick]] = [cells[pick], cells[b]];
      prev = b;
    }
    if (cells.every((id, pos) => id === pos)) return shuffle();
    moves = 0;
    solved = false;
    movesEl.textContent = '0';
    bestEl.textContent = best || '—';
    done.hidden = true;
    board.classList.remove('solved');
    place();
  }

  // slide the tile at pos (and any tiles between it and the gap)
  function slide(pos) {
    if (solved) return;
    const b = blankPos();
    const [br, bc, pr, pc] = [Math.floor(b / N), b % N, Math.floor(pos / N), pos % N];
    if (pos === b || (br !== pr && bc !== pc)) return;
    const step = br === pr ? (pc > bc ? 1 : -1) : (pr > br ? N : -N);
    for (let p = b; p !== pos; p += step) {
      [cells[p], cells[p + step]] = [cells[p + step], cells[p]];
    }
    moves++;
    movesEl.textContent = moves;
    place();
    if (cells.every((id, i) => id === i)) finish();
  }

  function finish() {
    solved = true;
    const record = !best || moves < best;
    if (record) { best = moves; store.set(BEST_KEY, best); }
    bestEl.textContent = best;
    board.classList.add('solved');
    $('.mm-done-title', win).textContent = record ? 'New record!' : 'Solved!';
    $('.mm-done-text', win).textContent = `${moves} moves${record ? '' : ` · best ${best}`}`;
    setTimeout(() => { done.hidden = false; $('.pz-again', win).focus({ preventScroll: true }); }, 900);
  }

  board.addEventListener('click', (e) => {
    const t = e.target.closest('.pz-tile');
    if (t && !t.classList.contains('blank')) slide(cells.indexOf(+t.dataset.id));
  });
  const onKey = (e) => {
    if (!win.classList.contains('focused') || win.classList.contains('minimized') || anyOverlayOpen()) return;
    if (e.target.closest('input, textarea')) return;
    const b = blankPos();
    const r = Math.floor(b / N);
    const c = b % N;
    // arrow = direction the tile moves (into the gap)
    const from = { ArrowLeft: c < N - 1 && b + 1, ArrowRight: c > 0 && b - 1, ArrowUp: r < N - 1 && b + N, ArrowDown: r > 0 && b - N }[e.key];
    if (from === undefined) return;
    e.preventDefault();
    if (from !== false) slide(from);
  };
  document.addEventListener('keydown', onKey);
  numsBtn.addEventListener('click', () => {
    const on = board.classList.toggle('no-nums');
    numsBtn.setAttribute('aria-pressed', !on);
  });
  $('.pz-shuffle', win).addEventListener('click', shuffle);
  $('.pz-again', win).addEventListener('click', shuffle);
  shuffle();

  return {
    resetBest: () => { best = 0; store.set(BEST_KEY, 0); bestEl.textContent = '—'; },
    destroy: () => document.removeEventListener('keydown', onKey),
  };
};

// ── Trash ────────────────────────────────
// Some old files and pictures to clear out, plus anything moved here from
// Projects. Nothing is really deleted: it all lives in memory, so a reload
// brings every file and project back.
const TRASH_SAMPLES = [
  { id: 's1', kind: 'pic', name: 'Screenshot 2025-03-14 at 9.41 PM.png', pic: 8 },
  { id: 's2', kind: 'pic', name: 'IMG_2041.jpg', pic: 17 },
  { id: 's3', kind: 'zip', name: 'portfolio-v1.zip' },
  { id: 's4', kind: 'txt', name: 'todo-old.txt' },
  { id: 's5', kind: 'pic', name: 'wallpaper-draft.webp', pic: 26 },
  { id: 's6', kind: 'txt', name: 'flutter_build.log' },
  { id: 's7', kind: 'zip', name: 'expense-tracker-apk.zip' },
];
const trash = { gone: new Set(), projects: [] }; // projects: { repo, name, sub }
const trashList = () => [
  ...TRASH_SAMPLES.filter((f) => !trash.gone.has(f.id)),
  ...trash.projects.map((p) => ({ id: `p:${p.repo}`, kind: 'project', name: p.name, sub: p.sub, repo: p.repo })),
];
const inTrash = (repo) => trash.projects.some((p) => p.repo.toLowerCase() === repo.toLowerCase());

const TRASH_ICONS = {
  txt: '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#f4f4f5" d="M16 6h22l12 12v38a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Z"/><path fill="#d4d4d8" d="M38 6v10a2 2 0 0 0 2 2h10Z"/><path stroke="#a1a1aa" stroke-width="2.4" stroke-linecap="round" d="M21 28h22M21 35h22M21 42h22M21 49h13"/></svg>',
  zip: '<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#cbd5e1" d="M16 6h22l12 12v38a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3Z"/><path fill="#94a3b8" d="M38 6v10a2 2 0 0 0 2 2h10Z"/><path stroke="#475569" stroke-width="3" stroke-dasharray="3 3" d="M29 9v26"/><rect x="25" y="35" width="8" height="10" rx="2" fill="#475569"/></svg>',
};
function trashIcon(f) {
  if (f.kind === 'pic') return `<img class="t-pic" src="${wpUrl(f.pic, '-thumb')}" alt="" loading="lazy">`;
  if (f.kind === 'project') return folderIcon();
  return TRASH_ICONS[f.kind];
}

// tell the dock icon, the Trash window and Projects that something moved
function syncTrash() {
  const full = trashList().length > 0;
  const ico = dock.querySelector('[data-dock="trash"] .app-ico');
  if (ico) ico.innerHTML = appIcon(full ? 'trashfull' : 'trash');
  open.get('trash')?.api?.sync?.();
  open.get('projects')?.api?.sync?.();
}
function moveToTrash(p) {
  if (inTrash(p.repo)) return;
  trash.projects.push(p);
  syncTrash();
  toast(`Moved “${p.name}” to the Trash`);
}

APP_INIT.trash = (win) => {
  const grid = $('.trash-grid', win);
  const none = $('.trash-none', win);
  const count = $('.trash-count', win);
  const backBtn = $('.trash-back', win);
  const delBtn = $('.trash-del', win);
  const emptyBtn = $('.trash-empty', win);
  let sel = null;

  const render = () => {
    const list = trashList();
    if (sel && !list.some((f) => f.id === sel)) sel = null;
    grid.innerHTML = list.map((f) => `<button class="file t-file" role="option" data-id="${f.id}" aria-selected="${f.id === sel}" title="${esc(f.name)}"><span class="file-ico">${trashIcon(f)}</span><b>${esc(f.name)}</b>${f.sub ? `<small>${esc(f.sub)}</small>` : ''}</button>`).join('');
    none.hidden = list.length > 0;
    grid.hidden = !list.length;
    count.textContent = list.length ? `${list.length} item${list.length === 1 ? '' : 's'}` : '';
    emptyBtn.disabled = !list.length;
    delBtn.hidden = !sel;
    backBtn.hidden = !sel || !sel.startsWith('p:');
  };
  // remove with a little shrink, then forget it
  const remove = (ids) => {
    ids.forEach((id) => grid.querySelector(`[data-id="${CSS.escape(id)}"]`)?.classList.add('poof'));
    setTimeout(() => {
      ids.forEach((id) => {
        if (id.startsWith('p:')) trash.projects = trash.projects.filter((p) => `p:${p.repo}` !== id);
        else trash.gone.add(id);
      });
      sel = null;
      syncTrash();
    }, reducedMotion() ? 0 : 220);
  };

  grid.addEventListener('click', (e) => {
    const f = e.target.closest('.t-file');
    sel = f ? f.dataset.id : null;
    render();
    if (sel) grid.querySelector(`[data-id="${CSS.escape(sel)}"]`)?.focus();
  });
  delBtn.addEventListener('click', () => { if (sel) { remove([sel]); toast('Deleted (it comes back when you reload)'); } });
  backBtn.addEventListener('click', () => {
    if (!sel?.startsWith('p:')) return;
    const p = trash.projects.find((x) => `p:${x.repo}` === sel);
    trash.projects = trash.projects.filter((x) => x !== p);
    sel = null;
    syncTrash();
    toast(`Put “${p.name}” back in Projects`);
  });
  emptyBtn.addEventListener('click', () => {
    const ids = trashList().map((f) => f.id);
    if (!ids.length) return;
    remove(ids);
    toast('Trash emptied');
  });
  $('.trash-restore', win).addEventListener('click', () => { trash.gone.clear(); syncTrash(); });
  win.addEventListener('keydown', (e) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); remove([sel]); }
  });
  render();
  return { sync: render };
};
syncTrash();
