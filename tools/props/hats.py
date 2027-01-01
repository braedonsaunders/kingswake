"""Hats, all of them made to the same block: the rim lies on y = 0, an oval .176
wide and .212 long with the forehead towards -z. src/hats.js puts them on."""
import math
import numpy as np
from forged import smooth,unit,nd
tau=2*math.pi;RX,RZ=.088,.106;N=44;Q=np.arange(N)*tau/N
def loop(q,k,out,y,dx=0,dz=0):
 """Round the head: k times the oval, then out from it by so much"""
 s,c=np.sin(q),np.cos(q);n=np.stack([s/RX,-c/RZ],1);n/=np.linalg.norm(n,axis=1,keepdims=True);k,out,y=(np.broadcast_to(np.asarray(v,float),q.shape) for v in (k,out,y))
 return np.stack([RX*s*k+n[:,0]*out+dx,y,-RZ*c*k+n[:,1]*out+dz],1)
def tape(f,k,out,y0,y1,stuff,wob=0):f.loft([loop(Q,k,out,y0),loop(Q,k,out+.0022,y0+.001),loop(Q,k,out+.0026+wob*np.sin(3*Q),(y0+y1)/2),loop(Q,k,out+.0022,y1-.001),loop(Q,k,out,y1)],stuff,(False,False),crease=60)
def felt(f):
 # A wool cap with a deep rolled edge and a folded point.
 cuff=[(0,.01),(.003,-.007),(.01,-.006),(.013,.004),(.014,.026),(.011,.034),(.004,.035)]
 f.loft([loop(Q,1,d+.001*np.sin(7*Q),y+.004*np.cos(2*Q)) for d,y in cuff],'felt',(False,False))
 f.loft([loop(Q,k,.003*np.sin(Q*5+12*y)*k,y+.003*np.sin(Q*3),x,y*.17) for y,k,x in [(.02,1,0),(.048,1.02,0),(.072,.96,.002),(.094,.81,.01),(.11,.62,.018),(.119,.45,.034),(.123,.31,.049),(.12,.19,.066),(.111,.09,.074),(.105,.025,.079)]],'felt',(False,True))
 f.sweep(loop(Q,1,.014,.009+.004*np.cos(2*Q)),.0014,'cord',5,closed=True)
def coif(f):
 # Two linen pieces over the ears, gathered together at the nape.
 d=(1-np.cos(Q))**.76
 f.loft([loop(Q,k,.0018*np.cos(Q*13+7*y),y-d*drop,0,.006) for y,k,drop in [(.008,.99,.098),(-.004,1.065,.102),(-.001,1.09,.101),(.012,1.1,.097),(.016,1.085,.092),(.04,1.12,.054),(.063,1.065,.028),(.082,.94,.008),(.096,.76,0),(.106,.51,0),(.111,.24,0),(.111,.02,0)]],'duck',(False,True))
 for sign in [-1,1]:
  f.sweep(smooth([(sign*.086,-.077,-.045),(sign*.08,-.109,-.059),(sign*.07,-.14,-.054),(sign*.06,-.169,-.048)],9),(.006,.0015),'duck',6)
def nasal(f):
 f.loft([loop(Q,k,0,y) for y,k in [(.012,.98),(-.007,1),(-.008,1.047),(.024,1.049),(.046,1.01),(.079,.88),(.109,.62),(.134,.34),(.151,.14),(.157,.025)]],'steel',(False,True),crease=50)
 tape(f,1.05,0,-.007,.014,'brass')
 f.sweep([[0,y,z] for y,z in [(.015,-.112),(-.003,-.114),(-.046,-.133),(-.079,-.143),(-.09,-.144)]],lambda t:(.012-.004*math.sin(t*math.pi),.0035),'steel',8,up=(0,0,1))
 for a in (0,np.pi*.5,np.pi,np.pi*1.5):
  f.sweep([loop(np.array([a]),k,.001,y)[0] for y,k in [(.014,1.049),(.046,1.01),(.079,.88),(.109,.62),(.134,.34),(.151,.14),(.157,.01)]],.0032,'brass',6)
