/* ─────────────────────────────────────────
   A warm hello every time the site opens: a greeting for the time of day, a kind
   line and a few seconds of something falling (snow in December, petals in
   spring, confetti the rest of the year). Turn it off in Settings → Lock Screen.
   ───────────────────────────────────────── */
const KIND_LINES = [
  'You showed up today. That already counts.',
  'Something good is closer than you think.',
  'Small steps still climb big mountains.',
  'Your next idea might be the one.',
  'Take a breath. You are doing better than you think.',
  'Good things grow slowly, like the Himalayas.',
  'Be the reason someone smiles today.',
  'Every expert once searched for the missing semicolon.',
  'Tea first. Then the world.',
  'It works on my machine, and I hope your day does too.',
  'Today is a good day to make something.',
  'Rest is part of the work.',
  'You are allowed to enjoy this.',
  'The view is worth the climb.',
];
const FALL = { snow: ['#ffffff', '#dcecff', '#bfdcff'], petals: ['#ffc2d9', '#ff9dc0', '#ffe0ec', '#f7a8c4'], confetti: ['#ffd23f', '#ff5e7a', '#38bdf8', '#34d399', '#a78bfa', '#fb923c'] };
const season = (now = new Date()) => (now.getMonth() === 11 ? 'snow' : [2, 3].includes(now.getMonth()) ? 'petals' : 'confetti');

function greeting(now = new Date()) {
  const [m, d, h] = [now.getMonth() + 1, now.getDate(), now.getHours()];
  if (m === 1 && d <= 3) return `Happy New Year ${now.getFullYear()}!`;
  if (m === 12 && (d === 24 || d === 25)) return 'Merry Christmas!';
  if (m === 12 && d === 31) return "Happy New Year's Eve!";
  if (h < 5) return 'Hello, night owl';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return h < 22 ? 'Good evening' : 'A calm night to you';
}
// a different line each time, never the same twice in a row
function kindLine() {
  const last = +store.get('jb-kind-line');
  let i = Math.floor(Math.random() * KIND_LINES.length);
  if (i === last) i = (i + 1) % KIND_LINES.length;
  store.set('jb-kind-line', String(i));
  return KIND_LINES[i];
}

let sky = null; // the canvas while something is falling
function letFall(kind) {
  if (reducedMotion()) return;
  sky?.remove();
  const c = document.createElement('canvas');
  sky = c;
  c.className = 'fall';
  c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  const g = c.getContext('2d');
  const dpr = Math.min(2, devicePixelRatio || 1);
  const [w, h] = [innerWidth, innerHeight];
  c.width = w * dpr;
  c.height = h * dpr;
  g.scale(dpr, dpr);
  const r = (a, b) => a + Math.random() * (b - a);
  const n = Math.min(150, Math.round(w / 9));
  const bits = Array.from({ length: n }, () => ({
    x: r(0, w), y: r(-h * 0.9, -10), size: kind === 'snow' ? r(1.5, 4.5) : r(5, 10), fall: kind === 'confetti' ? r(130, 260) : r(60, 130),
    sway: r(10, 38), pace: r(0.8, 2.2), phase: r(0, 6), spin: r(-4, 4), colour: FALL[kind][Math.floor(r(0, FALL[kind].length))],
  }));
  const life = kind === 'confetti' ? 5200 : 7500;
  const start = performance.now();
  const frame = (now) => {
    const t = (now - start) / 1000;
    if (now - start > life || !c.isConnected) { c.remove(); if (sky === c) sky = null; return; }
    g.clearRect(0, 0, w, h);
    g.globalAlpha = Math.min(1, (life - (now - start)) / 1200) * (kind === 'snow' ? 0.85 : 0.95);
    bits.forEach((b) => {
      const x = b.x + Math.sin(t * b.pace + b.phase) * b.sway;
      const y = b.y + b.fall * t;
      if (y < -12 || y > h + 12) return;
      g.fillStyle = b.colour;
      g.save();
      g.translate(x, y);
      g.beginPath();
      if (kind === 'snow') g.arc(0, 0, b.size, 0, 7);
      else {
        g.rotate(b.phase + t * b.spin * 0.6);
        g.scale(1, Math.abs(Math.cos(t * b.pace * 2 + b.phase)) * 0.8 + 0.2); // tumbling
        if (kind === 'petals') g.ellipse(0, 0, b.size, b.size * 0.6, 0, 0, 7); else g.roundRect(-b.size / 2, -b.size / 3, b.size, b.size * 0.66, 1.5);
      }
      g.fill();
      g.restore();
    });
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

const helloEl = document.createElement('div');
helloEl.className = 'hello';
helloEl.setAttribute('role', 'status');
document.body.appendChild(helloEl);
let helloTimer = 0;
const hideHello = () => { clearTimeout(helloTimer); helloEl.classList.remove('show'); };
// byHand: asked for from Spotlight or the terminal, so it shows even when switched off
function sayHello(byHand, title) {
  if (!byHand && loadSettings().hello === false) return;
  const face = { snow: '❄️', petals: '🌸', confetti: '🎉' }[season()];
  helloEl.innerHTML = `<i aria-hidden="true">${face}</i><span><b>${esc(title || greeting())}</b><small>${esc(kindLine())}</small></span><button class="hello-play">${glyph('play')}Play a song</button><button class="hello-x" aria-label="Close">×</button>`;
  $('.hello-play', helloEl).hidden = Music.playing;
  void helloEl.offsetWidth;
  helloEl.classList.add('show');
  clearTimeout(helloTimer);
  helloTimer = setTimeout(hideHello, 9000);
  letFall(byHand ? 'confetti' : season());
}
helloEl.addEventListener('click', (e) => {
  if (e.target.closest('.hello-play')) { Music.play(1); toast(`Playing “${Music.song.title}”`); hideHello(); } // Momo Time, the happiest one
  else if (e.target.closest('.hello-x')) hideHello();
});
// it steps aside as soon as the visitor opens something
document.addEventListener('click', (e) => { if (!helloEl.contains(e.target) && e.target.closest('.dock-item, .d-icon, .ph-card, .lp-app')) hideHello(); }, true);

TERM_CMDS.smile = () => { sayHello(true); return esc(kindLine()); };
TERM_CMDS.music = () => { Music.toggle(); return `<span class="t-dim">${Music.playing ? `Playing “${esc(Music.song.title)}”. Type music again to pause.` : 'Paused.'}</span>`; };

const inFrame = 'preview' in document.documentElement.dataset; // the Phone Preview stays quiet
if (!inFrame) {
  if (deskReady) sayHello(); else document.addEventListener('desk-ready', () => sayHello(), { once: true });
}
