/* ─────────────────────────────────────────
   Snake
   ───────────────────────────────────────── */

// Grid snake on a canvas. Keys only steer while the Snake window is focused;
// the loop stops when the window is minimised or closed.

APP_INIT.snake = (win) => {
  const N = 18; // cells per side
  const canvas = $('.snake-canvas', win);
  const ctx2 = canvas.getContext('2d');
  const scoreEl = $('.sn-score', win);
  const bestEl = $('.sn-best', win);
  const msg = $('.sn-msg', win);
  const BEST_KEY = 'jb-snake-best';
  let best = +(store.get(BEST_KEY) || 0);
  let snake; let dir; let queue; let food; let score; let state; let timer = null; let size = 0;

  const css = getComputedStyle(document.documentElement);
  const ACCENT = css.getPropertyValue('--accent').trim() || '#0ea5e9';
  const WARM = css.getPropertyValue('--warm').trim() || '#f4a77c';

  function fit() {
    // clientWidth, not getBoundingClientRect: that one shrinks while the window zooms open
    const box = canvas.parentElement;
    const px = Math.floor(Math.min(box.clientWidth, box.clientHeight));
    if (!px) return;
    const dpr = devicePixelRatio || 1;
    canvas.style.width = canvas.style.height = `${px}px`;
    canvas.width = canvas.height = px * dpr;
    ctx2.setTransform(dpr, 0, 0, dpr, 0, 0);
    size = px / N;
    draw();
  }

  function placeFood() {
    const free = [];
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) {
      if (!snake.some((p) => p.x === x && p.y === y)) free.push({ x, y });
    }
    food = free[Math.floor(Math.random() * free.length)];
  }

  function reset() {
    snake = [{ x: 6, y: 9 }, { x: 5, y: 9 }, { x: 4, y: 9 }];
    dir = { x: 1, y: 0 };
    queue = [];
    score = 0;
    placeFood();
    setState('ready');
    updateScore();
    draw();
  }

  function updateScore() {
    scoreEl.textContent = score;
    bestEl.textContent = best;
  }

  function setState(s) {
    state = s;
    const text = {
      ready: isPhone() ? 'Swipe or use the arrows to start' : 'Press an arrow key or WASD to start',
      paused: isPhone() ? 'Paused · tap Resume to carry on' : 'Paused · press Space to resume',
      over: `Game over · ${score} point${score === 1 ? '' : 's'}`,
      running: '',
    }[s];
    msg.textContent = text;
    msg.hidden = !text;
    win.querySelector('.sn-pause').textContent = s === 'paused' ? 'Resume' : 'Pause';
  }

  const speed = () => Math.max(65, 150 - score * 4);

  function loop() {
    clearTimeout(timer);
    if (state !== 'running') return;
    step();
    if (state === 'running') timer = setTimeout(loop, speed());
  }

  function step() {
    const next = queue.shift();
    if (next) dir = next;
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    const eating = head.x === food.x && head.y === food.y;
    const body = eating ? snake : snake.slice(0, -1);
    if (head.x < 0 || head.y < 0 || head.x >= N || head.y >= N || body.some((p) => p.x === head.x && p.y === head.y)) {
      gameOver();
      return;
    }
    snake.unshift(head);
    if (eating) {
      score++;
      if (score > best) { best = score; store.set(BEST_KEY, best); }
      updateScore();
      if (snake.length === N * N) { gameOver(); return; }
      placeFood();
    } else {
      snake.pop();
    }
    draw();
  }

  function gameOver() {
    clearTimeout(timer);
    setState('over');
    draw(true);
  }

  function turn(dx, dy) {
    if (state === 'over') reset();
    const last = queue[queue.length - 1] || dir;
    const reverse = dx === -last.x && dy === -last.y;
    const same = dx === last.x && dy === last.y;
    if (!reverse && !same && queue.length < 3) queue.push({ x: dx, y: dy });
    if (state === 'ready' || state === 'paused') { setState('running'); loop(); }
  }

  function togglePause() {
    if (state === 'running') { clearTimeout(timer); setState('paused'); }
    else if (state === 'paused') { setState('running'); loop(); }
  }

  function roundRect(x, y, w, h, r) {
    ctx2.beginPath();
    ctx2.roundRect ? ctx2.roundRect(x, y, w, h, r) : ctx2.rect(x, y, w, h);
    ctx2.fill();
  }

  function draw(dead = false) {
    if (!size) return;
    const W = size * N;
    ctx2.clearRect(0, 0, W, W);
    // dotted grid
    ctx2.fillStyle = 'rgba(255,255,255,0.06)';
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) {
      ctx2.beginPath();
      ctx2.arc(x * size + size / 2, y * size + size / 2, 1.2, 0, Math.PI * 2);
      ctx2.fill();
    }
    // food with a soft glow
    const fx = food.x * size + size / 2;
    const fy = food.y * size + size / 2;
    const g = ctx2.createRadialGradient(fx, fy, 0, fx, fy, size * 1.4);
    g.addColorStop(0, 'rgba(244,167,124,0.45)');
    g.addColorStop(1, 'rgba(244,167,124,0)');
    ctx2.fillStyle = g;
    ctx2.fillRect(fx - size * 1.5, fy - size * 1.5, size * 3, size * 3);
    ctx2.fillStyle = WARM;
    ctx2.beginPath();
    ctx2.arc(fx, fy, size * 0.34, 0, Math.PI * 2);
    ctx2.fill();
    // snake: body fades toward the tail
    const pad = size * 0.08;
    snake.forEach((p, i) => {
      const t = i / Math.max(1, snake.length - 1);
      ctx2.globalAlpha = 1 - t * 0.45;
      ctx2.fillStyle = dead ? '#f87171' : ACCENT;
      roundRect(p.x * size + pad, p.y * size + pad, size - pad * 2, size - pad * 2, size * 0.3);
    });
    ctx2.globalAlpha = 1;
    // eyes
    const h = snake[0];
    const cx = h.x * size + size / 2;
    const cy = h.y * size + size / 2;
    const ox = dir.y !== 0 ? size * 0.18 : 0;
    const oy = dir.x !== 0 ? size * 0.18 : 0;
    ctx2.fillStyle = '#0b1220';
    [[1, 1], [-1, -1]].forEach(([a, b]) => {
      ctx2.beginPath();
      ctx2.arc(cx + ox * a + dir.x * size * 0.15, cy + oy * b + dir.y * size * 0.15, size * 0.07, 0, Math.PI * 2);
      ctx2.fill();
    });
  }

  // keyboard (window must be focused)
  const KEYS = {
    ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
    w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  };
  const onKey = (e) => {
    if (!win.classList.contains('focused') || win.classList.contains('minimized') || anyOverlayOpen()) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (k) { e.preventDefault(); turn(...k); }
    else if (e.key === ' ') { e.preventDefault(); if (state === 'over' || state === 'ready') reset(); else togglePause(); }
  };
  document.addEventListener('keydown', onKey);

  // swipe
  let sx = 0; let sy = 0;
  canvas.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
  canvas.addEventListener('pointerup', (e) => {
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0); else turn(0, Math.sign(dy));
  });

  // buttons
  win.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => {
    const [x, y] = b.dataset.dir.split(',').map(Number);
    turn(x, y);
  }));
  $('.sn-pause', win).addEventListener('click', togglePause);
  $('.sn-restart', win).addEventListener('click', () => { clearTimeout(timer); reset(); });

  const ro = new ResizeObserver(fit);
  ro.observe(canvas.parentElement);
  reset();
  requestAnimationFrame(fit);

  return {
    pause: () => { if (state === 'running') togglePause(); },
    resume: () => {},
    resetBest: () => { best = 0; store.set(BEST_KEY, 0); updateScore(); },
    destroy: () => {
      clearTimeout(timer);
      ro.disconnect();
      document.removeEventListener('keydown', onKey);
    },
  };
};
