/* ─────────────────────────────────────────
   Menus that belong to one app. They sit between the app's name and Window.
   Only things the app can really do are listed. See menus.js for the format.
   ───────────────────────────────────────── */

// ── Shared pieces ────────────────────────
const visit = (url) => window.open(url, '_blank', 'noopener');
const contactLink = (word) => [...tpl('contact').querySelectorAll('.start-list a')].find((a) => a.href.includes(word)).href;
const GITHUB_URL = contactLink('github.com');
const LINKEDIN_URL = contactLink('linkedin.com');
const RESUME_URL = tpl('resume').querySelector('a[download]').getAttribute('href');

async function copyAs(text, what) {
  toast((await copyText(text)) ? `${what} copied` : `Couldn't copy the ${what.toLowerCase()}`);
}
function downloadResume() {
  const a = document.createElement('a');
  a.href = RESUME_URL;
  a.download = '';
  a.click();
}
const press = (win, sel) => $(sel, win)?.click();
const go = (...ids) => ids.map((id) => ({ label: APPS[id].title, run: () => openApp(id) }));

// Edit: Copy works on selected text, Select All selects what's in the window
function editMenu(...extra) {
  return {
    title: 'Edit',
    items: (win) => {
      const picked = String(getSelection());
      return [
        { label: 'Copy', disabled: !picked.trim(), run: () => copyAs(picked, 'Text') },
        { label: 'Select All', run: () => getSelection().selectAllChildren($('.win-body', win)) },
        ...(extra.length ? [null] : []),
        ...extra.map(([label, what, text]) => ({ label, run: () => copyAs(text(win), what) })),
      ];
    },
  };
}
const resumeItems = () => [
  { label: 'Download Résumé', run: downloadResume },
  { label: 'Open Résumé', run: () => openApp('resume') },
];

// ── Desktop (nothing in front) ───────────
APP_MENUS.desktop = [
  {
    title: 'View',
    items: () => [
      { label: isPhotoWall() ? 'Next Wallpaper' : 'Change Wallpaper Tint', run: () => (isPhotoWall() ? nextWallpaper() : cycleWallpaper()) },
      { label: 'Wallpaper Settings…', run: () => openSettings('wallpaper') },
      null,
      { label: 'Show Applications', hint: 'F4', run: () => openLaunchpad() },
      {
        label: document.fullscreenElement ? 'Exit Full Screen' : 'Enter Full Screen',
        disabled: !document.fullscreenEnabled,
        run: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => toast("Full screen isn't available here")),
      },
    ],
  },
  { title: 'Go', items: () => [...go('readme', 'about', 'experience', 'projects', 'skills', 'contact'), null, ...go('terminal', 'notes', 'games', 'trash')] },
];

// ── Portfolio apps ───────────────────────
APP_MENUS.readme = [
  { title: 'Go', items: () => [...go('about', 'experience', 'projects', 'skills'), null, ...go('resume', 'contact')] },
];

APP_MENUS.about = [
  { title: 'File', items: resumeItems },
  editMenu(['Copy Bio', 'Bio', () => [...tpl('about').querySelectorAll('.about-body p')].map(txt).join('\n\n')]),
];

APP_MENUS.experience = [
  { title: 'File', items: resumeItems },
  editMenu(),
  {
    title: 'View',
    items: (win) => {
      const xp = $('.xp', win);
      return [{ label: 'Show Details', checked: !xp.classList.contains('brief'), run: () => xp.classList.toggle('brief') }];
    },
  },
  {
    title: 'Roles',
    items: (win) => [...win.querySelectorAll('.timeline > li')].map((li) => ({
      label: `${txt($('h3', li))}, ${txt($('.t-org', li)).split(' · ')[0]}`,
      hint: txt($('.t-date', li)),
      run: () => {
        li.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
        li.classList.remove('spot');
        void li.offsetWidth; // restart the highlight
        li.classList.add('spot');
      },
    })),
  },
];

