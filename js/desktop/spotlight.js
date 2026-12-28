/* ─────────────────────────────────────────
   Spotlight
   Search every app and action (⌘K or Ctrl K).
   ───────────────────────────────────────── */

const EMAIL = 'bhandarijeevan320@gmail.com';
const spotlight = $('#spotlight');
const slInput = $('#slInput');
const slList = $('#slList');
let slItems = [];
let slIndex = 0;
let slReturnFocus = null;

const ACTIONS = [
  ...Object.entries(APPS).map(([id, app]) => ({
    title: app.title, sub: 'Application', icon: id, cat: 'app', keys: `open app ${id} ${app.label} ${app.keys || ''}`, run: () => openApp(id),
  })),
  // every Settings pane, so "night shift" or "dock size" jumps straight there
  ...[
    ['appearance', 'Appearance', 'light dark mode auto accent colour color theme window style'],
    ['dock', 'Desktop & Dock', 'dock size magnification hide indicators title bar double-click'],
    ['displays', 'Displays', 'brightness dim night shift warm screen'],
    ['menubar', 'Menu Bar', 'menu bar hide clock 24-hour seconds date'],
    ['wallpaper', 'Wallpaper', 'wallpaper background photo shuffle himalaya'],
    ['accessibility', 'Accessibility', 'reduce motion transparency contrast text size larger'],
    ['spotlight', 'Spotlight', 'spotlight search results shortcut'],
    ['lock', 'Lock Screen', 'lock screen inactive idle password'],
    ['general', 'General', 'about restart reset defaults'],
  ].map(([pane, title, keys]) => ({
    title, sub: 'Settings', icon: 'settings', cat: 'setting', keys: `settings preferences ${keys}`, run: () => openSettings(pane),
  })),
  {
    title: 'Next Wallpaper', sub: 'Shuffle to another picture', icon: 'settings', keys: 'wallpaper background next shuffle change photo picture',
    run: () => {
      if (!isPhotoWall()) {
        const st = loadSettings();
        st.wp = 'photos';
        saveSettings(st);
      }
      nextWallpaper();
    },
  },
  { title: 'Play or Pause Music', sub: 'Music', icon: 'music', keys: 'music play pause song stop', run: () => Music.toggle() },
  { title: 'Next Song', sub: 'Music', icon: 'music', keys: 'music next skip song track', run: () => Music.next() },
  { title: 'Make Me Smile', sub: 'A small celebration', icon: 'readme', keys: 'smile happy confetti celebrate party welcome hello', run: () => sayHello(true) },
  {
    title: 'Copy Email', sub: EMAIL, icon: 'contact', keys: 'copy email mail address contact',
    run: async () => toast(await copyText(EMAIL) ? 'Email copied to clipboard' : `Couldn't copy. Email: ${EMAIL}`),
  },
  {
    title: 'Open GitHub', sub: 'github.com/jeevanbhandari999', icon: 'github', keys: 'github code repos source',
    run: () => window.open('https://github.com/jeevanbhandari999', '_blank', 'noopener'),
  },
  {
    title: 'Open LinkedIn', sub: 'linkedin.com/in/jeevan-bhandari', icon: 'linkedin', keys: 'linkedin in profile connect',
    run: () => window.open('https://www.linkedin.com/in/jeevan-bhandari/', '_blank', 'noopener'),
  },
  {
    title: 'Download Résumé', sub: 'Jeevan_Bhandari_Resume.pdf', icon: 'resume', keys: 'download resume cv pdf',
    run: () => {
      const a = document.createElement('a');
      a.href = 'assets/Jeevan_Bhandari_Resume.pdf';
      a.download = 'Jeevan_Bhandari_Resume.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
    },
  },
];

// Fuzzy match: every word of the query must appear (in any order) as a
// subsequence of the text; consecutive letters and word starts score higher.
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function fuzzyWord(q, t) {
  if (t.startsWith(q)) return 100 + q.length * 4;
  // the first letter has to start a word, so "pro" finds Projects, not "apP...ROw"
  let from = -1;
  for (let i = t.indexOf(q[0]); i >= 0; i = t.indexOf(q[0], i + 1)) {
    if (i === 0 || /[\s./-]/.test(t[i - 1])) { from = i; break; }
  }
  if (from < 0) return 0;
  let score = 0;
  let streak = 0;
  for (const c of q) {
    const at = t.indexOf(c, from);
    if (at < 0) return 0;
    streak = at === from ? streak + 1 : 0;
    score += 1 + streak * 3 + (at === 0 || t[at - 1] === ' ' ? 5 : 0);
    from = at + 1;
  }
  return score;
}
function fuzzy(query, text) {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  const t = fold(text);
  let total = 0;
  for (const w of words) {
    const s = fuzzyWord(w, t);
    if (!s) return 0;
    total += s;
  }
  return total;
}

