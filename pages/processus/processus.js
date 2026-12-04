/* =========================================================
   STAR LABELS — Page Processus (script autonome)
   Header & footer : comportement d'origine conservé
   Timeline persistante : logique PRÉSERVÉE (barre + dots + label)
   Contenu principal : révélations séquencées + parallaxe légère
   ========================================================= */

(function () {
  'use strict';

  if (!document.body.classList.contains('processus-page')) return;

  /* ---------- Header sticky ---------- */
  const header = document.getElementById('processusHeader');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Menu mobile ---------- */
  const navToggle = document.getElementById('processusNavToggle');
  const mobileNav = document.getElementById('processusMobileNav');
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

  /* ---------- Année footer ---------- */
  const yearEl = document.getElementById('processusYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Conteneur principal ---------- */
  const mainRoot = document.getElementById('processusMain');
  if (!mainRoot) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.matchMedia('(max-width: 1024px)').matches;

  /* ---------- Révélations séquencées ---------- */
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const revealItems = mainRoot.querySelectorAll('[data-reveal]');

    // Décalage séquentiel par parent (70ms × index, plafonné à 5)
    const groups = new Map();
    revealItems.forEach((el) => {
      const parent = el.parentElement || mainRoot;
      const count = groups.get(parent) || 0;
      el.style.transitionDelay = `${Math.min(count, 5) * 70}ms`;
      groups.set(parent, count + 1);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );
    revealItems.forEach(el => observer.observe(el));
  } else {
    mainRoot.querySelectorAll('[data-reveal]').forEach(el => {
      el.classList.add('is-visible');
    });
  }

  /* ---------- Smooth scroll interne (offset header) ---------- */
  mainRoot.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const offset = (header ? header.offsetHeight : 0) + 12;
      const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* =========================================================
     TIMELINE + ACTIVATION DES ÉTAPES (logique PRÉSERVÉE)
     ========================================================= */
  const timelineBar = document.getElementById('processusTimelineBar');
  const timelineLabel = document.getElementById('processusTimelineLabel');
  const timelineDots = document.querySelectorAll('.processus-timeline__dots li');
  const timeline = document.querySelector('.processus-timeline');
  const steps = document.querySelectorAll('.processus-step');
  const parcours = document.getElementById('parcours');

  if (!steps.length) return;

  /* Active une étape + met à jour la timeline */
  const setActiveStep = (index) => {
    steps.forEach((step, i) => {
      step.classList.toggle('is-active', i === index);
    });

    timelineDots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === index);
      dot.classList.toggle('is-passed', i < index);
    });

    if (timelineBar && timelineDots.length > 1) {
      const ratio = index / (timelineDots.length - 1);
      timelineBar.style.height = `${ratio * 100}%`;
    }

    if (timelineLabel) {
      const num = String(index + 1).padStart(2, '0');
      timelineLabel.textContent = `Étape ${num}`;
      timelineLabel.classList.add('is-active');
    }
  };

  /* Observation des étapes visibles au scroll */
  if ('IntersectionObserver' in window) {
    const stepObserver = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting && en.target.dataset.step) {
          const index = Number(en.target.dataset.step) - 1;
          setActiveStep(index);
        }
      });
    }, {
      rootMargin: '-45% 0px -45% 0px',
      threshold: 0
    });

    steps.forEach(step => stepObserver.observe(step));
  } else {
    setActiveStep(0);
  }

  /* Timeline visible uniquement dans la section parcours */
  if (timeline && parcours && 'IntersectionObserver' in window) {
    const visibilityObserver = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        timeline.style.opacity = en.isIntersecting ? '1' : '0';
      });
    }, { threshold: 0.05 });
    visibilityObserver.observe(parcours);
  }

  /* ---------- Parallaxe légère (desktop, motion-safe) ---------- */
  if (!prefersReduced && !isMobile()) {
    const parallaxEls = mainRoot.querySelectorAll(
      '.px-hero__visual-inner img, ' +
      '.px-figure--step .processus-figure__inner img, ' +
      '.px-figure--step-alt .processus-figure__inner img, ' +
      '.px-figure--pano .processus-figure__inner img'
    );
    let ticking = false;

    const updateParallax = () => {
      const vh = window.innerHeight;
      parallaxEls.forEach(img => {
        const rect = img.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        const translate = Math.max(-10, Math.min(10, progress * -16));
        img.style.transform = `translate3d(0, ${translate}px, 0) scale(1.03)`;
      });
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(updateParallax);
        ticking = true;
      }
    }, { passive: true });

    window.addEventListener('resize', updateParallax, { passive: true });
    updateParallax();
  }

})();