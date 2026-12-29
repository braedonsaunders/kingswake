"""Metal and walnut. Every texel of a gun knows where on the gun it lies, so its
grain runs along the stock, its edges are the ones that wear, and its corners
hold the dirt. What the modeller painted only leans on the light and dark."""
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree

TURN=np.linalg.qr(np.array([[.8,.36,-.48],[-.48,.86,.17],[.36,.1,.93]]))[0].astype(np.float32)
_a=np.arange(32)+.5;_y=1-2*_a/32;_t=_a*2.39996323;GRAD=(np.stack([np.sqrt(1-_y*_y)*np.cos(_t),_y,np.sqrt(1-_y*_y)*np.sin(_t)],1)*1.55).astype(np.float32)
def noise(p,seed=0):
 """Smooth gradient noise, about -1..1, at points already scaled to one cell"""
 p=p.astype(np.float32);b=np.floor(p);i=b.astype(np.int64);f=p-b;e=f*f*f*(f*(f*6-15)+10);res=np.zeros(len(p),np.float32)
 for c in range(8):
  o=np.array([c&1,c>>1&1,c>>2]);q=i+o;h=(q[:,0]*374761393+q[:,1]*668265263+q[:,2]*1440662683+seed*1274126177)&0xffffffff;h=((h^(h>>13))*1274126177)&0xffffffff;h=(h^(h>>16))&31
  w=np.ones(len(p),np.float32)
  for x in range(3):w*=e[:,x] if o[x] else 1-e[:,x]
  res+=w*(GRAD[h]*(f-o)).sum(1)
 return res
def layers(p,cell,n,seed=0,fall=.5):
 """Several octaves, cell in metres along each axis"""
 r=0;a=1;t=0
 q=(p/np.array(cell)).astype(np.float32)
 for i in range(n):r=r+a*noise(q*2.03**i,seed+i*17);t+=a;a*=fall;q=q@TURN if cell[0]==cell[2] else q+7.31
 return r/t*1.25
step=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,t:a+(np.asarray(b)-a)*np.asarray(t)[:,None]

class Body:
 """The gun as a lump of cells: how buried a point is, and how sharp an edge"""
 def __init__(self,points,cell):
  lo=points.min(0)-12*cell;i=((points-lo)/cell).astype(int);g=np.zeros(i.max(0)+13,bool);g[i[:,0],i[:,1],i[:,2]]=True
  g=nd.binary_closing(g,iterations=1);g=nd.binary_fill_holes(g)
  self.lo,self.cell,self.g=lo,cell,g
 def sky(self,p,n,rays=28,far=.045):
  """Share of the open half round each point, 1 in the open"""
  k=np.arange(rays)+.5;y=1-2*k/rays;a=k*2.39996323;r=np.sqrt(1-y*y);d=np.stack([r*np.cos(a),y,r*np.sin(a)],1);open_=np.zeros(len(p),np.float32);total=np.zeros(len(p),np.float32);steps=np.geomspace(2.2*self.cell,far,9);top=np.array(self.g.shape)-1
  for v in d:
   c=n@v;on=c>.05;w=c*on;hit=np.zeros(len(p),bool);q=p[on]+n[on]*self.cell*1.2;h=np.zeros(len(q),bool)
   for s in steps:j=np.clip(((q+v*s-self.lo)/self.cell).astype(int),0,top);h|=self.g[j[:,0],j[:,1],j[:,2]]
   hit[on]=h;open_+=w*~hit;total+=w
  return open_/np.maximum(total,1e-6)

def corners(p,n,size,seed=0):
 """How sharp a corner stands out at each point: 0 on the flat and on any round, 1 on a square edge"""
 pick=np.random.default_rng(seed).choice(len(p),min(len(p),900000),replace=False);q,m=p[pick],n[pick];tree=cKDTree(q);d,i=tree.query(q,22,distance_upper_bound=size,workers=-1);on=np.isfinite(d);i=np.where(on,i,0);w=on[...,None].astype(np.float32)
 mean=(m[i]*w).sum(1)/w.sum(1);turn=1-np.linalg.norm(mean,axis=1);out=((q[i]-q[:,None])*m[:,None]).sum(2)*on;out=out.sum(1)/on.sum(1);e=np.where(out<-size*.012,step(turn,.012,.1),0).astype(np.float32)
 d,i=tree.query(p,4,workers=-1);return e[i].mean(1)

