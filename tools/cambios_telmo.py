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
 'como-trabajamos': ('Cómo trabajamos', 'Método Órbita'),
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

# Cabecera unica de marca (misma medida en todos los apartados) y desplegable legible
ORBITA = ('<svg class="cab-orb" viewBox="0 0 600 360" aria-hidden="true" focusable="false"><defs><linearGradient id="cab-g" x1="0" x2="1">'
  '<stop offset="0" stop-color="#3B82F6"/><stop offset=".55" stop-color="#8B5CF6"/><stop offset="1" stop-color="#F97316"/></linearGradient></defs>'
  '<g transform="rotate(-17 300 180)" fill="none" stroke="url(#cab-g)"><ellipse cx="300" cy="180" rx="270" ry="96" stroke-width="3"/>'
  '<ellipse cx="300" cy="180" rx="196" ry="66" stroke-width="1.5" opacity=".55"/></g>'
  '<circle cx="300" cy="180" r="58" fill="url(#cab-g)"/><circle cx="62" cy="232" r="11" fill="#F97316"/><circle cx="470" cy="84" r="7" fill="#93C5FD"/>'
  '<path transform="translate(532 112) scale(2.2)" fill="#fff" d="M12 0c1.300 7 5 10.700 12 12-7 1.300-10.700 5-12 12-1.300-7-5-10.700-12-12C7 10.700 10.700 7 12 0z"/></svg>')
CAB_MARCA = '''<style id="marca-cab">
html body .cab{position:relative;overflow:hidden;display:flex;align-items:center;height:400px;padding:84px clamp(16px,2.2vw,44px) 0;box-sizing:border-box;color:#fff;background:radial-gradient(55% 90% at 0% 0%,rgba(139,92,246,.34),transparent 70%),radial-gradient(45% 90% at 100% 100%,rgba(249,115,22,.28),transparent 70%),#0B1F52}
html body .cab:after{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;background:linear-gradient(90deg,#3B82F6,#8B5CF6,#F97316)}
html body .cab h1.tit{position:relative;z-index:1;margin:0;padding:0;max-width:min(100%,900px);color:#fff;-webkit-text-fill-color:#fff}
html body .cab h1.tit .tit-a{margin:0 0 12px;font-size:1.1rem;font-weight:600;letter-spacing:0;text-transform:none;color:#FDBA74;-webkit-text-fill-color:#FDBA74}
html body .cab h1.tit .tit-b{font-size:clamp(2.3rem,4.8vw,4.2rem);line-height:1.08;color:#fff;-webkit-text-fill-color:#fff}
html body .cab h1.tit .tit-b:after{content:none}
html body .cab-orb{position:absolute;right:clamp(-60px,2vw,60px);top:84px;bottom:0;margin:auto;width:min(46vw,540px);height:auto}
@media(max-width:700px){html body .cab{height:300px}html body .cab-orb{width:330px;right:-130px;opacity:.45}}
html body .lp-hero.solo,html body .pg-cab,html body .au-cab{display:none}
html body .lp-hero{padding:clamp(24px,3vw,48px) 0;border:0}
html body .lp-hero:before,html body .lp-hero:after{display:none}
html body .lp-hero .lp-v{margin:0}
html body .quien{padding-top:clamp(32px,5vw,72px)}
html body .hub{padding-top:clamp(20px,3vw,40px)}
html body .nav-sub>div,html body .nav-sub>ul{background:#0B1F52;border:1px solid rgba(255,255,255,.18);box-shadow:0 22px 44px -18px rgba(2,6,23,.7)}
html body .nav-sub>div a,html body .nav-sub>ul a,html body .navbar .nav-sub>ul .nav-link{color:#fff!important;-webkit-text-fill-color:#fff!important}
html body .nav-sub>div a:hover,html body .nav-sub>div a:focus-visible,html body .nav-sub>ul a:hover,html body .nav-sub>ul a:focus-visible{background:rgba(255,255,255,.12);border-radius:8px}
</style>
</head>'''

def cabecera_marca(s):
    if 'class="nav-sub' in s and 'id="marca-cab"' not in s:
        s = s.replace('</head>', CAB_MARCA, 1)
    m = re.search(r'<h1 class="tit">.*?</h1>', s, re.S)
    if not m or '<div class="cab' in s: return s
    s = s[:m.start()] + s[m.end():]
    i = s.find('<nav class="temas"')
    if i < 0: i = re.search(r'<main\b', s).start()
    return s[:i] + '<div class="cab">' + m.group(0) + ORBITA + '</div>' + s[i:]

# Planeta de cada apartado (planeta, composicion) y sistema solar del Metodo Orbita
PLANETAS = {'servicios': ('gigante', 'v1'), 'servicios/webs-para-empresas': ('oceano', 'v2'), 'servicios/diseno-web-cordoba': ('oceano', 'v3'),
  'servicios/posicionamiento-web': ('azul', 'v3'), 'servicios/automatizacion-con-ia': ('violeta', 'v4'), 'automatizacion': ('violeta', 'v2'),
  'servicios/chatbots-whatsapp': ('luna', 'v1'), 'servicios/apps-para-empresas': ('rojo', 'v4'), 'casos': ('lava', 'v1'),
  'como-trabajamos': ('anillos', 'v3'), 'sobre-nosotros': ('oceano', 'v2'), 'contacto': ('luna', 'v2'), 'preguntas-frecuentes': ('azul', 'v4'),
  'blog': ('gigante', 'v2'), 'soluciones-para-instaladores': ('rojo', 'v1')}

def planetas(s, url):
    if 'class="cab"' not in s and 'id="metodo-orbita"' not in s: return s
    ruta = url.strip('/')
    n = sum(map(ord, ruta))
    nombre, v = PLANETAS.get(ruta) or (['oceano', 'gigante', 'anillos', 'violeta', 'rojo', 'luna', 'azul', 'lava'][n % 8], 'v%d' % (1 + n % 4))
    fig = '<figure class="cab-pl" aria-hidden="true"><img src="/media/planetas/%s.webp?v=1" width="800" height="800" alt="" decoding="async"></figure>' % nombre
    s = re.sub(r'<div class="cab">(<h1.*?</h1>)<svg class="cab-orb".*?</svg></div>',
               lambda m: '<div class="cab %s" data-planeta="%s">%s%s</div>' % (v, nombre, m.group(1), fig), s, count=1, flags=re.S)
    if '/media/planetas/planetas.css' not in s:
        s = s.replace('</head>', '<link rel="stylesheet" href="/media/planetas/planetas.css?v=1">\n<script src="/media/planetas/planetas.js?v=1" defer></script>\n</head>', 1)
    return s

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
    s = cabecera_marca(s)
    s = planetas(s, url)
    if s != o:
        out = s.encode('utf-8')
        if b'\r\n' in raw: out = out.replace(b'\n', b'\r\n')
        if raw.startswith(b'\xef\xbb\xbf'): out = raw[:3] + out
        open(p, 'wb').write(out)
