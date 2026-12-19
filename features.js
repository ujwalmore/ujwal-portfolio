/* Portfolio features: typing, counters, filters, popups, themes, chatbot */
/* ═══ v9 features: typing, counters, filters, project popup, theme,
   scroll progress, back-to-top, copy email, form success,
   resume preview and the "Ask about Ujwal" assistant ═══ */
(function () {
  'use strict';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function toast(message) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    window.clearTimeout(el._timer);
    el._timer = window.setTimeout(function () { el.hidden = true; }, 2600);
  }

  /* Typing animation */
  var typingEl = document.getElementById('typing-text');
  if (typingEl && !reduceMotion) {
    var words = ['web applications', 'AI tools', 'business websites', 'student platforms', 'hardware projects'];
    var wi = 0, ci = words[0].length, deleting = true;
    (function tick() {
      var word = words[wi];
      typingEl.textContent = word.slice(0, ci);
      var delay = deleting ? 42 : 78;
      if (!deleting && ci === word.length) { deleting = true; delay = 1600; }
      else if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % words.length; delay = 350; }
      else { ci += deleting ? -1 : 1; }
      window.setTimeout(tick, delay);
    })();
  }

  /* Animated counters */
  var counters = document.querySelectorAll('.counter-num');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduceMotion) { el.textContent = target + '+'; return; }
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 1400, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (p === 1 ? '+' : '');
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { io.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* Project filters */
  var filterBtns = document.querySelectorAll('.filter-btn');
  var cards = document.querySelectorAll('.project-card[data-category]');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      var f = btn.getAttribute('data-filter');
      cards.forEach(function (card) {
        card.classList.toggle('is-hidden', f !== 'all' && card.getAttribute('data-category') !== f);
      });
    });
  });

  /* Project detail popup */
  var FEATURES = {
    'Pluto Nano Drone — Build & Flight Workshop': ['Assembled the Pluto Nano Drone from its components', 'Calibrated sensors and motors for stable flight', 'Flight-tested and controlled the drone through a mobile app', 'Learned how stability, sensors and flight control work together'],
    'AARAM — Hostel Hosting': ['Room showcase with photos for every room type', 'Facilities and “Why choose AARAM” highlights', 'Clear enquiry path for students and parents', 'Fully responsive on mobile and desktop'],
    'SasteFollowers': ['Service catalogue with transparent pricing', 'Simple choose – order – results flow', 'Customer reviews and before/after growth proof', 'Fast, mobile-first pages'],
    'UMovies': ['Browse movie posters in a cinema-style grid', 'Search titles instantly', 'Detail views powered by a live movie-data API'],
    'IT Department Newsletter': ['Four-page department newsletter, Jan–Apr 2024', 'Designed layout with event coverage and photography', 'Produced as part of the editorial team'],
    'College Canteen': ['Digital menu with prices', 'Simple ordering flow for students', 'Responsive design for phones and desktops'],
    'Resume Builder': ['Dynamic sections for details, education and skills', 'ATS-friendly professional templates', 'One-click downloadable resume'],
    'Agriculture Robot': ['Arduino-based multipurpose farming robot', 'Ultrasonic obstacle detection', 'Soil-moisture and humidity sensing', 'Research published in IJRPR, Vol. 6 Issue 3'],
    'Portfolio Showcase': ['Projects, certificates and experience in one place', 'Smooth animations with a mobile-safe lite mode', 'Social-share preview and optimised images'],
    'AI ChatBot': ['Modern futuristic chat interface', 'Smooth animations and clean conversation layout', 'Professional AI SaaS styling'],
    'Study Hub': ['Browse academic notes and study materials', 'Clean student-focused interface', 'Smooth purchasing experience']
  };
  var modal = document.getElementById('project-modal');
  var lastFocus = null;
  function openModal(box) {
    lastFocus = document.activeElement;
    box.hidden = false;
    document.body.classList.add('modal-open');
    var close = box.querySelector('.modal-close');
    if (close) close.focus();
  }
  function closeModal(box) {
    box.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll('.modal-backdrop').forEach(function (box) {
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.closest('[data-close]')) closeModal(box);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    document.querySelectorAll('.modal-backdrop:not([hidden])').forEach(closeModal);
  });

  function showProject(card) {
    if (!modal) return;
    var title = (card.querySelector('h3') || {}).textContent || 'Project';
    document.getElementById('modal-title').textContent = title.trim();
    var desc = card.querySelector('p');
    document.getElementById('modal-desc').textContent = desc ? desc.textContent.trim() : '';
    var tech = document.getElementById('modal-tech');
    tech.innerHTML = '';
    card.querySelectorAll('.tech-stack span').forEach(function (t) {
      var s = document.createElement('span');
      s.textContent = t.textContent;
      tech.appendChild(s);
    });
    var media = document.getElementById('modal-media');
    media.innerHTML = '';
    var img = card.querySelector('img');
    if (img) {
      var big = document.createElement('img');
      big.src = img.currentSrc || img.src;
      big.alt = img.alt || title;
      media.appendChild(big);
    }
    var list = document.getElementById('modal-features');
    list.innerHTML = '';
    (FEATURES[title.trim()] || ['Responsive design', 'Clean, professional interface', 'Deployed and live']).forEach(function (f) {
      var li = document.createElement('li');
      li.textContent = f;
      list.appendChild(li);
    });
    var link = card.querySelector('.project-link');
    var modalLink = document.getElementById('modal-link');
    if (link && link.href) { modalLink.href = link.href; modalLink.hidden = false; }
    else { modalLink.hidden = true; }
    openModal(modal);
  }
  cards.forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (e.target.closest('a')) return; /* live-site and image links keep working */
      showProject(card);
    });
    card.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('a')) {
        e.preventDefault();
        showProject(card);
      }
    });
  });

  /* Scroll progress + back to top */
  var bar = document.getElementById('scroll-progress-bar');
  var topBtn = document.getElementById('back-to-top');
  var ticking = false;
  function onScroll() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    if (topBtn) topBtn.classList.toggle('is-visible', window.scrollY > 600);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();
  if (topBtn) topBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* Copy email */
  var copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var email = 'moreujwal948@gmail.com';
    function done() { toast('Email copied: ' + email); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(done, function () { toast(email); });
    } else { toast(email); }
  });

  /* Contact form: send without leaving the page, then show success */
  var form = document.getElementById('contact-form');
  if (form && window.fetch) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var success = document.getElementById('form-success');
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      }).then(function (res) {
        if (!res.ok) throw new Error('send failed');
        form.reset();
        if (success) success.hidden = false;
        toast('Message sent — thank you!');
      }).catch(function () {
        toast('Could not send. Please email or WhatsApp instead.');
      }).finally(function () {
        if (btn) { btn.disabled = false; btn.innerHTML = 'Send Message'; }
      });
    });
  }

  /* Resume preview popup */
  var resumeBtn = document.getElementById('resume-preview-btn');
  var resumeModal = document.getElementById('resume-modal');
  if (resumeBtn && resumeModal) {
    resumeBtn.addEventListener('click', function () {
      var frame = document.getElementById('resume-frame');
      if (frame && !frame.getAttribute('src')) frame.setAttribute('src', 'Ujwal_More_Resume.pdf');
      openModal(resumeModal);
    });
  }

  /* Ask about Ujwal assistant (answers from this page's own content) */
  var toggle = document.getElementById('chatbot-toggle');
  var panel = document.getElementById('chatbot-panel');
  var messages = document.getElementById('chatbot-messages');
  var chatForm = document.getElementById('chatbot-form');
  var chatInput = document.getElementById('chatbot-input');
  var greeted = false;
  function addMsg(html, who) {
    var div = document.createElement('div');
    div.className = 'chat-msg' + (who === 'user' ? ' user' : '');
    div.innerHTML = html;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }
  function answer(q) {
    q = q.toLowerCase();
    if (/(skill|tech|stack|language|know)/.test(q))
      return 'Ujwal works with <strong>Python and Django</strong> on the backend, <strong>JavaScript, HTML, CSS and Bootstrap</strong> on the frontend, plus SQL, Git/GitHub, C/C++ and Arduino for hardware projects. See the <a href="#about">About section</a> for the full list.';
    if (/(project|built|work|portfolio|website)/.test(q))
      return 'He has built 11+ projects, including <strong>AARAM hostel hosting</strong>, <strong>SasteFollowers</strong>, <strong>UMovies</strong>, an <strong>AI ChatBot</strong>, <strong>Study Hub</strong>, a college canteen app and an agriculture robot. Browse them in <a href="#projects">Projects</a> — select any card for details.';
    if (/(hire|job|intern|freelance|open|available|opportunit)/.test(q))
      return 'Yes — Ujwal is <strong>open to internship, job and freelance work</strong> in full-stack development, and willing to relocate. The fastest way to reach him is <a href="https://wa.me/919405192321" target="_blank" rel="noopener noreferrer">WhatsApp</a> or the <a href="#contact">contact form</a>.';
    if (/(contact|email|phone|reach|whatsapp|call)/.test(q))
      return 'Email: <a href="mailto:moreujwal948@gmail.com">moreujwal948@gmail.com</a><br>Phone / WhatsApp: <a href="https://wa.me/919405192321" target="_blank" rel="noopener noreferrer">+91 9405192321</a><br>LinkedIn and GitHub links are in the <a href="#contact">Contact section</a>.';
    if (/(education|study|degree|college|university|diploma|b\.?tech)/.test(q))
      return 'Ujwal is pursuing a <strong>B.Tech in Electronics &amp; Telecommunication</strong> (2025–2028) at Dr. Babasaheb Ambedkar Technological University, after a <strong>Diploma in Information Technology</strong> from Government Polytechnic, Jalgaon, with First Class Distinction.';
    if (/(experience|internship|passion)/.test(q))
      return 'He interned as a <strong>Full-Stack Developer at Passion Software Solution, Jalgaon</strong> (Jun–Jul 2024), building web applications with Python, Django and JavaScript.';
    if (/(certificate|certification|award|research|paper)/.test(q))
      return 'Highlights: <strong>Introduction to Cybersecurity</strong> (Cisco), <strong>India Semiconductor Mission</strong> (Intel), <strong>Drone Development</strong> workshop, and a published <strong>IJRPR research paper</strong> on his agriculture robot. See <a href="#certificates">Certificates</a>.';
    if (/(resume|cv)/.test(q))
      return 'You can preview and download his resume from the <strong>Preview Resume</strong> button at the top of this page.';
    if (/(where|location|based|nashik|relocat)/.test(q))
      return 'Ujwal is based in <strong>Nashik, Maharashtra, India</strong>, open to remote work and willing to relocate.';
    if (/(service|price|cost|build.*for me)/.test(q))
      return 'He builds business websites, web applications, AI/API tools and portfolios. Send your requirements via <a href="#contact">Contact</a> or WhatsApp for a plan and timeline.';
    if (/(drone|pluto|uav|fly|flight)/.test(q))
      return 'Ujwal completed a hands-on <strong>Pluto Nano Drone workshop</strong> with Drona Aviation — assembling, calibrating and flight-testing the drone through a mobile app — and later earned a <strong>Drone Development and Computing Networks</strong> certificate (Oct 2026).';
    if (/(robot|agriculture|arduino|farming)/.test(q))
      return 'His <strong>Multipurpose Agriculture Robot</strong> uses Arduino with ultrasonic obstacle detection and soil-moisture/humidity sensing. The research was published in <strong>IJRPR, Volume 6, Issue 3</strong>.';
    if (/(newsletter|editorial|magazine)/.test(q))
      return 'Ujwal was on the <strong>editorial team</strong> of the IT Department Newsletter at Government Polytechnic, Jalgaon (Jan–Apr 2024). All four pages are in <a href="#projects">Projects</a>.';
    if (/(github|linkedin|instagram|social)/.test(q))
      return 'GitHub: <a href="https://github.com/ujwalmore" target="_blank" rel="noopener noreferrer">github.com/ujwalmore</a><br>LinkedIn: <a href="https://www.linkedin.com/in/ujwal-more-85127b294" target="_blank" rel="noopener noreferrer">Ujwal More</a><br>Instagram: <a href="https://www.instagram.com/realujwalmore" target="_blank" rel="noopener noreferrer">@realujwalmore</a>';
    if (/(language|hindi|marathi|english|speak)/.test(q))
      return 'Ujwal communicates in English, Hindi and Marathi, which helps him work with both local clients and remote teams.';
    if (/(strength|why.*hire|best|unique)/.test(q))
      return 'He ships complete products — live websites, AI tools and hardware builds — and keeps learning: cybersecurity, semiconductors and drone development certificates alongside his B.Tech.';
    if (/(thank|thanks|great|nice)/.test(q))
      return 'You are welcome! If you would like to work with Ujwal, the <a href="#contact">contact form</a> and WhatsApp are the fastest routes.';
    if (/(hello|hi|hey)/.test(q))
      return 'Hello! Ask me about Ujwal’s skills, projects, education, or how to hire him.';
    return 'I can answer questions about Ujwal’s <strong>skills, projects, education, experience, certificates</strong> and <strong>availability</strong>. For anything else, please use the <a href="#contact">contact form</a> or WhatsApp.';
  }
  function ask(q) {
    if (!q.trim()) return;
    addMsg(q.replace(/</g, '&lt;'), 'user');
    window.setTimeout(function () { addMsg(answer(q)); }, 350);
  }
  if (toggle && panel) {
    toggle.addEventListener('click', function () {
      var open = panel.hidden;
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      if (open && !greeted) {
        greeted = true;
        addMsg('Hi! I can answer recruiter questions about Ujwal — skills, projects, education and availability. What would you like to know?');
      }
      if (open && chatInput) chatInput.focus();
    });
    document.getElementById('chatbot-close').addEventListener('click', function () {
      panel.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    });
    document.querySelectorAll('.chatbot-chips button').forEach(function (chip) {
      chip.addEventListener('click', function () { ask(chip.getAttribute('data-q')); });
    });
    chatForm.addEventListener('submit', function (e) {
      e.preventDefault();
      ask(chatInput.value);
      chatInput.value = '';
    });
  }
})();

/* Image fallback */
(function () {
  'use strict';
  /* If any image ever fails to load, hide the broken frame instead of
     showing a broken-image icon. */
  document.querySelectorAll('img').forEach(function (img) {
    img.addEventListener('error', function () { img.style.visibility = 'hidden'; }, { once: true });
  });
})();
