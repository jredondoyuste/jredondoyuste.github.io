// Beyond vacuum GR (#mc-beyond): |R| for 220 x 220 -> 44 against a/M.
//
// Presses (the slide's data-s):
//   0  Kerr: Khera, Ma & Yang (2410.14529), their total R_++ + R_+- (circles, as on #qhist)
//   1  Kerr-Newman: the charge turns on. One curve sweeps Q/M from 0 to 0.8,
//      interpolated between the computed curves (Q/M = 0.05, 0.2, 0.4, 0.6, 0.8),
//      and leaves each computed curve behind as it passes it; the curves end
//      where the hole would be extremal
//   2  sGB: the coupling turns on. |R0 + zeta R1| sweeps zeta = alpha^2/M^4 from 0
//      to the edge of first order, leaving the half-way and final curves behind;
//      Kerr-Newman dims
//   3  dCS: the same; sGB dims
//
// Data: figures/kn-lines-total.json (make_kn_lines.py: t21 Wfull, |alpha + beta + gamma|,
// the physical coupling of a nonprecessing remnant; with D. Pereñiguez, preliminary)
// and figures/beyond-gr.json (make_beyond_gr.py: M. Cheung's package of 2 Dec 2026,
// polar x polar parents, first order in zeta; its Kerr R0 matches KMY to 1e-3).
// The edge of first order: zeta where max over spin of |zeta R1/R0| = 0.3, the
// package's limit ("caution up to 0.3, not to be trusted above"): 0.008 (sGB),
// 0.016 (dCS).
(function () {
  'use strict';
  var slide = document.getElementById('mc-beyond');
  if (!slide) return;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = slide.querySelector('.bv-svg');
  function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function smooth(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function range(a, b, d) { var o = []; for (var v = a; v <= b + 1e-9; v += d) o.push(+v.toFixed(6)); return o; }

  var BOX = { x0: 260, x1: 1220, y0: 210, y1: 830 }, YR = [0.10, 0.16];
  function X(a) { return BOX.x0 + a * (BOX.x1 - BOX.x0); }
  function Y(v) { return BOX.y1 - (v - YR[0]) / (YR[1] - YR[0]) * (BOX.y1 - BOX.y0); }
  function path(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(''); }

  // a jry frame: closed box, inward ticks mirrored on all four sides
  function frame(g) {
    el('rect', { x: BOX.x0, y: BOX.y0, width: BOX.x1 - BOX.x0, height: BOX.y1 - BOX.y0, class: 'bv-box' }, g);
    range(0, 1, 0.1).forEach(function (a, i) {
      var L = i % 2 ? 7 : 14;
      el('line', { x1: X(a), x2: X(a), y1: BOX.y1, y2: BOX.y1 - L, class: 'bv-tk' }, g);
      el('line', { x1: X(a), x2: X(a), y1: BOX.y0, y2: BOX.y0 + L, class: 'bv-tk' }, g);
      if (!(i % 2)) el('text', { x: X(a), y: BOX.y1 + 38, class: 'bv-num' }, g).textContent = a.toFixed(1);
    });
    range(0.10, 0.16, 0.005).forEach(function (v, i) {
      var L = i % 2 ? 7 : 14;
      el('line', { x1: BOX.x0, x2: BOX.x0 + L, y1: Y(v), y2: Y(v), class: 'bv-tk' }, g);
      el('line', { x1: BOX.x1, x2: BOX.x1 - L, y1: Y(v), y2: Y(v), class: 'bv-tk' }, g);
      if (!(i % 2)) el('text', { x: BOX.x0 - 14, y: Y(v) + 9, class: 'bv-num bv-end' }, g).textContent = v.toFixed(2);
    });
    el('text', { x: (BOX.x0 + BOX.x1) / 2, y: BOX.y1 + 88, class: 'bv-lab' }, g).textContent = 'a/M';
    var ly = (BOX.y0 + BOX.y1) / 2;
    el('text', { x: BOX.x0 - 120, y: ly, class: 'bv-lab', transform: 'rotate(-90 ' + (BOX.x0 - 120) + ' ' + ly + ')' }, g).textContent = '|𝓡|  for  220 × 220 → 44';
  }

  var D = null, D2 = null, built = false, G = {};
  var QS = [];                                       // [Q, pts as {a: v}] with Q = 0 the Kerr curve
  var ZMAX = { sgb: 0.008, dcs: 0.016 };

  // |R0 + zeta R1| against a, for one theory
  function zetaCurve(rows, z) {
    return rows.map(function (r) { return [r[0], Math.hypot(r[1] + z * r[3], r[2] + z * r[4])]; });
  }

  function build() {
    built = true;
    frame(el('g', {}, svg));
    var kmy = {}; D.kmy.forEach(function (p) { kmy[p[0].toFixed(2)] = p[1]; });
    QS.push([0, kmy, D.kmy]);
    D.lines.forEach(function (L) {
      if (L.Q < 0.1) return;                         // 0.05 is Kerr to the eye
      var m = {}; L.pts.forEach(function (p) { m[p[0].toFixed(2)] = p[1]; });
      QS.push([L.Q, m, L.pts]);
    });
    G.kn = el('g', { class: 'bv-kngrp' }, svg);
    G.ghosts = el('g', { class: 'bv-ghosts' }, G.kn);
    G.ghost = QS.slice(1).map(function (q) {
      var pts = Object.keys(q[1]).map(function (a) { return [+a, q[1][a]]; }).sort(function (u, v) { return u[0] - v[0]; });
      var p = el('path', { d: path(pts), class: 'bv-ghost' }, G.ghosts);
      var e = pts[pts.length - 1];
      var t = el('text', { x: X(e[0]) - 12, y: Y(e[1]) + 34, class: 'bv-qlab' }, G.ghosts); t.textContent = 'Q/M = ' + q[0].toFixed(1);
      return { p: p, t: t, Q: q[0] };
    });
    G.live = el('path', { class: 'bv-live' }, G.kn);
    G.dot = el('circle', { class: 'bv-livedot', r: 8 }, G.kn);

    // sGB and dCS: the same pattern, a live curve and the ghosts it leaves
    G.th = ['sgb', 'dcs'].map(function (th, k) {
      var g = el('g', { class: 'bv-thgrp bv-' + th }, svg), rows = D2[th];
      var zm = ZMAX[th];
      var ghosts = [zm / 2, zm].map(function (z, j) {
        var pts = zetaCurve(rows, z), e = pts[pts.length - 1];
        var p = el('path', { d: path(pts), class: 'bv-ghost bv-zg' }, g);
        var t = el('text', { x: X(e[0]) - 14, y: Y(e[1]) + 36, class: 'bv-qlab bv-zlab' }, g);
        if (j) t.textContent = 'ζ = ' + z;
        return { p: p, t: t, z: z };
      });
      return { g: g, rows: rows, ghosts: ghosts, zm: zm, live: el('path', { class: 'bv-live bv-zlive' }, g),
               dot: el('circle', { class: 'bv-livedot bv-zdot', r: 8 }, g), step: 2 + k };
    });
    G.kmy = el('g', { class: 'bv-kmy' }, svg);
    D.kmy.forEach(function (p) { el('circle', { cx: X(p[0]).toFixed(1), cy: Y(p[1]).toFixed(1), r: 7 }, G.kmy); });
  }

  // the curve at charge q, interpolated between the two computed curves around
  // it at the same fraction of each curve's spin range, so the end point (near
  // extremality) moves smoothly from one to the next
  function valAt(pts, a) {
    for (var i = 1; i < pts.length; i++) if (pts[i][0] >= a) {
      var u = (a - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
      return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u;
    }
    return pts[pts.length - 1][1];
  }
  function curveAt(q) {
    var k = 0; while (k < QS.length - 2 && QS[k + 1][0] < q) k++;
    var A = QS[k], B = QS[k + 1], u = Math.max(0, Math.min(1, (q - A[0]) / (B[0] - A[0])));
    var ea = A[2][A[2].length - 1][0], eb = B[2][B[2].length - 1][0], e = ea + (eb - ea) * u;
    var pts = [];
    for (var i = 0; i <= 120; i++) {
      var f = i / 120;
      pts.push([f * e, valAt(A[2], f * ea) + (valAt(B[2], f * eb) - valAt(A[2], f * ea)) * u]);
    }
    return pts;
  }

  var step = 0, t0 = [-1e9, -1e9, -1e9, -1e9], raf = null, QMAX = 0.8, SWEEP = 5.5, ZSWEEP = 4.5;
  var qOut = slide.querySelector('.bv-q'), zOut = slide.querySelectorAll('.bv-z');
  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!D || !D2) return;
    if (!built) build();
    var on = step >= 1;
    var q = on ? QMAX * smooth((now - t0[1]) / 1000 / SWEEP) : 0;
    G.live.style.opacity = on ? 1 : 0;
    G.dot.style.opacity = on ? 1 : 0;
    if (on) {
      var pts = curveAt(q);
      G.live.setAttribute('d', path(pts));
      var e = pts[pts.length - 1];
      G.dot.setAttribute('cx', X(e[0]).toFixed(1)); G.dot.setAttribute('cy', Y(e[1]).toFixed(1));
    }
    G.ghost.forEach(function (g) { var v = on && q >= g.Q - 1e-6 ? 1 : 0; g.p.style.opacity = v; g.t.style.opacity = v; });
    if (qOut) qOut.textContent = q.toFixed(2);

    G.th.forEach(function (T, k) {
      var son = step >= T.step;
      var z = son ? T.zm * smooth((now - t0[T.step]) / 1000 / ZSWEEP) : 0;
      T.live.style.opacity = son ? 1 : 0; T.dot.style.opacity = son ? 1 : 0;
      if (son) {
        var pts = zetaCurve(T.rows, z), e = pts[pts.length - 1];
        T.live.setAttribute('d', path(pts));
        T.dot.setAttribute('cx', X(e[0]).toFixed(1)); T.dot.setAttribute('cy', Y(e[1]).toFixed(1));
      }
      T.ghosts.forEach(function (g) { var v = son && z >= g.z - 1e-9 ? 1 : 0; g.p.style.opacity = v; g.t.style.opacity = v; });
      if (zOut[k]) zOut[k].textContent = z.toFixed(3);
    });
  }

  function setStep(s, fwd) {
    for (var i = 1; i <= 3; i++) if (s >= i && step < i) t0[i] = fwd ? performance.now() : -1e9;
    step = s;
    for (var j = 1; j <= 3; j++) slide.classList.toggle('bv-on' + j, s >= j);
    slide.classList.toggle('bv-cur2', s === 2);
  }

  fetch('figures/kn-lines-total.json').then(function (r) { return r.json(); }).then(function (d) { D = d; });
  fetch('figures/beyond-gr.json').then(function (r) { return r.json(); }).then(function (d) { D2 = d; });

  var lastS = 0;
  Deck.on('mc-beyond', {
    enter: function (sl) { lastS = +sl.dataset.s || 0; step = 0; setStep(lastS, false); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); },
    leave: function () { cancelAnimationFrame(raf); raf = null; }
  });
  new MutationObserver(function () {
    var s = +slide.dataset.s || 0; if (s === lastS) return;
    var f = s > lastS; lastS = s; setStep(s, f);
  }).observe(slide, { attributes: true, attributeFilter: ['data-s'] });
})();
