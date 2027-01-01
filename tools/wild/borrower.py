"""Haddo's fisher. The side folds concertina around the floating ribs."""
from math import sin,cos,pi
import numpy as np
from herd import Hide
from hollows import finish,grain
from great import fade,mix
from oldwood import Trim

def sculpt(name):
 h=Hide(.008,[(-.71,.71),(-.06,1.75),(-3.52,2.05)])
 h.sections([(-3.41,.36,.017,.02),(-3.12,.32,.148,.17),(-2.62,.38,.202,.23),
  (-2.08,.61,.165,.19),(-1.58,.87,.134,.14),(-1.32,.998,.235,.245),
  (-.91,.919,.408,.491),(-.49,.91,.376,.446),(.13,.815,.356,.398),
  (.72,.808,.405,.506),(1.07,.966,.305,.37),(1.37,1.09,.33,.286),
  (1.56,1.064,.26,.222),(1.733,.993,.189,.143),(1.86,1.006,.116,.108),(1.9,1.022,.033,.042)],.034)
 h.oval(0,.878,1.623,.181,.083,.222,.015,-.098)
 h.oval(0,.925,1.788,.239,.019,.185,-.01,.014)
 h.oval(0,1.041,1.848,.105,.063,.076,.009)
 for b in (-1,1):
  h.oval(.058*b,1.045,1.909,.027,.016,.028,-.007)
  h.oval(.216*b,1.045,1.403,.148,.175,.167,.06)
  h.oval(.213*b,1.148,1.586,.075,.053,.066,-.023)
  h.oval(.198*b,1.213,1.543,.088,.052,.116,.02,-.29)
  h.oval(.284*b,1.32,1.27,.112,.137,.076,.016,.38)
  h.oval(.294*b,1.334,1.315,.082,.106,.065,-.014,.38)
  for front in (False,True):
   z=.74 if front else -.86
   h.oval(.282*b,.723,z,.19,.435,.266,.093,.27 if front else -.38)
   h.stem([(.311*b,.707,z,.171),(.376*b,.423,z+(-.113 if front else .117),.127),
    (.405*b,.19,z+(.066 if front else -.171),.084),(.414*b,.096,z+(.11 if front else -.134),.089)],.044)
   foot=z+(.17 if front else -.061)
   h.oval(.414*b,.078,foot,.147,.089,.181,.022)
   for i in range(-2,3):h.oval((.412+i*.063)*b,.059,foot+.15-.014*i*i,.041,.057,.09,.009)
 def paint(p,n,c):
  x,y,z=p.T;X=abs(x)
  tufts=grain(p*[1,1,.42],9,13);hair=grain(p*[1,1,.205],137,17);v=grain(p,3,1)
  c[:]=[41,32,35]
  c=mix(c,[99,76,55],fade(y+.09*v,.83,1.37)*fade(z,-1.6,-.97))
  c=mix(c,[18,18,26],fade(X+.033*tufts,.15,.044)*fade(y,1,1.21))
  c=mix(c,[22,18,21],fade(y,.63,.17))
  c=mix(c,[151,112,71],fade(z+.03*tufts,1.534,1.83))
  c=mix(c,[23,16,18],fade(np.hypot(y-1.14,(z-1.56)*.64),.116,.06))
  c=mix(c,[196,143,85],fade(X,.231,.334)*fade(y,1.23,1.41))
  bib=fade(X+.037*tufts+.16*abs(y-.64),.266,.179)*fade(z+.025*v,.92,1.112)*fade(y+.025*tufts,.95,.838)
  c=mix(c,[248,226,180],bib)
  c=mix(c,[41,23,16],fade(abs(y-.925),.036,.014)*fade(z,1.515,1.74))
  c=mix(c,[15,13,17],fade(z+.32*(y-1.05),1.843,1.862))
  return c*(1+.136*v+.179*tufts+.312*hair)[:,None]
 def bind(p):
  x,y,z=p.T;J={};up={};w=[]
  def bone(k,parent,pos,v=0):
   J[k]=np.array(pos);up[k]=parent;w.append(v+np.zeros(len(x)))
  limb=fade(y,.921,.391)*fade(abs(x),.131,.315)*fade(abs(z),.29,.57)
  tail=fade(z,-1.21,-1.532);chest=fade(z,-.53,.51);neck=fade(z,.741,1.196)*fade(y,.391,.919);head=neck*fade(z,1.05,1.392)
  bone('hips',None,(0,.91,-.86),(1-limb)*(1-tail)*(1-chest))
  bone('chest','hips',(0,.84,.54),(1-limb)*chest*(1-neck))
  bone('neck','chest',(0,.936,.958),(1-limb)*(neck-head))
  bone('head','neck',(0,1.092,1.294),(1-limb)*head)
  for i in range(4):
   a=fade(z,-1.56-.53*i,-2.02-.53*i) if i<3 else 0
   bone('tail'+str(i),'tail'+str(i-1) if i else 'hips',(0,[1,.73,.46,.325][i],-1.31-.53*i),(1-limb)*(tail-a))
   tail=a
  for b in (-1,1):
   for f in 'fb':
    front=f=='f';a=limb*(x*b>0)*((z>0)==front)
    u=fade(y,.55,.312);l=fade(y,.22,.095)
    def key(k):return f+k+str(b)
    bone(key('u'),'chest' if front else 'hips',(b*.31,.78,.74 if front else -.86),a*(1-u))
    bone(key('l'),key('u'),(b*.376,.423,.627 if front else -.743),a*u*(1-l))
    bone(key('f'),key('l'),(b*.41,.156,.824 if front else -1.024),a*l)
   bone('fold'+str(b),'chest',(b*.278,.813,.03))
  return J,up,np.array(w).T,list(J)
 return *finish(h,lambda p:.009*grain(p*[1,1,.43],19,6)+.003*grain(p,54,33)),dict(tall=1,tris=16500,px=1280,bind=bind,dress=trim,rough=160),paint

