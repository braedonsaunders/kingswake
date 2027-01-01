#!/usr/bin/env python3
"""Everything the people of the lake are made of, ready for the game.

 build.py <workspace> <gltfpack> [body] [heads[=ids]] [portraits[=ids]] [wear[=ids]] [outerwear] [wild] [trappings]

One body from MakeHuman (CC0), its shapes, garments bound to it, and the
photographed heads of Microsoft Rocketbox (MIT) welded to a ring of its neck.
Writes public/folk/*.bin, *.ktx2 and shared/folkBook.js."""
import json,os,struct,subprocess,sys,zlib
from pathlib import Path
from multiprocessing import Pool
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
here=Path(__file__).resolve().parent;root=here.parents[1];sys.path[:0]=[str(here),str(root/'tools')]
import ktx,heads as RB,wrap as W
from heads import clip,split
from human import Human,Cloth,metres,normals
from closet import CLOSET
linear,srgb,lum,ramp=RB.linear,RB.srgb,RB.lum,RB.ramp
RING=[757,758,821,827] # where the head is welded on
SEXES='mwc';JOINTS=['hips','chest','head','thigh-1','calf-1','foot-1','arm-1','elbow-1','hand-1','curl-1','tip-1','thigh1','calf1','foot1','arm1','elbow1','hand1','curl1','tip1']
AXES={'m':dict(fat=dict(weight=1.),thin=dict(weight=0.),strong=dict(muscle=1.),slight=dict(muscle=0.),old=dict(age=.92)),
 'w':dict(fat=dict(weight=1.),thin=dict(weight=0.),strong=dict(muscle=1.),slight=dict(muscle=0.),old=dict(age=.92),full=dict(cup=1.),flat=dict(cup=0.)),
 'c':dict(fat=dict(weight=1.),thin=dict(weight=0.),old=dict(age=.36))}
# One slider each: what it adds at one end and what at the other.
both=lambda a,b:([a.replace('#',s) for s in 'lr'],[b.replace('#',s) for s in 'lr'])
FINE=dict(shoulders=(['torso/torso-scale-horiz-incr'],['torso/torso-scale-horiz-decr']),belly=(['stomach/stomach-pregnant-incr'],['stomach/stomach-pregnant-decr']),hips=(['hip/hip-scale-horiz-incr'],['hip/hip-scale-horiz-decr']),neck=(['neck/neck-scale-horiz-incr','neck/neck-scale-depth-incr'],['neck/neck-scale-horiz-decr','neck/neck-scale-depth-decr']),
 jaw=(['chin/chin-bones-incr','chin/chin-width-incr'],['chin/chin-bones-decr','chin/chin-width-decr']),chin=(['chin/chin-height-incr'],['chin/chin-height-decr']),cheeks=both('cheek/#-cheek-volume-incr','cheek/#-cheek-volume-decr'),bones=both('cheek/#-cheek-bones-incr','cheek/#-cheek-bones-decr'),
 nose=(['nose/nose-scale-depth-incr','nose/nose-point-width-incr'],['nose/nose-scale-depth-decr','nose/nose-point-width-decr']),noseWidth=(['nose/nose-scale-horiz-incr'],['nose/nose-scale-horiz-decr']),noseLength=(['nose/nose-scale-vert-incr'],['nose/nose-scale-vert-decr']),hump=(['nose/nose-hump-incr'],['nose/nose-hump-decr']),
 lips=(['mouth/mouth-lowerlip-volume-incr','mouth/mouth-upperlip-volume-incr'],['mouth/mouth-lowerlip-volume-decr','mouth/mouth-upperlip-volume-decr']),mouth=(['mouth/mouth-scale-horiz-incr'],['mouth/mouth-scale-horiz-decr']),brow=(['forehead/forehead-trans-forward'],['forehead/forehead-trans-backward']),ears=both('ears/#-ear-scale-incr','ears/#-ear-scale-decr'),fullness=(['head/head-fat-incr'],['head/head-fat-decr']))
def bundle(path,meta,arrays):
 """A header in JSON and flat arrays after it, all of it deflated."""
 at=0;body=b'';d={}
 for k,a in arrays.items():
  a=np.ascontiguousarray(a);c={'int8':'i1','uint8':'u1','int16':'i2','uint16':'u2','int32':'i4','uint32':'u4','float32':'f4'}[a.dtype.name];b=a.tobytes();d[k]=[c,at,a.size];b+=b'\0'*(-len(b)%4);at+=len(b);body+=b
 j=json.dumps(dict(meta,arrays=d),separators=(',',':')).encode();j+=b' '*(-len(j)%4);z=zlib.compressobj(9,zlib.DEFLATED,-15);path.write_bytes(z.compress(struct.pack('<I',len(j))+j+body)+z.flush())
def i16(a,span=None):
 span=span or float(np.abs(a).max()) or 1.;return (np.asarray(a)/span*32767).round().clip(-32767,32767).astype(np.int16),span
u8=lambda a:(np.clip(a,0,1)*255).round().astype(np.uint8);u16=lambda a:(np.clip(a,0,1)*65535).round().astype(np.uint16)
def fewer(P,N,U,T,count,packer,work,tag):return RB.fewer(dict(p=P,n=N,t=U),T,count,packer,work,tag)
def thin(P,N,U,T,want,most,work,tag,picture=.05,round_=.004,open_=None,shade=None):
 """The same surface with about want triangles, no point of it more than most metres
 off, and the picture still where it was: no eye may slide down a cheek. open_ says
 which of the points at an open edge have to stay where they are, and shade how much
 light reaches each point, or one dark corner would blacken a whole panel."""
 if len(T)<=want:return T
 use,q=np.unique(T,return_inverse=True);q=q.reshape(-1,3);P,N,U=P[use],N[use],U[use];L=np.zeros(len(use)) if shade is None else shade[use];lock=np.zeros(len(use),np.uint8)
 if open_ is not None:
  _,w=np.unique((P*2e5).round().astype(int),axis=0,return_inverse=True);w=w.ravel();e=np.stack([q,np.roll(q,-1,1)],2).reshape(-1,2);_,back,cnt=np.unique(np.sort(w[e],1),axis=0,return_inverse=True,return_counts=True);rim=np.zeros(len(use),bool);rim[e[cnt[back.ravel()]==1]]=True;lock[rim&open_(P)]=1
 src,dst=work/(tag+'.in'),work/(tag+'.out');src.write_bytes(struct.pack('<4if',len(P),q.size,6,int(want)*3,most)+P.astype('<f4').tobytes()+np.c_[U,N,L].astype('<f4').tobytes()+np.array([picture,picture,round_,round_,round_,.008],'<f4').tobytes()+q.astype('<u4').tobytes()+lock.tobytes())
 subprocess.run(['node',str(root/'tools/people/fewer.mjs'),str(src),str(dst)],check=True,stdout=subprocess.DEVNULL,env={'KW_MESHOPT':str(work.parents[1]/'simp'),**os.environ});o=np.frombuffer(dst.read_bytes(),'<u4').reshape(-1,3).astype(int);src.unlink();dst.unlink();return use[o]
class Body:
 def __init__(s,ws):
  s.ws=Path(ws);s.data=s.ws/'mh/mhsrc/makehuman/data';s.H=H=Human(s.data);s.base={k:metres(H.shape(**W.BASE[k])) for k in SEXES};s.is_body=[g=='body' for g in H.obj.groups];s.at,s.uv,s.T,s.of=H.obj.corners(s.is_body);s.F=[[a for a,_ in f] for f,b in zip(H.obj.faces,s.is_body) if b];s.uv=np.c_[s.uv[:,0],1-s.uv[:,1]]
  s.eyes=next((s.ws/'mh/pk').glob('*/eyes/low-poly'));s.mid={k:(metres(H.joint(H.shape(**W.BASE[k]),'eye.L____head')[None])[0]+metres(H.joint(H.shape(**W.BASE[k]),'eye.R____head')[None])[0])/2 for k in SEXES}
  # The ring round the neck, and everything on the trunk's side of it.
  from collections import defaultdict
  ef=defaultdict(list);vn=defaultdict(set)
  for i,f in enumerate(s.F):
   for a,b in zip(f,f[1:]+f[:1]):ef[frozenset((a,b))].append(i);vn[a].add(b);vn[b].add(a)
  l=RING[:2]
  while True:
   bad={x for i in ef[frozenset(l[-2:])] for x in s.F[i]};c=[x for x in vn[l[-1]] if x not in bad]
   if len(c)!=1 or c[0]==l[0]:break
   l.append(c[0])
  assert len(l)==42,len(l);s.ring=np.array(l);wall={frozenset((a,b)) for a,b in zip(l,l[1:]+l[:1])};start=min(range(len(s.F)),key=lambda i:abs(s.base['m'][s.F[i][0]]-[0,.3,-.1]).sum());seen={start};todo=[start]
  while todo:
   f=s.F[todo.pop()]
   for a,b in zip(f,f[1:]+f[:1]):
    e=frozenset((a,b))
    if e in wall:continue
    for j in ef[e]:
     if j not in seen:seen.add(j);todo.append(j)
  s.trunk=np.zeros(len(s.F),bool);s.trunk[list(seen)]=True;ids=np.flatnonzero(s.is_body);inv=np.full(len(s.is_body),-1);inv[ids]=np.arange(len(ids));s.Tt=s.T[s.trunk[inv[s.of]]];s.Tall=s.at[s.T]
 def weights(s):
  """The hundred and thirty-odd bones of the original, gathered into ours."""
  w=np.zeros((len(s.H.base),len(JOINTS)));J={n:i for i,n in enumerate(JOINTS)}
  def to(b):
   side={'L':'-1','R':'1'}.get(b[-1],'');n=b[:-2] if side else b
   if n in('root','spine05','spine04','pelvis') or n.startswith('special04') and 0:return [('hips',1)]
   if n=='spine03':return [('hips',.35),('chest',.65)]
   if n in('spine02','spine01','breast','clavicle'):return [('chest',1)]
   if n=='shoulder01':return [('chest',.55),('arm'+side,.45)]
   if n in('upperarm01','upperarm02'):return [('arm'+side,1)]
   if n in('lowerarm01','lowerarm02'):return [('elbow'+side,1)]
   if n=='wrist' or n.startswith('metacarpal') or n in('finger1-1',):return [('hand'+side,1)]
   if n=='finger1-2':return [('hand'+side,.6),('curl'+side,.4)]
   if n=='finger1-3':return [('hand'+side,.45),('curl'+side,.55)]
   if n.startswith('finger'):return [(('curl' if n.endswith('-1') else 'tip')+side,1)]
   if n.startswith('upperleg'):return [('thigh'+side,1)]
   if n.startswith('lowerleg'):return [('calf'+side,1)]
   if n=='foot' or n.startswith('toe'):return [('foot'+side,1)]
   if n=='neck01':return [('chest',.7),('head',.3)]
   if n=='neck02':return [('chest',.42),('head',.58)]
   if n=='neck03':return [('chest',.12),('head',.88)]
   return [('head',1)]
  for b,l in s.H.weights.items():
   if not l:continue
   i=np.array([q[0] for q in l],int);v=np.array([q[1] for q in l])
   for n,k in to(b):np.add.at(w[:,J[n]],i,v*k)
  w/=np.maximum(w.sum(1,keepdims=True),1e-9);o=np.argsort(-w,1)[:,:4];v=np.take_along_axis(w,o,1);v/=v.sum(1,keepdims=True);q=(v*255).round().astype(int);q[:,0]+=255-q.sum(1);return w,o.astype(np.uint8),q.astype(np.uint8)
