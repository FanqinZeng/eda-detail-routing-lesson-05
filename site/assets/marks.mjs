export const teal='#83edd5',gold='#ffcd71',red='#ff826f',blue='#9dc4ff',ink='#081c28',muted='#9ec2d2',white='#f5f3ea';
export const base='<rect x="94" y="268" width="1016" height="556" rx="26" fill="#0a212e" stroke="#284651" stroke-width="3"/>';
export const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
export const line=(p,q,color,width=4,attrs='')=>`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${attrs}/>`;
export const dot=([x,y],r,fill,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${attrs}/>`;
export const text=([x,y],label,size=34,c=white)=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${size}" fill="${c}">${label}</text>`;
export const box=(x,y,w,h,fill,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${attrs}/>`;
export const ring=(p,r)=>dot(p,r,'none','stroke="#83edd5" stroke-width="4" stroke-dasharray="9 8" class="film-ring"');
export const hit=(handle,drag=false)=>`data-hit="${handle}" class="${drag?'movable':'tap'}"`;
export const button=(id,label,on=false,disabled=false)=>`<button data-op="${id}" class="${on?'selected':''}" ${disabled?'disabled':''}>${label}</button>`;
export const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};

