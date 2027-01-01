"""Two spirits of the old pine. Metres, nose forward along Z."""
from math import sin,cos,pi
import numpy as np
from scipy.ndimage import map_coordinates
from herd import Hide
from oldwood import Trim
from great import fade,mix
from remake import unit

def grain(p,f,seed):
 return map_coordinates(np.random.default_rng(seed).normal(size=(48,48,48)),p.T*f,order=1,mode='grid-wrap')

def finish(h,bend):
 h.field[:,h.axes[1]<0,:]=1
 p,n,f=h.surface()
 p+=n*bend(p)[:,None]
 normal=np.zeros_like(p);a,b,c=p[f].transpose(1,0,2)
 for j in range(3):np.add.at(normal,f[:,j],np.cross(b-a,c-a))
 return p,unit(normal),f

def trim(sheets,level):
 t=Trim(sheets,level)
 sheet=sheets[0];w=sheet.shape[1];m=w//8
 palette=[[18,20,21],[62,104,87],[202,126,48],[232,168,75],
  [44,50,30],[75,81,41],[121,124,72],[161,160,111],
  [59,40,30],[90,55,35],[128,91,61],[211,193,150],
  [169,192,184],[238,232,209],[66,78,81],[40,180,202]]
 for i,c in enumerate(palette):
  u=w//2+i%4*m;v=w+i//4*m//2
  sheet[v:v+m//2,u:u+m]=np.clip(t.rng.normal(1,.105,(m//2,m,1))*c,0,255)
 return t

# Horse anatomy would put too much bone below the knee. Give the deer a
# long cannon, a narrow dipping loin, a deep breast and a very short tail.
def king():
 h=Hide(.012,[(-1.02,1.02),(-.08,4.68),(-2.28,2.99)])
 o,s=h.oval,h.stem
 h.sections([(-1.73,2.39,.07,.085),(-1.61,2.36,.32,.44),(-1.29,2.34,.5,.62),(-.88,2.32,.445,.55),(-.51,2.35,.415,.493),(-.16,2.29,.49,.598),(.54,2.23,.568,.754),(.89,2.21,.49,.79),(1.18,2.19,.367,.584),(1.42,2.17,.105,.21),(1.46,2.16,.02,.055)],.078)
 s([(0,2.3,.96,.502),(0,2.83,1.205,.428),(0,3.41,1.503,.292),(0,3.799,1.56,.256)],.157)
 o(0,2.826,1.435,.332,.67,.284,.073,.27)
 # Hind haunch, tendons, dewclaws and cleft hooves.
 for b in [-1,1]:
  o(b*.331,2.229,-1.27,.292,.63,.428,.093,.2)
  o(b*.364,2.261,.825,.252,.652,.321,.12,.25)
  for f in [0,1]:
   x=b*(.389 if f else .399);z=.93 if f else -1.304
   path=[(x,2.33,.91,.224),(x,1.787,.704,.186),(x,1.21,.89,.102),(x,1.08,.901,.112),(x,.402,.844,.064)] if f else [(x,2.25,-1.29,.26),(x,1.632,-.962,.204),(x,1.236,-1.297,.152),(x,1.039,-1.492,.115),(x,.42,-1.403,.067)]
   s([(u,v,w,r*(.78 if v<1.75 else .92)) for u,v,w,r in path]+[(x,.313,z-.073,.088),(x,.17,z+.017,.092)],.035)
   o(x,.264,z-.168,.041,.07,.057,.019,.5)
   for i in [-1,1]:o(x+i*.067,.116,z+.067,.073,.132,.196,.018,-.3)
  s([(.218*b,2.21,1.31,.1),(.25*b,2.833,1.54,.11),(.216*b,3.604,1.661,.096)],.071)
 s([(0,2.704,-1.543,.152),(0,2.54,-1.82,.132),(0,2.28,-1.947,.038)],.062)
 # Long nasal bridge. A narrow jaw, hollows beneath both eyes and
 # the paired planes of the dark, bare nose continue into the upper lip.
 o(0,3.811,1.773,.269,.341,.387,.083,.19)
 o(0,3.639,2.059,.176,.202,.508,.073,-.452)
 o(0,3.438,2.414,.135,.144,.432,.058,-.432)
 o(0,3.473,2.177,.149,.133,.575,.034,-.394)
 o(0,3.277,2.621,.119,.083,.155,.023,-.28)
 o(0,3.244,2.646,.142,.016,.172,-.012,-.222)
 for b in [-1,1]:
  o(b*.136,3.655,1.874,.106,.158,.192,.03,-.32)
  o(b*.205,3.676,2.071,.062,.078,.151,-.015,-.4)
  o(b*.197,3.855,1.958,.079,.082,.133,.024,-.16)
  o(b*.248,3.831,1.995,.077,.047,.079,-.016,-.23)
  o(b*.071,3.317,2.696,.061,.069,.09,.028,-.41)
  o(b*.099,3.342,2.747,.034,.026,.071,-.015,.29)
  s([(b*.225,2.22,.782,.198),(b*.329,2.69,1.01,.136),(b*.238,3.18,1.377,.104),(b*.173,3.631,1.632,.071)],.074)
  s([(b*.16,3.989,1.67,.136),(b*.218,4.181,1.647,.112)],.039)
  s([(b*.196,3.924,1.65,.085),(b*.504,4.068,1.548,.148),(b*.725,4.152,1.522,.089),(b*.91,4.233,1.569,.014)],.025)
  o(b*.537,4.1,1.673,.243,.096,.105,-.015)
 # A split in one flank. Each ivory bow stands clear of the hollow.
 def wound(X,Y,Z):
  v=Y-2.28+.085*np.sin(8*Z)+.033*np.sin(33*Z+5*Y)
  u=Z-.12-.224*(Y-2.28)+.04*np.sin(24*Y+Z)
  return (np.sqrt(((X-.51)/.414)**2+(v/.535)**2+(u/.682)**2)-1)*.39
 h.stamp([.04,1.552,-.85],[.98,3.012,1.05],wound,-.016)
 def paint(p,n,c):
  x,y,z=p.T;X=abs(x);v=grain(p,5,83);q=grain(p,51,153)
  hair=grain(p*[4,.83,2],41,7)
  c[:]=[202,203,190]
  c=mix(c,[245,236,209],fade(y+.2*v,2.4,1.86)*fade(y,.79,1.46))
  c=mix(c,[115,126,135],fade(n[:,1]+v*.3,.35,.92)*.55)
  # Thin dark lenticels interrupt the silver guard hairs along the grain.
  scar=grain(p*[1,4,.39],6,17)+.15*q
  c=mix(c,[66,71,74],fade(scar,1,1.49)*fade(y,1.64,2)*fade(y,3.56,2.83))
  c=mix(c,[62,67,66],fade(y+.093*v,1.31,.19))
  c=mix(c,[57,44,34],fade(y,.278,.211))
  c=mix(c,[53,63,65],fade(X,.334,.588)*fade(z,1.66,1.56)*fade(y,3.76,4.08))
  c=mix(c,[29,37,42],fade(z+.015*v+.46*(y-3.35),2.643,2.706))
  eye=np.sqrt(((X-.233)/.082)**2+((y-3.831)/.066)**2+((z-1.995)/.114)**2)
  c=mix(c,[49,57,58],fade(eye,1.33,.79))
  c=mix(c,[89,86,76],fade(X,.115,.028)*fade(y,3.66,3.9)*fade(z,1.88,2.08))
  c=mix(c,[13,26,30],fade(x,.036,.09)*fade(x,.49,.33)*fade(np.hypot((y-2.248)*1.25,z-.14),.824,.65))
  return c*(.975+.055*v+.056*q+.118*hair)[:,None]
 def bind(p):
  x,y,z=p.T;X=abs(x);J={};up={};w=[]
  def bone(k,parent,pos,v=0):
   J[k]=np.array(pos);up[k]=parent;w.append(v+np.zeros(len(x)))
  limb=fade(y,2.42,1.49)*fade(X,.11,.303)*fade(abs(z+.14),.47,.81)
  neck=fade(y,2.37,3.2)*fade(z,.6,1.218)
  head=neck*fade(y+.69*(z-1.69),3.37,3.86)
  chest=fade(z,-.862,-.37);tail=fade(z,-1.63,-1.8)
  bone('hips',None,(0,2.34,-1.14),(1-limb)*(1-chest)*(1-tail))
  bone('chest','hips',(0,2.32,.726),(1-limb)*chest*(1-neck))
  bone('neck','chest',(0,2.718,1.207),neck-head)
  bone('head','neck',(0,3.744,1.596),head)
  bone('tail0','hips',(0,2.683,-1.622),tail)
  for b in [-1,1]:
   for f in ['b','f']:
    front=f=='f';a=limb*(x*b>0)*((z>0)==front)
    h=fade(y,1.41,.94);l=fade(y,.51,.247)
    def key(k):return f+k+str(b)
    bone(key('u'),'chest' if front else 'hips',(b*.38,2.068,.814 if front else -1.19),a*(1-h))
    bone(key('l'),key('u'),(b*.39,1.102,.919 if front else -1.49),a*h*(1-l))
    bone(key('f'),key('l'),(b*.39,.313,.857 if front else -1.377),a*l)
   bone('bell'+str(b),'head',(b*1.246,4.665,1.69))
  return J,up,np.array(w).T,list(J)
 return *finish(h,lambda p:.007*grain(p,16,8)+.002*grain(p,43,25)),dict(tall=1,tris=17800,px=1280,dress=rack,bind=bind,rough=124),paint

def rack(sheets,level):
 t=trim(sheets,level);rng=t.rng
 def wood(path,r,c=9,m=8):
  t.pipe('head',c,path,r,max(4,m-level*2))
 for b in [-1,1]:
  eye=[b*.226,3.831,1.995]
  t.lump('head',0,eye,[.041,.038,.065],12,.01)
  t.lump('head',2,[b*.26,3.832,2.017],[.008,.022,.029],8,.01)
  t.lump('head',0,[b*.267,3.831,2.021],[.006,.013,.033],8,.01)
  t.lump('head',13,[b*.269,3.846,2.026],[.006,.006,.009],6,.01)
  wood([(b*.217,3.852,1.914),(b*.26,3.87,1.978),(b*.255,3.859,2.021),(b*.205,3.811,2.088)],[.011,.019,.012,.002],14)
  wood([(b*.061,3.35,2.775),(b*.094,3.36,2.752),(b*.124,3.331,2.734)],[.002,.005,.001],12)
  # Main beam sweeps back and then up and forward into a divided crown.
  beam=np.array([[b*x,y,z] for x,y,z in [(.16,4.014,1.66),(.267,4.269,1.581),(.48,4.393,1.397),(.747,4.577,1.148),(.944,4.666,1.107),(1.19,4.665,1.55),(1.4,4.761,1.872),(1.47,4.982,2.28),(1.42,5.22,2.48)]])
  beam[:,1]+=np.arange(len(beam))**2*b*.0017
  wood(beam,[.105,.123,.118,.109,.095,.083,.065,.038,.002],8,12)
  wood([beam[1],[b*.343,4.48,1.986],[b*.33,4.75,2.35],[b*.235,4.897,2.43]],[.08,.065,.031,.002],10)
  for i in range(2,8):
   a=beam[i];k=i-2
   height=[.59,.961,1.44,1.192,.827,.592][k]*(1+.16*sin(i*8+b))
   p=a+[b*.139,.297,-.12]
   mid=p+[b*.19,.42*height,.051]
   tip=a+[b*(.22+.22*cos(k*1.4)),height,.17*sin(k*1.5)+.04]
   if b==1 and k==3:
    wood([a,p,mid],[.081,.062,.047],9)
    for j in range(6):
     u=np.array([.031*sin(j),0,.032*cos(j)])
     wood([mid+u,mid+u+[.015,.028+.069*sin(j*7)**2,.01]],[.018,.003],11,4)
    continue
   wood([a,p,mid,tip],[.081,.062,.042,.002],9)
   if k in (1,2,3,4):
    wood([mid,mid+[b*.17,.15,-.052],mid+[b*.292,.414,.054]],[.041,.029,.002],10)
   if level==0:
    for j in range(3):
     u=np.array([.037*b*cos(j*2),.009,.055*sin(j*2)])
     wood([a+u,p+u,mid+u*.51],[.017,.01,.001],10,4)
  # The little crown of burrs round the pedicle.
  for j in range(10-level*3):
   a=j*2.4
   t.lump('head',10,[.246*b+.104*cos(a),4.178+.044*sin(7*a),1.61+.108*sin(a)],[.047,.049,.052],5)
  for j in range([52,24,9][level]):
   i=2+(j*7)%5;a=beam[i]+rng.random()*(beam[i+1]-beam[i])
   r=rng.uniform(.083,.48)*(.66+.48*sin(i+b)**2)
   d=a+[.031*sin(j),-r*.67,.014*cos(j)]
   wood([a,d,d+[.035*cos(j),-.42*r,.044*sin(j)]],[.018,.015,.001],4+j%4,4)
  # Bell lip, shoulder, split at the mouth and iron clapper.
  name='bell'+str(b);x,y,z=b*1.246,4.665,1.69
  t.pipe(name,8,[(x,y+.09,z),(x,y-.23,z),(x,y-.35,z)],[.022,.017,.013],6)
  r=.74 if b==1 else .63
  for j,(yy,rad) in enumerate([(-.37,.074),(-.55,.143),(-.573,.145)]):
   points=[(x+r*rad*cos(a),y+(yy+.33)*r-.33,z+r*rad*sin(a)) for a in np.linspace(0,2*pi,15-level*4)]
   t.pipe(name,1 if j!=1 else 10,points,[.008]*len(points),4)
  t.pipe(name,1,[(x,y+(yy+.33)*r-.33,z) for yy in [-.328,-.378,-.446,-.52,-.56]],[r*u for u in [.026,.074,.084,.099,.141]],14-level*3)
  t.lump(name,0,[x,y-.33-.24*r,z],[.113*r,.014,.114*r],9,.01)
  t.lump(name,10,[x,y-.33-.267*r,z],[.026,.034,.027],8,.02)
  # A broken line of winter hair from nape to breast.
  for j in range([138,41,11][level]):
   a=rng.random();y=2.1+1.38*a;w=.19+.098*sin(a*pi)
   x=rng.uniform(.008,w)*b;z=1.41+.343*a+.092*sin(a*pi)-.77*x*x
   l=rng.uniform(.11,.46)
   t.pipe('neck' if y>2.82 else 'chest',12+j%3,[(x,y,z-.119),(x*1.1,y-.083,z+.019),(x+.089*b,y-l,z+.096*sin(j))],[.035,.019,.001],4)
   p=np.array([.108*b*sin(j),y,1.16+.154*a])
   t.pipe('neck' if y>2.82 else 'chest',12+j%3,[p,p+[.073*b,-.16,-.341],p+[.13*b,-l,-.43]],[.046,.021,.001],4)
  # Slivers lifting off the haunch. Stagger each curl and darken its tip.
  for j in range([44,14,3][level]):
   y=rng.uniform(1.866,2.71);z=rng.uniform(-1.517,-.986)
   x=b*(.327+.288*max(.1,1-((y-2.229)/.631)**2-((z+1.27)/.428)**2)**.5)
   p=np.array([x,y,z])
   t.pipe('hips',11+j%3,[p-[.062*b,0,-.086],p,p+[b*.023,-.012,-.113],p+[b*.064,-.069,-.193]],[.026,.021,.014,.002],4)
 # A dark cavity behind real, splintered ribs. Pale reflected light
 # grazes the inner edge of each bone and catches in the loose hide.
 for i in range(8):
  z=-.416+.149*i+.032*sin(19*i);h=sin((i+1)*pi/9)
  def bone(a):
   return [.34+.181*sin(a*pi)+.021*cos(i),2.264+h*.622*cos(a*pi)-.066*sin(z*8),z-.213*a+.163]
  path=np.linspace(.012,[.93,.67,.85,.59,1,.743,.93,.62][i],11)
  t.pipe('chest',12,[bone(a) for a in path],[.043,.047,.042,.037,.033,.031,.028,.027,.021,.017,.013],7-level)
  t.pipe('chest',15,[np.array(bone(a))+[-.029,0,.011] for a in path],[.001,.01,.012,.014,.014,.013,.012,.012,.009,.006,.002],4)
  if i<7:
   t.pipe('chest',15,[[.156+.097*sin(a*pi),2.24+h*.266*cos(a*pi),z+.15-.147*a] for a in np.linspace(.11,.91,7)],[.003,.016,.03,.041,.024,.015,.003],5)
 for j in range([61,27,10][level]):
  a=j*2.399;z=.14+.614*cos(a);y=2.27+.456*sin(a)-.072*sin(8*z)
  x=.385+.048*cos(a)
  p=np.array([x,y,z])
  u=np.array([rng.uniform(.094,.23),.126*sin(a),.076*cos(a)])
  t.pipe('chest',11+j%4,[p+[-.06,0,0],p,p+u*.56,p+u+[0,-.066,.086*sin(j)]],[.048,.063,.031,.002],5)
  if sin(a)>.18:
   t.pipe('chest',4+j%3,[p,p+u,p+u+[.034,-rng.uniform(.13,.47),.041]],[.048,.044,.002],4)
 return t.result()

def sculpt(name):
 return king() if name=='hollowking' else weaver()

def legs():
 for b in [-1,1]:
  for i,(x,z,y) in enumerate([(2.3,2.26,3.92),(3.15,.81,3.36),(3.054,-1.18,3.18),(2.026,-2.38,3.54)]):
   a=np.array([b*.642,2.263,.99-i*.636])
   knee=np.array([x*b,y+.114*b*sin(i+6),z])
   tip=np.array([b*(x+.69),.05,z*1.39])
   heel=tip+[.255*b,.84,.093]
   yield str(4*(b>0)+i),a,knee,heel,tip

def weaver():
 h=Hide(.024,[(-4.69,4.7),(-.1,4.56),(-4.03,4.11)])
 o,s=h.oval,h.stem
 # A broken stump folds forward over its heart. The roots continue
 # round the back and run into one another high above the empty face.
 o(0,2.449,-.46,1.126,1.291,1.422,.191,-.31)
 o(0,2.455,.608,.837,.976,1.056,.17)
 o(0,2.326,1.178,.672,.861,.657,.098,-.172)
 for i in range(14):
  a=i*2.399
  s([(.76*sin(a),2.98,-.32+.88*cos(a),.227),(.74*sin(a+.32),3.411,-.288+.79*cos(a+.32),.186),(.61*sin(a+.62),3.622+.437*sin(i*7),-.21+.68*cos(a+.62),.129),(.78*sin(a+.87),3.77+.478*sin(i*7),-.33+.73*cos(a+.87),.017)],.051)
 for b in [-1,1]:
  for j in range(7):
   s([(b*(.26+.099*j),2.51-.082*j,1.16,.136),(b*(.73+.03*j),2.891-.196*j,.643,.178),(b*(.91+.019*j),3.05-.213*j,-.186,.166),(b*(.28+.07*j),3.26-.11*j,-1.36,.198)],.052)
  s([(b*.487,2.554,1.319,.141),(b*.504,1.89,1.54,.149),(b*.418,1.523,1.748,.094),(b*.216,1.296,1.759,.018)],.03)
  s([(b*.521,2.66,1.482,.103),(b*.342,3.041,1.436,.127),(b*.73,3.642,.866,.116),(b*.851,3.849,.726,.018)],.05)
 o(0,2.422,1.682,.448,.616,.694,-.054,-.14)
 for k,a,b,c,d in legs():
  mid=(a+b)*.5+[.02,.182,.08]
  shin=(b+c)*.5+[np.sign(b[0])*.23,.115,.028]
  s([(*a,.321),(*mid,.192),(*b,.157),(*shin,.171),(*c,.073),(*d,.049)],.062)
  o(*b,.191,.234,.181,.041)
  s([(*c,.081),(*(d+[.031,.201,-.043]),.073),(*(d+[.18,-.01,.157]),.012)],.016)
  s([(*shin,.088),(*(shin+[np.sign(b[0])*.283,.308,.089]),.052),(*(shin+[np.sign(b[0])*.34,.661,-.038]),.011)],.026)
 def bind(p):
  x,y,z=p.T;X=abs(x);J={};up={};w=[]
  def bone(k,parent,pos,v=0):
   J[k]=np.array(pos);up[k]=parent;w.append(v+np.zeros(len(x)))
  leg=fade(X,.82,1.393)
  head=(1-leg)*fade(z,.583,1.337)
  bone('hips',None,(0,2.273,.023),1-leg-head)
  bone('head','hips',(0,2.49,1.012),head)
  bone('iris','head',(0,2.422,1.461))
  rows=list(legs())
  nearest=np.argmin([abs(z-(b[2]*np.clip((X-.6)/(abs(b[0])-.6),0,1)+a[2]*np.clip((abs(b[0])-X)/(abs(b[0])-.6),0,1)))+(x*b[0]<0)*10 for k,a,b,c,d in rows],axis=0)
  # The outside of the knee belongs to the shin, the inside to the thigh.
  for k,a,b,c,d in rows:
   weight=leg*(nearest==int(k))
   shin=fade((X-abs(b[0]))+.33*(b[1]-y),-.2,.25)
   sole=fade(y,1.12,.66)
   bone('root'+k,'hips',a,weight*(1-shin))
   bone('shin'+k,'root'+k,b,weight*shin*(1-sole))
   bone('claw'+k,'shin'+k,c,weight*shin*sole)
  return J,up,np.array(w).T,list(J)
 def paint(p,n,c):
  x,y,z=p.T;X=abs(x);big=grain(p,3,41);fleck=grain(p,43,61)
  # Flow lines turn round the hole as if the sap were still rising.
  knot=np.hypot(x,(y-2.422)*.746)
  vein=grain(p*[1,.28,1],15,45)+.35*fleck
  vein+=fade(z,1.2,1.54)*fade(knot,1.12,.67)*np.sin(knot*81+2.4*big)
  c[:]=[104,64,41]
  c=mix(c,[127,104,79],fade(big,-.04,.8))
  c=mix(c,[51,62,32],fade(n[:,1]+.71*big+.31*fleck,.5,1.1))
  c=mix(c,[145,142,100],fade(fleck+big,1.35,2.11))
  c=mix(c,[27,19,15],fade(knot,.55,.375)*fade(z,.842,1.191))
  return c*(.93+.119*big+.23*vein+.119*fleck-.32*(vein<-.62))[:,None]
 return *finish(h,lambda p:.021*grain(p,5,3)+.009*grain(p,17,8)),dict(tall=1,tris=20200,px=1280,dress=veil,bind=bind,crease=83),paint

def veil(sheets,level):
 t=trim(sheets,level);rng=t.rng
 # Broken, overlapping lips of bark. The damp inside of the hole
 # barely catches the light through a row of splintered teeth.
 for j in range(5-level):
  for k in range(8):
   path=[];r=[]
   for i in range(8):
    a=(k+i*.14+j*.15)*pi/4;w=.367+.051*j+.038*sin(3*a+j*.7)+.033*cos(7*a)
    path.append([w*sin(a),2.414+w*1.28*cos(a),1.629+.084*sin(3*a)+.043*sin(6*a)-.024*j+.04*cos(k)])
    r.append(.012+(.053+.023*sin(5*a+j))*sin(pi*i/7)**.6)
   t.pipe('head',8+(j+k)%3,path,r,6-level)
   p=np.array(path[4])
   if (k+j)%3==0:
    t.pipe('head',10,[p,p+[.04,-.026,.09],p+[.012,-.19,.13]],[.052,.029,.002],4)
   if (k+j)%4==0:
    length=rng.uniform(.04,.26)
    t.pipe('head',2,[p,p+[.021,-.04,.063],p+[.023,-length,.062]],[.022,.011,.004],5)
    t.lump('head',2,p+[.023,-length,.062],[.015,.026,.014],6,.08)
 t.lump('head',0,[0,2.424,1.167],[.402,.498,.144],18,.02)
 t.lump('iris',0,[0,2.399,1.265],[.213,.18,.108],16,.007)
 for x,y,z,r in [(-.063,2.446,1.37,.031),(.038,2.431,1.376,.013),(-.086,2.414,1.37,.009)]:
  t.lump('iris',3,[x,y,z],[r,r*.714,r*.55],8,.01)
 for k,a,b,c,d in legs():
  # Each leg is twisted out of several lengths of cedar.
  for i in range([4,2,1][level]):
   for bone,start,end,r0,r1 in [('root',a,b,.244,.148),('shin',b,c,.153,.064)]:
    path=[];r=[]
    for u in np.linspace(0,1,13-level*4):
     m=sin(pi*u);rad=r0+(r1-r0)*u;v=i*1.71+u*9.3
     p=start*(1-u)+end*u
     p+=m*(np.array([.02,.17,.074]) if bone=='root' else np.array([np.sign(b[0])*.21,.11,.02]))
     path.append(p+rad*np.array([cos(v),.47*sin(v),sin(v)]))
     r.append((.031+.05*m)*(1-u*.53))
    t.pipe(bone+k,8+(i+int(k))%3,path,r,5-level)
  for j in range([13,6,2][level]):
   v=rng.uniform(.072,.979);p=a+(b-a)*v
   p[1]+=.164*sin(pi*v)
   l=rng.uniform(.14,.712)
   t.pipe('root'+k,4+j%4,[p,p+[.046,-.33,.032],p+[.1,-l-.23,-.14]],[.034,.016,.001],4)
  if int(k)%4 in (0,1) and level<2:
   for j in range(4):
    # Sagging silk between adjacent rootlets.
    v=.18+j*.137;p=a+(b-a)*v
    t.pipe('root'+k,12,[p,p+[0,-.413,.019],p+(b-a)*.186+[0,-.524,.01],p+(b-a)*.35],[.008]*4,3)
  for j in range(2):
   tip=d+[.26*cos(j*3),-.03,.26*sin(j*3+.418)]
   t.pipe('claw'+k,10,[c,(c+d)*.5,d,tip],[.078,.051,.038,.003],5)
 # Interlaced girdle under the belly, with a gap for the heart.
 for b in [-1,1]:
  for j in range([9,5,3][level]):
   path=[];sizes=[]
   for u in np.linspace(-1,1,16-level*4):
    a=2.34+u*.98-j*.151
    r=1+.063*sin(10*u+pi*j)-.192*u*u
    path.append([b*r*1.15*sin(a),2.39+1.24*r*cos(a),-.31+1.54*u])
    sizes.append(.037+.084*(1-u*u))
   t.pipe('hips',8+j%3,path,sizes,6-level)
 # Ragged beard under the hole. Fine silk lies across a heavier fall of moss.
 for i in range([298,97,35][level]):
  a=i*2.399;x=.618*sin(a);z=1.417+.249*cos(a)
  p=np.array([x,2.29-.31*cos(a),z]);length=rng.uniform(.556,1.601)
  silk=i%5==0
  tip=p+[rng.uniform(-.166,.166),-length,rng.uniform(-.4,.18)]
  bend=(tip+p)*.5+[.039*sin(i*7),.2,.13]
  width=.006 if silk else rng.uniform(.008,.026)
  kink=(tip+bend)*.5+[.039*sin(i),.077,.048*cos(7*i)]
  t.pipe('head',12 if silk else [4,5,6,8,9][i%5],[p,bend,kink,tip],[width,width*.8,width*.38,.001],3)
  if i%4==0 and level<2:t.pipe('head',7,[bend,bend+[.095,.015,.06],tip+[.028,.067,.01]],[.009,.005,.001],3)
 for i in range([46,19,7][level]):
  a=i*2.399;v=np.array([.83*sin(a),3.32+.283*sin(i*8),.875*cos(a)-.311])
  t.lump('hips',4+i%3,v,[.199,.136,.223],5,.46)
 return t.result()
