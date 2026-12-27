# Menu unico con Blog e introducciones de 5 temas del blog. Lo llama tools/build.mjs al final.
# Se puede ejecutar las veces que haga falta: no duplica nada.
import re, json, glob, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
MAIN=[('/casos/','Casos de éxito'),('/como-trabajamos/','Cómo trabajamos'),('/blog/','Blog'),('/sobre-nosotros/','Nosotros')]
SUB=[('/servicios/webs-para-empresas/','Diseño web'),('/servicios/posicionamiento-web/','Posicionamiento'),('/automatizacion/','Automatización')]
TEMAS=[('/blog/','Todas'),('/blog/automatizacion-ia/','Automatización'),('/blog/chatbots-whatsapp/','WhatsApp'),('/blog/sectores/','Por sectores'),('/blog/administracion-facturacion/','Administración'),('/blog/coste-roi/','Costes'),('/blog/ia-empresas/','ChatGPT e IA'),('/blog/herramientas-n8n/','n8n')]
CSS='''<style id="menu-unico">
.nav-sub{position:relative;display:inline-block}
.nav-sub>div,.nav-sub>ul{position:absolute;top:100%;left:0;min-width:210px;margin:0;padding:8px;list-style:none;background:#fff;border:1px solid rgba(59,130,246,.22);border-radius:14px;box-shadow:0 18px 40px -20px rgba(29,78,216,.45);opacity:0;visibility:hidden;transition:opacity .15s,visibility .15s;z-index:200}
.nav-sub:hover>div,.nav-sub:focus-within>div,.nav-sub:hover>ul,.nav-sub:focus-within>ul{opacity:1;visibility:visible}
html body .nav-sub>div a{display:block;white-space:nowrap}
.temas{display:flex;gap:8px;overflow-x:auto;max-width:1180px;margin:0 auto;padding:10px 20px}
.temas a{flex:none;padding:6px 14px;border-radius:999px;border:1px solid rgba(59,130,246,.22);background:#fff;color:#334155;font-size:.88rem;font-weight:600;text-decoration:none}
.temas a[aria-current]{background:#1D4ED8;color:#fff;border-color:#1D4ED8}
</style>
</head>'''
def cur(u,url,prefix=False): return ' aria-current="page"' if u==url else ''
def links(url,items,cls=''): return ''.join(f'<a href="{u}"{cls}{cur(u,url)}>{t}</a>' for u,t in items)
ANCHO = '''<style id="ancho-blog">
html body .hd.hd-blog .hd-in,html body .temas,html body .crumbs,html body .crumbs:has(+.wrap:not(.one)),html body .wrap,html body .wrap.one,html body .wrap:not(.one),html body .hub,html body .ft .ft-in{max-width:1760px;padding-left:clamp(16px,4.4vw,72px);padding-right:clamp(16px,4.4vw,72px)}
@media(min-width:1021px){
html body .wrap:not(.one){grid-template-columns:minmax(0,1fr) 340px;column-gap:clamp(40px,4vw,80px)}
html body .wrap.one{grid-template-columns:minmax(0,1fr)}
html body .hub>p,html body .hub>div{max-width:none!important}
html body .hub>ul.lista{max-width:none!important;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:clamp(32px,4vw,72px);align-content:start}
}
@media(min-width:1600px){html{font-size:17.6px}}
</style>
</head>'''
LADOS = '''<style id="sin-lados">
html body .section-container,html body .hero-container,html body .footer-container,html body .footer-bottom,html body .navbar .nav-container,html body .lp-in,html body .lp-faq>.lp-in,html body .hd.hd-ag .hd-in,html body .hd.hd-blog .hd-in,html body .temas,html body .crumbs,html body .crumbs:has(+.wrap:not(.one)),html body .wrap,html body .wrap.one,html body .wrap:not(.one),html body .hub,html body .ft .ft-in,html body .mf-texto{max-width:none;padding-left:clamp(16px,2.2vw,44px);padding-right:clamp(16px,2.2vw,44px)}
</style>
</head>'''
TITULOS = {
 'servicios': ('Servicios', 'Lo que hacemos por ti'),
 'servicios/webs-para-empresas': ('Diseño web', 'Tu web, bien hecha'),
 'servicios/posicionamiento-web': ('Posicionamiento', 'Que te encuentren'),
 'servicios/automatizacion-con-ia': ('Automatización con IA', 'Menos tareas a mano'),
 'servicios/chatbots-whatsapp': ('Chatbots de WhatsApp', 'Responde aunque no estés'),
 'servicios/apps-para-empresas': ('Apps para empresas', 'Tu negocio en una app'),
 'servicios/diseno-web-cordoba': ('Diseño web en Córdoba', 'Tu web, desde cerca'),
 'servicios/automatizacion-ia-cordoba': ('Automatización en Córdoba', 'Menos papeleo, más negocio'),
 'servicios/chatbots-whatsapp-cordoba': ('Chatbots en Córdoba', 'Atiende a todas horas'),
 'casos': ('Casos de éxito', 'Trabajo que ya funciona'),
 'soluciones-para-instaladores': ('Para instaladores', 'Menos papeles en tu oficio'),
 'sobre-nosotros': ('Nosotros', 'Quién te atiende'),
 'automatizacion': ('Automatización', 'Que el resto se haga solo'),
 'como-trabajamos': ('Cómo trabajamos', 'Paso a paso, sin sorpresas'),
 'contacto': ('Contacto', 'Hablemos de tu negocio'),
 'preguntas-frecuentes': ('Preguntas frecuentes', 'Resolvemos tus dudas'),
 'blog': ('Blog', 'Ideas que puedes aplicar'),
 'blog/automatizacion-ia': ('Blog · Automatización', 'Por dónde empezar'),
 'blog/chatbots-whatsapp': ('Blog · WhatsApp', 'Que no se escape un mensaje'),
 'blog/sectores': ('Blog · Por sectores', 'Cada negocio, a su manera'),
 'blog/administracion-facturacion': ('Blog · Administración', 'Menos horas de papeleo'),
 'blog/coste-roi': ('Blog · Costes', 'Cuánto cuesta y si compensa'),
 'blog/ia-empresas': ('Blog · ChatGPT e IA', 'La IA en tu empresa'),
 'blog/herramientas-n8n': ('Blog · n8n', 'Conecta tus herramientas'),
}
TITULO_CSS = '''<style id="titulo-limpio">
html{background:#fff}
.solo-lectura{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
html body h1.tit{margin:0;max-width:none;text-align:left;color:#0F172A;-webkit-text-fill-color:#0F172A;font-family:Archivo,sans-serif}
html body h1.tit .tit-a{display:block;font-size:.85rem;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#C2410C;-webkit-text-fill-color:#C2410C;margin:0 0 18px}
html body h1.tit .tit-b{display:block;font-size:clamp(2.4rem,6.2vw,6rem);font-weight:800;line-height:1.05;letter-spacing:-.025em;text-wrap:balance}
html body h1.tit .tit-b:after{content:".";color:#F97316;-webkit-text-fill-color:#F97316}
html body .lp-hero .crumbs,html body .lp-hero .lead,html body .lp-hero .lp-b,html body .pg-miga,html body .au-miga,html body .pg-cab>p,html body .au-cab>p,html body .au-cab>a,html body .hub>.kick,html body .hub>p.lead,html body .hub>p.lead+p,html body .crumbs:has(+.hub>h1.tit){display:none}
html body .lp-hero,html body .pg-cab,html body .au-cab{background:#fff;min-height:0;text-align:left;max-width:none;margin:0;padding:clamp(118px,11vw,170px) 0 clamp(28px,4vw,56px)}
html body .lp-hero .lp-in{display:block;padding-top:0;padding-bottom:0}
html body .lp-hero .lp-t{display:block;max-width:none;text-align:left}
html body .lp-hero .lp-v{max-width:none;margin:clamp(28px,4vw,52px) 0 0}
html body .lp-hero .lp-v figure{margin:0}
html body .lp-hero .lp-v video,html body .lp-hero .lp-v img{width:100%;max-height:560px;object-fit:cover}
html body .pg-cab h1.tit,html body .au-cab h1.tit{padding:0 clamp(16px,2.2vw,44px)}
html body .hub>h1.tit{padding:clamp(36px,5vw,84px) 0 clamp(20px,3vw,40px)}
html body article>h1.tit,html body main>h1.tit{padding:clamp(118px,11vw,170px) clamp(16px,2.2vw,44px) clamp(12px,2vw,24px)}
html body .hub>h1.tit{padding-left:0;padding-right:0}
</style>
</head>'''