def straw(f):
 """For hay, eels, and anything else that is done bent over in the sun"""
 wave=lambda o:(o/.11)**1.3*(-.006+.007*np.sin(2*Q+.5)+.004*np.sin(5*Q+1)+.012*np.clip(np.cos(Q),0,1)**2)
 R=[loop(Q,.97,0,.018),loop(Q,1,0,.001)]+[loop(Q,1,o,wave(o)) for o in (.025,.055,.085,.106)]+[loop(Q,1,.1115+.0015*np.sin(17*Q),wave(.11)+.0024)]+[loop(Q,1,o,wave(o)+.005) for o in (.106,.085,.055,.025,.006)]+[loop(Q,1.02,0,.01)]
 for y,k in ((.03,1.0),(.055,.985),(.072,.955),(.082,.9),(.086,.8),(.0875,.55),(.088,.2),(.088,.04)):R.append(loop(Q,k,0,y+.002*np.sin(2*Q+1)))
 f.loft(R,'plait',(False,True),crease=62);tape(f,1.014,0,.01,.034,'ribbon',.0008)
 for a,b in ((.028,-.0),(.05,-.03)):f.sweep(smooth([(.0,.024,.112),(.006+a*.3,.012,.128),(a,.002,.15+b*.3),(a*1.5,-.012,.182+b)],9),lambda t:(.018*(1-.3*t),.0012),'ribbon',6,up=(0,1,0))
def circlet(f):
 """Three fingers of gold, higher over the brow, with one blue stone"""
 h=.011+.011*np.exp(-(((Q+math.pi)%tau-math.pi)/.32)**2)+.0035*np.maximum(0,np.cos(((Q+math.pi)%tau-math.pi)*6))*(np.abs((Q+math.pi)%tau-math.pi)<1.4)
 f.loft([loop(Q,1.03,0,0),loop(Q,1.03,.0026,.0008),loop(Q,1.03,.0032,h*.5),loop(Q,1.03,.0024,h),loop(Q,1.03,0,h+.0004),loop(Q,1.03,-.0006,h*.5),loop(Q,1.03,0,0)],'gold',(False,False),crease=40)
 for y in (.0016,):f.sweep(loop(Q,1.03,.0036,y),.0012,'gold',5,closed=True)
 c=(0,.0125,-RZ*1.03-.0024);f.lathe([(.0064,-.001),(.0064,.0016),(.0052,.0024)],'gold',16,(c,(0,0,-1)),caps=(False,False));f.lathe([(.005,.001),(.0044,.0036),(.0022,.0052),(.0004,.0056)],'stone',14,(c,(0,0,-1)),caps=(False,False))
 for a in (-.52,-.27,.27,.52):p=loop(np.array([a]),1.03,.0034,.0075)[0];n=unit(p*np.array([1,0,1]));f.lathe([(.0026,-.001),(.0024,.0012),(.0004,.0024)],'stone' if abs(a)>.4 else 'pearl',9,(tuple(p),tuple(n)),caps=(False,False))
def kettle(f):
 """Hammered out of one plate in the forges at Ash Isle, and warm in no weather"""
 brim=lambda o:-(o/.055)**1.1*(.022-.006*np.cos(Q)**2)
 R=[loop(Q,.97,0,.02),loop(Q,1,0,.001)]+[loop(Q,1,o,brim(o)) for o in (.018,.036,.05)]+[loop(Q,1,.0555,brim(.055)+.0014),loop(Q,1,.0545,brim(.055)+.0044)]+[loop(Q,1,o,brim(o)+.0036) for o in (.05,.036,.018,.004)]+[loop(Q,1.02,0,.008)]
 comb=lambda y:1+.0*y
 for y,k in ((.03,1.01),(.052,.985),(.075,.91),(.094,.77),(.107,.56),(.113,.33),(.115,.12),(.1152,.03)):R.append(loop(Q,k,0,y+.004*np.exp(-(np.sin(Q)/.16)**2)*(k<.9)))
 f.loft(R,'steel',(False,True),crease=48);tape(f,1.018,0,.012,.03,'steel')
 for i in range(14):a=i*tau/14;p=loop(np.array([a]),1.018,.0024,.021)[0];n=unit(p*np.array([1,0,1]));f.lathe([(.0038,-.0005),(.0034,.0014),(.0004,.0026)],'brass',8,(tuple(p),tuple(n)),caps=(False,False))
