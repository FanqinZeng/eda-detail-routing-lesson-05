import {commentary} from './commentary.mjs';
import {setup} from './engine.mjs';
import {scene,hotspots,draw,press,move,adjust,keyboard} from './on-screen.mjs';

// Use the source film's coordinate system so a gesture can start on a moving frame.
export function interactiveFilm({T,video,cues,resumeVideo,closeQuiz}){
 const $=s=>document.querySelector(s),layer=$('#in-film'),map=$('#live-map');
 const screen=$('.screen'),start=$('#live-start'),tools=$('#live-tools'),readout=$('#live-readout');
 const coach=commentary(video,T);
 let live=null,seed=null,drag=null,tag='',frameId=null,frameTime=0;
 function at(time){
  const list=cues();
  const u=list.find(c=>time>=c.start&&time<c.end)??list.at(-1);
  if(!u)return null;
  const [id,index]=u.id.split('-'),k=Number(index);
  const x=Math.min(1,Math.max(0,((time-u.start)/u.duration-.04)/.83));
  const c={id,k,q:x*x*(3-2*x),state:setup(u.text.state),preset:u.text.state,time};
  scene(c);
  return c;
 }
 function sync(time=video.currentTime,force=false){
  if(live)return;
  const c=at(time);
  if(!c)return;
  layer.hidden=false;
  const next=[c.id,c.k,c.tracking].join('/');
  if(!force&&tag===next)return;
  tag=next;
  const hint=hotspots(c,T);
  map.innerHTML=hint.svg;
  start.textContent='✥  '+hint.label;
  $('#live-help').textContent=hint.help+T(' 操作后会按结果讲解。',' Hear an explanation after each edit.');
  map.setAttribute('aria-label',hint.label);
 }
 function tick(){
  if(video.paused||live||frameId!=null||!video.requestVideoFrameCallback)return;
  frameId=video.requestVideoFrameCallback((now,meta)=>{
   frameId=null;frameTime=meta.mediaTime;
   if(!video.paused&&!live){sync(frameTime);tick()}
  })
 }
 function render(){
  if(!live)return;
  const view=draw(live,T);
  coach.update(live);
  map.innerHTML=view.svg;
  map.setAttribute('aria-label',view.help);
  $('#live-title').textContent=view.title;
  $('#live-help').textContent=view.help;
  $('#live-time').textContent='Ⅱ  '+Math.floor(live.time/60)+':'+String(Math.floor(live.time%60)).padStart(2,'0');
  readout.innerHTML=view.stats.map(([name,value])=>`<div><span>${name}</span><strong>${value}</strong></div>`).join('');
  const old=tools.contains(document.activeElement)?document.activeElement.dataset.op:null;
  if(tools.innerHTML!==view.tools){
   tools.innerHTML=view.tools;
   if(old)tools.querySelector('[data-op="'+old+'"]')?.focus({preventScroll:true});
  }
 }
 function enter(fromPointer=false){
  if(live)return true;
  const t=!video.paused&&Math.abs(frameTime-video.currentTime)<.1?frameTime:video.currentTime;
  const c=at(t);
  if(!c)return false;
  video.pause();
  closeQuiz();
  live=c;seed=structuredClone(live);
  layer.classList.add('editing');
  $('#film-frame').classList.add('editing');
  map.setAttribute('tabindex','0');
  video.inert=true;
  render();
  if(!fromPointer){map.focus({preventScroll:true});coach.start(160)}
  return true;
 }
 function leave(){
  if(!live)return;
  coach.hide();
  live=seed=drag=null;
  layer.classList.remove('editing','holding');
  $('#film-frame').classList.remove('editing');
  map.removeAttribute('tabindex');
  tools.replaceChildren();readout.replaceChildren();
  video.inert=false;
  sync(video.currentTime,true);
 }
 function take(){
  if(!live)return null;
  const data={state:structuredClone(live.state),preset:live.preset,step:live.step};
  leave();return data;
 }
 function language(){
  $('#live-close').textContent=T('返回原画面','Original frame');
  $('#live-reset').textContent=T('↺ 重置','↺ Reset');
  $('#live-resume').textContent=T('▶ 继续原片','▶ Resume film');
  $('#live-full').textContent=document.fullscreenElement===screen?T('退出全屏','Exit full screen'):T('⛶ 互动全屏','⛶ Full player');
  $('#live-full').hidden=!screen.requestFullscreen;
  if(live)render();else sync(video.currentTime,true);
 }
 function point(e){
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse());
  return [p.x,p.y];
 }
 map.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||drag)return;
  const target=e.target.closest('[data-hit]');
  if(!target)return;
  e.preventDefault();
  const handle=target.dataset.hit,origin=point(e);
  const first=!live;
  if(first)layer.classList.add('holding');
  if(!enter(true)){layer.classList.remove('holding');return}
  
  map.focus({preventScroll:true});
  map.setPointerCapture(e.pointerId);
  drag={origin,handle,id:e.pointerId,listRow:first&&live.id==='table'};
  coach.begin(live);
  press(live,drag);
  coach.holding();
  render();
 });
 map.addEventListener('pointermove',e=>{
  if(!live||!drag||drag.id!==e.pointerId)return;
  if(move(live,drag,point(e)))render();
 });
 function release(e){
  if(!drag||e.pointerId!==drag.id)return;
  drag=null;layer.classList.remove('holding');
  if(e.type==='pointerup')coach.start(140);else coach.stop();
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(name,release);
 map.addEventListener('keydown',e=>{
  if(!live||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.key))return;
  const before=structuredClone(live);
  if(keyboard(live,e)){
   e.preventDefault();
   coach.begin(before);render();
   if(JSON.stringify(before.state)!==JSON.stringify(live.state))coach.start(330);
  }
 });
 tools.onclick=e=>{
  const op=e.target.closest('[data-op]')?.dataset.op;
  if(op&&live){coach.begin(live);adjust(live,op);render();coach.start(190)}
 };
 start.onclick=()=>enter();
 $('#live-reset').onclick=()=>{coach.hide();live=structuredClone(seed);render();coach.start(160)};
 $('#live-close').onclick=()=>{leave();start.focus({preventScroll:true})};
 $('#live-resume').onclick=()=>{leave();video.focus({preventScroll:true});resumeVideo()};
 layer.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&live){e.preventDefault();$('#live-close').click()}
 });
 $('#live-full').onclick=async()=>{
  try{
   if(document.fullscreenElement===screen)await document.exitFullscreen();
   else await screen.requestFullscreen();
  }catch{$('#video-status').textContent=T('浏览器未提供互动全屏，可继续在页面内操作。','Fullscreen is unavailable. Use the inline player.')}
 };
 document.addEventListener('fullscreenchange',language);
 document.addEventListener('lessonlanguagechange',()=>{if(live)queueMicrotask(coach.language)});
 video.addEventListener('play',()=>{leave();tick()});
 video.addEventListener('pause',()=>{
  if(frameId!=null){video.cancelVideoFrameCallback(frameId);frameId=null}
  sync();
 });
 video.addEventListener('timeupdate',()=>{if(!video.requestVideoFrameCallback||video.paused)sync()});
 video.addEventListener('seeked',()=>{
  if(live&&Math.abs(live.time-video.currentTime)>.25)leave();
  frameTime=video.currentTime;sync();tick()
 });
 return {language,enter,take,sync};
}
