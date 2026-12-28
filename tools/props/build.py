#!/usr/bin/env python3
"""Pack scanned, generated and drawn props into one library for the game.

 build.py <work dir> <gltfpack> <scans dir> <generated dir> <fish pictures dir> <surface scans dir>

public/props/props.bin holds every model in three levels of detail, src/library.js
says where each one starts, and the colour and normal sheets beside them are
KTX2 pictures of 2048 and 1024 pixels shared by the whole library. A vertex
is 20 bytes: position (3 x int16 over the model's own box), sheet number, normal
(3 x int8), metalness, uv (2 x uint16), glow and a spare."""
import glob,hashlib,io,json,math,os,struct,subprocess,sys
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0,str(Path(__file__).resolve().parent))
from catalogue import SCANS,MADE,FISH
from remake import remake,coarser
from forged import FORGED,forge
import shipyard
from gloves import fist,palm,sleeve
from scene import Scene,simplify,setup
work,packer,scans,made,fish,skins=Path(sys.argv[1]),sys.argv[2],Path(sys.argv[3]),Path(sys.argv[4]),Path(sys.argv[5]),sys.argv[6]
root=Path(__file__).resolve().parents[2];out=root/'public/props';out.mkdir(parents=True,exist_ok=True)
import pack
from pack import add,book
setup(work,packer,scans);pack.start(work,packer,out)
def settle(parts,scale=1.,turn=0,tip=None,ground=True):
 v=np.vstack([p[2] for p in parts]);R=np.eye(3)
 if tip:
  a=math.radians(tip[1]);c,s=math.cos(a),math.sin(a)
  R={'x':np.array([[1,0,0],[0,c,-s],[0,s,c]]),'z':np.array([[c,-s,0],[s,c,0],[0,0,1]])}[tip[0]]
 a=math.radians(turn);R=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])@R
 w=v@R.T*scale;lo,hi=w.min(0),w.max(0);o=np.array([(lo[0]+hi[0])/2,lo[1] if ground else (lo[1]+hi[1])/2,(lo[2]+hi[2])/2])
 return [(p[0],p[1],p[2]@R.T*scale-o,p[3]@R.T,p[4],p[5]) for p in parts]
def level(parts):
 """How far to tip a model back so that it stands on its flat base"""
 v=np.vstack([p[2] for p in parts]);k=np.vstack([p[5]+sum(len(q[2]) for q in parts[:i]) for i,p in enumerate(parts)])
 n=np.cross(v[k[:,1]]-v[k[:,0]],v[k[:,2]]-v[k[:,0]]);area=np.linalg.norm(n,axis=1)/2;n/=np.maximum(area[:,None]*2,1e-12);c=v[k].mean(1)
 def score(d):
  t=np.radians(d);C,S=np.cos(t),np.sin(t);y=c[:,1]*C-c[:,2]*S;ny=n[:,1]*C-n[:,2]*S;z=c[:,1]*S+c[:,2]*C
  on=(y<y.min()+.02*np.ptp(y))&(ny<-.9);return (area[on]*(-ny[on]-.9)*10).sum()/(np.ptp(c[:,0])*np.ptp(z))
 best=max(np.arange(-38,13,1.),key=score);best=max(np.arange(best-1,best+1.01,.2),key=score);s=score(best)
 return (best,s) if s>.09 else (-24,s)
def gather(parts):
 order=[];g={}
 for _,m,v,n,uv,k in parts:
  if m not in g:g[m]=(v,n,uv,k);order.append(m)
  else:
   o=g[m];g[m]=(np.vstack([o[0],v]),np.vstack([o[1],n]),np.vstack([o[2],uv]),np.vstack([o[3],k+len(o[0])]))
 return order,[g[m] for m in order]

