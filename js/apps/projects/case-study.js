/* ─────────────────────────────────────────
   Projects: the case study page
   A folder in Projects opens its case study inside the window.
   ───────────────────────────────────────── */

const phoneClip = (clip, poster, label) => `<div class="cs-phone">
        <video src="assets/projects/${clip}.mp4" poster="${caseImg(poster)}" width="480" height="1044" muted loop playsinline preload="none" aria-label="Screen recording: ${esc(label)}"></video>
        <button class="cs-play" aria-label="Play recording">${CASE_ICONS.play}</button>
      </div>`;

// an iPhone Duo, folded and open: the same clip player in two other shapes
const duoClip = (shape, { clip, poster, size: [w, h], label }) => `<div class="cs-phone cs-duo-${shape}">
        <video src="assets/projects/${clip}.mp4" poster="${caseImg(poster)}" width="${w}" height="${h}" muted loop playsinline preload="none" aria-label="Screen recording: ${esc(label)}"></video>
        <button class="cs-play" aria-label="Play recording">${CASE_ICONS.play}</button>
      </div>`;
const duoHTML = (c) => `<section><h3>${esc(c.duo.title)}</h3><p>${esc(c.duo.text)}</p>
      <div class="cs-duo" style="--c1:${c.tint[0]};--c2:${c.tint[1]}">
        <figure>${duoClip('folded', c.duo.folded)}<figcaption>Folded</figcaption></figure>
        <figure>${duoClip('open', c.duo.open)}<figcaption>Open</figcaption></figure>
      </div></section>`;

// a picture's size: web page, phone, or an open iPhone Duo (`wide`)
const shotSize = (c, wide) => (wide ? [1280, 900] : c.kind === 'web' ? [1280, 800] : [540, 1174]);

