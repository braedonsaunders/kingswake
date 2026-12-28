#!/usr/bin/env python3
"""The two charts that hang framed in every hall, inn and steamer: the whole of
the lake, and the Manitou Islands for pilots. Drawn from the same ground the
game is played on.

 wallcharts.py <work dir> <out dir>      then prints.py lays them on the sheet"""
import json,math,subprocess,sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageChops,ImageDraw,ImageFilter,ImageFont
from scipy import ndimage as nd
root=Path(__file__).resolve().parents[1];work,out=Path(sys.argv[1]),Path(sys.argv[2]);N=2048
F='/System/Library/Fonts/Supplemental/'
face={'caps':(F+'Copperplate.ttc',0),'roman':(F+'Baskerville.ttc',0),'italic':(F+'Baskerville.ttc',2),'script':(F+'Apple Chancery.ttf',0),'title':(F+'BigCaslon.ttf',0)}
font=lambda k,s:ImageFont.truetype(face[k][0],s,index=face[k][1])
INK=(58,38,24);RED=(140,44,30)
def ground(name,x0,z0,size):
 f=work/(name+'.f32')
 if not f.exists():
  subprocess.run(['node','--input-type=module','-e',f"import {{loadAtlas}} from '{root}/server/atlas.js';import fs from 'fs';const A=loadAtlas(),N={N},o=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)o[j*N+i]=A.height({x0}+(i+.5)*{size}/N,{z0}+(j+.5)*{size}/N);fs.writeFileSync('{f}',Buffer.from(o.buffer))"],check=True)
 return np.fromfile(f,np.float32).reshape(N,N)
def places():
 s=subprocess.run(['node','--input-type=module','-e',f"import {{places}} from '{root}/shared/gazetteer.js';import * as h from '{root}/shared/harbors.js';const list=Object.values(h).find(v=>Array.isArray(v)&&v[0]?.name&&v[0]?.x!==undefined)||[];console.log(JSON.stringify([places,list.map(p=>({{id:p.id,name:p.name,x:p.x,z:p.z}}))]))"],capture_output=True,text=True,check=True).stdout
 return json.loads(s)
