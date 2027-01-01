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
  bone('eyes','head',(0,3.29,1.32))
  bone('cuff','fore1',(1.73,1.43,.49))
  bone('chain','fore1',(2.09,1.46,.48))
  for i in range(4):bone('plate'+str(i),'chest' if i>1 else 'fore'+str(2*i-1),(0,2,0))
 return J,up,np.maximum(0,np.array(w).T),list(J)

# A little atlas in the strip beside the far views. Share it between all
# the needles, hanging moss, stone faces, links and flecks in the eyes.
class Trim:
 def __init__(self,sheets,level,wet=False):
  self.l=level;self.p=[];self.n=[];self.t=[];self.f=[];self.b=[]
  self.rng=np.random.default_rng(564)
  sheet=sheets[0];w=sheet.shape[1];m=w//8
  palette=[[29,35,36],[134,104,66],[225,170,84],[255,236,145],
   [49,56,21],[87,96,40],[124,126,58],[179,171,112],
   [79,68,54],[99,87,77],[125,116,104],[153,146,121],
   [21,41,29],[37,66,40],[61,90,47],[100,119,61]]
  if wet:
   palette[4:8]=[[31,48,26],[45,64,35],[62,78,39],[90,100,63]]
   palette[13:]=[[25,45,32],[38,58,40],[56,74,43]]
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
   tip=o+d+[0,.4*r,0]
   self.pipe(bone,13+i%3,[o,o+d*.63,tip],[.021*h,.027*h,.002],3)
   if self.l<2:
    self.spray(bone,13+i%3,o+d*.66,[.13*h,.071*h,.13*h],8 if not self.l else 4)
 def spray(self,bone,c,o,size,count):
  # Fold each fan along its spine. Give the spray a back as well as a face.
  p=[];f=[]
  for i in range(count):
   a=i*2.4+self.rng.random()
   d=np.array([sin(a),self.rng.uniform(-1,.91),cos(a)])*size
   side=np.array([cos(a),self.rng.uniform(-.45,.54),-sin(a)])*size*.26
   j=len(p)
   p.extend([o-d*.17,o+.58*d+side,o+d*self.rng.uniform(.88,1.65),o+.51*d-side,o+.55*d+[0,size[1]*.27,0]])
   for k in range(4):f.append([j+k,j+(k+1)%4,j+4])
   p.extend(p[j:j+4])
   f.extend([[j+5,j+7,j+6],[j+5,j+8,j+7]])
  self.mesh(bone,c,p,f)
 def result(self):
  return np.array(self.p),np.array(self.n),np.array(self.t),np.array(self.f),self.b

def dress(sheets,level):
 t=Trim(sheets,level,True);rng=t.rng
 for b in [-1,1]:
  t.lump('head',0,[b*.251,3.29,1.25],[.134,.074,.082],7,.04)
  t.lump('eyes',3,[b*.237,3.29,1.322],[.069,.037,.026],6,.04)
  if not level:t.lump('eyes',0,[b*.234,3.29,1.347],[.011,.027,.005],5,.05)
  for j in range([12,6,2][level]):
   x=b*(.03+j*.034)
   end=[x*.75+.11*cos(j),2.13+.44*rng.random(),1.39+.09*sin(j)]
   t.pipe('head',4+j%4,[(x,2.77,1.38),(x+.057*sin(j),2.54,1.43),end],[.043,.021,.002],4)
   if not level:t.pipe('head',6,[(x,2.69,1.41),np.array(end)+[.05,.09,.03],np.array(end)+[.02,-.08,.04]],[.017,.009,.001],3)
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
  t.pipe('cuff',0 if j==1 else 1,path,[.102 if j==1 else .046]*len(path),7)
 for j in range(6):
  path=[]
  for a in np.linspace(0,2*pi,13):
   u=.099*sin(a)
   path.append((2.18+(u if j%2 else .026*cos(a)),1.38-.178*j+.152*cos(a),.49+(0 if j%2 else u)))
  t.pipe('chain',0 if j%2 else 8,path,[.035]*len(path),5-level)
 return t.result()

