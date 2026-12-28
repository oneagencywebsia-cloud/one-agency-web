/* Videos de los accesos: la estrella de la marca dibuja cada seccion de un trazo, dentro de la orbita del logo.
   Se dibujan por codigo:  node tools/videos/accesos.mjs [nombre,nombre] [--fotos]
   Necesita Playwright (PW=ruta al paquete, EXE=chromium opcional) y ffmpeg. */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '../..');
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
const solo = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : null, fotos = process.argv.includes('--fotos');
const NOMBRES = ['servicios', 'web', 'auto', 'resultados', 'proceso', 'nosotros', 'faq', 'casos', 'contacto', 'blog'];

function pagina() {
  let W, H, x, c, logo, trazos, rellenos;
  const cl = k => Math.max(0, Math.min(1, k)), suave = k => 1 - Math.pow(1 - cl(k), 3), vaiven = k => { k = cl(k); return k * k * (3 - 2 * k); };
  const azar = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const AZUL = '#3B82F6', VIO = '#8B5CF6', NAR = '#F97316';
  /* cada seccion en una caja de 400x300: trazos (lo que dibuja la estrella) y rellenos (lo que se enciende despues) */
  const rr = (a, b, w, h, r) => `M${a + r},${b}H${a + w - r}Q${a + w},${b} ${a + w},${b + r}V${b + h - r}Q${a + w},${b + h} ${a + w - r},${b + h}H${a + r}Q${a},${b + h} ${a},${b + h - r}V${b + r}Q${a},${b} ${a + r},${b}Z`;
  const circ = (a, b, r) => `M${a},${b - r}a${r},${r} 0 1,1 -0.01,0Z`;
  const rueda = (cx, cy, r, n) => { let d = ''; for (let i = 0; i < n; i++) { const p = 6.2832 / n; [[-.3, 1], [-.16, 1.32], [.16, 1.32], [.3, 1], [.7, 1]].forEach((q, j) => d += (i || j ? 'L' : 'M') + (cx + Math.cos(i * p + q[0] * p) * r * q[1]).toFixed(1) + ',' + (cy + Math.sin(i * p + q[0] * p) * r * q[1]).toFixed(1)); } return d + 'Z'; };
  const D = {
    servicios: [[rr(68, 24, 118, 118, 26), rr(68, 160, 118, 118, 26), rr(214, 160, 118, 118, 26), 'M273,20Q273,83 336,83Q273,83 273,146Q273,83 210,83Q273,83 273,20Z'], [[rr(68, 24, 118, 118, 26), 0], [rr(68, 160, 118, 118, 26), 0], [rr(214, 160, 118, 118, 26), 0], ['M273,20Q273,83 336,83Q273,83 273,146Q273,83 210,83Q273,83 273,20Z', 1]]],
    web: [[rr(42, 34, 316, 232, 24), 'M42,92H358', rr(74, 128, 126, 104, 12), 'M230,142H326', 'M230,180H326', 'M230,218H292'], [[rr(74, 128, 126, 104, 12), 0], [circ(72, 63, 8) + circ(100, 63, 8) + circ(128, 63, 8), 2]]],
    auto: [[rueda(152, 176, 74, 9), circ(152, 176, 30), rueda(292, 90, 46, 8), circ(292, 90, 19)], [[rueda(152, 176, 74, 9) + circ(152, 176, 30), 0], [rueda(292, 90, 46, 8) + circ(292, 90, 19), 1]]],
    resultados: [[rr(52, 206, 56, 66, 10), rr(132, 166, 56, 106, 10), rr(212, 128, 56, 144, 10), rr(292, 74, 56, 198, 10), 'M46,156L138,104L200,128L300,34', 'M262,32L302,30L304,72'], [[rr(52, 206, 56, 66, 10), 0], [rr(132, 166, 56, 106, 10), 0], [rr(212, 128, 56, 144, 10), 0], [rr(292, 74, 56, 198, 10), 0]]],
    proceso: [['M34,150a166,92 0 1,0 332,0a166,92 0 1,0 -332,0Z', circ(34, 150, 24), circ(200, 58, 24), circ(366, 150, 24), circ(200, 242, 24), 'M200,100Q200,150 250,150Q200,150 200,200Q200,150 150,150Q200,150 200,100Z'], [[circ(34, 150, 24), 0], [circ(200, 58, 24), 0], [circ(366, 150, 24), 0], [circ(200, 242, 24), 0], ['M200,100Q200,150 250,150Q200,150 200,200Q200,150 150,150Q200,150 200,100Z', 1]]],
    nosotros: [[circ(128, 102, 46), 'M54,268V236C54,186 86,166 128,166C170,166 202,186 202,236V268Z', circ(280, 102, 46), 'M206,268M230,178C242,170 260,166 280,166C322,166 354,186 354,236V268H226'], [[circ(128, 102, 46), 0], ['M54,268V236C54,186 86,166 128,166C170,166 202,186 202,236V268Z', 0], [circ(280, 102, 46), 0]]],
    faq: [['M136,104C136,62 164,38 202,38C240,38 268,62 268,100C268,128 254,142 232,158C212,172 202,180 202,206', circ(202, 256, 17)], [[circ(202, 256, 17), 1]]],
    casos: [['M118,38H282C282,150 248,188 200,188C152,188 118,150 118,38Z', 'M118,64C62,58 64,140 146,142', 'M282,64C338,58 336,140 254,142', 'M200,188V232', rr(136, 232, 128, 40, 10)], [['M118,38H282C282,150 248,188 200,188C152,188 118,150 118,38Z', 0], [rr(136, 232, 128, 40, 10), 0]]],
    contacto: [['M108,38H292C332,38 354,62 354,102V166C354,206 332,230 292,230H192L98,278L112,230H108C68,230 46,206 46,166V102C46,62 68,38 108,38Z', circ(128, 134, 19), circ(200, 134, 19), circ(272, 134, 19)], [[circ(128, 134, 19), 2], [circ(200, 134, 19), 2], [circ(272, 134, 19), 1]]],
    blog: [['M200,74C160,42 100,40 46,60V246C100,228 160,232 200,262C240,232 300,228 354,246V60C300,40 240,42 200,74Z', 'M200,74V262', 'M80,108C110,100 140,102 166,114', 'M80,152C110,144 140,146 166,158', 'M234,114C260,102 290,100 320,108', 'M234,158C260,146 290,144 320,152'], [['M200,74C160,42 100,40 46,60V246C100,228 160,232 200,262Z', 0]]]
  };
  window.prepara = async (nombre, w, h, src) => {
    W = w; H = h; c = document.createElement('canvas'); c.width = W; c.height = H; x = c.getContext('2d');
    if (!logo) { logo = new Image(); logo.src = src; await logo.decode(); }
    const svg = 'http://www.w3.org/2000/svg';
    trazos = D[nombre][0].map(d => { const p = document.createElementNS(svg, 'path'); p.setAttribute('d', d); const l = p.getTotalLength(), n = Math.max(2, Math.ceil(l / 3)); return { p: new Path2D(d), l, pts: Array.from({ length: n + 1 }, (_, i) => { const q = p.getPointAtLength(l * i / n); return [q.x, q.y]; }) }; });
    rellenos = D[nombre][1].map(([d, t]) => ({ p: new Path2D(d), t }));
  };
  const estrella = (a, b, r, col, brillo) => { x.fillStyle = col; x.shadowColor = col; x.shadowBlur = brillo; x.beginPath(); x.moveTo(a, b - r); [[r, 0], [0, r], [-r, 0], [0, -r]].forEach(q => x.quadraticCurveTo(a, b, a + q[0], b + q[1])); x.fill(); x.shadowBlur = 0; };
  const degr = (a, b, w, h, al) => { const g = x.createLinearGradient(a, b, a + w, b + h); [['59,130,246', 0], ['139,92,246', .55], ['249,115,22', 1]].forEach(k => g.addColorStop(k[1], 'rgba(' + k[0] + ',' + al + ')')); return g; };
  window.cuadro = f => {
    /* un tercio mas rapido: el dibujo entero se ve antes de que cambie la pagina */
    const s = f / 30 * 1.35, cx = W / 2, cy = H * .5;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    /* el azul de la cabecera: noche, con su luz azul a un lado, violeta y naranja al otro */
    x.fillStyle = '#080F2E'; x.fillRect(0, 0, W, H);
    [[.12, .2, .55, '37,99,235', .45], [.82, .22, .45, '124,58,237', .38], [.92, .92, .45, '249,115,22', .24]].forEach(([a, b, r, col, al], i) => { const px = W * a + Math.sin(s * 1.4 + i * 2) * W * .02, g = x.createRadialGradient(px, H * b, 0, px, H * b, W * r); g.addColorStop(0, 'rgba(' + col + ',' + al * suave(s / .5) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); });
    for (let i = 0; i < 70; i++) { x.globalAlpha = suave(s / .6) * (.12 + .4 * azar(i)) * (.6 + .4 * Math.sin(s * 5 + i)); x.fillStyle = '#DCE6FF'; const t = azar(i + 9) > .85 ? 2.6 : 1.4; x.fillRect(azar(i + 1) * W, azar(i + 2) * H, t, t); }
    x.globalAlpha = 1;
    /* la orbita del logo: se cierra alrededor del dibujo y dos satelites la recorren */
    const RX = W * .29, RY = H * .34, GIRO = -.2, abre = vaiven(s / 1.2);
    const en = (a, k) => { const ex = Math.cos(a) * RX * k, ey = Math.sin(a) * RY * k; return [cx + ex * Math.cos(GIRO) - ey * Math.sin(GIRO), cy + ex * Math.sin(GIRO) + ey * Math.cos(GIRO)]; };
    const orbita = (desde, hasta, ancho, al, k) => { x.lineWidth = ancho; x.strokeStyle = degr(cx - RX, cy - RY, RX * 2, RY * 2, al); x.beginPath(); x.ellipse(cx, cy, RX * k, RY * k, GIRO, desde, hasta); x.stroke(); };
    if (abre > 0) { orbita(2.4, 2.4 + 6.283 * abre, H * .006, .9, 1); orbita(2.4, 2.4 + 6.283 * abre, H * .002, .35, 1.09);
      [[0, 1, 1], [3.14, 1.09, -.7]].forEach(([fase, k, v], i) => { const a = 2.4 + fase + s * 2.1 * v; for (let t = 14; t >= 0; t--) { const q = en(a - t * .035 * Math.sign(v), k), fr = 1 - t / 15; x.globalAlpha = fr * fr * suave((s - .3) / .5); x.fillStyle = i ? '#8B5CF6' : '#F97316'; x.beginPath(); x.arc(q[0], q[1], H * .008 * fr, 0, 7); x.fill(); } x.globalAlpha = 1; }); }
    /* el dibujo */
    const esc = H * .0016 * (1 + .04 * suave((s - 1) / .6));
    x.save(); x.translate(cx, cy + H * .005); x.scale(esc, esc); x.translate(-200, -153);
    const enciende = suave((s - 1.02) / .4);
    if (enciende > 0) rellenos.forEach(r => { x.globalAlpha = enciende; x.fillStyle = r.t === 1 ? NAR : r.t === 2 ? '#FFFFFF' : degr(40, 30, 320, 250, .85); x.fill(r.p, 'evenodd'); });
    x.globalAlpha = 1;
    const total = trazos.reduce((a, t) => a + t.l, 0); let van = total * vaiven((s - .12) / .98), punta = trazos[0].pts[0];
    x.lineCap = x.lineJoin = 'round'; x.lineWidth = 11; x.strokeStyle = degr(40, 30, 320, 250, 1); x.shadowColor = 'rgba(125,160,255,.8)'; x.shadowBlur = 20;
    for (const t of trazos) {
      if (van <= 0) break;
      if (van >= t.l) { x.stroke(t.p); punta = t.pts[t.pts.length - 1]; }
      else { const n = Math.max(1, Math.round((t.pts.length - 1) * van / t.l)); x.beginPath(); for (let i = 0; i <= n; i++) i ? x.lineTo(t.pts[i][0], t.pts[i][1]) : x.moveTo(t.pts[i][0], t.pts[i][1]); x.stroke(); punta = t.pts[n]; }
      van -= t.l;
    }
    x.shadowBlur = 0; x.restore();
    /* la estrella que dibuja: al terminar sube a su sitio, el mismo que en el logo, y destella */
    const px = cx + (punta[0] - 200) * esc, py = cy + H * .005 + (punta[1] - 153) * esc, vuela = vaiven((s - 1.1) / .35), sitio = en(-.95, 1);
    const ex = px + (sitio[0] - px) * vuela, ey = py + (sitio[1] - py) * vuela - Math.sin(vuela * Math.PI) * H * .08;
    const golpe = Math.max(0, 1 - Math.abs(s - 1.5) / .16);
    if (s > .1) estrella(ex, ey, H * (.03 + .032 * vuela + .022 * golpe), NAR, H * .06);
    if (s > 1.45) { const o = cl((s - 1.45) / .2); x.strokeStyle = 'rgba(249,115,22,' + (1 - o) * .8 + ')'; x.lineWidth = H * .004; x.beginPath(); x.arc(sitio[0], sitio[1], H * (.03 + .09 * o), 0, 7); x.stroke(); }
    /* el logo de la agencia, tal cual es */
    const lw = W * .21, lh = lw * logo.height / logo.width, ent = suave((s - .2) / .45);
    x.globalAlpha = ent; x.drawImage(logo, cx - lw / 2, H * .09 - lh / 2 - (1 - ent) * H * .03, lw, lh); x.globalAlpha = 1;
    return c.toDataURL('image/jpeg', .95).slice(23);
  };
}

