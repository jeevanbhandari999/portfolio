/* ─────────────────────────────────────────
   App menus: Terminal, Notes, Settings, Trash
   ───────────────────────────────────────── */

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
