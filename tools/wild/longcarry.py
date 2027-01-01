"""The old snapper on the carry. All dimensions in metres, +Z forwards."""
from math import sin,cos,pi
import numpy as np
from scipy.spatial import cKDTree
from herd import Hide
from hollows import finish,grain
from great import fade,mix
from oldwood import Trim

# Vertebrals, costals, then a skirt of smaller marginal shields. Project the
# seams through the dome so the growth rings follow each shield to the lip.
centres=[(0,z) for z in (-2.16,-1.21,-.16,.91,1.78)]
for b in [-1,1]:
 centres.extend((b*x,z) for x,z in [(.81,-1.86),(1.04,-.825),(1.03,.29),(.9,1.276)])
 for a in np.linspace(.12,pi-.13,12):
  centres.append((b*1.824*sin(a),2.39*cos(a)-.19))
plates=cKDTree(centres)
def shell(p):
 x,y,z=p.T
 r=np.hypot(x/2.04,(z+.19)/2.66)
 return fade(y,1.095,1.318)*fade(r,1.029,.981)*fade(z,2.435,2.034)
def seam(p):
 g=grain(p,3.8,33)
 d,i=plates.query(p[:,[0,2]]+np.c_[.046*g,.038*grain(p,4,21)],2)
 a,b=d.T
 return b-a,a/(b+a+.001),i[:,0]

