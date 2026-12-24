/* ─────────────────────────────────────────
   Terminal: the commands
   To add a command, add it to TERM_CMDS.
   ───────────────────────────────────────── */

// Output is read straight from the app templates, so the terminal never
// drifts from what the windows say.
const BOOTED_AT = Date.now();
const termHistory = [];
const PROMPT = '<span class="tp-user">jeevan@jb-os</span> <span class="tp-dir">~</span> %';

const COMMANDS = {
  help: 'show this list',
  whoami: 'who is behind this machine',
  about: "Who I am and what I'm into right now.",
  experience: "Where I've shipped production apps.",
  skills: 'The stack I reach for.',
  projects: "Things I've built, straight from GitHub.",
  contact: "Let's build something together.",
  open: 'open an app, e.g. open projects',
  play: 'play a game: snake, memory, puzzle or 2048',
  music: 'play or pause a song',
  smile: 'something to brighten your day',
  neofetch: 'system info, Jeevan edition',
  date: 'current time in Kathmandu',
  clear: 'clear the screen',
  exit: 'close the terminal',
};

function findApp(q) {
  const norm = (s) => s.toLowerCase().replace(/\.pdf$/, '');
  const n = norm(q);
  return Object.keys(APPS).find((id) => id === n || norm(APPS[id].label) === n || norm(APPS[id].title) === n)
    || visibleApps().find((id) => id.startsWith(n));
}

function ktmDate() {
  const p = {};
  new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kathmandu', weekday: 'short', month: 'short', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', year: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date()).forEach(({ type, value }) => { p[type] = value; });
  return `${p.weekday} ${p.month} ${p.day} ${p.hour}:${p.minute}:${p.second} +0545 ${p.year}`;
}

function uptime() {
  const s = Math.floor((Date.now() - BOOTED_AT) / 1000);
  if (s < 60) return `${s} sec${s === 1 ? '' : 's'}`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min${m === 1 ? '' : 's'}`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

const facts = () => {
  const out = {};
  tpl('about').querySelectorAll('.facts div').forEach((d) => { out[txt(d.querySelector('dt'))] = txt(d.querySelector('dd')); });
  return out;
};

const TERM_CMDS = {
  help: () => `${grid(Object.entries(COMMANDS).map(([c, d]) => [c === 'open' ? 'open &lt;app&gt;' : c, `<span class="t-dim">${esc(d)}</span>`]))}<div class="t-dim t-gap">↑/↓ browse history · Tab completes · Ctrl+L clears</div>`,

  whoami: () => `jeevan<div class="t-dim">${esc(txt(tpl('readme').querySelector('.readme-head h2')))} · ${esc(txt(tpl('readme').querySelector('.readme-head .muted')))}</div>`,

  about: () => {
    const paras = [...tpl('about').querySelectorAll('.about-body p')].map((p) => `<p>${esc(txt(p))}</p>`).join('');
    return `${paras}${grid(Object.entries(facts()).map(([k, v]) => [esc(k), esc(v)]))}`;
  },

  experience: () => [...tpl('experience').querySelectorAll('.timeline > li')].map((li) => {
    const now = li.classList.contains('now');
    const bullets = [...li.querySelectorAll('ul li')].map((b) => `<div class="t-dim t-bul">– ${esc(txt(b))}</div>`).join('');
    return `<div class="t-item"><span class="${now ? 't-ok' : 't-dim'}">${now ? '●' : '○'}</span> <b>${esc(txt(li.querySelector('h3')))}</b> <span class="t-dim">· ${esc(txt(li.querySelector('.t-date')))}</span><div class="t-warm t-ind">${esc(txt(li.querySelector('.t-org')))}</div>${bullets}</div>`;
  }).join(''),

  skills: () => grid([...tpl('skills').querySelectorAll('section')].map((s) => [
    esc(txt(s.querySelector('h4')).toLowerCase()),
    [...s.querySelectorAll('.chips span')].map((c) => esc(txt(c))).join(', '),
  ])),

  projects: () => `${grid([...tpl('projects').querySelectorAll('.file')].map((f) => [
    link(f.href, txt(f.querySelector('b'))),
    `<span class="t-dim">${esc(txt(f.querySelector('small')))}</span>`,
  ]))}<div class="t-dim t-gap">Type <span class="t-key">open projects</span> for the Finder view.</div>`,

  contact: () => grid([...tpl('contact').querySelectorAll('.start-list a')].map((a) => [
    esc(txt(a.querySelector('b')).toLowerCase()),
    link(a.getAttribute('href'), txt(a.querySelector('small'))),
  ])),

  date: () => esc(ktmDate()),

  neofetch: () => {
    const f = facts();
    // "JB" drawn on a pixel grid: # = filled
    const logo = [
      '.####  ####.',
      '...#.  #...#',
      '...#.  ####.',
      '#..#.  #...#',
      '.##..  ####.',
    ].map((row) => row.replace(/./g, (c) => (c === '#' ? '██' : '  '))).join('\n');
    const rows = [
      ['OS', 'Jeevan OS (web)'],
      ['Host', f['Based in']],
      ['Role', f.Role],
      ['Focus', f.Focus],
      ['Exploring', f.Exploring],
      ['Studying', f.Studying],
      ['Uptime', uptime()],
      ['Resolution', `${innerWidth}x${innerHeight}`],
      ['Shell', 'jbsh'],
      ['Font', 'JetBrains Mono'],
    ];
    const swatch = ['#14122a', '#3b2f63', '#b8688a', '#f4a77c', '#0ea5e9', '#34d399', '#f4f1fa']
      .map((c) => `<span style="background:${c}"></span>`).join('');
    return `<div class="t-neo"><pre class="t-logo">${logo}</pre><div><div><span class="tp-user">jeevan</span>@<span class="tp-user">jb-os</span></div><div class="t-dim">────────────</div>${grid(rows.map(([k, v]) => [k, esc(v || '')]))}<div class="t-swatch">${swatch}</div></div></div>`;
  },
};
