#!/usr/bin/env python3
"""Stretches the one MakeHuman head over the photographed heads of the Microsoft
Rocketbox avatars (MIT), so that every face is the same mesh and no neck is ever cut.

 wrap.py <makehuman data> <raw heads> <high glbs> <out> [id,id]"""
import json,sys
from pathlib import Path
from multiprocessing import Pool
import numpy as np
from scipy import ndimage as nd,sparse as sp
from scipy.sparse.linalg import splu
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
here=Path(__file__).resolve().parent;sys.path[:0]=[str(here),str(here.parent)]
from human import Human,Cloth,metres,normals
import heads as RB
turn=np.array([-1,1,-1.])
BASE={'m':dict(male=1,age=.5,muscle=.55),'w':dict(male=0,age=.5),'c':dict(male=.5,age=.21)}
class View:
 """What is in front, looked at along one axis: 0 the side, 2 the face."""
 def __init__(s,P,T,axis,res=.0005,lo=(-.11,-.17),hi=(.11,.14),sign=-1):
  s.a=[2,1] if axis==0 else [0,1];s.lo=np.array(lo);s.res=res;w,h=((np.array(hi)-lo)/res).astype(int);s.d=np.full((h,w),np.inf);s.t=np.full((h,w),-1);s.b=np.zeros((h,w,3),np.float32);q=(P[:,s.a]-s.lo)/res;D=P[:,axis]*-sign
  for i,t in enumerate(T):
   c=q[t];l=np.floor(c.min(0)).astype(int).clip(0,[w-1,h-1]);u=np.ceil(c.max(0)).astype(int).clip(0,[w-1,h-1]);e,f=c[1]-c[0],c[2]-c[0];det=e[0]*f[1]-e[1]*f[0]
   if abs(det)<1e-9 or (u<=l).any():continue
   gx,gy=np.meshgrid(np.arange(l[0],u[0]+1),np.arange(l[1],u[1]+1));px,py=gx-c[0,0],gy-c[0,1];b1=(px*f[1]-py*f[0])/det;b2=(e[0]*py-e[1]*px)/det;k=(b1>=-1e-6)&(b2>=-1e-6)&(b1+b2<=1+1e-6)
   if not k.any():continue
   z=D[t[0]]*(1-b1-b2)+D[t[1]]*b1+D[t[2]]*b2;k&=z<s.d[gy,gx];Y,X=gy[k],gx[k];s.d[Y,X]=z[k];s.t[Y,X]=i;s.b[Y,X]=np.stack([1-b1[k]-b2[k],b1[k],b2[k]],1)
  s.P,s.T=P,T
 def px(s,x,y):return (np.array([x,y])-s.lo)/s.res
 def of(s,A,Y,X):t=s.T[s.t[Y,X]];return (A[t]*s.b[Y,X][:,None] if np.ndim(Y)==0 else (A[t]*s.b[Y,X][...,None]).sum(-2))
def at(v,A,y,x):
 t=v.T[v.t[y,x]];return (A[t]*v.b[y,x][:,None]).sum(0)
def ring(mask,view,P,n=16,skin=None):
 """Points round an opening, corner answering to corner."""
 Y,X=np.nonzero(mask);x0,x1,y0,y1=X.min(),X.max(),Y.min(),Y.max();cx,cy=(x0+x1)/2,(y0+y1)/2;out=[]
 for i in range(n):
  a=2*np.pi*i/n;dx,dy=np.cos(a)*(x1-x0)/2,np.sin(a)*(y1-y0)/2;last=0
  for r in np.linspace(0,1.5,220):
   x,y=int(round(cx+dx*r)),int(round(cy+dy*r))
   if 0<=y<mask.shape[0] and 0<=x<mask.shape[1] and mask[y,x]:last=r
  r=last+3/max(4,np.hypot(dx,dy));x,y=int(round(cx+dx*r)),int(round(cy+dy*r));out.append(at(view,P,y,x) if view.t[y,x]>=0 else np.full(3,np.nan))
 return np.array(out)
