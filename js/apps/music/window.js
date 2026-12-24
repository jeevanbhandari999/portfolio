/* ─────────────────────────────────────────
   Music: the window
   ───────────────────────────────────────── */

const GLYPH = {
  play: '<path d="M7 4.5v15a1 1 0 0 0 1.5.860l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z"/>',
  pause: '<rect x="5.5" y="4" width="4.5" height="16" rx="1.2"/><rect x="14" y="4" width="4.5" height="16" rx="1.2"/>',
  next: '<path d="M4 6v12a1 1 0 0 0 1.55.830L14 13v5a1 1 0 0 0 1.55.830l8-6a1 1 0 0 0 0-1.66l-8-6A1 1 0 0 0 14 6v5L5.55 5.17A1 1 0 0 0 4 6Z" transform="translate(-1.5)"/>',
  shuffle: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c1.8 0 3-1.2 4-2.9M13.5 9.9c1-1.7 2.2-2.9 4-2.9H21M18.5 4 21.5 7l-3 3M18.5 14l3 3-3 3"/>',
  repeat: '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 12V10a4 4 0 0 1 4-4h12M17 3l3 3-3 3M20 12v2a4 4 0 0 1-4 4H4M7 21l-3-3 3-3"/>',
  heart: '<path fill="var(--heart, none)" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M12 20S3.5 15 3.5 9A4.7 4.7 0 0 1 12 6.3 4.7 4.7 0 0 1 20.5 9C20.5 15 12 20 12 20Z"/>',
  volume: '<path d="M4 9.5v5h3.5L12 19V5L7.5 9.5Z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  left: '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m14.5 5-7 7 7 7"/>',
};
const glyph = (name) => `<svg class="gl" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${GLYPH[name]}</svg>`;
const fillRange = (r) => r.style.setProperty('--fill', `${((r.value - r.min) / (r.max - r.min)) * 100}%`);

APP_INIT.music = (win) => {
  const list = $('.mu-list ol', win);
  const [seek, vol] = [$('.mu-seek input', win), $('.mu-vol input', win)];
  const canvas = $('.mu-viz', win);
  const g = canvas.getContext('2d');
  const btn = (c) => $(`.mu-${c}`, win);
  btn('shuffle').innerHTML = glyph('shuffle');
  btn('repeat').innerHTML = glyph('repeat');
  btn('next').innerHTML = glyph('next');
  btn('prev').innerHTML = glyph('next');
  btn('fav').innerHTML = glyph('heart');
  $('.mu-vol i', win).innerHTML = glyph('volume');
  list.innerHTML = SONGS.map((s, i) => `<li><button data-song="${i}"><i class="mu-thumb">${songCover(s)}</i><span><b>${esc(s.title)}</b><small>${esc(s.mood)}</small></span><em></em></button></li>`).join('');

  let shown = -1;
  let dragging = false;
  let raf = 0;
  const sync = () => {
    const s = Music.song;
    if (shown !== Music.index) {
      shown = Music.index;
      $('.mu-cover', win).innerHTML = songCover(s);
      $('.mu-title h2', win).textContent = s.title;
      $('.mu-title p', win).textContent = s.mood;
      $('.mu-len', win).textContent = mmss(Music.length());
      $('.mu', win).style.setProperty('--c1', s.art[0]);
      $('.mu', win).style.setProperty('--c2', s.art[1]);
    }
    list.querySelectorAll('button').forEach((b, i) => {
      if (i === Music.index) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      $('em', b).innerHTML = i === Music.index && Music.playing ? '<i class="eq"><b></b><b></b><b></b></i>' : Music.favs.has(i) ? '♥' : mmss(songSeconds(SONGS[i]));
    });
    $('.mu', win).classList.toggle('playing', Music.playing);
    btn('play').innerHTML = glyph(Music.playing ? 'pause' : 'play');
    btn('play').setAttribute('aria-label', Music.playing ? 'Pause' : 'Play');
    btn('shuffle').setAttribute('aria-pressed', Music.shuffle);
    btn('repeat').setAttribute('aria-pressed', Music.repeat);
    btn('fav').setAttribute('aria-pressed', Music.favs.has(Music.index));
    vol.value = Music.volume;
    fillRange(vol);
    tickTime();
    cancelAnimationFrame(raf);
    draw();
  };
  const tickTime = () => {
    if (dragging) return;
    const t = Math.min(Music.time(), Music.length());
    seek.value = (t / Music.length()) * 1000;
    fillRange(seek);
    $('.mu-at', win).textContent = mmss(t);
  };
  const bins = new Uint8Array(128);
  function draw() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    if (Music.playing && Music.analyser) Music.analyser.getByteFrequencyData(bins); else bins.fill(0);
    const n = Math.max(12, Math.floor(w / 9));
    const paint = g.createLinearGradient(0, h, 0, 0);
    paint.addColorStop(0, Music.song.art[1]);
    paint.addColorStop(1, Music.song.art[0]);
    g.fillStyle = paint;
    for (let i = 0; i < n; i++) {
      const v = bins[Math.floor((i / n) ** 1.5 * 88) + 1] / 255;
      const bh = Math.max(3, v * h);
      g.beginPath();
      g.roundRect(i * (w / n) + 1.5, (h - bh) / 2, w / n - 3, bh, 3);
      g.fill();
    }
    if (Music.playing) {
      tickTime();
      if (!reducedMotion()) raf = requestAnimationFrame(draw);
    }
  }
  const slow = setInterval(() => { if (Music.playing) tickTime(); }, 500); // the clock keeps up without animation

  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-song]');
    if (!b) return;
    if (+b.dataset.song === Music.index) Music.toggle(); else Music.play(+b.dataset.song);
  });
  btn('play').addEventListener('click', () => Music.toggle());
  btn('next').addEventListener('click', () => Music.next(true));
  btn('prev').addEventListener('click', () => Music.prev());
  btn('shuffle').addEventListener('click', () => Music.set('shuffle', !Music.shuffle));
  btn('repeat').addEventListener('click', () => Music.set('repeat', !Music.repeat));
  btn('fav').addEventListener('click', () => Music.fav(Music.index));
  seek.addEventListener('input', () => { dragging = true; fillRange(seek); $('.mu-at', win).textContent = mmss((seek.value / 1000) * Music.length()); });
  seek.addEventListener('change', () => { dragging = false; Music.seek((seek.value / 1000) * Music.length()); });
  vol.addEventListener('input', () => Music.set('volume', +vol.value));
  win.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input')) return;
    if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); Music.toggle(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); Music.next(true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); Music.prev(); }
  });
  const off = Music.onChange(sync);
  sync();
  return {
    // quitting the app stops the music on a computer; on a phone it plays on, as phones do
    destroy: () => { off(); clearInterval(slow); cancelAnimationFrame(raf); if (!isPhone()) Music.pause(); },
  };
};
