"""Haddo's fisher. Model in metres, with the muzzle towards positive z."""
from math import sin,cos,pi
import numpy as np
from PIL import Image,ImageDraw
from herd import Hide
from hollows import finish,grain
from great import fade,mix
from oldwood import Trim

def sculpt(name):
 h=Hide(.0058,[(-.67,.67),(-.05,1.36),(-3.69,2.22)])
 # Taper from a high haunch to a low long neck. The tail is almost half
 # the length of the animal and has a heavy brush but a narrow root.
 h.sections([(-3.56,.29,.016,.019),(-3.38,.287,.119,.13),(-2.86,.35,.201,.19),
  (-2.41,.43,.191,.175),(-1.88,.639,.145,.152),(-1.48,.805,.116,.134),
  (-1.17,.819,.279,.308),(-.911,.754,.338,.374),(-.27,.68,.247,.278),
  (.22,.64,.245,.286),(.753,.637,.317,.341),(.935,.664,.279,.307),
  (1.23,.728,.225,.241),(1.468,.785,.219,.196),(1.604,.77,.189,.156),
  (1.74,.742,.145,.109),(1.921,.716,.099,.079),(2.016,.71,.048,.036)],.028)
 # Slit the mouth behind the nose, leaving the lip above the teeth.
 # The masseter covers the ramus up to the ear. The split narrows
 # towards it, leaving a fleshy hinge even with the jaws parted.
 h.oval(0,.613,1.648,.158,.105,.197,.044,.18)
 h.oval(0,.59,1.788,.108,.055,.191,.023,.029)
 h.oval(0,.638,1.918,.19,.019,.185,-.012,.02)
 h.oval(0,.723,1.989,.076,.049,.057,.015)
 h.oval(0,.694,2.044,.006,.031,.012,-.004)
 for b in (-1,1):
  h.oval(.044*b,.736,1.993,.052,.042,.049,.015,-.08)
  h.oval(.05*b,.732,2.039,.025,.016,.033,-.004,.12)
  h.stem([(.051*b,.732,2.037,.011),(.096*b,.746,2.014,.006)],-.004)
  h.oval(.115*b,.672,1.618,.084,.124,.153,.043,-.28)
  h.oval(.16*b,.728,1.509,.083,.127,.113,.037)
  h.oval(.15*b,.809,1.665,.049,.027,.05,-.016)
  h.oval(.12*b,.842,1.588,.052,.029,.101,.037,.23)
  h.oval(.181*b,.912,1.361,.082,.075,.098,.025,.4)
  h.oval(.199*b,.948,1.438,.052,.041,.063,-.006,.49)
  h.stem([(b*(.184+.066*cos(a)),.932+.046*sin(a),1.405-.033*sin(a),.017)
          for a in np.linspace(-.61,3.68,16)],.009)
  for front in (False,True):
   z=.786 if front else -.94
   h.oval(.24*b,.592,z,.171,.317,.227,.088,.35 if front else -.39)
   h.stem([(.27*b,.56,z,.136),(.32*b,.33,z+(-.117 if front else .128),.106),
    (.348*b,.158,z+(.064 if front else -.166),.069),(.353*b,.095,z+(.113 if front else -.11),.081)],.035)
   foot=z+(.18 if front else -.055)
   h.oval(.353*b,.077,foot,.141,.073,.165,.022)
   for i in range(-2,3):h.oval((.353+i*.061)*b,.058,foot+.13-.015*i*i,.041,.056,.081,.008)
 def paint(p,n,c):
  x,y,z=p.T;X=abs(x)
  # Long guard hair flows down the shoulders and sweeps back up the tail.
  nap=np.c_[X,y-.19*np.maximum(z-1,0)+.27*np.minimum(z+1,0),z*.21]
  tufts=grain(nap,29,13);hair=grain(nap,162,17);v=grain(p,4,1)
  c[:]=[21,18,21]
  c=mix(c,[51,46,43],fade(y+.06*v,.68,1.15)*fade(z,-1.64,-1))
  c=mix(c,[14,14,19],fade(y,.56,.18))
  # A frosted forehead, cheek and two tapered silver sweeps beneath the eyes.
  a=z+.035*tufts+.028*hair
  mask=fade(a,1.28,1.57)*fade(a,1.94,1.75)*fade(y,.58,.696)
  c=mix(c,[154,158,155],mask*(.41+.59*fade(y+.26*X+.02*tufts,.786,.912)))
  c=mix(c,[25,22,25],fade(X+.025*tufts,.112,.037)*fade(z,1.38,1.82))
  eye=np.hypot(y-.804+.08*(z-1.64),(z-1.658)*.54)
  c=mix(c,[9,8,12],fade(eye+.012*tufts,.08,.04)*fade(X,.042,.133))
  c=mix(c,[81,75,72],fade(X,.12,.21)*fade(y,.89,.98))
  bib=fade(X+.026*tufts+.125*abs(y-.38),.206,.115)*fade(z+.028*v,.869,1.136)*fade(y+.016*tufts,.67,.539)
  c=mix(c,[227,219,193],bib)
  c=mix(c,[28,26,27],fade(z,1.785,1.94))
  c=mix(c,[12,10,13],fade(abs(y-.625),.055,.026)*fade(z,1.584,1.72))
  nose=fade(z+.31*(y-.73),1.94,1.974)
  hole=fade(np.hypot(X-.049,(y-.732)*1.42),.028,.019)
  pore=grain(p,245,1)
  c=mix(c,mix(c*0+[28,23,26],[3,2,4],hole),nose)
  return c*(1+.064*v+.15*tufts+.27*hair)[:,None],198-104*nose+16*nose*pore,nose*(.68*pore-.6*hole)+.21*hair
 def bind(p):
  x,y,z=p.T;J={};up={};w=[]
  def bone(k,parent,pos,v=0):
   J[k]=np.array(pos);up[k]=parent;w.append(v+np.zeros(len(x)))
  limb=fade(y,.765,.31)*fade(abs(x),.087,.238)*fade(abs(z),.315,.601)*fade(abs(z),1.435,1.16)
  # All five digits follow the wrist, including the inside toe and the
  # long leading digit. Otherwise a splayed paw leaves a spike behind.
  limb=np.maximum(limb,fade(y,.315,.189)*fade(abs(x),.09,.178)*fade(abs(z),.49,.599)*fade(abs(z),1.45,1.28))
  tail=fade(z,-1.19,-1.577);chest=fade(z,-.65,.54);neck=fade(z,.834,1.214)*fade(y,.29,.691);head=neck*fade(z,1.13,1.393)
  bone('hips',None,(0,.733,-.94),(1-limb)*(1-tail)*(1-chest))
  bone('chest','hips',(0,.64,.48),(1-limb)*chest*(1-neck))
  bone('neck','chest',(0,.678,.898),(1-limb)*(neck-head))
  bone('head','neck',(0,.77,1.362),(1-limb)*head)
  for i in range(5):
   a=fade(z,-1.495-.47*i,-1.97-.47*i) if i<4 else 0
   bone('tail'+str(i),'tail'+str(i-1) if i else 'hips',(0,[.81,.657,.476,.36,.3][i],-1.33-.47*i),(1-limb)*(tail-a))
   tail=a
  for b in (-1,1):
   for f in 'fb':
    front=f=='f';a=limb*(x*b>0)*((z>0)==front)
    u=fade(y,.45,.253);l=fade(y,.187,.084)
    def key(k):return f+k+str(b)
    bone(key('u'),'chest' if front else 'hips',(b*.256,.643,.786 if front else -.94),a*(1-u))
    bone(key('l'),key('u'),(b*.32,.33,.669 if front else -.812),a*u*(1-l))
    bone(key('f'),key('l'),(b*.348,.148,.85 if front else -1.106),a*l)
  return J,up,np.array(w).T,list(J)
 return *finish(h,lambda p:(.007*grain(p*[1,1,.34],22,6)+.003*grain(p,54,33))*fade(p[:,2],2,1.344)),dict(tall=1,tris=21700,px=1536,swell=lambda v:1+.51*fade(v[:,2],1.18,1.98),bind=bind,dress=trim,rough=48),paint

