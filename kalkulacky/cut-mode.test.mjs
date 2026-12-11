import test from "node:test";
import assert from "node:assert/strict";
import {aggregateCuts,usesProportionalCut,deductionFraction,remainingArc} from "./cut-layout.mjs";
test("UI-GEO-03 exact mode partition",()=>{
 for(const s of ["circle","ring","cylinder","cone","trench","slopeTrench","pit","variableTrench","steppedTrench"])assert.ok(usesProportionalCut(s));
 for(const s of ["rectangle","square","triangle","trapezoid","cuboid","cube","embankment"])assert.ok(!usesProportionalCut(s));
});
test("UI-GEO-03 area/volume share and angular sector",()=>{
 assert.equal(deductionFraction(100,25),.25);assert.equal(deductionFraction(100,125),1);assert.equal(deductionFraction(undefined,25),0);
 const arc=remainingArc(10,.25),cross=arc.slice(1).reduce((s,p,i)=>s+arc[i][0]*p[1]-arc[i][1]*p[0],0);
 assert.ok(Math.abs(cross/2/(Math.PI*25)-.75)<.002);assert.equal(remainingArc(10,1).length,0);
});
test("UI-GEO-03 embankment and cuboid axis reductions",()=>{
 const main={shape:"embankment",values:[10,6,10,5]};
 const p=aggregateCuts(main,[{shape:"cuboid",values:[1,2,3],count:1},{shape:"embankment",values:[2,1,2,0],count:1}]);
 assert.deepEqual(p.remaining,{l:7,b:3,B:8,h:2});
});
