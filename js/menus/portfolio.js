/* ─────────────────────────────────────────
   App menus: desktop and portfolio apps
   ───────────────────────────────────────── */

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
