import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { e } from "./catalogue-pages.mjs";

const title = "Maquetas y mobiliario Revit";
const description = "Colección de piezas independientes para Revit 2026. Explora interiores, asientos, espacios infantiles, mobiliario urbano y pérgolas.";
const home = "/mockups/";
const imageBase = "/assets/mockups/";
const downloadBase = "https://github.com/juberriobertel-max/traza-libre/releases/download/maquetas-revit-2026/";
const groups = {
  interior: ["Interiores", "Salas, comedor, iluminación y dormitorio.", "sala-pastel"],
  infantil: ["Infantil", "Piezas a escala infantil para lectura, juego y comedor.", "rincon-lectura"],
  concepto: ["Asientos de autor", "Once ejercicios de volumen, estructura y tapicería.", "galeria-asientos"],
  urbano: ["Espacio público", "Paradas, juegos conceptuales, quioscos y mobiliario de feria.", "paseo-prisma"],
  sombra: ["Pérgolas", "Cubiertas abiertas, onduladas, radiales y traslúcidas.", "jardin-de-sombra"],
};

const categories = { furniture: "Mobiliario", generic: "Modelo genérico", lighting: "Aparato de iluminación" };
const length = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 3 });
const measurements = sizes => sizes.map(mm => length.format(mm / 1000)).join(" × ") + " m";
const family = slug => home + slug + "/";
const context = slug => home + "ambientes/" + slug + "/";
const artwork = (slug, alt, options = "") => '<img src="' + imageBase + slug + '.webp" alt="' + e(alt) + '" ' + options + '>';
const fileLink = slug => downloadBase + "tl-" + slug + ".rfa";
const sectionLink = group => home + "#piezas?grupo=" + group;
const titleForGroup = group => groups[group][0];

function adSlot(placement) {
  return '<aside class="advertising" data-ad-slot="' + placement + '" hidden><div class="advertising-label" data-ad-label></div>' +
    '<div class="advertising-space" data-ad-space></div></aside>';
}

function marks(item, palette) {
  return '<ul class="mockup-materials" aria-label="Materiales">' + item.materials.map(name => (
    '<li><span aria-hidden="true" style="background:#' + palette[name] + '"></span>' + e(name) + '</li>'
  )).join("") + '</ul>';
}

function sceneCard(item, pieces) {
  return '<article class="mockup-scene"><a href="' + context(item.id) + '">' +
    artwork(item.id, "Maqueta 3D de " + item.title, 'width="1360" height="940" loading="lazy"') +
    '<div><h3>' + e(item.title) + '</h3><p>' + e(item.desc) + '</p><span>' + pieces + ' familias en la escena <b aria-hidden="true">↗</b></span></div></a></article>';
}

function pieceCard(item) {
  return '<article class="mockup-piece" data-mockup-group="' + item.group + '" data-mockup-find="' +
    e([item.name, item.description, titleForGroup(item.group), categories[item.kind], ...item.materials].join(" ")) + '">' +
    '<a href="' + family(item.id) + '" aria-label="Ver ficha de ' + e(item.name) + '">' +
    artwork(item.id, item.name, 'width="672" height="504" loading="lazy"') +
    '<div><p class="mockup-label">' + e(categories[item.kind]) + '</p><h3>' + e(item.name) +
    '</h3><span class="mockup-dimensions">' + measurements(item.dimensions) + '</span><b aria-hidden="true">↗</b></div></a></article>';
}