cache={}
for name,e in sorted(SCANS.items(),key=lambda e:-e[1].get('px',512)):
 src=e['from']
 if src not in cache:cache[src]=(Scene(Path(glob.glob(str(scans/src/'*.gltf'))[0])),{})
 scene,mats=cache[src]
 parts=scene.parts(e.get('nodes'))
 drop=e.get('drop',())
 parts=[p for p in parts if not any(d in scene.doc['materials'][p[1]].get('name','').lower() or d in p[0].lower() for d in drop)]
 parts=settle(parts,e.get('scale',1.),e.get('turn',0),e.get('tip'),e.get('ground',True))
 if 'height' in e:
  h=max(p[2][:,1].max() for p in parts);parts=[(a,b,v*e['height']/h,n,u,k) for a,b,v,n,u,k in parts]
 order,groups=gather(parts)
 for m in order:mats.setdefault(m,scene.maps(m))
 add(name,groups,[mats[m] for m in order],e.get('tris',1200),e.get('px',512),glow=e.get('glow',()),solid=e.get('solid',False))
for name,e in sorted(MADE.items(),key=lambda e:-e[1].get('px',512)):
 if name in FORGED:continue
 p=made/(e.get('from',name)+'.glb')
 if not p.exists():print('missing',name);continue
 scene=Scene(p);parts=scene.parts();lean,sure=(e['level'],1) if 'level' in e else level(parts);print('%8.1f %.2f'%(lean,sure),end=' ')
 parts=settle(settle(parts,1.,0,('x',lean)),1.,e.get('turn',0),e.get('tip'),e.get('ground',True))
 box=np.vstack([q[2] for q in parts]);size=box.max(0)-box.min(0)
 k=e['size']/size['xyz'.index(e['axis'])] if 'axis' in e else e['size']/size.max()
 parts=[(a,b,v*k,n,u,i) for a,b,v,n,u,i in parts]
 order,((v,n,uv,q),)=gather(parts);m=scene.maps(order[0]);px=e.get('px',512)
 g,c,b,o=remake(v,n,uv,q,m['colour'],m['orm'],e.get('tris',1200),px,e.get('crease',48),e.get('keep',.0015),cache=work,tag=name)
 m.update(colour=c,normal=b,orm=o,occluded=False);print(len(g[3]),end=' ')
 add(name,[g],[m],1<<30,px,glow=e.get('glow',()),shine=e.get('shine'))

# The player's hands are only ever seen from arm's length.
g,m=fist(made/'fist.glb',8000,1024,work);add('glove',[g],[m],1<<30,1024,near=True)
poses,m=palm(made/'palm.glb',7000,1024,work)
for name,g in poses.items():add('glove'+name,[g],[m],1<<30,1024,near=True)
arm=sleeve(made/'bracer.glb',1024,work);add('sleeve',[g for gs,_ in arm for g in gs],[m for gs,m in arm for g in gs],1<<30,1024,near=True)

for name in FORGED:
 groups,mats,px=forge(name,skins);add(name,groups,mats,1<<30,px,glow=('glow',))

