import { adsEnabled, adUnits, smartlinkUrl, socialBarUrl } from "./ad-units.js";

const publisher = "https://traza-libre.pages.dev";
const adFrame = "/publicidad-marco.html";
const wide = matchMedia("(min-width: 780px)");
const mobileFits = matchMedia("(min-width: 320px)");
const detailBannerFits = matchMedia("(min-width: 345px)");
const isPreview = new URLSearchParams(location.search).get("ads") === "preview";
const canLoadAds = !isPreview && adsEnabled && location.origin === publisher;
const activeFrames = new WeakMap();

const copy = {
  es: { ad: "Publicidad", preview: "Vista previa de publicidad", smartlink: "Publicidad · Enlace patrocinado" },
  en: { ad: "Advertisement", preview: "Advertisement preview", smartlink: "Advertisement · Sponsored link" },
};

function unitFor(placement) {
  if (placement === "top") {
    if (wide.matches) return "desktop";
    return mobileFits.matches ? "mobile" : null;
  }
  return placement === "family" && detailBannerFits.matches ? "rectangle" : null;
}

export function updatePlacements(language, root = document) {
  for (const link of root.querySelectorAll("[data-ad-smartlink]")) {
    if (!canLoadAds) continue;
    link.textContent = copy[language].smartlink;
    link.href = smartlinkUrl;
    link.closest("aside").hidden = false;
  }

  for (const element of root.querySelectorAll("[data-ad-slot]")) {
    const box = element.querySelector("[data-ad-space]");
    const label = element.querySelector("[data-ad-label]");
    const unit = unitFor(element.dataset.adSlot);
    element.hidden = !unit || !(isPreview || canLoadAds);
    if (element.hidden) {
      box.replaceChildren();
      continue;
    }
    const { width, height } = adUnits[unit];
    const title = copy[language][isPreview ? "preview" : "ad"];
    label.textContent = title;
    element.setAttribute("aria-label", title);
    element.dataset.preview = String(isPreview);
    box.style.setProperty("--ad-width", width + "px");
    box.style.setProperty("--ad-height", height + "px");
    if (isPreview) {
      box.textContent = width + " × " + height + " · Adsterra";
      continue;
    }
    const current = box.firstElementChild;
    if (current?.dataset.unit === unit) {
      current.title = title;
      element.hidden = current.hasAttribute("data-unavailable");
      continue;
    }
    const frame = document.createElement("iframe");
    frame.dataset.unit = unit;
    frame.title = title;
    frame.loading = "lazy";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.src = adFrame + "?unit=" + encodeURIComponent(unit);
    box.replaceChildren(frame);
    activeFrames.set(frame.contentWindow, frame);
  }
}

export function loadSocialBar() {
  if (!canLoadAds) return;
  const script = document.createElement("script");
  script.src = socialBarUrl;
  script.async = true;
  script.dataset.cfasync = "false";
  document.body.append(script);
}

window.addEventListener("message", (event) => {
  if (event.origin !== publisher || event.data !== "traza-libre:ad-unavailable") return;
  const frame = activeFrames.get(event.source);
  if (!frame?.isConnected) return;
  frame.setAttribute("data-unavailable", "");
  frame.closest("[data-ad-slot]").hidden = true;
});

for (const layout of [wide, mobileFits, detailBannerFits]) {
  layout.addEventListener("change", () => updatePlacements(document.documentElement.lang));
}

updatePlacements(document.documentElement.lang);
