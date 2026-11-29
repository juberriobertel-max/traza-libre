import {boundedNumber,court,initialState,layers,layoutPoint,readProposal,relationships,reviewItems,reviewLabels,rowArea,totalArea,variants,zoneAreas,zones} from "./taller-data.js";
import {canvasPoint,clampNode,courtPlan,projectPlan,relationDiagram} from "./taller-draw.js";
import {downloadBrief,downloadProgram,downloadReview,saveFile} from "./taller-export.js";

const $=id=>document.getElementById(id);
const number=value=>new Intl.NumberFormat("es-CO",{maximumFractionDigits:2}).format(value);
const storageKey="traza-libre-taller-v1";
const toolIds=["programa","relaciones","proyecto","revision","encargo"];
let state=initialState();
try {
  const saved=JSON.parse(localStorage.getItem(storageKey));
  if(saved?.proposals?.length===2&&saved.review&&saved.challenge)state=saved;
} catch {}

let messageTimer, drag=null, nodes=[], previewUrl="", lastFileTitle="", editingLayout=false;
const proposal=()=>state.proposals[state.active];
const nameOf=(p,index)=>p.name.trim()||"Propuesta "+(index?"B":"A");

function say(message) {
  clearTimeout(messageTimer);
  $("t-status").textContent=message;
  $("t-status").hidden=false;
  messageTimer=setTimeout(()=>{$("t-status").hidden=true;},4500);
}

function save() {
  try {localStorage.setItem(storageKey,JSON.stringify(state));}
  catch {say("El navegador no pudo guardar los cambios en este dispositivo.");}
}

function element(tag,text="",className="") {
  const item=document.createElement(tag);
  if(text)item.textContent=text;
  if(className)item.className=className;
  return item;
}

function option(value,label) {
  const item=element("option",label);
  item.value=value;
  return item;
}

function action(label,icon,task) {
  const button=element("button",icon,"icon-action");
  button.type="button";
  button.setAttribute("aria-label",label);
  button.addEventListener("click",task);
  return button;
}

function pressStatus(button,pressed) {
  button.setAttribute("aria-pressed",String(pressed));
}

function showTool() {
  const target=location.hash.slice(1);
  const active=toolIds.includes(target)?target:"programa";
  for(const id of toolIds){
    $(id).hidden=id!==active;
    const link=document.querySelector('.tool-nav a[href="#'+id+'"]');
    if(id===active)link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  }
  if(active==="relaciones")renderRelations();
  if(active==="proyecto")projectPlan($("project-canvas"),state.layers);
  if(active==="encargo")renderChallenge();
}

function renderTotals() {
  const amounts=state.proposals.map(totalArea);
  $("program-totals").replaceChildren(...amounts.map((amount,i)=>{
    const metric=element("div");
    metric.append(element("strong",number(amount)+" m²"),element("span",nameOf(state.proposals[i],i)));
    return metric;
  }));
  const difference=Number((amounts[1]-amounts[0]).toFixed(2));
  $("program-difference").textContent=
    difference===0?"Las dos propuestas suman la misma área.":"Diferencia B − A: "+(difference>0?"+":"")+number(difference)+" m².";
  const activeZones=zoneAreas(proposal());
  const max=Math.max(...activeZones,1);
  $("program-chart").replaceChildren(...zones.map((zone,i)=>{
    const line=element("div","","area-bar");
    const track=element("span","","area-track"),fill=element("span","","area-fill");
    fill.style.width=String(activeZones[i]/max*100)+"%";
    fill.style.backgroundColor=zone.color;
    track.append(fill);
    line.append(element("span",zone.name),element("strong",number(activeZones[i])+" m²"),track);
    return line;
  }));
}

function numericInput(row,label,key,maximum,decimals,onEdit) {
  const input=element("input");
  input.type="number";
  input.min="0";
  input.max=String(maximum);
  input.step=decimals?"0.01":"1";
  input.value=String(row[key]);
  input.setAttribute("aria-label",label);
  input.addEventListener("input",()=>{
    row[key]=boundedNumber(input.value,maximum,decimals);
    onEdit();
  });
  input.addEventListener("change",()=>{input.value=String(row[key]);});
  return input;
}

