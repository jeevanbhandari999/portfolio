/* ─────────────────────────────────────────
   Projects: picture viewer
   Opens a screenshot large, with next and previous.
   ───────────────────────────────────────── */

const caseImg = (n) => `assets/projects/${n}.webp`;
const CASE_ICONS = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m14.5 5-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m9.5 5 7 7-7 7"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="m6 6 12 12M18 6 6 18"/></svg>',
  play: '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5Z"/></svg><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>',
};

const viewer = document.createElement('dialog');
viewer.className = 'cs-viewer';
viewer.setAttribute('aria-label', 'Screenshots');
viewer.innerHTML = `
  <button class="cv-btn cv-close" aria-label="Close">${CASE_ICONS.close}</button>
  <button class="cv-btn cv-prev" aria-label="Previous picture">${CASE_ICONS.back}</button>
  <figure><img alt=""><figcaption></figcaption></figure>
  <button class="cv-btn cv-next" aria-label="Next picture">${CASE_ICONS.next}</button>`;
document.body.appendChild(viewer);
let viewShots = [];
let viewAt = 0;
function viewShot(i) {
  viewAt = (i + viewShots.length) % viewShots.length;
  const [file, words] = viewShots[viewAt];
  const img = $('img', viewer);
  img.src = caseImg(file);
  img.alt = words;
  $('figcaption', viewer).textContent = `${words} · ${viewAt + 1}\u00a0of\u00a0${viewShots.length}`;
}
viewer.addEventListener('click', (e) => {
  if (e.target.closest('.cv-prev')) viewShot(viewAt - 1);
  else if (e.target.closest('.cv-next')) viewShot(viewAt + 1);
  else if (!e.target.closest('img, figcaption')) viewer.close();
});
viewer.addEventListener('keydown', (e) => {
  e.stopPropagation(); // the window underneath shouldn't react
  if (e.key === 'Escape') { e.preventDefault(); viewer.close(); }
  if (e.key === 'ArrowLeft') viewShot(viewAt - 1);
  if (e.key === 'ArrowRight') viewShot(viewAt + 1);
});
let viewFrom = null;
viewer.addEventListener('touchstart', (e) => { viewFrom = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
viewer.addEventListener('touchend', (e) => {
  if (viewFrom === null) return;
  const dx = e.changedTouches[0].clientX - viewFrom;
  viewFrom = null;
  if (Math.abs(dx) > 45) viewShot(viewAt + (dx < 0 ? 1 : -1));
});
