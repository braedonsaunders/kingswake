"""Lake giants. Work at four metres from lip to tip before scaling the rig."""
import numpy as np
from scipy.interpolate import PchipInterpolator
from herd import Hide
from great import fade,mix

def fins(name,p):
 x,y,z=p.T
 joints={};parents={};weights=[]
 def add(k,parent,v,w):
  joints[k]=np.array(v);parents[k]=parent;weights.append(w)
 add('hips',None,[0,0,0],np.ones(len(x)))
 def split(k,parent,v,w):
  i=list(joints).index(parent);amount=weights[i]*w
  weights[i]-=amount;add(k,parent,v,amount)
 for i in range(5):
  m=-.24-i*.315
  split('tail'+str(i),'tail'+str(i-1) if i else 'hips',[0,0,m],fade(z,m+.26,m-.26))
 if name=='drowned':
  split('head','hips',[0,.46,.64],fade(y,.36,.73)*fade(z,-.2,.33))
  for s in [-1,1]:
   split('fin'+str(s),'hips',[.48*s,.29,.37],fade(x*s,.41,.68))
  return joints,parents,np.array(weights).T
 split('head','hips',[0,0,.9],fade(z,.57,1.21))
 if name=='ironjaw':split('jaw','head',[0,-.04,1.335],fade(y,-.096,-.108)*fade(z,1.26,1.536))
 for s in [-1,1]:
  split('fin'+str(s),'hips',[s*.188,-.13,.58],fade(s*x,.19,.32)*fade(y,0,-.16)*fade(z,-.15,.24))
 return joints,parents,np.array(weights).T

def grainAt(p):
 # Continuous through the cuts in the atlas. One field for clouds of pigment,
 # a second for freckles, and grit small enough to catch a broken highlight.
 from scipy.ndimage import map_coordinates
 field=np.random.default_rng(275).standard_normal((64,64,64)).astype('f')
 return [map_coordinates(field,p.T*f,order=1,mode='grid-wrap') for f in (9,43,194)]

