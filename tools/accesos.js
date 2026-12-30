/* animacion al pulsar un acceso: una sola version, build.mjs la pone al principio del body de todas las paginas de la agencia
   (al principio para que ya funcione aunque la pagina no haya terminado de cargar) */
(function(){
/* secciones de la misma pagina */
var M={hero:'servicios','web-posicionamiento':'web',servicios:'servicios',resultados:'resultados',proceso:'proceso',nosotros:'nosotros',faq:'faq',casos:'casos',contacto:'contacto'};
/* paginas: [video, titulo] */
var P={'/':['servicios','Inicio'],'/servicios/':['servicios','Servicios'],'/servicios/webs-para-empresas/':['web','Dise\u00F1o web'],'/servicios/posicionamiento-web/':['resultados','Posicionamiento'],'/automatizacion/':['auto','Automatizaci\u00F3n'],'/casos/':['casos','Casos de \u00E9xito'],'/blog/':['blog','Blog'],'/como-trabajamos/':['proceso','C\u00F3mo trabajamos'],'/sobre-nosotros/':['nosotros','Nosotros'],'/preguntas-frecuentes/':['faq','Preguntas'],'/contacto/':['contacto','Contacto'],
'/servicios/automatizacion-con-ia/':['auto','Automatizaci\u00F3n con IA'],'/servicios/automatizacion-ia-cordoba/':['auto','Automatizaci\u00F3n en C\u00F3rdoba'],'/servicios/chatbots-whatsapp/':['contacto','Chatbots y WhatsApp'],'/servicios/chatbots-whatsapp-cordoba/':['contacto','Chatbots en C\u00F3rdoba'],'/servicios/apps-para-empresas/':['servicios','Apps para empresas'],'/servicios/diseno-web-cordoba/':['web','Dise\u00F1o web en C\u00F3rdoba'],'/soluciones-para-instaladores/':['servicios','Para instaladores']};
function pagina(r){return P[r]||(/^\/servicios\/./.test(r)?P['/servicios/']:/^\/casos\/./.test(r)?['casos','Caso de \u00E9xito']:/^\/blog\/./.test(r)?['blog','Blog']:/^\/recursos\/./.test(r)?['resultados','Calculadora']:null)}
/* accesos a una parte de la portada desde otra pagina: se nombra la parte, no «Inicio» */
var H={servicios:['servicios','Servicios'],'web-posicionamiento':['web','Dise\u00F1o web'],resultados:['resultados','Resultados'],proceso:['proceso','C\u00F3mo trabajamos'],nosotros:['nosotros','Nosotros'],faq:['faq','Preguntas'],casos:['casos','Casos de \u00E9xito'],contacto:['contacto','Contacto']};
var cache={},fotos={},quieto=!!(navigator.connection&&navigator.connection.saveData);
function ruta(n){return '/media/nav/'+n+(matchMedia('(max-width:900px)').matches?'-m':'')}
function foto(n){if(!fotos[n]){fotos[n]=new Image();fotos[n].alt='';fotos[n].className='nt-v';fotos[n].src=ruta(n)+(quieto?'-f':'')+'.webp?v=6'}return fotos[n]}
function get(n){if(cache[n])return cache[n];foto(n);var v=document.createElement('video');v.className='nt-v';v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('muted','');v.preload='auto';v.src=ruta(n)+'.mp4?v=6';return cache[n]=v}
/* portada debajo y video encima: mientras el video arranca (o si el movil no lo deja arrancar) se ve la portada, nunca un hueco.
   si la portada aun no ha llegado, entra fundiendose en vez de aparecer de golpe.
   sin video (ahorro de datos o de bateria) la portada se mueve sola: clase quieto */
function capas(n,o){var im=foto(n),v=quieto?null:get(n),d=v?[im,v]:[im],lista=im.complete&&im.naturalWidth;d.forEach(function(x){x.classList.remove('espera','ya');if(!lista)x.classList.add('espera');o.appendChild(x)});
if(!lista){var ver=function(){d.forEach(function(x){x.classList.add('ya')})};im.addEventListener('load',ver,{once:true});if(v)v.addEventListener('loadeddata',ver,{once:true})}
function sin(){if(im.src.indexOf('-f.webp')<0)im.src=ruta(n)+'-f.webp?v=6';im.classList.add('quieto');if(v)v.sinVideo=1}
im.classList.remove('quieto');if(!v){sin();return null}
v.sinVideo=0;v.addEventListener('error',sin,{once:true});
/* conexion lenta: si el video no ha arrancado, se ensena la figura ya formada, nunca solo el fondo */
setTimeout(function(){if(v.currentTime<.05&&o.isConnected!==false)im.src=ruta(n)+'-f.webp?v=6'},500);if(v.error)sin();try{v.currentTime=0}catch(e){}var p=v.play();if(p&&p.catch)p.catch(sin);return v}
window.__ntVideo=function(id){var n=M[id];if(!n)return null;var f=document.createDocumentFragment();capas(n,f);return f};
/* que enlace se ha pulsado: cualquiera que lleve a otra pagina de la agencia (menu, botones, tarjetas y pie) */
function dest(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank'||a.hasAttribute('download')||a.origin!==location.origin)return null;
/* si solo cambia lo de despues de "#" (tambien un "#" suelto, como el logo de la portada) no se abre otra pagina: la capa de cambio de pagina se quedaria puesta */
if(a.pathname===location.pathname&&a.search===location.search&&a.href.indexOf('#')>-1)return null;var p=pagina(a.pathname),h=a.pathname==='/'&&H[a.hash.slice(1)];if(h)p=h;return p?{a:a,v:p[0],t:p[1]}:null}
function enMenu(e){return e.target.closest&&e.target.closest('#menu-toggle,#nav-links,.navbar,.hd,.mnav')}
/* al abrir el menu o acercarse a el se piden ya las portadas (unos 20 KB cada una): al pulsar no aparece nada de golpe.
   el video se pide al pasar el raton o al tocar un acceso del menu; en las tarjetas, con el dedo, solo la portada (puede estar bajando la pagina) */
var espera;function pide(n,e){if(e.type==='pointerover'&&e.pointerType==='mouse'){espera=setTimeout(function(){get(n)},90)}else get(n)}
function antes(e){clearTimeout(espera);var m=enMenu(e),d=dest(e),a;if(m&&!antes.ya){antes.ya=1;for(var k in P)foto(P[k][0])}
if(d){if(quieto||(!m&&(e.type==='touchstart'||e.pointerType==='touch')))foto(d.v);else pide(d.v,e)}
else if(!quieto&&window.__closeMenu&&(a=e.target.closest&&e.target.closest('a[href^="#"]'))&&M[a.getAttribute('href').slice(1)])pide(M[a.getAttribute('href').slice(1)],e)}
document.addEventListener('pointerover',antes,{passive:true});document.addEventListener('touchstart',antes,{passive:true});
/* guarda el fotograma en el que se queda el video: la pagina nueva empieza por el (tools/entrada.js).
   va dos veces: en jpg (nitido) y punto a punto, que se pinta al instante; safari tarda unos fotogramas en abrir el jpg y el dibujo pestaneaba */
function lienzo(q,w){var k=document.createElement('canvas'),a=q.videoWidth||q.naturalWidth||q.width,b=q.videoHeight||q.naturalHeight||q.height;k.width=Math.min(a,w);k.height=Math.round(k.width*b/a);k.getContext('2d').drawImage(q,0,0,k.width,k.height);return k}
function ir(a,n,v,t,mio){try{if(v)v.pause();var q=v&&v.readyState>1&&!v.sinVideo?v:foto(n),k=lienzo(q,1920);
try{var p=lienzo(k,600),d=p.getContext('2d').getImageData(0,0,p.width,p.height).data,c=new Uint16Array(d.length/2),z=0,s='';for(var i=0;i<d.length;i+=4){c[z++]=256+(d[i]<<4|d[i+1]>>4);c[z++]=256+((d[i+1]&15)<<8|d[i+2])}for(i=0;i<c.length;i+=8192)s+=String.fromCharCode.apply(null,c.subarray(i,i+8192));sessionStorage.setItem('acceso2',p.width+'x'+p.height+'|'+s)}catch(e){}
sessionStorage.setItem('acceso',JSON.stringify({u:a.pathname,n:t,f:k.toDataURL('image/jpeg',.86),t:Date.now()}))}catch(e){}location.href=a.href;setTimeout(function(){if(mio===turno)suelta()},9000)}
function suelta(){enMarcha=0;turno++;var o=document.getElementById('nt');if(o)o.remove();if(window.__closeMenu)window.__closeMenu(true)}
var enMarcha=0,turno=0;
document.addEventListener('click',function(e){var d=dest(e);if(!d||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
/* solo preventDefault: el menu del movil lo mira y se queda abierto debajo (si se cierra, asoma la pagina blanca), y la medicion de clics sigue funcionando */
e.preventDefault();if(enMarcha)return;enMarcha=1;var mio=++turno;/* doble clic: el segundo no corta la animacion */
/* si queda la capa de haber llegado hace un momento, se quita y empieza la nueva */
var vieja=document.getElementById('nt');if(vieja)vieja.remove();
var o=document.createElement('div');o.id='nt';var v=capas(d.v,o),c=document.createElement('div'),t=document.createElement('div'),pre=document.createElement('link');
c.className='nt-card';t.className='nt-t';t.textContent=d.t;t.style.setProperty('--n',Math.max.apply(0,d.t.split(' ').map(function(w){return w.length})));c.appendChild(t);o.appendChild(c);
document.body.appendChild(o);void o.offsetWidth;o.classList.add('in','show','solo');pre.rel='prefetch';pre.href=d.a.href;document.head.appendChild(pre);
/* se cambia de pagina cuando el video ya se ha visto moverse; con conexion lenta se le espera un poco mas */
var t0=performance.now();(function mira(){if(mio!==turno)return;var y=performance.now()-t0;if(y>=1250&&(!v||v.sinVideo||v.currentTime>1.25||y>2300))ir(d.a,d.v,v,d.t,mio);else setTimeout(mira,y<1250?1250-y:50)})();
},true);
addEventListener('pageshow',function(e){if(e.persisted)suelta()});
/* red de seguridad: si la direccion solo cambia dentro de la misma pagina, fuera capa */
addEventListener('hashchange',suelta);
})();
