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
