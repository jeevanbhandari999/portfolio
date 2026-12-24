/* ─────────────────────────────────────────
   Notes
   ───────────────────────────────────────── */

// ✏️ Jeevan: edit your notes here. Each note has a title, a date (YYYY-MM-DD)
// and a body. Body lines starting with "- " become bullet points; a line
// starting with "## " becomes a small heading. Everything else is a paragraph.
const NOTES = [
  {
    id: 'now',
    title: 'Now',
    date: '2026-12-17',
    body: `What I'm focused on at the moment.
## Work
- Building native iOS apps with Swift and SwiftUI.
- Still shipping cross-platform apps with Flutter when a project calls for it.
## Learning
- Exploring backend engineering with Go and PostgreSQL.
- Reading up on software architecture, performance and scalable apps.
## Studying
- BCA at Aadim National College, Kathmandu.`,
  },
  {
    id: 'uses',
    title: 'Uses',
    date: '2026-12-17',
    body: `The tools on my desk every day.
## Editors & IDEs
- Xcode for Swift and SwiftUI
- Android Studio and VS Code for Flutter
## Design & APIs
- Figma for UI work
- Postman for testing APIs
## Everyday
- Git and GitHub
- Docker for backend experiments`,
  },
  {
    id: 'reading',
    title: 'Reading list',
    date: '2026-12-17',
    body: `Books and articles that shaped how I build apps.
Coming soon. I'm putting this list together.`,
  },
];

function noteHTML(body) {
  let html = '';
  let list = false;
  body.split('\n').forEach((raw) => {
    const line = raw.trim();
    if (!line) return;
    if (line.startsWith('- ')) {
      if (!list) { html += '<ul>'; list = true; }
      html += `<li>${esc(line.slice(2))}</li>`;
      return;
    }
    if (list) { html += '</ul>'; list = false; }
    html += line.startsWith('## ') ? `<h4>${esc(line.slice(3))}</h4>` : `<p>${esc(line)}</p>`;
  });
  return list ? `${html}</ul>` : html;
}

APP_INIT.notes = (win) => {
  const list = $('.notes-list', win);
  const view = $('.note', win);
  const fmtDate = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  list.innerHTML = NOTES.map((n) => {
    const preview = n.body.split('\n').find((l) => l.trim()) || '';
    return `<li><button role="option" data-note="${n.id}"><b>${esc(n.title)}</b><small><time>${esc(fmtDate(n.date).replace(/, \d{4}$/, ''))}</time> ${esc(preview)}</small></button></li>`;
  }).join('');
  const show = (id) => {
    const n = NOTES.find((x) => x.id === id) || NOTES[0];
    list.querySelectorAll('[data-note]').forEach((b) => b.setAttribute('aria-selected', b.dataset.note === n.id));
    view.innerHTML = `<time class="note-date">${esc(fmtDate(n.date))}</time><h2>${esc(n.title)}</h2>${noteHTML(n.body)}`;
    view.scrollTop = 0;
  };
  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-note]');
    if (b) show(b.dataset.note);
  });
  list.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const btns = [...list.querySelectorAll('[data-note]')];
    const i = btns.findIndex((b) => b.getAttribute('aria-selected') === 'true');
    const next = btns[(i + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length];
    next.focus();
    show(next.dataset.note);
  });
  show('now');
};
