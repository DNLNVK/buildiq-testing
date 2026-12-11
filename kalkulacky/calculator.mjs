import {baseShape,shapeOptions,regularShape} from "./shape-options.mjs?v=0.0.019tst";
import {createWorksheet,captureSVG,describeInputs} from "./worksheet.mjs?v=0.0.016tst";
import {drawEarth} from "./earth-geometry.mjs?v=0.0.016tst";
import {drawGeometry} from "./geometry.mjs?v=0.0.016tst";
import {SHAPES,calculate,measure,format} from "./core.mjs?v=0.0.010tst";
import {usesProportionalCut} from "./cut-layout.mjs?v=0.0.016tst";
const $=id=>document.getElementById(id), key="buildiq-testing-calculator-draft-v1";
const names={a:"Délka / strana a",b:"Šířka / strana b",h:"Kolmá výška / tloušťka",d:"Průměr d",D:"Vnější průměr D"};
const fresh=mode=>({shape:mode==="area"?"rectangle":mode==="earth"?"trench":"cuboid",name:"",count:"1",values:{}});
const blank=mode=>({main:fresh(mode),deductions:[],reserve:"0"});
const defaults=()=>({area:blank("area"),volume:blank("volume"),earth:blank("earth"),mode:"volume"});
let saved=defaults();
try{localStorage.removeItem(key)}catch{}
let mode=saved.mode,state=saved[mode],result=null;
const el=(tag,txt)=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;return x};

