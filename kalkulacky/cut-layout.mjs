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
 default:throw new Error("Unknown shape");
 }
}
export function aggregateCuts(main,rows){
 const original=axes(main.shape,main.values),sum=Object.fromEntries(Object.keys(original).map(k=>[k,0])),unmatched=new Set();
 for(const row of rows){
  for(const [k,value] of Object.entries(axes(row.shape,row.values))){
   if(Object.hasOwn(sum,k))sum[k]+=value*row.count;
   else unmatched.add(k);
  }
 }
 const remaining=Object.fromEntries(Object.keys(original).map(k=>[k,Math.max(0,original[k]-sum[k])]));
 return {original,sum,remaining,unmatched:[...unmatched],clamped:Object.keys(original).filter(k=>sum[k]>original[k]),changed:Object.values(sum).some(x=>x>0)};
}
