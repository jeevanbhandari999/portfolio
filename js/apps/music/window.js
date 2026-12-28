/* ─────────────────────────────────────────
   Music: the window
   ───────────────────────────────────────── */

const GLYPH = {
  play: '<path d="M7 4.5v15a1 1 0 0 0 1.5.860l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z"/>',
  pause: '<rect x="5.5" y="4" width="4.5" height="16" rx="1.2"/><rect x="14" y="4" width="4.5" height="16" rx="1.2"/>',
  next: '<path d="M4 6v12a1 1 0 0 0 1.55.830L14 13v5a1 1 0 0 0 1.55.830l8-6a1 1 0 0 0 0-1.66l-8-6A1 1 0 0 0 14 6v5L5.55 5.17A1 1 0 0 0 4 6Z" transform="translate(-1.5)"/>',
  heart: '<path fill="var(--heart, none)" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M12 20S3.5 15 3.5 9A4.7 4.7 0 0 1 12 6.3 4.7 4.7 0 0 1 20.5 9C20.5 15 12 20 12 20Z"/>',
  left: '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m14.5 5-7 7 7 7"/>',
};
const glyph = (name) => `<svg class="gl" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${GLYPH[name]}</svg>`;
const fillRange = (r) => r.style.setProperty('--fill', `${((r.value - r.min) / (r.max - r.min)) * 100}%`);

APP_INIT.music = (win) => {
  const list = $('.mu-list ol', win);
  const btn = (c) => $(`.mu-${c}`, win);
  btn('next').innerHTML = glyph('next');
  btn('prev').innerHTML = glyph('next');
  $('.mu-now a', win).href = PLAYLIST_URL;
  list.innerHTML = SONGS.map((s, i) => `<li><button data-song="${i}"><span><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></span><em></em></button></li>`).join('');

  let shown = -1;
  const sync = () => {
    list.querySelectorAll('button').forEach((b, i) => {
      if (i === Music.index) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      $('em', b).innerHTML = i === Music.index && Music.playing ? '<i class="eq"><b></b><b></b><b></b></i>' : mmss(SONGS[i].secs);
    });
    btn('play').innerHTML = glyph(Music.playing ? 'pause' : 'play');
    btn('play').setAttribute('aria-label', Music.playing ? 'Pause' : 'Play');
    if (shown === Music.index) return;
    shown = Music.index;
    if (isPhone()) return; // the player is above the list there, so don't scroll it away
    const row = list.children[shown];
    const box = $('.mu-list', win);
    box.scrollTop = row.offsetTop - box.clientHeight / 2;
  };
  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-song]');
    if (!b) return;
    if (+b.dataset.song === Music.index) Music.toggle(); else Music.play(+b.dataset.song);
  });
  btn('play').addEventListener('click', () => Music.toggle());
  btn('next').addEventListener('click', () => Music.next());
  btn('prev').addEventListener('click', () => Music.prev());
  win.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === ' ' && !e.target.closest('button, a')) { e.preventDefault(); Music.toggle(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); Music.next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); Music.prev(); }
  });

  const off = Music.onChange(sync);
  sync();
  Music.attach($('.mu-frame > div', win)).catch(() => {
    $('.mu-frame', win).innerHTML = '<p class="muted">Spotify didn’t load here. You can still open the playlist below.</p>';
  });
  return { destroy: () => { off(); Music.detach(); } }; // closing the window stops the music
};
