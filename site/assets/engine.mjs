export const W=12,H=8;
export const key=(a,b)=>[String(a),String(b)].sort().join('|');
export const hot=key([1,1],[2,1]);
export const cost=(usage,cap)=>1+10*Math.max(0,usage+1-cap);
export const distance=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
export function setup(id='base'){
 const s={start:[1,1],goal:[8,1],blocks:['5,2','6,2','5,3','6,3'],usage:{[hot]:1},cap:1};
 if(['short','clean','forced','wall','double','more','pair'].includes(id))s.goal=[3,1];
 if(['clean','pair','far'].includes(id))s.usage={};
 if(id==='pair')s.goal=[2,1];
 if(id==='double')s.cap=2;
 if(id==='more')s.usage[hot]=2;
 if(id==='far')s.goal=[8,5];
 if(id==='forced')s.blocks.push('1,0','1,2','0,1');
 if(id==='wall')s.blocks.push(...Array.from({length:H},(_,i)=>'2,'+i));
 return s;
}
// A small binary min-heap. Only the display snapshot is sorted in full.
// Stable insertion order on unit edges gives the same wavefront as a FIFO Lee queue.
function push(queue,item,compare){
 let i=queue.length;
 queue.push(item);
 while(i>0){
  const parent=(i-1)>>1;
  if(compare(queue[parent],item)<=0)break;
  queue[i]=queue[parent];i=parent;
 }
 queue[i]=item;
}
function pop(queue,compare){
 const root=queue[0],last=queue.pop();
 if(queue.length){
  let i=0;
  while(2*i+1<queue.length){
   let child=2*i+1;
   if(child+1<queue.length&&compare(queue[child+1],queue[child])<0)child++;
   if(compare(last,queue[child])<=0)break;
   queue[i]=queue[child];i=child;
  }
  queue[i]=last;
 }
 return root;
}
export function solve(s,mode='astar'){
 const {start,goal,blocks,usage,cap}=s,seen={},parent={},trace=[],h=p=>mode==='astar'?distance(p,goal):0;
 const open=[{p:start,g:0,h:h(start),f:h(start)}],best={[start]:0};
 let sequence=0;
 const order=mode==='lee'?(a,b)=>a.g-b.g||a.seq-b.seq:(a,b)=>a.f-b.f||a.g-b.g||a.p[0]-b.p[0]||a.p[1]-b.p[1];
 const allowed=([x,y])=>x>=0&&x<W&&y>=0&&y<H&&!blocks.includes(x+','+y);
 if(!allowed(start)||!allowed(goal))open.length=0;
 let path=[],score=null,turns=0,added=0;
 while(open.length){
  const cur=pop(open,order),{p,g}=cur;
  if(g!==best[p])continue;
  seen[p]=g;
  const steps=[],done=!distance(p,goal);
  if(!done)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const q=[p[0]+dx,p[1]+dy];if(!allowed(q))continue;
   const u=usage[key(p,q)]||0,w=mode==='lee'?1:cost(u,cap),ng=g+w;
   const better=ng<(best[q]??Infinity);
   const n={p:q,g:ng,h:h(q),f:ng+h(q)};
   steps.push({...n,u,w,better,layer:dx?'M1':'M2'});
   if(better){best[q]=ng;parent[q]=p;if(mode==='lee')n.seq=++sequence;push(open,n,order)}
  }
  const live=open.filter(n=>n.g===best[n.p]).sort(order);
  trace.push({cur,steps,open:live,seen:{...seen}});
  if(done){
   for(let q=p;q;q=parent[q])path.unshift(q);
   score=0;
   for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],u=usage[key(a,b)]||0;
    score+=cost(u,cap);added+=Number(u>=cap);
    if(i>1&&path[i-2][0]!==b[0]&&path[i-2][1]!==b[1])turns++;
   }
   break;
  }
 }
 return {trace,path,score,turns,added,length:path.length?path.length-1:null};
}
