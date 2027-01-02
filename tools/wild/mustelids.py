"""Long-backed hunters. Size in centimetres before species scale."""
import numpy as np
from scipy.ndimage import map_coordinates
from herd import Hide
from brush import ease

def sculpt(name,distant=False):
 mink=name=='mink';marten=name=='marten'
 height=0 if mink else 3 if marten else 2
 h=Hide(.18,[(-7,7),(-1,24),(-44,24)])
 if not (mink or distant):
  legs,rise=runners(h,marten,height)
 else:
  rise=0
  rows=[(-18,9,.25,.25),(-17,9,2.2,2.3),(-14,9,4.1,4.3),(-8,9.8,4,4.2),(-2,9.7,3.7,3.9),(6,9,3.5,4.1),(10,9.6,3.12,3.3),(13,10.8,2.86,2.73),(15,11,3.2,2.96),(17,10.9,2.87,2.5),(19,10.3,2.04,1.68),(21.4,10.4,1.27,1.04),(22,10.6,.15,.16)]
  bulk=1 if mink or marten else 1.2
  h.sections([(z,y+height,x*bulk,d*(1 if z>14 else bulk)) for z,y,x,d in rows],.7)
  h.oval(0,10.9+height,21.42,1.06,.69,.7,.27)
  tail=1 if mink else 1.6
  h.stem([(0,9.9+height,-14,1.9),(0,9.5+height,-19,1.54*tail),(.3,7.2+height,-23,1.45*tail),(.4,6+height,-28,1.52*tail),(.45,6.35+height,-33,1.33*tail),(1,7.6+height,-36,.55*tail)],.95)
  legs={}
  for s in [1,-1]:
   h.oval(2.49*bulk*s,11.55+height,17.7,.56,.611,.64,.13)
   ear=1.65 if marten else 1.08
   h.oval(2.42*s,13+height,13.43,1,ear,.74,.41,-.5)
   h.oval(2.54*s,13.3+height,13.97,.67,.71*ear,.53,-.13,-.5)
   for k,z,sign in [('f',6,-1),('b',-12,1)]:
    x=s*(2.3 if k=='f' else 2.56)
    start=[x,9+height,z];elbow=[x,4.8+height*.6,z+sign*1.6];foot=[x,1.1,z-1]
    legs[k+str(s)]=[start,elbow,foot]
    h.stem([(*start,1.78 if k=='f' else 2.36),(*elbow,1.26 if k=='f' else 1.82),(x,2.4,z-1.46,.94),(*foot,.91)],.87)
    h.oval(x,.79,z+.01,1.12,.81,1.65,.46)
    for j in [-1,0,1]:
     h.oval(x+j*.66,.52,z+1.3-.32*abs(j),.46,.5,.97,.17)
 def bind(p):
  X,Y,Z=p.T
  J=dict(hips=[0,9+height,-11],chest=[0,9+height,4],neck=[0,9+height,8],head=[0,10+height+rise,13],tail0=[0,9+height,-16],tail1=[0,6+height,-26])
  up=dict(hips=None,chest='hips',neck='chest',head='neck',tail0='hips',tail1='tail0')
  chest=ease(Z,-10,4);neck=ease(Z,5,11);head=ease(Z,11,15)
  tail=ease(Z,-15,-19);tip=ease(Z,-23,-29)
  weights=[(1-chest)*(1-tail),chest*(1-neck),neck*(1-head),head,tail*(1-tip),tail*tip]
  for key,chain in legs.items():
   k=key[0];side=key[1:]
   high,low,toe=chain
   t=ease(Y,10+height,4.7+height*.6)*ease(X*np.sign(high[0]),0,1.2)*ease(abs(Z-high[2]),5.4,3)
   lower=ease(Y,low[1]+1.65,low[1]-1.65);foot=ease(Y,2,1.07)
   for w in weights[:6]:w*=1-t
   weights.extend([t*(1-lower),t*lower*(1-foot),t*foot])
   parent='hips' if k=='b' else 'chest'
   for joint,place in zip('ulf',chain):
    bone=k+joint+side;J[bone]=place;up[bone]=parent;parent=bone
  return {k:np.array(v) for k,v in J.items()},up,np.stack(weights,axis=1),list(J)
 if not (mink or distant):
  return *h.surface(),dict(tall=.0111 if marten else .0158,bind=bind,px=1024,tris=7136,crease=126,rough=24,fringe=brush,distant=lambda:sculpt(name,True)),lambda p,n,c:mantle(p,n,marten,height,rise)
 def paint(p,n,c):
  X,Y,Z=p.T;Y=Y-height;A=abs(X)
  rng=np.random.default_rng(34)
  noise=lambda q:map_coordinates(rng.normal(size=(45,45,45)),q,order=1,mode='grid-wrap')
  hair=noise(np.array([X,Y,Z*.23])*12);mottle=noise(p.T*1.43)
  col=np.empty_like(p)
  def mark(mask,t):col[mask]=t
  mark(True,[71,48,33] if mink else [117,82,55] if marten else [81,64,50])
  mark((Y<4)|(Z<-18),[51,33,24] if mink else [65,44,28])
  mark((Z>11)&(Y>9.4),[87,61,43] if mink else [142,108,79] if marten else [105,88,70])
  mark((Y<9.78+.16*mottle)&(Z>18.45),[222,203,167])
  if marten:
   mark((Y>4)&(Y<9+.26*mottle)&(Z>7+.78*mottle)&(abs(X)<2.7),[206,140,60])
   mark((Y>13.66)&(A>1.6),[212,178,135])
  if not mink:mark((Y>11.92)&(Z>12)&(Z<15.3)&(A>2),[73,47,29])
  mark((Z>21.26)&(Y>10.33),[23,17,16])
  mark((Z>19)&(Y>9.89)&(Y<10.03),[41,23,15])
  eye=np.hypot(Y-11.55,Z-17.7)
  mark((A>1.78)&(eye<.86),[52,32,22]);mark((A>1.8)&(eye<.632),[10,8,6])
  mark((A>2.15)&(np.hypot(Y-11.73,Z-17.89)<.166),[225,227,211])
  gloss=((A>1.8)&(eye<.62))|(Z>21.3)
  return col*(1+.18*hair+.08*mottle)[:,None],np.where(gloss,25,170 if mink else 201),np.where(gloss,0,.18*hair+.044*mottle)
 return *h.surface(),dict(tall=.01 if mink else .0119 if marten else .0158,bind=bind,px=1024,tris=7900,crease=126,rough=24),paint

