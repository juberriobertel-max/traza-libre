import {areaRules, arrangeFloor, catalog, customRoom, evaluateProgram, floorName, floors, roomArea, roomWarning, shape} from "./programa-areas.js";

const $ = selector => document.querySelector(selector);
const number = new Intl.NumberFormat("es-CO",{maximumFractionDigits:2});
const fmt = value => number.format(value);
const escape = value => String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const siteInputs = $("#site-inputs");
const rows = $("#program-rows");
const diagram = $("#block-diagram");
const storageKey = "traza-programa-bloques-v1";
const palette = ["#d6e4bd","#d1e3ed","#f4deb3","#e4d8eb","#e9d1bd","#cadfcf"];
const defaults = {width:30,depth:24,setback:2,allowance:25,maxCoverage:null,maxIndex:null};
const limits = {quantity:[1,999],users:[0,9999],rate:[0,500],base:[0,10000]};
const toSpace = (item,id,floor=0,quantity=1) => ({...item,id,floor,quantity,x:defaults.setback,y:defaults.setback,rotated:false,source:""});
const seeds = [
  toSpace(catalog.colegio[0],1,0,2),toSpace(catalog.colegio[4],2),toSpace(catalog.colegio[5],3),
  toSpace(catalog.colegio[6],4),toSpace(catalog.colegio[7],5),
];
arrangeFloor(seeds,defaults,0);
let data = {site:{...defaults},type:"colegio",floor:0,nextId:6,spaces:seeds};
let drag = null, layout = null, selected = null;

function load() {
  try {
    const state = JSON.parse(localStorage.getItem(storageKey));
    if (!state || !Object.hasOwn(catalog,state.type) || !floors.includes(state.floor) || !Array.isArray(state.spaces) ||
      state.spaces.length > 60 || !Number.isInteger(state.nextId)) return;
    const validSite = Object.keys(defaults).every(key=>Number.isFinite(state.site?.[key]) || (defaults[key]===null && state.site?.[key]===null));
    const validRows = state.spaces.every(s=>typeof s?.name==="string" && Number.isInteger(s.id) && floors.includes(s.floor) &&
      [s.x,s.y,s.ratio,s.quantity,s.users,s.rate,s.base].every(Number.isFinite) && s.ratio>0);
    if (validSite && state.site.width>0 && state.site.depth>0 && validRows) data=state;
  } catch { /* The page is usable without browser storage. */ }
}

function save() {
  try {localStorage.setItem(storageKey,JSON.stringify(data));} catch { /* Optional persistence. */ }
}

const floorOptions = level => floors.map(f=>`<option value="${f}" ${f===level?"selected":""}>${floorName(f)}</option>`).join("");

function renderOptions() {
  const options = catalog[data.type].map((r,i)=>`<option value="${i}">${escape(r.name)}</option>`);
  $("#room-type").innerHTML = options.join("") + '<option value="custom">Ambiente personalizado</option>';
}

function renderRows() {
  rows.innerHTML = data.spaces.map((s,i)=>{
    const title = escape(s.name);
    const label = field=>`aria-label="${field}, fila ${i+1}"`;
    const numeric = (key,text) => `<input ${label(text)} data-key="${key}" type="number" min="${limits[key][0]}" max="${limits[key][1]}" step="${key==="quantity"||key==="users"?1:"any"}" value="${s[key]}" required>`;
    const rule = areaRules[s.rule];
    const basis = rule
      ? `<a href="${rule.source}" target="_blank" rel="noopener">${rule.label}</a>${rule.note?` · ${rule.note}`:""}`
      : `<span>Referencia editable</span><input ${label("Fuente propia")} data-key="source" type="text" maxlength="100" placeholder="Fuente o norma aplicable" value="${escape(s.source??"")}">`;
    return `<tr data-id="${s.id}"><td><input ${label("Nombre del ambiente")} data-key="name" maxlength="52" type="text" value="${title}" required><small>${basis}</small><small class="row-warning"></small></td>
      <td>${numeric("quantity","Cantidad")}</td><td>${numeric("users","Usuarios por unidad")}</td>
      <td>${numeric("rate","m² por usuario")}</td><td>${numeric("base","Base m² por unidad")}</td>
      <td><output class="space-area"></output></td><td><select ${label("Nivel")} data-key="floor">${floorOptions(s.floor)}</select></td>
      <td><button class="ante-icon" type="button" data-remove aria-label="Quitar ambiente, fila ${i+1}">×</button></td></tr>`;
  }).join("") || '<tr><td colspan="8">Añade un ambiente para empezar.</td></tr>';
}

