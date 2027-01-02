"""Sculpt the farm quadrupeds for build.py. The contours are in metres.
Each section gives distance along the back, centre height and two radii.
Keep the dense surface for the normal bake. The game uses three decimations."""
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import map_coordinates, gaussian_filter
from skimage.measure import marching_cubes

class Hide:
 def __init__(self,step,bounds=None):
  self.step=step
  self.axes=[np.arange(a,b,step,dtype='f') for a,b in bounds or [(-.71,.71),(-.05,2.36),(-1.47,1.81)]]
  self.field=np.full(tuple(map(len,self.axes)),1.,dtype='f')
 def stamp(self,lo,hi,field,k):
  slices=tuple(slice(*np.searchsorted(a,[l-abs(k)-.025,h+abs(k)+.025])) for a,l,h in zip(self.axes,lo,hi))
  old=self.field[slices]
  b=field(*np.ix_(*[a[s] for a,s in zip(self.axes,slices)]))
  if k<0:np.maximum(old,-b,out=old)
  else:old[:]=np.minimum(old,b)-.25/k*np.maximum(0,k-np.abs(old-b))**2
 def oval(self,x,y,z,w,h,d,k=.025,tilt=0):
  a,b=np.cos(tilt),np.sin(tilt)
  r=np.array([w,h*abs(a)+d*abs(b),h*abs(b)+d*abs(a)])
  self.stamp([x,y,z]-r,[x,y,z]+r,lambda X,Y,Z:(np.sqrt(((X-x)/w)**2+((a*(Y-y)-b*(Z-z))/h)**2+((b*(Y-y)+a*(Z-z))/d)**2)-1)*min(w,h,d),k)
 def sections(self,data,k):
  z,y,w,h=np.array(data).T
  fun=PchipInterpolator(z,[y,w,h],axis=1)
  def distance(X,Y,Z):
   m,a,b=fun(Z.clip(z[0],z[-1]))
   return np.maximum.reduce([np.maximum(z[0]-Z,Z-z[-1])+0*X+0*Y,(np.sqrt((X/a)**2+((Y-m)/b)**2)-1)*np.minimum(a,b)])
  self.stamp([-w.max(),min(y-h),z[0]],[w.max(),max(y+h),z[-1]],distance,k)
 def stem(self,path,k=.013):
  for start,end in zip(path,path[1:]):
   a,b=np.array(start[:3]),np.array(end[:3]);v=b-a;r,s=start[-1],end[-1]
   def distance(x,y,z):
    p=(x-a[0],y-a[1],z-a[2]);t=np.clip(sum(u*q for u,q in zip(v,p))/np.dot(v,v),0,1)
    return np.sqrt(sum((q-u*t)**2 for u,q in zip(v,p)))-r-(s-r)*t
   self.stamp(np.minimum(a-r,b-s),np.maximum(a+r,b+s),distance,k)
 def surface(self):
  v,f,n,_=marching_cubes(self.field,0,gradient_direction='ascent',allow_degenerate=False)
  v=v*self.step+[a[0] for a in self.axes]
  if np.mean(np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])*n[f[:,0]])>0:f=f[:,::-1]
  return v,-n,f.copy()

