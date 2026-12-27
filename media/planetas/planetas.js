/* O.N.E Agency: cabeceras con planeta líquido y sistema solar del Método Órbita */
(function () {
  var R = '/media/planetas/', LISTA = ['oceano', 'gigante', 'anillos', 'violeta', 'rojo', 'luna', 'azul', 'lava'];
  var calma = matchMedia('(prefers-reduced-motion: reduce)').matches, cache = {};
  function img(n) {
    return cache[n] || (cache[n] = new Promise(function (ok, no) {
      var intentos = 0;
      (function pide() { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { if (++intentos < 4) setTimeout(pide, 600 * intentos); else { delete cache[n]; no(); } }; i.src = R + n + '.webp?v=1' + (intentos ? '&r=' + intentos : ''); })();
    }));
  }
  /* solo anima lo que se ve */
  function bucle(el, pinta) {
    var vivo = false, raf = 0;
    function paso(t) { pinta(t / 1000); raf = vivo ? requestAnimationFrame(paso) : 0; }
    new IntersectionObserver(function (e) { vivo = e[0].isIntersecting; if (vivo && !raf) raf = requestAnimationFrame(paso); }).observe(el);
  }

  /* ---------- cabeceras: al pasar el ratón el planeta se deshace como líquido y aparece otro ---------- */
  var VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  var FS = 'precision mediump float;varying vec2 v;uniform sampler2D A,B;uniform float p,t,h;uniform vec2 m;' +
    'float r(vec2 x){return fract(sin(dot(x,vec2(12.9898,78.233)))*43758.5453);}' +
    'float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}' +
    'float fb(vec2 x){return .5*n(x)+.3*n(x*2.1)+.2*n(x*4.3);}' +
    'void main(){vec2 u=v,d=u-m;float l=length(d),g=exp(-l*l*14.)*h;' +
    'u+=d/(l+.001)*sin(l*34.-t*6.)*.022*g;' +
    'vec2 f=vec2(fb(v*4.+vec2(t*.35,0.)),fb(v*4.+vec2(5.2,t*.3)))-.5;u+=f*(.012+.07*h*exp(-l*l*6.));' +
    'float q=fb(v*3.2+f*1.5),k=smoothstep(q-.16,q+.16,p*1.5-.25),w=sin(p*3.14159);' +
    'vec4 a=texture2D(A,u+f*w*.45),b=texture2D(B,u-f*w*.45),c=mix(a,b,k);' +
    'float e=(1.-abs(k*2.-1.))*w;c.rgb+=vec3(.55,.45,1.)*e*c.a*.7;gl_FragColor=c;}';
  function cabecera(cab) {
    var caja = cab.querySelector('.cab-pl'), base = cab.getAttribute('data-planeta');
    if (!caja || calma) return;
    var c = document.createElement('canvas'), gl = c.getContext('webgl', { premultipliedAlpha: true });
    if (!gl) return;
    function sh(tipo, src) { var s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['A', 'B', 'p', 't', 'h', 'm'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
    function textura(unidad, im) {
      gl.activeTexture(gl.TEXTURE0 + unidad); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
    var actual = LISTA.indexOf(base), p = 0, va = false, h = 0, dentro = false, mx = .5, my = .5, x = .5, y = .5, desde = 0, antes = 0;
    function cambia(t) {
      if (va) return; var sig = (actual + 1) % LISTA.length;
      img(LISTA[sig]).then(function (im) { textura(1, im); va = true; p = 0; actual = sig; desde = t; });
    }
    img(base).then(function (im) {
      textura(0, im); textura(1, im); caja.appendChild(c); caja.classList.add('gl');
      function mueve(e) { var b = c.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width; my = (e.clientY - b.top) / b.height; var k = cab.getBoundingClientRect(); cab.style.setProperty('--mx', (e.clientX - k.left) + 'px'); cab.style.setProperty('--my', (e.clientY - k.top) + 'px'); }
      var ahora = 0;
      cab.addEventListener('pointerenter', function (e) { dentro = true; mueve(e); cambia(ahora); });
      cab.addEventListener('pointermove', mueve);
      cab.addEventListener('pointerleave', function () { dentro = false; });
      cab.addEventListener('pointerdown', function (e) { mueve(e); cambia(ahora); });
      bucle(cab, function (t) {
        ahora = t; var dt = Math.min(.05, t - antes); antes = t;
        var lado = Math.round(caja.clientWidth * Math.min(2, devicePixelRatio || 1));
        if (lado && c.width !== lado) { c.width = c.height = lado; gl.viewport(0, 0, lado, lado); }
        h += ((dentro ? 1 : 0) - h) * Math.min(1, dt * 4); x += (mx - x) * Math.min(1, dt * 7); y += (my - y) * Math.min(1, dt * 7);
        if (va) { p = Math.min(1, p + dt / 1.5); if (p >= 1) { va = false; p = 0; img(LISTA[actual]).then(function (i) { textura(0, i); }); } }
        else if (dentro && t - desde > 4) cambia(t);
        gl.uniform1f(U.p, va ? p * p * (3 - 2 * p) : 0); gl.uniform1f(U.t, t); gl.uniform1f(U.h, h); gl.uniform2f(U.m, x, y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      });
    });
  }

  /* ---------- Método Órbita: cuatro planetas girando alrededor de tu negocio ---------- */
  function orbita(sec) {
    var caja = sec.querySelector('.mo-g'), fases = [].slice.call(sec.querySelectorAll('ol li'));
    if (!caja || fases.length !== 4) return;
    var nombres = ['Escuchamos', 'Trazamos', 'Lanzamos', 'En órbita'], tonos = ['147,197,253', '196,181,253', '253,186,116', '253,224,171'];
    Promise.all(['oceano', 'azul', 'violeta', 'rojo', 'anillos'].map(img)).then(function (im) {
      var c = document.createElement('canvas'), g = c.getContext('2d'), W = 0;
      c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Método Órbita: tu negocio en el centro y las cuatro fases girando a su alrededor');
      caja.appendChild(c); sec.classList.add('mo-3d');
      var sel = 0, ang = Math.PI / 2, vel = 0, meta = Math.PI / 2, reloj = 0, antes = 0, llego = 0, parado = false, mx = 0, my = 0, ix = 0, iy = 0, puntos = [], estela = [];
      var polvo = [], estrellas = [], i;
      for (i = 0; i < 420; i++) polvo.push({ a: Math.random() * 6.283, r: .86 + Math.random() * .3 + (Math.random() < .2 ? Math.random() * .2 : 0), v: .03 + Math.random() * .08, s: .4 + Math.random() * 1.5, o: .15 + Math.random() * .6 });
      for (i = 0; i < 110; i++) estrellas.push({ x: Math.random(), y: Math.random(), z: .2 + Math.random(), f: Math.random() * 6.283 });
      function elige(k) {
        if (k === sel) return; var d = ((k - sel) % 4 + 4) % 4; if (d === 3) d = -1;
        meta -= d * Math.PI / 2; sel = k; reloj = 0; llego = 0; marca();
      }
      function marca() { fases.forEach(function (l, k) { l.classList.toggle('on', k === sel); l.style.setProperty('--av', 0); }); }
      fases.forEach(function (l, k) { l.tabIndex = 0; l.addEventListener('click', function () { elige(k); }); l.addEventListener('focus', function () { elige(k); }); l.addEventListener('pointerenter', function () { elige(k); parado = true; }); l.addEventListener('pointerleave', function () { parado = false; }); });
      function donde(e) { var b = c.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; }
      function cual(q) { for (var k = 0; k < puntos.length; k++) { var o = puntos[k]; if (Math.hypot(q[0] * W - o.x, q[1] * W - o.y) < o.r * 1.15) return o.k; } return -1; }
      c.addEventListener('pointermove', function (e) { var q = donde(e); mx = q[0] - .5; my = q[1] - .5; c.style.cursor = cual(q) < 0 ? 'default' : 'pointer'; });
      c.addEventListener('pointerleave', function () { mx = my = 0; });
      c.addEventListener('click', function (e) { var k = cual(donde(e)); if (k >= 0) elige(k); });
      marca();
      function luz(x, y, r, color, o) { var d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, 'rgba(' + color + ',' + o + ')'); d.addColorStop(1, 'rgba(' + color + ',0)'); g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
      function pinta(t) {
        var dt = Math.min(.05, t - antes); antes = t;
        var lado = Math.round(caja.clientWidth * Math.min(2, devicePixelRatio || 1)); if (!lado) return;
        if (c.width !== lado) c.width = c.height = lado;
        W = lado; var u = W / 600, f = Math.max(u, .8 * Math.min(2, devicePixelRatio || 1));
        if (!calma) { if (!parado) reloj += dt; if (reloj > 5.5) elige((sel + 1) % 4); }
        fases[sel].style.setProperty('--av', Math.min(1, reloj / 5.5));
        /* muelle amortiguado: el sistema gira con inercia */
        if (calma) ang = meta; else { vel += ((meta - ang) * 16 - vel * 6.4) * dt; ang += vel * dt; }
        ix += (mx - ix) * Math.min(1, dt * 3); iy += (my - iy) * Math.min(1, dt * 3);
        if (Math.abs(meta - ang) < .12) llego += dt;
        var cx = W / 2 + ix * 14 * u, cy = 248 * u + iy * 10 * u, rx = 232 * u, ry = (140 + iy * 30) * u, incl = -.09 + ix * .08;
        function pos(a, k) { var x = Math.cos(a) * rx * (k || 1), y = Math.sin(a) * ry * (k || 1); return { x: cx + x * Math.cos(incl) - y * Math.sin(incl), y: cy + x * Math.sin(incl) + y * Math.cos(incl), z: Math.sin(a) }; }
        g.clearRect(0, 0, W, W);
        estrellas.forEach(function (s) { g.fillStyle = 'rgba(219,234,254,' + (.25 + .45 * Math.abs(Math.sin(t * s.z + s.f))) + ')'; g.fillRect(s.x * W - ix * 22 * s.z * u, s.y * W - iy * 22 * s.z * u, 1.6 * s.z * u, 1.6 * s.z * u); });
        function anillo(frente) {
          g.lineWidth = 1.4 * u; g.strokeStyle = 'rgba(147,197,253,' + (frente ? .4 : .18) + ')'; g.beginPath(); g.ellipse(cx, cy, rx, ry, incl, frente ? 0 : Math.PI, frente ? Math.PI : 6.283); g.stroke();
          polvo.forEach(function (d) { var a = d.a + (calma ? 0 : t * d.v) + (ang - meta) * .2, p = pos(a, d.r); if ((p.z > 0) !== frente) return; g.fillStyle = 'rgba(' + (d.r > 1.05 ? '253,186,116' : '196,181,253') + ',' + d.o * (frente ? 1 : .45) + ')'; g.fillRect(p.x, p.y, d.s * u, d.s * u); });
        }
        var lista = fases.map(function (_, k) { var p = pos(ang + k * Math.PI / 2); p.k = k; var cerca = (p.z + 1) / 2; p.r = (26 + 46 * cerca * cerca) * u; p.o = .55 + .45 * cerca; return p; }).sort(function (a, b) { return a.z - b.z; });
        puntos = lista;
        function planeta(p) {
          var on = p.k === sel, col = tonos[p.k];
          if (on) luz(p.x, p.y, p.r * 2.1, col, .42);
          var s = p.r * (p.k === 3 ? 3.5 : 2.25);
          g.globalAlpha = p.o; g.drawImage(im[p.k + 1], p.x - s / 2, p.y - s / 2, s, s); g.globalAlpha = 1;
          if (!on) { g.font = '700 ' + 15 * f + 'px Archivo,sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(219,234,254,' + p.o * .85 + ')'; g.fillText(nombres[p.k], p.x, p.y + p.r + 20 * f); }
        }
        function efecto(p) {
          var col = tonos[sel], f = Math.min(1, llego * 1.4), n, q;
          if (!f) return;
          if (sel === 0) for (n = 0; n < 3; n++) { q = (t * .55 + n / 3) % 1; g.strokeStyle = 'rgba(' + col + ',' + (1 - q) * .7 * f + ')'; g.lineWidth = 2 * u; g.beginPath(); g.arc(p.x, p.y, p.r * (1 + q * 1.3), 0, 6.283); g.stroke(); }
          if (sel === 1) { g.save(); g.setLineDash([9 * u, 9 * u]); g.lineDashOffset = -t * 36 * u; g.strokeStyle = 'rgba(' + col + ',' + .95 * f + ')'; g.lineWidth = 2.5 * u; g.beginPath(); g.moveTo(p.x, p.y - p.r); g.bezierCurveTo(p.x - 130 * u, p.y - 90 * u, cx - 150 * u, cy + 20 * u, cx - 74 * u, cy); g.stroke(); g.restore(); }
          if (sel === 2) for (n = 0; n < 46; n++) { q = (t * 1.1 + n * .137) % 1; var lx = p.x + Math.sin(n * 7.3) * p.r * .55 * q, ly = p.y - p.r * .6 - q * (p.y - p.r - cy - 40 * u); luz(lx, ly, (7 - 5 * q) * u, q < .4 ? '255,237,213' : '249,115,22', (1 - q) * f); }
          if (sel === 3) { for (n = 0; n < 26; n++) { var a = t * 1.8 - n * .06; luz(p.x + Math.cos(a) * p.r * 1.9, p.y + Math.sin(a) * p.r * .8, (n ? 4.5 - n * .15 : 8) * u, n ? col : '255,255,255', (1 - n / 26) * f); } }
        }
        anillo(false);
        lista.filter(function (p) { return p.z <= 0; }).forEach(planeta);
        /* tu negocio */
        var br = 78 * u * (1 + (calma ? 0 : Math.sin(t * 1.3) * .012));
        luz(cx, cy, br * 2.3, '99,102,241', .5); luz(cx, cy, br * 1.45, '147,197,253', .3);
        g.drawImage(im[0], cx - br * 1.13, cy - br * 1.13, br * 2.26, br * 2.26);
        g.textAlign = 'center'; g.fillStyle = '#fff'; g.shadowColor = 'rgba(2,6,23,.95)'; g.shadowBlur = 10 * u; g.font = '800 ' + 21 * f + 'px Archivo,sans-serif'; g.fillText('Tu negocio', cx, cy + 7 * u); g.shadowBlur = 0;
        anillo(true);
        if (Math.abs(vel) > .25) estela.push({ x: pos(ang + sel * Math.PI / 2).x, y: pos(ang + sel * Math.PI / 2).y, v: 1 });
        estela = estela.filter(function (e) { e.v -= dt * 1.6; if (e.v > 0) luz(e.x, e.y, 30 * u * e.v, tonos[sel], e.v * .35); return e.v > 0; });
        lista.filter(function (p) { return p.z > 0; }).forEach(function (p) { planeta(p); });
        lista.forEach(function (p) { if (p.k === sel) efecto(p); });
        /* nombre de la fase activa */
        g.textAlign = 'center'; g.globalAlpha = Math.min(1, llego * 2.5); g.fillStyle = '#fff'; g.shadowColor = 'rgba(2,6,23,.9)'; g.shadowBlur = 12 * u;
        g.font = '800 ' + 34 * f + 'px Archivo,sans-serif'; g.fillText(nombres[sel], W / 2, 522 * u + (1 - g.globalAlpha) * 14 * u);
        g.font = '600 ' + 16 * f + 'px Archivo,sans-serif'; g.fillStyle = 'rgb(' + tonos[sel] + ')'; g.fillText(['Entendemos tu negocio', 'Plan y precio cerrados', 'Todo en marcha', 'Mejoramos cada mes'][sel], W / 2, 522 * u + 28 * f);
        g.globalAlpha = 1; g.shadowBlur = 0;
      }
      bucle(caja, pinta);
    });
  }
  [].forEach.call(document.querySelectorAll('.cab[data-planeta]'), cabecera);
  var s = document.getElementById('metodo-orbita'); if (s) orbita(s);
})();
