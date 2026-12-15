from pathlib import Path
import sys,random,json,subprocess
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'site/downloads'))
import reference as ref
r=random.Random(73)
cases=[];expected=[]
for i in range(200):
 if hasattr(ref,'terminal'):
  nx=r.choice([3,4,6]);ny=r.choice([2,4]);cap=r.randint(1,3)
  points={k:[r.randint(-100,1300)/100,r.randint(-100,900)/100] for k in 'ABCDEF'}
  cases.append(dict(points=points,focus='A',nx=nx,ny=ny,cap=cap))
  expected.append(ref.evaluate(points,nx,ny,cap))
 else:
  pool=[(x,y) for x in range(12) for y in range(8)]
  start,goal=r.sample(pool,2);cap=r.randint(1,2)
  blocks=set(r.sample(pool,r.randint(0,36)))-{start,goal}
  usage={ref.track((x,y),(x+1,y)):r.randint(1,2) for x,y in r.sample(pool,20) if x<11}
  cases.append(dict(start=start,goal=goal,blocks=[f'{x},{y}' for x,y in blocks],usage=usage,cap=cap))
  expected.append(ref.route(start,goal,usage,blocks,cap))
js="""import {solve} from './site/assets/engine.mjs';import fs from 'node:fs';
console.log(JSON.stringify(JSON.parse(fs.readFileSync(0,'utf8')).map(s=>{
 const m=solve(s);if(m.map)return [Object.fromEntries(Object.entries(m.map).map(([k,v])=>[k,v.cell])),m.overflow];
 if(solve(s,'dijkstra').score!==m.score)throw Error('optimality');return [m.score,m.path];
})))"""
actual=json.loads(subprocess.check_output(['node','--input-type=module','-e',js],cwd=root,input=json.dumps(cases).encode()))
assert actual==json.loads(json.dumps(expected))
print('PASS',len(cases),'independent Python comparisons')
