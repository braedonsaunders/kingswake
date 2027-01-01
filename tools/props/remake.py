"""Turn a generated model of a million triangles into something a game can draw.

The dense mesh is welded and simplified without regard for its texture, given
smooth normals with hard creases, cut into fresh charts, and then painted: each
texel looks up the nearest points of the dense surface for its colour, roughness,
metalness and true normal. What the small mesh lost in shape the normal map
keeps."""
import hashlib,pickle
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage as nd

unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
def weld(v,k,grid):
 key=np.round((v-v.min(0))/grid).astype(np.int64);_,first,back=np.unique(key[:,0]*2**42+key[:,1]*2**21+key[:,2],return_index=True,return_inverse=True)
 k=back.reshape(-1)[k];k=k[(k[:,0]!=k[:,1])&(k[:,1]!=k[:,2])&(k[:,0]!=k[:,2])]
 return v[first],k
def faces(v,k):
 n=np.cross(v[k[:,1]]-v[k[:,0]],v[k[:,2]]-v[k[:,0]]);return n
def normals(v,k,crease):
 """Per corner, averaged over the neighbours that lie within the crease."""
 n=faces(v,k);u=unit(n);out=np.zeros((len(k),3,3));order=np.argsort(k.ravel(),kind='stable');vs=k.ravel()[order];cut=np.flatnonzero(np.r_[True,vs[1:]!=vs[:-1],True]);limit=np.cos(np.radians(crease))
 for a,b in zip(cut[:-1],cut[1:]):
  c=order[a:b];f=c//3;near=(u[f]@u[f].T)>limit;out[f,c%3]=near@n[f]
 return unit(out)
def parts(v,k,keep):
 """Drop crumbs smaller than a share of the whole."""
 from scipy.sparse import coo_matrix
 from scipy.sparse.csgraph import connected_components as cc
 g=coo_matrix((np.ones(len(k)*2),(np.r_[k[:,0],k[:,1]],np.r_[k[:,1],k[:,2]])),shape=(len(v),)*2);_,lab=cc(g,False);f=lab[k[:,0]];area=np.linalg.norm(faces(v,k),axis=1);share=np.bincount(f,area)/area.sum()
 return k[share[f]>keep]
def sample(im,uv):
 a=np.asarray(im).astype(np.float32);h,w=a.shape[:2];x=(uv[:,0]%1)*w-.5;y=(uv[:,1]%1)*h-.5;i=np.floor(x).astype(int);j=np.floor(y).astype(int);fx=(x-i)[:,None];fy=(y-j)[:,None]
 at=lambda i,j:a[j%h,i%w]
 return (at(i,j)*(1-fx)+at(i+1,j)*fx)*(1-fy)+(at(i,j+1)*(1-fx)+at(i+1,j+1)*fx)*fy
def raster(uv,k,px):
 """Which triangle covers each texel, and where in it"""
 tri=np.full((px,px),-1,np.int32);bary=np.zeros((px,px,3),np.float32);p=uv*px-.5
 for i,f in enumerate(k):
  a,b,c=p[f];lo=np.maximum(np.floor(np.minimum(np.minimum(a,b),c)).astype(int),0);hi=np.minimum(np.ceil(np.maximum(np.maximum(a,b),c)).astype(int),px-1)
  d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
  if abs(d)<1e-12:continue
  x,y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1))
  if not x.size:continue
  w1=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d;w2=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d;w0=1-w1-w2
  on=(w0>=-1e-4)&(w1>=-1e-4)&(w2>=-1e-4)
  tri[y[on],x[on]]=i;bary[y[on],x[on]]=np.c_[w0[on],w1[on],w2[on]]
 return tri,bary
