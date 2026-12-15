import {interactiveFilm} from './in-film.mjs';
import {comparison} from "./comparison.mjs";
import {global,key,title,num,issue,file,mod,headline,lead,heads,facts,questions,reading,stops} from './course.mjs';
import {setup,solve} from './engine.mjs';
import {diagram} from './hero.mjs';
import {lab} from './lab.mjs';
import {initLessonPlayer} from './player.mjs';
import {EXAMPLES} from '../python/examples.mjs';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
function get(k){try{return localStorage.getItem(key+'-'+k)}catch{return null}}
function save(k,v){try{localStorage.setItem(key+'-'+k,v)}catch{}}
let url=new URL(location.href),en=(url.searchParams.get('lang')||get('language'))==='en',alt=false;
const T=(a,b)=>en?b:a,ui=a=>typeof a==='string'?a:T(...a),lang=()=>T('zh','en');
const sections=['concept','lab','film','quiz','notes'];
const video=$('video'),bench=lab(T);
document.documentElement.classList.toggle('dark',!global);
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const source='https://github.com/yongfu-li/eda-learning',up=source+'/tree/003bcd49e3794e6cfd2680181cdbd347d673ad07/courses/'+mod;
let transcript=[],duration=global?281:269,prevTime=0,current=-1,gate=null,attempt=null,idx=0,answers={};
try{answers=JSON.parse(get('answers'))||{}}catch{}
function chip(){
 const s=setup(global?(alt?'edge':'before'):'base');
 if(!global&&alt)s.usage={};
 $('#chip').innerHTML=diagram(global,alt,T,global?solve(s):{s,m:solve(s)});
 $('#swap').innerHTML='<b>⇄</b> '+(global?alt?T('移回 5.99','Back to 5.99'):T('移到 6.00','Move to 6.00'):alt?T('恢复占用','Restore load'):T('清空占用','Clear usage'));
}
const menu=$('#menu');
menu.onclick=()=>{menu.setAttribute('aria-expanded',String($('nav').classList.toggle('expanded')))};
$('nav').onclick=()=>{$('nav').classList.remove('expanded');menu.setAttribute('aria-expanded','false')};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('expanded')){$('nav').click();menu.focus()}});
$('#swap').onclick=()=>{alt=!alt;chip()};
function mini(j){
 let body='',col=global?'#2855de':'#18685d';
 const line=(x,y,X,Y,c='#acbbcd',w=1,extra='')=>`<path d="M${x} ${y} L${X} ${Y}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
 const dot=(x,y,r,c=col)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 if(global){
  body=`<rect x="${[86,86,128][j]}" y="8" width="42" height="36" fill="#d5e3fe"/>`;
  for(let x=2;x<=170;x+=42)body+=line(x,8,x,80);
  for(let y=8;y<=80;y+=36)body+=line(2,y,170,y);
  if(j===0)body+=line(2,35,114,35,col,2,'stroke-dasharray="4 4"')+line(114,35,114,80,col,2,'stroke-dasharray="4 4"')+dot(114,35,6);
  if(j===1)body+=line(2,80,86,80,col,4)+line(86,80,86,44,col,4)+dot(86,44,5);
  if(j===2)body+=dot(170,8,6,'#dd7841')+line(170,8,149,26,col,3)+dot(149,26,6);
 }else{
  if(j===2){
   for(let z=0;z<3;z++)body+=`<rect x="2" y="${z*27+6}" width="${[97,116,173][z]}" height="22" fill="${z?'#dce6e4':col}"/><text x="13" y="${z*27+22}" fill="${z?col:'white'}" font-size="13">f = ${[4,6,12][z]}</text>`;
  }else{
   for(let x=10;x<=170;x+=40)for(let y=10;y<=82;y+=34)body+=dot(x,y,3,'#abbabd');
   body+=line(10,44,170,44,j?'#8bb1aa':'#ed7352',6)+line(10,44,10,10,col,4)+line(10,10,170,10,col,4)+line(170,10,170,44,col,4);
   body+=dot(10,44,7)+dot(170,j?10:44,7);
  }
 }
 return `<svg viewBox="-6 0 194 89" aria-hidden="true">${body}</svg>`
}
function opening(){
 document.documentElement.lang=en?'en':'zh-CN';document.title=ui(title)+' '+num+' · '+(global?'GCell':'A*')+' | Routing Lab';
 menu.setAttribute('aria-label',T('课程导航','Lesson menu'));$('#language').textContent=T('English','中文');
 $('.codeLink').href='python/?lang='+lang();
 $('nav').innerHTML=sections.map((s,i)=>`<a href="#${s}">${T(['原理','实验','影片','自测','资料'],['Theory','Lab','Film','Quiz','Notes'])[i]}</a>`).join('');
 $('#opening').innerHTML=`<div class="tag">${ui(title).toUpperCase()}　/　LESSON ${num}</div><h1>${ui(headline)}</h1><p>${ui(lead)}</p><div class="row"><a class="action" href="#lab">${T('开始实验','Open lab')} <span>↗</span></a><a class="watch" href="#film"><span class="playicon">▶</span>${T('观看影片','Watch film')} <span class="duration">${time(duration)}</span></a></div>`;
 chip();
 sections.forEach((s,i)=>$('#'+s+' .head').innerHTML=`<span class="number">0${i+1}　/　${['CONCEPT','LAB','FILM','QUIZ','NOTES'][i]}</span><h2>${ui(heads[i])}</h2>`);
 $('#steps').innerHTML=facts.map(([a,b,c],i)=>`<article>${mini(i)}<h3>${ui(a)}</h3><p>${ui(b)}</p><div class="formula">${c}</div></article>`).join('');
 $('footer').innerHTML=`<div class="spread row"><span>ROUTING LAB　 /　${ui(title)} ${num}　 ·　 FanqinZeng</span><a href="#top">${T('回到顶部','Back to top')} ↑</a></div>`;
}
function quiz(){
 const [q,options,correct,why,p]=questions[idx],picked=answers[idx],ok=picked===correct,score=questions.filter((v,i)=>answers[i]===v[2]).length;
 $('#exam').innerHTML=`<div class="spread row"><div class="bank">${questions.map((v,i)=>`<button data-q="${i}" aria-pressed="${idx===i}" class="${answers[i]===v[2]?'correct':''}">0${i+1}</button>`).join('')}</div><span>${T('答对','Correct')}　${score} / 5</span></div>
 <div id="question"><h3>${ui(q)}</h3>${options.map((v,i)=>`<button class="choice" aria-pressed="${i===picked}" data-choice="${i}">${String.fromCharCode(65+i)}　${ui(v)}</button>`).join('')}
 ${picked!=null?`<p role="status" class="result ${ok?'pass':''}"><b>${ok?T('答对了。','Correct. '):T('再试一次。','Try again. ')}</b>${ui(why)}</p>`:''}
 <div class="row"><button class="minor" id="verify">${T('去实验验证','Check in the lab')} ↗</button><button class="action" id="advance">${idx===4?T('返回第一题','First question'):T('下一题','Next question')} →</button><button id="clear">${T('重新作答','Reset quiz')}</button></div></div>`;
 $('#verify').onclick=()=>bench.load(p,undefined,true);
 $('#advance').onclick=()=>{idx=(idx+1)%5;quiz();$('.choice').focus({preventScroll:true})};
 $('#clear').onclick=()=>{answers={};idx=0;save('answers','{}');quiz()};
 for(const b of all('[data-q]'))b.onclick=()=>{idx=+b.dataset.q;quiz();all('[data-q]')[idx].focus({preventScroll:true})};
 for(const b of all('.choice'))b.onclick=()=>{let i=+b.dataset.choice;answers[idx]=i;save('answers',JSON.stringify(answers));quiz();all('.choice')[i].focus({preventScroll:true})};
}
function library(){
 $('#library').innerHTML=`<div>${reading.map(([a,b])=>`<h3>${ui(a)}</h3><p>${ui(b)}</p>`).join('')}
 <h3>${T('教材与来源','Sources')}</h3><p>Yongfu Li et al. · <a href="${up}">${mod.split('/')[1]}</a> · <a href="${source}/issues/${issue}">#${issue}</a> · CC BY 4.0</p></div>
 <div><h3>${T('在浏览器中复现','Reproduce in the browser')}</h3><p>${T('打开 Python 实验室，运行参考实现，再修改一个参数。代码在浏览器内执行。','Run the reference in the Python lab and change one input. Execution stays in this browser.')}</p>
 <div class="row"><a class="action" href="python/?lang=${lang()}">Python ${T('实验室','lab')} ↗</a><a download href="downloads/${file}">${file} ↓</a></div>
 ${['reference','exercise','input'].map((k,i)=>`<details class="fold"><summary>${T(['参考实现','编程练习','教材数据'],['Reference solution','Coding exercise','Source data'])[i]}</summary><pre id="${k}"></pre><button class="minor" data-copy="${k}">${T('复制','Copy')}</button></details>`).join('')}
 <details class="fold"><summary>${T('复现与配音说明','Reproduction & voice notes')}</summary><p>${T('下载源码后运行 python3 scripts/serve.py。影片按引擎导出的数据逐帧绘制，使用 macOS Tingting 与 Samantha 合成旁白。','Run python3 scripts/serve.py from the source folder. Frames use exported model states and macOS Tingting and Samantha narration.')}</p></details></div>`;
 $('#reference').textContent=EXAMPLES.reference;$('#exercise').textContent=EXAMPLES.exercise;
 fetch('downloads/'+file).then(r=>r.text()).then(s=>$('#input').textContent=s);
 for(const b of all('[data-copy]'))b.onclick=async()=>{const n=$('#'+b.dataset.copy);try{await navigator.clipboard.writeText(n.textContent);b.textContent=T('已复制','Copied')}catch{window.getSelection().selectAllChildren(n);b.textContent=T('已选中，请复制','Selected for copy')}};
}
function lines(){
 const q=$('#search').value.toLowerCase();
 $('#lines').innerHTML=transcript.map((u,i)=>[u.text.zh,u.text.en].some(s=>s.toLowerCase().includes(q))?`<button data-line="${i}" class="${i===current?'on':''}"><time>${time(u.start)}</time> ${u.text[lang()]}</button>`:'').join('')||T('没有匹配的句子','No matching lines');
}
function film(){
 for(const [k,a,b] of [['voice','配音','Audio'],['speed','倍速','Speed'],['sub','字幕','Captions'],['listtitle','章节','Chapters'],['interactiveText','暂停预测','Pause to predict'],['jump','转到完整实验 ↗','Open full lab ↗']])$('#'+k).textContent=T(a,b);
 $('#return button').textContent=T('← 返回影片，继续播放','← Return and resume');
 $('#caption-mode option:last-child').textContent=T('关闭','Off');
 $('#transcript summary').textContent=T('逐句文字稿 · 点击跳转','Transcript · click a line to seek');
 $('#search').placeholder=T('搜索中英文讲稿','Search in Chinese or English');$('#search').setAttribute('aria-label',$('#search').placeholder);
 lines();live.language();if(gate!==null)ask();
}
function ask(){
 const [q,opts,correct,why]=questions[gate];
 const g=$('#gate');g.hidden=false;
 g.innerHTML=`<h3>${ui(q)}</h3><div class="row">${opts.map((v,i)=>`<button class="choice" data-try="${i}" aria-pressed="${attempt===i}">${ui(v)}</button>`).join('')}</div>
 ${attempt!==null?'<p role="status">'+(attempt===correct?T('正确。','Correct. '):T('再想想。','Try again. '))+ui(why)+'</p>':''}
 <div class="row"><button id="resume" class="action">${T('继续播放','Continue')}</button><button id="live-question">${T('在画面上试一试','Try on screen')}</button><button id="review">${T('回看上一段','Replay lead-in')}</button></div>`;
 for(const b of all('[data-try]'))b.onclick=()=>{attempt=+b.dataset.try;ask();all('[data-try]')[attempt].focus({preventScroll:true})};
 $('#live-question').onclick=()=>live.enter();
 $('#resume').onclick=()=>{dismiss();resumeVideo()};
 $('#review').onclick=()=>{dismiss();video.currentTime=Math.max(0,video.currentTime-11);resumeVideo()};
}
function resumeVideo(){
 video.play().catch(e=>{if(e.name!=='AbortError')$('#video-status').textContent=T('请在播放器中继续。','Press play to continue.')});
}
function dismiss(){gate=null;attempt=null;$('#gate').hidden=true}
const live=interactiveFilm({T,video,resumeVideo,cues:()=>transcript,closeQuiz:dismiss});
const asked=new Set();
function track(){
 const t=video.currentTime,u=transcript.find(v=>v.start<=t&&v.end>t);
 if(!u)return;
 const k=transcript.indexOf(u);
 if(k!==current){
  current=k;all('[data-line]').forEach(b=>b.classList.toggle('on',+b.dataset.line===k));
  all('[data-chapter]').forEach(b=>b.classList.toggle('on',+b.dataset.chapter===u.chapter));
 }
 const stop=stops.find(([id])=>id===u.id);
 if(stop&&$('#interactive').checked&&!video.paused&&!video.seeking&&!asked.has(u.id)&&prevTime<u.start&&t-u.start<.9){
  asked.add(u.id);video.pause();gate=stop[1];ask();$('[data-try]').focus({preventScroll:true})
 }
 prevTime=t;
}
video.addEventListener('timeupdate',track);
video.addEventListener('play',()=>{dismiss();bench.pause();if(video.currentTime<.1)asked.clear()});
video.addEventListener('ended',()=>asked.clear());
$('#interactive').onchange=()=>{if(!$('#interactive').checked)dismiss()};
$('#search').oninput=lines;
$('#lines').onclick=e=>{const b=e.target.closest('button');if(!b)return;dismiss();video.currentTime=transcript[+b.dataset.line].start;resumeVideo();$('.screen').scrollIntoView({block:'center'})};
$('#chapters').addEventListener('click',()=>{dismiss();current=-1;track();if(innerWidth<=810)$('.screen').scrollIntoView({block:'center'})});
video.addEventListener('loadedmetadata',()=>{current=-1;track()});
$('#caption-mode').addEventListener('change',()=>queueMicrotask(()=>{current=-1;track()}));
$('#video-transcript').onclick=e=>{e.preventDefault();$('#transcript').open=true;$('#transcript').scrollIntoView()};
$('#jump').onclick=()=>{
 video.pause();
 const custom=live.take();
 if(custom){
  $('#return').hidden=false;
  bench.load(custom.preset,custom.step,true,custom.state);
  return;
 }
 const u=transcript.find(v=>v.start<=video.currentTime&&v.end>video.currentTime)||transcript.at(-1);
 if(!u)return;
 $('#return').hidden=false;
 let state=u.text.state,step;
 if(gate!==null){state=questions[gate][4];dismiss()}
 if(!global){
  const p=Math.min(1,Math.max(0,((video.currentTime-u.start)/u.duration-.04)/.83)),k=+u.id.split('-')[1];
  if(u.id.startsWith('heap'))step=0;
  if(u.id.startsWith('ties'))step=Math.min(5,Math.floor((k+p*p*(3-2*p))*2));
  if(u.id.startsWith('relax'))step=[0,4,6][k];
  if(u.id==='proof-0')step=6;
 }
 if(global&&['load','compare'].includes(u.id.split('-')[0])){bench.load(state,step,true);$('#net').value='all';$('#net').dispatchEvent(new Event('change'))}
 else bench.load(state,step,true);
};
$('#return button').onclick=()=>{bench.pause();$('#return').hidden=true;location.hash='film';if(gate===null)resumeVideo()};
function translate(){comparison(T);opening();bench.language();film();quiz();library()}
$('#language').onclick=()=>{
 en=!en;save('language',lang());const url=new URL(location.href);url.searchParams.set('lang',lang());history.replaceState(null,'',url);
 translate();document.dispatchEvent(new CustomEvent('lessonlanguagechange',{detail:{language:lang()}}));current=-1;track()
};
window.addEventListener('scroll',()=>$('#progress').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%',{passive:true});
translate();
await Promise.all([initLessonPlayer(),fetch('media/cues.json').then(r=>r.json()).then(x=>{transcript=x;lines()})]);
live.sync();track();
if(sections.includes(location.hash.slice(1)))$(location.hash).scrollIntoView({behavior:'instant'});
