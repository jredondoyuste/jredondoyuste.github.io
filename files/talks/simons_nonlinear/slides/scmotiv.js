// Scattering motivation (#sc-motiv). The thought experiment: shine a monochromatic
// l = 2, m = 0 wave at frequency omega (blue) onto a Schwarzschild hole and look
// at what comes out at 2 omega (red). The meridional plane, axis vertical, out to
// r = RMAX (M = 1). The response is the true second-order one,
//   psi_out ~ Re[ sum_{l' = 2, 4} Q_{l'}(omega, omega) Y_{l'0}(theta) e^{-2 i omega (t - r_*)} ],
// with Q from the bhkit table (figures/sc-motiv.json, Bucciotti+ 2609.20934). As
// omega sweeps, the response switches from l' = 2 (low omega) to l' = 4 (2 omega
// near Re omega_40) and fades at both ends. Colour shows crests only; the
// response is scaled to its peak over the sweep, so a weak one is faint.
//
// The Q curves themselves are not shown here: our results come later in the talk.
//
// Presses: 1-3 the history on the right (Abrahams, Bernstein, Hobill, Seidel & Smarr 1992; Zlochower+ 2003;
// Ma, Lehner+ 2025), one figure at a time.
(function () {
  'use strict';
  var slide = document.getElementById('sc-motiv');
  if (!slide) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function smooth(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }

  var cv = slide.querySelector('.sv-cv'), svg = slide.querySelector('.sv-svg'), wv = slide.querySelector('.sv-wv');
  var N = 370, RMAX = 30, CSSW = 740, CX = 60 + CSSW / 2, CY = 190 + CSSW / 2, PXM = CSSW / (2 * RMAX);
  cv.width = N; cv.height = N;
  var ctx = cv.getContext('2d'), img = ctx.createImageData(N, N);

  // per-pixel geometry: r, r_*, Y_20, Y_40 (sqrt(2l+1) P_l), radial fades
  var rs = new Float32Array(N * N), y2 = new Float32Array(N * N), y4 = new Float32Array(N * N),
      fin = new Float32Array(N * N), fout = new Float32Array(N * N);
  for (var j = 0, q = 0; j < N; j++)
    for (var i = 0; i < N; i++, q++) {
      var x = ((i + 0.5) / N * 2 - 1) * RMAX, z = (1 - (j + 0.5) / N * 2) * RMAX, r = Math.hypot(x, z);
      var c = r > 0 ? z / r : 0, c2 = c * c;
      y2[q] = Math.sqrt(5) * (3 * c2 - 1) / 2;
      y4[q] = 3 * (35 * c2 * c2 - 30 * c2 + 3) / 8;
      if (r <= 2.05 || r > RMAX) { fin[q] = fout[q] = 0; continue; }
      rs[q] = r + 2 * Math.log(r / 2 - 1);
      var edge = smooth((RMAX - r) / 2.5), fall = Math.pow(6 / Math.max(r, 6), 0.45);
      fin[q] = smooth((r - 2.2) / 1.8) * edge * fall / Math.sqrt(5);
      fout[q] = smooth((r - 2.6) / 1.6) * edge * fall;
    }

  // the hole and the light ring
  el('circle', { cx: CX, cy: CY, r: 3 * PXM, class: 'sv-ring' }, svg);
  el('circle', { cx: CX, cy: CY, r: 2 * PXM, class: 'sv-hole' }, svg);

  var D = null, W, Q2, Q4;
  fetch('figures/sc-motiv.json').then(function (r) { return r.json(); }).then(function (d) {
    D = d; W = d.w; Q2 = d.Q2; Q4 = d.Q4;
  });
  function Qat(Qs, w) {                                    // linear interpolation on the grid
    if (w <= W[0]) return Qs[0];
    for (var k = 1; k < W.length; k++) if (w <= W[k]) {
      var u = (w - W[k - 1]) / (W[k] - W[k - 1]);
      return [Qs[k - 1][0] + u * (Qs[k][0] - Qs[k - 1][0]), Qs[k - 1][1] + u * (Qs[k][1] - Qs[k - 1][1])];
    }
    return Qs[Qs.length - 1];
  }

  var col = [[0, 0, 0], [0, 0, 0]], themeSeen = null;
  function readColours() {
    var cs = getComputedStyle(slide), c = document.createElement('canvas').getContext('2d');
    col = ['--sv-in', '--sv-out'].map(function (v) {
      c.fillStyle = cs.getPropertyValue(v).trim() || '#888';
      var h = c.fillStyle;
      return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    });
    themeSeen = document.documentElement.dataset.theme;
  }

  var W0 = 0.08, W1 = 0.47, T = 20, GAIN = 1 / (0.105 * 3), K = 2 * Math.PI * 0.5;
  var raf = null, tLast = 0, tSim = 0, Phi = 0;
  function omegaAt(t) { return W0 + (W1 - W0) * (1 - Math.cos(2 * Math.PI * t / T)) / 2; }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - tLast) / 1000); tLast = now; tSim += dt;
    if (themeSeen !== document.documentElement.dataset.theme) readColours();
    var w = omegaAt(tSim); Phi += K * w * dt * 6;          // 6: a visible wave speed
    wv.textContent = w.toFixed(2);
    if (!D) return;
    var q2 = Qat(Q2, w), q4 = Qat(Q4, w), d = img.data, ci = col[0], co = col[1];
    for (var q = 0; q < rs.length; q++) {
      var o = 4 * q;
      if (!fin[q]) { d[o + 3] = 0; continue; }
      var vin = fin[q] * y2[q] * Math.cos(Phi + w * rs[q]);
      var ps = 2 * (Phi - w * rs[q]);
      var a = q2[0] * y2[q] + q4[0] * y4[q], b = q2[1] * y2[q] + q4[1] * y4[q];
      var vo = GAIN * fout[q] * (a * Math.cos(ps) + b * Math.sin(ps));
      var ai = vin > 0 ? 0.75 * Math.tanh(3 * vin * vin) : 0;
      var ao = vo > 0 ? 0.95 * Math.tanh(4 * Math.pow(vo, 1.2)) : 0;
      var al = 1 - (1 - ai) * (1 - ao), s = ai + ao || 1;
      d[o] = (ai * ci[0] + ao * co[0]) / s; d[o + 1] = (ai * ci[1] + ao * co[1]) / s; d[o + 2] = (ai * ci[2] + ao * co[2]) / s;
      d[o + 3] = 255 * al;
    }
    ctx.putImageData(img, 0, 0);
  }

  function setStep(s) { for (var i = 1; i <= 3; i++) slide.classList.toggle('sv-on' + i, s >= i); }
  slide.svSeek = function (t) { tSim = t; };            // for checking frames by hand
  Deck.on('sc-motiv', {
    enter: function (sl) { setStep(+sl.dataset.s || 0); readColours(); cancelAnimationFrame(raf); tLast = performance.now(); raf = requestAnimationFrame(frame); },
    leave: function () { cancelAnimationFrame(raf); raf = null; }
  });
  new MutationObserver(function () { setStep(+slide.dataset.s || 0); })
    .observe(slide, { attributes: true, attributeFilter: ['data-s'] });
})();