def sculpt(name):
 if name=="hooded":return hooded()
 if name=="ravenfly":return raven()
 if name in ("marshdrake","sedgemaw"):return drake(name=="sedgemaw")
 pig=name=='pig';goat=name=='goat';horse=name=='horse';cow=name=='cow'
 h=Hide(.006 if pig or goat else .0068 if horse else .009)
 oval,stem=h.oval,h.stem
 # Coordinates of the eyes, muzzle, pelvis, shoulders and feet.
 if pig:
  h.sections([(-.71,.48,.02,.06),(-.63,.48,.16,.22),(-.43,.49,.237,.294),(-.12,.51,.26,.31),(.16,.5,.25,.31),(.39,.49,.205,.271),(.5,.5,.17,.2),(.63,.47,.14,.15),(.76,.417,.082,.08),(.819,.42,.074,.07)],.02)
  eyes=(.132,.52,.63);nose=(.42,.817,.082,.075);hip,front,top,low,w,r=-.439,.335,.52,.22,.143,.045
  for s in (-1,1):
   oval(.124*s,.651,.548,.06,.105,.055,.012,.25)
   stem([(.104*s,.659,.53,.058),(.144*s,.746,.58,.039),(.19*s,.767,.64,.009)],.01)
   oval(.132*s,.548,.614,.036,.022,.058,.01,-.07)
   oval(.107*s,.407,.543,.054,.082,.12)
  stem([(0,.614,-.62,.018),(0,.675,-.74,.014),(.028,.75,-.746,.013),(.074,.746,-.718,.012),(.075,.703,-.728,.01),(.046,.706,-.75,.007)],.005)
  tail=[(.62,-.62),(.706,-.75)]
 elif goat:
  h.sections([(-.553,.63,.02,.05),(-.474,.63,.128,.152),(-.31,.618,.161,.206),(-.1,.605,.173,.214),(.19,.621,.157,.206),(.35,.62,.134,.163),(.43,.66,.054,.091)],.02)
  stem([(0,.645,.276,.145),(0,.829,.398,.095),(0,.942,.48,.081)],.05)
  oval(0,.962,.507,.102,.105,.137,.034,-.3)
  oval(0,.898,.601,.067,.069,.147,.03,-.55)
  stem([(0,.861,.59,.044),(0,.772,.535,.028),(0,.727,.534,.006)])
  eyes=(.093,.973,.55);nose=(.835,.715,.048,.045);hip,front,top,low,w,r=-.36,.272,.596,.392,.107,.022
  for s in (-1,1):
   stem([(.05*s,1.025,.487,.035),(.071*s,1.121,.45,.027),(.105*s,1.188,.384,.018),(.148*s,1.21,.304,.006)],.008)
   stem([(.063*s,.988,.456,.027),(.163*s,.998,.421,.035),(.228*s,1.013,.434,.007)],.01)
  stem([(0,.72,-.45,.038),(0,.78,-.548,.032),(0,.83,-.555,.012)])
  tail=[(.72,-.45),(.83,-.555)]
 elif horse:
  h.sections([(-1.02,1.28,.02,.065),(-.934,1.263,.208,.221),(-.72,1.245,.308,.31),(-.51,1.19,.294,.331),(-.21,1.157,.328,.354),(.105,1.187,.318,.395),(.33,1.239,.287,.39),(.58,1.2,.241,.309),(.73,1.22,.071,.108)],.045)
  stem([(0,1.318,.455,.27),(0,1.591,.68,.18),(0,1.897,.885,.113)],.064)
  oval(0,1.626,.619,.149,.169,.411,.043,.85)
  oval(0,1.859,.958,.141,.157,.204,.046,-.62)
  oval(0,1.69,1.111,.105,.114,.277,.042,-.87)
  eyes=(.132,1.866,1.039);nose=(1.502,1.266,.114,.09);hip,front,top,low,w,r=-.716,.475,1.127,.82,.166,.048
  for s in (-1,1):stem([(.083*s,1.963,.888,.045),(.106*s,2.084,.86,.036),(.124*s,2.149,.894,.009)],.012)
  # Sloping shoulders, split breast, gaskins and a narrower throat latch.
  for s in (-1,1):
   oval(.201*s,1.269,-.727,.154,.241,.244,.042,.28)
   oval(.19*s,1.119,-.848,.11,.301,.132,.043,-.35)
   oval(.184*s,1.072,.504,.108,.282,.151,.03,-.48)
   oval(.093*s,1.166,.611,.122,.188,.142,.04,.25)
   oval(.166*s,1.376,.436,.123,.116,.295,.04,-.9)
   oval(.098*s,1.773,.942,.077,.122,.121,.027,-.65)
   oval(.119*s,1.902,1.033,.041,.021,.059,.007,-.26)
   oval(.09*s,2.062,.878,.02,.071,.026,-.004,.23)
   stem([(.146*s,1.191,.639,.026),(.135*s,1.55,.733,.045),(.095*s,1.77,.887,.039)],.034)
  stem([(0,1.54,.255,.072),(.017,1.762,.491,.072),(.023,1.942,.728,.07),(.015,2.013,.881,.057)],.018)
  # Layered locks down the crest and forelock instead of a smooth ridge.
  for j in range(30):
   k=j/30;d=.072*np.sin(j*8.4)
   y=1.548+.463*np.sin(k*1.46);z=.27+.619*k
   stem([(.006,y,z,.038),(.065,y-.008,z-.052,.035),(.126,y-.096+d*.25,z-.058,.025),(.155,y-.201+d,z-.081+d*.37,.006)],.005)
  for j in range(8):
   a=.014*(j-3)
   stem([(a,2.02,.89,.022),(a+.016,2.01,.984,.02),(a+.023,1.938+j*.005,1.06,.008)],.005)
  stem([(0,1.424,-.918,.069),(0,1.186,-1.07,.086),(.021,.81,-1.165,.112),(.061,.545,-1.164,.076),(.048,.333,-1.22,.017)])
  for j in range(12):
   a=2*np.pi*j/12
   stem([(0,1.416,-.937,.058),(.072*np.sin(a),1.1,-1.089+.055*np.cos(a),.043),(.027+.11*np.sin(a),.684,-1.146+.092*np.cos(a),.033),(.055+.096*np.sin(a*1.7),.31+.15*(j%4)/4,-1.231+.095*np.cos(a),.009)],.006)
  tail=[(1.424,-.918),(1.186,-1.07),(.81,-1.165),(.333,-1.22)]
 else:
  h.sections([(-1.04,1.07,.03,.14),(-.961,1.042,.218,.317),(-.728,1.08,.34,.388),(-.532,1.049,.317,.381),(-.21,1.013,.366,.427),(.1,1.018,.354,.422),(.35,1.034,.314,.43),(.59,1.061,.279,.359),(.722,1.08,.087,.199)],.05)
  stem([(0,1.151,.452,.286),(0,1.216,.744,.218),(0,1.297,.929,.148)],.075)
  oval(0,1.31,1.006,.174,.211,.195,.034,-.42)
  oval(0,1.195,1.173,.131,.139,.273,.043,-.64)
  oval(0,1.046,.774,.107,.114,.338,.04,.41)
  eyes=(.155,1.356,1.093);nose=(1.055,1.361,.147,.11);hip,front,top,low,w,r=-.727,.461,1.042,.65,.186,.049
  for s in (-1,1):
   stem([(.089*s,1.418,.936,.059),(.241*s,1.437,.9,.061),(.363*s,1.487,.929,.012)],.012)
   oval(.241*s,1.445,.959,.086,.032,.034,-.008)
   L=.42
   stem([(.103*s,1.441,1.023,.051),((.163+.1*L)*s,1.53,1.036,.038),((.15+.245*L)*s,1.54+.048*L,1.06,.029),((.132+.33*L)*s,1.571+.134*L,1.121,.006)],.012)
   oval(.141*s,1.397,1.101,.057,.027,.081,.017,-.12)
   if cow:
    oval(.092*s,.645,-.601,.131,.193,.212,.048)
    for z in (-.68,-.521):oval(.101*s,.45,z,.023,.062,.022,.01)
  stem([(0,1.36,-.936,.048),(0,1.168,-1.066,.025),(.05,.662,-1.074,.019),(.063,.51,-1.093,.044),(.05,.349,-1.083,.013)],.012)
  tail=[(1.36,-.936),(1.168,-1.066),(.662,-1.074),(.349,-1.083)]
 # Thigh, stifle, hock, cannon, fetlock and toe.
 for s in (-1,1):
  for back,z in enumerate([front,hip]):
   u=w*s;d=-1 if back else 1
   oval(u*.79,top+.018,z,(.084 if goat else .127 if pig else .186),top*.332,(.123 if goat else .172 if pig else .257),r*1.29,.15*d)
   leg=[(u,top,z,r*2.4),(u,low*1.04,z-d*low*.19,r*1.78),(u,low*.65,z+d*low*(.14 if back else .02),r*1.23),(u,low*.34,z+d*low*(.116 if back else -.01),r*.85),(u,r*2.65,z+d*low*.091,r*1.04),(u,r*1.42,z+d*low*.09+r*.52,r)]
   stem(leg,r*.52)
   x,_,v,_=leg[-1]
   oval(x,r*.89,v+.37*r,r*1.24,r,r*1.62,r*.22,-.25)
   if horse:
    oval(x,r*.89,v+.45*r,r*1.37,r*1.032,r*1.82,r*.11,-.15)
    oval(x,r*3,v-.1*r,r*1.04,r*1.48,r*1.12,r*.23,-.25)
   if not horse:oval(x,r*.28,v+r*1.88,r*.14,r*.96,r*.94,-.004)
 y,z,a,b=nose
 oval(0,y,z,a,b,a*.65,.009)
 for s in (-1,1):
  oval(s*a*.48,y+b*.27,z+a*.537,a*.191,b*.248,.029,-.005)
  x,Y,Z=eyes
  oval(x*s,Y,Z,a*.204,a*.19,a*.213,.003)
 v,n,f=h.surface()
 centre=(v[:,2].min()+v[:,2].max())/2;bottom=v[:,1].min();size=np.ptp(v[:,1])
 shift=[0,bottom,centre];v=(v-shift)/size
 point=lambda y,z:((y-bottom)/size,(z-centre)/size)
 root=top+.06
 e=dict(tall=size,hips=point(root,hip),chest=point(root,front*.7),neck=point(root*1.05,front*1.08),head=point(eyes[1],eyes[2]-.092),nose=point(y,z),tail=[point(*p) for p in tail],
  shoulder=point(top,front),hip=point(top,hip),knee=point(low,hip+low*.19),elbow=point(low,front-low*.19),hock=(low*.63/size,-.04),wrist=(low*.54/size,-.045),belly=low/size,girth=.215 if pig else .153,low=.165,soft=3,tris=10700,keep=.0002)
 if horse:e.update(tris=23800,px=1536)
 def paint(p,n,c):
  x,y,z=(p*size+shift).T
  rng=np.random.default_rng(519)
  def noise(rate):
   return map_coordinates(rng.normal(size=(40,40,40)),p.T*rate,order=1,mode='grid-wrap')
  fleck=noise(23);mottle=noise(5)+.31*noise(11)+.13*fleck+.058*noise(53)
  color=np.zeros_like(c)
  def dye(mask,rgb):color[mask]=rgb
  X=np.abs(x)
  if cow:
   dye(True,[230,216,192])
   dye((mottle>.02)&(y>.404),[52,42,33])
   dye(z>.92,[49,40,35]);dye((z>1)&(X<.045+.021*fleck),[232,217,192])
   dye((y<.759)&(y>.35)&(z<-.404)&(z>-.8)&(X<.171),[218,157,130])
  elif pig:
   dye(True,[217,155,128]);dye((mottle>.73)&(z<.54),[83,54,43])
   dye((y>.69)&(z>.48),[165,96,79])
  elif goat:
   dye(True,[162,98,51]);dye((X<.038)&(y>.73)|(y<.28)|(z>.45),[60,39,26])
   dye((z>.5)&(np.abs(y-.97+(z-.58)*.73)<.021),[223,197,150])
   dye((y>1.061),[104,85,61]);dye((y<.842)&(z>.46),[49,35,26])
  elif horse:
   dye(True,[126,62,31]);dye((z<-1.024)|(y<.49)|((y>1.55)&(z<.43+(y-1.55)*.78)),[42,30,24])
   # A bay with deep dappling over the rump and lighter flanks.
   dapple=np.clip(noise(38)+.31*noise(84),0,1)*np.clip(-z*2,0,1)
   color*=np.clip(1+.13*mottle+.15*dapple+.16*(y-1.1),.66,1.5)[:,None]
   dye((X<.029+.006*fleck)&(z>1.07)&(y>1.53),[233,219,191])
   dye((y<.28+.056*fleck)&(x*z>0),[214,202,173])
   dye((y<.085),[58,52,46])
   dye(((y>1.942)&(z<1.072))|((x>.055)&(y>1.295+z*.674+.028*fleck)&(z<.89)),[37,24,19])
   dye((y>2.03)&(z>.88)&(X>.062),[131,81,61])
  if cow:
   dye(y>1.511,[221,203,156]);dye(y>1.606,[57,42,32])
   dye((y<.64)&(z<-1),[62,44,32])
  dye(y<r*1.94,[60,49,40])
  y0,z0,a,b=nose
  dye((z>z0-.4*a)&(y<y0+1.04*b),[204,125,109] if pig or cow else [64,47,40])
  dye((np.abs(X-a*.48)**2/(.206*a)**2+(y-y0-b*.27)**2/(.28*b)**2<1)&(z>z0),[30,20,19])
  dye((z>z0-.82*a)&(np.abs(y-y0+b*.51)<.005),[60,36,28])
  u,Y,Z=eyes
  D=((z-Z)/(.24*a))**2+((y-Y)/(.198*a))**2
  dye((X>u*.55)&(D<2.6),[64,39,26]);dye((X>u*.65)&(D<1.18),[19,12,10])
  dye((X>u*.7)&((z-Z-.04*a)**2+(y-Y-.07*a)**2<(.047*a)**2),[217,209,183])
  shade=1+mottle*.056+fleck*.044+noise(107)*.049+rng.normal(0,.043,len(x))+.106*n[:,1]-.19*np.clip((low-y)/low,0,1)
  return color*shade[:,None]
 return v,n,f,e,paint

