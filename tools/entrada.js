/* al llegar desde un acceso del menu: la pagina empieza con el ultimo fotograma de la animacion y se funde con el contenido, sin corte */
(function(){try{
var d=JSON.parse(sessionStorage.getItem('acceso')||'null');if(!d)return;sessionStorage.removeItem('acceso');var pts=sessionStorage.getItem('acceso2');sessionStorage.removeItem('acceso2');
if(Date.now()-d.t>8000||d.u!==location.pathname)return;
var o=document.createElement('div');o.id='nt';o.className='llega';o.setAttribute('aria-hidden','true');
/* primero punto a punto, que se ve ya en el primer pintado; encima, el jpg nitido en cuanto se abre */
try{if(pts){var h=pts.slice(0,20).split('|')[0],wh=h.split('x'),k=document.createElement('canvas');k.width=+wh[0];k.height=+wh[1];k.className='nt-v';var x=k.getContext('2d'),m=x.createImageData(k.width,k.height),q=m.data,j=h.length+1;for(var y=0;y<q.length;y+=4){var a=pts.charCodeAt(j++)-256,b=pts.charCodeAt(j++)-256;q[y]=a>>4;q[y+1]=(a&15)<<4|b>>8;q[y+2]=b&255;q[y+3]=255}x.putImageData(m,0,0);o.appendChild(k)}}catch(e){}
var i=new Image();i.className='nt-v';i.alt='';i.decoding='sync';i.src=d.f;o.appendChild(i);
var c=document.createElement('div');c.className='nt-card';var t=document.createElement('div');t.className='nt-t';t.textContent=d.n;c.appendChild(t);o.appendChild(c);
var s=document.createElement('small');s.className='nt-ia';s.textContent='V\u00EDdeo generado con IA';o.appendChild(s);
document.body.appendChild(o);
/* el fundido empieza cuando la pagina ya esta pintada: seis fotogramas seguidos sin tirones (o 0,8 s como mucho) */
var ya=0;function va(){o.classList.add('fuera');setTimeout(function(){o.remove()},800)}
function sal(){if(ya)return;ya=1;var t0=performance.now(),a=t0,n=0;requestAnimationFrame(function f(){var b=performance.now();n=b-a<34?n+1:0;a=b;(n>5&&b-t0>90)||b-t0>800?va():requestAnimationFrame(f)})}
addEventListener('load',sal);document.addEventListener('DOMContentLoaded',function(){setTimeout(sal,350)});setTimeout(sal,2200);
}catch(e){}})();
