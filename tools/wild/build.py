#!/usr/bin/env python3
"""Turn generated animals and statues into something the game can move.

 build.py <work dir> <gltfpack> <models dir> [name,name]

An animal is turned to face forward, rebuilt as a small mesh with its picture
painted back on, and given a skeleton from the joints listed in beasts.py. Its
feet are found from the mesh itself. Same file layout as public/people."""
import json,struct,sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree as KD
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
root=Path(__file__).resolve().parents[2];sys.path.insert(0,str(root/'tools/props'));sys.path.insert(0,str(Path(__file__).parent));sys.path.insert(0,str(root/'tools'))
from scene import Scene,setup
from remake import remake,coarser,unit,weld,wrap,sample,faces,cloud
from ktx import encode
from beasts import BEASTS,STATUES
import beasts,great
work,packer,models=Path(sys.argv[1]),sys.argv[2],Path(sys.argv[3])
work.mkdir(parents=True,exist_ok=True);setup(work,packer);out=root/'public/wild';out.mkdir(parents=True,exist_ok=True)
def turned(v,n,e):
 q=v[:,[0,2]]-v[:,[0,2]].mean(0)
 if 'turn' in e:a=np.radians(e['turn'])
 else:w,V=np.linalg.eigh(np.cov(q[::9].T));a=np.arctan2(*V[:,1])
 R=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]]);p=v@R.T
 if e.get('flip'):R=np.diag([-1,1,-1])@R;p=v@R.T
 off=np.array([(p[:,0].min()+p[:,0].max())/2,p[:,1].min(),(p[:,2].min()+p[:,2].max())/2]);S=np.ptp(p[:,1])
 return (p-off)/S,n@R.T
def skeleton(p,e):
 J={};up={};mid=e.get('mid',0.)
 # Feet: the lowest skin of each quarter of the body.
 split=(e['shoulder'][1]+e['hip'][1])/2;feet={}
 for f in ('f','b'):
  for s in (1,-1):
   on=(p[:,2]>split if f=='f' else p[:,2]<split)&(np.sign(p[:,0]-mid)==s)&(p[:,1]<e.get('low',.3))&(np.abs(p[:,2]-(e['shoulder'][1] if f=='f' else e['hip'][1]))<.42)
   q=p[on];g=q[q[:,1]<q[:,1].min()+.045];feet[f,s]=(np.median(g[:,0]),q[:,1].min(),(g[:,2].min()+g[:,2].max())/2,g[:,2].max())
 def j(k,parent,x,y,z):J[k]=np.array([x,y,z]);up[k]=parent
 j('hips',None,mid,*e['hips']);j('chest','hips',mid,*e['chest']);j('neck','chest',mid,*e['neck']);j('head','neck',e.get('headx',mid),*e['head'])
 last='hips'
 for i,t in enumerate(e['tail'][:-1]):j(f'tail{i}',last,t[2] if len(t)>2 else mid,t[0],t[1]);last=f'tail{i}'
 ends={'head':np.array([e.get('headx',mid),*e['nose']]),last:np.array([mid,*e['tail'][-1][:2]])}
 for (f,s),(fx,fy,fz,tip) in feet.items():
  a,b_,c=('shoulder','elbow','wrist') if f=='f' else ('hip','knee','hock');w=e[c]
  j(f'{f}u{s}','chest' if f=='f' else 'hips',mid+(fx-mid)*.8,*e[a]);j(f'{f}l{s}',f'{f}u{s}',mid+(fx-mid)*.95,e[b_][0],e[b_][1]+(fz-e[a][1])*(.35 if f=='f' else .3));j(f'{f}f{s}',f'{f}l{s}',fx,fy+w[0],fz+w[1]);ends[f'{f}f{s}']=np.array([fx,fy+.01,tip])
 return J,up,ends
