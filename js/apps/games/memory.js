/* ─────────────────────────────────────────
   Memory Match
   ───────────────────────────────────────── */

// 4×4 flip cards, faces are the tools Jeevan uses (styled monograms, not logos).
const MEMORY_FACES = [
  { id: 'swift', mono: 'Sw', name: 'Swift', c: ['#fb923c', '#ea580c'] },
  { id: 'flutter', mono: 'Fl', name: 'Flutter', c: ['#38bdf8', '#0369a1'] },
  { id: 'dart', mono: 'Da', name: 'Dart', c: ['#2dd4bf', '#0f766e'] },
  { id: 'go', mono: 'Go', name: 'Go', c: ['#67e8f9', '#0e7490'] },
  { id: 'react', mono: 'Re', name: 'React', c: ['#818cf8', '#3730a3'] },
  { id: 'firebase', mono: 'Fb', name: 'Firebase', c: ['#fbbf24', '#d97706'] },
  { id: 'postgres', mono: 'Pg', name: 'PostgreSQL', c: ['#60a5fa', '#1e3a8a'] },
  { id: 'git', mono: 'Gt', name: 'Git', c: ['#f87171', '#b91c1c'] },
];

APP_INIT.memory = (win) => {
  const board = $('.mm-board', win);
  const movesEl = $('.mm-moves', win);
  const timeEl = $('.mm-time', win);
  const bestEl = $('.mm-best', win);
  const done = $('.mm-done', win);
  const BEST_KEY = 'jb-memory-best';
  let best = +(store.get(BEST_KEY) || 0);
  let first = null; let lock = false; let moves = 0; let matched = 0;
  let elapsed = 0; let startedAt = 0; let ticker = null; let flipBack = null;

  const fmt = (ms) => {
    const t = Math.floor(ms / 1000);
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  };
  const now = () => elapsed + (startedAt ? Date.now() - startedAt : 0);
  const showTime = () => { timeEl.textContent = fmt(now()); };
  const startClock = () => {
    if (startedAt) return;
    startedAt = Date.now();
    ticker = setInterval(showTime, 250);
  };
  const stopClock = () => {
    if (!startedAt) return;
    elapsed += Date.now() - startedAt;
    startedAt = 0;
    clearInterval(ticker);
    showTime();
  };

  function deal() {
    clearTimeout(flipBack);
    stopClock();
    elapsed = 0; moves = 0; matched = 0; first = null; lock = false;
    movesEl.textContent = '0';
    showTime();
    bestEl.textContent = best ? fmt(best) : '—';
    done.hidden = true;
    const deck = [...MEMORY_FACES, ...MEMORY_FACES];
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    board.innerHTML = deck.map((f, i) => `
      <button class="mm-card" data-id="${f.id}" aria-label="Card ${i + 1}, face down" style="--c1:${f.c[0]};--c2:${f.c[1]};--d:${i * 25}ms">
        <span class="mm-inner">
          <span class="mm-back" aria-hidden="true">JB</span>
          <span class="mm-face" aria-hidden="true"><b>${f.mono}</b><small>${f.name}</small></span>
        </span>
      </button>`).join('');
  }

  function flip(card) {
    card.classList.add('up');
    const f = MEMORY_FACES.find((x) => x.id === card.dataset.id);
    card.setAttribute('aria-label', f.name);
  }
  function unflip(card) {
    card.classList.remove('up');
    card.setAttribute('aria-label', 'Face down');
  }

  board.addEventListener('click', (e) => {
    const card = e.target.closest('.mm-card');
    if (!card || lock || card.classList.contains('up')) return;
    startClock();
    flip(card);
    if (!first) { first = card; return; }
    moves++;
    movesEl.textContent = moves;
    if (first.dataset.id === card.dataset.id) {
      [first, card].forEach((c) => { c.classList.add('matched'); c.disabled = true; });
      first = null;
      matched++;
      if (matched === MEMORY_FACES.length) win_();
    } else {
      lock = true;
      const a = first;
      first = null;
      [a, card].forEach((c) => c.classList.add('miss'));
      flipBack = setTimeout(() => {
        [a, card].forEach((c) => { c.classList.remove('miss'); unflip(c); });
        lock = false;
      }, 750);
    }
  });

  function win_() {
    stopClock();
    const t = now();
    const record = !best || t < best;
    if (record) { best = t; store.set(BEST_KEY, best); }
    bestEl.textContent = fmt(best);
    $('.mm-done-title', win).textContent = record ? 'New best time!' : 'Solved!';
    $('.mm-done-text', win).textContent = `${moves} moves in ${fmt(t)}${record ? '' : ` · best ${fmt(best)}`}`;
    setTimeout(() => { done.hidden = false; $('.mm-again', win).focus({ preventScroll: true }); }, 450);
  }

  $('.mm-again', win).addEventListener('click', deal);
  $('.mm-new', win).addEventListener('click', deal);
  deal();

  return {
    pause: stopClock,
    resume: () => { if (moves || first) startClock(); },
    resetBest: () => { best = 0; store.set(BEST_KEY, 0); bestEl.textContent = '—'; },
    destroy: () => { clearInterval(ticker); clearTimeout(flipBack); },
  };
};
