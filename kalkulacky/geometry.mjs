import {measure,format,formatDimension,SHAPES} from "./core.mjs?v=0.0.024tst";
import {aggregateCuts,usesProportionalCut,deductionFraction,remainingArc} from "./cut-layout.mjs?v=0.0.016tst";
import {createPreview} from "./geometry-preview.mjs?v=0.0.024tst";
import {renderDimension} from "./dimension-layout.mjs?v=0.0.022tst";
export function drawGeometry(svg,note,state,mode,extras){
 const NS="http://www.w3.org/2000/svg";
 svg.replaceChildren();
 const preview=createPreview(state.main,mode,{printExact:state.printExact===true}),shape=state.main.shape,raw=preview.values,r={values:raw,count:preview.count,total:preview.actual?.total};
 let sum=0,invalid=false;const rows=[];
 for(const [index,d] of state.deductions.entries()){try{const m=measure(d,mode,{allowZero:true});sum+=m.total;rows.push({...m,shape:d.shape,name:d.name||"",index})}catch{invalid=true}}
 const proportional=usesProportionalCut(shape),fraction=proportional?deductionFraction(r.total,sum):0;
 const plan=aggregateCuts({...r,shape},rows);
 if(extras)extras.replaceChildren();
 // Normalize before projection to keep very large/small valid dimensions finite.
 const divisor=Math.max(...raw)||1,v=raw.map(x=>x/divisor);
 const area=mode==="area";
 const circle=(d)=>Array.from({length:96},(_,i)=>[d/2*Math.cos(i*Math.PI/48),d/2*Math.sin(i*Math.PI/48)]);
 const rect=(a,b)=>[[0,0],[a,0],[a,b],[0,b]];
 let foot,inner=[],height=0,cone=false,curved=false;
 if(shape==="cuboid"){foot=rect(v[0],v[1]);height=v[2]}
 else if(shape==="cube"){foot=rect(v[0],v[0]);height=v[0]}
 else if(shape==="cylinder"||shape==="cone"){foot=circle(v[0]);height=v[1];cone=shape==="cone";curved=true}
 else if(shape==="circle"||shape==="ring"){foot=circle(v[0]);curved=true;if(shape==="ring")inner=circle(v[1])}
 else if(shape==="triangle")foot=[[0,0],[v[0],0],[v[0]/2,v[1]]];
 else if(shape==="trapezoid")foot=[[0,0],[v[0],0],[(v[0]+v[1])/2,v[2]],[(v[0]-v[1])/2,v[2]]];
 else foot=rect(v[0],v[1]??v[0]);
 const project=(x,y,z=0)=>area?[x,-y]:[.8660254*(x+y),.43*(x-y)-z];
 const ext=foot.flatMap(([x,y])=>[project(x,y,0),project(cone?0:x,cone?0:y,height)]);
 const minX=Math.min(...ext.map(p=>p[0])),maxX=Math.max(...ext.map(p=>p[0])),minY=Math.min(...ext.map(p=>p[1])),maxY=Math.max(...ext.map(p=>p[1]));
 const s=Math.min(246/Math.max(maxX-minX,1e-12),162/Math.max(maxY-minY,1e-12));
 const point=(x,y,z=0)=>{const p=project(x,y,z);return [210+(p[0]-(minX+maxX)/2)*s,138+(p[1]-(minY+maxY)/2)*s]};
 const make=(tag,attrs={},parent=svg,txt)=>{const el=document.createElementNS(NS,tag);for(const [k,val] of Object.entries(attrs))el.setAttribute(k,String(val));if(txt!==undefined)el.textContent=txt;parent.append(el);return el};
 const pts=p=>p.map(q=>q.map(n=>n.toFixed(3)).join(",")).join(" ");
 const path=p=>p.length?"M"+pts(p).replaceAll(" "," L")+" Z":"";
 const line=(a,b,attrs={},parent=svg)=>make("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],...attrs},parent);
 const text=(x,y,t,attrs={})=>make("text",{x,y,"font-size":11,"font-weight":600,fill:"var(--model-dim)","text-anchor":"middle","paint-order":"stroke","stroke":"var(--surface)","stroke-width":3,"stroke-linejoin":"round",...preview.style(t),...attrs},svg,t);
 const defs=make("defs");
 const gradient=(id,stops,x1,y1,x2,y2)=>{const g=make("linearGradient",{id,x1,y1,x2,y2},defs);for(const [offset,color] of stops)make("stop",{offset,"stop-color":color},g)};
 gradient("k01-top",[[0,"var(--model-top-light)"],[1,"var(--model-top-dark)"]],0,0,1,1);
 gradient("k01-front",[[0,"var(--model-face)"],[1,"var(--model-face-dark)"]],0,0,0,1);
 gradient("k01-end",[[0,"var(--model-top-dark)"],[1,"var(--model-face-dark)"]],0,0,1,1);
 const shadow=make("radialGradient",{id:"k01-shadow"},defs);make("stop",{offset:0,"stop-color":"var(--model-shadow)","stop-opacity":.17},shadow);make("stop",{offset:1,"stop-color":"var(--model-shadow)","stop-opacity":0},shadow);
 const bg=make("g",{"aria-hidden":"true"});
 const gridClip=make("clipPath",{id:"k01-grid"},defs);make("rect",{x:12,y:14,width:396,height:262,rx:10},gridClip);
 const grid=make("g",{"clip-path":"url(#k01-grid)",stroke:"var(--model-grid)","stroke-width":.6,opacity:.43},bg);
 if(area){for(let i=-12;i<=12;i++){const x=210+i*23,y=149+i*23;line([x,12],[x,278],{},grid);line([12,y],[408,y],{},grid)}}
 else {for(let i=-14;i<=14;i++){const y=205+i*21;line([-25,y-115],[445,y+115],{},grid);line([-25,y+115],[445,y-115],{},grid)}}
 if(!area){const ground=foot.map(([x,y])=>point(x,y,0)),bottom=Math.max(...ground.map(p=>p[1]));make("ellipse",{cx:210,cy:bottom-4,rx:Math.min(160,(maxX-minX)*s/2+12),ry:Math.min(42,Math.max(14,(maxX-minX)*s/7)),fill:"url(#k01-shadow)"},bg)}
 const polygon=(p,fill,parent,attrs={})=>make("polygon",{points:pts(p),fill,stroke:"var(--model-edge)","stroke-width":.85,"stroke-linejoin":"round",...attrs},parent);
 const outline=(p,parent,attrs={})=>make("path",{d:path(p),fill:"none",stroke:"var(--model-edge)","stroke-width":.9,"stroke-linejoin":"round",...attrs},parent);
 function solid(bottom,top,z0,z1,ghost=false,smooth=false){
  if(bottom.length<3||top.length<3)return;
  const B=bottom.map(([x,y])=>point(x,y,z0)),T=top.map(([x,y])=>point(x,y,z1));
  const group=make("g",ghost?{opacity:.30,"data-part":"deduction"}:{"data-part":"remaining"});
  const faces=[];
  for(let i=0;i<bottom.length;i++){const k=(i+1)%bottom.length,dx=bottom[k][0]-bottom[i][0],dy=bottom[k][1]-bottom[i][1];if(dx+dy<=1e-10)continue;faces.push({i,k,dx,dy})}
  for(const {i,k,dx,dy} of faces){
    const fill=ghost?"var(--model-ghost)":smooth?"var(--model-face)":"url(#k01-"+(Math.abs(dx)>Math.abs(dy)?"front":"end")+")";
    polygon([B[i],B[k],T[k],T[i]],fill,group,smooth?{stroke:"none"}:{});
    if(smooth&&!ghost){const n=Math.hypot(dx,dy);polygon([B[i],B[k],T[k],T[i]],"var(--model-face-dark)",group,{stroke:"none",opacity:.15+.55*Math.max(0,dy/n)})}
  }
  if(T.some(p=>Math.hypot(p[0]-T[0][0],p[1]-T[0][1])>.001))polygon(T,ghost?"var(--model-ghost)":"url(#k01-top)",group);
  if(smooth&&faces.length){const visible=faces.map(f=>f.i);const start=visible.find(i=>!visible.includes((i+B.length-1)%B.length));if(start!==undefined){const edge=[B[start]];let i=start;while(visible.includes(i)){i=(i+1)%B.length;edge.push(B[i]);if(i===start)break}make("polyline",{points:pts(edge),fill:"none",stroke:"var(--model-edge)","stroke-width":.8},group);line(B[start],T[start],{stroke:"var(--model-edge)","stroke-width":.8},group);line(B[i],T[i],{stroke:"var(--model-edge)","stroke-width":.8},group)}}
  if(ghost){outline(T,svg,{stroke:"var(--primary)","stroke-dasharray":"4 3",opacity:.7})}
 }
 const areaPath=(outer,hole)=>path(outer.map(p=>point(...p)))+path(hole.map(p=>point(...p)));
 // A translucent original envelope and an opaque reduced shape visualize axis sums.
 // This is NOT a Boolean volume subtraction; the numeric result uses core.mjs.
 const rem=Object.fromEntries(Object.entries(plan.remaining).map(([k,x])=>[k,x/divisor]));
 const positive=keys=>keys.every(k=>rem[k]>0);
 svg.setAttribute("data-cut-mode",proportional?"percentage":"axes");
 svg.setAttribute("data-deduction-fraction",String(fraction));
 if(proportional&&fraction>0){
  if(area){
   make("path",{d:areaPath(foot,inner),fill:"var(--model-ghost)",opacity:.24,"fill-rule":"evenodd",stroke:"var(--primary)","stroke-dasharray":"4 3","data-part":"deduction"});
   if(fraction<1){
    const arc=remainingArc(v[0],fraction);
    const sector=shape==="ring"?arc.concat(remainingArc(v[1],fraction).reverse()):[[0,0],...arc];
    make("path",{d:areaPath(sector,[]),fill:"url(#k01-top)","fill-rule":"evenodd",stroke:"var(--model-edge)","stroke-width":.9,"data-part":"remaining"});
   }
  }else{
   solid(foot,cone?foot.map(()=>[0,0]):foot,0,height,true,true);
   if(fraction<1){
    const arc=remainingArc(v[0],fraction),sector=[[0,0],...arc];
    solid(sector,cone?sector.map(()=>[0,0]):sector,0,height,false,true);
   }
  }
 }else if(proportional||!plan.changed){
  if(area)make("path",{d:areaPath(foot,inner),fill:"url(#k01-top)","fill-rule":"evenodd",stroke:"var(--model-edge)","stroke-width":.9,"data-part":"remaining"});
  else solid(foot,cone?foot.map(()=>[0,0]):foot,0,height,false,curved);
 }else{
  if(area){
   make("path",{d:areaPath(foot,inner),fill:"var(--model-ghost)",opacity:.24,"fill-rule":"evenodd",stroke:"var(--primary)","stroke-dasharray":"4 3","data-part":"deduction"});
   let reduced=[],hole=[];
   if((shape==="rectangle"||shape==="square")&&positive(["a","b"]))reduced=rect(rem.a,rem.b);
   else if(shape==="triangle"&&positive(["a","h"]))reduced=[[0,0],[rem.a,0],[rem.a/2,rem.h]];
   else if(shape==="trapezoid"&&positive(["a","b","h"])){
    const center=v[0]/2;reduced=[[center-rem.a/2,0],[center+rem.a/2,0],[center+rem.b/2,rem.h],[center-rem.b/2,rem.h]];
   }else if(shape==="circle"&&positive(["d"]))reduced=circle(rem.d);
   else if(shape==="ring"&&rem.D>rem.d){reduced=circle(rem.D);if(rem.d>0)hole=circle(rem.d)}
   if(reduced.length)make("path",{d:areaPath(reduced,hole),fill:"url(#k01-top)","fill-rule":"evenodd",stroke:"var(--model-edge)","stroke-width":.9,"data-part":"remaining"});
  }else{
   // Draw the original envelope first, then the remaining body at the fixed reference corner.
   solid(foot,cone?foot.map(()=>[0,0]):foot,0,height,true,curved);
   if(!curved&&positive(["a","b","h"])){
    const b0=(shape==="cube"?v[0]:v[1])-rem.b;
    const reduced=[[0,b0],[rem.a,b0],[rem.a,b0+rem.b],[0,b0+rem.b]];
    solid(reduced,reduced,0,rem.h);
   }else if(curved&&positive(["d","h"])){
    const reduced=circle(rem.d);
    solid(reduced,cone?reduced.map(()=>[0,0]):reduced,0,rem.h,false,true);
   }
  }
 }
 // Technical dimensions: use the actual measured reference points, not fixed offsets.
 const silhouette=foot.flatMap(([x,y])=>[point(x,y,0),point(cone?0:x,cone?0:y,height)]);
 const occupied=[];
 const dim=(p,q,gap,caption,prefer)=>renderDimension(point(...p),point(...q),silhouette,{gap,caption,prefer,occupied,fontSize:state.printExact?14:11},(a,b,attrs)=>line(a,b,attrs),text);
 const cap=k=>preview.label(k);
 if(shape==="cuboid"||shape==="cube"){
  const a=v[0],b=shape==="cube"?a:v[1];
  dim([0,0,0],[a,0,0],14,cap("a"),[0,1]);
  if(shape==="cuboid"){
   dim([a,0,0],[a,b,0],14,cap("b"),[0,1]);
   dim([a,b,0],[a,b,height],16,cap("h"),[1,0]);
  }
 }else if(shape==="cylinder"||shape==="cone"){
  // A true diameter in the horizontal direction of the projected circular base.
  const k=v[0]/(2*Math.SQRT2);
  dim([-k,-k,0],[k,k,0],14,cap("d"),[0,1]);
  // Cylinder: tangent on the right. Cone: apex and the plane of the base through its centre.
  if(cone)dim([0,0,0],[0,0,height],16,cap("h"),[1,0]);
  else dim([k,k,0],[k,k,height],16,cap("h"),[1,0]);
 }else if(shape==="rectangle"||shape==="square"){
  dim([0,0],[v[0],0],14,cap("a"),[0,1]);
  if(shape==="rectangle")dim([v[0],0],[v[0],v[1]],14,cap("b"),[1,0]);
 }else if(shape==="triangle"||shape==="trapezoid"){
  dim([0,0],[v[0],0],14,cap("a"),[0,1]);
  const topY=shape==="triangle"?v[1]:v[2];
  const anchor=shape==="triangle"?v[0]/2:(v[0]+v[1])/2;
  dim([anchor,0],[anchor,topY],16,cap("h"),[1,0]);
  if(shape==="trapezoid")dim([(v[0]-v[1])/2,topY],[(v[0]+v[1])/2,topY],14,cap("b"),[0,-1]);
 }else{
  dim([-v[0]/2,0],[v[0]/2,0],14,cap(shape==="ring"?"D":"d"),[0,1]);
  if(shape==="ring")dim([-v[1]/2,0],[v[1]/2,0],14,cap("d"),[0,-1]);
 }
 const keys=shape==="ring"?["D","d"]:shape==="trapezoid"?["a","b","h"]:shape==="triangle"?["a","h"]:shape==="cuboid"?["a","b","h"]:shape==="cylinder"||shape==="cone"?["d","h"]:shape==="circle"?["d"]:shape==="cube"||shape==="square"?["a"]:["a","b"];
 text(210,308,keys.map((k,i)=>cap(k,i)).join(" · "),{"font-size":10,"font-weight":500});
 text(210,326,r.count===null?"Počet kusů: —":"Počet kusů: "+r.count,{"font-size":10,"font-weight":500});
 svg.setAttribute("aria-label",shape+"; "+keys.map((k,i)=>cap(k,i)).join(", "));
 const unit=area?"m²":"m³";
 const f=x=>Number.isFinite(x)?formatDimension(x):"mimo rozsah";
 if(extras&&rows.length&&preview.complete){
  const add=(tag,txt,parent=extras)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e};
  if(proportional){const s=add("div","Odečteno "+f(fraction*100)+" % "+(area?"plochy":"objemu"));s.className="earth-cut-summary"}else{
  add("strong","Součty rozměrů – pouze náhled");
  for(const k of Object.keys(plan.original)){
   const row=add("div","");row.className="geometry-axis-row";
   add("b",k,row);
   add("span",f(plan.original[k])+" − "+f(plan.sum[k])+" = "+f(plan.remaining[k])+" m",row);
  }}
 }
 note.textContent=preview.notice+(invalid?"Některé odečty nejsou úplné. ":"")+(preview.complete&&sum>r.total?"Součet odečtů překračuje hlavní hodnotu. ":"")+(rows.length?"Matematický součet odečtů: "+format(sum)+" "+unit+". ":"")+(!proportional&&preview.complete&&plan.clamped.length?"V náhledu dosažena nula v ose "+plan.clamped.join(", ")+". ":"")+(!proportional&&plan.unmatched.length?"Rozměry bez odpovídající osy ("+plan.unmatched.join(", ")+") nemění náhled, ale započítávají se do výpočtu. ":"")+(proportional?"Průhledná výseč odpovídá poměru odečtené "+(area?"plochy":"kubatury")+" k hrubé hodnotě; neznázorňuje skutečnou polohu odečtů.":"Náhled je schematický, nikoli výpočet čisté geometrie.");
}
