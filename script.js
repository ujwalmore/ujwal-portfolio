/* Ujwal More — portfolio interactions.
   Every third-party library is optional: if a CDN is blocked or the
   visitor is offline, navigation, content and the form still work. */
(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var hasGsap = typeof window.gsap !== 'undefined';
  var hasScrollTrigger = hasGsap && typeof window.ScrollTrigger !== 'undefined';

  /* Icons (guarded: a failed Lucide CDN must not break the page) */
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  /* Footer year */
  var yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  if (hasScrollTrigger) window.gsap.registerPlugin(window.ScrollTrigger);

  /* ── Smooth scrolling (Lenis when available, native otherwise) ── */
  var lenis = null;
  if (!reducedMotion.matches && finePointer.matches && window.innerWidth > 820 &&
      typeof window.Lenis !== 'undefined') {
    try {
      lenis = new window.Lenis({
        duration: 1.2,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false
      });
    } catch (err) {
      lenis = null; /* fall back to native scrolling below */
    }
  }

  if (lenis && hasScrollTrigger) {
    lenis.on('scroll', window.ScrollTrigger.update);
    window.gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    window.gsap.ticker.lagSmoothing(0);
  } else if (lenis) {
    var rafLoop = function (time) {
      lenis.raf(time);
      window.requestAnimationFrame(rafLoop);
    };
    window.requestAnimationFrame(rafLoop);
  }

  /* Anchor links: smooth-scroll, keep the URL hash and focus in sync */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      var target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -24, duration: 1.4 });
      } else {
        target.scrollIntoView({
          behavior: reducedMotion.matches ? 'auto' : 'smooth',
          block: 'start'
        });
      }
      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', hash);
      }
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  /* ── Active nav item (IntersectionObserver: no library needed) ── */
  var navItems = Array.prototype.slice.call(document.querySelectorAll('.nav-item'));
  var navById = {};
  navItems.forEach(function (item) {
    var href = item.getAttribute('href') || '';
    if (href.charAt(0) === '#') navById[href.slice(1)] = item;
  });

  function setActiveNav(id) {
    navItems.forEach(function (item) {
      var isActive = item === navById[id];
      item.classList.toggle('active', isActive);
      if (isActive) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
  }

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActiveNav(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('.section[id]').forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ── Custom cursor (precise pointers only) ── */
  var cursorDot = document.querySelector('.cursor-dot');
  var cursorOutline = document.querySelector('.cursor-outline');

  if (cursorDot && cursorOutline && finePointer.matches && !reducedMotion.matches) {
    var mouseX = window.innerWidth / 2;
    var mouseY = window.innerHeight / 2;
    var outlineX = mouseX;
    var outlineY = mouseY;
    var cursorVisible = false;

    cursorDot.style.opacity = '0';
    cursorOutline.style.opacity = '0';

    window.addEventListener('mousemove', function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!cursorVisible) {
        cursorVisible = true;
        outlineX = mouseX;
        outlineY = mouseY;
        cursorDot.style.opacity = '1';
        cursorOutline.style.opacity = '1';
      }
      /* transform (not left/top) and centred on the pointer */
      cursorDot.style.transform =
        'translate3d(' + mouseX + 'px,' + mouseY + 'px,0) translate(-50%,-50%)';
    }, { passive: true });

    document.documentElement.addEventListener('mouseleave', function () {
      cursorVisible = false;
      cursorDot.style.opacity = '0';
      cursorOutline.style.opacity = '0';
    });

    (function animateOutline() {
      outlineX += (mouseX - outlineX) * 0.18;
      outlineY += (mouseY - outlineY) * 0.18;
      cursorOutline.style.transform =
        'translate3d(' + outlineX + 'px,' + outlineY + 'px,0) translate(-50%,-50%)';
      window.requestAnimationFrame(animateOutline);
    })();

    var interactive = 'a, button, input, textarea, .project-card, .bento-box';
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest && e.target.closest(interactive)) {
        cursorOutline.classList.add('hover');
        cursorDot.style.opacity = '0';
      }
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest && e.target.closest(interactive)) {
        cursorOutline.classList.remove('hover');
        if (cursorVisible) cursorDot.style.opacity = '1';
      }
    });
  }

  /* ── GSAP animations (skipped entirely without GSAP / with reduced motion) ── */
  if (hasGsap && !reducedMotion.matches) {
    var gsap = window.gsap;

    gsap.timeline({ defaults: { ease: 'power4.out', duration: 1.5 } })
      .from('.hero-badge', { y: 20, autoAlpha: 0, delay: 0.2 })
      .from('.hero-title > span', { y: 40, autoAlpha: 0, stagger: 0.1, duration: 1.2 }, '-=1.0')
      .from('.hero p', { y: 20, autoAlpha: 0 }, '-=1.0');

    if (hasScrollTrigger) {
      document.querySelectorAll('.reveal').forEach(function (el) {
        gsap.fromTo(el,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
            /* clear inline styles afterwards so CSS hover transforms
               (card lift, tilt) are not overridden by GSAP leftovers */
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 85%',
              once: true
            }
          });
      });

      window.addEventListener('load', function () {
        window.ScrollTrigger.refresh();
      });
    }

    /* 3D tilt on project cards — quickTo avoids piling up tweens */
    if (finePointer.matches) {
      document.querySelectorAll('.project-card').forEach(function (card) {
        var rotateXTo = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power2.out' });
        var rotateYTo = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power2.out' });
        gsap.set(card, { transformPerspective: 900 });

        card.addEventListener('mousemove', function (e) {
          if (window.innerWidth <= 768) return;
          var rect = card.getBoundingClientRect();
          var x = e.clientX - rect.left;
          var y = e.clientY - rect.top;
          card.style.setProperty('--mouse-x', x + 'px');
          card.style.setProperty('--mouse-y', y + 'px');
          rotateXTo(((y - rect.height / 2) / (rect.height / 2)) * -8);
          rotateYTo(((x - rect.width / 2) / (rect.width / 2)) * 8);
        });

        card.addEventListener('mouseleave', function () {
          rotateXTo(0);
          rotateYTo(0);
        });
      });
    }
  }
})();

