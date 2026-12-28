"""The MakeHuman body (CC0): one mesh for everybody, its shapes, and the
garments that are bound to it and follow it whatever shape it takes.
Units are metres, y up, facing -z like everybody else in the game."""
import json,re
from functools import lru_cache
from pathlib import Path
import numpy as np
from collections import defaultdict
AGES=dict(baby=0,child=.1875,young=.5,old=1.)
class Obj:
 """Corners share a vertex only where they share the picture as well."""
 def __init__(s,path,groups=None):
  V=[];U=[];F=[];G=[];g=''
  for l in open(path,encoding='utf8',errors='replace'):
   if l[:2]=='v ':V.append([float(x) for x in l.split()[1:4]])
   elif l[:3]=='vt ':U.append([float(x) for x in l.split()[1:3]])
   elif l[:2]=='g ':g=l[2:].strip()
   elif l[:2]=='f ':
    c=[(int(p[0])-1,int(p[1])-1 if len(p)>1 and p[1] else 0) for p in (q.split('/') for q in l.split()[1:])]
    if groups is None or groups(g):F.append(c);G.append(g)
  s.v=np.array(V);s.uv=np.array(U) if U else np.zeros((1,2));s.faces=F;s.groups=G
 def corners(s,keep=None):
  """at (vertex of each corner point), uv, triangles, and the face each came from."""
  seen={};at=[];uv=[];T=[];of=[]
  for i,f in enumerate(s.faces):
   if keep is not None and not keep[i]:continue
   q=[]
   for c in f:
    k=seen.get(c)
    if k is None:k=seen[c]=len(at);at.append(c[0]);uv.append(s.uv[c[1]])
    q.append(k)
   for a in range(1,len(q)-1):T.append((q[0],q[a],q[a+1]));of.append(i)
  return np.array(at),np.array(uv),np.array(T),np.array(of)
class Human:
 def __init__(s,data):
  s.data=Path(data);s.obj=Obj(s.data/'3dobjs/base.obj');s.base=s.obj.v
  k=json.loads((s.data/'rigs/default.mhskel').read_text());s.bones=k['bones'];s.joints=k['joints'];s.weights=json.loads((s.data/'rigs/default_weights.mhw').read_text())['weights']
 @lru_cache(None)
 def target(s,name):
  p=s.data/'targets'/(name+'.target')
  if not p.exists():return None
  r=[l.split() for l in p.read_text().splitlines() if l and l[0] not in '#"']
  return np.array([int(q[0]) for q in r],int),np.array([[float(x) for x in q[1:4]] for q in r]).reshape(-1,3)
 def shape(s,male=.5,age=.5,weight=.5,muscle=.5,height=.5,proportions=.5,cup=.5,firm=.5,race=(1,0,0),extra={}):
  """Any mixture of people. Every argument runs from 0 to 1."""
  V=s.base.copy()
  def lay(n,w):
   if w>1e-4:
    t=s.target(n)
    if t is not None:V[t[0]]+=t[1]*w
  g=[('male',male),('female',1-male)];A=list(AGES.items());a=[]
  for (n0,x0),(n1,x1) in zip(A,A[1:]):
   if x0<=age<=x1:t=(age-x0)/(x1-x0);a=[(n0,1-t),(n1,t)];break
  three=lambda v,lo,mid,hi:[(lo,max(0,1-2*v)),(mid,1-abs(2*v-1)),(hi,max(0,2*v-1))]
  m=three(muscle,'minmuscle','averagemuscle','maxmuscle');w=three(weight,'minweight','averageweight','maxweight');h=three(height,'minheight','','maxheight');p=three(proportions,'uncommonproportions','','idealproportions');c=three(cup,'mincup','averagecup','maxcup');f=three(firm,'minfirmness','averagefirmness','maxfirmness')
  for gn,gw in g:
   for an,aw in a:
    for rn,rw in zip(('caucasian','african','asian'),race):lay(f'macrodetails/{rn}-{gn}-{an}',gw*aw*rw)
    for mn,mw in m:
     for wn,ww in w:
      q=gw*aw*mw*ww
      if q<=1e-4:continue
      lay(f'macrodetails/universal-{gn}-{an}-{mn}-{wn}',q)
      for hn,hw in h:
       if hn:lay(f'macrodetails/height/{gn}-{an}-{mn}-{wn}-{hn}',q*hw)
      for pn,pw in p:
       if pn:lay(f'macrodetails/proportions/{gn}-{an}-{mn}-{wn}-{pn}',q*pw)
      if gn=='female':
       for cn,cw in c:
        for fn,fw in f:lay(f'breast/{gn}-{an}-{mn}-{wn}-{cn}-{fn}',q*cw*fw)
  for n,x in extra.items():lay(n,x)
  return s.modest(V)
 def modest(s,V):
  """What shows through a bodice is nobody's business: two small round patches of
  the chest are drawn again as the skin about them would go on."""
  if not hasattr(s,'patch'):
   s.patch=[];s.patch=s._patches(s.shape(male=0))
  V=V.copy()
  for i,o,M in s.patch:V[i]=M@V[o]
  return V
 def _patches(s,V,reach=.45):
  near=defaultdict(set)
  for f,g in zip(s.obj.faces,s.obj.groups):
   if g=='body':
    q=[a for a,_ in f]
    for a,b in zip(q,q[1:]+q[:1]):near[a].add(b);near[b].add(a)
  neck=s.joint(V,'neck01____head')[1];out=[];ids=np.array(sorted(near))
  for g in(-1,1):
   P=V[ids];m=(P[:,0]*g>.3)&(P[:,0]*g<1.6)&(P[:,1]<neck-.6)&(P[:,1]>neck-3.6);tip=ids[m][np.argmax(P[m][:,2])]
   on=[int(v) for v in ids if np.linalg.norm(V[v]-V[tip])<reach];rim=set(on)
   for _ in range(2):rim|={b for a in rim for b in near[a]}
   every=sorted(rim);k={v:i for i,v in enumerate(every)};inner=[v for v in every if v in on or near[v]<=rim];L=np.zeros((len(inner),len(every)))
   for r,v in enumerate(inner):
    L[r,k[v]]=1
    for b in near[v]:L[r,k[b]]-=1/len(near[v])
   a=[k[v] for v in on];b=[i for i in range(len(every)) if i not in set(a)];there=np.array([every[i] for i in b]);plate=-np.linalg.lstsq(L[:,a],L[:,b],rcond=None)[0];own=[inner.index(v) for v in on];drum=-np.linalg.solve(L[np.ix_(own,a)],L[np.ix_(own,b)])
   out.append((np.array(on),there,plate*.45+drum*.55))
  return out
 def joint(s,V,name):return V[s.joints[name]].mean(0)