def landmarks(P,T,eyes,opening,comp_eye):
 """eyes: triangles of each eyeball. opening: how far each point moves when the mouth opens."""
 L={};allT=np.vstack([T]+eyes);tag=np.r_[np.zeros(len(T),int),*[np.full(len(e),i+1) for i,e in enumerate(eyes)]];v=View(P,allT,2,lo=(-.075,-.13),hi=(.075,.05));who=np.where(v.t>=0,tag[v.t],-1)
 for i in (1,2):
  m=nd.binary_opening(who==i,iterations=1);l,n=nd.label(m);m=l==1+np.argmax(nd.sum(m,l,range(1,n+1)));L[f'eye{i}']=ring(m,v,P)
 # The line between the lips: above it nothing moves when the mouth opens.
 mv=np.linalg.norm(opening,axis=1);top=np.percentile(mv,99.5);M=np.where(v.t>=0,(mv[allT[v.t]]*v.b).sum(-1),0)/top;mouth={}
 for x in np.arange(-.036,.0361,.001):
  c=int(round(v.px(x,0)[0]));col=M[:,c];lo,hi=int(v.px(0,-.105)[1]),int(v.px(0,-.045)[1]);d=col[lo:hi-3]-col[lo+3:hi];k=np.argmax(d)
  if d[k]>.30:mouth[round(x,4)]=(c,lo+k)
 xs=sorted(mouth);
 run=[];cur=[]
 for x in xs:
  if cur and x-cur[-1]>.0025:run.append(cur);cur=[]
  cur.append(x)
 run.append(cur);xs=max(run,key=len);a,b=xs[0],xs[-1];up=[];dn=[]
 for u in np.linspace(.04,.96,9):
  x=min(xs,key=lambda q:abs(q-(a+(b-a)*u)));c,y=mouth[x];up.append(at(v,P,y+5,c));dn.append(at(v,P,y-2,c))
 L['upper']=np.array(up);L['lower']=np.array(dn);L['corner']=np.array([at(v,P,mouth[a][1]+1,mouth[a][0]-3),at(v,P,mouth[b][1]+1,mouth[b][0]+3)])
 # Down the middle: the root of the nose, its tip, the lip under it, the chin.
 c=int(round(v.px(0,0)[0]));z=nd.gaussian_filter1d(np.where(np.isfinite(v.d[:,c]),v.d[:,c],1.),2);Y=lambda y:int(v.px(0,y)[1]);ly=mouth[min(xs,key=abs)][1]
 tip=Y(-.055)+np.argmin(z[Y(-.055):Y(-.012)]);sub=ly+12+np.argmax((z-np.interp(np.arange(len(z)),[ly+8,tip],[z[ly+8],z[tip]]))[ly+12:tip-4]);root=Y(-.012)+np.argmax(z[Y(-.012):Y(.022)]);dip=ly-34+np.argmax(z[ly-34:ly-10]);chin=Y(-.125)+np.argmin((z+.35*abs(np.arange(len(z))-dip)*v.res*0)[Y(-.125):dip-6])
 L['mid']=np.array([at(v,P,y,c) for y in (root,tip,sub,dip,chin)])
 for i,sg in ((1,1),(2,-1)):
  q=P*[sg,1,1];w=View(q,T,0,lo=(-.03,-.10),hi=(.13,.06),sign=1);d=np.where(np.isfinite(w.d),-w.d,0);base=nd.grey_opening(d,size=(150,110));base=nd.gaussian_filter(base,4);m=nd.binary_opening((d-base>.0045),iterations=3);yy,xx=np.mgrid[:m.shape[0],:m.shape[1]];z=xx*w.res+w.lo[0];y=yy*w.res+w.lo[1];m&=(z>.045)&(z<.125)&(y>-.065)&(y<.035);l,n=nd.label(m)
  if n:
   s=nd.sum(m,l,range(1,n+1));m=l==1+np.argmax(s);L[f'ear{i}']=ring(m,w,P) if s.max()*w.res**2>4e-4 else None
 return L
