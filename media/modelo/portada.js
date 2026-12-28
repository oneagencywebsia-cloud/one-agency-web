/* Portadas: letras de partículas, el campo del inicio y la órbita de Nosotros */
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

  /* ---------- letras hechas de partículas: entran por los lados y se apartan al tocarlas ---------- */
  function azar(n) { var v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }
  var bolas = {};
  function bola(c) {
    var k = (c[0] & 240) + ',' + (c[1] & 240) + ',' + (c[2] & 240);
    if (!bolas[k]) {
      var col = k.split(',').map(Number), o = document.createElement('canvas'); o.width = o.height = 16; var y = o.getContext('2d');
      var g = y.createRadialGradient(6.5, 6, 0, 8, 8, 8);
      g.addColorStop(0, rgb(col, .7, 1)); g.addColorStop(.45, rgb(col, .05, 1)); g.addColorStop(.8, rgb(col, -.1, .95)); g.addColorStop(1, rgb(col, -.1, 0));
      y.fillStyle = g; y.fillRect(0, 0, 16, 16); bolas[k] = o;
    }
    return bolas[k];
  }

  /* zona: la portada; lienzo: cubre la zona; puntos(W, H) devuelve [x, y, radio, color] */
  function particulas(zona, lienzo, puntos) {
    var x = lienzo.getContext('2d'), granos = [], ancho = 0, alto = 0, raton = null, inicio = null;
    var R = movil ? 85 : 130, SALTO = movil ? 30 : 46;
    function siembra(W, H) {
      granos = puntos(W, H).map(function (p, n) {
        var lado = p[0] < W / 2 ? -1 : 1;
        return { x: p[0], y: p[1], r: p[2], b: bola(p[3]), px: p[0], py: p[1], vx: 0, vy: 0,
          ox: lado < 0 ? -20 - azar(n) * W * .5 : W + 20 + azar(n) * W * .5, oy: p[1] + (azar(n + 1) - .5) * H * .55,
          curva: (azar(n + 2) - .5) * 150, ini: .1 + azar(n + 3) * .7, dur: 1.3 + azar(n + 4) * .8, a: azar(n + 5) * 6.28, f: .45 + azar(n + 6) * .9 };
      });
    }
    var sigue = bucle(zona, function (t) {
      var m = medida(lienzo, movil ? 1.5 : 2), W = m[0], H = m[1];
      if (!W) return;
      if (inicio === null) inicio = t;
      var hecho = calma ? 99 : t - inicio;
      if (W !== ancho || Math.abs(H - alto) > 4) { ancho = W; alto = H; siembra(W, H); }
      x.setTransform(m[2], 0, 0, m[2], 0, 0); x.clearRect(0, 0, W, H);
      var vivo = false;
      for (var i = 0; i < granos.length; i++) {
        var g = granos[i], k = (hecho - g.ini) / g.dur, r = g.r;
        if (k <= 0) { vivo = true; continue; }
        if (k < 1) {
          var e = suave(k);
          g.px = g.ox + (g.x - g.ox) * e; g.py = g.oy + (g.y - g.oy) * e + Math.sin(e * Math.PI) * g.curva;
          r *= 1 + (1 - e) * .5; vivo = true;
          x.globalAlpha = Math.min(1, k * 3);
        } else {
          var tx = g.x, ty = g.y;
          if (raton) {
            var dx = g.x - raton[0], dy = g.y - raton[1], l = Math.sqrt(dx * dx + dy * dy);
            if (l < R) {
              var fz = (1 - l / R) * SALTO * g.f;
              tx += dx / (l || 1) * fz + Math.cos(g.a) * fz * .35; ty += dy / (l || 1) * fz + Math.sin(g.a) * fz * .35;
            }
          }
          g.vx = (g.vx + (tx - g.px) * .09) * .76; g.vy = (g.vy + (ty - g.py) * .09) * .76;
          g.px += g.vx; g.py += g.vy;
          if (Math.abs(g.vx) + Math.abs(g.vy) > .04) vivo = true;
          x.globalAlpha = 1;
        }
        x.drawImage(g.b, g.px - r, g.py - r, r * 2, r * 2);
      }
      x.globalAlpha = 1;
      /* quietas no se redibujan: no gastan batería */
      if (!vivo && !raton) return false;
    });
    function toca(e) { var r = lienzo.getBoundingClientRect(); raton = [e.clientX - r.left, e.clientY - r.top]; sigue(); }
    function suelta() { raton = null; sigue(); }
    zona.addEventListener('pointermove', toca, { passive: true }); zona.addEventListener('pointerdown', toca, { passive: true });
    zona.addEventListener('pointerleave', suelta); zona.addEventListener('pointercancel', suelta);
    zona.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') suelta(); });
    addEventListener('resize', sigue);
  }

  /* ---------- inicio ---------- */
  var portada = document.querySelector('.portada');
  if (portada) (function () {
    /* el logo «ONE» */
    var hueco = portada.querySelector('.logo-hueco'), lp = portada.querySelector('.polvo-logo'), img = new Image();
    if (hueco && lp) {
      img.onload = function () {
        particulas(portada, lp, function () {
          var z = lp.getBoundingClientRect(), h = hueco.getBoundingClientRect(), lw = h.width / 1.08, lh = lw * 120 / 400;
          var ox = h.left - z.left + (h.width - lw) / 2, oy = h.top - z.top + (h.height - lh) / 2;
          var o = document.createElement('canvas'); o.width = Math.round(lw); o.height = Math.round(lh);
          var y = o.getContext('2d', { willReadFrequently: true }); y.drawImage(img, 0, 0, img.width * 400 / 689, img.height, 0, 0, o.width, o.height);
          var d = y.getImageData(0, 0, o.width, o.height).data, paso = Math.max(2.1, lw / 200), lista = [], n = 0;
          for (var py = 0; py < o.height; py += paso) for (var px = 0; px < o.width; px += paso) {
            var i = ((py | 0) * o.width + (px | 0)) * 4;
            if (d[i + 3] > 110) lista.push([ox + px, oy + py, paso * (.7 + .25 * azar(++n)), [d[i], d[i + 1], d[i + 2]]]);
          }
          return lista;
        });
      };
      img.src = '/logo-one2.png';
    }

    /* el campo: un mar de puntos en perspectiva y, entre todos, el que eligen */
    var c = portada.querySelector('.campo'), x = c && c.getContext('2d');
    if (!x) return;
    var COL = movil ? 34 : 76, FIL = movil ? 16 : 26, meta = .66, sitio = .66;
    portada.addEventListener('pointermove', function (e) { meta = Math.max(.12, Math.min(.88, e.clientX / innerWidth)); }, { passive: true });
    var tintas = []; for (var i = 0; i < 24; i++) tintas.push(rgb(tono(i / 24 * .7), 0, 1));
    bucle(portada, function (t) {
      var m = medida(c, movil ? 1.25 : 1.5), W = m[0], H = m[1];
      x.setTransform(m[2], 0, 0, m[2], 0, 0); x.clearRect(0, 0, W, H);
      var hor = H * .72, fondo = H * .34, nace = calma ? 1 : suave(t / 2);
      sitio += (meta - sitio) * .03;
      function punto(u, d) {
        var f = 1 / (1 + d * 2.4), ola = Math.sin(u * 9 + t * 1.1) * Math.cos(d * 7 - t * .8) + .5 * Math.sin(u * 17 - t * .7 + d * 3);
        var cerca = Math.exp(-(Math.pow((u - sitio) * 7, 2) + Math.pow((d - .3) * 6, 2)));
        return [W / 2 + (u - .5) * W * 2.1 * f, hor + (f - .294) * fondo - (ola * 17 + cerca * 46) * f * nace, f];
      }
      for (var fi = FIL - 1; fi >= 0; fi--) {
        var d = fi / (FIL - 1), fila = [];
        for (var co = 0; co <= COL; co++) fila.push(punto(co / COL, d));
        x.globalAlpha = (.12 + .22 * (1 - d)) * nace; x.strokeStyle = tintas[(fi * 3 + 4) % 24]; x.lineWidth = 1;
        x.beginPath(); fila.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke();
        x.globalAlpha = (.3 + .65 * (1 - d)) * nace;
        for (var j = 0; j <= COL; j++) {
          var p = fila[j]; if (p[0] < -4 || p[0] > W + 4) continue;
          var tam = 1 + 3.6 * p[2] * p[2];
          x.fillStyle = tintas[(j * 24 / COL) | 0]; x.fillRect(p[0] - tam / 2, p[1] - tam / 2, tam, tam);
        }
      }
      /* el elegido: ondas, haz de luz y la estrella de la marca */
      var e = punto(sitio, .3), sube = H * .075 * nace;
      for (var o = 0; o < 3; o++) {
        var k = ((t * .45 + o / 3) % 1);
        x.globalAlpha = (1 - k) * .7 * nace; x.strokeStyle = '#F97316'; x.lineWidth = 1.6;
        x.beginPath(); x.ellipse(e[0], e[1], 10 + k * 120, (10 + k * 120) * .24, 0, 0, 6.29); x.stroke();
      }
      var haz = x.createLinearGradient(0, e[1], 0, e[1] - sube);
      haz.addColorStop(0, 'rgba(249,115,22,.75)'); haz.addColorStop(1, 'rgba(249,115,22,0)');
      x.globalAlpha = nace; x.fillStyle = haz; x.fillRect(e[0] - 2, e[1] - sube, 4, sube);
      var sy = e[1] - sube * .55 - Math.sin(t * 1.8) * 4, rs = (movil ? 12 : 17) * nace;
      x.fillStyle = '#F97316'; x.beginPath(); x.moveTo(e[0], sy - rs);
      [[rs, 0], [0, rs], [-rs, 0], [0, -rs]].forEach(function (q) { x.quadraticCurveTo(e[0], sy, e[0] + q[0], sy + q[1]); });
      x.fill(); x.globalAlpha = 1;
      if (calma) return false;
    });
  })();

  /* ---------- Nosotros: la órbita de la frase ---------- */
  var lema = document.querySelector('html.noche .lema');
  if (lema) (function () {
    var vieja = lema.querySelector('.lema-orbita'); if (vieja) vieja.remove();
    var c = document.createElement('canvas'); c.className = 'lema-cielo'; c.setAttribute('aria-hidden', 'true'); lema.prepend(c);
    var x = c.getContext('2d'); if (!x) return;
    var azar = function (n) { var v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
    var N = movil ? 320 : 700, nace = null;
    var sigue = bucle(lema, function (t) {
      var m = medida(c, movil ? 1.5 : 2), W = m[0], H = m[1], r = lema.getBoundingClientRect();
      if (nace === null && (calma || r.top < innerHeight * .75)) nace = t;
      var p = calma ? 1 : (nace === null ? 0 : suave((t - nace) / 2.4));
      x.setTransform(m[2], 0, 0, m[2], 0, 0); x.clearRect(0, 0, W, H);
      var cx = W / 2, cy = H / 2, RX = W * .46, RY = H / 2 - 38, giro = -.055, co = Math.cos(giro), se = Math.sin(giro);
      function en(a, k, sube) {
        var ex = Math.cos(a) * RX * k, ey = Math.sin(a) * RY * k + (sube || 0);
        return [cx + ex * co - ey * se, cy + ex * se + ey * co, Math.sin(a)];
      }
      /* resplandor */
      var luz = x.createRadialGradient(cx, cy, 0, cx, cy, RX);
      luz.addColorStop(0, 'rgba(99,102,241,' + .2 * p + ')'); luz.addColorStop(1, 'rgba(99,102,241,0)');
      x.save(); x.translate(cx, cy); x.scale(1, RY / RX); x.translate(-cx, -cy); x.fillStyle = luz; x.fillRect(cx - RX, cy - RX, RX * 2, RX * 2); x.restore();
      x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
      /* la cinta: hebras trenzadas que siguen la elipse */
      var tope = Math.PI * 2 * p, TR = 150;
      for (var h = 0; h < 9; h++) {
        var antes = null;
        for (var i = 0; i <= TR; i++) {
          var a = -Math.PI * .5 + i / TR * tope, trenza = Math.sin(a * 3 + t * .7 + h * .42);
          var q = en(a, 1 + trenza * .03 + (h - 4) * .004, Math.cos(a * 5 - t * .9 + h * .5) * 7);
          if (antes) {
            var cerca = (q[2] + 1) / 2;
            x.strokeStyle = rgb(tono(i / TR + t * .04 + h * .012), .15 + .35 * cerca, .22 + .5 * cerca);
            x.lineWidth = (h === 4 ? 3.2 : 1) * (.55 + cerca);
            x.beginPath(); x.moveTo(antes[0], antes[1]); x.lineTo(q[0], q[1]); x.stroke();
          }
          antes = q;
        }
      }
      /* dos órbitas finas cruzadas */
      [[.9, 16, .045], [1.035, -14, -.03]].forEach(function (o, j) {
        x.strokeStyle = rgb(tono(.33 * j + .1), .2, .32 * p); x.lineWidth = 1;
        x.beginPath(); x.ellipse(cx, cy, RX * o[0], Math.max(10, RY + o[1]), giro + o[2], -Math.PI / 2, -Math.PI / 2 + tope); x.stroke();
      });
      /* polvo de estrellas a lo largo de la órbita */
      for (var d = 0; d < N; d++) {
        var ad = azar(d) * Math.PI * 2 + t * (.03 + .05 * azar(d + 3)), k = 1 + (azar(d + 7) - .5) * (azar(d + 9) > .8 ? .2 : .09);
        var qd = en(ad, k, (azar(d + 11) - .5) * 26), tam = .6 + 1.7 * Math.pow(azar(d + 13), 3);
        x.fillStyle = rgb(tono(ad / 6.28), .55, p * (.3 + .6 * (qd[2] + 1) / 2) * (.6 + .4 * Math.sin(t * 2 + d)));
        x.fillRect(qd[0], qd[1], tam, tam);
      }
      /* tres cometas con estela */
      for (var z = 0; z < 3; z++) {
        var ac = t * (.34 - z * .05) * (z === 1 ? -1 : 1) + z * 2.1, col = tono(z / 3 + .05), kk = [1, .9, 1.035][z], sentido = z === 1 ? -1 : 1;
        for (var s = 26; s >= 0; s--) {
          var f = 1 - s / 27, pc = en(ac - s * .026 * sentido, kk, 0);
          x.fillStyle = rgb(col, f * .5, f * f * p); x.beginPath(); x.arc(pc[0], pc[1], (.5 + 3.6 * f) * (.7 + .3 * (pc[2] + 1)), 0, 6.29); x.fill();
        }
        var cab0 = en(ac, kk, 0), halo = x.createRadialGradient(cab0[0], cab0[1], 0, cab0[0], cab0[1], 22);
        halo.addColorStop(0, rgb(col, .5, .8 * p)); halo.addColorStop(1, rgb(col, 0, 0)); x.fillStyle = halo; x.fillRect(cab0[0] - 22, cab0[1] - 22, 44, 44);
      }
      x.globalCompositeOperation = 'source-over';
      /* la estrella de la marca */
      var e = en(t * .22 - 1.2, 1, 0), rs = (movil ? 14 : 22) * p * (.9 + .1 * Math.sin(t * 2.4));
      if (rs > .5) {
        x.fillStyle = '#F97316'; x.shadowColor = '#F97316'; x.shadowBlur = 24; x.beginPath(); x.moveTo(e[0], e[1] - rs);
        [[rs, 0], [0, rs], [-rs, 0], [0, -rs]].forEach(function (v) { x.quadraticCurveTo(e[0], e[1], e[0] + v[0], e[1] + v[1]); });
        x.fill(); x.shadowBlur = 0;
      }
      if (calma) return false;
    });
    addEventListener('resize', sigue);
  })();

  /* ---------- Método y Nosotros: el nombre se forma con partículas ---------- */
  var cab = document.querySelector('html.noche .cab-liq'), titulo = cab && cab.querySelector('.tit-b');
  if (!cab || !titulo || calma) return;
  var lz = document.createElement('canvas'); lz.className = 'pluma'; lz.setAttribute('aria-hidden', 'true');
  if (!lz.getContext('2d')) return;
  cab.classList.add('granos'); cab.appendChild(lz);
  listo.then(function () {
    particulas(cab, lz, function (W, H) {
      var base = lz.getBoundingClientRect(), copia = document.createElement('canvas'); copia.width = W; copia.height = H;
      var cx = copia.getContext('2d', { willReadFrequently: true }), st = getComputedStyle(titulo), letra = parseFloat(st.fontSize);
      cx.font = st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily; cx.textBaseline = 'middle'; cx.fillStyle = '#000';
      var nodo = titulo.firstChild, re = /\S+/g, palabra, rango = document.createRange();
      while ((palabra = re.exec(nodo.textContent))) {
        rango.setStart(nodo, palabra.index); rango.setEnd(nodo, palabra.index + palabra[0].length);
        var r = rango.getBoundingClientRect();
        cx.save(); cx.translate(r.left - base.left, r.top - base.top + r.height / 2); cx.scale(r.width / cx.measureText(palabra[0]).width, 1); cx.fillText(palabra[0], 0, 0); cx.restore();
      }
      var d = cx.getImageData(0, 0, W, H).data, paso = Math.max(2.3, letra / 40), lista = [], n = 0;
      var caja = titulo.getBoundingClientRect(), izq = caja.left - base.left;
      for (var py = 0; py < H; py += paso) for (var px = 0; px < W; px += paso) {
        if (d[((py | 0) * W + (px | 0)) * 4 + 3] <= 128) continue;
        var u = (px - izq) / caja.width;
        lista.push([px, py, paso * (.74 + .24 * azar(++n)), tono(u * .66 + .01).map(function (v) { return v + (255 - v) * .62; })]);
      }
      return lista;
    });
  });
})();