function draw(result) {
  const {width,depth,setback} = data.site;
  const visible = result.blocks.filter(r=>r.space.floor===data.floor);
  const X = 860, Y = 490;
  const margin = Math.max(2,Math.max(width,depth)*.05);
  if (!drag) {
    const minX=Math.min(0,...visible.map(r=>r.x))-margin;
    const minY=Math.min(0,...visible.map(r=>r.y))-margin;
    const maxX=Math.max(width,...visible.map(r=>r.x+r.w))+margin;
    const maxY=Math.max(depth,...visible.map(r=>r.y+r.h))+margin;
    const k=Math.min((X-38)/(maxX-minX),(Y-42)/(maxY-minY));
    layout={k,dx:(X-k*(maxX+minX))/2,dy:(Y-k*(maxY+minY))/2};
  }
  const {k,dx,dy}=layout;
  const px=x=>dx+x*k, py=y=>dy+y*k;
  const step = Math.max(width,depth)>90 ? 10 : Math.max(width,depth)>36 ? 5 : 1;
  const safeWidth=Math.max(0,width-2*setback), safeDepth=Math.max(0,depth-2*setback);
  const svg = diagram.querySelector("svg") ?? document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox",`0 0 ${X} ${Y}`);
  svg.setAttribute("aria-label",`Lote de ${width} por ${depth} m, ${floorName(data.floor)}`);
  svg.innerHTML=`
    <defs><pattern id="lot-grid" x="${px(0)}" y="${py(0)}" width="${step*k}" height="${step*k}" patternUnits="userSpaceOnUse">
      <path d="M${step*k} 0H0V${step*k}" fill="none" stroke="#d4dbcb"/></pattern></defs>
    <rect x="${px(0)}" y="${py(0)}" width="${width*k}" height="${depth*k}" fill="#fdfcf3" stroke="#516c58" stroke-width="2"/>
    <rect x="${px(0)}" y="${py(0)}" width="${width*k}" height="${depth*k}" fill="url(#lot-grid)"/>
    ${safeWidth>0&&safeDepth>0 ? `<rect x="${px(setback)}" y="${py(setback)}" width="${safeWidth*k}" height="${safeDepth*k}" fill="none" stroke="#466654" stroke-dasharray="8 5"/>` : ""}
    <text x="${px(width/2)}" y="${py(0)-8}" text-anchor="middle">${fmt(width)} m</text>
    <text x="${px(0)-10}" y="${py(depth/2)}" text-anchor="middle" transform="rotate(-90 ${px(0)-10} ${py(depth/2)})">${fmt(depth)} m</text>
    ${visible.map(({x,y,w,h,space:s,area})=>{
      const invalid=result.violations.has(s.id)||result.collisions.has(s.id);
      const name=escape(s.name);
      const chars=Math.floor((w*k-10)/7);
      return `<g class="area-block" tabindex="0" role="group" aria-describedby="block-help" aria-label="${name}, ${fmt(area)} metros cuadrados. ${invalid?"Bloque con interferencia. ":""}" data-block="${s.id}" data-selected="${selected===s.id}">
        <title>${name} · ${fmt(area)} m² · ${fmt(w)} × ${fmt(h)} m</title>
        <rect x="${px(x)}" y="${py(y)}" width="${w*k}" height="${h*k}" rx="1.5" fill="${invalid?"#f1c4b5":palette[s.id%palette.length]}" stroke="${invalid?"#a44331":"#4f6956"}"/>
        ${chars>5&&h*k>25?`<text class="block-label" x="${px(x)+5}" y="${py(y)+15}">${escape(s.name.length>chars?s.name.slice(0,chars-1)+"…":s.name)}</text>`:""}
        ${chars>8&&h*k>43?`<text class="block-stat" x="${px(x)+5}" y="${py(y)+32}">${fmt(area)} m²</text>`:""}
      </g>`;
    }).join("")}`;
  if (!svg.isConnected) diagram.append(svg);
  $("#rotate-block").disabled=!visible.some(r=>r.space.id===selected);
}

