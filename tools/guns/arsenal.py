"""The five guns: which model, which pieces move, what they are made of. All
lengths are metres once turned: right, up, and back towards the shooter."""
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from remake import normals,unit
import lathe as L
AHEAD_X=np.array([[0,0,1],[0,1,0],[-1,0,0.]]);AHEAD_Z=np.diag([-1,1,-1.])
def turned(src,size,R,shift=(0,0,0)):
 """Every mesh of the model, muzzle to -z, `size` metres long"""
 P=[(m,v@R.T,n@R.T,uv,k) for _,m,v,n,uv,k in src.parts()];z=np.concatenate([p[1][:,2] for p in P]);S=size/np.ptp(z)
 return [(m,v*S+np.array(shift),n,uv,k) for m,v,n,uv,k in P]
def bits(v,k,grid=2e-5):
 """Which loose piece each triangle belongs to, numbered as they come"""
 _,first,back=np.unique(np.round(v/grid).astype(np.int64),axis=0,return_index=True,return_inverse=True);b=back.reshape(-1)[k]
 return connected_components(coo_matrix((np.ones(len(k)*2),(np.r_[b[:,0],b[:,1]],np.r_[b[:,1],b[:,2]])),shape=(len(first),)*2),False)[1][b[:,0]]
def piece(node,mesh,finish,mat=None,pick=None,**more):
 v,n,uv,k=mesh
 if pick is not None:k=k[pick]
 used=np.unique(k);back=np.zeros(len(v),np.int64);back[used]=np.arange(len(used));k=back[k];uv=uv[used].copy();v=v[used];n=n[used]
 if mat is not None and len(k):
  # Charts laid outside the sheet come home, triangle by triangle.
  o=np.floor(uv[k].mean(1)+1e-6);_,first,again=np.unique(np.c_[k.ravel(),np.repeat(o,3,0)],axis=0,return_index=True,return_inverse=True);who=k.ravel()[first];uv=uv[who]-np.repeat(o,3,0)[first];v=v[who];n=n[who];k=again.reshape(-1,3)
 return dict(node=node,v=v,n=n,uv=uv,k=k,finish=finish,mat=mat,**more)
centre=lambda v,k:v[k].mean(1)
def zoom(*pts):z,w=zip(*pts);return lambda x:np.interp(x,z,w)

def pistol(src):
 P=[];d=src.doc;meshes=[n for n in d['nodes'] if 'mesh' in n]
 for n in meshes:
  p=d['meshes'][n['mesh']]['primitives'][0];a=p['attributes'];v=src.read(a['POSITION']).astype(float)[:,[1,2,0]];P.append((n['name'].split('_')[0],v,src.read(a['NORMAL']).astype(float)[:,[1,2,0]],src.read(a['TEXCOORD_0']).astype(float),src.read(p['indices']).reshape(-1,3).astype(np.int64)))
 z=np.concatenate([p[1][:,2] for p in P]);S=.345/np.ptp(z);res=[]
 made={'Barrel':('barrel','blue'),'Pin':('barrel','brass'),'RiflingHook':('barrel','case'),'RiflingLever':('barrel','case'),'LoadingLever':('barrel','case'),'Wedge':('barrel','blue'),'GunBody':('body','case'),'TriggerGuard':('body','brass'),'HandleSpine':('body','brass'),'HandleWood':('body','wood'),'Trigger':('trigger','blue'),'Cylinder':('cylinder','blue'),'Balls':('cylinder','lead'),'Nipples':('cylinder','grey'),'Caps':('cylinder','brass'),'Hammer':('hammer','case')}
 for name,v,n,uv,k in P:
  m=(v*S,unit(n),uv,k)
  if name=='Screws':
   front=centre(m[0],k)[:,2]<-.02;res+=[piece('barrel',m,'blue',0,front),piece('body',m,'blue',0,~front)]
  else:res.append(piece(made[name][0],m,made[name][1],0))
 return res

