// Page behaviour. You don't need to touch this unless you want to change
// how the site works. Text and prices live in settings.js.

(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

  // fill text from SITE
  document.querySelectorAll('[data-text]').forEach(function (el) {
    var v = SITE[el.dataset.text];
    if (typeof v === 'string') el.textContent = v;
  });
  document.title = SITE.brand.charAt(0) + SITE.brand.slice(1).toLowerCase() + ' ' +
                   SITE.product.charAt(0) + SITE.product.slice(1).toLowerCase() + ' | ' + SITE.hookBand;

  // hook band (script moves it so scrolling can speed it up)
  var diamond = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M5 0 L10 5 L5 10 L0 5 Z" fill="currentColor"/></svg>';
  var track = document.getElementById('band-track');
  function bandGroup(hidden) {
    var g = document.createElement('div');
    g.className = 'band__group';
    if (hidden) g.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 8; i++) {
      var s = document.createElement('span');
      s.className = 'band__item';
      if (!hidden && i > 0) s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<span></span>' + diamond;
      s.firstChild.textContent = SITE.hookBand;
      g.appendChild(s);
    }
    return g;
  }
  track.appendChild(bandGroup(false));
  track.appendChild(bandGroup(true));

  // sizes and pre-order
  var sizes = (SITE.sizes && SITE.sizes.length) ? SITE.sizes : [{ id: 'jar', label: '', price: 'RM 0' }];
  var curSize = sizes[0].id;
  var shown = SITE.flavours[0];                          // flavour on the jar preview
  var priceEls = [];
  function sizeById(id) { return sizes.filter(function (z) { return z.id === id; })[0] || sizes[0]; }
  function flavourByName(n) { return SITE.flavours.filter(function (f) { return f.name === n; })[0]; }
  function numPrice(t) { return parseFloat(String(t).replace(/[^0-9.]/g, '')) || 0; }
  // status: 'available' or 'preorder' for a flavour in a size ('' when labels are off)
  function statusOf(f, sizeId) {
    if (!f || !(SITE.statusLabels && SITE.statusLabels.show)) return '';
    var st = (f.status && f.status[sizeId]) || sizeById(sizeId).status;
    return st === 'preorder' ? 'preorder' : 'available';
  }
  function statusLabel(st) { return st ? ((SITE.statusLabels[st] || {}).label || st) : ''; }
  function statusNote(st) { return st ? ((SITE.statusLabels[st] || {}).note || '') : ''; }

  var badge = document.getElementById('pick-badge');
  var photo = document.getElementById('pick-photo');
  var photoSrc = '';
  var sizeBtns = [], noteEl = null, tagEls = [];

  // everything that depends on the flavour and size being shown
  function refreshStatus() {
    var st = statusOf(shown, curSize), bits = [];
    if (st) bits.push(statusLabel(st));
    if (sizeById(curSize).label) bits.push(sizeById(curSize).label);
    badge.textContent = bits.join(' · ');
    badge.className = 'pick__badge' + (st ? ' pick__badge--' + st : '');
    badge.hidden = !bits.length;
    sizeBtns.forEach(function (x, i) {
      var z = sizes[i], zs = statusOf(shown, z.id);
      x.status.textContent = statusLabel(zs);
      x.status.className = 'size__status' + (zs ? ' size__status--' + zs : '');
    });
    if (noteEl) { var n = statusNote(st); noteEl.textContent = n ? statusLabel(st) + ': ' + n : ''; noteEl.hidden = !n; }
    tagEls.forEach(function (t) {
      var ts = statusOf(t.f, curSize);
      t.el.textContent = statusLabel(ts);
      t.el.className = 'tag' + (ts ? ' tag--' + ts : '');
      t.el.hidden = !ts;
    });
  }

  // your own jar photo, if the flavour has one: {src, alt, fit} or null
  function photoFor(f, size) {
    var im = f && f.image;
    if (im && typeof im === 'object' && !im.src) im = im[size] || im.all;      // one per size
    if (!im) return null;
    return typeof im === 'string' ? { src: im } : im;
  }
  function refreshPhoto(animate) {
    var stageEl = document.getElementById('pick-stage'), p = photoFor(shown, curSize), src = p && p.src;
    function off() { stageEl.classList.remove('has-photo', 'has-cover'); photo.hidden = true; photo.alt = ''; photoSrc = ''; }
    if (!src) { off(); return; }
    if (src === photoSrc && !photo.hidden) return;
    var probe = new Image();
    probe.onload = function () {
      var now = photoFor(shown, curSize);
      if (!now || now.src !== src) return;               // moved on while it was loading
      var cover = now.fit === 'cover';
      photoSrc = src; photo.src = src;
      photo.alt = now.alt || shown.imageAlt || (shown.name + ' ' + sizeById(curSize).label + ' jar');
      photo.className = 'pick__photo' + (cover ? ' pick__photo--cover' : '');
      photo.hidden = false;
      stageEl.classList.add('has-photo'); stageEl.classList.toggle('has-cover', cover);
      if (animate && !reduce && !stageEl.classList.contains('pre')) photoIn();
    };
    probe.onerror = off;
    probe.src = src;
  }
  function photoIn() {
    var cover = photo.classList.contains('pick__photo--cover');
    photo.animate(cover ? [
      { opacity: 0, transform: 'scale(1.08)' },
      { opacity: 1, transform: 'none' }
    ] : [
      { opacity: 0, transform: 'translateY(-34px) rotate(-3deg) scale(.96)' },
      { opacity: 1, transform: 'translateY(6px) rotate(.5deg)', offset: 0.65 },
      { opacity: 1, transform: 'none' }
    ], { duration: cover ? 900 : 700, easing: 'cubic-bezier(.2,.7,.1,1)' });
  }

  // flavours and jar selector
  var lastScrollAt = 0;
  var list = document.getElementById('flavour-list');
  var select = document.getElementById('flavour');
  var rows = [];
  SITE.flavours.forEach(function (f, idx) {
    var li = document.createElement('li');
    li.className = 'flavour reveal';
    li.style.setProperty('--d', ((idx % 4) * 0.1) + 's');
    var h3 = document.createElement('h3'); h3.className = 'flavour__name'; h3.textContent = f.name;
    var p = document.createElement('p'); p.className = 'flavour__text'; p.textContent = f.text;
    var pr = document.createElement('span'); pr.className = 'flavour__price'; pr.textContent = sizeById(curSize).price;
    priceEls.push(pr);
    var tg = document.createElement('span'); tg.className = 'tag'; h3.append(' ', tg); tagEls.push({ f: f, el: tg });
    var b = document.createElement('button'); b.className = 'btn'; b.type = 'button';
    b.textContent = 'Add to basket'; b.dataset.flavour = f.name;
    li.append(h3, p, pr, b);
    list.appendChild(li);
    rows.push(li);
  });

  // size picker (300 g / 500 g)
  (function sizePicker() {
    var opts = document.getElementById('size-opts');
    noteEl = document.getElementById('size-note');
    document.getElementById('size-title').textContent = SITE.sizeTitle || 'Choose your size';
    sizes.forEach(function (z, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'size'; b.setAttribute('role', 'radio');
      b.appendChild(node('span', 'size__label', z.label));
      b.appendChild(node('span', 'size__price', z.price));
      var stEl = node('span', 'size__status'); b.appendChild(stEl);
      b.status = stEl;
      b.addEventListener('click', function () {
        curSize = z.id;
        sizeBtns.forEach(function (x, k) { var on = sizes[k].id === curSize; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on); });
        priceEls.forEach(function (el) {
          el.textContent = z.price;
          if (!reduce) el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
        });
        refreshStatus(); refreshPhoto(true);
      });
      opts.appendChild(b); sizeBtns.push(b);
    });
    sizeBtns.forEach(function (x, i) { var on = i === 0; x.classList.toggle('is-on', on); x.setAttribute('aria-checked', on); });
    if (sizes.length < 2) document.getElementById('size-picker').classList.add('sizes--single');
    refreshStatus();
  })();

  (function jarSelector() {
    var stage = document.getElementById('pick-stage');
    var jar = document.getElementById('pick-jar');
    var group = document.getElementById('jr-group');
    var contents = document.getElementById('jr-contents');
    var fillRect = document.getElementById('jr-fill');
    var surface = document.getElementById('jr-surface');
    var toppingG = document.getElementById('jr-nuts');
    var ribs = document.getElementById('jr-ribs');
    var shadow = document.getElementById('jr-shadow');
    var nameEl = document.getElementById('jr-name');
    var name2El = document.getElementById('jr-name2');
    var swWrap = document.getElementById('pick-swatches');
    var NS = 'http://www.w3.org/2000/svg';

    var DEF = { stage: '#000', glass: '#0b0b0b', line: '#fff', fillTop: '#4a4a4a', fillBottom: '#050505', level: 0.6,
                lid: '#fff', lidLine: 'rgba(0,0,0,.35)', ribs: true, label: '#000', labelText: '#fff',
                band: '#fff', bandText: '#000', topping: 'none', nut: '#e4e4e4', shadow: 'rgba(255,255,255,.1)' };
    function variant(f) {
      var o = {}, k;
      for (k in DEF) o[k] = DEF[k];
      if (f.jar) for (k in f.jar) o[k] = f.jar[k];
      if (!f.jar || f.jar.topping === undefined) o.topping = (f.jar && f.jar.nuts) ? 'nuts' : o.topping;
      return o;
    }

    // toppings drawn inside the chocolate (seeded so each flavour looks the same every time)
    function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
    function mk(tag, attrs) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      return e;
    }
    function spot(r, top) {
      var lo = Math.max(top + 10, 330), x, y;
      if (r() < 0.7) { x = 80 + r() * 200; y = 412 + r() * 76; }
      else { x = (r() < 0.5 ? 72 : 268) + r() * 20; y = lo + r() * (480 - lo); }
      return [x, y];
    }
    var toppings = {
      nuts: function (g, r, top) {
        for (var i = 0; i < 16; i++) {
          var p = spot(r, top);
          g.appendChild(mk('ellipse', { 'class': 'jr-nut', cx: p[0], cy: p[1], rx: 9 + r() * 2, ry: 6.5 + r(),
            transform: 'rotate(' + Math.round(r() * 180) + ' ' + p[0] + ' ' + p[1] + ')' }));
        }
      },
      crumbs: function (g, r, top) {
        for (var i = 0; i < 40; i++) {
          var p = spot(r, top), pts = [];
          for (var k = 0; k < 6; k++) {
            var ang = k * Math.PI / 3 + (r() - 0.5) * 0.7, rad = 3.5 + r() * 5.5;
            pts.push((p[0] + Math.cos(ang) * rad).toFixed(1) + ',' + (p[1] + Math.sin(ang) * rad).toFixed(1));
          }
          g.appendChild(mk('polygon', { 'class': 'jr-nut', points: pts.join(' ') }));
        }
      },
      chips: function (g, r, top) {
        for (var i = 0; i < 90; i++) {
          var p = spot(r, top);
          g.appendChild(mk('circle', { 'class': 'jr-chip', cx: p[0], cy: p[1], r: 1.5 + r() * 1.8 }));
        }
      },
      wafers: function (g, r, top) {
        for (var i = 0; i < 8; i++) {
          var p = spot(r, top), w = mk('g', { transform: 'translate(' + p[0] + ' ' + p[1] + ') rotate(' + Math.round((r() - 0.5) * 70) + ')' });
          w.appendChild(mk('rect', { 'class': 'jr-nut', x: -20, y: -6, width: 40, height: 12, rx: 2.5 }));
          [-10, 0, 10].forEach(function (x) { w.appendChild(mk('line', { 'class': 'jr-wline', x1: x, y1: -6, x2: x, y2: 6 })); });
          g.appendChild(w);
        }
      },
      kisses: function (g, r, top) {
        for (var i = 0; i < 11; i++) {
          var p = spot(r, top), k = mk('g', { transform: 'translate(' + p[0] + ' ' + p[1] + ') rotate(' + Math.round((r() - 0.5) * 50) + ') scale(' + (0.8 + r() * 0.3).toFixed(2) + ')' });
          k.appendChild(mk('path', { 'class': 'jr-nut', d: 'M0 -15 C5 -9 11 -2 11 6 C11 12 6 14 0 14 C-6 14 -11 12 -11 6 C-11 -2 -5 -9 0 -15 Z' }));
          k.appendChild(mk('path', { 'class': 'jr-hl', d: 'M-5 4 Q-6 -3 -2 -9' }));
          g.appendChild(k);
        }
      },
      swirl: function (g) {
        for (var k = 0; k < 4; k++) {
          var y = 418 + k * 22;
          g.appendChild(mk('path', { 'class': 'jr-swirl', d: 'M62 ' + y + ' q24 -12 48 0 t48 0 t48 0 t48 0 t48 0' }));
        }
      }
    };

    var current = 0, seen = false, token = 0, swatches = [];

    function setName(f) {
      var nm = f.name.toUpperCase(), sp = nm.indexOf(' ');
      var one = !(nm.length > 9 && sp > 0);
      if (one) {
        nameEl.setAttribute('y', 300); nameEl.setAttribute('font-size', 26);
        nameEl.setAttribute('textLength', clamp(nm.length * 20 + 14, 66, 140));
        nameEl.textContent = nm;
        name2El.textContent = ''; name2El.removeAttribute('textLength');
      } else {
        var l1 = nm.slice(0, sp), l2 = nm.slice(sp + 1);
        nameEl.setAttribute('y', 288); nameEl.setAttribute('font-size', 19);
        nameEl.setAttribute('textLength', clamp(l1.length * 15 + 12, 50, 130)); nameEl.textContent = l1;
        name2El.setAttribute('textLength', clamp(l2.length * 15 + 12, 50, 130)); name2El.textContent = l2;
      }
    }

    function apply(f, idx) {
      var v = variant(f);
      jar.classList.add('no-t');
      stage.style.setProperty('--stage', v.stage);
      stage.style.setProperty('--stage-fg', v.line);
      ['glass','line','fillTop','fillBottom','lid','lidLine','label','labelText','band','bandText','nut','shadow']
        .forEach(function (k) { jar.style.setProperty('--' + k, v[k]); });
      ribs.style.opacity = v.ribs ? 1 : 0;
      var top = 500 - clamp(v.level, 0.05, 0.9) * 330;
      fillRect.setAttribute('y', top); fillRect.setAttribute('height', 520 - top);
      surface.setAttribute('d', 'M50 ' + top + ' H310');
      toppingG.textContent = '';
      if (toppings[v.topping]) toppings[v.topping](toppingG, rng(7 + idx * 13), top);
      setName(f);
      shown = f; refreshStatus(); refreshPhoto(true);
      jar.setAttribute('aria-label', f.name + ' jar');
      void jar.getBoundingClientRect();                  // flush so colours snap, not fade
      requestAnimationFrame(function () { jar.classList.remove('no-t'); });
    }

    function enterAnim() {
      group.animate([
        { transform: 'translateY(-70px) rotate(6deg)', opacity: 0 },
        { transform: 'translateY(8px) rotate(-1.5deg)', opacity: 1, offset: 0.62 },
        { transform: 'translateY(-3px) rotate(.5deg)', opacity: 1, offset: 0.82 },
        { transform: 'translateY(0) rotate(0)', opacity: 1 }
      ], { duration: 950, easing: 'cubic-bezier(.2,.7,.1,1)' });
      contents.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }],
        { duration: 1200, delay: 380, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'backwards' });
      if (stage.classList.contains('has-photo')) photoIn();
      shadow.animate([
        { transform: 'scaleX(.55)', opacity: .2 },
        { transform: 'scaleX(1.1)', opacity: 1, offset: 0.62 },
        { transform: 'scaleX(1)', opacity: 1 }
      ], { duration: 950, easing: 'cubic-bezier(.2,.7,.1,1)' });
    }

    function swap(f, idx) {
      [group, contents, shadow].forEach(function (el) { el.getAnimations().forEach(function (a) { a.cancel(); }); });
      var my = ++token;
      var out = group.animate([
        { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
        { transform: 'translateY(-44px) rotate(-6deg)', opacity: 0 }
      ], { duration: 300, easing: 'cubic-bezier(.5,0,.9,.4)', fill: 'forwards' });
      shadow.animate([{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(.5)', opacity: .1 }],
        { duration: 300, fill: 'forwards' });
      out.onfinish = function () {
        if (my !== token) return;
        apply(f, idx);
        [group, shadow].forEach(function (el) { el.getAnimations().forEach(function (a) { a.cancel(); }); });
        enterAnim();
      };
    }

    function setActive() {
      rows.forEach(function (li, i) {
        li.classList.toggle('is-active', i === current);
        if (i === current) li.setAttribute('aria-current', 'true'); else li.removeAttribute('aria-current');
      });
      swatches.forEach(function (s, i) { s.setAttribute('aria-pressed', i === current ? 'true' : 'false'); });
      var s = swatches[current];
      if (s) swWrap.scrollTo({ left: s.offsetLeft - (swWrap.clientWidth - s.offsetWidth) / 2, behavior: (seen && !reduce) ? 'smooth' : 'auto' });
    }

    function choose(i) {
      if (i === current) return;
      current = i;
      setActive();
      var f = SITE.flavours[i];
      if (reduce || !seen) apply(f, i); else swap(f, i);
    }
    function step(d) { var n = SITE.flavours.length; choose((current + d + n) % n); }

    SITE.flavours.forEach(function (f, i) {
      var s = document.createElement('button');
      s.type = 'button'; s.className = 'swatch'; s.textContent = f.name;
      s.addEventListener('click', function () { choose(i); });
      swWrap.appendChild(s); swatches.push(s);
    });
    window.addEventListener('cae-choose', function (e) {
      var nm = String(e.detail || '').toLowerCase(), k;
      for (k = 0; k < SITE.flavours.length; k++) if (SITE.flavours[k].name.toLowerCase() === nm) { choose(k); break; }
    });
    document.getElementById('pick-prev').addEventListener('click', function () { step(-1); });
    document.getElementById('pick-next').addEventListener('click', function () { step(1); });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { step(1); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); }
    });

    rows.forEach(function (li, i) {
      var t;
      // hovering previews the jar, but not while the page is scrolling past
      li.addEventListener('mouseenter', function () {
        clearTimeout(t);
        t = setTimeout(function () { if (performance.now() - lastScrollAt > 220) choose(i); }, 260);
      });
      li.addEventListener('mouseleave', function () { clearTimeout(t); });
      li.addEventListener('click', function () { choose(i); });
      li.addEventListener('focusin', function () { choose(i); });
    });

    apply(SITE.flavours[0], 0);
    setActive();

    // first appearance: the jar drops in and fills up when it scrolls into view
    if (reduce || !('IntersectionObserver' in window)) {
      seen = true; stage.classList.remove('pre');
    } else {
      var once = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        once.disconnect(); seen = true;
        stage.classList.remove('pre'); enterAnim();
      }, { threshold: 0.35 });
      once.observe(stage);
    }
  })();

  // story
  var body = document.getElementById('story-body');
  SITE.storyParagraphs.forEach(function (t) {
    var p = document.createElement('p'); p.textContent = t; body.appendChild(p);
  });
  var statement = document.getElementById('story-title');
  var words = statement.textContent.trim().split(/\s+/);
  statement.textContent = '';
  var wordEls = words.map(function (w, i) {
    var s = document.createElement('span'); s.className = 'w'; s.textContent = w;
    statement.appendChild(s);
    if (i < words.length - 1) statement.appendChild(document.createTextNode(' '));
    return s;
  });
  if (reduce) statement.classList.add('is-static');

  // footer
  var fe = document.getElementById('footer-email');
  fe.textContent = SITE.email; fe.href = 'mailto:' + SITE.email;
  document.getElementById('copyright').textContent =
    '© ' + new Date().getFullYear() + ' ' + SITE.copyrightName + '. All rights reserved.';

  // reveal on scroll
  var revealEls = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  // scroll-linked effects
  var hero = document.querySelector('.hero');
  var progressBar = document.getElementById('progress');
  var film = document.getElementById('film');
  var filmP = 0;
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    progressBar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max, 0, 1) : 0) + ')';

    if (!reduce) {
      hero.style.setProperty('--p', clamp(y / hero.offsetHeight, 0, 1).toFixed(4));

      var r = statement.getBoundingClientRect();
      var start = vh * 0.88, end = vh * 0.38;
      var p = clamp((start - r.top) / (start - end), 0, 1);
      var n = wordEls.length;
      for (var i = 0; i < n; i++) {
        var t = clamp(p * (n + 4) - i, 0, 1);
        wordEls[i].style.opacity = (0.16 + 0.84 * t).toFixed(3);
      }
    }

    var fr = film.getBoundingClientRect();
    filmP = clamp(-fr.top / (fr.height - vh), 0, 1);
    if (reduce) drawStatic();
  }
  function onScroll() { lastScrollAt = performance.now(); if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  // motion loop (band speed, jar tilt)
  var bandX = 0, lastY = window.scrollY, lastT = 0, vel = 0, hovering = false;
  var tiltX = 0, tiltY = 0, targetX = 0, targetY = 0;
  var bandEl = document.querySelector('.band');
  var jar = document.querySelector('.hero__jar');
  bandEl.addEventListener('mouseenter', function () { hovering = true; });
  bandEl.addEventListener('mouseleave', function () { hovering = false; });
  if (!reduce) {
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = hero.getBoundingClientRect();
      targetY = ((e.clientX - r.left) / r.width - 0.5) * 2 * 7;    // degrees
      targetX = -((e.clientY - r.top) / r.height - 0.5) * 2 * 5;
    });
    hero.addEventListener('pointerleave', function () { targetX = 0; targetY = 0; });

    (function loop(ts) {
      var dt = Math.min(0.05, (ts - lastT) / 1000 || 0.016); lastT = ts;
      var sy = window.scrollY;
      vel = vel * 0.9 + ((sy - lastY) / dt) * 0.1; lastY = sy;
      var speed = hovering ? 0 : clamp(45 + vel * 0.45, -900, 900);   // pixels per second
      bandX -= speed * dt;
      var half = track.offsetWidth / 2;
      if (half > 0) { while (bandX <= -half) bandX += half; while (bandX > 0) bandX -= half; }
      track.style.transform = 'translate3d(' + bandX.toFixed(1) + 'px,0,0)';

      tiltX += (targetX - tiltX) * 0.08; tiltY += (targetY - tiltY) * 0.08;
      jar.style.setProperty('--rx', tiltX.toFixed(2) + 'deg');
      jar.style.setProperty('--ry', tiltY.toFixed(2) + 'deg');
      requestAnimationFrame(loop);
    })(0);
  }

  // pour scene
  var media = document.getElementById('film-media');
  var canvas = document.getElementById('film-canvas');
  var drawStatic = function () {};

  if (SITE.filmVideo) {
    // Your own video: autoplay, silent, looping
    var v = document.createElement('video');
    v.className = 'film__video';
    v.src = SITE.filmVideo; v.muted = true; v.loop = true; v.autoplay = true;
    v.playsInline = true; v.setAttribute('playsinline', '');
    if (SITE.filmPoster) v.poster = SITE.filmPoster;
    var shade = document.createElement('div'); shade.className = 'film__shade';
    media.replaceChildren(v, shade);
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
  } else {
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, cx = 0;
    var drops = [], rings = [], lastRing = 0, visible = false, running = false, lastTs = 0;

    function resize() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      W = media.clientWidth; H = media.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduce) drawStatic();
    }

    function surfaceY(x, level, t) {
      var s = Math.sin(x * 0.012 + t * 1.4) * 3 + Math.sin(x * 0.027 - t * 1.9) * 2;
      var dx = Math.abs(x - cx);
      s += Math.sin(dx * 0.045 - t * 5) * 7 * Math.exp(-dx / 260);
      return H * (1 - level) + s;
    }

    function draw(t, dt, level) {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      cx = W / 2 + Math.sin(t * 0.5) * W * 0.03;
      var sy = surfaceY(cx, level, t);

      // pool
      var g = ctx.createLinearGradient(0, H * (1 - level) - 12, 0, H);
      g.addColorStop(0, '#343434'); g.addColorStop(0.25, '#161616'); g.addColorStop(1, '#030303');
      ctx.beginPath(); ctx.moveTo(0, H);
      var step = 6, pts = [];
      for (var x = 0; x <= W + step; x += step) { var yy = surfaceY(x, level, t); pts.push([x, yy]); ctx.lineTo(x, yy); }
      ctx.lineTo(W + step, H); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
      function surfaceStroke(off, style, width) {
        ctx.beginPath();
        pts.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1] + off) : ctx.moveTo(p[0], p[1] + off); });
        ctx.strokeStyle = style; ctx.lineWidth = width; ctx.stroke();
      }
      surfaceStroke(0, 'rgba(255,255,255,.8)', 2);
      surfaceStroke(10, 'rgba(255,255,255,.12)', 7);

      // stream
      var wTop = Math.min(W, 900) * 0.04 + 12;
      var left = [], right = [];
      for (var y = -10; y <= sy + 6; y += 8) {
        var k = Math.max(0, y) / sy;
        var w = wTop * (1 - 0.4 * k) + Math.sin(y * 0.03 - t * 6) * 2.5;
        var drift = Math.sin(y * 0.02 + t * 2) * 3;
        left.push([cx - w / 2 + drift, y]); right.push([cx + w / 2 + drift, y]);
      }
      var sg = ctx.createLinearGradient(cx - wTop, 0, cx + wTop, 0);
      sg.addColorStop(0, '#050505'); sg.addColorStop(0.32, '#4d4d4d'); sg.addColorStop(0.55, '#202020'); sg.addColorStop(1, '#050505');
      ctx.beginPath();
      left.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); });
      for (var j = right.length - 1; j >= 0; j--) ctx.lineTo(right[j][0], right[j][1]);
      ctx.closePath(); ctx.fillStyle = sg; ctx.fill();
      // highlights on the stream
      ctx.lineCap = 'round';
      ctx.beginPath();
      left.forEach(function (p, i) {
        var hx = p[0] + (right[i][0] - p[0]) * 0.26;
        i ? ctx.lineTo(hx, p[1]) : ctx.moveTo(hx, p[1]);
      });
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.beginPath();
      right.forEach(function (p, i) {
        var hx = p[0] - (p[0] - left[i][0]) * 0.12;
        i ? ctx.lineTo(hx, p[1]) : ctx.moveTo(hx, p[1]);
      });
      ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1.6; ctx.stroke();

      // rings from the impact
      if (t - lastRing > 0.45) { rings.push(t); lastRing = t; }
      rings = rings.filter(function (b) { return t - b < 2.4; });
      rings.forEach(function (b) {
        var age = t - b, rx = age * 190;
        ctx.beginPath(); ctx.ellipse(cx, sy + 2, rx, rx * 0.09, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 * (1 - age / 2.4)).toFixed(3) + ')';
        ctx.lineWidth = 1.5; ctx.stroke();
      });

      // droplets
      if (Math.random() < 0.4 && drops.length < 45) {
        drops.push({ x: cx + (Math.random() - 0.5) * 12, y: sy, vx: (Math.random() - 0.5) * 240,
                     vy: -(90 + Math.random() * 200), r: 2 + Math.random() * 3.5 });
      }
      drops = drops.filter(function (d) {
        d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
        if (d.vy > 0 && d.y >= surfaceY(d.x, level, t)) return false;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fillStyle = '#383838'; ctx.fill();
        ctx.beginPath(); ctx.arc(d.x - d.r * 0.3, d.y - d.r * 0.3, d.r * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
        return true;
      });
    }

    function frame(ts) {
      if (!visible) { running = false; return; }
      var dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016); lastTs = ts;
      draw(ts / 1000, dt, 0.14 + 0.5 * filmP);
      requestAnimationFrame(frame);
    }

    drawStatic = function () { rings = [1.4, 0.9, 0.4]; draw(2, 0.016, 0.14 + 0.5 * filmP); };
    resize();
    window.addEventListener('resize', resize);

    if (reduce) {
      drawStatic();
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !running) { running = true; requestAnimationFrame(frame); }
      }).observe(film);
    } else {
      visible = true; running = true; requestAnimationFrame(frame);
    }
  }

  update();

  // animated logo
  function splitLetters(el, cls) {
    var t = el.textContent;
    el.textContent = '';
    t.split('').forEach(function (ch, i) {
      var s = document.createElement('span');
      s.className = cls; s.style.setProperty('--i', i); s.textContent = ch;
      s.setAttribute('aria-hidden', 'true');
      el.appendChild(s);
    });
    return t;
  }
  var navBrand = document.querySelector('.nav__brand');
  navBrand.setAttribute('aria-label', splitLetters(navBrand, 'ltr'));

  var footWord = document.getElementById('footer-word');
  splitLetters(footWord, 'ltr');
  if (reduce || !('IntersectionObserver' in window)) { footWord.classList.add('in'); }
  else {
    new IntersectionObserver(function (en, ob) {
      if (en[0].isIntersecting) { footWord.classList.add('in'); ob.disconnect(); }
    }, { threshold: 0.4 }).observe(footWord);
  }

  (function intro() {
    var root = document.documentElement, el = document.getElementById('intro');
    if (!root.classList.contains('intro-run')) { el.remove(); return; }
    var word = document.getElementById('intro-word');
    SITE.brand.split('').forEach(function (ch, i) {
      var s = document.createElement('span'); s.className = 'l'; s.style.setProperty('--i', i); s.textContent = ch; word.appendChild(s);
    });
    var tld = SITE.website.split('.').slice(1).join('.').toUpperCase();
    document.getElementById('intro-co').textContent = tld ? tld + '.' : '';
    var done = false;
    function finish() {
      if (done) return; done = true;
      el.classList.add('out');
      setTimeout(function () {
        root.classList.remove('intro-run');
        try { sessionStorage.setItem('cae-intro', '1'); } catch (err) {}
      }, 420);
      setTimeout(function () { el.remove(); }, 1100);
    }
    setTimeout(finish, 3100);
    el.addEventListener('click', finish);
  })();

  // links at the bottom
  function node(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  (function followLinks() {
    var ul = document.getElementById('follow-list');
    (SITE.links || []).forEach(function (l) {
      if (!l || !l.url) return;
      var li = node('li'), a = node('a', 'tap');
      a.href = l.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      a.setAttribute('aria-label', l.label + (l.note ? ': ' + l.note : '') + ' (opens in a new tab)');
      var t = node('span');
      t.appendChild(node('span', 'tap__label', l.label));
      if (l.note) t.appendChild(node('span', 'tap__note', l.note));
      a.appendChild(t);
      a.insertAdjacentHTML('beforeend',
        '<svg class="tap__arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 L13 3 M5 3 H13 V11" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>');
      li.appendChild(a); ul.appendChild(li);
    });
    if (!ul.children.length) ul.closest('.follow').hidden = true;
  })();

  // how ordering works
  var stepsEl = document.getElementById('order-steps');
  (SITE.orderSteps || []).forEach(function (t) { stepsEl.appendChild(node('li', null, t)); });

  // basket and checkout
  var CART_KEY = 'caethry-cart-v2';
  var cart = {};                                         // 'flavour|size' -> number of jars
  try {
    var saved = JSON.parse(localStorage.getItem(CART_KEY) || '{}');
    Object.keys(saved).forEach(function (k) {
      var p = splitKey(k);
      if (flavourByName(p.name) && sizes.some(function (z) { return z.id === p.size; }) && saved[k] > 0) cart[k] = Math.min(99, saved[k] | 0);
    });
  } catch (err) {}
  function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (err) {} }

  function keyOf(name, size) { return name + '|' + size; }
  function splitKey(k) { var i = k.lastIndexOf('|'); return { name: k.slice(0, i), size: k.slice(i + 1) }; }
  function priceOf(k) { return numPrice(sizeById(splitKey(k).size).price); }
  function labelOf(k) { var p = splitKey(k), z = sizeById(p.size); return p.name + (z.label ? ' ' + z.label : ''); }
  function stOf(k) { var p = splitKey(k); return statusOf(flavourByName(p.name), p.size); }
  function anyPre() { return cartNames().some(function (k) { return stOf(k) === 'preorder'; }); }
  function allPre() { return cartNames().every(function (k) { return stOf(k) === 'preorder'; }); }
  function currency() {
    var m = String(sizes[0].price || 'RM').match(/^[^0-9]*/);
    return (m && m[0].trim()) || 'RM';
  }
  function money(n) { return currency() + ' ' + (Math.round(n) === n ? n : n.toFixed(2)); }
  function cartNames() { return Object.keys(cart); }
  function jarCount() { return cartNames().reduce(function (s, k) { return s + cart[k]; }, 0); }
  function subtotal() { return cartNames().reduce(function (s, k) { return s + priceOf(k) * cart[k]; }, 0); }
  function deliveryFee(method, sub) {
    if (method === 'pickup' || !SITE.deliveryFee) return 0;
    if (SITE.freeDeliveryOver > 0 && sub >= SITE.freeDeliveryOver) return 0;
    return SITE.deliveryFee;
  }
  function feeNote() {
    if (!SITE.deliveryFee) return 'Free delivery';
    var s = money(SITE.deliveryFee);
    return SITE.freeDeliveryOver > 0 ? s + '. Free over ' + money(SITE.freeDeliveryOver) + '.' : s;
  }

  var root = document.documentElement;
  var drawer = document.getElementById('drawer');
  var dBody = document.getElementById('drawer-body');
  var dFoot = document.getElementById('drawer-foot');
  var dTitle = document.getElementById('drawer-title');
  var navCart = document.getElementById('nav-cart');
  var orderSummary = document.getElementById('order-summary');
  var step = 'basket', lastOrder = null, lastOpener = null;
  var info = { name: '', phone: '', method: 'delivery', address: '', pay: ((SITE.payments || [])[0] || {}).name || '', note: '' };

  function renderCartUI() {
    var c = jarCount();
    navCart.textContent = c ? 'Basket (' + c + ')' : 'Basket';
    orderSummary.textContent = c
      ? c + (c === 1 ? ' jar' : ' jars') + ' in your basket' + (subtotal() > 0 ? ': ' + money(subtotal()) : '')
      : 'Your basket is empty.';
    if (root.classList.contains('drawer-open')) renderDrawer();
  }
  function setQty(name, q) {
    q = Math.min(99, q);
    if (q <= 0) delete cart[name]; else cart[name] = q;
    saveCart(); renderCartUI();
  }

  // drawer open / close
  function openDrawer(s) {
    if (s) step = s;
    lastOpener = document.activeElement;
    renderDrawer();
    root.classList.add('drawer-open');
    drawer.setAttribute('aria-hidden', 'false');
    setTimeout(function () {
      var f = drawer.querySelector('[data-autofocus]') || document.getElementById('drawer-close');
      f.focus({ preventScroll: true });
    }, 80);
  }
  function closeDrawer() {
    root.classList.remove('drawer-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (step === 'done') step = 'basket';
    if (lastOpener && lastOpener.focus) lastOpener.focus({ preventScroll: true });
  }
  document.getElementById('drawer-close').addEventListener('click', closeDrawer);
  document.getElementById('scrim').addEventListener('click', closeDrawer);
  navCart.addEventListener('click', function () { openDrawer('basket'); });
  document.getElementById('order-open').addEventListener('click', function () { openDrawer('basket'); });
  document.addEventListener('keydown', function (e) {
    if (!root.classList.contains('drawer-open')) return;
    if (e.key === 'Escape') { closeDrawer(); return; }
    if (e.key !== 'Tab') return;
    var f = drawer.querySelectorAll('button:not([disabled]), a[href], input, textarea, select');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  });

  function renderDrawer() {
    var ae = document.activeElement, fk = ae && ae.dataset ? ae.dataset.fkey : null;
    var scroll = dBody.scrollTop;
    dBody.textContent = ''; dFoot.textContent = ''; dBody.className = 'drawer__body';
    if (step === 'checkout' && !cartNames().length) step = 'basket';
    if (step === 'basket') renderBasketStep();
    else if (step === 'checkout') renderCheckoutStep();
    else renderDoneStep();
    dBody.scrollTop = scroll;
    if (fk) { var t = drawer.querySelector('[data-fkey="' + fk + '"]'); if (t) t.focus({ preventScroll: true }); }
  }

  function btn(label, cls, onClick, extra) {
    var b = node('button', 'btn ' + cls, label); b.type = 'button';
    if (onClick) b.addEventListener('click', onClick);
    if (extra) Object.keys(extra).forEach(function (k) { b.dataset[k] = extra[k]; });
    return b;
  }
  function sumRow(label, value, cls) {
    var r = node('div', 'sum' + (cls ? ' ' + cls : ''));
    r.appendChild(node('span', null, label)); r.appendChild(node('span', null, value));
    return r;
  }

  // step 1: basket
  function renderBasketStep() {
    dTitle.textContent = 'Your basket';
    var names = cartNames();
    if (!names.length) {
      dBody.appendChild(node('p', 'drawer__empty', 'Your basket is empty. Choose a flavour and it will appear here.'));
      dFoot.appendChild(btn('Choose flavours', 'btn--solid-dark', function () {
        closeDrawer();
        document.getElementById('collection').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      }, { autofocus: '1' }));
      return;
    }
    var sub = subtotal();
    if (SITE.deliveryFee > 0 && SITE.freeDeliveryOver > 0 && sub > 0) {
      var ship = node('div', 'ship');
      ship.appendChild(node('p', 'ship__msg', sub >= SITE.freeDeliveryOver
        ? 'You have free delivery.'
        : 'Add ' + money(SITE.freeDeliveryOver - sub) + ' more for free delivery.'));
      var bar = node('div', 'ship__bar'), fill = node('span');
      bar.appendChild(fill); ship.appendChild(bar); dBody.appendChild(ship);
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        fill.style.width = Math.min(100, sub / SITE.freeDeliveryOver * 100) + '%';
      }); });
    }
    var ul = node('ul', 'cart');
    names.forEach(function (name, i) {
      var q = cart[name], li = node('li', 'cart__row');
      var left = node('div');
      var sz = sizeById(splitKey(name).size), bits = [];
      left.appendChild(node('span', 'cart__name', splitKey(name).name));
      if (sz.label) bits.push(sz.label);
      if (priceOf(name) > 0) bits.push(money(priceOf(name)) + ' each');
      if (stOf(name)) bits.push(statusLabel(stOf(name)));
      if (bits.length) left.appendChild(node('span', 'cart__each', bits.join(' · ')));
      li.appendChild(left);
      li.appendChild(node('span', 'cart__line', priceOf(name) > 0 ? money(priceOf(name) * q) : ''));

      var tools = node('div', 'cart__tools');
      var qty = node('span', 'qty');
      var minus = node('button', null, '−'); minus.type = 'button'; minus.dataset.fkey = 'minus-' + i;
      minus.setAttribute('aria-label', 'Remove one ' + labelOf(name));
      var out = node('output', null, String(q));
      var plus = node('button', null, '+'); plus.type = 'button'; plus.dataset.fkey = 'plus-' + i;
      plus.setAttribute('aria-label', 'Add one ' + labelOf(name));
      qty.append(minus, out, plus);
      var rm = node('button', 'basket__remove', 'Remove'); rm.type = 'button';
      rm.setAttribute('aria-label', 'Remove ' + labelOf(name) + ' from your basket');
      minus.addEventListener('click', function () { setQty(name, cart[name] - 1); });
      plus.addEventListener('click', function () { setQty(name, cart[name] + 1); });
      rm.addEventListener('click', function () { setQty(name, 0); });
      tools.append(qty, rm); li.appendChild(tools);
      ul.appendChild(li);
    });
    dBody.appendChild(ul);

    if (sub > 0) dFoot.appendChild(sumRow('Subtotal', money(sub), 'sum--total'));
    dFoot.appendChild(node('p', 'ship__msg', sub > 0 ? 'Delivery is worked out at checkout.' : 'Prices are confirmed on WhatsApp.'));
    dFoot.appendChild(btn('Checkout', 'btn--solid-dark', function () { step = 'checkout'; renderDrawer(); dBody.scrollTop = 0; }, { autofocus: '1' }));
  }

  // step 2: checkout
  function inputField(id, label, type, auto, key, multiline) {
    var f = node('div', 'field');
    var l = node('label', null, label); l.htmlFor = id;
    var i = multiline ? node('textarea') : node('input');
    i.id = id; i.name = key;
    if (!multiline) { i.type = type; i.autocomplete = auto; }
    else { i.rows = 3; }
    i.value = info[key];
    i.addEventListener('input', function () { info[key] = i.value; i.removeAttribute('aria-invalid'); });
    f.append(l, i);
    return f;
  }
  function choice(group, value, title, note, checked, onChange) {
    var l = node('label', 'choice' + (checked ? ' on' : ''));
    var i = node('input'); i.type = 'radio'; i.name = group; i.value = value; i.checked = checked;
    i.dataset.fkey = group + '-' + value;
    i.addEventListener('change', onChange);
    l.appendChild(i);
    l.appendChild(node('span', null, title));
    if (note) l.appendChild(node('span', 'choice__note', note));
    return l;
  }
  function renderCheckoutStep() {
    dTitle.textContent = 'Checkout';
    var form = node('form', 'checkout'); form.id = 'checkout-form'; form.noValidate = true;

    var name = inputField('c-name', 'Your name', 'text', 'name', 'name');
    name.querySelector('input').dataset.autofocus = '1';
    form.append(name, inputField('c-phone', 'Phone number (WhatsApp)', 'tel', 'tel', 'phone'));

    var fs = node('fieldset', 'choices'); fs.appendChild(node('legend', null, 'How would you like it?'));
    fs.appendChild(choice('method', 'delivery', 'Delivery', feeNote(), info.method === 'delivery', function () { info.method = 'delivery'; renderDrawer(); }));
    if (SITE.pickupAvailable) fs.appendChild(choice('method', 'pickup', 'Self pickup', SITE.pickupNote, info.method === 'pickup', function () { info.method = 'pickup'; renderDrawer(); }));
    form.appendChild(fs);

    if (info.method === 'delivery') form.appendChild(inputField('c-address', 'Delivery address', 'text', 'street-address', 'address', true));

    if ((SITE.payments || []).length) {
      var pf = node('fieldset', 'choices'); pf.appendChild(node('legend', null, 'Payment'));
      SITE.payments.forEach(function (p) {
        pf.appendChild(choice('pay', p.name, p.name, p.note, info.pay === p.name, function () { info.pay = p.name; renderDrawer(); }));
      });
      form.appendChild(pf);
    }
    var nf = inputField('c-note', 'Note (optional)', 'text', 'off', 'note', true);
    nf.querySelector('textarea').placeholder = 'Gift message, delivery date, anything we should know';
    form.appendChild(nf);

    var sub = subtotal(), fee = deliveryFee(info.method, sub);
    var sm = node('div', 'checkout-summary');
    cartNames().forEach(function (n) {
      var it = node('div', 'item');
      it.appendChild(node('span', null, labelOf(n) + ' × ' + cart[n]));
      it.appendChild(node('span', null, priceOf(n) > 0 ? money(priceOf(n) * cart[n]) : ''));
      sm.appendChild(it);
    });
    if (sub > 0) {
      sm.appendChild(sumRow('Subtotal', money(sub)));
      sm.appendChild(sumRow('Delivery', info.method === 'pickup' ? 'Pickup' : (fee ? money(fee) : 'Free')));
    }
    form.appendChild(sm);
    form.addEventListener('submit', function (e) { e.preventDefault(); placeOrder(); });
    dBody.appendChild(form);

    if (sub > 0) dFoot.appendChild(sumRow('Total', money(sub + fee), 'sum--total'));
    var err = node('p', 'drawer__error'); err.id = 'checkout-error'; err.setAttribute('role', 'alert');
    dFoot.appendChild(err);
    var row = node('div', 'drawer__buttons');
    row.appendChild(btn('Back', 'btn--ghost', function () { step = 'basket'; renderDrawer(); }));
    var go = node('button', 'btn btn--solid-dark', SITE.orderVia === 'email' ? 'Send order by email' : 'Send order on WhatsApp');
    go.type = 'submit'; go.setAttribute('form', 'checkout-form');
    row.appendChild(go);
    dFoot.appendChild(row);
  }

  function fail(inputId, msg) {
    var i = document.getElementById(inputId);
    if (i) { i.setAttribute('aria-invalid', 'true'); i.focus(); }
    document.getElementById('checkout-error').textContent = msg;
  }
  function placeOrder() {
    var name = info.name.trim(), phone = info.phone.replace(/[^0-9]/g, '');
    if (!name) return fail('c-name', 'Add your name so we know who the order is for.');
    if (phone.length < 8) return fail('c-phone', 'Add a phone number we can reach you on, for example 0123456789.');
    if (info.method === 'delivery' && !info.address.trim()) return fail('c-address', 'Add your delivery address, or choose self pickup.');

    var names = cartNames(), sub = subtotal(), fee = deliveryFee(info.method, sub), total = sub + fee;
    var id = 'CAE-' + Math.random().toString(36).slice(2, 6).toUpperCase() + String(Date.now()).slice(-3);
    var lines = [SITE.brand + ' ' + SITE.product + ' order ' + id, '',
      'Name: ' + name, 'Phone: ' + info.phone.trim(),
      info.method === 'pickup' ? 'Self pickup' : 'Delivery to: ' + info.address.trim().replace(/\s*\n\s*/g, ', ')];
    if (info.pay) lines.push('Payment: ' + info.pay);
    if (anyPre()) lines.push('Type: ' + (allPre() ? statusLabel('preorder') : 'Includes ' + statusLabel('preorder').toLowerCase() + ' items'));
    lines.push('', 'Jars:');
    names.forEach(function (n) {
      var lp = priceOf(n) * cart[n];
      lines.push('- ' + labelOf(n) + ' x ' + cart[n] + (lp > 0 ? ' (' + money(lp) + ')' : '') + (stOf(n) ? ' [' + statusLabel(stOf(n)) + ']' : ''));
    });
    if (sub > 0) {
      lines.push('', 'Subtotal: ' + money(sub));
      lines.push('Delivery: ' + (info.method === 'pickup' ? 'Pickup' : (fee ? money(fee) : 'Free')));
      lines.push('Total: ' + money(total));
    }
    if (info.note.trim()) lines.push('', 'Note: ' + info.note.trim());
    var text = lines.join('\n');

    var via = SITE.orderVia === 'email' ? 'email' : 'whatsapp';
    var url = via === 'email'
      ? 'mailto:' + SITE.email + '?subject=' + encodeURIComponent(SITE.product + ' order ' + id) + '&body=' + encodeURIComponent(text)
      : 'https://wa.me/' + String(SITE.whatsapp).replace(/[^0-9]/g, '') + '?text=' + encodeURIComponent(text);
    lastOrder = { id: id, text: text, url: url, via: via, pay: info.pay, name: name, pre: anyPre() };

    // open the message app first, while the tap is still fresh (browsers block it otherwise)
    if (via === 'email') window.location.href = url; else window.open(url, '_blank', 'noopener');

    cart = {}; saveCart(); info.note = '';
    step = 'done';
    renderCartUI();
    dBody.scrollTop = 0;
  }

  // order confirmed: helpers
  function whenVisible(fn) {
    if (!document.hidden) { fn(); return; }
    function on() { if (!document.hidden) { document.removeEventListener('visibilitychange', on); fn(); } }
    document.addEventListener('visibilitychange', on);
  }
  function confetti() {
    if (reduce) return;
    var c = document.createElement('canvas'); c.className = 'confetti'; c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    var ctx = c.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    var W = window.innerWidth, H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.scale(dpr, dpr);
    var parts = [], i;
    for (i = 0; i < 120; i++) {
      var size = 9 + Math.random() * 11;
      parts.push({
        kind: i % 4, x: Math.random() * W, y: -30 - Math.random() * H * 0.7,
        vx: (Math.random() - 0.5) * 1.6, vy: 2.2 + Math.random() * 3.2,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.14,
        sway: Math.random() * 6.28, size: size, dark: Math.random() > 0.45
      });
    }
    function draw(p) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      var s = p.size;
      ctx.fillStyle = p.dark ? '#111' : '#fff'; ctx.strokeStyle = p.dark ? '#fff' : '#000'; ctx.lineWidth = 1.4;
      if (p.kind === 0) {                                  // chocolate square
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-s / 2, -s / 2, s, s, 2) : ctx.rect(-s / 2, -s / 2, s, s);
        ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -s / 2); ctx.lineTo(0, s / 2); ctx.moveTo(-s / 2, 0); ctx.lineTo(s / 2, 0); ctx.globalAlpha *= 0.5; ctx.stroke();
      } else if (p.kind === 1) {                           // wafer
        ctx.beginPath(); ctx.rect(-s, -s / 3, s * 2, s * 2 / 3); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-s / 3, -s / 3); ctx.lineTo(-s / 3, s / 3); ctx.moveTo(s / 3, -s / 3); ctx.lineTo(s / 3, s / 3); ctx.globalAlpha *= 0.5; ctx.stroke();
      } else if (p.kind === 2) {                           // drop
        ctx.beginPath(); ctx.moveTo(0, -s * 0.9);
        ctx.bezierCurveTo(s * 0.1, -s * 0.5, s * 0.5, -s * 0.2, s * 0.5, s * 0.15);
        ctx.arc(0, s * 0.15, s * 0.5, 0, Math.PI, false);
        ctx.bezierCurveTo(-s * 0.5, -s * 0.2, -s * 0.1, -s * 0.5, 0, -s * 0.9);
        ctx.fill(); ctx.stroke();
      } else {                                             // kiss
        ctx.beginPath(); ctx.moveTo(0, -s * 0.8);
        ctx.bezierCurveTo(s * 0.3, -s * 0.5, s * 0.55, -s * 0.1, s * 0.55, s * 0.3);
        ctx.quadraticCurveTo(s * 0.55, s * 0.6, 0, s * 0.6);
        ctx.quadraticCurveTo(-s * 0.55, s * 0.6, -s * 0.55, s * 0.3);
        ctx.bezierCurveTo(-s * 0.55, -s * 0.1, -s * 0.3, -s * 0.5, 0, -s * 0.8);
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
    var t0 = null;
    (function frame(ts) {
      if (t0 === null) t0 = ts;
      var el = (ts - t0) / 1000, alive = false;
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function (p) {
        p.sway += 0.04; p.x += p.vx + Math.sin(p.sway) * 0.7; p.y += p.vy; p.rot += p.vr;
        if (p.y < H + 40) alive = true;
        ctx.globalAlpha = Math.max(0, Math.min(1, (5 - el) / 1.2));
        draw(p);
      });
      ctx.globalAlpha = 1;
      if (alive && el < 5) requestAnimationFrame(frame); else c.remove();
    })(performance.now());
  }

  // step 3: done
  function renderDoneStep() {
    dTitle.textContent = 'Thank you';
    var o = lastOrder;
    if (!o) { step = 'basket'; renderBasketStep(); return; }
    var firstTime = !o.shown && !reduce;
    o.shown = true;
    dBody.classList.add('done');
    var gfx = node('div');
    gfx.innerHTML =
      '<svg class="ok" viewBox="0 0 240 240" role="img" aria-label="Order ready">' +
      '<defs><clipPath id="ok-clip"><path d="M92 76 h176 v26 c0 10 10 18 22 26 c14 10 24 26 24 52 v270 c0 30 -22 50 -52 50 h-164 c-30 0 -52 -20 -52 -50 v-270 c0 -26 10 -42 24 -52 c12 -8 22 -16 22 -26 z"/></clipPath>' +
      '<linearGradient id="ok-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a6a6a"/><stop offset="1" stop-color="#050505"/></linearGradient></defs>' +
      '<circle class="ok__ring" cx="120" cy="120" r="112" pathLength="1"/>' +
      '<g transform="translate(70 50) scale(.28)"><g class="ok__jar">' +
        '<path class="ok__jar-body" d="M92 76 h176 v26 c0 10 10 18 22 26 c14 10 24 26 24 52 v270 c0 30 -22 50 -52 50 h-164 c-30 0 -52 -20 -52 -50 v-270 c0 -26 10 -42 24 -52 c12 -8 22 -16 22 -26 z"/>' +
        '<g clip-path="url(#ok-clip)"><rect class="ok__choc" x="40" y="230" width="280" height="300" fill="url(#ok-fill)"/></g>' +
        '<rect x="96" y="196" width="168" height="204" fill="#000" stroke="#fff" stroke-width="5"/>' +
        '<line x1="120" y1="262" x2="240" y2="262" stroke="#fff" stroke-width="4"/><line x1="120" y1="318" x2="240" y2="318" stroke="#fff" stroke-width="4"/>' +
        '<path d="M180 280 l10 10 l-10 10 l-10 -10 z" fill="#fff"/>' +
        '<rect x="116" y="342" width="128" height="34" fill="#fff"/>' +
        '<g class="ok__lid"><rect x="78" y="14" width="204" height="62" rx="6" fill="#000"/>' +
          '<g stroke="#fff" stroke-opacity=".45" stroke-width="3"><line x1="104" y1="24" x2="104" y2="66"/><line x1="134" y1="24" x2="134" y2="66"/><line x1="164" y1="24" x2="164" y2="66"/><line x1="194" y1="24" x2="194" y2="66"/><line x1="224" y1="24" x2="224" y2="66"/><line x1="254" y1="24" x2="254" y2="66"/></g></g>' +
      '</g></g>' +
      '<rect class="ok__p" style="--pd:1.1s" x="112" y="40" width="9" height="9" rx="1.5"/>' +
      '<rect class="ok__p" style="--pd:1.3s" x="124" y="36" width="9" height="9" rx="1.5"/>' +
      '<rect class="ok__p" style="--pd:1.5s" x="117" y="42" width="9" height="9" rx="1.5"/>' +
      '<g transform="translate(188 188)"><g class="ok__badge"><circle r="27" fill="#000"/>' +
        '<path class="ok__check" pathLength="1" d="M-12 1 L-4 10 L13 -9"/></g></g>' +
      '</svg>';
    dBody.appendChild(gfx.firstChild);
    var idEl = node('p', 'done__id');
    idEl.setAttribute('aria-label', 'Order ' + o.id);
    ('Order ' + o.id).split('').forEach(function (ch, i) {
      var s = node('span', 'ch', ch === ' ' ? '\u00A0' : ch); s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true'); idEl.appendChild(s);
    });
    dBody.appendChild(idEl);
    var first = (o.name || '').split(/\s+/)[0];
    if (first) dBody.appendChild(node('p', 'done__thanks', 'Thank you, ' + first + '.'));
    if (firstTime) {
      dBody.classList.add('anim');
      // play when the customer is looking (WhatsApp may have taken them to another tab)
      whenVisible(function () {
        requestAnimationFrame(function () { dBody.classList.add('play'); });
        setTimeout(confetti, 2600);
      });
    }
    dBody.appendChild(node('p', 'done__lead', o.via === 'email'
      ? 'Your email app should have opened with the order. Press send there to confirm.'
      : 'WhatsApp should have opened with your order. Press send there to confirm.'));
    var pay = (SITE.payments || []).filter(function (p) { return p.name === o.pay; })[0];
    if (pay) dBody.appendChild(node('p', 'done__lead', 'Payment: ' + pay.name + '. ' + (pay.note || '')));
    if (o.pre && statusNote('preorder')) dBody.appendChild(node('p', 'done__lead', statusLabel('preorder') + ': ' + statusNote('preorder')));
    if (SITE.afterOrderNote) dBody.appendChild(node('p', 'done__lead', SITE.afterOrderNote));
    dBody.appendChild(node('pre', 'done__text', o.text));

    var again = node('a', 'btn btn--solid-dark', o.via === 'email' ? 'Open email again' : 'Open WhatsApp again');
    again.href = o.url; again.target = '_blank'; again.rel = 'noopener'; again.dataset.autofocus = '1';
    var copy = btn('Copy order details', 'btn--ghost', function () {
      var done = function () { copy.textContent = 'Copied'; setTimeout(function () { copy.textContent = 'Copy order details'; }, 1500); };
      try { navigator.clipboard.writeText(o.text).then(done, function () { copy.textContent = 'Select the text above and copy it'; }); }
      catch (err) { copy.textContent = 'Select the text above and copy it'; }
    });
    var cont = btn('Continue shopping', 'btn--ghost', function () { closeDrawer(); });
    dFoot.append(again, copy, cont);
  }

  // add to basket from the flavour list
  var toast = document.getElementById('toast'), toastTimer;
  function showToast(msg) {
    toast.textContent = '';
    toast.appendChild(node('span', null, msg));
    var v = node('button', 'link', 'View basket'); v.type = 'button';
    v.addEventListener('click', function () { toast.classList.remove('show'); openDrawer('basket'); });
    toast.appendChild(v);
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 3400);
  }
  function fly(src) {
    var a = src.getBoundingClientRect(), b = navCart.getBoundingClientRect();
    var dot = node('span', 'fly'); document.body.appendChild(dot);
    var x0 = a.left + a.width / 2 - 9, y0 = a.top + a.height / 2 - 9;
    var x1 = b.left + b.width / 2 - 9, y1 = b.top + b.height / 2 - 9;
    var an = dot.animate([
      { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(1)' },
      { transform: 'translate(' + ((x0 + x1) / 2) + 'px,' + (Math.min(y0, y1) - 70) + 'px) scale(1.5)', offset: 0.45 },
      { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.3)' }
    ], { duration: 780, easing: 'cubic-bezier(.5,0,.3,1)' });
    an.onfinish = function () {
      dot.remove();
      navCart.classList.remove('bump'); void navCart.offsetWidth; navCart.classList.add('bump');
    };
  }
  document.querySelectorAll('[data-flavour]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var key = keyOf(b.dataset.flavour, curSize);
      cart[key] = Math.min(99, (cart[key] || 0) + 1);
      saveCart(); renderCartUI();
      showToast('Added ' + labelOf(key) + ' (' + cart[key] + ' in your basket)');
      if (!reduce) fly(b);
      var old = b.textContent; b.textContent = 'Added';
      setTimeout(function () { b.textContent = old; }, 1100);
    });
  });

  // videos
  function makeVideo(cfg, cls) {
    var v = document.createElement('video');
    v.className = cls;
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.preload = 'metadata';
    if (cfg.poster) v.poster = cfg.poster;
    v.src = cfg.file;
    return v;
  }
  // videos play only while they are on screen (saves battery and data)
  var videoObserver = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var v = en.target;
      if (en.isIntersecting && !reduce && v.dataset.user !== 'paused') {
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else { v.pause(); }
    });
  }, { threshold: 0.25 }) : null;
  function autoplay(v) {
    if (videoObserver) videoObserver.observe(v);
    else if (!reduce) v.autoplay = true;
  }
  function togglePlay(v) {
    if (v.paused) { v.dataset.user = ''; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    else { v.dataset.user = 'paused'; v.pause(); }
  }

  (function heroVideo() {
    var c = (SITE.videos || {}).hero;
    if (!c || !c.file) return;
    var v = makeVideo(c, 'hero__bg');
    v.preload = 'auto'; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    hero.insertBefore(v, hero.firstChild);
    v.addEventListener('error', function () { v.remove(); });
    v.addEventListener('loadeddata', function () { v.classList.add('on'); });
    autoplay(v);
  })();

  (function watchSection() {
    var c = (SITE.videos || {}).watch, sec = document.getElementById('watch');
    if (!c || !c.file) { sec.remove(); return; }
    var frame = document.getElementById('watch-frame'), stage = document.getElementById('watch-stage');
    var play = document.getElementById('watch-play'), range = document.getElementById('watch-range'), full = document.getElementById('watch-full');
    var v = makeVideo(c, 'watch__video');
    v.setAttribute('aria-label', SITE.watchTitle || 'Video');
    stage.appendChild(v);
    v.addEventListener('error', function () { sec.remove(); });

    function label() {
      play.textContent = v.paused ? 'Play' : 'Pause';
      play.setAttribute('aria-label', v.paused ? 'Play video' : 'Pause video');
    }
    v.addEventListener('play', label); v.addEventListener('pause', label);
    play.addEventListener('click', function () { togglePlay(v); });
    v.addEventListener('click', function () { togglePlay(v); });
    v.addEventListener('timeupdate', function () { if (v.duration) range.value = Math.round(v.currentTime / v.duration * 1000); });
    range.addEventListener('input', function () { if (v.duration) v.currentTime = range.value / 1000 * v.duration; });
    if (!document.fullscreenEnabled && !v.webkitEnterFullscreen) full.hidden = true;
    full.addEventListener('click', function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (frame.requestFullscreen) frame.requestFullscreen();
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    });
    autoplay(v); label();

    // the film grows from a card to full width as it scrolls into view
    var tick = false;
    function grow() {
      tick = false;
      if (reduce) { frame.style.setProperty('--grow', 1); return; }
      var r = frame.getBoundingClientRect(), vh = window.innerHeight;
      frame.style.setProperty('--grow', clamp((vh - r.top) / (vh * 0.8), 0, 1).toFixed(3));
    }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(grow); } }, { passive: true });
    window.addEventListener('resize', grow);
    grow();
  })();

  (function reelsSection() {
    var sec = document.getElementById('reels'), track = document.getElementById('reels-track');
    var prev = document.getElementById('reels-prev'), next = document.getElementById('reels-next');
    var list = (SITE.reels || []).filter(function (r) { return r && r.file; });
    if (!list.length) { sec.remove(); return; }
    list.forEach(function (r) {
      var card = node('article', 'reel');
      var media = node('div', 'reel__media');
      media.tabIndex = 0; media.setAttribute('role', 'button');
      var v = makeVideo(r, 'reel__video');
      v.setAttribute('aria-hidden', 'true');
      var hint = node('span', 'reel__hint', 'Play');
      media.append(v, hint);
      function sync() {
        var p = v.dataset.user === 'paused';
        card.classList.toggle('is-paused', p);
        media.setAttribute('aria-label', (p ? 'Play ' : 'Pause ') + (r.title || 'video'));
      }
      media.addEventListener('click', function () { togglePlay(v); sync(); });
      media.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); togglePlay(v); sync(); } });
      v.addEventListener('error', function () { card.remove(); if (!track.children.length) sec.remove(); });
      sync();
      card.appendChild(media);
      if (r.title) card.appendChild(node('h3', 'reel__title', r.title));
      if (r.note) card.appendChild(node('p', 'reel__note', r.note));
      if (r.url) {
        var a = node('a', 'link reel__link', r.linkLabel || 'Watch the full video');
        a.href = r.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        card.appendChild(a);
      }
      track.appendChild(card);
      autoplay(v);
    });
    function by(dir) {
      var w = (track.firstElementChild ? track.firstElementChild.offsetWidth : 260) + 20;
      track.scrollBy({ left: dir * w * 1.5, behavior: reduce ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', function () { by(-1); });
    next.addEventListener('click', function () { by(1); });
    function fit() { var more = track.scrollWidth > track.clientWidth + 4; prev.hidden = next.hidden = !more; }
    window.addEventListener('resize', fit); fit();
  })();

  // made in Malaysia map
  (function madeInMalaysia() {
    var sec = document.getElementById('mym'), svg = document.getElementById('mym-map');
    var gLinks = document.getElementById('mym-links'), gPins = document.getElementById('mym-pins');
    var NS = 'http://www.w3.org/2000/svg';
    var LON0 = 99.45, LAT1 = 7.5, K = 2857.644863495378;
    function rad(d) { return d * Math.PI / 180; }
    function merc(la) { return Math.log(Math.tan(Math.PI / 4 + rad(la) / 2)); }
    function X(lon) { return rad(lon - LON0) * K; }
    function Y(lat) { return (merc(LAT1) - merc(lat)) * K; }
    function el(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }

    var pins = (SITE.mapPins || []).filter(function (p) { return p && typeof p.lat === 'number' && typeof p.lon === 'number'; });
    var pts = pins.map(function (p) { return { p: p, x: X(p.lon), y: Y(p.lat) }; });

    if (SITE.mapLinks && pts.length > 1) {
      pts.slice(1).forEach(function (t, i) {
        var a = pts[0], mx = (a.x + t.x) / 2, my = (a.y + t.y) / 2, dist = Math.hypot(t.x - a.x, t.y - a.y);
        var path = el('path', { 'class': 'mym__link', d: 'M' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + (my - dist * 0.28).toFixed(1) + ' ' + t.x.toFixed(1) + ' ' + t.y.toFixed(1) });
        path.style.setProperty('--d', (2.4 + i * 0.25) + 's');
        gLinks.appendChild(path);
      });
    }
    var side = { r: [10, 4.5, 'start'], l: [-10, 4.5, 'end'], t: [0, -12, 'middle'], b: [0, 22, 'middle'] };
    pts.forEach(function (t, i) {
      var g = el('g', { 'class': 'pin', transform: 'translate(' + t.x.toFixed(1) + ' ' + t.y.toFixed(1) + ')' });
      g.style.setProperty('--d', (1.9 + i * 0.25) + 's');
      g.appendChild(el('circle', { 'class': 'pin__ring', r: 5 }));
      g.appendChild(el('circle', { 'class': 'pin__dot', r: 3.4 }));
      var s = side[t.p.side] || side.r;
      var text = el('text', { 'class': 'pin__label', x: s[0], y: s[1], 'text-anchor': s[2] });
      text.textContent = t.p.name;
      g.appendChild(text);
      gPins.appendChild(g);
    });

    if (reduce || !('IntersectionObserver' in window)) { sec.classList.add('in'); return; }
    new IntersectionObserver(function (en, ob) {
      if (en[0].isIntersecting) { sec.classList.add('in'); ob.disconnect(); }
    }, { threshold: 0.3 }).observe(sec);
  })();

  // news banner
  (function newsBanner() {
    var sec = document.getElementById('news'), stage = document.getElementById('news-stage');
    var dots = document.getElementById('news-dots'), list = SITE.bulletins || [];
    var captionEl = document.getElementById('news-caption');
    if (!sec || !list.length) return;
    sec.hidden = false;
    var NS = 'http://www.w3.org/2000/svg';
    var BODY = 'M92 76 h176 v26 c0 10 10 18 22 26 c14 10 24 26 24 52 v270 c0 30 -22 50 -52 50 h-164 c-30 0 -52 -20 -52 -50 v-270 c0 -26 10 -42 24 -52 c12 -8 22 -16 22 -26 z';
    var slides = [], dotEls = [], cur = 0, timer = null, held = false, offscreen = false, uid = 0;
    var dur = Math.max(2, Number(SITE.bulletinSeconds) || 6.5) * 1000;
    sec.style.setProperty('--dur', dur + 'ms');

    function jarSVG(item, dark) {
      var id = 'nj' + (uid++), body = dark ? '#fff' : '#000', stroke = dark ? '#fff' : '#000';
      var fillA = dark ? '#7a7a7a' : '#5a5a5a', fillB = dark ? '#d8d8d8' : '#000';
      var lab = dark ? '#000' : '#fff', labT = dark ? '#fff' : '#000';
      var txt = String(item.jar || item.title || '').slice(0, 14);
      var fs = txt.length > 9 ? 30 : txt.length > 6 ? 38 : 46;
      return '<svg class="news__jar" viewBox="0 0 360 520" aria-hidden="true">' +
        '<defs><clipPath id="' + id + 'c"><path d="' + BODY + '"/></clipPath>' +
        '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + fillA + '"/><stop offset="1" stop-color="' + fillB + '"/></linearGradient></defs>' +
        '<g class="news__jar-in">' +
        '<path d="' + BODY + '" fill="none" stroke="' + stroke + '" stroke-width="7"/>' +
        '<g clip-path="url(#' + id + 'c)"><rect class="news__choc" x="40" y="190" width="280" height="340" fill="url(#' + id + 'g)"/></g>' +
        '<rect x="84" y="200" width="192" height="210" fill="' + lab + '" stroke="' + labT + '" stroke-width="3"/>' +
        '<line x1="104" y1="236" x2="256" y2="236" stroke="' + labT + '" stroke-width="2"/><line x1="104" y1="376" x2="256" y2="376" stroke="' + labT + '" stroke-width="2"/>' +
        '<text x="180" y="226" text-anchor="middle" font-family="Cardo, Georgia, serif" font-size="16" letter-spacing="5" fill="' + labT + '">CAETHRY</text>' +
        '<text x="180" y="322" text-anchor="middle" font-family="Cardo, Georgia, serif" font-size="' + fs + '" fill="' + labT + '">' + txt.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</text>' +
        '<text x="180" y="398" text-anchor="middle" font-family="Cardo, Georgia, serif" font-style="italic" font-size="14" fill="' + labT + '">Premium taste at ease</text>' +
        '<rect x="78" y="14" width="204" height="62" rx="6" fill="' + body + '"/>' +
        '<g stroke="' + (dark ? '#000' : '#fff') + '" stroke-opacity=".4" stroke-width="3"><line x1="104" y1="24" x2="104" y2="66"/><line x1="134" y1="24" x2="134" y2="66"/><line x1="164" y1="24" x2="164" y2="66"/><line x1="194" y1="24" x2="194" y2="66"/><line x1="224" y1="24" x2="224" y2="66"/><line x1="254" y1="24" x2="254" y2="66"/></g>' +
        '</g></svg>';
    }

    function act(item, ev) {
      if (item.basket) { ev.preventDefault(); var b = document.getElementById('nav-cart'); if (b) b.click(); return; }
      if (item.flavour) {
        ev.preventDefault();
        window.dispatchEvent(new CustomEvent('cae-choose', { detail: item.flavour }));
        var c = document.getElementById('collection');
        if (c) c.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
    }

    list.forEach(function (item, i) {
      var hasImg = !!item.image, full = hasImg && item.imageMode === 'full', poster = hasImg && item.imageMode === 'poster';
      var dark = item.tone !== 'light' || full || poster;
      var s = document.createElement('div');
      s.className = 'news__slide ' + (dark ? 'is-dark' : 'is-light') + (full ? ' is-full' : '') + (poster ? ' is-poster' : '') + (hasImg && !full && !poster ? ' has-side' : '');
      if (hasImg && !poster) sec.classList.add('has-img');
      if (poster) { sec.classList.add('has-poster'); s.style.setProperty('--focus', item.focus || '30% 50%'); }
      s.setAttribute('role', 'group'); s.setAttribute('aria-roledescription', 'slide');
      s.setAttribute('aria-label', (i + 1) + ' of ' + list.length);
      var copy = document.createElement('div'); copy.className = 'news__copy';
      var tag = document.createElement('p'); tag.className = 'news__tag'; tag.textContent = item.tag || '';
      var h2 = document.createElement('h2'); h2.className = 'news__title'; h2.textContent = item.title || '';
      var p = document.createElement('p'); p.className = 'news__text'; p.textContent = item.text || '';
      copy.appendChild(tag); copy.appendChild(h2); copy.appendChild(p);
      if (item.button) {
        var a = document.createElement('a'); a.className = 'news__cta'; a.textContent = item.button;
        a.href = item.href || '#collection';
        a.addEventListener('click', function (ev) { act(item, ev); });
        copy.appendChild(a);
      }
      var art = document.createElement('div'); art.className = 'news__art'; art.innerHTML = jarSVG(item, dark);
      if (hasImg) {
        var img = document.createElement('img');
        img.className = poster ? 'news__poster' : (full ? 'news__bg' : 'news__img');
        img.src = item.image; img.alt = full ? '' : (item.imageAlt || (poster ? item.title || '' : '')); img.decoding = 'async';
        if (full) img.setAttribute('aria-hidden', 'true');
        // if the file is missing, quietly go back to the animated jar
        img.addEventListener('error', function () {
          img.remove(); s.classList.remove('is-full', 'is-poster', 'has-side');
          if (!full) art.innerHTML = jarSVG(item, dark);
          if ((full || poster) && item.tone === 'light') { s.classList.remove('is-dark'); s.classList.add('is-light'); }
        });
        if (full || poster) { s.appendChild(img); } else { art.innerHTML = ''; art.appendChild(img); }
      }
      s.appendChild(copy); s.appendChild(art); stage.appendChild(s); slides.push(s);
      // a poster is one big button: clicking the picture does what the button does
      if (poster && (item.basket || item.flavour || item.href)) {
        s.classList.add('is-link');
        s.addEventListener('click', function (ev) {
          if (ev.target.closest('a')) return;
          if (item.basket || item.flavour) act(item, ev); else window.location.href = item.href;
        });
      }

      var d = document.createElement('button'); d.type = 'button'; d.className = 'news__dot';
      d.setAttribute('aria-label', 'Show slide ' + (i + 1) + ': ' + (item.title || ''));
      d.innerHTML = '<i></i>';
      d.addEventListener('click', function () { show(i, true); });
      dots.appendChild(d); dotEls.push(d);
    });

    function setTabbable() {
      slides.forEach(function (s, i) {
        var on = i === cur;
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
        s.querySelectorAll('a').forEach(function (a) { a.tabIndex = on ? 0 : -1; });
      });
    }
    function schedule() {
      clearTimeout(timer);
      if (reduce || list.length < 2 || held || offscreen || document.hidden) { sec.classList.remove('is-playing'); return; }
      // restart the progress line for the current slide
      sec.classList.remove('is-playing'); void sec.offsetWidth; sec.classList.add('is-playing');
      timer = setTimeout(function () { show((cur + 1) % list.length); }, dur);
    }
    function show(i, user) {
      cur = (i + list.length) % list.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === cur); });
      dotEls.forEach(function (d, k) { d.classList.toggle('is-on', k === cur); if (k === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      sec.dataset.tone = slides[cur].classList.contains('is-light') ? 'light' : 'dark';
      captionEl.textContent = slides[cur].classList.contains('is-poster') ? (list[cur].caption || list[cur].title || '') : '';
      sec.setAttribute('aria-live', user || reduce ? 'polite' : 'off');
      setTabbable(); schedule();
    }
    function hold(v) {
      held = v; sec.classList.toggle('is-paused', v);
      if (v) { clearTimeout(timer); } else { schedule(); }
    }

    document.getElementById('news-prev').addEventListener('click', function () { show(cur - 1, true); });
    document.getElementById('news-next').addEventListener('click', function () { show(cur + 1, true); });
    sec.addEventListener('mouseenter', function () { hold(true); });
    sec.addEventListener('mouseleave', function () { hold(false); });
    sec.addEventListener('focusin', function () { hold(true); });
    sec.addEventListener('focusout', function () { hold(false); });
    sec.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { show(cur + 1, true); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { show(cur - 1, true); e.preventDefault(); }
    });
    // swipe on touch screens
    var sx = null, sy = 0;
    stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; hold(true); }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1), true);
      sx = null; hold(false);
    }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else if (!held) schedule(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        offscreen = !en[0].isIntersecting;
        if (offscreen) { clearTimeout(timer); sec.classList.remove('is-playing'); } else if (!held) schedule();
      }, { threshold: 0.25 }).observe(sec);
    }
    show(0);
  })();

  renderCartUI();
})();
