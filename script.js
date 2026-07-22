/* =========================================================
   HAROON.DEV PORTFOLIO — SCRIPT
   Vanilla JS only. No jQuery.
========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Preloader ---------- */
  const preloader = document.getElementById('preloader');
  window.addEventListener('load', () => {
    setTimeout(() => preloader.classList.add('hide'), 300);
  });
  // fallback in case 'load' already fired
  setTimeout(() => preloader && preloader.classList.add('hide'), 1800);

  /* ---------- Sticky navbar background on scroll ---------- */
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('backToTop');

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    const overlay = document.createElement('div');
    overlay.className = 'nav-overlay';
    document.body.appendChild(overlay);

    const closeMobileNav = () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
      overlay.classList.remove('show');
    };

    const toggleMobileNav = (event) => {
      if (event) event.preventDefault();
      const isOpen = navLinks.classList.contains('open');
      if (isOpen) {
        closeMobileNav();
      } else {
        navLinks.classList.add('open');
        navToggle.classList.add('active');
        navToggle.setAttribute('aria-expanded', 'true');
        document.body.classList.add('nav-open');
        overlay.classList.add('show');
      }
    };

    navToggle.addEventListener('click', toggleMobileNav);
    overlay.addEventListener('click', closeMobileNav);

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        closeMobileNav();
      });
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1024) {
        closeMobileNav();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeMobileNav();
      }
    });
  }

  /* ---------- Active nav link on scroll ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-link');

  const handleScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    if (window.scrollY > 500) {
      backToTop.classList.add('show');
    } else {
      backToTop.classList.remove('show');
    }
    updateActiveNav();
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  function updateActiveNav() {
    let currentId = sections[0] ? sections[0].id : '';
    const scrollPos = window.scrollY + 160;

    sections.forEach(section => {
      if (scrollPos >= section.offsetTop) {
        currentId = section.id;
      }
    });

    navAnchors.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        entry.target.classList.remove('pre-reveal');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  // Only hide elements right before we know we can observe them —
  // this way content is never left invisible if JS fails partway.
  revealEls.forEach(el => {
    el.classList.add('pre-reveal');
    revealObserver.observe(el);
  });

  /* ---------- Counter animation ---------- */
  const counters = document.querySelectorAll('.counter');
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1400;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.floor(eased * target);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }
    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => counterObserver.observe(counter));

  /* ---------- Testimonial carousel ---------- */
  const track = document.getElementById('testimonialTrack');
  const dotsWrap = document.getElementById('testimonialDots');
  const cards = track ? Array.from(track.children) : [];

  if (track && dotsWrap && cards.length) {
    track.parentElement.classList.add('testimonial-carousel');

    const getVisibleCount = () => {
      if (window.innerWidth <= 767) return 1;
      if (window.innerWidth <= 991) return 2;
      return 3;
    };

    const dots = cards.map((_, i) => {
      const dot = document.createElement('span');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.addEventListener('click', () => {
        activeIndex = i;
        updateCarousel();
      });
      dotsWrap.appendChild(dot);
      return dot;
    });

    let activeIndex = 0;
    let autoplayTimer;

    const updateCarousel = () => {
      const visibleCount = getVisibleCount();
      const maxIndex = Math.max(cards.length - visibleCount, 0);
      activeIndex = Math.min(activeIndex, maxIndex);
      const card = cards[0];
      const gap = 26;
      const step = card ? card.getBoundingClientRect().width + gap : 0;
      track.style.transform = `translateX(-${activeIndex * step}px)`;
      dots.forEach((dot, index) => dot.classList.toggle('active', index === activeIndex));
    };

    const startAutoplay = () => {
      clearInterval(autoplayTimer);
      const visibleCount = getVisibleCount();
      const maxIndex = Math.max(cards.length - visibleCount, 0);
      if (!maxIndex) return;
      autoplayTimer = setInterval(() => {
        activeIndex = activeIndex >= maxIndex ? 0 : activeIndex + 1;
        updateCarousel();
      }, 5000);
    };

    window.addEventListener('resize', () => {
      updateCarousel();
      startAutoplay();
    });

    track.addEventListener('mouseenter', () => clearInterval(autoplayTimer));
    track.addEventListener('mouseleave', startAutoplay);

    updateCarousel();
    startAutoplay();
  }

  /* ---------- Smooth scroll for in-page anchors ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length > 1) {
        const targetEl = document.querySelector(targetId);
        if (targetEl) {
          e.preventDefault();
          const offset = 80;
          const top = targetEl.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    });
  });

  /* ---------- Project image preview modal ---------- */
  const projectModal = document.getElementById('projectModal');
  const projectModalImage = document.getElementById('projectModalImage');
  const projectModalTitle = document.getElementById('projectModalTitle');
  const projectModalClose = document.getElementById('projectModalClose');
  const projectCards = document.querySelectorAll('.project-card');

  const openProjectModal = (card) => {
    const img = card.querySelector('img');
    const title = card.querySelector('h4')?.textContent || 'Project Preview';
    if (!projectModal || !projectModalImage || !projectModalTitle || !img) return;

    projectModalImage.src = img.src;
    projectModalImage.alt = img.alt;
    projectModalTitle.textContent = title;
    projectModal.classList.add('show');
    projectModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  };

  const closeProjectModal = () => {
    if (!projectModal) return;
    projectModal.classList.remove('show');
    projectModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  };

  projectCards.forEach(card => {
    card.addEventListener('click', () => openProjectModal(card));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openProjectModal(card);
      }
    });
  });

  if (projectModalClose) {
    projectModalClose.addEventListener('click', closeProjectModal);
  }

  if (projectModal) {
    projectModal.addEventListener('click', (event) => {
      if (event.target.hasAttribute('data-close-modal')) {
        closeProjectModal();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeProjectModal();
    }
  });

  /* ---------- CV download button ---------- */
//   const downloadCvBtn = document.getElementById('downloadCvBtn');
//   if (downloadCvBtn) {
//     downloadCvBtn.addEventListener('click', (event) => {
//       event.preventDefault();
//       const link = document.createElement('a');
//       link.href = downloadCvBtn.getAttribute('href');
//       link.download = 'Haroon-resume.pdf';
//       link.target = '_blank';
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//     });
//   }

//   /* ---------- Footer year ---------- */
//   const yearEl = document.getElementById('year');
//   if (yearEl) yearEl.textContent = new Date().getFullYear();
 });
