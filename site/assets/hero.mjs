// An orthographic drawing in chip coordinates, with separate metal and dielectric layers.
export function diagram(global,alt,T,model){
 const P=(x,y,z=0)=>[50+34*x+31*y,226+15*x-18*y-z]
 const wire=(pts,stroke,w=1,extra='')=>'<polyline points="'+pts.join(' ')+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>'
 const face=(pts,fill,line='none',extra='')=>'<polygon points="'+pts.join(' ')+'" fill="'+fill+'" stroke="'+line+'" '+extra+'/>'
 const el=(p,r,c,extra='')=>'<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="'+r+'" ry="'+r*.55+'" fill="'+c+'" '+extra+'/>'
 const rect=(x,y,w,h,z,c,outline,extra)=>face([P(x,y,z),P(x+w,y,z),P(x+w,y+h,z),P(x,y+h,z)],c,outline,extra)
 const cube=(x,y,w,h,z,th,c1,c2,top,line)=>face([P(x,y,z),P(x+w,y,z),P(x+w,y,z-th),P(x,y,z-th)],c1,line)+face([P(x+w,y,z),P(x+w,y+h,z),P(x+w,y+h,z-th),P(x+w,y,z-th)],c2,line)+rect(x,y,w,h,z,top,line)
 const label=(x,y,t,c=ink,size=15)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+size+'" font-weight="600">'+t+'</text>'
 const ink=global?'#16335d':'#c2dafa',acc=global?'#2657e4':'#cbfc68',pale=global?'#7897c6':'#6990ad'
 let svg='<svg viewBox="0 0 766 522" role="img" aria-label="'+(global?'GCell':'A*')+'"><defs><filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="12"/></filter><linearGradient id="sheet" x2="1" y2=".8"><stop stop-color="'+(global?'#e4edff':'#213959')+'"/><stop offset="1" stop-color="'+(global?'#a6c2f6':'#0a192b')+'"/></linearGradient><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke="'+pale+'" stroke-width="1"/></pattern></defs>'
 svg+=rect(.15,0,12,8,-52,global?'#243e872d':'#000a','none','filter="url(#soft)"')
 for(let i=0;i<3;i++){
  const z=-34+i*14
  svg+=cube(0,0,12,8,z,9,global?['#23397a','#4265be','#6594ec'][i]:'#162940',global?'#284c9e':'#081426','url(#sheet)',global?'#4568bb':'#44668a')
  for(let x=0;x<24;x++)svg+=wire([P(x/2+.2,0,z-3),P(x/2+.36,0,z-3)],i===1?'#edaf64':pale,2)
 }
 svg+=cube(0,0,12,8,0,7,global?'#91b3fa':'#243654',global?'#6086d6':'#152843','url(#sheet)',pale)
 // Fine lithography and routed vias.
 for(let j=0;j<45;j++){
  let x=(j*19%108)/10+.15,y=(j*37%69)/10+.2,c=global?'#386cba40':'#79b0e628'
  svg+=wire([P(x,y),P(x+.56,y),P(x+.56,y+.55),P(x+.96,y+.55)],c,1.15)+el(P(x,y),2,c)
 }
 let focus
 if(global){
  for(let x=0;x<4;x++)for(let y=0;y<2;y++){
   let on=x===model.focus.cell[0]&&y===model.focus.cell[1]
   svg+=rect(x*3+.04,y*4+.04,2.92,3.92,1,on?'#3168f5':'#f7fbff94',on?'#1a43c6':'#6187cb')
   if(on)svg+=rect(x*3+.12,y*4+.12,2.76,3.76,2,'none','#bde8ff')
   svg+=label(...P(x*3+1.5,y*4+2.1,-4),x+','+y,on?'white':'#5b76aa',16)
  }
  for(let x=0;x<=12;x++)svg+=wire([P(x,-.15,-42),P(x,-(x%3?.32:.6),-42)],ink,1.3)
  for(let x=0;x<=12;x+=3)svg+=label(...P(x,-.93,-48),x,ink,14)
  for(let y=0;y<=8;y+=4)svg+=label(...P(-.62,y,-2),y,ink,14)
  for(let [k,v] of Object.entries(model.map)){
   let hi=k==='E',p=P(v.x,v.y,6),z=hi?122:32
   if(k==='F'){svg+=wire([p,[p[0]+38,p[1]-28]],ink,1.6)+label(p[0]+49,p[1]-27,'F',ink,16);continue}
   svg+=el(p,hi?22:14,'#193e9355')+el(p,hi?13:8,hi?'#ff934c':'#224fc6','stroke="white" stroke-width="2"')
   if(!hi){svg+=wire([p,P(v.x,v.y,z)],'#3b60b5',2)+el(P(v.x,v.y,z),8,'#355de2')+label(...P(v.x,v.y,z+10),k,ink,15)}
   else focus=p
  }
  const [x,y]=focus
  svg+=wire([focus,[x,y-137],[x+70,y-175],[x+180,y-175]],ink,1.5)+el(focus,27,'none','stroke="#ff8d41" stroke-width="2" class="ping"')
  svg+='<circle cx="'+x+'" cy="'+(y-136)+'" r="7" fill="#ff7b2f" stroke="white" stroke-width="2"/>'
  svg+=label(x+125,y-192,'E   ('+model.focus.x+', 3)',ink,18)
 }else{
  const pt=([x,y],z=4)=>P(x+.5,y+.5,z)
  for(let x=0;x<12;x++){
   svg+=wire([pt([x,0]),pt([x,7])],'#456480',1)
   for(let y=0;y<8;y++)svg+=el(pt([x,y]),3.4,'#6798c1')
  }
  for(let y=0;y<8;y++)svg+=wire([pt([0,y]),pt([11,y])],'#476a84',1)
  for(const k of model.s.blocks){let [x,y]=k.split(',').map(Number)
   svg+=cube(x+.04,y+.04,.92,.92,27,25,'#374862','#243552','#637490','#869bbb')+rect(x+.04,y+.04,.92,.92,28,'url(#hatch)','none')}
  const p=model.m.path.map(v=>pt(v,9)),h=[pt([1,1],7),pt([2,1],7)]
  if(!alt)svg+=wire(h,'#ff7254',14)
  svg+=wire(p,acc,21,'filter="url(#soft)"')+wire(p,'#182633',13)+wire(p,acc,7,'pathLength="1" class="trace"')
  if(!alt)svg+=wire([h[0],h[1]],'#ff654a',9)+wire([h[1],[h[1][0]-22,h[1][1]-96],[h[1][0]-118,h[1][1]-96]],'#ff896e',1.5)+label(h[1][0]-97,h[1][1]-108,T('满载','Full'),'#ff927c',17);
  for(const [v,c] of [[p[0],'S'],[p.at(-1),'T']]){
   svg+=el(v,19,'#163556','stroke="'+acc+'" stroke-width="3"')+wire([v,[v[0],v[1]-57]],acc,3)
   svg+='<circle cx="'+v[0]+'" cy="'+(v[1]-58)+'" r="17" fill="'+acc+'"/>'+label(v[0],v[1]-52,c,'#14263c',19)
  }
  let [x,y]=pt([6,3],28)
  svg+=wire([[x,y],[x,y-97],[x+48,y-127],[x+160,y-127]],pale,1.6)+label(x+107,y-141,T('硬障碍','Blockage'),ink,17)
  svg+=label(...P(6,-1.25,-65),'A*   /   '+T('代价 ','COST ')+model.m.score,acc,17)
 }
 return svg+'</svg>'
}
