import test from "node:test";
import assert from "node:assert/strict";
import {layoutDimension} from "./dimension-layout.mjs";
const outline=[[70,60],[350,60],[350,220],[70,220]];
test("dimension lines lie outside projected silhouette",()=>{
 const d=layoutDimension([90,120],[330,120],outline,{caption:"d = 10 m",prefer:[0,1]});
 assert.ok(d.A[1]>220&&d.B[1]>220);
 assert.ok(d.extensions.every(e=>e.hidden));
 assert.equal(d.angle,0);
});
test("vertical dimension retains true reference height",()=>{
 const d=layoutDimension([210,180],[210,80],outline,{caption:"h",prefer:[1,0]});
 assert.ok(d.A[0]>350&&d.B[0]>350);
 assert.equal(Math.abs(d.A[1]-d.B[1]),100);
 assert.equal(Math.abs(d.angle),90);
});
test("collision handling allocates different label positions",()=>{
 const occupied=[];
 const a=layoutDimension([90,120],[330,120],outline,{caption:"a = 10 m",prefer:[0,1],occupied});
 const b=layoutDimension([100,120],[320,120],outline,{caption:"b = 8 m",prefer:[0,1],occupied});
 assert.notDeepEqual(a.t,b.t);
});
