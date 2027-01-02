"""Forest birds. Sections in mm. The folded primaries follow the shoulder."""
import numpy as np
from scipy.ndimage import map_coordinates
from herd import Hide
from brush import ease

def sculpt(kind):
 grouse=kind=='grouse';downy=kind=='woodpecker'
 h=Hide(.56,[(-30,30),(-4,94),(-94,86)])
 if downy:
  rows=[(-50,20,1,1),(-33,25,10,9),(-16,31,14,15),(2,39,16,20),(18,48,14,18),(25,58,12,14),(34,62,14,15),(44,63,12,12),(50,63,5,5),(53,63,1,1)]
  tail=(-86,9);eye=(12,66,41);bill=(49,63,76,62)
 elif grouse:
  rows=[(-54,43,1,1),(-42,41,13,10),(-20,39,23,19),(0,38,24,23),(19,39,21,22),(30,46,16,17),(37,58,13,15),(42,63,12,15),(51,65,10,11),(57,63,1,1)]
  eye=(10,68,49);bill=(52,64,65,61)
  for i in range(6):h.stem([(0,69,45-i,5),(0,77,39-i,2.3),(0,80+i,34-i,.6)],1.7)
  tail=(-89,50)
 else:
  rows=[(-43,30,1,1),(-30,32,9,8),(-15,33,16,15),(4,34,18,19),(20,37,17,18),(27,45,15,15),(33,51,16,16),(40,52,14,14),(48,50,10,9),(51,51,1,2)]
  eye=(13,54,42);bill=(48,51,61,50)
  tail=(-83,28)
 h.sections(rows,3)
 a,b,u,v=bill
 h.stem([(0,b,a-2,4.4),(0,b,a+2,3.45),(0,v,u,.55)],1.1)
 ty,tz=tail[1],tail[0]
 for i in range(-4,5):
  h.stem([(i*1.8,rows[2][1],-15,3.6),(i*(5.1 if grouse else 2.2),ty,tz+i*i*(.45 if grouse else .29),2.35)],.7)
 x,y,z=eye
 for side in [1,-1]:
  h.oval(x*side,y,z,2.45,2.65,2.65,.8)
  # Scapulars mound over the shoulder. The primaries lie under them
  # while the bird is feeding and fan out from the same bone in flight.
  b=19 if grouse else 13.6
  a=42 if downy else 43 if grouse else 37
  h.oval(side*b,a,-3,6.8,11.6,23,2.1,.28 if downy else .09)
  for j in range(6):
   h.stem([(b*side,a+8-j*2.6,-8,3.81),
           ((b-4.5)*side,a-(2 if grouse else 5)-j*1.05,-39-j*2.38,1.78)],1.35)
  h.stem([(side*8,26,-6,4.5),(side*9,16,1,2.65),(side*9,4,-3,1.23),(side*9,1.5,0,1.15)],1.3)
  for j in range(-1,2):
   h.stem([(side*9,1.6,0,1.37),(side*(9+3*j),1.2,7,1),(side*(9+5*j),.4,12-abs(j)*3,.61)],.76)
  h.stem([(side*9,2,-2,1.1),(side*10,1,-9,.87)],1)
 shoulder=[18 if grouse else 13,47 if downy else 44 if grouse else 41,15]
 def bind(p):
  X,Y,Z=p.T
  J=dict(hips=[0,30,-8],chest=[0,42,10],head=[0,y-8,z-15],tail=[0,rows[2][1],-21])
  up=dict(hips=None,chest='hips',head='chest',tail='hips')
  tail=ease(Z,-21,-38)
  front=ease(Z,-6,20)
  head=ease(Z+Y,y+z-35,y+z-16)
  weights=[(1-front)*(1-tail),front*(1-head),front*head,tail]
  for s,k in [(1,'+'),(-1,'-')]:
   J['wing'+k]=np.array(shoulder)*[s,1,1];up['wing'+k]='chest'
   weights.append(np.zeros(len(X)))
  return {k:np.array(v) for k,v in J.items()},up,np.stack(weights,axis=1),list(J)
 def paint(p,n,c):
  X,Y,Z=p.T;A=abs(X)
  rng=np.random.default_rng(719)
  noise=lambda q:map_coordinates(rng.normal(size=(39,39,39)),q,order=1,mode='grid-wrap')
  fleck=noise(np.array([X,Y,.34*Z])*1.65)
  buff=noise(p.T*.41)
  bar=np.sin(Z*.41+Y*1.51+np.cos(X*.71)*1.42+buff*1.26)
  bar=bar*.76+.59*noise(p.T*.225)+.24*fleck
  height=fleck*.085+bar*.086
  col=np.empty_like(p)
  def mark(mask,t):col[mask]=t
  if grouse:
   mark(True,[120,84,59])
   mark((Y<34)&(Z>-42),[203,171,125])
   mark(bar>.56,[82,58,42]);mark(bar<-.92,[197,165,125])
   mark((Y>52+buff)&(Y<61+buff)&(A>10)&(Z>19),[49,39,34])
   mark((Y>67)&(Z>34)&(Y-y-.09*(Z-z)<3.2+buff),[177,143,99])
   mark(Z<-55,[135,97,72])
   mark((Z<-55)&(np.cos(Z*1.15)>.86),[178,145,103])
   mark((Z<-72+.45*X**2/25)&(Z>-82+.45*X**2/25),[41,32,27])
  else:
   mark(True,[75,83,91] if not downy else [36,36,34])
   mark((Z>-29)&(Y<36+.34*Z),[220,214,191])
   mark((Z>19)&(Y>y-12),[22,23,25])
   mark((Z>18)&(Y>y-12)&(Y<y-1+.13*(Z-z)),[238,234,212])
   if downy:
    mark((A<6)&(Z<22)&(Z>-34)&(Y>45+Z*.42),[222,219,205])
    mark((Y>y+3)&(Y<y+8)&(Z>18),[218,214,201])
    mark((Y<y-7)&(Y>y-10)&(Z>20),[24,22,20])
    mark((Y>y+1)&(Z<31)&(Z>21)&(A<11),[162,32,26])
   else:
    mark((Z>30)&(Y<y-9)&(Y>y-23+A*.47),[22,23,26])
    mark((Y<33)&(A>12)&(Z>-20),[186,152,115])
   mark((Z<-43)&(A>8),[176,176,163])
  shoulder=42 if downy else 43 if grouse else 37
  vane=Y-shoulder-Z*(.235 if downy else .153)
  mantle=(A>(14 if grouse else 10))&(Z<15)&(vane<13)&(vane>-10)&(Y>18)
  if grouse:
   col[mantle]=[124,89,63]
   mark(mantle&(bar>.41),[81,58,41])
   mark(mantle&(bar<-.82),[174,141,98])
  else:
   mark(mantle,[34,33,35] if downy else [67,76,85])
   if downy:
    dots=np.cos(vane*1.24)+np.cos(Z*.83+vane*.47)
    mark(mantle&(Z<1)&(dots>1.12),[219,216,193])
   else:
    mark(mantle&(abs(vane*1.7+Z+17)<2.31),[212,207,188])
    mark(mantle&(Z<-18)&(np.sin(vane*2)>.63),[155,155,143])
  mark(Y<14,[77,62,53])
  billZ,billY=bill[:2]
  mark(Z>billZ+1,[39,36,32]);mark((Z>billZ+1)&(Y<billY-1),[82,76,64])
  eye=np.hypot(Y-y,Z-z)*(1+.018*fleck)
  mark((A>x-4)&(eye<3.1),[109,85,55])
  mark((A>x-3)&(eye<2.65),[12,10,9]);mark((A>x-3)&(np.hypot(Y-y-1,Z-z-1)<.62),[223,227,220])
  return col*(1+.13*fleck+.09*buff)[:,None],np.where(eye<3,32,205),height
 def wings(sheets,level):
  W=sheets[0].shape[1];v,u=np.mgrid[0:W//4,0:W//2];u=u/(W//2);v=v/(W//4)
  c=([125,88,60] if grouse else [39,38,34] if downy else [67,76,84])
  bands=np.cos(v*37+abs(u-.5)*3)
  pattern=np.where(bands>.5,1.56,.86) if grouse else np.where((bands>.55)&(v<.8),4.7,1.) if downy else np.where((v>.59)&(v<.67),2.6,1.)
  A=abs(u-.5)
  coat=np.array(c)*((pattern+.125*np.sin(v*192+13*A))*(.87+.49*ease(A,.25,.45)))[:,:,None]
  sheets[0][W:,W//2:]=coat.clip(0,255)
  sheets[2][W:,W//2:,1]=201
  P=[];N=[];U=[];F=[];B=[]
  for s,k in [(1,'+'),(-1,'-')]:
   count=[15,10,6][level]
   for i in range(count):
    t=i/(count-1);length=(37+29*t)*(1.15 if downy else 1.)
    start=len(P)
    for j,f in enumerate([0,.46,.91,1]):
     for r in [-1,1]:
      width=(1.8+2*level)*(1 if j<3 else .15)
      # Wing tip fans open along +X. Fold it back over the rump at rest.
      local=np.array([length*f,3.2*np.sin(f*3)-3*t-6*f**3,3-20*(1-t)-12*f*(1-t)+width*r])
      P.append((shoulder+local)*[s,1,1]);B.append('wing'+k)
      N.append([s*.16,.98,.1]);U.append([.75+r*.215,.806+.187*f])
     if j:
      l=start+2*j
      for face in [[l-2,l-1,l],[l,l-1,l+1]]:
       F.extend([face,face[::-1]])
  return np.array(P),np.array(N),np.array(U),np.array(F),B
 return *h.surface(),dict(tall=.003 if grouse else .00116 if downy else .00095,bind=bind,px=768,tris=6200 if grouse else 4350,crease=126,rough=26,dress=wings),paint