const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(RAIZ, 'logo-one2-blanco.png')).toString('base64');
const nav = await chromium.launch({ executablePath: process.env.EXE || undefined });
const salida = path.join(RAIZ, 'media/nav'), muestras = path.join(AQUI, 'muestras');
if (fotos) fs.mkdirSync(muestras, { recursive: true });
const ff = (args, dentro) => new Promise((ok, mal) => { const p = spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] }); p.on('close', k => k ? mal(new Error('ffmpeg ' + k)) : ok()); p.stdin.on('error', mal); dentro(p.stdin); });
async function tanda(sufijo, W, H) {
  const g = await nav.newPage();
  await g.setContent('<body></body>'); await g.evaluate('(' + pagina.toString() + ')()');
  for (const n of solo || NOMBRES) {
    await g.evaluate(a => window.prepara(...a), [n, W, H, logo]);
    const toma = async f => Buffer.from(await g.evaluate(f => window.cuadro(f), f), 'base64');
    if (fotos) { for (const f of [10, 22, 34, 49]) fs.writeFileSync(path.join(muestras, n + sufijo + '_' + f + '.jpg'), await toma(f)); continue; }
    const lista = []; for (let f = 0; f < 50; f++) lista.push(await toma(f));
    await ff(['-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '27', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', path.join(salida, n + sufijo + '.mp4')], s => { lista.forEach(b => s.write(b)); s.end(); });
    /* portada (primer fotograma, sin salto al arrancar) y figura formada (cuando no hay video) */
    for (const [f, cola] of [[0, ''], [49, '-f']]) await ff(['-f', 'image2pipe', '-i', '-', '-c:v', 'libwebp', '-quality', '82', path.join(salida, n + sufijo + cola + '.webp')], s => s.end(lista[f]));
    console.log(n + sufijo, 'listo');
  }
  await g.close();
}
await Promise.all([tanda('', 1600, 880), tanda('-m', 960, 528)]);
await nav.close();
