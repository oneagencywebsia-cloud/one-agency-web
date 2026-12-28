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
 'sobre-nosotros': ('Nosotros', 'Trabajamos directamente contigo'),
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
    return s[:i] + '<div class="cab cab-liq">' + m.group(0) + '</div>' + s[i:]

# Estilo de toda la web: cordones de fondo, cabecera clara y menú de cielo (media/modelo)
V = '38'
NOCHE = ('como-trabajamos/index.html', 'sobre-nosotros/index.html')
def estilo(s, p=''):
    s = re.sub(r'<link rel="stylesheet" href="/media/modelo/portada\.css[^"]*">\n?', '', s)
    s = re.sub(r'<script src="/media/modelo/portada\.js[^"]*" defer></script>\n?', '', s)
    s = re.sub(r'<link rel="stylesheet" href="/media/(planetas/planetas|modelo/modelo)\.css[^"]*">\n?', '', s)
    s = re.sub(r'<script src="/media/(planetas/planetas|modelo/modelo)\.js[^"]*" defer></script>\n?', '', s)
    s = re.sub(r'<div class="cab v\d" data-planeta="\w+">(<h1.*?</h1>)<figure class="cab-pl".*?</figure></div>', r'<div class="cab cab-liq">\1</div>', s, flags=re.S)
    if 'id="mnav"' not in s and 'class="hd hd-' not in s: return s
    if p in NOCHE and not re.search(r'<html[^>]*class="noche"', s):
        s = s.replace('<html ', '<html class="noche" ', 1)
    i = s.rfind('</head>')
    extra = '<link rel="stylesheet" href="/media/modelo/portada.css?v=%s">\n' % V
    if p in NOCHE or p == 'index.html':
        extra += '<script src="/media/modelo/portada.js?v=%s" defer></script>\n' % V
    return s[:i] + '<link rel="stylesheet" href="/media/modelo/modelo.css?v=%s">\n<script src="/media/modelo/modelo.js?v=%s" defer></script>\n' % (V, V) + extra + s[i:]

# El blog usa la misma cabecera y el mismo menu que el resto; solo cambia la marca: BLOG con la O de ONE
def bloques(css):
    i = 0
    while True:
        a = css.find('{', i)
        if a < 0: return
        n, j = 1, a + 1
        while n:
            n += {'{': 1, '}': -1}.get(css[j], 0); j += 1
        yield css[i:a].strip(), css[a + 1:j - 1]
        i = j
def del_menu(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S); r = ''
    for sel, c in bloques(css):
        if sel.startswith('@media'):
            d = del_menu(c)
            if d: r += sel + '{' + d + '}'
        elif sel.startswith('@keyframes') or sel == ':root' or re.search(r'hd-ag|\.mnav|mobile-menu-toggle', sel):
            r += sel + '{' + c + '}'
    return r
def cabecera_blog(s, url):
    if 'class="hd hd-blog"' not in s: return s
    m = open('sobre-nosotros/index.html', 'rb').read().decode('utf-8-sig').replace('\r\n', '\n')
    cab = re.search(r'<header class="hd hd-ag">.*?</header>', m, re.S).group(0).replace(' aria-current="page"', '')
    i = m.index('<div class="mnav" id="mnav"'); j = m.index('<script id="mnjs"'); k = m.index('</script>', j) + 9
    menu = m[i:k].replace(' aria-current="page"', '')
    cab = cab.replace('href="/blog/"', 'href="/blog/"' + (' aria-current="page"' if url == '/blog/' else ''))
    cab = cab.replace('fuente=header#', 'fuente=blog-header#')
    cab, n = re.subn(r'(<a class="brand"[^>]*>).*?(</a>)', lambda g: g.group(1) + '<img src="/media/logo-blog-blanco.png" width="116" height="30" alt="Blog de O.N.E Agency" decoding="async" style="width:clamp(104px,30vw,132px);height:auto;border-radius:0;max-width:100%;flex:none">' + g.group(2), cab, count=1, flags=re.S)
    assert n == 1
    a = s.index('<header class="hd hd-blog">'); b = s.index('</header>', a) + 9
    s = s[:a] + cab + menu + s[b:]
    css = ''.join(del_menu(re.search(r'<style id="%s">(.*?)</style>' % x, m, re.S).group(1)) for x in ('menu-css', 'lp-css'))
    return s.replace('</head>', '<style id="menu-blog">' + css + '</style>\n</head>', 1)

# Titulos que iban pegados al de la portada: se quedan como subtitulo
SUBTITULOS = {'automatizacion/index.html': ('Cuando tu web ya trae',), 'contacto/index.html': ('¿Quieres que tus clientes',),
              'servicios/index.html': ('Para que te encuentren', 'Para que nada se quede')}
def subtitulos(s, p):
    for t in SUBTITULOS.get(p, ()):
        def pon(g):
            if t not in g.group(0) or 'sub-cab' in g.group(1): return g.group(0)
            at = g.group(1)
            at = at.replace('class="', 'class="sub-cab ', 1) if 'class="' in at else at + ' class="sub-cab"'
            return '<h2' + at + '>' + g.group(2) + '</h2>'
        s = re.sub(r'<h2([^>]*)>((?:(?!</h2>).)*)</h2>', pon, s, flags=re.S)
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
    s = cabecera_blog(s, url)
    s = subtitulos(s, p)
    s = estilo(s, p)
    if s != o:
        out = s.encode('utf-8')
        if b'\r\n' in raw: out = out.replace(b'\n', b'\r\n')
        if raw.startswith(b'\xef\xbb\xbf'): out = raw[:3] + out
        open(p, 'wb').write(out)
