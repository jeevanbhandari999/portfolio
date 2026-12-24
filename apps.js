/* ─────────────────────────────────────────
   Photos
   ───────────────────────────────────────── */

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

/* ─────────────────────────────────────────
   Weather
   ───────────────────────────────────────── */

// Live from Open-Meteo (free, no key). Kept for half an hour so switching places is instant.
const PLACES = {
  Kathmandu: [27.7172, 85.324],
  Pokhara: [28.2096, 83.9856],
  Lumbini: [27.4833, 83.2767],
  Chitwan: [27.5291, 84.3542],
  Namche: [27.8069, 86.714],
  Mustang: [28.7806, 83.7231],
  Biratnagar: [26.4525, 87.2718],
};
const WX_KEEP = 30 * 60e3;
const skyOf = (code) => (code <= 1 ? 'clear' : code === 2 ? 'partly' : code === 3 ? 'cloud' : code <= 48 ? 'fog' : code >= 95 ? 'storm' : (code >= 71 && code <= 77) || code === 85 || code === 86 ? 'snow' : 'rain');
const SKY_WORDS = { 0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Cloudy', 45: 'Fog', 48: 'Freezing fog', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle', 61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow', 80: 'Light showers', 81: 'Showers', 82: 'Heavy showers', 85: 'Snow showers', 86: 'Heavy snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm and hail', 99: 'Thunderstorm and hail' };
const skyWord = (code) => SKY_WORDS[code] || { rain: 'Rain', snow: 'Snow' }[skyOf(code)] || 'Cloudy';
function skyIcon(code, day = true) {
  const sky = skyOf(code);
  const orb = (x, y, r) => (day ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd23f"/>` : `<path d="M${x + r * 0.9} ${y + r * 0.45}A${r} ${r} 0 1 1 ${x - r * 0.2} ${y - r}a${r * 0.8} ${r * 0.8} 0 0 0 ${r * 1.1} ${r * 1.45}Z" fill="#f4ecc8"/>`);
  const cloud = (dy, c = '#fff') => `<path transform="translate(0 ${dy})" d="M10 25a5.5 5.5 0 0 1-.5-10.9 7.5 7.5 0 0 1 14.4-1A6 6 0 0 1 23 25Z" fill="${c}"/>`;
  const fall = (c) => [11, 16.5, 22].map((x, i) => `<path d="M${x} ${23 + (i % 2) * 2}l-1.5 4" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`).join('');
  const rays = day ? [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M16 3v3" stroke="#ffd23f" stroke-width="2.2" stroke-linecap="round" transform="rotate(${a} 16 16)"/>`).join('') : '';
  const art = {
    clear: () => rays + orb(16, 16, day ? 7 : 9),
    partly: () => orb(21, 11, 6.5) + cloud(1),
    cloud: () => cloud(-3, '#c3cedd') + cloud(2),
    fog: () => `${cloud(-4)}<path d="M7 25h18M10 29h12" stroke="#dfe6ee" stroke-width="2" stroke-linecap="round"/>`,
    rain: () => cloud(-5) + fall('#7cc4ff'),
    snow: () => cloud(-5) + [11, 16.5, 22].map((x, i) => `<circle cx="${x}" cy="${25 + (i % 2) * 3}" r="1.6" fill="#fff"/>`).join(''),
    storm: () => `${cloud(-5, '#d5dcea')}<path d="m17 19-5 7h4l-2 5 6-8h-4l2-4Z" fill="#ffd23f"/>`,
  }[sky]();
  return `<svg viewBox="0 0 32 32" aria-hidden="true">${art}</svg>`;
}
APP_INIT.weather = (win) => {
  const root = $('.wx', win);
  const pick = $('.wx-place', win);
  const body = $('.wx-body', win);
  const unit = $('.wx-unit', win);
  let f = store.get('jb-wx-unit') === 'F';
  let data = null;
  let gone = false;
  pick.innerHTML = Object.keys(PLACES).map((p) => `<option>${p}</option>`).join('');
  pick.value = PLACES[store.get('jb-wx-place')] ? store.get('jb-wx-place') : 'Kathmandu';
  const deg = (c) => `${Math.round(f ? c * 1.8 + 32 : c)}°`;
  const hour = (iso) => { const h = +iso.slice(11, 13); return `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`; };
  const time = (iso) => { const h = +iso.slice(11, 13); return `${h % 12 || 12}:${iso.slice(14, 16)} ${h < 12 ? 'AM' : 'PM'}`; };

  const render = () => {
    unit.textContent = f ? '°F' : '°C';
    if (!data) return;
    const { current: c, hourly: h, daily: d } = data;
    root.dataset.sky = skyOf(c.weather_code);
    root.dataset.night = c.is_day ? '' : 'yes';
    const from = Math.max(0, h.time.findIndex((t) => t.slice(0, 13) >= c.time.slice(0, 13)));
    const lo = Math.min(...d.temperature_2m_min);
    const span = Math.max(1, Math.max(...d.temperature_2m_max) - lo);
    const rain = h.precipitation_probability[from] ?? 0;
    body.innerHTML = `
      <div class="wx-now">${skyIcon(c.weather_code, !!c.is_day)}<b>${deg(c.temperature_2m)}</b><p>${esc(skyWord(c.weather_code))}</p><small>H ${deg(d.temperature_2m_max[0])} · L ${deg(d.temperature_2m_min[0])}</small></div>
      <div class="wx-card wx-hours" tabindex="0" aria-label="Next 24 hours">${h.time.slice(from, from + 24).map((t, i) => `<span><small>${i ? hour(t) : 'Now'}</small>${skyIcon(h.weather_code[from + i], !!h.is_day[from + i])}<b>${deg(h.temperature_2m[from + i])}</b></span>`).join('')}</div>
      <div class="wx-card wx-days">${d.time.map((t, i) => {
    const [a, b] = [d.temperature_2m_min[i], d.temperature_2m_max[i]];
    return `<div><b>${i ? new Date(`${t}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' }) : 'Today'}</b>${skyIcon(d.weather_code[i])}<small>${deg(a)}</small><i style="--l:${((a - lo) / span) * 100}%;--r:${100 - ((b - lo) / span) * 100}%"></i><small>${deg(b)}</small></div>`;
  }).join('')}</div>
      <div class="wx-facts">${[['Feels like', deg(c.apparent_temperature)], ['Humidity', `${c.relative_humidity_2m}%`], ['Wind', `${Math.round(c.wind_speed_10m)} km/h`], ['Chance of rain', `${rain}%`], ['Sunrise', time(d.sunrise[0])], ['Sunset', time(d.sunset[0])]].map(([k, v]) => `<div class="wx-card"><small>${k}</small><b>${v}</b></div>`).join('')}</div>`;
  };
  const load = async (fresh) => {
    const place = pick.value;
    const key = `jb-wx-${place}`;
    const kept = readJSON(key, null);
    data = kept?.data || null;
    if (data) render(); else body.innerHTML = '<p class="wx-msg">Looking at the sky…</p>';
    if (!fresh && kept && Date.now() - kept.at < WX_KEEP) return;
    const [lat, lon] = PLACES[place];
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=7`, { signal: AbortSignal.timeout(10e3) });
      if (!res.ok) throw new Error(res.status);
      const got = await res.json();
      store.set(key, JSON.stringify({ at: Date.now(), data: got }));
      if (gone || pick.value !== place) return;
      data = got;
      render();
    } catch {
      if (gone || pick.value !== place) return;
      if (data) toast("Couldn't refresh. Showing the last forecast.");
      else body.innerHTML = '<div class="wx-msg"><p>Couldn\'t reach the weather service.</p><button class="g-btn wx-retry">Try again</button></div>';
    }
  };
  pick.addEventListener('change', () => { store.set('jb-wx-place', pick.value); load(); });
  unit.addEventListener('click', () => { f = !f; store.set('jb-wx-unit', f ? 'F' : 'C'); render(); });
  body.addEventListener('click', (e) => { if (e.target.closest('.wx-retry')) load(true); });
  unit.textContent = f ? '°F' : '°C';
  load();
  const again = setInterval(load, WX_KEEP);
  return {
    destroy: () => { gone = true; clearInterval(again); },
    place: (p) => { pick.value = p; pick.dispatchEvent(new Event('change')); },
    refresh: () => load(true),
    isF: () => f,
  };
};

