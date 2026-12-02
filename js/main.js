/* GOfinancial landing page. Vanilla JS, no dependencies.
   Everything here is an enhancement: the page reads fine without it. */
(function () {
  'use strict';

  /* ===== Config: fill these in when the links exist ===== */
  var LINKS = {
    apk: 'https://github.com/themeed9/GOfinancialBuild/releases/latest/download/GOfinancial-test.apk', // always the newest test build
    whatsapp: ''    // Tester community WhatsApp group invite link
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var clamp = function (n, a, b) { return Math.min(b, Math.max(a, n)); };
  var fmt = function (n, dec) { return n.toLocaleString('en-US', { minimumFractionDigits: dec || 0, maximumFractionDigits: dec || 0 }); };

  /* ===== Analytics (cookie-free). Off until a code is set in index.html:
     <meta name="analytics-goatcounter" content="CODE">  (GoatCounter, free; CODE from CODE.goatcounter.com)
     <meta name="analytics-domain" content="example.com">  (Plausible, paid)
     Visits are counted automatically; clicks and other moments are counted as events. ===== */
  var EVENT_TITLES = {
    cta_web_click: 'Clicked: Open the web app',
    cta_android_click: 'Clicked: Download for Android',
    cta_whatsapp_click: 'Clicked: Join the WhatsApp group',
    faq_open: 'Opened an FAQ answer',
    scroll_75: 'Scrolled 75% of the page',
    demo_add_expense: 'Tried the Add expense demo'
  };
  var meta = function (n) { return (($('meta[name="' + n + '"]') || {}).content || '').trim(); };
  var gcCode = meta('analytics-goatcounter'), plDomain = meta('analytics-domain');
  var gcQueue = [];
  if (gcCode && /^[a-z0-9-]+$/i.test(gcCode)) {
    var gs = document.createElement('script');
    gs.async = true; gs.src = 'https://gc.zgo.at/count.js';
    gs.setAttribute('data-goatcounter', 'https://' + gcCode + '.goatcounter.com/count');
    gs.onload = function () { gcQueue.splice(0).forEach(function (a) { gcSend(a[0], a[1]); }); };
    document.head.appendChild(gs);
  } else gcCode = '';
  function gcSend(n, p) {
    var title = EVENT_TITLES[n] || n;
    if (p && p.question) title += ': ' + p.question;
    window.goatcounter.count({ path: n, title: title, event: true });
  }
  window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
  if (plDomain) {
    var s = document.createElement('script');
    s.defer = true; s.setAttribute('data-domain', plDomain); s.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(s);
  }
  var track = function (n, p) {
    try {
      if (gcCode) { if (window.goatcounter && window.goatcounter.count) gcSend(n, p); else gcQueue.push([n, p]); }
      if (plDomain) window.plausible(n, p ? { props: p } : undefined);
    } catch (e) {}
  };
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-event]');
    if (el) track(el.getAttribute('data-event'));
  });

  /* ===== Toast ===== */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  /* ===== Links that are not set yet never fail silently ===== */
  $$('[data-link]').forEach(function (a) {
    var url = LINKS[a.getAttribute('data-link')];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; return; }
    a.addEventListener('click', function (e) { e.preventDefault(); toast('This link is not live yet. Check back soon.'); });
  });

  /* ===== Device-aware primary button (both are always visible) ===== */
  if (/Android/i.test(navigator.userAgent)) {
    $$('[data-cta]').forEach(function (box) {
      var web = $('.cta-web', box), and = $('.cta-and', box);
      if (!web || !and) return;
      box.insertBefore(and, web);
      var inv = box.classList.contains('inv');
      $('.btn', and).className = 'btn b-p'; $('.btn', web).className = 'btn b-o';
      $$('.btn', box).forEach(function (b) { b.setAttribute('data-magnetic', ''); });
    });
  }

  /* ===== Theme ===== */
  var root = document.documentElement, tg = $('#theme-tg');
  function setTheme(t, save) {
    root.dataset.theme = t;
    if (tg) tg.setAttribute('aria-checked', t === 'dark');
    if (save) { try { localStorage.setItem('gof-theme', t); } catch (e) {} }
  }
  setTheme(root.dataset.theme || 'light', false);
  if (tg) tg.addEventListener('click', function () { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true); toast(root.dataset.theme === 'dark' ? 'Lights off. Easy on the eyes.' : 'Lights on.'); });

  /* ===== Footer year ===== */
  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* ===== Count-up ===== */
  function countTo(el, to, opts) {
    opts = opts || {};
    var dec = opts.dec || 0, pre = opts.prefix || '', suf = opts.suffix || '', from = opts.from || 0, dur = opts.dur || 1800;
    if (reduce) { el.textContent = pre + fmt(to, dec) + suf; return; }
    var t0 = performance.now();
    (function step(t) {
      var p = clamp((t - t0) / dur, 0, 1), k = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = pre + fmt(from + (to - from) * k, dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ===== Reveal on scroll ===== */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      if (!x.isIntersecting) return;
      var el = x.target; el.classList.add('in'); io.unobserve(el);
      if (el.hasAttribute('data-reveal') && el.hasAttribute('data-tilt')) {
        setTimeout(function () { el.style.setProperty('--d', 0); }, 1600); // so tilt is never delayed
      }
      $$('[data-count]', el.matches('[data-count]') ? el.parentNode : el).forEach(function (c) {
        if (c.__done || !(el === c || el.contains(c))) return;
        c.__done = true;
        countTo(c, parseFloat(c.getAttribute('data-count')), { dec: +c.getAttribute('data-dec') || 0, prefix: c.getAttribute('data-prefix') || '', suffix: c.getAttribute('data-suffix') || '' });
      });
    });
  }, { threshold: .18, rootMargin: '0px 0px -6% 0px' });
  $$('[data-reveal],[data-split],[data-row]').forEach(function (n) { io.observe(n); });

  /* hero stage intro */
  var stage = $('#stage');
  function intro() { stage.classList.add('in'); $$('[data-count]', stage).forEach(function (c) { if (!c.__done) { c.__done = true; countTo(c, +c.getAttribute('data-count'), { prefix: c.getAttribute('data-prefix') || '' }); } }); }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { setTimeout(intro, 150); });
  setTimeout(intro, 1200);

  /* home screen total counts up on load */
  var tot = $('[data-total]', stage);
  var state = { total: 6000, cents: .05, cur: '₦', week: 23980, n: 0 };
  if (tot && !reduce) setTimeout(function () { countTo(tot, state.total, { dur: 2200 }); }, 700);

  /* budget typing */
  $$('[data-type]').forEach(function (el) {
    var txt = el.getAttribute('data-type'), done = false;
    new IntersectionObserver(function (es, o) {
      es.forEach(function (x) {
        if (!x.isIntersecting || done) return; done = true; o.disconnect();
        if (reduce) { el.textContent = txt; el.classList.add('go'); return; }
        var i = 0; el.textContent = '';
        setTimeout(function type() {
          el.classList.add('go'); el.textContent = txt.slice(0, ++i);
          if (i < txt.length) setTimeout(type, 150 + Math.random() * 90);
        }, 900);
      });
    }, { threshold: .6 }).observe(el);
  });

  /* ===== Interactive hero phone: add an expense ===== */
  var DEMO = [['Food & Dining', 2500, '🍲'], ['Transport', 800, '🚌'], ['Airtime', 1000, '📱'], ['Shopping', 4200, '🛍'], ['Bills', 1500, '💡'], ['Entertainment', 1800, '🎬']];
  var addBtn = $('[data-add]'), list = $('[data-list]'), tip = $('[data-tip]'), chipToday = $('[data-today]'), weekEl = $('[data-week]');
  function money(n) { return state.cur + fmt(n); }
  if (addBtn) addBtn.addEventListener('click', function () {
    var d = DEMO[state.n++ % DEMO.length];
    var from = state.total; state.total += d[1]; state.week += d[1];
    var h = $('.hint', addBtn); if (h) h.remove();
    var ring = document.createElement('span'); ring.className = 'pulse-ring'; addBtn.appendChild(ring); setTimeout(function () { ring.remove(); }, 900);
    var row = document.createElement('div'); row.className = 'tx new';
    row.innerHTML = '<i class="cat">' + d[2] + '</i><span>' + d[0] + '</span><b>' + state.cur + fmt(d[1]) + '</b>';
    list.insertBefore(row, list.firstChild);
    while (list.children.length > 4) list.removeChild(list.lastChild);
    countTo(tot, state.total, { from: from, dur: 900 });
    if (tip) tip.textContent = money(state.total) + ' today';
    if (weekEl) weekEl.textContent = money(state.week);
    if (chipToday) chipToday.textContent = state.cur + fmt(state.total) + '.05';
    track('demo_add_expense');
  });

  /* language / currency pills drive the hero phone */
  $$('[data-lang]').forEach(function (b) { b.addEventListener('click', function () {
    $$('[data-lang]').forEach(function (x) { x.classList.toggle('on', x === b); });
    $$('[data-greet]').forEach(function (g) { g.textContent = b.getAttribute('data-lang'); });
    if (stage) stage.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  }); });
  $$('[data-cur]').forEach(function (b) { b.addEventListener('click', function () {
    $$('[data-cur]').forEach(function (x) { x.classList.toggle('on', x === b); });
    state.cur = b.getAttribute('data-cur');
    $$('[data-sym]').forEach(function (s) { s.textContent = state.cur; });
    if (tip) tip.textContent = money(state.total) + ' today';
    if (weekEl) weekEl.textContent = money(state.week);
    if (chipToday) chipToday.textContent = state.cur + fmt(state.total) + '.05';
  }); });

  /* ===== FAQ accordion ===== */
  $$('.q button').forEach(function (b) { b.addEventListener('click', function () {
    var q = b.closest('.q'), open = !q.classList.contains('open');
    q.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
    if (open) track('faq_open', { question: $('span', b).textContent });
  }); });

  /* ===== Section nav highlight ===== */
  var links = $$('.nav nav a');
  var so = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + x.target.id); }); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['features', 'tour', 'faq'].forEach(function (id) { var s = document.getElementById(id); if (s) so.observe(s); });

  if (reduce) return; // everything below is motion only

  /* ===== Marquee reacts to scroll speed ===== */
  var mq = $('#marq'), mqa = mq && mq.getAnimations && mq.getAnimations()[0], rate = 1;
  /* ===== Scroll engine ===== */
  var nav = $('#nav'), bar = $('.progress i'), rows = $$('[data-row]'), gbox = $('#gbox');
  var pars = $$('.par'), hero = $('#top'), lastY = scrollY, vel = 0, ticking = false, mx = 0, my = 0, tx = 0, ty = 0, sent = false;
  function frame() {
    var y = scrollY, vh = innerHeight, doc = document.documentElement;
    vel = vel * .86 + (y - lastY) * .14;
    if (nav) { nav.classList.toggle('scrolled', y > 40); nav.classList.toggle('hide', y > lastY + 2 && y > 320 ? true : (y < lastY - 2 ? false : nav.classList.contains('hide'))); }
    lastY = y;
    bar.parentNode.style.setProperty('--sp', clamp(y / (doc.scrollHeight - vh), 0, 1));
    if (!sent && (y + vh) / doc.scrollHeight >= .75) { sent = true; track('scroll_75'); }
    if (mqa) { rate += ((1 + Math.min(Math.abs(vel) * .35, 8) * (vel < 0 ? -1 : 1)) - rate) * .12; mqa.updatePlaybackRate(rate || 1); }
    // hero parallax (scroll + pointer)
    tx += (mx - tx) * .08; ty += (my - ty) * .08;
    if (y < vh * 1.3) pars.forEach(function (p) {
      var dp = parseFloat(p.getAttribute('data-depth')) || 0, px = parseFloat(p.getAttribute('data-px')) || 0;
      p.style.transform = 'translate3d(' + (tx * px * 36).toFixed(2) + 'px,' + (y * dp + ty * px * 22).toFixed(2) + 'px,0)';
    });
    // tour rows
    rows.forEach(function (r) {
      var b = r.getBoundingClientRect();
      if (b.bottom < -100 || b.top > vh + 100) return;
      r.style.setProperty('--p', clamp((vh - b.top) / (vh + b.height), 0, 1).toFixed(3));
    });
    // final CTA grows into view
    if (gbox) { var g = gbox.getBoundingClientRect(); gbox.style.setProperty('--gp', clamp((vh - g.top) / (vh * .7), 0, 1).toFixed(3)); }
    ticking = false;
  }
  var tick = function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick);
  (function loop() { frame(); if (Math.abs(mx - tx) > .001 || Math.abs(my - ty) > .001 || Math.abs(vel) > .05) requestAnimationFrame(loop); else setTimeout(function () { requestAnimationFrame(loop); }, 120); })();

  /* ===== Pointer effects (desktop) ===== */
  if (fine) {
    var spot = $('.spot');
    hero.addEventListener('pointermove', function (e) {
      var b = hero.getBoundingClientRect();
      mx = (e.clientX - b.left) / b.width * 2 - 1; my = (e.clientY - b.top) / b.height * 2 - 1;
      spot.style.setProperty('--mx', (e.clientX - b.left) + 'px'); spot.style.setProperty('--my', (e.clientY - b.top) + 'px');
    });
    hero.addEventListener('pointerleave', function () { mx = 0; my = 0; });

    $$('[data-tilt]').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
        c.style.setProperty('--gx', (x * 100) + '%'); c.style.setProperty('--gy', (y * 100) + '%');
        c.style.transform = 'perspective(900px) rotateX(' + ((.5 - y) * 7).toFixed(2) + 'deg) rotateY(' + ((x - .5) * 9).toFixed(2) + 'deg) translateY(-6px)';
        c.style.transitionDelay = '0ms';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });

    $$('[data-magnetic]').forEach(function (m) {
      m.addEventListener('pointermove', function (e) {
        var b = m.getBoundingClientRect();
        m.style.transform = 'translate(' + ((e.clientX - b.left - b.width / 2) * .22).toFixed(1) + 'px,' + ((e.clientY - b.top - b.height / 2) * .32).toFixed(1) + 'px)';
      });
      m.addEventListener('pointerleave', function () { m.style.transform = ''; });
    });

    // marquee words light up near the cursor
    if (mq) $$('span', mq).forEach(function (s) {
      s.addEventListener('pointerenter', function () { s.style.color = 'var(--blue-text)'; });
      s.addEventListener('pointerleave', function () { s.style.color = ''; });
    });
  }
})();
