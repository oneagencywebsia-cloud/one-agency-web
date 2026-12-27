// Animacion del hero de one-agency.es (Remotion 4). Render: npx remotion render Hub.tsx Hub master.mp4
// Necesita public/archivo.woff2 (fonts/archivo-latin-v2.woff2) y public/{o,anillo,estrella,n,e,agency}.png (capas del logo).
import React from 'react';
import {AbsoluteFill, Composition, Easing, Img, continueRender, delayRender, interpolate, registerRoot, spring, staticFile, useCurrentFrame} from 'remotion';

const FPS = 30;
const DUR = 480;
const C = {cyan: '#2563EB', blue: '#3B82F6', amber: '#F97316', orange: '#EA580C', violet: '#8B5CF6', white: '#0F172A', soft: '#64748B', card: '#FFFFFF', line: 'rgba(37,99,235,.16)'};

const fontHandle = delayRender('archivo');
new FontFace('Archivo', `url(${staticFile('archivo.woff2')})`, {weight: '100 900', stretch: '62% 125%'}).load().then((f) => {
  (document.fonts as any).add(f);
  continueRender(fontHandle);
});

const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const tween = (f: number, a: number, b: number, from = 0, to = 1) => interpolate(f, [a, b], [from, to], {...clamp, easing: ease});
const pop = (f: number, at: number) => spring({frame: f - at, fps: FPS, config: {damping: 13, stiffness: 140, mass: 0.7}});

