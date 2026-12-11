import {decimal,measure,positive} from "./core.mjs";
export const SURFACE_LABELS={a1:"Podélná strana 1 (a × h)",a2:"Podélná strana 2 (a × h)",b1:"Čelo 1 (b × h)",b2:"Čelo 2 (b × h)",top:"Horní plocha",bottom:"Spodní plocha",side:"Plášť"};
export function surfaceFaces(shape){return ["cube","cuboid"].includes(shape)?["a1","a2","b1","b2","top","bottom"]:shape==="cylinder"?["side","top","bottom"]:shape==="cone"?["side","bottom"]:[]}
export function surfaceQuantity(row,faces,adjustment="0"){
 const allowed=surfaceFaces(row.shape);if(!allowed.length||!Array.isArray(faces)||new Set(faces).size!==faces.length||faces.some(k=>!allowed.includes(k)))throw new RangeError("Neplatný výběr povrchů.");
 const m=measure(row,"volume"),[a,b,h]=m.values;let data;
 if(row.shape==="cube"||row.shape==="cuboid"){const w=row.shape==="cube"?a:b,z=row.shape==="cube"?a:h;data={a1:[a*z,"a × h"],a2:[a*z,"a × h"],b1:[w*z,"b × h"],b2:[w*z,"b × h"],top:[a*w,"a × b"],bottom:[a*w,"a × b"]};if(row.shape==="cube")for(const k of Object.keys(data))data[k][1]="a²";}
 else{const d=a,z=b,r=d/2,base=Math.PI*r*r;data={side:row.shape==="cone"?[Math.PI*r*Math.hypot(r,z),"π × r × √(r² + h²)"]:[Math.PI*d*z,"π × d × h"],top:[base,"π × d² / 4"],bottom:[base,"π × d² / 4"]}}
 const rows=faces.map(k=>({face:k,label:SURFACE_LABELS[k],single:positive(data[k][0]),formula:data[k][1],total:positive(data[k][0]*m.count)}));const gross=rows.reduce((s,x)=>s+x.total,0),deducted=decimal(adjustment,{allowZero:true});if(!Number.isFinite(gross)||deducted>gross)throw new RangeError("Odečet povrchu překračuje vybrané plochy.");return {rows,gross,deducted,total:gross-deducted,count:m.count};
}
