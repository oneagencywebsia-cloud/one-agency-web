# Genera las imágenes Open Graph (1200x630) de cada página + og-image.jpg. Uso: python tools/og.py (tras node tools/build.mjs)
import glob, io, json, os, re, shutil
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
W, H = 1200, 630
FONT_B = next((p for p in ['C:/Windows/Fonts/segoeuib.ttf', 'C:/Windows/Fonts/arialbd.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'] if os.path.exists(p)), None)
FONT_R = next((p for p in ['C:/Windows/Fonts/segoeui.ttf', 'C:/Windows/Fonts/arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'] if os.path.exists(p)), None)
FONT_S = next((p for p in ['C:/Windows/Fonts/seguisb.ttf'] if os.path.exists(p)), FONT_B)
site = json.load(io.open(os.path.join(ROOT, 'content/site.json'), encoding='utf-8'))
clusters = {c['id']: c['name'] for c in site['clusters']}
logo = Image.open(os.path.join(ROOT, 'logo.png')).convert('RGBA').resize((84, 84), Image.LANCZOS)


def font(path, size):
    return ImageFont.truetype(path, size) if path else ImageFont.load_default()


# Fondos generados con IA (tools/og-bg); se elige según la ruta de la página.
TEMAS = [('chat', ('chatbot', 'whatsapp')), ('obra', ('obra', 'construccion', 'electricidad')),
         ('comercio', ('comercio', 'tienda', 'logistica')),
         ('gestion', ('factura', 'administracion', 'despacho', 'gestoria', 'presupuesto', 'coste', 'cuesta', 'roi', 'ayudas', 'calculadora'))]


def background(out):
    ruta = os.path.relpath(out, ROOT).replace(os.sep, '/')
    tema = next((t for t, claves in TEMAS if any(c in ruta for c in claves)), 'home')
    photo = Image.open(os.path.join(ROOT, 'tools/og-bg', tema + '.jpg')).convert('RGB')
    k = max(W / photo.width, H / photo.height)
    photo = photo.resize((round(photo.width * k), round(photo.height * k)), Image.LANCZOS)
    x, y = (photo.width - W) // 2, (photo.height - H) // 2
    img = photo.crop((x, y, x + W, y + H))
    # velo oscuro a la izquierda y abajo para que el texto se lea
    side = Image.new('L', (W, 1))
    side.putdata([int(215 * max(0, min(1, (860 - i) / 420))) for i in range(W)])
    foot = Image.new('L', (1, H))
    foot.putdata([int(190 * max(0, (j - 470) / 160)) for j in range(H)])
    dark = Image.new('RGB', (W, H), (9, 12, 20))
    img.paste(dark, (0, 0), side.resize((W, H)))
    img.paste(dark, (0, 0), foot.resize((W, H)))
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
    img = background(out).convert('RGBA')
    d = ImageDraw.Draw(img)
    M = 88
    mask = Image.new('L', (84 * 4, 84 * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, 84 * 4 - 1, 84 * 4 - 1), fill=255)
    small = logo.resize((60, 60), Image.LANCZOS)
    img.paste(small, (M, 72), mask.resize((60, 60), Image.LANCZOS))
    d.text((M + 78, 86), 'O.N.E Agency', font=font(FONT_S, 28), fill=(255, 255, 255))
    size = 58
    while size > 34:
        tf = font(FONT_S, size)
        lines = wrap(d, title, tf, 560)
        if len(lines) <= 4:
            break
        size -= 2
    lh = int(size * 1.2)
    y = 340 - (len(lines) * lh) // 2
    d.text((M, y - 52), kicker.upper(), font=font(FONT_S, 20), fill=(148, 163, 184))
    for ln in lines:
        d.text((M, y), ln, font=tf, fill=(248, 250, 252))
        y += lh
    ff = font(FONT_R, 24)
    d.text((M, H - 86), 'one-agency.es', font=ff, fill=(203, 213, 225))
    txt = 'Imagen generada con IA'
    ff = font(FONT_R, 17)
    d.text((W - M - d.textlength(txt, font=ff), H - 80), txt, font=ff, fill=(148, 163, 184))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    img.convert('RGB').save(out, 'JPEG', quality=92, optimize=True, progressive=True, subsampling=0)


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
make('Automatización con IA para empresas de toda España', 'Webs · Chatbots · Automatización', os.path.join(ROOT, 'og-image.jpg'))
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
