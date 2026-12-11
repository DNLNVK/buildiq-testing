import test from "node:test";
import assert from "node:assert/strict";
import {SHAPES,calculate} from "./core.mjs";
import {createPreview,PREVIEW_DEFAULTS} from "./geometry-preview.mjs";
import {drawGeometry} from "./geometry.mjs";
import {drawEarth} from "./earth-geometry.mjs";
class Node{constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.textContent=""}replaceChildren(){this.children=[]}append(...n){this.children.push(...n)}setAttribute(k,x){this.attrs[k]=String(x)}}
globalThis.document={createElementNS:(_,tag)=>new Node(tag),createElement:tag=>new Node(tag)};
const flat=n=>[n,...n.children.flatMap(flat)];
const row=(shape,vs={})=>({shape,count:"1",values:Object.fromEntries(SHAPES[shape].fields.map(k=>[k,{raw:vs[k]??"",unit:"m"}]))});
for(const [shape,s] of Object.entries(SHAPES))test("UI-GEO-01 "+shape,()=>{
 for(let i=0;i<=s.fields.length;i++){
  const main=row(shape,Object.fromEntries(s.fields.slice(0,i).map((k,j)=>[k,String(PREVIEW_DEFAULTS[shape][j]).replace(".",",")])));
  const before=JSON.stringify(main),p=createPreview(main,s.mode),svg=new Node("svg"),sec=new Node("svg"),note=new Node("p"),extra=new Node("div");
  if(s.mode==="earth")drawEarth(svg,sec,note,extra,{main,deductions:[]});else drawGeometry(svg,note,{main,deductions:[]},s.mode,extra);
  const nodes=flat(svg).concat(flat(sec),flat(extra));
  assert.ok(nodes.some(n=>n.tag==="polygon"||n.tag==="path"));
  assert.ok(!nodes.some(n=>Object.values(n.attrs).some(x=>/NaN|Infinity|undefined/.test(x))));
  assert.equal(JSON.stringify(main),before);
  for(const k of p.keys)assert.ok(nodes.some(n=>n.textContent.includes(p.label(k))));
  if(i<s.fields.length)assert.throws(()=>calculate(main,[],s.mode,"0"));
  else assert.ok(p.complete);
 }
});
test("UI-GEO-01 live inputs, unit conversion and constraints",()=>{
 const main=row("cuboid",{a:"500"});main.values.a.unit="cm";
 const p=createPreview(main,"volume");assert.deepEqual(p.values,[5,10,10]);assert.equal(p.label("a"),"a = 5 m");assert.equal(p.label("b"),"b");
 const ring=createPreview(row("ring",{d:"20"}),"area");assert.ok(ring.values[0]>20&&!ring.complete);
 const pit=createPreview(row("pit",{a:"20",A:"10"}),"earth");assert.ok(pit.adjusted.includes("a")&&!pit.complete);
 assert.equal(calculate(row("cuboid",{a:"5",b:"8",h:"12"}),[],"volume","0").total,480);
});
