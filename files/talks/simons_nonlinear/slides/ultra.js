// Extreme regimes: head-on collisions at gamma -> infinity (#ex-gamma) and the
// critical impact parameter (#ex-crit). Both carry the same plot: the fraction of
// the energy radiated, E_rad/E, against gamma (log axis, 1-30, plus a column at
// infinity).
//
// #ex-gamma, head-on only. Left, one picture per press, each a calculation:
//   0  the collision as gamma grows: each hole flattens by 1/gamma along its
//      motion and its field gathers into a plane shock (Aichelburg-Sexl);
//   1  point particle: E << M falls into a hole; linear in E/M, extrapolated
//      to equal masses: 13.3% (Cardoso & Lemos 2002). Below it, their spectrum
//      draws in: per multipole flat at the ZFL, (dE_l/dw)_0 = 0.265, 0.075,
//      0.032, 0.0166 E^2 for l = 2..5 (their Table 1), cut off at the
//      fundamental QNM w_l (Schwarzschild: 0.3737, 0.5994, 0.8092, 1.0123);
//      above it dE/dw ~ e^{-27 alpha w M} (their fit), drawn as a logistic
//      step of that width: schematic past w_l;
//   2  colliding shocks in a boosted frame, one strong (nu), one weak (lambda),
//      expanded in lambda/nu: 25% at first order, 16.3% at second (D'Eath &
//      Payne 1992; ansatz as in Herdeiro, Sampaio & Rebelo 1105.2298 Eqs 3, 20).
// Right: NR throughout (Sperhake+ 2008 ZFL fit, E_inf = 0.14 +- 0.03, solid
// where they have runs, gamma <= 2.93; East & Pretorius 2013 fluid stars,
// 16 +- 2% at gamma 8-12); each press adds its number; press 2 also the
// Penrose bound 29.3%.
//
// #ex-crit. Left: exact null geodesics of Schwarzschild (M = 1),
//   u'' = 3 u^2 - u,  u = 1/r,  b_c = 3 sqrt 3,  b = b_c (1 +- delta),
// for delta = 10^-1 ... 10^-7, alternately scattering and plunging; the orbit
// count near the light ring grows like (1/2 pi) log(1/delta). Below it, what
// each orbit radiates (perturbation theory): a photon on the light ring,
// Edot_l -> 0.0637 E^2/(M^2 l) (Barausse 2610.12082 Eq. 13; as much into the
// hole), so sum_l diverges logarithmically; a massive particle at
// r0 = 3M(1+eps), gamma^2 ~ 1/(9 eps), cuts off at l ~ gamma^2, drawn as
// e^{-pi l/(6 gamma^2)} (the WKB c1 = pi/6 quoted in Barausse+ 2106.09721,
// whose fit is c1 = 0.42), while gamma sweeps 2 -> 40. Press 3: two
// particles on mirror orbits, with "?" where their radiation might focus.
// Right: the head-on curve (b = 0) and, digitized from Zhu, Pretorius & Stone
// 2604.26253 Fig. 5 (approximate), the merger threshold (b = b_c) and the
// maximum radiation (b ~ 1.1 b_c). Press 2: all the kinetic energy, 1 - 1/gamma.
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function smooth(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
  function sub(t, a, b) { t.textContent = a; el('tspan', { dy: 8, 'font-size': 18 }, t).textContent = b; return t; }

  function fZFL(g, Einf) {                  // Sperhake+ 0806.1738 Eq. (3)
    if (g < 1.0001) return 0;
    var s = Math.sqrt(g * g - 1);
    return Einf * ((1 + 2 * g * g) / (2 * g * g) + (1 - 4 * g * g) * Math.log(g + s) / (2 * g * g * g * s));
  }

  // the shared plot: E_rad/E against gamma
  function Plot(svg, YM, ystep) {
    var P = { X0: 1010, X1: 1680, XI: 1775, Y0: 780, Y1: 300 };
    P.xg = function (g) { return P.X0 + (P.X1 - P.X0) * Math.log10(g) / Math.log10(30); };
    P.yf = function (f) { return P.Y0 - (P.Y0 - P.Y1) * f / YM; };
    var ax = el('g', {}, svg);
    for (var f = ystep; f <= YM + 1e-9; f += ystep) el('line', { x1: P.X0, x2: P.XI + 40, y1: P.yf(f), y2: P.yf(f), class: 'ur-grid' }, ax);
    el('path', { d: 'M' + P.X1 + ' ' + P.Y1 + 'V' + P.Y0 + 'H' + P.X0 + 'V' + P.Y1 + 'Z', class: 'ur-frame' }, ax);
    el('path', { d: 'M' + (P.XI - 40) + ' ' + P.Y1 + 'V' + P.Y0 + 'H' + (P.XI + 40) + 'V' + P.Y1 + 'Z', class: 'ur-frame' }, ax);
    [1, 2, 5, 10, 30].forEach(function (g) {
      el('line', { x1: P.xg(g), x2: P.xg(g), y1: P.Y0, y2: P.Y0 - 12, class: 'ur-tk' }, ax);
      el('text', { x: P.xg(g), y: P.Y0 + 36, class: 'ur-tx', 'text-anchor': 'middle' }, ax).textContent = String(g);
    });
    el('text', { x: P.XI, y: P.Y0 + 36, class: 'ur-tx', 'text-anchor': 'middle' }, ax).textContent = '∞';
    el('text', { x: (P.X0 + P.X1) / 2, y: P.Y0 + 72, class: 'ur-tx ur-it', 'text-anchor': 'middle' }, ax).textContent = 'γ';
    for (f = 0; f <= YM + 1e-9; f += ystep)
      el('text', { x: P.X0 - 14, y: P.yf(f) + 9, class: 'ur-tx', 'text-anchor': 'end' }, ax).textContent = Math.round(100 * f) + '%';
    var yl = sub(el('text', { x: P.X0 - 14, y: P.Y1 - 22, class: 'ur-tx ur-it' }, ax), 'E', 'rad');
    el('tspan', { dy: -8 }, yl).textContent = ' / E';
    P.curve = function (Einf, g0, g1) {
      var Q = [];
      for (var lg = Math.log10(g0); lg <= Math.log10(g1) + 1e-9; lg += 0.01) Q.push(P.xg(Math.pow(10, lg)).toFixed(1) + ' ' + P.yf(fZFL(Math.pow(10, lg), Einf)).toFixed(1));
      return Q;
    };
    P.headon = function (g, band) {
      if (band) {
        var lo = P.curve(0.11, 1.0001, 30), hi = P.curve(0.17, 1.0001, 30);
        el('path', { d: 'M' + hi.join('L') + 'L' + lo.reverse().join('L') + 'Z', class: 'ur-band' }, g);
      }
      el('path', { d: 'M' + P.curve(0.14, 1.0001, 2.93).join('L'), class: 'ur-fit' }, g);
      el('path', { d: 'M' + P.curve(0.14, 2.93, 30).join('L'), class: 'ur-fit ur-ext' }, g);
      el('path', { d: 'M' + (P.XI - 12) + ' ' + P.yf(0.14) + 'H' + (P.XI + 12) + 'M' + P.XI + ' ' + P.yf(0.17) + 'V' + P.yf(0.11), class: 'ur-err' }, g);
      el('circle', { cx: P.XI, cy: P.yf(0.14), r: 7, class: 'ur-mk' }, g);
    };
    return P;
  }

  // ===== #ex-gamma ===========================================================
  (function () {
    var slide = document.getElementById('ex-gamma');
    if (!slide) return;
    var svg = slide.querySelector('.ur-svg');
    var P = Plot(svg, 0.32, 0.1), xg = P.xg, yf = P.yf, XI = P.XI, X1 = P.X1;
    var g0 = el('g', {}, svg);
    P.headon(g0, true);
    el('text', { x: xg(1.25), y: yf(0.125), class: 'ur-tx ur-in' }, g0).textContent = 'NR, black holes';
    el('path', { d: 'M' + xg(8) + ' ' + yf(0.16) + 'H' + xg(12) + 'M' + xg(9.8) + ' ' + yf(0.18) + 'V' + yf(0.14), class: 'ur-err' }, g0);
    el('rect', { x: xg(9.8) - 8, y: yf(0.16) - 8, width: 16, height: 16, class: 'ur-mk' }, g0);
    el('text', { x: xg(9.8), y: yf(0.18) - 14, class: 'ur-tx ur-in', 'text-anchor': 'middle' }, g0).textContent = 'NR, fluid stars';
    var g1 = el('g', { class: 'ur-g ur-g1' }, svg);
    el('circle', { cx: XI + 14, cy: yf(0.133), r: 9, class: 'ur-mk ur-pt' }, g1);
    el('text', { x: X1 - 14, y: yf(0.06), class: 'ur-tx ur-acc', 'text-anchor': 'end' }, g1).textContent = 'point particle, 13%';
    el('path', { d: 'M' + (X1 - 10) + ' ' + (yf(0.06) - 8) + 'L' + (XI + 6) + ' ' + (yf(0.133) + 8), class: 'ur-arr' }, g1);
    var g2 = el('g', { class: 'ur-g ur-g2' }, svg);
    el('line', { x1: P.X0, x2: XI + 40, y1: yf(0.293), y2: yf(0.293), class: 'ur-pen' }, g2);
    el('text', { x: P.X0 + 14, y: yf(0.293) - 14, class: 'ur-tx ur-mut' }, g2).textContent = 'Penrose bound';
    el('circle', { cx: XI + 14, cy: yf(0.25), r: 9, class: 'ur-mk ur-open' }, g2);
    el('path', { d: 'M' + (XI + 14) + ' ' + (yf(0.25) + 12) + 'V' + (yf(0.163) - 16) + 'm-6 -8l6 8l6 -8', class: 'ur-arr' }, g2);
    el('path', { d: 'M' + (XI + 14) + ' ' + (yf(0.163) - 12) + 'l12 12l-12 12l-12 -12Z', class: 'ur-mk ur-pt' }, g2);
    el('text', { x: X1 - 14, y: yf(0.25) + 9, class: 'ur-tx ur-acc', 'text-anchor': 'end' }, g2).textContent = 'shocks: 25% → 16.3% (2nd order)';

    // left pictures
    var CX = 460, CY = 480;
    var k0 = el('g', { class: 'ur-k ur-k0' }, svg), k1 = el('g', { class: 'ur-k ur-k1' }, svg), k2 = el('g', { class: 'ur-k ur-k2' }, svg);
    // 0: collision as gamma grows
    el('line', { x1: 80, y1: CY, x2: 840, y2: CY, class: 'ur-ax' }, k0);
    var A = [0, 1].map(function () { return { sh: el('line', { class: 'ur-shock' }, k0), h: el('ellipse', { class: 'ur-hole' }, k0) }; });
    var fin0 = el('circle', { cx: CX, cy: CY, r: 0, class: 'ur-hole' }, k0), sh0 = el('circle', { cx: CX, cy: CY, class: 'ur-shell' }, k0);
    var gl = el('text', { x: CX, y: 300, class: 'ur-gam', 'text-anchor': 'middle' }, k0);
    // 1: point particle into a hole
    var BH1 = 540, CY1 = 350, RH1 = 66;
    el('line', { x1: 80, y1: CY1, x2: 840, y2: CY1, class: 'ur-ax' }, k1);
    el('circle', { cx: BH1, cy: CY1, r: RH1, class: 'ur-hole' }, k1);
    var tr1 = el('line', { class: 'ur-shock', 'stroke-width': 4 }, k1), pp = el('circle', { r: 9, class: 'ur-mk ur-pt' }, k1);
    var sh1 = el('circle', { cx: BH1, cy: CY1, class: 'ur-shell' }, k1);
    el('text', { x: BH1 + RH1 + 30, y: CY1 + RH1 + 10, class: 'ur-lab' }, k1).textContent = 'M';
    // the spectrum, per multipole (Cardoso & Lemos): flat at the ZFL up to the QNM frequency
    var SB = { x0: 130, x1: 450, y0: 475, y1: 745 }, LY = [Math.log10(0.006), Math.log10(0.5)];
    var sw = function (w) { return SB.x0 + (SB.x1 - SB.x0) * w / 1.4; };
    var sv = function (v) { return SB.y1 - (SB.y1 - SB.y0) * (Math.log10(v) - LY[0]) / (LY[1] - LY[0]); };
    el('path', { d: 'M' + SB.x0 + ' ' + SB.y0 + 'V' + SB.y1 + 'H' + SB.x1, class: 'ur-frame' }, k1);
    [0, 0.5, 1].forEach(function (w) {
      el('line', { x1: sw(w), x2: sw(w), y1: SB.y1, y2: SB.y1 - 9, class: 'ur-tk' }, k1);
      el('text', { x: sw(w), y: SB.y1 + 30, class: 'ur-tx ur-sm', 'text-anchor': 'middle' }, k1).textContent = String(w);
    });
    [[0.01, '10⁻²'], [0.1, '10⁻¹']].forEach(function (q) {
      el('line', { x1: SB.x0, x2: SB.x0 + 9, y1: sv(q[0]), y2: sv(q[0]), class: 'ur-tk' }, k1);
      el('text', { x: SB.x0 - 10, y: sv(q[0]) + 8, class: 'ur-tx ur-sm', 'text-anchor': 'end' }, k1).textContent = q[1];
    });
    el('text', { x: SB.x1, y: SB.y1 + 30, class: 'ur-tx ur-it ur-sm', 'text-anchor': 'end' }, k1).textContent = 'Mω';
    var dl = sub(el('text', { x: SB.x0 + 14, y: SB.y0 - 8, class: 'ur-tx ur-it ur-sm' }, k1), 'dE', 'ℓ');
    el('tspan', { dy: -8 }, dl).textContent = ' / dω';
    var CL = [[2, 0.265, 0.3737], [3, 0.075, 0.5994], [4, 0.032, 0.8092], [5, 0.0166, 1.0123]];
    var spec = CL.map(function (c) {
      var q = el('line', { x1: sw(c[2]), x2: sw(c[2]), y1: SB.y1, y2: sv(c[1]), class: 'ur-wq' }, k1);
      var lab = el('text', { x: sw(c[2]) + 6, y: sv(c[1]) - 8, class: 'ur-tx ur-in ur-sm' }, k1); lab.textContent = 'ℓ = ' + c[0];
      return { c: c, p: el('path', { class: 'ur-spec' }, k1), q: q, lab: lab };
    });
    function drawSpec(prog) {
      spec.forEach(function (S, k) {
        var pk = smooth(prog * 1.6 - 0.2 * k), wm = 1.4 * pk, d = '';
        for (var w = 0; w <= wm + 1e-9; w += 0.01) {
          var v = S.c[1] / (1 + Math.exp(27 * (w - S.c[2])));
          if (v < 0.0062) break;
          d += (d ? 'L' : 'M') + sw(w).toFixed(1) + ' ' + sv(v).toFixed(1);
        }
        S.p.setAttribute('d', d);
        var o = smooth((wm - S.c[2]) / 0.15); S.q.style.opacity = 0.8 * o; S.lab.style.opacity = o;
      });
    }
    var el1 = el('text', { class: 'ur-lab' }, k1); el1.textContent = 'E';
    // 2: colliding shocks, boosted frame
    var cur = el('rect', { y: 250, height: 290, class: 'ur-curved' }, k2);
    var sS = el('line', { y1: 250, y2: 540, class: 'ur-shock', 'stroke-width': 12 }, k2);
    var sW = el('line', { y1: 250, y2: 540, class: 'ur-shock', 'stroke-width': 3 }, k2);
    var lS = el('text', { y: 236, class: 'ur-lab' }, k2); lS.textContent = 'ν';
    var lW = el('text', { y: 236, class: 'ur-lab' }, k2); lW.textContent = 'λ';
    var lC = el('text', { x: CX, y: 580, class: 'ur-lab ur-mut' }, k2); lC.textContent = 'h⁽¹⁾ + h⁽²⁾ + …';

    var raf = null, t0 = 0, step = 0;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var t = (now - t0) / 1000;
      if (step === 0) {
        var T = 6.5, tc = t % T, TA = 3.4, a = Math.min(1, tc / TA), gam = 1 + 11 * a * a, R = 46;
        A.forEach(function (H, n) {
          var x = CX + (n ? 1 : -1) * (330 * (1 - a) + R / gam);
          H.h.setAttribute('cx', x.toFixed(1)); H.h.setAttribute('cy', CY);
          H.h.setAttribute('rx', Math.max(2.5, R / gam).toFixed(1)); H.h.setAttribute('ry', R);
          var L = R * (1 + 1.1 * Math.log(gam));
          H.sh.setAttribute('x1', x.toFixed(1)); H.sh.setAttribute('x2', x.toFixed(1));
          H.sh.setAttribute('y1', (CY - L).toFixed(1)); H.sh.setAttribute('y2', (CY + L).toFixed(1));
          H.sh.setAttribute('stroke-width', 4); H.sh.style.opacity = (tc < TA ? 0.9 * (1 - 1 / gam) : 0).toFixed(2);
          H.h.style.opacity = tc < TA ? 1 : 0;
        });
        var after = tc - TA;
        fin0.setAttribute('r', after > 0 ? (80 * smooth(after / 0.3)).toFixed(1) : 0);
        sh0.setAttribute('r', after > 0 && after < 1.1 ? (80 + 260 * after).toFixed(1) : 0);
        sh0.style.opacity = after > 0 ? Math.max(0, 1 - after / 1.1).toFixed(2) : 0;
        gl.textContent = 'γ = ' + (tc < TA ? gam.toFixed(1) : '12');
      } else if (step === 1) {
        var T1 = 3.6, t1 = t % T1, xp = 100 + 300 * t1, hit = BH1 - RH1;
        var on = xp < hit;
        pp.setAttribute('cx', Math.min(xp, hit)); pp.setAttribute('cy', CY1); pp.style.opacity = on ? 1 : 0;
        tr1.setAttribute('x1', Math.max(80, Math.min(xp, hit) - 90)); tr1.setAttribute('x2', Math.min(xp, hit));
        tr1.setAttribute('y1', CY1); tr1.setAttribute('y2', CY1); tr1.style.opacity = on ? 0.6 : 0;
        el1.setAttribute('x', Math.min(xp, hit)); el1.setAttribute('y', CY1 - 24); el1.style.opacity = on ? 1 : 0;
        var af = (xp - hit) / 300;
        sh1.setAttribute('r', af > 0 && af < 0.9 ? (RH1 + 150 * af).toFixed(1) : 0);
        drawSpec(Math.max(0, (t - 1.3) / 2.2));     // once, after the first plunge
        sh1.style.opacity = af > 0 ? Math.max(0, 1 - af / 0.9).toFixed(2) : 0;
      } else {
        var T2 = 4.5, t2 = t % T2, xs = 140 + 220 * t2, xw = 780 - 220 * t2, cross = xs > xw;
        sS.setAttribute('x1', xs); sS.setAttribute('x2', xs); sW.setAttribute('x1', xw); sW.setAttribute('x2', xw);
        lS.setAttribute('x', xs); lW.setAttribute('x', xw);
        cur.setAttribute('x', Math.min(xs, xw)); cur.setAttribute('width', cross ? xs - xw : 0);
        lC.style.opacity = cross ? 1 : 0;
        var vis = xs < 860 || xw > 60; sS.style.opacity = xs < 880 ? 1 : 0; sW.style.opacity = xw > 40 ? 1 : 0;
      }
    }
    function setStep(s) { step = s; slide.classList.toggle('ur-on1', s >= 1); slide.classList.toggle('ur-on2', s >= 2); t0 = performance.now(); }
    Deck.on('ex-gamma', {
      enter: function (sl) { setStep(+sl.dataset.s || 0); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
      leave: function () { cancelAnimationFrame(raf); raf = null; }
    });
    new MutationObserver(function () { setStep(+slide.dataset.s || 0); })
      .observe(slide, { attributes: true, attributeFilter: ['data-s'] });
  })();

  // ===== #ex-crit: the extended plot ==========================================
  // [gamma, E_rad/E, error], digitized from Zhu, Pretorius & Stone 2604.26253 Fig. 5
  var ZMAX = [[1.45, .331, .01], [1.72, .379, .02], [1.98, .406, .025], [2.23, .423, .03], [2.48, .434, .035], [2.73, .456, .04],
              [2.98, .467, .045], [3.21, .467, .045], [3.45, .475, .05], [3.67, .502, .05], [3.90, .530, .055], [4.12, .556, .055],
              [4.41, .588, .06], [4.63, .616, .06], [4.84, .640, .06], [5.05, .664, .06]];
  var ZTHR = [[1.45, .305, .01], [1.72, .364, .02], [1.98, .406, .025], [2.23, .420, .03], [2.48, .426, .035], [2.73, .456, .04],
              [2.98, .467, .045], [3.21, .467, .045], [3.45, .455, .05], [3.67, .485, .05], [3.90, .492, .055], [4.12, .472, .055],
              [4.41, .458, .06], [4.63, .428, .06], [4.84, .537, .06], [5.05, .579, .06]];
  // [gamma, E_rad/E, error]: Sperhake+ maximum radiation near b_c, nonspinning
  var SPH = [[1.22, 0.899 * 0.179, 0], [1.88, 0.637 * 0.468, 0], [2.49, 0.574 * 0.598, 0], [2.933, 0.35, 0.05]];
  (function () {
    var slide = document.getElementById('ex-crit');
    if (!slide) return;
    var svg = slide.querySelector('.cr-svg');
    var P = Plot(svg, 1.0, 0.2), xg = P.xg, yf = P.yf;
    var g0 = el('g', {}, svg);
    P.headon(g0, false);
    el('text', { x: xg(12), y: yf(0.14) + 40, class: 'ur-tx ur-in', 'text-anchor': 'middle' }, g0).textContent = 'b = 0';
    var g1 = el('g', { class: 'cr-g cr-g1' }, svg);
    [[ZTHR, 'cr-zt'], [ZMAX, 'cr-zm']].forEach(function (D) {
      el('path', { d: 'M' + D[0].map(function (p) { return xg(p[0]).toFixed(1) + ' ' + yf(p[1]).toFixed(1); }).join('L'), class: 'cr-zl ' + D[1] }, g1);
      D[0].forEach(function (p) {
        el('path', { d: 'M' + xg(p[0]).toFixed(1) + ' ' + yf(p[1] + p[2]).toFixed(1) + 'V' + yf(p[1] - p[2]).toFixed(1), class: 'cr-ze ' + D[1] }, g1);
        el('circle', { cx: xg(p[0]), cy: yf(p[1]), r: 6, class: D[1] }, g1);
      });
    });
    // Sperhake+ maximum radiation, nonspinning: 1211.6114 Table I (E_rad/K x K/M) and 0907.1252 (v = 0.94)
    SPH.forEach(function (p) {
      if (p[2]) el('path', { d: 'M' + xg(p[0]).toFixed(1) + ' ' + yf(p[1] + p[2]).toFixed(1) + 'V' + yf(p[1] - p[2]).toFixed(1), class: 'cr-ze cr-zm' }, g1);
      el('rect', { x: xg(p[0]) - 9, y: yf(p[1]) - 9, width: 18, height: 18, class: 'cr-sq' }, g1);
    });
    // Healy, Ciarfella & Lousto 2410.20239: maximum over b and gamma v (nonspinning), 0.32 +- 0.02 at
    // b = 1.35 M, gamma v = 1.9, i.e. gamma = sqrt(1 + 1.9^2) ~ 2.15 (their gamma v = p/m_H)
    var HX = xg(2.15), HY = yf(0.32);
    el('path', { d: 'M' + HX + ' ' + yf(0.34) + 'V' + yf(0.30), class: 'cr-ze cr-zm' }, g1);
    el('path', { d: 'M' + HX + ' ' + (HY - 12) + 'l11 19h-22Z', class: 'cr-sq' }, g1);
    var KX = xg(8.5), KY = yf(0.40);
    el('circle', { cx: KX, cy: KY - 8, r: 6, class: 'cr-key' }, g1);
    el('text', { x: KX + 18, y: KY, class: 'ur-tx' }, g1).textContent = 'Zhu+ 2026';
    el('rect', { x: KX - 8, y: KY + 30, width: 16, height: 16, class: 'cr-key cr-keysq' }, g1);
    el('text', { x: KX + 18, y: KY + 46, class: 'ur-tx' }, g1).textContent = 'Sperhake+ 2009, 2013';
    el('path', { d: 'M' + KX + ' ' + (KY + 78) + 'l9 16h-18Z', class: 'cr-key cr-keysq' }, g1);
    el('text', { x: KX + 18, y: KY + 92, class: 'ur-tx' }, g1).textContent = 'Healy+ 2024';
    sub(el('text', { x: xg(5.8), y: yf(0.70), class: 'ur-tx ur-m' }, g1), 'maximum, b ≈ 1.1 b', 'c');
    sub(el('text', { x: xg(5.8), y: yf(0.50), class: 'ur-tx ur-c' }, g1), 'threshold, b = b', 'c');
    var g2 = el('g', { class: 'cr-g cr-g2' }, svg), K = [];
    for (var lg = 0; lg <= Math.log10(30) + 1e-9; lg += 0.01) { var g = Math.pow(10, lg); K.push(xg(g).toFixed(1) + ' ' + yf(1 - 1 / g).toFixed(1)); }
    el('path', { d: 'M' + K.join('L'), class: 'cr-ke' }, g2);
    el('text', { x: xg(1.7), y: yf(0.86), class: 'ur-tx' }, g2).textContent = 'all kinetic energy?';
    el('text', { x: P.XI, y: yf(1.0) + 10, class: 'ur-tx', 'text-anchor': 'middle' }, g2).textContent = '?';
  })();

  // ===== #ex-crit ============================================================
  (function () {
    var slide = document.getElementById('ex-crit');
    if (!slide) return;
    var svg = slide.querySelector('.cr-svg'), rd = slide.querySelector('.cr-d'), rn = slide.querySelector('.cr-n');
    var CX = 300, CY = 390, S = 22, BC = 3 * Math.sqrt(3), RMAX = 11.5;
    // a null geodesic from infinity: returns screen points and, per point, r and phi
    function geodesic(b) {
      var u = 0, du = 1 / b, ph = 0, h = 0.004, P = [];
      function f(u) { return 3 * u * u - u; }
      for (var k = 0; k < 40000; k++) {
        var r = u > 1e-9 ? 1 / u : 1e9;
        if (r < RMAX) P.push({ x: CX - S * r * Math.cos(ph), y: CY - S * r * Math.sin(ph), r: r, ph: ph });
        if (u > 0.5 || (u < 1 / RMAX && du < 0 && P.length)) break;
        // RK4 on (u, du)
        var k1u = du, k1v = f(u), k2u = du + h / 2 * k1v, k2v = f(u + h / 2 * k1u),
            k3u = du + h / 2 * k2v, k3v = f(u + h / 2 * k2u), k4u = du + h * k3v, k4v = f(u + h * k3u);
        u += h / 6 * (k1u + 2 * k2u + 2 * k3u + k4u); du += h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v); ph += h;
      }
      var s = 0;
      P.forEach(function (p, i) { if (i) s += Math.hypot(p.x - P[i - 1].x, p.y - P[i - 1].y); p.s = s; });
      return P;
    }
    var RUNS = [[1, +1], [2, -1], [3, +1], [5, -1], [7, +1]].map(function (R) {
      var P = geodesic(BC * (1 + R[1] * Math.pow(10, -R[0])));
      return { n: R[0], sg: R[1], P: P };
    });
    el('circle', { cx: CX, cy: CY, r: 3 * S, class: 'cr-lr' }, svg);
    var hole = el('circle', { cx: CX, cy: CY, r: 2 * S, class: 'cr-hole' }, svg);
    var lrl = el('text', { x: CX + 3 * S * 0.75 + 8, y: CY - 3 * S * 0.75 - 6, class: 'cr-lab' }, svg); lrl.textContent = 'light ring';
    var waves = el('g', {}, svg), path = el('path', { class: 'cr-path' }, svg), path2 = el('path', { class: 'cr-path' }, svg);
    var dot = el('circle', { r: 10, class: 'cr-p' }, svg), dot2 = el('circle', { r: 10, class: 'cr-p' }, svg);
    var qs = [0, 1, 2].map(function () { var g = el('g', {}, svg); el('circle', { r: 24, class: 'cr-q' }, g); el('text', { y: 9, class: 'cr-qt' }, g).textContent = '?'; return g; });
    var ring = [];
    for (var k = 0; k < 40; k++) ring.push({ e: el('circle', { class: 'cr-gw' }, waves), on: false });
    // what one orbit radiates, per multipole: a photon (1/l, no cut-off) and a massive particle (cut off at l ~ gamma^2)
    var IB = { x0: 130, x1: 450, y0: 620, y1: 850 }, LX = [Math.log10(2), 3], LY = [-5, Math.log10(0.05)];
    var ix = function (l) { return IB.x0 + (IB.x1 - IB.x0) * (Math.log10(l) - LX[0]) / (LX[1] - LX[0]); };
    var iy = function (v) { return IB.y1 - (IB.y1 - IB.y0) * (Math.log10(v) - LY[0]) / (LY[1] - LY[0]); };
    var gi = el('g', {}, svg);
    el('path', { d: 'M' + IB.x0 + ' ' + IB.y0 + 'V' + IB.y1 + 'H' + IB.x1, class: 'ur-frame' }, gi);
    [[10, '10'], [100, '100'], [1000, '1000']].forEach(function (q) {
      el('line', { x1: ix(q[0]), x2: ix(q[0]), y1: IB.y1, y2: IB.y1 - 9, class: 'ur-tk' }, gi);
      el('text', { x: ix(q[0]), y: IB.y1 + 30, class: 'ur-tx ur-sm', 'text-anchor': 'middle' }, gi).textContent = q[1];
    });
    el('text', { x: IB.x1 + 14, y: IB.y1 + 8, class: 'ur-tx ur-it ur-sm' }, gi).textContent = 'ℓ';
    sub(el('text', { x: IB.x0 + 14, y: IB.y0 - 8, class: 'ur-tx ur-it ur-sm' }, gi), 'Ė', 'ℓ');
    var KAP = 0.0637, ph = '';
    for (var lg = LX[0]; lg <= LX[1] + 1e-9; lg += 0.02) { var l = Math.pow(10, lg); ph += (ph ? 'L' : 'M') + ix(l).toFixed(1) + ' ' + iy(KAP / l).toFixed(1); }
    var mfill = el('path', { class: 'cr-mfill' }, gi), mline = el('path', { class: 'cr-mline' }, gi);
    el('path', { d: ph, class: 'cr-photon' }, gi);
    el('text', { x: ix(30), y: iy(KAP / 30) - 14, class: 'ur-tx ur-sm' }, gi).textContent = 'photon';
    var gl = el('text', { x: IB.x1 - 4, y: IB.y0 + 10, class: 'ur-tx ur-in ur-sm', 'text-anchor': 'end' }, gi);
    el('text', { x: ix(2.4), y: IB.y1 - 14, class: 'ur-tx ur-in ur-sm' }, gi).textContent = 'massive';
    function drawMassive(t) {
      var u = (t % 7) / 6, g = 2 * Math.pow(20, Math.min(1, u)), g2 = g * g, d = '', pts = [];
      for (var lg = LX[0]; lg <= LX[1] + 1e-9; lg += 0.02) {
        var l = Math.pow(10, lg), v = KAP / l * Math.exp(-Math.PI * l / (6 * g2));
        if (v < 1e-5) break;
        pts.push(ix(l).toFixed(1) + ' ' + iy(v).toFixed(1));
      }
      mline.setAttribute('d', 'M' + pts.join('L'));
      mfill.setAttribute('d', 'M' + ix(2).toFixed(1) + ' ' + IB.y1 + 'L' + pts.join('L') + 'V' + IB.y1 + 'Z');
      gl.textContent = 'γ = ' + g.toFixed(0);
    }
    var V = 520, raf = null, t0 = 0, run = 0, tRun = 0, lastEmit = 0, two = false;
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var t = (now - t0) / 1000, R = RUNS[run];
      drawMassive(t);
      var P = R.P, L = P[P.length - 1].s;
      var tl = t - tRun, s = Math.min(L, V * tl), i = 0;
      while (i < P.length - 1 && P[i + 1].s <= s) i++;
      var p = P[i], pts = [];
      for (var k = 0; k <= i; k += 3) pts.push(P[k].x.toFixed(1) + ' ' + P[k].y.toFixed(1));
      pts.push(p.x.toFixed(1) + ' ' + p.y.toFixed(1));
      path.setAttribute('d', 'M' + pts.join('L'));
      dot.setAttribute('cx', p.x.toFixed(1)); dot.setAttribute('cy', p.y.toFixed(1));
      // second particle: point reflection through the centre (press 3)
      path2.setAttribute('d', two ? 'M' + pts.map(function (q) { var a = q.split(' '); return (2 * CX - a[0]).toFixed(1) + ' ' + (2 * CY - a[1]).toFixed(1); }).join('L') : '');
      dot2.setAttribute('cx', 2 * CX - p.x); dot2.setAttribute('cy', 2 * CY - p.y); dot2.style.display = two ? '' : 'none';
      hole.style.opacity = two ? 0 : 1;
      // orbits near the light ring
      var ph0 = null;
      for (k = 0; k <= i; k++) if (P[k].r < 3.6) { ph0 = P[k].ph; break; }
      var norb = ph0 === null ? 0 : Math.max(0, (p.r < 3.6 ? p.ph : ph0) - ph0) / (2 * Math.PI);
      for (k = i; k >= 0 && ph0 !== null; k--) if (P[k].r < 3.6) { norb = (P[k].ph - ph0) / (2 * Math.PI); break; }
      rd.innerHTML = 'b = b<sub>c</sub>(1 ' + (R.sg > 0 ? '+' : '−') + ' 10<sup>−' + R.n + '</sup>)';
      rn.textContent = 'orbits: ' + norb.toFixed(1);
      // wavefronts from the particle while in the strong field
      if (s < L && p.r < 5 && tl - lastEmit > 0.11) {
        lastEmit = tl;
        var free = ring.filter(function (w) { return !w.on; })[0];
        if (free) { free.on = true; free.t = t; free.x = p.x; free.y = p.y; free.a = Math.pow(3 / p.r, 2); }
      }
      ring.forEach(function (w) {
        if (!w.on) return;
        var age = t - w.t, rr = 200 * age, op = w.a * Math.max(0, 1 - age / 1.6);
        if (op <= 0.01) { w.on = false; w.e.style.display = 'none'; return; }
        w.e.style.display = ''; w.e.setAttribute('cx', w.x); w.e.setAttribute('cy', w.y); w.e.setAttribute('r', rr.toFixed(1));
        w.e.style.opacity = (0.8 * op).toFixed(2);
      });
      // "?" where radiation from the two might focus
      qs.forEach(function (g, k) {
        var on = two && s > 0.5 * L, a = 2 * Math.PI * k / 3 + 0.4 * t;
        g.style.display = on ? '' : 'none';
        g.setAttribute('transform', 'translate(' + (CX + 46 * Math.cos(a)).toFixed(1) + ' ' + (CY + 46 * Math.sin(a)).toFixed(1) + ')');
        g.style.opacity = (0.5 + 0.5 * Math.sin(3 * t + k)).toFixed(2);
      });
      if (tl > L / V + 1.6) { run = (run + 1) % RUNS.length; tRun = t; lastEmit = 0; }
    }
    function setStep(s) {
      for (var k = 1; k <= 3; k++) slide.classList.toggle('cr-on' + k, s >= k);
      two = s >= 3;
    }
    Deck.on('ex-crit', {
      enter: function (sl) { setStep(+sl.dataset.s || 0); t0 = performance.now(); run = 0; tRun = 0; lastEmit = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
      leave: function () { cancelAnimationFrame(raf); raf = null; }
    });
    new MutationObserver(function () { setStep(+slide.dataset.s || 0); })
      .observe(slide, { attributes: true, attributeFilter: ['data-s'] });
  })();
})();