def sculpt(name):
 if name=='drowned':return guardian()
 pike=name=='ironjaw'
 h=Hide(.0048,[(-.62,.62),(-.57,.59),(-2.15,2.06)])
 oval,stem=h.oval,h.stem
 # Along the spine, from the narrow wrist to the hinge of the jaws.
 body=[(-1.54,.012,.013,.036),(-1.37,.021,.05,.088),(-1.16,.015,.066,.109),(-.89,.019,.094,.168),(-.48,.002,.144,.226),(.16,-.014,.188,.287),(.68,.003,.183,.269),(.91,.004,.176,.249)]
 if pike:
  body.extend([(1.14,.004,.163,.217),(1.32,.007,.151,.177),(1.45,.026,.137,.124),(1.56,.024,.116,.082),(1.74,.004,.114,.048),(1.87,-.009,.129,.041),(1.925,-.018,.093,.035),(1.947,-.02,.015,.012)])
  eye=(.118,.101,1.443)
 else:
  body.extend([(1.12,-.003,.179,.223),(1.39,-.03,.17,.171),(1.62,-.061,.133,.116),(1.83,-.09,.116,.064),(1.951,-.099,.078,.039),(1.982,-.099,.022,.012)])
  eye=(.159,.014,1.412)
 profile=PchipInterpolator(np.array(body)[:,0],np.array(body)[:,1:])
 # Broad across the shoulders, slab sided in the muscle, fine at the keel.
 def section(x,y,z):
  m,w,d=np.moveaxis(profile(z.clip(body[0][0],body[-1][0])),-1,0)
  v=(y-m)/d
  power=2.32 if pike else 2.08
  dist=((abs(x/w/(1+.089*v.clip(-1,1)))**power+abs(v)**power)**(1/power)-1)*np.minimum(w,d)
  return np.maximum(dist,np.maximum(body[0][0]-z,z-body[-1][0]))
 h.stamp([-.23,-.32,-1.54],[.23,.32,2],section,.001)
 def fan(base,edge,r):
  shape=PchipInterpolator(np.linspace(0,1,len(edge)),edge)
  for i,t in enumerate(np.linspace(0,1,64)):
   a=np.array(base[0])*(1-t)+np.array(base[1])*t
   b=shape(t);rr=r*(1 if i%4==0 else .68)
   mid=.46*a+.54*b;mid[0]+=.014*np.sin(t*3.14)
   stem([(*a,r*1.68),(*mid,rr),(*b,rr*.61)],.002)
 if pike:
  tail=[(0,-.376,-2.02),(0,-.26,-1.97),(0,-.076,-1.805),(0,.026,-1.754),(0,.208,-1.896),(0,.362,-2.04),(0,.39,-2.025)]
 else:
  tail=[(0,-.219,-1.826),(0,-.14,-1.868),(0,-.03,-1.808),(0,.09,-1.827),(0,.22,-1.973),(0,.452,-2.072)]
  stem([(0,.002,-1.31,.072),(0,.142,-1.694,.05),(0,.358,-1.999,.028),(0,.452,-2.072,.008)],.021)
 fan([(0,-.073,-1.306),(0,.085,-1.31)],tail,.016)
 for s in [-1,1]:
  u=.115 if s<0 else 0
  fan([(0,s*.125,-.665-u),(0,s*.077,-1.108-u)],[(0,s*.328,-.85-u),(0,s*.393,-1.081-u),(0,s*.367,-1.207-u),(0,s*.184,-1.294-u),(0,s*.119,-1.199-u)],.013)
  for u,k in [(.855,1),(-.323,.63)]:
   fan([(s*.142*k,-.153,u),(s*.11*k,-.14,u-.124)],[(s*.448*k,-.292,u-.387),(s*.389*k,-.344,u-.486),(s*.267*k,-.347,u-.457),(s*.122*k,-.211,u-.243)],.013)
  # Two overlapping plates, with a crescent cut in behind the operculum.
  oval(.143*s,.004,1.085,.064,.196,.21,.018,-.18)
  oval(.133*s,.007,1.296,.053,.149,.157,.022,.36)
  for z,w in [(.906,.203),(1.141,.198)]:
   stem([(s*(w-.034),.15,z+.04,.011),(s*w,.053,z,.013),(s*w,-.045,z+.009,.011),(s*(w-.028),-.118,z+.084,.009),(s*(w-.078),-.175,z+.197,.006)],-.002)
  a,b,c=eye
  stem([(s*(a-.027),b+.025,c-.126,.036),(s*(a-.014),b+.037,c,.021),(s*(a-.013),b+.001,c+.089,.009)],.023)
  oval(a*s,b,c,.037,.046,.051,-.002)
  oval((a-.011)*s,b,c,.032,.031,.032,.004)
  if pike:
   stem([(s*.137,-.097,1.231,.053),(s*.128,-.177,1.482,.051),(s*.115,-.164,1.776,.043),(s*.117,-.156,1.91,.036),(s*.064,-.149,1.958,.034),(0,-.147,1.972,.032)],.012)
   stem([(s*.134,-.026,1.393,.027),(s*.118,-.02,1.624,.021),(s*.117,-.021,1.87,.018)],.012)
   oval(s*.09,.027,1.764,.018,.014,.03,-.001)
   # The teeth hang inside the lip. Leave a slit so the mandible can pivot.
   for j in range(13):
    z=1.544+j*.029
    stem([(s*.085,-.02,z,.009),(s*.081,-.076+.012*np.sin(j*4),z-.014,.002)],.002)
  else:
   oval(s*.151,.011,1.509,.027,.018,.017,-.002)
   for x in [.031,.087]:
    stem([(s*x,-.135,1.709,.012),(s*x,-.214,1.69,.009),(s*x*1.39,-.302+x*.33,1.642-x*.32,.004)],.003)
 if pike:
  h.sections([(1.27,-.128,.097,.051),(1.42,-.177,.134,.054),(1.64,-.18,.122,.054),(1.902,-.163,.121,.043),(1.967,-.158,.073,.03),(1.987,-.15,.018,.01)],.013)
 else:
  oval(0,-.201,1.39,.117,.033,.072,.018)
  oval(0,-.234,1.397,.086,.031,.045,-.001)
  # Five rows of shield-shaped bone, almost flush at their leading edges.
  for a,start,end,count in [(np.pi/2,-.67,.972,13),(.08,-1.356,.93,34),(-.91,-.527,.87,12)]:
   for z in np.linspace(start,end,count):
    m,w,d=profile(z);r=(.31+.69*w/.19)*(.62 if a==.08 else .88)*(.94+.11*np.sin(z*59+a))
    for s in ([1] if a>1 else [-1,1]):
     u,v=s*w*np.cos(a),m+d*np.sin(a)
     fx,fy=s*np.cos(a),np.sin(a)
     if a<0:r*=.74
     crown=r*(.66+.18*np.sin(67*z))
     for i in np.linspace(-1,1,9):
      k=1-abs(i)
      stem([(u,v,z+.067*r,.014*r),(u+r*(.024*k*fx-.044*i*fy),v+r*(.024*k*fy+.044*i*fx),z,.016*r),(u+crown*.044*k*fx,v+crown*.044*k*fy,z-r*(.039+.028*k),.004*r)],.005)
 def paint(p,n,col):
  x,y,z=p.T;x=abs(x)
  cloud,freckle,sand=grainAt(p)
  m,w,d=profile(z.clip(-1.38,1.41)).T
  v=(y-m)/d
  noise=.11*cloud+.065*freckle+.063*sand
  dusk=v+noise
  colour=mix(np.array([38,47,29] if pike else [47,46,38]),[147,137,79] if pike else [119,111,89],fade(dusk,.94,-.32))
  colour=mix(colour,[219,205,162],fade(dusk,-.41,-.92))
  cheek=fade(z,.85,1.02)
  relief=sand*.094+freckle*.078
  rough=87+freckle*19+sand*24
  if pike:
   # The pale flank windows break up into small islands at the shoulder.
   windows=grainAt(p*[.71,1.64,.91])[0]+.38*freckle+.14*sand
   colour=mix(colour,[203,181,102],fade(windows,.32,.86)*fade(abs(v),.86,.41)*(1-cheek))
   row=(y+.014*np.cos(z*4))/.018
   u=z/.025+np.round(row)*.5+.07*freckle
   arc=(u+.64*(row-np.round(row))**2)%1
   scales=fade(z,1.179,.975)*fade(abs(v),1.13,.79)
   lip=fade(arc,.43,.92)-fade(arc,.87,1)-.48*fade(arc,.32,0)
   relief+=.48*lip*scales
   rough-=lip*30*scales
   colour*=1+(.24*lip*scales)[:,None]
   for i in range(3):
    cut=abs(z-.56-i*.067-.41*y-.73*y*y+.006*freckle+.003*sand)
    length=fade(abs(y-.072+i*.046),.177,.09)
    scar=fade(cut,.024,.004)*length
    colour=mix(colour,[88,52,33],scar)
    colour=mix(colour,[227,193,155],fade(cut,.013,.004)*length)
    relief+=scar*.49-.68*fade(cut,.01,0)*length
  else:
   scute=fade(np.hypot(x/w,v),1.02,1.18)*fade(z,1.11,.88)
   colour=mix(colour,[163,155,129],scute)
   rough+=scute*36
   colour=mix(colour,[205,190,151],fade(z,1.56,1.68)*fade(y,-.15,-.203))
  # The lips of the gill plates reflect light over the dark cut.
  for back in [.906,1.137]:
   edge=z-back-3.83*(y-.026)**2+.004*freckle
   mask=fade(x,.107,.158)*fade(abs(y),.199,.127)
   colour=mix(colour,[42,39,24],fade(abs(edge),.018,.002)*mask*.64)
   colour=mix(colour,[204,177,114],fade(abs(edge-.023),.017,.003)*mask*(.49 if pike else .21))
   relief-=.58*fade(abs(edge),.019,0)*mask
  fin=(fade(z,-1.36,-1.61)+fade(abs(y),.153,.242)*fade(z,-.613,-.879)*fade(z,-1.41,-1.31)+fade(x,.205,.299)).clip(0,1)
  phase=np.where(z< -1.32,113*np.arctan2(y,-z-1.285),np.where(z<-.7,125*np.arctan2(abs(y),-z-.547),52*x+81*z))
  rays=np.sin(phase+.24*freckle)
  bars=fade(np.sin(53*z+16*y)+freckle+cloud,.21,1.22)
  web=mix(np.array([146,98,51] if pike else [95,87,73]),[47,41,25],bars*(.8 if pike else .32))
  colour=mix(colour,web*(1+.27*rays[:,None]),fin)
  relief+=fin*rays*.27
  if pike:
   mouth=fade(z,1.329,1.51)*fade(abs(y+.084),.067,.042)
   colour=mix(colour,[43,21,14],mouth)
   colour=mix(colour,[235,214,169],((y<-.043)&(y>-.098)&(z>1.52)&(x>.065)&(x<.095)&(abs(n[:,1])<.78))*1.)
   colour=mix(colour,[37,37,21],fade(abs(z-1.765),.035,.012)*fade(y,.007,.027)*fade(x,.06,.09))
  a,b,c=eye
  # Sensory pores along the jaw, and broken bronze flecks in the cheeks.
  pores=fade(np.hypot((z*16+.12*cloud)%1-.5,(y+.18-.049*(z-1.65)+freckle*.004)*21),.116,.024)*fade(z,1.39,1.52)*fade(x,.111,.126)
  colour=mix(colour,[71,64,44],pores*.71)
  colour*=1+(.21*fade(sand+freckle,.29,.99)*cheek)[:,None]
  relief+=.08*sand*cheek-pores*.65
  spot=np.hypot(y-b,z-c)
  socket=fade(x,a-.066,a-.018)
  colour=mix(colour,[33,31,18],fade(spot,.051,.029)*socket)
  iris=fade(spot,.035,.027)*socket
  colour=mix(colour,mix(np.array([42,39,25]),[160,134,78],fade(b-y+noise*.041,-.014,.026)),iris)
  colour=mix(colour,[9,12,9],fade(np.hypot(y-b,(z-c)*.84),.023,.015)*socket)
  colour=mix(colour,[240,246,216],fade(np.hypot(y-b-.013,z-c-.012),.008,.002)*socket)
  return colour*(1+noise[:,None]),rough*(1-.41*iris),relief*(1-iris)
 return *h.surface(),dict(tall=2.956 if pike else .992,tris=19600 if pike else 14800,px=1536,keep=.000015,rough=32),paint