def body(ws,out,packer,work):
 B=Body(ws);H=B.H;arr={};meta=dict(joints=JOINTS,ring=B.ring.tolist(),span={},axes={k:list(v) for k,v in AXES.items()},fine=list(FINE),marks={})
 for s in SEXES:
  arr[s],meta['span'][s]=i16(B.base[s])
  for a,ch in AXES[s].items():
   d=metres(H.shape(**{**W.BASE[s],**ch}))-B.base[s];d[np.linalg.norm(d,axis=1)<2e-5]=0;arr[s+'.'+a],meta['span'][s+'.'+a]=i16(d)
 for n,(up,dn) in FINE.items():
  d=np.zeros_like(H.base)
  for k,sg in((up,1),(dn,-1)):
   for t in k:
    q=H.target(t);assert q is not None,t;d[q[0]]+=q[1]*sg*.5
  d=metres(d);i=np.flatnonzero(np.linalg.norm(d,axis=1)>2e-5);arr['f.'+n],meta['span']['f.'+n]=i16(d[i]);arr['i.'+n]=i.astype(np.uint16)
 _,j,w=B.weights();arr['joint'],arr['weight']=j,w
 # The points that tell where a joint is.
 for n,q in dict(neck='neck01____head',eyeL='eye.L____head',eyeR='eye.R____head',crown='head____tail',**{a+b:c+e for a,c in dict(arm='upperarm01.#____head',elbow='lowerarm01.#____head',hand='wrist.#____head',curl='finger3-1.#____head',tip='finger3-2.#____head',thigh='upperleg01.#____head',calf='lowerleg01.#____head',foot='foot.#____head',palm='finger2-1.#____head',little='finger5-1.#____head',toe='foot.#____tail').items() for b,s in(('-1','L'),('1','R')) for e in ['']} ).items():
  side='L' if n.endswith('-1') else 'R';meta['marks'][n]=[int(x) for x in H.joints[q.replace('#',side)]]
 arr['at']=B.at.astype(np.uint16);arr['uv']=u16(B.uv);arr['full']=B.Tall.astype(np.uint16);P=B.base['m'][B.at];N=normals(B.base['m'],B.Tall)[B.at]
 for k,c in enumerate((None,3400,1100)):arr['t%d'%k]=(B.Tt if c is None else thin(P,N,B.uv,B.Tt,c,.004*k,work,'body%d'%k)).astype(np.uint16)
 bundle(out/'body.bin',meta,arr);print('body',len(B.at),[arr['t%d'%k].size//3 for k in range(3)],(out/'body.bin').stat().st_size)
# --- heads -----------------------------------------------------------------
def around(a,A,V):
 """V known at the angles A (sorted), wanted at a."""
 A3=np.r_[A-2*np.pi,A,A+2*np.pi];V3=np.r_[V,V,V];return np.interp(a,A3,V3) if V3.ndim==1 else np.stack([np.interp(a,A3,V3[:,i]) for i in range(V3.shape[1])],1)
def skins(ws):
 o={}
 for s,n in(('m','young_caucasian_male'),('w','young_caucasian_female')):
  f=next((Path(ws)/'mh/pk').glob(f'*/skins/{n}'));p=next(q for q in sorted(f.iterdir()) if q.suffix=='.png' and 'thumb' not in q.name);o[s]=linear(np.asarray(Image.open(p).convert('RGB').resize((1024,1024),Image.LANCZOS)).astype(float)/255)
 o['c']=o['w'];return o
def pick(im,uv):
 h,w=im.shape[:2];return np.stack([nd.map_coordinates(im[...,c],[uv[:,1]*h-.5,uv[:,0]*w-.5],order=1,mode='nearest') for c in range(3)],1)
def head(job):
 me,ws,out,packer,work=job;ws,out,work=map(Path,(ws,out,work));name,who,hair_,tone,age,extra=me;s=name[0]
 B=shop.get('B') or shop.setdefault('B',Body(ws));skin_=shop.get('S') or shop.setdefault('S',skins(ws));M=shop.get(s) or shop.setdefault(s,W.Mould(B.data,B.eyes,s))
 Z=np.load(ws/f'mh/wrap/{name}.npz');sc=float(Z['scale']);R=W.rocket(who,ws/'rocketbox/raw',s);D=Z['D'].astype(float);mid=B.mid[s];X=B.base[s]+D
 for q in R.values():q['P']=q['P']*sc+Z['shift']+mid;q['mv']={k:v*sc for k,v in q['mv'].items()}
 h=R['head'];ring=X[B.ring];c=ring.mean(0);ang=lambda P:np.arctan2(P[:,0],-(P[:,2]-c[2]));A=ang(ring);o=np.argsort(A);A=A[o];ring=ring[o];rid=B.ring[o];rad=np.hypot(ring[:,0],ring[:,2]-c[2]);r=lambda P:np.hypot(P[:,0],P[:,2]-c[2])
 thick=lambda P:ramp(r(P),around(ang(P),A,rad)*1.28+.006,around(ang(P),A,rad)*1.40+.010);H=dict(p=h['P'],n=h['N'],t=h['U'],blink=h['mv']['blink'],open=h['mv']['open']);wet=np.zeros(len(h['P']))
 for e in h['eyes']:wet[np.unique(e)]=1
 H['wet']=wet;H['p']=H['p']+.30*h['mv']['smile']+.12*h['mv']['brow'];H['mark']=np.zeros(len(wet));H['w']=np.zeros((len(wet),1));f=lambda P:np.where(thick(P)>.5,-1.,around(ang(P),A,ring[:,1])+.0035-P[:,1]);T=h['T']
 pic=RB.pictures(ws/f'rocketbox/high/{who}.high.glb');where=RB.places(dict(p=(h['P']-mid-Z['shift'])/sc*RB.SCALE[s],t=h['U']),h['T'],512);colour,normal,skin,hairc=RB.paint(pic,where,s,dict(extra,who=who,hair=hair_));
 # Some were photographed under a yellow lamp.
 if 'cool' in extra:
  colour=colour.copy();q_=linear(colour[...,:3].astype(float)/255)*[1,1.01,extra['cool']];colour[...,:3]=(srgb(np.clip(q_,0,1))*255).round().astype(np.uint8);skin=skin*[1,1.01,extra['cool']]
 world=RB.places(dict(p=h['P'],t=h['U']),h['T'],512)
 H,T=split(H,T,None,f,2);H,T,_=clip(H,T,f)
 # Scraps that hang in the air.
 u,inv=np.unique((H['p']*5000).round().astype(int),axis=0,return_inverse=True);inv=inv.ravel();lab=connected_components(coo_matrix((np.ones(len(T)*3),(inv[T.ravel()],inv[np.roll(T,-1,1).ravel()])),shape=(len(u),)*2),directed=False)[1][inv];top=np.full(lab.max()+1,-9.);np.maximum.at(top,lab[T.ravel()],H['p'][T.ravel(),1]);T=T[top[lab[T[:,0]]]>mid[1]-.08]
 # A ring through the lip is of another century.
 mouth=(h['bones']['LMouthCorner']+h['bones']['RMouthCorner'])/2*sc+Z['shift']+mid;own=np.bincount(lab[T[:,0]],minlength=lab.max()+1)
 for l in np.flatnonzero((own>0)&(own<200)):
  m=(lab==l)&(H['wet']<.5)
  if m.any() and (np.linalg.norm(H['p'][m]-mouth,axis=1)<.045).all():T=T[lab[T[:,0]]!=l];print(name,'without',int(own[l]),'triangles at the mouth')
 # Towards the ring the photographed neck lies down on ours.
 P=H['p'];XN=normals(X,B.Tall);near=np.flatnonzero(M.head);up=np.clip((P[:,1]-around(ang(P),A,ring[:,1]))/.034,0,1);k=(1-up*up*(3-2*up))*(1-thick(P))
 tri=B.Tall[M.head[B.Tall].all(1)];cen=X[tri].mean(1);tree=cKDTree(cen)
 def hold(P):
  """The nearest place on the one body: three of its points and how much of each."""
  d,i=tree.query(P,k=10);best=np.full(len(P),np.inf);on=np.zeros((len(P),3),int);w=np.zeros((len(P),3));q=np.zeros_like(P)
  for j in range(10):
   t=tri[i[:,j]];a,b,cc=X[t[:,0]],X[t[:,1]],X[t[:,2]];v0,v1,v2=b-a,cc-a,P-a;d00,d01,d11,d20,d21=[(x*y).sum(1) for x,y in((v0,v0),(v0,v1),(v1,v1),(v2,v0),(v2,v1))];den=np.maximum(d00*d11-d01**2,1e-16);v=(d11*d20-d01*d21)/den;z=(d00*d21-d01*d20)/den;bc=np.clip(np.stack([1-v-z,v,z],1),0,None);bc/=bc.sum(1,keepdims=True);pt=(X[t]*bc[...,None]).sum(1);dd=np.linalg.norm(pt-P,axis=1);m=dd<best;best[m]=dd[m];on[m]=t[m];w[m]=bc[m];q[m]=pt[m]
  return on,w,q
 on,w,q=hold(P);H['p']=P+(q-P)*k[:,None];mn=(XN[on]*w[...,None]).sum(1);H['n']=H['n']*(1-k[:,None])+mn*k[:,None]
 for m in('blink','open'):H[m]=H[m]*np.clip(up*1.6-.5,0,1)[:,None]
 # The seam itself: every open edge of the neck is carried down to the ring.
 inv=np.unique((H['p']*20000).round().astype(int),axis=0,return_inverse=True)[1].ravel()
 # The cut leaves needles with two corners in one place, which make an open edge look like a closed one.
 i_=inv[T];T=T[(i_[:,0]!=i_[:,1])&(i_[:,1]!=i_[:,2])&(i_[:,0]!=i_[:,2])];e=np.stack([T,np.roll(T,-1,1)],2).reshape(-1,2);ek=np.sort(inv[e],1);_,back,cnt=np.unique(ek,axis=0,return_inverse=True,return_counts=True);a_=ang(H['p'][e].mean(1));rim=(cnt[back.ravel()]==1)&(thick(H['p'][e].mean(1))<.5)&(H['p'][e].mean(1)[:,1]<around(a_,A,ring[:,1])+.030)&(wet_of(H,e)<.5);edges=e[rim];used=np.unique(edges);index=np.full(len(H['p']),-1);n0=len(H['p']);index[used]=np.arange(len(used));a=ang(H['p'][used]);low=around(a,A,ring);j=np.searchsorted(A,a);i0,i1=(j-1)%42,j%42;t=((a-A[i0])%(2*np.pi))/np.maximum((A[i1]-A[i0])%(2*np.pi),1e-9);g=lambda V:{k:np.concatenate([V[k][used],V[k][used]]) for k in V}
 low=ring[i0]*(1-t[:,None])+ring[i1]*t[:,None];ex=g(H);inside=(c-low)*[1,0,1];inside/=np.maximum(np.linalg.norm(inside,axis=1,keepdims=True),1e-9);ex['p']=np.vstack([low,low+inside*.004+[0,-.004,0]]);rn=XN[rid[i0]]*(1-t[:,None])+XN[rid[i1]]*t[:,None];ex['n']=np.vstack([rn,rn])
 for m in('blink','open'):ex[m][:]=0
 on2=np.tile(np.stack([rid[i0],rid[i1],rid[i0]],1),(2,1));w2=np.tile(np.stack([1-t,t,0*t],1),(2,1));nu=len(used);a0,b0=edges[:,0],edges[:,1];la,lb=n0+index[a0],n0+index[b0];T=np.vstack([T,np.c_[b0,a0,la],np.c_[b0,la,lb],np.c_[lb,la,la+nu],np.c_[lb,la+nu,lb+nu]])
 H={k:np.concatenate([H[k],ex[k]]) for k in H};on=np.vstack([on,on2]);w=np.vstack([w,w2]);lean=np.r_[k,np.ones(2*nu)]
 # Under long hair a few of them have no back to their heads. Close it.
 inv=np.unique((H['p']*20000).round().astype(int),axis=0,return_inverse=True)[1].ravel();e=np.stack([T,np.roll(T,-1,1)],2).reshape(-1,2);ek=np.sort(inv[e],1);_,back,cnt=np.unique(ek,axis=0,return_inverse=True,return_counts=True);m=H['p'][e].mean(1);loose=e[(cnt[back.ravel()]==1)&(wet_of(H,e)<.5)&(m[:,2]>c[2]+.02)&(m[:,1]>around(ang(m),A,ring[:,1])+.008)]
 if len(loose)>2:
  ids=inv[loose];lb_=connected_components(coo_matrix((np.ones(len(ids)),(ids[:,0],ids[:,1])),shape=(inv.max()+1,)*2),directed=False)[1][ids[:,0]]
  for l in np.unique(lb_):
   q=loose[lb_==l]
   if len(q)<3:continue
   n0=len(H['p']);H={k_:np.concatenate([v,v[q[:1,0]] if k_=='t' else v[q[:,0]].mean(0,keepdims=True)]) for k_,v in H.items()};on=np.vstack([on,on[q[:1,0]]]);w=np.vstack([w,w[q[:1,0]]]);lean=np.r_[lean,0];T=np.vstack([T,np.c_[q[:,1],q[:,0],np.full(len(q),n0)]]);print(name,'closed at the back with',len(q),'triangles')
 # Colour. Down at the ring the picture is the colour of the body, exactly.
 ringuv=np.zeros((42,2));first={int(v):i for i,v in reversed(list(enumerate(B.at)))}
 cor={int(v):[] for v in rid}
 for i,v in enumerate(B.at):
  if int(v) in cor:cor[int(v)].append(i)
 trunkc=np.zeros(len(B.at),bool);trunkc[np.unique(B.Tt)]=True
 for i,v in enumerate(rid):q_=[x for x in cor[int(v)] if trunkc[x]] or cor[int(v)];ringuv[i]=B.uv[q_[0]]
 bodyc=pick(skin_[s],ringuv);bodyc=np.stack([nd.gaussian_filter1d(bodyc[:,i],1.,mode='wrap') for i in range(3)],1)
 S=1024;full=linear(colour[:,:S,:3].astype(float)/255);wp=nd.zoom(np.nan_to_num(world,nan=99.),(2,2,1),order=0);okp=wp[...,0]<50;pp=wp[okp];dy=pp[:,1]-around(ang(pp),A,ring[:,1]);th=thick(pp);band=(dy>.004)&(dy<.030)&(th<.3);px=full[okp];tone_=np.median(px[band],0) if band.sum()>200 else skin;tone_=tone_*.6+skin*.4;mult=tone_/np.median(bodyc,0)
 want=around(ang(pp),A,bodyc)*mult;kk=(1-ramp(dy,.004,.044))*(1-th);detail=px/np.maximum(np.stack([nd.gaussian_filter(full[...,i],10) for i in range(3)],2)[okp],1e-4);px=px*(1-kk[:,None])+want*np.clip(detail,.8,1.25)**(1-ramp(-dy,-.02,-.004))[:,None]*kk[:,None];full[okp]=px;solid=nd.distance_transform_edt(~okp,return_distances=False,return_indices=True);full=full[solid[0],solid[1]];colour=colour.copy();colour[:,:S,:3]=(srgb(np.clip(full,0,1))*255).round().astype(np.uint8)
 # Under dreadlocks the picture was never finished: no red at the back of a head.
 q_=np.zeros((S,S),bool);q_[okp]=(pp[:,2]>c[2]+.02)&(pp[:,1]>around(ang(pp),A,ring[:,1])+.02);lin=linear(colour[:,:S,:3].astype(float)/255);bad=q_&(lin[...,0]>3.2*lin[...,1])&(lin.sum(2)>.012)
 if 'back' in extra:bad=nd.binary_dilation(bad,iterations=3);colour[:,:S,:3][bad]=(srgb(np.clip(np.asarray(hairc)*.8,0,1))*255).round().astype(np.uint8);print(name,'had red at the back:',int(bad.sum()))
 fl=np.zeros((S,S));fl[okp]=kk;fl=nd.zoom(fl,(normal.shape[0]/S,)*2,order=1)[...,None];normal=normal.copy();normal[:,:normal.shape[0]]=(normal[:,:normal.shape[0]]*(1-fl)+128*fl).round().astype(np.uint8)
 parts=[(H,T,on,w,lean)]
 if 'hair' in R:
  q=R['hair'];V=dict(p=q['P'],n=q['N'],t=q['U'],blink=q['mv']['blink'],open=q['mv']['open'],wet=np.zeros(len(q['P'])));on_,w_,_q=hold(V['p']);parts.append((V,q['T'],on_,w_,np.zeros(len(V['p']))))
 inset=lambda t,k:np.stack([(k+(t[:,0]*.996+.002))*.5,t[:,1]],1);cat={k:[] for k in('p','n','t','blink','open','wet','on','w','lean','hair')};lod=[[],[],[]];at=0;
 for k,(V,T,on,w,lean) in enumerate(parts):
  V=dict(V,t=inset(V['t'].clip(0,1),k),on=on,w=w,lean=lean,hair=np.full(len(V['p']),k));use,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3)
  for key in cat:cat[key].append(V[key][use])
  for l in range(3):
   lod[l].append(T+at)
  at+=len(use)
 C={k:np.concatenate(v) for k,v in cat.items()};C['n']/=np.maximum(np.linalg.norm(C['n'],axis=1,keepdims=True),1e-9);arr={};span={}
 arr['p'],span['p']=i16(C['p']);arr['n']=(C['n']*127).round().astype(np.int8);arr['uv']=u16(C['t']);arr['on']=C['on'].astype(np.uint16);arr['w']=(C['w']*32767).round().astype(np.int16);arr['blink']=(C['blink']/.05*127).round().clip(-127,127).astype(np.int8);arr['open']=(C['open']/.05*127).round().clip(-127,127).astype(np.int8);arr['kind']=np.where(C['wet']>.5,2,C['hair']).astype(np.uint8);arr['lean']=u8(C['lean'])
 # Inside the mouth it is dark, and the darker the further in: 100 and more, by how much light there is.
 uv=C['t']*[2,1];box=C['p']-mouth;lip=box[(abs(box[:,0])<.012)&(abs(box[:,1])<.012)&(C['wet']<.5)][:,2].min();inner=(C['wet']<.5)&(C['hair']<.5)&(uv[:,0]<.215)&(uv[:,1]>.6)&(abs(box[:,0])<.045)&(box[:,1]>-.05)&(box[:,1]<.05)&(box[:,2]<lip+.075);arr['kind'][inner]=(100+100*np.exp(-np.clip(box[inner,2]-lip-.004,0,None)/.011)).round().astype(np.uint8)
 # Further off there are fewer corners; skin, eyes and hair are each thinned by themselves, so that none pays for another.
 T0=np.vstack(lod[0]);kk=arr['kind'][T0].max(1);chin=mid[1]-.045
 for l,plan in enumerate(((),((2100,.0022),(120,.001),(420,.006)),((760,.006),(40,.003),(170,.014)))):
  if plan:lod[l]=[thin(C['p'],C['n'],C['t']*[2,1],T0[m],n,e,work,f'{name}{k}{l}',*((.05,.004) if k!=2 else (.02,.003)),open_=None if k else (lambda P:P[:,1]<chin)) for k,((n,e),m) in enumerate(zip(plan,((kk==0)|(kk>=100),kk==2,kk==1))) if m.any()]
  arr['t%d'%l]=np.vstack(lod[l]).astype(np.uint16)
 # What the throat below the ring has to do to meet this head.
 nk=np.flatnonzero((np.linalg.norm(D,axis=1)>5e-5)&(B.base[s][:,1]<mid[1]-.045));arr['ni']=nk.astype(np.uint16);arr['nd'],span['nd']=i16(D[nk])
 P=C['p'];eye=[P[(C['wet']>.5)&(P[:,0]*g>0)] for g in(-1,1)];brow=(abs(P[:,1]-mid[1]-.045)<.012)&(C['hair']<.5);marks=dict(eyes=[[*q.mean(0).round(5).tolist(),round(float(np.ptp(q[:,0])/2),5)] for q in eye],wide=round(float(np.percentile(P[brow][:,0],99)-np.percentile(P[brow][:,0],1)),4),crown=round(float(P[C['hair']<.5][:,1].max()),4),back=round(float(np.percentile(P[(abs(P[:,1]-mid[1]-.045)<.02)&(C['hair']<.5)][:,2],99)),4),front=round(float(P[brow][:,2].min()),4),mid=mid.round(5).tolist(),mouth=[round(float(v),5) for v in (h['bones']['LMouthCorner']+h['bones']['RMouthCorner'])/2*sc+Z['shift']+mid])
 meta=dict(id=name,sex=s,span=span,marks=marks);bundle(out/(name+'.bin'),meta,arr)
 for x,im in(('c',colour),('n',normal)):Image.fromarray(im).save(work/f'{name}.{x}.png');ktx.encode(work/f'{name}.{x}.png',out/f'{name}.{x}.ktx2','color' if x=='c' else 'attrib',work,packer)
 print(name,who,len(P),[len(np.vstack(l)) for l in lod],'rim',int(rim.sum()),'tone',mult.round(2),(out/(name+'.bin')).stat().st_size,flush=True)
 return dict(id=name,sex=s,hair=hair_,tone=tone,age=age,hat=extra.get('hat',1),skin=[round(float(v),4) for v in mult],marks=marks)
wet_of=lambda H,e:H['wet'][e].max(1)
shop={}
# --- garments --------------------------------------------------------------
def looks(P,N,O,dirs=64,res=.005,reach=.9):
 """From how many sides each point can be seen past the surface O (dense samples)."""
 g=(1+5**.5)/2;i=np.arange(dirs)+.5;y=1-2*i/dirs;t=2*np.pi*i/g;Dn=np.stack([np.sqrt(1-y*y)*np.cos(t),y,np.sqrt(1-y*y)*np.sin(t)],1);seen=np.zeros(len(P));tot=np.zeros(len(P))
 for d in Dn:
  if d[1]<-.75:continue
  a=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]);a/=np.linalg.norm(a);b=np.cross(d,a);lo=np.array([(O@a).min(),(O@b).min()])-.02;n=((np.array([(O@a).max(),(O@b).max()])-lo)/res).astype(int)+6;ij=((np.stack([O@a,O@b],1)-lo)/res).astype(int);z=np.full(n[0]*n[1],-9.);np.maximum.at(z,ij[:,0]*n[1]+ij[:,1],O@d);z=nd.grey_closing(z.reshape(n),size=3);q=((np.stack([P@a,P@b],1)-lo)/res).astype(int);ok=((q>=0)&(q<n)).all(1);h=np.full(len(P),-9.);h[ok]=z[q[ok,0],q[ok,1]];f=np.maximum(0,N@d);use=f>.12;free=(h-P@d)<.0035;seen+=f*use*free;tot+=f*use
 return seen/np.maximum(tot,1e-6)
