"""Deterministic, seekable animation. All snapshots originate in the lesson engine."""
from film_common import *
import sys
root=Path(__file__).resolve().parents[1]
lang=sys.argv[1];f=Film(root,lang)
data=json.loads((root/'video/data.json').read_text())
C='#83edd5';Y='#ffcd71';R='#ff826f';B='#9dc4ff';N='#7fa5af';I='#f4f3e8';L='#284651'
def tr(a,b):return a if lang=='zh' else b
def txt(v,x,y,size=32,col=I,w=680):
 f.text(im,str(v),x,y,f.fit_size(str(v),w,size),col)
def center(v,x,y,size=31,col=I):
 sp=f.sprite(str(v),size,col,False);im.paste(sp,(round(x-sp.width/2),round(y-sp.height/2)),sp)
def circ(x,y,r,fill=None,stroke=None,width=2):
 d.ellipse((x-r,y-r,x+r,y+r),fill,stroke,width)
def line(a,b,c,w=2):d.line([a,b],c,w)
def stroke(a,b,q,c,width=8):
 q=min(1,max(0,q));p=tuple(mix(x,y,q) for x,y in zip(a,b))
 if q>0:line(a,p,c,width);circ(*p,width//2,c)
 return p
def flow(points,q,c,width=9):
 if len(points)<2:return
 lengths=[math.dist(a,b) for a,b in zip(points,points[1:])];remain=sum(lengths)*q
 for (a,b),dist in zip(zip(points,points[1:]),lengths):
  if dist>0 and remain>0:
   v=stroke(a,b,remain/dist,c,width)
   if remain<dist:circ(*v,11,I)
  remain-=dist
def panel(title,values,active):
 txt(title,1166,298,30,N,596)
 for i,(label,value) in enumerate(values):
  y=364+i*142;col=Y if i==active else C if i<active else B
  d.rounded_rectangle((1165,y,1818,y+120),16,'#143940' if i==active else '#102b36')
  if i==active:line((1168,y+12),(1168,y+108),col,5)
  txt(label,1193,y+13,26,N,598);txt(value,1193,y+56,43,col,597)
def bar(x,y,n,total,col,w=538):
 d.rounded_rectangle((x,y,x+w,y+19),8,L)
 if n>0:d.rounded_rectangle((x,y,x+w*n/total,y+19),8,col)
def frame(t):
 global im,d
 im,sc=f.frame_shell(t);d=ImageDraw.Draw(im)
 unit=next((u for u in sc['units'] if t<u['end']),sc['units'][-1])
 k=sc['units'].index(unit);a=(t-unit['start'])/unit['duration'];q=ease((a-.04)/.83)
 id=sc['id'];state=unit['text']['state'];case=data[state];s=case['s'];m=case['m']
 d.rounded_rectangle((94,268,1110,824),26,'#0a212e',L,2)
 for j in range(3):
  x=1260+j*108;line((x,68),(x+90,68),L,6);stroke((x,68),(x+90,68),1 if k>j else a if k==j else 0,C,6)
 draw(id,s,m,case,k,a,q,state)
 return im
def draw(id,s,m,case,k,a,q,state):
 small=id not in ['bench','layers'] and state!='wall'
 scale=156 if small else 68
 def xy(p):return (249+p[0]*scale,701-p[1]*scale) if small else (220+p[0]*68,760-p[1]*58)
 start=s['start'];goal=s['goal'];trace=m['trace'];cnt=len(trace)
 index=min(cnt-1,int(q*cnt))
 if id=='heap':index=0
 if id=='ties':index=min(5,int((k+q)*2))
 if id=='relax':index=[0,4,6][k]
 if id=='proof':index=6 if k==0 else cnt-1
 z=trace[index]
 if id=='race':
  for r,route in enumerate([case['lee'],m]):
   y=422+r*243;c=R if not r else C
   txt(tr('直达','Direct') if r==0 else tr('绕行','Detour'),152,y-114,30,c)
   show=q if k==r else 1 if k>r else 0
   pts=[(240+(x-1)*285,y-(v-1)*92) for x,v in route['path']]
   for p1,p2 in zip(pts,pts[1:]):line(p1,p2,L,8)
   flow(pts,show,c,12)
   for p in pts:circ(*p,10,I)
   for j,(p1,p2) in enumerate(zip(pts,pts[1:])):
    if (j+.45)/(len(pts)-1)<show:center(11 if not r and j==0 else 1,(p1[0]+p2[0])/2+(-34 if p1[0]==p2[0] else 0),(p1[1]+p2[1])/2-(30 if p1[1]==p2[1] else 0),29,c)
   bar(325,y-87,show*route['score'],12,c,589)
   if show>.85:center(route['score'],987,y,54,c)
  panel(tr('总计分','Total cost'),[(tr('两步','Two steps'),'11 + 1 = 12'),(tr('四步','Four steps'),'1 + 1 + 1 + 1 = 4'),(tr('节省','Saved'),'12 − 4 = 8')],k);return
 if id=='cost':
  u=list(s['usage'].values() or [0]) if s['usage'] else [0]
  txt(tr('已用','Used')+f"   {u[0]}     /     "+tr('容量','Capacity')+'   1',157,320,33,N)
  for j in range(k+1):
   y=475+j*112
   active=j==k
   stroke((260,y),(932,y),q if active else 1,Y if active else C,15)
   circ(260,y,17,I);circ(932,y,17,I)
   center('+1' if active else '1',186,y,30,Y if active else C)
   if j>0:txt('+10',964,y-24,32,R)
  panel(tr('单步计价','Step cost'),[(tr('加入后','New load'),f'{k} + 1 = {k+1}'),(tr('超额','Excess'),f'max(0, {k+1} − 1) = {k}'),(tr('代价','Cost'),f'1 + 10 × {k} = {1+k*10}')],2);return
 for x in range(6 if small else 12):
  for y in range(3 if small else 8):
   X,Y0=xy((x,y));p=f'{x},{y}'
   if x< (5 if small else 11):line((X,Y0),xy((x+1,y)),L,3)
   if y<(2 if small else 7):line((X,Y0),xy((x,y+1)),L,3)
   circ(X,Y0,5,N)
   if p in s['blocks']:
    r=scale*.36;d.rounded_rectangle((X-r,Y0-r,X+r,Y0+r),6,'#4c606d');line((X-r*.6,Y0+r*.6),(X+r*.6,Y0-r*.6),N,3)
   if not x:center(y,X-51,Y0,23,N)
   if not y:center(x,X,Y0+42,23,N)
 for key,v in s['usage'].items():
  first,last=[xy(tuple(map(int,p.split(',')))) for p in key.split('|')]
  line(first,last,R if v>=s['cap'] else B,14)
  if small:center(f"{v}/{s['cap']}",(first[0]+last[0])/2,first[1]+33,25,R if v>=s['cap'] else B)
 if id in ('ties','heap','relax','proof','force','finish','intro'):
  for key in z['seen']:
   X,Y0=xy(list(map(int,key.split(','))));circ(X,Y0,11,'#367481')
  for node in z['open']:
   x,y=node['p']
   if small and (x>5 or y>2):continue
   X,Y0=xy(node['p']);circ(X,Y0,24 if small else 10,'#1f494f',C)
   if small:center(node['f'],X,Y0,25,C)
  circ(*xy(z['cur']['p']),33 if small else 18,None,Y,4)
 direct=case['lee']['path'];path=m['path']
 if id=='layers':
  if k==0:flow([xy(t) for t in [[1,1],[4,1],[4,5]]],q,C,8)
  if k==1:flow([xy(t) for t in [[1,1],[2,1],[1,1]]],q,Y,6)
  if k==2:circ(*xy((5.5,2.5)),82+6*math.sin(q*10),None,Y,4)
  vals=[(tr('方向','Direction'),'M1  →      M2  ↑'),(tr('共享容量','Shared capacity'),'(1,1) ↔ (2,1)'),(tr('硬障碍','Blocked sites'),'x = 5,6    y = 2,3')]
 elif id in ('ties','heap','relax','proof'):
  if id=='heap':
   vals=[(tr('优先级','Priority'),'f = g + h'),(tr('向右','Right'),'11 + 1 = 12'),(tr('向下','Down'),'1 + 3 = 4')]
   if k:flow([xy(start),xy([2,1] if k==1 else [1,0])],q,Y,6)
  elif id=='ties':
   vals=[(tr('出队','Pop')+'   '+str(index+1),tuple(z['cur']['p']))]+[(str(tuple(n['p'])),f"{n['g']} + {n['h']} = {n['f']}") for n in z['open'][:2]]
  elif id=='relax':
   vals=[(tr('旧代价','Previous cost'),'g = 11'),(tr('新代价','Improved cost'),'g = 3'),(tr('更新条件','Relax if'),'3 < 11')]
   flow([xy(v) for v in (direct[:2] if k==0 else path[:4])],q,R if k==0 else C)
  else:
   vals=[(tr('终点入队','Goal discovered'),'# 07'),(tr('终点出队','Goal popped'),'# 10'),(tr('前驱回溯','Backtrack'),'4 '+tr('步','steps')+'   /   3 '+tr('转向','turns'))]
   if k==2:flow([xy(v) for v in reversed(path)],q,Y)
   elif k==1:flow([xy(v) for v in path],q,C)
 elif id=='bench':
  vals=[('Lee  /  '+tr('重新计价','rescored'),f"7 → {case['lee']['score']}"),('Dijkstra   /   h = 0',f"{case['dijkstra']['count']}   ·   g = 9"),('A*   /   Manhattan',f"{cnt}   ·   g = 9")]
  route=[case['lee'],case['dijkstra'],m][k]
  pops=route['pops'] if k<2 else [r['cur']['p'] for r in trace]
  for p in pops[:round(q*len(pops))]:circ(*xy(p),10,'#367481')
  flow([xy(v) for v in route['path']],q,Y if k==0 else C)
 else:
  if id=='intro':
   vals=[(tr('步数','Steps'),'2   /   4'),(tr('占用量','Usage'),'1   /   1'),(tr('目标','Objective'),tr('总代价最低','Minimum cost'))]
  elif id=='force':vals=[(tr('出口数','Exits'),'1' if k<2 else '3'),(tr('路径代价','Cost'),m['score'] if path else '—'),(tr('结果','Result'),tr('无路径','No path') if not path else tr('必须穿越','Forced crossing'))]
  else:vals=[(tr('容量','Capacity'),s['cap']),(tr('步数','Steps'),m['length']),(tr('总代价','Score'),m['score'])]
  flow([xy(v) for v in (direct if id=='intro' and k==0 else path)],q,Y if id=='intro' and k==0 else C,10)
 for t,label in [(start,'S'),(goal,'T')]:
  X,Y0=xy(t);circ(X,Y0,23 if small else 18,Y if label=='S' else C);center(label,X,Y0,26 if small else 21,BG)
 panel(tr('搜索记录','Search record'),vals,k)
if __name__=='__main__':
 f.output_materials(frame)
 print(lang,f.duration,flush=True)
 if 'sample' in sys.argv:
  f.stills(frame);f.encode(frame,True)
 elif 'stills' in sys.argv:f.stills(frame)
 else:f.encode(frame)

