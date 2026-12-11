import test from "node:test";
import assert from "node:assert/strict";
import {locateShape,shapeCards} from "./shape-selection.mjs";
const state={main:{name:"main"},additions:[{name:"A"},{name:"B"}],deductions:[{name:"D"}]};
test("cards contain all rows in stable calculation order",()=>{assert.deepEqual(shapeCards(state).map(x=>x.row.name),["main","A","B","D"])});
test("selection follows identity when earlier rows are removed",()=>{const s={...state,additions:[...state.additions]};const row=s.additions[1];s.additions.shift();assert.equal(locateShape(s,row).index,0);assert.equal(locateShape(s,row).row,row)});
test("deleted or foreign selection returns to main",()=>{assert.equal(locateShape(state,{}).row,state.main);assert.equal(locateShape(state,state.deductions[0]).kind,"deductions")});
test("selection does not change calculation data",()=>{const before=JSON.stringify(state);for(const x of shapeCards(state))locateShape(state,x.row);assert.equal(JSON.stringify(state),before)});
