/* =============================================
   RAMBO DRINKS — main.js
   ============================================= */

(function () {
  'use strict';

  /* ---- NAVBAR ---- */
  const navbar = document.getElementById('navbar');
  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('navLinks');

  if (navbar) {
    window.addEventListener('scroll', function () {
      navbar.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
  }

  if (burger && navLinks) {
    burger.addEventListener('click', function () {
      const isOpen = navLinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        burger.setAttribute('aria-expanded', false);
        document.body.style.overflow = '';
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (e) {
      if (!navLinks.contains(e.target) && !burger.contains(e.target)) {
        navLinks.classList.remove('open');
        burger.setAttribute('aria-expanded', false);
        document.body.style.overflow = '';
      }
    });
  }

  /* ---- SCROLL REVEAL ---- */
  function initScrollReveal() {
    const els = document.querySelectorAll('.scroll-reveal');
    if (!els.length) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    els.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---- MENU FILTER ---- */
  function initMenuFilter() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const menuCards = document.querySelectorAll('.menu-card');
    if (!filterBtns.length) return;

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');

        const filter = btn.dataset.filter;

        menuCards.forEach(function (card) {
          if (filter === 'all' || card.dataset.cat === filter) {
            card.style.display = '';
            setTimeout(function () {
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            }, 10);
          } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(function () {
              card.style.display = 'none';
            }, 300);
          }
        });
      });
    });

    // Set initial transitions on cards
    menuCards.forEach(function (card) {
      card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    });
  }

  /* ---- TESTIMONIAL CAROUSEL ---- */
  function initCarousel() {
    const track = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const dotsContainer = document.getElementById('carouselDots');
    if (!track) return;

    const slides = track.querySelectorAll('.carousel-slide');
    let current = 0;
    let autoTimer;

    // Build dots
    slides.forEach(function (_, i) {
      const dot = document.createElement('button');
      dot.className = 'dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Diapositive ' + (i + 1));
      dot.addEventListener('click', function () { goTo(i); });
      dotsContainer.appendChild(dot);
    });

    function updateDots() {
      dotsContainer.querySelectorAll('.dot').forEach(function (d, i) {
        d.classList.toggle('active', i === current);
      });
    }

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
      updateDots();
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    nextBtn.addEventListener('click', function () { next(); resetAuto(); });
    prevBtn.addEventListener('click', function () { prev(); resetAuto(); });

    function startAuto() {
      autoTimer = setInterval(next, 5000);
    }
    function resetAuto() {
      clearInterval(autoTimer);
      startAuto();
    }

    startAuto();

    // Swipe support
    let startX = 0;
    track.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
    }, { passive: true });
    track.addEventListener('touchend', function (e) {
      const diff = startX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        diff > 0 ? next() : prev();
        resetAuto();
      }
    }, { passive: true });
  }

  /* ---- ANIMATED COUNTERS ---- */
  function initCounters() {
    const nums = document.querySelectorAll('.stat-num[data-target]');
    if (!nums.length) return;

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.target);
        const isDecimal = target % 1 !== 0;
        const duration = 1800;
        const step = 16;
        const total = Math.ceil(duration / step);
        let count = 0;

        const timer = setInterval(function () {
          count++;
          const progress = count / total;
          const eased = 1 - Math.pow(1 - progress, 3);
          const value = target * eased;
          el.textContent = isDecimal ? value.toFixed(1) : Math.floor(value);
          if (count >= total) {
            el.textContent = isDecimal ? target.toFixed(1) : target;
            clearInterval(timer);
          }
        }, step);

        observer.unobserve(el);
      });
    }, { threshold: 0.5 });

    nums.forEach(function (el) { observer.observe(el); });
  }

  /* ---- CONTACT FORM VALIDATION ---- */
  function clearError(id) {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  }
  function setError(inputId, errId, msg) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errId);
    if (input) input.classList.add('error');
    if (err) err.textContent = msg;
    return false;
  }
  function clearInputError(inputId) {
    const input = document.getElementById(inputId);
    if (input) {
      input.classList.remove('error');
      input.addEventListener('input', function () {
        input.classList.remove('error');
      }, { once: true });
    }
  }

  window.handleFormSubmit = function () {
    const nom = document.getElementById('nom');
    const email = document.getElementById('email');
    const message = document.getElementById('message');
    const submitBtn = document.getElementById('submitBtn');
    let valid = true;

    // Clear previous errors
    ['nom', 'email', 'message'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.classList.remove('error');
    });
    ['nomError', 'emailError', 'messageError'].forEach(function (id) {
      clearError(id);
    });

    if (!nom || nom.value.trim().length < 2) {
      setError('nom', 'nomError', 'Veuillez entrer votre nom complet.');
      valid = false;
    }

    const emailVal = email ? email.value.trim() : '';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailVal || !emailRegex.test(emailVal)) {
      setError('email', 'emailError', 'Veuillez entrer une adresse email valide.');
      valid = false;
    }

    if (!message || message.value.trim().length < 10) {
      setError('message', 'messageError', 'Votre message doit contenir au moins 10 caractères.');
      valid = false;
    }

    if (!valid) return;

    // Simulate submission
    submitBtn.classList.add('loading');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');
    if (btnText) btnText.style.display = 'none';
    if (btnLoader) btnLoader.style.display = 'inline';

    setTimeout(function () {
      submitBtn.classList.remove('loading');
      if (btnText) btnText.style.display = '';
      if (btnLoader) btnLoader.style.display = 'none';

      const successEl = document.getElementById('formSuccess');
      const formEl = document.getElementById('contactForm');
      if (successEl) successEl.style.display = 'block';

      // Reset form
      if (nom) nom.value = '';
      if (email) email.value = '';
      if (message) message.value = '';
      const sujet = document.getElementById('sujet');
      if (sujet) sujet.selectedIndex = 0;
    }, 1600);
  };

  /* ---- BUTTON RIPPLE ---- */
  function initRipple() {
    document.querySelectorAll('.btn, .btn-sm').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const ripple = document.createElement('span');
        ripple.style.cssText = [
          'position:absolute',
          'border-radius:50%',
          'width:4px',
          'height:4px',
          'background:rgba(255,255,255,0.35)',
          'transform:scale(0)',
          'left:' + x + 'px',
          'top:' + y + 'px',
          'animation:rippleAnim 0.6s linear',
          'pointer-events:none'
        ].join(';');
        btn.style.position = btn.style.position || 'relative';
        btn.appendChild(ripple);
        setTimeout(function () { ripple.remove(); }, 700);
      });
    });

    if (!document.getElementById('rippleStyles')) {
      const style = document.createElement('style');
      style.id = 'rippleStyles';
      style.textContent = '@keyframes rippleAnim{to{transform:scale(80);opacity:0}}';
      document.head.appendChild(style);
    }
  }

  /* ---- INIT ---- */
  document.addEventListener('DOMContentLoaded', function () {
    initScrollReveal();
    initMenuFilter();
    initCarousel();
    initCounters();
    initRipple();
  });

})();
