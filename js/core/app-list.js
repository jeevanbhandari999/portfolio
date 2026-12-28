/* ─────────────────────────────────────────
   The list of apps
   Every app has one line here: its title, window size and search words.
   ───────────────────────────────────────── */

const APPS = {
  readme: { title: 'Welcome', label: 'Welcome', w: 560, h: 620 },
  about: { title: 'About Me', label: 'About Me', w: 740, h: 540 },
  experience: { title: 'Experience', label: 'Experience', w: 600, h: 600 },
  projects: { title: 'Projects', label: 'Projects', w: 900, h: 640 },
  skills: { title: 'Skills', label: 'Skills', w: 560, h: 560 },
  contact: { title: 'Contact', label: 'Contact', w: 480, h: 470 },
  resume: { title: 'Resume.pdf', label: 'Resume.pdf', w: 640, h: 760 },
  terminal: { title: 'Terminal', label: 'Terminal', w: 680, h: 460 },
  notes: { title: 'Notes', label: 'Notes', w: 660, h: 480, keys: 'notes now uses tools reading list' },
  settings: { title: 'Settings', label: 'Settings', w: 800, h: 600, keys: 'settings preferences system theme wallpaper accent colour color dark night dawn dock menu bar appearance' },
  music: { title: 'Music', label: 'Music', w: 820, h: 560, keys: 'music songs player audio sound spotify playlist play listen' },
  photos: { title: 'Photos', label: 'Photos', w: 880, h: 600, keys: 'photos gallery pictures images album slideshow wallpaper' },
  weather: { title: 'Weather', label: 'Weather', w: 560, h: 660, keys: 'weather forecast temperature rain kathmandu pokhara' },
  clock: { title: 'Clock', label: 'Clock', w: 520, h: 600, keys: 'clock world time stopwatch timer countdown' },
  calendar: { title: 'Calendar', label: 'Calendar', w: 780, h: 560, hidden: true, keys: 'calendar date month event schedule' },
  calculator: { title: 'Calculator', label: 'Calculator', w: 330, h: 520, hidden: true, keys: 'calculator math sum add' },
  paint: { title: 'Paint', label: 'Paint', w: 980, h: 620, hidden: true, keys: 'paint draw sketch art brush' },
  games: { title: 'Games', label: 'Games', w: 640, h: 320, keys: 'games play fun arcade folder' },
  snake: { title: 'Snake', label: 'Snake', w: 460, h: 560, hidden: true, keys: 'game play snake arcade' },
  puzzle: { title: 'Sliding Puzzle', label: 'Puzzle', w: 480, h: 590, hidden: true, keys: 'game play puzzle slide fifteen 15' },
  memory: { title: 'Memory Match', label: 'Memory', w: 500, h: 600, hidden: true, keys: 'game play memory cards match' },
  tiles: { title: '2048', label: '2048', w: 460, h: 600, hidden: true, keys: 'game play 2048 tiles numbers merge' },
  site: { title: 'About This Site', label: 'About This Site', w: 380, h: 510, hidden: true },
  trash: { title: 'Trash', label: 'Trash', w: 640, h: 440, hidden: true, keys: 'trash bin deleted recycle empty delete' },
  phone: { title: 'Phone Preview', label: 'Phone Preview', w: 392, h: 820, hidden: true, keys: 'phone mobile ios iphone android preview' },
};
// Pinned to the dock. Any other app joins the dock while it's open (like macOS).
// The last one sits after the divider.
const DOCK_APPS = ['about', 'experience', 'projects', 'contact', 'terminal', 'music', 'photos', 'settings', 'resume', 'trash'];
const APP_INIT = {}; // id -> fn(win), runs when an app's window is created.
// It may return { pause, resume, destroy } so the app can stop work while
// minimised and clean up when closed (games use this).
const MOBILE_DOCK = ['about', 'projects', 'experience', 'contact'];
