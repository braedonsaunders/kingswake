#!/usr/bin/env python3
"""Works out which garment every part of a figure belongs to.

 wardrobe.py <work dir of build.py> [name,name] [--look sheet.png]

The pictures on the figures are photographs, so nothing in them says where the
shirt stops and the waistcoat starts. Within each part of the body the colours
fall into a few clear groups; LABEL says by hand what each group is, sometimes
depending on how high up it sits. A vote among neighbours clears up the rest.

public/people/<name>.m   one byte a texel over the colour picture at a quarter of
   its size, deflated: 0 leave alone, 1 top, 2 bottom, 3 second garment, 4 hair or
   hat, 5 skin
src/wardrobeCuts.js      how light each garment is, so a dye comes out as chosen"""
import json,struct,sys,zlib
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
root=Path(__file__).resolve().parents[2]
book=json.loads((root/'src/cast.js').read_text().split('export default ',1)[1])
faces=json.loads((root/'src/faces.js').read_text().split('export default ',1)[1])
REC=np.dtype([('p','<i2',3),('m','<i2'),('n','i1',4),('t','<u2',2),('j','u1',4),('w','u1',4)])
# Five groups on the head, five on trunk and arms, three on the legs, lightest
# first. T top, B bottom, A second garment, H hair or hat, S skin. 'B<1.0:T' is
# B below one metre and T above; 'T|A<.98:B' is T on the arms.
LABEL={
 'sailor':'H S S . . T T B<1.03:A A A B B .','docker':'S S A A<1.5:H H S T A A . B<.88:T B .','goodwife':'H S S S . T|A<1.16:T S . B B A S B',
 'rover':'S S A H H A . . . T . T B','smith':'H T S S . T S T A A A .<.42:A B<.62:A','cook':'H S S S . T|A<1.14:T T|A<1.14:T S B B A . .',
 'elder':'H H S . T H T . T T . T .','clerk':'. S S S H . T T . . T B .','merchant':'S . S . H A B<1.09:. T T . B T .',
 'maid':'S S H S H S T B<1.14:T B<1.14:T A B S .','crone':'H S H . A S B<1.05:T T A A S B .','deckhand':'T S H H . T S B<1.13:. H T S B B',
 'guard':'. . S . . . . . T . . T .<.52:B','captain':'S S T S H A S<1.3:. T T T . T B','lord':'H S S S . . . T T T . . .<.56:T',
 'abbess':'A S T S . A T T . . T T S','archer':'S S T T . S . . T . . T .','raider':'S A A T T . . . . . B . .<.45:B',
 'brute':'S . . . . . . . . . . . .','cutthroat':'S S S S H S T A . T . .<.7:T B'}
CODE={'.':0,'T':1,'B':2,'A':3,'H':4,'S':5};S=1024;OUT=(640,512)
def linear(c):
 c=np.asarray(c,float)/255;return np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92)
def lab(c):
 x=linear(c)@np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]])/[.9505,1,1.089];f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116)
 return np.c_[116*f[:,1]-16,500*(f[:,0]-f[:,1]),200*(f[:,1]-f[:,2])]
def load(name,art):
 b=book[name];raw=(root/'public/people'/(name+'.bin')).read_bytes();n,k=struct.unpack('<2I',raw[:8]);v=np.frombuffer(raw,REC,n,8);lo,hi=np.array(b['low']),np.array(b['high'])
 names=np.array(list(b['joints']));part=names[v['j'][np.arange(n),v['w'].argmax(1)]];is_=lambda *s:np.any([np.char.startswith(part,x) for x in s],0)
 zone=np.select([part=='head',is_('arm','elbow'),is_('hand','curl','tip'),is_('thigh','calf'),is_('foot')],[0,2,3,4,5],1)
 return dict(v=v,idx=np.frombuffer(raw,np.uint32,k,8+n*24),p=lo+(hi-lo)*(v['p'].astype(float)+32768)/65535,n=v['n'][:,:3]/127.,zone=zone,lods=b['lods'],image=Image.open(art/(name+'.c.png')).convert('RGB'))
