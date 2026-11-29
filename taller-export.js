import {reviewItems, reviewLabels, rowArea, totalArea, zoneAreas, zones} from "./taller-data.js";

const encode = text => new TextEncoder().encode(text);
const xml = value => String(value).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"").replace(/[<>&"']/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;","'":"&apos;"}[c]));
const mimeXlsx = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const mimePdf = "application/pdf";

export function saveFile(filename,data,type) {
  const url=URL.createObjectURL(new Blob([data],{type}));
  const link=document.createElement("a");
  link.href=url;
  link.download=filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),15000);
}

const crcTable = Array.from({length:256},(_,i)=>{
  let n=i;
  for(let bit=0;bit<8;bit++)n=n&1?0xedb88320^(n>>>1):n>>>1;
  return n>>>0;
});

function crc32(bytes) {
  let c=0xffffffff;
  for(const value of bytes)c=crcTable[(c^value)&255]^(c>>>8);
  return (c^0xffffffff)>>>0;
}

function join(parts) {
  const result=new Uint8Array(parts.reduce((sum,p)=>sum+p.length,0));
  let cursor=0;
  for(const p of parts){result.set(p,cursor);cursor+=p.length;}
  return result;
}

function zip(files) {
  const local=[],directory=[];
  let offset=0;
  for(const [path,text] of Object.entries(files)){
    const name=encode(path),payload=encode(text),crc=crc32(payload);
    const lh=new Uint8Array(30),lv=new DataView(lh.buffer);
    lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);
    lv.setUint32(14,crc,true);lv.setUint32(18,payload.length,true);lv.setUint32(22,payload.length,true);
    lv.setUint16(26,name.length,true);local.push(lh,name,payload);
    const ch=new Uint8Array(46),cv=new DataView(ch.buffer);
    cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);
    cv.setUint32(16,crc,true);cv.setUint32(20,payload.length,true);cv.setUint32(24,payload.length,true);
    cv.setUint16(28,name.length,true);cv.setUint32(42,offset,true);directory.push(ch,name);
    offset+=lh.length+name.length+payload.length;
  }
  const e=new Uint8Array(22),v=new DataView(e.buffer),count=Object.keys(files).length;
  v.setUint32(0,0x06054b50,true);v.setUint16(8,count,true);v.setUint16(10,count,true);
  v.setUint32(12,directory.reduce((sum,b)=>sum+b.length,0),true);v.setUint32(16,offset,true);
  return join([...local,...directory,e]);
}

function worksheet(rows) {
  const data=rows.map((cells,i)=> {
    const r=i+1, content=cells.map((value,j)=>{
      const address=String.fromCharCode(65+j)+r;
      return typeof value==="number"
        ? '<c r="'+address+'"><v>'+value+'</v></c>'
        : '<c r="'+address+'" t="inlineStr"><is><t xml:space="preserve">'+xml(value)+'</t></is></c>';
    }).join("");
    return '<row r="'+r+'">'+content+'</row>';
  }).join("");
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="33" customWidth="1"/><col min="2" max="2" width="26" customWidth="1"/><col min="3" max="5" width="17" customWidth="1"/></cols><sheetData>'+data+'</sheetData></worksheet>';
}

export function programWorkbook(proposals) {
  const names=["Comparación","Propuesta A","Propuesta B"];
  const [a,b]=proposals;
  const amounts=proposals.map(zoneAreas);
  const totals=proposals.map(totalArea);
  const summary=[
    ["Programa arquitectónico"],["Zona",a.name||"Propuesta A",b.name||"Propuesta B","Diferencia B − A"],
    ...zones.map((z,i)=>[z.name,amounts[0][i],amounts[1][i],Number((amounts[1][i]-amounts[0][i]).toFixed(2))]),
    ["Total m²",...totals,Number((totals[1]-totals[0]).toFixed(2))]
  ];
  const sheets=[summary,...proposals.map(p=>[
    [p.name],["Ambiente","Zona","Cantidad","m² por unidad","Área total m²"],
    ...p.rows.map(r=>[r.name,zones[r.zone].name,r.qty,r.area,rowArea(r)]),
    ["Total m²","","","",totalArea(p)],
  ])];
  const schema="http://schemas.openxmlformats.org";
  const files={
    "[Content_Types].xml":'<Types xmlns="'+schema+'/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+names.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join("")+'</Types>',
    "_rels/.rels":'<Relationships xmlns="'+schema+'/package/2006/relationships"><Relationship Id="rId1" Type="'+schema+'/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    "xl/workbook.xml":'<workbook xmlns="'+schema+'/spreadsheetml/2006/main" xmlns:r="'+schema+'/officeDocument/2006/relationships"><sheets>'+names.map((name,i)=>'<sheet name="'+xml(name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join("")+'</sheets></workbook>',
    "xl/_rels/workbook.xml.rels":'<Relationships xmlns="'+schema+'/package/2006/relationships">'+names.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+schema+'/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join("")+'</Relationships>',
  };
  sheets.forEach((rows,i)=>{files["xl/worksheets/sheet"+(i+1)+".xml"]=worksheet(rows);});
  return zip(files);
}

export const downloadProgram = proposals => saveFile("Programa_Traza_Libre.xlsx",programWorkbook(proposals),mimeXlsx);

