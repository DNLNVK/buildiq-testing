import test from "node:test";
import assert from "node:assert/strict";
import {measure,calculate,format} from "./core.mjs";
const row=(shape,values,count="1",unit="m")=>({shape,count,values:Object.fromEntries(Object.entries(values).map(([k,v])=>[k,{raw:String(v).replace(".",","),unit}]))});
const near=(a,b)=>assert.ok(Math.abs(a-b)<=1e-10*Math.max(Math.abs(b),1e-20),a+" != "+b);
const integrate=(fn,L)=>{let sum=0;const n=10000;for(let i=0;i<n;i++)sum+=fn((i+.5)/n);return sum*L/n};
const cases=[
["rectangle","area",{a:7,b:3},21],["square","area",{a:3},9],["triangle","area",{a:6,h:4},12],["circle","area",{d:6},Math.PI*9],["trapezoid","area",{a:2,b:6,h:4},16],["ring","area",{D:6,d:2},8*Math.PI],
["cuboid","volume",{a:2,b:3,h:4},24],["cube","volume",{a:3},27],["cylinder","volume",{d:6,h:4},36*Math.PI],["cone","volume",{d:6,h:4},12*Math.PI],
["trench","earth",{l:7,b:2,h:3},42],["slopeTrench","earth",{l:7,b:2,B:6,h:3},84],["pit","earth",{a:2,b:3,A:6,B:9,h:4},104],["variableTrench","earth",{l:7,b:2,h:1,H:3},28],["steppedTrench","earth",{l:7,b:2,B:6,h:1,H:3},140],["embankment","earth",{l:7,b:2,B:6,h:3},84]];
for(const [shape,mode,values,expected] of cases)test("reference "+shape,()=>{near(measure(row(shape,values),mode).total,expected);near(measure(row(shape,Object.fromEntries(Object.entries(values).map(([k,v])=>[k,v*1000])),"3","mm"),mode).total,3*expected)});
test("independent numerical section integration",()=>{const v=measure(row("pit",{a:2,b:3,A:6,B:9,h:4}),"earth").total;assert.ok(Math.abs(v-integrate(t=>(2+4*t)*(3+6*t),4))<1e-6);const c=measure(row("cone",{d:6,h:4}),"volume").total;assert.ok(Math.abs(c-integrate(t=>Math.PI*(3*t)**2,4))<1e-6)});
test("mixed units and combined quantities",()=>{const a=row("cuboid",{a:2,b:3,h:4}),b=row("cube",{a:100},"2","cm"),c=row("cube",{a:500},"4","mm");const x=calculate(a,[c],"volume","10",[b]);near(x.total,28.05);assert.equal(format(x.total),"28,05")});
test("tiny values not discarded by display rounding",()=>{const a=row("cube",{a:.1},"100");near(calculate(a,[],"volume").total,.1);assert.equal(format(measure(row("cube",{a:.1}),"volume").total),"0,001")});
test("zero and invalid values",()=>{const a=row("cube",{a:1});near(calculate(a,[row("cube",{a:0})],"volume").total,1);assert.throws(()=>calculate(a,[row("cube",{a:2})],"volume"));assert.throws(()=>measure(row("cube",{a:0}),"volume"));assert.throws(()=>measure(row("ring",{D:2,d:3}),"area"));assert.throws(()=>measure(row("cube",{a:1},"1,5"),"volume"));assert.throws(()=>calculate(a,[],"volume","-1"));assert.throws(()=>measure(row("cube",{a:1},"1","km"),"volume"))});
test("equal deductions with floating point representation",()=>{const a=row("rectangle",{a:.3,b:1}),b=row("rectangle",{a:.1,b:1},"3");near(calculate(a,[b],"area").total,0)});
test("tolerance does not accept a material excess",()=>{assert.throws(()=>calculate(row("rectangle",{a:.3,b:1}),[row("rectangle",{a:.3000000001,b:1})],"area"));assert.throws(()=>calculate(row("cube",{a:.000001}),[row("cube",{a:.000002})],"volume"))});
test("large values and overflow",()=>{near(measure(row("cube",{a:1000000}),"volume").total,1e18);assert.throws(()=>measure({shape:"cube",count:"1",values:{a:{raw:"1"+"0".repeat(150),unit:"m"}}},"volume"))});
