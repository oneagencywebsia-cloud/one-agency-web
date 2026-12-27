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
    if s != o:
        out = s.encode('utf-8')
        if b'\r\n' in raw: out = out.replace(b'\n', b'\r\n')
        if raw.startswith(b'\xef\xbb\xbf'): out = raw[:3] + out
        open(p, 'wb').write(out)
