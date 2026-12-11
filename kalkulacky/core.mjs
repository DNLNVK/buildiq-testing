// BuildIQ K01.1 — pure geometry input and unit primitives.
export const LENGTH_UNITS=Object.freeze({mm:0.001,cm:0.01,m:1});
export function decimal(raw,{allowZero=false,integer=false}={}){
 if(typeof raw!=="string"||!/^\d+(?:,\d+)?$/.test(raw.trim())) throw new RangeError("Zadejte číslo s desetinnou čárkou, bez oddělovačů tisíců.");
 const n=Number(raw.trim().replace(",","."));
 if(!Number.isFinite(n)||(!allowZero&&n<=0)||(integer&&(!Number.isSafeInteger(n)||raw.includes(",")))) throw new RangeError("Hodnota je mimo povolený rozsah.");
 return n;
}
export function metres(raw,unit){if(!Object.hasOwn(LENGTH_UNITS,unit))throw new RangeError("Neznámá jednotka.");return positive(decimal(raw)*LENGTH_UNITS[unit]);}
export function positive(n){if(!Number.isFinite(n)||n<=0)throw new RangeError("Rozměr nebo výsledek je mimo povolený rozsah.");return n;}
export function rectangle(a,b){positive(a);positive(b);return {area:positive(a*b),perimeter:positive(2*(a+b))};}
export function cuboid(a,b,h){positive(h);const {area}=rectangle(a,b);return {volume:positive(area*h),surface:positive(2*(area+a*h+b*h))};}
export function withReserve(net,percent){if(!Number.isFinite(net)||net<0||!Number.isFinite(percent)||percent<0)throw new RangeError("Neplatný objem nebo rezerva.");const result=net*(1+percent/100);if(!Number.isFinite(result))throw new RangeError("Výsledek je mimo rozsah.");return result;}
export function formatDimension(n){if(!Number.isFinite(n))throw new RangeError("Neplatný výsledek.");if(n!==0&&Math.abs(n)<0.000001)return n.toExponential(6).replace(".",",");return new Intl.NumberFormat("cs-CZ",{maximumFractionDigits:6}).format(n);}

