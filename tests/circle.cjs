const assert=require('node:assert/strict');
const createGesture=require('../src/circle');
const locale=require('../src/locale');
const dialogue=require('../src/dialogue.json');
const actions=require('../src/action-library').listActions();
for(const lang of ['zh','en','ja']){
  const ui=locale(lang);
  const titles=actions.map(a=>ui.title(a.name));
  assert.equal(new Set(titles).size,actions.length);
  for(const {name} of actions){
    if(lang!=='zh')assert.notEqual(ui.title(name),name);
    assert(dialogue[name][ui.index]?.trim(),lang+' '+name);
  }
}
function scan(path,count=52,dt=35){
  const sample=createGesture();
  let hits=0;
  for(let i=0;i<count;i++){
    const a=i*Math.PI/12;
    const p={x:.48+.11*Math.cos(a),y:.36+.11*Math.sin(a),moved:true,hit:true};
    if(sample({...p,...path(a,i)},dt*i))hits++;
  }
  return hits;
}
assert.equal(scan(()=>({})),1);
assert.equal(scan(a=>({y:.4-.08*Math.sin(a)})),1);
assert.equal(scan(()=>({busy:true})),0);
assert.equal(scan(()=>({hit:false})),0);
assert.equal(scan(()=>({}),18),0);
assert.equal(scan(a=>({y:.175+.012*Math.sin(a*3)})),0);
assert.equal(scan(a=>({x:.48+.01*Math.cos(a),y:.31+.01*Math.sin(a)})),0);
assert.equal(scan(a=>({y:.36+.13*Math.sin(2*a)})),0);
console.log('PASS locale coverage, gesture directions, cooldown, partial arcs, petting, jitter, drag and off-pet rejection');