APP_MENUS.projects = [
  {
    title: 'File',
    items: () => [
      { label: 'Open GitHub Profile', run: () => visit(GITHUB_URL) },
      null,
      { label: 'Put Back Deleted Projects', disabled: !trash.projects.length, run: () => { trash.projects = []; syncTrash(); toast('Projects put back'); } },
      { label: 'Open Trash', run: () => openApp('trash') },
    ],
  },
  {
    title: 'View',
    items: (win) => [...win.querySelectorAll('.finder-side [data-filter]')].map((b) => ({ label: txt(b), checked: b.classList.contains('active'), run: () => b.click() })),
  },
  {
    title: 'Project',
    items: (win) => {
      const files = [...win.querySelectorAll('.file[data-repo]:not(.hide):not(.trashed)')];
      if (!files.length) return [{ label: 'No projects here', disabled: true, run() {} }];
      const now = win.api.current();
      return [
        ...files.map((f) => (CASES[f.dataset.repo]
          ? { label: txt($('b', f)), checked: f.dataset.repo === now, run: () => win.api.show(f.dataset.repo) }
          : { label: txt($('b', f)), hint: '↗', run: () => visit(f.href) })),
        null,
        { label: 'View Code on GitHub', disabled: !now, run: () => visit($('.cs-code', win).href) },
      ];
    },
  },
];

const skillGroups = (win) => [...win.querySelectorAll('.skills > section')];
APP_MENUS.skills = [
  editMenu(['Copy Skills List', 'Skills list', (win) => skillGroups(win).map((s) => `${txt($('h4', s))}: ${[...s.querySelectorAll('.chips span')].map(txt).join(', ')}`).join('\n')]),
  {
    title: 'View',
    items: (win) => {
      const groups = skillGroups(win);
      const only = groups.filter((g) => !g.hidden);
      const show = (one) => groups.forEach((g) => { g.hidden = !!one && g !== one; });
      return [
        { label: 'All Skills', checked: only.length === groups.length, run: () => show() },
        null,
        ...groups.map((g) => ({ label: txt($('h4', g)), checked: only.length === 1 && only[0] === g, run: () => show(g) })),
      ];
    },
  },
];

APP_MENUS.contact = [
  {
    title: 'Message',
    items: () => [
      { label: 'New Email…', run: () => { location.href = `mailto:${EMAIL}`; } },
      { label: 'Copy Email Address', run: () => copyAs(EMAIL, 'Email address') },
    ],
  },
  {
    title: 'Profiles',
    items: () => [
      { label: 'LinkedIn', hint: '↗', run: () => visit(LINKEDIN_URL) },
      { label: 'GitHub', hint: '↗', run: () => visit(GITHUB_URL) },
      null,
      { label: 'Copy LinkedIn Link', run: () => copyAs(LINKEDIN_URL, 'LinkedIn link') },
      { label: 'Copy GitHub Link', run: () => copyAs(GITHUB_URL, 'GitHub link') },
    ],
  },
];

APP_MENUS.resume = [
  {
    title: 'File',
    items: () => [
      { label: 'Download…', run: downloadResume },
      { label: 'Open in New Tab', run: () => visit(RESUME_URL) },
      null,
      { label: 'Copy Link', run: () => copyAs(new URL(RESUME_URL, location.href).href, 'Résumé link') },
    ],
  },
];

APP_MENUS.site = [
  {
    title: 'File',
    items: () => [
      { label: 'View Source on GitHub', hint: '↗', run: () => visit(`${GITHUB_URL.replace(/\/$/, '')}/portfolio`) },
      { label: 'Copy Site Link', run: () => copyAs(location.origin, 'Site link') },
    ],
  },
];

APP_MENUS.phone = [
  {
    title: 'View',
    items: (win) => [
      ...['ios', 'android'].map((id) => ({ label: id === 'ios' ? 'iOS' : 'Android', checked: document.documentElement.dataset.phone === id, run: () => press(win, `[data-pv="${id}"]`) })),
      null,
      { label: 'Restart Phone', run: () => $('iframe', win).contentWindow.location.reload() },
    ],
  },
];