function render() {
  const s=data.site;
  const result=evaluateProgram(data.spaces,s);
  const conflicts=new Set([...result.violations,...result.collisions]);
  const alerts=data.spaces.filter(roomWarning);
  const stats=[["Área del lote",`${fmt(result.lot)} m²`],["Área útil programada",`${fmt(result.net)} m²`],
    ["Área bruta programada",`${fmt(result.gross)} m²`],["Ocupación dibujada en planta baja",`${fmt(result.coverage)} %`],
    ["Índice de construcción estimado",fmt(result.index)],["Área dentro de retiros",`${fmt(result.usable)} m²`]];
  $("#program-metrics").innerHTML=stats.map(([title,val])=>`<div><dt>${title}</dt><dd>${val}</dd></div>`).join("");
  const messages=[];
  if(!result.blocks.length) messages.push("Añade un ambiente con área para evaluar el lote.");
  if(result.groundProgram>result.usable+1e-6) messages.push("El área programada en planta baja supera el área dentro de retiros.");
  if(conflicts.size) messages.push(conflicts.size===1 ? "Un bloque se superpone o sale del área disponible. Revisa los niveles con bloques en rojo." :
    `${conflicts.size} bloques se superponen o salen del área disponible. Revisa los niveles con bloques en rojo.`);
  if(alerts.length) messages.push(`Revisa los criterios de área o capacidad en ${alerts.length} ${alerts.length===1?"ambiente":"ambientes"}.`);
  const status=$("#fit-status");
  status.dataset.state=messages.length?"notice":"ok";
  const message=messages.join(" ")||"Los bloques dibujados caben dentro del retiro y sin superponerse.";
  if(status.textContent!==message) status.textContent=message;
  const compares=[];
  if(s.maxCoverage!==null){
    const programmed=100*result.groundProgram/result.lot;
    compares.push(`Ocupación programada ${fmt(programmed)} % frente a ${fmt(s.maxCoverage)} % permitido${programmed>s.maxCoverage?" (excede)":""}.`);
  }
  if(s.maxIndex!==null) compares.push(`Índice estimado ${fmt(result.index)} frente a ${fmt(s.maxIndex)} permitido${result.index>s.maxIndex?" (excede)":""}.`);
  $("#program-limits").textContent=compares.join(" ");
  for (const tr of rows.querySelectorAll("tr[data-id]")) {
    const space=data.spaces.find(s=>s.id===Number(tr.dataset.id));
    tr.querySelector(".space-area").textContent=fmt(roomArea(space));
    tr.querySelector(".row-warning").textContent=roomWarning(space);
  }
  draw(result);
}

function redraw() {render();save();}

load();
for(const input of siteInputs.elements) input.value=data.site[input.name]??"";
$("#typology").value=data.type;
$("#view-floor").innerHTML=floorOptions(data.floor);
renderOptions();
renderRows();
render();

siteInputs.addEventListener("submit",event=>event.preventDefault());
siteInputs.addEventListener("input",({target:field})=>{
  if(!field.name) return;
  if(!field.validity.valid){
    $("#fit-status").dataset.state="notice";
    $("#fit-status").textContent="Corrige el valor del lote para actualizar el cálculo.";
    return;
  }
  data.site[field.name]=Number.isFinite(field.valueAsNumber)?field.valueAsNumber:null;
  redraw();
});
$("#typology").addEventListener("change",event=>{
  data.type=event.target.value;
  renderOptions();
  save();
});
$("#view-floor").addEventListener("change",event=>{data.floor=Number(event.target.value);redraw();});
$("#add-space").addEventListener("click",()=>{
  if(data.spaces.length>=60) return;
  const value=$("#room-type").value;
  const item=value==="custom"?customRoom:catalog[data.type][Number(value)];
  const added=toSpace(item,data.nextId++,data.floor);
  const copies=data.spaces.filter(r=>r.floor===data.floor).map(r=>({...r}));
  arrangeFloor([...copies,added],data.site,data.floor);
  data.spaces.push(added);
  $("#add-space").disabled=data.spaces.length>=60;
  renderRows();
  redraw();
  rows.lastElementChild.querySelector('[data-key="name"]').focus();
});
$("#add-space").disabled=data.spaces.length>=60;
$("#arrange-blocks").addEventListener("click",()=>{arrangeFloor(data.spaces,data.site,data.floor);redraw();});
$("#rotate-block").addEventListener("click",()=>{
  const space=data.spaces.find(s=>s.id===selected && s.floor===data.floor);
  if(space){space.rotated=!space.rotated;redraw();}
});
rows.addEventListener("input",event=>{
  const field=event.target, key=field.dataset.key;
  if(!key || !field.validity.valid) return;
  const space=data.spaces.find(r=>r.id===Number(field.closest("tr").dataset.id));
  if(key==="name"||key==="source") space[key]=field.value.trim();
  else if(key==="floor") space.floor=Number(field.value);
  else space[key]=field.valueAsNumber;
  redraw();
});
rows.addEventListener("click",event=>{
  if(!event.target.closest("[data-remove]")) return;
  const id=Number(event.target.closest("tr").dataset.id);
  data.spaces=data.spaces.filter(r=>r.id!==id);
  $("#add-space").disabled=false;
  renderRows();
  redraw();
  $("#add-space").focus();
});

