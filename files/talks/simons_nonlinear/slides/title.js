// Title slide: the words arrive in turn, the drawing develops, and the line
// under the title draws itself as a ringdown, then its nonlinear echo.
//
// The accent line is the l = m = 2 fundamental mode of a Kerr black hole with
// a/M = 0.7, Mw = 0.5326 - 0.0808i, over the first 45M after the peak.
// The muted line is the quadratic mode it sources, (220)x(220): frequency
// 2w, so twice the pitch and twice the damping. Its amplitude here is
// exaggerated (x0.6) so that it reads on a projector; in a real ringdown it
// is a few percent of the parent, times the parent's amplitude.
// Click the line to strike the hole again.
(function () {
  var W = 560, H = 64;                   // the svg's viewBox
  var T = 45, WR = 0.5326, WI = 0.0808;  // duration (in M) and the mode
  var QA = 0.6;                          // drawn amplitude of the quadratic tone

  var slide = document.getElementById('title');
  var svg = slide.querySelector('.title-ring');
  var lin = svg.querySelector('path.lin');
  var quad = svg.querySelector('path.quad');

  function trace(f) {
    var d = '';
    for (var i = 0; i <= 600; i++) {
      var t = T * i / 600;
      d += (i ? 'L' : 'M') + (W * i / 600).toFixed(1) + ' ' + (H / 2 - f(t) * (H / 2 - 3)).toFixed(1);
    }
    return d;
  }
  lin.setAttribute('d', trace(function (t) { return Math.cos(WR * t) * Math.exp(-WI * t); }));
  quad.setAttribute('d', trace(function (t) { return QA * Math.cos(2 * WR * t) * Math.exp(-2 * WI * t); }));

  // draw one path from nothing, after `delay` seconds
  function draw(path, delay, dur) {
    var len = path.getTotalLength();
    path.style.strokeDasharray = len;
    path.style.transition = 'none';
    path.style.strokeDashoffset = len;
    path.getBoundingClientRect();        // commit the reset before animating
    path.style.transition = 'stroke-dashoffset ' + dur + 's cubic-bezier(.25,.6,.3,1) ' + delay + 's';
    path.style.strokeDashoffset = 0;
  }
  function ring(delay) { draw(lin, delay, 1.8); draw(quad, delay + 1.4, 1.6); }
  function settle() {
    [lin, quad].forEach(function (p) { p.style.transition = 'none'; p.style.strokeDashoffset = 0; });
  }

  svg.addEventListener('click', function () { ring(0); });

  Deck.on('title', {
    enter: function (sl, dir) {
      var back = dir < 0;
      sl.classList.remove('play');
      sl.classList.toggle('instant', back);
      sl.getBoundingClientRect();
      sl.classList.add('play');
      if (back) settle(); else ring(0.6);
    },
    leave: function (sl) { sl.classList.remove('play'); }
  });
})();
