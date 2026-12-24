/* ─────────────────────────────────────────
   Music: the songs
   There are no audio files. Each song is a small recipe (tempo, scale, chords,
   instruments) and the same recipe always plays the same tune.
   ───────────────────────────────────────── */

// chords are steps of the scale (0 = home). feel: which instruments play.
const SONGS = [
  { title: 'Himalayan Dawn', mood: 'Calm · flute and strings', bpm: 72, key: 57, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], seed: 11, bars: 32, lead: 'flute', drums: '', pad: 0.9, art: ['#ffb36b', '#d5527f', '#4a2c7a'], shape: 'peaks' },
  { title: 'Momo Time', mood: 'Happy · bouncy plucks', bpm: 112, key: 60, scale: [0, 2, 4, 5, 7, 9, 11], chords: [[0, 4, 7], [-5, -1, 2], [-3, 0, 4], [-7, -3, 0]], seed: 24, bars: 48, lead: 'pluck', drums: 'pop', pad: 0.35, art: ['#ffe08a', '#ff8f5a', '#e5386d'], shape: 'suns' },
  { title: 'Kathmandu Rain', mood: 'Lo-fi · soft keys and rain', bpm: 78, key: 53, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [2, 5, 9, 12], [-5, -1, 2, 5]], seed: 7, bars: 36, lead: 'keys', drums: 'lofi', pad: 0.4, rain: true, art: ['#7fb5d5', '#3b5b8c', '#1b2447'], shape: 'rain' },
  { title: 'Neon Thamel', mood: 'Synthwave · night drive', bpm: 100, key: 57, scale: [0, 3, 5, 7, 10], chords: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], seed: 42, bars: 48, lead: 'synth', drums: 'drive', pad: 0.6, arp: true, art: ['#ff5fc4', '#7a3bff', '#120b3a'], shape: 'grid' },
  { title: 'Phewa Lake', mood: 'Ambient · floating bells', bpm: 60, key: 62, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 9], [-5, 0, 4], [-7, 0, 5], [-3, 2, 7]], seed: 3, bars: 28, lead: 'bell', drums: '', pad: 1, art: ['#9ff0e0', '#2f9fb5', '#123a5e'], shape: 'waves' },
  { title: 'Compile & Chill', mood: 'Lo-fi · focus beats', bpm: 84, key: 55, scale: [0, 2, 3, 7, 9], chords: [[0, 3, 7, 10], [5, 8, 12, 15], [-2, 2, 5, 9], [3, 7, 10, 14]], seed: 19, bars: 40, lead: 'keys', drums: 'lofi', pad: 0.3, art: ['#b7f0a0', '#2f9e6b', '#123329'], shape: 'code' },
  { title: 'Dashain Kites', mood: 'Festive · quick and bright', bpm: 124, key: 62, scale: [0, 2, 4, 7, 9], chords: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], seed: 31, bars: 52, lead: 'pluck', drums: 'folk', pad: 0.3, art: ['#8fd6ff', '#4b8bf5', '#e5386d'], shape: 'kites' },
];
const songSeconds = (s) => (s.bars * 4 * 60) / s.bpm;
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// cover art, drawn from the song's own colours
function songCover(s) {
  const [a, b, c] = s.art;
  const id = `cv${s.seed}`;
  const shapes = {
    peaks: `<circle cx="70" cy="42" r="13" fill="#fff" opacity=".85"/><path d="M0 78 24 48l14 15 20-27 42 44v20H0Z" fill="${c}" opacity=".75"/><path d="m58 36 10 11-6 2-5-3-6 1Z" fill="#fff" opacity=".8"/><path d="M0 90 30 68l22 14 20-12 28 20v10H0Z" fill="${c}"/>`,
    suns: [[50, 50, 40], [50, 50, 28], [50, 50, 16]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${['#fff', a, c][i]}" opacity="${[0.25, 0.8, 1][i]}"/>`).join(''),
    rain: `${[12, 28, 44, 60, 76, 92].map((x, i) => `<path d="M${x} ${10 + (i % 3) * 14}l-6 18M${x} ${54 + (i % 2) * 12}l-6 18" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>`).join('')}<path d="M0 86c18-7 32 6 50 0s32-6 50 0v14H0Z" fill="${c}"/>`,
    grid: `<circle cx="50" cy="42" r="23" fill="${a}"/><path d="M24 40h52M24 47h52M26 54h48" stroke="${c}" stroke-width="2.5"/><path d="M0 66h100v34H0Z" fill="${c}"/><path d="M0 74h100M0 85h100M50 66v34M36 66 14 100M64 66l22 34M20 66-20 100M80 66l40 34" stroke="${a}" stroke-width="1"/>`,
    waves: `<circle cx="50" cy="34" r="14" fill="#fff" opacity=".8"/>${[56, 68, 80].map((y, i) => `<path d="M0 ${y}c14-8 22 8 36 0s22-8 36 0 18 6 28 0v50H0Z" fill="${c}" opacity="${0.35 + i * 0.25}"/>`).join('')}`,
    code: `<path d="M36 30 16 50l20 20M64 30l20 20-20 20M56 22 44 78" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`,
    kites: `<path d="m34 14 18 20-14 24-20-20Z" fill="#fff"/><path d="m34 14 4 44M18 38l34-4" stroke="${b}" stroke-width="1.5"/><path d="M38 58c8 8-4 14 6 22s2 12 8 18" fill="none" stroke="#fff" stroke-width="2"/><path d="m74 34 11 13-9 15-12-13Z" fill="${c}"/><path d="M76 62c5 6-3 9 3 15s1 9 4 13" fill="none" stroke="${c}" stroke-width="2"/>`,
  };
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100" height="100" fill="url(#${id})"/>${shapes[s.shape]}</svg>`;
}