def dense(V,T,n,seed=1):
 rng=np.random.RandomState(seed);p=V[T];a=np.linalg.norm(np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]),axis=1);i=rng.choice(len(T),n,p=a/a.sum());u,v=rng.rand(2,n);f=u+v>1;u[f],v[f]=1-u[f],1-v[f];return (p[i]*np.stack([1-u-v,u,v],1)[...,None]).sum(1)
def lie(P,V,T,k=28):
 # The place on the skin that each of these points lies over: three corners and how much of each.
 cen=V[T].mean(1);_,c=cKDTree(cen).query(P,k=k);best=np.full(len(P),9.);tri=np.zeros((len(P),3),int);bar=np.zeros((len(P),3))
 for j in range(k):
  t=T[c[:,j]];a,b,d=V[t[:,0]],V[t[:,1]],V[t[:,2]];ab,ac,ap=b-a,d-a,P-a;d1=(ab*ap).sum(1);d2=(ac*ap).sum(1);aa=(ab*ab).sum(1);bb=(ac*ac).sum(1);m=(ab*ac).sum(1);det=np.maximum(aa*bb-m*m,1e-18);v=(bb*d1-m*d2)/det;w=(aa*d2-m*d1)/det
  # Outside of the triangle: the nearest point of its edges.
  inside=(v>=0)&(w>=0)&(v+w<=1);bc=d-b;t1=np.clip(d1/np.maximum(aa,1e-18),0,1);t2=np.clip(d2/np.maximum(bb,1e-18),0,1);t3=np.clip(((P-b)*bc).sum(1)/np.maximum((bc*bc).sum(1),1e-18),0,1);z=np.zeros(len(P));cand=np.stack([np.stack([1-t1,t1,z],1),np.stack([1-t2,z,t2],1),np.stack([z,1-t3,t3],1),np.stack([1-v-w,v,w],1)],1);q=np.einsum('nkc,ncx->nkx',cand,np.stack([a,b,d],1));dd=np.linalg.norm(q-P[:,None],axis=2);dd[~inside,3]=9.;i=dd.argmin(1);r=np.arange(len(P));dd=dd[r,i];m_=dd<best-1e-9;best[m_]=dd[m_];tri[m_]=t[m_];bar[m_]=cand[r,i][m_]
 return best,tri,bar
