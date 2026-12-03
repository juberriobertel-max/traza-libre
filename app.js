import { familyCard, familyDetails } from "./family-views.js";
import { families } from "./catalogue.js";
import { fileSizes } from "./file-sizes.js";
import { loadSocialBar, updatePlacements } from "./ads.js";

import { copy } from "./site-copy.js";
import { track, downloadStats } from "./engagement.js";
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
const language = document.documentElement.lang === "en" || query.get("lang") === "en" ? "en" : "es";
const collectionCategory = new Map([["exterior", "outdoor"], ["fachadas", "curtain"], ["vivienda", "residential"], ["lineales", "linear"], ["esenciales", "essentials"]]);
let category = "all";
let dialogTrigger = null;
const categories = ["all", "essentials", "doors", "windows", "bath", "casework", "stairs", "railings", "access", "appliances", "lighting", "enclosures", "parking", "energy", "hvac", "vegetation", "entourage", "linear", "residential", "curtain", "outdoor", "urban", "seating", "tables", "storage", "reading", "dividers", "play", "indoor", "furniture", "shade", "landscape"];
const requestedCategory = query.get("categoria");
category = categories.includes(requestedCategory) ? requestedCategory : collectionCategory.get(query.get("coleccion")) ?? "all";
const catalogUrl = language === "en" ? "/en/families/" : "/familias/";
const search = document.getElementById("family-search");
const sorter = document.getElementById("sort");
const grid = document.getElementById("resource-grid");
const dialog = document.getElementById("detail");
const dialogBody = document.getElementById("dialog-body");
const close = dialog?.querySelector(".dialog-close");
const t = (key) => copy[language][key];
const normalize = (value) => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const familyById = (id) => families.find((item) => item.id === id);

function renderFilters() {
  document.getElementById("categories").innerHTML = categories.map((key) => `
    <button type="button" data-category="${key}" aria-pressed="${key === category}">${t(key)}</button>
  `).join("");
}

let visibleCount = 0;
function renderGrid() {
  const tokens = normalize(search.value).split(/\s+/).filter(Boolean);
  const visible = families.filter((item) => {
    const description = `${item.es.name} ${item.en.name} ${t(item.category)} ${item.version} ${item.keywords} ${item[language].description}`;
    const inCategory = category === "outdoor" ? item.collection === "patios-y-parques"
      : category === "essentials" ? item.collection === "familias-esenciales"
      : category === "linear" ? item.collection === "lineales"
      : category === "all" || item.category === category;
    return inCategory && tokens.every((token) => normalize(description).includes(token));
  });
  if (sorter.value === "az") visible.sort((a, b) => a[language].name.localeCompare(b[language].name, language));
  if (sorter.value === "light") visible.sort((a, b) => fileSizes[a.file] - fileSizes[b.file]);
  const count = visible.length;
  visibleCount = count;
  document.getElementById("result-count").textContent = count + " " + t(count === 1 ? "one" : "many");
  grid.innerHTML = visible.map(item => familyCard(item, language, t)).join("");
  document.getElementById("empty-results").hidden = count > 0;
}

function openFamily(item, triggeredBy) {
  if (!item) return;
  dialogTrigger = triggeredBy;
  track("family_view", { family: item.id });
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
      ${key === "study" ? `<a class="button outline" href="${catalogUrl}" data-close>${t("navFamilies")}</a>` : ""}
    </div>`;
  dialog.showModal();
  close.focus();
}

document.addEventListener("click", (event) => {
  const filterButton = event.target.closest("[data-category]");
  const resourceButton = event.target.closest("[data-resource]");
  const articleButton = event.target.closest("[data-article]");
  if (grid && filterButton && category !== filterButton.dataset.category) {
    category = filterButton.dataset.category;
    renderFilters();
    document.querySelector(`[data-category="${category}"]`).focus();
    renderGrid();
    const url = new URL(location.href);
    url.searchParams.delete("coleccion");
    if (category === "all") url.searchParams.delete("categoria");
    else url.searchParams.set("categoria", category);
    history.replaceState(null, "", url);
    track("filter", { category, sort: sorter.value });
  } else if (dialog && resourceButton) {
    openFamily(familyById(resourceButton.dataset.resource), resourceButton);
  } else if (dialog && articleButton) {
    openArticle(articleButton.dataset.article, articleButton);
  } else if (dialog && event.target.closest("[data-close]")) {
    dialogTrigger = null;
    dialog.close();
  }
});

if (grid) {
  let timer;
  let last = "";
  function recordSearch() {
    const term = search.value.trim().replace(/\s+/gu, " ");
    if (!term) last = "";
    const key = JSON.stringify([normalize(term), category, visibleCount]);
    if (term.length < 2 || key === last) return;
    last = key;
    track("search", { term, category, zero: visibleCount === 0 });
  }
  renderFilters();
  renderGrid();
  search.addEventListener("input", () => {
    renderGrid();
    clearTimeout(timer);
    timer = setTimeout(recordSearch, 650);
  });
  search.addEventListener("blur", recordSearch);
  search.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      clearTimeout(timer);
      recordSearch();
    }
  });
  sorter.addEventListener("change", () => {
    renderGrid();
    track("filter", { category, sort: sorter.value });
  });
}
close?.addEventListener("click", () => dialog.close());
dialog?.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
dialog?.addEventListener("close", () => {
  if (dialog.open) return;
  dialogBody.replaceChildren();
  if (dialogTrigger?.isConnected) dialogTrigger.focus();
});

const popular = document.querySelector("[data-popular-families]");
if (popular) {
  downloadStats().then(data => {
    const ranked = (data?.popular ?? []).map(familyById).filter(Boolean);
    if (!ranked.length) return;
    popular.querySelector("h2").textContent = popular.dataset.title;
    popular.querySelector("p").textContent = popular.dataset.note;
    const cards = ranked.map(item => {
      const link = document.createElement("a");
      link.href = catalogUrl + item.id + "/";
      link.className = "discovery-card";
      const image = document.createElement("img");
      image.src = "/assets/" + item.id + ".webp";
      image.alt = "";
      image.loading = "lazy";
      const label = document.createElement("span");
      label.textContent = item[language].name;
      link.append(image, label);
      return link;
    });
    popular.querySelector(".discovery-cards").replaceChildren(...cards);
  });
}
if (document.body.hasAttribute("data-home")) {
  if (query.has("lang") || collectionCategory.has(query.get("coleccion"))) {
    const filtered = collectionCategory.has(query.get("coleccion"));
    const path = filtered ? catalogUrl : language === "en" ? "/en/" : "/";
    const target = new URL(path, location.origin);
    if (filtered) target.searchParams.set("categoria", category);
    if (query.get("ads") === "preview") target.searchParams.set("ads", "preview");
    if (!filtered) target.hash = location.hash;
    location.replace(target);
  }
  loadSocialBar();
}
updatePlacements(language);
