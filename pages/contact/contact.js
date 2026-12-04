/* =========================================================
   STAR LABELS — Page Contact (script autonome)
   Header & footer : comportement d'origine conservé
   Formulaire : contrat backend PRÉSERVÉ à l'identique
   ========================================================= */

(function () {
  'use strict';

  if (!document.body.classList.contains('contact-page')) return;

  /* ---------------------------------------------------------
     CONFIGURATION DES COORDONNÉES ET RÉSEAUX SOCIAUX
     Renseigner uniquement les informations confirmées.
     Les champs vides sont automatiquement masqués.
     --------------------------------------------------------- */
  const CONTACT_CONFIG = {
    phone: '',
    phoneDisplay: '',
    email: '',
    address: '',
    addressMapUrl: '',
    hours: '',
    socials: {}
  };

  /* ---------- Injection des coordonnées ---------- */
  const coordsEl = document.getElementById('contactCoords');
  if (coordsEl) {
    const items = [];

    if (CONTACT_CONFIG.phone && CONTACT_CONFIG.phoneDisplay) {
      items.push({
        icon: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
        label: 'Téléphone',
        value: `<a href="tel:${CONTACT_CONFIG.phone.replace(/\s/g,'')}">${CONTACT_CONFIG.phoneDisplay}</a>`
      });
    }
    if (CONTACT_CONFIG.email) {
      items.push({
        icon: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M4 6h16v12H4z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 7l8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
        label: 'E-mail',
        value: `<a href="mailto:${CONTACT_CONFIG.email}">${CONTACT_CONFIG.email}</a>`
      });
    }
    if (CONTACT_CONFIG.address) {
      const addressValue = CONTACT_CONFIG.addressMapUrl
        ? `<a href="${CONTACT_CONFIG.addressMapUrl}" target="_blank" rel="noopener noreferrer">${CONTACT_CONFIG.address}</a>`
        : CONTACT_CONFIG.address;
      items.push({
        icon: '<svg viewBox="0 0 24 24" width="20" height="20"><path d="M12 3a7 7 0 0 1 7 7c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 7-7z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="10" r="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
        label: 'Adresse',
        value: addressValue
      });
    }
    if (CONTACT_CONFIG.hours) {
      items.push({
        icon: '<svg viewBox="0 0 24 24" width="20" height="20"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
        label: 'Horaires',
        value: CONTACT_CONFIG.hours
      });
    }

    if (!items.length) {
      coordsEl.innerHTML = '<li class="cx-coords__item"><div class="cx-coords__body"><span class="cx-coords__value">Les coordonnées officielles seront publiées prochainement.</span></div></li>';
    } else {
      coordsEl.innerHTML = items.map(it => `
        <li class="cx-coords__item">
          <span class="cx-coords__icon" aria-hidden="true">${it.icon}</span>
          <div class="cx-coords__body">
            <span class="cx-coords__label">${it.label}</span>
            <span class="cx-coords__value">${it.value}</span>
          </div>
        </li>`).join('');
    }
  }

  /* ---------- Réseaux sociaux ---------- */
  const socialIcons = {
    whatsapp: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20zm4.4-5.9c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.7 1-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.4 0-.5s-.5-1.2-.7-1.6-.4-.3-.5-.3h-.4a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.8 2 4.7 4.7 0 0 0 1 2.5 10.7 10.7 0 0 0 4.1 3.6c1.7.7 1.7.5 2 .4a2.4 2.4 0 0 0 1.6-1.1 2 2 0 0 0 .1-1.1c0-.1-.2-.2-.4-.3z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M16.5 3h-2.8v12.1a2.4 2.4 0 1 1-2-2.4V9.9a5.4 5.4 0 1 0 4.8 5.3V9.6a6 6 0 0 0 3.5 1.1V7.9a3.6 3.6 0 0 1-3.5-3.4V3z"/></svg>'
  };
  const socialLabels = {
    whatsapp: 'WhatsApp',
    facebook: 'Facebook',
    instagram: 'Instagram',
    tiktok: 'TikTok'
  };
  const socialsEl = document.getElementById('contactSocials');
  const socialsEmptyEl = document.getElementById('contactSocialsEmpty');
  if (socialsEl) {
    const entries = Object.entries(CONTACT_CONFIG.socials || {}).filter(([k, v]) => v && socialIcons[k]);
    if (!entries.length) {
      if (socialsEmptyEl) socialsEmptyEl.hidden = false;
    } else {
      socialsEl.innerHTML = entries.map(([key, url]) => `
        <li>
          <a class="cx-socials__link" href="${url}" target="_blank" rel="noopener noreferrer"
             aria-label="${socialLabels[key]} (nouvelle fenêtre)">
            ${socialIcons[key]}
          </a>
        </li>`).join('');
    }
  }

  /* ---------- Header / menu mobile ---------- */
  const header = document.getElementById('contactHeader');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  const navToggle = document.getElementById('contactNavToggle');
  const mobileNav = document.getElementById('contactMobileNav');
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

  /* ---------- Révélations séquencées ---------- */
  const mainRoot = document.getElementById('contactMain');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (mainRoot) {
    const revealItems = mainRoot.querySelectorAll('[data-reveal]');
    if (!prefersReduced && 'IntersectionObserver' in window && revealItems.length) {
      const groups = new Map();
      revealItems.forEach((el) => {
        const parent = el.parentElement || mainRoot;
        const count = groups.get(parent) || 0;
        el.style.transitionDelay = `${Math.min(count, 5) * 70}ms`;
        groups.set(parent, count + 1);
      });
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
      revealItems.forEach(el => io.observe(el));
    } else {
      revealItems.forEach(el => el.classList.add('is-visible'));
    }
  }

  /* ---------- Année footer ---------- */
  const yearEl = document.getElementById('contactYear');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Smooth scroll interne (ancres + offset header) ---------- */
  if (mainRoot) {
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
  }

  /* =========================================================
     FORMULAIRE — logique préservée intégralement
     ========================================================= */
  const form = document.getElementById('contactForm');
  if (!form) return;

  const submitBtn = document.getElementById('contactSubmit');
  const alertBox = document.getElementById('contactAlert');
  const tokenInput = document.getElementById('contactFormToken');
  const startedAtInput = document.getElementById('contactFormStartedAt');
  const messageField = document.getElementById('contact-message');
  const counter = document.getElementById('contactMessageCounter');

  const generateToken = () => {
    const arr = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(arr);
    else for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    return Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
  };
  if (tokenInput) tokenInput.value = generateToken();
  if (startedAtInput) startedAtInput.value = String(Math.floor(Date.now() / 1000));

  if (messageField && counter) {
    const max = Number(messageField.getAttribute('maxlength')) || 4000;
    const update = () => { counter.textContent = `${messageField.value.length} / ${max}`; };
    messageField.addEventListener('input', update);
    update();
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const allowedRequestTypes = ['devis','etiquettes','emballages','processus','rendez-vous','autre'];

  const showFieldError = (name, message) => {
    const field = form.querySelector(`[name="${name}"]`);
    if (!field) return;
    const wrap = field.closest('.cx-field') || field.closest('.cx-field--checkbox');
    const errorEl = form.querySelector(`[data-error-for="${name}"]`);
    if (wrap) wrap.classList.add('is-invalid');
    if (errorEl) { errorEl.textContent = message; errorEl.hidden = false; }
    if (field.setAttribute) field.setAttribute('aria-invalid', 'true');
  };

  const clearFieldError = (name) => {
    const field = form.querySelector(`[name="${name}"]`);
    if (!field) return;
    const wrap = field.closest('.cx-field') || field.closest('.cx-field--checkbox');
    const errorEl = form.querySelector(`[data-error-for="${name}"]`);
    if (wrap) wrap.classList.remove('is-invalid');
    if (errorEl) { errorEl.textContent = ''; errorEl.hidden = true; }
    if (field.removeAttribute) field.removeAttribute('aria-invalid');
  };

  const clearAllErrors = () => {
    form.querySelectorAll('.cx-error').forEach(el => { el.textContent = ''; el.hidden = true; });
    form.querySelectorAll('.cx-field, .cx-field--checkbox').forEach(el => el.classList.remove('is-invalid'));
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
  };

  const validate = () => {
    clearAllErrors();
    const data = new FormData(form);
    const firstInvalid = [];
    const get = (k) => (data.get(k) || '').toString().trim();

    if (!get('name')) { showFieldError('name', 'Veuillez indiquer votre nom.'); firstInvalid.push('name'); }
    else if (get('name').length < 2) { showFieldError('name', 'Le nom semble trop court.'); firstInvalid.push('name'); }

    if (!get('email')) { showFieldError('email', 'Veuillez indiquer votre adresse e-mail.'); firstInvalid.push('email'); }
    else if (!emailRegex.test(get('email'))) { showFieldError('email', 'Format d’adresse e-mail invalide.'); firstInvalid.push('email'); }

    const type = get('request_type');
    if (!type) { showFieldError('request_type', 'Veuillez sélectionner un type de demande.'); firstInvalid.push('request_type'); }
    else if (!allowedRequestTypes.includes(type)) { showFieldError('request_type', 'Type de demande invalide.'); firstInvalid.push('request_type'); }

    if (!get('subject')) { showFieldError('subject', 'Veuillez indiquer un sujet.'); firstInvalid.push('subject'); }
    if (!get('message')) { showFieldError('message', 'Veuillez écrire un message.'); firstInvalid.push('message'); }
    else if (get('message').length < 10) { showFieldError('message', 'Le message est trop court (min. 10 caractères).'); firstInvalid.push('message'); }

    const consent = form.querySelector('#contact-consent');
    if (!consent || !consent.checked) {
      showFieldError('consent', 'Vous devez accepter le traitement de vos données.');
      firstInvalid.push('consent');
    }

    return { valid: firstInvalid.length === 0, firstInvalid };
  };

  const showAlert = (type, message) => {
    if (!alertBox) return;
    alertBox.className = 'cx-alert cx-alert--' + type;
    alertBox.textContent = message;
    alertBox.hidden = false;
    alertBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  const hideAlert = () => { if (alertBox) alertBox.hidden = true; };

  const focusFirstInvalid = (name) => {
    const field = form.querySelector(`[name="${name}"]`);
    if (field && field.focus) field.focus({ preventScroll: false });
  };

  form.querySelectorAll('input, select, textarea').forEach(el => {
    el.addEventListener('input', () => {
      const name = el.getAttribute('name');
      if (name) clearFieldError(name);
    });
    el.addEventListener('change', () => {
      const name = el.getAttribute('name');
      if (name) clearFieldError(name);
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submitBtn && submitBtn.disabled) return;

    const { valid, firstInvalid } = validate();
    if (!valid) {
      showAlert('error', 'Certains champs doivent être corrigés avant l’envoi.');
      if (firstInvalid[0]) focusFirstInvalid(firstInvalid[0]);
      return;
    }

    hideAlert();
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add('is-loading');
      submitBtn.setAttribute('aria-busy', 'true');
    }

    try {
      const formData = new FormData(form);
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' },
        credentials: 'same-origin'
      });

      let payload = null;
      try { payload = await response.json(); } catch (_) { /* non JSON */ }

      if (!response.ok || !payload || payload.success !== true) {
        const errMsg = (payload && payload.message)
          ? payload.message
          : 'Une erreur est survenue lors de l’envoi. Veuillez réessayer.';
        showAlert('error', errMsg);
        return;
      }

      showAlert('success', payload.message || 'Votre message a bien été transmis. Merci !');
      form.reset();
      clearAllErrors();
      if (tokenInput) tokenInput.value = generateToken();
      if (startedAtInput) startedAtInput.value = String(Math.floor(Date.now() / 1000));
      if (counter && messageField) {
        counter.textContent = `0 / ${messageField.getAttribute('maxlength') || 4000}`;
      }
    } catch (err) {
      showAlert('error', 'Impossible de contacter le serveur. Vérifiez votre connexion et réessayez.');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('is-loading');
        submitBtn.removeAttribute('aria-busy');
      }
    }
  });

})();