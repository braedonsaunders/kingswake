"""Hardware drawn by measurement: ship's wheel, bell, anchor, tackle block,
brazier, anvil and candle. A picture turned into a model is never quite round
or square, and these have to be. Each shape is lofted through rings of points,
laid out in one sheet, and painted from scanned iron, brass and wood with
bright worn edges, grime in the corners and shade where parts meet."""
import math
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage as nd
from remake import normals,unit
tau=2*math.pi
# Colour, colour of a worn edge, roughness, worn roughness, metal, scan, metres per scan, how much of the scan shows
STUFF={
 'iron':((58,54,51),(142,134,124),.62,.36,.8,'metal_plate_02',.5,.9),
 'steel':((112,108,102),(188,184,176),.44,.28,.9,'metal_plate_02',.35,.8),
 'brass':((170,124,56),(236,198,120),.4,.22,.9,'metal_plate_02',.4,.65),
 'oak':((128,88,54),(178,136,92),.68,.5,0,'rough_wood',.7,.9),
 'dark':((82,54,36),(140,98,62),.6,.42,0,'rough_wood',.7,.9),
 'wax':((226,206,164),(240,226,190),.42,.36,0,'white_rough_plaster',.6,.2),
 'coal':((26,22,20),(70,62,56),.9,.8,0,'rock_face_03',.4,1.),
 'glow':((255,150,58),(255,196,110),.9,.9,0,'rock_face_03',.4,.8),
 'char':((34,29,26),(96,84,74),.92,.8,0,'pine_bark',.28,1.1),'ash':((150,144,136),(176,170,160),.98,.95,0,'white_rough_plaster',.5,.7),
 'soot':((30,27,25),(60,54,48),.86,.7,.3,'metal_plate_02',.4,.8),
 'pewter':((146,146,142),(206,206,200),.36,.24,.85,'metal_plate_02',.45,.7),'gold':((226,168,58),(255,222,132),.32,.2,.9,'metal_plate_02',.3,.35),
 'glaze':((98,34,25),(146,78,54),.24,.34,0,'white_rough_plaster',.5,.22),'clay':((160,100,72),(194,140,110),.84,.74,0,'white_rough_plaster',.4,.34),
 'slip':((196,172,138),(150,98,68),.4,.6,0,'white_rough_plaster',.4,.3),'grit':((150,146,136),(184,180,168),.92,.86,0,'rock_face_03',.6,.7),
 'froth':((240,232,210),(250,246,232),.55,.5,0,'white_rough_plaster',.12,.5),'linen':((158,140,108),(186,170,138),.95,.9,0,'rough_linen',.3,.9),
 'ale':((92,48,16),(120,70,28),.12,.1,0,'white_rough_plaster',.5,.1),
 'rope':((176,146,98),(196,170,124),.92,.88,0,'~rope',.1458,1.),'cord':((150,124,84),(186,160,116),.92,.88,0,'~rope',.0365,1.),
 'net':((92,74,52),(126,104,76),.95,.9,0,'~net',.17,1.),'cork':((140,98,64),(176,136,96),.92,.88,0,'rock_face_03',.22,.55),
 'straw':((178,146,82),(222,196,130),.9,.84,0,'~straw',.3,1.),'stalk':((206,178,108),(228,204,142),.8,.76,0,'white_rough_plaster',.4,.2),'corn':((206,170,104),(232,204,146),.86,.8,0,'~corn',.12,1.),
 'wicker':((168,122,72),(202,160,106),.74,.6,0,'~weave',.144,1.),'heap':((214,158,56),(255,222,132),.34,.22,.9,'~coins',.13,1.),'leaf':((70,104,44),(112,142,72),.62,.6,0,'~leaf',.05,1.),'sage':((108,124,92),(142,154,122),.78,.7,0,'~leaf',.04,.8),'stem':((86,110,54),(120,138,84),.7,.7,0,'white_rough_plaster',.3,.2),'earth':((52,38,27),(76,58,42),.96,.95,0,'rock_face_03',.12,1.1),
 'crimson':((176,30,34),(206,70,62),.6,.6,0,'~petals',.045,1.),'rose':((206,112,120),(230,160,160),.6,.6,0,'~petals',.045,1.),'violet':((104,78,158),(146,122,190),.62,.6,0,'~petals',.04,1.),'mossy':((132,130,112),(166,162,144),.92,.86,0,'mossy_rock',.7,.9),'hide':((92,50,34),(150,98,66),.58,.42,0,'brown_leather',.32,.8),'page':((206,190,156),(224,210,180),.95,.9,0,'~page',.03,1.),'withy':((156,110,62),(196,152,98),.7,.56,0,'rough_wood',.5,.7),'grey':((132,116,94),(170,154,130),.78,.66,0,'rough_wood',.5,.8),
}
# Patterns nobody has scanned, drawn as heights over a square that wraps. Rows
# run along the part and columns round it: a rope of three strands laid once to
# a turn, two thicknesses of net, and willow over and under its stakes.
def field(n=1024):
 a=(np.arange(n)+.5)/n;return np.meshgrid(a,a,indexing='ij')
def rope():
 s,t=field();u=(3*(t+s))%1;h=np.sqrt(np.clip(1-(2*u-1)**2,0,1));yarn=np.cos(tau*(12*t-9*s+1.5*h));fuzz=nd.gaussian_filter(np.random.default_rng(1).standard_normal(s.shape),(3,1),mode='wrap')*2
 return h*.0105+yarn*.0006*h+fuzz*.0004,.42+.62*h**.7+.1*yarn*h+.05*fuzz
def net():
 s,t=field();k=4;rng=np.random.default_rng(2);h=np.zeros_like(s);lum=np.full_like(s,.26)
 for lift,shift,slack in ((.0,.37,.55),(.004,0,1.)):
  wob=lambda a,b:.018*np.sin(tau*(a+shift))+.014*np.sin(tau*(2*b+shift*3))
  for d in (s*k+t*k+shift+wob(s,t),s*k-t*k+shift*1.7+wob(t,s)):
   e=np.abs((d+.5)%1-.5)/k/math.sqrt(2)*.17;r=.0021;up=np.sqrt(np.clip(1-(e/r)**2,0,1));on=up>0;h=np.where(on,np.maximum(h,lift+up*r*1.6),h);lum=np.where(on&(h<=lift+up*r*1.6+1e-9),slack*(.55+.75*up),lum)
  a,b=(s*k+t*k+shift+wob(s,t)+.5)%1-.5,(s*k-t*k+shift*1.7+wob(t,s)+.5)%1-.5;q=np.hypot(a,b)/k*.17/math.sqrt(2);knot=np.sqrt(np.clip(1-(q/.0042)**2,0,1));h=np.where(knot>0,np.maximum(h,lift+knot*.0062),h);lum=np.where(knot>0,np.maximum(lum,slack*(.6+.8*knot)),lum)
 return h,lum
def weave():
 s,t=field();rows=18;stakes=6;j=np.floor(s*rows);v=s*rows-j;side=np.where(j%2==0,1.,-1.)*np.cos(math.pi*t*stakes);rod=np.sqrt(np.clip(1-(2*v-1)**2,0,1));tone=np.random.default_rng(3).uniform(.8,1.16,rows)[j.astype(int)%rows]
 h=rod*.0034+(side*.5+.5)*.0036*rod;stake=np.abs((t*stakes+.5)%1-.5);up=np.sqrt(np.clip(1-(stake/.13)**2,0,1))*.0052;lum=(.3+.72*rod**.8)*(.62+.42*(side*.5+.5))*tone*(1+.07*np.sin(tau*(t*31+j*.37)));lum=np.where(up>h,.7+.3*up/.0052,lum)
 return np.maximum(h,up),lum
