import {global,presets} from './course.mjs';
import {setup,solve} from './engine.mjs';
import {makeView} from './view.mjs';
export function lab(T){
 const $=s=>document.querySelector(s);
 const svg=$('#board');
 let state,m,step=0,max=0,id,timer=null,custom=false;
 const num=v=>'('+v.join(', ')+')';
 const table=(cols,rows)=>'<table><thead><tr>'+cols.map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const select=(label,k,choices,val)=>`<label>${label}<select id="${k}">${choices.map(([v,n])=>`<option value="${v}" ${String(v)===String(val)?'selected':''}>${n}</option>`).join('')}</select></label>`;
 const dot=(x,y,r,c,more='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${more}/>`;
 const text=(x,y,v,c='#c3d7ee',size=18)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle" dominant-baseline="central" pointer-events="none">${v}</text>`;
 const line=(p,q,c,w=2,more='')=>`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${more}/>`;
 function pause(){clearInterval(timer);timer=null;$('#play').textContent='▶';$('#play').setAttribute('aria-label',T('播放步骤','Play steps'))}
 function go(n){step=Math.min(Math.max(0,n),max);draw()}
 function change(rebuild=false,keep=false){
  custom=true;pause();compute();if(!keep)step=max;
  if(rebuild)view.inputs(state);
  draw();
 }
 const view=makeView({$,T,svg,num,table,select,dot,text,line,change,read:()=>state});
 function compute(){m=solve(state);max=global?3:m.trace.length-1}
 function draw(){
  view.paint(state,m,step,max);
  const link=$('#transfer');
  link.textContent=T('用 Python 复算当前输入 ↗','Recompute these inputs in Python ↗');
  link.href='python/?lang='+T('zh','en')+'#case='+encodeURIComponent(JSON.stringify(state));
  $('#step').max=max;$('#step').value=step;
  $('#position').textContent=(step+1)+' / '+(max+1);
  $('#prev').disabled=step===0;$('#next').disabled=step===max;
  for(const b of document.querySelectorAll('#presets button'))b.setAttribute('aria-pressed',!custom&&b.dataset.id===id);
 }
 function load(p,where,focus=false,snapshot=null){
  pause();id=p;custom=!!snapshot;state=snapshot??setup(p);compute();view.inputs(state);go(where??max);
  if(focus){location.hash='lab';$('#lab').scrollIntoView();$('#play').focus({preventScroll:true})}
 }
 function language(){
  $('#presets').innerHTML=presets.map(([k,a,b])=>`<button data-id="${k}">${T(a,b)}</button>`).join('');
  $('#presets').onclick=e=>{const p=e.target.dataset.id;if(p)load(p)};
  $('#reset').textContent='↺ '+T('重置','Reset');
  $('#boardtitle').textContent=global?'GCELL  /  XY':'A*  /  M1 + M2';
  for(const [k,a,b] of [['step','步骤进度','Step progress'],['prev','上一步','Previous'],['next','下一步','Next'],['board','交互布线网格','Interactive routing grid']])$('#'+k).setAttribute('aria-label',T(a,b));
  if(!state)load(global?'base':'short');else{pause();view.inputs(state,true);draw()}
 }
 $('#play').onclick=()=>{
  if(timer)return pause();
  if(step===max)go(0);
  $('#play').textContent='Ⅱ';$('#play').setAttribute('aria-label',T('暂停','Pause'));
  timer=setInterval(()=>{go(step+1);if(step===max)pause()},global?1450:610)
 };
 $('#reset').onclick=()=>load(id);$('#prev').onclick=()=>{pause();go(step-1)};$('#next').onclick=()=>{pause();go(step+1)};
 $('#step').oninput=e=>{pause();go(+e.target.value)};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 return {language,load,pause};
}
