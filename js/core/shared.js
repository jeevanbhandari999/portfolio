/* ─────────────────────────────────────────
   Shared pieces
   Small helpers and page elements that the other files use.
   ───────────────────────────────────────── */

// Fills every [data-icon] placeholder (the icons themselves are in js/core/icons.js)
function paintIcons(root) {
  root.querySelectorAll('[data-icon]').forEach((el) => {
    el.innerHTML = el.dataset.icon === 'folder' ? folderIcon() : appIcon(el.dataset.icon);
  });
}

const $ = (s, r = document) => r.querySelector(s);
const desktop = $('#desktop');
const winLayer = $('#windows');
const iconsEl = $('#icons');
const dock = $('#dock');
const mbApp = $('#mbApp');
// phones, held upright or sideways (keep in step with the @media rules and css/phone/)
const phoneMedia = matchMedia('(max-width: 760px), (max-height: 500px) and (hover: none)');
const isPhone = () => phoneMedia.matches;
if (isPhone()) delete APPS.phone; // no phone inside the phone
const isWinStyle = () => document.documentElement.dataset.os === 'windows';
const reducedMotion = () => document.documentElement.dataset.motion === 'reduce' || matchMedia('(prefers-reduced-motion: reduce)').matches;

const open = new Map(); // id -> window element
let zTop = 10;
let cascade = 0;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tpl = (id) => document.getElementById(`tpl-${id}`).content;
const txt = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
const visibleApps = () => Object.keys(APPS).filter((id) => !APPS[id].hidden);
const link = (href, label) => `<a href="${esc(href)}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${esc(label)}</a>`;
const grid = (rows) => `<div class="t-grid">${rows.map(([k, v]) => `<span class="t-key">${k}</span><span>${v}</span>`).join('')}</div>`;

const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};

const readJSON = (key, fallback) => { try { return JSON.parse(store.get(key)) ?? fallback; } catch { return fallback; } };

const anyOverlayOpen = () => !!document.querySelector('.spotlight.open, .ctx.open, .launchpad.open') || !lockEl.hidden;

let deskReady = false; // true once the desktop is showing (see js/desktop/boot.js)