def straw():
 """Stalks every way but mostly along the bale, one over another"""
 n=1024;rng=np.random.default_rng(11);h=np.zeros((n,n),np.float32);lum=np.full((n,n),.3,np.float32)
 for i in range(2600):
  a=rng.normal(0,.42);L=int(rng.uniform(90,260));t=np.arange(-L//2,L//2);y,x=rng.uniform(0,n,2);bend=rng.uniform(-.0009,.0009);cy=y+math.sin(a)*t+bend*t*t;cx=x+math.cos(a)*t;w=rng.uniform(2.6,5.2);tone=rng.uniform(.62,1.15);top=.0008+i/2600*.0052
  for o in np.arange(-w,w+.5,.8):
   u=math.sqrt(max(0,1-(o/w)**2));yy=((cy+o*math.cos(a)).astype(int))%n;xx=((cx-o*math.sin(a)).astype(int))%n;h[yy,xx]=top+u*.0022;lum[yy,xx]=tone*(.52+.5*u)
 return nd.gaussian_filter(h,.7,mode='wrap'),nd.gaussian_filter(lum,.6,mode='wrap')
def corn():
 n=1024;y,x=np.mgrid[0:n,0:n].astype(np.float32);h=np.zeros((n,n),np.float32);lum=np.full((n,n),.42,np.float32);rng=np.random.default_rng(12)
 for i in range(1900):
  cx,cy=rng.uniform(0,n,2);a=rng.uniform(0,math.pi);L,W=27,13;i0,j0=int(cy)-L,int(cx)-L;jj,ii=np.meshgrid(np.arange(j0,j0+2*L+1),np.arange(i0,i0+2*L+1));dx=jj-cx;dy=ii-cy;u=(dx*math.cos(a)+dy*math.sin(a))/L;v=(-dx*math.sin(a)+dy*math.cos(a))/W;d=u*u+v*v;on=d<1
  b=np.sqrt(np.clip(1-d,0,1));I,J=ii%n,jj%n;top=.0004+i/1900*.003;h[I[on],J[on]]=top+b[on]*.0024;lum[I[on],J[on]]=rng.uniform(.8,1.08)*(.5+.5*b[on])*(1-.3*np.exp(-(v[on]/.12)**2))
 return h,lum
def coins():
 n=1024;y,x=np.mgrid[0:n,0:n].astype(np.float32);h=np.zeros((n,n),np.float32);lum=np.full((n,n),.5,np.float32);rng=np.random.default_rng(6);r=.0145/.13*n
 for i in range(210):
  cx,cy=rng.uniform(0,n,2);dx=(x-cx+n/2)%n-n/2;dy=(y-cy+n/2)%n-n/2;d=np.hypot(dx,dy)/r;on=d<1
  if not on.any():continue
  a=rng.uniform(0,tau);tilt=rng.uniform(0,.0035);top=.0012+rng.uniform(0,.001)+h[on].mean()+(dx*math.cos(a)+dy*math.sin(a))/r*tilt+np.where(d>.84,.0007,0);up=on&(top>h);h=np.where(up,top,h);lum=np.where(up,1+.1*rng.normal()-.45*np.exp(-((d-.82)/.035)**2)+.3*(d>.88),lum)
 return h,lum
def leaf():
 s,t=field();v=np.abs((t*2+.25)%1-.5);side=np.abs(((s*5+v*1.6)%1)-.5);h=.0009*np.exp(-(v/.035)**2)*-1-.00045*np.exp(-(side/.07)**2);return h+.0003*np.cos(tau*t*2),1+.28*np.exp(-(v/.03)**2)+.12*np.exp(-(side/.06)**2)+.12*nd.gaussian_filter(np.random.default_rng(4).standard_normal(s.shape),9,mode='wrap')*9
def petals():
 n=1024;y,x=np.mgrid[0:n,0:n].astype(np.float32);h=np.zeros((n,n),np.float32);lum=np.full((n,n),.45,np.float32);rng=np.random.default_rng(7);r=n*.13
 for i in range(70):
  cx,cy=rng.uniform(0,n,2);dx=(x-cx+n/2)%n-n/2;dy=(y-cy+n/2)%n-n/2;a=np.arctan2(dy,dx)+rng.uniform(0,tau);d=np.hypot(dx,dy)/r;edge=.62+.38*np.abs(np.cos(a*2.5));on=d<edge;top=.001*i/70*3+.0022*(1-(d/edge)**2)+.0006*np.abs(np.cos(a*2.5));up=on;h=np.where(up,top,h);lum=np.where(up,(.62+.55*(d/edge)**1.2)*(.9+.2*rng.random())+.5*np.exp(-(d/.13)**2),lum)
 return h,lum
def page():
 s,t=field();rng=np.random.default_rng(9);a=np.repeat(rng.uniform(.72,1.12,128),8);a=nd.gaussian_filter1d(a,1.4,mode='wrap');return .00008*(a[:,None]-1)*8*np.ones_like(t),a[:,None]*np.ones_like(t)
DRAWN={'~page':(page,.03),'~leaf':(leaf,.05),'~petals':(petals,.045),'~coins':(coins,.13),'~rope':(rope,.1458),'~net':(net,.17),'~weave':(weave,.144),'~straw':(straw,.3),'~corn':(corn,.12)}
scans={}
def scan(folder,name):
 if name in DRAWN and name not in scans:
  make,unit_=DRAWN[name];h,lum=make();n=len(h);step=unit_/n;h=nd.gaussian_filter(h,1.2,mode='wrap')
  dt=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*step);ds=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*step);g=nd.gaussian_filter(lum,.8,mode='wrap').astype(np.float32)
  scans[name]=(g/g.mean(),np.ones((n,n,3),np.float32),unit(np.dstack([-dt,ds,np.ones_like(h)])).astype(np.float32))
 if name not in scans:
  d=Path(folder)/name
  c=np.asarray(Image.open(d/'Diffuse.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(np.float32)/255
  g=c@np.array([.3,.59,.11],np.float32);n=np.asarray(Image.open(d/'nor_gl.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(np.float32)/127.5-1
  scans[name]=((g/g.mean()),c/np.maximum(g[...,None],.02),n)
 return scans[name]
def noise(shape,cell,rng):
 """Smooth noise of unit spread with features about cell pixels wide."""
 a=nd.gaussian_filter(rng.standard_normal(shape).astype(np.float32),cell,mode='wrap');a=a-a.mean();return a/max(1e-6,a.std())

def even(path,length):
 """The same path in equal steps, and how many of them make up a length"""
 at=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))];per=max(2,round(length/(at[-1]/(len(path)-1))));step=length/per;n=max(1,round(at[-1]/step))
 return np.stack([np.interp(np.linspace(0,at[-1],n+1),at,path[:,z]) for z in range(3)],1),per
class Forge:
 def __init__(self,folder,seed=3):self.folder=folder;self.charts=[];self.rng=np.random.default_rng(seed);self.m=np.eye(4)
 def at(self,m):
  """Everything after this is placed by a 4 x 4 matrix."""
  self.m=np.asarray(m,float);return self
 def loft(self,rings,stuff,caps=(True,True),crease=38,grain=0,density=1.,shut=True,fix=True,ribs=True,tile=0,unit=0):
  """rings: M loops of S points, counter-clockwise seen from their far end"""
  P=np.asarray(rings,float)
  if fix:
   # Whichever way round the loops were given, the outside faces out.
   a,b,c,d=P[:-1],np.roll(P[:-1],-1,1),np.roll(P[1:],-1,1),P[1:];vol=(np.cross(b,c)*a).sum()+(np.cross(c,d)*a).sum()
   for ring,way in ((P[0],-1),(P[-1],1)):m=ring.mean(0);vol+=way*(np.cross(ring,np.roll(ring,-1,0))*m).sum()
   if vol<0:P=P[:,::-1]
  if shut:P=np.concatenate([P,P[:,:1]],1)
  P=P@self.m[:3,:3].T+self.m[:3,3]
  self.charts.append(dict(p=P[:tile+1] if tile else P,whole=P,tile=tile,unit=unit,stuff=stuff,crease=crease,grain=grain,density=density,shut=shut,ribs=ribs))
  for end,(ring,on) in enumerate(zip((P[0],P[-1]),caps)):
   if not on:continue
   loop=ring[:-1] if shut else ring;c=loop.mean(0)
   # A cap is a loft from its rim to a point.
   a=np.stack([ring,c+(ring-c)*.02]) if end else np.stack([c+(ring-c)*.02,ring])
   self.charts.append(dict(p=a,stuff=stuff,crease=crease,grain=grain,density=density,shut=shut,cap=True))
 def lathe(self,profile,stuff,n=24,axis=((0,0,0),(0,1,0)),caps=(True,True),**k):
  """profile: (radius, distance along the axis) from foot to top"""
  o,d=np.array(axis[0],float),unit(np.array(axis[1],float));x=unit(np.cross(d,[0,0,1] if abs(d[2])<.9 else [1,0,0]));y=np.cross(d,x)
  a=np.arange(n)*tau/n;ring=np.cos(a)[:,None]*x+np.sin(a)[:,None]*y
  self.loft([o+d*h+ring*max(r,1e-4) for r,h in profile],stuff,(caps[0] and profile[0][0]>.001,caps[1] and profile[-1][0]>.001),fix=False,ribs=False,**k)
 def sweep(self,path,size,stuff,n=10,square=0,up=(0,1,0),caps=(True,True),closed=False,lay=0,**k):
  """size: radius, (width, height) or a function of 0 to 1 giving either.
  lay: a rope whose strands go round to match its girth, painted once for so
  many girths of its length and repeated from there on."""
  path=np.asarray(path,float)
  if lay:
   if closed:path=np.vstack([path,path[:1]]);closed=False;caps=(False,False)
   girth=2*n*size*math.sin(math.pi/n);path,k['tile']=even(path,lay*girth);k['unit']=girth
  m=len(path);res=[];c=np.array(up,float)
  for i in range(m):
   t=path[(i+1)%m if closed else min(m-1,i+1)]-path[i-1 if closed or i else 0];t=unit(t);c=unit(c-t*(c@t));s=np.cross(t,c)
   q=size(i/(m-1)) if callable(size) else size;w,h=(q if hasattr(q,'__len__') else (q*2,q*2))
   if square:
    # A bar with its corners rounded by 'square' of its thickness.
    r=min(w,h)*square;ring=[]
    for sx,sy,a0 in ((1,1,0),(-1,1,.25),(-1,-1,.5),(1,-1,.75)):
     for j in range(2):a=(a0+.25*j)*tau;ring.append((sx*(w/2-r)+math.cos(a)*r,sy*(h/2-r)+math.sin(a)*r))
   else:ring=[(math.cos(j*tau/n)*w/2,math.sin(j*tau/n)*h/2) for j in range(n)]
   res.append([path[i]+s*x+c*y for x,y in ring])
  if closed:res.append(res[0]);caps=(False,False)
  self.loft(res,stuff,caps,ribs=square>0,**k)
 def block(self,low,high,stuff,edge=.004,**k):
  """A box with softened edges, standing on y"""
  (x,y,z),(X,Y,Z)=low,high;e=edge
  def ring(h,i):return [(X-i,h,z+i+e),(X-i-e,h,z+i),(x+i+e,h,z+i),(x+i,h,z+i+e),(x+i,h,Z-i-e),(x+i+e,h,Z-i),(X-i-e,h,Z-i),(X-i,h,Z-i-e)][::-1]
  self.loft([ring(y,e),ring(y+e,0),ring(Y-e,0),ring(Y,e)][::1],stuff,**k)
 def finish(self,px,split=()):
  """[(v,n,uv,k)] and the materials to go with them. Charts made of anything
  in split get a sheet of their own, for parts that shine."""
  res=[];mats=[];cloud=[]
  for c in self.charts:
   p=c.get('whole',c['p']);s=max(2,int(max(np.ptp(p.reshape(-1,3),0).max()/.012,2)));m=nd.zoom(p,(min(40,max(2,s))/p.shape[0],min(40,max(8,s))/p.shape[1],1),order=1);cloud.append(m.reshape(-1,3))
  cloud=np.vstack(cloud);cloud=cloud[np.unique(np.round(cloud/.004).astype(int),axis=0,return_index=True)[1]];tree=cKDTree(cloud);reach=.35*np.ptp(cloud,0).max()**.5*.3
  for shiny in ((False,True) if split else (False,)):
   charts=[c for c in self.charts if (c['stuff'] in split)==shiny]
   if charts:g,m=self.sheet(charts,px//(4 if shiny else 1),tree,cloud,reach);m['name']='glow' if shiny else 'body';res.append(g);mats.append(m)
  return res,mats
 def sheet(self,charts,px,tree,cloud,reach):
  for c in charts:
   p=c['p'];down=np.linalg.norm(np.diff(p,axis=0),axis=2).mean(1);over=np.linalg.norm(np.diff(p,axis=1),axis=2)
   c['s']=np.r_[0,np.cumsum(down)];c['t']=np.r_[0,np.cumsum(over.max(0))];c['w']=max(c['t'][-1],1e-3)*c['density'];c['h']=max(c['s'][-1],1e-3)*c['density']
   # Long charts lie along the sheet.
   c['turn']=c['h']>c['w']
  def lay(scale):
   x=y=shelf=0
   for c in sorted(charts,key=lambda c:-min(c['w'],c['h'])):
    w,h=(c['h'],c['w']) if c['turn'] else (c['w'],c['h']);w=min(px-4,max(4,math.ceil(w*scale)));h=min(px-4,max(4,math.ceil(h*scale)))
    if x+w+4>px:x=0;y+=shelf;shelf=0
    if y+h+4>px:return False
    c['box']=(x+2,y+2,w,h);x+=w+4;shelf=max(shelf,h+4)
   return True
  lo,hi=1.,px/1e-3
  for _ in range(40):
   mid=math.sqrt(lo*hi);lo,hi=(mid,hi) if lay(mid) else (lo,mid)
  assert lay(lo),'no room'
  C=np.zeros((px,px,3),np.float32);R=np.full((px,px),.7,np.float32);M=np.zeros((px,px),np.float32);O=np.ones((px,px),np.float32);N=np.zeros((px,px,3),np.float32);N[...,2]=1;done=np.zeros((px,px),bool)
  V,NN,UV,K=[],[],[],[];base=0
  for c in charts:
   p=c.get('whole',c['p']);m,s=p.shape[:2];x,y,w,h=c['box'];ids=np.arange(m*s).reshape(m,s);weld=ids.copy()
   if c['shut']:weld[:,-1]=weld[:,0]
   q=np.stack([ids[:-1,:-1],ids[:-1,1:],ids[1:,1:],ids[1:,:-1]],-1).reshape(-1,4);k=np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]]);v=p.reshape(-1,3);row=np.tile(np.repeat(np.arange(m-1),s-1),2)
   area=np.linalg.norm(np.cross(v[k[:,1]]-v[k[:,0]],v[k[:,2]]-v[k[:,0]]),axis=1);k,row=k[area>1e-12],row[area>1e-12]
   n=normals(v,weld.ravel()[k],c['crease'])
   ss=c['s']/max(c['s'][-1],1e-9);tt=c['t']/max(c['t'][-1],1e-9);T=tt[k%s];ring=k//s
   if c.get('tile'):per=c['tile'];ring=ring-(row//per*per)[:,None]
   S=ss[ring];uv=(np.stack([x+S*(w-1)+.5,y+T*(h-1)+.5],-1) if c['turn'] else np.stack([x+T*(w-1)+.5,y+S*(h-1)+.5],-1)).reshape(-1,2)/px
   key=np.concatenate([k.reshape(-1,1),np.round(n.reshape(-1,3)*400).astype(int),np.round(uv*px*8).astype(int)],1);_,first,back=np.unique(key,axis=0,return_index=True,return_inverse=True)
   V.append(v[k.ravel()[first]]);NN.append(n.reshape(-1,3)[first]);UV.append(uv[first]);K.append(back.reshape(-1,3)+base);base+=len(first)
   self.paint(c,c['p'],(C,R,M,O,N,done),tree,cloud,reach)
  # Bleed past the edge of each chart.
  near=nd.distance_transform_edt(~done,return_distances=False,return_indices=True);C,R,M,O,N=(a[near[0],near[1]] for a in (C,R,M,O,N))
  im=lambda a:Image.fromarray((a.clip(0,1)*255+.5).astype(np.uint8))
  return (np.vstack(V),np.vstack(NN),np.vstack(UV),np.vstack(K)),dict(colour=im(C),normal=im(unit(N)*.5+.5),orm=im(np.dstack([O,R,M])),factor=(1,1,1),rough=1,metal=1,occluded=True)
 def paint(self,c,p,sheets,tree,cloud,reach):
  C,R,M,O,N,done=sheets;x,y,w,h=c['box'];tone,worn,rough,shine,metal,name,unit_,show=STUFF[c['stuff']];unit_=c.get('unit') or unit_;rng=self.rng
  A,B=(w,h) if c['turn'] else (h,w);s=np.linspace(0,c['s'][-1],A);t=np.linspace(0,c['t'][-1],B);m,n=p.shape[:2]
  def lerp(vals,at,x):
   i=np.clip(np.searchsorted(at,x,side='right')-1,0,len(at)-2);f=((x-at[i])/np.maximum(at[i+1]-at[i],1e-9)).clip(0,1);return i,f
  i,f=lerp(None,c['s'],s);j,g=lerp(None,c['t'],t);f=f[:,None,None];g=g[None,:,None]
  P=(p[i][:,j]*(1-g)+p[i][:,j+1]*g)*(1-f)+(p[i+1][:,j]*(1-g)+p[i+1][:,j+1]*g)*f
  F=unit(np.cross(p[:-1,1:]-p[:-1,:-1],p[1:,:-1]-p[:-1,:-1])+np.cross(p[1:,:-1]-p[1:,1:],p[:-1,1:]-p[1:,1:]));mid=(p[:-1,:-1]+p[1:,1:]+p[:-1,1:]+p[1:,:-1])/4
  # How sharply the surface turns at every ring and every rib: + sticks out.
  edge=np.zeros((A,B),np.float32);dirt=np.zeros((A,B),np.float32);ragged=.6+.5*noise((A,B),3,rng)+.3*noise((A,B),11,rng)
  def mark(sharp,d,axis):
   out=np.clip(sharp,0,1.2);inn=np.clip(-sharp,0,1.2);wide=.0022*(1+.7*ragged)
   return out*np.exp(-(d/np.maximum(wide,.0006))**2),inn*np.exp(-d/.011)
  if not c.get('cap'):
   for r in range(1,m-1):
    a=np.arccos(np.clip((F[r-1]*F[r]).sum(1),-1,1))*np.sign(-(F[r-1]*(mid[r]-mid[r-1])).sum(1));e,q=mark((a-.28)[j][None],np.abs(s-c['s'][r])[:,None],0);edge=np.maximum(edge,e);dirt=np.maximum(dirt,q)
   for r in range(0 if c['shut'] else 1,n-1 if c['ribs'] else 0):
    a=np.arccos(np.clip((F[:,r-1]*F[:,r]).sum(1),-1,1))*np.sign(-(F[:,r-1]*(mid[:,r]-mid[:,r-1])).sum(1))
    if np.abs(a).max()<.45:continue
    for at in ((c['t'][r],c['t'][-1]) if r==0 else (c['t'][r],)):e,q=mark((a-.28)[i][:,None],np.abs(t-at)[None],1);edge=np.maximum(edge,e);dirt=np.maximum(dirt,q)
  else:edge=np.exp(-((s if np.ptp(p[0],0).max()>np.ptp(p[-1],0).max() else s[-1]-s)[:,None]/np.maximum(.0022*(1+.7*ragged),.0006))**2)*np.ones((A,B),np.float32)
  # Shade from whatever else is close by.
  Fi=F[i.clip(0,len(F)-1)][:,j.clip(0,F.shape[1]-1)];step=max(1,int(max(A,B)/160));small=P[::step,::step].reshape(-1,3);sn=Fi[::step,::step].reshape(-1,3)
  d,k=tree.query(small,48,distance_upper_bound=reach);ok=np.isfinite(d);v=np.where(ok[...,None],cloud[np.minimum(k,len(cloud)-1)]-small[:,None],0.);cosine=(v*sn[:,None]).sum(2)/np.maximum(d,1e-6)
  block=(np.where(ok&(d>.002),np.clip(cosine-.12,0,1)*(1-np.minimum(d,reach)/reach),0)).sum(1)/14;ao=np.exp(-2.2*block).reshape(P[::step,::step].shape[:2]).astype(np.float32);ao=nd.gaussian_filter(nd.zoom(ao,(A/ao.shape[0],B/ao.shape[1]),order=1,mode='nearest'),step*.8)[:A,:B]
  if ao.shape!=(A,B):ao=np.pad(ao,((0,A-ao.shape[0]),(0,B-ao.shape[1])),mode='edge')
  # The scan, laid in metres with its grain along the part.
  lum,tint,bump=scan(self.folder,name);o=rng.random(2)*1024;a=(s/unit_*1024+o[0])[:,None];b=(t/unit_*1024+o[1])[None]
  along,across=(a,b) if not c['grain'] else (b,a)
  at=(np.broadcast_to(along,(A,B)),np.broadcast_to(across,(A,B))) if name!='rough_wood' else (np.broadcast_to(across,(A,B)),np.broadcast_to(along,(A,B)))
  if c.get('cap'):
   # Ends are sawn flat across, whichever way their rim runs.
   q=p.reshape(-1,3)-p.mean((0,1));axis=np.linalg.svd(q,full_matrices=False)[2];flat=P-p.mean((0,1));at=tuple((flat@axis[z])/unit_*1024+o[z] for z in ((1,0) if name=='rough_wood' else (0,1)))
  # Neither end of a scan may show, so it wraps.
  pick=lambda im:nd.map_coordinates(im,at,order=1,mode='grid-wrap')
  L=1+(pick(lum)-1)*show;Tn=np.stack([pick(tint[...,z]) for z in range(3)],-1);Tn=1+(Tn/np.maximum(Tn.mean((0,1)),.01)-1)*.5
  wear=np.clip(edge*1.25*(.35+.65*np.clip(ragged,0,1.6)),0,1);grime=np.clip(dirt*(.7+.4*ragged)+(1-ao)*.55,0,.9)*(.22 if c['stuff'] in ('wax','froth') else 1)
  col=np.array(tone,np.float32)/255*L[...,None]*Tn*(1+.07*noise((A,B),23,rng)[...,None])
  col=col*(1-wear[...,None])+np.array(worn,np.float32)/255*(.86+.14*L[...,None])*wear[...,None]
  if c['stuff']=='glow':
   # A live coal: black crust, red heat, yellow in the cracks.
   heat=(.5+.3*noise((A,B),5,rng)+.22*noise((A,B),1.6,rng)).clip(0,1)[...,None];col=np.where(heat<.5,np.array((.09,.012,.004))*(1-heat*2)+np.array((.95,.2,.03))*heat*2,np.array((.95,.2,.03))*(2-heat*2)+np.array((1.,.66,.24))*(heat*2-1))
  else:col=col*(1-.72*grime[...,None])+np.array((26,20,14),np.float32)/255*.3*grime[...,None]
  ro=np.clip(rough+(1-L)*.18-wear*(rough-shine)+grime*.3+.03*noise((A,B),6,rng),.12,1);nm=np.stack([pick(bump[...,z]) for z in range(3)],-1)*np.array([.7*show,.7*show,1])
  if c['turn']:put=lambda a:np.swapaxes(a,0,1);nm=nm[...,[1,0,2]]*((-1,-1,1) if name in DRAWN else (1,1,1)) if name=='rough_wood' or name in DRAWN else nm
  else:put=lambda a:a
  sl=(slice(y,y+h),slice(x,x+w));C[sl]=put(col);R[sl]=put(ro);M[sl]=put(np.full((A,B),metal,np.float32)*(1-.5*grime));O[sl]=put(.35+.65*ao);N[sl]=put(nm);done[sl]=True

def spin(a,axis='y',at=(0,0,0)):
 c,s=math.cos(a),math.sin(a);m=np.eye(4);m[:3,:3]={'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]],'x':[[1,0,0],[0,c,-s],[0,s,c]]}[axis];m[:3,3]=at;return m
def arc(r,a,b,n,at=(0,0,0),plane='xy'):
 i,j={'xy':(0,1),'xz':(0,2),'zy':(2,1)}[plane];res=np.tile(np.array(at,float),(n,1));t=np.linspace(a,b,n);res[:,i]+=r*np.cos(t);res[:,j]+=r*np.sin(t);return res

def helm(f):
 """Eight turned spokes in a felloe rim bound with brass, facing +z, 1.16 m across."""
 y=.58
 for side in (-1,1):f.sweep(arc(.365,0,tau,37)[:-1]+[0,y,side*.0195],(.017,.012),'brass',square=.3,up=(0,0,1),closed=True,density=.8)
 f.sweep(arc(.365,0,tau,49)[:-1]+[0,y,0],(.044,.082),'oak',square=.22,up=(1,0,0),closed=True)
 f.sweep(arc(.17,0,tau,33)[:-1]+[0,y,0],(.036,.05),'oak',square=.25,up=(1,0,0),closed=True)
 for i in range(8):
  f.at(spin(i*tau/8,'z',(0,y,0)))
  f.lathe([(.017,.07),(.02,.1),(.015,.125),(.02,.15),(.02,.19),(.013,.205),(.019,.225),(.0145,.28),(.0185,.325),(.0185,.405),(.012,.418),(.0165,.43),(.0205,.465),(.0215,.5),(.0175,.54),(.021,.557),(.018,.573),(.006,.58)],'oak' if i else 'dark',12,((0,0,0),(0,1,0)),crease=50)
  # The king spoke is whipped so that a hand finds it in the dark.
  if not i:f.lathe([(.0215,.45),(.0235,.455),(.0235,.505),(.0215,.51)],'brass',12)
  f.at(spin((i+.5)*tau/8,'z',(0,y,0)));f.lathe([(.006,.0),(.006,.004),(.002,.006)],'brass',8,((0,.365,.0245),(0,0,1)));f.lathe([(.006,.0),(.006,.004),(.002,.006)],'brass',8,((0,.365,-.0245),(0,0,-1)))
 f.at(np.eye(4))
 f.lathe([(.05,-.062),(.074,-.05),(.082,-.03),(.082,.03),(.074,.05),(.05,.062)],'oak',28,((0,y,0),(0,0,1)))
 for s in (-1,1):f.lathe([(.056,.058),(.056,.066),(.05,.07),(.03,.071),(.026,.082),(.014,.09),(.002,.092)],'brass',24,((0,y,0),(0,0,s)))
def bell(f):
 """A ship's bell with a turned bead and lip, its clapper, and a lanyard ring."""
 f.lathe([(.158,0),(.164,.006),(.163,.016),(.15,.034),(.136,.062),(.128,.066),(.127,.074),(.118,.078),(.107,.13),(.1,.19),(.094,.226),(.095,.232),(.094,.24),(.084,.262),(.06,.284),(.034,.294),(.03,.3)],'brass',40,caps=(False,True),crease=32)
 f.lathe([(.03,.288),(.056,.276),(.08,.252),(.088,.226),(.094,.19),(.101,.13),(.112,.078),(.13,.046),(.15,.012),(.158,0)],'soot',32,caps=(True,False))
 f.lathe([(.03,.296),(.033,.302),(.03,.31),(.018,.314)],'brass',20);f.sweep(arc(.03,-.5,math.pi+.5,17,(0,.342,0)),.0105,'brass',10,up=(0,0,1))
 f.lathe([(.007,.03),(.007,.27)],'iron',8);f.lathe([(.004,-.03),(.02,-.026),(.03,-.008),(.028,.012),(.014,.03),(.008,.036)],'iron',16)
def anchor(f):
 """An admiralty anchor: iron shank and arms, oak stock hooped with iron, 1.7 m"""
 f.sweep([(0,.14,0),(0,.5,0),(0,1.3,0),(0,1.56,0)],lambda t:(.1-.028*t,.082-.02*t),'iron',square=.24,up=(0,0,1))
 r=.62;a=np.linspace(math.radians(200),math.radians(340),25);path=np.stack([r*np.cos(a),.72+r*np.sin(a),0*a],1);path[:,1]-=path[:,1].min()-.075
 f.sweep(path,lambda t:(.11-.062*abs(2*t-1)**1.4,.1-.045*abs(2*t-1)),'iron',square=.24,up=(0,0,1))
 for s in (-1,1):
  # The palm is a spade blade facing the shank, its bill running past it.
  e=path[0 if s<0 else -1];q=path[2 if s<0 else -3];d=unit(e-q);inn=np.array([-d[1]*s,d[0]*s,0])*-1
  if inn[1]<0:inn=-inn
  shape=[(-.17,.004),(-.15,.075),(-.06,.125),(.03,.092),(.1,.035),(.135,.004)]
  loop=[(u,w) for u,w in shape]+[(u,-w) for u,w in shape[::-1]];mid=e-d*.045+inn*.032
  if s<0:loop=loop[::-1]
  f.loft([[mid+d*u*k+np.array([0,0,w*k])+inn*h for u,w in loop] for k,h in ((.94,-.009),(1,-.003),(1,.005),(.94,.012))],'iron',crease=30)
  f.sweep([e-d*.02,e+d*.05,e+d*.1],lambda t:(.05-.034*t,.05-.034*t),'iron',square=.25,up=(0,0,1))
 # Stock across the ship, square to the arms.
 for s in (-1,1):f.sweep([(0,1.4,s*z) for z in ((.0,.18,.42,.66) if s>0 else (0,.18,.42,.66))],lambda t:(.128-.052*t,.136-.056*t),'dark',square=.16,caps=(False,True))
 for z in (-.5,-.24,-.075,.075,.24,.5):w=.128-.079*abs(z)+.006;f.sweep([(0,1.4,z-.017),(0,1.4,z+.017)],(w,w+.008),'iron',square=.14)
 f.lathe([(.034,-.058),(.034,.058)],'iron',14,((0,1.5,0),(1,0,0)));f.sweep(arc(.1,0,tau,33,(0,1.585,0),'zy')[:-1],.016,'iron',10,up=(1,0,0),closed=True)
def tackle(f):
 """A double block: ash cheeks, iron strap, two sheaves and a becket, .34 m"""
 def cheek(z0,z1):
  a=np.arange(28)*tau/28;w=.078*np.cos(a)*(1+.07*np.sin(a));h=.112*np.sin(a)
  f.loft([[(x*k,.15+y_*k,z) for x,y_ in zip(w,h)] for k,z in ((.93,z0),(.985,z0+.004),(1,z0+.01),(1,z1-.01),(.985,z1-.004),(.93,z1))],'oak',crease=40)
 for z0,z1 in ((-.066,-.043),(-.0115,.0115),(.043,.066)):cheek(z0,z1)
 for z in (-.027,.027):f.lathe([(.05,-.013),(.056,-.012),(.049,-.004),(.049,.004),(.056,.012),(.05,.013)],'brass',24,((0,.15,z),(0,0,1)))
 f.lathe([(.013,-.074),(.013,.074)],'steel',12,((0,.15,0),(0,0,1)))
 for s in (-1,1):f.sweep([(0,.035,s*.069),(0,.15,s*.0705),(0,.262,s*.069),(0,.278,s*.05)],(.03,.006),'iron',square=.25,up=(0,0,s))
 f.sweep([(0,.278,-.054),(0,.281,0),(0,.278,.054)],(.03,.008),'iron',square=.25);f.sweep([(0,.036,-.072),(0,.031,0),(0,.036,.072)],(.03,.008),'iron',square=.25)
 f.lathe([(.011,.276),(.011,.3)],'iron',10);f.sweep(arc(.026,-1.35,math.pi+1.0,21,(0,.326,0)),lambda t:.0095-.0035*t,'iron',9,up=(0,0,1));f.sweep(arc(.017,0,tau,21,(0,.016,0))[:-1],.0055,'iron',8,up=(0,0,1),closed=True)
def brazier(f):
 """An iron basket of coals on three feet, 1.05 m to its rim"""
 for y,r,w in ((1.02,.31,.032),(.86,.276,.02),(.66,.2,.026)):f.sweep(arc(r,0,tau,41,(0,y,0),'xz')[:-1],(w,.009),'iron',square=.3,up=(1,0,0),closed=True)
 for i in range(16):
  f.at(spin(i*tau/16));f.sweep([(.2,.65,0),(.247,.76,0),(.28,.87,0),(.309,1.0,0),(.327,1.06,0),(.345,1.085,0)],(.02,.008),'iron',square=.3,up=(1,0,0))
 f.at(np.eye(4));f.lathe([(.02,.6),(.13,.61),(.196,.648),(.2,.668),(.18,.662),(.02,.63)],'soot',28,caps=(False,False))
 f.lathe([(.034,.47),(.04,.5),(.03,.53),(.05,.58),(.07,.606)],'iron',16);f.lathe([(.002,.285),(.018,.292),(.027,.312),(.018,.332),(.024,.345),(.024,.48)],'iron',14);f.lathe([(.026,.395),(.04,.402),(.04,.43),(.026,.437)],'iron',16)
 for i in range(3):
  f.at(spin(i*tau/3+.5));f.sweep([(.012,.42,0),(.05,.34,0),(.14,.22,0),(.25,.09,0),(.31,.025,0),(.355,.014,0),(.385,.03,0)],(.036,.02),'iron',square=.25,up=(1,1,0));f.lathe([(.024,0),(.03,.006),(.024,.016)],'iron',12,((.335,0,0),(0,1,0)))
 rng=np.random.default_rng(4)
 # Coals: lumps heaped in the basket, the ones below still bright.
 for i in range(46):
  a=i*2.399;h=rng.random();r=.225*math.sqrt((i%23+.5)/23);y=.79+.085*(i>22)+.1*(1-(r/.23)**2)*(i>22)+.02*h
  dirs=unit(rng.standard_normal(3));m=spin(a);m[:3,3]=(math.cos(a)*r,y,math.sin(a)*r);f.at(m);k=.044+.02*rng.random();lump=lambda z,s:[(math.cos(q)*k*s*(1+.25*math.sin(3*q+i)),z*k,math.sin(q)*k*s*(1+.22*math.cos(2*q+i*2))) for q in -np.arange(7)*tau/7]
  f.loft([lump(-.8,.4),lump(-.25,1),lump(.35,.92),lump(.8,.42)],'glow' if i<23 or i%4==0 else 'coal',crease=20,density=.7)
 f.at(np.eye(4))
def anvil(f):
 """A London-pattern anvil on an elm stump hooped with iron, .82 m high"""
 f.lathe([(.27,0),(.278,.02),(.262,.2),(.255,.4),(.258,.485),(.248,.5)],'dark',26,crease=45);
 for y in (.09,.4):f.lathe([(.27 if y<.2 else .262,y),(.275 if y<.2 else .266,y+.004),(.272 if y<.2 else .265,y+.034),(.266 if y<.2 else .26,y+.038)],'iron',28)
 y=.5
 def plan(h,l,r,w,cut=.0):
  # An eight-sided plan: l and r along x, w across z
  c=min(w,.03)*.4;return [(x,y+h,z) for x,z in ((r,-w+c),(r,w-c),(r-c,w),(l+c,w),(l,w-c),(l,-w+c),(l+c,-w),(r-c,-w))][::-1]
 f.loft([plan(0,-.165,.165,.092),plan(.006,-.17,.17,.097),plan(.036,-.17,.17,.095),plan(.05,-.15,.15,.08),plan(.085,-.1,.105,.055),plan(.13,-.084,.088,.048),plan(.165,-.09,.1,.052),plan(.2,-.13,.17,.06),plan(.222,-.16,.215,.062)],'iron',crease=30)
 f.loft([plan(.222,-.16,.215,.062),plan(.262,-.16,.215,.062),plan(.272,-.157,.212,.06)],'steel',crease=30)
 # Heel to the right, step and horn to the left.
 f.sweep([(-.155,y+.225,0),(-.205,y+.226,0)],(.104,.05),'iron',square=.12)
 f.sweep([(-.2,y+.222,0),(-.26,y+.224,0),(-.33,y+.232,0),(-.4,y+.246,0),(-.45,y+.258,0),(-.475,y+.264,0)],lambda t:(.102*(1-t**1.7)+.012,.074*(1-t**1.5)+.01),'steel',16)
 f.block((.165,y+.2725,-.011),(.187,y+.2732,.011),'soot',edge=.0002);f.lathe([(.006,0),(.006,.0008)],'soot',10,((.15,y+.2725,.026),(0,1,0)))
def candle(f):
 """A stub of beeswax in a turned brass chamberstick"""
 f.lathe([(.05,0),(.062,.002),(.066,.008),(.063,.011),(.05,.007),(.02,.008),(.015,.012),(.012,.02),(.016,.026),(.0175,.032),(.0175,.05),(.021,.052),(.0205,.056),(.0145,.0555)],'brass',28,crease=34)
 f.sweep(arc(.0175,-2.2,2.2,17,(.077,.0125,0)),(.007,.0028),'brass',square=.3)
 rng=np.random.default_rng(2);a=np.arange(18)*tau/18;ring=lambda r,h,k=0:[(math.cos(q)*r*(1+k*.1*math.sin(3*q+1)),h+k*.0035*math.sin(2*q),math.sin(q)*r*(1+k*.1*math.cos(2*q))) for q in -a]
 f.loft([ring(.0125,.05),ring(.0128,.08),ring(.013,.112,.6),ring(.0132,.121,1),ring(.0118,.1235,1),ring(.009,.1205,.4),ring(.002,.1195)],'wax',(False,False),crease=60)
 for i in range(5):
  q=i*1.37;l=.018+.03*rng.random();f.sweep([(math.cos(q)*.0128,.119,math.sin(q)*.0128),(math.cos(q)*.0137,.114,math.sin(q)*.0137),(math.cos(q)*.0135,.116-l,math.sin(q)*.0135)],lambda t:.0018+.0011*t,'wax',7,up=(math.cos(q),0,math.sin(q)))
 f.sweep([(0,.119,0),(.0004,.126,0),(.0018,.1315,.0004)],.0011,'coal',6)
def embers(f):
 """A bed of ash and live coals with three charred logs across it, 1 m wide"""
 rng=np.random.default_rng(9);f.loft([[(math.cos(q)*r*(1+.09*math.sin(3*q+1)+.06*math.sin(7*q)),y,math.sin(q)*r*.36*(1+.08*math.cos(4*q))) for q in -np.arange(26)*tau/26] for r,y in ((.52,0),(.47,.018),(.36,.034),(.16,.042),(.01,.044))],'ash',(False,False),crease=80,density=.6)
 for i in range(58):
  a=i*2.399+rng.random()*.4;r=math.sqrt((i+.4)/58);x,z=math.cos(a)*r*.4,math.sin(a)*r*.135;k=.018+.024*rng.random()*(1.2-r*.6);lump=lambda y,s:[(math.cos(q)*k*s*(1+.22*math.sin(3*q+i)),y*k,math.sin(q)*k*s*(1+.2*math.cos(2*q+i*2))) for q in -np.arange(7)*tau/7]
  m=spin(a*3)@np.block([[spin(.5*rng.standard_normal(),'x')[:3,:3],np.zeros((3,1))],[0,0,0,1]]);m[:3,3]=(x,.045+.03*(1-r*r)+k*.4,z);f.at(m);f.loft([lump(-.8,.42),lump(-.25,1),lump(.35,.92),lump(.8,.45)],'glow' if r<.8 and i%5 else 'char',crease=22,density=.8)
 # Logs burnt thin in the middle, lying across one another.
 for i,((x,y,z),yaw,tip,l,w) in enumerate((((0,.105,-.06),.06,.02,.94,.062),((.02,.1,.07),-.09,-.03,.88,.055),((-.02,.185,.01),.2,.05,.8,.05))):
  f.at(np.eye(4));d=np.array([math.cos(yaw)*math.cos(tip),math.sin(tip),math.sin(yaw)*math.cos(tip)]);u=unit(np.cross(d,[0,1.,0]));v=np.cross(u,d);rings=[]
  for t in np.linspace(-.5,.5,12):
   thick=w*(1-.3*math.exp(-(t/.22)**2))*(1+.06*math.sin(t*19+i));c=np.array([x,y,z])+d*t*l+v*.012*math.sin(t*7+i);rings.append([c+(u*math.cos(q)+v*math.sin(q))*thick*(1+.07*math.sin(5*q+t*6+i)+.04*math.sin(9*q-t*11)) for q in np.arange(14)*tau/14])
  f.loft(rings,'char',crease=50,density=.8)
 f.at(np.eye(4))
#--- What stands about on every quay and table.
def smooth(points,n,closed=False):
 """n points along a curve through the ones given"""
 p=np.asarray(points,float);m=len(p);t=np.linspace(0,m if closed else m-1,n,endpoint=not closed);i=np.floor(t).astype(int);f=(t-i)[:,None]
 at=(lambda k:p[k%m]) if closed else (lambda k:p[np.clip(k,0,m-1)]);a,b,c,d=at(i-1),at(i),at(i+1),at(i+2)
 return .5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3)
def around(r,y,n,squash=1.,wob=0,seed=0):
 a=-np.arange(n)*tau/n;q=r*(1+wob*np.sin(3*a+seed));return np.stack([q*np.cos(a),np.full(n,y),q*np.sin(a)*squash],1)
def coil(f):
 """Ship's cable flaked down in three tiers, its end led over the top, .69 m"""
 r=.0265;pts=[];rng=np.random.default_rng(5)
 for tier,(y,radii) in enumerate(((r,(.31,.259,.208)),(r*2.75,(.205,.255,.304)),(r*4.5,(.298,.248)))):
  for k,R in enumerate(radii):
   for a in np.linspace(0,tau,30,endpoint=False):
    # Climbing to the next turn takes the last eighth of this one.
    e=max(0,(a/tau-.86)/.14);nxt=radii[k+1] if k+1<len(radii) else R;up=0 if k+1<len(radii) else e*r*1.75;q=R+(nxt-R)*e+.004*math.sin(a*3+k*2+tier);pts.append((q*math.cos(a),y+up+.0025*math.sin(a*2+k),q*math.sin(a)*.95))
 x,y,z=pts[-1];pts+=[tuple(q) for q in smooth([(.248,y,.0),(.19,y+.022,.05),(.09,y+.026,.1),(-.03,y+.012,.125),(-.15,y+.002,.14),(-.25,y+.018,.165),(-.315,y-.02,.19),(-.345,y-.08,.21),(-.36,r+.002,.235),(-.33,r+.001,.29)],30)]
 pts=np.array(pts);pts[:,1]=nd.gaussian_filter1d(pts[:,1],1.);f.sweep(pts,r,'rope',8,lay=3);d=unit(pts[-1]-pts[-3]);f.sweep([pts[-1]-d*.045,pts[-1]+d*.004],r*1.13,'linen',8)
def netheap(f):
 """A gill net flaked down wet: gathered twine in loops, its corks on top, 1.1 m"""
 rng=np.random.default_rng(8);path=[]
 for turns,r0,r1,y,ox,oz in ((1.05,.42,.39,.07,0,0),(.95,.25,.17,.075,.02,-.02),(1.02,.33,.3,.185,-.05,.04),(.8,.17,.12,.2,.03,.02),(1.05,.24,.2,.285,.06,-.05),(.7,.09,.06,.31,.05,-.03)):
  for a in np.linspace(0,tau*turns,int(17*turns)):
   k=a/(tau*turns);R=(r0+(r1-r0)*k)*(1+.11*math.sin(2*a+y*20)+.07*math.sin(3*a+y*9));s=a+y*9;path.append((R*math.cos(s)+ox,y+(.03*math.sin(2*s+y*30) if y>.1 else 0),R*math.sin(s)*.94+oz))
 path,per=even(smooth(path,len(path)*2),.85);n=10;rings=[];c=np.array([0,1.,0]);M=len(path)
 for i in range(M):
  t=unit(path[min(M-1,i+1)]-path[max(0,i-1)]);c=unit(c-t*(c@t));u=np.cross(t,c);b=.088*(1+.17*math.sin(i*.31)+.1*math.sin(i*.83+1))*(.35 if i in (0,M-1) else 1);R=[]
  for j in range(n):
   a=j*tau/n;q=b*(1+.24*math.sin(2*a+i*.17)+.16*math.sin(3*a-i*.29)+.06*rng.normal());p=path[i]+u*math.cos(a)*q*1.2+c*math.sin(a)*q*.8;p[1]=max(p[1],.004);R.append(p)
  rings.append(R)
 f.loft(rings,'net',crease=75,tile=per)
 # What did not make it onto the heap lies round the foot of it.
 skirt=lambda r,y,k:[(math.cos(q)*r*(1+k*(.1*math.sin(3*q+1)+.07*math.sin(7*q+2)+.04*math.sin(13*q))),y+.012*k*(r<.52)*(1+math.sin(9*q+r*9)),math.sin(q)*r*.96*(1+k*(.09*math.cos(4*q)+.05*math.sin(9*q)))) for q in -np.arange(26)*tau/26]
 f.loft([skirt(.545,.001,1),skirt(.47,.014,1),skirt(.38,.05,.5),skirt(.24,.2,.2),skirt(.05,.27,0)],'net',(False,False),crease=80,density=.55)
 top=np.vstack([np.array(r) for r in rings])
 def roof(x,z):
  d=np.hypot(top[:,0]-x,top[:,2]-z);near=d<.055;return top[near,1].max() if near.any() else .012
 line=[]
 for a in np.linspace(.4,tau*2.35,74):
  R=.5-.155*a/tau+.045*math.sin(3.3*a);x,z=R*math.cos(a+.6),R*math.sin(a+.6)*.95;line.append([x,roof(x,z)+.012,z])
 line=np.array(line);line[:,1]=nd.maximum_filter1d(line[:,1],3);line[:,1]=nd.gaussian_filter1d(line[:,1],1.);f.sweep(line,.0058,'cord',5,lay=4)
 for i in range(3,len(line)-2,5):
  p=line[i]+(0,.013,0);d=unit(line[i+1]-line[i-1]);f.lathe([(.007,-.062),(.026,-.055),(.038,-.03),(.041,0),(.038,.03),(.026,.055),(.007,.062)],'cork' if i%3 else 'grey',12,(p,d),caps=(False,False),crease=55,density=.6)
 f.sweep(smooth([(.46,.1,.1),(.53,.05,.17),(.545,.012,.26),(.5,.01,.36),(.42,.009,.42),(.36,.008,.5)],20),.0078,'cord',6,lay=4)
def trap(f):
 """A willow fish pot: stakes and woven bands on a hooped belly, .56 x .7 m"""
 belly=[(.17,.012),(.226,.07),(.262,.16),(.27,.25),(.254,.35),(.212,.45),(.16,.525),(.142,.56)];at=lambda y:np.interp(y,[b[1] for b in belly],[b[0] for b in belly])
 for i in range(20):
  a=i*tau/20;f.sweep([(math.cos(a+.05*math.sin(h*9+i))*r,h,math.sin(a+.05*math.sin(h*9+i))*r) for r,h in belly],lambda t:.0078-.002*t,'withy',5,up=(math.cos(a),0,math.sin(a)),caps=(False,False),density=.6)
 for lo,hi in ((.012,.085),(.225,.29),(.49,.565)):
  m=(lo+hi)/2;f.lathe([(at(lo)+.006,lo),(at(m)+.013,m),(at(hi)+.006,hi)],'wicker',30,caps=(False,False),crease=80);f.lathe([(at(hi)-.006,hi),(at(m)-.005,m),(at(lo)-.006,lo)],'wicker',20,caps=(False,False),crease=80,density=.4)
 for y in (.15,.37,.43):f.sweep(around(at(y)+.007,y,24,wob=.012,seed=y*40),.0052,'withy',5,closed=True,density=.6)
 # The way in, and not out: a funnel hanging down from the neck.
 f.lathe([(.142,.56),(.12,.5),(.08,.42),(.05,.35)],'wicker',18,caps=(False,False),crease=80,density=.7);f.lathe([(.046,.35),(.076,.42),(.116,.5),(.137,.56)],'wicker',18,caps=(False,False),crease=80,density=.5)
 f.sweep(around(.146,.566,24),.0115,'withy',6,closed=True);f.lathe([(.17,.012),(.004,.016)],'wicker',20,caps=(False,False),density=.6)
 f.sweep(smooth([(.142,.55,0),(.135,.63,.012),(.07,.695,.016),(-.05,.7,-.004),(-.128,.64,-.016),(-.142,.55,0)],26),.0095,'rope',7,lay=3)
def handbasket(f):
 """A market basket: willow body, plaited rim and a bow of two withies, .42 m"""
 q=np.diag([1.,1.,.86,1.]);f.at(q)
 f.lathe([(.098,.004),(.112,.016),(.126,.06),(.139,.12),(.148,.172)],'wicker',30,caps=(True,False),crease=75);f.lathe([(.143,.172),(.133,.12),(.12,.06),(.106,.018),(.004,.014)],'wicker',30,caps=(False,False),crease=75,density=.8)
 for k in range(2):
  a=np.arange(60)*tau/60;f.sweep(np.stack([(.147+.0055*np.cos(a*15+k*math.pi))*np.cos(a),.175+.0055*np.sin(a*15+k*math.pi),(.147+.0055*np.cos(a*15+k*math.pi))*np.sin(a)],1),.0062,'withy',5,closed=True,density=.6)
 f.sweep(around(.105,.007,30),.0075,'withy',6,closed=True,density=.6);f.at(np.eye(4))
 for k in range(2):
  a=np.linspace(-.1,math.pi+.1,34);w=.0066;b=a*9+k*math.pi;f.sweep(np.stack([(.142+w*np.cos(b))*np.cos(a),.165+(.244+w*np.cos(b))*np.sin(a),w*np.sin(b)],1),.0072,'withy',6,density=.7)
def gold(f):
 """Two hundred crowns, or so it looks: a heap of coin .29 m across"""
 rng=np.random.default_rng(12);rise=lambda r:.084*max(0,1-(r/.142)**1.35)
 hump=lambda r,y:[(math.cos(q)*r*(1+.05*math.sin(3*q+1)+.03*math.sin(7*q)),y*(1+.05*math.sin(2*q)),math.sin(q)*r*(1+.05*math.cos(4*q))) for q in -np.arange(26)*tau/26]
 f.loft([hump(r,rise(r)-.001) for r in (.14,.12,.096,.07,.043,.02,.002)],'heap',(False,False),crease=80,density=1.6)
 for i in range(54):
  r=.148*math.sqrt((i+.5)/54);a=i*2.39996+rng.uniform(-.2,.2);e=np.eye(4);e[:3,3]=(math.cos(a)*r,rise(r)+.0025+rng.uniform(0,.004),math.sin(a)*r)
  f.at(e@spin(-a)@spin(-.55*(r<.135)*min(1,r/.04)+rng.normal()*.16,'z')@spin(rng.normal()*.2,'x'));s=.0148*rng.uniform(.94,1.05);f.lathe([(s,-.0014),(s,.0012),(s*.86,.0013),(s*.82,.0006)],'gold',10,caps=(False,True),crease=32,density=1.2)
 f.at(np.eye(4))
def plates(f):
 """Four pewter plates, not quite square to one another"""
 for i,(x,z) in enumerate(((0,0),(.004,-.003),(-.003,.004),(.002,.002))):
  y=.0205*i;f.at(spin(i*1.3,'y',(x,y,z))@spin(.012*(i%2*2-1)*(i>0),'z'))
  f.lathe([(.07,0),(.083,.002),(.094,.014),(.128,.0195),(.1325,.0215),(.131,.0238),(.127,.0232),(.093,.0178),(.083,.0072),(.004,.006)],'pewter',36,caps=(i==0,False),crease=38,density=1 if i==3 else .5)
 f.at(np.eye(4))
def ear(f,x,top,foot,out,stuff,w=.02,t=.0085,n=17,square=0,up=(0,0,1)):
 """A handle standing off +x between two heights"""
 h=top-foot;f.sweep(smooth([(x-.006,top,0),(x+out*.45,top+h*.045,0),(x+out*.94,top-h*.2,0),(x+out,top-h*.48,0),(x+out*.72,foot+h*.2,0),(x+out*.2,foot+h*.02,0),(x-.004,foot,0)],n),(t,w),stuff,9,square=square,up=(1,0,0))
def pitcher(f):
 """A tall lidded flagon with a swan's spout, .27 m"""
 f.lathe([(.05,0),(.064,.002),(.067,.008),(.062,.014),(.056,.02),(.06,.034),(.062,.06),(.0585,.1),(.0515,.15),(.0455,.195),(.045,.212),(.0485,.216),(.0485,.221),(.045,.224)],'pewter',32,crease=36)
 for y in (.105,.112):f.sweep(around(.0585-.0012*(y>.11),y,30),.0016,'pewter',6,closed=True,density=.5)
 f.lathe([(.0495,.222),(.05,.226),(.044,.232),(.034,.245),(.018,.253),(.007,.255),(.0055,.259),(.0095,.264),(.0088,.27),(.003,.273)],'pewter',28,crease=40,caps=(False,True))
 f.sweep(smooth([(-.05,.085,0),(-.068,.1,0),(-.076,.14,0),(-.082,.18,0),(-.095,.205,0)],15),lambda t:.0145-.0075*t,'pewter',12,up=(0,0,1));ear(f,.05,.204,.06,.047,'pewter',.017,.0065);f.sweep([(.044,.226,0),(.058,.231,0),(.064,.243,0),(.06,.252,0)],(.004,.014),'pewter',square=.3,up=(1,0,0))
def pewter(f):
 """A baluster measure with a lid and a thumb-piece, .3 m"""
 f.lathe([(.07,0),(.087,.003),(.09,.012),(.084,.022),(.072,.034),(.079,.06),(.088,.1),(.089,.13),(.08,.17),(.068,.205),(.066,.225),(.073,.25),(.08,.262),(.0815,.268),(.078,.27)],'pewter',36,crease=36)
 for y,r in ((.12,.0895),(.215,.0665)):f.lathe([(r-.001,y-.006),(r+.0022,y-.004),(r+.0022,y+.004),(r-.001,y+.006)],'pewter',34,caps=(False,False),crease=30,density=.6)
 f.lathe([(.083,.268),(.084,.273),(.08,.277),(.06,.283),(.03,.288),(.012,.29),(.008,.294),(.011,.2985),(.004,.3015)],'pewter',32,crease=40,caps=(False,True));ear(f,.072,.246,.075,.05,'pewter',.02,.0085)
 for s in (-1,1):f.sweep([(.074,.276,s*.003),(.09,.288,s*.009),(.094,.303,s*.012)],(.006,.012),'pewter',square=.35,up=(1,0,0))
def jug(f):
 """A red-glazed jug with a pulled lip, .25 m"""
 prof=[(.046,0),(.051,.004),(.05,.012),(.064,.045),(.0785,.085),(.081,.11),(.074,.145),(.056,.18),(.0465,.2),(.047,.215),(.054,.238),(.0565,.246)];n=36;a=-np.arange(n)*tau/n
 def ring(r,y,k=1.):lip=max(0,(y-.19)/.056)**1.5;e=np.exp(-((np.abs(a+math.pi))/.36)**2)*lip;q=r*k+.026*e;return np.stack([q*np.cos(a),y+.012*e,q*np.sin(a)*(1-.1*lip)],1)
 f.loft([ring(r,y) for r,y in prof]+[ring(.0548,.2485),ring(.0515,.2465),ring(.0418,.2),ring(.044,.185),ring(.066,.13),ring(.003,.125)],'glaze',(True,False),crease=50)
 f.sweep(around(.0815,.107,34),.0018,'glaze',5,closed=True,density=.5);ear(f,.05,.232,.09,.052,'glaze',.021,.011,n=19)
def tankard(f):
 """Twelve oak staves, two iron hoops, and somebody's ale, .17 m"""
 n=12;out=lambda y:.0605-.075*y*.13
 for i in range(n):
  a0,a1=(i+.03)*tau/n,(i+.97)*tau/n;R=[]
  for y in (.0,.003,.166,.169):
   k=.0015 if y in (.0,.169) else 0;ro,ri=out(y)-k,out(y)-.0075+k;p=lambda r,a:(math.cos(a)*r,y,math.sin(a)*r);R.append([p(ri,a0),p(ri,a1),p(ro,a1),p(ro,(a0+a1)/2),p(ro,a0)])
  f.loft(R,'oak' if i%3 else 'dark',crease=30,density=1.1,grain=1)
 for y,h in ((.02,.013),(.126,.013)):r=out(y);f.lathe([(r-.001,y),(r+.0024,y+.001),(r+.0022,y+h-.001),(r-.001,y+h)],'iron',30,caps=(False,False),crease=30)
 f.lathe([(.054,.006),(.004,.006)],'dark',14,caps=(False,False));f.lathe([(.0508,.158),(.047,.1665),(.032,.171),(.014,.1695),(.003,.1705)],'froth',18,caps=(False,False),crease=80)
 f.sweep(smooth([(.05,.148,0),(.082,.15,0),(.1,.142,0),(.104,.112,0),(.1,.07,0),(.086,.048,0),(.05,.044,0)],17),(.013,.018),'dark',square=.28,up=(1,0,0))
def mug(f):
 """A slip-glazed mug, bare clay at the foot, .13 m"""
 f.lathe([(.034,0),(.0385,.002),(.04,.009),(.0395,.02)],'clay',30,crease=40);f.lathe([(.0398,.0195),(.0445,.032),(.047,.055),(.0458,.085),(.0425,.108),(.043,.122),(.0445,.1285),(.0425,.1305),(.0405,.128),(.0395,.108),(.0425,.085),(.0435,.055),(.04,.03)],'slip',32,caps=(False,False),crease=50)
 f.lathe([(.0425,.092),(.004,.0925)],'ale',22,caps=(False,False));f.sweep(around(.0474,.058,30),.0014,'clay',5,closed=True,density=.4);ear(f,.043,.106,.034,.03,'slip',.014,.0078)
def bowl(f):
 """A turned maple bowl, .26 m across"""
 f.lathe([(.05,0),(.056,.001),(.057,.006),(.052,.01),(.075,.022),(.1,.044),(.118,.07),(.1255,.088),(.1245,.0915),(.119,.0905),(.109,.07),(.089,.046),(.06,.028),(.03,.02),(.004,.0185)],'oak',40,crease=42,caps=(True,False))
def amphora(f):
 """An oil jar thrown in three pieces, with two strap handles, .92 m"""
 f.lathe([(.13,0),(.148,.006),(.15,.02),(.142,.034),(.17,.12),(.225,.27),(.262,.42),(.274,.52),(.262,.61),(.22,.69),(.165,.745),(.14,.775),(.136,.82),(.15,.862),(.182,.884),(.19,.898),(.184,.914),(.168,.919),(.15,.905)],'clay',38,caps=(True,False),crease=48,density=.9);f.lathe([(.15,.905),(.126,.84),(.128,.77),(.2,.69),(.004,.66)],'soot',26,caps=(False,False),crease=70,density=.3)
 for y,r in ((.42,.263),(.532,.2745),(.62,.2595)):f.sweep(around(r,y,36),(.008,.012),'clay',6,closed=True,density=.4)
 for s in (1,-1):f.sweep(smooth([(s*.135,.84,0),(s*.2,.86,0),(s*.268,.82,0),(s*.29,.74,0),(s*.262,.655,0),(s*.225,.64,0)],17),(.02,.052),'clay',10,up=(s,0,0))
def frond(f,at,yaw,tip,l,w,stuff,droop=.5):
 """One leaf: a lens of an edge and a rib, bending under its own weight"""
 c,q=math.cos(yaw),math.sin(yaw);p=np.asarray(at,float);path=[]
 for t in np.linspace(0,1,5):
  a=tip-droop*2*t;path.append(p.copy());p=p+np.array([c*math.cos(a),math.sin(a),q*math.cos(a)])*l/4
 f.sweep(path,lambda t:(max(.003,w*math.sin(math.pi*min(1,.1+t*.9))**.7),.0022),stuff,4,up=(-c*math.sin(tip),math.cos(tip),-q*math.sin(tip)),caps=(False,False),crease=70,density=.8)
def head(f,at,r,stuff,rng,n=12,flat=.8):
 c=np.asarray(at,float);k=rng.uniform(0,tau);f.loft([[c+(math.cos(a)*r*s*(1+.1*math.sin(3*a+k+h*3)+.13*math.sin(6*a+h*5)),h*r*flat,math.sin(a)*r*s*(1+.09*math.cos(2*a+k)+.13*math.sin(6*a+h*5))) for a in -np.arange(n)*tau/n] for h,s in ((-.8,.34),(-.35,.92),(.2,1.),(.68,.72),(.96,.2))],stuff,crease=80,density=1.1)
def flowers(f):
 """Geraniums in a clay pot, .42 m"""
 f.lathe([(.078,0),(.082,.003),(.108,.135),(.11,.14),(.122,.142),(.126,.148),(.126,.178),(.122,.182),(.113,.181),(.109,.165)],'clay',30,crease=38,caps=(True,False));f.lathe([(.111,.168),(.06,.176),(.004,.178)],'earth',18,caps=(False,False),crease=80)
 rng=np.random.default_rng(21)
 for i in range(38):
  a=i*2.399;r=.02+.085*math.sqrt((i+.5)/38);h=.19+.1*(1-r/.12)+rng.uniform(0,.04);frond(f,(math.cos(a)*r,h,math.sin(a)*r),a+rng.normal()*.3,rng.uniform(-.1,.7),rng.uniform(.075,.1),rng.uniform(.062,.082),'leaf',rng.uniform(.3,.6))
 for i in range(11):
  a=i*2.399+.4;r=.115*math.sqrt((i+.3)/11);x,z,h=math.cos(a)*r*1.12,math.sin(a)*r*1.12,.4-.55*r+rng.uniform(-.02,.015);f.sweep([(x*.4,.18,z*.4),(x*.75,.27,z*.75),(x,h,z)],.0026,'stem',4,caps=(False,False),density=.4);head(f,(x,h,z),rng.uniform(.03,.04),'crimson' if i%4 else 'rose',rng)
def urnflowers(f):
 """A stone urn on its plinth, spilling lavender and leaf, 1 m"""
 f.block((-.21,0,-.21),(.21,.07,.21),'mossy',edge=.008);f.block((-.18,.07,-.18),(.18,.16,.18),'mossy',edge=.008)
 f.lathe([(.12,.16),(.125,.175),(.1,.195),(.062,.225),(.055,.26),(.075,.285),(.08,.3),(.072,.31),(.13,.35),(.19,.42),(.215,.5),(.21,.56),(.2,.59),(.225,.61),(.262,.628),(.268,.642),(.262,.656),(.235,.656),(.2,.62)],'mossy',32,caps=(False,False),crease=40)
 for i in range(16):f.at(spin(i*tau/16));f.sweep([(.1,.335,0),(.15,.365,0),(.196,.42,0),(.217,.49,0)],lambda t:(.026+.036*t,.015),'mossy',7,up=(0,1,0),density=.5)
 f.at(np.eye(4));f.lathe([(.215,.63),(.12,.665),(.004,.675)],'earth',18,caps=(False,False),crease=80);rng=np.random.default_rng(22)
 for i in range(54):
  a=i*2.399;r=.02+.19*math.sqrt((i+.5)/54);h=.66+.12*(1-r/.21)+rng.uniform(0,.04);frond(f,(math.cos(a)*r,h,math.sin(a)*r),a+rng.normal()*.3,rng.uniform(-.1,.8),rng.uniform(.1,.15),rng.uniform(.05,.07),'leaf' if i%3 else 'sage',rng.uniform(.4,.8))
 for i in range(30):
  a=i*2.399+1;r=.2*math.sqrt((i+.5)/30);x,z,h=math.cos(a)*r*1.2,math.sin(a)*r*1.2,1.-.8*r+rng.uniform(-.06,.0);f.sweep([(x*.5,.67,z*.5),(x*.8,.8,z*.8),(x,h-.05,z)],.0028,'stem',3,caps=(False,False),density=.4)
  if i%5==0:head(f,(x,h-.04,z),.036,'rose',rng)
  else:d=unit(np.array([x*.35,.3,z*.35]));f.lathe([(.004,-.055),(.013,-.045),(.0165,-.02),(.014,.01),(.009,.032),(.002,.046)],'violet',7,((x,h-.012,z),d),caps=(False,False),crease=80)
def herbs(f):
 """Lavender and sage tied and hung up to dry, heads down, .5 m"""
 rng=np.random.default_rng(23);f.at(spin(0,'y',(0,-.25,0)));f.sweep(smooth([(-.004,.42,0),(-.02,.455,0),(0,.49,.002),(.02,.455,0),(.004,.42,0)],12),.0035,'cord',5,lay=4);f.lathe([(.017,.375),(.0215,.38),(.022,.405),(.017,.41)],'cord',12,crease=50)
 for i in range(25):
  a=i*2.399;k=math.sqrt((i+.5)/25);x,z=math.cos(a)*k,math.sin(a)*k;l=rng.uniform(.02,.11);path=smooth([(x*.022,.44+.02*rng.random(),z*.022),(x*.014,.39,z*.014),(x*.045,.27,z*.045),(x*.085,.15+l*.5,z*.085),(x*.1,l+.05,z*.1)],7);f.sweep(path,.0022,'stem',3,caps=(False,False),density=.4)
  if i%3:d=unit(path[-1]-path[-3]);f.lathe([(.003,-.05),(.0085,-.04),(.0112,-.02),(.0098,.004),(.007,.024),(.002,.04)],'violet',6,(path[-1],d),caps=(False,False),crease=80,density=.9)
  for j in range(2 if i%3 else 7):p=path[rng.integers(2,6)];b=a+rng.normal();frond(f,p,b,rng.uniform(-1.1,-.3),rng.uniform(.045,.07),rng.uniform(.012,.02),'sage',.25)
def ledger(f):
 """A harbour book: calf boards, brass corners and a strap, upright, .31 m"""
 h,w,t=.31,.225,.021
 for e in (-1,1):
  f.block((e*(t-.0045)-.0022,0,-w/2),(e*(t-.0045)+.0022,h,w/2),'hide',edge=.0014)
  for y in (0,h):
   for z in (w/2,):f.block((e*(t-.0045)-.0034,max(0,y-.034)-(.0012 if y==0 else -.0012),z-.03),(e*(t-.0045)+.0034,(y if y else .034)+(.0012 if y else 0),z+.0014),'brass',edge=.0009)
 f.block((-(t-.0065),.006,-w/2+.006),(t-.0065,h-.006,w/2-.006),'page',edge=.0006)
 # The back, rounded, with its cords showing through.
 f.sweep([(0,.0,-w/2+.004),(0,h,-w/2+.004)],(t*2-.004,.02),'hide',12,up=(0,0,-1),density=1.)
 for y in (.05,.12,.19,.26):f.sweep([(0,y-.005,-w/2+.004),(0,y,-w/2+.0035),(0,y+.005,-w/2+.004)],(t*2-.0005,.0235),'hide',12,up=(0,0,-1),density=.8)
 f.sweep(smooth([(-t-.0012,h*.5,.02),(-t-.0014,h*.5,.09),(-t+.004,h*.5,w/2+.004),(t-.004,h*.5,w/2+.004),(t+.0014,h*.5,.09),(t+.0012,h*.5,.05)],22),(.0022,.024),'hide',square=.2,up=(0,1,0));f.lathe([(.009,0),(.0105,.001),(.0095,.003),(.003,.004)],'brass',14,((t+.0014,h*.5,.055),(1,0,0)))
def grindstone(f):
 """A sandstone wheel on an oak horse, with its crank and its trough, 1.15 m"""
 y=.46;f.lathe([(.035,-.05),(.255,-.05),(.268,-.044),(.271,-.036),(.271,.036),(.268,.044),(.255,.05),(.035,.05)],'grit',40,((0,y,0),(0,0,1)),crease=34);f.lathe([(.014,-.21),(.014,.2)],'iron',14,((0,y,0),(0,0,1)))
 for s in (-1,1):
  f.lathe([(.05,s*.05),(.046,s*.062),(.02,s*.066)] if s>0 else [(.02,-.066),(.046,-.062),(.05,-.05)],'iron',20,((0,y,0),(0,0,1)),caps=(False,False))
  f.block((-.56,.33,s*.13-.032),(.56,.415,s*.13+.032),'oak',edge=.007);f.block((-.06,.415,s*.13-.03),(.06,.442,s*.13+.03),'iron',edge=.004);f.sweep([(-.03,.44,s*.13),(-.024,y+.018,s*.13),(0,y+.026,s*.13),(.024,y+.018,s*.13),(.03,.44,s*.13)],(.007,.034),'iron',square=.3)
  for e in (-1,1):f.sweep([(e*.5,.4,s*.125),(e*.545,.0,s*.21)],(.062,.056),'oak',square=.12,up=(1,0,0))
 for e in (-1,1):f.block((e*.44-.03,.35,-.13),(e*.44+.03,.4,.13),'oak',edge=.006);f.sweep([(e*.533,.11,-.19),(e*.533,.11,.19)],(.032,.05),'oak',square=.12)
 # Water stands in the trough the wheel runs through.
 f.loft([[(x*k,h,z*k) for x,z in ((.25,-.085),(.25,.085),(-.25,.085),(-.25,-.085))] for k,h in ((.8,.15),(1,.17),(1.1,.29),(1.06,.29),(.96,.262),(.02,.262))],'dark',(True,False),crease=30)
 f.sweep(smooth([(0,y,.2),(0,y,.215),(.02,y-.04,.22),(.075,y-.15,.22),(.085,y-.165,.225),(.085,y-.165,.245)],14),.0125,'iron',9);f.lathe([(.012,.24),(.018,.246),(.0205,.28),(.018,.33),(.02,.35),(.012,.357)],'oak',14,((.085,y-.165,0),(0,0,1)),crease=50)
# Cloth full of something: fat in the middle, square at the foot where the seam
# is, and gathered into folds under whatever ties it.
def folds(q,deep,seed=0):return 1+deep*(.62*np.cos(9*q+seed)+.38*np.cos(14*q+seed*2.3+.8*np.sin(q)))
def ruffle(q,seed=0):return .5+.5*np.sin(5*q+seed)*np.sin(3*q+seed*1.7+.6)
def sack(f):
 """Filled, tied, and stood in a corner, .84 m"""
 n=44;q=-np.arange(n)*tau/n;rings=[]
 for y,r,sq,fold,lean in ((.004,.17,.62,.0,0),(.0,.2,.7,.0,0),(.022,.232,.66,.004,0),(.07,.25,.5,.008,.002),(.15,.262,.36,.01,.004),(.25,.263,.26,.012,.007),(.35,.255,.2,.014,.01),(.44,.24,.14,.022,.013),(.51,.215,.08,.045,.015),(.565,.178,.03,.085,.016),(.605,.137,.0,.13,.017),(.635,.1,0,.15,.018),(.655,.076,0,.13,.018),(.672,.066,0,.1,.018),(.69,.071,0,.12,.018),(.712,.092,0,.18,.02),(.74,.118,0,.23,.023),(.768,.138,0,.27,.028),(.79,.147,0,.29,.033),(.787,.138,0,.29,.033),(.76,.106,0,.25,.028),(.72,.062,0,.16,.022),(.705,.012,0,0,.02)):
  # A superellipse: rounder further up.
  e=1/(np.abs(np.cos(q))**(2+3*sq)+np.abs(np.sin(q))**(2+3*sq))**(1/(2+3*sq));k=r*e*folds(q,fold,1.3);up=y+(.03*ruffle(q,.4)*(y>.73)*min(1,(y-.73)/.05) if y>.73 else 0);sag=.012*np.sin(2*q+y*9)*np.sin(min(1,y/.5)*math.pi)
  rings.append(np.stack([(k+sag)*np.cos(q)*1.08+lean,np.full(n,y)+up-y,(k+sag)*np.sin(q)*.9],1))
 f.loft(rings,'linen',(True,False),crease=70)
 tie=[(.018+.071*math.cos(a)*1.08,.672+.0035*math.sin(a*2),.071*math.sin(a)*.9) for a in np.linspace(0,tau*2,40)];tie=[(x,y+(i/39-.5)*.02,z) for i,(x,y,z) in enumerate(tie)];x,y,z=tie[-1];tie+=[(x+.018,y-.004,z+.02),(x+.03,y-.04,z+.032),(x+.034,y-.09,z+.03)];f.sweep(tie,.0062,'cord',7,lay=3)
 # The seam down one side, sewn by somebody in a hurry.
 f.sweep(smooth([(.285,.03,.01),(.292,.15,.012),(.294,.28,.014),(.276,.42,.012),(.238,.52,.01),(.17,.6,.006)],18),(.012,.007),'linen',6,up=(1,0,0))
def swag(f):
 """The same sack across a shoulder, both ends hanging: x to the side, -z ahead"""
 n=40;q=np.arange(n)*tau/n;path=smooth([(.0,-.075,-.4),(.0,.045,-.31),(.0,.125,-.16),(.0,.145,.02),(.0,.115,.18),(.0,.02,.32),(0,-.1,.42),(0,-.18,.475),(0,-.245,.515)],30);rings=[]
 for i,c in enumerate(path):
  t=i/(len(path)-1);T=unit(path[min(i+1,len(path)-1)]-path[max(i-1,0)]);X=np.array([1.,0,0]);U=unit(np.cross(T,X));U=U if U[1]>0 else -U
  neck=max(0,(t-.6)/.4);w=np.interp(t,[0,.03,.09,.2,.4,.6,.72,.8,.855,.89,.93,1],[.33,.36,.385,.4,.375,.385,.33,.22,.108,.1,.16,.24]);h=np.interp(t,[0,.03,.09,.2,.4,.6,.72,.8,.855,.89,.93,1],[.014,.11,.215,.3,.28,.32,.29,.2,.1,.094,.135,.18])
  deep=np.interp(t,[0,.55,.75,.86,1],[.004,.012,.09,.12,.26]);k=folds(q,deep,.7);s=np.sin(q);flat=np.where(s<0,1-.3*math.exp(-((t-.42)/.2)**2),1)
  e=np.interp(t,[0,.1,.3],[1.35,1.15,1.]);cx=np.sign(np.cos(q))*np.abs(np.cos(q))**(1/e)
  rings.append(c+X*(w/2*cx*k)[:,None]+U*(h/2*s*flat*k)[:,None]+T*((.03*ruffle(q,.4)*max(0,(t-.93)/.07))[:,None]))
 # Turned in at the mouth.
 c=path[-1];T=unit(path[-1]-path[-2]);rings.append(c+(rings[-1]-c)*.72-T*.03);rings.append(c+(rings[-2]-c)*.2-T*.085)
 f.loft(rings,'linen',(True,False),crease=70)
 i=int(.872*(len(path)-1));c=path[i];T=unit(path[i+1]-path[i-1]);U=unit(np.cross(T,[1.,0,0]));tie=[c+np.array([1.,0,0])*.053*math.cos(a)+U*.05*math.sin(a)+T*(a/tau/2-.5)*.022 for a in np.linspace(0,tau*2,36)];tie+=[tie[-1]+np.array(o) for o in ((.02,-.01,.012),(.03,-.05,.02),(.03,-.1,.018))];f.sweep(tie,.0062,'cord',7,lay=3)
def grain(f):
 """Open, its top rolled down, and full to the brim, .64 m"""
 n=44;q=-np.arange(n)*tau/n;rings=[]
 for y,r,sq,fold in ((.004,.17,.62,0),(.0,.2,.7,0),(.022,.228,.66,.004),(.08,.246,.5,.01),(.17,.254,.36,.013),(.28,.25,.26,.016),(.38,.244,.18,.02),(.455,.243,.12,.022),(.47,.262,.1,.03),(.488,.276,.08,.032),(.53,.281,.07,.03),(.575,.277,.06,.026),(.6,.262,.05,.022),(.606,.245,.04,.02),(.594,.232,.04,.018),(.54,.226,.04,.014)):
  e=1/(np.abs(np.cos(q))**(2+3*sq)+np.abs(np.sin(q))**(2+3*sq))**(1/(2+3*sq));k=r*e*folds(q,fold,2.1);rings.append(np.stack([k*np.cos(q)*1.06,np.full(n,y)+(.012*np.sin(2*q+.6)+.006*np.sin(5*q))*(y>.44),k*np.sin(q)*.94],1))
 f.loft(rings,'linen',(True,False),crease=66)
 heap=[np.stack([r*np.cos(q)*1.06*(1+.03*np.sin(3*q)),y+.008*np.sin(3*q+r*30)*(r>.03),r*np.sin(q)*.94*(1+.03*np.sin(3*q))],1) for r,y in ((.228,.55),(.2,.572),(.16,.6),(.11,.627),(.06,.644),(.015,.65))];f.loft(heap,'corn',(False,True),crease=80)
def hay(f):
 """Pressed and tied twice, .5 x .46 x .92 m"""
 n=48;q=np.arange(n)*tau/n;rings=[];ends=np.linspace(-.46,.46,25)
 for i,x in enumerate(ends):
  t=(x+.46)/.92;pinch=1-.075*sum(math.exp(-((x-c)/.03)**2) for c in (-.2,.2));edge=min(1,min(t,1-t)/.045);k=(.9+.1*math.sqrt(edge))*pinch;p=7.
  e=1/(np.abs(np.cos(q))**p+np.abs(np.sin(q))**p)**(1/p);r=e*k*(1+.018*np.sin(7*q+x*23)+.014*np.sin(13*q-x*41)+.01*np.sin(23*q+x*67));rings.append(np.stack([np.full(n,x)+.012*np.sin(5*q+i)*(edge<1),.235+.235*r*np.sin(q),.25*r*np.cos(q)],1))
 f.loft(rings,'straw',crease=60)
 for x in (-.2,.2):
  loop=[]
  for a in np.linspace(0,tau,41):
   e=1/(abs(math.cos(a))**7+abs(math.sin(a))**7)**(1/7);loop.append((x+.006*math.sin(a*2),.235+.2235*e*math.sin(a),.238*e*math.cos(a)))
  f.sweep(loop[:-1],.0062,'cord',7,closed=True,lay=3)
 # What the press did not get hold of.
 for i in range(46):
  a=f.rng.uniform(0,tau);e=1/(abs(math.cos(a))**7+abs(math.sin(a))**7)**(1/7);x=f.rng.uniform(-.44,.44);o=np.array([x,.235+.225*e*math.sin(a),.24*e*math.cos(a)])
  if o[1]<.03:continue
  d=unit(np.array([f.rng.uniform(-1,1),math.sin(a)*.5+f.rng.uniform(-.3,.3),math.cos(a)*.5+f.rng.uniform(-.3,.3)]));L=f.rng.uniform(.05,.12);f.sweep([o-d*L*.3,o+d*L*.3+np.array([0,.004,0]),o+d*L*.7+np.array([0,-.008,0])],.0021,'stalk',4,caps=(False,False),density=.6)
FORGED={'sack':(sack,0,512,()),'swag':(swag,0,512,()),'grain':(grain,0,512,()),'hay':(hay,0,1024,()),'embers':(embers,1<<30,1024,('glow',)),'helm':(helm,2600,1024,()),'bell':(bell,1500,512,()),'anchor':(anchor,1500,1024,()),'block':(tackle,1400,512,()),'brazier':(brazier,3600,1024,('glow',)),'anvil':(anvil,1300,1024,()),'candle':(candle,1100,256,()),
 'coil':(coil,0,512,()),'netheap':(netheap,0,1024,()),'trap':(trap,0,512,()),'handbasket':(handbasket,0,512,()),'gold':(gold,0,512,()),'plates':(plates,0,256,()),'pitcher':(pitcher,0,512,()),'pewter':(pewter,0,512,()),
 'jug':(jug,0,512,()),'tankard':(tankard,0,512,()),'mug':(mug,0,256,()),'bowl':(bowl,0,256,()),'amphora':(amphora,0,512,()),'grindstone':(grindstone,0,512,()),'flowers':(flowers,0,512,()),'urnflowers':(urnflowers,0,512,()),'herbs':(herbs,0,512,()),'ledger':(ledger,0,256,())}
import hats
STUFF.update(hats.STUFF);DRAWN.update(hats.DRAWN);FORGED.update(hats.HATS)
def forge(name,folder):
 make,tris,px,split=FORGED[name];f=Forge(folder,seed=sum(map(ord,name)));make(f);groups,mats=f.finish(px,split);return groups,mats,px