def weights(p,J,up,ends,e):
 names=list(J);child={}
 for k,u in up.items():
  if u and u not in ('hips','chest'):child[u]=k
 child['hips']='chest';child['chest']='neck'
 D=np.zeros((len(p),len(names)))
 for i,k in enumerate(names):
  a=J[k];b=ends[k] if k in ends else J[child[k]];t=np.clip(((p-a)@(b-a))/((b-a)@(b-a)),0,1)[:,None];d=np.linalg.norm(p-a-(b-a)*t,axis=1)
  if k[1:2] in('u','l','f') and k[0] in 'fb' and k[-1]=='1':
   s=-1 if k[-2:]=='-1' else 1;d=d+np.clip(-(p[:,0]-e.get('mid',0))*s,0,1)*4+np.clip(p[:,1]-e['shoulder' if k[0]=='f' else 'hip'][0]*1.02,0,1)*1.6
  else:
   # The trunk is a thick tube. It lets go of anything below the belly.
   d=np.maximum(0,d-(e.get('girth',.16) if k in('hips','chest') else .05 if k in('neck','head') else .0))
   if k in('hips','chest'):d=d+np.clip(e.get('belly',.34)-p[:,1],0,1)*2.4
  D[:,i]=d
 if 'crown' in e:D+=np.clip((p[:,1]-e['crown'])*30,0,1)[:,None]*np.array([0. if k=='head' else 3. for k in names])
 W=(1/(D+.018))**4;W/=W.sum(1,keepdims=True);return W,names
# Somebody photographed in mid step: swing each leg back under the body, so the
# animal rests square and a walk has the same reach both ways. Hooves stay flat.
def square(P,N,w,names,J,ends,e):
 at=e['plumb'] if isinstance(e['plumb'],dict) else {};M={k:np.eye(4) for k in names}
 def about(a,pivot):
  R=np.eye(4);R[1:3,1:3]=[[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]];R[:3,3]=pivot-R[:3,:3]@pivot;return R
 for f in 'fb':
  for s in ('1','-1'):
   u,l,k=J[f+'u'+s],J[f+'l'+s],J[f+'f'+s];d=k-u;a=np.arctan2(-d[2]+at.get(f,0.),-d[1])
   A=about(-a,u);M[f+'u'+s]=M[f+'l'+s]=A;q=(A@[*k,1])[:3];M[f+'f'+s]=about(a,q)@A
 B=np.einsum('vj,jab->vab',w,np.stack([M[k] for k in names]));P2=np.einsum('vab,vb->va',B[:,:3,:3],P)+B[:,:3,3];N2=unit(np.einsum('vab,vb->va',B[:,:3,:3],N))
 J2={k:(M[k]@[*J[k],1])[:3] for k in names};low=P2[:,1].min();P2[:,1]-=low
 for k in J2:J2[k][1]-=low
 return P2,N2,J2
# A bird photographed from above, wings out: lay it on its belly, head to +z, and
# take the bend out of the wings so the game can put its own in.
def lay(p,n,e):
 M=np.array([[-1,0,0],[0,0,1],[0,1,0.]]) if e['lay']>0 else np.array([[1,0,0],[0,0,-1],[0,1,0.]])
 p,n=p@M.T,n@M.T;p[:,0]-=(p[:,0].min()+p[:,0].max())/2;p/=np.ptp(p[:,0]);x=np.abs(p[:,0]);root=e.get('root',.09)
 b=np.linspace(root,.5,15);mid=np.array([np.median(p[(x>=u-.02)&(x<u+.02),1]) for u in b]);mid=np.convolve(np.pad(mid,2,'edge'),np.ones(5)/5,'valid')
 k=np.clip((x-root)/.05,0,1);p[:,1]-=np.interp(x,b,mid-mid[0])*k;p[:,1]-=np.median(p[x<.05,1])
 z=p[x<.05,2];p[:,2]-=(z.min()+z.max())/2;return p,n
# Turn part of an animal about a point (z, y), nose up for a positive angle. w is
# how far each point goes along.
def bend(p,n,w,angle,z,y):
 a=np.radians(angle)*w;c,s=np.cos(a),np.sin(a);q,m=p.copy(),n.copy();dz,dy=p[:,2]-z,p[:,1]-y
 q[:,2]=z+dz*c-dy*s;q[:,1]=y+dy*c+dz*s;m[:,2]=n[:,2]*c-n[:,1]*s;m[:,1]=n[:,1]*c+n[:,2]*s
 return q,m