const Icon: React.FC<{n: string; s: number; c?: string}> = ({n, s, c = '#fff'}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {n === 'web' && <><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></>}
    {n === 'chat' && <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />}
    {n === 'cal' && <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>}
    {n === 'doc' && <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M16 13H8M16 17H8" /></>}
    {n === 'bars' && <path d="M12 20V10M18 20V4M6 20v-4" />}
    {n === 'search' && <><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>}
    {n === 'check' && <path d="M4 12.5 9.5 18 20 6.5" />}
  </svg>
);

// Red de puntos: cada uno recorre una elipse un numero entero de veces, asi el bucle no tiene salto
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const NODES = Array.from({length: 46}, (_, i) => ({x: rnd(i) * 1080, y: rnd(i + 99) * 1080, r: 18 + rnd(i + 7) * 46, k: 1 + Math.floor(rnd(i + 3) * 2), p: rnd(i + 5) * Math.PI * 2, c: [C.cyan, C.blue, C.amber, C.orange][i % 4]}));

const Network: React.FC<{f: number}> = ({f}) => {
  const t = (f / DUR) * Math.PI * 2;
  const pts = NODES.map((n) => ({...n, X: n.x + Math.cos(t * n.k + n.p) * n.r, Y: n.y + Math.sin(t * n.k + n.p) * n.r}));
  const lines: React.ReactNode[] = [];
  pts.forEach((a, i) => pts.slice(i + 1).forEach((b, j) => {
    const d = Math.hypot(a.X - b.X, a.Y - b.Y);
    if (d < 215) lines.push(<line key={`${i}-${j}`} x1={a.X} y1={a.Y} x2={b.X} y2={b.Y} stroke={a.c} strokeOpacity={(1 - d / 215) * 0.22} strokeWidth={1.6} />);
  }));
  return (
    <svg width={1080} height={1080} style={{position: 'absolute'}}>
      {lines}
      {pts.map((p, i) => <circle key={i} cx={p.X} cy={p.Y} r={3.4} fill={p.c} fillOpacity={0.4} />)}
    </svg>
  );
};

const card = (extra: React.CSSProperties = {}): React.CSSProperties => ({background: C.card, border: `2px solid ${C.line}`, borderRadius: 30, boxShadow: '0 30px 60px -24px rgba(37,99,235,.30)', ...extra});
const row: React.CSSProperties = {display: 'flex', alignItems: 'center'};

// Cada escena: titular que sube palabra a palabra + su pieza
const Scene: React.FC<{f: number; from: number; title: string; icon: string; color: string; children: (l: number) => React.ReactNode}> = ({f, from, title, icon, color, children}) => {
  const l = f - from;
  if (l < -9 || l >= 84) return null;
  const move = (a: number) => interpolate(l, [a, a + 18], [0, 1], {...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1)});
  const out = move(66);
  const inn = move(-9);
  return (
    <AbsoluteFill style={{transform: `translateX(${(1 - inn - out) * 1080}px)`}}>
      <div style={{position: 'absolute', left: 70, top: 66, width: 940, ...row, gap: 30}}>
        <div style={{width: 112, height: 112, borderRadius: 32, background: color, boxShadow: `0 20px 36px -14px ${color}`, ...row, justifyContent: 'center', transform: `scale(${pop(l, -6)}) rotate(${(1 - pop(l, -6)) * -30}deg)`}}>
          <Icon n={icon} s={62} c="#fff" />
        </div>
        <div style={{fontSize: 90, fontWeight: 800, color: C.white, letterSpacing: -2, ...row, gap: 22}}>
          {title.split(' ').map((w, i) => (
            <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: 8}}>
              <span style={{display: 'inline-block', transform: `translateY(${(1 - tween(l, -2 + i * 4, 12 + i * 4)) * 120}%)`}}>{w}</span>
            </span>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', left: 70, top: 240, width: 940, height: 690}}>{children(l)}</div>
    </AbsoluteFill>
  );
};

const Bar: React.FC<{w: number; h?: number; c?: string}> = ({w, h = 20, c = '#E2E8F0'}) => <div style={{width: w, height: h, borderRadius: h, background: c}} />;

const Web = (l: number) => {
  const q = 'tu servicio en tu pueblo';
  const typed = q.slice(0, Math.floor(tween(l, 8, 30, 0, q.length)));
  const rise = tween(l, 34, 52);
  return (
    <>
      <div style={card({position: 'absolute', left: 0, top: 10, width: 940, height: 128, borderRadius: 70, background: '#fff', ...row, gap: 28, padding: '0 46px', boxSizing: 'border-box'})}>
        <Icon n="search" s={54} c="#1D4ED8" />
        <span style={{fontSize: 52, fontWeight: 600, color: '#0F172A'}}>{typed}<span style={{color: C.blue, opacity: l % 16 < 9 ? 1 : 0}}>|</span></span>
      </div>
      {[0, 1].map((i) => (
        <div key={i} style={card({position: 'absolute', left: 30, top: interpolate(rise, [0, 1], [190 + i * 158, 372 + i * 158]), width: 880, height: 136, opacity: tween(l, 24 + i * 3, 34 + i * 3, 0, 1), padding: '34px 40px', boxSizing: 'border-box'})}>
          <Bar w={420 - i * 60} h={26} /><div style={{height: 18}} /><Bar w={640 - i * 90} />
        </div>
      ))}
      <div style={card({position: 'absolute', left: 0, top: interpolate(rise, [0, 1], [520, 180]), width: 940, height: 166, opacity: tween(l, 28, 36), border: `3px solid ${C.cyan}`, boxShadow: `0 0 ${20 + rise * 50}px rgba(37,99,235,.28)`, ...row, gap: 30, padding: '0 40px', boxSizing: 'border-box', background: '#EFF6FF', zIndex: 2})}>
        <div style={{width: 92, height: 92, borderRadius: 26, background: C.cyan, ...row, justifyContent: 'center'}}><Icon n="web" s={56} c="#fff" /></div>
        <div style={{flex: 1}}>
          <div style={{fontSize: 56, fontWeight: 800, color: '#0F172A'}}>Tu negocio</div>
          <div style={{fontSize: 34, fontWeight: 500, color: C.soft}}>Web clara, con tus servicios</div>
        </div>
        <div style={{fontSize: 34, fontWeight: 800, color: '#fff', background: C.amber, borderRadius: 40, padding: '12px 28px', transform: `scale(${pop(l, 50)})`}}>Llamar</div>
      </div>
    </>
  );
};

const Bubble: React.FC<{l: number; at: number; mine?: boolean; y: number; text: string}> = ({l, at, mine, y, text}) => (
  <div style={{position: 'absolute', top: y, [mine ? 'right' : 'left']: 0, maxWidth: 780, padding: '30px 44px', borderRadius: 44, borderBottomRightRadius: mine ? 8 : 44, borderBottomLeftRadius: mine ? 44 : 8, background: mine ? 'linear-gradient(135deg,#3B82F6,#1D4ED8)' : '#F1F5F9', color: mine ? '#fff' : '#0F172A', fontSize: 46, fontWeight: 600, lineHeight: 1.25, transformOrigin: mine ? 'right bottom' : 'left bottom', transform: `scale(${pop(l, at)})`, boxShadow: '0 24px 44px -22px rgba(15,23,42,.35)'}}>{text}</div>
);

const Chat = (l: number) => (
  <>
    <Bubble l={l} at={0} y={20} text="Hola, ¿tenéis hueco el jueves?" />
    {l >= 16 && l < 28 && (
      <div style={{position: 'absolute', right: 0, top: 190, ...row, gap: 16, background: C.blue, borderRadius: 40, padding: '34px 44px'}}>
        {[0, 1, 2].map((i) => <div key={i} style={{width: 20, height: 20, borderRadius: 20, background: '#fff', opacity: 0.35 + 0.65 * Math.max(0, Math.sin((l - i * 3) / 2.4))}} />)}
      </div>
    )}
    <Bubble l={l} at={28} mine y={190} text="¡Claro! A las 10:00 o a las 17:00. ¿Cuál te va mejor?" />
    <Bubble l={l} at={46} y={426} text="A las 10, gracias" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 590, textAlign: 'center', fontSize: 40, fontWeight: 700, color: C.cyan, opacity: tween(l, 50, 60)}}>Contesta tu asistente, a cualquier hora</div>
  </>
);

