#!/usr/bin/env python3
"""Works out which garment every part of a figure belongs to.

 wardrobe.py <work dir of build.py> [name,name] [--look sheet.png]

The pictures on the figures are photographs, so nothing in them says where the
shirt stops and the waistcoat starts. Within each part of the body the colours
fall into a few clear groups; LABEL says by hand what each group is, sometimes
depending on how high up it sits. A vote among neighbours clears up the rest.

public/people/<name>.m   one byte a texel over the colour picture at a quarter of
   its size, deflated: 0 leave alone, 1 top, 2 bottom, 3 second garment, 4 hair or
   hat, 5 skin. Above 15 the two nibbles give garment and dye strength.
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
def tailor(P,Z,kind,name):
 # Cut the edges of adjoining garments in rest space. Highlights and
 # shadows cross the seams, especially under the chin and on the fur.
 if name not in faces:return kind
 f=faces[name]
 mx,my,mz=f['mouth'];a,b=[e['at'] for e in f['eyes']]
 eye=(a[1]+b[1])*.5
 x,y,z=P.T
 X=abs(x);u=abs(x-mx);d=z-mz
 head=(Z==0)|(y>1.59)
 if name in ('archer','raider','brute','guard','cutthroat','abbess'):
  # Keep the original paint, cloth and armour. A hue chosen for a
  # shirt must not appear on the head or on a fold of the hood.
  kind[head]=0
  if name in ('archer','raider','abbess'):
   # Keep the original hoods and the linen under the veil intact.
   kind[y>1.52]=0
   if name=='archer':kind[(u<.066)&(y>1.502)&(y<1.61)&(d<.12)]=5
  if name=='raider':
   # The hood runs down behind the wrap. Leave the torn binding alone.
   hood=(y>1.54)&((d>.115)|(u>.092)|(y>eye+.10))
   kind[hood]=1
   cowl=(y>1.32)&(y<1.54)&(z<0)&(X<.14)
   kind[cowl]=3
  if name=='cutthroat':
   kind[head]=5
   kind[head&((y>eye+.077)|((d>.119)&(y>eye+.012)))]=4
   kind[(Z==1)&(y>1.44+1.95*X)&(z<0)]=5
  if name=='guard':kind[head&(u<.06)&(d<.055)&(y<eye+.02)]=5
 if name=='elder':
  kind[head]=1
  kind[head&(u<.082)&(d<.105)&(y<eye+.097)]=5
 if name in ('lord','sailor','smith','elder'):
  # The moustache and beard meet at the corners of the mouth. The
  # lip and the ear should keep their colour when the beard is dyed.
  H=y-my
  front=head&(u<.101)&(d<.155)
  cheek=front&(H<eye-my+.034)&(H>-.116)
  kind[cheek]=5
  line=.018-.020*np.clip((u-.016)/.034,0,1)+.025*np.clip((u-.05)/.033,0,1)
  beard=cheek&(H<line)&(d<.068+.044*np.clip((.005-H)/.072,0,1))
  kind[beard]=4
  kind[front&(u<f['lips']*.9)&(abs(H+.002)<.0042*np.sqrt(np.maximum(0,1-(u/f['lips'])**2)))]=0
  if name=='elder':
   kind[head&((u>.088)|(d>.128))]=1
   kind[head&(y>eye+.016)&(y<eye+.096)&(u<.078)&(d<.100)]=5
  if name=='smith':kind[head&(H>.022)]=5
  if name=='sailor':kind[head&(y>eye+.036)]=0
 if name=='lord':
  coat=(y>1.15)&(y<1.69)&(X>.092)
  kind[coat]=1
  # Fur collar, silver chain and clasp.
  kind[(y>1.14)&(z<.025)&(X<.134+.090*np.clip((y-1.49)/.055,0,1))&(y<1.56)]=0
  kind[(y>1.54)&(y<1.67)&(X>.087)&(X<.212)]=0
  kind[(y>1.52)&(y<1.61)&(X<.18)&(kind==1)]=0
 if name=='merchant':
  # Leave the fur and brocade as they came. Dye only the coat and the cap.
  coat=(y>1.09)&(y<1.68)&(X>.082)
  lapel=(z<.072)&(X<.19-.65*np.clip(1.54-y,0,.19))
  kind[coat]=np.where(lapel[coat],0,1)
  kind[head&(y>eye+.049)]=4
  kind[(X<.18)&(y<1.63)&(y>1.32)&(z<.036)]=0
 if name=='docker':
  # A rolled scarf crosses the shoulders and falls to a point in front.
  upper=(y>1.19)&(y<1.685)&(Z!=0)&(Z!=3)
  kind[upper]=1
  kind[upper&(X>.216-.35*np.clip(1.59-y,0,.18))]=5
  kerchief=(X<.133)&(y>1.405+1.56*X)
  kind[upper&kerchief]=3
  kind[upper&(X<.074)&(y>1.575+.64*X)]=5
 if name=='goodwife':
  upper=(y>1.31)&(y<1.635)&(Z==1)
  bib=upper&(X<.109+.22*(y-1.57))&(z<-.005)
  kind[upper]=2
  # Keep the original linen and the centre lacing together.
  kind[bib]=0
  kind[bib&(y>1.536+.14*X)]=5
  kind[upper&(y>1.61+.16*X)]=5
 if name=='maid':
  # The outer locks run down to the knot, with a narrow tail at the
  # nape. Follow their depth around the ears.
  crown=(y>1.606)&(X<.116)
  arc=.080*np.sqrt(np.clip(1-(u/.074)**2,0,1))
  fringe=(y>eye+arc)&(y>eye-.003)
  side=(d>.056-.47*(y-eye))&(u>.066)&(y>1.706)
  knot=(z>-.044)&(y>1.697)&((u>.063)|(z>.002))
  tail=(z>.024)&(y>1.623)&((u>.056)|(y>1.688)|(z>.038))
  kind[crown]=np.where((fringe|side|knot|tail)[crown],4,5)
 return kind

def seams(name,P,Z,kind):
 # Work in metres on the unposed figure. A wrinkle, worn patch or shadow
 # belongs to its garment, even across a UV seam or a change in bone weights.
 x,y,z=P.T;u=abs(x);front=z<0
 arm=(Z==2)|(Z==3)
 body=~arm
 def region(m,c):kind[m]=c
 def trunk(low,high,c):region(body&(y>=low)&(y<high),c)
 def sleeve(cuff,c=1):
  region(arm&(y<cuff),5)
  region(arm&(y>=cuff)&(y<1.622),c)
 def band(at,size):region(body&(abs(y-at)<size),0)
 if name=='maid':
  # Stockings, skirt, fitted bodice, chemise and the square neckline.
  trunk(0,.235,0);trunk(.235,.598,5);trunk(.598,1.14,2)
  trunk(1.14,1.353,3);trunk(1.353,1.601,1)
  region(body&(y>=1.353)&(y<1.545)&(u<.111)&front& (y<1.353+.26*u),3)
  region(body&(y>np.where(front,1.466,1.522))&(y<1.609)&(u<.096+.16*(y-1.53)),5)
  sleeve(1.13)
  # The lower edge of the hair sweeps up from the nape to each ear.
  back=(z>.012)&(u<.112)&(y>1.522)&(y<1.684)
  region(back,5)
  region(back&(y>1.616+3.8*u*u)&(u<.077+.12*(y-1.63)),4)
 elif name=='clerk':
  trunk(0,.13,0);trunk(.13,.606,2);trunk(.606,1.593,1);sleeve(.963)
  # The shoulder straps cross on the back. Both lead to leather bags.
  back=np.interp(y,[1.16,1.34,1.586],[.134,0,.126])
  strap=np.where(front,np.interp(y,[1.15,1.305,1.585],[.105,0,.133]),back)
  region((y>1.572)&(y<1.627)&(u>.097),1)
  region((body|(y>1.5))&(y>1.144)&(y<1.613)&(abs(u-strap)<.020),0)
  region(body&front&(y>1.337+1.8*u)&(y<1.61),0)
  region(body&(y>.624)&(y<1.57)&(u<.016)&front,0)
  region(body&(y>.943)&(y<1.18)&(u>.154-.17*(y-.946)),0)
  band(1.157,.016)
 elif name=='deckhand':
  trunk(0,.108,0);trunk(.108,.374,5);trunk(.374,1.138,2)
  trunk(1.138,1.521,1);band(1.132,.037);sleeve(1.12)
  region(front&(y>1.348+1.64*u)&(y<1.554),5)
  # The tied ends of the kerchief are cloth. Follow the knot, including
  # the part draped over the striped back, not the curls beside the ear.
  ends=(z>.075)&(y>1.334)&(y<1.64)
  width=np.interp(y,[1.334,1.378,1.42,1.56,1.635],[.026,.037,.061,.048,.036])
  region(ends&(u<width)&(y>1.365+.45*np.maximum(0,u-.025)),4)
 elif name=='goodwife':
  sleeve(.961);trunk(0,.30,0);trunk(.30,1.156,3);trunk(1.156,1.336,2)
  region(body&(u>.207)&(y>.31)&(y<1.14),2)
 elif name=='cook':
  sleeve(1.107);trunk(0,.462,0);trunk(.462,1.123,3);trunk(1.123,1.55,2)
  region((u<.105)&(y>1.44+1.3*u)&(y<1.601)&front,0)
 elif name=='crone':
  sleeve(1.12);trunk(0,.18,0);trunk(.18,.354,5);trunk(.354,1.155,2)
  trunk(1.155,1.365,1)
  region(body&(y>1.357+.58*u)&(y<1.566),3)
  region(front&(y>1.19)&(y<1.402)&(u<.029),3)
  band(1.15,.019)
 elif name=='docker':
  trunk(0,.911,0);trunk(.911,1.552,1);sleeve(1.56,5);band(1.152,.031)
  region(body&front&(u<.132)&(y>1.385+1.55*u)&(y<1.592),3)
  region(body&~front&(y>1.4)&(y<1.54),1)
 elif name=='smith':
  trunk(0,.247,0);trunk(.247,.603,2);trunk(.603,1.374,3);trunk(1.374,1.59,1);sleeve(1.097)
  region(body&(y>1.34)&(y<1.561)&(abs(u-.118)<.022),3)
  region((z>0)&(u<.11)&(y>1.512)&(y<1.641),1)
  region((z>0)&(u<.092)&(y>1.641)&(y<1.72),5)
 elif name=='sailor':
  sleeve(.936);trunk(.371,1.031,2);trunk(0,.371,0)
  region(body&(y>1.031)&(y<1.544),3)
  region(body&front&(u<.055+.23*np.maximum(0,y-1.34))&(y>1.079)&(y<1.553),1)
 elif name in ('merchant','captain','lord'):
  # The fronts of the coats part below the belt. Keep the placket,
  # buttons, inner waistcoat and breeches separate from the long skirts.
  hem=.532
  trunk(0,hem,0);trunk(hem,1.537,1);sleeve(.966)
  gap=np.interp(y,[hem,1.11,1.346,1.55],[.123,.07,.068,.141])
  region(body&front&(u<gap)&(y>=hem)&(y<1.561),0)
  if name=='merchant':
   region(body&front&(u<.049)&(y>1.092)&(y<1.373),3)
   region(body&front&(u<gap-.009)&(y>=.53)&(y<1.092),2)
   region(body&(y>1.525)&(y<1.597),1)
   region(body&(u<.135)&(y>np.where(front,1.495+.62*u,1.56))&(y<1.628),0)
  if name=='captain':
   region((z>0)&(y>1.523)&(y<1.594),1)
   region(body&front&(u<.057)&(y>1.212)&(y<1.534),3)
   region(body&front&(u<gap-.006)&(y>.46)&(y<1.03),2)
  if name=='lord':region(arm&(y>.905)&(y<1.023),0)
 elif name=='elder':
  trunk(0,.286,0);trunk(.286,1.529,1);sleeve(.982);band(1.185,.034)
 elif name=='guard':
  trunk(0,.466,0);trunk(.466,.822,2);trunk(.822,1.483,1);band(1.135,.033)
  region(arm&(y<1.449),0)
 elif name=='archer':
  trunk(0,.47,0);trunk(.47,.738,0);trunk(.738,1.095,1);trunk(1.095,1.533,0)
  region(arm&(y<1.56),5);region(arm&((y>.889)&(y<1.123)|(abs(y-1.37)<.026)),0)
 elif name=='raider':
  trunk(0,.374,0);trunk(.374,.862,2);trunk(.862,1.318,0)
  region(arm&(y<1.425),0)
 elif name=='cutthroat':
  trunk(0,.46,0);trunk(.46,.95,2);trunk(.95,1.53,1);band(1.14,.038)
  region(body&front&(y>1.269+1.5*u)&(y<1.48+u),3)
  region(arm&(y<1.55),5)
  region((y>1.745)&(y<1.887),5)
  region(body&(u>.11)&(y>1.49)&(y<1.578),1)
 elif name=='rover':
  trunk(0,.477,0);trunk(.477,.837,2);trunk(.837,1.134,1);band(1.142,.038)
  region(arm&(y>.927)&(y<1.54),0)
 elif name=='abbess':
  trunk(.231,1.422,1);sleeve(.958);band(1.175,.018)
  region(body&(y>1.36+.67*u)&(y<1.56),0)
 return kind

# Where the bones say arm and the cloth says waistcoat, believe the cloth. From and
# to in metres up, how far out it starts, behind only, which labels may change and
# which two or three garments they are to be told apart into.
FIT={
 'cook':[(1.13,1.622,.085,0,(1,2),(1,2)),(1.46,1.625,0,1,(0,1,2),(1,2))],
 'goodwife':[(1.17,1.60,.10,0,(1,2),(1,2)),(1.46,1.60,0,1,(0,1,2),(1,2))],
 'sailor':[(1.04,1.62,.09,0,(1,3),(1,3)),(1.46,1.60,0,1,(0,1,3),(1,3))],
 'smith':[(1.30,1.55,0,0,(0,1,3),(1,3)),(1.55,1.70,.045,0,(0,1,3,5),(1,3,5)),(1.55,1.70,0,1,(0,1,3,5),(1,3,5))],
 'merchant':[(1.16,1.66,.075,0,(0,1),(0,1)),(1.44,1.60,0,1,(0,1),(0,1))]}
def fitting(name,P,N,Z,L,kind):
 x,y,z=P.T;u=abs(x);F=np.c_[L[:,0]*.7,L[:,1]*1.3,L[:,2]*1.3];was=kind.copy()
 for low,high,out,behind,may,cloth in FIT.get(name,()):
  m=(y>low)&(y<high)&(u>out)&np.isin(was,may)&((z>.0)|(not behind))
  # What each is like where nobody can mistake it.
  def like(c):
   sure=(was==c)&(y>low-.08)&(y<high)
   if c==1 and name!='merchant':sure&=(Z==2)&(u>.235)
   elif c in (2,3):sure&=(Z==1)&(u<.12)
   elif c==1:sure&=u>.2
   elif c==5:sure=(was==5)&(y>1.7)&(y<1.86)
   elif c==0:sure&=(u<.15)&(y>1.5)
   return np.median(F[sure],0) if sure.sum()>60 else None
  mid=[(c,q) for c in cloth if (q:=like(c)) is not None]
  if len(mid)<2 or m.sum()<50:continue
  d=np.stack([((F[m]-q)**2).sum(1) for _,q in mid],1);codes=np.array([c for c,_ in mid]);now=codes[d.argmin(1)]
  X=np.c_[P[m]*100,N[m]*1.2];_,j=cKDTree(X).query(X,k=36,workers=4)
  for _ in range(4):v=np.stack([(now[j]==c).sum(1) for c in codes],1);now=codes[v.argmax(1)]
  # An apron stops at the shoulder. The back of a coat is all coat.
  if name=='smith':now[(now==3)&(u[m]>.19)]=1
  if name=='merchant':now[(z[m]>.02)&(y[m]<1.545)]=1
  kind[m]=now
 if name=='lord':
  # The fur along the edges is brown and stays brown. Only the velvet is dyed.
  m=(kind==1);fur=(L[m,0]>np.median(L[m&(Z==2),0])+6.5).astype(float);_,j=cKDTree(np.c_[P[m]*100,N[m]*1.2]).query(np.c_[P[m]*100,N[m]*1.2],k=30,workers=4)
  for _ in range(3):fur=(fur[j].mean(1)>.5).astype(float)
  kind[m]=np.where(fur>0,0,1)
 if name=='smith':
  # His shirt is a good deal redder than he is.
  m=(y>1.55)&(y<1.70)&((u>.045)|(z>0));red=(L[m,1]>18).astype(float);_,j=cKDTree(np.c_[P[m]*100,N[m]*1.2]).query(np.c_[P[m]*100,N[m]*1.2],k=24,workers=4)
  for _ in range(3):red=(red[j].mean(1)>.5).astype(float)
  kind[m]=np.where(red>0,1,np.where(np.isin(kind[m],(3,4)),kind[m],5))
 if name in ('sailor','smith'):
  # White whiskers run up in front of the ear, and a cheek is a cheek.
  f=faces[name];mx,my,mz=f['mouth'];eye=np.mean([e['at'][1] for e in f['eyes']]);U=abs(x-mx);G=np.c_[L[:,0]*(1. if name=='smith' else .35),L[:,1]*2,L[:,2]*2]
  m=(U<.112)&(z<mz+.17)&(y>my-.075)&(y<eye+.01)&np.isin(was,(4,5))&np.isin(kind,(4,5))&(z<.02)
  hair=np.median(G[(was==4)&(U<.035)&(y<my-.022)&(z<mz+.05)],0);skin=np.median(G[(was==5)&(U>.02)&(U<.06)&(y>my+.022)&(y<eye-.016)&(z<mz+.07)],0)
  now=np.where(((G[m]-hair)**2).sum(1)<((G[m]-skin)**2).sum(1),4,5);now[(y[m]>my+.02)&(U[m]<.058)]=5
  _,j=cKDTree(np.c_[P[m]*100,N[m]*1.2]).query(np.c_[P[m]*100,N[m]*1.2],k=40,workers=4)
  for _ in range(4):now=np.where((now[j]==4).mean(1)>.5,4,5)
  kind[m]=now
 if name=='goodwife':
  kind[(y>1.6)&(z>-.02)&(kind==0)]=4
 return kind

def feather(name,P,labels):
 # The seam is defined on the figure, not on the UV chart. Fade dye
 # into the photographed fur, stubble or cloth at a cut, even if it
 # runs across several separate islands of the texture.
 if name not in ('lord','sailor','smith','elder','maid','goodwife','docker','merchant','archer','raider','abbess','cutthroat'):return labels
 out=labels.copy()
 for c in (1,2,3,4):
  m=(labels==c)&(P[:,1]>1.19)
  if not m.any():continue
  source=(labels!=c)&(P[:,1]>1.15)
  if not source.any():continue
  # Keep the dye right to the sewn edge on the sleeve. In the rest
  # pose the inner elbow lies almost against a different garment.
  radius=.012 if c==4 else .006
  dist=cKDTree(P[source]).query(P[m],distance_upper_bound=radius,workers=2)[0]
  t=np.minimum(dist/radius,1.)
  t=t*t*(3-2*t)
  if c==4 and name=='maid':
   # Do not expose the underlying blond at the end of a dark plait.
   t[P[m,2]>.033]=1.
  # Let grey show through dyed whiskers.
  if c==4 and name in ('lord','sailor','smith','elder'):t*=.72
  strength=np.round(t*15).astype(np.uint8)
  # A byte still suffices. The high nibble identifies the cloth when
  # the dye is partial, the low nibble gives the strength.
  out[m]=np.where(strength==15,c,(c<<4)+strength)
 return out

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
 kind=fitting(name,P,N,Z,L,seams(name,P,Z,tailor(P,Z,kind,name)))
 light=linear(C)@[.24,.68,.08];mean=[round(float(np.median(light[kind==c])),4) if (kind==c).sum()>400 else 0 for c in (1,2,3,4)]
 sheet=np.zeros(OUT,np.uint8)
 for level,box in enumerate(((0,0,1,W/H,512),(0,W/H,.25,.25*W/H,128),(.25,W/H,.25,.25*W/H,128))):
  if level:p,q,z=raster(d,level,box);m=z<255;_,j=tree.query(np.c_[p[m]*100,q[m]*2.2],k=5,workers=4);f=np.zeros(z.shape,np.uint8);v=np.stack([(kind[j]==c).sum(1) for c in range(6)],1);f[m]=v.argmax(1)
  else:
   full=np.zeros((S,S),np.uint8);full[k]=kind;v=np.stack([((full==c)&k).reshape(512,2,512,2).sum((1,3)) for c in range(6)]);m=v.sum(0)>0;f=v.argmax(0).astype(np.uint8)
  if not level:
   count=k.reshape(512,2,512,2).sum((1,3))
   p=np.nansum(pos.reshape(512,2,512,2,3),(1,3))/np.maximum(1,count[...,None])
  f[m]=feather(name,p[m],f[m])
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
