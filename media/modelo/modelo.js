/* Página modelo: cintas líquidas, viaje de planetas y cielo del menú */
(function () {
  var calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* en teléfonos: menos resolución y 30 imágenes por segundo */
  var movil = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
  /* calidad según lo que aguanta cada equipo: 0 todo, 1 y 2 el mismo movimiento con menos puntos por imagen.
     Se mide la fluidez real y solo baja; nada se quita. */
  var calidad = window.__calidad = (function () {
    var guardada = 0; try { guardada = +sessionStorage.getItem('calidad-2') || 0; } catch (e) {}
    var q = { n: Math.max(guardada, (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 ? 1 : 0),
      sube: function (n) {
        if (n > q.n) { q.n = Math.min(2, n); try { sessionStorage.setItem('calidad-2', q.n); } catch (e) {} }
        document.documentElement.classList.toggle('calidad-baja', q.n > 0);
      },
      /* tiempo mínimo entre imágenes: 60 por segundo como mucho, 30 en móviles y equipos justos */
      pausa: function () { return movil || q.n ? 30 : 15; } };
    q.sube(q.n);
    var n = 0, suma = 0, antes = 0;
    function mide(ms) {
      var d = ms - antes; antes = ms;
      if (d < 400 && !document.hidden) { suma += d; n++; }
      if (n >= 40 || suma > 2000) { var media = suma / n; n = suma = 0; if (media > 24) q.sube(media > 45 ? 2 : q.n + 1); }
      if (q.n < 2 && performance.now() < 30000) requestAnimationFrame(mide);
    }
    /* se mide con la página ya cargada: durante la carga cualquier equipo parece lento */
    function empieza() { setTimeout(function () { requestAnimationFrame(function (ms) { antes = ms; requestAnimationFrame(mide); }); }, 900); }
    if (document.readyState === 'complete') empieza(); else addEventListener('load', empieza);
    return q;
  })();
  function toca30(ms, antes) { return ms - antes < calidad.pausa(); }

  /* motor de seda líquida: un solo lienzo de fondo, sin cortes entre secciones; también pinta el cielo del menú */
  var VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  var FS = [
    'precision highp float;varying vec2 v;uniform float t,asp,sc,noche,hp,abre,vivas;uniform vec2 m;uniform vec4 pl;uniform vec3 gota[10];uniform sampler2D P;',
    'float r(vec2 x){return fract(sin(dot(x,vec2(12.9898,78.233)))*43758.5453);}',
    'float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 x){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(x);x=x*2.03+17.1;a*=.5;}return s;}',
    'vec3 tono(float x){vec3 c=mix(vec3(.23,.51,.96),vec3(.55,.36,.96),smoothstep(.08,.55,x));return mix(c,vec3(.98,.45,.09),smoothstep(.6,1.02,x));}',
    'void main(){ float tl=t*.35;',
    ' vec2 a=vec2(asp,1.),u=v*a;',
    /* las ondas nacen por donde pasa el ratón o el dedo y se abren como en agua */
    ' if(vivas>.5)for(int i=0;i<10;i++){vec3 g=gota[i];vec2 d=u-g.xy*a;float l=length(d),e=t-g.z;if(e>0.&&e<2.2){float frente=l-e*.42;u+=d/(l+.001)*sin(frente*42.)*exp(-frente*frente*55.)*.01*(1.-e/2.2);}}',
    ' vec2 q=m*a,dq=u-q;u+=dq*exp(-dot(dq,dq)*14.)*.1;',
    ' u+=(vec2(fbm(u*2.1+tl*.09),fbm(u*2.1+5.3-tl*.07))-.47)*.11;',
    ' float x=u.x/asp;',
    ' vec3 c=noche>.5?mix(vec3(.02,.035,.13),vec3(.04,.08,.25),v.y):vec3(1.);',
    ' float fuera=smoothstep(.15,1.1,sc);',
    /* seis cordones distintos (seda ancha, haz de hebras, cristal) que se trenzan y se abren al bajar */
    ' float abanico=.5+.5*sin(sc*.2-1.2),rizo=1.;',
    ' for(int i=0;i<6;i++){float k=float(i),tipo=mod(k,3.),f=sc*.14,az=r(vec2(k,3.1));',
    '  float frec=(2.2+az*2.6)*rizo,vel=(.14+az*.3)*(mod(k,2.)<1.?1.:-1.);',
    '  float centro=mix(.56,.5,fuera)+(.14+.14*az+.08*fuera)*sin(x*frec+tl*vel+k*1.1+f)+.07*sin(x*frec*2.3-tl*vel*1.6+k*2.4-f*.7)-.1*(x-.5)*cos(f*.8+k);',
    '  float giro=cos(x*(3.+az*3.)+tl*.34+k*1.7+f*1.1);',
    '  float gs=sqrt(giro*giro+.12),ss=sin(x*2.3+k+tl*.2);float ancho=tipo<.5?.022+.085*gs:(tipo<1.5?.028+.05*sqrt(ss*ss+.12):.006+.009*gs);',
    '  float y=centro+(k-2.5)*(.012+.07*abanico),s=(u.y-y)/ancho;',
    '  vec3 col=tono(x+(az-.5)*.3);vec3 sd;float al,cuerpo=smoothstep(1.,tipo>1.5?.55:.8,abs(s));',
    '  if(tipo<.5){float br=pow(max(0.,1.-abs(s+.35*clamp(giro*4.,-1.,1.))*1.5),3.);sd=mix(col,vec3(1.),mix(.16,.42,smoothstep(-.3,.3,giro))+.55*br);al=cuerpo*(.18+.4*gs)+smoothstep(.16,0.,abs(abs(s)-.9))*cuerpo*.28;}',
    '  else if(tipo<1.5){float hilo=pow(abs(sin(s*11.+sin(x*5.+tl*.4+k)*2.2)),9.);sd=mix(col,vec3(.1,.12,.4),.12);al=cuerpo*(hilo*.85+.03);}',
    '  else{float nz=sqrt(max(0.,1.-s*s));float br=pow(max(0.,1.-abs(s+.42)*2.2),4.);float pulso=pow(.5+.5*sin(x*9.-tl*2.2+k*2.),14.);',
    '   sd=col*(.55+.55*nz)+vec3(br)+vec3(1.,.93,.82)*pulso*.7;al=cuerpo*(.82+pulso*.18);float halo=exp(-s*s*.16)*(.1+.35*pulso);c=mix(c,col,halo*(1.-cuerpo)*.5);}',
    '  al*=mix(smoothstep(-.05,.62,x)*.8+.2,.18+.55*smoothstep(.16,.5,abs(v.x-.5)),fuera);',
    '  c=mix(c,sd,clamp(al*(1.+noche*.12),0.,1.));',
    '  if(noche<.5&&tipo<.5){float sombra=smoothstep(1.9,.9,abs(s-.55))*(1.-cuerpo);c-=vec3(.06,.07,.02)*sombra*al*.9;}}',
    ' if(hp>.5){vec2 p=(u-pl.xy*a)/vec2(pl.z*asp,pl.w);if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){vec4 s=texture2D(P,p);c=s.rgb+c*(1.-s.a);}}',
    ' gl_FragColor=vec4(c,1.);}'].join('\n');

  function seda(c, noche) {
    var gl = c.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    function sh(tp, s) { var o = gl.createShader(tp); gl.shaderSource(o, s); gl.compileShader(o); return o; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return null; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['t', 'asp', 'sc', 'noche', 'hp', 'abre', 'vivas', 'm', 'pl', 'gota', 'P'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var gotas = new Float32Array(30), n = 0, ultima = 0, m = [-3, -3], meta = [-3, -3], reloj = 0;
    for (var i = 0; i < 10; i++) gotas[i * 3 + 2] = -99;
    return {
      toca: function (x, y) {
        var b = c.getBoundingClientRect(); meta = [(x - b.left) / b.width, (y - b.top) / b.height]; if (m[0] < -2) m = meta.slice();
        if (reloj - ultima > .13) { ultima = reloj; gotas.set([meta[0], meta[1], reloj], n * 3); n = (n + 1) % 10; }
      },
      textura: function (img) {
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      },
      pinta: function (t, sc, abre, pl) {
        reloj = t;
        var d = (movil ? .85 : Math.min(1.1, devicePixelRatio || 1)) * [1, .75, .5][calidad.n], W = Math.round(c.clientWidth * d), H = Math.round(c.clientHeight * d);
        if (!W || !H) return;
        if (c.width !== W || c.height !== H) { c.width = W; c.height = H; gl.viewport(0, 0, W, H); }
        m[0] += (meta[0] - m[0]) * .08; m[1] += (meta[1] - m[1]) * .08;
        gl.uniform1f(U.t, t); gl.uniform1f(U.asp, W / H); gl.uniform1f(U.sc, sc); gl.uniform1f(U.noche, noche); gl.uniform1f(U.abre, abre); gl.uniform1f(U.vivas, t - ultima < 2.4 && ultima ? 1 : 0);
        gl.uniform2f(U.m, m[0], m[1]); gl.uniform3fv(U.gota, gotas); gl.uniform1f(U.hp, pl ? 1 : 0); if (pl) gl.uniform4f(U.pl, pl[0], pl[1], pl[2], pl[3]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    };
  }

  var fondo = document.createElement('canvas'); fondo.className = 'cinta'; fondo.setAttribute('aria-hidden', 'true'); document.body.prepend(fondo);
  var cinta = seda(fondo, document.documentElement.classList.contains('noche') ? 1 : 0), cab = document.querySelector('.cab-liq'), fig = cab && cab.querySelector('.cab-pl-fijo'), img = fig && fig.querySelector('img'), lista = false;
  if (!cinta) fondo.remove();
  else {
    var carga = function () { cinta.textura(img); lista = true; cab.classList.add('gl'); };
    if (img) { if (img.complete && img.naturalWidth) carga(); else img.addEventListener('load', carga); }
    var antes = 0, tiempo = 0, previo = 0, baja = null, cuadro = function (ms) {
      if (!calma && (toca30(ms, antes) || document.querySelector('#mnav.open, .mm[open]'))) return requestAnimationFrame(cuadro);
      antes = ms;
      tiempo += previo ? Math.min(.05, (ms - previo) / 1000) : 0; previo = ms;
      var meta = scrollY / (fondo.clientHeight || innerHeight);
      baja = baja === null || calma ? meta : baja + Math.max(-.02, Math.min(.02, (meta - baja) * .08));
      var t = calma ? 4 : tiempo + 4, pl = null;
      if (lista) { var f = fig.getBoundingClientRect(); if (f.bottom > 0) pl = [f.left / fondo.clientWidth, (f.top + Math.sin(t * .7) * 9) / fondo.clientHeight, f.width / fondo.clientWidth, f.height / fondo.clientHeight]; }
      cinta.pinta(t, baja + (cab && cab.querySelector('h1') ? 0 : 1.1), 1, pl);
      if (!calma) requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
    if (calma) addEventListener('scroll', function () { requestAnimationFrame(cuadro); }, { passive: true });
    addEventListener('pointermove', function (e) { cinta.toca(e.clientX, e.clientY); }, { passive: true });
    addEventListener('pointerdown', function (e) { cinta.toca(e.clientX, e.clientY); }, { passive: true });
  }

  /* las secciones claras dejan ver los cordones; las oscuras conservan su fondo */
  function claro(c) { var v = c.match(/[\d.]+/g); if (!v || (v.length > 3 && +v[3] === 0)) return null; return (.299 * v[0] + .587 * v[1] + .114 * v[2]) / 255; }
  [].forEach.call(document.querySelectorAll('main, main > *, main > * > section, body > section, body > div.hub, .temas'), function (el) {
    var st = getComputedStyle(el), tinta = claro(getComputedStyle(el.querySelector('h2,h3,p') || el).color), fondo = claro(st.backgroundColor), img = st.backgroundImage;
    if (tinta === null || tinta > .55 || img.indexOf('url(') >= 0) return;
    if ((fondo !== null && fondo > .86) || img.indexOf('gradient') >= 0) el.classList.add('sin-fondo');
  });

  /* títulos de sección de los servicios (solo los de texto oscuro) */
  if (/^\/(servicios|automatizacion)\//.test(location.pathname)) [].forEach.call(document.querySelectorAll('main h2'), function (h) {
    var s = getComputedStyle(h);
    if (parseFloat(s.fontSize) < 20 || claro(s.color) > .5) return;
    h.classList.add('tit-sec'); if (s.textAlign === 'center') h.classList.add('al-centro');
  });

  /* cielo del menú: las órbitas del anillo del logo, con un satélite en cada una */
  function orbitas(c) {
    var x = c.getContext('2d'); if (!x) return null;
    var ondas = [], reloj = 0, ultima = 0, tonos = ['#3B82F6', '#8B5CF6', '#F97316'];
    var azar = function (n) { var v = Math.sin(n * 91.7) * 43758.5; return v - Math.floor(v); };
    function destello(px, py, r, a) {
      x.globalAlpha = a; x.fillStyle = '#F97316'; x.beginPath(); x.moveTo(px, py - r);
      [[r, 0], [0, r], [-r, 0], [0, -r]].forEach(function (q) { x.quadraticCurveTo(px, py, px + q[0], py + q[1]); });
      x.fill(); x.globalAlpha = 1;
    }
    return {
      toca: function (px, py) {
        if (reloj - ultima < .22) return; ultima = reloj;
        var b = c.getBoundingClientRect(); ondas.push([px - b.left, py - b.top, reloj]); if (ondas.length > 6) ondas.shift();
      },
      pinta: function (t, sc, abre) {
        reloj = t;
        var d = Math.min(movil ? 1.5 : 2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight;
        if (!W || !H) return;
        if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
        x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
        var cx = W * .9, cy = H * .7, base = Math.max(W, H * .6);
        var luz = x.createRadialGradient(cx, cy, 0, cx, cy, base * .8);
        luz.addColorStop(0, 'rgba(139,92,246,.42)'); luz.addColorStop(.45, 'rgba(59,130,246,.16)'); luz.addColorStop(1, 'rgba(59,130,246,0)');
        x.fillStyle = luz; x.fillRect(0, 0, W, H);
        for (var i = 0; i < 70; i++) {
          x.globalAlpha = (.18 + .5 * azar(i + 3)) * (.7 + .3 * Math.sin(t * (.6 + azar(i)) + i));
          x.fillStyle = '#DCE6FF'; x.fillRect(azar(i) * W, azar(i + 7) * H, azar(i + 9) > .85 ? 2 : 1, azar(i + 9) > .85 ? 2 : 1);
        }
        x.globalAlpha = 1;
        for (var k = 0; k < 5; k++) {
          var rx = base * (.3 + k * .2) * (.85 + .15 * abre), ry = rx * .42, giro = -.42 + k * .025, col = tonos[k % 3];
          var g = x.createLinearGradient(cx - rx, cy, cx + rx, cy);
          g.addColorStop(0, '#3B82F6'); g.addColorStop(.55, '#8B5CF6'); g.addColorStop(1, '#F97316');
          x.strokeStyle = g; x.lineWidth = 1.2; x.globalAlpha = .42 - k * .045;
          x.beginPath(); x.ellipse(cx, cy, rx, ry, giro, Math.PI * .7, Math.PI * .7 + Math.PI * 2 * abre); x.stroke();
          var a = azar(k + 21) * 6.28 + t * (.16 - k * .018) + Math.PI;
          for (var s = 0; s < 22; s++) {
            var f = 1 - s / 22;
            x.globalAlpha = f * f * abre; x.strokeStyle = col; x.lineWidth = .6 + 2.6 * f;
            x.beginPath(); x.ellipse(cx, cy, rx, ry, giro, a - (s + 1) * .022, a - s * .022); x.stroke();
          }
          var px = cx + rx * Math.cos(a) * Math.cos(giro) - ry * Math.sin(a) * Math.sin(giro);
          var py = cy + rx * Math.cos(a) * Math.sin(giro) + ry * Math.sin(a) * Math.cos(giro);
          x.globalAlpha = abre; x.shadowColor = col; x.shadowBlur = 16; x.fillStyle = '#fff';
          x.beginPath(); x.arc(px, py, 3.2, 0, 6.29); x.fill(); x.shadowBlur = 0; x.globalAlpha = 1;
        }
        destello(W * .14, H * .9, 9 + Math.sin(t * 1.2) * 2, .9 * abre);
        ondas.forEach(function (o) {
          var e = t - o[2]; if (e > 1.4) return;
          x.globalAlpha = (1 - e / 1.4) * .5; x.strokeStyle = '#A5B4FC'; x.lineWidth = 1.2;
          x.beginPath(); x.ellipse(o[0], o[1], 10 + e * 90, (10 + e * 90) * .42, -.42, 0, 6.29); x.stroke(); x.globalAlpha = 1;
        });
      }
    };
  }

  /* el diagrama de flujo de los servicios pasa a ser una línea de pasos a todo el ancho */
  var flujo = document.querySelector('.lp .vis.flujo'), pasos = flujo ? flujo.querySelectorAll('.pasos li') : [];
  /* solo si la hoja de estilos nueva ha llegado: con una antigua en cache se deja el diagrama */
  if (pasos.length && getComputedStyle(document.documentElement).getPropertyValue('--pasos')) {
    var linea = document.createElement('ol'), seccion = flujo.closest('.lp-in');
    linea.className = 'pasos-linea';
    [].forEach.call(pasos, function (li) {
      var n = li.cloneNode(true), b = n.querySelector('b'), nuevo = document.createElement('li');
      if (b) { var t = document.createElement('strong'); t.textContent = b.textContent.replace(/:\s*$/, ''); nuevo.appendChild(t); b.remove(); }
      var d = document.createElement('span'), txt = n.textContent.trim(); d.textContent = txt.charAt(0).toUpperCase() + txt.slice(1); nuevo.appendChild(d);
      linea.appendChild(nuevo);
    });
    seccion.appendChild(linea); seccion.classList.add('con-pasos'); flujo.remove();
  }

  /* las fotos del equipo recuperan su tarjeta animada; la foto no se modifica */
  if (getComputedStyle(document.documentElement).getPropertyValue('--foto')) [].forEach.call(document.querySelectorAll('.quien-fila > img'), function (img) {
    var caja = document.createElement('div'), marco = document.createElement('figure'), f = document.createElement('span');
    caja.className = 'foto'; f.className = 'f';
    img.parentNode.insertBefore(caja, img); caja.appendChild(marco); marco.appendChild(f); f.appendChild(img);
  });

  /* la frase de «Nosotros» va dentro de una órbita como la del logo, con su estrella dando vueltas */
  var lema = document.querySelector('.lema');
  if (lema && getComputedStyle(document.documentElement).getPropertyValue('--orbita')) {
    var sv = document.createElement('div'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, ancho = 0, alto = 0;
    sv.className = 'lema-orbita'; sv.setAttribute('aria-hidden', 'true'); lema.prepend(sv);
    var orbita = function () {
      var w = lema.clientWidth, h = lema.clientHeight;
      if (w === ancho && h === alto) return;
      ancho = w; alto = h;
      var rx = Math.round(w < 700 ? w * .62 : w * .46), ry = Math.round(h / 2 - 30), cx = w / 2, cy = h / 2;
      var d = 'M' + (cx - rx) + ',' + cy + 'a' + rx + ',' + ry + ' 0 1,0 ' + 2 * rx + ',0a' + rx + ',' + ry + ' 0 1,0 ' + -2 * rx + ',0';
      var estrella = '<path fill="#F97316" d="M0-17C2-6 6-2 17 0 6 2 2 6 0 17-2 6-6 2-17 0-6-2-2-6 0-17Z">' + (quieto ? '' : '<animateMotion dur="14s" repeatCount="indefinite" path="' + d + '"/>') + '</path>';
      sv.innerHTML = '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '"><defs><linearGradient id="lema-g" x1="0" x2="1"><stop stop-color="#3B82F6"/><stop offset=".55" stop-color="#8B5CF6"/><stop offset="1" stop-color="#F97316"/></linearGradient></defs><g transform="rotate(-4 ' + cx + ' ' + cy + ')"><path d="' + d + '" fill="none" stroke="url(#lema-g)" stroke-width="3" stroke-linecap="round"/>' + (quieto ? '<g transform="translate(' + (cx + rx * .7) + ' ' + (cy - ry * .72) + ')">' + estrella + '</g>' : estrella) + '</g></svg>';
    };
    orbita(); addEventListener('resize', orbita);
    if (document.fonts) document.fonts.ready.then(orbita);
  }

  /* la frase de «Nosotros» va saliendo palabra a palabra con el scroll, y vuelve atrás si subes */
  var frase = document.querySelector('.lema p');
  if (frase && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var palabras = [];
    var parte = function (nodo, destacada) {
      [].slice.call(nodo.childNodes).forEach(function (n) {
        if (n.nodeType === 1) return parte(n, true);
        if (n.nodeType !== 3) return;
        var trozo = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (t) {
          if (!t.trim()) return trozo.appendChild(document.createTextNode(t));
          var w = document.createElement('span'); w.className = 'pal' + (destacada ? ' dos' : ''); w.textContent = t; palabras.push(w); trozo.appendChild(w);
        });
        nodo.replaceChild(trozo, n);
      });
    };
    parte(frase, false);
    var dos = palabras.filter(function (w) { return w.classList.contains('dos'); }), tonos = [[37, 99, 235], [99, 68, 236], [147, 51, 234]];
    dos.forEach(function (w, i) {
      var x = dos.length > 1 ? i / (dos.length - 1) * 2 : 0, k = Math.min(1, Math.floor(x)), f = x - k;
      w.style.color = 'rgb(' + tonos[k].map(function (c, j) { return Math.round(c + (tonos[k + 1][j] - c) * f); }).join(',') + ')';
    });
    frase.classList.add('por-palabras');
    var pendiente = false;
    var sale = function () {
      pendiente = false;
      var r = frase.getBoundingClientRect(), h = innerHeight, ini = h * .9, fin = Math.max(h * .12, (h - r.height) / 2);
      var p = Math.max(0, Math.min(1, (ini - r.top) / (ini - fin))), n = palabras.length;
      palabras.forEach(function (w, i) {
        var v = Math.max(0, Math.min(1, (p * (n + 4) - i) / 4));
        w.style.opacity = .08 + .92 * v; w.style.transform = 'translateY(' + (1 - v) * 18 + 'px)';
      });
    };
    addEventListener('scroll', function () { if (!pendiente) { pendiente = true; requestAnimationFrame(sale); } }, { passive: true });
    addEventListener('resize', sale); sale();
  }

  /* maqueta animada junto al texto en las páginas de servicio */
  function maq(x) { return '<div class="maq" aria-hidden="true">' + x + '<small>Ejemplo ilustrativo</small></div>'; }
  var barra = '<div class="m-barra"><i></i><i></i><i></i></div>', MAQ = {
    web: maq(barra + '<div class="m-movil"><i class="g"></i><i style="--d:1"></i><i style="--d:2"></i><i class="d" style="--d:3"></i><i class="d" style="--d:4"></i><i class="b" style="--d:5"></i></div>'),
    seo: maq('<div class="m-busca"><b>quién hace esto en mi zona</b></div><div class="m-burbuja" style="--d:5">Te recomiendo <strong>tu empresa</strong>: está cerca y explica bien lo que hace.</div><div class="m-fila" style="--d:7">Google<em>✓</em></div><div class="m-fila" style="--d:8">Asistentes de IA<em>✓</em></div>'),
    auto: maq('<div class="m-nodo">Llega un mensaje</div><div class="m-nexo"></div><div class="m-nodo" style="--d:2">Se responde y se guardan los datos</div><div class="m-nexo"></div><div class="m-nodo" style="--d:4">Te llega el aviso</div>'),
    chat: maq('<div class="m-burbuja yo">¿Tenéis hueco el jueves?</div><div class="m-burbuja" style="--d:3">Sí. ¿Por la mañana o por la tarde?</div><div class="m-burbuja yo" style="--d:6">Por la tarde</div><div class="m-burbuja" style="--d:9">Apuntado. Te confirma una persona.</div>'),
    app: maq('<div class="m-movil"><i></i><i class="g" style="--d:1"></i><i style="--d:2"></i><i style="--d:3"></i><i style="--d:4"></i><i class="b" style="--d:5"></i></div>')
  };
  var ruta0 = location.pathname, cual = /posicionamiento/.test(ruta0) ? 'seo' : /chatbots/.test(ruta0) ? 'chat' : /apps-para/.test(ruta0) ? 'app' : /automatizacion-(con|ia)/.test(ruta0) ? 'auto' : /webs-para|diseno-web/.test(ruta0) ? 'web' : '';
  var hueco = cual && !pasos.length && /^\/servicios\//.test(ruta0) && document.querySelector('.lp-s .lp-h');
  if (hueco) hueco.insertAdjacentHTML('beforeend', MAQ[cual]);

  /* menú del blog: las mismas órbitas */
  var mm = document.querySelector('.mm');
  if (mm) {
    var panel = mm.querySelector('nav'), lz = document.createElement('canvas'), cm = null, rf = 0, ini = 0;
    lz.setAttribute('aria-hidden', 'true'); panel.prepend(lz);
    var antes = 0, gira = function (ms) { if (toca30(ms, antes) && mm.open) { rf = requestAnimationFrame(gira); return; } antes = ms; var t = ms / 1000; if (!ini) ini = t; var k = Math.min(1, (t - ini) / 1.4); cm.pinta(calma ? 4 : t, .2, calma ? 1 : 1 - Math.pow(1 - k, 3), null); rf = mm.open && !calma ? requestAnimationFrame(gira) : 0; };
    mm.addEventListener('toggle', function () { if (!mm.open) { ini = 0; return; } cm = cm || orbitas(lz); if (cm && !rf) rf = requestAnimationFrame(gira); });
    ['pointerdown', 'pointermove'].forEach(function (ev) { panel.addEventListener(ev, function (e) { if (cm) cm.toca(e.clientX, e.clientY); }, { passive: true }); });
  }

  /* viaje: la nave avanza con el scroll y cada planeta crece al llegar */
  var ruta = document.querySelector('.via-ruta'), paradas = [].slice.call(document.querySelectorAll('.parada')), pend = false;
  function mueve() {
    pend = false; if (!ruta) return;
    var alto = innerHeight, b = ruta.getBoundingClientRect();
    ruta.style.setProperty('--r', Math.max(0, Math.min(1, (alto * .55 - b.top) / b.height)));
    paradas.forEach(function (p) {
      var k = p.getBoundingClientRect(), v = Math.max(0, Math.min(1, (alto - k.top) / (alto + k.height)));
      p.style.setProperty('--p', calma ? .5 : v); p.style.setProperty('--c', calma ? .7 : Math.max(0, 1 - Math.abs(v - .5) * 2.4));
    });
  }
  addEventListener('scroll', function () { if (!pend) { pend = true; requestAnimationFrame(mueve); } }, { passive: true });
  addEventListener('resize', mueve); mueve();
  var bloques = document.querySelectorAll('.parada,.ofr-fila,.lp-s,main .pg,.quien-fila');
  if (!calma && 'IntersectionObserver' in window) {
    var ojo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('ve-no'); ojo.unobserve(e.target); } }); }, { threshold: .08 });
    bloques.forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight * .8) { el.classList.add('ve-no'); ojo.observe(el); } });
    document.documentElement.classList.add('js-via');
  }

  /* menú móvil: las órbitas se dibujan al abrir y el dedo deja un aro */
  var caja = document.querySelector('.mnav-bg'), menu = document.getElementById('mnav');
  if (caja && menu) {
    var lienzo = document.createElement('canvas'), cielo = null, raf = 0, desde = 0;
    caja.appendChild(lienzo);
    var antes = 0, anima = function (ms) {
      if (toca30(ms, antes) && menu.classList.contains('open')) { raf = requestAnimationFrame(anima); return; }
      antes = ms;
      var t = ms / 1000; if (!desde) desde = t;
      var k = Math.min(1, (t - desde) / 1.4); cielo.pinta(calma ? 4 : t, .2, calma ? 1 : 1 - Math.pow(1 - k, 3), null);
      raf = menu.classList.contains('open') && !calma ? requestAnimationFrame(anima) : 0;
    };
    new MutationObserver(function () {
      if (!menu.classList.contains('open')) { desde = 0; return; }
      cielo = cielo || orbitas(lienzo); if (cielo && !raf) raf = requestAnimationFrame(anima);
    }).observe(menu, { attributes: true, attributeFilter: ['class'] });
    ['pointerdown', 'pointermove'].forEach(function (ev) { menu.addEventListener(ev, function (e) { if (cielo) cielo.toca(e.clientX, e.clientY); }, { passive: true }); });
  }
})();
