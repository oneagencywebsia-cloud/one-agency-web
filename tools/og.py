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


def background():
    img = Image.new('RGB', (W, H), (12, 16, 24))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        d.line((0, y, W, y), fill=(int(13 - 3 * t), int(18 - 4 * t), int(28 - 6 * t)))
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
    img = background().convert('RGBA')
    d = ImageDraw.Draw(img)
    M = 88
    mask = Image.new('L', (84 * 4, 84 * 4), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, 84 * 4 - 1, 84 * 4 - 1), fill=255)
    small = logo.resize((60, 60), Image.LANCZOS)
    img.paste(small, (M, 72), mask.resize((60, 60), Image.LANCZOS))
    d.text((M + 78, 86), 'O.N.E Agency', font=font(FONT_S, 28), fill=(255, 255, 255))
    size = 66
    while size > 38:
        tf = font(FONT_S, size)
        lines = wrap(d, title, tf, W - 2 * M - 80)
        if len(lines) <= 3:
            break
        size -= 2
    lh = int(size * 1.2)
    y = 340 - (len(lines) * lh) // 2
    d.text((M, y - 52), kicker.upper(), font=font(FONT_S, 20), fill=(148, 163, 184))
    for ln in lines:
        d.text((M, y), ln, font=tf, fill=(248, 250, 252))
        y += lh
    d.line((M, H - 112, W - M, H - 112), fill=(38, 46, 62), width=1)
    ff = font(FONT_R, 24)
    d.text((M, H - 86), 'one-agency.es', font=ff, fill=(203, 213, 225))
    txt = 'Diagnóstico gratuito'
    d.text((W - M - d.textlength(txt, font=ff), H - 86), txt, font=ff, fill=(148, 163, 184))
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