function caseHTML(name, c, href, next) {
  const [first] = c.shots;
  const hero = c.clip
    ? phoneClip(c.clip, first[0], name)
    : `<button class="cs-browser" data-shot="0" aria-label="Enlarge: ${esc(first[1])}"><i aria-hidden="true"></i><img src="${caseImg(first[0])}" alt="${esc(first[1])}" width="1280" height="800"></button>`;
  const learned = c.learned?.length ? `<section><h3>What I learned</h3><ul class="cs-list">${c.learned.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></section>` : '';
  return `
    <button class="cs-back">${CASE_ICONS.back}<span>All projects</span></button>
    <header class="cs-hero" style="--c1:${c.tint[0]};--c2:${c.tint[1]}">
      <div class="cs-intro">
        <h2 tabindex="-1">${esc(name)}</h2>
        <p>${esc(c.line)}</p>
        ${c.private ? '<span class="cs-private">The code is private</span>' : `<a class="cs-code" href="${esc(href)}" target="_blank" rel="noopener">View the code ↗</a>`}
      </div>
      ${hero}
    </header>
    <dl class="cs-meta">${c.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    ${c.numbers ? `<dl class="cs-nums">${c.numbers.map(([n, what]) => `<div><dt>${esc(what)}</dt><dd>${esc(n)}</dd></div>`).join('')}</dl>` : ''}
    <section><h3>The problem</h3><p>${esc(c.problem)}</p></section>
    ${c.duo ? duoHTML(c) : ''}
    ${c.flows ? `<section><h3>The other side of a booking</h3><div class="cs-flows">${c.flows.map((f) => `
      <div class="cs-flow" style="--c1:${c.tint[0]};--c2:${c.tint[1]}"><div class="cs-stage">${phoneClip(f.clip, f.poster, f.title)}</div><b>${esc(f.title)}</b><p>${esc(f.text)}</p></div>`).join('')}</div></section>` : ''}
    <section><h3>Screens</h3>
      <div class="cs-shots">${c.shots.map(([file, words, wide], i) => `
        <button data-shot="${i}"${wide ? ' class="wide"' : ''} aria-label="Enlarge: ${esc(words)}"><img src="${caseImg(file)}" alt="" loading="lazy" width="${shotSize(c, wide)[0]}" height="${shotSize(c, wide)[1]}"><span>${esc(words)}</span></button>`).join('')}
      </div>
    </section>
    <section><h3>What it does</h3><ul class="cs-list">${c.does.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></section>
    <section><h3>How it’s built</h3>${c.layers ? `<ol class="cs-layers">${c.layers.map(([t, d]) => `<li><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol>` : ''}<div class="cs-why">${c.decisions.map(([t, d]) => `<div><b>${esc(t)}</b><p>${esc(d)}</p></div>`).join('')}</div></section>
    ${learned}
    <footer class="cs-foot"><small>${esc(c.note || 'Recorded in the iOS Simulator with sample data.')}</small>
      ${next ? `<button data-case="${esc(next.repo)}"><small>Next project</small><b>${esc(next.name)}</b>${CASE_ICONS.next}</button>` : ''}</footer>`;
}

const initFinder = APP_INIT.projects;
APP_INIT.projects = (win) => {
  const finder = $('.finder', win);
  const grid = $('.finder-grid', win);
  const body = $('.win-body', win);
  const title = $('.win-title', win);
  const page = document.createElement('article');
  page.className = 'cs';
  page.hidden = true;
  $('.finder-main', win).appendChild(page);

  // the picture that peeks out of each folder
  Object.entries(CASES).forEach(([repo, c]) => {
    const f = $(`.file[data-repo="${repo}"]`, grid);
    if (c.lead && f) { // a banner above the folders, which opens the same page as its folder
      f.dataset.lead = '';
      grid.insertAdjacentHTML('afterbegin', `<a class="lead-card" data-repo="${repo}" href="${esc(f.href)}" target="_blank" rel="noopener" style="--c1:${c.tint[0]};--c2:${c.tint[1]}">
        <span class="lead-text"><b>${esc(txt($('b', f)))}</b><span>${esc(c.line)}</span><small>${esc(txt($('small', f)))}</small></span>
        <span class="lead-shots" aria-hidden="true"><img src="${caseImg(c.shots[1][0])}" alt="" width="540" height="1174"><img src="${caseImg(c.shots[0][0])}" alt="" width="540" height="1174"></span>
      </a>`);
    }
    $(`.file[data-repo="${repo}"] .file-ico`, grid)?.insertAdjacentHTML('afterbegin', `<img class="file-peek ${c.kind}" src="${caseImg(c.shots[0][0])}" alt="" loading="lazy">`);
  });

  const api = initFinder(win);
  const files = () => [...grid.querySelectorAll('.file:not(.trashed)')].filter((f) => CASES[f.dataset.repo]).sort((a, b) => a.dataset.order - b.dataset.order);
  const nameOf = (f) => $('b', f).textContent;
  let current = null;
  let listTop = 0;

  // clips play only while they're on screen, unless the visitor paused them
  const videos = () => [...page.querySelectorAll('video')];
  const play = (v) => { if (v.onScreen && !v.userPaused && !win.classList.contains('minimized')) v.play().catch(() => { /* the poster stays */ }); };
  let seen = null;

  function show(repo) {
    const f = grid.querySelector(`.file[data-repo="${repo}"]`);
    if (!f || !CASES[repo]) return;
    if (!current) listTop = body.scrollTop;
    current = repo;
    const list = files();
    const nextFile = list.length > 1 ? list[(list.indexOf(f) + 1) % list.length] : null;
    page.innerHTML = caseHTML(nameOf(f), CASES[repo], f.href, nextFile && { repo: nextFile.dataset.repo, name: nameOf(nextFile) });
    page.classList.toggle('web', CASES[repo].kind === 'web');
    page.classList.toggle('lead', !!CASES[repo].lead);
    page.hidden = false;
    finder.dataset.view = 'case';
    title.textContent = nameOf(f);
    page.scrollTop = 0;
    body.scrollTop = 0;
    $('h2', page).focus({ preventScroll: true });

    seen?.disconnect();
    seen = new IntersectionObserver((entries) => entries.forEach(({ target: v, isIntersecting }) => {
      v.onScreen = isIntersecting;
      if (isIntersecting) play(v); else v.pause();
    }), { threshold: 0.25 });
    videos().forEach((v) => {
      v.userPaused = reducedMotion();
      const box = v.parentElement;
      const mark = () => {
        box.classList.toggle('playing', !v.paused);
        $('.cs-play', box).setAttribute('aria-label', v.paused ? 'Play recording' : 'Pause recording');
      };
      v.addEventListener('play', mark);
      v.addEventListener('pause', mark);
      seen.observe(v);
    });
  }

  function back() {
    if (!current) return;
    const f = grid.querySelector(`.file[data-repo="${current}"]`);
    seen?.disconnect();
    current = null;
    page.hidden = true;
    page.innerHTML = '';
    delete finder.dataset.view;
    title.textContent = APPS.projects.title;
    body.scrollTop = listTop;
    f?.focus({ preventScroll: true });
  }

  grid.addEventListener('click', (e) => {
    const f = e.target.closest('.file, .lead-card');
    // ⌘/Ctrl/Shift-click still opens GitHub, like any link
    if (e.defaultPrevented || !f || !CASES[f.dataset.repo] || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    show(f.dataset.repo);
  });
  $('.finder-side', win).addEventListener('click', (e) => { if (e.target.closest('[data-filter]')) back(); });
  page.addEventListener('click', (e) => {
    if (e.target.closest('.cs-back')) { back(); return; }
    const next = e.target.closest('[data-case]');
    if (next) { show(next.dataset.case); return; }
    const shot = e.target.closest('[data-shot]');
    if (shot) {
      viewShots = CASES[current].shots;
      viewShot(+shot.dataset.shot);
      viewer.showModal();
      return;
    }
    const phone = e.target.closest('.cs-phone');
    if (phone) {
      const v = $('video', phone);
      v.userPaused = !v.paused;
      if (v.paused) play(v); else v.pause();
    }
  });
  // Esc steps back to the list first, then closes the window
  win.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !current) return;
    e.preventDefault();
    back();
  });

  return {
    ...api,
    show,
    back,
    current: () => current,
    pause: () => videos().forEach((v) => v.pause()),
    resume: () => videos().forEach(play),
    destroy: () => { seen?.disconnect(); videos().forEach((v) => v.pause()); api.destroy(); },
  };
};

function openCase(repo) {
  openApp('projects');
  open.get('projects')?.api?.show(repo);
}

// Spotlight finds each project by name
document.getElementById('tpl-projects').content.querySelectorAll('.file').forEach((f) => {
  const c = CASES[f.dataset.repo];
  if (!c) return;
  ACTIONS.push({ title: txt($('b', f)), sub: 'Project', icon: 'projects', deep: true, keys: `project case study ${c.line} ${c.meta.map((m) => m[1]).join(' ')}`, run: () => openCase(f.dataset.repo) });
});
