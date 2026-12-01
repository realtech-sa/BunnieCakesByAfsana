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
      var n = pick(), w = rnd(p[2], p[3]) * 0.92, im = document.createElement("img");
      if (/blue/.test(n)) w *= 0.62;                       /* blueberries stay smaller than the rest */
      im.className = "drift"; im.alt = ""; im.setAttribute("aria-hidden", "true");
      if (sel !== ".hero") im.loading = "lazy";
      im.fetchPriority = "low"; im.src = src(n);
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
  var root = document.documentElement, archEl = document.querySelector(".hero .arch");
  if (!archEl) return;
  root.classList.add("before-bang");
  var safety = setTimeout(function () { root.classList.remove("before-bang"); }, 7000);

  /* juice = how the liquid tints what is behind it, flesh = the cut face of a smashed piece */
  var LOOK = {
    strawberry: { juice: [238, 54, 66], flesh: "#FF9C92" }, raspberries: { juice: [226, 48, 100], flesh: "#F58BA6" }, cherries: { juice: [190, 26, 58], flesh: "#D8405A" },
    orange: { juice: [255, 150, 26], flesh: "#FFCB66" }, peach: { juice: [255, 172, 72], flesh: "#FFDC9A" }, lemon: { juice: [250, 224, 70], flesh: "#FFF6B8" },
    kiwi: { juice: [184, 222, 92], flesh: "#DDEB94" }, "blueberry-1": { juice: [150, 112, 200], flesh: "#A79AD6" }, "blueberry-2": { juice: [150, 112, 200], flesh: "#A79AD6" }
  };
  /* nothing heavy is fetched until the page itself has finished loading */
  var sprites = [], need = KINDS.length + 1, wetPhoto = null;
  function got() { if (!--need) wait(); }
  function fetchAll() {
    KINDS.forEach(function (n) {
      var im = new Image(); im.src = src(n);
      (im.decode ? im.decode() : Promise.resolve()).then(function () { sprites.push({ im: im, n: n, look: LOOK[n], tiny: /blue/.test(n) }); }, function () {}).then(got);
    });
    var sc = document.createElement("script"); sc.src = "js/intro-cake.js"; sc.onerror = got;
    sc.onload = function () { var p = new Image(); p.onload = function () { wetPhoto = p; got(); }; p.onerror = got; p.src = window.BUNNIE_CAKE || ""; };
    document.body.appendChild(sc);
  }
  if (document.readyState === "complete") fetchAll(); else window.addEventListener("load", function () { setTimeout(fetchAll, 60); });
  function wait() {
    if (document.hidden) { document.addEventListener("visibilitychange", function v() { if (!document.hidden) { document.removeEventListener("visibilitychange", v); wait(); } }); return; }
    if (!sprites.length || window.scrollY > 300) { done(); return; }
    setTimeout(function () { (document.fonts ? document.fonts.ready : Promise.resolve()).then(prepare); }, 120);
  }
  var broken = {}, preWet = null;
  function idle(fn) { if (window.requestIdleCallback) requestIdleCallback(fn, { timeout: 140 }); else setTimeout(fn, 16); }
  function prepare() {
    var list = sprites.slice();
    (function next() { var s = list.shift(); if (!s) { idle(function () { try { preWet = Wet(window.innerWidth, window.innerHeight); } catch (err) { preWet = null; } idle(start); }); return; } broken[s.n] = shatter(s); idle(next); })();
  }
  function done() { clearTimeout(safety); root.classList.remove("before-bang"); }
  function layer(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

  /* a fruit photo torn into wet, jagged pieces */
  function shatter(s) {
    var im = s.im, red = Math.min(1, (small ? 150 : 240) / im.naturalWidth), w = im.naturalWidth * red, h = im.naturalHeight * red, n = s.tiny ? 3 : small ? 5 : 6, out = [], k, m;
    var ox = w * rnd(0.42, 0.58), oy = h * rnd(0.45, 0.62), cuts = [];
    for (k = 0; k < n; k++) {
      var ang = k / n * 6.283 + rnd(-0.3, 0.3), pts = [];
      for (m = 1; m <= 5; m++) pts.push([Math.cos(ang + rnd(-0.16, 0.16)) * w * 0.16 * m, Math.sin(ang + rnd(-0.16, 0.16)) * h * 0.16 * m]);
      cuts.push({ a: ang, p: pts });
    }
    for (k = 0; k < n; k++) {
      var A = cuts[k], B = cuts[(k + 1) % n], mid = A.a + ((B.a - A.a + 6.283) % 6.283) / 2;
      var c = layer(w, h), g = c.getContext("2d");
      var path = function () { g.beginPath(); g.moveTo(ox, oy); A.p.forEach(function (q) { g.lineTo(ox + q[0], oy + q[1]); }); g.lineTo(ox + Math.cos(mid) * w, oy + Math.sin(mid) * h); for (var z = 4; z >= 0; z--) g.lineTo(ox + B.p[z][0], oy + B.p[z][1]); g.closePath(); };
      g.save(); path(); g.clip(); g.drawImage(im, 0, 0, w, h); g.restore();
      g.globalCompositeOperation = "source-atop"; g.lineJoin = "round";
      path(); g.strokeStyle = s.look.flesh; g.lineWidth = w * 0.085; g.stroke();
      path(); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = w * 0.016; g.stroke();
      out.push({ im: c, n: s.n, look: s.look, tiny: s.tiny, ratio: h / w, dx: Math.cos(mid), dy: Math.sin(mid) });
    }
    return out;
  }

  /* ---------- Juice on the glass: a liquid layer that bends the page behind it ---------- */
  function Wet(W, H) {
    var cv = layer(W, H), gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    var dprW = Math.min(window.devicePixelRatio || 1, 1.25);
    cv.width = W * dprW; cv.height = H * dprW; cv.className = "bang wet"; cv.setAttribute("aria-hidden", "true");
    var q = Math.min(1, Math.sqrt((small ? 190000 : 720000) / (W * H))), ws = layer(W * q, H * q), wc = ws.getContext("2d"), ts = layer(W * q / 2, H * q / 2), tc = ts.getContext("2d");
    var ms = layer(ws.width, ws.height), mc = ms.getContext("2d"), mts = layer(ts.width, ts.height), mtc = mts.getContext("2d");

    /* drop sprites: red/green = slope, blue = thickness, alpha = height so that drops melt together */
    var D = [0.2, 0.55, 0.95].map(function (depth) {
      var z = 96, c = layer(z, z), g = c.getContext("2d"), d = g.createImageData(z, z), x, y;
      for (y = 0; y < z; y++) for (x = 0; x < z; x++) {
        var nx = (x + 0.5) / z * 2 - 1, ny = (y + 0.5) / z * 2 - 1, r = Math.sqrt(nx * nx + ny * ny), i = (y * z + x) * 4, f = Math.min(1, r / 0.8), cu = Math.pow(f, 1.6) / Math.max(r, 0.001);
        d.data[i] = 127.5 + nx * cu * 127; d.data[i + 1] = 127.5 + ny * cu * 127; d.data[i + 2] = 255 * depth * Math.sqrt(Math.max(0, 1 - f * f * 0.8)); d.data[i + 3] = 255 * Math.max(0, Math.min(1, (1 - r) * 2.1));
      }
      g.putImageData(d, 0, 0); return c;
    });
    var inks = {};
    function ink(rgb) {
      var k = rgb.join(); if (inks[k]) return inks[k];
      var c = layer(40, 40), g = c.getContext("2d"), gr = g.createRadialGradient(20, 20, 4, 20, 20, 20);
      gr.addColorStop(0, "rgba(" + k + ",1)"); gr.addColorStop(0.62, "rgba(" + k + ",1)"); gr.addColorStop(1, "rgba(" + k + ",0)");
      g.fillStyle = gr; g.fillRect(0, 0, 40, 40); return (inks[k] = c);
    }
    function stamp(c, tcx, x, y, r, rgb, sx, sy, rot, depth) {
      x *= q; y *= q; r *= q;
      var s = D[depth === undefined ? (r < 4 ? 0 : r < 12 ? 1 : 2) : depth];
      if (rot) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(s, -r * sx, -r * sy, r * 2 * sx, r * 2 * sy); c.restore(); }
      else c.drawImage(s, x - r * sx, y - r * sy, r * 2 * sx, r * 2 * sy);
      var R = r * 0.68 * Math.max(sx, sy); tcx.drawImage(ink(rgb), x / 2 - R, y / 2 - R, R * 2, R * 2);
    }

    /* what the drops see through: page colours, the cake photo and the words */
    function snapshot() {
      var k = small ? 0.75 : 0.8, tall = H * 1.4, c = layer(W * k, tall * k), g = c.getContext("2d");
      g.scale(k, k); g.fillStyle = "#FFF8EC"; g.fillRect(0, 0, W, tall);
      var box = function (el, col) { var r = el.getBoundingClientRect(); if (!r.width) return; g.fillStyle = col; g.beginPath(); if (g.roundRect) g.roundRect(r.left, r.top, r.width, r.height, Math.min(26, r.height / 2)); else g.rect(r.left, r.top, r.width, r.height); g.fill(); };
      var st = document.querySelector(".strip"); if (st) { var sr = st.getBoundingClientRect(); g.fillStyle = "#FBE7E2"; g.fillRect(0, sr.top, W, sr.height); }
      var im = wetPhoto;
      if (im) {
        var a = archEl.getBoundingClientRect(), s = Math.max(a.width / im.naturalWidth, a.height / im.naturalHeight), iw = im.naturalWidth * s, ih = im.naturalHeight * s;
        g.save(); archPath(g, a); g.clip(); g.drawImage(im, a.left + (a.width - iw) / 2, a.top + (a.height - ih) / 2, iw, ih); g.restore();
      }
      [].forEach.call(document.querySelectorAll(".hero .btn-primary"), function (b) { box(b, "#C8374A"); });
      [].forEach.call(document.querySelectorAll(".header-wa"), function (b) { box(b, "#1B6A48"); });
      var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), node, rg = document.createRange();
      while ((node = tw.nextNode())) {
        var el = node.parentElement; if (!el || !el.closest(".bar,.hero-copy,.strip")) continue;
        var cs = null, re = /\S+/g, mt;
        while ((mt = re.exec(node.data))) {
          rg.setStart(node, mt.index); rg.setEnd(node, mt.index + mt[0].length);
          var b = rg.getBoundingClientRect(); if (!b.width || b.top > tall) continue;
          cs = cs || getComputedStyle(el); var fs = parseFloat(cs.fontSize);
          g.font = cs.fontStyle + " " + cs.fontWeight + " " + fs + "px " + cs.fontFamily; g.fillStyle = cs.color;
          g.save(); g.translate(b.left, b.top + b.height / 2 + fs * 0.31); var mw = g.measureText(mt[0]).width || 1; g.scale(b.width / mw, 1); g.fillText(mt[0], 0, 0); g.restore();
        }
      }
      return c;
    }

    var VS = "attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
    var FS = "precision mediump float;varying vec2 v;uniform sampler2D W,T,B;uniform vec2 px;uniform float off,gone;" +
      "float cut(float a){return clamp(a*8.-3.1,0.,1.);}" +
      "void main(){vec4 c=texture2D(W,v);float a=cut(c.a);vec2 n=(c.rg-.5)*2.;float l=length(n),d=c.b;" +
      "vec2 u=v-n*px*(20.+78.*d);vec3 bg=texture2D(B,vec2(clamp(u.x,0.,1.),clamp((u.y+off)/1.4,0.,1.))).rgb;" +
      "vec3 t=texture2D(T,v).rgb;float th=.26+.86*d+.4*d*smoothstep(.2,1.,l);vec3 col=bg*pow(max(t,vec3(.03)),vec3(th));" +
      "vec3 N=normalize(vec3(n*1.05,sqrt(max(.04,1.-min(l*l,.96)))));" +
      "col*=1.-mix(.08,.4,d)*smoothstep(.55,1.,l)*smoothstep(-.7,.9,-n.y+.2);" +
      "col+=mix(t,vec3(1.),.55)*pow(max(dot(N,normalize(vec3(.3,.72,.5))),0.),3.)*(.12+.26*d);" +
      "col+=vec3(1.)*pow(max(dot(N,normalize(vec3(-.42,-.62,.66))),0.),34.)*.95;" +
      "col+=vec3(1.)*smoothstep(.9,.99,dot(N,normalize(vec3(.5,-.5,.72))))*.12;" +
      "float s=cut(texture2D(W,v-vec2(px.x*1.5,px.y*5.)).a)*(.06+.12*d);" +
      "float A=a+(1.-a)*s;vec3 o=clamp(col,0.,1.)*a+t*.18*(1.-a)*s;gl_FragColor=vec4(o,A)*gone;}";
    function sh(type, code) { var s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
    function tex(unit, name, source) {
      var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
      if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.uniform1i(gl.getUniformLocation(pr, name), unit); return t;
    }
    try { tex(2, "B", snapshot()); } catch (err) { return null; }
    tex(0, "W"); tex(1, "T");
    gl.uniform2f(gl.getUniformLocation(pr, "px"), 1 / W, 1 / H);
    var uOff = gl.getUniformLocation(pr, "off"), uGone = gl.getUniformLocation(pr, "gone");
    document.body.appendChild(cv);

    var drops = [], air = [], age = 0, dryT = 0, MAX = small ? 110 : 320;
    var me = {
      count: function () { return drops.length + air.length; },
      /* a drop that has landed on the glass */
      add: function (x, y, r, rgb, o) {
        o = o || {};
        if (r < (small ? 3.4 : 4.4) || drops.length > MAX) { stamp(mc, mtc, x, y, Math.max(1.6, r), rgb, o.sx || 1, o.sy || 1, o.rot || 0); return; }
        drops.push({ x: x, y: y, r: r, c: rgb, sx: o.sx || 1, sy: o.sy || 1, rot: o.rot || 0, v: 0, gap: 1, hold: o.hold === undefined ? rnd(0.1, 2.6) : o.hold, last: y, pop: 0, wob: rnd(0, 9), dead: false });
      },
      /* a drop still flying through the air */
      fly: function (x, y, vx, vy, r, rgb, land) { air.push({ x: x, y: y, vx: vx, vy: vy, r: r, c: rgb, land: land, t: 0 }); },
      /* a fruit bursting against the glass */
      splat: function (x, y, R, rgb) {
        var k, a, d, deep = rgb.map(function (v) { return Math.round(v * 0.9); });
        for (k = 0; k < (small ? 9 : 20); k++) { a = rnd(0, 6.283); d = R * 0.95 * Math.pow(Math.random(), 0.8); me.add(x + Math.cos(a) * d, y + Math.sin(a) * d, R * rnd(0.14, 0.5) * (1.25 - d / R), k % 3 ? rgb : deep, { sx: rnd(0.9, 1.25), sy: rnd(0.85, 1.15), rot: a, hold: rnd(0.15, 1.9) }); }
        for (k = 0; k < (small ? 24 : 64); k++) {
          a = rnd(0, 6.283); d = R * (0.7 + Math.pow(Math.random(), 2) * 3.2); var r = Math.max(1.5, R * Math.pow(Math.random(), 2.2) * 0.2 + 1.6);
          me.add(x + Math.cos(a) * d, y + Math.sin(a) * d, r, k % 4 ? rgb : deep, { sx: rnd(1, 1.7), sy: rnd(0.75, 1), rot: a + rnd(-0.25, 0.25), hold: rnd(0.4, 3) });
        }
      },
      step: function (dt, hurry) {
        age += dt; var G = H * 0.9;
        air.forEach(function (o) {
          o.t += dt; o.vy += G * dt; o.vx *= Math.exp(-0.9 * dt); o.vy *= Math.exp(-0.6 * dt); o.x += o.vx * dt; o.y += o.vy * dt;
          if (o.land && o.t > o.land) { o.dead = true; if (o.x > -20 && o.x < W + 20 && o.y > -20 && o.y < H + 20) me.add(o.x, o.y, o.r, o.c, { sx: rnd(0.9, 1.2), sy: rnd(0.9, 1.2) }); }
          if (o.y > H + 40 || o.x < -60 || o.x > W + 60) o.dead = true;
        });
        air = air.filter(function (o) { return !o.dead; });
        dryT += dt * (hurry ? 5 : 1);
        if (dryT > 0.11) { dryT = 0; mc.globalCompositeOperation = "destination-out"; mc.fillStyle = "rgba(0,0,0," + (age > 5 || hurry ? 0.026 : 0.012) + ")"; mc.fillRect(0, 0, ms.width, ms.height); mc.globalCompositeOperation = "source-over"; }
        var i, j, o, p;
        for (i = 0; i < drops.length; i++) {
          o = drops[i]; if (o.dead) continue;
          o.hold -= dt; o.pop = Math.min(1, o.pop + dt * 9);
          o.r -= dt * ((age > 6 ? 1.6 : 0.25) + (hurry ? 14 : 0)) * (o.r > 12 ? 1.3 : 1);
          if (o.r < 2.6) { stamp(mc, mtc, o.x, o.y, Math.max(1.4, o.r), o.c, 1, 1, 0); o.dead = true; continue; }
          if (o.hold < 0 && o.r > (small ? 5 : 6)) {
            /* heavy drops run, catch, and run again */
            var want = Math.min(H * 0.75, (o.r - 3) * 17) * (0.45 + 0.55 * Math.sin(o.wob + o.y * 0.021) * Math.sin(o.wob * 2 + o.y * 0.008));
            o.v += (Math.max(6, want) - o.v) * Math.min(1, dt * 3.4);
            o.y += o.v * dt; o.x += Math.sin(o.y * 0.024 + o.wob) * o.v * dt * 0.11;
            o.rot = 0; o.sx += (0.9 - o.sx) * dt * 5; o.sy += (1 + Math.min(0.34, o.v / 520) - o.sy) * dt * 5;
            mc.globalCompositeOperation = "destination-out"; mc.beginPath(); mc.arc(o.x * q, (o.y - o.r * 0.3) * q, o.r * 0.72 * q, 0, 6.283); mc.fill(); mc.globalCompositeOperation = "source-over";
            if (o.y - o.last > o.gap * o.r) {
              var tr = o.r * (Math.random() < 0.16 ? rnd(0.26, 0.42) : rnd(0.09, 0.22)); o.last = o.y; o.gap = rnd(0.45, 2.6); o.r *= 0.99;
              if (tr > 4.6 && drops.length < MAX + 60) drops.push({ x: o.x + rnd(-0.2, 0.2) * o.r, y: o.y - o.r * 0.9, r: tr, c: o.c, gap: 1, sx: rnd(0.8, 1), sy: rnd(1, 1.3), rot: 0, v: 0, hold: 99, last: o.y, pop: 1, wob: o.wob, dead: false });
              else stamp(mc, mtc, o.x + rnd(-0.22, 0.22) * o.r, o.y - o.r * 0.9, Math.max(1.5, tr), o.c, rnd(0.7, 1), rnd(1, 2.2), 0);
            }
            if (o.y - o.r * 2 > H) { o.dead = true; continue; }
            for (j = 0; j < drops.length; j++) {
              p = drops[j]; if (p === o || p.dead || p.r > o.r) continue;
              var ddx = p.x - o.x, ddy = p.y - o.y, rr = (o.r + p.r) * 0.62;
              if (ddy > -o.r && ddx * ddx + ddy * ddy < rr * rr) { var mass = o.r * o.r + p.r * p.r * 0.75, f = p.r * p.r / mass; o.c = [0, 1, 2].map(function (z) { return Math.round((o.c[z] * (1 - f) + p.c[z] * f) / 8) * 8; }); o.r = Math.min(small ? 17 : 24, Math.sqrt(mass)); o.x += ddx * f; p.dead = true; }
            }
          }
        }
        drops = drops.filter(function (o) { return !o.dead; });
      },
      draw: function (gone) {
        wc.clearRect(0, 0, ws.width, ws.height); wc.drawImage(ms, 0, 0); tc.clearRect(0, 0, ts.width, ts.height); tc.drawImage(mts, 0, 0);
        drops.forEach(function (o) { var b = o.pop < 1 ? 1 + Math.sin(o.pop * 3.14) * 0.35 : 1; stamp(wc, tc, o.x, o.y, o.r * b, o.c, o.sx, o.sy, o.rot); if (o.r > 5) { stamp(wc, tc, o.x + Math.cos(o.wob * 7) * o.r * 0.42, o.y - Math.abs(Math.sin(o.wob * 5)) * o.r * (0.3 + Math.min(0.5, o.v / 300)), o.r * b * (0.58 + 0.2 * Math.sin(o.wob * 3)), o.c, 1, 1, 0, 1); if (o.r > 10) stamp(wc, tc, o.x - Math.cos(o.wob * 4) * o.r * 0.36, o.y - o.r * 0.34, o.r * b * 0.6, o.c, 1, 1, 0, 1); } });
        air.forEach(function (o) { var v = Math.sqrt(o.vx * o.vx + o.vy * o.vy), s = 1 + Math.min(1.1, v / 1100); stamp(wc, tc, o.x, o.y, o.r, o.c, s, 1 / Math.sqrt(s), Math.atan2(o.vy, o.vx), 1); });
        gl.viewport(0, 0, cv.width, cv.height);
        gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ws);
        gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ts);
        gl.uniform1f(uOff, window.scrollY / H); gl.uniform1f(uGone, gone);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
      remove: function () { cv.remove(); var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); }
    };
    return me;
  }

  /* the rounded arch around the cake photo */
  function archPath(g, a) {
    var x = a.left, y = a.top, w = a.width, h = a.height, ry = h * 0.375, bx = w * 0.06, by = h * 0.045;
    g.beginPath(); g.moveTo(x, y + ry); g.ellipse(x + w / 2, y + ry, w / 2, ry, 0, Math.PI, 0); g.lineTo(x + w, y + h - by);
    g.ellipse(x + w - bx, y + h - by, bx, by, 0, 0, Math.PI / 2); g.lineTo(x + bx, y + h); g.ellipse(x + bx, y + h - by, bx, by, 0, Math.PI / 2, Math.PI); g.closePath();
  }

  function start() {
    clearTimeout(safety);
    var W = window.innerWidth, H = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, small ? 1.2 : 1.5);
    var cv = layer(W * dpr, H * dpr), g = cv.getContext("2d"); if (!g) { done(); return; }
    cv.className = "bang"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
    var wet = preWet;
    var A = archEl.getBoundingClientRect(), cx = A.left + A.width / 2, cy = Math.min(A.top + A.height * 0.5, H * 0.84);
    var unit = Math.sqrt(W * H), floor = H - (small ? 58 : 0), low = Math.max(0, cy / H - 0.5), side = (cx / W - 0.5);
    var CHARGE = 1.25, END = 14, headH = document.querySelector(".site-header").offsetHeight;

    var puff = layer(160, 160), pg = puff.getContext("2d");
    for (var b = 0; b < 16; b++) {
      var bx = 80 + rnd(-34, 34), by = 80 + rnd(-34, 34), br = rnd(20, 44), gr = pg.createRadialGradient(bx, by, 0, bx, by, br);
      gr.addColorStop(0, "rgba(255,244,236,.24)"); gr.addColorStop(1, "rgba(255,244,236,0)"); pg.fillStyle = gr; pg.fillRect(0, 0, 160, 160);
    }

    var fruit = [], i, a, sp, size = small ? 0.5 : 0.74;
    function whole(s, o) { var f = { im: s.im, s: s, ratio: s.im.naturalHeight / s.im.naturalWidth, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rot: rnd(0, 6.28), vr: rnd(-9, 9), hits: 0, stay: 2, out: false, sq: 0, k: Math.random() }; for (var n in o) f[n] = o[n]; return f; }
    function wide(s) { var r = Math.random(); return (r < 0.28 ? rnd(34, 58) : r < 0.75 ? rnd(60, 112) : rnd(115, 180)) * size * (s.tiny ? 0.5 : 1); }
    for (i = 0; i < (small ? 34 : 74); i++) {
      var s = sprites[i % sprites.length]; a = i / (small ? 34 : 74) * 6.283 + rnd(-0.3, 0.3); sp = unit * rnd(0.9, 3.9);
      fruit.push(whole(s, { w: wide(s), ring: a, vx: Math.cos(a) * sp * (W > H ? 1.1 : 0.75) - side * unit * 1.5, vy: Math.sin(a) * sp * 0.85 - unit * (0.5 + low * 3.2), vz: rnd(-0.3, 0.5), z: rnd(-0.25, 0.15) }));
    }
    /* torn pieces leave with the blast too */
    for (i = 0; i < (small ? 22 : 70); i++) {
      var bs = sprites[i % sprites.length], pc = broken[bs.n][i % broken[bs.n].length]; a = rnd(0, 6.283); sp = unit * rnd(0.6, 3.4);
      fruit.push(whole(bs, { im: pc.im, piece: true, w: wide(bs) * 0.95, vx: Math.cos(a) * sp - side * unit * 1.4, vy: Math.sin(a) * sp * 0.85 - unit * (0.45 + low * 3), vz: rnd(-0.3, 0.6), vr: rnd(-13, 13), stay: 1 }));
    }
    /* these come straight at the visitor and burst on the screen */
    var spots = small ? [[0.22, 0.2], [0.8, 0.33], [0.3, 0.56], [0.72, 0.74], [0.5, 0.1]] : [[0.13, 0.24], [0.42, 0.16], [0.3, 0.72], [0.52, 0.5], [0.86, 0.2], [0.93, 0.68], [0.68, 0.84], [0.08, 0.6]];
    spots.forEach(function (p, n) {
      var s = sprites[n % sprites.length]; if (s.tiny) s = sprites[(n + 3) % sprites.length];
      fruit.push(whole(s, { w: rnd(96, 140) * (small ? 0.62 : 0.86), hitAt: 0.34 + n * (small ? 0.2 : 0.17) + rnd(0, 0.1), tx: (p[0] + rnd(-0.05, 0.05)) * W, ty: (p[1] + rnd(-0.05, 0.05)) * H, vr: rnd(-6, 6), out: true }));
    });
    /* second wave */
    for (i = 0; i < (small ? 18 : 36); i++) {
      var d = sprites[Math.floor(rnd(0, sprites.length))], zz = rnd(-0.6, 0.35);
      fruit.push(whole(d, { w: rnd(42, 128) * size * (d.tiny ? 0.5 : 1), born: rnd(0.9, 4.4), x: (rnd(0.02, 0.98) * W - cx) * (1 - zz * 0.55), y: (-cy - 170) * (1 - zz * 0.55), z: zz, vx: rnd(-80, 80), vy: rnd(20, 150), vr: rnd(-2.4, 2.4), out: true, stay: Math.floor(rnd(1, 3)) }));
    }
    var clouds = [];
    for (i = 0; i < (small ? 12 : 20); i++) { a = rnd(0, 6.28); sp = unit * rnd(0.2, 1.2); clouds.push({ x: 0, y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.75, s: rnd(0.2, 0.44) * unit, rot: rnd(0, 6), life: rnd(0.5, 0.95) }); }

    function juice(x, y, n, rgb, power, up) {
      for (var k = 0; k < n; k++) {
        var an = rnd(0, 6.283), v = unit * rnd(0.1, 1) * power, r = (Math.pow(Math.random(), 2.2) * 9 + 2) * (small ? 0.75 : 1);
        if (wet) wet.fly(x, y, Math.cos(an) * v, Math.sin(an) * v - unit * (up || 0), r, rgb, Math.random() < 0.42 ? rnd(0.12, 0.9) : 0);
        else loose.push({ x: x, y: y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - unit * (up || 0), r: r, c: "rgb(" + rgb.join() + ")", life: rnd(0.6, 1.8) });
      }
    }
    var loose = [];   /* plain drops, only where the liquid layer is not available */
    function smash(o, x, y, w, glass) {
      var rgb = o.s.look.juice, parts = broken[o.s.n];
      parts.forEach(function (p) {
        var v = unit * rnd(0.12, glass ? 0.34 : 0.6);
        fruit.push(whole(o.s, { im: p.im, piece: true, w: w, out: true, free: true, x: x, y: y, rot: o.rot, vx: p.dx * v, vy: p.dy * v - unit * (glass ? 0.02 : 0.32), vr: rnd(-5, 5) * (glass ? 0.35 : 1), stick: glass ? rnd(0.35, 1.7) : 0, stay: 0 }));
      });
      juice(x, y, glass ? (small ? 12 : 20) : (small ? 6 : 10), rgb, glass ? 0.8 : 0.6, glass ? 0.05 : 0.3);
      if (wet && glass) wet.splat(x, y, w * 0.55, rgb);
    }

    var t = 0, last = 0, banged = false;
    function bang() {
      banged = true; root.classList.remove("before-bang");
      var shake = [];
      for (var s = 0; s < 14; s++) { var f = (1 - s / 14) * 18; shake.push({ transform: "translate(" + rnd(-f, f) + "px," + rnd(-f, f) + "px) rotate(" + rnd(-f, f) * 0.05 + "deg)" }); }
      shake.push({ transform: "none" });
      document.querySelectorAll(".hero-grid, .site-header .bar").forEach(function (n) { n.animate(shake, { duration: 760, easing: "ease-out" }); });
      archEl.animate([{ transform: "scale(.955)" }, { transform: "scale(1.06)", offset: 0.12 }, { transform: "scale(.985)", offset: 0.4 }, { transform: "none" }], { duration: 900, easing: "ease-out" });
      heroFruit.forEach(function (n) {
        var r = n.getBoundingClientRect(), dx = cx - r.left - r.width / 2, dy = cy - r.top - r.height / 2;
        n.animate([{ translate: dx + "px " + dy + "px", scale: 0.15, opacity: 0 }, { opacity: 1, offset: 0.12 }, { translate: -dx * 0.06 + "px " + -dy * 0.06 + "px", scale: 1.1, offset: 0.55, easing: "cubic-bezier(.4,0,.3,1)" }, { translate: "0px 0px", scale: 1, opacity: 1 }], { duration: rnd(1700, 2600), easing: "cubic-bezier(.08,.75,.2,1)" });
      });
      /* the wave of juice that hits the screen */
      var cols = sprites.map(function (s) { return s.look.juice; }), k, an, v;
      var CLEAR = [[248, 251, 252], [252, 240, 238], [255, 244, 226], [244, 250, 240]], mixed = function (n) { return n % 5 < 3 ? CLEAR[n % 4] : cols[n % cols.length]; };
      for (k = 0; k < (small ? 110 : 400); k++) { an = rnd(0, 6.283); v = unit * rnd(0.3, 3.4); var c = mixed(k), r = (Math.pow(Math.random(), 2.7) * 18 + 2) * (small ? 0.72 : 1);
        if (wet) wet.fly(cx + Math.cos(an) * A.width * 0.4, cy + Math.sin(an) * A.height * 0.3, Math.cos(an) * v - side * unit, Math.sin(an) * v - unit * (0.3 + low * 2.6), r, c, rnd(0.12, 0.95)); else if (k % 2) loose.push({ x: cx, y: cy, vx: Math.cos(an) * v, vy: Math.sin(an) * v - unit * 0.4, r: r * 0.6, c: "rgb(" + c.join() + ")", life: rnd(0.8, 2.2) }); }
      if (wet) for (k = 0; k < (small ? 170 : 620); k++) wet.add(rnd(0, W), rnd(0, H), Math.pow(Math.random(), 3) * 3.4 + 1.3, mixed(k * 7));
    }
    function sprite(o, x, y, s, rot, al, qx, qy) {
      var w = o.w * s, h = w * o.ratio;
      g.globalAlpha = al; g.save(); g.translate(x, y); if (qx) g.scale(qx, qy); g.rotate(rot); g.drawImage(o.im, -w / 2, -h / 2, w, h); g.restore();
    }
    /* has this fruit cleared the edge of the cake photo? */
    function clear(X, Y, r) { return X < A.left - r || X > A.left + A.width + r || Y < A.top + A.height * 0.1 - r || Y > A.top + A.height + r; }
    function hide() { g.save(); g.globalAlpha = 1; g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; archPath(g, A); g.fill(); g.restore(); }
    function glow(p, grow) {
      var gl = g.createRadialGradient(cx, cy, A.width * 0.2, cx, cy, A.width * grow);
      gl.addColorStop(0, "rgba(255,232,190," + p + ")"); gl.addColorStop(0.5, "rgba(255,178,160," + p * 0.5 + ")"); gl.addColorStop(1, "rgba(255,190,170,0)");
      g.globalAlpha = 1; g.fillStyle = gl; g.fillRect(0, 0, W, H);
    }

    var shook = false, slow = 0, odd = false, hold = 0;
    function frame(now) {
      if (!last) last = now;
      var gap = now - last, dt = Math.min(gap / 1000, 0.034); last = now; t += dt;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      A = archEl.getBoundingClientRect();

      if (t < CHARGE) {
        /* fruit swells out from behind the cake photo, trembles, then is sucked back in */
        var p = t / CHARGE, peek = p < 0.68 ? 1 - Math.pow(1 - p / 0.68, 3) : 1 - Math.pow((p - 0.68) / 0.32, 2), tr = p * p * 5;
        if (!shook && p > 0.25) { shook = true; var sk = []; for (var z = 0; z < 22; z++) { var m = z / 22 * 4; sk.push({ transform: "translate(" + rnd(-m, m) + "px," + rnd(-m, m) + "px) scale(" + (1 - Math.max(0, z - 13) / 22 * 0.1) + ")" }); } archEl.animate(sk, { duration: CHARGE * 750, easing: "linear" }); }
        glow(0.85 * p, 0.75 + 0.45 * p);
        fruit.forEach(function (o) {
          if (o.ring === undefined) return;
          var R = 0.3 + 0.185 * peek + (o.k - 0.5) * 0.035 * peek, an = o.ring + p * 0.5 * (o.k > 0.5 ? 1 : -1), ox = Math.cos(an), oy = Math.sin(an);
          /* follow the outline of the arch rather than a circle */
          var sq = Math.pow(Math.pow(Math.abs(ox), 3.2) + Math.pow(Math.abs(oy), 3.2), -1 / 3.2); if (oy < -0.3) sq = 1;
          sprite(o, A.left + A.width / 2 + ox * sq * A.width * R + rnd(-tr, tr), A.top + A.height / 2 + oy * sq * A.height * R + rnd(-tr, tr), 0.86, o.rot + p * o.vr * 0.25, 1);
        });
        hide();
        g.clearRect(0, 0, W, headH); g.clearRect(0, floor, W, H);
      } else {
        if (!banged) bang();
        var e = t - CHARGE, G = unit * 0.62, drag = Math.exp(-1.35 * dt);
        /* 1. everything still behind the cake */
        if (e < 0.6) glow(1 - e / 0.6, 1 + e * 3.4);
        var draw = function (o, back) {
          if (o.dead || o.born && e < o.born || (back ? o.out : !o.out)) return;
          var s = 1 / Math.max(0.28, 1 - o.z * 0.55), X = o.free ? o.x : cx + o.x * s, Y = o.free ? o.y : cy + o.y * s, v = Math.sqrt(o.vx * o.vx + o.vy * o.vy) * s;
          if (v > 560 && !o.hitAt) for (var m = 2; m > 0; m--) sprite(o, X - o.vx * s * 0.007 * m, Y - o.vy * s * 0.007 * m, s, o.rot - o.vr * 0.007 * m, 0.16 * (3 - m));
          sprite(o, X, Y, s, o.rot, o.al === undefined ? 1 : o.al, o.qx, o.qy);
        };
        fruit.forEach(function (o) {
          if (o.dead || (o.born && e < o.born)) return;
          if (o.hitAt) {
            /* straight at the glass */
            var f = Math.min(1, e / o.hitAt), k = f * f; o.free = true; o.z = 0; o.rot += o.vr * dt;
            o.x = cx + (o.tx - cx) * f; o.y = cy + (o.ty - cy) * f - Math.sin(f * 3.14) * H * 0.06; o.qx = o.qy = 0.16 + 0.95 * k; o.al = Math.min(1, f * 5);
            if (f >= 1) { o.qx = o.qy = 1; o.dead = true; smash(o, o.tx, o.ty, o.w, true); }
            return;
          }
          if (o.stick > 0) { /* pulp clinging to the screen, sliding before it lets go */
            o.stick -= dt; o.vx *= Math.exp(-9 * dt); o.vy = o.vy * Math.exp(-9 * dt) + unit * 0.06 * dt * 3; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * 0.05 * dt; return;
          }
          o.vy += G * dt; o.vx *= drag; o.vy *= drag; o.vz *= Math.exp(-0.9 * dt); o.z += o.vz * dt; o.rot += o.vr * dt; o.vr *= Math.exp(-0.35 * dt); o.x += o.vx * dt; o.y += o.vy * dt;
          var s = o.free ? 1 : 1 / Math.max(0.28, 1 - o.z * 0.55), X = o.free ? o.x : cx + o.x * s, Y = o.free ? o.y : cy + o.y * s, rad = o.w * s * 0.42;
          if (!o.out && clear(X, Y, rad)) o.out = true;
          if (o.out && Y > floor - rad && o.vy > 0 && o.hits < o.stay && o.z < 0.8) {
            o.hits++;
            if (!o.piece && Math.random() < 0.5) { o.dead = true; smash(o, X, floor - rad, o.w * s, false); return; }
            if (!o.free) o.y = (floor - rad - cy) / s; o.vy *= -rnd(0.3, 0.45); o.vx = o.vx * 0.7 + rnd(-40, 40); o.vr = o.vx / Math.max(20, rad) * 0.8; o.sq = 1;
            juice(X, floor - 4, o.piece ? 1 : 3, o.s.look.juice, 0.3, 0.16);
          }
          /* soft fruit flattens as it lands */
          if (o.sq > 0.01) { o.sq *= Math.exp(-7 * dt); o.qx = 1 + o.sq * 0.28; o.qy = 1 - o.sq * 0.3; }
          if (Y - rad > H + 60 || X < -420 || X > W + 420) { o.dead = true; return; }
          if (o.z > 1.05) { o.al = Math.max(0, 1 - (o.z - 1.05) * 2.4); if (!o.al) o.dead = true; }
        });
        fruit.forEach(function (o) { draw(o, true); });
        hide();
        /* 2. everything that has burst out */
        if (e < 0.36) {
          var qf = e / 0.36, fl = g.createRadialGradient(cx, cy, 0, cx, cy, unit * (0.4 + 1.2 * qf));
          fl.addColorStop(0, "rgba(255,255,250," + 0.6 * (1 - qf) + ")"); fl.addColorStop(0.4, "rgba(255,222,196," + 0.55 * (1 - qf) + ")"); fl.addColorStop(1, "rgba(255,200,190,0)");
          g.globalAlpha = 1; g.fillStyle = fl; g.fillRect(0, 0, W, H);
        }
        [[0, 1, 1.9, 54, 0.75], [0.12, 1.1, 1.3, 30, 0.5]].forEach(function (k) {
          var w2 = (e - k[0]) / k[1]; if (w2 < 0 || w2 >= 1) return;
          g.globalAlpha = (1 - w2) * k[4]; g.strokeStyle = "#FFF6E6"; g.lineWidth = k[3] * (1 - w2) + 1; g.beginPath(); g.arc(cx, cy, unit * k[2] * (1 - Math.pow(1 - w2, 3)), 0, 6.283); g.stroke();
        });
        clouds.forEach(function (o) {
          var l = e / o.life; if (l >= 1) return;
          o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= Math.exp(-2.6 * dt); o.vy *= Math.exp(-2.6 * dt); var s = o.s * (0.5 + 1.5 * Math.sqrt(l));
          g.globalAlpha = (1 - l) * 0.5; g.drawImage(puff, cx + o.x - s / 2, cy + o.y - s / 2, s, s);
        });
        loose.forEach(function (o) { o.life -= dt; if (o.life < 0) return; o.vy += G * dt; o.x += o.vx * dt; o.y += o.vy * dt; g.globalAlpha = Math.min(1, o.life * 2); g.fillStyle = o.c; g.beginPath(); g.arc(o.x, o.y, o.r, 0, 6.283); g.fill(); });
        fruit.forEach(function (o) { draw(o, false); });
        fruit = fruit.filter(function (o) { return !o.dead; });
        if (wet) { var hurry = window.scrollY > 40 || t > END - 2.5; /* a struggling device refreshes the liquid every second frame */
          slow += (gap > 24 ? 1 : -0.5); slow = Math.max(0, Math.min(60, slow)); odd = !odd; hold += dt;
          if (slow < 14 || odd) { wet.step(Math.min(hold, 0.05), hurry); hold = 0; wet.draw(Math.max(0, Math.min(1, (END - t) / 1.2)) * Math.max(0, 1 - window.scrollY / (H * 0.45))); } }
      }
      g.globalAlpha = 1;
      if (t < END) requestAnimationFrame(frame);
      else { cv.remove(); if (wet) wet.remove(); }
    }
    requestAnimationFrame(frame);
  }
})();
