export const cities = {
  sincelejo:{name:"Sincelejo",lat:9.30,lon:-75.39,utc:-5},
  monteria:{name:"Montería",lat:8.75,lon:-75.88,utc:-5},
  cartagena:{name:"Cartagena",lat:10.39,lon:-75.51,utc:-5},
  barranquilla:{name:"Barranquilla",lat:10.97,lon:-74.78,utc:-5},
  bogota:{name:"Bogotá",lat:4.71,lon:-74.07,utc:-5},
  medellin:{name:"Medellín",lat:6.25,lon:-75.56,utc:-5},
  cali:{name:"Cali",lat:3.45,lon:-76.53,utc:-5},
};
const rad = Math.PI/180;
const eps = 1e-8;
export const roomDepth=4.5;

// Approximation from NOAA's General Solar Position Calculations.
export function sunPosition(date, time, {lat,lon,utc}) {
  const [year,month,day]=date.split("-").map(Number);
  const [hours,minutes]=time.split(":").map(Number);
  const local=hours+minutes/60;
  const start=Date.UTC(year,0,1);
  const days=(Date.UTC(year+1,0,1)-start)/864e5;
  const ordinal=(Date.UTC(year,month-1,day)-start)/864e5+1;
  const g=2*Math.PI/days*(ordinal-1+(local-12)/24);
  const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
  const dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
  const H=((local*60+eq+4*lon-60*utc)/4-180)*rad,L=lat*rad;
  const east=-Math.cos(dec)*Math.sin(H);
  const north=Math.cos(L)*Math.sin(dec)-Math.sin(L)*Math.cos(dec)*Math.cos(H);
  const up=Math.sin(L)*Math.sin(dec)+Math.cos(L)*Math.cos(dec)*Math.cos(H);
  return {altitude:Math.asin(Math.max(-1,Math.min(1,up)))/rad,azimuth:(Math.atan2(east,north)/rad+360)%360};
}

const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
const signedArea=p=>p.reduce((sum,a,i)=>sum+a[0]*p[(i+1)%p.length][1]-a[1]*p[(i+1)%p.length][0],0)/2;
const area=p=>Math.abs(signedArea(p));
const rectangle=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
const oriented=p=>signedArea(p)<0 ? [...p].reverse() : p;

function half(poly,a,b,side) {
  if(!poly.length) return [];
  const out=[];
  for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length];
    const dp=side*cross(a,b,p),dq=side*cross(a,b,q);
    if(dp>=0) out.push(p);
    if((dp>0&&dq<0)||(dp<0&&dq>0)){
      const t=dp/(dp-dq);
      out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
    }
  }
  return out;
}

function inside(poly,clip) {
  return clip.reduce((p,a,i)=>half(p,a,clip[(i+1)%clip.length],1),poly);
}

function subtract(poly,cutter) {
  const parts=[];
  let remaining=poly;
  for(const [i,a] of cutter.entries()){
    const b=cutter[(i+1)%cutter.length];
    const part=half(remaining,a,b,-1);
    if(area(part)>eps) parts.push(part);
    remaining=half(remaining,a,b,1);
    if(area(remaining)<=eps) break;
  }
  return parts;
}

export function evaluateSolar(settings) {
  const {width,height,awning,louvers,count,blade,angle,orientation,date,time,place}=settings;
  const {altitude,azimuth}=sunPosition(date,time,place);
  const delta=(azimuth-orientation)*rad,alt=altitude*rad;
  const sz=Math.sin(alt),sn=Math.cos(alt)*Math.cos(delta),sx=Math.cos(alt)*Math.sin(delta);
  const sill=.85, top=sill+height, left=-width/2, right=width/2, roomWidth=width+1.45;
  const glass=rectangle(left,sill,right,top);
  const hasSun=altitude>0&&sn>eps;
  const panels=[];
  if(awning>0){
    const p=.18;
    panels.push({kind:"alero",points:[[left-p,0,top+.10],[right+p,0,top+.10],[right+p,-awning,top+.10],[left-p,-awning,top+.10]]});
  }
  if(louvers){
    const tilt=angle*rad,reach=blade*Math.cos(tilt),fall=blade*Math.sin(tilt);
    for(let i=0;i<count;i++){
      const h=sill+(i+.5)*height/count;
      panels.push({kind:"lama",points:[[left,0,h],[right,0,h],[right,-reach,h-fall],[left,-reach,h-fall]]});
    }
  }
  let light=hasSun?[glass]:[];
  if(hasSun){
    for(const panel of panels){
      const shadow=panel.points.map(([x,y,z])=>[x+y*sx/sn,z+y*sz/sn]);
      const cutter=oriented(inside(oriented(shadow),glass));
      if(area(cutter)>eps) light=light.flatMap(p=>subtract(p,cutter));
    }
  }
  const litArea=light.reduce((sum,p)=>sum+area(p),0);
  const floorBounds=rectangle(-roomWidth/2,0,roomWidth/2,roomDepth);
  const floorLight=hasSun?light.map(p=>inside(p.map(([x,z])=>[x-z*sx/sz,z*sn/sz]),floorBounds)).filter(p=>area(p)>eps):[];
  const floorArea=floorLight.reduce((sum,p)=>sum+area(p),0);
  return {altitude,azimuth,sun:[sx,-sn,sz],glass,light,litArea,lit:Math.max(0,Math.min(1,litArea/(width*height))),
    floorLight,floorArea,panels,hasSun,roomWidth,top,sill};
}
