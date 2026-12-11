import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "pages-output");

import { families } from "../catalogue.js";
import { fileSizes } from "../file-sizes.js";
import { mockupPages } from "./mockup-pages.mjs";
import { dibujosDetalles, paginasDetalles } from "./detalles.mjs";
import { auxiliaryPages, catalog, catalogBody, collectionLinks, e, family, feed, guide, home, languageLinks, makeHome, pair, requestPage, rss, words } from "./catalogue-pages.mjs";

const origin = new URL(process.env.TRAZA_ORIGIN ?? "https://traza-libre.pages.dev");
if (origin.protocol !== "https:" || origin.href !== origin.origin + "/") throw new Error("TRAZA_ORIGIN debe ser un origen HTTPS sin ruta.");
const indexable = Boolean(process.env.TRAZA_ORIGIN) && (!process.env.CF_PAGES || process.env.CF_PAGES_BRANCH === "cloudflare-pages");
const published = new Map();
const release = "2026-12-03";
const legacyDate = "2026-12-02";
const tallerReceiver = '<script>(function(){try{var h=location.hash||"";var m=h.match(/(?:^|[#&])tl_migrate=([A-Za-z0-9_-]+)/);if(!m)return;var b=m[1].replace(/-/g,"+").replace(/_/g,"/");while(b.length%4)b+="=";var bytes=Uint8Array.from(atob(b),function(c){return c.charCodeAt(0)});var val=new TextDecoder().decode(bytes);var parsed=JSON.parse(val);if(parsed&&parsed.proposals&&parsed.proposals.length===2&&parsed.review&&parsed.challenge&&localStorage.getItem("traza-libre-taller-v1")===null){localStorage.setItem("traza-libre-taller-v1",val);}var clean=h.replace(/(?:^|[#&])tl_migrate=[A-Za-z0-9_-]+/,"").replace(/^&/,"#");history.replaceState(null,"",location.pathname+location.search+(clean==="#"?"":clean));}catch(e){}})();</script>';

const footer = lang => '<footer class="ficha-footer"><nav aria-label="' + (lang === "es" ? "Información del sitio" : "Site information")
  + '"><a href="/acerca/">' + (lang === "es" ? "Acerca de" : "About") + '</a><a href="/privacidad/">' + (lang === "es" ? "Privacidad" : "Privacy")
  + '</a><a href="/terminos/">' + e(words[lang].terms) + '</a></nav></footer>';

function alternates(paths, tag) {
  if (!paths) return "";
  return ["es", "en", "x-default"].map(lang => '<' + tag + ' rel="alternate" hreflang="' + lang + '" href="' + e(new URL(paths[lang] ?? paths.es, origin).href) + (tag === "link" ? '">' : '"/>')).join("");
}

function tags(path, title, desc, image, paths, lastmod) {
  if (!indexable) return '<meta name="robots" content="noindex">';
  published.set(path, { paths, lastmod });
  const url = new URL(path, origin).href;
  return '<link rel="canonical" href="' + e(url) + '">' + alternates(paths, "link")
    + '<meta property="og:url" content="' + e(url) + '"><meta property="og:type" content="website">'
    + '<meta property="og:title" content="' + e(title) + '"><meta property="og:description" content="' + e(desc) + '">'
    + '<meta property="og:image" content="' + e(new URL(image, origin).href) + '">';
}

function document(path, title, description, content, { lang = "es", paths, image = "/assets/Traza_Libre_Icono.png", lastmod = release, index = true, stylesheet } = {}) {
  const legacyLang = lang === "es" && paths ? '<script>(function(){const q=new URLSearchParams(location.search);if(q.get("lang")==="en"){q.delete("lang");location.replace('
    + JSON.stringify(paths.en) + '+(q.size?"?"+q:"")+location.hash)}})()</script>' : "";
  return '<!doctype html><html lang="' + lang + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>' + e(title) + ' | Traza Libre</title><meta name="description" content="' + e(description) + '">'
    + '<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/fichas.css"><link rel="icon" href="/assets/Traza_Libre_Icono.png">'
    + (stylesheet ? '<link rel="stylesheet" href="' + e(stylesheet) + '">' : "")
    + (index ? tags(path, title, description, image, paths, lastmod) : '<meta name="robots" content="noindex">') + legacyLang
    + '<script type="module" src="/engagement.js"></script></head><body><header class="ficha-nav"><a href="' + home(lang)
    + '"><img src="/assets/Traza_Libre_Logo_Web.png" width="168" height="39" alt="Traza Libre"></a><nav><a href="' + catalog(lang) + '">'
    + e(lang === "es" ? "Familias Revit" : "Revit families") + '</a><a href="/mockups/">' + (lang === "es" ? "Maquetas" : "Mockups") + '</a><a href="' + requestPage(lang) + '">' + e(words[lang].request) + '</a></nav>'
    + (paths ? languageLinks(lang, paths) : '') + '</header><main class="ficha-main">' + content + '</main>' + footer(lang) + '</body></html>';
}

