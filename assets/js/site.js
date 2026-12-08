/* Portfolio behaviour. Vanilla JS, no dependencies. The page is fully usable without it. */
(function () {
  'use strict';

  var doc = document.documentElement;
  doc.classList.add('js');

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- mobile navigation ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');

  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  }

  if (toggle && nav) {
    toggle.hidden = false;
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  /* ---------- highlight the current section in the nav ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.primary-nav a[href^="#"]'));
  var sections = links
    .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
    .filter(Boolean);

  function markCurrent() {
    var offset = 120;
    var current = null;
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top - offset <= 0) current = s.id;
    });
    var atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 4;
    if (atBottom && sections.length) current = sections[sections.length - 1].id;
    links.forEach(function (a) {
      if (a.getAttribute('href') === '#' + current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { markCurrent(); ticking = false; });
  }, { passive: true });
  markCurrent();

  /* ---------- light reveal on scroll (skipped for reduced motion) ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll('.job, .project, .mini, .skill-group, .approach-item, .edu, .prose, .interests');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    targets.forEach(function (el) {
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  /* ---------- contact form ---------- */
  var form = document.getElementById('contact-form');
  var status = document.getElementById('form-status');

  function setStatus(msg, kind) {
    status.textContent = msg;
    status.className = 'form-status' + (kind ? ' is-' + kind : '');
  }

  if (form && status && window.fetch) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setStatus('', '');

      var invalid = null;
      Array.prototype.forEach.call(form.querySelectorAll('input[required], textarea[required]'), function (field) {
        var bad = !field.value.trim() || (field.type === 'email' && !field.validity.valid);
        field.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad && !invalid) invalid = field;
      });
      if (invalid) {
        setStatus('Please complete the highlighted fields with a valid email address.', 'error');
        invalid.focus();
        return;
      }

      var button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      setStatus('Sending...', '');

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (body) {
            if (res.ok) {
              form.reset();
              setStatus('Thank you. Your message has been sent and I will reply by email.', 'ok');
            } else {
              var detail = body && body.errors && body.errors[0] && body.errors[0].message;
              setStatus((detail || 'The message could not be sent.') + ' You can also email me directly.', 'error');
            }
          });
        })
        .catch(function () {
          setStatus('The message could not be sent. Please check your connection or email me directly.', 'error');
        })
        .then(function () { button.disabled = false; });
    });
  }
})();
