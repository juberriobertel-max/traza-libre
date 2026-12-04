import { copy } from "../site-copy.js";
import { essentialFamilies } from "../familias-esenciales.js";

export const e = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
export const home = lang => lang === "en" ? "/en/" : "/";
export const catalog = lang => lang === "en" ? "/en/families/" : "/familias/";
export const family = (item, lang) => catalog(lang) + item.id + "/";
export const requestPage = lang => lang === "en" ? "/en/request-a-family/" : "/pide-una-familia/";
export const guide = lang => lang === "en" ? "/en/guides/load-families/" : "/guia/cargar-familias/";
export const rss = lang => lang === "en" ? "/en/updates.xml" : "/novedades.xml";
export const pair = path => ({ es: path("es"), en: path("en") });
const featured = ["cintas", "umbral", "pc-oleaje", "vivienda-cama-doble"];
const parametric = ["calle-parametrica-curva", "andador-parametrico", "vivienda-comedor", "vivienda-sofa-chaise"];
const chips = ["essentials", "doors", "windows", "bath", "lighting", "seating", "tables", "curtain", "play", "urban", "residential", "linear"];
const collections = [
  {
    es: ["familias-esenciales", "Familias esenciales para Revit", "Puertas, ventanas, sanitarios, mobiliario, iluminación y elementos urbanos para proyectos de uso cotidiano."],
    en: ["essential-revit-families", "Essential Revit families", "Doors, windows, plumbing fixtures, furniture, lighting and street elements for everyday projects."],
    ids: essentialFamilies.map(item => item.id),
  },
  {
    es: ["patio-escolar", "Familias para un patio escolar", "Juegos, recorridos cubiertos, bancos y jardineras para el anteproyecto de un patio escolar."],
    en: ["school-courtyard", "Families for a school courtyard", "Play equipment, sheltered routes, benches and planters for a school courtyard concept."],
    ids: ["cintas", "ronda", "trama", "umbral", "isla", "aula-al-aire-vivo"],
  },
  {
    es: ["mobiliario-urbano", "10 familias Revit de mobiliario urbano gratis", "Diez archivos RFA para andenes, plazas, parques y zonas de estancia."],
    en: ["street-furniture", "10 free Revit street furniture families", "Ten RFA files for sidewalks, plazas, parks and outdoor seating areas."],
    ids: ["umbral", "banco-meandro", "banco-serpiente-solar", "banco-cinta-cobalto", "banco-media-luna-verde", "banco-isla-archipielago", "banco-espiral-girasol", "banco-costura-doble", "mesa-picnic-radial", "ecoestacion-bici-petalos"],
  },
  {
    es: ["familias-parametricas", "Familias Revit paramétricas con controles editables", "Calles y recorridos que se trazan por puntos y muebles con dimensiones, materiales o configuraciones ajustables."],
    en: ["parametric-families", "Parametric Revit families with editable controls", "Point-based streets and pathways, and furniture with adjustable dimensions, materials or configurations."],
    ids: parametric,
  },
];
const collectionPath = (item, lang) => (lang === "en" ? "/en/collections/" : "/colecciones/") + item[lang][0] + "/";
const added = item => item.addedOn ?? ({ lineales: "2026-11-30", "mobiliario-vivienda": "2026-11-30", "mobiliario-de-autor": "2026-11-28", "patios-y-parques": "2026-11-28", "paneles-organicos": "2026-11-28" }[item.collection] ?? "");
const recent = items => items.filter(added).sort((a, b) => added(b).localeCompare(added(a)));