def rocket(who,src,sex):
 j=json.loads((src/(who+'.json')).read_text());raw=(src/(who+'.raw')).read_bytes();g=lambda a,w:np.frombuffer(raw,np.float32,a[1],a[0]).reshape(-1,w).astype(float);eye=(np.array(j['bones']['LEye'])+j['bones']['REye'])/2;o={}
 for q in j['parts']:
  P=(g(q['position'],3)-eye)*turn;o[q['part']]=dict(P=P,N=g(q['normal'],3)*turn,U=g(q['uv'],2),T=g(q['index'],1).astype(int).reshape(-1,3),mv={k:g(a,3)*turn for k,a in q['moves'].items()})
 h=o['head'];_,w=np.unique((h['P']*50000).round().astype(int),axis=0,return_inverse=True);w=w.ravel();T=h['T'];n=w.max()+1;ed=np.vstack([w[T[:,[0,1]]],w[T[:,[1,2]]],w[T[:,[2,0]]]]);c=connected_components(sp.coo_matrix((np.ones(len(ed)),(ed[:,0],ed[:,1])),(n,n)))[1][w];size=np.bincount(c);main=np.argmax(size);tri=c[T[:,0]];h['skin']=T[tri==main];eyes=[i for i in np.unique(tri) if i!=main and .02<np.ptp(h['P'][c==i][:,0])<.05 and abs(h['P'][c==i][:,1].mean())<.02];eyes.sort(key=lambda i:h['P'][c==i][:,0].mean());h['eyes']=[T[tri==i] for i in eyes[:2]];h['bones']={k:(np.array(v)-eye)*turn for k,v in j['bones'].items()};return o
class Mould:
 """The MakeHuman head to be stretched: its points, its springs and its landmarks."""
 def __init__(s,data,eyes,sex):
  s.H=H=Human(data);s.V=metres(H.shape(**BASE[sex]));T=np.array([[f[0][0],f[a][0],f[a+1][0]] for f,g in zip(H.obj.faces,H.obj.groups) if g=='body' for a in range(1,len(f)-1)]);s.T=T
  E=Cloth(eyes);s.eye=E;ev=metres(E.fit(H.shape(**BASE[sex])));ET=np.array([[f[0][0],f[a][0],f[a+1][0]] for f in E.obj.faces for a in range(1,len(f)-1)]);left=ev[ET].mean(1)[:,0]>0;s.mid=(metres(H.joint(H.shape(**BASE[sex]),'eye.L____head')[None])[0]+metres(H.joint(H.shape(**BASE[sex]),'eye.R____head')[None])[0])/2;s.P=s.V-s.mid;s.E=ev-s.mid;s.ET=[ET[~left],ET[left]];s.N=len(s.P)
  op=H.target('expression/units/caucasian/mouth-open');o=np.zeros_like(s.P);o[op[0]]=metres(op[1]);s.open=o;j=np.vstack([s.P,s.E]);s.L=landmarks(j,T[(s.P[T].min(1)[:,1]>-.17)],[e+s.N for e in s.ET],np.vstack([o,np.zeros_like(s.E)]),None)
  # Which points belong to the face at all, and which of them can be seen from outside.
  head=np.zeros(s.N,bool);head[np.unique(T)]=True;s.used=np.unique(T);k=np.linalg.norm(s.P*[1,.8,.9]-[0,0,.08],axis=1);s.head=head&(s.P[:,1]>-.26)&(k<.34)
  n=normals(s.P,T);s.n=n;vis=np.zeros(s.N)
  for ax,sg in ((2,-1),(0,1),(0,-1),(2,1)):
   w=View(s.P,T[s.head[T].all(1)],ax,res=.0008,lo=(-.13,-.27) if ax==2 else (-.06,-.27),hi=(.13,.16) if ax==2 else (.20,.16),sign=sg);q=((s.P[:,w.a]-w.lo)/w.res).round().astype(int);ok=(q>=1).all(1)&(q[:,0]<w.d.shape[1]-1)&(q[:,1]<w.d.shape[0]-1);d=np.full(s.N,np.inf);d[ok]=np.array([w.d[y-1:y+2,x-1:x+2].max() if np.isfinite(w.d[y-1:y+2,x-1:x+2]).all() else w.d[y,x] for x,y in q[ok]]);vis=np.maximum(vis,(s.P[:,ax]*-sg<d+.002)&s.head)
  up=(s.P[:,1]>.05)|((s.P[:,1]>-.12)&(s.P[:,2]>.10));s.vis=(vis>0)|up&s.head
