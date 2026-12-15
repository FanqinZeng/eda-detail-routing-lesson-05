import test from 'node:test';
import assert from 'node:assert/strict';
import {key,cost,setup,solve} from '../site/assets/engine.mjs';
test('direction and equality',()=>{
 assert.equal(key([2,1],[1,1]),key([1,1],[2,1]));
 assert.deepEqual([0,1,2].map(u=>cost(u,1)),[1,11,21]);
});
test('hard, soft, ties and degenerate inputs',()=>{
 for(const [id,score] of [['short',4],['base',9],['clean',2],['forced',12],['wall',null],['double',2]]){
  const s=setup(id);assert.equal(solve(s).score,score);assert.equal(solve(s,'dijkstra').score,score);
 }
 const s=setup();s.goal=s.start;assert.equal(solve(s).score,0);
 assert.equal(solve(setup('short'),'lee').score,12);
});
