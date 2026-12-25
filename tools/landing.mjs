// Aspecto de landing para las páginas a las que llevan los accesos del menú (servicios, casos, nosotros...).
// El blog usa su propia plantilla de artículo: estas páginas no deben parecerse a ella.
const aspa = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23C2410C' stroke-width='3' stroke-linecap='round'%3E%3Cpath d='M6 6l12 12M18 6 6 18'/%3E%3C/svg%3E\")";
const check = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231D4ED8' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E\")";

export const LP_CSS = `
.lp{display:block}.lp-in{max-width:1220px;margin:0 auto;padding:0 24px}
.lp-hero{position:relative;padding:34px 0 76px;background:radial-gradient(52% 95% at 4% 0,rgba(96,165,250,.5),transparent 72%),radial-gradient(46% 88% at 100% 6%,rgba(251,146,60,.42),transparent 72%),radial-gradient(44% 70% at 56% 104%,rgba(196,181,253,.36),transparent 72%),#fff}
.lp-hero:after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:linear-gradient(90deg,transparent,var(--blue) 25%,var(--orange) 60%,#A78BFA 80%,transparent)}
.lp-hero>.lp-in{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,.92fr);gap:30px 60px;align-items:center}
.lp-hero .crumbs{grid-column:1/-1;max-width:none;margin:0;padding:0}
.lp-hero.solo>.lp-in{grid-template-columns:minmax(0,940px);justify-content:center;text-align:center}.lp-hero.solo .crumbs{text-align:center}.lp-hero.solo .lp-b{justify-content:center}
.lp h1{font-stretch:122%;font-weight:800;font-size:clamp(2rem,3.7vw,3.25rem);line-height:1.09;letter-spacing:-.026em;margin:0 0 18px}
.lp .gt{background:linear-gradient(100deg,#1D4ED8,#7A5BB5 55%,#C2410C);-webkit-background-clip:text;background-clip:text;color:transparent}
.lp .lead{font-size:clamp(1.06rem,1.5vw,1.22rem);line-height:1.6;max-width:640px;margin:0 0 28px;color:var(--ink2)}@media(min-width:901px){.lp-hero.solo .lead{margin-left:auto;margin-right:auto}}
.lp-b{display:flex;flex-wrap:wrap;gap:14px}.lp-b .btn{padding:16px 26px;font-size:1.02rem}.lp-b .btn+.btn{background:none!important;border:0!important;box-shadow:none!important;color:#1D4ED8!important;padding-inline:6px;text-decoration:underline;text-underline-offset:4px}.hd-ag .nav a.btn{background:transparent!important;color:#1D4ED8!important;border:1.5px solid rgba(37,99,235,.4);box-shadow:none!important}
.lp .vis{margin:0}.lp .vis img,.lp .vis video{display:block;width:100%;height:auto;border-radius:22px}.lp .vis figcaption{font-size:.8rem;color:var(--soft);margin-top:10px;text-align:center}
.lp-hero .vis img,.lp-hero .vis video{box-shadow:0 34px 70px -34px rgba(15,23,42,.55)}
.lp .vis.flujo{margin-top:30px}.lp .vis.flujo img{max-width:340px;margin:0;border-radius:0}.lp .vis.flujo figcaption{text-align:left}
.lp-s{padding:80px 0;background:#fff}.lp-s:nth-of-type(even){background:#F2F6FF}
.lp-s>.lp-in{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.5fr);gap:26px 68px;align-items:start}
.lp-h{position:sticky;top:100px}.lp-h:has(figure),.lp-h:has(.vis){position:static}
.lp h2{font-stretch:117%;font-weight:800;font-size:clamp(1.55rem,2.5vw,2.15rem);line-height:1.16;letter-spacing:-.02em;margin:0;padding:0;scroll-margin-top:100px}.lp h2:before{display:none}
.lp h3{font-size:1.24rem;line-height:1.3;margin:1.7em 0 .4em}.lp-c>h3:first-child{margin-top:0}.lp h3 a{color:inherit;text-decoration:none}.lp h3 a:hover{color:var(--blue-d)}
.lp-sub{margin:12px 0 0;color:var(--mut)}
.lp-c{font-size:1.06rem;line-height:1.7}.lp-c>*:last-child{margin-bottom:0}.lp-c>p{max-width:68ch}
.lp-c ul,.lp-c>ol{list-style:none;padding:0;margin:0 0 1.5em;display:grid;gap:12px}.lp-c li{margin:0}
.lp-c ul.checks>li{position:relative;padding:4px 0 4px 40px}.lp-c ul.checks>li:before{content:"";position:absolute;left:0;top:5px;width:26px;height:26px;border-radius:9px;background:#DBEAFE ${check} center/15px no-repeat}
.lp-c ul.checks.males>li:before{background:#FFEDD5 ${aspa} center/14px no-repeat}
.lp-c ul.fichas{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.lp-c ul.fichas>li{background:#fff;border:1px solid var(--line);border-radius:18px;padding:22px 24px;line-height:1.6;color:var(--mut);box-shadow:0 20px 40px -34px rgba(29,78,216,.7)}.lp-c ul.fichas>li>strong:first-child{color:var(--ink);font-size:1.1rem;line-height:1.35}
.lp-c ul.ligas{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.lp-c ul.ligas>li>a{display:block;height:100%;padding:17px 20px;border:1px solid var(--line);border-radius:16px;background:#fff;color:var(--mut);text-decoration:none;font-size:.97rem;line-height:1.5}.lp-c ul.ligas>li>a:hover{border-color:var(--blue)}.lp-c ul.ligas b,.lp-c ul.ligas>li>a:not(:has(b)){color:var(--ink);font-weight:700}.lp-c ul.ligas b{display:block;font-size:1.06rem}
.lp-c>ol{counter-reset:paso;gap:0}.lp-c>ol>li{counter-increment:paso;position:relative;padding:8px 0 28px 70px}.lp-c>ol>li:last-child{padding-bottom:0;min-height:46px}.lp-c>ol>li:before{content:counter(paso);position:absolute;left:0;top:0;width:46px;height:46px;border-radius:15px;display:grid;place-items:center;background:linear-gradient(135deg,var(--blue-d),var(--blue));color:#fff;font-weight:800;font-size:1.15rem}.lp-c>ol>li:not(:last-child):after{content:"";position:absolute;left:22px;top:54px;bottom:8px;width:2px;background:linear-gradient(var(--blue),var(--orange));opacity:.45}
.lp-c .tw{margin:0 0 1.5em}
.lp-faq>.lp-in{display:block;max-width:880px}.lp-faq .lp-h{position:static;text-align:center;margin-bottom:28px}
.lp-fin{padding:64px 0;background:#fff!important}.lp-fin>.lp-in{display:block}.lp-fin .cta{margin:0}.lp-fin .cta h2{font-size:clamp(1.5rem,2.6vw,2.2rem)}
.lp-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}.lp-cards.tres{grid-template-columns:repeat(3,minmax(0,1fr))}
.lp-card{display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);border-radius:22px;overflow:hidden;color:var(--mut);text-decoration:none;box-shadow:0 26px 50px -40px rgba(15,23,42,.6);transition:border-color .2s,box-shadow .2s}.lp-card:hover{border-color:var(--blue);box-shadow:0 30px 54px -34px rgba(29,78,216,.6)}
.lp-card .f{height:230px;overflow:hidden;background:linear-gradient(160deg,#DBEAFE,#FFEDD5);display:grid;place-items:center}.lp-card .f>img{width:100%;height:100%;object-fit:cover}
.lp-card .x{padding:22px 24px 24px;display:block;line-height:1.6}.lp-card b{display:block;color:var(--ink);font-size:1.28rem;line-height:1.3;margin-bottom:6px}.lp-card em{font-style:normal;display:block;margin-top:12px;color:var(--blue-d);font-weight:700}
.lp-anc>.lp-in{display:block}.lp-anc .lp-h{position:static;margin-bottom:28px;max-width:720px}.lp-nota{font-size:.8rem;color:var(--soft);margin:14px 0 0}
.lp-caso>.lp-in{grid-template-columns:repeat(2,minmax(0,1fr));align-items:center}.lp-caso .lp-c h2{margin-bottom:14px}.lp-caso .v{border-radius:22px;overflow:hidden;box-shadow:0 34px 70px -40px rgba(15,23,42,.6);background:#0B1226;aspect-ratio:16/9;display:grid;place-items:center}.lp-caso .v img{width:100%;height:100%;object-fit:cover}.lp-caso .v.logo{background:#fff;border:1px solid var(--line)}.lp-caso .v.logo{position:relative}.lp-caso .v.logo img{position:absolute;inset:7%;width:86%;height:86%;object-fit:contain}.lp-caso:nth-of-type(odd) .v{order:2}
.lp-duo{position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}
.lp-duo:before{content:"";position:absolute;inset:-14% -10%;z-index:0;pointer-events:none;background:radial-gradient(38% 46% at 26% 34%,rgba(59,130,246,.42),transparent 72%),radial-gradient(38% 46% at 74% 66%,rgba(249,115,22,.36),transparent 72%);animation:duo-halo 9s ease-in-out infinite alternate}
.lp-duo figure{position:relative;z-index:1;isolation:isolate;margin:0;padding:3px;border-radius:24px;overflow:hidden;background:#DCE6F7;box-shadow:0 34px 64px -34px rgba(15,23,42,.62);animation:duo-flota 5s ease-in-out infinite alternate;transition:scale .45s cubic-bezier(.22,1,.36,1)}
.lp-duo figure:before{content:"";position:absolute;z-index:-1;left:50%;top:50%;width:170%;aspect-ratio:1;margin:-85% 0 0 -85%;background:conic-gradient(transparent 0 48%,#2563EB 62%,#7C4DFF 76%,#F97316 92%,transparent);animation:duo-gira 5s linear infinite}
.lp-duo figure+figure{animation-delay:-5s}.lp-duo figure+figure:before{animation-delay:-2.5s}
.lp-duo .f{position:relative;overflow:hidden;border-radius:21px 21px 0 0;isolation:isolate}
.lp-duo img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:cover;animation:duo-zoom 8s ease-in-out infinite alternate}
.lp-duo .f:after{content:"";position:absolute;top:-10%;bottom:-10%;left:0;width:46%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.34),transparent);transform:translate3d(-160%,0,0) skewX(-16deg);animation:duo-luz 7s ease-in-out infinite}
.lp-duo figure+figure img{animation-delay:-4s}.lp-duo figure+figure .f:after{animation-delay:.7s}
.lp-duo figcaption{padding:14px 18px 18px;line-height:1.4;color:var(--mut);background:#fff;border-radius:0 0 21px 21px}.lp-duo strong{color:var(--ink);font-size:1.1rem}
@keyframes duo-flota{from{translate:0 7px}to{translate:0 -7px}}
@keyframes duo-gira{to{transform:rotate(1turn)}}
@keyframes duo-zoom{from{transform:scale(1.005)}to{transform:scale(1.075)}}
@keyframes duo-luz{0%,38%{transform:translate3d(-160%,0,0) skewX(-16deg)}72%,100%{transform:translate3d(330%,0,0) skewX(-16deg)}}
@keyframes duo-halo{from{transform:translate3d(-2.5%,2%,0) scale(.96)}to{transform:translate3d(2.5%,-2%,0) scale(1.05)}}
@media(hover:hover){.lp-duo figure:hover{scale:1.035}}
@media(prefers-reduced-motion:reduce){.lp-duo:before,.lp-duo figure,.lp-duo figure:before,.lp-duo img,.lp-duo .f:after{animation:none}.lp-duo .f:after{display:none}}
.mk{width:100%;max-width:440px;margin:0 auto;font-size:.95rem;line-height:1.45;color:var(--mut)}.mk-g{background:#fff;border:1px solid var(--line);border-radius:24px;padding:22px;box-shadow:0 34px 70px -38px rgba(15,23,42,.55)}.mk-q{display:flex;align-items:center;gap:10px;border:1px solid #CBD5E1;border-radius:999px;padding:11px 18px;color:var(--ink);font-weight:600}.mk-q svg{flex:0 0 18px}.mk-1{margin:16px 0;padding:16px 18px;border-radius:16px;background:#EFF6FF;border:1.5px solid var(--blue)}.mk-1 b{display:block;color:var(--blue-d);font-size:1.12rem}.mk-r{padding:11px 18px;display:grid;gap:8px}.mk-r i{height:9px;border-radius:6px;background:#E2E8F0}.mk-r i+i{width:68%}
.mk-m{max-width:270px;background:#0F172A;border-radius:36px;padding:11px}.mk-m>div{background:#F8FAFC;border-radius:27px;padding:20px 16px}.mk-m b{color:var(--ink);font-size:1.08rem}.mk-m p{margin:10px 0 0!important;background:#fff;border:1px solid var(--line);border-radius:13px;padding:10px 13px;font-size:.88rem;line-height:1.4}.mk-m p strong{display:block;color:var(--ink)}.mk-m span{display:block;margin-top:12px;text-align:center;background:var(--blue-d);color:#fff;border-radius:12px;padding:10px;font-weight:700;font-size:.9rem}
.mk-n{display:block;text-align:center;font-size:.8rem;color:var(--soft);margin-top:12px}.lp-card .mk-n{display:none}.lp-card .mk{font-size:.84rem;padding:0 22px}.lp-card .mk-g{padding:15px}.lp-card .mk-1{margin:10px 0 4px;padding:11px 14px}.lp-card .mk-r{padding:8px 14px}.lp-card .mk-m{max-width:230px;padding:9px 9px 0;border-radius:30px 30px 0 0;align-self:start;margin-top:22px}.lp-card .mk-m>div{border-radius:22px 22px 0 0}
@media(max-width:900px){.lp-hero{padding:18px 0 52px}.lp-hero>.lp-in,.lp-s>.lp-in,.lp-caso>.lp-in{grid-template-columns:minmax(0,1fr);gap:26px}.lp-hero.solo>.lp-in,.lp-hero.solo .crumbs{text-align:left}.lp-hero.solo .lp-b{justify-content:flex-start}.lp-h{position:static}.lp-s{padding:52px 0}.lp-caso:nth-of-type(odd) .v{order:0}.lp .vis.flujo img{margin:0 auto}.lp .vis.flujo figcaption{text-align:center}}
@media(max-width:900px){.lp-cards.tres{gap:16px}.lp-cards.tres .f{height:180px}.lp-cards.tres .x{padding:18px 18px 20px}}
@media(max-width:640px){.lp-in{padding:0 20px}.lp-fin{padding:44px 0}.lp-s:nth-of-type(odd)+.lp-fin{padding-top:8px}.lp-fin .cta{padding:24px 20px}.lp-fin .cta .btn{width:100%;text-align:center;justify-content:center;padding-left:12px;padding-right:12px}.lp-b .btn{width:100%}.lp-c ul.fichas,.lp-c ul.ligas,.lp-cards,.lp-cards.tres{grid-template-columns:minmax(0,1fr)}.lp-cards.tres .f{height:200px}.lp-c ul.fichas>li{padding:18px 20px}.lp-card .f{height:200px}.lp-faq .lp-h{text-align:left}.lp-duo{gap:14px}.lp-duo figcaption{padding:12px 14px 14px;font-size:.92rem}}
/* toda la anchura útil; cada bloque se reparte entre los dos lados, no se apila en uno */
.lp-in,html body .hd.hd-ag .hd-in,html body .ft .ft-in{max-width:1760px;padding-left:clamp(16px,4.4vw,72px);padding-right:clamp(16px,4.4vw,72px)}
@media(min-width:1600px){html{font-size:17.6px}}
html body .lp-faq>.lp-in{max-width:1760px}
@media(min-width:1000px){
/* cabecera sin imagen: titular a un lado, entradilla y botones al otro */
html body .lp-hero.solo>.lp-in{grid-template-columns:minmax(0,1fr);justify-content:start;text-align:left}
html body .lp-hero.solo .crumbs{text-align:left}
html body .lp-hero.solo .lp-b{justify-content:flex-start}
html body .lp-hero.solo .lp-t>*{margin-left:0;margin-right:0}
html body .lp-hero.solo .lp-t{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);column-gap:clamp(40px,6vw,120px);align-content:center;align-items:center}
html body .lp-hero.solo .lp-t>h1{grid-column:1;grid-row:1/span 3;margin-top:0;margin-bottom:0}
html body .lp-hero.solo .lp-t>:not(h1){grid-column:2}
/* texto: mitad y mitad */
html body .lp-s:not(.lp-faq):not(.lp-fin):not(.lp-anc):not(.lp-caso)>.lp-in{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:clamp(40px,6vw,120px)}
html body .lp-s:not(.lp-faq):not(.lp-fin) .lp-c>p{max-width:76ch}
html body .lp-h:has(.flujo){text-align:center}
html body .lp .vis.flujo img{max-width:min(100%,430px);margin:0 auto}
html body .lp .vis.flujo figcaption{text-align:center}
/* con listas, pasos o tabla: título centrado y las piezas a lo ancho */
html body .lp-s>.lp-in:has(>.lp-c>ul,>.lp-c>ol,>.lp-c>.tw,>.lp-c>h3){display:block}
html body .lp-s>.lp-in:has(>.lp-c>ul,>.lp-c>ol,>.lp-c>.tw,>.lp-c>h3)>.lp-h{position:static;max-width:960px;margin:0 auto 34px;text-align:center}
html body .lp-s>.lp-in:has(>.lp-c>ul,>.lp-c>ol,>.lp-c>.tw)>.lp-c>p{margin-left:auto;margin-right:auto;text-align:center}
html body .lp-s .lp-c>ul,html body .lp-s .lp-c>ol{display:flex;flex-wrap:wrap;justify-content:center;gap:18px;margin:0 0 28px}
html body .lp-s .lp-c>ul>li,html body .lp-s .lp-c>ol>li{flex:0 1 calc((100% - 36px)/3);box-sizing:border-box}
html body .lp-s .lp-c>ul>li:first-child:nth-last-child(2),html body .lp-s .lp-c>ul>li:first-child:nth-last-child(2)~li{flex-basis:calc((100% - 18px)/2)}
html body .lp-s .lp-c>ul>li:first-child:nth-last-child(4),html body .lp-s .lp-c>ul>li:first-child:nth-last-child(4)~li,html body .lp-s .lp-c>ol>li:first-child:nth-last-child(4),html body .lp-s .lp-c>ol>li:first-child:nth-last-child(4)~li{flex-basis:calc((100% - 54px)/4)}
html body .lp-s .lp-c>ul.checks>li{background:#fff;border:1px solid var(--line);border-radius:18px;padding:22px 24px 22px 66px;box-shadow:0 20px 40px -34px rgba(29,78,216,.7)}
html body .lp-s .lp-c>ul.checks>li:before{left:24px;top:22px}
html body .lp-s .lp-c>ol>li{background:#fff;border:1px solid var(--line);border-radius:18px;padding:84px 24px 22px;min-height:0;box-shadow:0 20px 40px -34px rgba(29,78,216,.7)}
html body .lp-s .lp-c>ol>li:before{left:24px;top:22px}
html body .lp-s .lp-c>ol>li:after{display:none}
html body .lp-s .lp-c>.tw{max-width:1280px;margin-left:auto;margin-right:auto}
html body .lp-s .lp-c:has(>h3){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:22px 48px;align-items:start;max-width:1320px;margin:0 auto}
html body .lp-s .lp-c:has(>h3)>h3{grid-column:1;margin:0}
html body .lp-s .lp-c:has(>h3)>:not(h3){grid-column:2;margin:0;max-width:none}
html body .lp-anc .lp-h{max-width:960px;margin-left:auto;margin-right:auto;text-align:center}
html body .lp-anc .lp-nota{text-align:center}
/* preguntas: título a un lado, respuestas al otro */
html body .lp-faq>.lp-in{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:20px 60px;align-items:start}
html body .lp-faq .lp-h{margin:0;text-align:left}
/* cierre y pie */
html body .ft .ft-in.sin-guias{grid-template-columns:1.4fr repeat(2,minmax(0,1fr))}
html body .lp-fin .cta{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:clamp(32px,6vw,120px);align-items:end}
html body .lp-fin .cta>*{grid-column:1}
html body .lp-fin .cta>.row{grid-column:2;grid-row:1/span 3}
html body .lp-fin .cta p{margin-bottom:0}
}
`;

