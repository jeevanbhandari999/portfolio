/* ─────────────────────────────────────────
   Music: now playing
   In the menu bar.
   ───────────────────────────────────────── */

const mbMusic = $('#mbMusic');
mbMusic.addEventListener('click', (e) => { e.stopPropagation(); openApp('music'); });
Music.onChange(() => {
  mbMusic.hidden = !Music.playing;
  mbMusic.setAttribute('aria-label', `Now playing: ${Music.song.title}`);
  $('span', mbMusic).textContent = Music.song.title;
});
