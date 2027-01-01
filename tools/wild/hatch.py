"""The last mayfly. Split chitin, half-unfurled wings and three long cerci."""
import numpy as np
from math import sin,cos,pi
from herd import Hide
from hollows import finish,grain
from oldwood import Trim
from great import fade,mix

# Two pairs of wings. The surface hangs between the same leading edge
# and branches that are baked into the skin. Export the control net in
# local metres, like the Gale-Breaker's fingers.
def wing(hind,u,v):
 a=sin(u*pi*.5)
 span=(.09+.91*u**.58)*(1.0003-u**5)**.57
 if hind:
  return np.array([.43+1.97*u-.2*v*span,1.942+1.97*u-.538*v*span,-.145-1.664*u-v*span*1.28])
 return np.array([.462+2.616*u+.165*sin(3*v+1)*a*span,2.041+3.709*u-.34*v*span,.523+.165*sin(pi*u)-.658*u-2.632*span*v])
def membrane():
 return [[[[round(x,4) for x in wing(i,j/24,k/5)] for k in range(6)] for j in range(25)] for i in range(2)]

def bind(p):
 x,y,z=p.T;J={};up={};w={}
 def bone(k,parent,at,weight):
  if parent:
   weight=w[parent]*weight;w[parent]-=weight
  J[k]=np.array(at);up[k]=parent;w[k]=weight
 bone('hips',None,(0,1.449,.05),np.ones(len(x)))
 for s in [-1,1]:
  for j in range(3):
   k=str(j)+str(s)
   # At the ankle the three tarsi are well apart. Keep their full
   # length on the same leg even where a toe reaches past the knee.
   front=fade(z,.777,1.18);rear=fade(z,-.19,-.58)
   strip=[front,1-front-rear,rear][j]
   bone('leg'+k,'hips',(.487*s,1.44,legs[j][0][2]),fade(x*s,.472,.85)*strip)
   bone('shin'+k,'leg'+k,(s*legs[j][1][0],*legs[j][1][1:3]),fade(y,1.927,1.397)*fade(s*x,.88,1.12))
   bone('foot'+k,'shin'+k,(s*legs[j][3][0],*legs[j][3][1:3]),fade(y,.88,.32))
  q=wing(0,0,0);q[0]*=s
  bone('wing'+str(s),'hips',q,0)
 bone('head','hips',(0,1.511,.955),fade(z,.85,1.34))
 for i in range(6):
  z=-.76-.61*i
  bone('tail'+str(i),'hips' if not i else 'tail'+str(i-1),(0,1.414+.076*i,z),fade(p[:,2],z+.318,z-.319))
 return J,up,np.array(list(w.values())).T,list(J)

# Femur rises above the eye, tibia reaches down, then three narrow tarsi.
legs=[[(.443,1.48,.704,.167),(1.188,2.071,1.771,.104),(1.458,.387,2.569,.071),(1.64,.091,2.971,.047),(1.539,.041,3.239,.027)],
 [(.478,1.336,.085,.22),(1.613,1.75,.45,.131),(2.049,.509,.83,.077),(2.232,.112,.813,.062),(2.461,.034,.897,.037)],
 [(.363,1.454,-.496,.19),(1.429,1.914,-1.075,.126),(1.824,.581,-1.882,.082),(1.97,.103,-2.02,.057),(2.21,.03,-2.231,.031)]]

