export const detalles = [
  {
    id: "muro-ventana", category: "Fachadas", title: "Vierteaguas de ventana en muro de mampostería",
    description: "Un alféizar drenado devuelve al exterior el agua que alcanza la base del marco.",
    sides: ["EXTERIOR", "INTERIOR"],
    drawing: '<path class="muro" d="M172 242H458V349H172Z"/><path class="metal" d="M141 262L149 246L335 204H371V216H337L145 260Z"/><path class="agua" d="M147 266L137 252L338 205H386V181"/><path class="estructura" d="M315 57H340V188H377V205H312Z"/><path class="vidrio" d="M318 54H332V175H318Z"/><path class="sello" d="M378 186H401V205H378Z"/><path class="agua flecha" d="M237 214L177 228"/><path class="acabado" d="M386 207H460V222H386Z"/>',
    notes: [
      [218,230,118,161,"Vierteaguas","Dale caída al exterior y dibuja un goterón que separe el escurrimiento del paramento."],
      [386,185,486,117,"Bandeja bajo marco","Sube la membrana en la parte posterior y en los extremos laterales. Define la salida al exterior."],
      [389,196,501,219,"Sello interior","Conecta el marco con la barrera de aire interior usando un sello compatible con ambos soportes."],
      [326,168,244,86,"Marco y drenajes","Ubica los drenajes del perfil según la ficha de la ventana y mantenlos abiertos."]
    ],
    mistake: "Sellar toda la cara exterior del perfil y bloquear la salida del agua atrapada bajo el marco.",
    check: "Dibuja también una jamba para resolver cómo sube y termina la bandeja en los laterales."
  },
  {
    id: "cubierta-pretil", category: "Cubiertas", title: "Cubierta impermeabilizada contra pretil",
    description: "La membrana pasa de la superficie horizontal a la cara vertical y termina protegida bajo un remate.",
    sides: ["CUBIERTA", "FACHADA"],
    drawing: '<path class="estructura" d="M51 279H476V337H51Z"/><path class="muro" d="M398 98H476V279H398Z"/><path class="acabado" d="M51 250L379 226L398 207V279H51Z"/><path class="agua" d="M52 249L377 225L397 205V140"/><path class="metal" d="M382 103V80L480 72L489 96L476 94L476 85L395 93L395 103Z"/><path class="metal" d="M391 139H407V149H391Z"/><path class="agua flecha" d="M307 218L237 223"/>',
    notes: [
      [349,228,261,166,"Pendiente hacia el desagüe","Define una caída continua en la capa de formación de pendientes y comprueba el punto bajo en planta."],
      [389,212,311,112,"Cambio de plano","Usa la transición y el refuerzo previstos por el sistema para que la membrana no trabaje sobre un quiebre agudo."],
      [397,145,487,167,"Terminación vertical","Especifica la altura y fijación del remate con el sistema elegido y el nivel de acabado terminado."],
      [463,80,509,54,"Coronación","Resuelve el escurrimiento con un remate inclinado y goterones separados de ambas caras."]
    ],
    mistake: "Terminar la membrana contra el muro justo al nivel en que se empoza el agua.",
    check: "Traza en planta el recorrido al sumidero y define cómo evacuar el agua si el desagüe principal se obstruye."
  },
  {
    id: "fachada-ventilada", category: "Fachadas", title: "Arranque de fachada ventilada",
    description: "La cámara detrás del revestimiento admite aire y permite drenar el agua que llegue a su base.",
    sides: ["EXTERIOR", "INTERIOR"],
    drawing: '<path class="muro" d="M359 55H475V340H359Z"/><path class="aislante" d="M302 55H359V318H302Z"/><path class="agua" d="M300 55V306L159 331L149 341"/><path class="metal" d="M262 60H279V308H262Z"/><path class="acabado" d="M224 55H245V281H224Z"/><path class="metal" d="M243 277H269V292H243Z M267 136H354V148H267Z"/><path class="agua flecha" d="M291 290V218"/><path class="estructura" d="M359 323H475V350H359Z"/>',
    notes: [
      [267,142,213,100,"Subestructura","Coordina anclajes y ménsulas con un soporte verificado. Deja visible la conexión al soporte en el corte."],
      [292,254,192,203,"Cámara ventilada","Mantén la sección libre para aire y drenaje. Coordina las interrupciones y las barreras cortafuego exigibles."],
      [252,285,175,279,"Perfil antiinsectos","Usa un remate perforado compatible con el área libre de entrada que necesita el sistema."],
      [310,305,477,266,"Plano de drenaje","Lleva la barrera posterior hasta el tapajuntas, con solape a favor del escurrimiento."]
    ],
    mistake: "Cerrar la boca de la cámara con un perfil ciego y retener el agua detrás del panel.",
    check: "Comprueba la distancia al terreno terminado y las salpicaduras en el arranque."
  },
  {
    id: "ducha-sumidero", category: "Zonas húmedas", title: "Piso de ducha y sumidero impermeabilizado",
    description: "El agua que pasa por las juntas también necesita un camino hasta el desagüe.",
    sides: ["ÁREA DE DUCHA", "ENCUENTRO CON MURO"],
    drawing: '<path class="estructura" d="M62 276H447V347H62Z"/><path class="muro" d="M447 67H495V346H447Z"/><path class="acabado" d="M62 226L247 245H291L447 209V276H62Z"/><path class="agua" d="M62 226L250 247H289L445 210V128"/><path class="metal" d="M241 232H298V241H241Z M250 242H289V322H278V256H261V322H250Z"/><path class="agua flecha" d="M390 205L317 222"/><path class="acabado" d="M433 81H443V208H433Z"/>',
    notes: [
      [162,238,120,166,"Formación de pendiente","Forma la caída bajo la impermeabilización y mantenla en el acabado hacia el desagüe."],
      [271,247,252,136,"Unión con sumidero","Selecciona un sumidero compatible con la membrana y dibuja el encuentro con su brida."],
      [445,164,499,107,"Retorno vertical","Refuerza cambios de plano y penetraciones con accesorios del sistema."],
      [432,210,502,235,"Junta perimetral","Coordina el movimiento del encuentro con el sellador previsto para la exposición al agua."]
    ],
    mistake: "Confiar la estanqueidad a la baldosa y a la boquilla sin resolver la membrana.",
    check: "Define la prueba de estanqueidad y el momento de inspección antes de colocar el acabado."
  },
  {
    id: "cielo-raso-instalaciones", category: "Interiores", title: "Cielo raso suspendido con instalaciones",
    description: "La estructura del cielo y las redes comparten altura, con soportes y accesos propios.",
    sides: ["SECCIÓN LONGITUDINAL", "RECINTO"],
    drawing: '<path class="estructura" d="M61 80H504V126H61Z M321 126H373V185H321Z"/><path class="metal" d="M126 126H132V283H126Z M454 126H460V283H454Z M80 281H485V291H80Z M233 126H238V208H233Z M398 126H404V205H398Z"/><path class="agua" d="M175 216L440 211"/><path class="acabado" d="M80 293H278V308H80Z M353 293H485V308H353Z"/><path class="sello" d="M279 293H351V306H279Z"/><path class="agua flecha" d="M316 331V311"/>',
    notes: [
      [130,165,95,206,"Cuelgue del cielo","Fija el sistema de suspensión al soporte previsto y coordina la modulación con luminarias y registros."],
      [235,192,203,151,"Soporte de la red","Dispón soportes propios para las instalaciones según su sistema y su carga."],
      [347,184,367,120,"Cruce con la viga","Comprueba el diámetro exterior, la pendiente y la holgura de montaje debajo de la viga."],
      [316,299,389,336,"Registro","Ubícalo bajo el elemento que se deba mantener y comprueba el espacio de apertura."]
    ],
    mistake: "Usar la perfilería liviana del cielo como soporte de la tubería.",
    check: "Usa el coordinador de sección para comparar alturas y después valida el acceso real en planta."
  },
  {
    id: "tabique-junta-superior", category: "Interiores", title: "Junta superior de tabique ligero",
    description: "El encuentro puede admitir movimiento de la losa según el sistema de tabique especificado.",
    sides: ["RECINTO A", "RECINTO B"],
    drawing: '<path class="estructura" d="M70 67H490V114H70Z"/><path class="metal" d="M244 114H330V175H322V123H252V175H244Z M255 143H263V321H255Z M311 143H319V321H311Z"/><path class="aislante" d="M266 151H308V321H266Z"/><path class="acabado" d="M225 148H243V317H225Z M330 148H348V317H330Z"/><path class="sello" d="M225 126H243V146H225Z M330 126H348V146H330Z"/><path class="agua flecha" d="M176 117V160"/>',
    notes: [
      [282,124,287,46,"Canal superior","Usa el perfil de deslizamiento o el cabezal ensayado que corresponda al movimiento previsto."],
      [235,138,146,115,"Sello superior","Especifica un sello compatible con el movimiento y con el desempeño acústico o de fuego exigido."],
      [314,177,406,205,"Montante y fijación","Detalla la distancia y la fijación indicada por el fabricante, de forma que la junta pueda trabajar."],
      [284,250,183,277,"Relleno de cavidad","Coordina el aislamiento y las placas con el ensamble completo especificado."]
    ],
    mistake: "Atornillar placas y montantes a través de la zona de movimiento y trabar la junta.",
    check: "Cruza el detalle con la deformación prevista y con la ficha del ensamble completo."
  }
];

