// The three problems, one pictogram each, drawn into the three SVGs of #plan.
// All three move gently while the slide is up.
//
//   i.   mode coupling: a black hole ringing in its l = 2 mode (two lobes,
//        accent), which drives an l = 4 ring (four lobes) turning with it
//   ii.  scattering: two plane waves, from two directions, meet at the hole
//        and are absorbed or deflected; what the pair sources is a new
//        circular wave at the sum frequency (half the spacing), in the
//        second-order ink
//   iii. extreme regimes: two black holes boosted to gamma >> 1, flattened
//        into Aichelburg-Sexl pancakes, collide head-on; a larger hole forms
//        and a burst of radiation leaves
// Colour code throughout: accent = first order, --accent-2 = second order.
(function () {
  'use strict';
  var slide = document.getElementById('plan');
  if (!slide) return;
  var NS = 'http://www.w3.org/2000/svg';
  var W = 400, H = 300, CX = 200, CY = 150;

  function el(parent, tag, attrs) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  }
  function closed(f, n) {          // a closed curve r(phi) around the centre
    var d = '';
    for (var i = 0; i <= n; i++) {
      var p = 2 * Math.PI * i / n, r = f(p);
      d += (i ? 'L' : 'M') + (CX + r * Math.cos(p)).toFixed(1) + ' ' + (CY + r * Math.sin(p)).toFixed(1);
    }
    return d + 'Z';
  }

  // The three pictograms, built inside any slide that has .pg-coupling,
  // .pg-scatter and .pg-extreme (#plan and #outlook); returns draw(t).
  function pictograms(slide) {
    // ----- i. mode coupling ----------------------------------------------------
    var s1 = slide.querySelector('.pg-coupling');
    var r22 = el(s1, 'path', { class: 'pg-wave pg-lin' });
    var r44 = el(s1, 'path', { class: 'pg-wave pg-quad' });
    el(s1, 'circle', { class: 'pg-hole', cx: CX, cy: CY, r: 38 });

    function drawCoupling(t) {
      var O = 2 * Math.PI / 6;                       // pattern speed
      r22.setAttribute('d', closed(function (p) { return 74 * (1 + 0.14 * Math.cos(2 * (p - O * t))); }, 180));
      r44.setAttribute('d', closed(function (p) { return 118 * (1 + 0.07 * Math.cos(4 * (p - O * t))); }, 240));
    }

    // ----- ii. scattering ------------------------------------------------------
    var s2 = slide.querySelector('.pg-scatter');
    var BX = CX, BY = 182;                            // the hole, on the axis, a little low
    var gIn = el(s2, 'g', {}), gOut = el(s2, 'g', {});
    el(s2, 'circle', { class: 'pg-hole', cx: BX, cy: BY, r: 28 });
    var LAM = 34, SPD = 22, HALF = 40, NF = 4;        // wavelength, px/s, half-width, fronts per beam
    // two beams, mirror images about the vertical: down-right and down-left
    var beams = [Math.PI / 5, Math.PI - Math.PI / 5].map(function (a) {
      var b = { d: [Math.cos(a), Math.sin(a)], fronts: [] };
      b.n = [-b.d[1], b.d[0]];
      for (var k = 0; k < NF; k++) b.fronts.push(el(gIn, 'path', { class: 'pg-wave pg-lin' }));
      return b;
    });
    var outs = [];
    for (var j = 0; j < 5; j++) outs.push(el(gOut, 'circle', { class: 'pg-wave pg-quad', cx: BX, cy: BY }));

    function drawScatter(t) {
      var ph = (SPD * t) % LAM, far = 36 + (NF - 0.5) * LAM;
      beams.forEach(function (b) {
        b.fronts.forEach(function (p, k) {
          var dist = 36 + (NF - 0.5 - k) * LAM - ph;  // distance of this front before the hole
          var cx = BX - b.d[0] * dist, cy = BY - b.d[1] * dist;
          p.setAttribute('d', 'M' + (cx - b.n[0] * HALF).toFixed(1) + ' ' + (cy - b.n[1] * HALF).toFixed(1) +
                              'L' + (cx + b.n[0] * HALF).toFixed(1) + ' ' + (cy + b.n[1] * HALF).toFixed(1));
          // arrive from nothing far away; end at the hole: nothing passes through
          p.style.opacity = Math.max(0, Math.min(1, (dist - 36) / 24, (far - dist) / 34));
        });
      });
      var ph2 = (SPD * t) % (LAM / 2);
      outs.forEach(function (c, k) {
        var r = 34 + ph2 + k * LAM / 2;               // the sum frequency: half the spacing, all directions
        c.setAttribute('r', r.toFixed(1));
        c.style.opacity = Math.max(0, Math.min(1, (r - 34) / 10) * (1 - (r - 34) / 100));
      });
    }

    // ----- iii. extreme regimes: an ultrarelativistic head-on collision --------
    var s3 = slide.querySelector('.pg-extreme');
    var gTrail = el(s3, 'g', {}), gBurst = el(s3, 'g', {});
    var shocks = [0, 1].map(function () { return el(s3, 'line', { class: 'pg-shock' }); });
    var pans = [0, 1].map(function () { return el(s3, 'ellipse', { class: 'pg-hole', rx: 6, ry: 38 }); });
    var trails = [];
    [-1, 1].forEach(function (side) {
      [-20, 0, 20].forEach(function (dy) { trails.push({ side: side, dy: dy, el: el(gTrail, 'line', { class: 'pg-trail' }) }); });
    });
    var bursts = [];
    for (var bq = 0; bq < 4; bq++) bursts.push(el(gBurst, 'path', { class: 'pg-wave pg-quad' }));
    var flash = el(s3, 'circle', { class: 'pg-flash', cx: CX, cy: CY, r: 0 });
    var merged = el(s3, 'circle', { class: 'pg-hole', cx: CX, cy: CY, r: 0 });

    var TCYC = 4.6, TCOL = 1.5;                       // cycle, and when they meet
    function drawExtreme(t) {
      var tc = t % TCYC, fadeAll = Math.min(1, (TCYC - tc) / 0.4, tc / 0.3);
      s3.style.opacity = fadeAll;
      var before = tc < TCOL;
      var x = before ? 175 * (1 - tc / TCOL) : 0;      // distance of each pancake from the centre
      [-1, 1].forEach(function (side, k) {
        var px = CX + side * x;
        pans[k].setAttribute('cx', px.toFixed(1)); pans[k].setAttribute('cy', CY);
        pans[k].style.opacity = before ? 1 : 0;
        shocks[k].setAttribute('x1', px.toFixed(1)); shocks[k].setAttribute('x2', px.toFixed(1));
        shocks[k].setAttribute('y1', CY - 110); shocks[k].setAttribute('y2', CY + 110);
        shocks[k].style.opacity = before ? 0.55 : 0;
      });
      trails.forEach(function (tr) {
        var px = CX + tr.side * x, len = 60 + (tr.dy === 0 ? 30 : 0);
        tr.el.setAttribute('x1', (px + tr.side * 12).toFixed(1)); tr.el.setAttribute('x2', (px + tr.side * (12 + len)).toFixed(1));
        tr.el.setAttribute('y1', CY + tr.dy); tr.el.setAttribute('y2', CY + tr.dy);
        tr.el.style.opacity = before ? 0.7 : 0;
      });
      var da = tc - TCOL;
      flash.setAttribute('r', da > 0 ? (20 + 160 * da).toFixed(1) : 0);
      flash.style.opacity = da > 0 ? Math.max(0, 0.5 * (1 - da / 0.45)) : 0;
      merged.setAttribute('r', da > 0 ? (36 * Math.min(1, da / 0.25)).toFixed(1) : 0);
      // the burst: a few crests, strongest along the line of the collision
      bursts.forEach(function (b, k) {
        var age = da - 0.18 * k;
        if (age <= 0) { b.style.opacity = 0; return; }
        var r = 40 + 90 * age, A = Math.exp(-0.7 * k);
        var d = '';
        for (var i = 0; i <= 120; i++) {
          var f = 2 * Math.PI * i / 120, rr = r * (1 + 0.08 * Math.cos(2 * f));
          d += (i ? 'L' : 'M') + (CX + rr * Math.cos(f)).toFixed(1) + ' ' + (CY + rr * Math.sin(f)).toFixed(1);
        }
        b.setAttribute('d', d + 'Z');
        b.style.opacity = Math.max(0, A * (1 - (r - 40) / 160));
      });
    }
    return function (t) { drawCoupling(t); drawScatter(t); drawExtreme(t); };
  }
  var drawPlan = pictograms(slide);

  // ----- the timelines -------------------------------------------------------
  // A shared axis, 1970 at the top; under each pictogram one dot per paper,
  // the papers of one year side by side, so busy years spread sideways.
  // Hover a dot for its authors and year; click it to open the paper.
  var TL = window.PLAN_TIMELINES, svgT = slide.querySelector('.tl-svg');
  var tip = slide.querySelector('.tl-tip');
  var Y0 = 1970, Y1 = 2026, TOP = 478, BOT = 925, GAP = 9.5;
  function yOf(year) { return TOP + (BOT - TOP) * (year - Y0) / (Y1 - Y0); }

  // arXiv ids open on arXiv; older journal references go to an INSPIRE search
  function linkOf(id) {
    if (/^(\d{4}\.\d{4,5}|[a-z-]+\/\d{7})$/.test(id)) return 'https://arxiv.org/abs/' + id;
    return 'https://inspirehep.net/literature?q=' + encodeURIComponent(id);
  }

  // radius from INSPIRE citations (p[4]): area proportional to citations, 2.5 px for an uncited paper
  function rOf(p) { return 2.5 + 0.45 * Math.sqrt(p[4] || 0); }

  var built = false;
  function buildTimelines() {
    if (built || !TL) return;
    built = true;
    var axis = svgT.querySelector('.tl-axis');
    for (var dec = 1970; dec <= 2020; dec += 10) {
      el(axis, 'line', { class: 'tl-grid', x1: 140, x2: 1780, y1: yOf(dec), y2: yOf(dec) });
      var lab = el(axis, 'text', { class: 'tl-year', x: 128, y: yOf(dec) + 7 });
      lab.textContent = dec;
    }
    svgT.querySelectorAll('.tl-col').forEach(function (g) {
      var key = g.dataset.col;
      var col = slide.querySelector('.pg-three > [data-col="' + key + '"]');
      var cx = col.offsetLeft + col.offsetWidth / 2;
      var papers = TL.papers[key];
      el(g, 'line', { class: 'tl-spine', x1: cx, x2: cx, y1: yOf(papers[0][0]) - 8, y2: BOT + 8 });
      var byYear = {};
      papers.forEach(function (p) { (byYear[p[0]] = byYear[p[0]] || []).push(p); });
      Object.keys(byYear).forEach(function (yr) {
        // dot area grows with the citation count; dots of one year sit side by side, packed by size
        var list = byYear[yr], y = yOf(+yr), rs = list.map(rOf);
        var w = rs.reduce(function (a, r) { return a + 2 * r; }, 0) + 2 * (list.length - 1), xl = cx - w / 2;
        list.forEach(function (p, k) {
          var x = xl + rs[k]; xl += 2 * rs[k] + 2;
          var a = el(g, 'a', { href: linkOf(p[2]), target: '_blank', class: 'tl-link' });
          var who = ['', ' tl-sc', ' tl-me'][p[3] || 0];
          var d = el(a, 'circle', { class: 'tl-dot' + who, cx: x.toFixed(1), cy: y.toFixed(1), r: rs[k].toFixed(1) });
          d.style.setProperty('--d', (0.15 + 0.028 * (+yr - Y0)).toFixed(2) + 's');
          a.addEventListener('mouseenter', function () { showTip(p, x, y); });
          a.addEventListener('mouseleave', hideTip);
        });
      });
    });
  }

  function showTip(p, x, y) {
    tip.innerHTML = '';
    var who = document.createElement('span'); who.textContent = p[1] + ' ';
    var yr = document.createElement('span'); yr.className = 'tl-tip-yr'; yr.textContent = p[0] + (p[4] != null ? ' · ' + p[4] + ' cit.' : '');
    tip.appendChild(who); tip.appendChild(yr);
    tip.style.left = (x + 16) + 'px';
    tip.style.top = (y - 22) + 'px';
    tip.classList.add('on');
  }
  function hideTip() { tip.classList.remove('on'); }

  // ----- the clock ------------------------------------------------------------
  var raf = null, t0 = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var t = (now - t0) / 1000;
    drawPlan(t);
  }
  drawPlan(0);

  Deck.on('plan', {
    enter: function () { buildTimelines(); t0 = performance.now(); if (!raf) raf = requestAnimationFrame(frame); },
    leave: function () { cancelAnimationFrame(raf); raf = null; hideTip(); }
  });

  // ----- #outlook: the same pictograms, in the key of the map ---------------
  var out = document.getElementById('outlook');
  if (out) {
    var drawOut = pictograms(out), rafO = null, t0O = 0;
    var frameO = function (now) { rafO = requestAnimationFrame(frameO); drawOut((now - t0O) / 1000); };
    drawOut(0);
    Deck.on('outlook', {
      enter: function () { t0O = performance.now(); if (!rafO) rafO = requestAnimationFrame(frameO); },
      leave: function () { cancelAnimationFrame(rafO); rafO = null; }
    });
  }
})();
