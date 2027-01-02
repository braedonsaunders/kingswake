"""The little animals. Measurements in mm, nose towards +Z.
Contour the pelt, ears, fingers and folded legs in one field. Sample the
coat in body space so that individual hairs and stripes cross UV seams."""
import numpy as np
from scipy.ndimage import map_coordinates
from scipy.interpolate import PchipInterpolator
from herd import Hide

def ease(t,a,b):
 v=np.clip((t-a)/(b-a),0,1)
 return v*v*(3-2*v)

def sculpt(name):
 frog=name=='frog'; chip=name=='chipmunk'
 joints={};up={};segments={}
 def bone(name,parent,a,b):
  up[name]=parent;joints[name]=np.array(a,dtype=float)
  segments[name]=np.array(b,dtype=float)
 def bind(p):
  # Give each vertex to the nearest anatomical segments. Do not let
  # the ankle take the belly with it when the hind leg straightens.
  scores=[]
  for k,o in joints.items():
   v=segments[k]-o
   d=p-o;dist=np.linalg.norm(d-np.clip((d@v)/(v@v),0,1)[:,None]*v,axis=1)
   if k[0] in 'fb':
    side=1 if k.endswith('+') else -1
    dist+=np.maximum(0,(8 if frog else 7)-side*p[:,0])*2
    dist+=np.maximum(0,p[:,1]-joints[k[0]+'u'+k[-1]][1])*1.3
   elif k.startswith('tail'):dist+=np.maximum(0,p[:,2]+54)*2
   else:
    dist=np.maximum(0,dist-(6 if frog else 13))
    dist+=np.maximum(0,(10 if frog else 22)-p[:,1])*1.7
    if frog:dist+=np.maximum(0,abs(p[:,0])-15)*1.6
   scores.append((dist+(3.1 if frog else 6))**-4)
  W=np.stack(scores,axis=1)
  return joints,up,W/W.sum(1)[:,None],list(joints)
 if frog:
  h=Hide(.42,[(-44,44),(-6,52),(-55,54)])
  h.sections([(-37,16,1,1),(-31,15,10,7),(-20,16,16,11),(-5,18,19,14),(8,21,18,15),(21,25,19,12),(31,24,16,10),(39,23,9,6),(43,23,1,1)],4)
  h.sections([(-8,13,1,1),(7,13,13,8),(21,16,15,8),(32,19,10,5),(39,21,1,1)],3)
  bone('hips',None,[0,16,-21],[0,19,0]);bone('chest','hips',[0,19,0],[0,23,15])
  bone('head','chest',[0,23,15],[0,23,41]);bone('throat','head',[0,18,15],[0,11,27])
  for s in [1,-1]:
   # Raised orbit and a continuous dorsolateral fold.
   h.oval(s*12,33,26,6,7,7,2.6)
   h.oval(s*15,35,28,4.1,4.2,4.5,1)
   h.stem([(s*11,35,23,1.6),(s*11,33,13,1.4),(s*12,30,2,1.25),(s*11,26,-12,1.2),(s*8,23,-23,.7)],1.45)
   h.oval(s*18,26,15,2.1,5.6,5.5,1.6)
   # The knee is at the front of the haunch. Shin doubles back outside
   # it, heel projects behind the pelvis, long foot returns underneath.
   h.stem([(s*9,16,-22,6),(s*18,12,-19,9),(s*20,10,-8,8.8),(s*20,9,-2,5)],3)
   h.stem([(s*20,9,-2,4.6),(s*26,9,-14,5.4),(s*25,9,-24,5.4),(s*20,7,-38,3.1)],1.5)
   h.stem([(s*20,7,-38,3.1),(s*18,4,-23,3.9),(s*19,2.7,-12,2.7)],1.3)
   h.stem([(s*12,19,11,5.6),(s*20,12,6,4.2),(s*23,9,9,4.7),(s*25,2.3,21,2.2)],2.8)
   for i in range(5):
    x=19+(i-2)*3
    h.stem([(s*19,2.7,-12,2.6),(s*x,1.6,-4,1.35),(s*(x+i-2),1,6-abs(3-i)*3,.73)],.95)
   for i in range(4):
    x=25+(i-1.5)*3.6
    h.stem([(s*25,2.3,21,2.15),(s*x,1.4,25,1.05),(s*(x+2*i-3),.84,32-abs(2-i)*2,.73)],.84)
  front=[[12,19,11],[21,10,6],[25,2,21],[25,1,31]]
  back=[[11,16,-22],[20,9,-2],[20,7,-38],[19,2,-9]]
 else:
  h=Hide(.82,[(-54,54),(-6,172),(-143,105)])
  # Rise at the shoulder, then taper continuously from zygoma to nose.
  rows=[(-71,31,1,1),(-63,33,15,19),(-47,36,24,30),(-31,38,26,33),(-7,39,24,29),(12,40,22,26),(27,46,20,26),(37,56,18,23),(47,62,20,21),(56,65,19,19),(65,65,16,16),(74,62,12,11),(83,61,7,6),(86,62,2,2)]
  h.sections(rows,8)
  h.oval(0,39,17,17,23,22,6)
  h.oval(0,62,85,4,3,2.8,1)
  bone('hips',None,[0,36,-42],[0,41,1]);bone('chest','hips',[0,41,1],[0,56,34])
  bone('neck','chest',[0,56,34],[0,64,48]);bone('head','neck',[0,64,48],[0,62,87])
  for s in [1,-1]:
   h.oval(s*14,56,54,10 if chip else 6,11,15,4)
   h.oval(s*15.2,69,65,4.8,5,5.6,1.35)
   h.oval(s*5.1,59,77,5.2,5.5,6.8,2.7)
   h.oval(s*14,81,44,5.8,11.2 if chip else 10,7.8,2.6,-.36)
   h.oval(s*17.7,84,46.7,4.2,7.6,5.9,-1,-.44)
   h.oval(s*16,27,-39,12.7,22,21,7,-.5)
   h.stem([(s*17,27,-30,10),(s*20,18,-26,8.6),(s*20,10,-48,6.1),(s*21,4,-50,3.8)],4)
   h.stem([(s*21,4,-50,3.8),(s*21,3.4,-32,3.4),(s*21,3,-21,3)],2)
   h.stem([(s*15,43,22,8),(s*16,27,14,6.8),(s*15,15,22,5.1),(s*15,3.3,30,3.3),(s*15,2.7,38,2.7)],4)
   for hind in (True,False):
    for i in range(5 if hind else 4):
     x,z=(21,-23) if hind else (15,36)
     d=i-(2 if hind else 1.5)
     h.stem([(s*x,3,z,2.75),(s*(x+d*2.4),2.1,z+5,1.6),(s*(x+d*3),1.5,z+12-abs(d)*2,1.2),(s*(x+d*3.4),.8,z+14-abs(d)*2,.7)],1.05)
  front=[[15,43,22],[16,27,14],[15,3,30],[15,2,48]]
  back=[[16,38,-43],[20,18,-26],[21,4,-50],[21,2,-12]]
  tail=np.array([(0,32,-58,6),(0,35,-81,8),(0,42,-103,9),(0,58,-120,8),(0,75,-125,7),(0,89,-123,2)] if chip else [(0,32,-58,8),(0,37,-81,13),(0,53,-94,17),(0,77,-97,19),(0,100,-90,20),(0,116,-74,18),(0,123,-54,14),(0,124,-37,5)])
  curve=PchipInterpolator(np.arange(len(tail)),tail,axis=0)
  h.stem(curve(np.arange(0,len(tail)-.99,.25)),4)
  for i in range(len(tail)-1):
   bone('tail'+str(i),'tail'+str(i-1) if i else 'hips',tail[i,:3],tail[i+1,:3])
 for side,s in [('+',1),('-',-1)]:
  for limb,points in [('f',front),('b',back)]:
   parent='chest' if limb=='f' else 'hips'
   for i,key in enumerate('ulf'):
    joint=limb+key+side
    bone(joint,parent,np.array(points[i])*[s,1,1],np.array(points[i+1])*[s,1,1])
    parent=joint
 e=dict(bind=bind,tall=.00084 if chip else .001,rough=24,tris=9400 if frog else 10700,px=1024,crease=125)
 if not frog:e['dress']=lambda sheets,level:brush(curve,len(tail)-1,chip,sheets,level)
 return *h.surface(),e,lambda p,n,c:hide(p,n,chip,frog)

