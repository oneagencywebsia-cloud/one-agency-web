"""Inserta en las paginas las fotos/videos de content/media.json. Idempotente, solo stdlib.
Lo ejecuta tools/build.mjs al final para que un rebuild no los borre."""
import html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSS = ('<style>.vis{margin:28px auto;max-width:900px}.vis img,.vis video{display:block;width:100%;height:auto;border-radius:16px}'
       '.vis figcaption{font-size:.8rem;color:#64748B;margin-top:8px;text-align:center}</style>')

def figure(m):
    alt = html.escape(m['alt'])
    if m.get('video'):
        return (f'<figure class="vis" data-media="{m["video"]}">{CSS}<video autoplay muted loop playsinline preload="metadata" width="1280" height="704" '
                f'poster="/media/video/{m["video"]}.webp" aria-label="{alt}"><source src="/media/video/{m["video"]}.mp4" type="video/mp4"></video>'
                f'<figcaption>Vídeo ilustrativo generado con IA</figcaption></figure>')
    return (f'<figure class="vis" data-media="{m["img"]}">{CSS}<img src="/media/servicios/{m["img"]}.webp" alt="{alt}" width="1216" height="832" loading="lazy" decoding="async">'
            f'<figcaption>Imagen ilustrativa generada con IA</figcaption></figure>')

def main():
    data = json.loads((ROOT / 'content/media.json').read_text(encoding='utf-8'))
    for page, items in data.items():
        f = ROOT / page
        s = f.read_bytes().decode('utf-8')
        nl = '\r\n' if '\r\n' in s else '\n'
        changed = False
        for m in items:
            key = m.get('video') or m.get('img')
            if f'data-media="{key}"' in s:
                continue
            start = s.index('<h1')
            h2 = [x.start() for x in re.finditer(r'<h2[ >]', s[start:])]
            n = min(m.get('antes_h2', 1), len(h2)) - 1
            if n < 0:
                print('sin h2:', page)
                break
            pos = start + h2[n]
            # no partir una seccion: insertar antes de la <section> que abre ese h2
            sec = s.rfind('<section', start, pos)
            if sec != -1 and '</section>' not in s[sec:pos] and '<h2' not in s[sec:pos]:
                pos = sec
            s = s[:pos] + figure(m) + nl + s[pos:]
            changed = True
        if changed:
            f.write_bytes(s.encode('utf-8'))
    # imagenes en el sitemap
    sm = ROOT / 'sitemap.xml'
    x = sm.read_bytes().decode('utf-8')
    for page, items in data.items():
        loc = f'<loc>https://one-agency.es/{page[:-len("index.html")]}</loc>'
        for m in items:
            if m.get('img'):
                tag = f'<image:image><image:loc>https://one-agency.es/media/servicios/{m["img"]}.webp</image:loc></image:image>'
                if loc in x and tag not in x:
                    x = x.replace(loc, loc + tag, 1)
    sm.write_bytes(x.encode('utf-8'))
    print('media ok:', len(data), 'paginas')

if __name__ == '__main__':
    main()
