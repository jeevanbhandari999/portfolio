/* ─────────────────────────────────────────
   A warm hello every time the site opens: a greeting for the time of day, a kind
   line and a few seconds of something falling (snow in December, petals in
   spring, confetti the rest of the year). Turn it off in Settings → Lock Screen.
   ───────────────────────────────────────── */
const FALL = { snow: ['#ffffff', '#dcecff', '#bfdcff'], petals: ['#ffc2d9', '#ff9dc0', '#ffe0ec', '#f7a8c4'], confetti: ['#ffd23f', '#ff5e7a', '#38bdf8', '#34d399', '#a78bfa', '#fb923c'] };
const season = (now = new Date()) => (now.getMonth() === 11 ? 'snow' : [2, 3].includes(now.getMonth()) ? 'petals' : 'confetti');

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