function renderSpotlight() {
  const q = slInput.value.trim();
  // Settings → Spotlight chooses which kinds of result appear
  let p = {};
  try { p = JSON.parse(store.get('jb-settings') || '{}'); } catch { /* defaults */ }
  const allowed = { app: p.spotApps !== false, action: p.spotActions !== false, setting: p.spotSettings !== false };
  const pool = ACTIONS.filter((a) => allowed[a.cat || 'action']);
  slItems = pool
    .map((a) => ({ a, s: Math.max(fuzzy(q, a.title), fuzzy(q, a.keys) * 0.7) }))
    .filter((r) => r.s > 0)
    .sort((x, y) => y.s - x.s)
    .map((r) => r.a);
  if (!q) slItems = pool.filter((a) => a.cat !== 'setting' && !a.deep); // keep the empty list short
  slIndex = Math.min(slIndex, Math.max(0, slItems.length - 1));
  slList.innerHTML = slItems.length
    ? slItems.map((a, i) => `<li role="option" id="sl-${i}" class="sl-item${i === slIndex ? ' active' : ''}" aria-selected="${i === slIndex}" data-i="${i}"><i class="app-ico">${appIcon(a.icon)}</i><span><b>${esc(a.title)}</b><small>${esc(a.sub)}</small></span><kbd>↵</kbd></li>`).join('')
    : '<li class="sl-empty">No results. Try “resume” or “email”.</li>';
  slInput.setAttribute('aria-activedescendant', slItems.length ? `sl-${slIndex}` : '');
}

function moveSpotlight(i) {
  if (!slItems.length) return;
  slIndex = (i + slItems.length) % slItems.length;
  slList.querySelectorAll('.sl-item').forEach((li, n) => {
    li.classList.toggle('active', n === slIndex);
    li.setAttribute('aria-selected', n === slIndex);
  });
  slInput.setAttribute('aria-activedescendant', `sl-${slIndex}`);
  slList.children[slIndex].scrollIntoView({ block: 'nearest' });
}

const spotlightOpen = () => spotlight.classList.contains('open');

function openSpotlight() {
  if (spotlightOpen()) { slInput.select(); return; }
  slReturnFocus = document.activeElement;
  slInput.value = '';
  slIndex = 0;
  renderSpotlight();
  spotlight.classList.add('open');
  slInput.focus();
}

function closeSpotlight() {
  if (!spotlightOpen()) return;
  spotlight.classList.remove('open');
  slInput.blur();
  if (slReturnFocus && document.contains(slReturnFocus)) slReturnFocus.focus({ preventScroll: true });
}

function runSpotlight(i) {
  const action = slItems[i];
  if (!action) return;
  slReturnFocus = null; // the action decides where focus goes next
  closeSpotlight();
  action.run();
}

slInput.addEventListener('input', () => { slIndex = 0; renderSpotlight(); });
slInput.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); moveSpotlight(slIndex + 1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); moveSpotlight(slIndex - 1); }
  else if (e.key === 'Enter') { e.preventDefault(); runSpotlight(slIndex); }
  else if (e.key === 'Escape') { e.preventDefault(); closeSpotlight(); }
  else if (e.key === 'Tab') { e.preventDefault(); moveSpotlight(slIndex + (e.shiftKey ? -1 : 1)); }
});
slList.addEventListener('mousemove', (e) => {
  const li = e.target.closest('.sl-item');
  if (li && +li.dataset.i !== slIndex) moveSpotlight(+li.dataset.i);
});
slList.addEventListener('click', (e) => {
  const li = e.target.closest('.sl-item');
  if (li) runSpotlight(+li.dataset.i);
});
spotlight.addEventListener('pointerdown', (e) => {
  if (e.target === spotlight) closeSpotlight();
});
$('#mbSearch').addEventListener('click', () => (spotlightOpen() ? closeSpotlight() : openSpotlight()));
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (spotlightOpen()) closeSpotlight(); else openSpotlight();
  } else if (e.key === 'Escape' && spotlightOpen()) {
    e.preventDefault();
    closeSpotlight();
  }
});
