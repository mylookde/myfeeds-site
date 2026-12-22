/* Guides overview (/articles/): topic filter, "New" labels, cards that slide in.
   The page works without this file: all guides are in the HTML. */
(function () {
  var d = document, root = d.documentElement;
  var motion = root.classList.contains('mo');
  var NEW_DAYS = 45;

  // "New" on guides published in the last 45 days, counted on the reader's day.
  var today = Date.now();
  d.querySelectorAll('[data-date]:not(.big)').forEach(function (el) {
    var t = Date.parse(el.getAttribute('data-date'));
    if (!isNaN(t) && today - t < NEW_DAYS * 864e5 && today >= t) {
      var k = el.querySelector('.gh-k');
      if (k && !k.querySelector('.gh-new')) {
        var s = d.createElement('span'); s.className = 'gh-new'; s.textContent = 'New';
        k.insertBefore(s, k.firstChild);
      }
    }
  });

  // Topic filter. Old links to #earning, #pinterest, #products still land here.
  var chips = d.querySelectorAll('.gh-chips button');
  var cards = d.querySelectorAll('.gh-card');
  function apply(topic) {
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-topic') === topic)); });
    cards.forEach(function (c) { c.hidden = topic !== 'all' && c.getAttribute('data-topic') !== topic; });
  }
  function pick(topic, fromClick) {
    var run = function () { apply(topic); };
    if (fromClick && motion && d.startViewTransition) d.startViewTransition(run); else run();
    if (fromClick && history.replaceState) history.replaceState(null, '', topic === 'all' ? location.pathname : '#' + topic);
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () { pick(c.getAttribute('data-topic'), true); });
  });
  function fromHash() {
    var h = location.hash.slice(1).replace(/[^a-z-]/g, '');
    if (h && d.querySelector('.gh-chips [data-topic="' + h + '"]')) pick(h, false);
  }
  fromHash();
  addEventListener('hashchange', fromHash);

  // Cards slide in as they come into view.
  if (!motion) return;
  var items = d.querySelectorAll('.gh-card, .gh-f');
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  var n = 0;
  items.forEach(function (el) {
    // What is already on screen stays put; only cards further down slide in.
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.style.setProperty('--d', (n++ % 3) * 0.07 + 's');
    el.classList.add('rv');
    io.observe(el);
  });
})();
