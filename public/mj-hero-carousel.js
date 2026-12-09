(function () {
  var root = document.querySelector('.mj-hero-carousel');
  var track = document.getElementById('mj-hero-track');
  if (!root || !track) return;

  var slides = Array.from(track.children);
  var controls = root.querySelector('.mj-hero-controls');
  var dots = Array.from(root.querySelectorAll('.mj-hero-dots button'));
  var prev = root.querySelector('.mj-hero-prev');
  var next = root.querySelector('.mj-hero-next');
  var toggle = root.querySelector('.mj-hero-toggle');
  var counter = root.querySelector('.mj-hero-count');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var total = String(slides.length).padStart(2, '0');

  var INTERVAL = 6000; // time per banner
  var FIRST = 8000;    // first banner waits for the headline entrance animation
  var active = 0, pending = false;

  /* ---------- slide position ---------- */
  function offset(s) {
    return s.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft;
  }
  function update() {
    pending = false;
    var nearest = 0, d = Infinity;
    slides.forEach(function (s, i) {
      var n = Math.abs(offset(s) - track.scrollLeft);
      if (n < d) { nearest = i; d = n; }
    });
    var changed = nearest !== active;
    active = nearest;
    dots.forEach(function (b, i) {
      if (i === active) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    if (counter) counter.textContent = String(active + 1).padStart(2, '0') + ' / ' + total;
    if (prev) prev.disabled = active === 0;
    if (next) next.disabled = active === slides.length - 1;
    if (changed) restartCycle(INTERVAL);
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(update); }
  }
  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: offset(slides[i]), behavior: reduce.matches ? 'auto' : 'smooth' });
  }

  /* ---------- auto-slide ---------- */
  var timer = null, startedAt = 0, remaining = 0, running = false;
  var userPaused = false, hovering = false, focused = false, touching = false;
  var inView = true;

  function canRun() {
    return !reduce.matches && !userPaused && !hovering && !focused && !touching && inView && !document.hidden;
  }
  function advance() {
    timer = null;
    running = false;
    var from = active;
    go(active + 1 >= slides.length ? 0 : active + 1);
    // Safety net: if the track didn't move (e.g. mid-resize), start a fresh cycle.
    setTimeout(function () { if (active === from && !timer) restartCycle(INTERVAL); }, 1500);
  }
  function stopTimer() {
    if (timer) {
      clearTimeout(timer);
      timer = null;
      remaining = Math.max(0, remaining - (Date.now() - startedAt));
    }
    running = false;
  }
  function startTimer() {
    if (running || !canRun()) return;
    running = true;
    startedAt = Date.now();
    timer = setTimeout(advance, Math.max(250, remaining));
  }
  function sync() {
    var ok = canRun();
    root.classList.toggle('is-paused', !ok);
    if (ok) startTimer(); else stopTimer();
  }
  function restartCycle(ms) {
    stopTimer();
    remaining = ms;
    root.style.setProperty('--mj-dur', ms + 'ms');
    root.classList.remove('is-cycling');
    void root.offsetWidth; // restart the dot progress animation
    if (!reduce.matches) root.classList.add('is-cycling');
    sync();
  }
  function setUserPaused(v) {
    userPaused = v;
    if (toggle) {
      toggle.dataset.state = v ? 'paused' : 'playing';
      toggle.setAttribute('aria-label', v ? 'Play automatic slides' : 'Pause automatic slides');
    }
    sync();
  }

  /* ---------- controls ---------- */
  dots.forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); });
  if (prev) prev.addEventListener('click', function () { go(active - 1); });
  if (next) next.addEventListener('click', function () { go(active + 1); });
  if (toggle) toggle.addEventListener('click', function () { setUserPaused(!userPaused); });
  track.addEventListener('scroll', schedule, { passive: true });
  track.addEventListener('keydown', function (e) {
    if (e.target !== track) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      go(active + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  window.addEventListener('resize', schedule, { passive: true });

  // Pause while the visitor reads/aims at text, buttons or controls (not the whole banner,
  // so the 3D mouse-tilt area doesn't freeze the slideshow).
  root.querySelectorAll('.hero-copy, .mj-hero-copy, .mj-hero-controls').forEach(function (el) {
    el.addEventListener('mouseenter', function () { hovering = true; sync(); });
    el.addEventListener('mouseleave', function () { hovering = false; sync(); });
  });
  root.addEventListener('focusin', function (e) {
    var visible = false;
    try { visible = e.target.matches(':focus-visible'); } catch (err) { visible = true; }
    if (visible) { focused = true; sync(); }
  });
  root.addEventListener('focusout', function (e) {
    if (!root.contains(e.relatedTarget)) { focused = false; sync(); }
  });
  track.addEventListener('touchstart', function () { touching = true; sync(); }, { passive: true });
  track.addEventListener('touchend', function () { touching = false; sync(); }, { passive: true });
  track.addEventListener('touchcancel', function () { touching = false; sync(); }, { passive: true });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      sync();
    }, { threshold: 0.3 }).observe(root);
  }

  /* ---------- page-scroll parallax ---------- */
  var ticking = false;
  function parallax() {
    ticking = false;
    var p = 0;
    if (!reduce.matches) {
      var r = root.getBoundingClientRect();
      p = Math.min(1, Math.max(0, -r.top / (r.height || 1)));
    }
    root.style.setProperty('--hp', p.toFixed(3));
    window.__mjHeroProgress = p;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
  }, { passive: true });

  /* ---------- reduced motion ---------- */
  function applyMotionPref() {
    if (toggle) toggle.hidden = reduce.matches;
    if (reduce.matches) root.classList.remove('is-cycling');
    parallax();
    sync();
  }
  if (reduce.addEventListener) reduce.addEventListener('change', applyMotionPref);

  controls.hidden = false;
  update();
  applyMotionPref();
  restartCycle(FIRST);
})();
