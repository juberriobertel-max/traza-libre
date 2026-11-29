import {court, relationships, rowArea, zones} from "./taller-data.js";

const width=620,height=380;
const palette={paper:"#f5f5ec",ink:"#263a2b",soft:"#dce3d2",line:"#aebba5",forest:"#49694c",blue:"#537b8d",orange:"#af6546",yellow:"#d4a850"};

function prepare(canvas) {
  const ctx=canvas.getContext("2d");
  ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
  ctx.fillStyle=palette.paper;
  ctx.fillRect(0,0,width,height);
  ctx.strokeStyle="#e9ece1";
  ctx.lineWidth=.65;
  ctx.beginPath();
  for(let x=20;x<width;x+=20){ctx.moveTo(x,0);ctx.lineTo(x,height);}
  for(let y=20;y<height;y+=20){ctx.moveTo(0,y);ctx.lineTo(width,y);}
  ctx.stroke();
  ctx.lineJoin="round";
  ctx.lineCap="round";
  return ctx;
}

function polygon(ctx,points,fill,stroke=palette.ink,lineWidth=1.4) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lineWidth;ctx.stroke();}
}

function line(ctx,points,color,size=1.5,dash=[]) {
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.lineWidth=size;
  ctx.setLineDash(dash);
  ctx.strokeStyle=color;
  ctx.stroke();
  ctx.setLineDash([]);
}

function ellipse(ctx,x,y,rx,ry,fill,stroke=null) {
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}
}

function label(ctx,text,x,y,size=12,color=palette.ink,center=true) {
  ctx.font="700 "+size+"px system-ui, sans-serif";
  ctx.fillStyle=color;
  ctx.textAlign=center?"center":"left";
  ctx.textBaseline="middle";
  ctx.fillText(text,x,y);
}

function clippedLabel(ctx,text,x,y,max) {
  ctx.font="700 10px system-ui, sans-serif";
  const chars=Array.from(text);
  let output=text;
  while(chars.length>1&&ctx.measureText(output).width>max){chars.pop();output=chars.join("")+"…";}
  label(ctx,output,x,y,10);
}

export function relationDiagram(canvas,proposal) {
  const ctx=prepare(canvas);
  const count=proposal.rows.length;
  if(!count){label(ctx,"Añade ambientes para crear el diagrama.",width/2,height/2);return [];}
  const columns=Math.max(1,Math.min(8,Math.ceil(Math.sqrt(count*1.55))));
  const lines=Math.ceil(count/columns);
  const dx=(width-44)/columns,dy=(height-42)/lines;
  const nodes=proposal.rows.map((row,i)=>{
    const base=proposal.positions[row.id]||{x:22+dx*(i%columns+.5),y:21+dy*(Math.floor(i/columns)+.5)};
    const r=Math.min(42,dx*.39,dy*.4,23+Math.sqrt(rowArea(row))*1.15);
    return {row,x:base.x,y:base.y,r};
  });
  const map=new Map(nodes.map(n=>[n.row.id,n]));
  for(const link of proposal.relations){
    const a=map.get(link.from),b=map.get(link.to),kind=relationships[link.kind];
    if(a&&b&&kind)line(ctx,[[a.x,a.y],[b.x,b.y]],kind.color,2.2,kind.dash);
  }
  for(const {row,x,y,r} of nodes){
    ellipse(ctx,x,y,r,r,zones[row.zone].color+"50",zones[row.zone].color);
    clippedLabel(ctx,row.name||"Ambiente",x,y-5,r*1.84);
    label(ctx,rowArea(row).toLocaleString("es-CO")+" m²",x,y+9,9);
  }
  return nodes;
}

function hex(x,y,rx,ry) {
  return [[x-rx*.58,y-ry],[x+rx*.58,y-ry],[x+rx,y],[x+rx*.58,y+ry],[x-rx*.58,y+ry],[x-rx,y]];
}

function tree(ctx,x,y,shade=false) {
  if(shade)ellipse(ctx,x+11,y+7,22,17,"#b7893945");
  ellipse(ctx,x,y,11,9,"#9caf83","#608154");
  ellipse(ctx,x,y,2.6,2.6,"#526948");
}