# A marten carries its head high. The heavier fisher has a low poll,
# wide zygomatic arches, shorter ears and a brush nearly 40 cm long.
# https://animaldiversity.org/accounts/Martes_americana/
# https://animaldiversity.org/accounts/Martes_pennanti/
def runners(h,marten,height):
 b=1 if marten else 1.18
 rise=2.12 if marten else .83
 arch=1.2 if marten else .6
 rows=[(-18,10,.36,.36),(-16,10.1,3,3.4),(-12,10.63,3.87,4.6),
  (-8,11.11+arch,3.64,4.27),(-4,11.24,3.34,4.04),(1,10.15,3.52,4.4),
  (5,9.87,3.72,4.48),(8,10.19,3.55,3.94),(11,10.67+.55*rise,2.9,3.04),
  (13,11+rise,3,2.87),(15,11.17+rise,3.55,3.12),(16.9,11+rise,3.15,2.75),
  (18.5,10.72+rise,2.32,1.98),(20.4,10.36+rise,1.56,1.28),(21.72,10.39+rise,1.17,.88),(22,10.44+rise,.44,.5)]
 h.sections([(z,y+height,w*b,d*(b if z<12 else 1)) for z,y,w,d in rows],.68)
 face=height+rise
 h.oval(0,10.99+face,21.67,1.07,.65,.66,.17)
 end=-36.44 if marten else -39.52
 h.sections([(end,6.6,.1,.12),(end+1,6.57,1.14,1.25),(end+4,6.23,1.87,1.99),
  (-29,6.78,2.41,2.52),(-25,8.05,2.54,2.62),(-21,10.6,2.39,2.28),
  (-17,11.71,2.2,2.31),(-14,12,.6,.5)],1.36)
 legs={}
 for s in [1,-1]:
  # Cheek ruff, brow, lid, whisker pad, open pinna with a rolled edge.
  h.oval(s*2.01*b,10.3+face,15.43,1.68,1.9,2.6,.47,.34)
  h.oval(s*2.06*b,12.01+face,17.74,.98,.61,1.46,.26,-.19)
  h.oval(s*2.68*b,11.49+face,17.99,.53,.583,.608,.12)
  h.oval(s*.86,10.07+face,20.45,.85,.74,1.44,.18,.12)
  ear=1.96 if marten else 1.39
  h.oval(2.83*b*s,13.9+face,13.53,1.39,ear,.82,.43,-.31)
  h.oval(3.09*b*s,14.11+face,14.05,.98,.73*ear,.59,-.14,-.31)
  for k,z in [('f',5.4),('b',-12.6)]:
   fore=k=='f'
   x=s*(2.49 if fore else 2.67)*b
   start=[x,9.9+height,z]
   elbow=[x,5.7+height*.63,z+(-1.79 if fore else 2.41)]
   foot=[x,1.16,z+(.48 if fore else -1.24)+s*(.59 if fore else -.56)]
   legs[k+str(s)]=[start,elbow,foot]
   h.oval(x,9.1+height,z+.53,2.01 if fore else 2.38,4.89 if fore else 5.39,2.56 if fore else 3.68,1.03,.43 if fore else -.51)
   h.stem([(*start,1.94 if fore else 2.51),(*elbow,1.48 if fore else 2.02),
    (x,3.21,z+(-.05 if fore else -1.97),1.09),(*foot,1.06)],.63)
   h.oval(x,.87,foot[2]+.61,1.3,.87,1.88,.44)
   for j in [-1.5,-.5,.5,1.5]:
    h.oval(x+j*.643,.56,foot[2]+2-.36*abs(j),.42,.53,1,.11)
 return legs,rise