def repeater(src):
 P=turned(src,1.12,AHEAD_X,(.003,0,0));res=[];m=lambda i:P[i][1:]
 body=lambda p,metal:np.where((metal<.5)&((p[:,2]<-.0165)|(p[:,2]>.205)),'wood','blue')
 for i,node,fin in ((2,'bolt','bright'),(3,'cover','blue'),(4,'trigger','blue'),(5,'lever','case'),(6,'hammer','case'),(7,'body',body)):res.append(piece(node,m(i),fin,P[i][0]))
 brass,lead=L.cartridge(.0058,.033,.009);res+=[piece('round',brass,'brass',loose=True),piece('round',lead,'lead',loose=True)]
 return res

def musket(src):
 P=turned(src,1.42,AHEAD_X);res=[]
 import fast_simplification as fs
 def thin(i,which,tris,node,finish,crease=46,**more):
  _,v,n,uv,k=P[i];lab=bits(v,k);k=k[np.isin(lab,which)] if which is not None else k;used=np.unique(k);back=np.zeros(len(v),np.int64);back[used]=np.arange(len(used));dv,dn=v[used],unit(n[used]);_,first,again=np.unique(np.round(dv/2e-5).astype(np.int64),axis=0,return_index=True,return_inverse=True);a=dv[first];b=again.reshape(-1)[back[k]];b=b[(b[:,0]!=b[:,1])&(b[:,1]!=b[:,2])&(b[:,0]!=b[:,2])];o=a.min(0);s=np.ptp(a,0).max()
  if len(b)>tris:a,b=fs.simplify(((a-o)/s).astype(np.float32),b.astype(np.int32),target_count=tris,agg=3);a=a.astype(float)*s+o
  b=b.astype(np.int64);b=b[np.linalg.norm(np.cross(a[b[:,1]]-a[b[:,0]],a[b[:,2]]-a[b[:,0]]),axis=1)>1e-13];res.append(piece(node,L.finish(a,b,crease),finish,dense=(dv,dn,__import__('scipy.spatial',fromlist=['cKDTree']).cKDTree(dv)),**more))
 thin(1,[0],5600,'body','wood',60)
 thin(0,[4],1900,'body','bright');thin(0,[3],900,'body','bright');thin(0,[6],500,'body','blue');thin(0,[13,10,11,9],260,'body','blue')
 thin(0,[0],1700,'cock','bright');thin(0,[1],620,'cock','bright');thin(0,[5],420,'cock','bright');thin(0,[7],700,'cock','bright');thin(0,[8,12],420,'cock','bright');thin(0,[15],220,'cock','blue')
 thin(5,None,360,'cock','leather');thin(6,None,300,'cock','flint',30)
 thin(0,[2],1400,'frizzen','grey');thin(0,[14],160,'frizzen','blue')
 thin(2,[4],1500,'body','brass');thin(2,[2],900,'body','brass');thin(2,[0],700,'body','brass');thin(2,[7,6,8,1,9],420,'body','blue');thin(2,[3],260,'body','blue');thin(2,[5],360,'trigger','blue')
 thin(3,[0],420,'body','blue');thin(3,[3],340,'body','brass');thin(3,[2],340,'body','brass')
 # The barrel and the rod are true rounds, so they are turned afresh.
 y=.0100;res.append(piece('body',L.moved(L.tube([(-.0215,.0125),(-.0215,.0152),(-.0235,.0157),(-.052,.0157),(-.0528,.0149),(-.0545,.0149),(-.0553,.0157),(-.0575,.0157),(-.0583,.0149),(-.0600,.0154),(-.35,.0143),(-.75,.0131),(-1.038,.0125),(-1.0565,.0125),(-1.0572,.0118)],.0094,36),(0,y,0)),'bright'))
 res.append(piece('body',L.turned([(-.985,.0092),(-.985,0)],20,at=(0,y,0)),'hole',open=True))
 res.append(piece('body',L.joined(L.box((.0030,.0052,.012),(0,y+.0145,-1.030),.0009),),'brass'));res.append(piece('body',L.joined(L.box((.0056,.0034,.0085),(-.0040,y+.0166,-.1160),.0008),L.box((.0056,.0034,.0085),(.0040,y+.0166,-.1160),.0008),L.box((.0136,.0034,.0085),(0,y+.0146,-.1160),.0008)),'blue'))
 rod=[(-.300,.0030),(-.3015,.0034),(-.318,.0036),(-.3205,.0041),(-.935,.0041),(-.958,.0046),(-.974,.0068),(-.9785,.0068),(-.9795,.0060),(-.9795,0)];res.append(piece('rod',L.moved(L.turned([(-.300,0),*rod],16),(0,-.0230,0)),'grey'))
 blade=lambda v:np.c_[v[:,0]*(1-.0*v[:,2]),v[:,1],v[:,2]]
 s=[L.moved(L.tube([(0,.0132),(0,.0158),(-.003,.0164),(-.007,.0158),(-.062,.0154),(-.066,.0162),(-.070,.0162),(-.0708,.0152)],.0130,28),(0,y,-.9905)),L.box((.0034,.0075,.012),(0,y+.0185,-1.0085),.0008)]
 neck=[(-1.030+t*-.045,.0052-.0009*t) for t in np.linspace(0,1,9)];v,n,u,k=L.turned([(neck[0][0],0),*neck,(neck[-1][0],0)],12);t=np.clip((-1.030-v[:,2])/.045,0,1);v=v+np.c_[.0165+.0155*np.sin(t*np.pi/2),0*t+y-.001,0*t];s.append(L.finish(v,k,50))
 edge=np.array([[.0100,0],[-.0052,.0076],[-.0030,0],[-.0052,-.0076]]);rows=[(0,.45),(.006,.98),(.02,1.),(.30,.80),(.372,.52),(.398,.2),(.405,0)];v=[];k=[]
 for d,w in rows:v+=[(.0325+a*w*.9,y-.001+b*w*1.25,-1.073-d) for a,b in edge]
 for i in range(len(rows)-1):
  for j in range(4):a,b=i*4+j,i*4+(j+1)%4;k+=[(a,b,b+4),(a,b+4,a+4)]
 k+=[(0,2,1),(0,3,2)];v=np.array(v);k=np.array(k);k=k[np.linalg.norm(np.cross(v[k[:,1]]-v[k[:,0]],v[k[:,2]]-v[k[:,0]]),axis=1)>1e-12];c=v.mean(0);k=k if (np.cross(v[k[:,1]]-v[k[:,0]],v[k[:,2]]-v[k[:,0]])*(v[k].mean(1)*[1,1,0]-c*[1,1,0])).sum()>0 else k[:,::-1];s.append(L.finish(v,k,30));res.append(piece('blade',L.joined(*s),'bright',loose=True))
 rng=np.random.default_rng(3);v,n,u,k=L.turned([(0,0),(0,.0076),(-.0015,.0082),(-.046,.0082),(-.0485,.0062),(-.0510,.0030),(-.0540,.0036),(-.0605,.0058),(-.0612,0)],16);a=np.arctan2(v[:,1],v[:,0]);v=v*(1+np.c_[1,1,0]*(.10*np.sin(a*5+v[:,2]*160)*np.clip((-v[:,2]-.040)/.02,.15,1))[:,None]);res.append(piece('charge',L.finish(v,k,50),'paper',loose=True))
 return res

