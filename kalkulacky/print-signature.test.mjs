import test from "node:test";
import assert from "node:assert/strict";
import {buildSignatureSnapshot} from "./print-signature.mjs";
import {createPreview} from "./geometry-preview.mjs";
const row=(a,b,h,name="",count="1")=>({shape:"cuboid",name,count,values:{a:{raw:a,unit:"m"},b:{raw:b,unit:"m"},h:{raw:h,unit:"m"}}});
test("Signature preserves real values and totals, independent item figures",()=>{
 const main=row("12","8","0,25","Deska"),add=row("4","2","0,25","Rozšíření"),cut=row("2","1","0,25","Prostup");
 const state={main,additions:[add],deductions:[cut],reserve:"5"},seen=[];
 const s=buildSignatureSnapshot(state,"volume",[...Array.from({length:3},(_,i)=>({label:"Tvar",formula:String(i)})),{label:"Souhrn",formula:"výsledek"}],"x-",(r,p,d)=>{seen.push([r.name,p,d]);return [r.name]});
 assert.equal(s.numbers.gross,26);assert.equal(s.numbers.deducted,.5);assert.equal(s.numbers.net,25.5);assert.equal(s.numbers.total,26.775000000000002);
 assert.deepEqual(s.shapes.map(x=>x.kind),["primary","addition","deduction"]);
 assert.deepEqual(s.shapes[0].numeric.values,[12,8,.25]);
 assert.deepEqual(seen,[["Deska","x-0-",false],["Rozšíření","x-1-",false],["Prostup","x-2-",true]]);
 assert.equal(s.summary.length,1);
});
test("Print preview does not replace valid zero by placeholder",()=>{
 const r=row("1","2","0");
 const p=createPreview(r,"volume",{printExact:true});assert.deepEqual(p.values,[1,2,0]);assert.equal(p.label("h"),"h = 0 m");assert.equal(p.actual.total,0);
 assert.equal(createPreview(r,"volume").complete,false);
});

test("Signature snapshot preserves local and global reserves",()=>{const main={...row("10","2","1"),localReserveEnabled:true,localReserve:"10"};const state={main,additions:[row("10","1","1")],deductions:[],reserve:"5"};const s=buildSignatureSnapshot(state,"volume",[{label:"Hlavní",formula:"dílčí rezerva"},{label:"Tvar",formula:"10"}],"x-",()=>[]);assert.equal(s.numbers.localReserve,2);assert.equal(s.numbers.reserveBase,32);assert.ok(Math.abs(s.numbers.reserve-1.6)<1e-10);assert.equal(s.total,"33,60 m³");assert.equal(s.shapes[0].numeric.reservePercent,10)});