function button(txt,fn){const b=el("button",txt);b.type="button";b.onclick=fn;return b}
function field(parent,label,value,fn,integer=false){const l=el("label",label),i=el("input");i.type="text";i.inputMode=integer?"numeric":"decimal";i.autocomplete="off";i.value=value;l.append(i);parent.append(l);i.addEventListener("input",()=>{fn(i.value);update()});return i}
function select(options,value,fn){const s=el("select");for(const [v,t] of options){const o=el("option",t);o.value=v;s.append(o)}s.value=value;s.onchange=()=>fn(s.value);return s}
function drawRow(parent,row,index){
 const isMain=index===null;
 if(!isMain){const l=el("label","Název odečtu (volitelný)"),i=el("input");i.value=row.name||"";i.type="text";i.oninput=()=>{row.name=i.value;update()};l.append(i);parent.append(l)}
 const l=el("label","Tvar");l.append(select(shapeOptions(SHAPES,mode,isMain),baseShape(row.shape),v=>{row.shape=v;render(index)}));parent.append(l);
 const base=baseShape(row.shape);if(base==="cuboid"||base==="rectangle"){const lab=el("label"),check=el("input");check.type="checkbox";check.checked=row.shape!==base;check.onchange=()=>{row.shape=regularShape(row.shape,check.checked);render(index)};lab.className="shape-toggle";lab.append(check,document.createTextNode(base==="cuboid"?"Výpočet krychle":"Výpočet čtverce"));parent.append(lab)}

 for(const k of SHAPES[row.shape].fields){
 const v=row.values[k]??=( {raw:"",unit:"m"} );
 const earthLabels={trench:{l:"Délka rýhy",b:"Šířka dna",h:"Hloubka"},slopeTrench:{l:"Délka rýhy",b:"Šířka dna",B:"Horní šířka",h:"Hloubka"},pit:{a:"Délka dna",b:"Šířka dna",A:"Horní délka",B:"Horní šířka",h:"Hloubka"},variableTrench:{l:"Délka rýhy",b:"Šířka dna",h:"Počáteční hloubka",H:"Koncová hloubka"},steppedTrench:{l:"Délka rýhy",b:"Šířka dolního stupně",B:"Šířka horního stupně",h:"Výška dolního stupně",H:"Výška horního stupně"},embankment:{l:"Délka násypu",b:"Šířka koruny",B:"Šířka základny",h:"Výška násypu"}};const lab=el("label",earthLabels[row.shape]?.[k]??(row.shape==="ring"&&k==="d"?"Vnitřní průměr d":names[k]));const group=el("div");group.className="field";const input=el("input");input.type="text";input.inputMode="decimal";input.autocomplete="off";input.value=v.raw;input.setAttribute("aria-label",lab.textContent);input.oninput=()=>{v.raw=input.value;update()};const unit=select([["mm","mm"],["cm","cm"],["m","m"]],v.unit,u=>{v.unit=u;update()});unit.setAttribute("aria-label","Jednotka: "+lab.textContent);group.append(input,unit);parent.append(lab,group)
 }
 const lab=el("label","Počet kusů"),c=el("div");c.className="count";const inp=el("input");inp.type="text";inp.inputMode="numeric";inp.value=row.count;inp.setAttribute("aria-label","Počet kusů");inp.oninput=()=>{row.count=inp.value;update()};function step(n){const current=/^[1-9]\d*$/.test(row.count)?Number(row.count):1;row.count=String(Math.max(1,Math.min(Number.MAX_SAFE_INTEGER,current+n)));inp.value=row.count;update()}c.append(button("−",()=>step(-1)),inp,button("+",()=>step(1)));parent.append(lab,c);
 if(!isMain){const a=el("div");a.className="ded-actions";a.append(button("Duplikovat",()=>{state.deductions.splice(index+1,0,JSON.parse(JSON.stringify(row)));render(index+1)}),button("Odstranit",()=>{state.deductions.splice(index,1);render()}));parent.append(a)}
}
function render(openIndex=-1){document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===mode)));$("main").replaceChildren();drawRow($("main"),state.main,null);$("deductions").replaceChildren();state.deductions.forEach((row,i)=>{const d=el("details"),s=el("summary");s.dataset.row=String(i);d.open=i===openIndex;d.append(s);drawRow(d,row,i);$("deductions").append(d)});$("reserve").value=state.reserve;update()}
function update(){$("storeCalculation").disabled=true;const panel=$("geometry").closest("section"),earth=mode==="earth";panel.hidden=false;panel.classList.toggle("earth-mode",earth);$("earthSectionWrap").hidden=!earth;$("earthLegend").hidden=!earth;$("earthHelp").hidden=!earth;$("geometryLegend").hidden=earth;$("geometryHelp").hidden=earth;$("geometryTitle").textContent=earth?"Náhled zemních prací":"Náhled tvaru podle rozměrů";$("earthSectionTitle").textContent=state.main.shape==="variableTrench"?"Podélný řez":"Příčný řez";const proportional=usesProportionalCut(state.main.shape);$("cutHint").textContent=proportional?"Odečty se sčítají. Průhledná část ukazuje jejich poměr k hrubé hodnotě.":"Nulový rozměr odečtu je povolen: ovlivní součet rozměrů v náhledu, ale plocha či objem takového odečtu může být nulový.";$("geometryHelp").textContent=proportional?"Průhledná výseč představuje podíl součtu odečtů na hrubé hodnotě, nikoli skutečnou polohu. Rezerva nemění geometrii.":"Náhled sčítá délkové rozměry podle os a zmenšuje je nezávisle. Průhledný obrys ukazuje původní tvar. Zobrazený rozdíl není matematickým součtem odečtů. Rezerva nemění geometrii.";$("earthHelp").textContent=proportional?"Odečty jsou schematicky zobrazeny podílem délky. Nejde o jejich skutečnou polohu ani posouzení bezpečnosti výkopu.":"Násyp se schematicky zmenšuje po odpovídajících rozměrech; zobrazený rozdíl není matematickým součtem odečtů.";try{if(earth){drawEarth($("geometry"),$("earthSection"),$("geometryNote"),$("geometryExtras"),state)}else{drawGeometry($("geometry"),$("geometryNote"),state,mode,$("geometryExtras"))}}catch{$("geometry").replaceChildren();$("earthSection").replaceChildren();$("geometryExtras").replaceChildren();$("geometryNote").textContent="Doplňte platné rozměry."}const rawReserve=state.reserve.trim();const sliderValue=/^\d+(?:,\d+)?$/.test(rawReserve)?Number(rawReserve.replace(",",".")):NaN;const slider=$("reserveSlider");slider.value=String(Number.isFinite(sliderValue)?Math.min(30,Math.max(0,Math.round(sliderValue/5)*5)):0);slider.setAttribute("aria-valuetext",slider.value+" %");$("reserveHint").textContent=Number.isFinite(sliderValue)&&sliderValue!==Number(slider.value)?"Ruční hodnota: "+state.reserve+" %. Posuvník zobrazuje nejbližší krok.":"Libovolnou nezápornou hodnotu lze zadat ručně.";const u=mode==="area"?"m²":"m³";$("deductionCount").textContent="("+state.deductions.length+")";document.querySelectorAll("[data-row]").forEach(s=>{const i=Number(s.dataset.row),r=state.deductions[i];let val="doplňte údaje";try{val="− "+format(measure(r,mode,{allowZero:true}).total)+" "+u}catch{}s.textContent=(r.name||"Odečet "+(i+1))+" · "+val});
 $("breakdown").replaceChildren();$("formula").replaceChildren();$("error").textContent="";$("notice").textContent="";result=null;$("copy").disabled=true;$("total").textContent="—";
 try{const x=calculate(state.main,state.deductions,mode,state.reserve);const line=(name,v)=>{const d=el("div");d.className="line";d.append(el("span",name),el("strong",format(v)+" "+u));$("breakdown").append(d)};line("Hrubá hodnota",x.gross.total);line("Odečty",-x.deducted);line("Čistá hodnota",x.net);line("Rezerva",x.total-x.net);$("total").textContent=format(x.total)+" "+u;const f=v=>v.toLocaleString("cs-CZ",{useGrouping:false,maximumSignificantDigits:15});const step=(label,formula)=>{const p=el("p");p.append(el("strong",label),el("br"),document.createTextNode(formula));$("formula").append(p)};const all=[x.gross,...x.rows];all.forEach((r,i)=>{const source=i?state.deductions[i-1]:state.main;const shape=SHAPES[source.shape];const values=Object.fromEntries(shape.fields.map((k,j)=>[k,f(r.values[j])]));const expr=r.formula.replace(/[a-zA-Z]/g,k=>values[k]??k);const conversion=shape.fields.map((k,j)=>{const v=source.values[k];return v.unit==="m"?"":k+": "+v.raw+" "+v.unit+" = "+f(r.values[j])+" m"}).filter(Boolean).join("; ");step((i?"Odečet "+i+(source.name?" – "+source.name:""):"Hrubá hodnota")+" · "+shape.label,(conversion?conversion+"; ":"")+r.formula+" = "+expr+" = "+f(r.single)+" "+u+(r.count!==1?"; "+f(r.single)+" × "+r.count+" = "+f(r.total)+" "+u:""))});if(x.rows.length)step("Součet odečtů",x.rows.map(r=>f(r.total)).join(" + ")+" = "+f(x.deducted)+" "+u);step("Čistá hodnota",f(x.gross.total)+" − "+f(x.deducted)+" = "+f(x.net)+" "+u);step("Celková hodnota včetně rezervy",f(x.net)+" × (1 + "+state.reserve+" / 100) = "+f(x.total)+" "+u);result="BuildIQ · "+(mode==="area"?"Plocha":mode==="earth"?"Zemní práce":"Objem")+"\nHrubá hodnota: "+format(x.gross.total)+" "+u+"\nOdečty: "+format(x.deducted)+" "+u+"\nČistá hodnota: "+format(x.net)+" "+u+"\nCelkem: "+format(x.total)+" "+u;$("copy").disabled=false;$("storeCalculation").disabled=false}catch(e){$("error").textContent=e instanceof RangeError?e.message:"Doplňte platné rozměry."}}