def h1_nuevo(etiqueta, frase, largo):
    return f'<h1 class="tit"><span class="tit-a">{etiqueta}</span><span class="tit-b">{frase}</span><span class="solo-lectura">: {largo}</span></h1>'

def poner_titulo(s, t):
    m = re.search(r'<h1\b[^>]*>(.*?)</h1>', s, re.S)
    if not m or 'class="tit-b"' in m.group(0): return s
    largo = re.sub(r'<[^>]+>', '', m.group(1)).strip()
    return (s[:m.start()] + h1_nuevo(*t, largo) + s[m.end():]).replace('</head>', TITULO_CSS, 1)

intros = json.load(open('content/intros.json', encoding='utf-8'))
for p in glob.glob('**/*.html', recursive=True):
    p = p.replace('\\', '/')
    if p.startswith(('crm/', 'tools/', 'content/')): continue
    raw = open(p, 'rb').read(); s = raw.decode('utf-8-sig').replace('\r\n', '\n'); o = s
    url = '/' + p[:-len('index.html')] if p.endswith('index.html') else '/' + p
    if 'class="hd hd-' in s:
        blog = 'class="hd hd-blog"' in s
        a = s.index('<header class="hd hd-'); b = s.index('</header>', a); h = s[a:b]
        if 'nav-sub' not in h:
            nav = f'<nav class="nav" aria-label="Principal"><span class="nav-sub"><a href="/servicios/"{cur("/servicios/", url)}>Servicios ▾</a><div>{links(url, SUB)}</div></span>{links(url, MAIN)}'
            btn = re.search(r'<a class="btn[^"]*" data-cta="header".*?</a>', h, re.S).group(0)
            if blog:
                h = re.sub(r'<span class="brand">(<a class="brand".*?</a>)<a class="b-blog".*?</a></span>', r'\1', h, flags=re.S)
                h, n = re.subn(r'<nav class="nav" aria-label="Temas del blog">.*?</nav>', lambda m: nav + btn + '</nav>', h, flags=re.S); assert n == 1, p
                h = re.sub(r'(<nav aria-label="Menú del blog">).*?(</nav>)', lambda m: '<nav aria-label="Menú">' + links(url, [('/servicios/', 'Servicios')] + SUB + MAIN) + m.group(2), h, flags=re.S)
                temas = f'<nav class="temas" aria-label="Temas del blog">{links(url, TEMAS)}</nav>'
                s = s[:a] + h + '</header>' + temas + s[b + 9:]
            else:
                h, n = re.subn(r'<nav class="nav" aria-label="Principal">.*?</nav>', lambda m: nav + btn + '</nav>', h, flags=re.S); assert n == 1, p
                s = s[:a] + h + s[b:]
    if '<ul class="mnav-links">' in s:
        k = s.index('<ul class="mnav-links">'); e = s.index('</ul>', k); u = s[k:e]
        m = re.search(r'<li><a href="/sobre-nosotros/"(?:(?!</li>).)*</li>', u, re.S)
        if m and 'href="/blog/"' not in u:
            li = m.group(0).replace('/sobre-nosotros/', '/blog/').replace('>Nosotros<', '>Blog<').replace(' aria-current="page"', '')
            s = s[:k] + u[:m.start()] + li + u[m.start():] + s[e:]
    for c, d in intros.items():
        if p == f'blog/{c}/index.html' and '<aside class="resumen">' not in s:
            i = s.index('<ul class="lista"'); j = s.index('</ul>', i) + 5
            s = s[:i] + d['antes'] + s[i:j] + d['despues'] + s[j:]
            if d['h1']: s = re.sub(r'<h1>.*?</h1>', lambda m: f"<h1>{d['h1']}</h1>", s, count=1, flags=re.S)
    if s != o and ('nav-sub' in s) and 'id="menu-unico"' not in s:
        s = s.replace('</head>', CSS, 1)
    if 'class="hd hd-blog"' in s and 'id="ancho-blog"' not in s:
        s = s.replace('</head>', ANCHO, 1)
    if ('class="hd hd-' in s or 'class="nav-links"' in s) and 'id="sin-lados"' not in s:
        s = s.replace('</head>', LADOS, 1)
    clave = p[:-len('/index.html')]
    if clave in TITULOS: s = poner_titulo(s, TITULOS[clave])
    if s != o:
        out = s.encode('utf-8')
        if b'\r\n' in raw: out = out.replace(b'\n', b'\r\n')
        if raw.startswith(b'\xef\xbb\xbf'): out = raw[:3] + out
        open(p, 'wb').write(out)