def sculpt(name):
 h=Hide(.0157,[(-2.61,2.61),(-.037,2.72),(-4.48,3.42)])
 o,stem=h.oval,h.stem
 # Strong flight muscles under a husk split at the spine.
 o(0,1.529,.18,.653,.657,1.14,.118,.132)
 o(0,1.611,.814,.508,.428,.461,.074,-.274)
 o(0,1.71,1.372,.532,.483,.577,.09,-.215)
 o(0,1.405,1.609,.309,.281,.355,.052,-.399)
 for i in range(10):
  r=.447-.028*i
  y=1.409+.026*i+.004*i*i
  z=-.548-.372*i
  o(0,y,z,r,r*.85,.451-.018*i,.028,-.19)
  o(0,y+r*.33,z-.067,r*.961,r*.689,.283,.013,-.274)
 for s in [-1,1]:
  for i in range(4):
   o(s*(.336+.031*i),2.041-.066*i,.433-.346*i,.226,.291,.433,.021,.309)
   stem([(s*.29,2.154-.067*i,.441-.346*i,.109),(s*.349,2.453-.113*i,.163-.346*i,.026)],.019)
  for leg in legs:
   stem([(s*x,y,z,r*(.62 if y<.54 else 1)) for x,y,z,r in leg],.033)
   for x,y,z,r in leg[1:-1]:o(s*x,y,z,r*(.8 if y<.54 else 1.29),r*(.79 if y<.54 else 1.227),r*(.75 if y<.54 else 1.208),.018)
  # Paired dome eyes and a crown of three small light organs.
  o(.398*s,1.857,1.561,.349,.409,.374,.029,-.018)
  o(.174*s,2.077,1.729,.091,.105,.074,.016)
  o(.292*s,1.427,1.642,.202,.133,.291,.031,.262)
  stem([(.217*s,1.622,1.787,.122),(.258*s,1.593,1.99,.079),(.392*s,1.662,2.113,.043)],.021)
  stem([(.266*s,1.364,1.717,.113),(.339*s,1.279,1.993,.083),(.254*s,1.266,2.198,.044),(.085*s,1.301,2.239,.012)],.022)
  for i in range(3):
   stem([(.361*s,1.439,.534-.319*i,.185),(.698*s,1.143,.253-.319*i,.077),(.641*s,1.056,-.016-.319*i,.017)],.031)
 o(0,2.053,1.82,.087,.094,.075,.014)
 def relief(p):
  x,y,z=p.T
  return (.011*grain(p,4,32)+.005*grain(p,22,87))*fade(z,1.415,.937)*fade(abs(x),1.17,.644)
 return *finish(h,relief),dict(tall=1,tris=25200,px=2048,rough=45,bind=bind,dress=lace,fingers=membrane(),
  swell=lambda p:1+.56*fade(p[:,2],1.01,1.81)),paint

def paint(p,n,c):
 x,y,z=p.T;a=abs(x);d=grain(p,15,86);q=grain(p,53,3);g=grain(p,3.8,34)
 # The river shell is old bronze with bone-coloured edges. Newly emerged
 # joints and the narrow breathing slits under the tergites are blue.
 c[:]=[40,35,26]
 c=mix(c,[159,96,44],fade(g+.28*d,-.85,.92))
 c=mix(c,[231,194,118],fade(abs(n[:,1])+.18*d,.774,1.42))
 flank=fade(z,.34,-.783)*fade(a,.981,.576)
 seam=abs((z+.617+.31*a+.012*d)/.372%1-.5)
 c=mix(c,[34,21,14],fade(seam,.314,.476)*flank)
 c=mix(c,[108,239,227],flank*fade(seam,.43,.492)*fade(abs(n[:,0]),.13,.826))
 face=fade(z,1.141,1.42)*fade(a,.91,.594)
 keel=a-.18-.09*np.sin(y*16+g*.54)+.01*d
 c=mix(c,[63,51,33],face)
 c=mix(c,[191,174,118],face*fade(keel+.052*q,.019,-.081))
 c=mix(c,[23,44,38],face*fade(keel,.021,.051))
 c=mix(c,[127,194,177],face*fade(abs(keel+.031*q),.024,.008))
 band=np.sin(y*28+z*6+2*g)
 c=mix(c,[26,35,32],fade(a,.773,1.482)*fade(band+.33*d,.2,.78))
 c=mix(c,[199,177,112],fade(y,.457,.103))
 eye=fade(np.sqrt(((a-.398)/.353)**2+((y-1.857)/.416)**2+((z-1.561)/.383)**2),1.033,.993)
 u=32*np.arctan2(z-1.561,a-.398);v=34*np.arcsin(np.clip((y-1.857)/.411,-1,1))
 facets=np.hypot((u+.5*np.floor(v))%1-.5,v%1-.5)
 sea=fade(y+.035*g,1.663,2.2)
 iris=mix(c*0+[9,17,22],[60,155,144],sea)
 iris*= (1.18-.46*fade(facets,.317,.492)+.091*d)[:,None]
 iris=mix(iris,[161,236,214],fade(y+.014*d,2.192,2.274))
 c=mix(c,iris,eye)
 c=mix(c,[227,244,202],fade(np.hypot(z-1.821,y-2.083),.135,.084)*fade(a,.273,.21))
 c=mix(c,[31,20,13],fade(z,1.945,2.224)*fade(a,.772,.38))
 return c*(1+.046*d+.093*q)[:,None],121+23*d-91*eye,eye*(.841-facets*2)+.13*q+.21*d