function pdfHex(value) {
  const latin = {"–":150,"—":151,"‘":145,"’":146,"“":147,"”":148,"…":133,"€":128};
  return Array.from(String(value),c=>{
    const code=c.codePointAt(0);
    return Number(latin[c]??(code>=32&&code<=255?code:63)).toString(16).padStart(2,"0");
  }).join("");
}

function pdfDocument(pages,image=null) {
  const objects=[];
  const append=part=>{objects.push(typeof part==="string"?encode(part):part);return objects.length;};
  append("<< /Type /Catalog /Pages 2 0 R >>");
  append("");
  const regular=append("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const bold=append("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  let imageObject=0;
  if(image){
    imageObject=append(join([
      encode("<< /Type /XObject /Subtype /Image /Width "+image.width+" /Height "+image.height+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+image.data.length+" >>\nstream\n"),
      image.data,encode("\nendstream"),
    ]));
  }
  const refs=[];
  for(const page of pages){
    const bytes=encode(page);
    const content=append(join([encode("<< /Length "+bytes.length+" >>\nstream\n"),bytes,encode("\nendstream")]));
    const xobj=imageObject?" /XObject << /Plan "+imageObject+" 0 R >>":"";
    refs.push(append("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 "+regular+" 0 R /F2 "+bold+" 0 R >>"+xobj+" >> /Contents "+content+" 0 R >>"));
  }
  objects[1]=encode("<< /Type /Pages /Count "+refs.length+" /Kids ["+refs.map(i=>i+" 0 R").join(" ")+"] >>");
  const parts=[encode("%PDF-1.4\n")];
  const positions=[];
  let size=parts[0].length;
  objects.forEach((value,i)=>{
    positions.push(size);
    const segment=join([encode((i+1)+" 0 obj\n"),value,encode("\nendobj\n")]);
    parts.push(segment);size+=segment.length;
  });
  const xref="xref\n0 "+(objects.length+1)+"\n0000000000 65535 f \n"+positions.map(p=>String(p).padStart(10,"0")+" 00000 n \n").join("");
  parts.push(encode(xref+"trailer\n<< /Size "+(objects.length+1)+" /Root 1 0 R >>\nstartxref\n"+size+"\n%%EOF\n"));
  return join(parts);
}

const textLine=(text,x,y,size=11,bold=false)=>"BT /F"+(bold?2:1)+" "+size+" Tf 0.15 0.21 0.16 rg "+x+" "+y+" Td <"+pdfHex(text)+"> Tj ET\n";

function wrap(text,max=78) {
  return text.split(/\r?\n/).flatMap(paragraph=>{
    const out=[];
    let line="";
    const words=paragraph.trim().split(/\s+/).flatMap(word=>word.match(new RegExp(".{1,"+max+"}","gu"))||[""]);
    for(const word of words){
      const next=line?line+" "+word:word;
      if(next.length>max&&line){out.push(line);line=word;}else line=next;
    }
    return [...out,line];
  });
}

export function reviewReport(review) {
  const entries=[
    {text:review.title.trim()||"Lámina sin título",bold:true},
    {text:"Fecha: "+new Intl.DateTimeFormat("es-CO",{dateStyle:"long",timeZone:"America/Bogota"}).format(new Date())},
    {text:""},
  ];
  for(const item of reviewItems){
    const result=review.items[item.id]||{};
    entries.push({text:item.label+" · "+(reviewLabels[result.status]||reviewLabels.pending),bold:true});
    if(result.note?.trim())entries.push(...wrap(result.note).map(text=>({text})));
    entries.push({text:""});
  }
  if(review.notes.trim()){
    entries.push({text:"Observaciones generales",bold:true},...wrap(review.notes).map(text=>({text})));
  }
  const pages=[];
  for(let i=0;i<entries.length;i+=36){
    let page=textLine("Traza Libre · Revisión de lámina",48,784,21,true);
    page+=entries.slice(i,i+36).map((row,j)=>textLine(row.text,48,749-18*j,11,row.bold)).join("");
    page+=textLine("Traza Libre  ·  "+(pages.length+1),48,50,9);
    pages.push(page);
  }
  return pdfDocument(pages);
}

export const downloadReview=review=>saveFile("Revision_Traza_Libre.pdf",reviewReport(review),mimePdf);

export function downloadBrief(canvas) {
  const data=Uint8Array.from(atob(canvas.toDataURL("image/jpeg",.94).split(",")[1]),c=>c.charCodeAt(0));
  const drawing="q 499 0 0 306 48 334 cm /Plan Do Q\n";
  const content=textLine("Patio escolar abierto",48,774,25,true)
    +textLine("Traza Libre · Planta base del encargo",48,743,12,true)
    +textLine("Ubica juego, espera y sombra. Mantén un recorrido continuo entre A y B.",48,700)
    +textLine("Conserva el árbol central y trabaja dentro del hexágono.",48,680)
    +textLine("Esquema conceptual sin escala",48,655,10)
    +drawing;
  saveFile("Patio_Hexagonal_Planta_Base.pdf",pdfDocument([content],{data,width:canvas.width,height:canvas.height}),mimePdf);
}