export const words = {
  es: {
    catalog: "Familias Revit gratis", request: "Pide una familia", discoveries: "Explora el catálogo", fallback: "Una selección para empezar.",
    popular: "Más descargadas", popularNote: "Según las descargas iniciadas en los últimos 30 días.", recent: "Recién añadidas",
    rare: "Difíciles de encontrar", rareNote: "Trazado por puntos, parámetros editables y familias con texturas.", collections: "Colecciones por proyecto",
    terms: "Términos de uso", license: "Uso libre en proyectos personales y comerciales", facts: "Datos del archivo", tech: "Tipos y parámetros",
    controls: "Controles documentados", format: "Formato", related: "Familias relacionadas", count: "descarga iniciada", counts: "descargas iniciadas",
    load: "Cómo cargar una familia en Revit", feed: "Seguir novedades por RSS", updates: "Novedades de Traza Libre",
    formText: "Cuéntanos qué familia te falta y para qué versión de Revit la necesitas.", label: "¿Qué familia necesitas?",
    version: "Versión de Revit", any: "Cualquiera", send: "Enviar solicitud", accepted: "Recibimos tu solicitud.",
    invalid: "Escribe al menos cinco caracteres, sin datos de contacto.",
    offline: "La recepción de solicitudes todavía no está activa.", unavailable: "El envío no está disponible en este momento. Tu texto sigue en el formulario.",
    email: "Correo electrónico", subscribe: "Suscribirme", consent: "Quiero recibir novedades por correo.",
    verify: "Revisa tu correo para confirmar la suscripción.", badEmail: "Comprueba el correo y marca la casilla de consentimiento.",
    loading: ["Abre el proyecto con una versión compatible de Revit. Consulta la versión en la ficha de la familia.", "En Insertar, selecciona Cargar familia y abre el archivo .RFA.", "Usa la herramienta de su categoría para colocarla. Para mobiliario, usa Componente. Para muros cortina, selecciona el paño y cambia su tipo.", "Comprueba cómo se ve en planta y 3D. Duplica el tipo si necesitas ajustar sus parámetros sin alterar las demás instancias."],
  },
  en: {
    catalog: "Free Revit families", request: "Request a family", discoveries: "Explore the catalog", fallback: "A selection to get started.",
    popular: "Most downloaded", popularNote: "Based on downloads started in the last 30 days.", recent: "Recently added",
    rare: "Hard to find", rareNote: "Point-based layouts, editable parameters and families with textures.", collections: "Collections by project",
    terms: "Terms of use", license: "Free to use in personal and commercial projects", facts: "File details", tech: "Types and parameters",
    controls: "Documented controls", format: "Format", related: "Related families", count: "download started", counts: "downloads started",
    load: "How to load a family into Revit", feed: "Follow updates via RSS", updates: "Traza Libre updates",
    formText: "Tell us which family you need and which version of Revit you work in.", label: "Which family do you need?",
    version: "Revit version", any: "Any version", send: "Send request", accepted: "We received your request.",
    invalid: "Enter at least five characters and omit contact details.",
    offline: "Family requests are not yet active.", unavailable: "The form is unavailable right now. Your text is still in the form.",
    email: "Email address", subscribe: "Subscribe", consent: "I want to receive email updates.",
    verify: "Check your email to confirm your subscription.", badEmail: "Check your email address and tick the consent box.",
    loading: ["Open your project in a compatible Revit release. Check the version on the family page.", "On the Insert tab, select Load Family and open the .RFA file.", "Use the tool for its category to place it. For furniture, use Component. For curtain walls, select a panel and change its type.", "Check the floor plan and 3D view. Duplicate the type if you need to adjust parameters without affecting other instances."],
  },
};

export function languageLinks(lang, paths) {
  return '<nav class="languages" aria-label="Idioma / Language">' + ["es", "en"].map(code =>
    '<a href="' + paths[code] + '" lang="' + code + '" hreflang="' + code + '"' + (code === lang ? ' aria-current="page"' : '') + '>' + code.toUpperCase() + '</a>',
  ).join("") + '</nav>';
}

const card = (item, lang) => '<a class="discovery-card" href="' + family(item, lang) + '"><img src="/assets/' + item.id + '.webp" width="400" height="300" loading="lazy" alt=""><span>' + e(item[lang].name) + '</span></a>';
const list = (items, renderer) => '<ul class="collection-list">' + items.map(item => '<li>' + renderer(item) + '</li>').join("") + '</ul>';
export function collectionLinks(item, lang) {
  const applicable = item ? collections.filter(collection => collection.ids.includes(item.id)) : collections;
  const links = list(applicable.length ? applicable : collections, collection => '<a href="' + collectionPath(collection, lang) + '">' + e(collection[lang][1]) + '</a>');
  return item ? links : links.replace("</ul>", '<li><a href="/mockups/">' + (lang === "es" ? "Maquetas y mobiliario" : "Furniture and scene mockups") + '</a></li></ul>');
}

