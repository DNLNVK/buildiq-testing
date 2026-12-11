import {SHAPES,metres,measure,formatDimension,decimal} from "./core.mjs?v=0.0.024tst";

// UI-GEO-01: numerical defaults are for drawing only, never for calculate().
export const PREVIEW_DEFAULTS=Object.freeze({
 rectangle:[10,10],square:[10],triangle:[10,10],trapezoid:[10,6,10],circle:[10],ring:[10,5],
 cuboid:[10,10,10],cube:[10],cylinder:[10,10],cone:[10,10],
 trench:[10,10,10],slopeTrench:[10,6,10,10],pit:[6,6,10,10,10],
 variableTrench:[10,10,6,10],steppedTrench:[10,6,10,5,5],embankment:[10,6,10,10]
});
export function createPreview(row,mode,{printExact=false}={}){
 const shape=SHAPES[row.shape],keys=shape.fields;
 const dimensions={},entered={},invalid=[],adjusted=[];
 const exact=printExact?measure(row,mode,{allowZero:true}):null;
 for(const [i,k] of keys.entries()){
  const field=row.values?.[k];
  try{const n=exact?exact.values[i]:metres(field.raw,field.unit);dimensions[k]=n;entered[k]=n}
  catch{dimensions[k]=PREVIEW_DEFAULTS[row.shape][i];if(field?.raw?.trim())invalid.push(k)}
 }
 // Preserve supplied values when only one member of a constrained pair is entered.
 // For conflicting supplied values draw a safe approximation and flag it explicitly.
 const owns=k=>Object.hasOwn(entered,k);
 function relation(large,small,strict=false){
  const valid=strict?dimensions[large]>dimensions[small]:dimensions[large]>=dimensions[small];
  if(valid)return;
  if(!owns(large)){
   const n=dimensions[small]*1.5;
   if(Number.isFinite(n)&&n>dimensions[small]){dimensions[large]=n;return}
  }
  if(!owns(small)){dimensions[small]=dimensions[large]*.6||dimensions[large];return}
  adjusted.push(small);dimensions[small]=dimensions[large]*.6||dimensions[large];
 }
 if(row.shape==="ring")relation("D","d",true);
 if(["slopeTrench","steppedTrench","embankment","pit"].includes(row.shape))relation("B","b");
 if(row.shape==="pit")relation("A","a");
 let actual=null,count=null;
 try{actual=exact||measure(row,mode)}catch{}
 try{count=decimal(row.count,{integer:true})}catch{}
 const missing=keys.filter(k=>!owns(k));
 const complete=actual!==null;
 const label=k=>owns(k)?k+" = "+formatDimension(entered[k])+" m":k;
 const style=t=>{
  const k=keys.find(k=>t===label(k));
  return k?{"data-dimension":k,fill:owns(k)?"var(--primary)":"var(--quiet)"}:{};
 };
 const notice=complete?"":(adjusted.length?"Neslučitelné rozměry: zobrazen bezpečný schematický tvar. Opravte vstupy. ":
 invalid.length?"Neplatný rozměr ("+invalid.join(", ")+"): v náhledu použit pomocný rozměr. ":
 missing.length?"Výchozí náhled: nezadané rozměry jsou pouze pomocné, do výpočtu nevstupují. ":"Doplňte platný počet kusů nebo rozměry. ");
 return {values:keys.map(k=>dimensions[k]),entered,keys,missing,adjusted,invalid,complete,actual,count,label,style,notice};
}
