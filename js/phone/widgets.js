/* ─────────────────────────────────────────
   Phone: home screen widgets
   iOS: Weather and Photos on the first page, Clock and a Games folder on the second.
   Android: the date and the weather in one line at the top.
   ───────────────────────────────────────── */

const gameIds = ['tiles', 'snake', 'memory', 'puzzle'];
$('.ph-card').insertAdjacentHTML('afterend', `
  <div class="ph-wgs">
    <div><button class="ph-wg wg-wx" data-open="weather"><span class="wg-body"></span></button><small aria-hidden="true">Weather</small></div>
    <div><button class="ph-wg wg-pic"><img alt=""><img alt=""><span></span></button><small aria-hidden="true">Photos</small></div>
  </div>`);
$('.ph-more').insertAdjacentHTML('afterbegin', `
  <div class="ph-wgs">
    <div><button class="ph-wg wg-clock" data-open="clock"><svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="55" class="face"/>
      ${Array.from({ length: 60 }, (_, i) => `<path d="M60 8.5v${i % 5 ? 2.5 : 4.5}" class="${i % 5 ? 'dot1' : 'dot5'}" transform="rotate(${i * 6} 60 60)"/>`).join('')}
      ${Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) * Math.PI) / 6; return `<text x="${(60 + Math.sin(a) * 39).toFixed(1)}" y="${(60 - Math.cos(a) * 39 + 4.4).toFixed(1)}">${i + 1}</text>`; }).join('')}
      <path class="h" d="M60 60V36"/><path class="m" d="M60 60V18"/><path class="s" d="M60 70V15"/><circle cx="60" cy="60" r="3" class="pin"/>
    </svg></button><small aria-hidden="true">Kathmandu</small></div>
    <div><div class="ph-wg wg-apps" role="group" aria-label="Games">${gameIds.map((id) => `<button data-open="${id}" aria-label="${esc(APPS[id].title)}"><i class="app-ico">${appIcon(id)}</i></button>`).join('')}</div><small aria-hidden="true">Games</small></div>
  </div>`);
$('.ph-card').insertAdjacentHTML('beforebegin', '<button class="ph-glance" data-open="weather"><b></b><span></span></button>');

const atHome = () => isPhone() && !document.hidden && !open.size;

// ── Weather ──────────────────────────────
// The same place, unit and saved forecast as the Weather app.
const wxCard = $('.wg-wx');
const glance = $('.ph-glance');
let wxAsking = false;
function paintWeather() {
  const place = wxPlace();
  const data = wxKept(place)?.data;
  $('b', glance).textContent = new Date().toLocaleDateString('en-US', { timeZone: 'Asia/Kathmandu', weekday: 'short', month: 'short', day: 'numeric' });
  if (!data) {
    $('.wg-body', wxCard).innerHTML = `<b>${esc(place)}</b><small>${wxAsking ? 'Looking at the sky…' : 'Tap for the forecast'}</small>`;
    $('span', glance).innerHTML = '';
    return;
  }
  const { current: c, daily: d } = data;
  const icon = skyIcon(c.weather_code, !!c.is_day);
  wxCard.dataset.sky = skyOf(c.weather_code);
  wxCard.dataset.night = c.is_day ? '' : 'yes';
  wxCard.setAttribute('aria-label', `Weather in ${place}: ${wxDeg(c.temperature_2m)}, ${skyWord(c.weather_code)}`);
  $('.wg-body', wxCard).innerHTML = `<b>${esc(place)}</b><strong>${wxDeg(c.temperature_2m)}</strong>${icon}<em>${esc(skyWord(c.weather_code))}</em><small>H:${wxDeg(d.temperature_2m_max[0])} L:${wxDeg(d.temperature_2m_min[0])}</small>`;
  $('span', glance).innerHTML = `${icon}${wxDeg(c.temperature_2m)} ${esc(place)}`;
}
async function freshWeather() {
  const place = wxPlace();
  const kept = wxKept(place);
  if (wxAsking || !atHome() || (kept && Date.now() - kept.at < WX_KEEP)) return;
  wxAsking = true;
  paintWeather();
  try { await wxFetch(place); } catch { /* the last forecast stays, or the card says to tap */ }
  wxAsking = false;
  paintWeather();
}

// ── Photos ───────────────────────────────
// Your favourites if you picked some, otherwise the landscapes. A new one every 12 seconds.
const picCard = $('.wg-pic');
let picNow = 0;
async function nextPhoto() {
  const favs = readJSON('jb-photo-favs', []);
  const list = (favs.length ? favs : ALBUMS.Landscapes).filter((n) => n !== picNow && (favs.length || n !== wp.cur));
  if (!list.length) return;
  const n = list[Math.floor(Math.random() * list.length)];
  const back = $('img:not(.on)', picCard);
  back.src = wpUrl(n, '-md');
  back.style.objectPosition = WP_POS[n] || '';
  try { await back.decode(); } catch { return; }
  $('img.on', picCard)?.classList.remove('on');
  back.classList.add('on');
  picNow = n;
  $('span', picCard).textContent = WP_TITLES[n - 1];
  picCard.setAttribute('aria-label', `Photos: ${WP_TITLES[n - 1]}`);
}
picCard.addEventListener('click', () => {
  openApp('photos');
  if (picNow) open.get('photos')?.api?.view(picNow);
});

// ── Clock ────────────────────────────────
const clockCard = $('.wg-clock');
function paintClock() {
  const now = new Date();
  const secs = Math.floor(now / 1000 + zoneOffset('Asia/Kathmandu', now) * 60) % 86400;
  const turn = (hand, deg) => $(hand, clockCard).setAttribute('transform', `rotate(${deg.toFixed(1)} 60 60)`);
  turn('.h', (secs / 43200) * 360);
  turn('.m', ((secs % 3600) / 3600) * 360);
  turn('.s', (secs % 60) * 6);
  clockCard.setAttribute('aria-label', `Clock: ${now.toLocaleTimeString('en-US', { timeZone: 'Asia/Kathmandu', hour: 'numeric', minute: '2-digit' })} in Kathmandu`);
}

let beat = 0;
function widgetTick() {
  if (!atHome()) return;
  paintClock();
  if (beat % 12 === 0 && !isAndroid()) nextPhoto();
  if (beat % 60 === 0) { paintWeather(); freshWeather(); }
  beat++;
}
widgetTick();
setInterval(widgetTick, 1000);
// back on the home screen after an app closes: the place or unit may have changed
new MutationObserver(() => { if (atHome()) { paintWeather(); freshWeather(); paintClock(); } }).observe(winLayer, { childList: true });
