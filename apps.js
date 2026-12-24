/* ─────────────────────────────────────────
   Photos, Weather, Clock, Calendar, Calculator, Paint and 2048.
   Each one is an APP_INIT function (see script.js) for a <template> in index.html.
   ───────────────────────────────────────── */
const readJSON = (key, fallback) => { try { return JSON.parse(store.get(key)) ?? fallback; } catch { return fallback; } };

// ── Photos ───────────────────────────────
// The wallpapers as a gallery. Numbers are the wp-NN files; titles come from WP_TITLES.
const ALBUMS = {
  Library: null,
  Favourites: null,
  Krishna: [9, 10, 24, 25],
  Samurai: [8, 13, 16, 18],
  Landscapes: [2, 3, 12, 14, 15, 17, 26],
};
APP_INIT.photos = (win) => {
  const root = $('.ph-app', win);
  const grid = $('.ph-grid', win);
  const viewer = $('.pic', win);
  const img = $('.pic-stage img', win);
  const favs = new Set(readJSON('jb-photo-favs', []));
  let album = 'Library';
  let cur = 0; // the open picture, 0 = none
  let show = 0; // slideshow timer
  $('.pic-prev', win).innerHTML = glyph('left');
  $('.pic-next', win).innerHTML = glyph('left');
  $('.pic-fav', win).innerHTML = glyph('heart');

  const all = Array.from({ length: WP_COUNT }, (_, i) => i + 1);
  const inAlbum = (name) => (name === 'Favourites' ? all.filter((n) => favs.has(n)) : ALBUMS[name] || all);
  const render = () => {
    $('.ph-albums', win).innerHTML = Object.keys(ALBUMS).map((a) => `<button data-album="${a}" aria-pressed="${a === album}"><span>${a}</span><small>${inAlbum(a).length}</small></button>`).join('');
    const list = inAlbum(album);
    $('.ph-head h2', win).textContent = album;
    $('.ph-head p', win).textContent = `${list.length} ${list.length === 1 ? 'photo' : 'photos'}`;
    $('.ph-show', win).disabled = !list.length;
    $('.ph-empty', win).hidden = list.length > 0;
    grid.innerHTML = list.map((n) => `<button data-photo="${n}" aria-label="${esc(WP_TITLES[n - 1])}"><img src="${wpUrl(n, '-thumb')}" alt="" loading="lazy"><span>${esc(WP_TITLES[n - 1])}</span>${favs.has(n) ? `<i>${glyph('heart')}</i>` : ''}</button>`).join('');
  };
  const view = (n) => {
    cur = n;
    const list = inAlbum(album);
    viewer.hidden = false;
    img.style.backgroundImage = `url("${wpUrl(n, '-thumb')}")`; // the small one shows while the big one loads
    img.src = wpUrl(n, '-md');
    img.alt = WP_TITLES[n - 1];
    img.classList.remove('in');
    void img.offsetWidth;
    img.classList.add('in');
    $('.pic-name b', win).textContent = WP_TITLES[n - 1];
    $('.pic-name small', win).textContent = `${Math.max(1, list.indexOf(n) + 1)} of ${Math.max(1, list.length)}`;
    $('.pic-fav', win).setAttribute('aria-pressed', favs.has(n));
    const after = list[(list.indexOf(n) + 1) % list.length];
    if (after) new Image().src = wpUrl(after, '-md');
  };
  const step = (d) => {
    const list = inAlbum(album);
    if (list.length) view(list[(list.indexOf(cur) + d + list.length) % list.length]);
  };
  const stop = () => { clearInterval(show); show = 0; $('.pic-play', win).innerHTML = glyph('play'); $('.pic-play', win).setAttribute('aria-label', 'Play slideshow'); };
  const start = () => {
    const list = inAlbum(album);
    if (!list.length) return;
    if (!cur) view(list[0]);
    clearInterval(show);
    show = setInterval(() => { if (!document.hidden) step(1); }, 3500);
    $('.pic-play', win).innerHTML = glyph('pause');
    $('.pic-play', win).setAttribute('aria-label', 'Pause slideshow');
  };
  const close = () => {
    const was = cur;
    stop();
    cur = 0;
    viewer.hidden = true;
    render();
    grid.querySelector(`[data-photo="${was}"]`)?.focus({ preventScroll: true });
  };

  $('.ph-albums', win).addEventListener('click', (e) => {
    const b = e.target.closest('[data-album]');
    if (!b) return;
    album = b.dataset.album;
    if (cur) { stop(); cur = 0; viewer.hidden = true; }
    render();
    $('.ph-main', win).scrollTop = 0;
  });
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('[data-photo]');
    if (!b) return;
    view(+b.dataset.photo);
    $('.pic-next', win).focus({ preventScroll: true });
  });
  $('.ph-show', win).addEventListener('click', start);
  $('.pic-play', win).addEventListener('click', () => (show ? stop() : start()));
  $('.pic-back', win).addEventListener('click', close);
  $('.pic-prev', win).addEventListener('click', () => { stop(); step(-1); });
  $('.pic-next', win).addEventListener('click', () => { stop(); step(1); });
  $('.pic-fav', win).addEventListener('click', () => {
    if (!favs.delete(cur)) favs.add(cur);
    store.set('jb-photo-favs', JSON.stringify([...favs]));
    $('.pic-fav', win).setAttribute('aria-pressed', favs.has(cur));
    toast(favs.has(cur) ? 'Added to Favourites' : 'Removed from Favourites');
  });
  $('.pic-wall', win).addEventListener('click', () => {
    // like Settings: choosing a picture yourself stops the shuffle
    saveSettings({ ...loadSettings(), wp: 'photos', shuffle: 'off' });
    showWallpaper(cur);
    toast(`“${WP_TITLES[cur - 1]}” is now your wallpaper`);
  });
  win.addEventListener('keydown', (e) => {
    if (!cur || e.metaKey || e.ctrlKey) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stop(); step(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); step(-1); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
  });
  // swipe between pictures
  let from = null;
  const stage = $('.pic-stage', win);
  stage.addEventListener('pointerdown', (e) => { from = e.clientX; });
  stage.addEventListener('pointerup', (e) => {
    if (from !== null && Math.abs(e.clientX - from) > 45) { stop(); step(e.clientX < from ? 1 : -1); }
    from = null;
  });
  img.addEventListener('dragstart', (e) => e.preventDefault());
  root.dataset.ready = '';
  stop();
  render();
  return { destroy: stop, pause: stop, current: () => cur, slideshow: start };
};
