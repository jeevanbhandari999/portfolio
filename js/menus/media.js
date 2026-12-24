/* ─────────────────────────────────────────
   App menus: media and utilities
   Music, Photos, Weather, Clock, Calendar, Calculator and Paint. Loaded last, so it also draws the bar.
   ───────────────────────────────────────── */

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