def parched(tone):
 # Only the moss goes to straw. Its little shadows harden in the sun.
 r,g,b=tone.transpose(2,0,1)
 cover=np.clip((g-r-1)/6,0,1)*np.clip((g-b-2)/7,0,1)
 # The little pines occupy the last three swatches of the trim.
 w=tone.shape[1]
 cover[w+3*w//16:,5*w//8:]=0
 straw=np.clip((g-59)*1.72+156,51,225)
 return tone*(1-cover[...,None])+np.stack([straw,.86*straw,.58*straw],-1)*cover[...,None]

def sculpt(name):
 if name!='quarrywarden':return shepherd(name)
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
  c[moss>1.12]=[43,66,32];c[moss>2.06]=[62,82,41]
  c[(moss>1.32)&(fleck>.97)]=[101,105,74]
  # Shadow between the eyes, the nostrils and the cut across the lower jaw.
  c[(z>1.16)&(abs(y-3.288)<.089)&(X<.4)&(X>.152)]=[39,32,22]
  c[(z>1.56)&(y<3.074)]=[43,32,22]
  c[(z>1.347)&(abs(y-2.88)<.038)]=[34,27,20]
  c[(X>.312)&(X<.44)&(y<3.07)&(y>2.9)&(z>1.42)]=[205,179,135]
  vein=np.sin(17*y+4*x+2*field)
  return c*(.94+.14*field+.16*fleck+.22*grain+.19*n[:,1]-.21*(vein>.94))[:,None]
 return p,unit(normal),f,dict(tall=1,bind=rig,dress=dress,dry=parched,tris=14400,crease=67,px=1024),paint

def shepherd(name):
 # Long divided buttresses. Each root forks before it meets the ground.
 small=name=='entling';birch=name=='birchent';cedar=name=='cedarent'
 h=Hide(.023 if small else .016,[(-2.46,2.46),(-.09,4.68),(-1.18,1.65)])
 o,s=h.oval,h.stem
 s([(0,1.54,-.1,.584),(-.08,2.24,.03,.472),(.04,2.95,0,.645),(-.08,3.91,-.13,.38),(.18,4.4,-.18,.16)],.095)
 o(0,3.17,.391,.56 if small else .466,.684,.498,.11)
 o(0,2.79,.569,.34,.28,.331,.039)
 o(0,2.94,.902,.273,.035,.117,-.018,.16)
 if not small:s([(0,3.41,.758,.095),(0,3.1,.997,.122),(0,3.01,1.013,.067)],.035)
 for b in [-1,1]:
  s([(.31*b,1.76,0,.37),(.572*b,1.19,.12,.293),(.598*b,.86,.2,.23),(.74*b,.42,-.041,.186),(.721*b,.164,.14,.257)],.083)
  for i in range(5):
   a=i*1.21-1.04
   s([(.68*b,.61,.04,.115),((.724+.16*sin(a))*b,.18,.113+.186*cos(a),.103),((.72+.389*sin(a))*b,.086,.18+.561*cos(a),.084),((.71+.534*sin(a))*b,.036,.21+.69*cos(a),.029)],.038)
  s([(.41*b,3.08,-.14,.384),(1.14*b,3,.022,.288),(1.42*b,2.56,-.12,.202),(1.54*b,2.19,.01,.218),(1.612*b,1.714,.243,.177),(1.76*b,1.29,.564,.127)],.076)
  o(1.74*b,1.108,.672,.219,.283,.163,.037)
  for j in range(4):
   x=1.59+j*.103;end=.53+.063*abs(j-1)
   s([(b*x,1.076,.721,.072),(b*(x+.047*j-.07),end+.17,.865-.035*j,.054),(b*(x+.085*j-.12),end,.749-.035*j,.035)],.014)
  s([(b*1.59,1.18,.71,.09),(b*1.39,1.1,.884,.059),(b*1.375,.958,.917,.022)],.018)
  for j in range(4):
   x=(.114+j*.108)*b
   s([(x*1.36,1.427,.313,.095),(x*.81,2.22,.434,.089),(x*2.27,3.04,.235,.136),(x*2.96,3.47,.003,.078),(x*3.76,3.74,-.034,.024)],.034)
  s([(.073*b,3.427,.859,.091),(.279*b,3.484,.82,.104),(.486*b,3.61,.554,.062),(.625*b,3.88,.397,.024)],.02)
  o(b*.224,3.33,.851,.13,.117 if small else .078,.098,-.022)
  s([(.24*b,3.159,.769,.082),(.393*b,3.27,.63,.089),(.44*b,3.65,.363,.058),(.69*b,4.32,.252,.033)],.015)
 h.field[:,h.axes[1]<0,:]=1
 p,n,f=h.surface()
 def noise(p,rate,seed):
  return map_coordinates(np.random.default_rng(seed).normal(size=(36,36,36)),p.T*rate,order=1,mode='grid-wrap')
 def grain(p):
  x,y,z=p.T
  return noise(p*[1,.18,1],14,51)+.54*noise(p*[1,.1,1],42,62)+noise(p,4,17)*.44
 p+=n*(grain(p)*(.009 if birch else .017))[:,None]
 normals=np.zeros_like(p);a,b,c=p[f].transpose(1,0,2)
 for j in range(3):np.add.at(normals,f[:,j],np.cross(b-a,c-a))
 def paint(p,n,c):
  x,y,z=p.T;X=abs(x)
  bark=grain(p);knot=noise(p,6,18);fleck=noise(p,67,13)
  c[:]=[193,179,151] if birch else [140,88,55] if cedar else [115,88,60]
  c[bark<-.75]*=.54
  if birch:c[noise(p*[.31,2,.27],19,45)+knot*.45>1.12]=[53,39,29]
  lichen=knot+fleck*.47+n[:,1]-.5*y
  c[lichen>.31]=[90,107,48];c[lichen>1.24]=[138,137,69]
  c[(z>.716)&(abs(y-3.317)<.11)&(X<.365)&(X>.102)]=[31,23,14]
  c[(z>.807)&(abs(y-2.946)<.04)]=[43,32,16]
  return c*(1+.25*bark+.12*knot+.12*fleck+.13*n[:,1])[:,None]
 def bind(p):
  J,up,w,names=rig(p,True)
  J['head'][2]=.41
  return J,up,w,names
 def crown(sheets,level):
  t=Trim(sheets,level);rng=t.rng
  for b in [-1,1]:
   t.lump('head',0,[b*.224,3.319,.811],[.148,.132 if small else .093,.086],7,.03)
   t.lump('head',2,[b*.215,3.322,.888],[.082,.081 if small else .045,.026],6,.02)
   t.lump('head',0,[b*.208,3.322,.909],[.028,.041 if small else .031,.012],5,.01)
   if not level:t.lump('head',3,[b*.21-.019,3.345,.921],[.012,.014,.007],4,.01)
   if not small:
    for j in range([18,8,3][level]):
     x=b*(.017+j*.018);r=rng.uniform(.18,.74)*(1.11-abs(x))
     tip=[x*.83+.088*sin(j*1.7),2.69-r,rng.uniform(.81,1.02)]
     bend=[x*.91-.044*sin(j),2.71-r*.53,rng.uniform(.91,1.01)]
     t.pipe('head',4+j%4,[(x,2.82,.82),(x+.022*sin(j),2.71,.92),bend,tip],[.029,.018,.011,.001],3)
     if not level:
      t.pipe('head',6+j%2,[bend,np.array(tip)+[.08*cos(j),.1,.05],np.array(tip)+[.093*cos(j),-.07,.09]],[.011,.007,.001],3)
   for j in range([11,6,3][level]):
    x=b*(.61+.061*j)
    t.lump('chest',4+j%3,[x,3.28-.08*abs(x),.02],[.144,.129,.245],5,.34)
   t.pipe('fore'+str(b),10,[(1.62*b,1.68,.21),(1.91*b,1.97,.23),(2.08*b,2.36,.12)],[.064,.044,.004],5)
  if not small:
   # Broken forks under the living crown, which comes from the forest.
   for i in range(6):
    a=i*2.4;d=np.array([sin(a),.08+.17*sin(i),cos(a)])
    o=np.array([.06,3.69+i*.108,-.14]);bend=o+d*.82
    end=bend+d*(.54+.4*cos(i*7))+[0,.14,0]
    bark=11 if birch else 8
    t.pipe('chest',bark,[o,bend,end,end+d*.12+[0,.17,0]],[.099,.049,.017,.003],5)
    t.pipe('chest',bark,[bend,bend+d*.2+[.08,.24,.06],bend+d*.32+[.09,.38,.12]],[.032,.015,.002],4)
   return t.result()
  # Entlings still carry a handful of small folded sprays.
  def trunk(v):return np.array([.23*sin(5*v),3.82+ .76*v,-.22-.23*v])
  t.pipe('chest',8,[trunk(j*.2) for j in range(6)],[.38,.278,.228,.157,.087,.013],9)
  count=9
  for i in range(count):
   v=i/count;a=i*2.399
   r= .92*(1-.82*v**3)*(.78+.28*rng.random())
   d=np.array([sin(a),0,cos(a)])
   o=trunk(v);tip=o+d*r+[0,r*.17,0]
   tip[1]=max(4.12,tip[1])
   mid=o*.52+tip*.48-[0,.19*r,0]
   t.pipe('chest',8,[o,mid,tip],[.12,.078,.017],5)
   for k in range([3,2,1][level]):
    u=1-k*.108
    to=tip*u+mid*(1-u)+np.array([cos(a),.46,-sin(a)])*(1 if k%2 else -1)*min(.49,k*.174)
    if k and not level:t.pipe('chest',8,[mid,to],[.038,.011],4)
    color=12+(i+k)%3
    size=.28*(.77+.25*rng.random())*(1.34 if level else 1)
    if level==2:t.lump('chest',color,to,np.array([.93,.36,.91])*size,5,.44)
    else:
     shape=np.array([.88,.34,.88])*size
     t.spray('chest',color,to,shape,5)
  return t.result()
 return p,unit(normals),f,dict(tall=.148 if small else 2.16,bind=bind,dress=crown,tris=3800 if small else 12300,px=512 if small else 1024),paint
