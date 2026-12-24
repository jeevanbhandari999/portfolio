/* ─────────────────────────────────────────
   Music: now playing
   In the menu bar on computers, a small round button on phones.
   ───────────────────────────────────────── */

const mbMusic = $('#mbMusic');
const phMusic = document.createElement('button');
phMusic.className = 'ph-music';
phMusic.hidden = true;
phMusic.innerHTML = '<i class="eq" aria-hidden="true"><b></b><b></b><b></b></i>';
desktop.appendChild(phMusic);
[mbMusic, phMusic].forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); openApp('music'); }));
Music.onChange(() => {
  [mbMusic, phMusic].forEach((b) => {
    b.hidden = !Music.playing;
    b.setAttribute('aria-label', `Now playing: ${Music.song.title}`);
  });
  $('span', mbMusic).textContent = Music.song.title;
});
