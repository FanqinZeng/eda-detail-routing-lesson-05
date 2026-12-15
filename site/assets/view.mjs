import {solve,key,hot} from './engine.mjs';
export function makeView({$,T,svg,num,table,select,dot,text,line,change,read}){
 let tool='block',cursor=[1,1],warn=false;
 const xy=([x,y])=>[65+x*54,403-y*51];
 const parse=v=>v.split(',').map(Number);
 function inputs(s,keep=false){
  if(!keep){tool='block';cursor=s.start;warn=false}
  $('#inputs').innerHTML=`<div class="row">
   ${select(T('编辑模式','Edit mode'),'tool',[['block',T('切换障碍','Toggle block')],['wire',T('切换占用','Toggle usage')],['start',T('移动起点','Move start')],['goal',T('移动终点','Move goal')]],tool)}
   ${select(T('边容量','Capacity'),'capacity',[1,2,3].map(n=>[n,n]),s.cap)}</div>
   ${select(T('M1 边 (1,1) ↔ (2,1) 的已有占用','Usage on M1 (1,1) ↔ (2,1)'),'usage',[0,1,2,3].map(v=>[v,v]),s.usage[hot]||0)}
   <p>${T('点网格节点或边来编辑。键盘聚焦网格后用方向键移动，按回车操作。占用模式用 Shift + 方向键切换相邻边。','Click a site or edge. Focus the grid and use arrows, then Enter. In usage mode, Shift + arrow toggles an adjacent track.')}</p>`;
  $('#capacity').onchange=e=>{s.cap=+e.target.value;change()};
  $('#usage').onchange=e=>{s.usage[hot]=+e.target.value;change()};
  $('#tool').onchange=e=>{tool=e.target.value;warn=false;change(false,true)};
 }
 function edit(point,edge){
  const s=read(),v=String(point);warn=false;
  if(tool==='wire'){
   if(!edge)warn=true;
   else{s.usage[edge]=s.usage[edge]?0:1;$('#usage').value=s.usage[hot]||0}
  }else if(tool==='block'){
   if([String(s.start),String(s.goal)].includes(v))warn=true;
   else if(s.blocks.includes(v))s.blocks=s.blocks.filter(k=>k!==v);else s.blocks.push(v)
  }else if(s.blocks.includes(v))warn=true;else s[tool]=point;
  change()
 }
 svg.setAttribute('tabindex','0');
 svg.onclick=e=>{
  const {node,edge}=e.target.dataset;
  if(node){cursor=parse(node);edit(cursor)}else if(edge)edit(cursor,edge)
 };
 svg.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();edit(cursor);return}
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,-1],ArrowUp:[0,1]}[e.key];if(!dir)return;
  e.preventDefault();const q=cursor.map((v,j)=>v+dir[j]);
  if(q[0]<0||q[0]>11||q[1]<0||q[1]>7)return;
  const edge=key(cursor,q);cursor=q;
  if(tool==='wire'&&e.shiftKey)edit(q,edge);else change(false,true)
 };
 function paint(s,m,step,max){
  let a='',hits='';const z=m.trace[step],done=step===max;
  const path=m.path,open=new Map(z.open.map(v=>[String(v.p),v]));
  for(let x=0;x<12;x++)for(let y=0;y<8;y++){
   const p=[x,y],v=String(p),[X,Y]=xy(p);
   if(!x)a+=text(25,Y,y);if(!y)a+=text(X,446,x);
   for(const q of [[x+1,y],[x,y+1]]){
    if(q[0]>=12||q[1]>=8)continue;
    const k=key(p,q),u=s.usage[k]||0;
    a+=line([X,Y],xy(q),u>=s.cap?'#ff8069':u?'#a690eb':'#37516d',u?10:2);
    if(tool==='wire')hits+=line([X,Y],xy(q),'#fff',22,'stroke-opacity="0" data-edge="'+k+'"');
   }
   if(tool!=='wire')hits+=dot(X,Y,24,'transparent','data-node="'+v+'"');
  }
  if(done&&path.length)for(let i=1;i<path.length;i++)a+=line(xy(path[i-1]),xy(path[i]),'#cafa74',6);
  for(let x=0;x<12;x++)for(let y=0;y<8;y++){
   const v=x+','+y,[X,Y]=xy([x,y]);
   if(s.blocks.includes(v)){a+=`<rect x="${X-19}" y="${Y-19}" width="38" height="38" rx="5" fill="#617185"/>`+text(X,Y,'×');continue}
   const endpoint=String(s.start)===v?(String(s.goal)===v?'ST':'S'):String(s.goal)===v?'T':'';
   const queue=open.get(v),closed=v in z.seen,route=done&&path.some(p=>String(p)===v);
   if(endpoint||queue||route||closed){
    a+=dot(X,Y,endpoint?20:16,endpoint?'#ffda84':route?'#cafa74':queue?'#9cd4e8':'#325574');
    a+=text(X,Y,endpoint||queue?.f||z.seen[v],closed&&!route&&!endpoint?'#daedf7':'#0c2537',17);
   }else a+=dot(X,Y,4,'#7092af');
   if(v===String(z.cur.p))a+=dot(X,Y,23,'none','stroke="#fff" stroke-width="2"');
  }
  const [cx,cy]=xy(cursor);
  svg.innerHTML=a+`<rect class="cursor" x="${cx-24}" y="${cy-24}" width="48" height="48" fill="none" stroke="#ffbb67" stroke-dasharray="4 3" stroke-width="2"/>`+hits;
  $('#warning').textContent=warn?T('请选择可用位置。端点不能放在障碍上，占用模式请点边。','Choose a legal site. Pins cannot overlap blocks. Click a track in usage mode.'):'';
  $('#legend').innerHTML=T('<b style="color:#ff8069">━</b> 满载　<b style="color:#cafa74">━</b> 路径　浅蓝数字 f · 深蓝数字 g · 白圈为当前点','<b style="color:#ff8069">━</b> Full　<b style="color:#cafa74">━</b> Path　Light blue f · Dark blue g · White ring = current');
  const fmt=n=>n??'—';
  $('#calc').innerHTML=`<h3>${T('出队','Pop')} #${step+1}　${num(z.cur.p)}</h3><div class="mono">f = g + h = ${z.cur.g} + ${z.cur.h} = ${z.cur.f}</div>
   <p>${done?(path.length?T('终点有效出队。绿色为前驱回溯路径。','Goal settled. Green shows the backtrace.'):T('候选队列已空，目标不可达。','Queue exhausted. Goal unreachable.')):T('下一批候选 · 按 f, g, x, y 排序','Next candidates · sorted by f, g, x, y')}</p>
   ${done?'':table(['(x,y)','g','h','f'],z.open.slice(0,4).map(n=>[num(n.p),n.g,n.h,n.f]))}`;
  $('#stats').innerHTML=[T('最优代价','Optimal cost'),T('路径步数','Steps'),T('换层次数','Layer changes'),T('新增溢出','Added overflow')].map((v,j)=>`<div><span>${v}</span><strong>${fmt([m.score,m.length,path.length?m.turns:null,path.length?m.added:null][j])}</strong></div>`).join('');
  const lee=solve(s,'lee'),dj=solve(s,'dijkstra');
  $('#insight').textContent=!path.length?T('硬障碍截断了所有路径。清空占用不会移除障碍。','Blocks cut all paths. Clearing usage cannot remove a block.'):T(`最终结果 · 按步数搜索的 Lee 路径为 ${lee.length} 步，计入罚分后代价 ${lee.score}。A* 与 Dijkstra 同为 ${m.score} 分，分别有效出队 ${m.trace.length} 和 ${dj.trace.length} 次。`,`Final result · Lee takes ${lee.length} steps and costs ${lee.score} after rescoring. A* and Dijkstra cost ${m.score}, with ${m.trace.length} and ${dj.trace.length} valid pops.`);
  $('#tabletitle').textContent=T('查看当前松弛记录与最终路径','Inspect relaxations and the final route');
  $('#tables').innerHTML=table([T('邻点','Neighbor'),T('层','Layer'),'u','w','g′','h','f',T('更新','Update')],z.steps.map(n=>[num(n.p),n.layer,n.u,n.w,n.g,n.h,n.f,n.better?'✓':'—']))+
   '<p>'+T('合法邻点 · 只有更小的 g 才更新。终点出队后不再展开。','Legal neighbors only. Update only on a smaller g. No expansion after settling the goal.')+'</p><code>'+(path.map(num).join(' → ')||'—')+'</code>';
  const good=m.score===12&&m.added===1&&String(s.start)==='1,1'&&String(s.goal)==='3,1'&&s.usage[hot]===1&&s.cap===1;
  $('#task').innerHTML=`<div><h3>${T('动手挑战 · 只留一个出口','Challenge · Leave one exit')}</h3><p>${T('从“两步与四步”开始，封住三个邻点，迫使搜索通过满载边。','From the first case, block three neighbors to force the full track.')}</p></div><b>${good&&zSafe(s)?T('✓ 达成','✓ Solved'):T('目标代价 12','Target cost 12')}</b>`;
 }
 const zSafe=s=>['1,0','0,1','1,2'].every(v=>s.blocks.includes(v));
 return {inputs,paint}
}
