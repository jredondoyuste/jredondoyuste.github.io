// Scattering open questions (#sc-open). Five questions on the left; each press
// shows the next question, the following press its expansion on the right:
//   s = 0 i, 1 its expansion, 2 ii, 3 ..., 8 v, 9 its expansion.
// iii: a spacetime sketch, time up. Left: the hole inside a worldtube, where BH
//      perturbation theory gives Q; right: the same process seen from far away, a
//      worldline with a cubic tidal vertex lambda_3 E^3. Matched on the tube.
// iv:  the infrared problem at third order (JRY & Aurrekoetxea 2607.27343). The
//      second-order omega - omega = 0 piece is the wave's own energy. For a packet
//      of length L, E(<r) ramps up across the packet and then stays flat; as
//      L -> infinity (monochromatic) it grows like r forever, so the spacetime is
//      not asymptotically flat and the omega + omega - omega term carries log(omega L).
//      The animation stretches L exponentially until the packet fills the frame.
// v:   spectral stability. A small bump far out in the potential moves the QNMs
//      (schematic migration: the Schwarzschild l = 2 overtones slide towards a family
//      near the real axis, as in Cheung+ 2111.05415) but leaves the greybody factor
//      alone (Gamma_2 from bhkit, figures/so-stab.json; Rosato, Destounis & Pani
//      2406.01692). |Q| for (2,0)x(2,0) -> l' = 4 (figures/sc-motiv.json) peaks at a
//      QNM: does it follow the QNMs or Gamma? The shaded band is a question mark.
(function () {
  'use strict';
  var slide = document.getElementById('sc-open');
  if (!slide) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(p, tag, a) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
  function txt(p, a, s) { var t = el(p, 'text', a); t.textContent = s; return t; }
  function smooth(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }

  function wavy(x1, y1, x2, y2, cyc, amp, ph) {          // amp(s): amplitude along the path
    var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, d = '';
    for (var i = 0; i <= 160; i++) {
      var s = i / 160, w = amp(s) * Math.sin(2 * Math.PI * cyc * s - ph);
      d += (i ? 'L' : 'M') + (x1 + dx * s - uy * w).toFixed(1) + ' ' + (y1 + dy * s + ux * w).toFixed(1);
    }
    return d;
  }
  function k12() { return 12; }

  // ----- iii: worldtube and worldline --------------------------------------------
  var T3 = (function () {
    var g = slide.querySelector('.so-svg3'), A = 1110, B = 1640, YT = 240, YB = 640, RT = 95, YV = 450;
    // the worldtube: a cylinder around the hole's worldline
    el(g, 'path', { d: 'M' + (A - RT) + ' ' + YT + ' L' + (A - RT) + ' ' + YB + ' A ' + RT + ' 22 0 0 0 ' + (A + RT) + ' ' + YB + ' L' + (A + RT) + ' ' + YT, class: 'so-tube' });
    el(g, 'ellipse', { cx: A, cy: YT, rx: RT, ry: 22, class: 'so-tube' });
    el(g, 'rect', { x: A - 16, y: YT + 6, width: 32, height: YB - YT, rx: 16, class: 'so-hole' });
    el(g, 'path', { d: 'M' + (A - 22) + ' ' + YB + ' A 22 6 0 0 0 ' + (A + 22) + ' ' + YB, class: 'so-tube' });
    // the worldline
    el(g, 'line', { x1: B, x2: B, y1: YT, y2: YB + 20, class: 'so-wl' });
    el(g, 'circle', { cx: B, cy: YV, r: 13, class: 'so-vertex' });
    txt(g, { x: B + 28, y: YV + 52, class: 'so-wlab so-o' }, 'λ₃');
    // time arrow and the match
    el(g, 'line', { x1: 830, x2: 830, y1: YB, y2: YT, class: 'so-taxis' });
    el(g, 'path', { d: 'M830 ' + (YT - 4) + ' l -8 18 l 16 0 Z', class: 'so-tahead' });
    txt(g, { x: 848, y: YT + 14, class: 'so-axlab' }, 't');
    txt(g, { x: (A + B) / 2 - 15, y: YV - 20, class: 'so-match' }, 'match');
    txt(g, { x: (A + B) / 2 - 15, y: YV + 22, class: 'so-boxsub' }, 'GM ≪ R ≪ 1/ω');
    var w = [el(g, 'path', { class: 'so-wave so-w1' }), el(g, 'path', { class: 'so-wave so-w1' }), el(g, 'path', { class: 'so-wave so-w3' }),
             el(g, 'path', { class: 'so-wave so-w1' }), el(g, 'path', { class: 'so-wave so-w1' }), el(g, 'path', { class: 'so-wave so-w3' })];
    function draw(t) {
      var ph = 2 * Math.PI * t;
      w[0].setAttribute('d', wavy(860, YV + 170, A - RT - 4, YV - 10, 6, k12, ph));
      w[1].setAttribute('d', wavy(860, YV + 50, A - RT - 4, YV - 40, 5, k12, ph));
      w[2].setAttribute('d', wavy(A + RT + 4, YV - 20, 1300, YV - 170, 7, k12, 2 * ph));
      w[3].setAttribute('d', wavy(1470, YV + 170, B - 12, YV + 6, 6, k12, ph));
      w[4].setAttribute('d', wavy(1490, YV + 60, B - 14, YV - 2, 5, k12, ph));
      w[5].setAttribute('d', wavy(B + 12, YV - 8, 1820, YV - 170, 7, k12, 2 * ph));
    }
    return { draw: draw };
  })();

  // ----- iv: a wavepacket on scri^-, in the Penrose diagram of Schwarzschild ----
  // Diamond: bifurcation sphere B (left), i+ (top), i0 (right), i- (bottom). The packet
  // sits on scri^- between fractions p0..p1 (from i- to i0); its ingoing rays run
  // up-left to H+, and scattered rays leave for scri^+. draw(l, f, b): l the packet
  // length fraction of scri^-, f how far the waves have travelled in, b how broken
  // the conformal boundary is (0: intact; 1: the monochromatic limit, not AF).
  var P = (function () {
    var g = slide.querySelector('.so-svg4'), CX = 1240, CY = 440, W = 240;
    var Bp = [CX - W, CY], Ip = [CX, CY - W], I0 = [CX + W, CY], Im = [CX, CY + W];
    el(g, 'path', { d: 'M' + Im + ' L' + Bp + ' L' + Ip, class: 'so-pd so-hz' });
    var scm = el(g, 'path', { class: 'so-pd' }), scp = el(g, 'path', { class: 'so-pd' });
    var rays = el(g, 'g', {}), scat = el(g, 'g', {}), edge = el(g, 'path', { class: 'so-packedge' });
    txt(g, { x: CX - W / 2 - 34, y: CY - W / 2 - 10, class: 'so-pdlab' }, 'H⁺');
    txt(g, { x: CX + W / 2 + 40, y: CY + W / 2 + 34, class: 'so-pdlab' }, 'ℐ⁻');
    txt(g, { x: CX + W / 2 + 40, y: CY - W / 2 - 14, class: 'so-pdlab' }, 'ℐ⁺');
    txt(g, { x: CX, y: CY - W - 14, class: 'so-pdlab' }, 'i⁺');
    txt(g, { x: CX, y: CY + W + 38, class: 'so-pdlab' }, 'i⁻');
    var i0l = txt(g, { x: CX + W + 30, y: CY + 10, class: 'so-pdlab' }, 'i⁰');
    var st1 = txt(g, { x: CX + W + 80, y: CY - 30, class: 'so-status so-ok' }, '');
    var st2 = txt(g, { x: CX + W + 80, y: CY + 12, class: 'so-status so-ok' }, '');
    function onScri(p) { return [Im[0] + (I0[0] - Im[0]) * p, Im[1] + (I0[1] - Im[1]) * p]; }
    function boundary(a, z, b, ph) {                       // a null edge, wobbling as b grows
      var d = '', dx = z[0] - a[0], dy = z[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      for (var k = 0; k <= 80; k++) {
        var u = k / 80, near = Math.pow(u, 1.5), o = b * 16 * near * Math.sin(2 * Math.PI * 5 * u + ph);
        d += (k ? 'L' : 'M') + (a[0] + dx * u + nx * o).toFixed(1) + ' ' + (a[1] + dy * u + ny * o).toFixed(1);
      }
      return d;
    }
    function draw(l, f, b, t) {
      var p0 = Math.max(0.02, 0.5 - l / 2), p1 = Math.min(0.98, 0.5 + l / 2), ph = 2 * Math.PI * t;
      scm.setAttribute('d', boundary(Im, I0, b, ph)); scp.setAttribute('d', boundary(Ip, I0, -b, ph));
      scm.style.opacity = scp.style.opacity = 1 - 0.55 * b;
      scm.style.strokeDasharray = scp.style.strokeDasharray = b > 0.05 ? '10 8' : 'none';
      var a = onScri(p0), z = onScri(p1);
      edge.setAttribute('d', 'M' + a + ' L' + z);
      // ingoing rays: up-left by W from scri^- to H+ (as far as f)
      var n = Math.max(2, Math.round((p1 - p0) * 34)), d = '';
      for (var k = 0; k <= n; k++) { var q = onScri(p0 + (p1 - p0) * k / n); d += 'M' + q + ' l ' + (-W * f) + ' ' + (-W * f); }
      if (!rays.firstChild) el(rays, 'path', { class: 'so-pack' });
      rays.firstChild.setAttribute('d', d);
      // scattered rays: from near the light ring out to scri^+
      var e = '', fs = smooth((f - 0.55) / 0.45);
      // outgoing rays leave from points spread along the ingoing strip, near the hole
      var mid = onScri((p0 + p1) / 2), NS = 5;
      for (k = 0; k < NS; k++) {
        var sv = 0.5 + 0.4 * k / (NS - 1), sx = mid[0] - W * sv, sy = mid[1] - W * sv;
        var len = ((Ip[0] - Ip[1]) - (sx - sy)) / 2;      // up-right until scri^+
        e += 'M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' l ' + (len * fs).toFixed(1) + ' ' + (-len * fs).toFixed(1);
      }
      if (!scat.firstChild) el(scat, 'path', { class: 'so-scat' });
      scat.firstChild.setAttribute('d', e); scat.style.opacity = fs > 0 ? 1 : 0;
      var bad = b > 0.5;
      i0l.textContent = bad ? 'i⁰ ?' : 'i⁰';
      st1.textContent = bad ? 'L → ∞:' : 'finite L:';
      st2.textContent = bad ? 'not asymptotically flat' : 'asymptotically flat';
      st1.setAttribute('class', 'so-status ' + (bad ? 'so-bad' : 'so-ok')); st2.setAttribute('class', st1.getAttribute('class'));
    }
    return { draw: draw };
  })();

  // ----- v: spectral stability ----------------------------------------------------
  var V = (function () {
    var g = slide.querySelector('.so-svg5'), D = null;
    var PN = [[830, 1270, 215, 425], [1370, 1790, 215, 425], [830, 1270, 495, 705], [1370, 1790, 495, 705]];
    PN.forEach(function (b) { el(g, 'rect', { x: b[0], y: b[2], width: b[1] - b[0], height: b[3] - b[2], class: 'so-frame' }); });
    [['V(r*)', 0], ['QNMs', 1], ['Γ(ω)', 2], ['|𝒬(ω′)|', 3]].forEach(function (l) {
      txt(g, { x: PN[l[1]][0] + 14, y: PN[l[1]][2] + 34, class: 'so-plab' }, l[0]);
    });
    var tagQ = txt(g, { x: PN[1][1] - 14, y: PN[1][2] + 34, class: 'so-tag so-o', 'text-anchor': 'end' }, 'unstable');
    txt(g, { x: PN[2][1] - 14, y: PN[2][3] - 18, class: 'so-tag', 'text-anchor': 'end' }, 'stable');
    txt(g, { x: PN[3][1] - 14, y: PN[3][2] + 34, class: 'so-tag so-o', 'text-anchor': 'end' }, '?');
    // V(r*) for l = 2 Regge-Wheeler, with a bump at r* = 48
    function rOf(rs) { var r = rs > 2 ? Math.max(2.0001, rs) : 2.0001; for (var k = 0; k < 60; k++) { var f = r + 2 * Math.log(r / 2 - 1) - rs; r -= f / (1 / (1 - 2 / r)); if (r <= 2) r = 2 + 1e-9; } return r; }
    var RS0 = -14, RS1 = 62, pot = el(g, 'path', { class: 'so-pert' }), src = el(g, 'path', { class: 'so-src' });
    var which = txt(g, { x: PN[0][1] - 14, y: PN[0][2] + 34, class: 'so-tag so-o', 'text-anchor': 'end' }, '');
    txt(g, { x: PN[0][0] + 150, y: PN[0][2] + 60, class: 'so-tag so-o' }, 'S');
    var vx = function (rs) { return PN[0][0] + 10 + (rs - RS0) / (RS1 - RS0) * (PN[0][1] - PN[0][0] - 20); };
    var vy = function (v) { return PN[0][3] - 14 - v / 0.16 * (PN[0][3] - PN[0][2] - 60); };
    var VV = []; for (var rs = RS0; rs <= RS1; rs += 0.25) { var r = rOf(rs); VV.push([rs, (1 - 2 / r) * (6 / (r * r) - 6 / (r * r * r))]); }
    // QNMs: Schwarzschild l = 2, n = 0..4, and a schematic migrated family
    var Q0 = [[0.3737, 0.0890], [0.3467, 0.2739], [0.3011, 0.4783], [0.2515, 0.7051], [0.2075, 0.9468]];
    var Q1 = [[0.33, 0.06], [0.40, 0.065], [0.47, 0.07], [0.54, 0.075], [0.61, 0.08]];
    var qx = function (w) { return PN[1][0] + 20 + w / 0.75 * (PN[1][1] - PN[1][0] - 40); };
    var qy = function (gm) { return PN[1][2] + 50 + gm / 1.0 * (PN[1][3] - PN[1][2] - 64); };
    var dots = Q0.map(function () { return el(g, 'circle', { r: 8, class: 'so-qnm' }); });
    el(g, 'line', { x1: PN[1][0], x2: PN[1][1], y1: qy(0), y2: qy(0), class: 'so-zero' });
    var gam = el(g, 'path', { class: 'so-pert' }), gam2 = el(g, 'path', { class: 'so-exact so-dash' });
    var qq = el(g, 'path', { class: 'so-pert' }), band = el(g, 'path', { class: 'so-band' });
    Promise.all([fetch('figures/so-stab.json').then(function (r) { return r.json(); }), fetch('figures/sc-motiv.json').then(function (r) { return r.json(); })])
      .then(function (v) { D = { s: v[0], m: v[1] }; build(); });
    var gx = function (w) { return PN[2][0] + 10 + (w - 0.06) / 0.84 * (PN[2][1] - PN[2][0] - 20); };
    var gy = function (G) { return PN[2][3] - 14 - G * (PN[2][3] - PN[2][2] - 64); };
    var bx = function (w) { return PN[3][0] + 10 + (w - 0.1) / 1.0 * (PN[3][1] - PN[3][0] - 20); };
    var by = function (q) { return PN[3][3] - 14 - (Math.log10(Math.max(q, 10e-4)) + 3.0) / 2.3 * (PN[3][3] - PN[3][2] - 64); };
    var QP = [];
    function build() {
      var d = ''; D.s.w.forEach(function (w, i) { d += (i ? 'L' : 'M') + gx(w).toFixed(1) + ' ' + gy(D.s.G[i]).toFixed(1); });
      gam.setAttribute('d', d); gam2.setAttribute('d', d);
      d = ''; D.m.w.forEach(function (w, i) { var q = Math.hypot(D.m.Q4[i][0], D.m.Q4[i][1]); if (q < 1.2e-3 || 2 * w < 0.12) return; QP.push([bx(2 * w), by(q)]); d += (QP.length > 1 ? 'L' : 'M') + bx(2 * w).toFixed(1) + ' ' + by(q).toFixed(1); });
      qq.setAttribute('d', d);
    }
    // uV: a bump in the potential; uS: a bump in the second-order source S (schematic,
    // S ~ V^2 scaled). A bump in S leaves V, the QNMs and Gamma untouched.
    function draw(uV, uS) {
      var d = '', ds = '', u = uV;
      VV.forEach(function (p, i) {
        var bump = Math.exp(-Math.pow((p[0] - 48) / 1.6, 2)), c = i ? 'L' : 'M';
        d += c + vx(p[0]).toFixed(1) + ' ' + vy(p[1] + 0.03 * uV * bump).toFixed(1);
        ds += c + vx(p[0]).toFixed(1) + ' ' + vy(p[1] * p[1] / 0.15 * 0.75 + 0.03 * uS * bump).toFixed(1);
      });
      pot.setAttribute('d', d); src.setAttribute('d', ds);
      which.textContent = uV > 0.02 ? 'δV' : uS > 0.02 ? 'δS' : '';
      dots.forEach(function (c, k) {
        c.setAttribute('cx', qx(Q0[k][0] + u * (Q1[k][0] - Q0[k][0])).toFixed(1));
        c.setAttribute('cy', qy(Q0[k][1] + u * (Q1[k][1] - Q0[k][1])).toFixed(1));
      });
      gam2.style.opacity = u;
      if (QP.length) {                                     // a band around |Q| that opens with the bump
        var up = '', dn = '';
        var uq = Math.max(uV, uS);
        QP.forEach(function (p, i) { var wdt = 4 + 30 * uq * Math.exp(-Math.pow((p[0] - bx(0.75)) / 70, 2)); up += (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + (p[1] - wdt).toFixed(1); dn = 'L' + p[0].toFixed(1) + ' ' + (p[1] + wdt).toFixed(1) + dn; });
        band.setAttribute('d', up + dn + 'Z');
      }
      tagQ.style.opacity = u;
    }
    return { draw: draw };
  })();

  // ----- steps --------------------------------------------------------------
  var lastS = 0, x4T = 0;
  function setStep(s) {
    for (var k = 1; k <= 5; k++) {
      slide.classList.toggle('so-q' + k + 'on', s >= 2 * (k - 1));
      slide.classList.toggle('so-cur' + k, Math.min(4, Math.floor(s / 2)) === k - 1);
      slide.classList.toggle('so-x' + k + 'on', s === 2 * k - 1);
    }
    if (s === 7 || s === 9) x4T = performance.now();
  }
  var raf = null;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var s = lastS, t = (now - x4T) / 1000;
    if (s === 5) T3.draw(now / 1000 * 0.6);
    if (s === 7) {
      var c = t % 11, grow = smooth((c - 4.5) / 3.5), back = smooth((c - 9.5) / 1.2);
      P.draw(0.22 + 0.78 * grow * (1 - back), smooth(c / 3), grow * (1 - back), now / 1000);
    }
    if (s === 9) {                                       // perturb V, then the source S
      var c5 = t % 14;
      V.draw(smooth(c5 / 2.5) * (1 - smooth((c5 - 4.5) / 2)), smooth((c5 - 7) / 2.5) * (1 - smooth((c5 - 11.5) / 2)));
    }
  }
  P.draw(0.22, 1, 0, 0); T3.draw(0); V.draw(0, 0);
  Deck.on('sc-open', {
    enter: function (sl) { lastS = +sl.dataset.s || 0; setStep(lastS); x4T = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
    leave: function () { cancelAnimationFrame(raf); raf = null; }
  });
  new MutationObserver(function () {
    var s = +slide.dataset.s || 0; if (s === lastS) return;
    lastS = s; setStep(s);
  }).observe(slide, { attributes: true, attributeFilter: ['data-s'] });
  slide.soSeek = function (t) { x4T = performance.now() - t * 1000; };   // for checking frames by hand
})();
