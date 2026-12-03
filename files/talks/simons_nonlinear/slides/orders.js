// Beyond second order (#mc-orders): the complex frequency plane of a
// Schwarzschild hole. The linear modes (open circles) sit in rows of nearly equal
// damping, one per overtone; the nonlinear tones of the 220 at order N all damp
// at N Im omega_220. Those without a conjugated parent lie on one ray through
// the origin (N omega_220); the others sit on the same row at smaller Re.
//
// Presses (the slide's data-s):
//   0  the linear modes, and the 220
//   1  second order: 2 omega_220
//   2  third order: 3 omega_220, and 2 omega_220 - conj(omega_220), which lands
//      next to the 221 overtone (Khera & Yang, Kerr; their Fig. 2 at the
//      SXS:BBH:0305 remnant shows the same, and the shift it causes in the
//      fitted overtone amplitudes is on the slide)
//   3  fourth order: 4 omega_220, and with conjugated parents (2 Re, 4 Im) with
//      m = 4, and the purely damped (0, 4 Im) with m = 0. Even orders damp at
//      N Im omega_220 ~ (N/2) lambda, between the overtone rows (n + 1/2) lambda:
//      no near-degeneracy (nearest: 441, |d omega| = 0.087); odd orders sit on a
//      row (3rd: the 221, |d omega| = 0.028)
//   4  any order: 5th and 6th, in lighter purples (Chen & Xie, Schwarzschild, by IBP)
//
// Frequencies: bhkit kerr.mode(0, l, l, n), in units of the mass M.
(function () {
  'use strict';
  var slide = document.getElementById('mc-orders');
  if (!slide) return;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = slide.querySelector('.or-svg');
  function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }

  // linear modes: bhkit kerr.mode(0, l, l, n), [l, n, Re, -Im] (Schwarzschild: any m)
  var LIN = [[2, 0, 0.373672, 0.088962], [2, 1, 0.346711, 0.273915], [2, 2, 0.301053, 0.478277],
             [4, 0, 0.809178, 0.094164], [4, 1, 0.796632, 0.284334], [4, 2, 0.772710, 0.479908],
             [6, 0, 1.212010, 0.095266], [6, 1, 1.203574, 0.286650], [6, 2, 1.187074, 0.480564],
             [8, 0, 1.606194, 0.095671], [8, 1, 1.599811, 0.287504], [8, 2, 1.587210, 0.480804]];
  var W220 = [0.373672, 0.088962];

  var BOX = { x0: 230, x1: 1150, y0: 200, y1: 840 }, XR = [-0.06, 1.75], YR = [0, 0.52];
  function X(v) { return BOX.x0 + (v - XR[0]) / (XR[1] - XR[0]) * (BOX.x1 - BOX.x0); }
  function Y(v) { return BOX.y0 + (v - YR[0]) / (YR[1] - YR[0]) * (BOX.y1 - BOX.y0); }   // -Im down

  // frame, ticks inward on all four sides
  var g = el('g', {}, svg);
  el('rect', { x: BOX.x0, y: BOX.y0, width: BOX.x1 - BOX.x0, height: BOX.y1 - BOX.y0, class: 'or-box' }, g);
  for (var i = 0; i <= 7; i++) {
    var v = 0.25 * i, L = i % 2 ? 7 : 14;
    el('line', { x1: X(v), x2: X(v), y1: BOX.y1, y2: BOX.y1 - L, class: 'or-tk' }, g);
    el('line', { x1: X(v), x2: X(v), y1: BOX.y0, y2: BOX.y0 + L, class: 'or-tk' }, g);
    if (!(i % 2)) el('text', { x: X(v), y: BOX.y1 + 38, class: 'or-num' }, g).textContent = v.toFixed(1);
  }
  for (var j = 0; j <= 10; j++) {
    var w = 0.05 * j, L2 = j % 2 ? 7 : 14;
    el('line', { x1: BOX.x0, x2: BOX.x0 + L2, y1: Y(w), y2: Y(w), class: 'or-tk' }, g);
    el('line', { x1: BOX.x1, x2: BOX.x1 - L2, y1: Y(w), y2: Y(w), class: 'or-tk' }, g);
    if (!(j % 2)) el('text', { x: BOX.x0 - 14, y: Y(w) + 9, class: 'or-num or-end' }, g).textContent = w.toFixed(1);
  }
  el('text', { x: (BOX.x0 + BOX.x1) / 2, y: BOX.y1 + 88, class: 'or-lab' }, g).textContent = 'Re Mω';
  var ly = (BOX.y0 + BOX.y1) / 2;
  el('text', { x: BOX.x0 - 100, y: ly, class: 'or-lab', transform: 'rotate(-90 ' + (BOX.x0 - 100) + ' ' + ly + ')' }, g).textContent = '−Im Mω';

  var defs = el('defs', {}, svg), cp = el('clipPath', { id: 'or-clip' }, defs);
  el('rect', { x: BOX.x0, y: BOX.y0, width: BOX.x1 - BOX.x0, height: BOX.y1 - BOX.y0 }, cp);
  var inside = el('g', { 'clip-path': 'url(#or-clip)' }, svg);
  el('line', { x1: X(0), y1: Y(0), x2: X(6 * W220[0]), y2: Y(6 * W220[1]), class: 'or-ray' }, inside);

  // linear modes: fundamentals labelled, overtones lighter
  LIN.forEach(function (m) {
    var gg = el('g', { class: 'or-lin' + (m[1] ? ' or-ot' : '') }, inside);
    el('circle', { cx: X(m[2]), cy: Y(m[3]), r: m[1] ? 9 : 11 }, gg);
    if (!m[1]) el('text', { x: X(m[2]), y: Y(m[3]) - 24, class: 'or-mlab' }, gg).textContent = m[0] + '' + m[0] + '0';
    if (m[0] === 2 && m[1] === 1) el('text', { x: X(m[2]) - 6, y: Y(m[3]) + 40, class: 'or-mlab' }, gg).textContent = '221';
  });

  // every tone at order N: N parents, j of them conjugated (the mirror, -conj omega),
  // omega = (N - 2j) Re omega_220 - i N Im omega_220, m = 2 (N - 2j); Re >= 0 shown.
  // Circles: no conjugated parent (the ray); diamonds: at least one.
  function diamond(p, x, y, d) {
    el('path', { d: 'M' + x + ' ' + (y - d) + 'L' + (x + d) + ' ' + y + 'L' + x + ' ' + (y + d) + 'L' + (x - d) + ' ' + y + 'Z' }, p);
  }
  for (var N = 2; N <= 6; N++) {
    var gn = el('g', { class: 'or-tone or-n' + N }, inside);
    for (var jj = 0; 2 * jj <= N; jj++) {
      var x = X((N - 2 * jj) * W220[0]), y = Y(N * W220[1]);
      if (jj === 0) el('circle', { cx: x, cy: y, r: N <= 4 ? 11 : 8 }, gn);
      else diamond(gn, x, y, N <= 4 ? 13 : 10);
    }
    if (N <= 4) el('text', { x: X(N * W220[0]) + 22, y: Y(N * W220[1]) + 10, class: 'or-tlab' }, gn).textContent = N + ' ω₂₂₀';
  }
  el('circle', { cx: X(W220[0]), cy: Y(W220[1]), r: 11, class: 'or-220' }, inside);

  function setStep(s) {
    for (var i = 1; i <= 4; i++) slide.classList.toggle('or-on' + i, s >= i);
  }
  Deck.on('mc-orders', { enter: function (sl) { setStep(+sl.dataset.s || 0); } });
  new MutationObserver(function () { setStep(+slide.dataset.s || 0); })
    .observe(slide, { attributes: true, attributeFilter: ['data-s'] });
})();