rng=np.random.default_rng(1886)
def cloud(cell,seed=0):
 a=nd.gaussian_filter(np.random.default_rng(seed).standard_normal((N//4,N//4)).astype(np.float32),cell/4,mode='wrap');a=nd.zoom(a,4,order=1);return a/a.std()
def paper():
 """Rag paper that has hung over a stove"""
 a=np.zeros((N,N,3),np.float32)+np.array([226,205,164],np.float32);a+=cloud(160,1)[...,None]*np.array([5,6,8])+cloud(24,2)[...,None]*np.array([2.4,2.6,3])
 y,x=np.mgrid[0:N,0:N]/(N-1);edge=np.minimum(np.minimum(x,1-x),np.minimum(y,1-y))+cloud(60,3)*.006;a-=np.exp(-np.clip(edge,0,1)/.028)[...,None]*np.array([44,54,62])
 # Folded in eight for years before anybody framed it.
 for v,ax in ((.25,x),(.5,x),(.75,x),(.5,y)):d=np.abs(ax-v)*N;a+=(-np.exp(-(d/2.2)**2)*15+np.exp(-((d-5)/4)**2)*6)[...,None]
 for cx,cy,r,k in ((.86,.2,.05,9),(.13,.77,.07,7)):d=np.hypot(x-cx,y-cy)+cloud(20,4)*.0016;a-=(np.exp(-((d-r)/.0035)**2)*k+np.clip(1-d/r,0,1)**.3*k*.35)[...,None]*np.array([.7,1,1.3])
 fibre=nd.gaussian_filter(rng.standard_normal((N,N)).astype(np.float32),(.8,3.2));return a+fibre[...,None]/fibre.std()*1.9
def stroke(a,mask,col,k=1.):
 m=np.clip(mask,0,1)[...,None]*k;return a*(1-m)+np.array(col,np.float32)*m
def lay(a,wet,h,size,coastline=2.6,hills=1.,known=None):
 """Land and water in thin washes, water lines along the shore, hills in hachures"""
 m=size/N;land=~wet;off=nd.distance_transform_edt(wet).astype(np.float32);on=nd.distance_transform_edt(land).astype(np.float32)
 a=stroke(a,wet*(.34+.28*np.exp(-off/34)),(142,170,160));a=stroke(a,land*.3*np.exp(-on/46),(196,150,92));a=stroke(a,land*.16,(206,186,120))
 # Eight lines, each fainter and further from the last, the way engravers did it.
 d=5.
 for i in range(9):a=stroke(a,wet*np.exp(-((off-d)/(.95))**2),(62,86,84),.66*(1-i/10));d+=4.6+i*1.5
 edge=np.minimum(np.where(wet,off,on),9);a=stroke(a,np.exp(-(edge/coastline)**2*1.1),INK,.95)
 img=Image.fromarray(np.clip(a,0,255).astype(np.uint8));dr=ImageDraw.Draw(img)
 s=nd.gaussian_filter(np.where(wet,0,h),5);gz,gx=np.gradient(s);steep=np.hypot(gx,gz)
 if known is not None:steep=steep*known
 step=9
 for j in range(step,N-step,step):
  for i in range(step,N-step,step):
   x=i+rng.uniform(-4,4);y=j+rng.uniform(-4,4);I,J=int(y)%N,int(x)%N;g=steep[I,J]
   if not land[I,J] or on[I,J]<5 or g*hills<.16:continue
   L=min(13,4+g*hills*7);ux,uy=-gx[I,J]/g,-gz[I,J]/g;dr.line([(x,y),(x+ux*L,y+uy*L)],fill=(104,74,46),width=1 if g*hills<.6 else 2)
 return img,dr
def trees(dr,land,on,keep,n,s):
 """A pine is three strokes and a stem"""
 for _ in range(n):
  x,y=rng.uniform(40,N-40,2);I,J=int(y),int(x)
  if not land[I,J] or on[I,J]<s*1.4 or keep[I,J]:continue
  k=s*rng.uniform(.8,1.15);dr.line([(x,y),(x,y-k*1.5)],fill=(74,66,38),width=2)
  for t in (.35,.75,1.15):w=k*(.62-.42*t/1.3);dr.line([(x-w,y-k*t+w*.35),(x,y-k*t-w*.25),(x+w,y-k*t+w*.35)],fill=(82,82,46),width=2)
def text(dr,xy,s,k,size,fill=INK,anchor='mm',space=0,halo=None):
 f=font(k,size)
 if not space:dr.text(xy,s,font=f,fill=fill,anchor=anchor,stroke_width=2 if halo else 0,stroke_fill=halo);return
 w=sum(f.getlength(c) for c in s)+space*(len(s)-1);x=xy[0]-(w/2 if anchor[0]=='m' else 0)
 for c in s:dr.text((x,xy[1]),c,font=f,fill=fill,anchor='l'+anchor[1],stroke_width=2 if halo else 0,stroke_fill=halo);x+=f.getlength(c)+space
def slanted(img,xy,s,k,size,angle,fill=INK,space=0,halo=(222,204,164)):
 """A name that lies along the water it belongs to"""
 f=font(k,size);w=int(sum(f.getlength(c) for c in s)+space*(len(s)-1))+20;t=Image.new('L',(w,size*2),0);d=ImageDraw.Draw(t);x=10
 for c in s:d.text((x,size),c,font=f,fill=235,anchor='lm');x+=f.getlength(c)+space
 t=t.rotate(angle,expand=True,resample=Image.BICUBIC);glow=t.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(2)).point(lambda v:int(v*.72));img.paste(Image.new('RGB',t.size,halo),(int(xy[0]-t.width/2),int(xy[1]-t.height/2)),glow);img.paste(Image.new('RGB',t.size,fill),(int(xy[0]-t.width/2),int(xy[1]-t.height/2)),t)
def rose(img,cx,cy,r):
 dr=ImageDraw.Draw(img)
 for k,(n,w,light) in enumerate(((16,.62,(214,192,148)),(8,.8,(206,182,136)),(4,1.,(222,200,156)))):
  for i in range(n):
   if k<2 and i%2==0:continue
   a=i*2*math.pi/n;q=lambda b,l:(cx+math.sin(b)*l*r,cy-math.cos(b)*l*r);b=math.pi/8 if k<2 else math.pi/4;tip=q(a,w)
   dr.polygon([q(a-b,.2),tip,(cx,cy)],fill=light,outline=INK);dr.polygon([q(a+b,.2),tip,(cx,cy)],fill=RED if k==2 else INK,outline=INK)
 for e in (.66,.7,.88):dr.ellipse([cx-e*r,cy-e*r,cx+e*r,cy+e*r],outline=INK,width=2)
 for i in range(72):a=i*math.pi/36;dr.line([(cx+math.sin(a)*r*.7,cy-math.cos(a)*r*.7),(cx+math.sin(a)*r*(.76 if i%2 else .8),cy-math.cos(a)*r*(.76 if i%2 else .8))],fill=INK,width=2)
 dr.polygon([(cx-r*.1,cy-r*1.02),(cx,cy-r*1.3),(cx+r*.1,cy-r*1.02),(cx,cy-r*1.1)],fill=INK)
def rhumbs(a,cx,cy,k=.16):
 y,x=np.mgrid[0:N,0:N];t=np.arctan2(x-cx,cy-y);r=np.hypot(x-cx,y-cy);m=np.zeros((N,N),np.float32)
 for i in range(16):q=i*math.pi/8;d=np.abs(np.sin(t-q))*r;m=np.maximum(m,np.where(np.cos(t-q)>0,np.exp(-(d/1.1)**2),0))
 return stroke(a,m*(r>30),(120,84,52),k)
def cartouche(img,box,lines):
 """A scroll with its ends curling, and words on it"""
 x,y,X,Y=box;dr=ImageDraw.Draw(img,'RGBA');dr.rectangle([x+10,y+12,X+10,Y+12],fill=(70,46,24,70));dr.rectangle(box,fill=(232,213,174,255),outline=INK,width=4);dr.rectangle([x+12,y+12,X-12,Y-12],outline=INK+(255,),width=2)
 for sx,ex in ((1,x),(-1,X)):
  for j,(r,c) in enumerate(((26,(214,190,146,255)),(15,(190,160,114,255)),(6,(120,84,50,255)))):
   dr.rounded_rectangle([ex-r,y-22+j*4,ex+r,Y+22-j*4],radius=r,fill=c if j<2 else None,outline=INK+(255,),width=3)
 for (s,k,size,at,col,space) in lines:text(ImageDraw.Draw(img),((x+X)/2,y+at),s,k,size,col,space=space)
def border(img,km,x0,z0,size):
 dr=ImageDraw.Draw(img);b=34;w=20;dr.rectangle([b,b,N-b,N-b],outline=INK,width=5);dr.rectangle([b+w,b+w,N-b-w,N-b-w],outline=INK,width=3);n=round(size/km);s=(N-2*b)/n
 for i in range(0,n,2):
  for box in ([b+i*s,b,b+(i+1)*s,b+w],[b+i*s,N-b-w,b+(i+1)*s,N-b],[b,b+i*s,b+w,b+(i+1)*s],[N-b-w,b+i*s,N-b,b+(i+1)*s]):dr.rectangle(box,fill=INK)
def steamer(img,cx,cy,k):
 """The Augusta, going somewhere, in forty strokes"""
 dr=ImageDraw.Draw(img);p=lambda x,y:(cx+x*k,cy-y*k);L=lambda q,w=3:dr.line([p(*v) for v in q],fill=INK,width=w,joint='curve')
 dr.polygon([p(-50,9),p(-46,0),p(44,0),p(54,12),p(40,9)],fill=(214,190,146),outline=INK)
 for y,a,b in ((9,-44,40),(17,-40,34),(25,-26,20)):dr.rectangle([*p(a,y+7),*p(b,y)],fill=(232,213,174),outline=INK,width=2);[L([(x,y),(x,y+7)],2) for x in range(a+4,b,5)]
 dr.rectangle([*p(4,39),*p(14,32)],fill=(232,213,174),outline=INK,width=2)
 for x in (-10,-2):dr.rectangle([*p(x,56),*p(x+4,32)],fill=(96,66,42),outline=INK,width=2)
 dr.pieslice([*p(-24,22),*p(4,-6)],180,360,fill=(214,190,146),outline=INK,width=3);[L([(-10,8),(-10+14*math.cos(a),8+14*math.sin(a))],2) for a in np.linspace(0,math.pi,9)]
 for i in range(24):t=i/23;x=-6-t*70;y=60+t*13+4*math.sin(t*11);r=(2.5+t*7)*k;q=p(x,y);dr.arc([q[0]-r,q[1]-r,q[0]+r,q[1]+r],130+i*40%200,330+i*40%200,fill=(104,80,58),width=2)
 for j in range(4):
  y=-3-j*4;L([(-66+j*6+i,y+1.1*math.sin(i*.55+j)) for i in range(0,124-j*14,2)],2)
def scale(img,x,y,px,km,label):
 dr=ImageDraw.Draw(img)
 for i in range(4):dr.rectangle([x+i*px,y,x+(i+1)*px,y+10],fill=INK if i%2==0 else (232,213,174),outline=INK,width=2);text(dr,(x+i*px,y-18),str(i*km),'roman',24)
 text(dr,(x+4*px,y-18),str(4*km),'roman',24);text(dr,(x+2*px,y+32),label,'italic',28)
def soundings(dr,h,off,to,n,gap,size,keep):
 done=[];wander=cloud(90,12)*1.15
 for _ in range(n*30):
  x,y=rng.uniform(80,N-80,2);I,J=int(y),int(x)
  if off[I,J]<gap*.42 or keep[I,J] or any(math.hypot(x-a,y-b)<gap for a,b in done):continue
  done.append((x,y));dr.text((x,y),str(max(1,round(-h[I,J]/1.8288+wander[I,J]*min(1,off[I,J]/160)))),font=font('italic',size),fill=(70,66,56),anchor='mm')
  if len(done)>=n:break
def finish(img,name):
 a=np.asarray(img).astype(np.float32);a+=(cloud(7,9)*2.4)[...,None];Image.fromarray(np.clip(a,0,255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.2,60,2)).resize((1024,1024),Image.LANCZOS).save(out/(name+'.png'))
gaz,towns=places();by={p['id']:p for p in gaz};out.mkdir(parents=True,exist_ok=True)
def lake():
 size,x0,z0=88000.,-43200.,-42600.;h=ground('lake',x0,z0,size);wet=nd.binary_opening(h<-.05,iterations=1)|((h<-.05)&(nd.uniform_filter((h<-.05).astype(np.float32),5)>.45));P=lambda x,z:((x-x0)/size*N,(z-z0)/size*N)
 keep=np.zeros((N,N),bool)
 for x,y,X,Y in ((560,70,1490,520),(80,1560,900,2000),(1500,1500,2000,2000),(80,80,480,440)):keep[y:Y,x:X]=True
 a=rhumbs(paper(),*P(9500,-2800));z=np.linspace(z0,z0+size,N);seen=np.clip(np.minimum(z+22600,21200-z)/3200,0,1)[:,None];img,dr=lay(a,wet,h,size,2.2,.55,seen);on=nd.distance_transform_edt(~wet);trees(dr,~wet,on,keep,1500,13)
 off=nd.distance_transform_edt(wet)
 for t in towns:
  x,y=P(t['x'],t['z']);dr.ellipse([x-7,y-7,x+7,y+7],fill=RED,outline=INK,width=2)
 side={'west':(0,34,'m'),'oak':(-6,30,'m'),'veil':(-14,-24,'r'),'thorn':(-4,30,'m'),'cairn':(0,-26,'m'),'elm':(14,18,'l'),'lamp':(0,-26,'m'),'saint':(0,-26,'m'),'salt':(12,-22,'l'),'kiln':(0,30,'m'),'rook':(0,-26,'m'),'white':(0,34,'m'),'crown':(14,-14,'l'),'bell':(14,4,'l'),'pine':(0,30,'m'),'tarn':(-6,30,'m'),'drift':(0,30,'m'),'ash':(14,-6,'l')}
 for t in towns:
  dx,dy,an=side.get(t['id'],(0,28,'m'));x,y=P(t['x'],t['z']);text(dr,(x+dx,y+dy),t['name'].replace('’',"'"),'roman',27,anchor=an+'m',halo=(226,208,168))
 for s,x,z in (('LAKE',21000,-10500),('NIPISSING',23200,-7900)):slanted(img,P(x,z),s,'title',54,0,INK,16,(150,176,166))
 for s,x,z,r,q in (('The West Arm',-33800,-6400,0,34),('South Bay',29300,13300,0,30),('Callander Bay',37800,6300,0,27),('French River',-5200,17400,12,34),('Sturgeon River',-1200,-15800,62,26),('Cache Bay',-12900,-14600,0,24),('The Manitous',30400,-3300,0,28),('To Lake Huron',-31500,20600,0,28),('Trout Lake',39600,-11600,0,26)):slanted(img,P(x,z),s,'script',q,r,(70,48,30))
 cartouche(img,(600,120,1448,452),[('A NEW CHART OF','caps',40,62,INK,8),('Lake Nipissing','title',116,150,RED,0),('from the West Arm to Callander,','italic',38,232,INK,0),('with every harbour, bar and island a keel has found','italic',30,276,INK,0)])
 rose(img,264,268,150);steamer(img,1640,1770,3.7)
 dr=ImageDraw.Draw(img);cartouche(img,(130,1610,850,1940),[('REMARKS','caps',36,46,INK,8),('The wind makes up from the south-west after noon,','italic',31,98,INK,0),('and the lake with it, being shoal and quick to anger.','italic',31,138,INK,0),('Keep the Manitous to larboard for Callander.','italic',31,190,INK,0),('Do not trust a calm. Do not trust the ferryman’s','italic',31,240,INK,0),('opinion of the pie.','italic',31,280,INK,0)])
 px=10000/size*N;scale(img,960,1925,px,10,'');border(img,5000,x0,z0,size);finish(img,'chart_lake')
def manitous():
 size,x0,z0=8600.,20900.,-6500.;h=ground('manitou',x0,z0,size);wet=h<-.03;P=lambda x,z:((x-x0)/size*N,(z-z0)/size*N);keep=np.zeros((N,N),bool)
 for x,y,X,Y in ((70,70,900,470),(1450,1500,2000,2000),(70,1650,800,2000)):keep[y:Y,x:X]=True
 a=rhumbs(paper(),1720,1740);img,dr=lay(a,wet,h,size,2.8,1.5);on=nd.distance_transform_edt(~wet);off=nd.distance_transform_edt(wet);trees(dr,~wet,on,keep,2600,20)
 notes={'calderisland':(20,150),'newmanisland':(-60,92),'rankinisland':(60,140)};print([(p['id'],p['kind']) for p in gaz if x0<p['x']<x0+size and z0<p['z']<z0+size])
 for p in gaz:
  if p['kind'] in('isle',) and x0<p['x']<x0+size and z0<p['z']<z0+size:
   x,y=P(p['x'],p['z']);r=p['r']/size*N;dx,dy=notes.get(p['id'],(0,0));x+=dx;up=y+dy if dy else y-r*.9-34 if y>620 else y+r*.9+36;keep[int(max(0,up-30)):int(up+30),int(max(0,x-190)):int(x+190)]=True;text(dr,(x,up),p['name'],'script',46,halo=(200,196,162))
 for t in towns:
  if t['id']=='white':x,y=P(t['x'],t['z']);dr.ellipse([x-10,y-10,x+10,y+10],fill=RED,outline=INK,width=3);text(dr,(x-26,y+2),t['name'],'roman',34,anchor='rm',halo=(200,196,162));keep[int(y-30):int(y+30),int(x-240):int(x+20)]=True
 soundings(dr,h,off,wet,150,112,27,keep)
 for d in (3.7,9.2,18.3):
  # The one, five and ten fathom lines, dotted.
  e=np.abs(h+d);gz,gx=np.gradient(nd.gaussian_filter(h,3));line=(e/np.maximum(np.hypot(gx,gz),.004)<1.5)&(off>14);ys,xs=np.nonzero(line)
  for i in range(0,len(ys),7):
   if (xs[i]//9+ys[i]//9)%2:dr.point([(xs[i],ys[i]),(xs[i]+1,ys[i]),(xs[i],ys[i]+1)],fill=(60,80,78))
 cartouche(img,(130,120,880,430),[('PILOT CHART OF THE','caps',36,56,INK,6),('Manitou Islands','title',92,136,RED,0),('soundings in fathoms, taken with a brick','italic',34,212,INK,0),('on the end of the cook’s washing line','italic',34,254,INK,0)])
 rose(img,1720,1740,190);px=1000/size*N;scale(img,170,1860,px*.5,1,'');dr=ImageDraw.Draw(img);text(dr,(170+px,1905),'Half kilometres','italic',30);border(img,430,x0,z0,size);finish(img,'chart_manitou')
only=sys.argv[3:] or ['lake','manitous']
for k in only:globals()[k]();print(k)
