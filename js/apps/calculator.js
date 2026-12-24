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