def lace(sheets,level):
 t=Trim(sheets,level);w=sheets[0].shape[1];m=w//8
 for i,c in enumerate([[35,24,15],[77,58,32],[138,93,40],[213,161,81],
    [68,75,55],[102,132,118],[215,192,127],[239,214,155],
    [31,66,64],[54,127,132],[99,181,183],[199,245,227],
    [46,37,32],[156,93,32],[209,157,88],[247,241,209]]):
  x=w//2+i%4*m;y=w+i//4*m//2
  sheets[0][y:y+m//2,x:x+m]=np.clip(t.rng.normal(1,.086,(m//2,m,1))*c,0,255)
  sheets[2][y:y+m//2,x:x+m,1]=71 if i>=8 else 144
 for i in range(m):
  u=i/m
  sheets[0][w+m:w+m*3//2,w//2+2*m+i]=np.array([63,42,24])+np.array([54,138,161])*u
 for s in [-1,1]:
  for h in range(2):
   def vein(c,coords,r0,r1,m=4):
    path=[wing(h,u,v)*[s,1,1] for u,v in coords]
    t.pipe('wing'+str(s),c,path,np.linspace(r0,r1,len(path))*[1,1.94,3.46][level],m)
   # Strong costa and anal margin. The thinner veins fork and then
   # divide again towards the torn outer edge.
   rows=[25,15,10][level]
   # Cross veins run to the actual straight segment on either side,
   # meeting at uneven heights as each cell stretches towards the tip.
   def branch(i,u):
    a=u*(rows-1);q=min(rows-2,int(a));b=q/(rows-1);d=(q+1)/(rows-1)
    return ((q+1-a)*wing(h,b,along(b,i))+(a-q)*wing(h,d,along(d,i)))*[s,1,1]
   for i in range(11):
    if level and i not in (0,1,3,5,7,10):continue
    def along(u,q=i):
     v=q/10
     return v+.108*sin(u*pi*2)*sin(v*pi)
    rib=i in (0,10)
    vein(6 if rib else (2 if i%2 else 9),[(u,along(u)) for u in np.linspace(0,1,rows)],
     .042 if rib else .018,.011 if rib else .004,6 if rib else 4)
    if level==2 or i==10:continue
    other=i+1 if not level else next(k for k in (1,3,5,7,10) if k>i)
    for j in range(3,16,1 if level==0 else 3):
     u=j/17+t.rng.uniform(-.039,.039)
     if j in [5,7,9,11,13,14,15] or i in (0,1):
      a,b=branch(i,u),branch(other,u+t.rng.uniform(-.034,.034))
      mid=(a+b)*.5+[0,t.rng.uniform(-.028,.032),0]
      t.pipe('wing'+str(s),6 if i==0 else 5,[a,mid,b],np.array([.011,.007,.005])*(1+level),4)
     if level==0 and j in (6,11,14) and i%2==0:
      a,b=branch(i,u),branch(other,u+t.rng.uniform(.076,.131))
      t.pipe('wing'+str(s),9,[a,(a+b)*.5+[0,.043,0],b],[.013,.009,.005],4)
   if level==0:
    for i in range(6):
     vein(11,[(u,.012) for u in np.linspace(.221+i*.112,.291+i*.112,5)],.022,.012)
   vein(7,[(u,.295+.705*u) for u in np.linspace(.02,.97,rows)],.021,.013)
   vein(7,[(0,u) for u in np.linspace(0,1,5)],.043,.017)
  # Setae from the horns and two long palps beard the jaw.
  for j in range(2):
   path=[];r=[]
   for u in np.linspace(0,1,21-7*level):
    if j:path.append((s*(.354+u*.481),1.654+.894*u-.544*u**3,2.061+u*.953))
    else:path.append((s*(.409+.233*u+.296*sin(2.4*u)),1.471-.624*u+.12*u**5,1.658+1.181*u))
    r.append(.036*(1-u)+.005)
   t.pipe('head',3+j*3,path,r,6-level)
   if level<2:t.lump('head',11,path[-1],[.018,.023,.024],5,.09)
  if level==0:
   for k in range(16):
    a=.33+k*.017;z=1.768-k*.013
    path=[(s*a,1.522,z),(s*(a+.033),1.45,z+.048),(s*(a+.05),1.29+t.rng.uniform(-.072,.066),z+.101)]
    t.pipe('head',6 if k%4 else 2,path,[.012,.009,.001],4)
  for j in range(4):
   z=1.763-.064*j
   t.pipe('head',2+j%2,[(.224*s,1.379,z),(.434*s,1.31,z+.215),(.394*s,1.214,z+.421)], [.056,.045,.004],6-level)
  if level<2:
   for j,leg in enumerate(legs):
    a,b=np.array(leg[1][:3]),np.array(leg[2][:3])
    for k in range(9-5*level):
     u=(k+1+t.rng.uniform(-.3,.3))/(11-5*level);mid=((1-u)*a+u*b)*[s,1,1]
     h=t.rng.uniform(.115,.236)
     t.pipe('shin'+str(j)+str(s),2+k%2,[mid,mid+[.09*s,.048,.05],mid+[.15*s,h,.127]],[.031,.015,.002],5)
   # Fringed gills under the tips of the older abdominal plates.
   for j in range(9):
    z=-.611-.366*j;y=1.44+.033*j+.004*j*j
    bone='tail'+str(min(5,int((j+.1)*.6)))
    a=.405-.026*j
    for k in range(7-level*4):
     u=k/(6-level*4)
     path=[(a*s,y,z),((a+.27)*s,y+.088-.158*u,z-.147),((a+.361)*s,y+.18-.427*u,z-.39),
           ((a+.368)*s,y+.116-.546*u,z-.542-.114*sin(pi*u))]
     t.pipe(bone,10 if k==0 else 5+k%2,path,[.016,.043,.027,.002],4)
  # Three broken amber edges of the old thoracic case.
  for i in range(3):
   z=.389-.328*i
   path=[(.204*s,2.146,z),(.596*s,2.082,z-.087),(.691*s,1.775,z-.226),(.699*s,1.554,z-.39)]
   t.pipe('hips',6,path,[.052,.066,.041,.004],8-level*2)
 for j in [-1,0,1]:
  path=[];r=[]
  for u in np.linspace(0,1,41-level*12):
   path.append((j*(.092+1.241*u)+.16*sin(6*u+j)*u,1.966+.57*sin(5.45*u+.45*j)*u+.651*u+.78*u**5,-3.86-(3.21-.36*j*j)*u))
   r.append(.051*(1-u)**.82+.008)
  t.pipe('tail5',10,path,r,6-level)
  # The cyan vane on the tail uses a dark bronze follicle.
  for k in range(len(path)):
   u=k/(len(path)-1)
   for i in range(6-level):t.t[-(len(path)-k)*(6-level)+i]=[.784+.069*u,.929]
  if level<2:
   for k in range(4,len(path)-1,9):
    t.pipe('tail5',11,path[k:k+2],[r[k]*1.16,r[k]],6)
 return t.result()