def sculpt(name):
 h=Hide(.0165,[(-2.85,2.85),(-.05,3.23),(-5.57,4.61)])
 o,s=h.oval,h.stem
 # High forward shoulder and the small plastron of a snapper.
 o(0,1.08,-.19,1.68,.745,2.24,.09)
 o(0,.74,-.18,1.06,.386,1.96,.08)
 def dome(X,Y,Z):
  r=(X/2.04)**2+((Z+.19)/2.66)**2
  return (np.sqrt(r+((Y-1.345)/np.where(Y>1.345,1.241,.322))**2)-1)*.64
 h.stamp([-2.1,.989,-2.91],[2.1,2.64,2.515],dome,.063)
 # The three worn keels rise towards the broken rear margin.
 for x in [-.99,0,.99]:
  for i in range(5):
   z=1.7-i*.93+(.17 if x else 0);r=1-(x/2.04)**2-((z+.19)/2.66)**2
   if r<.05:continue
   y=1.345+1.241*r**.5
   s([(x,y-.179,z+.146,.24),(x,y+.024,z-.108,.147),(x,y+.177+.045*i,z-.315,.029)],.073)
 for b in [-1,1]:
  for i in range(13):
   a=.13+i*.24;x=b*1.94*sin(a);z=2.54*cos(a)-.19
   r=.16+.265*(i/12)**2
   s([(x,1.288,z,.169),(x+b*r*sin(a),1.355+.066*sin(4*i),z+r*cos(a)-.11,.021)],.048)
 # Spurred forearms and hind paddles. The forelegs fold back at the elbow.
  for f in [True,False]:
   z=1.55 if f else -1.67
   s([(1.02*b,1.039,z,.479),(1.732*b,.766,z+(-.29 if f else .25),.402),
      (2.017*b,.536,z,.419),(2.064*b,.271,z+(.37 if f else -.254),.277)],.127)
   o(2.116*b,.189,z+(.49 if f else -.19),.482,.192,.413,.085)
   for i in range(-2,3):
    x=2.129+.185*i;v=z+(.62 if f else -.071)-.055*i*i
    s([((2.124+.117*i)*b,.205,v-.122,.157),(x*b,.134,v+.196,.116)],.047)
    for j in range(3):
     o((2.331-.163*j)*b,.43+.186*j+.058*sin(i*4),z+i*.139,.146,.151,.155,.018)
  # Folds under the jaw run down to the throat pouch.
  o(.251*b,1.334,2.52,.395,.607,.892,.134,-.36)
  for i in range(4):
   z=2.141+.228*i
   o(.46*b,1.416+.064*i,z,.243,.506,.172,.031,.42)
   for j in range(3):
    x=.637-.044*j;v=1.471+.076*i+.163*j
    s([(x*b,v,z,.112),((x+.16)*b,v+.091,z-.253,.016)],.024)
 # Low tail with a high serrated crest.
 h.sections([(-5.43,.136,.022,.025),(-4.68,.162,.152,.129),(-3.73,.264,.275,.244),
  (-3.09,.49,.408,.337),(-2.51,.802,.52,.48),(-1.92,.988,.641,.55)],.115)
 for i,y in enumerate([1.18,1.001,.815,.668,.54,.452,.395,.339,.287,.226,.179]):
  z=-2.734-i*.241;r=.169-.011*i
  s([(0,y-.076,z,r),(0,y+.084,z-.047,r*.76),(0,y+.261-.015*i,z-.196,.014)],.027)
 # Triangular cheek bones. The upper bill overlaps a pale lower cutting edge.
 h.sections([(1.514,1.41,.58,.555),(2.403,1.51,.618,.671),(2.94,1.694,.644,.629),
   (3.27,1.835,.807,.673),(3.595,1.816,.744,.578),(3.945,1.83,.538,.454),
   (4.119,1.845,.332,.329),(4.295,1.864,.095,.159)],.112)
 o(0,1.475,3.711,.601,.287,.57,.072,-.111)
 o(0,1.62,3.996,.912,.067,.585,-.029,-.053)
 o(0,1.496,3.812,.392,.094,.287,.038,-.041)
 s([(0,1.947,4.133,.216),(0,1.799,4.29,.123),(0,1.543,4.346,.016)],.023)
 for b in [-1,1]:
  o(.552*b,1.781,3.228,.336,.486,.39,.09,.379)
  s([(.435*b,2.132,3.882,.121),(.608*b,2.226,3.578,.167),(.679*b,2.218,3.155,.137),(.748*b,2.274,2.944,.036)],.077)
  o(.621*b,1.971,3.771,.149,.097,.208,.042,-.14)
  o(.642*b,2.112,3.766,.169,.082,.218,.054,-.23)
  o(.651*b,2.053,3.808,.185,.085,.166,-.024,.14)
  o(.121*b,2.052,4.239,.059,.047,.097,-.019,.3)
  for i in range(3):
   y=1.958+i*.112
   s([(.736*b,y,3.344,.107),(.825*b,y+.037,3.142,.081),(.913*b,y+.064,2.954-.12*i,.017)],.036)
 # Collar of warts under the crushed ear, narrowing into the lower lip.
  for j in range(17):
   a=j*2.4;r=(j/17)**.5;y=1.851+.259*r*sin(a);z=3.33+.29*r*cos(a)
   x=.837-.091*r*r
   o(b*x,y,z,.065,.049,.079,.018,.49)
 def carve(p):
  x,y,z=p.T;ridge,ring,tag=seam(p);q=grain(p,5,3);a=grain(p,14,8)
  cut=.041*fade(ridge,.025,.14)-.037*fade(ridge,.105,.012)+.009*np.sin(47*ring)
  skin=.017*q+.008*a+.013*np.sin(z*39+y*6+q)*fade(z,1.9,2.4)*fade(z,3.12,2.91)
  return fade(y,.01,.12)*(skin*(1-.65*fade(z,3.16,3.83))+shell(p)*(cut+.018*q))
 return *finish(h,carve),dict(tall=1,tris=25500,px=2048,bind=bind,dress=dress,rough=62,
  swell=lambda v:1+.48*fade(v[:,2],2.52,3.61)),paint

