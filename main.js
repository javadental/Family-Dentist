(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Split hero headline into animated words
  var h1 = $('#heroTitle');
  if (h1) {
    var words = h1.textContent.trim().split(/\s+/);
    h1.setAttribute('aria-label', h1.textContent.trim());
    h1.innerHTML = words.map(function (w, i) {
      return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w + '</span></span>';
    }).join(' ');
  }

  // Header: scrolled state + progress bar
  var header = $('#header'), bar = $('#progress');
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('scrolled', y > 30);
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('a', nav).forEach(function (a) {
    a.addEventListener('click', function () {
      nav.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });

  // Scroll reveal
  var items = $$('.reveal:not(.hero .reveal)');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  if (fine && !reduce) {
    // Hero spotlight follows cursor
    var hero = $('.hero');
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      hero.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    });

    // 3D tilt + glow on cards
    $$('.tilt').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--px', (x * 100) + '%');
        el.style.setProperty('--py', (y * 100) + '%');
        el.style.transform = 'perspective(700px) rotateX(' + ((.5 - y) * 8) + 'deg) rotateY(' + ((x - .5) * 8) + 'deg) translateY(-4px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });

    // Magnetic buttons
    $$('.magnetic').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .2) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  // Open / closed status (clinic time zone: Central)
  var hours = { 0: null, 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [8, 17], 5: [8, 17], 6: [8, 15] };
  var names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function fmt(h) { return (h % 12 || 12) + (h < 12 ? 'am' : 'pm'); }
  try {
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'long', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    var get = function (t) { return parts.filter(function (p) { return p.type === t; })[0].value; };
    var day = names.indexOf(get('weekday')), now = (parseInt(get('hour'), 10) % 24) + parseInt(get('minute'), 10) / 60;
    var today = hours[day];
    var dot = $('#statusDot'), txt = $('#statusText');
    $$('#hours li').forEach(function (li) { if (+li.dataset.d === day) li.classList.add('today'); });
    if (today && now >= today[0] && now < today[1]) {
      dot.className = 'dot open'; txt.textContent = 'Open now · until ' + fmt(today[1]);
    } else {
      var next = day, add = 0;
      if (today && now < today[0]) { /* opens later today */ }
      else { do { next = (next + 1) % 7; add++; } while (!hours[next]); }
      dot.className = 'dot closed';
      txt.textContent = 'Closed now · opens ' + (add === 0 ? 'today' : add === 1 ? 'tomorrow' : names[next]) + ' ' + fmt(hours[next][0]);
    }
  } catch (e) { /* keep default text */ }

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
