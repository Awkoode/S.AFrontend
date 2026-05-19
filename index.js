/* ===== index.js ===== */

// ─── CURSOR CUSTOMIZADO ────────────────────────────────────────────────────────
const cursorDot  = document.createElement('div');
const cursorRing = document.createElement('div');
cursorDot.className  = 'cursor-dot';
cursorRing.className = 'cursor-ring';
document.body.appendChild(cursorDot);
document.body.appendChild(cursorRing);

let mouseX = 0, mouseY = 0;
let ringX  = 0, ringY  = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';
});

// Cursor ring com lag suave
function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top  = ringY + 'px';
  requestAnimationFrame(animateRing);
}
animateRing();

// Hover effect em elementos clicáveis
const hoverables = document.querySelectorAll('a, button, .sobre-card, .feature-item, .tx, .dashboard-mockup, .seg-list li');
hoverables.forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursorDot.classList.add('hover');
    cursorRing.classList.add('hover');
  });
  el.addEventListener('mouseleave', () => {
    cursorDot.classList.remove('hover');
    cursorRing.classList.remove('hover');
  });
});

document.addEventListener('mousedown', () => {
  cursorDot.classList.add('click');
  cursorRing.classList.add('click');
});
document.addEventListener('mouseup', () => {
  cursorDot.classList.remove('click');
  cursorRing.classList.remove('click');
});

// Oculta cursor quando sai da janela
document.addEventListener('mouseleave', () => {
  cursorDot.style.opacity  = '0';
  cursorRing.style.opacity = '0';
});
document.addEventListener('mouseenter', () => {
  cursorDot.style.opacity  = '1';
  cursorRing.style.opacity = '1';
});


// ─── NAVBAR SCROLL ────────────────────────────────────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });


// ─── MENU MOBILE ──────────────────────────────────────────────────────────────
const menuToggle = document.getElementById('menuToggle');
const mobileMenu = document.getElementById('mobileMenu');

menuToggle.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  menuToggle.classList.toggle('open', isOpen);
  menuToggle.setAttribute('aria-expanded', isOpen);
});

// Fecha menu ao clicar em link
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    menuToggle.classList.remove('open');
  });
});


// ─── SCROLL REVEAL ────────────────────────────────────────────────────────────
const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));


// ─── COUNTER ANIMADO (hero stats) ─────────────────────────────────────────────
function animateCounter(el, target, decimals = 1, duration = 1600) {
  const start    = performance.now();
  const startVal = 0;

  function update(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Easing: easeOutExpo
    const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    const value  = startVal + eased * (target - startVal);

    el.textContent = value.toFixed(decimals).replace('.', ',');
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const nums = entry.target.querySelectorAll('.stat-number[data-target]');
      nums.forEach(num => {
        const target   = parseFloat(num.dataset.target);
        const decimals = Number.isInteger(target) ? 0 : 1;
        animateCounter(num, target, decimals, 1800);
      });
      statsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);


// ─── BARS DO MOCKUP (anima ao entrar na viewport) ─────────────────────────────
const barsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.bar').forEach((bar, i) => {
        const targetH = bar.style.getPropertyValue('--h') || bar.getAttribute('style')?.match(/--h:\s*([^;]+)/)?.[1] || '50%';
        bar.style.setProperty('--h', '0%');
        setTimeout(() => {
          bar.style.setProperty('--h', targetH);
          bar.style.height = targetH;
        }, 300 + i * 80);
      });
      barsObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const mockupBars = document.querySelector('.mockup-bars');
if (mockupBars) barsObserver.observe(mockupBars);


// ─── PARALLAX SUAVE NAS ORBS ──────────────────────────────────────────────────
const orb1 = document.querySelector('.orb-1');
const orb2 = document.querySelector('.orb-2');

window.addEventListener('mousemove', (e) => {
  const cx = window.innerWidth  / 2;
  const cy = window.innerHeight / 2;
  const dx = (e.clientX - cx) / cx;
  const dy = (e.clientY - cy) / cy;

  if (orb1) orb1.style.transform = `translate(${dx * 20}px, ${dy * 20}px)`;
  if (orb2) orb2.style.transform = `translate(${-dx * 15}px, ${-dy * 15}px)`;
}, { passive: true });


// ─── SMOOTH SCROLL em links âncora ────────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});


// ─── ADICIONA classes reveal dinamicamente em seções ─────────────────────────
// (para quem não colocou no HTML ainda, aplica em runtime)
document.querySelectorAll('.section-tag').forEach((el, i) => {
  el.classList.add('reveal');
  el.style.transitionDelay = '0s';
});
document.querySelectorAll('.section-title').forEach((el) => {
  el.classList.add('reveal');
  el.style.transitionDelay = '0.1s';
});
document.querySelectorAll('.sobre-card').forEach((el, i) => {
  el.classList.add('reveal');
  el.style.transitionDelay = `${i * 0.1}s`;
});
document.querySelectorAll('.feature-item').forEach((el, i) => {
  el.classList.add('reveal');
  el.style.transitionDelay = `${i * 0.07}s`;
});
document.querySelectorAll('.seg-list li').forEach((el, i) => {
  el.classList.add('reveal-left');
  el.style.transitionDelay = `${i * 0.08}s`;
});
document.querySelectorAll('.cta-inner h2, .cta-inner p').forEach((el, i) => {
  el.classList.add('reveal');
  el.style.transitionDelay = `${i * 0.15}s`;
});
document.querySelectorAll('.cta-actions').forEach(el => {
  el.classList.add('reveal');
  el.style.transitionDelay = '0.3s';
});

// Re-observa os novos elementos
document.querySelectorAll('.reveal:not(.visible), .reveal-left:not(.visible), .reveal-right:not(.visible)').forEach(el => {
  revealObserver.observe(el);
});