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
logo = Image.open(os.path.join(ROOT, 'logo-one2.png')).convert('RGBA')
logo = logo.crop(logo.getbbox())
logo = logo.resize((round(logo.width * 72 / logo.height), 72), Image.LANCZOS)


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
    # WhatsApp suele recortar la imagen al cuadrado central: todo va dentro de él (x 285-915).
    img = background()
    d = ImageDraw.Draw(img)
    CX, MAXW = W // 2, 570
    img.paste(logo, (CX - logo.width // 2, 52), logo)

    def degradado(y, text, fnt):
        m = Image.new('L', (W, H), 0)
        ImageDraw.Draw(m).text((CX, y), text, font=fnt, fill=255, anchor='ma')
        x0, _, x1, _ = m.getbbox()
        g = Image.new('RGB', (W, H))
        g.paste(gradient(x1 - x0, H), (x0, 0))
        img.paste(g, (0, 0), m)

    # una frase en tinta y, si hay segunda, en degradado (como el titular de la web)
    frases = [f.strip() for f in re.split(r'(?<=[.]) ', title) if f.strip()]
    size = 76
    while True:
        tf = font(800, size)
        bloques = [wrap(d, f, tf, MAXW) for f in frases]
        total = sum(len(b) for b in bloques)
        ancho = max(d.textlength(l, font=tf) for b in bloques for l in b)
        if (total <= 4 and total * size * 1.16 <= 340 and ancho <= MAXW) or size <= 34:
            break
        size -= 2
    lh = int(size * 1.16)
    y = 180 + (350 - total * lh) // 2
    for i, lineas in enumerate(bloques):
        for ln in lineas:
            if i:
                degradado(y, ln, tf)
            else:
                d.text((CX, y), ln, font=tf, fill=INK, anchor='ma')
            y += lh
    d.text((CX, H - 56), 'one-agency.es', font=font(700, 30), fill=BLUE, anchor='mm')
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
