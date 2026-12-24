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
