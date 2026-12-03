import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "pages-output");
const origin = process.env.TRAZA_ORIGIN ? new URL(process.env.TRAZA_ORIGIN) : null;
if (origin && (origin.protocol !== "https:" || origin.href !== origin.origin + "/")) {
  throw new Error("TRAZA_ORIGIN debe ser un origen HTTPS sin ruta.");
}
const indexable = Boolean(origin) && (!process.env.CF_PAGES || process.env.CF_PAGES_BRANCH === "cloudflare-pages");
const publishedRoutes = new Set();
const familyScript = await readFile(join(root, "catalogue.js"), "utf8");
const { families } = await import("data:text/javascript;base64," + Buffer.from(familyScript).toString("base64"));
const sizeScript = await readFile(join(root, "file-sizes.js"), "utf8");
const { fileSizes } = await import("data:text/javascript;base64," + Buffer.from(sizeScript).toString("base64"));
const categoryLabels = {
  residential: "Vivienda", urban: "Mobiliario urbano", shade: "Sombra y recorridos",
  landscape: "Paisajismo", seating: "Asientos", dividers: "Divisores",
  furniture: "Mobiliario", play: "Juego infantil", indoor: "Interiores", tables: "Mesas", storage: "Almacenamiento", reading: "Lectura", curtain: "Fachadas",
};
const escaped = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const labelFor = item => categoryLabels[item.category] ?? "Familias Revit";
const familyUrl = item => "/familias/" + item.id + "/";
const footer = '<footer class="wrap" style="padding-block:1.5rem"><nav aria-label="Información del sitio"><a href="/acerca/">Acerca de</a> · <a href="/privacidad/">Privacidad</a> · <a href="/terminos/">Términos</a></nav></footer>';
const tallerReceiver = '<script>(function(){try{var h=location.hash||"";var m=h.match(/(?:^|[#&])tl_migrate=([A-Za-z0-9_-]+)/);if(!m)return;var b=m[1].replace(/-/g,"+").replace(/_/g,"/");while(b.length%4)b+="=";var bytes=Uint8Array.from(atob(b),function(c){return c.charCodeAt(0)});var val=new TextDecoder().decode(bytes);var parsed=JSON.parse(val);if(parsed&&parsed.proposals&&parsed.proposals.length===2&&parsed.review&&parsed.challenge&&localStorage.getItem("traza-libre-taller-v1")===null){localStorage.setItem("traza-libre-taller-v1",val);}var clean=h.replace(/(?:^|[#&])tl_migrate=[A-Za-z0-9_-]+/,"").replace(/^&/,"#");history.replaceState(null,"",location.pathname+location.search+(clean==="#"?"":clean));}catch(e){}})();</script>';

function tags(path, title, description, image) {
  if (!indexable) return '<meta name="robots" content="noindex">';
  publishedRoutes.add(path);
  const url = new URL(path, origin).href;
  return '<link rel="canonical" href="' + escaped(url) + '">'
    + '<meta property="og:url" content="' + escaped(url) + '">'
    + '<meta property="og:type" content="website">'
    + '<meta property="og:title" content="' + escaped(title) + '">'
    + '<meta property="og:description" content="' + escaped(description) + '">'
    + '<meta property="og:image" content="' + escaped(new URL(image, origin).href) + '">';
}

function document(path, title, description, main, image = "/assets/Traza_Libre_Icono.png", includeInIndex = true) {
  const metadata = includeInIndex ? tags(path, title, description, image) : '<meta name="robots" content="noindex">';
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>' + escaped(title) + ' | Traza Libre</title><meta name="description" content="' + escaped(description) + '">'
    + '<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/fichas.css"><link rel="icon" href="/assets/Traza_Libre_Icono.png">'
    + metadata + '</head><body><header class="ficha-nav"><a href="/">Traza Libre</a><a href="/familias/">Familias Revit</a></header>'
    + '<main class="ficha-main">' + main + '</main>' + footer + '</body></html>';
}