const Citas = (l: number) => (
  <div style={card({position: 'absolute', left: 0, top: 10, width: 940, height: 640, padding: 38, boxSizing: 'border-box'})}>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 18, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.soft}}>
      {['Lun', 'Mar', 'Mié', 'Jue', 'Vie'].map((d) => <div key={d} style={{color: d === 'Jue' ? C.amber : C.soft}}>{d}</div>)}
    </div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 18, marginTop: 28}}>
      {Array.from({length: 20}, (_, i) => {
        const chosen = i === 8;
        const busy = [0, 2, 6, 11, 14, 17].includes(i);
        const s = pop(l, -4 + (i % 5) * 2 + Math.floor(i / 5) * 2);
        const hit = chosen ? pop(l, 34) : 0;
        return (
          <div key={i} style={{height: 90, borderRadius: 22, transform: `scale(${s * (1 + hit * 0.16)})`, background: chosen && l >= 34 ? C.amber : busy ? 'rgba(37,99,235,.26)' : '#F1F5F9', border: `2px solid ${C.line}`, boxShadow: chosen && l >= 34 ? `0 0 60px ${C.amber}` : 'none', ...row, justifyContent: 'center'}}>
            {chosen && l >= 34 && <span style={{fontSize: 40, fontWeight: 900, color: '#fff'}}>10:00</span>}
          </div>
        );
      })}
    </div>
    <div style={{...row, justifyContent: 'center', gap: 18, marginTop: 34, fontSize: 42, fontWeight: 700, color: '#0F172A', opacity: tween(l, 40, 50), transform: `translateY(${tween(l, 40, 52, 30, 0)}px)`}}>
      <Icon n="check" s={48} c={C.cyan} />Cita apuntada y recordatorio enviado
    </div>
  </div>
);

const Facturas = (l: number) => {
  const scan = tween(l, 12, 38);
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 40, width: 360, height: 500, borderRadius: 22, background: '#fff', border: '2px solid #E2E8F0', padding: 40, boxSizing: 'border-box', transform: `rotate(${tween(l, 0, 14, -14, -4)}deg)`, boxShadow: '0 30px 56px -22px rgba(15,23,42,.35)'}}>
        <div style={{fontSize: 44, fontWeight: 900, color: '#0F172A'}}>Factura</div>
        {[250, 190, 270, 150, 230, 200].map((w, i) => <div key={i} style={{marginTop: 34}}><Bar w={w} c="#CBD5E1" /></div>)}
        <div style={{position: 'absolute', left: 12, right: 12, top: 20 + scan * 450, height: 8, borderRadius: 8, background: C.cyan, boxShadow: `0 0 40px 14px rgba(37,99,235,.45)`, opacity: l > 12 && l < 40 ? 1 : 0}} />
      </div>
      <div style={card({position: 'absolute', right: 0, top: 40, width: 520, height: 500, padding: 36, boxSizing: 'border-box'})}>
        {['Proveedor', 'Fecha', 'Importe', 'IVA'].map((k, i) => {
          const at = 22 + i * 7;
          return (
            <div key={k} style={{...row, justifyContent: 'space-between', height: 106, borderBottom: i < 3 ? `2px solid ${C.line}` : 'none'}}>
              <span style={{fontSize: 40, fontWeight: 700, color: C.soft}}>{k}</span>
              <div style={{...row, gap: 20}}>
                <Bar w={tween(l, at, at + 10, 0, 130)} h={24} c={C.cyan} />
                <div style={{transform: `scale(${pop(l, at + 8)})`}}><Icon n="check" s={46} c={C.cyan} /></div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 590, textAlign: 'center', fontSize: 42, fontWeight: 700, color: C.cyan, opacity: tween(l, 48, 58)}}>De la foto a la hoja, sin teclear</div>
    </>
  );
};

