/* ─────────────────────────────────────────
   Sliding Puzzle
   ───────────────────────────────────────── */

// Tiles are cut from the live wallpaper, in whatever time of day is set.
function wallpaperImage() {
  if (isPhotoWall() && wp.img?.complete && wp.img.naturalWidth) {
    const c = document.createElement('canvas');
    c.width = c.height = 900;
    const { naturalWidth: w, naturalHeight: h } = wp.img;
    const s = Math.min(w, h);
    c.getContext('2d').drawImage(wp.img, (w - s) / 2, (h - s) / 2, s, s, 0, 0, 900, 900);
    return { url: `url("${c.toDataURL('image/jpeg', 0.85)}")` };
  }
  const svg = $('.wallpaper svg').cloneNode(true);
  const live = $('.wallpaper svg');
  // bake the current (CSS-driven) colours into the copy
  const src = live.querySelectorAll('stop, .stars, .sun');
  svg.querySelectorAll('stop, .stars, .sun').forEach((el, i) => {
    const cs = getComputedStyle(src[i]);
    if (el.tagName === 'stop') el.setAttribute('stop-color', cs.stopColor);
    else {
      el.setAttribute('opacity', cs.opacity);
      if (cs.transform && cs.transform !== 'none' && el.classList.contains('sun')) el.setAttribute('transform', 'translate(0 -260) translate(1060 640) scale(0.35) translate(-1060 -640)');
    }
  });
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svg.setAttribute('width', '1000');
  svg.setAttribute('height', '1000');
  svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  const tint = { twilight: 'hue-rotate(-38deg) saturate(1.1)', rose: 'hue-rotate(22deg) saturate(1.25)' }[document.documentElement.dataset.wall];
  return { url: `url("data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}")`, tint };
}

APP_INIT.puzzle = (win) => {
  const N = 4;
  const BLANK = N * N - 1;
  const board = $('.pz-board', win);
  const movesEl = $('.pz-moves', win);
  const bestEl = $('.pz-best', win);
  const done = $('.mm-done', win);
  const numsBtn = $('.pz-nums', win);
  const BEST_KEY = 'jb-puzzle-best';
  let best = +(store.get(BEST_KEY) || 0);
  let cells; // cells[position] = tile id
  let moves = 0;
  let solved = false;

  const img = wallpaperImage();
  board.style.setProperty('--img', img.url);
  if (img.tint) board.style.setProperty('--tint', img.tint);

  // one element per tile; position is driven by CSS vars so moves animate
  const tiles = Array.from({ length: N * N }, (_, id) => {
    const b = document.createElement('button');
    b.className = `pz-tile${id === BLANK ? ' blank' : ''}`;
    b.dataset.id = id;
    b.style.setProperty('--bx', `${(id % N) / (N - 1) * 100}%`);
    b.style.setProperty('--by', `${Math.floor(id / N) / (N - 1) * 100}%`);
    b.innerHTML = `<span>${id + 1}</span>`;
    if (id === BLANK) b.tabIndex = -1;
    board.appendChild(b);
    return b;
  });

  const blankPos = () => cells.indexOf(BLANK);
  const place = () => {
    cells.forEach((id, pos) => {
      tiles[id].style.setProperty('--x', pos % N);
      tiles[id].style.setProperty('--y', Math.floor(pos / N));
      tiles[id].setAttribute('aria-label', `Tile ${id + 1}`);
    });
  };
  const neighbours = (pos) => {
    const r = Math.floor(pos / N);
    const c = pos % N;
    return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]
      .filter(([y, x]) => y >= 0 && x >= 0 && y < N && x < N).map(([y, x]) => y * N + x);
  };

  function shuffle() {
    cells = Array.from({ length: N * N }, (_, i) => i);
    // random legal moves from the solved state: always solvable
    let prev = -1;
    for (let i = 0; i < 160; i++) {
      const b = blankPos();
      const opts = neighbours(b).filter((p) => p !== prev);
      const pick = opts[Math.floor(Math.random() * opts.length)];
      [cells[b], cells[pick]] = [cells[pick], cells[b]];
      prev = b;
    }
    if (cells.every((id, pos) => id === pos)) return shuffle();
    moves = 0;
    solved = false;
    movesEl.textContent = '0';
    bestEl.textContent = best || '—';
    done.hidden = true;
    board.classList.remove('solved');
    place();
  }

  // slide the tile at pos (and any tiles between it and the gap)
  function slide(pos) {
    if (solved) return;
    const b = blankPos();
    const [br, bc, pr, pc] = [Math.floor(b / N), b % N, Math.floor(pos / N), pos % N];
    if (pos === b || (br !== pr && bc !== pc)) return;
    const step = br === pr ? (pc > bc ? 1 : -1) : (pr > br ? N : -N);
    for (let p = b; p !== pos; p += step) {
      [cells[p], cells[p + step]] = [cells[p + step], cells[p]];
    }
    moves++;
    movesEl.textContent = moves;
    place();
    if (cells.every((id, i) => id === i)) finish();
  }

  function finish() {
    solved = true;
    const record = !best || moves < best;
    if (record) { best = moves; store.set(BEST_KEY, best); }
    bestEl.textContent = best;
    board.classList.add('solved');
    $('.mm-done-title', win).textContent = record ? 'New record!' : 'Solved!';
    $('.mm-done-text', win).textContent = `${moves} moves${record ? '' : ` · best ${best}`}`;
    setTimeout(() => { done.hidden = false; $('.pz-again', win).focus({ preventScroll: true }); }, 900);
  }

  board.addEventListener('click', (e) => {
    const t = e.target.closest('.pz-tile');
    if (t && !t.classList.contains('blank')) slide(cells.indexOf(+t.dataset.id));
  });
  const onKey = (e) => {
    if (!win.classList.contains('focused') || win.classList.contains('minimized') || anyOverlayOpen()) return;
    if (e.target.closest('input, textarea')) return;
    const b = blankPos();
    const r = Math.floor(b / N);
    const c = b % N;
    // arrow = direction the tile moves (into the gap)
    const from = { ArrowLeft: c < N - 1 && b + 1, ArrowRight: c > 0 && b - 1, ArrowUp: r < N - 1 && b + N, ArrowDown: r > 0 && b - N }[e.key];
    if (from === undefined) return;
    e.preventDefault();
    if (from !== false) slide(from);
  };
  document.addEventListener('keydown', onKey);
  numsBtn.addEventListener('click', () => {
    const on = board.classList.toggle('no-nums');
    numsBtn.setAttribute('aria-pressed', !on);
  });
  $('.pz-shuffle', win).addEventListener('click', shuffle);
  $('.pz-again', win).addEventListener('click', shuffle);
  shuffle();

  return {
    resetBest: () => { best = 0; store.set(BEST_KEY, 0); bestEl.textContent = '—'; },
    destroy: () => document.removeEventListener('keydown', onKey),
  };
};
