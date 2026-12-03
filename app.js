import { familyCard, familyDetails } from "./family-views.js";
import { families } from "./catalogue.js";
import { fileSizes } from "./file-sizes.js";
import { loadSocialBar, updatePlacements } from "./ads.js";

const copy = {
  es: {
    title: "Traza Libre — Familias Revit gratuitas", skip: "Saltar al contenido",
    navWorkshop: "Taller", navFamilies: "Familias Revit", navProjects: "Proyectos", navGuides: "Guías",
    heroTag: "Biblioteca BIM gratuita", heroTitle: "Recursos para", heroAccent: "diseñar mejor.",
    heroText: "Descarga familias Revit y explora recursos de arquitectura para tus entregas, estudios y proyectos profesionales.",
    explore: "Explorar familias", featured: "Familia destacada", featureName: "Circuito Ronda Rosa",
    catalogueTag: "Catálogo de descarga", catalogueText: "Archivos .RFA gratuitos, listos para cargar en tu modelo.",
    searchLabel: "Buscar familias", searchPlaceholder: "Buscar una familia…", sortLabel: "Orden",
    sortFeatured: "Destacadas", sortAZ: "Nombre A–Z", sortLight: "Menor tamaño",
    all: "Todas", curtain: "Muros cortina", outdoor: "Patios y parques", urban: "Mobiliario urbano", seating: "Asientos", tables: "Mesas", storage: "Almacenamiento", reading: "Lectura", dividers: "Divisores", play: "Juegos", indoor: "Ludotecas", furniture: "Mobiliario", shade: "Sombra", landscape: "Paisajismo",
    residential: "Vivienda", modelView: "Vista 3D", planView: "Vista en planta",
    furnitureKitTitle: "Mobiliario paramétrico de vivienda", furnitureKitText: "Cinco familias de Revit 2026 con texturas y vistas en planta y 3D.",
    furnitureKitDownload: "Descargar ZIP con texturas",
    linear: "Lineales", linearTitle: "Familias lineales y paramétricas", linearText: "Calles, recorridos y módulos ajustables para Revit 2026.", linearOpen: "Ver las 13 familias",
    furnitureCollection: "Mobiliario de vivienda", viewFurnitureCollection: "Ver las 5 familias",
    one: "familia", many: "familias", free: "Descargar", details: "Ver ficha", download: "Descargar .RFA", close: "Cerrar",
    version: "Versión", size: "Peso", dimensions: "Dimensiones", count: "Tipos", empty: "No encontramos familias para esa búsqueda.",
    projectTag: "Estudios de diseño", projectIntro: "Ideas de implantación que puedes adaptar a tu contexto.",
    studyType: "Anteproyecto conceptual", studyTitle: "Un patio escolar para explorar",
    studyText: "Cómo organizar juego, recorridos y sombra en un patio escolar con el conjunto Cintas.", studyOpen: "Ver estudio",
    guideTag: "Recursos de estudio", tutorialLink: "Crea tus propias familias Revit", tutorialLinkText: "Cuatro ejercicios de modelado, parámetros, materiales y muros cortina.", guideLoad: "Cargar una familia en Revit", guideLoadText: "Desde el archivo .RFA hasta el modelo.",
    guideTypes: "Usar los tipos del juego Cintas", guideTypesText: "Tamaños, materiales y representación en planta.",
    footerText: "Recursos BIM para estudiantes y profesionales de arquitectura.",
  },
  en: {
    title: "Traza Libre — Free Revit families", skip: "Skip to content",
    navWorkshop: "Workshop", navFamilies: "Revit families", navProjects: "Projects", navGuides: "Guides",
    heroTag: "Free BIM library", heroTitle: "Resources for", heroAccent: "better design.",
    heroText: "Download Revit families and explore architecture resources for your studio, coursework and professional projects.",
    explore: "Browse families", featured: "Featured family", featureName: "Ronda Rosa Play Circuit",
    catalogueTag: "Downloads", catalogueText: "Free .RFA files ready to load into your model.",
    searchLabel: "Search families", searchPlaceholder: "Search for a family…", sortLabel: "Sort",
    sortFeatured: "Featured", sortAZ: "Name A–Z", sortLight: "Smallest file",
    all: "All", curtain: "Curtain walls", outdoor: "Playgrounds and parks", urban: "Street furniture", seating: "Seating", tables: "Tables", storage: "Storage", reading: "Reading", dividers: "Dividers", play: "Play", indoor: "Playrooms", furniture: "Furniture", shade: "Shade", landscape: "Landscape",
    residential: "Residential", modelView: "3D view", planView: "Floor plan",
    furnitureKitTitle: "Parametric residential furniture", furnitureKitText: "Five Revit 2026 families with textures, floor plans and 3D views.",
    furnitureKitDownload: "Download ZIP with textures",
    linear: "Line-based", linearTitle: "Line-based and parametric families", linearText: "Streets, walkways and adjustable modules for Revit 2026.", linearOpen: "View all 13 families",
    furnitureCollection: "Residential furniture", viewFurnitureCollection: "View all 5 families",
    one: "family", many: "families", free: "Download", details: "View details", download: "Download .RFA", close: "Close",
    version: "Version", size: "File size", dimensions: "Dimensions", count: "Types", empty: "No families match your search.",
    projectTag: "Design studies", projectIntro: "Site planning ideas to adapt to your own context.",
    studyType: "Concept design", studyTitle: "A school courtyard for exploration",
    studyText: "Arrange play, circulation and shade in a school courtyard featuring Cintas.", studyOpen: "View study",
    guideTag: "Learning resources", tutorialLink: "Create your own Revit families", tutorialLinkText: "Four exercises on modeling, parameters, materials and curtain walls.", guideLoad: "Load a family into Revit", guideLoadText: "From the .RFA file to your model.",
    guideTypes: "Use the Cintas family types", guideTypesText: "Sizes, materials and floor plan graphics.",
    footerText: "BIM resources for architecture students and professionals.",
  },
};