// ── Tools ────────────────────────────────
// type a command into the terminal, just like the visitor would
function termRun(win, cmd) {
  const input = $('.term-input', win);
  input.value = cmd;
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  if (input.isConnected) input.focus({ preventScroll: true });
}
APP_MENUS.terminal = [
  {
    title: 'Shell',
    items: (win) => [
      ...[['Who Am I', 'whoami'], ['System Info', 'neofetch'], ['List Projects', 'projects'], ['List Skills', 'skills'], ['Time in Kathmandu', 'date']]
        .map(([label, cmd]) => ({ label, hint: cmd, run: () => termRun(win, cmd) })),
      null,
      { label: 'All Commands', hint: 'help', run: () => termRun(win, 'help') },
      { label: 'Clear', hint: 'clear', run: () => termRun(win, 'clear') },
    ],
  },
  editMenu(),
  {
    title: 'View',
    items: (win) => {
      const term = $('.term', win);
      const size = +(term.style.zoom || 1);
      const set = (z) => { term.style.zoom = z === 1 ? '' : z.toFixed(2); $('.term-input', win).focus({ preventScroll: true }); };
      return [
        { label: 'Bigger Text', disabled: size > 1.7, run: () => set(size + 0.15) },
        { label: 'Smaller Text', disabled: size < 0.8, run: () => set(size - 0.15) },
        { label: 'Actual Size', disabled: size === 1, run: () => set(1) },
      ];
    },
  },
];

APP_MENUS.notes = [
  editMenu(['Copy Note', 'Note', (win) => $('.note', win).innerText.trim()]),
  {
    title: 'Note',
    items: (win) => [...win.querySelectorAll('.notes-list [data-note]')].map((b) => ({
      label: txt($('b', b) || b),
      checked: b.getAttribute('aria-selected') === 'true',
      run: () => b.click(),
    })),
  },
];

APP_MENUS.settings = [
  {
    title: 'Edit',
    items: (win) => [
      { label: 'Find a Setting…', run: () => $('.sys-search input', win).focus() },
      null,
      { label: 'Reset to Defaults', run: () => press(win, '.set-reset') },
    ],
  },
  {
    title: 'View',
    items: (win) => [
      { label: 'Back', disabled: $('.sys-back', win).disabled, run: () => press(win, '.sys-back') },
      { label: 'Forward', disabled: $('.sys-fwd', win).disabled, run: () => press(win, '.sys-fwd') },
      null,
      ...[...win.querySelectorAll('.sys-nav [data-pane]')].map((b) => ({
        label: b.dataset.pane === 'profile' ? 'Jeevan Bhandari' : txt(b),
        checked: b.classList.contains('active') || b.getAttribute('aria-current') === 'page',
        run: () => openSettings(b.dataset.pane),
      })),
    ],
  },
];

APP_MENUS.trash = [
  {
    title: 'File',
    items: (win) => [
      { label: 'Put Back', disabled: $('.trash-back', win).hidden, run: () => press(win, '.trash-back') },
      { label: 'Delete', hint: '⌫', disabled: $('.trash-del', win).hidden, run: () => press(win, '.trash-del') },
      null,
      { label: 'Empty Trash', disabled: $('.trash-empty', win).disabled, run: () => press(win, '.trash-empty') },
      { label: 'Restore Sample Files', disabled: !trash.gone.size, run: () => press(win, '.trash-restore') },
    ],
  },
  { title: 'Go', items: () => go('projects') },
];

// ── Games ────────────────────────────────
const bestItem = (win, key) => ({
  label: 'Reset Best Score', disabled: !+store.get(key), run: () => { win.api.resetBest(); toast('Best score reset'); },
});
const otherGames = (id) => go(...['snake', 'memory', 'puzzle', 'tiles'].filter((g) => g !== id));

APP_MENUS.games = [{ title: 'Game', items: () => otherGames() }];

APP_MENUS.snake = [
  {
    title: 'Game',
    items: (win) => [
      { label: 'New Game', run: () => press(win, '.sn-restart') },
      // opening a menu pauses a running game, so this is the way back in
      { label: 'Resume', hint: 'space', disabled: txt($('.sn-pause', win)) !== 'Resume', run: () => press(win, '.sn-pause') },
      null,
      bestItem(win, 'jb-snake-best'),
      null,
      ...otherGames('snake'),
    ],
  },
];
APP_MENUS.memory = [
  {
    title: 'Game',
    items: (win) => [{ label: 'New Game', run: () => press(win, '.mm-new') }, null, bestItem(win, 'jb-memory-best'), null, ...otherGames('memory')],
  },
];
APP_MENUS.puzzle = [
  {
    title: 'Game',
    items: (win) => [
      { label: 'Shuffle', run: () => press(win, '.pz-shuffle') },
      { label: 'Show Numbers', checked: $('.pz-nums', win).getAttribute('aria-pressed') === 'true', run: () => press(win, '.pz-nums') },
      null,
      bestItem(win, 'jb-puzzle-best'),
      null,
      ...otherGames('puzzle'),
    ],
  },
];

