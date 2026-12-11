import {cities,evaluateSolar,roomDepth} from "./solar-calculo.js";

const form=document.querySelector("#solar-controls");
const canvas=document.querySelector("#solar-canvas");
const info=document.querySelector("#solar-status");
const download=document.querySelector("#solar-export");
const nf=new Intl.NumberFormat("es-CO",{maximumFractionDigits:1});
const lengths=new Intl.NumberFormat("es-CO",{maximumFractionDigits:2});
const num=n=>nf.format(n);
const field=name=>form.elements.namedItem(name);
const value=name=>field(name).valueAsNumber;
const directions={0:"Norte",90:"Este",180:"Sur",270:"Oeste"};
let yaw=26, pointer=null, current=null;
const limitAngle=angle=>Math.min(73,Math.max(-73,angle));
const W=880,H=560;

function draw(target,settings,result,view,exporting=false) {
  const ctx=target.getContext("2d");
  const res=target.width/W;
  ctx.setTransform(res,0,0,res,0,0);
  ctx.clearRect(0,0,W,H);
  ctx.lineJoin="round";ctx.lineCap="round";
  const l=-result.roomWidth/2, r=result.roomWidth/2, facadeTop=result.top+.38;
  const angle=view*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
  const raw=([x,y,z])=>[x*c+y*s,-z*.88-(y*c-x*s)*.48];
  const left=-settings.width/2,right=settings.width/2;
  const scope=[[l,0,0],[r,0,0],[r,roomDepth,0],[l,roomDepth,0],
    [l,0,facadeTop],[r,0,facadeTop],[l,roomDepth,facadeTop],[r,roomDepth,facadeTop]];
  const [sx,sy,sz]=result.sun;
  const rayBase=[left*.29,-.45,result.top+.07];
  const rayLength=1.5;
  const rayStart=[rayBase[0]+rayLength*sx,rayBase[1]+rayLength*sy,rayBase[2]+rayLength*sz];
  if(result.hasSun) scope.push(rayBase,rayStart);
  for(const panel of result.panels) scope.push(...panel.points);
  const ext=scope.map(raw);
  const minX=Math.min(...ext.map(p=>p[0])),maxX=Math.max(...ext.map(p=>p[0]));
  const minY=Math.min(...ext.map(p=>p[1])),maxY=Math.max(...ext.map(p=>p[1]));
  const zoom=Math.min((W-112)/(maxX-minX),(H-151)/(maxY-minY),125);
  const origin=[W/2-(minX+maxX)*zoom/2, H/2+13-(minY+maxY)*zoom/2];
  const project=p=>raw(p).map((v,i)=>origin[i]+v*zoom);
  function line(points,stroke,width=1,fill=null,close=false) {
    const view=points.map(project);
    ctx.beginPath();
    ctx.moveTo(...view[0]);
    for(const p of view.slice(1))ctx.lineTo(...p);
    if(close)ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  const polygon=(points,fill,stroke=null,width=1)=>line(points,stroke,width,fill,true);
  const floor=[[l,0,0],[r,0,0],[r,roomDepth,0],[l,roomDepth,0]];
  polygon(floor,"#dce5d3","#587460",1.5);
  for(let d=1;d<roomDepth;d++)line([[l,d,.001],[r,d,.001]],"#afbfac");
  for(let x=Math.ceil(l);x<r;x++)line([[x,0,.001],[x,roomDepth,.001]],"#afbfac");
  for(const patch of result.floorLight) polygon(patch.map(([x,y])=>[x,y,.002]),"#e6ae45","#9d6826",1);
  ctx.setLineDash([5,6]);
  line([[l,0,facadeTop],[l,roomDepth,facadeTop],[r,roomDepth,facadeTop],[r,0,facadeTop]],"#8b9d8e",1);
  line([[l,roomDepth,0],[l,roomDepth,facadeTop]],"#8b9d8e",1);
  line([[r,roomDepth,0],[r,roomDepth,facadeTop]],"#8b9d8e",1);
  ctx.setLineDash([]);
  const facade=(a,z,b,top,fill)=>polygon([[a,0,z],[b,0,z],[b,0,top],[a,0,top]],fill,"#526a5e",1.5);
  facade(l,0,left,facadeTop,"#a9beb0");facade(right,0,r,facadeTop,"#a9beb0");
  facade(left,result.top,right,facadeTop,"#a9beb0");
  facade(left,0,right,result.sill,"rgba(180,198,180,.56)");
  facade(left,result.sill,right,result.top,"rgba(124,152,156,.83)");
  for(const patch of result.light) polygon(patch.map(([x,z])=>[x,-.002,z]),"#f7d77a","#9d6826",.8);
  line([[left,0,result.sill],[right,0,result.sill],[right,0,result.top],[left,0,result.top],[left,0,result.sill]],"#2d5545",2.7);
  if(result.hasSun){
    ctx.setLineDash([6,4]);
    line([rayStart,rayBase],"#935614",2.2);
    ctx.setLineDash([]);
    const a=project(rayStart),b=project(rayBase),dir=Math.atan2(b[1]-a[1],b[0]-a[0]);
    ctx.fillStyle="#a26217";ctx.beginPath();ctx.moveTo(...b);
    ctx.lineTo(b[0]-11*Math.cos(dir-.42),b[1]-11*Math.sin(dir-.42));
    ctx.lineTo(b[0]-11*Math.cos(dir+.42),b[1]-11*Math.sin(dir+.42));ctx.closePath();ctx.fill();
    ctx.beginPath();ctx.arc(...a,6.5,0,2*Math.PI);ctx.fillStyle="#e6ad43";ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle="#8f5b26";ctx.stroke();
  }
  for(const panel of result.panels)polygon(panel.points,panel.kind==="alero"?"#456951":"#668573","#294e3b",1.3);

  ctx.fillStyle="#213b2e";ctx.font="700 16px system-ui,sans-serif";
  ctx.fillText(`${settings.place.name} / Fachada ${directions[settings.orientation].toLowerCase()}`,29,34);
  ctx.font="14px system-ui,sans-serif";
  ctx.fillText(`${settings.date.split("-").reverse().join("/")} · ${settings.time} hora local · Altura ${num(result.altitude)}° · Acimut ${num(result.azimuth)}°`,29,55);
  ctx.fillStyle="#e6ae45";ctx.fillRect(29,H-38,17,12);
  ctx.fillStyle="#233c31";ctx.fillText(`Sol directo en ventana · ${num(result.lit*100)} %`,53,H-27);
  ctx.fillStyle="#52755d";ctx.fillRect(W-229,H-38,17,12);
  ctx.fillStyle="#233c31";ctx.fillText("Alero o celosía",W-205,H-27);
  if(exporting){
    ctx.font="700 10px system-ui,sans-serif";ctx.textAlign="right";
    ctx.fillText("TRAZA LIBRE",W-24,H-9);ctx.textAlign="start";
  }
}

function repaint(){ if(current) draw(canvas,current.settings,current.result,yaw); }

function update() {
  const isCustom=field("city").value==="custom";
  const louvers=field("louvers").checked;
  document.querySelector("#coordinates").hidden=!isCustom;
  document.querySelector("#louver-fields").hidden=!louvers;
  for(const name of ["latitude","longitude","utc"]){
    field(name).disabled=!isCustom;
    field(name).required=isCustom;
  }
  for(const name of ["count","blade","angle"])field(name).disabled=!louvers;
  document.querySelector("#awning-value").textContent=lengths.format(value("awning"))+" m";
  document.querySelector("#angle-value").textContent=num(value("angle"))+"°";
  if(!form.checkValidity()){
    current=null;download.disabled=true;
    canvas.getContext("2d").clearRect(0,0,canvas.width,canvas.height);
    info.textContent="Completa la fecha, la hora y las dimensiones válidas.";
    info.dataset.state="notice";
    document.querySelector("#solar-metrics").replaceChildren();
    return;
  }
  const place=isCustom?{name:"Ubicación personalizada",lat:value("latitude"),lon:value("longitude"),utc:value("utc")}:cities[field("city").value];
  const settings={place,louvers,orientation:Number(field("orientation").value),date:field("date").value,time:field("time").value};
  for(const name of ["width","height","awning","count","blade","angle"])settings[name]=value(name);
  const result=evaluateSolar(settings);
  current={settings,result};
  download.disabled=false;
  info.dataset.state=result.hasSun?"ok":"notice";
  const text=result.altitude<=0?"El sol está bajo el horizonte a esta hora.":
    !result.hasSun?"El sol está detrás del plano de esta fachada.":
    `${num(result.lit*100)} % de la ventana recibe sol directo en esta configuración.`;
  if(info.textContent!==text) info.textContent=text;
  const stats=[["Altura solar",num(result.altitude)+"°"],["Acimut desde el norte",num(result.azimuth)+"°"],
    ["Ventana con sol directo",num(result.litArea)+" m²"],["Piso con sol directo",num(result.floorArea)+" m²"]];
  document.querySelector("#solar-metrics").innerHTML=stats.map(([title,v])=>`<div><dt>${title}</dt><dd>${v}</dd></div>`).join("");
  canvas.setAttribute("aria-label",`Escena tridimensional. ${text} Altura solar ${num(result.altitude)} grados.`);
  repaint();
}

for(const name of ["latitude","longitude","utc"]){
  const key={latitude:"lat",longitude:"lon",utc:"utc"}[name];
  field(name).value=cities.sincelejo[key];
}
form.addEventListener("submit",event=>event.preventDefault());
form.addEventListener("input",update);
document.querySelector("#rotate-left").addEventListener("click",()=>{yaw=limitAngle(yaw-15);repaint();});
document.querySelector("#rotate-right").addEventListener("click",()=>{yaw=limitAngle(yaw+15);repaint();});
document.querySelector("#view-reset").addEventListener("click",()=>{yaw=26;repaint();});
canvas.addEventListener("pointerdown",event=>{
  if(!current||pointer||event.button!==0)return;
  pointer={x:event.clientX,yaw,id:event.pointerId};
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener("pointermove",event=>{
  if(pointer?.id!==event.pointerId)return;
  yaw=limitAngle(pointer.yaw+(event.clientX-pointer.x)*.4);
  repaint();
});
for(const key of ["pointerup","pointercancel","lostpointercapture"]) canvas.addEventListener(key,event=>{
  if(pointer?.id===event.pointerId) pointer=null;
});
download.addEventListener("click",()=>{
  if(!current)return;
  const out=document.createElement("canvas");out.width=W*2;out.height=H*2;
  draw(out,current.settings,current.result,yaw,true);
  out.toBlob(blob=>{
    if(!blob)return;
    const url=URL.createObjectURL(blob),link=document.createElement("a");
    link.href=url;link.download="traza-libre-asoleamiento.png";link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  },"image/png");
});
update();
