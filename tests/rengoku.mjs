import assert from 'node:assert/strict';
import { aimAt, createMotion } from '../src/rengoku.js';
import { createBust } from '../src/rengoku-model.js';

const model = createBust();
let smile, speech, blinks=0, closed=false;
model.bust.traverse(obj=>{
  if (!obj.isMesh) return;
  const g=obj.geometry;
  for (const attribute of [...Object.values(g.attributes), ...g.morphAttributes.position||[]]) {
    assert.ok(attribute.array.every(Number.isFinite),'invalid vertex data');
  }
  assert.equal(obj.material.map ?? null, null,'face must be modeled');
});
const motion=createMotion({...model,express(a,b){
  model.express(a,b);
  smile=a;
  speech=b;
}},()=>{
  if(!closed && model.blink.value>.95) blinks++;
  closed=model.blink.value>.95;
});
const rect={left:800,top:500,width:100,height:120};
let frame=0;
function step(n) {
  for(let i=0;i<n;i++) motion.draw(++frame/60);
}
motion.lookAt(...aimAt(0,0,rect));
step(33);
assert.ok(model.gaze.x<0 && model.gaze.y<0);
assert.ok(model.neck.rotation.y<-.2 && model.neck.rotation.x>.05);
motion.lookAt(...aimAt(1030,730,rect));
motion.energy=.7;
motion.smile();
motion.feel('wide');
step(30);
assert.ok(model.gaze.x>0 && model.gaze.y>0);
assert.ok(model.neck.rotation.y>.18 && model.neck.rotation.x<-.05);
assert.ok(smile>.98 && speech>0,'click smile survives speech and guide response');
step(72);
motion.smile();
step(60);
assert.ok(smile>.98,'second click restarts smile');
step(95);
assert.ok(smile<.02 && blinks>=1);
motion.energy=0;
motion.release();
const turns=[];
for(let i=0;i<16;i++) {step(60); turns.push(model.neck.rotation.y);}
assert.ok(Math.min(...turns)<-.15 && Math.max(...turns)>.1,'idle glances');
console.log('3D geometry, pointer tracking, smile, speech, blink and idle checks passed');
