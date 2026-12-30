// Generador estático de O.N.E Agency (sin dependencias). Uso:  node tools/build.mjs  (genera también las og.jpg vía tools/og.py)
// Lee content/**/*.md + content/site.json y escribe HTML listo para Nginx en blog/, servicios/, recursos/, privacidad/,
// 404.html, sitemap.xml y blog/feed.xml. Valida enlaces internos y longitudes SEO.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { LP_CSS, DIBUJOS, secciones, acentuar, hero, cierre } from './landing.mjs';
import os from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '..');
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/site.json'), 'utf8'));
const SITE = site.url;
const TODAY = new Date().toISOString().slice(0, 10);
const OUT_DIRS = ['blog', 'servicios', 'recursos', 'privacidad', 'casos'];

const warnings = [];
const warn = (m) => warnings.push(m);

// ───────────────────────── utilidades ─────────────────────────
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const stripTags = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ');
const fmtDate = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const rmrf = (p) => fs.rmSync(p, { recursive: true, force: true });
const writeOut = (rel, content) => {
  const f = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  // sin utm_ en enlaces internos (pisan el origen real en Analytics); la cabecera y el pie del blog se distinguen por fuente
  // las guías no pasan por header(): la animación de los accesos se les pone aquí, para que también salga al irse desde ellas
  fs.writeFileSync(f, ((c) => rel.endsWith('.html') ? ponChat(c) : c)(rel.startsWith('blog/') ? (rel.endsWith('.html') ? ponEntrada(content) : content).replace(/fuente=(header|footer)(?=&|#|")/g, 'fuente=blog-$1') : content), 'utf8');
};

// ───────────────────────── markdown (subconjunto propio) ─────────────────────────
const internalLinks = [];
function inline(src, pageUrl) {
  let s = esc(src);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => {
    u = u.replace(/&amp;/g, '&');
    if (u.startsWith('/')) {
      internalLinks.push({ from: pageUrl, to: u });
      return `<a href="${esc(u)}">${t}</a>`;
    }
    return `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
  });
  return s;
}

function parseFront(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) throw new Error('Falta front-matter');
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    fm[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { fm, body: m[2] };
}

function parseBlocks(src, pageUrl) {
  const lines = src.replace(/\r/g, '').split('\n');
  const blocks = [];
  let i = 0;
  const isBlank = (l) => /^\s*$/.test(l);
  while (i < lines.length) {
    const l = lines[i];
    if (isBlank(l)) { i++; continue; }
    let m;
    if ((m = l.match(/^:::(note|tip|warn|example)\s*(.*)$/))) {
      const inner = [];
      i++;
      while (i < lines.length && !/^:::\s*$/.test(lines[i])) inner.push(lines[i++]);
      i++;
      const b = parseBlocks(inner.join('\n'), pageUrl).map((x) => x.html).join('\n');
      const title = m[2] ? `<strong class="note-t">${inline(m[2], pageUrl)}</strong>` : '';
      blocks.push({ t: 'note', html: `<aside class="note note-${m[1]}">${title}${b}</aside>` });
      continue;
    }
    if ((m = l.match(/^(#{2,4})\s+(.*)$/))) {
      const level = m[1].length;
      const text = m[2].trim();
      const id = slugify(text);
      blocks.push({ t: 'h' + level, level, text, id, html: `<h${level} id="${id}">${inline(text, pageUrl)}</h${level}>` });
      i++; continue;
    }
    if (/^\|/.test(l)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(rows[0]);
      const body = rows.slice(2).map(cells);
      const th = head.map((c) => `<th>${inline(c, pageUrl)}</th>`).join('');
      const tb = body.map((r) => `<tr>${r.map((c, k) => (k === 0 ? `<th scope="row">${inline(c, pageUrl)}</th>` : `<td${head[k] ? ` data-l="${esc(stripTags(inline(head[k], pageUrl)))}"` : ''}>${inline(c, pageUrl)}</td>`)).join('')}</tr>`).join('');
      blocks.push({ t: 'table', html: `<div class="tw"><table><thead><tr>${th}</tr></thead><tbody>${tb}</tbody></table></div>` });
      continue;
    }
    if (/^>\s?/.test(l)) {
      const q = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
      blocks.push({ t: 'quote', html: `<blockquote>${inline(q.join(' '), pageUrl)}</blockquote>` });
      continue;
    }
    if (/^(-|\*)\s+/.test(l) || /^\d+\.\s+/.test(l)) {
      const ordered = /^\d+\./.test(l);
      const items = [];
      while (i < lines.length && (/^(-|\*)\s+/.test(lines[i]) || /^\d+\.\s+/.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))) {
        if (/^\s{2,}\S/.test(lines[i])) items[items.length - 1] += ' ' + lines[i].trim();
        else items.push(lines[i].replace(/^((-|\*)|\d+\.)\s+/, ''));
        i++;
      }
      const tag = ordered ? 'ol' : 'ul';
      blocks.push({ t: tag, html: `<${tag}>${items.map((x) => `<li>${inline(x, pageUrl)}</li>`).join('')}</${tag}>` });
      continue;
    }
    if (/^</.test(l)) {
      const raw = [];
      while (i < lines.length && !isBlank(lines[i])) raw.push(lines[i++]);
      blocks.push({ t: 'raw', html: raw.join('\n') });
      continue;
    }
    if (/^---+\s*$/.test(l)) { blocks.push({ t: 'hr', html: '<hr>' }); i++; continue; }
    const p = [];
    while (i < lines.length && !isBlank(lines[i]) && !/^(#{2,4}\s|>|\||:::|(-|\*)\s|\d+\.\s|<)/.test(lines[i])) p.push(lines[i++]);
    blocks.push({ t: 'p', html: `<p>${inline(p.join(' '), pageUrl)}</p>` });
  }
  return blocks;
}

// ───────────────────────── carga de contenido ─────────────────────────
function loadDir(dir, kind) {
  const abs = path.join(ROOT, 'content', dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs).filter((f) => f.endsWith('.md')).sort().map((f) => {
    const raw = fs.readFileSync(path.join(abs, f), 'utf8');
    const { fm, body } = parseFront(raw);
    const slug = fm.slug || f.replace(/\.md$/, '');
    const base = kind === 'article' ? 'blog' : dir;
    const url = `/${base}/${slug}/`;
    const blocks = parseBlocks(body, url);
    // Encabezados con el mismo texto en distintas secciones (p. ej. "El flujo" en la parte 1 y en la 2)
    // generarían ids duplicados y anclas rotas: se desambiguan con -2, -3...
    const seenIds = new Map();
    for (const b of blocks) {
      if (!b.id) continue;
      const n = (seenIds.get(b.id) || 0) + 1;
      seenIds.set(b.id, n);
      if (n > 1) {
        const nid = `${b.id}-${n}`;
        b.html = b.html.replace(`id="${b.id}"`, `id="${nid}"`);
        b.id = nid;
      }
    }
    const text = stripTags(blocks.map((b) => b.html).join(' '));
    const words = text.split(/\s+/).filter(Boolean).length;
    return { kind, fm, slug, url, blocks, words, file: f, date: fm.date || TODAY, modified: fm.modified || fm.date || TODAY };
  });
}

const articles = loadDir('blog', 'article');
const services = loadDir('servicios', 'service');
const resources = loadDir('recursos', 'resource');
const legal = loadDir('legal', 'legal');
const cases = loadDir('casos', 'case');
const clusterById = Object.fromEntries(site.clusters.map((c) => [c.id, c]));
const articleBySlug = Object.fromEntries(articles.map((a) => [a.slug, a]));

for (const a of articles) {
  if (!clusterById[a.fm.cluster]) throw new Error(`${a.file}: cluster desconocido "${a.fm.cluster}"`);
}
for (const c of site.clusters) {
  if (!articleBySlug[c.pillar]) warn(`Cluster ${c.id}: falta el pilar "${c.pillar}"`);
}

// ───────────────────────── CSS / JS compartido ─────────────────────────
const CSS = `
:root{--blue:#3B82F6;--blue-d:#1D4ED8;--orange:#F97316;--violet:#8B5CF6;--ink:#0F172A;--ink2:#1E293B;--mut:#475569;--soft:#64748B;--line:#E2E8F0;--bg:#F8FAFC;--card:#fff;--r:16px;color-scheme:light only}
*{box-sizing:border-box}html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;font-family:'Archivo',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:var(--ink2);background:var(--bg);line-height:1.7;font-size:17px;-webkit-font-smoothing:antialiased}
body:before{content:"";position:absolute;inset:0 0 auto 0;height:520px;z-index:-1;pointer-events:none;background:radial-gradient(60% 60% at 12% 0%,rgba(59,130,246,.16),transparent 70%),radial-gradient(50% 55% at 92% 4%,rgba(249,115,22,.13),transparent 70%),radial-gradient(45% 50% at 55% 0%,rgba(139,92,246,.10),transparent 72%)}
a{color:var(--blue-d);text-decoration-thickness:1px;text-underline-offset:3px}a:hover{color:var(--orange)}
img{max-width:100%;height:auto}
.skip{position:absolute;left:-999px;top:0;background:#fff;padding:8px 12px;z-index:100}.skip:focus{left:8px;top:8px}
.hd{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.86);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-bottom:1px solid rgba(59,130,246,.14);box-shadow:0 8px 30px -22px rgba(59,130,246,.5)}
.hd-in{max-width:1180px;margin:0 auto;padding:10px 20px;display:flex;align-items:center;gap:22px}
.brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink);font-weight:800;font-size:1.08rem;letter-spacing:-.01em}
.brand img{border-radius:50%;width:38px;height:38px}
.brand b{background:linear-gradient(135deg,var(--blue),var(--orange));-webkit-background-clip:text;background-clip:text;color:transparent}
.nav{display:flex;gap:20px;margin-left:auto;align-items:center}
.nav a{color:var(--ink2);text-decoration:none;font-weight:600;font-size:.92rem}.nav a:hover{color:var(--blue-d)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:linear-gradient(135deg,var(--blue-d),var(--blue) 45%,var(--orange));color:#fff!important;font-weight:700;text-decoration:none!important;border-radius:12px;padding:12px 22px;box-shadow:0 14px 34px -14px rgba(59,130,246,.75),0 6px 16px -8px rgba(249,115,22,.5);transition:transform .2s ease,box-shadow .2s ease}
.btn:hover{transform:translateY(-2px);box-shadow:0 20px 40px -14px rgba(59,130,246,.85)}
.btn-sm{padding:9px 16px;font-size:.88rem}
.btn-ghost{background:#fff;color:var(--ink)!important;border:1px solid var(--line);box-shadow:none}
@media(min-width:1181px){.hd .hd-in{max-width:1300px;gap:16px}.hd .nav{gap:clamp(11px,1.2vw,18px)}.hd .nav a{white-space:nowrap;font-size:.86rem}.hd .brand{white-space:nowrap}}
@media(max-width:1180px){.nav a:not(.btn){display:none}.nav{gap:10px}.hd-in{gap:12px}}
@media(max-width:400px){.brand span.w{display:none}}
.mm{display:none}.mm summary{list-style:none;width:44px;height:44px;border:1px solid var(--line);border-radius:12px;display:grid;place-items:center;cursor:pointer}.mm summary::-webkit-details-marker{display:none}
.mm i{width:20px;height:2px;background:var(--ink);box-shadow:0 -6px var(--ink),0 6px var(--ink)}.mm[open] i{box-shadow:none}
.mm nav{position:absolute;left:0;right:0;top:100%;background:#fff;border-bottom:1px solid var(--line);box-shadow:0 24px 40px -24px rgba(15,23,42,.4);padding:6px 20px 16px;max-height:calc(100vh - 70px);overflow:auto}
.mm nav a{display:block;padding:13px 2px;border-bottom:1px solid var(--line);color:var(--ink);text-decoration:none;font-weight:700}
@media(max-width:1180px){.mm{display:block}}
.hd .btn{white-space:nowrap}@media(min-width:1181px) and (max-width:1300px){.hd .nav{gap:9px}.hd .nav a:not(.btn){font-size:.79rem}.hd .nav .btn{padding:9px 13px;font-size:.8rem}}@media(max-width:480px){.hd-blog .hd-in{gap:9px;padding-left:16px;padding-right:16px}.hd-blog .brand{gap:8px}.b-blog{padding-left:9px;font-size:1rem}.hd-blog .btn{padding:9px 11px;font-size:.81rem}}.brand img{flex:0 0 38px}@media(max-width:345px){.hd-blog .hd-in{gap:7px;padding-left:12px;padding-right:12px}.hd-blog .btn{padding:9px 8px;font-size:.76rem}}
@media(max-width:600px){.hd-blog .brand img{width:38px!important;height:38px!important;border-radius:50%!important}}
.b-blog{color:var(--ink2);text-decoration:none;font-weight:700;padding-left:12px;border-left:1px solid rgba(30,64,175,.28)}.b-blog:hover{color:var(--blue-d)}.nav a.n-on,.mm nav a.n-on{color:var(--blue-d)}@media(min-width:1181px){.nav a.n-on{box-shadow:0 2px 0 var(--orange)}}
body{padding-bottom:0!important}@media(max-width:1020px){body:has(#sticky) .ft{padding-bottom:104px}}
.crumbs{max-width:1180px;margin:0 auto;padding:22px 20px 0;font-size:.82rem;color:var(--soft)}
.crumbs a{color:var(--soft);text-decoration:none}.crumbs a:hover{color:var(--blue-d)}.crumbs i{margin:0 7px;font-style:normal;opacity:.6}
.wrap{max-width:1180px;margin:0 auto;padding:18px 20px 60px;display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:48px;align-items:start}
.wrap.one{grid-template-columns:minmax(0,820px);justify-content:center}
@media(max-width:1020px){.wrap{grid-template-columns:minmax(0,1fr)}.side{display:none!important}}
.wrap:not(.one){max-width:1130px;grid-template-columns:minmax(0,740px) 290px;justify-content:space-between}.crumbs:has(+.wrap:not(.one)){max-width:1130px}@media(max-width:1020px){.wrap:not(.one){grid-template-columns:minmax(0,740px);justify-content:center}}
h1,h2,h3{text-wrap:balance}
article{min-width:0}
.kick{display:inline-block;font-size:.9rem;font-weight:700;color:var(--blue-d);text-decoration:underline;text-underline-offset:4px;margin-bottom:10px}
h1{font-size:clamp(1.9rem,4.4vw,2.85rem);line-height:1.13;letter-spacing:-.025em;color:var(--ink);margin:14px 0 14px;font-weight:800}
.lead{font-size:1.16rem;color:var(--mut);margin:0 0 18px}
.meta{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:.84rem;color:var(--soft);margin:0 0 26px;align-items:center}
.meta .av{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--blue),var(--orange));color:#fff;font-weight:800;font-size:.72rem;display:inline-flex;align-items:center;justify-content:center}
.meta a{color:var(--ink2);font-weight:700;text-decoration:none}
article h2{font-size:1.6rem;line-height:1.25;letter-spacing:-.018em;color:var(--ink);margin:2.4em 0 .6em;position:relative;font-weight:800;scroll-margin-top:84px}

article h3{font-size:1.2rem;color:var(--ink);margin:1.8em 0 .4em;font-weight:800;scroll-margin-top:84px}
article h4{font-size:1.02rem;color:var(--ink);margin:1.4em 0 .3em}
article p{margin:0 0 1.1em}article ul,article ol{margin:0 0 1.2em;padding-left:1.3em}article li{margin:.35em 0}
article li::marker{color:var(--orange);font-weight:800}
article code{background:#EEF2FF;color:#3730A3;padding:2px 6px;border-radius:6px;font-size:.9em}
blockquote{margin:1.4em 0;padding:16px 20px;border:1px solid var(--line);background:#fff;border-radius:var(--r);color:var(--ink2);box-shadow:0 10px 30px -22px rgba(15,23,42,.4)}
.note{margin:1.5em 0;padding:16px 20px;border-radius:var(--r);background:#fff;border:1px solid var(--line);border:1px solid var(--line);box-shadow:0 12px 32px -24px rgba(59,130,246,.55)}
.note>*:last-child{margin-bottom:0}.note-t{display:block;color:var(--ink);margin-bottom:6px}
.note-tip{border-left-color:#22C55E}.note-warn{border-left-color:var(--orange);background:#FFF7ED}.note-example{border-left-color:var(--violet);background:#F5F3FF}
.tw{overflow-x:auto;margin:1.4em 0;border:1px solid var(--line);border-radius:var(--r);background:#fff}
table{border-collapse:collapse;width:100%;font-size:.93rem;min-width:520px}th,td{padding:11px 14px;text-align:left;border-bottom:1px solid var(--line);vertical-align:top}
th{background:#F1F5F9;color:var(--ink);font-weight:800;font-size:.82rem;letter-spacing:.02em}tbody th{background:none;font-size:inherit;letter-spacing:0;font-weight:700;text-align:left}tr:last-child>*{border-bottom:0}
@media(max-width:640px){.tw{border:0;background:none;overflow:visible}table,tbody,tr,th[scope=row],td{display:block;min-width:0}thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}tbody tr{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin-bottom:12px}tbody th,td{border:0;padding:0}tbody th{font-size:1.02rem;margin-bottom:8px}td+td{margin-top:8px}td[data-l]:before{content:attr(data-l);display:block;font-size:.78rem;font-weight:700;color:var(--soft)}td:empty{display:none}}
.side{position:sticky;top:84px;display:flex;flex-direction:column;gap:18px}
@media(max-width:1020px){.side{position:static}}
.toc{background:#fff;border:1px solid var(--line);border-radius:var(--r);padding:16px 18px;font-size:.88rem;box-shadow:0 14px 34px -26px rgba(15,23,42,.5)}
.toc b{display:block;color:var(--ink);margin-bottom:8px;font-size:.78rem}
.toc ol{margin:0;padding-left:1.1em}.toc li{margin:.4em 0;line-height:1.35}.toc a{color:var(--mut);text-decoration:none}.toc a:hover{color:var(--blue-d)}
@media(max-width:1020px){.toc{display:none}}
.sc{border-radius:var(--r);padding:20px;background:linear-gradient(140deg,#0F172A,#1E3A8A 55%,#7C2D12);color:#fff;box-shadow:0 26px 50px -26px rgba(29,78,216,.8)}
.sc b{display:block;font-size:1.05rem;line-height:1.3;margin-bottom:8px}.sc p{margin:0 0 14px;font-size:.88rem;color:#CBD5E1;line-height:1.5}
.sc .btn{width:100%}.sc small{display:block;margin-top:10px;text-align:center;color:#94A3B8;font-size:.76rem}
@media(max-width:1020px){.sc{display:none}}
.cta{margin:2.4em 0;border-radius:22px;padding:30px 30px 28px;background:linear-gradient(135deg,#0B1226,#1D4ED8 60%,#EA580C);color:#fff;position:relative;overflow:hidden;box-shadow:0 34px 60px -28px rgba(29,78,216,.75),0 14px 30px -18px rgba(249,115,22,.55)}
.cta:after{content:"";position:absolute;right:-70px;top:-70px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.22),transparent 70%)}
.cta .k{font-size:.74rem;font-weight:800;color:#FDBA74}
.cta h3,.cta h2{color:#fff!important;margin:6px 0 8px!important;padding:0!important;font-size:1.45rem!important;line-height:1.25}.cta h2:before,.cta h3:before{display:none}
.cta p{color:#DBEAFE;margin:0 0 18px;max-width:520px}
.cta .btn{background:#fff;color:#0F172A!important;box-shadow:0 14px 30px -12px rgba(0,0,0,.5)}
.cta .row{display:flex;flex-wrap:wrap;gap:12px;align-items:center}.cta small{color:#BFDBFE;font-size:.82rem}
.cta.mini{padding:22px 24px}.cta.mini h3{font-size:1.15rem!important}
.author{display:flex;gap:16px;align-items:flex-start;margin:2.6em 0 0;padding:22px;background:#fff;border:1px solid var(--line);border-radius:var(--r)}
.author .av{flex:0 0 54px;width:54px;height:54px;border-radius:50%;background:linear-gradient(135deg,var(--blue),var(--orange));color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center}
.author p{margin:2px 0 0;font-size:.92rem;color:var(--mut)}.author b{color:var(--ink)}
.more{margin:2.6em 0 0}.more h2{margin-top:0!important}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:18px}
.card{display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);border-radius:var(--r);padding:20px;text-decoration:none;color:var(--ink2);box-shadow:0 18px 40px -30px rgba(15,23,42,.55);transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease}
.card:hover{transform:translateY(-4px);border-color:rgba(59,130,246,.4);box-shadow:0 26px 50px -28px rgba(59,130,246,.6);color:var(--ink2)}
.card .t{font-weight:800;color:var(--ink);font-size:1.05rem;line-height:1.3;margin:8px 0 6px}.card .d{font-size:.9rem;color:var(--mut);line-height:1.5;flex:1}
.card .m{margin-top:12px;font-size:.78rem;color:var(--soft)}
.tag{align-self:flex-start;font-size:.82rem;font-weight:700;color:var(--blue-d)}
.tag.p{color:var(--blue-d)}
.sv{display:grid;grid-template-columns:minmax(220px,.7fr) 1.6fr;gap:8px 48px;padding:34px 0;border-top:1px solid var(--line)}.hub .sv h2{margin:0 0 6px}.sv ul{list-style:none;margin:0;padding:0}.sv li+li{border-top:1px solid var(--line)}.sv li a{display:block;padding:16px 0;text-decoration:none;color:var(--mut)}.sv li:first-child a{padding-top:4px}.sv li b{display:block;color:var(--ink);font-size:1.15rem}.sv li a:hover b{color:var(--blue-d);text-decoration:underline;text-underline-offset:4px}@media(max-width:760px){.sv{grid-template-columns:1fr;padding:26px 0}.sv li:first-child a{padding-top:12px}}
.lista{list-style:none!important;margin:0!important;padding:0!important}.lista li{margin:0!important}.lista li+li{border-top:1px solid var(--line)}.lista a{display:grid;gap:3px;padding:15px 0;text-decoration:none;color:var(--mut);font-size:.92rem;line-height:1.5}.lista b{color:var(--ink);font-size:1.08rem;line-height:1.35}.lista a:hover b{color:var(--blue-d);text-decoration:underline;text-underline-offset:4px}.sv .lista a{display:grid}.sv .lista b{font-size:1.05rem}.hub .sv h2{line-height:1.25}.sv .lista li:first-child a{padding-top:4px}.lista small{font-size:.82rem;color:var(--soft)}
.pasa{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:26px 0 44px}.pasa a{display:block;padding:22px 24px;border-radius:18px;background:#fff;border:1px solid var(--line);text-decoration:none;color:var(--mut);transition:border-color .2s,box-shadow .2s}.pasa a:hover{border-color:var(--blue);box-shadow:0 18px 40px -26px rgba(29,78,216,.6)}.pasa b{display:block;color:var(--ink);font-size:1.22rem;line-height:1.3;margin-bottom:5px}.pasa span{color:var(--blue-d);font-weight:700;font-size:.95rem}
.resumen{margin:0 0 1.7em;padding:20px 24px;border-radius:18px;background:#fff;border:1px solid #BFDBFE;box-shadow:0 18px 40px -30px rgba(29,78,216,.55);color:var(--ink2)}.resumen .note-t{display:block;font-size:1.08rem;margin-bottom:6px;color:var(--ink)}.resumen p{margin:0}
.toc-m{display:none;margin:0 0 1.7em;border:1px solid var(--line);border-radius:14px;background:#fff}.toc-m summary{list-style:none;cursor:pointer;padding:13px 18px;font-weight:700;color:var(--ink);display:flex;justify-content:space-between;gap:12px}.toc-m summary::-webkit-details-marker{display:none}.toc-m summary:after{content:"+";color:var(--orange);font-size:1.3rem;line-height:1.2}.toc-m[open] summary:after{content:"–"}.toc-m ol{margin:0;padding:0 18px 14px 38px;font-size:.95rem}.toc-m li{margin:0}.toc-m a{display:block;padding:7px 0;color:var(--mut);text-decoration:none;line-height:1.4}@media(max-width:1020px){.toc-m{display:block}}
.pasos3{margin:0 0 20px;padding-left:1.25em;color:#DBEAFE}.pasos3 li{margin:.25em 0}.pasos3 li::marker{color:#FDBA74;font-weight:800}.cta .wa{color:#fff;font-weight:600;font-size:.95rem;text-underline-offset:4px}.cta .wa:hover{color:#FDBA74}
.author img{flex:0 0 60px;width:60px;height:60px;border-radius:50%}
@media(max-width:640px){article h2{font-size:1.42rem;margin:1.9em 0 .5em}article h3{margin:1.5em 0 .35em}.wrap{padding-bottom:44px}.hub{padding-bottom:44px}.hub h2{margin-top:1.7em}.cta{padding:24px 22px;margin:2em 0;border-radius:18px}.cta .btn{width:100%;text-align:center;justify-content:center}.meta{gap:2px 12px;font-size:.8rem}.pasa{grid-template-columns:1fr;gap:12px;margin:20px 0 34px}.pasa a{padding:17px 18px}.pasa b{font-size:1.12rem}.author{padding:18px;gap:14px;margin-top:2em}.more{margin-top:2em}.resumen{padding:17px 18px}.sv .lista a span{display:none}}
.hub{max-width:1180px;margin:0 auto;padding:16px 20px 70px}
.hub h2{font-size:1.5rem;color:var(--ink);letter-spacing:-.015em;margin:2.2em 0 .3em}.hub .sub{color:var(--mut);margin:0 0 16px}
.faq details{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 18px;margin:10px 0}
.faq summary{cursor:pointer;font-weight:800;color:var(--ink);list-style:none;display:flex;justify-content:space-between;gap:12px}
.faq summary::-webkit-details-marker{display:none}.faq summary:after{content:"+";color:var(--orange);font-size:1.3rem;line-height:1}
.faq details[open] summary:after{content:"–"}.faq details p{margin:10px 0 0;color:var(--mut)}
.ft{background:#0B1226;color:#CBD5E1;padding:46px 20px 26px;margin-top:20px;font-size:.9rem}
.ft-in{max-width:1180px;margin:0 auto;display:grid;grid-template-columns:1.4fr repeat(3,1fr);gap:30px}.ft-in.sin-guias{grid-template-columns:1.6fr 1fr 1fr}
@media(max-width:820px){.ft-in,.ft-in.sin-guias{grid-template-columns:repeat(2,minmax(0,1fr))}.ft-in.sin-guias>div:first-child{grid-column:1/-1}}@media(max-width:460px){.ft-in{grid-template-columns:minmax(0,1fr)}.ft-in.sin-guias{gap:26px 18px}}.ft a{overflow-wrap:anywhere}@media(pointer:coarse){.ft a{padding:11px 0;margin:0}}
.ft h3{color:#fff;margin:0 0 10px;font-size:.82rem}.ft a{display:block;color:#CBD5E1;text-decoration:none;margin:6px 0}.ft a:hover{color:#FDBA74}
.ft .brand{color:#fff}.ft p{margin:10px 0 0;color:#94A3B8;max-width:300px;line-height:1.55}
.ft-b{max-width:1180px;margin:30px auto 0;padding-top:18px;border-top:1px solid #1E293B;display:flex;flex-wrap:wrap;gap:8px 20px;justify-content:space-between;color:#94A3B8;font-size:.82rem}.ft-b a{display:inline;margin:0}
.sticky{position:fixed;left:0;right:0;bottom:0;z-index:60;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));background:rgba(255,255,255,.94);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-top:1px solid var(--line);display:none;transform:translateY(110%);transition:transform .3s ease}
.sticky.on{transform:none}.sticky .btn{width:100%}
@media(max-width:1020px){.sticky{display:block}}
#ck{position:fixed;left:12px;right:12px;bottom:12px;z-index:90;max-width:560px;margin:0 auto;background:#0F172A;color:#E2E8F0;border-radius:16px;padding:16px 18px;font-size:.86rem;line-height:1.5;box-shadow:0 26px 60px -20px rgba(0,0,0,.6);display:none}
#ck b{color:#fff}#ck .r{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}#ck button{cursor:pointer;border:0;border-radius:10px;padding:9px 16px;font-weight:700;font-family:inherit}
#ck .ok{background:linear-gradient(135deg,var(--blue),var(--orange));color:#fff}#ck .no{background:#1E293B;color:#E2E8F0}#ck a{color:#93C5FD}
.calc{background:#fff;border:1px solid var(--line);border-radius:22px;padding:26px;box-shadow:0 30px 60px -36px rgba(59,130,246,.6)}
.calc-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
.calc label{display:block;font-weight:700;color:var(--ink);font-size:.86rem;margin-bottom:6px}.calc small{display:block;color:var(--soft);font-weight:500;margin-top:4px;font-size:.78rem}
.calc input[type=number]{width:100%;padding:12px 14px;border:1px solid #CBD5E1;border-radius:12px;font:inherit;font-size:1rem;background:#F8FAFC}
.calc input[type=range]{width:100%;accent-color:var(--orange)}
.res{margin-top:22px;padding:22px;border-radius:18px;background:linear-gradient(135deg,#0B1226,#1D4ED8 65%,#EA580C);color:#fff}
.res .big{font-size:clamp(2rem,6vw,3rem);font-weight:800;line-height:1.1;letter-spacing:-.02em}
.res .g3{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-top:16px}.res .g3 div{background:rgba(255,255,255,.1);border-radius:12px;padding:12px 14px}
.res .g3 b{display:block;font-size:1.25rem}.res .g3 span{font-size:.78rem;color:#BFDBFE}.res p.n{font-size:.78rem;color:#BFDBFE;margin:14px 0 0}
.case-hero{background:linear-gradient(135deg,#0B1226,#1D4ED8 60%,#EA580C);color:#fff;padding:44px 20px 52px;position:relative;overflow:hidden}
.case-hero:after{content:"";position:absolute;right:-80px;top:-90px;width:280px;height:280px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.18),transparent 70%);pointer-events:none}
.case-hero-in{max-width:820px;margin:0 auto;position:relative}
.case-brand{display:flex;align-items:center;gap:12px;margin-bottom:20px}
.case-brand img{width:40px;height:40px;border-radius:50%;background:#fff;padding:4px}
.case-brand span{font-size:.76rem;font-weight:800;color:#FDBA74}
.case-hero h1{color:#fff;margin:0 0 14px;font-size:clamp(1.9rem,4.4vw,2.85rem);line-height:1.13;letter-spacing:-.025em;font-weight:800}
.case-hero .lead{color:#DBEAFE;font-size:1.1rem;margin:0 0 20px;max-width:640px}
.case-client{font-size:.92rem;color:#fff;font-weight:700;margin:0 0 16px}
.case-chips{display:flex;flex-wrap:wrap;gap:6px 18px}
.case-chip{font-size:.9rem;font-weight:700;color:#fff}.case-chip::before{content:"✓ ";opacity:.7}
.chat-mock{margin:1.6em 0;padding:18px 18px 8px;background:#E9EDF3;border-radius:18px;display:flex;flex-direction:column;gap:10px}
.chat-mock .cm-row{display:flex;gap:8px;align-items:flex-end}
.chat-mock .cm-row.out{flex-direction:row-reverse}
.chat-mock .cm-av{width:28px;height:28px;border-radius:50%;flex:0 0 auto;display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:800;color:#fff}
.chat-mock .cm-av.in{background:var(--soft)}
.chat-mock .cm-av.out{background:linear-gradient(135deg,var(--blue),var(--orange))}
.chat-mock .cm-bub{max-width:78%;padding:10px 14px;border-radius:16px;font-size:.92rem;line-height:1.45;box-shadow:0 6px 16px -10px rgba(15,23,42,.3)}
.chat-mock .cm-bub.in{background:#fff;color:var(--ink2);border-bottom-left-radius:4px}
.chat-mock .cm-bub.out{background:var(--blue);color:#fff;border-bottom-right-radius:4px}
.chat-mock .cm-tag{display:block;font-size:.68rem;color:#94A3B8;margin:2px 0 10px;text-align:center}
.js-reveal .reveal-io{opacity:0;transform:translateY(16px);transition:opacity .6s ease,transform .6s cubic-bezier(.22,1,.36,1)}
.js-reveal .reveal-io.is-visible{opacity:1;transform:none}
.case-cover-wrap{max-width:1000px;margin:-26px auto 8px;padding:0 20px;position:relative;z-index:2}
.case-cover{margin:0}.case-cover img{display:block;width:100%;height:auto;border-radius:20px;border:1px solid rgba(255,255,255,.14);box-shadow:0 34px 64px -30px rgba(15,23,42,.65)}
.cfig{margin:1.8em 0;background:#0B1226;border-radius:18px;padding:14px;box-shadow:0 22px 44px -26px rgba(15,23,42,.55)}
.cfig img{display:block;width:100%;height:auto;border-radius:12px}
.cfig figcaption{color:#94A3B8;font-size:.82rem;margin:10px 4px 2px;line-height:1.5}
.cfig-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}.cfig-row figure{margin:0}
.cfig.phones{max-width:600px;margin-left:auto;margin-right:auto}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:12px;margin:1.6em 0}
.kpis div{background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px 14px;text-align:center}
.kpis b{display:block;font-size:1.7rem;line-height:1.1;color:var(--blue-d);font-weight:800;letter-spacing:-.02em}
.kpis span{display:block;font-size:.8rem;color:var(--mut);margin-top:6px;line-height:1.35}
.swatches{display:flex;flex-wrap:wrap;gap:10px;margin:1.4em 0}
.swatches span{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid var(--line);border-radius:12px;padding:8px 14px 8px 8px;font-size:.84rem;font-weight:700;color:var(--ink2)}
.swatches i{width:30px;height:30px;border-radius:9px;display:inline-block;border:1px solid rgba(15,23,42,.14)}
.swatches small{color:var(--soft);font-weight:600;margin-left:2px}
@media(max-width:560px){.cfig-row{gap:8px}.cfig{padding:10px}.case-cover-wrap{padding:0 12px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}.js-reveal .reveal-io{opacity:1!important;transform:none!important}}
`;

const SCRIPT = `
(function(){
  var ck=document.getElementById('ck');
  try{var v=localStorage.getItem('priv_ok');if(v===null&&ck){setTimeout(function(){ck.style.display='block'},900)}}catch(e){}
  function set(v){try{localStorage.setItem('priv_ok',v)}catch(e){}if(ck)ck.style.display='none';if(typeof gtag==='function')gtag('consent','update',{analytics_storage:v==='1'?'granted':'denied'})}
  var a=document.getElementById('ck-ok'),n=document.getElementById('ck-no');
  if(a)a.onclick=function(){set('1')};if(n)n.onclick=function(){set('0')};
  document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-cta]');if(t&&location.pathname.indexOf('/blog/')===0&&location.pathname.length>6){try{sessionStorage.setItem('lead_title',document.querySelector('h1').textContent.trim())}catch(x){}}if(t&&typeof gtag==='function')gtag('event','cta_click',{cta_position:t.getAttribute('data-cta'),page_path:location.pathname})});
  var st=document.getElementById('sticky');
  if(st){var on=function(){st.classList.toggle('on',window.scrollY>520)};window.addEventListener('scroll',on,{passive:true});on()}
  var rv=document.querySelectorAll('.reveal-io');
  if(rv.length&&'IntersectionObserver' in window){
    document.documentElement.classList.add('js-reveal');
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-visible');io.unobserve(e.target)}})},{threshold:.15});
    rv.forEach(function(el){io.observe(el)});
  }
})();
`;

// ───────────────────────── plantillas ─────────────────────────
const ctaUrl = (slug, sector, cluster, pos) => {
  const q = new URLSearchParams();
  if (sector) q.set('sector', sector);
  q.set('fuente', slug || 'web');
  return '/contacto/?' + q.toString().replace(/&/g, '&amp;') + '#contacto';
};

function head({ title, desc, url, ogImage, jsonld = [], noindex = false, type = 'website' }) {
  const canon = SITE + url;
  const img = SITE + (ogImage || '/og-image.jpg?v=14');
  return `<!DOCTYPE html>
<html lang="es"><head>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}var po=false;try{po=localStorage.getItem('priv_ok')==='1'}catch(e){}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:po?'granted':'denied'});gtag('js',new Date());gtag('config','G-H3Y3WFCTL6');(function(){var d=0;function g(){if(d)return;d=1;var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-H3Y3WFCTL6';document.head.appendChild(s)}
var gaT,gaC=function(){if(d)return;clearTimeout(gaT);gaT=setTimeout(function(){(window.requestIdleCallback||setTimeout)(g,{timeout:2000})},1800)};['pointerdown','keydown','scroll','touchstart'].forEach(function(e){addEventListener(e,gaC,{passive:true})});
addEventListener('load',function(){if(!gaT)gaT=setTimeout(function(){(window.requestIdleCallback||setTimeout)(g,{timeout:2000})},7000);setTimeout(g,15000)})})();</script>
<meta charset="UTF-8"><link rel="icon" href="/favicon.ico?v=7" sizes="any"><link rel="icon" type="image/png" sizes="48x48" href="/favicon-48.png?v=7"><link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png?v=7"><link rel="icon" type="image/svg+xml" href="/favicon.svg?v=8"><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canon}">
<meta name="robots" content="${noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large,max-snippet:-1'}">
<meta name="author" content="${esc(site.author.name)}">
<link rel="alternate" type="application/rss+xml" title="Blog de ${esc(site.name)}" href="/blog/feed.xml">
<meta property="og:type" content="${type}"><meta property="og:site_name" content="${esc(site.name)}"><meta property="og:locale" content="es_ES">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}">
<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">
<style>@font-face{font-family:'Archivo';font-style:normal;font-weight:400 800;font-stretch:100% 125%;font-display:swap;src:url(/fonts/archivo-latin-v2.woff2) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}address{font-style:normal;margin:0}</style><link rel="preload" as="font" type="font/woff2" crossorigin href="/fonts/archivo-latin-v2.woff2">
<style>${CSS}</style>
${/^\/blog\//.test(url) ? '' : `<style id="cab-css">${CAB_CSS}</style>`}<style id="barra-color">${BARRA_CSS}</style>
<style id="sx">${fs.readFileSync(path.join(ROOT, 'tools/scroll.css'), 'utf8')}</style>
<script id="sxjs">${fs.readFileSync(path.join(ROOT, 'tools/scroll.js'), 'utf8')}</script>
${jsonld.concat(jsonld.some((j) => j['@type'] === 'Organization') ? [] : [orgLd()]).map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}${/datePublished|dateModified/.test(JSON.stringify(jsonld)) ? '' : `<meta property="article:modified_time" content="${TODAY}T09:00:00+01:00">`}<link rel="alternate" type="text/markdown" href="${url}index.md">
</head>`;
}

// menú del móvil: el HTML y los estilos se leen de la landing, para que haya una sola versión
const LANDING = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const trozo = (a, b) => { const i = LANDING.indexOf(a), j = LANDING.indexOf(b, i); if (i < 0 || j < 0) throw new Error('no encuentro en la landing: ' + a); return LANDING.slice(i, j); };
const MNAV = trozo('<div class="mnav" id="mnav"', '<main>').trim();
const BARRA_CSS = fs.readFileSync(path.join(ROOT, 'tools/barra.css'), 'utf8').trim();
const CAB_CSS = trozo('.mobile-menu-toggle{display:none', '</style>').trim() + '\n' + trozo('/* ── MENU MOVIL ── */', '/* ── TRANSICION ENTRE SECCIONES') + fs.readFileSync(path.join(ROOT, 'tools/cabecera.css'), 'utf8');
const MENU_JS = `<script id="mnjs">${fs.readFileSync(path.join(ROOT, 'tools/menu.js'), 'utf8')}</script>`;
const ACCESOS = [['/servicios/', 'Servicios'], ['/servicios/webs-para-empresas/', 'Diseño web'], ['/servicios/posicionamiento-web/', 'Posicionamiento'], ['/automatizacion/', 'Automatización'], ['/casos/', 'Casos de éxito'], ['/como-trabajamos/', 'Cómo trabajamos'], ['/sobre-nosotros/', 'Nosotros']];
// cabecera de la agencia: la misma barra y el mismo menú que la landing
const cabecera = (url = '') => {
  const aqui = (t) => (url ? t.replaceAll(`<a href="${url}"`, `<a href="${url}" aria-current="page"`) : t);
  const menu = MNAV.replace('href="#hero"', 'href="/"').replace('href="#contacto"', `data-cta="menu" href="${ctaUrl('menu', '', '', 'menu')}"`);
  if (/href="#/.test(menu)) throw new Error('el menú de la landing tiene anclas que no existen en otras páginas');
  return `<header class="hd hd-ag"><div class="hd-in">
<a class="brand" href="/" aria-label="O.N.E Agency, inicio"><img src="/logo-one2-blanco.png" width="172" height="30" alt="O.N.E Agency" decoding="async" style="width:clamp(128px,40vw,172px);height:auto;border-radius:0;max-width:100%"></a>
<nav class="nav" aria-label="Principal">
${aqui(ACCESOS.map(([u, n]) => `<a href="${u}"${u === '/casos/' ? ' class="n-g2"' : ''}>${n}</a>`).join(''))}
<a class="btn" data-cta="header" href="${ctaUrl('header', '', '', 'header')}">Hablar con un experto</a>
</nav><button class="mobile-menu-toggle" id="menu-toggle" type="button" aria-label="Abrir menú" aria-controls="mnav" aria-expanded="false"><span></span><span></span><span></span></button></div></header>
<!--mnav-->${aqui(menu)}${MENU_JS}<!--/mnav-->`;
};
const header = (url) => `${ENTRADA}<a class="skip" href="#main">Saltar al contenido</a>
${cabecera(url)}`;

// El blog tiene su propia cabecera: solo sus temas y el diagnóstico. A la agencia se llega por los botones, el logo y el pie.
const TEMAS = { 'automatizacion-ia': 'Automatización', 'chatbots-whatsapp': 'WhatsApp', sectores: 'Por sectores', 'administracion-facturacion': 'Administración', 'coste-roi': 'Costes', 'ia-empresas': 'ChatGPT e IA', 'herramientas-n8n': 'n8n' };
const blogHeader = (actual = '') => {
  const temas = Object.entries(TEMAS).map(([id, n]) => { if (!site.clusters.some((c) => c.id === id)) throw new Error('tema desconocido: ' + id); return `<a href="/blog/${id}/"${id === actual ? ' class="n-on" aria-current="true"' : ''}>${n}</a>`; }).join('');
  return `<a class="skip" href="#main">Saltar al contenido</a>
<header class="hd hd-blog"><div class="hd-in">
<span class="brand"><a class="brand" href="/" aria-label="O.N.E Agency, inicio"><picture><source media="(max-width:600px)" srcset="/logo.png?v=2"><img src="/logo-one2-blanco.png" width="172" height="30" alt="O.N.E Agency" decoding="async" style="width:clamp(128px,40vw,172px);height:auto;border-radius:0;max-width:100%"></picture></a><a class="b-blog" href="/blog/">Blog</a></span>
<nav class="nav" aria-label="Temas del blog">
${temas}
<a class="btn btn-sm" data-cta="header" href="${ctaUrl('header', '', '', 'header')}">Diagnóstico gratuito</a>
</nav><details class="mm"><summary aria-label="Menú"><i></i></summary><nav aria-label="Menú del blog"><a href="/blog/">Todas las guías</a>${temas}</nav></details></div></header>`;
};

// animación al pulsar un acceso del menú: misma versión en todas las páginas de la agencia
const accesosJs = `<script id="ntv">${fs.readFileSync(path.join(ROOT, 'tools/accesos.js'), 'utf8')}</script>`;
// va al principio del body: si se llega desde el menú, tapa la página desde el primer pintado y se funde
const ENTRADA = `<style id="nt-css">${fs.readFileSync(path.join(ROOT, 'tools/accesos.css'), 'utf8')}</style><script id="nt-in">${fs.readFileSync(path.join(ROOT, 'tools/entrada.js'), 'utf8')}</script>${accesosJs}<style id="fl-css">.en-pausa,.en-pausa::before,.en-pausa::after{animation-play-state:paused!important}</style><script id="fluido">${fs.readFileSync(path.join(ROOT, 'tools/fluido.js'), 'utf8')}</script>`;
/* asistente (sustituye al botón de WhatsApp): el mismo archivo en todas las páginas */
const ponChat = (t) => t.replace(/<script src="\/chat\.js" defer><\/script>/g, '').replace(/<\/body>/, () => '<script src="/chat.js" defer></script></body>');
const ponEntrada = (t) => t.replace(/<style id="nt-css">[\s\S]*?<\/style>(?:<script id="nt-in">[\s\S]*?<\/script>)?|<script id="ntv">[\s\S]*?<\/script>|<style id="fl-css">[\s\S]*?<\/style>|<script id="fluido">[\s\S]*?<\/script>/g, '').replace('<body>', () => `<body>${ENTRADA}`);
// las guías solo salen en el pie del blog; en las páginas de la agencia hay un único enlace
const footer = (blog = false) => `<footer class="ft"><div class="ft-in${blog ? '' : ' sin-guias'}">
<div><a class="brand" href="/"><img src="/logo-one2-blanco.png" width="172" height="30" alt="O.N.E Agency" loading="lazy" style="width:clamp(128px,40vw,172px);height:auto;border-radius:0;max-width:100%"></a><p>Diseño web, posicionamiento y automatización para empresas de toda España.</p></div>
${blog ? `<div><h3>Guías</h3>${site.clusters.map((c) => `<a href="/blog/${c.id}/">${esc(c.name)}</a>`).join('')}<a href="/blog/">Todas las guías</a></div>` : ''}
<div><h3>Servicios</h3><a href="/servicios/">Todos los servicios</a><a href="/servicios/webs-para-empresas/">Diseño web para empresas</a><a href="/servicios/posicionamiento-web/">Posicionamiento web</a><a href="/servicios/automatizacion-con-ia/">Automatización con IA</a><a href="/servicios/chatbots-whatsapp/">Chatbots y WhatsApp</a><a href="/servicios/apps-para-empresas/">Apps para empresas</a><a href="/soluciones-para-instaladores/">Para instaladores</a><a href="/servicios/automatizacion-ia-cordoba/">Automatización IA en Córdoba</a><a href="/servicios/chatbots-whatsapp-cordoba/">Chatbots WhatsApp en Córdoba</a><a href="/servicios/diseno-web-cordoba/">Diseño web en Córdoba</a><a href="/recursos/calculadora-ahorro-automatizacion/">Calculadora de ahorro</a><a href="/recursos/calculadora-coste-herramientas-ia/">Calculadora de costes de IA</a>
        <a href="https://coverlyst.com/" target="_blank" rel="noopener">Coverlyst: guías de precios de IA</a></div>
<div><h3>Empresa</h3><a href="/">Inicio</a><a href="/sobre-nosotros/">Nosotros</a><a href="/como-trabajamos/">Cómo trabajamos</a><a href="/casos/">Casos de éxito</a><a href="/preguntas-frecuentes/">Preguntas frecuentes</a>${blog ? '' : '<a href="/blog/">Guías y consejos</a>'}<a href="/contacto/">Contacto</a><a href="${ctaUrl('footer', '', '', 'footer')}">Diagnóstico gratuito</a><address><a href="mailto:oneagencywebsia@gmail.com">oneagencywebsia<wbr>@gmail.com</a></address></div>
</div><div class="ft-b"><span>© ${new Date().getFullYear()} O.N.E Agency. Todos los derechos reservados.</span><span><a href="/privacidad/">Política de privacidad y cookies</a> · <a href="/blog/feed.xml">RSS</a></span></div></footer>
<div id="ck" role="dialog" aria-label="Aviso de cookies"><b>Cookies</b><br>Usamos cookies para mejorar la web, solo si las aceptas. <a href="/privacidad/">Política de privacidad y cookies</a>
<div class="r"><button class="ok" id="ck-ok" type="button">Aceptar</button><button class="no" id="ck-no" type="button">Rechazar</button></div></div>
<script>${SCRIPT}</script></body></html>`;

const orgRef = { '@id': SITE + '/#organization' };
const orgLd = () => ({ '@context': 'https://schema.org', '@type': 'Organization', '@id': SITE + '/#organization', name: site.name, url: SITE + '/', logo: SITE + '/logo.png', email: 'oneagencywebsia@gmail.com', telephone: '+34684787701', address: { '@type': 'PostalAddress', addressLocality: 'Santaella', addressRegion: 'Córdoba', postalCode: '14546', addressCountry: 'ES' }, founder: [{ '@type': 'Person', name: site.author.name, url: site.author.url }, { '@type': 'Person', name: 'Telmo Gutiérrez', jobTitle: 'Cofundador' }], sameAs: [...site.author.sameAs.filter((u) => u.includes('linkedin')), 'https://www.instagram.com/one.agency.es'] });
const personLd = () => ({ '@type': 'Person', '@id': SITE + '/sobre-nosotros/#angel', name: site.author.name, url: site.author.url, jobTitle: site.author.role, sameAs: site.author.sameAs, worksFor: orgRef });
const breadcrumbLd = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: SITE + it[1] })),
});
const crumbsHtml = (items) => `<nav class="crumbs" aria-label="Migas de pan">${items.map((it, i) => (i === items.length - 1 ? `<span>${esc(it[0])}</span>` : `<a href="${it[1]}">${esc(it[0])}</a><i>›</i>`)).join('')}</nav>`;

function ctaBox(cluster, slug, sector, pos, variant = 'full') {
  const c = cluster === 'web-seo' ? { cta: site.ctaWeb } : cluster === 'apps' ? { cta: site.ctaApps } : clusterById[cluster] || site.clusters[0];
  const u = ctaUrl(slug, sector, cluster, pos);
  const art = articleBySlug[slug];
  if (variant === 'mini') {
    return `<div class="cta mini"><span class="k">Diagnóstico gratuito</span><h3>${esc(art ? art.fm.ctaTitle : c.cta.title)}</h3><p>${esc(art ? art.fm.ctaText : c.cta.text)}</p><div class="row"><a class="btn" data-cta="${pos}" href="${u}">Reservar diagnóstico gratuito</a></div></div>`;
  }
  if (art) {
    const wa = 'https://wa.me/34684787701?text=' + encodeURIComponent(`Hola, vengo de la guía «${art.fm.title}» y tengo una duda: `);
    return `<div class="cta"><h2>${esc(c.cta.title)}</h2><p>Lo vemos contigo en el diagnóstico gratuito. Así funciona:</p><ol class="pasos3"><li>Nos dejas tus datos.</li><li>Eliges día y hora.</li><li>Hablamos 30 minutos y te decimos por dónde empezar, sin compromiso.</li></ol><div class="row"><a class="btn" data-cta="${pos}" href="${u}">Elegir día y hora</a><a class="wa" data-cta="whatsapp" href="${wa}" target="_blank" rel="noopener">Solo tengo una duda: WhatsApp</a></div></div>`;
  }
  return `<div class="cta"><span class="k">Diagnóstico gratuito · 30 minutos</span><h2>${esc(c.cta.title)}</h2><p>${esc(c.cta.text)} Sin compromiso.</p><div class="row"><a class="btn" data-cta="${pos}" href="${u}">Reservar diagnóstico gratuito</a><small>Respondemos en menos de 24 h</small></div></div>`;
}

function resourceBox() {
  return `<aside class="note note-tip"><strong class="note-t">Calcula tu ahorro en 1 minuto</strong><p>Con nuestra <a href="/recursos/calculadora-ahorro-automatizacion/">calculadora de ahorro por automatización</a> puedes estimar cuántas horas y cuánto dinero al año te devolvería automatizar tus tareas repetitivas.</p></aside>`;
}

function renderFaq(faq) {
  if (!faq.length) return '';
  return `<div class="faq">${faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>`;
}

function extractFaq(blocks) {
  const faq = [];
  let inFaq = false, cur = null;
  for (const b of blocks) {
    if (b.t === 'h2') { inFaq = /preguntas frecuentes/i.test(b.text); cur = null; continue; }
    if (!inFaq) continue;
    if (b.t === 'h3') { cur = { q: b.text, a: '' }; faq.push(cur); }
    else if (cur && b.t === 'p') cur.a += (cur.a ? ' ' : '') + stripTags(b.html).replace(/\s+/g, ' ').trim();
    // bodyWithCtas sustituye la sección FAQ entera por renderFaq(): lo que no sea párrafo se pierde
    else warn(`FAQ${cur ? ` "${cur.q}"` : ''}: bloque "${b.t}" descartado (en las respuestas FAQ solo se publican párrafos)`);
  }
  return faq;
}

function bodyWithCtas(page, cluster) {
  const blocks = page.blocks;
  const h2s = blocks.filter((b) => b.t === 'h2' && !/preguntas frecuentes/i.test(b.text));
  const isPillar = page.fm.type === 'pillar';
  const out = [];
  let h2n = 0, faqStarted = false, skipFaq = false;
  for (const b of blocks) {
    if (b.t === 'h2') {
      if (/preguntas frecuentes/i.test(b.text)) {
        faqStarted = true;
        out.push(b.html);
        out.push('@@FAQ@@');
        skipFaq = true;
        continue;
      }
      skipFaq = false;
      h2n++;
      if (h2n === 3 && page.kind === 'article') out.push(ctaBox(cluster, page.slug, page.fm.sector, 'inline', 'mini'));
      if (page.kind === 'article' && isPillar && h2n === Math.max(6, Math.ceil(h2s.length * 0.65))) out.push(resourceBox());
    }
    if (skipFaq) continue;
    out.push(b.html);
  }
  return out.join('\n');
}

function articlePage(a) {
  const c = clusterById[a.fm.cluster];
  const faq = extractFaq(a.blocks);
  const h2s = a.blocks.filter((b) => b.t === 'h2');
  const seoTitle = a.fm.seoTitle || `${a.fm.title} | ${site.name}`;
  const desc = a.fm.description;
  const url = a.url;
  const og = `${url}og.jpg`;
  const mins = Math.max(3, Math.round(a.words / 200));
  const isPillar = a.fm.type === 'pillar';
  const corto = a.blocks.find((b) => b.t === 'note' && /<strong class="note-t">En 30 segundos/.test(b.html));
  const resumen = corto ? corto.html.replace('class="note note-tip"', 'class="resumen"') : '';
  let body = bodyWithCtas({ ...a, blocks: a.blocks.filter((b) => b !== corto) }, a.fm.cluster).replace('@@FAQ@@', renderFaq(faq));
  const tocM = h2s.length >= 4 ? `<details class="toc-m"><summary>Ir a lo que me interesa</summary><ol>${h2s.map((h) => `<li><a href="#${h.id}">${esc(h.text.replace(/^\d+\.\s+/, ''))}</a></li>`).join('')}</ol></details>` : '';
  const toc = h2s.length >= 4 ? `<nav class="toc" aria-label="Índice"><b>En este artículo</b><ol>${h2s.map((h) => `<li><a href="#${h.id}">${esc(h.text.replace(/^\d+\.\s+/, ''))}</a></li>`).join('')}</ol></nav>` : '';
  const related = articles.filter((x) => x.fm.cluster === a.fm.cluster && x.slug !== a.slug).sort((x, y) => (x.fm.type === 'pillar' ? -1 : 1) - (y.fm.type === 'pillar' ? -1 : 1)).slice(0, 3);
  const others = articles.filter((x) => x.fm.cluster !== a.fm.cluster && x.fm.type === 'pillar').slice(0, 4 - related.length);
  const more = [...related, ...others].slice(0, 4);
  const moreHtml = more.length ? `<section class="more"><h2>Qué puedes mirar ahora</h2><ul class="lista">${servicioFila(a.fm.servicio)}<li><a href="/casos/automatizacion-empresa-electricidad-ia/"><b>Un caso real: la app de una empresa de electricidad</b><span>Cómo pasó de apuntar los partes a mano a registrarlos desde el móvil.</span></a></li>${more.map(filaHtml).join('')}</ul></section>` : '';
  const crumbItems = [['Inicio', '/'], ['Blog', '/blog/'], [c.name, `/blog/${c.id}/`], [a.fm.title, url]];
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Article', headline: a.fm.title, description: desc,
      image: [SITE + og], datePublished: a.date, dateModified: a.modified, inLanguage: 'es-ES',
      mainEntityOfPage: { '@type': 'WebPage', '@id': SITE + url },
      author: personLd(), publisher: { '@type': 'Organization', name: site.name, '@id': SITE + '/#organization', logo: { '@type': 'ImageObject', url: SITE + '/logo.png' } },
      articleSection: c.name, wordCount: a.words,
    },
    breadcrumbLd(crumbItems),
  ];
  if (faq.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });

  const sideCta = `<div class="sc"><b>${esc(a.fm.ctaTitle)}</b><p>${esc(a.fm.ctaText)}</p><a class="btn" data-cta="sidebar" href="${ctaUrl(a.slug, a.fm.sector, a.fm.cluster, 'sidebar')}">Diagnóstico gratuito</a><small>30 minutos · sin compromiso</small></div>`;
  const html = `${head({ title: seoTitle, desc, url, ogImage: og, jsonld: ld, type: 'article' })}<body>${blogHeader(a.fm.cluster)}
${crumbsHtml(crumbItems)}
<div class="wrap" id="main" role="main"><article>
<a class="kick" href="/blog/${c.id}/">${esc(c.name)}</a>
<h1>${esc(a.fm.title)}</h1>
<p class="lead">${esc(a.fm.lead || desc)}</p>
<div class="meta"><img src="/media/equipo/angel-carrillo.webp" alt="" width="30" height="30" style="border-radius:50%" decoding="async"><span>Por <a href="${site.author.url}" rel="author">${esc(site.author.name)}</a></span><span>Actualizado el ${fmtDate(a.modified)}</span><span>${mins} min de lectura</span></div>
${resumen}
${tocM}
${body}
${ctaBox(a.fm.cluster, a.slug, a.fm.sector, 'final')}
<div class="author"><img src="/media/equipo/angel-carrillo.webp" alt="Ángel Carrillo" width="60" height="60" loading="lazy" decoding="async"><div><b>${esc(site.author.name)}</b> · ${esc(site.author.role)}<p>${esc(site.author.bio)}</p><p><a href="/sobre-nosotros/">Sobre el autor</a> · <a href="/casos/">Casos reales</a> · <a href="/contacto/">Contacto</a></p></div></div>
${moreHtml}
</article><aside class="side">${toc}${sideCta}</aside></div>
<div class="sticky" id="sticky"><a class="btn" data-cta="sticky" href="${ctaUrl(a.slug, a.fm.sector, a.fm.cluster, 'sticky')}">Reservar diagnóstico gratuito</a></div>
${footer(true)}`;
  return html;
}

function caseCardHtml(cs) {
  return `<a class="card" href="${cs.url}"><span class="tag p">Caso de éxito</span><span class="t">${esc(cs.fm.title)}</span><span class="d">${esc(cs.fm.description)}</span><span class="m">${esc(cs.fm.client)}</span></a>`;
}

function casesHubPage() {
  const url = '/casos/';
  const ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Casos de éxito', description: 'Proyectos reales de automatización con IA, diseño web y marca que hemos construido para negocios y proyectos de Córdoba y toda España.', url: SITE + url, inLanguage: 'es-ES' },
    breadcrumbLd([['Inicio', '/'], ['Casos de éxito', url]]),
  ];
  const caso = (slug) => { const c = cases.find((x) => x.slug === slug); if (!c) throw new Error('caso no encontrado: ' + slug); return c; };
  const fz = caso('marca-y-web-de-pesca-fishzone'), ce = caso('automatizacion-empresa-electricidad-ia');
  const bloque = (c, titulo, texto) => `<section class="lp-s lp-caso"><div class="lp-in"><a class="v${c.fm.cover ? '' : ' logo'}" href="${c.url}" aria-hidden="true" tabindex="-1"><img src="${esc(c.fm.cover || c.fm.clientLogo)}" alt="" width="${c.fm.cover ? 1600 : 512}" height="${c.fm.cover ? 900 : 512}" loading="lazy" decoding="async"></a><div class="lp-c"><h2>${titulo}</h2><h3 style="margin-top:0"><a href="${c.url}">${esc(c.fm.title)}</a></h3><p>${texto}</p><p><a class="btn" href="${c.url}">Ver el caso de ${esc(c.fm.clientName)}</a></p></div></div></section>`;
  const otros = cases.filter((c) => c !== fz && c !== ce);
  return `${head({ title: 'Casos de éxito: IA, webs y marcas reales | O.N.E Agency', desc: 'Casos reales de O.N.E Agency: automatización con IA, diseño web y creación de marca para negocios y proyectos de Córdoba y toda España, con resultados medibles.', url, jsonld: ld }).replace('</head>', `<style id="lp-css">${LP_CSS}</style></head>`)}<body>${header('/casos/')}
<main class="lp" id="main">
${hero({ migas: crumbsHtml([['Inicio', '/'], ['Casos de éxito', url]]), h1: acentuar('Casos de éxito en diseño web, marca e IA', 'diseño web, marca e IA'), lead: 'Nada de maquetas ni demos: son proyectos que ya funcionan, desde sistemas de automatización con IA hasta marcas y webs completas. Qué necesitaban, qué construimos y qué resultado tienen hoy.', botones: `<a class="btn" data-cta="hero" href="${ctaUrl('casos-hub', '', 'sectores', 'hero')}">Reservar diagnóstico gratuito</a><a class="btn btn-ghost" href="/como-trabajamos/">Cómo trabajamos</a>` })}
${bloque(fz, 'Caso de diseño web y posicionamiento', 'FishZone empezó sin nombre ni web. Trabajamos la marca, la web y los contenidos a la vez, para que Google entendiera desde el principio de qué trata. Si buscas algo parecido, mira el <a href="/servicios/webs-para-empresas/">diseño web para empresas</a> y el <a href="/servicios/posicionamiento-web/">posicionamiento web en Google</a>.')}
${bloque(ce, 'Caso de app a medida y automatización con IA', 'Instalaciones Eléctricas Carrillo apuntaba los partes a mano. Ahora el equipo los registra desde el móvil y el jefe recibe un resumen cada tarde. Es la unión de dos servicios: <a href="/servicios/apps-para-empresas/">apps a medida</a> y <a href="/servicios/automatizacion-con-ia/">automatización con IA</a>.')}
${otros.length ? `<section class="lp-s lp-anc"><div class="lp-in"><div class="lp-h"><h2>Más proyectos</h2></div><div class="grid">${otros.map(caseCardHtml).join('')}</div></div></section>` : ''}
<section class="lp-s"><div class="lp-in"><div class="lp-h"><h2>Qué encontrarás en cada caso</h2></div><div class="lp-c"><p>El punto de partida, lo que construimos y por qué lo hicimos así. También lo que no hicimos. Los dos proyectos son de Córdoba, pero resuelven problemas que tiene cualquier empresa.</p></div></div></section>
${cierre(ctaBox('sectores', 'casos-hub', '', 'hub'))}
</main>${stickyHtml('casos-hub', 'sectores')}${footer()}`;
}

function filaHtml(a) {
  const mins = Math.max(3, Math.round(a.words / 200));
  return `<li><a href="${a.url}"><b>${esc(a.fm.title)}</b><span>${esc(a.fm.description)}</span><small>${a.fm.type === 'pillar' ? 'Guía completa, ' : ''}${mins} min</small></a></li>`;
}

function servicioFila(u) {
  const S = { '/servicios/automatizacion-con-ia/': ['Automatización con IA para tu empresa', 'Qué hacemos, cómo lo hacemos y qué puedes esperar.'], '/servicios/chatbots-whatsapp/': ['Un chatbot de WhatsApp para tu negocio', 'Qué incluye, qué límites tiene y qué necesitas para empezar.'], '/servicios/apps-para-empresas/': ['Una app a medida para tu equipo', 'Partes, clientes y avisos en el móvil, con tu marca.'] }[u];
  if (!S) throw new Error('servicio desconocido: ' + u);
  return `<li><a href="${u}"><b>${S[0]}</b><span>${S[1]}</span></a></li>`;
}

const stickyHtml = (slug, cluster) => `<div class="sticky" id="sticky"><a class="btn" data-cta="sticky" href="${ctaUrl(slug, '', cluster, 'sticky')}">Reservar diagnóstico gratuito</a></div>`;

function cardHtml(a) {
  const c = clusterById[a.fm.cluster];
  const mins = Math.max(3, Math.round(a.words / 200));
  return `<a class="card" href="${a.url}"><span class="tag ${a.fm.type === 'pillar' ? 'p' : ''}">${a.fm.type === 'pillar' ? 'Guía completa' : esc(c.name)}</span><span class="t">${esc(a.fm.title)}</span><span class="d">${esc(a.fm.description)}</span><span class="m">${mins} min de lectura</span></a>`;
}

function hubPage() {
  const url = '/blog/';
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Blog', name: `Blog de ${site.name}`, url: SITE + url, inLanguage: 'es-ES', publisher: { '@type': 'Organization', name: site.name, '@id': SITE + '/#organization' } },
    breadcrumbLd([['Inicio', '/'], ['Blog', url]]),
  ];
  return `${head({ title: 'Blog de automatización con IA para empresas | O.N.E Agency', desc: 'Guías prácticas de automatización con IA para pymes y empresas de España: chatbots, WhatsApp, n8n, facturación, costes y casos por sector.', url, jsonld: ld })}<body>${blogHeader()}
${crumbsHtml([['Inicio', '/'], ['Blog', url]])}
<main class="hub" id="main"><span class="kick">Blog</span><h1>Automatización con IA para empresas, explicada con ejemplos</h1>
<p class="lead" style="max-width:760px">Guías prácticas para pymes y negocios de toda España: qué automatizar, cómo hacerlo, cuánto cuesta y qué resultados esperar. Escritas por quien construye estos sistemas cada semana.</p>
<h2>¿Qué te pasa hoy?</h2>
<div class="pasa">
<a href="/blog/chatbot-whatsapp-empresas/"><b>No doy abasto con el WhatsApp</b><span>Cómo funciona un chatbot</span></a>
<a href="/blog/automatizar-facturacion-y-administracion/"><b>Se me va la semana en papeleo</b><span>Cómo automatizar la administración</span></a>
<a href="/blog/que-procesos-automatizar-primero/"><b>Quiero automatizar y no sé por dónde empezar</b><span>Cómo elegir la primera tarea</span></a>
<a href="/blog/cuanto-cuesta-automatizar-una-empresa/"><b>Me interesa, pero no sé cuánto cuesta</b><span>De qué depende el precio</span></a>
</div>
${site.clusters.map((c) => {
    const list = articles.filter((a) => a.fm.cluster === c.id).sort((x, y) => (x.fm.type === 'pillar' ? -1 : 1) - (y.fm.type === 'pillar' ? -1 : 1));
    if (!list.length) return '';
    return `<section class="sv"><div><h2><a href="/blog/${c.id}/" style="color:inherit;text-decoration:none">${esc(c.name)}</a></h2><p class="sub">${esc(c.desc)}</p></div><ul class="lista">${list.map(filaHtml).join('')}</ul></section>`;
  }).join('')}
${cases.length ? `<section class="sv"><div><h2>Casos de éxito</h2><p class="sub">Dos proyectos reales que ya funcionan. <a href="/casos/">Ver los casos</a></p></div><ul class="lista">${cases.map((cs) => `<li><a href="${cs.url}"><b>${esc(cs.fm.title)}</b><span>${esc(cs.fm.description)}</span></a></li>`).join('')}</ul></section>` : ''}
${ctaBox('automatizacion-ia', 'blog-hub', '', 'hub')}
</main>${stickyHtml('blog-hub', 'automatizacion-ia')}${footer(true)}`;
}

function clusterPage(c) {
  const url = `/blog/${c.id}/`;
  const list = articles.filter((a) => a.fm.cluster === c.id).sort((x, y) => (x.fm.type === 'pillar' ? -1 : 1) - (y.fm.type === 'pillar' ? -1 : 1) || x.fm.title.localeCompare(y.fm.title));
  const relatedCases = cases.filter((cs) => cs.fm.cluster === c.id);
  // Texto ampliado opcional del tema: content/clusters/<id>.md (se publica bajo las tarjetas)
  const bodyFile = path.join(ROOT, 'content/clusters', `${c.id}.md`);
  const blocks = fs.existsSync(bodyFile) ? parseBlocks(fs.readFileSync(bodyFile, 'utf8'), url) : [];
  const faq = extractFaq(blocks);
  const body = bodyWithCtas({ blocks, fm: {}, kind: 'cluster' }, c.id).replace('@@FAQ@@', renderFaq(faq));
  const ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: c.name, description: c.desc, url: SITE + url, inLanguage: 'es-ES', isPartOf: { '@type': 'Blog', '@id': SITE + '/blog/' } },
    breadcrumbLd([['Inicio', '/'], ['Blog', '/blog/'], [c.name, url]]),
  ];
  if (faq.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  return `${head({ title: c.seoTitle || `${c.name}: guías y artículos | O.N.E Agency`, desc: c.seoDesc || c.desc, url, jsonld: ld })}<body>${blogHeader(c.id)}
${crumbsHtml([['Inicio', '/'], ['Blog', '/blog/'], [c.name, url]])}
<main class="hub" id="main"><span class="kick">${esc(c.name)}</span><h1>${esc(c.name)}</h1><p class="lead" style="max-width:760px">${esc(c.desc)}</p>${c.intro ? `<p style="max-width:760px">${esc(c.intro)}</p>` : ''}
${body ? `<div style="max-width:820px">${body}</div>\n<h2>Todas las guías de ${esc(c.name)}</h2>` : ''}<ul class="lista" style="max-width:820px">${list.map(filaHtml).join('')}</ul>
${relatedCases.length ? `<h2>Casos de éxito de este tema</h2><p class="sub">Proyectos reales que ya funcionan.</p><div class="grid">${relatedCases.map(caseCardHtml).join('')}</div>` : ''}
${ctaBox(c.id, 'cluster-' + c.id, '', 'cluster')}
</main>${stickyHtml('cluster-' + c.id, c.id)}${footer(true)}`;
}

function casePage(p) {
  const url = p.url;
  const crumbs = [['Inicio', '/'], ['Casos de éxito', '/casos/'], [p.fm.title, url]];
  const faq = extractFaq(p.blocks);
  const cluster = p.fm.cluster || 'sectores';
  const body = bodyWithCtas(p, cluster).replace('@@FAQ@@', renderFaq(faq));
  const og = `${url}og.jpg`;
  const ld = [
    breadcrumbLd(crumbs),
    {
      '@context': 'https://schema.org', '@type': 'Article', headline: p.fm.title, description: p.fm.description,
      image: [SITE + og], datePublished: p.date, dateModified: p.modified, inLanguage: 'es-ES',
      mainEntityOfPage: { '@type': 'WebPage', '@id': SITE + url }, author: personLd(),
      publisher: { '@type': 'Organization', name: site.name, '@id': SITE + '/#organization', logo: { '@type': 'ImageObject', url: SITE + '/logo.png' } },
      about: { '@type': 'Organization', name: p.fm.client, address: p.fm.clientLocation, logo: p.fm.clientLogo ? SITE + p.fm.clientLogo : undefined }, articleSection: 'Casos de éxito',
    },
  ];
  if (faq.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  const chips = (p.fm.chips || '').split(',').map((s) => s.trim()).filter(Boolean);
  const seoTitle = p.fm.seoTitle || `${p.fm.title} | ${site.name}`;
  const sticky = `<div class="sticky" id="sticky"><a class="btn" data-cta="sticky" href="${ctaUrl(p.slug, p.fm.sector, cluster, 'sticky')}">Reservar diagnóstico gratuito</a></div>`;
  return `${head({ title: seoTitle, desc: p.fm.description, url, ogImage: og, jsonld: ld, type: 'article' })}<body>${header(url)}
${crumbsHtml(crumbs)}
<div class="case-hero reveal-io"><div class="case-hero-in">
<div class="case-brand"><img src="${esc(p.fm.clientLogo || '/logo.png')}" alt="" loading="lazy" width="40" height="40"><span>O.N.E Agency${p.fm.clientLogo ? ' × ' + esc(p.fm.clientName || '') : ''}</span></div>
<h1>${esc(p.fm.title)}</h1>
${p.fm.lead ? `<p class="lead">${esc(p.fm.lead)}</p>` : ''}
${p.fm.client ? `<p class="case-client">${esc(p.fm.client)}</p>` : ''}
${chips.length ? `<div class="case-chips">${chips.map((c) => `<span class="case-chip">${esc(c)}</span>`).join('')}</div>` : ''}
</div></div>
${p.fm.cover ? `<div class="case-cover-wrap"><figure class="case-cover"><img src="${esc(p.fm.cover)}" alt="${esc(p.fm.coverAlt || p.fm.title)}" width="1600" height="900" fetchpriority="high" decoding="async"></figure></div>` : ''}
<div class="wrap one" id="main" role="main"><article>
${body}
${ctaBox(cluster, p.slug, p.fm.sector, 'final')}
</article></div>${sticky}
${footer()}`;
}

// Página general de servicios: presenta la oferta y lleva a cada servicio
function servicesHubPage() {
  const url = '/servicios/';
  const grupos = [
    ['Para que te encuentren', 'Si el problema es que no te llegan clientes nuevos.', [
      ['/servicios/webs-para-empresas/', 'Diseño web para empresas', 'Una web a medida, y rápida, con el SEO de base ya hecho.'],
      ['/servicios/posicionamiento-web/', 'Posicionamiento web en Google', 'Trabajo mes a mes para que salgas cuando buscan lo que ofreces.']]],
    ['Para que nada se quede sin atender', 'Si los clientes ya llegan, pero no das abasto.', [
      ['/servicios/chatbots-whatsapp/', 'Chatbots de WhatsApp', 'Responden a cualquier hora, recogen los datos y avisan a una persona.'],
      ['/servicios/automatizacion-con-ia/', 'Automatización con IA', 'Facturas, presupuestos, avisos e informes que dejan de hacerse a mano.'],
      ['/servicios/apps-para-empresas/', 'Apps a medida para empresas', 'Partes, clientes y avisos en el móvil de tu equipo, con tu marca.']]],
    ['Servicios por zona y sector', 'La misma forma de trabajar, contada para tu caso.', [
      ['/servicios/diseno-web-cordoba/', 'Diseño web en Córdoba', 'Para negocios que quieren clientes de su zona.'],
      ['/servicios/automatizacion-ia-cordoba/', 'Automatización con IA en Córdoba', 'Para pymes de la provincia, desde Santaella.'],
      ['/servicios/chatbots-whatsapp-cordoba/', 'Chatbots de WhatsApp en Córdoba', 'Para comercios, clínicas y oficios de la provincia.'],
      ['/soluciones-para-instaladores/', 'Soluciones para instaladores', 'Web, presupuestos y partes para empresas de oficios.']]],
  ];
  const faq = [
    { q: '¿Por qué servicio debería empezar?', a: 'Si no te encuentran, por la web y el posicionamiento. Si te escriben más de lo que puedes atender, por un chatbot o una automatización. En el diagnóstico gratuito lo vemos con tu caso.' },
    { q: '¿Puedo contratar un solo servicio?', a: 'Sí. Cada servicio funciona por separado. Si más adelante necesitas otro, lo conectamos con lo que ya tienes.' },
    { q: '¿Cuánto cuestan vuestros servicios?', a: 'Depende del alcance. La web, las apps y las automatizaciones son un precio cerrado por proyecto; el posicionamiento es una cuota mensual. Lo sabes antes de empezar.' },
  ];
  const lista = grupos.flatMap((g) => g[2]);
  lista.forEach((x) => internalLinks.push({ from: url, to: x[0] }));
  const desc = 'Servicios digitales para empresas: diseño web, posicionamiento en Google, chatbots de WhatsApp, automatización con IA y apps. Elige según lo que necesitas.';
  const ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Servicios digitales para empresas', description: desc, url: SITE + url, inLanguage: 'es-ES', mainEntity: { '@type': 'ItemList', itemListElement: lista.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x[1], url: SITE + x[0] })) } },
    breadcrumbLd([['Inicio', '/'], ['Servicios', url]]),
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ];
  const foto = { '/servicios/webs-para-empresas/': 'panaderia', '/servicios/chatbots-whatsapp/': 'whatsapp', '/servicios/automatizacion-con-ia/': 'oficina' };
  const tarjeta = ([u, n, x]) => `<a class="lp-card" href="${u}"><div class="f">${foto[u] ? `<img src="/media/servicios/${foto[u]}.webp" alt="" width="1280" height="704" loading="lazy" decoding="async">` : DIBUJOS[u.split('/')[2]].replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"')}</div><div class="x"><b>${n}</b>${x}<em>Ver qué incluye</em></div></a>`;
  return `${head({ title: 'Servicios digitales para empresas | O.N.E Agency', desc, url, ogImage: url + 'og.jpg', jsonld: ld }).replace('</head>', `<style id="lp-css">${LP_CSS}</style></head>`)}<body>${header('/servicios/')}
<main class="lp" id="main">
${hero({ migas: crumbsHtml([['Inicio', '/'], ['Servicios', url]]), h1: acentuar('Servicios digitales para empresas', 'para empresas'), lead: 'No necesitas saber cómo se llama lo que te hace falta. Busca tu problema y entra: cada servicio tiene su página, con lo que incluye, lo que tarda y lo que no podemos prometerte.', botones: `<a class="btn" data-cta="hero" href="${ctaUrl('servicios-hub', '', 'web-seo', 'hero')}">Reservar diagnóstico gratuito</a><a class="btn btn-ghost" href="/casos/">Ver proyectos reales</a>` })}
${grupos.slice(0, 2).map(([g, d, l], i) => `<section class="lp-s lp-anc"><div class="lp-in"><div class="lp-h"><h2>${g}</h2><p class="lp-sub">${d}</p></div><div class="lp-cards${l.length === 3 ? ' tres' : ''}">${l.map(tarjeta).join('')}</div><p class="lp-nota">Imágenes ilustrativas${i ? '' : ', la foto está'} ${i ? 'generadas' : 'generada'} con IA.</p></div></section>`).join('\n')}
<section class="lp-s"><div class="lp-in"><div class="lp-h"><h2>${grupos[2][0]}</h2><p class="lp-sub">${grupos[2][1]}</p></div><div class="lp-c"><ul class="ligas">${grupos[2][2].map(([u, n, x]) => `<li><a href="${u}"><b>${n}</b>${x}</a></li>`).join('')}</ul></div></div></section>
<section class="lp-s"><div class="lp-in"><div class="lp-h"><h2>Cómo encajan entre sí</h2></div><div class="lp-c"><p>La web hace que te conozcan, el posicionamiento hace que te encuentren y la automatización hace que ningún contacto se enfríe. No tienes que contratarlo todo: empezamos por lo que más te frena y seguimos solo si funciona.</p><p>Puedes ver <a href="/casos/">proyectos reales</a>, <a href="/como-trabajamos/">cómo trabajamos</a> y <a href="/sobre-nosotros/">quiénes somos</a>.</p></div></div></section>
<section class="lp-s lp-faq"><div class="lp-in"><div class="lp-h"><h2>Preguntas frecuentes sobre los servicios</h2></div><div class="lp-c">${renderFaq(faq)}</div></div></section>
${cierre(ctaBox('web-seo', 'servicios-hub', '', 'hub'))}
</main>${stickyHtml('servicios-hub', 'web-seo')}${footer()}`;
}

function simplePage(p, { serviceLd = false } = {}) {
  const url = p.url;
  const crumbs = p.kind === 'service' ? [['Inicio', '/'], ['Servicios', '/servicios/'], [p.fm.title, url]]
    : p.kind === 'resource' ? [['Inicio', '/'], ['Recursos', url], [p.fm.title, url]]
    : [['Inicio', '/'], [p.fm.title, url]];
  if (p.kind === 'resource') crumbs.splice(1, 1);
  const faq = extractFaq(p.blocks);
  const cluster = p.fm.cluster || 'automatizacion-ia';
  let body = bodyWithCtas(p, cluster).replace('@@FAQ@@', renderFaq(faq));
  if (p.fm.script === 'calc') body = body.replace('<p>@@CALC@@</p>', CALC_HTML);
  const vis = p.kind === 'service' && visualsOf(p.slug);
  const ld = [breadcrumbLd(crumbs)];
  if (p.kind === 'service') {
    ld.push({
      '@context': 'https://schema.org', '@type': 'Service', ...(vis ? { image: SITE + vis.top.match(/\/media\/servicios\/[\w-]+\.webp/)[0] } : {}), name: p.fm.title, description: p.fm.description, url: SITE + url,
      provider: orgRef, areaServed: p.fm.areaServed ? [{ '@type': 'AdministrativeArea', name: p.fm.areaServed }, { '@type': 'AdministrativeArea', name: 'Andalucía' }] : { '@type': 'Country', name: 'España' }, serviceType: p.fm.serviceType || p.fm.title,
    });
  }
  if (p.kind === 'resource') ld.push({ '@context': 'https://schema.org', '@type': 'WebApplication', name: p.fm.title, description: p.fm.description, url: SITE + url, applicationCategory: 'BusinessApplication', operatingSystem: 'Web' });
  if (faq.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  const showCta = p.kind !== 'legal';
  const seoTitle = p.fm.seoTitle || `${p.fm.title} | ${site.name}`;
  const og = p.kind === 'legal' ? '/og-image.jpg' : `${url}og.jpg`;
  const sticky = showCta ? `<div class="sticky" id="sticky"><a class="btn" data-cta="sticky" href="${ctaUrl(p.slug, p.fm.sector, cluster, 'sticky')}">Reservar diagnóstico gratuito</a></div>` : '';
  if (p.kind === 'service') {
    const visual = vis ? vis.top.replace(/<style>[\s\S]*?<\/style>/, '') : DIBUJOS[p.slug] || '';
    return `${head({ title: seoTitle, desc: p.fm.description, url, ogImage: og, jsonld: ld }).replace('</head>', `<style id="lp-css">${LP_CSS}</style></head>`)}<body>${header(url)}
<main class="lp" id="main"><article>
${hero({ migas: crumbsHtml(crumbs), h1: acentuar(esc(p.fm.title), p.fm.acento), lead: esc(p.fm.lead || ''), visual, botones: `<a class="btn" data-cta="hero" href="${ctaUrl(p.slug, p.fm.sector, cluster, 'hero')}">Reservar diagnóstico gratuito</a><a class="btn btn-ghost" href="/casos/">Ver proyectos reales</a>` })}
${secciones(body, vis ? vis.mid : '')}
${cierre(ctaBox(cluster, p.slug, p.fm.sector, 'final'))}
</article></main>${sticky}
${footer()}`;
  }
  return `${head({ title: seoTitle, desc: p.fm.description, url, ogImage: og, jsonld: ld })}<body>${header(url)}
${p.kind === 'legal' ? '' : crumbsHtml(crumbs)}
<div class="wrap one" id="main" role="main"><article>
<h1>${esc(p.fm.title)}</h1>
${p.fm.lead ? `<p class="lead">${esc(p.fm.lead)}</p>` : ''}
${body}
${showCta ? ctaBox(cluster, p.slug, p.fm.sector, 'final') : ''}
</article></div>${sticky}
${footer()}`;
}

const CALC_HTML = `<div class="calc" id="calc"><div class="calc-g">
<div><label for="c-h">Horas por semana en tareas repetitivas<small>Por persona: copiar datos, responder lo mismo, informes, facturas…</small></label><input id="c-h" type="number" min="0" max="80" step="0.5" value="6"></div>
<div><label for="c-p">Personas que hacen esas tareas</label><input id="c-p" type="number" min="1" max="500" step="1" value="3"></div>
<div><label for="c-c">Coste por hora (€, con seguridad social)<small>Sueldo bruto anual + cotización empresa, dividido entre ~1.700 h</small></label><input id="c-c" type="number" min="5" max="200" step="1" value="18"></div>
<div><label for="c-a">Porcentaje realmente automatizable: <b id="c-av">60%</b><small>Sé conservador: casi nunca es el 100%</small></label><input id="c-a" type="range" min="10" max="90" step="5" value="60"></div>
<div><label for="c-i">Inversión estimada en automatizar (€)<small>Opcional: para calcular en cuántos meses se amortiza</small></label><input id="c-i" type="number" min="0" step="100" value="3000"></div>
</div>
<div class="res" aria-live="polite"><span style="font-size:.8rem;letter-spacing:.08em;text-transform:uppercase;color:#FDBA74;font-weight:800">Ahorro estimado al año</span><div class="big" id="r-y">—</div>
<div class="g3"><div><b id="r-h">—</b><span>horas liberadas al año</span></div><div><b id="r-m">—</b><span>ahorro al mes</span></div><div><b id="r-r">—</b><span>amortización</span></div></div>
<p class="n">Estimación orientativa: horas × personas × 46 semanas × % automatizable × coste/hora. No incluye costes de herramientas ni mantenimiento. Los resultados reales dependen de cada proceso.</p></div></div>
<script>(function(){var q=function(i){return document.getElementById(i)};function n(v){return isFinite(v)?v:0}
function f(x){return Math.round(x).toLocaleString('de-DE')}
function u(){var h=n(+q('c-h').value),p=n(+q('c-p').value),c=n(+q('c-c').value),a=n(+q('c-a').value)/100,i=n(+q('c-i').value);q('c-av').textContent=Math.round(a*100)+'%';
var hy=h*p*46*a,sy=hy*c;q('r-y').textContent=f(sy)+' €';q('r-h').textContent=f(hy)+' h';q('r-m').textContent=f(sy/12)+' €';
q('r-r').textContent=(i>0&&sy>0)?(i/(sy/12)<1?'< 1 mes':(Math.round(i/(sy/12)*10)/10).toLocaleString('de-DE')+' meses'):'—';
if(typeof gtag==='function'&&!u.s){u.s=1;gtag('event','calculator_use')}}
['c-h','c-p','c-c','c-a','c-i'].forEach(function(id){q(id).addEventListener('input',u)});u.s=0;u()})();</script>`;

function privacyPage(p) {
  return simplePage(p);
}

// ───────────────────────── generación ─────────────────────────
// Páginas escritas a mano que viven dentro de carpetas generadas: el rmrf de abajo las borraría.
// Se copian a una carpeta temporal y se restauran tras generar. Añade aquí cualquier página nueva hecha a mano.
const KEEP = ['recursos/calculadora-coste-herramientas-ia'];
const keepDir = fs.mkdtempSync(path.join(os.tmpdir(), 'one-keep-'));
for (const k of KEEP) { const src = path.join(ROOT, k); if (fs.existsSync(src)) fs.cpSync(src, path.join(keepDir, k), { recursive: true }); }
for (const d of OUT_DIRS) rmrf(path.join(ROOT, d));
for (const k of KEEP) { const src = path.join(keepDir, k); if (fs.existsSync(src)) fs.cpSync(src, path.join(ROOT, k), { recursive: true }); }
rmrf(keepDir);
const sitemap = [{ url: '/', lastmod: TODAY, cf: 'weekly', pr: '1.0' }];

for (const a of articles) {
  writeOut(`blog${a.url.slice(5)}index.html`, articlePage(a));
  sitemap.push({ url: a.url, lastmod: a.modified, cf: 'monthly', pr: a.fm.type === 'pillar' ? '0.9' : '0.7' });
  if (a.fm.description.length < 110 || a.fm.description.length > 165) warn(`${a.slug}: description ${a.fm.description.length} car.`);
  const st = a.fm.seoTitle || `${a.fm.title} | ${site.name}`;
  if (st.length > 66) warn(`${a.slug}: title ${st.length} car.`);
  const minWords = a.fm.type === 'pillar' ? 1500 : 800;
  if (a.words < minWords) warn(`${a.slug}: solo ${a.words} palabras (mín. ${minWords})`);
}
writeOut('blog/index.html', hubPage());
sitemap.push({ url: '/blog/', lastmod: TODAY, cf: 'daily', pr: '0.8' });
for (const c of site.clusters) {
  writeOut(`blog/${c.id}/index.html`, clusterPage(c));
  sitemap.push({ url: `/blog/${c.id}/`, lastmod: TODAY, cf: 'weekly', pr: '0.8' });
}
writeOut('servicios/index.html', servicesHubPage());
sitemap.push({ url: '/servicios/', lastmod: TODAY, cf: 'monthly', pr: '0.9' });
for (const s of services) {
  writeOut(`servicios/${s.slug}/index.html`, simplePage(s));
  sitemap.push({ url: s.url, lastmod: s.modified, cf: 'monthly', pr: '0.9', img: imagesOf(s.slug) });
}
sitemap.push({ url: '/soluciones-para-instaladores/', lastmod: TODAY, cf: 'monthly', pr: '0.9' });
sitemap.push({ url: '/automatizacion/', lastmod: TODAY, cf: 'monthly', pr: '0.9' });
sitemap.push({ url: '/como-trabajamos/', lastmod: TODAY, cf: 'monthly', pr: '0.8' });
sitemap.push({ url: '/preguntas-frecuentes/', lastmod: TODAY, cf: 'monthly', pr: '0.8' });
sitemap.push({ url: '/contacto/', lastmod: TODAY, cf: 'monthly', pr: '0.8' });
sitemap.push({ url: '/sobre-nosotros/', lastmod: TODAY, cf: 'monthly', pr: '0.8' });
sitemap.push({ url: '/recursos/calculadora-coste-herramientas-ia/', lastmod: TODAY, cf: 'monthly', pr: '0.8' });
for (const r of resources) {
  writeOut(`recursos/${r.slug}/index.html`, simplePage(r));
  sitemap.push({ url: r.url, lastmod: r.modified, cf: 'monthly', pr: '0.8' });
}
for (const cs of cases) {
  writeOut(`casos/${cs.slug}/index.html`, casePage(cs));
  sitemap.push({ url: cs.url, lastmod: cs.modified, cf: 'monthly', pr: '0.8' });
  if (cs.fm.description.length < 110 || cs.fm.description.length > 165) warn(`${cs.slug}: description ${cs.fm.description.length} car.`);
}
if (cases.length) {
  writeOut('casos/index.html', casesHubPage());
  sitemap.push({ url: '/casos/', lastmod: TODAY, cf: 'weekly', pr: '0.8' });
}
for (const l of legal) {
  if (l.slug === 'privacidad') {
    writeOut('privacidad/index.html', privacyPage({ ...l, url: '/privacidad/' }));
    sitemap.push({ url: '/privacidad/', lastmod: l.modified, cf: 'yearly', pr: '0.3' });
  }
}

// 404
writeOut('404.html', `${head({ title: 'Página no encontrada | O.N.E Agency', desc: 'La página que buscas no existe.', url: '/404.html', noindex: true })}<body>${header('')}
<main class="hub" id="main" style="text-align:center;padding-top:70px"><span class="kick">Error 404</span><h1>Esta página no existe</h1><p class="lead">Puede que el enlace haya cambiado. Prueba con estas guías o vuelve al inicio.</p>
<p><a class="btn" href="/">Ir al inicio</a> &nbsp; <a class="btn btn-ghost" href="/blog/">Ver el blog</a></p></main>${footer()}`);

// páginas a mano con la cabecera clara: mismo menú, pie y estilos del menú que las generadas
for (const f of ['sobre-nosotros', 'soluciones-para-instaladores', 'recursos/calculadora-coste-herramientas-ia']) {
  const p = path.join(ROOT, f, 'index.html');
  let t = fs.readFileSync(p, 'utf8');
  const menuCss = CSS.slice(CSS.indexOf('@media(min-width:1181px){.hd .hd-in'), CSS.indexOf('.crumbs{'));
  t = t.replace(/<header class="hd[^"]*">[\s\S]*?<\/header>(?:\s*<!--mnav-->[\s\S]*?<!--\/mnav-->)?/, () => cabecera(`/${f}/`))
    .replace(/<footer class="ft">[\s\S]*?<\/footer>/, () => footer().slice(0, footer().indexOf('</footer>') + 9))
    .replace(/\n?<style id="menu-css">[\s\S]*?<\/style>/, '')
    .replace('@media(max-width:780px){.nav a:not(.btn){display:none}.nav{gap:10px}.hd-in{gap:12px}.brand span.w{display:none}}', '')
    .replace(/\n?<style id="lp-css">[\s\S]*?<\/style>/, '')
    .replace('</head>', () => `<style id="menu-css">${menuCss}${CAB_CSS}</style>${t.includes('class="lp"') ? `<style id="lp-css">${LP_CSS}</style>` : ''}</head>`);
  fs.writeFileSync(p, ponChat(ponEntrada(t)));
}

// anchura y alineación: el bloque de la portada es el único original y aquí se copia
{
  const portada = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const ancho = ['ancho', 'limpio'].map((id) => portada.match(new RegExp(`<style id="${id}">[\\s\\S]*?</style>`))[0]).join('\n');
  for (const f of ['automatizacion', 'contacto', 'como-trabajamos', 'preguntas-frecuentes']) {
    const p = path.join(ROOT, f, 'index.html');
    const t = fs.readFileSync(p, 'utf8').replace(/<style id="(?:ancho|limpio)">[\s\S]*?<\/style>\r?\n?/g, '');
    fs.writeFileSync(p, t.replace('</head>', () => ancho + '\n</head>'));
  }
}

// efectos de scroll: la misma versión en todas las páginas hechas a mano
for (const f of ['.', 'automatizacion', 'contacto', 'como-trabajamos', 'preguntas-frecuentes', 'sobre-nosotros', 'soluciones-para-instaladores']) {
  const p = path.join(ROOT, f, 'index.html');
  const js = fs.readFileSync(path.join(ROOT, 'tools/scroll.js'), 'utf8');
  fs.writeFileSync(p, ponChat(ponEntrada(fs.readFileSync(p, 'utf8').replace(/<script id="sxjs">[\s\S]*?<\/script>/, () => `<script id="sxjs">${js}</script>`))));
}

// sitemap
writeOut('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sitemap.map((s) => `  <url>\n    <loc>${SITE}${s.url}</loc>${(s.img || []).map((i) => `<image:image><image:loc>${SITE}${i}</image:loc></image:image>`).join('')}\n    <lastmod>${s.lastmod}</lastmod>\n    <changefreq>${s.cf}</changefreq>\n    <priority>${s.pr}</priority>\n  </url>`).join('\n')}\n</urlset>\n`);


// llms.txt: índice para asistentes de IA, generado desde el contenido para que nunca quede desfasado
{
  const link = (u, t, d) => `- [${t}](${SITE}${u})${d ? ': ' + d : ''}`;
  const lines = [
    '# O.N.E Agency', '',
    '> Agencia de soluciones digitales de Santaella (Córdoba, España), fundada por Ángel Carrillo (CEO) con Telmo Gutiérrez como cofundador. Su servicio principal es el diseño web con posicionamiento en Google (SEO), en respuestas directas (AEO) y en asistentes de IA como ChatGPT, Gemini o Perplexity (GEO); además desarrolla automatizaciones con IA y chatbots de WhatsApp para pymes y empresas de oficios en Córdoba, Andalucía y toda España. Diagnóstico inicial gratuito.', '',
    '## Servicios',
    link('/servicios/', 'Todos los servicios', 'página general con cada servicio y cuándo conviene.'),
    ...[...services].sort((a, b) => (b.url.includes('webs-para-empresas') - a.url.includes('webs-para-empresas'))).map((s) => link(s.url, s.fm.title, s.fm.lead ? s.fm.lead.split('. ')[0].replace(/\.$/, '') + '.' : '')),
    link('/soluciones-para-instaladores/', 'Soluciones para instaladores', 'web, presupuestos, documentación y captación para empresas de oficios.'), '',
    '## La agencia',
    link('/sobre-nosotros/', 'Nosotros', 'quiénes son Ángel Carrillo y Telmo Gutiérrez.'),
    link('/como-trabajamos/', 'Cómo trabajamos', 'proceso de diseño web en 4 pasos y qué recibe el cliente en cada uno.'),
    link('/preguntas-frecuentes/', 'Preguntas frecuentes', 'plazos, precios, propiedad de la web y soporte.'),
    link('/contacto/', 'Contacto', 'formulario y reserva del diagnóstico gratuito.'),
    link('/#ona', 'ONA, agente de IA', 'la inteligencia artificial de O.N.E Agency en la web: responde dudas, reserva el diagnóstico y deja cambiar o cancelar la cita.'), '',
    '## Casos reales',
    ...cases.map((c) => link(c.url, c.fm.title, c.fm.description)), '',
    '## Guías (blog)',
    link('/blog/', 'Blog', 'guías sobre costes, plazos, ROI, chatbots, n8n y automatización por sectores.'),
  ];
  for (const c of site.clusters) {
    lines.push('', `### ${c.name}`);
    articles.filter((a) => a.fm.cluster === c.id).sort((x, y) => (x.fm.type === 'pillar' ? -1 : 1) - (y.fm.type === 'pillar' ? -1 : 1) || x.fm.title.localeCompare(y.fm.title))
      .forEach((a) => lines.push(link(a.url, a.fm.title, a.fm.description)));
  }
  lines.push('', '## Herramientas', link('/recursos/calculadora-ahorro-automatizacion/', 'Calculadora de ahorro', 'estima el ahorro anual y la amortización de automatizar tareas repetitivas.'),
    '', '## Contacto', `- Web: ${SITE}/`, '- Email: oneagencywebsia@gmail.com', '- WhatsApp: +34 684 78 77 01', '- Ubicación: Santaella, Córdoba (España)', '');
  writeOut('llms.txt', lines.join('\n'));
}

// rss
const rssItems = [...articles].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)).slice(0, 30);
writeOut('blog/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n<title>Blog de ${esc(site.name)}</title><link>${SITE}/blog/</link><description>Guías de automatización con IA para empresas de España.</description><language>es-ES</language>\n<atom:link href="${SITE}/blog/feed.xml" rel="self" type="application/rss+xml"/>\n${rssItems.map((a) => `<item><title>${esc(a.fm.title)}</title><link>${SITE}${a.url}</link><guid>${SITE}${a.url}</guid><pubDate>${new Date(a.date + 'T09:00:00Z').toUTCString()}</pubDate><description>${esc(a.fm.description)}</description></item>`).join('\n')}\n</channel></rss>\n`);

// ───────────────────────── validación de enlaces internos ─────────────────────────
const known = new Set(sitemap.map((s) => s.url));
['/logo.png', '/og-image.jpg', '/blog/feed.xml'].forEach((u) => known.add(u));
let broken = 0;
for (const l of internalLinks) {
  const clean = l.to.split('#')[0].split('?')[0] || '/';
  if (!known.has(clean)) { broken++; warn(`Enlace roto en ${l.from} → ${l.to}`); }
}

// ───────────────────────── informe ─────────────────────────
console.log(`Artículos: ${articles.length} · Servicios: ${services.length} · Recursos: ${resources.length} · URLs en sitemap: ${sitemap.length}`);
console.log(`Palabras totales artículos: ${articles.reduce((s, a) => s + a.words, 0)}`);
if (warnings.length) { console.log(`\nAVISOS (${warnings.length}):`); warnings.forEach((w) => console.log(' · ' + w)); }
if (broken) { console.error(`\n${broken} enlaces internos rotos`); process.exit(1); }

// El rmrf de arriba borra las og.jpg de todas las páginas; sin este paso, todas las
// previsualizaciones sociales quedan rotas (ya pasó dos veces al olvidar og.py).
// En Windows "python3" puede ser el atajo de la Microsoft Store (sale con error sin ejecutar nada):
// se prueba el siguiente intérprete si falla el arranque O termina con código distinto de 0.
let og = null;
for (const py of ['python3', 'python', 'py']) {
  const r = spawnSync(py, [path.join(ROOT, 'tools/og.py')], { stdio: 'inherit' });
  if (!r.error && r.status === 0) { og = r; break; }
}
if (!og) {
  console.error('\nERROR: no se pudieron generar las imágenes OG (tools/og.py). No despliegues: las páginas apuntan a og.jpg que no existen.');
  process.exit(1);
}

// fotos y videos de content/media.json (tambien en paginas manuales)
{ const r = spawnSync(process.platform === 'win32' ? 'python' : 'python3', [path.join(ROOT, 'tools/apply_media.py')], { stdio: 'inherit' }); if (r.status !== 0) { console.error('ERROR: apply_media.py fallo'); process.exit(1); } }
// Menu unico con Blog e introducciones de temas (tools/cambios_telmo.py)
{ const r = spawnSync(process.platform === 'win32' ? 'python' : 'python3', [path.join(ROOT, 'tools/cambios_telmo.py')], { stdio: 'inherit' }); if (r.status !== 0) { console.error('ERROR: cambios_telmo.py fallo'); process.exit(1); } }
// Versiones Markdown para agentes de IA (index.md por página y llms-full.txt). Necesita: pip install beautifulsoup4 markdownify
{
  let md = null;
  for (const py of ['python3', 'python', 'py']) {
    const r = spawnSync(py, [path.join(ROOT, 'tools/build_md.py')], { stdio: 'inherit' });
    if (!r.error && r.status === 0) { md = r; break; }
  }
  if (!md) console.warn('\nAVISO: no se generaron las versiones Markdown (tools/build_md.py). Instala: pip install beautifulsoup4 markdownify');
}
console.log('\nBuild OK');

function visualsOf(slug) { return JSON.parse(fs.readFileSync(path.join(ROOT, 'content/visuals.json'), 'utf8'))[slug]; }
function imagesOf(slug) { const v = visualsOf(slug); return v ? (v.top + v.mid).match(/\/media\/(?:servicios|flujos)\/[\w-]+\.(?:webp|svg)/g) : []; }