const artStyle = `
  .detail-art{font:16px system-ui,sans-serif;color:#283932}
  .detail-art .muro,.detail-art .estructura,.detail-art .acabado,.detail-art .metal,
  .detail-art .aislante,.detail-art .vidrio,.detail-art .sello{stroke:#46574e;stroke-width:1.5}
  .detail-art .muro{fill:url(#hachura)}
  .detail-art .estructura{fill:#bac4bc}
  .detail-art .acabado{fill:#e9d9b9}
  .detail-art .metal{fill:#718578}
  .detail-art .aislante{fill:#eee9af}
  .detail-art .vidrio{fill:#d4e9f2}
  .detail-art .sello{fill:#a0644d}
  .detail-art .agua{fill:none;stroke:#27708d;stroke-width:3;stroke-linejoin:round}
  .detail-art .flecha{marker-end:url(#flecha)}
  .detail-art .llamada line{stroke:#46574e;stroke-width:1.35}
  .detail-art .llamada circle:first-of-type{fill:#365e4a}
  .detail-art .llamada circle:nth-of-type(2){fill:#365e4a;stroke:#fff;stroke-width:1.6}
  .detail-art .llamada:hover circle:nth-of-type(2),.detail-art .llamada.activa circle:nth-of-type(2){fill:#963d27}
  .detail-art .llamada text{fill:#fff;text-anchor:middle;font-weight:bold;pointer-events:none}
  .detail-art .orientacion{fill:#3c5045;font-size:12px;letter-spacing:1.2px}
`;