const Informes = (l: number) => {
  const h = [130, 185, 165, 250, 300, 390];
  const draw = tween(l, 20, 52);
  const path = h.map((v, i) => `${i ? 'L' : 'M'}${70 + i * 148},${470 - v - 56}`).join(' ');
  return (
    <div style={card({position: 'absolute', left: 0, top: 10, width: 940, height: 640})}>
      <svg width={940} height={520} style={{position: 'absolute', top: 30}}>
        {[0, 1, 2, 3].map((i) => <line key={i} x1={50} x2={890} y1={80 + i * 130} y2={80 + i * 130} stroke={C.line} strokeWidth={2} />)}
        {h.map((v, i) => {
          const g = pop(l, 6 + i * 3);
          return <rect key={i} x={30 + i * 148} y={470 - v * g} width={82} height={v * g} rx={18} fill={i === 5 ? C.amber : C.blue} />;
        })}
        <path d={path} fill="none" stroke={C.violet} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} style={{filter: `drop-shadow(0 6px 10px rgba(139,92,246,.4))`}} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', fontSize: 42, fontWeight: 700, color: '#0F172A', opacity: tween(l, 36, 48)}}>Cada mes ves qué ha funcionado</div>
    </div>
  );
};

const SERVICES = [
  {n: 'web', t: 'Web', c: C.cyan},
  {n: 'chat', t: 'WhatsApp', c: C.violet},
  {n: 'cal', t: 'Citas', c: C.amber},
  {n: 'doc', t: 'Facturas', c: '#1D4ED8'},
  {n: 'bars', t: 'Informes', c: C.orange},
];
const START = 60;

// Logo por capas (logo-nuevo/capas.py): se dibuja al volver a la portada y queda quieto en el corte del bucle
const AN = 540, AL = AN * 1023 / 2275;
const Capa: React.FC<{n: string; st?: React.CSSProperties}> = ({n, st}) => <Img src={staticFile(`${n}.png`)} style={{position: 'absolute', left: 0, top: 0, width: AN, height: AL, ...st}} />;
const barrido = (p: number, desde: number): React.CSSProperties => {
  if (p >= 1) return {};
  const m = `conic-gradient(from ${desde}deg at 22.5% 37.5%, #000 ${p * 360}deg, transparent ${p * 360}deg)`;
  return {WebkitMaskImage: m, maskImage: m};
};
const Logo: React.FC<{f: number}> = ({f}) => {
  const b = f >= 426 ? f - 426 : 100;
  const t = (f / DUR) * Math.PI * 2;
  const estrella = b >= 100 ? 1 : b < 34 ? 0 : spring({frame: b - 34, fps: FPS, config: {damping: 9, stiffness: 150, mass: 0.6}, durationInFrames: 18, durationRestThreshold: 0.001});
  const sube = (a: number): React.CSSProperties => ({opacity: tween(b, a, a + 8), transform: `translateY(${tween(b, a, a + 12, 34, 0)}px)`});
  return (
    <div style={{position: 'absolute', left: 300 - AN / 2, top: 300 - AL / 2, width: AN, height: AL}}>
      <Capa n="o" st={barrido(tween(b, 8, 26), 0)} />
      <Capa n="anillo" st={barrido(tween(b, 16, 36), 70)} />
      <Capa n="estrella" st={{transformOrigin: '39% 13.2%', transform: `scale(${estrella * (1 + Math.sin(t * 12) * 0.09)}) rotate(${(1 - estrella) * -120}deg)`}} />
      <Capa n="n" st={sube(22)} />
      <Capa n="e" st={sube(27)} />
      <Capa n="agency" st={{clipPath: `inset(0 ${(1 - tween(b, 32, 48)) * 75}% 0 0)`, opacity: tween(b, 32, 38)}} />
    </div>
  );
};

