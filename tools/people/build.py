#!/usr/bin/env python3
"""Turn generated people into characters the game can animate.

 build.py <work dir> <gltfpack> <models dir> <pose model> [name,name] [face_landmarker.task]

Each model is a photographic figure of a million triangles standing with its arms
a little out. This finds the joints in the picture it was made from, works out
through the inside of the body which bone every part belongs to, rebuilds it as a
small mesh with the picture painted back on, and moves it into the standing pose
of the game's own skeleton. Every walk, swing and stroke the game knows then fits.

Pass the face landmarker for all twenty adult models. It reconstructs the face from the front view
before simplification. After packing, run faces.mjs, faces.py and wardrobe.py
in order to fit the eyelids and the dyes to the new surface.

public/people/<name>.bin   three levels of detail, 24 bytes a vertex: position
   (3 x int16 over the box), metalness, normal (3 x int8), spare, uv (2 x uint16), 4 joints, 4 weights
public/people/<name>.{c,n}.ktx2   colour with roughness, and surface normal"""
import io,json,struct,sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse import coo_matrix,csr_matrix
from scipy.sparse.csgraph import connected_components,dijkstra
root=Path(__file__).resolve().parents[2];sys.path.insert(0,str(root/'tools/props'));sys.path.insert(0,str(Path(__file__).parent))
from scene import Scene,setup
from remake import remake,coarser,unit,weld
from cast import CAST
work,packer,models,poser=Path(sys.argv[1]),sys.argv[2],Path(sys.argv[3]),sys.argv[4]
only=sys.argv[5].split(',') if len(sys.argv)>5 else list(CAST)
faceModel=sys.argv[6] if len(sys.argv)>6 else None
work.mkdir(parents=True,exist_ok=True);setup(work,packer);out=root/'public/people';out.mkdir(parents=True,exist_ok=True)
sys.argv=['build.py',str(work),packer,''];space={'__file__':str(root/'tools/materials/build.py')};code=(root/'tools/materials/build.py').read_text();exec(code[:code.index('for name in sys.argv[3:]')],space);space['out']=out

def landmarks(im):
 import mediapipe as mp
 from mediapipe.tasks.python import vision,BaseOptions
 P=vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=poser)))
 r=P.detect(mp.Image(image_format=mp.ImageFormat.SRGB,data=np.asarray(im.convert('RGB')).copy())).pose_landmarks[0]
 names=dict(nose=0,ear1=7,ear2=8,shoulder1=11,shoulder2=12,elbow1=13,elbow2=14,wrist1=15,wrist2=16,pinky1=17,pinky2=18,index1=19,index2=20,hip1=23,hip2=24,knee1=25,knee2=26,ankle1=27,ankle2=28,toe1=31,toe2=32)
 return {k:np.array([r[i].x,r[i].y]) for k,i in names.items()}

class Camera:
 """The one the model was made through: 20 degrees, looking along the z axis"""
 def __init__(self,side,fov,far,im):
  self.side,self.t,self.far=side,np.tan(fov/2),far;self.im=np.asarray(im.convert('RGBA')).astype(np.float32);self.px=self.im.shape[0]
 def see(self,v):
  z=self.far-self.side*v[:,2];return np.c_[(self.side*v[:,0]/(z*self.t)*.5+.5)*self.px,(.5-v[:,1]/(z*self.t)*.5)*self.px],z
 def ray(self,p,z):
  """Where the picture's point p (0..1) lies at depth z"""
  d=self.far-self.side*z;return np.array([(p[0]*2-1)*self.t*d*self.side,(1-p[1]*2)*self.t*d,z])
def depths(cam,v):
 """Nearest surface seen from the camera at each pixel, splatted from a dense mesh"""
 p,z=cam.see(v);n=cam.px;i=np.clip(p.astype(int),0,n-1);d=np.full((n,n),9.,np.float32);np.minimum.at(d,(i[:,1],i[:,0]),z)
 return nd.minimum_filter(d,3)

