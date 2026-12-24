/* ─────────────────────────────────────────
   Projects
   Live from GitHub.
   ───────────────────────────────────────── */

// The curated list in the template always shows. When GitHub answers, each
// project gets its language, stars and last update, and any other public repo
// is added after them. Cached for the session; offline falls back silently.
const GH_USER = 'jeevanbhandari999';
const GH_CACHE = 'jb-gh-repos';
const GH_SKIP = new Set([GH_USER.toLowerCase(), 'portfolio']);
const LANG_COLORS = { Dart: '#00b4ab', Swift: '#f05138', JavaScript: '#f1e05a', TypeScript: '#3178c6', Go: '#00add8', CSS: '#563d7c', HTML: '#e34c26', Kotlin: '#a97bff', Java: '#b07219' };
const MOBILE_LANGS = new Set(['Dart', 'Swift', 'Kotlin', 'Java', 'Objective-C']);

function timeAgo(iso) {
  const s = (Date.now() - new Date(iso)) / 1000;
  const units = [[31536000, 'yr'], [2592000, 'mo'], [604800, 'wk'], [86400, 'day'], [3600, 'hr'], [60, 'min']];
  for (const [sec, u] of units) {
    const n = Math.floor(s / sec);
    if (n >= 1) return `${n} ${u}${n > 1 && u !== 'mo' && u !== 'yr' ? 's' : ''} ago`;
  }
  return 'just now';
}

async function fetchRepos() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(GH_CACHE) || 'null');
    if (cached && Date.now() - cached.at < 15 * 60 * 1000) return cached.repos;
  } catch { /* ignore */ }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const res = await fetch(`https://api.github.com/users/${GH_USER}/repos?sort=pushed&per_page=12`, {
      headers: { Accept: 'application/vnd.github+json' }, signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const repos = (await res.json()).map((r) => ({
      name: r.name, url: r.html_url, desc: r.description, lang: r.language,
      stars: r.stargazers_count, pushed: r.pushed_at, fork: r.fork,
    }));
    try { sessionStorage.setItem(GH_CACHE, JSON.stringify({ at: Date.now(), repos })); } catch { /* full */ }
    return repos;
  } finally {
    clearTimeout(timer);
  }
}

APP_INIT.projects = (win) => {
  const grid = $('.finder-grid', win);
  const side = $('.finder-side', win);
  const count = $('.fs-count', win);
  const src = $('.fs-src', win);
  let filter = 'all';
  let alive = true;

  const applyFilter = () => {
    const files = [...grid.querySelectorAll('.file')];
    if (filter === 'recent') {
      files.sort((a, b) => (b.dataset.pushed || '').localeCompare(a.dataset.pushed || ''));
      files.forEach((f) => grid.appendChild(f));
    } else {
      files.sort((a, b) => +a.dataset.order - +b.dataset.order).forEach((f) => grid.appendChild(f));
    }
    let shown = 0;
    files.forEach((f) => {
      const gone = !!f.dataset.repo && inTrash(f.dataset.repo);
      const hide = (filter === 'mobile' || filter === 'web') && f.dataset.cat !== filter;
      f.classList.toggle('hide', hide);
      f.classList.toggle('trashed', gone);
      if (!hide && !gone) shown++;
    });
    count.textContent = `${shown} item${shown === 1 ? '' : 's'}`;
  };

  // Finder-style deleting: a trash button on hover, or Delete / ⌘⌫ on a focused folder
  const DEL_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>';
  const addDel = (f) => {
    if (!f.dataset.repo || f.querySelector('.file-del')) return;
    f.insertAdjacentHTML('beforeend', `<span class="file-del" role="button" aria-label="Move ${esc(f.querySelector('b').textContent)} to Trash" title="Move to Trash">${DEL_ICON}</span>`);
  };
  const trashFile = (f) => moveToTrash({ repo: f.dataset.repo, name: f.querySelector('b').textContent, sub: f.querySelector('small')?.textContent || '' });
  grid.addEventListener('click', (e) => {
    const del = e.target.closest('.file-del');
    if (!del) return;
    e.preventDefault();
    e.stopPropagation();
    trashFile(del.closest('.file'));
  });
  grid.addEventListener('keydown', (e) => {
    const f = e.target.closest('.file');
    if (f?.dataset.repo && (e.key === 'Delete' || (e.key === 'Backspace' && (e.metaKey || e.ctrlKey)))) {
      e.preventDefault();
      trashFile(f);
    }
  });

  [...grid.querySelectorAll('.file')].forEach((f, i) => { f.dataset.order = i; addDel(f); });
  side.addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    filter = b.dataset.filter;
    side.querySelectorAll('[data-filter]').forEach((x) => x.classList.toggle('active', x === b));
    applyFilter();
  });
  applyFilter();

  src.textContent = 'Checking GitHub…';
  fetchRepos().then((repos) => {
    if (!alive) return;
    const byName = new Map(repos.map((r) => [r.name.toLowerCase(), r]));
    const meta = (r) => `<em class="file-meta">${r.lang ? `<span class="lang-dot" style="--lc:${LANG_COLORS[r.lang] || '#9ca3af'}"></span>${esc(r.lang)} · ` : ''}${r.stars ? `★ ${r.stars} · ` : ''}${esc(timeAgo(r.pushed))}</em>`;
    let order = grid.children.length;

    grid.querySelectorAll('.file[data-repo]').forEach((f) => {
      const r = byName.get(f.dataset.repo.toLowerCase());
      byName.delete(f.dataset.repo.toLowerCase());
      if (!r) return;
      f.dataset.pushed = r.pushed;
      f.insertAdjacentHTML('beforeend', meta(r));
    });
    // repos not in the curated list yet: show them too, newest first
    [...byName.values()]
      .filter((r) => !r.fork && !GH_SKIP.has(r.name.toLowerCase()))
      .forEach((r) => {
        const a = document.createElement('a');
        a.className = 'file';
        a.href = r.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.dataset.order = order++;
        a.dataset.repo = r.name;
        a.dataset.pushed = r.pushed;
        a.dataset.cat = MOBILE_LANGS.has(r.lang) ? 'mobile' : 'web';
        const nice = r.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        const fresh = Date.now() - new Date(r.pushed) < 30 * 864e5;
        a.innerHTML = `${fresh ? '<span class="file-new">NEW</span>' : ''}<span class="file-ico">${folderIcon()}</span><b>${esc(nice)}</b><small>${esc(r.desc || r.lang || 'Repository')}</small>${meta(r)}`;
        addDel(a);
        grid.appendChild(a);
      });
    src.textContent = 'Live from GitHub';
    src.classList.add('live');
    applyFilter();
  }).catch(() => {
    if (alive) src.textContent = 'Offline · showing saved list';
  });

  return { destroy: () => { alive = false; }, sync: applyFilter };
};
