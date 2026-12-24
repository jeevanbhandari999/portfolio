/* ─────────────────────────────────────────
   App menus: games
   ───────────────────────────────────────── */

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
