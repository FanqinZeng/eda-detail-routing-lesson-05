import fs from 'node:fs';
import {setup,solve} from '../site/assets/engine.mjs';
const story=JSON.parse(fs.readFileSync('video/story.json'));
const data={};
for(const scene of story)for(const {state} of scene.units){
 const s=setup(state),m=solve(s);
 data[state]={s,m};
 if(m.path){
  for(const name of ['lee','dijkstra']){
   const v=solve(s,name);data[state][name]={path:v.path,score:v.score,count:v.trace.length,pops:v.trace.map(t=>t.cur.p)};
  }
 }
}
if(data.short){
 const {base,short,forced}=data;
 if(short.m.score!==4||short.lee.score!==12||forced.m.score!==12||base.m.trace.length!==21||base.dijkstra.count!==55)throw Error('Narration mismatch');
}else if(data.base.m.overflow!==3||data.busy.m.overflow!==7||data.edge.m.routes.EF.length!==0)throw Error('Narration mismatch');
fs.writeFileSync('video/data.json',JSON.stringify(data));