const articles = {
  study: {
    es: [
      "Plantea el patio como una secuencia entre el edificio, un corredor cubierto y un área de juego visible desde los puntos de espera. Ubica el acceso a Cintas hacia el área libre y deja sus salidas fuera del recorrido principal.",
      "Usa la pérgola Trama y el banco Umbral en el borde de espera. Las jardineras Isla pueden marcar el paso hacia áreas tranquilas y dejar libres las conexiones entre el edificio y el patio.",
      "Antes de fijar la implantación, verifica los giros, las zonas de caída, el pavimento y las distancias de seguridad con la norma aplicable y el fabricante.",
    ],
    en: [
      "Lay out the courtyard as a sequence from the building through a sheltered route to a play area visible from the waiting zones. Orient the Cintas access toward open space and keep its exits clear of the primary route.",
      "Use the Trama pergola and Umbral bench along the waiting edge. Isla planters can mark the transition to quieter zones while keeping the building-to-courtyard connections clear.",
      "Before committing to the layout, check turning spaces, fall zones, surfacing and safety distances against the applicable standard and manufacturer specifications.",
    ],
  },
  load: {
    es: [
      "Descarga el archivo .RFA desde la ficha. Las familias del catálogo se guardaron en Revit 2026 y se pueden abrir en esa versión o en versiones posteriores compatibles.",
      "Abre tu proyecto y usa Insertar → Cargar familia. Selecciona el archivo descargado y usa Arquitectura → Componente para colocarlo. En una familia abierta, también puedes usar Cargar en proyecto.",
      "Comprueba la representación en planta y 3D, y revisa las propiedades de tipo antes de hacer cambios que deban aplicarse a varias instancias.",
    ],
    en: [
      "Download the .RFA file from the resource card. This catalogue uses Revit 2026 files, which open in that version or in later compatible releases.",
      "Open your project and choose Insert → Load Family. Select the downloaded file, then use Architecture → Component to place it. You can also use Load into Project from an open family.",
      "Check the floor plan and 3D display, then review the type properties before making changes that should affect several instances.",
    ],
  },
  types: {
    es: [
      "En las propiedades del componente elige Compacto (85 %), Conjunto estándar o Amplio (115 %). El tipo estándar mide aproximadamente 12,23 × 7,93 × 4,35 m.",
      "En Editar tipo puedes cambiar el vuelo de las pérgolas, los acabados y la visibilidad de la envolvente, las pérgolas y el panel lúdico. Duplica el tipo si solo quieres aplicar los cambios a algunas instancias.",
      "La familia usa líneas simbólicas independientes del corte de planta para mostrar plataformas, puente, escaleras y toboganes.",
    ],
    en: [
      "From the component properties, select Compact (85%), Standard or Large (115%). The standard type measures approximately 12.23 × 7.93 × 4.35 m.",
      "Use Edit Type to change pergola overhangs, finishes and the visibility of the shell, pergolas and play panel. Duplicate the type first if changes should affect only a few instances.",
      "The family uses symbolic lines independent of the floor plan cut plane to display platforms, the bridge, stairs and slides.",
    ],
  },
};

const query = new URLSearchParams(location.search);
let language = query.get("lang") === "en" ? "en" : "es";
const collectionCategory = new Map([["exterior", "outdoor"], ["fachadas", "curtain"], ["vivienda", "residential"], ["lineales", "linear"]]);
let category = collectionCategory.get(query.get("coleccion")) ?? "all";
let dialogTrigger = null;
const categories = ["all", "linear", "residential", "curtain", "outdoor", "urban", "seating", "tables", "storage", "reading", "dividers", "play", "indoor", "furniture", "shade", "landscape"];
const search = document.getElementById("family-search");
const sorter = document.getElementById("sort");
const grid = document.getElementById("resource-grid");
const dialog = document.getElementById("detail");
const dialogBody = document.getElementById("dialog-body");
const close = dialog.querySelector(".dialog-close");
const t = (key) => copy[language][key];
const normalize = (value) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const familyById = (id) => families.find((item) => item.id === id);

