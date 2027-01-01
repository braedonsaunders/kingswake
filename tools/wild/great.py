"""Final fitting and colour for the great beasts, before the three skins are baked."""
import numpy as np

def fade(x,a,b):
 t=np.clip((x-a)/(b-a),0,1)
 return t*t*(3-2*t)

def mix(a,b,t):
 return a+(b-a)*t[:,None]

def fit(p,n,e):
 # Turn a head caught looking our way back onto the line of the spine.
 x,y,z=p.T
 if 'straight' in e:
  cx,cz,angle,start,end=e['straight']
  a=np.radians(angle)*fade(z,start,end)*fade(y,.46,.68)
  c,s=np.cos(a),np.sin(a)
  def turn(v,h,k):
   u,w=v[:,0]-h,v[:,2]-k
   v[:,0],v[:,2]=h+u*c-w*s,k+w*c+u*s
  turn(p,cx,cz);turn(n,0,0)
 if e.get('torn'):
  # A bite missing from the outer edge of the near ear.
  x+=.031*fade(x,-.085,-.159)*fade(abs(y-.957),.022,0)*fade(z,.51,.57)
 if 'grade' in e:
  a,b=e['grade']
  y+=a*x+b*z;y-=y.min()
 # Meet the ground with all four feet, even on an uneven scan.
 split=(e["hip"][1]+e["shoulder"][1])*.5
 for side in (1,-1):
  for front in (1,-1):
   below=(x-e.get('mid',0))*side
   on=(below>0)&((z-split)*front>0)
   y-=y[on].min()*fade(below,0,.035)*fade(front*(z-split),0,.08)*fade(y,.32,.08)
 return p,n

def redthroat(p,n,c):
 x,y,z=p.T
 # Long guard hairs break up the line between the bib and the grey ruff.
 grain=np.sin(347*x+582*y-311*z+4*np.sin(82*z))+np.sin(702*y-284*z+542*x+5*np.cos(57*y))
 bib=fade(y,.31,.51)*fade(y,.73,.64)*fade(z+.018*grain,.23,.41)*fade(n[:,1],.6,-.17)*fade(z,.738,.59)*fade(abs(x+.023),.205,.097)
 c=mix(c,c.mean(1)[:,None]*[1.69,.68,.34],bib)
 c=mix(c,c.mean(1)[:,None]*[1.06,1.03,1.],fade(z,.665,.761))
 eye=np.hypot((abs(x+.012)-.084)*.84-(z-.654)*.56,(y-.794)*1.55)
 spot=fade(z,.62,.64)*fade(z,.694,.674)
 c=mix(c,np.array([17,11,7]),fade(eye,.035,.018)*spot)
 c=mix(c,np.array([202,131,49]),fade(eye,.017,.012)*spot)
 # Healed cuts through the coat over the shoulder and ribs.
 for h,k,slope,length in ((.69,.18,1.8,.102),(.7,.14,1.95,.059),(.593,-.215,.72,.087)):
  d=np.abs(y-h-(z-k)*slope+.002*grain+.011*np.sin(22*z))/np.hypot(1,slope)
  ends=fade(np.hypot(y-h,z-k),length,length*.38)*fade(x,-.1,-.16)
  c=mix(c,np.array([65,38,28]),fade(d,.014,.005)*ends)
  c=mix(c,np.array([174,137,118]),fade(d,.006,.002)*ends)
 return c*(1+grain[:,None]*.092)

# The tines and the wood caught in them have to turn as one with the skull.
def rack(p):
 x,y,z=p.T
 yield 'head',np.maximum(fade(y,.62,.71)*fade(abs(x-.06),.103,.17),fade(z,.151,.26)*fade(y,.36,.431))

def irontusk(p,n,c):
 x,y,z=p.T
 grain=np.sin(x*512-y*331+z*183)*np.cos(614*y+z*97)
 wood=fade(c[:,0]-c[:,2],18,39)
 rack=fade(abs(x-.06),.125,.17)*fade(y,.65,.72)
 iron=c.mean(1)[:,None]*[.88,.94,1.02]
 c=mix(c,iron,rack*(1-wood))
 # Three old marks cut down each palm, with a light lip on the lower edge.
 for side in (1,-1):
  u=z-(.255 if side<0 else .168)
  v=y-(.888 if side<0 else .85)+u*.58
  field=rack*(side*(x-.06)>0)*(1-wood)
  for i in (-1,0,1):
   h=u-i*.041
   d=abs(abs(h)*1.7+abs(v)-.018) if not i else np.minimum(abs(h),abs(v-i*h*.88-.005)*(1+(h*i<0)*5))
   on=field*fade(abs(v),.026,.019)*fade(abs(h),.018,.013)
   c=mix(c,np.array([37,32,26]),on*fade(d,.007,.002))
   c=mix(c,np.array([221,205,159]),on*fade(d,.0038,.0008))
 moss=fade(abs(x-.06),.175,.238)*fade(y,.794,.727)*fade(z,.41,.32)
 return mix(c,c.mean(1)[:,None]*[.87,1.08,.47],moss)*(1+grain[:,None]*.11)

