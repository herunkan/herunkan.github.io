(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Theme toggle (light by default)
  document.getElementById('themeToggle').addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') === 'dark';
    if (dark) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', dark ? 'light' : 'dark');
  });

  // Mobile menu
  var menuBtn = document.getElementById('menuToggle');
  var navLinks = document.querySelector('.nav-links');
  menuBtn.addEventListener('click', function () {
    var open = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  navLinks.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { navLinks.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); });
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  // Terminal typing effect
  var phrases = [
    'SELECT insight FROM messy_data;',
    'dbt run --select marts',
    'airflow dags trigger daily_metrics',
    'df.groupby("category").sum()'
  ];
  var typed = document.getElementById('typed');
  if (reduceMotion) {
    typed.textContent = phrases[0];
  } else {
    var p = 0, i = 0, deleting = false;
    (function tick() {
      var word = phrases[p];
      typed.textContent = word.slice(0, i);
      if (!deleting && i < word.length) { i++; setTimeout(tick, 55); }
      else if (!deleting) { deleting = true; setTimeout(tick, 1800); }
      else if (i > 0) { i--; setTimeout(tick, 25); }
      else { deleting = false; p = (p + 1) % phrases.length; setTimeout(tick, 350); }
    })();
  }

  // Count-up stats
  function countUp(el) {
    var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10);
    if (reduceMotion) return;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var t = Math.min((ts - start) / 1100, 1);
      el.textContent = (to * (1 - Math.pow(1 - t, 3))).toFixed(dec);
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var statIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); statIO.unobserve(e.target); } });
  }, { threshold: 0.6 });
  document.querySelectorAll('.stat-number').forEach(function (el) { statIO.observe(el); });

  // Reveal on scroll
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  // Project filters
  var btns = document.querySelectorAll('.filter-btn');
  var cards = document.querySelectorAll('.project-card');
  btns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      btns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var f = btn.dataset.filter;
      cards.forEach(function (c) {
        var show = f === 'all' || c.dataset.tags.split(' ').indexOf(f) !== -1;
        c.classList.toggle('hidden', !show);
        if (show) c.classList.add('in');
      });
    });
  });

  // Copy email
  var copyBtn = document.getElementById('copyEmail');
  copyBtn.addEventListener('click', function () {
    navigator.clipboard.writeText(copyBtn.dataset.email).then(function () {
      copyBtn.textContent = 'Copied';
      setTimeout(function () { copyBtn.textContent = 'Copy'; }, 1600);
    });
  });

  // "Last pushed" line from the public GitHub API
  var lp = document.getElementById('lastPushed');
  fetch('https://api.github.com/users/herunkan/repos?sort=pushed&per_page=1')
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (repos) {
      if (!repos.length) return;
      var r = repos[0];
      var days = Math.floor((Date.now() - new Date(r.pushed_at)) / 86400000);
      var when = days <= 0 ? 'today' : days === 1 ? 'yesterday' : days + ' days ago';
      lp.innerHTML = 'Last pushed <code></code> ' + when;
      lp.querySelector('code').textContent = r.name;
    })
    .catch(function () {});
})();
