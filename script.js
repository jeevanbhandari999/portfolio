/* ─────────────────────────────────────────
   Jeevan OS — desktop portfolio
   ───────────────────────────────────────── */

// ── App icons (drawn in SVG, no external assets) ──
let gradId = 0;
const GLYPHS = {
  readme: '<path fill="#fff" d="M21 13h16l10 10v28a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3V16a3 3 0 0 1 3-3Z"/><path fill="none" stroke="#0369a1" stroke-width="2.6" stroke-linecap="round" d="M24 30h16M24 37h16M24 44h10"/><path fill="#bae6fd" d="M37 13v8a2 2 0 0 0 2 2h8Z"/>',
  about: '<circle cx="32" cy="25" r="9" fill="#fff"/><path fill="#fff" d="M15 50c0-9.4 7.6-15 17-15s17 5.6 17 15v1H15Z"/>',
  experience: '<path fill="none" stroke="#fff" stroke-width="3.2" d="M25 23v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4"/><rect x="13" y="23" width="38" height="26" rx="5" fill="#fff"/><path fill="#b45309" opacity=".35" d="M13 33h38v3H13z"/><rect x="29" y="31" width="6" height="7" rx="1.5" fill="#b45309"/>',
  projects: '<path fill="#e0f2fe" d="M13 21a3 3 0 0 1 3-3h10l4 4h18a3 3 0 0 1 3 3v3H13Z"/><path fill="#fff" d="M13 26h38v19a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3Z"/>',
  skills: '<path fill="#fff" d="m32 13 19 9.5L32 32 13 22.5Z"/><path fill="none" stroke="#fff" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" d="m14 32 18 9 18-9M14 41l18 9 18-9"/>',
  contact: '<rect x="12" y="19" width="40" height="27" rx="5" fill="#fff"/><path fill="none" stroke="#059669" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" d="m15 23 17 12 17-12"/>',
  resume: '<path fill="#fff" d="M21 11h16l10 10v31a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3V14a3 3 0 0 1 3-3Z"/><path fill="#fecdd3" d="M37 11v8a2 2 0 0 0 2 2h8Z"/><rect x="21" y="35" width="22" height="11" rx="2.5" fill="#e11d48"/><text x="32" y="43.6" fill="#fff" font-family="Arial, sans-serif" font-size="8" font-weight="700" text-anchor="middle">PDF</text>',
  linkedin: '<text x="32" y="43" fill="#fff" font-family="Arial, sans-serif" font-size="27" font-weight="700" text-anchor="middle">in</text>',
  github: '<path fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" d="m24 22-10 10 10 10M40 22l10 10-10 10M35 18l-6 28"/>',
};
const TINTS = {
  readme: ['#38bdf8', '#0369a1'],
  about: ['#fb923c', '#db2777'],
  experience: ['#fbbf24', '#b45309'],
  projects: ['#60a5fa', '#1d4ed8'],
  skills: ['#a78bfa', '#5b21b6'],
  contact: ['#34d399', '#047857'],
  resume: ['#fb7185', '#9f1239'],
  linkedin: ['#3b82f6', '#0a4fa0'],
  github: ['#52525b', '#18181b'],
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
};
const DOCK_APPS = ['readme', 'about', 'experience', 'projects', 'skills', 'contact', 'resume'];
const MOBILE_DOCK = ['about', 'projects', 'experience', 'contact'];

const $ = (s, r = document) => r.querySelector(s);
const desktop = $('#desktop');
const winLayer = $('#windows');
const iconsEl = $('#icons');
const dock = $('#dock');
const mbApp = $('#mbApp');
const isPhone = () => matchMedia('(max-width: 760px)').matches;

const open = new Map(); // id -> window element
let zTop = 10;
let cascade = 0;

// Desktop icons
Object.entries(APPS).forEach(([id, app]) => {
  const b = document.createElement('button');
  b.className = 'd-icon';
  b.dataset.app = id;
  b.innerHTML = `<i class="app-ico">${appIcon(id)}</i><span>${app.label}</span>`;
  iconsEl.appendChild(b);
});

