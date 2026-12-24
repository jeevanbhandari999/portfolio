/* ─────────────────────────────────────────
   Wallpaper tint
   The colour tints for the drawn wallpaper.
   ───────────────────────────────────────── */

const WALLS = [
  { id: 'dusk', name: 'Original' },
  { id: 'twilight', name: 'Cool' },
  { id: 'rose', name: 'Rose' },
];

let wallIndex = Math.max(0, WALLS.findIndex((w) => w.id === store.get('jb-wallpaper')));
function applyWall() {
  const { id } = WALLS[wallIndex];
  if (id === 'dusk') delete document.documentElement.dataset.wall;
  else document.documentElement.dataset.wall = id;
  document.querySelectorAll('.win[data-app="settings"]').forEach((w) => w.api?.sync?.());
}
function cycleWallpaper() {
  wallIndex = (wallIndex + 1) % WALLS.length;
  applyWall();
  store.set('jb-wallpaper', WALLS[wallIndex].id);
  toast(`Wallpaper tint: ${WALLS[wallIndex].name}`);
}
applyWall();
