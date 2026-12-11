import {comprobarSeccion, ejemplo} from "./coordinador-calculo.js";

const form = document.querySelector("#coord-form");
const beams = document.querySelector("#coord-beams");
const add = document.querySelector("#coord-add");
const status = document.querySelector("#coord-status");
const figure = document.querySelector("#coord-figure");
const metrics = document.querySelector("#coord-metrics");
const checks = document.querySelector("#coord-checks");
const print = document.querySelector("#coord-print");
const fields = ["slab","ceiling","length","slope","diameter","clearance","start"];
const format = new Intl.NumberFormat("es-CO",{maximumFractionDigits:2});
const n = value => format.format(Math.abs(value) < 1e-7 ? 0 : value);
const maxBeams = 5;

function beamRows() {
  return [...beams.querySelectorAll(".coord-beam")];
}

function renumber() {
  for (const [i, row] of beamRows().entries()) row.querySelector("legend").textContent = `Viga ${i+1}`;
  add.disabled = beamRows().length >= maxBeams;
}

function addBeam(values = {}) {
  if (beamRows().length >= maxBeams) return;
  const row = document.createElement("fieldset");
  row.className = "coord-beam";
  row.innerHTML = `<legend></legend><div class="coord-fields coord-beam-fields">
    <label>Inicio (m)<input type="number" min="0" step="any" data-key="position" required></label>
    <label>Ancho (m)<input type="number" min="0.01" step="any" data-key="width" required></label>
    <label>Intradós (cm)<input type="number" min="0" step="any" data-key="bottom" required></label>
    </div><button type="button" class="detalle-link">Quitar esta viga</button>`;
  for (const input of row.querySelectorAll("input")) input.value = values[input.dataset.key] ?? "";
  row.querySelector("button").addEventListener("click", () => {
    row.remove();
    renumber();
    update();
    add.focus();
  });
  beams.append(row);
  renumber();
  return row;
}

function section(data, result) {
  const {slab, ceiling, length, start, beams} = data;
  const {end, radius, fits, checks} = result;
  const x = distance => 61 + 500 * distance / length;
  const highest = Math.max(slab,start+radius);
  const lowest = Math.min(ceiling,end-radius,...beams.map(beam => beam.bottom));
  const padding = Math.max(4,(highest-lowest)*.09);
  const y = level => 44 + 184 * (highest + padding - level) / (highest-lowest+2*padding);
  const beamShapes = beams.map(({position,width,bottom},i) => {
    const isFit = checks[i+1].fits;
    const left = x(position), right = x(position+width);
    return `<rect x="${left}" y="${y(slab)}" width="${right-left}" height="${y(bottom)-y(slab)}" fill="${isFit ? "#bac5b9" : "#e7afa0"}" stroke="#637d6e"><title>Viga ${i+1}, intradós ${n(bottom)} cm</title></rect>
      <line x1="${left}" y1="${y(bottom)}" x2="${right}" y2="${y(bottom)}" stroke="${isFit?"#365e4a":"#a23822"}" stroke-width="2"/>`;
  }).join("");
  const tube = `${x(0)},${y(start+radius)} ${x(length)},${y(end+radius)} ${x(length)},${y(end-radius)} ${x(0)},${y(start-radius)}`;
  const color = fits ? "#21688a" : "#a23822";
  return `<figure class="detalle-figure"><svg viewBox="0 0 622 280" role="img" aria-labelledby="seccion-label" xmlns="http://www.w3.org/2000/svg">
    <title id="seccion-label">Tramo de ${n(length)} m, eje inicial a ${n(start)} cm y final a ${n(end)} cm. ${fits ? "Sin interferencias geométricas" : "Se detectaron interferencias"}</title>
    <rect width="622" height="280" fill="#fffef8"/>
    <g font-family="system-ui,sans-serif" font-size="13" fill="#283932">
    <text x="25" y="25">LOSA</text><text x="189" y="25">■ VIGAS</text><text x="358" y="25" fill="${color}">— TUBERÍA</text><text x="597" y="25" text-anchor="end">CIELO RASO</text>
    <rect x="${x(0)}" y="${y(slab)-9}" width="500" height="9" fill="#7d8c81"/>
    ${beamShapes}
    <path d="M${x(0)} ${y(ceiling)}H${x(length)}" stroke="#576849" stroke-width="2" stroke-dasharray="7 5"/>
    <polygon points="${tube}" fill="${color}" fill-opacity=".27" stroke="${color}" stroke-width="1.4"/>
    <path d="M${x(0)} ${y(start)}L${x(length)} ${y(end)}" stroke="${color}" stroke-width="1.3" stroke-dasharray="6 4"/>
    <text x="${x(0)}" y="254">0 m · eje ${n(start)} cm</text>
    <text x="${x(length)}" y="254" text-anchor="end">${n(length)} m · eje ${n(end)} cm</text>
    </g></svg><figcaption>Cotas de eje medidas desde el piso terminado. Altura exagerada en el dibujo.</figcaption></figure>`;
}

function update() {
  const data = Object.fromEntries(fields.map(name => [name,form.elements.namedItem(name).valueAsNumber]));
  data.beams = beamRows().map(row => Object.fromEntries([...row.querySelectorAll("input")].map(input => [input.dataset.key,input.valueAsNumber])));
  const valid = [...form.querySelectorAll("input")].every(input => input.validity.valid);
  const result = valid ? comprobarSeccion(data) : {error:"Completa los campos y corrige los valores fuera del intervalo permitido."};
  status.dataset.state = result.error ? "error" : result.fits ? "ok" : "error";
  print.hidden = Boolean(result.error);
  if (result.error) {
    status.textContent = result.error;
    figure.replaceChildren();
    metrics.replaceChildren();
    checks.replaceChildren();
    return;
  }

  status.textContent = result.fits ? "El tramo cabe con la holgura indicada." : result.possible
    ? "La cota inicial actual genera una interferencia. Puedes ajustar el eje dentro del intervalo mostrado."
    : "No hay una cota inicial que permita pasar con esta pendiente, diámetro y holgura.";
  figure.innerHTML = section(data,result);
  const interval = result.possible ? `${n(result.minimum)} a ${n(Math.max(result.minimum,result.maximum))} cm` : "Sin intervalo viable";
  metrics.innerHTML = `<div><dt>Caída en el tramo</dt><dd>${n(result.drop)} cm</dd></div>
    <div><dt>Cota final del eje</dt><dd>${n(result.end)} cm</dd></div>
    <div><dt>Cota inicial viable del eje</dt><dd>${interval}</dd></div>
    <div><dt>Límite superior</dt><dd>${result.governing}</dd></div>`;
  checks.innerHTML = result.checks.map(({name,at,gap,fits}) => `<li><strong>${name}</strong> <span>a ${n(at)} m</span>
    <span class="${fits?"coord-ok":"coord-error"}">${fits ? `${n(gap)} cm de reserva` : `faltan ${n(-gap)} cm`}</span></li>`).join("");
}

function resetExample() {
  for (const name of fields) form.elements.namedItem(name).value = ejemplo[name];
  beams.replaceChildren();
  ejemplo.beams.forEach(addBeam);
  update();
}

form.addEventListener("input",update);
form.addEventListener("submit",event => {event.preventDefault();update();});
add.addEventListener("click", () => {addBeam()?.querySelector("input").focus();update();});
document.querySelector("#coord-example").addEventListener("click",resetExample);
print.addEventListener("click",() => window.print());
resetExample();
