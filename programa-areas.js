const normaEscolar = "https://www.mineducacion.gov.co/1759/articles-355996_recurso_10.pdf";
const normaTrabajo = "https://www.alcaldiabogota.gov.co/sisjur/normas/Norma1.jsp?i=53565";
const normaSalud = "https://normograma.supersalud.gov.co/compilacion/docs/resolucion_minsaludps_3100_2019.htm";

const room = (name, users, rate, base, ratio = 1.3, rule = "") => ({name, users, rate, base, ratio, rule});
export const catalog = {
  vivienda:[
    room("Alcoba principal",2,0,12), room("Alcoba secundaria",1,0,9), room("Sala–comedor",4,0,20,1.5),
    room("Cocina",2,0,7), room("Baño",1,0,4), room("Zona de ropas",1,0,3),
  ],
  colegio:[
    room("Aula básica y media",40,1.65,0,1.2,"basica"), room("Aula preescolar",20,2,0,1.2,"preescolar"),
    room("Aula multigrado primaria",30,1.8,0,1.2,"multiPrimaria"), room("Aula multigrado secundaria",25,1.8,0,1.2,"multiSecundaria"),
    room("Sala de profesores",8,2.5,18), room("Comedor escolar",40,1.35,0,1.5), room("Administración",5,4,16),
    room("Baños escolares",0,0,18),
  ],
  oficina:[
    room("Puestos de trabajo",12,6,0,1.5,"puestos"), room("Sala de reuniones",8,2.2,12),
    room("Recepción y espera",5,1.5,12), room("Oficina privada",2,0,10), room("Apoyo y archivo",1,0,6), room("Baños",0,0,8),
  ],
  clinica:[
    room("Consultorio para examen físico",3,0,10,1.3,"examen"), room("Consultorio de procedimientos",3,0,10,1.3,"procedimientos"),
    room("Consultorio odontológico (1 unidad)",3,0,10,1.3,"odontologia"), room("Sala de espera",12,1.4,12), room("Recepción",2,0,9),
    room("Observación de ejemplo",4,9,0,1.5), room("Apoyo limpio",1,0,7), room("Baño accesible de ejemplo",1,0,5),
  ],
};
const school = {source:normaEscolar,label:"NTC 4595:2020 · tabla 3"};
const clinical = {base:10,source:normaSalud,note:"Área sin incluir la unidad sanitaria."};
export const areaRules = {
  basica:{...school,rate:1.65,max:40,note:"+3 m² por aula con 1–29 estudiantes."},
  preescolar:{...school,rate:2,max:20},
  multiPrimaria:{...school,rate:1.8,max:30},
  multiSecundaria:{...school,rate:1.8,max:25},
  puestos:{rate:2,source:normaTrabajo,label:"Resolución 2400 de 1979 · art. 9",
    note:"Referencia de diseño: 6 m². Mínimo de pavimento: 2 m²/trabajador. Comprueba además el volumen de aire según el artículo."},
  examen:{...clinical,label:"Resolución 3100 de 2019 · manual 28.1"},
  procedimientos:{...clinical,label:"Resolución 3100 de 2019 · manual 28.2"},
  odontologia:{...clinical,label:"Resolución 3100 de 2019 · manual 28.3"},
};
export const customRoom = room("Ambiente personalizado",1,0,12);
export const floors = [0,1,2,3,4,5];
export const floorName = level => level === 0 ? "Planta baja" : `Piso ${level+1}`;
const epsilon = 1e-6;

export function roomArea(space) {
  const extra = space.rule === "basica" && space.users > 0 && space.users < 30 ? 3 : 0;
  return space.quantity * Math.max(space.base, space.users * space.rate + extra);
}

export function roomWarning(space) {
  const policy = areaRules[space.rule];
  if (!policy) return "";
  if (policy.rate && space.users <= 0) return "Indica usuarios por unidad.";
  if (policy.max && space.users > policy.max) return `Supera ${policy.max} estudiantes por aula. Aumenta la cantidad y reparte el grupo.`;
  if (policy.rate && space.rate < policy.rate) return `La relación es inferior a ${policy.rate.toLocaleString("es-CO")} m² por usuario.`;
  if (policy.base && roomArea(space)/space.quantity < policy.base) return `El área por unidad es inferior a ${policy.base} m².`;
  return "";
}

export function shape(space, allowance) {
  const area = roomArea(space) * (1 + allowance/100);
  const width = Math.sqrt(area * space.ratio);
  const height = Math.sqrt(area / space.ratio);
  return {x:space.x, y:space.y, w:space.rotated ? height : width, h:space.rotated ? width : height, area, space};
}

const right = r => r.x + r.w;
const bottom = r => r.y + r.h;
const overlap = (a,b) => Math.min(right(a),right(b)) - Math.max(a.x,b.x) > epsilon &&
  Math.min(bottom(a),bottom(b)) - Math.max(a.y,b.y) > epsilon;
const clip = (r,w,h) => {
  const x=Math.max(0,r.x), y=Math.max(0,r.y);
  return {x,y,w:Math.max(0,Math.min(w,right(r))-x),h:Math.max(0,Math.min(h,bottom(r))-y)};
};

function unionArea(rectangles) {
  const edges = [...new Set(rectangles.flatMap(r => [r.x,right(r)]))].sort((a,b)=>a-b);
  let area = 0;
  for (let i=1;i<edges.length;i++) {
    const x = (edges[i-1]+edges[i])/2;
    const slices = rectangles.filter(r => r.x < x && right(r) > x).sort((a,b)=>a.y-b.y);
    let top = -Infinity, height = 0;
    for (const r of slices) {
      height += Math.max(0,bottom(r)-Math.max(top,r.y));
      top = Math.max(top,bottom(r));
    }
    area += height*(edges[i]-edges[i-1]);
  }
  return area;
}

export function evaluateProgram(spaces, site) {
  const {width,depth,setback,allowance} = site;
  const lot = width*depth;
  const usable = Math.max(0,width-2*setback)*Math.max(0,depth-2*setback);
  const net = spaces.reduce((sum,r)=>sum+roomArea(r),0);
  const gross = net*(1+allowance/100);
  const blocks = spaces.map(space=>shape(space,allowance)).filter(r=>r.area > epsilon);
  const violations = new Set();
  const collisions = new Set();
  for (const [i, a] of blocks.entries()) {
    if (a.x < setback-epsilon || a.y < setback-epsilon ||
        right(a) > width-setback+epsilon || bottom(a) > depth-setback+epsilon) violations.add(a.space.id);
    for (const b of blocks.slice(i+1)) {
      if (a.space.floor !== b.space.floor || !overlap(a,b)) continue;
      collisions.add(a.space.id);
      collisions.add(b.space.id);
    }
  }
  const ground = blocks.filter(r=>r.space.floor===0);
  const foot = unionArea(ground.map(r=>clip(r,width,depth)));
  const groundProgram = ground.reduce((sum,r)=>sum+r.area,0);
  return {lot,usable,net,gross,blocks,violations,collisions,foot,groundProgram,coverage:100*foot/lot,index:gross/lot};
}

export function arrangeFloor(spaces,site,floor) {
  const margin = 0.3;
  let x = site.setback, y = site.setback, rowHeight = 0;
  for (const space of spaces.filter(r=>r.floor===floor)) {
    const r = shape(space,site.allowance);
    if (x > site.setback && x+r.w > site.width-site.setback+epsilon) {
      x = site.setback;
      y += rowHeight+margin;
      rowHeight = 0;
    }
    space.x=x;
    space.y=y;
    x+=r.w+margin;
    rowHeight=Math.max(rowHeight,r.h);
  }
}