def paint(p,n,c):
 x,y,z=p.T;X=abs(x);g=grain(p,2.64,91);q=grain(p,8.7,34);a=grain(p,47,7)
 # Pebbled leather. Pale barnacles on the rim, silt in the neck creases.
 d=grain(p,22,42)
 scales=fade(d+.33*q,-.53,-.067)
 c[:]=[40,38,30]
 c=mix(c,[114,99,71],.46*scales+.34*fade(g,-.5,.91))
 c=mix(c,[150,121,83],fade(y-.12*q,1.53,.94)*fade(z,2.04,2.549))
 c=mix(c,[53,47,36],fade(y-.07*g,1.82,2.341)*fade(z,2.62,2.99))
 rim=np.hypot((z-3.761)*.8,y-2.055)
 c=mix(c,[25,18,12],fade(rim+.027*q,.298,.169)*fade(X,.246,.511))
 bill=fade(z+.28*(y-1.73)-.15*X+.017*q,3.65,4.23)
 # The cutting edge is worn to light horn. Fine dark tiles come up
 # from under the brow and are largest above the nostrils.
 brow=fade(z,2.54,3.431)*fade(y,1.584,1.864)
 cells=np.zeros(len(x))
 j=np.flatnonzero(brow>.005)
 cloud=np.random.default_rng(823).uniform([-1.22,1.44,2.27],[1.22,2.81,4.57],(4400,3))
 d1,d2=cKDTree(cloud).query(p[j]+.009*g[j,None],2)[0].T
 cells[j]=fade(d2-d1,.019,.002)
 c=mix(c,[113,99,66],bill)
 c=mix(c,[181,152,101],bill*fade(y+.025*q,1.93,1.674))
 c=mix(c,[33,30,17],brow*cells*.59)
 c=mix(c,[27,24,14],brow*fade(abs(y-.081*g+.12*(z-3.28)-2.109),.174,.051)*fade(X,.27,.65))
 c=mix(c,[60,47,34],fade(z+.4*(1.767-y)-.23*X,4.211,4.37)*fade(y,1.32,1.56))
 c=mix(c,[11,8,6],fade(abs(y-1.612-.049*(z-3.99)),.102,.055)*fade(z,3.327,3.617)*fade(z,4.26,4.207))
 c=mix(c,[19,15,13],fade(np.hypot(X-.12,y-2.057),.068,.039)*fade(z,4.04,4.19))
 cut,ring,tag=seam(p);cover=shell(p)
 moss=fade(g+.34*q+.28*d+.19*a,.26,.93)
 bands=np.sin(48*ring+1.27*q+.73*a)
 plate=mix(c*0+[47,40,32],[128,97,58],fade(cut+.022*q,.01,.22)*(.63+.21*np.sin(tag*14)+.081*bands))
 plate=mix(plate,[175,143,82],fade(ring+.026*q,.838,.948)*.54)
 plate=mix(plate,[79,92,39],moss*.86)
 plate=mix(plate,[179,179,125],fade(q+.21*d+.25*a,1.19,1.57)*fade(g,-.32,.3))
 c=mix(c,plate,cover)
 # The pale lining darkens where the tongue meets the gullet.
 mouth=fade(abs(y-1.618-.05*(z-3.99)),.094,.061)*fade(z,3.35,3.51)*fade(z,4.258,4.101)*fade(X+.48*(z-3.8),.545,.423)
 folds=np.cos((z+.43*X**2)*62+q*.4)
 c=mix(c,mix(c*0+[92,40,39],[205,129,98],.38+.36*folds+.17*g),mouth)
 c=mix(c,[65,85,43],fade(cut+q*.041,.099,.009)*cover*moss)
 return c*(1+.092*g+.086*q+.092*d+.138*a)[:,None],124+43*cover+18*q+13*d-73*mouth,.44*scales-.76*brow*cells+.31*a+.16*q+cover*(bands*.41+fade(cut,.032,.087))+mouth*folds

