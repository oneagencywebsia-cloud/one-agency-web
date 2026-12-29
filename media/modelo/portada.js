/* Portadas: letras de partículas, el campo del inicio y la órbita de Nosotros */
(function () {
  var calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var movil = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
  var calidad = window.__calidad || { n: 0, pausa: function () { return movil ? 30 : 15; } };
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
    var d = Math.min(tope, devicePixelRatio || 1) * [1, .8, .65][calidad.n], W = c.clientWidth, H = c.clientHeight;
    if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
    return [W, H, d];
  }
  /* bucle que solo dibuja con la portada a la vista */
  function bucle(zona, pinta) {
    var ve = true, raf = 0, antes = 0, previo = 0, tiempo = 0;
    function cuadro(ms) {
      raf = 0;
      if (!ve) return;
      if (!(ms - antes < calidad.pausa()) && !document.querySelector('#mnav.open')) { antes = ms; tiempo += previo ? Math.min(.05, (ms - previo) / 1000) : 0; previo = ms; if (pinta(tiempo) === false) return; }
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
    var nitido = movil && zona.classList.contains('cab'), quieto = null, foto = null, suelto = 0;
    /* con el nombre ya formado se pinta una sola vez y se mueve a tiras: misma respiración y misma ola, sin miles de dibujos */
    function retrata(d) {
      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      granos.forEach(function (g) { x0 = Math.min(x0, g.x - g.r); x1 = Math.max(x1, g.x + g.r); y0 = Math.min(y0, g.y - g.r); y1 = Math.max(y1, g.y + g.r); g.px = g.x; g.py = g.y; g.vx = g.vy = 0; });
      x0 = Math.floor(x0); y0 = Math.floor(y0);
      var c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * d) + 1; c.height = Math.ceil((y1 - y0) * d) + 1;
      var y = c.getContext('2d'); y.setTransform(d, 0, 0, d, -x0 * d, -y0 * d);
      granos.forEach(function (g) { y.drawImage(g.b, g.x - g.r, g.y - g.r, g.r * 2, g.r * 2); });
      return { c: c, x: x0, y: y0, w: c.width / d, h: c.height / d, d: d };
    }
    function siembra(W, H) {
      granos = puntos(W, H).map(function (p, n) {
        var lado = p[0] < W / 2 ? -1 : 1;
        return { x: p[0], y: p[1], r: p[2], b: bola(p[3]), px: p[0], py: p[1], vx: 0, vy: 0,
          ox: lado < 0 ? -20 - azar(n) * W * .5 : W + 20 + azar(n) * W * .5, oy: p[1] + (azar(n + 1) - .5) * H * .55,
          curva: (azar(n + 2) - .5) * 150, giro: 30 + 90 * azar(n + 7), ini: .1 + azar(n + 3) * .7, dur: 1.3 + azar(n + 4) * .8, a: azar(n + 5) * 6.28, f: .45 + azar(n + 6) * .9 };
      });
    }
    var sigue = bucle(zona, function (t) {
      var m = medida(lienzo, movil ? 2 : 1.5), W = m[0], H = m[1];
      if (!W) return;
      var ahora = performance.now() / 1000;
      if (inicio === null) inicio = ahora;
      var hecho = calma ? 99 : ahora - inicio;
      if (W !== ancho || Math.abs(H - alto) > 4) { ancho = W; alto = H; siembra(W, H); }
      x.setTransform(m[2], 0, 0, m[2], 0, 0); x.clearRect(0, 0, W, H);
      var vivo = false;
      if (raton) suelto = ahora;
      var formado = !raton && hecho > 3 && ahora - suelto > 1.2 && granos.length;
      if (!formado) foto = null;
      else if (!foto || foto.d !== m[2] || foto.n !== granos) { foto = retrata(m[2]); foto.n = granos; }
      if (foto) {
        var TIRA = calidad.n > 1 ? 24 : 12, medio = foto.y + foto.h / 2;
        x.globalAlpha = 1;
        for (var tx0 = 0; tx0 < foto.w; tx0 += TIRA) {
          var ancha = Math.min(TIRA, foto.w - tx0), gx = foto.x + tx0 + ancha / 2;
          var ola2 = calma ? 0 : Math.max(0, 1 - Math.abs(gx - ((hecho % 5.5) / 5.5 * (ancho + 500) - 250)) / 90);
          var dx2 = calma ? 0 : Math.sin(hecho * 1.7 + medio * .045 + gx * .018) * 1.25;
          var dy2 = calma ? 0 : Math.cos(hecho * 1.35 + gx * .031) * 1.5 - ola2 * ola2 * 7;
          var sx = tx0 * foto.d, sw = Math.min(ancha * foto.d, foto.c.width - sx);
          if (sw <= 0) break;
          x.drawImage(foto.c, sx, 0, sw, foto.c.height, foto.x + tx0 + dx2, foto.y + dy2, sw / foto.d, foto.h);
          if (ola2 > .05) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = ola2 * .45; x.drawImage(foto.c, sx, 0, sw, foto.c.height, foto.x + tx0 + dx2, foto.y + dy2 - 1, sw / foto.d, foto.h); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
        }
      }
      else for (var i = 0; i < granos.length; i++) {
        var g = granos[i], k = (hecho - g.ini) / g.dur, r = g.r;
        if (k <= 0) { vivo = true; continue; }
        if (k < 1) {
          var e = suave(k);
          var rem = (1 - e) * g.giro, fase = e * 9 + g.a;
          g.px = g.ox + (g.x - g.ox) * e + Math.cos(fase) * rem; g.py = g.oy + (g.y - g.oy) * e + Math.sin(e * Math.PI) * g.curva + Math.sin(fase) * rem;
          r *= 1 + (1 - e) * .5; vivo = true;
          x.globalAlpha = Math.min(1, k * 3);
        } else {
          /* respiración de fluido y, cada pocos segundos, una ola de luz que cruza el nombre */
          var ola = calma ? 0 : Math.max(0, 1 - Math.abs(g.x - ((hecho % 5.5) / 5.5 * (ancho + 500) - 250)) / 90);
          var tx = g.x + (calma ? 0 : Math.sin(hecho * 1.7 + g.y * .045 + g.x * .018) * 1.25);
          var ty = g.y + (calma ? 0 : Math.cos(hecho * 1.35 + g.x * .031) * 1.5 - ola * ola * 7);
          r *= 1 + ola * .55;
          if (raton) {
            var dx = g.x - raton[0], dy = g.y - raton[1], l = Math.sqrt(dx * dx + dy * dy);
            if (l < R) {
              var fz = (1 - l / R) * SALTO * g.f;
              var gira = fz * .9 * Math.sin(hecho * 2 + g.a);
              tx += dx / (l || 1) * fz - dy / (l || 1) * gira + Math.cos(g.a) * fz * .3; ty += dy / (l || 1) * fz + dx / (l || 1) * gira + Math.sin(g.a) * fz * .3;
            }
          }
          g.vx = (g.vx + (tx - g.px) * .09) * .76; g.vy = (g.vy + (ty - g.py) * .09) * .76;
          g.px += g.vx; g.py += g.vy;
          x.globalAlpha = 1;
        }
        x.drawImage(g.b, g.px - r, g.py - r, r * 2, r * 2);
      }
      /* motas sueltas que rodean el nombre y dejan estela */
      if (!calma && granos.length) {
        var x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0, paso = Math.max(1, granos.length / 40 | 0);
        for (var j = 0; j < granos.length; j += paso) { var q = granos[j]; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
        var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 + 24, ry = (y1 - y0) / 2 + 22, entra = suave((hecho - 1.2) / 1.5);
        for (var m2 = 0; m2 < [movil ? 45 : 110, 45, 28][calidad.n]; m2++) {
          var vel = (.18 + .4 * azar(m2)) * (m2 % 3 ? 1 : -1), ang = azar(m2 + 2) * 6.29 + hecho * vel, lejos = .8 + .45 * azar(m2 + 4) + .12 * Math.sin(hecho + m2);
          for (var c2 = 0; c2 < 4; c2++) {
            var an = ang - c2 * vel * .09;
            x.globalAlpha = entra * (.75 - c2 * .18) * (.4 + .6 * azar(m2 + 8));
            var tm = (1.6 + 3 * azar(m2 + 6)) * (1 - c2 * .2);
            x.drawImage(bola(tono(m2 / 110 * .7)), cx + Math.cos(an) * rx * lejos - tm / 2, cy + Math.sin(an) * ry * lejos * (1 + .25 * Math.sin(an * 3 + m2)) - tm / 2, tm, tm);
          }
        }
      }
      x.globalAlpha = 1;
      /* en el móvil, una vez formado, el nombre pasa a texto nítido y deja de redibujarse */
      if (nitido) {
        if (raton || hecho < 2.8) { quieto = null; zona.classList.remove('formado'); }
        else {
          if (quieto === null) quieto = ahora;
          zona.classList.add('formado');
          if (ahora - quieto > 1.2) return false;
        }
      }
      if (calma && !vivo && !raton) return false;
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

    /* el manto: miles de puntos calculados en la tarjeta gráfica y, entre todos, el que eligen */
    var c = portada.querySelector('.campo'), gl = c && c.getContext('webgl', { antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return;
    var VS = [
      'attribute vec2 a;uniform float t,sitio,nace,dpr;uniform mediump float linea;uniform vec2 tam,raton;varying vec4 col;',
      'vec3 tono(float x){vec3 c=mix(vec3(.23,.51,.96),vec3(.55,.36,.96),smoothstep(.1,.55,x));return mix(c,vec3(.98,.45,.09),smoothstep(.62,1.,x));}',
      'void main(){float u=a.x,d=a.y,f=1./(1.+d*2.4);',
      ' float h=.55*sin(u*7.+t*.8+d*3.)+.3*sin(u*13.-d*9.-t*1.15)+.16*sin((u+d)*23.+t*1.7)+.12*sin((u-d*.6)*41.-t*2.1)+.45*sin(u*3.-t*.45)*cos(d*5.+t*.6);',
      ' vec2 q=vec2((u-sitio)*2.3,d-.3);float l=length(q);',
      ' float onda=sin(l*38.-t*3.4)*exp(-l*4.2);',
      ' h+=2.5*exp(-l*l*45.)+.55*onda;',
      ' vec2 q2=vec2((u-raton.x)*2.3,d-raton.y);float l2=length(q2);h+=.7*sin(l2*30.-t*5.)*exp(-l2*7.);',
      ' float x=(u-.5)*tam.x*2.15*f+tam.x*.5,y=tam.y*.72+(f-.294)*tam.y*.34-h*19.*f*nace;',
      ' gl_Position=vec4(x/tam.x*2.-1.,1.-y/tam.y*2.,0.,1.);',
      ' float cresta=smoothstep(.45,1.4,h);',
      ' float foco=1.-smoothstep(0.,.45,abs(d-.28));',
      ' gl_PointSize=dpr*(.9+3.6*f*f+cresta*1.6+(1.-foco)*1.2*f);',
      ' vec3 k=tono(u*.85+.06*sin(t*.3+d*4.));',
      ' k=mix(k,vec3(.98,.45,.09),clamp(exp(-l*l*30.)+max(onda,0.)*.9,0.,1.));',
      ' k=mix(k*.82,vec3(1.),cresta*.28);',
      ' float al=(.2+.75*f)*(.55+.45*foco+cresta*.3)*nace*smoothstep(0.,.06,u)*smoothstep(1.,.94,u)*smoothstep(1.,.75,d);',
      ' if(linea>.5)al*=.22+cresta*.2;',
      ' col=vec4(k,clamp(al,0.,1.));}'].join('\n');
    var FS = 'precision mediump float;uniform mediump float linea;varying vec4 col;void main(){float a=col.a;if(linea<.5){float r=length(gl_PointCoord-.5);a*=smoothstep(.5,.22,r);}gl_FragColor=vec4(col.rgb*a,a);}';
    function sh(tp, src) { var o = gl.createShader(tp); gl.shaderSource(o, src); gl.compileShader(o); return o; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return; }
    gl.useProgram(pr);
    var COL = movil || calidad.n ? 90 : 180, FIL = movil || calidad.n ? 40 : 60, v = new Float32Array((COL + 1) * FIL * 2), n = 0;
    for (var fi = FIL - 1; fi >= 0; fi--) for (var co = 0; co <= COL; co++) { v[n++] = co / COL; v[n++] = fi / (FIL - 1); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    var at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var U = {}; ['t', 'sitio', 'nace', 'dpr', 'linea', 'tam', 'raton'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });

    var luz = document.createElement('canvas'); luz.className = 'elegido'; luz.setAttribute('aria-hidden', 'true'); c.after(luz);
    var x = luz.getContext('2d');
    var meta = .66, sitio = .66, raton = [-3, -3], destino = [-3, -3];
    portada.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      meta = Math.max(.34, Math.min(.66, px / r.width)) ;
      var f = Math.max(.3, Math.min(1, (py / r.height - .72) / .34 + .294));
      destino = [(px - r.width / 2) / (r.width * 2.15 * f) + .5, Math.max(0, (1 / f - 1) / 2.4)];
      if (raton[0] < -2) raton = destino.slice();
    }, { passive: true });
    bucle(portada, function (t) {
      var m = medida(c, movil ? 1.25 : 1.35), W = m[0], H = m[1], d = m[2], nace = calma ? 1 : suave(t / 2.2);
      medida(luz, movil ? 1.25 : 1.35);
      sitio += (meta - sitio) * .025; raton[0] += (destino[0] - raton[0]) * .08; raton[1] += (destino[1] - raton[1]) * .08;
      gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.t, t); gl.uniform1f(U.sitio, sitio); gl.uniform1f(U.nace, nace); gl.uniform1f(U.dpr, d); gl.uniform2f(U.tam, W, H); gl.uniform2f(U.raton, raton[0], raton[1]);
      gl.uniform1f(U.linea, 1); for (var i = 0; i < FIL; i += 2) gl.drawArrays(gl.LINE_STRIP, i * (COL + 1), COL + 1);
      gl.uniform1f(U.linea, 0); gl.drawArrays(gl.POINTS, 0, (COL + 1) * FIL);

      /* el elegido: haz, estrella, ondas y chispas que suben */
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
      var fe = 1 / (1 + .3 * 2.4), ex = (sitio - .5) * W * 2.15 * fe + W / 2;
      var u = sitio, he = .55 * Math.sin(u * 7 + t * .8 + .9) + .3 * Math.sin(u * 13 - 2.7 - t * 1.15) + .16 * Math.sin((u + .3) * 23 + t * 1.7) + .12 * Math.sin((u - .18) * 41 - t * 2.1) + .45 * Math.sin(u * 3 - t * .45) * Math.cos(1.5 + t * .6) + 2.5 + .55 * Math.sin(-t * 3.4);
      var ey = H * .72 + (fe - .294) * H * .34 - he * 19 * fe * nace, sube = H * .1 * nace;
      var haz = x.createLinearGradient(0, ey, 0, ey - sube * 1.5);
      haz.addColorStop(0, 'rgba(249,115,22,.55)'); haz.addColorStop(1, 'rgba(249,115,22,0)');
      x.fillStyle = haz; x.beginPath(); x.moveTo(ex - 9, ey); x.lineTo(ex - 1.5, ey - sube * 1.5); x.lineTo(ex + 1.5, ey - sube * 1.5); x.lineTo(ex + 9, ey); x.fill();
      for (var k = 0; k < (movil ? 16 : 34); k++) {
        var vida = (t * (.16 + .14 * azar(k)) + azar(k + 3)) % 1;
        var px = ex + (azar(k + 5) - .5) * 110 * (.3 + vida) + Math.sin(t * 2 + k) * 6, py = ey - vida * sube * 1.7;
        x.fillStyle = rgb(tono(.66 + azar(k + 9) * .08), .15, (1 - vida) * nace); x.beginPath(); x.arc(px, py, .7 + 1.8 * azar(k + 7) * (1 - vida), 0, 6.29); x.fill();
      }
      var sy = ey - sube * .7 - Math.sin(t * 1.8) * 5, rs = (movil ? 13 : 19) * nace * (1 + .08 * Math.sin(t * 3));
      var res = x.createRadialGradient(ex, sy, 0, ex, sy, rs * 3.2);
      res.addColorStop(0, 'rgba(249,115,22,.5)'); res.addColorStop(1, 'rgba(249,115,22,0)');
      x.fillStyle = res; x.fillRect(ex - rs * 4, sy - rs * 4, rs * 8, rs * 8);
      x.fillStyle = '#F97316'; x.beginPath(); x.moveTo(ex, sy - rs);
      [[rs, 0], [0, rs], [-rs, 0], [0, -rs]].forEach(function (q) { x.quadraticCurveTo(ex, sy, ex + q[0], sy + q[1]); });
      x.fill();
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
      /* corriente de partículas: tres hilos que se trenzan y respiran alrededor de la frase */
      for (var d = 0; d < N * 2; d++) {
        var hilo = d % 3, ad = azar(d) * Math.PI * 2 + t * (.05 + .09 * azar(d + 3)) * (hilo === 1 ? -1 : 1);
        var onda = Math.sin(ad * 4 + t * 1.1 + hilo * 2.09), k = 1 + onda * .045 + (azar(d + 7) - .5) * (azar(d + 9) > .85 ? .22 : .05);
        var qd = en(ad, k, Math.cos(ad * 6 - t * 1.4 + hilo * 2.09) * 13 + (azar(d + 11) - .5) * 12), tam = .5 + 2.1 * Math.pow(azar(d + 13), 3) * (.6 + .4 * (qd[2] + 1));
        x.fillStyle = rgb(tono(ad / 6.28 + hilo * .12), .5, p * (.25 + .6 * (qd[2] + 1) / 2) * (.65 + .35 * Math.sin(t * 2.6 + d)));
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

  /* ---------- Método: líquido naranja que baja por un tubo y llena cada fase ---------- */
  var ruta = document.querySelector('.via-ruta');
  if (ruta) (function () {
    var tubo = document.createElement('canvas'); tubo.className = 'tubo'; tubo.setAttribute('aria-hidden', 'true');
    if (!tubo.getContext('2d')) return;
    var fases = [].slice.call(ruta.querySelectorAll('.parada-nodo')).map(function (n) {
      var c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); n.prepend(c);
      return { n: n, c: c, lleno: 0, ola: 0 };
    });
    var caja = document.createElement('li'); caja.className = 'tubo-caja'; caja.setAttribute('aria-hidden', 'true'); caja.appendChild(tubo); ruta.prepend(caja);
    ruta.classList.add('liquida');
    var x = tubo.getContext('2d'), MARGEN = 80, frente = null, antes = 0, reloj = 0, suaveF = 1, suaveN = 1;

    function esfera(f, t, meta) {
      var W = f.n.offsetWidth - 4, H = f.n.offsetHeight - 4; if (W <= 0) return;
      var d = Math.min(devicePixelRatio || 1, 2), c = f.c;
      if (c.width !== Math.round(W * d)) { c.width = c.height = Math.round(W * d); }
      var y = c.getContext('2d'); y.setTransform(d, 0, 0, d, 0, 0); y.clearRect(0, 0, W, H);
      var salto = meta - f.lleno; f.lleno += salto * suaveN;
      f.ola = Math.min(1, f.ola * .96 + Math.abs(salto) * .5);
      f.n.classList.toggle('llena', f.lleno > .96);
      if (f.lleno < .005) return;
      var nivel = H * (1.04 - f.lleno * 1.1), amp = H * (.018 + .09 * f.ola) * (f.lleno > .98 ? .3 : 1);
      y.save(); y.beginPath(); y.arc(W / 2, H / 2, W / 2, 0, 6.29); y.clip();
      [[.55, 'rgba(194,65,12,.85)', 2.1, -1.7, -amp * .7], [1, null, 1.55, 2.3, 0]].forEach(function (capa) {
        var g = y.createLinearGradient(0, nivel, 0, H);
        g.addColorStop(0, '#FDBA74'); g.addColorStop(.18, '#FB923C'); g.addColorStop(.65, '#F97316'); g.addColorStop(1, '#C2410C');
        y.fillStyle = capa[1] || g; y.beginPath(); y.moveTo(0, H);
        for (var px = 0; px <= W + 3; px += 3) y.lineTo(px, nivel + capa[4] + (calma ? 0 : Math.sin(px / W * 6.29 * capa[2] / 1.4 + t * capa[3]) * amp));
        y.lineTo(W, H); y.fill();
      });
      for (var b = 0; b < 9; b++) {
        var vida = (t * (.18 + .2 * azar(b)) + azar(b + 4)) % 1, by = H - vida * (H - nivel);
        if (by < nivel + 4) continue;
        y.fillStyle = 'rgba(255,237,213,' + (.65 * (1 - vida * .5)) + ')'; y.beginPath();
        y.arc(W * (.18 + .64 * azar(b + 9)) + Math.sin(t * 2 + b) * 2, by, (.7 + 2.2 * azar(b + 2)) * (W / 90), 0, 6.29); y.fill();
      }
      y.restore();
    }

    var sigue = bucle(ruta, function (t) {
      var b = ruta.getBoundingClientRect(), alto = innerHeight;
      var meta = Math.max(0, Math.min(b.height, alto * .6 - b.top));
      if (frente === null) frente = 0;
      var ahora = performance.now(), dt = Math.min(.5, (ahora - (reloj || ahora - 33)) / 1000); reloj = ahora;
      suaveF = calma ? 1 : 1 - Math.exp(-dt * 7); suaveN = calma ? 1 : 1 - Math.exp(-dt * 4.5);
      var paso = (meta - frente) * suaveF; frente += paso; antes = antes * .9 + Math.abs(paso) * .1;
      var nodos = fases.map(function (f) { var r = f.n.getBoundingClientRect(); return { cx: r.left - b.left + r.width / 2, y: r.top - b.top, r: r.width / 2, h: r.height }; });
      fases.forEach(function (f, i) { var n = nodos[i]; esfera(f, t + i * 1.7, Math.max(0, Math.min(1, (frente - n.y) / Math.max(150, n.h * 1.7)))); });
      if (!nodos.length) return false;

      /* el tubo: solo se pinta la parte que se ve. El lienzo sobresale MARGEN por arriba y por abajo (y a los lados)
         para que el resplandor se apague solo y no se corte en línea recta */
      var arriba = Math.max(-MARGEN, Math.min(b.height + MARGEN - alto * 1.6, -b.top - alto * .3));
      tubo.style.transform = 'translate3d(' + (nodos[0].cx - MARGEN) + 'px,' + (arriba + MARGEN) + 'px,0)';
      var largo = Math.min(b.height + MARGEN * 2, alto * 1.6) + 'px'; if (tubo.style.height !== largo) tubo.style.height = largo;
      var m = medida(tubo, 2), W = m[0], H = m[1];
      x.setTransform(m[2], 0, 0, m[2], 0, 0); x.clearRect(0, 0, W, H); x.translate(0, -arriba);
      var cx = MARGEN, a = movil ? 14 : 20, fin = b.height, punta = frente - a / 2;
      function barra(y0, y1, ancho) { x.beginPath(); x.moveTo(cx, y0 + ancho / 2); x.lineTo(cx, Math.max(y0 + ancho / 2, y1 - ancho / 2)); x.lineWidth = ancho; x.stroke(); }
      function bola(px, py, rx, ry) { x.beginPath(); x.ellipse(px, py, rx, ry, 0, 0, 6.29); x.fill(); }
      x.lineCap = 'round';
      x.strokeStyle = 'rgba(199,210,254,.34)'; barra(0, fin, a + 3);
      x.strokeStyle = 'rgba(8,15,50,.82)'; barra(1.5, fin - 1.5, a);
      if (frente > a) {
        x.save(); x.shadowColor = 'rgba(249,115,22,.85)'; x.shadowBlur = 16; x.strokeStyle = '#EA580C'; barra(2, frente, a - 3); x.restore();
        var g = x.createLinearGradient(cx - a / 2, 0, cx + a / 2, 0);
        g.addColorStop(0, '#C2410C'); g.addColorStop(.3, '#FDBA74'); g.addColorStop(.55, '#F97316'); g.addColorStop(1, '#9A3412');
        x.strokeStyle = g; barra(2, frente, a - 3);
        /* corriente: destellos largos que bajan, y burbujas que suben */
        var desde = Math.max(a, arriba), hasta = Math.min(frente - a, arriba + H);
        for (var k = Math.floor(desde / 130) - 1; k * 130 < hasta; k++) {
          var yy = k * 130 + (calma ? 0 : (t * 75) % 130), y0 = Math.max(desde, yy), y1 = Math.min(hasta, yy + 80);
          if (y1 - y0 > 6) {
            var luz = x.createLinearGradient(0, yy, 0, yy + 80);
            luz.addColorStop(0, 'rgba(255,237,213,0)'); luz.addColorStop(.7, 'rgba(255,237,213,.6)'); luz.addColorStop(1, 'rgba(255,237,213,0)');
            x.strokeStyle = luz; x.lineWidth = a * .16; x.beginPath(); x.moveTo(cx - a * .14, y0); x.lineTo(cx - a * .14, y1); x.stroke();
          }
          var by = k * 130 + 130 - (calma ? 0 : (t * (22 + 26 * azar(k + 40))) % 130);
          if (by > desde && by < hasta) { x.fillStyle = 'rgba(255,247,237,.7)'; bola(cx + (azar(k + 43) - .5) * a * .4, by, 1 + 1.6 * azar(k + 47), 1 + 1.6 * azar(k + 47)); }
        }
        /* la punta: del ancho del tubo, se estira al correr y tiembla al frenar */
        var corre = Math.min(1, antes * .07), late = calma ? 0 : Math.sin(t * 3.2) * .03 * (1 - corre);
        var rx = a * (.5 - .07 * corre + late), ry = a * (.56 + .5 * corre - late);
        x.fillStyle = '#FB923C'; bola(cx, punta - ry + a / 2, rx, ry);
        x.fillStyle = 'rgba(255,247,237,.92)'; bola(cx - a * .15, punta - a * .16, a * .09, a * .16);
        /* parado: una gota se forma, se estrecha, se suelta y cae */
        if (!calma && corre < .12 && frente < fin - 56) {
          var v = (t / 2.1) % 1, gr = a * .24;
          x.fillStyle = '#FB923C';
          if (v < .55) {
            var n = v / .55, gy = frente - a * .2 + n * n * a * .95;
            x.beginPath(); x.moveTo(cx - a * .34, frente - a * .28);
            x.quadraticCurveTo(cx - a * .08 * (1 - n), gy - gr, cx - gr * n, gy); x.lineTo(cx + gr * n, gy);
            x.quadraticCurveTo(cx + a * .08 * (1 - n), gy - gr, cx + a * .34, frente - a * .28); x.fill();
            bola(cx, gy, gr * n, gr * n);
          } else {
            var c2 = (v - .55) / .45, cae = frente + a * .75 + c2 * c2 * 40;
            x.globalAlpha = 1 - c2 * c2; bola(cx, cae, gr * (1 - .3 * c2), gr * (1 + .5 * c2)); x.globalAlpha = 1;
          }
        }
      }
      /* brillo del cristal */
      x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx - a * .36, Math.max(a, arriba)); x.lineTo(cx - a * .36, Math.min(fin - a, arriba + H)); x.stroke();
      /* el tubo nace desvanecido: sin borde arriba */
      x.globalCompositeOperation = 'destination-out'; x.shadowBlur = 0;
      var nace = x.createLinearGradient(0, 0, 0, 90); nace.addColorStop(0, '#000'); nace.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = nace; x.fillRect(cx - a * 2, -a, a * 4, 90 + a);
      if (frente > a) {
        x.globalCompositeOperation = 'destination-over';
        var sale = Math.min(1, (frente - a) / 140);
        /* resplandor de la punta: suave, por detrás de todo y después del desvanecido para que no lo recorte */
        var res = x.createRadialGradient(cx, punta, 0, cx, punta, MARGEN - 8);
        res.addColorStop(0, 'rgba(255,176,102,' + .6 * sale + ')'); res.addColorStop(.22, 'rgba(249,115,22,' + .3 * sale + ')');
        res.addColorStop(.55, 'rgba(249,115,22,' + .08 * sale + ')'); res.addColorStop(1, 'rgba(249,115,22,0)');
        x.fillStyle = res; bola(cx, punta, MARGEN - 8, MARGEN - 8);
        x.globalCompositeOperation = 'destination-out';
      }
      /* las esferas tapan el tubo que pasa por detrás */
      nodos.forEach(function (n) { x.fillStyle = '#000'; bola(cx, n.y + n.h / 2, n.r - 1, n.r - 1); });
      x.globalCompositeOperation = 'source-over';
      /* al llenarse una esfera suelta una onda, una sola vez */
      if (!calma) fases.forEach(function (f, i) {
        if (f.lleno > .96 && !f.llena) f.brindis = t;
        f.llena = f.lleno > .96;
        var p = f.brindis === undefined ? 1 : (t - f.brindis) / .9;
        if (p < 0 || p >= 1 || !f.llena) return;
        var n = nodos[i], suave = 1 - (1 - p) * (1 - p), radio = n.r + 4 + suave * (MARGEN - n.r - 8);
        x.strokeStyle = 'rgba(253,186,116,' + (1 - p) * .9 + ')'; x.lineWidth = 3 * (1 - p) + .5;
        x.beginPath(); x.arc(cx, n.y + n.h / 2, radio, 0, 6.29); x.stroke();
      });
      if (calma) return false;
    });
    addEventListener('scroll', sigue, { passive: true }); addEventListener('resize', sigue);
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