class Cloth:
 """A garment: where each of its points hangs on the body, and what it hides."""
 def __init__(s,folder):
  s.folder=Path(folder);p=next(s.folder.glob('*.mhclo'));s.name=s.folder.name;s.scale={};s.hide=[];rows=[];mode='';s.depth=50;s.mat=None;obj=None
  for l in p.read_text(errors='replace').splitlines():
   q=l.split()
   if not q or q[0]=='#':continue
   if q[0] in('x_scale','y_scale','z_scale'):s.scale[q[0][0]]=(int(q[1]),int(q[2]),float(q[3]));continue
   if q[0]=='obj_file':obj=q[1];continue
   if q[0]=='material':s.mat=q[1];continue
   if q[0]=='z_depth':s.depth=int(q[1]);continue
   if q[0]=='verts':mode='v';continue
   if q[0]=='delete_verts':mode='d';q=q[1:]
   elif not re.match(r'^-?\d',q[0]):
    mode='' ;continue
   if mode=='v':rows.append((int(q[0]),int(q[1]),int(q[2]),*map(float,q[3:9])) if len(q)>=9 else (int(q[0]),)*3+(1.,0.,0.,0.,0.,0.))
   elif mode=='d':
    i=0
    while i<len(q):
     if i+2<len(q) and q[i+1]=='-':s.hide+=range(int(q[i]),int(q[i+2])+1);i+=3
     else:s.hide.append(int(q[i]));i+=1
  s.obj=Obj(s.folder/obj);r=np.array(rows);s.on=r[:,:3].astype(int);s.w=r[:,3:6];s.off=r[:,6:9];s.hide=np.array(sorted(set(s.hide)),int)
  m={}
  f=s.folder/s.mat if s.mat else None
  if f and f.exists():
   for l in f.read_text(errors='replace').splitlines():
    q=l.split(None,1)
    if len(q)==2:m[q[0]]=q[1].strip()
  s.look=m
 def picture(s,k='diffuseTexture'):
  n=s.look.get(k)
  if not n:return None
  p=(s.folder/n);return p if p.exists() else None
 def fit(s,V):
  k=np.array([abs(V[a,i]-V[b,i])/d if (a,b) else 1 for i,(a,b,d) in ((i,s.scale.get(c,(0,0,0))) for i,c in enumerate('xyz')) if d] or [1]) if len(s.scale)==3 else np.ones(3)
  return (V[s.on]*s.w[...,None]).sum(1)+s.off*k
def metres(V):
 """To the game's axes: decimetres to metres, and turned to face -z."""
 return V*np.array([-.1,.1,-.1])
def normals(V,T):
 n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);o=np.zeros_like(V)
 for i in range(3):np.add.at(o,T[:,i],n)
 return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-12)
