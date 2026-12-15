import {setup,solve} from './engine.mjs';
export function comparison(T){
 const host=document.querySelector('#compare'),old=host.querySelector('#racecase')?.value||'base';
 host.innerHTML=`<div class="spread row"><h3>${T('同步搜索 · 每次各取一个点','Search race · one pop per tick')}</h3>
 <select aria-label="${T('对照样例','Comparison case')}" id="racecase"><option value="base">${T('教材 A → B','A → B')}</option><option value="short">${T('两步与四步','2 vs 4 steps')}</option><option value="wall">${T('封死通路','Wall')}</option></select></div>
 <p>${T('相同起终点和障碍。Lee 只按步数搜索，最后按同一罚分规则重新计价。白点是本轮出队位置，浅蓝是已检查区域。','Same endpoints and blocks. Lee ignores usage during search. Rescore the final route with the same penalty. White shows the current pop and blue shows settled nodes.')}</p>
 <div class="trio"></div><div class="sweepbar"><button id="raceRun"></button><input id="race" aria-label="${T('有效出队次数','Valid pops')}" type="range" min="1"><output></output></div><p id="compareNote"></p>`;
 const slider=host.querySelector('#race'),button=host.querySelector('#raceRun'),pick=host.querySelector('#racecase');
 pick.value=old;
 let s,all,timer;
 function render(){
  const j=+slider.value;
  host.querySelector('output').textContent=j+' / '+slider.max;
  host.querySelector('.trio').innerHTML=all.map((m,i)=>{
   const n=Math.min(j,m.trace.length),z=m.trace[n-1],done=n===m.trace.length;
   const pos=p=>[14+p[0]*24,182-p[1]*24];
   let cells='';
   for(let x=0;x<12;x++)for(let y=0;y<8;y++){
    let v=x+','+y,[X,Y]=pos([x,y]);
    cells+=s.blocks.includes(v)?`<rect x="${X-9}" y="${Y-9}" width="18" height="18" fill="#657185"/>`:`<circle cx="${X}" cy="${Y}" r="${v in z.seen?8:2}" fill="${v in z.seen?'#86accc':'#52718b'}"/>`;
   }
   const [cx,cy]=pos(z.cur.p);
   return `<div><b>${['Lee','Dijkstra','A*'][i]}　${n}</b>
   <svg viewBox="0 0 292 198" role="img" aria-label="${['Lee','Dijkstra','A*'][i]}">
   <path d="M38 158H62" stroke="#ff8969" stroke-width="12"/>${cells}
   ${done&&m.path.length?'<polyline fill="none" stroke="#d1fe65" stroke-width="5" points="'+m.path.map(pos).join(' ')+'"/>':''}
   <circle cx="${cx}" cy="${cy}" r="7" fill="white"/></svg>
   <span>${done?m.path.length?T('最终代价 ','Final cost ')+m.score:T('不可达','Unreachable'):T('搜索中','Searching…')}</span></div>`
  }).join('');
  host.querySelector('#compareNote').textContent=T('计数包括终点，跳过过期条目。这里比较出队次数，不等同于实际运行时间。','Counts include the goal and exclude stale entries. A pop count is not a timing measurement.');
 }
 function stop(){clearInterval(timer);timer=null;button.textContent=T('播放对照','Replay')+' ▶'}
 function init(){stop();s=setup(pick.value);all=['lee','dijkstra','astar'].map(mode=>solve(s,mode));slider.max=Math.max(...all.map(m=>m.trace.length));slider.value=slider.max;render()}
 pick.onchange=init;slider.oninput=()=>{stop();render()};
 button.onclick=()=>{if(timer)return stop();if(slider.value===slider.max)slider.value=1;render();button.textContent=T('暂停','Pause')+' Ⅱ';
  timer=setInterval(()=>{if(!slider.isConnected)return clearInterval(timer);slider.value=+slider.value+1;render();if(slider.value===slider.max)stop()},145)};
 init()
}