def trim(sheets,level):
 t=Trim(sheets,level)
 w=sheets[0].shape[1];m=w//8
 for i,c in enumerate([[9,8,11],[118,57,28],[211,122,45],[250,244,212],[50,33,29],[88,49,36],[182,121,74],[229,197,146],[27,21,27],[54,40,35],[93,62,47],[189,155,116]]):
  u=w//2+i%4*m;v=w+i//4*m//2
  sheets[0][v:v+m//2,u:u+m]=np.clip(t.rng.normal(1,.127,(m//2,m,1))*c,0,255)
 for b in (-1,1):
  for c,x,y,z,r in [(0,.212,1.147,1.576,.052),(1,.23,1.146,1.604,.025),(0,.236,1.146,1.61,.021),(3,.234,1.157,1.629,.005)]:
   m=14-4*level
   pts=[];faces=[]
   for j in range(m+1):
    u=pi*(.001+.998*j/m)
    for i in range(m):
     a=i*2*pi/m;k=len(pts);l=j*m+(i+1)%m
     pts.append([b*x+r*sin(u)*cos(a),y+r*cos(u),z+r*sin(u)*sin(a)])
     if j:faces.extend([[k-m,l-m,k],[k,l-m,l]])
   t.mesh('head',c,pts,faces)
  if level<2:
   for i in range(8-level*5):
    a=t.rng.uniform(-.14,.188)
    u=np.linspace(0,1,8-level*4)
    t.pipe('head',11,[(b*(.142+(.311+.064*cos(i))*v),1.01+a*v+.04*sin(pi*v),1.764-i*.008+(.077+.088*sin(i))*v*v) for v in u],.0027*(1-u)+.0002,3)
   for f,z in [('f',.91),('b',-.921)]:
    for i in range(-2,3):
     x=b*(.412+i*.063);q=z+.19-.014*i*i
     t.pipe(f+'f'+str(b),2,[(x,.076,q),(x,.064,q+.068),(x,.009,q+.132)],[.023,.017,.002],5-level)
  # The warm underside shows through a scalloped, dark leading edge.
  key='fold'+str(b);n=[24,14,8][level]
  def pt(i,j):
   u=i/n;v=j/6
   return (b*(.25+u*(1.993-.342*v*v)),.823+.24*sin(pi*u)+.055*sin(5*pi*u)*sin(pi*v)-.13*v,
    (.74+.404*sin(pi*u)-.31*u)*(1-v)+(-.886+.49*u+.552*u**5+.067*sin(pi*u*6))*v)
  for j in range(6):
   for side in (0,1):
    points=[pt(i,j+k) for i in range(n+1) for k in (0,1)]
    faces=[[i,i+2,i+1] for i in range(n*2)]
    faces[1::2]=[[i,i+1,i+2] for i in range(1,n*2,2)]
    t.mesh(key,([8,9,9,10,9,8] if not side else [4,6,7,7,6,5])[j],points,[f[::b*(-1 if side else 1)] for f in faces])
  for j in [0,2,4,6] if level<2 else [0]:
   t.pipe(key,8 if j in (0,6) else 5,[pt(i,j) for i in range(n+1)],np.linspace(.046 if j==0 else .024,.007,n+1),4)
  for i in range([274,56,0][level]):
   a=t.rng.uniform(-.66,.618);z=t.rng.uniform(1.255,1.469)
   x=b*(.213+.105*cos(a));y=1.063+.259*sin(a)
   t.mesh('head',t.rng.choice([8,9,10]),[(x,y,z),(x+b*.004,y+.015,z-.01),(x+b*t.rng.uniform(.032,.073),y-.062,z-t.rng.uniform(.09,.188))],[[0,1,2][::b]])
 return t.result()