def fit(M,R,want,sex):
 """Bends the mould over the head R, stiffly at first and then less and less so."""
 use=np.flatnonzero(M.head);idx=np.full(M.N,-1);idx[use]=np.arange(len(use));T=idx[M.T[M.head[M.T].all(1)]];X=M.P[use].copy();n=len(use);e=np.unique(np.sort(np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1),axis=0);w=1/np.maximum(np.linalg.norm(X[e[:,0]]-X[e[:,1]],axis=1),.0015);w/=np.median(w);G=sp.csr_matrix((np.r_[w,-w],(np.r_[np.arange(len(e))]*1 if False else np.r_[np.arange(len(e)),np.arange(len(e))],np.r_[e[:,0],e[:,1]])),(len(e),n));deg=np.asarray(abs(G).T@np.ones(len(e)))
 Lp=sp.diags(1/np.maximum(deg,1e-9))@(G.T@sp.diags(1/np.maximum(w,1e-9))@G);GG=G.T@G;LL=Lp.T@Lp
 # Hair, throat and whatever hides behind lips and lids only follow.
 h=R['head'];P=h['P'];S=h['skin'];pts=P[S];rng=np.random.RandomState(1);area=np.linalg.norm(np.cross(pts[:,1]-pts[:,0],pts[:,2]-pts[:,0]),axis=1);pick=rng.choice(len(S),90000,p=area/area.sum());a,b=rng.rand(2,90000);f=a+b>1;a[f],b[f]=1-a[f],1-b[f];bc=np.stack([1-a-b,a,b],1);Q=(P[S[pick]]*bc[...,None]).sum(1);fn=np.cross(pts[:,1]-pts[:,0],pts[:,2]-pts[:,0]);fn/=np.maximum(np.linalg.norm(fn,axis=1,keepdims=True),1e-12);QN=fn[pick];QN=QN*np.where((QN*(h['N'][S[pick]]*bc[...,None]).sum(1)).sum(1)<0,-1,1)[:,None];tree=cKDTree(np.c_[Q,QN*.012])
 y=X[:,1];soft=np.clip((y+.205+.35*np.clip(X[:,2]-.04,0,.1))/.03,0,1)*M.vis[use]
 # No reaching into the mouth, the nostrils or the ear.
 lm_i=[];lm_p=[];lm_w=[];tr=cKDTree(X[M.vis[use]]);vi=np.flatnonzero(M.vis[use])
 for k in M.L:
  if want.get(k) is None or M.L[k] is None:continue
  weight={'eye1':6,'eye2':6,'upper':6,'lower':6,'corner':5,'mid':5,'ear1':2.5,'ear2':2.5}[k]
  for m,r in zip(M.L[k],want[k]):
   if np.isfinite(m).all() and np.isfinite(r).all():
    d,i=tr.query(m)
    if d<.006:lm_i.append(vi[i]);lm_p.append(r+(X[vi[i]]-m)*.8);lm_w.append(weight)
 lm_i=np.array(lm_i);lm_p=np.array(lm_p);lm_w=np.array(lm_w)*18.;D=np.zeros_like(X);C=sp.csr_matrix((np.ones(len(lm_i)),(np.arange(len(lm_i)),lm_i)),(len(lm_i),n));low=np.clip((-.195-.35*np.clip(X[:,2]-.04,0,.1)-y)/.03,0,1)*60+1e-6
 for it,(al,be) in enumerate(zip(np.geomspace(900,.5,30),np.geomspace(60,.004,30))):
  Y=X+D;N=normals(Y,T)
  if it<3:W=np.zeros(n);c=Y
  else:
   d,i=tree.query(np.c_[Y,N*.012]);c=Q[i]+((Y-Q[i])*QN[i]).sum(1)[:,None]*QN[i];c=np.where(np.linalg.norm(c-Q[i],axis=1)[:,None]<.004,c,Q[i]);good=(N*QN[i]).sum(1)>.45;W=soft*good*(np.linalg.norm(c-Y,axis=1)<np.interp(it,[3,12],[.03,.010]))
  A=al*LL+be*GG+sp.diags(W+low)+C.T@sp.diags(lm_w*np.interp(it,[0,29],[1,.35]))@C;rhs=W[:,None]*(c-X)+C.T@(lm_w[:,None]*np.interp(it,[0,29],[1,.35])*(lm_p-X[lm_i]));D=splu(A.tocsc()).solve(rhs)
 out=np.zeros_like(M.P);out[use]=D;err=np.linalg.norm(Q[tree.query(np.c_[X+D,normals(X+D,T)*.012])[1]]-(X+D),axis=1)[soft>.9];return out,err