function translate(source, lang) {
  const messages = { ...copy[lang], requestCta: words[lang].request };
  return source.replace(/(<([a-z][\w-]*)\b[^>]*\bdata-copy="([^"]+)"[^>]*>)[^<]*(<\/\2>)/gi,
    (match, before, tag, key, after) => key in messages ? before + e(messages[key]) + after : match);
}

export function makeHome(source, items, lang) {
  const t = words[lang];
  const byId = new Map(items.map(item => [item.id, item]));
  const byIds = ids => ids.map(id => byId.get(id));
  const shelf = (title, note, models, attrs = "") => '<section class="discovery-shelf"' + attrs + '><h2>' + e(title) + '</h2>'
    + (note ? '<p>' + e(note) + '</p>' : '') + '<div class="discovery-cards">' + models.map(item => card(item, lang)).join("") + '</div></section>';
  const discovery = '<div id="familias" class="shell discovery">'
    + shelf(t.discoveries, t.fallback, byIds(featured), ' data-popular-families data-title="' + e(t.popular) + '" data-note="' + e(t.popularNote) + '"')
    + shelf(t.recent, "", recent(items).slice(0, 4))
    + shelf(t.rare, t.rareNote, byIds(parametric))
    + '<section class="discovery-shelf"><h2>' + e(t.collections) + '</h2>' + collectionLinks(null, lang) + '<a href="' + rss(lang) + '">' + e(t.feed) + '</a></section></div>';
  const categoryNav = '<nav class="hero-chips" aria-label="' + (lang === "en" ? "Family categories" : "Categorías de familias") + '">'
    + chips.map(id => '<a href="' + catalog(lang) + '?categoria=' + id + '" data-track-category="' + id + '">' + e(copy[lang][id]) + '</a>').join("") + '</nav>';
  source = source.replace(/<section class="shell catalogue"[\s\S]*?<\/section>/, discovery)
    .replace(/<div class="languages"[\s\S]*?<\/div>/, languageLinks(lang, pair(home)))
    .replace('<body>', '<body data-home>')
    .replaceAll('href="./', 'href="/').replaceAll('src="./', 'src="/')
    .replaceAll('href="#" aria-label="Traza Libre"', 'href="' + home(lang) + '" aria-label="Traza Libre"')
    .replaceAll('href="#familias" data-copy=', 'href="' + catalog(lang) + '" data-copy=')
    .replace('<link rel="stylesheet" href="/styles.css">', '<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/fichas.css">')
    .replace('href="/vivienda.html" data-copy="furnitureCollection"', 'href="' + requestPage(lang) + '" data-copy="requestCta"')
    .replace('</div>\n      </div>\n      <button class="hero-picture" type="button" data-resource="ronda">', '</div>' + categoryNav + '</div><a class="hero-picture" href="' + catalog(lang) + 'ronda/">')
    .replace('</button>\n    </section>\n\n    <aside class="advertising"', '</a>\n    </section>\n\n    <aside class="advertising"')
    .replace('</head>', '<link rel="alternate" type="application/rss+xml" href="' + rss(lang) + '" title="' + e(t.updates) + '"></head>')
    .replace(/<title>[^<]+<\/title>/, '<title>' + e(copy[lang].title) + '</title>')
    .replace(/<meta name="description" content="[^"]+">/, '<meta name="description" content="' + e(copy[lang].heroText) + '">');
  if (lang === "en") source = source.replace('lang="es"', 'lang="en"').replace('href="/tutoriales.html"', 'href="/tutoriales-en.html"')
    .replace('alt="Vista axonométrica del Circuito Ronda Rosa"', 'alt="Axonometric view of the Ronda Rosa Play Circuit"').replace('aria-label="Cerrar"', 'aria-label="Close"');
  return translate(source, lang);
}