function drawRoom(row,index) {
  const tr=element("tr");
  const name=element("input"), zone=element("select"), amount=element("span",number(rowArea(row)),"room-total");
  name.value=row.name;
  name.maxLength=64;
  name.setAttribute("aria-label","Nombre del ambiente "+(index+1));
  name.addEventListener("input",()=>{row.name=name.value;save();});
  zone.append(...zones.map((z,i)=>option(i,z.name)));
  zone.value=String(row.zone);
  zone.setAttribute("aria-label","Zona del ambiente "+(index+1));
  const update=()=>{amount.textContent=number(rowArea(row));save();renderTotals();};
  zone.addEventListener("change",()=>{row.zone=Number(zone.value);update();});
  const qty=numericInput(row,"Cantidad del ambiente "+(index+1),"qty",999,0,update);
  const area=numericInput(row,"Área por unidad del ambiente "+(index+1),"area",999999,2,update);
  const remove=action("Quitar ambiente "+(index+1),"×",()=>{
    const p=proposal();
    p.rows=p.rows.filter(r=>r.id!==row.id);
    p.relations=p.relations.filter(r=>r.from!==row.id&&r.to!==row.id);
    delete p.positions[row.id];
    save();
    renderProgram();
    $("add-room").focus();
  });
  for(const cell of [name,zone,qty,area,amount,remove]){
    const td=element("td");td.append(cell);tr.append(td);
  }
  return tr;
}

function renderProgram() {
  const p=proposal();
  $("proposal-name").value=p.name;
  document.querySelectorAll("[data-proposal]").forEach(button=>pressStatus(button,Number(button.dataset.proposal)===state.active));
  $("program-rows").replaceChildren(...p.rows.map(drawRoom));
  $("add-room").disabled=p.rows.length>=40;
  renderTotals();
}

document.querySelectorAll("[data-proposal]").forEach(button=>button.addEventListener("click",()=>{
  state.active=Number(button.dataset.proposal);save();renderProgram();
}));
$("proposal-name").addEventListener("input",event=>{proposal().name=event.target.value;save();renderTotals();});
$("add-room").addEventListener("click",()=>{
  if(proposal().rows.length>=40)return;
  proposal().rows.push({id:"a-"+crypto.randomUUID(),name:"",zone:0,qty:1,area:0});
  save();renderProgram();
  $("program-rows").lastElementChild?.querySelector("input")?.focus();
});
$("clone-program").addEventListener("click",()=>{
  const other=1-state.active;
  if(!window.confirm("¿Reemplazar «"+nameOf(state.proposals[other],other)+"» con una copia de la propuesta activa?"))return;
  state.proposals[other]=structuredClone(proposal());
  state.proposals[other].name=("Copia de "+nameOf(proposal(),state.active)).slice(0,55);
  state.active=other;
  save();renderProgram();say("Propuesta copiada.");
});
$("export-program").addEventListener("click",()=>downloadProgram(state.proposals));

function renderRelations() {
  const p=proposal();
  $("diagram-title").textContent=nameOf(p,state.active);
  for(const id of ["relation-from","relation-to"]){
    const target=$(id),previous=target.value;
    target.replaceChildren(...p.rows.map((row,i)=>option(row.id,row.name||"Ambiente "+(i+1))));
    if(p.rows.some(r=>r.id===previous))target.value=previous;
  }
  if(p.rows.length>1&&$("relation-from").value===$("relation-to").value)$("relation-to").selectedIndex=1;
  $("add-relation").disabled=p.rows.length<2;
  const labels=new Map(p.rows.map((r,i)=>[r.id,r.name||"Ambiente "+(i+1)]));
  $("relation-list").replaceChildren(...p.relations.map((link,i)=>{
    const li=element("li");
    const copy=element("span",labels.get(link.from)+" → "+labels.get(link.to));
    copy.append(element("small",relationships[link.kind].label));
    li.append(copy,action("Quitar relación "+(i+1),"×",()=>{
      p.relations.splice(i,1);save();renderRelations();$("add-relation").focus();
    }));
    return li;
  }));
  nodes=relationDiagram($("relation-canvas"),p);
}

$("relation-form").addEventListener("submit",event=>{
  event.preventDefault();
  const from=$("relation-from").value,to=$("relation-to").value,kind=$("relation-kind").value;
  if(!from||!to||from===to||!Object.hasOwn(relationships,kind)){say("Elige dos ambientes diferentes.");return;}
  const p=proposal();
  p.relations=p.relations.filter(link=>!((link.from===from&&link.to===to)||(link.from===to&&link.to===from)));
  p.relations.push({from,to,kind});
  save();renderRelations();say("Relación guardada.");
});