def mantle(p,n,marten,height,rise):
 x,y,z=p.T;a=abs(x)
 rng=np.random.default_rng(184)
 noise=lambda q:map_coordinates(rng.normal(size=(48,48,48)),q,order=1,mode='grid-wrap')
 hair=noise(np.array([x,y+.21*z,.3*z])*14)
 nap=noise(np.array([x,y+.09*z,.35*z])*5)
 fleck=noise(p.T*1.7)
 t=y-height-rise
 col=np.tile([105.,67.,37.] if marten else [55.,40.,32.],(len(p),1))
 def blend(w,rgb):
  col[:]+=(rgb-col)*w[:,None]
 edge=.18*fleck+.23*nap+.09*hair
 blend(ease(y+edge,9,3),[44,29,21])
 blend(ease(z+edge,-11,-23),[54,34,21] if marten else [36,29,25])
 blend(ease(z+edge,-5,16)*ease(y+edge,6,14),[161,118,75] if marten else [97,81,67])
 # A ragged bib ending in two points, pale chin and dark band past the eye.
 if marten:
  bib=ease(z+2*edge,4.8+abs(a-1)*1.4,6.6+abs(a-1)*1.4)*ease(t+edge,9.9,8.6)
  blend(bib,[217,147,61])
 else:
  blend(ease(nap+hair,.9,2.5)*ease(z,-11,1)*ease(t,4,11)*.68,[185,165,130])
 blend(ease(t+edge,10.1,9.4)*ease(z,15,20),[230,208,170] if marten else [164,136,106])
 eye=np.hypot(t-11.49,z-17.99)
 blend(ease(eye+.17*fleck,1.62,.51)*ease(a,1,2.4),[64,40,28])
 blend(ease(t+edge,12.8,14.5)*ease(a,1.6,2.21),[233,195,147] if marten else [136,113,88])
 col[(t>12.72)&(a>2.42)&(z<14.68)&(z>12)&(n[:,2]>.34)]=[65,39,29]
 col[(t>9.65)&(t<9.81)&(z>19.5)]=[41,27,19]
 for i in range(3):
  for j in range(2):
   col[np.hypot(t-10.23+.32*j,z-19.83-.54*i-.14*j)<.116]=[49,31,21]
 col*=np.clip(1+.17*hair+.086*nap+.057*fleck,.4,1.66)[:,None]
 nose=(z>21.27)&(t>10.41)
 gloss=((a>1.84)&(eye<.59))|nose
 col[gloss]=[13,10,9]
 col[nose]=[34,25,21]
 col[(abs(a-.6)<.24)&(abs(t-10.93)<.16)&nose]=[8,6,5]
 col[(a>1.84)&(np.hypot(t-11.69,z-18.16)<.157)]=[223,218,203]
 return col,np.where(gloss,25,195),np.where(gloss,0,.19*hair+.061*nap+.043*fleck)

def brush(P,N,T,W):
 rng=np.random.default_rng(238)
 x,y,z=P.T
 counts=[(z<-18,365),((z>7)&(z<15)&(y>7)&(y<13)&(N[:,1]<0),179),
  ((z>12)&(z<16)&(abs(x)>2.6),80),((z>-15)&(z<6)&(y>11),140)]
 def lean(p,n):
  x,y,z=p.T
  tail=z<-18
  length=np.where(tail,1.56,np.where(z>7,1.26,.91))[:,None]*rng.uniform(.5,1.1,size=(len(p),1))
  flow=n*.39
  flow[:,1]-=np.where(tail,.09,np.where(z>7,.85,.3))
  flow[:,2]-=np.where(z>7,.63,1)
  return length,flow
 from herd import fringe
 return fringe(P,N,T,W,counts,lean,rng)
