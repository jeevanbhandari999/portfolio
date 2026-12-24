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
