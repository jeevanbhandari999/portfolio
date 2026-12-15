document.addEventListener('DOMContentLoaded', () => {
  // ── Preloader ────────────────────────────
  const loader = document.getElementById('loader');
  const num = document.getElementById('loaderNum');
  const bar = document.getElementById('loaderBar');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finish = () => {
    loader.classList.add('done');
    document.body.classList.remove('is-loading');
    document.body.classList.add('ready');
    setTimeout(() => loader.remove(), 1300);
  };
  if (reduced || sessionStorage.getItem('jb-loaded')) {
    finish();
  } else {
    const start = performance.now();
    const DURATION = 2100;
    const step = (now) => {
      const t = Math.min((now - start) / DURATION, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = Math.round(eased * 100);
      num.textContent = v;
      bar.style.width = `${v}%`;
      if (t < 1) requestAnimationFrame(step);
      else { sessionStorage.setItem('jb-loaded', '1'); setTimeout(finish, 200); }
    };
    requestAnimationFrame(step);
  }

  // ── Reveal on scroll ─────────────────────
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // ── Active nav link ──────────────────────
  const links = [...document.querySelectorAll('.nav a')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${e.target.id}`));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => navIO.observe(s));

  // ── Mobile menu ──────────────────────────
  const menuBtn = document.getElementById('menuBtn');
  const nav = document.getElementById('nav');
  menuBtn.addEventListener('click', () => {
    nav.classList.toggle('open');
    menuBtn.classList.toggle('open');
  });
  links.forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('open');
    menuBtn.classList.remove('open');
  }));

  // ── Kathmandu clock ──────────────────────
  const clock = document.getElementById('clock');
  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).format(new Date());
  };
  tick();
  setInterval(tick, 1000);

  document.getElementById('year').textContent = new Date().getFullYear();
});

// ── Cursor, magnetic buttons, scroll progress ──
(() => {
  const progress = document.getElementById('progress');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!finePointer) return;

  const cursor = document.getElementById('cursor');
  const label = document.getElementById('cursorLabel');
  document.body.classList.add('has-cursor');

  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    cursor.classList.add('visible');
  });
  document.addEventListener('mouseleave', () => cursor.classList.remove('visible'));

  const loop = () => {
    cx += (mx - cx) * (reduced ? 1 : 0.2);
    cy += (my - cy) * (reduced ? 1 : 0.2);
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(loop);
  };
  loop();

  document.addEventListener('mouseover', (e) => {
    const target = e.target.closest('[data-cursor], a, button');
    cursor.classList.remove('link', 'label');
    if (!target) return;
    if (target.dataset.cursor) {
      label.textContent = target.dataset.cursor;
      cursor.classList.add('label');
    } else {
      cursor.classList.add('link');
    }
  });

  if (reduced) return;
  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.3}px, ${y * 0.4}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
})();