$("reset-diagram").addEventListener("click",()=>{proposal().positions={};save();renderRelations();});
const relationCanvas=$("relation-canvas");
relationCanvas.addEventListener("pointerdown",event=>{
  if(event.button!==0&&event.pointerType==="mouse")return;
  const point=canvasPoint(relationCanvas,event);
  const node=nodes.findLast(n=>Math.hypot(n.x-point.x,n.y-point.y)<=n.r);
  if(!node)return;
  drag={id:node.row.id,r:node.r,dx:node.x-point.x,dy:node.y-point.y,pointer:event.pointerId};
  relationCanvas.setPointerCapture(event.pointerId);
});
relationCanvas.addEventListener("pointermove",event=>{
  if(!drag||event.pointerId!==drag.pointer)return;
  const p=canvasPoint(relationCanvas,event);
  proposal().positions[drag.id]=clampNode({x:p.x+drag.dx,y:p.y+drag.dy},drag.r);
  nodes=relationDiagram(relationCanvas,proposal());
});
for(const event of ["pointercancel","pointerup","lostpointercapture"]){
  relationCanvas.addEventListener(event,()=>{if(drag){drag=null;save();}});
}

function drawingLayers() {
  $("project-layers").replaceChildren(...layers.map(item=>{
    const field=element("label"),input=element("input"),body=element("span");
    input.type="checkbox";
    input.checked=Boolean(state.layers[item.key]);
    input.style.accentColor=item.color;
    input.addEventListener("change",()=>{
      state.layers[item.key]=input.checked;save();projectPlan($("project-canvas"),state.layers);
    });
    body.append(element("strong",item.name),element("small",item.detail));
    field.append(input,body);
    return field;
  }));
}

function reviewChecklist() {
  $("review-title").value=state.review.title;
  $("review-notes").value=state.review.notes;
  $("review-checklist").replaceChildren(...reviewItems.map(item=>{
    const data=state.review.items[item.id]??={status:"pending",note:""};
    const detail=element("details","","review-item"),summary=element("summary");
    const status=element("small",reviewLabels[data.status]);
    summary.append(element("span",item.label),status);
    const hint=element("small",item.hint),select=element("select"),note=element("input");
    select.setAttribute("aria-label","Estado de "+item.label);
    select.append(...Object.entries(reviewLabels).map(([value,label])=>option(value,label)));
    select.value=data.status;
    note.placeholder="Anota la corrección";
    note.setAttribute("aria-label","Nota de "+item.label);
    note.maxLength=320;
    note.value=data.note;
    note.addEventListener("input",()=>{data.note=note.value;save();});
    select.addEventListener("change",()=>{data.status=select.value;status.textContent=reviewLabels[data.status];save();});
    detail.append(summary,hint,select,note);
    return detail;
  }));
}

async function fileType(file) {
  const b=new Uint8Array(await file.slice(0,12).arrayBuffer());
  const start=Array.from(b.slice(0,4)).join(",");
  if(start==="37,80,68,70")return "application/pdf";
  if(start==="137,80,78,71")return "image/png";
  if(b[0]===255&&b[1]===216&&b[2]===255)return "image/jpeg";
  if(start==="82,73,70,70"&&String.fromCharCode(...b.slice(8,12))==="WEBP")return "image/webp";
  return null;
}

$("review-file").addEventListener("change",async event=>{
  const input=event.target,file=input.files[0];
  if(!file)return;
  if(file.size>30*1024*1024){say("El archivo supera los 30 MB.");input.value="";return;}
  const type=await fileType(file);
  if(input.files[0]!==file)return;
  if(!type){say("El archivo debe ser un PDF, PNG, JPG o WebP válido.");input.value="";return;}
  if(previewUrl)URL.revokeObjectURL(previewUrl);
  previewUrl=URL.createObjectURL(new Blob([file],{type}));
  const isPdf=type==="application/pdf";
  const preview=element(isPdf?"iframe":"img");
  preview.src=previewUrl;
  if(isPdf)preview.title="Vista previa de "+file.name;
  else preview.alt="Lámina de revisión "+file.name;
  $("review-preview").replaceChildren(preview);
  const name=file.name.replace(/\.[^.]+$/,"").slice(0,100);
  if(!state.review.title||state.review.title===lastFileTitle){state.review.title=name;$("review-title").value=name;save();}
  lastFileTitle=name;
});
$("review-title").addEventListener("input",event=>{state.review.title=event.target.value;save();});
$("review-notes").addEventListener("input",event=>{state.review.notes=event.target.value;save();});
$("export-review").addEventListener("click",()=>downloadReview(state.review));