def guardian():
 # The throat rises between two great shoulders. Old bronze binds the gill
 # rakers. The long fluked tail remains in the well when he rears.
 h=Hide(.009,[(-1.41,1.41),(-.87,1.56),(-2.31,1.62)])
 oval,stem=h.oval,h.stem
 h.sections([(-2.12,-.44,.037,.038),(-1.81,-.35,.095,.13),(-1.38,-.314,.158,.23),(-.99,-.26,.239,.265),(-.54,-.101,.331,.365),(-.09,.055,.465,.49),(.33,.14,.524,.582),(.65,.24,.455,.492),(.94,.33,.29,.314),(1.08,.36,.1,.12)],.042)
 oval(0,.626,.604,.403,.581,.384,.096,.21)
 oval(0,.827,.93,.458,.33,.454,.084)
 oval(0,.784,1.216,.368,.186,.231,.032)
 oval(0,.612,1.161,.367,.138,.264,.026)
 oval(0,.684,1.381,.402,.024,.134,-.004)
 for s in [-1,1]:
  # Palms, thumb and four tapered fingers pressing down on the water.
  stem([(s*.358,.36,.425,.253),(s*.682,.176,.252,.184),(s*.91,-.103,.593,.13),(s*.941,-.213,.788,.139)],.053)
  oval(s*.88,.04,.535,.166,.146,.314,.03,-.69)
  for j in range(4):
   x=s*(.824+.081*j);z=1.116+.101*np.cos(j*1.63-2)
   stem([(s*(.87+.048*j),-.234,.79,.065),(x,-.25,.961,.044),(x+s*(j-1)*.037,-.30,z,.036),(x+s*(j-1)*.052,-.389,z+.028,.011)],.016)
  stem([(s*.85,-.18,.76,.086),(s*.727,-.251,.85,.05),(s*.7,-.314,.941,.024)],.022)
  for i in range(3):
   oval(s*.824,.01+i*.046,.558-.042*i,.172,.144,.057,.006,-.56)
  # Crown: hooked rays with a fluted web between them.
  for i in range(5):
   a=(s*.334,1.021-i*.092,.796,.1)
   b=(s*(.491+.066*i),1.219-.113*i,.549-i*.038,.069)
   c=(s*(.592+.082*i),1.474-.133*i,.199-i*.07,.011)
   stem([a,b,c],.014)
   if i:
    for t in np.linspace(.04,.98,12):
     u=np.array(b)*t+np.array(prev)* (1-t)
     v=u[:3]*.41+(.59-.26*np.sin(t*3.14))*(np.array(c[:3])*t+np.array(tip[:3])*(1-t))+np.array(b[:3])*.26*np.sin(t*3.14)
     stem([a,(*u[:3],.021),(*v,.013)],.007)
   prev,tip=b,c
  oval(.324*s,.897,1.228,.084,.08,.08,.009)
  stem([(s*.12,1,1.292,.043),(s*.308,.989,1.24,.065),(s*.417,.989,1.11,.064),(s*.467,1.049,.862,.016)],.014)
  oval(.14*s,.884,1.392,.034,.051,.032,-.004,.47)
  for j in range(4):
   d=.085*j
   stem([(s*(.121+d),.6,1.304-d*.22,.043),(s*(.152+d),.298-d*.53,1.26-d*.43,.032),(s*(.071+d),.027+d*.48,1.102-d*.61,.01)],.011)
  for j in range(6):
   u=.135*j
   oval(s*(.45-.13*u),.33-.62*u,.36-1.15*u,.177,.206,.261,.028,.41)
  for j in range(14):
   t=j/13
   stem([(0,-.34,-1.44,.07),(s*t*.108,-.41+s*(1-t)*.34,-1.83,.036),(s*t*.212,-.48+s*(1-t)*.364,-2.254+.43*t,.019)],.009)
 for j in range(10):
  z=.32-j*.156;y=.801-j*.088
  stem([(0,y-.32,z,.096),(0,y,z-.1,.071),(0,y+.154,z-.25,.01)],.017)
 def paint(p,n,col):
  x,y,z=p.T;x=abs(x)
  pat,pebbles,sand=grainAt(p)
  grain=pat*.19+pebbles*.14+sand*.104
  colour=mix(np.array([27,54,62]),[72,127,126],fade(y+grain*.3,1.12,.17))
  colour=mix(colour,[164,171,143],fade(z-y*.41,.64,.92)*fade(x,.52,.21))
  blade=fade(x,.38,.48)*fade(y,.42,.61)*fade(z,.81,.68)
  edge=fade(x,.62,.76)*fade(abs(z-.519),.19,.105)
  colour=mix(colour,[166,111,52],np.maximum(blade,edge))
  colour=mix(colour,[230,196,120],blade*fade(n[:,1],.46,.87))
  colour=mix(colour,[186,205,182],fade(x,.61,.74)*fade(y,-.29,-.359))
  colour=mix(colour,[27,45,44],fade(abs(y-.687),.052,.021)*fade(z,1.202,1.38))
  eye=np.hypot(y-.899,z-1.228)
  for d,rgb in [(.106,[16,27,26]),(.063,[74,240,221]),(.041,[243,253,189]),(.022,[19,42,45])]:
   colour=mix(colour,rgb,fade(eye,d,d-.011)*fade(x,.302,.344))
  seal=np.hypot(x,z-1.037)
  colour=mix(colour,[232,191,93],fade(np.minimum(abs(seal-.144),seal*.46),.025,.013)*fade(y,.954,1.055))
  shell=fade(pat+.51*pebbles+.22*sand,.91,1.41)*fade(z,1.22,.86)
  colour=mix(colour,[168,173,138],shell)
  return colour*(1+grain[:,None]),91+grain*91+shell*64,.18*pebbles+.15*sand+.54*shell
 return *h.surface(),dict(tall=4.72,tris=21700,px=1536,keep=.00002,rough=42),paint
