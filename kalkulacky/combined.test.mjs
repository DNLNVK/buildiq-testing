import test from "node:test";import assert from "node:assert/strict";import {calculate} from "./core.mjs";
const v=raw=>({raw,unit:"m"}),row=(shape,values,count="1")=>({shape,count,values:Object.fromEntries(Object.entries(values).map(([k,x])=>[k,v(x)]))});
test("combined area with deduction and reserve",()=>{const a=row("square",{a:"5"}),b=row("circle",{d:"4"}),c=row("rectangle",{a:"2",b:"3"});const x=calculate(a,[c],"area","10",[b]);assert.ok(Math.abs(x.total-(25+4*Math.PI-6)*1.1)<1e-10);assert.equal(x.primary.total,25)});
test("deduction may exceed main but not combined gross",()=>{const a=row("cube",{a:"1"}),b=row("cube",{a:"2"}),c=row("cube",{a:"2"});assert.equal(calculate(a,[c],"volume","0",[b]).net,1);assert.throws(()=>calculate(a,[c],"volume","0"))});
test("earthwork and volume count",()=>{const a=row("trench",{l:"2",b:"2",h:"1"}),b=row("cube",{a:"2"},"2");assert.equal(calculate(a,[],"earth","0",[b]).total,20);assert.throws(()=>calculate(a,[],"area","0",[b]))});
