// Open questions (#mc-open). The three questions stay on the left; after each,
// one press shows its expansion on the right.
//
// Presses (the slide's data-s):
//   0  question i                 1  its expansion: the light ring
//   2  question ii                3  its expansion: the model ladder
//   4  question iii               5  its expansion: R left free
//   6  question iv                7  its expansion: near-extremal ladders
//                                 8  our Kerr-Newman couplings to kappa = 1e-3
//                                    (figures/oq-kn.json, unverified project results)
//
//   i.   Two light rings. Left: the linear 22, two lobes turning at the orbital
//        frequency Omega_c of the photon orbit, leaking out at rate lambda
//        (spiral arms, one pulse per cycle). Right: the quadratic 44, four lobes
//        turning at the same Omega_c, decaying twice as fast. The frequency
//        follows from the light ring; the amplitude R does not (yet).
//   ii.  figures/open-q.json (make_open.py, bhkit): a toy ringdown with the 220,
//        221, three quadratic tones and one cubic tone, in white noise; |data|
//        and the residual of each model, a table of chi^2/dof and the fitted
//        |A_221|. Rows come in one at a time; hover a row to see its residual.
//   iii. Illustrative posteriors over complex R for 220 x 220 (today-like and
//        next-generation widths) against the GR value.
(function () {
  'use strict';
  var slide = document.getElementById('mc-open');
  if (!slide) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function smooth(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }

  // ===== i. the light rings ================================================
  var PANELS = [{ cx: 1040, cy: 400, m: 2, gam: 0.35, cls: 'oq-blob1', col: 0, lab: 'linear: 22' },
                { cx: 1590, cy: 400, m: 4, gam: 0.7, boost: 1.8, cls: 'oq-blob2', col: 1, lab: 'quadratic: 22 × 22 → 44' }];
  var RAD = 230, RC = 62, CELL = 3, GW = Math.round(2 * RAD / CELL);
  var OM = 1.1, CW = 42, TCYC = 7;                 // rad/s, px/s, s
  var svg1 = slide.querySelector('.oq-svg1');
  PANELS.forEach(function (P, k) {
    P.cv = slide.querySelector('.oq-lr' + (k + 1));
    P.cv.width = GW; P.cv.height = GW;
    P.cv.style.left = (P.cx - RAD) + 'px'; P.cv.style.top = (P.cy - RAD) + 'px';
    P.cv.style.width = 2 * RAD + 'px'; P.cv.style.height = 2 * RAD + 'px';
    P.ctx = P.cv.getContext('2d'); P.img = P.ctx.createImageData(GW, GW);
    el('circle', { cx: P.cx, cy: P.cy, r: RC, class: 'oq-ring' }, svg1);
    el('circle', { cx: P.cx, cy: P.cy, r: RC * 0.62, class: 'oq-hole' }, svg1);
    P.blobs = [];
    for (var j = 0; j < P.m; j++) P.blobs.push(el('circle', { r: 12, class: P.cls }, svg1));
    el('text', { x: P.cx, y: P.cy + RAD + 34, class: 'oq-plab' }, svg1).textContent = P.lab;
  });
  var rr = new Float32Array(GW * GW), ph = new Float32Array(GW * GW);
  for (var gy = 0, q = 0; gy < GW; gy++)
    for (var gx = 0; gx < GW; gx++, q++) {
      var X = (gx + 0.5) * CELL - RAD, Y = RAD - (gy + 0.5) * CELL;
      rr[q] = Math.hypot(X, Y); ph[q] = Math.atan2(Y, X);
    }
  var col = [[0, 0, 0], [0, 0, 0]], themeSeen = null;
  function readColours() {
    var cs = getComputedStyle(slide), c = document.createElement('canvas').getContext('2d');
    col = ['--oq1', '--oq2'].map(function (v) {
      c.fillStyle = cs.getPropertyValue(v).trim() || '#888';
      var h = c.fillStyle;
      return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    });
    themeSeen = document.documentElement.dataset.theme;
  }
  function drawRings(t) {
    var tc = t % TCYC;
    PANELS.forEach(function (P) {
      var d = P.img.data, c = col[P.col];
      for (var q = 0; q < rr.length; q++) {
        var r = rr[q], o = 4 * q;
        var u = tc - (r - RC) / CW;                  // retarded time of this point
        if (r < RC || u < 0 || r > RAD) { d[o + 3] = 0; continue; }
        var a = (P.boost || 1) * Math.exp(-P.gam * u) * smooth(u / 0.4);
        var v = a * Math.cos(P.m * (ph[q] - OM * u)) * Math.pow(RC / r, 0.3);
        var edge = smooth((RAD - r) / 50);
        if (v > 0) {
          var al = 0.9 * Math.tanh(5 * v * v) * edge;
          d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255 * al;
        } else d[o + 3] = 0;
      }
      P.ctx.putImageData(P.img, 0, 0);
      var amp = Math.exp(-P.gam * tc) * smooth(tc / 0.4);
      P.blobs.forEach(function (b, j) {
        var f = OM * tc + 2 * Math.PI * j / P.m;
        b.setAttribute('cx', (P.cx + RC * Math.cos(f)).toFixed(1));
        b.setAttribute('cy', (P.cy - RC * Math.sin(f)).toFixed(1));
        b.style.opacity = amp.toFixed(3);
      });
    });
  }

  // ===== shared: a jry frame =================================================
  function frame(g, B, xt, yt, xl, yl) {
    el('rect', { x: B.x0, y: B.y0, width: B.x1 - B.x0, height: B.y1 - B.y0, class: 'oq-box' }, g);
    xt.forEach(function (t) {
      el('line', { x1: t[0], x2: t[0], y1: B.y1, y2: B.y1 - 12, class: 'oq-tk' }, g);
      el('line', { x1: t[0], x2: t[0], y1: B.y0, y2: B.y0 + 12, class: 'oq-tk' }, g);
      if (t[1] != null) el('text', { x: t[0], y: B.y1 + 34, class: 'oq-num' }, g).textContent = t[1];
    });
    yt.forEach(function (t) {
      el('line', { x1: B.x0, x2: B.x0 + 12, y1: t[0], y2: t[0], class: 'oq-tk' }, g);
      el('line', { x1: B.x1, x2: B.x1 - 12, y1: t[0], y2: t[0], class: 'oq-tk' }, g);
      if (t[1] != null) el('text', { x: B.x0 - 12, y: t[0] + 8, class: 'oq-num oq-end' }, g).textContent = t[1];
    });
    el('text', { x: (B.x0 + B.x1) / 2, y: B.y1 + 76, class: 'oq-lab' }, g).textContent = xl;
    if (yl) {
      var ly = (B.y0 + B.y1) / 2;
      el('text', { x: B.x0 - 84, y: ly, class: 'oq-lab', transform: 'rotate(-90 ' + (B.x0 - 84) + ' ' + ly + ')' }, g).textContent = yl;
    }
  }
  function sup(n) { return String(n).split('').map(function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || (c === '-' ? '⁻' : c); }).join(''); }
  function chi2fmt(v) {
    if (v < 100) return v.toFixed(2);
    var e = Math.floor(Math.log10(v)), mnt = v / Math.pow(10, e);
    return mnt.toFixed(1) + '×10' + sup(e);
  }

  // ===== ii. the model ladder =================================================
  var Q = null, built2 = false, G2 = {}, rowsShown = 0, cur = 0, t2 = 0;
  var B2 = { x0: 850, x1: 1250, y0: 250, y1: 800 }, LY = [-5, 1];
  var LABELS = ['220', '+ 221', '+ 220×220', '+ 220×221 + 221×221', '+ 220×220×220*', '+ 222'];
  function build2() {
    built2 = true;
    var D = Q.q2, svg = slide.querySelector('.oq-svg2'), g = el('g', {}, svg);
    var T1 = D.t[D.t.length - 1];
    var xT = function (t) { return B2.x0 + t / T1 * (B2.x1 - B2.x0); };
    var yL = function (v) { return B2.y1 - (v - LY[0]) / (LY[1] - LY[0]) * (B2.y1 - B2.y0); };
    G2.xT = xT; G2.yL = yL;
    frame(g, B2, [0, 20, 40, 60, 80].map(function (t) { return [xT(t), String(t)]; }),
          [-5, -4, -3, -2, -1, 0, 1].map(function (v) { return [yL(v), v % 2 ? null : '10' + sup(v)]; }), 't / M', '|h|');
    var dots = el('g', {}, g);
    D.t.forEach(function (t, i) { el('circle', { cx: xT(t).toFixed(1), cy: yL(D.logd[i]).toFixed(1), r: 3, class: 'oq-data' }, dots); });
    el('line', { x1: B2.x0, x2: B2.x1, y1: yL(D.logsig), y2: yL(D.logsig), class: 'oq-floor' }, g);
    el('text', { x: B2.x1 - 10, y: yL(D.logsig) + 30, class: 'oq-small oq-end' }, g).textContent = 'noise';
    el('line', { x1: xT(D.t0), x2: xT(D.t0), y1: B2.y0, y2: B2.y1, class: 'oq-t0' }, g);
    el('text', { x: xT(D.t0) + 8, y: B2.y0 + 34, class: 'oq-small' }, g).textContent = 't₀';
    G2.res = el('path', { class: 'oq-res' }, g);
    G2.reslab = el('text', { x: B2.x0 + 150, y: B2.y0 + 34, class: 'oq-small' }, g);
    G2.reslab.textContent = '— data − fit';
    G2.reslab.style.fill = 'var(--oq1)';
    // the table
    var tx = 1310, ty = 280, DY = 72;
    el('text', { x: tx, y: ty - 12, class: 'oq-head' }, g).textContent = 'fit with';
    el('text', { x: 1660, y: ty - 12, class: 'oq-head oq-end' }, g).textContent = 'χ²/dof';
    el('text', { x: 1850, y: ty - 12, class: 'oq-head oq-end' }, g).textContent = '|A₂₂₁|, true ' + D.A221_true.toFixed(2);
    G2.rows = D.ladder.map(function (L, k) {
      var gr = el('g', { class: 'oq-row' }, g), y = ty + 46 + DY * k;
      el('text', { x: tx, y: y }, gr).textContent = LABELS[k];
      el('text', { x: 1660, y: y, class: 'oq-end' }, gr).textContent = chi2fmt(L.chi2dof);
      var a = el('text', { x: 1850, y: y, class: 'oq-end oq-a221' }, gr);
      a.textContent = L.A221 == null ? '—' : L.A221.toFixed(3) + ' ± ' + (L.dA221 < 0.001 ? L.dA221.toFixed(4) : L.dA221.toFixed(3));
      // a fit that passes chi^2 but misses the truth by more than 5 sigma
      if (L.A221 != null && L.chi2dof < 1.2 && Math.abs(L.A221 - D.A221_true) > 5 * L.dA221) gr.classList.add('warn');
      var hit = el('rect', { x: tx - 10, y: y - 34, width: 1860 - tx + 10, height: DY - 10, fill: 'transparent' }, gr);
      hit.style.pointerEvents = 'all';
      gr.addEventListener('mouseenter', function () { if (k < rowsShown) select(k); });
      return gr;
    });
  }
  function select(k) {
    var D = Q.q2, L = D.ladder[k], i0 = D.t.indexOf(D.t0);
    cur = k;
    G2.res.setAttribute('d', L.res.map(function (v, i) {
      return (i ? 'L' : 'M') + G2.xT(D.t[i0 + i]).toFixed(1) + ' ' + G2.yL(Math.max(LY[0], v)).toFixed(1);
    }).join(''));
    G2.rows.forEach(function (r, j) { r.classList.toggle('cur', j === k); });
  }
  function tick2(now) {
    if (!Q) return; if (!built2) build2();
    var n = Math.min(G2.rows.length, 1 + Math.floor((now - t2) / 1700));
    if (n !== rowsShown) {
      rowsShown = n;
      G2.rows.forEach(function (r, j) { r.classList.toggle('on', j < n); });
      select(n - 1);
    }
  }

  // ===== iii. R free: posteriors over complex R ===============================
  // Illustrative posteriors (not a computation): two Gaussian blobs in the
  // complex R plane, 50% and 90% contours, today-like and next-generation
  // widths. GR: Khera, Ma & Yang's R_++ + R_+- at chi = 0.7 (bhkit
  // qqnm.kerr_literature): 0.1394 - 0.0028 i.
  var GR = [0.1394, -0.0028];
  var POST = [{ mu: [0.152, 0.012], sd: [0.030, 0.024], rho: 0.35, cls: 'oq-p0', lab: 'today' },
              { mu: [0.1405, -0.0035], sd: [0.0045, 0.0035], rho: 0.2, cls: 'oq-p1', lab: 'next generation' }];
  var built3 = false, G3 = {}, t3 = 0;
  var B3 = { x0: 1000, x1: 1560, y0: 270, y1: 830 }, XR3 = [0.04, 0.24], YR3 = [-0.1, 0.1];
  function build3() {
    built3 = true;
    var svg = slide.querySelector('.oq-svg3'), g = el('g', {}, svg);
    var xR = function (v) { return B3.x0 + (v - XR3[0]) / (XR3[1] - XR3[0]) * (B3.x1 - B3.x0); };
    var yI = function (v) { return B3.y1 - (v - YR3[0]) / (YR3[1] - YR3[0]) * (B3.y1 - B3.y0); };
    frame(g, B3, [0.05, 0.1, 0.15, 0.2].map(function (v) { return [xR(v), v.toFixed(2)]; }),
          [-0.1, -0.05, 0, 0.05, 0.1].map(function (v) { return [yI(v), v.toFixed(2)]; }), 'Re 𝓡', 'Im 𝓡');
    el('line', { x1: B3.x0, x2: B3.x1, y1: yI(0), y2: yI(0), class: 'oq-t0' }, g);
    var sx = (B3.x1 - B3.x0) / (XR3[1] - XR3[0]), sy = (B3.y1 - B3.y0) / (YR3[1] - YR3[0]);
    G3.blobs = POST.map(function (P, k) {
      // the covariance ellipse: eigen-decomposition in screen units
      var a = P.sd[0] * sx, b = P.sd[1] * sy, c = -P.rho * a * b;      // screen y points down
      var tr = (a * a + b * b) / 2, det = Math.sqrt(Math.pow((a * a - b * b) / 2, 2) + c * c);
      var l1 = Math.sqrt(tr + det), l2 = Math.sqrt(Math.max(tr - det, 1e-9));
      var ang = 0.5 * Math.atan2(2 * c, a * a - b * b) * 180 / Math.PI;
      var gb = el('g', { transform: 'translate(' + xR(P.mu[0]).toFixed(1) + ' ' + yI(P.mu[1]).toFixed(1) + ')' }, g);
      var inner = el('g', {}, gb);
      [2.146, 1.177].forEach(function (q, j) {                         // 90% and 50% of a 2D Gaussian
        el('ellipse', { rx: (q * l1).toFixed(1), ry: (q * l2).toFixed(1), transform: 'rotate(' + ang.toFixed(1) + ')',
                        class: 'oq-pdf ' + P.cls, 'fill-opacity': j ? 0.55 : 0.3 }, inner);
      });
      var lab = el('text', { x: xR(P.mu[0]) + (k ? 70 : 2.4 * l1 * 0.75), y: yI(P.mu[1]) - (k ? 40 : 2.4 * l2), class: 'oq-plabel' }, g);
      lab.textContent = P.lab;
      lab.style.fill = k ? 'var(--oq2)' : 'var(--oq-a)';
      return { g: inner, lab: lab };
    });
    var gx = xR(GR[0]), gy = yI(GR[1]);
    el('path', { d: 'M' + (gx - 11) + ' ' + (gy - 11) + 'L' + (gx + 11) + ' ' + (gy + 11) + 'M' + (gx - 11) + ' ' + (gy + 11) + 'L' + (gx + 11) + ' ' + (gy - 11), class: 'oq-gr' }, g);
    el('text', { x: gx - 16, y: gy + 40, class: 'oq-grlab oq-end' }, g).textContent = 'GR';
  }
  function tick3(now) {
    if (!built3) build3();
    G3.blobs.forEach(function (B, k) {
      var f = smooth((now - t3 - 300 - 1500 * k) / 1200);
      B.g.setAttribute('transform', 'scale(' + Math.max(f, 0.001).toFixed(3) + ')');
      B.g.style.opacity = f.toFixed(2); B.lab.style.opacity = f.toFixed(2);
    });
  }

  fetch('figures/open-q.json').then(function (r) { return r.json(); }).then(function (d) { Q = d; });

  // ===== iv. near-extremal ladders =========================================
  // Leading order (Hod; Yang+): omega_lmn ~ m Omega_H - i kappa (n + 1/2). The m = 2
  // and m = 4 ladders collapse onto the real axis as kappa -> 0; the sum 2 omega_220
  // sits at 4 Omega_H - i kappa, always half a spacing from two (4,4) rungs.
  var svg4 = slide.querySelector('.oq-svg4'), G4 = null, t4 = 0;
  var X2 = 1080, X4 = 1560, Y0 = 250, S4 = 70, NR = 6, T4 = 10;
  function build4() {
    G4 = {};
    el('line', { x1: 860, y1: Y0, x2: 1820, y2: Y0, class: 'oq-axis' }, svg4);
    el('line', { x1: 880, y1: Y0, x2: 880, y2: 660, class: 'oq-axis' }, svg4);
    el('text', { x: 1810, y: Y0 - 18, class: 'oq-albl', 'text-anchor': 'end' }, svg4).textContent = 'Re ω';
    el('text', { x: 896, y: 650, class: 'oq-albl' }, svg4).textContent = '−Im ω';
    [[X2, '2Ω_H'], [X4, '4Ω_H']].forEach(function (a) {
      el('line', { x1: a[0], y1: Y0 - 10, x2: a[0], y2: Y0 + 10, class: 'oq-axis' }, svg4);
      var tx = el('text', { x: a[0], y: Y0 - 22, class: 'oq-lad' }, svg4);
      tx.textContent = a[1].slice(0, 2);
      el('tspan', { 'baseline-shift': 'sub', 'font-size': '18' }, tx).textContent = 'H';
    });
    G4.d1 = []; G4.d2 = [];
    for (var n = 0; n < NR; n++) {
      G4.d1.push(el('circle', { cx: X2, r: 11, class: 'oq-zd1' }, svg4));
      G4.d2.push(el('circle', { cx: X4, r: 11, class: 'oq-zd2' }, svg4));
    }
    G4.sum = el('path', { class: 'oq-sum', fill: 'none' }, svg4);
    G4.l1 = el('text', { x: X2 - 120, class: 'oq-lad oq-lad1' }, svg4); G4.l1.textContent = '(2,2)';
    G4.l2 = el('text', { x: X4 + 120, class: 'oq-lad oq-lad2' }, svg4); G4.l2.textContent = '(4,4)';
    G4.l3 = el('text', { x: X4 - 150, class: 'oq-lad oq-lad3' }, svg4); G4.l3.textContent = '2 ω₂₂₀';
    G4.k = el('text', { x: 1810, y: 640, class: 'oq-albl', 'text-anchor': 'end' }, svg4);
  }
  function tick4(now) {
    if (!G4) build4();
    var t = ((now - t4) / 1000) % T4;
    var f = 1 - 0.7 * smooth((t - 1) / 6);         // kappa / kappa_0
    var y = function (v) { return Y0 + S4 * f * v; };
    for (var n = 0; n < NR; n++) {
      G4.d1[n].setAttribute('cy', y(n + 0.5).toFixed(1));
      G4.d2[n].setAttribute('cy', y(n + 0.5).toFixed(1));
      var o = Math.max(0.15, 1 - n * 0.13).toFixed(2);
      G4.d1[n].style.opacity = o; G4.d2[n].style.opacity = o;
    }
    var ys = y(1), r = 13;
    G4.sum.setAttribute('d', 'M' + (X4 - r) + ' ' + (ys - r) + 'L' + (X4 + r) + ' ' + (ys + r) + 'M' + (X4 - r) + ' ' + (ys + r) + 'L' + (X4 + r) + ' ' + (ys - r));
    G4.l1.setAttribute('y', (y(0.5) + 9).toFixed(1));
    G4.l2.setAttribute('y', (y(0.5) + 9).toFixed(1));
    G4.l3.setAttribute('y', (ys + 9).toFixed(1));
    G4.k.textContent = 'κ / κ₀ = ' + f.toFixed(2);
  }

  // ===== iv b. our Kerr-Newman couplings ===================================
  // |R_{GW x GW, ++}| into (4,4), GW output, against kappa (decreasing to the
  // right). Near-Kerr lines flat to 1e-3; on RN the solver converges only for
  // kappa >= 0.014, and the points below (grey, open) are not converged.
  var svg5 = slide.querySelector('.oq-svg5'), built5 = false;
  function build5(D) {
    built5 = true;
    var X0 = 960, X1 = 1780, Y0 = 640, Y1 = 230;
    var lk0 = Math.log10(0.15), lk1 = Math.log10(1.4e-4), ly0 = Math.log10(0.006), ly1 = Math.log10(5e6);
    var xk = function (k) { return X0 + (X1 - X0) * (Math.log10(k) - lk0) / (lk1 - lk0); };
    var yv = function (v) { return Y0 - (Y0 - Y1) * (Math.log10(v) - ly0) / (ly1 - ly0); };
    [0.1, 10, 1e3, 1e5].forEach(function (v, i) {
      el('line', { x1: X0, x2: X1, y1: yv(v), y2: yv(v), class: 'oq-kgrid' }, svg5);
      var t = el('text', { x: X0 - 12, y: yv(v) + 8, class: 'oq-ktx', 'text-anchor': 'end' }, svg5);
      if (i === 0) t.textContent = '0.1';
      else { t.textContent = '10'; el('tspan', { dy: -12, 'font-size': 17 }, t).textContent = String([1, 3, 5][i - 1]); }
    });
    [1e-1, 1e-2, 1e-3].forEach(function (k, i) {
      el('line', { x1: xk(k), x2: xk(k), y1: Y0, y2: Y0 - 10, class: 'oq-ktk' }, svg5);
      var t = el('text', { x: xk(k), y: Y0 + 34, class: 'oq-ktx', 'text-anchor': 'middle' }, svg5);
      t.textContent = '10'; el('tspan', { dy: -12, 'font-size': 17 }, t).textContent = '−' + (i + 1);
    });
    el('rect', { x: X0, y: Y1, width: X1 - X0, height: Y0 - Y1, class: 'oq-kfr' }, svg5);
    el('text', { x: (X0 + X1) / 2, y: Y0 + 70, class: 'oq-ktx', 'text-anchor': 'middle' }, svg5).textContent = 'surface gravity κ  (extremality →)';
    var t = el('text', { x: X0 - 70, y: Y1 - 18, class: 'oq-ktx' }, svg5); t.textContent = '|𝓡|';
    var kf = 0.012;
    el('line', { x1: xk(kf), x2: xk(kf), y1: Y0, y2: Y1, class: 'oq-kfail' }, svg5);
    D.bad.forEach(function (b) { el('circle', { cx: xk(b[0]), cy: yv(b[1]), r: 7, class: 'oq-kbad' }, svg5); });
    el('text', { x: xk(kf) + 14, y: Y1 + 34, class: 'oq-ktx oq-mut' }, svg5).textContent = 'not converged';
    var LN = [['rn', 'var(--oq-a)', 'a = 0, Q → M'],
              ['Q0p6', 'var(--oq1)', 'Q = 0.6, a → a'],
              ['Q0p1', 'var(--oq2)', 'Q = 0.1, a → a']];
    LN.forEach(function (L, i) {
      var P = D.lines[L[0]];
      el('path', { d: 'M' + P.map(function (p) { return xk(p[0]).toFixed(1) + ' ' + yv(p[1]).toFixed(1); }).join('L'),
                   class: 'oq-kl', stroke: L[1] }, svg5);
      P.forEach(function (p) { el('circle', { cx: xk(p[0]), cy: yv(p[1]), r: 6, fill: L[1] }, svg5); });
      var ly = Y1 + 40 + 40 * i;
      el('line', { x1: X0 + 24, x2: X0 + 64, y1: ly - 8, y2: ly - 8, class: 'oq-kl', stroke: L[1] }, svg5);
      var tx = el('text', { x: X0 + 76, y: ly, class: 'oq-ktx' }, svg5);
      tx.textContent = L[2]; tx.style.fill = L[1];
      if (i) el('tspan', { dy: 8, 'font-size': 17 }, tx).textContent = 'ext';
    });
  }
  fetch('figures/oq-kn.json').then(function (r) { return r.json(); }).then(build5);

  // ===== clock and steps ======================================================
  var raf = null, t0 = 0, step = 0;
  function frameLoop(now) {
    raf = requestAnimationFrame(frameLoop);
    if (themeSeen !== document.documentElement.dataset.theme) readColours();
    if (step === 1) drawRings((now - t0) / 1000);
    if (step === 3) tick2(now);
    if (step === 5) tick3(now);
    if (step === 7) tick4(now);
  }
  function setStep(s, fwd) {
    var prev = step; step = s;
    slide.classList.toggle('oq-on2', s >= 2);
    slide.classList.toggle('oq-on4', s >= 4);
    slide.classList.toggle('oq-x1on', s === 1);
    slide.classList.toggle('oq-x2on', s === 3);
    slide.classList.toggle('oq-x3on', s === 5);
    slide.classList.toggle('oq-on6', s >= 6);
    slide.classList.toggle('oq-x4on', s === 7);
    slide.classList.toggle('oq-x5on', s === 8);
    var now = performance.now();
    if (s === 1 && prev !== 1) t0 = now;
    if (s === 3 && prev !== 3) { t2 = fwd ? now : -1e9; rowsShown = 0; }
    if (s === 5 && prev !== 5) t3 = fwd ? now : -1e9;
    if (s === 7 && prev !== 7) t4 = now;
  }
  readColours();
  var lastS = 0;
  Deck.on('mc-open', {
    enter: function (sl) { lastS = +sl.dataset.s || 0; setStep(lastS, false); cancelAnimationFrame(raf); raf = requestAnimationFrame(frameLoop); },
    leave: function () { cancelAnimationFrame(raf); raf = null; }
  });
  new MutationObserver(function () {
    var s = +slide.dataset.s || 0; if (s === lastS) return;
    var f = s > lastS; lastS = s; setStep(s, f);
  }).observe(slide, { attributes: true, attributeFilter: ['data-s'] });
})();
