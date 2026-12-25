/* ─────────────────────────────────────────
   Projects: case studies.
   A folder in Projects opens its case study inside the window.
   Pictures and clips live in assets/projects.
   ───────────────────────────────────────── */

// ✏️ Jeevan: edit the words here. Each key is the GitHub repo name.
// Add `learned: ['…', '…']` to a project and a "What I learned" section appears.
// `lead: true` gives a project the banner and the longer page (numbers, layers, flows).
const CASES = {
  On_Book: {
    kind: 'phone',
    lead: true,
    tint: ['#06b6a0', '#064e48'],
    line: 'Hotel booking for both sides of the desk: the guest and the hotel.',
    meta: [['Platform', 'Flutter, BLoC, GetIt'], ['Backend', 'Supabase: Postgres, Auth, Realtime'], ['Payments', 'eSewa (test mode), cash'], ['Media and maps', 'Cloudinary, MapTiler']],
    numbers: [['46,000', 'lines of Dart'], ['468', 'commits in a year'], ['28', 'routes'], ['5', 'user roles']],
    problem: 'A room booking has two sides. A guest wants to find a place nearby, check it and book it. The hotel has to list its rooms, answer questions and decide on every request. OnBook does both in one app, and what you see depends on your role.',
    flows: [
      { clip: 'onbook-owner', poster: 'onbook-8', title: 'The hotel decides', text: 'A new booking reaches the hotel as pending. The owner confirms or rejects it from the list, and the status changes on the spot.' },
      { clip: 'onbook-chat', poster: 'onbook-11', title: 'They can talk first', text: 'Guests message the owner or the whole hotel. Each thread is a live stream, so a reply appears as soon as it is sent.' },
    ],
    does: [
      'Rooms near you, on a map, with amenities, tags and directions',
      'Search across rooms, hotels and people, with a feed to browse before you type',
      'Star ratings and written reviews, which other guests can mark as helpful',
      'Hotels post rooms with photos and videos, and have their own page',
      'Notifications for bookings, payments, reviews and messages',
      'Saved rooms, and bookings sorted into upcoming, ongoing and past',
    ],
    layers: [['Screens', 'Draw the state, send events'], ['BLoC', 'Turns events into states'], ['Use cases', '64 of them, one job each'], ['Repositories', 'Return data or a typed failure'], ['Supabase', 'Queries, streams, functions']],
    decisions: [
      ['Every feature has the same shape', 'Booking, chat, search and the rest are each split into data, domain and presentation, so once you know one feature you can find your way around the others.'],
      ['A booking keeps its own copy of the room', 'The title, price, photos and amenities are saved with the booking. If the hotel changes the price later, the guest still sees what they agreed to.'],
      ['Distance first, then taste', 'The home feed scores each room 60% on how close it is and 40% on what the guest has saved, rated and booked before. With no location, it goes by taste alone.'],
      ['Nights or hours', 'A stay of less than 24 hours is priced by the hour and anything longer by the night, using the same form.'],
      ['Failures are part of the answer', 'Repositories return either a result or a named failure, such as network, sign-in or permission, so each screen always has something to show.'],
    ],
    clip: 'onbook-booking',
    shots: [['onbook-1', 'Home: rooms near you, ranked for you'], ['onbook-2', 'A room, with its photos and price'], ['onbook-3', 'Map, reviews and amenities'], ['onbook-4', 'Choosing how to pay'], ['onbook-5', 'The booking, waiting for the hotel'], ['onbook-6', 'Search, before you type anything'], ['onbook-7', 'The guest’s bookings'], ['onbook-9', 'The hotel’s own rooms'], ['onbook-10', 'A hotel’s page, with its team']],
    note: 'Recorded in the iOS Simulator with sample hotels and guests. Room photos from Unsplash, map © OpenStreetMap contributors.',
  },
  Expense_Tracker: {
    kind: 'phone',
    tint: ['#ec4899', '#9d174d'],
    line: 'Personal spending and shared trip costs, in one app.',
    meta: [['Platform', 'Flutter'], ['State', 'Riverpod'], ['Backend', 'Firebase Auth, Cloud Firestore'], ['Made for', 'A hackathon']],
    problem: 'Your own spending and the money you split with friends usually live in different places. This app keeps both: a personal ledger, and groups where everyone adds what they paid.',
    does: [
      'Total, category chart and list update as soon as an expense is saved',
      '18 categories, each with its own icon and colour',
      'Groups: add people by email and see what each person has spent',
      'Filter by month or year, edit, delete, and a saved dark mode',
    ],
    decisions: [
      ['Firestore streams drive the screen', 'The total, the chart and the list listen to live data, so nothing needs a refresh button, and a group stays the same on every phone.'],
      ['Members are added by email', 'A group has one admin, and members are stored on the group itself, so one query finds every group you belong to.'],
      ['Dialogs follow the platform', 'Confirmations use the iOS style on an iPhone and Material everywhere else.'],
    ],
    clip: 'expense',
    shots: [['expense-1', 'Home: total, chart by category and latest expenses'], ['expense-2', 'A group, with what each person spent'], ['expense-3', 'The same home screen in dark mode'], ['expense-4', 'Categories']],
  },
  'chat-app': {
    kind: 'phone',
    tint: ['#7c3aed', '#3b0764'],
    line: 'One-to-one messages that arrive as they are sent.',
    meta: [['Platform', 'Flutter'], ['Sign in', 'Firebase Auth'], ['Backend', 'Cloud Firestore']],
    problem: 'A chat only feels right when messages show up on their own. The job here was a small, complete messenger: sign up, pick a person, talk, with no refreshing.',
    does: [
      'Email sign up with a profile picture',
      'A list of people to start a chat with',
      'Live one-to-one threads, newest message always in view',
      'Asks before logging you out',
    ],
    decisions: [
      ['Listening instead of asking', 'Each thread subscribes to Firestore snapshots, so a new message is pushed to both phones and drawn straight away.'],
      ['One collection for messages', 'A thread is a query on sender and receiver, sorted by time, so there are no separate chat rooms to create first.'],
      ['The list is built from the bottom', 'A reversed list keeps the latest message next to the text field, without scrolling code.'],
    ],
    clip: 'chat',
    shots: [['chat-1', 'A conversation, with the reply arriving live'], ['chat-2', 'People'], ['chat-3', 'Sign in']],
  },
  MusicPlayer: {
    kind: 'phone',
    tint: ['#22c55e', '#14532d'],
    line: 'Plays the music already on your phone.',
    meta: [['Platform', 'Flutter'], ['State', 'Riverpod, GetX'], ['Audio', 'just_audio, on_audio_query']],
    problem: 'Songs saved on a phone end up spread across downloads and storage folders. This player finds them, puts them in one list, and stays out of the way while they play.',
    does: [
      'Finds songs on the device, downloads included',
      'A floating mini player that stays while you browse',
      'Play in order, shuffle, or repeat one song',
      'Sharing, a sleep timer, and saved light and dark themes',
    ],
    decisions: [
      ['Two sizes of player', 'The mini player handles pause and skip from the list. Tapping it opens the full screen, so browsing never stops the music.'],
      ['A circular seek bar', 'The progress ring wraps around the artwork and can be dragged or tapped to jump through the song.'],
      ['Playback in its own service', 'The list, the mini player and the full screen all control the same audio service, so they always agree on what is playing.'],
    ],
    clip: 'music',
    shots: [['music-1', 'The full player, with its circular seek bar'], ['music-2', 'The mini player over the song list'], ['music-3', 'The song list in the light theme']],
    note: 'Recorded in the iOS Simulator with a sample song list.',
  },
  Flutter_Todo: {
    kind: 'phone',
    tint: ['#14b8a6', '#134e4a'],
    line: 'A todo list built in layers, that still opens offline.',
    meta: [['Platform', 'Flutter'], ['State', 'BLoC'], ['Backend', 'Supabase'], ['On device', 'Hive']],
    problem: 'A todo list is simple until it needs accounts, long lists and a bad connection. This one was built to handle those three properly.',
    does: [
      'Search titles and descriptions, or filter by completed and in progress',
      'Undo after deleting',
      'Loads ten at a time as you scroll, with placeholder rows while it waits',
      'Accounts, profile pictures and a saved dark mode',
    ],
    decisions: [
      ['Screens never touch the database', 'The code is split into data, business logic and presentation. Screens send events to a BLoC and draw whatever state comes back.'],
      ['A copy on the phone', 'Todos are cached with Hive. When loading from Supabase fails, the cached list is shown instead of an error.'],
      ['Ten at a time', 'Paging keeps the first load small, however long the list gets.'],
    ],
    clip: 'todo',
    shots: [['todo-1', 'All todos'], ['todo-2', 'The same list in dark mode']],
  },
  'shop-circuit': {
    kind: 'web',
    tint: ['#2563eb', '#172554'],
    line: 'A marketplace with three sides: buyers, sellers and an admin.',
    meta: [['Client', 'React, Redux Toolkit, Tailwind'], ['Server', 'Node, Express'], ['Database', 'MongoDB'], ['Sign in', 'JWT cookies, bcrypt']],
    problem: 'Most shops only work when the thing you want is already listed. Shop Circuit also works the other way round: buyers can post what they need, and sellers see those posts.',
    does: [
      'Browse, search, add to a cart and order',
      'Post a requirement when nothing matches',
      'Sellers manage products and accept orders from their own dashboard',
      'Admins review sellers, products and posts',
    ],
    decisions: [
      ['Sellers need approval', 'A new shop waits in the admin panel until someone approves it, so listings only come from checked sellers.'],
      ['The cart lives in the browser', 'It is kept in local storage, so visitors can fill a cart before signing in and find it there after a reload.'],
      ['One app, separate roles', 'Buyers, sellers and admins share the same storefront, and each role gets its own dashboard.'],
    ],
    shots: [['shop-1', 'The storefront'], ['shop-2', 'The cart'], ['shop-3', 'A seller’s dashboard'], ['shop-4', 'An admin approving a new seller']],
    note: 'Captured from the app running on a laptop, with sample products and accounts.',
  },
  recipe: {
    kind: 'web',
    tint: ['#f97316', '#7c2d12'],
    line: 'Easy Meal: find a recipe, or add your own.',
    meta: [['Client', 'React, React Router, Tailwind'], ['Server', 'Node, Express'], ['Database', 'MongoDB'], ['Also uses', 'TheMealDB API']],
    problem: 'Recipes are easy to find and hard to follow. Easy Meal puts the ingredients and the numbered steps on one page with nothing in between, and lets people add their own.',
    does: [
      'Search by name, meal type, ingredient or even a cooking step',
      'Browse by cuisine',
      'Upload a recipe with as many steps as it needs',
      'Edit or delete the recipes you added',
    ],
    decisions: [
      ['Two sources of recipes', 'Recipes from users come from MongoDB. The cuisine pages come from TheMealDB, so there is plenty to browse from day one.'],
      ['Search looks inside recipes', 'It checks ingredients and steps too, so you can start from what is in the kitchen.'],
      ['Steps are separate fields', 'The upload form adds and removes steps one by one, which is why every recipe page can number them cleanly.'],
    ],
    shots: [['recipe-1', 'Home'], ['recipe-2', 'A recipe, with ingredients and steps'], ['recipe-3', 'Italian recipes, from TheMealDB'], ['recipe-4', 'Adding a recipe']],
    note: 'Captured from the app running on a laptop, with sample recipes.',
  },
};

