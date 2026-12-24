/* al llegar desde un acceso del menu: la pagina empieza con el ultimo fotograma de la animacion y se funde con el contenido, sin corte */
(function(){try{
var d=JSON.parse(sessionStorage.getItem('acceso')||'null');if(!d)return;sessionStorage.removeItem('acceso');
if(Date.now()-d.t>8000||d.u!==location.pathname)return;
var o=document.createElement('div');o.id='nt';o.className='llega';o.setAttribute('aria-hidden','true');
var i=new Image();i.className='nt-v';i.alt='';i.decoding='sync';i.src=d.f;o.appendChild(i);
var c=document.createElement('div');c.className='nt-card';var t=document.createElement('div');t.className='nt-t';t.textContent=d.n;c.appendChild(t);o.appendChild(c);
var s=document.createElement('small');s.className='nt-ia';s.textContent='V\u00EDdeo generado con IA';o.appendChild(s);
document.body.appendChild(o);
/* el fundido empieza cuando la pagina ya esta pintada: seis fotogramas seguidos sin tirones (o 0,8 s como mucho) */
var ya=0;function va(){o.classList.add('fuera');setTimeout(function(){o.remove()},800)}
function sal(){if(ya)return;ya=1;var t0=performance.now(),a=t0,n=0;requestAnimationFrame(function f(){var b=performance.now();n=b-a<34?n+1:0;a=b;(n>5&&b-t0>90)||b-t0>800?va():requestAnimationFrame(f)})}
addEventListener('load',sal);document.addEventListener('DOMContentLoaded',function(){setTimeout(sal,350)});setTimeout(sal,2200);
}catch(e){}})();
