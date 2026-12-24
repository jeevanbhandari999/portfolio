/* ─────────────────────────────────────────
   Dock
   Builds the phone home-screen icons, the dock and the Windows-style taskbar.
   ───────────────────────────────────────── */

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

/* ─────────────────────────────────────────
   Terminal: the commands
   To add a command, add it to TERM_CMDS.
   ───────────────────────────────────────── */

// Output is read straight from the app templates, so the terminal never
// drifts from what the windows say.
const BOOTED_AT = Date.now();
const termHistory = [];
const PROMPT = '<span class="tp-user">jeevan@jb-os</span> <span class="tp-dir">~</span> %';

const COMMANDS = {
  help: 'show this list',
  whoami: 'who is behind this machine',
  about: "Who I am and what I'm into right now.",
  experience: "Where I've shipped production apps.",
  skills: 'The stack I reach for.',
  projects: "Things I've built, straight from GitHub.",
  contact: "Let's build something together.",
  open: 'open an app, e.g. open projects',
  play: 'play a game: snake, memory, puzzle or 2048',
  music: 'play or pause a song',
  smile: 'something to brighten your day',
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

/* ─────────────────────────────────────────
   Terminal: the window
   Typing, history, Tab to complete and printing the answers.
   ───────────────────────────────────────── */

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
      const game = { snake: 'snake', memory: 'memory', match: 'memory', puzzle: 'puzzle', slide: 'puzzle', 2048: 'tiles', tiles: 'tiles' }[(args[0] || '').toLowerCase()];
      if (!game) {
        print(`usage: play &lt;game&gt;<div class="t-dim">games: snake, memory, puzzle, 2048</div>`);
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
        pool = m[2].toLowerCase() === 'play' ? ['snake', 'memory', 'puzzle', '2048'] : visibleApps();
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
