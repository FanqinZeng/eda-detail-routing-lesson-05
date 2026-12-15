import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {setup} from '../site/assets/engine.mjs';
import {scene,adjust} from '../site/assets/on-screen.mjs';
import {explain,phrases} from '../site/assets/explain.mjs';

const media=name=>new URL('../site/media/'+name,import.meta.url);
const json=name=>JSON.parse(readFileSync(media(name),'utf8'));
const cues=json('cues.json');
const globalCase='points' in setup();
function frame(u){
 const [id,k]=u.id.split('-'),preset=u.text.state;
 const c={id,k:+k,q:.5,preset,state:setup(preset)};
 scene(c);
 return c;
}
function change(c,op){
 const before=structuredClone(c);
 adjust(c,op);
 return explain(c,before);
}
test('all indexed recordings cover the bilingual script',()=>{
 for(const lang of ['zh','en']){
  const {rate,clips,audioSHA256,scriptSHA256}=json('commentary.'+lang+'.json');
  assert.deepEqual(Object.keys(clips).sort(),Object.keys(phrases).sort());
  let end=0;
  for(const [start,n] of Object.values(clips)){
   assert.equal(start,end);
   assert.ok(n>rate*.4);
   end+=n;
  }
  const digest=content=>createHash('sha256').update(content).digest('hex');
  assert.equal(digest(readFileSync(media('commentary.'+lang+'.mp3'))),audioSHA256);
  assert.equal(digest(Object.values(phrases).map(row=>row[lang==='zh'?0:1]).join('\n')),scriptSHA256);
 }
});
test('every scene and edited state maps to recorded sentences',()=>{
 assert.equal(cues.length,33);
 for(const u of cues){
  const c=frame(u);
  const ops=globalCase?c.ruler?['left','center','right','grid','gridSize']:['pinA','pinD','pinE','cap','gridSize']:
   c.mode==='grid'?['step','next','prev','cap','wire']:['cost','cost','cap','grid','wire'];
  for(const op of [null,...ops]){
   const {keys,metric,hint}=op?change(c,op):explain(c);
   for(const key of keys)assert.ok(phrases[key]?.length===2,u.id+' '+key);
   for(const s of [...metric,...hint])assert.ok(s&&!/NaN|undefined|null/.test(s));
  }
 }
});
if(globalCase){
 test('one drag compares with its origin, preserves the exact boundary and explains retracing',()=>{
  const c=frame(cues[0]);
  change(c,'left');
  const before=structuredClone(c);
  assert.deepEqual(change(c,'center').keys,['exact']);
  assert.deepEqual(change(c,'right').keys,['right']);
  assert.deepEqual(explain(c,before).keys,['across']);
  assert.match(explain(c,before).metric[0],/1 → 0/);
  assert.deepEqual(change(c,'left').keys,['back']);
  change(c,'grid');
  const prev=structuredClone(c);
  c.state.points.E[0]=5.88;
  assert.deepEqual(explain(c,prev).keys,['stay']);
  c.state.points.E[0]=12;
  assert.deepEqual(explain(c,prev).keys,['clamp']);
 });
}else{
 test('load, forced path, obstacles, restored path and cost calculation',()=>{
  const c=frame(cues[0]);
  assert.deepEqual(change(c,'wire').keys,['direct']);
  assert.deepEqual(change(c,'wire').keys,['detour']);
  c.state=setup('forced');
  assert.deepEqual(explain(c).keys,['forced']);
  const blocked={...c,state:setup('wall')};
  assert.deepEqual(explain(blocked,c).keys,['noPath']);
  assert.deepEqual(explain(c,blocked).keys,['restored','score12']);
  c.mode='cost';
  assert.deepEqual(change(c,'cost').keys,['over']);
  assert.deepEqual(change(c,'cap').keys,['full']);
  assert.deepEqual(change(c,'cap').keys,['free']);
 });
}
