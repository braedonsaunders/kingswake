"""The walking hillside. Sculpt in metres, facing +Z like the herd.
The skin is continuous under the four plates. Rigid growths and the
smith's links go on after reduction, so each moves on its own joint."""
import numpy as np
from scipy.ndimage import map_coordinates
from herd import Hide
from remake import unit
from great import fade
from math import sin,cos,pi

def troll(h):
 o,s=h.oval,h.stem
 o(0,1.6,-.1,.84,.73,.67,.2)
 o(0,2.32,.07,.95,1.09,.78,.24)
 o(0,2.98,-.08,1.31,.96,.89,.22)
 o(.16,3.32,-.21,1.02,.68,.82,.17)
 # Deep-set eyes under a ledge. An underbite and a long split nose.
 o(0,3.16,.82,.57,.68,.5,.14)
 o(0,2.79,1.08,.48,.36,.41,.068)
 o(0,2.96,1.21,.41,.22,.26,.035)
 o(0,3.22,1.33,.155,.365,.16,.054,-.33)
 o(0,3.078,1.51,.218,.155,.196,.047)
 o(0,2.886,1.464,.383,.035,.125,-.018)
 for b in [-1,1]:
  s([(b*.06,3.391,1.32,.134),(b*.35,3.5,1.226,.165),(b*.57,3.48,.929,.119)],.052)
  o(.256*b,3.292,1.295,.136,.086,.119,-.026)
  o(.135*b,3.043,1.644,.055,.046,.064,-.016)
  o(.396*b,3.112,1.127,.175,.162,.22,.05)
  s([(.32*b,2.815,1.396,.066),(.38*b,2.975,1.508,.042),(.395*b,3.077,1.476,.012)],.011)
  # The weight is in the shoulders and outside edges of the hands.
  o(1.17*b,3.02,-.075,.687,.708,.715,.15)
  s([(1.22*b,3,.02,.52),(1.54*b,2.28,-.026,.39),(1.685*b,1.86,.185,.486),(1.744*b,1.32,.562,.303)],.121)
  o(1.733*b,1.124,.619,.386,.41,.354,.061)
  for j in range(4):
   x=b*(1.497+.166*j);y=.573+.065*abs(j-1)
   s([(x,1.11,.738,.117),(x+b*.049,y+.173,.876-.044*j,.105),(x-.028*b,y,.731-.051*j,.076)],.028)
  s([(b*1.454,1.227,.669,.15),(b*1.381,1.056,.931,.117),(b*1.445,.926,1.019,.079)],.037)
  s([(b*.513,1.548,-.1,.492),(b*.704,.95,.18,.413),(b*.73,.45,-.065,.352)],.114)
  o(.72*b,.266,.122,.439,.359,.58,.103)
  for i in range(3):o(b*(.46+.26*i),.146,.537-.06*i,.168,.17,.302,.035)
  for j in range(4):
   s([(b*(.42+j*.19),3.11,.557,.126),(b*(.45+j*.119),2.57,.653,.104),(b*(.325+j*.074),1.86,.567,.056)],.043)
 h.field[:,h.axes[1]<0,:]=1

# Distances to bone groups in the sculpt, before the first bend.
def rig(p,tree=False):
 x,y,z=p.T;X=abs(x)
 J={};up={};w=[]
 def bone(k,parent,pos,v=0):
  J[k]=np.array(pos);up[k]=parent;w.append(v+np.zeros(len(x)))
 arm=fade(X,1.09,1.37)*fade(y,3.68,2.93)
 legs=fade(y,1.64,1.12)*(1-arm)
 head=fade(z,.48,.935)*fade(y,2.34,2.84)*fade(X,.86,.48)
 chest=(1-legs-arm)*(1-head)*fade(y,1.5,2.27)
 bone('hips',None,(0,1.51,-.1),1-legs-arm-chest-head)
 bone('chest','hips',(0,2.17,0),chest)
 bone('head','chest',(0,3.16,.66),head)
 for b in [-1,1]:
  a=arm*(x*b>0);l=legs*(x*b>0)
  elbow=fade(y,2.53,1.98);wrist=fade(y,1.45,1.14)
  knee=fade(y,1.11,.67);ankle=fade(y,.47,.21)
  bone('arm'+str(b),'chest',(b*1.22,3,.02),a*(1-elbow))
  bone('fore'+str(b),'arm'+str(b),(b*1.54,2.24,-.02),a*(elbow-wrist))
  bone('hand'+str(b),'fore'+str(b),(b*1.74,1.28,.54),a*wrist)
  bone('hip'+str(b),'hips',(b*.53,1.48,-.1),l*(1-knee))
  bone('knee'+str(b),'hip'+str(b),(b*.704,.91,.18),l*(knee-ankle))
  bone('foot'+str(b),'knee'+str(b),(b*.73,.32,-.02),l*ankle)
 if not tree:
  bone('chain','fore1',(2.09,1.46,.48))
  for i in range(4):bone('plate'+str(i),'chest' if i>1 else 'fore'+str(2*i-1),(0,2,0))
 return J,up,np.maximum(0,np.array(w).T),list(J)

