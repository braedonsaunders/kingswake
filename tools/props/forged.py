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
}
scans={}
def scan(folder,name):
 if name not in scans:
  d=Path(folder)/name
  c=np.asarray(Image.open(d/'Diffuse.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(np.float32)/255
  g=c@np.array([.3,.59,.11],np.float32);n=np.asarray(Image.open(d/'nor_gl.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(np.float32)/127.5-1
  scans[name]=((g/g.mean()),c/np.maximum(g[...,None],.02),n)
 return scans[name]
def noise(shape,cell,rng):
 """Smooth noise of unit spread with features about cell pixels wide."""
 a=nd.gaussian_filter(rng.standard_normal(shape).astype(np.float32),cell,mode='wrap');return a/max(1e-6,a.std())

class Forge:
 def __init__(self,folder,seed=3):self.folder=folder;self.charts=[];self.rng=np.random.default_rng(seed);self.m=np.eye(4)
 def at(self,m):
  """Everything after this is placed by a 4 x 4 matrix."""
  self.m=np.asarray(m,float);return self
 def loft(self,rings,stuff,caps=(True,True),crease=38,grain=0,density=1.,shut=True,fix=True,ribs=True):
  """rings: M loops of S points, counter-clockwise seen from their far end"""
  P=np.asarray(rings,float)
  if fix:
   # Whichever way round the loops were given, the outside faces out.
   a,b,c,d=P[:-1],np.roll(P[:-1],-1,1),np.roll(P[1:],-1,1),P[1:];vol=(np.cross(b,c)*a).sum()+(np.cross(c,d)*a).sum()
   for ring,way in ((P[0],-1),(P[-1],1)):m=ring.mean(0);vol+=way*(np.cross(ring,np.roll(ring,-1,0))*m).sum()
   if vol<0:P=P[:,::-1]
  if shut:P=np.concatenate([P,P[:,:1]],1)
  P=P@self.m[:3,:3].T+self.m[:3,3]
  self.charts.append(dict(p=P,stuff=stuff,crease=crease,grain=grain,density=density,shut=shut,ribs=ribs))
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
 def sweep(self,path,size,stuff,n=10,square=0,up=(0,1,0),caps=(True,True),closed=False,**k):
  """size: radius, (width, height) or a function of 0 to 1 giving either"""
  path=np.asarray(path,float);m=len(path);res=[];c=np.array(up,float)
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
   p=c['p'];s=max(2,int(max(np.ptp(p.reshape(-1,3),0).max()/.012,2)));m=nd.zoom(p,(min(40,max(2,s))/p.shape[0],min(40,max(8,s))/p.shape[1],1),order=1);cloud.append(m.reshape(-1,3))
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
   p=c['p'];m,s=p.shape[:2];x,y,w,h=c['box'];ids=np.arange(m*s).reshape(m,s);weld=ids.copy()
   if c['shut']:weld[:,-1]=weld[:,0]
   q=np.stack([ids[:-1,:-1],ids[:-1,1:],ids[1:,1:],ids[1:,:-1]],-1).reshape(-1,4);k=np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]]);v=p.reshape(-1,3)
   area=np.linalg.norm(np.cross(v[k[:,1]]-v[k[:,0]],v[k[:,2]]-v[k[:,0]]),axis=1);k=k[area>1e-12]
   n=normals(v,weld.ravel()[k],c['crease'])
   ss=c['s']/max(c['s'][-1],1e-9);tt=c['t']/max(c['t'][-1],1e-9);S,T=np.meshgrid(ss,tt,indexing='ij')
   uv=np.stack([x+S*(w-1)+.5,y+T*(h-1)+.5],-1) if c['turn'] else np.stack([x+T*(w-1)+.5,y+S*(h-1)+.5],-1);uv=uv.reshape(-1,2)/px
   key=np.concatenate([k.reshape(-1,1),np.round(n.reshape(-1,3)*400).astype(int)],1);_,first,back=np.unique(key,axis=0,return_index=True,return_inverse=True)
   V.append(v[k.ravel()[first]]);NN.append(n.reshape(-1,3)[first]);UV.append(uv[k.ravel()[first]]);K.append(back.reshape(-1,3)+base);base+=len(first)
   self.paint(c,p,(C,R,M,O,N,done),tree,cloud,reach)
  # Bleed past the edge of each chart.
  near=nd.distance_transform_edt(~done,return_distances=False,return_indices=True);C,R,M,O,N=(a[near[0],near[1]] for a in (C,R,M,O,N))
  im=lambda a:Image.fromarray((a.clip(0,1)*255+.5).astype(np.uint8))
  return (np.vstack(V),np.vstack(NN),np.vstack(UV),np.vstack(K)),dict(colour=im(C),normal=im(unit(N)*.5+.5),orm=im(np.dstack([O,R,M])),factor=(1,1,1),rough=1,metal=1,occluded=True)
 def paint(self,c,p,sheets,tree,cloud,reach):
  C,R,M,O,N,done=sheets;x,y,w,h=c['box'];tone,worn,rough,shine,metal,name,unit_,show=STUFF[c['stuff']];rng=self.rng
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
  wear=np.clip(edge*1.25*(.35+.65*np.clip(ragged,0,1.6)),0,1);grime=np.clip(dirt*(.7+.4*ragged)+(1-ao)*.55,0,.9)*(.22 if c['stuff']=='wax' else 1)
  col=np.array(tone,np.float32)/255*L[...,None]*Tn*(1+.07*noise((A,B),23,rng)[...,None])
  col=col*(1-wear[...,None])+np.array(worn,np.float32)/255*(.86+.14*L[...,None])*wear[...,None]
  if c['stuff']=='glow':
   # A live coal: black crust, red heat, yellow in the cracks.
   heat=(.5+.3*noise((A,B),5,rng)+.22*noise((A,B),1.6,rng)).clip(0,1)[...,None];col=np.where(heat<.5,np.array((.09,.012,.004))*(1-heat*2)+np.array((.95,.2,.03))*heat*2,np.array((.95,.2,.03))*(2-heat*2)+np.array((1.,.66,.24))*(heat*2-1))
  else:col=col*(1-.72*grime[...,None])+np.array((26,20,14),np.float32)/255*.3*grime[...,None]
  ro=np.clip(rough+(1-L)*.18-wear*(rough-shine)+grime*.3+.03*noise((A,B),6,rng),.12,1);nm=np.stack([pick(bump[...,z]) for z in range(3)],-1)*np.array([.7*show,.7*show,1])
  if c['turn']:put=lambda a:np.swapaxes(a,0,1);nm=nm[...,[1,0,2]] if name=='rough_wood' else nm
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
FORGED={'embers':(embers,1<<30,1024,('glow',)),'helm':(helm,2600,1024,()),'bell':(bell,1500,512,()),'anchor':(anchor,1500,1024,()),'block':(tackle,1400,512,()),'brazier':(brazier,3600,1024,('glow',)),'anvil':(anvil,1300,1024,()),'candle':(candle,1100,256,())}
def forge(name,folder):
 make,tris,px,split=FORGED[name];f=Forge(folder,seed=sum(map(ord,name)));make(f);groups,mats=f.finish(px,split);return groups,mats,px
