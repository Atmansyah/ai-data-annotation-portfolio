/* Latar belakang bergerak: bintang + jaringan titik (Canvas) */
(function () {
  var c = document.getElementById('net');
  if (!c) return;
  document.body.prepend(c); // pindahkan dari hero agar jadi latar seluruh halaman

  var x = c.getContext('2d');
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var w = 0, h = 0, nodes = [], stars = [], last = 0, id = 0;
  var LINK = 130; // jarak maksimum garis penghubung

  function rand(a, b) { return a + Math.random() * (b - a); }

  function make(n, speed) {
    var list = [];
    for (var i = 0; i < n; i++) {
      list.push({ x: rand(0, w), y: rand(0, h), vx: rand(-speed, speed), vy: rand(-speed, speed), r: rand(0.5, 1.5) });
    }
    return list;
  }

  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = c.clientWidth;
    h = c.clientHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    nodes = make(w < 700 ? 30 : 65, 24);   // piksel per detik
    stars = make(w < 700 ? 60 : 140, 4);
    draw(0);
  }

  function move(p, dt) {
    p.x = (p.x + p.vx * dt + w) % w;
    p.y = (p.y + p.vy * dt + h) % h;
  }

  function draw(dt) {
    x.clearRect(0, 0, w, h);

    x.fillStyle = 'rgba(255,255,255,.55)';
    stars.forEach(function (s) {
      move(s, dt);
      x.fillRect(s.x, s.y, s.r, s.r);
    });

    x.lineWidth = 1;
    for (var i = 0; i < nodes.length; i++) {
      var a = nodes[i];
      move(a, dt);
      for (var j = i + 1; j < nodes.length; j++) {
        var b = nodes[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
        if (d < LINK * LINK) {
          x.strokeStyle = 'rgba(251,113,133,' + (1 - Math.sqrt(d) / LINK) * 0.3 + ')';
          x.beginPath();
          x.moveTo(a.x, a.y);
          x.lineTo(b.x, b.y);
          x.stroke();
        }
      }
      x.fillStyle = ['#c026d3','#f43f5e','#fb923c','#facc15'][i % 4];
      x.fillRect(a.x - 1.5, a.y - 1.5, 3, 3);
    }
  }

  function loop(t) {
    var dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
    last = t;
    draw(dt);
    id = requestAnimationFrame(loop);
  }

  function start() {
    cancelAnimationFrame(id);
    last = 0;
    if (!still.matches) id = requestAnimationFrame(loop);
  }

  addEventListener('resize', function () {
    // di HP, address bar yang naik-turun tidak perlu mengacak ulang titik
    if (c.clientWidth !== w || Math.abs(c.clientHeight - h) > 120) size();
  });
  if (still.addEventListener) still.addEventListener('change', start);

  size();
  start();
})();