def outside(v,k,n,lowest=-.12,views=72,cells=420):
 """Which triangles can be seen from around the model, from no lower than a
 given slope. Drops linings, legs inside a skirt and whatever else is buried."""
 span=np.ptp(v,axis=0).max();cell=span/cells;c=v-v.mean(0);seen=np.zeros(len(v),bool);i=np.arange(views)+.5;y=1-(1-lowest)*i/views;a=i*2.39996323
 for y,a in zip(y,a):
  r=np.sqrt(max(0,1-y*y));d=np.array([r*np.cos(a),y,r*np.sin(a)]);u=unit(np.cross(d,[0,1,0] if abs(y)<.9 else [1,0,0]));w=np.cross(d,u)
  p=((np.c_[c@u,c@w]/cell)+cells).astype(int);z=-(c@d);deep=np.full((cells*2+2,)*2,1e9);np.minimum.at(deep,(p[:,0],p[:,1]),z);deep=nd.minimum_filter(deep,3);seen|=(z<deep[p[:,0],p[:,1]]+cell*2.2)&(n@d>-.05)
 # Take the neighbours along, so that no ragged edge shows.
 for _ in range(4):f=seen[k].any(1);seen[k[f].ravel()]=True
 return k[seen[k].any(1)]
def cloud(groups,mats,count,seed=5):
 """Scatter points evenly over a finished model and read its pictures there:
 what a coarser copy of the model is painted from. mats are dicts with colour,
 normal and orm pictures and their factors; the red of orm carries glow."""
 rng=np.random.default_rng(seed);areas=[np.linalg.norm(faces(g[0],g[3]),axis=1)/2 for g in groups];total=sum(a.sum() for a in areas);res=[]
 for (v,n,uv,k),m,a in zip(groups,mats,areas):
  if not len(k) or a.sum()<=0:continue
  q=max(200,int(count*a.sum()/total));f=rng.choice(len(k),q,p=a/a.sum());r=rng.random((q,2));flip=r.sum(1)>1;r[flip]=1-r[flip];w=np.c_[1-r.sum(1),r][:,:,None];c=k[f]
  p=(v[c]*w).sum(1);t=(uv[c]*w).sum(1);h=unit((n[c]*w).sum(1));rgb=(sample(m['colour'],t) if m['colour'] is not None else np.full((q,3),255.))/255
  rgb=rgb**2.2*np.array(m.get('factor',(1,1,1))[:3]);orm=sample(m['orm'],t)/255 if m['orm'] is not None else np.ones((q,3))
  if m.get('occluded') and m['orm'] is not None:rgb=rgb*(.4+.6*orm[:,:1])
  orm=np.c_[np.full(q,float(m.get('glow',0))),orm[:,1]*m.get('rough',1),orm[:,2]*m.get('metal',1)]
  if m['normal'] is not None:
   e1=v[k[:,1]]-v[k[:,0]];e2=v[k[:,2]]-v[k[:,0]];s1=uv[k[:,1]]-uv[k[:,0]];s2=uv[k[:,2]]-uv[k[:,0]];d=s1[:,0]*s2[:,1]-s2[:,0]*s1[:,1];d=np.where(np.abs(d)<1e-14,1e-14,d)[:,None]
   U=((e1*s2[:,1:]-e2*s1[:,1:])/d)[f];B=((e2*s1[:,:1]-e1*s2[:,:1])/d)[f];U=unit(U-h*(U*h).sum(1,keepdims=True));B=unit(B-h*(B*h).sum(1,keepdims=True));x=sample(m['normal'],t)/127.5-1
   h=unit(U*x[:,:1]-B*x[:,1:2]+h*np.maximum(x[:,2:3],.1))
  res.append((p,h,rgb.clip(0,1)**(1/2.2)*255,orm.clip(0,1)*255))
 return [np.concatenate(x) for x in zip(*res)]
def wrap(p,fine):
 """One closed skin around a cloud of points: for barrels of loose staves and
 the like, which fall to pieces when each stave is reduced by itself."""
 from skimage.measure import marching_cubes
 cell=np.ptp(p,axis=0).max()/fine;lo=p.min(0)-3.5*cell;i=((p-lo)/cell).astype(int);g=np.zeros(i.max(0)+5,bool);g[i[:,0],i[:,1],i[:,2]]=True
 g=nd.binary_fill_holes(nd.binary_closing(g,iterations=2));f=nd.gaussian_filter(g.astype(float),.7);v,k,_,_=marching_cubes(f,.62);return v*cell+lo+cell/2,k[:,::-1].astype(np.int64)
