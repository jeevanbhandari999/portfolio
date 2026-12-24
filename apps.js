/* ─────────────────────────────────────────
   Calendar
   ───────────────────────────────────────── */

const HOLIDAYS = { '01-01': "New Year's Day", '02-14': "Valentine's Day", '10-31': 'Halloween', '12-25': 'Christmas Day', '12-31': "New Year's Eve" };
const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
APP_INIT.calendar = (win) => {
  const events = readJSON('jb-events', {});
  let picked = new Date();
  let month = new Date(picked.getFullYear(), picked.getMonth(), 1);
  const grid = $('.cal-grid', win);
  const input = $('form input', win);
  const render = () => {
    const today = dayKey(new Date());
    $('.cal-month h2', win).innerHTML = `${month.toLocaleDateString('en-US', { month: 'long' })} <span>${month.getFullYear()}</span>`;
    grid.innerHTML = Array.from({ length: 42 }, (_, i) => {
      const d = new Date(month.getFullYear(), month.getMonth(), 1 - month.getDay() + i);
      const k = dayKey(d);
      const n = (events[k]?.length || 0);
      const special = HOLIDAYS[k.slice(5)];
      return `<button data-day="${k}" class="${d.getMonth() === month.getMonth() ? '' : 'out'}${k === today ? ' today' : ''}" aria-pressed="${k === dayKey(picked)}" aria-label="${d.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}${special ? `, ${special}` : ''}${n ? `, ${n} ${n === 1 ? 'event' : 'events'}` : ''}"><b>${d.getDate()}</b><i>${special ? '<s class="hol"></s>' : ''}${'<s></s>'.repeat(Math.min(3, n))}</i></button>`;
    }).join('');
    const k = dayKey(picked);
    $('.cal-day h3', win).textContent = picked.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
    const special = HOLIDAYS[k.slice(5)];
    const mine = events[k] || [];
    $('.cal-day ul', win).innerHTML = (special ? `<li class="hol"><span>${special}</span></li>` : '') + mine.map((t, i) => `<li><span>${esc(t)}</span><button data-del="${i}" aria-label="Delete ${esc(t)}">×</button></li>`).join('') || '<li class="none">Nothing planned. Enjoy your day.</li>';
  };
  const move = (n) => { month = new Date(month.getFullYear(), month.getMonth() + n, 1); render(); };
  const pick = (d) => { picked = d; month = new Date(d.getFullYear(), d.getMonth(), 1); render(); };
  const parse = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  $('.cal-prev', win).addEventListener('click', () => move(-1));
  $('.cal-next', win).addEventListener('click', () => move(1));
  $('.cal-today', win).addEventListener('click', () => pick(new Date()));
  grid.addEventListener('click', (e) => { const b = e.target.closest('[data-day]'); if (b) { pick(parse(b.dataset.day)); $(`[data-day="${b.dataset.day}"]`, grid).focus(); } });
  grid.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!by) return;
    e.preventDefault();
    pick(new Date(picked.getFullYear(), picked.getMonth(), picked.getDate() + by));
    $(`[data-day="${dayKey(picked)}"]`, grid).focus();
  });
  const keep = () => { store.set('jb-events', JSON.stringify(events)); render(); };
  $('.cal-day form', win).addEventListener('submit', (e) => {
    e.preventDefault();
    const t = input.value.trim();
    if (!t) return;
    (events[dayKey(picked)] ||= []).push(t);
    input.value = '';
    keep();
  });
  $('.cal-day ul', win).addEventListener('click', (e) => {
    const b = e.target.closest('[data-del]');
    if (!b) return;
    const k = dayKey(picked);
    events[k].splice(b.dataset.del, 1);
    if (!events[k].length) delete events[k];
    keep();
  });
  render();
};

/* ─────────────────────────────────────────
   Calculator
   ───────────────────────────────────────── */

