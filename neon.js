/* ══════════════════════════════════════════════════
   NEON.JS — Particle System + Mouse Glow
   Portfolio: Ujwal More
   Decorative only: everything here is skipped for reduced-motion
   visitors, touch devices and small screens, and pauses when the
   tab is hidden so it never drains battery in the background.
   ══════════════════════════════════════════════════ */

(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (reducedMotion.matches) return;

  var NEON_COLORS = ['#a855f7', '#06b6d4', '#ec4899', '#3b82f6'];

  /* ── 1. Mouse glow follower (transform-based, no layout thrash) ── */
  var mouseGlow = document.querySelector('.mouse-glow');
  if (mouseGlow && finePointer.matches) {
    var targetX = window.innerWidth / 2;
    var targetY = window.innerHeight / 2;
    var glowX = targetX;
    var glowY = targetY;
    var glowRunning = false;

    window.addEventListener('mousemove', function (e) {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!glowRunning) {
        glowRunning = true;
        window.requestAnimationFrame(animateMouseGlow);
      }
    }, { passive: true });

    function animateMouseGlow() {
      glowX += (targetX - glowX) * 0.07;
      glowY += (targetY - glowY) * 0.07;
      mouseGlow.style.transform =
        'translate3d(' + glowX + 'px,' + glowY + 'px,0) translate(-50%,-50%)';
      if (Math.abs(targetX - glowX) > 0.5 || Math.abs(targetY - glowY) > 0.5) {
        window.requestAnimationFrame(animateMouseGlow);
      } else {
        glowRunning = false;
      }
    }
  }

  /* ── 2. Neon particle canvas (desktop widths only) ── */
  var canvas = document.getElementById('neon-canvas');
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;

  if (canvas && ctx && window.innerWidth > 768) {
    var width = 0;
    var height = 0;
    var particles = [];
    var trailParticles = [];
    var animationId = null;
    var resizeTimer = null;

    function particleCount() {
      /* scale with viewport area, capped for performance */
      return Math.max(30, Math.min(80, Math.round((width * height) / 22000)));
    }

    function makeParticle(initial) {
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : height + 10,
        size: Math.random() * 2 + 0.5,
        speedY: -(Math.random() * 0.6 + 0.2),
        speedX: (Math.random() - 0.5) * 0.3,
        color: NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)],
        alpha: Math.random() * 0.6 + 0.2,
        life: 0,
        maxLife: Math.random() * 200 + 150
      };
    }

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var wanted = particleCount();
      while (particles.length < wanted) particles.push(makeParticle(true));
      particles.length = Math.min(particles.length, wanted);
      particles.forEach(function (p) {
        p.x = Math.min(p.x, width);
        p.y = Math.min(p.y, height);
      });
    }

    function stepParticle(p) {
      p.x += p.speedX;
      p.y += p.speedY;
      p.life += 1;
      return p.life < p.maxLife && p.y > -10;
    }

    function drawParticle(p) {
      var ratio = Math.min(p.life / p.maxLife, 1);
      ctx.save();
      ctx.globalAlpha = p.alpha * Math.sin(ratio * Math.PI);
      ctx.shadowBlur = 10;
      ctx.shadowColor = p.color;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function render() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach(function (p, i) {
        if (!stepParticle(p)) particles[i] = makeParticle(false);
        else drawParticle(p);
      });
      trailParticles = trailParticles.filter(function (p) {
        if (!stepParticle(p)) return false;
        drawParticle(p);
        return true;
      });
      animationId = window.requestAnimationFrame(render);
    }

    function start() {
      if (animationId === null && !document.hidden && window.innerWidth > 768) {
        animationId = window.requestAnimationFrame(render);
      }
    }

    function stop() {
      if (animationId !== null) {
        window.cancelAnimationFrame(animationId);
        animationId = null;
      }
    }

    /* Mouse trail: separate capped list, so it never evicts ambient particles */
    var trailTick = 0;
    if (finePointer.matches) {
      window.addEventListener('mousemove', function (e) {
        trailTick += 1;
        if (trailTick % 4 !== 0 || trailParticles.length >= 40) return;
        var p = makeParticle(true);
        p.x = e.clientX + (Math.random() - 0.5) * 20;
        p.y = e.clientY + (Math.random() - 0.5) * 20;
        p.size = Math.random() * 1.5 + 0.3;
        p.speedY = -(Math.random() * 0.8 + 0.4);
        p.maxLife = 80;
        trailParticles.push(p);
      }, { passive: true });
    }

    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        resize();
        if (window.innerWidth <= 768) stop();
        else start();
      }, 150);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else start();
    });

    resize();
    start();
  }

  /* ── 3. Button ripple (centred for keyboard activation too) ── */
  if (!document.getElementById('neon-ripple-style')) {
    var style = document.createElement('style');
    style.id = 'neon-ripple-style';
    style.textContent =
      '@keyframes neonRipple { to { transform: scale(1); opacity: 0; } }';
    document.head.appendChild(style);
  }

  document.querySelectorAll('.btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var rect = btn.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height) * 1.5;
      /* Keyboard clicks report clientX/Y as 0 — ripple from the centre */
      var x = e.clientX ? e.clientX - rect.left : rect.width / 2;
      var y = e.clientY ? e.clientY - rect.top : rect.height / 2;
      var ripple = document.createElement('span');
      ripple.setAttribute('aria-hidden', 'true');
      ripple.style.cssText =
        'position:absolute;border-radius:50%;pointer-events:none;z-index:1;' +
        'width:' + size + 'px;height:' + size + 'px;' +
        'left:' + (x - size / 2) + 'px;top:' + (y - size / 2) + 'px;' +
        'background:radial-gradient(circle, rgba(168,85,247,0.35), transparent 70%);' +
        'transform:scale(0);animation:neonRipple 0.7s ease-out forwards;';
      btn.appendChild(ripple);
      window.setTimeout(function () { ripple.remove(); }, 750);
    });
  });
})();
