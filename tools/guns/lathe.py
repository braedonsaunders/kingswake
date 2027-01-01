"""Small parts nobody sells a model of: cartridges, shells, a telescope with its
mounts, a bayonet. Pieces are (positions, normals, uvs, triangles) in metres."""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'props'))
from remake import normals
def finish(v,k,crease=40):
 N=normals(v,k,crease).reshape(-1,3);P=np.c_[k.ravel(),np.round(N*200).astype(int)];_,first,back=np.unique(P,axis=0,return_index=True,return_inverse=True)
 V=v[k.ravel()[first]];return V,N[first],np.zeros((len(V),2)),back.reshape(-1,3)
def turned(rows,seg=28,axis='z',at=(0,0,0),crease=40,squash=(1,1)):
 """rows of (distance along the axis, radius), from one end to the other"""
 a=np.linspace(0,2*np.pi,seg,endpoint=False);v=[];k=[];rings=[]
 for z,r in rows:
  if r<=1e-7:rings.append([len(v)]);v.append((0,0,z))
  else:rings.append(list(range(len(v),len(v)+seg)));v+=[(r*np.cos(t)*squash[0],r*np.sin(t)*squash[1],z) for t in a]
 for A,B in zip(rings,rings[1:]):
  for i in range(seg):
   j=(i+1)%seg
   if len(A)==1 and len(B)==1:continue
   if len(A)==1:k.append((A[0],B[j],B[i]))
   elif len(B)==1:k.append((A[i],A[j],B[0]))
   else:k+=[(A[i],A[j],B[j]),(A[i],B[j],B[i])]
 v=np.array(v,float);k=np.array(k,np.int64)
 if axis=='x':v=v[:,[2,1,0]]*[1,1,-1]
 if axis=='y':v=v[:,[0,2,1]]*[1,1,-1]
 return finish(v+np.array(at),outward(v,k),crease)
def outward(v,k):
 """Whichever way the profile was written, the skin faces out"""
 a,b,c=(v[k[:,i]] for i in range(3));return k if (np.cross(a,b)*c).sum()>0 else k[:,::-1]
def box(size,at=(0,0,0),bevel=.0006,taper=None):
 """A block with its edges broken"""
 s=np.array(size)/2;b=min(bevel,*(s*.9));v=[];ix={}
 for sx in (-1,1):
  for sy in (-1,1):
   for sz in (-1,1):
    for ax in range(3):
     q=np.array([sx,sy,sz])*(s-b);q[ax]=np.array([sx,sy,sz])[ax]*s[ax];ix[sx,sy,sz,ax]=len(v);v.append(q)
 k=[]
 def face(*c):
  for i in range(1,len(c)-1):k.append((c[0],c[i],c[i+1]))
 for ax in range(3):
  u,w=(ax+1)%3,(ax+2)%3
  for sg in (-1,1):
   def g(a,b_):q=[0,0,0];q[ax]=sg;q[u]=a;q[w]=b_;return ix[(*q,ax)]
   face(*[g(a,b_) for a,b_ in ((-1,-1),(1,-1),(1,1),(-1,1))][::sg])
  for a in (-1,1):
   for b_ in (-1,1):
    q=[0,0,0];q[u]=a;q[w]=b_
    def h(t,x):r=list(q);r[ax]=t;return ix[(*r,x)]
    face(*[h(-1,u),h(1,u),h(1,w),h(-1,w)][::a*b_])
 for sx in (-1,1):
  for sy in (-1,1):
   for sz in (-1,1):face(*[ix[sx,sy,sz,i] for i in range(3)][::sx*sy*sz])
 v=np.array(v);k=np.array(k)
 if taper:v=taper(v)
 return finish(v+np.array(at),k,25)
def joined(*p):
 at=np.cumsum([0]+[len(q[0]) for q in p]);return tuple(np.vstack([q[i] for q in p]) for i in range(3))+(np.vstack([q[3]+o for q,o in zip(p,at)]),)
def moved(p,at=(0,0,0),turn=None):
 v,n,t,k=p
 if turn is not None:v,n=v@turn.T,n@turn.T
 return v+np.array(at),n,t,k
def about(axis,deg):
 a=np.radians(deg);c,s=np.cos(a),np.sin(a)
 return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[axis],float)
def cartridge(r,case,over,rim=1.13,neck=.96,seg=20):
 """-> brass, lead. The base is at z=0 and the ball points at -z."""
 c=[(0,0),(0,r*.34),(-.0002,r*.36),(-.0002,r*rim*.93),(-.0005,r*rim),(-.0013,r*rim),(-.0016,r*.9),(-.0026,r*.93),(-.0032,r),(-case*.72,r),(-case*.86,r*neck),(-case,r*neck),(-case,r*neck*.9),(-case+.001,r*neck*.88)]
 b=[(-case+.0008,r*neck*.9),(-case-over*.35,r*neck*.9),(-case-over*.7,r*neck*.7),(-case-over*.93,r*neck*.42),(-case-over,r*neck*.3),(-case-over,0)]
 return turned(c,seg),turned(b,seg)
def shell(r=.0101,long=.064,seg=22):
 """-> brass head, paper case"""
 h=[(0,0),(0,r*.3),(-.0003,r*.32),(-.0003,r*1.09),(-.0007,r*1.13),(-.0016,r*1.13),(-.002,r*1.01),(-.0125,r*1.01),(-.013,r*.97)]
 c=[(-.0125,r*.97),(-long+.0015,r*.97),(-long,r*.9),(-long+.0002,r*.72),(-long+.0022,r*.66),(-long+.0022,0)]
 return turned(h,seg),turned(c,seg)
def tube(rows,inner,seg=40):
 """A pipe: the outside as rows of (z, r) from the back to the front, then back through the bore"""
 z0,z1=rows[0][0],rows[-1][0];return turned([(z0,inner),*rows,(z1,inner),(z1+(z0-z1)*.02,inner*.985)],seg)
