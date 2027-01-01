#!/usr/bin/env python3
"""Make the heirloom rifles out of openly licensed models. See public/guns/CREDITS.md.

 build.py <work dir> <gltfpack> <models dir> [name,name]

Each model is turned so that it points down -z, taken apart into the pieces that
move, given fresh charts with the most room near the breech, where the eye is, and
painted by smith.py. Writes public/guns and src/gunCast.js."""
import json,struct,sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
root=Path(__file__).resolve().parents[2]
for d in ('tools/props','tools','tools/guns'):sys.path.insert(0,str(root/d))
from scene import Scene,setup,simplify
from remake import sample,unit,weld,faces,normals,raster
from ktx import encode
import smith,arsenal
work,packer,models=Path(sys.argv[1]),sys.argv[2],Path(sys.argv[3]);work.mkdir(parents=True,exist_ok=True);setup(work,packer);out=root/'public/guns';out.mkdir(parents=True,exist_ok=True)
def scatter(v,k,q,rng):
 a=np.linalg.norm(faces(v,k),axis=1);f=rng.choice(len(k),q,p=a/a.sum());r=rng.random((q,2));o=r.sum(1)>1;r[o]=1-r[o];return f,np.c_[1-r.sum(1),r][:,:,None]
def frames(p,t,k):
 """Direction of u and of v across each triangle, and texels to the metre"""
 e1=p[k[:,1]]-p[k[:,0]];e2=p[k[:,2]]-p[k[:,0]];s1=t[k[:,1]]-t[k[:,0]];s2=t[k[:,2]]-t[k[:,0]];d=s1[:,0]*s2[:,1]-s2[:,0]*s1[:,1];d=np.where(np.abs(d)<1e-14,1e-14,d)[:,None]
 return (e1*s2[:,1:]-e2*s1[:,1:])/d,(e2*s1[:,:1]-e1*s2[:,:1])/d
def across(U,n):return unit(U-n*(U*n).sum(1,keepdims=True))
def charts(v,n,k,zoom,px):
 """Fresh charts. zoom(z) is how large the gun is drawn there."""
 import xatlas
 z=np.linspace(v[:,2].min()-.01,v[:,2].max()+.01,3000);w=zoom(z);long=np.r_[0,np.cumsum((w[1:]+w[:-1])/2*np.diff(z))];r=np.interp(v[:,2],z,w)[:,None];big=np.c_[v[:,:2]*r,np.interp(v[:,2],z,long)]*10
 for cost,pad in ((3,3),(8,2),(20,1)):
  at=xatlas.Atlas();at.add_mesh(big.astype(np.float32),k.astype(np.uint32),n.astype(np.float32));co=xatlas.ChartOptions();co.max_iterations=3;co.max_cost=cost;co.normal_deviation_weight=1.6;po=xatlas.PackOptions();po.resolution=px;po.padding=pad;po.bilinear=True;po.rotate_charts=True
  at.generate(co,po);m,k2,t=at[0];print('  charts',at.chart_count,'sheets',at.atlas_count,'%.2f'%at.utilization,'texels/mm at breech %.1f'%(at.texels_per_unit*10*float(w.max())/1000),flush=True)
  if at.atlas_count==1 and t.max()<=1.0001:return m,k2.astype(np.int64),t.astype(float)
 raise SystemExit('no room')
