/* Background fruit (random sizes on every visit) and the opening "big bang".
   Turn the opening off with  intro: false  in config.js */
(function () {
  "use strict";
  var S = window.SHOP || {}, rnd = function (a, b) { return a + Math.random() * (b - a); };
  var small = window.innerWidth < 900;
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var src = function (n) { return "assets/fruit/" + n + ".webp"; };
  var KINDS = ["strawberry", "orange", "cherries", "kiwi", "peach", "lemon", "raspberries", "blueberry-1", "blueberry-2"];

  /* ---------- Background fruit: [left %, top %, smallest, biggest] ---------- */
  var SPOTS = small ? {
    ".hero": [[1, 0.6, 28, 40], [83, 0.4, 32, 46], [-4, 60, 50, 78], [85, 54, 46, 76], [82, 88, 50, 74], [-3, 89, 44, 66]],
    ".signature": [[1, 4, 34, 50], [83, 8, 38, 56]],
    ".menu": [[82, 0.8, 40, 58], [-1, 2.4, 34, 52]],
    ".occ": [[-2, 1, 40, 58], [84, 3, 36, 54]],
    ".custom": [[80, 1.2, 46, 66]],
    ".gallery": [[80, 1, 46, 68]],
    ".about": [[-4, 14, 46, 70]],
    ".how": [[-1, 5, 40, 58], [83, 4, 42, 62]],
    ".faq": [[80, 2, 44, 64]]
  } : {
    ".hero": [[17, 3, 46, 78], [43, 4, 58, 96], [2, 79, 84, 128], [27, 77, 62, 112], [51.5, 64, 66, 98], [93, 1, 64, 100], [87, 87, 58, 96], [41, 59, 40, 62]],
    ".signature": [[3, 6, 70, 118], [89, 4, 62, 108], [83, 80, 82, 134]],
    ".menu": [[0.5, 21, 64, 108], [92, 13, 60, 112], [93, 57, 54, 106], [1, 68, 58, 112], [86, 1.5, 48, 84]],
    ".occ": [[4, 4, 70, 120], [88, 5, 58, 108]],
    ".custom": [[45, 8, 60, 96], [94, 88, 60, 100]],
    ".gallery": [[49, 2, 60, 100], [88, 0.8, 50, 84]],
    ".about": [[42, 4, 62, 104], [91, 24, 60, 108]],
    ".how": [[7, 12, 70, 120], [85, 10, 60, 112]],
    ".faq": [[22, 62, 74, 124]]
  };
  var bag = [], pick = function () { if (!bag.length) bag = KINDS.slice().sort(function () { return Math.random() - 0.5; }); return bag.pop(); };
  var heroFruit = [];
  Object.keys(SPOTS).forEach(function (sel) {
    var sec = document.querySelector(sel); if (!sec) return;
    SPOTS[sel].forEach(function (p) {
      var n = pick(), w = rnd(p[2], p[3]) * 1.12, im = document.createElement("img");
      if (/blue/.test(n)) w *= 0.62;                       /* blueberries stay smaller than the rest */
      im.className = "drift"; im.alt = ""; im.setAttribute("aria-hidden", "true");
      if (sel !== ".hero") im.loading = "lazy";
      im.src = src(n);
      im.style.cssText = "left:" + p[0] + "%;top:" + p[1] + "%;width:" + w.toFixed(0) + "px;rotate:" + rnd(-35, 35).toFixed(0) + "deg;--t:" + rnd(10, 19).toFixed(1) + "s;--d:-" + rnd(0, 18).toFixed(1) + "s;--x:" + rnd(-22, 22).toFixed(0) + "px;--y:" + rnd(-34, -16).toFixed(0) + "px";
      sec.insertBefore(im, sec.firstChild);
      if (sel === ".hero") heroFruit.push(im);
    });
  });
  if ("IntersectionObserver" in window && !calm) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { x.target.classList.toggle("play", x.isIntersecting); }); }, { rootMargin: "60px" });
    document.querySelectorAll(".drift").forEach(function (n) { io.observe(n); });
  }

  /* ---------- The opening ---------- */
  if (S.intro === false || calm || location.hash || window.scrollY > 120 || !document.body.animate) return;
  var root = document.documentElement;
  root.classList.add("before-bang");
  var safety = setTimeout(function () { root.classList.remove("before-bang"); }, 5000);

  var sprites = [], need = KINDS.length;
  KINDS.forEach(function (n) {
    var im = new Image(); im.src = src(n);
    (im.decode ? im.decode() : Promise.resolve()).then(function () { sprites.push({ im: im, n: n }); }, function () {}).then(function () { if (!--need) ready(); });
  });
  function ready() {
    if (document.readyState === "complete") wait(); else window.addEventListener("load", wait);
  }
  function wait() {
    if (document.hidden) { document.addEventListener("visibilitychange", function v() { if (!document.hidden) { document.removeEventListener("visibilitychange", v); wait(); } }); return; }
    if (!sprites.length || window.scrollY > 300) { done(); return; }
    setTimeout(start, 180);
  }
  function done() { clearTimeout(safety); root.classList.remove("before-bang"); }

  function start() {
    clearTimeout(safety);
    var W = window.innerWidth, H = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var cv = document.createElement("canvas"); cv.className = "bang"; cv.setAttribute("aria-hidden", "true");
    cv.width = W * dpr; cv.height = H * dpr; document.body.appendChild(cv);
    var g = cv.getContext("2d"); if (!g) { cv.remove(); done(); return; }
    var cx = W / 2, cy = H * 0.5, unit = Math.sqrt(W * H), floor = H - (small ? 58 : 0);
    var CHARGE = 0.9, END = 12;

    /* soft flour cloud, drawn once */
    var puff = document.createElement("canvas"); puff.width = puff.height = 160;
    var pg = puff.getContext("2d");
    for (var b = 0; b < 16; b++) {
      var bx = 80 + rnd(-34, 34), by = 80 + rnd(-34, 34), br = rnd(20, 44), gr = pg.createRadialGradient(bx, by, 0, bx, by, br);
      gr.addColorStop(0, "rgba(255,250,240,.3)"); gr.addColorStop(1, "rgba(255,250,240,0)");
      pg.fillStyle = gr; pg.fillRect(0, 0, 160, 160);
    }

    var N = small ? 46 : 88, fruit = [], i, a, sp;
    for (i = 0; i < N; i++) {
      var k = sprites[i % sprites.length], tiny = /blue/.test(k.n), r = Math.random();
      a = i / N * Math.PI * 2 + rnd(-0.35, 0.35);
      sp = unit * rnd(0.9, 4.3);
      fruit.push({
        im: k.im, ratio: k.im.naturalHeight / k.im.naturalWidth,
        w: (r < 0.25 ? rnd(34, 60) : r < 0.7 ? rnd(66, 120) : rnd(125, 205)) * (small ? 0.62 : 1) * (tiny ? 0.5 : 1),
        x: 0, y: 0, z: rnd(-0.25, 0.2), hx: rnd(-1, 1), hy: rnd(-1, 1),
        vx: Math.cos(a) * sp * (W > H ? 1.15 : 0.8), vy: Math.sin(a) * sp * (W > H ? 0.8 : 1.1) - unit * 0.55,
        vz: Math.random() < 0.24 ? rnd(1.5, 3) : rnd(-0.35, 0.5),
        rot: rnd(0, 6.28), vr: rnd(-11, 11), hits: 0, stay: Math.floor(rnd(1, 4)), dead: false
      });
    }
    /* second wave: what was thrown up comes raining down */
    for (i = 0; i < (small ? 26 : 44); i++) {
      var d = sprites[Math.floor(rnd(0, sprites.length))], tb = /blue/.test(d.n), zz = rnd(-0.6, 0.45);
      fruit.push({
        im: d.im, ratio: d.im.naturalHeight / d.im.naturalWidth, w: rnd(42, 150) * (small ? 0.62 : 1) * (tb ? 0.5 : 1), born: rnd(0.8, 4.2),
        x: rnd(-0.52, 0.52) * W * (1 - zz * 0.55), y: (-H * 0.5 - 170) * (1 - zz * 0.55), z: zz, hx: 0, hy: 0,
        vx: rnd(-90, 90), vy: rnd(20, 150), vz: 0, rot: rnd(0, 6.28), vr: rnd(-2.4, 2.4), hits: 0, stay: Math.floor(rnd(1, 4)), dead: false
      });
    }
    fruit.sort(function (p, q) { return p.z + p.vz - q.z - q.vz; });

    var JUICE = ["#C8374A", "#E2384B", "#8E1730", "#F59A23", "#F7C948", "#3F4E8C", "#8DB33A", "#F4716B"], drops = [];
    for (i = 0; i < (small ? 130 : 280); i++) {
      a = rnd(0, Math.PI * 2); sp = unit * rnd(0.4, 4);
      drops.push({ x: 0, y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - unit * 0.35, r: Math.pow(Math.random(), 2.4) * (small ? 7 : 11) + 1.2, c: JUICE[i % JUICE.length], life: rnd(1.2, 3.4) });
    }
    var clouds = [];
    for (i = 0; i < (small ? 16 : 28); i++) { a = rnd(0, 6.28); sp = unit * rnd(0.2, 1.5); clouds.push({ x: 0, y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.75, s: rnd(0.22, 0.52) * unit, rot: rnd(0, 6), life: rnd(0.55, 1.05) }); }

    var t = 0, last = 0, banged = false;
    function bang() {
      banged = true;
      root.classList.remove("before-bang");
      var shake = [];
      for (var s = 0; s < 14; s++) { var f = (1 - s / 14) * 20; shake.push({ transform: "translate(" + rnd(-f, f) + "px," + rnd(-f, f) + "px) rotate(" + rnd(-f, f) * 0.05 + "deg)" }); }
      shake.push({ transform: "none" });
      document.querySelectorAll(".hero-grid, .site-header .bar").forEach(function (n) { n.animate(shake, { duration: 760, easing: "ease-out" }); });
      /* the resting fruit is thrown to its place by the same blast */
      heroFruit.forEach(function (n) {
        var q = n.getBoundingClientRect(), dx = cx - q.left - q.width / 2, dy = cy - q.top - q.height / 2;
        n.animate([{ translate: dx + "px " + dy + "px", scale: 0.15, opacity: 0 }, { opacity: 1, offset: 0.12 }, { translate: -dx * 0.1 + "px " + -dy * 0.12 + "px", scale: 1.12, offset: 0.55, easing: "cubic-bezier(.4,0,.3,1)" }, { translate: "0px 0px", scale: 1, opacity: 1 }], { duration: rnd(1700, 2600), easing: "cubic-bezier(.08,.75,.2,1)" });
      });
    }
    function sprite(o, x, y, s, rot, al) {
      var w = o.w * s, h = w * o.ratio;
      g.globalAlpha = al; g.translate(x, y); g.rotate(rot); g.drawImage(o.im, -w / 2, -h / 2, w, h); g.rotate(-rot); g.translate(-x, -y);
    }
    function frame(now) {
      if (!last) last = now;
      var dt = Math.min((now - last) / 1000, 0.034); last = now; t += dt;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);

      if (t < CHARGE) {
        /* everything is pulled into the middle, trembling harder and harder */
        var p = t / CHARGE, pull = 1 - Math.pow(1 - Math.min(1, p * 1.5), 3), tr = p * p * 12, gl = g.createRadialGradient(cx, cy, 0, cx, cy, unit * (0.18 + 0.3 * p));
        gl.addColorStop(0, "rgba(255,246,222," + 0.95 * p + ")"); gl.addColorStop(0.5, "rgba(255,206,186," + 0.5 * p + ")"); gl.addColorStop(1, "rgba(255,206,186,0)");
        g.fillStyle = gl; g.globalAlpha = 1; g.fillRect(0, 0, W, H);
        fruit.forEach(function (o, n) {
          if (o.born) return;
          var R = unit * (0.5 - 0.5 * pull) * (0.7 + 0.5 * Math.abs(o.hx)), an = n * 2.4 + p * 5, c = unit * 0.1 * (1.15 - p * 0.45);
          sprite(o, cx + Math.cos(an) * R + o.hx * c + rnd(-tr, tr), cy + Math.sin(an) * R + o.hy * c + rnd(-tr, tr), 0.5 + 0.35 * pull - 0.22 * p * p, o.rot + p * o.vr * 0.35, Math.min(1, p * 3.2));
        });
      } else {
        if (!banged) bang();
        var e = t - CHARGE, G = unit * 0.62, drag = Math.exp(-1.35 * dt);
        /* flash and shock ring */
        if (e < 0.6) {
          var q = e / 0.6, fl = g.createRadialGradient(cx, cy, 0, cx, cy, unit * (0.5 + 1.3 * q));
          fl.addColorStop(0, "rgba(255,255,250," + (1 - q) + ")"); fl.addColorStop(0.35, "rgba(255,226,196," + 0.75 * (1 - q) + ")"); fl.addColorStop(1, "rgba(255,200,190,0)");
          g.globalAlpha = 1; g.fillStyle = fl; g.fillRect(0, 0, W, H);
        }
        [[0, 1, 1.9, 60, 0.8], [0.12, 1.1, 1.3, 34, 0.55]].forEach(function (k) {
          var w2 = (e - k[0]) / k[1]; if (w2 < 0 || w2 >= 1) return;
          g.globalAlpha = (1 - w2) * k[4]; g.strokeStyle = "#FFF6E6"; g.lineWidth = k[3] * (1 - w2) + 1;
          g.beginPath(); g.arc(cx, cy, unit * k[2] * (1 - Math.pow(1 - w2, 3)), 0, 6.283); g.stroke();
        });
        clouds.forEach(function (o) {
          var l = e / o.life; if (l >= 1) return;
          o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= Math.exp(-2.6 * dt); o.vy *= Math.exp(-2.6 * dt);
          var s = o.s * (0.5 + 1.5 * Math.sqrt(l));
          g.globalAlpha = (1 - l) * 0.95; g.translate(cx + o.x, cy + o.y); g.rotate(o.rot + l); g.drawImage(puff, -s / 2, -s / 2, s, s); g.rotate(-o.rot - l); g.translate(-cx - o.x, -cy - o.y);
        });
        drops.forEach(function (o) {
          if (e > o.life) return;
          o.vy += G * dt; o.vx *= drag; o.vy *= drag; o.x += o.vx * dt; o.y += o.vy * dt;
          var v = Math.sqrt(o.vx * o.vx + o.vy * o.vy), st = 1 + Math.min(2.4, v / 700), an = Math.atan2(o.vy, o.vx), X = cx + o.x, Y = cy + o.y;
          g.globalAlpha = Math.min(1, (o.life - e) * 2.4) * 0.92; g.fillStyle = o.c; g.beginPath(); g.ellipse(X, Y, o.r * st, o.r / Math.sqrt(st), an, 0, 6.283); g.fill();
          if (o.r > 4) { g.globalAlpha *= 0.6; g.fillStyle = "#fff"; g.beginPath(); g.arc(X - o.r * 0.25, Y - o.r * 0.3, o.r * 0.22, 0, 6.283); g.fill(); }
        });
        fruit.forEach(function (o) {
          if (o.dead || (o.born && e < o.born)) return;
          o.vy += G * dt; o.vx *= drag; o.vy *= drag; o.vz *= Math.exp(-0.9 * dt); o.z += o.vz * dt; o.rot += o.vr * dt; o.vr *= Math.exp(-0.35 * dt);
          o.x += o.vx * dt; o.y += o.vy * dt;
          var s = 1 / Math.max(0.28, 1 - o.z * 0.55), X = cx + o.x * s, Y = cy + o.y * s, rad = o.w * s * 0.42;
          /* bounce on the bottom edge, then roll off the page */
          if (Y > floor - rad && o.vy > 0 && o.hits < o.stay && o.z < 0.8) {
            o.y = (floor - rad - cy) / s; Y = floor - rad; o.hits++; o.vy *= -rnd(0.34, 0.5); o.vx = o.vx * 0.72 + rnd(-40, 40); o.vr = o.vx / Math.max(20, rad) * 0.8;
          }
          if (Y - rad > H + 60 || X < -420 || X > W + 420) { o.dead = true; return; }
          var al = o.z > 1.05 ? Math.max(0, 1 - (o.z - 1.05) * 2.4) : 1;
          if (al <= 0) { o.dead = true; return; }
          var v = Math.sqrt(o.vx * o.vx + o.vy * o.vy) * s;
          if (v > 520) { for (var m = 3; m > 0; m--) sprite(o, X - o.vx * s * 0.0065 * m, Y - o.vy * s * 0.0065 * m, s, o.rot - o.vr * 0.0065 * m, al * 0.16 * (4 - m) / 2); }
          /* contact shadow as it nears the floor */
          var near = 1 - (floor - Y) / (rad * 4);
          if (near > 0 && Y < floor + 4 && o.hits < o.stay) { g.globalAlpha = near * 0.2 * al; g.fillStyle = "#4B2413"; g.beginPath(); g.ellipse(X, floor - 3, rad * (1.1 - near * 0.15), rad * 0.16, 0, 0, 6.283); g.fill(); }
          sprite(o, X, Y, s, o.rot, al);
        });
      }
      g.globalAlpha = 1;
      var alive = !banged || fruit.some(function (o) { return !o.dead; });
      if (t < END && alive) requestAnimationFrame(frame);
      else cv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, fill: "forwards" }).onfinish = function () { cv.remove(); };
    }
    requestAnimationFrame(frame);
  }
})();
