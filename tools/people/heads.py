#!/usr/bin/env python3
"""Heads for the people of the lake, made from the Microsoft Rocketbox avatars (MIT).

 heads.py <work dir of heads.mjs> <folder with *.high.glb> <out dir> <gltfpack> [id,id]

Every head is turned to face the way ours do, set down with the point between its
eyes at nought, and cut through the neck along one smooth curve. The last few
centimetres of the neck are a sleeve of rubber: each corner there knows in which
direction it lies and how far down the sleeve it is, and the game pulls the lower
end over the opening of whichever body it is put on. So any head fits any body.

out/<id>.bin      the finest level     out/<id>.c.ktx2, <id>.n.ktx2   its pictures
out/all.bin       the two coarser levels of everybody
out/all.c.ktx2    everybody's picture on one sheet, for a crowd
src/headBook.js   who they are

A picture holds the head on its left half and the hair, with its gaps, on the right."""
import io,json,struct,subprocess,sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
root=Path(__file__).resolve().parents[2];sys.path[:0]=[str(root/'tools')]
import ktx
NDIR=32
silver=(.285,.264,.234);copper=(.27,.085,.028);brown=(.075,.034,.015);fair=(.43,.27,.11);black=(.014,.010,.008)
# id, whose head, hair, how dark the skin is, age, and what else there is to say:
# hat 0: never wears one. back: the back of the head was left red in the picture. tint: the hair in another colour. beard: that one too.
CAST=[('m01','Business_Male_01','dark',0,1,{}),('m02','Business_Male_04','bald',1,2,{}),('m03','Business_Male_05','black',2,1,{}),('m04','Business_Male_06','black',0,1,{}),('m05','Business_Male_07','bald',0,3,{}),
 ('m06','Delivery_Male_01','black',2,2,dict(hat=0,chin=.018)),('m07','Male_Adult_01','chestnut',0,1,{}),('m08','Male_Adult_02','black',0,1,{}),('m09','Male_Adult_03','silver',0,3,{}),('m10','Male_Adult_05','dark',0,2,dict(chin=.014)),
 ('m11','Male_Adult_06','chestnut',0,1,{}),('m12','Male_Adult_08','chestnut',0,1,{}),('m13','Male_Adult_09','black',0,2,{}),('m14','Male_Adult_10','black',1,1,dict(cool=1.28)),('m15','Male_Adult_11','copper',0,1,{}),
 ('m16','Male_Adult_12','black',4,1,{}),('m17','Male_Adult_13','copper',1,2,{}),('m18','Male_Adult_14','dark',0,2,{}),('m19','Male_Adult_16','fair',0,1,{}),('m20','Male_Adult_20','copper',0,1,{}),
 ('m21','Medical_Male_01','black',0,1,{}),('m22','Medical_Male_03','dark',0,2,{}),('m23','Police_Male_07','dark',0,1,{}),('m24','Sports_Male_01','chestnut',0,1,{}),('m25','Sports_Male_03','black',2,1,dict(hat=0,back=1)),
 ('m26','Male_Adult_06','silver',0,3,dict(tint=silver)),('m27','Police_Male_07','silver',0,3,dict(tint=silver,beard=1)),('m28','Male_Adult_05','silver',0,3,dict(tint=silver,chin=.014)),('m29','Medical_Male_03','silver',0,3,dict(tint=silver,beard='lip')),('m30','Male_Adult_12','silver',4,3,dict(tint=(.2,.194,.184))),
 ('w01','Business_Female_01','black',2,1,dict(cool=1.32)),('w02','Business_Female_03','dark',0,1,{}),('w03','Business_Female_04','dark',0,1,{}),('w04','Female_Adult_01','fair',0,1,{}),('w05','Female_Adult_02','dark',0,2,{}),
 ('w06','Female_Adult_03','black',0,1,{}),('w07','Female_Adult_05','dark',0,1,{}),('w08','Female_Adult_07','chestnut',0,1,{}),('w09','Female_Adult_08','dark',0,1,{}),('w10','Female_Adult_09','chestnut',0,2,dict(band=1)),
 ('w11','Female_Adult_11','black',1,1,dict(cool=1.2)),('w12','Female_Adult_12','copper',0,1,{}),('w13','Female_Adult_13','fair',0,1,{}),('w14','Female_Adult_14','chestnut',0,1,{}),('w15','Female_Adult_15','copper',0,1,{}),
 ('w16','Female_Adult_17','fair',0,1,{}),('w17','Female_Party_02','black',2,1,dict(hat=0,cool=1.12)),('w18','Medical_Female_03','chestnut',0,1,{}),('w19','Sports_Female_02','black',0,1,{}),
 ('w20','Female_Adult_02','silver',0,3,dict(tint=silver)),('w21','Female_Adult_07','silver',0,3,dict(tint=silver)),('w22','Female_Adult_09','silver',0,3,dict(tint=silver,band=1)),('w23','Business_Female_04','silver',1,3,dict(tint=silver)),
 ('c01','Female_Child_01','fair',0,0,{}),('c02','Male_Child_01','dark',0,0,{}),('c03','Male_Child_02','black',4,0,{}),('c04','Female_Child_01','copper',0,0,dict(tint=copper)),('c05','Female_Child_01','dark',0,0,dict(tint=brown)),('c06','Male_Child_01','fair',0,0,dict(tint=fair))]
SCALE={'m':1.06,'w':1.07,'c':1.42};CELLS=(8,512,256);MOST=(1200,380)
REC=np.dtype([('p','<i2',3),('a','<u2'),('t','<u2',2),('n','i1',3),('s','u1'),('blink','<i2',3),('open','<i2',3),('r','<u2'),('wet','u1'),('hair','u1')]);SPAN=.6
linear=lambda c:np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92);srgb=lambda c:np.where(c>.0031308,1.055*np.maximum(c,1e-9)**(1/2.4)-.055,c*12.92);lum=lambda c:c@np.array([.2126,.7152,.0722]);ramp=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def split(V,T,keep,f,rounds=2):
 """Cuts the triangles that lie across the curve into smaller ones, so the cut
 follows it, and their neighbours along with them, so that nothing gapes."""
 for _ in range(rounds):
  side=f(V['p'])>0;m=side[T].any(1)&~side[T].all(1);L=np.linalg.norm(V['p'][T]-V['p'][np.roll(T,-1,1)],axis=2).max(1);m&=L>.007
  if not m.any():break
  _,weld=np.unique((V['p']*20000).round().astype(int),axis=0,return_inverse=True);weld=weld.ravel();e=np.stack([T,np.roll(T,-1,1)],2);k=np.sort(weld[e],2);key=k[...,0].astype(np.int64)*len(V['p'])+k[...,1];cutting=np.isin(key,np.unique(key[m]));pairs=np.sort(e[cutting],1);u,inv=np.unique(pairs,axis=0,return_inverse=True);n=len(V['p']);M=np.full(cutting.shape,-1);M[cutting]=inv.ravel()+n;V=mix(V,u[:,0],u[:,1],np.full(len(u),.5));count=cutting.sum(1);out=[T[count==0]]
  q=count==3;A,B=T[q],M[q];out+=[np.c_[A[:,0],B[:,0],B[:,2]],np.c_[B[:,0],A[:,1],B[:,1]],np.c_[B[:,2],B[:,1],A[:,2]],B]
  for c in range(3):
   a,b,d=c,(c+1)%3,(c+2)%3;q=(count==1)&cutting[:,a];A,B=T[q],M[q];out+=[np.c_[A[:,a],B[:,a],A[:,d]],np.c_[B[:,a],A[:,b],A[:,d]]]
   q=(count==2)&~cutting[:,a];A,B=T[q],M[q];out+=[np.c_[A[:,d],B[:,d],B[:,b]],np.c_[A[:,a],A[:,b],B[:,b]],np.c_[A[:,a],B[:,b],B[:,d]]]
  T=np.vstack(out)
 return V,T
def mix(V,a,b,t):
 """New corners on the edges a-b, with everything a corner has."""
 o={};t1=t[:,None]
 for k,v in V.items():
  if k=='w':o[k]=np.vstack([v,v[a]*(1-t1)+v[b]*t1])
  elif v.ndim==1:o[k]=np.r_[v,v[a]*(1-t)+v[b]*t]
  else:o[k]=np.vstack([v,v[a]*(1-t1)+v[b]*t1])
 return o
def clip(V,T,f):
 s=f(V['p']);on=s<=0;keep=T[on[T].all(1)];part=T[on[T].any(1)&~on[T].all(1)];new={};pairs=[];tris=[];n=len(V['p'])
 def cross(a,b):
  k=(min(a,b),max(a,b))
  if k not in new:new[k]=n+len(pairs);pairs.append(k)
  return new[k]
 for t in part:
  poly=[]
  for i in range(3):
   a,b=t[i],t[(i+1)%3]
   if on[a]:poly.append(a)
   if on[a]!=on[b]:poly.append(cross(a,b))
  for i in range(1,len(poly)-1):tris.append((poly[0],poly[i],poly[i+1]))
 if pairs:
  a,b=np.array(pairs).T;pa,pb=V['p'][a],V['p'][b];lo,hi=np.zeros(len(a)),np.ones(len(a));flip=s[a]>0
  for _ in range(18):
   m=(lo+hi)/2;v=f(pa+(pb-pa)*m[:,None])>0;v=v^flip;hi=np.where(v,m,hi);lo=np.where(v,lo,m)
  V=mix(V,a,b,(lo+hi)/2)
 return V,np.vstack([keep,np.array(tris,int).reshape(-1,3)]),np.arange(n,n+len(pairs))
