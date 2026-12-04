/* =========================================================
   STAR LABELS — Page Environnement (script autonome)
   ========================================================= */

(function () {
  'use strict';

  if (!document.body.classList.contains('environnement-page')) return;

  /* ---------- Header / menu mobile ---------- */
  const header = document.getElementById('envHeader');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const navToggle = document.getElementById('envNavToggle');
  const mobileNav = document.getElementById('envMobileNav');
  if (navToggle && mobileNav) {
    const closeNav = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      mobileNav.classList.remove('open');
      mobileNav.setAttribute('aria-hidden', 'true');
    };
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      mobileNav.classList.toggle('open', !open);
      mobileNav.setAttribute('aria-hidden', String(open));
    });
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeNav));
    document.addEventListener('click', (e) => {
      if (!mobileNav.classList.contains('open')) return;
      if (mobileNav.contains(e.target) || navToggle.contains(e.target)) return;
      closeNav();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeNav(); });
  }

  /* ---------- Révélations ---------- */
  const revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealItems.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
    revealItems.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 3) * 80}ms`;
      io.observe(el);
    });
  } else {
    revealItems.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- Année ---------- */
  const yearEl = document.getElementById('envYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Smooth scroll ---------- */
  document.querySelectorAll('.environnement-page a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#' || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const offset = header ? header.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* =========================================================
     ANIMATION DE TRANSFORMATION
     ========================================================= */
  const transfoSteps = document.querySelectorAll('[data-transfo-step]');
  const transfoBar = document.getElementById('envTransfoBar');
  const transfo = document.getElementById('envTransfo');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (transfoSteps.length && !prefersReduced && 'IntersectionObserver' in window) {
    const stepObserver = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting && en.target.dataset.transfoStep) {
          const idx = Number(en.target.dataset.transfoStep) - 1;
          transfoSteps.forEach((step, i) => {
            step.classList.toggle('is-active', i === idx);
          });
          if (transfoBar) {
            const ratio = idx / (transfoSteps.length - 1);
            transfoBar.style.height = `${ratio * 100}%`;
          }
        }
      });
    }, { rootMargin: '-40% 0px -40% 0px', threshold: 0 });

    transfoSteps.forEach(step => stepObserver.observe(step));
  } else {
    // Fallback : active toutes les étapes
    transfoSteps.forEach(step => step.classList.add('is-active'));
    if (transfoBar) transfoBar.style.height = '100%';
  }

  /* ---------- Parallaxe légère (desktop uniquement) ---------- */
  const isMobile = () => window.matchMedia('(max-width: 1024px)').matches;
  if (!prefersReduced && !isMobile()) {
    const parallaxEls = document.querySelectorAll(
      '.env-figure--hero .env-figure__inner img, ' +
      '.env-figure--wide .env-figure__inner img'
    );
    let ticking = false;

    const updateParallax = () => {
      parallaxEls.forEach(img => {
        const rect = img.getBoundingClientRect();
        const vh = window.innerHeight;
        if (rect.bottom < 0 || rect.top > vh) return;
        const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        const translate = Math.max(-10, Math.min(10, progress * -16));
        img.style.transform = `translate3d(0, ${translate}px, 0) scale(1.03)`;
      });
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) { window.requestAnimationFrame(updateParallax); ticking = true; }
    }, { passive: true });

    window.addEventListener('resize', updateParallax, { passive: true });
    updateParallax();
  }

})();