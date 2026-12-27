/* Página modelo: cintas líquidas, viaje de planetas y cielo del menú */
(function () {
  var calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function visible(el, pinta) {
    var vivo = false, raf = 0;
    function paso(t) { pinta(t / 1000); raf = vivo && !calma ? requestAnimationFrame(paso) : 0; }
    new IntersectionObserver(function (e) { vivo = e[0].isIntersecting; if (vivo && !raf) raf = requestAnimationFrame(paso); }).observe(el);
  }
  /* toda la sección es líquida: cintas de seda y planeta deformados por el mismo campo, que sigue al ratón */
  var FS = 'precision highp float;varying vec2 v;uniform float t,h,asp,hp;uniform vec2 m;uniform vec4 pl;uniform sampler2D P;' +
    'float r(vec2 x){return fract(sin(dot(x,vec2(12.9898,78.233)))*43758.5453);}' +
    'float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}' +
    'void main(){vec2 a=vec2(asp,1.),u=v*a,q=m*a,d=u-q;float l=length(d),g=exp(-l*l*9.)*h;' +
    'u+=d/(l+.001)*sin(l*30.-t*5.)*.03*g;u+=(vec2(n(u*3.+t*.3),n(u*3.+7.-t*.25))-.5)*(.02+.09*g);' +
    'vec3 c=vec3(1.);float x=u.x/asp;' +
    'for(int i=0;i<6;i++){float k=float(i),y=.56+.2*sin(x*3.4+t*.32+k*.55)+.09*sin(x*7.-t*.45+k*1.3)+(k-2.5)*.055*(1.+.8*sin(x*4.+t*.2))-x*.12;' +
    'float w=.035+.05*(.5+.5*sin(x*5.+k*2.+t*.5)),s=(u.y-y)/w,b=smoothstep(1.,.75,abs(s));' +
    'vec3 col=mix(mix(vec3(.23,.51,.96),vec3(.55,.36,.96),smoothstep(.15,.6,x+k*.04)),vec3(.98,.45,.09),smoothstep(.65,1.05,x+k*.03));' +
    'float luz=pow(max(0.,1.-abs(s+.45)*1.3),2.);vec3 seda=mix(col,vec3(1.),.45+.5*luz-.25*max(0.,s));' +
    'c=mix(c,seda,b*(.18+.5*smoothstep(.12,.75,x)));}' +
    'if(hp>.5){vec2 p=(u-pl.xy*a)/vec2(pl.z*asp,pl.w)+.0;if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){vec4 s=texture2D(P,p);c=s.rgb+c*(1.-s.a);}}' +
    'gl_FragColor=vec4(c,1.);}';
  function liquido(sec, fig) {
    var c = document.createElement('canvas'), gl = c.getContext('webgl'); c.className = 'liq'; c.setAttribute('aria-hidden', 'true');
    if (!gl) return;
    function sh(tp, s) { var o = gl.createShader(tp); gl.shaderSource(o, s); gl.compileShader(o); return o; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['t', 'h', 'asp', 'm', 'pl', 'hp', 'P'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    sec.insertBefore(c, sec.firstChild);
    var img = fig && fig.querySelector('img'), lista = false;
    function carga() {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); lista = true; sec.classList.add('gl');
    }
    if (img) { if (img.complete && img.naturalWidth) carga(); else img.addEventListener('load', carga); }
    var h = 0, dentro = false, x = .7, y = .5, mx = .7, my = .5, antes = 0;
    sec.addEventListener('pointermove', function (e) { var b = sec.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width; my = (e.clientY - b.top) / b.height; dentro = true; });
    sec.addEventListener('pointerleave', function () { dentro = false; });
    visible(sec, function (t) {
      var dt = Math.min(.05, t - antes); antes = t;
      var d = Math.min(1.5, devicePixelRatio || 1), W = Math.round(sec.clientWidth * d), H = Math.round(sec.clientHeight * d);
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; gl.viewport(0, 0, W, H); }
      h += ((dentro ? 1 : 0) - h) * Math.min(1, dt * 3); x += (mx - x) * Math.min(1, dt * 6); y += (my - y) * Math.min(1, dt * 6);
      gl.uniform1f(U.t, calma ? 3 : t); gl.uniform1f(U.h, h); gl.uniform1f(U.asp, W / H); gl.uniform2f(U.m, x, y);
      gl.uniform1f(U.hp, lista ? 1 : 0);
      if (lista) gl.uniform4f(U.pl, fig.offsetLeft / sec.clientWidth, (fig.offsetTop + Math.sin(t * .7) * 8) / sec.clientHeight, fig.offsetWidth / sec.clientWidth, fig.offsetHeight / sec.clientHeight);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  }
  var cab = document.querySelector('.cab-liq'); if (cab) liquido(cab, cab.querySelector('.cab-pl-fijo'));
  var fin = document.querySelector('.fin'); if (fin) liquido(fin);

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
  var bloques = document.querySelectorAll('.parada,.ofr-fila');
  if (!calma && 'IntersectionObserver' in window) {
    var ojo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove('ve-no'); ojo.unobserve(e.target); } }); }, { threshold: .18 });
    bloques.forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight * .8) { el.classList.add('ve-no'); ojo.observe(el); } });
    document.documentElement.classList.add('js-via');
  }

  /* menú móvil: cielo estrellado y un planeta junto a cada apartado */
  var fondo = document.querySelector('.mnav-bg'), menu = document.getElementById('mnav');
  if (fondo && menu) {
    var nombres = ['gigante', 'oceano', 'azul', 'violeta', 'lava', 'anillos', 'luna', 'rojo'];
    [].forEach.call(menu.querySelectorAll('.mnav-links a'), function (a, i) { a.style.setProperty('--pl', 'url(/media/planetas/' + nombres[i % 8] + '.webp?v=1)'); });
    var c = document.createElement('canvas'), g = c.getContext('2d'), est = [], i; fondo.appendChild(c);
    for (i = 0; i < 220; i++) est.push([Math.random(), Math.random(), Math.pow(Math.random(), 3) * 1.8 + .4, Math.random() * 6.28, .4 + Math.random() * 2]);
    var raf = 0;
    function cielo(ms) {
      var t = ms / 1000, d = Math.min(2, devicePixelRatio || 1), W = c.clientWidth * d, H = c.clientHeight * d;
      if (c.width !== W) { c.width = W; c.height = H; }
      g.clearRect(0, 0, W, H);
      est.forEach(function (s) { g.globalAlpha = .35 + .65 * Math.abs(Math.sin(t * s[4] * .6 + s[3])); g.fillStyle = s[3] > 5.6 ? '#FDBA74' : '#E0E7FF'; g.beginPath(); g.arc(s[0] * W, (s[1] * H + t * s[2] * 3 * d) % H, s[2] * d * .8, 0, 6.3); g.fill(); });
      var q = (t % 6) / 1.1; if (q < 1) { var x = W * (.95 - q * .7), y = H * (.06 + q * .22), gr = g.createLinearGradient(x, y, x + 90 * d, y - 28 * d); gr.addColorStop(0, 'rgba(255,255,255,' + (1 - q) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = 1; g.strokeStyle = gr; g.lineWidth = 2 * d; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 90 * d, y - 28 * d); g.stroke(); }
      g.globalAlpha = 1; raf = menu.classList.contains('open') && !calma ? requestAnimationFrame(cielo) : 0;
    }
    new MutationObserver(function () { if (menu.classList.contains('open') && !raf) raf = requestAnimationFrame(cielo); }).observe(menu, { attributes: true, attributeFilter: ['class'] });
  }
})();