def raster(d,level,box):
 """Where on the body each texel of this level's picture lies."""
 a,n,_,_=d['lods'][level];x,y,w,h,S=box;uv=(d['v']['t']/65535.-[x,y])/[w,h]*S-.5
 pos=np.full((S,S,3),np.nan,np.float32);zone=np.full((S,S),255,np.uint8);nor=np.zeros((S,S,3),np.float32);Z=np.eye(6)[d['zone']]
 for t in d['idx'][a:a+n].reshape(-1,3):
  q=uv[t];lo=np.floor(q.min(0)).astype(int).clip(0,S-1);hi=np.ceil(q.max(0)).astype(int).clip(0,S-1)
  if (hi<lo).any():continue
  gx,gy=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));e=q[1]-q[0];f=q[2]-q[0];D=e[0]*f[1]-e[1]*f[0]
  if abs(D)<1e-9:continue
  px,py=gx-q[0,0],gy-q[0,1];b=(px*f[1]-py*f[0])/D;c=(e[0]*py-e[1]*px)/D;a_=1-b-c;k=(a_>-.02)&(b>-.02)&(c>-.02)
  if not k.any():continue
  W=np.stack([a_[k],b[k],c[k]],1);pos[gy[k],gx[k]]=W@d['p'][t];nor[gy[k],gx[k]]=W@d['n'][t];zone[gy[k],gx[k]]=(W@Z[t]).argmax(1)
 return pos,nor,zone
def kmeans(x,k):
 r=np.random.default_rng(2);x=x[r.choice(len(x),min(len(x),9000),replace=False)];r=np.random.default_rng(1);r.choice(len(x),k,replace=False);best=None
 for _ in range(6):
  c=x[r.choice(len(x),k,replace=False)]
  for _ in range(25):g=((x[:,None]-c)**2).sum(2).argmin(1);c=np.array([x[g==i].mean(0) if (g==i).any() else c[i] for i in range(k)])
  e=((x-c[g])**2).sum()
  if best is None or e<best[0]:best=(e,c)
 return best[1][np.argsort(-best[1][:,0])]
def islands(P,N,Z,kind,tree,name):
 # A garment is one piece of cloth, or a few. A blot on somebody's chin that is
 # the colour of their hair is still a chin.
 kind=kind.copy();V=np.floor((P-P.min(0))/.007).astype(int)+1;shape=V.max(0)+2;flat=np.ravel_multi_index(V.T,shape)
 eye=np.mean([e['at'][1] for e in faces[name]['eyes']]) if name in faces else 1.6
 for turn in range(2):
  loose=np.zeros(len(P),bool)
  for c in range(1,6):
   on=np.zeros(shape,bool);on.ravel()[flat[kind==c]]=True;lab_,n=nd.label(on,np.ones((3,3,3)));g=lab_.ravel()[flat];m=kind==c;size=np.bincount(g[m],minlength=n+1);size[0]=0
   small=size<max(260,size.max()*.012);top=np.full(n+1,-9.);np.maximum.at(top,g[m],P[m,1])
   # Hair begins at the top of a head. What does not is a beard, or a mistake.
   if c==4 and name not in ('docker','sailor','smith','elder','cutthroat','captain','lord'):small|=top<eye+.03
   loose|=m&small[g]
  loose|=(kind==0)&False
  if not loose.any():break
  sure=~loose;near=cKDTree(np.c_[P[sure]*100,N[sure]*2.2]);_,j=near.query(np.c_[P[loose]*100,N[loose]*2.2],k=25,workers=4);v=np.stack([(kind[sure][j]==c).sum(1) for c in range(6)],1);kind[loose]=v.argmax(1)
 # Bald patches: whatever is not hair but has hair all round it.
 if name in faces and (kind==4).sum()>400:
  f=faces[name];m=(Z==0)&(kind!=4)&(P[:,1]>eye+.045);_,j=tree.query(np.c_[P[m]*100,N[m]*2.2],k=60,workers=4);far=cKDTree(P[(kind==4)]);d,_=far.query(P[m],k=12,distance_upper_bound=.022,workers=4)
  back=(N[m][:,2]>-.35)|(P[m][:,1]>eye+.085);ring=np.isfinite(d).sum(1)>=12;i=np.flatnonzero(m);kind[i[ring&back]]=4
 return kind
