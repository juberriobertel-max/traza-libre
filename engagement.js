const lang = () => document.documentElement.lang === "en" ? "en" : "es";
const preview = new URLSearchParams(location.search).get("ads") === "preview";

export function track(event, fields) {
  if (preview || navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
  fetch("/api/events", {
    method: "POST", keepalive: true, headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, language: lang(), ...fields }),
  }).catch(() => {});
}

let stats;
export function downloadStats() {
  return stats ??= fetch("/api/stats").then(response => response.ok ? response.json() : null).catch(() => null);
}

const family = document.querySelector("[data-family-view]")?.dataset.familyView;
if (family) {
  track("family_view", { family });
  const label = document.querySelector("[data-download-count]");
  downloadStats().then(data => {
    if (!data || !label) return;
    const total = data.downloads[family] ?? 0;
    label.textContent = new Intl.NumberFormat(lang()).format(total) + " " + (total === 1 ? label.dataset.singular : label.dataset.plural);
    label.hidden = false;
  });
}

document.addEventListener("click", event => {
  const download = event.target.closest("[data-download-family]");
  const filter = event.target.closest("[data-track-category]");
  if (download) track("download", { family: download.dataset.downloadFamily });
  if (filter) track("filter", { category: filter.dataset.trackCategory, sort: "featured" });
});

const forms = document.querySelectorAll("[data-engagement-form]");
if (forms.length) {
  const features = document.querySelector("[data-requests-status]");
  fetch("/api/features").then(response => response.ok ? response.json() : null).then(data => {
    if (!data?.requests && features) features.hidden = false;
    const newsletter = document.querySelector('[data-engagement-form="newsletter"]');
    if (newsletter && data?.newsletter) newsletter.hidden = false;
  }).catch(() => { if (features) features.hidden = false; });
}

for (const form of forms) {
  const status = form.querySelector("[role=status]");
  const button = form.querySelector("button");
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(form));
    button.disabled = true;
    status.textContent = "";
    try {
      const response = await fetch(form.action, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, consent: fields.consent === "on", language: lang() }),
      });
      status.textContent = response.ok ? status.dataset.success : response.status === 400 ? status.dataset.invalid : status.dataset.unavailable;
      if (response.ok) form.reset();
    } catch {
      status.textContent = status.dataset.unavailable;
    } finally {
      button.disabled = false;
    }
  });
}
