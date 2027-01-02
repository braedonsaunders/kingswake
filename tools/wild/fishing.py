"""Fishing birds. Coordinates in cm. Wing quills radiate from the wrist."""
import numpy as np
from scipy.ndimage import map_coordinates
from herd import Hide
from brush import ease

def sculpt(kind):
 osprey=kind=='osprey'
 h=Hide(.31,[(-14,14),(-26,40),(-46,49)])
 h.sections([(-25,2,.5,.5),(-19,2,5,5),(-9,1,9,8),(3,0,10,10),(12,1,8.6,9),(18,4,5,6),(20,6,1,1)],2)
 if osprey:
  y,z,x=10,21,5
  h.oval(0,9,20,5.85,6.15,8.64,3)
  h.stem([(0,9.65,26,2.5),(0,9.3,30,1.79),(0,8.45,31,.96),(0,6.5,31,.24)],.56)
 else:
  y,z,x=31,26,4.45
  h.stem([(0,4,12,6),(0,11,17,5.2),(0,22,16,4),(0,29,21,4.4)],2.2)
  h.oval(0,30,25,4.81,5.15,8,2.4)
  h.stem([(0,29,29,2.36),(0,29.5,36,1.69),(0,29.5,43,1.23),(0,27.9,43.6,.46)],.66)
 for j in range(-5,6):
  h.stem([(1.1*j,1,-12,1.68),(j*(1.77 if osprey else 1.24),2,-(36 if osprey else 43)+.15*j*j,1.2)],.63)
 for s in [1,-1]:
  h.oval(s*x,y,z+2.6,1,1.23,1.24,.43)
  h.stem([(s*4,0,0,3.6),(s*5,-9,-2,2.82),(s*5,-14,-6,1.46),(s*5,-21,0,1)],1.4)
  for j in [-1,0,1]:
   h.stem([(s*5,-21,0,.94),(s*(5+j*2),-21,5,.67),(s*(5+j*2.6),-21.8,6,.51),(s*(5+j*2.6),-23.6,6,.21)],.45)
  if not osprey:h.oval(s*5,-21.42,3,2.32,.53,2.88,.35)
 def bind(p):
  X,Y,Z=p.T
  J=dict(hips=[0,0,0],chest=[0,2,8],head=[0,y-1,z-4])
  up=dict(hips=None,chest='hips',head='chest')
  front=ease(Z+Y,-4,14);head=ease(Z+Y,y+z-14,y+z-4)
  weights=[1-front,front*(1-head),front*head]
  for s,k in [(1,'+'),(-1,'-')]:
   J['wing'+k]=[s*6,5,6];up['wing'+k]='chest';weights.append(np.zeros(len(X)))
  return {k:np.array(v) for k,v in J.items()},up,np.stack(weights,axis=1),list(J)
 def paint(p,n,c):
  X,Y,Z=p.T;A=abs(X)
  rng=np.random.default_rng(91)
  fleck=map_coordinates(rng.normal(size=(42,42,42)),[3*X,3*Y,Z],order=1,mode='grid-wrap')
  scallop=np.cos(3*Z+.72*np.cos(2.5*Y)+.72*np.cos(X*2.5)+.54*fleck)
  shade=np.where(scallop<-.78,.72,1.)
  col=np.empty_like(p)
  def mark(mask,t):col[mask]=t
  if osprey:
   mark(True,[73,54,42])
   mark((Y<1-.024*Z*Z)&(Z>-15)|(Z>11)&(Y<6)|(Z>13)&(Y>4),[235,228,204])
   mark((Y<-13),[149,149,136])
   mark((Y<1)&(Y>-4)&(Z>8)&(scallop>.39),[157,127,87])
   mark((Z>13)&(abs(Y-y+.24*(z+2-Z))<1.7+.07*(z-Z))&(A>2),[46,32,24])
   mark((Z>26)&(Y<11.9),[39,40,39])
  else:
   mark(True,[34,42,45])
   mark((Y>20),[28,32,33])
   mark((Z>24)&(Y<30.7-.07*(Z-24))&(Y>25+.17*(Z-24)),[198,115,18])
   mark(Z>32,[125,113,78]);mark((Z>33)&(abs(Y-29)<.23),[54,48,37])
  mark(Y<-22,[39,32,28])
  eye=np.hypot(Y-y,Z-z-2.6)
  mark((A>x-1)&(eye<1.31),[224,166,57] if osprey else [45,155,147])
  mark((A>x-1)&(eye<.72),[7,7,7]);mark((A>x-.7)&(np.hypot(Y-y-.32,Z-z-2.89)<.23),[240,240,225])
  return col*((1+.15*fleck)*np.where(Y<y-5,shade,1))[:,None],np.where(eye<1.27,21,196),.07*fleck+.088*scallop
 def wings(sheets,level):
  W=sheets[0].shape[1];v,u=np.mgrid[0:W//4,0:W//2];u=u/(W//2);v=v/(W//4)
  c=np.array([73,55,42] if osprey else [41,50,55])
  shaft=abs(u-.5)
  bands=np.where(np.sin(v*34+shaft*4)>.37,.66,1) if osprey else 1
  tone=bands*(.82+.36*ease(shaft,.28,.5)+.6*ease(shaft,.03,.01)+.126*np.sin(v*158+shaft*29))
  sheets[0][W:,W//2:]=(c*tone[:,:,None]).clip(0,255);sheets[2][W:,W//2:,1]=183
  P=[];N=[];U=[];F=[];B=[]
  for s,k in [(1,'+'),(-1,'-')]:
   count=[27,17,10][level]
   for i in range(count):
    t=i/(count-1);outer=ease(t,.56,1);start=len(P)
    x=4+56*t;z=12-3*np.sin(t*6.28)
    for j,f in enumerate([0,.24,.57,.91,1]):
     for r in [-1,1]:
      width=(46/count)*(1 if j<4 else .13)
      X=x+f*(5+outer*24)+width*r
      Y=5+6*np.sin(t*3.6)-f*4+np.sin(f*3.14)*2-t
      Z=z-f*(30+5*np.sin(t*3.14)-outer**3*17)+r*width*outer*.87
      P.append([s*X,Y,Z]);B.append('wing'+k)
      N.append([s*.15,.97,.16]);U.append([.75+r*.215,.806+.188*f])
     if j:
      l=start+2*j
      for face in [[l-2,l-1,l],[l,l-1,l+1]]:F.extend([face,face[::-1]])
  return np.array(P),np.array(N),np.array(U),np.array(F),B
 return *h.surface(),dict(tall=.01,bind=bind,px=768,tris=5900,crease=118,rough=24,dress=wings),paint
