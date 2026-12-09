/* Interactive neo-brutalist project deck card for hero banner 1.
   Click or tap to shuffle through live client websites; subtle 3D mouse tilt on desktop. */
(function () {
  var deck = document.querySelector('[data-hero-deck]');
  if (!deck) return;

  var cards = Array.prototype.slice.call(deck.querySelectorAll('.mj-deck-card'));
  var nextBtn = deck.querySelector('[data-deck-next]');
  var counter = deck.querySelector('[data-deck-count]');
  var total = cards.length;
  if (!total) return;

  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var active = 0;
  var hovering = false;
  var timer = null;

  function render() {
    cards.forEach(function (card, i) {
      var pos = (i - active + total) % total;
      card.dataset.pos = String(pos);
      card.setAttribute('aria-hidden', pos === 0 ? 'false' : 'true');
      var link = card.querySelector('a');
      if (link) link.tabIndex = pos === 0 ? 0 : -1;
    });
    if (counter) {
      counter.textContent = String(active + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
    }
  }

  function advance() {
    active = (active + 1) % total;
    render();
  }

  function startAuto() {
    stopAuto();
    if (reduce.matches || hovering || document.hidden) return;
    timer = setInterval(advance, 3800);
  }

  function stopAuto() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  deck.addEventListener('click', function (e) {
    if (e.target.closest('a')) return;
    advance();
    startAuto();
  });

  if (nextBtn) {
    nextBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      advance();
      startAuto();
    });
  }

  deck.addEventListener('mouseenter', function () { hovering = true; stopAuto(); });
  deck.addEventListener('mouseleave', function () {
    hovering = false;
    deck.style.setProperty('--rx', '0deg');
    deck.style.setProperty('--ry', '0deg');
    startAuto();
  });

  if (fine) {
    deck.addEventListener('pointermove', function (e) {
      if (reduce.matches) return;
      var r = deck.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      deck.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
      deck.style.setProperty('--ry', (x * 12).toFixed(2) + 'deg');
    }, { passive: true });
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopAuto(); else startAuto();
  });
  if (reduce.addEventListener) reduce.addEventListener('change', function () {
    if (reduce.matches) stopAuto(); else startAuto();
  });

  render();
  startAuto();
})();
