import { test } from "node:test";
import assert from "node:assert/strict";
import { layoutBatch,bounds } from "../src/features/studio/selection.js";
import { cropPreset,FULL_CROP } from "../src/features/studio/crop.js";
const obj=(x,y,width,height,rotation=0)=>({x,y,width,height,rotation});
test("rotation-aware batch alignment uses common visible edges",()=>{
 const a=obj(10,30,100,40,90),b=obj(180,60,50,50);
 assert.equal(layoutBatch([a,b],"left"),true);
 assert.ok(Math.abs(bounds(a).left-bounds(b).left)<1e-7);
 assert.equal(layoutBatch([a,b],"middle"),true);
 assert.equal(bounds(a).middle,bounds(b).middle);
});
test("distribute keeps outer objects fixed and makes equal edge gaps",()=>{
 const a=obj(0,0,20,20), b=obj(25,0,30,20), c=obj(100,0,20,20);
 assert.equal(layoutBatch([a,b,c],"horizontal"),true);
 assert.deepEqual([a.x,b.x,c.x],[0,45,100]);
 assert.equal(layoutBatch([a,b,c],"vertical"),false);
 b.locked=true;
 assert.equal(layoutBatch([a,b,c],"right"),false);
});
test("source presets use source pixel ratios, keep crop in bounds, and retain original",()=>{
 for(const [key,ratio] of [["square",1],["portrait",.75],["landscape",4/3]]) {
   const r=cropPreset(FULL_CROP,key,600,300);
   assert.ok(Math.abs(r.width*600/(r.height*300)-ratio)<1e-8);
   assert.ok(r.x>=0 && r.y>=0 && r.x+r.width<=1 && r.y+r.height<=1);
 }
 assert.deepEqual(cropPreset({x:.2,y:.2,width:.5,height:.5},"original",600,300),FULL_CROP);
 assert.equal(cropPreset(FULL_CROP,"square",10000,10),null);
});