def shotgun(src):
 P=turned(src,1.1,AHEAD_X);m=lambda i:P[i][1:];y=.0742;r=.0163;res=[]
 stock=lambda p,metal:np.where(metal<.5,'wood',np.where(p[:,1]<.0235,'blue','coin'))
 fore=lambda p,metal:np.where(metal<.5,'wood','coin')
 for i,node,fin in ((0,'trigger','blue'),(1,'body',stock),(2,'latch','coin'),(3,'barrels',fore),(4,'body','coin'),(5,'barrels','blue')):res.append(piece(node,m(i),fin,P[i][0]))
 res.append(piece('barrels',L.turned([(-.0021,0),(-.0019,.0008),(-.0010,.0018),(0,.0021),(.0010,.0018),(.0019,.0008),(.0021,0)],14,at=(0,.0880,-.4980)),'brass'))
 for s in (-1,1):
  res.append(piece('barrels',L.turned([(.0972,.0159),(.0982,.0155),(.0982,.0104),(.0975,.0101)],30,at=(s*r,y,0)),'grey',open=True))
  v,n,u,k=L.turned([(.0975,.0101),(.070,.0099),(.030,.0096),(.030,0)],22,at=(s*r,y,0));res.append(piece('barrels',(v,-n,u,k[:,::-1]),'hole',open=True))
  v,n,u,k=L.turned([(-.4600,0),(-.4600,.0092),(-.5085,.0094)],22,at=(s*r*.985,y,0));res.append(piece('barrels',(v,-n,u,k[:,::-1]),'hole',open=True))
  h,c=L.shell();at=(s*r,y,.0990);res+=[piece('shell'+'lr'[s>0],L.moved(h,at),'brass',loose=True),piece('shell'+'lr'[s>0],L.moved(c,at),'red',loose=True)]
 return res

