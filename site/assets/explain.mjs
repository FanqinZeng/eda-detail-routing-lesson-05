import {solve,cost,distance,hot} from './engine.mjs';

export const phrases={
 free:['再加一条线也没超过容量。这一步只花 1。','The extra wire fits within capacity. This step costs just one.'],
 full:['再加一条线就超出容量一条。基础代价 1，加上罚分 10，这一步要花 11。','Adding a wire exceeds capacity by one. The base cost of one plus ten in penalties makes eleven.'],
 over:['新增后超出容量两条。两次罚分加上基础代价，这一步要花 21。','Adding the wire exceeds capacity by two. Two penalties plus the base cost make twenty-one.'],
 direct:['直走两步只花 2，绕行要花 4。现在直走更便宜。','Two direct steps cost two. The detour costs four. Going straight is cheaper now.'],
 detour:['直走两步要花 12，绕行四步只花 4。避开拥塞更划算。','Two direct steps cost twelve. Four steps around the congestion cost just four. The detour wins.'],
 steep:['直走要花 22，绕行只花 4。两次罚分让直线更贵。','Going straight costs twenty-two. The detour costs four. Two penalties make the shortcut expensive.'],
 noPath:['障碍隔断了起点和终点。候选队列已经空了，增加轨道容量也无法连通。','Obstacles separate the endpoints. The queue is empty. Extra capacity cannot reconnect the grid.'],
 restored:['通路恢复了。现在搜索可以到达终点。','The path has reopened. The search can reach the goal again.'],
 first:['起点还没有走过任何边。此时的估计总代价，就是到终点的曼哈顿距离。','At the start, no edges have been used. The estimated total is the Manhattan distance to the goal.'],
 queue:['取出估计总代价最小的节点。已走代价加上到终点的距离，就是它的优先级。','Take a node with the lowest estimated total. Its priority is the cost so far plus the distance to the goal.'],
 tie:['这一步有多个节点并列最低。先比已走代价，再按坐标打破平局。','Several nodes tie for the lowest estimate. Break ties by cost so far, then by coordinates.'],
 done:['终点出队了。剩余距离为零，已走代价就是最优总代价。','The goal has left the queue. With zero distance remaining, the cost so far is optimal.'],
 straight:['现在能用最少的步数到达终点，每一步都没有超出容量。','The route takes the minimum number of steps, all within capacity.'],
 reroute:['原来的路线被挡住了。重新选路后，步数增加了。','An obstacle cut the old route. The new route takes more steps.'],
 avoid:['绕行可以避开拥塞。多走的几步比超出容量的罚分更便宜。','The detour avoids congestion. The extra steps cost less than the penalty.'],
 around:['这条路比曼哈顿距离更长，但沿途每一步都只花 1。','This route is longer than the Manhattan distance, but each step costs just one.'],
 forced:['起点只剩一个出口，只能走拥塞边。两步加上 10 分罚分，总代价是 12。','Only the congested exit is open. Two steps plus ten in penalties cost twelve.'],
 paid:['最优路径也要经过超容量的边。把每一步的超额罚分加到步数上。','Even the best route uses overloaded edges. Add the overload penalties to the step count.'],
 shorter:['端点移动后，最优路线的步数减少了。','Moving the endpoint shortened the best route.'],
 longer:['端点移动后，最优路线需要更多步。','Moving the endpoint added steps to the best route.'],
 moved:['端点移动了。新路线的步数没变，也没有产生超额罚分。','The endpoint moved. The new route has the same step count and no overload penalty.'],
 same:['这次改动没有改变最优代价，原来的路径仍然可用。','The best cost has not changed. The original route still works.'],
 equal:['路线变了，但新旧路径的总代价相同。','The route changed, but both paths have the same total cost.'],
 drop:['提高容量后，原来要付的拥塞罚分减少了。','Higher capacity reduced the congestion penalty on the old route.'],
 cleared:['这条边不再拥塞，原来的近路可以直接走了。','The edge is clear, so the shortcut is affordable again.'],
 obstacle:['清除障碍后，找到了代价更低的路线。','Removing the obstacle uncovered a cheaper route.']
};
for(let i=1;i<=24;i++)phrases['score'+i]=['最优总代价是 '+i+'。','The best route costs '+i+'.'];
for(let i=1;i<=16;i++)phrases['estimate'+i]=['当前估计值是 '+i+'。','The current estimate is '+i+'.'];

const same=(a,b)=>String(a)===String(b);
export function explain(c,prev){
 const s=c.state,p=prev?.state??s,m=solve(s),prior=solve(p);
 const edge=v=>cost(v.usage[hot]||0,v.cap);
 const pair=(a,b)=>a===b?String(b):a+' → '+b;
 const hint=['试试改变轨道容量，再比较步数和代价。','Change capacity and compare the steps and cost.'];
 if(c.mode==='cost'){
  const w=edge(s),d=pair(edge(p),w);
  return {keys:[w===1?'free':w===11?'full':'over'],metric:['单步代价 '+d,'Step cost '+d],hint};
 }
 const last=m.trace.length-1,i=Math.min(c.step??last,last);
 if(i<last){
  const {cur}=m.trace[i],tie=m.trace[i-1]?.open[1]?.f===cur.f;
  const formula='f = '+cur.g+' + '+cur.h+' = '+cur.f;
  return {keys:[i===0?'first':tie?'tie':'queue',...(phrases['estimate'+cur.f]?['estimate'+cur.f]:[])],
   metric:[formula,formula],hint:['再走一步，看看谁先出队。','Step forward. Which node leaves the queue next?']};
 }
 const labels=lang=>pair(prior.score??lang,m.score??lang);
 const metric=['总代价 '+labels('不可达'),'Cost '+labels('no path')];
 if(m.score===null)return {keys:['noPath'],metric,hint:['移除一道障碍，尝试打开通路。','Try removing a block to open a path.']};
 const result=(key,number=true)=>({keys:[key,...(number&&phrases['score'+m.score]?['score'+m.score]:[])],metric,hint});
 if(prior.score===null)return result('restored');
 if(prev?.step!=null&&prev.step<prior.trace.length-1&&JSON.stringify(s)===JSON.stringify(p))return result('done');
 const moved=!same(s.start,p.start)||!same(s.goal,p.goal);
 const walls=s.blocks.length-p.blocks.length;
 const hotOnly=Object.entries(s.usage).every(([k,v])=>k===hot||!v);
 const demo=hotOnly&&same(s.start,[1,1])&&same(s.goal,[3,1])&&!s.blocks.includes('2,1');
 if(demo&&m.score===12&&m.trace[0].steps.length===1)return result('forced',false);
 if(!moved&&demo&&s.blocks.length===4&&s.blocks.every(v=>['5,2','6,2','5,3','6,3'].includes(v))){
  return result(edge(s)===1?'direct':edge(s)===11?'detour':'steep',false);
 }
 if(moved&&!m.added)return result(m.length<prior.length?'shorter':m.length>prior.length?'longer':'moved');
 if(prev&&!moved&&m.score===prior.score&&JSON.stringify(s)!==JSON.stringify(p))
  return result(same(m.path,prior.path)?'same':'equal');
 if(walls>0&&m.length>prior.length)return result('reroute');
 if(walls<0&&m.score<prior.score)return result('obstacle');
 if(s.cap>p.cap&&m.score<prior.score)return result('drop');
 if(m.added)return result('paid');
 if(m.length===distance(s.start,s.goal))return result(m.score<prior.score&&!moved?'cleared':'straight');
 return result(!walls&&m.length>prior.length&&m.score>prior.score?'avoid':'around');
}
