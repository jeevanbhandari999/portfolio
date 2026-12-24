/* ─────────────────────────────────────────
   2048
   ───────────────────────────────────────── */

APP_INIT.tiles = (win) => {
  const board = $('.ti-board', win);
  const done = $('.mm-done', win);
  let tiles = []; // { v, r, c, el }
  let score = 0;
  let best = +store.get('jb-2048-best') || 0;
  let back = null; // the board before the last move
  let won = false;
  let over = false;
  board.innerHTML = '<i></i>'.repeat(16);

  const place = (t) => { t.el.style.setProperty('--r', t.r); t.el.style.setProperty('--c', t.c); };
  const face = (t) => { t.el.dataset.v = t.v; $('b', t.el).textContent = t.v; $('b', t.el).style.setProperty('--n', String(t.v).length); };
  const add = (v, r, c, how) => {
    const el = document.createElement('span');
    el.innerHTML = '<b></b>';
    const t = { v, r, c, el };
    place(t);
    face(t);
    if (how) el.classList.add(how);
    board.appendChild(el);
    tiles.push(t);
  };
  const at = (r, c) => tiles.find((t) => t.r === r && t.c === c);
  const drop = () => {
    const free = [];
    for (let i = 0; i < 16; i++) if (!at(i >> 2, i % 4)) free.push(i);
    if (!free.length) return;
    const i = free[Math.floor(Math.random() * free.length)];
    add(Math.random() < 0.9 ? 2 : 4, i >> 2, i % 4, 'new');
  };
  const snap = () => ({ cells: tiles.map(({ v, r, c }) => [v, r, c]), score, won });
  const sync = () => {
    $('.ti-score', win).textContent = score;
    if (score > best) { best = score; store.set('jb-2048-best', String(best)); }
    $('.ti-best', win).textContent = best;
    $('.ti-undo', win).disabled = !back;
    store.set('jb-2048', over ? '' : JSON.stringify(snap()));
  };
  const load = (s) => {
    tiles.forEach((t) => t.el.remove());
    tiles = [];
    s.cells.forEach(([v, r, c]) => add(v, r, c));
    score = s.score;
    won = s.won;
    over = false;
    done.hidden = true;
    sync();
  };
  const fresh = () => { back = null; load({ cells: [], score: 0, won: false }); drop(); drop(); sync(); };
  const stuck = () => tiles.length === 16 && !tiles.some((t) => [[0, 1], [1, 0]].some(([dr, dc]) => at(t.r + dr, t.c + dc)?.v === t.v));
  const finish = (title, text, again) => {
    $('h3', done).textContent = title;
    $('p', done).textContent = text;
    $('.ti-again', win).textContent = again;
    setTimeout(() => { done.hidden = false; $('.ti-again', win).focus({ preventScroll: true }); }, reducedMotion() ? 0 : 350);
  };
  const move = (dr, dc) => {
    if (over || !done.hidden) return;
    const before = snap();
    let moved = false;
    let gained = 0;
    const joined = new Set();
    // start with the tiles nearest the wall we're sliding to
    [...tiles].sort((a, b) => (b.r * dr + b.c * dc) - (a.r * dr + a.c * dc)).forEach((t) => {
      let { r, c } = t;
      for (;;) {
        const [nr, nc] = [r + dr, c + dc];
        if (nr < 0 || nr > 3 || nc < 0 || nc > 3) break;
        const hit = at(nr, nc);
        if (hit) {
          if (hit.v === t.v && !joined.has(hit)) { // join: this one slides under and goes
            joined.add(hit);
            hit.v *= 2;
            gained += hit.v;
            tiles.splice(tiles.indexOf(t), 1);
            t.r = nr;
            t.c = nc;
            place(t);
            t.el.classList.add('under');
            setTimeout(() => { t.el.remove(); face(hit); hit.el.classList.remove('new', 'pop'); void hit.el.offsetWidth; hit.el.classList.add('pop'); }, reducedMotion() ? 0 : 110);
            moved = true;
            return;
          }
          break;
        }
        r = nr;
        c = nc;
      }
      if (r !== t.r || c !== t.c) { t.r = r; t.c = c; place(t); moved = true; }
    });
    if (!moved) return;
    back = before;
    score += gained;
    drop();
    $('.ti-say', win).textContent = gained ? `Joined for ${gained}. Score ${score}` : '';
    if (!won && tiles.some((t) => t.v >= 2048)) { won = true; finish('You made 2048!', 'Brilliant. Want to see how far you can go?', 'Keep going'); sayHello?.(true, 'You did it!'); }
    else if (stuck()) { over = true; finish('No moves left', `You scored ${score}.`, 'Play again'); }
    sync();
  };

  $('.ti-new', win).addEventListener('click', fresh);
  $('.ti-again', win).addEventListener('click', () => { if (over) fresh(); else done.hidden = true; win.focus({ preventScroll: true }); });
  $('.ti-undo', win).addEventListener('click', () => { if (back) { const b = back; back = null; load(b); } });
  win.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], w: [-1, 0], s: [1, 0], a: [0, -1], d: [0, 1] }[e.key];
    if (d) { e.preventDefault(); move(...d); }
  });
  let from = null;
  const wrap = $('.mm-wrap', win);
  wrap.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
  addEventListener('pointerup', function up(e) {
    if (!win.isConnected) { removeEventListener('pointerup', up); return; }
    if (!from) return;
    const [dx, dy] = [e.clientX - from[0], e.clientY - from[1]];
    from = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) move(0, Math.sign(dx)); else move(Math.sign(dy), 0);
  });
  const old = readJSON('jb-2048', null);
  if (old?.cells?.length) load(old); else fresh();
  return { resetBest: () => { best = 0; store.set('jb-2048-best', '0'); $('.ti-best', win).textContent = 0; } };
};