def hide(p,n,chip,frog):
 rng=np.random.default_rng(516)
 x,y,z=p.T;X=abs(x)
 def noise(coords,rate):
  return map_coordinates(rng.normal(size=(56,56,56)),coords*rate,order=1,mode='grid-wrap')
 m=noise(p.T,.16);fine=noise(p.T,1.7);grain=rng.normal(size=len(y))
 def blend(c,t,q):return c+(np.asarray(t)-c)*np.clip(q,0,1)[:,None]
 if frog:
  # Green frog. A broken yellow lip and bronze membrane behind the eye.
  mottled=m+.32*noise(p.T,.53)+fine*.14
  dots=ease(mottled,-.37,-.91)
  color=blend(np.array([99.,89,53]),[83,108,49],ease(z,-13,28)+m*.27)
  color=blend(color,[38,35,20],dots*.93)
  bands=ease(np.cos(z*.58+.22*y+.27*m),.36,.98)*(X>19)*ease(2-z,0,6)
  color=blend(color,[48,39,20],bands*.68)
  ridge=ease(abs(X-(11+.06*z)),2,.41)*ease(y,19,28)*ease(23-z,0,7)
  color=blend(color,[173,147,78],ridge*.48)
  lip=y-19-.084*(z-22)+.17*fine
  color=blend(color,[199,183,116],ease(lip,1,-2)*ease(z,-19,22))
  color=blend(color,[56,45,21],ease(abs(lip),.93,.2)*ease(z,6,23))
  color=blend(color,[186,164,87],ease(11+z*.17+.4*m-y,0,3))
  membrane=np.hypot(y-26,z-15)+fine*.16
  for r,t in [(5.8,[45,35,21]),(5.1,[183,147,81]),(4.65,[111,82,49]),(1.7,[147,119,73])]:
   color=blend(color,t,(X>16)*ease(membrane,r+.5,r-.23))
  color=blend(color,[38,31,21],ease(np.hypot(X-5,z-37),1.5,.6)*(y>25))
  eye=np.hypot((y-35)*1.08,(z-28)*.93)
  side=(X>12)&(z>22)
  color=blend(color,[37,28,16],side*ease(eye,5.5,4.8))
  color=blend(color,[184,138,65],side*ease(eye,4.6,3.8))
  pupil=side*ease(np.hypot((y-35)*1.6,z-28),3.5,2.8)
  color=blend(color,[12,14,10],pupil)
  shine=side*ease(eye,4.65,4.1)
  color*= (1+.1*m+.097*fine+.045*grain+.066*n[:,1])[:,None]
  height=(.07*fine+.21*mottled-.18*dots+.03*grain)*(1-shine)
  rough=100-63*shine+10*fine
 else:
  # A dark central stripe and two dark pairs around the pale bands.
  # Measure around the back, including the curve down over the hips.
  Z=np.clip(z,-65,47)
  mid=np.interp(Z,[-65,-47,-31,-7,12,27,37,47],[32,36,38,39,40,46,56,62])
  a=np.arctan2(X,y-mid)
  hair=noise(np.array([x*1.9,(y-mid)*2,z*.38]),1.25)
  nap=noise(np.array([x,y-mid,z*.13]),.95)
  fuzz=.024*hair+.014*fine+.011*grain
  a=a+fuzz+.024*m
  color=blend(np.array([121.,84,55]),[148,84,42],ease(a,1.3,.5))
  below=ease(a,1.65,2.12)
  if chip:
   r=a*(1+.38*ease(z,-40,-66)+.19*ease(z,15,36))
   fade=ease(z,-67,-52)*ease(z,42,19)
   color=blend(color,[206,186,152],ease(abs(r-.84),.22,.13)*fade)
   color=blend(color,[43,35,28],fade*np.maximum.reduce([ease(r,.16,.085),ease(abs(r-.51),.17,.096),ease(abs(r-1.14),.18,.085)]))
  else:
   color=blend(color,[113,100,82],ease(a,.57,1.24)*.82)
   color=blend(color,[56,43,32],ease(abs(a-1.89),.14,.036)*ease(z,-41,-17)*ease(z,24,9))
  face=ease(z,25,48)
  color=blend(color,[120,94,65],face)
  # White flanks below the dark summer line, up under the jaw.
  patch=ease(a,1.86,2.01)*ease(X,26,21)*ease(z,-34,-18)*ease(y,14,23)
  throat=ease(y+fuzz*17,56,51)*ease(z,28,44)*ease(X,21,14)
  color=blend(color,[238,233,218],np.maximum.reduce([below*ease(X,19,11)*ease(z,-63,-35),patch,throat]))
  if chip:
   line=y-68+.087*(z-65)+fuzz*14
   mark=ease(X,7,15)*ease(z,36,48)*ease(z,83,72)
   color=blend(color,[216,191,148],mark*ease(abs(abs(line)-6),3.8,1.6))
   color=blend(color,[46,34,27],mark*ease(abs(line),4.1,2.5))
  color=blend(color,[184,144,102],ease(z,62,78)*ease(63-y,1,7))
  color=blend(color,[148,106,73],ease(23-y,0,20))
  color=blend(color,[81,54,42],ease(5-y,0,4))
  ear=(X>9)&(y>79)&(z>30)&(z<55)
  color=blend(color,[75,53,39],ear*.86)
  color=blend(color,[151,105,85],ear*(n[:,2]>.3)*(X<18))
  color=blend(color,[105,64,55],ease(z,84.2,86)*ease(y,59,61))
  color=blend(color,[38,22,17],ease(np.hypot(X-2.4,y-62.4),1.5,.6)*(z>84.6))
  color=blend(color,[55,39,32],ease(abs(y-56-.29*(z-79)),1.15,.3)*ease(z,73,81))
  tail=(z<-72)|((y>78)&(z<-27))
  color=blend(color,[74,58,43] if chip else [109,71,42],tail*1.)
  eye=np.hypot(y-69,(z-65)*.95)
  color=blend(color,[221,207,179],(X>10)*ease(eye+fuzz*10,7.1,6.3))
  color=blend(color,[47,29,18],(X>10)*ease(eye,6.2,5.3))
  shine=(X>11)*ease(eye,5.4,4.8)
  color=blend(color,[13,11,9],shine)
  color*= (1+.06*m+.15*nap+.145*hair+.07*grain+.07*n[:,1])[:,None]
  height=(.16*nap+.23*hair+.065*grain)*(1-shine)
  rough=211-176*shine
 catch=ease(np.hypot(y-(36.3 if frog else 70.7),z-(29.6 if frog else 67)),.96,.47)
 return blend(color,[198,196,176],catch*shine),rough,height

