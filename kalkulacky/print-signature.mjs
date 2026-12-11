import {format,formatDimension,SHAPES,calculate} from "./core.mjs?v=0.0.030tst";
import {captureSVG,describeInputs,groupPrintShapes} from "./worksheet.mjs?v=0.0.024tst";
import {drawGeometry} from "./geometry.mjs?v=0.0.030tst";
import {drawEarth} from "./earth-geometry.mjs?v=0.0.030tst";

export const PRINT_PALETTE=Object.freeze({
 "--model-face":"#d9dbd6","--model-face-dark":"#a8ada5","--model-top-light":"#f5f6f2","--model-top-dark":"#d0d5cd","--model-edge":"#596159","--model-grid":"#e6e9e3","--model-ghost":"#a5bd87","--model-shadow":"#c5cbc3","--model-dim":"#252925","--surface":"#ffffff","--primary":"#426617","--quiet":"#5e665d","--iq":"#83b833","--earth-soil":"#d8c6ae","--earth-dark":"#ae977b","--earth-light":"#eee5d7","--earth-terrain":"#b3bd9e","--earth-edge":"#80705e"
});
export function printNumbers(result,reserve,mode){
 const unit=mode==="area"?"m²":"m³";
 return {unit,gross:result.gross.total,deducted:result.deducted,net:result.net,reserve:result.globalReserve,localReserve:result.localReserve,reserveBase:result.reserveBase,total:result.total,reservePercent:reserve,
 items:[result.primary,...result.added,...result.rows].map(r=>({single:r.single,total:r.total,count:r.count,values:r.values,reservePercent:r.reservePercent??0,localReserve:r.localReserve??0}))};
}
export function buildSignatureSnapshot(state,mode,steps,prefix,drawFigures=renderPrintFigures){
 const result=calculate(state.main,state.deductions,mode,state.reserve,state.additions);
 const numbers=printNumbers(result,state.reserve,mode),sources=[state.main,...state.additions,...state.deductions];
 const inputs=describeInputs(state,SHAPES),figures=sources.map((row,i)=>drawFigures(row,prefix+i+"-",i>state.additions.length));
 const grouped=groupPrintShapes(inputs,steps,figures);
 grouped.shapes.forEach((s,i)=>{
  const row=sources[i],value=numbers.items[i];
  s.kind=i===0?"primary":i<=state.additions.length?"addition":"deduction";
  s.title=row.name||SHAPES[row.shape].label;s.shapeLabel=SHAPES[row.shape].label;
  s.numeric=value;s.dimensions=SHAPES[row.shape].fields.map((key,j)=>key+" = "+formatDimension(value.values[j])+" m");
 });
 return {...grouped,numbers,mode,reserve:state.reserve,total:format(result.total)+" "+numbers.unit};
}
export function renderPrintFigures(row,prefix,isDeduction){
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),section=document.createElementNS(ns,"svg");
 svg.setAttribute("viewBox","0 0 420 340");section.setAttribute("viewBox","0 0 420 205");
 const note=document.createElement("p"),extra=document.createElement("div"),mode=SHAPES[row.shape].mode;
 const state={main:row,deductions:[],additions:[],reserve:"0",printExact:true};
 if(mode==="earth")drawEarth(svg,section,note,extra,state);else drawGeometry(svg,note,state,mode,extra);
 const palette=isDeduction?{...PRINT_PALETTE,"--model-face":"#dce7cf","--model-face-dark":"#afbf9c","--model-top-light":"#f3f6ed","--model-top-dark":"#e0ead3","--model-edge":"#526f32"}:PRINT_PALETTE;
 return [svg,...(mode==="earth"?[section]:[])].map((s,i)=>captureSVG(s,prefix+i+"-",{palette,print:true}));
}
const modeNames={area:"Plocha",volume:"Objem",earth:"Zemní práce"};
export function renderSignature(host,entries,version,date){
 const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
 const val=(n,u)=>format(n)+" "+u;
 host.replaceChildren();
 for(const [i,e] of entries.entries()){
  const a=el("article",undefined,"signature-sheet"),head=el("header",undefined,"signature-header"),brand=el("div",undefined,"signature-brand");
  brand.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="#252925" d="M2 28l7-4v12l-7 4zm10-13 12-7v28H12z"/><path fill="#83b833" d="M26 8l12 7v21H26z"/></svg><span>Build<b>IQ</b></span>';
  const meta=el("div",undefined,"signature-meta");meta.append(el("strong","VÝPOČTOVÝ LIST"),el("span","K01 / "+modeNames[e.mode]),el("span",e.date||date));
  head.append(brand,meta);a.append(head,el("h1",e.name),el("p","Geometrie a kubatury · "+e.shapes.length+" položek · rezerva "+e.reserve+" %"+(entries.length>1?" · výpočet "+(i+1)+" / "+entries.length:""),"signature-subtitle"));
  const n=e.numbers,u=n.unit,hero=el("section",undefined,"signature-result"),left=el("div",undefined,"signature-total"),right=el("div",undefined,"signature-breakdown");
  left.append(el("div","VÝSLEDEK VČETNĚ REZERVY","signature-eyebrow"),el("strong",val(n.total,u),"signature-number"),el("p",format(n.reserveBase)+" × (1 + "+n.reservePercent+" / 100) ≈ "+val(n.total,u)));
  for(const [label,value] of [["Hrubá hodnota",val(n.gross,u)],["Odečty","−"+val(n.deducted,u)],["Čistá hodnota",val(n.net,u)],["Dílčí rezervy","+"+val(n.localReserve,u)],["Celková rezerva "+n.reservePercent+" %","+"+val(n.reserve,u)]]){
   const line=el("div",undefined,"signature-line");line.append(el("span",label),el("strong",value));right.append(line);
  }
  hero.append(left,right);a.append(hero,el("h2","ROZPIS VÝPOČTU","signature-section-title"));
  for(const [index,s] of e.shapes.entries()){
   const block=el("section",undefined,"signature-item "+s.kind),figs=el("div",undefined,"signature-figures"),info=el("div",undefined,"signature-info");
   for(const svg of s.figures){const d=el("div",undefined,"signature-figure");d.innerHTML=svg;figs.append(d)}
   // Complete numerical dimension legend also covers dimensions collapsed to zero.
   figs.append(el("div",s.dimensions.join(" · "),"signature-dimensions"));
   if(s.numeric.values.includes(0))figs.append(el("div","Nulový rozměr – degenerovaný tvar.","signature-dimensions"));
   const role=s.kind==="primary"?"HLAVNÍ TVAR":s.kind==="addition"?"PŘIČTENÝ TVAR":"ODEČET";
   info.append(el("div",String(index+1).padStart(2,"0")+" / "+role,"signature-eyebrow"),el("h3",s.title),el("p",s.input.values,"signature-inputs"));
   if(s.title!==s.shapeLabel)info.append(el("p",s.shapeLabel,"signature-inputs"));
   info.append(el("p",s.step.formula,"signature-formula"),el("strong",(s.kind==="deduction"?"−":s.kind==="addition"?"+":"")+val(s.numeric.total,u),"signature-item-value"));
   block.append(figs,info);a.append(block);
  }
  const summary=el("section",undefined,"signature-summary");summary.append(el("h2","KONTROLA A SOUHRN","signature-section-title"));
  for(const s of e.summary){const line=el("div",undefined,"signature-step");line.append(el("strong",s.label),el("span",s.formula));summary.append(line)}
  a.append(summary,el("p","Náhledy jednotlivých tvarů zachovávají poměry zadaných rozměrů; každý má vlastní měřítko. Výsledky jsou obvykle zobrazeny na dvě desetinná místa; malé nenulové hodnoty mají více číslic; výpočty používají nezaokrouhlené hodnoty. Rozhodující jsou číselné vstupy. Případné vzájemné překrytí zohledňuje uživatel."+ (e.mode==="earth"?" U zemních prací nejde o posouzení bezpečnosti výkopu.":""),"signature-note"));
  const footer=el("footer",undefined,"signature-footer");footer.append(el("span","Vytvořeno v BuildIQ · K01 / Geometrie a kubatury"),el("span",version+" · "+date));a.append(footer);host.append(a);
 }
}
