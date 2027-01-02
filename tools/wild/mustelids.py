"""Long-backed hunters. Size in centimetres before species scale."""
import numpy as np
from scipy.ndimage import map_coordinates
from herd import Hide
from brush import ease

def sculpt(name):
 mink=name=='mink';marten=name=='marten'
 height=0 if mink else 3 if marten else 2
 h=Hide(.18,[(-7,7),(-1,24),(-44,24)])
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
  J=dict(hips=[0,9+height,-11],chest=[0,9+height,4],neck=[0,9+height,8],head=[0,10+height,13],tail0=[0,9+height,-16],tail1=[0,6+height,-26])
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
