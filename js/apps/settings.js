/* ─────────────────────────────────────────
   Settings
   The Settings window. Saving and applying is in js/core/settings-store.js.
   ───────────────────────────────────────── */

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
