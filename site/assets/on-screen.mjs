import {solve,key,hot,cost,W,H} from './engine.mjs';
import {base,line,dot,text,box,hit,ring,button,clamp,directions,teal,gold,blue,ink,red,white,muted} from './marks.mjs';

const point=small=>([x,y])=>small?[249+x*156,701-y*156]:[220+x*68,760-y*58];
const inCrop=([x,y])=>x<=5&&y<=2;
const wire=(p,q,token,width)=>line(p,q,'transparent',width,hit('wire:'+token));
const parse=name=>name.split(',').map(Number);

export function scene(c){
 const {id,preset,k}=c;
 c.small=!['layers','bench'].includes(id)&&preset!=='wall';
 c.mode=id==='race'?'race':id==='cost'?'cost':'grid';
 c.cursor=[2,1];
 if(id==='heap')c.step=0;
 if(id==='ties')c.step=Math.min(5,Math.floor((k+c.q)*2));
 if(id==='relax')c.step=[0,4,6][k];
 if(id==='proof'&&k===0)c.step=6;
}
function targets(c,live){
 const s=c.state,xy=point(c.small);
 let edges='',nodes='';
 const size=c.small?55:20;
 for(let x=0;x<(c.small?6:W);x++)for(let y=0;y<(c.small?3:H);y++){
  const p=[x,y],pos=xy(p),name=String(p);
  const pin=name===String(s.start)?'start':name===String(s.goal)?'goal':null;
  nodes+=dot(pos,size,'transparent',hit(pin||'site:'+name,!!pin));
  for(const q of [[x+1,y],[x,y+1]]){
   if(q[0]>=W||q[1]>=H||c.small&&!inCrop(q))continue;
   const token=key(p,q);
   if(live||token===hot)edges+=wire(pos,xy(q),token,c.small?78:34);
  }
 }
 return edges+nodes;
}
export function hotspots(c,T){
 if(c.mode==='race')return {svg:box(135,297,933,500,'transparent',hit('race')),
  label:T('点路线改占用','Tap a route'),help:T('点击片中路线切换红边占用，比较两种走法。','Click the route in the film to change usage and compare costs.')};
 if(c.mode==='cost')return {svg:box(145,385,912,407,'transparent',hit('cost')),
  label:T('点轨道改用量','Tap a track'),help:T('点击影片中的轨道，再加一条已有占用。','Click a track in the film to add one existing wire.')};
 const xy=point(c.small),[x,y]=xy([1.5,1]);
 const marker=box(x-(c.small?47:23),y-(c.small?24:14),c.small?94:46,c.small?48:28,'none',
 'rx="12" stroke="#ffcd71" stroke-dasharray="8 6" stroke-width="4" class="film-ring"');
 return {svg:marker+targets(c,false),label:T('点轨道试试','Edit a track'),
  help:T('点虚线框内的轨道切换占用，点节点设障碍，拖动 S 或 T。','Toggle the outlined edge, block a node, or drag S and T.')};
}
function costs(c,T,m){
 const s=c.state,u=s.usage[hot]||0,w=cost(u,s.cap),compare=c.mode==='race';
 let svg=base,stats;
 if(compare){
  const direct=w+1;
  for(let i=0;i<2;i++){
   const y=i?665:422,col=i?teal:red,price=i?4:direct;
   const points=i?[[240,y],[240,y+92],[525,y+92],[525,y],[810,y]]:[[240,y],[525,y],[810,y]];
   svg+=text([217,y-83],i?T('绕行','Detour'):T('直达','Direct'),33,col);
   svg+=line([337,y-84],[910,y-84],'#284651',18)+line([337,y-84],[337+573*price/Math.max(direct,4),y-84],col,18);
   for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j];
    svg+=line(a,b,col,11)+text([(a[0]+b[0])/2-(a[0]===b[0]?28:0),(a[1]+b[1])/2-(a[1]===b[1]?31:0)],i||j>1?1:w,33);
   }
   for(const p of points)svg+=dot(p,12,white);
   svg+=text([970,y],price,58,col);
  }
  stats=[[T('占用 / 容量','Usage / capacity'),u+' / '+s.cap],[T('直线代价','Direct cost'),w+' + 1 = '+direct],[T('最优路径','Best route'),(direct<4?T('直达','Direct'):T('绕行','Detour'))+' · '+m.score]];
 }else{
  svg+=text([595,338],T('再走一步的代价','Cost of adding a wire'),42,teal);
  for(let i=0;i<=u;i++){
   const y=475+i*112,col=i===u?gold:teal;
   svg+=text([187,y],i===u?'+1':'1',38,col)+line([260,y],[932,y],col,15)+dot([260,y],17,white)+dot([932,y],17,white);
   if(i>=s.cap)svg+=text([1006,y],'+10',31,red);
  }
  stats=[[T('新增后','After adding'),u+' + 1 = '+(u+1)],[T('超额','Excess'),Math.max(0,u+1-s.cap)],[T('该步代价','Step cost'),w]];
 }
 svg+=box(118,290,961,510,'transparent',hit(c.mode));
 return {svg,stats,title:compare?T('路径对照','Compare routes'):T('单步计价','Track cost'),
  help:T('点图改变已有占用，或切换到网格继续编辑。','Click the diagram to change usage, or switch to the grid.'),
  tools:button('cost',T('已有占用 ','Usage ')+u)+button('cap',T('容量 ','Capacity ')+s.cap)+button('grid',T('查看网格','Show grid'))};
}
export function draw(c,T){
 const s=c.state,m=solve(s),last=m.trace.length-1;
 if(c.mode!=='grid')return costs(c,T,m);
 const i=clamp(c.step??last,0,last),z=m.trace[i];
 if(!m.path.length||!m.path.every(inCrop)||!inCrop(z.cur.p))c.small=false;
 const small=c.small,xy=point(small);
 let svg=base;
 const size=small?25:14;
 const pending=new Map(z.open.map(n=>[String(n.p),n.f]));
 for(let x=0;x<(small?6:W);x++)for(let y=0;y<(small?3:H);y++){
  const p=[x,y],[X,Y]=xy(p);
  if(!x)svg+=text([X-53,Y],y,28,muted);
  if(!y)svg+=text([X,Y+38],x,28,muted);
  for(const q of [[x+1,y],[x,y+1]]){
   if(q[0]>=W||q[1]>=H||small&&!inCrop(q))continue;
   const use=s.usage[key(p,q)]||0;
   svg+=line([X,Y],xy(q),use>=s.cap?red:use?blue:'#355667',use?14:4);
  }
 }
 if(i===last&&m.path.length){
  const points=m.path.map(xy).join(' ');
  svg+=`<polyline points="${points}" fill="none" stroke="${teal}" stroke-linecap="round" stroke-linejoin="round" stroke-width="8"/>`;
 }
 for(let x=0;x<(small?6:W);x++)for(let y=0;y<(small?3:H);y++){
  const p=[x,y],v=String(p),[X,Y]=xy(p);
  if(s.blocks.includes(v)){
   const r=small?46:22;
   svg+=box(X-r,Y-r,r*2,r*2,'#586d7c','rx="6"')+text([X,Y],'×',r*1.65,white);
   continue;
  }
  const label=v===String(s.start)?'S':v===String(s.goal)?'T':'';
  if(label)svg+=dot([X,Y],size*1.25,label==='S'?gold:teal)+text([X,Y],label,size*1.3,ink);
  else if(pending.has(v)&&i!==last){
   svg+=dot([X,Y],size,'#214554','stroke="#83edd5" stroke-width="3"');
   if(small)svg+=text([X,Y],pending.get(v),26,teal);
  }else svg+=dot([X,Y],v in z.seen?size*.52:7,v in z.seen?'#66aaa7':muted);
  if(i!==last&&v===String(z.cur.p))svg+=ring([X,Y],size*1.7);
 }
 if(small)svg+=text([483,582],(s.usage[hot]||0)+'/'+s.cap,27,(s.usage[hot]||0)>=s.cap?red:blue);
 const [cx,cy]=xy(c.cursor);
 svg+=box(cx-size-8,cy-size-8,size*2+16,size*2+16,'none','class="cursor" stroke="#ffd37e" stroke-width="4" stroke-dasharray="8 5"');
 svg+=targets(c,true);
 const stage=i===last?(m.score==null?T('不可达','No path'):m.score):z.cur.f;
 const stats=i===last?[[T('步数','Steps'),m.length??'—'],[T('新增溢出','Added overflow'),m.score==null?'—':m.added],[T('总代价','Route cost'),stage]]:
 [[T('出队','Pop'),(i+1)+' / '+(last+1)],[T('当前节点','Current site'),'('+z.cur.p+')'],['f = g + h',z.cur.g+' + '+z.cur.h+' = '+stage]];
 return {svg,stats,title:T('A* 轨道编辑','A* track editor'),
  help:T('点边改占用，点节点切换障碍，拖动 S 或 T。方向键选点，回车设障。','Click edges or sites, drag S or T. Arrow keys select a site. Enter toggles a block.'),
  tools:button('wire',T('M1 占用 ','M1 use ')+(s.usage[hot]||0))+button('cap',T('容量 ','Cap ')+s.cap)+
   button('prev','‹',false,i===0)+button('step',(i+1)+' / '+(last+1))+button('next','›',false,i===last)+
   button('zoom',small?T('全图','Full'):T('局部','Zoom'),false,!m.path.length||!m.path.every(inCrop))};
}
function toggle(c,handle){
 const s=c.state;
 if(handle.startsWith('wire:')){
  const token=handle.slice(5);
  s.usage[token]=s.usage[token]?0:1;
 }else if(handle.startsWith('site:')){
  const v=handle.slice(5);
  if(v===String(s.start)||v===String(s.goal))return;
  c.cursor=parse(v);
  if(s.blocks.includes(v))s.blocks=s.blocks.filter(a=>a!==v);
  else s.blocks.push(v);
 }
 c.step=undefined;
}
export function press(c,drag){
 const {handle}=drag;
 if(['start','goal'].includes(handle)){drag.small=c.small;return}
 if(handle==='race'||handle==='cost')adjust(c,handle);else toggle(c,handle);
}
export function move(c,drag,[x,y]){
 if(!['start','goal'].includes(drag.handle))return false;
 const s=c.state;
 const p=drag.small?[clamp(Math.round((x-249)/156),0,5),clamp(Math.round((701-y)/156),0,2)]:
  [clamp(Math.round((x-220)/68),0,W-1),clamp(Math.round((760-y)/58),0,H-1)];
 if(s.blocks.includes(String(p))||String(p)===String(s.start)||String(p)===String(s.goal))return false;
 s[drag.handle]=p;c.step=undefined;return true;
}
export function adjust(c,op){
 const s=c.state;
 if(op==='wire'||op==='race')toggle(c,'wire:'+hot);
 if(op==='cost')s.usage[hot]=((s.usage[hot]||0)+1)%3;
 if(op==='grid')c.mode='grid';
 if(op==='cap')s.cap=s.cap%3+1;
 if(op==='zoom'){c.small=!c.small;c.cursor=[2,1]}
 c.step=['next','prev','step'].includes(op)?step(c,op):undefined;
}
function step(c,op){
 const n=solve(c.state).trace.length-1,i=c.step??n;
 return op==='step'?(i===n?0:n):clamp(i+(op==='next'?1:-1),0,n);
}
export function keyboard(c,e){
 if(c.mode!=='grid'){
  if(e.key!=='Enter')return false;
  adjust(c,c.mode);return true;
 }
 if(e.key==='Enter'){toggle(c,'site:'+c.cursor);return true}
 const delta=directions[e.key];if(!delta)return false;
 const p=c.cursor.map((n,i)=>clamp(n+delta[i],0,(c.small?[5,2]:[W-1,H-1])[i]));
 if(e.shiftKey&&String(p)!==String(c.cursor))toggle(c,'wire:'+key(c.cursor,p));
 c.cursor=p;return true;
}
