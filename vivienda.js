import { families } from "./catalogue.js";
import { familyDetails } from "./family-views.js";

const strings = {
  residential: "Vivienda",
  urban: "Mobiliario urbano",
  shade: "Sombra",
  landscape: "Paisajismo",
  seating: "Asientos",
  dividers: "Divisores",
  modelView: "Vista 3D",
  planView: "Vista en planta",
  version: "Versión",
  dimensions: "Dimensiones",
  size: "Peso",
  download: "Descargar .RFA",
};
const detail = document.getElementById("detail");
const body = document.getElementById("dialog-body");
const close = detail.querySelector(".dialog-close");
let trigger;

document.querySelector(".resource-grid").addEventListener("click", event => {
  const link = event.target.closest("[data-resource]");
  if (!link || !detail.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const family = families.find(item => item.id === link.dataset.resource);
  if (!family) return;
  event.preventDefault();
  trigger = link;
  body.innerHTML = familyDetails(family, "es", key => strings[key]);
  detail.showModal();
  close.focus();
});

close.addEventListener("click", () => detail.close());
detail.addEventListener("click", event => { if (event.target === detail) detail.close(); });
detail.addEventListener("close", () => trigger?.focus());