function arrow(ctx,a,b,color=palette.orange) {
  line(ctx,[a,b],color,3);
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const head=[b,[b[0]-13*Math.cos(angle-.44),b[1]-13*Math.sin(angle-.44)],[b[0]-13*Math.cos(angle+.44),b[1]-13*Math.sin(angle+.44)]];
  polygon(ctx,head,color,null);
}

const pavilions=[
  {name:"Aulas",x:309,y:87,rx:107,ry:46,fill:"#c3d6b7"},
  {name:"Arte y biblioteca",x:451,y:205,rx:119,ry:54,fill:"#c7dce3"},
  {name:"Administración",x:164,y:222,rx:101,ry:46,fill:"#ead7b3"},
  {name:"Servicios",x:339,y:304,rx:79,ry:31,fill:"#ded3df"},
];
const trees=[[255,180],[331,164],[382,151],[399,269],[238,287],[117,145],[531,127]];

export function projectPlan(canvas,active) {
  const ctx=prepare(canvas);
  polygon(ctx,[[45,60],[291,19],[566,58],[592,283],[450,350],[61,342]],"#fffef3",palette.line,1.4);
  polygon(ctx,hex(309,198,87,56),active.uses?"#e8e9ca":"#f4f3e9",palette.line);
  for(const p of pavilions)polygon(ctx,hex(p.x,p.y,p.rx,p.ry),active.uses?p.fill:"#eeefe5");
  if(active.shade) {
    line(ctx,[[227,139],[302,133],[368,141],[396,165]],"#d6ae5a66",22);
    line(ctx,[[245,246],[313,250],[376,238]],"#d6ae5a66",22);
  }
  trees.forEach(([x,y])=>tree(ctx,x,y,active.shade));
  if(active.paths){
    line(ctx,[[45,190],[160,188],[234,171],[299,156],[382,166],[468,144],[571,164]],palette.blue,3.6,[7,5]);
    line(ctx,[[235,173],[222,240],[264,270],[387,270],[435,260],[469,228]],palette.blue,3.6,[7,5]);
  }
  if(active.access){
    arrow(ctx,[17,190],[65,190]);
    arrow(ctx,[606,168],[562,165]);
    label(ctx,"Principal",32,211,8,palette.orange);
    label(ctx,"Secundario",571,187,8,palette.orange);
  }
  for(const p of pavilions)label(ctx,p.name,p.x,p.y,12);
  label(ctx,"Patio",309,202,13);
  arrow(ctx,[556,319],[556,301],palette.ink);
  label(ctx,"N",556,290,10);
}

export function courtPlan(canvas,variant=null) {
  const ctx=prepare(canvas);
  polygon(ctx,court.hex,"#fffdf2",palette.ink,1.8);
  if(variant){
    const [px,py,rx,ry]=variant.play;
    ellipse(ctx,px,py,rx,ry,"#d6e4ec","#6e95a6");
    label(ctx,"Juego",px,py,12);
    const [sx,sy,sw,sh]=variant.shade;
    polygon(ctx,[[sx-sw,sy-sh],[sx+sw,sy-sh],[sx+sw,sy+sh],[sx-sw,sy+sh]],"#efdbac","#b89448");
    label(ctx,"Sombra",sx,sy,12);
    line(ctx,variant.path,palette.blue,3.8,[7,5]);
    label(ctx,"Espera",...variant.wait,10,"#6d5324");
  }
  tree(ctx,...court.tree);
  label(ctx,"Árbol existente",court.tree[0],court.tree[1]+24,10);
  arrow(ctx,[47,190],court.west);
  arrow(ctx,[573,190],court.east);
  label(ctx,"A",52,166,12,palette.orange);
  label(ctx,"B",566,166,12,palette.orange);
}

export function canvasPoint(canvas,event) {
  const bounds=canvas.getBoundingClientRect();
  return {x:(event.clientX-bounds.left)*width/bounds.width,y:(event.clientY-bounds.top)*height/bounds.height};
}

export function clampNode(point,r) {
  return {x:Math.max(r+2,Math.min(width-r-2,point.x)),y:Math.max(r+2,Math.min(height-r-2,point.y))};
}