async function save(path, data) {
  const file = join(output, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, data);
}

const pageFile = path => path.slice(1) + "index.html";
const source = (await readFile(join(root, "index.html"), "utf8")).replaceAll("\r\n", "\n");
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const entry of await readdir(root, { withFileTypes: true })) {
  const { name } = entry;
  const path = join(root, name);
  if (entry.isDirectory() && ["assets", "familias", "downloads", "texturas", "Texturas"].includes(name)) await cp(path, join(output, name), { recursive: true });
  if (!entry.isFile() || !/\.(?:html|js|css|webmanifest)$/.test(name) || name === "index.html") continue;
  const content = await readFile(path, "utf8");
  if (!name.endsWith(".html")) {
    await save(name, content);
    continue;
  }
  if (name === "publicidad-marco.html" || name === "404.html") {
    await save(name, content.replace("</head>", '<meta name="robots" content="noindex"></head>'));
    continue;
  }
  const pathName = "/" + name.slice(0, -5);
  const lang = name === "tutoriales-en.html" ? "en" : "es";
  const other = /^tutoriales(?:-en)?\.html$/.test(name) ? { es: "/tutoriales", en: "/tutoriales-en" } : undefined;
  const title = content.match(/<title>([^<]+)<\/title>/)?.[1] ?? "Traza Libre";
  const desc = content.match(/name="description" content="([^"]+)"/)?.[1] ?? title;
  const lastmod = ["taller.html", "coordinador-seccion.html", "programa-arquitectonico.html", "asoleamiento.html"].includes(name) ? "2026-12-11" : legacyDate;
  await save(name, content.replace(/<link rel="canonical" href="[^"]+">\s*/g, "")
    .replace("</head>", tags(pathName, title, desc, "/assets/Traza_Libre_Icono.png", other, lastmod) + tallerReceiver + "</head>")
    .replace("</body>", footer(lang) + "</body>"));
}

const allIds = new Set();
const editorial = {
  cintas: {
    es: [["Tipos incluidos", "Compacto (85 %), Conjunto estándar y Amplio (115 %)."], ["Editar tipo", "Vuelo de pérgolas, acabados y visibilidad de pérgolas, envolvente y panel lúdico."]],
    en: [["Included types", "Compact (85%), Standard and Large (115%)."], ["Edit Type", "Pergola overhangs, finishes and visibility of the pergolas, shell and play panel."]],
  },
  "vivienda-sofa-chaise": {
    es: [["Geometría", "Dimensiones y lado de la chaise."], ["Materiales", "Tapizado, base y patas."]],
    en: [["Geometry", "Dimensions and chaise side."], ["Materials", "Upholstery, base and legs."]],
  },
  "vivienda-comedor": {
    es: [["Geometría", "Dimensiones de mesa."], ["Configuración", "Visibilidad de sillas de cabecera para 4 o 6 puestos."]],
    en: [["Geometry", "Table dimensions."], ["Configuration", "Optional end chairs for four or six seats."]],
  },
  "andador-parametrico": {
    es: [["Trazado", "Dos extremos sobre una cara horizontal."], ["Propiedades", "Ancho y alto libres, inclinación y separación de pórticos."]],
    en: [["Layout", "Two endpoints on a horizontal face."], ["Properties", "Clear width and height, frame inclination and spacing."]],
  },
};
const advertising = '<aside class="advertising" data-ad-slot="family" hidden><div class="advertising-label" data-ad-label></div>'
  + '<div class="advertising-space" data-ad-space></div></aside><script type="module" src="/ads.js"></script>';

