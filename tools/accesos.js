/* animacion al pulsar un acceso del menu: una sola version, build.mjs la copia en todas las paginas de la agencia */
(function(){
var M={'web-posicionamiento':'web',servicios:'auto',resultados:'resultados',proceso:'proceso',nosotros:'nosotros',faq:'faq',casos:'casos',contacto:'contacto'};
var cache={};
if(matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator.connection&&navigator.connection.saveData))return;
function get(n){if(cache[n])return cache[n];var v=document.createElement('video');v.className='nt-v';v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';var f='/media/nav/'+n+(matchMedia('(max-width:900px)').matches?'-m':'');v.poster=f+'.webp?v=2';v.src=f+'.mp4?v=2';return cache[n]=v;}
window.__ntVideo=function(id){var n=M[id];if(!n)return null;var v=get(n);try{v.currentTime=0;}catch(e){}var p=v.play();if(p&&p.catch)p.catch(function(){});return v;};
var P={"/servicios/":"servicios","/servicios/webs-para-empresas/":"web","/servicios/posicionamiento-web/":"resultados","/automatizacion/":"auto","/casos/":"casos","/como-trabajamos/":"proceso","/sobre-nosotros/":"nosotros","/preguntas-frecuentes/":"faq","/contacto/":"contacto"};
function dest(e){var a=e.target.closest&&e.target.closest('#nav-links a[href],.mnav-links a[href],.hd .nav a[href],.mm nav a[href]');return a&&P[a.getAttribute('href')]?a:null;}
function alMenu(e){var a=dest(e);if(a)get(P[a.getAttribute('href')]);}
document.addEventListener('pointerover',alMenu,{passive:true});document.addEventListener('touchstart',alMenu,{passive:true});
/* guarda el fotograma en el que se queda el video: la pagina nueva empieza por el (tools/entrada.js) */
function ir(u,v,n){try{v.pause();var f=v.poster;if(v.readyState>1){var k=document.createElement('canvas'),w=Math.min(v.videoWidth,1280);k.width=w;k.height=Math.round(w*v.videoHeight/v.videoWidth);k.getContext('2d').drawImage(v,0,0,k.width,k.height);f=k.toDataURL('image/jpeg',.86)}sessionStorage.setItem('acceso',JSON.stringify({u:u,n:n,f:f,t:Date.now()}))}catch(e){}location.href=u}
/* cada acceso del menu es otra pagina: se ensena su animacion y despues se abre */
document.addEventListener('click',function(e){var a=dest(e);if(!a||e.button||e.ctrlKey||e.metaKey||e.shiftKey||a.getAttribute('href')===location.pathname||document.getElementById('nt'))return;e.preventDefault();var u=a.getAttribute('href'),v=get(P[u]),o=document.createElement('div');try{v.currentTime=0;}catch(x){}var p=v.play();if(p&&p.catch)p.catch(function(){});o.id='nt';o.appendChild(v);var c=document.createElement('div');c.className='nt-card';var t=document.createElement('div');t.className='nt-t';t.textContent=a.textContent.trim();c.appendChild(t);o.appendChild(c);var s=document.createElement('small');s.className='nt-ia';s.textContent='V\u00EDdeo generado con IA';o.appendChild(s);document.body.appendChild(o);void o.offsetWidth;o.classList.add('in','show','solo');var pre=document.createElement('link');pre.rel='prefetch';pre.href=u;document.head.appendChild(pre);setTimeout(function(){ir(u,v,t.textContent)},1000);},true);
addEventListener('pageshow',function(e){if(e.persisted){var o=document.getElementById('nt');if(o)o.remove();}});
})();
