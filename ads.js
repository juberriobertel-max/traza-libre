import { adsEnabled, adUnits } from "./ad-units.js";

const publisher = "https://traza-libre.vercel.app";
const adFrame = "./publicidad-marco.html";
const wide = matchMedia("(min-width: 780px)");
const mobileFits = matchMedia("(min-width: 320px)");
const rectangleFits = matchMedia("(min-width: 300px)");
const isPreview = new URLSearchParams(location.search).get("ads") === "preview";
const slots = Array.from(document.querySelectorAll("[data-ad-slot]"), (element) => ({
  element,
  box: element.querySelector("[data-ad-space]"),
  label: element.querySelector("[data-ad-label]"),
  placement: element.dataset.adSlot,
}));

const copy = {
  es: { ad: "Publicidad", preview: "Vista previa de publicidad" },
  en: { ad: "Advertisement", preview: "Advertisement preview" },
};

function formatFor(placement) {
  if (placement === "top") {
    if (wide.matches) return { unit: "desktop", width: 728, height: 90 };
    if (mobileFits.matches) return { unit: "mobile", width: 320, height: 50 };
    return null;
  }
  if (placement === "catalogue") {
    return rectangleFits.matches ? { unit: "rectangle", width: 300, height: 250 } : null;
  }
  return { unit: "native", width: 980, height: wide.matches ? 220 : 280 };
}

export function updatePlacements(language) {
  for (const { element, box, label, placement } of slots) {
    const format = formatFor(placement);
    const markup = !isPreview && adsEnabled && location.origin === publisher && format ? adUnits[format.unit] : "";
    element.hidden = !format || !(isPreview || markup);
    if (element.hidden) {
      box.replaceChildren();
      continue;
    }
    const { unit, width, height } = format;
    const title = copy[language][isPreview ? "preview" : "ad"];
    label.textContent = title;
    element.setAttribute("aria-label", title);
    element.dataset.preview = String(isPreview);
    box.style.setProperty("--ad-width", width + "px");
    box.style.setProperty("--ad-height", height + "px");
    if (isPreview) {
      box.textContent = unit === "native" ? "Native Banner · Adsterra" : width + " × " + height + " · Adsterra";
      continue;
    }
    const current = box.firstElementChild;
    if (current?.dataset.unit === unit) {
      current.title = title;
      continue;
    }
    if (unit === "native") {
      const parsed = document.createElement("template");
      parsed.innerHTML = markup;
      const vendorCode = parsed.content.querySelector("script[src]");
      const ad = parsed.content.querySelector("div[id]");
      ad.dataset.unit = unit;
      const invoke = document.createElement("script");
      invoke.src = vendorCode.src;
      invoke.async = true;
      invoke.dataset.cfasync = "false";
      box.replaceChildren(ad, invoke);
      continue;
    }
    const frame = document.createElement("iframe");
    frame.dataset.unit = unit;
    frame.title = title;
    frame.loading = "lazy";
    frame.sandbox = "allow-scripts allow-popups allow-popups-to-escape-sandbox";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.src = adFrame + "?unit=" + encodeURIComponent(unit);
    box.replaceChildren(frame);
  }
}

for (const layout of [wide, mobileFits, rectangleFits]) {
  layout.addEventListener("change", () => updatePlacements(document.documentElement.lang));
}
