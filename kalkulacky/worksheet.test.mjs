import test from "node:test";
import assert from "node:assert/strict";
import {createWorksheet,describeInputs} from "./worksheet.mjs";
test("snapshots independent, rename and remove",()=>{const w=createWorksheet(),source={name:"A",inputs:[{values:"1"}]};const id=w.add(source);source.inputs[0].values="2";assert.equal(w.list()[0].inputs[0].values,"1");w.rename(id,"B");assert.equal(w.list()[0].name,"B");w.remove(id);assert.equal(w.list().length,0)});
test("session clear and copy isolation",()=>{const w=createWorksheet();w.add({name:"A"});const x=w.list();x[0].name="B";assert.equal(w.list()[0].name,"A");w.clear();assert.equal(w.list().length,0);assert.equal(w.add({name:"C"}),1)});
test("original units and quantity retained",()=>{const r={shape:"x",count:"2",values:{a:{raw:"250",unit:"mm"}}};const x=describeInputs({main:r,deductions:[r]},{x:{label:"Tvar",fields:["a"]}});assert.equal(x.length,2);assert.ok(x[0].values.includes("250 mm; počet: 2"))});