def furhat(f):
 """A deep fur band turned up round a suede crown"""
 rng=f.rng;wild=lambda a:a*(np.sin(11*Q+rng.uniform(0,6))*.5+np.sin(19*Q+rng.uniform(0,6))*.5)
 cuff=[(0,-.006),(.012,-.01),(.022,-.002),(.027,.014),(.026,.034),(.02,.05),(.009,.057),(0,.05)];f.loft([loop(Q,.97,0,.016)]+[loop(Q,1,o+wild(.0016),y+wild(.0014)) for o,y in cuff],'fur',(False,False),crease=80)
 R=[loop(Q,1,.004,.046)]
 for y,k in ((.062,1.03),(.082,1.0),(.1,.9),(.112,.72),(.118,.45),(.12,.18),(.1205,.03)):R.append(loop(Q,k,wild(.0014),y+.003*np.sin(2*Q)))
 f.loft(R,'suede',(False,True),crease=70)
def fur():
 n=1024;rng=np.random.default_rng(22);h=np.zeros((n,n),np.float32);lum=np.full((n,n),.3,np.float32)
 for i in range(5200):
  a=rng.normal(math.pi/2,.34);L=int(rng.uniform(70,170));t=np.arange(L);y,x=rng.uniform(0,n,2);bend=rng.uniform(-.0016,.0016);cy=y+math.sin(a)*t+bend*t*t*.4;cx=x+math.cos(a)*t+bend*t*t;w=1.1+2.2*(1-t/L);tone=rng.uniform(.55,1.2)
  for o in (-2.4,-1.6,-.8,0,.8,1.6,2.4):
   on=np.abs(o)<=w;yy=cy[on].astype(int)%n;xx=(cx[on]+o).astype(int)%n;u=1-(o/w[on])**2*.6;h[yy,xx]=.0006+i/5200*.0034+u*.0012;lum[yy,xx]=tone*(.4+.5*u)*(.75+.5*(t[on]/L))
 return nd.gaussian_filter(h,.8,mode='wrap'),nd.gaussian_filter(lum,.7,mode='wrap')
DRAWN={'~fur':(fur,.07)}
STUFF={'felt':((212,208,200),(236,232,224),.96,.9,0,'rough_linen',.09,.35),'strap':((62,42,28),(106,76,50),.55,.42,0,'rough_linen',.12,.25),'plait':((206,172,104),(232,204,142),.8,.66,0,'~weave',.05,.5),'ribbon':((128,34,34),(164,62,54),.6,.5,0,'rough_linen',.1,.3),
 'duck':((220,216,202),(240,236,226),.86,.8,0,'rough_linen',.12,.4),
 'stone':((24,58,150),(70,120,210),.08,.06,0,'white_rough_plaster',.4,.05),'pearl':((226,220,206),(244,240,232),.2,.16,0,'white_rough_plaster',.4,.05),
 'fur':((74,50,32),(150,112,78),.96,.9,0,'~fur',.07,1.),'suede':((108,76,48),(148,112,76),.86,.78,0,'rough_linen',.14,.4),}
HATS={'hat_'+k:(fn,0,256 if k=='circlet' else 512,()) for k,fn in dict(felt=felt,straw=straw,coif=coif,nasal=nasal,circlet=circlet,kettle=kettle,fur=furhat).items()}
