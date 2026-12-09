/* MJ shared media behaviour: lazy looping videos + showreel lightbox. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var allowMotion = function () { return !reduce.matches && !saveData; };

  /* ---------- lazy looping videos ---------- */
  var videos = Array.prototype.slice.call(document.querySelectorAll('video[data-lazy-loop]'));
  function load(v) {
    if (v.dataset.loaded) return;
    v.dataset.loaded = '1';
    var src = v.getAttribute('data-src');
    if (src) v.src = src;
  }
  function play(v) {
    if (!allowMotion()) return;
    load(v);
    var p = v.play();
    if (p && p.catch) p.catch(function () {});
  }
  videos.forEach(function (v) {
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.setAttribute('muted', '');
    v.setAttribute('playsinline', '');
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) play(e.target);
        else if (!e.target.paused) e.target.pause();
      });
    }, { rootMargin: '200px 0px', threshold: 0.15 });
    videos.forEach(function (v) { io.observe(v); });
  } else {
    videos.forEach(play);
  }
  if (reduce.addEventListener) {
    reduce.addEventListener('change', function () {
      videos.forEach(function (v) { if (reduce.matches) v.pause(); });
    });
  }

  /* ---------- lightbox (showreel "Watch reel") ---------- */
  document.querySelectorAll('[data-mj-lightbox]').forEach(function (btn) {
    var target = document.getElementById(btn.getAttribute('data-mj-lightbox'));
    if (!target) return;
    var closeBtn = target.querySelector('[data-mj-close]');
    var lastFocus = null;
    function focusables() {
      return Array.prototype.slice.call(target.querySelectorAll('button, [href], video[controls], [tabindex]:not([tabindex="-1"])'));
    }
    function open() {
      lastFocus = document.activeElement;
      target.hidden = false;
      document.documentElement.classList.add('mj-lightbox-open');
      target.dispatchEvent(new CustomEvent('mj:open'));
      (closeBtn || target).focus();
    }
    function close() {
      target.hidden = true;
      document.documentElement.classList.remove('mj-lightbox-open');
      target.dispatchEvent(new CustomEvent('mj:close'));
      target.querySelectorAll('video').forEach(function (v) { v.pause(); });
      if (lastFocus) lastFocus.focus();
    }
    btn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    target.addEventListener('click', function (e) { if (e.target === target) close(); });
    target.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  });
})();
