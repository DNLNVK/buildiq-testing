import test from "node:test";
import assert from "node:assert/strict";
import {earthModel,drawEarth} from "./earth-geometry.mjs";
import {calculate,SHAPES} from "./core.mjs";
const cases=[["trench",[10,2,3],60],["slopeTrench",[10,2,4,3],90],["pit",[4,3,8,7,2],62.666666666666664],["variableTrench",[10,2,1,3],40],["steppedTrench",[10,2,4,1,2],100],["embankment",[10,2,4,3],90]];
class Node{constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.textContent=""}replaceChildren(){this.children=[]}append(...n){this.children.push(...n)}setAttribute(k,x){this.attrs[k]=String(x)}}
globalThis.document={createElementNS:(_,tag)=>new Node(tag),createElement:tag=>new Node(tag)};
const flat=n=>[n,...n.children.flatMap(flat)];
const row=(shape,vs)=>({shape,count:"1",values:Object.fromEntries(SHAPES[shape].fields.map((k,i)=>[k,{raw:String(vs[i]).replace(".",","),unit:"m"}]))});
for(const [shape,values,expected] of cases)test("Earth geometry "+shape,()=>{
 const m=earthModel(shape,values);
 assert.equal(m.F.length,m.N.length);
 assert.ok(m.faces.length>0);
 assert.ok(m.faces.flatMap(f=>f.p).flat().every(Number.isFinite));
 assert.ok(m.depth>0&&m.width>0&&m.length>0);
 assert.equal(m.fill,shape==="embankment");
 const main=row(shape,values),deductions=[row("cuboid",[1,1,1])];
 assert.ok(Math.abs(calculate(main,[],"earth","0").net-expected)<1e-9);
 const svg=new Node("svg"),sec=new Node("svg"),note=new Node("p"),extra=new Node("div");
 drawEarth(svg,sec,note,extra,{main,deductions});
 assert.ok(flat(svg).some(n=>n.attrs["data-earth-shape"]===shape));
 assert.ok(flat(sec).some(n=>n.tag==="polygon"));
 assert.ok(!flat(svg).concat(flat(sec),flat(extra)).some(n=>Object.values(n.attrs).some(x=>/NaN|Infinity|undefined/.test(x))));
 assert.match(note.textContent,/1,00 m³/);
});
test("pit top and bottom have correct lengths",()=>{
 const m=earthModel("pit",[4,3,8,7,2]);assert.equal(m.N[0][0]-m.F[0][0],8);assert.equal(m.N[1][0]-m.F[1][0],4);
});
test("variable trench section has different end depths",()=>{
 const m=earthModel("variableTrench",[10,2,1,3]);assert.equal(m.F[1][2],-1);assert.equal(m.N[1][2],-3);
});
