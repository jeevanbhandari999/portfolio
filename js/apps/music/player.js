/* ─────────────────────────────────────────
   Music: the player
   Plays the recipes in songs.js live with Web Audio. It lives outside the window,
   so songs keep playing while the window is minimised.
   ───────────────────────────────────────── */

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
