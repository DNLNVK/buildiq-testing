import {measure,format} from "./core.mjs";
const ns="http://www.w3.org/2000/svg";
export function drawGeometry(svg,note,state,mode,angle){
 svg.replaceChildren();const r=measure(state.main,mode),shape=state.main.shape,v=r.values;
 let sum=0,invalid=false;for(const d of state.deductions){try{sum+=measure(d,mode).total}catch{invalid=true}}
 const fraction=Math.min(1,sum/r.total);
 const add=(tag,attrs,txt)=>{const e=document.createElementNS(ns,tag);for(const [k,val] of Object.entries(attrs))e.setAttribute(k,val);if(txt)e.textContent=txt;svg.append(e);return e};
 const polygon=(p,fill,opacity=1)=>add("polygon",{points:p.map(q=>q.join(",")).join(" "),fill,opacity,stroke:"var(--quiet)","stroke-width":0.8,"stroke-linejoin":"round"});
 const label=(x,y,t)=>add("text",{x,y,fill:"var(--ink)","font-size":12,"text-anchor":"middle"},t);
 const circle=(d)=>Array.from({length:64},(_,i)=>[d/2*Math.cos(i*Math.PI/32),d/2*Math.sin(i*Math.PI/32)]);
 let a=v[0],b=v[1]??a,h=0,foot;
 if(shape==="cuboid"){h=v[2];foot=[[0,0],[a,0],[a,b],[0,b]]}
 else if(shape==="cube"){h=a;b=a;foot=[[0,0],[a,0],[a,a],[0,a]]}
 else if(shape==="cylinder"||shape==="cone"){h=v[1];b=a;foot=circle(a)}
 else if(shape==="circle"||shape==="ring"){b=a;foot=circle(a)}
 else if(shape==="triangle"){foot=[[0,0],[a,0],[a/2,b]]}
 else if(shape==="trapezoid"){b=v[1];h=0;foot=[[0,0],[a,0],[(a+b)/2,v[2]],[(a-b)/2,v[2]]]}
 else {foot=[[0,0],[a,0],[a,b],[0,b]]}
 const max=Math.max(...foot.flat().map(Math.abs),h),scale=180/max;
 const project=(x,y,z=0)=>mode==="area"?[x*scale,y*scale]:[(x*Math.cos(angle)-y*Math.sin(angle))*scale,(x*Math.sin(angle)+y*Math.cos(angle))*scale*.48-z*scale];
 const top=foot.map(([x,y])=>project(shape==="cone"?0:x,shape==="cone"?0:y,h)),bottom=foot.map(([x,y])=>project(x,y));
 const all=[...top,...bottom],cx=(Math.min(...all.map(p=>p[0]))+Math.max(...all.map(p=>p[0])))/2,cy=(Math.min(...all.map(p=>p[1]))+Math.max(...all.map(p=>p[1])))/2;
 const shift=p=>[210+p[0]-cx,142+p[1]-cy];
 const T=top.map(shift),B=bottom.map(shift);
 for(let i=0;i<9;i++){let x=35+i*43;add("path",{d:"M"+x+" 35 L"+x+" 255 M35 "+(35+i*27)+" H385",stroke:"var(--border)","stroke-width":0.5,opacity:.45})}
 if(mode==="volume"){let faces=B.map((p,i)=>({i,depth:(p[1]+B[(i+1)%B.length][1])/2})).sort((a,b)=>a.depth-b.depth);for(const {i} of faces){let k=(i+1)%B.length;polygon([B[i],B[k],T[k],T[i]],"var(--model-side)")}}
 polygon(T,"var(--model-top)");
 if(shape==="ring"){polygon(circle(v[1]).map(p=>shift(project(...p))),"var(--surface)")}
 // Equivalent fraction strip, not a spatial Boolean cut. Clip to the visible silhouette.
 if(fraction>0){const defs=add("defs",{}),clip=document.createElementNS(ns,"clipPath");clip.id="cut-silhouette";defs.append(clip);for(const p of [T,...(mode==="volume"?B.map((q,i)=>[q,B[(i+1)%B.length],T[(i+1)%B.length],T[i]]):[])]){const e=document.createElementNS(ns,"polygon");e.setAttribute("points",p.map(q=>q.join(",")).join(" "));clip.append(e)}
 const min=Math.min(...B.map(p=>p[0]),...T.map(p=>p[0])),maxX=Math.max(...B.map(p=>p[0]),...T.map(p=>p[0]));const width=(maxX-min)*fraction;
 add("rect",{x:maxX-width,y:0,width,height:280,fill:"var(--surface)",opacity:.78,"clip-path":"url(#cut-silhouette)"});
 add("path",{d:"M"+(maxX-width)+" 0 V280",stroke:"var(--primary)","stroke-dasharray":"5 4","clip-path":"url(#cut-silhouette)"});
 }
 const keys=shape==="ring"?["D","d"]:shape==="trapezoid"?["a","b","h"]:shape==="triangle"?["a","h"]:shape==="cuboid"?["a","b","h"]:shape==="cylinder"||shape==="cone"?["d","h"]:shape==="circle"?["d"]:shape==="cube"||shape==="square"?["a"]:["a","b"];
 label(210,282,keys.map((k,i)=>k+" = "+format(v[i])+" m").join("  ·  "));
 label(210,306,"Počet kusů: "+r.count);
 note.textContent=(invalid?"Některé odečty nejsou úplné. ":"")+(sum>r.total?"Odečty překračují hlavní hodnotu. ":sum>0?"Odečtený podíl: "+format(fraction*100)+" %. ":"")+"Náhled jednoho kusu; průhledný pás je schematický.";
}