function gallery(data) {
  const { pieces, layouts, projects } = data;
  const counts = Object.fromEntries(Object.keys(groups).map(group => [group, pieces.filter(p => p.group === group).length]));
  const scene = layouts[0];
  const primary = '<section class="mockup-hero"><div class="mockup-hero-copy"><p class="mockup-label">Biblioteca Traza Libre · Revit 2026</p>' +
    '<h1>Maquetas<br>y mobiliario</h1><p>Explora ' + pieces.length + ' familias independientes en ' + layouts.length +
    ' escenas 3D de interiores, espacios infantiles y exteriores.</p><div class="mockup-actions"><a class="mockup-button" href="#piezas">Explorar piezas</a>' +
    '<a class="mockup-link" href="#ambientes">Ver las escenas ↓</a></div></div>' +
    '<a class="mockup-hero-image" href="' + context(scene.id) + '">' +
    artwork(scene.id, "Maqueta de Sala pastel con sofá Borgoña, butaca Bruma y mesa Mantequilla", 'width="1360" height="940" fetchpriority="high"') +
    '<span>' + e(scene.title) + ' <b aria-hidden="true">↗</b></span></a></section>';
  const shortcuts = '<nav class="mockup-groups" aria-label="Colecciones">' + Object.entries(groups).map(([key, [name, summary, thumbnail]]) => (
    '<a href="' + sectionLink(key) + '" data-mockup-jump="' + key + '">' + artwork(thumbnail, "", 'width="1360" height="940" loading="lazy"') +
    '<div><h2>' + e(name) + '</h2><span>' + counts[key] + ' familias</span></div></a>'
  )).join("") + '</nav>';
  const filters = '<div class="mockup-filter" data-mockup-controls hidden><div class="mockup-chips" aria-label="Filtrar familias">' +
    [["all", "Todas"], ...Object.entries(groups).map(([key, value]) => [key, value[0]])].map(([key, label]) =>
      '<button type="button" data-mockup-filter="' + key + '" aria-pressed="' + (key === "all") + '">' + e(label) + '</button>').join("") +
    '</div><label for="mockup-search">Buscar pieza</label><input type="search" id="mockup-search" placeholder="Sofá, pérgola, madera…"></div>';
  const models = '<section class="mockup-section" id="piezas"><div class="mockup-section-header"><h2>Familias individuales</h2>' +
    '<p>Consulta medidas, acabados y tipo de familia en cada ficha.</p></div>' + filters +
    '<p class="mockup-result" role="status" data-mockup-result>' + pieces.length + ' familias</p>' +
    '<div class="mockup-grid">' + pieces.map(pieceCard).join("") + '</div></section>';
  const scenes = '<section class="mockup-section" id="ambientes"><div class="mockup-section-header"><h2>Maquetas en contexto</h2>' +
    '<p>Abre cada ambiente para ver la composición y sus piezas.</p></div><div class="mockup-scene-grid">' +
    layouts.map(row => sceneCard(row, new Set(row.items).size)).join("") + '</div></section>';
  const packages = projects.length ? '<section class="mockup-packages"><div><h2>Proyectos de muestra</h2>' +
    '<p>Abre las vistas 3D del navegador de proyectos para recorrer los montajes en Revit 2026.</p></div><div class="mockup-actions">' +
    projects.map(p => '<a class="mockup-button" href="' + downloadBase + p.file + '" download>' + e(p.label) + ' · ZIP</a>').join("") +
    '</div></section>' : "";
  return '<div class="mockup-content">' + primary + adSlot("top") + shortcuts + scenes + models + packages + '</div>' +
    '<script type="module" src="/mockups.js"></script>';
}

function crumb(current, middle = "") {
  return '<nav class="mockup-crumb" aria-label="Ubicación"><a href="' + home + '">Maquetas y mobiliario</a><span aria-hidden="true">/</span>' +
    middle + '<span aria-current="page">' + e(current) + '</span></nav>';
}

function familyBody(item, data, reverse) {
  const { palette, layouts, pieces } = data;
  const scenes = layouts.filter(scene => scene.items.includes(item.id));
  const same = pieces.filter(row => row.group === item.group && row.id !== item.id).slice(0, 4);
  const image = view => '<a href="' + imageBase + view + '.webp" aria-label="Ampliar la vista de ' + e(item.name) + '">' +
    artwork(view, item.name, 'width="672" height="504"') + '</a>';
  const views = '<div class="mockup-details-views">' + image(item.id) + (reverse ? '<figure>' + image(item.id + "-reverso") +
    '<figcaption>Vista posterior</figcaption></figure>' : "") + '</div>';
  const info = '<div class="mockup-details-info"><p class="mockup-label">' + e(titleForGroup(item.group)) + ' · ' + e(categories[item.kind]) + '</p><h1>' +
    e(item.name) + '</h1><p>' + e(item.description) + '</p><dl><div><dt>Ancho × fondo × alto</dt><dd>' + measurements(item.dimensions) +
    '</dd></div><div><dt>Archivo</dt><dd>Revit 2026 · RFA</dd></div><div><dt>Parámetros</dt><dd>Acabados por tipo</dd></div></dl>' +
    marks(item, palette) + '<div class="mockup-actions"><a class="mockup-button" href="' + fileLink(item.id) +
    '" data-download-family="tl-' + item.id + '" download>Descargar .RFA <span aria-hidden="true">↓</span></a>' +
    '<a class="mockup-link" href="/guia/cargar-familias/">Cómo cargarla</a></div>' + adSlot("family") + '</div>';
  return '<div class="mockup-content">' + crumb(item.name) + '<div class="mockup-details">' + views + info + '</div>' +
    (scenes.length ? '<section class="mockup-section"><div class="mockup-section-header"><h2>En estas maquetas</h2></div><div class="mockup-scene-grid">' +
      scenes.map(scene => sceneCard(scene, new Set(scene.items).size)).join("") + '</div></section>' : "") +
    '<section class="mockup-section"><div class="mockup-section-header"><h2>Más de ' + e(titleForGroup(item.group).toLowerCase()) +
    '</h2><a class="mockup-link" href="' + sectionLink(item.group) + '">Ver colección ↗</a></div><div class="mockup-grid">' +
    same.map(pieceCard).join("") + '</div></section></div>';
}