// Cada lista se dibuja según lo que contiene: fichas (título y explicación), enlaces o puntos.
function listas(html) {
  return html.replace(/<ul>([\s\S]*?)<\/ul>/g, (todo, dentro) => {
    const li = [...dentro.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1].trim());
    if (!li.length || /<ul|<ol/.test(dentro)) return todo;
    const fic = /^<strong>([^<]{2,80}?)([.:]?)<\/strong>([.:]?)\s+(?=\S)/;
    if (li.length > 1 && li.every((x) => { const m = x.match(fic); return m && (m[2] || m[3]); })) {
      return `<ul class="fichas">${li.map((x) => `<li>${x.replace(fic, '<strong>$1</strong><br>').replace(/<br>([a-záéíóúñ])/, (m, c) => '<br>' + c.toUpperCase())}</li>`).join('')}</ul>`;
    }
    if (li.every((x) => /^<a [^>]*>(?:(?!<\/a>)[\s\S])*<\/a>\.?$/.test(x))) return `<ul class="ligas">${li.map((x) => `<li>${x}</li>`).join('')}</ul>`;
    return `<ul class="checks">${li.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  });
}

// Reparte el texto en bandas a todo el ancho: el título a un lado y el contenido al otro.
export function secciones(html, figura = '') {
  return html.split(/(?=<h2 id=)/).map((s) => s.trim()).filter(Boolean).map((s, i) => {
    const m = s.match(/^(<h2 [\s\S]*?<\/h2>)([\s\S]*)$/);
    const cont = (m ? m[2] : s).trim(), faq = /class="faq"/.test(cont);
    return `<section class="lp-s${faq ? ' lp-faq' : ''}"><div class="lp-in"><div class="lp-h">${m ? m[1] : ''}${i === 0 && !faq ? figura : ''}</div><div class="lp-c">${m && /no aparece|te quita tiempo/i.test(m[1]) ? listas(cont).replaceAll('class="checks"', 'class="checks males"') : listas(cont)}</div></div></section>`;
  }).join('\n');
}

export function acentuar(titulo, acento) {
  if (!acento) return titulo;
  if (!titulo.includes(acento)) throw new Error(`acento «${acento}» no está en «${titulo}»`);
  return titulo.replace(acento, `<span class="gt">${acento}</span>`);
}

export const hero = ({ migas, h1, lead, botones, visual = '' }) => `<section class="lp-hero${visual ? '' : ' solo'}"><div class="lp-in">${migas}
<div class="lp-t"><h1>${h1}</h1><p class="lead">${lead}</p><div class="lp-b">${botones}</div></div>${visual ? `\n<div class="lp-v">${visual}</div>` : ''}</div></section>`;

export const cierre = (cta) => `<section class="lp-s lp-fin"><div class="lp-in">${cta}</div></section>`;

const lupa = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#1D4ED8" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
export const DIBUJOS = {
  'posicionamiento-web': `<div class="mk" role="img" aria-label="Ejemplo de búsqueda en Google con tu empresa en primer lugar"><div class="mk-g" aria-hidden="true"><div class="mk-q">${lupa}fontanero en Córdoba</div><div class="mk-1"><b>Tu empresa</b>Tus servicios, tu zona y tu teléfono, a la vista.</div><div class="mk-r"><i></i><i></i></div><div class="mk-r"><i></i><i></i></div></div><span class="mk-n">Ejemplo ilustrativo</span></div>`,
  'apps-para-empresas': `<div class="mk" role="img" aria-label="Ejemplo de app de empresa con los partes del día"><div class="mk mk-m" aria-hidden="true"><div><b>Partes de hoy</b><p><strong>Cuadro eléctrico</strong>Dos personas, 3 horas</p><p><strong>Avería de alumbrado</strong>Una persona, 1 hora</p><p><strong>Revisión anual</strong>Pendiente</p><span>Nuevo parte</span></div></div><small class="mk-n">Ejemplo ilustrativo</small></div>`,
};
