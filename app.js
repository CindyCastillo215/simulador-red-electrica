(() => {
  // Define los niveles discretos de potencia disponibles por edificio
  const LEVELS = [
    { name: 'Sin energía', w: 0 },
    { name: 'Poco',        w: 5 },
    { name: 'Moderado',    w: 10 },
    { name: 'Alto',        w: 15 },
    { name: 'Muy alto',    w: 20 },
  ];

  // Define los edificios de la red y su voltaje nominal
  const BLD = [
    { id: 'hosp', name: 'Hospital',          v: 220, color: '#e5484d' },
    { id: 'esc',  name: 'Escuela',           v: 220, color: '#f08c00' },
    { id: 'fab',  name: 'Planta industrial', v: 440, color: '#7048e8' },
    { id: 'casa', name: 'Casas',             v: 127, color: '#1c7ed6' },
  ];

  // Almacena los escenarios didácticos con su capacidad y demanda esperada
  const CASOS = [
    { name: 'Un día normal de clases', cap: 55,
      story: 'Martes por la mañana. Los niños están en la <strong>escuela</strong> con luces y computadoras, la <strong>planta</strong> trabaja normal, el <strong>hospital</strong> atiende consultas como siempre y en las <strong>casas</strong> casi no hay nadie.',
      need: { hosp: 3, esc: 3, fab: 3, casa: 1 }, flex: [],
      lesson: 'En un día normal cada edificio necesita algo distinto: las casas casi vacías gastan poco.' },
    { name: 'Vacaciones de verano', cap: 50,
      story: '¡No hay clases! La <strong>escuela</strong> está cerrada y solo queda la luz del vigilante. Todos están en sus <strong>casas</strong> con ventiladores y tele. El <strong>hospital</strong> está tranquilo y la <strong>planta</strong> trabaja normal.',
      need: { hosp: 2, esc: 1, fab: 3, casa: 4 }, flex: [],
      lesson: 'En vacaciones la energía que no usa la escuela se necesita en las casas.' },
    { name: 'Regreso a clases', cap: 55,
      story: '¡Primer día de clases! La <strong>escuela</strong> está llena: luces, proyectores, computadoras y cafetería. Las <strong>casas</strong> se quedan medio vacías, el <strong>hospital</strong> está tranquilo y la <strong>planta</strong> trabaja normal.',
      need: { hosp: 2, esc: 4, fab: 3, casa: 2 }, flex: [],
      lesson: 'Cuando todos regresan a clases, la escuela pasa a ser de los edificios que más energía usan.' },
    { name: '¡Terremoto!', cap: 35,
      story: 'Un sismo dañó las líneas y solo llegan 35 W. El <strong>hospital</strong> recibe muchos heridos. La <strong>escuela</strong> se volvió albergue para familias. Las <strong>casas</strong> solo necesitan lo básico. La <strong>planta</strong> puede detenerse un tiempo.',
      need: { hosp: 4, esc: 2, fab: 3, casa: 1 }, flex: ['fab'],
      lesson: 'En un desastre, primero se da energía al hospital y a los albergues. Las fábricas pueden esperar.' },
    { name: 'Ola de calor', cap: 60,
      story: '¡Hace 40 °C! En las <strong>casas</strong> todos prendieron aire acondicionado. La <strong>escuela</strong> y el <strong>hospital</strong> necesitan ventiladores y refrigerar medicinas. La <strong>planta</strong> puede bajar su producción para ayudar.',
      need: { hosp: 3, esc: 3, fab: 3, casa: 4 }, flex: ['fab'],
      lesson: 'Con calor extremo todos piden más energía. Poner el aire a 25 °C ayuda a que alcance para todos.' },
    { name: 'De noche', cap: 40,
      story: 'Son las 10 de la noche. La <strong>escuela</strong> está cerrada y apagada. Las familias están en sus <strong>casas</strong> cenando y viendo tele. El <strong>hospital</strong> atiende urgencias y la <strong>planta</strong> tiene un turno pequeño.',
      need: { hosp: 3, esc: 0, fab: 2, casa: 3 }, flex: [],
      lesson: 'De noche no se necesita energía en la escuela. Dejar luces prendidas donde no hay nadie es desperdicio.' },
    { name: 'Final del mundial', cap: 55,
      story: '¡Juega la selección! Todos están en sus <strong>casas</strong> viendo el partido. La <strong>escuela</strong> dio el día libre y solo deja luz mínima. El <strong>hospital</strong> está tranquilo y la <strong>planta</strong> trabaja normal.',
      need: { hosp: 2, esc: 1, fab: 3, casa: 4 }, flex: [],
      lesson: 'Cuando millones de personas prenden la tele al mismo tiempo, la red tiene que estar lista.' },
    { name: 'Huracán', cap: 40,
      story: 'Llegó un huracán y la central solo produce 40 W. El <strong>hospital</strong> atiende emergencias. La <strong>escuela</strong> es refugio para muchas familias. En las <strong>casas</strong> que quedan solo hace falta lo básico. La <strong>planta</strong> cerró por seguridad.',
      need: { hosp: 4, esc: 3, fab: 0, casa: 1 }, flex: [],
      lesson: 'Durante un huracán las fábricas cierran y la energía se manda a hospitales y refugios.' },
    { name: 'Emergencia en el hospital', cap: 50,
      story: 'Llegaron muchos pacientes y el <strong>hospital</strong> necesita todos sus quirófanos. La <strong>escuela</strong> tiene clases normales y las <strong>casas</strong> están medio vacías. La <strong>planta</strong> puede bajar su producción un rato.',
      need: { hosp: 4, esc: 3, fab: 3, casa: 2 }, flex: ['fab'],
      lesson: 'El hospital siempre va primero: sus equipos mantienen vivas a las personas.' },
    { name: 'Feria de ciencias', cap: 60,
      story: '¡Hoy es la feria de ciencias en la <strong>escuela</strong>! Hay experimentos, robots y pantallas por todos lados. El <strong>hospital</strong> atiende como siempre, la <strong>planta</strong> trabaja normal y las <strong>casas</strong> están medio vacías.',
      need: { hosp: 3, esc: 4, fab: 3, casa: 2 }, flex: [],
      lesson: 'Cada evento especial cambia dónde se necesita la energía.' },
    { name: 'Domingo en familia', cap: 40,
      story: 'Es domingo. La <strong>escuela</strong> está cerrada y la <strong>planta</strong> solo tiene a un vigilante. Las familias están en sus <strong>casas</strong> cocinando y jugando. El <strong>hospital</strong> atiende como siempre.',
      need: { hosp: 3, esc: 0, fab: 1, casa: 3 }, flex: [],
      lesson: 'Los domingos la energía se usa sobre todo en las casas.' },
    { name: 'Noche de posadas', cap: 50,
      story: '¡Diciembre! Las <strong>casas</strong> tienen series de luces navideñas y piñatas. La <strong>escuela</strong> está de vacaciones y apagada. El <strong>hospital</strong> está tranquilo y la <strong>planta</strong> trabaja a medio turno.',
      need: { hosp: 2, esc: 0, fab: 2, casa: 4 }, flex: [],
      lesson: 'Las series de luces LED gastan mucho menos que las de focos tradicionales.' },
    { name: 'Contingencia ambiental', cap: 60,
      story: 'Con el calor el aire se llenó de contaminación y se activó la <strong>contingencia ambiental</strong>. La <strong>planta</strong> debe trabajar al mínimo para contaminar menos. El <strong>hospital</strong> recibe a muchas personas con problemas para respirar. En la <strong>escuela</strong> no hay recreo afuera y los salones usan ventiladores. En las <strong>casas</strong> todos prendieron el aire acondicionado.',
      need: { hosp: 4, esc: 3, fab: 1, casa: 4 }, flex: [],
      overMsg: { fab: '¡En contingencia la planta debe trabajar al mínimo! Más energía significa más humo y más contaminación.' },
      lesson: 'En una contingencia ambiental las fábricas reducen su trabajo para que el aire se limpie. Mira cómo se pone feliz el árbol cuando la planta contamina menos.' },
  ];

  // Contiene mensajes de retroalimentación y consejos de ahorro energético
  const MSG = {
    ok: {
      hosp: 'Quirófanos y monitores funcionando.',
      esc: 'Luces y computadoras encendidas: ¡a aprender!',
      fab: 'Las máquinas trabajan a tiempo.',
      casa: 'Las familias tienen luz, refri y tele.',
    },
    short: {
      esc: 'Algunos salones se quedaron sin luz.',
      fab: 'Algunas máquinas se detuvieron.',
      casa: 'Hubo apagones en algunas casas.',
    },
    severe: {
      esc: 'Casi no tuvo energía: se suspendieron las actividades.',
      fab: 'La planta tuvo que parar.',
      casa: 'Muchas familias se quedaron sin luz ni refrigerador.',
    },
  };

  const TIPS = [
    'Apagar la luz al salir de un cuarto ahorra energía.',
    'Un foco LED gasta hasta 80% menos energía que un foco tradicional.',
    'Los aparatos conectados "en espera" siguen gastando energía. ¡Desconéctalos!',
    'Para producir energía en muchas centrales se usa agua. Ahorrar luz también cuida el agua.',
    'Abrir las cortinas de día aprovecha la luz del sol en lugar de prender focos.',
  ];

  // Mantiene el estado activo de la simulación
  const st = { caso: 0, lvl: { hosp: 0, esc: 0, fab: 0, casa: 0 }, tripped: false, sound: true, count: 0, bag: [], evaluated: false };

  // Calcula parámetros eléctricos (P, V, I) y utilidades de formato
  const $ = id => document.getElementById(id);
  const fmt = (n, d = 1) => n.toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });
  const C = () => CASOS[st.caso];
  const W = id => LEVELS[st.lvl[id]].w;
  const total = () => BLD.reduce((s, b) => s + W(b.id), 0);
  const volts = b => {
    if (st.tripped) return 0;
    const T = total(), cap = C().cap;
    return T > cap ? b.v * cap / T : b.v;
  };
  const amps = b => {
    const V = volts(b);
    return V ? W(b.id) / V : 0;
  };

  // Sintetiza efectos sonoros mediante Web Audio API
  let ac;
  function tone(freqs, dur = .12, type = 'triangle', gap = .09) {
    if (!st.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * gap;
        o.type = type;
        o.frequency.value = f;
        g.gain.setValueAtTime(.0001, t);
        g.gain.exponentialRampToValueAtTime(.18, t + .02);
        g.gain.exponentialRampToValueAtTime(.0001, t + dur);
        o.connect(g).connect(ac.destination);
        o.start(t);
        o.stop(t + dur + .02);
      });
    } catch (e) {}
  }

  // Define las coordenadas horizontales y verticales de los edificios
  const CX = { hosp: 385, esc: 570, fab: 755, casa: 940 };
  const BY = 262;
  const SL = { y: 118, half: 62 };
  const stopX = (id, k) => CX[id] - SL.half + k * (SL.half * 2 / 4);

  function win(x, y, w, h) {
    return `<rect class="unlit" x="${x}" y="${y}" width="${w}" height="${h}" rx="2"/><rect class="lit" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" style="opacity:var(--p,1)"/>`;
  }
  const wins = arr => arr.map(a => win(...a)).join('');

  // Genera el dibujo SVG correspondiente a cada edificio
  function buildingArt(id) {
    const S = 'stroke="#2b3a42" stroke-width="3"';
    if (id === 'hosp') {
      const w = [];
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) if (!(r === 1 && c === 1)) w.push([14 + c * 42, 30 + r * 28, 28, 18]);
      return `<rect y="14" width="140" height="96" rx="6" fill="#fff" ${S}/>
        <rect x="50" y="-6" width="40" height="28" rx="5" fill="#e5484d" ${S}/>
        <path d="M66 -1h8v7h7v8h-7v7h-8v-7h-7v-8h7z" fill="#fff"/>
        <g class="lits">${wins(w)}</g>
        <rect x="56" y="80" width="28" height="30" rx="3" fill="#ffc9c9" stroke="#2b3a42" stroke-width="2"/>`;
    }
    if (id === 'esc') {
      const w = [];
      for (let c = 0; c < 3; c++) w.push([16 + c * 42, 46, 26, 20]);
      w.push([16, 76, 26, 20], [100, 76, 26, 20]);
      return `<line x1="120" y1="-14" x2="120" y2="20" stroke="#2b3a42" stroke-width="3"/>
        <path d="M120 -14h18l-5 6 5 6h-18z" fill="#2f9e44"/>
        <path d="M0 34 70 0 140 34z" fill="#f08c00" ${S} stroke-linejoin="round"/>
        <circle cx="70" cy="22" r="6" fill="#ffe066" stroke="#2b3a42" stroke-width="2"/>
        <rect y="34" width="140" height="76" fill="#fff4e6" ${S}/>
        <g class="lits">${wins(w)}</g>
        <rect x="58" y="78" width="24" height="32" rx="3" fill="#ffc078" stroke="#2b3a42" stroke-width="2"/>`;
    }
    if (id === 'fab') {
      const w = [];
      for (let c = 0; c < 4; c++) w.push([12 + c * 32, 54, 22, 20]);
      return `<g class="smoke" id="smoke">${'<circle cx="118" cy="-14" r="9"/>'.repeat(8)}</g>
        <rect x="110" y="-12" width="16" height="50" fill="#adb5bd" ${S}/>
        <path d="M0 42V24l35-18v18l35-18v18l35-18v36z" fill="#d0bfff" ${S} stroke-linejoin="round"/>
        <rect y="40" width="140" height="70" fill="#e5dbff" ${S}/>
        <g class="lits">${wins(w)}</g>
        <rect x="50" y="84" width="40" height="26" fill="#9775fa" stroke="#2b3a42" stroke-width="2"/>`;
    }
    const w = [];
    [0, 48, 96].forEach(x => w.push([x + 6, 62, 10, 12], [x + 26, 62, 10, 12]));
    return [0, 48, 96].map(x => `
        <path d="M${x - 2} 46${x + 21} 20 ${x + 44} 46z" fill="#1c7ed6" ${S} stroke-linejoin="round"/>
        <rect x="${x}" y="44" width="42" height="66" fill="#e7f5ff" ${S}/>
        <rect x="${x + 15}" y="86" width="12" height="24" fill="#74c0fc" stroke="#2b3a42" stroke-width="2"/>`).join('') + `<g class="lits">${wins(w)}</g>`;
  }

  // Construye el deslizador SVG interactivo sobre cada edificio
  function selector(b) {
    const cx = CX[b.id], x1 = cx - SL.half, x2 = cx + SL.half;
    return `<g class="slider" id="sl-${b.id}" data-id="${b.id}" role="slider" tabindex="0"
               aria-label="Energía para ${b.name}" aria-valuemin="0" aria-valuemax="20" style="--c:${b.color}">
      <rect class="hit" x="${cx - 78}" y="22" width="156" height="150" rx="12"/>
      <text class="selTitle" x="${cx}" y="40" text-anchor="middle">NIVEL DE ENERGÍA</text>
      <text class="slName" id="sn-${b.id}" x="${cx}" y="74" text-anchor="middle"></text>
      <rect class="track" x="${x1 - 6}" y="${SL.y - 8}" width="${SL.half * 2 + 12}" height="16" rx="8"/>
      <rect class="trackFill" id="sf-${b.id}" x="${x1 - 6}" y="${SL.y - 8}" width="0" height="16" rx="8" fill="${b.color}"/>
      ${LEVELS.map((L, k) => `<circle class="tick" cx="${stopX(b.id, k)}" cy="${SL.y}" r="3"/>
        <text class="tickLbl" x="${stopX(b.id, k)}" y="${SL.y + 34}" text-anchor="middle">${L.w}</text>`).join('')}
      <text class="tickUnit" x="${x2 + 14}" y="${SL.y + 34}">W</text>
      <circle class="thumb" id="st-${b.id}" cx="${x1}" cy="${SL.y}" r="17" stroke="${b.color}"/>
    </g>`;
  }

  // Genera un aerogenerador en la posición horizontal indicada
  function turbine(x) {
    return `<line x1="${x}" y1="250" x2="${x}" y2="350" stroke="#e9ecef" stroke-width="6" stroke-linecap="round"/>
      <line x1="${x}" y1="250" x2="${x}" y2="350" stroke="#adb5bd" stroke-width="2"/>
      <g class="blade" style="transform-origin:${x}px 250px">
        ${[0, 120, 240].map(a => `<path d="M${x} 250 L${x - 5} 205 L${x} 194 L${x + 5} 205Z" fill="#f8f9fa" stroke="#868e96" transform="rotate(${a} ${x} 250)"/>`).join('')}
      </g>
      <circle cx="${x}" cy="250" r="6" fill="#495057"/>`;
  }

  // Genera el árbol indicador de calidad del aire según el humo industrial
  function treeSvg() {
    const x = 0, y = 0, K = '#1d2a33';
    const eyes = `<circle cx="${x - 10}" cy="${y - 4}" r="3.5" fill="${K}"/><circle cx="${x + 10}" cy="${y - 4}" r="3.5" fill="${K}"/>`;
    const brows = `<path d="M ${x - 16},${y - 13} l 9,3 M ${x + 16},${y - 13} l -9,3" stroke="${K}" stroke-width="2.5" stroke-linecap="round"/>`;
    const faces = [
      `<path d="M ${x - 12},${y + 5} Q ${x},${y + 20} ${x + 12},${y + 5} Z" fill="${K}"/><circle cx="${x - 18}" cy="${y + 5}" r="4" fill="#ff8787" opacity=".7"/><circle cx="${x + 18}" cy="${y + 5}" r="4" fill="#ff8787" opacity=".7"/>`,
      `<path d="M ${x - 10},${y + 7} Q ${x},${y + 15} ${x + 10},${y + 7}" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
      `<path d="M ${x - 9},${y + 10} H ${x + 9}" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
      `${brows}<path d="M ${x - 10},${y + 14} Q ${x},${y + 6} ${x + 10},${y + 14}" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
      `${brows}<path d="M ${x - 12},${y + 17} Q ${x},${y + 3} ${x + 12},${y + 17}" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/><path d="M ${x - 13},${y + 1} q -3,7 0,9 q 3,-2 0,-9 z M ${x + 13},${y + 1} q -3,7 0,9 q 3,-2 0,-9 z" fill="#4dabf7"/>`,
    ];
    return `<g aria-hidden="true">
      <g transform="translate(-190,262) scale(1.9)">
        <rect x="-7" y="18" width="14" height="40" rx="3" fill="#8d5a2b" stroke="#2b3a42" stroke-width="2"/>
        <circle id="crown" cx="0" cy="0" r="32" fill="#40c057" stroke="#2b3a42" stroke-width="2.5"/>
        ${faces.map((f, i) => `<g class="tree-face" id="face-${i}" style="opacity:${i ? 0 : 1}">${eyes}${f}</g>`).join('')}
      </g>
      <text x="-190" y="172" text-anchor="middle" class="selTitle">AIRE DE LA CIUDAD</text>
      <text id="treeMsg" x="-190" y="402" text-anchor="middle" class="blabel" style="font-size:20px"></text>
    </g>`;
  }

  // Renderiza la escena completa de la ciudad y conecta los eventos de los deslizadores
  function drawCity() {
    const BUS = 392;
    $('city').innerHTML = `
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d0ebff"/><stop offset="1" stop-color="#e7f5ff"/></linearGradient></defs>
      <rect x="-2000" y="-2000" width="4960" height="2010" fill="#d0ebff"/>
      <rect x="-2000" y="9" width="4960" height="342" fill="url(#sky)"/>
      <rect x="-2000" y="360" width="4960" height="2000" fill="#c3e6ad"/>
      <rect x="-2000" y="350" width="4960" height="12" fill="#d8f0c8"/>
      <g fill="#8fcf74"><circle cx="40" cy="470" r="14"/><circle cx="930" cy="470" r="12"/></g>
      ${treeSvg()}

      <path id="c-trunk" class="cable" d="M190 330 H205"/>
      <path class="cable" d="M275 340 H292 V${BUS} H${CX.casa}"/>
      ${BLD.map(b => `<path class="cable" d="M${CX[b.id]} ${BUS} V${BY + 110}"/>`).join('')}
      <path id="f-trunk" class="flow" d="M190 330 H205 M275 340 H292 V${BUS}"/>
      ${BLD.map(b => `<path id="f-${b.id}" class="flow" d="M292 ${BUS} H${CX[b.id]} V${BY + 110}"/>`).join('')}

      <g aria-hidden="true">
        <rect x="-46" y="36" width="176" height="138" rx="14" fill="#1d2a33" stroke="#ffc928" stroke-width="4"/>
        <text x="42" y="64" text-anchor="middle" style="font-family:var(--f-body);font-weight:900;font-size:14px;letter-spacing:.12em" fill="#c5d3cc">DISPONIBLE</text>
        <text id="capSvg" x="42" y="138" text-anchor="middle" style="font-family:var(--f-lcd);font-size:72px" fill="#ffc928"></text>
        <text x="42" y="162" text-anchor="middle" style="font-family:var(--f-lcd);font-size:15px" fill="#c5d3cc" id="capSvgSub"></text>
      </g>

      <g>
        <g aria-hidden="true">
          <path d="M-106 262 Q-96 256 -86 262 T-66 262 V310 H-106Z" fill="#74c0fc" stroke="#2b3a42" stroke-width="2.5"/>
          <path d="M-66 248 H-56 L-44 310 H-68Z" fill="#adb5bd" stroke="#2b3a42" stroke-width="2.5" stroke-linejoin="round"/>
          <path class="water" d="M-58 266 Q-46 278 -40 296"/>
          <rect x="-42" y="290" width="22" height="20" rx="3" fill="#fffaf0" stroke="#2b3a42" stroke-width="2.5"/>
          <circle cx="-31" cy="300" r="5" fill="none" stroke="#1c7ed6" stroke-width="2.5"/>
        </g>
        <g aria-hidden="true">
          ${[-12, 18].map(x => `
            <line x1="${x + 6}" y1="296" x2="${x + 6}" y2="310" stroke="#495057" stroke-width="3"/>
            <line x1="${x + 24}" y1="290" x2="${x + 24}" y2="310" stroke="#495057" stroke-width="3"/>
            <path d="M${x} 298 L${x + 30} 298 L${x + 36} 276 L${x + 6} 276Z" fill="#1c4f8a" stroke="#2b3a42" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M${x + 3} 287 H${x + 33} M${x + 10} 276 L${x + 8} 298 M${x + 21} 276 L${x + 19} 298 M${x + 31} 276 L${x + 29} 298" stroke="#74c0fc" stroke-width="1.2"/>
            <path class="shine" d="M${x + 9} 279 L${x + 15} 279 L${x + 12} 290 L${x + 6} 290Z" fill="#fff"/>`).join('')}
          <circle cx="20" cy="222" r="14" fill="#ffd43b" stroke="#f59f00" stroke-width="2.5"/>
          <path d="M20 200v-6M20 250v-6M-2 222h-6M48 222h-6M4 206l-4-4M36 238l4 4M36 206l4-4M4 238l-4 4" stroke="#f59f00" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        ${turbine(112)}${turbine(166)}
        <rect x="-108" y="310" width="298" height="46" rx="6" fill="#fffaf0" stroke="#2b3a42" stroke-width="3"/>
        <path d="M46 316 34 334h7l-2 14 12-19h-7z" fill="#ffc928" stroke="#2b3a42" stroke-width="1.5"/>
        <text class="bsub" x="-66" y="374" text-anchor="middle" style="font-size:14px;font-weight:700">hidráulica</text>
        <text class="bsub" x="21" y="374" text-anchor="middle" style="font-size:14px;font-weight:700">solar</text>
        <text class="bsub" x="139" y="374" text-anchor="middle" style="font-size:14px;font-weight:700">eólica</text>
        <text class="blabel" x="42" y="396" text-anchor="middle">Central</text>
        <text class="bsub" x="42" y="414" text-anchor="middle" id="capLabel"></text>
      </g>

      <g transform="translate(205,305)">
        <rect width="70" height="60" rx="6" fill="#e9ecef" stroke="#2b3a42" stroke-width="3" stroke-dasharray="6 4"/>
        <rect x="10" y="12" width="22" height="36" rx="3" fill="#868e96"/><rect x="38" y="12" width="22" height="36" rx="3" fill="#868e96"/>
        <path d="M13 20h16M13 28h16M13 36h16M41 20h16M41 28h16M41 36h16" stroke="#dee2e6" stroke-width="2"/>
        <g class="sparks" fill="#ffd43b" stroke="#e8590c" stroke-width="1.5">
          <path d="M34 -16 28 -2h6l-4 12 12-16h-6l4-10z"/><path d="M66 -8 62 2h5l-3 9 9-12h-5l3-7z"/><path d="M4 -6 0 4h5l-3 9 9-12H5l3-7z"/>
        </g>
        <text class="blabel" x="35" y="84" text-anchor="middle" style="font-size:15px">Subestación</text>
      </g>

      ${BLD.map(b => `
        ${selector(b)}
        <g id="b-${b.id}" transform="translate(${CX[b.id] - 70},${BY})">${buildingArt(b.id)}</g>
        <text class="blabel" x="${CX[b.id]}" y="${BUS + 28}" text-anchor="middle">${b.name}</text>
        <text class="bsub" x="${CX[b.id]}" y="${BUS + 48}" text-anchor="middle" id="t-${b.id}"></text>
        <g class="pill" id="p-${b.id}" style="display:none">
          <rect x="${CX[b.id] - 70}" y="${BUS + 60}" width="140" height="28" rx="14"/>
          <text x="${CX[b.id]}" y="${BUS + 79}" text-anchor="middle"></text>
        </g>`).join('')}
    `;

    const svg = $('city');
    const setLvl = (id, k) => {
      k = Math.max(0, Math.min(4, k));
      if (st.lvl[id] === k) return;
      st.lvl[id] = k;
      tone([300 + k * 110], .07);
      st.evaluated = false;
      update();
      idle();
    };
    const lvlFromPointer = (id, e) => {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const x = pt.matrixTransform(svg.getScreenCTM().inverse()).x;
      return Math.round((x - (CX[id] - SL.half)) / (SL.half * 2 / 4));
    };

    svg.querySelectorAll('.slider').forEach(g => {
      const id = g.dataset.id;
      g.addEventListener('pointerdown', e => {
        e.preventDefault();
        g.setPointerCapture(e.pointerId);
        g.classList.add('drag');
        g.focus({ preventScroll: true });
        setLvl(id, lvlFromPointer(id, e));
      });
      g.addEventListener('pointermove', e => {
        if (g.hasPointerCapture(e.pointerId)) setLvl(id, lvlFromPointer(id, e));
      });
      const end = e => {
        g.classList.remove('drag');
        try { g.releasePointerCapture(e.pointerId); } catch (_) {}
      };
      g.addEventListener('pointerup', end);
      g.addEventListener('pointercancel', end);
      g.addEventListener('keydown', e => {
        if (['ArrowRight', 'ArrowUp'].includes(e.key)) { e.preventDefault(); setLvl(id, st.lvl[id] + 1); }
        if (['ArrowLeft', 'ArrowDown'].includes(e.key)) { e.preventDefault(); setLvl(id, st.lvl[id] - 1); }
      });
    });
  }

  // Actualiza lecturas eléctricas, iluminación, humo, árbol y barra de carga
  function update() {
    const T = total(), cap = C().cap;

    BLD.forEach(b => {
      const k = st.lvl[b.id], sx = stopX(b.id, k);
      $('st-' + b.id).setAttribute('cx', sx);
      $('sf-' + b.id).setAttribute('width', sx - (CX[b.id] - SL.half) + 6 + (k ? 8 : 0));
      $('sn-' + b.id).textContent = k ? `${LEVELS[k].name} ·${LEVELS[k].w} W` : 'Sin energía · 0 W';
      $('sl-' + b.id).setAttribute('aria-valuenow', LEVELS[k].w);
      $('sl-' + b.id).setAttribute('aria-valuetext', `${LEVELS[k].name},${LEVELS[k].w} watts`);

      const P = W(b.id), V = volts(b), I = amps(b);
      const light = st.tripped ? 0 : (P / 20) * (T > cap ? cap / T : 1);
      const g = $('b-' + b.id);
      g.style.setProperty('--p', P ? (0.35 + light * 0.65).toFixed(2) : 0);
      g.querySelector('.lits').classList.toggle('flicker', !st.tripped && T > cap && P > 0);
      $('t-' + b.id).textContent = st.tripped ? '0 V · 0 A' : P ? `${fmt(V)} V · ${fmt(I, 3)} A` : 'apagado';

      const f = $('f-' + b.id);
      f.classList.toggle('off', st.tripped || P === 0);
      f.style.setProperty('--dur', Math.max(.35, 2.4 - P / 10).toFixed(2) + 's');
      if (!st.evaluated) $('p-' + b.id).style.display = 'none';
    });

    const fk = st.tripped ? 0 : st.lvl.fab;
    const sm = $('smoke'), puffs = [0, 2, 3, 5, 8][fk];
    sm.classList.toggle('off', fk === 0);
    sm.style.setProperty('--smoke', ['#cfd4d8', '#dee2e6', '#ced4da', '#adb5bd', '#868e96'][fk]);
    sm.style.setProperty('--sz', (1.1 + fk * 0.45).toFixed(2));
    sm.style.setProperty('--dy', (-30 - fk * 12) + 'px');
    sm.querySelectorAll('circle').forEach((c, i) => {
      c.style.display = i < puffs ? '' : 'none';
      c.setAttribute('r', 7 + fk * 2);
      c.style.animationDelay = puffs ? (-(i * 2.6 / puffs)).toFixed(2) + 's' : '0s';
      c.style.setProperty('--dx', (8 + (i % 3) * 8) + 'px');
    });

    const over = st.evaluated && st.lvl.fab > C().need.fab;
    const face = over ? 4 : [0, 1, 1, 2, 3][fk];
    for (let m = 0; m < 5; m++) $('face-' + m).style.opacity = m === face ? 1 : 0;
    $('crown').setAttribute('fill', ['#40c057', '#51cf66', '#94d82d', '#a9b46a', '#a39a7a'][face]);
    $('treeMsg').textContent = over ? '¡Humo de más!' : ['¡Aire limpio!', 'Aire limpio', 'Poquito humo', 'Algo de humo', 'Mucho humo'][fk];

    const ft = $('f-trunk');
    ft.classList.toggle('off', st.tripped || T === 0);
    ft.classList.toggle('hot', T > cap);
    ft.style.setProperty('--dur', Math.max(.25, 2.2 - T / 30).toFixed(2) + 's');
    $('c-trunk').style.stroke = T > cap && !st.tripped ? '#c92a2a' : '';

    const max = cap * 1.4;
    $('fill').style.width = Math.min(100, T / max * 100) + '%';
    $('fill').style.background = T > cap * 1.1 ? 'var(--bad)' : T > cap ? 'var(--warn)' : 'var(--ok)';
    $('markCap').style.left = (cap / max * 100) + '%';
    $('usedW').textContent = T;
    $('capSvg').setAttribute('fill', T > cap ? '#ff6b6b' : '#ffc928');
    $('capSvgSub').textContent = st.tripped ? 'fusible botado' : T > cap ? `te pasaste ${T - cap} W` : `usando ${T} W`;
    $('usedState').textContent = st.tripped ? 'fusible botado' : T > cap ? `te pasaste ${T - cap} W` : `sobran ${cap - T} W`;
    $('usedState').style.color = st.tripped || T > cap ? '#ff8787' : '#8ce99a';

    $('stage').classList.toggle('blackout', st.tripped);
    $('fuse').hidden = !st.tripped;
    $('send').disabled = st.tripped;
    $('sendTxt').textContent = st.tripped ? 'Primero reinicia el fusible' : '¡Enviar energía!';
  }

  // Restablece el mensaje inicial del panel de resultados
  function idle() {
    $('result').innerHTML = `<p class="idle">Aquí verás si tu red funcionó.</p>`;
  }

  // Genera la nota ambiental según el nivel asignado a la planta industrial
  function airNote() {
    if (st.tripped) return '';
    const k = st.lvl.fab, n = C().need.fab;
    if (k > n) return `<p class="air"><b>El árbol:</b> la planta trabajó más de lo necesario y echó humo de más. Eso contamina el aire sin ninguna necesidad.</p>`;
    if (k >= 3) return `<p class="air"><b>El árbol:</b> tu red funcionó, pero mira el humo. La planta necesitaba esa energía para trabajar y aun así ensucia el aire. Todo lo que producimos y consumimos cada día afecta el aire, por eso conviene no gastar de más.</p>`;
    if (k === 0) return `<p class="air"><b>El árbol:</b> la planta no trabajó, así que no salió humo. ¡El aire está limpio!</p>`;
    return '';
  }

  // Evalúa la distribución de potencia, asigna estrellas y muestra el diagnóstico
  function evaluate() {
    const c = C(), T = total(), cap = c.cap;
    const rows = BLD.map(b => {
      const k = st.lvl[b.id], n = c.need[b.id];
      let cls, label, msg;
      if (k > n) {
        cls = 'warn';
        label = 'De más';
        msg = c.overMsg && c.overMsg[b.id] ? c.overMsg[b.id] : n === 0 ? 'No necesitaba energía en este caso: se desperdició.' : `Necesitaba nivel ${LEVELS[n].name.toLowerCase()}. Lo demás se desperdició.`;
      } else if (k === n) {
        cls = 'ok';
        label = '¡Bien!';
        msg = n === 0 ? 'Bien apagado: no necesitaba energía.' : MSG.ok[b.id];
      } else if (b.id === 'hosp') {
        cls = 'bad';
        label = '¡Urgente!';
        msg = `Necesitaba nivel ${LEVELS[n].name.toLowerCase()}. ¡El hospital siempre va primero!`;
      } else if (c.flex.includes(b.id)) {
        cls = 'flex';
        label = 'Puede esperar';
        msg = 'En este caso puede recibir menos para ayudar a los demás. ¡Buena decisión!';
      } else if (n - k === 1) {
        cls = 'warn';
        label = 'Le faltó';
        msg = MSG.short[b.id];
      } else {
        cls = 'bad';
        label = 'Le faltó mucho';
        msg = MSG.severe[b.id];
      }
      return { b, k, n, cls, label, msg };
    });

    const hospOk = rows[0].cls === 'ok' || (rows[0].cls === 'warn' && rows[0].label === 'De más');
    rows.forEach(x => {
      if (x.cls === 'flex' && !hospOk) {
        const sev = x.n - x.k > 1;
        x.cls = sev ? 'bad' : 'warn';
        x.label = sev ? 'Le faltó mucho' : 'Le faltó';
        x.msg = (sev ? MSG.severe : MSG.short)[x.b.id];
      }
    });

    let stars, title, sum;
    const problems = rows.filter(x => x.cls === 'warn' || x.cls === 'bad');
    if (T > cap * 1.1) {
      stars = 0;
      title = '¡Apagón! Se botó el fusible';
      sum = `La ciudad pidió ${T} W, pero solo hay${cap} W. Cuando pedimos más energía de la que hay, el fusible se bota para proteger la red.`;
      st.tripped = true;
      rows.forEach(x => { x.cls = 'bad'; x.label = 'Sin luz'; x.msg = 'Se quedó a oscuras: 0 V y 0 A.'; });
    } else if (T > cap) {
      stars = 1;
      title = 'Sobrecarga: el voltaje bajó';
      sum = `Usaste ${T} W de${cap}. El voltaje del hospital bajó de 220 V a ${fmt(220 * cap / T)} V y los aparatos funcionan mal.`;
    } else {
      if (rows[0].label === '¡Urgente!') stars = 1;
      else if (!problems.length) stars = 3;
      else if (problems.length === 1 && problems[0].cls !== 'bad') stars = 2;
      else stars = 1;
      title = stars === 3 ? '¡Red perfecta!' : stars === 2 ? '¡Muy bien, casi perfecto!' : '¡Puedes hacerlo mejor!';
      sum = `Repartiste ${T} de${cap} W sin sobrecargar la red.`;
    }

    let tip;
    if (stars === 3) tip = `<b>¿Sabías que…?</b> ${c.lesson}${TIPS[Math.floor(Math.random() * TIPS.length)]}`;
    else if (T > cap) tip = `<b>Pista:</b> la suma de los cuatro edificios no puede pasar de ${cap} W. Revisa el número de arriba.`;
    else if (rows[0].label === '¡Urgente!') tip = '<b>Pista:</b> primero dale al hospital lo que necesita y luego reparte lo que sobra.';
    else tip = '<b>Pista:</b> vuelve a leer el caso: ahí dice qué edificio necesita más y cuál menos.';

    st.evaluated = true;
    const COL = { ok: '#2b8a3e', warn: '#e8590c', bad: '#d6336c', flex: '#4c6ef5' };
    rows.forEach(x => {
      const p = $('p-' + x.b.id);
      p.style.display = '';
      p.querySelector('rect').setAttribute('fill', COL[x.cls]);
      p.querySelector('text').textContent = x.label;
    });

    const star = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="${on ? '#ffc928' : '#e2dccd'}" stroke="${on ? '#b98a00' : '#c9bfa8'}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
    $('result').innerHTML = `
      <div class="rhead"><div class="rs" aria-label="${stars} de 3 estrellas">${[0, 1, 2].map(i => star(i < stars)).join('')}</div>
        <h2>${title}</h2></div>
      <p class="sum">${sum}</p>
      <ul class="rlist">${rows.map(x => `<li style="--c:${x.b.color}"><b>${x.b.name}:</b> ${x.msg}</li>`).join('')}</ul>
      <p class="tip">${tip}</p>${airNote()}`;

    if (stars === 0) tone([220, 160, 110], .25, 'sawtooth', .12);
    else if (stars === 3) tone([523, 659, 784, 1047], .18);
    else if (stars === 2) tone([523, 659, 784], .16);
    else tone([392, 330], .2);
    update();
  }

  // Selecciona el siguiente escenario al azar sin repetir hasta agotar la lista
  function nextCase() {
    if (!st.bag.length) {
      st.bag = CASOS.map((_, i) => i).filter(i => i !== st.caso);
      for (let i = st.bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [st.bag[i], st.bag[j]] = [st.bag[j], st.bag[i]];
      }
    }
    loadCase(st.bag.pop());
  }

  // Carga el escenario elegido y reinicia los niveles de los edificios
  function loadCase(i) {
    st.caso = i;
    st.tripped = false;
    st.evaluated = false;
    st.count++;
    BLD.forEach(b => st.lvl[b.id] = 0);
    const c = C();
    $('caseNum').textContent = st.count;
    $('caseName').textContent = c.name;
    $('caseStory').innerHTML = c.story;
    $('capBig').textContent = c.cap;
    $('capLabel').textContent = c.cap + ' W';
    $('capSvg').textContent = c.cap + ' W';
    update();
    idle();
  }

  // Registra los eventos de los botones de control
  $('send').addEventListener('click', evaluate);
  $('newCase').addEventListener('click', () => { tone([440, 550, 660], .08); nextCase(); });
  $('fuse').addEventListener('click', () => { st.tripped = false; st.evaluated = false; tone([440, 660], .12); update(); idle(); });
  $('btn-sound').addEventListener('click', e => {
    st.sound = !st.sound;
    e.target.textContent = 'Sonido: ' + (st.sound ? 'sí' : 'no');
    e.target.setAttribute('aria-pressed', st.sound);
  });
  $('btn-full').addEventListener('click', () => {
    try {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      else document.exitFullscreen().catch(() => {});
    } catch (e) {}
  });

  // Inicializa el mapa y carga el primer caso
  drawCity();
  st.caso = -1;
  nextCase();
})();
