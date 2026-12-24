/* ─────────────────────────────────────────
   Trash
   ───────────────────────────────────────── */

// Some old files and pictures to clear out, plus anything moved here from
// Projects. Nothing is really deleted: it all lives in memory, so a reload
// brings every file and project back.
const TRASH_SAMPLES = [
  { id: 's1', kind: 'pic', name: 'Screenshot 2025-03-14 at 9.41 PM.png', pic: 8 },
  { id: 's2', kind: 'pic', name: 'IMG_2041.jpg', pic: 17 },
  { id: 's3', kind: 'zip', name: 'portfolio-v1.zip' },
  { id: 's4', kind: 'txt', name: 'todo-old.txt' },
  { id: 's5', kind: 'pic', name: 'wallpaper-draft.webp', pic: 26 },
  { id: 's6', kind: 'txt', name: 'flutter_build.log' },
  { id: 's7', kind: 'zip', name: 'expense-tracker-apk.zip' },
];
const trash = { gone: new Set(), projects: [] }; // projects: { repo, name, sub }
const trashList = () => [
  ...TRASH_SAMPLES.filter((f) => !trash.gone.has(f.id)),
  ...trash.projects.map((p) => ({ id: `p:${p.repo}`, kind: 'project', name: p.name, sub: p.sub, repo: p.repo })),
];
const inTrash = (repo) => trash.projects.some((p) => p.repo.toLowerCase() === repo.toLowerCase());

function trashIcon(f) {
  if (f.kind === 'pic') return `<img class="t-pic" src="${wpUrl(f.pic, '-thumb')}" alt="" loading="lazy">`;
  if (f.kind === 'project') return folderIcon();
  return fileIcon(f.kind);
}

// tell the dock icon, the Trash window and Projects that something moved
function syncTrash() {
  const full = trashList().length > 0;
  const ico = dock.querySelector('[data-dock="trash"] .app-ico');
  if (ico) ico.innerHTML = appIcon(full ? 'trashfull' : 'trash');
  open.get('trash')?.api?.sync?.();
  open.get('projects')?.api?.sync?.();
}
function moveToTrash(p) {
  if (inTrash(p.repo)) return;
  trash.projects.push(p);
  syncTrash();
  toast(`Moved “${p.name}” to the Trash`);
}

APP_INIT.trash = (win) => {
  const grid = $('.trash-grid', win);
  const none = $('.trash-none', win);
  const count = $('.trash-count', win);
  const backBtn = $('.trash-back', win);
  const delBtn = $('.trash-del', win);
  const emptyBtn = $('.trash-empty', win);
  let sel = null;

  const render = () => {
    const list = trashList();
    if (sel && !list.some((f) => f.id === sel)) sel = null;
    grid.innerHTML = list.map((f) => `<button class="file t-file" role="option" data-id="${f.id}" aria-selected="${f.id === sel}" title="${esc(f.name)}"><span class="file-ico">${trashIcon(f)}</span><b>${esc(f.name)}</b>${f.sub ? `<small>${esc(f.sub)}</small>` : ''}</button>`).join('');
    none.hidden = list.length > 0;
    grid.hidden = !list.length;
    count.textContent = list.length ? `${list.length} item${list.length === 1 ? '' : 's'}` : '';
    emptyBtn.disabled = !list.length;
    delBtn.hidden = !sel;
    backBtn.hidden = !sel || !sel.startsWith('p:');
  };
  // remove with a little shrink, then forget it
  const remove = (ids) => {
    ids.forEach((id) => grid.querySelector(`[data-id="${CSS.escape(id)}"]`)?.classList.add('poof'));
    setTimeout(() => {
      ids.forEach((id) => {
        if (id.startsWith('p:')) trash.projects = trash.projects.filter((p) => `p:${p.repo}` !== id);
        else trash.gone.add(id);
      });
      sel = null;
      syncTrash();
    }, reducedMotion() ? 0 : 220);
  };

  grid.addEventListener('click', (e) => {
    const f = e.target.closest('.t-file');
    sel = f ? f.dataset.id : null;
    render();
    if (sel) grid.querySelector(`[data-id="${CSS.escape(sel)}"]`)?.focus();
  });
  delBtn.addEventListener('click', () => { if (sel) { remove([sel]); toast('Deleted (it comes back when you reload)'); } });
  backBtn.addEventListener('click', () => {
    if (!sel?.startsWith('p:')) return;
    const p = trash.projects.find((x) => `p:${x.repo}` === sel);
    trash.projects = trash.projects.filter((x) => x !== p);
    sel = null;
    syncTrash();
    toast(`Put “${p.name}” back in Projects`);
  });
  emptyBtn.addEventListener('click', () => {
    const ids = trashList().map((f) => f.id);
    if (!ids.length) return;
    remove(ids);
    toast('Trash emptied');
  });
  $('.trash-restore', win).addEventListener('click', () => { trash.gone.clear(); syncTrash(); });
  win.addEventListener('keydown', (e) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); remove([sel]); }
  });
  render();
  return { sync: render };
};
syncTrash();
