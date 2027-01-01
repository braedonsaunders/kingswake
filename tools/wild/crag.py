"""Gale-Breaker. Distances in metres, forward +z. The same long
finger that carries the sail in flight plants on the rock on landing."""
import numpy as np
from herd import Hide
from great import fade,mix
from lake import grainAt

def bind(p):
 x,y,z=p.T
 bones={};up={};weights={}
 def bone(key,parent,p,w):
  bones[key]=np.array(p);up[key]=parent
  if parent:
   w=w*weights[parent];weights[parent]-=w
  weights[key]=w
 bone('hips',None,[0,1.46,-.23],np.ones(len(x)))
 for s in [-1,1]:
  a=s*x;k=str(s)
  bone('wing'+k,'hips',[s*.54,1.82,.47],fade(a,.43,.91)*fade(y,.82,1.23))
  bone('wrist'+k,'wing'+k,[s*2.67,1.71,1.22],fade(a,2.23,3.04))
  bone('tip'+k,'wrist'+k,[s*4.88,1.7,.72],fade(a,4.45,5.34))
  bone('leg'+k,'hips',[s*.42,1.21,-.22],fade(y,1.41,.83)*fade(a,.03,.39))
  bone('foot'+k,'leg'+k,[s*.53,.36,-.07],fade(y,.48,.22))
 bone('neck','hips',[0,1.94,.69],fade(z,.59,1.43)*fade(y,1.41,2.13))
 bone('head','neck',[0,2.41,1.43],fade(z,1.07,1.52))
 bone('jaw','head',[0,2.31,1.8],fade(y,2.356,2.283)*fade(z,1.77,2.02)*fade(z,2.39,2.26))
 for i in range(3):
  d=-.93-i*.73
  bone('tail'+str(i),'hips' if not i else 'tail'+str(i-1),[0,1.4,d],fade(z,d+.29,d-.29))
 return bones,up,np.array(list(weights.values())).T,list(bones)

