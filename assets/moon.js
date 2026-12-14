/* Animações do site. Sem este arquivo, todo o conteúdo continua visível. */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function all(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function splitWords(element, className) {
    var words = element.textContent.trim().split(/\s+/);
    element.textContent = '';
    words.forEach(function (word, index) {
      var outer = document.createElement('span');
      outer.className = className;
      outer.style.setProperty('--i', index);
      var inner = document.createElement('span');
      inner.textContent = word;
      outer.appendChild(inner);
      element.appendChild(outer);
      element.appendChild(document.createTextNode(' '));
    });
  }

  function reveal() {
    var targets = all('[data-reveal], [data-split]');
    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { observer.observe(el); });
  }

  /* barra de progresso, palco com paralaxe e manifesto que acende */
  function scrolling() {
    var statement = document.querySelector('.statement p');
    var layers = all('[data-depth]');
    var queued = false;
    function update() {
      queued = false;
      var max = root.scrollHeight - innerHeight;
      root.style.setProperty('--scroll', max > 0 ? Math.min(1, scrollY / max) : 0);
      if (!still) {
        layers.forEach(function (el) {
          el.style.marginTop = Math.min(scrollY, 1200) * Number(el.getAttribute('data-depth')) + 'px';
        });
      }
      if (!statement) return;
      var box = statement.getBoundingClientRect();
      var done = (innerHeight * 0.88 - box.top) / (box.height + innerHeight * 0.33);
      if (max - scrollY < 4) done = 1;
      all('[lang-only]', statement).forEach(function (version) {
        var words = version.children;
        for (var i = 0; i < words.length; i++) {
          words[i].classList.toggle('lit', i < done * words.length);
        }
      });
    }
    function queue() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    }
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    update();
  }

  function pointer() {
    if (!fine) return;
    all('.glow').forEach(function (card) {
      card.addEventListener('pointermove', function (event) {
        var box = card.getBoundingClientRect();
        card.style.setProperty('--mx', event.clientX - box.left + 'px');
        card.style.setProperty('--my', event.clientY - box.top + 'px');
      });
    });
    if (still) return;
    all('[data-tilt]').forEach(function (card) {
      card.addEventListener('pointermove', function (event) {
        var box = card.getBoundingClientRect();
        var x = (event.clientX - box.left) / box.width - 0.5;
        var y = (event.clientY - box.top) / box.height - 0.5;
        card.style.setProperty('--ry', x * 10 + 'deg');
        card.style.setProperty('--rx', y * -10 + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  }

  function stars() {
    var canvas = document.querySelector('.sky canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var points = [];
    var width = 0;
    var height = 0;
    function size() {
      var ratio = Math.min(devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      points = [];
      var count = Math.min(170, Math.round(width * height / 9000));
      for (var i = 0; i < count; i++) {
        points.push({ x: Math.random() * width, y: Math.random() * height, r: Math.random() * 1.3 + 0.3, p: Math.random() * 6.28, v: Math.random() * 0.12 + 0.02 });
      }
    }
    function draw(time) {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = root.getAttribute('data-theme') === 'light' ? '#4456d6' : '#dfe6ff';
      points.forEach(function (s) {
        var y = (s.y - time * s.v * 0.05 - scrollY * s.v) % height;
        if (y < 0) y += height;
        ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(time * 0.0007 + s.p));
        ctx.beginPath();
        ctx.arc(s.x, y, s.r, 0, 6.29);
        ctx.fill();
      });
      if (!still) requestAnimationFrame(draw);
    }
    size();
    addEventListener('resize', function () {
      size();
      if (still) draw(0);
    });
    addEventListener('themechange', function () { if (still) draw(0); });
    if (still) draw(0); else requestAnimationFrame(draw);
  }

  /* a pedra da lua: o brilho segue o ponteiro, ou passeia sozinho */
  function stone() {
    var gem = document.querySelector('.stone');
    if (!gem || still) return;
    var until = 0;
    function light(x, y) {
      gem.style.setProperty('--lx', x + '%');
      gem.style.setProperty('--ly', y + '%');
    }
    addEventListener('pointermove', function (event) {
      var box = gem.getBoundingClientRect();
      var clamp = function (v) { return Math.max(18, Math.min(82, v)); };
      light(clamp(50 + (event.clientX - box.left - box.width / 2) / innerWidth * 90),
        clamp(50 + (event.clientY - box.top - box.height / 2) / innerHeight * 90));
      until = performance.now() + 2500;
    }, { passive: true });
    (function drift(time) {
      if (!(time < until)) light(50 + Math.cos(time / 2600 || 0) * 20, 42 + Math.sin(time / 3400 || 0) * 18);
      requestAnimationFrame(drift);
    })(0);
  }

  function timer() {
    var box = document.querySelector('[data-timer]');
    if (!box) return;
    var total = 25 * 60;
    var left = 24 * 60 + 2;
    var running = !still;
    var button = box.querySelector('button');
    var outputs = all('[data-time]');
    var arc = box.querySelector('.fg');
    function paint() {
      var text = String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
      outputs.forEach(function (el) { el.textContent = text; });
      arc.style.strokeDashoffset = 100 - (left / total) * 100;
      button.classList.toggle('playing', running);
      button.setAttribute('aria-pressed', String(running));
    }
    button.addEventListener('click', function () { running = !running; paint(); });
    setInterval(function () {
      if (!running || document.hidden) return;
      left = left > 0 ? left - 1 : total;
      paint();
    }, 1000);
    paint();
  }

  function goals() {
    var list = document.querySelector('[data-goals]');
    if (!list) return;
    var buttons = all('button', list);
    function paint() {
      var done = buttons.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; }).length;
      var tile = list.parentNode;
      tile.querySelector('.meter').style.setProperty('--p', (done / buttons.length) * 100 + '%');
      all('[data-done]').forEach(function (el) { el.textContent = done; });
    }
    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
        paint();
      });
    });
    paint();
  }

  function heat() {
    var grid = document.querySelector('.heat');
    if (!grid) return;
    var columns = 18;
    for (var i = 0; i < columns * 7; i++) {
      var column = Math.floor(i / 7);
      var cell = document.createElement('i');
      var value = (i * 7 + column * 3 + (i % 5) * 2) % 5;
      if (column > 14) value = Math.max(value, 2 + (i % 3));
      cell.setAttribute('data-v', value);
      cell.style.setProperty('--c', column);
      grid.appendChild(cell);
    }
  }

  function clock() {
    var out = document.querySelector('[data-clock]');
    if (!out) return;
    function tick() {
      out.textContent = new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Fortaleza', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    tick();
    setInterval(tick, 1000);
  }

  function typing() {
    var code = document.querySelector('.code');
    if (!code) return;
    var tokens = [
      ['k', 'class'], ['', ' '], ['t', 'Moonstone'], ['', ' {\n  '],
      ['k', 'final'], ['', ' city = '], ['q', "'Fortaleza'"], ['', ';\n  '],
      ['k', 'final'], ['', ' stack = ['], ['q', "'Flutter'"], ['', ', '], ['q', "'Supabase'"], ['', '];\n\n  '],
      ['t', 'App'], ['', ' build() {\n    '],
      ['k', 'return'], ['', ' '], ['t', 'Timing'], ['', '(\n      care: '], ['k', 'true'], ['', ',\n    );\n  }\n}']
    ];
    var caret = document.createElement('span');
    caret.className = 'caret';
    function write(animate) {
      code.textContent = '';
      code.appendChild(caret);
      var t = 0;
      var c = 0;
      var span = null;
      (function next() {
        if (t >= tokens.length) return;
        if (!span) {
          span = document.createElement('span');
          span.className = tokens[t][0];
          code.insertBefore(span, caret);
        }
        span.textContent += tokens[t][1][c++];
        if (c >= tokens[t][1].length) { t++; c = 0; span = null; }
        if (animate) setTimeout(next, 34); else next();
      })();
    }
    if (still || !('IntersectionObserver' in window)) { write(false); return; }
    var observer = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      observer.disconnect();
      write(true);
    }, { threshold: 0.4 });
    observer.observe(code);
  }

  document.addEventListener('DOMContentLoaded', function () {
    all('[data-split] > span').forEach(function (el) { splitWords(el, 'w'); });
    all('.statement [lang-only]').forEach(function (el) { splitWords(el, 's'); });
    stone();
    heat();
    goals();
    timer();
    clock();
    typing();
    reveal();
    scrolling();
    pointer();
    stars();
  });
})();
