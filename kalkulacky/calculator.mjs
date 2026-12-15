import {locateShape,otherShapeCards,shapeCards,shapeDisplayName,nextShapeName,shapeItemTotal,shapeGroupForSelection} from "./shape-selection.mjs?v=0.0.034tst";
import {baseShape,shapeOptions,regularShape} from "./shape-options.mjs?v=0.0.020tst";
import {createWorksheet} from "./worksheet.mjs?v=0.0.024tst";
import {buildSignatureSnapshot,renderSignature} from "./print-signature.mjs?v=0.0.030tst";
import {drawEarth} from "./earth-geometry.mjs?v=0.0.030tst";
import {drawGeometry} from "./geometry.mjs?v=0.0.030tst";
import {SHAPES,calculate,measure,format} from "./core.mjs?v=0.0.030tst";
import {usesProportionalCut} from "./cut-layout.mjs?v=0.0.016tst";
const $=id=>document.getElementById(id), key="buildiq-testing-calculator-draft-v1";
const names={a:"Délka / strana a",b:"Šířka / strana b",h:"Kolmá výška / tloušťka",d:"Průměr d",D:"Vnější průměr D"};
const fresh=mode=>({shape:mode==="area"?"rectangle":mode==="earth"?"trench":"cuboid",name:"",count:"1",values:{},localReserveEnabled:false,localReserve:"0"});
const blank=mode=>({main:fresh(mode),additions:[],deductions:[],reserve:"0"});
const defaults=()=>({area:blank("area"),volume:blank("volume"),earth:blank("earth"),mode:"volume"});
let saved=defaults();
try{localStorage.removeItem(key)}catch{}
let mode=saved.mode,state=saved[mode],result=null,selected=state.main,visibleShapeGroup="additions";
const el=(tag,txt)=>{const x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;return x};