ramp=lambda v,a,b:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
beasts.bend,beasts.ramp=bend,ramp
# A creature put together from pieces of several models, in metres, head to +z.
def pieces(name,e):
 got=[];n_=len(e['of'])
 for i,(source,keep,*moves) in enumerate(e['of']):
  q=STATUES[source];s=Scene(models/(source+'.glb'));(_,m,v,n,uv,k),=s.parts();maps=s.maps(m);p,n=turned(v,n,q)
  if 'lay' in q:p,n=lay(p,n,q)
  p=p*q['tall'];k=k[keep(p)[k].all(1)];used=np.unique(k);back=np.zeros(len(p),int);back[used]=np.arange(len(used));p,n,uv,k=p[used],n[used],uv[used],back[k]
  for f in moves:p,n=f(p,n)
  got.append((p,n,np.c_[(uv[:,0]%1+i)/n_,uv[:,1]%1],k,maps))
 size=got[0][4]['colour'].size;side=lambda key:Image.fromarray(np.hstack([np.asarray(g[4][key].convert('RGB').resize(size)) for g in got]))
 at=np.cumsum([0]+[len(g[0]) for g in got]);p=np.vstack([g[0] for g in got])/e['tall']
 return p,np.vstack([g[1] for g in got]),np.vstack([g[2] for g in got]),np.vstack([g[3]+o for g,o in zip(got,at)]),dict(colour=side('colour'),orm=side('orm'))
def source_mesh(name,e,rigid):
 s=Scene(models/(name+'.glb'));(_,m,v,n,uv,k),=s.parts();maps=s.maps(m);p,n=turned(v,n,e) if not rigid or 'turn' in e else (((v-[(v[:,0].min()+v[:,0].max())/2,v[:,1].min(),(v[:,2].min()+v[:,2].max())/2])/np.ptp(v[:,1])),n)
 if e.get('photo'):maps['detail']=great.detail(s,v,n,uv,maps)
 if 'lay' in e:p,n=lay(p,n,e)
 return p,n,uv,k,maps