def bind(p):
 x,y,z=p.T;X=abs(x);J={};up={};weights=[]
 def bone(k,parent,pos,v):
  J[k]=np.array(pos);up[k]=parent;weights.append(v)
 # The underside of the skirt between fore and hind limbs is rigid.
 # Never let opposite strides pull the two halves of that rim apart.
 leg=fade(y,1.135,.71)*fade(X,1.008,1.645)*fade(abs(z),.565,1.28)
 tail=fade(z,-2.05,-2.83)*fade(X,1.104,.519)*fade(y,1.359,1.11)
 neck=fade(z,1.667,2.698)*fade(X,1.351,.683)
 head=neck*fade(z,2.727,3.228)
 jaw=fade(y,1.685,1.525)*fade(z,3.379,3.821)*fade(z,4.31,4.265)
 bone('hips',None,(0,1.202,-1.38),1-leg-tail-neck)
 bone('chest','hips',(0,1.196,1.303),0*x)
 bone('neck','chest',(0,1.43,1.935),neck-head)
 bone('head','neck',(0,1.689,3.052),head-jaw)
 bone('jaw','head',(0,1.649,3.39),jaw)
 for b in [-1,1]:bone('bow'+str(b),'hips',(1.18*b,2.24,0),0*x)
 for i in range(5):
  end=fade(z,-2.77-i*.554,-3.323-i*.554)*tail if i<4 else 0*x
  bone('tail'+str(i),'tail'+str(i-1) if i else 'hips',(0,[.82,.559,.332,.224,.168][i],-2.513-.552*i),tail-end)
  tail=end
 for b in [-1,1]:
  for f in 'bf':
   a=leg*(x*b>0)*((z>0)==(f=='f'))
   l=fade(y,.905,.551);paw=fade(y,.47,.208)
   def key(k):return f+k+str(b)
   bone(key('u'),'chest' if f=='f' else 'hips',(1.289*b,1.034,1.54 if f=='f' else -1.648),a*(1-l))
   bone(key('l'),key('u'),(1.734*b,.76,1.26 if f=='f' else -1.39),a*(l-paw))
   bone(key('f'),key('l'),(2.072*b,.261,1.92 if f=='f' else -1.85),a*paw)
 return J,up,np.maximum(np.array(weights).T,0),list(J)

