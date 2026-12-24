# Genera las imágenes Open Graph (1200x630) de cada página + og-image.jpg. Uso: python tools/og.py (tras node tools/build.mjs)
import glob, io, json, os, re, shutil
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
W, H = 1200, 630
# Misma marca que la web: fondo claro, azul y naranja, letra Archivo y logo.
BLUE, ORANGE, INK, INK2 = (37, 99, 235), (249, 115, 22), (15, 23, 42), (71, 85, 105)
FONT = os.path.join(ROOT, 'fonts/archivo-latin-v2.woff2')
site = json.load(io.open(os.path.join(ROOT, 'content/site.json'), encoding='utf-8'))
clusters = {c['id']: c['name'] for c in site['clusters']}
logo = Image.open(os.path.join(ROOT, 'logo.png')).convert('RGBA').resize((72 * 4, 72 * 4), Image.LANCZOS)


def font(weight, size):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_axes([weight, 112])
    return f


def gradient(w, h):
    g = Image.new('RGB', (w, 1))
    g.putdata([tuple(round(BLUE[c] + (ORANGE[c] - BLUE[c]) * i / max(1, w - 1)) for c in range(3)) for i in range(w)])
    return g.resize((w, h))


def background():
    img = Image.new('RGB', (W, H), (255, 255, 255))
    for color, box, fuerza in [(BLUE, (-260, -300, 620, 380), 75), (ORANGE, (760, -280, 1480, 340), 70), (BLUE, (700, 430, 1350, 900), 35)]:
        m = Image.new('L', (W, H), 0)
        ImageDraw.Draw(m).ellipse(box, fill=fuerza)
        img.paste(Image.new('RGB', (W, H), color), (0, 0), m.filter(ImageFilter.GaussianBlur(120)))
    img.paste(gradient(W, 10), (0, 0))
    return img


def wrap(draw, text, fnt, maxw):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=fnt) <= maxw:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def make(title, kicker, out):
    img = background()
    d = ImageDraw.Draw(img)
    M = 80
    mask = Image.new('L', logo.size, 0)
    ImageDraw.Draw(mask).ellipse((0, 0, logo.width - 1, logo.height - 1), fill=255)
    img.paste(logo.resize((72, 72), Image.LANCZOS), (M, 56), mask.resize((72, 72), Image.LANCZOS))
    bf = font(800, 32)

    def degradado(x, y, text, fnt):
        m = Image.new('L', (W, H), 0)
        ImageDraw.Draw(m).text((x, y), text, font=fnt, fill=255)
        x0, _, x1, _ = m.getbbox()
        g = Image.new('RGB', (W, H))
        g.paste(gradient(x1 - x0, H), (x0, 0))
        img.paste(g, (0, 0), m)

    d.text((M + 92, 74), 'O.N.E ', font=bf, fill=INK)
    degradado(M + 92 + d.textlength('O.N.E ', font=bf), 74, 'Agency', bf)

    # una frase en tinta y, si hay segunda, en degradado (como el titular de la web)
    frases = [f.strip() for f in re.split(r'(?<=[.]) ', title) if f.strip()]
    size = 66
    while True:
        tf = font(800, size)
        bloques = [wrap(d, f, tf, W - 2 * M) for f in frases]
        total = sum(len(b) for b in bloques)
        if total <= 3 or size <= 36:
            break
        size -= 2
    lh = int(size * 1.16)
    y = 176 + (310 - total * lh) // 2
    d.text((M, y - 40), kicker.upper(), font=font(700, 19), fill=BLUE)
    for i, lineas in enumerate(bloques):
        for ln in lineas:
            if i:
                degradado(M, y, ln, tf)
            else:
                d.text((M, y), ln, font=tf, fill=INK)
            y += lh

    # producto principal destacado; el resto, en una línea discreta
    pf = font(800, 25)
    principal = 'Diseño web + Posicionamiento'
    pw = int(d.textlength(principal, font=pf)) + 56
    m = Image.new('L', (pw * 4, 64 * 4), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, pw * 4 - 1, 64 * 4 - 1), radius=32 * 4, fill=255)
    img.paste(gradient(pw, 64), (M, 484), m.resize((pw, 64), Image.LANCZOS))
    d.text((M + 28, 516), principal, font=pf, fill=(255, 255, 255), anchor='lm')
    d.text((M + pw + 26, 516), 'Automatización  ·  Chatbots  ·  Apps', font=font(600, 21), fill=INK2, anchor='lm')
    d.text((M, H - 62), 'one-agency.es  ·  Santaella, Córdoba', font=font(500, 20), fill=INK2)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    img.save(out, 'JPEG', quality=92, optimize=True, progressive=True, subsampling=0)


def front(path):
    t = io.open(path, encoding='utf-8').read()
    m = re.match(r'---\r?\n(.*?)\r?\n---', t, re.S)
    fm = {}
    for line in m.group(1).splitlines():
        if ':' in line:
            k, v = line.split(':', 1)
            fm[k.strip()] = v.strip()
    return fm


count = 0
make('Que te elijan a ti. Una sola agencia para todo lo digital', 'Toda España', os.path.join(ROOT, 'og-image.jpg'))
count += 1
for slug, titulo, etiqueta in [('como-trabajamos', 'Nuestro proceso de diseño web, en 4 pasos', 'Cómo trabajamos'), ('preguntas-frecuentes', 'Preguntas frecuentes sobre diseño web, SEO e IA', 'Dudas resueltas'), ('servicios', 'Servicios digitales para empresas', 'Servicios'), ('contacto', 'Reserva tu diagnóstico web gratuito', 'Contacto')]:
    make(titulo, etiqueta, os.path.join(ROOT, slug, 'og.jpg'))
    count += 1
for f in sorted(glob.glob(os.path.join(ROOT, 'content/blog/*.md'))):
    fm = front(f)
    slug = fm.get('slug') or os.path.basename(f)[:-3]
    make(fm['title'], clusters.get(fm.get('cluster'), 'Blog'), os.path.join(ROOT, 'blog', slug, 'og.jpg'))
    count += 1
for f in sorted(glob.glob(os.path.join(ROOT, 'content/servicios/*.md'))):
    fm = front(f)
    slug = fm.get('slug') or os.path.basename(f)[:-3]
    make(fm['title'], 'Servicio', os.path.join(ROOT, 'servicios', slug, 'og.jpg'))
    count += 1
for f in sorted(glob.glob(os.path.join(ROOT, 'content/recursos/*.md'))):
    fm = front(f)
    slug = fm.get('slug') or os.path.basename(f)[:-3]
    make(fm['title'], 'Calculadora', os.path.join(ROOT, 'recursos', slug, 'og.jpg'))
    count += 1
for f in sorted(glob.glob(os.path.join(ROOT, 'content/casos/*.md'))):
    fm = front(f)
    slug = fm.get('slug') or os.path.basename(f)[:-3]
    dst = os.path.join(ROOT, 'casos', slug, 'og.jpg')
    custom = os.path.join(ROOT, (fm.get('ogSource') or '').lstrip('/')) if fm.get('ogSource') else None
    if custom and os.path.isfile(custom):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copyfile(custom, dst)   # imagen social propia del caso (portada con capturas)
    else:
        make(fm['title'], 'Caso de éxito', dst)
    count += 1
print('OG generadas:', count)
