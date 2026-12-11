import {measure,format,SHAPES} from "./core.mjs";
import {planCuts,footprint} from "./cut-layout.mjs?v=0.0.007tst";
export function drawGeometry(svg,note,state,mode,extras){
 const NS="http://www.w3.org/2000/svg";
 svg.replaceChildren();
 const r=measure(state.main,mode),shape=state.main.shape,raw=r.values;
 let sum=0,invalid=false;const rows=[];
 for(const [index,d] of state.deductions.entries()){try{const m=measure(d,mode);sum+=m.total;rows.push({...m,shape:d.shape,name:d.name||"",index})}catch{invalid=true}}
 const plan=planCuts({...r,shape},rows,mode);
 if(extras)extras.replaceChildren();
 // Normalize before projection to keep very large/small valid dimensions finite.
 const divisor=Math.max(...raw),v=raw.map(x=>x/divisor);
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
 const s=Math.min(280/Math.max(maxX-minX,1e-12),178/Math.max(maxY-minY,1e-12));
 const point=(x,y,z=0)=>{const p=project(x,y,z);return [210+(p[0]-(minX+maxX)/2)*s,149+(p[1]-(minY+maxY)/2)*s]};
 const make=(tag,attrs={},parent=svg,txt)=>{const el=document.createElementNS(NS,tag);for(const [k,val] of Object.entries(attrs))el.setAttribute(k,String(val));if(txt!==undefined)el.textContent=txt;parent.append(el);return el};
 const pts=p=>p.map(q=>q.map(n=>n.toFixed(3)).join(",")).join(" ");
 const path=p=>p.length?"M"+pts(p).replaceAll(" "," L")+" Z":"";
 const line=(a,b,attrs={},parent=svg)=>make("line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],...attrs},parent);
 const text=(x,y,t,attrs={})=>make("text",{x,y,"font-size":11,"font-weight":600,fill:"var(--model-dim)","text-anchor":"middle","paint-order":"stroke","stroke":"var(--surface)","stroke-width":3,"stroke-linejoin":"round",...attrs},svg,t);
 const defs=make("defs");
 const gradient=(id,stops,x1,y1,x2,y2)=>{const g=make("linearGradient",{id,x1,y1,x2,y2},defs);for(const [offset,color] of stops)make("stop",{offset,"stop-color":color},g)};
 gradient("k01-top",[[0,"var(--model-top-light)"],[1,"var(--model-top-dark)"]],0,0,1,1);
 gradient("k01-front",[[0,"var(--model-face)"],[1,"var(--model-face-dark)"]],0,0,0,1);
 gradient("k01-end",[[0,"var(--model-top-dark)"],[1,"var(--model-face-dark)"]],0,0,1,1);
 const shadow=make("radialGradient",{id:"k01-shadow"},defs);make("stop",{offset:0,"stop-color":"var(--model-shadow)","stop-opacity":.17},shadow);make("stop",{offset:1,"stop-color":"var(--model-shadow)","stop-opacity":0},shadow);
 const marker=make("marker",{id:"k01-arrow",viewBox:"0 0 8 8",refX:4,refY:4,markerWidth:6,markerHeight:6,orient:"auto-start-reverse"},defs);make("path",{d:"M0 0 L8 4 L0 8 Z",fill:"var(--model-dim)"},marker);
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
 // Render exposed faces of the solid minus the disjoint, axis-aligned cut boxes.
 function cutCells(boxes){
  const max=[v[0],shape==="cube"?v[0]:v[1],height];
  const coords=max.map((end,k)=>[...new Set([0,end,...boxes.flatMap(b=>[b.lo[k],b.hi[k]])])].sort((a,b)=>a-b));
  const [nx,ny,nz]=coords.map(a=>a.length-1);
  const cells=new Int16Array(nx*ny*nz);
  const idx=(i,j,k)=>(i*ny+j)*nz+k;
  const type=(i,j,k)=>i<0||j<0||k<0||i>=nx||j>=ny||k>=nz?-1:cells[idx(i,j,k)];
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){
   const p=[i,j,k].map((n,d)=>(coords[d][n]+coords[d][n+1])/2);
   const b=boxes.findIndex(b=>p.every((x,d)=>x>=b.lo[d]&&x<=b.hi[d]));
   cells[idx(i,j,k)]=b+1;
  }
  const faces=[],faceMap=new Map();
  function addFace(axis,i,j,k,kind,neighbor){
   if(kind===0?neighbor===0:neighbor!==-1&&neighbor<=0)return;
   if(kind>0&&neighbor===kind)return;
   // Only the three camera-facing directions: +a, -b, +h.
   const x0=coords[0][i],x1=coords[0][i+1],y0=coords[1][j],y1=coords[1][j+1],z0=coords[2][k],z1=coords[2][k+1];
   const p=axis===0?[[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]]:axis===1?[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]:[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
   const f={axis,i,j,k,kind,p,depth:i-j+k};faces.push(f);faceMap.set([axis,i,j,k].join(","),f);
  }
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(let k=0;k<nz;k++){const kind=type(i,j,k);addFace(0,i,j,k,kind,type(i+1,j,k));addFace(1,i,j,k,kind,type(i,j-1,k));addFace(2,i,j,k,kind,type(i,j,k+1))}
  // Cells along the fixed viewing direction have monotonic depth in this grid.
  faces.sort((a,b)=>a.depth-b.depth||a.kind-b.kind||a.axis-b.axis);
  for(const f of faces){
   const {axis,i,j,k,kind}=f,p=f.p.map(q=>point(...q)),ghost=kind>0;
   const fill=ghost?"var(--model-ghost)":axis===2?"var(--model-top-dark)":axis===1?"var(--model-face)":"var(--model-face-dark)";
   const attrs=ghost?{stroke:"none","fill-opacity":.20,"data-part":"deduction"}:{stroke:"none","data-part":"remaining"};
   polygon(p,fill,svg,attrs);
   const shifts=axis===0?[[0,0,-1],[0,1,0],[0,0,1],[0,-1,0]]:axis===1?[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0]]:[[0,-1,0],[1,0,0],[0,1,0],[-1,0,0]];
   for(let e=0;e<4;e++){const [di,dj,dk]=shifts[e],adj=faceMap.get([axis,i+di,j+dj,k+dk].join(","));if(adj&&adj.kind===kind)continue;line(p[e],p[(e+1)%4],{stroke:ghost?"var(--primary)":"var(--model-edge)","stroke-width":ghost?.9:.75,...(ghost?{"stroke-dasharray":"4 3",opacity:.8}:{})})}
  }
 }
 if(area){
  // Nonoverlapping reserved bounding rectangles ensure that holes do not cancel.
  let d=areaPath(foot,inner);
  for(const cut of plan.placed)d+=areaPath(cut.outer,cut.inner);
  make("path",{d,fill:"url(#k01-top)","fill-rule":"evenodd",stroke:"var(--model-edge)","stroke-width":.9,"data-part":"remaining"});
  for(const cut of plan.placed)make("path",{d:areaPath(cut.outer,cut.inner),fill:"var(--model-ghost)","fill-rule":"evenodd",stroke:"var(--primary)","stroke-width":.9,"stroke-dasharray":"4 3",opacity:.28,"data-part":"deduction"});
 }else if(!curved){
  if(plan.placed.length)cutCells(plan.placed);else solid(foot,foot,0,height);
 }else {
  // A circular body and a general solid cut require spatial information not supplied.
  // Show the untouched main body and the real dimensions of those cuts separately.
  solid(foot,cone?foot.map(()=>[0,0]):foot,0,height,false,true);
 }
 // Dimension lines are offset from the solid rather than drawing over it.
 const dim=(p,q,offset,caption,prefer)=>{const a=point(...p),b=point(...q),dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);if(length<.00001)return;
  let nx=-dy/length,ny=dx/length;
  if(prefer&&nx*prefer[0]+ny*prefer[1]<0){nx=-nx;ny=-ny}
  const A=[a[0]+nx*offset,a[1]+ny*offset],B=[b[0]+nx*offset,b[1]+ny*offset];
  const stroke={stroke:"var(--model-dim)","stroke-width":.75};
  line(a,[A[0]+nx*5,A[1]+ny*5],{...stroke,opacity:.6});line(b,[B[0]+nx*5,B[1]+ny*5],{...stroke,opacity:.6});
  if(length>=13)line(A,B,{...stroke,"marker-start":"url(#k01-arrow)","marker-end":"url(#k01-arrow)"});
  else {line([A[0]-dx/length*9,A[1]-dy/length*9],A,{...stroke,"marker-end":"url(#k01-arrow)"});line([B[0]+dx/length*9,B[1]+dy/length*9],B,{...stroke,"marker-end":"url(#k01-arrow)"})}
  let tx=(A[0]+B[0])/2+nx*12,ty=(A[1]+B[1])/2+ny*12+4;
  tx=Math.max(47,Math.min(373,tx));ty=Math.max(12,Math.min(286,ty));text(tx,ty,caption);
 };
 const cap=(k,i)=>k+" = "+format(raw[i])+" m";
 if(shape==="cuboid"||shape==="cube"){
  const a=v[0],b=shape==="cube"?a:v[1];
  dim([0,0,0],[a,0,0],18,cap("a",0),[0,1]);
  if(shape==="cuboid"){dim([a,0,0],[a,b,0],18,cap("b",1),[0,1]);dim([a,b,0],[a,b,height],13,cap("h",2),[1,0])}
 }else if(shape==="cylinder"||shape==="cone"){
  dim([-v[0]/2,0,0],[v[0]/2,0,0],24,cap("d",0),[0,1]);
  dim([0,v[0]/2,0],[0,v[0]/2,height],25,cap("h",1),[1,0]);
 }else if(shape==="rectangle"||shape==="square"){
  dim([0,0],[v[0],0],18,cap("a",0),[0,1]);if(shape==="rectangle")dim([v[0],0],[v[0],v[1]],18,cap("b",1),[1,0]);
 }else if(shape==="triangle"||shape==="trapezoid"){
  dim([0,0],[v[0],0],18,cap("a",0),[0,1]);
  const topY=shape==="triangle"?v[1]:v[2];
  const edge=Math.max(...foot.map(p=>p[0]));
  dim([edge,0],[edge,topY],20,cap("h",shape==="triangle"?1:2),[1,0]);
  if(shape==="trapezoid")dim([(v[0]-v[1])/2,topY],[(v[0]+v[1])/2,topY],18,cap("b",1),[0,-1]);
 }else {
  dim([-v[0]/2,0],[v[0]/2,0],v[0]*s/2+18,cap(shape==="ring"?"D":"d",0),[0,1]);
  if(shape==="ring")dim([-v[1]/2,0],[v[1]/2,0],0,cap("d",1),[0,-1]);
 }
 const keys=shape==="ring"?["D","d"]:shape==="trapezoid"?["a","b","h"]:shape==="triangle"?["a","h"]:shape==="cuboid"?["a","b","h"]:shape==="cylinder"||shape==="cone"?["d","h"]:shape==="circle"?["d"]:shape==="cube"||shape==="square"?["a"]:["a","b"];
 text(210,308,keys.map((k,i)=>cap(k,i)).join(" · "),{"font-size":10,"font-weight":500});
 text(210,326,"Počet kusů: "+r.count,{"font-size":10,"font-weight":500});
 svg.setAttribute("aria-label",shape+"; "+keys.map((k,i)=>cap(k,i)).join(", "));
 // Keep unmatched cuts visible individually, without inventing their positions.
 if(extras&&plan.extra.length){
  const addHtml=(tag,txt,parent=extras)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;parent.append(e);return e};
  addHtml("strong","Samostatně znázorněné odečty");
  for(const row of plan.extra.slice(0,20)){
   const wrap=addHtml("div");wrap.className="geometry-extra-row";
   const thumb=make("svg",{viewBox:"0 0 94 68","aria-hidden":"true"},wrap);
   const vv=row.values.map(x=>x/Math.max(...row.values));
   const radial=row.shape==="cylinder"||row.shape==="cone";
   const fp=radial?footprint("circle",vv):footprint(row.shape,vv);
   const h=mode==="area"?0:radial?vv[1]:row.shape==="cube"?vv[0]:vv[2];
   const proj=(x,y,z=0)=>mode==="area"?[x,-y]:[.866*(x+y),.43*(x-y)-z];
   const b=fp.outer.map(p=>proj(...p)),t=fp.outer.map(p=>proj(...(row.shape==="cone"?[0,0]:p),h));
   const all=[...b,...t],x0=Math.min(...all.map(p=>p[0])),x1=Math.max(...all.map(p=>p[0])),y0=Math.min(...all.map(p=>p[1])),y1=Math.max(...all.map(p=>p[1]));
   const s=Math.min(75/Math.max(x1-x0,1e-10),48/Math.max(y1-y0,1e-10));
   const map=p=>[47+(p[0]-(x0+x1)/2)*s,34+(p[1]-(y0+y1)/2)*s];
   const B=b.map(map),T=t.map(map);
   const style={fill:"var(--model-ghost)","fill-opacity":.20,stroke:"var(--primary)","stroke-width":.8,"stroke-dasharray":"3 2"};
   if(mode==="volume")for(let i=0;i<B.length;i++){const k=(i+1)%B.length,dx=fp.outer[k][0]-fp.outer[i][0],dy=fp.outer[k][1]-fp.outer[i][1];if(dx+dy>0)make("polygon",{points:pts([B[i],B[k],T[k],T[i]]),...style,...(radial?{stroke:"none"}:{})},thumb)}
   make("path",{d:path(T)+path(fp.inner.map(p=>map(proj(...p)))),...style,"fill-rule":"evenodd"},thumb);
   const info=addHtml("div",undefined,wrap);
   addHtml("b",(row.name?row.name+" · ":"")+SHAPES[row.shape].label+" × "+row.count,info);
   addHtml("small",SHAPES[row.shape].fields.map((k,i)=>k+" = "+format(row.values[i])+" m").join(" · "),info);
   addHtml("small","−"+format(row.single*row.count)+" "+(area?"m²":"m³"),info);
  }
  if(plan.extra.length>20)addHtml("small","Další položky: "+(plan.extra.length-20)+" (zahrnuty ve výpočtu).");
 }
 const unit=area?"m²":"m³";
 note.textContent=(invalid?"Některé odečty nejsou úplné. ":"")+(sum>r.total?"Odečty překračují hlavní hodnotu. ":sum>0?"Součet odečtů: "+format(sum)+" "+unit+" ("+format(sum/r.total*100)+" %). ":"")+"Náhled jednoho kusu. "+(plan.extra.length?"Část odečtů je zobrazena samostatně; všechny se sčítají ve výpočtu.":"");

}
