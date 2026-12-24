/* ─────────────────────────────────────────
   Photo wallpaper
   Shows a photo and shuffles it, like macOS.
   ───────────────────────────────────────── */

// Images live in assets/wallpapers as wp-NN.webp (+ -md for phones, -thumb for Settings).
// To add one: drop the three files in, bump WP_TITLES (and N in the <head> script).
const WP_TITLES = [
  'Eternal Duality', 'Above the Clouds', 'Mountain Retreat', 'Reverse Flow Seal', 'Fang Yuan', 'In White',
  'Immortal Venerable', 'Wandering Samurai', 'Lord Krishna', 'Krishna Awakened', 'Lord of Mysteries', 'Forest Path',
  'Red Samurai', 'Crimson Sunset', 'Yin Yang Nebula', 'Crimson Ronin', 'Sunset Reflection', 'Miyamoto Musashi',
  'Sunset Guardian', 'The Fool', 'Throne of Stars', 'Meditation', 'Itachi', "Krishna's Flute",
  'Krishna Smiling', 'Moonlit Night', 'The Game of Go', 'Crimson Bond',
];
const WP_COUNT = WP_TITLES.length;
const WP_POS = { 9: '50% 30%', 10: '50% 30%', 19: '50% 45%', 27: '50% 35%' }; // square art: keep faces in frame
const WP_EVERY = {
  'five-seconds': 5e3,
  'fifteen-seconds': 15e3,
  'thirty-seconds': 30e3,
  minute: 60e3,
  '5min': 5 * 60e3,
  hour: 60 * 60e3,
};
const wpPad = (n) => String(n).padStart(2, '0');
const wpSize = () => (Math.max(screen.width, screen.height) * (devicePixelRatio || 1) > 1700 ? '' : '-md');
const wpUrl = (n, size = wpSize()) => `assets/wallpapers/wp-${wpPad(n)}${size}.webp`;
const isPhotoWall = () => document.documentElement.dataset.wp === 'photos';

const wp = {
  cur: Math.min(WP_COUNT, +store.get('jb-wp-current') || 14),
  layers: [...document.querySelectorAll('.wp-photo')],
  front: 0,
  timer: 0,
  bag: [],
  img: null,
  busy: false,
};
// the front layer already shows --wp-first (set in <head>); keep a decoded copy for the puzzle
wp.img = new Image();
wp.img.src = wpUrl(wp.cur);
wp.layers[0].style.backgroundImage = `url("${wp.img.src}")`;
wp.layers[0].style.backgroundPosition = WP_POS[wp.cur] || '';

async function showWallpaper(n) {
  if (wp.busy || !isPhotoWall()) return;
  wp.busy = true;
  const img = new Image();
  img.src = wpUrl(n);
  try { await img.decode(); } catch { wp.busy = false; return; }
  const old = wp.layers[wp.front];
  const next = wp.layers[1 - wp.front];
  next.style.backgroundImage = `url("${img.src}")`;
  next.style.backgroundPosition = WP_POS[n] || '';
  old.style.zIndex = 1;
  next.style.zIndex = 2;
  next.classList.add('on'); // new picture fades in on top, then the old one is dropped
  setTimeout(() => { if (wp.layers[wp.front] !== old) old.classList.remove('on'); }, reducedMotion() ? 0 : 1300);
  wp.front = 1 - wp.front;
  wp.cur = n;
  wp.img = img;
  store.set('jb-wp-current', String(n));
  document.querySelectorAll('.win[data-app="settings"]').forEach((w) => w.api?.sync?.());
  wp.busy = false;
}

function nextWallpaper() {
  if (!isPhotoWall()) return;
  let n;
  if (loadSettings().random) {
    if (!wp.bag.length) {
      // shuffle-bag: every picture once before any repeats
      wp.bag = Array.from({ length: WP_COUNT }, (_, i) => i + 1).filter((x) => x !== wp.cur);
      for (let i = wp.bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [wp.bag[i], wp.bag[j]] = [wp.bag[j], wp.bag[i]];
      }
    }
    n = wp.bag.pop();
  } else {
    n = (wp.cur % WP_COUNT) + 1;
  }
  showWallpaper(n);
}

function scheduleShuffle(st = loadSettings()) {
  clearTimeout(wp.timer);
  const ms = WP_EVERY[st.shuffle];
  if (st.wp !== 'photos' || !ms) return;
  wp.timer = setTimeout(() => {
    if (!document.hidden) nextWallpaper();
    scheduleShuffle();
  }, ms);
}
scheduleShuffle();
