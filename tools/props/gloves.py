"""The player's own hands: one closed glove, one open glove bent into three
poses, and a bracer over a quilted sleeve. All right hands, in metres. A closed
hand holds a haft along +y with its wrist towards +z. An open hand points its
fingers at -z, thumb up. The sleeve runs from the wrist along +y."""
from pathlib import Path
import numpy as np
from scene import Scene
from remake import remake,sample,unit
def read(path):
 s=Scene(Path(path));(p,)=s.parts();return p[2],p[3],p[4],p[5],s.maps(p[1])
def cut(v,n,uv,k,keep):
 k=k[keep[k].all(1)];used=np.unique(k);re=np.full(len(v),-1);re[used]=np.arange(len(used));return v[used],n[used],uv[used],re[k]
def mirror(v,n,k):return v*[-1,1,1],n*[-1,1,1],k[:,::-1]
def step(x):x=np.clip(x,0,1);return x*x*(3-2*x)

def fist(path,tris,px,work):
 v,n,uv,k,m=read(path);c=sample(m['colour'],uv)/255;tan=(c[:,0]>.42)&(c[:,0]-c[:,2]>.13)
 # The stick it was drawn holding gives the axis of whatever it holds here.
 o=np.median(v[tan],0);q=(v[tan]-o)[::20];d=np.linalg.svd(q[np.linalg.norm(q[:,[0,2]],axis=1)<.12],full_matrices=False)[2][0];d*=np.sign(d[1])
 far=lambda p:np.linalg.norm((p-o)-((p-o)@d)[:,None]*d,axis=1);r=far(v);near=tan&(r<.05);o=v[near].mean(0)-0*d;r=far(v)
 stick=(r<np.percentile(r[near],96)*1.12)&(tan|(abs((v-o)@d)>.27));v,n,uv,k=cut(v,n,uv,k,~stick)
 # Turn the axis upright, then the wrist towards the player.
 e=unit(np.cross([0,0,1.],d));R=np.stack([e,d,np.cross(e,d)]);v=(v-o)@R.T;n=n@R.T
 v,n,k=mirror(v,n,k);v=v-[0,.055,0];w=v[v[:,1]<-.27].mean(0);a=np.arctan2(w[0],w[2]);C,S=np.cos(-a),np.sin(-a);T=np.array([[C,0,S],[0,1,0],[-S,0,C]]);v=v@T.T*.25;n=n@T.T
 g,c,b,o=remake(v,n,uv,k,m['colour'],m['orm'],tris,px,70,.002,cache=work,tag='fist');m.update(colour=c,normal=b,orm=o,occluded=False,factor=(2.1,1.6,1.22))
 low=g[0][g[0][:,1]<g[0][:,1].min()+.012];print('fist cuff at',low.mean(0).round(4),'size',np.ptp(g[0],0).round(3));return g,m
