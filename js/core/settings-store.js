/* ─────────────────────────────────────────
   Saved settings
   Loads, saves and applies the choices made in Settings.
   ───────────────────────────────────────── */

// Saved as one JSON object; the inline <head> script applies it before paint.
const SETTINGS_KEY = 'jb-settings';
const SETTINGS_DEFAULT = { time: 'dusk', accent: '#0ea5e9', motion: 'auto', magnify: true, autohide: true, chrome: 'auto', phone: 'auto', look: 'dark', dockSize: 54, dots: true, titleClick: 'zoom', menubar: 'never', mbStatus: true, mbSearch: true, clockDay: true, clockDate: true, clock24: false, clockSecs: false, bright: 100, night: false, warmth: 50, solid: false, contrast: false, text: 'default', spotApps: true, spotActions: true, spotSettings: true, lockOnStart: true, hello: true, lockIdle: '0', wp: 'photos', shuffle: 'fifteen-seconds', random: true };
// on/off settings that map straight onto a switch in Settings
const SWITCHES = ['mbStatus', 'mbSearch', 'clockDay', 'clockDate', 'clock24', 'clockSecs', 'night', 'solid', 'contrast', 'spotApps', 'spotActions', 'spotSettings', 'lockOnStart', 'hello'];
const prefersLight = matchMedia('(prefers-color-scheme: light)');
const loadSettings = () => {
  try { return { ...SETTINGS_DEFAULT, ...JSON.parse(store.get(SETTINGS_KEY) || '{}') }; } catch { return { ...SETTINGS_DEFAULT }; }
};
function applySettings(st) {
  const d = document.documentElement;
  if (st.time === 'dusk') delete d.dataset.time; else d.dataset.time = st.time;
  if (st.accent === SETTINGS_DEFAULT.accent) d.style.removeProperty('--accent'); else d.style.setProperty('--accent', st.accent);
  if (st.motion === 'reduce') d.dataset.motion = 'reduce'; else delete d.dataset.motion;
  if (st.magnify) delete d.dataset.magnify; else d.dataset.magnify = 'off';
  if (!st.magnify) dock.querySelectorAll('.dock-item').forEach((it) => it.style.setProperty('--s', 1));
  if (st.wp === 'photos') d.dataset.wp = 'photos'; else delete d.dataset.wp;
  // Window style: 'auto' follows the visitor's OS
  const winStyle = st.chrome === 'auto' ? (/^win/i.test(navigator.userAgentData?.platform || navigator.platform || '') ? 'windows' : 'mac') : st.chrome;
  if (winStyle === 'windows') d.dataset.os = 'windows'; else delete d.dataset.os;
  document.querySelectorAll('.win .light.max').forEach((b) => b.setAttribute('aria-label', winStyle === 'windows' ? 'Maximise' : 'Zoom'));
  // Phone style: 'auto' follows the visitor's phone (css/phone does the rest)
  d.dataset.phone = st.phone === 'auto' ? (/android/i.test(navigator.userAgent) ? 'android' : 'ios') : st.phone;
  dock.setAttribute('aria-label', winStyle === 'windows' ? 'Taskbar' : 'Dock');
  const startName = winStyle === 'windows' ? 'Start' : 'Applications';
  startBtn.setAttribute('aria-label', startName);
  $('.tip', startBtn).textContent = startName;
  // Appearance: 'auto' follows the device's light/dark setting (and keeps following it)
  const light = st.look === 'light' || (st.look === 'auto' && prefersLight.matches);
  if (light) d.dataset.theme = 'light'; else delete d.dataset.theme;
  if (st.dockSize === SETTINGS_DEFAULT.dockSize) d.style.removeProperty('--dock-icon'); else d.style.setProperty('--dock-icon', `${st.dockSize}px`);
  if (st.dots) delete d.dataset.dots; else d.dataset.dots = 'off';
  if (st.menubar === 'auto') d.dataset.menubar = 'auto'; else { delete d.dataset.menubar; document.body.classList.remove('mb-shown'); }
  if (st.mbStatus) delete d.dataset.mbstatus; else d.dataset.mbstatus = 'off';
  if (st.mbSearch) delete d.dataset.mbsearch; else d.dataset.mbsearch = 'off';
  tick();
  // Displays: brightness dims the screen, Night Shift warms it
  if (st.bright < 100) d.style.setProperty('--dim', ((100 - st.bright) / 100) * 0.7); else d.style.removeProperty('--dim');
  if (st.night) d.style.setProperty('--warmth', (st.warmth / 100) * 0.55); else d.style.removeProperty('--warmth');
  // Accessibility
  if (st.solid) d.dataset.solid = 'on'; else delete d.dataset.solid;
  if (st.contrast) d.dataset.contrast = 'more'; else delete d.dataset.contrast;
  if (st.text !== 'default') d.dataset.text = st.text; else delete d.dataset.text;
  if (typeof scheduleShuffle === 'function') scheduleShuffle(st);
  if (st.autohide) d.dataset.dock = 'auto'; else { delete d.dataset.dock; document.body.classList.remove('dock-shown'); }
  const night = st.time === 'night';
  document.querySelector('meta[name="theme-color"]').content = night ? '#04050d' : st.time === 'dawn' ? '#5d7fb9' : '#14122a';
}
prefersLight.addEventListener('change', () => { if (loadSettings().look === 'auto') applySettings(loadSettings()); });
function saveSettings(st) {
  const diff = {};
  Object.keys(st).forEach((k) => { if (st[k] !== SETTINGS_DEFAULT[k]) diff[k] = st[k]; });
  store.set(SETTINGS_KEY, JSON.stringify(diff));
  applySettings(st);
}

// Phone Preview is this same site in a phone-sized frame, so a change on either
// side (they share saved settings) shows up on the other straight away
addEventListener('storage', (e) => {
  if (e.key !== SETTINGS_KEY) return;
  applySettings(loadSettings());
  open.forEach((w) => w.api?.reload?.());
});