# Fair hair and lit skin are the same colour. Where the photograph cannot tell
# them apart, this can: half the width of a forehead, and its height above the eyes.
BROW={'maid':(.063,.094)}
# Whoever has no beard and short hair has none below the chin either: a collar.
COLLAR={'docker':3,'cook':1,'cutthroat':1};BIB=(.13,1.435)
def forehead(P,N,Z,kind,name):
 if name in COLLAR:
  cx,cy,cz=faces[name]['chin'];kind=kind.copy();kind[(kind==4)&(P[:,1]<cy+.002+.052*np.clip((P[:,2]-cz-.04)/.06,0,1))]=COLLAR[name]
 if name=='elder':kind=kind.copy();kind[(kind==4)&(P[:,1]>faces[name]['eyes'][0]['at'][1]+.05)]=1
 if name not in BROW:return kind
 wide,tall=BROW[name];f=faces[name];eye=np.mean([e['at'][1] for e in f['eyes']]);t=(P[:,1]-eye)/tall;x=abs(P[:,0]-f['mouth'][0]);m=(Z==0)&(N[:,2]<.15)&(P[:,1]>eye+.012)
 arch=x<wide*np.sqrt(np.clip(1-t*t,0,1));kind=kind.copy();kind[m&arch]=5;kind[m&~arch&((P[:,1]>eye+.034)|(x<.066))]=4
 # The shadow below the mouth and under the jaw is as dark as her hair.
 # Stop at the side locks and at the neckline of the dress.
 if name=='maid':
  jaw=(Z==0)&(P[:,1]<=eye+.012)&(x<.069)&(P[:,2]<f['mouth'][2]+.107)
  neck=(Z==1)&(P[:,1]>1.422)&(x<.067)&(N[:,2]<.1)
  kind[(jaw|neck)&(kind==4)]=5
 return kind