def trim(sheets,level,P,N,weights,names):
 t=Trim(sheets,level)
 w=sheets[0].shape[1];m=w//8
 for i,c in enumerate([[8,8,12],[27,46,33],[87,143,77],[222,255,201],[16,13,17],[35,29,31],[73,54,42],[184,175,148],[25,21,23],[55,50,48],[84,80,76],[185,187,178]]):
  u=w//2+i%4*m;v=w+i//4*m//2
  sheets[2][v:v+m//2,u:u+m,1]=96 if i in [0,1,2,3,7] else 187
  sheets[0][v:v+m//2,u:u+m]=np.clip(t.rng.normal(1,.09,(m//2,m,1))*c,0,255)
 # Reserve the last row for an uninterrupted pair of skin panels.
 sheet=Image.new('RGB',(4*m,m//2),(39,31,36));draw=ImageDraw.Draw(sheet)
 def vessel(x,y,a,r,h):
  for j in range(h):
   a+=t.rng.uniform(-.24,.24)
   X=x+8*cos(a);Y=y+4*sin(a)
   draw.line([(x,y),(X,Y)],(21,15,18) if r>=2 else (29,21,25),r)
   if r>1 and j%4==2:vessel(x,y,a+t.rng.choice([-1,1])*t.rng.uniform(.61,1.32),r-1,h//2)
   x,y=X,Y
 for x,y,a in [(70,0,.71),(342,0,2.34),(589,0,1.07),(769,87,3.44),(480,100,-2.1)]:
  vessel(x,y,a,3,23)
 sheets[0][w+3*m//2:,w//2:]=np.clip(np.asarray(sheet)*t.rng.normal(1,.085,(m//2,4*m,1)),0,255)
 for b in (-1,1):
  # Lips close around the gum line. A dark palate behind the canines.
  if level<2:
   # Dip at the canine, then turn up into the pad under the nose.
   lip=[(.111,.691,1.706),(.112,.673,1.753),(.101,.663,1.801),(.092,.659,1.849),
        (.086,.652,1.883),(.079,.656,1.917),(.064,.666,1.954),(.036,.681,1.966)]
   t.pipe('head',4,[(x*b,y,z) for x,y,z in lip],[.015,.017,.014,.014,.013,.011,.013,.013],8)
   if b==1:t.pipe('head',4,[(0,.624,z) for z in [1.71,1.77,1.81,1.832,1.848]],[.087,.068,.045,.029,.001],10)
  # Ellipsoids sit in the cut sockets, with a narrow crescent of tapetum.
  for c,x,y,z,r in [(0,.146,.807,1.657,.036),(1,.157,.807,1.671,.022),(2,.161,.807,1.674,.018),(0,.164,.807,1.679,.013),(3,.169,.813,1.689,.0035)]:
   n=12-3*level
   pts=[];faces=[]
   for j in range(n+1):
    u=pi*(.001+.998*j/n)
    for i in range(n):
     a=i*2*pi/n;k=len(pts);l=j*n+(i+1)%n
     pts.append([b*x+r*sin(u)*cos(a),y+.62*r*cos(u),z+r*sin(u)*sin(a)])
     if j:faces.extend([[k-n,l-n,k],[k,l-n,l]])
   t.mesh('head',c,pts,[f[::-b] for f in faces])
  if level<2:
   for i in range(11-level*6):
    a=t.rng.uniform(-.082,.119);u=np.linspace(0,1,8-level*4)
    t.pipe('head',10 if i%3 else 11,[(b*(.079+(.212+.069*cos(i))*v),.68+a*v+.032*sin(pi*v),1.897-i*.009+(.021+.117*sin(i))*v*v) for v in u],.0017*(1-u)+.00015,3)
   for i in range(7):
    x=b*(.098-i*.006);z=1.762+.033*i+.005*sin(i*3.51+b)
    l=.058 if i==5 else [.022,.028,.025,.02,.027,0,.019][i]
    t.pipe('head',7,[(x,.679,z),(x+b*.002,.65,z+.003),(x,.64-l*.53,z-.002),(x,.651-l,z-.012)],[.011,.009 if i==5 else .007,.005,.0007],6-level)
    if i<5:t.pipe('head',7,[(x*.864,.593,z+.015),(x*.89,.64,z+.018)],[.009,.0005],5)
   for f,z in [('f',.966),('b',-.995)]:
    for i in range(-2,3):
     x=b*(.353+i*.061);q=z+.185-.015*i*i
     u=np.linspace(0,1,8-level*4)
     t.pipe(f+'f'+str(b),6,[(x,.081+.026*sin(pi*v)-.081*v**3,q+(.167-.009*i*i+.007*sin(i*3+b))*sin(v*1.86)) for v in u],.026*(1-u)**.73+.001,5-level)
  # Span the whole flank. Each row blends the same limb joints as the
  # surrounding hide, so even the outer hem never leaves the wrists.
  nx,ny=[(28,13),(16,7),(8,4)][level]
  pts=[];uv=[];bind=[];faces=[]
  for j in range(ny+1):
   a=j/ny;curve=sin(pi*a)
   for i in range(nx+1):
    v=i/nx;d=sin(pi*v)
    x=.196+.155*a+.045*curve+.038*d*sin(3*pi*a)
    y=.658-.475*a+.194*d*a+.025*d*sin(2*pi*a)
    z=(.786-.108*curve+.054*a)*(1-v)+(-.94+.15*curve-.134*a)*v
    pts.append((b*x,y,z));uv.append([.513+.471*v,.956+.038*a])
    shin=fade(np.array([y]),.45,.253)[0];leg=fade(np.array([a]),0,.43)[0]
    dct={'chest':(1-v)*(1-leg),'hips':v*(1-leg)}
    for key,r in [('f',1-v),('b',v)]:
     dct[key+'u'+str(b)]=leg*r*(1-shin);dct[key+'l'+str(b)]=leg*r*shin
    bind.append(dct)
    k=len(pts)-1
    if i and j:faces.extend([[k-nx-2,k-1,k],[k-nx-2,k,k-nx-1]])
  for side in [-1,1]:
   t.mesh('hips',8,pts,[f[::side] for f in faces])
   t.t[-len(pts):]=uv;t.b[-len(pts):]=bind
 # Swept clumps grow out of the reduced skin with its exact bone weights.
 x,y,z=P.T
 ids=np.flatnonzero((y>.29)&(z<1.55)&((y<.875)|(z<1.3)|(abs(x)<.104))&((N[:,1]>-.15)|(z< -1.41)|(z>1.012)))
 for j in t.rng.choice(ids,[2700,890,190][level]):
  normal=N[j];tail=z[j]<-1.42;ruff=z[j]>.908
  length=t.rng.uniform(.047,.124)*(1.26 if tail else .83 if ruff else 1.)
  vec=np.array([t.rng.uniform(-.13,.13),-.56 if ruff else -.11 if tail else -.29,-1])
  axis=np.cross(normal,vec);axis*=t.rng.uniform(.006,.016)/(np.linalg.norm(axis)+1e-6)
  tone=t.rng.choice([9,10,11] if ruff and z[j]>1.36 else [8,8,8,9,9,10] if ruff else [4,5,8,8,9])
  a=len(t.p)
  for u,s in [(0,-1),(0,1),(.45,0),(1,0)]:
   t.p.append(P[j]-.012*normal+s*axis+length*(vec*u+normal*(.4*u+.12*sin(pi*u))))
   t.t.append([.563+.125*(tone%4)+.032*s,.825+.05*(tone//4)+.012*u])
   t.n.append(normal);t.b.append(weights[j])
  t.f.extend([[a,a+1,a+2],[a,a+2,a+3],[a+2,a+1,a+3]])
 # Short silver ear fringe follows the rolled rim, clear of the opening.
 if level<2:
  for b in [-1,1]:
   for a in np.linspace(-.53,3.59,85 if not level else 25):
    x=b*(.184+.066*cos(a));y=.932+.046*sin(a);z=1.405-.033*sin(a)
    k=t.rng.uniform(.012,.028)
    t.pipe('head',int(t.rng.choice([8,9,10,11])),[(x,y,z+.009),
     (x+b*k*cos(a),y+k*sin(a),z-.009),(x+b*1.18*k*cos(a+.44),y+k*sin(a+.44),z-.028)],[.003,.0016,.0001],3)
 return t.result()
