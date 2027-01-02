"""Little brown bat. Span 276 mm. Each flight surface runs from the
fifth digit at the heel to the extended third finger at the wingtip."""
import numpy as np
from herd import Hide
from brush import ease

def sculpt(name):
 h=Hide(.59,[(-146,146),(-23,39),(-65,62)])
 h.sections([(-42,0,1,1),(-29,0,7,6),(-14,1,10,9),(8,2,13,11),(18,3,12,10),(23,4,9,8),(32,6,10,9),(40,5,8,6),(46,3,5,4),(49,3,1,1)],3)
 for s in [-1,1]:
  h.oval(s*8,15,29,4,10,6,1.3,.22)
  h.oval(s*9,16,32,3,8,5,-1,.22)
  h.stem([(s*8,11,33,1.1),(s*9,17,34,.5)],.6)
  h.oval(s*7,8,38,2,2,2,.8)
  h.stem([(s*6,0,-17,3.5),(s*19,1,-26,2.3),(s*25,0,-43,1.45),(s*26,2,-49,.86)],1.1)
  h.stem([(s*8,2,15,4.2),(s*34,5,8,3.4),(s*70,9,35,2),(s*74,9,42,.65)],1.5)
  for x,z in [(137,7),(117,-12),(79,-29),(53,-31)]:
   h.stem([(s*70,9,35,1.58),(s*(70+x)*.5,5,(35+z)*.5+2,1),(s*x,1,z,.74)],.68)
 # Folded edge between digits. Arch the membrane between leading edge and heel.
 def web(X,Y,Z):
  x=np.abs(X)
  xp=[0,25,53,79,117,137]
  trail=np.interp(x,xp,[-59,-43,-31,-29,-12,7])+4*np.abs(np.sin(np.interp(x,xp,np.arange(6)*np.pi)))
  lead=np.interp(x,[0,12,34,70,103,137],[7,14,8,35,23,7])
  edge=np.interp(x,[0,34,70,137],[1,5,9,1])
  u=np.clip((Z-trail)/np.maximum(1,lead-trail),0,1)
  mid=u*edge+np.sin(u*np.pi)*1.55
  return np.maximum(np.maximum(trail-Z,Z-lead),np.abs(Y-mid)-.86)
 h.stamp([-137,-3,-59],[137,13,37],web,1.37)
 def bind(p):
  J={'hips':[0,1,-10],'chest':[0,2,14],'head':[0,5,26]}
  up={'hips':None,'chest':'hips','head':'chest'}
  x,y,z=p.T
  wing=ease(abs(x),10,30)*ease(z,-46,-9)
  outer=wing*ease(abs(x),62,78);inner=wing-outer
  neck=ease(z,19,28);front=ease(z,-14,12)
  weights=[(1-front)*(1-wing),front*(1-neck)*(1-wing),neck*(1-wing)]
  for s,j in [(1,'+'),(-1,'-')]:
   J['arm'+j]=[s*11,2,13];up['arm'+j]='chest'
   J['hand'+j]=[s*70,9,35];up['hand'+j]='arm'+j
   weights.extend([inner*(s*x>0),outer*(s*x>0)])
  return {k:np.array(v) for k,v in J.items()},up,np.stack(weights,1),list(J)
 def paint(p,n,c):
  x,y,z=p.T;X=abs(x);rng=np.random.default_rng(521)
  grain=rng.normal(size=len(x))
  body=ease(X,15,9)*ease(z,-39,-25)
  sinew=np.maximum(0,np.cos(np.arctan2(z-35,X-70)*39))**9
  brown=(1+grain*.071+.23*sinew)[:,None]*[61,43,36]
  fur=(1+.13*grain+.12*n[:,1])[:,None]*[109,79,53]
  skin=brown+(fur-brown)*body[:,None]
  skin[(y>13)&(z>20)]=[75,48,40]
  skin[(z>40)|(np.hypot(y-8,z-38)<2.15)&(X>6)]=[23,17,14]
  return skin,153+body*42,grain*(.03+.13*body)+sinew*.31
 return *h.surface(),dict(tall=.001,bind=bind,px=512,tris=4400,crease=118),paint