# How far each joint of the fingers closes: knuckle, middle, tip.
POSES={'open':(.34,.62,.36),'swim':(.08,.16,.12),'hook':(.3,1.5,1.0)}
def palm(path,tris,px,work):
 v,n,uv,k,m=read(path);g,c,b,o=remake(v,n,uv,k,m['colour'],m['orm'],tris,px,70,.002,cache=work,tag='palm');m.update(colour=c,normal=b,orm=o,occluded=False,factor=(1.6,1.42,1.25))
 V,N,T,K=g;V,N,K=mirror(V,N,K);res={}
 for name,bend in POSES.items():
  # Fingers lie side by side, so one bend across the hand closes them all,
  # the little finger a touch further than the first.
  s=np.linspace(-.6,.6,2400);out=V.copy();nn=N.copy();more=1+.9*np.clip(-V[:,0]-.0,-.12,.2)
  for lo in np.unique(np.round(more,2)):
   at=np.abs(more-lo)<=.0051;th=lo*sum(a*step((s-y+w)/(2*w)) for a,y,w in zip(bend,(.1,.225,.325),(.07,.045,.035)));dy=np.gradient(s)
   Y=np.cumsum(np.cos(th)*dy);Z=np.cumsum(np.sin(th)*dy);base=np.interp(0,s,Y);Y-=base;Z-=np.interp(0,s,Z)
   y=V[at,1];a=np.interp(y,s,th);mid=.0;h=V[at,2]-mid;out[at,1]=np.interp(y,s,Y)-h*np.sin(a);out[at,2]=np.interp(y,s,Z)+mid+h*np.cos(a)
   q=N[at];nn[at,1]=q[:,1]*np.cos(a)-q[:,2]*np.sin(a);nn[at,2]=q[:,1]*np.sin(a)+q[:,2]*np.cos(a)
  # The thumb is beside the fingers, not in line with them.
  t=(step((V[:,0]-.13)/.03)*step((.27-V[:,1])/.03))[:,None];out=out*(1-t)+V*t;nn=unit(nn*(1-t)+N*t)
  P=lambda a:np.stack([-a[:,2],a[:,0],-a[:,1]],1);p=P(out-[0,.06,0])*.27;res[name]=(p,P(nn),T,K)
  cuff=p[p[:,2]>p[:,2].max()-.012];print(name,'cuff at',cuff.mean(0).round(4),'size',np.ptp(p,0).round(3))
 return res,m
def sleeve(path,px,work):
 v,n,uv,k,m=read(path);res=[]
 def shape(v,n,along):
  """Straight oval tube to a forearm, along giving metres from the wrist"""
  x,z=v[:,0]/.19,(v[:,2]-.115)/.245;t=along(v[:,1]);R=np.interp(t,[0,.02,.15,.31,.8],[.041,.0415,.05,.061,.082])
  p=np.stack([x*R*.96,t,z*R*1.05],1);q=np.stack([n[:,0]*.19/.045,n[:,1]*np.sign(along(1.)-along(0.)),n[:,2]*.245/.05],1);return p,unit(q)
 body=(v[:,2]>-.137)&(np.hypot(v[:,0]/.19,(v[:,2]-.115)/.245)<1.24)
 for tag,lo,hi,tris,size in (('cuff',-.35,1,5200,px),('quilt',-.35,-.03,1500,px//2)):
  a,b,c,d=cut(v,n,uv,k,body&(v[:,1]>lo)&(v[:,1]<hi)&((abs(v[:,1])<.385)|(np.hypot(v[:,0]/.19,(v[:,2]-.115)/.245)>.8)))
  S=.385;p,q=shape(a,b,lambda y:(.406-y)*S);d=d[:,::-1]
  g,cc,nb,oo=remake(p,q,c,d,m['colour'],m['orm'],tris,size,75,.002,cache=work,tag='sleeve '+tag);mm=dict(m,colour=cc,normal=nb,orm=oo,occluded=False,name=tag,factor=(1.4,1.32,1.25))
  if tag=='cuff':res.append(([g],mm));continue
  # Further up, the same stretch of quilting is laid end to end, each piece
  # the mirror image of the last so that the stitching carries on.
  V,N,T,K=g;end=(.406+.35)*S;long=(.35-.03)*S;more=[]
  for i in range(3):
   flip=i%2==0;t=V[:,1];new=(2*end-t) if flip else t;new=new+(i-(0 if flip else 1))*long+(0 if flip else 2*long-0*long) if not flip else new+i*long
   R=lambda t:np.interp(t,[0,.02,.15,.31,.8],[.041,.0415,.05,.061,.082]);f=(R(new)/R(t))[:,None];p=np.c_[V[:,0]*f[:,0],new,V[:,2]*f[:,0]]
   more.append((p,N*[1,-1 if flip else 1,1],T,K[:,::-1] if flip else K));print('quilt',i,new.min().round(3),new.max().round(3))
  res.append((more,mm))
 return res