def drake(elder=False):
 # The long propulsive tail narrows vertically. Two rows of scutes meet
 # along its keel. Eyes and nostrils clear water while the jaw stays under.
 h=Hide(.006,[(-.83,.83),(-.05,.94),(-2.49,1.92)])
 profile=[(-2.39,.19,.008,.016),(-2.17,.21,.034,.084),(-1.62,.26,.094,.145),(-1.14,.32,.164,.2),(-.72,.37,.263,.226),(-.28,.39,.365,.27),(.16,.4,.371,.286),(.59,.416,.294,.248),(.8,.431,.225,.194),(1.02,.464,.244,.196),(1.24,.46,.211,.157),(1.43,.429,.146,.105),(1.65,.425,.14,.093),(1.77,.442,.148,.099),(1.845,.436,.089,.064),(1.86,.44,.01,.02)]
 if elder:
  profile=[(z,y,r*(1.28 if z<.85 else 1.18),d*(1.17 if z<.75 else 1.04)) for z,y,r,d in profile]
 h.sections(profile,.035)
 z,y,w,d=np.array(profile).T
 curve=PchipInterpolator(z,[y,w,d],axis=1)
 for s in (-1,1):
  if elder:
   # Heavy brows and a broken line of tusks. Old scutes grow out
   # sideways in thick courses low down the flanks.
   h.oval(.199*s,.571,1.15,.115,.101,.235,.019,-.17)
   h.oval(.251*s,.63,1.254,.046,.037,.045,-.006)
   h.oval(.262*s,.66,1.24,.047,.032,.095,.006,-.08)
   h.oval(.226*s,.688,1.185,.085,.042,.183,.006,-.19)
   for i,a in enumerate(np.arange(1.33,1.824,.042)):
    u=s*curve(a)[1]*.987
    h.stem([(u,.427,a,.016),(u*1.02,.378-.028*np.sin(i*5+s),a-.012,.003)],.002)
   for i,a in enumerate(np.arange(-1.45,1.075,.167)):
    m,r,b=curve(a)
    for j in range(4):
     th=j*.317+.49
     X=s*r*np.sin(th)
     Y=m+b*np.cos(th)
     h.oval(X,Y,a+.027*(j%2),.057,.039,.116,.008,-.14)
     h.stem([(X,Y,a+.103,.016),(X+s*.033,Y+.034,a-.046,.032),(X+s*.059,Y+.049,a-.121,.004)],.006)
   # Swollen lips of old wounds around the lower ends of the oak ribs.
   for z0 in [-.266,-.108,.057,.249]:
    h.oval(.441*s,.48,z0,.061,.125,.053,.017,.13)
   h.oval(.082*s,.579,1.771,.041,.038,.061,.007)
   h.oval(.082*s,.613,1.781,.022,.023,.037,-.005)
   for j in range(6):
    h.stem([(s*.126,.48,1.43+j*.053,.029),(s*.16,.442,1.43+j*.053,.012)],.003)
  h.oval(.177*s,.46,1.075,.09,.151,.219,.029,-.24)
  h.oval(.15*s,.609,1.19,.079,.077,.16,.02,-.27)
  h.oval(.202*s,.618,1.23,.039,.039,.05,.003)
  h.oval(.173*s,.651,1.188,.054,.04,.126,.009,-.12)
  h.oval(.072*s,.521,1.767,.041,.044,.063,.006)
  h.oval(.081*s,.555,1.783,.021,.018,.028,-.008)
  # Lip, mouth cut, and the two large lower teeth.
  h.oval(.13*s,.413,1.55,.091,.015,.36,-.004,.038)
  for a in [1.355,1.674]:
   u=curve(a)[1]*s*.98
   h.stem([(u,.395,a,.019),(u*1.026,.462,a-.007,.003)],.004)
  for i,a in enumerate(np.arange(-2.2,1.05,.094)):
   m,r,b=curve(a)
   u=s*r*np.clip(.58+.41*a,0,.53)
   v=m+b*np.sqrt(1-(u/r)**2)
   ht=(.06+.024*np.sin(i*1.21)+.057*np.exp(-((a-.67)/.18)**2))*min(1,(a+2.39)*2.2)
   h.stem([(u,v-.011,a,.044),(u*1.08,v+ht*.57,a-.025,.027),(u*1.13,v+ht,a-.063,.005)],.008)
   if a>-.85:
    h.oval(s*r*.816,m+b*.567,a,.034,.042,.056,.01)
    h.oval(s*r*.165,m+b*.977,a,.046,.032,.056,.008)
  for a,sign in [(-.625,-1),(.557,1)]:
   h.oval(s*.278,.305,a,.13,.145,.189,.04,.35*sign)
   h.stem([(s*.28,.35,a,.115),(s*.5,.216,a-.19*sign,.094),(s*.58,.076,a,.054)],.028)
   h.oval(s*.582,.049,a+.043,.082,.045,.11,.012,.02)
   for i in range(-2,3):
    h.stem([(s*(.58+.025*i),.049,a+.075,.022),(s*(.62+.049*i),.028,a+.22-.021*abs(i),.011)],.006)
 if elder:
  for i in range(15):
   z0=1.36+.026*i
   h.oval(0,.417,z0,.185,.012,.05,-.002)
  # A saddle of peat and a broken, layered brow ridge.
  h.oval(0,.706,-.12,.39,.157,.867,.044)
  for i in range(19):
   h.oval(.295*np.sin(13*i),.76+.046*np.sin(i*7),-.77+i*.077,.088,.098,.163,.026)
 v,n,f=h.surface()
 e=dict(tall=1,hips=(.388,-.611),chest=(.42,.412),neck=(.45,.777),head=(.49,1.053),nose=(.447,1.82),
  tail=[(.38,-.748),(.31,-1.19),(.265,-1.61),(.21,-2.04),(.19,-2.37)],
  shoulder=(.328,.557),hip=(.316,-.625),knee=(.184,-.44),elbow=(.181,.372),hock=(.066,-.074),wrist=(.064,-.077),
  belly=.124,girth=.245,low=.08,soft=3,tris=11700,keep=.0001)
 def paint(p,n,c):
  x,y,z=p.T;X=abs(x)
  m,r,b=curve(z.clip(-2.39,1.86))
  rng=np.random.default_rng(117)
  grain=rng.normal(size=len(x))
  fleck=map_coordinates(rng.normal(size=(48,48,48)),p.T*21,order=1,mode='grid-wrap')
  salt=np.sin(12*z+2*np.sin(x*14)+fleck*.57+7*y)
  plates=np.cos(x*76+y*54)*np.cos(z*69+fleck*.54)
  scale=np.where(plates>.69,.76,1)
  back=(y-m)/b
  C=np.tile([69.,81.,47.],(len(x),1))
  C[salt>.55]=[42,48,31]
  C[(salt<-.48)&(back<.52)]=[133,122,68]
  C[(back<-.35+.07*fleck)&(X<r+.018)]=[185,159,99]
  C[back>1.04]=[105,99,62]
  C[(z>1.18)&(abs(y-.413-.038*(z-1.55))<.016)]=[31,19,13]
  C[(X>r*.971)&(y>.407)&(y<.46)&(np.minimum(abs(z-1.355),abs(z-1.674))<.013)]=[242,218,169]
  C[(abs(X-.081)<.02)&(abs(z-1.783)<.029)&(y>.525)]=[14,12,9]
  D=((y-.618)/.043)**2+((z-1.23)/.055)**2
  C[(X>.178)&(D<1.5)]=[16,14,8]
  C[(X>.214)&(D<.64)]=[250,160,32]
  C[(X>.218)&(D<.6)&(abs(z-1.23)<.009)]=[9,6,3]
  if elder:
   # Dark channels between scutes, old pale seams and layers of marl.
   C[:]=[61,65,53]
   C[salt>.59]=[43,48,39]
   C[(back<-.38)&(X<r+.012)]=[154,134,96]
   C[(n[:,1]>.28)&(back>.34)]=[93,93,65]
   C[(y>.749)&(z<.88)]=[76,69,38]
   # Fine pebbled skin, longer shields over the spine. Dry ochre in
   # their seams and a black tidemark under last summer's green.
   grit=map_coordinates(rng.normal(size=(64,64,64)),p.T*72,order=1,mode='grid-wrap')
   ridge=np.sin(z*38+fleck*.48+np.sin(y*12))*np.cos(X*41+y*54+fleck*.43)
   scales=abs(np.sin(z*148+.65*grit)*np.cos(X*132+y*142+fleck))
   scale=(.7+.41*scales+.14*grit)*np.clip(1+.12*ridge,.72,1.14)
   seam=(ridge<-.79)&(back>.12)&(z<1.03)
   C[seam]=[135,105,67]
   C[(y>.68)&(z<.84)]=[68,59,39]
   band=y+.036*fleck+.023*np.sin(z*21)
   C[band<.47]=[45,60,34]
   C[(band<.51)&(band>.42)]=[30,34,24]
   C[(band<.42)&(fleck>.22)]=[76,87,34]
   C[(band<.24)&(X<r)]=[126,106,67]
   C[(y>.598)&(z>1.73)]=[24,20,13]
   C[(z>1.28)&(abs(y-.417)<.018)]=[23,12,7]
   C[(X>r*.96)&(z>1.311)&(y<.406)&(y>.32)]=[215,189,128]
   scar=(abs((z-1.16)-.61*(y-.47)+.013*fleck)<.018)&(x>.155)&(y>.48)
   C[scar]=[156,125,99]
   D=((y-.627)/.067)**2+((z-1.254)/.078)**2
   C[(X>.217)&(D<.54)]=[19,18,11]
   C[(x>.208)&(D<1.63)&(abs(z-1.24+(y-.63)*.34)<.012)]=[151,114,83]
  return C*(scale*(1+.155*n[:,1]+.13*fleck+.074*grain))[:,None]
 if elder:e.update(tall=2.59,tris=24600,px=1536)
 return v,n,f,e,paint

