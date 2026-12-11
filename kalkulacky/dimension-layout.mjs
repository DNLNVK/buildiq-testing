// UI-GEO-02: dimensions in projected screen space. No numerical geometry is changed.
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const add=(a,b,t)=>[a[0]+b[0]*t,a[1]+b[1]*t];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
export function convexHull(points){
 const p=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const half=xs=>{const out=[];for(const x of xs){while(out.length>=2&&cross(sub(out.at(-1),out.at(-2)),sub(x,out.at(-1)))<=1e-8)out.pop();out.push(x)}return out};
 const lo=half(p),hi=half(p.slice().reverse());
 return [...lo.slice(0,-1),...hi.slice(0,-1)];
}
// Find the exit along an extension ray. The portion inside the projected envelope is dashed.
function rayExit(p,n,hull){
 let hi=Infinity,lo=0;
 for(let i=0;i<hull.length;i++){
  const a=hull[i],edge=sub(hull[(i+1)%hull.length],a),q=cross(edge,sub(p,a)),d=cross(edge,n);
  if(Math.abs(d)<1e-9){if(q< -1e-7)return 0;continue}
  const t=-q/d;if(d<0)hi=Math.min(hi,t);else lo=Math.max(lo,t);
 }
 return hi>=lo&&Number.isFinite(hi)?Math.max(0,hi):0;
}
const intersects=(a,b)=>a.x0<b.x1+3&&a.x1>b.x0-3&&a.y0<b.y1+3&&a.y1>b.y0-3;
export function layoutDimension(a,b,outline,{prefer=[0,1],gap=14,caption="",occupied=[],frame=[0,0,420,290],fontSize=11}={}){
 const delta=sub(b,a),len=Math.hypot(...delta);
 if(len<1e-7)return null;
 const u=delta.map(x=>x/len);let n=[-u[1],u[0]];
 if(dot(n,prefer)<0)n=n.map(x=>-x);
 const hull=convexHull(outline),support=Math.max(0,...outline.map(p=>dot(sub(p,a),n)));
 let angle=Math.atan2(u[1],u[0])*180/Math.PI;
 if(angle>90)angle-=180;if(angle< -90)angle+=180;
 const rad=angle*Math.PI/180,tw=Math.min(210,Math.max(8,caption.length*6.15*fontSize/11)),th=fontSize+1;
 const hw=(Math.abs(Math.cos(rad))*tw+Math.abs(Math.sin(rad))*th)/2,hh=(Math.abs(Math.sin(rad))*tw+Math.abs(Math.cos(rad))*th)/2;
 let best=null;
 for(let lane=0;lane<=5;lane++){
  const offset=support+gap+lane*11,A=add(a,n,offset),B=add(b,n,offset),mid=add(A,u,len/2);
  for(const shift of [0,-Math.max(12,len*.20),Math.max(12,len*.20),-Math.max(24,len*.4),Math.max(24,len*.4)]){
   const t=add(add(mid,n,Math.max(12,fontSize)),u,shift),box={x0:t[0]-hw,x1:t[0]+hw,y0:t[1]-hh,y1:t[1]+hh};
   const overlap=occupied.filter(x=>intersects(box,x)).length;
   const spill=Math.max(0,frame[0]+3-box.x0)+Math.max(0,box.x1-frame[2]+3)+Math.max(0,frame[1]+3-box.y0)+Math.max(0,box.y1-frame[3]+3);
   const lineSpill=[A,B].reduce((s,p)=>s+Math.max(0,frame[0]-p[0],p[0]-frame[2])+Math.max(0,frame[1]-p[1],p[1]-frame[3]),0);
   const score=overlap*10000+spill*100+lineSpill*100+lane*3+Math.abs(shift)*.1;
   if(!best||score<best.score)best={A,B,t,box,offset,score,angle,n,u,len};
   if(score===0)break;
  }
  if(best.score===0)break;
 }
 occupied.push(best.box);
 const {A,B,n:normal,u:axis,t,offset}=best;
 const extensions=[a,b].map((p,i)=>{const end=add(i?B:A,normal,4),exit=Math.min(offset,rayExit(p,normal,hull));return {p,exit:add(p,normal,exit),end,hidden:exit>1.5}});
 // Small technical slash marks remain readable even for very short dimensions.
 const ticks=[A,B].map(p=>[add(add(p,axis,-3),normal,-3),add(add(p,axis,3),normal,3)]);
 return {...best,extensions,ticks,caption};
}
export function renderDimension(a,b,outline,opts,line,label){
 const d=layoutDimension(a,b,outline,opts);if(!d)return null;
 const style={stroke:"var(--model-dim)","stroke-width":.72,fill:"none","stroke-linecap":"round"};
 for(const ex of d.extensions){
  if(ex.hidden)line(ex.p,ex.exit,{...style,opacity:.38,"stroke-dasharray":"2 3","data-dim-role":"hidden-extension"});
  line(ex.hidden?ex.exit:ex.p,ex.end,{...style,opacity:.68,"data-dim-role":"extension"});
 }
 line(d.A,d.B,{...style,"data-dim-role":"dimension","data-dim-label":d.caption});
 for(const tick of d.ticks)line(...tick,{...style,"data-dim-role":"tick"});
 label(d.t[0],d.t[1],d.caption,{"dominant-baseline":"central",transform:"rotate("+d.angle+" "+d.t[0]+" "+d.t[1]+")","stroke-width":2.5,"font-size":opts.fontSize??11,"data-dim-role":"label"});
 return d;
}