// Dock
DOCK_APPS.forEach((id, i) => {
  if (i === DOCK_APPS.length - 1) dock.insertAdjacentHTML('beforeend', '<span class="dock-sep"></span>');
  const b = document.createElement('button');
  b.className = `dock-item${MOBILE_DOCK.includes(id) ? '' : ' mobile-hide'}`;
  b.dataset.dock = id;
  b.setAttribute('aria-label', APPS[id].title);
  b.innerHTML = `<i class="app-ico">${appIcon(id)}</i><span class="tip">${APPS[id].title}</span>`;
  dock.appendChild(b);
});

// ── Window manager ───────────────────────
function focusWin(win) {
  open.forEach((w) => w.classList.remove('focused'));
  if (!win) { mbApp.textContent = 'Desktop'; return; }
  win.style.zIndex = ++zTop;
  win.classList.add('focused');
  mbApp.textContent = APPS[win.dataset.app].title;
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
  dock.querySelectorAll('.dock-item').forEach((d) => d.classList.toggle('running', open.has(d.dataset.dock)));
}

function openApp(id) {
  if (!APPS[id]) return;
  const existing = open.get(id);
  if (existing) {
    existing.classList.remove('minimized');
    focusWin(existing);
    return;
  }

  const app = APPS[id];
  const tpl = document.getElementById(`tpl-${id}`);
  const win = document.createElement('section');
  win.className = 'win';
  win.dataset.app = id;
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', app.title);
  win.innerHTML = `
    <div class="win-bar">
      <div class="lights">
        <button class="light close" aria-label="Close">×</button>
        <button class="light min" aria-label="Minimise">−</button>
        <button class="light max" aria-label="Zoom">+</button>
      </div>
      <span class="win-title">${app.title}</span>
    </div>
    <div class="win-body"></div>`;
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

  const dockItem = dock.querySelector(`[data-dock="${id}"]`);
  if (dockItem && !isPhone()) {
    dockItem.classList.remove('bounce');
    void dockItem.offsetWidth;
    dockItem.classList.add('bounce');
  }
}

function closeApp(win) {
  win.classList.add('closing');
  open.delete(win.dataset.app);
  syncDock();
  setTimeout(() => win.remove(), 350);
  focusWin(topWindow());
}

function minimizeApp(win) {
  const target = dock.querySelector(`[data-dock="${win.dataset.app}"]`) || dock;
  const t = target.getBoundingClientRect();
  const r = win.getBoundingClientRect();
  win.style.setProperty('--tx', `${t.left + t.width / 2 - (r.left + r.width / 2)}px`);
  win.style.setProperty('--ty', `${t.top + t.height / 2 - (r.top + r.height / 2)}px`);
  win.classList.add('minimized');
  focusWin(topWindow());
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
  if (e.target.closest('.win-bar') && !e.target.closest('.light')) toggleMax(e.target.closest('.win'));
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
  if (!item) return;
  const win = open.get(item.dataset.dock);
  if (win && win.classList.contains('focused') && !win.classList.contains('minimized') && !isPhone()) {
    minimizeApp(win);
  } else {
    openApp(item.dataset.dock);
  }
});

// Dock magnification
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const items = () => dock.querySelectorAll('.dock-item');
  dock.addEventListener('mousemove', (e) => {
    if (isPhone()) return;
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

// Esc closes the focused window
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const win = topWindow();
  if (win) closeApp(win);
});

// ── Clock (Kathmandu time) ───────────────
const clock = $('#clock');
function tick() {
  const now = new Date();
  const tz = { timeZone: 'Asia/Kathmandu' };
  clock.textContent = isPhone()
    ? now.toLocaleTimeString('en-US', { ...tz, hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/, '')
    : now.toLocaleString('en-US', { ...tz, weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).replace(/,/g, '');
  clock.dateTime = now.toISOString();
}
tick();
setInterval(tick, 10000);

// ── Boot ─────────────────────────────────
(() => {
  const boot = $('#boot');
  const bar = $('#bootBar');
  const quick = sessionStorage.getItem('jb-booted') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = quick ? 250 : 1600;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min((now - start) / duration, 1);
    bar.style.width = `${(1 - Math.pow(1 - t, 2)) * 100}%`;
    if (t < 1) return requestAnimationFrame(step);
    sessionStorage.setItem('jb-booted', '1');
    boot.classList.add('done');
    document.body.classList.remove('booting');
    setTimeout(() => boot.remove(), 800);
    if (!isPhone()) openApp('readme');
  };
  requestAnimationFrame(step);
})();