function coordinates(event) {
  const svg=diagram.querySelector("svg");
  return new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
}
const snapped = v=>Math.round(v*2)/2;
diagram.addEventListener("pointerdown",event=>{
  const block=event.target.closest("[data-block]");
  if(!block||drag||event.button!==0) return;
  const space=data.spaces.find(s=>s.id===Number(block.dataset.block));
  const point=coordinates(event);
  selected=space.id;
  drag={space,point,x:space.x,y:space.y,pointer:event.pointerId,layout};
  diagram.setPointerCapture(event.pointerId);
});
diagram.addEventListener("pointermove",event=>{
  if(!drag||drag.pointer!==event.pointerId) return;
  const point=coordinates(event);
  drag.space.x=snapped(drag.x+(point.x-drag.point.x)/drag.layout.k);
  drag.space.y=snapped(drag.y+(point.y-drag.point.y)/drag.layout.k);
  draw(evaluateProgram(data.spaces,data.site));
});
const finishDrag=event=>{
  if(!drag||drag.pointer!==event.pointerId) return;
  drag=null;
  redraw();
};
diagram.addEventListener("pointerup",finishDrag);
diagram.addEventListener("pointercancel",finishDrag);
diagram.addEventListener("lostpointercapture",finishDrag);
diagram.addEventListener("keydown",event=>{
  const block=event.target.closest("[data-block]");
  const delta={ArrowLeft:[-.5,0],ArrowRight:[.5,0],ArrowUp:[0,-.5],ArrowDown:[0,.5]}[event.key];
  if(!block||(!delta&&event.key.toLowerCase()!=="r")) return;
  event.preventDefault();
  const id=Number(block.dataset.block), space=data.spaces.find(s=>s.id===id);
  selected=id;
  if(delta){space.x+=delta[0];space.y+=delta[1];}
  else space.rotated=!space.rotated;
  redraw();
  diagram.querySelector(`[data-block="${id}"]`).focus({preventScroll:true});
});

function csvCell(value) {
  const raw=String(value);
  const protectedValue=typeof value==="string"&&/^\s*[=+@\-\t\r]/.test(raw)?"'"+raw:raw;
  return '"'+protectedValue.replaceAll('"','""')+'"';
}
$("#download-program").addEventListener("click",()=>{
  const header=["Ambiente","Cantidad","Usuarios por unidad","m² por usuario","Base m² por unidad","Área útil m²","Área bruta m²","Nivel","Fuente"];
  const records=data.spaces.map(s=>[s.name,s.quantity,s.users,s.rate,s.base,roomArea(s),shape(s,data.site.allowance).area,
    floorName(s.floor),areaRules[s.rule]?`${areaRules[s.rule].label} · ${areaRules[s.rule].source}`:(s.source||"Referencia de anteproyecto")]);
  const {net,gross}=evaluateProgram(data.spaces,data.site);
  records.push(["TOTAL","","","","",net,gross]);
  const csv=[header,...records].map(row=>row.map(value=>typeof value==="number"?fmt(value).replaceAll(".",""):csvCell(value)).join(";")).join("\r\n");
  const url=URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}));
  const link=document.createElement("a");link.href=url;link.download="traza-libre-cuadro-de-areas.csv";link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
