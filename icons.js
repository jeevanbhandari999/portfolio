/* ─────────────────────────────────────────
   App icons, drawn in SVG (no image files).
   Every icon comes in four native looks and follows the style in use:
     mac      squircle on Apple's grid, with depth and a soft shadow
     windows  Fluent: a free-standing shape, no plate behind it
     ios      full-bleed squircle, bright gradient, simple glyph
     android  Material: flat round icon, two tones
   appIcon(name), folderIcon() and fileIcon(kind) return the markup.
   ───────────────────────────────────────── */

const { appIcon, folderIcon, fileIcon } = (() => {
// ── Shapes used more than once ───────────
// Apple's continuous corner (a superellipse), filling the 64 × 64 box
const SQUIRCLE = (() => {
  const pts = [];
  for (let i = 0; i < 72; i++) {
    const t = (i / 72) * 2 * Math.PI;
    const at = (v) => (32 + 32 * Math.sign(v) * Math.abs(v) ** 0.4).toFixed(2);
    pts.push(`${at(Math.cos(t))} ${at(Math.sin(t))}`);
  }
  return `M${pts.join('L')}Z`;
})();
// a cog with a round hole, centred in the box (draw it with fill-rule="evenodd")
const cog = (teeth, outer, inner, hole) => {
  const step = (2 * Math.PI) / teeth;
  const at = (r, a) => `${(32 + r * Math.sin(a)).toFixed(2)} ${(32 - r * Math.cos(a)).toFixed(2)}`;
  let d = '';
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    d += `${i ? 'L' : 'M'}${at(inner, a - step * 0.32)}L${at(outer, a - step * 0.19)}L${at(outer, a + step * 0.19)}L${at(inner, a + step * 0.32)}`;
  }
  return `${d}ZM32 ${32 - hole}a${hole} ${hole} 0 1 0 0 ${hole * 2}a${hole} ${hole} 0 1 0 0 ${-hole * 2}Z`;
};
const PAGE = 'M20 10h15.5L48 22.5V50a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4Z';
const FOLD = 'M35.5 10 48 22.5h-9a3.5 3.5 0 0 1-3.5-3.5Z';
const PAD = 'M21 20h22c7 0 12 6.4 12 14.6 0 6.6-2.8 11.4-7 11.4-3.2 0-5-2.4-6.9-5.4H22.9C21 43.6 19.2 46 16 46c-4.2 0-7-4.8-7-11.4C9 26.4 14 20 21 20Z';
const SNAKE = 'M14 45h17a6.5 6.5 0 0 0 0-13h-6a6.5 6.5 0 0 1 0-13h20';
const HEART = 'M39 26.5c-1.9-2.8-6.6-1.8-6.6 1.9 0 3.5 6.6 7.7 6.6 7.7s6.6-4.2 6.6-7.7c0-3.7-4.7-4.7-6.6-1.9Z';
const BIN = 'M17 23h30l-2.7 27.4A4 4 0 0 1 40.3 54H23.7a4 4 0 0 1-4-3.6Z';
const PAPERS = ['m20 22 8-10 8 5-3 6Z', 'm31 22 7-9 7 4-1 6Z'];
const GITHUB = '<path transform="translate(11.6 12) scale(1.7)" fill="FILL" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>';
const LINKEDIN = '<path transform="translate(9.8 9.5) scale(1.85)" fill="FILL" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z"/>';

const CLOUD = 'M21 47a9 9 0 0 1-1-17.9 12.5 12.5 0 0 1 24-1.5A9.8 9.8 0 0 1 43 47Z';
const PALETTE = 'M32 12c-11.5 0-21 8.5-21 19.5S20 52 30 52c3.5 0 5-2.2 4.2-5-.8-3 .8-5 4-5h5.3C49 42 53 37.5 53 31 53 20 43.5 12 32 12Z';
const HILLS = 'M15 45 26 31l8 9.5 5-5.5 10 10Z';
const PAINTS = [[20.5, 32], [25, 23], [35, 19.5], [44.5, 26]];
const KEYS = [32, 39.5, 47].flatMap((y) => [24, 32, 40].map((x) => [x, y]));
const DAYS = [34, 42].flatMap((y) => [21.5, 28.5, 35.5, 42.5].map((x) => [x, y]));
const box = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const dot = (x, y, r, fill, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const shape = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, colour, width, more = '') => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;

const digit = (n, x, y, size, fill) => `<text x="${x}" y="${y}" fill="${fill}" font-family="Arial, Helvetica, sans-serif" font-size="${size}" font-weight="700" text-anchor="middle">${n}</text>`;
const note = (fill, width = 4.4) => line('M25.5 44V19.5l20-4.5v25', fill, width) + dot(20.8, 44.5, 5.8, fill) + dot(40.8, 40.5, 5.8, fill);

// ── Phone glyphs ─────────────────────────
// One simple shape each, coloured by the iOS and Android sets below.
// m = main colour, s = second tone, k = details cut into the main shape
const GLYPHS = {
  launchpad: (m) => [15, 27, 39].map((y) => [15, 27, 39].map((x) => box(x, y, 10, 10, 3, m)).join('')).join(''),
  readme: (m, s, k) => shape(PAGE, m) + shape(FOLD, s) + line('M23.5 31h17M23.5 38h17M23.5 45h10', k, 2.8),
  about: (m) => dot(32, 23, 9.5, m) + shape('M13.5 49C13.5 40 21 35.5 32 35.5S50.5 40 50.5 49a2.5 2.5 0 0 1-2.5 2.5H16a2.5 2.5 0 0 1-2.5-2.5Z', m),
  experience: (m, s) => line('M25 21v-3.5a3.5 3.5 0 0 1 3.5-3.5h7a3.5 3.5 0 0 1 3.5 3.5V21', m, 3.6)
    + shape('M11 26a5 5 0 0 1 5-5h32a5 5 0 0 1 5 5v6.5c-6.3 2.7-13.5 4.1-21 4.1s-14.7-1.4-21-4.1Z', m)
    + shape('M11 36c6.5 2.5 13.6 3.8 21 3.8S46.5 38.5 53 36v9.5a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5Z', s),
  projects: (m, s) => shape('M11 19a4 4 0 0 1 4-4h10.5l4.5 4.5h19a4 4 0 0 1 4 4V30H11Z', s) + shape('M11 26.5h42v18.5a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4Z', m),
  skills: (m, s) => shape('M32 13 52 23 32 33 12 23Z', m, `stroke="${m}" stroke-width="3" stroke-linejoin="round"`) + line('m12 32.5 20 10 20-10', s, 4) + line('m12 41.5 20 10 20-10', s, 4),
  contact: (m, s, k) => box(10, 16.5, 44, 31, 6, m) + line('m14 21.5 14.8 12a5 5 0 0 0 6.4 0L50 21.5', k, 3),
  resume: (m, s, k) => shape(PAGE, m) + shape(FOLD, s) + dot(26, 23, 3.6, k) + shape('M20 33.5c0-3.3 2.6-5.2 6-5.2s6 1.9 6 5.2Z', k) + line('M22.5 40h19M22.5 46.5h12', k, 2.8),
  linkedin: (m) => LINKEDIN.replace('FILL', m),
  github: (m) => GITHUB.replace('FILL', m),
  terminal: (m, s) => line('m17 21 12 11-12 11', m, 5) + line('M34 44h14', s, 5),
  snake: (m, s, k) => line(SNAKE, m, 8) + dot(45.5, 18, 1.7, k) + dot(46.5, 45, 5, s),
  memory: (m, s, k) => box(13, 16, 24, 33, 5, s, 'transform="rotate(-12 25 33)"') + `<g transform="rotate(8 39 31)">${box(26.5, 14, 25, 34, 5, m)}${shape(HEART, k)}</g>`,
  games: (m, s, k) => shape(PAD, m) + line('M21 28v9M16.5 32.5h9', k, 3.4) + dot(40.5, 35, 2.6, k) + dot(46, 30, 2.6, k),
  settings: (m) => shape(cog(8, 21, 16, 7), m, 'fill-rule="evenodd"'),
  notes: (m, s, k) => box(14, 11, 36, 42, 6, m) + line('M22 22.5h20M22 31.5h20M22 40.5h11', k, 3),
  puzzle: (m, s) => box(13, 13, 18, 18, 4.5, m) + box(33.5, 13, 18, 18, 4.5, s) + box(13, 33.5, 18, 18, 4.5, s) + box(35.5, 35.5, 14, 14, 3.5, 'none', `stroke="${m}" stroke-width="2" stroke-dasharray="3.5 3"`),
  site: (m, s, k) => dot(32, 32, 20, m) + dot(32, 22.8, 2.9, k) + line('M32 30.5v11.5', k, 4.6),
  music: (m) => note(m),
  photos: (m, s, k) => box(11, 14, 42, 36, 6, m) + dot(22.5, 24.5, 3.8, k) + shape(HILLS, k),
  weather: (m, s) => dot(42, 23, 9, s) + shape(CLOUD, m),
  clock: (m, s, k) => dot(32, 32, 20.5, m) + line('M32 19.5V32l8.5 5', k, 3.6),
  calendar: (m, s, k) => line('M22 11v6M42 11v6', m, 4) + box(12, 14, 40, 38, 6, m) + box(12, 24, 40, 2.6, 0, k) + DAYS.map(([x, y]) => dot(x, y, 2.1, k)).join(''),
  calculator: (m, s, k) => box(16, 9, 32, 46, 6, m) + box(21, 14.5, 22, 10, 2.2, k) + KEYS.map(([x, y]) => dot(x, y, 2.4, k)).join(''),
  paint: (m, s, k) => shape(PALETTE, m) + PAINTS.map(([x, y]) => dot(x, y, 3.2, k)).join(''),
  tiles: (m, s, k) => [[12, 12, 2, m], [33.5, 12, 0, s], [12, 33.5, 4, s], [33.5, 33.5, 8, m]].map(([x, y, n, c]) => box(x, y, 18.5, 18.5, 4, c) + digit(n, x + 9.25, y + 14, 13.5, k)).join(''),
  trash: (m, s, k) => line('M27 14.5h10', m, 4) + box(13, 15.5, 38, 5.5, 2.75, m) + shape(BIN, m) + line('M27 30.5l.8 16M37 30.5l-.8 16', k, 3),
  phone: (m, s, k) => box(19, 9, 26, 46, 6.5, m) + box(22.5, 14, 19, 33, 2, k) + box(28, 50, 8, 1.8, 0.9, k),
};
GLYPHS.trashfull = (m, s, k) => PAPERS.map((d) => shape(d, s)).join('') + box(13, 20.5, 38, 5.5, 2.75, m) + shape('M17 28h30l-2.3 22.4a4 4 0 0 1-4 3.6H23.3a4 4 0 0 1-4-3.6Z', m) + line('M27 34l.7 13M37 34l-.7 13', k, 3);

// the calendar icon shows today, like a real one
const TODAY = { day: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][new Date().getDay()], date: new Date().getDate() };

