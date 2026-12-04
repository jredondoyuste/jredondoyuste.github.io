// Second order around Kerr-Newman (#kn-algo), ported from bhs_future (kn.js),
// with the text taken out: one stage per press, on one QNM (a = 0.557,
// Q = 0.502, gravity-led 220), with D. Pereñiguez.
//   0  the root-finder: separated radial and angular functions relax as the
//      iterates converge on omega (figures/kn-sep.json, from knpert.qnm)
//   1  metric reconstruction: transport equations, regular at the horizon, filled outward to scri
//   2  gauge-fixing: the ingoing radiation gauge glued to an asymptotically flat one
//   3  the second-order 2D problem: the quadratic source, the spectral grid, R at scri
//      (figures/kn-recon.json, exported from knpert)
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function smooth(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function stepper(slide, id, hooks) {
    var last = 0;
    function apply(s, fwd) { for (var i = 1; i <= 5; i++) slide.classList.toggle('s-on' + i, s >= i); if (hooks.step) hooks.step(s, fwd); }
    Deck.on(id, {
      enter: function (sl, dir) { last = +sl.dataset.s || 0; apply(last, false); if (hooks.enter) hooks.enter(dir, last); },
      leave: function () { if (hooks.leave) hooks.leave(); }
    });
    new MutationObserver(function () {
      var s = +slide.dataset.s || 0; if (s === last) return;
      var f = s > last; last = s; apply(s, f);
    }).observe(slide, { attributes: true, attributeFilter: ['data-s'] });
  }
  function loop(fn) {
    var raf = null, t0 = 0;
    return {
      start: function () { cancelAnimationFrame(raf); t0 = performance.now(); (function f(now) { raf = requestAnimationFrame(f); fn((now - t0) / 1000, now); })(t0); },
      stop: function () { cancelAnimationFrame(raf); raf = null; }
    };
  }
  function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  var SUNSET = ['#364B9A', '#4A7BB7', '#6EA6CD', '#98CAE1', '#C2E4EF', '#EAECCC', '#FEDA8B', '#FDB366', '#F67E4B', '#DD3D2D', '#A50026'].map(hex);
  var YLORBR = ['#FFFFE5', '#FFF7BC', '#FEE391', '#FEC44F', '#FB9A29', '#EC7014', '#CC4C02', '#993404', '#662506'].map(hex);
  function cmap(C, u) { u = Math.max(0, Math.min(1, u)) * (C.length - 1); var i = Math.min(C.length - 2, Math.floor(u)), f = u - i; return [0, 1, 2].map(function (k) { return C[i][k] + (C[i + 1][k] - C[i][k]) * f; }); }

  // a jry frame: closed box, inward major and minor ticks mirrored on all sides
  // o: {x0, x1, y0, y1, xt: [[value, px, label?]...], yt: same, minor: {x: [px], y: [px]}}
  function jframe(g, o) {
    el('rect', { x: o.x0, y: o.y0, width: o.x1 - o.x0, height: o.y1 - o.y0, class: 'jf-box' }, g);
    var MA = o.big || 14, MI = (o.big || 14) * 0.5;
    (o.xt || []).forEach(function (t) {
      el('line', { x1: t[1], x2: t[1], y1: o.y1, y2: o.y1 - MA, class: 'jf-tk' }, g);
      el('line', { x1: t[1], x2: t[1], y1: o.y0, y2: o.y0 + MA, class: 'jf-tk' }, g);
      if (t[2] != null) el('text', { x: t[1], y: o.y1 + 36, class: 'jf-num' }, g).textContent = t[2];
    });
    (o.yt || []).forEach(function (t) {
      el('line', { x1: o.x0, x2: o.x0 + MA, y1: t[1], y2: t[1], class: 'jf-tk' }, g);
      el('line', { x1: o.x1, x2: o.x1 - MA, y1: t[1], y2: t[1], class: 'jf-tk' }, g);
      if (t[2] != null) el('text', { x: o.x0 - 12, y: t[1] + 9, class: 'jf-num jf-end' }, g).textContent = t[2];
    });
    ((o.minor && o.minor.x) || []).forEach(function (x) {
      el('line', { x1: x, x2: x, y1: o.y1, y2: o.y1 - MI, class: 'jf-tk' }, g);
      el('line', { x1: x, x2: x, y1: o.y0, y2: o.y0 + MI, class: 'jf-tk' }, g);
    });
    ((o.minor && o.minor.y) || []).forEach(function (y) {
      el('line', { x1: o.x0, x2: o.x0 + MI, y1: y, y2: y, class: 'jf-tk' }, g);
      el('line', { x1: o.x1, x2: o.x1 - MI, y1: y, y2: y, class: 'jf-tk' }, g);
    });
  }
  function range(a, b, d) { var o = []; for (var v = a; v <= b + 1e-9; v += d) o.push(+v.toFixed(6)); return o; }

  // ======================================================================
  // kn-algo: one QNM (a = 0.557, Q = 0.502, gravity-led 220) through the pipeline
  //   0  the separated equations: radial f(sigma), angular chi_1, chi_2; omega and lambda
  //      (figures/kn-sep.json, knpert.qnm at this point)
  //   1  transport equations, fixed by regularity at the horizon and filled outward to scri: radiation-gauge fields
  //   2  the gauge: h_nn alone; the slice cut in three; IRG -> glued, with the
  //      equator profile (|h_nn| -> 0 at scri once glued) and the cut f(sigma)
  //   3  the second-order 2D problem: a quadratic term at 2 omega, then the
  //      spectral patches in sigma and Gauss nodes in cos theta; R at scri
  (function () {
    var slide = document.getElementById('kn-algo'); if (!slide) return;
    var cv = slide.querySelector('.ka-cv'), svg = slide.querySelector('.ka-svg');
    var ctx = cv.getContext('2d');
    var CX0 = 120, CY0 = 170, CW = 1060, CH = 780;
    cv.style.left = CX0 + 'px'; cv.style.top = CY0 + 'px'; cv.style.width = CW + 'px'; cv.style.height = CH + 'px';
    cv.width = CW; cv.height = CH;
    var D = null, SP = null, NS_ = 0, NX = 0, step = 0, stepT = 0, built = false;
    function sub(b, i) { return b + '<tspan baseline-shift="sub" font-size="70%">' + i + '</tspan>'; }
    var COMPS = ['h_nn', 'h_ln', 'h_mm', 'A_m'];
    var LAB = { h_nn: sub('h', 'nn'), h_ln: sub('h', 'ℓn'), h_mm: sub('h', 'mm'), A_m: sub('A', 'm') };
    var SMALL = [[190, 250], [690, 250], [190, 560], [690, 560]].map(function (p) { return { x0: p[0], y0: p[1], x1: p[0] + 440, y1: p[1] + 230 }; });
    var GAUGE = { x0: 190, y0: 285, x1: 1130, y1: 570 };
    var STRIP = { x0: 190, y0: 640, x1: 760, y1: 830 };
    var BIG = { x0: 190, y0: 250, x1: 1130, y1: 790 };
    var RAD = { x0: 190, y0: 240, x1: 620, y1: 480 }, ANG = { x0: 720, y0: 240, x1: 1130, y1: 480 };
    var PL = { x0: 190, y0: 620, x1: 620, y1: 830 }, PRE = [0.40, 0.62], PIM = [0.0, 0.12];
    var off = document.createElement('canvas'), octx = off.getContext('2d'), oimg = null;

    function paintField(box, get, alpha) {
      if (!oimg) { off.width = NS_; off.height = NX; oimg = octx.createImageData(NS_, NX); }
      var d = oimg.data;
      for (var i = 0; i < NS_; i++) for (var j = 0; j < NX; j++) {
        var v = get(i, j), o = 4 * ((NX - 1 - j) * NS_ + i);
        if (v === null) { d[o + 3] = 0; continue; }
        var c = cmap(SUNSET, 0.5 + 0.5 * v); d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
      }
      octx.putImageData(oimg, 0, 0);
      ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = true;
      ctx.drawImage(off, box.x0 - CX0, box.y0 - CY0, box.x1 - box.x0, box.y1 - box.y0);
      ctx.globalAlpha = 1;
    }
    // sigma-cos(theta) frames: x is sigma = r_+/r from scri (0) to the horizon (1)
    function sframe(g, b, o) {
      var sx = function (s) { return b.x0 + s * (b.x1 - b.x0); }, xy = function (x) { return b.y1 - (x + 1) / 2 * (b.y1 - b.y0); };
      jframe(g, {
        x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1, big: 12,
        xt: [[0, sx(0), o.bottom ? '0' : null], [0.5, sx(0.5), o.bottom ? '0.5' : null], [1, sx(1), o.bottom ? '1' : null]],
        yt: o.y === false ? [] : [[-1, xy(-1), o.left ? '−1' : null], [0, xy(0), o.left ? '0' : null], [1, xy(1), o.left ? '1' : null]],
        minor: { x: [0.25, 0.75].map(sx), y: o.y === false ? [] : [-0.5, 0.5].map(xy) }
      });
      // above the frame, or (o.inside) on the field itself, in a fixed dark ink: the colormap is the same in both themes
      if (o.label) el('text', o.inside ? { x: b.x0 + 14, y: b.y0 + 34, class: 'ka-lab ka-onf' } : { x: b.x0, y: b.y0 - 24, class: 'ka-lab' }, g).innerHTML = o.label;
      if (o.bottom) {
        el('text', { x: (b.x0 + b.x1) / 2, y: b.y1 + 78, class: 'jf-lab' }, g).textContent = 'σ = r₊/r';
        el('text', { x: b.x0, y: b.y1 + 78, class: 'ka-end' }, g).textContent = '𝓘⁺';
        el('text', { x: b.x1, y: b.y1 + 78, class: 'ka-end' }, g).textContent = 'ℋ⁺';
      }
      if (o.left && o.y !== false) el('text', { x: b.x0 - 60, y: (b.y0 + b.y1) / 2, class: 'jf-lab', transform: 'rotate(-90 ' + (b.x0 - 60) + ' ' + (b.y0 + b.y1) / 2 + ')' }, g).textContent = 'cos θ';
    }
    var G = {};
    function build() {
      built = true; NS_ = D.NS; NX = D.x.length;
      svg.innerHTML = '';
      // ---- stage 0: the separated functions
      var g0 = G.s0 = el('g', { class: 'ka-g' }, svg);
      [[RAD, 'radial f(σ)'], [ANG, 'angular χ₁, χ₂']].forEach(function (p, k) {
        var b = p[0], X = k ? function (x) { return b.x0 + (x + 1) / 2 * (b.x1 - b.x0); } : function (s) { return b.x0 + s * (b.x1 - b.x0); };
        var Yv = function (v) { return (b.y0 + b.y1) / 2 - v * (b.y1 - b.y0) / 2.4; };
        jframe(g0, {
          x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1,
          xt: (k ? [-1, 0, 1] : [0, 0.5, 1]).map(function (v) { return [v, X(v), k ? (v < 0 ? '−1' : String(v)) : String(v)]; }),
          yt: [-1, 0, 1].map(function (v) { return [v, Yv(v), k ? null : (v < 0 ? '−1' : String(v))]; }),
          minor: { x: (k ? [-0.5, 0.5] : [0.25, 0.75]).map(X), y: [-0.5, 0.5].map(Yv) }
        });
        el('text', { x: b.x0, y: b.y0 - 16, class: 'ka-lab' }, g0).textContent = p[1];
        el('text', { x: (b.x0 + b.x1) / 2, y: b.y1 + 78, class: 'jf-lab' }, g0).textContent = k ? 'cos θ' : 'σ = r₊/r';
        if (!k) {
          el('text', { x: b.x0, y: b.y1 + 78, class: 'ka-end' }, g0).textContent = '𝓘⁺';
          el('text', { x: b.x1, y: b.y1 + 78, class: 'ka-end' }, g0).textContent = 'ℋ⁺';
        }
        b.X = X; b.Y = Yv;
      });
      G.rEnv = [el('path', { class: 'ka-env' }, g0), el('path', { class: 'ka-env' }, g0)];
      G.rRe = el('path', { class: 'ka-curve ka-cb' }, g0);
      G.a1 = el('path', { class: 'ka-curve ka-cb' }, g0); G.a2 = el('path', { class: 'ka-curve ka-cr' }, g0);
      el('text', { x: ANG.x1 - 100, y: ANG.y0 - 16, class: 'ka-key ka-kb' }, g0).textContent = 'Re χ₁';
      el('text', { x: ANG.x1, y: ANG.y0 - 16, class: 'ka-key ka-kr' }, g0).textContent = 'Re χ₂';
      // the root-finder in the complex omega plane (joint Newton on f, chi, omega, lambda)
      var PX = function (v) { return PL.x0 + (v - PRE[0]) / (PRE[1] - PRE[0]) * (PL.x1 - PL.x0); };
      var PY = function (v) { return PL.y1 - (v - PIM[0]) / (PIM[1] - PIM[0]) * (PL.y1 - PL.y0); };
      jframe(g0, {
        x0: PL.x0, x1: PL.x1, y0: PL.y0, y1: PL.y1, big: 10,
        xt: [0.45, 0.5, 0.55, 0.6].map(function (v) { return [v, PX(v), v.toFixed(2)]; }),
        yt: [0, 0.05, 0.1].map(function (v) { return [v, PY(v), v.toFixed(2)]; }),
        minor: { x: range(0.41, 0.62, 0.01).map(PX), y: range(0.01, 0.12, 0.01).map(PY) }
      });
      el('text', { x: (PL.x0 + PL.x1) / 2, y: PL.y1 + 76, class: 'jf-lab' }, g0).textContent = 'Re Mω';
      el('text', { x: PL.x0 - 92, y: (PL.y0 + PL.y1) / 2, class: 'jf-lab', transform: 'rotate(-90 ' + (PL.x0 - 92) + ' ' + (PL.y0 + PL.y1) / 2 + ')' }, g0).textContent = '−Im Mω';
      var wt = [SP.w[0], -SP.w[1]], it = [], z = [0.44, 0.02];
      for (var q = 0; q < 8; q++) {
        it.push(z.slice());
        var dx = wt[0] - z[0], dy = wt[1] - z[1];
        z = [wt[0] - 0.45 * (dx * Math.cos(0.9) - dy * Math.sin(0.9)), wt[1] - 0.45 * (dx * Math.sin(0.9) + dy * Math.cos(0.9))];
      }
      G.iter = it.map(function (p, k) {
        return [el('circle', { cx: PX(p[0]), cy: PY(p[1]), r: 6, class: 'ka-it' }, g0),
                k ? el('line', { x1: PX(it[k - 1][0]), y1: PY(it[k - 1][1]), x2: PX(p[0]), y2: PY(p[1]), class: 'ka-itl' }, g0) : null];
      });
      G.root = el('path', { transform: 'translate(' + PX(wt[0]) + ',' + PY(wt[1]) + ') scale(1.2)', d: 'M0 -13 L3.8 -4 L13 -4 L5.6 2 L8.2 12 L0 6 L-8.2 12 L-5.6 2 L-13 -4 L-3.8 -4 Z', class: 'ka-root' }, g0);
      G.NIT = it.length;
      // ---- stage 1: four components
      G.s1 = el('g', { class: 'ka-g' }, svg);
      SMALL.forEach(function (b, k) { sframe(G.s1, b, { label: LAB[COMPS[k]], bottom: k >= 2, left: k % 2 === 0 }); });
      G.sweep = el('line', { y1: SMALL[0].y0, y2: SMALL[2].y1, class: 'ka-sweep' }, svg);
      // ---- stage 2: the gauge
      G.s2 = el('g', { class: 'ka-g' }, svg);
      var REG = [[0, 0.25, 'AF-IRG'], [0.25, 0.75, 'cut'], [0.75, 1, 'IRG']];
      REG.forEach(function (r, k) {
        var x0 = GAUGE.x0 + r[0] * (GAUGE.x1 - GAUGE.x0), x1 = GAUGE.x0 + r[1] * (GAUGE.x1 - GAUGE.x0);
        el('rect', { x: x0, y: GAUGE.y0 - 46, width: x1 - x0, height: 34, class: 'ka-reg ka-reg' + k }, G.s2);
        el('text', { x: (x0 + x1) / 2, y: GAUGE.y0 - 21, class: 'ka-regt' }, G.s2).textContent = r[2];
        if (k) el('line', { x1: x0, x2: x0, y1: GAUGE.y0, y2: GAUGE.y1, class: 'ka-regl' }, G.s2);
        if (k) el('line', { x1: STRIP.x0 + r[0] * (STRIP.x1 - STRIP.x0), x2: STRIP.x0 + r[0] * (STRIP.x1 - STRIP.x0), y1: STRIP.y0, y2: STRIP.y1, class: 'ka-regl' }, G.s2);
      });
      sframe(G.s2, GAUGE, { label: sub('h', 'nn'), bottom: false, left: true, inside: true });
      var sx = function (s) { return STRIP.x0 + s * (STRIP.x1 - STRIP.x0); }, syv = function (v) { return STRIP.y1 - v * (STRIP.y1 - STRIP.y0) / 1.1; };
      jframe(G.s2, {
        x0: STRIP.x0, x1: STRIP.x1, y0: STRIP.y0, y1: STRIP.y1, big: 10,
        xt: [[0, sx(0), '0'], [0.5, sx(0.5), '0.5'], [1, sx(1), '1']], yt: [[0, syv(0), '0'], [1, syv(1), '1']],
        minor: { x: [0.25, 0.75].map(sx), y: [0.5].map(syv) }
      });
      el('text', { x: (STRIP.x0 + STRIP.x1) / 2, y: STRIP.y1 + 78, class: 'jf-lab' }, G.s2).textContent = 'σ = r₊/r';
      el('text', { x: STRIP.x0, y: STRIP.y1 + 78, class: 'ka-end' }, G.s2).textContent = '𝓘⁺';
      el('text', { x: STRIP.x1, y: STRIP.y1 + 78, class: 'ka-end' }, G.s2).textContent = 'ℋ⁺';
      el('text', { x: STRIP.x1 - 14, y: STRIP.y0 + 30, class: 'ka-lab ka-sm ka-rt' }, G.s2).innerHTML = '|' + sub('h', 'nn') + '| at cos θ = 0';
      var j0 = 0; D.x.forEach(function (x, j) { if (Math.abs(x) < Math.abs(D.x[j0])) j0 = j; });
      var Z = D.zoom, irgL = '', cutL = '';
      G.eqIrg = []; G.eqGl = [];
      for (var i = 0; i < NS_; i++) {
        var pi = Z.irg[i * NX + j0], pg = Z.glued[i * NX + j0];
        G.eqIrg.push(Math.hypot(pi[0], pi[1])); G.eqGl.push(Math.hypot(pg[0], pg[1]));
        irgL += (i ? 'L' : 'M') + sx(D.sigma[i]).toFixed(1) + ' ' + syv(G.eqIrg[i]).toFixed(1);
        cutL += (i ? 'L' : 'M') + sx(D.sigma[i]).toFixed(1) + ' ' + syv(Z.cut[i]).toFixed(1);
      }
      el('path', { d: irgL, class: 'ka-curve ka-ck ka-dash' }, G.s2);
      el('path', { d: cutL, class: 'ka-curve ka-cr ka-dot' }, G.s2);
      G.eqLine = el('path', { class: 'ka-curve ka-cb' }, G.s2);
      el('text', { x: sx(0.36), y: syv(0.75), class: 'ka-key ka-kr ka-start' }, G.s2).textContent = 'f';
      el('text', { x: sx(0.02), y: syv(G.eqIrg[0]) - 12, class: 'ka-key ka-start' }, G.s2).textContent = 'IRG';
      G.glLab = el('text', { x: sx(0.12), y: syv(0) - 12, class: 'ka-key ka-kb ka-start' }, G.s2); G.glLab.textContent = 'glued';
      // ---- stages 3-4: one big panel
      G.s34 = el('g', { class: 'ka-g' }, svg);
      sframe(G.s34, BIG, { label: null, bottom: true, left: true });
      G.biglab = el('text', { x: BIG.x0 + 18, y: BIG.y0 + 40, class: 'ka-lab ka-onf' }, G.s34);
      G.biglab.innerHTML = sub('h', 'nn') + ' × ' + sub('h', 'nn') + ' at 2ω';
      G.grid = el('g', { class: 'ka-grid' }, svg);
      var edges = [0, 0.2, 0.6, 1], NP = 10;
      G.patches = edges.slice(0, 3).map(function (e0, p) {
        var gg = el('g', { class: 'ka-patch' }, G.grid), e1 = edges[p + 1];
        el('rect', { x: BIG.x0 + e0 * (BIG.x1 - BIG.x0), y: BIG.y0, width: (e1 - e0) * (BIG.x1 - BIG.x0), height: BIG.y1 - BIG.y0, class: 'ka-pfill ka-pf' + p }, gg);
        for (var k = 0; k <= NP; k++) {
          var s = e0 + (e1 - e0) * (1 - Math.cos(Math.PI * k / NP)) / 2, xx = BIG.x0 + s * (BIG.x1 - BIG.x0);
          for (var q = 1; q <= 14; q++) {
            var xg = Math.cos(Math.PI * (q - 0.5) / 14), yy = BIG.y1 - (xg + 1) / 2 * (BIG.y1 - BIG.y0);
            el('circle', { cx: xx, cy: yy, r: 3.2, class: 'ka-node' }, gg);
          }
        }
        if (p) el('line', { x1: BIG.x0 + e0 * (BIG.x1 - BIG.x0), x2: BIG.x0 + e0 * (BIG.x1 - BIG.x0), y1: BIG.y0, y2: BIG.y1, class: 'ka-pedge' }, gg);
        return gg;
      });
      G.read = el('g', { class: 'ka-read' }, svg);
      el('line', { x1: BIG.x0, x2: BIG.x0, y1: BIG.y0, y2: BIG.y1, class: 'ka-readl' }, G.read);
      var rb = el('g', {}, G.read);
      el('rect', { x: BIG.x0 + 30, y: (BIG.y0 + BIG.y1) / 2 - 50, width: 330, height: 100, class: 'ka-rbox' }, rb);
      el('text', { x: BIG.x0 + 195, y: (BIG.y0 + BIG.y1) / 2 + 16, class: 'ka-rval' }, rb).textContent = '𝓡 ≈ 0.123';
    }
    function draw(t, now) {
      ctx.clearRect(0, 0, CW, CH);
      var u = (now - stepT) / 1000, w = D.w[0], ph = w * t * 6;
      var c1 = Math.cos(ph), s1 = Math.sin(ph), c2 = Math.cos(2 * ph), s2 = Math.sin(2 * ph);
      function re(v, i, j) { if (!v) return 0; var p = v[i * NX + j]; return p[0] * c1 + p[1] * s1; }
      G.s0.style.opacity = step === 0 ? 1 : 0;
      G.s1.style.opacity = step === 1 ? 1 : 0;
      G.s2.style.opacity = step === 2 ? 1 : 0;
      G.s34.style.opacity = step >= 3 ? 1 : 0;
      var late = step === 3 ? smooth((u - 2.0) / 0.6) : 0;
      G.biglab.style.opacity = step === 3 ? 1 - late : 0;
      G.grid.style.opacity = step === 3 ? 1 : 0;
      G.read.style.opacity = step === 3 ? smooth((u - 4.2) / 0.6) : 0;
      if (step === 0) {
        // the iterates land one by one; the profiles relax from a rough guess to the solution with them
        var itP = u / 0.45;
        G.iter.forEach(function (q, k) { var o = smooth((itP - k) / 0.6); q[0].style.opacity = o; if (q[1]) q[1].style.opacity = o; });
        var conv = smooth(itP / G.NIT), done = smooth((itP - G.NIT) / 1);
        G.root.style.opacity = done;
        slide.classList.toggle('ka-solved', done > 0.5);
        var dr = 1, F = SP.z1, mx = 0;
        F.forEach(function (p) { mx = Math.max(mx, Math.hypot(p[0], p[1])); });
        var dre = '', de1 = '', de2 = '', n = Math.max(2, Math.round(dr * F.length));
        for (var i = 0; i < n; i++) {
          var p0 = F[i], s = SP.sigma[i], dist = (1 - conv) * (0.7 * Math.sin(5 * s + 1) + 0.3), cs = Math.cos(dist), sn = Math.sin(dist);
          var p = [(p0[0] * cs - p0[1] * sn) * (1 + 0.5 * (1 - conv) * Math.cos(4 * s)), (p0[0] * sn + p0[1] * cs) * (1 + 0.5 * (1 - conv) * Math.cos(4 * s))];
          var m = Math.hypot(p[0], p[1]) / mx, v = (p[0] * c1 + p[1] * s1) / mx;
          var X = RAD.X(s).toFixed(1);
          dre += (i ? 'L' : 'M') + X + ' ' + RAD.Y(v).toFixed(1);
          de1 += (i ? 'L' : 'M') + X + ' ' + RAD.Y(m).toFixed(1); de2 += (i ? 'L' : 'M') + X + ' ' + RAD.Y(-m).toFixed(1);
        }
        G.rRe.setAttribute('d', dre); G.rEnv[0].setAttribute('d', de1); G.rEnv[1].setAttribute('d', de2);
        var da = 1, m1 = 0, m2 = 0, A1 = '', A2 = '', wob = 1 - conv;
        SP.chi1.forEach(function (p, k) { m1 = Math.max(m1, Math.abs(p[0])); m2 = Math.max(m2, Math.abs(SP.chi2[k][0])); });
        var na = Math.max(2, Math.round(da * SP.x.length));
        for (var k = 0; k < na; k++) {
          var X2 = ANG.X(SP.x[k]).toFixed(1);
          var gx = SP.x[k], f1 = 1 + 0.6 * wob * Math.sin(3 * gx + 0.5), f2 = 1 + 0.6 * wob * Math.cos(2.5 * gx);
          A1 += (k ? 'L' : 'M') + X2 + ' ' + ANG.Y(f1 * SP.chi1[k][0] / m1).toFixed(1);
          A2 += (k ? 'L' : 'M') + X2 + ' ' + ANG.Y(f2 * SP.chi2[k][0] / m2).toFixed(1);
        }
        G.a1.setAttribute('d', A1); G.a2.setAttribute('d', A2);
      }
      var sweepS = step === 1 ? Math.min(1, u / 2.6) : 1;
      G.sweep.style.opacity = step === 1 && sweepS < 1 ? 1 : 0;
      if (step === 1) {
        var xs = SMALL[0].x0 + (1 - sweepS) * 440; G.sweep.setAttribute('x1', xs); G.sweep.setAttribute('x2', xs);
        COMPS.forEach(function (cp, k) {
          var a = D.irg[cp];
          paintField(SMALL[k], function (i, j) { return D.sigma[i] < 1 - sweepS ? null : (a ? re(a, i, j) : 0); }, 1);
        });
      }
      if (step === 2) {
        var mg = smooth((u - 1.2) / 2.2), Z = D.zoom;
        paintField(GAUGE, function (i, j) { var p = Z.irg[i * NX + j], q = Z.glued[i * NX + j]; return lerp(p[0] * c1 + p[1] * s1, q[0] * c1 + q[1] * s1, mg); }, 1);
        var sx = function (s) { return STRIP.x0 + s * (STRIP.x1 - STRIP.x0); }, syv = function (v) { return STRIP.y1 - v * (STRIP.y1 - STRIP.y0) / 1.1; };
        var d = '';
        for (var i2 = 0; i2 < NS_; i2++) d += (i2 ? 'L' : 'M') + sx(D.sigma[i2]).toFixed(1) + ' ' + syv(lerp(G.eqIrg[i2], G.eqGl[i2], mg)).toFixed(1);
        G.eqLine.setAttribute('d', d);
        G.glLab.style.opacity = mg;
      }
      if (step >= 3) {
        var b = D.glued.h_nn, k3 = step === 3 ? smooth(u / 1.2) : 1;
        paintField(BIG, function (i, j) {
          var p = b[i * NX + j], r = p[0] * p[0] - p[1] * p[1], im = 2 * p[0] * p[1];
          return r * c2 + im * s2;
        }, (1 - 0.7 * late) * k3);
        G.patches.forEach(function (pg, k) { pg.style.opacity = smooth((u - 2.2 - 0.5 * k) / 0.6); });
      }
    }
    var lp = loop(function (t, now) { if (D && SP) { if (!built) build(); draw(t, now); } });
    fetch('figures/kn-recon.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) { D = d; });
    fetch('figures/kn-sep.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) { SP = d; });
    stepper(slide, 'kn-algo', {
      enter: function (dir, s) { step = s; stepT = dir > 0 ? performance.now() : -1e9; lp.start(); },
      leave: function () { lp.stop(); },
      step: function (s, fwd) { step = s; stepT = fwd ? performance.now() : -1e9; }
    });
  })();

})();
