"""The two heirloom rifles: which model, which pieces move, what they are made of. All
lengths are metres once turned: right, up, and back towards the shooter."""
import numpy as np
import lathe as L
AHEAD_X=np.array([[0,0,1],[0,1,0],[-1,0,0.]]);AHEAD_Z=np.diag([-1,1,-1.])
def turned(src,size,R,shift=(0,0,0)):
 """Every mesh of the model, muzzle to -z, `size` metres long"""
 P=[(m,v@R.T,n@R.T,uv,k) for _,m,v,n,uv,k in src.parts()];z=np.concatenate([p[1][:,2] for p in P]);S=size/np.ptp(z)
 return [(m,v*S+np.array(shift),n,uv,k) for m,v,n,uv,k in P]
def piece(node,mesh,finish,mat=None,pick=None,**more):
 v,n,uv,k=mesh
 if pick is not None:k=k[pick]
 used=np.unique(k);back=np.zeros(len(v),np.int64);back[used]=np.arange(len(used));k=back[k];uv=uv[used].copy();v=v[used];n=n[used]
 if mat is not None and len(k):
  # Charts laid outside the sheet come home, triangle by triangle.
  o=np.floor(uv[k].mean(1)+1e-6);_,first,again=np.unique(np.c_[k.ravel(),np.repeat(o,3,0)],axis=0,return_index=True,return_inverse=True);who=k.ravel()[first];uv=uv[who]-np.repeat(o,3,0)[first];v=v[who];n=n[who];k=again.reshape(-1,3)
 return dict(node=node,v=v,n=n,uv=uv,k=k,finish=finish,mat=mat,**more)
def zoom(*pts):z,w=zip(*pts);return lambda x:np.interp(x,z,w)

def repeater(src):
 P=turned(src,1.12,AHEAD_X,(.003,0,0));res=[];m=lambda i:P[i][1:]
 body=lambda p,metal:np.where((metal<.5)&((p[:,2]<-.0165)|(p[:,2]>.205)),'wood','blue')
 for i,node,fin in ((2,'bolt','bright'),(3,'cover','blue'),(4,'trigger','blue'),(5,'lever','case'),(6,'hammer','case'),(7,'body',body)):res.append(piece(node,m(i),fin,P[i][0]))
 brass,lead=L.cartridge(.0058,.033,.009);res+=[piece('round',brass,'brass',loose=True),piece('round',lead,'lead',loose=True)]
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
 'repeater':dict(of='c781f7f4',take=repeater,seed=2,cell=.0011,far=3600,grip=(0,.0430,.2400),zoom=zoom((-.56,.7),(-.28,.8),(-.05,1.7),(.1,2.2),(.25,2.),(.34,.8),(.56,.5)),
  pins=dict(hammer=(0,.0362,.1930),trigger=(0,.0420,.1750),lever=(0,.0330,.1260),bolt=(0,.0905,.1300),cover=(0,.1030,.0570),round=(0,0,0)),
  points=dict(muzzle=(0,.0920,-.5610),front=(0,.1108,-.5350),rear=(0,.1125,-.0710),fore=(0,.0500,-.1050),gate=(.0135,.0685,.0800),port=(0,.1050,.0600)),make=dict(wear=.8,wood=W(tone=((40,17,10),(104,49,26),(164,92,48))))),
 'rifle':dict(of='bffcd03c',take=rifle,seed=5,cell=.0012,far=4200,grip=(0,.0180,.3520),zoom=zoom((-.63,.6),(-.25,.7),(-.1,1.2),(.05,1.4),(.2,2.2),(.31,2.2),(.37,1.3),(.45,.7),(.66,.5)),
  pins=dict(block=(0,.0436,.2465),hammer=(0,.0260,.2817),trigger=(0,.0100,.2925),round=(0,0,0)),
  points=dict(muzzle=(0,.0638,-.6240),front=(0,.1050,-.1500),rear=(0,.1050,.3010),fore=(0,.0280,.0200),breech=(0,.0642,.2400)),make=dict(wear=.75,wood=W(lean=.2,tone=((36,18,11),(94,51,29),(152,96,55))))),
}