for (const item of families) {
  if (!/^[a-z0-9-]+$/.test(item.id) || allIds.has(item.id) || !fileSizes[item.file]) throw new Error("Familia inválida: " + item.id);
  allIds.add(item.id);
  const rfa = "/familias/" + encodeURIComponent(item.file);
  const render = "/assets/" + item.id + ".webp";
  const views = [[render, "Vista 3D", "3D view"]];
  await Promise.all([stat(join(output, "familias", item.file)), stat(join(output, render.slice(1)))]);
  for (const [suffix, es, en] of [["planta", "Planta", "Floor plan"], ["alzado", "Alzado", "Elevation"], ["detalle", "Detalle", "Detail"]]) {
    const url = "/assets/" + item.id + "-" + suffix + ".webp";
    try {
      if ((await stat(join(output, url.slice(1)))).isFile()) views.push([url, es, en]);
    } catch (error) {
      if (error.code !== "ENOENT" || (suffix === "planta" && item.plan)) throw error;
    }
  }
  const paths = pair(lang => family(item, lang));
  const related = families.filter(other => other.id !== item.id && other.category === item.category).slice(0, 3);
  for (const lang of ["es", "en"]) {
    const t = words[lang];
    const text = item[lang];
    const english = lang === "en";
    const numbers = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
    const facts = [["Revit", item.version], [t.format, ".RFA"], [english ? "File size" : "Peso", Math.ceil(fileSizes[item.file] / 1024) + " KiB"]];
    if (item.dimensions?.length) facts.push([english ? "Dimensions" : "Dimensiones", item.dimensions.map(n => numbers.format(n)).join(" × ") + " m"]);
    const parameters = [[english ? "Types" : "Tipos", item.types], ...(item.specs?.[lang] ?? editorial[item.id]?.[lang] ?? [[t.controls, text.detail]])];
    const data = indexable ? '<script type="application/ld+json">' + JSON.stringify({
      "@context": "https://schema.org", "@type": ["Product", "CreativeWork"],
      name: text.name, description: text.description, inLanguage: lang, url: new URL(paths[lang], origin).href,
      image: views.map(([url]) => new URL(url, origin).href), isAccessibleForFree: true,
      license: new URL("/terminos/#licencia", origin).href,
      encoding: { "@type": "MediaObject", contentUrl: new URL(rfa, origin).href, encodingFormat: "application/octet-stream", contentSize: fileSizes[item.file] + " B" },
      offers: { "@type": "Offer", url: new URL(paths[lang], origin).href, price: 0, priceCurrency: "USD", availability: "https://schema.org/InStock" },
    }).replaceAll("<", "\\u003c") + '</script>' : "";
    const preview = views.map(([url, es, en], i) => {
      const caption = english ? en : es;
      return '<figure><a href="' + url + '"><img src="' + url + '" alt="' + e(caption + " · " + text.name)
        + '"' + (i ? ' loading="lazy"' : ' fetchpriority="high"') + '></a><figcaption>' + e(caption) + '</figcaption></figure>';
    }).join("");
    const content = '<article data-family-view="' + item.id + '"><p class="kicker">Revit ' + item.version + ' · RFA</p><h1>' + e(text.name) + '</h1><p class="ficha-summary">'
      + e(text.description) + '</p><p class="family-license"><a href="/terminos/#licencia">' + e(t.license) + '</a></p>'
      + '<div class="ficha-preview">' + preview + '</div><div class="ficha-actions"><a class="button inverse" href="' + rfa + '" data-download-family="'
      + item.id + '" download>' + (english ? "Download .RFA" : "Descargar .RFA") + '</a><span data-download-count hidden data-singular="' + e(t.count)
      + '" data-plural="' + e(t.counts) + '"></span><a href="' + guide(lang) + '">' + e(t.load) + '</a>' + (item.collection === "familias-esenciales"
      ? '<a href="/downloads/Texturas_Familias_Esenciales.zip" download>' + (english ? "Download render textures" : "Descargar texturas de render") + '</a>' : '')
      + '</div>' + advertising
      + '<h2>' + e(t.facts) + '</h2><dl class="specs">' + facts.map(([label, value]) => '<div><dt>' + e(label) + '</dt><dd>' + e(value) + '</dd></div>').join("") + '</dl>'
      + '<h2>' + e(t.tech) + '</h2><table class="family-data"><tbody>' + parameters.filter(([, value]) => value).map(([label, value]) =>
        '<tr><th scope="row">' + e(label) + '</th><td>' + e(value) + '</td></tr>',
      ).join("") + '</tbody></table><h2>' + e(t.collections) + '</h2>' + collectionLinks(item, lang)
      + (related.length ? '<h2>' + e(t.related) + '</h2><ul class="collection-list">' + related.map(model =>
        '<li><a href="' + family(model, lang) + '">' + e(model[lang].name) + '</a></li>',
      ).join("") + '</ul>' : '') + '</article>' + data;
    await save(pageFile(paths[lang]), document(paths[lang], text.name + " · Revit " + item.version, text.description, content,
      { lang, paths, image: render, lastmod: [release, item.addedOn, item.updatedOn].filter(Boolean).sort().at(-1) }));
  }
}

