
document.addEventListener('DOMContentLoaded', () => {
  
  // ── SKILLS DATA ──────────────────────────
  const skills = [
    { name: 'Flutter', level: '92%' },
    { name: 'Dart', level: '90%' },
    { name: 'HTML / CSS / JS', level: '94%' },
    { name: 'Firebase / Supabase', level: '86%' },
    { name: 'React', level: '82%' },
    { name: 'Node.js / Express', level: '80%' },
    { name: 'UI / UX & Responsive Design', level: '88%' },
    { name: 'MongoDB / MySQL', level: '78%' }
  ];

  const skillsGrid = document.getElementById('skillsGrid');
  if (skillsGrid) {
    skillsGrid.innerHTML = skills.map(skill => `
      <div class="skill reveal">
        <div class="skill-top">
          <strong>${skill.name}</strong>
          <span>${skill.level}</span>
        </div>
        <div class="skill-bar">
          <span data-level="${skill.level}"></span>
        </div>
      </div>
    `).join('');
  }

  // ── REVEAL ON SCROLL ─────────────────────
  const revealElements = document.querySelectorAll('.reveal');
  
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        
        // If it's a skill, animate the bar
        const bar = entry.target.querySelector('.skill-bar span');
        if (bar) {
          bar.style.width = bar.getAttribute('data-level');
        }
      }
    });
  }, { threshold: 0.15 });

  revealElements.forEach(el => revealObserver.observe(el));

  // ── CUSTOM CURSOR ────────────────────────
  const dot = document.createElement('div');
  const ring = document.createElement('div');
  dot.className = 'cursor-dot';
  ring.className = 'cursor-ring';
  document.body.appendChild(dot);
  document.body.appendChild(ring);

  let mouseX = -100, mouseY = -100;
  let ringX = -100, ringY = -100;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;
  });

  const animateRing = () => {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;
    requestAnimationFrame(animateRing);
  };
  animateRing();

  // Cursor hover state
  const interactiveElements = document.querySelectorAll('a, button, .project-card, .stat-card');
  interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });

  // ── FALLING STARS ────────────────────────
  const createStar = () => {
    const star = document.createElement('div');
    star.className = 'star';
    const size = Math.random() * 4 + 1;
    const duration = Math.random() * 3 + 2;
    const delay = Math.random() * 5;

      // subtle color palette (not too flashy)
  const colors = [
    '#ffffff',   // pure white
    '#3d89d5',   // soft white
    '#c1cbd2',   // very light blue
    '#85f3f1',   // soft warm tone
    '#f092e8'    // pale cyan
  ];

  const color = colors[Math.floor(Math.random() * colors.length)];
    
    star.style.cssText = `
      position: fixed;
      top: -10px;
      left: ${Math.random() * 100}vw;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: 50%;
      opacity: ${Math.random() * 0.5 + 0.3};
      pointer-events: none;
      z-index: -1;
      animation: fall ${duration}s linear ${delay}s infinite;
    `;
    document.body.appendChild(star);
  };

  // Add CSS for falling stars
  const style = document.createElement('style');
  style.textContent = `
    @keyframes fall {
      to {
        transform: translateY(100vh) translateX(${Math.random() * 50 - 25}px);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);

  for (let i = 0; i < 120; i++) {
    createStar();
  }

  // ── WATER RIPPLE ─────────────────────────
  document.addEventListener('click', (e) => {
    const ripple = document.createElement('div');
    ripple.className = 'ripple';
    ripple.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top: ${e.clientY}px;
      width: 0;
      height: 0;
      border: 2px solid var(--accent2);
      border-radius: 50%;
      transform: translate(-50%, -50%);
      pointer-events: none;
      z-index: 9998;
      animation: rippleEffect 0.8s ease-out forwards;
    `;
    document.body.appendChild(ripple);
    
    setTimeout(() => ripple.remove(), 800);
  });

  const rippleStyle = document.createElement('style');
  rippleStyle.textContent = `
    @keyframes rippleEffect {
      to {
        width: 150px;
        height: 150px;
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(rippleStyle);

  // ── MOBILE MENU ──────────────────────────
  const menuBtn = document.getElementById('menuBtn');
  const nav = document.getElementById('nav');
  
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex';
      nav.style.flexDirection = 'column';
      nav.style.position = 'absolute';
      nav.style.top = '72px';
      nav.style.left = '1rem';
      nav.style.right = '1rem';
      nav.style.background = 'rgba(4, 9, 18, 0.95)';
      nav.style.padding = '1rem';
      nav.style.borderRadius = '20px';
      nav.style.border = '1px solid var(--stroke)';
    });
  }
});



const orb = document.getElementById('orb');
const card = document.getElementById('heroCard');

card.addEventListener('mousemove', (e) => {
  const rect = card.getBoundingClientRect();

  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  const rotateX = (y - centerY) / 20;
  const rotateY = (centerX - x) / 20;

  // card tilt
  card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

  // orb movement (subtle follow)
  orb.style.transform = `translate(${(x - centerX) / 10}px, ${(y - centerY) / 10}px)`;
});

card.addEventListener('mouseleave', () => {
  card.style.transform = `rotateX(0deg) rotateY(0deg)`;
  orb.style.transform = `translate(0, 0)`;
});