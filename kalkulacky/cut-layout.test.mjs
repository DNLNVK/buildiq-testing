import test from "node:test";
import assert from "node:assert/strict";
import {measure,calculate,SHAPES} from "./core.mjs";
import {aggregateCuts} from "./cut-layout.mjs";
const row=(shape,vs,count=1)=>({shape,count:String(count),values:Object.fromEntries(SHAPES[shape].fields.map((k,i)=>[k,{raw:String(vs[i]).replace(".",","),unit:"m"}]))});
test("K01: axis sums including zero height are independent of net volume",()=>{
 const main=row("cuboid",[5,5,5]), deductions=[row("cuboid",[1,2,3]),row("cuboid",[1,1,0])];
 const result=calculate(main,deductions,"volume","0");
 const p=aggregateCuts({...result.gross,shape:main.shape},result.rows.map((r,i)=>({...r,shape:deductions[i].shape})));
 assert.deepEqual(p.sum,{a:2,b:3,h:3});
 assert.deepEqual(p.remaining,{a:3,b:2,h:2});
 assert.equal(result.deducted,6);
 assert.equal(result.net,119);
 assert.equal(result.rows[1].total,0);
 assert.throws(()=>measure(row("cuboid",[1,1,0]),"volume"),RangeError);
 assert.throws(()=>calculate(main,[row("cuboid",[1,1,-1])],"volume"),RangeError);
});
test("K01: count and clamping are visual only",()=>{
 const main=row("cuboid",[5,5,5]),deductions=[row("cuboid",[3,1,0],2)];
 const result=calculate(main,deductions,"volume","0");
 const p=aggregateCuts({...result.gross,shape:main.shape},result.rows.map((r,i)=>({...r,shape:deductions[i].shape})));
 assert.deepEqual(p.sum,{a:6,b:2,h:0});assert.deepEqual(p.remaining,{a:0,b:3,h:5});
 assert.equal(result.net,125);
});