def around(table,a):u=(a/(2*np.pi)%1)*NDIR;i=np.floor(u).astype(int);f=u-i;return table[i%NDIR]*(1-f)+table[(i+1)%NDIR]*f
def pictures(file):
 b=file.read_bytes();k=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+k]);out={}
 for i in g['images']:
  for key in ('head_color','head_normal','opacity_color'):
   if key in i['name']:v=g['bufferViews'][i['bufferView']];o=28+k+v.get('byteOffset',0);out[key]=Image.open(io.BytesIO(b[o:o+v['byteLength']]))
 return out
def places(V,T,size):
 """Where on the head each point of the picture lies."""
 P=np.full((size,size,3),np.nan,np.float32);uv=V['t']*size-.5
 for t in T:
  q=uv[t];lo=np.floor(q.min(0)).astype(int).clip(0,size-1);hi=np.ceil(q.max(0)).astype(int).clip(0,size-1);e=q[1]-q[0];f=q[2]-q[0];D=e[0]*f[1]-e[1]*f[0]
  if abs(D)<1e-9:continue
  gx,gy=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));px,py=gx-q[0,0],gy-q[0,1];b=(px*f[1]-py*f[0])/D;c=(e[0]*py-e[1]*px)/D;k=(1-b-c>-.05)&(b>-.05)&(c>-.05)
  if k.any():P[gy[k],gx[k]]=np.stack([1-b[k]-c[k],b[k],c[k]],1)@V['p'][t]
 return P