def sculpt(name):
 h=Hide(.021,[(-6.59,6.59),(-.08,3.23),(-3.58,2.77)])
 oval,stem=h.oval,h.stem
 h.sections([(-3.45,1.61,.016,.016),(-3.02,1.58,.13,.086),(-2.51,1.45,.112,.11),(-1.89,1.38,.222,.19),(-1.33,1.44,.31,.26),(-.34,1.49,.632,.62),(.38,1.62,.74,.81),(.83,1.8,.561,.61),(1.18,2.13,.384,.42),(1.54,2.45,.441,.46),(1.83,2.45,.435,.435),(2.12,2.44,.21,.21),(2.2,2.43,.04,.03)],.063)
 # Two separate mandibles and a hook below the cutting edge.
 stem([(0,2.48,1.97,.201),(0,2.51,2.232,.174),(0,2.437,2.39,.131),(0,2.286,2.475,.078),(0,2.145,2.432,.014)],.036)
 stem([(0,2.263,1.92,.136),(0,2.227,2.18,.102),(0,2.25,2.359,.031)],.03)
 for s in [-1,1]:
  oval(s*.312,2.555,1.936,.087,.068,.066,.015)
  stem([(s*.134,2.553,2.074,.058),(s*.337,2.635,1.93,.073),(s*.432,2.707,1.638,.046),(s*.413,2.82,1.276,.012)],.034)
  # Cheek fans sweep back from the eye stripe.
  for j in range(6):
   stem([(s*.3,2.55-.076*j,1.69,.086),(s*.49,2.67-.106*j,1.14,.045),(s*(.48+.054*np.sin(j)),2.76-.13*j,.62+.34*np.cos(j*1.31),.013)],.04)
  for j in range(5):
   stem([(s*.06,1.51,-2.26,.06),(s*(.061+.067*j),1.54,-3.46+.112*j,.014)],.018)
  oval(s*.459,1.136,-.19,.332,.49,.445,.083,-.28)
  stem([(s*.483,1.04,.015,.226),(s*.552,.708,-.358,.13),(s*.57,.248,-.024,.097),(s*.57,.168,.08,.12)],.048)
  for j in [-1,0,1,2]:
   dx,dz=(j*.211,.54-.083*abs(j)) if j<2 else (.076,-.32)
   stem([(s*.558,.157,.066,.092),(s*(.566+dx*.61),.117,dz*.62,.077),(s*(.569+dx),.16,dz,.059),(s*(.57+dx*1.12),.109,dz*1.21,.04),(s*(.57+dx*1.13),.014,dz*1.29,.013)],.021)
  # The elbow sweeps aft. The first claw projects in front of the wrist.
  stem([(s*.453,1.77,.565,.417),(s*1.586,1.91,.287,.242),(s*2.69,1.69,1.218,.167),(s*4.16,1.74,1.04,.095),(s*5.39,1.746,.788,.067),(s*6.49,1.638,-.196,.014)],.058)
  stem([(s*2.615,1.664,1.18,.13),(s*2.741,1.733,1.454,.085),(s*2.817,1.689,1.56,.069),(s*2.897,1.548,1.602,.012)],.019)
 # Scalloped webs, cambered across the chord. Six unequal finger bones.
 X=np.array([.29,.83,1.53,2.18,2.69,3.32,4.16,4.81,5.39,5.98,6.49])
 front=np.array([.6,.57,.32,.83,1.22,1.15,1.04,.91,.788,.26,-.196])
 back=np.array([-.81,-1.15,-1.35,-1.15,-1.53,-1.104,-1.68,-.96,-1.37,-.53,-.196])
 def web(x,y,z):
  a=abs(x);f=np.interp(a,X,front);b=np.interp(a,X,back)
  v=np.clip((f-z)/np.maximum(.04,f-b),0,1)
  mid=np.interp(a,X,[1.78,1.827,1.91,1.79,1.69,1.71,1.74,1.75,1.746,1.69,1.638])+.124*np.sin(v*3.14)-.218*v*v
  depth=.036+.086*fade(a,3.67,1.41)+.06*(1-v)**2
  return np.maximum.reduce([abs(y-mid)-depth,np.maximum(z-f,b-z)+0*y,np.maximum(.34-a,a-6.49)+0*y+0*z])
 h.stamp([-6.5,1.18,-1.79],[6.5,2.34,1.36],web,.041)
 for s in [-1,1]:
  for j in (2,4,6,8,9):
   stem([(s*2.67,1.68,1.1,.103),(s*(.55*X[j]+1.2),1.74,back[j]*.43+.47,.072),(s*X[j],1.49,back[j],.022)],.047)
  for j in range(18):
   x=.57+.151*j
   stem([(s*x,1.725,.23,.159),(s*(x+.291),1.593,-.82,.111),(s*(x+.471),1.306,-1.81+.34*np.sin(.39*j)+.115*np.sin(8*j),.018)],.027)
 def paint(p,n,c):
  x,y,z=p.T;a=abs(x);wide=a>.8
  d,f,g=grainAt(p)
  bark=np.sin(19*y+7*z+2*d)+np.cos(21*x+11*z)
  pale=(y<1.57+.084*bark)&(z>-.7)|(y>1.93+.06*bark)&(z>1.05)
  col=np.where(pale[:,None],[167.,151,129],[77.,56,40])
  bars=(np.cos(9*z+2.6*a+2*d)>.41)&((z<-.55)|(a>.72))
  col[bars]*=[.58,.62,.69]
  col[wide&(a>3.08+.19*bark)]=[108,69,53]
  # A patch cut across the weft of a tanbark sail. Old and new seams.
  patch=(x>3.63+.29*z)&(x<4.97+.26*z)&(z<.78)&(z>-.88)
  col[patch]=[146,121,84]
  ribs=np.abs(np.sin(9*np.arctan2(a-2.7,1.6-z)))
  col[(a>3.1)&(ribs<.083)]*=.61
  col[patch]*=(.89+.08*np.cos(222*x[patch])+.07*np.cos(149*z[patch]))[:,None]
  seam=np.minimum(abs(x-3.63-.29*z),abs(x-4.97-.26*z))<.05
  col[patch&(seam|(z>.72)|(z<-.82))]=[76,46,26]
  mask=(z>1.02)&(y>2.21)&(abs(y-2.51-.108*(z-1.83))<.095)&(a>.26)
  col[mask]=[38,27,22]
  eye=np.hypot((a-.335)*.83-(z-1.953)*.55,y-2.556)
  col[(eye<.059)&(z>1.85)&(a>.25)]=[179,112,34]
  col[(eye<.033)&(z>1.85)&(a>.25)]=[11,9,7]
  col[(z>2.058)&(y>2.081)]=[96,72,48]
  nostril=np.hypot((z-2.178)*.91,(y-2.537)*1.61)<.048
  col[nostril&(a>.1)]=[25,17,14]
  col[z>2.168+.095*(y-2.34)]=[40,34,27]
  col[(y<.79)&(z>-.68)]=[186,121,42]
  col[(y<.155)&(z>-.66)&((z>.384)|(z<-.24))]=[36,25,18]
  striae=np.sin(237*y+33*f+93*x+137*z)
  col*=(1+.115*striae*fade(a,3.29,2.62))[:,None]
  return col*(1+.082*d+.093*f+.081*g+.061*bark)[:,None]
 return (*h.surface(),dict(tall=1,bind=bind,px=2048,tris=32800,rough=167,dress=plumage),paint)