APP_INIT.calculator = (win) => {
  const KEYS = ['AC', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='];
  const NAMES = { AC: 'Clear', '±': 'Plus or minus', '%': 'Percent', '÷': 'Divide', '×': 'Multiply', '−': 'Subtract', '+': 'Add', '.': 'Point', '=': 'Equals' };
  const out = $('.calc-out output', win);
  const past = $('.calc-out small', win);
  $('.calc-keys', win).innerHTML = KEYS.map((k) => `<button data-k="${k}" class="${'÷×−+='.includes(k) ? 'op' : 'AC±%'.includes(k) ? 'fn' : ''}"${NAMES[k] ? ` aria-label="${NAMES[k]}"` : ''}>${k}</button>`).join('');
  let sum = []; // numbers and signs so far: [2, '+', 3, '×']
  let now = '0'; // what's being typed
  let fresh = true; // the next digit starts a new number
  let last = null; // the last sign and number, so = can repeat
  const tidy = (n) => (Number.isFinite(n) ? String(+n.toPrecision(12)) : 'Error');
  const pretty = (s) => {
    if (s === 'Error' || s.includes('e')) return s;
    const [a, b] = s.split('.');
    return `${a.replace(/\B(?=(\d{3})+$)/g, ',')}${b === undefined ? '' : `.${b}`}`;
  };
  const DO = { '×': (a, b) => a * b, '÷': (a, b) => (b === 0 ? NaN : a / b), '+': (a, b) => a + b, '−': (a, b) => a - b };
  const work = (list) => { // × and ÷ before + and −
    let l = [...list];
    [['×', '÷'], ['+', '−']].forEach((group) => {
      for (let i = 1; i < l.length;) {
        if (group.includes(l[i])) l.splice(i - 1, 3, DO[l[i]](l[i - 1], l[i + 1])); else i += 2;
      }
    });
    return l[0];
  };
  const show = () => {
    out.textContent = pretty(now);
    out.style.setProperty('--fit', Math.min(1, 9 / out.textContent.length));
    win.querySelectorAll('.op').forEach((b) => b.classList.toggle('on', fresh && b.dataset.k === sum[sum.length - 1]));
  };
  const press1 = (k) => {
    if (now === 'Error' && k !== 'AC') press1('AC');
    if (/\d/.test(k)) {
      if (fresh) now = k; else if (now.replace(/\D/g, '').length < 12) now = now === '0' ? k : now === '-0' ? `-${k}` : now + k;
      fresh = false;
    } else if (k === '.') {
      if (fresh) now = '0.'; else if (!now.includes('.')) now += '.';
      fresh = false;
    } else if (k === 'back') {
      if (!fresh) now = now.length > 1 && now !== '-0' ? now.slice(0, -1) : '0';
      if (now === '-') now = '0';
    } else if (k === 'AC') { now = '0'; sum = []; fresh = true; last = null; past.textContent = ''; }
    else if (k === '±') now = now.startsWith('-') ? now.slice(1) : `-${now}`;
    else if (k === '%') { now = tidy(+now / 100); fresh = true; }
    else if (k === '=') {
      if (sum.length) last = [sum[sum.length - 1], +now];
      const list = sum.length ? [...sum, +now] : last ? [+now, ...last] : null;
      if (list) { past.textContent = `${list.map((x) => (typeof x === 'number' ? pretty(tidy(x)) : x)).join(' ')} =`; now = tidy(work(list)); }
      sum = [];
      fresh = true;
    } else { // a sign
      if (fresh && typeof sum[sum.length - 1] === 'string') sum.pop(); else sum.push(+now);
      last = null;
      sum.push(k);
      const soft = k === '×' || k === '÷' ? null : tidy(work(sum.slice(0, -1)));
      if (soft !== null) now = soft;
      past.textContent = sum.map((x) => (typeof x === 'number' ? pretty(tidy(x)) : x)).join(' ');
      fresh = true;
    }
    show();
  };
  $('.calc-keys', win).addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) press1(b.dataset.k); });
  win.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = { '*': '×', x: '×', '/': '÷', '-': '−', Enter: '=', ',': '.', Backspace: 'back', Delete: 'AC', c: 'AC' }[e.key] || e.key;
    if (!(KEYS.includes(k) || k === 'back')) return;
    if (e.key === 'Enter' && e.target.closest('.light')) return;
    e.preventDefault();
    press1(k);
    const b = $(`[data-k="${CSS.escape(k)}"]`, win);
    if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 110); }
  });
  show();
  return { value: () => now, press: press1 };
};

