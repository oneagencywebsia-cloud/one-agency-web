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
    if (!c.__mide && window.ResizeObserver) { c.__mide = [c.clientWidth, c.clientHeight]; new ResizeObserver(function () { c.__mide = [c.clientWidth, c.clientHeight]; }).observe(c); }
    var d = Math.min(tope, devicePixelRatio || 1) * [1, .85, .7][calidad.n], W = c.__mide ? c.__mide[0] : c.clientWidth, H = c.__mide ? c.__mide[1] : c.clientHeight;
    if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
    return [W, H, d];
  }
  /* bucle que solo dibuja con la portada a la vista */
  function bucle(zona, pinta, gpu) {
    /* lo que calcula la tarjeta gráfica va a 60 imágenes por segundo también en el móvil */
    function pausa() { return gpu && calidad.n < 2 ? 12 : calidad.pausa(); }
    var ve = true, raf = 0, antes = 0, previo = 0, tiempo = 0;
    function cuadro(ms) {
      raf = 0;
      if (!ve) return;
      if (!(ms - antes < pausa()) && !document.querySelector('#mnav.open')) { antes = ms; tiempo += previo ? Math.min(.05, (ms - previo) / 1000) : 0; previo = ms; if (pinta(tiempo) === false) return; }
      raf = requestAnimationFrame(cuadro);
    }
    var sigue = function () { if (!raf && ve) raf = requestAnimationFrame(cuadro); };
    new IntersectionObserver(function (e) { ve = e[0].isIntersecting; sigue(); }).observe(zona);
    sigue();
    return sigue;
  }

  function azar(n) { var v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }

  /* ---------- partículas en la tarjeta gráfica ---------- */
  var RUIDO = 'float az(float n){return fract(sin(n*12.9898)*43758.5453);}vec3 tono(float x){x=fract(x)*3.;vec3 a=vec3(.231,.51,.965),b=vec3(.545,.361,.965),c=vec3(.976,.451,.086);return x<1.?mix(a,b,x):(x<2.?mix(b,c,x-1.):mix(c,a,x-2.));}';
  /* tipo 0: grano con volumen; 1: luz suave; 2: la estrella de la marca */
  var FS_GRANO = 'precision mediump float;varying vec4 col;varying float tipo;void main(){vec2 p=gl_PointCoord-.5;float r=length(p),a;vec3 k=col.rgb;' +
    'if(tipo<.5){a=smoothstep(.5,.3,r);k=mix(k,vec3(1.),.3*smoothstep(.34,0.,length(p+vec2(.1,.13))));}' +
    'else if(tipo<1.5){a=smoothstep(.5,0.,r);a*=a;}' +
    'else{a=smoothstep(.72,.66,sqrt(abs(p.x))+sqrt(abs(p.y)));}' +
    'a*=col.a;gl_FragColor=vec4(k*a,a);}';
  function lienzoGL(c) { return c.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' }); }
  function programa(gl, vs, fs, unis) {
    var pr = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (q) { var o = gl.createShader(q[0]); gl.shaderSource(o, q[1]); gl.compileShader(o); gl.attachShader(pr, o); });
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn(gl.getProgramInfoLog(pr)); return null; }
    var U = {}; unis.forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    return { p: pr, u: U, a: function (n) { return gl.getAttribLocation(pr, n); } };
  }
  /* si el móvil descarta el lienzo al cambiar de pestaña, se vuelve a montar */
  function revive(c, monta, sigue) {
    c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    c.addEventListener('webglcontextrestored', function () { monta(); sigue(); });
  }

  /* letras hechas de partículas: entran por los lados, respiran y se apartan al tocarlas.
     zona: la portada; lienzo: cubre la zona; puntos(W, H) devuelve [x, y, radio, color] */
  function particulas(zona, lienzo, puntos) {
    var gl = lienzoGL(lienzo); if (!gl) return false;
    var VS = 'attribute vec4 a;attribute vec4 b;uniform vec2 tam;uniform float h,dpr,quieta,R;uniform vec3 raton;uniform vec4 caja;varying vec4 col;varying float tipo;' + RUIDO + [
      'void main(){vec2 p=a.xy;float r=a.z,n=a.w,al=1.;vec3 k=b.rgb;tipo=0.;',
      ' if(b.a<.5){',
      '  float e=clamp((h-.1-az(n+3.)*.7)/(1.3+az(n+4.)*.8),0.,1.),s=1.-pow(1.-e,3.),q=1.-s,f=s*9.+az(n+5.)*6.28;',
      '  float lado=p.x<tam.x*.5?-20.-az(n)*tam.x*.5:tam.x+20.+az(n)*tam.x*.5;',
      '  vec2 o=vec2(lado,p.y+(az(n+1.)-.5)*tam.y*.55);',
      '  float w=(p.x-(fract(h/5.5)*(tam.x+600.)-300.))/80.,ola=exp(-w*w)*quieta;',
      '  vec2 vive=vec2(sin(h*1.3+p.y*.03+p.x*.012),cos(h*1.1+p.x*.017+p.y*.01))*1.5*quieta;vive.y-=ola*6.;',
      '  vec2 d=p-raton.xy;float l=length(d)+.001,z=smoothstep(R,0.,l)*raton.z*(.5+.8*az(n+6.));',
      '  vive+=(d/l+vec2(-d.y,d.x)/l*.75*sin(h*1.6+az(n+5.)*6.28))*z*R*.38;',
      '  p=mix(o,p,s)+vec2(cos(f),sin(f)*1.)*q*(30.+90.*az(n+7.))+vec2(0.,sin(s*3.1416)*(az(n+2.)-.5)*150.)+vive*s;',
      '  r*=1.+q*.5+ola*.35;al=min(1.,e*3.);k=mix(k,vec3(1.),ola*.16);',
      ' }else{',
      '  float v=(.12+.26*az(n))*(az(n+1.)>.34?1.:-1.),g=az(n+2.)*6.283+h*v,lejos=.82+.45*az(n+4.)+.1*sin(h*.7+n);',
      '  p=caja.xy+vec2(cos(g),sin(g)*(1.+.25*sin(g*3.+n)))*caja.zw*lejos;',
      '  k=tono(az(n+9.)*.66);al=smoothstep(1.2,2.7,h)*(.35+.5*az(n+8.))*(.7+.3*sin(h*1.4+n));',
      ' }',
      ' gl_Position=vec4(p.x/tam.x*2.-1.,1.-p.y/tam.y*2.,0.,1.);gl_PointSize=max(1.,r*2.*dpr);col=vec4(k,al);}'].join('\n');
    var pr, bufer, datos = null, cuantos = 0, caja = [0, 0, 1, 1], ancho = 0, alto = 0, inicio = null;
    var meta = null, rx = 0, ry = 0, fuerza = 0, previo = 0, R = movil ? 80 : 125, MOTAS = movil ? 40 : 90;
    var nitido = movil && zona.classList.contains('cab'), quieto = null;
    function monta() {
      pr = programa(gl, VS, FS_GRANO, ['tam', 'h', 'dpr', 'quieta', 'R', 'raton', 'caja']); if (!pr) return false;
      gl.useProgram(pr.p); bufer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufer);
      ['a', 'b'].forEach(function (k, i) { var q = pr.a(k); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 4, gl.FLOAT, false, 32, i * 16); });
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (datos) gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW);
      return true;
    }
    function siembra(W, H) {
      var l = puntos(W, H), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, n = 0;
      cuantos = l.length ? l.length + (calma ? 0 : MOTAS) : 0; datos = new Float32Array(cuantos * 8);
      l.forEach(function (p, i) {
        x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]);
        datos.set([p[0], p[1], p[2], i % 1931 + azar(i), p[3][0] / 255, p[3][1] / 255, p[3][2] / 255, 0], n); n += 8;
      });
      for (var m = l.length; m < cuantos; m++) { datos.set([0, 0, .8 + 1.5 * azar(m), m % 977 + azar(m), 0, 0, 0, 1], n); n += 8; }
      caja = [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2 + 24, (y1 - y0) / 2 + 22];
      gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW);
    }
    if (!monta()) return false;
    var sigue = bucle(zona, function () {
      var m = medida(lienzo, movil ? 2 : 1.5), W = m[0], H = m[1];
      if (!W || gl.isContextLost()) return;
      var ahora = performance.now() / 1000, dt = Math.min(.1, ahora - (previo || ahora)); previo = ahora;
      if (inicio === null) inicio = ahora;
      var hecho = calma ? 99 : ahora - inicio;
      if (W !== ancho || Math.abs(H - alto) > 4) { ancho = W; alto = H; siembra(W, H); }
      /* el ratón arrastra con inercia y las letras vuelven solas a su sitio */
      var k = 1 - Math.exp(-dt * 11);
      if (meta) { if (fuerza < .02) { rx = meta[0]; ry = meta[1]; } rx += (meta[0] - rx) * k; ry += (meta[1] - ry) * k; }
      fuerza += ((meta ? 1 : 0) - fuerza) * (1 - Math.exp(-dt * (meta ? 7 : 3.2)));
      gl.viewport(0, 0, lienzo.width, lienzo.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      var u = pr.u;
      gl.uniform2f(u.tam, W, H); gl.uniform1f(u.h, hecho); gl.uniform1f(u.dpr, m[2]); gl.uniform1f(u.quieta, calma ? 0 : 1); gl.uniform1f(u.R, R);
      gl.uniform3f(u.raton, rx, ry, fuerza); gl.uniform4fv(u.caja, caja);
      gl.drawArrays(gl.POINTS, 0, cuantos);
      /* en el móvil, una vez formado, el nombre pasa a texto nítido y deja de redibujarse */
      if (nitido) {
        if (meta || fuerza > .05 || hecho < 2.8) { quieto = null; zona.classList.remove('formado'); }
        else {
          if (quieto === null) quieto = ahora;
          zona.classList.add('formado');
          if (ahora - quieto > 1.2) return false;
        }
      }
      if (calma && !meta && fuerza < .01) return false;
    }, true);
    revive(lienzo, monta, sigue);
    /* la posición del lienzo se guarda para no volver a medir la página con cada movimiento */
    var sitio = null; addEventListener('scroll', function () { sitio = null; }, { passive: true }); addEventListener('resize', function () { sitio = null; sigue(); });
    function toca(e) { sitio = sitio || lienzo.getBoundingClientRect(); meta = [e.clientX - sitio.left, e.clientY - sitio.top]; sigue(); }
    function suelta() { meta = null; sigue(); }
    zona.addEventListener('pointermove', toca, { passive: true }); zona.addEventListener('pointerdown', toca, { passive: true });
    zona.addEventListener('pointerleave', suelta); zona.addEventListener('pointercancel', suelta);
    zona.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') suelta(); });
    return true;
  }

  /* ---------- inicio ---------- */
  var portada = document.querySelector('.portada');
  if (portada) (function () {
    /* el logo «ONE» */
    var hueco = portada.querySelector('.logo-hueco'), lp = portada.querySelector('.polvo-logo'), img = new Image();
    if (hueco && lp) {
      img.onload = function () {
        var va = particulas(portada, lp, function () {
          var z = lp.getBoundingClientRect(), h = hueco.getBoundingClientRect(), lw = h.width / 1.08, lh = lw * 120 / 400;
          var ox = h.left - z.left + (h.width - lw) / 2, oy = h.top - z.top + (h.height - lh) / 2;
          var o = document.createElement('canvas'); o.width = Math.round(lw); o.height = Math.round(lh);
          var y = o.getContext('2d', { willReadFrequently: true }); y.drawImage(img, 0, 0, img.width * 400 / 689, img.height, 0, 0, o.width, o.height);
          var d = y.getImageData(0, 0, o.width, o.height).data, paso = Math.max(1.35, lw / 340), lista = [], n = 0, fila = 0;
          /* filas alternas y un poco de azar: arena, no cuadrícula */
          for (var py = 0; py < o.height; py += paso * .87, fila++) for (var px = fila % 2 * paso / 2; px < o.width; px += paso) {
            var qx = px + (azar(++n) - .5) * paso * .5, qy = py + (azar(n + .5) - .5) * paso * .5, i = (Math.max(0, qy | 0) * o.width + Math.max(0, qx | 0)) * 4;
            if (d[i + 3] > 120) lista.push([ox + qx, oy + qy, paso * (.58 + .34 * azar(n + .7)), [d[i], d[i + 1], d[i + 2]]]);
          }
          return lista;
        });
        /* sin tarjeta gráfica: el logo tal cual */
        if (!va) { hueco.style.background = 'url(/logo-one2.png) 0 50%/172.25% auto no-repeat'; }
      };
      img.src = '/logo-one2.png';
    }

    /* el manto: miles de granos calculados en la tarjeta gráfica y, entre todos, el que eligen */
    var c = portada.querySelector('.campo'), gl = c && lienzoGL(c);
    if (!gl) return;
    var VS = [
      'attribute vec2 a;uniform float t,sitio,nace,dpr;uniform vec2 tam,raton;varying vec4 col;varying float tipo;',
      'vec3 tono(float x){vec3 c=mix(vec3(.23,.51,.96),vec3(.55,.36,.96),smoothstep(.1,.55,x));return mix(c,vec3(.98,.45,.09),smoothstep(.62,1.,x));}',
      'void main(){float u=a.x,d=a.y,f=1./(1.+d*2.4);tipo=0.;',
      ' float h=.6*sin(u*7.+t*.7+d*3.)+.32*sin(u*13.-d*9.-t*.95)+.14*sin((u+d)*21.+t*1.3)+.45*sin(u*3.-t*.45)*cos(d*5.+t*.6);',
      ' vec2 q=vec2((u-sitio)*2.3,d-.3);float l=length(q);',
      ' float onda=sin(l*34.-t*2.8)*exp(-l*4.2);',
      ' h+=2.5*exp(-l*l*45.)+.5*onda;',
      ' vec2 q2=vec2((u-raton.x)*2.3,d-raton.y);float l2=length(q2);h+=.7*sin(l2*26.-t*4.)*exp(-l2*7.);',
      ' float x=(u-.5)*tam.x*2.15*f+tam.x*.5,y=tam.y*.72+(f-.294)*tam.y*.42-h*19.*f*nace;',
      ' gl_Position=vec4(x/tam.x*2.-1.,1.-y/tam.y*2.,0.,1.);',
      ' float cresta=smoothstep(.45,1.4,h),foco=1.-smoothstep(0.,.45,abs(d-.28));',
      ' gl_PointSize=dpr*(1.1+3.4*f*f+cresta*1.5+(1.-foco)*1.1*f);',
      ' vec3 k=mix(tono(u*.85+.06*sin(t*.3+d*4.)),vec3(.98,.45,.09),clamp(exp(-l*l*30.)+max(onda,0.)*.9,0.,1.));',
      ' float al=(.2+.75*f)*(.55+.45*foco+cresta*.3)*nace*smoothstep(0.,.06,u)*smoothstep(1.,.94,u)*smoothstep(1.,.7,d);',
      ' col=vec4(k*.94,clamp(al,0.,1.));}'].join('\n');
    /* la estrella, su luz y las chispas que suben */
    var VS2 = 'attribute vec4 a;attribute vec4 b;uniform vec2 tam;uniform float dpr;varying vec4 col;varying float tipo;void main(){tipo=a.w;col=b;gl_PointSize=a.z*dpr;gl_Position=vec4(a.x/tam.x*2.-1.,1.-a.y/tam.y*2.,0.,1.);}';
    var COL = movil || calidad.n ? 120 : 210, FIL = movil || calidad.n ? 46 : 72, v = new Float32Array(COL * FIL * 2), n = 0;
    for (var fi = FIL - 1; fi >= 0; fi--) for (var co = 0; co < COL; co++) { v[n] = (co + .5 * (fi % 2) + (azar(n) - .5) * .8) / COL; v[n + 1] = Math.max(0, (fi + (azar(n + 1) - .5) * .9) / (FIL - 1)); n += 2; }
    var CH = movil ? 16 : 30, chispas = new Float32Array((CH + 2) * 8), pr, p2, b1, b2;
    function monta() {
      pr = programa(gl, VS, FS_GRANO, ['t', 'sitio', 'nace', 'dpr', 'tam', 'raton']); p2 = programa(gl, VS2, FS_GRANO, ['tam', 'dpr']);
      if (!pr || !p2) return false;
      b1 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b1); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); b2 = gl.createBuffer();
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true;
    }
    if (!monta()) return;
    var meta = .66, sitio = .66, raton = [-3, -3], destino = [-3, -3], marco = null;
    addEventListener('scroll', function () { marco = null; }, { passive: true }); addEventListener('resize', function () { marco = null; });
    portada.addEventListener('pointermove', function (e) {
      var r = marco = marco || c.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      meta = Math.max(.34, Math.min(.66, px / r.width));
      var f = Math.max(.3, Math.min(1, (py / r.height - .72) / .42 + .294));
      destino = [(px - r.width / 2) / (r.width * 2.15 * f) + .5, Math.max(0, (1 / f - 1) / 2.4)];
      if (raton[0] < -2) raton = destino.slice();
    }, { passive: true });
    var sigue = bucle(portada, function (t) {
      if (gl.isContextLost()) return;
      var m = medida(c, movil ? 1.5 : 1.35), W = m[0], H = m[1], d = m[2], nace = calma ? 1 : suave(t / 2.2);
      sitio += (meta - sitio) * .025; raton[0] += (destino[0] - raton[0]) * .08; raton[1] += (destino[1] - raton[1]) * .08;
      gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(pr.p); gl.bindBuffer(gl.ARRAY_BUFFER, b1); var A = pr.a('a'); gl.enableVertexAttribArray(A); gl.vertexAttribPointer(A, 2, gl.FLOAT, false, 0, 0);
      var U = pr.u; gl.uniform1f(U.t, t); gl.uniform1f(U.sitio, sitio); gl.uniform1f(U.nace, nace); gl.uniform1f(U.dpr, d); gl.uniform2f(U.tam, W, H); gl.uniform2f(U.raton, raton[0], raton[1]);
      gl.drawArrays(gl.POINTS, 0, COL * FIL);

      var fe = 1 / (1 + .3 * 2.4), u = sitio, ex = (u - .5) * W * 2.15 * fe + W / 2;
      var he = .6 * Math.sin(u * 7 + t * .7 + .9) + .32 * Math.sin(u * 13 - 2.7 - t * .95) + .14 * Math.sin((u + .3) * 21 + t * 1.3) + .45 * Math.sin(u * 3 - t * .45) * Math.cos(1.5 + t * .6) + 2.5 + .5 * Math.sin(-t * 2.8);
      var ey = H * .72 + (fe - .294) * H * .42 - he * 19 * fe * nace, sube = H * .1 * nace;
      var sy = ey - sube * .7 - Math.sin(t * 1.8) * 5, rs = (movil ? 13 : 19) * nace * (1 + .08 * Math.sin(t * 3)), i = 0;
      chispas.set([ex, sy, rs * 6.4, 1, .976, .451, .086, .6 * nace], 0);
      for (var k = 0; k < CH; k++) {
        var vida = (t * (.16 + .14 * azar(k)) + azar(k + 3)) % 1, ck = tono(.66 + azar(k + 9) * .08);
        chispas.set([ex + (azar(k + 5) - .5) * 110 * (.3 + vida) + Math.sin(t * 2 + k) * 6, ey - vida * sube * 1.7, 2 + 4 * azar(k + 7) * (1 - vida), 0, ck[0] / 255, ck[1] / 255, ck[2] / 255, Math.min(1, vida * 6) * (1 - vida) * nace], (k + 1) * 8);
      }
      chispas.set([ex, sy, rs * 2, 2, .976, .451, .086, 1], (CH + 1) * 8);
      gl.useProgram(p2.p); gl.bindBuffer(gl.ARRAY_BUFFER, b2); gl.bufferData(gl.ARRAY_BUFFER, chispas, gl.DYNAMIC_DRAW);
      ['a', 'b'].forEach(function (q) { var l = p2.a(q); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, i * 16); i++; });
      gl.uniform2f(p2.u.tam, W, H); gl.uniform1f(p2.u.dpr, d); gl.drawArrays(gl.POINTS, 0, CH + 2);
      if (calma) return false;
    }, true);
    revive(c, monta, sigue);
  })();

  /* ---------- Nosotros: la órbita de la frase, toda de partículas ---------- */
  var lema = document.querySelector('html.noche .lema');
  if (lema) (function () {
    var vieja = lema.querySelector('.lema-orbita'); if (vieja) vieja.remove();
    var c = document.createElement('canvas'); c.className = 'lema-cielo'; c.setAttribute('aria-hidden', 'true'); lema.prepend(c);
    var gl = lienzoGL(c); if (!gl) return;
    /* a = vuelta (0-1), hebra, azar, tipo: 0 cinta trenzada, 1 corriente suelta, 3 estrella */
    var VS = 'attribute vec4 a;uniform vec2 tam;uniform float t,p,dpr,rs;varying vec4 col;varying float tipo;' + RUIDO + [
      'vec3 en(float g,float k,float sube){vec2 e=vec2(cos(g)*tam.x*.46*k,sin(g)*(tam.y*.5-38.)*k+sube);float c=.99849,s=-.05497;return vec3(tam*.5+vec2(e.x*c-e.y*s,e.x*s+e.y*c),sin(g));}',
      'void main(){float n=a.z,al,r,g;vec3 q,k;tipo=0.;',
      ' if(a.w<.5){',
      '  float dentro=a.x*6.2832+t*.045;g=-1.5708+mod(dentro,6.2832);',
      '  float tr=sin(g*3.+t*.6+a.y*.42);q=en(g,1.+tr*.034+(a.y-4.)*.0045,cos(g*5.-t*.8+a.y*.5)*8.+(az(n)-.5)*3.);',
      '  float cerca=(q.z+1.)*.5;k=mix(tono(g/6.2832+t*.03+a.y*.012),vec3(1.),.12+.3*cerca);r=.55+1.1*cerca*(.5+az(n+1.));',
      '  al=(.2+.55*cerca)*smoothstep(0.,.05,p-(g+1.5708)/6.2832+.05*step(.999,p));',
      ' }else if(a.w<1.5){',
      '  float h=a.y;g=a.x*6.2832+t*(.04+.075*az(n+3.))*(h>.5&&h<1.5?-1.:1.);',
      '  float w=sin(g*4.+t*.9+h*2.09);q=en(g,1.+w*.05+(az(n+7.)-.5)*(az(n+9.)>.85?.24:.05),cos(g*6.-t*1.2+h*2.09)*13.+(az(n+11.)-.5)*13.);',
      '  k=mix(tono(g/6.2832+h*.12),vec3(1.),.45);r=.5+1.7*pow(az(n+13.),3.)*(1.+.4*q.z);al=p*(.25+.3*(q.z+1.))*(.7+.3*sin(t*1.9+n));',
      ' }else{q=en(t*.2-1.2,1.,0.);k=vec3(.976,.451,.086);tipo=a.y;r=rs*(tipo<1.5?2.8:1.);al=tipo<1.5?.6:1.;}',
      ' gl_Position=vec4(q.x/tam.x*2.-1.,1.-q.y/tam.y*2.,0.,1.);gl_PointSize=max(1.,r*2.*dpr);col=vec4(k,al);}'].join('\n');
    var CINTA = movil ? 2400 : 6300, SUELTAS = movil ? 700 : 1800, total = CINTA + SUELTAS + 2, d0 = new Float32Array(total * 4), i, n = 0;
    for (i = 0; i < CINTA; i++) { d0.set([(i + azar(i)) / CINTA, i % 9, i % 1931 + azar(i), 0], n); n += 4; }
    for (i = 0; i < SUELTAS; i++) { d0.set([azar(i + .3), i % 3, i % 977 + azar(i), 1], n); n += 4; }
    d0.set([0, 1, 0, 3, 0, 2, 0, 3], n);
    var pr, nace = null;
    function monta() {
      pr = programa(gl, VS, FS_GRANO, ['tam', 't', 'p', 'dpr', 'rs']); if (!pr) return false;
      gl.useProgram(pr.p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d0, gl.STATIC_DRAW);
      var q = pr.a('a'); gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 4, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true;
    }
    if (!monta()) return;
    var sigue = bucle(lema, function (t) {
      if (gl.isContextLost()) return;
      var m = medida(c, movil ? 2 : 1.5), W = m[0], H = m[1];
      if (nace === null && (calma || lema.getBoundingClientRect().top < innerHeight * .75)) nace = t;
      var p = calma ? 1 : (nace === null ? 0 : suave((t - nace) / 2.4));
      gl.viewport(0, 0, c.width, c.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(pr.u.tam, W, H); gl.uniform1f(pr.u.t, calma ? 4 : t); gl.uniform1f(pr.u.p, p); gl.uniform1f(pr.u.dpr, m[2]); gl.uniform1f(pr.u.rs, (movil ? 14 : 22) * p * (.9 + .1 * Math.sin(t * 2.4)));
      gl.drawArrays(gl.POINTS, 0, total);
      if (calma) return false;
    }, true);
    revive(c, monta, sigue);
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

    function esfera(f, t, meta, seVe) {
      var salto = meta - f.lleno; f.lleno += salto * suaveN;
      f.ola = Math.min(1, f.ola * .96 + Math.abs(salto) * .5);
      var llena = f.lleno > .96; if (llena !== f.marca) { f.marca = llena; f.n.classList.toggle('llena', llena); }
      if (!seVe || (f.lleno < .005 && f.vacia)) return;
      f.vacia = f.lleno < .005;
      var W = f.w - 4, H = f.w - 4; if (W <= 0) return;
      var d = Math.min(devicePixelRatio || 1, 2), c = f.c;
      if (c.width !== Math.round(W * d)) { c.width = c.height = Math.round(W * d); }
      var y = c.getContext('2d'); y.setTransform(d, 0, 0, d, 0, 0); y.clearRect(0, 0, W, H);
      if (f.vacia) return;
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
      var nodos = fases.map(function (f) { var r = f.n.getBoundingClientRect(); f.w = f.w || f.n.offsetWidth; return { cx: r.left - b.left + r.width / 2, y: r.top - b.top, r: r.width / 2, h: r.height, ve: r.bottom > -60 && r.top < alto + 60 }; });
      fases.forEach(function (f, i) { var n = nodos[i]; esfera(f, t + i * 1.7, Math.max(0, Math.min(1, (frente - n.y) / Math.max(150, n.h * 1.7))), n.ve); });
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
        [[22, .06], [14, .1], [7, .2], [2, .4]].forEach(function (q) { x.strokeStyle = 'rgba(249,115,22,' + q[1] + ')'; barra(2, frente + q[0] / 4, a + q[0]); });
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
    addEventListener('scroll', sigue, { passive: true }); addEventListener('resize', function () { fases.forEach(function (f) { f.w = 0; }); sigue(); });
  })();

  /* ---------- Método y Nosotros: el nombre se forma con partículas ---------- */
  var cab = document.querySelector('html.noche .cab-liq'), titulo = cab && cab.querySelector('.tit-b');
  if (!cab || !titulo || calma) return;
  var lz = document.createElement('canvas'); lz.className = 'pluma'; lz.setAttribute('aria-hidden', 'true');
  cab.appendChild(lz);
  listo.then(function () {
    var va = particulas(cab, lz, function (W, H) {
      var base = lz.getBoundingClientRect(), copia = document.createElement('canvas'); copia.width = W; copia.height = H;
      var cx = copia.getContext('2d', { willReadFrequently: true }), st = getComputedStyle(titulo), letra = parseFloat(st.fontSize);
      cx.font = st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily; cx.textBaseline = 'middle'; cx.fillStyle = '#000';
      var nodo = titulo.firstChild, re = /\S+/g, palabra, rango = document.createRange();
      while ((palabra = re.exec(nodo.textContent))) {
        rango.setStart(nodo, palabra.index); rango.setEnd(nodo, palabra.index + palabra[0].length);
        var r = rango.getBoundingClientRect();
        cx.save(); cx.translate(r.left - base.left, r.top - base.top + r.height / 2); cx.scale(r.width / cx.measureText(palabra[0]).width, 1); cx.fillText(palabra[0], 0, 0); cx.restore();
      }
      var d = cx.getImageData(0, 0, W, H).data, paso = Math.max(1.5, letra / 74), lista = [], n = 0, fila = 0;
      var caja = titulo.getBoundingClientRect(), izq = caja.left - base.left;
      for (var py = 0; py < H; py += paso * .87, fila++) for (var px = fila % 2 * paso / 2; px < W; px += paso) {
        var qx = px + (azar(++n) - .5) * paso * .5, qy = py + (azar(n + .5) - .5) * paso * .5;
        if (!(d[(Math.max(0, qy | 0) * W + Math.max(0, qx | 0)) * 4 + 3] > 128)) continue;
        lista.push([qx, qy, paso * (.7 + .3 * azar(n + .7)), tono((qx - izq) / caja.width * .66 + .01).map(function (v) { return v + (255 - v) * .62; })]);
      }
      return lista;
    });
    if (va) cab.classList.add('granos'); else lz.remove();
  });
})();