def plumage(sheets,level):
 # Three courses of overlapping coverts. Bow the vanes away from the
 # quill and paint pale bars and a narrower line down each shaft.
 rng=np.random.default_rng(247)
 P=[];N=[];K=[];T=[];rig=[]
 w=sheets[0].shape[1]
 y,x=np.mgrid[:w//4,:w//2]/(w//4)
 a=x%1-.5;v=y+.18*abs(a)
 dye=np.where((x<1)[:,:,None],[82.,57,39],[171.,151,115])
 grain=1+.09*np.sin(390*v)+.07*np.sin(129*v)+.27*(abs(a)<.023)+.34*(v>.87)-.31*(abs(v-.73)<.063)
 sheets[0][w:,w//2:]=np.clip(dye*grain[:,:,None],0,255)
 def pen(root,tip,width,normal,bone,pale):
  u=np.array(root);d=np.array(tip)-u
  n=np.array(normal);n=n/np.linalg.norm(n)
  b=np.cross(d,n);b/=np.linalg.norm(b)
  for j in range(4):
   t=[0,.45,.81,1][j]
   for s in [-1,0,1]:
    m=len(P)
    P.append(u+t*d+b*width*s*[.38,1,.76,.041][j]+n*width*(.59*np.sin(t*3.14159)-.31*abs(s)))
    N.append(n+.23*s*b);T.append([.625+.25*pale+s*.107,.804+.176*t]);rig.append(bone)
    if j and s>-1:K.extend([[m-4,m-3,m],[m-4,m,m-1]])
 for s in [-1,1]:
  for j in range(3-level):
   for i in range(22):
    a=i*.086
    z=.24-j*.37+.055*np.sin(i)
    f=.78-.205*j-.29*a
    pen([s*(.55+a),1.82,z+f],[s*(1.03+a),2.15-.24*j+rng.uniform(-.07,.07),z-.83-rng.random()*.23],.107,[.22*s,1,.14],'wing'+str(s),int(j==2 and i%4==0))
    pen([s*(.55+a),1.83,z+f],[s*(.89+a),1.54-.19*j+rng.uniform(-.08,.07),z-.71-rng.random()*.34],.104,[.11*s,-1,.45],'wing'+str(s),int(j==1 and i%3==0))
  for j in range(3-level):
   for i in range(13):
    a=i*.177
    u=np.sin(a);v=np.cos(a)
    pen([s*.34*u,2.437+.373*v,1.88-j*.187],[s*.51*u,2.38+.53*v+rng.uniform(-.05,.06)-.081*j,1.21-.23*j-rng.random()*.23],.069,[u*s,v,0],'head',int(i<6 or i>9))
  for j in range(4-level):
   for i in range(9):
    a=i*.155
    u=np.sin(a);v=np.cos(a)
    pen([s*u*.51,2.17-.224*j,.43+v*.79-.167*j],[s*u*.74,1.61-j*.225-rng.random()*.15,.28+v*.97-.125*j],.081,[s*u,-.33,v],'hips',int(i<5 and (i+j)%5!=1))
 return np.array(P),np.array(N),np.array(T),np.array(K),rig
