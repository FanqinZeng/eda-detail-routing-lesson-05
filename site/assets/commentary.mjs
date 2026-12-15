import {explain,phrases} from './explain.mjs';

// The model chooses complete recorded sentences. A gesture has one baseline,
// even if the browser sends many intermediate pointermove events.
export function commentary(video,T){
 const $=id=>document.getElementById(id);
 const panel=$('commentary'), toggle=$('comment-voice'), replay=$('comment-replay');
 const voice=$('voice-language');
 const tracks=new Map();
 let context,output,source,timer,revision=0,answer,previous,enabled=true;
 const audible=()=>enabled&&!video.muted&&video.volume>0;
 const currentLang=()=>voice.value||T('zh','en');
 function status(state){
  panel.dataset.status=state;
  const text={
   idle:T('随操作讲解','Live explanation'), loading:T('加载语音','Loading audio'),
   speaking:T('正在讲解','Speaking'), drag:T('松手后讲解','Release to hear'),
   error:T('语音不可用，请重试','Audio unavailable. Retry.'),
   silent:T('文字讲解','Text only')
  };
  $('comment-label').textContent=text[state];
  toggle.textContent=enabled?T('语音开','Voice on'):T('语音关','Voice off');
  toggle.setAttribute('aria-pressed',String(enabled));
  toggle.setAttribute('aria-label',T('操作语音讲解','Spoken explanations'));
  replay.textContent=T('↻ 重听','↻ Replay');
  replay.disabled=!audible();
  if(enabled&&!audible())$('comment-label').textContent=T('影片已静音','Film muted');
 }
 function stop(){
  ++revision;
  clearTimeout(timer);
  if(source){source.onended=null;source.stop();source.disconnect();source=null}
  status(audible()?'idle':'silent');
 }
 function hide(){
  stop();panel.hidden=true;answer=previous=null;
 }
 function load(lang){
  if(!tracks.has(lang)){
   const base='media/commentary.'+lang;
   const read=async ext=>{
    const res=await fetch(base+ext);
    if(!res.ok)throw Error('audio '+res.status);
    return ext==='.json'?res.json():context.decodeAudioData(await res.arrayBuffer());
   };
   tracks.set(lang,Promise.all([read('.json'),read('.mp3')]).catch(err=>{
    tracks.delete(lang);throw err;
   }));
  }
  return tracks.get(lang);
 }
 // Unlock Web Audio inside a trusted gesture, before debounce or network I/O.
 function prepare(){
  if(!audible())return;
  if(!context){
   context=new AudioContext();
   output=context.createGain();
   output.connect(context.destination);
  }
  if(context.state!=='running')context.resume().catch(()=>{});
  load(currentLang()).catch(()=>{});
 }
 function start(delay=0){
  stop();
  if(!answer||!audible()||!video.paused||document.hidden)return;
  const token=revision,lang=currentLang(),keys=answer.keys;
  try{prepare()}catch{status('error');return}
  status('loading');
  timer=setTimeout(async()=>{
   try{
    const [index,buffer]=await load(lang);
    if(token!==revision||!answer||!audible()||!video.paused||document.hidden)return;
    if(context.state!=='running')throw Error('audio suspended');
    output.gain.value=video.volume;
    let i=0;
    function next(){
     if(token!==revision)return;
     if(source){source.disconnect();source=null}
     if(i===keys.length){status('idle');return}
     const [offset,length]=index.clips[keys[i++]];
     source=context.createBufferSource();
     source.buffer=buffer;
     source.connect(output);
     source.onended=next;
     source.start(0,offset/index.rate,length/index.rate);
     status('speaking');
    }
    next();
   }catch{if(token===revision)status('error')}
  },delay);
 }
 function begin(c){
  previous=structuredClone(c);
  stop();
  try{prepare()}catch{status('error')}
 }
 function update(c){
  answer=explain(c,previous);
  panel.hidden=false;
  const col=T(0,1);
  $('comment-delta').textContent=answer.metric[col];
  const message=answer.keys.map(key=>phrases[key][col]).join(col?' ':'');
  if($('comment-text').textContent!==message)$('comment-text').textContent=message;
  $('comment-hint').textContent=answer.hint[col];
  status(panel.dataset.status||'idle');
 }
 function holding(){if(audible())status('drag')}
 function language(){
  if(answer)start(120);
 }
 toggle.onclick=()=>{enabled=!enabled;start()};
 replay.onclick=()=>start();
 voice.addEventListener('change',language);
 video.addEventListener('volumechange',()=>{
  if(output)output.gain.value=video.volume;
  if(!audible())stop();
  else if(!source)status('idle');
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 window.addEventListener('pagehide',stop);
 window.addEventListener('hashchange',()=>{if(location.hash!=='#film')stop()});
 return {begin,update,holding,start,stop,hide,language};
}
