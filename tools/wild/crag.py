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
  bone('wrist'+k,'wing'+k,[s*2.67,1.71,1.22],fade(a,2.16,2.65))
  bone('leg'+k,'hips',[s*.42,1.21,-.22],fade(y,1.41,.83)*fade(a,.03,.39))
  bone('foot'+k,'leg'+k,[s*.53,.36,-.07],fade(y,.48,.22))
 bone('neck','hips',[0,1.94,.69],fade(z,.59,1.43)*fade(y,1.41,2.13))
 bone('head','neck',[0,2.41,1.43],fade(z,1.07,1.52))
 bone('jaw','head',[0,2.31,1.8],fade(y,2.356,2.283)*fade(z,1.77,2.02)*fade(z,2.64,2.53))
 bone('ruff','neck',[0,2.22,.97],0)
 bone('nape','head',[0,2.56,1.7],0)
 for i in range(3):
  d=-.93-i*.73
  bone('tail'+str(i),'hips' if not i else 'tail'+str(i-1),[0,1.4,d],fade(z,d+.29,d-.29))
 return bones,up,np.array(list(weights.values())).T,list(bones)

def sculpt(name):
 h=Hide(.017,[(-6.59,6.59),(-.08,3.23),(-3.58,3.08)])
 oval,stem=h.oval,h.stem
 h.sections([(-3.45,1.61,.016,.016),(-3.02,1.58,.13,.086),(-2.51,1.45,.112,.11),(-1.89,1.38,.222,.19),(-1.33,1.44,.31,.26),(-.34,1.49,.632,.62),(.38,1.62,.74,.81),(.83,1.8,.561,.61),(1.18,2.13,.444,.535),(1.47,2.414,.45,.442),(1.71,2.43,.414,.399),(1.92,2.42,.327,.304),(2.14,2.393,.213,.221)],.083)
 # The cere sits above a long cutting edge, with the lower jaw set inside.
 h.sections([(1.82,2.427,.269,.176),(2.09,2.473,.223,.176),(2.29,2.477,.192,.163),(2.47,2.44,.154,.153),(2.61,2.384,.102,.116),(2.678,2.32,.04,.067)],.033)
 stem([(0,2.38,2.566,.119),(0,2.297,2.612,.093),(0,2.18,2.637,.061),(.018,2.08,2.611,.037),(.028,2.025,2.576,.013)],.031)
 oval(-.038,2.085,2.57,.042,.049,.064,-.012)
 h.sections([(1.76,2.227,.25,.128),(2.16,2.218,.194,.069),(2.4,2.214,.105,.059),(2.548,2.228,.038,.035)],.019)
 for s in [-1,1]:
  # A broad, low brow, swept up at the temple. Cut the socket and nares.
  stem([(s*.131,2.615,2.08,.042),(s*.254,2.632,2.021,.069),(s*.352,2.62,1.955,.076),(s*.406,2.704,1.745,.047),(s*.29,2.727,1.39,.023)],.035)
  oval(s*.324,2.673,1.897,.083,.048,.15,.022,.37)
  oval(s*.417,2.69,1.851 if s==1 else 1.976,.047,.069,.028,-.014,.38)
  stem([(s*.185,2.322,2.183,.032),(s*.269,2.309,2.002,.04),(s*.328,2.297,1.883,.021)],.014)
  oval(s*.348,2.535,1.961,.09,.079,.105,-.014)
  oval(s*.182,2.553,2.226,.047,.028,.062,-.01,.36)
  for j in range(5):
   stem([(s*.06,1.51,-2.26,.06),(s*(.061+.067*j),1.54,-3.46+.112*j,.014)],.018)
  oval(s*.459,1.136,-.19,.332,.49,.445,.083,-.28)
  stem([(s*.483,1.04,.015,.226),(s*.552,.708,-.358,.13),(s*.57,.248,-.024,.097),(s*.57,.168,.08,.12)],.048)
  for j in [-1,0,1,2]:
   dx,dz=(j*.211,.54-.083*abs(j)) if j<2 else (.076,-.32)
   stem([(s*.558,.157,.066,.092),(s*(.566+dx*.61),.117,dz*.62,.077),(s*(.569+dx),.16,dz,.059),(s*(.57+dx*1.12),.109,dz*1.21,.04),(s*(.57+dx*1.13),.014,dz*1.29,.013)],.021)
  # The elbow sweeps aft. The first claw projects in front of the wrist.
  stem([(s*.453,1.77,.565,.417),(s*1.586,1.91,.287,.242),(s*2.65,1.71,1.22,.172)],.058)
  stem([(s*2.615,1.664,1.18,.13),(s*2.741,1.733,1.454,.085),(s*2.817,1.689,1.56,.069),(s*2.897,1.548,1.602,.012)],.019)
 # The skin between these fingers is a single sheet with the same
 # lighting as a sail. The joints are also the ribs of that sheet.
 fingers=[]
 for i,(x,z) in enumerate([(2.48,-1.41),(3.55,-1.64),(4.49,-1.53),(5.69,-1.14),(6.49,-.27)]):
  hand=np.array([2.65,1.71,1.22])
  end=np.array([x,1.51+.045*i,z])
  wrist=hand*.53+end*.47+np.array([.058,.084,.47 if i==4 else .05])
  distal=hand*.223+end*.777+np.array([.04,.064,.45 if i==4 else .056])
  line=[hand,wrist,distal,end]
  fingers.append([np.round(p,4).tolist() for p in line])
  for s in [-1,1]:
   stem([(s*u,v,w,r*(1.31 if i==4 else 1)) for (u,v,w),r in zip(line,[.09,.052,.038,.012])],.021)
   for (u,v,w),r in [(wrist,.079),(distal,.054)]:
    oval(s*u,v,w,r,r*.86,r*1.26,.023)
 for s in [-1,1]:
  for j in range(6):
   x=2+.102*j
   stem([(s*x,1.845-.021*j,.601+.093*j,.125),(s*x,1.73,.13,.125)],.065)
  # The brachial web and long primaries close the gap at the elbow.
  for j in range(16):
   x=.56+.118*j
   stem([(s*x,1.795,.23,.149),(s*(x+.066),1.72,-.63,.137),(s*(x+.126),1.49,-1.31+.17*np.sin(.37*j),.028)],.083)
  stem([(s*1.5,1.76,.27,.175),(s*2.54,1.731,1.12,.146),(s*2.53,1.736,-.58,.062)],.07)
 # Reserve more of the same atlas for the eye, cheek and cutting edge.
 def swell(p):
  return 1+2.25*fade(p[:,2],1.21,1.74)*fade(p[:,1],1.96,2.25)
 def paint(p,n,c):
  x,y,z=p.T;a=abs(x)
  d,f,g=grainAt(p)
  # Scutes lie in offset courses over the shoulder. Lichen favours
  # the raised edges, with a dark halo around each bleached island.
  u=z*16+d*.14+.53*x
  v=y*21+4.6*x+.15*f
  scute=np.hypot((u+.5*np.floor(v))%1-.5,v%1-.49)
  chips=np.sin(9*x+6*z+2*d)+np.cos(14*y+3*f)+.63*np.sin(25*z+3*g)
  col=np.where((y<1.58+.12*chips)[:,None],[78.,80,76],[58.,63,66])
  col*=np.where(scute[:,None]>.46,.69,1+.12*np.cos(scute[:,None]*7))
  # Dark weathered knuckles and horn ridges.
  col[a>2.6]=[48,45,42]
  bone=(a>2.61)&(n[:,1]>.51)
  col[bone]=[87,81,69]
  pale=(chips>1.12)&(n[:,1]>.31)&(a<2.53)&(z<1.19)
  col[pale]=[102,105,81]
  col[pale&(chips>1.58)]=[142,142,116]
  col[(y>2.12)&(z>1.01)]=[83,82,75]
  socket=(z>1.71)&(a>.226)&(np.hypot(y-2.544,z-1.94)<.139)
  col[socket]=[32,29,25]
  bill=(z>2.007+.05*chips)&(y>2)
  col[bill]=[146,121,73]
  col[(z>2.3)&(y>2.04)]=[120,100,74]
  col[bill&(z>2.31+.017*d)]=[121,108,87]
  col[bill&(z>2.58+.014*d)]=[64,61,56]
  col[bill&(y<2.091+.016*f)]=[173,160,134]
  col[(np.hypot(z-2.223,(y-2.553-.31*(z-2.22))*2)<.067)&(a>.11)]=[35,28,19]
  col[(abs(y-2.292+.05*(z-2.2))<.015)&(z>1.89)&(z<2.545)]=[32,27,21]
  # Old parallel scratches in the horn and the bony ridge above the orbit.
  for t in (.03,.066):
   nick=(a>.066)&(y>2.21)&(abs(z-2.36+.37*(y-2.5)+.009*d-t)<.007)
   col[nick]*=1.31
  col[(y>2.614)&(a>.23)&(z<2.065)]=[71,72,68]
  col[(y<.79)&(z>-.68)]=[141,116,76]
  col[(y<.155)&(z>-.66)&((z>.384)|(z<-.24))]=[36,32,29]
  striae=np.sin(227*y+16*f+49*x+87*z)
  # A puckered seam tapering to a hairline at the corner of the mouth.
  # Raise the two lips unevenly and leave a thin dark furrow between them.
  t=(y-2.466)*4.97
  width=.019*fade(abs(t),1.05,.28)*fade(x,-.221,-.29)
  u=z-1.837+.44*(y-2.5)+.004*np.sin(9*t)+.002*f
  lip=fade(abs(u),width*1.6+.002,width*.42)*fade(width,0,.006)
  cut=fade(abs(u+.002*d),.006,.001)*lip
  col=mix(col,[145,111,93],lip)
  col=mix(col,[64,39,30],cut)
  col*= (1+.09*d+.087*f+.069*g+.053*chips+.048*striae)[:,None]
  return col,200-32*lip,lip*(1.3+.4*np.sign(u)) - 2*cut
 return (*h.surface(),dict(tall=1,bind=bind,swell=swell,px=2048,tris=34500,rough=165,dress=plumage,fingers=fingers),paint)

