/* =========================================================
   STAR LABELS — Page Qualité (script autonome)
   Header & footer : comportement d'origine conservé
   Carrousel : logique PRÉSERVÉE à l'identique
   Parcours & validation : observateurs PRÉSERVÉS
   ========================================================= */

(function () {
  'use strict';

  if (!document.body.classList.contains('qualite-page')) return;

  /* ---------- Header sticky ---------- */
  const header = document.getElementById('qualiteHeader');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Menu mobile ---------- */
  const navToggle = document.getElementById('qualiteNavToggle');
  const mobileNav = document.getElementById('qualiteMobileNav');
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
  const yearEl = document.getElementById('qualiteYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Conteneur principal ---------- */
  const mainRoot = document.getElementById('qualiteMain');
  if (!mainRoot) return;

  /* ---------- Révélations séquencées ---------- */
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
      { threshold: 0.12, rootMargin: '0px 0px -50px 0px' }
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
     PARCOURS — activation progressive des étapes
     (logique PRÉSERVÉE, sélecteur conservé)
     ========================================================= */
  const parcoursSteps = document.querySelectorAll('[data-parcours-step]');
  if (parcoursSteps.length && !prefersReduced && 'IntersectionObserver' in window) {
    const stepObserver = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) en.target.classList.add('is-active');
      });
    }, { rootMargin: '-30% 0px -40% 0px', threshold: 0 });
    parcoursSteps.forEach(step => stepObserver.observe(step));
  } else {
    parcoursSteps.forEach(step => step.classList.add('is-active'));
  }

  /* =========================================================
     VALIDATION — activation progressive des états
     (logique PRÉSERVÉE, sélecteur conservé)
     ========================================================= */
  const validationStates = document.querySelectorAll('[data-validation-state]');
  if (validationStates.length && !prefersReduced && 'IntersectionObserver' in window) {
    const validationObserver = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) en.target.classList.add('is-active');
      });
    }, { rootMargin: '-20% 0px -30% 0px', threshold: 0 });
    validationStates.forEach(state => validationObserver.observe(state));
  } else {
    validationStates.forEach(state => state.classList.add('is-active'));
  }

  /* =========================================================
     CARROUSEL — logique PRÉSERVÉE À L'IDENTIQUE
     =========================================================
     - IDs conservés : qualiteCarouselTrack, qualiteCarouselViewport,
       qualiteCarouselPrev, qualiteCarouselNext, qualiteCarouselDots
     - Classes conservées pour compat : .qualite-carousel__slide,
       .qualite-carousel__dot
     ========================================================= */
  const carouselTrack = document.getElementById('qualiteCarouselTrack');
  const carouselViewport = document.getElementById('qualiteCarouselViewport');
  const carouselPrev = document.getElementById('qualiteCarouselPrev');
  const carouselNext = document.getElementById('qualiteCarouselNext');
  const carouselDots = document.getElementById('qualiteCarouselDots');

  if (carouselTrack && carouselViewport) {
    const slides = Array.from(carouselTrack.querySelectorAll('.qualite-carousel__slide'));
    let currentIndex = 0;
    const total = slides.length;

    // Génère les dots
    if (carouselDots && total > 0) {
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'qualite-carousel__dot' + (i === 0 ? ' is-active' : '');
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', `Aller à l'élément ${i + 1} sur ${total}`);
        dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        dot.addEventListener('click', () => goTo(i));
        carouselDots.appendChild(dot);
      });
    }

    const dots = carouselDots ? Array.from(carouselDots.querySelectorAll('.qualite-carousel__dot')) : [];

    const updateAria = () => {
      slides.forEach((slide, i) => {
        slide.setAttribute('aria-hidden', i === currentIndex ? 'false' : 'true');
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === currentIndex);
        dot.setAttribute('aria-selected', i === currentIndex ? 'true' : 'false');
      });
      if (carouselPrev) carouselPrev.disabled = currentIndex === 0;
      if (carouselNext) carouselNext.disabled = currentIndex === total - 1;
    };

    const goTo = (index) => {
      if (index < 0 || index >= total) return;
      currentIndex = index;
      carouselTrack.style.transform = `translateX(-${currentIndex * 100}%)`;
      updateAria();
    };

    if (carouselPrev) carouselPrev.addEventListener('click', () => goTo(currentIndex - 1));
    if (carouselNext) carouselNext.addEventListener('click', () => goTo(currentIndex + 1));

    // Navigation clavier
    carouselViewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(currentIndex - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(currentIndex + 1); }
    });

    // Swipe tactile
    let touchStartX = null;
    carouselViewport.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });
    carouselViewport.addEventListener('touchend', (e) => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        if (dx < 0) goTo(currentIndex + 1);
        else goTo(currentIndex - 1);
      }
      touchStartX = null;
    }, { passive: true });

    updateAria();
  }

  /* ---------- Parallaxe légère (desktop, motion-safe) ---------- */
  const isMobile = () => window.matchMedia('(max-width: 1024px)').matches;
  if (!prefersReduced && !isMobile()) {
    const parallaxEls = mainRoot.querySelectorAll(
      '.qx-hero__visual-inner img, .qx-figure--wide .qx-figure__inner img'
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