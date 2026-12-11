// Temporary calculation snapshots; deliberately no browser storage.
export function createWorksheet(){
 let entries=[],next=1;
 return {add(data){const entry=JSON.parse(JSON.stringify(data));entry.id=next++;entries.push(entry);return entry.id},list(){return JSON.parse(JSON.stringify(entries))},remove(id){entries=entries.filter(e=>e.id!==id)},rename(id,name){const e=entries.find(x=>x.id===id);if(e&&name.trim())e.name=name.trim()},clear(){entries=[];next=1}};
}
export function captureSVG(svg,prefix){
 if(!svg||!svg.children.length)return "";
 const clone=svg.cloneNode(true),vars=getComputedStyle(svg);
 const ids=new Map(Array.from(clone.querySelectorAll("[id]"),n=>[n.id,prefix+n.id]));
 for(const n of [clone,...clone.querySelectorAll("*")]){
  for(const a of Array.from(n.attributes)){
   let v=a.value.replace(/var\((--[\w-]+)\)/g,(_,k)=>vars.getPropertyValue(k).trim()||"#777");
   v=v.replace(/url\(#([^\)]+)\)/g,(m,k)=>ids.has(k)?"url(#"+ids.get(k)+")":m);
   if(a.name==="id")v=ids.get(v)||prefix+v;
   if((a.name==="href"||a.name==="xlink:href")&&v.startsWith("#")&&ids.has(v.slice(1)))v="#"+ids.get(v.slice(1));
   n.setAttribute(a.name,v);
  }
 }
 clone.removeAttribute("id");clone.setAttribute("xmlns","http://www.w3.org/2000/svg");
 return new XMLSerializer().serializeToString(clone);
}
export function describeInputs(state,shapes){
 return [state.main,...(state.additions??[]),...state.deductions].map((r,i)=>({label:(i?(i<=(state.additions??[]).length?"Přičtený tvar "+i:"Odečet "+(i-(state.additions??[]).length))+(r.name?" – "+r.name:""):"Hlavní tvar")+" · "+shapes[r.shape].label,values:shapes[r.shape].fields.map(k=>k+" = "+r.values[k].raw+" "+r.values[k].unit).join("; ")+"; počet: "+r.count}));
}

// Each input and its calculation step share an ordered shape index. Technical sections stay with their parent.
export function groupPrintShapes(inputs,steps,figureGroups){
 if(inputs.length>steps.length||inputs.length!==figureGroups.length)throw new RangeError("Nesoulad položek výpočtového listu.");
 return {shapes:inputs.map((input,i)=>({input,step:steps[i],figures:figureGroups[i].filter(Boolean)})),summary:steps.slice(inputs.length)};
}