/* ─────────────────────────────────────────
   Clock
   World clock, stopwatch and timer.
   ───────────────────────────────────────── */

const CITIES = [['Kathmandu', 'Asia/Kathmandu'], ['Tokyo', 'Asia/Tokyo'], ['Dubai', 'Asia/Dubai'], ['London', 'Europe/London'], ['New York', 'America/New_York'], ['San Francisco', 'America/Los_Angeles'], ['Sydney', 'Australia/Sydney']];
// both live outside the window, so they keep going after it closes
const watch = { began: 0, kept: 0, laps: [], on: false };
const timer = { total: 300, left: 300, end: 0, on: false };
const watchTime = () => watch.kept + (watch.on ? Date.now() - watch.began : 0);
const timerLeft = () => (timer.on ? Math.max(0, (timer.end - Date.now()) / 1000) : timer.left);
setInterval(() => {
  if (!timer.on || timerLeft() > 0) return;
  timer.on = false;
  timer.left = timer.total;
  Music.chime();
  toast('⏰ Time is up!');
  open.get('clock')?.api?.sync?.();
}, 250);
// minutes ahead of UTC in a time zone, right now
function zoneOffset(tz, now) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(now).map((x) => [x.type, +x.value]));
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(now.getTime() / 60e3) * 60e3) / 60e3);
}
APP_INIT.clock = (win) => {
  let tab = 'world';
  const face = $('.ck-face', win);
  face.innerHTML = `${Array.from({ length: 12 }, (_, i) => `<s style="--a:${i * 30}deg"></s>`).join('')}<i class="h"></i><i class="m"></i><i class="s"></i>`;
  $('.ck-presets', win).innerHTML = [1, 3, 5, 10, 25, 60].map((m) => `<button class="g-btn" data-min="${m}">${m} min</button>`).join('');
  const fmtWatch = (ms) => { const t = Math.floor(ms / 10); const h = Math.floor(t / 360000); return `${h ? `${h}:` : ''}${String(Math.floor(t / 6000) % 60).padStart(2, '0')}:${String(Math.floor(t / 100) % 60).padStart(2, '0')}.${String(t % 100).padStart(2, '0')}`; };
  const fmtLeft = (s) => { const t = Math.ceil(s); return `${t >= 3600 ? `${Math.floor(t / 3600)}:` : ''}${String(Math.floor(t / 60) % 60).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
  const world = () => {
    const now = new Date();
    const home = zoneOffset('Asia/Kathmandu', now);
    const mine = -now.getTimezoneOffset();
    const secs = (now.getTime() / 1000 + home * 60) % 86400;
    face.style.setProperty('--h', `${(secs / 43200) * 360}deg`);
    face.style.setProperty('--m', `${((secs % 3600) / 3600) * 360}deg`);
    face.style.setProperty('--s', `${Math.floor(secs % 60) * 6}deg`);
    $('.ck-here', win).textContent = `${now.toLocaleDateString('en-US', { timeZone: 'Asia/Kathmandu', weekday: 'long', day: 'numeric', month: 'long' })} in Kathmandu`;
    $('.ck-cities', win).innerHTML = CITIES.map(([name, tz]) => {
      const gap = zoneOffset(tz, now) - mine;
      const h = Math.abs(gap) / 60;
      const word = gap ? `${Number.isInteger(h) ? h : h.toFixed(2).replace(/0$/, '')} ${h === 1 ? 'hour' : 'hours'} ${gap > 0 ? 'ahead of' : 'behind'} you` : 'Same time as you';
      const hour = +new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(now);
      return `<li><span><b>${name}</b><small>${word}</small></span><time>${now.toLocaleTimeString('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' })}</time><i aria-hidden="true">${skyIcon(0, hour >= 6 && hour < 18)}</i></li>`;
    }).join('');
  };
  const laps = () => { $('.ck-laps', win).innerHTML = watch.laps.map((t, i) => `<li><span>Lap ${i + 1}</span><b>${fmtWatch(t - (watch.laps[i - 1] || 0))}</b><small>${fmtWatch(t)}</small></li>`).reverse().join(''); };
  let minute = -1;
  const tickNow = () => {
    if (tab === 'world') {
      const now = new Date();
      if (minute !== now.getMinutes()) { minute = now.getMinutes(); world(); }
      face.style.setProperty('--s', `${now.getSeconds() * 6}deg`);
    } else if (tab === 'watch') $('.ck-sw', win).textContent = fmtWatch(watchTime());
    else {
      const left = timerLeft();
      $('.ck-left', win).textContent = fmtLeft(left);
      $('.ck-arc', win).style.strokeDashoffset = 100 - (left / timer.total) * 100;
    }
  };
  const sync = () => {
    win.querySelectorAll('.ck-tabs button').forEach((b) => b.setAttribute('aria-checked', b.dataset.tab === tab));
    win.querySelectorAll('.ck > section').forEach((s) => { s.hidden = s.dataset.view !== tab; });
    $('.ck-go', win).textContent = watch.on ? 'Stop' : 'Start';
    $('.ck-lap', win).textContent = watch.on || !watch.kept ? 'Lap' : 'Reset';
    $('.ck-lap', win).disabled = !watch.on && !watch.kept;
    $('.ck-start', win).textContent = timer.on ? 'Pause' : timer.left < timer.total ? 'Resume' : 'Start';
    win.querySelectorAll('[data-min]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.min * 60 === timer.total));
    minute = -1;
    laps();
    tickNow();
  };
  $('.ck-tabs', win).addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; sync(); } });
  const goWatch = () => {
    if (watch.on) { watch.kept = watchTime(); watch.on = false; } else { watch.began = Date.now(); watch.on = true; }
    sync();
  };
  $('.ck-go', win).addEventListener('click', goWatch);
  $('.ck-lap', win).addEventListener('click', () => {
    if (watch.on) watch.laps.push(watchTime()); else { watch.kept = 0; watch.laps = []; }
    sync();
  });
  $('.ck-presets', win).addEventListener('click', (e) => {
    const b = e.target.closest('[data-min]');
    if (!b) return;
    timer.on = false;
    timer.total = b.dataset.min * 60;
    timer.left = timer.total;
    sync();
  });
  $('.ck-start', win).addEventListener('click', () => {
    if (timer.on) { timer.left = timerLeft(); timer.on = false; } else { timer.end = Date.now() + timer.left * 1000; timer.on = true; }
    sync();
  });
  $('.ck-reset', win).addEventListener('click', () => { timer.on = false; timer.left = timer.total; sync(); });
  win.addEventListener('keydown', (e) => {
    if (e.key === ' ' && tab === 'watch' && !e.target.closest('button')) { e.preventDefault(); goWatch(); }
  });
  if (timer.on) tab = 'timer'; else if (watch.on) tab = 'watch';
  sync();
  const beat = setInterval(tickNow, 50);
  return { destroy: () => clearInterval(beat), sync };
};

/* ─────────────────────────────────────────
   Calendar
   ───────────────────────────────────────── */

const HOLIDAYS = { '01-01': "New Year's Day", '02-14': "Valentine's Day", '10-31': 'Halloween', '12-25': 'Christmas Day', '12-31': "New Year's Eve" };
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
APP_INIT.calendar = (win) => {
  const events = readJSON('jb-events', {});
  let picked = new Date();
  let month = new Date(picked.getFullYear(), picked.getMonth(), 1);
  const grid = $('.cal-grid', win);
  const input = $('form input', win);
  const render = () => {
    const today = dayKey(new Date());
    $('.cal-month h2', win).innerHTML = `${month.toLocaleDateString('en-US', { month: 'long' })} <span>${month.getFullYear()}</span>`;
    grid.innerHTML = Array.from({ length: 42 }, (_, i) => {
      const d = new Date(month.getFullYear(), month.getMonth(), 1 - month.getDay() + i);
      const k = dayKey(d);
      const n = (events[k]?.length || 0);
      const special = HOLIDAYS[k.slice(5)];
      return `<button data-day="${k}" class="${d.getMonth() === month.getMonth() ? '' : 'out'}${k === today ? ' today' : ''}" aria-pressed="${k === dayKey(picked)}" aria-label="${d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}${special ? `, ${special}` : ''}${n ? `, ${n} ${n === 1 ? 'event' : 'events'}` : ''}"><b>${d.getDate()}</b><i>${special ? '<s class="hol"></s>' : ''}${'<s></s>'.repeat(Math.min(3, n))}</i></button>`;
    }).join('');
    const k = dayKey(picked);
    $('.cal-day h3', win).textContent = picked.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
    const special = HOLIDAYS[k.slice(5)];
    const mine = events[k] || [];
    $('.cal-day ul', win).innerHTML = (special ? `<li class="hol"><span>${special}</span></li>` : '') + mine.map((t, i) => `<li><span>${esc(t)}</span><button data-del="${i}" aria-label="Delete ${esc(t)}">×</button></li>`).join('') || '<li class="none">Nothing planned. Enjoy your day.</li>';
  };
  const move = (n) => { month = new Date(month.getFullYear(), month.getMonth() + n, 1); render(); };
  const pick = (d) => { picked = d; month = new Date(d.getFullYear(), d.getMonth(), 1); render(); };
  const parse = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  $('.cal-prev', win).addEventListener('click', () => move(-1));
  $('.cal-next', win).addEventListener('click', () => move(1));
  $('.cal-today', win).addEventListener('click', () => pick(new Date()));
  grid.addEventListener('click', (e) => { const b = e.target.closest('[data-day]'); if (b) { pick(parse(b.dataset.day)); $(`[data-day="${b.dataset.day}"]`, grid).focus(); } });
  grid.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!by) return;
    e.preventDefault();
    pick(new Date(picked.getFullYear(), picked.getMonth(), picked.getDate() + by));
    $(`[data-day="${dayKey(picked)}"]`, grid).focus();
  });
  const keep = () => { store.set('jb-events', JSON.stringify(events)); render(); };
  $('.cal-day form', win).addEventListener('submit', (e) => {
    e.preventDefault();
    const t = input.value.trim();
    if (!t) return;
    (events[dayKey(picked)] ||= []).push(t);
    input.value = '';
    keep();
  });
  $('.cal-day ul', win).addEventListener('click', (e) => {
    const b = e.target.closest('[data-del]');
    if (!b) return;
    const k = dayKey(picked);
    events[k].splice(b.dataset.del, 1);
    if (!events[k].length) delete events[k];
    keep();
  });
  render();
};

/* ─────────────────────────────────────────
   Calculator
   ───────────────────────────────────────── */

APP_INIT.calculator = (win) => {
  const KEYS = ['AC', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='];
  const NAMES = { AC: 'Clear', '±': 'Plus or minus', '%': 'Percent', '÷': 'Divide', '×': 'Multiply', '−': 'Subtract', '+': 'Add', '.': 'Point', '=': 'Equals' };
  const out = $('.calc-out output', win);
  const past = $('.calc-out small', win);
  $('.calc-keys', win).innerHTML = KEYS.map((k) => `<button data-k="${k}" class="${'÷×−+='.includes(k) ? 'op' : 'AC±%'.includes(k) ? 'fn' : ''}"${NAMES[k] ? ` aria-label="${NAMES[k]}"` : ''}>${k}</button>`).join('');
  let sum = []; // numbers and signs so far: [2, '+', 3, '×']
  let now = '0'; // what's being typed
  let fresh = true; // the next digit starts a new number
  let last = null; // the last sign and number, so = can repeat
  const tidy = (n) => (Number.isFinite(n) ? String(+n.toPrecision(12)) : 'Error');
  const pretty = (s) => {
    if (s === 'Error' || s.includes('e')) return s;
    const [a, b] = s.split('.');
    return `${a.replace(/\B(?=(\d{3})+$)/g, ',')}${b === undefined ? '' : `.${b}`}`;
  };
  const DO = { '×': (a, b) => a * b, '÷': (a, b) => (b === 0 ? NaN : a / b), '+': (a, b) => a + b, '−': (a, b) => a - b };
  const work = (list) => { // × and ÷ before + and −
    let l = [...list];
    [['×', '÷'], ['+', '−']].forEach((group) => {
      for (let i = 1; i < l.length;) {
        if (group.includes(l[i])) l.splice(i - 1, 3, DO[l[i]](l[i - 1], l[i + 1])); else i += 2;
      }
    });
    return l[0];
  };
  const show = () => {
    out.textContent = pretty(now);
    out.style.setProperty('--fit', Math.min(1, 9 / out.textContent.length));
    win.querySelectorAll('.op').forEach((b) => b.classList.toggle('on', fresh && b.dataset.k === sum[sum.length - 1]));
  };
  const press1 = (k) => {
    if (now === 'Error' && k !== 'AC') press1('AC');
    if (/\d/.test(k)) {
      if (fresh) now = k; else if (now.replace(/\D/g, '').length < 12) now = now === '0' ? k : now === '-0' ? `-${k}` : now + k;
      fresh = false;
    } else if (k === '.') {
      if (fresh) now = '0.'; else if (!now.includes('.')) now += '.';
      fresh = false;
    } else if (k === 'back') {
      if (!fresh) now = now.length > 1 && now !== '-0' ? now.slice(0, -1) : '0';
      if (now === '-') now = '0';
    } else if (k === 'AC') { now = '0'; sum = []; fresh = true; last = null; past.textContent = ''; }
    else if (k === '±') now = now.startsWith('-') ? now.slice(1) : `-${now}`;
    else if (k === '%') { now = tidy(+now / 100); fresh = true; }
    else if (k === '=') {
      if (sum.length) last = [sum[sum.length - 1], +now];
      const list = sum.length ? [...sum, +now] : last ? [+now, ...last] : null;
      if (list) { past.textContent = `${list.map((x) => (typeof x === 'number' ? pretty(tidy(x)) : x)).join(' ')} =`; now = tidy(work(list)); }
      sum = [];
      fresh = true;
    } else { // a sign
      if (fresh && typeof sum[sum.length - 1] === 'string') sum.pop(); else sum.push(+now);
      last = null;
      sum.push(k);
      const soft = k === '×' || k === '÷' ? null : tidy(work(sum.slice(0, -1)));
      if (soft !== null) now = soft;
      past.textContent = sum.map((x) => (typeof x === 'number' ? pretty(tidy(x)) : x)).join(' ');
      fresh = true;
    }
    show();
  };
  $('.calc-keys', win).addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) press1(b.dataset.k); });
  win.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = { '*': '×', x: '×', '/': '÷', '-': '−', Enter: '=', ',': '.', Backspace: 'back', Delete: 'AC', c: 'AC' }[e.key] || e.key;
    if (!(KEYS.includes(k) || k === 'back')) return;
    if (e.key === 'Enter' && e.target.closest('.light')) return;
    e.preventDefault();
    press1(k);
    const b = $(`[data-k="${CSS.escape(k)}"]`, win);
    if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 110); }
  });
  show();
  return { value: () => now, press: press1 };
};

/* ─────────────────────────────────────────
   Paint
   ───────────────────────────────────────── */

APP_INIT.paint = (win) => {
  const COLORS = [['Ink', '#1b1d21'], ['Grey', '#8a919c'], ['White', '#ffffff'], ['Red', '#ef4444'], ['Orange', '#fb923c'], ['Yellow', '#facc15'], ['Green', '#22c55e'], ['Sky', '#38bdf8'], ['Blue', '#2563eb'], ['Purple', '#8b5cf6'], ['Pink', '#ec4899'], ['Brown', '#92400e']];
  const canvas = $('canvas', win);
  const g = canvas.getContext('2d', { willReadFrequently: true });
  const size = $('.pt-size input', win);
  const undoBtn = $('.pt-undo', win);
  const past = [];
  let colour = COLORS[8][1];
  let erase = false;
  const blank = () => { g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); };
  const keep = () => store.set('jb-paint', canvas.toDataURL('image/webp', 0.85));
  const remember = () => { past.push(g.getImageData(0, 0, canvas.width, canvas.height)); if (past.length > 12) past.shift(); undoBtn.disabled = false; };
  blank();
  const old = store.get('jb-paint');
  if (old) { const i = new Image(); i.onload = () => { if (!past.length) g.drawImage(i, 0, 0); }; i.src = old; }

  $('.pt-colors', win).innerHTML = `${COLORS.map(([n, c]) => `<button role="radio" data-c="${c}" style="--sw:${c}" aria-label="${n}" title="${n}"></button>`).join('')}<label title="Any colour"><input type="color" value="#ff7ac6" aria-label="Any colour"></label>`;
  const sync = () => {
    win.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-checked', !erase && b.dataset.c === colour));
    $('.pt-erase', win).setAttribute('aria-pressed', erase);
    fillRange(size);
    $('.pt-size i', win).style.cssText = `--d:${Math.max(3, size.value / 2.6)}px;--pc:${erase ? 'var(--muted)' : colour}`;
  };
  $('.pt-colors', win).addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) { colour = b.dataset.c; erase = false; sync(); } });
  $('.pt-colors input', win).addEventListener('input', (e) => { colour = e.target.value; erase = false; sync(); });
  size.addEventListener('input', sync);
  $('.pt-erase', win).addEventListener('click', () => { erase = !erase; sync(); });
  const undo = () => { const p = past.pop(); if (p) g.putImageData(p, 0, 0); undoBtn.disabled = !past.length; keep(); };
  undoBtn.addEventListener('click', undo);
  $('.pt-clear', win).addEventListener('click', () => { remember(); blank(); keep(); });
  $('.pt-save', win).addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'my-drawing.png';
    a.click();
    toast('Drawing saved');
  });

  let pen = null;
  const at = (e) => { const r = canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * canvas.width, y: ((e.clientY - r.top) / r.height) * canvas.height }; };
  const stroke = (a, b, c) => { // a smooth curve through the middle points
    g.strokeStyle = erase ? '#fff' : colour;
    g.lineWidth = +size.value * (canvas.width / canvas.getBoundingClientRect().width);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.quadraticCurveTo(b.x, b.y, c.x, c.y);
    g.stroke();
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || pen) return;
    canvas.setPointerCapture(e.pointerId);
    remember();
    const p = at(e);
    pen = { id: e.pointerId, last: p, mid: p };
    stroke(p, p, { x: p.x + 0.01, y: p.y });
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pen || e.pointerId !== pen.id) return;
    const all = e.getCoalescedEvents?.() || [];
    (all.length ? all : [e]).forEach((ev) => {
      const p = at(ev);
      const mid = { x: (pen.last.x + p.x) / 2, y: (pen.last.y + p.y) / 2 };
      stroke(pen.mid, pen.last, mid);
      pen.last = p;
      pen.mid = mid;
    });
  });
  const lift = (e) => { if (!pen || e.pointerId !== pen.id) return; stroke(pen.mid, pen.last, pen.last); pen = null; keep(); };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  win.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); } });
  sync();
};

/* ─────────────────────────────────────────
   2048
   ───────────────────────────────────────── */

APP_INIT.tiles = (win) => {
  const board = $('.ti-board', win);
  const done = $('.mm-done', win);
  let tiles = []; // { v, r, c, el }
  let score = 0;
  let best = +store.get('jb-2048-best') || 0;
  let back = null; // the board before the last move
  let won = false;
  let over = false;
  board.innerHTML = '<i></i>'.repeat(16);

  const place = (t) => { t.el.style.setProperty('--r', t.r); t.el.style.setProperty('--c', t.c); };
  const face = (t) => { t.el.dataset.v = t.v; $('b', t.el).textContent = t.v; $('b', t.el).style.setProperty('--n', String(t.v).length); };
  const add = (v, r, c, how) => {
    const el = document.createElement('span');
    el.innerHTML = '<b></b>';
    const t = { v, r, c, el };
    place(t);
    face(t);
    if (how) el.classList.add(how);
    board.appendChild(el);
    tiles.push(t);
  };
  const at = (r, c) => tiles.find((t) => t.r === r && t.c === c);
  const drop = () => {
    const free = [];
    for (let i = 0; i < 16; i++) if (!at(i >> 2, i % 4)) free.push(i);
    if (!free.length) return;
    const i = free[Math.floor(Math.random() * free.length)];
    add(Math.random() < 0.9 ? 2 : 4, i >> 2, i % 4, 'new');
  };
  const snap = () => ({ cells: tiles.map(({ v, r, c }) => [v, r, c]), score, won });
  const sync = () => {
    $('.ti-score', win).textContent = score;
    if (score > best) { best = score; store.set('jb-2048-best', String(best)); }
    $('.ti-best', win).textContent = best;
    $('.ti-undo', win).disabled = !back;
    store.set('jb-2048', over ? '' : JSON.stringify(snap()));
  };
  const load = (s) => {
    tiles.forEach((t) => t.el.remove());
    tiles = [];
    s.cells.forEach(([v, r, c]) => add(v, r, c));
    score = s.score;
    won = s.won;
    over = false;
    done.hidden = true;
    sync();
  };
  const fresh = () => { back = null; load({ cells: [], score: 0, won: false }); drop(); drop(); sync(); };
  const stuck = () => tiles.length === 16 && !tiles.some((t) => [[0, 1], [1, 0]].some(([dr, dc]) => at(t.r + dr, t.c + dc)?.v === t.v));
  const finish = (title, text, again) => {
    $('h3', done).textContent = title;
    $('p', done).textContent = text;
    $('.ti-again', win).textContent = again;
    setTimeout(() => { done.hidden = false; $('.ti-again', win).focus({ preventScroll: true }); }, reducedMotion() ? 0 : 350);
  };
  const move = (dr, dc) => {
    if (over || !done.hidden) return;
    const before = snap();
    let moved = false;
    let gained = 0;
    const joined = new Set();
    // start with the tiles nearest the wall we're sliding to
    [...tiles].sort((a, b) => (b.r * dr + b.c * dc) - (a.r * dr + a.c * dc)).forEach((t) => {
      let { r, c } = t;
      for (;;) {
        const [nr, nc] = [r + dr, c + dc];
        if (nr < 0 || nr > 3 || nc < 0 || nc > 3) break;
        const hit = at(nr, nc);
        if (hit) {
          if (hit.v === t.v && !joined.has(hit)) { // join: this one slides under and goes
            joined.add(hit);
            hit.v *= 2;
            gained += hit.v;
            tiles.splice(tiles.indexOf(t), 1);
            t.r = nr;
            t.c = nc;
            place(t);
            t.el.classList.add('under');
            setTimeout(() => { t.el.remove(); face(hit); hit.el.classList.remove('new', 'pop'); void hit.el.offsetWidth; hit.el.classList.add('pop'); }, reducedMotion() ? 0 : 110);
            moved = true;
            return;
          }
          break;
        }
        r = nr;
        c = nc;
      }
      if (r !== t.r || c !== t.c) { t.r = r; t.c = c; place(t); moved = true; }
    });
    if (!moved) return;
    back = before;
    score += gained;
    drop();
    $('.ti-say', win).textContent = gained ? `Joined for ${gained}. Score ${score}` : '';
    if (!won && tiles.some((t) => t.v >= 2048)) { won = true; finish('You made 2048!', 'Brilliant. Want to see how far you can go?', 'Keep going'); sayHello?.(true, 'You did it!'); }
    else if (stuck()) { over = true; finish('No moves left', `You scored ${score}.`, 'Play again'); }
    sync();
  };

  $('.ti-new', win).addEventListener('click', fresh);
  $('.ti-again', win).addEventListener('click', () => { if (over) fresh(); else done.hidden = true; win.focus({ preventScroll: true }); });
  $('.ti-undo', win).addEventListener('click', () => { if (back) { const b = back; back = null; load(b); } });
  win.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], w: [-1, 0], s: [1, 0], a: [0, -1], d: [0, 1] }[e.key];
    if (d) { e.preventDefault(); move(...d); }
  });
  let from = null;
  const wrap = $('.mm-wrap', win);
  wrap.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
  addEventListener('pointerup', function up(e) {
    if (!win.isConnected) { removeEventListener('pointerup', up); return; }
    if (!from) return;
    const [dx, dy] = [e.clientX - from[0], e.clientY - from[1]];
    from = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) move(0, Math.sign(dx)); else move(Math.sign(dy), 0);
  });
  const old = readJSON('jb-2048', null);
  if (old?.cells?.length) load(old); else fresh();
  return { resetBest: () => { best = 0; store.set('jb-2048-best', '0'); $('.ti-best', win).textContent = 0; } };
};
