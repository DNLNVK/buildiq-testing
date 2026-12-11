export function footprint(shape,v){
 const circle=d=>Array.from({length:96},(_,i)=>[d/2*Math.cos(i*Math.PI/48),d/2*Math.sin(i*Math.PI/48)]);
 const rect=(a,b)=>[[0,0],[a,0],[a,b],[0,b]];
 if(shape==="circle"||shape==="ring")return {outer:circle(v[0]),inner:shape==="ring"?circle(v[1]):[]};
 if(shape==="triangle")return {outer:[[0,0],[v[0],0],[v[0]/2,v[1]]],inner:[]};
 if(shape==="trapezoid")return {outer:[[0,0],[v[0],0],[(v[0]+v[1])/2,v[2]],[(v[0]-v[1])/2,v[2]]],inner:[]};
 return {outer:rect(v[0],shape==="square"||shape==="cube"?v[0]:v[1]),inner:[]};
}
export function planCuts(main,rows,mode,limit=20){
 // Every row is measured by core.mjs. Packing never changes the arithmetic.
 const dim=mode==="area"?2:3;
 const divisor=Math.max(...main.values);
 const shape=main.shape,v=main.values.map(x=>x/divisor);
 const compatible=mode==="area"||shape==="cuboid"||shape==="cube";
 const f=compatible?footprint(shape,v):null;
 const min=f?[0,1].map(k=>Math.min(...f.outer.map(p=>p[k]))):[];
 const max=f?[0,1].map(k=>Math.max(...f.outer.map(p=>p[k]))):[];
 if(dim===3&&compatible){min.push(0);max.push(shape==="cube"?v[0]:v[2])}
 const eps=1e-10;
 // Convex outer polygon; for an annulus, conservatively exclude its entire inner hole.
 function contained(lo,hi){
  if(dim===3||shape==="rectangle"||shape==="square")return true;
  const corners=[[lo[0],lo[1]],[hi[0],lo[1]],[hi[0],hi[1]],[lo[0],hi[1]]];
  for(const p of corners){for(let i=0;i<f.outer.length;i++){const a=f.outer[i],b=f.outer[(i+1)%f.outer.length];if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]) < -eps)return false}}
  if(shape==="ring"){const q=[Math.max(lo[0],Math.min(0,hi[0])),Math.max(lo[1],Math.min(0,hi[1]))];if(Math.hypot(...q)<v[1]/2+eps)return false}
  return true;
 }
 const free=compatible?[{lo:min.slice(),hi:max.slice()}]:[],placed=[],extra=[];
 const split=(box,cut)=>{
  // Split a free box into disjoint slabs surrounding the reserved bounding box.
  let lo=box.lo.slice(),hi=box.hi.slice();
  for(let k=0;k<dim;k++){
   if(cut.lo[k]-lo[k]>eps){const end=hi.slice();end[k]=cut.lo[k];free.push({lo:lo.slice(),hi:end})}
   if(hi[k]-cut.hi[k]>eps){const start=lo.slice();start[k]=cut.hi[k];free.push({lo:start,hi:hi.slice()})}
   lo[k]=cut.lo[k];hi[k]=cut.hi[k];
  }
 };
 for(const row of rows){
  let done=0;
  if(compatible&&(dim===2||row.shape==="cuboid"||row.shape==="cube")){
   const rv=row.values.map(x=>x/divisor),rf=footprint(row.shape,rv);
   const rmin=[0,1].map(k=>Math.min(...rf.outer.map(p=>p[k]))),rmax=[0,1].map(k=>Math.max(...rf.outer.map(p=>p[k])));
   const sizes=rmax.map((x,k)=>x-rmin[k]);if(dim===3)sizes.push(row.shape==="cube"?rv[0]:rv[2]);
   if(sizes.every(x=>Number.isFinite(x)&&x>eps)){
    for(let n=0;n<row.count&&placed.length<limit;n++){
     let selected=null;
     // Keep axes fixed: +a, -b, +h reference corner first. No silent rotation.
     free.sort((a,b)=>b.hi[0]-a.hi[0]||a.lo[1]-b.lo[1]||(dim===3?b.hi[2]-a.hi[2]:0));
     for(let i=0;i<free.length&&!selected;i++){
      const box=free[i];if(sizes.some((s,k)=>s>box.hi[k]-box.lo[k]+eps))continue;
      const pos=sizes.map((s,k)=>k===1?[box.lo[k],box.hi[k]-s,(box.lo[k]+box.hi[k]-s)/2]:[box.hi[k]-s,box.lo[k],(box.lo[k]+box.hi[k]-s)/2]);
      for(const x of pos[0]){for(const y of pos[1]){for(const z of dim===3?pos[2]:[0]){
       const lo=dim===3?[x,y,z]:[x,y],hi=lo.map((q,k)=>Math.min(box.hi[k],q+sizes[k]));
       if(contained(lo,hi)){selected={i,lo,hi};break}
      }if(selected)break}if(selected)break}
     }
     if(!selected)break;
     const box=free.splice(selected.i,1)[0];split(box,selected);
     const shift=p=>[p[0]-rmin[0]+selected.lo[0],p[1]-rmin[1]+selected.lo[1]];
     placed.push({lo:selected.lo,hi:selected.hi,outer:rf.outer.map(shift),inner:rf.inner.map(shift),row:row.index});done++;
    }
   }
  }
  if(done<row.count)extra.push({...row,count:row.count-done});
 }
 return {placed,extra,divisor};
}
