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