// ── iOS ──────────────────────────────────
// background from top to bottom, then the detail colour
const IOS = {
  launchpad: ['#8e8e93', '#48484a', '#48484a'],
  readme: ['#5ac8fa', '#0a84ff', '#0a84ff'],
  about: ['#ff9f0a', '#ff375f', '#ff375f'],
  experience: ['#c69c6d', '#8b5e34', '#8b5e34'],
  projects: ['#40a9ff', '#0a5cff', '#0a5cff'],
  skills: ['#bf5af2', '#5e3bdb', '#5e3bdb'],
  contact: ['#5ee06f', '#0fb83a', '#16b83f'],
  resume: ['#ff6b5e', '#e0202f', '#e5303a'],
  linkedin: ['#1f80e0', '#0a66c2', '#0a66c2'],
  github: ['#3a3a3f', '#101012', '#101012'],
  terminal: ['#2c2c2e', '#050506', '#050506'],
  snake: ['#a4e34b', '#2ea043', '#1b6e2c'],
  memory: ['#ff7ac6', '#d6249f', '#e0359f'],
  games: ['#7d7aff', '#4a3fe0', '#4a3fe0'],
  settings: ['#aeaeb2', '#636366', '#636366'],
  notes: ['#ffffff', '#f2f2f7', '#c7c7cc'],
  puzzle: ['#ffb340', '#ff7a00', '#ff7a00'],
  site: ['#64d2ff', '#0891d1', '#0891d1'],
  music: ['#ff5e7a', '#fa1e4e', '#fa1e4e'],
  photos: ['#ffb84d', '#ff5e8a', '#ff6f6a'],
  weather: ['#1f6fe0', '#6cc4ff', '#2f86e8'],
  clock: ['#1c1c1e', '#000000', '#1c1c1e'],
  calendar: ['#ffffff', '#f4f4f7', '#ff3b30'],
  calculator: ['#3a3a3c', '#1c1c1e', '#1c1c1e'],
  paint: ['#34c8ff', '#7a5cff', '#5c7dff'],
  tiles: ['#ffcc4d', '#f59a00', '#d97f00'],
  trash: ['#aeaeb2', '#636366', '#77777c'],
  trashfull: ['#aeaeb2', '#636366', '#77777c'],
  phone: ['#4fe3d0', '#0c9488', '#0c9488'],
};
// the few that aren't just a white glyph on a colour
const IOS_ART = {
  notes: (p) => shape('M0 0h64v19H0Z', p('#ffd84d', '#fcc20c')) + line('M4 23.5h56', '#c7c7cc', 1.6, 'stroke-dasharray="0 4"') + line('M11 33h42M11 42h42M11 51h26', '#c7c7cc', 2.2),
  weather: () => GLYPHS.weather('#fff', '#ffd60a'),
  clock: () => dot(32, 32, 25, '#fff') + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<path d="M32 9.5v4" stroke="#1c1c1e" stroke-width="2.2" stroke-linecap="round" transform="rotate(${a} 32 32)"/>`).join('') + line('M32 32V18.5M32 32l9 5.5', '#1c1c1e', 3) + line('M32 37V14.5', '#ff9500', 1.4) + dot(32, 32, 2.2, '#ff9500'),
  calendar: () => digit(TODAY.day, 32, 20, 11, '#ff3b30') + digit(TODAY.date, 32, 52, 34, '#1c1c1e'),
  calculator: () => box(12, 11, 40, 10, 3, '#8e8e93') + [28.5, 39.5, 50.5].flatMap((y) => [17, 27, 37, 47].map((x) => dot(x, y, 4.2, x === 47 ? '#ff9f0a' : '#f2f2f7'))).join(''),
  paint: () => shape(PALETTE, '#fff') + PAINTS.map(([x, y], i) => dot(x, y, 3.4, ['#ff3b30', '#ff9f0a', '#34c759', '#0a84ff'][i])).join(''),
  terminal: () => GLYPHS.terminal('#fff', '#30d158'),
  snake: () => GLYPHS.snake('#fff', '#ff453a', '#1b6e2c'),
};
function iosIcon(name, p) {
  const [a, b, k] = IOS[name];
  const clip = p.clip(SQUIRCLE);
  const art = (IOS_ART[name] || (() => GLYPHS[name]('#fff', 'rgba(255,255,255,.62)', k)))(p);
  return `<g clip-path="${clip}">${shape('M0 0h64v64H0Z', p(a, b))}${art}</g>`;
}

// ── Android ──────────────────────────────
// Material tones: [background, main, second tone]
const ANDROID = {
  launchpad: ['#e3e2e6', '#46464f', '#7a7a85'],
  readme: ['#c2e8ff', '#00658b', '#4c9cc4'],
  about: ['#ffdbcd', '#a03f12', '#d9794d'],
  experience: ['#ffdea9', '#7a5000', '#b98018'],
  projects: ['#d8e2ff', '#1f5bc4', '#7ba4f2'],
  skills: ['#eaddff', '#5f3fa8', '#9b7edb'],
  contact: ['#b9f0c7', '#0a6b38', '#48a56c'],
  resume: ['#ffdad6', '#b3261e', '#e4736b'],
  linkedin: ['#0a66c2', '#ffffff', '#ffffff'],
  github: ['#24292f', '#ffffff', '#ffffff'],
  terminal: ['#1f2023', '#ffffff', '#7ddc8f'],
  snake: ['#cdeda3', '#3f6900', '#d0402b'],
  memory: ['#ffd8ea', '#a02c6d', '#dc7fae'],
  games: ['#dfe0ff', '#4650b0', '#8a93e6'],
  settings: ['#dfe3eb', '#44536a', '#7c8ba3'],
  notes: ['#ffe17a', '#6d5600', '#a88a1c'],
  puzzle: ['#ffdcbe', '#94480a', '#d98b4c'],
  site: ['#bcebf0', '#006972', '#4c9ea6'],
  music: ['#ffd9e0', '#b0184a', '#e0708f'],
  photos: ['#d3e8d3', '#2f6a3c', '#74a97c'],
  weather: ['#cfe5ff', '#1d5fa8', '#f0a500'],
  clock: ['#dbe1ff', '#2c4ba0', '#7d93d8'],
  calendar: ['#d6e3ff', '#1a56b8', '#7ba4f2'],
  calculator: ['#d4e8d0', '#3a6636', '#79a474'],
  paint: ['#ffdbcf', '#99421f', '#d98a68'],
  tiles: ['#ffe08c', '#735b00', '#a98a24'],
  trash: ['#e3e2e6', '#5a5d66', '#9a9da6'],
  trashfull: ['#e3e2e6', '#5a5d66', '#9a9da6'],
  phone: ['#b2f0e2', '#00695a', '#3f9f8f'],
};
function androidIcon(name) {
  const [bg, m, s] = ANDROID[name];
  // the glyph stays inside the safe area of an adaptive icon
  return `${dot(32, 32, 32, bg)}<g transform="translate(32 32) scale(.8) translate(-32 -32)">${GLYPHS[name](m, s, bg)}</g>`;
}

// ── macOS ────────────────────────────────
// [plate from top to bottom, art]. The bin has no plate, like the real one.
const soft = (d, dy = 1.6) => `<path d="${d}" fill="#000" opacity=".2" transform="translate(0 ${dy})"/>`;
const macPage = (p) => soft(PAGE) + shape(PAGE, p('#ffffff', '#e6e9ef')) + shape(FOLD, p('#cfd5df', '#f3f5f8', 'd'));
const MAC = {
  launchpad: ['#f5f6f8', '#cfd3da', () => ['#ff5f57', '#ff9f0a', '#ffd60a', '#32d74b', '#64d2ff', '#0a84ff', '#5e5ce6', '#bf5af2', '#ff375f'].map((c, i) => box(12.5 + (i % 3) * 14, 12.5 + Math.floor(i / 3) * 14, 11, 11, 3, c)).join('')],
  readme: ['#6fd0ff', '#1273e6', (p) => macPage(p) + line('M22.5 30h19', '#1273e6', 3) + line('M22.5 37h19M22.5 44h12', '#a9b4c4', 2.6)],
  about: ['#f3ede4', '#d3c6b4', (p) => soft('M16 10h32a4 4 0 0 1 4 4v36a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4Z')
    + box(12, 10, 40, 44, 4.5, p('#b98a5c', '#8a5a33')) + box(17, 10, 35, 44, 4, p('#ffffff', '#ece8e2'))
    + dot(34.5, 27, 7.2, p('#ff9f43', '#ee5a6f')) + shape('M21.5 46.5c0-7 5.6-10.3 13-10.3s13 3.3 13 10.3Z', p('#ff8a4c', '#e0426b'))
    + line('M14.5 18v0M14.5 27.5v0M14.5 37v0M14.5 46v0', '#5e3a1d', 2)],
  experience: ['#fbe3b4', '#e0a94a', (p) => line('M25 21v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4', '#5b3315', 3.6)
    + soft('M15 20h34a5 5 0 0 1 5 5v21a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5V25a5 5 0 0 1 5-5Z') + box(10, 20, 44, 31, 5, p('#a8683a', '#6b3a1a'))
    + shape('M10 25a5 5 0 0 1 5-5h34a5 5 0 0 1 5 5v7.5c-6.6 2.9-14 4.3-22 4.3s-15.4-1.4-22-4.3Z', p('#c98650', '#95572b')) + box(28.5, 33, 7, 8, 1.8, p('#ffe9a8', '#d8a127'))],
  projects: ['#ffffff', '#d5dfec', (p) => soft('M10 24h44v21.5a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4Z') + shape('M10 18.5a4 4 0 0 1 4-4h10.5l4.5 4.5h21a4 4 0 0 1 4 4V34H10Z', p('#3b9df0', '#2383dc'))
    + box(14, 21.5, 36, 12, 2, '#fff', 'opacity=".9"') + shape('M10 25.5h44v20a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4Z', p('#8bd0ff', '#3f9ff2')) + shape('M10 25.5h44v1.3H10Z', '#fff', 'opacity=".55"')],
  skills: ['#5a3fc4', '#24145f', (p) => [[42, '#ff5fa2', '#d62f7c'], [32.5, '#ffb340', '#f07f13'], [23, '#ffffff', '#cfd6ff']].map(([y, a, b]) => {
    const d = `M32 ${y - 11} 53 ${y} 32 ${y + 11} 11 ${y}Z`;
    return `<path d="${d}" fill="#000" opacity=".25" transform="translate(0 2)"/>${shape(d, p(a, b), `stroke="${a}" stroke-width="1.6" stroke-linejoin="round"`)}`;
  }).join('')],
  contact: ['#5fc7ff', '#0b63e8', (p) => soft('M14 16h36a5 5 0 0 1 5 5v22a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5V21a5 5 0 0 1 5-5Z') + box(9, 16, 46, 32, 5, p('#ffffff', '#d9e6f6'))
    + line('m11 46 15-13.5M53 46 38 32.5', '#a9c3e2', 1.8) + shape('M10.5 18.5A5 5 0 0 1 14 16h36a5 5 0 0 1 3.5 2.5L35.5 34a5.2 5.2 0 0 1-7 0Z', p('#ffffff', '#eef4fc'), 'stroke="#a9c3e2" stroke-width="1.2"')],
  resume: ['#ff8078', '#c5162e', (p) => macPage(p) + dot(26, 22, 3.5, '#8d97a8') + shape('M20.2 32c0-3.2 2.5-5 5.8-5s5.8 1.8 5.8 5Z', '#8d97a8') + line('M36.5 29h6M22 37.5h20', '#b7c0ce', 2.2)
    + box(12, 41, 26, 10, 2.5, p('#ff5a52', '#d31f35')) + line('M17.5 48.5v-5h1.8a1.5 1.5 0 0 1 0 3h-1.8M23.5 43.5v5h1a2.5 2.5 0 0 0 0-5ZM30 48.5v-5h3M30 46h2.5', '#fff', 1.3)],
  linkedin: ['#2f8ee8', '#0a5cb3', () => LINKEDIN.replace('FILL', '#fff')],
  github: ['#4b5058', '#15181c', () => GITHUB.replace('FILL', '#fff')],
  terminal: ['#dfe2e6', '#8d939c', (p) => shape(SQUIRCLE, p('#34373d', '#08090b'), 'transform="translate(3 3) scale(.90625)"') + line('m14 18 7.5 6.5L14 31', '#fff', 3.4) + line('M25 32h11', '#fff', 3.4)],
  snake: ['#24402c', '#0d1c12', (p) => shape('M11 11h14v14H11ZM39 11h14v14H39ZM25 25h14v14H25ZM11 39h14v14H11ZM39 39h14v14H39Z', '#fff', 'opacity=".05"')
    + line(SNAKE, '#000', 9, 'opacity=".3" transform="translate(0 2)"') + line(SNAKE, p('#b6f25c', '#2fae48', 'u'), 9) + line('M16 44h14.5', '#fff', 1.6, 'opacity=".35"')
    + dot(45.5, 17.5, 2.3, '#fff') + dot(46.2, 17.5, 1.2, '#0d1c12') + dot(46.5, 45, 5.2, p('#ff7b6b', '#e02424')) + line('M46.5 40c.2-1.8 1.2-2.8 2.8-3', '#7ed957', 1.8)],
  memory: ['#a05af5', '#5320a8', (p) => `<g transform="rotate(-13 24 34)">${soft('M15 17h16a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V21a4 4 0 0 1 4-4Z')}${box(11, 17, 24, 34, 4, p('#ffd1ea', '#f58ac4'))}${box(14, 20, 18, 28, 2, 'none', 'stroke="#fff" stroke-width="1.4"')}</g>`
    + `<g transform="rotate(9 39 31)">${soft('M31 14h16a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H31a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4Z')}${box(27, 14, 24, 34, 4, p('#ffffff', '#e9e4f5'))}${shape(HEART, p('#ff5f8f', '#e0245e'))}</g>`],
  games: ['#8f8bff', '#3a2fc0', (p) => soft(PAD, 2) + shape(PAD, p('#ffffff', '#cfd3ea')) + line('M21 28v9M16.5 32.5h9', '#4b4f6b', 3.6)
    + dot(43, 27.7, 2.2, '#ffd60a') + dot(43, 37.3, 2.2, '#32d74b') + dot(38.2, 32.5, 2.2, '#0a84ff') + dot(47.8, 32.5, 2.2, '#ff453a')],
  settings: ['#e8eaee', '#a3a9b3', (p) => dot(32, 32, 25, p('#5d636e', '#30343b')) + shape(cog(24, 23, 20.5, 15), p('#f4f5f7', '#b4bac4'), 'fill-rule="evenodd"')
    + shape(cog(12, 13.5, 11, 4), p('#fbfbfc', '#aab0ba'), 'fill-rule="evenodd"') + line('M32 17.5v4M44.6 39.3l-3.5-2M19.4 39.3l3.5-2', '#d6dae0', 3)],
  notes: ['#ffffff', '#ececf0', (p) => shape('M0 0h64v18H0Z', p('#ffdc55', '#f9bd12')) + shape('M0 18h64v1.2H0Z', '#c99506', 'opacity=".5"') + line('M5 23.5h54', '#b9bac0', 1.6, 'stroke-dasharray="0 4"') + line('M10 33h44M10 42h44M10 51h28', '#cfd0d6', 2)],
  puzzle: ['#5b4636', '#2e2018', (p) => [[11, 11, '#ffd27a', '#f09a2b'], [33, 11, '#8fd6ff', '#2f8fe6'], [11, 33, '#ff9db0', '#e2446b']].map(([x, y, a, b]) => box(x, y + 1.6, 20, 20, 4.5, '#000', 'opacity=".35"') + box(x, y, 20, 20, 4.5, p(a, b)) + box(x + 0.6, y + 0.6, 18.8, 18.8, 4, 'none', 'stroke="#fff" stroke-opacity=".45" stroke-width="1.2"')).join('')
    + box(33, 33, 20, 20, 4.5, '#000', 'opacity=".32"')],
  site: ['#7fd4ff', '#1b78d8', (p) => soft('M32 11a21 21 0 1 0 0 42 21 21 0 1 0 0-42Z') + dot(32, 32, 21, p('#ffffff', '#d7e8f8')) + dot(32, 22.5, 3.2, '#1b78d8') + line('M32 31v12', '#1b78d8', 5)],
  music: ['#ff7d92', '#ec1c4b', (p) => `<g transform="translate(0 2)" opacity=".22">${note('#000')}</g>${note(p('#ffffff', '#ffe0e6')).replace(/stroke="url[^"]*"/, 'stroke="#fff"')}`],
  photos: ['#ffffff', '#dfe4ec', (p) => `<g transform="rotate(-9 28 32)">${box(9, 15, 36, 34, 3, '#000', 'opacity=".18" transform="translate(0 1.8)"')}${box(9, 15, 36, 34, 3, p('#ffffff', '#eceff4'))}${box(12, 18, 30, 23, 1.5, p('#ffb36b', '#d5527f'))}</g>`
    + `<g transform="rotate(7 38 34)">${box(19, 17, 36, 34, 3, '#000', 'opacity=".25" transform="translate(0 1.8)"')}${box(19, 17, 36, 34, 3, p('#ffffff', '#eceff4'))}${box(22, 20, 30, 23, 1.5, p('#58b8ff', '#c9ecff'))}${dot(44, 26, 3, '#ffd84d')}${shape('M22 43v-5l8-8.5 7 7.5 4-4 11 8v2Z', p('#3fbf6a', '#1c8a4a'))}</g>`],
  weather: ['#3b8df0', '#a9dcff', (p) => dot(42, 23, 10.5, p('#ffe45c', '#ffb01f')) + `<path d="${CLOUD}" fill="#0b3f86" opacity=".25" transform="translate(0 2.2)"/>` + shape(CLOUD, p('#ffffff', '#d8e9fa'))],
  clock: ['#3a3d44', '#131417', (p) => dot(32, 33.5, 24, '#000', 'opacity=".4"') + dot(32, 32, 24, p('#ffffff', '#dfe3e9')) + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<path d="M32 10.5v${a % 90 ? 2.5 : 4.5}" stroke="#30343b" stroke-width="2" stroke-linecap="round" transform="rotate(${a} 32 32)"/>`).join('')
    + line('M32 32V18M32 32l9 5.5', '#1b1d21', 3) + line('M32 38V13.5', '#ff9500', 1.4) + dot(32, 32, 2.4, '#ff9500')],
  calendar: ['#ffffff', '#e9ebf0', (p) => shape('M0 0h64v19H0Z', p('#ff6158', '#e0332b')) + digit(TODAY.day, 32, 14.5, 10.5, '#fff') + digit(TODAY.date, 32, 50.5, 31, '#26282d')],
  calculator: ['#55585f', '#232529', (p) => box(10, 9, 44, 12, 3, p('#cfe3cf', '#a9c6ab')) + line('M43 12.5v5M48 12.5v5', '#33473a', 2.2)
    + [29, 39.5, 50].flatMap((y) => [[10, 0], [21.5, 0], [33, 0], [44.5, 1]].map(([x, hot]) => box(x, y - 3.4, 9.5, 8.5, 2.4, '#000', 'opacity=".35"') + box(x, y - 4.4, 9.5, 8.5, 2.4, hot ? p('#ffb340', '#f08a00') : p('#f3f4f6', '#c5c9d0')))).join('')],
  paint: ['#fff6e6', '#eacfa6', (p) => soft(PALETTE, 2) + shape(PALETTE, p('#c58a55', '#8d5527')) + PAINTS.map(([x, y], i) => dot(x, y + 0.8, 3.8, '#000', 'opacity=".2"') + dot(x, y, 3.8, ['#ff453a', '#ffd60a', '#32d74b', '#0a84ff'][i])).join('')
    + line('M54 12 40.5 31', '#000', 4, 'opacity=".2" transform="translate(0 1.8)"') + line('M54 12 43 27.5', '#e9b44c', 4) + line('M43.5 27 40 32', '#5e5ce6', 5)],
  tiles: ['#d9c7ae', '#a68f74', (p) => [[10.5, 10.5, 2, '#fff7ea', '#ead9bd', '#776e65'], [33, 10.5, 0, '#ffc27a', '#f39a4a', '#fff'], [10.5, 33, 4, '#ff9a6b', '#ee6a3c', '#fff'], [33, 33, 8, '#ffe07a', '#edbb2c', '#fff']].map(([x, y, n, a, b, c]) => box(x, y + 1.6, 20.5, 20.5, 4.5, '#000', 'opacity=".22"') + box(x, y, 20.5, 20.5, 4.5, p(a, b)) + digit(n, x + 10.25, y + 15.6, 15, c)).join('')],
  phone: ['#7ef0dc', '#0a857a', (p) => soft('M25 8h14a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H25a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6Z') + box(19, 8, 26, 48, 6.5, p('#5a5f68', '#1c1e22')) + box(21, 10, 22, 44, 4.8, p('#ffb36b', '#7a3fd0')) + box(28, 12.2, 8, 2.4, 1.2, '#0b0b0d')
    + [24, 30, 36].map((x) => box(x, 46.5, 4, 4, 1.2, '#fff', 'opacity=".9"')).join('')],
};
const macBin = (p, full) => `<ellipse cx="32" cy="58.5" rx="17" ry="2.5" fill="#000" opacity=".22"/>${shape('M12 12h40l-4.2 42.5a4.5 4.5 0 0 1-4.5 4H20.7a4.5 4.5 0 0 1-4.5-4Z', p('#eef1f5', '#b9c0ca'), 'opacity=".5"')}`
  + (full ? shape('m14 13 6-7 9 3 6-6 9 5 5-1 1.5 7-3 12-9 3-9-2-10 3-5-5Z', p('#ffffff', '#d5dae2')) + line('m20 6 4 9 5-6 5 8 10-9M17 22l8-4 8 6 9-7', '#aab2be', 1.2) : shape('M13.5 13h37l-.5 4.5c-12 2.3-24 2.3-36 0Z', '#5f6773', 'opacity=".45"'))
  + shape('M12 12h40l-4.2 42.5a4.5 4.5 0 0 1-4.5 4H20.7a4.5 4.5 0 0 1-4.5-4Z', p('#ffffff', '#c3cad4'), 'opacity=".62"')
  + line('m20.5 20 2.6 33M28.2 21l1 32.5M35.8 21l-1 32.5M43.5 20l-2.6 33', '#8c95a3', 1.3, 'opacity=".75"') + box(10, 9.5, 44, 4.5, 2.25, p('#ffffff', '#c4cbd5')) + line('M12 13.7h40', '#8c95a3', 0.8, 'opacity=".6"');
function macIcon(name, p) {
  if (name === 'trash' || name === 'trashfull') return macBin(p, name === 'trashfull');
  const [a, b, art] = MAC[name];
  const clip = p.clip(SQUIRCLE);
  return `<g transform="translate(3 2) scale(.90625)">${shape(SQUIRCLE, '#000', 'opacity=".14" transform="translate(-.6 2.2) scale(1.019)"')}${shape(SQUIRCLE, '#000', 'opacity=".2" transform="translate(0 1.2)"')}`
    + `<g clip-path="${clip}">${shape('M0 0h64v64H0Z', p(a, b))}${art(p)}</g>${shape(SQUIRCLE, 'none', 'stroke="#fff" stroke-opacity=".28" transform="translate(.5 .5) scale(.984)"')}</g>`;
}

// ── Windows ──────────────────────────────
const winPage = (p, a, b) => shape('M15 4h22l15 15v36a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5Z', p(a, b, 'd')) + shape('M37 4l15 15H41a4 4 0 0 1-4-4Z', '#fff', 'opacity=".5"');
const winBin = (p, full) => (full ? shape('m15 15 9-11 10 5-2 9Z', p('#ffffff', '#cfe6f7')) + shape('m30 15 10-10 9 6-2 8Z', p('#e8f4fc', '#a9d3ef')) : '')
  + shape('M11 14h42l-4.6 41.5a5 5 0 0 1-5 4.5H20.6a5 5 0 0 1-5-4.5Z', p('#d3ecfb', '#6db3e2', 'd'), 'opacity=".92"') + shape('M32 14h21l-4.6 41.5a5 5 0 0 1-5 4.5H32Z', '#2f86c6', 'opacity=".22"')
  + box(8, 11, 48, 6, 3, p('#f4fbff', '#a5d3f0'))
  + line('M26.5 33.5 32 25l5.5 8.5M40.5 38l3 6.5h-9M29.5 44.5h-9l3.2-6.5', '#0f5f9e', 3.2);
const WINDOWS = {
  launchpad: (p) => [[6, 6], [33.5, 6], [6, 33.5], [33.5, 33.5]].map(([x, y]) => box(x, y, 24.5, 24.5, 3.5, p('#4cc2ff', '#0067c0', 'd'))).join(''),
  readme: (p) => winPage(p, '#5fd0ff', '#0f6cbd') + line('M19 31h24M19 40h24M19 49h14', '#fff', 3.6),
  about: (p) => shape('M8 52c0-10.5 9.5-16 24-16s24 5.5 24 16c0 4.5-3.5 7-7.5 7h-33C11.5 59 8 56.5 8 52Z', p('#ff8f5a', '#c2185b', 'd')) + dot(32, 19, 14, p('#ffc27a', '#f2682e', 'd')),
  experience: (p) => line('M23 17v-4.5A4.5 4.5 0 0 1 27.5 8h9a4.5 4.5 0 0 1 4.5 4.5V17', '#7a4a21', 4.4) + box(4, 16, 56, 41, 6, p('#a9662f', '#6a3410', 'd')) + shape('M4 22a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v10c-8.5 4-17.8 6-28 6S12.5 36 4 32Z', p('#e8a65b', '#b56d2b', 'd')) + box(27, 33, 10, 10, 2.5, p('#ffe49a', '#f0b429')),
  projects: (p) => shape('M4 14a5 5 0 0 1 5-5h13.5a5 5 0 0 1 3.5 1.5L31 15h24a5 5 0 0 1 5 5v16H4Z', p('#f0a818', '#d98a00')) + shape('M4 25a5 5 0 0 1 5-5h46a5 5 0 0 1 5 5v25a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z', p('#ffe28a', '#fbbc2e')) + shape('M4 50h56a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z', '#d98a00', 'opacity=".45"'),
  skills: (p) => [[45, '#8a5cf0', '#4a1fb0'], [32, '#b07cff', '#7a3fe0'], [19, '#e6ccff', '#b98aff']].map(([y, a, b]) => shape(`M32 ${y - 13} 58 ${y} 32 ${y + 13} 6 ${y}Z`, p(a, b, 'd'), `stroke="${b}" stroke-width="2.4" stroke-linejoin="round"`)).join(''),
  contact: (p) => box(4, 11, 56, 43, 6, p('#1f86d8', '#0a4f9c', 'd')) + shape('M4 48V24l28 18 28-18v24a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6Z', p('#50b8f5', '#1a77cf')) + shape('M4 17a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v5L35 38.2a5.5 5.5 0 0 1-6 0L4 22Z', p('#c4ebff', '#6cc5f7')),
  resume: (p) => winPage(p, '#ffffff', '#d9dee6') + dot(23, 18, 4.2, '#8a95a5') + shape('M15.8 30c0-4 3.1-6 7.2-6s7.2 2 7.2 6Z', '#8a95a5') + line('M17 37h28', '#b3bcc9', 2.8) + box(4, 42, 38, 14, 3.5, p('#f25a4f', '#b71c1c', 'd')) + line('M11.5 52.5v-7h2.6a2.1 2.1 0 0 1 0 4.2h-2.6M20.5 45.5v7h1.4a3.5 3.5 0 0 0 0-7ZM30.5 52.5v-7h4.2M30.5 49h3.6', '#fff', 1.9),
  linkedin: (p) => box(5, 5, 54, 54, 7, p('#2a8ae6', '#0a5cb0', 'd')) + LINKEDIN.replace('FILL', '#fff'),
  github: (p) => dot(32, 32, 28, p('#4a5059', '#16191d', 'd')) + GITHUB.replace('FILL', '#fff').replace('11.6 12', '14 14.5').replace('1.7', '1.5'),
  terminal: (p) => box(4, 8, 56, 48, 6, p('#4a4f57', '#1b1d21', 'd')) + shape('M4 14a6 6 0 0 1 6-6h44a6 6 0 0 1 6 6v4H4Z', p('#c5cbd4', '#949ba7')) + line('m14 28 9 8-9 8', '#fff', 4.4) + line('M29 46h15', '#4cc2ff', 4.4),
  snake: (p) => line('M11 52h22a9.5 9.5 0 0 0 0-19h-6a9.5 9.5 0 0 1 0-19h21', p('#a6e35a', '#128a3e', 'u'), 13) + dot(48, 11.5, 2.8, '#fff') + dot(49, 11.5, 1.4, '#0b3d1c') + dot(52, 50, 7.5, p('#ff7a66', '#c81e1e', 'd')) + line('M52 43c.2-2.5 1.7-4 4-4.3', '#2f9e44', 2.6),
  memory: (p) => box(9, 10, 30, 44, 5, p('#b98aff', '#6a32d0', 'd'), 'transform="rotate(-12 24 32)"') + `<g transform="rotate(9 41 32)">${box(25, 9, 31, 45, 5, p('#ffffff', '#e3dcf5', 'd'))}<g transform="translate(-13.8 -9.5) scale(1.39)">${shape(HEART, p('#ff6f9f', '#d01258', 'd'))}</g></g>`,
  games: (p) => `<g transform="translate(-6.8 -8) scale(1.215)">${shape(PAD, p('#5ed16a', '#0c7a28', 'd'))}${line('M21 28v9M16.5 32.5h9', '#fff', 3.4)}${dot(40.5, 35, 2.7, '#fff')}${dot(46, 30, 2.7, '#fff')}</g>`,
  settings: (p) => shape(cog(8, 29, 22, 10), p('#9fb0c3', '#4b5b70', 'd'), `fill-rule="evenodd" stroke="#6d7e93" stroke-width="1.5" stroke-linejoin="round"`) + shape('M32 19a13 13 0 1 0 0 26 13 13 0 1 0 0-26ZM32 24a8 8 0 1 1 0 16 8 8 0 1 1 0-16Z', p('#4cc2ff', '#0067c0', 'd'), 'fill-rule="evenodd"'),
  notes: (p) => shape('M12 5h40a5 5 0 0 1 5 5v31L41 59H12a5 5 0 0 1-5-5V10a5 5 0 0 1 5-5Z', p('#ffe680', '#ffc61a', 'd')) + shape('M57 41 41 59V46a5 5 0 0 1 5-5Z', p('#e8a800', '#c98a00', 'd')) + line('M17 20h30M17 30h30M17 40h15', '#8a5f00', 3.6),
  puzzle: (p) => box(5, 5, 25.5, 25.5, 5, p('#ff9d5c', '#e0480f', 'd')) + box(33.5, 5, 25.5, 25.5, 5, p('#5fd0ff', '#0f6cbd', 'd')) + box(5, 33.5, 25.5, 25.5, 5, p('#8be08f', '#178a3a', 'd')) + box(35, 35, 22.5, 22.5, 4.5, '#8a95a5', 'fill-opacity=".25" stroke="#8a95a5" stroke-width="2.4" stroke-dasharray="4.5 3.5"'),
  site: (p) => dot(32, 32, 28, p('#4cc2ff', '#0058b0', 'd')) + dot(32, 19, 4, '#fff') + line('M32 30v17', '#fff', 6.4),
  music: (p) => `<g transform="translate(-9.5 -6.5) scale(1.27)">${line('M25.5 44V19.5l20-4.5v25', '#e8265f', 5) + line('M25.5 22l20-4.5', '#ff7d9c', 5)}${dot(20.8, 44.5, 6.4, p('#ff8fab', '#c2104c', 'd'))}${dot(40.8, 40.5, 6.4, p('#ff8fab', '#c2104c', 'd'))}</g>`,
  photos: (p) => box(4, 9, 56, 46, 7, p('#4cc2ff', '#0a5fb8', 'd')) + dot(45, 21, 5.5, '#ffe07a') + shape('M4 48v-6l14.5-15a4 4 0 0 1 5.8 0L51 55H11a7 7 0 0 1-7-7Z', p('#9be7ff', '#2a9ae0', 'd')) + shape('M31 55 44 40.5a4 4 0 0 1 6 0L60 51a7 7 0 0 1-7 4Z', p('#ffffff', '#b7e3fb', 'd')),
  weather: (p) => dot(43, 22, 15, p('#ffe46b', '#ff9d0a', 'd')) + `<g transform="translate(-8.5 -7) scale(1.31)">${shape(CLOUD, p('#ffffff', '#a9cdef', 'd'))}</g>`,
  clock: (p) => dot(32, 32, 28, p('#5b6b80', '#273142', 'd')) + dot(32, 32, 22.5, p('#ffffff', '#d5dee9', 'd')) + line('M32 17v15l10 6', '#1f2a38', 4.2) + dot(32, 32, 3, '#0f6cbd'),
  calendar: (p) => box(5, 7, 54, 52, 7, p('#ffffff', '#dbe6f3', 'd')) + shape('M5 14a7 7 0 0 1 7-7h40a7 7 0 0 1 7 7v7H5Z', p('#3aa0f0', '#0a5cb0', 'd')) + [32, 41, 50].flatMap((y, r) => [16, 26.5, 37.5, 48].map((x, c) => box(x - 3.3, y - 3.3, 6.6, 6.6, 1.6, r === 1 && c === 2 ? '#e8265f' : '#4a90d6', r === 1 && c === 2 ? '' : 'opacity=".75"'))).join(''),
  calculator: (p) => box(9, 3, 46, 58, 7, p('#6b7787', '#2c3541', 'd')) + box(15, 9, 34, 12, 2.5, p('#d6f0ff', '#8fcdf2', 'd')) + [30, 41, 52].flatMap((y) => [19.5, 32, 44.5].map((x) => box(x - 4.5, y - 4, 9, 8, 2, x > 40 ? p('#4cc2ff', '#0067c0', 'd') : '#eef2f7'))).join(''),
  paint: (p) => `<g transform="translate(-9 -9.5) scale(1.29)">${shape(PALETTE, p('#ffe0b8', '#e09a50', 'd'))}${PAINTS.map(([x, y], i) => dot(x, y, 3.9, ['#e8265f', '#ffb400', '#22a447', '#0f7bdc'][i])).join('')}</g>` + line('M58 7 41 31', '#0f6cbd', 6) + line('M41.5 30.5 38 37', '#ff9d0a', 6.5),
  tiles: (p) => [[4, 4, 2, '#ffe9c4', '#f0c98a', '#7a5326'], [33.5, 4, 0, '#ffb26b', '#ee7a22', '#fff'], [4, 33.5, 4, '#ff8a6b', '#d9412a', '#fff'], [33.5, 33.5, 8, '#ffdc5e', '#eda900', '#fff']].map(([x, y, n, a, b, c]) => box(x, y, 26.5, 26.5, 5, p(a, b, 'd')) + digit(n, x + 13.25, y + 20.3, 20, c)).join(''),
  trash: (p) => winBin(p, false),
  trashfull: (p) => winBin(p, true),
  phone: (p) => box(14, 3, 36, 58, 7, p('#5b6675', '#232a33', 'd')) + box(18, 7, 28, 50, 3.5, p('#5fe0d0', '#0b7fa8', 'd')) + line('M28 52.5h8', '#fff', 2.6),
};

// ── Which look is in use ─────────────────
// Phones follow html[data-phone], computers html[data-os] (both set by Settings).
const iconPhoneMedia = matchMedia('(max-width: 760px), (max-height: 500px) and (hover: none)');
function iconStyle() {
  const d = document.documentElement.dataset;
  if (iconPhoneMedia.matches) return d.phone === 'android' ? 'android' : 'ios';
  return d.os === 'windows' ? 'windows' : 'mac';
}

// ── Drawing ──────────────────────────────
// p(from, to, direction) makes a gradient and returns the fill that uses it.
// Every copy of an icon gets its own ids, so hiding one never breaks another.
let paintId = 0;
function svgIcon(key, viewBox, draw) {
  let defs = '';
  const p = (from, to, dir = 'v') => {
    const id = `ic${paintId++}`;
    const [x1, y1, x2, y2] = { v: [0, 0, 0, 1], u: [0, 1, 0, 0], d: [0, 0, 1, 1] }[dir];
    defs += `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;
    return `url(#${id})`;
  };
  p.clip = (d) => {
    const id = `ic${paintId++}`;
    defs += `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
    return `url(#${id})`;
  };
  const art = draw(p);
  return `<svg viewBox="${viewBox}" data-ic="${key}" aria-hidden="true"><defs>${defs}</defs>${art}</svg>`;
}

function appIcon(name) {
  const style = iconStyle();
  return svgIcon(name, '0 0 64 64', (p) => {
    if (style === 'windows') return WINDOWS[name](p);
    if (style === 'android') return androidIcon(name);
    return style === 'ios' ? iosIcon(name, p) : macIcon(name, p);
  });
}

// Folders and files inside windows: [back, front from top to bottom]
const FOLDERS = {
  mac: ['#2b8be0', '#8bd0ff', '#4aa5f3'],
  ios: ['#38a3f5', '#86d0ff', '#5bb8fb'],
  windows: ['#e09a10', '#ffe28a', '#fbbc2e'],
  android: ['#5b8def', '#8ab4f8', '#8ab4f8'],
};
function folderIcon() {
  const style = iconStyle();
  const [back, a, b] = FOLDERS[style];
  return svgIcon('folder', '0 0 64 54', (p) => shape('M2 7a5 5 0 0 1 5-5h14.5a5 5 0 0 1 3.5 1.5L29.5 8H57a5 5 0 0 1 5 5v18H2Z', back)
    + shape('M2 19a5 5 0 0 1 5-5h50a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5Z', p(a, b))
    + (style === 'android' ? '' : line('M7 14.7h50', '#fff', 1.2, 'opacity=".6"')));
}

// page, folded corner, details
const FILES = {
  mac: ['#ffffff', '#e9ebef', '#cdd2da', '#a3abb8'],
  ios: ['#ffffff', '#f2f2f7', '#d1d1d6', '#aeaeb2'],
  windows: ['#ffffff', '#dfe7f1', '#b7c6d9', '#2b88d8'],
  android: ['#8ab4f8', '#8ab4f8', '#c6dafc', '#ffffff'],
};
function fileIcon(kind) {
  const [a, b, fold, ink] = FILES[iconStyle()];
  return svgIcon(`file:${kind}`, '0 0 64 64', (p) => shape('M17 5h20l15 15v35a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4Z', p(a, b)) + shape('M37 5l15 15H41a4 4 0 0 1-4-4Z', fold)
    + (kind === 'zip' ? line('M27 7v28', ink, 4, 'stroke-dasharray="0 6"') + line('M31 10v24', ink, 4, 'stroke-dasharray="0 6"') + box(24, 37, 10, 13, 3, ink) + box(27, 43, 4, 4, 1, a) : line('M21 29h22M21 36h22M21 43h22M21 50h13', ink, 2.6)));
}

// ── Following the style ──────────────────
// Changing the window or phone style in Settings redraws every icon on the page.
let drawnStyle = iconStyle();
function redrawIcons() {
  if (iconStyle() === drawnStyle) return;
  drawnStyle = iconStyle();
  document.querySelectorAll('svg[data-ic]').forEach((el) => {
    const key = el.dataset.ic;
    if (key === 'folder') el.outerHTML = folderIcon();
    else if (key.startsWith('file:')) el.outerHTML = fileIcon(key.slice(5));
    else el.outerHTML = appIcon(key);
  });
}
new MutationObserver(redrawIcons).observe(document.documentElement, { attributes: true, attributeFilter: ['data-os', 'data-phone'] });
iconPhoneMedia.addEventListener('change', redrawIcons);

return { appIcon, folderIcon, fileIcon };
})();