async function save(path, data) {
  const file = join(output, path);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, data);
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const entry of await readdir(root, { withFileTypes: true })) {
  const name = entry.name;
  const path = join(root, name);
  if (entry.isDirectory() && ["assets", "familias", "downloads", "texturas", "Texturas"].includes(name)) {
    await cp(path, join(output, name), { recursive: true });
  }
  if (!entry.isFile() || !/\.(?:html|js|css|webmanifest)$/.test(name)) continue;
  if (!name.endsWith(".html")) {
    const content = await readFile(path, "utf8");
    await save(name, content);
    continue;
  }
  const original = await readFile(path, "utf8");
  if (name === "publicidad-marco.html" || name === "404.html") {
    await save(name, original.replace("</head>", '<meta name="robots" content="noindex"></head>'));
    continue;
  }
  const title = original.match(/<title>([^<]+)<\/title>/)?.[1] ?? "Traza Libre";
  const desc = original.match(/name="description" content="([^"]+)"/)?.[1] ?? title;
  const route = name === "index.html" ? "/" : "/" + name.slice(0, -5);
  let content = original.replace(/<link rel="canonical" href="[^"]+">\s*/g, "")
    .replace("</head>", tags(route, title, desc, "/assets/Traza_Libre_Icono.png") + tallerReceiver + "</head>")
    .replace("</body>", footer + "</body>");
  if (name === "index.html") {
    content = content.replace("</main>", '<p class="wrap"><a href="/familias/">Ver el índice de todas las fichas Revit</a></p></main>');
  }
  await save(name, content);
}

const allIds = new Set();
for (const item of families) {
  if (!/^[a-z0-9-]+$/.test(item.id) || allIds.has(item.id) || !fileSizes[item.file]) {
    throw new Error("Familia inválida o duplicada: " + item.id);
  }
  allIds.add(item.id);
  const rfa = "/familias/" + encodeURIComponent(item.file);
  const render = "/assets/" + item.id + ".webp";
  const plan = "/assets/" + item.id + "-planta.webp";
  const requiredFiles = ["/familias/" + item.file, render, ...(item.plan ? [plan] : [])];
  await Promise.all(requiredFiles.map(path => stat(join(output, path.slice(1)))));
  const name = item.es.name;
  const related = families.filter(other => other.id !== item.id && other.category === item.category).slice(0, 3);
  const dimensions = item.dimensions?.length
    ? '<div><dt>Dimensiones</dt><dd>' + escaped(item.dimensions.map(value => new Intl.NumberFormat("es", { maximumFractionDigits: 2 }).format(value)).join(" × ")) + ' m</dd></div>' : "";
  const facts = '<dl class="specs"><div><dt>Versión</dt><dd>Revit ' + item.version + '</dd></div>'
    + '<div><dt>Formato</dt><dd>.RFA</dd></div>' + dimensions
    + '<div><dt>Peso</dt><dd>' + Math.ceil(fileSizes[item.file] / 1024) + ' KiB</dd></div></dl>';
  const file = '<a class="button inverse" href="' + rfa + '" download>Descargar .RFA</a>';
  const advertising = '<aside class="advertising" data-ad-slot="family" hidden>'
    + '<div class="advertising-label" data-ad-label></div><div class="advertising-space" data-ad-space></div></aside>'
    + '<script type="module" src="/ads.js"></script>';
  const work = { "@context": "https://schema.org", "@type": "CreativeWork", name, description: item.es.description, inLanguage: "es" };
  if (indexable) Object.assign(work, { url: new URL(familyUrl(item), origin).href, image: new URL(render, origin).href });
  const english = '<details><summary>English details</summary><p>' + escaped(item.en.name) + '</p><p>' + escaped(item.en.description) + '</p><p>'
    + escaped(item.en.detail) + '</p></details><script>if(new URLSearchParams(location.search).get("lang")==="en")document.querySelector("details").open=true;</script>';
  const main = '<article><p class="kicker">' + escaped(labelFor(item)) + '</p><h1>' + escaped(name) + '</h1><p>' + escaped(item.es.description) + '</p>'
    + '<div class="ficha-preview"><figure><img src="' + render + '" alt="' + escaped("Vista 3D de " + name) + '"><figcaption>Vista 3D</figcaption></figure>'
    + (item.plan ? '<figure><img src="' + plan + '" alt="' + escaped("Vista en planta de " + name) + '"><figcaption>Vista en planta</figcaption></figure>' : '')
    + '</div><h2>Datos de la familia</h2>' + facts + '<p>' + escaped(item.es.detail) + '</p><p>' + file + '</p>' + advertising
    + '<h2>Cómo cargarla en Revit</h2><ol><li>Abre tu proyecto con Revit ' + item.version + ' o una versión posterior compatible.</li>'
    + '<li>En Insertar, elige Cargar familia y selecciona el archivo descargado.</li>'
    + '<li>Coloca la familia o selecciona su tipo en la herramienta correspondiente a su categoría.</li></ol>'
    + english + (related.length ? '<h2>Familias relacionadas</h2><ul>' + related.map(other => '<li><a href="' + familyUrl(other) + '">' + escaped(other.es.name) + '</a></li>').join("") + '</ul>' : "")
    + '</article><script type="application/ld+json">' + JSON.stringify(work).replaceAll("<", "\\u003c") + '</script>';
  await save("familias/" + item.id + "/index.html", document(familyUrl(item), name + " para Revit " + item.version, item.es.description, main, render));
}