def paint(cams,v,n,rgb,portrait):
 """A painter for remake(): the photographs where they saw the surface, evened
 out to the tones of the model, and the model's own colour everywhere else"""
 views=[]
 for cam in cams:
  d=depths(cam,v);p,z=cam.see(v);i=np.clip(p.astype(int),0,cam.px-1);seen=z<d[i[:,1],i[:,0]]+.006
  own=np.zeros((cam.px,cam.px,3),np.float32);cnt=np.zeros((cam.px,cam.px),np.float32)
  np.add.at(own,(i[seen,1],i[seen,0]),rgb[seen]);np.add.at(cnt,(i[seen,1],i[seen,0]),1)
  hit=(cnt>0)&(cam.im[...,3]>250);own[hit]/=cnt[hit][:,None];own[~hit]=0;photo=cam.im[...,:3]*hit[...,None];s=cam.px/70
  w=nd.gaussian_filter(hit.astype(np.float32),s)+1e-4;even=np.dstack([nd.gaussian_filter(own[...,c],s)/w for c in range(3)])+4;had=np.dstack([nd.gaussian_filter(photo[...,c],s)/w for c in range(3)])+4
  sharp=cam.im[...,:3]*np.clip(even/had,.5,1.5);solid=nd.binary_erosion(cam.im[...,3]>250,iterations=3)
  views.append((cam,d,sharp,solid))
 def f(pos,nor,C):
  total=np.zeros((len(pos),1),np.float32);mix=np.zeros_like(C)
  for cam,d,im,solid in views:
   eye=np.array([0,0,cam.side*cam.far]);to=unit(eye-pos);face=(to*nor).sum(1);p,z=cam.see(pos);q=p-.5;x=np.clip(np.floor(q[:,0]).astype(int),0,cam.px-2);y=np.clip(np.floor(q[:,1]).astype(int),0,cam.px-2)
   fx=(q[:,0]-x)[:,None];fy=(q[:,1]-y)[:,None];s=(im[y,x]*(1-fx)+im[y,x+1]*fx)*(1-fy)+(im[y+1,x]*(1-fx)+im[y+1,x+1]*fx)*fy
   t=np.clip((face-.28)/.34,0,1);w=(t*t*(3-2*t)*(z<d[y,x]+.009)*solid[y,x])[:,None]
   if portrait and cam.side==1:
    # Project the reference through its own lens, including skin that the
    # old mesh hid behind a fold. Feather into the side view at the ears.
    blend=portrait.blend(pos)*solid[y,x]
    weight=blend*np.clip((face+.18)/.46,0,1)
    w=np.maximum(w,weight[:,None])
    raw=cam.im[...,:3]
    skin=(raw[y,x]*(1-fx)+raw[y,x+1]*fx)*(1-fy)+(raw[y+1,x]*(1-fx)+raw[y+1,x+1]*fx)*fy
    s+=(skin*.94-s)*blend[:,None]*.85
   mix+=s*w;total+=w
  k=np.minimum(total,1)
  colour=C*(1-k)+mix/np.maximum(total,1e-6)*k
  return portrait.shade(pos,colour) if portrait else colour
 return f

CELL=.8 # centimetres
def innards(v):
 """Fill the closed skin with cells and join each to its neighbours"""
 lo=v.min(0)-2*CELL;size=np.ceil((np.ptp(v,axis=0)+4*CELL)/CELL).astype(int)+1;g=np.zeros(size,bool);i=((v-lo)/CELL).astype(int);g[i[:,0],i[:,1],i[:,2]]=True
 # Close pinholes to find the inside, level by level as well as whole, but keep
 # none of what the closing itself added: that would join a sleeve to a hip.
 shut=nd.binary_closing(g,iterations=2);deep=nd.binary_fill_holes(shut)
 for y in range(size[1]):deep[:,y]|=nd.binary_fill_holes(nd.binary_closing(g[:,y],iterations=2))
 g|=nd.binary_opening(deep&~shut)
 ids=np.full(size,-1);at=np.argwhere(g);ids[g]=np.arange(len(at));rows=[]
 for dx in (0,1):
  for dy in (-1,0,1):
   for dz in (-1,0,1):
    if (dx,dy,dz)<=(0,0,0):continue
    q=at+[dx,dy,dz];j=ids[q[:,0],q[:,1],q[:,2]];on=j>=0;rows.append((np.flatnonzero(on),j[on],np.full(on.sum(),CELL*np.sqrt(dx*dx+dy*dy+dz*dz))))
 a,b,w=[np.concatenate(c) for c in zip(*rows)];return lo,ids,at*CELL+lo+CELL/2,coo_matrix((np.r_[w,w],(np.r_[a,b],np.r_[b,a])),shape=(len(at),)*2).tocsr()