/* ─────────────────────────────────────────
   Paint
   ───────────────────────────────────────── */

APP_INIT.paint = (win) => {
  const COLORS = [['Ink', '#1b1d21'], ['Grey', '#8a919c'], ['White', '#ffffff'], ['Red', '#ef4444'], ['Orange', '#fb923c'], ['Yellow', '#facc15'], ['Green', '#22c55e'], ['Sky', '#38bdf8'], ['Blue', '#2563eb'], ['Purple', '#8b5cf6'], ['Pink', '#ec4899'], ['Brown', '#92400e']];
  const canvas = $('canvas', win);
  const g = canvas.getContext('2d', { willReadFrequently: true });
  const size = $('.pt-size input', win);
  const undoBtn = $('.pt-undo', win);
  const past = [];
  let colour = COLORS[8][1];
  let erase = false;
  const blank = () => { g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); };
  const keep = () => store.set('jb-paint', canvas.toDataURL('image/webp', 0.85));
  const remember = () => { past.push(g.getImageData(0, 0, canvas.width, canvas.height)); if (past.length > 12) past.shift(); undoBtn.disabled = false; };
  blank();
  const old = store.get('jb-paint');
  if (old) { const i = new Image(); i.onload = () => { if (!past.length) g.drawImage(i, 0, 0); }; i.src = old; }

  $('.pt-colors', win).innerHTML = `${COLORS.map(([n, c]) => `<button role="radio" data-c="${c}" style="--sw:${c}" aria-label="${n}" title="${n}"></button>`).join('')}<label title="Any colour"><input type="color" value="#ff7ac6" aria-label="Any colour"></label>`;
  const sync = () => {
    win.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-checked', !erase && b.dataset.c === colour));
    $('.pt-erase', win).setAttribute('aria-pressed', erase);
    fillRange(size);
    $('.pt-size i', win).style.cssText = `--d:${Math.max(3, size.value / 2.6)}px;--pc:${erase ? 'var(--muted)' : colour}`;
  };
  $('.pt-colors', win).addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) { colour = b.dataset.c; erase = false; sync(); } });
  $('.pt-colors input', win).addEventListener('input', (e) => { colour = e.target.value; erase = false; sync(); });
  size.addEventListener('input', sync);
  $('.pt-erase', win).addEventListener('click', () => { erase = !erase; sync(); });
  const undo = () => { const p = past.pop(); if (p) g.putImageData(p, 0, 0); undoBtn.disabled = !past.length; keep(); };
  undoBtn.addEventListener('click', undo);
  $('.pt-clear', win).addEventListener('click', () => { remember(); blank(); keep(); });
  $('.pt-save', win).addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'my-drawing.png';
    a.click();
    toast('Drawing saved');
  });

  let pen = null;
  const at = (e) => { const r = canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * canvas.width, y: ((e.clientY - r.top) / r.height) * canvas.height }; };
  const stroke = (a, b, c) => { // a smooth curve through the middle points
    g.strokeStyle = erase ? '#fff' : colour;
    g.lineWidth = +size.value * (canvas.width / canvas.getBoundingClientRect().width);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.quadraticCurveTo(b.x, b.y, c.x, c.y);
    g.stroke();
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || pen) return;
    canvas.setPointerCapture(e.pointerId);
    remember();
    const p = at(e);
    pen = { id: e.pointerId, last: p, mid: p };
    stroke(p, p, { x: p.x + 0.01, y: p.y });
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pen || e.pointerId !== pen.id) return;
    const all = e.getCoalescedEvents?.() || [];
    (all.length ? all : [e]).forEach((ev) => {
      const p = at(ev);
      const mid = { x: (pen.last.x + p.x) / 2, y: (pen.last.y + p.y) / 2 };
      stroke(pen.mid, pen.last, mid);
      pen.last = p;
      pen.mid = mid;
    });
  });
  const lift = (e) => { if (!pen || e.pointerId !== pen.id) return; stroke(pen.mid, pen.last, pen.last); pen = null; keep(); };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  win.addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); } });
  sync();
};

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