function sceneBody(scene, data) {
  const byId = new Map(data.pieces.map(p => [p.id, p]));
  const items = [...new Set(scene.items)].map(id => byId.get(id));
  const project = data.projects.find(p => p.scenes.includes(scene.title));
  return '<div class="mockup-content">' + crumb(scene.title, '<a href="' + home + '#ambientes">Ambientes</a><span aria-hidden="true">/</span>') +
    '<section class="mockup-context"><div><p class="mockup-label">' + e(titleForGroup(scene.group)) + ' · Maqueta</p><h1>' + e(scene.title) +
    '</h1><p>' + e(scene.desc) + '</p>' + (project ? '<a class="mockup-link" href="' + downloadBase + project.file + '" download>Descargar proyecto de muestra ↓</a>' : "") +
    '</div><a href="' + imageBase + scene.id + '.webp" aria-label="Ampliar la maqueta de ' + e(scene.title) + '">' +
    artwork(scene.id, "Maqueta de " + scene.title, 'width="1360" height="940" fetchpriority="high"') + '</a></section>' + adSlot("top") +
    '<section class="mockup-section"><div class="mockup-section-header"><h2>Piezas de esta maqueta</h2></div><div class="mockup-grid">' +
    items.map(pieceCard).join("") + '</div></section></div>';
}

export async function mockupPages(root) {
  const data = JSON.parse(await readFile(join(root, "scripts", "mockup-data.json"), "utf8"));
  const preview = join(root, "assets", "mockups");
  const idPattern = /^[a-z0-9-]+$/;
  const ids = new Set(data.pieces.map(item => item.id));
  if (ids.size !== data.pieces.length) throw new Error("Hay familias duplicadas en las maquetas");
  const page = (route, title, description, content, image) => ({
    route, title, description, content: content + '<script type="module" src="/ads.js"></script>',
    image: imageBase + image + ".webp", stylesheet: "/mockups.css",
  });
  const pages = [page(home, title, description, gallery(data), data.layouts[0].id)];
  for (const item of data.pieces) {
    if (!idPattern.test(item.id) || !groups[item.group] || !categories[item.kind] || item.dimensions.length !== 3 ||
        item.dimensions.some(mm => !Number.isFinite(mm) || mm <= 0) || item.materials.some(name => !/^[0-9a-f]{6}$/.test(data.palette[name]))) {
      throw new Error("Familia de maqueta inválida: " + item.id);
    }
    await stat(join(preview, item.id + ".webp"));
    if (item.reverse) await stat(join(preview, item.id + "-reverso.webp"));
    pages.push(page(family(item.id), item.name + " · Revit 2026", item.description, familyBody(item, data, item.reverse), item.id));
  }
  for (const scene of data.layouts) {
    if (!idPattern.test(scene.id) || !groups[scene.group] || !scene.items.every(id => ids.has(id))) {
      throw new Error("Escena de maqueta inválida: " + scene.id);
    }
    await stat(join(preview, scene.id + ".webp"));
    pages.push(page(context(scene.id), scene.title, scene.desc, sceneBody(scene, data), scene.id));
  }
  for (const project of data.projects) {
    if (!/^Traza_Libre_Maquetas_[A-Za-z_]+\.zip$/.test(project.file)) throw new Error("Proyecto de maqueta inválido");
  }
  return pages;
}