# The game's standing pose in centimetres. -1 is the hand that holds the tool.
def rest(shoulder,hip):
 j={'hips':(0,94,0),'chest':(0,108,0),'head':(0,154,0)}
 for s in (-1,1):j.update({f'thigh{s}':(hip*s,94,0),f'calf{s}':(hip*s,51,0),f'foot{s}':(hip*s,8,0),f'arm{s}':(shoulder*s,146,0),f'elbow{s}':(shoulder*s,115,0),f'hand{s}':(shoulder*s,88,0),f'curl{s}':(shoulder*s,79.4,0),f'tip{s}':(shoulder*s,75.4,0)})
 return {k:np.array(v,float) for k,v in j.items()}
def turn(a,b):
 """Shortest rotation taking direction a to b"""
 a,b=unit(a),unit(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)

def mend(P,N,T,w,K,before,trunk):
 """Close what a cut left open: the side of a coat and the inside of a sleeve.
 Each opening gets a patch that starts at its rim, so the cloth runs on inward."""
 flat=lambda k:k.ravel();every=np.r_[flat(K),flat(before)];used,back=np.unique(every,return_inverse=True);_,first,same=np.unique(np.round(P[used]/2e-3).astype(np.int64),axis=0,return_index=True,return_inverse=True)
 at=same.reshape(-1)[back.reshape(-1)];now=at[:K.size].reshape(-1,3);was=at[K.size:].reshape(-1,3)
 def rim(k):
  a=k[:,[0,1,2]].ravel();b=k[:,[1,2,0]].ravel();have=set(zip(b.tolist(),a.tolist()));return {(x,y):i for i,(x,y) in enumerate(zip(a.tolist(),b.tolist())) if x!=y and (x,y) not in have}
 open_=rim(now);old=rim(was);fresh=[q for q in open_ if q not in old];out={}
 for x,y in open_:out.setdefault(x,[]).append(y)
 done=set();add=[[] for _ in range(4)];tris=[];n=len(P);holes=0
 for q in fresh:
  if q in done:continue
  loop=[q];done.add(q);seen={q[0]:0}
  while loop[-1][1]!=q[0]:
   here=loop[-1][1];ways=[y for y in out.get(here,[]) if (here,y) not in done]
   if not ways:loop=None;break
   e=(here,ways[0]);done.add(e);loop.append(e)
  if not loop or len(loop)<3:continue
  corner=[open_[e] for e in loop];face=[c//3 for c in corner];a=np.array([K[f,c%3] for f,c in zip(face,corner)]);b=np.array([K[f,(c+1)%3] for f,c in zip(face,corner)])
  size=np.linalg.norm(P[b]-P[a],axis=1);holes+=1
  # A torn rim is all teeth: a second ring, smoothed, keeps the patch from folding.
  m=len(loop);mid=(P[a]*size[:,None]).sum(0)/size.sum();ring=P[a].copy()
  for _ in range(max(2,m//5)):ring=.5*ring+.25*(np.roll(ring,1,0)+np.roll(ring,-1,0))
  ring=mid+(ring-mid)*.55;nor=unit(N[a]);tone=unit(nor.sum(0)[None])[0];ww=w[a].copy();core=ww.mean(0)
  if ww[:,trunk].sum()>ww.sum()*.5:core[~trunk]=0
  core/=core.sum()
  for i in range(m):
   j=(i+1)%m;ta,tb=T[a[i]],T[b[i]];tm=(ta+tb)/2;base=n+len(add[0])
   for pos,nr,uv,wt in ((P[b[i]],N[b[i]],tb,w[b[i]]),(P[a[i]],N[a[i]],ta,w[a[i]]),(ring[i],nor[i]+tone,ta*.75+tb*.25,.5*(ww[i]+core)),(ring[j],nor[j]+tone,tb*.75+ta*.25,.5*(ww[j]+core)),(mid,tone,tm,core)):
    add[0].append(pos);add[1].append(nr);add[2].append(uv);add[3].append(wt)
   tris+=[[base,base+1,base+2],[base,base+2,base+3],[base+3,base+2,base+4]]
 if not tris:return P,N,T,w,K
 print('   mended',holes,'openings,',len(tris),'triangles');return np.r_[P,add[0]],np.r_[N,unit(np.array(add[1]))],np.r_[T,add[2]],np.r_[w,add[3]],np.r_[K,np.array(tris,K.dtype)]
def build(name,e):
 s=Scene(models/(name+'.glb'));(_,m,v,n,uv,k),=s.parts();maps=s.maps(m);X=s.doc['extras']['assetfurnace_views'];views=[Image.open(io.BytesIO(s.view(f['bufferView'])[0])) for f in X['frames']]
 fov=X['camera_angle_x'];far=abs(X['frames'][0]['transform_matrix'][1][3]);cams=[Camera(1,fov,far,views[0])]+([Camera(-1,fov,far,views[1])] if len(views)>1 else [])
 L=landmarks(Image.alpha_composite(Image.new('RGBA',views[0].size,(150,150,150,255)),views[0].convert('RGBA')));front,fz=cams[0].see(v)
 # A joint lies halfway through the body behind its point in the picture.
 def inside(p,r=.012):
  near=np.hypot(*(front/cams[0].px-p).T)<r;z=v[near,2];z0,z1=np.percentile(z,[3,97]) if near.any() else (0,0);return cams[0].ray(p,(z0+z1)/2)
 J={q:inside(p) for q,p in L.items() if q not in('nose','ear1','ear2')}
 floor=v[:,1].min();hip=(J['hip1']+J['hip2'])/2;neck=(J['shoulder1']+J['shoulder2'])/2
 legs=np.mean([np.linalg.norm(J[f'hip{i}']-J[f'knee{i}'])+np.linalg.norm(J[f'knee{i}']-J[f'ankle{i}']) for i in (1,2)]);S=e.get('scale',1)*(146-8)/(neck[1]-hip[1]+legs)
 # From here on in centimetres, facing -z like every figure in the game.
 R=np.array([[-1,0,0],[0,1,0],[0,0,-1]]);move=lambda p:(p-[hip[0],floor,hip[2]])@R*S
 J={q:move(p) for q,p in J.items()};V=move(v);hip,neck=[move(p) for p in (hip,neck)]
 # Source joints under the game's names: the wearer's left side is at -x now.
 up=unit(neck-hip);span=neck-hip;src={'hips':hip,'chest':hip+span*(14/52),'head':neck+up*8*np.linalg.norm(span)/52}
 for i,sd in ((1,-1),(2,1)):
  sh,el,wr,kn=J[f'shoulder{i}'],J[f'elbow{i}'],J[f'wrist{i}'],(J[f'index{i}']+J[f'pinky{i}'])/2;sh=sh-[0,2.2,0]+[-sd*1.4,0,0];d=unit(kn-wr)
  far_=((V-wr)@d)[np.linalg.norm(V-wr-np.clip((V-wr)@d,0,24)[:,None]*d,axis=1)<7];tip=np.percentile(far_,99.6);grip=wr+d*min(9.2,tip*.5)
  src.update({f'arm{sd}':sh,f'elbow{sd}':el,f'hand{sd}':wr,f'curl{sd}':grip,f'tip{sd}':grip+d*(tip-np.linalg.norm(grip-wr))*.45,f'end{sd}':wr+d*tip})
  src.update({f'thigh{sd}':J[f'hip{i}'],f'calf{sd}':J[f'knee{i}'],f'foot{sd}':J[f'ankle{i}'],f'toe{sd}':J[f'toe{i}']})
 shoulder=round(float(np.mean([abs(src[f'arm{s}'][0]) for s in (-1,1)]))+e.get('wide',0),1);hipx=9.6;dst=rest(shoulder,hipx)
 # How far is every cell from every bone, going only through the body?
 lo,ids,at,graph=innards(V);bones=list(dst);top=V[:,1].max();far=[];from scipy.spatial import cKDTree as KD
 tree=KD(at)
 def line(*p):
  q=np.concatenate([a+(b-a)*np.linspace(0,1,max(2,int(np.linalg.norm(b-a)/CELL*1.5)))[:,None] for a,b in zip(p[:-1],p[1:])]);d,i=tree.query(q);return np.unique(i[d<3.5])
 lerp=lambda a,b,t:a+(b-a)*t
 for b in bones:
  sd=b[-2:] if b[-2:]=='-1' else b[-1:];g=src.get
  if b=='hips':q=line(lerp(src['thigh-1'],src['thigh1'],.12)+[0,3,0],lerp(src['thigh-1'],src['thigh1'],.88)+[0,3,0]);q=np.r_[q,line(hip,lerp(hip,src['chest'],.8))]
  elif b=='chest':q=np.r_[line(src['chest'],lerp(neck,src['head'],.2)),line(lerp(neck,src['arm-1'],.72),neck,lerp(neck,src['arm1'],.72))]
  elif b=='head':q=line(src['head'],[src['head'][0],top-3,src['head'][2]])
  else:
   nx={'thigh':'calf','calf':'foot','foot':'toe','arm':'elbow','elbow':'hand','hand':'curl','curl':'tip','tip':'end'}[b[:-len(sd)]]+sd
   q=line(lerp(g(b),g(nx),.06),lerp(g(b),g(nx),.94 if b[:3]!='tip' else 1))
  if not len(q):raise SystemExit(name+' is hollow at '+b)
  far.append(dijkstra(graph,indices=q,min_only=True,limit=120.))
 D=np.minimum(np.array(far).T,1e3)
 # Skirts and coats hang from the waist but swing with the legs inside them, so
 # legs also reach through the air. An arm never owns more than its own sleeve.
 for i,bn in enumerate(bones):
  if bn.startswith(('thigh','calf','foot')):
   sd=bn[-2:] if bn[-2:]=='-1' else bn[-1:];nx={'thigh':'calf','calf':'foot','foot':'toe'}[bn[:-len(sd)]]+sd;a,b_=src[bn],src[nx];t=np.clip(((at-a)@(b_-a))/((b_-a)@(b_-a)),0,1)[:,None];D[:,i]=np.minimum(D[:,i],1.35*np.linalg.norm(at-a-(b_-a)*t,axis=1)+2)
 W=(1/(D+.6))**e.get('tight',5.5);sleeve=e.get('sleeve',15)
 for i,bn in enumerate(bones):
  if bn.startswith(('arm','elbow','hand','curl','tip')):W[:,i]*=np.clip((sleeve-D[:,i])/5,0,1)
 W/=W.sum(1,keepdims=True)
 # Photographs, then the small mesh.
 from remake import sample
 rgb=sample(maps['colour'],uv)
 portrait=None
 if faceModel:
  from portrait import Portrait
  portrait=Portrait(faceModel,cams[0],v)
 (P,N,T,K),c,b,o=remake(v,n,uv,k,maps['colour'],maps['orm'],e.get('tris',14000),e.get('px',2048),
  crease=115,keep=.004,cache=work,tag=name+str(e.get('face',1.7))+(' portrait6' if portrait else ''),surface=portrait,
  swell=lambda p:np.where(((p@R*S)[:,1]-(0)>0)&(move(p)[:,1]>src['head'][1]-3),e.get('face',1.7),1.),painter=paint(cams,v,n,rgb,portrait),bare=-.12,prize=(float(floor+(src['head'][1]-1)/S),float(4/S),e.get('prize',2.)))
 P=move(P);N=N@R
 # Ask just under the skin, so a cuff beside a hip stays with its arm.
 under=P-N*1.1;_,near=tree.query(under,6);d=np.linalg.norm(at[near]-under[:,None],axis=2)+.2;q=1/d**2;q/=q.sum(1,keepdims=True);w=(W[near]*q[...,None]).sum(1)
 # Even the weights out a little along the skin, seams included.
 pv,pk=weld(P,K,1e-3);_,back=KD(pv).query(P);A=coo_matrix((np.ones(len(pk)*6),(pk[:,[0,1,2,1,2,0]].ravel(),pk[:,[1,2,0,0,1,2]].ravel())),shape=(len(pv),)*2).tocsr();A=A.multiply(1/np.maximum(A.sum(1),1)).tocsr()
 pw=np.zeros((len(pv),len(bones)));pw[back]=w
 for _ in range(3):pw=.5*pw+.5*(A@pw)
 w=pw[back];cut=np.sort(w,1)[:,-4][:,None];w=np.where(w>=np.maximum(cut,.012),w,0);w/=w.sum(1,keepdims=True)
 # Where a cuff touches a hip the generator fused them. A forearm shares nothing
 # with the trunk, so each such point picks a side and the skin between is cut.
 fore=np.array([b.startswith(('elbow','hand','curl','tip')) for b in bones]);upper=np.array([b.startswith('arm') for b in bones]);trunk=~fore&~upper
 def side(w):
  f,t=w[:,fore].sum(1),w[:,trunk].sum(1);mine=f>t;w=w.copy();w[np.ix_(mine,trunk)]=0;w[np.ix_(~mine,fore)]*=np.where(t[~mine]>.04,0,1)[:,None];w[w.sum(1)<=0,0]=1;return w/w.sum(1,keepdims=True)
 def whole_(k,w):
  f,t,u=w[:,fore].sum(1)[k],w[:,trunk].sum(1)[k],w[:,upper].sum(1)[k];return k[~((f.max(1)>.3)&(t.max(1)>.3))]
 w=side(w);P,N,T,w,K=mend(P,N,T,w,whole_(K,w),K,trunk)
 # Straighten the limbs: every bone carries its own part to where the game wants it.
 tail={'hips':'chest','chest':'head'};carried=[]
 for i,bn in enumerate(bones):
  sd=bn[-2:] if bn[-2:]=='-1' else bn[-1:];stem=bn if bn in('hips','chest','head') else bn[:-len(sd)];a=src[bn];z=dst[bn];M=np.eye(3)
  nx={'thigh':'calf','calf':'foot','arm':'elbow','elbow':'hand'}.get(stem)
  if stem in tail:
   f=(dst[tail[stem]]-z);g=src[tail[stem]]-a;t=turn(g,f);k1=np.linalg.norm(f)/np.linalg.norm(g);u=unit(f);M=(np.eye(3)+(k1-1)*np.outer(u,u))@t;q=t
  elif nx:
   f=dst[nx+sd]-z;g=src[nx+sd]-a;t=turn(g,f);k1=np.linalg.norm(f)/np.linalg.norm(g);u=unit(f);M=(np.eye(3)+(k1-1)*np.outer(u,u))@t;q=t
  elif stem in('hand','curl','tip'):q=M=turn(src['end'+sd]-src['hand'+sd],[0,-1,0]);z=dst['hand'+sd]+M@(a-src['hand'+sd]) if stem!='hand' else z
  else:q=M=np.eye(3)
  if stem in('curl','tip'):dst[bn]=z
  carried.append((a,M,z,q))
 def pose(P,N,w):
  pos=np.zeros_like(P);nor=np.zeros_like(P)
  for i,(a,M,z,q) in enumerate(carried):pos+=w[:,i:i+1]*((P-a)@M.T+z);nor+=w[:,i:i+1]*(N@q.T)
  return pos,unit(nor)
 pos,nor=pose(P,N,w);sink=min(0,pos[:,1].min());pos[:,1]-=sink
 blob=bytearray();lods=[];count=0;lo,hi=pos.min(0),pos.max(0);near=KD(P);px=c.width;strip=px//4
 # Under the main picture runs a strip with a small one for each coarser copy.
 deep=px+strip;sheets=[(np.zeros((deep,px,3),np.uint8)) for _ in range(3)]
 for sheet,im in zip(sheets,(c,b,o)):sheet[:px]=np.asarray(im)
 sheets[1][px:]=(128,128,255);whole=[dict(colour=c,normal=b,orm=o)]
 idx=[];verts=[]
 for level,want in enumerate((len(K),e.get('tris',14000)//4,e.get('tris',14000)//14)):
  if level:
   (p,nn,t,kk),*ims=coarser([(P,N,T,K)],whole,want,strip,crease=80,cache=work,tag=name);x=(level-1)*strip
   for sheet,im in zip(sheets,ims):sheet[px:,x:x+strip]=np.asarray(im)
   t=np.c_[(t[:,0]*strip+x)/px,(t[:,1]*strip+px)/deep]
  else:p,nn,t,kk=P,N,T*[1,px/deep],K
  _,j=near.query(p);ww=w[j]
  if level:p,nn,t,ww,kk=mend(p,nn,t,ww,whole_(kk,ww),kk,trunk)
  p,nn=pose(p,nn,ww);p[:,1]-=sink;p=np.clip(p,lo,hi);top4=np.argsort(-ww,1)[:,:4];q=np.take_along_axis(ww,top4,1);q=np.round(q/q.sum(1,keepdims=True)*255).astype(int);q[:,0]+=255-q.sum(1)
  if name=='merchant':
   # Two straps from the back view emerge through the crown. Tuck their
   # ends under the wool at all three distances, before quantisation.
   x,y,z=p.T
   strap=((x>6.1)&(z>2.9)&(z<6.2))|(x<-10.)
   tuck=strap*np.clip((y-180.)/2.,0,1)
   p[:,0]-=(x+.8)*.48*tuck
   p[:,1]-=(y-180.)*.78*tuck
   p[:,2]-=(z+2.)*.5*tuck
  rec=np.zeros(len(p),dtype=[('p','<i2',3),('m','<i2'),('n','i1',4),('t','<u2',2),('j','u1',4),('w','u1',4)])
  rec['p']=np.round((p-lo)/(hi-lo)*65535-32768).clip(-32768,32767);rec['n'][:,:3]=np.round(unit(nn)*127);rec['t']=np.round(t.clip(0,1)*65535);rec['j']=top4;rec['w']=q
  if name in ('brute','raider'):
   # Simplification can free a scrap of beard or armour. Test adjacency
   # across UV seams after the last weld at each viewing distance.
   _,ids=np.unique(rec['p'],axis=0,return_inverse=True)
   a,b,c=ids.reshape(-1)[kk].T
   graph=coo_matrix((np.ones(len(a)*2),(np.r_[a,b],np.r_[b,c])),shape=(ids.max()+1,)*2)
   _,group=connected_components(graph,directed=False)
   kk=kk[group[a]==np.bincount(group[a]).argmax()]
  h=(t.clip(0,1)*[px-1,deep-1]).astype(int);rec['m']=sheets[2][h[:,1],h[:,0],2].astype(int)*128
  lods.append([len(idx),kk.size,count,len(p)]);idx.extend((kk.ravel()+count).tolist());verts.append(rec.tobytes());count+=len(p)
 (out/(name+'.bin')).write_bytes(struct.pack('<2I',count,len(idx))+b''.join(verts)+np.array(idx,np.uint32).tobytes())
 Image.fromarray(np.dstack([sheets[0],np.maximum(sheets[2][...,1],70)])).save(work/(name+'.c.png'));nn=np.asarray(Image.fromarray(sheets[1]).resize((px//2,deep//2),Image.LANCZOS));Image.fromarray(np.dstack([nn[...,0]]*3+[nn[...,1]])).save(work/(name+'.n.png'))
 space['ktx'](work/(name+'.c.png'),name+'.c','color');space['ktx'](work/(name+'.n.png'),name+'.n','attrib')
 print(f'{name:10}',*[l[1]//3 for l in lods],'tris, height %.0f, shoulders %.1f, scale %.0f'%(hi[1],shoulder,S),(out/(name+'.bin')).stat().st_size>>10,'KB',flush=True)
 return {'low':[round(float(x)/100,4) for x in lo],'high':[round(float(x)/100,4) for x in hi],'lods':lods,'shoulder':shoulder,'joints':{b:[round(float(x),2) for x in dst[b]] for b in bones}}
book_=root/'src/cast.js';book=json.loads(book_.read_text().split('export default ',1)[1]) if book_.exists() else {}
for name in only:
 if not (models/(name+'.glb')).exists():print('missing',name);continue
 book[name]=build(name,CAST[name])
 book_.write_text('// Written by tools/people/build.py\nexport default '+json.dumps(book,separators=(',',':'))+'\n')
