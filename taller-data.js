export const zones = [
  {name:"Docencia", color:"#6c8e5b"},
  {name:"Aprendizaje común", color:"#779ba7"},
  {name:"Administración", color:"#b78b51"},
  {name:"Servicios", color:"#a58da3"},
  {name:"Exterior", color:"#c98865"},
];

const exampleRows = [
  ["aulas", "Aulas de primaria", 0, 6, 56],
  ["lectura", "Biblioteca", 1, 1, 72],
  ["arte", "Aula de arte", 0, 1, 57],
  ["rectoria", "Administración", 2, 1, 48],
  ["bano", "Núcleo sanitario", 3, 2, 24],
  ["patio", "Patio de encuentro", 4, 1, 220],
];

export const relationships = {
  near:{label:"Juntos", color:"#416c48", dash:[]},
  independent:{label:"Acceso independiente",color:"#90682e",dash:[8,5]},
  separate:{label:"Separados",color:"#a24f49",dash:[2,6]},
};

export const reviewItems = [
  {id:"rotulo", label:"Rótulo y nombre de la vista", hint:"Revisa identificación, fecha y número de lámina."},
  {id:"escala", label:"Escala y unidades", hint:"Comprueba la escala de cada vista y la escala gráfica si corresponde."},
  {id:"plantas", label:"Plantas, cotas y niveles", hint:"Revisa ejes, cotas principales, niveles y norte cuando corresponda."},
  {id:"cortes", label:"Cortes y alzados", hint:"Comprueba sentido, ubicación y correspondencia con la planta."},
  {id:"referencias", label:"Llamadas y referencias cruzadas", hint:"Verifica que las referencias apunten a la vista o lámina correcta."},
  {id:"grafica", label:"Jerarquía gráfica y legibilidad", hint:"Revisa grosores, textos, símbolos y contraste al tamaño de salida."},
];

export const reviewLabels = {pending:"Por revisar", ready:"Correcto", fix:"Corregir"};

function exampleProposal(name, alternate) {
  const rows = exampleRows.map(([id,name,zone,qty,area]) => ({id,name,zone,qty,area}));
  if (alternate) {
    rows[0].qty = 7;
    rows[1].area = 88;
    rows.push({id:"ludoteca",name:"Ludoteca",zone:1,qty:1,area:60});
  }
  return {
    name, rows, positions:{},
    relations:[
      {from:"aulas",to:"lectura",kind:"near"},
      {from:"patio",to:"rectoria",kind:"independent"},
      {from:"arte",to:"lectura",kind:"separate"},
    ],
  };
}

export function initialState() {
  return {
    active:0,
    proposals:[exampleProposal("Colegio · base",false),exampleProposal("Colegio · ampliado",true)],
    layers:{uses:true,access:true,paths:true,shade:false},
    review:{title:"",notes:"",items:{}},
    challenge:{variant:"eje",title:"",notes:""},
  };
}

export function boundedNumber(value, maximum, decimals=0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Number(Math.min(maximum,Math.max(0,parsed)).toFixed(decimals)) : 0;
}

export const rowArea = row => Number((row.qty * row.area).toFixed(2));

export function zoneAreas(proposal) {
  const totals = zones.map(() => 0);
  for (const row of proposal.rows) totals[row.zone] += rowArea(row);
  return totals.map(n => Number(n.toFixed(2)));
}

export const totalArea = p => Number(zoneAreas(p).reduce((sum,n)=>sum+n,0).toFixed(2));

export const court = {
  hex:[[179,71],[441,71],[531,190],[441,309],[179,309],[89,190]],
  west:[89,190], east:[531,190], tree:[310,190],
};
export const layoutFeatures = ["play","shade","wait","path"];

export function layoutPoint(key, point) {
  const padding={play:[64,37],shade:[58,24],wait:[36,10],path:[15,8]}[key];
  const y=Math.max(71+padding[1],Math.min(309-padding[1],point[1]));
  const setback=(Math.abs(y-190)+padding[1])*90/119;
  const edge=89+setback+padding[0];
  return [Math.round(Math.max(edge,Math.min(620-edge,point[0]))),Math.round(y)];
}

export const layers = [
  {key:"uses",name:"Usos",color:"#7e9a6a",detail:"Las aulas se agrupan al norte. Biblioteca y arte bordean el patio, y la administración se ubica cerca de la entrada."},
  {key:"access",name:"Accesos",color:"#aa694d",detail:"El acceso principal conecta con administración. El secundario llega al patio desde el borde oriental."},
  {key:"paths",name:"Recorridos",color:"#5a7e8c",detail:"Un circuito enlaza los tres pabellones. Un paso central une ambas entradas y permite llegar al patio."},
  {key:"shade",name:"Sombra",color:"#d0a152",detail:"Árboles y galerías cubiertas ofrecen puntos de espera a lo largo del recorrido y frente a las aulas."},
];

export const variants = [
  {id:"eje",name:"Eje central",summary:"Paso directo y actividades a los lados.",path:[[89,190],[210,190],[263,153],[354,153],[407,190],[531,190]],play:[226,239,70,35],shade:[403,115,60,20],wait:[397,143]},
  {id:"anillo",name:"Recorrido perimetral",summary:"El borde conecta los accesos y libera el centro.",path:[[89,190],[169,260],[253,279],[375,279],[451,256],[531,190]],play:[250,135,69,33],shade:[409,232,60,19],wait:[399,205]},
  {id:"islas",name:"Islas de actividad",summary:"Una secuencia conecta juego y espera.",path:[[89,190],[179,153],[224,200],[267,239],[353,240],[427,180],[531,190]],play:[407,124,58,28],shade:[204,115,49,19],wait:[197,138]},
];

export function readProposal(text) {
  const item = JSON.parse(text);
  if (!item || item.format!=="traza-encargo/1" || item.brief!=="patio-hexagonal" ||
      typeof item.title!=="string" || typeof item.notes!=="string" ||
      item.title.length>85 || item.notes.length>1800 || !item.title.trim() ||
      !item.notes.trim() || !variants.some(v=>v.id===item.variant)) {
    throw new Error("El archivo no corresponde a una propuesta de este encargo.");
  }
  const draft={};
  if(item.draft&&typeof item.draft==="object"){
    for(const key of layoutFeatures){
      const point=item.draft[key];
      if(Array.isArray(point)&&point.length===2&&point.every(Number.isFinite))draft[key]=layoutPoint(key,point);
    }
  }
  return {title:item.title,notes:item.notes,variant:item.variant,draft};
}
