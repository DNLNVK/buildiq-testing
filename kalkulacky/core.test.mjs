import test from "node:test";
import assert from "node:assert/strict";
import {decimal,metres,rectangle,cuboid,withReserve,format,calculate,measure} from "./core.mjs";
test("strict Czech decimal",()=>{assert.equal(decimal("2,45"),2.45);for(const v of ["2.45","-2","1e3","1 000","","2,","NaN","0","2,3,4"])assert.throws(()=>decimal(v));assert.equal(decimal("0",{allowZero:true}),0);assert.throws(()=>decimal("2,5",{integer:true}));});
test("length units",()=>{assert.equal(metres("250","mm"),0.25);assert.equal(metres("25","cm"),0.25);assert.equal(metres("0,25","m"),0.25);assert.throws(()=>metres("2","km"));});
test("rectangle and cuboid",()=>{assert.deepEqual(rectangle(12,8),{area:96,perimeter:40});assert.deepEqual(cuboid(12,8,0.25),{volume:24,surface:202});assert.throws(()=>cuboid(-1,2,3));assert.throws(()=>rectangle(Number.MAX_VALUE,2));});
test("reserve and formatting",()=>{assert.equal(withReserve(24,0),24);assert.equal(withReserve(24,10),26.400000000000002);assert.throws(()=>withReserve(24,-1));assert.equal(format(2.45),"2,45");assert.notEqual(format(1e-8),"0");});

const row=(shape,values,count="1")=>({shape,count,values:Object.fromEntries(Object.entries(values).map(([k,raw])=>[k,{raw,unit:"m"}]))});
test("multiple repeated independent deductions",()=>{const main=row("cuboid",{a:"12",b:"8",h:"0,25"});const d=row("cuboid",{a:"0,5",b:"0,5",h:"0,25"},"4");const c=row("cylinder",{d:"0,2",h:"0,25"},"2");const x=calculate(main,[d,c],"volume");assert.ok(Math.abs(x.net-(24-0.25-Math.PI*0.005))<1e-12);assert.throws(()=>calculate(main,[row("cube",{a:"4"})],"volume"));});
test("area deductions",()=>{const x=calculate(row("rectangle",{a:"10",b:"4"}),[row("rectangle",{a:"1",b:"2"},"3")],"area","10");assert.equal(x.net,34);assert.ok(Math.abs(x.total-37.4)<1e-12);});
test("geometry cases",()=>{for(const [shape,vals,mode,expected] of [["square",{a:"3"},"area",9],["triangle",{a:"4",h:"3"},"area",6],["circle",{d:"2"},"area",Math.PI],["trapezoid",{a:"4",b:"2",h:"3"},"area",9],["ring",{D:"4",d:"2"},"area",3*Math.PI],["cube",{a:"2"},"volume",8],["cone",{d:"2",h:"3"},"volume",Math.PI]])assert.ok(Math.abs(measure(row(shape,vals),mode).total-expected)<1e-12);assert.throws(()=>measure(row("ring",{D:"2",d:"3"}),"area"));});
