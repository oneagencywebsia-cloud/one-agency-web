/* fluidez: lo que no se ve no gasta. No quita nada: solo cambia cuándo se hace el trabajo. */
(function () {
  if (!window.IntersectionObserver || !document.getAnimations) return;
  // 1) las animaciones que no paran se detienen fuera de pantalla y siguen donde iban al volver
  var hijos = new Map(), vistos = new WeakSet(), reloj;
  var ojo = new IntersectionObserver(function (l) {
    l.forEach(function (e) { (hijos.get(e.target) || []).forEach(function (t) { t.classList.toggle('en-pausa', !e.isIntersecting); }); });
  }, { rootMargin: '120px' });
  function mira() {
    document.getAnimations().forEach(function (a) {
      var f = a.effect, t = f && f.target;
      if (!t || !t.classList || vistos.has(t) || f.getTiming().iterations !== Infinity || t.closest('#nt')) return;
      // se vigila el hueco donde está, no la pieza: algo que entra desde fuera no se queda parado para siempre
      var m = f.pseudoElement ? t : (t.parentElement || t);
      if (!m.offsetWidth || !m.offsetHeight) return;
      vistos.add(t);
      if (hijos.has(m)) { hijos.get(m).push(t); ojo.unobserve(m); } else hijos.set(m, [t]);
      ojo.observe(m);
    });
  }
  // 2) las secciones de más abajo se dibujan en los ratos libres: al deslizar deprisa ya están hechas
  function prepara() {
    var l = [].slice.call(document.querySelectorAll('main>section,.footer')), i = 0;
    var libre = window.requestIdleCallback || function (f) { setTimeout(f, 200); };
    (function sigue() {
      var s = l[i++];
      if (!s) { mira(); return; }
      libre(function () {
        // solo las que quedan por debajo: tocar las de arriba movería la página
        if (s.getBoundingClientRect().top > innerHeight) s.style.contentVisibility = 'visible';
        setTimeout(sigue, 90);
      }, { timeout: 900 });
    })();
  }
  addEventListener('load', function () { setTimeout(mira, 400); setTimeout(prepara, 1000); });
  addEventListener('scroll', function () { clearTimeout(reloj); reloj = setTimeout(mira, 350); }, { passive: true });
})();