def finer(C,con,cw,coff,at,uv,T,V,NB,bodyv,longest,most):
 # Big triangles cut through a shoulder as soon as the arm comes down. Splits the
 # long edges close to the body, and rounds the cloth off while it is at it.
 tree=cKDTree(V[bodyv]);close=lambda P:tree.query(P)[0]<.035
 for _ in range(3):
  N=normals(C,at[T]);e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);ve=np.sort(at[e],1);uv_,first,inv=np.unique(ve,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();L=np.linalg.norm(C[uv_[:,0]]-C[uv_[:,1]],axis=1);mark=(L>longest)&close((C[uv_[:,0]]+C[uv_[:,1]])/2)
  room=(most-len(T))//2
  if room<=0 or not mark.any():break
  if mark.sum()>room:o=np.argsort(-np.where(mark,L,0));m2=np.zeros(len(mark),bool);m2[o[:room]]=True;mark&=m2
  ids=np.full(len(uv_),-1);ids[mark]=len(C)+np.arange(mark.sum());a,b=uv_[mark].T;mid=(C[a]+C[b])/2;pa=mid-((mid-C[a])*N[a]).sum(1)[:,None]*N[a];pb=mid-((mid-C[b])*N[b]).sum(1)[:,None]*N[b];edge=np.bincount(inv,minlength=len(uv_))[mark]==1;q=mid*.4+.6*(pa+pb)/2;q[edge]=mid[edge];i=bodyv[tree.query(q)[1]]
  C=np.vstack([C,q]);con=np.vstack([con,np.c_[i,i,i]]);cw=np.vstack([cw,np.tile([1.,0,0],(len(q),1))]);coff=np.vstack([coff,q-V[i]])
  ce=np.sort(e,1);cu,cinv=np.unique(ce,axis=0,return_inverse=True);cinv=cinv.ravel();vert=np.full(len(cu),-1);vert[cinv]=ids[inv];sp=vert>=0;cid=np.full(len(cu),-1);cid[sp]=len(at)+np.arange(sp.sum());at=np.concatenate([at,vert[sp]]);uv=np.vstack([uv,(uv[cu[sp,0]]+uv[cu[sp,1]])/2])
  n=len(T);m=np.stack([cid[cinv[:n]],cid[cinv[n:2*n]],cid[cinv[2*n:]]],1);out=[]
  for t,k in zip(T.tolist(),m.tolist()):
   s=[x>=0 for x in k];c=sum(s)
   if c==0:out.append(t);continue
   if c==3:x,y,z=k;out+=[[t[0],x,z],[x,t[1],y],[z,y,t[2]],[x,y,z]];continue
   r=s.index(True) if c==1 else s.index(False);t=t[r:]+t[:r];k=k[r:]+k[:r]
   if c==1:out+=[[t[0],k[0],t[2]],[k[0],t[1],t[2]]]
   else:out+=[[t[0],t[1],k[1]],[t[0],k[1],k[2]],[k[2],k[1],t[2]]]
  T=np.array(out)
 return C,con,cw,coff,at,uv,T
def finish(name,g,a,span,V):
 # Work on the whole cut, after simplification, so every distance
 # keeps the same fold lines. The seams share their body anchors.
 if 'hem' not in g and name not in ('shirt','riding'):return
 off=a['off'].reshape(-1,3)*span['off']/32767
 on=a['on'].reshape(-1,3);weights=a['w'].reshape(-1,3)*span['w']/32767
 P=(V[on]*weights[:,:,None]).sum(1)+off;x,y,z=P.T
 if 'hem' in g:
  # Cloth, belt and buckle, in descending order of area.
  w=a['weld'];t=w[a['t0'].reshape(-1,3)]
  comp=connected_components(coo_matrix((np.ones(t.size),(t.ravel(),np.roll(t,-1,1).ravel())),(len(w),len(w))))[1][w]
  cloth,belt,buckle=np.argsort(-np.bincount(comp))[:3]
  a['slot'][comp==belt]=5;a['slot'][comp==buckle]=6
  hem=ramp(y,.135,-.083)*(comp==cloth)
  f=hem*(.064+.047*np.sin(12*np.arctan2(x,z+.03)+y*4))
  off[:,0]+=x*f;off[:,2]+=(z+.03)*f
  off[:,1]-=hem*(g['hem']+.006*np.cos(27*x-5*z))
 elif name=='shirt':
  # A loose linen sleeve gathered at the wrist and a longer tail.
  cuff=ramp(abs(x),.32,.46)*ramp(abs(x),.51,.456)
  off[:,2]+=(z+.058)*cuff*.16
  tail=ramp(y,.24,.117)*ramp(abs(x),.25,.19)
  off[:,1]-=.036*tail
  off[:,0]+=x*tail*.15;off[:,2]+=(z+.02)*tail*.22
 else:
  # Soften the heel and put slack across the ankle.
  off[:,1]+=.017*ramp(y,-.77,-.85)
  off[:,2]+=.004*np.sin(y*143+z*17)*ramp(y,-.49,-.63)*ramp(y,-.74,-.69)
 a['off'],span['off']=i16(off)

def garment(job):
 name,layer,ws,out,packer,work=job;g=CLOSET[name];ws,out,work=map(Path,(ws,out,work));B=shop.get('B') or shop.setdefault('B',Body(ws));find=shop.get('F') or shop.setdefault('F',{p.name:p for k in('clothes','hair') for p in (ws/'mh/pk').glob(f'*/{k}/*')});c=Cloth(find[g['src']]);s=g.get('fit','m');V=B.base[s];dm=B.H.shape(**W.BASE[s]);C=metres(c.fit(dm));at,uv,T,_=c.obj.corners();N0=len(C);uv=np.c_[uv[:,0],1-uv[:,1]]
 comp=connected_components(coo_matrix((np.ones(3*len(T)),(at[T].ravel(),at[np.roll(T,-1,1)].ravel())),(N0,N0)))[1];size=np.bincount(comp[at[T[:,0]]],minlength=comp.max()+1);rank=np.argsort(-size);order=np.empty(len(size),int);order[rank]=np.arange(len(size));cr=order[comp]
 if 'drop' in g:T=T[~np.isin(cr[at[T[:,0]]],g['drop'])]
 if 'keep' in g:T=T[g['keep'](C[at[T]].mean(1),cr[at[T[:,0]]])]
 if g.get('single'):
  # Sewn double, and the lining shines through the front of it: leave the lining out.
  bv=np.unique(B.at);P_=C[at[T]];n_=np.cross(P_[:,1]-P_[:,0],P_[:,2]-P_[:,0]);n_/=np.maximum(np.linalg.norm(n_,axis=1,keepdims=True),1e-12);m_=P_.mean(1);bn_=normals(V,B.Tall)[bv];_,i_=cKDTree(V[bv]).query(m_*[1,1,1],k=8);out_=(bn_[i_].mean(1)*n_).sum(1)
  # Only where there is an outside to the same spot; a hem or a string has its two sides to itself.
  mine=cKDTree(m_);near_=mine.query_ball_point(m_,g['single']);T=T[np.array([o>-.15 or not any(out_[j]>.15 for j in q) for o,q in zip(out_,near_)])]
 most=g.get('most',7000)
 con,cw,coff=c.on.copy(),c.w.copy(),metres(c.off)*1.
 if 'smooth' in g:
  e=at[np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]])];ue_,n_=np.unique(np.sort(e,1),axis=0,return_counts=True);fixed=np.zeros(len(C),bool);rim_=ue_[n_==1];fixed[rim_.ravel()]=True;A_=coo_matrix((np.ones(2*len(ue_)),(np.r_[ue_[:,0],ue_[:,1]],np.r_[ue_[:,1],ue_[:,0]])),(len(C),len(C))).tocsr();dg=np.maximum(np.asarray(A_.sum(1)).ravel(),1);E=C.copy()
  # Pulled tight and let out again until it goes over whoever is in it without following every inch of them.
  for turn_ in range(g.get('rounds',1)):
   for _ in range(g['smooth']):
    for k_ in g.get('iron',(.6,-.52)):E=np.where(fixed[:,None],E,E+k_*(A_@E/dg[:,None]-E))
   far_,tri_,bar_=lie(E,V,B.Tall);bn=normals(V,B.Tall);n_=(bn[tri_]*bar_[...,None]).sum(1);n_/=np.maximum(np.linalg.norm(n_,axis=1,keepdims=True),1e-9);h_=((E-(V[tri_]*bar_[...,None]).sum(1))*n_).sum(1);d_=np.maximum(0,.005-h_)
   for _ in range(g.get('ease',0)):d_=np.maximum(d_,A_@d_/dg);n_=A_@n_/dg[:,None]+n_;n_/=np.maximum(np.linalg.norm(n_,axis=1,keepdims=True),1e-9)
   E+=n_*d_[:,None]
   # Laced up: nothing of it stands further off than this, not even the rim.
   if 'snug' in g:
    E-=n_*np.maximum(0,h_-g['snug'])[:,None]*.8;b_=rim_;BA=coo_matrix((np.ones(2*len(b_)),(np.r_[b_[:,0],b_[:,1]],np.r_[b_[:,1],b_[:,0]])),(len(C),len(C))).tocsr();bd=np.asarray(BA.sum(1)).ravel();on_=bd>0;E[on_]=E[on_]*.5+(BA@E)[on_]/bd[on_][:,None]*.5
  # A strap lies on the shoulder and round the neck. It does not stand up by itself.
  if 'hug' in g:
   y_,room_=g['hug'];_,tri_,bar_=lie(E,V,B.Tall);bn=normals(V,B.Tall);n_=(bn[tri_]*bar_[...,None]).sum(1);n_/=np.maximum(np.linalg.norm(n_,axis=1,keepdims=True),1e-9);h_=((E-(V[tri_]*bar_[...,None]).sum(1))*n_).sum(1);E-=n_*(np.maximum(0,h_-room_)*ramp(E[:,1],y_,y_+.05))[:,None]
  # And over the two places where a chest is furthest out it is as round as a barrel.
  for i_,o_,M_ in getattr(B.H,'patch',[]):
   t_=V[i_].mean(0);w_=np.clip(1.6-np.linalg.norm((E-t_)[:,:2],axis=1)/.03,0,1)*(E[:,2]<0)*~fixed
   for _ in range(40):E=E+(w_*.5)[:,None]*(A_@E/dg[:,None]-E)
  coff+=E-C;C=E
 if 'fall' in g:
  # Let down: what is below y0 hangs f times as far, and never inside whoever wears it.
  y0,f=g['fall'][:2];d=y0-C[:,1];m=(d>0)&((abs(C[:,0])<.215)|(len(g['fall'])<3));E=C.copy();E[m,1]=y0-d[m]*f
  if len(g['fall'])>2:
   bv=np.unique(B.at);bt=cKDTree(V[bv]);bn=normals(V,B.Tall)[bv];k=np.flatnonzero(m);_,i=bt.query(E[k],k=6);up=((E[k][:,None]-V[bv][i])*bn[i]).sum(2).max(1);n=bn[i[:,0]];E[k]+=n*np.maximum(0,g['fall'][2]-up)[:,None]
   _,i=bt.query(E[k]);con[k]=np.c_[bv[i],bv[i],bv[i]];cw[k]=[1,0,0];coff[k]=E[k]-V[bv[i]]
  else:coff[m]+=(E-C)[m]
  C=E
 most=g.get('most',7000);NB=normals(V,B.Tall);bodyv=np.unique(B.at);cr0=cr
 if len(T)<most and not g.get('also'):C,con,cw,coff,at,uv,T=finer(C,con,cw,coff,at,uv,T,V,NB,bodyv,g.get('edge',.024),most)
 use,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3);at,uv=at[use],uv[use];cN=normals(C,at[T])
 # Whatever is close to the skin hangs from the skin itself.
 far_,tri_,bar_=lie(C,V,B.Tall);m=far_<.035;con[m]=tri_[m];cw[m]=bar_[m];coff[m]=C[m]-(V[tri_[m]]*bar_[m][...,None]).sum(1)
 if len(T)>most:T=fewer(C[at],cN[at],uv,T,most,packer,work,name+'x');use,inv=np.unique(T,return_inverse=True);T=inv.reshape(-1,3);at,uv=at[use],uv[use]
 pts,weld=np.unique(at,return_inverse=True);slots={'fixed':5,'top':1,'bottom':2,'second':3,'hair':4,'under':6};sl=np.full(len(at),slots[g['slot']])
 for sname,ranks in g.get('also',{}).items():sl[np.isin(cr[at],ranks)]=slots[sname]
 # What it hides, and how much light it leaves the skin round about.
 O=np.vstack([dense(C,at[T],160000)]);NB=normals(V,B.Tall);bodyv=np.unique(B.at);see=looks(V[bodyv],NB[bodyv],O);seen=np.ones(len(V));seen[bodyv]=see;hid=np.zeros(len(V),bool);hid[c.hide]=True;hid[bodyv]|=see<.02
 # Skin that only just comes through the cloth, well away from any hem, is under it all the same.
 wT=at[T];ed=np.sort(np.concatenate([wT[:,[0,1]],wT[:,[1,2]],wT[:,[2,0]]]),1);ue,cnt=np.unique(ed,axis=0,return_counts=True);rim=ue[cnt==1];q=np.linspace(0,1,6)[None,:,None];hem=(C[rim[:,0]][:,None]*(1-q)+C[rim[:,1]][:,None]*q).reshape(-1,3) if len(rim) else np.full((1,3),9.)
 on_cloth=cKDTree(O);dd,near=on_cloth.query(V[bodyv]);dh=cKDTree(hem).query(O[near])[0];hid[bodyv]|=(dd<g.get('skin',.014))&(dh>.028)
 for _ in range(g.get('margin',1)):
  bad=np.zeros(len(V),bool);t=B.Tall;m=(~hid[t]).any(1);bad[np.unique(t[m])]=True;hid&=~bad
 low=g.get('leave');
 if low:hid&=~low(V)
 # How much room there is between the skin and this, in half millimetres; whatever is worn below keeps inside that.
 fn=normals(C,at[T]);on2=cKDTree(C[at]);reach=np.arange(-.022,.0625,.003);P_=V[bodyv][:,None]+NB[bodyv][:,None]*reach[None,:,None];dq,iq=on_cloth.query(P_.reshape(-1,3),distance_upper_bound=.0075);okq=np.isfinite(dq);oi=np.full(len(dq),0);oi[okq]=on2.query(O[iq[okq]])[1];same=(fn[at[oi]]*np.repeat(NB[bodyv],len(reach),0)).sum(1)>.25;okq=(okq&same).reshape(-1,len(reach));dq=np.where(okq,dq.reshape(-1,len(reach)),9.)
 best=dq.argmin(1);first=okq.any(1);clear=np.where(first,((np.where(okq,reach,0)*okq/np.maximum(dq,1e-4)).sum(1)/np.maximum((okq/np.maximum(dq,1e-4)).sum(1),1e-9)),9.)
 # It sinks a little under the cloth, a finger's breadth in from every hem.
 sunk=cKDTree(hem).query(O[near])[0];sunk=np.clip(sunk/.03,0,1);sunk=sunk*sunk*(3-2*sunk);clear=np.where(first,clear-.18*np.maximum(clear,0)-g.get('sink',.006)*sunk,9.)
 cov=np.flatnonzero(first);rest_=np.flatnonzero(~first);room_=clear.copy();ct=cKDTree(V[bodyv[cov]]);d_,i_=ct.query(V[bodyv[rest_]],k=10,distance_upper_bound=.10);val=np.where(np.isfinite(d_),clear[cov][np.minimum(i_,len(cov)-1)]+.003+.42*np.where(np.isfinite(d_),d_,0),9.).min(1);room_[rest_]=val
 room8=np.full(13380,127,np.int8);inb=bodyv<13380;room8[bodyv[inb]]=np.clip(np.round(room_[inb]*2000),-44,127).astype(np.int8)
 helpers=np.setdiff1d(np.arange(len(V)),bodyv);tree=cKDTree(V[bodyv]);hid[helpers]=hid[bodyv[tree.query(V[helpers])[1]]]
 gn=cN[at];sf=np.vstack([O,dense(V,B.Tall[~hid[B.Tall].all(1)],160000)]);ao=looks(C[at]+gn*.004,gn,sf,48)
 # A lapel lies on its collar with next to nothing between them; where the lower one comes through it is lit like the upper.
 if 'even' in g:
  d_,i_=cKDTree(C[at]).query(C[at],k=32,distance_upper_bound=g['even']);i_=np.minimum(i_,len(at)-1);ao=np.maximum(ao,np.where(np.isfinite(d_)&((gn[i_]*gn[:,None]).sum(2)>.35),ao[i_],0).max(1))
 area3=np.linalg.norm(np.cross(C[at[T[:,1]]]-C[at[T[:,0]]],C[at[T[:,2]]]-C[at[T[:,0]]]),axis=1).sum();e1,e2=uv[T[:,1]]-uv[T[:,0]],uv[T[:,2]]-uv[T[:,0]];area2=abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum();span={}
 arr=dict(on=con[at].astype(np.uint16));arr['w'],span['w']=i16(cw[at]);arr['off'],span['off']=i16(coff[at]);arr['uv']=((uv%1 if g.get('wrap') else uv).clip(-3.99,3.99)/4*32767).round().astype(np.int16);arr['weld']=weld.astype(np.uint16);arr['slot']=sl.astype(np.uint8);arr['ao']=u8(ao);arr['hide']=np.packbits(hid,bitorder='little');arr['dim']=u8(np.where(hid,1,seen)[:13380]);arr['room']=room8;arr['by']=bodyv[tree.query(C[at])[1]].astype(np.uint16)
 # Two layers of cloth are a few millimetres apart: close by nothing may move further than that, and a hem keeps every stitch.
 # The lining, which looks inwards with cloth just outside it, would come through all the same. From there nobody can see that it is gone.
 mid=C[at[T]].mean(1);tn=np.cross(C[at[T[:,1]]]-C[at[T[:,0]]],C[at[T[:,2]]]-C[at[T[:,0]]]);tn/=np.maximum(np.linalg.norm(tn,axis=1),1e-12)[:,None];nb=NB[bodyv[tree.query(mid)[1]]];face=(tn*nb).sum(1)
 facing=np.repeat(face,24);bary=np.random.default_rng(7).dirichlet((1,1,1),(len(T),24));shell=(C[at[T]][:,None]*bary[...,None]).sum(2).reshape(-1,3)[facing>.25];st=cKDTree(shell) if len(shell) else None;lining=np.zeros(len(T),bool)
 if st is not None:
  for d in np.arange(.001,.0335,.0025):lining|=(face<(-.25 if d<.0135 else -.6))&(st.query(mid+nb*d)[0]<.004)
  # So would a dress under its own jacket, or a tunic under its own belt.
  Q=at[T];piece=connected_components(coo_matrix((np.ones(Q.size),(Q.ravel(),np.roll(Q,-1,1).ravel())),(len(C),len(C))))[1][Q[:,0]];sp=np.repeat(piece,24)[facing>.25];under=np.ones(len(T),bool)
  for p in (mid,*(C[at[T[:,k]]]*.9+mid*.1 for k in range(3))):
   hit=np.zeros(len(T),bool)
   for d in (*np.arange(.002,.016,.003),*np.arange(.017,g.get('loose',.02)+.001,.004)):dd_,ii=st.query(p+nb*d,k=6,distance_upper_bound=.0045);hit|=(np.isfinite(dd_)&(sp[np.minimum(ii,len(sp)-1)]!=piece[:,None])).any(1)
   under&=hit
  lining|=under
 Tf=T[~lining]
 for l,(q,far) in enumerate(((None,0),(.42,.003),(.10,.012))):arr['t%d'%l]=(T if q is None else thin(C[at],cN[at],uv,Tf,max(90,int(len(T)*q)),far,work,f'{name}{l}',open_=(lambda P:np.ones(len(P),bool)) if l==1 else None,shade=ao)).astype(np.uint16)
 sc=[[*map(int,c.scale[a][:2]),c.scale[a][2]*.1] if a in c.scale else None for a in 'xyz'];dens=float(np.sqrt(area3/max(area2,1e-9)));finish(name,g,arr,span,V);bundle(out/(name+'.bin'),dict(id=name,layer=layer,span=span,scale=sc,density=dens,lift=g.get('lift',0)),arr)
 # KW_SHAPES=1: the pictures are as they were, only the cut has changed.
 if layer is not None and not (os.environ.get('KW_SHAPES') and (out/f'{name}.n.ktx2').exists()):
  I=1024;p=c.picture();im=np.asarray((Image.open(p).convert('RGBA') if p else Image.new('RGBA',(8,8),(128,128,128,255))).resize((I,I),Image.LANCZOS)).astype(float)/255;rgb=linear(im[...,:3]);mode=g.get('pic','grey');cover=np.zeros((I,I),bool);U=(uv%1)*I
  for t in T[:]:
   q=U[t];lo=np.floor(q.min(0)).astype(int).clip(0,I-1);hi=np.ceil(q.max(0)).astype(int).clip(0,I-1)
   if (hi-lo).max()<I*.7:cover[lo[1]:hi[1]+1,lo[0]:hi[0]+1]=True
  keepc=np.zeros((I,I));L=lum(rgb)
  if mode=='own':keepc[:]=1
  elif callable(mode):keepc=nd.gaussian_filter(mode(rgb).astype(float),.8)
  if g.get('flat'):L=np.full_like(L,.3)
  med=np.median(L[cover&(keepc<.5)]) if (cover&(keepc<.5)).any() else .3;grey=np.clip((L/max(med,1e-3))**g.get('contrast',.8),.05,3.4)*.22;tint=np.array(g.get('tint',(1,1,1)));own=np.clip(rgb*tint,0,1);res=own*keepc[...,None]+np.repeat(grey[...,None],3,2)*(1-keepc[...,None]);res=np.dstack([srgb(np.clip(res,0,1)),(1-keepc)*.98]) # never quite whole, or the packer leaves it out
  far=~cover;i=nd.distance_transform_edt(far,return_distances=False,return_indices=True);res=res[i[0],i[1]];Image.fromarray((res*255).round().astype(np.uint8)).save(work/f'{name}.c.png');q=None if g.get('plain') else c.picture('normalmapTexture');nm=np.asarray((Image.open(q).convert('RGB') if q else Image.new('RGB',(8,8),(128,128,255))).resize((I,I),Image.LANCZOS)).astype(np.uint8);nm=nm[i[0],i[1]];Image.fromarray(np.dstack([nm[...,0]]*3+[nm[...,1]])).save(work/f'{name}.n.png')
  for x in 'cn':ktx.encode(work/f'{name}.{x}.png',out/f'{name}.{x}.ktx2','color' if x=='c' else 'attrib',work,packer)
 print(name,g['src'],'v',len(at),[arr['t%d'%k].size//3 for k in range(3)],'hides',int(hid[:13380].sum()),'density',round(dens,2),(out/(name+'.bin')).stat().st_size,flush=True)
 return name,dict(slot=g['slot'],also=list(g.get('also',{})),kind=g['kind'],weave=g.get('weave','linen'),layer=layer,density=round(dens,3),label=g.get('label',name),sex=g.get('sex','mw'),lift=g.get('lift',0),own=g.get('own'),**(dict(arms=1) if g.get('arms') else {}))
def read(path):
 raw=zlib.decompress(Path(path).read_bytes(),-15);n=int.from_bytes(raw[:4],'little');meta=json.loads(raw[4:4+n]);return meta,{k:np.frombuffer(raw,np.dtype('<'+t) if t[1]!='1' else np.dtype(t),c,4+n+at) for k,(t,at,c) in meta['arrays'].items()}
# Overgarments. Like the bought clothes, every point hangs from
# three neighbours on the body, with the same anchors for every build.
def outerwear(out,book):
 m,b=read(out/'body.bin')
 body=b['m'].reshape(-1,3)*m['span']['m']/32767.
 trunk=(b['weight'].reshape(-1,4)*(b['joint'].reshape(-1,4)<2)).sum(1)
 ids=np.unique(b['at']);ids=ids[trunk[ids]>100];tree=cKDTree(body[ids])
 for name,weave in [('cloak','wool'),('hood','coarse'),('leaves','wool'),('girdle','leather'),('pelt','fur')]:
  P=[];uv=[];slot=[];ao=[];levels=[[],[],[]]
  def strip(width,rows,place,vat,detail=2,down=False):
   first=len(P)
   for j,row in enumerate(rows):
    for i in range(width+1):
     x,y,z,light=place(i/width,row)
     P.append([x,y,z]);uv.append([i/width,y]);slot.append(vat);ao.append(light)
   for l in range(detail+1):
    step=1 if not l or width<12 else 2**l
    for j in range(len(rows)-1):
     for i in range(0,width,step):
      a=first+j*(width+1)+i;c=a+width+1
      levels[l].extend([[a,a+step,c],[c,a+step,c+step]] if down else [[a,c,a+step],[c,c+step,a+step]])
  if name=='girdle':
   def band(u,h):
    a=u*np.pi*2;r=.003*np.cos(h*np.pi)-.032*ramp(abs(h),.9,1)
    return (.177+r)*np.sin(a),.24+h*.044-.012*np.cos(a),-.053-(.158+r)*np.cos(a),.56+.15*np.cos(h*np.pi*2)
   strip(40,[-1,-.9,-.79,-.62,0,.62,.79,.9,1],band,3)
   for h in [-1,1]:
    strip(8,[-1,1],lambda u,v:((u-.5)*.12,.228+h*.032+v*.004,-.229+.006*abs(2*u-1),.75),6,1)
    strip(2,[-1,1],lambda u,v:(h*.055+(u-.5)*.012,.228+v*.035,-.225,.68),6,1)
  else:
   fur=name=='pelt'
   # The collar turns in at the neck. Past the shoulder the folds
   # hang almost straight down, longest between the shoulder blades.
   width=80 if fur else 48
   plain=name in ('cloak','hood')
   if plain:
    # The hood pushed back between the shoulders. Its rolled lip is
    # gathered high at the neck and hangs in a hollow point behind.
    def cowl(u,t):
     a=u*np.pi*2;c=np.cos(a);b=max(-c,0);r=.011*np.sin(3*a+t*8)+.012*np.sin(t*7)
     return (.107+.073*t+r)*np.sin(a),.699-.143*t-.021*c-.132*b*b*t+.008*np.sin(a*7),-.026-(.117+.112*t+r)*c,.65+.22*np.cos(t*8)
    strip(40,[0,.06,.12,.26,.45,.71,.92,1],cowl,3,down=True)
   for layer in range(1 if plain else 2):
    def fold(u,t):
     a=.19+u*(2*np.pi-.38);front=np.cos(a);side=np.sin(a);back=max(0,-front)
     spread=ramp(t,-.06,.48)
     wave=.63*np.sin(12*a+.52*t)+.37*np.cos(19*a-1.3*t)
     if fur:
      # A hide drawn over the left shoulder. Turn the short layer
      # back into a thick collar, with the longer flank down the back.
      hang=ramp(t,.35,1)
      roll=np.sin(np.pi*t)
      edge=.018*np.cos(7*a)+.009*np.sin(17*a)+.013*np.sin(29*a)
      drop=.092+.067*side+.069*front**2+.272*back**2+edge
      if layer:drop=.023+.034*side+.048*front**2+.045*back+edge*.54
      r=spread*(1-.57*layer)+layer*.035*roll
      y=.69-.097*r+.018*side**2*roll-drop*hang+.012*wave*r+layer*(.025*roll-.055*t)
      pile=(.003+.011*t)*wave+.005*np.sin(37*a+3*t)*r
      x=side*(.083+.206*r+.02*t+.022*back+pile+.009*layer*roll)
      z=-.024-front*(.108+(.116 if front>0 else .089)*r+pile+.007*layer*roll)
      return x,y,z,.59+.15*wave+.11*layer-.17*(t<.12)+.1*np.sin(33*a+4*t)
     tips=np.cos(u*np.pi*24+layer*np.pi)
     cut=.026*tips+.011*np.sin(7*a)+.006*np.sin(33*a)
     if plain:cut=.008*np.sin(9*a)
     shoulder=.677-.071*spread-.025*max(0,front)+.044*np.sin(t*np.pi*2)*side**2+.008*wave*spread
     drop=.14+.407*back**2+.035*front**2
     if plain:drop=.16+.072*back+(.65*ramp(back,.04,.76) if name=='cloak' else 0)
     y=shoulder+.012*layer-max(0,t-.39)/.61*(drop*(1-.51*layer)+cut*t**4)
     room=.009*layer+(.004+.019*t)*wave
     x=side*(.061+.232*spread+room+.026*t+.082*t*back)
     z=-.024-front*(.077+(.132 if front>0 else .099)*spread+room+.008*t)-.016*max(front,0)
     return x,y,z,.66+.18*wave+.07*layer-.21*(t<.12)
    first=len(P)
    strip(width,[0,.10,.21,.32,.43,.61,.78,.93,1],fold,3 if fur or not layer else 1,down=True)
    # Measure along the fall and across each panel, in metres. Mirror
    # the panels so the short arc at the neck cannot shear a whole back.
    cloth=np.array(P[first:]).reshape(-1,width+1,3)
    length=np.linalg.norm(np.diff(cloth,axis=0),axis=2).cumsum(0)
    arc=np.linalg.norm(np.diff(cloth,axis=1),axis=2)
    for j,row in enumerate(arc):
     u=0
     for i in range(width+1):
      uv[first+j*(width+1)+i]=[u,0 if not j else length[j-1,i]*(1.67 if fur else 1)]
      if i<width:u+=row[i]*(1 if i//4%2==0 else -1)
    if fur:
     # The guard hairs break into little clumps at the cut edge. Lean
     # each tip over the lower layer and let its neighbours overlap it.
     for i in range(width):
      def tuft(u,v):
       s=(i+.5+.54*(2*u-1)*(1-.96*v)+.34*v*np.sin(14*i))/width
       x,y,z,k=fold(s,.78+.215*v)
       h=.018*v
       return x*(1+h),y-(.033+.021*np.sin(37*i+layer))*v*v,z*(1+h),k+.15*v
      strip(1,[0,.55,1],tuft,3,0,True)
      for j in range(6):uv[-6+j]=[(j%2)*.026,(j//2)*.047]
    else:
     def trim(u,t):
      x,y,z,k=fold(u,t)
      return x*1.012,y,z*1.016,k*.53
     strip(width,[.938,.96],trim,6,1,down=True)
   for side in [-1,1]:
    def strap(u,v):
     x=(u-.5)*.16
     if fur:return x,.526+side*x*.49+.011*v,-.256+x*x*1.7+side*.004,.61+.12*v
     return x,.495+side*x*.64+.012*v,-.244+x*x*1.33+side*.004,.81+.14*v
    strip(12,[-1,0,1],strap,5 if fur else 2,1)
   if fur:
    def buckle(u,v):
     a=2*np.pi*u;r=.026+.004*np.cos(2*np.pi*v)
     return r*np.cos(a),.526+r*np.sin(a),-.264+.004*np.sin(2*np.pi*v),.69+.18*np.cos(a)
    strip(16,[0,.25,.5,.75,1],buckle,6,1)
  P=np.asarray(P);d,i=tree.query(P,3);on=ids[i];w=1/(d+.008);w/=w.sum(1,keepdims=True)
  delta=P-(body[on]*w[:,:,None]).sum(1)
  span={};arr=dict(on=on.astype(np.uint16),by=on[:,0].astype(np.uint16),weld=np.arange(len(P),dtype=np.uint16),slot=np.array(slot,np.uint8),ao=u8(np.clip(ao,0,1)),uv=(np.array(uv)*8191).astype(np.int16),hide=np.zeros((len(body)+7)//8,np.uint8),dim=np.full(13380,255,np.uint8),room=np.full(len(body),127,np.int8))
  arr['off'],span['off']=i16(delta);arr['w'],span['w']=i16(w)
  for l,t in enumerate(levels):arr['t%d'%l]=np.array(t,np.uint16)
  bundle(out/'wear'/(name+'.bin'),dict(id=name,layer=None,span=span,scale=[None]*3,density=1,lift=0),arr)
  book['wear'][name]=dict(slot='second',also=[],kind='wrap',weave=weave,layer=None,density=1.45 if weave=='fur' else 1,label={'cloak':'Hooded cloak','hood':'Shoulder hood'}.get(name,name),sex='mw',lift=0,arms=int(name not in ('cloak','hood')))

def trappings(out,book):
 # Bind everything to the same body as a tunic. A flight feather has
 # one root on the back, a web takes a different finger on either side.
 m,b=read(out/'body.bin')
 body=b['m'].reshape(-1,3)*m['span']['m']/32767.
 joint=b['joint'].reshape(-1,4)[:,0];ids=np.unique(b['at'])
 trees={}
 def bind(where,joints):
  if joints not in trees:
   good=ids[np.isin(joint[ids],joints)]
   trees[joints]=good,cKDTree(body[good])
  good,tree=trees[joints]
  return good[tree.query(np.array(where)*.001)[1]]
 # At the first knuckle the fingers separate into five connected
 # surfaces. Fuse each pair at the claw while retaining the thumb
 # and the original weights for closing the hand around a tool.
 fingers=[];shift=[]
 T=b['at'][b['t0'].reshape(-1,3)]
 for side in [-1,1]:
  d=np.linalg.norm(body-[side*.488,.263,-.207],axis=1)
  region=np.isin(joint,(16,17,18) if side>0 else (8,9,10))
  t=T[((d>.121)&region)[T].all(1)]
  cc=connected_components(coo_matrix((np.ones(t.size),(t.ravel(),np.roll(t,1,1).ravel())),(len(body),len(body))))[1]
  digits=sorted([np.where(cc==i)[0] for i in np.flatnonzero(np.bincount(cc)>180)],key=lambda f:body[f,2].mean())
  assert len(digits)==4
  for i in [1,3]:
   f=digits[i];g=digits[i-1];tip=body[g[d[g].argmax()]]-body[f[d[f].argmax()]]
   fingers.extend(f);shift.extend(tip*.84*ramp(d[f],.121,.175)[:,None])
 for name in ['reed','shell','carapace','seine','scutes','folded','spread']:
  P=[];U=[];S=[];A=[];J=[];hug=[];levels=[[],[],[]]
  bird=name in ('folded','spread');fish=name in ('seine','scutes')
  # A strip may survive at a distance with fewer ribs and a simpler edge.
  def panel(n,rows,place,slot,root=None,last=2,fit=0,reverse=False,both=False):
   start=len(P)
   for r in rows:
    for i in range(n+1):
     p,k=place(i/n,r)
     P.append(np.asarray(p)*.001);U.append((i/n,r));S.append(slot);A.append(k);hug.append(fit)
     J.append(root if root is not None else bind(p,(0,1)))
   for l in range(last+1):
    stride=2**l if n>=4 and n%4==0 else 1
    # A long feather is narrow at both ends. Keep its widest
    # section even when the far cut is down to a single rib.
    step=min(2**l,2) if both else 2**l
    for j in range(0,len(rows)-1,step):
     for i in range(0,n,stride):
      a=start+j*(n+1)+i;b0=start+min(j+step,len(rows)-1)*(n+1)+i
      for t in [[a,a+stride,b0],[a+stride,b0+stride,b0]]:
       levels[l].append(t[::-1] if reverse else t)
       if l and both:levels[l].append(t if reverse else t[::-1])
  def tube(path,slot,root=None,n=8,last=2):
   B=np.array(path,float);D=np.gradient(B[:,:3],axis=0)
   unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-8)
   L=unit(np.cross(D,[1,0,0] if abs(D[:,0]).mean()<abs(D[:,1:]).mean()*2 else [0,0,1]));H=unit(np.cross(D,L))
   def point(u,v):
    i=round(v*(len(B)-1));a=np.pi*2*u
    return B[i,:3]+B[i,3]*(L[i]*np.cos(a)+H[i]*np.sin(a)),.71+.24*v
   panel(n,np.linspace(0,1,len(B)),point,slot,root,last)
  def vane(a,b,width,root,turn=0,last=2,slot=0,light=1):
   d=np.subtract(b,a,dtype=float);side=np.cross(d,[0,0,1]);side/=max(1,np.linalg.norm(side))
   side=side*np.cos(turn)+np.array([0,0,1])*np.sin(turn)
   def feather(u,v):
    # Ridge along the shaft, bowed edges and a swept, narrow tip.
    x=2*u-1;t=(.37+.63*np.sin(min(v*2.2,1)*1.7))*(1-v**6*.97)
    p=a+d*v+side*width*x*t
    p[2]+=width*(.47*np.sin(v*np.pi)-.28*abs(x)*t)
    return p,(.34+.49*v+.16*(1-abs(x)))*light
   panel(4,[0,.22,.56,.82,1],feather,slot,root,last,both=True)
  if not bird and not fish:
   # The base is tucked under the belt. The tail has no independent
   # motion. It follows the pelvis through a stride or a seated turn.
   tube([(0,160,51,81),(0,104,156,92),(0,25,256,78),(0,-83,331,62),(12,-204,383,46),(32,-277,463,32),(61,-316,572,18),(95,-315,656,2)],0,bind([0,100,80],(0,)),16)
   for i,(y,z,r) in enumerate([(148,202,66),(96,252,58),(31,313,54),(-41,358,49),(-113,395,36),(-174,423,30)]):
    tube([(0,y+40,z-45,r*.66),(0,y,z,r*.57),(0,y-43,z+21,1)],2,bind([0,100,80],(0,)),8,1)
  for side in [-1,1]:
   root=bind([side*143,538,52],(1,))
   # Outside claw, centre claw and opposing thumb. Webbing between
   # the Gral's fingers folds with the same curl joints as the palm.
   hand=(16,17,18) if side>0 else (8,9,10)
   tips=[[451,216,-340],[521,170,-376],[551,137,-355],[566,126,-322],[565,130,-287]]
   if fish:
    for i in range(1,4):
     p,q=np.array(tips[i]),np.array(tips[i+1])
     def web(u,v):
      a=(1-u)*p+u*q
      return (a+(np.array([488,263,-207])-a)*(.45*v+.12*np.sin(np.pi*u)))*[side,1,1],.72
     panel(4,[0,.55,1],web,0,None,1)
     J[-15:]=[bind(p,hand) for p in np.asarray(P[-15:])*1000]
   else:
    for i in [0,1,3]:
     x,y,z=tips[i];path=[(x-4,y+12,z+11,9),(x,y,z,10),(x-5,y-14,z-12,6),(x-19,y-21,z-15,1)]
     tube([(side*x,y,z,r) for x,y,z,r in path],5,bind([x*side,y,z],hand),8,1)
   # A strop passes over each shoulder and crosses the breast.
   def belt(u,v):
    x=side*(131-251*v+42*(u-.5));y=656-448*v
    return [x,y,-187-61*np.sin(v*np.pi*.85)+.00146*x*x],.86-.3*abs(2*u-1)
   panel(4,np.linspace(0,1,21),belt,3,fit=9+3*side,reverse=side<0)
   if bird:
    open_=name=='spread'
    # Overlapping fans of primaries, secondaries and coverts.
    # Both cuts start between the same two shoulder blades.
    for j,(count,length) in enumerate([(13,1),(12,.74),(11,.47),(10,.28),(9,.15)]):
     for i in range(count):
      t=i/(count-1);w=length*(1-.04*np.cos(23*i))
      if open_:
       x=45+1041*t;y=546+443*t+102*np.sin(np.pi*t)
       a=[side*x,y,50+12*j+50*t]
       b0=[side*(x+(122+803*t**3)*w),y+(-609+1012*t**3)*w,223+13*j+113*w]
       width=86
      else:
       x=17+286*t;y=615+217*np.sin(t*2.26)-31*t
       a=[side*x,y,26+18*j+32*np.sin(t*np.pi)]
       b0=[side*(x+(34+106*t-417*t*t)*w),y-(624+608*t-161*t*t)*w,241+13*j-64*t+167*w]
       width=42
      vane(a,b0,width,root,(t-.42)*side*1.25,2 if j<2 else 1,0,.74+.22*np.cos(27*i))
    # A rounded leading edge hides the squared ends of the shafts.
    def shoulder(u,v):
     a=2*np.pi*v
     x=45+1041*u if open_ else 17+286*u
     y=546+443*u+102*np.sin(np.pi*u) if open_ else 615+217*np.sin(u*2.26)-31*u
     r=9+36*np.sin(np.pi*(.04+.95*u))**.49
     return [side*(x+19*np.cos(a)),y-16+r*np.cos(a),77+27*u+1.42*r*np.sin(a)],.56+.26*np.sin(a)
    panel(24,np.linspace(0,1,13),shoulder,0,root,reverse=side>0)
    # Short coverts follow the bend of the leading edge and lie
    # over the shafts on the inside as well as on the outside.
    for i in range(15):
     t=i/14;x=45+1041*t if open_ else 17+286*t
     y=546+443*t+102*np.sin(np.pi*t) if open_ else 615+217*np.sin(t*2.26)-31*t
     for f in (-1,1):
      z=77+27*t
      vane([side*x,y+17,z+22*f],[side*(x+24*t),y-122+18*np.cos(17*i),z+104*f+17],64 if open_ else 32,root,side*.39,1,0,.76+.12*np.cos(23*i))
    for i in range(6):
     t=i/5
     vane([side*(362+t*113),401-t*126,-23-179*t],[side*(459+t*58),236-76*t,62-176*t],36,bind([side*413,355,-79],(15,) if side>0 else (7,)),side*1.13,1)
    # Three toes and a rear spur over the foot. The toes hook down
    # to the sole, so they do not change the stance of the skeleton.
    foot=bind([side*196,-787,-74],(13,) if side>0 else (5,))
    for i in [-1,0,1,2]:
     x=198 if i==2 else 199+72*i;z=115 if i==2 else -312+abs(i)*46
     base=-27 if i==2 else -136
     tube([(side*199,-769,base,36),(side*(151+x*.25),-780,base*.69+z*.31,28),(side*x,-785,z*.9,17),(side*x,-796,z,11)],0,foot)
     tube([(side*x,-784,z*.87,14),(side*x,-790,z,12),(side*x,-810,z*1.09,1)],5,foot)
    continue
   if name=='carapace':
    # A salvaged turtle shell bound to the crossed breast straps,
    # with a dark raised rim and smaller side plates.
    def shield(u,v):
     a=np.pi*u;r=.03+.97*v
     return [side*202*r*np.sin(a),389+248*r*np.cos(a),85+141*(1-r*r)**.58+17*np.sin(a*4)**2*r],.76-.33*np.sin(3*v*np.pi)**16
    panel(28,np.linspace(0,1,15),shield,3,root,reverse=side>0)
    def rim(u,v):
     a=np.pi*u;r=1+.047*np.cos(v*2*np.pi)
     return [side*202*r*np.sin(a),389+248*r*np.cos(a),89+17*np.sin(a*4)**2+15*np.sin(v*np.pi*2)],.61
    panel(28,np.linspace(0,1,9),rim,5,root,reverse=side<0)
    continue
   # Split rushes fall away from a bound neck. The heavier
   # shell and iron cuts overlap in short scalloped courses.
   rows=2 if name=='reed' else 3
   for j in range(rows):
    count=38 if name=='reed' else 12 if name=='seine' else 9
    for i in range(count):
     t=(i+.5)/count;angle=(.029+.981*t)*np.pi
     if name=='seine' and side<0:continue
     def scale(u,v):
      h=(j+.86*v)/rows;a=angle+(u-.5)*np.pi/count*(1.45-v**5*(1.19 if name=='reed' else .54))
      if name=='seine':
       h*=.72;a+=.034*(-1)**j
      if name=='shell':h*=.86
      dx=np.sin(a);dz=-np.cos(a)
      fringe=1+(.11 if name!='reed' else .32)*np.cos(i*27+j*42)
      R=102+219*np.sin(h*1.52)+18*v+18*np.sin(u*np.pi)-19*abs(dz)
      y=691-42*h-131*h*h*fringe-119*abs(dz)*h-18*v*np.sin(u*np.pi)
      if name=='seine':
       R-=16*h
       y+=42*h+9*(j%2)-21*v+9*abs(2*u-1)
      return [side*R*dx,y,-34+dz*(R*.627+34)],.23+.46*v+.17*np.sin(u*np.pi)+.135*np.cos(i*37+j*7)
     panel(2 if count>10 else 4,[0,.5,1] if count>10 else [0,.25,.6,.9,1],scale,3 if not fish else 2,root,1 if count>10 and i%2 else 2,reverse=side<0)
   if fish:
    for j in range(7 if name=='scutes' else 0):
     a=.16+j*.135
     x=side*281*np.sin(a);y=456+45*np.sin(a);z=-42-214*np.cos(a)
     tube([(x,y+72,z+73,13),(x,y+7,z,11),(x+side*5,y-45-j%3*18,z-8,1)],6,root,8,1)
     tube([(x,y+95,z+20,17),(x,y+73,z-3,14),(x,y+72,z-11,6)],5,root,8,1)
    if name=='seine' and side>0:
     # Gather the net at the belt. Tie the diagonals off at the
     # selvedge of a tarred leather pouch instead of leaving free ends.
     belt=bind([74,97,-212],(0,))
     start=len(P)
     def bag(t,v):
      x=76+64*t*(1-.28*v**3)+12*v
      return [x,191-125*v+17*t*t*v,-225+.0016*x*x-18*np.sin(v*2)]
     panel(12,np.linspace(0,1,13),lambda u,v:(bag(2*u-1,v),.33+.12*np.sin(u*np.pi)),2,belt,2,20)
     for sign in (-1,1):
      for j in range(-4,5):
       def knot(u,v):
        t=j/3+sign*(v-.5)
        return bag(t+.035*(u-.5),v),.56+.08*np.cos(8*v*np.pi)
       panel(1,np.linspace(max(0,.5-sign*j/3-1),min(1,.5-sign*j/3+1),9),knot,3,belt,1,27)
      panel(1,np.linspace(0,1,13),lambda u,v:(bag(sign+.13*(u-.5),v),.65),2,belt,1,29)
     for end in (0,1):
      panel(12,[0,1],lambda u,v:(bag(2*u-1,end+.057*(v-.5)),.61),2,belt,1,29)
     # The lower pocket stands proud of the hem when the wearer bends.
     for i in range(start,len(P)):
      hug[i]+=round(30*ramp(180-P[i][1]*1000,0,100))
     # Box the sides and bottom back to the tunic. The seam shares
     # the front panel's skin weights and depth sample along its lip.
     for sign in (-1,1):
      edge=len(P)
      panel(1,np.linspace(0,1,13),lambda u,v:(bag(sign,v),.32+.16*u),2,belt,2,1,reverse=sign>0)
      for i in range(edge+1,len(P),2):hug[i]=20+round(30*ramp(180-P[i][1]*1000,0,100))
     edge=len(P)
     panel(12,[0,1],lambda u,v:(bag(2*u-1,1),.27+.12*v),2,belt,2,1)
     for i in range(edge+13,len(P)):hug[i]=20+round(30*ramp(180-P[i][1]*1000,0,100))
   if name=='seine':continue
   # A rolled leather binding protects the cut ends at the neck.
   def roll(u,v):
    a=u*np.pi;r=97+12*np.sin(v*2*np.pi)
    return [side*r*np.sin(a),674-12*np.sin(a)**2+13*np.cos(v*2*np.pi),-27-r*np.cos(a)],.72
   panel(24,np.linspace(0,1,9),roll,5,bind([0,616,-103],(1,)),reverse=side>0)
  # Repeating a root in the ordinary binding keeps a feather rigid.
  P=np.array(P);J=np.array(J);w=np.tile([32767,0,0],(len(P),1)).astype(np.int16)
  span=dict(w=1);arr=dict(on=J[:,None].repeat(3,1).astype(np.uint16),by=J.astype(np.uint16),weld=np.arange(len(P),dtype=np.uint16),slot=np.array(S,np.uint8),ao=u8(A),uv=(np.array(U)*8191).astype(np.int16),hide=np.zeros((len(body)+7)//8,np.uint8),dim=np.full(13380,255,np.uint8),room=np.full(len(body),127,np.int8),w=w)
  arr['off'],span['off']=i16(P-body[J])
  arr['hug']=np.array(hug,np.uint8)
  if not fish:
   arr['fingers']=np.array(fingers,np.uint16)
   arr['shift'],span['shift']=i16(shift)
  for l,t in enumerate(levels):arr['t%d'%l]=np.array(t,np.uint16)
  bundle(out/'wear'/(name+'.bin'),dict(id=name,layer=None,span=span,scale=[None]*3,density=1,lift=0),arr)
  # Keep part numbers stable across partial and full builds.
  book['wear'].pop(name,None)
  book['wear'][name]=dict(slot=None,kind='wrap',weave='leather',layer=None,density=1,label=name,sex='mw',lift=0,arms=1,wild=1)

def portrait(job):
 src,people,index,out,packer,work=job
 base=src['id'];name=base+people;s=src['sex'];m,a=read(out/(base+'.bin'))
 mid=np.array(m['marks']['mid']);child=s=='c';scale=.72 if child else .94 if s=='w' else 1
 p=a['p'].reshape(-1,3)*m['span']['p']/32767.;n=a['n'].reshape(-1,3)/127.;uv=a['uv'].reshape(-1,2)/65535
 k=a['kind'];t=a['t0'].reshape(-1,3);face=t[(k[t]==0).all(1)]
 pic=np.array(Image.open(work/(base+'.c.png')).convert('RGBA'));S=pic.shape[0]
 loc=RB.places(dict(p=p-mid,t=uv*[2,1]),face,512)
 near=nd.distance_transform_edt(np.isnan(loc[:,:,0]),return_distances=False,return_indices=True)
 loc=nd.zoom(loc[near[0],near[1]],(2,2,1),order=0)
 x,y,z=loc.transpose(2,0,1)
 cheek=(abs(x)>.023)&(abs(x)<.042)&(y<-.013)&(y>-.04)&(z<.014)
 skin=np.median(pic[:,:S,:3][cheek],axis=0)
 hair=np.asarray(([37,32,28] if people=='orc' else [[70,42,27],[137,72,37],[80,57,42],[99,63,37],[57,41,33],[161,154,141]][index%6]),float)
 lipY=(m['marks']['mouth'][1]-mid[1])*1000
 tone=RB.paintPeople(pic,loc,people,skin,hair if s=='m' else None,index,lipY)
 pic[:,S:S+S//2]=Image.fromarray(pic[:,S:]).resize((S//2,S),Image.LANCZOS);uv[k==1,0]=.5+(uv[k==1,0]-.5)*.5
 RB.swatches(pic,tone,hair,people=='orc')
 def form(v):return RB.sculpture(v,people,mid,child,scale,lipY)
 rest=form(p);P=rest.copy()
 # Normals follow the change of slope, lids and lips the change of expression.
 grad=np.stack([(form(p+v)-P)/.0001 for v in np.eye(3)*.0001],1)
 # A point pressed flat against the skull takes the skull normal below.
 grad[abs(np.linalg.det(grad))<1e-6]=np.eye(3)
 N=np.linalg.solve(grad,n[...,None])[...,0];N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)
 # A bun pulled back into the skull can fold over on itself. On the
 # poll use the normal of the rounded skull under the hair.
 if people!='elf':
  x,y,z=((p-mid)*1000).T
  scalp=ramp(z,105,147)
  if people=='orc':
   scalp=np.maximum.reduce([scalp,RB.poll(x,y,z),ramp(abs(x),34,51)*ramp(z,-16,8),ramp(z,24,57)*ramp(-y,25,46)])
  scalp*=(1-a['lean']/255)*(k==0)
  outward=(P-mid-[0,.009,.054 if people=='orc' else .072])/[.69,1,1]
  outward/=np.maximum(np.linalg.norm(outward,axis=1,keepdims=True),1e-6)
  if people=='orc':
   # Below the ear the surface turns into the neck.
   outward[:,1]*=ramp(y,-77,-26)
   outward/=np.maximum(np.linalg.norm(outward,axis=1,keepdims=True),1e-6)
  N+=(outward-N)*scalp[:,None]
  N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)
 if people=='orc' and not child:
  P+=(p-P)*(a['lean']/255)[:,None]
  # Relax old partings and the folded seams left by the retracted bob.
  # Join the twins on UV seams first so that they cannot come apart.
  _,ix=np.unique(p,axis=0,return_inverse=True);ix=ix.reshape(-1)
  edge=ix[face];rows=edge.ravel();cols=np.roll(edge,1,axis=1).ravel()
  A=coo_matrix((np.ones(len(rows)),(rows,cols)),shape=(ix.max()+1,)*2).tocsr()
  A=A+A.T
  weight=np.maximum(A.sum(axis=1).A,1)
  _,first=np.unique(ix,return_index=True)
  f=(scalp*ramp(y,-72,-39))[:,None]
  for j in range(6):
   P+=((A@P[first]/weight)[ix]-P)*f*.42
   N+=((A@N[first]/weight)[ix]-N)*f*.45
  N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)
 # A blink must never undo the relaxation of the scalp.
 for key in ('open','blink'):
  delta=a[key].reshape(-1,3)*(.05/127)
  a[key]=np.clip(np.round((form(p+delta)-rest)*(127/.05)),-127,127).astype(np.int8)
 marks=m['marks'];mouth=form(np.array([marks['mouth']]))[0];marks['mouth']=mouth.round(5).tolist()
 marks['eyes']=[[*form(np.array([q[:3]]))[0].round(5).tolist(),q[3]] for q in marks['eyes']]
 if people=='orc':
  for key in ('front','back'):marks[key]=round(marks[key]-.012,5)
 marks['crown']=float(P[k==0,1].max().round(5))
 marks['wide']=round(marks['wide']*dict(elf=.97,orc=1.06,dwarf=1.09)[people],4)
 if people!='dwarf' or not child:
  if people=='dwarf':marks['plaits']=len(p)
  extra,tri=RB.details(people,s,index,P,a,mid,mouth,scale)
  for l in range(3):
   key='t%d'%l;T=a[key].reshape(-1,3)
   if people=='orc':
    locks=(k==1)&((abs(p[:,1]-mid[1])>.012)|(p[:,2]-mid[2]>.02)|(abs(p[:,0]-mid[0])>.052))
    T=T[~locks[T].any(1)]
   a[key]=np.vstack([T,np.array(tri[l])+len(p)]).astype(np.uint16)
  P=np.vstack([P,extra['p']]);N=np.vstack([N,extra['n']]);uv=np.vstack([uv,extra['uv']])
  for key in ('kind','on','w','blink','open','lean'):
   v=a[key].reshape(len(p),-1)
   a[key]=np.vstack([v,extra[key].reshape(-1,v.shape[1]) if key in extra else np.zeros((len(extra['p']),v.shape[1]),v.dtype)])
 a['n']=(127*N).round().astype(np.int8);a['p'],m['span']['p']=i16(P);a['uv']=u16(uv);m['id']=name
 bundle(out/(name+'.bin'),dict(id=name,sex=s,marks=marks,span=m['span']),a)
 png=work/(name+'.c.png');Image.fromarray(pic).save(png);ktx.encode(png,out/(name+'.c.ktx2'),'color',work,packer)
 if people=='orc':
  # Take the relief of the old parting out of the shaved scalp too.
  normal=np.array(Image.open(work/(base+'.n.png')))
  mask=RB.poll(*(loc[::2,::2].transpose(2,0,1)*1000))
  normal[:,:S//2]=128+(normal[:,:S//2].astype(float)-128)*(1-mask[...,None])
  png=work/(name+'.n.png');Image.fromarray(normal).save(png);ktx.encode(png,out/(name+'.n.ktx2'),'attrib',work,packer)
 else:(out/(name+'.n.ktx2')).write_bytes((out/(base+'.n.ktx2')).read_bytes())
 print(name,[a['t%d'%l].size//3 for l in range(3)],flush=True)
 return dict(src,id=name,people=people,marks=marks,skin=(src['skin']*linear(tone/255)/np.maximum(.005,linear(skin/255))).round(4).tolist(),hair='black' if people=='orc' else src['hair'])
def wild(job):
 people,i,out,packer,work=job
 s='mmwwcmw'[i];name=s+str(i)+people
 donor=dict(m='m04',w='w13',c='c01')[s]
 m,a=read(out/(donor+'.bin'))
 marks=m['marks'];mid=np.array(marks['mid']);scale=.72 if s=='c' else .95 if s=='w' else 1
 pic,normal,tone=RB.hide(people,i)
 P,T,U,K,O,B,eye,small=RB.warden(people,i)
 size=scale*np.array([1.025 if i%2 else 1,1.,.95 if i%2 else 1])
 if i>=5:size*=[1.035,1.04,1.07]
 if people=='gral':size*=[1.09,1.14,1.06]
 offset=np.array(dict(vesk=[0,38,-56],gral=[0,-15,-56],krell=[0,0,-16])[people])*scale*.001
 P=mid+offset+P*size*.001;O*=size*.001;B*=size*.001
 ex,ey,ez=eye*size*.001
 marks['eyes']=[[ex*sign,mid[1]+ey+offset[1],mid[2]+ez+offset[2],.016*scale] for sign in [-1,1]]
 marks['mouth']=[0,mid[1]+offset[1]-.046*scale,float(P[:,2].min())+.021]
 marks.update(crown=P[:,1].max(),wide=np.ptp(P[:,0]),front=P[:,2].min(),back=P[:,2].max(),wild=True)
 # Keep the donor's weld, including the narrow underlap and all of
 # its shape weights. The throat vanishes inside the back of the jaw.
 p=a['p'].reshape(-1,3)*m['span']['p']/32767.
 t=a['t0'].reshape(-1,3);use,t=np.unique(t[((a['kind']==0)&(p[:,1]<mid[1]-.028*scale))[t].all(1)],return_inverse=True)
 t=t.reshape(-1,3);p=p[use];blend=ramp(p[:,1]-mid[1],-.101*scale,-.045*scale)*(1-a['lean'][use]/255.)
 p[:,0]*=1+(.53 if people=='gral' else -.13)*blend
 p[:,2]+=(mid[2]+.085*scale-p[:,2])*blend*(.28 if people=='gral' else .6)
 # Draw the donor chin into the neck below the raised Vesk skull.
 if people=='vesk':
  p[:,2]+=(mid[2]+.052*scale-p[:,2])*ramp(p[:,1]-mid[1],-.13*scale,-.067*scale)*.29*(1-a['lean'][use]/255.)
 p+=offset*blend[:,None]
 M=len(P);anchor=a['on'].reshape(-1,3)[np.flatnonzero(a['kind']==2)[0],0]
 a['on']=np.vstack([np.full((M,3),anchor),a['on'].reshape(-1,3)[use]]).astype(np.uint16)
 a['w']=np.vstack([np.tile([32767,0,0],(M,1)),a['w'].reshape(-1,3)[use]]).astype(np.int16)
 a['lean']=np.r_[np.zeros(M,np.uint8),a['lean'][use]]
 a['kind']=np.r_[K,a['kind'][use]]
 for key,shift in [('open',O),('blink',B)]:a[key]=np.vstack([shift/.05*127,np.zeros_like(p)]).round().clip(-127,127).astype(np.int8)
 P=np.vstack([P,p]);U=np.vstack([U,np.c_[((p[:,2]-mid[2])*1000/scale+237)/932,.5-(p[:,1]-mid[1])*1000/scale/380]])
 T=np.vstack([T,M+t]);N=normals(P,T)
 a['n']=(127*N).round().astype(np.int8);a['p'],m['span']['p']=i16(P);a['uv']=u16(U)
 a['t0']=T.astype(np.uint16)
 # Retain the broad forms where a scar or a lip would be under
 # a pixel wide. Give the painted scales more weight than the normals.
 T=T[~np.isin(T,small).any(1)]
 eyes=(a['kind'][T]==2).all(1)
 a['t1']=np.vstack([thin(P,N,U,T[eyes],84,.05,work,name+'eye'),thin(P,N,U*[2,1],T[~eyes],2950,.05,work,name,picture=.29,open_=lambda v:v[:,1]<mid[1]-.11*scale)]).astype(np.uint16)
 # At the handover the crowd reuses this same cut. Simplify in
 # the packed coordinates used by the common sheet.
 pos=a['p']*m['span']['p']/32767.;norm=a['n']/127.;uv=a['uv']/65535.*[2,1]
 a['t2']=np.vstack([thin(pos,norm,uv,T[eyes],70,.05,work,name+'eye'),thin(pos,norm,uv,T[~eyes],1230,.05,work,name,picture=.29)]).astype(np.uint16)
 bundle(out/(name+'.bin'),dict(id=name,sex=s,marks=marks,span=m['span']),a)
 for k,im in [('c',pic),('n',normal)]:
  png=work/(name+'.'+k+'.png');Image.fromarray(im).save(png);ktx.encode(png,out/(name+'.'+k+'.ktx2'),'color' if k=='c' else 'attrib',work,packer)
 print(name,[a['t%d'%l].size//3 for l in range(3)],flush=True)
 return dict(id=name,sex=s,people=people,hair='bald',tone=2,age=0 if s=='c' else 3 if i>=5 else 1+i%2,hat=0,marks=marks,skin=(linear(tone/255)/[.52,.29,.19]).round(4).tolist())

def crowd(ws,out,book,packer,work):
 # Everybody's two coarser faces in one parcel, and all of their pictures on one sheet.
 _,b=read(out/'body.bin');J,Wt=b['joint'].reshape(-1,4),b['weight'].reshape(-1,4).astype(float);chest=(Wt*(J==1)).sum(1);head_=(Wt*(J==2)).sum(1);cells=12;W=168;sheet=np.zeros((cells*W,cells*W,4),np.uint8);cat={k:[] for k in('p','n','uv','kind','chest','t1','t2')};far=[];nv=0;ni=[0,0]
 for i,h in enumerate(book['heads']):
  m,a=read(out/'heads'/(h['id']+'.bin'));t=[]
  # Everybody in a crowd gets the same number of corners, and fewer than somebody who is by themselves.
  k_=a['kind'];T0=a['t0'].reshape(-1,3).astype(int)
  # As on the middle head, leave the little lip sockets inside the
  # mouth rather than blending flesh and enamel in one triangle.
  orc=h.get('people')=='orc'
  if orc:
   gum=(k_==0)&(a['uv'][::2]>.91*65535)
   T0=T0[~gum[T0].any(1)]
  if h.get('people') in RB.wardens:T0=a['t2'].reshape(-1,3).astype(int)
  kk=k_[T0].max(1);P_=a['p'].reshape(-1,3)*m['span']['p']/32767.;hairy=(kk==1).any()
  for l,(most,eye,lock) in enumerate(((1300,70,300),(420,24,110))):
   # Hair in loose strands will not go below a certain number, and then the skin makes room for it.
   if orc and not l:lock=204
   less=0
   for _ in range(6):
    q=np.vstack([thin(P_,a['n'].reshape(-1,3)/127.,a['uv'].reshape(-1,2)/65535.*[2,1],T0[c],w,.05,work,f'crowd{l}{j}',*((.05,.004) if j!=2 else (.02,.003))) for j,(c,w) in enumerate((((kk==0)|(kk>=100),most-eye-less-(lock if hairy else 0)),(kk==2,eye),(kk==1,lock))) if c.any()])
    if len(q)<=most:break
    less+=len(q)-most+4
   assert len(q)<=most,(h['id'],len(q))
   t.append(q)
  use,inv=np.unique(np.concatenate([t[0],t[1]]),return_inverse=True);inv=inv.reshape(-1,3);k=len(t[0]);t=[inv[:k],inv[k:]];g=lambda n,w:a[n].reshape(-1,w)[use]
  on=g('on',3).astype(int);w=g('w',3)/32767.;c=(chest[on]*w).sum(1);d=(head_[on]*w).sum(1);cat['p'].append((g('p',3)*m['span']['p']/32767.));cat['n'].append(g('n',3));cat['uv'].append(g('uv',2));cat['kind'].append(np.where(g('kind',1)[:,0]>99,0,g('kind',1)[:,0]));drape=use>=m['marks'].get('plaits',len(P_))
  cat['chest'].append(np.where(drape,1,np.where(g('kind',1)[:,0]>0,0,c/np.maximum(c+d,1e-6)))*g('lean',1)[:,0]/255.)
  row=[nv,len(use)]
  for l in range(2):cat['t%d'%(l+1)].append(t[l]);row+=[ni[l],t[l].size];ni[l]+=t[l].size
  nv+=len(use);far.append(row);im=Image.open(work/(h['id']+'.c.png')).convert('RGBA');A=np.asarray(im).astype(float)/255;locks=A[:,A.shape[1]//2:]
  if h.get('people') in RB.wardens:locks=locks[:0]
  elif h.get('people'):
   # Avoid the swatches of ivory, skin and brass below the loose hair.
   locks=locks[:,:locks.shape[1]//2] if h['people']=='elf' else locks[:locks.shape[0]*2//5,locks.shape[1]//2:]
  seen=locks[...,3]>.6
  h['mane']=[round(float(v),4) for v in np.median(linear(locks[...,:3])[seen],0)] if seen.sum()>200 else None
  # Those with no loose locks have it painted on, and that takes a dye as well.
  if h['mane'] is None:
   F_=A[:,:A.shape[1]//2];solid=F_[...,3]<.25
   if solid.sum()>4000:h['mane']=[round(float(v),4) for v in np.median(linear(F_[...,:3])[solid],0)]
  # Shrinking a lock of hair leaves its edges thinner than it was.
  s=im.resize((W,W),Image.LANCZOS);sheet[i//cells*W:i//cells*W+W,i%cells*W:i%cells*W+W]=np.asarray(s)
 arr={};span={};arr['p'],span['p']=i16(np.vstack(cat['p']));arr['n']=np.vstack(cat['n']).astype(np.int8);arr['uv']=np.vstack(cat['uv']).astype(np.uint16);arr['kind']=np.concatenate(cat['kind']).astype(np.uint8);arr['chest']=u8(np.concatenate(cat['chest']))
 for l in (1,2):arr['t%d'%l]=np.vstack(cat['t%d'%l]).astype(np.uint16)
 bundle(out/'heads/all.bin',dict(id='all',span=span,far=far,cells=cells),arr);Image.fromarray(sheet).save(work/'all.c.png');ktx.encode(work/'all.c.png',out/'heads/all.c.ktx2','color',work,packer);book['cells']=cells;print('crowd',nv,ni,(out/'heads/all.bin').stat().st_size,(out/'heads/all.c.ktx2').stat().st_size)
if __name__=='__main__':
 ws=Path(sys.argv[1]).resolve();packer=sys.argv[2];ask={a.split('=')[0]:(a.split('=')[1].split(',') if '=' in a else None) for a in sys.argv[3:]} or dict(body=None,heads=None,wear=None);out=root/'public/folk';out.mkdir(parents=True,exist_ok=True);work=ws/'mh/work';work.mkdir(exist_ok=True);bookf=root/'shared/folkBook.js';book=json.loads(bookf.read_text().split('export default ',1)[1]) if bookf.exists() else {}
 (out/'wear').mkdir(exist_ok=True);(out/'heads').mkdir(exist_ok=True);layers={};k=2
 for n,g in CLOSET.items():
  if g.get('pic','grey')!='none':layers[n]=k;k+=1
 if 'body' in ask:
  body(ws,out,packer,work);S=skins(ws)
  for s in 'mw':Image.fromarray((np.dstack([srgb(S[s]),np.zeros((1024,1024))])*255).round().astype(np.uint8)).save(work/f'skin-{s}.c.png');ktx.encode(work/f'skin-{s}.c.png',out/f'skin-{s}.c.ktx2','color',work,packer)
 with Pool(7) as pool:
  h=pool.map_async(head,[(c,str(ws),str(out/'heads'),packer,str(work)) for c in RB.CAST if not ask['heads'] or c[0] in ask['heads']],1) if 'heads' in ask else None
  w=pool.map_async(garment,[(n,layers.get(n),str(ws),str(out/'wear'),packer,str(work)) for n,g in CLOSET.items() if not ask['wear'] or n in ask['wear']],1) if 'wear' in ask else None
  if h:
   got={r['id']:r for r in h.get()};old={r['id']:r for r in book.get('heads',[])};old.update(got);book['heads']=[old[c[0]] for c in RB.CAST if c[0] in old]
  if w:
   d=dict(w.get());old=book.get('wear',{});old.update(d);book['wear']={n:dict(old[n],layer=layers.get(n)) for n in CLOSET if n in old}
 if 'wear' in ask or 'outerwear' in ask:outerwear(out,book)
 if 'wear' in ask or 'wild' in ask or 'trappings' in ask:trappings(out,book)
 if 'heads' in ask or 'portraits' in ask:
  old={h['id']:h for h in book['heads'] if not h.get('people') or ask.get('portraits')}
  todo=[(old[base],people,i,out/'heads',packer,work) for people,group in RB.portraits.items() for i,base in enumerate(group.split()) if not ask.get('portraits') or base+people in ask['portraits']]
  with Pool(4) as pool:
   for got in pool.imap(portrait,todo):old[got['id']]=got
  book['heads']=list(old.values())
 if 'heads' in ask or 'wild' in ask or 'portraits' in ask and not ask.get('portraits'):
  jobs=[(k,i,out/'heads',packer,work) for k in RB.wardens for i in range(7)]
  old={h['id']:h for h in book['heads'] if h.get('people') not in RB.wardens}
  with Pool(4) as pool:
   for got in pool.imap(wild,jobs):old[got['id']]=got
  book['heads']=list(old.values())
 if 'crowd' in ask or 'heads' in ask or 'portraits' in ask or 'wild' in ask:crowd(ws,out,book,packer,work)
 bookf.write_text('// Written by tools/people/build.py\nexport default '+json.dumps(book,separators=(',',':'))+'\n')