def plumage(sheets,level):
 rng=np.random.default_rng(4761)
 P=[];N=[];K=[];T=[];rig=[]
 w=sheets[0].shape[1]
 y,x=np.mgrid[:w//4,:w//2]/(w//4)
 a=x%1-.5;v=y+.28*abs(a)
 dye=np.where((x<1)[:,:,None],[58.,65,71],[139.,137,124])
 grain=.9+.19*np.sin(513*v+.8*np.sin(101*v))+.085*np.sin(131*v)+.39*(abs(a)<.011)
 grain+=.16*(v>.91)+.076*np.sin(51*v+6*x)+.1*np.cos(14*y)
 sheets[0][w:,w//2:]=np.clip(dye*grain[:,:,None],0,255)
 def pen(root,tip,width,normal,bone,pale=False):
  u=np.array(root);d=np.array(tip)-u
  n=np.array(normal);n=n/np.linalg.norm(n)
  b=np.cross(d,n);b/=np.linalg.norm(b)
  # Torn tips separate on either side of the rachis. Each vane
  # overlaps the next one but the barbs run in slightly different directions.
  width*=rng.uniform(.76,1.24)
  d=d*rng.uniform(.78,1.18)+b*rng.uniform(-width,width)*.7
  split=rng.integers(1,4)
  taper=rng.uniform(.15,.84)
  tear=rng.uniform(.02,.235)
  for j,t in enumerate([0,.46,.77,1]):
   for i,s in enumerate([-1,-.42,.06,.52,1]):
    m=len(P)
    k=t if j<3 else 1-abs(s)*.091-tear*(i==split)+.055*s*np.sin(u[0]*17)
    f=width*s*[.23,1,.85,taper][j]
    P.append(u+k*d+b*f+n*width*(.68*np.sin(k*np.pi)-.31*abs(s)))
    N.append(n+.38*s*b);T.append([.625+.25*pale+s*.111,.804+.173*k]);rig.append(bone)
    if i and j:K.extend([[m-6,m-5,m],[m-6,m,m-1]])
 for s in [-1,1]:
  if level<2:
   # The tail feathers separate in the slipstream.
   for j in range(7):
    pen([s*.046,1.53,-2.11],[s*(.084*j+.031),1.62+.03*j,-3.53+.079*j],.087,[0,1,-.03],'tail2',j>4)
   for j in range(11):
    x=1.54+.091*j
    pen([s*x,1.93,.24+j*.068],[s*(x+.321),1.989,-.511+j*.055],.112,[s*.27,.92,.14],'wing'+str(s))
  for j in range(3-level):
   for i in range(16):
    a=i*.12;z=.33-j*.42+.105*np.sin(i*1.12+s)+rng.uniform(-.074,.074)
    if i>9 and i<14 and j==1:continue
    pen([s*(.43+a),1.85,z],[s*(.74+a),2.01-.138*j,z-.92],.118,[.21*s,1,.11],'wing'+str(s))
    pen([s*(.48+a),1.65,z],[s*(.69+a),1.46-.11*j,z-.94],.115,[.11*s,-1,.4],'wing'+str(s))
  for i in range(16-4*level):
   a=i/(16-4*level)
   pen([s*(.52+1.93*a),1.7,-.64],[s*(.74+2.03*a),1.4,-2.22+.63*a],.135,[s*.12,1,-.17],'wing'+str(s))
  if level<2:
   # Short bristles follow the ridge above the orbit and break up
   # the hard cheek edge. Leave the socket and the old cut bare.
   for j in range(4-level):
    for i in range(24-8*level):
     a=i*.112+rng.uniform(-.05,.05)
     u=np.sin(a);v=np.cos(a)
     if .97<a<1.54 and j<2:continue
     r=.311+.023*j+rng.uniform(-.016,.016)
     z=1.946-.078*j-.068*u+rng.uniform(-.034,.03)
     crown=rng.uniform(-.022,.028) if a<1.37 else -.018
     pen([s*u*r,2.44+v*r+crown,z],[s*u*(r+.128),2.42+v*(r+.126)+crown,z-.23-.06*j],.028,[s*u,v,.2],'head',rng.random()<(.64 if i<6 or i>13 else .21))
   for j in range(22-level*10):
    v=j/21
    pen([s*(.176+.157*v),2.608+.071*v,2.026-.118*v],[s*(.315+.16*v),2.704+.098*v+rng.uniform(-.055,.054),1.879-.315*v],.026,[.6*s,1,.12],'head',j%3==0)
  for j in range(4-level):
   for i in range(19-level*5):
    a=i*2.83/(19-level*5)+rng.uniform(-.043,.043)
    u=np.sin(a);v=np.cos(a)
    z=1.93-.137*j-.158*u
    r=.316+.033*j
    if i<5:z+=.045
    pen([s*r*u,2.43+(r-.035)*v,z],[s*(.54+.028*j)*u,2.325+.535*v-.089*j+rng.uniform(-.049,.048),z-.46-.095*j],.041+.009*j,[u*s,v,0],'nape' if j>1 else 'head',rng.random()<(.55 if i<6 or i>12 else .08))
  if level==0:
   # A loose crest with dark pin feathers coming in under the old bone tips.
   for i in range(65):
    a=rng.uniform(0,1.44)
    u=np.sin(a);v=np.cos(a)
    z=rng.uniform(1.57,1.94)-u*.13
    pen([s*u*.354,2.414+.351*v,z],[s*u*.489,2.439+rng.uniform(.418,.508)*v,z-rng.uniform(.28,.6)],.023,[s*u,v,.23],'head',rng.random()<.43)
  for j in range(5-2*level):
   for i in range(15-level*5):
    a=i*1.84/(15-level*5);u=np.sin(a);v=np.cos(a)
    if j>1 and (i+s*j)%7<2:continue
    z=.509+v*.866-.104*j+rng.uniform(-.041,.041)
    pen([s*u*.58,2.277-.18*j,z],[s*u*.91,1.69-.2*j+rng.uniform(-.073,.07),z+.168*v-.163*u],.079,[s*u,-.27,v],'ruff' if j<2 else 'hips',rng.random()<.39)
 return np.array(P),np.array(N),np.array(T),np.array(K),rig