const caseImg = (n) => `assets/projects/${n}.webp`;
const CASE_ICONS = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m14.5 5-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="m9.5 5 7 7-7 7"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="m6 6 12 12M18 6 6 18"/></svg>',
  play: '<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5Z"/></svg><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>',
};

// ── Picture viewer ───────────────────────
const viewer = document.createElement('dialog');
viewer.className = 'cs-viewer';
viewer.setAttribute('aria-label', 'Screenshots');
viewer.innerHTML = `
  <button class="cv-btn cv-close" aria-label="Close">${CASE_ICONS.close}</button>
  <button class="cv-btn cv-prev" aria-label="Previous picture">${CASE_ICONS.back}</button>
  <figure><img alt=""><figcaption></figcaption></figure>
  <button class="cv-btn cv-next" aria-label="Next picture">${CASE_ICONS.next}</button>`;
document.body.appendChild(viewer);
let viewShots = [];
let viewAt = 0;
function viewShot(i) {
  viewAt = (i + viewShots.length) % viewShots.length;
  const [file, words] = viewShots[viewAt];
  const img = $('img', viewer);
  img.src = caseImg(file);
  img.alt = words;
  $('figcaption', viewer).textContent = `${words} · ${viewAt + 1}\u00a0of\u00a0${viewShots.length}`;
}
viewer.addEventListener('click', (e) => {
  if (e.target.closest('.cv-prev')) viewShot(viewAt - 1);
  else if (e.target.closest('.cv-next')) viewShot(viewAt + 1);
  else if (!e.target.closest('img, figcaption')) viewer.close();
});
viewer.addEventListener('keydown', (e) => {
  e.stopPropagation(); // the window underneath shouldn't react
  if (e.key === 'Escape') { e.preventDefault(); viewer.close(); }
  if (e.key === 'ArrowLeft') viewShot(viewAt - 1);
  if (e.key === 'ArrowRight') viewShot(viewAt + 1);
});
let viewFrom = null;
viewer.addEventListener('touchstart', (e) => { viewFrom = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
viewer.addEventListener('touchend', (e) => {
  if (viewFrom === null) return;
  const dx = e.changedTouches[0].clientX - viewFrom;
  viewFrom = null;
  if (Math.abs(dx) > 45) viewShot(viewAt + (dx < 0 ? 1 : -1));
});

// ── The case study ───────────────────────
const phoneClip = (clip, poster, label) => `<div class="cs-phone">
        <video src="assets/projects/${clip}.mp4" poster="${caseImg(poster)}" width="480" height="1044" muted loop playsinline preload="none" aria-label="Screen recording: ${esc(label)}"></video>
        <button class="cs-play" aria-label="Play recording">${CASE_ICONS.play}</button>
      </div>`;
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
        <a class="cs-code" href="${esc(href)}" target="_blank" rel="noopener">View the code ↗</a>
      </div>
      ${hero}
    </header>
    <dl class="cs-meta">${c.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    ${c.numbers ? `<dl class="cs-nums">${c.numbers.map(([n, what]) => `<div><dt>${esc(what)}</dt><dd>${esc(n)}</dd></div>`).join('')}</dl>` : ''}
    <section><h3>The problem</h3><p>${esc(c.problem)}</p></section>
    ${c.flows ? `<section><h3>The other side of a booking</h3><div class="cs-flows">${c.flows.map((f) => `
      <div class="cs-flow" style="--c1:${c.tint[0]};--c2:${c.tint[1]}"><div class="cs-stage">${phoneClip(f.clip, f.poster, f.title)}</div><b>${esc(f.title)}</b><p>${esc(f.text)}</p></div>`).join('')}</div></section>` : ''}
    <section><h3>Screens</h3>
      <div class="cs-shots">${c.shots.map(([file, words], i) => `
        <button data-shot="${i}" aria-label="Enlarge: ${esc(words)}"><img src="${caseImg(file)}" alt="" loading="lazy" width="${c.kind === 'web' ? 1280 : 540}" height="${c.kind === 'web' ? 800 : 1174}"><span>${esc(words)}</span></button>`).join('')}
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
