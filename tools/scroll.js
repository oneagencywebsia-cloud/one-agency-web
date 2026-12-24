/* Efectos de scroll: solo transform, opacity y clip-path. Sin librerías. */
(function () {
  function iniciar() {
    // el blog es para leer: sin efectos que escondan texto, tablas o botones
    if (/^\/blog\//.test(location.pathname)) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    var alto = innerHeight, quita = ['sx-wait', 'sx-go'];

    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var el = e.target;
        if (!e.isIntersecting || !el.classList.contains('sx-wait')) return;
        el.classList.add('sx-go');
        el.classList.remove('sx-wait');
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    // al salir del todo de la pantalla (por arriba o por abajo) se rearma, para repetirse la próxima vez
    var rearme = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) return;
        e.target.classList.remove('sx-go');
        e.target.classList.add('sx-wait');
      });
    }, { rootMargin: '40px 0px' });

    function preparar(sel, efecto, escalonado) {
      var n = 0;
      document.querySelectorAll(sel).forEach(function (el) {
        // nunca lo que ya se ve al cargar, ni el formulario, ni la historia con scroll
        if (el.closest('.viaje,.contact-form,.sticky,.cta,.sc,nav,header,[hidden]') || el.dataset.sx || el.getBoundingClientRect().top < alto) return;
        el.dataset.sx = 1;
        el.style.setProperty('--sx', efecto || (n % 2 ? 'sx-der' : 'sx-izq'));
        if (escalonado) el.style.setProperty('--sxd', (n % 4) * 0.09 + 's');
        el.classList.add('sx-wait');
        el.addEventListener('animationend', function fin(ev) {
          if (ev.target !== el) return;
          el.classList.remove(quita[0], quita[1]);
          el.removeEventListener('animationend', fin);
        });
        n++;
        obs.observe(el);
        rearme.observe(el);
      });
    }
    preparar('main h2, section h2, article h2', 'sx-titulo');
    preparar('.result-card, .ia-card, .founder-value, .founder-avatar-wrap, .tools-panel, .tools-wall, .ia-bottom-banner, .proof-bottom, .cta-content, .cierre svg', 'sx-pop', true);
    preparar('.tech-item, .comparison-item, .badge, .guias-all', 'sx-fila', true);
    preparar('.prod-card, .otro-card, .guia-card, .service-card-flip, .case-wrapper, .comparison-col, .card, main .glass-card', '', true);
    preparar('.split-media, article figure, main figure', 'sx-foto');
    preparar('.faq-item, .prod-card li, .comparison-col li, .case-feature', 'sx-fila', true);
    preparar('.btn-primary, .btn-outline, .btn, .feature-tag, .badge', 'sx-pop', true);


    // cintas de texto que se mueven con el scroll (solo portada)
    var cintas = [];
    ['web-posicionamiento', 'contacto'].forEach(function (id, i) {
      var antes = document.getElementById(id);
      if (!antes || !document.getElementById('recorrido')) return;
      var c = document.createElement('div');
      c.className = 'sx-cinta';
      c.setAttribute('aria-hidden', 'true');
      var t = '<span>Diseño web</span><span>Posicionamiento</span><span>Chatbots</span><span>Automatización</span><span>Apps</span><span>O.N.E Agency</span>';
      c.innerHTML = '<div>' + t + t + '</div>';
      antes.parentNode.insertBefore(c, antes);
      cintas.push({ caja: c, tira: c.firstChild, dir: i % 2 ? 1 : -1 });
    });

    // el vídeo se agranda para moverse al deslizar: va dentro de un marco que lo recorta, o taparía su propio pie
    var fotos = [].slice.call(document.querySelectorAll('.split-media video'));
    fotos.forEach(function (v) {
      var m = document.createElement('span'), s = getComputedStyle(v);
      m.style.cssText = 'display:block;overflow:hidden;isolation:isolate;transform:translateZ(0);border-radius:' + s.borderRadius + ';box-shadow:' + s.boxShadow;
      v.parentNode.insertBefore(m, v);
      m.appendChild(v);
      v.style.borderRadius = '0';
      v.style.boxShadow = 'none';
    });
    var mf = document.getElementById('manifiesto'), palabras = [], encendidas = -1;
    if (mf && innerHeight >= 500) {
      mf.classList.add('on');
      palabras = mf.querySelectorAll('span');
    }
    var pendiente = false;
    function pintar() {
      pendiente = false;
      var h = innerHeight;
      // primero se mide todo y luego se escribe, para no forzar recálculos
      var mc = cintas.map(function (c) { return c.caja.getBoundingClientRect(); });
      var mm = palabras.length ? mf.getBoundingClientRect() : null;
      var mfo = fotos.map(function (f) { return f.parentNode.getBoundingClientRect(); });
      cintas.forEach(function (c, i) {
        var r = mc[i];
        if (r.bottom < 0 || r.top > h) return;
        var p = (h - r.top) / (h + r.height);
        c.tira.style.transform = 'translate3d(' + (c.dir < 0 ? -p * 45 : p * 45 - 45) + '%,0,0)';
      });
      fotos.forEach(function (f, i) {
        var r = mfo[i];
        if (r.bottom < 0 || r.top > h) return;
        var p = (r.top + r.height / 2 - h / 2) / h;
        f.style.translate = '0 ' + (p * -28).toFixed(1) + 'px';
        f.style.scale = '1.12';
      });
      if (mm) {
        var avance = Math.min(1, Math.max(0, (h * 0.35 - mm.top) / (mm.height - h * 0.85)));
        var n = Math.round(avance * palabras.length);
        if (n !== encendidas) {
          encendidas = n;
          for (var k = 0; k < palabras.length; k++) palabras[k].classList.toggle('a', k < n);
        }
      }
    }
    addEventListener('scroll', function () {
      if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); }
    }, { passive: true });
    addEventListener('resize', pintar);
    pintar();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
