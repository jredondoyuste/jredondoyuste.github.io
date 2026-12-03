// Penrose's point, as a thought experiment run twice on the same initial data.
//
// Left: many photons. Maxwell is linear: the packets pass through each other
// and leave, and the grid of spacetime underneath does not notice.
// Right: as many gravitons. Each one gravitates, so they bend towards each
// other and dimple the grid; once the whole lump fits inside a hoop of
// circumference C <= 4 pi M (Thorne's hoop conjecture) a horizon forms,
// swallows them, and rings down in its quadrupole mode.
//
// Presses (the slide's data-s):
//   0  the photons, on a loop; the graviton dish waits, empty
//   1  both experiments start together from the same initial data
//   2  the field equations under each dish
// Click the right dish to run both again.
(function () {
  'use strict';
  var slide = document.getElementById('graviton');
  if (!slide) return;
  var cv = slide.querySelector('.gr-cv');
  var ctx = cv.getContext('2d');
  cv.width = 1920; cv.height = 1080;

  // ----- the experiment --------------------------------------------------
  var L = { x: 520, y: 520 }, R = { x: 1400, y: 520 };   // dish centres
  var RAD = 350;                       // dish radius
  var N = 14;                          // packets
  var R0 = 470;                        // where they start, outside the dish
  var C = 175;                         // px/s, the speed of light
  var RH = 78;                         // horizon radius, 2M
  var G = 2600;                        // graviton-graviton pull (px^2/s^2 per packet)
  var SOFT = 30;                       // softening of that pull
  var TAU = 0.9, PER = 0.62;           // ringdown: damping time, period (s)
  var LOOP = (2 * R0 + 60) / C;        // the photons come round again

  // the same initial data for both dishes: directions and impact parameters
  var init = [];
  (function () {
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < N; i++) {
      var th = 2 * Math.PI * (i + 0.35 * (rnd() - 0.5)) / N;
      var b = 46 * (2 * rnd() - 1);
      var ph = 2 * Math.PI * rnd();
      init.push({ th: th, b: b, ph: ph });
    }
  })();

  function start(p) {
    var dx = -Math.cos(p.th), dy = -Math.sin(p.th);          // heading in
    return {
      x: R0 * Math.cos(p.th) - p.b * dy, y: R0 * Math.sin(p.th) + p.b * dx,
      vx: C * dx, vy: C * dy, ph: p.ph, alive: 1
    };
  }

  // ----- colours, from the theme ------------------------------------------
  var col = {}, themeSeen = null;
  function readColours() {
    var cs = getComputedStyle(slide);
    ['--ink', '--muted', '--hair', '--accent', '--bg', '--gr-photon', '--gr-hole'].forEach(function (v) {
      col[v] = cs.getPropertyValue(v).trim() || '#888';
    });
    col.font = cs.fontFamily;
    themeSeen = document.documentElement.dataset.theme;
  }

  // ----- state ------------------------------------------------------------
  var raf = null, tPh0 = 0, tGr0 = null, last = 0;
  var gr = null, hole = null;          // graviton packets; the black hole, once formed

  function resetGravitons() {
    gr = init.map(start);
    hole = null;
  }

  // advance the gravitons by dt seconds of their own clock
  function stepGravitons(dt, t) {
    var i, j, p, q;
    if (!hole) {
      // mutual attraction: each packet's direction turns towards the others
      for (i = 0; i < N; i++) {
        p = gr[i]; var ax = 0, ay = 0;
        for (j = 0; j < N; j++) {
          if (i === j) continue;
          q = gr[j];
          var dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy + SOFT * SOFT;
          ax += G * dx / d2; ay += G * dy / d2;
        }
        p.ax = ax; p.ay = ay;
      }
      for (i = 0; i < N; i++) {
        p = gr[i];
        p.vx += p.ax * dt; p.vy += p.ay * dt;
        var v = Math.hypot(p.vx, p.vy);
        p.vx *= C / v; p.vy *= C / v;                        // light-like: only the direction bends
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
      // the hoop: does all of it fit inside C <= 4 pi M, i.e. radius <= 2M?
      var cx = 0, cy = 0;
      gr.forEach(function (p) { cx += p.x; cy += p.y; });
      cx /= N; cy /= N;
      var renc = 0;
      gr.forEach(function (p) { renc = Math.max(renc, Math.hypot(p.x - cx, p.y - cy)); });
      gr.renc = renc; gr.cx = cx; gr.cy = cy;
      if (renc <= RH - 6 || t > (R0 - 30) / C) hole = { t: t, x: cx, y: cy };
    } else {
      // inside the horizon: they fall in and fade, their clocks frozen to us
      for (i = 0; i < N; i++) {
        p = gr[i];
        var rx = hole.x - p.x, ry = hole.y - p.y, r = Math.hypot(rx, ry) + 1e-6;
        var sp = 0.25 * C * Math.min(1, r / RH);
        p.x += sp * rx / r * dt; p.y += sp * ry / r * dt;
        p.alive = Math.max(0, p.alive - dt / 0.7);
      }
    }
  }

  // ----- drawing -----------------------------------------------------------

  // the grid of each dish, pulled towards the gravitons (or the hole)
  function warp(x, y, masses) {
    var ox = 0, oy = 0;
    for (var k = 0; k < masses.length; k++) {
      var m = masses[k], dx = m.x - x, dy = m.y - y, d2 = dx * dx + dy * dy;
      var f = m.s * m.w * m.w / (d2 + m.w * m.w);         // pulls in, never past the mass
      ox += dx * f; oy += dy * f;
    }
    return [x + ox, y + oy];
  }

  function drawGrid(o, masses) {
    var STEP = 50, SUB = 10;
    ctx.save();
    ctx.strokeStyle = col['--hair'];
    ctx.lineWidth = 1.6;
    for (var a = -RAD; a <= RAD; a += STEP) {
      for (var dir = 0; dir < 2; dir++) {
        ctx.beginPath();
        for (var b = -RAD; b <= RAD; b += SUB) {
          var x = dir ? a : b, y = dir ? b : a;
          var w = masses.length ? warp(x, y, masses) : [x, y];
          if (b === -RAD) ctx.moveTo(o.x + w[0], o.y + w[1]); else ctx.lineTo(o.x + w[0], o.y + w[1]);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function dish(o) {
    ctx.beginPath(); ctx.arc(o.x, o.y, RAD, 0, 2 * Math.PI);
  }

  // a packet of energy: a soft glow, stretched along its motion, with a
  // fading tail behind it so the direction (and any bending) reads; it
  // breathes at the wave's frequency. Drawn in the current strokeStyle.
  function rgba(hex, a) {
    var h = hex.replace('#', '');
    return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' +
           parseInt(h.slice(4, 6), 16) + ',' + a + ')';
  }
  function drawPhoton(o, p, t) {
    var c = ctx.strokeStyle, ux = p.vx / C, uy = p.vy / C;
    var breathe = 0.82 + 0.18 * Math.sin(11 * t + p.ph);
    var x = o.x + p.x, y = o.y + p.y, ang = Math.atan2(uy, ux);
    // the tail
    for (var k = 1; k <= 6; k++) {
      var tx = x - ux * 11 * k, ty = y - uy * 11 * k, a = 0.35 * (1 - k / 7);
      ctx.fillStyle = rgba(c, a);
      ctx.beginPath(); ctx.arc(tx, ty, 10 - k, 0, 2 * Math.PI); ctx.fill();
    }
    // the glow, then the core
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang); ctx.scale(1.45, 1);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, 40);
    g.addColorStop(0, rgba(c, 0.85 * breathe));
    g.addColorStop(0.3, rgba(c, 0.45 * breathe));
    g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 40, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = rgba(c, 0.95);
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, 2 * Math.PI); ctx.fill();
    ctx.restore();
  }

  // a graviton: the same packet as a photon, in the other ink. Nothing in
  // the picture tells them apart: only the field equations do.
  function drawGraviton(o, p, t) {
    ctx.globalAlpha = p.alive;
    drawPhoton(o, p, t);
    ctx.globalAlpha = 1;
  }

  function drawHole(o, t) {
    var dt = t - hole.t;
    var grow = Math.min(1, dt / 0.25);
    var amp = 0.16 * Math.exp(-dt / TAU), w = 2 * Math.PI / PER;
    var hx = o.x + hole.x, hy = o.y + hole.y;

    // the ringdown leaving the hole: one crest per period, each weaker
    ctx.save();
    ctx.strokeStyle = col['--accent'];
    for (var k = 0; k * PER < dt; k++) {
      var age = dt - k * PER, rad = RH + 0.9 * C * age;
      var A = Math.exp(-k * PER / TAU);
      var fade = 1 - Math.min(1, Math.max(0, (rad - RAD + 60) / 60));
      if (A < 0.04 || fade <= 0) continue;
      ctx.globalAlpha = 0.8 * A * fade;
      ctx.lineWidth = 1 + 3.5 * A;
      ctx.beginPath();
      for (var f = 0; f <= 2 * Math.PI + 1e-3; f += Math.PI / 60) {
        var rr = rad * (1 + 0.05 * A * Math.cos(2 * f));
        var x = hx + rr * Math.cos(f), y = hy + rr * Math.sin(f);
        if (f === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();

    // the horizon itself, ringing in its quadrupole and settling to a circle
    var g = ctx.createRadialGradient(hx, hy, RH * 0.9, hx, hy, RH * 1.7);
    g.addColorStop(0, col['--accent']); g.addColorStop(1, 'transparent');
    ctx.save();
    ctx.globalAlpha = 0.25 * grow;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(hx, hy, RH * 1.7, 0, 2 * Math.PI); ctx.fill();
    ctx.restore();

    ctx.beginPath();
    for (var f2 = 0; f2 <= 2 * Math.PI + 1e-3; f2 += Math.PI / 90) {
      var r2 = RH * grow * (1 + amp * Math.cos(2 * f2) * Math.cos(w * dt));
      var x2 = hx + r2 * Math.cos(f2), y2 = hy + r2 * Math.sin(f2);
      if (f2 === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
    }
    ctx.closePath();
    ctx.fillStyle = col['--gr-hole'];
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = col['--accent'];
    ctx.stroke();
  }

  // the hoop, closing around the lump; it snaps shut when C <= 4 pi M
  function drawHoop(o, t) {
    var r, a, shut = !!hole;
    if (shut) {
      var dt = t - hole.t;
      r = RH + 10; a = Math.max(0, 1 - dt / 2.2);
    } else {
      r = gr.renc + 16;
      a = Math.max(0, Math.min(1, (260 - r) / 80));
    }
    if (a <= 0) return;
    var cx = o.x + (shut ? hole.x : gr.cx), cy = o.y + (shut ? hole.y : gr.cy);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = shut ? col['--accent'] : col['--muted'];
    ctx.lineWidth = shut ? 3 : 2;
    ctx.setLineDash(shut ? [] : [10, 9]);
    ctx.lineDashOffset = -t * 30;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 2 * Math.PI); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = shut ? col['--accent'] : col['--muted'];
    ctx.font = 'italic 36px ' + col.font;
    ctx.textAlign = 'center';
    ctx.fillText(shut ? '\u{1D49E} ≤ 4πM' : '\u{1D49E}', cx, cy - r - 16);
    ctx.restore();
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (document.documentElement.dataset.theme !== themeSeen) readColours();
    var s = Number(slide.dataset.s || 0);
    var tnow = now / 1000;

    // press 1 starts both experiments together; going back resets the right one
    if (s >= 1 && tGr0 === null) { tGr0 = tnow; tPh0 = tnow; resetGravitons(); last = 0; }
    if (s < 1 && tGr0 !== null) { tGr0 = null; resetGravitons(); }

    ctx.clearRect(0, 0, 1920, 1080);

    // ---- left: photons ----
    var tp = (tnow - tPh0) % LOOP;
    ctx.save(); dish(L); ctx.clip();
    drawGrid(L, []);
    ctx.strokeStyle = col['--gr-photon'];
    ctx.lineWidth = 3;
    init.forEach(function (q) {
      var p = start(q);
      p.x += p.vx * tp; p.y += p.vy * tp;
      drawPhoton(L, p, tnow);
    });
    ctx.restore();

    // ---- right: gravitons ----
    var tg = tGr0 === null ? 0 : tnow - tGr0;
    if (tGr0 !== null) {
      // fixed small steps, so the run is the same on every machine
      var H = 1 / 240;
      while (last + H <= tg) { last += H; stepGravitons(H, last); }
    }
    var masses = [];
    if (hole) {
      var grow = Math.min(1, (tg - hole.t) / 0.6);
      masses.push({ x: hole.x, y: hole.y, s: 0.55 * grow + 0.3 * (1 - grow), w: 150 });
    }
    if (!hole || tg - hole.t < 0.6) {
      var fadeOut = hole ? 1 - (tg - hole.t) / 0.6 : 1;
      gr.forEach(function (p) {
        if (Math.hypot(p.x, p.y) < RAD + 20) masses.push({ x: p.x, y: p.y, s: 0.022 * fadeOut, w: 120 });
      });
    }
    ctx.save(); dish(R); ctx.clip();
    drawGrid(R, masses);
    if (tGr0 !== null) {
      ctx.fillStyle = col['--accent'];
      ctx.strokeStyle = col['--accent'];
      ctx.lineWidth = 3;
      gr.forEach(function (p) { if (p.alive > 0) drawGraviton(R, p, tnow); });
      drawHoop(R, tg);
      if (hole) drawHole(R, tg);
    }
    ctx.restore();

    // the rims of the two dishes
    ctx.strokeStyle = col['--hair'];
    ctx.lineWidth = 2.5;
    dish(L); ctx.stroke();
    dish(R); ctx.stroke();
  }

  // the right dish replays both
  cv.addEventListener('click', function (e) {
    var b = cv.getBoundingClientRect(), k = 1920 / b.width;
    var x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k;
    if (Math.hypot(x - R.x, y - R.y) < RAD && Number(slide.dataset.s) >= 1) {
      tGr0 = null;                                        // frame() restarts it
    }
  });

  resetGravitons();
  Deck.on('graviton', {
    enter: function (sl, dir) {
      readColours();
      tPh0 = performance.now() / 1000;
      tGr0 = null;
      resetGravitons();
      if (dir < 0) {
        // coming back: the right dish already holds its black hole
        tGr0 = performance.now() / 1000 - 30; tPh0 = tGr0; last = 0;
        while (last < 30) { last += 1 / 240; stepGravitons(1 / 240, last); }
      }
      if (!raf) raf = requestAnimationFrame(frame);
    },
    leave: function () { cancelAnimationFrame(raf); raf = null; }
  });
})();
