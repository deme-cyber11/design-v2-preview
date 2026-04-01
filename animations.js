/* Iron Tiger Digital — v2.1 Scroll Reveal + Counter Animation
   Lightweight IntersectionObserver for .reveal, .reveal-left,
   .reveal-right, .reveal-up, .reveal-scale, [data-counter].
   Respects prefers-reduced-motion. ~40 lines. */

(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --- Counter animation for stats like "15+" or "3,200+" --- */
  function animateCounter(el) {
    var raw = el.textContent.trim();
    var match = raw.match(/^([\d,]+)/);
    if (!match) return;
    var target = parseInt(match[1].replace(/,/g, ''), 10);
    var suffix = raw.slice(match[1].length); /* e.g. "+" or "%" */
    var comma = match[1].indexOf(',') !== -1;
    var duration = 1600;
    var start = performance.now();

    function step(now) {
      var t = Math.min((now - start) / duration, 1);
      /* ease-out quad */
      t = 1 - (1 - t) * (1 - t);
      var val = Math.round(t * target);
      el.textContent = (comma ? val.toLocaleString() : val) + suffix;
      if (t < 1) requestAnimationFrame(step);
    }
    el.textContent = '0' + suffix;
    requestAnimationFrame(step);
  }

  /* --- Scroll reveal observer --- */
  if (!reduced) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -50px 0px' }
    );

    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-up, .reveal-scale').forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* --- Counter observer (runs even with reduced motion) --- */
  var counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            if (reduced) {
              /* Just show final value, no animation */
            } else {
              animateCounter(entry.target);
            }
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    counters.forEach(function (el) { counterObserver.observe(el); });
  }
})();