// Display quantities only; never round the arithmetic or the input dimensions.
export function format(n){if(!Number.isFinite(n))throw new RangeError("Neplatný výsledek.");if(n!==0&&Math.abs(n)<0.005){if(Math.abs(n)<0.000001)return n.toExponential(2).replace(".",",");return new Intl.NumberFormat("cs-CZ",{maximumSignificantDigits:3,useGrouping:false}).format(n);}return new Intl.NumberFormat("cs-CZ",{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:false}).format(Object.is(n,-0)?0:n);}
export const SHAPES=Object.freeze({
 rectangle:{label:"Obdélník",mode:"area",fields:["a","b"],formula:"a × b",calc:([a,b])=>a*b},
 square:{label:"Čtverec",mode:"area",fields:["a"],formula:"a²",calc:([a])=>a*a},
 triangle:{label:"Trojúhelník",mode:"area",fields:["a","h"],formula:"a × h / 2",calc:([a,h])=>a*h/2},
 circle:{label:"Kruh",mode:"area",fields:["d"],formula:"π × d² / 4",calc:([d])=>Math.PI*d*d/4},
 trapezoid:{label:"Lichoběžník",mode:"area",fields:["a","b","h"],formula:"(a + b) × h / 2",calc:([a,b,h])=>(a+b)*h/2},
 ring:{label:"Mezikruží",mode:"area",fields:["D","d"],formula:"π × (D² − d²) / 4",calc:([D,d])=>{if(d>=D)throw new RangeError("Vnitřní průměr musí být menší než vnější.");return Math.PI*(D-d)*(D+d)/4}},
 cuboid:{label:"Kvádr",mode:"volume",fields:["a","b","h"],formula:"a × b × h",calc:([a,b,h])=>a*b*h},
 cube:{label:"Krychle",mode:"volume",fields:["a"],formula:"a³",calc:([a])=>a*a*a},
 cylinder:{label:"Válec",mode:"volume",fields:["d","h"],formula:"π × d² × h / 4",calc:([d,h])=>Math.PI*d*d*h/4},
 cone:{label:"Kužel",mode:"volume",fields:["d","h"],formula:"π × d² × h / 12",calc:([d,h])=>Math.PI*d*d*h/12},
 trench:{label:"Rýha – svislé stěny",mode:"earth",fields:["l","b","h"],formula:"l × b × h",calc:([l,b,h])=>l*b*h},
 slopeTrench:{label:"Rýha – svahované stěny",mode:"earth",fields:["l","b","B","h"],formula:"l × (b + B) × h / 2",calc:([l,b,B,h])=>{if(B<b)throw new RangeError("Horní šířka nesmí být menší než šířka dna.");return l*(b+B)*h/2}},
 pit:{label:"Stavební jáma – obdélníková",mode:"earth",fields:["a","b","A","B","h"],formula:"h × (2 × a × b + a × B + A × b + 2 × A × B) / 6",calc:([a,b,A,B,h])=>{if(A<a||B<b)throw new RangeError("Horní rozměry nesmí být menší než rozměry dna.");return h*(2*a*b+a*B+A*b+2*A*B)/6}},
 variableTrench:{label:"Rýha – proměnná hloubka",mode:"earth",fields:["l","b","h","H"],formula:"l × b × (h + H) / 2",calc:([l,b,h,H])=>l*b*(h+H)/2},
 steppedTrench:{label:"Rýha – jeden stupeň",mode:"earth",fields:["l","b","B","h","H"],formula:"l × (b × h + B × H)",calc:([l,b,B,h,H])=>{if(B<b)throw new RangeError("Šířka horního stupně nesmí být menší než šířka dna.");return l*(b*h+B*H)}},
 embankment:{label:"Násyp – konstantní průřez",mode:"earth",fields:["l","b","B","h"],formula:"l × (b + B) × h / 2",calc:([l,b,B,h])=>{if(B<b)throw new RangeError("Šířka základny nesmí být menší než šířka koruny.");return l*(b+B)*h/2}}
});
export function measure(row,mode,{allowZero=false}={}){
 const s=Object.hasOwn(SHAPES,row.shape)?SHAPES[row.shape]:null;
 if(!s||(s.mode!==mode&&!(mode==="earth"&&s.mode==="volume")))throw new RangeError("Neplatný tvar.");
 const values=s.fields.map(k=>{
  const {raw,unit}=row.values?.[k]??{};
  if(allowZero&&decimal(raw,{allowZero:true})===0){
   if(!Object.hasOwn(LENGTH_UNITS,unit))throw new RangeError("Neznámá jednotka.");
   return 0;
  }
  return metres(raw,unit);
 });
 const value=s.calc(values);
 const single=allowZero&&value===0&&values.includes(0)?0:positive(value);
 const count=decimal(row.count,{integer:true});
 return {single,count,total:single===0?0:positive(single*count),formula:s.formula,values};
}
export function calculate(main, deductions, mode, reserve="0", additions=[]){
 const positiveRow=row=>{const r=measure(row,mode);const reservePercent=row.localReserveEnabled===true?decimal(row.localReserve??"0",{allowZero:true}):0;const localReserve=withReserve(r.total,reservePercent)-r.total;return {...r,reservePercent,localReserve};};
 const primary=positiveRow(main), added=additions.map(positiveRow);
 const gross={...primary,total:positive(primary.total+added.reduce((s,r)=>s+r.total,0))};
 const rows=deductions.map(row=>measure(row,mode,{allowZero:true}));
 let deducted=rows.reduce((sum,row)=>sum+row.total,0);
 // Allow only a few floating-point ULPs at the scale of the actual quantities.
 if(!Number.isFinite(deducted))throw new RangeError("Součet odečtů je mimo rozsah.");
 if(deducted>gross.total){const excess=deducted-gross.total;const tolerance=4*Number.EPSILON*Math.max(gross.total,deducted);if(excess>tolerance)throw new RangeError("Součet odečtů nesmí překročit hrubou hodnotu.");deducted=gross.total;}
 const net=gross.total-deducted;
 const localReserve= [primary,...added].reduce((sum,r)=>sum+r.localReserve,0);
 const reserveBase=net+localReserve;
 const total=withReserve(reserveBase,decimal(reserve,{allowZero:true}));
 return {gross,primary,added,rows,deducted,net,localReserve,reserveBase,globalReserve:total-reserveBase,total};
}
