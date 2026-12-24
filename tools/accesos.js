/* animacion al pulsar un acceso del menu: una sola version, build.mjs la copia en todas las paginas de la agencia */
(function(){
var M={'web-posicionamiento':'web',servicios:'auto',resultados:'resultados',proceso:'proceso',nosotros:'nosotros',faq:'faq',casos:'casos',contacto:'contacto'};
var cache={};
if(matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator.connection&&navigator.connection.saveData))return;
function ruta(n){return '/media/nav/'+n+(matchMedia('(max-width:900px)').matches?'-m':'')}
var fotos={};function foto(n){if(!fotos[n]){fotos[n]=new Image();fotos[n].alt='';fotos[n].className='nt-v';fotos[n].src=ruta(n)+'.webp?v=2'}return fotos[n]}
function get(n){if(cache[n])return cache[n];foto(n);var v=document.createElement('video');v.className='nt-v';v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.src=ruta(n)+'.mp4?v=2';return cache[n]=v;}
/* portada debajo y video encima: mientras el video arranca (o si el movil no lo deja arrancar) se ve la portada, nunca un hueco.
   si la portada aun no ha llegado, entra fundiendose en vez de aparecer de golpe */
function capas(n,o){var im=foto(n),v=get(n),d=[im,v],lista=im.complete&&im.naturalWidth;d.forEach(function(x){x.classList.remove('espera','ya');if(!lista)x.classList.add('espera');o.appendChild(x)});
if(!lista){var ver=function(){d.forEach(function(x){x.classList.add('ya')})};im.addEventListener('load',ver,{once:true});v.addEventListener('loadeddata',ver,{once:true})}
try{v.currentTime=0}catch(e){}var p=v.play();if(p&&p.catch)p.catch(function(){});return v}
window.__ntVideo=function(id){var n=M[id];if(!n)return null;var f=document.createDocumentFragment();capas(n,f);return f;};
var P={"/servicios/":"servicios","/servicios/webs-para-empresas/":"web","/servicios/posicionamiento-web/":"resultados","/automatizacion/":"auto","/casos/":"casos","/como-trabajamos/":"proceso","/sobre-nosotros/":"nosotros","/preguntas-frecuentes/":"faq"};
function dest(e){var a=e.target.closest&&e.target.closest('#nav-links a[href],.mnav-links a[href],.hd .nav a[href],.mm nav a[href]');return a&&P[a.getAttribute('href')]?a:null;}
/* al abrir el menu o acercarse a el se piden ya las portadas (unos 20 KB cada una): al pulsar no aparece nada de golpe */
function portadas(e){if(!portadas.ya&&e.target.closest&&e.target.closest('#menu-toggle,.mm summary,#nav-links,.hd .nav')){portadas.ya=1;for(var k in P)foto(P[k])}}
function alMenu(e){portadas(e);var a=dest(e);if(a)get(P[a.getAttribute('href')]);else if(window.__closeMenu&&(a=e.target.closest&&e.target.closest('a[href^="#"]'))&&M[a.getAttribute('href').slice(1)])get(M[a.getAttribute('href').slice(1)]);}
document.addEventListener('pointerover',alMenu,{passive:true});document.addEventListener('touchstart',alMenu,{passive:true});
/* guarda el fotograma en el que se queda el video: la pagina nueva empieza por el (tools/entrada.js).
   va dos veces: en jpg (nitido) y punto a punto, que se pinta al instante; safari tarda unos fotogramas en abrir el jpg y el dibujo pestaneaba */
function lienzo(q,w){var k=document.createElement('canvas'),a=q.videoWidth||q.naturalWidth||q.width,b=q.videoHeight||q.naturalHeight||q.height;k.width=Math.min(a,w);k.height=Math.round(k.width*b/a);k.getContext('2d').drawImage(q,0,0,k.width,k.height);return k}
function ir(u,n,v,t){try{v.pause();var q=v.readyState>1?v:foto(n),k=lienzo(q,1280);
try{var p=lienzo(k,600),d=p.getContext('2d').getImageData(0,0,p.width,p.height).data,c=new Uint16Array(d.length/2),z=0,s='';for(var i=0;i<d.length;i+=4){c[z++]=256+(d[i]<<4|d[i+1]>>4);c[z++]=256+((d[i+1]&15)<<8|d[i+2])}for(i=0;i<c.length;i+=8192)s+=String.fromCharCode.apply(null,c.subarray(i,i+8192));sessionStorage.setItem('acceso2',p.width+'x'+p.height+'|'+s)}catch(e){}
sessionStorage.setItem('acceso',JSON.stringify({u:u,n:t,f:k.toDataURL('image/jpeg',.86),t:Date.now()}))}catch(e){}location.href=u}
/* cada acceso del menu es otra pagina: se ensena su animacion y despues se abre */
document.addEventListener('click',function(e){var a=dest(e);if(!a||e.button||e.ctrlKey||e.metaKey||e.shiftKey||a.getAttribute('href')===location.pathname||document.getElementById('nt'))return;e.preventDefault();/* el menu del movil se queda abierto debajo: si se cierra, asoma la pagina blanca */e.stopPropagation();var u=a.getAttribute('href'),n=P[u],o=document.createElement('div');o.id='nt';var v=capas(n,o);var c=document.createElement('div');c.className='nt-card';var t=document.createElement('div');t.className='nt-t';t.textContent=a.textContent.trim();c.appendChild(t);o.appendChild(c);var s=document.createElement('small');s.className='nt-ia';s.textContent='V\u00EDdeo generado con IA';o.appendChild(s);document.body.appendChild(o);void o.offsetWidth;o.classList.add('in','show','solo');var pre=document.createElement('link');pre.rel='prefetch';pre.href=u;document.head.appendChild(pre);setTimeout(function(){ir(u,n,v,t.textContent)},1000);},true);
addEventListener('pageshow',function(e){if(e.persisted){var o=document.getElementById('nt');if(o)o.remove();if(window.__closeMenu)window.__closeMenu(true);var m=document.querySelector('.mm[open]');if(m)m.open=false;}});
})();