document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;saved.mode=mode;state=saved[mode];render()});$("add").onclick=()=>{state.deductions.push(fresh(mode));render(state.deductions.length-1);$("deductions").lastElementChild?.scrollIntoView({block:"nearest"})};$("reserve").oninput=()=>{state.reserve=$("reserve").value;update()};$("reserveSlider").oninput=()=>{state.reserve=$("reserveSlider").value;$("reserve").value=state.reserve;update()};$("reset").onclick=()=>{if(confirm("Vymazat tento výpočet?")){state=saved[mode]=blank(mode);render()}};$("copy").onclick=async()=>{if(!result)return;try{await navigator.clipboard.writeText(result);$("notice").textContent="Výsledek zkopírován."}catch{$("notice").textContent="Kopírování není dostupné."}};$("theme").onclick=()=>{const on=document.documentElement.classList.toggle("dark");try{localStorage.setItem("buildiq-testing-theme",on?"dark":"light")}catch{}};render();

const worksheet=createWorksheet();let snapshotSerial=0;
function renderWorksheet(){
 const list=worksheet.list(),host=$("worksheetRows");host.replaceChildren();
 $("exportWorksheet").disabled=!list.length;$("clearWorksheet").disabled=!list.length;
 $("worksheetCount").textContent="("+list.length+")";
 for(const e of list){
  const row=el("div");row.className="worksheet-row";const label=el("label","Název výpočtu"),input=el("input");input.value=e.name;input.onchange=()=>{worksheet.rename(e.id,input.value);renderWorksheet()};label.append(input);
  row.append(label,el("strong",e.total),button("Odstranit",()=>{worksheet.remove(e.id);renderWorksheet()}));host.append(row);
 }
}
$("storeCalculation").onclick=()=>{
 if(!result)return;
 const prefix="biq-snapshot-"+(++snapshotSerial)+"-";
 const figures=[captureSVG($("geometry"),prefix+"a-")];
 if(mode==="earth")figures.push(captureSVG($("earthSection"),prefix+"b-"));
 worksheet.add({name:$("calculationName").value.trim()||SHAPES[state.main.shape].label,date:new Date().toLocaleString("cs-CZ"),mode,inputs:describeInputs(state,SHAPES),reserve:state.reserve,total:$("total").textContent,steps:Array.from($("formula").children,p=>({label:p.querySelector("strong")?.textContent||"",formula:p.lastChild?.textContent||""})),figures,note:$("geometryNote").textContent,help:$(mode==="earth"?"earthHelp":"geometryHelp").textContent});
 $("calculationName").value="";renderWorksheet();$("notice").textContent="Výpočet přidán do dočasného listu.";
};
$("clearWorksheet").onclick=()=>{if(confirm("Vymazat celý dočasný list?")){worksheet.clear();renderWorksheet()}};
function preparePrint(){
 const host=$("printWorksheet");host.replaceChildren();
 host.append(el("h1","BuildIQ · Výpočtový list"),el("p","Verze 0.0.019tst · "+new Date().toLocaleString("cs-CZ")));
 for(const [i,e] of worksheet.list().entries()){
  const article=el("article");article.append(el("h2",(i+1)+". "+e.name),el("p",e.date));
  for(const r of e.inputs){const p=el("p");p.append(el("strong",r.label),el("br"),document.createTextNode(r.values));article.append(p)}
  article.append(el("p","Rezerva: "+e.reserve+" %"),el("h3","Postup výpočtu"));
  for(const s of e.steps){const p=el("p");p.append(el("strong",s.label),el("br"),document.createTextNode(s.formula));article.append(p)}
  const figs=el("div");figs.className="print-figures";
  for(const svg of e.figures.filter(Boolean)){const d=el("div");d.innerHTML=svg;figs.append(d)}
  article.append(figs,el("p",e.note),el("p",e.help),el("h3","Výsledek: "+e.total));host.append(article);
 }
}
$("exportWorksheet").onclick=()=>{if(!worksheet.list().length)return;preparePrint();window.print()};
window.addEventListener("afterprint",()=>$("printWorksheet").replaceChildren());
function resetSession(){saved=defaults();mode=saved.mode;state=saved[mode];worksheet.clear();snapshotSerial=0;$("calculationName").value="";$("printWorksheet").replaceChildren();renderWorksheet();render()}
window.addEventListener("pagehide",resetSession);
window.addEventListener("pageshow",e=>{if(e.persisted)resetSession()});
renderWorksheet();