def walnut(p,n,edge,sky,lean,o,seed):
 """Oiled walnut, grain along z"""
 c=o['wood'];tilt=np.radians(c['tilt'])
 if tilt:p=p@np.array([[1,0,0],[0,np.cos(tilt),-np.sin(tilt)],[0,np.sin(tilt),np.cos(tilt)]])
 q=p+np.stack([layers(p,(.03,.03,.22),2,seed),layers(p,(.03,.03,.2),2,seed+5),0*p[:,0]],1)*.011
 # Rings of a tree whose heart lies below and to one side of the blank.
 r=np.hypot(q[:,0]+.021,(q[:,1]+.13)*.92)+q[:,2]*.035;ring=r/.0046+1.1*layers(p,(.02,.02,.16),2,seed+9);f=ring-np.floor(ring);band=step(f,.05,.8)*(1-step(f,.86,1.));which=noise(np.c_[np.floor(ring)*.73,0*f,0*f+3.1],seed)
 streak=layers(p,(.0021,.0021,.07),3,seed+20);cloud=layers(p,(.014,.014,.13),3,seed+31);curl=layers(p+np.c_[0*r,0*r,cloud*.006],(.03,.012,.0075),2,seed+41)*step(cloud,-.5,.5)
 t=.42+.17*band*(.6+.4*which)+.17*streak+.2*cloud+.09*curl
 dark,mid,light=(np.array(x)/255. for x in c['tone']);dark,mid,light=dark**2.2,mid**2.2,light**2.2
 rgb=np.where((t<.5)[:,None],mix(dark,mid,np.clip(t*2,0,1)),mix(mid,light,np.clip(t*2-1,0,1)))
 pores=noise(p/np.array([.00034,.00034,.0052]),seed+50)+.45*noise(p/np.array([.00021,.00021,.0026]),seed+51);pore=step(pores,.42,.72)
 hair=noise(p/np.array([.0009,.0009,.03]),seed+52)
 rgb=rgb*(1-.55*pore)[:,None]*(1+.09*hair)[:,None]*(lean**c['lean'])[:,None]
 # Hands polish it pale on the corners and leave the corners' feet dark.
 worn=edge*step(layers(p,(.006,.006,.02),3,seed+60),-.45,.35);rgb=mix(rgb,light*1.2,worn*.5);rgb*=(.36+.64*step(sky,.1,.8))[:,None]
 dent=step(layers(p,(.0035,.0035,.009),2,seed+70),.52,.8)*.7;nick=step(noise(p/np.array([.0011,.004,.0021]),seed+71)*step(cloud,.0,.5),.72,.9)
 rgb*=(1-.35*nick)[:,None];rough=.43+.1*pore+.08*cloud+.09*(1-sky)-.07*worn+.05*hair+c['dull']
 return rgb,rough,np.zeros(len(p)),-pore*3.2e-5-dent*4e-5-nick*6e-5+hair*5e-6

