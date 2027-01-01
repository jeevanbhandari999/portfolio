/* ─────────────────────────────────────────
   Phone: home screen pages
   ───────────────────────────────────────── */

// iOS only: swipe sideways for the apps that aren't on the first page.
desktop.insertAdjacentHTML('beforeend', `
  <div class="ph-pages">
    <div class="ph-page"></div>
    <div class="ph-page ph-more"><div class="icons">${['photos', 'weather', 'clock', 'readme', 'calendar', 'calculator', 'paint', 'site'].map((id) => `
      <button class="d-icon" data-open="${id}"><i class="app-ico">${appIcon(id)}</i><span>${id === 'site' ? 'This Site' : APPS[id].label}</span></button>`).join('')}
    </div></div>
  </div>
  <div class="ph-dots">
    <button aria-label="Home screen page 1" aria-current="true"></button><button aria-label="Home screen page 2"></button>
  </div>`);
const pages = $('.ph-pages');
const dots = [...document.querySelectorAll('.ph-dots button')];
$('.ph-page', pages).append($('.ph-card'), iconsEl);
const pageNow = () => Math.round(pages.scrollLeft / (pages.clientWidth || 1));
const showPage = (i) => pages.scrollTo({ left: i * pages.clientWidth, behavior: reducedMotion() ? 'auto' : 'smooth' });
pages.addEventListener('scroll', () => {
  dots.forEach((d, i) => (i === pageNow() ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
}, { passive: true });
dots.forEach((d, i) => d.addEventListener('click', () => showPage(i)));

// Fingers scroll the pages themselves. A mouse (Phone Preview) or a swipe along the dock needs a hand.
let sideFrom = null;
[desktop, dock].forEach((el) => el.addEventListener('pointerdown', (e) => {
  sideFrom = e.pointerType === 'mouse' || el === dock ? { x: e.clientX, y: e.clientY, page: pageNow() } : null;
}));
addEventListener('pointercancel', () => { sideFrom = null; });
addEventListener('pointerup', (e) => {
  if (!sideFrom) return;
  const { x, y, page } = sideFrom;
  sideFrom = null;
  const dx = e.clientX - x;
  if (!isPhone() || open.size || document.documentElement.dataset.phone !== 'ios') return;
  if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(e.clientY - y) * 1.5) return;
  swiped = true;
  setTimeout(() => { swiped = false; }, 60);
  showPage(Math.min(1, Math.max(0, page + (dx < 0 ? 1 : -1))));
});