function button(txt,fn){const b=el("button",txt);b.type="button";b.onclick=fn;return b}
function field(parent,label,value,fn,integer=false){const l=el("label",label),i=el("input");i.type="text";i.inputMode=integer?"numeric":"decimal";i.autocomplete="off";i.value=value;l.append(i);parent.append(l);i.addEventListener("input",()=>{fn(i.value);update()});return i}
function select(options,value,fn){const s=el("select");for(const [v,t] of options){const o=el("option",t);o.value=v;s.append(o)}s.value=value;s.onchange=()=>fn(s.value);return s}
function drawRow(parent,row,index,kind="deductions"){
 const addition=kind==="additions", reopen=()=>{selected=row;render()};
 const isMain=index===null;
 if(!isMain){const l=el("label",addition?"Název tvaru (volitelný)":"Název odečtu (volitelný)"),i=el("input");i.value=row.name||"";i.placeholder=row.defaultName||shapeDisplayName(kind,index,row);i.type="text";i.oninput=()=>{row.name=i.value;update()};l.append(i);parent.append(l)}
 const l=el("label","Tvar");l.append(select(shapeOptions(SHAPES,mode,isMain),baseShape(row.shape),v=>{row.shape=v;reopen()}));parent.append(l);
 const base=baseShape(row.shape);if(base==="cuboid"||base==="rectangle"){const lab=el("label"),check=el("input");check.type="checkbox";check.checked=row.shape!==base;check.onchange=()=>{row.shape=regularShape(row.shape,check.checked);reopen()};lab.className="shape-toggle";lab.append(check,document.createTextNode(base==="cuboid"?"Výpočet krychle":"Výpočet čtverce"));parent.append(lab)}

 for(const k of SHAPES[row.shape].fields){
 const v=row.values[k]??=( {raw:"",unit:"m"} );
 const earthLabels={trench:{l:"Délka rýhy",b:"Šířka dna",h:"Hloubka"},slopeTrench:{l:"Délka rýhy",b:"Šířka dna",B:"Horní šířka",h:"Hloubka"},pit:{a:"Délka dna",b:"Šířka dna",A:"Horní délka",B:"Horní šířka",h:"Hloubka"},variableTrench:{l:"Délka rýhy",b:"Šířka dna",h:"Počáteční hloubka",H:"Koncová hloubka"},steppedTrench:{l:"Délka rýhy",b:"Šířka dolního stupně",B:"Šířka horního stupně",h:"Výška dolního stupně",H:"Výška horního stupně"},embankment:{l:"Délka násypu",b:"Šířka koruny",B:"Šířka základny",h:"Výška násypu"}};const lab=el("label",earthLabels[row.shape]?.[k]??(row.shape==="ring"&&k==="d"?"Vnitřní průměr d":names[k]));const group=el("div");group.className="field";const input=el("input");input.type="text";input.inputMode="decimal";input.autocomplete="off";input.value=v.raw;input.setAttribute("aria-label",lab.textContent);input.oninput=()=>{v.raw=input.value;update()};const unit=select([["mm","mm"],["cm","cm"],["m","m"]],v.unit,u=>{v.unit=u;update()});unit.setAttribute("aria-label","Jednotka: "+lab.textContent);group.append(input,unit);parent.append(lab,group)
 }
 const lab=el("label","Počet kusů"),c=el("div");c.className="count";const inp=el("input");inp.type="text";inp.inputMode="numeric";inp.value=row.count;inp.setAttribute("aria-label","Počet kusů");inp.oninput=()=>{row.count=inp.value;update()};function step(n){const current=/^[1-9]\d*$/.test(row.count)?Number(row.count):1;row.count=String(Math.max(1,Math.min(Number.MAX_SAFE_INTEGER,current+n)));inp.value=row.count;update()}c.append(button("−",()=>step(-1)),inp,button("+",()=>step(1)));parent.append(lab,c);
 if(isMain||addition){
 const lab=el("label"),check=el("input");check.type="checkbox";check.checked=row.localReserveEnabled===true;lab.className="shape-toggle";lab.append(check,document.createTextNode("Použít dílčí rezervu"));parent.append(lab);
 const controls=el("div");controls.hidden=!check.checked;parent.append(controls);
 const input=field(controls,"Dílčí rezerva (%)",row.localReserve??"0",v=>{row.localReserve=v;sync()});
 const sl=el("input");sl.type="range";sl.min="0";sl.max="30";sl.step="5";const slLabel=el("label","Rychlé nastavení (0–30 %, krok 5 %)");slLabel.append(sl);controls.append(slLabel);
 const hint=el("small","Libovolnou nezápornou hodnotu lze zadat ručně.");controls.append(hint);
 function sync(){const raw=row.localReserve??"0",n=/^\d+(?:,\d+)?$/.test(raw.trim())?Number(raw.replace(",",".")):NaN;sl.value=String(Number.isFinite(n)?Math.min(30,Math.max(0,Math.round(n/5)*5)):0);sl.setAttribute("aria-valuetext",sl.value+" %");hint.textContent=Number.isFinite(n)&&n!==Number(sl.value)?"Ruční hodnota: "+raw+" %. Posuvník zobrazuje nejbližší krok.":"Libovolnou nezápornou hodnotu lze zadat ručně."}
 check.onchange=()=>{row.localReserveEnabled=check.checked;controls.hidden=!check.checked;update()};sl.oninput=()=>{row.localReserve=sl.value;input.value=sl.value;sync();update()};sync();
 }
 if(!isMain&&!addition){const hint=el("p","U odečtu lze zadat i nulový rozměr.");hint.className="quiet";parent.append(hint)}
 if(!isMain){const a=el("div");a.className="ded-actions";a.append(button("Duplikovat",()=>{const copy=JSON.parse(JSON.stringify(row)),name=nextShapeName(kind,state[kind]);copy.defaultName=name;copy.name=row.name?.trim()&&row.name!==row.defaultName?row.name+" – kopie":name;state[kind].splice(index+1,0,copy);chooseShape(copy,true)}),button("Odstranit",()=>removeShape(kind,row)));parent.append(a)}
}
function shapeLabel(kind,index,row){
 return shapeDisplayName(kind,index,row)+" · "+SHAPES[row.shape].label;
}
function removeShape(kind,row){
 const index=state[kind].indexOf(row);
 if(index<0)return;
 state[kind].splice(index,1);
 if(selected===row)selected=state.main;
 render();
}
function chooseShape(row,focusEditor=false){
 selected=locateShape(state,row).row;
 visibleShapeGroup=shapeGroupForSelection(visibleShapeGroup,locateShape(state,selected).kind);
 render();
 if(focusEditor){
  $("editorTitle").focus({preventScroll:true});
  if(window.matchMedia("(max-width:779px)").matches)$("editorTitle").scrollIntoView({block:"start",behavior:"auto"});
 }
}
function render(){
 document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===mode)));
 const active=locateShape(state,selected);selected=active.row;
 $("editorTitle").textContent=shapeLabel(active.kind,active.index,active.row);
 $("main").replaceChildren();drawRow($("main"),active.row,active.index,active.kind==="main"?"deductions":active.kind);
 $("reserve").value=state.reserve;update()
}
function shapeAmount(kind,row,withSign=true){
 try{return (withSign?(kind==="deductions"?"− ":kind==="additions"?"+ ":""):"")+format(shapeItemTotal(kind,row,mode))+" "+(mode==="area"?"m²":"m³")}catch{return "—"}
}
function showShapeGroup(kind){
 visibleShapeGroup=kind;
 $("shapeList").dataset.group=kind;
 $("showAdditions").setAttribute("aria-pressed",String(kind==="additions"));
 $("showDeductions").setAttribute("aria-pressed",String(kind==="deductions"));
}
function renderShapeList(){
 const host=$("shapeList"),previous=document.activeElement,focused=host.contains?.(previous)?previous?.dataset?.shapeKey:null;
 const groups={main:$("mainShapeList"),additions:$("additionShapeList"),deductions:$("deductionShapeList")};
 for(const target of Object.values(groups))target.replaceChildren();
 const a="Přípočty ("+state.additions.length+")",d="Odečty ("+state.deductions.length+")";
 $("showAdditions").textContent=$("additionGroupTitle").textContent=a;
 $("showDeductions").textContent=$("deductionGroupTitle").textContent=d;
 showShapeGroup(visibleShapeGroup);
 for(const {kind,index,row} of shapeCards(state)){
  const key=kind+":"+index,btn=button("",()=>chooseShape(row,true));
  btn.className="shape-list-row";btn.dataset.shapeKey=key;
  btn.classList.toggle("main-shape-row",kind==="main");
  btn.setAttribute("aria-current",row===selected?"true":"false");
  const sign=el("span",kind==="deductions"?"−":"+");sign.className="shape-list-sign";sign.setAttribute("aria-hidden","true");
  const title=el("span",shapeDisplayName(kind,index,row));title.className="shape-list-name";
  const type=el("small",SHAPES[row.shape].label),names=el("span");names.className="shape-list-label";names.append(title,type);
  const amount=el("span",shapeAmount(kind,row,false));amount.className="shape-list-value";
  btn.append(sign,names,amount);
  if(kind==="main"){
   groups[kind].append(btn);
  }else{
   const item=el("div");item.className="shape-list-item";
   const remove=button("−",()=>{
    removeShape(kind,row);
    const next=groups[kind].querySelectorAll(".shape-list-row");
    (next[index]??next[index-1]??groups.main.querySelector(".shape-list-row")).focus({preventScroll:true});
   });
   remove.className="shape-list-remove";
   remove.setAttribute("aria-label","Odebrat: "+title.textContent);
   item.append(btn,remove);groups[kind].append(item);
  }
  if(focused===key)btn.focus({preventScroll:true});
 }
 for(const kind of ["additions","deductions"])if(!state[kind].length){const empty=el("p",kind==="additions"?"Žádné přípočty":"Žádné odečty");empty.className="shape-group-empty";groups[kind].append(empty)}
}
function renderAdditionalModels(){
 const host=$("additionalModels");host.replaceChildren();
 const svg=()=>{const n=document.createElementNS("http://www.w3.org/2000/svg","svg");n.setAttribute("viewBox","0 0 420 340");n.setAttribute("role","img");return n};
 if(!state.additions.length&&!state.deductions.length)return;
 for(const {kind,index:i,row} of otherShapeCards(state,selected)){
   const card=button("",()=>chooseShape(row,true));card.className="additional-model";card.classList.toggle("main-shape-card",kind==="main");const label=shapeLabel(kind,i,row);card.setAttribute("aria-label","Zobrazit a upravit: "+label);
   const title=el("span",label);title.className="model-card-title";card.append(title);const model=svg(),note=el("span"),extras=el("div"),section=svg();note.className="model-card-note";model.setAttribute("aria-label",label);section.setAttribute("viewBox","0 0 420 205");card.append(model);host.append(card);
   const preview={main:row,deductions:[],reserve:"0",printExact:kind==="deductions"&&(()=>{try{measure(row,mode,{allowZero:true});return true}catch{return false}})()};
   try{if(SHAPES[row.shape].mode==="earth"){drawEarth(model,section,note,extras,preview);card.append(section)}else drawGeometry(model,note,preview,SHAPES[row.shape].mode,extras)}catch{note.textContent="Doplňte platné rozměry."}
   // Isolate generated SVG ids and local references between renderers.
   for(const [j,s] of [model,section].entries()){const ids=new Map(Array.from(s.querySelectorAll("[id]"),n=>[n.id,kind+i+"-"+j+"-"+n.id]));for(const n of [s,...s.querySelectorAll("*")])for(const a of Array.from(n.attributes)){let v=a.value;if(a.name==="id"&&ids.has(v))v=ids.get(v);v=v.replace(/url\(#([^\)]+)\)/g,(m,k)=>ids.has(k)?"url(#"+ids.get(k)+")":m);if((a.name==="href"||a.name==="xlink:href")&&ids.has(v.slice(1)))v="#"+ids.get(v.slice(1));if(v!==a.value)n.setAttribute(a.name,v)}}
   const amount=el("span",shapeAmount(kind,row));amount.className="model-card-value";card.append(amount);
 }
}
function update(){$("storeCalculation").disabled=true;const active=locateShape(state,selected);selected=active.row;const previewMode=SHAPES[active.row.shape].mode,panel=$("geometry").closest("section"),earth=previewMode==="earth";panel.hidden=false;panel.classList.toggle("earth-mode",earth);$("earthSectionWrap").hidden=!earth;$("earthLegend").hidden=!earth;$("earthHelp").hidden=!earth;$("geometryLegend").hidden=earth;$("geometryHelp").hidden=earth;$("editorTitle").textContent=shapeLabel(active.kind,active.index,active.row);$("geometryTitle").textContent=shapeLabel(active.kind,active.index,active.row);$("mainViewport").classList.toggle("main-shape-view",active.kind==="main");$("earthSectionTitle").textContent=active.row.shape==="variableTrench"?"Podélný řez":"Příčný řez";const proportional=usesProportionalCut(state.main.shape),combined=state.additions.length>0||active.kind!=="main";$("geometryLegend").hidden=earth||combined;$("earthLegend").hidden=!earth||combined;const previewState=active.kind==="main"&&!state.additions.length?state:{main:active.row,deductions:[],reserve:"0",printExact:active.kind==="deductions"&&(()=>{try{measure(active.row,mode,{allowZero:true});return true}catch{return false}})()};$("geometryHelp").textContent=proportional?"Průhledná výseč představuje podíl součtu odečtů na hrubé hodnotě, nikoli skutečnou polohu. Rezerva nemění geometrii.":"Náhled sčítá délkové rozměry podle os a zmenšuje je nezávisle. Průhledný obrys ukazuje původní tvar. Zobrazený rozdíl není matematickým součtem odečtů. Rezerva nemění geometrii.";$("earthHelp").textContent=proportional?"Odečty jsou schematicky zobrazeny podílem délky. Nejde o jejich skutečnou polohu ani posouzení bezpečnosti výkopu.":"Násyp se schematicky zmenšuje po odpovídajících rozměrech; zobrazený rozdíl není matematickým součtem odečtů.";try{if(earth){drawEarth($("geometry"),$("earthSection"),$("geometryNote"),$("geometryExtras"),previewState)}else{drawGeometry($("geometry"),$("geometryNote"),previewState,previewMode,$("geometryExtras"))}}catch{$("geometry").replaceChildren();$("earthSection").replaceChildren();$("geometryExtras").replaceChildren();$("geometryNote").textContent="Doplňte platné rozměry."}renderShapeList();renderAdditionalModels();$("otherShapes").hidden=!state.additions.length&&!state.deductions.length;
 if(combined){if($("geometryNote").textContent!=="Doplňte platné rozměry.")$("geometryNote").textContent="";$(earth?"earthHelp":"geometryHelp").textContent="Samostatné modely · případné překryvy zohledněte ručně."}$("additionCount").textContent="("+state.additions.length+")";const rawReserve=state.reserve.trim();const sliderValue=/^\d+(?:,\d+)?$/.test(rawReserve)?Number(rawReserve.replace(",",".")):NaN;const slider=$("reserveSlider");slider.value=String(Number.isFinite(sliderValue)?Math.min(30,Math.max(0,Math.round(sliderValue/5)*5)):0);slider.setAttribute("aria-valuetext",slider.value+" %");$("reserveHint").textContent=Number.isFinite(sliderValue)&&sliderValue!==Number(slider.value)?"Ruční hodnota: "+state.reserve+" %. Posuvník zobrazuje nejbližší krok.":"Libovolnou nezápornou hodnotu lze zadat ručně.";const u=mode==="area"?"m²":"m³";$("deductionCount").textContent="("+state.deductions.length+")";
 $("breakdown").replaceChildren();$("formula").replaceChildren();$("error").textContent="";$("notice").textContent="";result=null;$("copy").disabled=true;$("total").textContent="—";
 try{const x=calculate(state.main,state.deductions,mode,state.reserve,state.additions);const line=(name,v)=>{const d=el("div");d.className="line";d.append(el("span",name),el("strong",format(v)+" "+u));$("breakdown").append(d)};line("Hrubá hodnota",x.gross.total);line("Odečty",-x.deducted);line("Čistá hodnota",x.net);line("Dílčí rezervy",x.localReserve);line("Celková rezerva",x.globalReserve);if(x.localReserve>0&&x.globalReserve>0) $("notice").textContent="Dílčí a celková rezerva se kumulují." ;$("total").textContent=format(x.total)+" "+u;const f=format,dim=v=>v.toLocaleString("cs-CZ",{useGrouping:false,maximumSignificantDigits:15});const step=(label,formula)=>{const p=el("p");p.append(el("strong",label),el("br"),document.createTextNode(formula));$("formula").append(p)};const all=[x.primary,...x.added,...x.rows],sources=[state.main,...state.additions,...state.deductions];all.forEach((r,i)=>{const source=sources[i];const shape=SHAPES[source.shape];const values=Object.fromEntries(shape.fields.map((k,j)=>[k,dim(r.values[j])]));const expr=r.formula.replace(/[a-zA-Z]/g,k=>values[k]??k);const conversion=shape.fields.map((k,j)=>{const v=source.values[k];return v.unit==="m"?"":k+": "+v.raw+" "+v.unit+" = "+dim(r.values[j])+" m"}).filter(Boolean).join("; ");step(shapeLabel(i===0?"main":i<=x.added.length?"additions":"deductions",i===0?null:i<=x.added.length?i-1:i-x.added.length-1,source),(conversion?conversion+"; ":"")+r.formula+" = "+expr+" ≈ "+f(r.single)+" "+u+(r.count!==1?"; "+f(r.single)+" × "+r.count+" ≈ "+f(r.total)+" "+u:"")+(source.localReserveEnabled===true&&i<=x.added.length?"; dílčí rezerva "+source.localReserve+" %: "+f(r.total)+" × "+source.localReserve+" / 100 ≈ "+f(r.localReserve)+" "+u+"; včetně dílčí rezervy ≈ "+f(r.total+r.localReserve)+" "+u:""))});if(x.added.length)step("Součet přičtených tvarů",[x.primary,...x.added].map(r=>f(r.total)).join(" + ")+" ≈ "+f(x.gross.total)+" "+u);if(x.rows.length)step("Součet odečtů",x.rows.map(r=>f(r.total)).join(" + ")+" ≈ "+f(x.deducted)+" "+u);step("Čistá hodnota",f(x.gross.total)+" − "+f(x.deducted)+" ≈ "+f(x.net)+" "+u);if(x.localReserve>0)step("Dílčí rezervy",f(x.net)+" + "+f(x.localReserve)+" ≈ "+f(x.reserveBase)+" "+u);step("Celková hodnota včetně rezervy",f(x.reserveBase)+" × (1 + "+state.reserve+" / 100) ≈ "+f(x.total)+" "+u);result="BuildIQ · "+(mode==="area"?"Plocha":mode==="earth"?"Zemní práce":"Objem")+"\nHrubá hodnota: "+format(x.gross.total)+" "+u+"\nOdečty: "+format(x.deducted)+" "+u+"\nČistá hodnota: "+format(x.net)+" "+u+"\nDílčí rezervy: "+format(x.localReserve)+" "+u+"\nCelková rezerva: "+format(x.globalReserve)+" "+u+"\nCelkem: "+format(x.total)+" "+u;$("copy").disabled=false;$("storeCalculation").disabled=false}catch(e){$("error").textContent=e instanceof RangeError?e.message:"Doplňte platné rozměry."}}
document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;saved.mode=mode;state=saved[mode];selected=state.main;visibleShapeGroup="additions";render()});function addItem(kind){const name=nextShapeName(kind,state[kind]),row={...fresh(mode),name,defaultName:name};state[kind].push(row);chooseShape(row,true)}
$("showAdditions").onclick=()=>showShapeGroup("additions");$("showDeductions").onclick=()=>showShapeGroup("deductions");$("addShape").onclick=()=>addItem("additions");$("add").onclick=()=>addItem("deductions");$("reserve").oninput=()=>{state.reserve=$("reserve").value;update()};$("reserveSlider").oninput=()=>{state.reserve=$("reserveSlider").value;$("reserve").value=state.reserve;update()};$("reset").onclick=()=>{if(confirm("Vymazat tento výpočet?")){state=saved[mode]=blank(mode);selected=state.main;visibleShapeGroup="additions";render()}};$("copy").onclick=async()=>{if(!result)return;try{await navigator.clipboard.writeText(result);$("notice").textContent="Výsledek zkopírován."}catch{$("notice").textContent="Kopírování není dostupné."}};$("theme").onclick=()=>{const on=document.documentElement.classList.toggle("dark");try{localStorage.setItem("buildiq-testing-theme",on?"dark":"light")}catch{}};render();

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
 try{
  const steps=Array.from($("formula").children,p=>({label:p.querySelector("strong")?.textContent||"",formula:p.lastChild?.textContent||""}));
  const namedState={...state,additions:state.additions.map((row,i)=>({...row,name:shapeDisplayName("additions",i,row)})),deductions:state.deductions.map((row,i)=>({...row,name:shapeDisplayName("deductions",i,row)}))};
  const snapshot=buildSignatureSnapshot(namedState,mode,steps,"biq-snapshot-"+(++snapshotSerial)+"-");
  worksheet.add({name:$("calculationName").value.trim()||SHAPES[state.main.shape].label,date:new Date().toLocaleString("cs-CZ"),...snapshot});
 }catch(e){$("notice").textContent="Výpočtový list se nepodařilo vytvořit: "+e.message;return}
 $("calculationName").value="";renderWorksheet();$("notice").textContent="Výpočet přidán do dočasného listu.";
};
$("clearWorksheet").onclick=()=>{if(confirm("Vymazat celý dočasný list?")){worksheet.clear();renderWorksheet()}};
function preparePrint(){renderSignature($("printWorksheet"),worksheet.list(),"0.0.034tst",new Date().toLocaleDateString("cs-CZ"))}
$("exportWorksheet").onclick=()=>{if(!worksheet.list().length)return;preparePrint();window.print()};
window.addEventListener("afterprint",()=>$("printWorksheet").replaceChildren());
function resetSession(){saved=defaults();mode=saved.mode;state=saved[mode];selected=state.main;visibleShapeGroup="additions";worksheet.clear();snapshotSerial=0;$("calculationName").value="";$("printWorksheet").replaceChildren();renderWorksheet();render()}
window.addEventListener("pagehide",resetSession);
window.addEventListener("pageshow",e=>{if(e.persisted)resetSession()});
renderWorksheet();