STEEL={'blue':((.052,.062,.083),.31),'bright':((.40,.385,.36),.34),'grey':((.17,.17,.172),.38),'case':((.24,.24,.25),.33),'coin':((.33,.325,.31),.33),'black':((.03,.031,.034),.36)}
def steel(p,n,edge,sky,lean,kind,o,seed):
 base,rough=STEEL[kind];base=np.array(base);a=layers(p,(.012,.012,.02),4,seed+100);b=layers(p,(.0028,.0028,.004),3,seed+110);rgb=np.tile(base,(len(p),1)).astype(np.float32)
 if kind=='case':
  # Bone and charcoal leave pools of blue, straw and mouse grey.
  w=p+np.stack([a,layers(p,(.01,.01,.013),3,seed+121),layers(p,(.011,.011,.012),3,seed+122)],1)*.008;u=layers(w,(.0085,.0085,.011),2,seed+125);v=layers(w,(.007,.007,.01),2,seed+131);g=layers(w,(.02,.02,.02),2,seed+140)
  rgb=mix(rgb,(.105,.13,.175),step(u,-.12,.55)*.85);rgb=mix(rgb,(.32,.255,.175),step(-u,0.,.62)*.62);rgb=mix(rgb,(.175,.12,.115),step(v,.1,.62)*.5);rgb=mix(rgb,(.36,.355,.34),step(g,.1,.8)*.5)
 else:rgb*=(1+.1*a+.08*b)[:,None]
 bare=np.array((.43,.415,.39));worn=edge*step(a*.6+b*.7,-.42,.3)
 rub=step(layers(p,(.018,.018,.05),4,seed+150,.62),.18,.8)*(.09 if kind in('blue','black') else 0)
 wear=np.clip(worn*o.get('wear',.8)+rub*o.get('wear',.8),0,1);rgb=mix(rgb,bare,wear*(.62 if kind in('blue','black') else .8))
 # Brown in the corners, and freckles where a wet hand was not wiped off.
 deep=1-step(sky,.12,.72);rust=np.clip(deep*.7*step(b,-.5,.4)+step(b*.5+a*.8,.5,.82)*o.get('rust',.5),0,1)
 rgb=mix(rgb,(.105,.058,.032),rust*.75);rgb*=(lean**.45)[:,None]*(.3+.7*step(sky,.05,.7))[:,None]
 # Tool marks along the piece, and scratches at every angle.
 brush=noise(p/np.array([.00023,.00023,.02]),seed+160);s1=noise(np.c_[(p[:,1]*.8+p[:,2]*.6)/.00033,(p[:,1]*.6-p[:,2]*.8)/.017,p[:,0]/.012],seed+161);s2=noise(np.c_[(p[:,1]*.5-p[:,2]*.87)/.00029,(p[:,1]*.87+p[:,2]*.5)/.023,p[:,0]/.012],seed+162);scratch=np.maximum(step(s1,.66,.86),step(s2,.7,.88))*step(a,-.3,.5)
 pit=step(noise(p/np.array([.0006,.0006,.0006]),seed+163)*.7+rust*.5,.62,.9)
 rgb=mix(rgb,bare*.8,scratch*(.3 if kind in('blue','black','case') else .1))
 rough=rough+.09*a+.05*b+.03*brush+.33*rust+.06*scratch-.05*wear+.12*(1-sky)
 return rgb,rough,1-.75*step(rust,.35,.95),brush*1.6e-6-scratch*7e-6-pit*2.2e-5
def brass(p,n,edge,sky,lean,o,seed):
 a=layers(p,(.012,.012,.016),3,seed+200);b=layers(p,(.0022,.0022,.003),3,seed+210);rgb=np.tile(np.array((.60,.385,.145)),(len(p),1)).astype(np.float32);deep=1-step(sky,.15,.8);old=np.clip(.5*step(a*.7+b*.5,-.05,.6)+.85*deep,0,1)*o.get('tarnish',.8)
 rgb=mix(rgb,(.17,.092,.034),old*.8);worn=edge;rgb=mix(rgb,(.76,.53,.24),worn*.7);rgb*=(lean**.4)[:,None]
 s=noise(np.c_[(p[:,1]*.7+p[:,2]*.7)/.0003,(p[:,1]*.7-p[:,2]*.7)/.018,p[:,0]/.012],seed+220);scratch=step(s,.66,.86)
 return rgb,.27+.2*old+.05*a+.05*scratch+.1*deep,np.ones(len(p))-.3*old*deep,-scratch*8e-6-step(b,.5,.8)*8e-6
def plain(colour,rough,metal,grain=.12,cell=.002):
 def f(p,n,edge,sky,lean,o,seed):
  a=layers(p,(cell,)*3,3,seed+300);rgb=np.tile(np.array(colour,float),(len(p),1))*(1+grain*a)[:,None]*(.4+.6*sky)[:,None]*(lean**.4)[:,None]
  return rgb,rough+.1*a,np.full(len(p),float(metal)),a*1.2e-5
 return f
FINISH={'wood':walnut,'brass':brass,**{k:(lambda k:lambda p,n,e,s,l,o,seed:steel(p,n,e,s,l,k,o,seed))(k) for k in STEEL},
 'lead':plain((.21,.21,.22),.55,.9),'paper':plain((.52,.41,.25),.86,0,.16),'red':plain((.33,.028,.02),.62,0),'leather':plain((.13,.062,.03),.72,0,.3,.004),'flint':plain((.075,.065,.055),.3,0,.5,.005),'glass':plain((.012,.016,.026),.06,0,0),'hole':plain((.004,.004,.004),.9,0,0),'glow':plain((.7,.55,.3),.4,1.)}
