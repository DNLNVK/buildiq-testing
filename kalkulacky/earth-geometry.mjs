import {measure,format,formatDimension,SHAPES} from "./core.mjs?v=0.0.030tst";
import {createPreview} from "./geometry-preview.mjs?v=0.0.030tst";
import {renderDimension} from "./dimension-layout.mjs?v=0.0.022tst";
import {aggregateCuts,usesProportionalCut,deductionFraction} from "./cut-layout.mjs?v=0.0.016tst";
export function earthModel(shape,v){
 const [a,b,c,d,e]=v;
 let length=a,front,back,section,sectionType="Příčný řez",fill=false;
 if(shape==="trench"){front=[[-b/2,0],[-b/2,-c],[b/2,-c],[b/2,0]];back=front;section=front}
 else if(shape==="slopeTrench"){front=[[-c/2,0],[-b/2,-d],[b/2,-d],[c/2,0]];back=front;section=front}
 else if(shape==="steppedTrench"){front=[[-c/2,0],[-c/2,-e],[-b/2,-e],[-b/2,-e-d],[b/2,-e-d],[b/2,-e],[c/2,-e],[c/2,0]];back=front;section=front}
 else if(shape==="variableTrench"){front=[[-b/2,0],[-b/2,-c],[b/2,-c],[b/2,0]];back=[[-b/2,0],[-b/2,-d],[b/2,-d],[b/2,0]];section=[[0,0],[0,-c],[a,-d],[a,0]];sectionType="Podélný řez"}
 else if(shape==="pit"){length=c;front=[[-d/2,0],[-b/2,-e],[b/2,-e],[d/2,0]];back=front;section=front}
 else if(shape==="embankment"){front=[[-c/2,0],[-b/2,d],[b/2,d],[c/2,0]];back=front;section=front;fill=true}
 else throw new RangeError("Neznámý typ zemních prací.");
 const width=Math.max(...front.concat(back).map(p=>Math.abs(p[0])))*2,depth=Math.max(...front.concat(back).map(p=>Math.abs(p[1])));
 const points=(profile,x)=>profile.map(([y,z])=>[x,y,z]);
 let F=points(front,0),N=points(back,length);
 if(shape==="pit"){const inset=(c-a)/2;F=F.map(([x,y,z])=>[z===0?0:inset,y,z]);N=N.map(([x,y,z])=>[z===0?length:length-inset,y,z])}
 const faces=[];
 for(let i=0;i<F.length-1;i++){const mid=(F.length-2)/2;faces.push({p:[F[i],N[i],N[i+1],F[i+1]],kind:i<mid?"near":i===mid?"floor":"far"})}
 if(shape==="pit")faces.push({p:F,kind:"far"},{p:N,kind:"near"});
 return {shape,length,width,depth,front,back,F,N,faces,section,sectionType,fill};
}
export function earthDeductionFraction(gross,deducted){
 return deductionFraction(gross,deducted);
}
// Interpolate each pair of corresponding vertices along the longitudinal axis.
// For a pit the section widths/depths still correspond to the original sloped envelope.
export function splitEarthLength(model,fraction){
 const f=Math.max(0,Math.min(1,fraction)),t=1-f;
 const cut=model.F.map((p,i)=>p.map((x,k)=>x+(model.N[i][k]-x)*t));
 return {cut,t,f,station:model.length*t};
}
export function drawEarth(svg,sectionSvg,note,extras,state){
 const NS="http://www.w3.org/2000/svg";
 svg.replaceChildren();sectionSvg.replaceChildren();extras.replaceChildren();
 const preview=createPreview(state.main,"earth",{printExact:state.printExact===true}),r=preview.actual,shape=state.main.shape,raw=preview.values;
 const unit=Math.max(...raw)||1,v=raw.map(x=>x/unit),m=earthModel(shape,v);
 let total=0,invalid=false;const rows=[];for(const deduction of state.deductions){try{const d=measure(deduction,"earth",{allowZero:true});total+=d.total;rows.push({...d,shape:deduction.shape})}catch{invalid=true}}
 const proportional=usesProportionalCut(shape),fraction=proportional?earthDeductionFraction(r?.total,total):0,split=splitEarthLength(m,fraction);
 const axisPlan=proportional?null:aggregateCuts({shape,values:raw},rows);
 const reduced=axisPlan?{...axisPlan.remaining,b:Math.min(axisPlan.remaining.b,axisPlan.remaining.B)}:null;
 const reducedModel=reduced&&reduced.l>0&&reduced.B>0&&reduced.h>0?earthModel(shape,[reduced.l/unit,reduced.b/unit,reduced.B/unit,reduced.h/unit]):null;
 const make=(parent,tag,attrs={},txt)=>{const e=document.createElementNS(NS,tag);for(const [k,val] of Object.entries(attrs))e.setAttribute(k,String(val));if(txt!==undefined)e.textContent=txt;parent.append(e);return e};
 const points=p=>p.map(q=>q.map(n=>n.toFixed(3)).join(",")).join(" ");
 const poly=(parent,p,fill,attrs={})=>make(parent,"polygon",{points:points(p),fill,stroke:"var(--earth-edge)","stroke-width":.8,"stroke-linejoin":"round",...attrs});
 const line=(parent,a,b,attrs={})=>make(parent,"line",{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:"var(--model-dim)","stroke-width":.75,...attrs});
 const label=(parent,x,y,t,attrs={})=>make(parent,"text",{x,y,fill:"var(--model-dim)","font-size":11,"font-weight":600,"text-anchor":"middle","paint-order":"stroke","stroke":"var(--surface)","stroke-width":3,"stroke-linejoin":"round",...preview.style(t),...attrs},t);
 const fields=SHAPES[shape].fields,cap=k=>preview.label(k);
 const defs=make(svg,"defs");
 for(const [id,a,b] of [["earth-side","--earth-soil","--earth-dark"],["earth-floor","--earth-light","--earth-soil"]]){
  const gr=make(defs,"linearGradient",{id,x1:"0%",y1:"0%",x2:"100%",y2:"100%"});
  make(gr,"stop",{offset:"0%","stop-color":"var("+a+")"});make(gr,"stop",{offset:"100%","stop-color":"var("+b+")"});
 }
 const pattern=make(defs,"pattern",{id:"earth-grain",width:13,height:10,patternUnits:"userSpaceOnUse"});
 make(pattern,"path",{d:"M1 4 l3 -1 M8 8 l2 -1",stroke:"var(--earth-edge)","stroke-width":.55,opacity:.35});
 const pad=Math.max(m.width*.18,.035),extraDepth=Math.max(m.depth*.13,.025);
 const l=m.length,w=m.width/2,depth=m.depth,projection=(x,y,z)=>[.82*(x+y),.36*(x-y)-z];
 const ext=[...m.F,...m.N,[0,-w-pad,0],[0,w+pad,0],[l,-w-pad,0],[l,w+pad,0],[0,-w-pad,m.fill?-extraDepth:-depth-extraDepth],[0,w+pad,m.fill?-extraDepth:-depth-extraDepth],[l,-w-pad,m.fill?-extraDepth:-depth-extraDepth],[l,w+pad,m.fill?-extraDepth:-depth-extraDepth]];
 const ps=ext.map(p=>projection(...p)),x0=Math.min(...ps.map(p=>p[0])),x1=Math.max(...ps.map(p=>p[0])),y0=Math.min(...ps.map(p=>p[1])),y1=Math.max(...ps.map(p=>p[1]));
 const s=Math.min(242/Math.max(x1-x0,1e-12),160/Math.max(y1-y0,1e-12));
 const P=p=>{const [x,y]=projection(...p);return [210+(x-(x0+x1)/2)*s,138+(y-(y0+y1)/2)*s]};
 const grid=make(svg,"g",{opacity:.45});
 for(let i=-6;i<=6;i++){const y=152+i*24;line(grid,[15,y-70],[405,y+70],{stroke:"var(--model-grid)","stroke-width":.55});line(grid,[15,y+70],[405,y-70],{stroke:"var(--model-grid)","stroke-width":.55})}
 const scene=make(svg,"g",{"data-earth-shape":shape,"data-deduction-fraction":fraction,"data-cut-mode":proportional?"percentage":"axes"});
 let target=scene;
 const face=(p,fill,attrs={})=>poly(target,p.map(P),fill,attrs);
 const renderFull=()=>{ if(m.fill){
  face([[0,-w-pad,0],[l,-w-pad,0],[l,w+pad,0],[0,w+pad,0]],"var(--earth-terrain)",{"fill-opacity":.28,stroke:"none"});
  face([[0,-w-pad,0],[l,-w-pad,0],[l,-w-pad,-extraDepth],[0,-w-pad,-extraDepth]],"var(--earth-dark)");
  face([[l,-w-pad,0],[l,w+pad,0],[l,w+pad,-extraDepth],[l,-w-pad,-extraDepth]],"var(--earth-soil)");
  for(const kind of ["far","floor","near"])for(const f of m.faces.filter(f=>f.kind===kind))face(f.p,kind==="floor"?"var(--earth-terrain)":"url(#earth-side)");
  face(m.N,"var(--earth-light)");face(m.N,"url(#earth-grain)",{stroke:"none"});
 }else{
  face([[0,w,0],[l,w,0],[l,w+pad,0],[0,w+pad,0]],"var(--earth-terrain)");
  for(const kind of ["far","floor","near"])for(const f of m.faces.filter(f=>f.kind===kind))face(f.p,kind==="floor"?"url(#earth-floor)":kind==="far"?"url(#earth-side)":"var(--earth-light)");
  face([[0,-w-pad,0],[l,-w-pad,0],[l,-w,0],[0,-w,0]],"var(--earth-terrain)");
  if(shape!=="pit"){
   const end=[[l,-w-pad,-depth-extraDepth],[l,-w-pad,0],...m.N,[l,w+pad,0],[l,w+pad,-depth-extraDepth]];
   face(end,"var(--earth-soil)");face(end,"url(#earth-grain)",{stroke:"none"});
  }else face([[l,-w-pad,-extraDepth],[l,-w-pad,0],[l,w+pad,0],[l,w+pad,-extraDepth]],"var(--earth-soil)",{"fill-opacity":.40});
  face([[0,-w-pad,-depth-extraDepth],[l,-w-pad,-depth-extraDepth],[l,-w-pad,0],[0,-w-pad,0]],"url(#earth-side)",{"fill-opacity":.52});
  face([[0,-w,0],[l,-w,0],[l,w,0],[0,w,0]],"var(--model-ghost)",{"fill-opacity":.06,stroke:"var(--primary)","stroke-dasharray":"5 4"});
 }

 };
 if(m.fill&&axisPlan?.changed){
  face([[0,-w-pad,0],[l,-w-pad,0],[l,w+pad,0],[0,w+pad,0]],"var(--earth-terrain)",{"fill-opacity":.28,stroke:"none"});
  face([[0,-w-pad,0],[l,-w-pad,0],[l,-w-pad,-extraDepth],[0,-w-pad,-extraDepth]],"var(--earth-dark)");
  face([[l,-w-pad,0],[l,w+pad,0],[l,w+pad,-extraDepth],[l,-w-pad,-extraDepth]],"var(--earth-soil)");
  target=make(scene,"g",{"data-part":"deduction",opacity:.30});
  for(const f of m.faces)face(f.p,"var(--model-ghost)",{stroke:"var(--primary)","stroke-dasharray":"4 3"});
  face(m.N,"var(--model-ghost)",{stroke:"var(--primary)","stroke-dasharray":"4 3"});
  if(reducedModel){
   target=make(scene,"g",{"data-part":"remaining"});
   for(const kind of ["far","floor","near"])for(const f of reducedModel.faces.filter(f=>f.kind===kind))face(f.p,kind==="floor"?"var(--earth-terrain)":"url(#earth-side)");
   face(reducedModel.N,"var(--earth-light)");face(reducedModel.N,"url(#earth-grain)",{stroke:"none"});
  }
  target=scene;
 }else if(fraction===0){renderFull()}
 else{
  // Clip each longitudinal face in model coordinates, including terrain shoulders.
  // Interpolation gives the requested percentage of length; not a Boolean volume operation.
  const at=split.station;
  const clip=(p,keepLeft)=>{
   const out=[];
   for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],inside=q=>keepLeft?q[0]<=at+1e-12:q[0]>=at-1e-12;
    const ia=inside(a),ib=inside(b);
    if(ia)out.push(a);
    if(ia!==ib&&Math.abs(b[0]-a[0])>1e-15){
     const u=(at-a[0])/(b[0]-a[0]);out.push([at,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]);
    }
   }
   return out;
  };
  // Capture the same faces used in the ordinary renderer, avoiding divergence.
  const surfaces=[];
  const record=(p,fill,attrs={})=>surfaces.push({p,fill,attrs});
  if(m.fill){
   record([[0,-w-pad,0],[l,-w-pad,0],[l,w+pad,0],[0,w+pad,0]],"var(--earth-terrain)",{"fill-opacity":.28,stroke:"none"});
   record([[0,-w-pad,0],[l,-w-pad,0],[l,-w-pad,-extraDepth],[0,-w-pad,-extraDepth]],"var(--earth-dark)");
   record([[l,-w-pad,0],[l,w+pad,0],[l,w+pad,-extraDepth],[l,-w-pad,-extraDepth]],"var(--earth-soil)");
   for(const kind of ["far","floor","near"])for(const f of m.faces.filter(f=>f.kind===kind))record(f.p,kind==="floor"?"var(--earth-terrain)":"url(#earth-side)");
   record(m.N,"var(--earth-light)");
  }else{
   record([[0,w,0],[l,w,0],[l,w+pad,0],[0,w+pad,0]],"var(--earth-terrain)");
   for(const kind of ["far","floor","near"])for(const f of m.faces.filter(f=>f.kind===kind))record(f.p,kind==="floor"?"url(#earth-floor)":kind==="far"?"url(#earth-side)":"var(--earth-light)");
   record([[0,-w-pad,0],[l,-w-pad,0],[l,-w,0],[0,-w,0]],"var(--earth-terrain)");
   if(shape!=="pit")record([[l,-w-pad,-depth-extraDepth],[l,-w-pad,0],...m.N,[l,w+pad,0],[l,w+pad,-depth-extraDepth]],"var(--earth-soil)");
   else record([[l,-w-pad,-extraDepth],[l,-w-pad,0],[l,w+pad,0],[l,w+pad,-extraDepth]],"var(--earth-soil)",{"fill-opacity":.40});
   record([[0,-w-pad,-depth-extraDepth],[l,-w-pad,-depth-extraDepth],[l,-w-pad,0],[0,-w-pad,0]],"url(#earth-side)",{"fill-opacity":.52});
   record([[0,-w,0],[l,-w,0],[l,w,0],[0,w,0]],"var(--model-ghost)",{"fill-opacity":.06,stroke:"var(--primary)","stroke-dasharray":"5 4"});
  }
  const solid=make(scene,"g",{"data-part":"remaining"});
  const ghost=make(scene,"g",{"data-part":"deduction","data-length-fraction":fraction});
  const valid=p=>p.length>=3&&p.some(q=>q.some((x,k)=>Math.abs(x-p[0][k])>1e-12));
  if(fraction<1)for(const f of surfaces){
   const p=clip(f.p,true);if(valid(p))poly(solid,p.map(P),f.fill,f.attrs);
  }
  // Draw a real cut-end on the remaining section. Use intersection of corresponding
  // longitudinal edges, including sloping pit walls, at the same x station.
  const cutProfile=m.F.map((p,i)=>{
   const q=m.N[i],dx=q[0]-p[0],t=dx>1e-15?Math.max(0,Math.min(1,(at-p[0])/dx)):split.t;
   return [at,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];
  });
  // For a sloped pit, the clipping plane can pass through an end slope; the schematic
  // outline is enough there, rather than inventing a full-depth vertical cap.
  if(fraction<1&&shape!=="pit"){
   const cap=m.fill?cutProfile:[[at,-w-pad,-depth-extraDepth],[at,-w-pad,0],...cutProfile,[at,w+pad,0],[at,w+pad,-depth-extraDepth]];
   poly(solid,cap.map(P),"var(--earth-light)");
   poly(solid,cap.map(P),"url(#earth-grain)",{stroke:"none"});
  }
  for(const f of surfaces){
   const p=clip(f.p,false);if(valid(p))poly(ghost,p.map(P),"var(--model-ghost)",{"fill-opacity":.13,stroke:"var(--primary)","stroke-dasharray":"4 3","stroke-width":.85});
  }
  if(fraction<1){
   const a=P([at,-w,0]),b=P([at,w,0]);
   line(scene,a,b,{stroke:"var(--primary)","stroke-width":1.1,"stroke-dasharray":"4 3"});
  }
 }
 const occupied=[],silhouette=ext.map(P);
 const iso=(a,b,k,gap,prefer)=>renderDimension(P(a),P(b),silhouette,{caption:cap(k),gap,prefer,occupied,fontSize:state.printExact?14:11},(a,b,attrs)=>line(svg,a,b,attrs),(x,y,t,attrs)=>label(svg,x,y,t,attrs));
 const longKey=shape==="pit"?"A":"l",widthKey=fields.includes("B")?"B":"b";
 // Reference the opening/base edges themselves, not the illustrative terrain shoulder.
 if(shape==="pit")iso(m.F[1],m.N[1],"a",12,[0,1]);
 iso(m.F[0],m.N[0],longKey,shape==="pit"?30:14,[0,1]);
 iso(m.N[0],m.N.at(-1),widthKey,14,[0,1]);
 // Vertical height/depth is on the opposite end from the width dimension.
 if(shape==="embankment")iso([0,-v[1]/2,0],m.F[1],"h",14,[-1,0]);
 else if(shape!=="steppedTrench"&&shape!=="variableTrench"){
  const bottom=m.F[1];iso([bottom[0],bottom[1],0],bottom,"h",14,[-1,0]);
 }
 label(svg,210,310,SHAPES[shape].label,{"font-size":12});
 label(svg,210,328,r?"Hrubý objem jednoho kusu: "+format(r.single)+" m³":"Hrubý objem: —",{"font-size":10,"font-weight":500});
 svg.setAttribute("aria-label",SHAPES[shape].label+"; "+fields.map(cap).join(", "));
 const sec=m.section,xx=sec.map(p=>p[0]),zz=sec.map(p=>p[1]),minX=Math.min(...xx),maxX=Math.max(...xx),minZ=Math.min(...zz),maxZ=Math.max(...zz);
 const secScale=Math.min(214/Math.max(maxX-minX,1e-12),74/Math.max(maxZ-minZ,1e-12));
 const Q=([x,z])=>[210+(x-(minX+maxX)/2)*secScale,104-(z-(minZ+maxZ)/2)*secScale];
 const q=sec.map(Q),left=Math.min(...q.map(p=>p[0])),right=Math.max(...q.map(p=>p[0])),top=Q([0,0])[1],bottom=Math.max(...q.map(p=>p[1]))+20;
 if(m.fill){poly(sectionSvg,[[30,top],[390,top],[390,top+14],[30,top+14]],"var(--earth-terrain)",{stroke:"none"});if(axisPlan?.changed){poly(sectionSvg,q,"var(--model-ghost)",{"fill-opacity":.25,stroke:"var(--primary)","stroke-dasharray":"4 3","data-part":"deduction"});if(reducedModel)poly(sectionSvg,reducedModel.section.map(Q),"var(--earth-soil)",{"data-part":"remaining"})}else poly(sectionSvg,q,"var(--earth-soil)") }
 else {poly(sectionSvg,[[30,top],...q,[390,top],[390,bottom],[30,bottom]],"var(--earth-soil)");line(sectionSvg,[30,top],[left,top],{stroke:"var(--earth-terrain)","stroke-width":3});line(sectionSvg,[right,top],[390,top],{stroke:"var(--earth-terrain)","stroke-width":3})}
 line(sectionSvg,[left,top],[right,top],{stroke:"var(--primary)","stroke-dasharray":"4 3"});
 if(shape==="variableTrench"&&fraction>0){const t=split.t,z=-(v[2]+(v[3]-v[2])*t);poly(sectionSvg,[[split.station,0],[split.station,z],[l,-v[3]],[l,0]].map(Q),"var(--model-ghost)",{"fill-opacity":.18,stroke:"var(--primary)","stroke-dasharray":"4 3","data-part":"deduction"})}
 const sectionOccupied=[];
 const d=(a,b,k,off,pref)=>renderDimension(Q(a),Q(b),q,{caption:cap(k),gap:off,prefer:pref,occupied:sectionOccupied,frame:[0,0,420,205],fontSize:state.printExact?14:11},(a,b,attrs)=>line(sectionSvg,a,b,attrs),(x,y,t,attrs)=>label(sectionSvg,x,y,t,attrs));
 if(shape==="variableTrench"){d([0,0],[l,0],"l",14,[0,-1]);d([0,0],[0,-v[2]],"h",16,[-1,0]);d([l,0],[l,-v[3]],"H",17,[1,0])}
 else if(shape==="embankment"){d([-v[2]/2,0],[v[2]/2,0],"B",15,[0,1]);d([-v[1]/2,v[3]],[v[1]/2,v[3]],"b",13,[0,-1]);d([w,0],[w,v[3]],"h",18,[1,0])}
 else {
  d([minX,0],[maxX,0],shape==="trench"?"b":"B",14,[0,-1]);
  const low=m.front.filter(p=>p[1]===-depth);
  if(low.length>=2&&shape!=="trench")d(low[0],low[low.length-1],"b",13,[0,1]);
  if(shape==="steppedTrench"){d([w,0],[w,-v[4]],"H",19,[1,0]);d([w,-v[4]],[w,-depth],"h",19,[1,0])}
  else d([w,0],[w,-depth],"h",19,[1,0]);
 }
 sectionSvg.setAttribute("aria-label",m.sectionType+" – "+SHAPES[shape].label);
 const add=(tag,txt,parent=extras)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e};
 add("strong",m.sectionType+" · rozměry");const row=add("div","");row.className="earth-dimensions";for(const k of fields){const item=add("span",cap(k),row);item.className=Object.hasOwn(preview.entered,k)?"entered":"unentered"}
 if(r&&fraction>0){
  const summary=add("div","Odečteno "+format(fraction*100)+" % délky · "+format(total)+" m³");summary.className="earth-cut-summary";
  if(total>r.total)summary.textContent+=" · Součet převyšuje hrubý objem";
 }
 if(r&&axisPlan?.changed){add("strong","Součty rozměrů – pouze náhled");for(const k of fields){const item=add("div",k+": "+formatDimension(axisPlan.original[k])+" − "+formatDimension(axisPlan.sum[k])+" = "+formatDimension(axisPlan.remaining[k])+" m");item.className="earth-cut-summary"}if(reduced.b<axisPlan.remaining.b)add("small","Koruna je v náhledu omezena šířkou základny.");}
 note.textContent=preview.notice+"Náhled jednoho kusu. "+(total>0&&Number.isFinite(total)?"Odečty celkem: "+format(total)+" m³. "+(proportional?(r?"Průhledný konec znázorňuje podíl odečtů z délky, nikoli jejich skutečnou polohu. ":"Podíl se zobrazí po doplnění hlavního tvaru. "):"Násyp se zmenšuje po odpovídajících rozměrech. "):"")+(axisPlan?.unmatched.length?"Rozměry bez odpovídající osy ("+axisPlan.unmatched.join(", ")+") nemění náhled. ":"")+(invalid?"Některé odečty nejsou úplné. ":"")+"Rezerva nemění geometrii.";
}