# Fragments keep the sections and stitched seams of the birch canoe.
# The higher bow has lost its bottom. The other still has part of a thwart.
def wreck(t,b):
 level=t.l
 def at(side,u,v):
  w=.808*max(0,1-abs(u)**2.45)**.74*v**.5*(1-.075*v**4)
  y=-.3+.31*u**6+(.79+.21*u**6)*v**1.62
  z=u*(2.25+.16*u**12*sin(pi*v)-.077*u**10*v**6)
  x=side*w
  if b==1:return np.array([.83+.93*x+.34*y-.16*z,2.583-.34*x+.93*y+.233*z,z-.34])
  return np.array([-1.43+.633*x-.775*y+.127*z,2.07+.775*x+.633*y+.088*z,-z+.06])
 def beam(c,path,r,k=5):
  t.pipe('bow'+str(b),c,path,[r]*len(path),max(3,k-level))
 for side in [-1,1]:
  for j in range(3,15,1+level):
   u=j/15
   if j in (5,9) and b==side:continue
   v=.48 if j==7 and b==-side else 1
   beam(9+j%2,[at(side,u,y) for y in np.linspace(0,v,9-3*level)],.029)
  path=[at(side,u,1) for u in np.linspace(.09+.053*side,1,18-6*level)]
  beam(8,path,.048,7)
  if level==0:
   beam(11,[v+[0,.04,0] for v in path],.009)
   for j in range(7,35):
    u=j/36
    if j%5 in [0,1]:continue
    # Split spruce root drawn snug around the actual tilt of the rail.
    # Each pair bites into the birch, with one turn climbing the other.
    p=at(side,u,1)
    tangent=at(side,u+.002,1)-at(side,u-.002,1)
    tangent/=np.linalg.norm(tangent)
    right=np.cross(tangent,[0.,1.,0.]);right/=np.linalg.norm(right)
    up=np.cross(right,tangent)
    for k in [0,1]:
     path=[p+(.047+.002*cos(3*a+j))*(sin(a)*right+cos(a)*up)+
      (.015*k+.003*a+.004*sin(j+a))*tangent for a in np.linspace(-2.84,2.92,9)]
     beam(10 if (j+k)%4 else 9,path,.008+.001*sin(j),5)
  # Torn birch, with a black pitch seam and individual root stitches.
  for i in range(12):
   u=.4+i*.05
   if u<(.63 if b==side else .47) and i not in (0,3):continue
   for j in range(6):
    if u<.745 and j<3 and (side==1 or b==1):continue
    v=j/6
    a=at(side,u,v);d=at(side,u,v+1/6)
    if u<.72:
     a[2]+=.124*sin(j*57.4)*b;d[2]+=.124*sin((j+1)*57.4)*b
    p=[a,at(side,u+.05,v),at(side,u+.05,v+1/6),d]
    for k in [1,-1]:t.mesh('bow'+str(b),11 if i>=4 else 10,p,[[0,1,2][::k],[2,3,0][::k]])
  beam(0,[at(side,.75,v) for v in np.linspace(0,1,9)],.028)
  if level==0:
   for v in np.linspace(.34,.94,11):
    beam(9,[at(side,.711,v),at(side,.75,v+.012)+[.036*side,0,0],at(side,.786,v+.019)],.009,4)
  if b==-1:beam(8,[at(side,.4,1),at(side,.4,1)*.6+at(-side,.4,1)*.4],.048)
 beam(8,[at(1,1,v) for v in np.linspace(0,1,11-3*level)],.043)
 if level==0:
  for v in np.linspace(.34,1,11):
   beam(10,[at(-1,.965,v),at(1,1,v)+[0,0,b*.045],at(1,.965,v)],.014,4)

