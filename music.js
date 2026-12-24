/* ─────────────────────────────────────────
   Music: original songs, composed and played live with Web Audio.
   There are no audio files. Each song is a small recipe (tempo, scale, chords,
   instruments) and the same recipe always plays the same tune.

   Music is the player: it lives outside the window, so songs keep playing while
   the window is minimised. The window and the menu bar just follow it.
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

const Music = (() => {
  const saved = (() => { try { return JSON.parse(store.get('jb-music') || '{}'); } catch { return {}; } })();
  const M = {
    index: Math.min(SONGS.length - 1, Math.max(0, saved.index | 0)),
    volume: saved.volume ?? 70,
    shuffle: !!saved.shuffle,
    repeat: !!saved.repeat,
    favs: new Set(saved.favs || []),
    playing: false,
    analyser: null,
    get song() { return SONGS[M.index]; },
  };
  const save = () => store.set('jb-music', JSON.stringify({ index: M.index, volume: M.volume, shuffle: M.shuffle, repeat: M.repeat, favs: [...M.favs] }));
  const listeners = new Set();
  M.onChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
  const changed = () => { save(); listeners.forEach((fn) => fn()); };

  // ── The mixing desk ──
  let ac = null;
  let master;
  let echo;
  let hall;
  let hiss;
  function wake() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain();
      master.gain.value = (M.volume / 100) ** 1.6;
      const squeeze = ac.createDynamicsCompressor(); // keeps loud moments from crackling
      M.analyser = ac.createAnalyser();
      M.analyser.fftSize = 256;
      M.analyser.smoothingTimeConstant = 0.82;
      master.connect(squeeze).connect(M.analyser).connect(ac.destination);

      hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const n = hiss.getChannelData(0);
      for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;

      const room = ac.createBuffer(2, ac.sampleRate * 2.4, ac.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = room.getChannelData(ch);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
      }
      hall = ac.createConvolver();
      hall.buffer = room;
      const wet = ac.createGain();
      wet.gain.value = 0.35;
      hall.connect(wet).connect(master);

      echo = ac.createDelay(1);
      const again = ac.createGain();
      again.gain.value = 0.32;
      echo.connect(again).connect(echo);
      again.connect(master);
    }
    if (ac.state !== 'running') ac.resume();
    return ac;
  }

  // ── Instruments ──
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
  // one oscillator with a simple volume shape, sent to `to`
  function tone(to, type, midi, at, len, vol, { attack = 0.005, cut = 0, detune = 0, slide = 0 } = {}) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.value = hz(midi);
    o.detune.value = detune;
    if (slide) o.frequency.exponentialRampToValueAtTime(hz(midi + slide), at + len);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(len, attack + 0.02));
    let from = o;
    if (cut) {
      const f = ac.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = cut;
      from = o.connect(f);
    }
    from.connect(g).connect(to);
    o.start(at);
    o.stop(at + Math.max(len, attack + 0.02) + 0.05);
    return o;
  }
  function puff(to, at, len, vol, type, freq) { // a burst of noise: hats, snares, shakers
    const src = ac.createBufferSource();
    const f = ac.createBiquadFilter();
    const g = ac.createGain();
    src.buffer = hiss;
    f.type = type;
    f.frequency.value = freq;
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    src.connect(f).connect(g).connect(to);
    src.start(at, (at * 7) % 1.5, len + 0.05);
  }
  const LEADS = {
    flute(bus, m, at, len) {
      const o = tone(bus.wet, 'sine', m + 12, at, len * 1.25, 0.17, { attack: 0.09 });
      const v = ac.createOscillator();
      const d = ac.createGain();
      v.frequency.value = 5;
      d.gain.value = 5;
      v.connect(d).connect(o.frequency);
      v.start(at + 0.15);
      v.stop(at + len * 1.25);
      tone(bus.wet, 'triangle', m + 12, at, len, 0.04, { attack: 0.06 });
      puff(bus.wet, at, 0.12, 0.012, 'bandpass', 2600);
    },
    pluck(bus, m, at, len) {
      tone(bus.wet, 'triangle', m + 12, at, Math.min(0.55, len * 1.6), 0.2);
      tone(bus.dry, 'sine', m + 24, at, 0.14, 0.05);
    },
    keys(bus, m, at, len) {
      tone(bus.wet, 'sine', m + 12, at, len * 1.7 + 0.3, 0.17, { attack: 0.008 });
      tone(bus.dry, 'sine', m + 24, at, 0.4, 0.035);
      tone(bus.dry, 'triangle', m + 12, at, 0.25, 0.04, { cut: 1500 });
    },
    synth(bus, m, at, len) {
      tone(bus.wet, 'sawtooth', m + 12, at, len * 1.1, 0.06, { cut: 2400, detune: -7, attack: 0.02 });
      tone(bus.wet, 'sawtooth', m + 12, at, len * 1.1, 0.06, { cut: 2400, detune: 7, attack: 0.02 });
    },
    bell(bus, m, at) {
      tone(bus.wet, 'sine', m + 12, at, 2.6, 0.13);
      tone(bus.wet, 'sine', m + 31, at, 1.4, 0.035);
      tone(bus.wet, 'sine', m + 36, at, 0.7, 0.025);
    },
  };
  const kick = (bus, at, vol = 0.5) => tone(bus.dry, 'sine', 45, at, 0.22, vol, { slide: -20, attack: 0.002 });
  const snare = (bus, at, vol = 0.16) => { puff(bus.dry, at, 0.16, vol, 'bandpass', 1900); tone(bus.dry, 'triangle', 53, at, 0.09, vol * 0.7, { slide: -7 }); };
  const hat = (bus, at, vol = 0.05) => puff(bus.dry, at, 0.045, vol, 'highpass', 7800);
  const drum = (bus, at, m, vol) => tone(bus.dry, 'sine', m, at, 0.2, vol, { slide: -5, attack: 0.002 }); // hand drum
  const BEATS = {
    pop(bus, s, at) { if (s % 8 === 0) kick(bus, at); if (s % 16 === 4 || s % 16 === 12) snare(bus, at); if (s % 2 === 0) hat(bus, at, s % 4 === 2 ? 0.07 : 0.035); },
    lofi(bus, s, at) { if ([0, 7, 10].includes(s % 16)) kick(bus, at, 0.42); if (s % 16 === 4 || s % 16 === 12) snare(bus, at + 0.012, 0.11); if (s % 2 === 0) hat(bus, at + (s % 4 === 2 ? 0.022 : 0), 0.028); },
    drive(bus, s, at) { if (s % 4 === 0) kick(bus, at, 0.48); if (s % 16 === 4 || s % 16 === 12) snare(bus, at, 0.2); if (s % 4 === 2) hat(bus, at, 0.065); },
    folk(bus, s, at) { const hit = { 0: [50, 0.42], 3: [62, 0.2], 6: [62, 0.24], 8: [50, 0.36], 11: [62, 0.2], 12: [57, 0.28], 14: [62, 0.2] }[s % 16]; if (hit) drum(bus, at, ...hit); if (s % 2 === 0) hat(bus, at, s % 4 === 0 ? 0.045 : 0.025); },
  };

  // ── Composing ──
  // Four one-bar phrases from the song's seed, arranged A B A C so tunes are easy to hum.
  function compose(s) {
    let r = s.seed * 7919;
    const rnd = () => { r = (r * 16807 + 11) % 2147483647; return r / 2147483647; };
    const slow = !s.drums;
    const rhythms = slow ? [[0, 6, 8], [0, 8, 12], [0, 4, 8], [2, 8]] : [[0, 3, 6, 10], [0, 4, 6, 8, 12], [0, 2, 6, 8, 11], [0, 6, 8, 14]];
    const steps = [];
    for (let o = 0; o < 2; o++) s.scale.forEach((n) => steps.push(n + o * 12));
    let at = Math.floor(s.scale.length * 0.8);
    const phrase = () => {
      const beat = rhythms[Math.floor(rnd() * rhythms.length)];
      return beat.map((step, i) => {
        at = Math.max(0, Math.min(steps.length - 1, at + Math.round((rnd() - 0.5) * 4)));
        return { step, len: (beat[i + 1] ?? 16) - step, at };
      });
    };
    const [a, b, c, d] = [phrase(), phrase(), phrase(), phrase()];
    return { steps, bars: [a, b, a, c, a, b, d, c] };
  }

  // the note of the scale that is nearest to the wanted one and fits the chord
  const settle = (note, chord) => {
    let best = note;
    let gap = 99;
    for (let o = -12; o <= 24; o += 12) chord.forEach((n) => { if (Math.abs(n + o - note) < gap) { gap = Math.abs(n + o - note); best = n + o; } });
    return gap <= 2 ? best : note;
  };

  // ── Playing ──
  let bus = null; // everything the current song sends goes through here, so it can be cut cleanly
  let tune = null;
  let next = 0; // next step to schedule (16 to a bar)
  let zero = 0; // when step 0 happened, on the audio clock
  let timer = 0;
  const stepLen = () => 60 / M.song.bpm / 4;
  const lastStep = () => M.song.bars * 16;

  function playStep(n) {
    const s = M.song;
    const at = zero + n * stepLen();
    const bar = Math.floor(n / 16);
    const step = n % 16;
    const chord = s.chords[bar % s.chords.length];
    const intro = bar < 4;
    const outro = bar >= s.bars - 4;
    const rest = Math.floor(bar / 8) % 4 === 3; // every fourth section takes a breath
    if (step === 0) {
      const len = stepLen() * 17;
      chord.forEach((c, i) => {
        tone(bus.wet, 'triangle', s.key + c, at, len, 0.055 * s.pad, { attack: 0.35, cut: 1300, detune: i * 4 - 4 });
        tone(bus.wet, 'sawtooth', s.key + c, at, len, 0.02 * s.pad, { attack: 0.5, cut: 850, detune: 6 - i * 4 });
      });
    }
    if (s.lead === 'keys' && !intro && (step === 0 || step === 10)) chord.forEach((c, i) => tone(bus.dry, 'sine', s.key + c, at + i * 0.012, 0.9, 0.05, { attack: 0.01 }));
    const low = s.key + chord[0] - (s.key + chord[0] > 55 ? 24 : 12);
    if (!intro) {
      const hits = s.drums === 'drive' ? step % 2 === 0 : s.drums ? [0, 6, 10].includes(step) : step === 0;
      if (hits) tone(bus.dry, s.drums === 'drive' ? 'sawtooth' : 'triangle', low, at, s.drums ? stepLen() * 2.4 : stepLen() * 12, s.drums === 'drive' ? 0.13 : 0.24, { cut: 520, attack: 0.01 });
    }
    if (s.arp && bar >= 2 && step % 2 === 1) tone(bus.wet, 'square', s.key + 12 + chord[((n - 1) / 2) % chord.length], at, 0.14, 0.022, { cut: 1900 });
    if (s.drums && !intro && !outro && !(rest && bar % 8 < 4)) BEATS[s.drums](bus, n, at);
    if (bar >= 2 && !(rest && bar % 8 >= 6) && bar < s.bars - 1) {
      tune.bars[bar % 8].forEach((note) => {
        if (note.step !== step) return;
        const m = note.step % 8 === 0 ? settle(tune.steps[note.at], chord) : tune.steps[note.at];
        LEADS[s.lead](bus, s.key + m, at, note.len * stepLen());
      });
    }
  }
  function schedule() {
    // hidden tabs only get one tick a second, so stay well ahead of the clock
    const ahead = ac.currentTime + (document.hidden ? 2.5 : 0.6);
    while (next < lastStep() && zero + next * stepLen() < ahead) playStep(next++);
    if (M.time() >= songSeconds(M.song) + 0.8) M.next(false);
  }
  function cut() {
    clearInterval(timer);
    if (!bus) return;
    const old = bus;
    old.out.gain.setTargetAtTime(0, ac.currentTime, 0.04);
    setTimeout(() => { old.out.disconnect(); old.wet.disconnect(); old.rain?.stop(); }, 300);
    bus = null;
  }
  function startAt(seconds) {
    wake();
    cut();
    const out = ac.createGain();
    out.connect(master);
    const wet = ac.createGain();
    wet.connect(out);
    const send = ac.createGain();
    send.gain.value = 0.5;
    const delay = ac.createGain();
    delay.gain.value = M.song.drums ? 0.28 : 0.4;
    out.gain.setValueAtTime(0, ac.currentTime);
    out.gain.linearRampToValueAtTime(1, ac.currentTime + 0.06);
    // effects are fed after `out`, so cutting a song also silences what it sends to them
    const fx = ac.createGain();
    wet.connect(fx);
    fx.connect(send).connect(hall);
    fx.connect(delay).connect(echo);
    echo.delayTime.value = Math.min(0.9, stepLen() * 3);
    bus = { out, wet, dry: out };
    if (M.song.rain) {
      const src = ac.createBufferSource();
      const f = ac.createBiquadFilter();
      const g = ac.createGain();
      src.buffer = hiss;
      src.loop = true;
      f.type = 'lowpass';
      f.frequency.value = 1500;
      g.gain.value = 0.028;
      src.connect(f).connect(g).connect(out);
      src.start();
      bus.rain = src;
    }
    tune = compose(M.song);
    next = Math.max(0, Math.round(seconds / stepLen()));
    zero = ac.currentTime + 0.08 - next * stepLen();
    M.playing = true;
    schedule();
    timer = setInterval(schedule, 120);
  }

  let held = 0; // where we paused
  M.time = () => (M.playing ? Math.max(0, ac.currentTime - zero) : held);
  M.length = () => songSeconds(M.song);
  M.play = (i = M.index) => {
    if (i !== M.index) held = 0;
    M.index = i;
    startAt(held >= M.length() ? 0 : held);
    changed();
  };
  M.pause = () => {
    if (!M.playing) return;
    held = M.time();
    M.playing = false;
    cut();
    changed();
  };
  M.toggle = () => (M.playing ? M.pause() : M.play());
  M.seek = (t) => {
    held = Math.max(0, Math.min(t, M.length() - 0.5));
    if (M.playing) startAt(held);
    changed();
  };
  const go = (i) => {
    const was = M.playing;
    M.index = (i + SONGS.length) % SONGS.length;
    held = 0;
    if (was) startAt(0);
    changed();
  };
  // byHand: the visitor pressed Next, so skip on even when repeat is on
  M.next = (byHand) => {
    if (!byHand && M.repeat) { go(M.index); return; }
    if (M.shuffle) { go(M.index + 1 + Math.floor(Math.random() * (SONGS.length - 1))); return; }
    go(M.index + 1);
  };
  M.prev = () => { if (M.time() > 3) M.seek(0); else go(M.index - 1); };
  M.set = (k, v) => {
    M[k] = v;
    if (k === 'volume' && ac) master.gain.setTargetAtTime((v / 100) ** 1.6, ac.currentTime, 0.02);
    changed();
  };
  M.fav = (i) => { if (!M.favs.delete(i)) M.favs.add(i); changed(); };
  // three friendly notes, for the timer
  M.chime = () => {
    wake();
    [72, 76, 79, 84].forEach((m, i) => { tone(master, 'sine', m, ac.currentTime + i * 0.16, 0.9, 0.25); tone(master, 'sine', m + 12, ac.currentTime + i * 0.16, 0.4, 0.06); });
  };
  return M;
})();
