// Opt-in same-origin browser smoke tests. No network writes, CI or automatic printing.
const $=id=>document.getElementById(id);
let log=[],running=false,passed=0,failed=0;
function say(s){log.push(s);$("log").textContent=log.join("\n")}
function check(label,fn){try{if(!fn())throw Error("očekávání nesplněno");passed++;say("OK  "+label)}catch(e){failed++;say("NOK "+label+" — "+e.message)}}
function requireValue(value,label){if(!value)throw Error("Nenalezeno: "+label);return value}
function waitFrame(width){
 return new Promise((resolve,reject)=>{
  const frame=document.createElement("iframe");frame.title="K01 "+width+" px";frame.width=String(width);frame.style.width=width+"px";
  const timer=setTimeout(()=>reject(Error("Načtení kalkulačky překročilo 15 s")),15000);
  frame.addEventListener("load",()=>{clearTimeout(timer);resolve(frame)},{once:true});
  frame.src="../kalkulacky/index.html?browser-test=1";$("stage").replaceChildren(frame);
 });
}
async function suite(width){
 const frame=await waitFrame(width),w=frame.contentWindow,d=frame.contentDocument;
 const q=s=>requireValue(d.querySelector(s),s),all=s=>Array.from(d.querySelectorAll(s));
 const text=s=>q(s).textContent.trim(),click=s=>q(s).click();
 const set=(n,v)=>{n.value=String(v);n.dispatchEvent(new w.Event("input",{bubbles:true}))};
 const dims=(...values)=>{const a=all("#main .field input");if(a.length!==values.length)throw Error("Nesprávný počet rozměrů");a.forEach((n,i)=>set(n,values[i]))};
 const btn=label=>requireValue(all("#main button").find(b=>b.textContent===label),label);
 const reserveCheck=()=>requireValue(all("#main label").find(l=>l.textContent.includes("Použít dílčí rezervu"))?.querySelector("input"),"dílčí rezerva");
 const row=i=>requireValue(all("#shapeList .shape-list-row")[i],"řádek "+i);
 const total=expected=>text("#total")===expected;
 say("\nRámec "+width+" px / skutečný viewport "+w.innerWidth+" px");
 check("verze a načtení editoru",()=>text(".preview-ribbon").includes("0.0.034tst")&&all("#main .field input").length===3);
 check("viewport odpovídá zadané šířce",()=>Math.abs(w.innerWidth-width)<=2);
 check("bez vodorovného přetečení stránky",()=>d.documentElement.scrollWidth<=d.documentElement.clientWidth+2);
 check("prázdný výpočet nelze uložit",()=>q("#storeCalculation").disabled);
 const visible=s=>w.getComputedStyle(q(s)).display!=="none";const mobile=width<780;
 check("hlavní tvar samostatně a nulové počty",()=>all("#mainShapeList .shape-list-row").length===1&&text("#showAdditions")==="Přípočty (0)"&&text("#showDeductions")==="Odečty (0)");
 check("výchozí skupina a desktopové sloupce",()=>q("#shapeList").dataset.group==="additions"&&visible(".shape-group[data-kind=additions]")&&visible(".shape-group[data-kind=deductions]")===!mobile&&visible(".shape-group-tabs")===mobile);
 dims("10","2","1");
 check("hlavní kvádr 20 m³",()=>total("20,00 m³"));
 check("živý geometrický model",()=>all("#geometry path,#geometry polygon").length>0);
 reserveCheck().click();
 set(q("#main input[type=range]"),10);
 check("dílčí rezerva 10 %",()=>total("22,00 m³")&&row(0).textContent.includes("22,00 m³"));
 click("#addShape");dims("10","1","1");
 check("přičtený tvar a jediný aktivní editor",()=>total("32,00 m³")&&all("#shapeList [aria-current=true]").length===1&&row(1).getAttribute("aria-current")==="true");
 click("#add");dims("0,1","0,1","0,2");
 check("malý odečet 0,002 m³ v seznamu",()=>row(2).textContent.includes("0,002 m³"));
 check("počty, znaménka a automatické přepnutí",()=>text("#showAdditions")==="Přípočty (1)"&&text("#showDeductions")==="Odečty (1)"&&q("#shapeList").dataset.group==="deductions"&&row(1).querySelector(".shape-list-sign").textContent==="+"&&row(2).querySelector(".shape-list-sign").textContent==="−"&&visible(".shape-group[data-kind=additions]")===!mobile);
 if(mobile){const before=text("#total");click("#showAdditions");check("mobilní záložka nemění editor ani výsledek",()=>visible(".shape-group[data-kind=additions]")&&!visible(".shape-group[data-kind=deductions]")&&row(2).getAttribute("aria-current")==="true"&&text("#total")===before);click("#showDeductions")}
 check("odečet bez možnosti dílčí rezervy",()=>!all("#main label").some(l=>l.textContent.includes("Použít dílčí rezervu")));
 row(0).click();
 check("výběr hlavního tvaru zachová rezervu i rozměry",()=>reserveCheck().checked&&q("#main .field input").value==="10");
 check("grafická karta malého odečtu",()=>all("#additionalModels .model-card-value").some(n=>n.textContent.includes("0,002 m³")));
 set(q("#reserveSlider"),5);
 check("kumulace rezerv a výsledek",()=>total("33,60 m³")&&text("#notice").includes("kumulují"));
 set(q("#calculationName"),"K01 test A");click("#storeCalculation");
 check("uložení do výpočtového listu",()=>all("#worksheetRows .worksheet-row").length===1&&!q("#exportWorksheet").disabled);
 row(2).click();dims("2","1","1");
 check("větší odečet a globální rezerva",()=>total("31,50 m³"));
 btn("Duplikovat").click();
 check("duplikace odečtu",()=>all("#shapeList .shape-list-row").length===4&&total("29,40 m³"));
 btn("Odstranit").click();
 check("odstranění odečtu",()=>all("#shapeList .shape-list-row").length===3&&total("31,50 m³"));
 check("hlavní tvar nemá tlačítko odebrání",()=>all("#mainShapeList .shape-list-remove").length===0);
 click("#add");dims("1","1","1");
 click("#deductionShapeList .shape-list-item:last-child .shape-list-remove");
 check("odebrání aktivního odečtu z přehledu",()=>total("31,50 m³")&&text("#showDeductions")==="Odečty (1)"&&row(0).getAttribute("aria-current")==="true"&&d.activeElement===row(2));
 click("#addShape");dims("1","1","1");row(0).click();
 click("#additionShapeList .shape-list-item:last-child .shape-list-remove");
 check("odebrání neaktivního přípočtu z přehledu",()=>total("31,50 m³")&&text("#showAdditions")==="Přípočty (1)"&&row(0).getAttribute("aria-current")==="true"&&row(1).textContent.includes("10,00 m³"));
 set(q("#calculationName"),"K01 test B");click("#storeCalculation");
 check("dva nezávislé uložené výpočty",()=>all("#worksheetRows .worksheet-row").length===2&&text("#worksheetRows").includes("33,60 m³")&&text("#worksheetRows").includes("31,50 m³"));
 let called=false;const originalPrint=w.print;
 try{w.print=()=>{called=true};click("#exportWorksheet");
 check("příprava tiskového dokumentu bez dialogu",()=>called&&all("#printWorksheet .signature-sheet").length===2);
 check("PDF data: malý odečet, obě rezervy, dvě hodnoty",()=>{const t=text("#printWorksheet");return ["0,002 m³","Dílčí rezervy","Celková rezerva","33,60 m³","31,50 m³"].every(x=>t.includes(x))});
 check("PDF obsahuje samostatné SVG položek",()=>all("#printWorksheet .signature-item svg").length>=6);
 }finally{w.print=originalPrint;w.dispatchEvent(new w.Event("afterprint"))}
 click('[data-mode="area"]');dims("4","3");
 check("přepnutí na plochu",()=>total("12,00 m²"));
 click('[data-mode="earth"]');dims("10","2","3");
 check("zemní práce a technický řez",()=>total("60,00 m³")&&!q("#earthSectionWrap").hidden&&all("#earthSection polygon").length>0);
 click('[data-mode="volume"]');
 check("návrat do objemu bez ztráty vstupů",()=>total("31,50 m³"));
 const dark=d.documentElement.classList.contains("dark");click("#theme");
 check("změna motivu bez ztráty výpočtu",()=>d.documentElement.classList.contains("dark")!==dark&&total("31,50 m³"));click("#theme");
 check("po naplnění editoru bez vodorovného přetečení",()=>d.documentElement.scrollWidth<=d.documentElement.clientWidth+2);
}
$("run").onclick=async()=>{
 if(running)return;running=true;$("run").disabled=true;$("copy").disabled=true;log=[];passed=failed=0;
 let theme=null,themeRead=false;try{theme=localStorage.getItem("buildiq-testing-theme");themeRead=true}catch{}
 say("K01 · "+new Date().toISOString()+" · "+navigator.userAgent);
 try{for(const width of [1280,390]){try{await suite(width)}catch(e){failed++;say("NOK rámec "+width+": "+e.message)}}}
 finally{if(themeRead)try{if(theme===null)localStorage.removeItem("buildiq-testing-theme");else localStorage.setItem("buildiq-testing-theme",theme)}catch{}$("stage").replaceChildren();say("\nVýsledek: "+passed+" OK / "+failed+" NOK. Skutečný PDF tisk, ovládání dotykem a kopírování aplikace nejsou tímto testem ověřeny.");$("run").disabled=false;$("copy").disabled=false;running=false}
};
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText(log.join("\n"))}catch{say("Kopírování nedostupné — označ protokol ručně.")}};
