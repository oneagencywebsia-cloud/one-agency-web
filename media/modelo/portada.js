/* Portadas: el anillo líquido del inicio y los cordones que escriben el nombre */
(function () {
  var calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var movil = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
  var listo = document.fonts ? document.fonts.ready : Promise.resolve();
  var AZUL = [59, 130, 246], VIOLETA = [139, 92, 246], NARANJA = [249, 115, 22];
  function tono(x) {
    x = ((x % 1) + 1) % 1;
    var a = AZUL, b = VIOLETA, f = x * 3;
    if (f >= 2) { a = NARANJA; b = AZUL; f -= 2; } else if (f >= 1) { a = VIOLETA; b = NARANJA; f -= 1; }
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  function rgb(c, luz, a) {
    var v = c.map(function (k) { return Math.round(luz > 0 ? k + (255 - k) * luz : k * (1 + luz)); });
    return 'rgba(' + v.join(',') + ',' + a + ')';
  }
  function suave(k) { k = Math.max(0, Math.min(1, k)); return 1 - Math.pow(1 - k, 3); }
  function medida(c, tope) {
    var d = Math.min(tope, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight;
    if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
    return [W, H, d];
  }
  /* bucle que solo dibuja con la portada a la vista */
  function bucle(zona, pinta) {
    var ve = true, raf = 0, antes = 0, previo = 0, tiempo = 0;
    function cuadro(ms) {
      raf = 0;
      if (!ve) return;
      if (!(movil && ms - antes < 30) && !document.querySelector('#mnav.open')) { antes = ms; tiempo += previo ? Math.min(.05, (ms - previo) / 1000) : 0; previo = ms; if (pinta(tiempo) === false) return; }
      raf = requestAnimationFrame(cuadro);
    }
    var sigue = function () { if (!raf && ve) raf = requestAnimationFrame(cuadro); };
    new IntersectionObserver(function (e) { ve = e[0].isIntersecting; sigue(); }).observe(zona);
    sigue();
    return sigue;
  }

  /* ---------- inicio: un anillo en 3D, como el del logo, con su estrella en órbita ---------- */
  var portada = document.querySelector('.portada');
  if (portada) {
    var atras = portada.querySelector('.anillo-atras'), delante = portada.querySelector('.anillo-delante');
    var xa = atras.getContext('2d'), xd = delante.getContext('2d');
    var meta = [0, 0], mira = [0, 0], hundido = 0;
    addEventListener('pointermove', function (e) { meta = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; }, { passive: true });
    var N = movil ? 260 : 420, L = [-.35, -.75, .56];

    var anillo = function (t) {
      var m = medida(atras, movil ? 1.5 : 2); medida(delante, movil ? 1.5 : 2);
      var W = m[0], H = m[1], d = m[2];
      [xa, xd].forEach(function (x) { x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); });
      mira[0] += (meta[0] - mira[0]) * .05; mira[1] += (meta[1] - mira[1]) * .05;
      hundido += (Math.min(1, Math.max(0, scrollY / (H || 1))) - hundido) * .08;
      var baja = hundido;
      var nace = calma ? 1 : suave(t / 2.2);
      var R = Math.min(W * (W < 700 ? .56 : .42), H * .62) * (.7 + .3 * nace) * (1 + baja * .25);
      var cx = W / 2, cy = H * .5;
      var inc = -.56 + mira[1] * .3 - baja * .5, lado = -.22 + mira[0] * .45 + (1 - nace) * 1.6, giro = t * .12 + baja * 1.4;
      var ci = Math.cos(inc), si = Math.sin(inc), cl = Math.cos(lado), sl = Math.sin(lado), F = R * 3.2;
      function proy(x, y, z) {
        var y1 = y * ci - z * si, z1 = y * si + z * ci, x2 = x * cl - y1 * sl, y2 = x * sl + y1 * cl, e = F / (F - z1);
        return [cx + x2 * e, cy + y2 * e, z1];
      }
      /* punto de la cinta: a = vuelta al anillo, s = de un borde al otro */
      function punto(a, s, r, hilo) {
        var fi = a * 1.5 + t * .35 + hilo, ancho = R * .12 * (1 + .35 * Math.sin(a * 3 - t * .6));
        var rad = R * r + Math.cos(fi) * ancho * s;
        return proy(rad * Math.cos(a), Math.sin(fi) * ancho * s + R * .025 * Math.sin(a * 4 + t + hilo), rad * Math.sin(a));
      }
      var caras = [], tope = Math.PI * 2 * nace;
      for (var i = 0; i < N; i++) {
        var a0 = i / N * tope, a1 = (i + 1.6) / N * tope, q = [punto(a0 + giro, -1, 1, 0), punto(a1 + giro, -1, 1, 0), punto(a1 + giro, 1, 1, 0), punto(a0 + giro, 1, 1, 0)];
        var u = [q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]], v = [q[3][0] - q[0][0], q[3][1] - q[0][1], q[3][2] - q[0][2]];
        var n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]) || 1;
        var dif = Math.abs((n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / l);
        caras.push({ q: q, z: (q[0][2] + q[2][2]) / 2, c: tono(i / N + t * .03), luz: dif, brillo: Math.pow(dif, 14) });
      }
      caras.sort(function (p, q) { return p.z - q.z; });
      caras.forEach(function (k) {
        var x = k.z < 0 ? xa : xd, lejos = .55 + .45 * (k.z / R + 1) / 2;
        x.fillStyle = rgb(k.c, Math.min(.85, k.brillo * .9 + (k.luz - .55) * .5 + (1 - lejos) * .7), 1);
        x.beginPath(); x.moveTo(k.q[0][0], k.q[0][1]);
        for (var j = 1; j < 4; j++) x.lineTo(k.q[j][0], k.q[j][1]);
        x.closePath(); x.fill();
      });
      /* hebras sueltas alrededor */
      [[1.16, 1.3, .55], [.86, 2.7, .4], [1.24, 4.2, .3]].forEach(function (h, k) {
        var antes = punto(giro, .2, h[0], h[1]);
        for (var i = 1; i <= 90; i++) {
          var p = punto(giro * (1 + k * .3) + i / 90 * tope, .2, h[0], h[1]), x = p[2] < 0 ? xa : xd;
          x.strokeStyle = rgb(tono(i / 90 + k / 3), .1, h[2]); x.lineWidth = 1.4;
          x.beginPath(); x.moveTo(antes[0], antes[1]); x.lineTo(p[0], p[1]); x.stroke(); antes = p;
        }
      });
      /* la estrella naranja */
      var pa = punto(t * .5 - 1.2, 0, 1.3, 0), xs = pa[2] < 0 ? xa : xd, rs = (movil ? 10 : 15) * (calma ? 1 : suave((t - 1.4) / .8)) * (1 + .12 * Math.sin(t * 2.4));
      if (rs > 0) {
        var g = xs.createRadialGradient(pa[0], pa[1], 0, pa[0], pa[1], rs * 3.4);
        g.addColorStop(0, 'rgba(249,115,22,.55)'); g.addColorStop(1, 'rgba(249,115,22,0)');
        xs.fillStyle = g; xs.fillRect(pa[0] - rs * 4, pa[1] - rs * 4, rs * 8, rs * 8);
        xs.fillStyle = '#F97316'; xs.beginPath(); xs.moveTo(pa[0], pa[1] - rs);
        [[rs, 0], [0, rs], [-rs, 0], [0, -rs]].forEach(function (p) { xs.quadraticCurveTo(pa[0], pa[1], pa[0] + p[0], pa[1] + p[1]); });
        xs.fill();
      }
      if (calma) return false;
    };
    bucle(portada, anillo);
    requestAnimationFrame(function () { portada.classList.add('viva'); });
  }

  /* ---------- Método y Nosotros: los cordones llegan y escriben el nombre ---------- */
  var cab = document.querySelector('html.noche .cab-liq'), titulo = cab && cab.querySelector('.tit-b');
  if (!cab || !titulo) return;
  if (calma) { cab.classList.add('escrito'); return; }
  var lz = document.createElement('canvas'); lz.className = 'pluma'; lz.setAttribute('aria-hidden', 'true'); cab.appendChild(lz);
  var x = lz.getContext('2d'); if (!x) { cab.classList.add('escrito'); return; }

  /* se copian las palabras donde las ha puesto el navegador y de ahí salen los puntos */
  function muestra(lienzo, W, H, paso) {
    var base = lienzo.getBoundingClientRect(), copia = document.createElement('canvas'); copia.width = W; copia.height = H;
    var cx = copia.getContext('2d', { willReadFrequently: true }), st = getComputedStyle(titulo);
    cx.font = st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily; cx.textBaseline = 'middle'; cx.fillStyle = '#000';
    var nodo = titulo.firstChild, re = /\S+/g, palabra, rango = document.createRange();
    while ((palabra = re.exec(nodo.textContent))) {
      rango.setStart(nodo, palabra.index); rango.setEnd(nodo, palabra.index + palabra[0].length);
      var r = rango.getBoundingClientRect();
      cx.save(); cx.translate(r.left - base.left, r.top - base.top + r.height / 2); cx.scale(r.width / cx.measureText(palabra[0]).width, 1); cx.fillText(palabra[0], 0, 0); cx.restore();
    }
    var d = cx.getImageData(0, 0, W, H).data, puntos = [];
    for (var py = 0; py < H; py += paso) for (var px = (py / paso % 2) * (paso / 2); px < W; px += paso) if (d[((py | 0) * W + (px | 0)) * 4 + 3] > 128) puntos.push([px, py]);
    return puntos;
  }

  /* al pasar el ratón o el dedo, las letras cercanas se vuelven polvo fino y regresan */
  function polvo() {
    var c = document.createElement('canvas'); c.className = 'pluma polvo'; c.setAttribute('aria-hidden', 'true'); cab.appendChild(c);
    var x = c.getContext('2d'), puntos = [], ancho = 0, alto = 0, raton = [0, 0], fuerza = 0, meta = 0, raf = 0, R = movil ? 62 : 110;
    function hueco() {
      if (fuerza < .02) { titulo.style.webkitMaskImage = titulo.style.maskImage = ''; return; }
      var a = c.getBoundingClientRect(), b = titulo.getBoundingClientRect();
      var g = 'radial-gradient(circle ' + R + 'px at ' + (raton[0] - (b.left - a.left)) + 'px ' + (raton[1] - (b.top - a.top)) + 'px, rgba(0,0,0,' + (1 - fuerza) + ') 45%, #000 100%)';
      titulo.style.webkitMaskImage = titulo.style.maskImage = g;
    }
    function cuadro(ms) {
      var m = medida(c, 2), t = ms / 1000;
      if (m[0] !== ancho || m[1] !== alto) { ancho = m[0]; alto = m[1]; puntos = muestra(c, ancho, alto, 3); }
      fuerza += (meta - fuerza) * .14;
      x.setTransform(m[2], 0, 0, m[2], 0, 0); x.clearRect(0, 0, ancho, alto); hueco();
      if (fuerza > .02) puntos.forEach(function (p, i) {
        var dx = p[0] - raton[0], dy = p[1] - raton[1], l = Math.hypot(dx, dy);
        if (l > R) return;
        var k = (1 - l / R) * fuerza, sale = k * 9 / (l || 1);
        var px = p[0] + dx * sale + Math.sin(t * 3 + i) * 1.8 * k, py = p[1] + dy * sale + Math.cos(t * 2.6 + i * 1.7) * 1.8 * k;
        x.fillStyle = rgb(tono(p[0] / ancho * .66 + .02), .6, Math.min(1, fuerza * (1 - l / R) * 3));
        x.fillRect(px - 1, py - 1, 2.1, 2.1);
      });
      raf = meta || fuerza > .02 ? requestAnimationFrame(cuadro) : 0;
      if (!raf) { fuerza = 0; hueco(); x.clearRect(0, 0, ancho, alto); }
    }
    function toca(e) {
      var a = c.getBoundingClientRect(), b = titulo.getBoundingClientRect();
      raton = [e.clientX - a.left, e.clientY - a.top];
      meta = e.clientX > b.left - 30 && e.clientX < b.right + 30 && e.clientY > b.top - 30 && e.clientY < b.bottom + 30 ? 1 : 0;
      if (!raf && meta) raf = requestAnimationFrame(cuadro);
    }
    function suelta() { meta = 0; }
    cab.addEventListener('pointermove', toca, { passive: true }); cab.addEventListener('pointerdown', toca, { passive: true });
    cab.addEventListener('pointerleave', suelta); cab.addEventListener('pointercancel', suelta);
    cab.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') suelta(); });
  }

  listo.then(function () {
    var m = medida(lz, movil ? 1.5 : 2), W = m[0], H = m[1];
    var puntos = muestra(lz, W, H, movil ? 4 : 5);
    var max = movil ? 750 : 1500;
    while (puntos.length > max) puntos.splice(Math.random() * puntos.length | 0, 1);
    if (!puntos.length) { cab.classList.add('escrito'); return; }
    /* cada punto viaja por uno de los tres cordones que entran en la pantalla */
    var bocas = [[-W * .15, H * .2], [W * 1.15, H * .42], [-W * .1, H * .92]];
    var hilos = puntos.map(function (p) {
      var k = Math.min(2, Math.max(0, Math.floor(p[0] / W * 3))), o = bocas[k], az = Math.random();
      return { o: [o[0] + (Math.random() - .5) * 60, o[1] + (Math.random() - .5) * 90], p: p,
        c: [W * (k === 1 ? .2 : .75) + (Math.random() - .5) * W * .12, H * (k === 2 ? .35 : .78) + (Math.random() - .5) * 70],
        ini: .15 + p[0] / W * .9 + az * .35, dur: 1.25 + az * .5, col: rgb(tono(p[0] / W * .66 + .02), .25, 1), g: 1 + az * 1.3 };
    });
    function en(h, k) { var u = 1 - k; return [u * u * h.o[0] + 2 * u * k * h.c[0] + k * k * h.p[0], u * u * h.o[1] + 2 * u * k * h.c[1] + k * k * h.p[1]]; }
    bucle(cab, function (t) {
      x.setTransform(m[2], 0, 0, m[2], 0, 0); x.clearRect(0, 0, W, H);
      x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
      hilos.forEach(function (h) {
        var k = suave((t - h.ini) / h.dur); if (t < h.ini) return;
        var cola = Math.max(0, k - .16 * (1 - k)), a = en(h, cola), b = en(h, (cola + k) / 2), c = en(h, k);
        x.strokeStyle = h.col; x.lineWidth = h.g; x.globalAlpha = .9;
        x.beginPath(); x.moveTo(a[0], a[1]); x.quadraticCurveTo(b[0], b[1], c[0] + .6, c[1]); x.stroke();
      });
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      if (t > 2.5) cab.classList.add('escrito');
      if (t > 3.6) { lz.remove(); if (cab.querySelector('.cab-sello')) polvo(); return false; }
    });
  });
})();
