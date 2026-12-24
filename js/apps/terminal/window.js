/* ─────────────────────────────────────────
   Terminal: the window
   Typing, history, Tab to complete and printing the answers.
   ───────────────────────────────────────── */

function initTerminal(win) {
  const term = $('.term', win);
  const out = $('.term-out', win);
  const input = $('.term-input', win);
  const typed = $('.term-typed', win);
  const body = $('.win-body', win);
  let hi = termHistory.length;
  let draft = '';

  const scroll = () => { body.scrollTop = body.scrollHeight; };
  const print = (html, cls = '') => {
    const d = document.createElement('div');
    d.className = `t-block ${cls}`;
    d.innerHTML = html;
    out.appendChild(d);
  };
  const echo = (line) => print(`${PROMPT} <span class="t-pre">${esc(line)}</span>`, 't-echo');
  const render = () => {
    const v = input.value;
    const i = input.selectionStart ?? v.length;
    typed.innerHTML = `${esc(v.slice(0, i))}<span class="term-cursor">${esc(v[i] || ' ')}</span>${esc(v.slice(i + 1))}`;
  };
  const set = (v) => {
    input.value = v;
    input.setSelectionRange(v.length, v.length);
    render();
  };

  const run = (line) => {
    echo(line);
    const [cmd, ...args] = line.trim().split(/\s+/);
    if (!cmd) return;
    if (termHistory[termHistory.length - 1] !== line.trim()) termHistory.push(line.trim());
    const name = cmd.toLowerCase();

    if (name === 'clear') { out.innerHTML = ''; return; }
    if (name === 'exit') { closeApp(win); return; }
    if (name === 'open') {
      if (!args.length) {
        print(`usage: open &lt;app&gt;<div class="t-dim">apps: ${visibleApps().join(', ')}</div>`);
        return;
      }
      const id = findApp(args.join(' '));
      if (!id) {
        print(`open: no app called “${esc(args.join(' '))}”<div class="t-dim">apps: ${visibleApps().join(', ')}</div>`);
        return;
      }
      print(`<span class="t-dim">Opening ${esc(APPS[id].title)}…</span>`);
      if (id !== 'terminal') openApp(id);
      return;
    }
    if (name === 'play') {
      const game = { snake: 'snake', memory: 'memory', match: 'memory', puzzle: 'puzzle', slide: 'puzzle', 2048: 'tiles', tiles: 'tiles' }[(args[0] || '').toLowerCase()];
      if (!game) {
        print(`usage: play &lt;game&gt;<div class="t-dim">games: snake, memory, puzzle, 2048</div>`);
        return;
      }
      print(`<span class="t-dim">Launching ${esc(APPS[game].title)}… have fun.</span>`);
      openApp(game);
      return;
    }
    if (TERM_CMDS[name]) { print(TERM_CMDS[name](args)); return; }

    const guess = Object.keys(COMMANDS).find((c) => name.length > 1 && c.startsWith(name.slice(0, 2)));
    print(`jbsh: command not found: ${esc(cmd)}<div class="t-dim">${guess ? `Did you mean <span class="t-key">${guess}</span>? ` : ''}Type <span class="t-key">help</span> to see what I can do.</div>`);
  };

  const complete = () => {
    const v = input.value;
    let m = v.match(/^(\s*)(\S*)$/);
    let pool = Object.keys(COMMANDS);
    if (!m) {
      m = v.match(/^(\s*(open|play)\s+)(\S*)$/i);
      if (m) {
        pool = m[2].toLowerCase() === 'play' ? ['snake', 'memory', 'puzzle', '2048'] : visibleApps();
        m = [m[0], m[1], m[3]];
      }
      if (!m) return;
    }
    const [, head, word] = m;
    const hits = pool.filter((c) => c.startsWith(word.toLowerCase()));
    if (!hits.length) return;
    if (hits.length === 1) { set(`${head}${hits[0]} `); return; }
    let common = hits[0];
    hits.forEach((h) => { while (!h.startsWith(common)) common = common.slice(0, -1); });
    if (common.length > word.length) { set(head + common); return; }
    echo(v);
    print(hits.map((h) => `<span class="t-key">${h}</span>`).join('   '));
    scroll();
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const v = input.value;
      set('');
      run(v);
      hi = termHistory.length;
      draft = '';
      scroll();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (hi === termHistory.length) draft = input.value;
      if (hi > 0) set(termHistory[--hi]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hi < termHistory.length) { hi++; set(hi === termHistory.length ? draft : termHistory[hi]); }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      complete();
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      out.innerHTML = '';
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c' && input.selectionStart === input.selectionEnd) {
      e.preventDefault();
      echo(`${input.value}^C`);
      set('');
      scroll();
    }
    requestAnimationFrame(render);
  });
  input.addEventListener('input', render);
  input.addEventListener('focus', render);

  // Click anywhere in the terminal to type (unless the user is selecting text)
  term.addEventListener('click', (e) => {
    if (e.target.closest('a') || String(getSelection())) return;
    input.focus({ preventScroll: true });
  });

  print(`<span class="t-dim">Last login: ${esc(ktmDate().replace(/ \+0545/, ''))} on ttys000</span>`);
  print(`Welcome to Jeevan OS. Type <span class="t-key">help</span> to see what I can do.`);
  render();
  input.focus({ preventScroll: true });
}
APP_INIT.terminal = initTerminal;