def rifle(src):
 P=turned(src,1.28,AHEAD_Z);m=lambda i:P[i][1:];res=[]
 body=lambda p,metal:np.where(metal<.5,'wood',np.where((p[:,2]>.19)&(p[:,2]<.33),'case','blue'))
 for i,node,fin in ((1,'block','bright'),(2,'block','bright'),(3,'hammer','bright'),(4,'trigger','blue'),(5,'body',body)):res.append(piece(node,m(i),fin,P[i][0]))
 y=.1050;barrel=[(.3010,.0104),(.3005,.0113),(.2985,.0117),(.2800,.0117),(.2785,.0113),(.2770,.0113),(.2755,.0117),(.2700,.0117),(.2670,.0099),(.2640,.0095),(-.1180,.0095),(-.1210,.0100),(-.1230,.0112),(-.1450,.0112),(-.1465,.0116),(-.1500,.0116),(-.1510,.0108)]
 cut=lambda a,b:[q for q in barrel if a>=q[0]>=b]
 res.append(piece('body',L.moved(L.turned(cut(.2700,-.1230),40),(0,y,0)),'black'));res.append(piece('body',L.moved(L.turned([(.2980,.0092),*cut(.302,.2690)],40),(0,y,0)),'brass'));res.append(piece('body',L.moved(L.turned([*cut(-.1205,-.16),(-.1480,.0090)],40),(0,y,0)),'brass'))
 res.append(piece('body',L.moved(L.turned([(.2980,.0093),(.2972,.0050),(.2970,0)],32),(0,y,0)),'glass',open=True));res.append(piece('body',L.moved(L.turned([(-.1480,.0092),(-.1470,.0050),(-.1467,0)],32),(0,y,0)),'glass',open=True))
 for z,top in ((.2020,.0715),(-.0880,.0690)):
  res.append(piece('body',L.moved(L.tube([(.0068,.0096),(.0068,.0120),(.0060,.0127),(-.0060,.0127),(-.0068,.0120),(-.0068,.0096)],.0094,40),(0,y,z)),'brass'))
  foot=lambda v:v*np.c_[np.interp(v[:,1],[-.013,.004,.013],[1.35,.72,.8]),np.ones((len(v),2))];res.append(piece('body',L.box((.0130,y-.0085-top+.004,.0150),(0,(y-.0085+top-.004)/2,z),.0011,foot),'brass'))
  for s in (-1,1):res.append(piece('body',L.moved(L.turned([(0,0),(0,.0030),(s*.0008,.0036),(s*.0030,.0036),(s*.0036,.0030),(s*.0036,0)],14,'x'),(s*.0060,(y+top)/2-.004,z)),'blue'))
  res.append(piece('body',L.moved(L.turned([(0,.0024),(.0030,.0024),(.0032,.0040),(.0062,.0040),(.0066,.0034),(.0066,0)],16,'y'),(0,y+.0118,z)),'blue'))
 res.append(piece('body',L.moved(L.turned([(0,.0036),(.0022,.0036),(.0024,.0054),(.0074,.0054),(.0080,.0046),(.0080,0)],18,'y'),(0,y+.0090,.085)),'brass'))
 brass,lead=L.cartridge(.0068,.050,.019);res+=[piece('round',brass,'brass',loose=True),piece('round',lead,'lead',loose=True)]
 return res