function diagram(item, e, interactive = true) {
  const marks = item.notes.map(([x,y,tx,ty,title],i) => {
    const n = i + 1;
    const label = `<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}"/><circle cx="${x}" cy="${y}" r="3"/><circle cx="${tx}" cy="${ty}" r="13"/><text x="${tx}" y="${ty + 5}">${n}</text>`;
    return interactive ? `<a class="llamada" href="#nota-${n}" aria-label="${n}. ${e(title)}">${label}</a>` : `<g class="llamada">${label}</g>`;
  }).join("");
  return `<svg class="detail-art" xmlns="http://www.w3.org/2000/svg" width="560" height="390" viewBox="0 0 560 390" aria-labelledby="titulo-dibujo">
    <title id="titulo-dibujo">${e(item.title)}, sección esquemática</title><style>${artStyle}</style>
    <defs><pattern id="hachura" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
      <rect width="8" height="8" fill="#e9eee7"/><path d="M0 0V8" stroke="#c0ccc0" stroke-width="1.5"/></pattern>
      <marker id="flecha" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="#27708d"/></marker></defs>
    <rect width="560" height="390" fill="#fffef8"/>
    <text class="orientacion" x="25" y="25">${e(item.sides[0])}</text><text class="orientacion" x="535" y="25" text-anchor="end">${e(item.sides[1])}</text>
    ${item.drawing}${marks}
    <text class="orientacion" x="25" y="374">TRAZA LIBRE / ESQUEMA SIN ESCALA</text>
  </svg>`;
}