export function catalogBody(source, items, lang) {
  const t = words[lang];
  let main = source.match(/<section class="shell catalogue"[\s\S]*?<\/section>/)[0]
    .replace('class="shell catalogue"', 'class="catalog-page"')
    .replace('<h2 id="catalogue-title" data-copy="navFamilies">Familias Revit</h2>', '<h1 id="catalogue-title">' + e(t.catalog) + '</h1>')
    .replace('placeholder="Buscar una familia…"', 'placeholder="' + e(copy[lang].searchPlaceholder) + '" maxlength="100"')
    .replace(/<noscript>[\s\S]*?<\/noscript>/, '<div class="empty" id="empty-results" hidden><p>' + e(copy[lang].empty) + '</p><a class="button outline" href="' + requestPage(lang)
      + '">' + e(t.request) + '</a></div><noscript>' + list(items, item => '<a href="' + family(item, lang) + '">' + e(item[lang].name) + '</a>') + '</noscript>')
    .replaceAll('href="./', 'href="/');
  const kits = main.match(/<div class="furniture-kit">[\s\S]*?(?=<div class="resource-grid")/);
  if (kits) main = main.replace(kits[0], "").replace("</section>", kits[0] + "</section>");
  return translate(main, lang) + '<aside class="advertising" data-ad-slot="top" hidden><div class="advertising-label" data-ad-label></div><div class="advertising-space" data-ad-space></div></aside>'
    + '<h2>' + e(t.collections) + '</h2>' + collectionLinks(null, lang) + '<script type="module" src="/app.js"></script>';
}

export function auxiliaryPages(items, lang) {
  const t = words[lang];
  const byId = new Map(items.map(item => [item.id, item]));
  return [
    [requestPage(lang), t.request, t.formText, formPage(lang), pair(requestPage)],
    [guide(lang), t.load, t.loading[0], '<h1>' + e(t.load) + '</h1><ol class="collection-list">' + t.loading.map(step => '<li>' + e(step) + '</li>').join("") + '</ol>', pair(guide)],
    ...collections.map(item => {
      const [, title, description] = item[lang];
      return [collectionPath(item, lang), title, description, '<h1>' + e(title) + '</h1><p>' + e(description) + '</p><div class="discovery-cards">'
        + item.ids.map(id => card(byId.get(id), lang)).join("") + '</div>', pair(code => collectionPath(item, code))];
    }),
  ];
}

function formPage(lang) {
  const t = words[lang];
  const trap = '<div hidden><input name="website" tabindex="-1" autocomplete="off"></div>';
  const status = (success, invalid) => '<p role="status" data-success="' + e(success) + '" data-invalid="' + e(invalid) + '" data-unavailable="' + e(t.unavailable) + '"></p>';
  return '<h1>' + e(t.request) + '</h1><p>' + e(t.formText) + '</p><p class="request-status" data-requests-status hidden>' + e(t.offline) + '</p>'
    + '<form class="engagement-form" data-engagement-form="requests" method="post" action="/api/requests"><label for="description">' + e(t.label)
    + '</label><textarea id="description" name="description" rows="4" minlength="5" maxlength="400" required></textarea><label for="version">' + e(t.version)
    + '</label><select name="version" id="version"><option value="any">' + e(t.any) + '</option><option>2024</option><option>2025</option><option>2026</option><option>2027</option></select>'
    + trap + '<button type="submit" class="button inverse">' + e(t.send) + '</button>' + status(t.accepted, t.invalid) + '</form>'
    + '<h2>' + e(t.updates) + '</h2><form class="engagement-form" data-engagement-form="newsletter" method="post" action="/api/newsletter" hidden>'
    + '<label for="email">' + e(t.email) + '</label><input id="email" name="email" type="email" autocomplete="email" maxlength="254" required>'
    + '<label><input type="checkbox" name="consent" required> ' + e(t.consent) + '</label><a href="/privacidad/">' + (lang === "es" ? "Privacidad" : "Privacy") + '</a>'
    + trap + '<button type="submit" class="button inverse">' + e(t.subscribe) + '</button>' + status(t.verify, t.badEmail) + '</form>'
    + '<p><a href="' + rss(lang) + '">' + e(t.feed) + '</a></p>';
}

export function feed(items, lang, origin) {
  const t = words[lang];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>' + e(t.updates) + '</title><link>' + e(new URL(catalog(lang), origin).href)
    + '</link><description>' + e(copy[lang].catalogueText) + '</description><language>' + lang + '</language>'
    + recent(items).slice(0, 24).map(item => {
      const link = e(new URL(family(item, lang), origin).href);
      return '<item><title>' + e(item[lang].name) + '</title><link>' + link + '</link><guid>' + link + '</guid><description>'
        + e(item[lang].description) + '</description><pubDate>' + new Date(added(item)).toUTCString() + '</pubDate></item>';
    }).join("") + '</channel></rss>\n';
}