def fewer(V,T,count,packer,work,tag):
 """The same surface with fewer corners, every one of them a corner it had before."""
 if len(T)<=count:return T
 p,n,t=V['p'].astype(np.float32),V['n'].astype(np.float32),V['t'].astype(np.float32);blob=p.tobytes()+n.tobytes()+t.tobytes();idx=T.astype(np.uint32).tobytes();N=len(p);doc=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,TEXCOORD_0=2),indices=3)])],
  accessors=[dict(bufferView=0,componentType=5126,count=N,type='VEC3',min=p.min(0).tolist(),max=p.max(0).tolist()),dict(bufferView=1,componentType=5126,count=N,type='VEC3'),dict(bufferView=2,componentType=5126,count=N,type='VEC2'),dict(bufferView=3,componentType=5125,count=T.size,type='SCALAR')],bufferViews=[dict(buffer=0,byteOffset=0,byteLength=N*12),dict(buffer=0,byteOffset=N*12,byteLength=N*12),dict(buffer=0,byteOffset=N*24,byteLength=N*8),dict(buffer=0,byteOffset=N*32,byteLength=len(idx))],buffers=[dict(byteLength=N*32+len(idx))])
 best=None
 for step in range(7):
  j=json.dumps(doc).encode();j+=b' '*(-len(j)%4);b=blob+idx;src,dst=work/(tag+'.in.glb'),work/(tag+'.out.glb');src.write_bytes(struct.pack('<4sII',b'glTF',2,28+len(j)+len(b))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(b),b'BIN\0')+b)
  ask=count/len(T)*(.97-.09*step);subprocess.run([packer,'-i',str(src),'-o',str(dst),'-noq','-si','%.4f'%ask,*(['-sa'] if step or count<700 else []),'-kv'],check=True,stdout=subprocess.DEVNULL)
  d=dst.read_bytes();k=struct.unpack_from('<I',d,12)[0];g=json.loads(d[20:20+k]);o=28+k
  def read(i):
   a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];kind={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']];w={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];size=np.dtype(kind).itemsize*w;s=v.get('byteStride',size);raw=np.frombuffer(d,np.uint8,v['byteLength'],o+v.get('byteOffset',0))[a.get('byteOffset',0):];return np.lib.stride_tricks.as_strided(raw,(a['count'],size),(s,1)).copy().view(kind).reshape(a['count'],w)
  Q=[];K=[];at=0
  for m in g['meshes']:
   for r in m['primitives']:x=read(r['attributes']['POSITION']);u=read(r['attributes']['TEXCOORD_0']);y=read(r['attributes']['NORMAL']);Q.append(np.c_[x,u*.5,y*.02]);K.append(read(r['indices']).reshape(-1,3).astype(int)+at);at+=len(x)
  Q=np.vstack(Q);K=np.vstack(K);src.unlink();dst.unlink();K=cKDTree(np.c_[p,t*.5,n*.02]).query(Q)[1][K];K=K[(K[:,0]!=K[:,1])&(K[:,1]!=K[:,2])&(K[:,0]!=K[:,2])];best=K
  if len(K)<=count:break
 return best[:count]
def neckline(V,T,sex,extra,z):
 """Where the sleeve begins and ends, and how thick the neck is there."""
 s=SCALE[sex];w=np.arange(NDIR)*2*np.pi/NDIR;side=abs((w+np.pi)%(2*np.pi)-np.pi)/np.pi;low=np.interp(side,[0,.2,.5,.75,1],[.126,.120,.104,.099,.098] if sex!='c' else [.092,.088,.079,.075,.074])+extra.get('chin',0)*np.clip(1-side*2.2,0,1);y0=nd.gaussian_filter1d(-low,1.5,mode='wrap')*s;y1=y0-(.046 if sex!='c' else .034)*s
 P=V['p'];a=np.arctan2(P[:,0],-(P[:,2]-z));r=np.hypot(P[:,0],P[:,2]-z);R=np.full(NDIR,np.nan)
 for i,v in enumerate(w):
  q=(abs((a-v+np.pi)%(2*np.pi)-np.pi)<.26)&(abs(P[:,1]-y1[i]-.008)<.02*s)&(r>.028*s)&(r<.10*s)
  if q.any():R[i]=np.percentile(r[q],25)
 # Some of them end sooner than that.
 e=np.stack([T,np.roll(T,-1,1)],2).reshape(-1,2);u,inv=np.unique((P*5000).round().astype(int),axis=0,return_inverse=True);inv=inv.ravel();k=np.sort(inv[e],1);_,back,cnt=np.unique(k,axis=0,return_inverse=True,return_counts=True);open_=np.unique(e[cnt[back.ravel()]==1]);q=open_[(P[open_,1]<-.085*s)&(r[open_]<.095*s)];end=y1.copy()
 for i,v in enumerate(w):
  m=q[abs((a[q]-v+np.pi)%(2*np.pi)-np.pi)<.3]
  if len(m):end[i]=max(y1[i],P[m,1].max()+.002)
 y1=nd.gaussian_filter1d(nd.maximum_filter1d(end,3,mode='wrap'),.8,mode='wrap');y0=np.maximum(y0,y1+.022*s)
 ok=np.isfinite(R);R=np.interp(np.arange(NDIR*3),np.flatnonzero(np.tile(ok,3)),np.tile(R,3)[np.tile(ok,3)])[NDIR:2*NDIR];return y0,y1,nd.gaussian_filter1d(nd.median_filter(R,5,mode='wrap'),1.2,mode='wrap')
def paint(pic,where,sex,extra,skin_hint=None):
 """Its pictures, with the neck evened out and what belongs to another century taken off."""
 S=1024;head=linear(np.asarray(pic['head_color'].convert('RGB').resize((S,S),Image.LANCZOS)).astype(float)/255);P=nd.zoom(np.nan_to_num(where,nan=9.),(S/where.shape[0],)*2+(1,),order=0);on=P[...,0]<5;s=SCALE[sex];x,y,z=P[...,0]/s,P[...,1]/s,P[...,2]/s
 cheek=on&(z<.045)&(abs(x)>.018)&(abs(x)<.06)&(y<-.012)&(y>(-.05 if sex!='c' else -.04));skin=np.median(head[cheek],0);skin=np.median(head[cheek&(abs(np.log(lum(head)+1e-4)-np.log(lum(skin)))<.35)],0)
 hair=None;alpha=np.zeros((S,S));locks=np.zeros((S,S,3))+skin*.4
 if 'opacity_color' in pic:
  o=pic['opacity_color'].convert('RGBA').resize((S,S),Image.LANCZOS);o=np.asarray(o).astype(float)/255;alpha=o[...,3];locks=linear(o[...,:3]);solid=alpha>.35
  if solid.any():hair=np.median(locks[solid],0);i=nd.distance_transform_edt(~solid,return_distances=False,return_indices=True);locks=locks[i[0],i[1]]
 scalp=on&(y>.075)&(z>.0);crown=np.median(head[scalp],0) if scalp.any() else skin;hair=crown if hair is None else hair
 # What looks more like the hair than like the skin, where hair may be.
 near=lambda c,q:np.sqrt((((np.log(c+.004)-np.log(q+.004)))**2).sum(-1));like=near(head,skin)/(near(head,skin)+near(head,crown)+1e-6);zone=np.maximum.reduce([ramp(y,.040,.062)*ramp(z,-.03,.01)*1.,ramp(y,.052,.075),ramp(z,.038,.062)*ramp(y,-.06,-.03),ramp(z,.085,.105)*ramp(y,-.10,-.075),ramp(abs(x),.052,.062)*ramp(z,.025,.042)*ramp(y,-.034,-.018),ramp(z,.125,.14)]);ear=ramp(abs(x),.064,.071)*ramp(-abs(y+.006),-.046,-.036)*ramp(-abs(z-.094),-.036,-.026);keep=ear*(1-ramp(like,.50,.68)) if 'tint' in extra else ear;zone=zone*(1-keep);brow=ramp(-abs(y-.0185),-.016,-.009)*ramp(-abs(abs(x)-.032),-.030,-.022)*(z<.03);chin=(ramp(-y,.036,.05)+ramp(-abs(y+.056),-.012,-.004))*(z<.09) if extra.get('beard') else 0*y
 # Hair that is to be another colour has to be found to the last lock: before the ears, behind them, and down the nape.
 plain=lum(skin)>.3
 if 'tint' in extra and plain:zone=np.maximum(zone,np.maximum(ramp(z,.022,.036)*ramp(abs(x),.046,.056),ramp(y,.030,.045))*ramp(y,-.115,-.095)*(1-keep*.9))
 rg_=(head[...,0]/np.maximum(head[...,1],1e-4))/(skin[0]/skin[1]);lips=ramp(-abs(x),-.030,-.024)*ramp(-abs(y+.0665),-.0125,-.009)*(z<.03);loose=(.30,.48) if plain else (.66,.86)
 mask=on*np.clip(np.maximum(np.maximum(zone,brow*((.4 if plain else 0) if 'tint' in extra else 1))*ramp(like,*(loose if 'tint' in extra else (.40,.62))),chin*ramp(like,.42,.64)*(1-lips)*(1-ramp(rg_,1.18,1.4))),0,1);mask=nd.gaussian_filter(mask,1.)
 fuzz=mask
 if 'tint' in extra:
  tint=np.array(extra['tint'])
  def dye(c,mid,power):l=lum(c)/max(1e-4,lum(mid));return tint*np.clip(l,.08,2.6)[...,None]**power
  bright=lum(tint)>lum(crown)*2
  if bright and plain:
   # Dark hair gone grey. How much of each spot is hair and how much is the skin
   # behind it is told by how dark it is, and only the hair's share changes: so a
   # hairline stays as soft as it was, and stubble goes grey a bristle at a time.
   l=lum(head);u,v=np.meshgrid((np.arange(S)+.5)/S,(np.arange(S)+.5)/S);mouth=(u<.215)&(v>.6)
   # A shadow under the jaw is no beard, and neither is the inside of an ear.
   front=ramp(-z,-.09,-.07)*ramp(-y,.022,.04);lip=ramp(-abs(y+.052),-.017,-.009)*ramp(-abs(x),-.042,-.034)*(z<.05)
   whiskers=lip if extra.get('beard')=='lip' else chin
   reach=np.maximum(zone*(1 if extra.get('beard')==1 or extra.get('chin') else 1-front),np.maximum(brow*.5,whiskers*(1-lips)*(1-ramp(rg_,1.3,1.55))))*(1-mouth);jaw=ramp(-y,.012,.03)
   lo,hi=lum(crown),lum(skin);share=np.clip((hi-l)/max(.02,hi-lo),0,1);share=ramp(share,.30+.16*jaw,.66+.16*jaw)*np.clip(reach,0,1)*on
   share=np.maximum(share,ramp(nd.gaussian_filter(share,5),.55,.8)*np.clip(reach,0,1)*on);share*=1-ear*(1-ramp(nd.gaussian_filter(share,6),.3,.55));share=nd.gaussian_filter(share,.7)
   w=nd.gaussian_filter(share,9)+1e-4;soft=nd.gaussian_filter(share*l,9)/w;strand=np.minimum(np.clip((l+.004)/(soft+.004),.35,2.1)**.8,.72+1.1*nd.gaussian_filter(share,6)**2);tone=np.clip((soft+.01)/(lo+.01),.4,2.2)**.32
   fuzz=share;grey=tint*(strand*tone)[...,None];head=head*(1-share[...,None])+np.minimum(grey,.72)*share[...,None]
  else:head=head*(1-mask[...,None])+dye(head,crown,.62 if bright else .8)*mask[...,None]
  locks=dye(locks,hair,.62 if bright else .8)
 # How it takes the light goes by what is hair at all, down to a fringe over the eyes and what is tucked behind an ear.
 wide=np.maximum.reduce([ramp(y,.020,.031),ramp(abs(x),.043,.049)*ramp(y,-.055,-.04),ramp(y,.010,.018)*ramp(abs(x),.038,.045),ramp(z,.05,.075)*ramp(y,-.115,-.09),brow]);fuzz=np.maximum(fuzz,nd.gaussian_filter(on*wide*ramp(like,.46,.64),.8))
 # A fair lock is as pale as a cheek, and the ends of long hair are often of another colour. What hangs behind the
 # head or clear of the neck can be nothing but hair, whatever it looks like.
 if extra.get('hair')!='bald' and hair is not None:
  off=np.hypot(x,z-.1);sure=np.maximum.reduce([ramp(z,.150,.165)*ramp(y,-.4,-.39),ramp(-y,.075,.095)*ramp(off,.078,.090)*np.maximum(ramp(z,.055,.070),ramp(abs(x),.062,.070))])
  # Nor does any woman here have a bare patch on the top of her head.
  if sex=='w':sure=np.maximum.reduce([sure,ramp(y,.060,.078)*ramp(z,.030,.055),ramp(z,.100,.116)*ramp(y,-.045,-.028)])
  # And eyebrows take a dye half as well as the rest, or they come out as two bars.
  fuzz=np.maximum(fuzz*(1-.5*brow),on*sure)
 if extra.get('band'):
  for c in (head,locks):teal=(c[...,2]>c[...,0]*1.08)&(c[...,1]>c[...,0]*1.02);teal=nd.binary_dilation(nd.binary_opening(teal,iterations=1),iterations=3);l=lum(c)[...,None];c[:]=np.where(teal[...,None],np.array([.16,.055,.04])*np.clip(l/.12,.25,1.6),c)
 # The ribbon in a girl's hair is only a ribbon.
 if sex=='c' and hair_ribbon(who:=extra.get('who','')):
  far=near(head,crown);k=nd.gaussian_filter((on&(z>.115)&(y>-.09)&(lum(head)>lum(skin)*.55)&(head[...,2]>head[...,0]*.42)).astype(float),1.5)[...,None];head=head*(1-k)+np.array([.21,.045,.035])*(lum(head)/max(1e-3,lum(skin)))[...,None]*k
 # Nobody here has ever owned a lipstick.
 if sex!='m':
  near_mouth=on&(abs(x)<.034)&(y<-.045)&(y>-.095)&(z<.03);rg=skin[0]/skin[1];red=head[...,0]/np.maximum(head[...,1],1e-4);k=nd.gaussian_filter(near_mouth*ramp(red,rg*1.12,rg*1.55),1.2)[...,None];l=lum(head)[...,None];natural=np.array([1.32,.80,.76])*l*skin/lum(skin)*1.02;head=head*(1-k*.72)+natural*k*.72
 # The sleeve of the neck has the colour of the skin and keeps only the grain of the picture.
 neck=on*ramp(-y,.092 if sex!='c' else .068,.128 if sex!='c' else .092)*ramp(-np.hypot(x,z-.1),-.105,-.09)*(1-mask);k=neck>.02
 if k.any():w=nd.gaussian_filter(k.astype(float),16)[...,None];blur=np.stack([nd.gaussian_filter(np.where(k,head[...,q],0),16) for q in range(3)],2)/np.maximum(w,1e-3);gain=np.clip(skin*.93/np.maximum(blur,1e-3),.5,2.2);head=head*(1+(gain-1)*neck[...,None]*.85)
 out=[]
 # Give every island a wide coast, so that nothing shines through from far off.
 i=nd.distance_transform_edt(~on,return_distances=False,return_indices=True);head=head[i[0],i[1]]
 rgb=np.concatenate([head,locks],1);a=np.concatenate([1-fuzz*(extra.get('hair')!='bald'),alpha],1);colour=np.dstack([srgb(np.clip(rgb,0,1)),a]);N=512;nm=lambda k:(np.asarray(pic[k].convert('RGB').resize((N,N),Image.LANCZOS)).astype(float) if k in pic else np.full((N,N,3),128.));n=np.concatenate([nm('head_normal'),np.full((N,N,3),128.)],1)
 return (colour*255).round().clip(0,255).astype(np.uint8),np.dstack([n[...,0]]*3+[n[...,1]]).round().clip(0,255).astype(np.uint8),skin,hair
hair_ribbon=lambda who:who=='Female_Child_01'
def pack(V,T):
 use,inv=np.unique(T,return_inverse=True);o=np.zeros(len(use),REC);g=lambda k:V[k][use];o['p']=(g('p')/SPAN*32767).round().clip(-32767,32767);o['a']=(g('a')/(2*np.pi)%1*65535).round();o['t']=(g('t').clip(0,1)*65535).round();n=g('n');o['n']=(n/np.maximum(np.linalg.norm(n,axis=1),1e-6)[:,None]*127).round();o['s']=(g('s')*255).round()
 for k in ('blink','open'):o[k]=(g(k)/.1*32767).round().clip(-32767,32767)
 o['r']=(g('r')/.2*65535).round().clip(0,65535);o['wet']=(g('wet')*255).round();o['hair']=(g('hair')*255).round();return o,inv.reshape(-1,3)
def run(me,src,high,out,packer):
 name,who,hair_,tone,age,extra=me;sex=name[0];s=SCALE[sex];work=out/'work';work.mkdir(exist_ok=True);j=json.loads((src/(who+'.json')).read_text());raw=(src/(who+'.raw')).read_bytes();g=lambda a,w:np.frombuffer(raw,np.float32,a[1],a[0]).reshape(-1,w).astype(float);eye=(np.array(j['bones']['LEye'])+j['bones']['REye'])/2;turn=np.array([-1,1,-1.])
 VV=[];TT=[];at=0
 for part in ('head','hair'):
  q=next((q for q in j['parts'] if q['part']==part),None)
  if not q:continue
  mv={k:g(a,3)*turn*s for k,a in q['moves'].items()};p=(g(q['position'],3)-eye)*turn*s+.30*mv['smile']+.14*mv['brow'];V=dict(p=p,n=g(q['normal'],3)*turn,t=g(q['uv'],2),blink=mv['blink'],open=mv['open'],hair=np.full(len(p),float(part=='hair')));T=g(q['index'],1).astype(int).reshape(-1,3);VV.append(V);TT.append(T)
 pic=pictures(high/(who+'.high.glb'));where=places(VV[0],TT[0],512);colour,normal,skin,hair=paint(pic,where,sex,dict(extra,who=who,hair=hair_))
 H,T=VV[0],TT[0];z=(.104 if sex!='c' else .092)*s;y0,y1,R=neckline(H,T,sex,extra,z);ang=lambda P:np.arctan2(P[:,0],-(P[:,2]-z));rad=lambda P:np.hypot(P[:,0],P[:,2]-z)
 # Hair that hangs outside the neck is not part of the sleeve.
 thick=lambda P:ramp(rad(P),around(R,ang(P))*1.30+.006,around(R,ang(P))*1.42+.010)
 below=lambda P:np.where(thick(P)>.5,-1.,around(y1,ang(P))-P[:,1]);f=lambda P:below(P);H['mark']=np.zeros(len(H['p']));H['w']=np.zeros((len(H['p']),1))
 H,T=split(H,T,None,f,2);H,T,rim=clip(H,T,f)
 # What the cut leaves hanging in the air goes too.
 u,inv=np.unique((H['p']*5000).round().astype(int),axis=0,return_inverse=True);inv=inv.ravel();gr=coo_matrix((np.ones(len(T)*3),(inv[T.ravel()],inv[np.roll(T,-1,1).ravel()])),shape=(len(u),)*2);_,lab=connected_components(gr,directed=False);lab=lab[inv];top=np.full(lab.max()+1,-9.);np.maximum.at(top,lab[T.ravel()],H['p'][T.ravel(),1]);T=T[top[lab[T[:,0]]]>-.085*s]
 size=np.zeros(lab.max()+1);ball=np.zeros(len(H['p']))
 for sd in (-1,1):
  c=np.array([sd*.0319,0,.0])*s;d=np.linalg.norm(H['p']-c,axis=1);far=np.zeros(lab.max()+1);np.maximum.at(far,lab[T.ravel()],d[T.ravel()]);ball=np.maximum(ball,(far[lab]<.021*s)&(far[lab]>0))
 rim=rim[np.isin(rim,T)]
 def sleeve(V,is_hair):
  P=V['p'];a=ang(P);t=np.clip((around(y0,a)-P[:,1])/(around(y0,a)-around(y1,a)),0,1)*(1-thick(P))*(0 if is_hair else 1);b=np.stack([around(R,a)*np.sin(a),around(y1,a),z-around(R,a)*np.cos(a)],1);V['a']=a;V['s']=t;V['r']=around(R,a);V['nat']=P.copy();V['p']=P-t[:,None]*b;return V
 H['wet']=ball.astype(float);H=sleeve(H,False)
 # A hem below the end of the sleeve, so that nobody looks up it.
 on=np.zeros(len(H['p']),bool);on[rim]=True;e=np.stack([T,np.roll(T,-1,1)],2).reshape(-1,2);w=on[e].all(1);u,cnt=np.unique(np.sort(e[w],1),axis=0,return_counts=True);one={tuple(x) for x in u[cnt==1]};edges=np.array([x for x in e[w] if tuple(sorted(x)) in one]);used=np.unique(edges);n0=len(H['p']);index=np.full(n0,-1);index[used]=np.arange(len(used));hem={k:v[used].copy() for k,v in H.items()};hem['p']=np.zeros((len(used),3))+[0,-.05,0];hem['s'][:]=1;hem['nat']=hem['nat']+[0,-.05,0];H={k:np.concatenate([H[k],hem[k]]) for k in H};A,B=edges[:,0],edges[:,1];a_,b_=n0+index[A],n0+index[B];T=np.vstack([T,np.c_[B,A,a_],np.c_[B,a_,b_]])
 parts=[(H,T)]
 if len(VV)>1:V=VV[1];V['wet']=np.zeros(len(V['p']));parts.append((sleeve(V,True),TT[1]))
 inset=lambda t,k:np.stack([(k+(t[:,0]*.996+.002))*.5,t[:,1]],1)
 for k,(V,_) in enumerate(parts):V['t']=inset(V['t'].clip(0,1),k)
 (work/(name+'.c.png')).write_bytes(b'');Image.fromarray(colour).save(work/(name+'.c.png'));Image.fromarray(normal).save(work/(name+'.n.png'))
 ktx.encode(work/(name+'.c.png'),out/(name+'.c.ktx2'),'color',work,packer);ktx.encode(work/(name+'.n.png'),out/(name+'.n.ktx2'),'attrib',work,packer)
 full=sum(len(t) for _,t in parts);levels=[]
 for count in (None,*MOST):
  vs=[];ts=[];at=0
  for k,(V,t) in enumerate(parts):
   if count:
    share=(len(parts[1][1])/full if len(parts)>1 else 0);h=int(count*min(.36,share*.9)) if k else count-(int(count*min(.36,share*.9)) if len(parts)>1 else 0);t=fewer(dict(p=V['nat'],n=V['n'],t=V['t']),t,h,packer,work,name+str(k)+str(count))
   o,i=pack(V,t);vs.append(o);ts.append(i+at);at+=len(o)
  levels.append((np.concatenate(vs),np.vstack(ts)))
 o,i=levels[0];(out/(name+'.bin')).write_bytes(struct.pack('<2I',len(o),i.size)+o.tobytes()+i.astype(np.uint16).tobytes())
 brow=(abs(parts[0][0]['nat'][:,1]-.045*s)<.012*s)&(parts[0][0]['s']==0);q=parts[0][0]['nat'][brow];cell=Image.fromarray(colour).resize(CELLS[1:],Image.LANCZOS)
 return name,dict(sex=sex,hair=hair_,tone=tone,age=age,hat=extra.get('hat',1),skin=skin.round(4).tolist(),wide=round(float(np.percentile(q[:,0],99)-np.percentile(q[:,0],1)),3)),levels,cell
def job(a):return run(*a)
if __name__=='__main__':
 from multiprocessing import Pool
 src,high,out=map(Path,sys.argv[1:4]);packer=sys.argv[4];only=sys.argv[5].split(',') if len(sys.argv)>5 else None;out.mkdir(parents=True,exist_ok=True);todo=[c for c in CAST if not only or c[0] in only];book=[];blob=[];n,W,H=CELLS;sheet=Image.new('RGBA',(n*W,n*H))
 with Pool(8) as pool:
  for i,(name,info,levels,cell) in enumerate(pool.imap(job,[(c,src,high,out,packer) for c in todo])):
   far=[]
   for o,k in levels[1:]:far.append([len(o),int(k.size)]);blob.append(o.tobytes()+k.astype(np.uint16).tobytes()+b'\0'*(-(k.size*2)%4))
   k=[c[0] for c in CAST].index(name);sheet.paste(cell,(k%n*W,k//n*H));book.append(dict(id=name,**info,far=far));print(name,[len(k) for _,k in levels],'skin',info['skin'],'wide',info['wide'],flush=True)
 (out/'all.bin').write_bytes(b''.join(blob));work=out/'work';sheet.save(work/'all.c.png');ktx.encode(work/'all.c.png',out/'all.c.ktx2','color',work,packer)
 (out/'headBook.js').write_text('// Written by tools/people/heads.py\nexport default '+json.dumps(book,separators=(',',':'))+'\n')

# The last pass of build.py works on the welded heads so the ring, the anchors
# of each slider and the original eyelids survive even a change of skull.
portraits={
 'elf':'m08 m12 m19 m13 m21 m09 w03 w08 w04 w10 w16 w20 c01 c02',
 'dwarf':'m23 m17 m10 m24 m18 m29 w08 w02 w01 w03 w16 w22 c04 c03',
 'orc':'m04 m16 m02 m22 m03 m05 w01 w02 w07 w13 w14 w22 c05 c06'
}
def poll(x,y,z):
 # The sides and back of the old haircut are part of the skin mesh.
 # Include the low rolls behind the ears, down to the nape.
 return np.maximum.reduce([ramp(y,14,39),ramp(abs(x),44,66)*ramp(z,3,31),ramp(z,68,101)])*ramp(y,-122,-76)

def sculpture(p,people,mid,child,scale,lipY):
 x,y,z=((p-mid)*1000).T;a=abs(x);side=np.sign(x)
 bell=lambda at,h:np.exp(-(at/h)**2)
 front=ramp(z,60,9);jaw=ramp(-y,25,86)
 cheek=bell(a-45,20)*bell(y+19,15)*front
 nose=bell(x,17)*bell(y+32,23)*front
 brow=bell(y-16,10)*bell(a-28,27)*front
 if people=='elf':
  eye=bell(a-30,21)*bell(y,11)*front
  hollow=bell(a-50,19)*bell(y+44,19)*front
  dx=-x*(.02+.175*jaw)+side*((a-30)*.22*eye+cheek*3-1.8*hollow)
  dy=6-y*.048+eye*(.26*(a-30)+.14*y)+cheek*4+3*brow+6*jaw
  dz=3*jaw-4*cheek+2*hollow-2*brow
 elif people=='dwarf':
  dx=x*(.055+.1*jaw+.35*nose)
  if scale==.94:dx+=x*(.16*jaw+.38*nose)+side*cheek*2
  dy=y*.34+19-2*brow-2*nose
  dz=-8*nose-6*brow-3*cheek-5*jaw
 else:
  dx=x*(.04+.21*jaw+.52*nose)
  dy=5*nose-3*brow-3*jaw
  # Broaden the lip and turn it up where the canine passes through.
  socket=bell(a-15*scale,8)*bell(y-lipY+6,7)*front
  dy+=2.2*socket
  dz=10*nose-9*brow-4*cheek-12*jaw-12-5*socket
 # Draw the old ears in under the new rim. Pull loose ponytails
 # and buns in to the line of the skull under a braid or shaved poll.
 if people!='dwarf':
  ear=ramp(a,61,83)*bell(y+6,29)*bell(z-89,34)
  dx-=side*ear*10
 if people!='elf':
  c=np.stack([x+dx,y+dy-9,z+dz-(54 if people=='orc' else 72)],1)
  r=np.maximum(1,np.linalg.norm(c/[81,99 if people=='orc' else 142,103],axis=1))
  cut=.78*ramp(z,116,151)*ramp(r,1,1.16)
  dx-=c[:,0]*(1-1/r)*cut;dz-=c[:,2]*(1-1/r)*cut;dy-=c[:,1]*(1-1/r)*cut
 # Meet the original sleeve below the jaw. The eye and the lid move together.
 change=ramp(y,-(62 if child else 92),-44)
 if people=='elf' and not child:
  change=np.maximum(change,ramp(y,-126,-90)*front)
 if people!='elf' and not child:
  tail=.89*ramp(z,146,165)*ramp(y,-38,-80)
  dz-=tail*(z+dz-93);dy-=tail*(y+dy+46)
  change=np.maximum(change,tail)
 out=p+np.stack([dx,dy,dz],1)*change[:,None]*(.00069 if child else .001)
 if people=='orc' and not child:
  # Retract the bob onto the skull. Taper into a cylinder at the neck.
  c=np.stack([x,y-7*scale,z-70*scale],1)/scale
  r=np.maximum(.5,np.linalg.norm(c/[73,96,94],axis=1))
  skull=c/r[:,None]+[0,7,60]
  f=ramp(-y,32,81)
  neck=c*(57/np.maximum(1,np.hypot(c[:,0],c[:,2])))[:,None]+[0,0,69]
  neck[:,1]=y/scale
  skull+=(neck-skull)*f[:,None]
  # At the nape retract only the overhang. Keep the underside of the
  # head above the sleeve that descends to the neck ring.
  tucked=mid+skull*(.001*scale)
  tucked[:,1]=np.maximum(tucked[:,1],out[:,1]-.013)
  out+=(tucked-out)*poll(x,y,z)[:,None]
 return out

def paintPeople(pic,places,people,skin,shade,index,lipY):
 # Work in the coordinates of the sitter, across the islands of the photograph.
 S=pic.shape[0];face=pic[:,:S];rgb=face[:,:,:3].astype(float)
 x,y,z=places.transpose(2,0,1)*1000;a=abs(x)
 bell=lambda v,w:np.exp(-(v/w)**2)
 front=ramp(z,44,10)
 lids=bell(a-30,21)*bell(y-3,10)*front
 cheeks=bell(a-42,22)*bell(y+25,16)*front
 if people=='orc':
  # Keep the value and the pores of the photograph. Thinner skin has
  # some blood in it even here, most of all at the lips and the ear.
  v=rgb@[.299,.587,.114];l=v/np.mean(skin)
  pigment=np.array([[126,132,104],[114,125,111],[136,138,111],[109,122,117],[143,141,110],[118,127,102]])[index%6]
  eye=bell(a-30,13)*bell(y,5)*front
  lip=bell(x,28)*bell(y-lipY+1,10)*front
  flush=lip+.32*cheeks+.52*bell(a-78,10)*bell(y,26)
  rgb=(pigment+flush[...,None]*[13,-14,-6])*np.clip(l,.07,1.85)[...,None]
  rgb+=eye[...,None]*[16,4,-1]
  # The temples have only a few days of growth below the tied locks.
  nape=ramp(z,24,59)*ramp(-y,25,53)*ramp(y,-128,-95)
  side=ramp(a,35,55)*ramp(z,-13,10)
  cap=np.maximum.reduce([poll(x,y,z),nape,side])
  grain=np.random.default_rng(4).normal(0,6,x.shape)
  stubble=ramp(y+.29*z,-37,36)
  ridge=ramp(y,33,55)*ramp(a,59,35)
  paint=(.95-stubble*.29-ridge*.47+.025*np.sin(x*2+.3*z))[...,None]*pigment
  rgb+=(paint+grain[...,None]-rgb)*cap[...,None]
  roots=bell(a-15,6)*bell(y-lipY+5,5)*front
  rgb+=roots[...,None]*[1,-18,-12]
  # A pale raised seam with one dark bank, interrupted at the eye.
  g=(x*(-1 if index%2 else 1)-37-y*(.25+.06*index)+np.sin(y*.43)*.26)
  seam=bell(y+10,29)*front*ramp(abs(y),4,9)
  rgb+=((bell(g,.95)*32-bell(g-1.4,1.1)*24)*seam)[...,None]
  face[:,:,3]=255*(1-ridge)
 elif people=='elf':
  if shade is not None:
   # Shave the photographed stubble as well. Leave the lip, the
   # shadow of the nose and the long shading of the jaw in place.
   edge=ramp(-y,24,48)*ramp(a,70,48)*ramp(z,72,27)
   mouth=ramp(abs(y-lipY),6,13)*ramp(-y,39,48)
   mask=edge*np.maximum(mouth,ramp(a,19,30))
   light=nd.gaussian_filter(rgb.mean(2),8)/np.mean(skin)
   smooth=np.asarray(skin)*(.46+.54*light[...,None])
   rgb+=(smooth-rgb)*mask[...,None]*.89
  # Pluck the lower edge of the brow, keep its upward sweep.
  arch=bell(a-31,19)*bell(y-13-.14*(a-31),4)*front
  rgb+=arch[...,None]*(skin-rgb)*.52
  rgb=.74*rgb+.26*nd.gaussian_filter(rgb,(2,2,0))
  rgb+=(.065*bell(y+15,9)-.09*bell(y+38,12))[...,None]*bell(a-46,18)[...,None]*front[...,None]*rgb
  rgb=rgb*[.99,1.01,1.045]+cheeks[...,None]*[5,-3,-3]
 else:
  rgb=rgb*[1.02,.97,.94]+cheeks[...,None]*[6,-6,-4]
  if shade is not None:
   # Blend the whiskers into the beard at the jaw and under the nose.
   stache=bell(y+52+.018*x*x,7)*ramp(a,35,20)*front
   jaw=ramp(a,17,34)*ramp(-y+.9*(a-50),27,52)*ramp(z,84,52)*ramp(a,80,70)
   k=np.maximum(stache,jaw)*.85
   bristle=np.random.default_rng(39).normal(0,.1,x.shape)+.065*np.sin(x*1.9+y*.68)
   rgb=rgb*(1-k[...,None])+np.asarray(shade)*(k*(.84+bristle))[...,None]
 face[:,:,:3]=np.clip(rgb*(1-lids[...,None]*.19),0,255)
 return pigment if people=='orc' else np.asarray(skin)

# Five narrow swatches tucked beside the loose locks. Grain runs along
# a strand, round a ferrule and from root to tip on worn ivory.
def swatches(pic,skin,hair,lip):
 n=pic.shape[0];rng=np.random.default_rng(57)
 v,u=np.mgrid[0:n,0:n//2].astype(float)
 u/=n//2;v/=n
 x=(u+.014*np.sin(11*v+5*u)+.026*np.sin(v*4))*n
 strand=.21*np.sin(x*1.63)+.13*np.sin(x*.33)+.18*np.sin(x*.69)+.15*np.sin(x*2.27+np.sin(x*.27))+rng.normal(0,.065,x.shape)
 for i,c in enumerate([hair,hair*.74,[167,115,59],[201,176,124],skin]):
  a=i*n//5;b=(i+1)*n//5;t=v[a:b]*5-i
  k=1+strand[a:b]*(1 if i<2 else .19)
  if i==2:k+=.46*np.cos(t*21)-.4*(np.cos(t*21)<-.7)+.12*np.sin(u[a:b]*75)
  if i==3:k*=.36+.7*ramp(t,.09,.77)+.045*np.sin(59*t+2*np.sin(9*u[a:b]))
  if i<2:k*=.85+.32*np.sin(t*np.pi)
  if i==4:k=.68+.30*ramp(t,.12,.41)+rng.normal(0,.044,k.shape)
  if i==4:
   # Blood under the helix, and a dark crease round the tooth.
   c=c*[.87,.81,.77] if lip else c*[.93,.88,.86]
   c=np.where((u[a:b]>.56)[...,None],skin*[.96,.84,.87],c)
  pic[a:b,n+n//2:,:3]=np.clip(k[...,None]*c,0,255)
 pic[:,n+n//2:,3]=255
 # A rough fringe of tapering locks, in the unused end of the hair strip.
 rows=n*2//5;t=(v[:rows]*5)%1
 edge=abs(u[:rows]-.852)*7.6+.27*t**2
 fibre=nd.gaussian_filter(strand[:rows],(.5,1.3))
 pic[:rows,n+n//2:,3]=np.where(u[:rows]<.69,255,np.clip((.90-edge+fibre*.88)*580,0,255))

def details(people,sex,index,p,a,mid,mouth,scale):
 # Sweep rings along a centre line. Each row gives centre, radius and
 # depth. Keep the same seam on every ring so that a strand never turns
 # across the grain. Distances here are millimetres from the eyes.
 P=[];N=[];U=[];parent=[];opened=[];kind=[];tris=[[],[],[]]
 def sweep(rows,colour,anchor,sides=8,twist=0,move=None,axis=(1,0,0)):
  base=len(P);count=len(rows);A=np.array(rows);tangent=np.gradient(A[:,:3],axis=0)
  unit=lambda v:v/max(np.linalg.norm(v),1e-6)
  for j,(x,y,z,w,h) in enumerate(rows):
   t=j/(count-1);d=unit(tangent[j]);f=unit(np.cross(d,axis));r=np.cross(f,d)
   for i in range(sides+1):
    u=i/sides;ang=u*2*np.pi;v=np.cos(ang)*r;b=np.sin(ang)*f
    k=1+.13*np.sin(3*ang+j*2.2)*twist
    P.append(mid+([x,y,z]+k*(v*w+b*h))*.001*scale)
    N.append(unit(v*h+b*w));parent.append(anchor)
    if colour==6:U.append([.93+.008*u,.882-.037*t])
    elif colour>=4:
     U.append([.775+.008*u,(.859 if colour==4 else .826)+.009*t])
     # At the attachment the rim shares the normal of the temple.
     N[-1]=unit(N[-1]+(np.array([np.sign(x),0,-.28])-N[-1])*ramp(t,.49,.08))
    else:U.append([.757+(.159 if colour<2 else .015)*u,(colour+.04+.92*t)/5])
    opened.append([0,0,0] if move is None else move);kind.append(1 if colour<2 else 0)
  for l in range(3):
   # At a distance the lip covers the socket. Keep the silhouette of
   # the small teeth, which go through the lip if a ring is skipped.
   if l and colour==6:continue
   fine=not l or colour==3 or colour==4 and sides==6 and l==2
   row=list(range(0,count-1,1 if fine else 5 if l==2 and count>10 else l+1))+[count-1]
   for j,k in zip(row,row[1:]):
    for i in range(0,sides,1 if fine else 2):
     b=base+j*(sides+1)+i;e=base+k*(sides+1)+i;step=1 if fine else 2
     tris[l].extend([[b,b+step,e],[e,b+step,e+step]])
 xyz=(p-mid)*1000/scale;skin=a['kind']==0
 def at(v):return np.argmin(np.linalg.norm(xyz-v,axis=1)+999*(~skin))
 m=(mouth-mid)*1000/scale
 if people!='dwarf':
  for side in (-1,1):
   elf=people=='elf';b=10 if elf else 0;f=0 if elf else -12
   root=at([side*78,b,85+f])
   # A folded concha, with the helix swept up and well behind it.
   pts=[[55,-28,70,9,10],[65,-20,79,16,12],[74,-11,88,20,10],[84,4,99,17,8],[94,17,113,11,5],[104,30,129,5,3],[108,36,136,.3,.3]]
   line=[[side*(x if elf else 66+(x-66)*.77),b+(y if elf else y*.75),z+f if elf else 66+(z-72)*.64,w,h] for x,y,z,w,h in pts]
   sweep(line,4,root,axis=(0,1,0))
   sweep([[x,y+w*.22,z-h*.86,w*.48,h*.28] for x,y,z,w,h in line],5,root,axis=(0,1,0))
   sweep([[x,y+w*.67,z-h*.65,w*.2,h*.48] for x,y,z,w,h in line],4,root,6,axis=(0,1,0))
 if sex!='c' and people=='orc':
  T=a['t0'].reshape(-1,3)
  A,B,C=xyz[T[skin[T].all(1)]].transpose(1,0,2)
  B=B-A;C=C-A
  det=B[:,0]*C[:,1]-B[:,1]*C[:,0]
  det[abs(det)<1e-7]=np.nan
  for s in (-1,1):
   # Start inside the lower lip. The socket and enamel travel with
   # the same jaw vertex when the mouth opens.
   x=15+.64*(index%3)+.55*s
   v=at([s*x,m[1]-6,m[2]-10])
   # The corner landmark is well behind the outer surface. Cast onto
   # the lips themselves so even a heavy upper lip clears the point.
   def surface(h):
    X,Y=s*x-A[:,0],m[1]+h-A[:,1]
    u=(X*C[:,1]-Y*C[:,0])/det;w=(Y*B[:,0]-X*B[:,1])/det
    front=(u>=0)&(w>=0)&(u+w<=1)
    return (A[:,2]+B[:,2]*u+C[:,2]*w)[front].min(initial=xyz[v,2])
   z=surface(-4);tip=min(surface(3),surface(7),surface(12),z-1)-3
   d=(24+index%3*2 if sex=='m' else 19+index%3*1.5)+s*(1.3 if index%2 else -1.6)
   move=a['open'].reshape(-1,3)[v]
   def tooth(rows,colour):
    sweep([[s*(x+u),m[1]+h,z+off+(tip-z)*ramp(h,-5,6),r,r*.83] for u,h,off,r in rows],colour,v,8,move=move)
   tooth([(-1,-6,14,5),(0,-3,9,6.3),(0,-1,7,5.7),(0,0,5.2,4.9),(0,-2,6,4)],6)
   tooth([(0,-5,9,4.6),(0,-2,4,4.9),(.4,1,1.8,4.45),(1,d*.26,0,3.6),(1.5,d*.53,-1,2.4),(.5,d*.73,.1,1.1),(.3,d*.74,.2,.44)],3)
  knot=at([0,90,101]);z=76+index%3*7
  # Seven cornrows follow the curve of the shaved skull to the tie.
  for i in range(-3,4):
   rows=[]
   for j in range(12):
    t=j/11;arc=.43+abs(i)*.025+1.48*t
    x=i*((14+index%3)-12*t**3)
    r=np.sqrt(1-(x/72)**2)
    w=(6.9+1.35*np.sin(j*2.5+i))*ramp(j,-.7,2)
    rows.append([x+np.sin(j*2.6+i)*1.45,7+r*93*np.sin(arc),60-r*91*np.cos(arc),w,w*1.2])
   sweep(rows,i%2,knot,6,1)
   if abs(i)==3-index%2 or i==0 and index%3!=2:
    sweep([[x,y,z,7.9,9.2] for x,y,z,_,_ in rows[4:6]],2,knot)
  height=5*(index%4-2)
  sweep([[0,73,z,28,31],[0,97,z,23,23],[0,111,z,14,16],[0,118,z+6,25,26],[1,134+height*.5,z+8,25,24],[2,145+height,z+6,11,12],[0,146+height,z+5,.2,.2]],0,knot,12,1)
  sweep([[0,y,z,r,r] for y,r in [(101,18),(104,21),(110,20),(114,17)]],2,knot,12)
  if sex=='w':
   for s in [-1,1]:
    rows=[[s*x,y,q,7,7] for x,y,q in [(16,98,90),(31,77,102),(46,53,110),(55,30,116),(63,2,107),(64,-28,98),(64,-56,90),(64,-79,79),(65,-96,73)]]
    for phase in (0,np.pi):
     braid=[]
     for j,(x,y,q,w,_) in enumerate(rows):
      angle=phase+j*2.1
      braid.append([x+s*3*np.sin(angle),y,q+4*np.cos(angle),w*.78,w*.79])
     sweep(braid,1,knot,6,1)
    sweep([[s*65,y,76,r,r] for y,r in [(-84,8),(-87,9),(-94,8)]],2,knot)
    sweep([[s*65,y,72,r,r] for y,r in [(-92,6),(-100,9),(-119,.3)]],0,knot,6,1)
 if sex!='c' and people=='dwarf':
  def plait(rows,anchor):
   # Three locks crossing alternately over and under one another.
   for i in range(3):
    path=[]
    for j,(x,y,z,r) in enumerate(rows):
     angle=j*1.08+2*np.pi*i/3
     path.append([x+.56*r*np.sin(angle),y,z+.4*r*np.sin(angle*2),r*.53,r*.58])
    sweep(path,i%2,anchor,6,.35)
   x,y,z,r=rows[-1]
   sweep([[x,y-q,z,r*k,r*k] for q,k in [(0,1.1),(2,1.19),(9,1.18),(12,.99)]],2,anchor)
   sweep([[x,y-q,z,r*k,r*k] for q,k in [(10,.78),(21,1.13),(29,.82),(40,.06)]],0,anchor,8,1)
  def fringe(rows,anchor):
   # Lay the thin locks just over the solid core. Fade both edges and
   # the tip on the photograph, using the existing cutout hair material.
   first=len(P)
   for j,(x,y,z,w) in enumerate(rows):
    for s in [-1,1]:
     P.append(mid+np.array([x+s*w,y,z])*.001*scale)
     N.append([s*.28,-.1,-.95]);parent.append(anchor)
     U.append([.963+s*.029,(.05+.89*j/(len(rows)-1))/5])
     opened.append([0,0,0]);kind.append(1)
    if j:
     b=first+(j-1)*2
     tris[0].extend([[b,b+1,b+2],[b+2,b+1,b+3]])
  if sex=='m':
   v=at([0,m[1]-23,m[2]-5]);z=xyz[v,2];y=m[1]
   fall=.79+.105*(index%4);wide=.93+.065*(index%3)
   for s in (-1,1):
    sweep([[s*x,y+h,z+d,r,r*.6] for x,h,d,r in [(0,11,0,7),(12,8,-3,10),(25,3,-2,11),(35,-7,0,11),(41,-24,-4,8),(43,-43,-9,1)]],0,v,8,1,axis=(0,0,1))
    sweep([[s*x,y+(h if h>0 else h*fall),z+d,r*wide,r*.82] for x,h,d,r in [(61,37,74,16),(65,10,52,20),(56,-12,28,24),(45,-41,12,24),(34,-70,0,18),(27,-116,-18,5)]],1,v,10,1)
    for i in range(8):
     f=i/7
     fringe([[s*(x+f*w+2*np.sin(j+i)),y+h*fall*(1+.16*np.sin(i*2+index)),z+d+f*8+2*np.sin(i),r*wide] for j,(x,w,h,d,r) in enumerate([(42,21,26,34,4),(35,37,-5,6,12),(26,43,-32,-11,14),(24,40,-64,-16,11),(22,38,-93,-21,9),(14,39,-124,-23,1)])],v)
    for i in range(5):
     fringe([[s*(x+i*1.4),y+h-1.8*i,z+d-i,7] for x,h,d in [(-1,11,-8),(15,11,-10),(29,7,-10),(38,-7,-7),(38,-28,-13)]],v)
    plait([[s*(53-j*(1.65+.18*(index%3))),y-25-9*j*fall,z+3-2*j,(13-j*.52)*wide] for j in range(14)],v)
   length=14+index%4*2
   sweep([[0,y-h*fall,z+d,r*wide,r*.49] for h,d,r in [(9,7,18),(22,0,36),(49,0,53),(69,-2,51),(98,-9,36),(126,-18,16)]],0,v,12,1)
   for i in range(-5,6):
    fringe([[i*w+3*np.sin(i*2+j),y-h*fall,z+d+abs(i)*1.4,r*wide] for j,(w,h,d,r) in enumerate([(3,11,-8,3),(6,24,-23,9),(8,46,-34,11),(7,65,-35,10),(5,88,-30,7),(3,110+12*np.cos(i),-27,2)])],v)
   plait([[0,y-61*fall-j*8,z-27-j*.95,(25-j*1.16)*wide] for j in range(length)],v)
  else:
   for s in (-1,1):
    if index%2==0:
     v=at([s*59,-41,28])
     sweep([[s*x,y,z,r,r] for x,y,z,r in [(65,1,55,5),(70,-14,50,9),(68,-28,35,10),(62,-45,25,11),(56,-62,15,8)]],1,v,8,1)
     plait([[s*(62-j*1.25),-43-j*6,24-j*2,9-j*.27] for j in range(11)],v)
    v=at([s*55,0,132])
    plait([[s*(46+33*ramp(j,0,6)+14*ramp(j,7,15)),15-j*14,124-148*ramp(j,2,14)-j*.93,24-j*.46] for j in range(22)],v)
 idx=np.asarray(parent)
 lean=np.zeros(len(P),np.uint8)
 if people=='dwarf':
  # The tips lag a turn of the head. Rings follow the same locks.
  lean=(ramp(mid[1]-np.array(P)[:,1],.108,.255)*61).round().astype(np.uint8)
 return dict(lean=lean,p=np.asarray(P),n=np.asarray(N),uv=np.asarray(U),kind=np.asarray(kind,np.uint8),on=a['on'].reshape(-1,3)[idx],w=a['w'].reshape(-1,3)[idx],open=np.asarray(opened,np.int8)),tris

# Longitudinal sections, in millimetres from the bridge of the nose.
# Each entry gives depth, half breadth, floor of the palate and crown.
wardens={
 'vesk':[(-154,3,-45,-42),(-150,29,-48,-19),(-137,51,-46,-4),(-109,64,-44,3),(-85,69,-43,12),(-62,78,-45,29),(-31,91,-51,46),(1,99,-59,53),(44,103,-87,57),(81,94,-104,51),(132,68,-97,26),(168,34,-78,-7),(180,1,-43,-42)],
 'gral':[(-211,1,-54,-53),(-195,43,-51,-39),(-161,76,-49,-20),(-116,91,-48,-1),(-82,95,-49,12),(-47,103,-51,30),(5,119,-64,51),(58,130,-93,66),(111,117,-113,60),(163,84,-104,37),(198,36,-76,-9),(208,1,-50,-49)],
 'krell':[(-89,3,-24,-22),(-74,41,-49,13),(-53,60,-58,33),(-33,72,-67,55),(-8,84,-80,74),(34,97,-97,87),(81,99,-111,88),(122,82,-98,72),(157,53,-80,46),(181,1,-33,-32)]}
plumage={
 'vesk':[(92,104,61),(105,87,55),(70,96,77),(118,110,66),(96,109,60),(91,101,78),(132,94,60)],
 'gral':[(79,88,90),(71,89,67),(81,108,116),(100,98,74),(78,96,99),(72,78,83),(99,107,104)],
 'krell':[(133,92,55),(38,43,55),(181,154,113),(51,52,63),(99,73,60),(69,66,63),(170,155,118)]}

def hide(people,index):
 # The left half wraps from the crown to the throat. The
 # other half holds the wet eye, horn, keratin and the dark mouth.
 rng=np.random.default_rng(318+index)
 bird=people=='krell';fish=people=='gral'
 tone=np.array(plumage[people][index])
 y,x=np.mgrid[:1024,:1024].astype('f')
 noise=lambda n:nd.zoom(rng.normal(size=(n,n)).astype('f'),1024/n,order=1)
 stain=noise(12)*.11+noise(45)*.095+noise(150)*.064+noise(512)*.07
 X=x+1.5*noise(128)+10*noise(16);Y=y+1.2*noise(128)+11*noise(16)+31*np.sin(.012*x+.004*y)
 if bird:
  # Stagger the shafts and run the barbs backwards from them.
  r=(Y-X*.29)/41;d=(r+.5)%1-.5
  t=(X/95+np.floor(r+.5)*.47-.8*d*d)%1
  edge=np.exp(-t*12)
  ridge=np.cos(2*np.pi*(t*22-abs(d)*13))
  height=.9*t-.24*abs(d)+.074*ridge+.23*np.exp(-d*d*1500)
  shade=.86+.26*t+.075*ridge-.33*edge
 else:
  # Place small scales around the eye and the gape. Broad, uneven
  # plates over the crown break into smaller ones towards the nose.
  from scipy.spatial import cKDTree
  seeds=rng.uniform(-46,1070,(16000,2))
  a,b=seeds.T
  fine=np.maximum(np.exp(-((a-356)/134)**2-((b-371)/95)**2),ramp(b,415,494)*ramp(b,610,547))
  large=np.maximum(ramp(b,290,104),ramp(b,632,792))
  size=(19+24*large-10*fine)*(.63+.37*ramp(a,15,330))
  points=seeds[rng.random(len(a))<(7/size)**2]
  # The distance to the next cell makes a narrow crevice and a
  # polished raised rim, even where the rows change direction.
  dist,near=cKDTree(points).query(np.stack([X*.86,Y*.98],2),2)
  edge=dist[:,:,1]-dist[:,:,0]
  centre=near[:,:,0]
  slope=(Y-points[centre,1])/(dist[:,:,0]+edge+3)
  height=ramp(edge,0,5)*(.8+.21*slope)+.21*np.exp(-((edge-5)/2.3)**2)
  pattern=rng.uniform(.86,1.14,len(points))[centre]
  shade=(.58+.43*height+.14*slope)*pattern+noise(55)*.058
  shade+=(.49 if fish else .25)*ramp(noise(42),.67,1.39)
  if index>=5:
   wrinkle=np.sin(Y*.33+noise(33)+np.sin(X*.045))*ramp(Y,190,332)*ramp(Y,701,480)
   height+=.24*wrinkle;shade+=.12*wrinkle
 base=tone[None,None,:]*(1-.26*ramp(510-y,0,150)[:,:,None])
 pale=np.array([188,166,120] if not fish else [183,176,149])
 throat=ramp(y+stain*46,536 if bird else 481,765 if bird else 666)[:,:,None]*(.3 if bird else .84)
 colour=(base*(1-throat)+pale*throat)*(shade+stain)[:,:,None]
 if index in (1,5,6):
  # Old wounds take the colour out of the ridges and interrupt
  # the scale pattern. Both ends taper under intact skin.
  span=ramp(y,60,154)*ramp(y,381,252)
  cut=abs(x-(188 if index==6 else 412)+.31*y+6*noise(23))
  healed=ramp(cut,11*span+.01,0)*span
  colour=colour*(1-healed[:,:,None])+healed[:,:,None]*[150,119,89]
  height+=healed*(1-1.7*ramp(cut,4,0))
 swatch=colour.copy()
 for j,c in enumerate(([27,19,15],[193,159,95] if not bird else [206,142,60],[77,55,33],tone*.55,tone*1.54,[210,197,151],[40,36,34],tone)):
  sl=slice(j*128,(j+1)*128)
  swatch[sl]=(1+stain[sl,:,None]+.075*np.sin(Y[sl,:,None]*.8))*np.asarray(c)
 if bird:
  # On each neck feather the barbs run away from a sunlit shaft.
  u=(x[:,856:]-940)/18;v=(y[:,856:]/1024-.24)*4
  f=v-.18*abs(u)+.003*noise(192)[:,856:]
  barbs=np.sin(498*f)+.57*np.cos(743*f)
  shade=.57+.59*v+.11*barbs+.34*np.exp(-u*u*440)+stain[:,856:]*.65
  swatch[:,856:]=shade[:,:,None]*tone
 else:
  swatch[16:112,:145]=np.array([48,30,23])*(1+stain[16:112,:145,None])
 # Striations in the iris, seen through a single curved cornea.
 X=(x-512)/320;Y=(y-512)/320
 r=np.hypot(X,Y);a=np.arctan2(Y,X)
 iris=(1-ramp(r,.76,.94))*ramp(r,.33,.4)*(.9+.2*np.sin(91*a+3*r)+.1*np.cos(72*a)+stain)
 eye=[14,10,8]+iris[:,:,None]*[181,116,34]
 swatch[:,192:832]=eye[:,192:832]
 rgb=np.hstack([colour,swatch]).clip(0,255).astype(np.uint8)
 v,u=np.gradient(nd.gaussian_filter(height+stain*.42,1)[::2,::2])
 normal=np.full((512,1024,4),128,np.uint8)
 normal[:,:512,:3]=(128-u[:,:,None]*94).clip(1,254)
 normal[:,:512,3]=(128-v*94).clip(1,254)
 return np.dstack([rgb,np.full(rgb.shape[:2],255,np.uint8)]),normal,tone

def warden(people,index):
 bird=people=='krell';fish=people=='gral';raven=bird and index%2
 P=[];U=[];K=[];T=[];B=[];O=[];small=[]
 # Unroll each side of the skull. Measure along each rib, including
 # its flat top, and along the outline where the snout rounds off.
 profile=np.array(wardens[people],float)
 z0,r0,lo0,hi0=profile.T
 length=np.r_[0,np.cumsum(np.hypot(np.diff(z0),np.diff(r0)))]
 def wrap(x,y,z,theta=None):
  q=np.interp(z,z0,length)/length[-1]
  r,lo,hi=(np.interp(z,z0,t) for t in (r0,lo0,hi0))
  if theta is None:
   v=(2*y-hi-lo)/(hi-lo)
   theta=np.arctan2(abs(x)/r,np.sign(v)*abs(v)**(1/.63))
  # Width along a half ellipse, with the lips below the equator.
  t=abs(theta);h=(hi-lo)/2
  arc=.5*(r+h)*t+.25*(r-h)*np.sin(2*t)
  row=38+arc*(2.69 if fish else 3.44)+t*39
  return (.016+.468*q,min(.966,row/1024))
 def surface(n,rows,place,reverse=False,fine=False):
  base=len(P)
  for j,row in enumerate(rows):
   for i in range(n+1):
    p,paint,motion=place(i/n,row)
    x,y,z=p
    uv=[(z+237)/932,.5-y/380] if paint is None else [.545,(paint+.5)/8] if np.isscalar(paint) else paint
    if paint is None and not bird:uv=wrap(x,y,z)
    P.append(p);U.append(uv);K.append(2 if type(paint)==list else 0);small.append(fine)
    O.append([0,-motion,motion*.24] if np.isscalar(motion) else [0]*3)
    B.append(motion if not np.isscalar(motion) else [0]*3)
    if i*j:
     b=base+j*(n+1)+i;a=b-n-1
     for t in [[a-1,a,b],[a-1,b,b-1]]:T.append(t[::-1] if reverse else t)
 def shell(profile,paint=None,jaw=False,power=.82,n=32):
  def point(u,h):
   z,r,lo,hi=h;a=np.pi*(u*2-1)
   x=r*np.sin(a);v=np.cos(a)
   y=(hi+lo+(hi-lo)*np.sign(v)*abs(v)**power)/2
   if not bird and paint is None and not jaw:y+=3*np.sin(5*a)**2*ramp(v,0,1)
   if not bird:
    y+=6*np.sin((z+112)*.027)*ramp(-y,13,41)*ramp(z,23,-25)
    if paint==0:x*=.945
   colour=paint
   if not bird and paint is None:
    if jaw:colour=(wrap(x,y,z)[0],.533+.148*abs(a)/np.pi)
    else:colour=wrap(x,y,z,a)
   return [x,y,z],colour,(min(1,max(0,(42-z)/190))*39 if jaw else 0)
  surface(n,profile,point,True)
 def cord(path,paint,n=8,jaw=False):
  # A tapered tube with its rings perpendicular to the centre line.
  A=np.array(path,float);D=np.gradient(A[:,:3],axis=0)
  unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-8)
  L=unit(np.cross(D,[1,0,0] if abs(D[:,0]).mean()<abs(D[:,2]).mean()+abs(D[:,1]).mean() else [0,0,1]));H=unit(np.cross(D,L))
  def point(u,i):
   a=np.pi*2*u;p=A[i,:3]+A[i,3]*(L[i]*np.cos(a)+H[i]*np.sin(a))
   return p,paint,min(1,max(0,(42-p[2])/190))*39 if jaw else 0
  surface(n,range(len(path)),point,fine=A[:,3].max()<=3.1)
 shell(wardens[people],power=.63 if not bird else .93)
 if bird:
  bill=6 if raven else 1
  shell([(-173 if raven else -166,1,-46 if raven else -57,-44 if raven else -55),(-162,5,-42,-32),(-153,13,-36,-12),(-134,22,-31,5),(-102,33,-33,17),(-74,42,-34,19),(-50,50,-34,8),(-22,29,-32,-10)],bill,power=.59)
  shell([(-151,2,-35,-32),(-126,20,-47,-32),(-90,34,-58,-32),(-56,43,-61,-32),(-27,31,-53,-31)],6,True)
  shell([(-154,4,-37,-32),(-120,23,-36,-27),(-82,39,-38,-28),(-49,45,-42,-28)],0)
  ex,ey,ez=62,11,-47
 else:
  tip=-187 if fish else -147;wide=1.24 if fish else 1
  shell([(tip,4,-52,-50),(tip+12,39,-66,-47),(-111,57*wide,-80,-43),(-76,66*wide,-85,-43),(-32,78*wide,-94,-48),(4,84*wide,-98,-46),(53,71,-97,-50),(86,32,-75,-51)],None,True,.63)
  shell([(tip-1,8,-54,-49),(tip+12,44,-57,-46),(-110,62*wide,-59,-41),(-72,72*wide,-61,-42),(-26,84*wide,-64,-40),(20,78,-72,-43)],6)
  ex,ey,ez=(102,-3,-53) if fish else (79,0,-61)
 for s in [-1,1]:
  # The iris is painted in its own plane, angled out towards the
  # temple. The lids travel over that dome as the eyes close.
  at=np.array([ex*s,ey,ez]);out=np.array([.8*s,0,-.6]);along=np.array([.6*s,0,.8]);up=np.array([0,1,0])
  def eye(u,r):
   a=2*np.pi*u;X=r*np.cos(a);Y=r*np.sin(a)
   return at+along*X*16+up*Y*15+out*(7-9*r*r),[.75+X*.155,.5+Y*.312],0
  surface(24,[0,.4,.68,.87,1],eye,s>0)
  for high in [-1,1]:
   def lid(u,r):
    x=np.cos(np.pi*u);h=np.sin(np.pi*u)
    y=h*high*((6 if index>=5 else 9) if high>0 else 8)+x*2
    p=at+along*x*(16+r*17)+up*(y+high*h*r*17)+out*(6-19*r*r+4*h*r+2*np.exp(-((r-.13)/.085)**2))
    return p,None,(-up*(y-x*2)+out*3)*max(0,1-r*1.5)
   surface(18,[0,.09,.22,.52,.8,1],lid,s*high<0)
  if bird:
   cord([(s*25,10,-86,3),(s*48,25,-74,9),(s*70,33,-44,12),(s*88,29,-7,12),(s*97,13,39,1)],None)
   cord([(s*27,3,-115,1),(s*29,4,-105,4),(s*34,6,-92,.5)],0)
   # Overlapping curved vanes tuck under the cheek and turn down
   # over the crop. Each thinner outer course covers the quills.
   for row in range(3):
    for j in range(9):
     a=(j+.41+.43*(row%2))*.213
     side=np.array([s*np.sin(a),0,-np.cos(a)])
     tangent=np.array([s*np.cos(a),0,np.sin(a)])
     def feather(u,t):
      w=u*2-1
      width=(13+np.cos(j*17)*2)*(1-.98*t**3)
      radius=64+row*5+30*t-8*t*t+4*np.sin(t*np.pi)-3*w*w
      p=side*radius+tangent*(width*w+9*t)+[0,-58+row*24-t*(85-12*row+13*np.sin(17*j+7*row)+24*(index>=5)),13+11*t]
      return p,(.959+.009*w,.24-.0014*p[1]),0
     surface(4,[0,.34,.68,.91,1],feather,s<0)
  elif fish:
   # The lateral row of bony shields leads from the eye to the
   # operculum. The lip of each gill casts a thin, recessed slit.
   for j in range(6):
    x=98+27*np.sin(.47*j);z=-48+j*33;y=13+24*np.sin(.57*j)
    cord([(s*(x-13),y,z-15,2),(s*x,y,z,9),(s*(x+3),y-5,z+27,1)],None)
   for j in range(3):
    z=10+32*j
    cord([(s*(119+j*5),-4,z+6,2),(s*(125+4*j),-29,z+12,3),(s*(114+3*j),-65,z-2,1)],3)
    cord([(s*(81+j*3),43,z,1),(s*(114+6*j),14,z+6,6),(s*(122+5*j),-19,z+7,7),(s*(116+3*j),-59,z,3),(s*83,-88,z-28,1)],None)
   for j in range(2):
    x=s*(30+j*31);z=-184+j*25
    cord([(x,-46,z,5),(x+s*4,-71,z-5,4),(x+s*5,-102,z,3),(x+s*7,-138+j*24,z+14,1)],5,8,True)
  else:
   cord([(s*34,-4,-138,2),(s*54,5,-101,8),(s*77,16,-81,8),(s*88,23,-39,13),(s*98,17,-2,9),(s*103,-8,44,1)],None)
   cord([(s*28,-13,-147,2),(s*32,-11,-144,5),(s*40,-10,-138,1)],0)
   for j in range(3):
    cord([(s*92,-15,10+j*28,2),(s*102,-36,30+j*23,6),(s*93,-67,45+j*25,5),(s*71,-101,53+j*23,.5)],None)
 if not bird:
  # Continue the neck inside the back of the skull. The lower end
  # overlaps the donor weld even at the full reach of a nod.
  def throat(u,t):
   a=2*np.pi*u
   r=(53+16*t) if fish else 36+18*t
   y=-116+112*t if fish else -166+170*t
   z=(145-77*t**2 if fish else 146-94*t**3)-r*1.24*np.cos(a)
   return [r*np.sin(a),y,z],(.277+.115*(z-120)/100,.68-.12*t),0
  surface(20,[0,.25,.52,.76,1],throat,True)
  # The thin vermilion follows the cut of the lower jaw.
  for s in [-1,1]:
   cord([(s*2,-54,tip,2),(s*38,-53,tip+12,3),(s*57*wide,-53,-111,3),(s*66*wide,-54,-76,3),(s*79*wide,-60,-32,2),(s*82*wide,-65,1,.4)],0,8,True)
 if index in (1,5,6):
  sign=-1 if index==5 else 1
  for side in (-1,1):
   path=[]
   for j in range(7):
    v=side*(10+j*3.3);d=10-j*1.35
    path.append((sign*(ex+.8*d+.27*v),ey+v,ez-.6*d+.36*v,.35 if j==6 else 1.34))
   cord(path,4,6)
 if fish:
  for j in range(8):
   z=-37+j*26;y=28+36*np.sin(j*.37);h=20+(48 if index%2 else 12)*np.sin(j*.43)
   cord([(0,y-13,z,13),(0,y+6,z+8,11),(0,y+h,z+42,1)],4 if index%2 else None)
 return np.array(P),np.array(T),np.array(U),np.array(K,np.uint8),np.array(O),np.array(B),[ex,ey,ez],np.flatnonzero(small)