const svgPath = item => `/detalles-constructivos/${item.id}/traza-libre-${item.id}.svg`;

export function dibujosDetalles(e) {
  return detalles.map(item => [svgPath(item), diagram(item, e, false)]);
}

export function paginasDetalles(e) {
  const route = "/detalles-constructivos/";
  const title = "Detalles constructivos comentados";
  const description = "Secciones descargables con llamadas por capas, errores frecuentes y puntos de revisión.";
  const cards = detalles.map((item, i) => `<article class="detalle-card" data-categoria="${e(item.category)}">
    <a class="detalle-thumbnail" href="${route}${item.id}/" aria-label="Ver sección: ${e(item.title)}" tabindex="-1">
      <img src="${svgPath(item)}" alt="" width="560" height="390" loading="lazy"></a>
    <span class="kicker">${String(i+1).padStart(2,"0")} / ${e(item.category)}</span>
    <h2><a href="${route}${item.id}/">${e(item.title)}</a></h2><p>${e(item.description)}</p>
    <a class="detalle-link" href="${route}${item.id}/" aria-label="Ver detalle: ${e(item.title)}">Ver sección y notas <span aria-hidden="true">↗</span></a></article>`).join("");
  const filters = [...new Set(detalles.map(item => item.category))];
  const library = `<div class="detalle-page">
    <a class="detalle-link detalle-back" href="/taller">← Taller de arquitectura</a>
    <header class="detalle-intro"><p class="kicker">Taller de arquitectura</p><h1>${title}</h1><p>${description}</p></header>
    <div class="detalle-filter" hidden><label>Filtrar por sistema <select id="detalle-filtro"><option value="">Todos</option>${filters.map(category => `<option>${e(category)}</option>`).join("")}</select></label><span id="detalle-total" role="status"></span></div>
    <div class="detalle-cards">${cards}</div>
    <p class="detalle-disclaimer">Esquemas didácticos sin escala. Define dimensiones y especificaciones con los documentos de tu proyecto y del sistema elegido.</p>
    <a class="detalle-link" href="/coordinador-seccion">Abrir el coordinador de redes en sección</a></div>
    <script type="module" src="/detalles-ui.js"></script>`;
  return [[route, title, description, library], ...detalles.map(item => {
    const view = `<article class="detalle-page" data-ficha="${item.id}">
      <a class="detalle-link detalle-back" href="${route}">← Todos los detalles</a>
      <header class="detalle-intro"><p class="kicker">${e(item.category)}</p><h1>${e(item.title)}</h1><p>${e(item.description)}</p></header>
      <div class="detalle-actions"><a class="button inverse" href="${svgPath(item)}" download>Descargar SVG editable</a>
      <button class="button outline" id="detalle-print" type="button" hidden>Imprimir o guardar PDF</button></div>
      <div class="detalle-layout"><figure class="detalle-figure">${diagram(item, e)}<figcaption>Selecciona una llamada para leer su comentario.</figcaption></figure>
      <section aria-labelledby="capas"><h2 id="capas">Cómo leer el encuentro</h2><ol class="detalle-notes">${item.notes.map(([,,,,name,text],i) => `<li id="nota-${i+1}" tabindex="-1"><strong>${e(name)}</strong><p>${e(text)}</p></li>`).join("")}</ol></section></div>
      <div class="detalle-review"><section><h2>Error frecuente</h2><p>${e(item.mistake)}</p></section><section><h2>Qué revisar en tu plano</h2><p>${e(item.check)}</p></section></div>
      ${item.id === "cielo-raso-instalaciones" ? '<p class="detalle-related"><a class="detalle-link" href="/coordinador-seccion">Probar el cruce con una viga en el coordinador de sección</a></p>' : ""}
      <p class="detalle-disclaimer">Esquema didáctico sin escala. Define dimensiones y especificaciones con los documentos de tu proyecto y del sistema elegido.</p></article>
      <script type="module" src="/detalles-ui.js"></script>`;
    return [route + item.id + "/", item.title, item.description, view];
  })];
}
