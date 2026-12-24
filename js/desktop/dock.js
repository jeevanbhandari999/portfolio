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
