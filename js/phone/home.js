/* ─────────────────────────────────────────
   Phone: home screen
   ───────────────────────────────────────── */

const inPreview = 'preview' in document.documentElement.dataset; // Phone Preview on a computer
const isAndroid = () => document.documentElement.dataset.phone === 'android';

// A card that says who this is, then the apps that aren't already in the dock.
iconsEl.insertAdjacentHTML('beforebegin', `
  <button class="ph-card" data-open="about">
    <img src="assets/jeevan.jpg" alt="" width="64" height="64">
    <span><b>Jeevan Bhandari</b><span class="ph-role">iOS Engineer · Flutter Developer</span>
    <small><i class="dot"></i><span class="ph-now"></span></small></span>
  </button>`);
[['github', 'GitHub', GITHUB_URL], ['linkedin', 'LinkedIn', LINKEDIN_URL]].forEach(([id, label, href]) => {
  iconsEl.insertAdjacentHTML('beforeend', `<a class="d-icon ph-link" href="${href}" target="_blank" rel="noopener"><i class="app-ico">${appIcon(id)}</i><span>${label}</span></a>`);
});
desktop.insertAdjacentHTML('beforeend', `
  <button class="ph-search" aria-label="Search">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.7-1.8L20 20"/></svg><span>Search</span>
  </button>`);
$('.ph-search').addEventListener('click', () => openSpotlight());

const phNow = () => {
  $('.ph-now').textContent = `${new Date().toLocaleTimeString('en-US', { timeZone: 'Asia/Kathmandu', hour: 'numeric', minute: '2-digit' })} in Kathmandu`;
};
phNow();
setInterval(phNow, 5000);
