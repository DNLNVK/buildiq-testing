import test from "node:test";
import assert from "node:assert/strict";
import {earthModel,earthDeductionFraction,splitEarthLength} from "./earth-geometry.mjs";
test("earth deduction ratio is total deducted divided by gross",()=>{
 assert.equal(earthDeductionFraction(60,15),.25);assert.equal(earthDeductionFraction(60,80),1);assert.equal(earthDeductionFraction(undefined,15),0);assert.equal(earthDeductionFraction(60,0),0);
});
test("length reduction is independent of cross section",()=>{
 for(const [shape,values] of [["trench",[10,2,3]],["slopeTrench",[10,2,4,3]],["pit",[4,3,8,7,2]],["variableTrench",[10,2,1,3]],["steppedTrench",[10,2,4,1,2]],["embankment",[10,2,4,3]]]){
  const m=earthModel(shape,values),cut=splitEarthLength(m,.25);
  assert.equal(cut.station,m.length*.75);
  assert.ok(cut.cut.flat().every(Number.isFinite));
 }
});
