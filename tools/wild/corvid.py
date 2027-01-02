"""Common raven. Bill to tail 67 cm, span 117 cm.
https://www.allaboutbirds.org/guide/Common_Raven/id/
"""
import numpy as np
from scipy.ndimage import map_coordinates
from herd import Hide,fringe

def hackles(P,N,T,W):
 rng=np.random.default_rng(646)
 x,y,z=P.T
 counts=[((z>.112)&(z<.212)&(y<.012)&(N[:,1]<-.21),114),
         ((z>.128)&(z<.186)&(y>.042),42)]
 def lean(p,n):
  length=rng.uniform(.023,.054,size=(len(p),1))
  throat=p[:,1]<0
  length[~throat]*=.5
  return length,n*.38+np.stack([np.zeros(len(p)),np.where(throat,-.45,.06),np.full(len(p),-.85)],axis=1)
 return fringe(P,N,T,W,counts,lean,rng)

def sculpt(name):
 h=Hide(.0026,[(-.61,.61),(-.13,.15),(-.38,.36)])
 h.sections([(-.198,.01,.013,.011),(-.119,.009,.053,.05),(.005,0,.082,.086),
  (.085,.004,.079,.088),(.14,.013,.066,.074),(.178,.031,.056,.062),
  (.204,.044,.052,.055),(.226,.044,.042,.044),(.257,.039,.016,.023)],.012)
 # Deep culmen with a slight downturned hook. Leave the gap at the gape
 # to the normal map so the beak stays closed under reduction.
 h.sections([(.213,.037,.032,.028),(.245,.042,.026,.027),(.279,.041,.018,.022),
  (.309,.034,.012,.013),(.325,.023,.006,.007),(.327,.017,.002,.002)],.006)
 for s in [-1,1]:
  h.oval(s*.046,.054,.216,.01,.009,.011,.002)
  # Graduated rectrices, the middle pair extend beyond the flanking ten.
  for i in range(6):
   u=(i+.5)/6
   h.stem([(s*.029*u,.008,-.115,.021),(s*.078*u,.019,-.247,.014),
    (s*.096*u,.02,-.353+.065*u,.009)],.004)
  h.stem([(s*.048,.026,.052,.05),(s*.202,.041,.034,.034),(s*.347,.021,.064,.021)],.014)
  # Two rows of cambered secondaries.
  for i in range(14):
   u=i/13
   h.stem([(s*(.056+.27*u),.024+.018*np.sin(u*np.pi),.048,.024),
    (s*(.086+.294*u),.023+.01*u,-.043,.018),
    (s*(.105+.312*u),.002+.013*u,-.144+.052*u*u,.011)],.006)
  # Slotted hand. Each primary thins in section outboard of the wrist.
  for i,(end,tip) in enumerate([(.527,.115),(.574,.077),(.584,.037),(.566,-.007),(.542,-.044),(.508,-.076),(.474,-.098),(.435,-.109)]):
   root=.246+.028*np.sin(i*.7)
   def vane(X,Y,Z):
    t=np.clip((s*X-root)/(end-root),0,1)
    axis=.059-.009*i+(.007*i-.028)*np.sin(np.pi*t)+(tip-.059+.009*i)*t
    level=.03-.015*t+.019*t**3-.0027*i
    radius=.022-.007*t-.011*t**7
    return np.maximum(np.hypot((Z-axis)*.53,Y-level)-radius*.53,np.maximum(s*X-end,root-s*X))
   h.stamp([min(s*root,s*end),-.025,-.153],[max(s*root,s*end),.071,.15],vane,.003)
 def paint(p,n,c):
  x,y,z=p.T;a=np.abs(x)
  rng=np.random.default_rng(674)
  detail=map_coordinates(rng.normal(size=(53,53,53)),np.array([a*421,y*394,z*142]),order=1,mode='grid-wrap')
  shaft=np.cos(a*258+z*(62+83*a))
  down=np.sin(z*128+np.sin(a*183)*.86+y*64)
  vane=np.where(a>.089,shaft,down)
  C=np.tile([25.,25.,26.],(len(p),1))
  C+=np.maximum(n[:,1:2],0)*[5,6,8]
  C+=(vane*3.4+detail*3.5)[:,None]
  bill=z>.245-.06*np.cos((y-.035)*19)*.16
  C[bill]=[28,27,27]
  C[bill&(abs(y-.032+.15*(z-.267))<.0016)]=[8,8,9]
  eye=(a>.035)&(np.hypot(y-.054,z-.216)<.009)
  C[eye]=[6,5,4]
  C[eye&(np.hypot(y-.057,z-.219)<.00245)]=[178,163,141]
  return C,np.where(eye,34,np.where(bill,102,153+vane*12)),np.where(eye|bill,0,detail*.114+.11*vane)
 return *h.surface(),dict(tall=1,px=768,tris=4644,fringe=hackles,keep=.000065,rough=30),paint