function renderChallenge() {
  $("challenge-name").value=state.challenge.title;
  $("challenge-notes").value=state.challenge.notes;
  $("challenge-cards").replaceChildren(...variants.map(item=>{
    const card=element("button"),selected=item.id===state.challenge.variant;
    card.type="button";
    pressStatus(card,selected);
    card.append(element("strong",item.name),element("small",item.summary));
    card.addEventListener("click",()=>{
      if(item.id!==state.challenge.variant&&Object.keys(state.challenge.draft??{}).length&&
          !window.confirm("¿Cambiar la planta base y reemplazar las posiciones editadas?"))return;
      if(item.id!==state.challenge.variant)state.challenge.draft={};
      state.challenge.variant=item.id;
      save();renderChallenge();
      $("challenge-cards").querySelector('[aria-pressed="true"]').focus();
    });
    return card;
  }));
  drawChallenge();
}

function drawChallenge() {
  const current=variants.find(x=>x.id===state.challenge.variant)||variants[0];
  const draft=state.challenge.draft??{};
  const changed=Object.keys(draft).length>0;
  const sketch={
    ...current,
    play:draft.play?[...draft.play,56,29]:current.play,
    shade:draft.shade?[...draft.shade,53,17]:current.shade,
    wait:draft.wait??current.wait,
    path:draft.path?[court.west,[draft.path[0]*.6+89*.4,190],[...draft.path],[draft.path[0]*.6+531*.4,190],court.east]:current.path,
  };
  $("challenge-title").textContent=changed?"Propuesta propia":current.name;
  $("draft-layout").textContent=editingLayout?"Terminar edición de planta":"Editar mi planta";
  pressStatus($("draft-layout"),editingLayout);
  $("layout-controls").hidden=!editingLayout;
  $("challenge-canvas").classList.toggle("is-editing",editingLayout);
  const key=$("layout-feature").value;
  const point=key==="path"?draft.path??current.path[Math.floor(current.path.length/2)]:sketch[key];
  $("layout-x").value=point[0];
  $("layout-y").value=point[1];
  courtPlan($("challenge-canvas"),sketch);
}

function placeFeature(point) {
  const key=$("layout-feature").value;
  state.challenge.draft??={};
  state.challenge.draft[key]=layoutPoint(key,point);
  save();
  drawChallenge();
}

$("draft-layout").addEventListener("click",()=>{editingLayout=!editingLayout;drawChallenge();});
$("layout-feature").addEventListener("change",drawChallenge);
for(const id of ["layout-x","layout-y"]){
  $(id).addEventListener("input",()=>placeFeature([Number($("layout-x").value),Number($("layout-y").value)]));
}
$("challenge-canvas").addEventListener("click",event=>{
  if(!editingLayout)return;
  const point=canvasPoint($("challenge-canvas"),event);
  placeFeature([point.x,point.y]);
});
$("challenge-name").addEventListener("input",event=>{state.challenge.title=event.target.value;save();});
$("challenge-notes").addEventListener("input",event=>{state.challenge.notes=event.target.value;save();});
$("export-brief").addEventListener("click",()=>{
  const canvas=element("canvas");
  canvas.width=1240;canvas.height=760;
  courtPlan(canvas);
  downloadBrief(canvas);
});
$("export-challenge").addEventListener("click",()=>{
  const {title,notes,variant,draft}=state.challenge;
  if(!title.trim()||!notes.trim()){say("Escribe un título y explica tu solución.");return;}
  saveFile("Propuesta_Patio_Hexagonal.json",JSON.stringify({format:"traza-encargo/1",brief:"patio-hexagonal",title,notes,variant,draft},null,2),"application/json");
});
$("import-challenge").addEventListener("change",async event=>{
  const file=event.target.files[0];
  if(!file)return;
  try {
    if(file.size>20000)throw new Error("El archivo de propuesta es demasiado grande.");
    const imported=readProposal(await file.text());
    if((state.challenge.title||state.challenge.notes)&&!window.confirm("¿Abrir la propuesta importada en lugar del borrador actual?"))return;
    state.challenge=imported;save();renderChallenge();say("Propuesta abierta.");
  } catch(error){say(error instanceof SyntaxError?"El archivo no es una propuesta válida.":error.message);}
  finally {event.target.value="";}
});

renderProgram();
drawingLayers();
reviewChecklist();
renderChallenge();
showTool();
window.addEventListener("hashchange",()=>{
  showTool();
  const target=location.hash.slice(1);
  if(toolIds.includes(target))$(target).scrollIntoView({block:"start"});
});
