import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read=(path)=>readFileSync(new URL(path,import.meta.url),"utf8");
const lab=read("../js/ecg/ecg-education-lab.js"),scene=read("../js/ecg/scene.js"),template=read("../js/ecg/template.html");
const manifest=JSON.parse(read("../../for ApK/android-content/ecg/assets/models/thorax.json"));
const apkStyles=read("../../for ApK/ecg-source/css/styles.css");
function electrode(id){const block=lab.match(new RegExp("\\{id:'"+id+"'[^}]*\\}"));assert.ok(block,"electrode "+id+" exists");return block[0]}
const landmarkBlock=lab.match(/const PRECORDIAL_MODEL_COORDS = Object.freeze\(\{([\s\S]*?)\}\);/);
assert.ok(landmarkBlock,"precordial model landmark constants exist");
const precordialConstants=Object.fromEntries([...landmarkBlock[1].matchAll(/([A-Za-z]\w*):\s*(-?(?:\d+(?:\.\d*)?|\.\d+))/g)].map(m=>[m[1],Number(m[2])]));
function coord(id,axis){
 const item=electrode(id),key=axis+":",start=item.indexOf(key);
 assert.ok(start>=0,id+" has "+axis+" coordinate");
 const begin=start+key.length;let depth=0,end=begin;
 for(;end<item.length;end++){
  const ch=item[end];
  if(ch==="(")depth++;
  else if(ch===")")depth--;
  else if((ch===","||ch==="}")&&depth===0)break;
 }
 const expression=item.slice(begin,end).trim();
 const direct=expression.match(/^PRECORDIAL_MODEL_COORDS\.(\w+)$/);
 if(direct){assert.ok(direct[1] in precordialConstants,"known landmark "+direct[1]);return precordialConstants[direct[1]];}
 const midpoint=expression.match(/^midpointCoordinate\(PRECORDIAL_MODEL_COORDS\.(\w+),PRECORDIAL_MODEL_COORDS\.(\w+)\)$/);
 if(midpoint){assert.ok(midpoint[1] in precordialConstants&&midpoint[2] in precordialConstants,"known midpoint landmarks");return (precordialConstants[midpoint[1]]+precordialConstants[midpoint[2]])/2;}
 const numeric=expression.match(/^-?(?:\d+(?:\.\d*)?|\.\d+)$/);
 assert.ok(numeric,id+" has a supported "+axis+" coordinate expression");
 return Number(numeric[0]);
}
test("limb electrode reminders stay selectable on the shared thorax model",()=>{
 for(const id of ["ra","la","rl","ll"]){const item=electrode(id);assert.match(item,/placement:'limb'/);assert.match(item,/schematicFallback:true/);assert.match(item,/Schematic .* marker/);assert.match(item,/\bx:-?(?:\d|\.)/);assert.match(item,/\by:-?(?:\d|\.)/)}
 assert.match(template,/RA, LA, RL and LL are shown as schematic limb-electrode reminders/);
 assert.doesNotMatch(template,/ecg-limb-locator/);
 assert.match(lab,/points:ELECTRODES\.map\(p=>\(\{\.\.\.p\}\)\)/);
});
test("precordial electrode definitions retain standard landmarks and relationships",()=>{
 for(const id of ["v1","v2","v3","v4","v5","v6"])assert.match(electrode(id),/placement:'precordial'/);
 assert.match(electrode("v1"),/4th intercostal space, right sternal border/);
 assert.match(electrode("v2"),/4th intercostal space, left sternal border/);
 assert.match(electrode("v4"),/5th intercostal space, left midclavicular line/);
 assert.match(electrode("v5"),/Midway between V4 and V6 on their shared 5th-intercostal horizontal level/);
 assert.match(electrode("v6"),/5th intercostal space, left midaxillary line, horizontally level with V4 and V5/);
 assert.ok(Math.abs(coord("v3","x")-(coord("v2","x")+coord("v4","x"))/2)<1e-9);
 assert.ok(Math.abs(coord("v3","y")-(coord("v2","y")+coord("v4","y"))/2)<1e-9);
 assert.equal(coord("v1","y"),coord("v2","y"));
 assert.equal(coord("v4","y"),coord("v5","y"));
 assert.equal(coord("v4","y"),coord("v6","y"));
 assert.deepEqual(["v1","v2","v3","v4","v5","v6"].map(id=>coord(id,"x")).sort((a,b)=>a-b),
                  ["v1","v2","v3","v4","v5","v6"].map(id=>coord(id,"x")));
 assert.ok(coord("v2","x")-coord("v1","x")>=.20,"V1 and V2 remain distinct at the two sternal borders");
 assert.ok(coord("v4","x")-coord("v3","x")>=.20,"V3 sits between V2 and V4");
 assert.ok(coord("v5","x")-coord("v4","x")>=.29,"V5 is laterally separated at the anterior axillary region");
 assert.ok(coord("v6","x")-coord("v5","x")>=.25,"V6 is laterally separated at the midaxillary line");
 assert.equal(coord("v5","x"),(coord("v4","x")+coord("v6","x"))/2,"V5 is exactly midway between V4 and V6 in the model");
 assert.equal(coord("v1","x"),-.28);
 assert.equal(coord("v2","x"),.28);
 assert.ok(Math.abs(coord("v3","x")-.555)<1e-9,"V3 x is the arithmetic midpoint of V2 and V4");
 assert.equal(coord("v4","x"),.83);
 assert.equal(coord("v5","x"),1.125);
 assert.equal(coord("v6","x"),1.42);
 assert.equal(coord("v4","y"),-.38);
});
test("all ten labels are directly on the model without a V6 leader-line exception",()=>{
 assert.match(lab,/points:ELECTRODES\.map\(p=>\(\{\.\.\.p\}\)\)/);
 assert.ok(manifest.meshes.some(mesh=>mesh.name==="skin"),"thorax skin surface mesh is present");
 assert.ok(manifest.meshes.some(mesh=>mesh.name==="bones"),"thorax rib-cage/bone mesh is present for anatomical context");
 assert.match(scene,/this\.ray\.intersectObject\(this\.meshes\.skin\)/,"precordial electrode markers project onto the actual skin surface");
 assert.match(lab,/labelsOnModel:true,strictSurfacePoints:true/);
 assert.match(scene,/this\.options\.strictSurfacePoints&&!p\.schematicFallback/);
 assert.match(scene,/const onModel=Boolean\(this\.options\.labelsOnModel\)/);
 assert.doesNotMatch(scene,/p\.id!=='v6'/);
 assert.match(scene,/row\.line\.style\.display='none'/);
 assert.match(scene,/p\.vector=null;p\.normal=null;p\.surfaceMissing=true/);
 assert.match(scene,/limb-electrode/);
 assert.match(manifest.transform,/crop original z 1000–1470 mm/);
});