# Ragged, hanging lengths of lichen. These would vanish in reduction, so add
# them to the nearest skin only and use the blank corner beside the far maps.
def lichen(sheets):
 rng=np.random.default_rng(7)
 sheet=sheets[0];h,w=sheet.shape[:2]
 sheet[w:,w//2:]=rng.uniform(.54,1.24,(h-w,w//2,1))*[81,85,46]
 roots=[(-.29,.805,.402),(-.318,.799,.417),(-.19,.847,.294),(.315,.761,.294),(.372,.833,.232),(.414,.914,.156)]
 P=[];N=[];T=[];K=[]
 for root in roots:
  for i in range(5):
   length=rng.uniform(.052,.149)
   a=rng.uniform(0,6.28)
   for j,r in enumerate([.009,.005,.0026,.0005]):
    centre=root+np.array([.014*np.sin(a+j),-j*length/3,.016*np.cos(2*a+j)])
    first=len(P)
    for k in range(3):
     t=a+k*2*np.pi/3
     normal=np.array([np.sin(t),0,np.cos(t)])
     P.append(centre+r*normal);N.append(normal);T.append([.6+k*.08,.84+j*.04])
     if j:
      b=first+k;d=first+(k+1)%3
      K.extend([[b-3,b,d],[d,d-3,b-3]])
 return np.array(P),np.array(N),np.array(T),np.array(K)

def shell(p):
 x,y,z=p.T
 # Saddle and armour move with the shell. Leave the arms free below the lip.
 roof=fade(y,.35,.52)*fade(z,.727,.602)*fade(z,-.736,-.562)
 yield 'hips',np.maximum(roof,fade(abs(z-.05),.33,.16))
 yield 'head',fade(z,.819,.938)

def snapper(p,n,c):
 x,y,z=p.T
 moss=fade(c[:,1]-c[:,0],-9,8)
 c=mix(c,c*[.71,.68,.75],moss)
 # Raised scales on the bare neck and legs. Work in three dimensions so no
 # line shows where two charts meet.
 skin=np.maximum(fade(z,.666,.74)*fade(z,1.19,1.08),fade(y,.396,.26)*fade(abs(x),.17,.29)*fade(z,-.59,-.42))
 from scipy.spatial import cKDTree
 rng=np.random.default_rng(19)
 cells=rng.uniform(p.min(0),p.max(0),(56000,3))
 d=cKDTree(cells).query(p,k=2)[0]
 c*=1+(.086-.31*fade(d[:,1]-d[:,0],.004,.0006))[:,None]*skin[:,None]
 # Oxide in the grooves between the bronze plates and lighter worn edges.
 plates=fade(abs(x),.376,.433)*fade(y,.585,.435)*fade(y,.327,.404)*fade(abs(z),.497,.334)*(1-moss)
 seam=abs(((z+.04*y+.068)%.137)-.068)
 c=mix(c,c*[.53,.57,.62],plates*fade(seam,.009,.002))
 c=mix(c,c*[1.6,1.4,1.1],plates*fade(abs(seam-.011),.005,.001))
 c*=1+np.sin(z*403+x*291-y*481)[:,None]*.062
 eye=np.hypot((y-.568)*1.17,z-1.166)
 c=mix(c,np.array([26,16,9]),fade(eye,.05,.036))
 c=mix(c,np.array([219,133,48]),fade(eye,.03,.019))
 # Wet leeches on both sides of the extended neck.
 for u,v in ((.74,.408),(.805,.466),(.763,.457)):
  dz=z-u
  d=np.hypot(dz,(y-v-.019*np.sin(65*dz))*3.8)
  c=mix(c,np.array([18,21,17]),fade(d,.048,.036))
  c=mix(c,np.array([93,96,85]),fade(d,.026,.014)*.73)
 return c

def collar(p):
 x,y,z=p.T
 yield 'neck',fade(z+.48*y,.686,.737)*fade(z+.48*y,.86,.81)
 yield 'charm',fade(y,.69,.654)*fade(z,.404,.433)*fade(abs(x),.09,.064)

def hound(p,n,c):
 x,y,z=p.T
 # A cataract catches a cold sky, with a little of the iris still visible.
 u=z-np.where(x<0,.653,.673)
 v=y-np.where(x<0,.904,.898)
 d=np.hypot(v*1.25,u)
 c=mix(c,np.array([26,23,23]),fade(d,.033,.019))
 c=mix(c,np.array([135,167,178]),fade(d,.018,.011))
 c=mix(c,np.array([208,215,211]),fade(d,.011,.004))
 c=mix(c,np.array([255,254,243]),fade(np.hypot(u-.003,v-.005),.005,.002))
 dye=fade(c[:,0]-c[:,1],6,24)*fade(abs(z+.48*y-.765),.072,.039)
 c=mix(c,c*[1.32,.79,.62],dye)
 # Pick out the old branching device on the shield.
 u=abs(x-.008);v=y-.613
 branch=np.minimum(u,np.minimum(abs(v-u*.77+.014),abs(v-u*.66-.006)))
 mark=fade(abs(v),.036,.026)*fade(u,.039,.024)*fade(z,.453,.465)
 c=mix(c,np.array([44,67,53]),mark)
 c=mix(c,np.array([191,151,83]),mark*fade(branch,.006,.001))
 hide=fade(z,.425,.194)
 return mix(c,c*[.88,.927,.96],hide)*(1+.079*np.sin(539*x+311*y+143*z+np.sin(z*257))[:,None])
