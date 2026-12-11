import test from "node:test";
import assert from "node:assert/strict";
import {createWorksheet,describeInputs} from "./worksheet.mjs";
test("snapshots independent, rename and remove",()=>{const w=createWorksheet(),source={name:"A",inputs:[{values:"1"}]};const id=w.add(source);source.inputs[0].values="2";assert.equal(w.list()[0].inputs[0].values,"1");w.rename(id,"B");assert.equal(w.list()[0].name,"B");w.remove(id);assert.equal(w.list().length,0)});
test("session clear and copy isolation",()=>{const w=createWorksheet();w.add({name:"A"});const x=w.list();x[0].name="B";assert.equal(w.list()[0].name,"A");w.clear();assert.equal(w.list().length,0);assert.equal(w.add({name:"C"}),1)});
test("original units and quantity retained",()=>{const r={shape:"x",count:"2",values:{a:{raw:"250",unit:"mm"}}};const x=describeInputs({main:r,deductions:[r]},{x:{label:"Tvar",fields:["a"]}});assert.equal(x.length,2);assert.ok(x[0].values.includes("250 mm; počet: 2"))});

import {groupPrintShapes} from "./worksheet.mjs";
test("print shapes pair inputs, calculations and figures, including sections",()=>{const inputs=[{label:"Kvádr"},{label:"Válec"},{label:"Kužel"}],steps=[{formula:"A"},{formula:"B"},{formula:"C"},{formula:"sum"}];const x=groupPrintShapes(inputs,steps,[["a"],["b","section"],["c"]]);assert.equal(x.shapes[1].step.formula,"B");assert.deepEqual(x.shapes[1].figures,["b","section"]);assert.equal(x.shapes[2].input.label,"Kužel");assert.equal(x.summary[0].formula,"sum")});
test("missing figures do not shift next shape",()=>{const x=groupPrintShapes([{label:"A"},{label:"B"}],[{formula:"1"},{formula:"2"}],[[""],["b"]]);assert.deepEqual(x.shapes[0].figures,[]);assert.deepEqual(x.shapes[1].figures,["b"]);assert.throws(()=>groupPrintShapes([{}],[{}],[]))});