W=lambda dull=0.,lean=.35,tilt=0,tone=((40,22,13),(98,56,33),(155,100,60)):dict(dull=dull,lean=lean,tilt=tilt,tone=tone)
GUNS={
 'pistol':dict(of='af111f35',take=pistol,seed=1,cell=.0006,far=3600,grip=(0,-.0120,.1255),zoom=zoom((-.2,1),(-.03,1.1),(.0,1.4),(.1,1.4),(.2,1.1)),
  pins=dict(hammer=(0,.0190,.0857),trigger=(0,.0128,.0718),cylinder=(0,.0403,.0467),barrel=(0,.0403,0)),
  points=dict(muzzle=(0,.0525,-.1700),front=(0,.0636,-.1595),rear=(0,.0660,.0650),fore=(0,-.0200,.1100)),make=dict(wear=.75,wood=W(tilt=-58,tone=((44,22,12),(104,57,31),(158,98,56))))),
 'repeater':dict(of='c781f7f4',take=repeater,seed=2,cell=.0011,far=3600,grip=(0,.0430,.2400),zoom=zoom((-.56,.7),(-.28,.8),(-.05,1.7),(.1,2.2),(.25,2.),(.34,.8),(.56,.5)),
  pins=dict(hammer=(0,.0362,.1930),trigger=(0,.0420,.1750),lever=(0,.0330,.1260),bolt=(0,.0905,.1300),cover=(0,.1030,.0570),round=(0,0,0)),
  points=dict(muzzle=(0,.0920,-.5610),front=(0,.1108,-.5350),rear=(0,.1125,-.0710),fore=(0,.0500,-.1050),gate=(.0135,.0685,.0800),port=(0,.1050,.0600)),make=dict(wear=.8,wood=W(tone=((40,17,10),(104,49,26),(164,92,48))))),
 'musket':dict(of='534ede34',take=musket,seed=3,cell=.0012,far=3800,grip=(0,-.0270,.0880),zoom=zoom((-1.06,.6),(-.4,.7),(-.16,1.7),(.0,2.3),(.07,2.),(.16,.8),(.36,.5)),
  pins=dict(cock=(.0300,-.0070,.0192),frizzen=(.0250,.0140,-.0650),trigger=(0,-.0400,.0170),rod=(0,-.0230,-.9795),charge=(0,0,-.0300),blade=(0,.0100,-1.0600)),
  points=dict(muzzle=(0,.0100,-1.0580),front=(0,.0271,-1.0300),rear=(0,.0272,-.1160),fore=(0,-.0280,-.2300),pan=(.0250,.0230,-.0480)),make=dict(wear=.8,rust=.8,wood=W(dull=.07,tone=((52,30,17),(118,74,43),(170,118,72))))),
 'scatter':dict(of='04741a40',take=shotgun,seed=4,cell=.0011,far=3400,relief=1.3,grip=(0,.0280,.2250),zoom=zoom((-.51,.6),(-.25,.8),(-.05,1.5),(.03,2.1),(.17,2.1),(.24,1.6),(.32,.8),(.6,.5)),
  pins=dict(barrels=(0,.0480,.0310),latch=(0,.0800,.1180),trigger=(0,.0220,.1480),shelll=(-.0163,.0742,.0990),shellr=(.0163,.0742,.0990)),
  points=dict(muzzle=(0,.0735,-.5110),front=(0,.0895,-.4980),rear=(0,.0925,.0900),fore=(0,.0330,-.0800)),make=dict(wear=.7,wood=W(lean=.12,tone=((36,20,13),(92,55,33),(150,99,60))))),
 'rifle':dict(of='bffcd03c',take=rifle,seed=5,cell=.0012,far=4200,grip=(0,.0180,.3520),zoom=zoom((-.63,.6),(-.25,.7),(-.1,1.2),(.05,1.4),(.2,2.2),(.31,2.2),(.37,1.3),(.45,.7),(.66,.5)),
  pins=dict(block=(0,.0436,.2465),hammer=(0,.0260,.2817),trigger=(0,.0100,.2925),round=(0,0,0)),
  points=dict(muzzle=(0,.0638,-.6240),front=(0,.1050,-.1500),rear=(0,.1050,.3010),fore=(0,.0280,.0200),breech=(0,.0642,.2400)),make=dict(wear=.75,wood=W(lean=.2,tone=((36,18,11),(94,51,29),(152,96,55))))),
}