APP_MENUS.tiles = [
  {
    title: 'Game',
    items: (win) => [
      { label: 'New Game', run: () => press(win, '.ti-new') },
      { label: 'Undo', disabled: $('.ti-undo', win).disabled, run: () => press(win, '.ti-undo') },
      null,
      bestItem(win, 'jb-2048-best'),
      null,
      ...otherGames('tiles'),
    ],
  },
];

// ── Media and utilities ──────────────────
APP_MENUS.music = [
  {
    title: 'Controls',
    items: () => [
      { label: Music.playing ? 'Pause' : 'Play', hint: 'space', run: () => Music.toggle() },
      { label: 'Next Song', hint: '→', run: () => Music.next(true) },
      { label: 'Previous Song', hint: '←', run: () => Music.prev() },
      null,
      { label: 'Shuffle', checked: Music.shuffle, run: () => Music.set('shuffle', !Music.shuffle) },
      { label: 'Repeat Song', checked: Music.repeat, run: () => Music.set('repeat', !Music.repeat) },
    ],
  },
  { title: 'Songs', items: () => SONGS.map((s, i) => ({ label: s.title, checked: Music.index === i, run: () => Music.play(i) })) },
];
APP_MENUS.photos = [
  {
    title: 'Image',
    items: (win) => {
      const one = !!win.api.current();
      return [
        { label: 'Set as Wallpaper', disabled: !one, run: () => press(win, '.pic-wall') },
        { label: 'Favourite', checked: one && $('.pic-fav', win).getAttribute('aria-pressed') === 'true', disabled: !one, run: () => press(win, '.pic-fav') },
        null,
        { label: 'Play Slideshow', run: () => win.api.slideshow() },
      ];
    },
  },
  { title: 'View', items: (win) => [...win.querySelectorAll('.ph-albums [data-album]')].map((b) => ({ label: txt($('span', b)), checked: b.getAttribute('aria-pressed') === 'true', run: () => b.click() })) },
];
APP_MENUS.weather = [
  {
    title: 'View',
    items: (win) => [
      ...[...win.querySelectorAll('.wx-place option')].map((o) => ({ label: o.textContent, checked: o.selected, run: () => win.api.place(o.value) })),
      null,
      { label: 'Show in °F', checked: win.api.isF(), run: () => press(win, '.wx-unit') },
      { label: 'Refresh', run: () => win.api.refresh() },
    ],
  },
];
APP_MENUS.clock = [
  { title: 'View', items: (win) => [...win.querySelectorAll('.ck-tabs button')].map((b) => ({ label: txt(b), checked: b.getAttribute('aria-checked') === 'true', run: () => b.click() })) },
];
APP_MENUS.calendar = [
  {
    title: 'View',
    items: (win) => [
      { label: 'Go to Today', run: () => press(win, '.cal-today') },
      { label: 'Next Month', run: () => press(win, '.cal-next') },
      { label: 'Previous Month', run: () => press(win, '.cal-prev') },
    ],
  },
];
APP_MENUS.calculator = [
  { title: 'Edit', items: (win) => [{ label: 'Copy Result', run: () => copyAs(win.api.value(), 'Result') }, { label: 'Clear', hint: 'del', run: () => press(win, '[data-k="AC"]') }] },
];
APP_MENUS.paint = [
  { title: 'File', items: (win) => [{ label: 'Save as PNG…', run: () => press(win, '.pt-save') }, null, { label: 'Clear Drawing', run: () => press(win, '.pt-clear') }] },
  { title: 'Edit', items: (win) => [{ label: 'Undo', disabled: $('.pt-undo', win).disabled, run: () => press(win, '.pt-undo') }] },
];

renderMenuBar();
