/* =========================================================
   STAR LABELS — Page Entreprise (script autonome)
   - Header & footer : comportement d'origine conservé
   - Contenu principal : révélations séquencées + parallaxe légère
   ========================================================= */

(function () {
  'use strict';

  if (!document.body.classList.contains('entreprise-page')) return;

  /* ---------------------------------------------------------
     Header sticky
     --------------------------------------------------------- */
  const header = document.getElementById('siteHeader');
  if (header) {
    const onScroll = () => {
      if (window.scrollY > 20) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------
     Menu mobile
     --------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const mobileNav = document.getElementById('mobileNav');

  if (navToggle && mobileNav) {
    const closeNav = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      mobileNav.classList.remove('open');
      mobileNav.setAttribute('aria-hidden', 'true');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileNav.classList.toggle('open', !isOpen);
      mobileNav.setAttribute('aria-hidden', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('click', (e) => {
      if (!mobileNav.classList.contains('open')) return;
      if (mobileNav.contains(e.target) || navToggle.contains(e.target)) return;
      closeNav();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ---------------------------------------------------------
     Année footer
     --------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     Révélation au scroll
     --------------------------------------------------------- */
  const mainRoot = document.getElementById('entrepriseMain');
  if (!mainRoot) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReduced && 'IntersectionObserver' in window) {
    const revealItems = mainRoot.querySelectorAll('[data-reveal]');

    // Décalage séquentiel léger par groupe de parent, sauf pour les mots du hero
    // (dont le délai est géré en CSS par nth-child).
    const groups = new Map();
    revealItems.forEach((el) => {
      if (el.classList.contains('sl-hero__word')) return;
      const parent = el.parentElement || mainRoot;
      const count = groups.get(parent) || 0;
      el.style.transitionDelay = `${Math.min(count, 6) * 70}ms`;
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

    revealItems.forEach((el) => observer.observe(el));
  } else {
    mainRoot.querySelectorAll('[data-reveal]').forEach((el) => {
      el.classList.add('is-visible');
    });
  }

  /* ---------------------------------------------------------
     Smooth scroll interne — la position tient compte du header fixe
     --------------------------------------------------------- */
  mainRoot.querySelectorAll('a[href^="#"]').forEach((anchor) => {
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

  /* ---------------------------------------------------------
     Parallaxe légère (desktop uniquement, motion-safe)
     --------------------------------------------------------- */
  const isMobile = () => window.matchMedia('(max-width: 1024px)').matches;

  if (!prefersReduced && !isMobile()) {
    const parallaxTargets = mainRoot.querySelectorAll(
      '.sl-hero__visual-inner img, .sl-vision__figure-inner img, .sl-craft__figure-inner img'
    );

    let ticking = false;

    const updateParallax = () => {
      const vh = window.innerHeight;
      parallaxTargets.forEach((img) => {
        const rect = img.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        const translate = Math.max(-14, Math.min(14, progress * -20));
        img.style.transform = `translate3d(0, ${translate}px, 0) scale(1.05)`;
      });
      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );

    window.addEventListener('resize', updateParallax, { passive: true });
    updateParallax();
  }

  /* ---------------------------------------------------------
     Micro-interaction : mots neutres du titre hero qui rougissent
     au survol (desktop uniquement)
     --------------------------------------------------------- */
  if (!prefersReduced && !isMobile()) {
    const heroWords = mainRoot.querySelectorAll('.sl-hero__word');
    heroWords.forEach((word) => {
      const isSpecial =
        word.classList.contains('sl-hero__word--accent') ||
        word.classList.contains('sl-hero__word--stroke');
      if (isSpecial) return;
      word.addEventListener('mouseenter', () => {
        word.style.color = 'var(--sl-red, #e11d2a)';
      });
      word.addEventListener('mouseleave', () => {
        word.style.color = '';
      });
    });
  }

})();