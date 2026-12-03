// Near extremality (#ex-ext). Schematic throats in side view: a mouth that
// narrows onto a cylinder of radius r_H, the cylinder's length standing for the
// proper depth of the near-horizon region (~ M log(1/kappa) when static).
//
// Left: an eternal hole, whose throat is infinitely long (fades out) with quantum
// fuzz deep inside (Schwarzian mode); and a hole formed in collapse, whose throat
// is capped by the collapsing matter and gets longer with time. Both hold trapped,
// long-lived modes (blue fill and ripples on the walls). Presses 1-3 bring in
// three views of the problem on the right (circles; CSS), joined to one hub.
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function smooth(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }

  // One throat. draw(L, packets, t, fillA): packets are {c, sg, A, ph} (centre
  // depth, width, amplitude in px, phase); fillA > 0 shades the cylinder blue.
  function Throat(g, cx, ytop, o) {
    var R0 = o.R0 || 210, RH = o.RH || 58, MOUTH = 130, NRING = 18;
    var supp = el('path', { class: 'ex-supp' }, g);
    var rings = [];
    for (var k = 0; k < NRING; k++) rings.push(el('ellipse', { class: 'ex-ring', cx: cx }, g));
    var wall = el('path', { class: 'ex-wall' }, g), wave = el('path', { class: 'ex-wave' }, g);
    function rho(d) { return RH + (R0 - RH) * Math.exp(-d / 38); }
    return function (L, P, t, fillA) {
      var H = MOUTH + L, left = [], right = [], wl = [], wr = [], sl = [], sr = [], segs = [];
      for (var d = 0; d <= H + 0.1; d += 4) {
        var w = 0, e = 0;
        P.forEach(function (p) {
          var en = Math.exp(-Math.pow((d - p.c) / p.sg, 2));
          w += p.A * en * Math.sin(2 * Math.PI * d / 70 - 5 * t + p.ph); e = Math.max(e, en * Math.min(1, p.A / 4));
        });
        var r = rho(d) + w, y = (ytop + d).toFixed(1);
        left.push((cx - r).toFixed(1) + ' ' + y); right.unshift((cx + r).toFixed(1) + ' ' + y);
        if (e > 0.15) { wl.push((cx - r).toFixed(1) + ' ' + y); wr.push((cx + r).toFixed(1) + ' ' + y); }
        else if (wl.length) { segs.push(wl, wr); wl = []; wr = []; }
        if (d >= MOUTH - 30) { sl.push((cx - r).toFixed(1) + ' ' + y); sr.unshift((cx + r).toFixed(1) + ' ' + y); }
      }
      if (wl.length) segs.push(wl, wr);
      wall.setAttribute('d', 'M' + left.join('L') + (o.open ? 'M' : 'L') + right.join('L'));
      wave.setAttribute('d', segs.filter(function (s) { return s.length > 1; }).map(function (s) { return 'M' + s.join('L'); }).join(''));
      supp.setAttribute('d', fillA > 0 ? 'M' + sl.concat(sr).join('L') + 'Z' : '');
      supp.style.opacity = (0.3 * (fillA || 0)).toFixed(3);
      for (var k = 0; k < NRING; k++) {
        var dd = k === 0 ? 0 : 14 + 0.85 * (k - 1) * (H - 14) / (NRING - 2), rr = rho(dd);
        rings[k].setAttribute('cy', (ytop + dd).toFixed(1)); rings[k].setAttribute('rx', rr.toFixed(1));
        rings[k].setAttribute('ry', (0.2 * rr).toFixed(1));
        rings[k].style.display = dd <= H ? '' : 'none';
      }
      return { bottom: ytop + H, top: ytop + MOUTH, rH: RH };
    };
  }

  // ===== #ex-ext ============================================================
  (function () {
    var slide = document.getElementById('ex-ext');
    if (!slide) return;
    var svg = slide.querySelector('.ex-svg1');
    var C1 = 280, C2 = 700, YT = 200, R0 = 150, RH = 42, MOUTH = 130, BOT = 670;
    var HUB = [1375, 555], BC = [[1375, 345], [1165, 715], [1600, 715]];
    BC.forEach(function (c, i) {
      var dx = c[0] - HUB[0], dy = c[1] - HUB[1], n = Math.hypot(dx, dy), f = (n - 180) / n;
      el('line', { x1: HUB[0], y1: HUB[1], x2: HUB[0] + dx * f, y2: HUB[1] + dy * f, class: 'ex-spoke ex-s' + (i + 1) }, svg);
    });
    var defs = el('defs', {}, svg);
    var grad = el('linearGradient', { id: 'ex-fade', x1: 0, y1: YT, x2: 0, y2: BOT + 20, gradientUnits: 'userSpaceOnUse' }, defs);
    el('stop', { offset: 0.5, 'stop-color': '#fff', 'stop-opacity': 1 }, grad);
    el('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }, grad);
    var mask = el('mask', { id: 'ex-mask', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: 1920, height: 1080 }, defs);
    el('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: 'url(#ex-fade)' }, mask);

    var d1 = Throat(el('g', { mask: 'url(#ex-mask)' }, svg), C1, YT, { R0: R0, RH: RH, open: true });
    var fuzz = [];
    for (var k = 0; k < 24; k++) fuzz.push({ e: el('circle', { class: 'ex-fuzz', r: 3 + 3 * Math.random() }, svg),
                                             u: Math.random(), v: Math.random(), p: 6.28 * Math.random() });
    var d2 = Throat(el('g', {}, svg), C2, YT, { R0: R0, RH: RH });
    var cap = el('path', { class: 'ex-matter' }, svg);
    var T = 14, raf = null, t0 = 0;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var t = (now - t0) / 1000;
      // eternal: a steady trapped mode along the infinite throat
      d1(BOT - YT - MOUTH + 60, [{ c: MOUTH + 150, sg: 130, A: 8, ph: 0 }], t, 0.8);
      fuzz.forEach(function (f) {
        var y = BOT - 110 + 100 * f.v, x = C1 + (f.u - 0.5) * 2 * RH * 0.9 + 6 * Math.sin(3 * t + f.p);
        f.e.setAttribute('cx', x.toFixed(1)); f.e.setAttribute('cy', (y + 5 * Math.cos(2.3 * t + f.p)).toFixed(1));
        f.e.style.opacity = (0.35 + 0.35 * Math.sin(4 * t + f.p)).toFixed(2);
      });
      // formed: the throat gets longer; trapped modes fill it and ring for a long time
      var tc = t % T, grow = smooth((tc - 0.5) / 10), fade = 1 - smooth((tc - T + 1.2) / 1.2);
      var L = 30 + (BOT - YT - MOUTH - 50) * grow;
      var A = 10 * smooth(tc / 1.5) * fade;
      var P = [{ c: MOUTH + 0.5 * L, sg: Math.max(0.45 * L, 40), A: A, ph: 0 },
               { c: MOUTH + 0.8 * L, sg: Math.max(0.2 * L, 30), A: 0.5 * A, ph: 1.7 }];
      var b = d2(L, P, t, A / 10).bottom;
      var j = 2.5 * Math.sin(5 * t);
      cap.setAttribute('d', 'M' + (C2 - RH) + ' ' + b.toFixed(1) + 'C' + (C2 - RH) + ' ' + (b + 54 + j).toFixed(1) + ' ' +
                       (C2 + RH) + ' ' + (b + 54 - j).toFixed(1) + ' ' + (C2 + RH) + ' ' + b.toFixed(1) + 'Z');
    }
    function setStep(s) { for (var k = 1; k <= 3; k++) slide.classList.toggle('ex-on' + k, s >= k); }
    Deck.on('ex-ext', {
      enter: function (sl) { setStep(+sl.dataset.s || 0); t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
      leave: function () { cancelAnimationFrame(raf); raf = null; }
    });
    new MutationObserver(function () { setStep(+slide.dataset.s || 0); })
      .observe(slide, { attributes: true, attributeFilter: ['data-s'] });
  })();
})();
