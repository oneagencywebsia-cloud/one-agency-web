/* ONA, la agente de IA de one-agency.es: preguntas, reserva del diagnóstico y gestión de la cita */
(function () {
  if (window.__chat || /^\/crm/.test(location.pathname)) return;
  window.__chat = 1;

  var NOMBRE = 'ONA';
  var API = 'https://angel-n8nprobar.p08ks6.easypanel.host/webhook/';
  var WA = 'https://wa.me/34684787701?text=' + encodeURIComponent('Hola, vengo de one-agency.es y quiero hablar con vosotros.') + '&utm_source=web&utm_medium=whatsapp&utm_campaign=chat';
  var HOLA = 'Hola, soy ' + NOMBRE + ', la inteligencia artificial de O.N.E Agency. Pregúntame lo que quieras sobre tu web, Google o automatización. ¿A qué se dedica tu negocio?';
  var RESERVAR = 'Reservar mi diagnóstico gratuito';
  var SECTORES = ['E-commerce', 'Marketing / Publicidad', 'Legal / Consultoría', 'Logística', 'Salud', 'Educación', 'Finanzas', 'Construcción / Obra', 'Comercio', 'Otro'];
  var QUIEN = { angel: 'Ángel', telmo: 'Telmo' };
  // los mismos datos que el formulario de contacto
  var PASOS = ['name', 'empresa', 'sector', 'web', 'email', 'telefono'];
  var CAMPOS = {
    name: { di: function () { return 'Apuntado. Para confirmarlo necesito unos datos, es un minuto. ¿Cómo te llamas?'; }, ph: 'Tu nombre', auto: 'name', ficha: 'Nombre',
      vale: function (v) { v = v.replace(/^(hola[,. ]+)?(me llamo|soy|mi nombre es)\s+/i, ''); return v.length >= 2 ? v : null; }, mal: 'Dime al menos tu nombre.' },
    empresa: { di: function (d) { return 'Encantada, ' + pila(d.name) + '. ¿Cómo se llama tu negocio?'; }, ph: 'Nombre de tu negocio', auto: 'organization', ficha: 'Negocio',
      vale: function (v) { v = v.replace(/^(mi negocio )?(se llama)\s+/i, ''); return v.length >= 2 ? v : null; }, mal: 'Escribe el nombre del negocio. Si aún no tiene, pon a qué te dedicas.' },
    sector: { di: function () { return '¿En qué sector está?'; }, ph: 'O escríbelo aquí', auto: 'off', ficha: 'Sector', opciones: SECTORES,
      vale: function (v) { return v.length < 2 ? null : SECTORES.indexOf(v) < 0 ? 'Otro: ' + v : v; }, mal: 'Elige uno de la lista o escríbelo.' },
    web: { di: function () { return '¿Tienes web? Pégala aquí y la miramos antes de vernos.'; }, ph: 'tunegocio.es', auto: 'url', modo: 'url', ficha: 'Web', opciones: ['Todavía no tengo'],
      vale: function (v) { return /^(no\b|ningun|todav|sin )/i.test(v) ? 'Sin presencia digital' : /^@\S{2,}$|^\S+\.\S{2,}$/.test(v) ? v : null; }, mal: 'Pega la dirección, por ejemplo tunegocio.es, o pulsa «Todavía no tengo».' },
    email: { di: function () { return '¿A qué correo te envío el enlace de Google Meet?'; }, ph: 'tucorreo@empresa.com', auto: 'email', modo: 'email', ficha: 'Correo',
      vale: function (v) { return /^[^\s@,;<>"'()\[\]\\]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/.test(v) ? v.toLowerCase() : null; }, mal: 'Ese correo no parece completo. ¿Me lo repites?' },
    telefono: { di: function () { return 'Y por último, un teléfono por si surge algún cambio.'; }, ph: '600 000 000', auto: 'tel', modo: 'tel', ficha: 'Teléfono',
      vale: function (v) { return /^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 9 ? v : null; }, mal: 'Me faltan cifras. Escribe el número completo.' }
  };
  function pila(n) { return String(n || '').split(' ')[0]; }
  var SIN_RED = 'No se ha podido conectar. Inténtalo otra vez o escríbenos por WhatsApp.';
  var FAQ = [
    ['¿Qué incluye el diseño web?', 'Una web a medida, rápida y adaptada a móvil, con el SEO de base ya hecho. Después, trabajo mensual de posicionamiento (SEO, AEO y GEO): ficha de Google, contenidos, reseñas e informe de resultados.'],
    ['¿Cómo trabajáis el posicionamiento?', 'En tres frentes. SEO: que salgas en Google y en el mapa. AEO: que las dudas de tus clientes estén contestadas claras para que Google las muestre. GEO: que ChatGPT y otras IA puedan entender tu negocio y nombrarlo. Cada mes lo revisamos y te enviamos un informe.'],
    ['¿Cuánto tarda en notarse en Google?', 'Lleva tiempo y depende de tu sector, tu zona y tu competencia. La web la tienes antes. Nadie puede garantizar un puesto concreto en Google.'],
    ['¿Cuánto cuesta?', 'Depende de lo que necesites. Primero hacemos el diagnóstico gratuito y ahí te damos un presupuesto claro y sin letra pequeña.'],
    ['¿Cómo es el diagnóstico gratuito?', 'Una videollamada de 30 minutos por Google Meet, sin compromiso. Revisamos tu web, cómo apareces en Google y qué tareas te quitan tiempo, y te decimos por dónde empezar. Te la puedo reservar yo aquí mismo.'],
    ['¿Cómo se paga?', 'En dos veces: el 40 % de la implementación para empezar y el 60 % cuando te la entregamos y la has probado, con 7 días para avisarnos de cualquier fallo. El primer mes no pagas mensualidad.'],
    ['¿Y si no funciona? ¿Me devolvéis el dinero?', 'Antes de empezar fijamos por escrito los objetivos. Si no se cumplen, puedes pedir el 100 % de lo pagado por la implementación en los 3 primeros meses desde la entrega, o el 50 % del mes 4 al 6. Para pedirlo hace falta habernos dado los accesos y haber usado el sistema. Las mensualidades no se devuelven, y la web, el servidor y los dominios que hayamos creado para el proyecto quedan para O.N.E Agency.'],
    ['¿De quién son la web y el dominio?', 'Tuyos. El dominio, la web y la ficha de Google son de tu empresa, también si un día dejas de trabajar con nosotros. La única excepción: si pides la devolución de la implementación, lo que hayamos creado para el proyecto queda para O.N.E Agency; lo que ya era tuyo sigue siendo tuyo.'],
    ['¿Trabajáis fuera de Córdoba?', 'Sí. Estamos en Santaella (Córdoba) y trabajamos a distancia con empresas de toda España.']
  ];

  var CSS = '#oa-fab,#oa-saludo,#oa-saludo *,#oa-panel,#oa-panel *{box-sizing:border-box}'
    /* la cara de ONA: un orbe con dos ojos, con relieve de cristal; solo se mueve con transform, no pesa */
    + '.oa-orbe{position:relative;display:block;flex:none;width:var(--o,44px);height:var(--o,44px);border-radius:50%;isolation:isolate;--mx:0;--my:0}'
    + '.oa-orbe::before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(#93C5FD,#2563EB,#F97316,#FDBA74,#93C5FD);animation:oa-gira 7s linear infinite}'
    + '.oa-orbe::after{content:"";position:absolute;inset:7%;border-radius:50%;background:radial-gradient(circle at 32% 26%,#BFDBFE 0,#3B82F6 13%,#0B1F52 50%,#07102B 100%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),inset 0 calc(var(--o,44px) * .06) calc(var(--o,44px) * .09) rgba(2,6,23,.45),0 0 calc(var(--o,44px) * .05) rgba(2,6,23,.55)}'
    /* el volumen: sombra abajo a la derecha, luz arriba a la izquierda y un reflejo que se mueve con la mirada */
    + '.oa-orbe .oa-relieve{position:absolute;z-index:2;inset:0;border-radius:50%;pointer-events:none;box-shadow:inset calc(var(--o,44px) * -.06) calc(var(--o,44px) * -.08) calc(var(--o,44px) * .13) rgba(2,6,23,.24),inset calc(var(--o,44px) * .035) calc(var(--o,44px) * .045) calc(var(--o,44px) * .06) rgba(255,255,255,.22)}'
    + '.oa-orbe .oa-relieve::before{content:"";position:absolute;left:17%;top:8%;width:40%;height:23%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.85),rgba(255,255,255,.22) 60%,transparent);transform:translate(calc(var(--mx) * -10%),calc(var(--my) * -14%)) rotate(-28deg)}'
    + '.oa-orbe .oa-ojos{position:absolute;z-index:1;inset:0;transform:translate(calc(var(--mx) * 9%),calc(var(--my) * 8%));transition:transform .25s ease-out}'
    + '.oa-orbe i{position:absolute;top:39%;left:28%;width:14%;height:18%;border-radius:50%;background:#fff;box-shadow:0 0 calc(var(--o,44px) * .12) #93C5FD;animation:oa-parpadea 4.6s infinite}'
    + '.oa-orbe i+i{left:58%}'
    + '.oa-piensa::before{animation-duration:1.1s}.oa-piensa i{animation:oa-mira .9s ease-in-out infinite alternate}'
    + '@keyframes oa-gira{to{transform:rotate(1turn)}}'
    + '@keyframes oa-parpadea{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.12)}}'
    + '@keyframes oa-mira{from{transform:translateX(-55%)}to{transform:translateX(55%)}}'
    /* personalidad: flota y da un saltito cuando va a decir algo */
    + '#oa-fab .oa-cuerpecito{position:relative;display:block;flex:none}'
    + '#oa-fab .oa-cuerpecito .oa-orbe{animation:oa-flota 3.8s ease-in-out infinite}'
    + '#oa-fab .oa-sombra{position:absolute;left:16%;right:16%;bottom:-7px;height:8px;border-radius:50%;background:radial-gradient(closest-side,rgba(11,31,82,.42),transparent);animation:oa-sombra 3.8s ease-in-out infinite}'
    + '#oa-fab.oa-habla .oa-orbe{animation:oa-salta .9s cubic-bezier(.3,.7,.4,1) 2}'
    + '@keyframes oa-flota{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}'
    + '@keyframes oa-sombra{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(.78);opacity:.65}}'
    + '@keyframes oa-salta{0%,100%{transform:translateY(0)}18%{transform:translateY(2px) scale(1.08,.9)}46%{transform:translateY(-12px) rotate(-9deg)}72%{transform:translateY(1px) scale(1.05,.95)}}'
    /* el botón */
    + '#oa-fab{position:fixed;left:calc(1.5rem - 5px);bottom:calc(1.5rem - 5px + env(safe-area-inset-bottom,0px));z-index:10002;display:flex;align-items:center;gap:11px;min-height:0;margin:0;padding:5px;border:0;border-radius:999px;background:none;color:#0B1F52;cursor:pointer;text-align:left;font:400 14px/1.2 Archivo,system-ui,sans-serif;text-transform:none;letter-spacing:normal;transition:transform .2s ease,bottom .3s ease}'
    + '#oa-fab:hover{transform:translateY(-3px)}#oa-fab .oa-orbe{--o:54px;box-shadow:0 12px 24px -8px rgba(11,31,82,.6)}#oa-fab .oa-rot{display:none}'
    + '#oa-fab .oa-rot b{display:block;font-size:1.05rem;font-weight:800;font-stretch:125%;letter-spacing:.08em}#oa-fab .oa-rot small{display:block;font-size:.72rem;color:#475569}'
    /* el rótulo sale al pasar el ratón; fijo solo en pantallas anchas, donde no tapa nada */
    + '@media(hover:hover) and (min-width:1024px){#oa-fab:hover,#oa-fab:focus-visible{padding-right:22px;background:#fff;box-shadow:inset 0 0 0 1px rgba(37,99,235,.18),0 14px 30px -14px rgba(11,31,82,.5)}#oa-fab:hover .oa-rot,#oa-fab:focus-visible .oa-rot{display:block}}'
    + '@media(min-width:2200px){#oa-fab{padding-right:22px;background:#fff;box-shadow:inset 0 0 0 1px rgba(37,99,235,.18),0 14px 30px -14px rgba(11,31,82,.5)}#oa-fab .oa-rot{display:block}}'
    + '@media(min-width:601px) and (max-width:2199px){#oa-fab{left:calc(.75rem - 5px)}#oa-fab .oa-orbe{--o:46px}}'
    + '#oa-fab:focus-visible,#oa-saludo button:focus-visible,#oa-panel :focus-visible{outline:3px solid #93C5FD;outline-offset:2px}'
    + 'body.banner-visible #oa-fab{bottom:calc(var(--banner-h,100px) + 1rem + env(safe-area-inset-bottom,0px))}'
    /* lo que ONA suelta en la web, con el chat cerrado */
    + '#oa-saludo{position:fixed;left:1.5rem;bottom:calc(6.4rem + env(safe-area-inset-bottom,0px));z-index:10002;display:flex;align-items:flex-start;width:min(300px,calc(100vw - 2rem));background:linear-gradient(160deg,#fff 55%,#EEF4FF);border-radius:18px 18px 18px 5px;box-shadow:inset 0 1px 0 #fff,inset 0 0 0 1px rgba(37,99,235,.2),0 3px 0 rgba(37,99,235,.16),0 24px 46px -20px rgba(11,31,82,.55);transform-origin:12% 100%;animation:oa-globo .5s cubic-bezier(.2,.9,.3,1.25);font:400 14px/1.45 Archivo,system-ui,sans-serif}'
    + '#oa-saludo button{margin:0;min-height:0;border:0;background:none;color:#0F172A;cursor:pointer;font:inherit;text-align:left;text-transform:none;letter-spacing:normal}'
    + '#oa-saludo .oa-di{flex:1;padding:13px 2px 12px 15px}#oa-saludo .oa-di small{display:block;font-size:.72rem;font-weight:800;letter-spacing:.06em;color:#1D4ED8}#oa-saludo .oa-di b{display:block;margin:3px 0 7px;font-size:.95rem;line-height:1.38}#oa-saludo .oa-di em{font-style:normal;font-weight:700;font-size:.82rem;color:#C2410C}#oa-saludo .oa-no{width:36px;height:36px;font-size:1.2rem;color:#64748B}'
    + '@keyframes oa-globo{from{opacity:0;transform:perspective(600px) translateY(14px) rotateX(-38deg) scale(.86)}}'
    /* la ventana */
    + '#oa-panel{position:fixed;left:1.5rem;bottom:1.5rem;z-index:100050;width:392px;height:min(720px,calc(100vh - 3rem));display:flex;flex-direction:column;overflow:hidden;background:#F6F8FF;color:#0F172A;border:1px solid rgba(37,99,235,.18);border-radius:24px;box-shadow:0 40px 90px -32px rgba(11,31,82,.6);font:400 15px/1.5 Archivo,system-ui,sans-serif;text-align:left;animation:oa-sube .22s ease}'
    + '#oa-panel[hidden]{display:none}'
    + '@keyframes oa-sube{from{opacity:0;transform:translateY(14px)}}'
    + '#oa-panel .oa-top{display:flex;align-items:center;gap:10px;padding:15px 14px;color:#fff;background:radial-gradient(90% 150% at 100% 0,rgba(249,115,22,.5),transparent 60%),linear-gradient(135deg,#07102B,#0B1F52 50%,#1E40AF)}'
    + '#oa-panel .oa-tit{flex:1;min-width:0;line-height:1.25}#oa-panel .oa-tit b{display:block;font-size:1.28rem;font-weight:800;font-stretch:125%;letter-spacing:.09em;color:#fff}#oa-panel .oa-tit span{display:block;font-size:.74rem;color:#C7D2FE}'
    + '#oa-panel button{font:inherit;color:inherit;cursor:pointer;margin:0;text-transform:none;letter-spacing:normal}'
    + '#oa-panel .oa-mia{min-height:38px;padding:6px 13px;border:1px solid rgba(255,255,255,.34);border-radius:12px;background:rgba(255,255,255,.1);color:#fff;font-weight:700;font-size:.83rem;white-space:nowrap}'
    + '#oa-panel .oa-x{width:38px;height:38px;min-height:38px;padding:0;border:0;border-radius:12px;background:rgba(255,255,255,.14);color:#fff;font-size:1.35rem;line-height:1}'
    + '#oa-panel .oa-cuerpo{flex:1;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:16px}'
    + '#oa-panel .oa-m{max-width:86%;margin:0 0 10px;padding:10px 13px;border-radius:17px 17px 17px 5px;background:#fff;box-shadow:0 1px 0 rgba(11,31,82,.04),inset 0 0 0 1px rgba(37,99,235,.13);white-space:pre-wrap;overflow-wrap:anywhere}'
    + '#oa-panel .oa-m.yo{margin-left:auto;border-radius:17px 17px 5px 17px;background:linear-gradient(135deg,#2563EB,#1E40AF);box-shadow:none;color:#fff}'
    + '#oa-panel .oa-m a{color:#1D4ED8;font-weight:700}'
    + '#oa-panel .oa-escribe{display:flex;align-items:center;gap:9px;width:fit-content;padding:8px 13px 8px 9px;color:#475569;font-size:.86rem;white-space:normal}#oa-panel .oa-escribe .oa-orbe{--o:28px}'
    + '.oa-puntos{display:inline-flex;gap:3px;margin-left:-4px}.oa-puntos i{width:5px;height:5px;border-radius:50%;background:#2563EB;animation:oa-punto 1s ease-in-out infinite}.oa-puntos i:nth-child(2){animation-delay:.16s}.oa-puntos i:nth-child(3){animation-delay:.32s;background:#F97316}'
    + '@keyframes oa-punto{0%,70%,100%{opacity:.35;transform:none}35%{opacity:1;transform:translateY(-4px)}}'
    + '.oa-tecla::after{content:"";display:inline-block;width:2px;height:1em;margin-left:2px;vertical-align:-.14em;background:#2563EB;animation:oa-cursor .7s steps(1) infinite}@keyframes oa-cursor{50%{opacity:0}}'
    + '#oa-panel .oa-cuerpo>*{transition:opacity .25s}#oa-panel .oa-m.oa-tecla~*:not(.yo):not(.oa-escribe){opacity:0;pointer-events:none}'
    + '#oa-panel .oa-lista{margin:6px 0 4px;padding:0 13px;border-radius:17px;background:#fff;box-shadow:inset 0 0 0 1px rgba(37,99,235,.13)}'
    + '#oa-panel .oa-op{display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;min-height:44px;padding:8px 0;border:0;border-bottom:1px solid rgba(15,23,42,.08);border-radius:0;background:none;text-align:left;text-decoration:none;color:#0F172A;font-size:.89rem;font-weight:600}'
    + '#oa-panel .oa-lista .oa-op:last-child{border-bottom:0}'
    + '#oa-panel .oa-op::after{content:"";flex:none;width:7px;height:7px;border-top:2px solid #F97316;border-right:2px solid #F97316;transform:rotate(45deg)}'
    + '#oa-panel .oa-pie{padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(15,23,42,.08);background:#fff}'
    + '#oa-panel .oa-form{display:flex;gap:8px;margin:0}'
    + '#oa-panel input{width:100%;min-width:0;margin:0;padding:11px 13px;border:1px solid rgba(15,23,42,.18);border-radius:13px;background:#fff;color:#0F172A;font:inherit;font-size:16px;line-height:1.3}'
    + '#oa-panel .oa-ir{flex:none;width:46px;height:46px;min-height:46px;padding:0;border:0;border-radius:13px;background:linear-gradient(135deg,#2563EB,#1E40AF);color:#fff;display:flex;align-items:center;justify-content:center}'
    + '#oa-panel .oa-ir:disabled,#oa-panel .oa-ok:disabled{opacity:.45;cursor:default}'
    + '#oa-panel .oa-nota{margin:7px 2px 0;font-size:.7rem;line-height:1.35;color:#64748B}#oa-panel .oa-nota a{color:#475569}'
    + '#oa-panel h3{margin:0 0 6px;padding:0;font-size:1.1rem;line-height:1.3;color:#0F172A;text-align:left}'
    + '#oa-panel p.oa-p{margin:0 0 12px;color:#334155}'
    + '#oa-panel label{display:block;margin:0 0 6px;font-weight:700;font-size:.86rem}'
    + '#oa-panel .oa-ok{display:block;width:100%;min-height:48px;margin-top:12px;padding:11px 14px;border:0;border-radius:14px;background:linear-gradient(135deg,#2563EB,#1E40AF);color:#fff;font-weight:700;text-align:center;text-decoration:none}'
    + '#oa-panel .oa-sec{display:block;width:100%;min-height:46px;margin-top:10px;padding:10px 14px;border:1px solid rgba(15,23,42,.18);border-radius:14px;background:#fff;font-weight:700;text-align:center;text-decoration:none;color:#0F172A}'
    + '#oa-panel .oa-rojo{color:#B91C1C;border-color:rgba(185,28,28,.35)}'
    + '#oa-panel .oa-cita{margin:0 0 4px;padding:14px;border:1px solid rgba(37,99,235,.25);border-radius:16px;background:#fff}#oa-panel .oa-cita b{display:block;font-size:1.05rem}'
    + '#oa-panel .oa-aviso{margin:0 0 12px;padding:9px 12px;border-radius:12px;background:#FFF7ED;color:#4F46E5;font-size:.88rem}#oa-panel .oa-aviso.oa-bien{background:#ECFDF5;color:#065F46}'
    + '#oa-panel .oa-quien{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}'
    + '#oa-panel .oa-quien button,#oa-panel .oa-dia button{min-height:44px;padding:8px 12px;border:1px solid rgba(15,23,42,.16);border-radius:12px;background:#fff;font-weight:700}'
    + '#oa-panel .oa-dia{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:10px}#oa-panel .oa-dia b{width:100%;font-size:.84rem;color:#475569}#oa-panel .oa-dia b::first-letter{text-transform:uppercase}'
    + '#oa-panel button[aria-pressed="true"]{border-color:#1D4ED8;background:#1D4ED8;color:#fff}'
    /* la reserva dentro de la conversación */
    + '#oa-panel .oa-cta{width:auto;margin:0 0 10px;padding:10px 18px}'
    + '#oa-panel .oa-elige{margin:0 0 4px}#oa-panel .oa-elige .oa-dia{flex-wrap:nowrap;margin-bottom:8px}#oa-panel .oa-elige .oa-dia b{flex:none;width:90px}#oa-panel .oa-elige .oa-dia button{min-width:74px}'
    + '#oa-panel .oa-opc{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 6px}#oa-panel .oa-opc button{min-height:42px;padding:7px 10px;border:1px solid rgba(37,99,235,.22);border-radius:12px;background:#fff;font-weight:600;font-size:.86rem;line-height:1.25}#oa-panel .oa-opc.oa-una{grid-template-columns:1fr}'
    + '#oa-panel .oa-salir{display:block;min-height:36px;margin:2px 0 8px;padding:6px 2px;border:0;background:none;color:#64748B;font-size:.8rem;text-decoration:underline;text-underline-offset:3px}'
    + '#oa-panel .oa-ficha{margin:0 0 4px;padding:2px 14px 14px;border:1px solid rgba(37,99,235,.25);border-radius:16px;background:#fff}'
    + '#oa-panel .oa-fila{display:flex;width:100%;align-items:center;justify-content:space-between;gap:10px;min-height:38px;padding:6px 0;border:0;border-bottom:1px solid rgba(15,23,42,.08);border-radius:0;background:none;text-align:left;color:#0F172A}'
    + '#oa-panel .oa-fila span{display:flex;flex:1;align-items:baseline;gap:8px;min-width:0;overflow-wrap:anywhere;font-weight:600;font-size:.86rem;line-height:1.35}#oa-panel .oa-fila small{flex:none;width:58px;font-weight:400;font-size:.74rem;color:#64748B}#oa-panel .oa-fila em{flex:none;font-style:normal;font-size:.74rem;color:#1D4ED8}'
    + '#oa-panel label.oa-acepto{display:flex;align-items:flex-start;gap:10px;margin:12px 0 0;font-weight:400;font-size:.8rem;line-height:1.4;color:#334155;cursor:pointer}'
    + '#oa-panel .oa-acepto input{-webkit-appearance:auto;appearance:auto;flex:none;width:20px;height:20px;margin:1px 0 0;padding:0;accent-color:#1D4ED8}#oa-panel .oa-acepto a{color:#1D4ED8}'
    + '@media(max-width:600px){#oa-fab{left:calc(.75rem - 5px);bottom:calc(1.25rem - 5px + env(safe-area-inset-bottom,0px))}#oa-fab .oa-orbe{--o:52px}'
    + '#oa-saludo{left:.75rem;bottom:calc(5.8rem + env(safe-area-inset-bottom,0px))}'
    + '#oa-panel{left:0;right:0;bottom:auto;top:0;width:100%;height:100vh;height:100dvh;border:0;border-radius:0}#oa-panel .oa-top{padding-top:calc(15px + env(safe-area-inset-top,0px))}}'
    + '@media(min-width:601px){#oa-panel .oa-op{min-height:39px;padding:6px 0}}'
    + '@media(prefers-reduced-motion:reduce){#oa-panel,#oa-saludo,.oa-orbe,.oa-orbe::before,.oa-orbe i,#oa-fab .oa-orbe,#oa-fab .oa-sombra{animation:none!important}#oa-fab{transition:none}}';

  var FLECHA = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  var movil = window.matchMedia ? window.matchMedia('(max-width:600px)') : { matches: false };
  var panel, cuerpo, pie, campo, enviar, nota, btMia, fab, cara, saludo;
  // reserva en marcha: sus datos se quedan aquí, no van a la IA ni al historial de la conversación
  var res = null, sueltos = {}, saludado = false;
  var charla = [], vista = 'chat', ocupado = false, cita = { email: '', token: '' };
  try { charla = JSON.parse(sessionStorage.getItem('oa-chat') || '[]').slice(-30); } catch (e) {}
  function guarda() { try { sessionStorage.setItem('oa-chat', JSON.stringify(charla.slice(-30))); } catch (e) {} }
  function mide(n, extra) { try { if (window.gtag) window.gtag('event', n, extra || {}); } catch (e) {} }

  function el(tag, props) {
    var n = document.createElement(tag), i, k;
    for (k in (props || {})) {
      if (k === 'texto') n.textContent = props[k];
      else if (k === 'html') n.innerHTML = props[k];
      else if (k === 'click') n.addEventListener('click', props[k]);
      else n.setAttribute(k, props[k]);
    }
    for (i = 2; i < arguments.length; i++) if (arguments[i]) n.appendChild(arguments[i]);
    return n;
  }
  function orbe() {
    return el('span', { 'class': 'oa-orbe', 'aria-hidden': 'true' }, el('span', { 'class': 'oa-ojos' }, el('i'), el('i')), el('span', { 'class': 'oa-relieve' }));
  }
  function boton(texto, clase, al) { return el('button', { type: 'button', 'class': clase, texto: texto, click: al }); }
  function enlace(texto, clase, href, fuera) {
    var a = el('a', { 'class': clase, href: href, texto: texto });
    if (fuera) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  // el texto se pinta como texto; solo se convierten en enlace nuestras páginas de contacto y de casos
  function burbuja(t, mio) {
    var b = el('div', { 'class': 'oa-m' + (mio ? ' yo' : '') });
    String(t).split(/(one-agency\.es\/(?:contacto|casos)\/?)/g).forEach(function (trozo, i) {
      b.appendChild(i % 2 && !mio ? enlace(trozo, '', trozo.indexOf('casos') > -1 ? '/casos/' : '/contacto/') : document.createTextNode(trozo));
    });
    return b;
  }
  function abajo() { cuerpo.scrollTop = cuerpo.scrollHeight; }
  // ONA escribe letra a letra; el hueco se reserva antes para que la conversación no salte
  function teclea(b) {
    var alto = b.offsetHeight;
    if (!alto) return;
    var arbol = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), trozos = [], total = 0, t;
    while ((t = arbol.nextNode())) { trozos.push([t, t.nodeValue]); total += t.nodeValue.length; }
    var dura = Math.min(2600, Math.max(450, total * 18)), desde = 0;
    b.style.minHeight = alto + 'px';
    b.classList.add('oa-tecla'); b.setAttribute('aria-busy', 'true');
    trozos.forEach(function (x) { x[0].nodeValue = ''; });
    function paso(ahora) {
      if (!desde) desde = ahora;
      var quedan = Math.ceil(total * Math.min(1, (ahora - desde) / dura));
      trozos.forEach(function (x) { var n = Math.min(quedan, x[1].length); x[0].nodeValue = x[1].slice(0, n); quedan -= n; });
      if (ahora - desde < dura && b.isConnected) return requestAnimationFrame(paso);
      b.style.minHeight = '';
      b.classList.remove('oa-tecla'); b.removeAttribute('aria-busy');
    }
    requestAnimationFrame(paso);
  }
  function dil(texto) {
    var b = burbuja(texto);
    cuerpo.appendChild(b);
    teclea(b);
    return b;
  }

  function pide(ruta, datos) {
    var corta = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (corta) corta.abort(); }, 25000);
    return fetch(API + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos), signal: corta ? corta.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { clearTimeout(t); return j; }, function (e) { clearTimeout(t); throw e; });
  }

  /* ── conversación ── */
  function lista(sinReservar) {
    var caja = el('div', { 'class': 'oa-lista' });
    FAQ.forEach(function (p) {
      caja.appendChild(boton(p[0], 'oa-op', function () { if (ocupado) return; anota('u', p[0]); contesta(p[1], /cuesta|diagnóstico/.test(p[0])); }));
    });
    if (!sinReservar) caja.appendChild(boton(RESERVAR, 'oa-op oa-reservar', function () { empezar(); }));
    caja.appendChild(boton('Ver, cambiar o cancelar mi cita', 'oa-op', function () { verCita(); }));
    caja.appendChild(enlace('Hablar por WhatsApp', 'oa-op', WA, true));
    return caja;
  }
  // las preguntas frecuentes se quedan siempre debajo de la última respuesta
  function masPreguntas() {
    cuerpo.appendChild(lista(!!cuerpo.querySelector('.oa-cta')));
    enfoca();
  }
  // la última pregunta queda arriba: se lee la respuesta sin que la lista la empuje fuera
  function enfoca() {
    var mias = cuerpo.querySelectorAll('.oa-m.yo'), m = mias[mias.length - 1];
    if (m) cuerpo.scrollTop = m.offsetTop - cuerpo.offsetTop - 8; else cuerpo.scrollTop = 0;
  }
  // «pensando…» un momento antes de cada mensaje: una respuesta instantánea se siente rara
  function escribiendo() {
    var pensando = orbe(); pensando.className += ' oa-piensa';
    var n = el('div', { 'class': 'oa-m oa-escribe' }, pensando, el('span', { texto: NOMBRE + ' está pensando' }), el('span', { 'class': 'oa-puntos', 'aria-hidden': 'true' }, el('i'), el('i'), el('i')));
    ocupado = true; enviar.disabled = true; cara.className = 'oa-orbe oa-piensa';
    cuerpo.appendChild(n); abajo();
    return function () { ocupado = false; enviar.disabled = false; n.remove(); cara.className = 'oa-orbe'; };
  }
  function pausa() { return 1100 + Math.round(Math.random() * 600); }
  function piensa(despues) {
    var listo = escribiendo();
    setTimeout(function () { listo(); if (vista === 'chat') despues(); }, pausa());
  }
  function contesta(texto, ofrecer) {
    var listo = escribiendo();
    setTimeout(function () { listo(); dice(texto, ofrecer); }, pausa());
  }
  function dice(texto, ofrecer) {
    if (vista !== 'chat') { charla.push({ r: 'a', t: texto }); guarda(); return; }
    anota('a', texto);
    if (res) return pintaPaso();
    if (ofrecer) proponReserva();
    else if (texto.indexOf('«Mi cita»') > -1) cuerpo.appendChild(boton('Abrir mi cita', 'oa-ok oa-cta', function () { verCita(); }));
    masPreguntas();
  }
  function proponReserva() {
    cuerpo.appendChild(boton(RESERVAR, 'oa-ok oa-cta', function () { empezar(); }));
    abajo();
  }
  function limpiaListas() {
    [].forEach.call(cuerpo.querySelectorAll('.oa-lista, .oa-cuerpo > .oa-op, .oa-cta, .oa-paso'), function (n) { n.remove(); });
  }
  function anota(quien, texto) {
    limpiaListas();
    charla.push({ r: quien, t: texto });
    guarda();
    var b = burbuja(texto, quien === 'u');
    cuerpo.appendChild(b);
    abajo();
    if (quien !== 'u') teclea(b);
  }
  function verChat() {
    vista = 'chat';
    pie.hidden = false; btMia.textContent = 'Mi cita';
    ajustaCampo();
    cuerpo.textContent = '';
    if (!saludado && !charla.length && !res) return piensa(function () { saludado = true; dil(HOLA); masPreguntas(); });
    cuerpo.appendChild(burbuja(HOLA));
    charla.forEach(function (m) { cuerpo.appendChild(burbuja(m.t, m.r === 'u')); });
    if (res) pintaPaso();
    else masPreguntas();
  }
  function pregunta() {
    var t = campo.value.trim();
    if (!t || ocupado) return;
    var pide_dato = res && CAMPOS[res.paso];
    var duda = /¿/.test(t) || (/\?$/.test(t) && /\s/.test(t)) || /^(cu[aá]nto|cu[aá]ndo|cómo |qué |dónde |por qué)/i.test(t);
    if (res && /^(salir|cancelar|d[eé]jalo|ahora no|no quiero)\b/i.test(t)) { campo.value = ''; fija(); cuerpo.appendChild(burbuja(t, true)); return dejar(); }
    if (pide_dato && !duda) { campo.value = ''; return responde(t); }
    // un correo o un teléfono sueltos no se mandan a la IA: se apuntan para la reserva
    var correo = t.match(/[^\s@,;]+@[^\s@,;]+\.[A-Za-z]{2,}/), tel = t.match(/(?:\+?\d[\s.-]?){9,}/);
    if (correo || tel) {
      if (correo) sueltos.email = correo[0].toLowerCase();
      if (tel) sueltos.telefono = tel[0].trim();
      campo.value = '';
      limpiaListas();
      cuerpo.appendChild(burbuja(t, true));
      if (res) { res.datos.email = res.datos.email || sueltos.email; res.datos.telefono = res.datos.telefono || sueltos.telefono; }
      return piensa(function () {
        dil('Tus datos personales no se los paso a la IA. Si quieres que hablemos, se apuntan directamente al reservar.');
        if (res) return pintaPaso();
        proponReserva(); masPreguntas();
      });
    }
    campo.value = '';
    anota('u', t);
    var listo = escribiendo(), desde = Date.now(), minimo = pausa();
    var fin = function (texto, ofrecer) {
      setTimeout(function () { listo(); dice(texto, ofrecer); }, Math.max(0, minimo - (Date.now() - desde)));
    };
    pide('one-agency-chat', { v: 2, mensajes: charla.slice(-24) })
      .then(function (j) { fin(j.texto || SIN_RED, j.reservar); }, function () { fin(SIN_RED); });
    mide('chat_pregunta');
  }

  /* ── reservar el diagnóstico ── */
  function empezar() {
    if (ocupado) return;
    saludado = true;
    if (vista !== 'chat') verChat();
    if (!res) {
      res = { paso: 'hora', quien: 'angel', slot: '', cuando: '', datos: {} };
      if (sueltos.email) res.datos.email = sueltos.email;
      if (sueltos.telefono) res.datos.telefono = sueltos.telefono;
      mide('chat_reserva_inicio');
    }
    limpiaListas();
    piensa(pintaPaso);
  }
  function falta() {
    for (var i = 0; i < PASOS.length; i++) if (!res.datos[PASOS[i]]) return PASOS[i];
    return 'fin';
  }
  function caja(texto) {
    var b = dil(texto);
    b.className += ' oa-paso';
    return b;
  }
  // lo ya contestado se queda en la conversación; los botones del paso desaparecen
  function fija() {
    [].forEach.call(cuerpo.querySelectorAll('.oa-paso'), function (n) { if (n.classList.contains('oa-m')) n.classList.remove('oa-paso'); else n.remove(); });
  }
  function salida() { cuerpo.appendChild(boton('Dejarlo para luego', 'oa-salir oa-paso', dejar)); }
  function dejar() {
    res = null;
    fija();
    ajustaCampo();
    piensa(function () {
      dil('Sin problema. Cuando quieras lo retomamos, y mientras pregúntame lo que necesites.');
      masPreguntas();
    });
  }
  function ajustaCampo() {
    var c = res && CAMPOS[res.paso];
    campo.placeholder = c ? c.ph : 'Escribe tu pregunta';
    campo.setAttribute('aria-label', campo.placeholder);
    campo.setAttribute('autocomplete', c ? c.auto : 'off');
    campo.setAttribute('inputmode', c && c.modo ? c.modo : 'text');
    nota.firstChild.textContent = res ? 'Tus datos de la reserva no pasan por la IA. ' : NOMBRE + ' es una IA y puede equivocarse. No escribas datos sensibles. ';
  }
  function pintaPaso(aviso) {
    [].forEach.call(cuerpo.querySelectorAll('.oa-lista, .oa-cuerpo > .oa-op, .oa-cta, .oa-paso'), function (n) { n.remove(); });
    ajustaCampo();
    if (res.paso === 'hora') return pintaHoras(aviso);
    if (res.paso === 'fin') return pintaFicha(aviso);
    var c = CAMPOS[res.paso];
    caja(c.di(res.datos));
    botones(c);
  }
  function botones(c) {
    if (c.opciones) {
      var rejilla = el('div', { 'class': 'oa-opc oa-paso' + (c.opciones.length < 2 ? ' oa-una' : '') });
      c.opciones.forEach(function (o) { rejilla.appendChild(boton(o, '', function () { responde(o); })); });
      cuerpo.appendChild(rejilla);
    }
    salida();
    abajo();
  }
  function responde(valor) {
    if (ocupado) return;
    var c = CAMPOS[res.paso], v = c.vale(valor.trim().slice(0, 160));
    fija();
    cuerpo.appendChild(burbuja(valor, true));
    if (v === null) return piensa(function () { dil(c.mal); botones(c); });
    res.datos[res.paso] = v;
    res.paso = falta();
    ajustaCampo();
    piensa(siguiente);
  }
  function siguiente() {
    pintaPaso();
    if (!movil.matches && res.paso !== 'fin') campo.focus();
  }
  function pintaHoras(aviso) {
    var titulo = caja(aviso || 'Son 30 minutos por Google Meet, sin coste ni compromiso. ¿Qué hora te viene mejor?');
    var zona = el('div', { 'class': 'oa-elige oa-paso' }), quienes = el('div', { 'class': 'oa-quien' });
    Object.keys(QUIEN).forEach(function (q) {
      var b = boton('Con ' + QUIEN[q], '', function () { if (res.quien !== q) { res.quien = q; pintaPaso(); } });
      b.setAttribute('aria-pressed', res.quien === q);
      quienes.appendChild(b);
    });
    var dias = el('div', {}, p('Buscando huecos...')), quien = res.quien;
    zona.appendChild(quienes); zona.appendChild(dias);
    cuerpo.appendChild(zona);
    salida();
    cuerpo.scrollTop = titulo.offsetTop - cuerpo.offsetTop - 8;
    fetch(API + 'one-agency-huecos?quien=' + quien).then(function (r) { return r.json(); }).then(function (j) {
      if (!res || !dias.isConnected || res.quien !== quien) return;
      dias.textContent = '';
      if (!j.ok || !j.dias || !j.dias.length) return dias.appendChild(p('Ahora mismo no veo huecos con ' + QUIEN[quien] + '. Prueba con la otra persona o escríbenos por WhatsApp.'));
      j.dias.forEach(function (d) {
        var fila = el('div', { 'class': 'oa-dia' }, el('b', { texto: d.etiqueta }));
        d.horas.forEach(function (h) {
          fila.appendChild(boton(h.h, '', function () {
            res.slot = h.v; res.cuando = d.etiqueta + ' a las ' + h.h;
            fija();
            cuerpo.appendChild(burbuja(res.cuando.charAt(0).toUpperCase() + res.cuando.slice(1) + ', con ' + QUIEN[res.quien], true));
            res.paso = falta();
            ajustaCampo();
            piensa(siguiente);
          }));
        });
        dias.appendChild(fila);
      });
      // con las horas ya pintadas, la pregunta sube arriba y se ve todo de una vez
      cuerpo.scrollTop = titulo.offsetTop - cuerpo.offsetTop - 8;
    }).catch(function () { if (dias.isConnected) { dias.textContent = ''; dias.appendChild(p(SIN_RED)); } });
  }
  function pintaFicha(aviso) {
    var titulo = caja(aviso || 'Ya está, ' + pila(res.datos.name) + '. Revísalo y confirma la reunión.');
    var ficha = el('div', { 'class': 'oa-ficha oa-paso' });
    function fila(paso, etiqueta, valor) {
      var b = el('button', { type: 'button', 'class': 'oa-fila' }, el('span', {}, el('small', { texto: etiqueta }), el('span', { texto: valor })), el('em', { texto: 'cambiar' }));
      b.addEventListener('click', function () { res.paso = paso; if (paso !== 'hora') res.datos[paso] = ''; pintaPaso(); });
      ficha.appendChild(b);
    }
    fila('hora', 'Cuándo', res.cuando + ', con ' + QUIEN[res.quien]);
    PASOS.forEach(function (k) { fila(k, CAMPOS[k].ficha, res.datos[k]); });
    var casilla = el('input', { type: 'checkbox' });
    var privacidad = enlace('Política de Privacidad', '', '/privacidad/', true);
    var acepto = el('label', { 'class': 'oa-acepto' }, casilla, el('span', {}, document.createTextNode('He leído y acepto la '), privacidad, document.createTextNode(' y consiento el tratamiento de mis datos para recibir respuesta.')));
    var ok = boton('Confirmar la reunión', 'oa-ok', function () { confirma(ok); });
    ok.disabled = true;
    casilla.addEventListener('change', function () { ok.disabled = !casilla.checked; });
    ficha.appendChild(acepto); ficha.appendChild(ok);
    cuerpo.appendChild(ficha);
    salida();
    cuerpo.scrollTop = titulo.offsetTop - cuerpo.offsetTop - 8;
  }
  // igual que el formulario de contacto: el contacto entra en el CRM y recibe la misma respuesta
  function apunta(d) {
    var origen = {};
    try { if (window.__leadSrc) origen = window.__leadSrc() || {}; } catch (e) {}
    origen.fuente = 'chat ONA' + (origen.fuente ? ' · ' + origen.fuente : '');
    var datos = { name: d.name, empresa: d.empresa, email: d.email, sector: d.sector, telefono: d.telefono, web: d.web, timestamp: new Date().toISOString(), source: 'chat-ona', attribution: origen };
    Promise.all([pide('one-agency-lead', datos), pide('one-agency-onboarding', datos)]).then(function () {
      mide('generate_lead', { fuente: origen.fuente, sector: d.sector });
    }, function () {});
  }
  function confirma(bt) {
    var r = res, d = r.datos;
    bt.disabled = true; bt.textContent = 'Reservando...';
    if (!r.apuntado) { r.apuntado = 1; apunta(d); }
    pide('one-agency-cita', { quien: r.quien, slot: r.slot, name: d.name, empresa: d.empresa, email: d.email, telefono: d.telefono }).then(function (j) {
      if (res !== r) return;
      if (!j.ok && j.motivo === 'ocupado') { r.paso = 'hora'; return vista === 'chat' && pintaPaso('Esa hora la acaban de coger. Elige otra, tus datos ya los tengo.'); }
      res = null;
      var texto = j.ok ? 'Reunión reservada: ' + j.texto + ', con ' + j.con + ', por Google Meet. Te he enviado el enlace al correo y te lo recordaré antes. Para aprovechar la media hora, piensa qué tipo de cliente te gustaría tener más a menudo.'
        : j.motivo === 'ya' ? 'Ya tienes una reunión reservada con ese correo o teléfono. Puedes verla o cambiarla con «Mi cita».'
        : 'Ahora mismo no puedo reservar desde el chat. Tengo tus datos apuntados; si tienes prisa, escríbenos por WhatsApp.';
      if (j.ok) mide('cita_reservada', { con: r.quien, origen: 'chat' });
      if (vista !== 'chat') { charla.push({ r: 'a', t: texto }); return guarda(); }
      ajustaCampo();
      fija();
      var ficha = cuerpo.querySelector('.oa-ficha'); if (ficha) ficha.remove();
      anota('a', texto);
      masPreguntas();
    }).catch(function () {
      if (res !== r) return;
      bt.disabled = false; bt.textContent = 'Confirmar la reunión';
      cuerpo.insertBefore(avisoDe(SIN_RED), bt.parentNode);
    });
  }

  /* ── mi cita ── */
  function pantalla() {
    vista = 'cita';
    pie.hidden = true; btMia.textContent = 'Volver';
    cuerpo.textContent = '';
    cuerpo.scrollTop = 0;
    for (var i = 0; i < arguments.length; i++) if (arguments[i]) cuerpo.appendChild(arguments[i]);
  }
  function h3(t) { return el('h3', { texto: t }); }
  function p(t) { return el('p', { 'class': 'oa-p', texto: t }); }
  function avisoDe(t) { return t ? el('div', { 'class': 'oa-aviso', role: 'alert', texto: t }) : null; }
  function gestiona(accion, datos, bt, al) {
    var antes = bt.textContent;
    bt.disabled = true; bt.textContent = 'Un momento...';
    var cuerpoPeticion = { accion: accion, email: cita.email, token: cita.token }, k;
    for (k in datos) cuerpoPeticion[k] = datos[k];
    pide('one-agency-mi-cita', cuerpoPeticion).then(function (j) {
      bt.disabled = false; bt.textContent = antes;
      if (vista !== 'cita') {
        // ha vuelto a la conversación mientras esperaba: se guarda el resultado sin cambiarle de pantalla
        if (j.ok && j.token) cita.token = j.token;
        if (j.ok && j.cita) cita.ultima = j.cita;
        if (j.ok && accion === 'cancelar') { cita.token = ''; cita.ultima = null; }
        return;
      }
      if (!j.ok && j.motivo === 'sesion') { cita.token = ''; return verCita('Han pasado más de 30 minutos. Pide un código nuevo.'); }
      al(j);
    }).catch(function () {
      bt.disabled = false; bt.textContent = antes;
      var viejo = cuerpo.querySelector('.oa-aviso'); if (viejo) viejo.remove();
      cuerpo.insertBefore(avisoDe(SIN_RED), cuerpo.firstChild);
      cuerpo.scrollTop = 0;
    });
  }
  function formulario(etiqueta, entrada, textoBoton, al) {
    var bt = el('button', { type: 'submit', 'class': 'oa-ok', texto: textoBoton });
    var f = el('form', { novalidate: '' }, el('label', { 'for': entrada.id, texto: etiqueta }), entrada, bt);
    f.addEventListener('submit', function (e) { e.preventDefault(); if (!bt.disabled) al(bt); });
    return f;
  }
  function verCita(aviso) {
    if (cita.ultima && cita.token && !aviso) return tarjeta(cita.ultima);
    var entrada = el('input', { id: 'oa-correo', type: 'email', autocomplete: 'email', inputmode: 'email', placeholder: 'tucorreo@empresa.com' });
    entrada.value = cita.email;
    pantalla(avisoDe(aviso), h3('Tu cita'), p('Escribe el correo con el que reservaste. Te mandamos un código para que solo tú puedas verla o cambiarla.'),
      formulario('Correo', entrada, 'Enviarme el código', function (bt) {
        var v = entrada.value.trim().toLowerCase();
        if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(v)) { cita.email = v; return verCita('Ese correo no parece completo. Revísalo.'); }
        cita.email = v; cita.token = ''; cita.ultima = null;
        gestiona('codigo', {}, bt, function () { verCodigo(); });
      }));
    if (!movil.matches) entrada.focus();
  }
  function verCodigo(aviso) {
    var entrada = el('input', { id: 'oa-codigo', type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '6', placeholder: '000000' });
    pantalla(avisoDe(aviso), h3('Mira tu correo'), p('Si hay una cita con ' + cita.email + ', te acaba de llegar un código de 6 cifras. Mira también en spam.'),
      formulario('Código', entrada, 'Ver mi cita', function (bt) {
        var v = entrada.value.replace(/\D/g, '');
        if (v.length !== 6) return verCodigo('El código tiene 6 cifras.');
        gestiona('entrar', { codigo: v }, bt, function (j) {
          if (!j.ok) return verCodigo('Ese código no es correcto o ha caducado.');
          cita.token = j.token; tarjeta(j.cita);
        });
      }),
      boton('Pedir otro código', 'oa-sec', function () { verCita(); }));
    if (!movil.matches) entrada.focus();
  }
  function tarjeta(c, aviso, bien) {
    cita.ultima = c;
    var datos = el('div', { 'class': 'oa-cita' }, el('b', { texto: c.cuando.charAt(0).toUpperCase() + c.cuando.slice(1) }), el('span', { texto: 'Con ' + c.con + ', por Google Meet. Dura 30 minutos.' }));
    var nota = avisoDe(aviso);
    if (nota && bien) nota.className += ' oa-bien';
    pantalla(nota, h3('Tu diagnóstico'), datos,
      c.meet ? enlace('Entrar en la reunión', 'oa-ok', c.meet, true) : null,
      c.puedeCambiar ? boton('Cambiar de hora', 'oa-sec', function () { horas(c, c.quien); })
        : p('Ya la has cambiado varias veces. Si necesitas otro cambio, escríbenos por WhatsApp.'),
      boton('Cancelar la cita', 'oa-sec oa-rojo', function () { cancelar(c); }));
  }
  function horas(c, quien, aviso) {
    var elegida = null;
    var quienes = el('div', { 'class': 'oa-quien' });
    [['angel', 'Con Ángel'], ['telmo', 'Con Telmo']].forEach(function (q) {
      var b = boton(q[1], '', function () { if (q[0] !== quien) horas(c, q[0]); });
      b.setAttribute('aria-pressed', q[0] === quien);
      quienes.appendChild(b);
    });
    var dias = el('div', {}, p('Buscando huecos...'));
    var ok = boton('Confirmar el cambio', 'oa-ok', function () {
      gestiona('cambiar', { quien: quien, slot: elegida }, ok, function (j) {
        if (j.ok) { mide('cita_cambiada'); return tarjeta(j.cita, 'Cambiada. Te hemos enviado la nueva hora al correo.', true); }
        horas(c, quien, j.motivo === 'limite' ? 'Ya has hecho el máximo de cambios. Escríbenos por WhatsApp.' : 'Esa hora ya no está libre. Elige otra.');
      });
    });
    ok.disabled = true;
    pantalla(avisoDe(aviso), h3('Elige la nueva hora'), quienes, dias, ok, boton('No cambiar nada', 'oa-sec', function () { tarjeta(c); }));
    gestiona('huecos', { quien: quien }, el('button'), function (j) {
      dias.textContent = '';
      if (!j.ok || !j.dias || !j.dias.length) { dias.appendChild(p('No hay huecos libres ahora. Prueba con la otra persona o escríbenos por WhatsApp.')); return; }
      j.dias.forEach(function (d) {
        var fila = el('div', { 'class': 'oa-dia' }, el('b', { texto: d.etiqueta }));
        d.horas.forEach(function (h) {
          var b = boton(h.h, '', function () {
            elegida = h.v; ok.disabled = false;
            [].forEach.call(dias.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b); });
          });
          b.setAttribute('aria-pressed', 'false');
          fila.appendChild(b);
        });
        dias.appendChild(fila);
      });
    });
  }
  function cancelar(c) {
    var si = boton('Sí, cancelar', 'oa-sec oa-rojo', function () {
      gestiona('cancelar', {}, si, function (j) {
        if (!j.ok) return tarjeta(c, 'No se ha podido cancelar. Inténtalo otra vez.');
        cita.token = ''; cita.ultima = null;
        mide('cita_cancelada');
        pantalla(h3('Cita cancelada'), p('Te lo hemos confirmado por correo. Cuando quieras, puedes reservar otro día.'), boton('Reservar otro día', 'oa-ok', function () { verChat(); empezar(); }));
      });
    });
    pantalla(h3('¿Cancelar la cita?'), p('Se anula la del ' + c.cuando + ' con ' + c.con + '.'), si, boton('No, volver', 'oa-ok', function () { tarjeta(c); }));
  }

  /* ── ventana ── */
  function ajusta() {
    // en el móvil la ventana sigue al hueco que deja libre el teclado
    var v = window.visualViewport;
    if (!panel || panel.hidden) return;
    if (v && movil.matches) { panel.style.height = v.height + 'px'; panel.style.top = v.offsetTop + 'px'; }
    else { panel.style.height = ''; panel.style.top = ''; }
  }
  function crea() {
    btMia = boton('Mi cita', 'oa-mia', function () { if (vista === 'chat') verCita(); else verChat(); });
    var x = boton('×', 'oa-x', cierra); x.setAttribute('aria-label', 'Cerrar el asistente');
    cara = orbe();
    var top = el('div', { 'class': 'oa-top' }, cara, el('div', { 'class': 'oa-tit' }, el('b', { texto: NOMBRE }), el('span', { texto: 'Agente de IA de O.N.E Agency' })), btMia, x);
    cuerpo = el('div', { 'class': 'oa-cuerpo', 'aria-live': 'polite' });
    campo = el('input', { type: 'text', maxlength: '500', placeholder: 'Escribe tu pregunta', 'aria-label': 'Escribe tu pregunta', enterkeyhint: 'send', autocomplete: 'off' });
    enviar = el('button', { type: 'submit', 'class': 'oa-ir', 'aria-label': 'Enviar', html: FLECHA });
    var form = el('form', { 'class': 'oa-form' }, campo, enviar);
    form.addEventListener('submit', function (e) { e.preventDefault(); pregunta(); });
    nota = el('p', { 'class': 'oa-nota', texto: NOMBRE + ' es una IA y puede equivocarse. No escribas datos sensibles. ' }, enlace('Privacidad', '', '/privacidad/', true));
    pie = el('div', { 'class': 'oa-pie' }, form, nota);
    panel = el('div', { id: 'oa-panel', role: 'dialog', 'aria-label': NOMBRE + ', agente de IA de O.N.E Agency' }, top, cuerpo, pie);
    panel.hidden = true;
    document.body.appendChild(panel);
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') cierra(); });
    if (window.visualViewport) { visualViewport.addEventListener('resize', ajusta); visualViewport.addEventListener('scroll', ajusta); }
    verChat();
  }
  function abre(enCita) {
    if (!panel) crea();
    quitaSaludo(); calla();
    var estaba = !panel.hidden;
    panel.hidden = false; fab.hidden = true; fab.style.display = 'none';
    if (movil.matches) document.documentElement.style.overflow = 'hidden';
    if (enCita) verCita(); else if (!movil.matches && vista === 'chat') campo.focus();
    ajusta();
    if (!estaba && vista === 'chat' && !res && charla.length) enfoca();
    if (!estaba) mide('chat_abierto');
  }
  function cierra() {
    if (!panel) return;
    panel.hidden = true; fab.hidden = false; fab.style.display = '';
    document.documentElement.style.overflow = '';
    if (location.hash === '#mi-cita' || location.hash === '#ona') history.replaceState(null, '', location.pathname + location.search);
    if (!movil.matches) fab.focus();
  }

  /* ── preguntas fuera del chat: una por tema, según lo que se está mirando ──
     pregunta, lo que contesta el visitante al pulsarla y lo que le responde ONA (sin gastar IA) */
  var DUDAS = {
    google: ['Cuando alguien busca lo que vendes, ¿sales tú o tu competencia?', 'Creo que sale antes mi competencia', 'Eso duele, porque quien busca ya quiere comprar. Suele fallar la ficha de Google, la web o las reseñas, y se puede revisar. ¿Qué vendes y en qué zona?'],
    horas: ['¿Cuántas horas se te van en lo mismo de todas las semanas?', 'Se me van demasiadas horas en tareas repetidas', 'Presupuestos, citas, facturas, contestar lo de siempre… casi siempre hay algo que puede hacerse solo. ¿Cuál es la que más te cansa?'],
    web: ['Tienes web, sí. ¿Pero te llama alguien por ella?', 'Mi web casi no me trae clientes', 'Suele ser por dos cosas: no la encuentran, o entran y no les invita a escribir. ¿A qué te dedicas? Te digo qué miraría primero.'],
    olvido: ['¿Te hicieron una web y nadie volvió a tocarla?', 'Ya me pasó: me dejaron la web abandonada', 'Pasa mucho. Aquí los objetivos se fijan por escrito antes de empezar y cada mes ves lo que se ha hecho. ¿Qué te falló aquella vez?'],
    solo: ['¿Qué te gustaría que se hiciera solo mientras tú trabajas?', 'Quiero que se atienda y se apunte a los clientes solo', 'Se puede montar: contestar, tomar los datos y dar cita. ¿Por dónde te escriben ahora, por WhatsApp, teléfono o correo?'],
    ia: ['Pregunta a ChatGPT por un negocio como el tuyo. ¿Sales?', 'ChatGPT no nombra mi negocio', 'La IA nombra lo que puede entender y comprobar. Eso se trabaja, aunque nadie puede garantizar que te cite. ¿Qué ofreces y dónde?'],
    llamadas: ['¿Cuántos mensajes se quedan sin contestar cuando estás liado?', 'Se me escapan mensajes y llamadas', 'Y cada uno puede acabar escribiendo al siguiente de la lista. Se puede contestar y apuntar solo. ¿Cuándo se te escapan más?'],
    papel: ['¿Tu equipo aún pasa los partes en papel o por WhatsApp?', 'Seguimos con papel y WhatsApp', 'Ahí se pierden horas y datos. Una app sencilla lo deja todo apuntado desde el móvil. ¿Cuántas personas sois y qué apuntáis?'],
    paso: ['¿Qué es lo que te frena para dar el paso?', 'No tengo claro si me merece la pena', 'Es lo normal antes de saber qué fallaría y qué no. Cuéntame a qué se dedica tu negocio y qué te gustaría cambiar.']
  };
  // en la portada manda la sección que está en pantalla
  var SECCIONES = { 'que-hacemos': 'horas', 'web-posicionamiento': 'web', 'metodo-orbita': 'olvido', casos: 'solo', blog: 'ia', conocenos: 'llamadas', servicios: 'horas', resultados: 'solo', ia: 'llamadas', herramientas: 'horas', comparacion: 'paso' };
  var PAGINAS = [
    [/chatbot/, ['llamadas', 'solo', 'horas']],
    [/apps-para/, ['papel', 'horas', 'solo']],
    [/automatiza|soluciones-para|recursos/, ['horas', 'llamadas', 'solo']],
    [/geo/, ['ia', 'google', 'web']],
    [/posicionamiento|diseno|webs-para/, ['google', 'web', 'olvido', 'ia']],
    [/como-trabajamos|sobre-nosotros|casos/, ['olvido', 'solo', 'paso']],
    [/preguntas/, ['paso', 'google', 'horas']],
    [/blog/, ['ia', 'google', 'horas']],
    [/./, ['google', 'horas', 'web', 'llamadas']]
  ];
  var TOPE = 4, ENTRE = 22000, DURA = 12000;
  function guardado() { try { return JSON.parse(sessionStorage.getItem('oa-dudas')) || { n: [], no: 0 }; } catch (e) { return null; } }
  function apuntaDudas(g) { try { sessionStorage.setItem('oa-dudas', JSON.stringify(g)); } catch (e) {} }
  // si ya ha abierto el chat o ha cerrado un globo, no se le vuelve a preguntar en esta visita
  function calla() { var g = guardado(); if (g) { g.no = 1; apuntaDudas(g); } }
  function quitaSaludo() { if (saludo) { saludo.remove(); saludo = null; } if (fab) fab.classList.remove('oa-habla'); }
  function enPantalla() {
    var medio = window.innerHeight / 2, hay = '';
    [].some.call(document.querySelectorAll('section[id]'), function (x) {
      var r = x.getBoundingClientRect();
      if (r.top <= medio && r.bottom > medio) { hay = x.id; return true; }
      return false;
    });
    return hay;
  }
  function toca(g) {
    var sec = enPantalla();
    // en la zona de contacto ya está el formulario: no se interrumpe
    if (sec === 'contacto') return null;
    var clave = location.pathname === '/' || location.pathname === '/index.html' ? SECCIONES[sec] : null;
    if (clave && g.n.indexOf(clave) < 0) return clave;
    var lista = PAGINAS.filter(function (x) { return x[0].test(location.pathname); })[0][1];
    return lista.filter(function (k) { return g.n.indexOf(k) < 0; })[0] || null;
  }
  function saluda(clave) {
    var d = DUDAS[clave];
    var no = boton('×', 'oa-no', function () { calla(); quitaSaludo(); });
    no.setAttribute('aria-label', 'Cerrar y no preguntar más');
    var frase = el('b', { texto: d[0] });
    var di = el('button', { type: 'button', 'class': 'oa-di' }, el('small', { texto: NOMBRE }), frase, el('em', { texto: 'Me pasa, cuéntame' }));
    di.addEventListener('click', function () { responder(d); });
    saludo = el('div', { id: 'oa-saludo' }, di, no);
    document.body.appendChild(saludo);
    fab.classList.add('oa-habla');
    teclea(frase);
  }
  function responder(d) {
    saludado = true;
    charla.push({ r: 'u', t: d[1] });
    guarda();
    var ya = !!panel;
    abre(false);
    if (ya) verChat();
    contesta(d[2]);
    mide('chat_pregunta_web');
  }
  function preguntasEnLaWeb() {
    if (/^\/(contacto|privacidad)/.test(location.pathname)) return;
    var llegada = Date.now(), ultima = 0, puesta = 0;
    var reloj = setInterval(function () {
      var g = guardado(), ahora = Date.now();
      if (!g || g.no || g.n.length >= TOPE || charla.length || res) { quitaSaludo(); return clearInterval(reloj); }
      if (saludo) { if (ahora - puesta > DURA && !saludo.matches(':hover')) { quitaSaludo(); ultima = ahora; } return; }
      if (document.hidden || (panel && !panel.hidden) || document.body.classList.contains('banner-visible') || document.querySelector('[aria-expanded="true"]')) return;
      // la primera espera a que se haya pasado la primera pantalla (o a que lleve un rato leyendo)
      var bajado = window.pageYOffset > window.innerHeight * 0.9;
      if (!g.n.length ? !(ahora - llegada > 6000 && (bajado || ahora - llegada > 18000)) : ahora - (ultima || llegada) < (ultima ? ENTRE : 9000)) return;
      var clave = toca(g);
      if (!clave) return;
      g.n.push(clave); apuntaDudas(g);
      puesta = ahora;
      saluda(clave);
    }, 1500);
  }
  // los ojos siguen al ratón; en el móvil echa un vistazo de vez en cuando
  function mira() {
    var cara = fab.querySelector('.oa-orbe'), pendiente = 0, x = 0, y = 0;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    function pon(mx, my) { cara.style.setProperty('--mx', mx); cara.style.setProperty('--my', my); }
    if (window.matchMedia && matchMedia('(hover:hover)').matches) {
      addEventListener('pointermove', function (e) {
        x = e.clientX; y = e.clientY;
        if (pendiente || fab.hidden) return;
        pendiente = setTimeout(function () {
          pendiente = 0;
          var r = fab.getBoundingClientRect(), dx = x - r.left - 30, dy = y - r.top - 30, d = Math.max(160, Math.sqrt(dx * dx + dy * dy));
          pon((dx / d).toFixed(2), (dy / d).toFixed(2));
        }, 90);
      }, { passive: true });
    } else {
      var gestos = [[0, 0], [.8, -.5], [0, 0], [1, 0], [0, 0], [.3, .6]], i = 0;
      setInterval(function () { if (document.hidden || fab.hidden) return; i = (i + 1) % gestos.length; pon(gestos[i][0], gestos[i][1]); }, 2600);
    }
  }

  function arranca() {
    document.head.appendChild(el('style', { id: 'oa-css', texto: CSS }));
    fab = el('button', { id: 'oa-fab', type: 'button', 'aria-label': 'Habla con ' + NOMBRE + ', la agente de IA: preguntas, reservar y tu cita', click: function () { abre(false); } },
      el('span', { 'class': 'oa-cuerpecito' }, el('span', { 'class': 'oa-sombra' }), orbe()), el('span', { 'class': 'oa-rot', 'aria-hidden': 'true' }, el('b', { texto: NOMBRE }), el('small', { texto: 'Nuestra agente de IA' })));
    document.body.appendChild(fab);
    // en las páginas interiores el aviso de cookies es otro (#ck): el botón se sube para no tapar «Aceptar»
    var ck = document.getElementById('ck');
    if (ck) {
      var apartar = function () {
        var visible = getComputedStyle(ck).display !== 'none';
        document.body.classList.toggle('banner-visible', visible);
        if (visible) document.body.style.setProperty('--banner-h', ck.offsetHeight + 'px');
      };
      new MutationObserver(apartar).observe(ck, { attributes: true, attributeFilter: ['style', 'class'] });
      apartar();
    }
    [].forEach.call(document.querySelectorAll('[data-ona-cara]'), function (hueco) { hueco.appendChild(orbe()); });
    // los enlaces de los correos (#mi-cita) abren la gestión de la cita; #ona abre la conversación
    function porDireccion() { if (location.hash === '#mi-cita') abre(true); else if (location.hash === '#ona') abre(false); }
    addEventListener('hashchange', porDireccion);
    document.addEventListener('click', function (e) {
      if (!e.target.closest) return;
      if (e.target.closest('[data-ona]')) { e.preventDefault(); abre(false); return; }
      var a = e.target.closest('a[href]');
      if (!a) return;
      if ((a.hash === '#mi-cita' || a.hash === '#ona') && a.pathname === location.pathname) { e.preventDefault(); abre(a.hash === '#mi-cita'); }
      else if (panel && !panel.hidden && panel.contains(a) && movil.matches && !a.target) cierra();
    });
    porDireccion();
    mira();
    preguntasEnLaWeb();
  }
  if (document.body) arranca(); else document.addEventListener('DOMContentLoaded', arranca);
})();
