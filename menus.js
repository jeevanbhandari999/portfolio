/* ─────────────────────────────────────────
   Menu bar: the menus belong to the app in front, like macOS.

   Every app gets: its name (About, Settings, Hide, Quit), Window and Help.
   What sits in between is defined per app in app-menus.js.

   A menu is { title, items: (win) => [...] }. Items are built each time the
   menu opens, so ticks and greyed-out states are always current:
     { label, run, hint?, checked?, disabled? }   null = divider
   ───────────────────────────────────────── */
const APP_MENUS = {}; // app id -> menus between the app's name and Window

// About and Help text for each app
const APP_INFO = {
  desktop: {
    about: 'A desktop-style portfolio, built by hand with HTML, CSS and JavaScript.',
    tips: ['Open apps from the dock or from Applications (F4).', 'Press ⌘K to search apps, settings and actions.', 'Right-click the desktop to change the wallpaper.', 'The menus up here change with the app in front.'],
  },
  readme: { about: 'The starting point: who I am and where to look first.', tips: ['Click a row to open that app.', 'The Go menu opens the same places.'] },
  about: { about: "Who I am and what I'm into right now.", tips: ['Edit → Copy Bio copies the introduction.', 'File → Download Résumé saves the PDF.'] },
  experience: { about: "Where I've shipped production apps, newest first.", tips: ['The Roles menu jumps to a job.', 'View → Show Details hides or shows the bullet points.'] },
  projects: { about: "Things I've built, straight from GitHub.", tips: ['Click a folder to open it on GitHub.', 'Hover a folder and click the bin to move it to the Trash.', 'Use the sidebar or the View menu to filter.'] },
  skills: { about: 'The tools and languages I reach for.', tips: ['The View menu shows one group at a time.', 'Edit → Copy Skills List copies them all as text.'] },
  contact: { about: "Every way to reach me. Let's build something together.", tips: ['The Message menu writes an email or copies the address.', 'LinkedIn and GitHub open in a new tab.'] },
  resume: { about: 'My résumé as a PDF.', tips: ['File → Download saves a copy.', 'File → Open in New Tab gives you the full-size viewer, where you can print it.'] },
  terminal: { about: 'A small shell that knows about me.', tips: ['Type help to list every command.', '↑ and ↓ browse earlier commands, and Tab completes.', 'The Shell menu runs commands for you.'] },
  notes: { about: "What I'm doing now, what I use and what I'm reading.", tips: ['Pick a note in the sidebar or the Note menu.', '↑ and ↓ move between notes.'] },
  settings: { about: 'Make this desktop yours. Choices are saved in your browser.', tips: ['Search finds a setting by name.', 'The View menu jumps to any pane.', 'General → Reset to defaults undoes everything.'] },
  games: { about: 'Four small games for a quick break.', tips: ['Click a game to open it, or use the Game menu.', 'Best scores are saved in your browser.'] },
  snake: { about: 'Eat, grow and do not bite yourself.', tips: ['Steer with the arrow keys or WASD.', 'Space pauses and resumes.', 'It speeds up as you score.'] },
  memory: { about: 'Match the tools I work with, two cards at a time.', tips: ['Click two cards to flip them.', 'The clock starts on your first card.', 'Your best time is saved in your browser.'] },
  puzzle: { about: 'A sliding puzzle cut from the current wallpaper.', tips: ['Click a tile next to the gap, or use the arrow keys.', 'Game → Show Numbers makes it easier.'] },
  tiles: { about: 'Slide the tiles, join the pairs and try to reach 2048.', tips: ['Use the arrow keys, WASD or a swipe.', 'Undo takes back your last move.', 'Your game is saved, so you can close it and come back.'] },
  music: { about: 'My Spotify playlist, in Spotify’s own player. It starts on a random song every time.', tips: ['Space plays and pauses, → picks another random song and ← goes back.', 'You hear previews unless you’re signed in to your own Spotify account.', 'Minimise the window and the music keeps going.'] },
  photos: { about: 'The wallpaper collection as a gallery.', tips: ['Click a picture to open it, then use ← and →.', 'The heart adds a picture to Favourites.', 'Set as Wallpaper puts it on the desktop.'] },
  weather: { about: 'Live weather for places in Nepal, from Open-Meteo.', tips: ['Pick a place at the top.', 'The °C / °F button changes the unit.'] },
  clock: { about: 'World clock, stopwatch and timer.', tips: ['A timer keeps running after you close the window.', 'Space starts and stops the stopwatch.'] },
  calendar: { about: 'A month at a glance, with your own notes on any day.', tips: ['Click a day, type something and press Return.', 'Events are saved only in your browser.'] },
  calculator: { about: 'Quick sums.', tips: ['Type on your keyboard: numbers, + − * / and Return.', 'Backspace removes the last digit.'] },
  paint: { about: 'A small canvas for doodles.', tips: ['Pick a colour and a size, then draw.', '⌘Z or Ctrl Z undoes.', 'Your drawing is kept until you clear it.'] },
  trash: { about: 'Old files, and any projects you moved here.', tips: ['Click a file, then use the File menu or press Delete.', 'Put Back returns a project to Projects.', 'Nothing is really deleted: a reload brings it all back.'] },
  phone: { about: 'The phone version of this site, running in a small frame.', tips: ['Switch between iOS and Android at the top or in the View menu.', 'It is live: tap an app to open it.'] },
  site: { about: 'What this site is made of.', tips: ['File → View Source opens the code on GitHub.'] },
};
const isMacKeyboard = /mac|iphone|ipad/i.test(navigator.userAgentData?.platform || navigator.platform || '');
const SEARCH_KEY = isMacKeyboard ? '⌘K' : 'Ctrl K';

// ── Small About / Help box ───────────────
const infoBox = document.createElement('div');
infoBox.className = 'info-box';
infoBox.hidden = true;
document.body.appendChild(infoBox);
let infoReturn = null;
function openInfo(id, help) {
  const info = APP_INFO[id];
  const name = APPS[id]?.title || 'Jeevan OS';
  const tips = info.tips.map((t) => `<li>${esc(t.replace('⌘K', SEARCH_KEY))}</li>`).join('');
  infoReturn = topWindow();
  infoBox.innerHTML = `
    <div class="info-card" role="dialog" aria-modal="true" aria-labelledby="infoTitle">
      <i class="app-ico" aria-hidden="true">${appIcon(APPS[id] ? id : 'site')}</i>
      <h2 id="infoTitle">${esc(help ? `${name} Help` : name)}</h2>
      ${help ? `<ul>${tips}</ul>` : `<p>${esc(info.about)}</p>`}
      <button class="g-btn primary">OK</button>
    </div>`;
  infoBox.hidden = false;
  infoBox.querySelector('button').focus({ preventScroll: true });
}
function closeInfo() {
  infoBox.hidden = true;
  if (infoReturn?.isConnected) infoReturn.focus({ preventScroll: true });
  infoReturn = null;
}
infoBox.addEventListener('click', (e) => { if (e.target === infoBox || e.target.closest('button')) closeInfo(); });
// while it's open, keys belong to it (Esc must not also close the app behind)
window.addEventListener('keydown', (e) => {
  if (infoBox.hidden) return;
  e.stopPropagation();
  if (e.key === 'Escape') { e.preventDefault(); closeInfo(); }
  else if (e.key !== 'Enter' && e.key !== ' ' && !e.metaKey && !e.ctrlKey) e.preventDefault();
}, true);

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
