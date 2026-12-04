/* =========================================================
   STAR LABELS — Page Solutions (script autonome)
   Header & footer : comportement d'origine conservé
   Contenu principal : révélations séquencées + parallaxe légère
   ========================================================= */

(function () {
  'use strict';

  if (!document.body.classList.contains('solutions-page')) return;

  /* ---------- Header sticky ---------- */
  const header = document.getElementById('solutionsHeader');
  if (header) {
    const onScroll = () => {
      if (window.scrollY > 20) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Menu mobile ---------- */
  const navToggle = document.getElementById('solutionsNavToggle');
  const mobileNav = document.getElementById('solutionsMobileNav');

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

  /* ---------- Année footer ---------- */
  const yearEl = document.getElementById('solutionsYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Révélations séquencées + smooth scroll ---------- */
  const mainRoot = document.getElementById('solutionsMain');
  if (!mainRoot) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.matchMedia('(max-width: 1024px)').matches;

  if (!prefersReduced && 'IntersectionObserver' in window) {
    const revealItems = mainRoot.querySelectorAll('[data-reveal]');

    // Décalage séquentiel par groupe de parent (70ms × index, plafonné)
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

  /* ---------- Smooth scroll interne (avec offset header) ---------- */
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

  /* ---------- Parallaxe légère (desktop uniquement, motion-safe) ---------- */
  if (!prefersReduced && !isMobile()) {
    const parallaxEls = mainRoot.querySelectorAll(
      '.sx-hero__visual-inner img, .sx-figure--perso .sx-figure__inner img, .sx-figure--cat .sx-figure__inner img'
    );
    let ticking = false;

    const updateParallax = () => {
      const vh = window.innerHeight;
      parallaxEls.forEach(img => {
        const rect = img.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;
        const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        const translate = Math.max(-12, Math.min(12, progress * -18));
        img.style.transform = `translate3d(0, ${translate}px, 0) scale(1.04)`;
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

  /* ---------- Micro-interaction : numéro fantôme qui se décale au survol ---------- */
  if (!prefersReduced && !isMobile()) {
    mainRoot.querySelectorAll('.sx-cat').forEach(cat => {
      const ghost = cat.querySelector('.sx-cat__ghost-num');
      if (!ghost) return;
      cat.addEventListener('mouseenter', () => {
        ghost.style.transition = 'opacity 0.5s cubic-bezier(0.22,1,0.36,1), transform 0.6s cubic-bezier(0.22,1,0.36,1)';
        ghost.style.opacity = '0.14';
        ghost.style.transform = 'translateY(-6px)';
      });
      cat.addEventListener('mouseleave', () => {
        ghost.style.opacity = '';
        ghost.style.transform = '';
      });
    });
  }

})();