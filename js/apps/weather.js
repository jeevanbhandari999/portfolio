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
const wxPlace = () => (PLACES[store.get('jb-wx-place')] ? store.get('jb-wx-place') : 'Kathmandu');
const wxKept = (place) => readJSON(`jb-wx-${place}`, null); // { at, data }
const wxDeg = (c) => `${Math.round(store.get('jb-wx-unit') === 'F' ? c * 1.8 + 32 : c)}°`;
async function wxFetch(place) {
  const [lat, lon] = PLACES[place];
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day&hourly=temperature_2m,weather_code,is_day,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=7`, { signal: AbortSignal.timeout(10e3) });
  if (!res.ok) throw new Error(res.status);
  const data = await res.json();
  store.set(`jb-wx-${place}`, JSON.stringify({ at: Date.now(), data }));
  return data;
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
  pick.value = wxPlace();
  const deg = wxDeg;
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
    const kept = wxKept(place);
    data = kept?.data || null;
    if (data) render(); else body.innerHTML = '<p class="wx-msg">Looking at the sky…</p>';
    if (!fresh && kept && Date.now() - kept.at < WX_KEEP) return;
    try {
      const got = await wxFetch(place);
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
