/* ─────────────────────────────────────────
   Applications
   ───────────────────────────────────────── */

// A floating panel of every app (like macOS), opened from the first dock icon or F4.
const LP_APPS = Object.keys(APPS)
  .filter((id) => id !== 'site')
  .sort((x, y) => APPS[x].label.localeCompare(APPS[y].label));
const LP_CATS = {
  Profile: ['readme', 'about', 'skills', 'contact'],
  Work: ['experience', 'projects', 'resume', 'notes'],
  Media: ['music', 'photos', 'paint'],
  Games: ['games', 'snake', 'memory', 'puzzle', 'tiles'],
  Utilities: ['weather', 'clock', 'calendar', 'calculator', 'terminal', 'settings', 'phone', 'trash'],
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