def build(name):
 g=arsenal.GUNS[name];src=Scene(models/(g['of']+'.glb'));pieces=g['take'](src);rng=np.random.default_rng(4);px=g.get('px',2048);print(name,flush=True)
 # All of it as one mesh that remembers which piece each corner came from.
 at=np.cumsum([0]+[len(p['v']) for p in pieces]);v=np.vstack([p['v'] for p in pieces]);n=np.vstack([p['n'] for p in pieces]);uv=np.vstack([p['uv'] for p in pieces]);k=np.vstack([p['k']+o for p,o in zip(pieces,at)]);of=np.concatenate([np.full(len(p['k']),i) for i,p in enumerate(pieces)])
 good=np.linalg.norm(faces(v,k),axis=1)>1e-13;k,of=k[good],of[good];owner=np.concatenate([np.full(len(p['v']),i) for i,p in enumerate(pieces)])
 m,K,T=charts(v,n,k,g['zoom'],px);V,N,old=v[m],n[m],uv[m];own=owner[m];of=own[K[:,0]]
 tri,bary=raster(T,K,px);on=tri>=0;f=tri[on];w=bary[on][:,:,None];c=K[f];P=(V[c]*w).sum(1);H=unit((N[c]*w).sum(1));base=H.copy();piece=of[f]
 # What the modeller painted: light and dark, metal or not, and the fine shape.
 lean=np.ones(len(P),np.float32);metal=np.zeros(len(P),np.float32)
 maps={i:src.maps(i) for i in {p['mat'] for p in pieces if p.get('mat') is not None}}
 for i,q in maps.items():
  mine=np.isin(piece,[j for j,p in enumerate(pieces) if p.get('mat')==i]);t=(old[c[mine]]*w[mine]).sum(1);rgb=sample(q['colour'],t)@[.3,.59,.11];orm=sample(q['orm'],t)/255 if q['orm'] is not None else None;metal[mine]=orm[:,2] if orm is not None else 1
  im=np.asarray(q['colour']).astype(np.float32)@[.3,.59,.11];soft=nd.gaussian_filter(im,14*im.shape[0]/1024);lean[mine]=np.clip(rgb/np.maximum(sample(soft[...,None],t)[:,0],6),.45,1.7)
  if q['normal'] is not None:
   U,B=frames(V,old,K);x=sample(q['normal'],t)/127.5-1;h=base[mine];much=g.get('relief',1.);H[mine]=unit(across(U[f[mine]],h)*x[:,:1]*much-across(B[f[mine]],h)*x[:,1:2]*much+h*np.maximum(x[:,2:3],.15))
 for j,p in enumerate(pieces):
  if 'dense' in p:
   d,dn,near=p['dense'];mine=piece==j;dist,i=near.query(P[mine],6,workers=-1);same=(dn[i]*base[mine][:,None]).sum(2);q=1/(dist+2e-4)**2*np.where(same>.2,1,1e-4);q/=q.sum(1,keepdims=True);H[mine]=unit((dn[i]*q[...,None]).sum(1))
 solid=[p for p in pieces if not p.get('loose')];cell=g.get('cell',.001);pts=np.vstack([(lambda f_,w_,p:(p['v'][p['k'][f_]]*w_).sum(1))(*scatter(p['v'],p['k'],max(4000,int(np.linalg.norm(faces(p['v'],p['k']),axis=1).sum()/2/cell**2*7)),rng),p) for p in solid]);whole=smith.Body(pts,cell)
 edge=smith.corners(P,H,g.get('edge',.0011));sky=whole.sky(P,base).astype(np.float32)
 for j,p in enumerate(pieces):
  if p.get('loose') or p.get('open'):sky[piece==j]=1
 kind=np.empty(len(P),object)
 for j,p in enumerate(pieces):
  mine=piece==j;fin=p['finish'];kind[mine]=fin if isinstance(fin,str) else fin(P[mine],metal[mine])
 C=np.zeros((len(P),3),np.float32);R=np.zeros(len(P),np.float32);M=np.zeros(len(P),np.float32);D=np.zeros(len(P),np.float32)
 for i,q in enumerate(sorted(set(kind))):
  mine=kind==q;a=smith.FINISH[q](P[mine],base[mine],edge[mine],sky[mine],lean[mine],g.get('make',{}),g.get('seed',1)*31+i);C[mine],R[mine],M[mine],D[mine]=a[0],a[1],a[2],a[3]
 # Slopes of the fine relief, across neighbours that really are neighbours.
 im=np.zeros((px,px),np.float32);im[on]=D;pos=np.zeros((px,px,3),np.float32);pos[on]=P;slope=[]
 for ax in (1,0):
  a,b=np.roll(im,-1,ax),np.roll(im,1,ax);d=np.linalg.norm(np.roll(pos,-1,ax)-np.roll(pos,1,ax),axis=2);ok=on&np.roll(on,-1,ax)&np.roll(on,1,ax)&(d<.004)&(d>1e-6);slope.append(np.where(ok,(a-b)/np.maximum(d,1e-6),0)[on].clip(-1.2,1.2))
 U,B=frames(V,T,K);U,B=across(U[f],base),across(B[f],base);nx=(H*U).sum(1)-slope[0];ny=(H*B).sum(1)-slope[1];nz=np.maximum((H*base).sum(1),.2);nm=unit(np.c_[nx,-ny,nz])
 far=nd.distance_transform_edt(~on,return_distances=False,return_indices=True)
 def sheet(x,w_):
  im=np.zeros((px,px,w_),np.float32);im[on]=x.reshape(-1,w_);return im[far[0],far[1]]
 srgb=lambda x:np.where(x<.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055);byte=lambda x:(x.clip(0,1)*255+.5).astype(np.uint8)
 Image.fromarray(np.dstack([byte(sheet(srgb(C.clip(0,1)),3)),byte(sheet(R.clip(.05,1),1))])).save(work/(name+'.c.png'));q=byte(sheet(nm*.5+.5,3));Image.fromarray(np.dstack([q[...,0]]*3+[q[...,1]])).save(work/(name+'.n.png'))
 o=np.dstack([byte(sheet(M,1))[...,0]]*3+[byte(sheet(.35+.65*sky,1))[...,0]]);Image.fromarray(o).resize((px//2,)*2,Image.BOX).save(work/(name+'.m.png'))
 for s,how in (('c','color'),('n','attrib'),('m','attrib')):encode(work/(name+'.'+s+'.png'),out/(name+'.'+s+'.ktx2'),how,work,packer)
 # The pieces that move, each about its own pin, and a light copy of them all.
 nodes=list(dict.fromkeys(p['node'] for p in pieces));node=np.array([nodes.index(p['node']) for p in pieces]);home=np.array(g['grip'],float);verts=[];idx=[];count=0;book={}
 lo,hi=(V-home).min(0),(V-home).max(0);lo,hi=np.minimum(lo,-.001),np.maximum(hi,.001)
 def put(V_,N_,T_,K_):
  nonlocal count
  q=V_-home;r=np.zeros(len(q),dtype=[('p','<u2',3),('n','<i2',3),('t','<u2',2)]);r['p']=np.round((q-lo)/(hi-lo)*65535).clip(0,65535);r['n'][:,:3]=np.round(N_*32767);r['t']=np.round(T_.clip(0,1)*65535);verts.append(r.tobytes());s=len(idx);idx.extend((K_.ravel()+count).tolist());count+=len(q);return [s,K_.size]
 pins={q:np.array(g['pins'].get(q,home),float)-home for q in nodes};thin=[]
 for i,q in enumerate(nodes):
  mine=K[node[of]==i];used=np.unique(mine);back=np.zeros(len(V),np.int64);back[used]=np.arange(len(used));part=(V[used],N[used],T[used],back[mine]);book[q]=dict(at=[round(float(x),5) for x in pins[q]],near=put(*part));thin.append(part)
 light=simplify(thin,g.get('far',4200),.05)
 for q,part in zip(nodes,light):book[q]['far']=put(part[0],unit(part[1]),part[2],part[3])
 assert count<65536;(out/(name+'.bin')).write_bytes(struct.pack('<2I',count,len(idx))+b''.join(verts)+np.array(idx,np.uint16).tobytes())
 r=lambda x:[round(float(a),5) for a in x];print('  ',sum(b['near'][1] for b in book.values())//3,'tris, far',sum(b['far'][1] for b in book.values())//3,{q:b['near'][1]//3 for q,b in book.items()},*[(x.name,x.stat().st_size>>10) for x in sorted(out.glob(name+'.*'))],flush=True)
 firm=np.vstack([p['v'][np.unique(p['k'])] for p in solid])-home
 return dict(count=count,low=r(lo),high=r(hi),box=[r(firm.min(0)),r(firm.max(0))],parts=book,points={q:r(np.array(x)-home) for q,x in g['points'].items()})
if __name__=='__main__':
 cast=root/'src/gunCast.js'
 for name in (sys.argv[4].split(',') if len(sys.argv)>4 else arsenal.GUNS):
  made=build(name);book=json.loads(cast.read_text().split('export default ',1)[1]) if cast.exists() else {};book[name]=made;cast.write_text('// Rifle meshes from tools/guns/build.py and shared pose anchors.\nexport default '+json.dumps(book,separators=(',',':'))+'\n')