def one(job):
 me,data,src,eyes,out=job;name,who=me[:2];sex=name[0];M=moulds.setdefault(sex,None) or Mould(data,eyes,sex);moulds[sex]=M;R=rocket(who,src,sex);h=R['head']
 T=np.vstack([h['skin']]);L=landmarks(h['P'],T,h['eyes'],h['mv']['open'],None);a=M.L['mid'];b=L['mid'];s=float(np.clip(np.linalg.norm(a[4]-0)/np.linalg.norm(b[4]-0),.90,1.12)) if sex!='c' else float(np.clip(np.linalg.norm(a[4])/np.linalg.norm(b[4]),.8,1.3))
 # As large as our heads are, and sitting where ours sit: the crowns and the backs meet.
 for q in R.values():
  q['P']=q['P']*s;q['N']=q['N'];q['mv']={k:v*s for k,v in q['mv'].items()}
 L={k:None if v is None else v*s for k,v in L.items()};P=h['P'];dz=np.mean([np.nanmean(M.L[k][:,2])-np.nanmean(L[k][:,2]) for k in('ear1','ear2') if L.get(k) is not None and M.L.get(k) is not None] or [0]);shift=np.array([0,0,np.clip(dz*.5,-.008,.008)])
 for q in R.values():q['P']=q['P']+shift
 L={k:None if v is None else v+shift for k,v in L.items()}
 D,err=fit(M,R,L,sex);ey=[]
 for t in h['eyes']:
  p=h['P'][np.unique(t)]+(0);A=np.c_[2*p,np.ones(len(p))];x=np.linalg.lstsq(A,(p**2).sum(1),rcond=None)[0];ey.append([*x[:3],float(np.sqrt(x[3]+(x[:3]**2).sum()))])
 np.savez_compressed(out/(name+'.npz'),D=D.astype(np.float32),eyes=np.array(ey),scale=s,shift=shift,**{'L_'+k:v for k,v in L.items() if v is not None});return f'{name} {who} scale {s:.3f} shift {(shift*1000).round(1)} off by median {np.median(err)*1000:.2f} mm, 95% {np.percentile(err,95)*1000:.2f} mm, eyes r {[round(e[3]*1000,1) for e in ey]}, marks {[k for k,v in L.items() if v is not None]}'
moulds={}
if __name__=='__main__':
 data,src,high,out=map(Path,sys.argv[1:5]);out.mkdir(parents=True,exist_ok=True);only=sys.argv[5].split(',') if len(sys.argv)>5 else None;eyes=next((data.parents[2]/'pk').glob('*/eyes/low-poly'));seen={};jobs=[]
 for c in RB.CAST:
  if only and c[0] not in only:continue
  jobs.append((c,data,src,eyes,out))
 with Pool(6) as p:
  for r in p.imap_unordered(one,sorted(jobs,key=lambda j:j[0][0][0])):print(r,flush=True)
