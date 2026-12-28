/* ==========================================================================
   BaaS | Board as a Service — 13-Module Home Interactions
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Footer year
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Hero dual-video crossfade loop (Video-CaroGarces -> video-eugeTibeso -> loop)
  const heroVideos = Array.from(document.querySelectorAll('[data-hero-video]'));
  const manifestoVideo = document.getElementById('manifestoVideo');

  if (manifestoVideo) {
    manifestoVideo.muted = true;
    manifestoVideo.play().catch(() => {});
  }

  if (heroVideos.length >= 2) {
    const CROSSFADE_SECONDS = 0.7;
    let activeVideoIdx = 0;
    let isCrossfading = false;

    heroVideos.forEach((vid, idx) => {
      vid.muted = true;
      vid.playsInline = true;
      vid.loop = false;
      if (idx === 0) {
        vid.classList.add('is-active');
        vid.play().catch(() => {});
      } else {
        vid.classList.remove('is-active');
        vid.pause();
        vid.currentTime = 0;
      }
    });

    const transitionHeroVideo = (fromIdx) => {
      if (isCrossfading || fromIdx !== activeVideoIdx) return;
      isCrossfading = true;

      const currentVid = heroVideos[fromIdx];
      const nextIdx = (fromIdx + 1) % heroVideos.length;
      const nextVid = heroVideos[nextIdx];

      activeVideoIdx = nextIdx;
      nextVid.currentTime = 0;
      nextVid.play().catch(() => {});

      nextVid.classList.add('is-active');
      currentVid.classList.remove('is-active');

      window.setTimeout(() => {
        currentVid.pause();
        currentVid.currentTime = 0;
        isCrossfading = false;
      }, CROSSFADE_SECONDS * 1000 + 50);
    };

    heroVideos.forEach((vid, idx) => {
      vid.addEventListener('timeupdate', () => {
        if (
          idx === activeVideoIdx &&
          !isCrossfading &&
          Number.isFinite(vid.duration) &&
          vid.duration > CROSSFADE_SECONDS + 0.5 &&
          vid.duration - vid.currentTime <= CROSSFADE_SECONDS
        ) {
          transitionHeroVideo(idx);
        }
      });

      vid.addEventListener('ended', () => {
        transitionHeroVideo(idx);
      });
    });
  } else if (heroVideos.length === 1) {
    heroVideos[0].muted = true;
    heroVideos[0].loop = true;
    heroVideos[0].play().catch(() => {});
  }

  // ------------------------------------------------------------------------
  // 1. 01 · Hero Slow Slider (6 slides, 7.5s per slide)
  // ------------------------------------------------------------------------
  const heroSection = document.getElementById('inicio');
  const heroSlides = Array.from(document.querySelectorAll('[data-hero-slide]'));
  const heroDots = Array.from(document.querySelectorAll('[data-hero-dot]'));
  const heroCounter = document.getElementById('heroSlideCounter');
  const heroPrevBtn = document.getElementById('heroPrevBtn');
  const heroNextBtn = document.getElementById('heroNextBtn');

  const SLIDE_INTERVAL = 7500;
  let currentSlide = 0;
  let sliderTimer = null;
  let isPaused = false;

  function goToSlide(index) {
    if (!heroSlides.length) return;
    const total = heroSlides.length;
    currentSlide = ((index % total) + total) % total;

    heroSlides.forEach((slide, idx) => {
      const active = idx === currentSlide;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });

    heroDots.forEach((dot, idx) => {
      dot.classList.remove('is-active');
      // Force reflow so the 7.5s progress bar restarts cleanly
      void dot.offsetWidth;
      if (idx === currentSlide) {
        dot.classList.add('is-active');
      }
    });

    if (heroCounter) {
      heroCounter.textContent = `${String(currentSlide + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    }
  }

  function startSlider() {
    if (prefersReducedMotion || heroSlides.length <= 1) return;
    clearInterval(sliderTimer);
    sliderTimer = setInterval(() => {
      if (!isPaused) {
        goToSlide(currentSlide + 1);
      }
    }, SLIDE_INTERVAL);
  }

  if (heroPrevBtn) {
    heroPrevBtn.addEventListener('click', () => {
      goToSlide(currentSlide - 1);
      startSlider();
    });
  }

  if (heroNextBtn) {
    heroNextBtn.addEventListener('click', () => {
      goToSlide(currentSlide + 1);
      startSlider();
    });
  }

  heroDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.dataset.heroDot);
      goToSlide(idx);
      startSlider();
    });
  });

  if (heroSection) {
    heroSection.addEventListener('mouseenter', () => {
      isPaused = true;
      heroSection.classList.add('is-paused');
    });
    heroSection.addEventListener('mouseleave', () => {
      isPaused = false;
      heroSection.classList.remove('is-paused');
    });
  }

  goToSlide(0);
  startSlider();

  // ------------------------------------------------------------------------
  // 2. Scroll Choreography: Progress Bar, Sticky Header, Internal Parallax & Tablero Expansion
  // ------------------------------------------------------------------------
  const progressBar = document.getElementById('scrollProgressBar');
  const siteHeader = document.getElementById('siteHeader');
  const parallaxImages = Array.from(document.querySelectorAll('[data-parallax-img]'));
  const tableroSection = document.getElementById('el-tablero');
  const tableroExpandFrame = document.getElementById('tableroExpandFrame');

  let ticking = false;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function updateTableroExpansion() {
    if (!tableroSection || !tableroExpandFrame) return;

    const vw = window.innerWidth;
    if (prefersReducedMotion || vw <= 768) {
      tableroExpandFrame.style.setProperty('--tablero-width', '100%');
      tableroExpandFrame.style.setProperty('--tablero-radius', '0px');
      return;
    }

    const rect = tableroSection.getBoundingClientRect();
    const vh = window.innerHeight;
    const startY = vh * 0.92;
    const endY = vh * 0.14;
    const raw = (startY - rect.top) / Math.max(1, startY - endY);
    const progress = easeOutCubic(Math.max(0, Math.min(1, raw)));

    const minWidth = Math.min(1140, vw - 48);
    const currentWidth = minWidth + (vw - minWidth) * progress;
    const currentRadius = 20 * (1 - progress);

    tableroExpandFrame.style.setProperty('--tablero-width', `${currentWidth.toFixed(1)}px`);
    tableroExpandFrame.style.setProperty('--tablero-radius', `${currentRadius.toFixed(1)}px`);
  }

  function updateParallax() {
    if (prefersReducedMotion) return;
    const vh = window.innerHeight;

    if (heroVideos.length && window.scrollY < vh * 1.3) {
      const shift = `${Math.round(window.scrollY * 0.12)}px`;
      heroVideos.forEach((vid) => vid.style.setProperty('--parallax-y', shift));
    }

    parallaxImages.forEach((img) => {
      const container = img.parentElement;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) return;

      const normalized = (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2);
      const maxShift = rect.height * 0.1;
      const shift = Math.max(-maxShift, Math.min(maxShift, normalized * -maxShift));
      img.style.setProperty('--img-parallax', `${shift.toFixed(1)}px`);
    });
  }

  // Menú: marcar la sección visible mientras se hace scroll
  const menuLinks = Array.from(document.querySelectorAll('.nav-link, .mobile-nav__link'));
  const spyTargets = Array.from(
    new Set(menuLinks.map((link) => link.getAttribute('href')).filter((href) => href.startsWith('#')))
  )
    .map((hash) => document.getElementById(hash.slice(1)))
    .filter(Boolean);
  let currentSectionId = '';

  function updateCurrentLink() {
    if (!spyTargets.length) return;
    const line = (siteHeader ? siteHeader.offsetHeight : 0) + window.innerHeight * 0.25;
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    let current = spyTargets[0];
    spyTargets.forEach((section) => {
      if (section.getBoundingClientRect().top <= line) current = section;
    });
    if (atBottom) current = spyTargets[spyTargets.length - 1];
    if (current.id === currentSectionId) return;
    currentSectionId = current.id;

    menuLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${currentSectionId}`;
      link.classList.toggle('is-current', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function onScrollFrame() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const globalProgress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;

    if (progressBar) {
      progressBar.style.width = `${globalProgress}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollY > 40);
    }

    updateTableroExpansion();
    updateParallax();
    updateCurrentLink();
    ticking = false;
  }

  const requestTick = () => {
    if (!ticking) {
      window.requestAnimationFrame(onScrollFrame);
      ticking = true;
    }
  };

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick, { passive: true });
  onScrollFrame();

  // ------------------------------------------------------------------------
  // 3. Reveal-Up IntersectionObserver & Metrics Count-Up (1.6s ease-out)
  // ------------------------------------------------------------------------
  const revealTargets = document.querySelectorAll('.reveal-up');
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -30px 0px'
    });
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  const metricCounters = Array.from(document.querySelectorAll('[data-count-target]'));
  if (metricCounters.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
    const COUNT_DURATION = 1600;
    const metricsTrigger = metricCounters[0].closest('.metrics-grid') || metricCounters[0].closest('section') || metricCounters[0];
    let hasAnimatedMetrics = false;

    // Pre-initialize counters to 0 so they count up cleanly once scrolled into view
    metricCounters.forEach((el) => {
      const prefix = el.dataset.countPrefix || '';
      el.textContent = `${prefix}0`;
    });

    const animateCounter = (el) => {
      const target = Number(el.dataset.countTarget);
      const prefix = el.dataset.countPrefix || '';
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / COUNT_DURATION);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        const current = progress < 1 ? Math.floor(eased * target) : target;
        el.textContent = `${prefix}${current}`;

        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = `${prefix}${target}`;
        }
      };

      window.requestAnimationFrame(step);
    };

    const metricsObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !hasAnimatedMetrics) {
          hasAnimatedMetrics = true;
          obs.disconnect();
          window.setTimeout(() => {
            metricCounters.forEach(animateCounter);
          }, 180);
        }
      });
    }, {
      threshold: 0.25,
      rootMargin: '0px 0px -60px 0px'
    });

    metricsObserver.observe(metricsTrigger);
  }

  // ------------------------------------------------------------------------
  // 4. All "+" Accordions ([data-accordion])
  // ------------------------------------------------------------------------
  document.querySelectorAll('[data-accordion]').forEach((item) => {
    const trigger = item.querySelector('.accordion-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isOpen = item.classList.toggle('is-open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
  });

  // ------------------------------------------------------------------------
  // 5. All "+" Cards (Modules 04, 07, 09)
  // ------------------------------------------------------------------------
  document.querySelectorAll('[data-plus-card], [data-line-card]').forEach((card) => {
    const toggle = () => {
      const isOpen = card.classList.toggle('is-open');
      card.setAttribute('aria-expanded', String(isOpen));
    };

    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      toggle();
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target.closest('a')) return;
        e.preventDefault();
        toggle();
      }
    });
  });

  // ------------------------------------------------------------------------
  // 6. Audience Tabs Sync (FAQ + Contacto + Module 06 Branch Links)
  // ------------------------------------------------------------------------
  const faqTabs = Array.from(document.querySelectorAll('[data-faq-tab]'));
  const faqPanels = Array.from(document.querySelectorAll('[data-faq-panel]'));
  const contactTabs = Array.from(document.querySelectorAll('[data-contact-tab]'));
  const contactPanels = Array.from(document.querySelectorAll('[data-contact-panel]'));

  function selectFaqTab(audience) {
    faqTabs.forEach((tab) => {
      const active = tab.dataset.faqTab === audience;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    faqPanels.forEach((panel) => {
      const active = panel.dataset.faqPanel === audience;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  }

  function selectContactTab(audience) {
    contactTabs.forEach((tab) => {
      const active = tab.dataset.contactTab === audience;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    contactPanels.forEach((panel) => {
      const active = panel.dataset.contactPanel === audience;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  }

  function syncAudience(audience) {
    const normalized = audience === 'talento' ? 'talento' : 'empresas';
    selectFaqTab(normalized);
    selectContactTab(normalized);
  }

  faqTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectFaqTab(tab.dataset.faqTab));
  });

  contactTabs.forEach((tab) => {
    tab.addEventListener('click', () => selectContactTab(tab.dataset.contactTab));
  });

  document.querySelectorAll('[data-audience-sync]').forEach((el) => {
    el.addEventListener('click', () => {
      syncAudience(el.dataset.audienceSync);
    });
  });

  // Preselect FAQ & Contacto tab from URL query param (?tab=empresas | ?tab=talento)
  const urlParams = new URLSearchParams(window.location.search);
  const initialTab = urlParams.get('tab');
  if (initialTab === 'talento' || initialTab === 'empresas') {
    syncAudience(initialTab);
  }

  // ------------------------------------------------------------------------
  // 7. Mobile Navigation Drawer
  // ------------------------------------------------------------------------
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');

  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileNav.classList.remove('is-open');
      mobileNav.setAttribute('aria-hidden', 'true');
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileNav.classList.toggle('is-open', !isOpen);
      mobileNav.setAttribute('aria-hidden', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  // ------------------------------------------------------------------------
  // 8. Section 7 Forms Validation & Exact Confirmation Messages
  // ------------------------------------------------------------------------
  const formEmpresas = document.getElementById('formEmpresas');
  const feedbackEmpresas = document.getElementById('feedbackEmpresas');

  if (formEmpresas && feedbackEmpresas) {
    formEmpresas.addEventListener('submit', (event) => {
      event.preventDefault();
      const nombre = formEmpresas.nombre.value.trim();
      const cargo = formEmpresas.cargo.value.trim();
      const empresa = formEmpresas.empresa.value.trim();
      const tipo = formEmpresas.tipo.value.trim();
      const email = formEmpresas.email.value.trim();

      if (!nombre || !cargo || !empresa || !tipo || !email || !email.includes('@')) {
        feedbackEmpresas.textContent = 'Por favor completá los campos obligatorios marcados con * y un correo válido.';
        feedbackEmpresas.classList.add('is-error');
        return;
      }

      feedbackEmpresas.classList.remove('is-error');
      feedbackEmpresas.textContent =
        'Gracias. Ya tenemos tu mensaje. Te vamos a escribir en los próximos días hábiles para coordinar una primera conversación.';
      formEmpresas.reset();
    });
  }

  const formTalento = document.getElementById('formTalento');
  const feedbackTalento = document.getElementById('feedbackTalento');

  if (formTalento && feedbackTalento) {
    formTalento.addEventListener('submit', (event) => {
      event.preventDefault();
      const nombre = formTalento.nombre.value.trim();
      const email = formTalento.email.value.trim();
      const linkedin = formTalento.linkedin.value.trim();
      const rol = formTalento.rol.value.trim();
      const industrias = formTalento.industrias.value.trim();
      const expertiseChecked = formTalento.querySelectorAll('input[name="expertise"]:checked').length > 0;
      const formatosChecked = formTalento.querySelectorAll('input[name="formatos"]:checked').length > 0;

      if (!nombre || !email || !email.includes('@') || !linkedin || !rol || !industrias || !expertiseChecked || !formatosChecked) {
        feedbackTalento.textContent =
          'Por favor completá los campos obligatorios marcados con * (incluyendo al menos un área de expertise y un formato de interés).';
        feedbackTalento.classList.add('is-error');
        return;
      }

      feedbackTalento.classList.remove('is-error');
      feedbackTalento.textContent =
        'Gracias por sumar tu experiencia. La vamos a leer con atención. Cuando aparezca un desafío que calce con tu trayectoria, te vamos a contactar.';
      formTalento.reset();
    });
  }
});
