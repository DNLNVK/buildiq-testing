import {decimal,metres,positive,withReserve,measure} from "./core.mjs";
// Geometrical quantities only; no structural design or construction-method assumptions.
const rectangular={fields:["a","b","h"],faces:["a1","a2","b1","b2","top","bottom"]};
const circular={fields:["d","h"],faces:["side","top","bottom"]};
export const CONCRETE_TYPES=Object.freeze({
 strip:{label:"Základový pas",...rectangular},footing:{label:"Základová patka",...rectangular},foundationSlab:{label:"Základová deska",...rectangular},wall:{label:"Stěna",...rectangular},column:{label:"Obdélníkový sloup",...rectangular},roundColumn:{label:"Kruhový sloup",...circular},beam:{label:"Průvlak",...rectangular},slab:{label:"Stropní deska",...rectangular},pile:{label:"Kruhová pilota",fields:["d","h"],faces:[]}
});
export function concreteQuantity({type,values,count="1",deductions=[],reserve="0",faces=[],formworkAdjustment="0"}){
 if(!Object.hasOwn(CONCRETE_TYPES,type))throw new RangeError("Neznámá konstrukce.");
 const spec=CONCRETE_TYPES[type],dims=Object.fromEntries(spec.fields.map(k=>[k,metres(values[k]?.raw,values[k]?.unit)])),n=decimal(count,{integer:true});
 const {a,b,h,d}=dims,round=Object.hasOwn(dims,"d");
 const single=positive(round?Math.PI*d*d*h/4:a*b*h),gross=positive(single*n);
 const cuts=deductions.map(row=>measure(row,"volume",{allowZero:true}));
 const deducted=cuts.reduce((s,x)=>s+x.total,0);
 if(!Number.isFinite(deducted)||deducted>gross)throw new RangeError("Odečty překračují hrubý objem.");
 const net=gross-deducted,percent=decimal(reserve,{allowZero:true}),total=withReserve(net,percent);
 if(!Array.isArray(faces)||new Set(faces).size!==faces.length||faces.some(k=>!spec.faces.includes(k)))throw new RangeError("Neplatný výběr bedněných ploch.");
 const areas=round?{side:Math.PI*d*h,top:Math.PI*d*d/4,bottom:Math.PI*d*d/4}:{a1:a*h,a2:a*h,b1:b*h,b2:b*h,top:a*b,bottom:a*b};
 const formworkRows=faces.map(k=>({face:k,single:positive(areas[k]),total:positive(areas[k]*n)}));
 const formworkGross=formworkRows.reduce((s,x)=>s+x.total,0),adjustment=decimal(formworkAdjustment,{allowZero:true});
 if(!Number.isFinite(formworkGross)||adjustment>formworkGross)throw new RangeError("Odečet bednění překračuje vybrané plochy.");
 return {type,dims,count:n,single,gross,cuts,deducted,net,reserve:percent,total,formula:round?"π × d² × h / 4":"a × b × h",formwork:type==="pile"?null:{rows:formworkRows,gross:formworkGross,deducted:adjustment,total:formworkGross-adjustment}};
}