for (const lang of ["es", "en"]) {
  const path = home(lang);
  const content = makeHome(source, families, lang);
  const title = content.match(/<title>([^<]+)<\/title>/)[1];
  const desc = content.match(/name="description" content="([^"]+)"/)[1];
  await save(pageFile(path), content.replace("</head>", tags(path, title, desc, "/assets/ronda.webp", pair(home), release) + tallerReceiver + "</head>")
    .replace("</body>", footer(lang) + "</body>"));
  const catalogPath = catalog(lang);
  await save(pageFile(catalogPath), document(catalogPath, words[lang].catalog + " · " + families.length + " RFA", desc, catalogBody(source, families, lang), { lang, paths: pair(catalog) }));
  for (const [route, name, description, main, paths] of auxiliaryPages(families, lang)) {
    await save(pageFile(route), document(route, name, description, main, { lang, paths }));
  }
  await save(rss(lang).slice(1), feed(families, lang, origin));
}

for (const [slug, title, body] of [
  ["acerca", "Acerca de Traza Libre", '<p>Traza Libre reúne familias Revit y herramientas para practicar arquitectura.</p><p><a href="/familias/">Explorar el catálogo</a></p>'],
  ["privacidad", "Privacidad", "<p>El catálogo y las descargas funcionan sin cuenta. Las métricas registran vistas de fichas, descargas iniciadas, categorías y términos de búsqueda sin guardar IP, cookies ni identificadores de visitante. Evita escribir datos personales al buscar o sugerir familias.</p><p>Si usas el taller, sus avances se guardan en este navegador. Cloudflare aloja el sitio. Si está disponible la suscripción por correo, Buttondown procesa tu dirección con tu consentimiento y permite cancelar la suscripción desde cada mensaje.</p>"],
  ["terminos", "Términos de uso", '<h2 id="licencia">Licencia de las familias Traza Libre</h2><p>Puedes descargar, modificar e incorporar las familias de Traza Libre en proyectos personales y comerciales. Los recursos de terceros conservan las licencias que acompañan a sus archivos.</p><p>Revisa la compatibilidad, las medidas y el nivel de detalle de cada archivo antes de usarlo.</p>'],
]) {
  await save(slug + "/index.html", document("/" + slug + "/", title, title + " en Traza Libre.", "<h1>" + e(title) + "</h1>" + body));
}
for (const mockup of await mockupPages(root)) {
  await save(pageFile(mockup.route), document(mockup.route, mockup.title, mockup.description, mockup.content, {
    image: mockup.image, lastmod: "2026-12-04", stylesheet: mockup.stylesheet,
  }));
}
for (const [route, title, description, content] of paginasDetalles(e)) {
  await save(pageFile(route), document(route, title, description, content, {
    stylesheet: "/recursos-tecnicos.css", lastmod: "2026-12-11",
  }));
}
for (const [path, svg] of dibujosDetalles(e)) await save(path.slice(1), svg);
await save("404.html", document("/404", "Página no encontrada", "Página no encontrada", '<h1>Página no encontrada</h1><p><a href="/familias/">Explorar las familias Revit</a></p>', { index: false }));
await save("_headers", "/*.rfa\n  Content-Type: application/octet-stream\n  Content-Disposition: attachment\n/*.zip\n  Content-Disposition: attachment\n/*.xml\n  Content-Type: application/xml; charset=utf-8\n");
await save("_routes.json", JSON.stringify({ version: 1, include: ["/api/*"], exclude: [] }) + "\n");
await save("robots.txt", "User-agent: *\nAllow: /\n" + (indexable ? "Sitemap: " + origin.origin + "/sitemap.xml\n" : ""));
await save("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
  + [...published.keys()].sort().map(path => {
    const { paths, lastmod } = published.get(path);
    return "  <url><loc>" + e(new URL(path, origin).href) + "</loc><lastmod>" + e(lastmod) + "</lastmod>" + alternates(paths, "xhtml:link") + "</url>";
  }).join("\n") + "\n</urlset>\n");
console.log(families.length + " familias y " + published.size + " rutas en el sitemap.");