def hooded():
 # A fishing hawk at rest. Flight feathers overlap towards the rump.
 h=Hide(.0027,[(-.15,.15),(-.04,.59),(-.46,.31)])
 h.oval(0,.245,0,.11,.124,.225,.02,.57)
 h.oval(0,.313,.08,.093,.113,.11,.035)
 h.oval(0,.404,.103,.079,.078,.084,.026)
 h.oval(0,.427,.106,.085,.077,.09,.008)
 h.stem([(0,.47,.1,.018),(0,.52,.078,.012),(0,.55,.05,.006)],.006)
 h.stem([(0,.409,.16,.037),(0,.41,.212,.02),(0,.382,.223,.011),(0,.36,.218,.004)],.005)
 for s in (-1,1):
  h.oval(.078*s,.266,-.037,.046,.097,.182,.018,.55)
  for j in range(7):
   h.oval((.117-.008*j)*s,.174+.013*j,-.13-.016*j,.012,.022,.16+.008*j,.003,.49+j*.015)
   h.oval(s*(.011+j*.009),.107,-.219,.013,.012,.161,.003,.33)
  h.oval(.052*s,.158,-.024,.043,.078,.05,.013,-.34)
  h.stem([(.05*s,.146,-.053,.019),(.055*s,.103,-.038,.018),(.063*s,.032,.023,.013)],.006)
  for i in range(-1,2):
   h.stem([(.063*s,.032,.023,.011),(.063*s+i*.024,.017,.065,.008),(.063*s+i*.025,-.006,.073,.005)],.003)
  h.stem([(.063*s,.032,.023,.011),(.066*s,.018,-.027,.009),(.067*s,-.004,-.038,.004)],.003)
  h.stem([(.061*s,.403,.1,.008),(.084*s,.322,.055,.006),(.086*s,.27,.014,.004)],.003)
 def paint(p,n,c):
  x,y,z=p.T;u=abs(x)
  rng=np.random.default_rng(408)
  C=np.tile([230.,219.,189.],(len(x),1))
  fleck=np.cos(166*z+23*np.sin(y*8))*np.sin(120*x+13*y)
  C[((u>.08)|(z<-.065)|(fleck>.69)&(y>.28))&(y<.38)]=[66,54,45]
  C[(u>.057)&(y>.37)&(y<.42)]=[35,28,26]
  C[(y>.385)&(z<.194)]=[131,43,27]
  C[(abs(y-.402)<.005)&(z<.194)|(u<.004)&(y>.41)]=[222,156,60]
  C[(y<.116)&(z>-.079)]=[140,150,140]
  C[(y<.014)|(z>.191)]=[29,28,27]
  return C*(1+.15*fleck+.042*rng.normal(size=len(x))+.09*n[:,1])[:,None]
 return *h.surface(),dict(tall=1,px=512,tris=5100,keep=.00013),paint

