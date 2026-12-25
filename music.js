/* ─────────────────────────────────────────
   Music: Jeevan's Spotify playlist, played by Spotify's own player.
   The list comes from api/songs.js, which reads the playlist as it is now. songs.js is a
   saved copy for when that fails. Spotify plays a preview, or the whole song for visitors who
   are signed in to their own account. No login, keys or tokens are used here, and
   nothing loads from Spotify until Music is opened.

   Music is the remote control: the window, menus, Spotlight and Terminal all use it.
   The player sits in the window, so playing a song opens the window first.
   ───────────────────────────────────────── */
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

const Music = (() => {
  const M = {
    index: 0,
    playing: false,
    get song() { return SONGS[M.index]; },
  };
  const listeners = new Set();
  M.onChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
  const changed = () => listeners.forEach((fn) => fn());

  // random order: every song comes up once before any repeats
  let bag = [];
  let past = [];
  const draw = () => {
    if (!bag.length) {
      bag = SONGS.map((_, i) => i).filter((i) => i !== M.index);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
    }
    return bag.pop();
  };
  const anySong = () => Math.floor(Math.random() * SONGS.length);
  M.index = anySong();

  // the playlist as it is now. While Music is open the list stays put, and changes when it closes.
  let fresh = null;
  const useFresh = () => {
    if (!fresh) return;
    SONGS.splice(0, SONGS.length, ...fresh);
    fresh = null;
    bag = [];
    past = [];
    M.index = anySong();
  };
  fetch('/api/songs')
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`songs: ${r.status}`))))
    .then((songs) => {
      if (!Array.isArray(songs) || !songs.length) return;
      fresh = songs;
      if (!open.has('music')) useFresh();
    })
    .catch(() => {}); // the saved list is already there

  // ── Spotify's player ──
  let api = null; // a promise for Spotify's script, asked for once
  const loadApi = () => {
    api ||= new Promise((resolve, reject) => {
      const s = document.createElement('script');
      window.onSpotifyIframeApiReady = resolve;
      s.src = 'https://open.spotify.com/embed/iframe-api/v1';
      s.async = true;
      s.onerror = () => { s.remove(); reject(new Error('Spotify did not load')); };
      document.head.appendChild(s);
    }).catch((e) => { api = null; throw e; });
    return api;
  };
  const uri = () => `spotify:track:${M.song.id}`;
  let player = null;
  let ready = false;
  let wanted = false; // play as soon as the player is ready
  let last = ''; // the song before this one
  let heard = 0; // how far the current song has got, in ms
  let visit = 0; // changes when the window closes, so late answers are ignored

  function update({ data }) {
    if (last && data.playingURI === last) return; // still about the song before
    const ended = heard > 0 && data.duration > 0 && (data.position >= data.duration || (data.isPaused && data.position === 0 && heard > data.duration - 2500));
    if (ended) { heard = 0; M.next(); return; }
    heard = data.position;
    const playing = !data.isPaused;
    if (playing !== M.playing) { M.playing = playing; changed(); }
  }
  // the window hands over the element to put the player in
  M.attach = async (el) => {
    const mine = ++visit;
    const Spotify = await loadApi();
    if (mine !== visit) return;
    Spotify.createController(el, { uri: uri(), width: '100%', height: 352, theme: 'dark' }, (c) => {
      if (mine !== visit) { c.destroy(); return; }
      player = c;
      c.addListener('ready', () => {
        if (mine !== visit || ready) return;
        ready = true;
        if (wanted) c.play();
        wanted = false;
      });
      c.addListener('playback_update', (e) => { if (mine === visit) update(e); });
    });
  };
  M.detach = () => {
    visit++;
    player?.destroy();
    player = null;
    ready = false;
    wanted = false;
    heard = 0;
    last = '';
    M.playing = false;
    M.index = draw(); // the next visit starts somewhere else
    useFresh();
    changed();
  };

  const load = (i) => {
    last = player && i !== M.index ? uri() : '';
    M.index = i;
    heard = 0;
    bag = bag.filter((n) => n !== i);
    if (player) player.loadUri(uri());
    changed();
  };
  const start = () => {
    if (!open.has('music')) openApp('music');
    if (ready) player.play(); else wanted = true;
  };
  M.play = (i = M.index) => {
    if (i !== M.index) { past.push(M.index); load(i); }
    start();
  };
  M.pause = () => { wanted = false; if (player && M.playing) player.pause(); };
  M.toggle = () => { if (M.playing) M.pause(); else if (heard > 0 && ready) player.resume(); else M.play(); };
  M.next = () => M.play(draw());
  M.prev = () => { if (past.length) { load(past.pop()); start(); } else if (ready) { player.seek(0); start(); } };

  // three friendly notes, for the timer
  let ac = null;
  M.chime = () => {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    const tone = (midi, at, len, vol) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(vol, at + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(g).connect(ac.destination);
      o.start(at);
      o.stop(at + len + 0.05);
    };
    [72, 76, 79, 84].forEach((m, i) => { tone(m, ac.currentTime + i * 0.16, 0.9, 0.14); tone(m + 12, ac.currentTime + i * 0.16, 0.4, 0.035); });
  };
  return M;
})();

// ── The window ───────────────────────────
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

// ── Now playing, in the menu bar ─────────
const mbMusic = $('#mbMusic');
mbMusic.addEventListener('click', (e) => { e.stopPropagation(); openApp('music'); });
Music.onChange(() => {
  mbMusic.hidden = !Music.playing;
  mbMusic.setAttribute('aria-label', `Now playing: ${Music.song.title}`);
  $('span', mbMusic).textContent = Music.song.title;
});