test("front thorax view is level with the transverse plane so V4–V6 project to one horizontal row",()=>{
 assert.match(scene,/camera\.position\.set\(0,\.05,7\.5\)/,"initial front view shares the model transverse height");
 assert.match(scene,/camera\.position\.set\(0,\.05,\(this\.isBack\?-1:1\)\*d\)/,"front/back switching remains level with the model");
 assert.match(scene,/camera\.position\.set\(0,y,this\.options\.distance\|\|7\.5\)/,"reset view returns to a level anatomical view");
 assert.equal(coord("v4","y"),coord("v5","y"));
 assert.equal(coord("v5","y"),coord("v6","y"));
});


test("APK ECG source uses the same stable selected-electrode marker treatment",()=>{
 assert.match(apkStyles,/#point-labels \.body-marker:is\(:hover,:focus,:focus-visible,:active\)\{[\s\S]*outline:0!important/);
 assert.match(apkStyles,/#point-labels \.body-marker:is\(:hover,:focus-visible\)::after\{[\s\S]*content:none!important/);
 const active=apkStyles.slice(apkStyles.indexOf("ECG electrode selection parity:"));
 assert.match(active,/#point-labels \.body-marker\.active\s*\{[\s\S]*transform:translate\(-50%,-50%\)!important;[\s\S]*color:#a8e6bc!important;[\s\S]*text-shadow:/);
});