def raven():
 # A heavy beak, a shaggy throat and a wedge of twelve tail feathers.
 h=Hide(.003,[(-.78,.78),(-.125,.14),(-.42,.39)])
 h.sections([(-.178,.014,.021,.018),(-.072,.005,.065,.058),(.058,0,.081,.084),(.124,.005,.065,.075),(.18,.023,.047,.048)],.013)
 h.oval(0,.043,.186,.057,.058,.072,.014)
 h.stem([(0,.036,.228,.029),(0,.036,.286,.017),(0,.021,.326,.005)],.007)
 for s in [-1,1]:
  h.oval(s*.046,.053,.217,.012,.009,.01,.004)
  for i in range(4):
   h.stem([(s*.01*i,-.007,.181,.018),(s*.011*i,-.07,.13+.011*i,.004)],.005)
  for i in range(6):
   u=(i+.5)/6
   h.stem([(s*.026*u,.01,-.092,.018),(s*.087*u,.017,-.358+.069*u,.012)],.005)
  # Long fingers on a tapered hand. Shorter secondaries meet the body.
  h.stem([(s*.048,.018,.067,.049),(s*.242,.044,.04,.031),(s*.463,.018,.078,.018)],.013)
  for i in range(16):
   u=i/15
   h.stem([(s*(.057+.399*u),.026+.018*np.sin(u*np.pi),.052,.019),
    (s*(.082+.444*u),.009+.014*u,-.113+.056*u*u,.016)],.006)
  for i in range(9):
   u=i/8
   h.stem([(s*(.352+.061*u),.021,.064,.022),(s*(.526+.042*u),.013,.056-.09*u,.016),
    (s*(.709-.196*(u-.31)**2-.042*u),.027-.026*u,.085-.201*u,.006)],.004)
 def paint(p,n,c):
  x,y,z=p.T
  C=np.tile([35.,38.,46.],(len(x),1))
  lift=np.clip(n[:,1],0,1)
  C+=lift[:,None]*[8,13,21]
  C+=np.cos(181*x+42*z)[:,None]*[5,6,9]
  C[z>.237]=[24,23,27]
  eye=np.hypot(y-.054,z-.217)
  C[eye<.009]=[12,9,7]
  C[np.hypot(y-.057,z-.219)<.0026]=[214,199,163]
  return C
 return *h.surface(),dict(tall=1,px=512,tris=4800,keep=.0001,rough=108),paint

# Grow a tapered lock out of the skin. All three corners inherit its
# UV and joint weights so the brush follows a compound bend without gaps.
def fringe(P,N,T,W,counts,lean,rng):
 def unit(a):return a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-7)
 ids=np.concatenate([rng.choice(np.where(mask)[0],count) for mask,count in counts])
 p=P[ids];n=N[ids]
 length,tangent=lean(p,n)
 flow=unit(tangent+np.random.default_rng(811).normal(size=n.shape)*.125)
 across=unit(np.cross(flow,n))
 root=p-.1*length*n
 width=length*rng.uniform(.06,.18,size=(len(n),1))
 tips=p+length*flow
 pts=np.stack([root-across*width,root+across*width,tips],axis=1).reshape(-1,3)
 idx=np.arange(len(pts)).reshape(-1,3)
 return pts,np.repeat(n,3,axis=0),np.repeat(T[ids],3,axis=0),idx,np.repeat(W[ids],3,axis=0)