# A little atlas in the strip beside the far views. Share it between all
# the needles, hanging moss, stone faces, links and flecks in the eyes.
class Trim:
 def __init__(self,sheets,level):
  self.l=level;self.p=[];self.n=[];self.t=[];self.f=[];self.b=[]
  self.rng=np.random.default_rng(564)
  sheet=sheets[0];w=sheet.shape[1];m=w//8
  palette=[[29,35,36],[134,104,66],[225,170,84],[255,236,145],
   [49,56,21],[87,96,40],[124,126,58],[179,171,112],
   [79,68,54],[99,87,77],[125,116,104],[153,146,121],
   [21,41,29],[37,66,40],[61,90,47],[100,119,61]]
  for i,c in enumerate(palette):
   u=w//2+i%4*m;v=w+i//4*m//2
   sheet[v:v+m//2,u:u+m]=np.clip(self.rng.normal(1,.16,(m//2,m,1))*c,0,255)
 def mesh(self,bone,color,p,f,sharp=False):
  p=np.array(p);f=np.array(f)
  if sharp:p=p[f.ravel()];f=np.arange(len(p)).reshape(-1,3)
  a,b,c=p[f].transpose(1,0,2)
  n=np.zeros_like(p,dtype=float)
  for k in range(3):np.add.at(n,f[:,k],np.cross(b-a,c-a))
  self.f.extend(f+len(self.p));self.p.extend(p);self.n.extend(unit(n))
  uv=self.rng.uniform(-1,1,(len(p),2))
  if sharp:uv[:]=np.tile([[-1,-1],[1,-.84],[.11,1]],(len(f),1))
  self.t.extend([.563+.125*(color%4),.825+.05*(color//4)]+uv*[.051,.019])
  self.b.extend([bone]*len(p))
 def pipe(self,bone,c,path,r,m=5):
  path=np.array(path);p=[];f=[];u=np.array([1.,0,0])
  for j,o in enumerate(path):
   d=unit(path[min(len(path)-1,j+1)]-path[max(0,j-1)])
   if abs(d@u)>.98:u=np.eye(3)[np.argmin(abs(d))]
   v=unit(np.cross(d,u));u=np.cross(v,d)
   for i in range(m):
    a=i*2*pi/m
    k=len(p);l=j*m+(i+1)%m
    p.append(o+(cos(a)*u+sin(a)*v)*r[j])
    if j:f.extend([[k-m,l-m,k],[k,l-m,l]])
  self.mesh(bone,c,p,f)
 def lump(self,bone,c,o,r,m=7,noise=.22):
  p=[];f=[]
  for j,(y,w) in enumerate([(-1,.05),(-.44,.91),(.49,1),(1,.39)]):
   for i in range(m):
    a=-2*pi*i/m+j*.27;k=len(p);l=j*m+(i+1)%m
    p.append(o+np.array([w*cos(a),y,w*sin(a)])*r*self.rng.uniform(1-noise,1+noise,3))
    if j:f.extend([[k-m,l-m,k],[k,l-m,l]])
  for j in range(1,m-1):f.extend([[0,j+1,j],[3*m,3*m+j,3*m+j+1]])
  self.mesh(bone,c,p,f,not self.l)
 def tree(self,bone,x,y,z,h):
  self.pipe(bone,8,[(x,y,z),(x-.083*h,y+h*.55,z),(x+.024*h,y+h,z+.06*h)],np.array([.046,.022,.004])*h)
  for i in range([36,19,9][self.l]):
   t=i/[36,19,9][self.l];a=i*2.4
   r=h*(.086+.26*(1-t))*self.rng.uniform(.64,1.26)
   o=np.array([x+h*(-.062+.079*t),y+h*(.32+.67*t),z+.044*h*t])
   d=np.array([r*sin(a),-.21*r,r*cos(a)])
   self.pipe(bone,13+i%3,[o,o+d*.63,o+d+[0,.4*r,0]],[.035*h,.056*h,.002],4)
 def result(self):
  return np.array(self.p),np.array(self.n),np.array(self.t),np.array(self.f),self.b

def dress(sheets,level):
 t=Trim(sheets,level);rng=t.rng
 for b in [-1,1]:
  t.lump('head',0,[b*.251,3.29,1.25],[.134,.074,.082],7,.04)
  t.lump('head',3,[b*.237,3.29,1.322],[.069,.037,.026],6,.04)
  if not level:t.lump('head',0,[b*.234,3.29,1.347],[.011,.027,.005],5,.05)
  for j in range([12,6,2][level]):
   x=b*(.03+j*.034)
   t.pipe('head',4+j%4,[(x,2.77,1.38),(x*.98,2.54,1.43),(x*.75+.07*rng.random(),2.06+.48*rng.random(),1.39)],[.055,.041,.003],4)
  # Sheaves of split granite, laid like slates.
  for i in range(3):
   t.lump('plate'+str((b+1)//2),9+i%2,[b*(1.72+.074*i),1.67+.238*i,.48-.13*i],[.408,.266,.409],7)
   t.lump('plate'+str(2+(b+1)//2),9+i%3,[b*(.63+.266*i),2.56+.22*i,.643-.046*i],[.42,.334,.239],7)
  for j in range([29,12,5][level]):
   x=rng.uniform(.52,1.69);z=rng.uniform(-.41,.46)
   y=3.73-.7*(x-1.04)**2-.54*z*z
   t.lump('chest',4+j%3,[x*b,y,z],[.238,.144,.193],5,.39)
   if level==0:
    t.pipe('chest',5+j%3,[(b*x,y,z),(b*(x+.12),y-.22,z+.062),(b*(x+.21),y-rng.uniform(.3,.88),z+.16)],[.051,.034,.002],3)
  t.tree('chest',b*1.19,3.53,-.07,.93 if b==1 else 1.34)
 t.tree('chest',-.782,3.69,.05,.7)
 # Wide iron shackle with two narrow bronze lips.
 for j in range(3):
  path=[]
  for a in np.linspace(0,2*pi,21):
   path.append((1.731+.423*cos(a),1.43+.218*sin(a)+.092*(j-1),.49+.359*sin(a)-.05*(j-1)))
  t.pipe('fore1',0 if j==1 else 1,path,[.102 if j==1 else .046]*len(path),7)
 for j in range(6):
  path=[]
  for a in np.linspace(0,2*pi,13):
   u=.099*sin(a)
   path.append((2.18+(u if j%2 else .026*cos(a)),1.38-.178*j+.152*cos(a),.49+(0 if j%2 else u)))
  t.pipe('chain',0 if j%2 else 8,path,[.035]*len(path),5-level)
 return t.result()

def sculpt(name):
 h=Hide(.018,[(-2.32,2.32),(-.08,4.3),(-1.42,1.87)])
 troll(h)
 p,n,f=h.surface()
 # Fracture across the grain, with the detail finer towards the face.
 def noise(p,rate,seed):
  return map_coordinates(np.random.default_rng(seed).normal(size=(48,48,48)),p.T*rate,order=1,mode='grid-wrap')
 detail=1-.84*fade(p[:,2],.79,1.17)
 p+=n*((.046*noise(p,3,22)+.018*noise(p,9,34)+.007*noise(p,19,41))*detail)[:,None]
 normal=np.zeros_like(p);a,b,c=p[f].transpose(1,0,2)
 for j in range(3):np.add.at(normal,f[:,j],np.cross(b-a,c-a))
 def paint(p,n,c):
  x,y,z=p.T;X=abs(x)
  fleck=noise(p,37,56);grain=noise(p,94,78)
  field=noise(p,2,5)+.56*noise(p,6,11)+.24*fleck+.13*grain
  c[:]=[118,103,91]
  moss=field+.91*n[:,1]+.4*y
  c[moss>1.34]=[88,100,48];c[moss>2.21]=[121,130,60]
  c[(moss>1.32)&(fleck>.82)]=[181,178,126]
  # Shadow between the eyes, the nostrils and the cut across the lower jaw.
  c[(z>1.16)&(abs(y-3.288)<.089)&(X<.4)&(X>.152)]=[39,32,22]
  c[(z>1.56)&(y<3.074)]=[43,32,22]
  c[(z>1.347)&(abs(y-2.88)<.038)]=[34,27,20]
  c[(X>.312)&(X<.44)&(y<3.07)&(y>2.9)&(z>1.42)]=[205,179,135]
  vein=np.sin(17*y+4*x+2*field)
  return c*(.94+.14*field+.16*fleck+.22*grain+.19*n[:,1]-.21*(vein>.94))[:,None]
 return p,unit(normal),f,dict(tall=1,bind=rig,dress=dress,tris=14400,crease=67,px=1024),paint
