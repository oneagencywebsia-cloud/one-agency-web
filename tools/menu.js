/* menu del movil en las paginas claras de la agencia: es el mismo de la landing (el HTML y los estilos salen de index.html) */
(function(){
var b=document.getElementById('menu-toggle'),m=document.getElementById('mnav'),x=document.getElementById('mnav-close'),h=document.querySelector('.hd-ag'),l,i,arriba;
if(h){var ver=function(){var s=scrollY>40;if(s!==arriba){arriba=s;h.classList.toggle('scrolled',s)}};addEventListener('scroll',ver,{passive:true});ver()}
if(!b||!m)return;
l=m.querySelectorAll('.mnav-links li,.mnav-cta,.mnav-foot');for(i=0;i<l.length;i++)l[i].style.setProperty('--n',i);
function abrir(si,ya){var antes=m.classList.contains('open');if(ya)m.classList.add('instant');m.classList.toggle('open',si);m.setAttribute('aria-hidden',si?'false':'true');b.setAttribute('aria-expanded',si?'true':'false');document.body.style.overflow=si?'hidden':'';
if(si&&!antes)setTimeout(function(){x.focus({preventScroll:true})},60);if(!si&&antes&&!ya)b.focus({preventScroll:true});if(ya)setTimeout(function(){m.classList.remove('instant')},80)}
window.__closeMenu=function(ya){abrir(false,ya)};
b.addEventListener('click',function(){abrir(true)});x.addEventListener('click',function(){abrir(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&m.classList.contains('open'))abrir(false)});
m.addEventListener('click',function(e){if(!e.defaultPrevented&&e.target.closest&&e.target.closest('a'))abrir(false,true)});
addEventListener('resize',function(){if(innerWidth>1180&&m.classList.contains('open'))abrir(false,true)});
})();