def sort(name,art):
 d=load(name,art);W,H=d['image'].size;pos,nor,zone=raster(d,0,(0,0,1,W/H,S));k=zone<255;P,N,Z=pos[k],nor[k],zone[k];C=np.asarray(d['image'].crop((0,0,W,W)).reduce(W//S))[k];L=lab(C)
 # Folds change how light a cloth is far more than what colour it is.
 F=np.c_[L[:,0]*.45,L[:,1]*1.3,L[:,2]*1.3];g=np.zeros(len(P),int);kind=np.zeros(len(P),np.uint8);kind[Z==3]=5;off=0
 for part,n in (((0,),5),((1,2),5),((4,),3)):
  m=np.isin(Z,part);c=kmeans(F[m],n);g[m]=((F[m][:,None]-c)**2).sum(2).argmin(1)+off
  for i in range(n):
   rule=LABEL[name].split()[off+i];q=m&(g==off+i);arm=None
   if '|' in rule:arm,rule=rule.split('|')
   if '<' in rule:low,rest=rule.split('<');y,high=rest.split(':');kind[q]=np.where(P[q,1]<float(y),CODE[low],CODE[high])
   else:kind[q]=CODE[rule]
   if arm:kind[q&(Z==2)]=CODE[arm]
  off+=n
 # Between the brows and the mouth there is a face, whatever the light says.
 if name in faces:
  f=faces[name];(ax,ay),(bx,by)=[e['at'][:2] for e in f['eyes']];mx,my,mz=f['mouth'];kind[(Z==0)&(kind==4)&(abs(P[:,0]-mx)<abs(ax-bx)*.95)&(P[:,1]>my+.022)&(P[:,1]<max(ay,by)+.03)&(N[:,2]<-.25)]=5
 # The neighbours have a say, as long as they face the same way.
 X=np.c_[P*100,N*2.2];tree=cKDTree(X)
 for _ in range(2):
  _,j=tree.query(X,k=14,workers=4);votes=np.stack([(kind[j]==c).sum(1) for c in range(6)],1);votes[np.arange(len(kind)),kind]+=2;kind=votes.argmax(1).astype(np.uint8)
 kind=forehead(P,N,Z,islands(P,N,Z,kind,tree,name),name)
 # Starched linen stays white: the band, the edge of the veil, and the collar right
 # down to its hem, though its shadow is as grey as the habit.
 if name=='abbess':kind[(kind==1)&(Z==1)&(N[:,2]<-.1)&(abs(P[:,0])<BIB[0])&(P[:,1]>BIB[1])]=3;kind[(kind==3)&(((Z!=0)&(P[:,1]<BIB[1]))|((Z==0)&(abs(N[:,0])>.72)&(abs(P[:,0])>.095)))]=1;kind[kind==3]=0
 light=linear(C)@[.24,.68,.08];mean=[round(float(np.median(light[kind==c])),4) if (kind==c).sum()>400 else 0 for c in (1,2,3,4)]
 sheet=np.zeros(OUT,np.uint8)
 for level,box in enumerate(((0,0,1,W/H,512),(0,W/H,.25,.25*W/H,128),(.25,W/H,.25,.25*W/H,128))):
  if level:p,q,z=raster(d,level,box);m=z<255;_,j=tree.query(np.c_[p[m]*100,q[m]*2.2],k=5,workers=4);f=np.zeros(z.shape,np.uint8);v=np.stack([(kind[j]==c).sum(1) for c in range(6)],1);f[m]=v.argmax(1)
  else:
   full=np.zeros((S,S),np.uint8);full[k]=kind;v=np.stack([((full==c)&k).reshape(512,2,512,2).sum((1,3)) for c in range(6)]);m=v.sum(0)>0;f=v.argmax(0).astype(np.uint8)
  # Between the pieces the nearest one goes on, so no seam shows from far off.
  i=nd.distance_transform_edt(~m,return_distances=False,return_indices=True);f=f[i[0],i[1]]
  x,y=(0,0) if not level else ((level-1)*128,512);sheet[y:y+f.shape[0],x:x+f.shape[1]]=f
 return P,N,C,kind,mean,sheet
def splat(P,N,C,h=640):
 out=[];w=int(h*.5)
 for a in (0,np.pi):
  x=P[:,0]*np.cos(a)+P[:,2]*np.sin(a);z=-P[:,0]*np.sin(a)+P[:,2]*np.cos(a);nz=-N[:,0]*np.sin(a)+N[:,2]*np.cos(a);k=nz<.15;o=np.argsort(-z[k])
  X=(w/2-x[k]*h/2.0).astype(int).clip(0,w-1)[o];Y=(h-6-P[k,1]*h/2.0).astype(int).clip(0,h-1)[o];im=np.full((h,w,3),96,np.uint8)
  for u,v in ((1,0),(0,1),(0,0)):im[(Y+v).clip(0,h-1),(X+u).clip(0,w-1)]=C[k][o]
  out.append(im)
 return np.hstack(out)
if __name__=='__main__':
 arg=sys.argv[1:];look=None
 if '--look' in arg:i=arg.index('--look');look=arg[i+1];del arg[i:i+2]
 names=arg[1].split(',') if len(arg)>1 else list(LABEL);dest=root/'src/wardrobeCuts.js';cuts=json.loads(dest.read_text().split('export default ',1)[1]) if dest.exists() else {};rows=[]
 for name in names:
  P,N,C,kind,mean,sheet=sort(name,Path(arg[0]));z=zlib.compressobj(9,zlib.DEFLATED,-15);data=z.compress(sheet.tobytes())+z.flush();(root/'public/people'/(name+'.m')).write_bytes(data);cuts[name]=mean
  print(f'{name:10}',len(data)>>10,'KB',mean,flush=True);rows.append(splat(P,N,np.array([[70,70,70],[230,70,60],[60,110,240],[240,200,60],[80,210,110],[250,190,170]],np.uint8)[kind]))
 dest.write_text('// Written by tools/people/wardrobe.py: how light the top, the bottom, the second\n// garment and the hair of each figure are. 0 where there is none.\nexport default '+json.dumps(dict(sorted(cuts.items())),separators=(',',':'))+'\n')
 if look:
  while len(rows)%5:rows.append(np.full_like(rows[0],96))
  Image.fromarray(np.vstack([np.hstack(rows[i:i+5]) for i in range(0,len(rows),5)])).save(look)