def brush(curve,end,chip,sheets,level):
 # Long guard hairs along the curve of the brush. Tapered cards share
 # the underlying joints and a streaked strip outside the body atlas.
 rng=np.random.default_rng(73)
 H,W=sheets[0].shape[:2];rows=H-W
 high=np.array([167,135,96] if chip else [186,144,101])
 base=np.array([49,37,28] if chip else [64,43,31])
 a=np.linspace(0,1,rows)[:,None,None]
 streaks=rng.uniform(.5,1.22,(1,W//2,1))
 sheets[0][W:,W//2:]=np.clip((base+(high-base)*a)*streaks,0,255)
 sheets[2][W:,W//2:,1]=212
 verts=[];norm=[];uv=[];tri=[];owners=[]
 count=([1310,250,36] if chip else [1740,345,44])[level]
 for i in range(count):
  t=rng.uniform(.18,end-.07)
  x,y,z,r=curve(t)
  dy,dz=curve(t,1)[1:3];d=np.hypot(dy,dz)
  forward=np.array([0,dy/d,dz/d])
  angle=rng.uniform(-np.pi,np.pi)
  out=np.array([np.sin(angle),np.cos(angle)*dz/d,-np.cos(angle)*dy/d])
  across=np.cross(forward,out)
  root=np.array([x,y,z])+out*r*.78
  length=rng.uniform(.52,1.16)*(11 if chip else 19)
  tip=root+length*(forward+.53*out+across*rng.normal(0,.11))
  width=rng.uniform(.55,1.48)*[1,1.6,2][level]
  j=len(verts);verts.extend([root-width*across,root+width*across,tip])
  norm.extend([out]*3);owners.extend(['tail'+str(int(t))]*3)
  u=rng.uniform(.53,.96)
  uv.extend([[u-.004,.81],[u+.004,.81],[u,rng.uniform(.87,.986)]])
  tri.append([j,j+1,j+2])
 # Whiskers grow just behind the nose and trail down at the tips.
 if level==0:
  for s in (-1,1):
   for i in range(9):
    start=np.array([s*7.,60+rng.uniform(-1,1),78-i*.73])
    tip=start+np.array([s*rng.uniform(19,31),i*1.9-8,rng.uniform(-7,8)])
    mid=(tip+start)/2+[0,1.6,2.5]
    j=len(verts)
    verts.extend([start-[0,.18,0],start+[0,.18,0],mid-[0,.1,0],mid+[0,.1,0],tip])
    norm.extend([[s*.6,0,.8]]*5);owners.extend(['head']*5)
    uv.extend([[.8,.83]]*5)
    for face in [[0,1,2],[2,1,3],[2,3,4]]:
     tri.append([j+t for t in (face if s<0 else face[::-1])])
 return np.array(verts),np.array(norm),np.array(uv),np.array(tri),owners
