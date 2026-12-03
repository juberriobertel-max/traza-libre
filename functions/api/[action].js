import { families } from "../../catalogue.js";

const ids = new Set(families.map(item => item.id));
const categories = new Set(["all", "linear", "outdoor", ...families.map(item => item.category)]);
const sorts = new Set(["featured", "az", "light"]);
const actions = new Set(["events", "stats", "requests", "newsletter", "features"]);
const maxBytes = 4096;

const reply = (data, status = 200, cache = "no-store") => Response.json(data, { status, headers: { "Cache-Control": cache, "X-Content-Type-Options": "nosniff" } });
const clean = (text, max) => typeof text === "string" ? text.normalize("NFKC").replace(/[\p{Cc}\p{Cf}]/gu, " ").replace(/\s+/gu, " ").trim().slice(0, max) : "";
const hasContactDetails = text => /@|https?:\/\/|www\.|(?:\+?\d[ .()-]*){7,}/iu.test(text);

async function readPayload(request) {
  if (!request.headers.get("Content-Type")?.startsWith("application/json") || !request.body || Number(request.headers.get("Content-Length")) > maxBytes) return null;
  const buffer = new Uint8Array(maxBytes);
  const reader = request.body.getReader();
  let length = 0;
  for (;;) {
    const chunk = await reader.read();
    if (chunk.done) break;
    if (length + chunk.value.length > maxBytes) {
      await reader.cancel();
      return null;
    }
    buffer.set(chunk.value, length);
    length += chunk.value.length;
  }
  try {
    return JSON.parse(new TextDecoder().decode(buffer.subarray(0, length)));
  } catch {
    return null;
  }
}

function fields(data, language) {
  const { event, family, category, sort } = data;
  if (event === "family_view" || event === "download") {
    return ids.has(family) ? [event, language, family, "", "", "", null] : null;
  }
  if (!categories.has(category)) return null;
  if (event === "filter") return sorts.has(sort) ? [event, language, "", category, sort, "", null] : null;
  if (event !== "search" || typeof data.zero !== "boolean") return null;
  const term = clean(data.term, 100).toLocaleLowerCase(language);
  if (term.length < 2 || hasContactDetails(term) || !/^[\p{L}\p{M}\p{N} .,'’&/()×+-]+$/u.test(term)) return null;
  return [event, language, "", category, "", term, Number(data.zero)];
}

function requestAlert(config) {
  if (!config) return null;
  try {
    const { topic, dashboard } = JSON.parse(config);
    if (!/^[A-Za-z0-9_-]{24,64}$/.test(topic) || typeof topic !== "string") return null;
    const parsed = new URL(dashboard);
    if (parsed.origin !== "https://dash.cloudflare.com" || parsed.username || parsed.password) return null;
    return { topic, dashboard: parsed.href };
  } catch {
    return null;
  }
}

async function sendRequestAlert({ topic, dashboard }) {
  try {
    const response = await fetch("https://ntfy.sh/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      redirect: "manual",
      signal: AbortSignal.timeout(5_000),
      body: JSON.stringify({
        topic,
        title: "Traza Libre",
        message: "Llegó una nueva solicitud de familia Revit.",
        click: dashboard,
      }),
    });
    if (!response.ok) console.warn("Request notification rejected:", response.status);
  } catch (error) {
    console.warn("Request notification service unavailable:", error?.name ?? "unknown error");
  }
}

export async function onRequest({ request, env, params, waitUntil }) {
  const { action } = params;
  if (!actions.has(action)) return reply({ error: "not_found" }, 404);
  try {
    if (request.method === "GET" && action === "features") {
      return reply({ requests: Boolean(env.TRAZA_DB), newsletter: Boolean(env.BUTTONDOWN_API_KEY), requestAlerts: Boolean(env.TRAZA_DB && requestAlert(env.REQUEST_NTFY_CONFIG)) });
    }
    if (request.method === "GET" && action === "stats") {
      if (!env.TRAZA_DB) return reply({ error: "unavailable" }, 503);
      const { results } = await env.TRAZA_DB.prepare("SELECT family_id, SUM(total) AS total, SUM(CASE WHEN day >= date('now', '-29 days') THEN total ELSE 0 END) AS recent FROM family_downloads GROUP BY family_id").all();
      return reply({
        downloads: Object.fromEntries(results.map(row => [row.family_id, row.total])),
        popular: results.filter(row => row.recent > 0).sort((a, b) => b.recent - a.recent || a.family_id.localeCompare(b.family_id)).slice(0, 4).map(row => row.family_id),
      }, 200, "public, max-age=60");
    }
    if (request.method !== "POST" || action === "features" || action === "stats") return reply({ error: "method" }, 405);
    if (request.headers.get("Origin") !== new URL(request.url).origin || request.headers.get("Sec-Fetch-Site") === "cross-site") return reply({ error: "origin" }, 403);
    const data = await readPayload(request);
    if (!data || typeof data !== "object" || Array.isArray(data)) return reply({ error: "invalid" }, 400);
    const language = data.language === "en" ? "en" : "es";
    if (action === "newsletter") {
      if (!env.BUTTONDOWN_API_KEY) return reply({ error: "unavailable" }, 503);
      if (data.website) return reply({ ok: true }, 202);
      const email = clean(data.email, 254);
      if (data.consent !== true || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) return reply({ error: "invalid" }, 400);
      const response = await fetch("https://api.buttondown.email/v1/subscribers", {
        method: "POST",
        headers: { Authorization: "Token " + env.BUTTONDOWN_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ email_address: email }),
      });
      if (response.ok || (response.status === 400 && (await response.json()).code === "email_already_exists")) return reply({ ok: true }, 202);
      return reply({ error: "unavailable" }, 503);
    }
    if (!env.TRAZA_DB) return reply({ error: "unavailable" }, 503);
    if (action === "requests") {
      if (data.website) return reply({ ok: true }, 202);
      const description = clean(data.description, 400);
      if (description.length < 5 || hasContactDetails(description) || !["any", "2024", "2025", "2026", "2027"].includes(data.version)) return reply({ error: "invalid" }, 400);
      await env.TRAZA_DB.prepare("INSERT INTO family_requests (description, version, locale) VALUES (?, ?, ?)").bind(description, data.version, language).run();
      const alert = requestAlert(env.REQUEST_NTFY_CONFIG);
      if (alert) waitUntil(sendRequestAlert(alert));
      return reply({ ok: true }, 202);
    }
    const values = fields(data, language);
    if (!values) return new Response(null, { status: 204 });
    const writes = [env.TRAZA_DB.prepare("INSERT INTO events (event, locale, family_id, category, sort, term, zero_results) VALUES (?, ?, ?, ?, ?, ?, ?)").bind(...values)];
    if (values[0] === "download") {
      writes.push(env.TRAZA_DB.prepare("INSERT INTO family_downloads (family_id, day, total) VALUES (?, date('now'), 1) ON CONFLICT (family_id, day) DO UPDATE SET total = total + 1").bind(values[2]));
    }
    await env.TRAZA_DB.batch(writes);
    return new Response(null, { status: 202 });
  } catch {
    return reply({ error: "unavailable" }, 503);
  }
}
