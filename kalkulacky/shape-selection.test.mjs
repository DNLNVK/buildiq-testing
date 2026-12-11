import test from "node:test";
import assert from "node:assert/strict";
import {locateShape,shapeCards,otherShapeCards,shapeDisplayName,nextShapeName} from "./shape-selection.mjs";
const state={main:{name:"main"},additions:[{name:"A"},{name:"B"}],deductions:[{name:"D"}]};
test("cards contain all rows in stable calculation order",()=>{assert.deepEqual(shapeCards(state).map(x=>x.row.name),["main","A","B","D"])});
test("selection follows identity when earlier rows are removed",()=>{const s={...state,additions:[...state.additions]};const row=s.additions[1];s.additions.shift();assert.equal(locateShape(s,row).index,0);assert.equal(locateShape(s,row).row,row)});
test("deleted or foreign selection returns to main",()=>{assert.equal(locateShape(state,{}).row,state.main);assert.equal(locateShape(state,state.deductions[0]).kind,"deductions")});
test("selection does not change calculation data",()=>{const before=JSON.stringify(state);for(const x of shapeCards(state))locateShape(state,x.row);assert.equal(JSON.stringify(state),before)});

test("selected row is shown only in the large viewport",()=>{for(const x of shapeCards(state)){const others=otherShapeCards(state,x.row);assert.equal(others.length,3);assert.ok(!others.some(y=>y.row===x.row));assert.deepEqual(others.map(y=>y.kind),shapeCards(state).filter(y=>y.row!==x.row).map(y=>y.kind));}});
test("main card returns whenever another row is selected",()=>{assert.equal(otherShapeCards(state,state.deductions[0])[0].row,state.main);assert.equal(otherShapeCards({main:state.main,additions:[],deductions:[]},state.main).length,0)});

test("short default names and custom labels",()=>{
 assert.equal(shapeDisplayName("main",null,{}),"Hlavní tvar");
 assert.equal(shapeDisplayName("additions",0,{}),"Přípočet 1");
 assert.equal(shapeDisplayName("deductions",1,{name:"  "}),"Odečet 2");
 assert.equal(shapeDisplayName("additions",2,{name:"Deska",defaultName:"Přípočet 1"}),"Deska");
 assert.equal(shapeDisplayName("additions",2,{name:"",defaultName:"Přípočet 1"}),"Přípočet 1");
});
test("default labels stay unique among existing rows",()=>{
 assert.equal(nextShapeName("additions",[{name:"Deska",defaultName:"Přípočet 1"},{name:"Přípočet 2"}]),"Přípočet 3");
 assert.equal(nextShapeName("deductions",[{name:"Odečet 1"}]),"Odečet 2");
});