function renderFilters() {
  document.getElementById("categories").innerHTML = categories.map((key) => `
    <button type="button" data-category="${key}" aria-pressed="${key === category}">${t(key)}</button>
  `).join("");
}

function renderGrid() {
  const tokens = normalize(search.value).split(/\s+/).filter(Boolean);
  const visible = families.filter((item) => {
    const description = `${item.es.name} ${item.en.name} ${t(item.category)} ${item.version} ${item.keywords} ${item[language].description}`;
    const inCategory = category === "outdoor" ? item.collection === "patios-y-parques"
      : category === "linear" ? item.collection === "lineales"
      : category === "all" || item.category === category;
    return inCategory && tokens.every((token) => normalize(description).includes(token));
  });
  if (sorter.value === "az") visible.sort((a, b) => a[language].name.localeCompare(b[language].name, language));
  if (sorter.value === "light") visible.sort((a, b) => fileSizes[a.file] - fileSizes[b.file]);
  const count = visible.length;
  document.getElementById("result-count").textContent = count + " " + t(count === 1 ? "one" : "many");
  grid.innerHTML = visible.map(item => familyCard(item, language, t)).join("") || `<p class="empty">${t("empty")}</p>`;
}

function updateLanguage() {
  document.documentElement.lang = language;
  document.title = t("title");
  document.querySelectorAll("[data-copy]").forEach((node) => { node.textContent = t(node.dataset.copy); });
  document.querySelectorAll("[data-language]").forEach((button) => {
    button.setAttribute("aria-pressed", button.dataset.language === language);
  });
  document.getElementById("menu").setAttribute("aria-label", language === "es" ? "Principal" : "Main navigation");
  document.getElementById("categories").setAttribute("aria-label", language === "es" ? "Categorías" : "Categories");
  document.getElementById("hero-img").alt = language === "es" ? "Vista axonométrica del Circuito Ronda Rosa" : "Axonometric view of the Ronda Rosa Play Circuit";
  search.placeholder = t("searchPlaceholder");
  document.querySelector("[data-tutorial-link]").href = language === "en" ? "./tutoriales-en.html" : "./tutoriales.html";
  close.setAttribute("aria-label", t("close"));
  renderFilters();
  renderGrid();
  updatePlacements(language);
}

function openFamily(item, triggeredBy) {
  if (!item) return;
  dialogTrigger = triggeredBy;
  dialogBody.innerHTML = familyDetails(item, language, t);
  dialog.showModal();
  updatePlacements(language, dialogBody);
  dialog.scrollTop = 0;
  close.focus();
}

function openArticle(key, triggeredBy) {
  if (!(key in articles)) return;
  dialogTrigger = triggeredBy;
  const role = key === "study" ? "studyType" : "guideTag";
  const title = { study: "studyTitle", load: "guideLoad", types: "guideTypes" }[key];
  dialogBody.innerHTML = `
    <div class="dialog-content">
      <p class="kicker section-kicker">${t(role)}</p><h2 id="dialog-title">${t(title)}</h2>
      ${articles[key][language].map((p) => `<p>${p}</p>`).join("")}
      ${key === "study" ? `<a class="button outline" href="#familias" data-close>${t("navFamilies")}</a>` : ""}
    </div>`;
  dialog.showModal();
  close.focus();
}

document.addEventListener("click", (event) => {
  const languageButton = event.target.closest("[data-language]");
  const filterButton = event.target.closest("[data-category]");
  const resourceButton = event.target.closest("[data-resource]");
  const articleButton = event.target.closest("[data-article]");
  if (languageButton) {
    language = languageButton.dataset.language;
    const url = new URL(location.href);
    if (language === "en") url.searchParams.set("lang", "en");
    else url.searchParams.delete("lang");
    history.replaceState(null, "", url);
    updateLanguage();
  } else if (filterButton) {
    category = filterButton.dataset.category;
    renderFilters();
    document.querySelector(`[data-category="${category}"]`).focus();
    renderGrid();
  } else if (resourceButton) {
    openFamily(familyById(resourceButton.dataset.resource), resourceButton);
  } else if (articleButton) {
    openArticle(articleButton.dataset.article, articleButton);
  } else if (event.target.closest("[data-close]")) {
    dialogTrigger = null;
    dialog.close();
  }
});
search.addEventListener("input", renderGrid);
sorter.addEventListener("change", renderGrid);
close.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  dialogBody.replaceChildren();
  if (dialogTrigger?.isConnected) dialogTrigger.focus();
});
updateLanguage();
loadSocialBar();
