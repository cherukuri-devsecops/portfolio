// 3D effects: a rotating skill sphere in the header and cards that tilt toward the mouse.
// Load after the main page script, which turns the skills into filter buttons.
(function () {
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Skill sphere ---------- */
  var box = document.getElementById('sphere-box');
  var sphere = document.getElementById('sphere');
  var seen = {};
  var chips = Array.prototype.filter.call(document.querySelectorAll('#skills .chips button'), function (chip) {
    if (seen[chip.textContent]) return false;
    seen[chip.textContent] = true;
    return true;
  });

  var down = null;      // last pointer position while dragging
  var moved = 0;        // distance dragged, to tell a drag from a click
  var hovering = false;
  var visible = true;
  var frame = 0;
  var IDLE = 0.0035;    // radians per frame
  var speedX = 0, speedY = IDLE;

  // Spread the skills evenly over a sphere (Fibonacci spiral).
  var points = chips.map(function (chip, i) {
    var y = 1 - (i + 0.5) * 2 / chips.length;
    var ring = Math.sqrt(1 - y * y);
    var angle = i * Math.PI * (3 - Math.sqrt(5));
    var tag = document.createElement('button');
    tag.type = 'button';
    tag.tabIndex = -1; // keyboard users have the same buttons in the skills list
    tag.textContent = chip.textContent;
    tag.addEventListener('click', function () {
      if (moved > 5) return;
      if (chip.getAttribute('aria-pressed') === 'true') {
        document.getElementById('experience').scrollIntoView();
      } else {
        chip.click();
      }
    });
    sphere.appendChild(tag);
    return { el: tag, x: Math.cos(angle) * ring, y: y, z: Math.sin(angle) * ring };
  });

  function turn(ax, ay) {
    points.forEach(function (p) {
      var x = p.x * Math.cos(ay) + p.z * Math.sin(ay);
      var z = p.z * Math.cos(ay) - p.x * Math.sin(ay);
      var y = p.y * Math.cos(ax) - z * Math.sin(ax);
      p.z = p.y * Math.sin(ax) + z * Math.cos(ax);
      p.x = x;
      p.y = y;
    });
  }

  function draw() {
    var rx = sphere.clientWidth / 2 - 76;
    var ry = sphere.clientHeight / 2 - 22;
    points.forEach(function (p) {
      var depth = (p.z + 1) / 2; // 0 at the back, 1 at the front
      p.el.style.transform = 'translate(-50%, -50%) translate(' + (p.x * rx).toFixed(1) + 'px, ' +
        (p.y * ry).toFixed(1) + 'px) scale(' + (0.65 + 0.45 * depth).toFixed(3) + ')';
      p.el.style.opacity = (0.18 + 0.82 * depth * depth).toFixed(3);
      p.el.style.zIndex = Math.round(depth * 100);
      p.el.style.pointerEvents = p.z > -0.1 ? 'auto' : 'none';
    });
  }

  function animate() {
    frame = 0;
    if (!down && !hovering) {
      turn(speedX, speedY);
      speedX *= 0.95;                      // a flick slows back to the idle spin
      speedY += (IDLE - speedY) * 0.04;
      draw();
    }
    start();
  }

  function start() {
    if (!frame && visible && !reducedMotion.matches) frame = requestAnimationFrame(animate);
  }

  sphere.addEventListener('pointerdown', function (e) {
    down = { x: e.clientX, y: e.clientY };
    moved = 0;
  });
  sphere.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - down.x, dy = e.clientY - down.y;
    down = { x: e.clientX, y: e.clientY };
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 5 && !sphere.hasPointerCapture(e.pointerId)) sphere.setPointerCapture(e.pointerId);
    speedX = -dy * 0.006;
    speedY = dx * 0.006;
    turn(speedX, speedY);
    draw();
  });
  ['pointerup', 'pointercancel'].forEach(function (type) {
    sphere.addEventListener(type, function () { down = null; });
  });
  sphere.addEventListener('pointerenter', function (e) { hovering = e.pointerType === 'mouse'; });
  sphere.addEventListener('pointerleave', function () { hovering = false; down = null; });

  // Stop animating while the sphere is scrolled out of view.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      start();
    }).observe(sphere);
  }
  window.addEventListener('resize', draw);
  reducedMotion.addEventListener('change', start);

  box.hidden = false;
  turn(-0.25, 0.4);
  draw();
  start();

  /* ---------- Card tilt ---------- */
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  document.querySelectorAll('.stats .card, .expertise .card, .projects .card, .skills .card, .edu .card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      if (reducedMotion.matches) return;
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      var max = card.classList.contains('wide') ? 4 : 10; // degrees
      card.style.setProperty('--ry', (x * max).toFixed(2) + 'deg');
      card.style.setProperty('--rx', (-y * max).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', function () {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  });
})();