const catalog = families.map(item => '<li><a href="' + familyUrl(item) + '">' + escaped(item.es.name) + '</a></li>').join("");
await save("familias/index.html", document("/familias/", "Familias gratuitas para Revit 2026", "Explora las fichas y descarga familias en formato RFA.", '<h1>Familias gratuitas para Revit 2026</h1><p>Abre una ficha para ver el modelo y descargar su archivo RFA.</p><ul class="ficha-index">' + catalog + '</ul>'));
for (const [slug, title, body] of [
  ["acerca", "Acerca de Traza Libre", "<p>Traza Libre reúne familias Revit y herramientas para practicar arquitectura. El catálogo incluye mobiliario, espacio público y paneles de fachada con archivos RFA.</p><p><a href=\"/familias/\">Explorar el catálogo</a></p>"],
  ["privacidad", "Privacidad", "<p>El catálogo y las descargas funcionan sin cuenta. Si usas el taller, sus avances se guardan en este navegador. Puedes borrarlos desde los ajustes del navegador.</p><p>Cloudflare aloja el sitio. Su servicio Web Analytics puede recoger métricas agregadas de visitas y rendimiento. Consulta la <a href=\"https://www.cloudflare.com/privacypolicy/\">política de privacidad de Cloudflare</a>.</p>"],
  ["terminos", "Términos de uso", "<p>La descarga de familias es gratuita. Revisa la versión y las medidas de cada archivo antes de incorporarlo a un proyecto. Conserva cualquier licencia que acompañe a recursos de terceros.</p>"],
]) {
  await save(slug + "/index.html", document("/" + slug + "/", title, title + " en Traza Libre.", "<h1>" + title + "</h1>" + body));
}

await save("404.html", document("/404", "Página no encontrada", "Página no encontrada", '<h1>Página no encontrada</h1><p><a href="/familias/">Explorar las familias Revit</a></p>', undefined, false));
await save("_headers", "/*.rfa\n  Content-Type: application/octet-stream\n  Content-Disposition: attachment\n/*.zip\n  Content-Disposition: attachment\n");
await save("robots.txt", "User-agent: *\nAllow: /\n" + (indexable ? "Sitemap: " + origin.origin + "/sitemap.xml\n" : ""));
await save("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + [...publishedRoutes].sort().map(path => "  <url><loc>" + escaped(new URL(path, origin).href) + "</loc></url>").join("\n") + "\n</urlset>\n");
console.log(families.length + " fichas Revit y " + publishedRoutes.size + " rutas en el sitemap.");