def throat(t,sheets):
 # A continuous pleated membrane. The folds fork on the midline,
 # running up the sides and disappearing into the cheeks.
 w=sheets[0].shape[1];m=w//8
 i,j=np.mgrid[0:m//2,0:m]
 def fold(x,u):
  a=abs(x)
  v=4.5*u+1.7*u*u+.91*a**1.46+.112*np.sin(x*5+u*10)
  return (.5-.5*np.cos(v*pi*2))**1.46*(.51+.49*np.sin(a*3.43))*(1-.76*np.exp(-211*(x-.043*np.sin(u*14))**2))
 X=(j/m-.5)*2.2;U=(i*2/m-.05)/.90
 pleat=fold(X,U)
 wet=fade(U,-.15,.85)*fade(abs(X),1,.61)
 flesh=mix(np.full((X.size,3),[83.,36.,37.]),[218,146,114],(.14+wet*.62+pleat*.31).ravel())
 sheets[0][w+3*m//2:,w//2+m:w//2+2*m]=np.clip(flesh.reshape((*X.shape,3))*t.rng.normal(1,.062,(*X.shape,1)),0,255)
 for roof in [False,True]:
  bone='head' if roof else 'jaw'
  path=[];uv=[];f=[];rows,cols=([(37,19),(18,11),(7,7)] if roof else [(18,15),(12,9),(6,7)])[t.l]
  for j,u in enumerate(np.linspace(0,1,rows)):
   for i,x in enumerate(np.linspace(-1,1,cols)):
    z=3.386+.812*u-.136*x*x*u+.06*x*x*(1-u)
    k=len(path);a=abs(x);ridge=fold(x,u)
    y=1.614+.044*(z-3.93)
    d=(.046+.025*(1-u)+.052*a**4-.027*ridge-.018*a)*(1-.27*sin(pi*u))
    if roof:y+=d
    else:y-=.041-.036*sin(pi*u)*(1-a*a)+.06*a**3-.008*ridge
    path.append((x*(.478-.205*u**2),y,z))
    uv.append([.6875+x*.056,.9525+u*.045])
    if i and j:
     step=1 if roof else -1
     f.extend([[k-cols-1,k-cols,k][::step],[k-cols-1,k,k-1][::step]])
  t.mesh(bone,13,path,f)
  t.t[-len(path):]=uv

def dress(sheets,level):
 t=Trim(sheets,level,True);w=sheets[0].shape[1];m=w//8
 for i,c in enumerate([[14,12,9],[91,51,17],[206,126,44],[255,239,175],[42,50,23],[69,84,36],[134,71,61],[190,160,104],
   [63,42,30],[104,70,43],[160,112,64],[204,177,122],[53,61,66],[218,154,115],[122,36,18],[202,66,24]]):
  u=w//2+i%4*m;v=w+i//4*m//2
  sheets[0][v:v+m//2,u:u+m]=np.clip(t.rng.normal(1,.143,(m//2,m,1))*c,0,255)
  sheets[2][v:v+m//2,u:u+m,1]=63 if i in (6,13) else 78 if i<4 or i==12 else 174
 throat(t,sheets)
 for b in [-1,1]:
  wreck(t,b)
  # A ringed brass iris, horizontal pupil and small wet highlight.
  centre=np.array([b*.582,2.053,3.732])
  out=np.array([b*.767,.024,.641]);right=np.array([.641,0,-b*.767]);up=np.array([0,1.,0])
  def eye(c,r,x,y,d):
   pts=[];faces=[];m=[22,12,7][level]
   for j in range(7-level*2):
    a=j*pi/(6.01-level*2)+.005
    for i in range(m):
     v=i*2*pi/m;k=len(pts);l=j*m+(i+1)%m
     pts.append(centre+right*(x+r[0]*cos(v)*sin(a))+up*(y+r[1]*sin(v)*sin(a))+out*(d+r[2]*cos(a)))
     if j:faces.extend([[k-m,k,l-m],[l-m,k,l]])
   t.mesh('head',c,pts,faces)
  eye(0,(.129,.092,.122),0,0,0)
  eye(1,(.085,.066,.028),0,0,.101)
  eye(2,(.062,.052,.018),0,0,.118)
  eye(0,(.036,.034,.011),0,0,.128)
  eye(3,(.008,.008,.005),-.018,.021,.139)
  # Dark bar across the iris, broken at the pupil. Set both lids
  # right into the cheek. Only a sliver of amber shows below the brow.
  for j in [-1,1]:
   path=[centre+out*(.115*sin(a))+.161*right*cos(a)+up*((.064 if j<0 else .052)*j*sin(a)+b*.032*cos(a)) for a in np.linspace(.04,3.1,12-level*4)]
   t.pipe('head',8,path,[.028]*(12-level*4))
   t.pipe('head',0,[centre+k*j*right+out*(.14-.22*k) for k in [.01,.045,.073]],[.01,.007,.002],4)
  for f,z in [('f',2.352),('b',-1.566)]:
   for j in range(-2,3):
    x=b*(2.129+.185*j);v=z-.055*j*j
    a=np.linspace(0,1,9-level*3)
    t.pipe(f+'f'+str(b),7,[(x+.048*j*b*i,.138+.042*sin(pi*i)-.123*i**3,v+(.408-.035*abs(j))*i) for i in a],.096*(1-a)**.76+.003,8-2*level)
 # Old iron through the corner of the lower bill, with a little red wool
 # knotted through its eye.
 ring=[(.591+.178*cos(a),1.346+.19*sin(a),3.748+.044*cos(a)) for a in np.linspace(-.81*pi,.561*pi,22-level*7)]
 shank=[(.674,1.091,3.462),(.514,1.114,3.617)]
 t.pipe('jaw',12,shank+ring+[(.503,1.526,3.726)],[.038]*(len(ring)+1)+[.026,.004],8-level*2)
 t.pipe('jaw',12,[(.674+.082*cos(a),1.091+.083*sin(a),3.462) for a in np.linspace(0,pi*2,16-level*5)],[.018]*(16-level*5),6-level)
 t.pipe('jaw',12,[(.57,1.519,3.737),(.616,1.488,3.752)],[.015,.001],4)
 for j in range(3):
  t.pipe('jaw',14+j%2,[(.663,1.026,3.462),(.578+.064*j,.962,3.482),(.537+.079*j,.743+.068*j,3.357)],[.048,.045,.006],5-level)
 # Worn blades in the crown follow the outline of the skiff paddles.
 for j,(x,y,z,u,v) in enumerate([(-.68,2.115,.285,-.62,-.015),(.24,2.46,-.617,.167,-.417),(1.114,2.,-.71,.733,-.15),(-.62,2.27,-1.37,-.141,-.62)]):
  p=np.array([x,y,z]);axis=np.array([u,1,v]);side=np.array([1,-u,.1]);width=[.026,.075,.11,.114,.093,.006]
  t.pipe('hips',9,[p,p+axis*1.18],[.029,.027],7-level*2)
  if level<2:
   for i in range(5):
    y=1.09+i*.014
    t.pipe('hips',11,[p+axis*y,p+axis*(y+.011)],[.037,.037],7-level*2)
  def edge(i,k):return p+axis*(1.121+i*.119)+k*width[i]*side
  for i in range(5):
   for b in [-1,1]:
    pts=[edge(i,b),edge(i,-b),edge(i+1,-b),edge(i+1,b)]
    t.mesh('hips',10 if i!=3 else [14,8,15,11][j],pts,[[0,1,2],[2,3,0]])
  for b in [-1,1]:t.pipe('hips',8,[edge(i,b) for i in range(6)],[.012]*6,4)
 if level<2:
  # Stringy algae hanging from the broken gunwales and the shell's skirt.
  for j in range([44,19][level]):
   centre=t.rng.uniform(.48,pi*2-.48)
   length=t.rng.uniform(.184,.72)
   for i in range(4-level*2):
    a=centre+t.rng.uniform(-.043,.043)
    k=t.rng.uniform(-.122,.122)
    path=[];r=[]
    for v in np.linspace(0,1,7-3*level):
     d=.91+.172*sin(v*2.459)+k*v*.34
     path.append((2.024*sin(a)*d+k*v,1.412-.13*v-length*(1-.108*i)*v**1.52,2.654*cos(a)*d-.19-.187*v*v))
     r.append(.002+(.033-.005*i)*(1-v**1.55))
    t.pipe('hips',int(t.rng.choice([4,4,5,5,5])),path,r,3)
  # Threads of painter caught over the gunwale. Short lengths of reed
  # and torn fibres are tangled in the bindings.
  path=[(1.13,2.241,-.63),(1.587,2.782,-.238),(1.606,3.032,.054),(1.491,3.089,.146),(1.52,2.971,.247),(1.795,2.204,.427),(2.093,1.668,.626),(2.173,1.131,.739),(2.13,.89,.733)]
  t.pipe('bow1',10,path,[.041]*len(path),6)
  for i in range(4):
   t.pipe('bow1',9,[path[-1],(2.138+.014*i,.844,.757),(2.124+.04*i,.731+.027*i,.797)],[.014,.009,.001],4)
  for i in range([64,21][level]):
   a=i*2.4;r=t.rng.uniform(.52,.978)
   x=2.04*sin(a)*r;z=2.66*cos(a)*r-.19;y=1.345+1.241*(1-r*r)**.5
   for j in range(4-level*2):
    s=t.rng.uniform(-.119,.118);u=t.rng.uniform(.046,.174)
    t.pipe('hips',int(t.rng.choice([4,4,5,5,6])),[(x,y-.091,z),(x+s*.56,y+u*.72,z-.044),(x+s,y+u,z-.136)],[.029,.027,.001],3)
 return t.result()
