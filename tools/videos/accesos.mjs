/* Videos de los accesos: el mismo lenguaje que la web (cintas, particulas que entran por los lados y estrella).
   Se dibujan por codigo, fotograma a fotograma:  node tools/videos/accesos.mjs [nombre,nombre] [--fotos]
   Necesita Playwright (PW=ruta al paquete) y ffmpeg. Con --fotos deja solo unas muestras en tools/videos/muestras. */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '../..');
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
const solo = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : null, fotos = process.argv.includes('--fotos');
const NOMBRES = ['servicios', 'web', 'auto', 'resultados', 'proceso', 'nosotros', 'faq', 'casos', 'contacto', 'blog'], OSCUROS = ['proceso', 'nosotros'];
/* las cintas son exactamente las del fondo de la web: se leen de modelo.js */
const js = fs.readFileSync(path.join(RAIZ, 'media/modelo/modelo.js'), 'utf8').replace(/\r\n/g, '\n');
const VS = eval(js.match(/var VS = ('.*?');\n/)[1]), FS = eval('[' + js.match(/var FS = \[\n([\s\S]*?)\]\.join\('\\n'\)/)[1] + ']').join('\n');

function pagina() {
  const F = 30, DUR = 50;
  let W, H, noche, gl, U, seda, c, x, granos;
  const azar = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
  const suave = k => { k = Math.max(0, Math.min(1, k)); return 1 - Math.pow(1 - k, 3); };
  const bolas = {};
  function bola(col) {
    const k = col.map(v => v & 248).join(',');
    if (!bolas[k]) {
      const q = k.split(',').map(Number), o = document.createElement('canvas'); o.width = o.height = 32; const y = o.getContext('2d');
      const t = (l, a) => 'rgba(' + q.map(v => Math.round(l > 0 ? v + (255 - v) * l : v * (1 + l))).join(',') + ',' + a + ')';
      const g = y.createRadialGradient(13, 12, 0, 16, 16, 16);
      g.addColorStop(0, t(.7, 1)); g.addColorStop(.45, t(.05, 1)); g.addColorStop(.8, t(-.1, .95)); g.addColorStop(1, t(-.1, 0));
      y.fillStyle = g; y.fillRect(0, 0, 32, 32); bolas[k] = o;
    }
    return bolas[k];
  }
  function estrella(y, cx, cy, r) {
    y.beginPath(); y.moveTo(cx, cy - r);
    [[r, 0], [0, r], [-r, 0], [0, -r]].forEach(q => y.quadraticCurveTo(cx, cy, cx + q[0], cy + q[1])); y.fill();
  }
  /* cada acceso, dibujado en una caja de 400x300; los granos toman el color de este dibujo */
  const DIBUJOS = {
    blog(y) { y.beginPath(); y.moveTo(194, 76); y.bezierCurveTo(150, 40, 90, 42, 46, 62); y.lineTo(46, 246); y.bezierCurveTo(94, 228, 150, 228, 194, 262); y.fill(); y.beginPath(); y.moveTo(206, 76); y.bezierCurveTo(250, 40, 310, 42, 354, 62); y.lineTo(354, 246); y.bezierCurveTo(306, 228, 250, 228, 206, 262); y.fill(); y.fillStyle = '#F97316'; estrella(y, 352, 44, 44); },
    servicios(y) { [[78, 28], [208, 28], [78, 158], [208, 158]].forEach((p, i) => { if (i === 1) return; y.beginPath(); y.roundRect(p[0], p[1], 114, 114, 26); y.fill(); }); y.fillStyle = '#F97316'; estrella(y, 265, 85, 74); },
    web(y) { y.lineWidth = 17; y.beginPath(); y.roundRect(42, 34, 316, 232, 26); y.stroke(); y.fillRect(42, 92, 316, 14); [78, 110, 142].forEach(a => { y.beginPath(); y.arc(a, 64, 10, 0, 7); y.fill(); }); y.beginPath(); y.roundRect(78, 134, 122, 98, 14); y.fill(); [140, 176, 212].forEach((a, i) => { y.beginPath(); y.roundRect(222, a, i === 2 ? 62 : 100, 18, 9); y.fill(); }); y.fillStyle = '#F97316'; estrella(y, 356, 42, 42); },
    /* los puntos se calculan en la caja, sin girar el lienzo: asi el degradado no se mueve con cada rueda */
    auto(y) { const rueda = (cx, cy, r, n, g) => { y.beginPath(); for (let i = 0; i < n; i++) { const paso = 6.2832 / n, a = i * paso + g; [[-.3, 1], [-.17, 1.3], [.17, 1.3], [.3, 1], [.5, 1]].forEach(q => y.lineTo(cx + Math.cos(a + q[0] * paso) * r * q[1], cy + Math.sin(a + q[0] * paso) * r * q[1])); } y.closePath(); y.moveTo(cx + r * .5, cy); y.arc(cx, cy, r * .5, 0, 6.2832); y.fill('evenodd'); }; rueda(150, 170, 84, 9, 0); y.fillStyle = '#F97316'; rueda(290, 90, 54, 8, .25); },
    resultados(y) { [[52, 70], [134, 118], [216, 166]].forEach(p => { y.beginPath(); y.roundRect(p[0], 270 - p[1], 58, p[1], 14); y.fill(); }); y.beginPath(); y.roundRect(298, 56, 58, 214, 14); y.fill(); y.strokeStyle = y.fillStyle = '#F97316'; y.lineWidth = 16; y.lineCap = y.lineJoin = 'round'; y.beginPath(); y.moveTo(46, 150); y.lineTo(140, 108); y.lineTo(196, 126); y.lineTo(270, 44); y.stroke(); estrella(y, 282, 34, 34); },
    /* Metodo Orbita: una orbita y sus cuatro fases */
    proceso(y) { y.lineWidth = 15; y.save(); y.translate(200, 150); y.rotate(-.22); y.beginPath(); y.ellipse(0, 0, 162, 92, 0, 0, 7); y.stroke(); [0, 1.57, 3.14, 4.71].forEach(a => { y.beginPath(); y.arc(Math.cos(a) * 162, Math.sin(a) * 92, 27, 0, 7); y.fill(); }); y.restore(); y.fillStyle = '#F97316'; estrella(y, 200, 150, 66); },
    nosotros(y) { const p = (cx, s) => { y.beginPath(); y.arc(cx, 104 + (1 - s) * 40, 48 * s, 0, 7); y.fill(); y.beginPath(); y.roundRect(cx - 74 * s, 168 + (1 - s) * 18, 148 * s, 104 * s + (1 - s) * 86, [74 * s, 74 * s, 16, 16]); y.fill(); }; p(122, 1); p(282, 1); y.fillStyle = '#F97316'; estrella(y, 202, 50, 46); },
    faq(y) { y.lineWidth = 42; y.lineCap = 'round'; y.beginPath(); y.arc(200, 100, 64, Math.PI * 1.02, Math.PI * 2.28); y.bezierCurveTo(232, 162, 200, 160, 200, 204); y.stroke(); y.fillStyle = '#F97316'; estrella(y, 200, 262, 38); },
    casos(y) { y.beginPath(); y.moveTo(118, 40); y.lineTo(282, 40); y.bezierCurveTo(282, 160, 244, 186, 200, 188); y.bezierCurveTo(156, 186, 118, 160, 118, 40); y.fill(); y.lineWidth = 17; [[118, 1], [282, -1]].forEach(p => { y.beginPath(); y.moveTo(p[0], 66); y.bezierCurveTo(p[0] - 68 * p[1], 62, p[0] - 56 * p[1], 140, p[0] + 26 * p[1], 140); y.stroke(); }); y.fillRect(186, 184, 28, 50); y.beginPath(); y.roundRect(134, 232, 132, 40, 10); y.fill(); y.fillStyle = '#F97316'; estrella(y, 200, 98, 50); },
    contacto(y) { y.beginPath(); y.roundRect(48, 40, 304, 190, 62); y.fill(); y.beginPath(); y.moveTo(110, 212); y.lineTo(86, 280); y.lineTo(186, 224); y.fill(); y.globalCompositeOperation = 'destination-out'; [128, 200, 272].forEach(a => { y.beginPath(); y.arc(a, 135, 24, 0, 7); y.fill(); }); y.globalCompositeOperation = 'source-over'; y.fillStyle = '#F97316'; estrella(y, 350, 46, 46); }
  };
  window.prepara = (nombre, w, h, osc, vs, fs) => {
    W = w; H = h; noche = osc;
    document.body.innerHTML = '';
    const fondo = document.createElement('canvas'); fondo.width = W; fondo.height = H;
    gl = fondo.getContext('webgl', { preserveDrawingBuffer: true }); seda = fondo;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    U = {}; ['t', 'asp', 'sc', 'noche', 'hp', 'abre', 'm', 'gota'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    c = document.createElement('canvas'); c.width = W; c.height = H; x = c.getContext('2d');
    /* granos: la caja del dibujo ocupa el centro, algo por encima para dejar sitio al titulo */
    const ancho = W * (W > 1500 ? .4 : .47), alto = ancho * .75, ox = (W - ancho) / 2, oy = H * .41 - alto / 2;
    const d = document.createElement('canvas'); d.width = Math.round(ancho); d.height = Math.round(alto);
    const y = d.getContext('2d', { willReadFrequently: true }); y.scale(ancho / 400, ancho / 400);
    const g = y.createLinearGradient(40, 0, 360, 300);
    (osc ? ['#BFD6FF', '#C9B8FF', '#FFD0AA'] : ['#0B1F51', '#2563EB', '#8B5CF6']).forEach((k, i) => g.addColorStop(i / 2, k));
    y.fillStyle = y.strokeStyle = g; DIBUJOS[nombre](y);
    const px = y.getImageData(0, 0, d.width, d.height).data, paso = ancho / 92; granos = []; let n = 0;
    for (let b = paso / 2; b < d.height; b += paso) for (let a = paso / 2; a < d.width; a += paso) {
      const i = ((b | 0) * d.width + (a | 0)) * 4; if (px[i + 3] < 128) continue;
      n++; const tx = ox + a, ty = oy + b, lado = tx < W / 2 ? -1 : 1;
      granos.push({ x: tx, y: ty, r: paso * (.52 + .2 * azar(n)), b: bola([px[i], px[i + 1], px[i + 2]]),
        ox: lado < 0 ? -20 - azar(n) * W * .24 : W + 20 + azar(n) * W * .24, oy: ty + (azar(n + 1) - .5) * H * .85,
        curva: (azar(n + 2) - .5) * H * .3, giro: H * (.04 + .09 * azar(n + 7)), ini: azar(n + 3) * .22 - .12, dur: .62 + azar(n + 4) * .34, a: azar(n + 5) * 6.28 });
    }
  };
  window.cuadro = f => {
    const s = f / F;
    gl.viewport(0, 0, W, H); gl.uniform1f(U.t, 6 + s * 2.2); gl.uniform1f(U.asp, W / H); gl.uniform1f(U.sc, .5 + suave(s / 1.6) * 1.3); gl.uniform1f(U.noche, noche ? 1 : 0); gl.uniform1f(U.hp, 0); gl.uniform1f(U.abre, 1);
    gl.uniform2f(U.m, -3, -3); const gotas = new Float32Array(30); for (let i = 0; i < 10; i++) gotas[i * 3 + 2] = -99; gl.uniform3fv(U.gota, gotas);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.drawImage(seda, 0, 0);
    /* claro suave detras del dibujo para que se lea sobre las cintas */
    const cy = H * .41, R = W * .34, luz = x.createRadialGradient(W / 2, cy, 0, W / 2, cy, R), col = noche ? '5,12,38' : '255,255,255', entra = suave(s / .7);
    luz.addColorStop(0, 'rgba(' + col + ',' + .9 * entra + ')'); luz.addColorStop(.5, 'rgba(' + col + ',' + .7 * entra + ')'); luz.addColorStop(1, 'rgba(' + col + ',0)');
    x.fillStyle = luz; x.fillRect(0, 0, W, H);
    const escala = 1 + .035 * suave((s - .6) / 1.1);
    x.save(); x.translate(W / 2, cy); x.scale(escala, escala); x.translate(-W / 2, -cy);
    const olaX = -W * .1 + (s - .8) / .75 * W * 1.2;
    for (const g of granos) {
      const k = (s - g.ini) / g.dur; if (k <= 0) continue;
      let gx, gy, r = g.r;
      if (k < 1) { const e = suave(k), rem = (1 - e) * g.giro, fase = e * 9 + g.a;
        gx = g.ox + (g.x - g.ox) * e + Math.cos(fase) * rem; gy = g.y + (g.oy - g.y) * (1 - e) + Math.sin(e * Math.PI) * g.curva + Math.sin(fase) * rem; r *= 1 + (1 - e) * .8;
        /* estela: se ve el camino de cada grano */
        x.globalAlpha = .22 * (1 - e); const e0 = suave(k - .07), r0 = (1 - e0) * g.giro, f0 = e0 * 9 + g.a;
        x.drawImage(g.b, g.ox + (g.x - g.ox) * e0 + Math.cos(f0) * r0 - r * .8, g.y + (g.oy - g.y) * (1 - e0) + Math.sin(e0 * Math.PI) * g.curva + Math.sin(f0) * r0 - r * .8, r * 1.6, r * 1.6);
        x.globalAlpha = Math.min(1, k * 3);
      } else {
        const ola = Math.max(0, 1 - Math.abs(g.x - olaX) / (W * .06));
        gx = g.x + Math.sin(s * 5 + g.y * .03 + g.x * .012) * H * .0014; gy = g.y + Math.cos(s * 4 + g.x * .02) * H * .0018 - ola * ola * H * .004; r *= 1 + ola * .35; x.globalAlpha = 1;
      }
      x.drawImage(g.b, gx - r, gy - r, r * 2, r * 2);
    }
    x.restore();
    /* motas y cometas en orbita, como alrededor del nombre en la portada */
    const sale = suave((s - .35) / .8);
    for (let m = 0; m < 90; m++) {
      const vel = (.5 + .9 * azar(m)) * (m % 3 ? 1 : -1), ang = azar(m + 2) * 6.29 + s * vel, lejos = .86 + .34 * azar(m + 4);
      for (let t = 0; t < 4; t++) {
        const an = ang - t * vel * .05, tm = H * (.003 + .007 * azar(m + 6)) * (1 - t * .2);
        x.globalAlpha = sale * (.6 - t * .14) * (.4 + .6 * azar(m + 8));
        const tono = [[59, 130, 246], [139, 92, 246], [249, 115, 22]][m % 3];
        x.drawImage(bola(tono), W / 2 + Math.cos(an) * W * .27 * lejos - tm / 2, cy + Math.sin(an) * H * .39 * lejos - tm / 2 + Math.cos(an) * H * .05, tm, tm);
      }
    }
    x.globalAlpha = 1;
    return c.toDataURL('image/jpeg', .95).slice(23);
  };
  window.DUR = DUR; window.F = F;
}

const nav = await chromium.launch({ executablePath: process.env.EXE || undefined, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const salida = path.join(RAIZ, 'media/nav'), muestras = path.join(AQUI, 'muestras');
if (fotos) fs.mkdirSync(muestras, { recursive: true });
const ff = (args, dentro) => new Promise((ok, mal) => { const p = spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: [dentro ? 'pipe' : 'ignore', 'inherit', 'inherit'] }); p.on('close', k => k ? mal(new Error('ffmpeg ' + k)) : ok()); if (dentro) dentro(p.stdin); });
async function tanda(sufijo, W, H) {
  const g = await nav.newPage();
  await g.setContent('<body></body>'); await g.evaluate('(' + pagina.toString() + ')()');
  for (const n of solo || NOMBRES) {
    await g.evaluate(a => window.prepara(...a), [n, W, H, OSCUROS.includes(n), VS, FS]);
    const toma = async f => Buffer.from(await g.evaluate(f => window.cuadro(f), f), 'base64');
    if (fotos) { for (const f of [0, 10, 18, 30, 49]) fs.writeFileSync(path.join(muestras, n + sufijo + '_' + String(f).padStart(2, '0') + '.jpg'), await toma(f)); continue; }
    const lista = []; for (let f = 0; f < 50; f++) lista.push(await toma(f));
    await ff(['-f', 'image2pipe', '-framerate', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '31', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', path.join(salida, n + sufijo + '.mp4')],
      s => { lista.forEach(b => s.write(b)); s.end(); });
    /* portada (primer fotograma, para que el video arranque sin salto) y figura formada (cuando no hay video) */
    for (const [f, cola] of [[0, ''], [49, '-f']]) await ff(['-f', 'image2pipe', '-i', '-', '-c:v', 'libwebp', '-quality', '80', path.join(salida, n + sufijo + cola + '.webp')], s => s.end(lista[f]));
    console.log(n + sufijo, 'listo');
  }
  await g.close();
}
await Promise.all([tanda('', 1600, 880), tanda('-m', 960, 528)]);
await nav.close();
