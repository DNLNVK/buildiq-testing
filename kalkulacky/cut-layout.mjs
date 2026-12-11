function axes(shape,values){
 const [a,b,h]=values;
 switch(shape){
 case "cube":return {a,b:a,h:a};
 case "square":return {a,b:a};
 case "cuboid":return {a,b,h};
 case "rectangle":return {a,b};
 case "triangle":return {a,h:b};
 case "trapezoid":return {a,b,h};
 case "circle":return {d:a};
 case "cylinder":case "cone":return {d:a,h:b};
 case "ring":return {D:a,d:b};
 case "trench":return {l:a,b,h};
 case "slopeTrench":case "embankment":return {l:a,b,B:h,h:values[3]};
 case "variableTrench":return {l:a,b,h,H:values[3]};
 case "steppedTrench":return {l:a,b,B:h,h:values[3],H:values[4]};
 case "pit":return {a,b,A:h,B:values[3],h:values[4]};
 default:throw new Error("Unknown shape");
 }
}
export function aggregateCuts(main,rows){
 const original=axes(main.shape,main.values),sum=Object.fromEntries(Object.keys(original).map(k=>[k,0])),unmatched=new Set();
 for(const row of rows){
  for(const [axis,value] of Object.entries(axes(row.shape,row.values))){
   const k=main.shape==="embankment"&&axis==="a"?"l":axis;
   if(Object.hasOwn(sum,k))sum[k]+=value*row.count;
   else unmatched.add(k);
  }
 }
 const remaining=Object.fromEntries(Object.keys(original).map(k=>[k,Math.max(0,original[k]-sum[k])]));
 return {original,sum,remaining,unmatched:[...unmatched],clamped:Object.keys(original).filter(k=>sum[k]>original[k]),changed:Object.values(sum).some(x=>x>0)};
}

export function usesProportionalCut(shape){
 return ["circle","ring","cylinder","cone","trench","slopeTrench","pit","variableTrench","steppedTrench"].includes(shape);
}
export function deductionFraction(gross,deducted){
 return Number.isFinite(gross)&&gross>0&&Number.isFinite(deducted)&&deducted>0?Math.min(1,deducted/gross):0;
}
export function remainingArc(diameter,fraction){
 const f=Math.max(0,Math.min(1,fraction));
 if(f===1)return [];
 const start=-Math.PI/4+Math.PI*f,sweep=2*Math.PI*(1-f),steps=Math.max(2,Math.ceil(96*(1-f)));
 return Array.from({length:steps+1},(_,i)=>{const a=start+sweep*i/steps;return [diameter/2*Math.cos(a),diameter/2*Math.sin(a)]});
}
