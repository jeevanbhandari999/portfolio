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