def build(name,e,rigid):
 painter=None
 if e.get('upright'):
  if name=='galebreaker':from crag import sculpt
  elif name=='borrower':from borrower import sculpt
  elif name=='lasthatch':from hatch import sculpt
  elif name=='reddrummer':from drummer import sculpt
  elif name=='longcarry':from longcarry import sculpt
  elif name in ('pineweaver','hollowking'):from hollows import sculpt
  else:from oldwood import sculpt
  p,n,k,e,painter=sculpt(name)
  uv=None;maps=dict(colour=None,orm=None)
 elif e.get('sculpt'):
  if name in waterfowl:from waterfowl import sculpt
  elif name=="corvid":from corvid import sculpt
  elif name=="bat":from bat import sculpt
  elif name in mustelids:from mustelids import sculpt
  elif name in divers:from fishing import sculpt
  elif name in woodland:from plumage import sculpt
  elif name in brush:from brush import sculpt
  elif name in lake:from lake import sculpt
  else:from herd import sculpt
  p,n,k,e,painter=sculpt(name)
  uv=None;maps=dict(colour=None,orm=None)
 elif 'of' in e:p,n,uv,k,maps=pieces(name,e)
 else:p,n,uv,k,maps=source_mesh(e.get('source',name),e,rigid)
 if e.get('fit'):
  p,n=great.fit(p,n,e)
  painter=e.get('paint')
 tris,px=e.get('tris',9000),e.get('px',1024)
 points=None
 if e.get('solid') and not e.get('photo'):
  points=lambda:cloud([(p,n,uv,k)],[maps],1600000)
 if e.get('photo'):
  points=lambda:(p,n,maps['detail'],sample(maps['orm'],uv))
 v,f=p,k
 if 'solid' in e:
  # Close gaps in deep fur before reducing the skin.
  skin=cloud([(p,n,uv,k)],[dict(colour=None,normal=None,orm=None)],1200000)[0];v,f=wrap(skin,e['solid'])
  if np.sum(faces(v,f)*v[f[:,0]])<0:f=f[:,::-1]
 (P,N,T,K),c,b,o=remake(v,n,uv,f,maps['colour'],maps['orm'],tris,px,crease=e.get('crease',100),keep=e.get('keep',.003),cache=None if name in lake else work,tag=name,swell=e.get("swell"),painter=painter,points=points)
 if name in lake:
  from lake import fins
  J,up,w=fins(name,P);names=list(J)
 elif 'bind' in e:J,up,w,names=e['bind'](P)
 elif rigid:w=np.ones((len(P),1));names=['root'];J={'root':np.zeros(3)};up={'root':None}
 else:
  J,up,ends=skeleton(p,e);w,names=weights(P,J,up,ends,e)
  pv,pk=weld(P,K,1e-4);_,back=KD(pv).query(P);A=coo_matrix((np.ones(len(pk)*6),(pk[:,[0,1,2,1,2,0]].ravel(),pk[:,[1,2,0,0,1,2]].ravel())),shape=(len(pv),)*2).tocsr();A=A.multiply(1/np.maximum(A.sum(1),1)).tocsr()
  pw=np.zeros((len(pv),len(names)));pw[back]=w
  if e.get('apart'):
   # A tail that hangs behind the legs is close to them and not part of them. How
   # far it is along the skin tells the two from each other.
   u,v=pk[:,[0,1,2]].ravel(),pk[:,[1,2,0]].ravel();net=coo_matrix((np.linalg.norm(pv[u]-pv[v],axis=1)+1e-7,(u,v)),shape=(len(pv),)*2).tocsr()
   tip=np.array([e.get('mid',0),*e['tail'][-1][:2]]);far=lambda seeds:dijkstra(net,False,indices=seeds,min_only=True)
   dt,dh=far(np.argsort(np.linalg.norm(pv-tip-[0,.06,0],axis=1))[:40]),far(np.where(pv[:,1]<.012)[0])
   tail=np.clip((dh-dt)/.06+.5,0,1);low=np.clip((e['hip'][0]+.02-pv[:,1])/.08,0,1)
   for i,n in enumerate(names):
    if n.startswith('tail'):pw[:,i]*=1-low*(1-tail)
    elif n[0]=='b' and n[1:2] in 'ulf':pw[:,i]*=1-low*tail
   pw/=pw.sum(1,keepdims=True)
  for _ in range(e.get('soft',5)):pw=.5*pw+.5*(A@pw)
  w=pw[back]
  if 'charm' in e:
   J['charm']=np.array(e['charm']);up['charm']='neck';names.append('charm')
   w=np.pad(w,((0,0),(0,1)))
  if 'rigid' in e:
   for bone,mask in e['rigid'](P):
    w*=1-mask[:,None];w[:,names.index(bone)]+=mask
  if e.get('plumb'):P,N,J=square(P,N,w,names,J,ends,e)
 # The game looks down -z.
 F=np.array([-1,1,-1])*e['tall'];flip=np.array([-1,1,-1]);strip=px//4;deep=px+strip;sheets=[np.zeros((deep,px,3),np.uint8) for _ in range(3)]
 for sheet,im in zip(sheets,(c,b,o)):sheet[:px]=np.asarray(im)
 sheets[1][px:]=(128,128,255);whole=[dict(colour=c,normal=b,orm=o)];near=KD(P);verts=[];idx=[];lods=[];count=0;lo,hi=(P*F).min(0),(P*F).max(0)
 # All levels decode against the same bounds, including the tallest sprig.
 if name=='cinderback':
  e['dress']=lambda sheets,level:great.hackles(P,N,w,names,sheets,level)
 trims={}
 if 'dress' in e:
  for level in range(3):
   trims[level]=e['dress'](sheets,level,P,N,w,names) if name=='borrower' else e['dress'](sheets,level)
   a=trims[level][0]*F
   lo=np.minimum(lo,a.min(0));hi=np.maximum(hi,a.max(0))
 # Reuse the original distant cut and its two atlas squares. Pack the
 # close coat in the same buffer with a single common set of joints.
 far=(P,N,T,K)
 if 'distant' in e:
  v,n,f,cut,paint=e['distant']()
  tris=cut['tris']
  far,c_,b_,o_=remake(v,n,None,f,None,None,tris,px,crease=cut['crease'],keep=.003,cache=work,tag=name+'-far',painter=paint)
  whole=[dict(colour=c_,normal=b_,orm=o_)]
  _,_,weights_,bones=cut['bind'](far[0])
  assert names==bones
  ratio=cut['tall']/e['tall']
  lo=np.minimum(lo,(far[0]*F*ratio).min(0));hi=np.maximum(hi,(far[0]*F*ratio).max(0))
 for level,want in enumerate((0,tris//4,tris//(12 if not rigid else 14))):
  if level:
   if level==1 and 'distant' in e:
    near=KD(far[0]);w=weights_
   (q,nn,t,kk),*ims=coarser([far],whole,want,strip,crease=85,cache=None if name in lake else work,tag=name);x=(level-1)*strip
   for sheet,im in zip(sheets,ims):sheet[px:,x:x+strip]=np.asarray(im)
   t=np.c_[(t[:,0]*strip+x)/px,(t[:,1]*strip+px)/deep]
  else:q,nn,t,kk=P,N,T*[1,px/deep],K
  _,j=near.query(q);ww=w[j]
  if level and 'distant' in e:q=q*ratio
  if 'dress' in e or not level and 'trim' in e:
   a,h,u,f,binding=trims[level] if trims else e['trim'](sheets)
   if name=='borrower':
    single=dict(zip(names,np.eye(len(names))))
    weights_=np.array([single[b] if isinstance(b,str) else [b.get(k,0) for k in names] if isinstance(b,dict) else b for b in binding])
   else:weights_=np.eye(len(names))[[names.index(bone) for bone in binding]]
   kk=np.vstack([kk,f+len(q)]);q=np.vstack([q,a]);nn=np.vstack([nn,h]);t=np.vstack([t,u]);ww=np.vstack([ww,weights_])
   lo=np.minimum(lo,(a*F).min(0));hi=np.maximum(hi,(a*F).max(0))
  if not level and 'fringe' in e:
   a,h,u,f,binding=e['fringe'](q,nn,t,ww)
   kk=np.vstack([kk,f+len(q)]);q=np.vstack([q,a]);nn=np.vstack([nn,h]);t=np.vstack([t,u]);ww=np.vstack([ww,binding])
   lo=np.minimum(lo,(a*F).min(0));hi=np.maximum(hi,(a*F).max(0))
  if ww.shape[1]<4:ww=np.pad(ww,((0,0),(0,4-ww.shape[1])))
  top=np.argsort(-ww,1)[:,:4];g=np.take_along_axis(ww,top,1);g=np.round(g/g.sum(1,keepdims=True)*255).astype(int);g[:,0]+=255-g.sum(1);q=np.clip(q*F,lo,hi)
  if name=='warbear':great.underpad(q)
  rec=np.zeros(len(q),dtype=[('p','<i2',3),('m','<i2'),('n','i1',4),('t','<u2',2),('j','u1',4),('w','u1',4)])
  rec['p']=np.round((q-lo)/(hi-lo)*65535-32768).clip(-32768,32767);rec['n'][:,:3]=np.round(unit(nn*flip)*127);rec['t']=np.round(t.clip(0,1)*65535);rec['j']=top;rec['w']=g
  assert len(q)<=65536,(name,level,len(q)) # the renderer uses 16-bit local indices
  lods.append([len(idx),kk.size,count,len(q)]);idx.extend((kk.ravel()+count).tolist());verts.append(rec.tobytes());count+=len(q)
 (out/(name+'.bin')).write_bytes(struct.pack('<2I',count,len(idx))+b''.join(verts)+np.array(idx,np.uint32).tobytes())
 rough=np.maximum(sheets[2][...,1],e.get('rough',150));tone=np.clip((sheets[0]/255.)**(e.get('gamma',1.))*e.get('light',1.),0,1)*255
 Image.fromarray(np.dstack([tone.astype(np.uint8),rough])).save(work/(name+'.c.png'));nn=np.asarray(Image.fromarray(sheets[1]).resize((px//2,deep//2),Image.LANCZOS));Image.fromarray(np.dstack([nn[...,0]]*3+[nn[...,1]])).save(work/(name+'.n.png'))
 encode(work/(name+'.c.png'),out/(name+'.c.ktx2'),'color',work,packer);encode(work/(name+'.n.png'),out/(name+'.n.ktx2'),'attrib',work,packer)
 if 'dry' in e:
  path=work/(name+'.d.png')
  Image.fromarray(np.dstack([e['dry'](tone).astype(np.uint8),rough])).save(path)
  encode(path,out/(name+'.d.ktx2'),'color',work,packer)
 print(f'{name:11}',*[l[1]//3 for l in lods],'tris',(hi-lo).round(2),'m',(out/(name+'.bin')).stat().st_size>>10,'KB',flush=True)
 r=lambda x:[round(float(a),4) for a in x]
 return dict(low=r(lo),high=r(hi),lods=lods,**({'fingers':e['fingers']} if 'fingers' in e else {}),joints={k:[up[k],*r(J[k]*F)] for k in names})
# Mint, Brown Horse (CC0), save as horse.glb in the models folder.
# https://mint.gg/free-3d-models/download/brown-horse.glb
# sha256 4e583bef94d0a9c7b3135c60adb87abd22f8c68356f0592c4252c26111c092c5
BEASTS['horse']=dict(tall=2.29,turn=0,tris=22000,px=1536,hips=(.52,-.325),chest=(.52,.1),neck=(.60,.164),head=(.845,.326),nose=(.735,.515),shoulder=(.509,.15),elbow=(.37,.126),wrist=(.18,0),hip=(.5,-.335),knee=(.37,-.30),hock=(.223,-.008),tail=[(.64,-.421),(.51,-.499),(.32,-.48),(.10,-.49)],belly=.39,girth=.119,rough=172,soft=5,low=.085,plumb=False,apart=True)
BEASTS['cinderback']=dict(BEASTS['bear'],source='bear',solid=219,fit=True,hump=True,tall=3.2,paint=great.cinder,tris=23100,px=2048,rough=176)
lake=['ironjaw','sturgeon','drowned']
waterfowl=['drake','henDuck','trumpeter','honker','sawbill','redheadDuck','diver','yardDuck']
for bird in waterfowl:STATUES[bird]=dict(sculpt=True)
for bird in ['hooded','ravenfly','corvid']:STATUES[bird]=dict(sculpt=True)
brush=['chipmunk','squirrel','frog']
woodland=['chickadee','woodpecker','grouse']
divers=['osprey','cormorant']
mustelids=['mink','marten','fisher']
livestock=[*mustelids,*divers,'bat',*brush,*woodland,'cow','goat','pig','marshdrake','sedgemaw',*lake]
BEASTS.update({name:dict(sculpt=True) for name in livestock})
upright=['lasthatch','reddrummer','longcarry','borrower','galebreaker','pineweaver','hollowking','quarrywarden','pineent','cedarent','birchent','entling']
BEASTS.update({name:dict(upright=True) for name in upright})
book_=root/'src/wildCast.js';book=json.loads(book_.read_text().split('export default ',1)[1]) if book_.exists() else {}
for name in (sys.argv[4].split(',') if len(sys.argv)>4 else [*BEASTS,*STATUES]):
 if 'source' not in BEASTS.get(name,{}) and name not in livestock+upright+waterfowl and name not in ('hooded','ravenfly','corvid') and 'of' not in {**BEASTS,**STATUES}[name] and not (models/(name+'.glb')).exists():print('missing',name);continue
 book[name]=build(name,{**BEASTS,**STATUES}[name],name in STATUES)
 book_.write_text('// Written by tools/wild/build.py\nexport default '+json.dumps(book,separators=(',',':'))+'\n')