// Logo con las cinco piezas alrededor. Es el primer y el ultimo estado: el bucle cierra aqui
const Home: React.FC<{f: number}> = ({f}) => {
  // entra y sale con el mismo empujon que las escenas
  const push = (a: number) => interpolate(f, [a, a + 18], [0, 1], {...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1)});
  const x = f < 100 ? -push(51) : 1 - push(426);
  if (Math.abs(x) >= 1) return null;
  const s = 1;
  const t = (f / DUR) * Math.PI * 2;
  const beat = 1 + Math.sin(t * 8) * 0.018;
  return (
    <AbsoluteFill style={{transform: `translateX(${x * 1080}px)`}}>
      {[0, 1, 2].map((i) => {
        const p = ((f / 60 + i / 3) % 1);
        return <div key={i} style={{position: 'absolute', left: 540 - 300, top: 480 - 300, width: 600, height: 600, borderRadius: '50%', border: `4px solid ${i === 1 ? C.orange : C.cyan}`, transform: `scale(${1 + p * 0.5})`, opacity: (1 - p) * 0.55}} />;
      })}
      <div style={{position: 'absolute', left: 540 - 300, top: 480 - 300, width: 600, height: 600, transform: `scale(${(0.55 + 0.45 * s) * beat})`}}>
        <div style={{position: 'absolute', inset: -10, borderRadius: '50%', background: `conic-gradient(from ${(f / DUR) * 1440}deg, ${C.cyan}, ${C.violet}, ${C.amber}, ${C.blue}, ${C.cyan})`, boxShadow: '0 34px 80px -20px rgba(37,99,235,.55)'}} />
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: '#FFFFFF'}} />
        <Logo f={f} />
      </div>
      {SERVICES.map((sv, i) => {
        const a = (-90 + i * 72) * (Math.PI / 180) + t;
        const R = 385 * s + (1 - s) * 60;
        const x = 540 + Math.cos(a) * R;
        const y = 480 + Math.sin(a) * R;
        return (
          <div key={sv.n} style={{position: 'absolute', left: x - 62, top: y - 62, width: 124, height: 124, borderRadius: 38, background: sv.c, boxShadow: `0 22px 40px -14px ${sv.c}`, ...row, justifyContent: 'center', transform: `scale(${s})`}}>
            <Icon n={sv.n} s={66} c="#fff" />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Dock: React.FC<{f: number}> = ({f}) => {
  const idx = Math.floor((f - START) / 75);
  const active = f >= START && idx < 5 ? idx : -1;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, bottom: 44, ...row, justifyContent: 'space-between'}}>
      {SERVICES.map((sv, i) => {
        const on = i === active;
        const p = on ? (f - START - i * 75) / 75 : 0;
        return (
          <div key={sv.n} style={{position: 'relative', width: 188, height: 84, borderRadius: 26, overflow: 'hidden', background: on ? 'linear-gradient(135deg,#3B82F6,#1D4ED8)' : '#fff', border: `2px solid ${on ? '#1D4ED8' : C.line}`, ...row, justifyContent: 'center', fontSize: 34, fontWeight: 800, color: on ? '#fff' : '#334155', boxSizing: 'border-box'}}>
            {sv.t}
            {on && <div style={{position: 'absolute', left: 0, bottom: 0, height: 9, width: `${p * 100}%`, background: '#FB923C'}} />}
          </div>
        );
      })}
    </div>
  );
};

const Hub: React.FC = () => {
  const f = useCurrentFrame() / 2;
  const parts = [Web, Chat, Citas, Facturas, Informes];
  const titles = ['Te encuentran', 'Te escriben', 'Reservan', 'Se apunta solo', 'Lo ves claro'];
  return (
    <AbsoluteFill style={{fontFamily: 'Archivo', background: 'radial-gradient(60% 55% at 8% 6%, rgba(59,130,246,.13), transparent 70%), radial-gradient(60% 55% at 94% 10%, rgba(249,115,22,.12), transparent 70%), radial-gradient(70% 60% at 50% 100%, rgba(139,92,246,.09), transparent 70%), #FFFFFF', overflow: 'hidden'}}>
      <Network f={f} />
      <Home f={f} />
      {parts.map((P, i) => (
        <Scene key={i} f={f} from={START + i * 75} title={titles[i]} icon={SERVICES[i].n} color={SERVICES[i].c}>{P}</Scene>
      ))}
      <Dock f={f} />
    </AbsoluteFill>
  );
};

registerRoot(() => <Composition id="Hub" component={Hub} durationInFrames={DUR * 2} fps={FPS * 2} width={1080} height={1080} />);