def inflate(path,length):
 """A fish photographed side on becomes a mirrored, swollen shell."""
 from scipy import ndimage as nd
 from scipy.spatial import Delaunay
 im=np.asarray(Image.open(path).convert('RGB')).astype(float)
 blue=im[...,2]-np.maximum(im[...,0],im[...,1])
 mask=nd.binary_opening(blue<38,iterations=2);lab,n=nd.label(mask)
 mask=nd.binary_fill_holes(lab==1+np.argmax(nd.sum(mask,lab,range(1,n+1))))
 ys,xs=np.where(mask);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
 mask=mask[y0:y1,x0:x1];im=im[y0:y1,x0:x1];H,W=mask.shape
 im[...,2]=np.minimum(im[...,2],np.maximum(im[...,0],im[...,1])*1.06)
 solid=nd.binary_erosion(mask,iterations=3)
 near=nd.distance_transform_edt(~solid,return_distances=False,return_indices=True);im=im[near[0],near[1]]
 deep=nd.distance_transform_edt(np.pad(mask,1))[1:-1,1:-1].max()
 q=int(deep)+2;body=nd.binary_opening(np.pad(mask,q),structure=disk(max(2,int(deep*.42))))[q:-q,q:-q]
 lab,n=nd.label(body);body=lab==1+np.argmax(nd.sum(body,lab,range(1,n+1)))
 cols=np.where(body.any(0))[0];top=np.array([np.argmax(body[:,c]) for c in cols]);bot=np.array([H-np.argmax(body[::-1,c]) for c in cols])
 top=nd.gaussian_filter1d(top.astype(float),W/60);bot=nd.gaussian_filter1d(bot.astype(float),W/60)
 mid,half=(top+bot)/2,(bot-top)/2
 def thick(x,y):
  c=np.interp(x,cols,mid);h=np.interp(x,cols,half,left=0,right=0)
  ends=np.minimum(1,np.minimum((x-cols[0])/(.05*W),(cols[-1]-x)/(.09*W)).clip(0)**.5)
  return .54*h*np.sqrt(np.clip(1-((y-c)/np.maximum(h,1))**2,0,1))*ends
 # Contour points, then a grid inside it.
 edge=mask&~nd.binary_erosion(mask);pts=[]
 ey,ex=np.where(edge);order=np.random.default_rng(3).permutation(len(ex));grid=np.zeros((H//7+2,W//7+2),bool)
 for i in order:
  a,b=ey[i]//7,ex[i]//7
  if not grid[a,b]:grid[a,b]=True;pts.append((ex[i],ey[i],1))
 step=W/46
 for j,y in enumerate(np.arange(step/3,H,step*.62)):
  for x in np.arange((j%2)*step/2,W,step):
   if solid[min(H-1,int(y)),min(W-1,int(x))]:pts.append((x,y,0))
 p=np.array(pts,float);tri=Delaunay(p[:,:2]).simplices
 cx,cy=p[tri,0].mean(1).astype(int),p[tri,1].mean(1).astype(int);tri=tri[mask[cy.clip(0,H-1),cx.clip(0,W-1)]]
 z=np.maximum(thick(p[:,0],p[:,1]),1.2);z[p[:,2]>0]=0
 k=length/W;V=np.c_[(p[:,0]-W/2)*k,(H/2-p[:,1])*k,z*k];e1=V[tri[:,1]]-V[tri[:,0]];e2=V[tri[:,2]]-V[tri[:,0]]
 flip=np.cross(e1,e2)[:,2]<0;tri[flip]=tri[flip][:,::-1]
 fn=np.cross(V[tri[:,1]]-V[tri[:,0]],V[tri[:,2]]-V[tri[:,0]]);N=np.zeros_like(V)
 for c in range(3):np.add.at(N,tri[:,c],fn)
 N/=np.maximum(1e-12,np.linalg.norm(N,axis=1,keepdims=True))
 uv=np.c_[p[:,0]/W,p[:,1]/H];M=np.array([1,1,-1])
 v=np.vstack([V,V*M]);nn=np.vstack([N,N*M]);t=np.vstack([uv,uv]);kk=np.vstack([tri,tri[:,::-1]+len(V)])
 g=nd.gaussian_filter(im.mean(2),1)-nd.gaussian_filter(im.mean(2),6);gx,gy=nd.sobel(g,1)/40,nd.sobel(g,0)/40
 nm=np.dstack([-gx,gy,np.ones_like(gx)]);nm/=np.linalg.norm(nm,axis=2,keepdims=True)
 mat=dict(name=path.stem,colour=Image.fromarray(im.clip(0,255).astype(np.uint8)),factor=[1,1,1,1],normal=Image.fromarray(((nm*.5+.5)*255).astype(np.uint8)),
  orm=None,rough=.34,metal=.12,occluded=False,mode='OPAQUE')
 return (v,nn,t,kk),mat
def disk(r):
 y,x=np.mgrid[-r:r+1,-r:r+1];return x*x+y*y<=r*r
for name,e in FISH.items():
 p=fish/e['from']
 if not p.exists():print('missing',name);continue
 g,m=inflate(p,e['size']);add(name,[g],[m],e.get('tris',900),e.get('px',512))

(out/'props.bin').write_bytes(struct.pack('<2I',pack.count,len(pack.index))+bytes(pack.blob)+np.array(pack.index,np.uint32).tobytes())
for f in out.glob('*.ktx2'):f.unlink()
pack.sheets()
(root/'src/library.js').write_text('// Written by tools/props/build.py\nexport default '+json.dumps({'sheets':len(pack.colours),'props':book},separators=(',',':'))+'\n')
print(len(book),'props',pack.count,'vertices',len(pack.index)//3,'triangles',len(pack.colours),'sheets',sum(f.stat().st_size for f in out.iterdir())>>10,'KB')