def coarser(groups,mats,tris,px,crease=60,keep=.004,cache=None,tag='',solid=0):
 """The same model for further off, as one piece with its own small picture"""
 v=np.vstack([g[0] for g in groups]);n=np.vstack([g[1] for g in groups]);at=np.cumsum([0]+[len(g[0]) for g in groups]);k=np.vstack([g[3]+o for g,o in zip(groups,at)])
 if solid:
  v,k=wrap(cloud(groups,[dict(m,colour=None,normal=None,orm=None) for m in mats],160000)[0],solid);n=v*0
  if faces(v,k)[np.argmax(v[k].mean(1)[:,1])][1]<0:k=k[:,::-1]
 return remake(v,n,None,k,None,None,tris,px,crease,keep,cache,tag+' far'+str(solid or ''),points=lambda:cloud(groups,mats,px*px*2))
def remake(v,n,uv,k,colour,orm,tris,px,crease=48,keep=.0015,cache=None,tag='',swell=None,painter=None,points=None,bare=None,prize=None,surface=None):
 """-> (positions, normals, uvs, triangles), colour, normal, orm pictures"""
 import fast_simplification as fs,xatlas
 sig=hashlib.sha1(v[::997 if len(v)>99999 else 7].tobytes()+repr((len(v),len(k),tris,px,crease,keep,tag,(3 if bare is None else (4,bare,prize)) if points is None else 6)).encode()).hexdigest()
 if cache is not None and (cache/(sig+'.rm')).exists():return pickle.loads((cache/(sig+'.rm')).read_bytes())
 span=np.ptp(v,axis=0).max()
 if surface:a,b=surface.shell(v,k)
 else:a,b=weld(v,k if bare is None else outside(v,k,n,bare),span*2e-5)
 b=parts(a,b,keep)
 a,b=weld(a,b,span*2e-5)
 used=np.unique(b);re=np.full(len(a),-1);re[used]=np.arange(len(used));a,b=a[used],re[b]
 # The simplifier's patience is absolute, so give it everything at one size.
 if len(b)>tris:
  if prize:
   # Everything above a height is blown up while triangles are handed out.
   from_,ramp,much=prize;ys=np.linspace(a[:,1].min()-ramp,a[:,1].max()+ramp,4000);grow=1+(much-1)*np.clip((ys-from_)/ramp,0,1);tall=np.r_[0,np.cumsum((grow[1:]+grow[:-1])/2*np.diff(ys))]+ys[0]
   mid=np.median(a[a[:,1]>from_+ramp],0);r=np.interp(a[:,1],ys,grow)[:,None];a=np.c_[mid[0]+(a[:,:1]-mid[0])*r,np.interp(a[:,1],ys,tall),mid[2]+(a[:,2:]-mid[2])*r]
  o=a.min(0);a,b=fs.simplify(((a-o)/span).astype(np.float32),b.astype(np.int32),target_count=int(tris),agg=4)
  if len(b)>tris*1.15:a,b=fs.simplify(a,b,target_count=int(tris),agg=8)
  a=a.astype(float)*span+o
  if prize:y=np.interp(a[:,1],tall,ys);r=np.interp(y,ys,grow)[:,None];a=np.c_[mid[0]+(a[:,:1]-mid[0])/r,y,mid[2]+(a[:,2:]-mid[2])/r]
 a=a.astype(float);b=b[np.linalg.norm(faces(a,b),axis=1)>1e-14];N=normals(a,b,crease)
 # One vertex for each distinct pair of place and normal.
 P=np.c_[b.ravel(),np.round(N.reshape(-1,3)*200).astype(int)];_,first,back=np.unique(P,axis=0,return_index=True,return_inverse=True);V=a[b.ravel()[first]];W=N.reshape(-1,3)[first];K=back.reshape(-1,3)
 # What swells here gets a larger share of the picture: faces, mostly.
 big=V if swell is None else V.mean(0)+(V-V.mean(0))*swell(V)[:,None]
 for pad,cost in ((max(2,px//128),4),(1,8),(1,16),(0,30)):
  at=xatlas.Atlas();at.add_mesh(big.astype(np.float32),K.astype(np.uint32),W.astype(np.float32))
  co=xatlas.ChartOptions();co.max_iterations=4;co.normal_deviation_weight=1.2 if cost==4 else .7;co.max_cost=cost
  po=xatlas.PackOptions();po.resolution=px;po.padding=pad;po.bilinear=pad>0
  at.generate(co,po);m,k2,T=at[0]
  if at.atlas_count==1 and T.max()<=1.001:break
 else:raise SystemExit('atlas overflow '+tag)
 K=k2.astype(np.int64);V=V[m];W=W[m];T=T.astype(float)
 tri,bary=raster(T,K,px);on=tri>=0;f=K[tri[on]];w=bary[on][:,:,None];pos=(V[f]*w).sum(1);nor=unit((W[f]*w).sum(1))
 if points:v,n,rgb,rough=points()
 else:rgb=sample(colour,uv) if colour is not None else np.full((len(v),3),200.);rough=sample(orm,uv) if orm is not None else np.tile([[255.,200,0]],(len(v),1))
 # The nearest points that face the same way, weighted by how near.
 tree=cKDTree(v);d,i=tree.query(pos,8,workers=-1);facing=(n[i]*nor[:,None]).sum(2);q=1/(d+span*4e-4)**2*np.where(facing>.25,1,1e-4);q/=q.sum(1,keepdims=True);q=q[...,None]
 C=(rgb[i]*q).sum(1);R=(rough[i]*q).sum(1);H=unit((n[i]*q).sum(1))
 e1=V[K[:,1]]-V[K[:,0]];e2=V[K[:,2]]-V[K[:,0]];s1=T[K[:,1]]-T[K[:,0]];s2=T[K[:,2]]-T[K[:,0]];det=s1[:,0]*s2[:,1]-s2[:,0]*s1[:,1];det=np.where(np.abs(det)<1e-14,1e-14,det)[:,None]
 if painter:C=painter(pos,nor,C)
 if surface:
  # A normal from the old surface would put the creases back.
  blend=surface.blend(pos)[:,None]
  H=unit(H+(nor-H)*blend)
 U=((e1*s2[:,1:]-e2*s1[:,1:])/det)[tri[on]];B=((e2*s1[:,:1]-e1*s2[:,:1])/det)[tri[on]]
 U=unit(U-nor*(U*nor).sum(1,keepdims=True));B=unit(B-nor*(B*nor).sum(1,keepdims=True))
 z=np.maximum((H*nor).sum(1),.2);nm=unit(np.c_[(H*U).sum(1),-(H*B).sum(1),z])
 # A skin painter may also give the roughness and relief (in texels).
 # Take differences inside the chart only. Along a cut the sculpt normal wins.
 if isinstance(C,tuple):
  C,R[:,1],relief=C
  height=np.zeros(on.shape);height[on]=relief
  for axis,sign in [(1,-1),(0,1)]:
   both=np.roll(on,1,axis)&np.roll(on,-1,axis)
   nm[:,1-axis]+=sign*(np.gradient(height,axis=axis)*both)[on]
  nm=unit(nm)
 def spread(vals,base):
  im=np.zeros((px,px,3),np.float32);im[on]=vals;j=nd.distance_transform_edt(~on,return_distances=False,return_indices=True);return im[j[0],j[1]]
 pic=lambda a:Image.fromarray(a.clip(0,255).astype(np.uint8))
 res=((V,W,T,K),pic(spread(C,0)),pic(spread(nm*127.5+127.5,0)),pic(spread(R,0)))
 if cache is not None:(cache/(sig+'.rm')).write_bytes(pickle.dumps(res))
 return res
