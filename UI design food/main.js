/**
 * luscious — Chinese Cuisine Editorial Experience
 * Tech Stack: ES6+ JavaScript, Lenis Smooth Scroll, GSAP + ScrollTrigger, Swiper.js
 */

(() => {
  'use strict';

  // Ensure GSAP ScrollTrigger plugin is registered
  gsap.registerPlugin(ScrollTrigger);

  /* ========================================================================
     1. LENIS SMOOTH SCROLL + GSAP SCROLLTRIGGER SYNC
     ======================================================================== */
  const initSmoothScroll = () => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    // Smooth anchor navigation via Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const targetSelector = anchor.getAttribute('href');
        if (!targetSelector || targetSelector === '#') return;
        const targetEl = document.querySelector(targetSelector);
        if (!targetEl) return;

        e.preventDefault();
        lenis.scrollTo(targetEl, {
          offset: -20,
          duration: 1.25,
        });

        // Close mobile nav if open
        const nav = document.getElementById('primaryNav');
        const toggle = document.getElementById('mobileNavToggle');
        if (nav && nav.classList.contains('is-open')) {
          nav.classList.remove('is-open');
          toggle?.setAttribute('aria-expanded', 'false');
        }
      });
    });

    return lenis;
  };

  /* ========================================================================
     2. HEADER NAV & LOGIN MODAL
     ======================================================================== */
  const initHeaderAndLogin = () => {
    const toggle = document.getElementById('mobileNavToggle');
    const nav = document.getElementById('primaryNav');
    if (toggle && nav) {
      toggle.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(isOpen));
      });
    }

    const loginBtn = document.getElementById('loginBtn');
    const modal = document.getElementById('loginModal');
    const backdrop = document.getElementById('loginBackdrop');
    const closeBtn = document.getElementById('loginClose');
    const loginForm = document.getElementById('loginForm');
    const loginEmail = document.getElementById('loginEmail');
    const loginPassword = document.getElementById('loginPassword');
    const loginFeedback = document.getElementById('loginFeedback');

    if (!loginBtn || !modal) return;

    const openModal = () => {
      modal.hidden = false;
      gsap.fromTo(
        '.login-modal-card',
        { y: 18, scale: 0.96, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.32, ease: 'power3.out' }
      );
      loginEmail?.focus();
    };

    const closeModal = () => {
      modal.hidden = true;
      if (loginFeedback) loginFeedback.textContent = '';
    };

    loginBtn.addEventListener('click', openModal);
    backdrop?.addEventListener('click', closeModal);
    closeBtn?.addEventListener('click', closeModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });

    loginForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = loginEmail?.value.trim() || '';
      const pass = loginPassword?.value.trim() || '';
      const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!isEmailValid || pass.length < 4) {
        if (loginFeedback) {
          loginFeedback.textContent = 'Enter a valid email and password (min 4 chars).';
          loginFeedback.classList.add('is-error');
        }
        return;
      }

      if (loginFeedback) {
        loginFeedback.classList.remove('is-error');
        loginFeedback.textContent = `Signed in as ${email}!`;
      }
      setTimeout(closeModal, 900);
    });
  };

  /* ========================================================================
     3. HERO ENTRANCE & SCROLL PARALLAX ANIMATIONS (GSAP + SCROLLTRIGGER)
     ======================================================================== */
  const initAnimations = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Header + Hero entrance timeline
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    heroTl
      .from('.js-header-reveal', {
        y: -16,
        opacity: 0,
        duration: 0.7,
        stagger: 0.06,
      })
      .from(
        '.js-hero-reveal',
        {
          y: 30,
          opacity: 0,
          duration: 0.85,
          stagger: 0.11,
        },
        '-=0.45'
      )
      .from(
        '.hero-dumplings-wrap',
        {
          scale: 0.92,
          rotate: -8,
          opacity: 0,
          duration: 1.05,
        },
        '-=0.75'
      )
      .from(
        '.hero-sauce-wrap',
        {
          scale: 0.86,
          y: 22,
          opacity: 0,
          duration: 0.85,
        },
        '-=0.8'
      )
      .from(
        '.hero-spoons, .hero-tomatoes',
        {
          scale: 0.9,
          opacity: 0,
          duration: 0.75,
          stagger: 0.14,
        },
        '-=0.75'
      );

    // Subtle scroll-triggered fade-ins for content sections
    gsap.utils.toArray('.js-scroll-fade').forEach((el) => {
      gsap.from(el, {
        y: 34,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true,
        },
      });
    });

    // Parallax & gentle rotation on floating ingredients and signature bowls
    gsap.utils.toArray('[data-speed]').forEach((el) => {
      const speed = parseFloat(el.dataset.speed || '0.15');
      const rotate = parseFloat(el.dataset.rotate || '0');
      const yOffset = speed * 165;

      gsap.to(el, {
        y: yOffset,
        rotation: rotate,
        ease: 'none',
        scrollTrigger: {
          trigger: el.closest('section, footer') || el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.15,
        },
      });
    });

    // Subtle ambient float on hero sauce bowl
    gsap.to('.hero-sauce-img', {
      y: -5,
      duration: 2.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  };

  /* ========================================================================
     4. SWIPER.JS — MENU PLATE CAROUSEL & CATEGORY TABS
     ======================================================================== */
  const initMenuSwiper = () => {
    const tabButtons = Array.from(document.querySelectorAll('.menu-tab'));
    const categoryStarts = {
      appetizers: 0,
      main: 3,
      dessert: 6,
    };

    const setActiveTab = (category) => {
      tabButtons.forEach((btn) => {
        const isMatch = btn.dataset.category === category;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-selected', String(isMatch));
      });
    };

    const menuSwiper = new Swiper('.menu-swiper', {
      initialSlide: 3, // Start on "Main Dish" (Stirred Egg, Kung Pao Chicken, Sweet Pork Chops)
      slidesPerView: 1,
      spaceBetween: 24,
      speed: 700,
      grabCursor: true,
      watchSlidesProgress: true,
      pagination: {
        el: '.menu-pagination',
        clickable: true,
      },
      breakpoints: {
        640: {
          slidesPerView: 2,
          spaceBetween: 24,
        },
        960: {
          slidesPerView: 3,
          spaceBetween: 32,
        },
      },
      on: {
        slideChange(swiper) {
          const idx = swiper.activeIndex;
          if (idx < 3) {
            setActiveTab('appetizers');
          } else if (idx < 6) {
            setActiveTab('main');
          } else {
            setActiveTab('dessert');
          }
        },
      },
    });

    tabButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const { category } = btn.dataset;
        const targetIndex = categoryStarts[category] ?? 3;
        setActiveTab(category);
        menuSwiper.slideTo(targetIndex, 700);

        gsap.fromTo(
          `.dish-card[data-group="${category}"] .dish-plate-wrap`,
          { scale: 0.94, opacity: 0.7 },
          { scale: 1, opacity: 1, duration: 0.55, stagger: 0.08, ease: 'power2.out' }
        );
      });
    });

    return menuSwiper;
  };

  /* ========================================================================
     5. SWIPER.JS — TESTIMONIALS CAROUSEL & AVATAR SYNC
     ======================================================================== */
  const initTestimonialSwiper = () => {
    const avatarButtons = Array.from(document.querySelectorAll('.avatar-btn'));

    const setActiveAvatar = (slideIndex) => {
      avatarButtons.forEach((btn) => {
        const isActive = Number(btn.dataset.slide) === slideIndex;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
      });
    };

    const testimonialSwiper = new Swiper('.testimonial-swiper', {
      slidesPerView: 1,
      speed: 550,
      effect: 'fade',
      fadeEffect: { crossFade: true },
      grabCursor: true,
      on: {
        slideChange(swiper) {
          setActiveAvatar(swiper.activeIndex);
        },
      },
    });

    avatarButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const index = Number(btn.dataset.slide || 0);
        setActiveAvatar(index);
        testimonialSwiper.slideTo(index, 550);
      });
    });

    return testimonialSwiper;
  };

  /* ========================================================================
     6. NEWSLETTER SUBSCRIPTION INTERACTION
     ======================================================================== */
  const initNewsletter = () => {
    const form = document.getElementById('newsletterForm');
    const input = document.getElementById('newsletterEmail');
    const feedback = document.getElementById('newsletterFeedback');
    if (!form || !input || !feedback) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = input.value.trim();
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!isValid) {
        feedback.textContent = 'Please enter a valid email address.';
        feedback.classList.add('is-error');
        gsap.fromTo(form, { x: -6 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' });
        input.focus();
        return;
      }

      feedback.classList.remove('is-error');
      feedback.textContent = `Welcome! Weekly Chinese recipes will be sent to ${email}.`;
      input.value = '';
      gsap.fromTo(feedback, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 });
    });
  };

  /* ========================================================================
     BOOTSTRAP
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initSmoothScroll();
    initHeaderAndLogin();
    initMenuSwiper();
    initTestimonialSwiper();
    initNewsletter();
    initAnimations();
  });
})();
